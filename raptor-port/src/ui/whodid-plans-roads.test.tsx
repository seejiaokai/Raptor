// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES ROUND PLANS: THE ROADS THAT TOOK A NAME ([ASTRA-LOOK-BACK-FAULTS], names plan §3 rows 7 to 7c and §10; D99, D4721).
   The first two are the fault he was told of. The rest came from the second designer's trial, run against the design that was built: two of
   them (a time of two parts, an In-time line typed over) still gave a wrong name there, and what cured them is held here. Each by the app's
   own doors. */
import { beforeEach, describe, expect, it } from 'vitest'
import { pastMidnight, signOut, useMsqWorld } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { as, cleanDay, day, di, names, out, plan, route, signAll, twoPlans, waits } from '../test-support/waiting-kit'
import { curDraftId, dayDrafts, draftDelete, draftDup } from '../engine/drafts'
import { ELOG, elogFlush, elogLoad, logAction } from '../engine/editlog'
import { store } from '../engine/hooks'
import { dayCurVer, markLines } from '../engine/publish'
import { postOut } from '../leavewar/sync'
import { commitPublishALDay, commitSchedVoid, commitSetDayApproved, commitUnpublish, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { afterSchedMutate, writeSlot, writeText } from '../state/store'
import { restArmed } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { planMenu, switchDraft } from './board'
import { writeSign } from './oilsign'

useMsqWorld()
beforeEach(cleanDay)

const tick = async () => { settleWorld(); await Promise.resolve(); await Promise.resolve() }
/* the plans menu's own "+ Alt Plan"; the new plan's id */
const dup = () => { const a = document.createElement('button'); document.body.append(a); planMenu(a, di); document.querySelector<HTMLElement>('.wavemenu [data-plandup]')!.click(); a.remove(); settleWorld(); return String(curDraftId(di)) }
const start = (v: string, row = 0) => { writeText(`ap:0.${row}.str`, v); settleWorld() }
const del = (id: string) => { expect(schedWriteValue(SCHED_TYPES.draftDelete, () => draftDelete(di, id))).toBe(true); settleWorld() }
/* who is named on the line that says these words */
const whose = (words: string, at = di) => waits(at).find(l => l[1].includes(words))?.[2]
const undo = () => { expect(globalUndo().ok).toBe(true); settleWorld() }
const redo = () => { expect(globalRedo().ok).toBe(true); settleWorld() }
/* the day out with two plans, Saber's change on Plan B, and Hunter at the desk */
const looked = () => { as('saber', 8); const p = twoPlans(); out(); as('saber', 9); start('05:05'); as('hunter', 10); return p }

describe('a look, then "+ Alt Plan" (the fault of 28 Dec 26)', () => {
  it('plans made before the day went out: the change stays Saber\'s through a copy, a look, and a copy after the look', () => {
    const { a, b } = looked(); expect(names()).toEqual(['Saber'])
    dup(); expect(names(), 'a copy with no look first').toEqual(['Saber'])
    plan(a); plan(b); expect(names(), 'a look').toEqual(['Saber'])
    dup(); expect(names(), 'a copy after a look').toEqual(['Saber'])
  })
  it('the day out with no plans, then two made: the first copied again', () => {
    as('saber', 9); out(); start('05:05'); as('hunter', 10); dup()
    const one = String(dayDrafts(di)[0]!.id)
    plan(one); expect(names()).toEqual(['Saber']); dup(); expect(names(), 'the first copied again').toEqual(['Saber'])
  })
})

describe('what a plan brought, and what was typed on it since', () => {
  it('one time change, its start brought with the plan and its end typed since: whoever typed it, after another\'s look too', async () => {
    as('saber', 8); const { a, b } = twoPlans(); start('05:05'); plan(a); out()
    as('saber', 9); plan(b); writeText('ap:0.0.end', '07:55'); await tick(); expect(waits()).toHaveLength(1); expect(names()).toEqual(['Saber'])
    as('hunter', 10); plan(a); plan(b); await tick(); expect(waits()).toHaveLength(1); expect(names()).toEqual(['Saber'])
  })
  it('an In-time line that differed as the day went out, typed over since: whoever typed it, after a look and a copy', async () => {
    as('saber', 8); day().waves[0].intimes = ['TANKER 0900']; const { a, b } = twoPlans()
    const type = (v: string) => { const prev = day().waves[0].intimes.slice(); day().waves[0].intimes = [v]; markLines('it:0.0', prev, [v], ' / '); afterSchedMutate(); settleWorld() }
    type('TANKER 1000'); plan(a); out()
    as('saber', 9); plan(b); type('TANKER 1100'); await tick(); expect(names()).toEqual(['Saber'])
    as('hunter', 10); plan(a); plan(b); dup(); await tick(); expect(names()).toEqual(['Saber'])
  })
  it('brought and typed side by side, through copies, deletes and a new plan under an old plan\'s id', () => {
    as('saber', 8); const { a, b } = twoPlans(); writeText('ap:0.2.rmks', 'OLD'); settleWorld(); plan(a); out()
    as('saber', 9); plan(b); start('05:05')
    as('hunter', 10); plan(a); plan(b)
    const both = (at: string) => { expect(whose('OLD'), at).toBe('Hunter'); expect(whose('05:05'), at).toBe('Saber') }
    both('looked')
    const c = dup(); start('05:55'); plan(b); both('back from the copy')
    del(c); expect(dup(), 'the id is used again').toBe(c); both('copied under the old id')
    del(b); del(a); expect(dayDrafts(di)).toHaveLength(0)
    expect(dup()).toBe(b); both('down to one, then copied'); plan(a); both('the first of the two'); plan(b); both('and back')
  })
})

describe('Undo, an amendment, a version, a posting', () => {
  it('Undo and Redo of the copy, of a change on it, and of a switch', async () => {
    const { b } = looked(), c = dup(); await tick(); expect(names()).toEqual(['Saber'])
    undo(); expect(curDraftId(di)).toBe(b); expect(names()).toEqual(['Saber']); redo(); expect(curDraftId(di)).toBe(c); expect(names()).toEqual(['Saber'])
    start('05:15'); await tick(); expect(names()).toEqual(['Hunter']); undo(); expect(names()).toEqual(['Saber']); redo(); expect(names()).toEqual(['Hunter'])
    plan(b); await tick(); expect(names()).toEqual(['Saber']); undo(); expect(names()).toEqual(['Hunter']); redo(); expect(names()).toEqual(['Saber'])
    elogLoad(); expect(names()).toEqual(['Saber'])
  })
  it('an amendment out, a switch and a copy, and the amendment taken back', async () => {
    const { a, b } = looked(); signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); await tick()
    plan(a); expect(names()).toEqual(['Hunter']); dup(); expect(names()).toEqual(['Hunter']); start('05:25', 1)
    expect((commitUnpublish(di) as any).ok).toBe(true); await tick(); expect(names()).toEqual(['Hunter'])
    plan(b); expect(names()).toEqual(['Saber']); plan(a); expect(waits()).toEqual([]); plan(b); elogLoad(); expect(names()).toEqual(['Saber'])
  })
  it('an older version loaded onto a plan: its loader, after another\'s look and a copy', async () => {
    as('saber', 8); const { a, b } = twoPlans(); out(); const v = String(dayCurVer(di))
    as('saber', 9); start('05:05'); signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); await tick()
    as('hunter', 10); route({ restore: '0', rver: v }); if (restArmed(di, v)) route({ restore: '0', rver: v }); await tick(); expect(names()).toEqual(['Hunter'])
    as('saber', 11); plan(a); expect(names()).toEqual(['Saber']); plan(b); expect(names()).toEqual(['Hunter'])
    dup(); await tick(); elogLoad(); expect(names()).toEqual(['Hunter'])
  })
  it('a time put back on the copy, not on its original', () => {
    as('saber', 8); out(); const was = day().allhands[0].str
    as('saber', 9); start('05:05'); as('hunter', 10); const b = dup(), a = String(dayDrafts(di).find((p: any) => p.id !== b)!.id)
    start(was); expect(waits()).toEqual([]); plan(a); expect(names()).toEqual(['Saber']); plan(b); expect(waits()).toEqual([])
  })
  it('a person posted out off a plan set aside: whoever set the posting, and the plan\'s own change stays its maker\'s', async () => {
    const THU = 3
    as('saber', 8); writeSlot('3.0.0.0.p', 'rocky'); await tick()
    commitSchedVoid('sched.slot', () => { draftDup(THU) }); await tick()
    const b = curDraftId(THU), a = dayDrafts(THU).find((p: any) => p.id !== b)!.id
    for (const [k, p] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']] as const) writeSign(THU, k, p)
    commitSetDayApproved(THU, true); await tick()
    as('hunter', 9); writeText('ap:3.0.str', '05:55'); await tick()
    const to = async (id: any) => { commitSchedVoid('sched.slot', () => { switchDraft(THU, id) }); await tick() }
    await to(a); as('saber', 10); expect(postOut('rocky', '2026-07-16', 'delete')).toBe(true); await tick()
    signOut(); as('hunter', 21); pastMidnight(); await tick(); await to(b)
    expect(whose('05:55', THU)).toBe('Hunter')
    expect(waits(THU).find(l => /FCP/.test(l[0]!) && /taken off/.test(l[1]!))?.[2]).toBe('Saber')
  })
})

describe('where the record is gone, nobody is named', () => {
  it('Saber\'s own record will not read, and the same change stands on the other plan: "earlier", through a copy too', async () => {
    const { a, b } = looked(); plan(a); start('05:05'); plan(b); await tick()
    for (const k of store.keys('elog:')) { const r: any = store.get(k, null); if (r?.who === 'Saber' && r.did) store.set(k, { ...r, did: { '2026-07-13': { at: { bad: [0] } } } }) }
    elogLoad(); expect(names()).toEqual(['earlier']); dup(); expect(names()).toEqual(['earlier'])
    start('05:15', 1); expect(whose('05:15')).toBe('Hunter'); expect(whose('05:05')).toBe('earlier')
  })
  it('the history\'s 2,000 lines go by before the plan is come back to: "earlier", never whoever came back', async () => {
    const { a, b } = looked(); plan(a); await tick(); expect(ELOG.cap).toBe(2000)
    for (let n = 0; n < 2000; n++) logAction(1, 'Tuesday ' + n)
    elogFlush(); await tick(); expect(ELOG.rows.length).toBe(2000)
    plan(b); expect(names()).toEqual(['earlier']); dup(); expect(names()).toEqual(['earlier'])
    start('05:25', 1); expect(whose('05:25')).toBe('Hunter')
  }, 60000)
})
