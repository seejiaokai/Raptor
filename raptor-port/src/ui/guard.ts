/* ONE ANSWER TO "WHAT IS OPEN" — the guard rail's table (the guard rail's plan,
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §3.1, §3.2; his D2403, D2595–D2597, D2627, D2654).

   A pick of another squadron, the switch to or from the member view, a bell line or button that changes either and an
   Undo or Redo moving the squadron go through whatever is open: what is open closes, half-typed work is dropped, with
   no note (his D2825, which set aside the refusals of D2403; the step KR plan,
   docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md); only a change "Not saved" stops them, until Retry
   (D2594). This file answers what is open — one function over one table — closes it at a door (closeOpen, below), and
   answers the doors' one ask, the change not saved, through the seam, state/guard.ts, which this file installs itself
   into as it loads.

   NOT A REGISTRY each window joins and leaves: that would be a second copy of "is it open" beside what the window is
   drawn from, kept true only by a call at every way out — and four frames here do not unmount when they close (the
   veiled dialogs are `hidden`, ALL AVAIL and Changes keep a placeholder, a sign-out clears flags with no component
   told). One missed leave and the guard counts a window that is not there (when doors refused, a refusal with nothing
   open, no way out but a reload). So each row's open() is the
   very predicate its window is drawn from: a function of ui/windrawn.ts that the component itself calls, the order of
   movable windows that are up (ui/winorder.ts winUp), the saver's own state, the Leave War's own count of its sheets.
   Its own fault is the mirror one — a window nobody adds — which the roll-call tests catch by reading the source
   (ui/msq-guard-rollcall.test.ts, R1, R2, R8).

   K1a, the first of three passes of part A: the table for every window whose state is a module's own. K1b, the
   second: the windows and typed work whose state is a component's own — Admin's six rows and forms, the Inputs list's
   OIL question, a holiday sheet read in, Quals' "Add qualification" (each a `useGuardWork` report); the Calendar family
   in his E1 shape (D2654: the Calendar and an unchanged settings window close at the press; a half-done form refused
   then — since D2825 it closes too, the form dropped); the two edit modes' end() (D2627 A4, §18.1); the Leave War's two
   show-only sheets (D2740). K1c, the third: the Tracker's windows, read on its bridge (tracker/role.js) from its own
   table, tracker/app/core.js TRK_WINDOWS. K3: what a refusal says — the words, guardWords, below — read by
   ui/guardnote.ts, which raises it by the control pressed (loaded by the shell, never from here); since KR-5 the one
   refusal left is the change not saved, its one lead the Retry note's. Plain modules only — no component is imported,
   so the test world and the test set-ups can load it. */
import { useEffect, useLayoutEffect, useRef } from 'react'
// eslint-disable-next-line react-doctor/no-flush-sync -- a Leave War sheet a door closes must be off the page, its unmount savers run into its own squadron's war, before the next sheet is closed and the war swaps (the plan's §5 6c): committed at once on purpose, and no View Transition runs over a sheet closing
import { flushSync } from 'react-dom'
import { setGuardAsk, setGuardClose, setGuardCloseOpen, setDiscardAsk, setWarSwitchClose, whileClosingForDoor, warSheetOpen, warShowOpen, closeWarShown, closeWarAll, warSheetCounts, warSheetKeyOf, warSheetGoesAt, warSheetLostAtRestore, type GuardOpts, type GuardRefusal, type FormCount, type DiscardWhich, type DiscardStep, type StepChange } from '../state/guard'
import { localOf } from '../storage/unitid'
import { PEOPLE } from '../engine/people'
import { ACCESS_REQS, REQ_PFX } from '../state/accounts'
import { UNIT_PFX, PLACE_PFX } from '../state/units-model'
import { placeById } from '../state/units'
import { askDiscard, type DiscardForm } from './discard'
import { DISCARD_NAMES, sheetFormName, type NameDetail } from './discard-names'
import { lastPressedOrOpener } from './lastpress'
import { CURPAGE, SBDAY, OILDAY, ARM, RESTARM, UNPUBARM, SECDEFOFFER, OILBAR, setOilWait } from '../state/view'
import { LGEDIT, setLgEdit } from '../state/auth'
import { pageOffered } from '../state/perms'
import { saveRefused } from '../storage/savewait'
import { closeDayPanel } from '../leavewar/ui/daypanelopen'
import { winUp, winAbove } from './winorder'
import { phoneLayout } from './floatwin'
import { unitById } from '../state/units'
import { availDrawn, chgDrawn, inputDlgDrawn, insightsDrawn, dutyTplDrawn, waveTplDrawn, dayTplDrawn, draftsDrawn, cxDrawn, sortAllDrawn, medMoveDrawn, oilWaitDrawn } from './windrawn'
import { closeAvailWin } from './availopen'
import { closeChanges } from './changesopen'
import { setInsights, setDaysWin, setInpSet, setSansSet, setInpEdit, setOilList, setTplEdit, setWaveEdit, setDayTplEdit, setDraftsEdit, setMedMove, AIRKEY, DAYPOP, WEEKCAL, DOCVIEW, BELLLIST, DRAWER } from './pops'
import { setCxt, cancelSortAll } from './board'
import { notify } from '../state/store'
import { trackerCover } from '../state/typing-hold'
import { trackerWindowsOpen, trackerAsking, trackerCloseShown, trackerCloseOpen, trackerFormCount, trackerFormWindow } from '../tracker/role.js'

/* what a row is: a window that refuses, a row being edited (Admin's — K1b), a change not saved, a window that only
   shows things and closes by itself, or 'no' — a list, a menu, a mode, a window that already closes at the press, in
   the table so the list is whole and a reader can see it was considered */
export type GuardCounts = 'window' | 'row' | 'unsaved' | 'closes' | 'no'

/* THE MOVABLE WINDOWS (§3.2 (a) — ui/FloatWindow.tsx FloatWin): id → the page it is drawn on ('any' for one mounted at
   the app's top level, ui/App.tsx, standing over whatever page is shown). One row each, never one for the frame: a
   door's skip, a row's where and the note's where are all about one window. ALL AVAIL and Changes are in the order of
   windows up too, but not here — their rows are their own (b), from their own predicates. */
export const FLOAT_WHERE = {
  inputedit: 'inputs',   // the Input window on the Inputs page (ui/InputWindow.tsx)
  inputsday: 'inputs',   // a day opened on the Inputs calendar (ui/InputsCal.tsx)
  sansday: 'inputs',     // a SANS day (ui/SansDay.tsx, opened from ui/SansCal.tsx)
  inputsset: 'any',      // Inputs calendar settings (ui/InputsSettings.tsx) — from the gear or Logic's row
  sansset: 'any',        // SANS calendar settings (ui/SansSettings.tsx) — the same
  days: 'any',           // the Calendar (ui/DaysWindow.tsx)
  everywd: 'any',        // "Every Monday" (ui/EveryWeekday.tsx), opened from the Calendar
  holiday: 'any',        // Add / Change a holiday (ui/HolidaysPanel.tsx), opened from the Calendar
  oilday: 'any',         // the OIL list (ui/OilDayList.tsx)
  lwday: 'leavewar',     // the Leave War's day panel (leavewar/ui/DayPanel.tsx) — its page stays mounted out of sight
} as const
export type FloatId = keyof typeof FLOAT_WHERE

export type GuardRowId =
  | FloatId
  | 'avail' | 'chg'
  | 'inputdlg' | 'insights' | 'dutytpl' | 'wavetpl' | 'daytpl' | 'drafts' | 'cxdlg' | 'sortall'
  | 'airpop' | 'daypop' | 'weekcal' | 'docview'
  | 'medmove' | 'oilwait'
  | 'lwsheet' | 'lwshow'
  | 'trk' | 'trkask' | 'trkinfo' | 'trkpop' | 'trkdown' | 'trkfail'
  | 'oilrevise' | 'holimport' | 'qualsnew'
  | 'userrow' | 'archrow' | 'giveaccess' | 'addperson' | 'newsqn' | 'sqnmove' | 'placeedit' | 'dispslide'
  | 'belllist' | 'sqnlist' | 'drawer' | 'insmenu' | 'boardmenus' | 'datecal' | 'medcal' | 'icpick'
  | 'board' | 'oilearn' | 'arm' | 'restarm' | 'unpubarm' | 'lgedit' | 'qedit' | 'secdef' | 'oilbar' | 'welcome'
  | 'unsaved'
  | 'daynote' | 'helpbug' | 'calnote' | 'balfig' | 'logicsearch' | 'qualsfilter'
  | 'defwin' | 'clearold' | 'clearlog'

export type GuardRow = {
  id: GuardRowId
  /* what a person calls it — for the tests and the reports; no note names a row since KR-5 (only the Retry note is
     left), and none ever read this */
  name: string
  /* the file that draws it (the roll-call reads it: a windrawn predicate must be imported and called there) */
  frame: string
  /* the page it is drawn on, 'any' for one drawn over every page (§3.3) */
  where: string
  /* is it open — the very predicate its window is drawn from */
  open: () => boolean
  /* the selector of the window's own box — read by the tests (A10, the browser tests), and since G1-2 by "Keep editing" to
     give the caret back and bring the form into view (formEl, below); production never decides by the page's nodes
     whether anything is open or asks */
  sel: string
  counts: GuardCounts
  /* the module flags it reads (ui/pops.ts, state/view.ts, state/auth.ts) — R1's roll-call of flags */
  flags?: string[]
  /* its own way of closing it, as he can press it today. A 'closes' row's is what closeShown() runs; since step KR (his
     D2825 — the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §3's table, column "Its close") a
     'window' or a 'row' row carries one too: a door that goes through closes what is open, each by its own close, never a
     new discard path. Every door's closing step calls them (closeOpen, below — KR-2, every door since KR-4); the
     roll-call's R10 fails a row without one */
  close?: () => void
  /* the close is its component's, handed over while it is open (useGuardOpen, below) — the roll-call reads that its frame
     makes that very call (R1) */
  handed?: true
  /* a 'no' row only: why it does not count */
  why?: string
  /* a row its component reports (useGuardWork(id, on) — typed work no module flag holds): open() is workOn(id), and the
     roll-call reads that its frame makes that very call (R1) */
  report?: true
  /* E1's shape (his D2654, §3.1): the window counts only while dirty() — something in it differs from how it opened, or
     a form in it is half done (it refused then, until D2825; a door now closes it either way, closeOpen). A 'closes' row
     with `dirty` is closed by closeShown() while it is not; a 'window' row with `dirty` (a form of the Calendar) counts
     nothing while it is not, and goes with the window that opened it */
  dirty?: () => boolean
  /* a 'closes' row only: while holds() a form of it holds something not saved, so closeShown() leaves it open — that form
     counts by its own row, first in the order (the Calendar: its two forms and a holiday sheet read in); a door's
     closeOpen closes it all the same (D2825) */
  holds?: () => boolean
  /* a 'no' row only — a mode (§18.1): how closeShown() ends it at a door's last step, a refusal ending nothing */
  end?: () => void
  /* G1-1's two columns (the KR plan §16.3): COUNTED — a form under his Q-A answer (D3613: every window or row with boxes he
     fills, the question sheets, the OIL list's picks and Sort all apart), `at` the boxes that ask (2; the Input window 1 —
     D3413, 141 A); `page` — LOST AT A PAGE CHANGE (G1-3): drawn inside the page being left (Inputs, Quals, Logic, Help and
     Admin mount only while shown — ui/Shell.tsx) or closed by state/view.ts setPage (both settings windows). A row
     without `form` is no form: nothing it holds is counted (the plan §3's "Lost" column, Q-G) */
  form?: { at: 1 | 2; page: boolean }
  /* a form row whose counts are not its component's report (useGuardCount): the Leave War's sheets and the Tracker's */
  formCounts?: () => FormCount[]
}

/* THE TRACKER'S WINDOWS, READ ON ITS BRIDGE (§3.1 "The Tracker's windows", §3.2 (g) — K1c): the Tracker is a third app
   with its own store that this file may not import (tracker/role.js's head), so tracker/app/core.js hands over what is open
   from its read-only table TRK_WINDOWS. `trk` — a window of it that refuses is open, the page's own cover not up
   (state/typing-hold.ts trackerCover: in the member view, while it holds his unsaved chart edits, nothing of the Tracker
   is shown or can be reached), its question box left out while that box is the unsaved-edits question, which is
   `trkask`'s: drawn over whatever page he is on (TrackerPage.tsx TrkAskOnly), so neither the page nor the cover gates it.
   Each window that only shows things is a row of its own, closed by the bridge's one closer by its id, so R8's list names
   each with his ruling. Exported for the roll-call (R1: a row's open() reads the Tracker's bridge). */
export const trackerWindowUp = (): boolean =>
  !trackerCover() && trackerWindowsOpen().some(w => w.counts === 'window' && !(w.id === 'dlg' && trackerAsking()))
const trkShows = (id: string) => (): boolean => trackerWindowsOpen().some(w => w.id === id)
export const TRACKER_SHOWS = { bubble: trkShows('bubble'), pop: trkShows('pop'), downLog: trkShows('downLog'), failLog: trkShows('failLog') } as const
const trkClose = (id: keyof typeof TRACKER_SHOWS) => (): void => { trackerCloseShown(id) }
/* (G1-1: the Tracker's form counts, handed across its bridge — one a form open: "Edit details", the event editor, the
   flex settings; the war's, one a sheet) */
const trackerCounts = (): FormCount[] => trackerFormCount() as FormCount[]
const warCounts = (): FormCount[] => warSheetCounts()

/* THE CLOSERS A COMPONENT HANDS OVER, for a window whose state is its own (useGuardCloses and useGuardOpen, below) */
const CLOSERS = new Map<GuardRowId, () => void>()
/* EACH ROW'S CLOSE (step KR — the plan §3's table): the very way out he can press today, so a closer writes nothing its own
   close does not write. A module's window: its own setter, then the paint (each one's ✕ or Cancel does exactly this —
   the Input window's Cancel, never ✕'s "Close it and lose them?"; the OIL list's ✕, never "Later", which holds a sign-off;
   the OIL question's silent drop, never leaveOilWait(), which raises a bar). A component's: the close it hands over while
   it is open; where its state lives in a module too (Plans), the module's own setter when no component is mounted. */
const shut = (f: () => void) => (): void => { f(); notify() }
const handedClose = (id: GuardRowId, otherwise?: () => void) => (): void => { const f = CLOSERS.get(id); if (f) f(); else otherwise?.() }
/* the Input window, both its shapes: its Cancel (ui/InputWindow.tsx `close` — the question sheets over it go with it) */
const closeInputWindow = shut(() => setInpEdit(null))
/* THE CALENDAR'S ✕ (ui/DaysWindow.tsx `close`), for itself and the three forms drawn inside it — Every Monday, a holiday,
   a holiday sheet read in — which unmount with it. A holiday kept waiting for a leave period ("It is kept only while
   this window stays open, and saved by itself as soon as a leave period covers it" — his D2900) is held only by its open
   form, so it is dropped, as the Calendar's own ✕ drops it today (his D2837). A day class pressed was stored at the press */
const closeCalendar = shut(() => setDaysWin(null))

const FLOAT_ROW: Record<FloatId, Omit<GuardRow, 'id' | 'where' | 'open'>> = {
  inputedit: { name: 'the Input window', frame: 'ui/InputWindow.tsx', sel: '[data-testid="win-inputedit"]', counts: 'window', flags: ['INPEDIT'], close: closeInputWindow, form: { at: 1, page: false } },
  /* a day opened on the Inputs calendar stays a plain 'window' row (§3.2 (a)): it is not of the Calendar family E1 shaped */
  inputsday: { name: 'a day on the Inputs calendar', frame: 'ui/InputsCal.tsx', sel: '[data-testid="win-inputsday"]', counts: 'window', close: handedClose('inputsday'), handed: true },
  sansday: { name: 'a SANS day', frame: 'ui/SansDay.tsx', sel: '[data-testid="win-sansday"]', counts: 'closes', close: () => CLOSERS.get('sansday')?.() },
  /* THE CALENDAR FAMILY IN HIS E1 SHAPE (D2654 — "the Calendar closes at a pick unless a form of it is half done, an
     unchanged settings window beside it closing too"; §3.2 (a)). The two settings windows close by their own setters while
     nothing in them differs from how they opened (their component's report, `dirty`), and count once something does; the
     Calendar closes by its own setter while none of its forms and no sheet read in holds something not saved (`holds`) —
     each of those counts by its own row, ahead of it (GUARD_ORDER); Every Monday and a holiday count once something in
     them is pressed or typed, and otherwise go with the Calendar. Counting refused a door until his D2825 (E1's refusal
     set aside); a door's closeOpen now closes them all, what was typed dropped — until G1 asks first (D3349) */
  inputsset: { name: 'Inputs calendar settings', frame: 'ui/InputsSettings.tsx', sel: '[data-testid="win-inputsset"]', counts: 'closes', flags: ['INPSET'], dirty: () => workOn('inputsset'), close: () => { setInpSet(false); notify() }, form: { at: 2, page: true } },
  sansset: { name: 'SANS calendar settings', frame: 'ui/SansSettings.tsx', sel: '[data-testid="win-sansset"]', counts: 'closes', flags: ['SANSSET'], dirty: () => workOn('sansset'), close: () => { setSansSet(false); notify() }, form: { at: 2, page: true } },
  days: { name: 'the Calendar', frame: 'ui/DaysWindow.tsx', sel: '[data-testid="win-days"]', counts: 'closes', flags: ['DAYSWIN'], holds: () => workOn('holiday') || workOn('everywd') || workOn('holimport'), close: () => { setDaysWin(null); notify() } },
  everywd: { name: 'Every Monday', frame: 'ui/EveryWeekday.tsx', sel: '[data-testid="win-every"]', counts: 'window', dirty: () => workOn('everywd'), close: closeCalendar, form: { at: 2, page: false } },
  holiday: { name: 'a holiday', frame: 'ui/HolidaysPanel.tsx', sel: '[data-testid="win-holiday"]', counts: 'window', dirty: () => workOn('holiday'), close: closeCalendar, form: { at: 2, page: false } },
  oilday: { name: 'the OIL list', frame: 'ui/OilDayList.tsx', sel: '[data-testid="win-oilday"]', counts: 'window', flags: ['OILLIST'], close: shut(() => setOilList(null)) },
  lwday: { name: 'the Leave War\'s day panel', frame: 'leavewar/ui/DayPanel.tsx', sel: '[data-testid="win-lwday"]', counts: 'closes', close: closeDayPanel },
}
const floatRows: GuardRow[] = (Object.keys(FLOAT_WHERE) as FloatId[]).map(id => ({ id, where: FLOAT_WHERE[id], open: () => winUp(id), ...FLOAT_ROW[id] }))

/* a 'no' row: it never counts, whatever its open() says — kept so the list is whole (§3.2 (d), (i), (k)) */
const no = (id: GuardRowId, name: string, frame: string, why: string, open: () => boolean = () => false, flags?: string[]): GuardRow =>
  ({ id, name, frame, where: 'any', open, sel: '', counts: 'no', why, ...(flags ? { flags } : {}) })
const H13 = 'H13 — typing in no window: group B, after Build 1 (D2636)'

export const GUARD_ROWS: readonly GuardRow[] = [
  ...floatRows,
  /* (b) the two older movable windows: each closes by itself (D2596), as a pick and the view switch close it today */
  { id: 'avail', name: 'ALL AVAIL', frame: 'ui/AvailWindow.tsx', where: 'any', open: availDrawn, sel: '.availwin', counts: 'closes', flags: ['AVAILWIN'], close: closeAvailWin },
  { id: 'chg', name: 'Changes', frame: 'ui/ChangesWindow.tsx', where: 'any', open: chgDrawn, sel: '.chgwin', counts: 'closes', flags: ['CHGWIN'], close: closeChanges },
  /* (c) the schedule's veiled dialogs — shaded, so only a door reached by the keys meets them */
  { id: 'inputdlg', name: 'the Input window', frame: 'ui/InputWindow.tsx', where: 'any', open: inputDlgDrawn, sel: '#inpEditPop', counts: 'window', flags: ['INPEDIT'], close: closeInputWindow, form: { at: 1, page: false } },
  { id: 'insights', name: 'Insights', frame: 'ui/Modals.tsx', where: 'any', open: insightsDrawn, sel: '#insightModal', counts: 'closes', flags: ['INSIGHTS'], close: () => { setInsights(false); notify() } },
  { id: 'dutytpl', name: 'Duty templates', frame: 'ui/DutyTplModal.tsx', where: 'any', open: dutyTplDrawn, sel: '#tplModal', counts: 'window', flags: ['TPLEDIT'], close: shut(() => setTplEdit(false)) },
  { id: 'wavetpl', name: 'Flying waves', frame: 'ui/WaveTplModal.tsx', where: 'any', open: waveTplDrawn, sel: '#waveTplModal', counts: 'window', flags: ['WAVEEDIT'], close: shut(() => setWaveEdit(false)) },
  { id: 'daytpl', name: 'Day templates', frame: 'ui/DayTplModal.tsx', where: 'any', open: dayTplDrawn, sel: '#daytplModal', counts: 'window', flags: ['DAYTPLEDIT'], close: shut(() => setDayTplEdit(false)) },
  { id: 'drafts', name: 'Plans', frame: 'ui/DraftsModal.tsx', where: 'editsched', open: draftsDrawn, sel: '#draftsModal', counts: 'window', flags: ['DRAFTSEDIT'], close: handedClose('drafts', shut(() => setDraftsEdit(null))), handed: true },
  /* the board's two: told on his page's A3, with either up "there is nothing to press and nothing to decide" */
  { id: 'cxdlg', name: 'the cancel reason', frame: 'ui/SchedBoard.tsx', where: 'any', open: cxDrawn, sel: '#cxPop', counts: 'window', close: shut(() => setCxt(null)) },
  { id: 'sortall', name: 'Sort all', frame: 'ui/SchedBoard.tsx', where: 'any', open: sortAllDrawn, sel: '#sortAllPop', counts: 'window', close: cancelSortAll },
  /* (d) the four that leave the bar free: any press on the bar but Undo and Redo closes them first (ui/barfree.ts), so
     by the time a door's own handler runs they are shut (D2627 A1) */
  no('airpop', 'Traffic', 'ui/Modals.tsx', 'closes itself at the press on the bar, as today (D2627 A1; ui/barfree.ts)', () => AIRKEY != null, ['AIRKEY']),
  no('daypop', 'Day details', 'ui/Modals.tsx', 'closes itself at the press on the bar, as today (D2627 A1; ui/barfree.ts)', () => DAYPOP != null, ['DAYPOP']),
  no('weekcal', 'Jump to a date', 'ui/WeekCal.tsx', 'closes itself at the press on the bar, as today (D2627 A1; ui/barfree.ts)', () => !!WEEKCAL, ['WEEKCAL']),
  no('docview', 'the document viewer', 'ui/DocViewer.tsx', 'closes itself at the press on the bar, as today (D2627 A1; ui/barfree.ts)', () => !!DOCVIEW, ['DOCVIEW']),
  /* (e) the question sheets that are windows of their own (the others stand over a window already counted) */
  { id: 'medmove', name: 'the medical question', frame: 'ui/MedMoveConfirm.tsx', where: 'any', open: medMoveDrawn, sel: '[data-testid="medclash"], .upconf-pop', counts: 'window', flags: ['MEDMOVE'], close: shut(() => setMedMove(null)) },
  { id: 'oilwait', name: 'the OIL question', frame: 'ui/OilWaitSheet.tsx', where: 'any', open: oilWaitDrawn, sel: '[data-testid="oilconf"]', counts: 'window', flags: ['OILWAIT'], close: shut(() => setOilWait(null)) },
  /* the OIL question raised from a row of the Inputs list — the page's own state (`oilConf`), no Input window under it */
  { id: 'oilrevise', name: 'the OIL question', frame: 'ui/InputsPage.tsx', where: 'inputs', open: () => workOn('oilrevise'), sel: '[data-testid="oilconf"]', counts: 'window', report: true, close: handedClose('oilrevise'), handed: true },
  /* typed work no frame holds (§3.1): a holiday sheet read in and not yet added (the Holidays list's own state, inside
     the Calendar — counted on his E1 answer, a form of the Calendar half done); words in Quals' "Add qualification",
     counted only while the box is drawn — edit mode on — and holds words (D2729 Q2) */
  { id: 'holimport', name: 'a holiday sheet read in', frame: 'ui/HolidaysPanel.tsx', where: 'any', open: () => workOn('holimport'), sel: '[data-testid="hol-preview"]', counts: 'window', report: true, close: closeCalendar, form: { at: 2, page: false } },
  { id: 'qualsnew', name: 'the new qualification', frame: 'ui/QualsPage.tsx', where: 'quals', open: () => workOn('qualsnew'), sel: '#qNewQual', counts: 'row', report: true, close: handedClose('qualsnew'), handed: true, form: { at: 2, page: true } },
  /* (h) Admin's rows and forms — a component's own state, each its own report, counted once anything differs from how it
     opened (D2595, D2598; a squadron's move and a place being edited by the same rule — §3.2 (h)). The Admin page hides
     the section not shown, so a row counts while another section shows (D2627 A6), and unmounts when its tab is left.
     Admin → Users' four (step KR-1b — the plan §3's table, §10): each close is the page's own silent close, handed over
     while the row or form is open, changed or not — closeRow() for a man's row and an archived man's, Give access's
     closeGive(), the add form's shutAdd — each called with no argument: it lets go, says nothing, writes nothing (205's
     answer, 27 Nov) */
  { id: 'userrow', name: 'the open row', frame: 'ui/UsersPanel.tsx', where: 'admin', open: () => workOn('userrow'), sel: '[data-editing]', counts: 'row', report: true, close: handedClose('userrow'), handed: true, form: { at: 2, page: true } },
  { id: 'archrow', name: 'the open row', frame: 'ui/UsersPanel.tsx', where: 'admin', open: () => workOn('archrow'), sel: '[data-restoring]', counts: 'row', report: true, close: handedClose('archrow'), handed: true, form: { at: 2, page: true } },
  { id: 'giveaccess', name: 'Give access', frame: 'ui/UsersPanel.tsx', where: 'admin', open: () => workOn('giveaccess'), sel: '[data-approving]', counts: 'row', report: true, close: handedClose('giveaccess'), handed: true, form: { at: 2, page: true } },
  /* "Add a person" (K2b — §18.3, D2598): the form under the page's top row, counted while it is open and anything in it
     differs from how a fresh form opens; Cancel and Escape empty it as they fold it, so a fold never hides typing */
  { id: 'addperson', name: 'Add a person', frame: 'ui/UsersPanel.tsx', where: 'admin', open: () => workOn('addperson'), sel: '#accAddBlock', counts: 'row', report: true, close: handedClose('addperson'), handed: true, form: { at: 2, page: true } },
  { id: 'newsqn', name: 'the new squadron', frame: 'ui/SquadronsPanel.tsx', where: 'admin', open: () => workOn('newsqn'), sel: '[data-new-sqn]', counts: 'row', report: true, close: handedClose('newsqn'), handed: true, form: { at: 2, page: true } },
  { id: 'sqnmove', name: 'the open row', frame: 'ui/SquadronsPanel.tsx', where: 'admin', open: () => workOn('sqnmove'), sel: '[data-moving]', counts: 'row', report: true, close: handedClose('sqnmove'), handed: true, form: { at: 2, page: true } },
  { id: 'placeedit', name: 'the open row', frame: 'ui/SquadronsPanel.tsx', where: 'admin', open: () => workOn('placeedit'), sel: '[data-placing]', counts: 'row', report: true, close: handedClose('placeedit'), handed: true, form: { at: 2, page: true } },
  /* Admin → Display's open squadron (the bell section — his D3360, card 124 A; D3363, card 125 A): a colour slid and not
     saved never stops a door and is never asked about — the pick, the view switch, a bell line, an Undo and a Redo go
     through, the slide dropped with no note, the squadron keeping the colour last saved. So no `form` (nothing it holds is
     counted, no "Discard what you typed?" — D3349 set aside for this slide, D3360) and no door of its own in
     state/guard.ts: a door's closing (closeOpen) closes it by the page's own silent close, handed over while a squadron is
     open — the very close Escape and the row's own press make (D3400). Counted while a slide is not saved. Two of the five
     doors can go through without a closing — an Undo or Redo that leaves the squadron in view, and a bell line of the
     squadron in view — and close it themselves once through, by closeNamedForm (ui/topstate.ts dropSlide) */
  { id: 'dispslide', name: 'the open squadron', frame: 'ui/DisplayPanel.tsx', where: 'admin', open: () => workOn('dispslide'), sel: '[data-testid="display-page"] .dsp-row.open', counts: 'row', report: true, close: handedClose('dispslide'), handed: true },
  /* The Inputs page's "Default window" and Admin → Data's two clear forms are forms (his D3446, 8 Dec 26 — card 156 part 2:
     "the Inputs page's 'Default window' counts as a form (Weeks ahead and 'run to that week's Sunday'), and Admin → Data's
     two clear forms count ('Old clutter' and 'Edit history': the Period and its dates; a date alone is one box)"; pictures 07
     and 08 of round four). "Add a person"'s shape (the fix round's item 9, chat 325 — the coordinator's call, over G1-6d's
     stop): two boxes, counted by their page (ui/InputsPage.tsx, ui/AdminPage.tsx useGuardOpen), each closed by the close its
     page hands over, so every door asks first at two — a page change, a pick, the view switch, a bell line, Logout (his
     D3349) — and its closing closes it. In Help's shape (a 'no' row) no squadron door closed them: the editor kept 142's draft
     over 149's own setting and its Save wrote it into 149; a clear form, rebuilt for each squadron, went with nothing said.
     `sel` its own box, for Keep editing: the Inputs page's dates button and its pop-up together (the pop-up closes at a
     press outside, the draft kept — the page opens it again while the card names it), each clear form's own block */
  { id: 'defwin', name: 'the Inputs page\'s "Default window"', frame: 'ui/InputsPage.tsx', where: 'inputs', open: () => workOn('defwin'), sel: '#inRangeWrap', counts: 'row', report: true, close: handedClose('defwin'), handed: true, form: { at: 2, page: true } },
  { id: 'clearold', name: 'Admin → Data\'s "Old clutter"', frame: 'ui/AdminPage.tsx', where: 'admin', open: () => workOn('clearold'), sel: '#admWipeForm', counts: 'row', report: true, close: handedClose('clearold'), handed: true, form: { at: 2, page: true } },
  { id: 'clearlog', name: 'Admin → Data\'s "Edit history"', frame: 'ui/AdminPage.tsx', where: 'admin', open: () => workOn('clearlog'), sel: '#admLogForm', counts: 'row', report: true, close: handedClose('clearlog'), handed: true, form: { at: 2, page: true } },
  /* (f) the Leave War: its one list of open sheets, read two ways (his D2740). Two sheets only show things and close by
     themselves — a leave filed on the Inputs page (the sheet that also reads "OIL the app credited") and an OIL award —
     each opened with the `showOnly` mark; every other sheet ("Open for bidding", a person's window and "OIL TRACKER"
     among them) refuses, as before */
  { id: 'lwsheet', name: 'a Leave War window', frame: 'leavewar/ui/Sheet.tsx', where: 'leavewar', open: warSheetOpen, sel: '.bidsheet', counts: 'window', close: () => { closeWarAll(flushSync) }, form: { at: 2, page: false }, formCounts: warCounts },
  { id: 'lwshow', name: 'a Leave War window', frame: 'leavewar/ui/Sheet.tsx', where: 'leavewar', open: warShowOpen, sel: '.bidsheet', counts: 'closes', close: closeWarShown },
  /* (g) the Tracker (K1c): its windows that refuse, its unsaved-edits question, and the four that only show things — an
     event's details, the ⓘ bubble (D2597); the marking window (D2654 E2); Down days and Failures, in sight or behind the
     phone's Flow chart tab (D2654 E4). Its modes (Edit chart layout, Details mode, the tools set) are 'no' in its own
     table, never counted here */
  { id: 'trk', name: 'a Tracker window', frame: 'tracker/App.jsx', where: 'tracker', open: trackerWindowUp, sel: '#page-tracker .modal, #trkFlexWin, #showAllPanel, #lullCal, #lullCopy', counts: 'window', close: () => { trackerCloseOpen() }, form: { at: 2, page: false }, formCounts: trackerCounts },
  { id: 'trkask', name: 'the Tracker\'s question', frame: 'tracker/TrackerPage.tsx', where: 'any', open: trackerAsking, sel: '#dlgModal', counts: 'window' },
  { id: 'trkinfo', name: 'an event\'s details', frame: 'tracker/app/core.js', where: 'tracker', open: TRACKER_SHOWS.bubble, sel: '#detailBubble[style*="display: block"]', counts: 'closes', close: trkClose('bubble') },
  { id: 'trkpop', name: 'the marking window', frame: 'tracker/components/Pop.jsx', where: 'tracker', open: TRACKER_SHOWS.pop, sel: '#pop', counts: 'closes', close: trkClose('pop') },
  { id: 'trkdown', name: 'Down days', frame: 'tracker/components/SidePanel.jsx', where: 'tracker', open: TRACKER_SHOWS.downLog, sel: '#downLog', counts: 'closes', close: trkClose('downLog') },
  { id: 'trkfail', name: 'Failures', frame: 'tracker/components/SidePanel.jsx', where: 'tracker', open: TRACKER_SHOWS.failLog, sel: '#failLog', counts: 'closes', close: trkClose('failLog') },
  /* (i) lists, menus and modes */
  no('belllist', 'the bell\'s list', 'ui/topbits.tsx', 'a list — a press outside closes it', () => BELLLIST, ['BELLLIST']),
  no('sqnlist', 'the Schedules list', 'ui/SquadronMenu.tsx', 'a list — the component\'s own state; the pick is pressed in it'),
  no('drawer', 'the ☰ menu', 'ui/Drawer.tsx', 'a menu — the squadron list inside it is a door', () => DRAWER, ['DRAWER']),
  no('insmenu', 'the Schedule Insights menu', 'ui/Shell.tsx', 'a menu — a press outside closes it'),
  no('boardmenus', 'the board\'s small menus', 'ui/board.ts', 'menus (.wavemenu, .stmenu, #sbMoreMenu) — a press outside closes them'),
  no('datecal', 'a date box\'s calendar', 'ui/DateBox.tsx', 'a picker — a press outside closes it'),
  no('medcal', 'the Medical page\'s "as of" calendar', 'ui/MedicalView.tsx', 'a picker — a press outside closes it'),
  no('icpick', 'the Add-people picker', 'ui/InputsCal.tsx', 'a picker inside the Inputs calendar\'s day, counted with that day'),
  no('board', 'the Scheduler Board', 'ui/SchedBoard.tsx', 'not a window (D2627 A3): its own bell and ✓ Done are its doors', () => SBDAY != null, ['SBDAY']),
  no('oilearn', 'OIL Earn', 'ui/SchedBoard.tsx', 'a mode — it lives only on the board', () => OILDAY != null, ['OILDAY']),
  no('arm', 'an armed slot', 'ui/board.ts', 'a mode — a pick drops it, as today', () => ARM != null, ['ARM']),
  no('restarm', 'an armed "Discard N edits & load"', 'ui/board.ts', 'a two-tap control, armed — no window', () => RESTARM != null, ['RESTARM']),
  no('unpubarm', 'an armed Withdraw', 'ui/board.ts', 'a two-tap control, armed — no window', () => UNPUBARM != null, ['UNPUBARM']),
  /* THE TWO EDIT MODES END AT A DOOR'S LAST STEP (D2627 A4 — §18.1): 'no' rows, since every change in either is saved as
     it is made, each carrying the end() closeShown() runs. Logic's is handed over by its page — a value typed and still
     waiting a beat (LogicPage.tsx flushRuleApply) written first, to the squadron it was typed for, then the mode off —
     and, with the page not mounted (LGEDIT outlives it), the mode simply off: nothing can be waiting then. Quals' is the
     page's own state, handed over while the mode is on; it never clears the "Add qualification" words, whose own row
     (`qualsnew`) refuses the press while they stand. Neither says Done's own toast. */
  { ...no('lgedit', 'Logic\'s edit mode', 'ui/LogicPage.tsx', 'a mode — every change in it is saved as made; a door ends it (D2627 A4)', () => !!LGEDIT, ['LGEDIT']), end: () => { const f = CLOSERS.get('lgedit'); if (f) f(); else { setLgEdit(false); notify() } } },
  { ...no('qedit', 'Edit quals', 'ui/QualsPage.tsx', 'a mode, the page\'s own state — every change saved as made; a door ends it (D2627 A4)', () => CLOSERS.has('qedit')), end: () => CLOSERS.get('qedit')?.() },
  no('secdef', 'the "Set as default?" bar', 'ui/SecDefaultSnackbar.tsx', 'a bar shown for a while — no window', () => SECDEFOFFER != null, ['SECDEFOFFER']),
  no('oilbar', 'the "Not swapped" bar', 'ui/OilWaitSheet.tsx', 'a bar shown for a while — no window', () => !!OILBAR, ['OILBAR']),
  no('welcome', 'the welcome-back card', 'ui/WelcomeBack.tsx', 'a card — it is shown at home only (§18.5)'),
  /* (j) a change not saved: the saver's state 'failed', the band "Not saved" with Retry; it stays 'failed' through a
     Retry in flight. "Not kept" is no row: it never blocks (D2594) */
  { id: 'unsaved', name: 'a change not saved', frame: 'storage/savewait.ts', where: 'any', open: saveRefused, sel: '.savestat.failed', counts: 'unsaved' },
  /* (k) typing in no window — not in Build 1 (H13, group B: D2636) */
  no('daynote', 'a day\'s note', 'ui/board.ts', H13),
  /* HELP'S "REPORT A PROBLEM" IS A FORM (his D3442, 8 Dec 26 — card 154's reading 6: "Help's bug report, what it is about and
     its words, counts, so a page change and Logout ask first"): its Category and its words, two boxes, counted by its page
     (ui/HelpPage.tsx useGuardCount) and lost at a page change and at Logout. Still a 'no' row for the doors: no door's
     closing closes it (closeOpen), nor counts it open at an entry — Help is shown on every squadron (his D2381), so a pick
     or the view switch leaves it shown and loses none of it, and the door's ask leaves it out ('all' — losesOf, below).
     open() — its page is up, so a card naming it stands while it does; its own box for Keep editing's caret, `sel` */
  { ...no('helpbug', 'Help\'s bug report', 'ui/HelpPage.tsx', 'his D3442 (reading 6): counted at a page change and at Logout (`form`). No squadron door closes it: Help is shown on every squadron (his D2381), so a pick or the view switch loses none of it, and his D3349 asks only where a form would be lost', () => formCount('helpbug') != null), sel: '#bugFile', form: { at: 2, page: true } },
  no('calnote', 'a calendar\'s "+ Note"', 'ui/InputsCal.tsx', H13),
  no('balfig', 'a Balances figure box', 'leavewar/ui/BalancesPage.tsx', H13),
  no('logicsearch', 'the Logic search box', 'ui/LogicPage.tsx', H13),
  no('qualsfilter', 'the Quals filter box', 'ui/QualsPage.tsx', H13),
]

/* THE ORDER THE ROWS ARE ASKED IN — the order a door's closeOpen closes them in, and whatIsOpen's first open row. What
   lies on top first (the question sheets; the Calendar's forms, a holiday sheet read in among them, ahead of the Calendar
   and the settings windows — §17 reading 6, his, and D2729 Q4: a half-done holiday was named before changed settings),
   then the windows, then the rows being edited (one reason at a time — window, row, Retry: D2627 A10), then the change
   not saved, which a window open beside it outranks (A4). No note names a row since KR-5 — the order was the note's until
   then; it is kept for G1-1's question, which names the form (KR-5 brief, Part B). */
export const GUARD_ORDER: readonly GuardRowId[] = [
  'trkask',
  'medmove', 'oilwait', 'oilrevise',
  'inputedit', 'inputdlg',
  'holiday', 'everywd', 'holimport', 'days', 'inputsset', 'sansset', 'inputsday', 'oilday',
  'dutytpl', 'wavetpl', 'daytpl', 'drafts', 'cxdlg', 'sortall',
  'lwsheet', 'trk',
  'avail', 'chg', 'insights', 'sansday', 'lwday', 'lwshow', 'trkinfo', 'trkpop', 'trkdown', 'trkfail',
  'userrow', 'archrow', 'giveaccess', 'addperson', 'newsqn', 'sqnmove', 'placeedit', 'dispslide', 'qualsnew',
  'defwin', 'clearold', 'clearlog',
  'airpop', 'daypop', 'weekcal', 'docview',
  'belllist', 'sqnlist', 'drawer', 'insmenu', 'boardmenus', 'datecal', 'medcal', 'icpick',
  'board', 'oilearn', 'arm', 'restarm', 'unpubarm', 'lgedit', 'qedit', 'secdef', 'oilbar', 'welcome',
  'daynote', 'helpbug', 'calnote', 'balfig', 'logicsearch', 'qualsfilter',
  'unsaved',
]
const BY_ID = new Map(GUARD_ROWS.map(r => [r.id, r]))

/* A ROW ON A PAGE OUT OF REACH DOES NOT COUNT (D2627 A7, §3.3): its page out of sight with a tab leading back to it, it
   counts (it refused, the note saying where, until his D2825; a door now closes it with the rest); its page one the
   squadron in view no longer offers, nothing could close it, so it does not count */
export function rowReachable(row: GuardRow): boolean {
  return row.where === 'any' || row.where === CURPAGE || pageOffered(row.where)
}

/** what is still open — the first open row, in GUARD_ORDER, that counts and can be reached; `skip` names the rows a door
 *  leaves out (the window it was pressed in). null: nothing open. It refused a door's press until KR-4 (his D2825); read
 *  now by the test set-ups' entry checker (src/testing/entry-checker.ts) — nothing left open at an entry — and the tests */
export function whatIsOpen(skip: readonly string[] = []): { reason: 'window' | 'row' | 'unsaved'; row: GuardRow } | null {
  for (const id of GUARD_ORDER) {
    if (skip.includes(id)) continue
    const row = BY_ID.get(id)!
    if (!rowRefuses(row)) continue
    if (!row.open() || !rowReachable(row)) continue
    if (row.dirty && !row.dirty()) continue
    return { reason: row.counts === 'row' || row.counts === 'unsaved' ? row.counts : 'window', row }
  }
  return null
}
/** a row that counts as open work: a window, a row being edited, a change not saved — or a window that closes by itself
 *  only while nothing in it is changed (E1's `dirty`). The name is from when each of these refused a press; since his
 *  D2825 only the change not saved does (guardAsk, below) */
export const rowRefuses = (row: GuardRow): boolean =>
  row.counts === 'window' || row.counts === 'row' || row.counts === 'unsaved' || (row.counts === 'closes' && !!row.dirty)

/** closes every 'closes' window that is open, each by its own closer — but one changed (`dirty`) or holding a form half
 *  done (`holds`), which refused instead until his D2825 — and ends the two edit modes (§18.1). The doors called it at
 *  their last step until KR-3/KR-4; they call closeOpen (below) now, which closes those too, and this has no caller in
 *  the app — kept until G1-1 is built (KR-5 Part B; state/guard.ts closeShown says the same) */
export function closeShown(): void {
  for (const id of GUARD_ORDER) {
    const row = BY_ID.get(id)!
    if (row.counts === 'closes' && row.close && row.open() && !row.dirty?.() && !row.holds?.()) row.close()
    else if (row.end && row.open()) row.end()
  }
}

/* EVERYTHING OPEN CLOSED AT A DOOR THAT GOES THROUGH (step KR-2 — his D2825: "what is open closes and anything half-typed
   is dropped, with no note"; D2838: a box with no Save button is saved into its OWN squadron first; the plan
   docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §5 step 6). Called by a door at the same last step where
   closeShown() runs today — once nothing can still stop its change: never at a refusal, a Stay or a change he did not make.
   Inside one call, with closingForDoor() true throughout (so a box that refuses its value drops it silently, and the
   event presets do not hold their sheet open for a sentence no one will read):
   (a) the focused box is left while the squadron still in view is the old one, so a box that saves as it is left saves
       into its own squadron (in Safari a pressed button takes no focus, so the press itself has not left it);
   (b) every open row closed by its own close, in GUARD_ORDER — the question sheets first, the windows under them after —
       the `skip` rows left out; the windows that only show things close too, as closeShown() closes them, and the two edit
       modes end (Logic's writing its waiting value to the squadron it was typed for). Each close is committed at once
       (React's flushSync), so the next row is read as it now is and a window's own unmount (its report, a sheet's saver)
       has run before the next. The change not saved is no row to close (it refuses — the guard's ask, D2594), and the
       Tracker's own question (`trkask`) is settled before this step, never here;
   (c) the Leave War's sheets, one at a time (state/guard.ts closeWarAll): a sheet that does not leave the list stops it —
       a fault, never a wait — and the door must not enter (false);
   (d) committed before the entry: straight after, nothing is open (whatIsOpen() null — or only a skipped row) and the war
       holds nothing (state/typing-hold.ts holdNow() 'none'), so no save, no unmount and no swap lands after the entry. */
const TYPED_BOX = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
function leaveFocusedBox(): void {
  if (typeof document === 'undefined') return
  const el = document.activeElement as HTMLElement | null
  if (el && el !== document.body && typeof el.blur === 'function' && el.matches?.(TYPED_BOX)) el.blur()
}
export function closeOpen(skip: readonly string[] = []): boolean {
  return whileClosingForDoor(() => {
    flushSync(leaveFocusedBox)
    for (const id of GUARD_ORDER) {
      if (skip.includes(id) || id === 'lwsheet') continue
      const row = BY_ID.get(id)!
      if (row.counts === 'no') { if (row.end && row.open()) flushSync(() => row.end!()); continue }
      if (row.counts === 'unsaved' || !row.close) continue
      /* (a close a component hands over is held for as long as its work is open, changed or not — 205's answer: an opened,
         unchanged row closes at a door too — while its open() still counts only what it refused for: useGuardOpen's
         `counts`, until G1-1 is built (KR-5 Part B)) */
      if (row.open() || (row.handed && CLOSERS.has(id))) flushSync(() => row.close!())
    }
    return skip.includes('lwsheet') ? true : closeWarAll(flushSync)
  })
}

/* TYPED WORK THAT LIVES INSIDE A COMPONENT (Admin's rows and forms — no module flag exists; K1b's reports): the id counts
   while `on`, and React's own unmount is the leave, so no way out can miss it.
   …AND WHAT THE NOTE MUST SAY OF IT (K3 — the third argument, `say`): a short value the reporting component hands over with
   its report, kept beside the count and cleared with it. Exactly two components hand one over, each the only place the
   fact lives: the holiday form ('new' | 'changed' | 'noleave' — a new one refused because no leave period covers it and
   kept waiting) and "Every <weekday>" (the window's own title, "Every Tuesday"). Never read from the page's markup. The
   note's words read it until KR-5 took their leads out (only the Retry note is left); the app reads it nowhere now —
   kept for G1-1 (KR-5 brief, Part B). */
const WORK = new Map<GuardRowId, number>()
const SAYS = new Map<GuardRowId, string>()
export const workOn = (id: GuardRowId): boolean => (WORK.get(id) ?? 0) > 0
/** what the component reporting `id` said of it, while it counts — kept for G1-1 (KR-5 brief, Part B) */
export const workSay = (id: GuardRowId): string | undefined => (workOn(id) ? SAYS.get(id) : undefined)
export function useGuardWork(id: GuardRowId, on: boolean, say?: string): void {
  useEffect(() => {
    if (!on) return
    WORK.set(id, (WORK.get(id) ?? 0) + 1)
    if (say !== undefined) SAYS.set(id, say)
    return () => { const n = (WORK.get(id) ?? 1) - 1; if (n > 0) WORK.set(id, n); else { WORK.delete(id); SAYS.delete(id) } }
  }, [id, on, say])
}
/* WHICH ADMIN SECTION IS IN SIGHT (the orchestrator's review of K3): his "save or cancel the open row on Users" (D2627 A6)
   is said while a Users row is open and another section shows; since his D2814 (step K3b) the section is named for
   "Add a person" and Give access on Users, and for "+ New squadron", a squadron's row and a place's row on Squadrons, each
   only while its section is not the one showing. The section is the Admin page's own state, which hands each list only
   `shown` (in sight: chosen, and on a phone drilled in), so the list reports it here, in the family of useGuardWork —
   kept while it is mounted, gone with it. The note's words read it until KR-5 took the leads naming a section out; the
   app reads it nowhere now — kept for G1-1 (KR-5 brief, Part B). */
const SECTIONS = new Map<string, boolean>()
// kept for G1-1 (KR-5 brief, Part B)
export function useGuardSection(id: 'users' | 'squadrons', shown: boolean): void {
  useEffect(() => {
    SECTIONS.set(id, shown)
    return () => { SECTIONS.delete(id) }
  }, [id, shown])
}
/** Admin → Users is mounted and not the section in sight — kept for G1-1 (KR-5 brief, Part B) */
export const usersOutOfSight = (): boolean => SECTIONS.get('users') === false
/** Admin → Squadrons is mounted and not the section in sight (D2814) — kept for G1-1 (KR-5 brief, Part B) */
export const squadronsOutOfSight = (): boolean => SECTIONS.get('squadrons') === false

/* THE CLOSER OF A 'closes' WINDOW WHOSE STATE IS ITS COMPONENT'S OWN (the SANS day — ui/SansCal.tsx's dayIso): handed
   over for exactly as long as the component is mounted with it open; the latest closer is used, so it never closes
   over a render that has passed */
export function useGuardCloses(id: GuardRowId, on: boolean, close: () => void): void {
  const ref = useRef(close)
  useLayoutEffect(() => { ref.current = close })
  useEffect(() => {
    if (!on) return
    const f = () => ref.current()
    CLOSERS.set(id, f)
    return () => { if (CLOSERS.get(id) === f) CLOSERS.delete(id) }
  }, [id, on])
}

/* ONE HOOK FOR WORK A COMPONENT HOLDS (step KR — the plan §7, "One hook, useGuardOpen(id, open, close)"): while `open`, its
   latest close is the row's close (a door closes what is open — his D2825), and the row is counted. It is the two hooks
   above in one call, so the count and its unmount are exactly theirs. `counts` — what the row counts while its door still
   refuses: until each door was converted (KR-3, KR-4) a row kept refusing for exactly what it refused for before, so an
   Admin row opened and left unchanged still counts nothing (D2598); its close is held all the while it is open, changed or
   not (205's answer: an opened row is closed at a door). Since KR-4 no door refuses for it, and `counts` feeds the
   test set-ups' second check (nothing opens behind a refusal) — and closeNamedForm's open(): Admin → Display's row
   (`dispslide`) is closed by an Undo, a Redo or a bell line only while it counts, a slide not saved (D3363). `counts`, and with it the two hooks above, stay until G1-1
   is built (KR-5 Part B). */
export function useGuardOpen(id: GuardRowId, open: boolean, close: () => void, counts: boolean = open, count?: FormCount | null): void {
  useGuardWork(id, counts)
  useGuardCloses(id, open, close)
  useGuardCount(id, open ? count ?? null : null)
}

/* G1-1 — HOW MUCH A FORM HOLDS THAT A DOOR WOULD LOSE (his D3349, 5 Dec 26: "an open form with two or more boxes filled or
   changed is never lost silently"; the KR plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §16.1, §16.3).
   Each form hands the guard its own count, from the very state its boxes are drawn from, while it is open — the pattern of
   useGuardWork above, so its unmount is the leave and no way out can miss it. His answers decide what a count is:
   - ONE CONTROL IS ONE BOX, however many ticks or dates it holds; a box counts while its value differs from how the form
     opened — typed words, a pick, a tick; typed and put back as it was, it does not (D3613, Q-B);
   - A SHEET READ IN OR A FILE PICKED always asks, whatever else is typed — the most work a form can hold (D3613, Q-B2):
     `always`, as the Leave War's event window hands it at one change (D4992);
   - a box that saves itself as it is left, or a window that keeps its words as it closes, is never counted — it is saved,
     not lost (D3613, Q-G; the plan §3's "Lost" column decides which boxes a door loses);
   - each form counted on its own, never added up (D3413, 144 A); the Input window asks at ONE change (D3413, 141 A) —
     the row's `form.at`.
   Beside the count, THE RECORD THE FORM EDITS (its collection and id) where it has one — read by the Undo's question (G1-4:
   does this step remove the record under the form) — and, from the row, the page it is drawn on and whether a page change
   loses it (G1-3). A count stops no press: it decides only whether "Discard what you typed?" is asked. */
export type { FormCount }
const COUNTS = new Map<GuardRowId, FormCount>()
/** a form's report: `count` while it is open (null — not open); kept until it changes or the form unmounts */
export function useGuardCount(id: GuardRowId, count: FormCount | null): void {
  const key = count ? JSON.stringify(count) : ''
  useLayoutEffect(() => {
    if (!key) return
    const c = JSON.parse(key) as FormCount
    COUNTS.set(id, c)
    return () => { if (COUNTS.get(id) === c) COUNTS.delete(id) }
  }, [id, key])
}
/** what the form reporting `id` holds now, or null where none is open */
export const formCount = (id: GuardRowId): FormCount | null => COUNTS.get(id) ?? null
/* a form row's counts: one, its component's — but the Leave War's sheets, each one a form of its own (state/guard.ts
   WarSheet's `count`), and the Tracker's, one a form handed across its bridge (tracker/role.js trackerFormCount) */
const countsOf = (row: GuardRow): FormCount[] => {
  if (row.formCounts) return row.formCounts()
  const c = COUNTS.get(row.id)
  return c ? [c] : []
}
/** reached: a count that asks — `always`, or at least the row's `form.at` boxes */
export const countAsks = (row: GuardRow, c: FormCount): boolean => !!row.form && (!!c.always || c.boxes >= row.form.at)
export type FormAtRisk = { row: GuardRow; count: FormCount }
/** every open form whose count asks, in GUARD_ORDER, one entry a form (each Leave War sheet its own); `skip` names the
 *  rows a door leaves out, `which` the rows its press would lose (G1-3's page door: those a page change loses) */
export function formsAtRisk(
  skip: readonly string[] = [],
  which: (row: GuardRow) => boolean = () => true,
  weigh: (row: GuardRow, count: FormCount) => FormCount = (_, c) => c,
): FormAtRisk[] {
  const out: FormAtRisk[] = []
  for (const id of GUARD_ORDER) {
    if (skip.includes(id)) continue
    const row = BY_ID.get(id)!
    if (!row.form || !which(row)) continue
    // Keep the original count so the card and Keep editing can find the same sheet.
    for (const c of countsOf(row)) if (countAsks(row, weigh(row, c))) out.push({ row, count: c })
  }
  return out
}

/* WHAT THE NOTE SAYS (K3 — the plan §4.6; the words table of docs/superpowers/briefs/2026-11-26-msq-s1-k3-brief.md, which
   replaces §4.6's "Status" column). "Blocked: " + a lead + ", then " + an ending. EVERY WORD BELOW IS HIS RULING'S OR WAS
   SHOWN TO HIM ON A DRAWING (lesson 32: nothing a builder supposes passes as his rule) — a lead or ending he has not seen is
   never drafted here. Since his D2825 (step KR) every door refuses for one row only, the change not saved, so one lead is
   left — the Retry note's (D2594, D2627 A13); the leads of the windows and rows that refused before, and the words naming a
   page or a section out of sight, went in KR-5 (the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §4).
   The tests read every lead and ending from these two tables, so a change of words moves no test. */
export const GUARD_LEADS = {
  retry: 'press Retry to save your changes',                                 // D2627 A13
} as const
export type GuardLeadKey = keyof typeof GUARD_LEADS
/* the ending — what he pressed. Still left open: D2627 A18's "try again." (a card of the OIL list, the page door) and a
   Redo's — neither stands on the section page nor in the sections' words review, so neither is built (the K8 report) */
export const GUARD_ENDINGS = {
  pick: (num: string): string => `pick ${num}.`,                            // D2996
  toMember: 'switch to the member view.',                                    // D2996
  toAdmin: 'switch back to the admin view.',                                 // D2996
  line: 'press this line again.',                                            // D2996
  bell: 'press the bell again.',                                             // D2627 A8
  undo: 'press Undo again.',                                                 // D2729 (the section page, group 5)
} as const
export type GuardDoor = keyof typeof GUARD_ENDINGS

/* THE CONTROLS THE LEAD NAMES — beside the words, by the selector the app already has (no new mark on any component): on a
   phone the note never stands over the Retry its words point to (§4.6's first paragraph; ui/toast.ts placeNote) */
const LEAD_NAMES: Record<GuardLeadKey, string> = {
  retry: '.savestat.failed button',
}

/* "LYING UNDER THE CALENDAR" (D2729 Q3, D2741) is asked of the Calendar's own full-screen rule, never a second width test of
   the guard's: the windows' shell lays every window across the screen on a phone (ui/floatwin.ts phoneLayout — the
   stylesheet's 22-float-windows.css `@media (max-width:620px)`), and the Calendar's month then fills it; the settings window
   is under it when the Calendar was brought forward after it (ui/winorder.ts — the order of the windows up). On a desktop,
   where both stand in sight, never. Its words went in KR-5 — kept for G1-1 (KR-5 brief, Part B). */
export const calendarOver = (id: 'inputsset' | 'sansset'): boolean => phoneLayout() && winUp('days') && winAbove('days', id)
/* A TRACKER WINDOW BEHIND THE PHONE'S FLOW CHART TAB (his D2654 E4 — the bridge's `behind: 'info'`, K1c). Its words
   ("…on the Tracker’s Info tab", D2813) went in KR-5 — kept for G1-1 (KR-5 brief, Part B). */
export const trackerBehindInfo = (): boolean =>
  trackerWindowsOpen().some(w => w.counts === 'window' && w.behind === 'info' && !(w.id === 'dlg' && trackerAsking()))

/** the lead a refusal takes, and the controls its words name: since his D2825 only the change not saved refuses, so every
 *  refusal's lead is the Retry note's (D2594) — for any door, an Undo's too (a Retry re-sends the change already made, so
 *  it adds no Undo step — ui/savestatus-source.ts retrySaves) */
export function guardLead(_row: GuardRow): { key: GuardLeadKey; words: string; names: string } {
  return { key: 'retry', words: GUARD_LEADS.retry, names: LEAD_NAMES.retry }
}
/** the ending for a door — null for a door with no ruled ending yet (a card, the page door, a Redo: the K8 report) */
export function guardEnding(door: string, to: string): string | null {
  switch (door) {
    case 'pick': { const num = unitById(to)?.num; return num ? GUARD_ENDINGS.pick(String(num)) : null }
    case 'toMember': return GUARD_ENDINGS.toMember
    case 'toAdmin': return GUARD_ENDINGS.toAdmin
    case 'line': return GUARD_ENDINGS.line
    case 'bell': return GUARD_ENDINGS.bell
    case 'undo': return GUARD_ENDINGS.undo
    default: return null
  }
}
/** the whole note: "Blocked: <lead>, then <ending>" — null where the door has no ending of his yet */
/*  (the reason and the row are taken as the seam hands them over, the plan's shape — `unsaved`, the only reason since
    KR-5) */
export function guardWords(_reason: string, row: GuardRow, door: string, to: string): string | null {
  const end = guardEnding(door, to)
  if (!end) return null
  return `Blocked: ${guardLead(row).words}, then ${end}`
}
/** a row of the table by its id (the note's way from the seam's refusal back to the row) */
export const guardRow = (id: string): GuardRow | undefined => BY_ID.get(id as GuardRowId)

/* EVERY DOOR REFUSES FOR ONE ROW ONLY, THE CHANGE NOT SAVED (his D2825 — step KR, the plan §2, §11; D2594 — the Retry
   note): what else is open the door closes itself (closeOpen, above) and goes through. The doors were converted two at a
   time behind a set that named them — the pick and the view switch (KR-3), then the bell, a line, the page door, the
   OIL list's card, the Undo and Redo (KR-4, 6 Dec 26) — and the set went with the last of them, so no door is ever half
   converted. The test set-ups' entry checker (src/testing/entry-checker.ts) holds the other half: at an entry by his
   press the old work must be closed, not merely unrefused. */
const UNSAVED_ROW = BY_ID.get('unsaved')!

/* INSTALLED INTO THE SEAM AS THIS FILE LOADS — the doors' one way to ask */
export const guardAsk = (_door: string, _to: string, opts: GuardOpts): GuardRefusal | null =>
  !opts.skip?.includes('unsaved') && UNSAVED_ROW.open() ? { reason: 'unsaved', id: 'unsaved', where: UNSAVED_ROW.where } : null
export const guardCloseShown = (): void => closeShown()
export const guardCloseOpen = (skip: readonly string[]): boolean => closeOpen(skip)
setGuardAsk(guardAsk)
setGuardClose(guardCloseShown)
setGuardCloseOpen(guardCloseOpen)

/* G1-2 — STEP 3a'S QUESTION, INSTALLED INTO THE SEAM (his D3349, D3613, D3413; the KR plan §16.2): the forms a press would
   lose whose count asks (formsAtRisk, above — the door's `skip` left out, and any form the press already answered
   Discard for), each named for the card's second line (ui/discard-names.ts), and the control pressed (ui/lastpress.ts,
   read as the card is raised — a press with no `from` has one too). The card is the one helper's (ui/discard.ts), which
   counts nothing and closes nothing: the door goes on to close them at its step 6 on Discard */
/* a form's own place on the page — the window's or row's own box (the row's `sel`; read here only to give the caret back and
   bring the form into view, never to decide whether to ask); a Leave War sheet, its own panel; a Tracker form, the window
   that reported this count — its row's `sel` matches five windows, and the first of them on the page may not be the form
   that asks (Show All, open under "Edit details") */
export const TRK_FORM_EL: Readonly<Record<string, string>> = { infoId: '#infoModal', editId: '#editModal', flexWinOpen: '#trkFlexWin', copyOpen: '#copyModal', showAllOpen: '.saedit' }
function formEl(f: FormAtRisk): HTMLElement | null {
  if (typeof document === 'undefined' || !f.row.sel) return null
  if (f.row.id === 'lwsheet') { const k = warSheetKeyOf(f.count); if (k instanceof HTMLElement) return k }
  if (f.row.id === 'trk') {
    const sel = TRK_FORM_EL[trackerFormWindow(f.count) ?? '']
    return sel ? document.querySelector<HTMLElement>(sel) : null
  }
  const el = document.querySelector<HTMLElement>(f.row.sel)
  /* THE LINE THAT NAMES A FORM IS PART OF IT (the walk of 25 Dec 26, his D3413 142 A): a row of Admin's lists, whose name line stands over the boxes
     opened in it, and a part of Admin → Data with its heading. Brought back by the boxes alone, the name stood behind what is pinned at the top,
     and nothing on the screen said whose they were */
  return el?.closest<HTMLElement>('.acc-row, .adm-part') ?? el
}
/* the heading the form shows on the page — a window's title (its own label), the input dialog's, a Tracker window's. Not a
   Leave War sheet's: its label is for a screen reader and mostly not on screen, so a sheet is named by its head
   (discard-names.ts sheetHead) */
function shownOf(el: HTMLElement | null): string | null {
  if (!el) return null
  return el.getAttribute('aria-label') || el.querySelector('#inpEditTitle, .win-ttl, .modal-head b, h2')?.textContent || null
}
/* the record the form edits, by the name a person knows it by: a man's callsign, a request's, a squadron's number, a
   place's name */
function recordName(r: FormCount['record']): string | null {
  if (!r) return null
  if (r.coll === 'people') return String((PEOPLE as any)[r.id]?.cs ?? '') || null
  if (r.coll !== 'settings') return null
  if (r.id.startsWith(REQ_PFX)) return ACCESS_REQS.find(q => q.id === r.id.slice(REQ_PFX.length))?.cs ?? null
  if (r.id.startsWith(UNIT_PFX)) { const n = unitById(r.id.slice(UNIT_PFX.length))?.num; return n != null ? String(n) : null }
  if (r.id.startsWith(PLACE_PFX)) return placeById(r.id.slice(PLACE_PFX.length))?.name ?? null
  return null
}
export function discardName(f: FormAtRisk): string {
  const namer = (DISCARD_NAMES as Record<string, ((d?: NameDetail) => string) | undefined>)[f.row.id]
  if (!namer) return f.row.name
  const el = formEl(f)
  return f.row.id === 'lwsheet'
    ? sheetFormName(el, f.count.name)   /* (the one name rule the window's own ways out use too — G1-fix2 item 6) */
    : namer({ shown: shownOf(el), rec: recordName(f.count.record) })
}
/** a form a door's closing closes (closeOpen, above) — every counted row but a 'no' one (Help's bug report: G1-3b). What
 *  G1-2's doors ask about, and what the test set-ups' choke point counts (testing/entry-checker.ts) */
export const doorCloses = (row: GuardRow): boolean => row.counts !== 'no'
/* which rows the press loses (state/guard.ts DiscardWhich — G1-3, its brief's F5): a door's (every form its closing closes),
   Logout's (every form), a page change's (`form.page`), or the rows named */
const losesOf = (which: Exclude<DiscardWhich, DiscardStep>): ((row: GuardRow) => boolean) =>
  which === 'all' ? doorCloses : which === 'signout' ? () => true : which === 'page' ? row => !!row.form?.page : row => which.includes(row.id)
/** the rows a page change loses (`form.page` — the page door's own 'page'), as ids: a press that asks for more than the page
 *  change asks about them in its one card (G1-fix3 item 3 — leavewar/ui/sheetask.ts askWarSwitch's `alsoPage`) */
export const pageLostIds = (): string[] => GUARD_ROWS.filter(r => !!r.form?.page).map(r => r.id)
const isStep = (w: DiscardWhich): w is DiscardStep => typeof w === 'object' && !Array.isArray(w)
/* WHAT AN UNDO'S OR REDO'S STEP CLOSES WHERE IT STANDS (G1-4 — his D3413 137 A: "where the form stays open, nothing is asked";
   the G1-4 brief's first Fable check, F1's table, and the second's F5): each form by what closes it today, never by "the step
   touches its record" —
   - the Input window, both its shapes, closes when its input is REMOVED (ui/InputWindow.tsx: a change to it leaves the window
     open, following it); a squadron's row and a place's row on Admin → Squadrons, when that squadron or place is removed (a
     change leaves the row open, it holds its own copy); Give access, when its request is removed;
   - REMOVED is read over the step's own changes in the direction taken: the LAST change of that record in the list is a
     delete (closures are never coalesced), its id compared by its plain name (a settings row may carry its unit —
     storage/unitid.ts localOf).
   The other counted forms keep no record a step removes: nothing in place.
   A FORM THAT JUDGES ITSELF (part (e) — the second Fable check's F4, F8): the Users rows and Give access are closed by
   their own page's judge, which reads far more than one record (his access, his home, his callsign, who is looking…), so
   the page hands its judge over the rows as the step would leave them (useGuardClosesAt — UsersPanel's closesAt): at risk
   where it says the step closes the form; in `after` alike, as a removal is.
   THE LEAVE WAR'S PANEL FOR PICKED DAYS (his D3413: an Undo or Redo that would close the form asks first — drawn for this
   panel on card 154 part 1, "So it will ask", a picture with no ruling number of its own; the second Fable check's F1): every
   applied Undo or Redo drops it by the step's own signal — but a step of the mission roles alone (`restores` false) — so a
   sheet that says so (state/guard.ts WarSheet `goesAt: 'restore'`) is at risk at every such step; no war sheet's record is
   read (the war's settings record is coarse: it would ask where the sheet stays open). Never in `after`: it goes by the
   step's own signal, and its own close would write the words he discarded (F2).
   THE LEAVE WAR'S EVENT WINDOW closes at a step that changes the events behind it, and at no other: it judges the step
   itself (state/guard.ts FormCount `closesAt`), and goes by the events' own signal (leavewar/state/store.ts eventsEpoch). */
const CLOSES_ON_REMOVAL: ReadonlySet<string> = new Set(['inputedit', 'inputdlg', 'sqnmove', 'placeedit', 'giveaccess'])
function removedBy(changes: readonly StepChange[], rec: FormCount['record']): boolean {
  if (!rec) return false
  const plain = localOf(rec.id)
  let last: StepChange | null = null
  for (const c of changes) if (c.collection === rec.coll && (String(c.id) === rec.id || localOf(String(c.id)) === plain)) last = c
  return !!last && last.op === 'delete'
}
/* the forms an Undo's step loses: the page's, where it lands on another page, and those it closes where they stand — `after`,
   the second alone (the second Fable check's F2) */
function stepAtRisk(skip: readonly string[], w: DiscardStep): { risk: FormAtRisk[]; after: string[] } {
  const risk: FormAtRisk[] = [], after = new Set<string>()
  for (const f of formsAtRisk(skip, undefined, (row, c) => row.id === 'lwsheet' ? warSheetLostAtRestore(c) : c)) {
    if (w.page && f.row.form?.page) { risk.push(f); continue }
    if (f.row.id === 'lwsheet') { if (w.warSwitch || (w.step.restores && warSheetGoesAt(f.count) === 'restore') || countClosesAt(f.count, w.step.changes)) risk.push(f); continue }
    if ((CLOSES_ON_REMOVAL.has(f.row.id) && removedBy(w.step.changes, f.count.record)) || judgedClosedBy(f.row.id, w.step.changes)) {
      risk.push(f); after.add(f.row.id)
    }
  }
  return { risk, after: [...after] }
}
/* (a judge that throws says "closes", as the ones below) */
const countClosesAt = (c: FormCount, changes: readonly StepChange[]): boolean => {
  try { return !!c.closesAt?.(changes) } catch { return true }
}
/* THE JUDGES HANDED IN (part (e)): while a form is open, its page's own verdict on a step — does the step close it, judged
   over the rows as the step would leave them; the latest handed is used, so it never judges over a render that has passed.
   A judge that throws says "closes": asked, never lost silently. */
const CLOSES_AT = new Map<string, (changes: readonly StepChange[]) => boolean>()
const judgedClosedBy = (id: string, changes: readonly StepChange[]): boolean => {
  const fn = CLOSES_AT.get(id)
  if (!fn) return false
  try { return fn(changes) } catch { return true }
}
export function useGuardClosesAt(id: GuardRowId, on: boolean, closesAt: (changes: readonly StepChange[]) => boolean): void {
  const ref = useRef(closesAt)
  useLayoutEffect(() => { ref.current = closesAt })
  useEffect(() => {
    if (!on) return
    const f = (changes: readonly StepChange[]) => ref.current(changes)
    CLOSES_AT.set(id, f)
    return () => { if (CLOSES_AT.get(id) === f) CLOSES_AT.delete(id) }
  }, [id, on])
}
/* THE WINDOW IN FRONT NAMED FIRST (G1-3b — the Fable check's F5; picture 03, which he chose for his D3436: "Add a holiday ·
   New input, Dec 15", the holiday form in front): the floating windows up among the forms are put in the order they stand,
   front first, each in a slot one of them held — every other form keeps its place in GUARD_ORDER, so a card of G1-2a's keeps
   its order */
function frontFirst(risk: FormAtRisk[]): FormAtRisk[] {
  const slots = risk.map((f, i) => ({ f, i })).filter(x => winUp(x.f.row.id))
  const front = [...slots].sort((a, b) => (winAbove(a.f.row.id, b.f.row.id) ? -1 : winAbove(b.f.row.id, a.f.row.id) ? 1 : 0))
  const out = [...risk]
  slots.forEach((s, k) => { out[s.i] = front[k]!.f })
  return out
}
/** a form the card named, closed by its row's own quiet close (G1-3b — Discard at Logout closes every form it named, his
 *  D3413 144 A; the Fable check's F8) — never a ✕ that asks. Help's bug report, which no door closes, by the clearing its
 *  page hands over (useGuardCloses). Also Admin → Display's open squadron, no form, at an Undo, a Redo or a bell line that
 *  keeps him on Display (ui/topstate.ts dropSlide — his D3363) */
export function closeNamedForm(id: string): void {
  const row = BY_ID.get(id as GuardRowId)
  if (!row?.open()) return
  if (row.close) row.close()
  else CLOSERS.get(row.id)?.()
}
/** closing as a door closes (the fix round's item 8, chat 325 — Fable's F6): the box holding the keys left first, then `fn`,
 *  all with closingForDoor() true — so a box that refuses its value as it is left drops it silently and a Leave War window is
 *  not held for a sentence nobody is left to read (closeOpen's (a) and its closing mode). Logout's Discard closes the forms
 *  it named so (ui/logout.ts) */
export function closeAsADoor<T>(fn: () => T): T {
  return whileClosingForDoor(() => { flushSync(leaveFocusedBox); return fn() })
}
setWarSwitchClose(keep => closeAsADoor(() => closeWarAll(flushSync, keep)))
/* (`at` — the control of an earlier ask handed back by an Undo's re-run that asks afresh, while it is still on the page; else
   the control pressed — G1-4, the second Fable check's F10) */
setDiscardAsk((skip, answered, which, at) => {
  const done = new Set(answered)
  const step = isStep(which) ? stepAtRisk(skip, which) : null
  const risk = frontFirst((step ? step.risk : formsAtRisk(skip, losesOf(which as Exclude<DiscardWhich, DiscardStep>))).filter(f => !done.has(f.row.id)))
  if (!risk.length) return null
  const aside = isStep(which) && !!which.aside
  const forms: DiscardForm[] = risk.map(f => ({
    name: aside && f.count.fullName ? sheetFormName(null, f.count.fullName) : discardName(f), open: () => f.row.open(), el: () => (aside ? null : formEl(f)),
  }))
  const where = at instanceof HTMLElement && at.isConnected ? at : lastPressedOrOpener()
  const ids = new Set<string>(risk.map(f => f.row.id))
  const named = [...ids]
  return { named, go: askDiscard({ forms, at: where }), at: where, ...(step ? { after: step.after.filter(id => ids.has(id)) } : {}) }
})
