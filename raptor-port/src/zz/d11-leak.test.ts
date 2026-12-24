// @vitest-environment jsdom
/* DESIGN 11, FAULT 2 (from build8/part1/handed-over-day.test.ts): "Sync" names 142's Hunter and 149's Osprey and stands on 142's Friday.
   142 takes Hunter out, so it is 149's alone. What 149 types of it since reaches nothing of 142's Friday: the working day, "To go
   out", what 142's amendment publishes. And nobody is stuck by it: an earlier picture put back is never refused, and once the
   meeting is 142's again the button puts its row back. */
import { afterEach, expect } from 'vitest'
import { signInAs, withThird, type Who } from '../test-support/msq-world'
import { elogFlush, elogLoad } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { dayDrafts, draftDup, curDraftId } from '../engine/drafts'
import { dayApproved, dayCurVer, dayDiscardCount, daySnapOf, setSign, signOf, signShown } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { SCHED_TYPES, commitPublishALDay, commitSchedVoid, commitSetDayApproved } from '../state/sched-commit'
import { enterSquadron, writeInputs } from '../state/store'
import * as view from '../state/view'
import { globalRedo, globalUndo } from '../undo'
import { switchDraft } from '../ui/board'
import { commitInput, draftOf, removeInput } from '../ui/inputedit'
import { routeClick } from '../ui/interactions'
import { pendListHTML } from '../ui/pendlist'
import { it, report, pressAccept, note } from './d11kit'

withThird()
const EDIT = HOOKS.editMode
const HUNTER = 'prowler', OSPREY = 'osp9', FRI = 4
afterEach(() => { stashClear(); HOOKS.editMode = EDIT; view.setDayPreview(FRI, null); view.setRestArm(null, null) })
const friday = () => DAYS[FRI] as any
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ') + (g.kept ? ' (dead)' : '')
const rows = () => (friday().ground || []).filter((g: any) => g.src === 'own' || g.prog === 'BRIEF').map(row)
/* "To go out": whose and what, the names, what changed */
const list = () => { const box = document.createElement('div'); box.innerHTML = dayApproved(FRI) ? pendListHTML(FRI) : ''; const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  return [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg')].join(' | ')) }
const names = () => Object.values(signShown(FRI) as any).filter(Boolean).length
const snap = () => daySnapOf(FRI, dayCurVer(FRI)) as any
const issued = () => ((snap() && snap().d.ground) || []).filter((g: any) => g.src === 'own').map(row)
const now = () => ({ rows: rows(), list: list(), issued: issued() })
const four = () => expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump') }).ok).toBe(true)
const signed = () => { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
const file = () => {
  look('saber', 'u142')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: HUNTER }, { p: OSPREY }] } as any) })).toBe(true)
  commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(friday(), { waves: [], dutywaves: [], sims: {}, allhands: [], ground: (friday().ground || []).filter((g: any) => g.src === 'own') }) })
  expect(rows(), 'the premise').toEqual([SYNC])
}
const publish = () => { signed(); commitSetDayApproved(FRI, true); expect(dayApproved(FRI), 'the premise: published').toBe(true) }
const amend = () => { signed(); return commitPublishALDay(FRI) }
const handOver = () => expect(commitInput(own(), draftOf(own()) as any, [OSPREY]), '142 takes Hunter out').toBe(true)
const in149 = (fn: () => void, who: Who = 'saber') => { signInAs('kestrel'); enterSquadron('u149'); fn(); look(who, 'u142') }
const saberIn149 = (fn: () => void) => { enterSquadron('u149'); fn(); enterSquadron('u142') }
const retitle = () => expect(commitInput(own(), { ...draftOf(own()), title: 'Secret', remarks: 'Knee' } as any, [OSPREY]), 'the premise: 149’s admin may change it').toBe(true)
const brief = () => { expect(commitSchedVoid(SCHED_TYPES.mutate, () => { friday().ground = [...(friday().ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: HUNTER, more: [], rmks: '' }] }).ok).toBe(true) }
const BRIEF = `BRIEF /  / ${HUNTER}`, SYNC = `SYNC / Trip / ${HUNTER} / ${OSPREY}`
const LINE = 'Sync · 2 people | Hunter, Osprey | on the programme → not on the programme'
const THEIRS = /Secret|Knee|Merlin/i

it('1 142’s amendment after 149 re-worded the meeting publishes nothing 149 typed', () => {
  file(); publish(); handOver(); in149(retitle)
  const working = JSON.stringify([rows(), list()]); report(working)
  expect(amend().ok).toBe(true)
  expect(working).not.toMatch(THEIRS); expect(JSON.stringify([now(), snap()])).not.toMatch(THEIRS)
  expect(now()).toEqual({ rows: [], list: [], issued: [] })
})
it('2 the hand-over takes the row off at once; nothing 149 types, adds or re-dates since moves the line or the four names; a delete is told as a delete', () => {
  file(); publish(); handOver(); four(); look('hunter', 'u142')
  const at = [now(), names()]; report(at)
  expect(at).toEqual([{ rows: [], list: [LINE], issued: [SYNC] }, 4])
  in149(retitle, 'hunter'); report('worded', now(), names()); expect([now(), names()], '149 re-words it').toEqual(at)
  in149(() => expect(commitInput(own(), draftOf(own()) as any, [OSPREY, 'mer9'])).toBe(true), 'hunter'); report('added', now(), names()); expect([now(), names()], '149 adds Merlin').toEqual(at)
  in149(() => expect(writeInputs(() => { own().date = 'Jul 24' })).toBe(true), 'hunter'); report('moved', now(), names()); expect([now(), names()], '149 moves it').toEqual(at)
  in149(() => removeInput(own()), 'hunter'); report('gone', now(), names())
  expect([now(), names()]).toEqual([{ rows: [], list: ['Sync · 2 people | Hunter, Osprey | on the programme → deleted'], issued: [SYNC] }, 4])
})
it('3 a day not published: the row goes at the hand-over, nothing of 149’s shows, and it is back by itself once the meeting is 142’s again', () => {
  file(); brief(); handOver(); expect(rows()).toEqual([BRIEF]); saberIn149(retitle); expect(JSON.stringify(rows())).not.toMatch(THEIRS)
  expect(commitInput(own(), { ...draftOf(own()), title: 'Sync', remarks: 'Trip' } as any, [HUNTER, OSPREY])).toBe(true); report(rows()); expect(rows()).toHaveLength(2)
})
it('4 a meeting of both: what 149 types while 142’s Hunter is in it does show on 142’s Friday, as today', () => {
  file(); publish(); let ok = false; in149(() => { ok = commitInput(own(), { ...draftOf(own()), title: 'Joint' } as any, [HUNTER, OSPREY]) }); report(ok, own().title, now())
  expect(rows()).toHaveLength(1); expect(rows()[0]!.startsWith(ok ? 'JOINT' : 'SYNC')).toBe(true)
})
for (const typed of [false, true]) it(`5 REDO: an item added and undone, the hand-over, Redo, ${typed ? '149 having re-worded it' : 'nothing typed'}`, () => {
  file(); publish(); brief(); expect(globalUndo().ok).toBe(true); handOver(); if (typed) saberIn149(retitle)
  const r = globalRedo(); report(typed, r, now()); expect(JSON.stringify(now())).not.toMatch(THEIRS); expect([r.ok, rows()]).toEqual([true, [BRIEF]])
})
for (const typed of [false, true]) it(`6 UNDO pressed back through everything: no press stopped, ${typed ? '149 having re-worded it' : 'nothing typed'}`, () => {
  file(); publish(); brief(); handOver(); brief(); if (typed) saberIn149(retitle)
  const got = [0, 1, 2, 3, 4, 5].map(() => { const u: any = globalUndo(); return [u.ok, u.reason ?? '', rows()] }); report(typed, got, now())
  expect(got.map(x => x[0])).toEqual([true, true, true, true, true, true])
})
for (const pub of [false, true]) it(`7 Plan A holds the meeting, Plan B is live, the hand-over, Plan A opened, ${pub ? 'published' : 'not published'}: it opens, without the row`, () => {
  file(); commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) }); if (pub) publish()
  const [a] = dayDrafts(FRI); brief(); handOver(); HOOKS.editMode = () => true
  switchDraft(FRI, a!.id); report(curDraftId(FRI) === a!.id, now()); expect(curDraftId(FRI)).toBe(a!.id); expect(rows()).toEqual([])
})
const press = (ver: string) => { const b = document.createElement('button'); b.dataset.restore = String(FRI); b.dataset.rver = ver; document.body.append(b); try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() } }
for (const added of [false, true]) it(`8 the published Friday loaded back after the hand-over, ${added ? 'an item added since' : 'nothing else changed'}: what the button counts is what the load does`, () => {
  file(); publish(); handOver(); if (added) brief()
  view.setPage('editsched'); HOOKS.editMode = () => true
  const ver = dayCurVer(FRI) as string, count = dayDiscardCount(FRI, ver); press(ver); if (view.restArmed(FRI, ver)) press(ver)
  report(added, count, now()); expect(count).toBe(added ? 1 : 0); expect(rows()).toEqual([]); expect(dayDiscardCount(FRI, ver)).toBe(0)
})
for (const what of ['nothing', 'a sign-off', 'an item added']) it(`9 the hand-over, then ${what}, then Undo until the hand-over is taken back${what === 'nothing' ? ': Friday as published' : ', then the button: Friday as published'}`, () => {
  file(); publish(); four(); const as = [now(), names()]; handOver()
  if (what === 'a sign-off') expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'ignite') }).ok).toBe(true)
  if (what === 'an item added') brief()
  const u: any[] = [globalUndo()]; if (what !== 'nothing') u.push(globalUndo()); expect(u.every(x => x.ok)).toBe(true)
  const n = note(), mid = now(); let said: string[] = []
  if (what !== 'nothing') said = pressAccept(FRI, 'own')
  report(what, n, mid, said, now(), names()); expect([now(), names()]).toEqual(as)
  if (what !== 'nothing') expect(n).toMatch(/not back on Friday/)
})
it('10 Hunter put back by hand after a hand-over and a sign-off: the button puts the row back', () => {
  file(); publish(); handOver(); expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'ignite') }).ok).toBe(true)
  expect(commitInput(own(), draftOf(own()) as any, [OSPREY, HUNTER])).toBe(true); const mid = now(), said = pressAccept(FRI, 'own'); report(mid, said, now()); expect(rows()).toHaveLength(1); expect(list()).toEqual([])
})
it('11 the button cannot bring 149’s own meeting onto 142’s Friday', () => {
  file(); publish(); handOver(); saberIn149(retitle); const said = pressAccept(FRI, 'own'); report(said, now()); expect(rows()).toEqual([]); expect(said.length).toBeGreaterThan(0)
})
it('12 149’s own Friday holds it all along', () => {
  file(); publish(); handOver(); enterSquadron('u149'); report(rows()); expect(rows().join()).toMatch(/SYNC/)
})
it('13 the leak the other way: 142 takes Osprey out, then re-words it, and 149’s published Friday does not follow', () => {
  file(); look('kestrel', 'u149'); expect(rows().join()).toMatch(/SYNC/); publish()
  look('saber', 'u142'); expect(commitInput(own(), draftOf(own()) as any, [HUNTER]), 'the premise: Osprey taken out').toBe(true)
  expect(commitInput(own(), { ...draftOf(own()), title: 'Secret' } as any, [HUNTER])).toBe(true)
  look('kestrel', 'u149'); report(now()); expect(JSON.stringify(now())).not.toMatch(THEIRS)
})
