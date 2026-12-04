import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/* A QUESTION HANGS FROM THE CONTROL PRESSED (owner D1626, 3 Nov 26 — "if u want to close, you position your hand to reach
   it"; which questions, D1627 and D1628, 4 Nov 26). The card is the input window's ✕ card (`.inped-xask`) made to hang
   from any control: below it where there is room, else above it, its small pointer at the control's middle, kept inside
   the window or sheet the control sits in. It is drawn inside that window or sheet (so a press on it is a press inside,
   and a sheet that closes on a press outside stays up); `portal` draws it in the control's own window or page instead, for
   a question whose control lies outside the window that asks (the input window's "Open the other input and lose them?" —
   the press landed on the page behind it, or on a card of the opened day — ui/lastpress.ts names it). Position: fixed,
   recomputed on every scroll and resize while it is up; a sheet that is itself moved by a transform is the card's frame of reference, so the offset is measured, never assumed. */

const GAP = 9         // from the control's edge to the card's, the pointer in between
const EDGE = 8         // the card never comes nearer the screen's edge than this
const FRAME = '.floatwin, .bidsheet, [role="dialog"], dialog'
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/* A PRESS OFF THE CARD IS ITS CANCEL, AND PRESSES NOTHING ELSE (his D3225, 5 Dec 26 — card 87's A: a question card closes
   on a click or tap anywhere off it, as a menu does; Cancel's effect — nothing deleted or saved, the choice that raised it
   still picked; every question card alike. The agent's reading, READING D3225, to put to him: a tap off the card that lands on
   another control closes the card only and presses nothing — before it, another chip on the posting sheet both closed
   the card and was pressed). Heard on the window, in the capture phase, ahead of every other listener on the page — the
   sheets' and windows' own "a press outside closes me" (document, capture), React's (the app's root) — so a press off
   the card reaches none of them: the window or sheet it stands in stays up. The rest of that one press — the finger's
   or the mouse's up, the mouse events a touch makes, the click — is swallowed too (`swallowRest`), so no control under
   it is pressed; a press ON the card is the card's, untouched. The keyboard is not a press off it: Tab and Enter on
   another control still work as they did. */
/* every question card: this file's, and the input window's own ✕ card */
const QUESTION_CARD = '.askcard, .inped-xask'
const REST = ['pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu'] as const
let restOff: (() => void) | null = null
function swallowRest(): void {
  restOff?.()
  let timer = 0
  /* the press is still held — its first finger or the mouse not yet let go (the code read's Astra 1, chat 256: a key
     pressed while it is held must not end the swallow, or its own click, let go later, presses what lies under it) */
  let held = true
  /* (a key was pressed during the swallow: a context menu that follows is the keyboard's — the Menu key, Shift+F10 —
     never this press's rest; the fixes' re-read, fresh Opus O1, chat 260) */
  let keyed = false
  const eat = (e: Event) => {
    /* (a click the keyboard made — Enter or Space, `detail` 0 — is never this press's rest: it passes; a press let go
       outside the window leaves no up and no click to end the swallow, and the next key must still work — the scenario
       design's Astra 6, chat 253. It ends the swallow only once the press is let go — the code read's Astra 1. A context
       menu the keyboard opened passes the same way — O1, chat 260) */
    if (e.type === 'click' && (e as MouseEvent).detail === 0) { if (!held) off(); return }
    if (e.type === 'contextmenu' && keyed) { keyed = false; if (!held) off(); return }
    e.stopPropagation()
    /* (a touch's end refused → the browser makes no mouse events and no click for it; a mouse's down → no focus moved, no
       text picked; a click → nothing pressed — the press ends with it. touchstart only stopped: refusing it would stop the
       page from scrolling) */
    if (e.cancelable && e.type !== 'touchstart' && e.type !== 'pointerup') e.preventDefault()
    if (e.type === 'click') off()
    /* (the first finger or the mouse let go: what is left of the press — its click — follows at once; a press that never
       clicks, a drag, must not leave the next press eaten. A second finger's lift is not this — the code read's Astra 2) */
    else if (e.type === 'pointerup' && (e as PointerEvent).isPrimary !== false) { held = false; if (!timer) timer = window.setTimeout(off, 400) }
  }
  /* (the next press is a new one: never eaten — but a second finger landing during this tap is not a new press: it is
     this press's, and eaten with it, so it starts no drag of a sheet or window under it (the code read's Astra 2, chat
     256), while the first finger's lift and click are still this press's (the scenario design's Astra 43, chat 253); a
     press the browser takes over for a scroll ends here too; and a key, once the press is let go, so a key never waits
     behind a press let go outside the window — while it is held a key passes and the swallow stays (the code read's
     Astra 1)) */
  const next = (e: Event) => {
    if ((e as PointerEvent).isPrimary === false) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); return }
    if (e.type === 'keydown' && held) { keyed = true; return }
    off()
  }
  /* (the press is over though its up never came — let go outside the window, or the window lost the mouse: the mouse back
     over the page with no button down, or the window losing focus, is its let-go, so a key is never held back for good —
     the fixes' re-read, fresh Opus O1, chat 260) */
  const lost = (e: Event) => {
    if (e.type === 'pointermove' && ((e as PointerEvent).isPrimary === false || (e as PointerEvent).buttons !== 0)) return
    held = false
  }
  const off = () => {
    if (restOff !== off) return
    restOff = null
    window.clearTimeout(timer)
    for (const t of REST) window.removeEventListener(t, eat, true)
    window.removeEventListener('pointerdown', next, true)
    window.removeEventListener('pointercancel', next, true)
    window.removeEventListener('keydown', next, true)
    window.removeEventListener('pointermove', lost, true)
    window.removeEventListener('blur', lost)
  }
  restOff = off
  for (const t of REST) window.addEventListener(t, eat, { capture: true, passive: t === 'touchstart' })
  window.addEventListener('pointerdown', next, true)
  window.addEventListener('pointercancel', next, true)
  window.addEventListener('keydown', next, true)
  window.addEventListener('pointermove', lost, { capture: true, passive: true })
  window.addEventListener('blur', lost)
}
/* ONE DOUBLE-CLICK IS ONE PRESS (the code read's fresh Opus F1, chat 256): a card raised by a click — Delete, a date picked
   on the calendar — and the second half of that same double-click or double tap, landing where the first did, was a press
   off the card and answered its Cancel: the card showed and went. A press within the double-click time (400 ms, DateBox's)
   of the let-go of THE PRESS THAT RAISED THE CARD, and within 24 px of where it went down, is its second half — swallowed,
   the card left up, as DateBox's tap patch does for the calendar ("the same tap made twice does nothing more").
   THE PRESS THAT RAISED IT (the fixes' re-read, chat 260 — GPT-6 Astra 1): the last primary pointer press, as the card
   comes up — gone down before it, let go no more than the double-click time before it (or not yet: a card raised at the
   press's down, its let-go read later), no key pressed after its let-go (a card raised by the keyboard — the opened day's
   Delete key — has no twin, whatever was clicked just before). Kept by reference, so a later click — on the card's own
   words, elsewhere — never stands in for it. Heard on the window from this file's load, ahead of any card's own listener. */
const DOUBLE_MS = 400, DOUBLE_PX = 24
/* (`n`: the order the events came in — "a key after its let-go" is read by order, never by the clock, which can read the
   same for two events) */
interface Press { x: number; y: number; end: number | null; n: number }
let lastPress: Press | null = null
let order = 0, lastKeyN = -1
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', e => { if (e.isPrimary !== false) lastPress = { x: e.clientX, y: e.clientY, end: null, n: ++order } }, true)
  /* (its let-go: the up, and the click after it where one comes) */
  const ended = (e: Event) => {
    if ((e as PointerEvent).isPrimary === false) return
    /* (a click the keyboard made — Enter or Space, `detail` 0 — is a key, not this press's let-go: a card it raises has
       no twin) */
    if (e.type === 'click' && (e as MouseEvent).detail === 0) { lastKeyN = ++order; return }
    if (lastPress) { lastPress.end = performance.now(); lastPress.n = ++order }
  }
  window.addEventListener('pointerup', ended, true)
  window.addEventListener('click', ended, true)
  window.addEventListener('keydown', () => { lastKeyN = ++order }, true)
}
/* the press that raised a card coming up now, or null (above) */
function raisingPress(armedAt: number): Press | null {
  const p = lastPress
  if (!p) return null
  if (p.end !== null && armedAt - p.end >= DOUBLE_MS) return null
  if (lastKeyN > p.n) return null
  return p
}

/** a press anywhere off `card` answers the card so (its Cancel), and presses nothing else — while `cancel` is given */
export function useOffCard(card: React.RefObject<HTMLElement | null>, cancel: (() => void) | null | undefined): void {
  const cancelRef = useRef(cancel)
  useLayoutEffect(() => { cancelRef.current = cancel })
  const on = !!cancel
  useEffect(() => {
    if (!on) return
    /* the press that raised this card (raisingPress, above), read at the first press off it, once: its double-click's
       second half is not a press off it */
    const raiser = raisingPress(performance.now())
    let twinChecked = false
    const down = (e: PointerEvent) => {
      const c = card.current
      const t = e.target as Node | null
      if (!c || !c.isConnected || (t && c.contains(t))) return
      /* (a second finger or button during one press is that press's) */
      if (e.isPrimary === false) return
      /* (a press on ANOTHER question card — two up at once, reached by the keys: the ✕ card up and the opened day's Delete
         key pressed — is that card's: this one goes as its Cancel, the press goes on to the button it landed on — the
         scenario design's Fable 36, chat 253; asked before the twin, so it is never taken for this card's double-click's
         second half — the fixes' re-read, GPT-6 Astra 2, chat 260) */
      if (t instanceof Element && t.closest(QUESTION_CARD)) { cancelRef.current?.(); return }
      if (!twinChecked) {
        twinChecked = true
        const now = performance.now()
        const twin = !!raiser && raiser.end !== null && now - raiser.end < DOUBLE_MS && Math.hypot(e.clientX - raiser.x, e.clientY - raiser.y) < DOUBLE_PX
        if (twin) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); swallowRest(); return }
      }
      e.stopPropagation()
      if (e.cancelable) e.preventDefault()
      swallowRest()
      cancelRef.current?.()
    }
    window.addEventListener('pointerdown', down, true)
    return () => window.removeEventListener('pointerdown', down, true)
  }, [on, card])
}

export interface AskCardProps {
  /** the control pressed — the card hangs from it */
  at: HTMLElement | null | undefined
  /** the card's safe answer — its Cancel (Keep, Stay in, Keep editing): a press anywhere off the card answers so (D3225) */
  onCancel: () => void
  /** the control lies outside the asking window: draw the card in the control's own window or page, over the rest */
  portal?: boolean
  testid: string
  label: string
  question: ReactNode
  /** a second line under the question, in the card's lighter grey */
  sub?: ReactNode
  /** the answers, right-aligned: the safe one last, filled, holding the keyboard */
  children: ReactNode
  onKeyDown?: (e: React.KeyboardEvent) => void
  /** Escape anywhere on the page answers the card so (its safe answer), wherever the keyboard is — for a card in a sheet
   *  that leaves Escape to it (the Leave War's Sheet does while a card stands in it) */
  onEscape?: () => void
}

export function AskCard({ at, onCancel, portal, testid, label, question, sub, children, onKeyDown, onEscape }: AskCardProps) {
  const escRef = useRef(onEscape)
  useLayoutEffect(() => { escRef.current = onEscape })
  useEffect(() => {
    if (!onEscape) return
    const k = (e: KeyboardEvent) => { if (e.key !== 'Escape' || e.defaultPrevented) return; e.preventDefault(); escRef.current?.() }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [!onEscape])  // eslint-disable-line react-hooks/exhaustive-deps -- armed once while a handler is given; the latest is read through escRef
  const card = useRef<HTMLDivElement>(null)
  useOffCard(card, onCancel)
  const [pos, setPos] = useState<{ left: number; top: number; px: number; side: 'below' | 'above' } | null>(null)
  /* THE CARD ANSWERS A TAP ITSELF (the walk's P-F2, chat 246 — WebKit, his iPhone's engine): a finger on the card's words
     lands on something that answers no tap, and WebKit then moves the tap to the nearest thing near the finger that does
     — on the posting sheet the SANS chip the card hangs over, which saved SANS. An element with its own tap handler is
     one WebKit counts as answering, so the tap stays on the card and does nothing. React's own handlers sit on the
     app's root, not here, so this one is put on the element itself; it does nothing. */
  useLayoutEffect(() => {
    const el = card.current
    if (!el) return
    el.onclick = () => {}
    return () => { el.onclick = null }
  }, [])

  useLayoutEffect(() => {
    const n = card.current
    if (!n) return
    const place = () => {
      const c = card.current
      if (!c) return
      const vw = window.innerWidth, vh = window.innerHeight
      /* no control on the page (gone, or never known): the card stands at the top of its own window, as a plain question */
      const ctl = at && at.isConnected ? at : null
      const r = ctl ? ctl.getBoundingClientRect() : null
      /* the frame it keeps inside: the control's own window or sheet, where that is wide enough for the card */
      const fw = ctl ? ctl.closest(FRAME) as HTMLElement | null : null
      const fr = fw ? fw.getBoundingClientRect() : null
      const lo = fr && fr.width >= 316 ? Math.max(EDGE, fr.left + 4) : EDGE
      const hi = fr && fr.width >= 316 ? Math.min(vw - EDGE, fr.right - 4) : vw - EDGE
      const W = c.offsetWidth, H = c.offsetHeight
      let left: number, top: number, side: 'below' | 'above' = 'below'
      if (r) {
        const mid = (r.left + r.right) / 2
        const fmid = fr ? (fr.left + fr.right) / 2 : vw / 2
        left = mid > fmid ? r.right - W : r.left
        left = Math.min(Math.max(left, lo), Math.max(lo, hi - W))
        if (r.bottom + GAP + H <= vh - EDGE || r.top - GAP - H < EDGE) top = r.bottom + GAP
        else { top = r.top - GAP - H; side = 'above' }
      } else {
        const own = c.parentElement?.closest(FRAME) as HTMLElement | null
        const orr = own ? own.getBoundingClientRect() : { left: 0, top: 0, right: vw }
        left = Math.min(Math.max(orr.right - W - 8, EDGE), vw - W - EDGE); top = orr.top + 48
      }
      const px = r ? Math.min(Math.max((r.left + r.right) / 2 - left, 14), W - 14) : W - 22
      /* a sheet moved by a transform is the fixed card's frame of reference: where the card stands now, less the left and
         top it was given, is where (0, 0) lands — subtracted */
      const o = c.getBoundingClientRect()
      const ox = o.left - (parseFloat(c.style.left) || 0), oy = o.top - (parseFloat(c.style.top) || 0)
      const next = { left: Math.round(left - ox), top: Math.round(top - oy), px: Math.round(px), side }
      setPos(p => p && p.left === next.left && p.top === next.top && p.px === next.px && p.side === next.side ? p : next)
    }
    place()
    window.addEventListener('resize', place)
    document.addEventListener('scroll', place, true)
    return () => { window.removeEventListener('resize', place); document.removeEventListener('scroll', place, true) }
  }, [at])

  /* the keyboard goes back to the control the question hung from, once it is answered (the design guide §3) — only when
     the keyboard was in the card, and nothing else has taken it since */
  const hadFocus = useRef(false)
  /* what held the keyboard as the question came up (read while rendering, before the card's safe answer takes it) */
  const [before] = useState<Element | null>(() => (typeof document !== 'undefined' ? document.activeElement : null))
  useLayoutEffect(() => () => {
    if (!hadFocus.current || !at || !at.isConnected) return
    const n = card.current
    const a = document.activeElement
    /* what held the keyboard when it was asked, where that is the control or inside it (the card's own open control, after
       the Delete key); else the control itself, or the first thing in it that takes the keyboard */
    const was = before instanceof HTMLElement && before.isConnected && (before === at || at.contains(before)) ? before : null
    const back = was || (at.matches(FOCUSABLE) ? at : at.querySelector<HTMLElement>(FOCUSABLE))
    if (back && (!a || a === document.body || (n && n.contains(a)))) back.focus({ preventScroll: true })
  }, [at, before])

  const node = (
    /* eslint-disable-next-line react-doctor/prefer-html-dialog -- a question hanging from a control inside a window or sheet: it leaves the page behind working (D641) and moves with its control; a <dialog> would open in the top layer, cut from the control it points at */
    <div ref={card} role="alertdialog" aria-label={label} className={`askcard ${pos ? 'ac-' + pos.side : 'ac-measure'}${portal ? ' ac-over' : ''}`} data-testid={testid}
      onKeyDown={onKeyDown} onFocus={() => { hadFocus.current = true }}
      style={pos ? { left: pos.left, top: pos.top, ['--ac-px' as any]: pos.px + 'px' } : undefined}>
      <span className="askcard-q">{question}</span>
      {sub && <span className="askcard-sub">{sub}</span>}
      <span className="askcard-btns">{children}</span>
    </div>
  )
  /* drawn into the window, or else the page, the control sits in — never loose on the document — so a press on it is a
     press there, and the window keeps its place in front (on a phone the opened day stands over the asking window) */
  const into = portal ? ((at && (at.closest(FRAME) || at.closest('[id^="page-"]'))) as HTMLElement | null) || document.body : null
  return into ? createPortal(node, into) : node
}
