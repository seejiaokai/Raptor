/* WHAT IS DRAWN IN FRONT IS WHAT ESCAPE CLOSES (his D2112, D4258; round 15, the third redesign, 22 Dec 26).
   The app's one list (ui/sheetfocus.ts) says what is open and in what order. This file draws that order, and nothing else does: each
   thing keeps its own layer from the table below until something older stands at or above it, and then stands one higher. So nothing
   can be in the list and drawn behind what it opened over: there is no kind to name, no flag to forget.
   - WORKED OUT FROM THE LIST ALONE, never from what is in sight: a layer that depended on it went wrong whenever a page was left and
     come back to, since nothing told it. A window behind another tab has its number and nobody sees it.
   - WHAT HANGS INSIDE A WINDOW is numbered inside it, and lifts the window with it: a window stands at the newest thing in it.
   - WRITTEN ON THE BOX ITSELF, never through a repaint: the year grid, the string-drawn menus and the Tracker have boxes no
     component of ours draws again.
   - THERE IS NO TOP, and room is kept: movable windows count up from 411, a question card over the page from 415, so the fifth thing up at
     once stands at 415 and a card asked then at 416. What is not in the list keeps its place over all of them: the phone's slim Changes
     bar 437, a note with a button 438, the history bubble 439, reached only by 27 at once.
   A NEW BOX THAT STANDS OVER A PAGE goes in the table with its stylesheet's number (layertable.test.ts reads every stylesheet and fails on
   one that is in neither table here). */

/** [what it is, its own layer in the stylesheets]. The first line that fits is the one; a longer name before a shorter. */
export const STANDS: readonly (readonly [selector: string, layer: number])[] = [
  /* the movable windows: 410, and 411 with the front mark */
  ['.floatwin:not([data-bystander])', 411], ['.availwin', 411], ['.chgwin:not(.bar)', 411],
  /* the Leave War's windows, and what is drawn on its page */
  ['.bidsheet', 80], ['.umlist', 70], ['.leglist', 70], ['.bp-gm', 70], ['.flywork', 61], ['.evpeek', 61], ['.qualpop', 61],
  ['.flypad', 72], ['.flyedit:not(.touch)', 62],   // (on a phone the pad is the thing; the cell it types in is a mark on the grid)
  /* the windows that block, and their questions */
  ['.airpop.docconf-pop', 472], ['.airpop.upconf-pop', 470], ['.airpop', 460], ['#insightModal', 471],
  /* the Tracker's own, all inside its page */
  ['#dlgModal', 101], ['#showAllPanel', 81], ['.tleglist', 70], ['.tflexwin', 70], ['.lullcal', 70], ['.menupanel.on', 50], ['.arrtools.on.open', 45],
  ['.findlist.on', 53], ['.findpanel.on', 52], ['#detailBubble.kept', 66],
  ['#pop', 60], ['#page-tracker .pop', 60], ['#page-tracker .modal', 60],
  ['.modal', 470],
  /* the menus, the lists and the cards */
  ['.askcard.ac-over', 415], ['.askcard', 30], ['.bell-list:not(.bl-preview)', 500], ['.sb-moremenu.drawer-sqlist', 0], ['.sb-moremenu.sqm-panel', 490],
  ['.sb-moremenu', 30], ['.schedule-moremenu', 30], ['.drawer.open', 440], ['.wavemenu', 480], ['.dcal-layer:not(.dcal-patch)', 600], ['.sc-hl-menu', 420],
  ['.ic-pickwrap', 450], ['.med-cal', 62], ['.inrange-pop', 60], ['.tylegend-pop', 70], ['.lgmenu', 30], ['.od-fpanel', 50],
  ['.sheet-part', 420],
]
/** A part of the page with a layer of its own that everything inside shares. `lifts`: it rises with what opened in it (the top bar,
    whose squadron list hangs in it). The others are the page itself: what opens in one is numbered inside it, and it never rises. */
export const PAGE_PARTS: readonly (readonly [selector: string, layer: number, lifts: boolean])[] = [
  ['.topbar:not(.lw-top)', 60, true],   // 490 with its squadron list open (02-shell.css)
  ['#page-tracker.trk-askonly', 700, true],
  ['.schedboard', 400, false], ['#page-admin #accTop', 40, false],
  /* the phone's slim Changes bar keeps its place above every movable window, an older or a newer one ([HIST-PHONE-HIDE]); a question asked
     since stands over it (`drawOrder`) */
  ['.chgwin.bar', 437, false],
]
const BAR = '.chgwin.bar', WINDOWS = '.floatwin, .availwin, .chgwin'
/** What is drawn just before a box (its shade) or just after it (its strip) and is part of it: it goes where its box goes. */
const SHADES = '.sheetscrim, .umscrim, .med-cal-scrim, .tlegscrim, .tflexscrim, .lullback, .overlay', STRIPS = '.flyedit-strip.desk'

/** …and what is its own shade, all over the screen itself */
const OWN_SHADE = '.airpop, .modal, .drawer.open, .ic-pickwrap'

const OVER_PAGE = STANDS.map(r => r[0]).join(',')
const ALL = [OVER_PAGE, ...PAGE_PARTS.map(r => r[0])].join(',')
/** the box a thing stands in: itself or the nearest one round it; null, a thing in the page's own flow (a row, a picked seat) */
export const frameOf = (n: Element | null): HTMLElement | null => (n ? n.closest<HTMLElement>(ALL) : null)

/** DOES IT TAKE THE PAGE AWAY? It draws a shade, dark or see-through, so no press reaches what is behind it; and then Tab must not either
    (ui/sheetfocus.ts). A window that leaves the page working draws none (his D641). */
export const blocks = (n: HTMLElement): boolean => {
  const f = frameOf(n) ?? n
  return !!f.previousElementSibling?.matches(SHADES) || (f.matches(OWN_SHADE) && !f.closest('#page-tracker'))
}

export interface Standing { at: number; box: () => HTMLElement | null; inPlace?: boolean }
interface Node { el: HTMLElement; own: number; place: number; up: Node | null; still: boolean }

const unlisted = new WeakMap<HTMLElement, number>()
const wrote = new Map<HTMLElement, string>()          // what each box's own style said before this file wrote on it
const lay = (el: HTMLElement, z: number | null): void => {
  if (z == null) {
    if (!wrote.has(el)) return
    el.style.zIndex = wrote.get(el)!
    wrote.delete(el)
    return
  }
  if (!wrote.has(el)) wrote.set(el, el.style.zIndex)
  if (el.style.zIndex !== String(z)) el.style.zIndex = String(z)
}
const ownLayer = (el: HTMLElement): { own: number; still: boolean } => {
  /* a window that says its layer in its own style (the Tracker's) is believed first */
  const said = Number(wrote.get(el) ?? el.style.zIndex)
  if (said) return { own: said, still: false }
  const s = STANDS.find(r => el.matches(r[0]))
  if (s) return { own: s[1], still: false }
  const p = PAGE_PARTS.find(r => el.matches(r[0]))
  if (p) return { own: el.classList.contains('topbar') && el.querySelector('#sqnMenu') ? 490 : p[1], still: !p[2] }
  /* not in the table (the test says so): the stylesheet's own number, read off the box before this file first writes on it */
  if (!unlisted.has(el)) unlisted.set(el, Number(getComputedStyle(el).zIndex) || 0)
  return { own: unlisted.get(el)!, still: false }
}

/** DRAW THE LIST: called by the list itself each time it changes (ui/sheetfocus.ts), by nobody else. */
export function drawOrder(list: readonly Standing[]): void {
  const nodes = new Map<HTMLElement, Node>()
  const node = (el: HTMLElement): Node => {
    const had = nodes.get(el)
    if (had) return had
    const up = frameOf(el.parentElement)
    const n: Node = { el, ...ownLayer(el), place: 0, up: up ? node(up) : null }
    nodes.set(el, n)
    return n
  }
  for (const x of list) {
    const b = x.box()
    if (!b || !b.isConnected) continue
    /* a row or a bar of the page brings forward the window it is in, never the page itself */
    const el = x.inPlace ? b.closest<HTMLElement>(OVER_PAGE) : frameOf(b) ?? b
    for (let n: Node | null = el ? node(el) : null; n; n = n.up) n.place = Math.max(n.place, x.at)
  }
  const drawn = new Map<HTMLElement, number>()
  for (const parent of new Set([...nodes.values()].map(n => n.up))) {
    let top = -1
    const kids = [...nodes.values()].filter(n => n.up === parent), bar = kids.find(n => n.still && n.el.matches(BAR))
    for (const n of kids.filter(n => !n.still).sort((a, b) => a.place - b.place)) {
      /* a question or a list opened since the phone's bar is no window it was hidden to stay clear of: it stands over the bar */
      const floor = bar && n.place > bar.place && !n.el.matches(WINDOWS) ? Math.max(top, bar.own) : top
      const z = n.own > floor ? n.own : floor + 1
      top = z
      if (z === n.own) continue
      drawn.set(n.el, z)
      const shade = n.el.previousElementSibling, strip = n.el.nextElementSibling
      if (shade instanceof HTMLElement && shade.matches(SHADES)) drawn.set(shade, z)
      if (strip instanceof HTMLElement && strip.matches(STRIPS)) drawn.set(strip, z)
    }
  }
  for (const el of [...wrote.keys()]) if (!drawn.has(el)) lay(el, null)
  for (const [el, z] of drawn) lay(el, z)
}
/** the layer this file gave a box; null, its stylesheet's own */
export const drawnAt = (el: HTMLElement | null): number | null => (el && wrote.has(el) ? Number(el.style.zIndex) : null)
/** the layer a box stands on, given or its own, and null for a part of the page that never rises: for the tests and their checker
    (testing/escape-checker.ts) */
export const standsAt = (el: HTMLElement): number | null => { const o = ownLayer(el); return o.still ? null : drawnAt(el) ?? o.own }
