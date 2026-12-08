import { describe, expect, it } from 'vitest'
import { planReasonForDb } from './supabaseRepo'
import type { ChangeReason } from '../core/planner/adapt'

// Todos los motivos que puede producir el plan (ver adapt.ts y planService.ts)
const ALL: ChangeReason[] = ['initial', 'goals_changed', 'pause', 'availability', 'overreached', 'missed_sessions', 'harder_than_planned', 'weekly']

describe('motivo del plan guardado', () => {
  it('siempre es uno que la base de datos acepta', async () => {
    const fs = (await import(/* @vite-ignore */ 'node:fs' as string)) as { readFileSync(p: string, e: string): string }
    const sql = fs.readFileSync('supabase/migrations/20261124000003_fase2_plan_y_strava.sql', 'utf8')
    const allowed = /reason\s+text not null check \(reason in \(([^)]*)\)\)/.exec(sql)![1].match(/'([^']+)'/g)!.map((x) => x.slice(1, -1))
    for (const r of ALL) expect(allowed).toContain(planReasonForDb(r))
  })
  it('los ajustes por lo que pasó se guardan como adaptación', () => {
    expect(planReasonForDb('missed_sessions')).toBe('adaptation')
    expect(planReasonForDb('harder_than_planned')).toBe('adaptation')
    expect(planReasonForDb('overreached')).toBe('adaptation')
    expect(planReasonForDb('weekly')).toBe('weekly')
  })
})
