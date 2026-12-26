/* SWAP ONLY THE CHANGED BLOCKS OF A CHANGED DAY (owner, 6 Sep 26 — the drop
   round: "make the drop snappier"). The two weeks repaint by comparing each
   day's fresh markup string with the last one written and rewriting the days
   that differ (ViewWeek/EditWeek). A day is ~1,500 elements, and rewriting it
   whole for one new puck was most of the drop's redraw on a slow laptop:
   re-parsing the string, re-styling every element of the day and laying the
   subtree out from scratch (~160 ms of a ~600 ms drop task at 4× CPU). The
   day's markup has a stable shape — <section class="day"> holding a head, an
   optional sign-off strip and a <div class="day-body"> whose children are the
   warnings box and one block per schedule section (.dsec on the edit week,
   the bare section wrappers on the view week) — so the swap compares at THAT
   grain and replaces only the blocks whose markup changed. A drop into one
   programme row rewrites one ~150-element block; the other blocks keep their
   nodes.

   HOW THE COMPARISON STAYS HONEST. The live DOM is decorated after every
   repaint (highlights.ts hangs me/sel/hl/dim/wfoc classes on pucks, .armed and
   .oktake rings on slots, dnd's .dragover), so a block's live outerHTML is not
   a fair witness of what was WRITTEN. The witness is the canonical form: the
   block's outerHTML as the browser serialises the freshly PARSED markup,
   before anything decorates it — taken from the <template> the new string is
   parsed into (chunksOf), or re-derived from the previous string on demand
   (chunksOfHTML) when a whole-week rebuild did not keep any. Two canonical
   strings equal ⇒ the block was written identically both times ⇒ the live
   node (decorations and all) is the right node to keep; refreshHighlights
   re-hangs its classes after every repaint exactly as it did when the whole
   day was fresh.

   THE FALLBACK IS THE OLD BEHAVIOUR. Any shape mismatch — a different number
   of top-level children (a sign-off strip appearing), a different number of
   blocks (a section added or removed, a preview banner), a live child list
   that no longer matches what was written (anything else having inserted or
   removed a child), a day that is not a <section> at all — replaces the whole
   day node in one go, as `outerHTML =` always did. Index-based matching is
   therefore never trusted across a structural change: blocks are matched by
   position only when both the previous canonical list and the live child
   list agree on the count, and the fallback costs exactly what today costs. */
import { scaleOf } from './pinchzoom'

export type BodyChunk = { attrs: string; kids: string[] }
export type DayChunks = { attrs: string; kids: (string | BodyChunk)[] }

const kidsOf = (el: Element): Element[] => Array.from(el.children)
function attrsOf(el: Element): string {
  const a: string[] = []
  for (let i = 0; i < el.attributes.length; i++) a.push(el.attributes[i]!.name + '=' + el.attributes[i]!.value)
  return a.join('')
}
/* the canonical chunk list of a day element — call it on a node the browser
   has just parsed (a <template>'s child, or a section right after an
   innerHTML write) and never on a decorated live node */
export function chunksOf(sec: Element): DayChunks {
  return {
    attrs: attrsOf(sec),
    kids: kidsOf(sec).map(c => c.classList.contains('day-body')
      ? { attrs: attrsOf(c), kids: kidsOf(c).map(x => x.outerHTML) }
      : c.outerHTML),
  }
}
export function parseDay(html: string): Element | null {
  const tpl = document.createElement('template')
  tpl.innerHTML = html
  return tpl.content.firstElementChild
}
export function chunksOfHTML(html: string): DayChunks | null {
  const el = parseDay(html)
  return el ? chunksOf(el) : null
}
/* set the live element's attributes to the parsed one's — the section's own
   class list (today/dok/preview) and data-day are the only things that live
   here, and a runtime-added class on the section would have been lost by the
   whole-node replacement too */
function syncAttrs(live: Element, next: Element) {
  for (let i = live.attributes.length - 1; i >= 0; i--) {
    const n = live.attributes[i]!.name
    if (!next.hasAttribute(n)) live.removeAttribute(n)
  }
  for (let i = 0; i < next.attributes.length; i++) {
    const a = next.attributes[i]!
    if (live.getAttribute(a.name) !== a.value) live.setAttribute(a.name, a.value)
  }
}
/* A BOX TYPED IN IS NO LONGER WHAT WAS WRITTEN THERE ([INTIME-WEEK-STEP-CARET], the redesign of 26 Dec 26). Every comparison
   in this file, and the two that send a day or a panel here (EditWeek.tsx, SchedBoard.tsx), asks whether the new markup
   differs from the markup LAST WRITTEN, never from what stands on the page. Typing changes what stands there and writes
   nothing here, so a block whose next markup was word for word the last one written was passed over with the typed words
   still in it: 0900 typed over Sunday's SDO, the week swiped on, and next Sunday read 09:00 over a saved 08:00, until the
   box was tapped or the page loaded again. The save and the change of week are one turn, so no drawing came between to
   remember the typed time. ONE RULE, KEPT HERE: a box typed in, or written in by the app without a key (a suggested time
   placed, an In-time line taken away or cut in two), is named by `typedIn`; until the block holding it has been written
   again, `asWritten` says that block is not what was written, and every comparison writes it whatever its words. The
   name dies with the box: once its block is replaced it stands nowhere. `but`: the box that holds the caret is never a
   reason to write its own block (it is never drawn under him); its name stays, for the drawing after the caret has left. */
const TYPED = new Set<Element>()
export function typedIn(el: Element | null | undefined) { if (el) TYPED.add(el) }
export function asWritten(el: Element, but?: Element | null): boolean {
  let ok = true
  for (const b of TYPED) {
    if (!b.isConnected) TYPED.delete(b)
    else if (ok && b !== but && el.contains(b)) ok = false
  }
  return ok
}
/* does the freshly parsed shape line up, block for block, with BOTH what was
   previously written and what is live now? Only then are blocks matched by
   position. */
function fits(live: Element, next: Element, prev: DayChunks | null, chunks: DayChunks): boolean {
  if (!prev || live.tagName !== next.tagName) return false
  if (prev.kids.length !== chunks.kids.length) return false
  const lk = kidsOf(live)
  if (lk.length !== chunks.kids.length) return false
  return chunks.kids.every((k, i) => {
    const p = prev.kids[i]!, l = lk[i]!
    if (typeof k === 'string') return typeof p === 'string'
    return typeof p !== 'string' && p.kids.length === k.kids.length
      && l.classList.contains('day-body') && l.children.length === k.kids.length
  })
}
/* Rewrite `live` to show `html`. Returns the canonical chunks of what is now
   on screen, for the caller to keep as `prev` for the next repaint. `prev` is
   the chunks the caller kept from the last write of this day (null after a
   whole-week rebuild that kept none — pass chunksOfHTML(previousString), or
   null to force the whole-node fallback). */
export function swapDay(live: Element, html: string, prev: DayChunks | null): DayChunks {
  const next = parseDay(html)
  if (!next) { live.outerHTML = html; return { attrs: '', kids: [] } }
  const chunks = chunksOf(next)
  if (!fits(live, next, prev, chunks)) { live.replaceWith(next); return chunks }
  if (chunks.attrs !== prev!.attrs) syncAttrs(live, next)
  const lk = kidsOf(live), nk = kidsOf(next)
  chunks.kids.forEach((k, i) => {
    const p = prev!.kids[i]!, l = lk[i]!, n = nk[i]!
    if (typeof k === 'string') { if (k !== p || !asWritten(l)) l.replaceWith(n); return }
    const pb = p as BodyChunk
    if (k.attrs !== pb.attrs) syncAttrs(l, n)
    const lb = kidsOf(l), nb = kidsOf(n)
    k.kids.forEach((s, j) => { if (s !== pb.kids[j] || !asWritten(lb[j]!)) lb[j]!.replaceWith(nb[j]!) })
  })
  return chunks
}

/* THE BLOCK HOLDING THE CARET IS LEFT STANDING — EVERY OTHER BLOCK IS WRITTEN (W15, the Codex stack check, 5 Oct 26).
   "Never repaint under the caret" was kept by repainting nothing at all while a text box had it. That was a moment
   when Tab left the text boxes after two or three of them; with the Tab route a scheduler can type through a whole day,
   and for all of that time the day's warning list, its count, "N pending" and the sign-off strip stood still — a
   warning made by a Tab commit was not in the list (D509 says it is).
   Same comparison, same grain, as swapDay above; the one difference is `keep`, the element with the caret: a block
   that contains it is not replaced, and the chunk handed back for it is the PREVIOUS one — so what comes back still
   describes what is on screen, and the ordinary swap that runs when the caret leaves finds that block different and
   writes it then. A change that would need the whole day replaced (a shape mismatch — swapDay's fallback) writes
   nothing while the caret is in that day: `held` says something is still owed, either way. A day that does not hold
   the caret is swapped the ordinary way. */
/* A HELD BLOCK IS REMEMBERED AS OWED, never as what it last showed (the re-walk of the D994 batch, 19 Oct 26 — the same
   on `main`): the caret's block may already show something typed that its last-written markup does not, so once Undo
   put the stored value back to that markup, the next paint found "no change" and left the typed time on screen for good.
   OWED equals no real markup, so the paint after the caret has left always rewrites it. */
const OWED = '\u0000owed'
/* …BUT ONCE A TITLE HAS TURNED ITS WAVE THAT BLOCK IS WRITTEN TOO, ROUND THE BOX (owner D4459, D4425; the first walk of the
   typed title, 24 Dec 26): a press from the title straight into another box left the old wave's In-time lines, Traffic and
   headings on screen until the caret was out of every box. The box is never replaced, moved or given its focus again, so
   what a new box would lose stays as it is: the caret, letters picked out or half composed, a phone's keys. Its twin is
   found in the new markup by its address, and everything beside the way down to it is exchanged for what stands beside
   the way down to the twin. False, and nothing written: no twin, or not the same way down. */
const ADDRESS = ['txt', 'inp', 'bombs', 'area', 'atime', 'itline']
function writeRound(live: Element, next: Element, box: Element): boolean {
  const key = (el: Element) => ADDRESS.map(k => (el as HTMLElement).dataset[k] ?? '').join('|'), mine = key(box)
  const twin = /[^|]/.test(mine) && [...next.querySelectorAll('[contenteditable="true"]')].find(el => key(el) === mine)
  if (!twin) return false
  const way: [Element, Element][] = [[box, twin]]
  while (way[0]![0] !== live && way[0]![1] !== next) {
    const l = way[0]![0].parentElement!, n = way[0]![1].parentElement!
    if (l.tagName !== n.tagName) return false
    way.unshift([l, n])
  }
  if (way[0]![0] !== live || way[0]![1] !== next) return false
  way.forEach(([l, n], i) => {
    const down = way[i + 1]
    /* the box's own dress changes with the wave (a faint suggested time a standby wave has not); what was hung on it when it
       was pressed stays (ui/interactions.ts: a time ready to be replaced, one just placed) */
    if (!down) {
      const hung = ['data-fresh', 'data-placed'].filter(a => l.hasAttribute(a)).map(a => [a, l.getAttribute(a)!] as const), took = l.classList.contains('sugtook')
      syncAttrs(l, n); hung.forEach(([a, v]) => l.setAttribute(a, v)); if (took) l.classList.add('sugtook')
      return
    }
    syncAttrs(l, n)
    const [stays, twinSide] = down, beside = [...n.childNodes], at = beside.indexOf(twinSide)
    ;[...l.childNodes].forEach(c => { if (c !== stays) c.remove() })
    stays.before(...beside.slice(0, at)); stays.after(...beside.slice(at + 1))
  })
  return true
}
/* `round`: a wave was turned, so the caret's block is written round the box (above); it stays owed for all that, and the
   paint after the caret has left writes it the ordinary way. */
export function swapDayAround(live: Element, html: string, prev: DayChunks | null, keep: Element, round = false): { chunks: DayChunks | null; held: boolean } {
  const holds = (el: Element) => el === keep || el.contains(keep)
  if (!holds(live)) return { chunks: swapDay(live, html, prev), held: false }
  const next = parseDay(html)
  if (!next || !prev) return { chunks: prev, held: true }
  const chunks = chunksOf(next)
  /* THE WARNINGS BOX COMES AND GOES (the Tab-route reader's second pass, 6 Oct 26). A day with nothing to warn about
     draws no box, so its FIRST warning — and the clearing of its last — changes the day's block count; that sent the
     whole day to the hold below, the very case this function exists for. The box is always the day-body's first block
     and never holds a caret: put it in (a copy of the freshly parsed one) or take it out, tell `prev` the same, and
     the ordinary block-for-block pass then sees a day that lines up. */
  const bodyOf = (el: Element) => kidsOf(el).find(c => c.classList.contains('day-body')) || null
  const boxOf = (b: Element | null) => (b && b.firstElementChild && b.firstElementChild.classList.contains('dwbox')) ? b.firstElementChild : null
  const lb = bodyOf(live), nb = bodyOf(next), lw = boxOf(lb), nw = boxOf(nb)
  if (lb && nb && !!lw !== !!nw && !(lw && holds(lw))) {
    const at = kidsOf(live).indexOf(lb), pb = prev.kids[at]
    if (pb && typeof pb !== 'string' && pb.kids.length === lb.children.length) {
      if (nw) { lb.prepend(nw.cloneNode(true)); prev = { attrs: prev.attrs, kids: prev.kids.map((k, i) => i === at ? { attrs: pb.attrs, kids: [nw.outerHTML, ...pb.kids] } : k) } }
      else { lw!.remove(); prev = { attrs: prev.attrs, kids: prev.kids.map((k, i) => i === at ? { attrs: pb.attrs, kids: pb.kids.slice(1) } : k) } }
    }
  }
  if (!fits(live, next, prev, chunks)) {
    if (!round || !writeRound(live, next, keep)) return { chunks: prev, held: true }
    /* the whole day written round the box: every block as drawn, the caret's still owed */
    const lk = kidsOf(live)
    return { held: true, chunks: { attrs: chunks.attrs, kids: chunks.kids.map((k, i) => !holds(lk[i]!) ? k
      : typeof k === 'string' ? OWED : { attrs: k.attrs, kids: k.kids.map((s, j) => holds(kidsOf(lk[i]!)[j]!) ? OWED : s) }) } }
  }
  if (chunks.attrs !== prev.attrs) syncAttrs(live, next)
  let held = false
  const lk = kidsOf(live), nk = kidsOf(next)
  const shown: DayChunks = { attrs: chunks.attrs, kids: [] }
  chunks.kids.forEach((k, i) => {
    const p = prev.kids[i]!, l = lk[i]!, n = nk[i]!
    if (typeof k === 'string') {
      if (k === p && asWritten(l, keep)) { shown.kids.push(k); return }
      if (holds(l)) { held = true; if (round) writeRound(l, n, keep); shown.kids.push(OWED); return }
      l.replaceWith(n); shown.kids.push(k); return
    }
    const pb = p as BodyChunk
    if (k.attrs !== pb.attrs) syncAttrs(l, n)
    const lb = kidsOf(l), nb = kidsOf(n)
    shown.kids.push({ attrs: k.attrs, kids: k.kids.map((s, j) => {
      if (s === pb.kids[j] && asWritten(lb[j]!, keep)) return s
      if (holds(lb[j]!)) { held = true; if (round) writeRound(lb[j]!, nb[j]!, keep); return OWED }
      lb[j]!.replaceWith(nb[j]!); return s
    }) })
  })
  return { chunks: shown, held }
}
/* THE SCHEDULER BOARD'S DAY, THE SAME HOLD AT THE GRAIN OF ITS SECTIONS ([UI-SLEEK-PASS] round 4's leftovers (4) — walker
   c's lead, walker d's reproduction, 24 Nov 26; the same on `main`). The board draws a whole day as ONE panel, and while
   the caret was anywhere in it the panel was not written at all: an input's start typed under Personal Inputs (0900,
   Tab — the caret on to its End box) saved, and the Board's own Ground Programme row for it went on reading 08:00 until
   the caret left the board, one change behind for as long as he typed on — and every other section of the day (Available
   crew, Unavailable, the Common Programme, the duties) held the same way. The week writes every block but the caret's (swapDayAround,
   above); this is the same for the board's panel, whose blocks are its top-level children — the day bar and one
   section each (board.ts boardHTMLBody). Every changed section is written except the one that holds the caret, which is
   remembered as OWED, so the paint after the caret leaves rewrites it. `prev` is what each child showed as last written
   (null when none is known); anything that does not line up child for child writes nothing, as before — a section
   added or removed, a word outside any element, and (Fable's scenario design, 25 Nov 26 — B1, B2, B4) the SAME number
   of children but not the same ones in each place: a section dragged to another place or its drag undone, another day
   (the day arrow pressed with the caret in an In-time line), OIL Earn switched on (its sections unwrapped). Matched by
   place alone, those drew one section twice and lost another until the caret left. So each child is known by WHICH
   block it is (`blockId`: a board section by its `data-secmove`, the day and the section; anything else by its tag and
   class), and every place must hold the same block before anything is written. Hands back what is now shown, and
   whether anything is still owed. */
export type PanelKids = { html: string[]; ids: string[] }
const blockId = (el: Element): string => el.tagName + (el.hasAttribute('data-secmove') ? '#' + el.getAttribute('data-secmove') : '.' + (el.getAttribute('class') || ''))
export function swapKidsAround(live: Element, html: string, prev: PanelKids | null, keep: Element): { kids: PanelKids | null; held: boolean } {
  const tpl = document.createElement('template')
  tpl.innerHTML = html
  const loose = Array.from(tpl.content.childNodes).some(n => n.nodeType !== 1 && !(n.nodeType === 3 && !(n.textContent || '').trim()))
  const nk = Array.from(tpl.content.children), lk = kidsOf(live), ids = nk.map(blockId)
  if (loose || !prev || prev.html.length !== nk.length || lk.length !== nk.length || ids.some((id, i) => id !== prev.ids[i])) return { kids: prev, held: true }
  let held = false
  const kids = nk.map((n, i) => {
    const s = n.outerHTML, l = lk[i]!
    if (s === prev.html[i] && asWritten(l, keep)) return s
    if (l === keep || l.contains(keep)) { held = true; return OWED }
    l.replaceWith(n); return s
  })
  return { kids: { html: kids, ids }, held }
}
/* is a section of this panel still owed somewhere the caret is NOT? (Fable's scenario design, B3, 25 Nov 26: the caret
   moved to another section with nothing new saved — the section it left was owed, and only the next save or the caret
   leaving every box wrote it.) The Board asks this when the focus moves, and paints only when it is so. */
export function owesBeside(live: Element, kids: PanelKids | null, keep: Element): boolean {
  if (!kids) return false
  const lk = kidsOf(live)
  return kids.html.some((s, i) => s === OWED && !!lk[i] && lk[i] !== keep && !lk[i]!.contains(keep))
}
/* the canonical markup of each top-level child of a panel's string, and which block each is — what swapKidsAround
   compares, parsed, never read off the live (decorated) nodes */
export function kidsOfHTML(html: string): PanelKids {
  const tpl = document.createElement('template')
  tpl.innerHTML = html
  const kids = Array.from(tpl.content.children)
  return { html: kids.map(c => c.outerHTML), ids: kids.map(blockId) }
}
/* run a write that may move things above the caret, and put the page back so the box he is typing in stays where it
   was on screen (Chromium's own scroll anchoring usually has already; Safari has none). Gives back how far up the box still
   is from its place, the page having had no more room to scroll. */
export function holdingPlace(caret: Element, write: () => void): number {
  const y0 = caret.getBoundingClientRect().top
  write()
  if (!caret.isConnected) return 0
  const dy = caret.getBoundingClientRect().top - y0
  if (!dy) return 0
  let sc: Element | null = caret.parentElement
  while (sc && !(sc.scrollHeight > sc.clientHeight && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement
  const owner = sc || document.scrollingElement
  if (owner && typeof (owner as any).scrollBy === 'function') owner.scrollBy({ top: owner === document.scrollingElement ? dy : dy / scaleOf(owner), behavior: 'instant' as ScrollBehavior })   // inside the board's pinch zoom a list's pixels are not the screen's (D1109, ui/pinchzoom.ts)
  return Math.max(0, y0 - caret.getBoundingClientRect().top)
}
