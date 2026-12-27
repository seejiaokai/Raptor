/* WHEN IS AN OIL QUESTION STILL THE SAME ONE? (ui/oilkey.ts — his D762, D783, D4356.) Every fact the answer rests on turns it into
   another; what the answer does not rest on does not. */
import { expect, it } from 'vitest'
import { HOOKS } from '../engine/hooks'
import { askKey, stillAsks } from './oilkey'

const asked = () => ({
  kind: 'ask', type: 'Duty', typeLabel: 'Trip', who: 'Hex', ids: ['rocky', 'ammo'],
  plan: [{ iso: '2026-07-18', amt: 1 }, { iso: '2026-07-19', amt: 1 }], prev: { '2026-07-18': 0, '2026-07-19': 1 } as Record<string, number>, total: 2,
})
type Q = ReturnType<typeof asked>

it.each<[string, (q: Q) => any]>([
  ['another kind of input', q => ({ ...q, type: 'Meeting' })],
  ['another man in it', q => ({ ...q, ids: ['rocky', 'dj'] })],
  ['a man fewer', q => ({ ...q, ids: ['rocky'] })],
  ['a day fewer', q => ({ ...q, plan: q.plan.slice(1) })],
  ['another day', q => ({ ...q, plan: [q.plan[0], { iso: '2026-07-25', amt: 1 }] })],
  ['half a day where it was a full one', q => ({ ...q, plan: q.plan.map(p => ({ ...p, amt: 0.5 })) })],
  ['an answer turned', q => ({ ...q, prev: { ...q.prev, '2026-07-18': 1 } })],
  ['an answer taken back', q => ({ ...q, prev: { '2026-07-19': 1 } })],
  ['an input of more days, the same ones asked', q => ({ ...q, total: 3 })],
  ['nothing to ask', () => ({ kind: 'none' })],
  ['a draft the save would refuse', () => ({ kind: 'refused' })],
  ['gone', () => null],
])('not the same: %s', (_why, now) => {
  expect(stillAsks(asked(), () => now(asked()))).toBe(false)
})
it.each<[string, (q: Q) => any]>([
  ['nothing changed', q => q],
  ['the same people in another order', q => ({ ...q, ids: [...q.ids].reverse() })],
  ['the same answers, given in another order', q => ({ ...q, prev: { '2026-07-19': 1, '2026-07-18': 0 } })],
  ['another title, or another name leading its heading', q => ({ ...q, typeLabel: 'Range', who: 'Cinder' })],
])('the same: %s', (_why, now) => {
  expect(stillAsks(asked(), () => now(asked()))).toBe(true)
})
it('nothing asked is never a question that stands, and asking again says nothing', () => {
  expect([stillAsks(null, () => null), stillAsks({ kind: 'none' }, () => ({ kind: 'none' })), askKey(null) === askKey({ kind: 'none' })]).toEqual([false, false, false])
  const was = HOOKS.toast, said: string[] = []
  HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
  try {
    stillAsks(asked(), () => { HOOKS.toast('Pick the date first', 'warn'); return { kind: 'refused' } })
    HOOKS.toast('after', 'ok')
  } finally { HOOKS.toast = was }
  expect(said).toEqual(['after'])
})
