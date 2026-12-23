// @vitest-environment jsdom
/* THE TABLE OF WHAT STANDS OVER A PAGE (ui/layers.ts) AND THE STYLESHEETS SAY THE SAME THING (his D2112; round 15's third redesign,
   22 Dec 26). The app's one list draws what opened last in front by raising it from its own layer, so it must know that layer, and must
   know of every box that has one. Every rule of every stylesheet that gives a layer of 30 or more is read here: the box it draws is made,
   and the table is asked about it. A NEW BOX THAT STANDS OVER A PAGE FAILS HERE until it is named in STANDS (Escape closes it, and
   testing/escape-checker.ts then holds that it joins the list) or below, with the reason it is no such thing. */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { frameOf, GROUND, KEEP_CLEAR, RISES, STANDS } from './layers'
import { blocks, layeredRules, layerFrom, strength } from '../testing/layered'

/** NOTHING HE OPENS AND ESCAPE CLOSES: a page or a bar of one, a note, a shade behind a window, what a drag carries */
const NOT_OPENED: Record<string, string> = {
  '.login': 'the sign-in page', '.inpcal': 'a page of its own', '.edit-board .eroster': 'the crew list, part of the week', 'body.ros-collapsed .edit-board .eroster': 'the same, folded',
  '.schedboard .sb-ros': 'the crew list, part of the board', '.ros-rail': 'the crew list\'s handle', '.week-nav': 'the week\'s arrows', '.hscroll': 'the week\'s sideways bar',
  '.viewtabs': 'the Tracker\'s tabs', '.arrhintwrap': 'the Tracker\'s hint line',
  '#page-admin #accTop>.od-topwrap': 'the bar of Admin → Users', '.schedboard:not(.sb-wide) .sb-top': 'the board\'s bar',
  '.mxfixed': 'the grid\'s own head', '.qfixed': 'the same on Quals', '.mn-foot': 'the grid\'s foot', '.mx-hbar': 'the grid\'s sideways bar', '.mv-banner': 'Move\'s own line: the move is in the list, in the page\'s flow',
  '.appr-note': 'a note', '.appr-slim': 'the Approvals bar, part of its page', '.histbub': 'a note that follows the pointer', '.secdef-snack': 'a note (the Events list\'s own, `sheet-part`, is in the table)',
  '.floatwin.timingwin': 'the Timing readout: no window of his work', '.timing-pill': 'the same, folded',
  '.dragimg': 'carried in the hand', '.ic-ghost': 'carried in the hand', '.tdghost': 'carried in the hand',
  '.sheetscrim': 'a shade', '.umscrim': 'a shade', '.lullback': 'a shade', '.tflexscrim': 'a shade', '.tlegscrim': 'a shade', '.overlay': 'a shade', '.sqm-dim': 'a shade', '.med-cal-scrim': 'a shade',
  '.flyedit-strip.desk': 'the strip beside the box being typed in: it goes where the box goes',
  '.dcal-layer.dcal-patch': 'takes the second click of a double-click where a calendar just stood; nothing is seen',
}
/** always on the page, and up only with this class: the table names it so */
const UP: Record<string, string> = { '.menupanel': 'on', '.drawer': 'open', '.findpanel': 'on', '.findlist': 'on', '#detailBubble': 'kept' }

const SRC = join(process.cwd(), 'src')
const sheets = (d: string): string[] => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? sheets(p) : n.endsWith('.css') ? [p] : [] })
type Rule = { sel: string; z: number; file: string; body?: string }
const rulesOf = (css: string, file: string, from = 30): Rule[] => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(m => {
  const z = /(?:^|;)\s*z-index\s*:\s*(\d+)/.exec(m[2]!)
  return z && Number(z[1]) >= from ? m[1]!.split(',').map(s => ({ sel: s.trim().replace(/\s+/g, ' '), z: Number(z[1]), file, body: m[2]! })) : []
})
const read = (from?: number) => sheets(SRC).flatMap(f => rulesOf(readFileSync(f, 'utf8'), f.slice(SRC.length + 1).replace(/\\/g, '/'), from))
const RULES = read()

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
const BAR: [string, number] = ['.chgwin.bar', 437]   // the phone's slim Changes bar, which never rises
const said = (el: HTMLElement): number | null => [...STANDS, BAR, ...RISES, ...GROUND].find(r => el.matches(r[0]))?.[1] ?? null
/** what is wrong with a rule; '' for nothing */
const wrong = (r: Rule): string => {
  if (r.sel in NOT_OPENED || r.sel === '.topbar:has(#sqnMenu)') return ''
  const el = made(r), n = said(el)
  if (n == null) return `${r.file}: ${r.sel} (${r.z}) stands over the page and ui/layers.ts does not know it`
  return n === r.z ? '' : `${r.file}: ${r.sel} is ${r.z}, and ui/layers.ts says ${n}`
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
  expect(bar - z('.floatwin'), 'room for 25 more windows').toBeGreaterThan(25)
  expect([bar < note, note < bubble, bubble < z('.drawer')]).toEqual([true, true, true])
})
/* …and the passing note (an Undo's), whose number is in its own code: over the bell's list, under the date calendar */
it('the passing note stands over the bell\'s list and under the date calendar', () => {
  const note = Number(/z-index:\s*(\d+)/.exec(readFileSync(join(SRC, 'ui/toast.ts'), 'utf8'))?.[1])
  const z = (sel: string) => STANDS.find(r => r[0].startsWith(sel))![1]
  expect([note > z('.bell-list'), note < z('.dcal-layer')]).toEqual([true, true])
})
/* THE BOXES THINGS HANG IN: the strips that rise and the grounds, whatever their number (Logic's bar is 20, and until 23 Dec 26 only 30 and
   up was read, so no table knew of it) */
const holder = ([sel, z]: readonly [string, number], strip: boolean): string => {
  const mine = read(1).filter(r => { try { return made(r).matches(sel) } catch { return false } })
  if (!mine.length) return `${sel}: no stylesheet gives it a layer`
  if (!mine.some(r => r.z === z)) return `${sel}: the stylesheets say ${mine.map(r => r.z).join(', ')}, and ui/layers.ts says ${z}`
  return strip && mine.some(r => /(?:^|;)\s*inset\s*:\s*0/.test(r.body!)) ? `${sel}: it covers the screen: a ground cannot rise` : ''
}
/* (the Tracker's page, shown for its question alone over another page: the question's own frame, raised with it) */
const ASKONLY = '#page-tracker.trk-askonly'
it('every strip that rises and every ground is drawn by a stylesheet, with the number said here; and no strip covers the screen', () => {
  expect([...RISES.filter(r => r[0] !== ASKONLY).map(r => holder(r, true)), ...RISES.filter(r => r[0] === ASKONLY).map(r => holder(r, false)), ...GROUND.map(r => holder(r, false))].filter(Boolean)).toEqual([])
  expect(holder(['.lgbar', 19], true)).toContain('say 20')
  expect(holder(['.nobar', 19], true)).toContain('no stylesheet')
  expect(holder(['.schedboard', 400], true)).toContain('a ground cannot rise')
})
it('what a movable window is kept clear of is drawn by a stylesheet', () => {
  const css = sheets(SRC).map(f => readFileSync(f, 'utf8')).join('\n')
  for (const [sel] of KEEP_CLEAR) for (const s of sel.split(',')) expect(css, s).toContain(s.trim().replace(/:not\([^)]*\)/g, '').split(' ').at(-1)!)
})
it('the stylesheets are read for every kind of layer, not only a number (the checker\'s question 3)', () => {
  const all = layeredRules(), of = (...sels: string[]) => layerFrom(all.filter(r => sels.includes(r.sel)))
  expect(of('.lgbar')!.says).toMatchObject({ position: 'position sticky', 'z-index': 'z-index 20' })
  expect(all.filter(r => !r.says.position && !r.says['z-index'] && Object.values(r.says).some(Boolean)).length, 'boxes with no number that make one all the same').toBeGreaterThan(20)
  /* taken away again by a stronger rule: the Inputs calendar put back in its page's flow */
  expect(of('.inpcal')!.sel).toBe('.inpcal')
  expect(of('.inpcal', '.inpcal.ib')).toBeUndefined()
})
it('…rule by rule as a browser reads them: a comma in brackets, a rule in a rule, a width\'s block, quotes', () => {
  const got: [string[], string[], boolean][] = []
  blocks('.a{top:0;.b &{left:0} z-index:3} @media (max-width:9px){:is(i,b).c,.d{background:url("x;{y}")}}', b => got.push([b.sels, b.lines.map(l => l.trim()).filter(Boolean), b.always]))
  expect(got).toEqual([[['.b .a'], ['left:0'], true], [['.a'], ['top:0', 'z-index:3'], true], [[':is(i,b).c', '.d'], ['background:url("x;{y}")'], false], [[], [], false]])
  expect([strength('#a .b:hover i'), strength(':is(span,.x)[data-y]:not(#z)'), strength(':where(.a) b::before')]).toEqual([[1, 2, 1], [1, 2, 0], [0, 0, 1]])
})
it('nothing is named here that no stylesheet draws', () => {
  const drawn = new Set(RULES.map(r => r.sel))
  expect([...Object.keys(NOT_OPENED), ...Object.keys(UP)].filter(s => !drawn.has(s))).toEqual([])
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
