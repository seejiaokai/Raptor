// @vitest-environment jsdom
/* THE TABLE OF WHAT STANDS OVER A PAGE (ui/layers.ts) AND THE STYLESHEETS SAY THE SAME THING (his D2112; round 15's third redesign,
   22 Dec 26). The app's one list draws what opened last in front by raising it from its own layer, so it must know that layer, and must
   know of every box that has one. Every rule of every stylesheet that gives a layer of 30 or more is read here: the box it draws is made,
   and the table is asked about it. A NEW BOX THAT STANDS OVER A PAGE FAILS HERE until it is named in STANDS (Escape closes it, and
   testing/escape-checker.ts then holds that it joins the list) or below, with the reason it is no such thing. */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { frameOf, PAGE_PARTS, STANDS } from './layers'

/** NOTHING HE OPENS AND ESCAPE CLOSES: a page or a bar of one, a note, a shade behind a window, what a drag carries */
const NOT_OPENED: Record<string, string> = {
  '.login': 'the sign-in page', '.inpcal': 'a page of its own', '.edit-board .eroster': 'the crew list, part of the week', 'body.ros-collapsed .edit-board .eroster': 'the same, folded',
  '.schedboard .sb-ros': 'the crew list, part of the board', '.ros-rail': 'the crew list\'s handle', '.week-nav': 'the week\'s arrows', '.hscroll': 'the week\'s sideways bar',
  '.viewtabs': 'the Tracker\'s tabs', '.arrhintwrap': 'the Tracker\'s hint line', '#detailBubble': 'a note that follows the pointer',
  '.findpanel': 'the Tracker\'s search box: its own box takes its Escape', '.findlist': 'the lines under it', '#page-admin #accTop>.od-topwrap': 'the bar of Admin → Users', '.schedboard:not(.sb-wide) .sb-top': 'the board\'s bar',
  '.mxfixed': 'the grid\'s own head', '.qfixed': 'the same on Quals', '.mn-foot': 'the grid\'s foot', '.mx-hbar': 'the grid\'s sideways bar', '.mv-banner': 'Move\'s own line: the move is in the list, in the page\'s flow',
  '.appr-note': 'a note', '.appr-slim': 'the Approvals bar, part of its page', '.histbub': 'a note that follows the pointer', '.secdef-snack': 'a note (the Events list\'s own, `sheet-part`, is in the table)',
  '.floatwin.timingwin': 'the Timing readout: no window of his work', '.timing-pill': 'the same, folded',
  '.dragimg': 'carried in the hand', '.ic-ghost': 'carried in the hand', '.tdghost': 'carried in the hand',
  '.sheetscrim': 'a shade', '.umscrim': 'a shade', '.lullback': 'a shade', '.tflexscrim': 'a shade', '.tlegscrim': 'a shade', '.overlay': 'a shade', '.sqm-dim': 'a shade', '.med-cal-scrim': 'a shade',
  '.flyedit-strip.desk': 'the strip beside the box being typed in: it goes where the box goes',
  '.dcal-layer.dcal-patch': 'takes the second click of a double-click where a calendar just stood; nothing is seen',
}
/** always on the page, and up only with this class: the table names it so */
const UP: Record<string, string> = { '.menupanel': 'on', '.drawer': 'open' }
/** where a window has two numbers of its own, by its mark or its state: the table holds the higher */
const LOWER: Record<string, number> = { '.floatwin': 410, '.availwin': 410, '.chgwin': 410 }

const SRC = join(process.cwd(), 'src')
const sheets = (d: string): string[] => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? sheets(p) : n.endsWith('.css') ? [p] : [] })
type Rule = { sel: string; z: number; file: string }
const rulesOf = (css: string, file: string): Rule[] => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(m => {
  const z = /(?:^|;)\s*z-index\s*:\s*(\d+)/.exec(m[2]!)
  return z && Number(z[1]) >= 30 ? m[1]!.split(',').map(s => ({ sel: s.trim().replace(/\s+/g, ' '), z: Number(z[1]), file })) : []
})
const RULES = sheets(SRC).flatMap(f => rulesOf(readFileSync(f, 'utf8'), f.slice(SRC.length + 1).replace(/\\/g, '/')))

/** the box a selector draws, made with everything it stands in; the Tracker's stylesheet is all inside its page */
const made = (r: Rule): HTMLElement => {
  let at = document.createElement('div')
  const root = at
  const sel = (r.file.startsWith('tracker/') && !r.sel.includes('#page-tracker') ? '#page-tracker ' : '') + r.sel
  for (const part of sel.replace(/:not\([^)]*\)/g, '').replace(/:has\(#(\w+)\)/g, '').split(/[\s>]+/)) {
    const n = part.startsWith('body') ? at : at.appendChild(document.createElement('div'))
    for (const [, k, v] of part.matchAll(/([.#])([\w-]+)/g)) if (k === '#') n.id = v!; else n.classList.add(v!)
    at = n
  }
  root.remove()
  if (UP[r.sel]) at.classList.add(UP[r.sel]!)
  return at
}
const said = (el: HTMLElement): number | null => [...STANDS, ...PAGE_PARTS].find(r => el.matches(r[0]))?.[1] ?? null
/** what is wrong with a rule; '' for nothing */
const wrong = (r: Rule): string => {
  if (r.sel in NOT_OPENED || r.sel === '.topbar:has(#sqnMenu)') return ''
  const el = made(r), n = said(el)
  if (n == null) return `${r.file}: ${r.sel} (${r.z}) stands over the page and ui/layers.ts does not know it`
  return n === r.z || LOWER[r.sel] === r.z ? '' : `${r.file}: ${r.sel} is ${r.z}, and ui/layers.ts says ${n}`
}

it('every box a stylesheet draws over a page is in the table with its own layer, or named here as nothing he opens', () => {
  expect(RULES.length, 'the stylesheets were read').toBeGreaterThan(60)
  expect(RULES.map(wrong).filter(Boolean)).toEqual([])
})
/* what the list does not hold keeps its place over the windows it numbers from 411 up: the phone's slim bar, a note with a button and the history
   bubble, in that order, clear of a good number of windows and under the phone's menu */
it('the bar, the note with a button and the bubble stand clear of the windows, in that order, under the phone\'s menu', () => {
  const z = (sel: string) => Math.max(...RULES.filter(r => r.sel === sel).map(r => r.z))
  const bar = z('.chgwin.bar'), note = z('.secdef-snack'), bubble = z('.histbub')
  expect(bar - z('.floatwin.front'), 'room for 25 more windows').toBeGreaterThan(25)
  expect([bar < note, note < bubble, bubble < z('.drawer')]).toEqual([true, true, true])
})
it('nothing is named here that no stylesheet draws', () => {
  const drawn = new Set(RULES.map(r => r.sel))
  expect([...Object.keys(NOT_OPENED), ...Object.keys(LOWER), ...Object.keys(UP)].filter(s => !drawn.has(s))).toEqual([])
})
it('a planted window is caught, and one whose number was changed in the stylesheet alone', () => {
  expect(wrong({ sel: '.newwin', z: 460, file: 'ui/x.css' })).toContain('does not know it')
  expect(wrong({ sel: '.bidsheet', z: 90, file: 'ui/x.css' })).toContain('says 80')
})
it('a thing in a window stands in that window; a row of the page stands in nothing', () => {
  const w = document.createElement('div'); w.className = 'floatwin'; w.innerHTML = '<div><i></i></div>'
  expect(frameOf(w.querySelector('i'))).toBe(w)
  expect(frameOf(document.createElement('div'))).toBe(null)
})
