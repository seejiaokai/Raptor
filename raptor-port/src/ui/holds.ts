/* WHAT IS HELD DOWN ON THE PAGE NOW, AND WHAT EACH HOLD CARRIES (his D4980 and D4981, 1 Jan 27; the design and its check:
   docs/superpowers/plans/2027-01-01-held-list-design.md).

   A LIST OF ITS OWN. "Is anything held down?" was worked out from the record of presses (ui/presses.ts), which was made to say whose a click is: it
   keeps sixteen, and a click heard ends a press. So two mouse buttons, sixteen other taps or another window said that nothing was held, "Discard what
   you typed?" came up, and the note still in the hand was moved behind it. Here a press stands from its going down until the browser says it is up:
   no count, no clock, and no click says so but one way (`clickHeard`).

   WHAT SAYS IT IS UP. A mouse or a pen: the buttons every event of it reports; a second button goes down, and the first comes up, as a MOVE, never as a
   press of its own. A finger: its lift, or the browser's cancel. And where the let-go was never reported: the next move with no button down, the next
   press of the same kind, a click of that very press. THE WINDOW LOSING THE KEYS, or the page going out of sight, empties the list: nobody can say
   whether he let go over there. A move with a button still down puts that hold back, and never what it carried.
   A finger whose element left the page (a month turned under it) is reported to that element alone, so the element is asked as well; Safari cancels
   such a finger while it is still down, so there only its touch events say it is up.
   NO HOLD: a press on a list of choices (`select`), which the browser draws itself and whose let-go it keeps.

   WHAT A HOLD CARRIES. Whoever picks something up, or waits for the hand to move before it does, says so with `carried`, and how to put it back. Put
   back, with nothing saved (his D4981): at a switch to another window, as the button that carries it comes up while another is still down, and where the
   let-go was missed. Never at an ordinary let-go or a cancel: those reach whoever carries it, as ever. And the click of a press whose carry was put
   back presses nothing (`onPutBack`; ui/presses.ts).

   WHAT CANNOT BE KNOWN. After a switch, a button still down is not seen until the mouse moves. A finger the browser took for a scroll counts as lifted,
   though it may rest on the glass: it carries nothing. On a Mac the right button's menu may keep the let-go, until the mouse moves.
   COSTS: nothing on a scroll or a finger's move; on a mouse's or a pen's move one look, and only while one is down or since a switch (docs/performance.md). */

type Carry = { putBack: () => void; lifted: boolean }
export interface Hold {
  /** 'touch', 'pen' or 'mouse' */
  readonly kind: string
  readonly id: number
  /** the event it went down with; null where only a move told of it (after a switch) */
  readonly down: PointerEvent | null
  /** what it went down on */
  readonly on: EventTarget | null
  /** the one button it began with, and every button down now, by the browser's own bits */
  readonly first: number
  buttons: number
  /** its going down said that a button is down, as every ordinary browser's does. One that did not (a remote, locked-down one) says nothing by a move with none */
  readonly says: boolean
  /** on a list of choices: no hold */
  readonly none: boolean
  /** the browser makes touch events of it too: every finger, and an Apple Pencil; not a pen on Windows */
  touches: boolean
  readonly carries: Set<Carry>
  /** the ears on its own element go */
  readonly deaf: () => void
}

/* button → its bit in `buttons`: left, middle, right, back, forward, a pen's eraser */
const BITS = [1, 4, 2, 8, 16, 32]
const bit = (button: number): number => BITS[button] ?? 1

let holds: Hold[] = []
/* carried, and by no press this page heard go down: put back at a switch alone */
const loose = new Set<Carry>()
/* the press whose going down is being heard (its pointerdown, then the mousedown the browser makes of it), and the last event heard of any hold */
let landing: { h: Hold; e: Event } | null = null
let heard: { h: Hold; e: Event } | null = null
/* a move may tell of a button still down: since a switch, until a move or a press of that very kind has answered (a pen passing over says nothing of the mouse) */
const back = new Set<string>()
let tellPresses: (down: PointerEvent) => void = () => {}

type Who = { pointerType?: string; pointerId?: number }
const kindOf = (e: Who): string => e.pointerType || 'mouse'
/* (a mouse is one, and so is a pen; fingers are told apart by their numbers) */
const find = (e: Who): Hold | undefined => holds.find(h => h.kind === kindOf(e) && (h.kind !== 'touch' || h.id === e.pointerId))
const going = (e: Event): boolean => e.eventPhase !== 0

const hears = (): void => {
  const want = !!back.size || holds.some(h => h.kind !== 'touch')
  if (want) window.addEventListener('pointermove', moved, { capture: true, passive: true })
  else window.removeEventListener('pointermove', moved, { capture: true })
}
const drop = (gone: readonly Hold[]): void => {
  if (!gone.length) return
  const out = new Set(gone)
  holds = holds.filter(h => !out.has(h))
  for (const h of gone) h.deaf()
  hears()
}
/* what is lifted first, then what was only waiting: a lifted thing's own way back ends its waiting too */
function putBack(of: readonly Hold[], more?: Set<Carry>, plain = false): void {
  const sets = [...of.map(h => h.carries), ...(more ? [more] : [])]
  if (!plain) for (const h of of) if (h.down && h.carries.size) tellPresses(h.down)
  for (const lifted of [true, false]) for (const set of sets) for (const c of [...set]) {
    if (c.lifted !== lifted || !set.delete(c)) continue
    /* (one that fails keeps no other in the hand) */
    try { c.putBack() } catch (err) { queueMicrotask(() => { throw err }) }
  }
}
/* let go on an element that has left the page, or taken away: whoever follows the finger there drops what it carries in this very turn; what nobody dropped is in no hand (a person
   held as the Board's day was changed by the keys). A switch meanwhile puts it back at once */
let owed: Hold[] = []
function unheard(gone: readonly Hold[]): void {
  drop(gone)
  if (!gone.some(h => h.carries.size)) return
  owed = [...owed, ...gone]
  window.setTimeout(() => { const all = owed; owed = []; putBack(all) }, 0)
}
function change(h: Hold, buttons: number, plain = false): void {
  if (buttons === h.buttons) return
  const lost = !!(h.buttons & h.first) && !(buttons & h.first)
  h.buttons = buttons
  if (!buttons) drop([h])
  if (lost || !buttons) putBack([h], undefined, plain)
}

function down(e: PointerEvent): void {
  const kind = kindOf(e), target = e.composedPath()[0] ?? null
  /* a first finger lands only when none is down, and a mouse's press only when no button is: the earlier one's let-go was missed */
  const old = holds.filter(h => h.kind === kind && (kind !== 'touch' || e.isPrimary !== false || h.id === e.pointerId))
  drop(old); putBack(old)
  const first = bit(e.button)
  const own = kind !== 'mouse' && target ? [['pointerup', lifted], ['pointercancel', cancelled], ['touchend', touchGone], ['touchcancel', touchGone]] as [string, EventListener][] : []
  /* (each hold's are its own: two fingers on one element would share them, and the first to lift take them from the other) */
  for (const o of own) { const f = o[1]; o[1] = ev => f(ev) }
  for (const [t, f] of own) target!.addEventListener(t, f, { passive: true })
  const h: Hold = {
    kind, id: e.pointerId, down: e, on: target, first, buttons: (e.buttons || 0) | first, says: !!e.buttons, carries: new Set(), touches: kind === 'touch',
    none: target instanceof Element && /^(SELECT|OPTION|OPTGROUP)$/.test(target.tagName),
    deaf: () => { for (const [t, f] of own) target!.removeEventListener(t, f) },
  }
  holds.push(h)
  landing = heard = { h, e }
  back.delete(kind)
  hears()
}
const touched = (e: Event): void => { for (const h of holds) if (h.kind === 'pen' && h.on === e.target) h.touches = true }
/* the mousedown made of a mouse's or a pen's press just heard is that same press going down */
function mousedown(e: MouseEvent): void {
  if (landing && landing.h.kind !== 'touch' && holds.includes(landing.h) && bit(e.button) === landing.h.first) landing = { h: landing.h, e }
}
function moved(e: PointerEvent): void {
  if (e.pointerType === 'touch' || typeof e.buttons !== 'number') return
  const h = find(e)
  back.delete(kindOf(e))
  if (h) { heard = { h, e }; if (e.buttons || h.says) change(h, e.buttons) }
  else if (e.buttons) holds.push({ kind: kindOf(e), id: e.pointerId, down: null, on: null, first: 0, buttons: e.buttons, says: true, none: false, touches: false, carries: new Set(), deaf: () => {} })
  hears()
}
function lifted(ev: Event): void {
  const e = ev as PointerEvent, h = find(e)
  if (!h) return
  if (h.kind !== 'touch' && e.buttons) change(h, e.buttons)
  else if (h.on instanceof Node && !h.on.isConnected) unheard([h])
  else drop([h])
}
function cancelled(ev: Event): void {
  const e = ev as PointerEvent, h = find(e)
  if (!h) return
  /* (its touch events say when it is up. A pen that has none is up now) */
  if (h.touches && h.on instanceof Node && !h.on.isConnected) return
  /* (a press taken away is heard by whoever carries it, but for one who listens on a part of the page the pointer has left: the note, or the months, then
     stayed in the hand) */
  unheard([h])
}
/* heard on the element itself, for one that has left the page: the last finger on it is up */
function touchGone(ev: Event): void {
  const on = ev.currentTarget
  if (!(on instanceof Node) || on.isConnected || (ev as TouchEvent).targetTouches?.length) return
  unheard(holds.filter(h => h.kind !== 'mouse' && h.on === on))
}
/** another window has the keys, or the page is out of sight */
function away(): void {
  const all = [...holds, ...owed]
  owed = []; back.add('mouse').add('pen'); landing = heard = null
  drop(holds); hears()
  putBack(all, loose)
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('mousedown', mousedown, true)
  window.addEventListener('touchstart', touched, { capture: true, passive: true })
  window.addEventListener('pointerup', lifted, true)
  window.addEventListener('pointercancel', cancelled, true)
  /* (the window's own: a box losing the keys does not come up to here) */
  window.addEventListener('blur', away)
  window.addEventListener('pagehide', away)
  document.addEventListener('visibilitychange', () => { if (document.hidden) away() })
}

/** IS ANYTHING HELD DOWN NOW, older or newer than what asks? Never the very press whose going down is being heard: that one does the asking */
export const anyHeld = (): boolean => holds.some(h => !h.none && !(landing?.h === h && going(landing.e) && h.buttons === h.first))
/** the hold this event is of, or null */
export const holdOf = (e: Who): Hold | null => find(e) ?? null
/** the hold whose event is being heard, else the newest */
export const holdNow = (): Hold | null => (heard && going(heard.e) && holds.includes(heard.h) ? heard.h : holds.at(-1)) ?? null
/** `by` carries something, or waits to: `back` puts it back and saves nothing. `lifted`: it is in the hand already. Told once it is over, by what this gives back */
export function carried(by: Hold | null, back: () => void, lifted = false): () => void {
  const c: Carry = { putBack: back, lifted }, set = by?.carries ?? loose
  set.add(c)
  return () => { set.delete(c) }
}
/** a click of a press still on the list: its let-go was never reported. `is`: was it this press's going down? With nothing lifted it is a plain click, and his: what only waited
 *  for the hand to move is over, and the click presses as ever (a browser that reports no let-go lost every press on the Leave War's days) */
export function clickHeard(is: (down: PointerEvent) => boolean): void {
  const h = holds.find(x => x.down && is(x.down))
  if (h) change(h, h.kind === 'touch' ? 0 : h.buttons & ~1, ![...h.carries].some(c => c.lifted))
}
/** told of each press whose carry is put back, before it is: its click is to press nothing */
export const onPutBack = (fn: (down: PointerEvent) => void): void => { tellPresses = fn }
/** for the tests alone: module state outlives a page */
export function resetHolds(): void { drop(holds); owed = []; loose.clear(); landing = heard = null; back.clear(); hears() }
