/* THE GUARD RAIL'S ROLL-CALL TESTS — they read the source; no app is mounted (the guard rail's plan,
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §3.4). Step 0 (K0) writes R9 alone; R1–R8 are written red
   first in the steps that build what they hold (§3.4's table).

   R9 "every test file of the guard and of part V sets up three squadrons" (his D2630; §10 step 0 (b); §21's ranges
   table): every test file under src/ whose name starts `msq-guard-`, `msq-s2-` or `msq-s3-` — those three prefixes
   EXACTLY, never a looser match, which would catch the eleven existing `msq-users-*` and `msq-bell-*` files that stay on
   two squadrons — calls `withThird()` (test-support/msq-world.ts) in its set-up: a line of its own, at the start of the
   line, not inside a comment. `msq-s4-` (the posting sheet) has its own set-up (§21.4) and is not read here.
   This file is one of those it reads, so it calls `withThird()` itself.

   K1a (the first of the three passes of part A, chat 198) writes R1, R2, R8 and R7's planted cases for R1's and R2's
   scans. K1b (the second) writes R3 (every frame counted, per file, outside the Tracker), its planted cases in R7, the
   reports' half of R1 and R8's additions on his answers. K1c (the third) writes R4 — the Tracker's list, and its frames,
   which R3 leaves to it — R7's planted cases for R4, R1's and R8's Tracker additions, and the last test, which proves that
   `TO_COME` holds nothing a pass of K1 owes. */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { withThird } from '../test-support/msq-world'
import { GUARD_ROWS, GUARD_ORDER, FLOAT_WHERE, trackerWindowUp, TRACKER_SHOWS, guardAsk, type GuardRow } from './guard'
import { trackerAsking } from '../tracker/role.js'
import * as DRAWN from './windrawn'
import { forward, gone, _resetFloatWins } from './winorder'
import { escCloses } from './sheetfocus'
import { saveRefused } from '../storage/savewait'
import { warSheetOpen, warShowOpen, setGuardAsk, setEntryChecker, refuse, checkEntry, rawOnPurpose, type GuardOpts, type GuardRefusal } from '../state/guard'
import { makeEntryChecker, INSTALLED, RAW_BY_NAME, type Checker } from '../testing/entry-checker'
import { enterSquadron } from '../state/store'
import { UNIT } from '../engine/unitview'

withThird()

const SRC = join(__dirname, '..')
export const R9_PREFIXES = ['msq-guard-', 'msq-s2-', 'msq-s3-'] as const

function testFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) { if (name !== 'node_modules') testFiles(p, out) }
    else if (/\.test\.tsx?$/.test(name)) out.push(p)
  }
  return out
}
/* the files R9 reads: a test file whose own name starts with one of the three prefixes */
export const r9Caught = (file: string): boolean => R9_PREFIXES.some(px => basename(file).startsWith(px))
/* a call of withThird() on a line of its own — not a mention in a comment or a string */
export const callsWithThird = (src: string): boolean => /^withThird\(\)/m.test(src)

describe('R9 — every test file of the guard and of part V sets up three squadrons', () => {
  it('each msq-guard-, msq-s2- and msq-s3- test file calls withThird() in its set-up', () => {
    const caught = testFiles(SRC).filter(r9Caught)
    expect(caught.length, 'the guard\'s own files are found (this one among them)').toBeGreaterThan(0)
    const missing = caught.filter(f => !callsWithThird(readFileSync(f, 'utf8'))).map(f => f.slice(SRC.length + 1).replace(/\\/g, '/'))
    expect(missing, 'a test file of the guard rail or part V that does not set up the third squadron — add withThird() (his D2630)').toEqual([])
  })
  it('the match is the three prefixes exactly: the eleven two-squadron files (msq-users-*, msq-bell-*) are not caught', () => {
    const two = testFiles(SRC).filter(f => /^msq-(users|bell)-/.test(basename(f)))
    expect(two.length, 'the eleven existing files (the ninth, msq-users-switch-clears, his D3315, plus both msq-bell-oil-own-sqn tests)').toBe(11)
    expect(two.filter(r9Caught)).toEqual([])
    /* …nor a name that only contains a prefix, nor the posting sheet's own */
    for (const n of ['x-msq-guard-a.test.ts', 'msq-guardian.test.ts', 'msq-s4-posting.test.tsx', 'msq-s20-a.test.ts', 'msq-users-x.test.tsx'])
      expect(r9Caught(join(SRC, 'ui', n)), n).toBe(false)
    for (const n of ['msq-guard-a.test.ts', 'msq-s2-users.test.tsx', 'msq-s3-bell.test.tsx'])
      expect(r9Caught(join(SRC, 'ui', n)), n).toBe(true)
  })
  it('a mention in a comment is not a call', () => {
    expect(callsWithThird('/* withThird() */\nuseMsqWorld()\n')).toBe(false)
    expect(callsWithThird('import { withThird } from "x"\n// withThird()\n')).toBe(false)
    expect(callsWithThird('import { withThird } from "x"\n\nwithThird()\n')).toBe(true)
  })
})

/* ---- WHAT A LATER PASS OF PART A OWES (K1a's list — the brief's "One explicit list, TO_COME") ----
   Each row id, flag or test that K1b or K1c adds, with the pass that owes it, so that R1's "every flag has a row" and
   A2's "a row with no entry in the map fails" hold now for everything else. K1c's last test proves the list empty. */
/* (K1c, the last pass of part A, built R4, the Tracker's rows and the Tracker's frames — held in R4's own census, below —
   and took them off; what is left is owed by a later step by name. K2b built the row addperson — the "Add a person"
   form's report, held by R1 and R3 like every other — and took it off) */
export const TO_COME: { what: string; pass: 'after S2\'s U1 fix merges'; why: string }[] = [
  { what: 'the short row\'s report — UsersPanel.tsx ForeignEditor (its `unsaved`, `data-unsaved` on the row), counted with the opened row', pass: 'after S2\'s U1 fix merges', why: 'the Admin → Users section\'s editor, not in this branch yet (the orchestrator, chat 204)' },
]

/* ---- the scans, each a function of the source text, so R7 can run them on a made-up source ---- */
/* every module flag a file declares — `export let NAME` at the start of a line (pops.test.ts's own reading) */
export const flagsOf = (src: string): string[] => [...src.matchAll(/^export let (\w+)/gm)].map(m => m[1]!)
/* the flags no row reads and the census does not name */
export function unlistedFlags(src: string, rows: readonly GuardRow[], census: Record<string, string>): string[] {
  const read = new Set(rows.flatMap(r => r.flags || []))
  return flagsOf(src).filter(f => !read.has(f) && !(f in census))
}
/* every movable window's id in a source: `<FloatWin … id="x"` — read up to the tag's first child (the next `<`), and a
   `bystander` (pull request 840's speed readout, which never joins the order — §9) left out */
export function floatIdsIn(src: string): string[] {
  const out: string[] = []
  for (const m of src.matchAll(/<FloatWin\b([^<]*)/g)) {
    const attrs = m[1]!
    if (/\bbystander\b/.test(attrs)) continue
    const id = /\bid="([^"]+)"/.exec(attrs)
    out.push(id ? id[1]! : '(an id that is not a plain string)')
  }
  return out
}
function srcFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) { if (name !== 'node_modules') srcFiles(p, out) }
    else if (/\.(tsx?|jsx?)$/.test(name) && !/\.test\.(tsx?|jsx?)$/.test(name)) out.push(p)
  }
  return out
}
const read = (rel: string) => readFileSync(join(SRC, rel), 'utf8')

/* THE FLAGS THAT ARE NO WINDOW, each with its reason (R1's census — the shape of pops.test.ts's check against POPS_RESET).
   A flag a row reads is never here. */
const NOT_A_WINDOW: Record<string, string> = {
  // ui/pops.ts — the one-shot hand-offs and the second half of a pair whose first half has its row
  INSIGHTS_ALL: 'Insights\' "show all" choice inside an open Insights — the insights row reads INSIGHTS',
  AIRRID: 'the Traffic window\'s wave id, set and cleared with AIRKEY — the airpop row reads AIRKEY',
  AIRVER: 'the version the Traffic window was opened on ([TRAFFIC-FROZEN], main\'s D3141), set and cleared with AIRKEY by setAirKey — the airpop row reads AIRKEY',
  INPEDIT_REFOUND: 'a hand-off: the same record found again after a refused save — the Input rows read INPEDIT',
  OILASK: 'a one-shot hand-off: the OIL question to open as the editor mounts — consumed at once',
  OILOWN: 'set and cleared with OILASK — a hand-off, no window',
  OILDAYS: 'the days that question is about, set and cleared with OILASK — a hand-off, no window',
  BELLAT: 'which bell the list hangs under, set with BELLLIST — the belllist row reads BELLLIST',
  DAYSWIN_ASK: 'a counter of each ask for the Calendar\'s month, bumped with DAYSWIN by setDaysWin (G1-fix2 item 16) — the days row reads DAYSWIN',
  // state/view.ts — view state, a page's own choices, reveals and selections: none is a window
  BOARDREV: 'a redraw counter of the board', CURPAGE: 'the page shown — rowReachable reads it, no window',
  ROSDAY: 'the crew panel\'s day', INPVIEW: 'the Inputs page\'s tab', INPMODE: 'the Inputs calendar\'s member / SANS mode',
  MEDASOF: 'the Medical view\'s date', CALMONTH: 'the Inputs and SANS calendars\' month',
  SANSHL: 'the SANS calendar\'s highlighted person — a way of looking',
  SANSDAYASK: 'an ask: the SANS day to open as the calendar mounts — spent at once (§9)',
  INPREVEAL: 'a reveal, spent by the calendar as it reads it', PLANREVEAL: 'a reveal, spent as read',
  MEDREVEAL: 'a reveal, spent as read', HISTMODE: 'History on — a mode of the schedule; the Changes window has its own row',
  HLOPEN: 'the highlight strip\'s phone fold — a fold, no window', HLGROUP: 'which highlight group is unfolded',
  CARRYDAY: 'the day carried between the two schedule pages', WEEKJUMP: 'a week-jump hand-off',
  PEEKLAND: 'the next-week peek\'s landing', BACKPROMPT: 'the "he\'s back" prompts on Admin → Users — a list on a page',
  QUALSFOCUS: 'a Quals row to bring into view — read once', ADMINOPEN: 'a request to open Admin → Users — read once',
  AVAILWIN_FOOT: 'ALL AVAIL\'s foot line, inside the avail window', AVAILWIN_FOOTID: 'the same foot line\'s id',
  AVAILWIN_BOX: 'where ALL AVAIL was left', CHGWIN_BOX: 'where the Changes window was left',
  SELID: 'the puck selection', SELPREV: 'the selection before', SELSEEN: 'the selection\'s seen counter',
  SEARCH: 'the search term', WFOCUS: 'a warning focused', PFOCUS: 'a person focused',
}

/* the files whose module flags R1 reads (§3.4 R1: "each `export let` of `ui/pops.ts` and of `state/view.ts`") */
const FLAG_FILES = ['ui/pops.ts', 'state/view.ts']
/* the modules a counting row's open() may be (§3.4 R1), besides the movable windows' own winUp and the K1b reports */
const ALLOWED_OPEN: Record<string, (() => boolean)[]> = {
  'ui/windrawn.ts': Object.values(DRAWN) as (() => boolean)[],
  'storage/savewait.ts': [saveRefused],
  'state/guard.ts': [warSheetOpen, warShowOpen],
  /* K1c: the Tracker's bridge (tracker/role.js) — what its own table says is open, read through ui/guard.ts's three
     readers of it (the last test of R1 reads that they read the bridge) */
  'tracker/role.js': [trackerWindowUp, trackerAsking, ...Object.values(TRACKER_SHOWS)],
}
/* a component's report (ui/guard.ts useGuardWork) or a closer it hands over (useGuardCloses): the call, in its frame.
   Step KR's one hook, useGuardOpen, is both — a report and a closer handed over in one call (ui/guard.ts — the plan
   docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §7), so it is read as either */
const reportsIn = (src: string, hook: 'useGuardWork' | 'useGuardCloses' | 'useGuardOpen'): string[] =>
  [...src.matchAll(new RegExp(`\\b${hook === 'useGuardOpen' ? hook : `(?:${hook}|useGuardOpen)`}\\('([a-z]+)'`, 'g'))].map(m => m[1]!)
const drawnName = (f: () => boolean): string | null => Object.entries(DRAWN).find(([, g]) => g === f)?.[0] ?? null

describe('R1 — every flag has a row, and every row reads what its window is drawn from', () => {
  it('each `export let` of ui/pops.ts and state/view.ts is read by a row, or named in the census with its reason', () => {
    for (const f of FLAG_FILES)
      expect(unlistedFlags(read(f), GUARD_ROWS, NOT_A_WINDOW), `${f}: a module flag no row of ui/guard.ts GUARD_ROWS reads — give its window a row, or name it in this test's census as not a window, with the reason`).toEqual([])
  })
  it('the census and the rows name only flags that exist, and no flag is in both', () => {
    /* a row may also read a flag of state/auth.ts (Logic's edit mode, LGEDIT) — R1's roll-call is of the two files above */
    const all = new Set([...FLAG_FILES, 'state/auth.ts'].flatMap(f => flagsOf(read(f))))
    expect(Object.keys(NOT_A_WINDOW).filter(f => !all.has(f)), 'a census entry for a flag that is gone').toEqual([])
    const rowFlags = GUARD_ROWS.flatMap(r => r.flags || [])
    expect(rowFlags.filter(f => !all.has(f)), 'a row reads a flag that is gone').toEqual([])
    expect(rowFlags.filter(f => f in NOT_A_WINDOW), 'a flag a row reads is not "no window"').toEqual([])
  })
  it('row ids are one each, and GUARD_ORDER holds every row once', () => {
    const ids = GUARD_ROWS.map(r => r.id)
    expect(new Set(ids).size, 'no id twice').toBe(ids.length)
    expect([...GUARD_ORDER].sort()).toEqual([...ids].sort())
  })
  it('each counting row\'s open() is a function of ui/windrawn.ts, storage/savewait.ts or state/guard.ts — or a movable window\'s own place in the order, or its component\'s own report', () => {
    const allowed = Object.values(ALLOWED_OPEN).flat()
    for (const r of GUARD_ROWS) {
      if (r.counts === 'no') continue
      if (r.id in FLOAT_WHERE) continue          // the next test proves these read winUp
      if (r.report) continue                     // the test after it proves these are their frame's own report
      expect(allowed.includes(r.open), `${r.id}: open() must be the very predicate its window is drawn from — a function of ui/windrawn.ts the component calls (§3.1), never a raw flag`).toBe(true)
    }
  })
  it('a reported row, a changed window (`dirty`) and a mode\'s end: its frame makes that very call, and no frame reports a row the table lacks', () => {
    const ids = new Set(GUARD_ROWS.map(r => r.id))
    for (const r of GUARD_ROWS) {
      const src = read(r.frame)
      if (r.report) expect(reportsIn(src, 'useGuardWork'), `${r.frame} reports ${r.id} (useGuardWork('${r.id}', …))`).toContain(r.id)
      if (r.dirty) expect(reportsIn(src, 'useGuardWork'), `${r.frame} reports what is changed in ${r.id} (useGuardWork('${r.id}', …))`).toContain(r.id)
      if (r.end) expect(reportsIn(src, 'useGuardCloses'), `${r.frame} hands over ${r.id}'s end (useGuardCloses('${r.id}', …))`).toContain(r.id)
      /* (step KR: a close its component hands over is handed over by that very frame — useGuardOpen('<id>', …)) */
      if (r.handed) expect(reportsIn(src, 'useGuardOpen'), `${r.frame} hands over ${r.id}'s close (useGuardOpen('${r.id}', …))`).toContain(r.id)
    }
    /* every report and every closer in the source names a row of the table (the hook's type says so too; this reads it) */
    for (const f of srcFiles(SRC)) {
      const src = readFileSync(f, 'utf8')
      for (const id of [...reportsIn(src, 'useGuardWork'), ...reportsIn(src, 'useGuardCloses')])
        expect(ids.has(id as any), `${f.slice(SRC.length + 1)}: a report for "${id}", which is no row`).toBe(true)
    }
    /* the `holds` of the Calendar reads exactly its two forms and the sheet read in */
    expect(GUARD_ROWS.filter(r => r.holds).map(r => r.id)).toEqual(['days'])
  })
  it('a movable window\'s row follows the order of windows that are up, and nothing else', () => {
    _resetFloatWins()
    for (const id of Object.keys(FLOAT_WHERE)) {
      const r = GUARD_ROWS.find(x => x.id === id)!
      expect(r, `${id} has its row`).toBeTruthy()
      expect(r.open(), `${id}: not up`).toBe(false)
      forward(id)
      expect(r.open(), `${id}: a name nothing draws is no window`).toBe(false)
      /* (this file runs with no page: a stand-in for the box a window draws) */
      const el = { isConnected: true, style: {}, closest: () => null, matches: (s: string) => s.startsWith('.floatwin'), contains: () => false } as unknown as HTMLElement
      escCloses(() => el, () => {}, null, { id, win: true })
      expect(r.open(), `${id}: up`).toBe(true)
      gone(id)
      expect(r.open(), `${id}: gone`).toBe(false)
    }
    _resetFloatWins()
  })
  it('each function of ui/windrawn.ts is read by a row, and the file that draws that window imports it and calls it', () => {
    const used = new Set<string>()
    for (const r of GUARD_ROWS) {
      const name = drawnName(r.open)
      if (!name) continue
      used.add(name)
      const src = read(r.frame)
      expect(new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*'\\./windrawn'`).test(src), `${r.frame} imports ${name} from './windrawn'`).toBe(true)
      expect(new RegExp(`\\b${name}\\(\\)`).test(src.replace(/import[^;\n]*\n/g, '')), `${r.frame} calls ${name}() for its early return or its hidden`).toBe(true)
    }
    expect(Object.keys(DRAWN).filter(n => !used.has(n)), 'a drawn predicate no row reads').toEqual([])
  })
  it('a "no" row carries its reason; a counting row carries the selector of its own box (read by tests only)', () => {
    for (const r of GUARD_ROWS) {
      if (r.counts === 'no') expect(r.why, `${r.id}: a "no" row says why`).toBeTruthy()
      else expect(r.sel, `${r.id}: its box's selector`).toBeTruthy()
    }
  })
  it('(K1c) the Tracker\'s rows read its bridge: ui/guard.ts takes what is open from tracker/role.js, never from core.js, and each Tracker row\'s open() is one of those readers', () => {
    const src = read('ui/guard.ts')
    expect(/import\s*\{[^}]*\btrackerWindowsOpen\b[^}]*\btrackerAsking\b[^}]*\}\s*from\s*'\.\.\/tracker\/role\.js'/.test(src), 'ui/guard.ts imports the bridge').toBe(true)
    expect(/from\s*'[^']*tracker\/app\//.test(src), 'ui/guard.ts never imports the Tracker\'s engine').toBe(false)
    const bridge = ALLOWED_OPEN['tracker/role.js']!
    const trkRows = GUARD_ROWS.filter(r => r.id.startsWith('trk'))
    expect(trkRows.map(r => r.id).sort()).toEqual(['trk', 'trkask', 'trkdown', 'trkfail', 'trkinfo', 'trkpop'])
    for (const r of trkRows) expect(bridge.includes(r.open), `${r.id} reads the Tracker's bridge`).toBe(true)
  })
})

describe('R2 — every movable window has a row', () => {
  it('every <FloatWin id> in a non-test file under src/ is a key of FLOAT_WHERE, and the map names no id the source lacks', () => {
    const inSrc = new Set(srcFiles(SRC).flatMap(f => floatIdsIn(readFileSync(f, 'utf8'))))
    const keys = Object.keys(FLOAT_WHERE)
    expect([...inSrc].filter(id => !keys.includes(id)), 'a movable window with no row — give it a row in ui/guard.ts FLOAT_WHERE').toEqual([])
    expect(keys.filter(id => !inSrc.has(id)), 'FLOAT_WHERE names a window the source no longer draws').toEqual([])
  })
  it('ALL AVAIL and Changes are not keys of it — their rows are their own (§3.2 (b))', () => {
    expect(Object.keys(FLOAT_WHERE)).not.toContain('avail')
    expect(Object.keys(FLOAT_WHERE)).not.toContain('chg')
  })
})

/* ---- R3 — EVERY FRAME IS COUNTED, ONE BY ONE (§3.4; K1b) ----
   In every non-test file under src/ but the Tracker's (R4's, K1c): each frame's mark — role="dialog", aria-modal,
   className="airpop…", className="modal", a <Sheet call — each call of the hooks a window is closed by (useSheet, useStands,
   useQuestion, useEscWindow, escCloses, useFloatWin, useBarFree), so a window drawn as a plain box is seen by its keys,
   and each use of the seven question components (the sixth, 28 Dec 26: the warning before a shared input is deleted, D4347; the seventh, 29 Dec 26: the
   question before people come off one, D4761). The census pins, per file, every occurrence in the order it stands in the
   source, each mapped: `row <id>` — the frame of that row; `in <id>` — a part of that row's window, or a question
   standing over it; `no <reason>` — not a frame (a comment, a selector, the hook's own body, a component's own file whose
   uses are counted where it is drawn). A Leave War <Sheet call is `row lwshow` exactly when it carries the show-only mark
   (his D2740 — two calls), every other `row lwsheet`. */
const FRAME_RE = /role="dialog"|aria-modal|className="airpop|className="modal"|<Sheet\s|\buseSheet\(|\buseStands\(|\buseQuestion\(|\buseEscWindow\(|\bescCloses\(|\buseFloatWin\(|\buseBarFree\(|<OilConfirm\b|<UpchitConfirm\b|<MedClashConfirm\b|<DocConfirm\b|<AskCard\b|<SharedDeleteCard\b|<TakeOffCard\b/g
/** the frame marks in a source, in order: the mark, and the rest of its line */
export const framesIn = (src: string): { mark: string; line: string }[] =>
  [...src.matchAll(FRAME_RE)].map(m => ({ mark: m[0].trim().replace(/\($/, ''), line: src.slice(m.index!, src.indexOf('\n', m.index!) < 0 ? undefined : src.indexOf('\n', m.index!)) }))
const rep = (n: number, label: string): string[] => Array.from({ length: n }, () => label)
const DEF = 'no the hook\'s own definition'
const OWN = 'no the question component\'s own file — each use is counted where it is drawn'
const FRAMES: Record<string, string[]> = {
  'leavewar/ui/apprnote.ts': ['no a selector — what counts as a window opening over Approvals, which ends the decision note (round 15 step 4)'],
  'leavewar/ui/BidPicker.tsx': ['row lwsheet', 'in lwsheet', 'row lwshow', 'row lwshow', 'row lwsheet', 'in lwsheet', 'row lwsheet'],
  'leavewar/ui/Chrome.tsx': ['no the under-manned list — a list over its own scrim, a tap outside closes it (§3.2 (f))', 'no the Legend — a list over its own scrim, a tap outside closes it (§3.2 (f), H2)'],
  'leavewar/ui/ClosedNoteSheet.tsx': ['row lwsheet'],
  'leavewar/ui/CounterForm.tsx': ['row lwsheet'],
  'leavewar/ui/DayList.tsx': ['row lwsheet'],
  'leavewar/ui/EventSheet.tsx': ['row lwsheet', 'row lwsheet', 'in lwsheet'],
  'leavewar/ui/EventsSheet.tsx': ['row lwsheet'],
  'leavewar/ui/FlyRows.tsx': ['no the flying working-out — a peek a press outside closes (§3.2 (f))'],
  'leavewar/ui/GradesSheet.tsx': ['row lwsheet'],
  'leavewar/ui/ManningSheet.tsx': ['row lwsheet'],
  'leavewar/ui/Matrix.tsx': ['no a comment', 'no a selector — what counts as a window over the page', 'no an event\'s peek — a press outside closes it (§3.2 (f))'],
  'leavewar/ui/OilTracker.tsx': ['row lwsheet', 'row lwsheet'],
  'leavewar/ui/OpenDatesSheet.tsx': ['row lwsheet'],
  'leavewar/ui/OutcomeChips.tsx': ['no a selector — the window the posting already stands in, so its keys stay inside it (usePostingFocus; the posting sheet, pull request 852)'],
  'leavewar/ui/PersonWindow.tsx': ['row lwsheet'],
  'leavewar/ui/RemarksSheet.tsx': ['row lwsheet'],
  'leavewar/ui/ReqNameForm.tsx': ['row lwsheet'],
  'leavewar/ui/ReqPanel.tsx': ['row lwsheet'],
  'leavewar/ui/SelectSheet.tsx': ['row lwsheet', 'in lwsheet'],
  'leavewar/ui/SettingsSheet.tsx': ['row lwsheet'],
  'leavewar/ui/Sheet.tsx': ['no a comment', 'row lwsheet'],
  'leavewar/ui/WarSheet.tsx': ['row lwsheet'],
  'leavewar/ui/lwescape.ts': ['no how anything on the Leave War joins the Escape list — each window its own row', 'no the same, for what a component draws'],
  'leavewar/ui/select.ts': ['no a selector — what a press may start on'],
  'ui/AskCard.tsx': ['no a selector — the frames a card hangs in', DEF, 'no inside the hook\'s own body', 'no the card\'s own body — each use is counted where it is drawn'],
  /* G1-2a (chat 321): "Discard what you typed?" is the doors' own question, asked BEFORE anything closes and answered by the
     press itself (Discard or Keep editing) — never a window a door closes; its Escape is its Keep editing */
  'ui/DiscardCard.tsx': ['no the doors\' own question "Discard what you typed?" — answered by the press, never closed by a door (G1-2)'],
  'ui/AvailWindow.tsx': rep(3, 'row avail'),
  'ui/ChangesWindow.tsx': rep(4, 'row chg'),
  'ui/DateBox.tsx': rep(3, 'row datecal'),
  'ui/DateCal.tsx': ['no a calendar\'s month and year lists — in whatever window holds the calendar'],
  'ui/DayTplModal.tsx': rep(3, 'row daytpl'),
  'ui/DisplayPanel.tsx': ['no an opened line of Admin → Display — a row of its page (its own row, dispslide, counts what is slid in it)'],
  'ui/DocConfirm.tsx': rep(6, OWN),
  'ui/DocViewer.tsx': rep(7, 'row docview'),
  'ui/DraftsModal.tsx': rep(3, 'row drafts'),
  'ui/Drawer.tsx': ['row drawer', 'row sqnlist'],
  'ui/DutyTplModal.tsx': rep(3, 'row dutytpl'),
  'ui/FloatWindow.tsx': ['no a comment', 'no a comment', ...rep(5, 'no the movable windows\' frame — each window its own row, by its id (R2)')],
  'ui/InputWindow.tsx': ['row inputdlg', 'in inputedit', 'in inputdlg', 'in inputedit', 'in inputedit', 'in inputedit', 'in inputdlg', 'in inputedit', 'in inputedit', 'in inputedit', 'in inputedit', 'in inputedit', 'row inputdlg', 'row inputdlg', 'row inputdlg'],
  'ui/InputsCal.tsx': ['in inputsday', 'row icpick', 'no a run of dates picked by the keys — a mark of the page', 'in inputsday', 'in inputsday', 'row icpick', 'row icpick'],
  'ui/InputsPage.tsx': ['no the dates pop-up — a list a press outside closes (what is typed in its editor is the row defwin)', 'row oilrevise'],
  'ui/LogicPage.tsx': ['no the filter menu — a list a press outside closes'],
  'ui/MedClashConfirm.tsx': rep(6, OWN),
  'ui/MedMoveConfirm.tsx': rep(3, 'row medmove'),
  'ui/MedicalView.tsx': rep(2, 'row medcal'),
  'ui/Modals.tsx': [...rep(9, 'row daypop'),   // (the ninth, 27 Dec 26: the day details put away where a version's face cannot be drawn, A31)
    ...rep(8, 'row airpop'), ...rep(3, 'row insights')],
  'ui/OilConfirm.tsx': rep(6, OWN),
  'ui/OilWaitSheet.tsx': ['row oilwait', 'no the "Not added" bar while the keys are on it — a bar of the page'],
  'ui/SchedBoard.tsx': ['row boardmenus', ...rep(5, 'row cxdlg'), ...rep(6, 'row sortall')],
  'ui/SansCal.tsx': ['no the Highlight list — a list a press outside closes', 'no a run of dates picked by the keys — a mark of the page'],
  'ui/ScheduleInsightsMenu.tsx': ['row insmenu'],
  'ui/SharedDeleteCard.tsx': [OWN],
  'ui/TakeOffCard.tsx': [OWN],
  'ui/SquadronMenu.tsx': ['row sqnlist'],
  'ui/TypeLegend.tsx': ['in inputedit'],
  'ui/UpchitConfirm.tsx': rep(6, OWN),
  'ui/UsersFilter.tsx': ['no the filter\'s tick boxes on Admin → Users — a list a press outside closes'],
  'ui/UsersPanel.tsx': ['in addperson'],
  'ui/WaveTplModal.tsx': rep(3, 'row wavetpl'),
  'ui/WeekCal.tsx': rep(8, 'row weekcal'),
  'ui/armescape.ts': ['no an armed seat — Escape puts it down; no window'],
  'ui/barfree.ts': [DEF],
  'ui/floatwin.ts': [DEF],
  'ui/schedule-tab.ts': ['no a selector — what Tab passes over', 'no a selector — what Tab passes over'],
  'ui/sheetfocus.ts': [DEF, 'no inside the hook\'s own body', DEF, 'no inside the hook\'s own body', DEF, 'no inside the hook\'s own body', DEF, 'no inside the hook\'s own body', 'no inside the hook\'s own body', 'no inside the hook\'s own body'],
  'ui/topbits.tsx': ['no the bell\'s list — a list a press outside closes'],
}
/** what is wrong between the source's frames and a census: a file not in it, a count that moved, a label naming no row,
 *  a Leave War sheet whose label and show-only mark disagree, a file the census names that has no frame */
export function frameProblems(files: Record<string, string>, census: Record<string, string[]>, ids: ReadonlySet<string>): string[] {
  const out: string[] = []
  for (const [f, src] of Object.entries(files)) {
    const got = framesIn(src)
    if (!got.length) { if (f in census) out.push(`${f}: the census names a file with no frame`); continue }
    const want = census[f]
    if (!want) { out.push(`${f}: ${got.length} frame(s) no census entry maps — give each a row in ui/guard.ts GUARD_ROWS, or name it here with its reason`); continue }
    if (want.length !== got.length) { out.push(`${f}: ${got.length} frame(s), the census maps ${want.length} — give the new one a row in ui/guard.ts GUARD_ROWS, or name it here with its reason`); continue }
    got.forEach((g, i) => {
      const [kind, ...rest] = want[i]!.split(' ')
      const what = rest.join(' ')
      if (kind === 'row' || kind === 'in') { if (!ids.has(what)) out.push(`${f} #${i + 1} (${g.mark}): "${what}" is no row`) }
      else if (kind !== 'no' || !what) out.push(`${f} #${i + 1} (${g.mark}): "${want[i]}" is neither a row nor a reason`)
      if (g.mark === '<Sheet' && kind === 'row' && (what === 'lwshow') !== /\bshowOnly\b/.test(g.line))
        out.push(`${f} #${i + 1}: a Leave War sheet is lwshow exactly when it carries showOnly (D2740)`)
    })
  }
  for (const f of Object.keys(census)) if (!(f in files)) out.push(`${f}: the census names a file that is gone`)
  return out
}
const SRC_NOT_TRACKER = (): Record<string, string> => Object.fromEntries(srcFiles(SRC)
  .map(f => [f.slice(SRC.length + 1).replace(/\\/g, '/'), f] as const)
  .filter(([rel]) => !rel.startsWith('tracker/'))
  .map(([rel, f]) => [rel, readFileSync(f, 'utf8')]))

describe('R3 — every frame is counted, one by one (outside the Tracker)', () => {
  it('each frame mark, closing hook and question component in a non-test file is mapped, per file, to a row, the window it stands in, or a reason', () => {
    expect(frameProblems(SRC_NOT_TRACKER(), FRAMES, new Set(GUARD_ROWS.map(r => r.id)))).toEqual([])
  })
  it('exactly two Leave War sheets carry the show-only mark — a leave filed on the Inputs page and an OIL award (D2740)', () => {
    const marked = Object.entries(SRC_NOT_TRACKER()).flatMap(([f, src]) => framesIn(src).filter(g => g.mark === '<Sheet' && /\bshowOnly\b/.test(g.line)).map(g => `${f} ${/testid="([^"]+)"/.exec(g.line)?.[1]}`))
    expect(marked).toEqual(['leavewar/ui/BidPicker.tsx raptor-sheet', 'leavewar/ui/BidPicker.tsx award-sheet'])
  })
})

/* R8's list: the windows that close by themselves, each with the ruling that lets it (D2596, D2597). An id joins only in
   the commit that cites his answer. `trkinfo` is K1c's (TO_COME). */
const RULED_CLOSES: Record<string, string> = {
  avail: 'D2596 — "Who\'s available" only shows things',
  chg: 'D2596 — Changes only shows things',
  insights: 'D2597 — Insights only shows things',
  sansday: 'D2597 — a SANS day only shows things',
  lwday: 'D2597 — the Leave War\'s day panel only shows things',
  /* K1b, on his answers */
  days: 'D2654 E1 — the Calendar closes at a pick unless a form of it is half done',
  inputsset: 'D2654 E1 — an unchanged settings window beside the Calendar closes too',
  sansset: 'D2654 E1 — an unchanged settings window beside the Calendar closes too',
  lwshow: 'D2740 — of the Leave War\'s windows a leave filed on Inputs and an OIL award close by themselves',
  /* K1c, the Tracker — one row a window, each with the ruling that lets it */
  trkinfo: 'D2597 — a Tracker event\'s details (the ⓘ bubble) only shows things',
  trkpop: 'D2654 E2 — the Tracker\'s marking window closes, as today',
  trkdown: 'D2654 E4 — the Info panel\'s Down days close by themselves, in sight or behind the Flow chart tab',
  trkfail: 'D2654 E4 — the Info panel\'s Failures close by themselves, in sight or behind the Flow chart tab',
}
/* R8 WIDENED BY STEP KR (his D2825; the plan §8.2's "R8 widened"): a "window" or a "row" row now carries the close a door
   closes it by (R10, below), so "no other row carries one" became "neither the change not saved nor a 'no' row carries
   one" — the one refusal is never closed (D2594), and a 'no' row ends by its own `end` or not at all. What R8 was for is
   unchanged: a window that closes BY ITSELF at the press — a "closes" row, closed even by today's doors — only on his
   ruling. */
export function closesProblems(rows: readonly Pick<GuardRow, 'id' | 'counts' | 'close'>[], ruled: Record<string, string>): string[] {
  const out: string[] = []
  for (const r of rows) {
    if (r.counts === 'closes' && !r.close) out.push(`${r.id}: a "closes" row carries its closer`)
    if ((r.counts === 'unsaved' || r.counts === 'no') && r.close) out.push(`${r.id}: a "${r.counts}" row carries no closer`)
    if (r.counts === 'closes' && !(r.id in ruled)) out.push(`${r.id}: a window closes by itself only on his ruling`)
  }
  for (const id of Object.keys(ruled)) if (!rows.some(r => r.id === id && r.counts === 'closes')) out.push(`${id}: ruled to close by itself, but no "closes" row`)
  return out
}

describe('R8 — a window closes by itself only on his ruling', () => {
  it('every "closes" row carries a close, neither the change not saved nor a "no" row carries one, and the "closes" rows are exactly those his rulings name (widened by KR, D2825)', () => {
    expect(closesProblems(GUARD_ROWS, RULED_CLOSES)).toEqual([])
  })
})

/* R10 — STEP KR (his D2825, 27 Nov 26: the guard refuses nothing for open work — what is open closes, by its own way out;
   the plan docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md §2, §3, §8.1): a door closes every open row before
   it enters, so every row a door can find open — a window, a row being edited, a window that closes by itself — carries
   the close it is closed by. Read from the table, as R8 is; the "unsaved" row (the one refusal, D2594) and the "no" rows
   (the modes end by their own `end`, the rest never count) are not asked. One "window" row is left out by name: `trkask`,
   the Tracker's own unsaved-edits question, which a door never closes — D2825 keeps it, and a door asks it (the plan §3's
   table, its row "trkask: not closed — the question D2825 keeps"; §5 step 4). Nothing else may join that list without
   his ruling. (R8's "no other row carries one" is the plan §8.2's "R8 widened" — KR's to change, with this.) */
const NEVER_CLOSED: Record<string, string> = {
  trkask: 'D2825 keeps the Tracker\'s question about unsaved chart edits (D2627 A20) — a door asks it, never closes it',
}
export const closerMissing = (rows: readonly Pick<GuardRow, 'id' | 'counts' | 'close'>[]): string[] =>
  rows.filter(r => (r.counts === 'window' || r.counts === 'row' || r.counts === 'closes') && !(r.id in NEVER_CLOSED) && typeof r.close !== 'function').map(r => `${r.id} (${r.counts})`)
/* (Admin → Users' four rows — userrow, archrow, giveaccess, addperson — were owed by step KR-1b by name, KR-1a leaving that
   file to its section; KR-1b (chat A291, 5 Dec 26) handed each its close — the page's own silent closes, closeRow(),
   Give access's closeGive() and shutAdd, called with no argument (the plan §3's table, §10) — so the list went: none is
   owed now, and a row without its close fails R10.) */
describe('R10 — every row a door closes carries its closer (D2825, KR)', () => {
  it('every "window", "row" and "closes" row of GUARD_ROWS has a close (D2825) — none owed, Admin → Users\' four included (KR-1b)', () => {
    expect(closerMissing(GUARD_ROWS), 'a row a door closes lacks its close').toEqual([])
  })
  it('Admin → Users\' four rows each carry the close their page hands over while open (the plan §3, §10; KR-1b)', () => {
    for (const id of ['userrow', 'archrow', 'giveaccess', 'addperson']) {
      const r = GUARD_ROWS.find(x => x.id === id)
      expect([typeof r?.close, r?.handed], `${id}: a close, handed over by ui/UsersPanel.tsx`).toEqual(['function', true])
    }
  })
  it('the one row left out is a "window" row of the table, the Tracker\'s question, with its reason (D2825, D2627 A20)', () => {
    expect(Object.keys(NEVER_CLOSED).map(id => GUARD_ROWS.find(r => r.id === id)?.counts)).toEqual(['window'])
  })
  it('(the check\'s own test, true on any code) a planted window, row and closes row with no close are each reported; one with a close and the "unsaved" and "no" rows are not', () => {
    const f = () => {}
    expect(closerMissing([
      { id: 'w', counts: 'window' }, { id: 'r', counts: 'row' }, { id: 'c', counts: 'closes' },
      { id: 'ok', counts: 'window', close: f }, { id: 'u', counts: 'unsaved' }, { id: 'n', counts: 'no' },
    ] as any)).toEqual(['w (window)', 'r (row)', 'c (closes)'])
  })
})

describe('R7 — the scans catch a planted window', () => {
  it('R1\'s scan: a new `export let` in state/view.ts is reported', () => {
    const planted = read('state/view.ts') + '\nexport let NEWWIN: any = null\n'
    expect(unlistedFlags(planted, GUARD_ROWS, NOT_A_WINDOW)).toEqual(['NEWWIN'])
  })
  it('R1\'s scan: a new `export let` in ui/pops.ts is reported', () => {
    const planted = read('ui/pops.ts') + '\nexport let SECONDWIN = false\n'
    expect(unlistedFlags(planted, GUARD_ROWS, NOT_A_WINDOW)).toEqual(['SECONDWIN'])
  })
  it('R2\'s scan: a second <FloatWin> in a listed file is reported; a bystander is not', () => {
    const planted = read('ui/DaysWindow.tsx') + '\nconst X = () => <FloatWin id="newwin" title="New" onClose={() => {}}><p>x</p></FloatWin>\n'
    const ids = floatIdsIn(planted)
    expect(ids).toContain('newwin')
    expect(ids.filter(id => !(id in FLOAT_WHERE))).toEqual(['newwin'])
    expect(floatIdsIn('<FloatWin id="timing" bystander title="t" onClose={() => {}}><i /></FloatWin>')).toEqual([])
    expect(floatIdsIn('<FloatWin id={someId} title="t" onClose={() => {}}><i /></FloatWin>'), 'an id R2 cannot read is reported, never skipped').toEqual(['(an id that is not a plain string)'])
  })
  it('R3\'s scan: a second dialog in Modals.tsx, a second <OilConfirm in a page file, a sheet marked show-only without his ruling and a new file with a frame are each reported', () => {
    const files = SRC_NOT_TRACKER()
    const ids = new Set(GUARD_ROWS.map(r => r.id))
    const plant = (f: string, extra: string) => frameProblems({ ...files, [f]: files[f] + extra }, FRAMES, ids)
    expect(plant('ui/Modals.tsx', '\nconst X = () => <div className="modal" id="newModal" />\n'))
      .toEqual(['ui/Modals.tsx: 21 frame(s), the census maps 20 — give the new one a row in ui/guard.ts GUARD_ROWS, or name it here with its reason'])
    expect(plant('ui/InputsPage.tsx', '\nconst Y = () => <OilConfirm who="x" />\n'))
      .toEqual(['ui/InputsPage.tsx: 3 frame(s), the census maps 2 — give the new one a row in ui/guard.ts GUARD_ROWS, or name it here with its reason'])
    const marked = files['leavewar/ui/BidPicker.tsx']!.replace('<Sheet testid="postin-sheet"', '<Sheet showOnly testid="postin-sheet"')
    expect(frameProblems({ ...files, 'leavewar/ui/BidPicker.tsx': marked }, FRAMES, ids))
      .toEqual(['leavewar/ui/BidPicker.tsx #7: a Leave War sheet is lwshow exactly when it carries showOnly (D2740)'])
    expect(frameProblems({ ...files, 'ui/NewPop.tsx': 'export const P = () => <div role="dialog" />\n' }, FRAMES, ids))
      .toEqual(['ui/NewPop.tsx: 1 frame(s) no census entry maps — give each a row in ui/guard.ts GUARD_ROWS, or name it here with its reason'])
  })
  it('R8\'s check: a "closes" row not ruled, a closer on the change not saved or on a "no" row, and a ruled id with no row are each reported; a closer on a window is not (widened by KR)', () => {
    const rows = [...GUARD_ROWS, { id: 'newshow', counts: 'closes' as const, close: () => {} }]
    expect(closesProblems(rows as any, RULED_CLOSES)).toEqual(['newshow: a window closes by itself only on his ruling'])
    /* (a refusing row given a closer — K1a planted it on `days`, which closes by itself since K1b on his D2654 E1, then
       on `everywd`, a window, which carries one since KR (D2825): planted now on the one refusal and on a 'no' row) */
    const withCloser = GUARD_ROWS.map(r => r.id === 'unsaved' || r.id === 'belllist' ? { ...r, close: () => {} } : r)
    expect(closesProblems(withCloser, RULED_CLOSES)).toEqual(['belllist: a "no" row carries no closer', 'unsaved: a "unsaved" row carries no closer'])
    expect(closesProblems(GUARD_ROWS.map(r => r.id === 'everywd' ? { ...r, close: () => {} } : r), RULED_CLOSES), 'a window with its close: nothing to report').toEqual([])
    /* (K1a planted this as `trkinfo`, which K1c builds: a made-up id stands in) */
    expect(closesProblems(GUARD_ROWS, { ...RULED_CLOSES, trknew: 'D2597' })).toEqual(['trknew: ruled to close by itself, but no "closes" row'])
  })
  it('R4\'s scans (K1c): a new state reset in endSession, a second window drawn in Modals.jsx, an Info-panel window without its mark, a window of the table no frame draws and a closing state with no row are each reported', () => {
    const core = read(TRK_CORE)
    const reset = core.replace('  sessionSerial++;\n', '  sessionSerial++;\n  newWin = null;\n')
    expect(reset, 'the premise: planted').not.toBe(core)
    expect(unlistedResets(reset)).toEqual(['newWin'])
    const files = TRK_FILES()
    expect(trkFrameProblems({ ...files, 'tracker/components/Modals.jsx': files['tracker/components/Modals.jsx'] + '\nconst X = () => <div className="modal" id="newModal" />\n' }, TRK_FRAMES, trkTable(core)))
      .toEqual(['tracker/components/Modals.jsx: 8 frame(s), the census maps 7 — give the new one an id in core.js TRK_WINDOWS, or name it here with its reason'])
    const unmarked = core.replace(`{ id: 'lullCopy', open: () => !!lullCopy, counts: 'window', panel: 'info' }`, `{ id: 'lullCopy', open: () => !!lullCopy, counts: 'window' }`)
    expect(unmarked, 'the premise: planted').not.toBe(core)
    expect(trkFrameProblems(files, TRK_FRAMES, trkTable(unmarked))).toEqual(['tracker/components/SidePanel.jsx #2: lullCopy is drawn in the Info panel and carries no panel: \'info\''])
    const added = core.replace(`  { id: 'arrangeMode',`, `  { id: 'newBox', open: () => false, counts: 'window' },\n  { id: 'arrangeMode',`)
    expect(trkFrameProblems(files, TRK_FRAMES, trkTable(added))).toEqual(['newBox: a window of TRK_WINDOWS no frame the census maps draws'])
    const closing = core.replace(`{ id: 'editId', open: () => editId != null, counts: 'window' }`, `{ id: 'editId', open: () => editId != null, counts: 'closes' }`)
    expect(trkClosesProblems(trkTable(closing))).toEqual(['editId: a Tracker window that closes by itself has no row of its own in ui/guard.ts with his ruling'])
  })
})

/* ---- R4 — THE TRACKER'S LIST IS WHOLE (§3.4; K1c) ----
   The Tracker's windows are module state in tracker/app/core.js, read by ui/guard.ts on the bridge (tracker/role.js) from
   one read-only table, TRK_WINDOWS. Read from the source: (a) every module-level name endSession()'s body resets is an id of
   the table, or in this test's own list of what is not a window, with its reason — and an id it ends without naming
   (its questions, the bubble) is ended there by the call named; (b) every frame drawn under src/tracker/ — R3's marks, and
   the Tracker's own `.pop`, `.lullcal` and the Show All panel — is counted per file and mapped to an id (R3's census leaves
   src/tracker/ out: the Tracker's frames are held here, with its list); (c) each id drawn inside SidePanel.jsx — the Info
   panel — carries `panel: 'info'`, and no other does; (d) each window of the table is drawn by a frame the census maps,
   but the bubble, which core.js draws itself; (e) each id that closes by itself has its row in ui/guard.ts (R8 cites the
   ruling). */
const TRK_CORE = 'tracker/app/core.js'
type TrkWin = { id: string; counts: string; panel?: string }
/** the table, read from core.js's source: each `{ id: '…', open: …, counts: '…'(, panel: '…')? }` line of TRK_WINDOWS */
export function trkTable(src: string): TrkWin[] {
  const at = src.indexOf('export const TRK_WINDOWS = Object.freeze([')
  if (at < 0) return []
  const body = src.slice(at, src.indexOf(']);', at))
  return [...body.matchAll(/\{ id: '(\w+)', open: [^\n]*?, counts: '(\w+)'(?:, panel: '(\w+)')? \}/g)].map(m => ({ id: m[1]!, counts: m[2]!, ...(m[3] ? { panel: m[3] } : {}) }))
}
/** the names endSession()'s body assigns (`name = …`, `name++`), its comments left out */
export function endSessionResets(src: string): string[] {
  const at = src.indexOf('function endSession() {')
  if (at < 0) return ['(no endSession() found)']
  let i = src.indexOf('{', at), depth = 0, end = i
  for (; end < src.length; end++) { if (src[end] === '{') depth++; else if (src[end] === '}' && --depth === 0) break }
  const body = src.slice(i + 1, end).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')
  return [...new Set([...body.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*(?:=(?![=>])|\+\+|--)/g)].map(m => m[1]!))]
}
/* THE STATES endSession() RESETS THAT ARE NO WINDOW, each with its reason */
const NOT_A_TRK_WINDOW: Record<string, string> = {
  sessionSerial: 'the session\'s own counter — a job of the last session stops at its next question',
  undoStack: 'the chart editor\'s Undo list — the person leaving\'s', redoStack: 'its Redo list',
  popDoneDate: 'the marking window\'s "Done on" day — part of `pop`', popFailDate: 'its "Failed on" day — part of `pop`',
  popMsg: 'its one line of refusal — part of `pop`, cleared with it',
  kbdShown: 'the keyboard\'s ring on the chart', popByKey: 'the marking window opened from the keyboard — part of `pop`',
  infoByKey: 'the details editor opened from the keyboard — part of `infoId`', kbdCame: 'where the keyboard came from on the chart',
  saveStat: 'the bar\'s save words', arrangeFlips: 'a counter of Edit chart layout\'s turns',
  connectSrc: 'Edit chart layout\'s half-made link — inside the mode', drawing: 'its line being drawn — inside the mode',
  selBalls: 'its selection — inside the mode', tool: 'its tool', view: 'its canvas\'s pan and zoom',
  hintFlash: 'a passing hint line over the chart', searchHit: 'the search\'s ring', searchQ: 'the search\'s words',
  searchCount: 'the search\'s count', searchAt: 'the search\'s place', searchHits: 'the search\'s finds',
}
/* the ids endSession() ends without naming them, and the call it ends each by */
const ENDED_BY_CALL: Record<string, string> = { dlg: 'dlgCancelAll()', bubble: 'hideDetailBubble()' }
export const unlistedResets = (src: string): string[] => {
  const ids = new Set(trkTable(src).map(w => w.id))
  return endSessionResets(src).filter(n => !ids.has(n) && !(n in NOT_A_TRK_WINDOW))
}
/* the frame marks of the Tracker: R3's, and the Tracker's own pop-up classes */
const TRK_FRAME_RE = new RegExp(FRAME_RE.source + '|className="pop"|className="lullcal|id="showAllPanel"', 'g')
const trkFramesIn = (src: string): string[] => [...src.matchAll(TRK_FRAME_RE)].map(m => m[0].trim().replace(/\($/, ''))
/* THE TRACKER'S FRAMES, per file, in source order: `trk <id>` — drawn from that TRK_WINDOWS state; `no <reason>` */
const TRK_FRAMES: Record<string, string[]> = {
  'tracker/app/core.js': ['no an event\'s details he opened himself — a note, Escape puts it away'],
  'tracker/components/useTrkWindow.js': ['no how the Tracker\'s windows join the app\'s Escape list — each window its own id'],
  'tracker/components/FlexSettings.jsx': ['trk flexWinOpen', 'trk flexWinOpen', 'trk flexWinOpen'],
  'tracker/components/Header.jsx': ['no a menu of the bar — a list, a press outside closes it (§3.2 (g))', 'no Find on a narrow screen — the search strip', 'no its matches — a list'],
  'tracker/components/Legend.jsx': ['no the Legend — a list, a press outside closes it (§3.2 (g))', 'no the Legend — a list, a press outside closes it (§3.2 (g))'],
  'tracker/components/Modals.jsx': ['trk dlg', 'trk dlg', 'trk dlg', 'trk editId', 'trk infoId', 'trk ordMode', 'trk copyOpen'],
  'tracker/components/Pop.jsx': ['trk pop', 'trk pop'],
  'tracker/components/ShowAllPanel.jsx': ['trk showAllOpen', 'trk showAllOpen'],
  'tracker/components/SidePanel.jsx': ['trk lullPick', 'trk lullCopy', 'trk failLog', 'trk downLog', 'trk downLog'],
}
const PANEL_FILE = 'tracker/components/SidePanel.jsx'
/* drawn by core.js itself, never by a component: the bubble's one element on the page body (showDetailBubble) */
const DRAWN_BY_CORE = ['bubble']
export function trkFrameProblems(files: Record<string, string>, census: Record<string, string[]>, table: TrkWin[]): string[] {
  const out: string[] = []
  const byId = new Map(table.map(w => [w.id, w]))
  const drawn = new Set<string>()
  for (const [f, src] of Object.entries(files)) {
    const got = trkFramesIn(src)
    if (!got.length) { if (f in census) out.push(`${f}: the census names a file with no frame`); continue }
    const want = census[f]
    if (!want) { out.push(`${f}: ${got.length} frame(s) no census entry maps — give each an id in core.js TRK_WINDOWS, or name it here with its reason`); continue }
    if (want.length !== got.length) { out.push(`${f}: ${got.length} frame(s), the census maps ${want.length} — give the new one an id in core.js TRK_WINDOWS, or name it here with its reason`); continue }
    want.forEach((w, i) => {
      const [kind, ...rest] = w.split(' ')
      const what = rest.join(' ')
      if (kind === 'trk') {
        const win = byId.get(what)
        if (!win) { out.push(`${f} #${i + 1} (${got[i]}): "${what}" is no id of TRK_WINDOWS`); return }
        drawn.add(what)
        if (f === PANEL_FILE && win.panel !== 'info') out.push(`${f} #${i + 1}: ${what} is drawn in the Info panel and carries no panel: 'info'`)
        if (f !== PANEL_FILE && win.panel === 'info') out.push(`${f} #${i + 1}: ${what} carries panel: 'info' but is drawn outside the Info panel`)
      } else if (kind !== 'no' || !what) out.push(`${f} #${i + 1} (${got[i]}): "${w}" is neither an id nor a reason`)
    })
  }
  for (const f of Object.keys(census)) if (!(f in files)) out.push(`${f}: the census names a file that is gone`)
  /* (read only once every file maps: a file whose count moved maps none of its frames) */
  if (!out.length) for (const w of table) if (w.counts !== 'no' && !drawn.has(w.id) && !DRAWN_BY_CORE.includes(w.id)) out.push(`${w.id}: a window of TRK_WINDOWS no frame the census maps draws`)
  return out
}
/* each TRK_WINDOWS state that closes by itself, and its row in ui/guard.ts (R8's list cites the ruling) */
const TRK_CLOSE_ROW: Record<string, string> = { bubble: 'trkinfo', pop: 'trkpop', downLog: 'trkdown', failLog: 'trkfail' }
export function trkClosesProblems(table: TrkWin[]): string[] {
  const out: string[] = []
  for (const w of table) {
    const rowId = TRK_CLOSE_ROW[w.id]
    if (w.counts === 'closes' && !(rowId && GUARD_ROWS.some(r => r.id === rowId && r.counts === 'closes') && rowId in RULED_CLOSES))
      out.push(`${w.id}: a Tracker window that closes by itself has no row of its own in ui/guard.ts with his ruling`)
    if (w.counts !== 'closes' && rowId) out.push(`${w.id}: has a closing row but its table counts it '${w.counts}'`)
  }
  for (const id of Object.keys(TRK_CLOSE_ROW)) if (!table.some(w => w.id === id)) out.push(`${id}: a closing row for a state the table no longer has`)
  return out
}
const TRK_FILES = (): Record<string, string> => Object.fromEntries(srcFiles(join(SRC, 'tracker'))
  .map(f => [f.slice(SRC.length + 1).replace(/\\/g, '/'), readFileSync(f, 'utf8')] as const))

describe('R4 — the Tracker\'s list is whole (K1c)', () => {
  it('the table is read from core.js: one id each, every count a known one; its modes are Edit chart layout, Details mode and the tools set', () => {
    const t = trkTable(read(TRK_CORE))
    expect(t.length, 'TRK_WINDOWS read from the source').toBeGreaterThan(10)
    expect(new Set(t.map(w => w.id)).size).toBe(t.length)
    for (const w of t) expect(['window', 'closes', 'no'], w.id).toContain(w.counts)
    expect(t.filter(w => w.counts === 'no').map(w => w.id)).toEqual(['arrangeMode', 'showDetails', 'toolsOpen'])
  })
  it('every module-level name endSession() resets is an id of TRK_WINDOWS or named in this test\'s list with its reason; an id ended by a call is ended there by that call', () => {
    const core = read(TRK_CORE)
    expect(unlistedResets(core), 'a state endSession() resets that is neither a TRK_WINDOWS id nor named here as no window — give it an id in core.js TRK_WINDOWS, or name it here with its reason').toEqual([])
    const resets = endSessionResets(core)
    expect(Object.keys(NOT_A_TRK_WINDOW).filter(n => !resets.includes(n)), 'a name in the list endSession() no longer resets').toEqual([])
    const lets = new Set([...core.matchAll(/(?:^|;[ \t]*)(?:export )?let ([^;\n]+)/gm)].flatMap(m => [...m[1]!.matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*(?==|,|$)/g)].map(x => x[1]!)))
    expect(resets.filter(n => !lets.has(n)), 'each is a module-level `let`').toEqual([])
    const t = trkTable(core)
    for (const w of t) {
      if (resets.includes(w.id)) continue
      expect(ENDED_BY_CALL[w.id], `${w.id}: endSession() neither resets it by name nor names the call that ends it`).toBeTruthy()
      expect(core.slice(core.indexOf('function endSession() {'), core.indexOf('function endSession() {') + 3000)).toContain(ENDED_BY_CALL[w.id]!)
    }
  })
  it('every frame under src/tracker/ is counted per file and mapped to a TRK_WINDOWS id or a reason; the Info panel\'s ids carry panel: \'info\', no other does; every window of the table is drawn', () => {
    expect(trkFrameProblems(TRK_FILES(), TRK_FRAMES, trkTable(read(TRK_CORE)))).toEqual([])
    expect(trkTable(read(TRK_CORE)).filter(w => w.panel === 'info').map(w => w.id).sort()).toEqual(['downLog', 'failLog', 'lullCopy', 'lullPick'])
  })
  it('R3 and R4 between them read every source file: the files R3\'s census leaves out are exactly src/tracker/\'s, which R4 reads', () => {
    const all = srcFiles(SRC).map(f => f.slice(SRC.length + 1).replace(/\\/g, '/'))
    const r3 = new Set(Object.keys(SRC_NOT_TRACKER())), r4 = new Set(Object.keys(TRK_FILES()))
    expect(all.filter(f => !r3.has(f) && !r4.has(f))).toEqual([])
    expect([...r4].every(f => f.startsWith('tracker/') && !r3.has(f))).toBe(true)
  })
  it('each Tracker window that closes by itself has its own row in ui/guard.ts, and R8\'s list cites his ruling for it', () => {
    expect(trkClosesProblems(trkTable(read(TRK_CORE)))).toEqual([])
    expect(trkTable(read(TRK_CORE)).filter(w => w.counts === 'closes').map(w => w.id)).toEqual(['pop', 'bubble', 'downLog', 'failLog'])
  })
})

/* ================= R5 (b), (c), (d) — THE PAGE DOOR AND THE BELL'S KINDS (step K6 — the plan §4.5) =================
   Read from the source, as R1–R4 are. (b) no file but state/store.ts reaches the page change past its door. (c) every call
   of the door has its kind, written here with its reason — a forgotten `then` (a window opened after the door answered
   no), a forgotten ask-first line, or a new caller nobody weighed fails here. (d) every notice kind has a tap written for
   it in ui/topstate.ts LINE_KINDS. */
const SRC_EXT = /\.(ts|tsx|js|jsx)$/
function doorSrcFiles(dir: string = SRC, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) { if (name !== 'node_modules' && name !== 'test-support') doorSrcFiles(p, out) }
    else if (SRC_EXT.test(name) && !/\.test\.|\.spec\.|\.d\.ts$/.test(name)) out.push(p)
  }
  return out
}
/* a kit for tests that sits beside the tests that use it (ui/schedpage-testkit.tsx, main's): it takes the test runner's own
   hooks, so it is not the app's; the check below holds that no file of the app takes one in */
const isKit = (raw: string) => /from\s*['"]vitest['"]/.test(uncomment(raw))
const relOf = (abs: string) => abs.slice(SRC.length + 1).split('\\').join('/')
/* comments blanked, line breaks kept (a call in a comment is not a call) */
const uncomment = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1')
it('T-B12 every Sheet dropped by a restore counts lost edits and closes at sign-out', () => {
  const sheets = srcFiles(SRC).flatMap(file =>
    [...uncomment(readFileSync(file, 'utf8')).matchAll(/<Sheet\s(?:[^>{]|\{[^}]*\})*>/g)]
      .filter(([tag]) => /\bgoesAt="restore"/.test(tag))
      .map(([tag]) => ({ file, tag })))
  expect(sheets.length).toBeGreaterThan(0)
  for (const { file, tag } of sheets) {
    expect(tag, file).toMatch(/\blost=\{/)
    expect(tag, file).toMatch(/\bcloseOnSignOut(?=\s|>)/)
  }
})

/* the module an import names, as a path under src/ with no extension */
function importsOf(rel: string, src: string): { names: string[]; ns: string | null; mod: string }[] {
  const out: { names: string[]; ns: string | null; mod: string }[] = []
  const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : ''
  const resolve = (spec: string) => {
    if (!spec.startsWith('.')) return spec
    const parts = (dir ? dir.split('/') : [])
    for (const seg of spec.split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg) }
    return parts.join('/').replace(SRC_EXT, '')
  }
  for (const m of src.matchAll(/(?:import|export)\s*(?:type\s*)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    out.push({ names: m[1]!.split(',').map(x => x.trim().split(/\s+as\s+/)[0]!.replace(/^type\s+/, '')).filter(Boolean), ns: null, mod: resolve(m[2]!) })
  }
  for (const m of src.matchAll(/import\s*\*\s*as\s*(\w+)\s*from\s*['"]([^'"]+)['"]/g)) out.push({ names: [], ns: m[1]!, mod: resolve(m[2]!) })
  return out
}
/** R5 (b): what in this file reaches state/view.ts setPage — a named import of it, or a call through a namespace */
export function viewSetPageReaches(rel: string, raw: string): string[] {
  if (rel === 'state/store.ts' || rel === 'state/view.ts') return []
  const src = uncomment(raw)
  const hits: string[] = []
  for (const im of importsOf(rel, src)) {
    if (im.mod !== 'state/view') continue
    if (im.names.includes('setPage')) hits.push(`${rel}: imports setPage from state/view`)
    if (im.ns && new RegExp(`\\b${im.ns}\\.setPage\\b`).test(src)) hits.push(`${rel}: calls ${im.ns}.setPage`)
  }
  return hits
}

type DoorKind = 'last' | 'then' | 'answer' | 'asks first'
/* every call of the page door outside state/store.ts, as built (the plan §4.5's table — sixteen calls of setPage and the
   holiday line's ownSquadronFirst; since K7b fifteen, snapView's call moved to the Undo's own stepPage). `at` — words of the call's own line that find it; `fn` — the
   function that must ask first (for 'asks first', the one that sets a mark before the page; since KR-4 also a 'then' call
   whose function asked first before it moved its marks onto the then) */
const DOOR_CENSUS: { file: string; at: string; kind: DoorKind; fn?: string; why: string }[] = [
  { file: 'ui/Shell.tsx', at: 'const nav = (p: string) => { setPage(p)', kind: 'last', why: 'a tab: only the pages the squadron in view offers are drawn (row 14)' },
  /* (G1-3b re-pointed its words — the Fable check's F2: the menu closes once the card is answered, else at once) */
  { file: 'ui/Drawer.tsx', at: 'const go = () => { const r = setPage(p)', kind: 'last', why: 'a ☰ page: only offered pages are drawn; the menu closed once the card is answered, else at once (F2)' },
  { file: 'ui/Login.tsx', at: 'setPage(back)', kind: 'last', why: 'his home just entered at the sign-in: every page of it is offered' },
  /* main's Power Apps sign-in (the hosting trial, brought into the batch 11 Dec 26, chat 361): the same reopen step as the
     sign-in card's, through the store's door */
  { file: 'powerapps/signin.ts', at: 'setPage(back)', kind: 'last', why: 'his home just entered at the Power Apps sign-in: every page of it is offered' },
  /* (G1-3 re-pointed its words: the call now carries Logout's answer — R11 row 14 — its kind unchanged) */
  { file: 'ui/logout.ts', at: "setPage('tracker', discard", kind: 'last', why: 'guarded by pageOffered on the same line' },
  { file: 'probe-bridge.ts', at: 'w.setPage = (p: string) => { setPage(p)', kind: 'last', why: 'the developer\'s browser tests only' },
  /* (G1-3b: the toast moved onto the door's then — row 7, the Fable check's F9 — so it is said only once Help is shown) */
  /* (the three rows' call text re-pointed at G1-fix7: the bell's presses hand their `still` — each row's kind unchanged) */
  { file: 'ui/topstate.ts', at: "setPage('help', { door: 'bell', still: () => me() === who && bugAlert() }, () =>", kind: 'then', why: 'the bell\'s bug alert: Help is always offered; its toast on the door\'s then' },
  /* (G1-fix3 item 4 re-pointed its words: the call now carries the answer of the war switch's ask before it — its kind unchanged) */
  { file: 'ui/interactions.ts', at: "setPage('leavewar', pass); notify()", kind: 'last', why: '"make a period" needs canEditSched(), false on a squadron he only views, so its page is always offered' },
  { file: 'leavewar/sync.ts', at: "if (CURPAGE !== 'inputs') setPage('inputs')", kind: 'last', why: 'openInputsPage: nothing after the page but a redraw' },
  /* (re-pointed at G1-5 — his D3446, card 156 part 1: the press asks first, so what it sets moved onto the door's then) */
  { file: 'ui/WelcomeBack.tsx', at: "setPage('quals', {}, () =>", kind: 'then', why: 'the card is drawn only on his own squadron (§18.5), where Quals is offered: its gate stands before the call (checked below); his card seen and his row outlined on the door\'s then' },
  { file: 'ui/topstate.ts', at: "setPage('inputs', opts, waited =>", kind: 'then', why: 'openInputOnPage: the Input window opens on the door\'s then' },
  { file: 'leavewar/sync.ts', at: "setPage('inputs', {}, () =>", kind: 'then', why: 'openInputWindow: the clash note\'s window on the door\'s then' },
  { file: 'ui/topstate.ts', at: "ownSquadronFirst({ door: 'line', ...o }, () =>", kind: 'then', why: 'a holiday\'s line: the OIL list once his own squadron is in view' },
  /* (step KR-4 — the Fable check of its brief, F2: the page door can stop after its ask passed, so these four set what they
     set on the door's then, no longer before the page; each still asks first — `fn`, checked as before) */
  /* (G1-3b: the undrawn mark in the SANS reminder's own literal, and the three helpers hand on what their caller passes —
     the Fable check's F4, F7 — their words re-pointed, their kinds unchanged) */
  { file: 'ui/topstate.ts', at: "setPage('inputs', { door: 'line', ...o }, () =>", kind: 'then', fn: 'openNotice', why: 'his SANS reminder: the line read, the list closed, the tab, month and day set on the door\'s then — openNotice asks first' },
  { file: 'ui/adminopen.ts', at: "setPage('admin', pass, () =>", kind: 'then', fn: 'openAdminUsers', why: 'the Users intent (and the caller\'s marks) on the door\'s then' },
  { file: 'leavewar/sync.ts', at: "setPage('leavewar', pass, () => { go()", kind: 'then', fn: 'openWarAt', why: 'the war selected, Approvals and Balances put away, the ring asked for, on the door\'s then' },
  { file: 'leavewar/sync.ts', at: "setPage('leavewar', o, () => { askNewWar", kind: 'then', fn: 'openNewPeriod', why: 'the new-period ask left on the door\'s then' },
  /* (K7b: snapView asks the Undo's own door, stepPage — the same question, the page set with no notify of its own, so the
     landing enters his own squadron on the step's own notify, after its writes; still an 'answer', its then only on went) */
  /* (re-pointed at G1-4 — his D3413 137 A: the call now carries his answer from the Undo's hook; its kind unchanged) */
  { file: 'state/undo-wire.ts', at: "stepPage(land.primary, answered ? { discard: [...answered] } : {}) !== 'went'", kind: 'answer', why: 'snapView: the landing\'s then only on went (row 13 — no road reaches it); the step\'s own door, so the landing comes after the step\'s writes (K7b)' },
]
/** R5 (c): every call of the page door (setPage, ownSquadronFirst and — K7b — the Undo's own stepPage, imported from
 *  state/store) in a file, by its line */
export function doorCalls(rel: string, raw: string): string[] {
  if (rel === 'state/store.ts') return []
  const src = uncomment(raw)
  const names = new Set<string>()
  for (const im of importsOf(rel, src)) if (im.mod === 'state/store') for (const n of im.names) if (n === 'setPage' || n === 'ownSquadronFirst' || n === 'stepPage') names.add(n)
  if (!names.size) return []
  const re = new RegExp(`(^|[^.\\w])(${[...names].join('|')})\\(`)
  return src.split('\n').filter(l => !/^\s*(import|export)\b/.test(l) && re.test(l)).map(l => l.trim())
}
/* the body of a function declared in `src`, its braces included (null where none) */
function fnBody(src: string, name: string): string | null {
  const at = src.search(new RegExp(`function\\s+${name}\\s*\\(`))
  if (at < 0) return null
  let i = src.indexOf('(', at), depth = 0
  for (; i < src.length; i++) { if (src[i] === '(') depth++; else if (src[i] === ')' && --depth === 0) break }
  let b = src.indexOf('{', i)
  /* (a return type in braces is not the body: none of the functions read here has one) */
  const start = b
  for (depth = 0; b < src.length; b++) { if (src[b] === '{') depth++; else if (src[b] === '}' && --depth === 0) break }
  return src.slice(start, b + 1)
}
const firstStatement = (body: string) => body.slice(1).trim().split('\n')[0]!.trim()
function censusProblems(files: Record<string, string>): string[] {
  const out: string[] = []
  const found: { file: string; line: string }[] = []
  for (const [rel, raw] of Object.entries(files)) for (const line of doorCalls(rel, raw)) found.push({ file: rel, line })
  for (const f of found) {
    const hits = DOOR_CENSUS.filter(c => c.file === f.file && f.line.includes(c.at))
    if (hits.length !== 1) out.push(`${f.file}: "${f.line}" — ${hits.length ? 'matched twice' : 'not in the census: say its kind'}`)
  }
  for (const c of DOOR_CENSUS) {
    const hits = found.filter(f => f.file === c.file && f.line.includes(c.at))
    if (hits.length !== 1) { out.push(`census "${c.at}" (${c.file}) — ${hits.length} calls found`); continue }
    const line = hits[0]!.line
    const after = line.slice(line.indexOf(c.at) + c.at.length)
    if (c.kind === 'then' && !/=>/.test(c.at + after)) out.push(`${c.file}: "${c.at}" hands the door no then`)
    if (c.kind === 'answer' && !/(!==|===)\s*'went'/.test(line)) out.push(`${c.file}: "${c.at}" does not test the door's answer`)
    if (c.fn) {
      const body = fnBody(uncomment(files[c.file] ?? ''), c.fn!)
      if (!body) { out.push(`${c.file}: no function ${c.fn}`); continue }
      if (c.fn === 'openNotice') {
        /* the ask before the list is closed and before any line is read — but the read of a kind LINE_KINDS does not know,
           which opens nothing (its own line, before the ask); and, since U2's first fix round (fix 7, the host's addition
           agreed with chat 204), the read of a squadron's Plan line about a man with no row there, which opens nothing
           either and is asked before the squadron is entered (its own line, `kindOf(n) === 'sqplan' && !planRow(n)`); and, since
           KR's FULL check (FX1 — the walk's W52), every other line that opens nothing — an input's line whose input is gone,
           a posting line whose man is gone — asked the same way before the squadron is entered (its own line,
           `lineOpensNothing(n)`) */
        const ask = body.search(/ownPageRefused\(page, 'line', o, again\)/), close = body.search(/setBellList\(/)
        /* (and the line that only defines `read` — the mark plus Display's slide dropped, his D3363 — which marks nothing
           where it stands) */
        const opensNothing = (l: string) => /^\s*const read = /.test(l) || /!LINE_KINDS\[kindOf\(n\)\]/.test(l) || /kindOf\(n\) === 'sqplan' && !planRow\(n\)/.test(l) || /lineOpensNothing\(n\)/.test(l)
        const readsBefore = ask < 0 ? [] : body.slice(0, ask).split('\n').filter(l => /markNoticeRead\(|\bread\(\)/.test(l) && !opensNothing(l))
        if (ask < 0 || close < 0 || ask > close || readsBefore.length) out.push(`${c.file}: ${c.fn} does not ask the page door before it marks a line read`)
      } else if (!/^if \(ownPageRefused\('[a-z]+'\)\) return\b/.test(firstStatement(body))) {
        out.push(`${c.file}: ${c.fn}'s first statement is not its ownPageRefused line ("${firstStatement(body)}")`)
      }
    }
  }
  return out
}
const srcAndKits = (): Record<string, string> => Object.fromEntries(doorSrcFiles().map(p => [relOf(p), readFileSync(p, 'utf8')]))
const allSrc = (): Record<string, string> => Object.fromEntries(Object.entries(srcAndKits()).filter(([, raw]) => !isKit(raw)))

describe('R5 (b) — no file but state/store.ts reaches the page change past its door', () => {
  it('no non-test file imports setPage from state/view or calls it through a namespace of state/view (the test kit aside)', () => {
    expect(Object.entries(allSrc()).flatMap(([rel, raw]) => viewSetPageReaches(rel, raw))).toEqual([])
  })
  it('a kit for tests, left out of these scans, is taken in by no file of the app', () => {
    const kits = Object.entries(srcAndKits()).filter(([, raw]) => isKit(raw)).map(([rel]) => rel.replace(SRC_EXT, ''))
    expect(kits).toContain('ui/schedpage-testkit')
    expect(Object.entries(allSrc()).flatMap(([rel, raw]) => importsOf(rel, uncomment(raw)).filter(im => kits.includes(im.mod)).map(im => `${rel}: ${im.mod}`))).toEqual([])
  })
  it('(the scanner\'s own check, true on any code) the scan catches a planted reach: a named import, an aliased one, a namespace call; a comment is not one', () => {
    expect(viewSetPageReaches('ui/x.tsx', "import { notify } from '../state/store'\nimport { CURPAGE, setPage } from '../state/view'")).toHaveLength(1)
    expect(viewSetPageReaches('ui/x.tsx', "import { setPage as go } from '../state/view'")).toHaveLength(1)
    expect(viewSetPageReaches('state/y.ts', "import * as v from './view'\nv.setPage('x')")).toHaveLength(1)
    expect(viewSetPageReaches('ui/x.tsx', "import * as view from '../state/view'\n/* view.setPage('x') */ view.CURPAGE")).toEqual([])
    expect(viewSetPageReaches('ui/x.tsx', "import { setPage } from '../state/store'")).toEqual([])
  })
})

describe('R5 (c) — every call of the page door, with its kind (the plan §4.5\'s table)', () => {
  it('each call outside state/store.ts is in the census once; each then-call hands a then, the answer-call tests went, each asks-first function asks first', () => {
    expect(censusProblems(allSrc())).toEqual([])
  })
  it('sixteen calls of setPage (the Power Apps sign-in\'s added at main\'s bring-in, 11 Dec 26), the holiday line\'s ownSquadronFirst and the Undo\'s stepPage (K7b: snapView\'s call, moved from setPage)', () => {
    const calls = Object.entries(allSrc()).flatMap(([rel, raw]) => doorCalls(rel, raw))
    expect(calls.filter(l => /ownSquadronFirst\(/.test(l)).length).toBe(1)
    expect(calls.filter(l => /(^|[^.\w])stepPage\(/.test(l)).length, 'the Undo alone calls its own door').toBe(1)
    expect(calls.length).toBe(18)
  })
  it('the "Welcome back" card\'s own gate (his own squadron in view) stands before its call of the door', () => {
    const src = uncomment(read('ui/WelcomeBack.tsx'))
    const gate = src.search(/if \(UNIT !== homeOn\(id, todayIso\(\)\)\) return null/), call = src.search(/setPage\('quals'/)
    expect(gate, 'the gate').toBeGreaterThan(-1)
    expect(gate < call, 'before the call').toBe(true)
  })
  it('the bell\'s access request asks the page door before Admin → Users opens and before its toast', () => {
    const body = fnBody(uncomment(read('state/belltap.ts')), 'requestTap')!
    const ask = body.search(/ownPageRefused\('admin', 'bell'/), open = body.search(/\bopen\(/)
    expect(ask > -1 && ask < open).toBe(true)
  })
  /* G1-fix8 item 2 (Astra's read of fix round 7, finding 3): a run again of the bell's own taps is the same request's, the
     same OIL question's — never the bell picking afresh under an answer he gave for another thing */
  it('G1-fix8 item 2: the bell\'s two own taps run again bound to what was pressed — the request picked once, the OIL question never through bellTap again', () => {
    const bell = uncomment(read('state/belltap.ts')), top = uncomment(read('ui/topstate.ts'))
    expect(fnBody(bell, 'openBellRequest')!.split('newestBellRequest(').length - 1, 'picked once, at the press').toBe(1)
    const tap = fnBody(bell, 'requestTap')!
    expect(tap).not.toContain('newestBellRequest(')
    expect(tap).not.toContain('openBellRequest(')
    expect(tap).toContain('const again = (c: readonly string[] | undefined = carried) => { requestTap(open, toast, rq, who, c, false) }')
    expect(tap).toContain('const waiting = (): boolean => me() === who && bellRequests().some(x => x.id === rq.id && x.unit === rq.unit)')
    expect(tap).toContain('if (!first && !waiting()) return')
    const oil = fnBody(top, 'oilTap')!
    expect(oil).not.toContain('bellTap(')
    expect(oil).toContain('c => oilTap(iid, days, who, c ?? carried, false)')
    expect(oil).toContain('if (!row || (!first && !oilStill())) { notify(); return }')
    expect(fnBody(top, 'bellTap')!.split('bellTap(').length - 1, 'bellTap never calls itself').toBe(0)
  })
  it('the scan catches a planted caller, a then dropped, an answer not tested and an ask-first line gone', () => {
    const files = allSrc()
    expect(censusProblems({ ...files, 'ui/new.tsx': "import { setPage } from '../state/store'\nsetPage('admin')" })).toEqual(['ui/new.tsx: "setPage(\'admin\')" — not in the census: say its kind'])
    const noThen = files['ui/topstate.ts']!.split("setPage('inputs', opts, waited =>").join("setPage('inputs', opts); (waited =>")
    expect(censusProblems({ ...files, 'ui/topstate.ts': noThen }).length).toBeGreaterThan(0)
    const noAnswer = files['state/undo-wire.ts']!.split("stepPage(land.primary, answered ? { discard: [...answered] } : {}) !== 'went'").join("stepPage(land.primary, answered ? { discard: [...answered] } : {}) !== 'gone'")
    expect(censusProblems({ ...files, 'state/undo-wire.ts': noAnswer }).length).toBeGreaterThan(0)
    const noAsk = files['ui/adminopen.ts']!.split("if (ownPageRefused('admin')) return").join('')
    expect(censusProblems({ ...files, 'ui/adminopen.ts': noAsk })).toEqual(['ui/adminopen.ts: openAdminUsers\'s first statement is not its ownPageRefused line ("setPage(\'admin\', pass, () => {")'])
  })
})

/* the kinds a notice is written with: the NoticePart union of state/notices.ts, read from its source */
export function noticeKinds(src: string): string[] {
  const at = src.indexOf('export type NoticePart =')
  const end = src.indexOf('\nexport ', at + 1)
  return [...new Set([...uncomment(src.slice(at, end)).matchAll(/\{\s*k:\s*'(\w+)'/g)].map(m => m[1]!))]
}
/* the kinds LINE_KINDS names in ui/topstate.ts, read from its source */
export function lineKindKeys(src: string): string[] {
  const s = uncomment(src)
  const at = s.indexOf('export const LINE_KINDS')
  const body = s.slice(s.indexOf('{', s.indexOf('=', at)), s.indexOf('\n}', at) + 2)
  return [...body.matchAll(/(?:^|[\s,{])(\w+):\s/g)].map(m => m[1]!)
}
describe('R5 (d) — every notice kind has a tap written for it (ui/topstate.ts LINE_KINDS)', () => {
  it('each kind of state/notices.ts NoticePart is a key of LINE_KINDS, and LINE_KINDS names no kind the union lacks', () => {
    const kinds = noticeKinds(read('state/notices.ts')), keys = lineKindKeys(read('ui/topstate.ts'))
    expect(kinds.length, 'the premise: the union read').toBeGreaterThan(20)
    expect(kinds.filter(k => !keys.includes(k)).map(k => `${k}: say what a tap on this line opens`)).toEqual([])
    expect(keys.filter(k => !kinds.includes(k)).map(k => `${k}: no notice is written with this kind`)).toEqual([])
  })
  it('the scan catches a planted kind', () => {
    const src = read('state/notices.ts').split("  | { k: 'acct';").join("  | { k: 'plan'; who: string }\n  | { k: 'acct';")
    const keys = lineKindKeys(read('ui/topstate.ts'))
    expect(noticeKinds(src).filter(k => !keys.includes(k))).toEqual(['plan'])
  })
})

/* ================= R5 (a) and R6 — THE DOORS' CALLERS, AND THE CHECKER THAT RUNS UNDER EVERY TEST (step K7 — the plan
   §3.4) =================
   (a) a pin: the only non-test callers of enterSquadron( with a third argument (an entry as his press), of
   switchRoleInForce(, switchRoleView(, pickSquadron( and enterForLine( are these, as they stand at K7 — §4.1's table.
   K9 adds its new enterForLine callers in the commit that makes them. A call in a comment is not a call; a function's own
   definition is not a call of it. */
const DOOR_FNS = ['enterSquadron', 'switchRoleInForce', 'switchRoleView', 'pickSquadron', 'enterForLine'] as const
type DoorFn = typeof DOOR_FNS[number]
/* the arguments of the call that opens at `open` (the index of its "("), counted at its own depth: 0 for "()" */
function argCount(src: string, open: number): number {
  let depth = 0, args = 0, any = false, q: string | null = null
  for (let i = open; i < src.length; i++) {
    const ch = src[i]!
    if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue }
    if (ch === '\'' || ch === '"' || ch === '`') { q = ch; any = true; continue }
    if (ch === '(' || ch === '[' || ch === '{') { if (depth === 1) any = true; depth++; continue }
    if (ch === ')' || ch === ']' || ch === '}') { if (--depth === 0) return any ? args + 1 : 0; continue }
    if (depth === 1 && ch === ',') { args++; continue }
    if (depth === 1 && !/\s/.test(ch)) any = true
  }
  return any ? args + 1 : 0
}
/** R5 (a): each call of a door's function in a file — `fn: the call's line` (enterSquadron only with a third argument) */
export function doorCallers(rel: string, raw: string): string[] {
  const src = uncomment(raw)
  const out: string[] = []
  for (const fn of DOOR_FNS) {
    for (const m of src.matchAll(new RegExp(`(^|[^.\\w])${fn}\\(`, 'g'))) {
      const at = m.index! + m[1]!.length
      if (/\bfunction\s+$/.test(src.slice(Math.max(0, at - 20), at))) continue
      if (fn === 'enterSquadron' && argCount(src, at + fn.length) < 3) continue
      const lineStart = src.lastIndexOf('\n', at) + 1, lineEnd = src.indexOf('\n', at)
      out.push(`${rel}: ${fn}: ${src.slice(lineStart, lineEnd < 0 ? undefined : lineEnd).trim()}`)
    }
  }
  return out
}
const EDIT_ON_PICK = 'const r = pickSquadron(home, { still: () => me() === who && mayEditOn(p.pid, home), gone: () => notify() })'
const MAKE_ADMIN_PICK = 'const r = pickSquadron(u, { still: () => me() === who && mayMakeOn(u), gone: () => notify() })'
/* the callers as they stand at K7, each with the door it is and §4.1's row */
const DOOR_CALLERS: { file: string; fn: DoorFn; line: string; why: string }[] = [
  { file: 'state/pick.ts', fn: 'enterSquadron', line: "enterSquadron(u, holdNow() === 'war', true)", why: 'enterPicked — the pick\'s entry (rows 1, 2)' },
  { file: 'state/belltap.ts', fn: 'enterSquadron', line: "enterSquadron(u, holdNow() === 'war', true)", why: 'enterForLine\'s entry (rows 6, 8, 9b, 15)' },
  /* (step KR-4: the landing's two entries — no question asked, and after the Tracker's question — are one, landThrough's,
     reached after the Tracker's step, the closing and a save the closing started) */
  { file: 'state/store.ts', fn: 'enterSquadron', line: "enterSquadron(home, holdNow() === 'war', true)", why: 'the landing (landThrough), asked or not, after the closing (rows 7, 9–13, 22; §4.5; step KR-4)' },
  { file: 'state/store.ts', fn: 'enterSquadron', line: "if (pageUnit('own', iso) !== ownWas) { enterSquadron(UNIT, false, true); markEntryTried() }", why: 'enterRoleView — the switch moving his own pages (rows 3–5)' },
  { file: 'state/store.ts', fn: 'switchRoleInForce', line: "if (!switchRoleInForce(toMember ? 'main' : 'admin')) return false", why: 'switchRoleBody — the view switch\'s body, behind switchRoleView and the raw switch (rows 3–5)' },
  { file: 'ui/Shell.tsx', fn: 'switchRoleView', line: "onClick={() => { void switchRoleView({ from: 'bar' }) }}>{mineCs ? `${mineCs} · ` : ''}{roleWord}</button>", why: 'the role badge (row 3) — the same caller; its words read from roleWord since step BL3 ("View only" where he only views, D2628 C7, D2655 D10)' },
  /* (re-pointed at G1-2b — his D3349, card 154's 02: the door is pressed before the menu closes, so "Discard what you typed?"
     hangs from the line inside the open menu; the Fable check F7) */
  { file: 'ui/Drawer.tsx', fn: 'switchRoleView', line: "const switchLine = () => { void switchRoleView({ from: 'drawer' }); const s = discardStanding(); if (s && s.at?.closest('#drawer')) { void s.done.then(() => { if (!discardStanding()) closeToOpener() }); notify(); return } closeToOpener() }", why: 'the ☰ menu\'s switch (row 4) — its line\'s press, switchLine' },
  { file: 'ui/InputWindow.tsx', fn: 'switchRoleView', line: 'onClick={() => { void switchRoleView(CHIP_SWITCH) }}>{chipAt.text}</button>', why: 'the Input window\'s own chip (row 5)' },
  { file: 'ui/SquadronMenu.tsx', fn: 'pickSquadron', line: "void pickSquadron(u, { from: 'bar' })", why: 'the bar\'s Schedules list (row 1) — the door first, the keys back after (KR-3, the brief\'s F2); since G1-2a the list stays open under "Discard what you typed?" until it is answered' },
  /* (its answer kept since KR's FULL check, FX4: a pick refused late closes the menu — the same door, the same call) */
  { file: 'ui/Drawer.tsx', fn: 'pickSquadron', line: "const r = pickSquadron(u, { from: 'drawer' })", why: 'the ☰ menu\'s list (row 2)' },
  /* (G1-2b — his D3349, card 154's 01; the Fable check F6: the door is pressed before the list is tidied, so a pick refused for
     "Not saved" — which closes the menu first, as before, D2627 A16 — is its own call of the same door) */
  { file: 'ui/Drawer.tsx', fn: 'pickSquadron', line: "if (pickRefused(u)) { setOpen(null); closeMenu(); void pickSquadron(u, { from: 'drawer' }); return }", why: 'the ☰ menu\'s list (row 2), refused for "Not saved": the menu closed first' },
  /* (re-pointed at G1-fix8 item 1 — Astra's read of fix round 7, finding 2: the press hands the pick its own `still`, the man
     still that squadron's and the admin still its admin; PICK_STANDS, below) */
  { file: 'ui/UsersPanel.tsx', fn: 'pickSquadron', line: EDIT_ON_PICK, why: '"Edit on 142 →" (D2652 N5, S2 step U3) — a pick, through its own door' },
  { file: 'ui/SquadronsPanel.tsx', fn: 'pickSquadron', line: MAKE_ADMIN_PICK, why: '"Make an admin on 150 →" (his D4720 — his ruling, ask him before changing) — a pick, through its own door' },
  /* (the four enterForLine lines re-pointed at G1-2b — his D3349, card 154's 04a and 04b: each bell door asks "Discard what
     you typed?" first, so each caller hands on its tap's carried answer and what the tap loses — the Fable check F1, F4) */
  /* (and re-pointed at G1-fix5 item 9 — Astra's finding 3: each caller hands its whole pending tap, read without writing, as
     the entry's `valid`, judged with the Tracker's answer) */
  { file: 'state/belltap.ts', fn: 'enterForLine', line: "const w = enterForLine(rq.unit, again, 'bell', o, tapLoses('admin'), waiting)", why: 'openBellRequest — the bell itself (row 8)' },
  { file: 'ui/topstate.ts', fn: 'enterForLine', line: "const where = isAcctNotice(n) ? 'here' : enterForLine(u, again, 'line', o, tapLoses(lineOpens(n, 'entered')), stands)", why: 'openNotice — a bell line (rows 6, 7, 9b, 11, 15)' },
  /* step K9 (§10 step 7, §5.3 — his D2403, D2621): the two doors into an input's window that bring the input's own
     squadron into view first (state/inputsqn.ts INPUT_DOORS 'belloil', 'oilcard') */
  { file: 'ui/topstate.ts', fn: 'enterForLine', line: "const w = enterForLine(inputSqn(row, pageUnit('own')), c => oilTap(iid, days, who, c ?? carried, false), 'bell', carried ? { discard: [...carried] } : {}, tapLoses('inputs'), oilStill)", why: 'oilTap — the bell\'s own OIL tap, the input\'s squadron first (row 9, §5.3); its run again bound to the question pressed (G1-fix8 item 2)' },
  { file: 'ui/OilDayList.tsx', fn: 'enterForLine', line: "const w = enterForLine(inputSqn(r, pageUnit('own')), again, 'card', o, tapLoses('inputs'), () => !!inpById(iid))", why: 'openInput — a card of the OIL list, the input\'s squadron first (row 10, §5.3)' },
]
/* (G1-fix8 item 1) what each press of the pick opens beyond the squadron itself, by its call's line */
const PICK_ONLY = 'a pick from the list of squadrons: it opens the squadron itself and nothing on it — the pick\'s own mayRead judges that after every wait'
const PICK_STANDS: Record<string, { stands: 'hands' | 'must not'; why: string }> = {
  "void pickSquadron(u, { from: 'bar' })": { stands: 'must not', why: PICK_ONLY },
  "const r = pickSquadron(u, { from: 'drawer' })": { stands: 'must not', why: PICK_ONLY },
  "if (pickRefused(u)) { setOpen(null); closeMenu(); void pickSquadron(u, { from: 'drawer' }); return }": { stands: 'must not', why: PICK_ONLY },
  [EDIT_ON_PICK]: { stands: 'hands', why: '"Edit on 142 →" goes on to open the man\'s whole row on 142: the same person signed in, the man still 142\'s own, the admin still its admin (mayEditOn)' },
  [MAKE_ADMIN_PICK]: { stands: 'hands', why: '"Make an admin on 150 →" goes on to open 150\'s Admin → Users: the same person signed in, still a master admin with the role in force, the squadron still there (mayMakeOn — D4720)' },
}
function pickStandsProblems(callers: readonly { file: string; fn: string; line: string }[], roll: Record<string, { stands: 'hands' | 'must not'; why: string }> = PICK_STANDS): string[] {
  const out: string[] = []
  for (const c of callers.filter(x => x.fn === 'pickSquadron')) {
    const r = roll[c.line]
    if (!r) { out.push(`${c.file}: "${c.line}" says neither that it hands the pick a \`still\` nor why it must not`); continue }
    if (r.stands === 'hands' && !/\bstill:\s*\(\) =>\s*[^)]*\w\(/.test(c.line)) out.push(`${c.file}: "${c.line}" hands no \`still\` that reads anything`)
    if (r.why.length < 16) out.push(`${c.file}: "${c.line}": no reason`)
  }
  return out
}
function callerProblems(files: Record<string, string>): string[] {
  const want = DOOR_CALLERS.map(c => `${c.file}: ${c.fn}: ${c.line}`)
  const found = Object.entries(files).flatMap(([rel, raw]) => doorCallers(rel, raw))
  return [
    ...found.filter(f => !want.includes(f)).map(f => `${f} — a door's caller the roll-call does not know: add it to §4.1's table and here`),
    ...want.filter(w => !found.includes(w)).map(w => `${w} — no longer found`),
  ]
}
describe('R5 (a) — the doors are these, and no others (a pin: the list as it stands at K7)', () => {
  it('the non-test callers of enterSquadron with a third argument, switchRoleInForce, switchRoleView, pickSquadron and enterForLine are §4.1\'s', () => {
    expect(callerProblems(allSrc())).toEqual([])
  })
  it('(the scanner\'s own check) a planted caller is caught; a two-argument entry, a definition and a comment are not callers', () => {
    const files = allSrc()
    expect(callerProblems({ ...files, 'ui/new.tsx': "pickSquadron('u149')" })).toEqual(["ui/new.tsx: pickSquadron: pickSquadron('u149') — a door's caller the roll-call does not know: add it to §4.1's table and here"])
    expect(doorCallers('ui/x.ts', "enterSquadron(u, held)\nexport function enterForLine(u) {}\n/* switchRoleView() */\n// pickSquadron(u)")).toEqual([])
    expect(doorCallers('ui/x.ts', "enterSquadron(f(a, b), [1, 2], true)")).toHaveLength(1)
  })
  /* G1-FIX8 ITEM 1 — EVERY PRESS OF THE PICK SAYS WHETHER IT STILL STANDS (his D2233; Astra's read of fix round 7, finding 2).
     The pick judges the squadron itself after every wait (mayRead). A press that goes on to open something there — a man's
     whole row — also hands the pick a `still` about that thing, judged in the same places (state/pick.ts `stands`,
     `goneNow`); a press that opens the squadron and nothing on it must not. A new caller of the pick fails here until it
     says which */
  it('G1-fix8 item 1: each caller of pickSquadron hands its `still`, or says why it must not; the pick judges it after every wait, before anything closes', () => {
    expect(pickStandsProblems(DOOR_CALLERS)).toEqual([])
    const pick = uncomment(read('state/pick.ts'))
    expect(pick).toContain('const stands = (u: string, opts: GuardOpts): boolean => mayRead(u) && (!opts.still || opts.still())')
    for (const fn of ['pickFrom', 'afterAsk', 'closeThenPick']) expect(fnBody(pick, fn)!, fn).toContain('goneNow(u, opts)')
    expect(fnBody(pick, 'pickFrom')!, 'the Tracker\'s question judges it before Save or Discard acts').toContain('trackerAtDoor(u, () => stands(u, opts))')
    expect(fnBody(pick, 'closeThenPick')!, 'and the closing\'s last step').toContain("() => u === UNIT || refuse('pick', u, opts) || goneNow(u, opts)")
    /* (the check's own test, true on any code) a planted caller with no row, a "hands" with no `still` on its call, and a row
       with no reason are each reported */
    const planted = [...DOOR_CALLERS, { file: 'ui/new.tsx', fn: 'pickSquadron', line: "const r = pickSquadron(home, { from: 'bar' })", why: 'x' }]
    expect(pickStandsProblems(planted).some(p => /says neither/.test(p))).toBe(true)
    expect(pickStandsProblems(DOOR_CALLERS, { ...PICK_STANDS, ["void pickSquadron(u, { from: 'bar' })"]: { stands: 'hands', why: 'a made-up row for this check' } }).some(p => /hands no `still`/.test(p))).toBe(true)
    expect(pickStandsProblems(DOOR_CALLERS, { ...PICK_STANDS, [EDIT_ON_PICK]: { stands: 'must not', why: 'short' } }).some(p => /no reason/.test(p))).toBe(true)
  })
})

/* R6 "the checker fires" (§3.4): the entry checker of the test set-ups (src/testing/entry-checker.ts), fed made-up
   squadron changes by press through the real seam — a stand-in guard over a list of open rows, so no window need be drawn
   (this file mounts no app). The installed checker is put back after each. SINCE STEP KR-4 the checker asks what is
   still open (its `open`, the stand-in's first row outside the leave's skip), never the guard: every door refuses only
   "Not saved", so not refused proves nothing — the messages read "still open" (re-pointed so). The stand-in guard stays
   for the second check, a window opened behind a refusal. */
describe('R6 — the checker fires', () => {
  let open: string[] = []
  const fakeAsk = (_door: string, _to: string, opts: GuardOpts): GuardRefusal | null => {
    const left = open.filter(id => !(opts.skip ?? []).includes(id))
    /* (the one reason a refusal carries since KR-5 — the stand-in names the open row as its id all the same) */
    return left.length ? { reason: 'unsaved', id: left[0]!, where: 'any' } : null
  }
  let c: Checker
  const turn = async () => { await Promise.resolve(); await Promise.resolve() }
  beforeEach(() => {
    open = []
    c = makeEntryChecker({ openRows: () => [...open], open: skip => open.find(id => !skip.includes(id)) ?? null })
    setGuardAsk(fakeAsk)
    setEntryChecker(c.hooks)
  })
  afterEach(() => {
    setGuardAsk(guardAsk)
    setEntryChecker(INSTALLED.hooks)
  })

  it('with a window open and no door\'s leave, an entry by press and the view switch each throw, naming the row', () => {
    open = ['docview']
    expect(() => checkEntry('enter', 'u149')).toThrow(/a squadron entered by press \(u149\) with "docview" still open — no door gave a leave/)
    expect(() => checkEntry('switch', 'main')).toThrow(/the view switched \(to main\) with "docview" still open/)
    expect(c.failures).toHaveLength(2)
  })
  it('the store\'s own entry by press asks it: a raw enterSquadron(…, true) with a window open throws before anything is entered', () => {
    open = ['docview']
    const was = UNIT
    expect(() => enterSquadron(was, false, true)).toThrow(/"docview" still open/)
    expect(UNIT).toBe(was)
  })
  it('with a leave and a window outside its skip, it throws, naming the door and what it left out', async () => {
    open = ['oilday']
    expect(refuse('card', 'u142', { skip: ['oilday'] })).toBe(false)
    open.push('docview')
    expect(() => checkEntry('enter', 'u142')).toThrow(/"docview" still open — the door 'card' gave the leave, leaving out oilday/)
    await turn()
  })
  it('with the leave and only its skipped window open, or with nothing open, it passes', async () => {
    open = ['oilday']
    expect(refuse('card', 'u142', { skip: ['oilday'] })).toBe(false)
    expect(() => checkEntry('enter', 'u142')).not.toThrow()
    open = []
    await turn()
    expect(() => checkEntry('enter', 'u149')).not.toThrow()
    expect(() => checkEntry('switch', 'admin')).not.toThrow()
    expect(c.failures).toEqual([])
  })
  it('the leave lasts the synchronous turn it was given in, and no longer', async () => {
    open = ['oilday']
    expect(refuse('card', 'u142', { skip: ['oilday'] })).toBe(false)
    await turn()
    expect(() => checkEntry('enter', 'u142')).toThrow(/no door gave a leave/)
  })
  it('a raw entry made on purpose (the raw switch, the test kit\'s raw entry) passes for its turn alone', async () => {
    open = ['docview']
    rawOnPurpose()
    expect(() => checkEntry('enter', 'u149')).not.toThrow()
    expect(() => checkEntry('switch', 'main')).not.toThrow()
    await turn()
    expect(() => checkEntry('enter', 'u149')).toThrow(/"docview" still open/)
  })
  it('a window opened in the turn of a refusal fails by name; one open before it, or none opened, does not', async () => {
    open = ['inputedit']
    expect(refuse('pick', 'u149')).toBe(true)
    open.push('docview')
    await turn()
    expect(c.failures).toHaveLength(1)
    expect(c.failures[0]).toMatch(/opened behind a refusal: docview — the press at the door 'pick' was refused for "inputedit"/)
    c.reset()
    open = ['inputedit']
    expect(refuse('line', 'u149', { line: 'n1' })).toBe(true)
    await turn()
    expect(c.failures).toEqual([])
  })
  it('it is installed under every test: both suites\' set-ups load it, and the store and perms call it', () => {
    const cfg = readFileSync(join(SRC, '..', 'vite.config.ts'), 'utf8')
    expect(cfg).toMatch(/setupFiles: \['src\/testing\/marks-guard\.ts', 'src\/testing\/entry-checker\.ts', 'src\/testing\/escape-checker\.ts', 'src\/testing\/histstamp-guard\.ts', 'src\/testing\/history-rule\.ts', 'src\/testing\/record-rule\.ts'\]/)
    for (const c of ['entry-checker', 'escape-checker', 'history-rule']) expect(read('leavewar/test-setup.ts')).toMatch(new RegExp(`^import '\\.\\./testing/${c}'`, 'm'))
    expect(uncomment(read('state/store.ts'))).toMatch(/if \(byPick\) checkEntry\('enter', scheduleUnit\)/)
    expect(uncomment(read('state/perms.ts'))).toMatch(/checkEntry\('switch', next\)\s*\n\s*setEffectiveRole\(next\)/)
  })
  it('its allow-list by name: each entry names a test file that exists, a test it holds, and a reason', () => {
    for (const e of RAW_BY_NAME) {
      expect(existsSync(join(SRC, e.file)), e.file).toBe(true)
      const last = e.test.split(' > ').pop()!
      expect(readFileSync(join(SRC, e.file), 'utf8').includes(last), `${e.file}: ${e.test}`).toBe(true)
      expect(e.why.length, e.test).toBeGreaterThan(20)
    }
  })
})

describe('TO_COME — what is left is owed by a later step, by name, never by a pass of K1', () => {
  it('only the short row\'s report is left, owed "after S2\'s U1 fix merges" — none names K1a, K1b, K1c or K2b', () => {
    expect(TO_COME.filter(t => t.pass !== 'after S2\'s U1 fix merges' || /\bK(1[abc]?|2b)\b/.test(t.pass)).map(t => t.what)).toEqual([])
    expect(TO_COME.map(t => t.pass)).toEqual(['after S2\'s U1 fix merges'])
  })
})

/* R11 — G1-3: EVERY PRESS THAT CHANGES THE PAGE, AND WHAT IT LOSES (chat 321, 8 Dec 26; the G1-3 brief,
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-3-brief.md — its roll-call, rows 1–21, and its Revision 2, which wins).
   His D3349: a form with two or more boxes filled or changed is never lost silently — at a page change within one squadron
   and at Logout (D3413 138 A) "Discard what you typed?" first. The page door reaches neither the closing nor an entry, so
   G1-2's choke point does not hold it (the KR plan §16.2 — "the weaker guard, said so"); this roll-call is one of its two
   holds, the test set-ups' page check (testing/entry-checker.ts `page`, told from state/view.ts setPage) the other.
   Each press says which row of the brief's table it is and what it does at a page change:
   - 'asks'     — built: "Discard what you typed?" first (Logout — rows 3 and 4, drawn in round two's 02; since G1-3b the top
                  bar's page tabs, the ☰ menu's page links and the bell's bug-report tap — rows 1, 2, 7, drawn on card 154);
   - 'undrawn'  — it will ask, once he says yes to its drawing (the OIL list's card, row 22 — the Revision 3 and the Fable
                  check's F3, F7; rows 5, 6, 8 and 10 left it by his D3446, card 156 — G1-5; row 9 by G1-6c): until then it
                  carries `asks: 'undrawn'` AT ITS OWN CALL, so the store's door asks by default and a new caller asks
                  (fail-safe — Revision 3), quiet as today;
   - 'helper'   — a helper's own call of the door (openAdminUsers, openWarAt, openNewPeriod): it hands on what its caller
                  passes, so each CALLER is in the helpers' roll-call below (F7), with its mark or none;
   - 'carries'  — it carries an answer already given (row 14: the Tracker brought forward at Logout carries Logout's);
   - 'must not' — it asks nothing, with the reason;
   - 'no page'  — it changes no page.
   (Since G1-4 the Undo's page landing, row 16, is 'asks': "Discard what you typed?" is asked in the Undo's own hook, before
   the step — his D3413 137 A — and the page change carries his answer.) */
type PressNow = 'asks' | 'undrawn' | 'carries' | 'must not' | 'no page' | 'helper'
type PageRoll = { file: string; at: string; row: string; now: PressNow; why: string }
/* (a) every call of the store's page door outside state/store.ts — the R5 census's calls, each with its G1-3 row */
const PAGE_ROLL: PageRoll[] = [
  { file: 'ui/Shell.tsx', at: 'const nav = (p: string) => { setPage(p)', row: '1', now: 'asks', why: 'the top bar\'s page tabs — click, Enter and Space (drawn: card 154, picture 01)' },
  { file: 'ui/Drawer.tsx', at: 'const go = () => { const r = setPage(p)', row: '2', now: 'asks', why: 'the ☰ menu\'s page links — the menu open under the card, closed once it is answered (drawn: card 154, picture 02; F2)' },
  { file: 'ui/Login.tsx', at: 'setPage(back)', row: '13', now: 'must not', why: 'a sign-in reopening its page: a fresh session holds no form' },
  { file: 'powerapps/signin.ts', at: 'setPage(back)', row: '13', now: 'must not', why: 'the Power Apps sign-in reopening its page: a fresh session holds no form' },
  { file: 'ui/logout.ts', at: "setPage('tracker', discard", row: '14', now: 'carries', why: 'the Tracker brought forward for its question at Logout carries Logout\'s answer — never asks again (F3)' },
  { file: 'probe-bridge.ts', at: 'w.setPage = (p: string) => { setPage(p)', row: '18', now: 'must not', why: 'a test aid, not a press' },
  { file: 'ui/topstate.ts', at: "setPage('help', { door: 'bell', still: () => me() === who && bugAlert() }, () =>", row: '7', now: 'asks', why: 'the bell\'s bug-report tap — its toast on the door\'s then, the bell\'s list closed first (drawn: card 154, picture 04; F9)' },
  /* (re-pointed at G1-fix3 item 4 — the third reads' Opus F1, Fable F2: the period made puts it on screen, which drops "Selected
     days" kept across the page change, so the press asks first — sheetask.ts askWarSwitch with the page's forms, one card — and
     the page door carries that answer; still no counted page form can be open on Edit Schedule) */
  { file: 'ui/interactions.ts', at: "setPage('leavewar', pass); notify()", row: '12', now: 'carries', why: 'Edit Schedule\'s "create the period": it carries the answer of the one ask before it (askWarSwitch, "Selected days" and the page\'s forms named together); no counted page form can be open on Edit Schedule' },
  { file: 'leavewar/sync.ts', at: "if (CURPAGE !== 'inputs') setPage('inputs')", row: '11', now: 'must not', why: 'pressed on the Leave War, where no counted page form can be open' },
  { file: 'ui/WelcomeBack.tsx', at: "setPage('quals', {}, () =>", row: '8', now: 'asks', why: 'the welcome card\'s "Check my quals" — asks first, his card seen and his row outlined only once Quals is shown (his D3446, card 156 part 1; round four 04 — G1-5)' },
  { file: 'ui/topstate.ts', at: "setPage('inputs', opts, waited =>", row: '5, 22', now: 'helper', why: 'openInputOnPage — an input\'s line, the bell\'s OIL tap and the OIL list\'s card hand their opts on (the helpers\' roll-call)' },
  { file: 'leavewar/sync.ts', at: "setPage('inputs', {}, () =>", row: '11', now: 'must not', why: 'openInputWindow, pressed on the Leave War, where no counted page form can be open' },
  { file: 'ui/topstate.ts', at: "ownSquadronFirst({ door: 'line', ...o }, () =>", row: '5', now: 'no page', why: 'a holiday\'s line: the OIL list over the page he is on, no page change' },
  { file: 'ui/topstate.ts', at: "setPage('inputs', { door: 'line', ...o }, () =>", row: '5', now: 'asks', why: 'his SANS reminder — asks like every line of his own squadron (his D3446, card 156 part 3: "would ask the same way" — G1-5), carrying the press\'s answer in `o`' },
  { file: 'ui/adminopen.ts', at: "setPage('admin', pass, () =>", row: '5, 6, 10, 15', now: 'helper', why: 'openAdminUsers hands on its caller\'s opts — a posting or Plan line, an access request, Quals\' "+ Add person", "Edit on 142 →" (the helpers\' roll-call)' },
  { file: 'leavewar/sync.ts', at: "setPage('leavewar', pass, () => { go()", row: '5', now: 'helper', why: 'openWarAt hands on its caller\'s opts — a Leave War line (the helpers\' roll-call)' },
  { file: 'leavewar/sync.ts', at: "setPage('leavewar', o, () => { askNewWar", row: '9', now: 'helper', why: 'openNewPeriod hands on its caller\'s opts — the Calendar\'s "Add a leave period for …" (the helpers\' roll-call)' },
  /* (re-pointed at G1-4 — his D3413 137 A: asked in the Undo's hook before the step, the page change carrying his answer) */
  { file: 'state/undo-wire.ts', at: "stepPage(land.primary, answered ? { discard: [...answered] } : {}) !== 'went'", row: '16', now: 'asks', why: 'the Undo\'s own page landing: asked in the Undo\'s hook before the step (a card at the page would stop the page but not the step)' },
]
/* (b) every caller of Logout (ui/logout.ts logOut) — the ask sits inside logOut(), so no press of it can miss it (F6) */
const LOGOUT_ROLL: PageRoll[] = [
  { file: 'ui/Shell.tsx', at: 'id="logout" onClick={() => { void logOut() }}', row: '3', now: 'asks', why: 'the top bar\'s Logout (drawn: round two 02, desktop)' },
  { file: 'ui/Drawer.tsx', at: 'void logOut({ menu:', row: '4', now: 'asks', why: 'the ☰ menu\'s Logout, the menu kept open under the card and closed after the answer (drawn: round two 02, phone; F1, F2)' },
  { file: 'ui/AccessScreen.tsx', at: 'id="accOut" onClick={() => { void logOut() }}', row: '19', now: 'must not', why: '"Sign out" on the access screens: no counted form is drawn where the app\'s own pages are not (a test pins it)' },
]
/* (a2) EVERY CALLER OF THE PAGE DOOR'S HELPERS (G1-3b — the Fable check's F7): a mark handed to a helper is invisible to (a),
   so each caller of openAdminUsers, openWarAt, openNewPeriod, openInputOnPage, openInputWindow and openInputsPage is here,
   read as its whole call: 'mark' — it carries `asks: 'undrawn'` (a press not drawn yet: quiet as today until his yes);
   'nothing' — it carries no mark, with the reason. A call carrying the mark that is not listed 'mark' fails, and so does a
   'mark' call that lost it. Fourteen calls, the Fable check's table; the fifteenth D4720's */
type HelperRoll = { file: string; at: string; row: string; now: 'mark' | 'nothing'; why: string }
const HELPER_ROLL: HelperRoll[] = [
  { file: 'ui/topstate.ts', at: 'openAdminUsers({}, then', row: '5', now: 'nothing', why: 'the bell\'s access request (openBellRequest) asks: his D3446, card 156 part 1 — G1-5; it carries the press\'s answer, so a form already named is never asked about twice (openBellRequest hands it on as `o`)' },
  { file: 'ui/topstate.ts', at: 'openInputOnPage(iid, () => setOilAsk(', row: '5', now: 'nothing', why: 'the bell\'s OIL tap asks: his D3446, card 156 part 1 — G1-5; it carries the press\'s answer, so a form already named is never asked about twice' },
  { file: 'ui/topstate.ts', at: 'openAdminUsers({ person: po.who }', row: '5, 6', now: 'nothing', why: 'a posting line asks: his D3446, card 156 part 1 — G1-5; it carries the press\'s answer, so a form already named is never asked about twice; on Admin already shown, row 6 asks first in openNotice (ringAsks)' },
  { file: 'ui/topstate.ts', at: 'openAdminUsers({ person: who }', row: '5, 6', now: 'nothing', why: 'a squadron\'s Plan line asks: his D3446, card 156 part 1 — G1-5; it carries the press\'s answer, so a form already named is never asked about twice; row 6 the same' },
  { file: 'ui/topstate.ts', at: 'openWarAt(day', row: '5', now: 'nothing', why: 'a Leave War line asks: his D3446, card 156 part 1 — G1-5; it carries the press\'s answer, so a form already named is never asked about twice (round four 02)' },
  { file: 'ui/topstate.ts', at: 'openInputOnPage(n.iid', row: '5', now: 'nothing', why: 'an input\'s line asks: his D3446, card 156 part 1 — G1-5; it carries the press\'s answer, so a form already named is never asked about twice (round four 01)' },
  { file: 'ui/OilDayList.tsx', at: 'openInputOnPage(iid', row: '22', now: 'mark', why: 'the OIL list\'s card (F3): not drawn yet — the mark in its own literal, never in `o`, which enterForLine shares' },
  { file: 'ui/QualsPage.tsx', at: 'openAdminUsers({ newPerson: true }', row: '10', now: 'nothing', why: 'Quals\' "+ Add person": the door asks by itself; nothing of two boxes can be open on Quals (his D3446, card 156 part 3 — G1-5)' },
  { file: 'ui/UsersPanel.tsx', at: 'openAdminUsers({ person: p.pid, open: true })', row: '15', now: 'nothing', why: '"Edit on 142 →" lands on Admin already shown (the page asked for is the page shown) after a pick that closed every form — and the file is not this step\'s to edit' },
  { file: 'ui/SquadronsPanel.tsx', at: 'openAdminUsers({ whole: true }, () => eatAnswerTwin(() => false))', row: '15', now: 'nothing', why: '"Make an admin on 150 →" (D4720) lands on Admin already shown, after a pick that asked and closed every form; with 150 in view already nothing is closed, so nothing is asked and a half-typed form stays as it stands' },
  { file: 'ui/HolidaysPanel.tsx', at: 'openNewPeriod(g.from', row: '9', now: 'nothing', why: 'the Calendar\'s leave-period button for a run of dates asks like every page change — re-pointed by his D3446 (card 156 part 1, picture 05); its mark is gone' },
  { file: 'ui/HolidaysPanel.tsx', at: 'openNewPeriod(gap.from', row: '9', now: 'nothing', why: 'the Calendar\'s "Add a leave period for …" asks like every page change — re-pointed by his D3446 (card 156 part 1, picture 05); its mark is gone' },
  { file: 'leavewar/ui/Chrome.tsx', at: "c.wayOut === 'inputs' && c.iid && openInputWindow(", row: '11', now: 'nothing', why: 'pressed on the Leave War, where no counted page form can be open' },
  { file: 'leavewar/ui/Chrome.tsx', at: "c.wayOut === 'war' && c.iid && openInputWindow(", row: '11', now: 'nothing', why: 'pressed on the Leave War, where no counted page form can be open' },
  { file: 'leavewar/ui/ClosedNoteSheet.tsx', at: 'openInputsPage()', row: '11', now: 'nothing', why: 'pressed on the Leave War, where no counted page form can be open' },
]
const HELPERS = ['openAdminUsers', 'openWarAt', 'openNewPeriod', 'openInputOnPage', 'openInputWindow', 'openInputsPage'] as const
/** every call of a helper in a file, as its whole call (balanced brackets, its white space folded) — never its definition */
export function helperCalls(src: string): string[] {
  const s = uncomment(src)
  const out: string[] = []
  const re = new RegExp(`(^|[^.\\w])(${HELPERS.join('|')})\\(`, 'g')
  for (const m of s.matchAll(re)) {
    const at = m.index! + m[1]!.length
    if (/function\s+$/.test(s.slice(Math.max(0, at - 20), at))) continue
    let i = s.indexOf('(', at), depth = 0
    for (; i < s.length; i++) { if (s[i] === '(') depth++; else if (s[i] === ')' && --depth === 0) break }
    const lineStart = s.lastIndexOf('\n', at) + 1
    out.push(s.slice(lineStart, i + 1).replace(/\s+/g, ' ').trim())
  }
  return out
}
const UNDRAWN_MARK = /asks:\s*'undrawn'/
function helperProblems(files: Record<string, string>, roll: readonly HelperRoll[] = HELPER_ROLL): string[] {
  const found = Object.entries(files).flatMap(([file, raw]) => helperCalls(raw).map(line => ({ file, line })))
  const out = rollProblems(found, roll)
  for (const c of roll) {
    const f = found.find(x => x.file === c.file && x.line.includes(c.at))
    if (!f) continue
    if (c.now === 'mark' && !UNDRAWN_MARK.test(f.line)) out.push(`${c.file}: "${c.at}" lost its 'undrawn' mark`)
    if (c.now === 'nothing' && UNDRAWN_MARK.test(f.line)) out.push(`${c.file}: "${c.at}" carries a mark the roll-call does not name`)
  }
  return out
}
/* (c) every view.setPage in state/store.ts carries what the change carries (the set-ups' page check reads it, F10) — a
   press's answer or mark, or the app's own move named (§4.1 row 20) — save the one that runs after a closing (re-pointed at
   G1-2b — his D3349; the G1-2b brief's Fable check F2: landThrough's own page now carries the press's answer or mark, so it
   left this list) */
const STORE_AFTER_CLOSING: { at: string; why: string }[] = [
  { at: "if (view.CURPAGE === 'editsched' || view.CURPAGE === 'admin') view.setPage('viewsched')", why: 'switchRoleBody: the switch to the member view, after the switch\'s own closing (closeThenSwitch); a raw switch is raw on purpose' },
]
/* (d) every caller of the Inputs page's tab and month setters (row 17 — his told reading, Q-J: an Inputs tab or month asks
   nothing, losing no two boxes; the settings windows are mounted at the app's root and the Input window survives a tab) */
const TAB_MONTH_ROLL: { file: string; at: string; why: string }[] = [
  { file: 'state/undo-wire.ts', at: "then = () => { clearInpReveal(); setInpMode('member'); setInpView('cal')", why: 'an Undo\'s landing on the Inputs calendar (G1-4: asked in the Undo\'s hook)' },
  { file: 'state/undo-wire.ts', at: 'clearInpReveal();setInpMode(isSansAvail(', why: 'an Undo\'s landing on the Inputs page (G1-4: asked in the Undo\'s hook)' },
  { file: 'state/undo-wire.ts', at: "primary='inputs';then=()=>{ clearInpReveal(); setInpView('cal');setInpMode('sans') }", why: 'an Undo\'s landing on the SANS calendar (G1-4: asked in the Undo\'s hook)' },
  { file: 'state/undo-wire.ts', at: "if (!onCal) { setInpView('cal'); setInpMode('sans') }", why: 'an Undo\'s landing on the SANS calendar (G1-4: asked in the Undo\'s hook)' },
  { file: 'state/undo-wire.ts', at: 'if (iso) setCalMonth({ y: +iso.slice(0, 4)', why: 'an Undo\'s landing: the month of its change (G1-4: asked in the Undo\'s hook)' },
  { file: 'state/view.ts', at: 'setInpMode(mode);if(!inView)setCalMonth(', why: 'the reveal of an input on its calendar: a tab and a month, no form lost' },
  { file: 'state/view.ts', at: "reset:()=>setInpView('cal')", why: 'the session\'s reset of the view' },
  { file: 'state/view.ts', at: "reset:()=>setInpMode('member')", why: 'the session\'s reset of the view' },
  { file: 'state/view.ts', at: 'reset:()=>setCalMonth(null)', why: 'the session\'s reset of the view' },
  { file: 'ui/InputsCal.tsx', at: 'if(!(span&&at&&span.a<=hi&&span.b>=lo))setCalMonth(', why: 'the Inputs calendar brings a revealed input\'s month into view' },
  { file: 'ui/InputsCal.tsx', at: 'setCalMonth({ y: isFinite(y) && y ? y', why: 'the Inputs calendar\'s month and year chooser' },
  { file: 'ui/InputsCal.tsx', at: 'setCalMonth({ y: cur.y + Math.floor(m0 / 12)', why: 'the Inputs calendar\'s month arrows' },
  { file: 'ui/InputsCal.tsx', at: 'const jumpTo = (y: number, m: number) => { slideDirRef.current = 0; setCalMonth(', why: 'the Inputs calendar\'s jump to a month' },
  { file: 'ui/InputsCal.tsx', at: 'setCalMonth({ y: ny, m: nm }); notify()', why: 'the Inputs calendar\'s Today' },
  { file: 'ui/InputsCal.tsx', at: 'if (y !== cur.y || m !== cur.m) { slideDirRef.current', why: 'the Inputs calendar\'s keys turning the month' },
  { file: 'ui/InputsPage.tsx', at: "if (t === 'med') setInpView('med')", why: 'the Inputs page\'s tabs (chooseTab) — sets no settings window' },
  { file: 'ui/InputsPage.tsx', at: "else { setInpMode(t === 'sans' ? 'sans' : 'member'); setInpView(inputsView.current) }", why: 'the Inputs page\'s tabs (chooseTab) — sets no settings window' },
  { file: 'ui/InputsPage.tsx', at: "onClick={() => { setInpView('cal'); notify() }}", why: 'Calendar of List / Calendar' },
  { file: 'ui/InputsPage.tsx', at: "onClick={()=>{setInpView('table');notify()}}", why: 'List of List / Calendar' },
  { file: 'ui/SansCal.tsx', at: 'setCalMonth({ y: +reveal.iso.slice(0, 4), m: +reveal.iso.slice(5, 7) })', why: 'the SANS calendar brings a revealed day\'s month into view' },
  { file: 'ui/SansCal.tsx', at: 'const goTo = (y: number, m: number, dir: number) => { slide.current = dir; setCalMonth(', why: 'the SANS calendar\'s month arrows and Today' },
  { file: 'ui/topstate.ts', at: "if (INPVIEW === 'med') setInpView('cal')", why: 'his SANS reminder on the Inputs page (F9): the tab, on the door\'s then' },
  { file: 'ui/topstate.ts', at: "setInpMode('sans'); setCalMonth({ y: +due.slice(0, 4)", why: 'his SANS reminder on the Inputs page (F9): the tab and month, on the door\'s then' },
]
/** the lines of `src` that call one of `names` (not a member call, not an import or export line) */
const callLines = (src: string, names: readonly string[]): string[] => {
  const re = new RegExp(`(^|[^.\\w])(${names.join('|')})\\(`)
  return src.split('\n').filter(l => !/^\s*(import|export)\b/.test(l) && re.test(l)).map(l => l.trim())
}
/** what the roll-call finds wrong: a line no entry names, an entry that finds no line or two */
function rollProblems(found: { file: string; line: string }[], roll: readonly { file: string; at: string }[]): string[] {
  const out: string[] = []
  for (const f of found) {
    const hits = roll.filter(c => c.file === f.file && f.line.includes(c.at))
    if (hits.length !== 1) out.push(`${f.file}: "${f.line}" — ${hits.length ? 'matched twice' : 'not in the roll-call: say what this press loses at a page change'}`)
  }
  for (const c of roll) {
    const n = found.filter(f => f.file === c.file && f.line.includes(c.at)).length
    if (n !== 1) out.push(`roll-call "${c.at}" (${c.file}) — ${n} lines found`)
  }
  return out
}
const pageDoorLines = (files: Record<string, string>) => Object.entries(files).flatMap(([file, raw]) => doorCalls(file, raw).map(line => ({ file, line })))
function logoutLines(files: Record<string, string>) {
  return Object.entries(files).flatMap(([file, raw]) => {
    if (file === 'ui/logout.ts') return []
    const src = uncomment(raw)
    if (!importsOf(file, src).some(im => im.mod === 'ui/logout' && im.names.includes('logOut'))) return []
    return callLines(src, ['logOut']).map(line => ({ file, line }))
  })
}
/** (c): each view.setPage line of state/store.ts that carries nothing and is not one of the two after a closing */
function storeBarePageChanges(store: string): string[] {
  return uncomment(store).split('\n').map(l => l.trim()).filter(l => /view\.setPage\(/.test(l))
    .filter(l => !/view\.setPage\((?:[^()]|\([^()]*\))*,/.test(l))
    .filter(l => STORE_AFTER_CLOSING.filter(c => l.includes(c.at)).length !== 1)
}
const tabMonthLines = (files: Record<string, string>) => Object.entries(files).flatMap(([file, raw]) =>
  callLines(uncomment(raw), ['setInpView', 'setInpMode', 'setCalMonth']).filter(l => !/\bfunction\s+set(InpView|InpMode|CalMonth)\b/.test(l)).map(line => ({ file, line })))

describe('R11 — G1-3: every press that changes the page says what it loses (the G1-3 brief\'s roll-call, rows 1–21)', () => {
  it('(a) every call of the store\'s page door outside state/store.ts is in the roll-call once, with its row and what it does now', () => {
    expect(rollProblems(pageDoorLines(allSrc()), PAGE_ROLL)).toEqual([])
  })
  it('(b) every Logout is in the roll-call: the top bar\'s and the ☰ menu\'s ask; the access screen\'s "Sign out" must not', () => {
    expect(rollProblems(logoutLines(allSrc()), LOGOUT_ROLL)).toEqual([])
  })
  /* (re-pointed by his D3436: the Input window is no longer left out — Logout names every half-typed form, the window too) */
  it('(b) the ask sits inside logOut(): G1\'s card before the Tracker\'s question, every form asked about, the Input window\'s too (F6, his D3436)', () => {
    /* (since the bring-in of main, 11 Dec 26: logOut makes overlapping presses one and hands each to signOut — the hosting
       trial's U3 — so the one Logout's steps, the ask first among them, are signOut's; logOut has no other road) */
    const src = uncomment(read('ui/logout.ts'))
    const outer = fnBody(src, 'logOut')
    expect(outer, 'logOut').toBeTruthy()
    expect(outer!.includes('OUT = signOut(o)'), 'every Logout goes through signOut').toBe(true)
    expect(outer!.includes('trackerMayLogOut(') || outer!.includes('resetSession('), 'and does nothing of the sign-out itself').toBe(false)
    const body = fnBody(src, 'signOut')
    expect(body, 'signOut').toBeTruthy()
    const ask = body!.search(/askDiscardAt\(\{\}, 'signout'\)/), trk = body!.search(/trackerMayLogOut\(/)
    expect(ask, 'the ask, every counted form').toBeGreaterThan(-1)
    expect(ask < trk, 'before the Tracker\'s question').toBe(true)
    expect(body!.includes("'inputedit', 'inputdlg'] })"), 'no skip of the Input window').toBe(false)
  })
  /* (re-pointed by G1-3b — Revision 3, "fail-safe, not fail-open": the one tag in the door went; each undrawn press carries
     its own mark, so a new caller asks) */
  it('(a) the store\'s page door within one squadron carries NO \'undrawn\' of its own: it asks, before view.setPage', () => {
    const body = fnBody(uncomment(read('state/store.ts')), 'setPage')!
    expect(body.includes("'undrawn'"), 'no default mark in the door').toBe(false)
    const ask = body.indexOf("askDiscardAt(o, 'page')"), set = body.indexOf('view.setPage(')
    expect(ask > -1 && ask < set, 'the ask before the page changes').toBe(true)
  })
  it('(a) each press of the roll-call says it: an "asks" line carries no mark, an "undrawn" line carries it', () => {
    const lines = pageDoorLines(allSrc())
    for (const r of PAGE_ROLL) {
      const l = lines.find(x => x.file === r.file && x.line.includes(r.at))?.line ?? ''
      if (r.now === 'asks') expect(UNDRAWN_MARK.test(l), `${r.at}: asks`).toBe(false)
      if (r.now === 'undrawn') expect(UNDRAWN_MARK.test(l), `${r.at}: marked`).toBe(true)
    }
  })
  it('(a2) every caller of the door\'s helpers is in the roll-call once, its mark as listed (F7); "Edit on 142 →" carries nothing', () => {
    expect(helperProblems(allSrc())).toEqual([])
    expect(HELPER_ROLL.length).toBe(15)
  })
  /* (re-pointed at G1-4 — his D3413 137 A, the second Fable check's F6: the waited page carries his answer, the door named,
     never a mark; a behavioural test beside it: ui/msq-guard-discard-undo.test.tsx, "a save still going at the step") */
  it('row 21 (F6): the Undo\'s page after a save it waited for carries his answer from the Undo\'s hook, the door named', () => {
    const body = fnBody(uncomment(read('state/store.ts')), 'stepPage')!
    expect(body).toContain("if (r === 'go') setPage(p, { door: 'page', discard: o.discard ?? [] })")
  })
  it('(c) every page change of state/store.ts carries a press\'s answer or mark, or names the app\'s own move — but the two after a closing (F10)', () => {
    expect(storeBarePageChanges(read('state/store.ts'))).toEqual([])
    for (const c of STORE_AFTER_CLOSING) expect(uncomment(read('state/store.ts')).split('\n').filter(l => l.includes(c.at)).length, c.at).toBe(1)
  })
  it('(d) every caller of the Inputs tab and month setters is in the roll-call: none asks (row 17, his told reading Q-J)', () => {
    expect(rollProblems(tabMonthLines(allSrc()), TAB_MONTH_ROLL)).toEqual([])
  })
  /* (re-pointed by G1-3b: rows 1, 2 and 7 ask — drawn on card 154; the OIL list's card is row 22, the Fable check's F3) */
  it('every entry carries its row and its reason; the undrawn rows are exactly 22 (Revision 3, F3, F7; his D3446 — G1-6c, G1-5)', () => {
    for (const r of [...PAGE_ROLL, ...LOGOUT_ROLL, ...HELPER_ROLL]) expect(r.why.length, r.at).toBeGreaterThan(15)
    const undrawn = new Set([...PAGE_ROLL.filter(r => r.now === 'undrawn'), ...HELPER_ROLL.filter(r => r.now === 'mark')].flatMap(r => r.row.split(', ')))
    /* (row 9 left the undrawn rows by his D3446 — card 156 part 1: the Calendar's leave-period buttons ask, G1-6c part 4) */
    /* (rows 5, 6, 8 and 10 left them by his D3446 — card 156, G1-5) */
    expect([...undrawn].sort((a, b) => +a - +b)).toEqual(['22'])
    const asks = new Set([...PAGE_ROLL, ...LOGOUT_ROLL].filter(r => r.now === 'asks').flatMap(r => r.row.split(', ')))
    /* (row 16 asks since G1-4 — his D3413 137 A, in the Undo's hook) */
    /* (rows 5 and 8 ask since G1-5 — his D3446, card 156 part 1) */
    expect([...asks].sort((a, b) => +a - +b)).toEqual(['1', '2', '3', '4', '5', '7', '8', '16'])
  })
  it('(the scan\'s own check, true on any code) a planted caller is reported; a known one twice is caught; a bare store page change is caught', () => {
    expect(rollProblems([{ file: 'ui/x.tsx', line: "setPage('quals')" }], PAGE_ROLL).length).toBeGreaterThan(0)
    expect(rollProblems(pageDoorLines(allSrc()).concat([{ file: 'ui/Shell.tsx', line: 'const nav = (p: string) => { setPage(p); notify() }' }]), PAGE_ROLL).some(p => /lines found/.test(p))).toBe(true)
    expect(storeBarePageChanges("  view.setPage('inputs')\n  view.setPage('x', { asks: 'undrawn' })\n")).toEqual(["view.setPage('inputs')"])
    expect(rollProblems([{ file: 'ui/y.tsx', line: 'setCalMonth({ y: 1, m: 1 })' }], TAB_MONTH_ROLL)[0]).toMatch(/not in the roll-call/)
    /* (G1-3b, F7) the helpers' scan: a call across lines is read whole; a new caller copying the mark is caught; a mark lost
       is caught; a definition and a comment are no call */
    expect(helperCalls("x(1)\n  openInputOnPage(a, () => {},\n    b, { door: 'bell', asks: 'undrawn' })\n")).toEqual(["openInputOnPage(a, () => {}, b, { door: 'bell', asks: 'undrawn' })"])
    expect(helperCalls('export function openWarAt(iso: string) {}\n// openWarAt(x)\n')).toEqual([])
    const files = allSrc()
    expect(helperProblems({ ...files, 'ui/z.tsx': "openAdminUsers({}, undefined, { asks: 'undrawn' })" }).some(p => /not in the roll-call/.test(p))).toBe(true)
    /* (re-pointed at G1-5: Quals' mark went — the one still marked is the OIL list's card, row 22) */
    const lost = files['ui/OilDayList.tsx']!.split("asks: 'undrawn'").join("door: 'x'")
    expect(helperProblems({ ...files, 'ui/OilDayList.tsx': lost }).some(p => /lost its 'undrawn' mark/.test(p))).toBe(true)
  })
})

/* R12 — G1-5: EVERY OPENER OF A FORM IN ANOTHER'S PLACE ON ADMIN → USERS AND ADMIN → SQUADRONS, AND EVERY QUIET CLOSER THERE,
   SAYS WHAT IT LOSES (the KR plan §16.2: "G1-5's rows reach neither `closeOpen` nor an entry; they are held only by
   roll-call tests — the row openers of Users and Squadrons — the weaker guard, said so"; the G1-5 brief §6.6, its Fable
   check's F11). Each call of `openWork(`, `closeRow(`, `shutAdd(` and the two Escape listeners on Users, and of `setOpen(` and
   the Escape listener on Squadrons, is listed with what it does to a form with two or more boxes changed:
   - 'asks'     — "Discard what you typed?" first (his D3413 139 A) — the ask stands before the write in the press's body;
   - 'must not' — it asks nothing, with the reason;
   - 'MISSING'  — his rule asks and the build does not yet (said why; the step that builds it named).
   The judge's two openings inside a draw are listed too (they never replace an open form). A new caller fails. */
type OpenerNow = 'asks' | 'must not' | 'MISSING'
type OpenerRoll = { file: string; at: string; n?: number; now: OpenerNow; why: string }
const OPENER_RE = /(^|[^.\w])(openWork|closeRow|shutAdd|setOpen|useEscRow|escCloses)\(/
const OPENER_ROLL: OpenerRoll[] = [
  { file: 'ui/UsersPanel.tsx', at: "if (!openWork('row', { pid, on, typed: typedFrom(on.shown) })) return", now: 'asks', why: 'a man\'s row opened (openRow): reached by `toggle` after its ask, or by its Discard — his D3413 139 A, round two\'s picture 03' },
  { file: 'ui/UsersPanel.tsx', at: "if (r) openWork('give', { id: r.id, ...giveFrom(r)", now: 'asks', why: 'Give access opened by the Discard of its ask (openGiveFor), the request read from the list as it then stands (F1)' },
  { file: 'ui/UsersPanel.tsx', at: "    openWork('give', { id: r.id, ...giveFrom(r), drawn: { onScreen: shown } })", now: 'asks', why: 'another request\'s Give access: asks first over one with two boxes changed (his D3413 139 A)' },
  { file: 'ui/UsersPanel.tsx', at: "openWork('add', addFrom())", now: 'must not', why: '"+ Add a person": an open, typed form is never replaced (his D2826) and the opener is not drawn while it is open (D2726)' },
  { file: 'ui/UsersPanel.tsx', at: 'useRowReports(openPid, openOn, typed, () => closeRow())', now: 'must not', why: 'the doors\' quiet closer, handed to the guard: the door asks before it closes (G1-2)' },
  { file: 'ui/UsersPanel.tsx', at: 'const pressClose = (found?: true) => { eatSecondPress(); closeRow(found) }', now: 'must not', why: 'the open row\'s own finishing presses (Save, Suspend, Archive, Restore, Cancel and the rest), handed to every row as its close: nothing typed is lost unasked, a Cancel already means "throw it away" (his D3413 140 A)' },
  { file: 'ui/UsersPanel.tsx', at: '    if (!asked) { closeRow(); return }', now: 'asks', why: 'closeAsking — the open row\'s own name pressed again (his D3492, card 160 A, the card under the name) and Escape (card 159 A, the card at its corner): after the ask, nothing at risk' },
  { file: 'ui/UsersPanel.tsx', at: 'if (over) closeRow()', n: 2, now: 'must not', why: 'a heading folded over the open row closes it as its Cancel does (his D2654 E9h, standing after D3349 — the reading under card 160, D3492)' },
  { file: 'ui/UsersPanel.tsx', at: 'useEscRow(drawn && editing ?', now: 'asks', why: 'Escape on an open row (whole or archived): escRowAsking → closeAsking, the card at the row\'s top right corner (his D3492, card 159 A)' },
  { file: 'ui/UsersPanel.tsx', at: "const off = escCloses(() => addRef.current, () => { latest.current?.escAdd() }", now: 'asks', why: 'Escape on "Add a person": escAdd, the card at the form\'s top right corner (his D3492, card 159 A)' },
  { file: 'ui/UsersPanel.tsx', at: '    if (!asked) { shutAdd(); return }', now: 'asks', why: 'escAdd: after the ask, nothing at risk — never inside shutAdd, its Cancel and the doors\' quiet closer (the G1-6 check\'s F3)' },
  { file: 'ui/UsersPanel.tsx', at: 'onClick={() => { eatSecondPress(); shutAdd() }}>Cancel', now: 'must not', why: 'Cancel never asks: it already means "throw it away" (his D3413 140 A)' },
  { file: 'ui/SquadronsPanel.tsx', at: 'if (go && canOpen(next)) setOpen(cur => (same(cur, was) ? next : cur))', now: 'asks', why: 'the Discard of the ask opens the one pressed, where the open form is still the one asked about (F1)' },
  { file: 'ui/SquadronsPanel.tsx', at: '    setOpen(next)', now: 'asks', why: 'another squadron\'s or place\'s row, or "+ New squadron", over the open form (swapTo): asks first (his D3413 139 A; READING D3413 R6)' },
  { file: 'ui/SquadronsPanel.tsx', at: '    if (!asked) { setOpen(null); return }', now: 'asks', why: 'closeAsking — the open row\'s own name pressed again (his D3492, card 160 A, "a squadron\'s row … the same") and Escape (card 159 A): after the ask, nothing at risk' },
  { file: 'ui/SquadronsPanel.tsx', at: 'if (go) setOpen(cur => (same(cur, was) ? null : cur))', now: 'asks', why: 'closeAsking\'s Discard: closes the row only where it is still the one asked about' },
  { file: 'ui/SquadronsPanel.tsx', at: 'const close = () => setOpen(null)', now: 'must not', why: 'Cancel, Save and the door\'s quiet closer (his D3413 140 A; a door asks before it closes)' },
  { file: 'ui/SquadronsPanel.tsx', at: 'onMade={id => { setOpen(null); setRing(id) }}', now: 'must not', why: 'after the new squadron is written: nothing typed is lost' },
  { file: 'ui/SquadronsPanel.tsx', at: 'useEscRow(rowKey, rowEl, () => escRef.current(), undefined,', now: 'asks', why: 'Escape on a squadron\'s or a place\'s row, and on "+ New squadron" (G1-fix2 item 15 — the coordinator\'s reading, as its siblings): closeAsking from the latest draw, the card at the form\'s top right corner (his D3492, card 159 A); the keys go back to the row\'s name or to "+ New squadron"' },
]
/* the judge's openings inside a draw (useOpenWorkJudged) — never in another's place (the Fable check's table, U17) */
const JUDGE_OPENINGS: { at: string; why: string }[] = [
  { at: 'next = { ...next, row: { pid: j.openFor, on, typed: typedFrom(on.shown) } }', why: '"Edit on 142 →"\'s landing (openFor): it closes the open row first, but it always comes after a pick of another squadron, whose door asked and closed every form (editOnHome needs home !== unit)' },
  { at: 'next = { ...next, add: addFrom() }', why: 'Quals\' request for the add form (openAdd): taken only where none is open' },
]
const OPENER_FILES = ['ui/UsersPanel.tsx', 'ui/SquadronsPanel.tsx'] as const
const openerLines = (files: Record<string, string>) => OPENER_FILES.flatMap(file =>
  uncomment(files[file] ?? '').split('\n').filter(l => OPENER_RE.test(l) && !/^\s*(const|function)\s+(openWork|shutAdd)\b/.test(l) && !/^\s*export\s+function\s+useEscRow\b/.test(l))
    .map(l => ({ file: file as string, line: l })))
function openerProblems(files: Record<string, string>, roll: readonly OpenerRoll[] = OPENER_ROLL): string[] {
  const found = openerLines(files)
  const out: string[] = []
  for (const f of found) {
    const hits = roll.filter(c => c.file === f.file && f.line.includes(c.at))
    if (hits.length !== 1) out.push(`${f.file}: "${f.line.trim()}" — ${hits.length ? 'matched twice' : 'not in the roll-call: say what this opener or closer does to a half-typed form'}`)
  }
  for (const c of roll) {
    const n = found.filter(f => f.file === c.file && f.line.includes(c.at)).length
    if (n !== (c.n ?? 1)) out.push(`roll-call "${c.at}" (${c.file}) — ${n} lines found`)
  }
  return out
}
/** the body of `const name = (…) => { … }` — the press's own body */
function constBody(src: string, name: string): string | null {
  const at = src.search(new RegExp(`const\\s+${name}\\s*=\\s*\\(`))
  if (at < 0) return null
  let b = src.indexOf('=>', at)
  b = src.indexOf('{', b)
  const start = b
  for (let depth = 0; b < src.length; b++) { if (src[b] === '{') depth++; else if (src[b] === '}' && --depth === 0) break }
  return src.slice(start, b + 1)
}
const askBefore = (body: string | null, ask: string, write: string): boolean => {
  if (!body) return false
  const a = body.indexOf(ask), w = body.lastIndexOf(write)
  return a > -1 && w > -1 && a < w
}

describe('R12 — G1-5: every opener of a form in another\'s place on Users and Squadrons, and every quiet closer there, says what it loses', () => {
  it('every call is in the roll-call once (the folds twice), with what it does now', () => {
    expect(openerProblems(allSrc())).toEqual([])
    for (const r of OPENER_ROLL) expect(r.why.length, r.at).toBeGreaterThan(15)
  })
  it('the judge\'s two in-draw openings are the listed ones: neither ever opens in another\'s place', () => {
    const src = uncomment(read('ui/UsersPanel.tsx'))
    for (const j of JUDGE_OPENINGS) expect(src.split(j.at).length - 1, j.at).toBe(1)
  })
  it('each "asks" stands before its write: a man\'s row (toggle), Give access (openGive), Squadrons\' one form (swapTo)', () => {
    const users = uncomment(read('ui/UsersPanel.tsx')), sqns = uncomment(read('ui/SquadronsPanel.tsx'))
    expect(askBefore(constBody(users, 'toggle'), "askDiscardAt({}, ['userrow', 'archrow'])", 'openRow(pid, at)'), 'toggle').toBe(true)
    expect(askBefore(constBody(users, 'openGive'), "askDiscardAt({}, ['giveaccess'])", "openWork('give'"), 'openGive').toBe(true)
    expect(askBefore(constBody(sqns, 'swapTo'), 'askDiscardAt({}, [formOf(open)])', 'setOpen(next)'), 'swapTo').toBe(true)
    expect(/onClick=\{\(\) => swapTo\(\{ kind: 'new' \}\)\}/.test(sqns), '"+ New squadron" goes through swapTo').toBe(true)
    /* (G1-5 part (g) — his D3492: the row's own name pressed again and Escape ask before they close) */
    expect(askBefore(constBody(users, 'closeAsking'), "askDiscardAt({}, ['userrow', 'archrow'], at ?? undefined)", 'closeRow()'), 'Users closeAsking').toBe(true)
    expect(askBefore(constBody(users, 'escAdd'), "askDiscardAt({}, ['addperson'], cornerOf(addRef.current))", 'shutAdd()'), 'escAdd').toBe(true)
    expect(askBefore(constBody(sqns, 'closeAsking'), 'askDiscardAt({}, [formOf(was)], at ?? undefined)', 'setOpen(null)'), 'Squadrons closeAsking').toBe(true)
    expect(/editing === pid && \(rowPlace === null \|\| rowPlace === at\)\) \{ closeAsking\(\); return \}/.test(users), 'his name pressed again: closeAsking').toBe(true)
    expect(/isOpen\(kind, id\) \? closeAsking\(\) : swapTo/.test(sqns), 'a Squadrons row pressed again: closeAsking').toBe(true)
  })
  it('row 6 (U12): the ring\'s ask sits in openNotice before both of its openAdminUsers calls, after their "no row" returns; ui/topstate.ts imports nothing from ui/guard.ts (the Fable check\'s F2)', () => {
    const src = uncomment(read('ui/topstate.ts'))
    expect(importsOf('ui/topstate.ts', src).some(im => im.mod === 'ui/guard'), 'no import of ui/guard.ts').toBe(false)
    const body = fnBody(src, 'openNotice')!
    const post = body.indexOf('if (ringAsks(String(po.who), where, o, again)) return'), postOpen = body.indexOf('openAdminUsers({ person: po.who }')
    const postNoRow = body.indexOf('if (!p || p.deleted || p.special) { markNoticeRead(n.id); notify(); return }')
    const plan = body.indexOf('if (ringAsks(who, where, o, again)) return'), planOpen = body.indexOf('openAdminUsers({ person: who }')
    const planNoRow = body.indexOf('if (!page) { read(); notify(); return }')
    expect([post, plan, postNoRow, planNoRow].every(i => i > -1), 'each found').toBe(true)
    expect([postNoRow < post, post < postOpen, planNoRow < plan, plan < planOpen], 'the order').toEqual([true, true, true, true])
    const ring = fnBody(src, 'ringAsks')!
    expect(ring.includes("if (where !== 'here' || CURPAGE !== 'admin') return false"), 'only where the squadron is the one shown and Admin is shown').toBe(true)
  })
  it('(the scan\'s own check, true on any code) a planted opener is reported; a listed one lost is caught; an ask moved after its write is caught', () => {
    const files = allSrc()
    expect(openerProblems({ ...files, 'ui/UsersPanel.tsx': files['ui/UsersPanel.tsx']! + "\nconst x = () => openWork('give', y)\n" }).some(p => /not in the roll-call/.test(p))).toBe(true)
    expect(openerProblems({ ...files, 'ui/SquadronsPanel.tsx': files['ui/SquadronsPanel.tsx']!.split('const close = () => setOpen(null)').join('const close = () => {}') }).some(p => /0 lines found/.test(p))).toBe(true)
    expect(askBefore("{ setOpen(next); askDiscardAt({}, [formOf(open)]) }", 'askDiscardAt({}, [formOf(open)])', 'setOpen(next)')).toBe(false)
  })
})

/* G1-FIX4 ITEM 3 — EVERY CALLER OF THE DOOR HELPERS PASSES A `still`, OR SAYS WHY IT NEED NOT. Three rounds of blind reads kept
   finding doors whose rights or validity check ran only after the forms (or the Tracker's chart edits) were already gone,
   for a step that then never happened. The fix was made in the shared helpers (G1-fix4 items 1 and 2): each takes the
   caller's `still` — is the press still one that would go through — judged before anything closes, saves or discards. This
   roll-call lists every call of those helpers outside the tests, with its cell — HAS IT (a `still` on the call), ITS DEFAULT
   (the helper's own default `still` is the caller's), or MUST NOT (why nothing that can change while the question stands
   would stop the press) — so the next door cannot be added without one: a new call fails here until it is given its cell.
   Its first run found one more of the same shape — the switch to the member view (state/store.ts switchFrom; its test in
   state/msq-guard-pick-rights.test.tsx). */
/* G1-FIX5 ITEM 2 — THE ROLL WIDENED TO THE ASKING HELPERS (the fifth reads' Opus F2, Fable F3, the security read's tidiness
   note): the day list's own helper `askEditorThen` was built on `askSheet`, which this roll did not read, and had the very
   fault it exists to catch. So every call of the app's asking helpers is on it too — `askSheet`, `askDiscard`, `askDiscardAt`
   and the day list's `askEditorThen` — and two more cells: HANDS ON (a helper judging or handing on its own caller's `still`,
   `holds` the exact place it does so) and IN ITS THEN (a door that re-judges its press in its own answer's step, before
   anything closes, `holds` the place). And a HAS IT cell names the function its `still` calls (`calls`), the `still`
   read inline (`still: …`) or from its named definition above the call (`name`) — so `still: () => true` fails. */
type StillCell = {
  file: string; helper: string; at: string; why: string
  cell: 'has it' | 'its default' | 'must not' | 'hands on' | 'in its then'
  /** has it: the function the `still` calls; name: the `still`'s name where it is passed by name (default `still`) */
  calls?: string; name?: string
  /** hands on, in its then: the exact text, in the same file, where the `still` is judged or handed on, or the press re-judged */
  holds?: string
  /** the call's whole line is `at` (where `at` alone is also part of another call's line) */
  whole?: boolean
}
const STILL_HELPERS = ['askWarSwitch', 'askOtherSheets', 'trackerSwitchAskAtDoor', 'trackerSwitchAsk', 'trackerAtDoor', 'askSheet', 'askDiscard', 'askDiscardAt', 'askEditorThen']
const STILL_ROLL: StillCell[] = [
  { file: 'leavewar/ui/Chrome.tsx', helper: 'askWarSwitch', at: 'goClashWar(c)', cell: 'has it', calls: 'getState', why: 'the clash line: the strip is an admin\'s — role admin judged before the panel closes (G1-fix4 item 1, security S2)' },
  { file: 'leavewar/ui/WarSheet.tsx', helper: 'askOtherSheets', at: "btn.closest('.bidsheet')", cell: 'has it', calls: 'createWarProblem', why: 'Create: no createWarProblem — a period made meanwhile or his right gone closes nothing (G1-fix4 item 1)' },
  { file: 'ui/interactions.ts', helper: 'askWarSwitch', at: 'at: mkp', cell: 'has it', calls: 'canEditSched', why: '"Create the period": canEditSched() and no createOilPeriodProblem (G1-fix4 item 1)' },
  { file: 'leavewar/ui/Chrome.tsx', helper: 'askWarSwitch', at: 'differs: to !== period.id', cell: 'has it', calls: 'getState', why: 'the Period picker: the period picked still one of the squadron\'s — an Undo of its Create can take it away under the card (G1-fix5 item 5, the fifth reads\' Opus F5); viewing a period needs no right, and a change of squadron or person answers the card Keep editing (ui/discard.ts)' },
  { file: 'leavewar/ui/ApprovalsPage.tsx', helper: 'askWarSwitch', at: 'selectWar(e.warId)', cell: 'has it', calls: 'getState', why: 'Approvals\' "+N pending in …": as the Period picker — the period still there (G1-fix5 item 5); the war switch needs no right' },
  /* (re-pointed at G1-fix7 — Astra's read of fix round 6, finding 1 step 4: "must not" was untrue for a line that leaves his
     bell while the card stands; the bell line's own `still`, in its opts, is now this question's too) */
  { file: 'leavewar/sync.ts', helper: 'askWarSwitch', at: 'enter)', cell: 'hands on', holds: 'still: pass.still, refused: pass.gone }, enter)', why: 'a bell line about the other war of his own squadron: the press\'s own `still` (the line still in his bell and still one that opens something — ui/topstate.ts tapStands) judged after the card before the Leave War windows close, its `gone` run instead (G1-fix7)' },
  /* (re-pointed at G1-fix8 item 1: was "its default" — mayRead alone; the pick now hands the question its `stands`, mayRead
     and the press's own `still` together, so "Edit on 142 →" with the man moved away is a Stay) */
  { file: 'state/pick.ts', helper: 'trackerAtDoor', at: 'trackerAtDoor(u, () => stands(u, opts))', cell: 'hands on', holds: 'const stands = (u: string, opts: GuardOpts): boolean => mayRead(u) && (!opts.still || opts.still())', why: 'the pick: the squadron still his to read (mayRead, G1-fix4 item 2) and the press\'s own `still`, handed on (G1-fix8 item 1)' },
  { file: 'state/belltap.ts', helper: 'trackerAtDoor', at: 'trackerAtDoor(u, still)', cell: 'has it', calls: 'ownPageMayBe', why: 'the bell\'s door: its own first check — his pages may still be the line\'s squadron (G1-fix4 item 2)' },
  { file: 'state/pick.ts', helper: 'trackerSwitchAskAtDoor', at: 'false, still)', cell: 'hands on', holds: 'trackerSwitchAskAtDoor(String(unitById(u)?.num ?? u), false, still)', why: 'trackerAtDoor hands on its caller\'s `still` (G1-fix4 item 2)' },
  { file: 'state/pick.ts', helper: 'trackerSwitchAsk', at: 'return trackerSwitchAsk(', cell: 'must not', why: 'askBeforeEntering — no caller since step KR-4 (its own comment); a new caller would come through this roll' },
  { file: 'state/store.ts', helper: 'trackerSwitchAskAtDoor', at: "'the member view'", cell: 'has it', calls: 'maySwitchViewHere', why: 'the switch to or from the member view: its own right, maySwitchViewHere() and the view unchanged (G1-fix4 item 3, this roll-call\'s find)' },
  { file: 'state/store.ts', helper: 'trackerSwitchAskAtDoor', at: 'unitById(home)', cell: 'hands on', holds: 'false, kept?.opts.still)', why: 'the landing on his own squadron (landOwn): his home is always his to read, so no right can go under the question; the press it lands for hands its own `still` in its opts, judged after his answer (the bell\'s OIL question still his — G1-fix5 item 9); after it only "Not saved" stops it (D2594)' },
  { file: 'tracker/role.js', helper: 'trackerSwitchAskAtDoor', at: 'trackerSwitchAskAtDoor(to, back, still)', cell: 'hands on', holds: 'const p = trackerSwitchAskAtDoor(to, back, still)', why: 'its own wait for an earlier question: the same `still` handed on' },
  { file: 'tracker/role.js', helper: 'trackerSwitchAsk', at: 'trackerSwitchAsk(to, back, still)', cell: 'hands on', holds: 'return trackerSwitchAsk(to, back, still)', why: 'the door\'s ask: the same `still` handed on to the question (core.js judges it after his answer)' },
  /* G1-fix5 item 2 — the asking helpers' callers */
  { file: 'leavewar/ui/DayList.tsx', helper: 'askEditorThen', at: 'setEditing(null), adminNow', cell: 'has it', name: 'adminNow', calls: 'getState', why: '"Edit…" again on the award open: an admin\'s button — role admin as the war\'s store reads it now (G1-fix5 item 2)' },
  { file: 'leavewar/ui/DayList.tsx', helper: 'askEditorThen', at: 'openFresh(id), awardStill(id)', cell: 'has it', name: 'awardStill', calls: 'oilOnDay', why: 'another award\'s "Edit…": role admin and that award still on the day (G1-fix5 item 2; its editor read afresh, item 1)' },
  { file: 'leavewar/ui/DayList.tsx', helper: 'askEditorThen', at: 'moveStill(id)', cell: 'has it', name: 'moveStill', calls: 'movableRecords', why: 'Move: the record still one this role may move — the store\'s own rule, which reads the role (G1-fix5 item 2)' },
  { file: 'leavewar/ui/DayList.tsx', helper: 'askSheet', at: 'askSheet(panel, btn, count)', cell: 'hands on', holds: 'if (go && still()) then()', why: 'askEditorThen\'s own ask: its caller\'s `still` judged after his answer, before the press runs (its three callers above)' },
  { file: 'leavewar/ui/sheetask.ts', helper: 'askDiscardAt', at: "askDiscardAt(pass, alsoPage ? ['lwsheet'", cell: 'hands on', holds: 'if (!stands(still)) { refused?.(); return }', why: 'askWarSwitch\'s own ask: its caller\'s `still` judged after his answer, before the windows close (its callers above)' },
  { file: 'leavewar/ui/sheetask.ts', helper: 'askDiscard', at: 'void askDiscard({ forms, at: o.at }).then(', cell: 'hands on', holds: 'if (ok && stands(o.still)) leave()', why: 'Open for bidding checks the admin right again before closing the picked days' },
  { file: 'leavewar/ui/sheetask.ts', helper: 'askDiscard', at: 'return askDiscard({ forms, at }).then(', cell: 'hands on', holds: 'if (!go || !stands(still)) return false', why: 'askOtherSheets\' own ask: its caller\'s `still` judged after his answer, before the windows close (its caller above)' },
  { file: 'leavewar/ui/sheetask.ts', helper: 'askDiscard', at: 'return askDiscard({ forms, at })', whole: true, cell: 'must not', why: 'askSheet\'s own body: it only asks and closes nothing — each of its callers is on this roll' },
  { file: 'ui/guard.ts', helper: 'askDiscard', at: 'go: askDiscard({ forms, at: where })', cell: 'must not', why: 'the guard\'s askDiscardAt\'s own body: it only asks and closes nothing — each caller of askDiscardAt is on this roll' },
  { file: 'ui/trackerdiscard.ts', helper: 'askDiscard', at: 'const p = askDiscard({ forms, at: ready })', cell: 'must not', why: 'the Tracker\'s own windows (Edit details, Edit poke-ball — his D3436 152 A): Escape or a press outside is the window\'s own close, the closing is the press itself, whatever changes under the card' },
  { file: 'leavewar/ui/Matrix.tsx', helper: 'askSheet', at: 'askSheet(panel, at, count)', cell: 'in its then', holds: 'if (!panel.isConnected || !at.isConnected) return', why: 'Fold Manning only if the Required panel and the button that asked are both still on the page after Discard.' },
  { file: 'leavewar/ui/EventSheet.tsx', helper: 'askSheet', at: 'typesBack()', cell: 'must not', why: 'the presets window\'s "‹" — its ✕ (G1-fix2 item 8): the step back is the press itself; no right or record of the war can stop it' },
  { file: 'leavewar/ui/Sheet.tsx', helper: 'askSheet', at: 'if (go) close()', cell: 'must not', why: 'a Leave War window\'s ✕, Escape or a tap outside (his D3413 140 A, D3613 121 A): the window\'s own close is the press itself' },
  { file: 'leavewar/ui/Sheet.tsx', helper: 'askSheet', at: 'askSheet(panel, day, countRef.current)', cell: 'must not', why: 'a press on a grid day outside the window: the close is the tap outside, ruled (D3613 121 A); the day is then pressed again by its own handler, which reads the day afresh, nothing once the day has left the page (sheetask.ts pressAgain)' },
  { file: 'leavewar/ui/OilTracker.tsx', helper: 'askDiscard', at: 'at: ctl ?? stand?.el ?? null', cell: 'must not', why: 'a press outside the award editor or the credit bar: the close is ruled for the press (his D2176, D3613); the control is then pressed again by its own handler, which reads the award afresh, nothing once it has left the page' },
  { file: 'ui/FloatWindow.tsx', helper: 'askDiscard', at: 'if (go) closeRef.current()', cell: 'must not', why: 'a floating window\'s ✕ or Escape: the window\'s own close is the press itself' },
  { file: 'ui/DaysWindow.tsx', helper: 'askDiscard', at: 'const done = askDiscard({ forms, at }), asked = discardStanding()', cell: 'must not', why: 'the Calendar\'s side form swapped for another (D3413 139 A, D3446): no right is read inside the Calendar window, and the new form is the Calendar\'s own blank or line form' },
  { file: 'state/belltap.ts', helper: 'askDiscardAt', at: 'askDiscardAt(opts, loses)', cell: 'must not', why: 'closes nothing itself: Discard runs the bell line again from its first check (`again`), which closes only at the change' },
  { file: 'state/doorwait.ts', helper: 'askDiscardAt', at: 'askDiscardAt(opts)', cell: 'must not', why: 'closes nothing itself: Discard hands his answer back and the door runs its steps 1–3 again before closing anything (discardFirst)' },
  /* (re-pointed at G1-fix6 item 3 — Astra's read of fix round 5, finding 2: "runs setPage again" did not run the press again —
     the page changed and Help's report went before the press's `then` found its input gone. Each now judges the press's own
     `still`, handed in its opts, after Discard and before anything changes — goneSince) */
  { file: 'state/store.ts', helper: 'askDiscardAt', at: "askDiscardAt(o, 'page')", cell: 'hands on', holds: 'if (!go || goneSince(o)) return', why: 'the page door within one squadron: after Discard the press\'s own `still` (the bell\'s input line: still his, its input still there) is judged before the page changes; false — nothing changes, the press\'s `gone` runs (the line again: read, "That input is gone", his D3368)' },
  { file: 'state/store.ts', helper: 'askDiscardAt', at: "askDiscardAt(k.opts, p != null ? 'signout' : 'all')", cell: 'hands on', holds: 'if (!go || goneSince(k.opts)) return', why: 'the kept door (ownFirst): after Discard the press\'s own `still` is judged before the door runs again and the landing closes anything; false — nothing closes, its `gone` runs' },
  { file: 'state/undo-wire.ts', helper: 'askDiscardAt', at: 'askDiscardAt(held ?', cell: 'must not', why: 'Discard runs the press again. A period switch closes war windows after restore checks, a stuck one refusing the step. Other in-place forms close after the step is seen taken (rerun).' },
  { file: 'ui/topstate.ts', helper: 'askDiscardAt', at: 'askDiscardAt(o, lost)', cell: 'must not', why: 'the bell line on Admin: closes nothing itself — Discard runs the line again (openNotice\'s `again`, which checks the line is still his)' },
  { file: 'ui/logout.ts', helper: 'askDiscardAt', at: "askDiscardAt({}, 'signout')", cell: 'must not', why: 'Logout is never refused (D2592, D3436; D3442 reading 11): nothing can change under the card that stops the signing out' },
  { file: 'ui/SquadronsPanel.tsx', helper: 'askDiscardAt', at: 'askDiscardAt({}, [formOf(open)])', cell: 'in its then', holds: 'if (go && canOpen(next)) setOpen(cur => (same(cur, was) ? next : cur))', why: 'another row: re-judged in its answer\'s step — the row may still be opened and the open one is still the one asked about — before the first closes (one setOpen)' },
  { file: 'ui/SquadronsPanel.tsx', helper: 'askDiscardAt', at: 'askDiscardAt({}, [formOf(was)], at ?? undefined)', cell: 'must not', why: 'the row\'s own fold (its name pressed again, Escape — D3492): the closing is the press itself, only the row asked about' },
  { file: 'ui/UsersPanel.tsx', helper: 'askDiscardAt', at: "askDiscardAt({}, ['userrow', 'archrow'])", cell: 'in its then', holds: 'if (go && l && l.work.row?.pid === was && l.canOpen(pid, at)) l.openRow(pid, at)', why: 'another person\'s row: re-judged in its answer\'s step on the page as it stands (`latest`, canOpen) before the first row is replaced' },
  { file: 'ui/UsersPanel.tsx', helper: 'askDiscardAt', at: "askDiscardAt({}, ['giveaccess'])", cell: 'in its then', holds: 'if (go && l && l.work.give?.id === was) l.openGiveFor(r.id)', why: 'another request\'s Give access: re-judged in its answer\'s step — the request still waiting (openGiveFor reads it afresh, nothing if gone) before the first is replaced' },
  { file: 'ui/UsersPanel.tsx', helper: 'askDiscardAt', at: "askDiscardAt({}, ['userrow', 'archrow'], at ?? undefined)", cell: 'must not', why: 'the row\'s own fold (its name pressed again, Escape — D3492): the closing is the press itself, only the row asked about' },
  { file: 'ui/UsersPanel.tsx', helper: 'askDiscardAt', at: "askDiscardAt({}, ['addperson']", cell: 'must not', why: '"Add a person"\'s Escape (D3492 159 A): the closing is the press itself' },
  { file: 'ui/HolidaysPanel.tsx', helper: 'askDiscardAt', at: 'askDiscardAt({}, { step: { changes, restores: false }, aside: true }, at)', cell: 'in its then', holds: 'void asked.go.then(go => { if (go && stands()) save() })', why: 'a holiday saved, deleted or brought in by a sheet in the Calendar window, the Leave War\'s event window open (his D4991): closes nothing itself — Discard runs the save again, worked out afresh, if the form or the sheet\'s preview it was pressed in still stands; the store judges his right, and only a change that went through closes the event window' },
]
function stillCalls(files: Record<string, string>): { file: string; helper: string; line: string }[] {
  const out: { file: string; helper: string; line: string }[] = []
  for (const [file, raw] of Object.entries(files)) {
    for (const line of uncomment(raw).split('\n')) {
      for (const h of STILL_HELPERS) {
        if (new RegExp(`\\b${h}\\(`).test(line) && !new RegExp(`function ${h}\\(`).test(line)) out.push({ file, helper: h, line })
      }
    }
  }
  return out
}
const cellAt = (r: StillCell, line: string) => (r.whole ? line.trim() === r.at : line.includes(r.at))
/* what a "has it" `still` runs: inline (`still: …` on the call's line), else its named definition, the nearest
   `const <name> = …` above the call in the same file (G1-fix5 item 2) */
function stillBody(src: string, line: string, name: string): string | null {
  const inline = /\bstill\s*:\s*(.*)$/.exec(line)
  if (inline) return inline[1]!
  if (!new RegExp(`\\b${name}\\b`).test(line)) return null
  const lines = uncomment(src).split('\n')
  const at = lines.findIndex(l => l === line)
  for (let i = (at < 0 ? lines.length : at) - 1; i >= 0; i--) {
    const m = new RegExp(`\\bconst ${name}\\s*=\\s*(.*)$`).exec(lines[i]!)
    if (m) return m[1]!
  }
  return null
}
function stillProblems(files: Record<string, string>, roll: StillCell[]): string[] {
  const calls = stillCalls(files)
  const p: string[] = []
  for (const c of calls) {
    if (!roll.some(r => r.file === c.file && r.helper === c.helper && cellAt(r, c.line))) p.push(`${c.file}: ${c.helper}( not in the roll-call — "${c.line.trim()}"`)
  }
  for (const r of roll) {
    const at = calls.filter(c => c.file === r.file && c.helper === r.helper && cellAt(r, c.line))
    if (at.length !== 1) { p.push(`${r.file} ${r.helper} "${r.at}": ${at.length} lines found`); continue }
    if (r.cell === 'has it') {
      const body = stillBody(files[r.file]!, at[0]!.line, r.name ?? 'still')
      if (body === null) p.push(`${r.file} ${r.helper} "${r.at}": no \`still\` on the call`)
      else if (!r.calls || !new RegExp(`\\b${r.calls}\\(`).test(body)) p.push(`${r.file} ${r.helper} "${r.at}": its \`still\` calls no ${r.calls ?? '(no function named)'} — "${body.trim()}"`)
    }
    if ((r.cell === 'hands on' || r.cell === 'in its then') && (!r.holds || !uncomment(files[r.file]!).includes(r.holds))) {
      p.push(`${r.file} ${r.helper} "${r.at}": where it judges or hands on its \`still\` ("${r.holds ?? ''}") is not in the file`)
    }
    if (r.why.length < 16) p.push(`${r.file} ${r.helper} "${r.at}": no reason`)
  }
  return p
}
describe('G1-fix4 item 3 — every caller of the door helpers passes a `still`, or says why it need not', () => {
  it('every call outside the tests is on the roll, each found once; each "has it" passes a `still`; each carries its reason', () => {
    expect(stillProblems(allSrc(), STILL_ROLL)).toEqual([])
  })
  /* G1-fix6 item 3 (Astra's read of fix round 5, finding 2): the page door's other waits judge the press's `still` too — the
     save the kept door waited for, and the landing after a wait (its Tracker question judges it itself, above) */
  it('G1-fix6 item 3 — the page door judges the press\'s `still` after every wait: its card (both roads), a save waited for, the landing after a wait', () => {
    const src = uncomment(read('state/store.ts'))
    expect(src).toContain("if (r === 'go' && !goneSince(k.opts)) again()")
    expect(fnBody(src, 'landAfterAsk')).toContain('if (kept && goneSince(kept.opts)) return false')
    expect(fnBody(src, 'goneSince')).toContain('o.gone?.()')
  })
  it('"its default": trackerAtDoor\'s own default `still` stands (the pick\'s mayRead)', () => {
    expect(uncomment(read('state/pick.ts'))).toContain('export function trackerAtDoor(u: string, still: () => boolean = () => mayRead(u))')
  })
  it('(the scan\'s own check, true on any code) a planted caller is reported; a `still` lost is caught; a definition and a comment are no call', () => {
    const files = allSrc()
    expect(stillProblems({ ...files, 'ui/x.tsx': "askWarSwitch({ differs: true }, () => go())" }, STILL_ROLL).some(p => /not in the roll-call/.test(p))).toBe(true)
    const lost = files['leavewar/ui/Chrome.tsx']!.split(", still: () => getState().role === 'admin' }").join(' }')
    expect(stillProblems({ ...files, 'leavewar/ui/Chrome.tsx': lost }, STILL_ROLL).some(p => /no `still` on the call/.test(p))).toBe(true)
    expect(stillCalls({ 'a.ts': 'export function askWarSwitch(o) {}\n/* askWarSwitch({}) */\n// trackerAtDoor(u)' })).toEqual([])
  })
  /* G1-fix5 item 2 (the fifth reads' Opus and security tidiness notes): a "has it" cell that only needs the word `still` on
     the line passed `still: () => true` — so each names the function its `still` calls, and a bare answer fails */
  it('G1-fix5 item 2 — a `still` that calls nothing (a bare `() => true`) fails its "has it" cell, inline or named', () => {
    const files = allSrc()
    const bare = files['leavewar/ui/Chrome.tsx']!.split("still: () => getState().role === 'admin'").join('still: () => true')
    expect(stillProblems({ ...files, 'leavewar/ui/Chrome.tsx': bare }, STILL_ROLL).some(p => /calls no getState/.test(p))).toBe(true)
    const named = files['leavewar/ui/DayList.tsx']!.split('const moveStill = (id: string) => () => movableRecords(').join('const moveStill = (id: string) => () => true || (')
    expect(stillProblems({ ...files, 'leavewar/ui/DayList.tsx': named }, STILL_ROLL).some(p => /calls no movableRecords/.test(p))).toBe(true)
    /* a new press of the day list, or a new caller of the asking helpers, is reported until it is given its cell */
    expect(stillProblems({ ...files, 'leavewar/ui/x.tsx': 'askEditorThen(btn, () => go(), () => true)\nvoid askSheet(p, b, c).then(go => { if (go) x() })' }, STILL_ROLL).filter(p => /not in the roll-call/.test(p))).toHaveLength(2)
  })
})

/* G1-FIX7 ITEM 3 — EVERY PAGE-DOOR CALLER SAYS WHETHER ITS PRESS STILL STANDS (chat 325, 9 Dec 26; his D2233; the reads of fix
   round 6: the fresh Fable's tidiness note 2, the security read's note 3). The page door judges a press again after its
   "Discard what you typed?" card, a save it waited for or a landing after a wait ONLY by the `still` the press handed it
   (state/store.ts goneSince). Handing it was opt-in, so each round found the next caller that had not. So every call of the
   page door (R11 (a)'s lines) and of its helpers (R11 (a2)'s calls) has a row here:
   - 'hands'    — it hands the page door a `still`: `via` is the text on the call that carries it (`...o` — the bell's own opts,
                  built once; `pass` / `opts` — a helper handing on its caller's; `still:` inline), `holds` the exact text, in
                  `holdsIn` (the same file unless named), where that `still` is built or handed on;
   - 'must not' — nothing the press opens can go while a card stands, or no card can stand: with the reason.
   A call that names a bell door ('line', 'bell', 'card' — state/guard.ts STILL_DOORS) must be 'hands', whatever its row
   says. The second hold is the test set-ups' checker, loud in every test at the page door itself (testing/entry-checker.ts
   `press`; ui/msq-guard-tap-stands.test.tsx). */
type StandsRoll = { file: string; at: string; stands: 'hands' | 'must not'; via?: string; holds?: string; holdsIn?: string; why: string }
const O_LINE = 'const o: GuardOpts = { line: n.id, ...(carried ? { discard: [...carried] } : {}), still: stands, gone: () => again() }'
const O_INPUT = 'opts = { ...opts, still: goes }'
const O_PERIOD = 'const o: PageOpts = { ...pass, still: () => (!pass.still || pass.still()) && free() }'
const NO_FORM_LW = 'pressed on the Leave War, where no counted page form can be open: no card can stand at its page change'
const STANDS_ROLL: StandsRoll[] = [
  /* the page door's own callers (R11 (a)) */
  { file: 'ui/Shell.tsx', at: 'const nav = (p: string) => { setPage(p)', stands: 'must not', why: 'a page tab opens the page itself, nothing on it: a page no longer offered after the card is the page door\'s own road (pageOffered, read afresh at the run again)' },
  { file: 'ui/Drawer.tsx', at: 'const go = () => { const r = setPage(p)', stands: 'must not', why: 'a ☰ menu page link, as a page tab: the page itself, read afresh at the run again' },
  { file: 'ui/Login.tsx', at: 'setPage(back)', stands: 'must not', why: 'a sign-in reopening its page: a fresh session holds no form, so no card can stand' },
  { file: 'powerapps/signin.ts', at: 'setPage(back)', stands: 'must not', why: 'the Power Apps sign-in reopening its page: a fresh session holds no form, so no card can stand' },
  { file: 'ui/logout.ts', at: "setPage('tracker', discard", stands: 'must not', why: 'the Tracker brought forward at Logout carries Logout\'s answer: the page door asks nothing more, and the Tracker page is the target itself' },
  { file: 'probe-bridge.ts', at: 'w.setPage = (p: string) => { setPage(p)', stands: 'must not', why: 'a test aid, not a press' },
  { file: 'ui/topstate.ts', at: "setPage('help', { door: 'bell', still: () => me() === who && bugAlert() }, () =>", stands: 'hands', via: 'still: () => me() === who && bugAlert()', holds: "setPage('help', { door: 'bell', still: () => me() === who && bugAlert() }", why: 'the bell\'s bug-report tap: a report still new to him — seen meanwhile on his other device, or his right to read them gone, Discard changes nothing and says no "new bug report" (G1-fix7)' },
  { file: 'ui/interactions.ts', at: "setPage('leavewar', pass); notify()", stands: 'must not', why: 'Edit Schedule\'s "create the period": judged by its own ask before it (askWarSwitch\'s `still` — canEditSched, no createOilPeriodProblem — on the door helpers\' roll), whose answer names every form, so the page door raises no card' },
  { file: 'leavewar/sync.ts', at: "if (CURPAGE !== 'inputs') setPage('inputs')", stands: 'must not', why: NO_FORM_LW },
  { file: 'ui/WelcomeBack.tsx', at: "setPage('quals', {}, () =>", stands: 'must not', why: 'the welcome card\'s "Check my quals": Quals is the target itself, and what its `then` marks (his card seen, his row outlined) is about himself, read as it runs' },
  { file: 'ui/topstate.ts', at: "setPage('inputs', opts, waited =>", stands: 'hands', via: 'opts', holds: O_INPUT, why: 'openInputOnPage builds it for every caller: the same person, the caller\'s own test, the input still there (`goes`)' },
  { file: 'leavewar/sync.ts', at: "setPage('inputs', {}, () =>", stands: 'must not', why: 'openInputWindow, ' + NO_FORM_LW },
  { file: 'ui/topstate.ts', at: "ownSquadronFirst({ door: 'line', ...o }, () =>", stands: 'hands', via: '...o', holds: O_LINE, why: 'a holiday\'s line: the bell line\'s own opts, built once (the line still in his bell)' },
  { file: 'ui/topstate.ts', at: "setPage('inputs', { door: 'line', ...o }, () =>", stands: 'hands', via: '...o', holds: O_LINE, why: 'his SANS reminder: the bell line\'s own opts — a reminder that left his bell under the card opens nothing (G1-fix7)' },
  { file: 'ui/adminopen.ts', at: "setPage('admin', pass, () =>", stands: 'hands', via: 'pass', holds: "setPage('admin', pass, () =>", why: 'openAdminUsers hands on its caller\'s opts whole — each caller has its row below' },
  { file: 'leavewar/sync.ts', at: "setPage('leavewar', pass, () => { go()", stands: 'hands', via: 'pass', holds: 'still: pass.still, refused: pass.gone }, enter)', why: 'openWarAt hands on its caller\'s opts whole, and judges the same `still` at its own question first — its caller has its row below' },
  { file: 'leavewar/sync.ts', at: "setPage('leavewar', o, () => { askNewWar", stands: 'hands', via: 'o', holds: O_PERIOD, why: 'openNewPeriod builds it for every caller, over any `still` its caller hands: the same person, the same squadron, Create still not refused for these dates (`free` — createWarProblem; G1-fix8 item 3)' },
  { file: 'state/undo-wire.ts', at: "stepPage(land.primary, answered ? { discard: [...answered] } : {}) !== 'went'", stands: 'must not', why: 'the Undo\'s own page landing: asked in the Undo\'s hook before the step, which re-judges the step itself (rerun); stepPage raises no card' },
  /* the helpers' callers (R11 (a2)) */
  { file: 'ui/topstate.ts', at: 'openAdminUsers({}, then', stands: 'hands', via: '...o', holdsIn: 'state/belltap.ts', holds: 'const o: GuardOpts = { ...(carried ? { discard: [...carried] } : {}), still: waiting }', why: 'the bell\'s access request: openBellRequest builds it into the opts it hands to `open` — the request still waiting, the same person (G1-fix7)' },
  { file: 'ui/topstate.ts', at: 'openInputOnPage(iid, () => setOilAsk(', stands: 'hands', via: 'oilStill', holds: O_INPUT, why: 'the bell\'s OIL tap: its own test (the same person, the question still his — oilStill) built into the page door\'s `still` by openInputOnPage, with the input still there' },
  { file: 'ui/topstate.ts', at: 'openAdminUsers({ person: po.who }', stands: 'hands', via: '...o', holds: O_LINE, why: 'a posting line: the bell line\'s own opts — the man deleted under the card opens nothing, the line read (G1-fix7; D1691)' },
  { file: 'ui/topstate.ts', at: 'openAdminUsers({ person: who }', stands: 'hands', via: '...o', holds: O_LINE, why: 'a squadron\'s Plan line: the bell line\'s own opts — the man archived under the card opens nothing, the line read (G1-fix7; D1691)' },
  { file: 'ui/topstate.ts', at: 'openWarAt(day', stands: 'hands', via: '...o', holds: O_LINE, why: 'a Leave War line: the bell line\'s own opts — a line that left his bell under the card opens nothing (G1-fix7)' },
  { file: 'ui/topstate.ts', at: 'openInputOnPage(n.iid', stands: 'hands', via: '...o', holds: O_LINE, why: 'an input\'s line: the bell line\'s own opts, and openInputOnPage\'s own `goes` over them (G1-fix6 item 3)' },
  { file: 'ui/OilDayList.tsx', at: 'openInputOnPage(iid', stands: 'hands', via: 'openInputOnPage(', holdsIn: 'ui/topstate.ts', holds: O_INPUT, why: 'the OIL list\'s card: openInputOnPage builds it — the same person, the input still there' },
  { file: 'ui/QualsPage.tsx', at: 'openAdminUsers({ newPerson: true }', stands: 'must not', why: 'Quals\' "+ Add person": a blank form on Admin → Users, nothing of it that can go; nothing of two boxes can be open on Quals, so no card stands' },
  { file: 'ui/UsersPanel.tsx', at: 'openAdminUsers({ person: p.pid, open: true })', stands: 'must not', why: '"Edit on 142 →" lands on Admin already shown: the page asked for is the page shown, so the page door asks nothing and no card can stand' },
  { file: 'ui/SquadronsPanel.tsx', at: 'openAdminUsers({ whole: true }, () => eatAnswerTwin(() => false))', stands: 'must not', why: '"Make an admin on 150 →" (D4720) lands on Admin already shown: the page door asks nothing there, and the press judged itself as the pick landed' },
  /* (re-pointed at G1-fix8 item 3 — the fresh Opus's L1, Astra 4 of fix round 7's reads: both were "must not" with a reason
     that said the target can go. openNewPeriod now builds the `still` itself, so each button hands it by calling it) */
  { file: 'ui/HolidaysPanel.tsx', at: 'openNewPeriod(g.from', stands: 'hands', via: 'openNewPeriod(', holdsIn: 'leavewar/sync.ts', holds: O_PERIOD, why: 'the Calendar\'s "Add a period for …": openNewPeriod builds it — a period made over those dates under the card, Discard keeps the page\'s form and asks for no new period (G1-fix8 item 3)' },
  { file: 'ui/HolidaysPanel.tsx', at: 'openNewPeriod(gap.from', stands: 'hands', via: 'openNewPeriod(', holdsIn: 'leavewar/sync.ts', holds: O_PERIOD, why: 'the waiting holiday\'s "Add a leave period for …": as the button above, built by openNewPeriod (G1-fix8 item 3)' },
  { file: 'leavewar/ui/Chrome.tsx', at: "c.wayOut === 'inputs' && c.iid && openInputWindow(", stands: 'must not', why: NO_FORM_LW },
  { file: 'leavewar/ui/Chrome.tsx', at: "c.wayOut === 'war' && c.iid && openInputWindow(", stands: 'must not', why: NO_FORM_LW },
  { file: 'leavewar/ui/ClosedNoteSheet.tsx', at: 'openInputsPage()', stands: 'must not', why: NO_FORM_LW },
]
const BELL_DOOR = /door:\s*'(line|bell|card)'/
function standsProblems(files: Record<string, string>, roll: readonly StandsRoll[] = STANDS_ROLL): string[] {
  const found = [...pageDoorLines(files), ...Object.entries(files).flatMap(([file, raw]) => helperCalls(raw).map(line => ({ file, line })))]
  const out = rollProblems(found, roll)
  for (const c of found) {
    const r = roll.find(x => x.file === c.file && c.line.includes(x.at))
    if (BELL_DOOR.test(c.line) && r && r.stands !== 'hands') out.push(`${c.file}: "${c.line}" names a bell door — its press hands its \`still\``)
    if (!r || r.stands !== 'hands') continue
    if (!r.via || !c.line.includes(r.via)) out.push(`${c.file}: "${r.at}" hands no \`still\` — "${r.via ?? ''}" is not on the call`)
    const home = files[r.holdsIn ?? r.file]
    if (!r.holds || !home || !uncomment(home).includes(r.holds)) out.push(`${c.file}: "${r.at}" — where its \`still\` is built or handed on ("${r.holds ?? ''}") is not in ${r.holdsIn ?? r.file}`)
  }
  for (const r of roll) if (r.why.length < 16) out.push(`${r.file} "${r.at}": no reason`)
  return out
}
describe('G1-fix7 item 3 — every page-door caller hands its `still`, or says why it must not', () => {
  it('every call of the page door and of its helpers has its row, found once; each "hands" carries it on the call and its building stands', () => {
    expect(standsProblems(allSrc())).toEqual([])
    expect(STANDS_ROLL.length, 'R11 (a)\'s rows and (a2)\'s, one each').toBe(PAGE_ROLL.length + HELPER_ROLL.length)
  })
  it('the page door tells the test set-ups\' checker of every press, first thing — setPage and ownSquadronFirst', () => {
    const src = uncomment(read('state/store.ts'))
    for (const fn of ['setPage', 'ownSquadronFirst']) expect(firstStatement(fnBody(src, fn)!), fn).toBe('checkPress(o.door, o)')
  })
  it('the one body: the tap\'s `still` is tapStands, built once into openNotice\'s opts and handed to the entry as its whole-tap check', () => {
    const src = uncomment(read('ui/topstate.ts'))
    expect(src).toContain('const tapStands = (n: Notice): boolean => stillHis(n) && !lineOpensNothing(n)')
    const body = fnBody(src, 'openNotice')!
    expect(body).toContain('const stands = (): boolean => tapStands(n)')
    expect(body).toContain(O_LINE)
    expect(body).toContain("enterForLine(u, again, 'line', o, tapLoses(lineOpens(n, 'entered')), stands)")
    /* (G1-fix8 item 3) the new period's `still` is built in openNewPeriod itself, from Create's own test */
    const period = fnBody(uncomment(read('leavewar/sync.ts')), 'openNewPeriod')!
    expect(period).toContain(O_PERIOD)
    expect(period).toContain("const free = (): boolean => me() === who && pageUnit('own') === unit && !createWarProblem('a period', from, to)")
    /* no branch spells a `still` or a `gone` of its own: the two in the body are the one opts' */
    expect(body.split('still:').length - 1, 'one still').toBe(1)
    expect(body.split('gone:').length - 1, 'one gone').toBe(1)
  })
  it('(the scan\'s own check, true on any code) a planted caller is reported; a bell press that lost its opts, and an opts that lost its `still`, are caught', () => {
    const files = allSrc()
    expect(standsProblems({ ...files, 'ui/x.tsx': "import { openAdminUsers } from './adminopen'\nopenAdminUsers({ person: pid }, then, { door: 'line' })" }).some(p => /not in the roll-call/.test(p))).toBe(true)
    const top = files['ui/topstate.ts']!
    const noOpts = top.split("openAdminUsers({ person: who }, () => { read(); setBellList(false) }, { door: 'line', ...o })").join("openAdminUsers({ person: who }, () => { read(); setBellList(false) }, { door: 'line', line: n.id })")
    expect(noOpts, 'the plant took').not.toBe(top)
    expect(standsProblems({ ...files, 'ui/topstate.ts': noOpts }).some(p => /openAdminUsers\(\{ person: who \}" hands no `still`/.test(p))).toBe(true)
    const noStill = top.split(', still: stands, gone: () => again() }').join(' }')
    expect(noStill, 'the plant took').not.toBe(top)
    expect(standsProblems({ ...files, 'ui/topstate.ts': noStill }).filter(p => /where its `still` is built/.test(p)).length).toBeGreaterThan(4)
    /* a row that says "must not" for a call naming a bell door is refused, whatever its reason */
    const lied = STANDS_ROLL.map(r => (r.at === 'openWarAt(day' ? { ...r, stands: 'must not' as const } : r))
    expect(standsProblems(files, lied).some(p => /names a bell door/.test(p))).toBe(true)
  })
})

/* G1-FIX9 ITEM 2 — A `still` HANDED TO THE PAGE DOOR WITH NO DOOR NAMED IS NOT DROPPED (chat 332, 9 Dec 26; his D2233; the
   security read of fix round 8, S9-1). The page door keeps the turn's first press (state/store.ts PRESSED) for a later call
   that names no door — and handed that kept door back as it was, so a `still` the later call carried was lost
   (openNewPeriod's, on the road that brings his own squadron back first). So: every call of the page door that hands a
   `still` names its `door` on the call (a fresh kept door is built for it), OR `pressDoor` is shown to merge the caller's
   `still` and `gone` into the door it reuses — the text of its body, below. With the merge out, each such call is named. */
const DOOR_MERGES = [
  'if (door === undefined && PRESSED) return ownOnto(PRESSED, opts)',
]
const OWN_ONTO = [
  'if (!opts?.still && !opts?.gone) return k',
  'const still = was && own && was !== own ? () => was() && own() : own ?? was',
  "return { ...k, opts: { ...k.opts, ...(still ? { still } : {}), ...(opts.gone ? { gone: opts.gone } : {}) } }",
]
function doorlessStillProblems(files: Record<string, string>, roll: readonly StandsRoll[] = STANDS_ROLL): string[] {
  const store = uncomment(files['state/store.ts'] ?? '')
  const merges = DOOR_MERGES.every(t => (fnBody(store, 'pressDoor') ?? '').includes(t)) && OWN_ONTO.every(t => (fnBody(store, 'ownOnto') ?? '').includes(t))
  if (merges) return []
  return pageDoorLines(files)
    .filter(c => (/\bstill\s*:/.test(c.line) || roll.some(r => r.stands === 'hands' && r.file === c.file && c.line.includes(r.at))) && !/\bdoor\s*:/.test(c.line))
    .map(c => `${c.file}: "${c.line}" hands a \`still\` and names no door — pressDoor would drop it on a reused door`)
}
describe('G1-fix9 item 2 — a `still` handed with no door named: the page door merges it into the door it reuses', () => {
  it('pressDoor merges a door-less caller\'s `still` and `gone`, so no call of the page door loses its own', () => {
    expect(doorlessStillProblems(allSrc())).toEqual([])
  })
  it('(the scan\'s own check, true on any code) the merge taken out, openNewPeriod\'s call is named — and a planted caller with it', () => {
    const files = allSrc()
    const store = files['state/store.ts']!
    const old = store.split(DOOR_MERGES[0]!).join('if (door === undefined && PRESSED) return PRESSED')
    expect(old, 'the plant took').not.toBe(store)
    const found = doorlessStillProblems({ ...files, 'state/store.ts': old })
    expect(found.some(p => /leavewar\/sync\.ts: "setPage\('leavewar', o, \(\) => \{ askNewWar/.test(p)), 'openNewPeriod\'s own call').toBe(true)
    const planted = doorlessStillProblems({ ...files, 'state/store.ts': old, 'ui/x.tsx': "import { setPage } from '../state/store'\nsetPage('quals', { still: () => ok() }, () => { go() })" })
    expect(planted.some(p => /ui\/x\.tsx/.test(p)), 'a planted caller').toBe(true)
    /* a call that names its door is never named: a fresh kept door is built for it */
    expect(found.some(p => /door: 'bell'|door: 'line'/.test(p))).toBe(false)
    /* half a merge is no merge: the caller's `gone` left out */
    const noGone = store.split(", ...(opts.gone ? { gone: opts.gone } : {})").join('')
    expect(noGone, 'the plant took').not.toBe(store)
    expect(doorlessStillProblems({ ...files, 'state/store.ts': noGone }).length).toBeGreaterThan(0)
  })
})
