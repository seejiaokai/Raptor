/* ONE ESCAPE, ONE THING, WHAT OPENED LAST (D2112, D4258; round 15's redesign, stage R4): decided in one place, ui/sheetfocus.ts.
   Read from the source, because what it holds is the ABSENCE of a second way: a new listener that answers Escape by itself compiles, and
   passes every behaviour test of the things that exist (the Legend, Move and the grade list each did). Three tables: every place that
   names the key; every listener for keys put on the page or a control; and no other way to spell the key, so a handler reading it by a
   name of its own (an `onKeyDown` too) is found where that name is made.
   IT FAILS ON YOUR NEW LINE? A thing Escape closes joins the list: `useSheet`, `useStands` or `escCloses` (ui/sheetfocus.ts), on the Leave
   War `lwEscCloses` (leavewar/ui/lwescape.ts). NOTHING IN THIS TABLE CLOSES ANYTHING but the list, the Scheduler Board under it and the
   Timing readout: the rest are boxes he types in that put their own words back, which the list asks first (22 Dec 26). */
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
  'leavewar/ui/BalancesPage.tsx': [1, 'a box: the phone\'s search, cleared and put away'],
  'leavewar/ui/apprmotion.ts': [2, '"Approve all" asking for its second tap asks no more, as at any press elsewhere (D4416); and it is one of the three keys that part two taps (D4890): nothing is closed, and the key goes on'],
  'tracker/app/core.js': [3, 'a sliding list leaves the key alone; a key pressed with an event of the chart in the hand puts that back first, never Escape (D4981); and a pinch after it brings back nothing it dropped: no key is taken'],
  'tracker/components/Header.jsx': [1, 'a box: the Tracker\'s search, cleared'],
  'ui/InputsCal.tsx': [1, 'a box: the day\'s title, put back'],
  'ui/SchedBoard.tsx': [1, 'a box: a quick cancel reason\'s name, put back'],
  'ui/boardescape.ts': [2, 'THE GROUND: the Scheduler Board, once nothing is up'],
  'ui/escape.ts': [1, 'a held key is no second press'],
  'ui/interactions.ts': [1, 'a box: the ring round a taken time goes'],
  'ui/sheetfocus.ts': [1, 'THE LIST'],
  'ui/textedit.ts': [7, 'a box: a schedule box puts its old words back (D1011)'],
  'ui/timing.ts': [1, 'the Timing readout, the keys in it: no window of his work'],
  'ui/topbits.tsx': [1, 'the keys that are not typing (D4258)'],
}
/* EVERY FILE THAT FOLLOWS A POINTER: 'joins', or why nothing of it is in the hand */
const CARRIES: Record<string, string> = {
  'leavewar/ui/GradesSheet.tsx': 'joins',
  'leavewar/ui/Matrix.tsx': 'joins',
  'leavewar/ui/OpenDatesSheet.tsx': 'joins',
  'leavewar/ui/Sheet.tsx': 'a window moved by its bar: it stays where it is let go, as any window',
  'leavewar/ui/select.ts': 'joins',
  'state/idle.ts': 'any sign that he is there',
  'testing/held-moves.ts': 'the tests\' own set-up: a made-up move says its button',
  'tracker/App.jsx': 'the bar between the chart and the panel',
  'tracker/app/core.js': 'joins',
  'tracker/components/Modals.jsx': 'joins',
  'tracker/components/SidePanel.jsx': 'a held chip, let go as the finger moves',
  'ui/AvailWindow.tsx': 'a window moved by its bar',
  'ui/ChangesWindow.tsx': 'a window moved by its bar',
  'ui/DateCal.tsx': 'a list of months or years, scrolled',
  'ui/InputsCal.tsx': 'joins',
  'ui/PeoplePick.tsx': 'faces picked as they are passed over: nothing waits for the let-go',
  'ui/QualsPage.tsx': 'joins',
  'ui/board.ts': 'the crew panel\'s grip, and a day slid sideways',
  'ui/caldays.ts': 'the ears a date keeps for whoever follows it',
  'ui/caldrag.ts': 'joins',
  'ui/calpick.ts': 'joins',
  'ui/drag.ts': 'joins',
  'ui/holds.ts': 'carries nothing: the list of what is held down now, a mouse\'s buttons read at its moves (D4980, D4981)',
  'ui/pan.ts': 'the page slid sideways',
  'ui/rowdrag.ts': 'joins',
}
/* EVERY LISTENER FOR KEYS: one that reads Escape is in the table above; the rest say what they hear */
const HEARS: Table = {
  'leavewar/ui/Matrix.tsx': [2, 'Tab alone, once, while an event\'s small box is up: to its first button; and the grid\'s own keys: a picked block, a range (its other one forgot the remembered press at a key: ui/presses.ts keeps the key count with each press instead, 29 Dec 26)'],
  'leavewar/ui/SelectSheet.tsx': [1, 'a held key is no second press'],
  'leavewar/ui/Sheet.tsx': [1, 'Tab stays in a window that blocks'],
  'leavewar/ui/apprmotion.ts': [1, 'any key: Enter and Space, what each began on; the keys that scroll; at Escape "Approve all" stops asking, and no key is taken for it'],
  'state/doorwait.ts': [1, 'any key: he is not waiting'],
  'tracker/App.jsx': [1, 'the Tracker\'s own shortcuts'],
  'tracker/app/core.js': [3, 'the Tracker\'s chart; any key but Escape, only while something of the chart is in the hand, which goes back first (D4981): no key is taken or stopped'],
  'ui/AskCard.tsx': [4, 'any key: the press that raised a card is over; the text-undo keys'],
  'ui/DateBox.tsx': [1, 'Tab kept in the calendar'],
  'ui/LogicPage.tsx': [1, 'a setting\'s box'],
  'ui/Shell.tsx': [4, 'the schedule\'s boxes and menus (textedit.ts, interactions.ts)'],
  'ui/SquadronMenu.tsx': [1, 'the arrows into its open list, while nothing holds the keys'],
  'ui/UsersFilter.tsx': [1, 'any key, counted: the half second after a press shut the Filter is over (D4812); no key is taken or stopped'],
  'ui/UsersJumps.tsx': [1, 'the page\'s own scrolling keys'],
  'ui/UsersPanel.tsx': [1, 'the page\'s own scrolling keys'],
  'ui/board.ts': [1, 'the crew panel\'s grip'],
  'ui/boardescape.ts': [3, 'above, and Tab kept on the board'],
  'ui/escape.ts': [3, 'above; an Enter or a Space held on, which is no second press; and the browser\'s own half of a press, refused where the keys have moved'],
  'ui/interactions.ts': [6, 'above, Enter in a box, and the last press'],
  'ui/lastpress.ts': [1, 'any key: the last press'],
  'ui/sheetfocus.ts': [5, 'the list, Tab in what draws a shade, a menu\'s arrows; any key: the last press is over'],
  'ui/sight.ts': [1, 'Tab, with a calendar on screen: what it comes to is scrolled into sight; no key is taken or stopped'],
  'ui/timing.ts': [2, 'above'],
  'ui/toast.ts': [1, 'any key, only while the note after "Keep them" shows: that note goes. Escape too, once the list has answered it; no key is taken or stopped'],
  'ui/topbits.tsx': [2, 'typing elsewhere closes the bell\'s list (D4258)'],
}

describe('Escape is decided in one place', () => {
  it('every place that names the key is here with its reason, none added and none gone', () => { expect(count(FILES, KEY)).toEqual(wanted(NAMES)) })
  it('every listener for keys is here with what it hears', () => { expect(count(FILES, LISTENER)).toEqual(wanted(HEARS)) })
  it('nothing spells the key another way, or gives it a name of its own', () => {
    expect(Object.keys(FILES).filter(f => ALIAS.test(FILES[f]!))).toEqual([])
  })
  it('the Leave War joins the list by its own door, so a hidden page is never forgotten', () => {
    expect(Object.keys(FILES).filter(f => f.startsWith('leavewar/') && f !== 'leavewar/ui/lwescape.ts' && /[^\w](escCloses|useStands)\(/.test(FILES[f]!))).toEqual([])
  })
  it('the keys cannot be held without joining the list: useSheetFocus is useSheet\'s own half, called by nothing else', () => {
    expect(Object.keys(FILES).filter(f => f !== 'ui/sheetfocus.ts' && /\buseSheetFocus\(/.test(FILES[f]!))).toEqual([])
  })
  it('every file that follows a pointer says whether what it carries answers Escape first (sheetfocus.ts escHeld; his D1581)', () => {
    const follows = Object.keys(FILES).filter(f => /['"`]pointermove['"`]|onPointerMove=/.test(FILES[f]!)).sort()
    expect(follows).toEqual(Object.keys(CARRIES).sort())
    expect(follows.filter(f => /\bescHeld\(/.test(FILES[f]!)), 'those that join').toEqual(follows.filter(f => CARRIES[f] === 'joins'))
  })
  /* WHAT WAITS BEFORE IT LIFTS SAYS SO FROM THE PRESS (his D4981): another window, or a let-go missed, ends the wait; else the first move of a free mouse picks it up.
     One that lifts at the press itself joins by `escHeld` alone, and a file here that is in neither list is one or the other: look */
  it('every file whose carry waits for a move or a hold registers the wait (ui/holds.ts carried)', () => {
    expect(Object.keys(FILES).filter(f => /import \{ carried\b/.test(FILES[f]!)).sort()).toEqual(['leavewar/ui/OpenDatesSheet.tsx', 'leavewar/ui/select.ts', 'tracker/components/Modals.jsx', 'ui/InputsCal.tsx',
      'ui/PeoplePick.tsx', 'ui/caldrag.ts', 'ui/calpick.ts', 'ui/drag.ts', 'ui/sheetfocus.ts'])
  })
  it('nothing writes a box\'s layer by hand but the list\'s own file, and what is named here (ui/layers.ts)', () => {
    expect(count(FILES, /\bzIndex\b/g)).toEqual({ 'ui/layers.ts': 7,
      /* the Tracker's windows say their own layer, and the list believes it */
      'tracker/components/Modals.jsx': 8, 'tracker/components/ShowAllPanel.jsx': 1,
      /* what a drag carries, and the two readouts for the developer */
      'leavewar/ui/select.ts': 1, 'ui/kbscroll.ts': 1, 'ui/swdebug.ts': 1 })
  })
  it('nothing in the app calls itself a test\'s stand-in, which the checker passes over (testing/escape-checker.ts)', () => {
    expect(Object.keys(FILES).filter(f => !f.startsWith('testing/') && /data-stand-in|dataset\.standIn/.test(FILES[f]!))).toEqual([])
  })
  it('and each of them catches a planted one', () => {
    const plant = (s: string) => ({ ...FILES, 'leavewar/ui/New.tsx': s })
    expect(count(plant("if (e.key === 'Escape') shut()"), KEY)).not.toEqual(wanted(NAMES))
    expect(count(plant("window.addEventListener('keydown', k, true)"), LISTENER)).not.toEqual(wanted(HEARS))
    for (const s of ["const OUT = 'Escape'\n", 'if (e.keyCode === 27) shut()', "e.key === 'Esc'"]) expect(ALIAS.test(s), s).toBe(true)
  })
})
