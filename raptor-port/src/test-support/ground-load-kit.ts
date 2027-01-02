/* THE GROUND PROGRAMME'S DOORS FOR TESTS: file, accept, reject, drag, publish, load, Undo, over two weeks, by the app's own controls. Used by tests alone. */
import { expect } from 'vitest'
import { PID, signInAs, on } from './msq-world'
import { settle } from './waiting-doors'
import { arrow, press, route } from './waiting-kit'
import { DAYS } from '../engine/data'
import { curDraftId, dayDrafts, dayFromPlan } from '../engine/drafts'
import { dayApproved, dayCurVer, dayDiscardCount, dayShownPendCount, daySnapOf } from '../engine/publish'
import { INPUTS, idsOf } from '../engine/inputs'
import { dayIso } from '../engine/verid'
import { workedDays } from '../engine/weekctx'
import { CURWEEK } from '../engine/waves'
import { loadWeek, writeText } from '../state/store'
import { afterSchedMutate, restArmed, setBoardDay, setPage } from '../state/view'
import { commitPublishALDay, commitSetDayApproved, commitUnpublish } from '../state/sched-commit'
import { globalRedo, globalUndo } from '../undo/timeline'
import * as B from '../ui/board'
import { planMenu } from '../ui/board'
import { acceptInput } from '../engine/slots'
import { accCtl } from '../ui/html'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { writeSign } from '../ui/oilsign'
import { pendListHTML } from '../ui/pendlist'

/* day numbers: 0 = Mon 13 Jul; -3 = Fri 10 Jul; 7 = Mon 20 Jul */
export const W = (n: number) => ['06/07/2026', '13/07/2026', '20/07/2026', '27/07/2026'][Math.floor(n / 7) + 1]!
export const ix = (n: number) => ((n % 7) + 7) % 7
export const iso = (n: number) => dayIso(W(n), ix(n))
export const MON = 0, TUE = 1, WED = 2, THU = 3, FRI = 4, SAT = 5, SUN = 6
export const board = (n: number) => { setPage('editsched'); setBoardDay(ix(n)) }
export const go = async (n: number) => { if (String(CURWEEK) !== W(n)) { loadWeek(W(n)); await settle() } board(n) }
export const sheet = (n: number): any => (W(n) === String(CURWEEK) ? DAYS : workedDays(W(n)))[ix(n)]
export const inp = (t = 'Review') => (INPUTS as any[]).find(r => r.title === t)
export const file = async (who: string[], a: number, b = a, t = 'Review', h = 9, extra: any = {}) => {
  const d = draftOf({ person: who[0], type: 'Meeting', title: t, date: 'Jul 17', yr: 2026, allday: false, s: h * 60, e: h * 60 + 60, remarks: '' })
  const ok = commitInput(null, { ...d, start: iso(a), end: iso(b), ...extra } as any, who); await settle(); expect(ok).toBe(true)
}
export const save = async (patch: object, t = 'Review', who?: string[]) => { const r = inp(t), ok = commitInput(r, { ...draftOf(r), ...patch } as any, who ?? idsOf(r).map(String)); await settle(); return ok }
export const span = (a: number, b = a, t = 'Review') => save({ start: iso(a), end: iso(b) }, t)
export const del = async (t = 'Review') => { removeInput(inp(t)); await settle() }
export const txt = async (k: string, v: string) => { writeText(k, v); await settle() }
export const line = async (n: number, p: string, h: string) => { await go(n); press({ gradd: String(ix(n)) }); await settle(); const k = `gr:${ix(n)}.${(DAYS[ix(n)] as any).ground.length - 1}`; await txt(k + '.prog', p); await txt(k + '.str', h); await txt(k + '.end', '16:00') }
export const cardHTML = (n: number, t = 'Review') => { const x = document.createElement('div'); x.innerHTML = accCtl(ix(n), inp(t)); return x }
export const card = async (dest: 'g' | 'u' | 'x', n: number, t = 'Review') => {
  await go(n); const box = cardHTML(n, t), b = box.querySelector<HTMLElement>(`[data-acc="${dest}"]`)
  if (!b) return false
  document.body.append(box); try { route({ ...b.dataset } as Record<string, string>) } finally { box.remove() }
  await settle()
  if (dest === 'g' && inp(t).acc === 'r') { fob(ix(n), inp(t), dest); await settle() }   // (past the OIL question)
  return true
}
export const cross = async (n: number, t = 'Review') => { await go(n); press({ grdel: `${ix(n)}.${sheet(n).ground.findIndex((g: any) => g.src === inp(t).iid)}` }); await settle() }
export const drag = async (n: number, p: string, q: string) => { await go(n); const at = (s: string) => `mv:g.${ix(n)}.${(DAYS[ix(n)] as any).ground.findIndex((g: any) => g.prog === s)}`; arrow(at(p), at(q)); await settle() }
const signs = (di: number) => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(di, role, PID.saber) }
export const pub = async (n: number) => { await go(n); signs(ix(n)); const r: any = commitSetDayApproved(ix(n), true); await settle(); expect(r.ok, JSON.stringify(r)).toBe(true) }
export const amend = async (n: number) => { await go(n); signs(ix(n)); const ok = !!(commitPublishALDay(ix(n)) as any).ok; await settle(); return ok }
export const unpub = async (n: number) => { await go(n); const ok = !!(commitUnpublish(ix(n)) as any).ok; await settle(); return ok }
export const ver = (n: number) => String(dayCurVer(ix(n)))
export const pend = (n: number) => (dayApproved(ix(n)) ? dayShownPendCount(ix(n)) : -1)
export const discard = (n: number, v = ver(n)) => dayDiscardCount(ix(n), v)
export const load = async (n: number, v: string) => {
  await go(n); const say = dayDiscardCount(ix(n), v), before = pend(n)
  route({ restore: String(ix(n)), rver: v }); if (restArmed(ix(n), v)) route({ restore: String(ix(n)), rver: v }); await settle()
  return { discard: say, before, after: pend(n) }
}
const menu = async (n: number, sel: string) => { await go(n); const a = document.createElement('button'); document.body.append(a); planMenu(a, ix(n)); const b = document.querySelector<HTMLElement>('.wavemenu ' + sel); expect(b, sel).toBeTruthy(); b!.click(); a.remove(); document.querySelector('.wavemenu')?.remove(); await settle() }
export const copyPlan = async (n: number) => { await menu(n, '[data-plandup]'); return String(curDraftId(ix(n))) }
export const plans = (n: number) => dayDrafts(ix(n)).map((x: any) => String(x.id))
export const plan = (n: number, id: string) => menu(n, `[data-plansel="${id}"]`)
export const undo = async (k = 1) => { for (let i = 0; i < k; i++) { globalUndo(); await settle() } }
export const redo = async (k = 1) => { for (let i = 0; i < k; i++) { globalRedo(); await settle() } }
export const names = (d: any) => (d?.ground || []).map((g: any) => `${g.prog}${g.kept ? '*' : ''}${g.src ? '' : '.'}`).join(' ')
/** where the input stands, over four weeks */
export const where = (t = 'Review', id = inp(t)?.iid) => { const out: string[] = []; for (let n = -7; n < 21; n++) for (const g of sheet(n)?.ground || []) if (g.src && g.src === id) out.push(`${sheet(n).dt}${g.kept ? '*' : ''}`); return out.join(',') || '-' }
export const issued = (n: number) => { const v = dayCurVer(ix(n)); return !dayApproved(ix(n)) || v == null ? 'none' : names(daySnapOf(ix(n), v)?.d) }
export { PID, signInAs, on, settle }
/** the put-back itself, past the OIL question; on the code before the job, the same two steps its door took */
export const fob = (di: number, x: any, dest: string): any => { const f = (B as any).fileOnBoard; if (f) return f(di, x, dest); const ok = acceptInput(di, x, dest); if (ok) afterSchedMutate(); return ok }
