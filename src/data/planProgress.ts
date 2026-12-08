/**
 * En qué paso va la carga del plan (para mostrarlo mientras carga y, si algo
 * se demora o falla, decir exactamente dónde). Cada paso tiene un tiempo
 * máximo: si se pasa, la carga falla con ese paso en vez de quedarse girando.
 */
export type PlanStep = 'data' | 'current' | 'compute' | 'save' | 'reload'

let state: { step: PlanStep | null; since: number } = { step: null, since: 0 }
const listeners = new Set<() => void>()

export const planProgress = {
  get: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },
}

function set(step: PlanStep | null) {
  state = { step, since: Date.now() }
  for (const fn of listeners) fn()
}

export class PlanStepError extends Error {
  step: PlanStep
  constructor(step: PlanStep, cause: unknown, timedOut = false) {
    const msg = timedOut ? 'timeout' : String((cause as Error)?.message ?? cause).slice(0, 160)
    super(`${step}: ${msg}`)
    this.step = step
  }
}

/** Corre un paso con tiempo máximo; si falla o se demora, lo dice con el nombre del paso. */
export async function planStep<T>(step: PlanStep, run: () => Promise<T> | T, maxMs = 45_000): Promise<T> {
  set(step)
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      Promise.resolve().then(run),
      new Promise<never>((_, rej) => {
        timer = setTimeout(() => rej(new PlanStepError(step, null, true)), maxMs)
      }),
    ])
  } catch (e) {
    throw e instanceof PlanStepError ? e : new PlanStepError(step, e)
  } finally {
    clearTimeout(timer)
  }
}

export const planDone = () => set(null)
