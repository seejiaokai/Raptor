/* WHAT IS DRAWN IN FRONT IS WHAT ESCAPE CLOSES (his D2112, D4258; round 15, the third redesign, 22 Dec 26).
   The app's one list (ui/sheetfocus.ts) says what is open and in what order. This file draws that order, and nothing else does: each
   thing keeps its own layer from the table below until something older stands at or above it, and then stands one higher. So nothing
   can be in the list and drawn behind what it opened over: there is no kind to name, no flag to forget. (On the page, that is: a number inside
   a box with a layer of its own counts only there. RISES and GROUND below say what is done about it.)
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
  /* the movable windows */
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
  ['.sb-moremenu.onpage', 480],
  ['.sb-moremenu', 30], ['.schedule-moremenu', 30], ['.drawer.open', 440], ['.wavemenu', 480], ['.dcal-layer:not(.dcal-patch)', 600], ['.sc-hl-menu', 420],
  ['.ic-pickwrap', 450], ['.med-cal', 62], ['.inrange-pop', 60], ['.tylegend-pop', 70], ['.lgmenu', 30], ['.od-fpanel', 50],
  ['.sheet-part', 420],
]
/* A BROWSER DECIDES WHO IS IN FRONT AT THE OUTERMOST BOX ROUND EACH THING THAT HAS A LAYER OF ITS OWN (pinned, numbered, frosted, turned); a
   number written inside such a box only puts in order what is inside it (chat 530, 23 Dec 26). So what opens hangs in no such box but one of
   these, or it is drawn on the page (ui/hang.ts); testing/escape-checker.ts fails any other, by its name. */
const TOPBAR = '.topbar:not(.lw-top)', TOPBAR_AT = 60
/** A STRIP THAT RISES with what hangs from it: the list writes the thing's turn on the strip too, so the strip stands over an older window while
    the thing is open. Only ever a strip; adding one is a decision. */
export const RISES: readonly (readonly [selector: string, layer: number])[] = [
  [TOPBAR, TOPBAR_AT],   // 490 with its squadron list open (02-shell.css)
  /* Admin → Users' pinned top, for its Filter: the panel is fitted to it by the stylesheet's own rules (D3102). The box that is pinned is the
     inner one on a narrow screen, the outer on a wide one */
  ['#page-admin #accTop>.od-topwrap', 40], ['#page-admin #accTop', 40],
  ['#page-tracker.trk-askonly', 700],
]
/** A GROUND: a page over the page. It would cover every window, so it never rises, and what opens over it is drawn on the page. */
export const GROUND: readonly (readonly [selector: string, layer: number])[] = [
  ['.schedboard', 400], ['.inpcal:not(.ib):not(.in-page)', 350],
]
/* the phone's slim Changes bar keeps its place above every movable window, an older or a newer one ([HIST-PHONE-HIDE]); a question asked
   since stands over it (`drawOrder`) */
const BAR = '.chgwin.bar', BAR_AT = 437
export const WINDOWS = '.floatwin, .availwin, .chgwin'
/** …and its number and the two after it, a note with a button and the history bubble, are theirs alone: the list steps over them */
const KEPT_TO = 439
/** What is drawn just before a box (its shade) or just after it (its strip) and is part of it: it goes where its box goes. */
const SHADES = '.sheetscrim, .umscrim, .med-cal-scrim, .tlegscrim, .tflexscrim, .lullback, .overlay', STRIPS = '.flyedit-strip.desk'

/** …and what is its own shade, all over the screen itself */
const OWN_SHADE = '.airpop, .modal, .drawer.open, .ic-pickwrap'

const OVER_PAGE = STANDS.map(r => r[0]).join(',')
const RISING = RISES.map(r => r[0]).join(',')
const ALL = [OVER_PAGE, BAR, RISING, ...GROUND.map(r => r[0])].join(',')
/** the box a thing stands in: itself or the nearest one round it; null, a thing in the page's own flow (a row, a picked seat) */
export const frameOf = (n: Element | null): HTMLElement | null => (n ? n.closest<HTMLElement>(ALL) : null)

/** DOES IT TAKE THE PAGE AWAY? It draws a shade, dark or see-through, so no press reaches what is behind it; and then Tab must not either
    (ui/sheetfocus.ts). A window that leaves the page working draws none (his D641). */
export const blocks = (n: HTMLElement): boolean => {
  const f = frameOf(n) ?? n
  return !!f.previousElementSibling?.matches(SHADES) || (f.matches(OWN_SHADE) && !f.closest('#page-tracker'))
}

export interface Standing { at: number; box: () => HTMLElement | null; inPlace?: boolean }
interface Standee { el: HTMLElement; own: number; place: number; up: Standee | null; still: boolean }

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
  if (el.matches(BAR)) return { own: BAR_AT, still: true }
  const up = RISES.find(r => el.matches(r[0]))
  if (up) return { own: el.classList.contains('topbar') && el.querySelector('#sqnMenu') ? 490 : up[1], still: false }
  const g = GROUND.find(r => el.matches(r[0]))
  if (g) return { own: g[1], still: true }
  /* not in the table (the test says so): the stylesheet's own number, read off the box before this file first writes on it */
  if (!unlisted.has(el)) unlisted.set(el, Number(getComputedStyle(el).zIndex) || 0)
  return { own: unlisted.get(el)!, still: false }
}

/** DRAW THE LIST: called by the list itself each time it changes (ui/sheetfocus.ts), by nobody else. */
export function drawOrder(list: readonly Standing[]): void {
  const nodes = new Map<HTMLElement, Standee>()
  const node = (el: HTMLElement): Standee => {
    const had = nodes.get(el)
    if (had) return had
    const up = frameOf(el.parentElement)
    const n: Standee = { el, ...ownLayer(el), place: 0, up: up ? node(up) : null }
    nodes.set(el, n)
    return n
  }
  for (const x of list) {
    const b = x.box()
    if (!b || !b.isConnected) continue
    /* a row or a bar of the page brings forward the window it is in, never the page itself */
    const el = x.inPlace ? b.closest<HTMLElement>(OVER_PAGE) : frameOf(b) ?? b
    for (let n: Standee | null = el ? node(el) : null; n; n = n.up) n.place = Math.max(n.place, x.at)
  }
  /* a strip pinned under the app's top bar tucks a few points of itself behind the bar's foot (Admin → Users'): risen, it would cover the foot, so
     the bar goes with it, just above it */
  for (const n of [...nodes.values()]) {
    const head = !n.up && n.own < TOPBAR_AT && n.el.matches(RISING) ? document.querySelector<HTMLElement>(TOPBAR) : null
    if (head) { const h = node(head); h.place = Math.max(h.place, n.place + 0.5) }
  }
  const drawn = new Map<HTMLElement, number>()
  for (const parent of new Set([...nodes.values()].map(n => n.up))) {
    let top = -1
    const kids = [...nodes.values()].filter(n => n.up === parent), bar = kids.find(n => n.still && n.el.matches(BAR))
    for (const n of kids.filter(n => !n.still).sort((a, b) => a.place - b.place)) {
      /* a question or a list opened since the phone's bar is no window it was hidden to stay clear of: it stands over the bar. (Not one that a
         movable window was opened over since: that window would be lifted over the bar with it) */
      const floor = bar && n.place > bar.place && !n.el.matches(WINDOWS) && !kids.some(k => k.el.matches(WINDOWS) && k.place > n.place) ? Math.max(top, bar.own) : top
      const next = n.own > floor ? n.own : floor + 1, z = next >= BAR_AT && next <= KEPT_TO ? KEPT_TO + 1 : next
      top = z
      if (z === n.own) continue
      drawn.set(n.el, z)
      const shade = n.el.previousElementSibling, strip = n.el.nextElementSibling
      if (shade instanceof HTMLElement && shade.matches(SHADES)) drawn.set(shade, z)
      if (strip instanceof HTMLElement && strip.matches(STRIPS)) drawn.set(strip, z)
    }
  }
  /* a strip in a strip carries the same number: which of the two makes the layer can depend on the screen's width (Admin → Users' top), and a
     number on a box that makes none does nothing */
  const top = (n: Standee): Standee => (n.up?.el.matches(RISING) ? top(n.up) : n)
  for (const n of nodes.values()) if (n.el.matches(RISING) && top(n) !== n) { const z = drawn.get(top(n).el); if (z != null) drawn.set(n.el, z) }
  for (const el of [...wrote.keys()]) if (!drawn.has(el)) lay(el, null)
  for (const [el, z] of drawn) lay(el, z)
}
/** the layer this file gave a box; null, its stylesheet's own */
export const drawnAt = (el: HTMLElement | null): number | null => (el && wrote.has(el) ? Number(el.style.zIndex) : null)
/** WHAT A BROWSER COMPARES: the table's boxes round `el`, from the page inward, its own last. Two things are compared at the first place their
    chains part (the tests' checker, and test-support/escmembers.ts) */
export function chainOf(el: Element | null): HTMLElement[] {
  const out: HTMLElement[] = []
  for (let f = frameOf(el); f; f = frameOf(f.parentElement)) out.unshift(f)
  return out
}
/** where the two part, `a`'s box and `b`'s: null where one is inside the other */
export function partAt(a: Element, b: Element): [HTMLElement, HTMLElement] | null {
  const p = chainOf(a), q = chainOf(b)
  let i = 0
  while (p[i] && p[i] === q[i]) i++
  return p[i] && q[i] ? [p[i]!, q[i]!] : null
}
/** does the list write this box's layer: a thing of the table, or a strip that rises? */
export const rises = (el: HTMLElement): boolean => frameOf(el) === el && !ownLayer(el).still

/** WHAT A MOVABLE WINDOW MAY NOT BE LET GO OVER (`read`: words that must be read, part of a bar, so no number can bring them in front), or let
    go with its title behind (`over`: it stands over every window). The one rule of the drag: ui/floatwin.ts titleRoom. */
export const KEEP_CLEAR: readonly (readonly [selector: string, how: 'read' | 'over'])[] = [
  ['.topbar > .savestat.failed, .topbar > .savestat.nokeep, .saveband:not(.moveband)', 'read'], [BAR, 'over'],
]
/** how far down a question inside a movable window may reach: to what stands over every such window at the screen's foot, or to the foot (ui/AskCard.tsx) */
export function footUnder(): number {
  let foot = window.innerHeight
  for (const [sel, how] of KEEP_CLEAR) if (how === 'over') for (const n of document.querySelectorAll<HTMLElement>(sel)) {
    const r = n.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) foot = Math.min(foot, r.top)
  }
  return foot
}
/** the layer a box stands on, given or its own, and null for a part of the page that never rises: for the tests and their checker
    (testing/escape-checker.ts) */
export const standsAt = (el: HTMLElement): number | null => { const o = ownLayer(el); return o.still ? null : drawnAt(el) ?? o.own }
