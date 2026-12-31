// @vitest-environment jsdom
import { readSchedulerCss } from '../testing/scheduler-css'
/* [HUMAN-RETEST] the amendment system (24 Sep 26) — the gaps the re-test found, each
   pinned through the production functions the screens call. The rules they enforce are
   lines of raptor-port/docs/superpowers/specs/2026-09-24-amendment-behaviour-register.md
   (the AM ids); the walk that found them is raptor-port/docs/handpass/2026-09-24-amendment.md.

   · AM24 — "Not yet signed" shows on the WORKING copy of a published day with unpublished
     changes, never on the issued face. The week's day head drew it; the scheduler board —
     the other working-copy surface of the same day — did not (roll-call R4, walk S5;
     Fable 5-5, Astra F1).
   · AM23 — every count of a day's unpublished changes agrees. The day head counts the
     real difference from the issued version; the ⓘ day panel and the plan-switch message
     counted raw marks, so an OIL-only change read "nothing pending" there while "Publish
     AL1" was offered, and a mark left behind by a round trip read as an edit that is not
     there (walk S3; Fable 5-2, Astra F2).
   · D488 removes "Discard marks": draft marks stay until first publication, and a
     published day's changes still wait for its amendment.
   · RESTARM / UNPUBARM are one-shot confirms that "any navigation clears": a page change
     (and so the admin's View-as-member flip, which changes page) left them armed, so the
     second tap after coming back skipped the warning (walk S13; Fable 5-8, Astra rank 33). */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { noRecordAsked } from '../testing/record-rule'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { DAYS } from '../engine/data'
import { PEOPLE } from '../engine/people'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, setDayApproved, dayDelta, dayPendCount } from '../engine/publish'
import { acceptInput, unacceptInput } from '../engine/slots'
import { inpId } from '../engine/inputs'
import { ensureRowIds } from '../engine/rowids'
import { validate } from '../engine/validate'
import { HOOKS } from '../engine/hooks'
import { initStore, notify, writeText } from '../state/store'
import { commitPublishALDay } from '../state/sched-commit'
import { setSession } from '../state/auth'
import {
  setPage, DPREV, VWORK, setUnpubArm, unpubArmed, setRestArm, restArmed, setBoardDay,
} from '../state/view'
import { dayHTML, dayInfoHTML, viewDayHTML } from './html'
import { boardSignHTML, switchDraft } from './board'
import { draftDup, dayDrafts, draftSelect, curDraftId } from '../engine/drafts'
import { setOilBlanket } from './oilmode'
import { ALPanel } from './ALPanel'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WCODE } from '../engine/validate'
import { dayCurVer } from '../engine/publish'
import { loadVersionToWorkingCopy } from '../engine/drafts'
import { sbUnavailPanel } from './board-html'
import { routeClick } from './interactions'
import { DraftsModal } from './DraftsModal'
import { setDraftsEdit, setDayPop } from './pops'
import { DayPop } from './Modals'

/* the day's WAITING-TO-GO-OUT chip — since [DRAFT-PENDING] (28 Sep 26) the same `.dpend` class also carries the
   changes window's "N new" / "N changes" chip, which is not a pending count (D168) */
const PEND_CHIP = '.dpend:not(.dchg)'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const MON = 0, SAT = 5, SAT_ISO = '2026-07-18'
let pristine: any[], inputs0: string
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const publishDay = (di: number) => { sign(di); setDayApproved(di, true) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const weekEdit = (di: number) => { setPage('editsched'); return el(dayHTML(di, true, true)) }
const boardStrip = (di: number) => { setPage('editsched'); return el(boardSignHTML(di)) }
const weekView = (di: number) => { setPage('viewsched'); try { return el(viewDayHTML(di)) } finally { setPage('editsched') } }
/* the ⓘ panel's own "N unpublished edit(s)" chip — the number a scheduler reads there */
const infoCount = (di: number) => {
  const t = el(dayInfoHTML(di)).querySelector('.dip-pend')?.textContent || ''
  return t ? parseInt(t, 10) : 0
}
/* the day head's own "N pending" chip */
const headCount = (di: number) => {
  const t = weekEdit(di).querySelector(PEND_CHIP)?.textContent || ''
  return t ? parseInt(t, 10) : 0
}
const withToasts = (fn: () => void) => {
  const said: string[] = []
  const real = HOOKS.toast
  HOOKS.toast = (m: any) => { said.push(String(m)) }
  try { fn() } finally { HOOKS.toast = real }
  return said
}

beforeAll(() => {
  initStore()
  setSession({ user: 'ad', role: 'admin' } as any)
  pristine = JSON.parse(JSON.stringify(DAYS))
  inputs0 = JSON.stringify(INPUTS)
})
beforeEach(() => {
  DAYS.length = 0; JSON.parse(JSON.stringify(pristine)).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(inputs0).forEach((i: any) => INPUTS.push(i))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  DPREV.clear(); VWORK.clear()
  setUnpubArm(null); setRestArm(null, null)
  setPage('editsched')
  validate()
})

describe('AM24 — "Not yet signed" is drawn on EVERY working-copy surface of a published day (walk S5)', () => {
  it('the scheduler board carries it whenever the week head does', () => {
    publishDay(MON)
    expect(weekEdit(MON).querySelector('.nysmark'), 'no unpublished change yet → no marker').toBeNull()
    expect(boardStrip(MON).querySelector('.nysmark')).toBeNull()
    writeText(`dn:${MON}.0`, 'A CHANGE AFTER PUBLISHING')
    expect(weekEdit(MON).querySelector('.nysmark'), 'the week head shows it').toBeTruthy()
    expect(boardStrip(MON).querySelector('.nysmark'), 'and so must the board — the same working copy').toBeTruthy()
  })
  it('never on the issued face the squadron sees, and never under a preview of an older version', () => {
    publishDay(MON)
    writeText(`dn:${MON}.0`, 'A CHANGE AFTER PUBLISHING')
    expect(weekView(MON).querySelector('.nysmark'), 'the view page defaults to the issued face').toBeNull()
    VWORK.add(MON)
    expect(weekView(MON).querySelector('.nysmark'), 'the viewer\'s own Working-draft peek does show it').toBeTruthy()
    VWORK.clear()
    /* under a preview the board passes pv (SchedBoard.tsx) and draws no publish strip;
       the week draws the previewed version through withDaySnap, where PV is set */
    DPREV.set(MON, SCHED.orig[MON].id)
    try {
      expect(el(boardSignHTML(MON, true)).querySelector('.nysmark'), 'the board, as SchedBoard calls it under a preview').toBeNull()
    } finally { DPREV.clear() }
  })
})

describe('AM23 — every count of a day\'s unpublished changes agrees with the day head (walk S3)', () => {
  let saved: any
  beforeEach(() => {
    saved = { day: HOOKS.oilEarningDay, iso: HOOKS.oilDayISO }
    HOOKS.oilEarningDay = (di: number) => di === SAT
    HOOKS.oilDayISO = (di: number) => (di === SAT ? SAT_ISO : '')
  })
  afterEach(() => { HOOKS.oilEarningDay = saved.day; HOOKS.oilDayISO = saved.iso })

  it('an OIL-only change: the ⓘ panel counts it, as the head and "Publish AL1" do', () => {
    ;(DAYS[SAT] as any).ground = [{ prog: 'FAMILY DAY', str: '09:00', end: '17:00', who: 'bane' }]
    ensureRowIds(DAYS)
    publishDay(SAT)
    setOilBlanket(SAT, true)                       // the ONLY change: nothing on this day earns
    expect(dayDelta(SAT).length, 'a real difference from the issued version').toBe(1)
    expect(headCount(SAT)).toBe(1)
    expect(infoCount(SAT), 'the ⓘ panel must not say there is nothing unpublished').toBe(1)
  })

  it('a filing round trip that nets to nothing: the ⓘ panel does not count the leftover mark', () => {
    const inp = INPUTS.find((x: any) => x.type === 'Meeting' && x.date === 'Jul 13')!
    /* park it before publishing: the demo's boot lands activity inputs on the programme, so
       it may already be accepted ('g'); either way it ends parked ('r') */
    if (!inp.acc) expect(acceptInput(MON, inp, 'u')).toBe(true)
    expect(unacceptInput(MON, inp)).toBe(true)
    expect(inp.acc).toBe('r')
    publishDay(MON)                                 // the issued version froze the parked state
    expect(acceptInput(MON, inp, 'u')).toBe(true)   // the round trip, after publishing
    expect(unacceptInput(MON, inp)).toBe(true)
    expect(dayDelta(MON).length, 'nothing differs from what was issued').toBe(0)
    /* [DB-READINESS] group A, phase 6 (b): the filing writes no mark at all now (the filing axis counts it), so there is
       no leftover mark to mis-count — the requirement below is unchanged */
    expect(dayPendCount(MON), 'no filing mark is written (phase 6 (b))').toBe(0)
    expect(headCount(MON)).toBe(0)
    expect(infoCount(MON), 'so the ⓘ panel must not report an unpublished edit').toBe(0)
  })

  it('switching plans on a published day reports the same number the day head shows', () => {
    noRecordAsked('its one row is put on the day by hand')
    ;(DAYS[SAT] as any).ground = [{ prog: 'FAMILY DAY', str: '09:00', end: '17:00', who: 'bane' }]
    ensureRowIds(DAYS)
    publishDay(SAT)
    draftDup(SAT)                                   // Plan A (= the issued day) stowed, Plan B live
    setOilBlanket(SAT, true)                        // Plan B differs ONLY in what the day earns
    const [a] = dayDrafts(SAT)
    const toA = withToasts(() => { switchDraft(SAT, a.id) })
    expect(toA.join(' '), 'back on Plan A: it matches the issued Original').toMatch(/Nothing is pending: it matches the Original\./)
    const b = dayDrafts(SAT).find((t: any) => t.id !== a.id)!
    const toB = withToasts(() => { switchDraft(SAT, b.id) })
    expect(headCount(SAT), 'Plan B carries one real difference').toBe(1)
    expect(toB.join(' '), 'and the switch message must say so, not "nothing pending"').not.toMatch(/nothing is pending/i)
    expect(toB.join(' ')).toMatch(/1 difference/)
  })
})

describe('D488 — draft marks stay until publication, with no Discard marks door', () => {
  let host: HTMLDivElement, root: Root
  beforeAll(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) })
  afterAll(() => { act(() => root.unmount()); host.remove() })
  const render = () => act(() => { root.render(<ALPanel />); notify() })
  it('has no discard door when every mark sits on a published day', async () => {
    publishDay(MON)
    writeText(`dn:${MON}.0`, 'A CHANGE AFTER PUBLISHING')
    await render()
    expect(host.querySelector('#alDrop')).toBeNull()
    expect(host.textContent).not.toContain('Discard marks')
    expect(host.querySelector('.al-pend')!.textContent).not.toMatch(/unpublished days/i)
  })
  it('keeps both days\' marks when the panel opens; first publication clears only its draft day', async () => {
    publishDay(MON)
    writeText(`dn:${MON}.0`, 'A CHANGE AFTER PUBLISHING')
    writeText(`dn:2.0`, 'DRAFT WORK ON WEDNESDAY')   // Wednesday was never published
    await render()
    expect(host.querySelector('#alDrop')).toBeNull()
    expect(Object.keys(SCHED.pending).some(k => k.startsWith('dn:2.')), 'opening the panel keeps the draft mark').toBe(true)
    publishDay(2)
    await render()
    expect(Object.keys(SCHED.pending).some(k => k.startsWith('dn:2.')), 'first publication clears its draft mark').toBe(false)
    expect(Object.keys(SCHED.pending).some(k => k.startsWith(`dn:${MON}.`)), 'the published day keeps its change').toBe(true)
    expect(host.querySelector('.al-pubday')!.textContent).toContain('Publish AL1')
  })
  it('keeps the draft-only guidance without offering an amendment or a discard door', async () => {
    writeText('dn:2.0', 'DRAFT WORK ON WEDNESDAY')
    await render()
    expect(host.querySelector('#alDrop')).toBeNull()
    expect(host.querySelector('.al-pend')!.textContent).toContain('Changes are on unpublished days')
    expect(host.querySelector('.al-pubday')).toBeNull()
    expect(SCHED.pending['dn:2.0']).toBeTruthy()
  })
})

describe('the one-shot confirms clear on any navigation (walk S13)', () => {
  it('a page change drops an armed Unpublish and an armed Load', () => {
    setPage('editsched')
    setUnpubArm(SAT)
    setRestArm(MON, 'x')
    setPage('viewsched')                            // the View-as-member flip lands here too
    setPage('editsched')
    expect(unpubArmed(SAT), 'coming back must ask again before withdrawing OIL').toBe(false)
    expect(restArmed(MON, 'x')).toBe(false)
  })
  it('re-rendering the same page does not drop them (a stay is not a navigation)', () => {
    setPage('editsched')
    setUnpubArm(SAT)
    setPage('editsched')
    expect(unpubArmed(SAT)).toBe(true)
  })
  /* the final code read (Astra #1, 24 Sep 26): a board day change and closing / reopening the board are
     navigation too — the page-change fix above did not reach them, so a confirm armed on Saturday's board
     survived a step to Friday and back and ONE tap then withdrew Saturday's OIL */
  it('a board day change, or closing and reopening the board, drops them too', () => {
    setPage('editsched')
    setBoardDay(SAT); setUnpubArm(SAT); setRestArm(SAT, 'x')
    setBoardDay(SAT)                                // a repaint of the same day is not a navigation
    expect(unpubArmed(SAT)).toBe(true)
    setBoardDay(SAT - 1); setBoardDay(SAT)          // step away and back
    expect(unpubArmed(SAT), 'the step away drops the Unpublish confirm').toBe(false)
    expect(restArmed(SAT, 'x'), 'and the Load confirm').toBe(false)
    setUnpubArm(SAT); setRestArm(SAT, 'x')
    setBoardDay(null); setBoardDay(SAT)             // close the board, reopen it on the same day
    expect(unpubArmed(SAT)).toBe(false)
    expect(restArmed(SAT, 'x')).toBe(false)
    setBoardDay(null)
  })
})

/* ===================================================================== batch 2
   The four walkers' findings (evidence sheet §3, W2-/W4- ids), each red first. */

describe('every check the day can raise has a plain heading (W4-F5)', () => {
  it('no warning shows its internal code as its title', () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../engine/validate.ts'), 'utf8')
    const codes = [...new Set([...src.matchAll(/add\('(?:hard|adv|note)','([A-Z_]+)'/g)].map(m => m[1]))]
    expect(codes.length).toBeGreaterThan(20)
    const bare = codes.filter(c => !WCODE[c])
    expect(bare, 'these would print their code, e.g. "OIL_UNPUBLISHED", as the heading').toEqual([])
  })
})

/* an activity input on Monday, parked (not on the programme) — the demo boot may already
   have landed it, so it is taken off first; either way it ends 'r' */
const meeting = () => {
  const inp = INPUTS.find((x: any) => x.type === 'Meeting' && x.date === 'Jul 13')!
  if (inp.acc && inp.acc !== 'r') unacceptInput(MON, inp)
  return inp
}

describe('an input filed under Unavailable can be taken back out (W4-F4, AM14)', () => {
  it('its Unavailable row carries an Undo on the week and the board — never on the view page', () => {
    const inp = meeting()
    expect(acceptInput(MON, inp, 'u')).toBe(true)
    const id = inpId(inp)
    const undoIn = (html: string) => !!el(html).querySelector(`[data-acc="x"][data-acck="${id}"]`)
    expect(undoIn(sbUnavailPanel(DAYS[MON], MON)), 'the board\'s Unavailable panel').toBe(true)
    expect(undoIn(weekEdit(MON).innerHTML), 'the edit week\'s Unavailable section').toBe(true)
    setPage('viewsched')
    try { expect(undoIn(dayHTML(MON, false)), 'the view page is read-only').toBe(false) } finally { setPage('editsched') }
  })
  it('pressing it puts the input back among Personal Inputs, parked', () => {
    const inp = meeting()
    acceptInput(MON, inp, 'u')
    const b = el(sbUnavailPanel(DAYS[MON], MON)).querySelector(`[data-acc="x"][data-acck="${inpId(inp)}"]`) as HTMLElement
    document.body.appendChild(b)
    try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() }
    expect(inp.acc).toBe('r')
  })
})

describe('taking an issued input off and putting it back is a round trip, not an amendment (W4-F2, AM20)', () => {
  it('re-accepting restores the issued row, so nothing differs from what was issued', () => {
    const inp = meeting()
    expect(acceptInput(MON, inp, 'g')).toBe(true)          // on the programme
    publishDay(MON)                                         // …and issued with it
    expect(dayDelta(MON).length).toBe(0)
    expect(unacceptInput(MON, inp)).toBe(true)              // taken off
    expect(dayDelta(MON).length, 'a real removal while it is off').toBeGreaterThan(0)
    expect(acceptInput(MON, inp, 'g')).toBe(true)          // put back
    expect(dayDelta(MON), 'identical to the issued version again').toEqual([])
  })
  /* the final code read (Fable #5, 24 Sep 26): it went back at its ISSUED index — which, once an issued row
     before it had been removed, or under a hand-set order, is not where its neighbours now are, so the day
     read "1 removal · 1 reorder" for a row that went back where it was */
  it('in a list set by hand, put back it goes to its time as a new one does: the same row, and one new order waits (D4882)', () => {
    const inp = meeting()
    const d: any = DAYS[MON]
    d.ground = [{ prog: 'A FIRST', str: '07:00', end: '07:30', who: '' }]
    expect(acceptInput(MON, inp, 'g')).toBe(true)          // [A, the input's row]
    d.ground.push({ prog: 'C LAST', str: '06:00', end: '06:30', who: '' })   // [A, B, C] — out of time order
    ensureRowIds(DAYS)
    publishDay(MON)
    d.ground.splice(0, 1)                                   // A removed: a real removal
    expect(unacceptInput(MON, inp)).toBe(true)              // B taken off…
    expect(acceptInput(MON, inp, 'g')).toBe(true)          // …and put back
    const delta = dayDelta(MON)
    expect(d.ground.map((g: any) => g.prog === 'C LAST'), 'C at 06:00, then the input at its time').toEqual([true, false])
    expect(delta.filter((e: any) => e.kind === 'move').map((e: any) => e.addr), 'the new order').toEqual([`mov:${MON}.ground`])
    expect(delta.filter((e: any) => e.kind === 'delete').length, 'the one removal, A').toBe(1)
    expect(delta.filter((e: any) => e.kind === 'add').length, 'the same row, none added').toBe(0)
  })
})

/* the final code read (Fable #2, 24 Sep 26): the W4-F3 re-link first rode on the general filing reconcile, so
   ANY replacement that brought a removed input's row back filed it as landed — and the next one that dropped the
   row again made it FRESH: a plan switched away and back turned a deliberate removal into an input that flags and
   re-lands itself (AM43b). Only a version LOAD re-links now; a plan switch keeps the removal, as it always did. */
describe('a removal survives a plan switched away and back (Fable final read #2, AM43b)', () => {
  it('the input taken off Plan B is still removed when Plan B comes back', () => {
    const inp = meeting()
    expect(acceptInput(MON, inp, 'g')).toBe(true)          // on the programme
    draftDup(MON)                                           // Plan A stowed with the row; Plan B live, its copy
    const [a] = dayDrafts(MON)
    const b = curDraftId(MON)
    expect(unacceptInput(MON, inp)).toBe(true)              // taken off Plan B
    expect(inp.acc).toBe('r')
    draftSelect(MON, a.id)                                  // over to Plan A, which still carries the row
    draftSelect(MON, b)                                     // and back
    expect(inp.acc, 'still removed, not a fresh input that flags').toBe('r')
  })
})

/* walk W4-F3 (24 Sep 26). A load puts back the version's CONTENT and leaves the input filings as they are (the
   design of record — publish.ts dayDiscardCount, P2-REREVIEW-08 — and Fable's door list), so an input taken off
   and then brought back by a load kept its "removed" mark while its row was on the programme (until D98, below). What was wrong was
   the dead control: "→ Ground" on it did nothing and said nothing. Whether a load should also put the input back
   on is a question for him ([AMEND-LOAD-FILING]); the final read (Fable #2) showed the first attempt to re-file
   it turned removals into fresh inputs elsewhere. */
describe('an input taken off, and a load (W4-F3)', () => {
  /* TURNED 1 Jan 27 (his "Yes" to Question 8, changing D98): from 25 Sep 26 a load put back what the version had filed too, and the day read exactly as that
     version. A load leaves every filed input as it is now, as the plan-switch round trip just above does. */
  it('the load leaves the request off, and its removal still waits', () => {
    const inp = meeting()
    acceptInput(MON, inp, 'g'); publishDay(MON)
    unacceptInput(MON, inp)                                 // off the programme: parked 'r'
    expect(dayDelta(MON).length, 'taking it off is pending').toBeGreaterThan(0)
    expect(loadVersionToWorkingCopy(MON, dayCurVer(MON))).toBe(true)
    expect(inp.acc, 'still off').toBe('r')
    expect(dayDelta(MON).length, 'still pending').toBeGreaterThan(0)
  })
  /* [REQ-ORPHAN-ROW] 3 (28 Sep 26 — Fable's D176 read F3): this stuck state — a request reading "taken off" while its own
     row stands (a load used to leave it; a plan switched in still can) — no longer answers "already on the programme":
     the press ADOPTS the row, so the request and its row agree again, with no second row. Still never silent. */
  it('"→ Ground" on a "taken off" input whose own row stands ADOPTS that row — and says so', () => {
    const inp = meeting()
    acceptInput(MON, inp, 'g')
    inp.acc = 'r'                                           // the stuck state a load used to leave
    const b = document.createElement('button')
    b.dataset.acc = 'g'; b.dataset.accd = String(MON); b.dataset.acck = inpId(inp)
    document.body.appendChild(b)
    const said = withToasts(() => { try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() } })
    expect(said.join(' '), 'never silent: it says the row was already there').toMatch(/on the ground programme again — its row was already there/i)
    expect(inp.acc, 'on the programme again').toBe('g')
    expect(DAYS.flatMap((d: any) => (d.ground || []).filter((g: any) => g.src === inpId(inp))).length, 'still ONE row').toBe(1)
  })
  /* …AND IT SAYS WHO COMES OFF THE ROW (the second re-walk, RX3-6 — 12 Oct 26). While the request reads "taken off" its row
     is nobody's input's, so a man dropped on it is a plain write; once Accept makes it the input's row again it shows
     the people the INPUT holds (D755 — engine/overlay.ts re-makes it), and he is gone from it. Right — and it was
     silent: the scheduler's drop vanished with only "its row was already there". The note names him and the way back. */
  it('…and where someone stands on that row who is not in the input, the note says he came off it', () => {
    const inp = meeting()
    acceptInput(MON, inp, 'g')
    inp.acc = 'r'
    const row = (DAYS[MON] as any).ground.find((g: any) => g.src === inpId(inp))
    row.more = ['pike']                                     // dropped on the row while it read "taken off" — a plain write
    const b = document.createElement('button')
    b.dataset.acc = 'g'; b.dataset.accd = String(MON); b.dataset.acck = inpId(inp)
    document.body.appendChild(b)
    const said = withToasts(() => { try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { b.remove() } }).join(' ')
    expect(said).toMatch(/its row was already there/i)
    expect(said, 'names the man and why').toContain(`${(PEOPLE as any).pike.cs} came off its row — not in the input`)
  })
})

describe('the board keeps the plans selector and the version tag while you look at an issued version (W2-F1, AM28)', () => {
  it('the amber eye-and-"Original" selector and the tag stay; the sign-offs and every publish door go', () => {
    publishDay(MON)
    writeText(`dn:${MON}.0`, 'A CHANGE AFTER PUBLISHING')
    DPREV.set(MON, SCHED.orig[MON].id)
    try {
      const s = el(boardSignHTML(MON, true))              // exactly as SchedBoard calls it under a preview
      /* D1792 (a), 8 Nov 26: the eye is the app's drawn line eye before the version's name, never the typed emoji */
      expect(s.querySelector('.planselbtn .psl svg.pveye'), 'the drawn eye').toBeTruthy()
      expect((s.querySelector('.planselbtn .psl')?.textContent || '').trim(), 'what you are looking at').toBe('Original')
      expect(s.querySelector('.verchip')?.textContent, 'what the day IS').toBe('ORIG')
      expect(s.querySelector('select[data-sign]'), 'no signing a past version').toBeNull()
      expect(s.querySelector('[data-alpub], [data-beak], [data-unpub]'), 'no publish door under a preview').toBeNull()
    } finally { DPREV.clear() }
  })
})

describe('the plan editor belongs to Edit Schedule (W2-F8)', () => {
  let host: HTMLDivElement, root: Root
  beforeAll(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) })
  afterAll(() => { act(() => root.unmount()); host.remove(); setDraftsEdit(null) })
  it('it does not float over View-only Sched, where its Select could not act', async () => {
    draftDup(MON)
    setDraftsEdit({ di: MON })
    setPage('editsched')
    await act(async () => { root.render(<DraftsModal />); notify() })
    expect(host.querySelector('#draftsModal')?.hasAttribute('hidden'), 'open on Edit Schedule').toBe(false)
    setPage('viewsched')
    await act(async () => { root.render(<DraftsModal />); notify() })
    expect(host.querySelector('#draftsModal')?.hasAttribute('hidden'), 'hidden on View-only Sched').toBe(true)
  })
})

/* walk W3 F-w3-6 (24 Sep 26). A signer's scheduler appointment withdrawn on Quals: the name stays on its
   pill (AM16 — a signature never blanks itself on an appointment change) but no longer counts, so the
   week showed four green names and just "1 to sign" — and a phone has no hover to say which. Correct
   behaviour that reads as a bug says so (AM15b). */
describe('the sign-off line names a signature that stopped counting (W3-F6, AM16, AM15b)', () => {
  it('the week and the board say which role needs an appointed scheduler', () => {
    sign(MON)
    const was = PEOPLE.bane.quals.sched
    PEOPLE.bane.quals.sched = false                        // bane signed SKED CK; his appointment is withdrawn
    try {
      const w = weekEdit(MON)
      expect(w.querySelectorAll('.sgn.on').length, 'the name stays on its pill (AM16)').toBe(4)
      expect(w.querySelector('.so-state')?.textContent).toBe('1 to sign · SKED CK needs an appointed scheduler')
      expect(boardStrip(MON).querySelector('.so-state')?.textContent).toBe('1 to sign · SKED CK needs an appointed scheduler')
    } finally { PEOPLE.bane.quals.sched = was }
  })
  it('an ordinary gap stays a count on the week — the empty pills already say which', () => {
    signOf(MON).cur = 'ignite'
    expect(weekEdit(MON).querySelector('.so-state')?.textContent).toBe('3 to sign')
    expect(boardStrip(MON).querySelector('.so-state')?.textContent).toBe('3 to sign · SKED CK, PLANNED BY, APPROVED BY')
  })
})

/* walk W1 W1-3 (24 Sep 26). The view page shows a published day's ISSUED face — frozen, and the same for
   the squadron as for the scheduler (AM5). Working-copy state never shows there (AM24, the Z9 choice).
   A filing-only change leaked through: the frozen copy was compared against the LIVE inputs, so the
   issued face read "Original — as issued · 1 pending" — to members too — and its ⓘ "1 unpublished edit". */
describe('the issued face never wears the working copy\'s pending count (W1-3, AM24, AM5)', () => {
  it('a filing-only change: no "pending" on the view page\'s issued face, nor in the ⓘ opened there', () => {
    const inp = meeting()
    expect(acceptInput(MON, inp, 'g')).toBe(true)
    publishDay(MON)
    expect(unacceptInput(MON, inp)).toBe(true)              // a change to the working copy's filing only
    expect(headCount(MON), 'the working copy counts it').toBeGreaterThan(0)
    expect(weekView(MON).querySelector(PEND_CHIP), 'the issued face stays as issued').toBeNull()
    setPage('viewsched')
    try {
      expect(el(dayInfoHTML(MON)).querySelector('.dip-pend'), 'nor the ⓘ read beside it').toBeNull()
      VWORK.add(MON)                                        // the viewer's own Working-draft peek is the working copy
      expect(el(dayInfoHTML(MON)).querySelector('.dip-pend'), 'there it may say so').toBeTruthy()
    } finally { VWORK.clear(); setPage('editsched') }
  })
})

/* walk W1 W1-1 (24 Sep 26). A dotted mark left on a detail that is back at the issued value was frozen
   by the next publish into the issued record as "changed at ALn" — while the item count (from the real
   difference) said otherwise. The Unpublish that left one is fixed (F4); the publish step itself now
   refuses to freeze one, whatever path leaves it (AM20, AM19). */
describe('publishing an amendment never freezes a stale mark into the issued record (W1-1, AM20, AM19)', () => {
  it('a mark on a detail back at its issued value does not come out as "changed at AL1"', () => {
    publishDay(MON)
    const g0 = (): any => (DAYS[MON] as any).ground?.[0]      // (read afresh: the app may draw the row again after an edit)
    expect(g0(), 'the demo Monday has a ground row').toBeTruthy()
    const was = g0().prog
    writeText(`dn:${MON}.0`, 'A REAL CHANGE')                // the real amendment
    writeText(`gr:${MON}.0.prog`, 'MOVED ON')                 // a second edit leaves its dotted mark…
    const k = Object.keys(SCHED.pending).find((x) => x.startsWith(`gr:${MON}.`))!
    expect(k, 'the edit is marked').toBeTruthy()
    g0().prog = was                                           // …and the detail goes back by a path that re-checks nothing
    sign(MON)
    commitPublishALDay(MON)
    expect((SCHED.als as any[]).length, 'AL1 went out').toBe(1)
    expect(SCHED.changes[k], 'the detail back at its issued value is not "changed at AL1"').toBeUndefined()
    expect((SCHED.als as any[])[0].diff.length, 'one item — the real change').toBe(1)
  })
})

/* the final code read (Astra #2, 24 Sep 26). The ⓘ opened beside the view page's ISSUED face summarised the
   working copy behind it — its waves, aircraft, duties, ground items, crew — so a member saw the shape of work
   nobody had published. It reads the document the face shows (AM5; working-copy state never on the issued
   face, AM24). The viewer's own Working-draft peek, and the edit page, are the working copy. */
describe('the ⓘ beside the issued face describes the issued version (Astra #2, AM5, AM24)', () => {
  let host: HTMLDivElement, root: Root
  beforeAll(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) })
  afterAll(() => { act(() => root.unmount()); host.remove(); setDayPop(null) })
  const groundItems = () => {
    const r = [...host.querySelectorAll('#dayPopBody .dip-r')].find((x) => x.querySelector('.k')?.textContent === 'Ground items')
    return r?.querySelector('.v')?.textContent
  }
  it('a ground item added after publishing is counted on the working copy only', async () => {
    publishDay(MON)
    const issued = ((DAYS[MON] as any).ground || []).filter((g: any) => !g.cx).length
    ;(DAYS[MON] as any).ground.push({ prog: 'UNPUBLISHED BRIEF', str: '10:00', end: '11:00', who: '' })
    ensureRowIds(DAYS)
    try {
      /* the window opened on each page in turn: since D1645 (5 Nov 26) a page change closes it (pops.ts DAYPOP_NAV) */
      setPage('viewsched')
      setDayPop(MON)
      await act(async () => { root.render(<DayPop />); notify() })
      expect(groundItems(), 'beside the issued face: the issued version').toBe(String(issued))
      VWORK.add(MON)
      await act(async () => { notify() })
      expect(groundItems(), 'beside the Working-draft peek: the working copy').toBe(String(issued + 1))
      VWORK.clear()
      setPage('editsched')
      setDayPop(MON)
      await act(async () => { notify() })
      expect(groundItems(), 'on the edit page: the working copy').toBe(String(issued + 1))
    } finally { VWORK.clear(); setPage('editsched'); setDayPop(null) }
  })
})

/* the final code read (Fable #3, 24 Sep 26). W2-F6 moved the view page's neutral pending hint from a
   box-shadow (which the red ring's !important hid) to an OUTLINE on the puck — and an outline on the puck
   out-ranks the sanctioned-late (dashed) and crew-rest (dotted) rings, which are outlines too, so those rings
   vanished instead. The hint sits on the SEAT around the puck now, on the view page only, where no ring is
   drawn; the rings stay on the puck. A stylesheet guard, since the test browser paints nothing (AM19, AM51). */
describe('the view page\'s pending hint never takes a warning ring\'s place (Fable final read #3, AM19)', () => {
  it('no rule draws it as an outline on the puck; it is the seat\'s', () => {
    const css = readSchedulerCss()
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').split('}')
    const onPuck = rules.filter((r) => /(^|,)\s*\.seat\[data-alp\]\s+\.puck\s*(,|\{)/.test(r) && /outline\s*:/.test(r))
    expect(onPuck, 'an outline on the puck hides the dashed and dotted rings').toEqual([])
    /* D93 (24 Sep 26, built 25 Sep 26 — "View-only Sched included") SUPERSEDES the seat outline this line pinned: a
       waiting change is a hollow ALn TAG in the seat's corner on every surface, the view page's working-draft face
       too; no outline on the seat or the puck, so no ring can be hidden or faked */
    expect(rules.some((r) => /#vWeek\s+\.seat\[data-alp\]\s*\{[^]*outline\s*:/.test(r)), 'no outline on the view page’s seat either (D93)').toBe(false)
    expect(rules.some((r) => /(^|,)\s*\.seat\[data-aln\]::after\s*\{[^]*content\s*:/.test(r)), 'the hollow ALn tag, on every surface (D93)').toBe(true)
  })
})

/* [AL-LOOK] STEP 3 — CHANGED WORDS TAKE THE COLOUR AND THE LINE (plan 2026-11-27-al-look-plan.md §3 step 3; his D2618,
   D2619, D2977, D2981, D2982). Read off the stylesheet, since the test browser paints nothing; e2e/al-look.spec.ts
   measures the same in a real browser. Each failed before the step for the old look: an "ALn" word after a changed
   text or cell, an outline in the amendment's colour round a cell or a board box, a line on every published mark
   whatever its age, and the waiting rules scoped to Edit Schedule and the board alone. */
describe('[AL-LOOK] step 3 — the words\' mark, read off the stylesheet', () => {
  const rules = () => readSchedulerCss().replace(/\/\*[\s\S]*?\*\//g, '').split('}').map((r) => {
    const i = r.indexOf('{'); return { sel: r.slice(0, i).trim(), body: r.slice(i + 1) }
  }).filter((r) => r.sel && !r.sel.startsWith('@'))
  /* the selector's comma parts, a comma inside :is()/:not() kept whole */
  const parts = (sel: string) => { const out: string[] = []; let d = 0, cur = ''
    for (const ch of sel) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = '' } else cur += ch }
    return [...out, cur.trim()].filter(Boolean) }
  const marks = (p: string) => /\[data-al[cn]\]|\[data-al[cn]="/.test(p)

  it('no "ALn" word is drawn after a changed thing — only a puck\'s corner is left to step 4', () => {
    const words = rules().filter((r) => /content\s*:\s*'AL'\s*attr\(data-al[cn]\)/.test(r.body))
    for (const r of words) for (const p of parts(r.sel)) expect(p, 'only a seat\'s corner may still say ALn').toMatch(/^\.seat\[data-al[cn]\]::after$/)
  })

  it('no outline in the amendment\'s colour round a cell, a remark, an in-time strip or a board box (D2619, D2977)', () => {
    const boxed = rules().filter((r) => /outline\s*:[^;]*var\(--alc\)/.test(r.body) && parts(r.sel).some(marks))
    expect(boxed.map((r) => r.sel)).toEqual([])
  })

  it('changed words take the amendment\'s colour on every surface, published and waiting', () => {
    const coloured = rules().filter((r) => /(^|;)\s*color\s*:\s*var\(--alc\)/.test(r.body) && /-webkit-text-fill-color\s*:\s*var\(--alc\)/.test(r.body))
    const ps = coloured.flatMap((r) => parts(r.sel))
    for (const a of ['data-alc', 'data-aln']) {
      const p = ps.find((x) => x.includes(`[${a}]`) && /span/.test(x) && /input/.test(x) && /textarea/.test(x))
      expect(p, `a rule colours a ${a} word, a board time and a board remark`).toBeTruthy()
      expect(p!, 'not scoped to one page by id (View-only Sched\'s working draft too, D2982)').not.toMatch(/#(eWeek|schedBoard|vWeek)/)
      for (const not of ['.seat', '.verchip', '.dip-al', '.al-tag']) expect(p!, `a version label or a puck (${not}) is not a word`).toContain(`:not(${not})`)
    }
  })

  it('the line: solid under the newest published, dotted under the waiting, none under an older one (D2618)', () => {
    const lined = rules().filter((r) => /text-decoration\s*:[^;]*underline[^;]*var\(--alc\)/.test(r.body))
    const solid = lined.filter((r) => /underline\s+solid/.test(r.body)).flatMap((r) => parts(r.sel).filter(marks))
    const dotted = lined.filter((r) => /underline\s+dotted/.test(r.body)).flatMap((r) => parts(r.sel).filter(marks))
    expect(solid.length, 'a solid line rule').toBeGreaterThan(0)
    for (const p of solid) expect(p, 'every solid line leaves an older mark out').toContain(':not([data-alo])')
    expect(dotted.some((p) => p.includes('[data-aln]') && !/#(eWeek|schedBoard)/.test(p) && /span/.test(p)), 'the waiting line on every surface').toBe(true)
    for (const r of lined) {
      expect(r.body, 'a 1px line').toMatch(/text-decoration-thickness\s*:\s*1px/)
      expect(r.body, 'at offset 0, in the letters\' own room (the try-out\'s measure)').toMatch(/text-underline-offset\s*:\s*0(;|$|\s)/)
    }
  })

  it('a waiting request\'s pill on the board: a dotted line under its words, never a box, its own colours kept (D2981)', () => {
    const r = rules()
    expect(r.some((x) => parts(x.sel).some((p) => /\.sbi-ty\[data-aln\]/.test(p)) && /underline\s+dotted\s+var\(--alc\)/.test(x.body)), 'the dotted line').toBe(true)
    /* a selector that names the pill only to leave it out (`:not(.sbi-ty)` — the generic colour rule since D3013) does not
       select it; one that needs an OLDER mark (`[data-alo]`, his D3060: an older pill's words take the colour) never
       selects a waiting pill */
    const names = (p: string) => /\.sbi-ty/.test(p.replace(/:not\([^()]*\)/g, ''))
    const olderOnly = (p: string) => /\[data-alo\]/.test(p.replace(/:not\([^()]*\)/g, ''))
    expect(r.some((x) => parts(x.sel).some((p) => names(p) && marks(p) && !olderOnly(p)) && /(^|;)\s*(color|background|-webkit-text-fill-color)\s*:/.test(x.body)), 'no colour of its own changed').toBe(false)
  })

  /* step 3a's check (a fresh Fable, F1): an OLDER emptied box on a read-only page drew the short line's 34px box with the
     dot's fill — the line rule outweighed the later dot rule, and an older mark carries data-alc too */
  it('an emptied box\'s short line is the newest\'s and the waiting\'s alone; an older one is the dot (D2975)', () => {
    const shortLine = rules().filter((r) => /border-bottom\s*:[^;]*var\(--alc\)/.test(r.body) && /:empty/.test(r.sel))
    expect(shortLine.length, 'the short line rule').toBeGreaterThan(0)
    for (const r of shortLine) for (const p of parts(r.sel).filter((x) => /\[data-alc\]/.test(x))) expect(p, 'it leaves an older mark out').toContain('[data-alc]:not([data-alo])')
  })

  /* [AL-LOOK] STEP 4 — a changed puck: the number, or the small dot when older (D2619, D2974, D2737). Failed before for
     the old "ALn" words and the missing dot rule. The number stays in the ONE `.seat[data-alc]::after` rule lift-css.test.ts
     pins (the drag veil relies on it); the dot has its own selector, after it. */
  it('step 4: a changed puck says its number — solid newest, hollow dotted waiting — and an older one is a 5px dot', () => {
    const r = rules()
    const one = (sel: string) => r.filter((x) => parts(x.sel).includes(sel))
    expect(one('.seat[data-alc]::after').map((x) => x.body).join(';'), 'the newest: the number alone').toMatch(/content\s*:\s*attr\(data-alc\)/)
    expect(one('.seat[data-aln]::after').map((x) => x.body).join(';'), 'the waiting: the number alone').toMatch(/content\s*:\s*attr\(data-aln\)/)
    expect(one('.seat[data-aln]::after').map((x) => x.body).join(';'), 'hollow and dotted').toMatch(/border\s*:\s*1px dotted var\(--alc\)/)
    const dot = one('.seat[data-alo]::after').map((x) => x.body).join(';')
    expect(dot, 'the older dot has a rule of its own').toMatch(/content\s*:\s*''/)
    for (const d of [/width\s*:\s*5px/, /height\s*:\s*5px/, /border-radius\s*:\s*50%/]) expect(dot).toMatch(d)
    const css = readSchedulerCss().replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css.indexOf('.seat[data-alo]::after'), 'the dot after the number, so it wins').toBeGreaterThan(css.indexOf('.seat[data-alc]::after{'))
  })

  /* HIS D3020 (30 Nov 26): an emptied remark's box on the board keeps its grey "Remarks" hint, with the short mark under
     where the words began — a box is a <textarea>, which draws no ::after, so the mark is the box's own background line,
     shown only while the hint is (:placeholder-shown), the words' underline off there. Failed before: no such rule. */
  it('D3020: the board\'s emptied remark box — the short mark under where the words began, its grey hint kept', () => {
    const r = rules()
    const boxRules = r.filter((x) => parts(x.sel).some((p) => /textarea/.test(p) && /:placeholder-shown/.test(p) && /rmkin|nts/.test(p)))
    const sel = (re: RegExp, body: RegExp) => boxRules.some((x) => parts(x.sel).some((p) => re.test(p)) && body.test(x.body))
    expect(sel(/\[data-alc\]:not\(\[data-alo\]\)/, /background-image\s*:\s*linear-gradient\(var\(--alc\)/), 'solid while the newest').toBe(true)
    expect(sel(/\[data-aln\]/, /background-image\s*:\s*repeating-linear-gradient\([^;]*var\(--alc\)/), 'dotted while waiting').toBe(true)
    expect(sel(/\[data-alo\]/, /background-image\s*:\s*radial-gradient\([^;]*var\(--alc\)/), 'the older dot').toBe(true)
    expect(boxRules.some((x) => /(^|;)\s*(color|-webkit-text-fill-color)\s*:/.test(x.body)), 'the hint keeps its own grey').toBe(false)
    for (const x of boxRules) for (const p of parts(x.sel)) if (/linear-gradient\(var\(--alc\)/.test(x.body) && !/repeating/.test(x.body)) expect(p).toContain(':not([data-alo])')
  })

  /* HIS D3020 (the box keeps its grey hint; only the short mark shows): the HINT of a marked empty box — a sim's grey
     "EP SIM", a remark box's "Remarks" — is never underlined itself. The word-underline rules outweighed the hint's
     `text-decoration:none`, and the browser drew the line under the hint (the fix re-walk's case A/B pictures, Chromium
     and WebKit, 1 Dec 26; the fix reads' Fable finding 3). Every rule that draws the amendment's line is tried against
     a hinted empty <input> and <textarea>, newest, waiting and older; none may select it — and the same box with words
     typed must still be selected, so the check is not empty. Failed before: the two word rules selected it. */
  it('D3020: the hint of a marked empty box is never underlined — only typed words are', () => {
    const lined = rules().filter((x) => /text-decoration\s*:\s*underline[^;]*var\(--alc\)/.test(x.body))
    expect(lined.length, 'the line rules').toBeGreaterThan(0)
    const box = (tag: 'input' | 'textarea', attrs: Partial<Record<string, string>>, typed: boolean) => {
      const e = document.createElement(tag); e.className = 'ain alhemp'; e.setAttribute('placeholder', 'EP SIM')
      for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v)
      if (typed) e.value = 'NEW WORDS'
      document.body.appendChild(e); return e
    }
    const selects = (e: Element) => lined.flatMap((x) => parts(x.sel)).filter((p) => !/::/.test(p)).filter((p) => e.matches(p))
    for (const tag of ['input', 'textarea'] as const) {
      for (const attrs of [{ 'data-alc': '1' }, { 'data-aln': '1' }, { 'data-alc': '1', 'data-alo': '1' }]) {
        const hint = box(tag, attrs, false)
        expect(hint.matches(':placeholder-shown'), `${tag} shows its hint`).toBe(true)
        expect(selects(hint), `${tag} ${JSON.stringify(attrs)}: no line under the hint`).toEqual([])
        hint.remove()
      }
      for (const attrs of [{ 'data-alc': '1' }, { 'data-aln': '1' }]) {
        const words = box(tag, attrs, true)
        expect(selects(words).length, `${tag} ${JSON.stringify(attrs)}: typed words keep their line`).toBeGreaterThan(0)
        words.remove()
      }
    }
  })

  /* HIS D3018 on the board: any other box an amendment emptied that has NO hint — its builder marks it `.alemp`
     (board-html.ts alEmp) — keeps the same short mark: the box's own background line where the words were, solid while
     the newest, dotted while waiting, the small dot once older; not while it is being typed in (:focus). A box the
     missing-time outline marks (.tg-miss) keeps the mark INSIDE the outline, as the week does — the fix list's item 1
     (1 Dec 26) replaced the earlier "never over the outline", which left that box with no mark at all; the browser
     reads it back (e2e/amendbatch.spec.ts). Failed before: no such rule. */
  it('D3018: the board\'s emptied box with no hint — the short mark, from the builder\'s .alemp', () => {
    const r = rules()
    const boxRules = r.filter((x) => parts(x.sel).some((p) => /\.alemp/.test(p)))
    expect(boxRules.length, 'rules for .alemp').toBeGreaterThan(0)
    for (const x of boxRules) for (const p of parts(x.sel)) {
      expect(p, 'never while typed in').toContain(':not(:focus)')
      if (/input|textarea/.test(p)) expect(p, 'the outlined empty time keeps its mark too (fix list item 1)').not.toContain(':not(.tg-miss)')
    }
    /* the working board's cleared area (a typed span): ONE mark, the week's — its grey "—" underlined by the word rules
       while newest or waiting, the dot once older; no short line beside the dash (the fix list's item 8, 1 Dec 26, which
       replaced "the short line after it": the two were drawn together) */
    expect(boxRules.some((x) => parts(x.sel).some((p) => /^span\.alemp:empty/.test(p) && /::after$/.test(p)) && /border-bottom\s*:[^;]*var\(--alc\)/.test(x.body)), 'no short line beside the dash').toBe(false)
    const sel = (re: RegExp, body: RegExp) => boxRules.some((x) => parts(x.sel).some((p) => re.test(p)) && body.test(x.body))
    expect(sel(/\[data-alc\]:not\(\[data-alo\]\)/, /background-image\s*:\s*linear-gradient\(var\(--alc\)/), 'solid while the newest').toBe(true)
    expect(sel(/\[data-aln\]/, /background-image\s*:\s*repeating-linear-gradient\([^;]*var\(--alc\)/), 'dotted while waiting').toBe(true)
    expect(sel(/\[data-alo\]/, /background-image\s*:\s*radial-gradient\([^;]*var\(--alc\)/), 'the older dot').toBe(true)
    for (const x of boxRules) for (const p of parts(x.sel)) if (/linear-gradient\(var\(--alc\)/.test(x.body) && !/repeating/.test(x.body)) expect(p).toContain(':not([data-alo])')
  })

  /* HIS D3013: a request once out — the week's name in the colour with the solid line while newest; the board's pill its
     own colours with the line; neither pill nor button coloured by the generic rule */
  it('D3013: a request once out — the week\'s name coloured and lined while newest, the board\'s pill only lined', () => {
    const r = rules()
    const has = (re: RegExp, body: RegExp) => r.some((x) => parts(x.sel).some((p) => re.test(p)) && body.test(x.body))
    expect(has(/button\.ntx\.inpedit\[data-alc\]/, /(^|;)\s*color\s*:\s*var\(--alc\)/), 'the week\'s name in the colour').toBe(true)
    expect(has(/button\.inpedit\[data-alc\]:not\(\[data-alo\]\)/, /underline\s+solid\s+var\(--alc\)/), 'its solid line while newest').toBe(true)
    expect(has(/\.sbi-ty\[data-alc\]:not\(\[data-alo\]\)/, /underline\s+solid\s+var\(--alc\)/), 'the pill\'s solid line while newest').toBe(true)
    const generic = r.find((x) => /-webkit-text-fill-color\s*:\s*var\(--alc\)/.test(x.body))!
    expect(generic.sel, 'the read-only pill (a span) keeps its own colours').toContain(':not(.sbi-ty)')
  })

  /* the rules that draw a colour, tried against a real element: every comma part (not a pseudo-element's) that selects it */
  const colours = (e: Element, prop: RegExp) => rules().filter((x) => prop.test(x.body))
    .flatMap((x) => parts(x.sel)).filter((p) => !/::/.test(p)).filter((p) => { try { return e.matches(p) } catch { return false } })
  const COLOUR = /(^|;)\s*(color|-webkit-text-fill-color)\s*:\s*var\(--alc\)/
  const LINE = /text-decoration\s*:\s*underline[^;]*var\(--alc\)/
  const make = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d); return d.firstElementChild as Element }

  /* HIS D3063 (1 Dec 26): a late request WAITING to go out shows its words in its amendment's colour with the dotted line
     on Edit Schedule as View-only Sched's working copy already drew it — on the Unavailable row and on a Ground Programme
     row alike. Failed before: Edit Schedule's name is a <button>, which the word rules do not name, and its colour rule
     named only a request once out (data-alc), so its "OL" stayed grey over the coloured dotted line. */
  it('D3063: a waiting late request\'s words in the colour with the dotted line, on Edit Schedule as on View-only Sched', () => {
    const edit = make('<button class="ntx inpedit" data-inpedit="i1" data-alp="1" data-aln="1">OL</button>')
    const view = make('<span class="ntx" data-alp="1" data-aln="1">OL</span>')
    const ground = make('<span class="ntx txed" contenteditable="true" data-txt="gr:2.2.prog" data-alp="1" data-aln="1">MEETING</span>')
    try {
      for (const [face, e] of [['Edit Schedule\'s Unavailable name', edit], ['View-only Sched\'s working copy', view], ['a Ground Programme row', ground]] as const) {
        expect(colours(e, COLOUR).length, `${face}: in the amendment's colour`).toBeGreaterThan(0)
        expect(rules().some((x) => /underline\s+dotted\s+var\(--alc\)/.test(x.body) && parts(x.sel).some((p) => !/::/.test(p) && e.matches(p))), `${face}: the dotted line`).toBe(true)
      }
    } finally { for (const e of [edit, view, ground]) e.parentElement!.remove() }
  })

  /* HIS D3060 (1 Dec 26, narrows D3013): on the Scheduler Board a late request whose amendment is now OLDER shows its
     words in that amendment's colour, as on the week pages — the box keeping its own ground and edge, no line. While it
     waits (D2981) and while its amendment is the newest (D3013) the box keeps its own colours with the line, as before.
     Failed before: no rule coloured an older pill, so it showed nothing. */
  it('D3060: the board\'s pill once its amendment is older — its words in the colour, the box its own, no line', () => {
    const pills = (att: string) => [
      make(`<button class="sbi-ty inpty ty-lv inpedit" data-inpedit="i1"${att}>OL</button>`),
      make(`<span class="sbi-ty ty-lv"${att}>OL</span>`),   // the read-only board's pill
    ]
    const older = pills(' data-alc="1" data-alo="1"'), newest = pills(' data-alc="1"'), waiting = pills(' data-alp="1" data-aln="1"')
    try {
      for (const e of older) {
        expect(colours(e, COLOUR).length, `${e.tagName} older: its words in the colour`).toBeGreaterThan(0)
        expect(colours(e, LINE), `${e.tagName} older: no line`).toEqual([])
        expect(colours(e, /(^|;)\s*(background|border)[\w-]*\s*:[^;]*var\(--alc\)/), `${e.tagName} older: the box keeps its own ground and edge`).toEqual([])
      }
      for (const e of [...newest, ...waiting]) expect(colours(e, COLOUR), `${e.tagName} ${e.getAttribute('data-aln') ? 'waiting' : 'newest'}: its own colours (D2981, D3013)`).toEqual([])
    } finally { for (const e of [...older, ...newest, ...waiting]) e.parentElement!.remove() }
  })

  /* HIS D3065 (1 Dec 26): a time emptied on a published day, inside the missing-time outline, draws its dotted waiting
     line 1.5px thick at offset 0, as the approved drawing and every other mark's line (the drawing check's difference
     5). Failed before: 1px (the word rule's) at offset −1. */
  it('D3065: an emptied time inside the missing-time outline — its waiting line 1.5px at offset 0', () => {
    const miss = rules().filter((x) => parts(x.sel).some((p) => /\.tg-miss\[data-aln\]:empty$/.test(p)))
    expect(miss.length, 'the outlined emptied time\'s rule').toBeGreaterThan(0)
    const body = miss.map((x) => x.body).join(';')
    expect(body, '1.5px thick').toMatch(/text-decoration-thickness\s*:\s*1\.5px/)
    expect(body, 'at offset 0').toMatch(/text-underline-offset\s*:\s*0(\s|;|!|$)/)
    for (const x of rules()) if (/\.tg-miss/.test(x.sel)) expect(x.body, `${x.sel}: no line pulled up into the box`).not.toMatch(/text-underline-offset\s*:\s*-/)
  })

  /* [AL-LOOK] STEP 7 (his D2976, D3014): the Traffic button is a <button>, which the word rules do not name — its own rules
     give it the colour and the line, solid while newest, dotted while waiting, none once older. Failed before: none. */
  it('step 7: a changed Traffic — the button\'s word in the colour, solid newest, dotted waiting', () => {
    const r = rules()
    const has = (re: RegExp, body: RegExp) => r.some((x) => parts(x.sel).some((p) => re.test(p)) && body.test(x.body))
    expect(has(/\.airbtn:is\(\[data-alc\],\[data-aln\]\)/, /(^|;)\s*color\s*:\s*var\(--alc\)/), 'the colour').toBe(true)
    expect(has(/\.airbtn\[data-alc\]:not\(\[data-alo\]\)/, /underline\s+solid\s+var\(--alc\)/), 'solid while newest').toBe(true)
    expect(has(/\.airbtn\[data-aln\]/, /underline\s+dotted\s+var\(--alc\)/), 'dotted while waiting').toBe(true)
  })

  /* the board's sim "+" boxes now wear the emptied mark (D3011): the small place's box rule must leave them their own size */
  it('D3011: the small empty place\'s box rule leaves the board\'s dashed "+" boxes alone', () => {
    const box = rules().filter((x) => /width\s*:\s*min\(var\(--puck-w\)/.test(x.body) && /algone/.test(x.sel))
    expect(box.length, 'the small place\'s box rule').toBeGreaterThan(0)
    for (const x of box) for (const p of parts(x.sel)) expect(p, 'never a board "+" box').toContain(':not(.sb-slot)')
  })

  it('a jet whose stores changed: the chips take the colour, the cell is not boxed or coloured', () => {
    const r = rules()
    expect(r.some((x) => parts(x.sel).some((p) => /\.rmkcell/.test(p) && marks(p) && /\.stchip/.test(p)) && /border-color\s*:\s*var\(--alc\)/.test(x.body)), 'the chips\' edge in the colour').toBe(true)
    expect(r.some((x) => parts(x.sel).some((p) => /\.rmkcell/.test(p) && /\[data-aln\]/.test(p) && /\.stchip/.test(p)) && /border-style\s*:\s*dotted/.test(x.body)), 'dotted while waiting').toBe(true)
  })
})
