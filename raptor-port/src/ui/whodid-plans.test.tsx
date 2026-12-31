// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES ROUND PLANS ([ASTRA-LOOK-BACK-FAULTS], names plan §2, 9; D99, D4597, D4721). A day with several plans is
   not built in the order things were pressed, so each plan carries the lines that built it (engine/waiting.ts DayDid `park`, `put`;
   state/changelines.ts plansIn). Every road of the order, each by the app's own doors: the plans menu's "+ Alt Plan", the switch,
   Manage plans' rename and delete, Undo and Redo, a version loaded, an amendment out and taken back.
   The readings held here (the agent's, told to him): whoever puts a plan in is named for what stood on it as the day went out; what
   was changed on a plan since stays theirs who changed it, with its own time; a copy names nobody and takes nobody's name. */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { ACCT, pastMidnight, signOut, useMsqWorld } from '../test-support/msq-world'
import { postOut } from '../leavewar/sync'
import { settleWorld } from '../test-support/world'
import { arrow, as, day, di, freshDay, out, plan, route, signAll, twoPlans } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { curDraftId, dayDrafts, draftDelete, draftDup, draftRename } from '../engine/drafts'
import { ELOG, elogLoad } from '../engine/editlog'
import { store } from '../engine/hooks'
import { dayApproved, dayCurVer } from '../engine/publish'
import { UNIT } from '../engine/unitview'
import { saveAccess } from '../state/accounts'
import { deletePerson } from '../state/person-delete'
import { pickSquadron } from '../state/pick'
import { commitPublishALDay, commitSchedVoid, commitSetDayApproved, commitUnpublish, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { afterSchedMutate, loadWeek, writeSlot, writeText } from '../state/store'
import { setBoardDay, setPage } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { actsOf, lineOf } from '../engine/waiting'
import { elogStanding } from '../engine/editlog'
import { planMenu, switchDraft } from './board'
import { AirPop } from './Modals'
import { writeSign } from './oilsign'
import { pendListHTML } from './pendlist'
import { setAirKey } from './pops'
import { routeFocusOut } from './textedit'

useMsqWorld()
beforeEach(freshDay)

/* the plans menu's own "+ Alt Plan" */
const dup = () => { const a = document.createElement('button'); document.body.append(a); planMenu(a, di); document.querySelector<HTMLElement>('.wavemenu [data-plandup]')!.click(); a.remove(); settleWorld() }
/* the start time of a row of the Programme, typed */
const t = (row: number, v: string) => { writeText(`ap:0.${row}.str`, v); settleWorld() }
const ROW = ['SODB', 'MET + NOTAM BRIEF', 'FLIGHT SAFETY STAND-DOWN', 'WPNS & TACTICS SYNC', 'STANDARDISATION MEETING']
const ids = () => dayDrafts(di).map((x: any) => String(x.id))
/* each waiting line: its place, and who and when */
const lines = (at = di) => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(at)
  return [...d.querySelectorAll('.pl-item')].map(r => ({ where: r.querySelector('.pl-where')?.textContent || '', what: [...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), who: r.querySelector('.pl-who')?.firstChild?.textContent || '', when: r.querySelector('.pl-who')?.lastChild?.textContent || '' }))
}
/* who is named for each row of the Programme that waits */
const by = (at = di) => Object.fromEntries(lines(at).map(l => [ROW.indexOf(l.where) >= 0 ? ROW.indexOf(l.where) : l.where, l.who]))
const when = (row: number) => lines().find(l => l.where === ROW[row])?.when
/* a third hand: 149's admin, given Plan of this squadron by its master admin, working on this squadron's week */
const kestrelMayPlan = () => { as('saber', 7); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBe(null) }
const hand = (who: string, hour: number, m = 0) => { as(who, hour, m); if (UNIT !== 'u142') { pickSquadron('u142'); setPage('editsched'); setBoardDay(di) } expect(UNIT).toBe('u142') }
const rename = (id: string, name: string) => { expect(schedWriteValue(SCHED_TYPES.draftRename, () => draftRename(di, id, name))).toBe(true); settleWorld() }
const del = (id: string) => { expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(di, id))).toBe(true); settleWorld() }
const tick = async () => { settleWorld(); await Promise.resolve(); await Promise.resolve() }
/* Plans A and B before the day goes out, B holding one change of its own (row 3), the day out from A */
const twoBefore = () => { as('saber', 8); const { a, b } = twoPlans(); t(3, '11:45'); plan(a); out(); return { a, b } }
const twoB = () => String(dayDrafts(di)[1].id)

describe('a switch', () => {
  it('whoever puts a plan in is named for what stood on it as the day went out; back and in again by another, it is that one', () => {
    const { a, b } = twoBefore()
    hand('saber', 9); plan(b); expect(by()).toEqual({ 3: 'Saber' }); expect(when(3)).toBe('15/7 09:00')
    hand('saber', 10); plan(a); expect(lines()).toEqual([])
    hand('hunter', 11); plan(b); expect(by()).toEqual({ 3: 'Hunter' }); expect(when(3)).toBe('15/7 11:00')
  })
  it('what was changed on a plan since stays theirs, with its own time, however often anybody looks at another', () => {
    const { a, b } = twoBefore()
    hand('saber', 9); plan(b); hand('saber', 9, 30); t(0, '05:05'); expect(by()).toEqual({ 0: 'Saber', 3: 'Saber' })
    for (const h of [10, 11, 12]) { hand('hunter', h); plan(a); expect(lines()).toEqual([]); plan(b) }
    expect(by()).toEqual({ 0: 'Saber', 3: 'Hunter' }); expect(when(0)).toBe('15/7 09:30'); expect(when(3)).toBe('15/7 12:00')
  })
  it('the same change made on two plans by two people: on each plan, the one who made it there', () => {
    as('saber', 8); const { a, b } = twoPlans(); out()
    hand('saber', 9); t(0, '05:05'); expect(by()).toEqual({ 0: 'Saber' })
    hand('hunter', 10); plan(a); expect(lines()).toEqual([]); t(0, '05:05'); expect(by()).toEqual({ 0: 'Hunter' })
    hand('saber', 11); plan(b); expect(by()).toEqual({ 0: 'Saber' }); expect(when(0)).toBe('15/7 09:00')
    hand('saber', 12); plan(a); expect(by()).toEqual({ 0: 'Hunter' }); expect(when(0)).toBe('15/7 10:00')
  })
  it('a change put back by hand on one plan is not there, on that plan or after a look', () => {
    as('saber', 8); const { a, b } = twoPlans(); out()
    hand('saber', 9); t(0, '05:05'); hand('hunter', 10); t(0, '07:45'); expect(lines()).toEqual([])
    plan(a); plan(b); expect(lines()).toEqual([])
    hand('saber', 11); t(0, '05:05'); plan(a); plan(b); expect(by()).toEqual({ 0: 'Saber' }); expect(when(0)).toBe('15/7 11:00')
  })
  it('a line typed again on one plan: the hand that typed it too, and still after another\'s look', () => {
    const A = 'IN TIME 09:00 + WX', B = 'IN TIME 07:00 + NOTAMS', C = 'IN TIME 08:00 + STEP'
    as('saber', 8); day().waves[0].intimes = [A, B, C]; const { a, b } = twoPlans(); out()
    const order = () => lines().filter(l => /order changed/i.test(l.where + l.what)).map(l => l.who)
    hand('saber', 9); arrow('mv:it.0.0.1', 'mv:it.0.0.2'); settleWorld(); expect(order()).toEqual(['Saber'])
    hand('hunter', 10); route({ itdel: '0|0|0' }); route({ itadd: '0|0' }); writeIn(2, A); expect(day().waves[0].intimes).toEqual([C, B, A]); expect(order()).toEqual(['Saber, Hunter'])
    hand('saber', 11); plan(a); expect(lines()).toEqual([]); plan(b); expect(order()).toEqual(['Saber, Hunter'])
  })
})
/* an In-time box typed in and left (ui/textedit.ts) */
function writeIn(i: number, words: string) {
  const box = document.createElement('span'); box.setAttribute('contenteditable', 'true'); box.dataset.itline = `0|0|${i}`; box.textContent = words
  document.body.append(box); try { routeFocusOut({ target: box } as any) } finally { box.remove() }
  settleWorld()
}

describe('"+ Alt Plan": a copy names nobody and takes nobody\'s name', () => {
  it('as the day\'s first press, twice running, and after the week is left and come back to', async () => {
    hand('saber', 8); out(); hand('saber', 9); t(0, '05:05')
    hand('hunter', 10); dup(); expect(by()).toEqual({ 0: 'Saber' }); dup(); expect(by()).toEqual({ 0: 'Saber' }); expect(ids()).toHaveLength(3)
    loadWeek('20/07/2026'); await tick(); loadWeek('13/07/2026'); await tick(); elogLoad(); expect(by()).toEqual({ 0: 'Saber' }); expect(when(0)).toBe('15/7 09:00')
  })
  it('after a look at another plan (the fault of 28 Dec), and from Plan A after B was changed', () => {
    as('saber', 8); const { a, b } = twoPlans(); out()
    hand('saber', 9); t(0, '05:05')
    hand('hunter', 10); plan(a); plan(b); dup(); expect(by()).toEqual({ 0: 'Saber' })
    const c = String(curDraftId(di))
    hand('hunter', 11); plan(a); expect(lines()).toEqual([]); dup(); expect(lines()).toEqual([])
    hand('hunter', 12); plan(b); expect(by()).toEqual({ 0: 'Saber' }); plan(c); expect(by()).toEqual({ 0: 'Saber' }); expect(when(0)).toBe('15/7 09:00')
  })
  it('a change on the copy does not show on the original, and comes back with the copy', () => {
    hand('saber', 8); out(); hand('saber', 9); t(0, '05:05')
    hand('hunter', 10); dup(); const [one, two] = ids() as [string, string]; t(1, '05:15'); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter' })
    hand('hunter', 11); plan(one); expect(by()).toEqual({ 0: 'Saber' })
    hand('saber', 12); plan(two); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter' }); expect(when(1)).toBe('15/7 10:00')
  })
  it('a change by Saber, copied by Hunter, changed further on the copy by Kestrel (another squadron\'s admin who may plan this one)', () => {
    kestrelMayPlan(); hand('saber', 8); out(); hand('saber', 9); t(0, '05:05'); t(1, '05:15')
    hand('hunter', 10); dup(); const [one, two] = ids() as [string, string]; expect(by()).toEqual({ 0: 'Saber', 1: 'Saber' })
    hand('kestrel', 11); t(1, '05:16'); t(2, '08:35'); expect(by()).toEqual({ 0: 'Saber', 1: 'Kestrel', 2: 'Kestrel' })
    hand('kestrel', 12); plan(one); expect(by()).toEqual({ 0: 'Saber', 1: 'Saber' })
    hand('hunter', 13); plan(two); expect(by()).toEqual({ 0: 'Saber', 1: 'Kestrel', 2: 'Kestrel' })
  })
  it('a copy of a plan that brought something: what it brought keeps the name it had; put in again, it is whoever puts it in', () => {
    kestrelMayPlan(); const { a, b } = twoBefore()
    hand('hunter', 9); plan(b); expect(by()).toEqual({ 3: 'Hunter' })
    hand('saber', 10); dup(); const c = String(curDraftId(di)); expect(by()).toEqual({ 3: 'Hunter' }); expect(when(3)).toBe('15/7 09:00')
    hand('saber', 11); t(0, '05:05'); plan(a); expect(lines()).toEqual([])
    hand('kestrel', 12); plan(c); expect(by()).toEqual({ 0: 'Saber', 3: 'Kestrel' })
    hand('saber', 13); plan(b); expect(by()).toEqual({ 3: 'Saber' })
  })
})

describe('rename, delete, and an id used twice', () => {
  it('a rename moves no name', () => {
    const { a, b } = twoBefore()
    hand('saber', 9); plan(b); t(0, '05:05'); const was = JSON.stringify(lines())
    hand('hunter', 10); rename(a, 'Wet plan'); rename(b, 'Dry plan'); expect(JSON.stringify(lines())).toBe(was)
    plan(a); plan(b); expect(by()).toEqual({ 0: 'Saber', 3: 'Hunter' })
  })
  it('a parked plan deleted, down to one, then "+ Alt Plan" again: the new plans, which take the old ids, carry their own lines', () => {
    hand('saber', 8); out(); hand('saber', 9); t(0, '05:05')
    hand('hunter', 10); dup(); const [one, two] = ids() as [string, string]; t(1, '05:15')
    del(one); expect(ids()).toEqual([]); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter' })
    hand('saber', 11); dup(); expect(ids()).toEqual([one, two]); t(2, '08:35'); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter', 2: 'Saber' })
    hand('hunter', 12); plan(one); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter' }); expect(when(1)).toBe('15/7 10:00')
    hand('hunter', 13); plan(two); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter', 2: 'Saber' })
  })
  it('three plans and four, made before the day went out and after', () => {
    kestrelMayPlan(); const { a, b } = twoBefore()
    hand('saber', 9); dup(); const c = String(curDraftId(di)); t(0, '05:05')                    // C: a copy of A since the day went out, changed by Saber
    hand('hunter', 10); plan(b); expect(by()).toEqual({ 3: 'Hunter' }); t(1, '05:15'); dup(); const d = String(curDraftId(di))   // D: a copy of B
    hand('kestrel', 11); t(2, '08:35'); expect(by()).toEqual({ 1: 'Hunter', 2: 'Kestrel', 3: 'Hunter' })
    hand('kestrel', 12); plan(c); expect(by()).toEqual({ 0: 'Saber' }); plan(a); expect(lines()).toEqual([])
    hand('saber', 13); plan(b); expect(by()).toEqual({ 1: 'Hunter', 3: 'Saber' })
    hand('kestrel', 14); plan(d); expect(by()).toEqual({ 1: 'Hunter', 2: 'Kestrel', 3: 'Kestrel' }); expect(ids()).toHaveLength(4)
  })
})

describe('Undo, Redo, a reload', () => {
  it('Undo and Redo of a copy, of a change, of a switch: each gives the names of before it and after it', () => {
    hand('saber', 8); out(); hand('saber', 9); t(0, '05:05')
    hand('hunter', 10); dup(); const [one] = ids() as [string]
    expect(globalUndo().ok).toBe(true); settleWorld(); expect(ids()).toEqual([]); expect(by()).toEqual({ 0: 'Saber' })
    expect(globalRedo().ok).toBe(true); settleWorld(); expect(ids()).toHaveLength(2); expect(by()).toEqual({ 0: 'Saber' })
    t(1, '05:15'); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter' })
    plan(one); expect(by()).toEqual({ 0: 'Saber' })
    expect(globalUndo().ok).toBe(true); settleWorld(); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter' })
    expect(globalUndo().ok).toBe(true); settleWorld(); expect(by()).toEqual({ 0: 'Saber' })
    expect(globalRedo().ok).toBe(true); settleWorld(); expect(by()).toEqual({ 0: 'Saber', 1: 'Hunter' })
    expect(globalRedo().ok).toBe(true); settleWorld(); expect(by()).toEqual({ 0: 'Saber' }); elogLoad(); expect(by()).toEqual({ 0: 'Saber' })
  })
  it('a switch undone: the plan left stands again with its own names, and the plan gone back to keeps its own', () => {
    const { a, b } = twoBefore()
    hand('saber', 9); plan(b); t(0, '05:05')
    hand('hunter', 10); plan(a); t(1, '05:15'); expect(by()).toEqual({ 1: 'Hunter' })
    plan(b); expect(by()).toEqual({ 0: 'Saber', 3: 'Hunter' })
    expect(globalUndo().ok).toBe(true); settleWorld(); expect(by()).toEqual({ 1: 'Hunter' })
    expect(globalUndo().ok).toBe(true); settleWorld(); expect(lines()).toEqual([])
    expect(globalUndo().ok).toBe(true); settleWorld(); expect(by()).toEqual({ 0: 'Saber', 3: 'Saber' })
    expect(globalRedo().ok).toBe(true); settleWorld(); expect(lines()).toEqual([])
  })
  it('the week left and come back to, and the history read again from what is saved', async () => {
    const { a, b } = twoBefore()
    hand('saber', 9); plan(b); t(0, '05:05'); hand('hunter', 10); plan(a); plan(b); const was = JSON.stringify(lines())
    loadWeek('20/07/2026'); await tick(); loadWeek('13/07/2026'); await tick(); elogLoad()
    expect(JSON.stringify(lines())).toBe(was); expect(by()).toEqual({ 0: 'Saber', 3: 'Hunter' })
    hand('saber', 11); plan(a); plan(b); expect(by()).toEqual({ 0: 'Saber', 3: 'Saber' })
  })
})

describe('a version, an amendment', () => {
  it('an older version loaded onto a plan: whoever loaded it, and it stays theirs on that plan', async () => {
    hand('saber', 8); out(); const orig = String(dayCurVer(di))
    hand('saber', 9); t(0, '05:05'); signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); settleWorld(); expect(lines()).toEqual([])
    hand('saber', 10); dup(); const [one, two] = ids() as [string, string]
    hand('hunter', 11); route({ restore: '0', rver: orig }); await tick(); expect(by()).toEqual({ 0: 'Hunter' })
    hand('saber', 12); plan(one); expect(lines()).toEqual([]); plan(two); expect(by()).toEqual({ 0: 'Hunter' }); expect(when(0)).toBe('15/7 11:00')
  })
  it('an amendment out and taken back between two switches', async () => {
    kestrelMayPlan(); const { a, b } = twoBefore()
    hand('saber', 9); plan(b); t(0, '05:05'); expect(by()).toEqual({ 0: 'Saber', 3: 'Saber' })
    signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); settleWorld(); expect(lines()).toEqual([])
    hand('hunter', 10); plan(a); expect(by()).toEqual({ 0: 'Hunter', 3: 'Hunter' })          // against AL1, Plan A brings both back
    hand('hunter', 11); commitUnpublish(di); await tick(); expect(lines()).toEqual([])        // against the Original, Plan A is as it went out
    hand('kestrel', 12); plan(b); expect(by()).toEqual({ 0: 'Saber', 3: 'Kestrel' }); expect(when(0)).toBe('15/7 09:00')
  })
  it('the day taken back and put out again under the same number: a plan parked before that is whoever puts it in', async () => {
    const { a } = twoBefore()                                                                  // out from Plan A; Plan B holds row 3
    hand('saber', 9); plan(twoB()); expect(by()).toEqual({ 3: 'Saber' })                       // Plan A is parked, the day out as the Original
    hand('saber', 10); commitUnpublish(di); await tick(); expect(dayApproved(di)).toBe(false)
    hand('saber', 10, 30); out(); expect(lines()).toEqual([])                                   // out again, from Plan B: the Original once more
    hand('hunter', 11); plan(a); expect(by()).toEqual({ 3: 'Hunter' }); expect(when(3)).toBe('15/7 11:00')
  })
  it('an amendment taken back with its plan still the live day: what waited waits again under its own hands', async () => {
    const { b } = twoBefore()
    hand('saber', 9); plan(b); hand('hunter', 10); t(0, '05:05')
    signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); settleWorld(); expect(lines()).toEqual([])
    hand('hunter', 11); commitUnpublish(di); await tick(); expect(by()).toEqual({ 0: 'Hunter', 3: 'Saber' })
  })
})

describe('what it cannot know', () => {
  it('the history\'s limit reached between: what the lost lines did reads "earlier", never whoever came back to the plan', () => {
    const { a, b } = twoBefore()
    hand('saber', 9); plan(b); t(0, '05:05')
    hand('hunter', 10); plan(a); plan(b); expect(by()).toEqual({ 0: 'Saber', 3: 'Hunter' })
    const cap = ELOG.cap; ELOG.cap = 2
    try { hand('hunter', 11); t(1, '05:15'); expect(ELOG.rows).toHaveLength(2); expect(by()).toEqual({ 0: 'earlier', 1: 'Hunter', 3: 'Hunter' }) } finally { ELOG.cap = cap }
  })
  it('the record of a putting-in that cannot be read: what was done before it on another plan is never taken for this one\'s', () => {
    as('saber', 8); const { a, b } = twoPlans(); t(0, '05:05'); plan(a); out()                 // Plan B holds 05:05 as the day goes out
    hand('saber', 9); t(0, '05:05'); expect(by()).toEqual({ 0: 'Saber' })                       // Saber makes the same change on Plan A
    hand('hunter', 10); plan(b); expect(by()).toEqual({ 0: 'Hunter' })                          // Plan B brings its own: Hunter's
    let spoilt = 0
    for (const k of store.keys('elog:')) { const r: any = store.get(k, null); if (r?.did && Object.values(r.did).some((d: any) => d.put)) { store.set(k, { ...r, did: { '2026-07-13': { put: 7 } } }); spoilt++ } }
    expect(spoilt).toBe(1); elogLoad()
    expect(by()[0]).not.toBe('Saber'); expect(['earlier', '']).toContain(by()[0])
  })
})

describe('the build\'s own promises', () => {
  const built = () => { const iso = '2026-07-13', { active, out: at, wall } = elogStanding(di, iso); return actsOf(ELOG.rows, iso, lineOf(ELOG.rows, iso, active, wall), at).map(x => [x.by.lineId, JSON.stringify(x.did)]) }
  it('a copy leaves the acts that built the day the very same, one for one: it cannot take a name, whatever came before it', () => {
    const { a, b } = twoBefore()
    hand('saber', 9); plan(b); t(0, '05:05'); hand('hunter', 10); plan(a); t(1, '05:15'); plan(b)
    const was = built(); expect(was.length).toBeGreaterThan(1)
    hand('hunter', 11); dup(); expect(built()).toEqual(was); dup(); expect(built()).toEqual(was)
    rename(a, 'Other'); expect(built()).toEqual(was); del(a); expect(built()).toEqual(was)
  })
  it('every parking stamps the plan: a ticket of its own, and the issue the day stood at', () => {
    as('saber', 8); const { a, b } = twoPlans(); const stamp = (id: string) => dayDrafts(di).find((x: any) => x.id === id).parked as [string, number]
    expect(stamp(a)[1]).toBe(-1); expect(stamp(b)).toBeUndefined()
    plan(a); const first = stamp(b); expect(first[1]).toBe(-1); out()
    hand('saber', 9); plan(b); expect(stamp(a)[1]).toBe(0); plan(a); expect(stamp(b)[1]).toBe(0); expect(stamp(b)[0]).not.toBe(first[0])
    t(0, '05:05'); signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); settleWorld(); dup()
    expect(stamp(a)[1]).toBe(1); expect(new Set(dayDrafts(di).map((x: any) => x.parked?.[0]).filter(Boolean)).size).toBe(2)
  })
  it('words typed in the Traffic window and not yet told when the plan is switched: nobody who comes back to that plan is named for them', async () => {
    ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
    as('saber', 8); day().waves[0].traffic = ['TANKER 0900', 'HELO 1000']; const { a, b } = twoPlans(); out()
    hand('hunter', 10); setAirKey('0|0')
    const host = document.createElement('div'); document.body.append(host); const root = createRoot(host)
    await act(async () => { root.render(createElement(AirPop)) })
    const box = host.querySelector('[data-airi="0"]') as HTMLInputElement
    try {
      await act(async () => { box.focus(); box.value = 'BUS 0900'; box.dispatchEvent(new Event('input', { bubbles: true })) })
      afterSchedMutate(); settleWorld()                                                        // saved by something else: no line yet
      plan(a);
      await act(async () => { box.blur() })
    } finally { await act(async () => { root.unmount() }); host.remove(); setAirKey(null) }
    await tick();
    hand('saber', 11); plan(b);
    expect(lines().map(l => l.who)).not.toContain('Saber')
  })
})

describe('a person deleted while their plan is parked', () => {
  const THU = 3, off = () => lines(THU).filter(l => /taken off/.test(l.what)).map(l => l.who)
  const outThu = async () => {
    for (const [k, p] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']] as const) writeSign(THU, k, p)
    commitSetDayApproved(THU, true); expect(dayApproved(THU)).toBe(true); await tick()
  }
  const dupThu = () => { commitSchedVoid('sched.slot', () => { draftDup(THU) }); settleWorld(); const b = String(curDraftId(THU)); return { a: dayDrafts(THU).map((x: any) => String(x.id)).find(x => x !== b)!, b } }
  const planThu = (id: string) => { setBoardDay(THU); commitSchedVoid('sched.slot', () => { expect(switchDraft(THU, id)).toBe(true) }); settleWorld() }
  it('parked since the day went out: whoever deleted them, not whoever puts the plan back in', async () => {
    as('saber', 8); writeSlot('3.0.0.0.p', 'rocky'); await tick(); const { a, b } = dupThu(); await outThu()
    as('saber', 9); planThu(a); await tick()
    as('hunter', 10); expect(deletePerson('rocky')).toBe(null); await tick()
    as('saber', 11); planThu(b); await tick()
    expect(DAYS[THU].waves[0].formations[0].aircraft[0].p).toBeFalsy(); expect(off().length).toBeGreaterThan(0); expect(new Set(off())).toEqual(new Set(['Hunter']))
  })
  it('parked before the day went out: whoever deleted them, not whoever puts the plan in', async () => {
    as('saber', 8); writeSlot('3.0.0.0.p', 'rocky'); await tick(); const { a } = dupThu(); await outThu()   // Plan A, parked before the day went out, holds him too
    as('hunter', 10); expect(deletePerson('rocky')).toBe(null); await tick(); expect(new Set(off())).toEqual(new Set(['Hunter']))
    as('saber', 11); planThu(a); await tick()
    expect(DAYS[THU].waves[0].formations[0].aircraft[0].p).toBeFalsy(); expect(off().length).toBeGreaterThan(0); expect(new Set(off())).toEqual(new Set(['Hunter']))
  })
  it('a posting out that runs by itself while the plan is parked since the day went out: whoever set the posting, not whoever puts the plan back in', async () => {
    as('saber', 8); writeSlot('3.0.0.0.p', 'rocky'); await tick(); const { a, b } = dupThu(); await outThu()
    as('saber', 9); planThu(a); await tick()
    as('hunter', 10); expect(postOut('rocky', '2026-07-16', 'delete')).toBe(true); await tick()
    signOut(); as('saber', 21); setBoardDay(THU); pastMidnight(); await tick()
    planThu(b); await tick()
    expect(DAYS[THU].waves[0].formations[0].aircraft[0].p).toBeFalsy(); expect(off().length).toBeGreaterThan(0); expect(new Set(off())).toEqual(new Set(['Hunter']))
  })
  it('a posting out that runs by itself while the plan is parked before the day went out: whoever set the posting, not whoever puts the plan in', async () => {
    as('saber', 8); writeSlot('3.0.0.0.p', 'rocky'); await tick(); const { a } = dupThu(); await outThu()
    as('hunter', 10); expect(postOut('rocky', '2026-07-16', 'delete')).toBe(true); await tick()
    signOut(); as('saber', 21); setBoardDay(THU); pastMidnight(); await tick(); expect(new Set(off())).toEqual(new Set(['Hunter']))
    planThu(a); await tick()
    expect(DAYS[THU].waves[0].formations[0].aircraft[0].p).toBeFalsy(); expect(off().length).toBeGreaterThan(0); expect(new Set(off())).toEqual(new Set(['Hunter']))
  })
})
