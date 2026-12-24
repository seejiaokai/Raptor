/* design 11: what its case files share beside kit9 */
import { expect, it as it0 } from 'vitest'
import { PID, ACCT } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { INPUTS, inpId } from '../engine/inputs'
import { inView } from '../engine/unitview'
import { CURWEEK } from '../engine/waves'
import { acceptInput, unacceptInput } from '../engine/slots'
import { commitAs } from '../command/commit'
import { SCHED_TYPES, commitSchedVoid, schedStore, schedApplyEnd, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import * as view from '../state/view'
import { routeClick } from '../ui/interactions'
import { toastShowing } from '../ui/toast'
import { A, B, THU, FRI, day, inp, pic } from './kit9'

export const OSPREY = 'osp9'                                       // 149's member
export const MIX = { people: [{ p: A }, { p: OSPREY }] }           // 142's Hunter and 149's Osprey
export const TRIO = { people: [{ p: A }, { p: B }, { p: OSPREY }] }
/* what a case reported goes into its failure's message (a send brings back no printed lines) */
let SAID: unknown[] = []
export const report = (...x: unknown[]) => { SAID.push(x) }
export const it = (n: string, f: () => void) => it0(n, () => { SAID = []; try { f() } catch (e: any) { throw new Error(`${String(e.message).slice(0, 1200)} ##SAID ${JSON.stringify(SAID).slice(0, 2500)}`) } })
const flat = (x: any, at = ''): Record<string, string> => { const o: Record<string, string> = {}; if (x && typeof x === 'object') { for (const k of Object.keys(x)) Object.assign(o, flat(x[k], `${at}.${k}`)) } else o[at] = JSON.stringify(x); return o }
export const diff = (now: any, was: any) => { const a = flat(now), b = flat(was); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).map(k => `${k}: was ${b[k]} now ${a[k]}`) }
/* another admin of 142 (Hunter), or anyone else, pressing on another device */
export function other(fn: () => void, type = 'inputs.batch', who: 'hunter' | 'kestrel' = 'hunter'): any {
  const scope: any = type.startsWith('inputs') ? { module: 'inputs' } : { module: 'sched', weekId: inView(CURWEEK) }
  const r: any = commitAs({ type, scope, apply: (txn: any) => { txn.enlist(schedStore); fn(); schedApplyEnd() } } as any,
    { actor: { id: (ACCT as any)[who], role: 'admin', personId: (PID as any)[who], session: null } as any, origin: 'remote' })
  expect(r.ok, JSON.stringify(r)).not.toBe(false)
  return r
}
export const drop = (iid: string) => { INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === iid), 1) }
export const re = (iid: string, date: string, endDate?: string) => { const r = inp(iid); r.date = date; if (endDate) r.endDate = endDate; else delete r.endDate }
export const order = (di: number) => (day(di).ground as any[]).map((g: any) => (g.src || g.prog) + (g.kept ? '(dead)' : '')).filter((n: string) => /^(own|mix|s1|s2|s3|BRIEF|TAIL|NEW|LAST|HUNTERS|PLANT|X)/.test(n)).join(' ')
export const both = () => [order(THU), order(FRI)]
export const cross = (di: number, iid: string) => schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(di, inp(iid)); afterSchedMutate() })
export const accept = (di: number, iid: string) => schedWrite(SCHED_TYPES.mutate, () => { acceptInput(di, inp(iid), 'g'); afterSchedMutate() })
/* the day with its marks left out (a mark can lag a round trip: "To go out" and the count read the day itself) */
export const seen = (di: number) => { const p = pic(di); return { day: p.day, names: p.names, list: p.list, pub: p.pub } }
export const see = (di: number) => { const p = pic(di); return { day: p.day, marks: p.marks, list: p.list, pub: p.pub } }
/* THE BUTTON ITSELF: "→ Ground" (Accept) on the input's row of that day, on Edit Schedule; what the app said, note by note */
export function pressAccept(di: number, iid: string): string[] {
  view.setPage('editsched')
  const mock = (HOOKS.toast as any).mock, from = mock ? mock.calls.length : 0
  const b = document.createElement('button'); b.dataset.acc = 'g'; b.dataset.accd = String(di); b.dataset.acck = String(inpId(inp(iid))); document.body.append(b)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
  return mock ? mock.calls.slice(from).map((c: any[]) => String(c[0])) : []
}
/* the Undo's own note, as it stands on the screen's foot */
export const note = (): string => String(toastShowing()?.msg ?? '')
export const hand = (fn: () => void): boolean => (commitSchedVoid(SCHED_TYPES.mutate, fn) as any).ok !== false
export const named = (di: number, pid = OSPREY) => JSON.stringify({ ...day(di), oilev: undefined }).includes(`"${pid}"`)
