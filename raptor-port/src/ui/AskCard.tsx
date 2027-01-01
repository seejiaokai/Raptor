import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { madeAt } from './madeat'
import { ate, forgetLastPress, noClick, pressNow, pressOf, pressesSince, refuse, resetPresses, type Press, pressesOwed } from './presses'
import { onAnswered, useStands } from './sheetfocus'
import { WINDOWS, footUnder } from './layers'

/* A QUESTION HANGS FROM THE CONTROL PRESSED (owner D1626, 3 Nov 26 — "if u want to close, you position your hand to reach
   it"; which questions, D1627 and D1628, 4 Nov 26). ONE STYLE FOR EVERY CARD (his D4346, 22 Dec 26: "dark card with big buttons";
   27-ask-card.css .ac-panel), the input window's own ✕ card (`.inped-xask`) among them. The card hangs
   from any control: below it where there is room, else above it, its small pointer at the control's middle, kept inside
   the window or sheet the control sits in. It is drawn inside that window or sheet (so a press on it is a press inside,
   and a sheet that closes on a press outside stays up); `portal` draws it in the control's own window or page instead, for
   a question whose control lies outside the window that asks (the input window's "Open the other input and lose them?" —
   the press landed on the page behind it, or on a card of the opened day — ui/lastpress.ts names it). Position: fixed,
   recomputed on every scroll and resize while it is up; a sheet that is itself moved by a transform is the card's frame of reference, so the offset is measured, never assumed. */

const GAP = 9         // from the control's edge to the card's, the pointer in between
const EDGE = 8         // the card never comes nearer the screen's edge than this
const SIDE = 4         // nor its own window's than this
const NARROWEST = 304  // the card on the narrowest phone there is, 320 less EDGE each side: three answers fit it. Never narrowed further
const FRAME = '.floatwin, .bidsheet, [role="dialog"], dialog'
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/* A PRESS OFF THE CARD IS ITS CANCEL, AND PRESSES NOTHING ELSE (his D3225, 5 Dec 26 — card 87's A: a question card closes
   on a click or tap anywhere off it, as a menu does; Cancel's effect — nothing deleted or saved, the choice that raised it
   still picked; every question card alike. And, ruled D3286 (4 Dec 26 — question R1's A, "the tap only closes the card"):
   a tap off the card that lands on another control closes the card only and presses nothing, a second tap an ordinary
   one — before it, another chip on the posting sheet both closed the card and was pressed). Heard on the window, in the capture phase, ahead of every other listener on the page — the
   sheets' and windows' own "a press outside closes me" (document, capture), React's (the app's root) — so a press off
   the card reaches none of them: the window or sheet it stands in stays up. A press ON the card is the card's, untouched, but for the press
   that raised it made again (ONE DOUBLE-CLICK IS ONE PRESS, below).

   THE REST OF THAT ONE PRESS IS EATEN — `swallowRest`, RESHAPED (chat 266; the plan and why:
   docs/superpowers/plans/2026-12-05-msq-s2-u6d-pressoff-reshape.md — three rounds of reads had each found new faults in
   the fixes to this one mechanism, every one of them where a key, or another pointer, was let change it). Three rules,
   each standing alone:
   1. ONLY WHAT A POINTER MADE IS EATEN. What the keyboard made passes, and changes nothing: a click with no press count
      (Enter, Space — `detail` 0), and the ONE context menu that follows the keyboard's own menu key going down (the
      Menu key, Shift+F10) and is not the right button's — that key's coming up never allows a second (the plan's
      read, GPT-6 Astra 3). No key ever ends the swallow, holds it or opens it.
   2. IT IS ONE POINTER'S. Only that pointer's own let-go (its id) starts the end — 400 ms for what is left of the
      press, then it is over — and only its own cancel (the browser took the press for a scroll) ends it at once.
      Another pointer's move, let-go or click is nothing to it, and NO CLICK ENDS IT: a click is eaten and ends nothing
      (the plan's read — a mouse held since before the press and let go first, GPT-6 Astra 1; a left click inside a
      held right press, fresh Opus O-R2).
   3. THE NEXT PRESS IS ALWAYS AN ORDINARY ONE. Any press begun after it — any pointer — ends the swallow and is never
      eaten, so nothing here can outlive the press after it; only another finger of the same touch (not a press of its
      own, by the browser's own count) is eaten with this one, so it starts no drag of a sheet under it.
   NOT COVERED, ON PURPOSE: two pointing devices pressed at once (a finger held off the card, then a mouse press) — the
   second is the next press, rule 3; of the first only its lift and its click are still refused, by its number
   (ui/presses.ts); the other choice, eating the second device's presses while the first is held, could leave a device dead
   after one lost let-go. */
/* what a control beside the question that stays could act on (useOffCard's shield); and the bars a second finger still moves a window by (his D3288): never a button on one, nor the bar of a window
   that stands by itself (FloatWindow.tsx `bystander`, the Timing bar: a press takes the keys into it, and Escape then folded it instead of answering) */
const ACTS = ['mousedown', 'click', 'auxclick', 'dblclick', 'contextmenu', 'dragstart', 'drop'] as const
const MOVES = '.win-bar, .bidsheet-hd'
const movesBy = (t: Element): boolean => !!t.closest(MOVES) && !t.closest(CONTROL) && !t.closest('[data-bystander]')
const LETS_GO = ['pointerup', 'pointercancel'] as const
/* every question card: this file's, and the input window's own ✕ card */
const QUESTION_CARD = '.askcard, .inped-xask'
/* a question that BLOCKS, standing in front of the form and of every card: the OIL question, the upchit summary, the
   medical clash, the document ask (the input window's `sheets`, and the same four wherever else the app opens them —
   his D3292, 4 Dec 26: a press on one of these in front of ANY question card is that question's, one press, never two) */
const BLOCKING_QUESTION = '.upconf-pop'
/* what a press makes after its down */
const REST = ['pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'auxclick', 'dblclick', 'contextmenu'] as const
const TAIL_MS = 400
let restOff: (() => void) | null = null
/* eat the rest of the press that has just begun with `first`: WHATEVER is heard until it ends, another press's late click among it. A tap made elsewhere just
   before, on a stalled page or by another pointer, may so be lost and he has to make it again (his D4812, 3A, 30 Dec 26). An exception that let such a click by was
   built for the Filter and taken out: whose a click is cannot always be told (a pen keeps one number, a greyed control sends none), and by it a press that
   only shuts the Filter suspended a man. Do not build it again */
function swallowRest(first: PointerEvent): void {
  const id = first.pointerId, p = pressOf(first)
  restOff?.()
  /* (refused by its own number from here on, however long after the end below its click comes: it pressed what it was only to uncover (D3286). A
     finger's touch end is refused below, so the browser makes no click of it: the next press's is never put down to it) */
  if (p) ate(p)
  let timer = 0
  /* the last thing heard was the keyboard's own menu key (rule 1) */
  let menuKey = false
  const eat = (e: Event) => {
    const m = e as MouseEvent
    if ((e.type === 'click' || e.type === 'auxclick') && m.detail === 0) return
    if (e.type === 'contextmenu' && menuKey && m.button !== 2) { menuKey = false; return }
    menuKey = false
    e.stopPropagation()
    /* (a touch's end refused → the browser makes no mouse events and no click for it; a mouse's down → no focus moved, no
       text picked; a click → nothing pressed. touchstart only stopped: refusing it would stop the page from scrolling) */
    if (e.cancelable && e.type !== 'touchstart' && e.type !== 'pointerup') e.preventDefault()
    if (e.type === 'pointerup' && (e as PointerEvent).pointerId === id && !timer) timer = window.setTimeout(end, TAIL_MS)
  }
  const down = (e: PointerEvent) => {
    if (e.isPrimary === false) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); return }
    off()
  }
  const cancel = (e: PointerEvent) => { if (e.pointerId === id) off() }
  /* (a mouse's click comes with its lift, or never: one heard from here on is not this press's) */
  const end = () => { if (p) noClick(p); off() }
  /* (the key's first DOWN only — never its coming up: its menu comes at the down or after the up, by the browser, and is
     the one this allows. A key's REPEAT while held changes nothing: it neither allows a second menu nor takes away the
     first, still to come — the built code's read, fresh Opus F1 / GPT-6 Astra A1) */
  const key = (e: KeyboardEvent) => { if (!e.repeat) menuKey = e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey) }
  const off = () => {
    if (restOff !== off) return
    restOff = null
    window.clearTimeout(timer)
    for (const t of REST) window.removeEventListener(t, eat, true)
    window.removeEventListener('pointerdown', down, true)
    window.removeEventListener('pointercancel', cancel, true)
    window.removeEventListener('keydown', key, true)
  }
  restOff = off
  for (const t of REST) window.addEventListener(t, eat, { capture: true, passive: t === 'touchstart' })
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('pointercancel', cancel, true)
  window.addEventListener('keydown', key, true)
}
/** A PRESS THAT ONLY CLOSES SOMETHING, heard on the window as it lands: it presses nothing, whatever it landed on and wherever a phone hands its tap.
 *  Off a question card (`useOffCard`), and beside the open Filter of Admin → Users (his D4812: ui/UsersFilter.tsx) */
// eslint-disable-next-line react-doctor/only-export-components -- the one way a press is eaten whole, beside the rest of it (swallowRest)
export function eatPress(e: PointerEvent): void {
  e.stopPropagation()
  if (e.cancelable) e.preventDefault()
  swallowRest(e)
}
/** does `t` stand on a question in front of `under`: another question card, or a question that blocks and does not hold `under` itself? A press there is
 *  that question's, one press and never two (D3287, D3292) */
// eslint-disable-next-line react-doctor/only-export-components -- which press is a question's, beside the questions' own two names (QUESTION_CARD, BLOCKING_QUESTION)
export function onQuestionInFront(t: Element, under: Element | null): boolean {
  const q = t.closest(BLOCKING_QUESTION)
  return !!t.closest(QUESTION_CARD) || (!!q && !q.contains(under))
}

/* ONE DOUBLE-CLICK IS ONE PRESS (the code read's fresh Opus F1, chat 256): a card raised by a click — Delete, a date picked
   on the calendar — and the second half of that same double-click or double tap, landing where the first did, was a press
   off the card and answered its Cancel: the card showed and went. A press within the double-click time (400 ms, DateBox's)
   of the let-go of THE PRESS THAT RAISED THE CARD, and within 24 px of where it went down, is its second half — swallowed,
   the card left up, as DateBox's tap patch does for the calendar ("the same tap made twice does nothing more").
   THE PRESS THAT RAISED IT, RESHAPED (chat 266): the press DURING WHOSE OWN EVENTS the card came up — its down, its
   let-go or its click still being heard as the card is drawn (ui/presses.ts pressNow: to the end of that turn of the
   page's work, and ended at once by a key) — never merely a recent press. So a card raised by the keyboard, by a
   timer or by a save's answer has none, whatever was clicked just before (GPT-6 Astra 3). Kept by reference, so a later
   click never stands in for it. Every press is the app's one record's (ui/presses.ts: each with its number, its let-go stamped ONCE, by its own
   pointer's up alone — the reads of chats 266 to 272, pinned by askcard-twofix-{astra,opus}.test.tsx and askcard-letgo-once.test.tsx). Its second
   half is a press by the same kind of pointer and the same button (`kind`, `button` — the plan's read, GPT-6 Astra 2: a
   right or middle press, or a finger after a mouse, on the same spot is a press off the card like any other).
   ON THE CARD TOO (the second blind reads of 28 Dec 26; D4347, D287 (3): the warning is answered by a press of its own). On a short screen the
   card stands over the button that raised it, its own Delete where that button's was, and the second tap deleted. So the raising press made
   again on the card answers nothing, nor does each one made again after it at once: within 24 px of the press before it and half a second
   (ANSWER_TWIN_MS, his figure for a second press at one place: D4272, D4416) of its let-go, or of the card's drawing if that came later. Any
   other press ends it: 25 px away, or half a second on, the card answers at once as it always did. */
const DOUBLE_MS = 400, DOUBLE_PX = 24
/* (a key: whatever comes up now goes by no press) */
if (typeof window !== 'undefined') window.addEventListener('keydown', forgetLastPress, true)

/* THE SECOND TAP OF A DOUBLE TAP ON AN ANSWER PRESSES NOTHING (G1-fix2 item 13 — the full check's C-G08, reproduced by the
   host 2 of 2 on his iPhone; his design lesson 51: the second tap of a double tap presses nothing on what arrives). An
   answer takes the card away, and what arrives under the finger — after Discard the squadron picked, the ☰ menu still open
   with its "Quals" link where Discard stood — took the second tap of the same double tap. So once an answer is pressed by
   a pointer, the next press is eaten whole (`swallowRest`) when it comes within ANSWER_TWIN_MS of that press's let-go,
   within DOUBLE_PX of where it went down, by the same kind of pointer and button — the twin rule above, for the card's
   answers. Any other press ends it and goes through, one made after that time too: the time is asked of the press, never kept by a
   timer, which would run out while the page is busy. A key's answer has no twin.
   `stood`: SOMETHING CAME UNDER THE FINGER IN PLACE OF WHAT HE PRESSED (a Leave War window in another's place, the next entry of the day's
   list: leavewar/ui/gridguard.ts eatSecondTap). Then the time runs from when he can see it: the page had spent the press's own half second
   drawing it, and "Delete" pressed twice in the day's list placed a leave (the walk of 25 Dec 26). And only what came is spared the press: it
   answers whether the thing pressed next stood there all along. There a third press in that time is eaten as the second is: "Refuse" tapped
   three times placed leave (a blind read, 25 Dec 26). After a card's answer a third is his own */
const ANSWER_TWIN_MS = 500
let answerOff: (() => void) | null = null
/* the control an event is on */
const CONTROL = 'button, a, input, select, textarea, label, [role="button"]'
const controlOf = (n: unknown): Element | null => (n instanceof Element ? n.closest(CONTROL) ?? n : null)
// eslint-disable-next-line react-doctor/only-export-components -- the question cards' one second-tap rule, beside the rest of a press they eat (swallowRest); the Leave War's windows and the app's Escape list ask it too
export function eatAnswerTwin(stood?: (e: MouseEvent) => boolean): void {
  /* (asked again for the same answer, or after its press is over: nothing changes) */
  const p = pressNow()
  if (!p || p.up === null) return
  answerOff?.()
  /* THE SECOND TAP MAY ALREADY BE DOWN (29 Dec 26; ui/presses.ts): on a busy page it is heard before the click that answered, so there is no press to
     come for the listener below. It is refused by its number, but on the control it went down on: where that stands under it yet it is pressed as ever
     (Undo pressed twice); where it does not, what he pressed has gone from under his finger. After a card's answer a third is his own, as ever; where
     something came in its place (`stood`) a third is eaten too */
  const down2 = pressesSince(p).filter(q => q.primary)
  for (const q of stood ? down2 : down2.slice(0, 1)) refuse(q, e => controlOf(e.target) === controlOf(q.path[0]) || !!stood?.(e))
  if (down2.length && !stood) return
  const last = down2.at(-1) ?? p
  let until = p.up + ANSWER_TWIN_MS
  if (stood) {
    const seen = () => { until = performance.now() + ANSWER_TWIN_MS }
    seen(); requestAnimationFrame(seen)
  }
  const down = (e: PointerEvent) => {
    if (e.isPrimary === false || (e.pointerType || 'mouse') !== last.kind || e.button !== last.button || stood?.(e)
      || madeAt(e) > until || Math.hypot(e.clientX - last.x, e.clientY - last.y) >= DOUBLE_PX) return off()
    if (!stood) off()
    /* (immediate: a card the answer brought up — the Tracker's question after Discard — never takes it as a press off it) */
    e.stopImmediatePropagation()
    if (e.cancelable) e.preventDefault()
    swallowRest(e)
  }
  /* (a key pressed meanwhile is something else he did — Escape raising a card again at the same place — so the next press
     is an ordinary one: a key ends it, as a key ends the raising press's twin above) */
  const key = () => off()
  const off = () => {
    if (answerOff !== off) return
    answerOff = null
    window.removeEventListener('pointerdown', down, true)
    window.removeEventListener('keydown', key, true)
  }
  answerOff = off
  window.addEventListener('pointerdown', down, true)
  window.addEventListener('keydown', key, true)
}
/* EVERY QUESTION'S ANSWER, NOT "DISCARD"'S ALONE (walks W2 and W3, 23 Dec 26: "Keep editing" twice switched on what stood under it, "Back" twice
   changed the day behind): the app's one list says when a thing that took the page away was closed by a press in it, a card, a question
   sheet, a window with a shade */
onAnswered(() => eatAnswerTwin())
/** for the tests alone: the eater above and the rest of a press being eaten (`swallowRest`) ended now, whatever is left of
 *  their time — module state that outlives a page, so it is ended after every test (testing/press-eaters.ts): a test ending
 *  on an answer, or on a press off a card, must never eat the next test's first press (G1-fix3 item 5 — the third reads'
 *  Opus F3) */
// eslint-disable-next-line react-doctor/only-export-components -- the eater's own off switch, beside the eater whose state it ends (answerOff lives only here)
export function resetAnswerTwin(): void {
  answerOff?.()
  restOff?.()
  /* …and every press: in the app one raises nothing once its turn of the page's work is over, and every click has a press of its own; one test
     follows another inside that turn, and some click with no press before it */
  resetPresses()
}

/* NOTHING MOVES BEHIND A QUESTION BEFORE HIS ANSWER (G1-fix2 item 14 — the full check's C-G07(i) on a desktop and a phone,
   and W-E on the Tracker's Crew box; his D3349: Keep editing leaves him where he was, the form as it stood). The browser
   keeps its own text undo for the page: with "Discard what you typed?" standing, Ctrl+Z emptied the boxes behind it, the
   card still up, and Ctrl+Y or Ctrl+Shift+Z put back what had been undone. While a question card stands those keys do
   nothing — Ctrl or Cmd with Z, Y, or Shift and Z — heard on the window first, so neither the browser nor any of the app's
   own key handlers acts on them; and an undo or redo the browser starts another way (its Edit menu, an iPhone's shake) is
   meant to be refused as it begins, through its `beforeinput` — UNSEEN ON HIS iPHONE: whether Safari lets a shake's undo be
   refused so has not been seen (the third reads' Fable note, item 14); a walk settles it — shake his iPhone with a card
   standing over typed boxes. Every other key, the card's own buttons and Escape, Enter and Tab among them, is as before. (Armed as the
   card is drawn, before any key can land.)
   EVERY QUESTION CARD, NOT ONE (G1-fix3 item 6 — the third reads' Opus L1, reproduced with real keys: behind the Input
   window's own "Close it and lose them?" Ctrl+Z put the Remarks back to what they were, the question still up). So the
   block lives here: every AskCard holds it while it is drawn ("Discard what you typed?" among them), and a question drawn
   without AskCard — the Input window's own (InputWindow.tsx) — calls it while its card stands. `on` — the card stands */
// eslint-disable-next-line react-doctor/only-export-components -- the question cards' one key rule, beside the card that holds it; the Input window's own card, drawn without AskCard, calls it too
export function useNoTextUndoBehind(on: boolean): void {
  useLayoutEffect(() => {
    if (!on) return
    const keys = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      const k = e.key.toLowerCase()
      if (k !== 'z' && k !== 'y') return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    const edits = (e: InputEvent) => { if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') e.preventDefault() }
    window.addEventListener('keydown', keys, true)
    window.addEventListener('beforeinput', edits, true)
    return () => {
      window.removeEventListener('keydown', keys, true)
      window.removeEventListener('beforeinput', edits, true)
    }
  }, [on])
}

/** a press anywhere off `card` answers the card so (its Cancel), and presses nothing else — while `cancel` is given. And the press that
 *  raised the card, made again at once, answers nothing, on it or off it. `stays`: A PRESS BESIDE IT DOES NOTHING, the card stands until one of its own
 *  answers or Escape ("Discard what you typed?" alone: his D4942, 1 Jan 27, a guard rail, D2404). Its Keep editing brings his form back into sight, so a press
 *  beside it that answered moved the page, and the next of a quick two or three suspended, archived or deleted a man. Three cures asked of that next press how
 *  near it was, what had stood there, how long he had waited, and each left a road. Nothing is asked now, for nothing moves. Do not build a look at whether the
 *  card can be seen either: what opens last is drawn in front (ui/layers.ts), and any small thing over an answer would close it and move the page again */
export function useOffCard(card: React.RefObject<HTMLElement | null>, cancel: (() => void) | null | undefined, stays = false): void {
  const cancelRef = useRef(cancel)
  useLayoutEffect(() => { cancelRef.current = cancel })
  const on = !!cancel
  /* (armed as the card is drawn, in the same turn — so the press that raised it is read while it is still being heard,
     and no press can land between the card showing and this hearing it) */
  useLayoutEffect(() => {
    if (!on) return
    /* the press that raised this card (above), or none: its double-click's second half is not a press off it */
    const raiser = pressNow()
    /* when the card was drawn: a press made before he could see it is never aimed at it */
    const drawn = performance.now()
    /* the raising press, then each press that made it again at once. Any other press ends it */
    let rep: Press | null = raiser
    let twinChecked = false
    /* …AND THE SECOND TAP ALREADY DOWN AS THE CARD CAME UP (29 Dec 26; ui/presses.ts): on a busy page it is heard before the click that raised the
       card, so no press goes down for this to hear, and its click answered the card come under the finger. He made it before there was a card to
       see: it is refused by its number, wherever it falls and whatever is pressed meanwhile, but on another question standing there (below), and
       it is the raising press made again, so one more at once answers nothing either */
    const early = raiser ? pressesSince(raiser) : []
    const inFront = (e: Event) => {
      const c = card.current, t = e.target
      return t instanceof Element && !c?.contains(t) && onQuestionInFront(t, c)
    }
    for (const q of early) refuse(q, inFront)
    /* …and the question that stays (D4942): so is a press let go before it whose click is still to come, a key having raised it on a busy page: that click may fall on
       an answer. One still held there is none: the question does not come up then (D4980, ui/discard.ts) */
    if (stays) for (const q of pressesOwed()) if (q !== raiser && q.up !== null) refuse(q, inFront)
    if (early.length) { rep = early.at(-1)!; twinChecked = true }
    const again = (p: Press | null, e: PointerEvent, from: number, ms: number): boolean =>
      !!p && p.up !== null && (e.pointerType || 'mouse') === p.kind && e.button === p.button
      && madeAt(e) - from < ms && Math.hypot(e.clientX - p.x, e.clientY - p.y) < DOUBLE_PX
    const down = (e: PointerEvent) => {
      const c = card.current
      const t = e.target as Node | null
      /* (a second finger or button during one press is that press's) */
      if (!c || !c.isConnected) return
      if (e.isPrimary === false) {
        /* (the question that stays: a drag is made of a finger's own events, no click among them, and a second finger dragged a person out of a note and saved it.
           It is left the bars that move a window, his D3288; a pinch and a scroll are the touch's own events, never refused here) */
        if (stays && t instanceof Element && !c.contains(t) && !movesBy(t) && !onQuestionInFront(t, c)) {
          e.stopPropagation(); if (e.cancelable) e.preventDefault()
          const p = pressOf(e); if (p) ate(p)
        }
        return
      }
      const p = rep
      rep = null
      if (t && c.contains(t)) {
        if (!again(p, e, Math.max(p?.up ?? 0, drawn), ANSWER_TWIN_MS)) return
        rep = pressOf(e)
        eatPress(e)
        return
      }
      /* (a press on ANOTHER question card — two up at once, reached by the keys: the ✕ card up and the opened day's Delete
         key pressed — is that card's: this one goes as its Cancel, the press goes on to the button it landed on — the
         scenario design's Fable 36, chat 253; asked before the twin, so it is never taken for this card's double-click's
         second half — the fixes' re-read, GPT-6 Astra 2, chat 260)
         (…and a press on a BLOCKING QUESTION standing in front of this card is that question's, the same way: this card
         goes as its Cancel and the press goes on to the answer it landed on — his D3287, "the first click on the OIL
         question that Add opens picks its answer". The input window sets its OWN cards down as such a question opens;
         a card of another window — the opened day's "Delete this input?", raised by the Delete key, the keys then moved
         to the window's Add — it cannot reach, and that card ate the first press on "Yes" (the read's GPT-6 Astra F1 /
         fresh Opus F1, chat 275). Never a question this card stands INSIDE: a press there, off the card, is still a
         press off it) */
      if (t instanceof Element && onQuestionInFront(t, c)) { cancelRef.current?.(); return }
      eatPress(e)
      if (!twinChecked) {
        twinChecked = true
        if (again(raiser, e, raiser?.up ?? 0, DOUBLE_MS)) { rep = pressOf(e); return }
      }
      if (!stays) cancelRef.current?.()
    }
    /* THE QUESTION THAT STAYS REFUSES BY WHERE A THING LANDS, NOT BY THE PRESS IT CAME OF (a code read and a fresh design, 1 Jan 27:
       docs/superpowers/plans/2027-01-01-question-stays-shield-design.md). A browser sends no second down while another mouse button is held, and a click comes of a
       press begun before the question too: "Suspend" was pressed beside it with nothing going down that `down` could eat. So what a control acts on is refused
       outside the card, whatever it came of; a question in front keeps its own, and what the keys or the app itself press has no press count. Never a lift, a
       move or a touch: a drag would hang in the air, a scroll or a pinch stop */
    const shield = (e: Event) => {
      const c = card.current, t = e.target
      if (!c?.isConnected || (t instanceof Node && c.contains(t)) || inFront(e) || (e.type === 'click' && (e as MouseEvent).detail === 0)) return
      e.stopPropagation(); if (e.cancelable) e.preventDefault()
    }
    window.addEventListener('pointerdown', down, true)
    if (stays) for (const type of ACTS) window.addEventListener(type, shield, true)
    return () => { window.removeEventListener('pointerdown', down, true); for (const type of ACTS) window.removeEventListener(type, shield, true) }
  }, [on, card, stays])
}

export interface AskCardProps {
  /** the control pressed — the card hangs from it */
  at: HTMLElement | null | undefined
  /** the card's safe answer — its Cancel (Keep, Stay in, Keep editing): a press anywhere off the card answers so (D3225), but where it `stays` */
  onCancel: () => void
  /** the control lies outside the asking window: draw the card in the control's own window or page, over the rest */
  portal?: boolean
  /** a press beside it does nothing at all: "Discard what you typed?" alone (his D4942; useOffCard) */
  stays?: boolean
  testid: string
  label: string
  question: ReactNode
  /** a second line under the question, in the card's lighter grey */
  sub?: ReactNode
  /** what the press will cost, amber under `sub`: the very words of the sheet it stands over (his D4723: whichever
   *  amber line the sheet shows) */
  warn?: string
  /** the answers, filling the row (two alike, three by the length of their words — his D4346): the safe one last, filled
   *  (`abtn primary`), given the keyboard by useQuestion: no `autoFocus` */
  children: ReactNode
}

/** WHAT EVERY QUESTION CARD IS, in one place: `cancel`, its safe answer, is a press off it and is Escape; it stands in the app's one
 *  list (ui/sheetfocus.ts), so it answers in its turn, is drawn in front and keeps Tab on its own answers (the design guide's keyboard
 *  rules; round 15, rows 4 and 10); and the text-undo keys are held behind it. The input window's own card, drawn without AskCard, had
 *  each of these by hand and was missing Tab. `on`: the card stands.
 *  ITS SAFE ANSWER TAKES THE KEYS, AND NOTHING SCROLLS FOR IT (the walk of 25 Dec 26): the filled button, given them here and never by its own
 *  `autoFocus`. A card is first drawn at the head of what it hangs in, to be measured. In a Leave War window, which is itself the box that
 *  scrolls, the browser then brought that head into sight as the button took the keys: a long one-day window jumped to its top as the
 *  question appeared, before he had answered. */
// eslint-disable-next-line react-doctor/only-export-components -- the question cards' one body, beside the card it was made for; the Input window's own card calls it too
export function useQuestion(card: React.RefObject<HTMLElement | null>, cancel: () => void, on = true, stays = false): void {
  useOffCard(card, on ? cancel : null, stays)
  useLayoutEffect(() => { if (on) card.current?.querySelector<HTMLElement>('.abtn.primary')?.focus({ preventScroll: true }) }, [on, card])
  /* A MOUSE PRESSED ON ITS WORDS OR ITS BARE SURFACE LEAVES THE KEYS ON ITS ANSWERS: the browser gave them to the window or the page
     behind, so Enter answered nothing and End moved no names (AskCard, below). A finger scrolling the names makes no such press, and one on
     an answer is the answer's. (An Enter held down on what raised it answers nothing: ui/escape.ts, for the whole app.) */
  useLayoutEffect(() => {
    const el = on ? card.current : null
    if (!el) return
    const keep = (e: MouseEvent) => { if (!(e.target as Element).closest('button')) e.preventDefault() }
    el.addEventListener('mousedown', keep)
    return () => el.removeEventListener('mousedown', keep)
  }, [on, card])
  useNoTextUndoBehind(on)
  useStands(card, on, cancel, { holds: 'each' })
}

/* where a key takes the words that scroll, and the side of it the browser may round to. BY WHAT SHOWS NOW, NEVER BY COUNT FROM A LINE: the place is
   read afresh at each press, for a wheel, a finger, End and the browser's own rounding all leave the words off a line's edge (the reads of 29 Dec 26:
   counted from the nearest line, a key went by a line cut at the foot; at two-thirds zoom both keys up stuck; in a part lower than a line a key down
   stopped short of End and went back from it). `cut` is the first line in the way of travel not whole in sight, and no key goes past it: down no
   further than its top, up no further than its foot on the foot of what shows. Within that an arrow lands on the second line's top and a page keeps
   one line in sight, never less than an arrow. Where the cut line is within a pixel of the edge already (the part is lower than it, or less than a pixel taller), by what shows: a smaller move would
   look like a dead key, and at most about a pixel of the line's edge is cut there, never a letter gone by.
   THE LINES AS THEY STAND, the grey ones and, 9 under them and a little taller, the amber (his D4723). `dot`: one pixel, the page's or the screen's,
   the larger: a place is rounded by up to that, so a landing is more than that away, and going up a line's top has that much to spare */
function lineOn(n: HTMLElement, way: 1 | -1, page: boolean): { to: number; side: 1 | -1 } {
  const px = (v: string, or: number) => parseFloat(v) || or
  const amber = n.querySelector<HTMLElement>('.askcard-warn'), css = amber && getComputedStyle(amber), box = amber?.getBoundingClientRect()
  const all = n.getBoundingClientRect(), at = n.scrollTop, room = all.height || n.clientHeight   // (parts of a pixel kept: clientHeight is whole)
  const under = box ? box.top - all.top + at : 0
  const lines: { top: number; end: number }[] = []
  const add = (top: number, tall: number, line: number) => { for (let i = 0; i < Math.round(tall / line); i++) lines.push({ top: top + i * line, end: top + (i + 1) * line }) }
  add(0, css ? under - px(css.marginTop, 0) : n.scrollHeight, px(getComputedStyle(n).lineHeight, 16))
  if (css && box) add(under, box.height, px(css.lineHeight, 17))
  const dot = Math.max(1, 1 / (window.devicePixelRatio || 1)), tops = (y: number) => lines.filter(l => l.top < y).length   // how many lines start above y
  if (way > 0) {
    const cut = lines.findIndex(l => l.end > at + room + 0.01), first = lines.findIndex(l => l.top > at + dot)
    if (cut < 0) return { to: n.scrollHeight, side: -1 }               // every foot is in sight: the end, as End
    if (first < 0 || first > cut) return { to: at + room, side: -1 }   // the cut line is at the top already
    const to = Math.min(first + 1, cut)
    return { to: lines[page ? Math.max(to, cut - 1) : to]!.top, side: -1 }
  }
  const cut = tops(at - 0.01) - 1
  if (cut < 0) return { to: 0, side: 1 }
  const least = lines[cut]!.end - room, far = tops(least + dot), near = tops(at - dot) - 1   // the furthest and the nearest line a key up can land on
  if (far > near) return { to: least < at - dot ? least : at - room, side: 1 }
  let to = Math.max(near - 1, far)
  if (page) { const keep = lines[cut + 1], k = keep ? tops(keep.end - room + dot) : far; to = Math.min(to, k <= near ? k : far) }
  return { to: lines[to]!.top, side: -1 }
}

/** THE QUESTION THAT STAYS IS DRAWN ON THE PAGE WHERE ITS WINDOW WOULD CUT IT. A Leave War window cuts off whatever reaches past it, and may be dragged until 48 pixels
 *  of it are left, at the screen's foot or its side: both answers then lay out of sight, and a press beside the card does nothing (D4942), so on a phone no press
 *  got him out (a code read, 1 Jan 27). On the page it stands as over every other movable window. Once there it stays there until it is answered. Every other
 *  card goes by a press beside it, so it keeps its place */
export function AskCard(props: AskCardProps) {
  const [out, setOut] = useState(false)
  return <Card key={out ? 'page' : 'own'} {...props} out={out} onCut={props.stays && props.portal && !out ? setOut : undefined} />
}

/* drawn into the window, or else the page, the control sits in — never loose on the document — so a press on it is a
   press there, and the window keeps its place in front (on a phone the opened day stands over the asking window) */
const hangsIn = (at: HTMLElement | null | undefined, out: boolean): HTMLElement =>
  ((at && ((!out && at.closest(FRAME)) || at.closest('[id^="page-"]'))) as HTMLElement | null) || document.body
/* would the window it is drawn in, which cuts off what reaches past it, cut it? `tall`: taller than what that window shows */
const cutOff = (by: DOMRect, left: number, wide: number, tall: boolean): boolean =>
  tall || left < by.left || left + wide > Math.min(by.right, window.innerWidth)
/* its window dragged nearly off the side: the screen's edges first */
const onScreen = (left: number, wide: number): number => Math.max(EDGE, Math.min(left, window.innerWidth - EDGE - wide))

function Card({ at, onCancel, portal, stays, out, onCut, testid, label, question, sub, warn, children }: AskCardProps & { out: boolean; onCut?: (cut: true) => void }) {
  const card = useRef<HTMLDivElement>(null)
  const placeNow = useRef<(() => void) | null>(null)
  useQuestion(card, onCancel, true, stays)
  const [pos, setPos] = useState<{ left: number; top: number; px: number; side: 'below' | 'above' | 'free'; cap: number | null } | null>(null)
  /* THE CARD ANSWERS A TAP ITSELF (the walk's P-F2, chat 246 — WebKit, his iPhone's engine): a finger on the card's words
     lands on something that answers no tap, and WebKit then moves the tap to the nearest thing near the finger that does
     — on the posting sheet the SANS chip the card hangs over, which saved SANS. An element with its own tap handler is
     one WebKit counts as answering, so the tap stays on the card and does nothing. React's own handlers sit on the
     app's root, not here, so this one is put on the element itself.
     A CLICK ON ITS WORDS OR ITS BARE SURFACE STOPS HERE (the second blind reads of 28 Dec 26): the card is drawn inside what it hangs in, and
     in the opened day that is an input's own card, which opens on any click not on a button: reading the names opened the input under
     them. A click on an answer goes on as ever, for the page's own listeners. So whatever is pressed on a card is a button. */
  useLayoutEffect(() => {
    const el = card.current
    if (!el) return
    el.onclick = e => { if (!(e.target as Element).closest('button')) e.stopPropagation() }
    /* THE KEYS SCROLL THE NAMES where they are longer than the card shows (.ac-tall): the card holds Tab on its answers, so nothing else
       could reach the last names without a mouse or a finger, and the keys moved the page behind instead. Each line comes whole into sight at
       some stop, down and up, from wherever the words stand (lineOn). */
    el.onkeydown = e => {
      const n = el.querySelector<HTMLElement>('.askcard-sub')
      if (!n || n.scrollHeight <= n.clientHeight || e.ctrlKey || e.altKey || e.metaKey) return
      const way = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0
      const go = way ? lineOn(n, way, e.key.startsWith('Page')) : e.key === 'End' ? { to: n.scrollHeight, side: -1 } : e.key === 'Home' ? { to: 0, side: 1 } : null
      if (!go) return
      e.preventDefault(); n.scrollTop = go.to
      /* THE BROWSER ROUNDS THE PLACE to a pixel of the screen, up or down (at two-thirds zoom by three quarters of a pixel of the page): gone past the
         place asked, it would cut the line after all, or go by the one behind. One pixel of the screen back, and a hair, for a browser that rounds
         one way only; an engine that keeps whole pixels of the page, one of those */
      for (const back of [1 / (window.devicePixelRatio || 1), 1]) if ((n.scrollTop - go.to) * go.side < -0.01) n.scrollTop += go.side * back * 1.01
    }
    return () => { el.onclick = null; el.onkeydown = null }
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
      const seen = ctl ? ctl.getBoundingClientRect() : null
      /* the frame it keeps inside: the control's own window or sheet, where that is wide enough for the card */
      const fw = ctl ? ctl.closest(FRAME) as HTMLElement | null : null
      const fr = fw ? fw.getBoundingClientRect() : null
      /* a control gone wholly out of its own window's box (scrolled out of that window's list) stands at the edge it went by */
      const gone = seen && fr ? (seen.bottom <= fr.top ? fr.top : seen.top >= fr.bottom ? fr.bottom : null) : null
      const r = seen && gone != null ? { left: seen.left, right: seen.right, top: gone, bottom: gone } : seen
      const own = ctl ? null : c.parentElement?.closest(FRAME) as HTMLElement | null
      const orr = own ? own.getBoundingClientRect() : null
      /* …AND WHERE THAT WINDOW IS NARROWER THAN THE CARD, THE CARD IS DRAWN AS WIDE AS THE WINDOW ALLOWS (his D4346: 320 wide where
         it was 300). "Wide enough" was 316, a figure made for the 300 card: in a window of 316 to 327 the new one hung over the
         edge. A window that leaves it less than the narrowest phone does is no frame, as before: the card keeps to the screen */
      const w = fr ?? orr
      const inside = !!w && w.width - 2 * SIDE >= NARROWEST
      const room = inside ? `${w.width - 2 * SIDE}px` : ''
      if (c.style.maxWidth !== room) c.style.maxWidth = room
      const lo = fr && inside ? Math.max(EDGE, fr.left + SIDE) : EDGE
      const hi = fr && inside ? Math.min(vw - EDGE, fr.right - SIDE) : vw - EDGE
      /* the card's size as drawn, parts of a pixel kept (chat 344): offsetWidth and offsetHeight are whole pixels, so a card
         112.3 tall hung above its control stood 9.3 from it, and one at the control's right edge a part of a pixel off it */
      const o = c.getBoundingClientRect()
      const W = o.width
      /* what shows of the card, top to bottom: the screen less 8; and where it is drawn inside a sheet moved by a transform, which cuts
         off whatever reaches past it (the Leave War's), no more than that sheet shows */
      const holder = c.parentElement?.closest<HTMLElement>(FRAME) ?? null, hs = holder ? getComputedStyle(holder) : null
      const clip = holder && hs && hs.transform && hs.transform !== 'none' && hs.overflowY && hs.overflowY !== 'visible' ? holder.getBoundingClientRect().top + holder.clientTop : null
      /* …and in a movable window, above what stands over every such window at the screen's foot, the phone's slim Changes bar: it lay over both answers of a
         question asked from a window dragged low, and its own buttons are beside the question (a plan's read, 1 Jan 27) */
      const vf = (c.closest(WINDOWS) ? footUnder() : vh) - EDGE
      const up = clip == null ? EDGE : Math.max(EDGE, clip), down = clip == null ? vf : Math.min(vf, clip + holder!.clientHeight)
      /* where a card H tall stands: below its control where the whole of it is in the room there, else above, asked the same way. Both edges,
         each side (the second blind reads of 28 Dec 26): only the far one was asked, and a control scrolled out of sight took the card along */
      const stand = (H: number): { top: number; side: 'below' | 'above' | 'free'; cap: number | null } => {
        const below = r ? r.bottom + GAP : (orr ? orr.top : 0) + 48
        const fits = (top: number) => top >= up && top + H <= down
        if (fits(below)) return { top: below, side: 'below', cap: null }
        if (r && fits(r.top - GAP - H)) return { top: r.top - GAP - H, side: 'above', cap: null }
        /* IT FITS ON NEITHER SIDE (R7-1's blind reads, 28 Dec 26: a phone on its side, everybody in one input): drawn below all the same, its
           answers stood under the screen's edge. It is moved from below its control the least way that brings it whole into the room, 8 from the
           screen's edge or 4 inside its sheet's, over the control if it must be, and has no pointer, for it touches nothing now. Taller than that whole space, it is held to it and the names scroll inside
           it (27-ask-card.css .ac-tall), the question and the answers staying in view */
        const lo = clip == null ? up : Math.max(EDGE, up + SIDE), hi = clip == null ? down : Math.min(vf, down - SIDE), room = Math.max(0, hi - lo)
        return H > room ? { top: lo, side: 'free', cap: room } : { top: Math.min(Math.max(below, lo), hi - H), side: 'free', cap: null }
      }
      /* its full height while it is held is what it stands at and what its names hide, so scrolling them, which is heard here too, changes
         nothing; the hold is let go only where the whole of it surely fits, and it is then measured as any other */
      let H = o.height, found: ReturnType<typeof stand>
      if (c.style.maxHeight) {
        const names = c.querySelector('.askcard-sub')
        found = stand(H + (names ? names.scrollHeight - names.clientHeight : 0) + 1)
        if (found.cap == null) { c.style.maxHeight = ''; H = c.getBoundingClientRect().height; found = stand(H) }
      } else found = stand(H)
      const { top, side, cap } = found
      let left: number
      if (r) {
        const mid = (r.left + r.right) / 2
        const fmid = fr ? (fr.left + fr.right) / 2 : vw / 2
        left = mid > fmid ? r.right - W : r.left
        left = Math.min(Math.max(left, lo), Math.max(lo, hi - W))
        if (out) left = onScreen(left, W)
      } else {
        left = Math.min(Math.max((orr ? orr.right : vw) - W - 8, orr && inside ? orr.left + SIDE : EDGE, EDGE), vw - W - EDGE)
      }
      if (onCut && clip != null && cutOff(holder!.getBoundingClientRect(), left, W, cap != null)) { onCut(true); return }
      const px = r ? Math.min(Math.max((r.left + r.right) / 2 - left, 14), W - 14) : W - 22
      /* a sheet moved by a transform is the fixed card's frame of reference: where the card stands now, less the left and
         top it was given, is where (0, 0) lands — subtracted */
      const ox = o.left - (parseFloat(c.style.left) || 0), oy = o.top - (parseFloat(c.style.top) || 0)
      /* NOT ROUNDED to whole pixels (chat 344): a control whose edge sits on a part of a pixel — a top-bar tab under
         Linux's fonts, its lower edge at 47.5 — put a rounded card 9.5 from it, and on his iPhone, three screen dots to a
         pixel, a rounded half pixel is a dot or two out. Placed exactly, the gap is GAP on any font, and the browser lines
         both edges up with the screen's dots alike. The layout keeps a place to 1/64 of a pixel, so one read back can
         differ from the one given by under that: not a move, and no new place is set for it. */
      const next = { left: left - ox, top: top - oy, px: Math.round(px), side, cap }
      const same = (a: number, b: number) => Math.abs(a - b) < 0.05
      setPos(p => p && same(p.left, next.left) && same(p.top, next.top) && p.px === next.px && p.side === next.side && p.cap === next.cap ? p : next)
    }
    place()
    placeNow.current = place
    window.addEventListener('resize', place)
    document.addEventListener('scroll', place, true)
    /* (the question that stays, asked from a Leave War window: that window is moved by a transform and takes the card along, and no resize or scroll tells of it. Its
       title held since before the question, or held by a second finger (his D3288), took both answers off the screen's foot, 1 Jan 27: placed again once it is let go) */
    let frame = 0
    const moved = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(place) }
    if (onCut) for (const type of LETS_GO) window.addEventListener(type, moved, true)
    return () => {
      placeNow.current = null; window.removeEventListener('resize', place); document.removeEventListener('scroll', place, true)
      cancelAnimationFrame(frame); for (const type of LETS_GO) window.removeEventListener(type, moved, true)
    }
  }, [at, out, onCut])
  /* ITS WORDS CHANGED WHILE IT STANDS: placed again at once (a blind read, 29 Dec 26). "Delete Kestrel?" left open over midnight gained its amber
     line as 149's other admin left, and on a phone on its side its answers went under the sheet's edge until something scrolled */
  useLayoutEffect(() => { placeNow.current?.() }, [question, sub, warn])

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
    <div ref={card} role="alertdialog" aria-label={label} className={`askcard ac-panel ${pos ? 'ac-' + pos.side : 'ac-measure'}${pos && pos.cap != null ? ' ac-tall' : ''}${portal ? ' ac-over' : ''}`} data-testid={testid}
      onFocus={() => { hadFocus.current = true }}
      style={pos ? { left: pos.left, top: pos.top, maxHeight: pos.cap ?? undefined, ['--ac-px' as any]: pos.px + 'px' } : undefined}>
      <span className="askcard-q">{question}</span>
      {(sub || warn) && <span className="askcard-sub">{sub}{warn && <span className="askcard-warn">{warn}</span>}</span>}
      <span className="askcard-btns">{children}</span>
    </div>
  )
  return portal ? createPortal(node, hangsIn(at, out)) : node
}
