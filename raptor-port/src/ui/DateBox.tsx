/* THE APP'S OWN DATE BOX — a date that is one box among others on a form ([ONE-DATE-CALENDAR] step one; the design of
   record docs/superpowers/specs/2026-10-13-one-date-calendar.md §Where it sits).

   Owner, D786 (13 Oct 26): "the from date box is too wide and it doesn't fit the phone screen width". The box was the
   phone's own date box: an iPhone gives that box a width of its own, which no stylesheet rule and no Windows browser
   could hold or even reproduce — so NOTHING of the phone's own is left in a date box. That is the fit. D795: "the app's
   own field". D797: one box among others opens the calendar OVER its form — "a tap picks and it goes; a tap outside
   closes it and changes nothing"; "on a desktop a small panel right under the box, on a phone the centred card".

   THE BOX is a button that reads its date in words ("Thu 5 Nov 2026"; "Pick a date" when it has none). It hands its
   form the same "yyyy-mm-dd" string the phone's box did, and only ever a real date: there is no way to empty it (D796 —
   no Reset), so a form that must be able to go without a date offers that choice itself ("No end").

   THE CALENDAR (ui/DateCal.tsx) FLOATS ON THE PAGE ITSELF — a layer on `document.body`, above every window and sheet a
   date box can stand in (the windows shell, the Admin page, the Leave War's sheets, an input's own window). Inside its
   form it would be cut by the form's own scrolling and trapped under whatever that form sits beneath; on the page it is
   one look everywhere, the Leave War included (whose own stylesheet is scoped to its page and so never reaches it).
   The layer is a veil over the whole screen with the card on it:
     · a tap on a date picks, and the layer goes;
     · a tap on the veil closes it and changes nothing. It closes on the CLICK, not the press: a layer that went at the
       press would hand the click that follows to whatever of the form lies under the finger (ui/calpick.ts met this);
     · Escape closes it FIRST, and the window or sheet behind only on a second press — the key is taken on the way
       DOWN, at the window, before any other listener hears it, and only while the layer is up; with its month and
       year lists open the first Escape shuts only the lists (D1020);
     · the keyboard goes onto the picked date as it opens, stays inside it (Tab goes round — taken at the window too,
       ahead of a Leave War sheet's own Tab-keeper), and returns to the box;
     · nothing pressed or typed in it is heard by the form behind (React hands a portal's events to the form that drew
       it — a press in the calendar must never count as a press on that form's row or label).
   ON A PHONE the card sits in the middle of the screen (the stylesheet's); on a desktop it is placed under its box —
   above it where there is no room beneath — and kept on the screen, following the box if the page moves.

   Its look: ui/scheduler/26-date-calendar.css. */
import { useEffect, useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'
import { DateCal } from './DateCal'
import { phoneLayout } from './floatwin'
import { pressedByKeys, useStands } from './sheetfocus'
import { showCursor } from './sight'
import { sayDateY, sayDateYY } from './daysfmt'
import { validIso } from '../state/flyplan-model'

const GAP = 6
const EDGE = 8
/** the patch that takes a second click: how long it stands, and how wide (a finger's wobble between two taps) */
const SETTLE_MS = 400
const SETTLE_PX = 24

export function DateBox(p: {
  /** what the date is — the name a screen reader says before the date ("From: Thu 5 Nov 2026") */
  label: string
  /** the word a phone's card shows for this box (the line of small capitals at its top — L9), where the screen's own
   *  word for it is not its spoken name: under "Until" the Calendar window's box is "The date it ends" aloud, and its
   *  card says "UNTIL". Without it the card shows `label`. It changes nothing a screen reader is told. */
  cardName?: string
  /** the date held, "yyyy-mm-dd"; "" for none */
  value: string
  /** a date was picked — always a real date, and only when it differs from the one held */
  onChange: (iso: string) => void
  /** a date was picked — on EVERY pick, the day already held included, and before `onChange` (Admin → Users' two Post in
   *  boxes, the plan docs/superpowers/plans/2026-11-27-msq-s2-open-work-judge.md §1.3: a deliberate pick of the day shown
   *  is his pick, and `onChange` alone never heard it). Every other box passes none and behaves as before. */
  onSelect?: (iso: string) => void
  id?: string
  testid?: string
  /** the look of the form it stands in, beside `datebox` */
  className?: string
  /** the first date that may be picked */
  min?: string
  /** the last date that may be picked — the calendar draws the later ones faint and takes no tap on them (the design
   *  look of 13 Oct 26 — L14, owner D830: the Tracker's boxes that refuse a day after today) */
  max?: string
  /** a weekday that stands out on the calendar (0 = Monday) */
  markWd?: number
  /** the month an empty box opens on — a date in it */
  at?: string
  disabled?: boolean
  /** a box too narrow for the weekday (the Tracker's End date A and B, 108px on a phone): it SHOWS "28 Oct 2026" — the
   *  date whole, never cut to "Wed 28 Oct 20…" — and still says the weekday to a screen reader */
  noWeekday?: boolean
  /** the form's own "today", where it is not the device's (the Tracker's is the squadron's day — D374): the day the
   *  calendar marks, and the month an empty box opens on */
  today?: string
}) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLButtonElement>(null)
  const has = validIso(p.value)
  /* THE SAME TAP MADE TWICE DOES NOTHING MORE. The calendar goes at the first click of a double-click, and the second
     fell on whatever of the form lay under that date — Save, a rule's Remove, a leave chip, the shade that closes a
     Leave War sheet (the read of the finished code, 13 Oct 26 — F1). So for a moment after a pick or a tap outside
     MADE BY A POINTER a small see-through patch stands where that click landed and takes the click that may follow
     there: by place AND time, as the Leave War guards its Move button (leavewar/ui/select.ts MOVE_SETTLE — a time
     alone ate deliberate quick clicks elsewhere). It is an element of the layer's own class, on the page itself, so a
     Leave War sheet's tap shield lets it through as it does the calendar. A pick by the keyboard leaves none.
     AND THE TAP THAT OPENS THE CALENDAR LEAVES ONE TOO (the read of the Tracker's date boxes, 13 Oct 26 — F1): on a
     phone the card is put in the middle of the screen, so it can land under the finger that opened it, and the second
     half of a double tap fell on a date — which in the Tracker is saved at once. Where the card is under its box the
     second half fell on the veil and shut the calendar it had just opened. The patch lies OVER the card (its z-index). */
  const { standPatch, dropPatch, patchNode } = useTapPatch()
  /* a box switched off while its calendar is up is closed for good — not left to spring open when it is switched on */
  /* …put right in the render that sees it switched off, not an effect after it (React Doctor's
     no-adjust-state-on-prop-change, 6 Nov 26): React draws the box again at once, before anything reaches the screen, so a
     switched-off box never wears the open look (`is-open`, `aria-expanded`) for one frame, as the effect let it; the
     calendar itself was already held off by the render's own `!p.disabled` (the fresh read, 6 Nov 26) */
  useShutWhenOff(p.disabled, open, setOpen)
  const close = (at?: { x: number; y: number } | null) => {
    setOpen(false)
    if (at) standPatch(at)
    const b = box.current
    const kb = document.activeElement
    /* the keyboard returns to the box — unless he has already put it somewhere else on the page */
    if (b && (!kb || kb === document.body || !!(kb as HTMLElement).closest?.('.dcal-layer'))) b.focus({ preventScroll: true })
  }
  return (
    <>
      <button
        type="button"
        ref={box}
        id={p.id}
        className={'datebox' + (p.className ? ' ' + p.className : '') + (has ? '' : ' is-empty') + (open ? ' is-open' : '')}
        data-testid={p.testid}
        data-value={has ? p.value : ''}
        aria-label={`${p.label}: ${has ? sayDateY(p.value) : 'no date picked'}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={p.disabled}
        onClick={e => { if (open) close(); else { setOpen(true); if (e.detail > 0) standPatch({ x: e.clientX, y: e.clientY }); else dropPatch() } }}
      >
        <span className="datebox-txt">{has ? (p.noWeekday ? sayDateYY(p.value).replace(/^\S+ /, '') : sayDateYY(p.value)) : 'Pick a date'}</span>
        <span className="datebox-v" aria-hidden="true">&#9662;</span>
      </button>
      {open && !p.disabled && createPortal(
        <Layer
          label={p.label} name={p.cardName || p.label} value={has ? p.value : ''} min={p.min} max={p.max} markWd={p.markWd}
          at={p.at || (validIso(p.today) ? p.today : validIso(p.min) ? p.min : undefined)} today={p.today} box={box.current}
          onPick={(iso, at) => { close(at); p.onSelect?.(iso); if (iso !== p.value) p.onChange(iso) }}
          onClose={close}
        />, document.body)}
      {patchNode}
    </>
  )
}

/* A box switched off while its calendar is up: the calendar shut in the same render (DateBox, above). A hook of its own
   so the box's own body keeps its size (React Doctor's no-high-complexity-react-function). */
function useShutWhenOff(off: boolean | undefined, open: boolean, setOpen: (v: boolean) => void) {
  if (off && open) setOpen(false)
}

/* THE PATCH THAT TAKES A SECOND CLICK (above, at the box's own `patch`) — one body for the date box and the calendars'
   month title (ui/MonthJump.tsx), which opens the same layer and meets the same double tap. */
export function useTapPatch() {
  const [patch, setPatch] = useState<{ x: number; y: number } | null>(null)
  const patchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dropPatch = () => { if (patchTimer.current) clearTimeout(patchTimer.current); patchTimer.current = null; setPatch(null) }
  useEffect(() => () => { if (patchTimer.current) clearTimeout(patchTimer.current) }, [])
  const standPatch = (at: { x: number; y: number }) => {
    if (patchTimer.current) clearTimeout(patchTimer.current)
    setPatch(at)
    patchTimer.current = setTimeout(() => { patchTimer.current = null; setPatch(null) }, SETTLE_MS)
  }
  const patchNode = patch ? createPortal(
    <div className="dcal-layer dcal-patch" data-testid="dcal-patch" aria-hidden="true"
      style={{ inset: 'auto', left: patch.x - SETTLE_PX / 2, top: patch.y - SETTLE_PX / 2, width: SETTLE_PX, height: SETTLE_PX }}
      onClick={e => { e.stopPropagation(); dropPatch() }} onPointerDown={e => e.stopPropagation()} onMouseDown={e => e.stopPropagation()}
    />, document.body) : null
  return { standPatch, dropPatch, patchNode }
}

export function Layer({ label, name, value, min, max, markWd, at, today, box, onPick, onClose, month }: {
  /** `label` is said (the card's spoken name); `name` is shown (a phone's line at the top of the card) */
  label: string; name: string; value: string; min?: string; max?: string; markWd?: number; at?: string; today?: string
  box: HTMLElement | null
  /** a month only (the Inputs and SANS calendars' title — D1562, ui/MonthJump.tsx): the calendar opens straight on its
   *  month and year lists and hands back each month they come to rest on; Escape closes the card at once, as there is
   *  no list to shut first */
  month?: { onMonth: (y: number, m: number) => void; onDone: () => void; onToday: () => void }
  /** `at` — where the click that picked landed; null for a pick by the keyboard */
  onPick: (iso: string, at: { x: number; y: number } | null) => void
  onClose: (at?: { x: number; y: number } | null) => void
}) {
  /* where the last click on the layer landed — a pointer's; a click made by the keyboard (Enter on a date) has no place */
  const pt = useRef<{ x: number; y: number } | null>(null)
  const card = useRef<HTMLDivElement>(null)
  /* A PHONE OR NOT is asked again whenever the screen changes size: a phone turned on its side with the calendar up
     crosses the line (620px), and a card still wearing the other layout's place was left half off the screen (the
     walk, 13 Oct 26 — W1's scenario 14). */
  const [phone, setPhone] = useState(phoneLayout)
  useEffect(() => {
    const on = () => setPhone(phoneLayout())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  /* the latest close, for the keydown listener wired once below — written after each commit, never during a render
     React may throw away (its only reader is that listener, which runs on a key press, long after the commit) */
  const closeRef = useRef(onClose)
  useLayoutEffect(() => { closeRef.current = onClose })

  /* ESCAPE AND TAB ARE THE CALENDAR'S WHILE IT IS UP — heard on the way DOWN, at the window, before any listener of
     the form behind it. Escape: the windows shell closes its front window on it (at the window, on the way back up) and
     a Leave War sheet closes itself (at the document, on the way down) — either would close the FORM under a calendar
     that is still open. Tab: the veil has taken the page away, so Tab goes round inside the card — and a Leave War
     sheet keeps Tab inside ITSELF with a listener of its own ("focus left behind it is brought in"), which pulled the
     keyboard back behind the veil at every press (found by the break tests, 13 Oct 26: no test held this listener at
     the window; writing one showed the fault). Only while the calendar is up.
     ESCAPE SHUTS THE MONTH-AND-YEAR LISTS FIRST (owner D1020, 18 Oct 26 — "as recommended": as the calendars inside a
     form do, D1012). While the lists are open this press is still the layer's — nothing behind hears it — but it does
     not close the calendar: the calendar's own listener, at the window too and added after this one, shuts the lists
     and puts the keyboard on the title. The next Escape closes the calendar, and only the one after that the form. */
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Tab') return
      e.preventDefault(); e.stopPropagation()
      const n = card.current
      if (!n) return
      const stops = [...n.querySelectorAll<HTMLElement>('button, [tabindex]')].filter(x => !(x as HTMLButtonElement).disabled && x.tabIndex >= 0)
      if (!stops.length) return
      const i = stops.indexOf(document.activeElement as HTMLElement)
      /* the keyboard somewhere else (it should not be): into the card, at its first stop — its last for Shift+Tab */
      const to = i < 0 ? (e.shiftKey ? stops.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length
      stops[to].focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])
  /* Escape: the calendar and its month-and-year lists each stand in the app's one list (ui/sheetfocus.ts) */
  useStands(card, true, () => closeRef.current(), { holds: 'itself' })

  /* the keyboard goes onto the calendar's one tab stop — the picked date, or today; a month only: into the month list,
     where the arrows turn it at once (D1562 — Jump to a date's keys) */
  useLayoutEffect(() => {
    const n = card.current
    const to = n && (n.querySelector<HTMLElement>('.dcal-grid button[tabindex="0"]') || n.querySelector<HTMLElement>('.dcal-col') || n.querySelector<HTMLElement>('button'))
    if (!to) return
    to.focus({ preventScroll: true })
    /* opened by a key in a window lower than the card, the date is brought into sight in it; opened by a mouse or a finger, the card stands at
       its top as before (ui/sight.ts) */
    if (box && pressedByKeys(box)) showCursor(to)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the card opens: `box` is the box that opened it, for the card's life
  }, [])

  /* A DESKTOP: under its box, above it where there is no room beneath, and always on the screen. The page behind can
     still move (a wheel over the veil scrolls it), so the card follows its box. A phone's card is the stylesheet's. */
  useLayoutEffect(() => {
    const n = card.current
    if (!n) return
    /* a phone's card is the stylesheet's: a place written for the desktop's panel is taken back */
    if (phone) { n.style.left = ''; n.style.top = ''; return }
    let raf = 0
    const place = () => {
      raf = 0
      if (!box || !box.isConnected) return
      const r = box.getBoundingClientRect()
      const w = n.offsetWidth, h = n.offsetHeight
      const vw = window.innerWidth, vh = window.innerHeight
      const below = r.bottom + GAP, above = r.top - GAP - h
      const top = below + h <= vh - EDGE ? below : above >= EDGE ? above : Math.max(EDGE, vh - EDGE - h)
      n.style.left = Math.max(EDGE, Math.min(r.left, vw - EDGE - w)) + 'px'
      /* and never off the screen, wherever its box has gone (a page scrolled behind it by something other than a wheel) */
      n.style.top = Math.max(EDGE, Math.min(top, vh - EDGE - h)) + 'px'
    }
    const later = () => { if (!raf) raf = requestAnimationFrame(place) }
    place()
    window.addEventListener('resize', later)
    window.addEventListener('scroll', later, true)
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener('resize', later); window.removeEventListener('scroll', later, true) }
  }, [box, phone])

  /* THE PAGE BEHIND DOES NOT SCROLL UNDER THE CALENDAR. The veil has taken the page away, but a mouse wheel over it
     still scrolled the page — and the desktop's panel, kept on the screen, ended up over its own box (the walk,
     13 Oct 26 — W2's scenario 9). So a wheel anywhere on the layer moves nothing; over a month-and-year list it is
     that list's (which hands nothing on — the stylesheet's). A native listener: only one that is not passive may
     refuse a wheel, and React's are passive. A finger is held by the stylesheet (`touch-action`). */
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const n = layer.current
    if (!n) return
    const onWheel = (e: WheelEvent) => { if (!(e.target instanceof Element) || !e.target.closest('.dcal-col')) e.preventDefault() }
    n.addEventListener('wheel', onWheel, { passive: false })
    return () => n.removeEventListener('wheel', onWheel)
  }, [])
  /* nothing done in the layer is the form's behind it */
  const mine = (e: SyntheticEvent) => e.stopPropagation()

  return (
    // eslint-disable-next-line react-doctor/no-static-element-interactions -- the layer only stops its own presses and keys from reaching the form behind it (D1012, D1020); it does nothing of its own, and its card and buttons carry every press
    <div className={'dcal-layer' + (phone ? ' is-phone' : '')} ref={layer} onClickCapture={e => { pt.current = e.detail > 0 ? { x: e.clientX, y: e.clientY } : null }} onClick={mine} onPointerDown={mine} onMouseDown={mine} onKeyDown={mine}>
      {/* eslint-disable-next-line react-doctor/no-static-element-interactions, react-doctor/click-events-have-key-events -- the veil round the card: a tap outside closes it, as every pop-up of the app does (owner, 4 Sep 26); the keys close it with Escape, taken at the window by Layer's own listener (D1020) */}
      <div className="dcal-scrim" data-testid="dcal-scrim" onClick={() => onClose(pt.current)} />
      {/* eslint-disable-next-line react-doctor/prefer-html-dialog -- a <dialog> opens in the browser's top layer, above the windows and sheets that open this calendar and their stacking order; the card floats over its own box on the app's veil, layered on purpose (the tap patch lies over it) */}
      <div className="dcal-card" ref={card} role="dialog" aria-modal="true" aria-label={month ? label : `${label} — pick a date`} data-testid="dcal-card">
        {/* ON A PHONE THE CARD SAYS WHICH DATE IT IS FOR (the design look of 13 Oct 26 — L9; owner D830). The centred
            card covers the box that opened it and looked the same for every box: on the Tracker's panel it covers
            three of five date boxes, in its marking pop-up both "Done on" and "Failed on" — a finger that landed on
            the wrong box picked a date into the wrong place with nothing to say so. One line with the box's own name,
            the same on every month, so nothing under it moves. Not on a desktop: the panel hangs under its own box.
            The card already says the name to a screen reader (its label above), so the line is not said twice. */}
        {phone && name ? <div className="dcal-name" data-testid="dcal-name" aria-hidden="true">{name}</div> : null}
        {month
          ? <DateCal mode="month" at={at} today={today} tid="mjump" onMonth={month.onMonth} onDone={month.onDone} onToday={month.onToday} />
          : <DateCal value={value} min={min} max={max} markWd={markWd} at={at} today={today} onPick={iso => onPick(iso, pt.current)} />}
      </div>
    </div>
  )
}
