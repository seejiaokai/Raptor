// @vitest-environment jsdom
/* WHICH LIST EACH COUNT AND CLOCK OPENS — his D4585 (26 Dec 26: "New" is out), over D4290, which sent a door to "New to
   you" while something there was new: "N pending" opens "To go out", every clock "All changes", on the view of D4204.
   Every row is the real button on the real page, pressed at a phone's and a desktop's width.
   What only a real browser can show (the Board's button looking the same either way, a finger): e2e/changeswin.spec.ts. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { mem, useMsqWorld, signInAs, PID } from '../test-support/msq-world'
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
import { setPersonGrade } from '../leavewar/state/store'
import { globalUndo } from '../undo/timeline'
import { applyDrop, setDrag } from './drag'
import { closeScheduler, openScheduler } from './board'
import { writeSign } from './oilsign'
import { commitNewInput, draftOf } from './inputedit'
import { closeChanges, doorTab } from './changesopen'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  VWORK.clear(); DPREV.clear(); PLANPUCKS.length = 0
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
/* two starts of Hunter's */
const twoOfHis = () => by('hunter', () => { start(0, '07:11'); start(1, '07:12') })
const oneOfMine = () => by('saber', () => { start(0, '07:21') })
/* Hunter's calendar note on Friday, and a document and the LATE mark on an input of Friday Saber filed */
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
/* …and two of Hunter's beside them, the ends of the two rows Saber re-timed: a row's times count once together (D4165), so it
   stays "3 pending", two of the three partly his */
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
const ALL = 'All changes', OUT = 'To go out', SCHEDULE = ['Affects schedule'], EVERY = ['Everything']

describe.each([['desktop', false], ['phone', true]] as const)('%s', (_w, narrow) => {
  beforeEach(async () => { phone = narrow; await act(async () => { notify() }); await wait() })

  /* D4585 turned these round: with someone else's change unseen, each opened "New to you" (D4290) */
  describe('someone else\'s changes, never looked at: no door treats them apart', () => {
    it.each(['Edit Schedule', 'the Scheduler Board'])('"N pending" opens "To go out", nothing drawn beside the number — %s', async where => {
      await pendingMixed(); await looks('saber')
      if (where !== 'Edit Schedule') await board()
      const chip = where === 'Edit Schedule' ? chipOn('#eWeek') : boardChip()
      expect([said(chip), chip!.children.length]).toEqual(['3 pending', 0])
      expect(chip!.title, 'D4563').toBe('See the 3 changes waiting to go out as AL1 on Friday, and go to each')
      await click(chip)
      expect([tabOn(), outLines(), tabNo(OUT)]).toEqual([OUT, 3, 3])
      expect($$('.chgwin .pl-item').map(said).filter(l => /09:1[45]/.test(l)), 'his two ends are said, each on its row\'s line').toHaveLength(2)
      expect(title()).toMatch(/^Changes · Fri/)
    })
    it('…and a member\'s, on View-only Sched\'s working draft', async () => {
      await pendingMine(); await looks('ranger', 'viewsched'); await working()
      const chip = chipOn('#vWeek')
      expect([said(chip), chip!.children.length]).toEqual(['3 pending', 0])
      await click(chip); expect([tabOn(), outLines()]).toEqual([OUT, 3])
    })
    it.each(['Edit Schedule', 'the Scheduler Board', 'View-only Sched'])('a draft day shows its clock, no number, opening "All changes" on their lines — %s', async where => {
      await twoOfHis(); await looks('saber', where === 'View-only Sched' ? 'viewsched' : 'editsched')
      if (where === 'the Scheduler Board') await board()
      const chip = where === 'the Scheduler Board' ? boardChip() : chipOn(where === 'Edit Schedule' ? '#eWeek' : '#vWeek')
      expect([chip!.classList.contains('dhist'), said(chip)]).toEqual([true, ''])
      await click(chip)
      expect([tabOn(), lines(), said($('.chgwin .cw-body')).includes('Hunter')]).toEqual([ALL, 2, true])
    })
    it('a published day with nothing waiting: its clock, opening "All changes"', async () => {
      await twoOfHis(); await by('hunter', publish); await looks('saber')
      expect(chipOn('#eWeek')!.classList.contains('dhist')).toBe(true)
      await click(chipOn('#eWeek')); expect([tabOn(), view()]).toEqual([ALL, SCHEDULE])
    })
    it('Edit Schedule\'s top clock has no number and opens the week\'s "All changes"', async () => {
      await twoOfHis(); await looks('saber')
      expect([said($('#histBtn')), $('#histBtn')!.title, $('#histBtn')!.getAttribute('aria-label')], 'D4563').toEqual(['', 'Changes this week, and who made them', 'Changes'])
      await click($('#histBtn')); expect([tabOn(), view(), lines()]).toEqual([ALL, SCHEDULE, 2]); expect(title()).toMatch(/week of/)
    })
    it('History in the Board\'s bar opens that day\'s "All changes", its button the same either way', async () => {
      await oneOfMine(); await board(); const quiet = $('#sbHist')!.outerHTML
      await twoOfHis(); await looks('saber'); await board()
      expect($('#sbHist')!.outerHTML).toBe(quiet)
      await click($('#sbHist')); expect([tabOn(), view()]).toEqual([ALL, SCHEDULE]); expect(title()).toMatch(/^Changes · Fri/)
    })
    it('AL1 taken back by them: "1 pending" opens "To go out"; the Original too, and the clock opens "All changes", which says so', async () => {
      await by('hunter', publish); await by('hunter', () => start(0, '07:11'))
      await by('hunter', () => {
        for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber)
        expect((commitPublishALDay(FRI) as { ok?: boolean }).ok).toBe(true)
      })
      const back = () => { expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true) }
      await by('hunter', back); await looks('saber')
      expect(said(chipOn('#eWeek'))).toBe('1 pending')
      await click(chipOn('#eWeek')); expect([tabOn(), outLines()]).toEqual([OUT, 1]); await shut()
      await click($('#histBtn')); expect([tabOn(), said($('.chgwin .cw-body')).includes('AL1 withdrawn')]).toEqual([ALL, true]); await shut()
      await by('hunter', back); await looks('saber')
      expect([chipOn('#eWeek')!.classList.contains('dhist'), dayApproved(FRI)]).toEqual([true, false])
    })
    it('their calendar note, document and LATE mark: the clock, opening "All changes"; beside your own waiting changes, "To go out"', async () => {
      await quietOfHis(); await looks('saber')
      expect(chipOn('#eWeek')!.classList.contains('dhist')).toBe(true)
      await click(chipOn('#eWeek')); expect(tabOn()).toBe(ALL); await shut()
      await pendingMine(); await looks('saber')
      expect(said(chipOn('#eWeek'))).toMatch(/^\d+ pending$/)
      await click(chipOn('#eWeek')); expect(tabOn()).toBe(OUT)
    })
  })

  describe('SAFEGUARDS — the rows that held already', () => {
    it('Edit Schedule\'s clock after your own change opens the week\'s "All changes" on "Affects schedule"', async () => {
      await oneOfMine()
      await click($('#histBtn'))
      expect([tabOn(), view(), lines()]).toEqual([ALL, SCHEDULE, 1])
      expect(title()).toMatch(/week of/)
    })
    it('History in the Board\'s bar opens the board\'s own day, whatever another day holds', async () => {
      await pendingMine(); await board()
      expect(said(boardChip())).toBe('3 pending')
      await click($('#sbHist')); expect(tabOn()).toBe(ALL); await shut()
      await twoOfHis(); await looks('saber'); await board(SAT)
      await click($('#sbHist')); expect([tabOn(), title()]).toEqual([ALL, expect.stringMatching(/^Changes · Sat/)])
    })
    it('"N pending" of your own changes opens "To go out" on its lines', async () => {
      await pendingMine()
      for (const chip of [() => chipOn('#eWeek'), boardChip]) {
        if (chip === boardChip) await board()
        expect(said(chip())).toBe('3 pending')
        expect(chip()!.title, 'D4563').toBe('See the 3 changes waiting to go out as AL1 on Friday, and go to each')
        await click(chip())
        expect([tabOn(), outLines()]).toEqual([OUT, 3]); await shut()
      }
    })
    it('a day signed and published, nothing else changed: its clock, and every clock opens "All changes" on its lines', async () => {
      await by('hunter', publish); await looks('saber')
      expect(chipOn('#eWeek')!.classList.contains('dhist')).toBe(true)
      for (const door of ['chip', '#histBtn', '#sbHist']) {
        if (door === '#sbHist') await board()   // it stands in the page, hidden, while the board is shut
        await click(door === 'chip' ? chipOn('#eWeek') : $(door)); expect([tabOn(), lines() > 0]).toEqual([ALL, true]); await shut()
      }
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
    it('View-only Sched\'s issued face, the clock alone: "All changes" on "Everything", a member and an admin', async () => {
      await pendingMine()
      for (const who of ['ranger', 'saber'] as const) {
        await looks(who, 'viewsched')
        expect([chipOn('#vWeek')!.classList.contains('dhist'), said(chipOn('#vWeek'))]).toEqual([true, ''])
        await click(chipOn('#vWeek')); expect([tabOn(), view()], who).toEqual([ALL, EVERY]); await shut()
      }
    })
    it('the Board\'s button and Edit Schedule\'s clock close the window when it is open, whatever list it is on', async () => {
      await pendingMixed(); await looks('saber')
      for (const id of ['#histBtn', '#sbHist']) {
        if (id === '#sbHist') await board()
        for (const other of [false, true]) {
          await click($(id)); expect(opened()).toBe(true)
          if (other) { await click($$('.chgwin .win-tab').find(b => said(b).startsWith(OUT))); expect(tabOn()).toBe(OUT) }
          await click($(id)); expect([opened(), CHGWIN]).toEqual([false, null])
        }
      }
    })
    it('the window already open, on another day and another tab: a day\'s count or clock takes it to that day\'s own list', async () => {
      await pendingMine(); await by('saber', () => { writeText('ap:1.1.str', '08:11') })
      const tue = () => $('#eWeek .day[data-day="1"] .day-head .dpend')
      await click(chipOn('#eWeek')); expect([tabOn(), CHGWIN!.day]).toEqual([OUT, iso(FRI)])
      await click(tue()); expect([tabOn(), CHGWIN!.day], 'Tuesday\'s clock').toEqual([ALL, iso(1)])
      await click(chipOn('#eWeek')); expect([tabOn(), CHGWIN!.day], 'and back').toEqual([OUT, iso(FRI)])
    })
  })
})

/* THE SWEEP: every door drawn on every page, in every state here. Each opens on the list its own words promise, none says
   "new", none writes a "seen" record, none moves a count. At the desktop's width alone, since no door reads the width (the
   rows above are pressed at both); with the count's switch on, the days that are out, the only ones it counts */
const STATES: [string, () => Promise<unknown>][] = [
  ['a week never touched', async () => {}],
  ['your own change', oneOfMine],
  ['two of someone else\'s', twoOfHis],
  ['theirs, put back before you looked', () => by('hunter', () => { start(0, '07:11'); globalUndo() })],
  ['a man put on a row by them', () => by('hunter', () => drop(PID.ranger, free(0)))],
  ['your sign-off, emptied by a change of theirs', async () => { await by('saber', () => { writeSign(FRI, 'cur', PID.saber) }); await twoOfHis() }],
  ['their input over two days', () => by('hunter', () => {
    const d = draftOf({ person: PID.ranger, type: 'LL', date: 'Jul 16', endDate: 'Jul 17', yr: 2026, allday: true, remarks: '' })
    expect(commitNewInput({ ...d, start: iso(3), end: iso(4) })).toBe(true)
  })],
  ['a grade they gave, which "Affects schedule" leaves out', () => by('hunter', () => { expect(setPersonGrade(PID.ranger, 'sp')).toBe(true) })],
  ['their calendar note, document and LATE mark', quietOfHis],
  ['a day they put out', () => by('hunter', publish)],
  ['a day they put out and took back before you looked', async () => { await by('hunter', publish); await by('hunter', () => { expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true) }) }],
  ['out, your changes waiting', pendingMine],
  ['out, some of the waiting ones theirs', pendingMixed],
  ['out, theirs put back', async () => { await by('saber', publish); await by('hunter', () => { start(0, '07:11'); globalUndo() }) }],
]
const LOOKS: [Who, Page, 'Board' | null, 'working' | null][] = [
  ['saber', 'editsched', null, null], ['saber', 'editsched', 'Board', null], ['saber', 'viewsched', null, null],
  ['saber', 'viewsched', null, 'working'], ['ranger', 'viewsched', null, null], ['ranger', 'viewsched', null, 'working'],
]
describe.each([['off', false], ['on', true]] as const)('the sweep, the better count\'s switch %s', (_s, v2) => {
  beforeEach(() => { phone = false })
  it.each(v2 ? STATES.filter(([n]) => n.startsWith('out')) : STATES)('%s', async (_name, make) => {
    setUnitsV2ForTest(v2); await make()
    const numbers = () => JSON.stringify([$$('.dpend').map(e => [said(e), e.className]), said($('#histBtn'))])
    let pressed = 0
    for (const [who, page, up, work] of LOOKS) {
      await looks(who, page); if (up) await board(); if (work) await working()
      /* the doors of the page looked at: the Board lies over Edit Schedule, and a page left behind keeps its old headings
         until it is shown again */
      const doors = () => $$(up ? '#sbHist, #schedBoard .dpendbtn' : page === 'viewsched' ? '#vWeek .dpendbtn' : '#histBtn, #eWeek .dpendbtn')
      for (let i = 0; i < doors().length; i++) {
        const door = doors()[i]!, words = said(door), before = [numbers(), seenRows()]
        const name = `${who} on ${up || page}${work ? ', the working draft' : ''}: ${door.id || words || 'a day\'s clock'}`
        expect(`${words}|${door.title}`, name).not.toMatch(/\bnew\b/i)
        await click(door, name); pressed++
        expect(opened(), name).toBe(true)
        expect(said($('.chgwin')), name).not.toMatch(/new to you|\bNEW\b|mark all as seen/i)
        expect(tabOn(), name).toBe(/ pending$/.test(words) ? OUT : ALL)
        if (tabOn() === ALL) expect(view(), name).toEqual(page === 'viewsched' ? EVERY : SCHEDULE)
        await shut()
        expect([numbers(), seenRows()], name).toEqual(before)
      }
      if (up) await act(async () => { closeScheduler() })
    }
    expect(pressed, 'doors were pressed').toBeGreaterThan(1)
    expect(seenRows(), 'nobody\'s "seen" record is ever written').toBe('[]')
  }, 120_000)
})

describe('the one place a first tab is chosen — doorTab itself', () => {
  it('"N pending" answers "To go out", every clock "All changes", someone else\'s changes there or not', async () => {
    const all = () => (['pending', 'history', 'board', 'top'] as const).map(d => doorTab(d))
    expect(all()).toEqual(['out', 'all', 'all', 'all'])
    await twoOfHis(); await looks('saber')
    expect(all()).toEqual(['out', 'all', 'all', 'all'])
  })
  it('no other file of the app names a first tab: every door asks it', () => {
    /* (test-support holds the tests' own tools: no door of the app) */
    const src = import.meta.glob(['../**/*.ts', '../**/*.tsx', '!../**/*.test.*', '!../test-support/**'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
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
