/* READER of design 10: RANDOM PRESSES OF ONE PERSON, Undo to the start and Redo to the end one at a time — every day exactly as it
   was at each step (the day, its marks, "To go out", published or not; the four names left out). */
import { afterEach, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { HOOKS } from '../engine/hooks'
import { stashClear } from '../engine/weekstash'
import { acceptInput, unacceptInput } from '../engine/slots'
import { dayApproved, dayHasChanges, deletionWasIssued, markDeletion, dropRowMarks } from '../engine/publish'
import { draftDup, dayDrafts, curDraftId } from '../engine/drafts'
import { SCHED_TYPES, commitPublishALDay, commitSchedVoid, commitSetDayApproved, commitUnpublish, schedWrite } from '../state/sched-commit'
import { afterSchedMutate } from '../state/view'
import { writeInputs } from '../state/store'
import { switchDraft } from '../ui/board'
import { removeInput } from '../ui/inputedit'
import { THU, FRI, day, inp, start, meeting, lay, four, item, signBox, pic, steps, undoN, redoN } from './kit9'
withThird()
const flat = (x: any, at = ''): Record<string, string> => { const o: Record<string, string> = {}; if (x && typeof x === 'object') { for (const k of Object.keys(x)) Object.assign(o, flat(x[k], `${at}.${k}`)) } else o[at] = JSON.stringify(x); return o }
const diff = (now: any, was: any) => { const a = flat(now), b = flat(was); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).map(k => `${k}: was ${b[k]} now ${a[k]}`) }
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT })
const rng = (seed: number) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const IDS = ['own', 'own2']
const order = (di: number) => (day(di).ground as any[]).map((g: any) => (g.src || g.prog) + (g.kept ? '(dead)' : '')).filter((n: string) => /^(own|BRIEF|TAIL|NEW)/.test(n)).join(' ')
const see = () => [THU, FRI].map(di => { const p = pic(di); return { day: p.day, marks: p.marks, list: p.list, pub: p.pub } })
const short = () => [THU, FRI].map(di => order(di) + (dayApproved(di) ? ' P' : '') + (dayHasChanges(di) ? '*' : '')).join(' | ')
const re = (iid: string, date: string, endDate?: string) => writeInputs(() => { const r = inp(iid); r.date = date; if (endDate) r.endDate = endDate; else delete r.endDate })
const OPS: Record<string, (id: string, di: number) => unknown> = {
  thu: id => inp(id) && re(id, 'Jul 16'), fri: id => inp(id) && re(id, 'Jul 17'), both: id => inp(id) && re(id, 'Jul 16', 'Jul 17'), away: id => inp(id) && re(id, 'Jul 24'),
  del: id => inp(id) && removeInput(inp(id)),
  cross: (id, di) => inp(id) && schedWrite(SCHED_TYPES.mutate, () => { unacceptInput(di, inp(id)); afterSchedMutate() }),
  accept: (id, di) => inp(id) && (inp(id).date !== 'Jul 24') && (inp(id).endDate || inp(id).date === (di === THU ? 'Jul 16' : 'Jul 17')) && schedWrite(SCHED_TYPES.mutate, () => { acceptInput(di, inp(id), 'g'); afterSchedMutate() }),
  sign: (_i, di) => signBox(di), item: (_i, di) => item(di, 'NEW'), pub: (_i, di) => { if (!dayApproved(di)) { four(di); commitSetDayApproved(di, true) } },
  unpub: (_i, di) => { if (dayApproved(di)) commitUnpublish(di) }, al: (_i, di) => { if (dayApproved(di) && dayHasChanges(di)) { four(di); commitPublishALDay(di) } },
  hand: (_i, di) => commitSchedVoid(SCHED_TYPES.mutate, () => { const g = day(di).ground as any[], i = g.findIndex((x: any) => !x.src && x.prog === 'TAIL'); if (i < 0) return; const w = deletionWasIssued(di, 'ground', i, undefined as any), rid = g[i].rid; g.splice(i, 1); dropRowMarks([rid]); markDeletion(di, 'ground', w) }),
  dup: (_i, di) => { if (dayDrafts(di).length < 2) commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(di) }) },
  plan: (_i, di) => { const o = dayDrafts(di).find((x: any) => x.id !== curDraftId(di)); if (o) switchDraft(di, o.id) },
}
const BAG = ['thu', 'fri', 'both', 'both', 'away', 'del', 'cross', 'accept', 'accept', 'sign', 'sign', 'item', 'pub', 'pub', 'unpub', 'al', 'hand', 'dup', 'plan']
const DAYOP = ['sign', 'item', 'pub', 'unpub', 'al', 'hand', 'dup', 'plan'], INPOP = ['thu', 'fri', 'both', 'away', 'del']
export const run = (from: number, to: number) => { for (let block = from; block < to; block++) it(`seed ${block}`, () => {
  const r = rng(block * 7919 + 13), pick = (n: number) => Math.floor(r() * n)
  start(); meeting('own', { date: 'Jul 16' }); meeting('own2', { date: 'Jul 16' })
  lay(THU, ['BRIEF', 'own', 'own2', 'TAIL']); lay(FRI, ['BRIEF', 'TAIL']); HOOKS.editMode = () => true
  expect(order(THU)).toBe('BRIEF own own2 TAIL')
  const trail: string[] = [], P: any[] = [JSON.stringify(see())], S: string[] = [short()], s0 = steps()
  const want = 4 + pick(5)
  for (let i = 0; i < want; i++) {
    const op = BAG[pick(BAG.length)]!, id = IDS[pick(4) ? 0 : 1]!, di = pick(2) ? THU : FRI
    const before = steps(); OPS[op]!(id, di); const n = steps() - before
    if (!n) continue
    trail.push(`${op}${DAYOP.includes(op) ? '' : ':' + id}${INPOP.includes(op) ? '' : '@' + (di === THU ? 'T' : 'F')}`)
    for (let k = 0; k < n - 1; k++) { P.push(null); S.push('-') }
    P.push(JSON.stringify(see())); S.push(short())
  }
  const n = steps() - s0
  let bad = ''
  const same = (i: number, dir: string) => { const df = P[i] && !bad ? diff(see(), JSON.parse(P[i])) : []; if (df.length) { const rowsBad = short() !== S[i]; bad = `${dir} to ${i} ${rowsBad ? 'ROWS' : 'OTHER'}: was "${S[i]}" now "${short()}" DIFF ${df.slice(0, 4).join(' / ')}` } }
  if (P.length - 1 !== n) bad = `steps ${n} for ${P.length - 1}`
  for (let i = n - 1; i >= 0 && !bad; i--) { const u = undoN(1)[0]!; if (u !== 'ok') { bad = `UNDO to ${i} ${u}`; break } same(i, 'undo') }
  for (let i = 1; i <= n && !bad; i++) { const u = redoN(1)[0]!; if (u !== 'ok') { bad = `REDO to ${i} ${u}`; break } same(i, 'redo') }
  if (bad) throw new Error(`FUZZ ${block} [${trail.join(' ')}] ${bad} :: ${S.join(' ; ')}`)
}) }
