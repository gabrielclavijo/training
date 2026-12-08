import { describe, expect, it } from 'vitest'
import { planProgress, planStep, PlanStepError } from './planProgress'

describe('carga del plan por pasos', () => {
  it('si un paso se demora más del máximo, falla diciendo cuál', async () => {
    const err = (await planStep('save', () => new Promise(() => {}), 30).catch((e: unknown) => e)) as PlanStepError
    expect(err).toBeInstanceOf(PlanStepError)
    expect(err.step).toBe('save')
    expect(err.message).toBe('save: timeout')
  })
  it('si un paso falla, conserva el paso y el motivo', async () => {
    const err = (await planStep('data', () => Promise.reject(new Error('sin conexión'))).catch((e: unknown) => e)) as PlanStepError
    expect(err.step).toBe('data')
    expect(err.message).toContain('sin conexión')
  })
  it('informa el paso en curso y devuelve el resultado', async () => {
    const seen: (string | null)[] = []
    const off = planProgress.subscribe(() => seen.push(planProgress.get().step))
    expect(await planStep('compute', () => 42)).toBe(42)
    off()
    expect(seen).toEqual(['compute'])
  })
})
