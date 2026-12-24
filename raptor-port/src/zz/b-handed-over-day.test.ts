// @vitest-environment jsdom
/* A MEETING THAT 142 ITSELF HANDS OVER, ON 142's FRIDAY (chat 570, 24 Dec 26; D2194, D4432, D44, D45). "Sync" names 142's Hunter and
   149's Osprey, and stands on 142's Fri 17 Jul. 142 takes Hunter out, so from then on the meeting is 149's alone and theirs to
   change. Nobody moves squadron: this can be met today. What 149 types of it since must reach nothing of 142's Friday (the working
   day, "To go out", what 142's amendment publishes), and an earlier picture of that Friday put back (Undo, Redo, a saved plan,
   "Load onto working copy") must never be refused because the picture still holds the meeting's row. */
import { afterEach, expect, it } from 'vitest'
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
import { pendKeysFor, pendListHTML } from '../ui/pendlist'

withThird()
const EDIT = HOOKS.editMode
afterEach(() => { stashClear(); HOOKS.editMode = EDIT; view.setDayPreview(FRI, null); view.setRestArm(null, null) })
const HUNTER = 'prowler', OSPREY = 'osp9', FRI = 4
const friday = () => DAYS[FRI] as any
const own = () => INPUTS.find(x => x.iid === 'own') as any
const look = (who: Who, unit: string) => { elogFlush(); signInAs(who); enterSquadron(unit); elogLoad() }
const row = (g: any) => [g.prog, g.rmks, g.who, ...(g.more ?? [])].join(' / ') + (g.kept ? ' (dead)' : '')
const rows = () => (friday().ground || []).filter((g: any) => g.src === 'own' || g.prog === 'BRIEF').map(row)
/* "To go out": whose and what, the names, what changed, and whether it is a button */
const list = () => {
  const box = document.createElement('div'); box.innerHTML = dayApproved(FRI) ? pendListHTML(FRI) : ''
  const t = (e: Element, c: string) => e.querySelector(c)?.textContent ?? ''
  return [...box.querySelectorAll('.pl-item')].map(e => [t(e, '.pl-where'), t(e, '.pl-names'), t(e, '.pl-chg'), pendKeysFor(e as HTMLElement) ? 'button' : 'still'].join(' | '))
}
const names = () => Object.values(signShown(FRI) as any).filter(Boolean).length
const snap = () => daySnapOf(FRI, dayCurVer(FRI)) as any
const issued = () => ((snap() && snap().d.ground) || []).filter((g: any) => g.src === 'own').map(row)
const now = () => ({ rows: rows(), list: list(), issued: issued() })
const said = () => (HOOKS.toast as any).mock.calls.map((c: any[]) => String(c[0]))

/* ---- the presses ---- */
const four = () => expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'ignite'); setSign(FRI, 'sked', 'stiff'); setSign(FRI, 'plan', 'stiff'); setSign(FRI, 'appr', 'pump') }).ok).toBe(true)
const signed = () => { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'stiff'; g.plan = 'stiff'; g.appr = 'pump' }
/* the meeting filed, and 142's Friday holding nothing else */
const file = () => {
  look('saber', 'u142')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync', date: 'Jul 17', remarks: 'Trip', people: [{ p: HUNTER }, { p: OSPREY }] } as any) })).toBe(true)
  commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(friday(), { waves: [], dutywaves: [], sims: {}, allhands: [], ground: (friday().ground || []).filter((g: any) => g.src === 'own') }) })
  expect(rows(), 'the premise: the meeting stands on 142’s Friday').toEqual([`SYNC / Trip / ${HUNTER} / ${OSPREY}`])
}
const publish = () => { signed(); commitSetDayApproved(FRI, true); expect(dayApproved(FRI), 'the premise: published').toBe(true) }
const amend = () => { signed(); return commitPublishALDay(FRI) }
/* 142 takes Hunter out in the input's own window */
const handOver = () => expect(commitInput(own(), draftOf(own()) as any, [OSPREY]), '142 takes Hunter out').toBe(true)
/* 149's admin at the meeting, then 142's Friday looked at again by `who` */
const in149 = (fn: () => void, who: Who = 'saber') => { signInAs('kestrel'); enterSquadron('u149'); fn(); look(who, 'u142') }
/* …and the same by Saber, the master admin, who stays signed in and only looks at 149's schedule and back: his Undo list lives on (a
   sign-in empties it) */
const saberIn149 = (fn: () => void) => { enterSquadron('u149'); fn(); enterSquadron('u142') }
const retitle = () => expect(commitInput(own(), { ...draftOf(own()), title: 'Secret', remarks: 'Knee' } as any, [OSPREY]), 'the premise: 149’s admin may change it').toBe(true)
const brief = () => { expect(commitSchedVoid(SCHED_TYPES.mutate, () => { friday().ground = [...(friday().ground || []), { prog: 'BRIEF', str: '09:00', end: '10:00', who: HUNTER, more: [], rmks: '' }] }).ok).toBe(true) }
const BRIEF = `BRIEF /  / ${HUNTER}`, SYNC = `SYNC / Trip / ${HUNTER} / ${OSPREY}`

/* ---- what 149 types reaches nothing of 142's Friday ---- */
it('142’s amendment after 149 re-worded the meeting takes the meeting off Friday, and publishes nothing 149 typed', () => {
  file(); publish(); handOver()
  in149(retitle)
  const working = JSON.stringify([rows(), list()])
  expect(amend().ok).toBe(true)
  expect(working).not.toMatch(/Secret|Knee/i)
  expect(JSON.stringify([now(), snap()])).not.toMatch(/Secret|Knee/i)
  expect(now()).toEqual({ rows: [], list: [], issued: [] })
})
it('the hand-over takes the row off 142’s Friday at once, and nothing 149 types, re-dates or deletes since moves the row, the line’s words of it or the four names; only a delete is told, as a delete', () => {
  file(); publish(); handOver(); four()
  look('hunter', 'u142')
  const at = [now(), names()]
  expect(at).toEqual([{ rows: [], list: [`Sync · 2 people | Hunter, Osprey | on the programme → not on the programme | still`], issued: [SYNC] }, 4])
  in149(retitle, 'hunter')
  expect([now(), names()], '149 re-words it').toEqual(at)
  in149(() => expect(writeInputs(() => { own().date = 'Jul 24' })).toBe(true), 'hunter')
  expect([now(), names()], '149 moves it to the 24th').toEqual(at)
  in149(() => removeInput(own()), 'hunter')
  expect(own(), 'the premise: deleted').toBeUndefined()
  /* ACCEPTED FOR NOW (host-split.md; [MSQ-MOVE-TOLD]): once the record is gone, nothing tells 142's own delete from 149's later one,
     so the line's last words turn. None of 149's words shows, and the names stay. The kept line a hand-over writes cures it. */
  expect([now(), names()]).toEqual([{ rows: [], list: [`Sync · 2 people | Hunter, Osprey | on the programme → deleted | still`], issued: [SYNC] }, 4])
})

/* ---- a. Undo and Redo of 142's own step on that Friday ---- */
it.each([['149 having typed nothing', false], ['149 having re-worded it', true]])('a. REDO: an item added to Friday and undone, the hand-over, Redo — %s: the item is back, the meeting is not', (_n, typed) => {
  file(); publish(); brief()
  expect(globalUndo().ok).toBe(true)
  handOver(); if (typed) saberIn149(retitle)
  const r = globalRedo()
  report('a-redo', typed, r, now())
  expect(JSON.stringify(now())).not.toMatch(/Secret|Knee/i)
  expect([r.ok, rows()]).toEqual([true, [BRIEF]])
})
it.each([['149 having typed nothing', false], ['149 having re-worded it', true]])('a. UNDO pressed back through everything — %s: no press is stopped by the meeting’s row', (_n, typed) => {
  file(); publish(); brief(); handOver(); brief()
  if (typed) saberIn149(retitle)
  const got = [0, 1, 2, 3, 4, 5].map(() => { const u = globalUndo(); return [u.ok, u.reason ?? '', rows()] })
  report('a-undo', typed, got, now())
  expect(JSON.stringify([rows(), list()])).not.toMatch(/Secret|Knee/i)
  expect(got.map(x => x[0])).toEqual([true, true, true, true, true, true])
})

/* ---- b. a saved plan that holds the meeting ---- */
it.each([['a day not published', false], ['a published day', true]])('b. Plan A holds the meeting, Plan B is live, the hand-over, Plan A opened, on %s', (_n, pub) => {
  file()
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(FRI) })
  if (pub) publish()
  const [a, b] = dayDrafts(FRI); expect(curDraftId(FRI)).toBe(b.id)
  brief(); handOver()
  HOOKS.editMode = () => true;(HOOKS.toast as any).mockClear()
  switchDraft(FRI, a.id)
  const opened = curDraftId(FRI) === a.id
  report('b', pub, opened, now(), said())
  expect(opened, '142 can still open its own Plan A').toBe(true)
  expect(rows()).toEqual([])
})

/* ---- c. "Load onto working copy" ---- */
const press = (ver: string) => {
  const b = document.createElement('button'); b.dataset.restore = String(FRI); b.dataset.rver = ver; document.body.append(b)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
}
it.each([['nothing else changed', false], ['an item added since', true]])('c. the published Friday loaded back after the hand-over, %s: what the button counts is what the load does', (_n, added) => {
  file(); publish(); handOver(); if (added) brief()
  view.setPage('editsched'); HOOKS.editMode = () => true
  const ver = dayCurVer(FRI) as string, count = dayDiscardCount(FRI, ver)
  const before = now();(HOOKS.toast as any).mockClear()
  press(ver); if (view.restArmed(FRI, ver)) press(ver)
  report('c', added, count, before, now(), said())
  expect(count, 'the button').toBe(added ? 1 : 0)
  expect(rows(), 'the load').toEqual([])
  expect(dayDiscardCount(FRI, ver), 'nothing left to discard').toBe(0)
})

/* ---- d. the hand-over taken back ---- */
it.each(['nothing', 'a sign-off', 'an item added'])('d. the hand-over, then %s on that Friday, then Undo until the hand-over is taken back: Friday as published', what => {
  file(); publish(); four()
  const as = [now(), names()]
  handOver()
  if (what === 'a sign-off') expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'ignite') }).ok).toBe(true)
  if (what === 'an item added') brief()
  const u = [globalUndo()]; if (what !== 'nothing') u.push(globalUndo())
  report('d', what, u.map(x => [x.ok, x.reason ?? '']), as, now(), names())
  expect(u.every(x => x.ok)).toBe(true)
  expect([now(), names()]).toEqual(as)
})
function report(...x: unknown[]) { console.log('CASE', JSON.stringify(x)) }
