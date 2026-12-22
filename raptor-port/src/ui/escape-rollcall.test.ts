/* ONE ESCAPE, ONE THING, WHAT OPENED LAST (D2112, D4258; round 15's redesign, stage R4): decided in one place, ui/sheetfocus.ts.
   Read from the source, because what it holds is the ABSENCE of a second way: a new listener that answers Escape by itself compiles, and
   passes every behaviour test of the things that exist (the Legend, Move and the grade list each did). Three tables: every place that
   names the key; every listener for keys put on the page or a control; and no other way to spell the key, so a handler reading it by a
   name of its own (an `onKeyDown` too) is found where that name is made.
   IT FAILS ON YOUR NEW LINE? A thing Escape closes joins the list: `escCloses` (ui/sheetfocus.ts), on the Leave War `lwEscCloses` or
   `lwPopCloses` (leavewar/ui/lwescape.ts). Only what is no such thing goes in a table, with its reason. */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(process.cwd(), 'src').replace(/\\/g, '/')
const walk = (dir: string): string[] => readdirSync(dir).flatMap(n => {
  const p = `${dir}/${n}`
  return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|jsx?)$/.test(n) && !/\.test\./.test(n) ? [p] : []
})
/** the code alone: its comments name the key all the time */
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
const FILES: Record<string, string> = Object.fromEntries(walk(SRC).map(f => [f.slice(SRC.length + 1), f] as const)
  .filter(([rel]) => !rel.startsWith('test-support/')).map(([rel, f]) => [rel, code(readFileSync(f, 'utf8'))]))
const count = (files: Record<string, string>, re: RegExp): Record<string, number> =>
  Object.fromEntries(Object.entries(files).map(([f, s]) => [f, (s.match(re) ?? []).length] as const).filter(([, n]) => n))
type Table = Record<string, [times: number, why: string]>
const wanted = (t: Table) => Object.fromEntries(Object.entries(t).map(([f, [n]]) => [f, n]))

const KEY = /['"`]Escape['"`]/g
const LISTENER = /addEventListener\(\s*['"`]key(?:down|up|press)['"`]/g
const ALIAS = /['"`]Esc['"`]|(?:keyCode|which)\s*===?\s*27|=\s*['"`]Escape['"`]\s*(?:;|\n|$)/

/* EVERY PLACE THAT NAMES THE KEY */
const NAMES: Table = {
  'leavewar/ui/BalancesPage.tsx': [2, 'a figure box puts its old figure back, the keys in it; the phone\'s search box closes, the keys in it'],
  'leavewar/ui/CreditForm.tsx': [1, 'the OIL tracker\'s form in its own row, the keys in it'],
  'leavewar/ui/EventsSheet.tsx': [1, 'the Events list\'s note, the keys in it: the list leaves it the press (.sheet-part)'],
  'tracker/TrackerPage.tsx': [1, 'the Tracker\'s question, answered No: the list waits for it (questionStands)'],
  'tracker/app/core.js': [2, 'the Tracker\'s own page: its windows, and a sliding list that leaves Escape alone'],
  'tracker/components/FlexSettings.jsx': [1, 'the Tracker\'s own page'],
  'tracker/components/Header.jsx': [2, 'the Tracker\'s own page: its menu and its search box'],
  'tracker/components/Legend.jsx': [1, 'the Tracker\'s own page'],
  'tracker/components/Modals.jsx': [1, 'the Tracker\'s own page: a row being dragged'],
  'tracker/components/ShowAllPanel.jsx': [1, 'the Tracker\'s own page'],
  'ui/AskCard.tsx': [1, 'a question card, answered Cancel: the list waits for it (questionStands)'],
  'ui/DateBox.tsx': [1, 'the calendar over a date box, heard before everything behind it (D1020)'],
  'ui/DateCal.tsx': [1, 'a calendar\'s month and year lists, before the form that holds them (D1012)'],
  'ui/DisplayPanel.tsx': [1, 'an opened line of Admin\'s Display, the keys in it'],
  'ui/DocConfirm.tsx': [1, 'a question sheet (useSheetFocus): the list waits for it'],
  'ui/DocViewer.tsx': [1, 'a sheet that holds the keys (useSheetFocus): the list waits for it'],
  'ui/InputWindow.tsx': [1, 'an input\'s window: asks the list first (escListTop)'],
  'ui/InputsCal.tsx': [5, 'a day\'s small boxes and drags, the keys or the finger in them'],
  'ui/InputsPage.tsx': [1, 'the Inputs list\'s own opened row'],
  'ui/LogicPage.tsx': [1, 'the Logic page\'s filter menu'],
  'ui/MedClashConfirm.tsx': [1, 'a question sheet (useSheetFocus): the list waits for it'],
  'ui/OilConfirm.tsx': [1, 'a question sheet (useSheetFocus): the list waits for it'],
  'ui/OilWaitSheet.tsx': [1, 'the bar that waits for an answer, the keys in it'],
  'ui/SansCal.tsx': [1, 'a day of the SANS month, the keys on it'],
  'ui/SchedBoard.tsx': [1, 'the cancel reason\'s box, the keys in it'],
  'ui/UpchitConfirm.tsx': [1, 'a question sheet (useSheetFocus): the list waits for it'],
  'ui/boardescape.ts': [2, 'the Scheduler Board itself, once nothing in the list takes the press'],
  'ui/caldrag.ts': [1, 'a bar being dragged on a calendar'],
  'ui/escape.ts': [1, 'the bell\'s list (D4258)'],
  'ui/interactions.ts': [1, 'a box a suggestion hangs from, the keys in it'],
  'ui/sheetfocus.ts': [2, 'THE LIST, and the question sheets it waits for'],
  'ui/textedit.ts': [7, 'a schedule box puts its old words back, the keys in it (D1011)'],
  'ui/timing.ts': [1, 'the Timing readout, the keys in it'],
  'ui/topbits.tsx': [1, 'the keys that are not typing (D4258)'],
}
/* EVERY LISTENER FOR KEYS: one that reads Escape is in the table above; the rest say what they hear */
const HEARS: Table = {
  'leavewar/ui/Matrix.tsx': [2, 'the grid\'s own keys: a picked block, a range'],
  'leavewar/ui/SelectSheet.tsx': [1, 'a held key is no second press'],
  'leavewar/ui/Sheet.tsx': [1, 'Tab stays in a window that blocks'],
  'leavewar/ui/apprmotion.ts': [1, 'any key: the moved line may be pressed again'],
  'leavewar/ui/gridguard.ts': [1, 'any key: counted'],
  'state/doorwait.ts': [1, 'any key: he is not waiting'],
  'tracker/App.jsx': [1, 'the Tracker\'s own shortcuts'],
  'tracker/TrackerPage.tsx': [1, 'above'],
  'tracker/app/core.js': [2, 'the Tracker\'s chart'],
  'tracker/components/FlexSettings.jsx': [1, 'above'],
  'tracker/components/Header.jsx': [1, 'above'],
  'tracker/components/Legend.jsx': [1, 'above'],
  'tracker/components/Modals.jsx': [1, 'above'],
  'ui/AskCard.tsx': [5, 'above, and Tab kept in the card'],
  'ui/DateBox.tsx': [1, 'above'],
  'ui/DateCal.tsx': [1, 'above'],
  'ui/DocConfirm.tsx': [1, 'above'],
  'ui/DocViewer.tsx': [1, 'above, and the arrows'],
  'ui/InputWindow.tsx': [1, 'above'],
  'ui/InputsCal.tsx': [3, 'above, and Tab in the opened day'],
  'ui/InputsPage.tsx': [1, 'above'],
  'ui/LogicPage.tsx': [2, 'above, and a setting\'s box'],
  'ui/MedClashConfirm.tsx': [1, 'above'],
  'ui/OilConfirm.tsx': [1, 'above'],
  'ui/Shell.tsx': [4, 'the schedule\'s boxes and menus (textedit.ts, interactions.ts)'],
  'ui/UpchitConfirm.tsx': [1, 'above'],
  'ui/UsersJumps.tsx': [1, 'the page\'s own scrolling keys'],
  'ui/UsersPanel.tsx': [1, 'the page\'s own scrolling keys'],
  'ui/board.ts': [1, 'the crew panel\'s grip'],
  'ui/boardescape.ts': [3, 'above, and Tab kept on the board'],
  'ui/caldrag.ts': [1, 'above'],
  'ui/escape.ts': [1, 'above'],
  'ui/interactions.ts': [6, 'above, Enter in a box, and the last press'],
  'ui/lastpress.ts': [1, 'any key: the last press'],
  'ui/sheetfocus.ts': [6, 'the list, Tab in a question sheet, a menu\'s arrows'],
  'ui/timing.ts': [2, 'above'],
  'ui/topbits.tsx': [2, 'typing elsewhere closes the bell\'s list (D4258)'],
}

describe('Escape is decided in one place', () => {
  it('every place that names the key is here with its reason, none added and none gone', () => { expect(count(FILES, KEY)).toEqual(wanted(NAMES)) })
  it('every listener for keys is here with what it hears', () => { expect(count(FILES, LISTENER)).toEqual(wanted(HEARS)) })
  it('nothing spells the key another way, or gives it a name of its own', () => {
    expect(Object.keys(FILES).filter(f => ALIAS.test(FILES[f]!))).toEqual([])
  })
  it('the Leave War joins the list by its own door, so a hidden page and a standing question are never forgotten', () => {
    expect(Object.keys(FILES).filter(f => f.startsWith('leavewar/') && f !== 'leavewar/ui/lwescape.ts' && /[^\w]escCloses\(/.test(FILES[f]!))).toEqual([])
  })
  it('and each of them catches a planted one', () => {
    const plant = (s: string) => ({ ...FILES, 'leavewar/ui/New.tsx': s })
    expect(count(plant("if (e.key === 'Escape') shut()"), KEY)).not.toEqual(wanted(NAMES))
    expect(count(plant("window.addEventListener('keydown', k, true)"), LISTENER)).not.toEqual(wanted(HEARS))
    for (const s of ["const OUT = 'Escape'\n", 'if (e.keyCode === 27) shut()', "e.key === 'Esc'"]) expect(ALIAS.test(s), s).toBe(true)
  })
})
