// @vitest-environment jsdom
/* WHICH LIST EACH COUNT AND CLOCK OPENS (step 5a part 1 of [DRAFT-COUNT-HANDOVER]) — his D4290 ("all as recommended", 20 Dec
   26: O1 A, O4 A), D4202 (only the press marks seen), D4204 (where "All changes" starts) and the approved drawing D4295
   (DR1 — docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/drawings-list.md 1). The table is design.md §14's.
   Every row is the real button on the real page, pressed at a phone's and a desktop's width. RED FIRST marks the three
   rows that changed what the app did; the rest are SAFEGUARDS, true before the change and to stay true.
   What only a real browser can show (the Board's button looking the same either way, a finger): e2e/changeswin.spec.ts. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { mem, moveMan, useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { INPUTS, inpId } from '../engine/inputs'
import { PLANPUCKS, addPlanPuck } from '../state/plan'
import { HOOKS } from '../engine/hooks'
import { SCHED, dayApproved } from '../engine/publish'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { ELOG, weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { CHGWIN, DPREV, VWORK, setLateOff, setPage } from '../state/view'
import { notify, writeInputs, writeInputsBatch, writeText } from '../state/store'
import { commitPublishALDay, commitSetDayApproved, commitUnpublish } from '../state/sched-commit'
import { markSeen } from '../state/changes'
import { setPersonGrade } from '../leavewar/state/store'
import { globalUndo } from '../undo/timeline'
import { applyDrop, setDrag } from './drag'
import { closeScheduler, openScheduler } from './board'
import { writeSign } from './oilsign'
import { commitInput, commitNewInput, draftOf } from './inputedit'
import { closeChanges, doorTab } from './changesopen'
import { dayFresh } from './changesmodel'

/* "a number that cannot be worked out" (design §5.5): the week's number made to answer nothing while the lists still hold
   what is new — so a door that worked it out a second time would be caught (a day's number: the test itself) */
const lost = vi.hoisted(() => ({ on: false }))
vi.mock('./changesmodel', async real => {
  const m = await real<typeof import('./changesmodel')>()
  return { ...m, weekNew: (f?: any) => (lost.on ? undefined : m.weekNew(f)) }
})

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear(); lost.on = false; PLANPUCKS.length = 0
})
useMsqWorld()

/* ---- the page, at the width asked for ---- */
let host: HTMLElement, root: Root, phone = false
const realMedia = window.matchMedia, realPhone = HOOKS.isPhone
beforeAll(() => {
  HOOKS.isPhone = () => phone
  ;(window as any).matchMedia = (q: string) => ({ matches: phone && /max-width|hover:\s*none|pointer:\s*coarse/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })
})
afterAll(() => { (window as any).matchMedia = realMedia; HOOKS.isPhone = realPhone })
const wait = (ms = 0) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
beforeEach(async () => {
  signInAs('saber'); setPage('editsched')
  host = document.body.appendChild(document.createElement('div')); root = createRoot(host)
  await act(async () => { root.render(<App />) }); await wait(15)
})
afterEach(async () => {
  await act(async () => { closeChanges(); closeScheduler(); setUnitsV2ForTest(null) })
  await act(async () => { root.unmount() }); host.remove(); setDrag(null)
})

/* ---- what was done, and by whom: Hunter is the other admin, Saber the one looking ---- */
const FRI = 4, SAT = 5
const iso = (di: number) => weekDates(CURWEEK)[di]!
const free = (n: number): number => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)[n]!
const drop = (pid: string, row: number) => {
  const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`; document.body.append(cell)
  setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cell, 0, 0)).toBe(true); cell.remove()
}
type Who = 'saber' | 'hunter' | 'ranger'
type Page = 'editsched' | 'viewsched'
const by = async (who: Who, fn: () => void, page: Page = 'editsched') => {
  await act(async () => { signInAs(who); setPage(page); fn(); notify() }); await wait()
}
const looks = (who: Who, page: Page = 'editsched') => by(who, () => {}, page)
const start = (n: number, at: string) => { writeText(`ap:${FRI}.${n}.str`, at) }
const publish = () => {
  for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber)
  expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok).toBe(true); expect(dayApproved(FRI)).toBe(true)
}
/* two starts of Hunter's: "2 new" */
const twoOfHis = () => by('hunter', () => { start(0, '07:11'); start(1, '07:12') })
const oneOfMine = () => by('saber', () => { start(0, '07:21') })
/* Hunter's calendar note on Friday, and a document and the LATE mark on an input of Friday Saber filed: never new (D4296) */
const quietOfHis = async () => {
  const r: any = { person: PID.ranger, date: 'Jul 17', yr: 2026, allday: true, type: 'ATT C', remarks: '', docId: 'd1' }
  await by('saber', () => { expect(writeInputs(() => { inpId(r); INPUTS.unshift(r) })).toBeTruthy() })
  const n = ELOG.rows.length
  await by('hunter', () => {
    expect(writeInputsBatch(() => addPlanPuck(iso(FRI), 'Room 2'))).toBeTruthy()
    expect(writeInputs(() => { r.docIds = ['d1', 'd2'] })).toBeTruthy()
    expect(writeInputs(() => { setLateOff(r, true) })).toBeTruthy()
  })
  expect(ELOG.rows.slice(n).map(x => x.pid), 'three lines of his').toEqual([PID.hunter, PID.hunter, PID.hunter])
}
/* Friday out, then three changes of Saber's: "3 pending", nobody else's */
const pendingMine = async () => {
  await by('saber', publish)
  await by('saber', () => { start(0, '07:21'); start(1, '07:22'); drop(PID.ranger, free(0)) })
}
/* …and two of Hunter's beside them: "5 pending", two of them new */
const pendingMixed = async () => {
  await pendingMine()
  await by('hunter', () => { writeText(`ap:${FRI}.0.end`, '09:14'); writeText(`ap:${FRI}.1.end`, '09:15') })
}

/* ---- the doors, as they are drawn ---- */
const $ = (s: string) => document.querySelector<HTMLElement>(s)
const $$ = (s: string) => [...document.querySelectorAll<HTMLElement>(s)]
const click = async (el: HTMLElement | null | undefined, what = 'the button') => { expect(el, what).toBeTruthy(); await act(async () => { el!.click() }) }
const chipOn = (page: string) => $(`${page} .day[data-day="${FRI}"] .day-head .dpend`)
/* View-only Sched's working draft of Friday (a sign-in or a page change goes back to the issued face) */
const working = async () => { await act(async () => { VWORK.add(FRI); notify() }); await wait() }
const board = async (di = FRI) => { await act(async () => { openScheduler(di); notify() }); await wait() }
const boardChip = () => $('#schedBoard .dpend')
const said = (el: HTMLElement | null | undefined) => (el?.textContent || '').replace(/\s+/g, ' ').trim()
const dot = (el: HTMLElement | null) => !!el?.querySelector('.dnewdot')
/* what the window opened on: its tab, the lines under it, the view of "All changes" */
const tabOn = () => said($('.chgwin .win-tab.on')).replace(/ \d+$/, '').replace(/ · AL\d+$/, '')
const tabNo = (label: string) => Number($$('.chgwin .win-tab').find(b => said(b).startsWith(label))?.querySelector('.c')?.textContent)
const lines = () => $$('.chgwin .cw-l').length
const outLines = () => $$('.chgwin .pl-item').length
const view = () => $$('.chgwin .cw-view button').filter(b => b.getAttribute('aria-checked') === 'true').map(said)
const title = () => said($('.chgwin .win-ttl'))
const opened = () => !!$('.chgwin:not([hidden])')
const shut = async () => { await click($('.chgwin .win-x'), 'the ✕') }
/* the saved rows that say what each person has seen */
const seenRows = () => JSON.stringify(Object.keys(mem).filter(k => k.includes('seen:')).sort().map(k => [k, mem[k]]))
const NEW = 'New to you', ALL = 'All changes', OUT = 'To go out', SCHEDULE = ['Affects schedule'], EVERY = ['Everything']

describe.each([['desktop', false], ['phone', true]] as const)('%s', (_w, narrow) => {
  beforeEach(async () => { phone = narrow; await act(async () => { notify() }); await wait() })

  describe('RED FIRST — the three rows that changed (D4290)', () => {
    it.each(['Edit Schedule', 'the Scheduler Board'])('"N pending" with the gold dot opens "New to you", on the new ones alone — %s', async where => {
      await pendingMixed(); await looks('saber')
      if (where !== 'Edit Schedule') await board()
      const chip = where === 'Edit Schedule' ? chipOn('#eWeek') : boardChip()
      expect([said(chip), dot(chip)]).toEqual(['5 pending', true])
      expect(chip!.title, 'D4563').toBe('5 changes are waiting to go out as AL1 on Friday. See what is new to you.')
      await click(chip)
      expect([tabOn(), lines(), tabNo(NEW), tabNo(OUT)]).toEqual([NEW, 2, 2, 5])
      expect(title()).toMatch(/^Changes · Fri/)
    })
    it('…and a member\'s, on View-only Sched\'s working draft: what is new to him decides', async () => {
      await pendingMine(); await looks('ranger', 'viewsched'); await working()
      const chip = chipOn('#vWeek')
      expect([said(chip), dot(chip)]).toEqual(['3 pending', true])
      await click(chip)
      expect(tabOn(), 'all three are Saber\'s, so new to him').toBe(NEW)
      expect(lines()).toBe(tabNo(NEW))
    })
    it('Edit Schedule\'s clock with nothing new and no number opens the week\'s "All changes" on "Affects schedule"', async () => {
      await oneOfMine()
      expect($('#histBtn .chgnum'), 'no number').toBeNull()
      expect($('#histBtn')!.title, 'D4563').toBe('Changes this week, and who made them')
      await click($('#histBtn'))
      expect([tabOn(), view(), lines()]).toEqual([ALL, SCHEDULE, 1])
      expect(title()).toMatch(/week of/)
    })
    it('History in the Board\'s bar with nothing new on that day opens "All changes" on "Affects schedule"', async () => {
      await oneOfMine(); await board()
      await click($('#sbHist'))
      expect([tabOn(), view(), lines()]).toEqual([ALL, SCHEDULE, 1])
      expect(title()).toMatch(/^Changes · Fri/)
    })
    it('…also when that day reads "N pending" with nothing new, and when only another day has something new', async () => {
      await pendingMine(); await board()
      expect([said(boardChip()), dot(boardChip())]).toEqual(['3 pending', false])
      await click($('#sbHist')); expect(tabOn()).toBe(ALL); await shut()
      await twoOfHis(); await looks('saber'); await board(SAT)
      await click($('#sbHist')); expect([tabOn(), title()]).toEqual([ALL, expect.stringMatching(/^Changes · Sat/)])
    })
  })

  describe('SAFEGUARDS — the rows that held already', () => {
    it.each(['Edit Schedule', 'the Scheduler Board', 'View-only Sched'])('a draft day\'s "N new" opens "New to you" on its lines — %s', async where => {
      await twoOfHis(); await looks('saber', where === 'View-only Sched' ? 'viewsched' : 'editsched')
      if (where === 'the Scheduler Board') await board()
      const chip = where === 'the Scheduler Board' ? boardChip() : chipOn(where === 'Edit Schedule' ? '#eWeek' : '#vWeek')
      expect(said(chip)).toBe('2 new')
      await click(chip)
      expect([tabOn(), lines()]).toEqual([NEW, 2])
    })
    it('the hover of one waiting change with the dot is said for one (D4563)', async () => {
      await by('saber', publish); await looks('saber')
      if ($('#eWeek .dnew')) { await click(chipOn('#eWeek')); await click($('.chgwin .cw-seen')); await shut() }
      await by('hunter', () => start(0, '07:11')); await looks('saber')
      expect([said(chipOn('#eWeek')), dot(chipOn('#eWeek'))]).toEqual(['1 pending', true])
      expect(chipOn('#eWeek')!.title).toBe('1 change is waiting to go out as AL1 on Friday. See what is new to you.')
    })
    it('"N pending" with no dot opens "To go out" on its lines — the person\'s own changes', async () => {
      await pendingMine()
      for (const chip of [() => chipOn('#eWeek'), boardChip]) {
        if (chip === boardChip) await board()
        expect([said(chip()), dot(chip())]).toEqual(['3 pending', false])
        expect(chip()!.title, 'D4563: no dot, its words as they were').toBe('See the 3 changes waiting to go out as AL1 on Friday, and go to each')
        await click(chip())
        expect([tabOn(), outLines()]).toEqual([OUT, 3]); await shut()
      }
    })
    it('the same tap after the press that marks them seen: the dot goes, "5 pending" stays and opens "To go out"', async () => {
      await pendingMixed(); await looks('saber')
      await click(chipOn('#eWeek')); await click($$('.chgwin .win-tab')[0])
      await click($('.chgwin .cw-seen')); await shut()
      expect([said(chipOn('#eWeek')), dot(chipOn('#eWeek'))]).toEqual(['5 pending', false])
      await click(chipOn('#eWeek'))
      expect([tabOn(), outLines()]).toEqual([OUT, 5])
    })
    it('a published day with nothing waiting: "N new" opens "New to you"; seen, its clock opens "All changes"', async () => {
      await twoOfHis(); await by('hunter', publish); await looks('saber')
      expect(said(chipOn('#eWeek')), 'the two starts — the publish adds nothing (D4296)').toBe('2 new')
      await click(chipOn('#eWeek')); expect([tabOn(), lines()]).toEqual([NEW, 2])
      await click($('.chgwin .cw-seen')); await shut()
      expect(chipOn('#eWeek')!.classList.contains('dhist')).toBe(true)
      await click(chipOn('#eWeek')); expect([tabOn(), view()]).toEqual([ALL, SCHEDULE])
    })
    it('a day signed and published, nothing else changed: its clock alone, on every page, opening "All changes" (D4192, D4296)', async () => {
      await by('hunter', publish); await looks('saber')
      expect([chipOn('#eWeek')!.classList.contains('dhist'), $('#histBtn .chgnum')]).toEqual([true, null])
      for (const door of ['chip', '#histBtn', '#sbHist']) {
        if (door === '#sbHist') await board()   // it stands in the page, hidden, while the board is shut
        await click(door === 'chip' ? chipOn('#eWeek') : $(door)); expect([tabOn(), tabNo(NEW), lines() > 0]).toEqual([ALL, 0, true]); await shut()
      }
    })
    it('someone else\'s calendar note, document and LATE mark, nothing more: no number and no dot, every clock opening "All changes" (D4296)', async () => {
      await quietOfHis(); await looks('saber')
      expect([chipOn('#eWeek')!.classList.contains('dhist'), dot(chipOn('#eWeek')), $('#histBtn .chgnum')]).toEqual([true, false, null])
      for (const door of ['chip', '#histBtn', '#sbHist']) {
        if (door === '#sbHist') await board()   // it stands in the page, hidden, while the board is shut
        await click(door === 'chip' ? chipOn('#eWeek') : $(door)); expect([tabOn(), tabNo(NEW)], door).toEqual([ALL, 0]); await shut()
      }
    })
    it('…and beside your own waiting changes: "N pending" keeps no dot and opens "To go out"', async () => {
      await pendingMine(); await quietOfHis(); await looks('saber')
      expect([/^\d+ pending$/.test(said(chipOn('#eWeek'))), dot(chipOn('#eWeek'))], said(chipOn('#eWeek'))).toEqual([true, false])
      await click(chipOn('#eWeek')); expect([tabOn(), tabNo(NEW)]).toEqual([OUT, 0])
    })
    it('AL1 marked seen, then withdrawn by someone else: "1 pending" with the dot opens "New to you" on it alone; the Original the same as "1 new" (D4292)', async () => {
      await by('hunter', publish); await by('hunter', () => start(0, '07:11'))
      await by('hunter', () => {
        for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber)
        expect((commitPublishALDay(FRI) as { ok?: boolean }).ok).toBe(true)
      })
      await looks('saber'); expect(said(chipOn('#eWeek'))).toBe('1 new')
      await click(chipOn('#eWeek')); await click($('.chgwin .cw-seen')); await shut()
      const back = () => { expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true) }
      await by('hunter', back); await looks('saber')
      expect([said(chipOn('#eWeek')), dot(chipOn('#eWeek')), said($('#histBtn .chgnum'))]).toEqual(['1 pending', true, '1'])
      for (const door of ['chip', '#histBtn', '#sbHist']) {
        if (door === '#sbHist') await board()   // it stands in the page, hidden, while the board is shut
        await click(door === 'chip' ? chipOn('#eWeek') : $(door)); expect([tabOn(), lines(), said($('.chgwin .cw-body')).includes('AL1 withdrawn')]).toEqual([NEW, 1, true])
        if (door !== '#sbHist') await shut()
      }
      await click($('.chgwin .cw-seen')); await shut()
      expect([said(boardChip()), dot(boardChip())]).toEqual(['1 pending', false])
      await by('hunter', back); await looks('saber')   // the sign-in shut the board: its old heading stays in the page until it is shown again
      expect([said(chipOn('#eWeek')), dayApproved(FRI)]).toEqual(['1 new', false])
      await click(chipOn('#eWeek')); expect([tabOn(), lines()]).toEqual([NEW, 1])
    })
    it('a day\'s own History clock opens "All changes": "Affects schedule" on Edit Schedule and the Board, "Everything" on View-only Sched', async () => {
      await oneOfMine()
      expect(chipOn('#eWeek')!.classList.contains('dhist')).toBe(true)
      expect(chipOn('#eWeek')!.title, 'D4563').toBe('History: the changes on Friday, and who made them')
      await click(chipOn('#eWeek')); expect([tabOn(), view()]).toEqual([ALL, SCHEDULE]); await shut()
      await board(); expect(boardChip()!.classList.contains('dhist')).toBe(true)
      await click(boardChip()); expect([tabOn(), view()]).toEqual([ALL, SCHEDULE]); await shut()
      await act(async () => { closeScheduler() }); await looks('saber', 'viewsched')
      expect(chipOn('#vWeek')!.classList.contains('dhist')).toBe(true)
      await click(chipOn('#vWeek')); expect([tabOn(), view()]).toEqual([ALL, EVERY])
    })
    it('View-only Sched\'s issued face, the clock alone: "All changes" on "Everything", with something new to the person and without', async () => {
      await pendingMine()
      for (const who of ['ranger', 'saber'] as const) {
        await looks(who, 'viewsched')
        expect([chipOn('#vWeek')!.classList.contains('dhist'), said(chipOn('#vWeek'))]).toEqual([true, ''])
        await click(chipOn('#vWeek')); expect([tabOn(), view()], who).toEqual([ALL, EVERY])
        expect(tabNo(NEW) > 0, `${who} has something new on that day`).toBe(who === 'ranger')
        await shut()
      }
    })
    it('Edit Schedule\'s clock with a number opens the week\'s "New to you"', async () => {
      await twoOfHis(); await looks('saber')
      expect(said($('#histBtn .chgnum'))).toBe('2')
      await click($('#histBtn')); expect([tabOn(), lines()]).toEqual([NEW, 2]); expect(title()).toMatch(/week of/)
    })
    it('History in the Board\'s bar with something new on that day opens "New to you"; its button is the same either way', async () => {
      await oneOfMine(); await board(); const quiet = $('#sbHist')!.outerHTML
      await twoOfHis(); await looks('saber'); await board()
      expect($('#sbHist')!.outerHTML).toBe(quiet)
      await click($('#sbHist')); expect([tabOn(), lines()]).toEqual([NEW, 2]); expect(title()).toMatch(/^Changes · Fri/)
    })
    it('the Board\'s button and Edit Schedule\'s clock close the window when it is open, whatever list it is on', async () => {
      await twoOfHis(); await looks('saber')
      for (const id of ['#histBtn', '#sbHist']) {
        if (id === '#sbHist') await board()
        for (const other of [false, true]) {
          await click($(id)); expect(opened()).toBe(true)
          if (other) await click($$('.chgwin .win-tab')[1])
          await click($(id)); expect([opened(), CHGWIN]).toEqual([false, null])
        }
      }
    })
  })

  /* THE LINE BEHIND A NUMBER IS ALWAYS LISTED (D4296, D4290; his answer 4 of 25 Dec 26). An input's unseen change follows it to
     the day it now stands on; the list by the dates alone leaves it out once its man is posted, and the press then opened an
     empty "New to you", or went elsewhere, and nothing could clear the number */
  const movedThenPosted = async (out: boolean) => {
    const zed = () => (INPUTS as any[]).find(r => r.title === 'Zed')
    if (out) await by('saber', publish)
    await by('hunter', () => {
      const d = draftOf({ person: PID.ranger, type: 'Meeting', title: 'Zed', date: 'Jul 14', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
      expect(commitNewInput(d)).toBe(true)
    })
    await by('saber', () => { markSeen(ELOG.rows.slice()) })
    await by('hunter', () => { expect(commitInput(zed(), { ...draftOf(zed()), remarks: 'Bring the file' }, [PID.ranger])).toBe(true) })
    await by('saber', () => { expect(commitInput(zed(), { ...draftOf(zed()), start: iso(FRI) }, [PID.ranger])).toBe(true); start(0, '07:21') })
    await act(async () => { moveMan(PID.ranger, 'u149'); notify() }); await looks('saber')
  }
  it('RED FIRST — "N pending" whose dot stands on an input of a man posted away since opens "New to you" on that line; marked, "To go out"', async () => {
    await movedThenPosted(true)
    expect([/^\d+ pending$/.test(said(chipOn('#eWeek'))), dot(chipOn('#eWeek'))], said(chipOn('#eWeek'))).toEqual([true, true])
    await click(chipOn('#eWeek')); expect([tabOn(), tabNo(NEW), lines()]).toEqual([NEW, 1, 1]); await shut()
    await board(); await click($('#sbHist')); expect([tabOn(), tabNo(NEW), lines()]).toEqual([NEW, 1, 1])
    await click($('.cw-seen')); await shut(); await looks('saber')
    expect(dot(chipOn('#eWeek')), 'the press clears the dot').toBe(false)
    await click(chipOn('#eWeek')); expect([tabOn(), tabNo(NEW), outLines() > 0]).toEqual([OUT, 0, true])
  })
  it('RED FIRST — …and a draft day\'s "1 new" left on it opens "New to you"; marked, the number goes', async () => {
    await movedThenPosted(false)
    expect(said(chipOn('#eWeek'))).toBe('1 new')
    await click(chipOn('#eWeek')); expect([tabOn(), tabNo(NEW), lines()]).toEqual([NEW, 1, 1])
    await click($('.cw-seen')); expect([tabNo(NEW), dayFresh()[iso(FRI)]]).toEqual([0, 0])
  })
  it('the window already open, on another day and another tab: a day\'s count or clock takes it to that day\'s own list', async () => {
    await twoOfHis(); await by('saber', () => { writeText('ap:1.1.str', '08:11') })
    const tue = () => $('#eWeek .day[data-day="1"] .day-head .dpend')
    await click(chipOn('#eWeek')); expect([tabOn(), CHGWIN!.day]).toEqual([NEW, iso(FRI)])
    await click(tue()); expect([tabOn(), CHGWIN!.day], 'Tuesday\'s clock').toEqual([ALL, iso(1)])
    await click(chipOn('#eWeek')); expect([tabOn(), CHGWIN!.day], 'and back').toEqual([NEW, iso(FRI)])
  })
  it('"N new" still drawn with nothing new left opens "All changes"', async () => {
    await twoOfHis(); await looks('saber')
    const box = document.createElement('div'); box.innerHTML = chipOn('#eWeek')!.outerHTML; host.append(box)
    const drawn = box.firstElementChild as HTMLElement
    expect(said(drawn)).toBe('2 new')
    await act(async () => { markSeen(ELOG.rows.slice()); notify() })
    await click(drawn); expect([tabOn(), lines()]).toEqual([ALL, 2])
  })

  it('a number that cannot be worked out: every door behaves as with nothing new, never counting for itself', async () => {
    await pendingMixed(); lost.on = true; await looks('saber')
    expect($('#histBtn .chgnum'), 'the clock has no number').toBeNull()
    await click($('#histBtn')); expect([tabOn(), tabNo(NEW)], 'the list holds two all the same').toEqual([ALL, 2]); await shut()
    /* the day's number taken out of the one answer the heading, its dot and the doors read */
    const forget = () => { delete dayFresh()[iso(FRI)] }
    forget(); await click(chipOn('#eWeek')); expect([tabOn(), tabNo(NEW)]).toEqual([OUT, 2]); await shut()
    await board(); forget(); await click($('#sbHist')); expect([tabOn(), tabNo(NEW)]).toEqual([ALL, 2])
  })
})

/* THE SWEEP: every door drawn on every page, in every state here. None opens on a "New to you" that says nothing is new;
   none writes what the person has seen; none moves a count or a dot. At the desktop's width alone, since no door reads the
   width (the rows above are pressed at both); with the count's switch on, the days that are out, the only ones it counts */
const STATES: [string, () => Promise<unknown>][] = [
  ['a week never touched', async () => {}],
  ['your own change', oneOfMine],
  ['two of someone else\'s', twoOfHis],
  ['theirs, put back before you looked', () => by('hunter', () => { start(0, '07:11'); globalUndo() })],
  ['yours, taken back by them', async () => { await oneOfMine(); await by('hunter', () => { start(0, '') }) }],
  ['theirs, then set by you', async () => { await twoOfHis(); await by('saber', () => { start(0, '07:41'); start(1, '07:42') }) }],
  ['a man put on a row by them', () => by('hunter', () => drop(PID.ranger, free(0)))],
  ['their sign-off', () => by('hunter', () => { writeSign(FRI, 'cur', PID.saber) })],
  ['their sign-off, emptied by a change of yours', async () => { await by('hunter', () => { writeSign(FRI, 'cur', PID.saber) }); await oneOfMine() }],
  ['your sign-off, emptied by a change of theirs', async () => { await by('saber', () => { writeSign(FRI, 'cur', PID.saber) }); await twoOfHis() }],
  ['their input over two days', () => by('hunter', () => {
    const d = draftOf({ person: PID.ranger, type: 'LL', date: 'Jul 16', endDate: 'Jul 17', yr: 2026, allday: true, remarks: '' })
    expect(commitNewInput({ ...d, start: iso(3), end: iso(4) })).toBe(true)
  })],
  ['a grade they gave, which "Affects schedule" leaves out', () => by('hunter', () => { expect(setPersonGrade(PID.ranger, 'sp')).toBe(true) })],
  ['their calendar note, document and LATE mark, never new', quietOfHis],
  ['a day they put out', () => by('hunter', publish)],
  ['a day they put out, seen, then taken back', async () => {
    await twoOfHis(); await by('hunter', publish)
    await by('saber', () => { markSeen(ELOG.rows.slice()) })
    await by('hunter', () => { expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true) })
  }],
  ['a day they put out and took back before you looked', async () => { await by('hunter', publish); await by('hunter', () => { expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true) }) }],
  ['out, your changes waiting', pendingMine],
  ['out, some of the waiting ones theirs', pendingMixed],
  ['out, theirs put back', async () => { await by('saber', publish); await by('hunter', () => { start(0, '07:11'); globalUndo() }) }],
]
const LOOKS: [Who, Page, 'Board' | null, 'working' | null][] = [
  ['saber', 'editsched', null, null], ['saber', 'editsched', 'Board', null], ['saber', 'viewsched', null, null],
  ['saber', 'viewsched', null, 'working'], ['ranger', 'viewsched', null, null], ['ranger', 'viewsched', null, 'working'],
]
describe.each([['off, as it ships', false], ['on', true]] as const)('the sweep, the count\'s switch %s', (_s, v2) => {
  beforeEach(() => { phone = false })
  it.each(v2 ? STATES.filter(([n]) => n.startsWith('out')) : STATES)('%s', async (_name, make) => {
    setUnitsV2ForTest(v2); await make()
    const numbers = () => JSON.stringify([$$('.dpend').map(e => [said(e), dot(e), e.className]), said($('#histBtn .chgnum'))])
    let pressed = 0
    for (const [who, page, up, work] of LOOKS) {
      await looks(who, page); if (up) await board(); if (work) await working()
      /* the doors of the page looked at: the Board lies over Edit Schedule, and a page left behind keeps its old headings
         until it is shown again */
      const doors = () => $$(up ? '#sbHist, #schedBoard .dpendbtn' : page === 'viewsched' ? '#vWeek .dpendbtn' : '#histBtn, #eWeek .dpendbtn')
      for (let i = 0; i < doors().length; i++) {
        const door = doors()[i]!, words = said(door), before = [numbers(), seenRows()]
        const name = `${who} on ${up || page}${work ? ', the working draft' : ''}: ${door.id || words || 'a day\'s clock'}`
        const isNew = / new$/.test(words) || dot(door) || !!door.querySelector('.chgnum')
        await click(door, name); pressed++
        expect(opened(), name).toBe(true)
        expect(said($('.chgwin .cw-body')), name).not.toMatch(/Nothing new to you/)
        if (tabOn() === NEW) expect(lines(), name).toBeGreaterThan(0)
        if (isNew) expect(tabOn(), name).toBe(NEW)
        else if (door.id !== 'sbHist') expect(tabOn(), name).toBe(/ pending$/.test(words) ? OUT : ALL)
        if (tabOn() === ALL) expect(view(), name).toEqual(page === 'viewsched' ? EVERY : SCHEDULE)
        await shut()
        expect([numbers(), seenRows()], name).toEqual(before)
      }
      if (up) await act(async () => { closeScheduler() })
    }
    expect(pressed, 'doors were pressed').toBeGreaterThan(1)
  }, 120_000)
})

describe('the one place a first tab is chosen — doorTab itself', () => {
  it('a day\'s own clock answers "All changes" even with something new there; the others by the number', async () => {
    await twoOfHis(); await looks('saber')
    expect([doorTab('history', iso(FRI)), doorTab('new', iso(FRI)), doorTab('pending', iso(FRI)), doorTab('board', iso(FRI)), doorTab('top', 'week')]).toEqual(['all', 'new', 'new', 'new', 'new'])
    expect([doorTab('history', iso(SAT)), doorTab('pending', iso(SAT)), doorTab('board', iso(SAT))], 'a day with nothing new').toEqual(['all', 'out', 'all'])
  })
  it('a day that is not of the loaded week has no number: as with nothing new', async () => {
    await twoOfHis(); await looks('saber')
    expect([doorTab('pending', '2020-01-06'), doorTab('board', '2020-01-06')]).toEqual(['out', 'all'])
  })
  it('no other file of the app names a first tab: every door asks it', () => {
    const src = import.meta.glob(['../**/*.ts', '../**/*.tsx', '!../**/*.test.*'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
    const calls = Object.entries(src).filter(([f]) => !f.endsWith('changesopen.ts'))
      .flatMap(([f, t]) => [...t.matchAll(/(?:open|toggle)Changes\((?!\)).*/g)].map(m => [f, m[0]] as const))
    expect(calls.map(([f]) => f.split('/').pop()).sort(), 'the three doors').toEqual(['SchedBoard.tsx', 'Shell.tsx', 'interactions.ts'])
    for (const [f, c] of calls) expect(c, f).toContain('doorTab(')
    /* …nor past the opener: `setChgWin` elsewhere only closes the window, or changes what the open one shows (`{ ...w, … }`) */
    const past = (from: Record<string, string>) => Object.entries(from).filter(([f]) => !f.endsWith('changesopen.ts'))
      .flatMap(([f, t]) => [...t.matchAll(/(?<!function )\bsetChgWin\(\s*(?!null\s*\)|\{\s*\.\.\.w,)[^\n]*/g)].map(m => `${f.split('/').pop()}: ${m[0]}`))
    expect(past(src)).toEqual([])
    expect(past({ 'made-up.ts': "setChgWin({ day, tab: 'new', group: 'item' })\nsetChgWin(null)\nsetChgWin({ ...w, bar: true })" }), 'the scan sees one').toHaveLength(1)
  })
})
