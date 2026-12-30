/* THE APP'S ONE DATE CALENDAR — [ONE-DATE-CALENDAR] (the design of record:
   docs/superpowers/specs/2026-10-13-one-date-calendar.md; the pictures he approved: docs/mock/cal-swipe-fit.html).

   Owner, D796 (13 Oct 26), with a photo of his iPhone's own date calendar: "why don't u design the calendar the app
   uses something like this? But instead of reset, we have a today's icon on the right of the year. And there isn't a
   need for the tick arrow at the bottom right. But the style is raptor app style" — and, with a second photo: "Same
   like Apple where u can scroll to the month and year as well". D797: its weeks start on Monday. D795: any date may be
   picked, the weekday standing out.

   WHAT IT IS: a head — the month and year as a title that opens two SCROLLED lists (months beside years), the Today
   icon right of the year, two arrows at the far right; MON … SUN; the dates as round discs in SIX rows always. A tap on
   a date picks it: there is no tick, no Reset and no Clear.
   TWO MODES: one date (`value` / `onPick`), or a run of dates (`from` / `to` / `onRun`) — two taps make a run, a tap on
   a new day starts a finished run over, and a second tap BEFORE the first starts over there (the Leave War's range
   calendar has both rules — leavewar/ui/RangePicker.tsx — and step two of this job folds that calendar into this one).
   A THIRD MODE FOR ONE PLACE ONLY — SEVERAL SEPARATE DAYS (`picked` / `onToggle` / `only`): the OIL question's "Only some
   days…" (owner D923, 15 Oct 26 — "use the new calendar format but allow to tap separate days for this function"). Only
   the days in `only` may be tapped (the input's non-working days); a tap turns one on or off; the rest are faint, as a
   date before `min` is. Every other calendar still picks one date or one run.
   WHERE IT SITS is not its business: ui/DateBox.tsx floats it over a form; a form whose dates are what it is for draws
   it as its own body (D797).

   IT KEEPS NOTHING BUT THE MONTH ON SCREEN. The date is its form's — a "yyyy-mm-dd" string, the shape every writer of
   the app already takes — so no stored shape changes with it.

   "TODAY" is the real date (ui/daysfmt.ts isoToday), as the Calendar window's is; the icon goes to today's MONTH and
   picks nothing (the agent's reading, told to him — a tap on today's date picks it).

   THE MONTH TURNS BY ITS TWO ARROWS, BY THE LISTS, AND BY A SIDEWAYS FINGER ON THE DATES (D800).

   ITS KEYS (the design guide's §2; the last four from the design look of 13 Oct 26 — K1–K4, owner D830). On the dates,
   which are ONE tab stop: the arrows a day or a week, Page Up / Down a month and with Shift a year, Home / End the
   week's Monday and Sunday, Enter or Space picks (a button's own); a date that may not be picked (`min`, `max`) is
   never walked onto. On the title: Enter opens the lists with the keyboard in the month list. In a list: the arrows a
   row, Enter back to the dates of that month. Escape and Tab are not the calendar's — where it floats they are its
   layer's (ui/DateBox.tsx), and a calendar drawn inside a form leaves them to the form — save one: while the month and
   year lists are open, Escape shuts them first (D1012, below).

   Its look: ui/scheduler/26-date-calendar.css. Its class names are prefixed (`dcal-`, `is-`): the scheduler's sheet is
   one global sheet, and its week already owns `.day` (23-days.css says how that was found). */
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { addDays, monthDates, validIso, weekdayOf } from '../state/flyplan-model'
import { MONTHS, isoToday, sayDateY } from './daysfmt'
import { initSideSwipe, slideIn } from './sideswipe'
import { useStands } from './sheetfocus'
import { followTab, showCursor } from './sight'

const DOW = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
/** a row of a month-and-year list is a finger tall */
const ROW = 44
/** how many rows a list holds either side of the one it was last centred on; past half of it, it re-centres */
const SPAN = 60

const ymOf = (iso: string) => ({ y: +iso.slice(0, 4), m: +iso.slice(5, 7) })
const mod12 = (i: number) => ((i % 12) + 12) % 12

/* ONE SCROLLED LIST of the month-and-year chooser. Its rows are whole numbers with no end either way — a year is its
   own number; a month's number goes round (… 10 = November, 11 = December, 12 = January …) — so "the years have no end"
   (a posting may be years back or ahead — owner, 19 Aug 26) and December is followed by January, as on his phone.
   Only a window of them is drawn (`SPAN` either side of `base`), re-centred as it is walked.
   THE CHOSEN ROW is the one in the band across the middle: a finger, a mouse wheel or a mouse pressed and dragged
   (D2170 — below) scrolls the list and the row that
   comes to rest there is chosen (the browser's own scroll snapping lands it; `settle` reads it once the scrolling has
   stopped); a tap on a row, or an arrow key, chooses it and the list scrolls it into the band. */
function Wheel({ value, label, onChange, onEnter, name, tid }: {
  value: number
  label: (i: number) => string
  onChange: (i: number) => void
  /** Enter in the list — the row in the band is the choice already, so the calendar goes back to its dates */
  onEnter: () => void
  name: string
  tid: string
}) {
  const [base, setBase] = useState(value)
  const ref = useRef<HTMLDivElement>(null)
  /* walked past half the window: re-centre it on the chosen row. Done in the render, not in the layout effect below
     (React Doctor, [RD-LEFT-1108]): React draws again at once with the new window, before the screen is painted, as the
     effect's own re-centre did — the effect then finds the window moved and puts the chosen row in the band outright. */
  if (Math.abs(value - base) > SPAN / 2) setBase(value)
  const first = base - SPAN
  const was = useRef({ first, drawn: false })
  /* a value the list's own scrolling chose: the list is already there, and writing its place would fight the finger */
  const byScroll = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useLayoutEffect(() => {
    const n = ref.current
    if (!n) return
    const top = (value - first) * ROW
    /* THE WINDOW OF ROWS HAS JUST MOVED: the chosen row is put in the band OUTRIGHT. Not "by how far the rows moved":
       the browser may already have kept the rows on screen where they were when the ones above them went (scroll
       anchoring — the stylesheet turns it off here; Safari has none), and a list moved twice lands on the wrong year
       (found by the first browser test, 13 Oct 26: scrolled 78 years on, it read 25). The list is at rest when this
       happens — a re-centre follows a choice, and a choice by scrolling is read only once the scrolling has stopped. */
    if (was.current.first !== first) { was.current.first = first; byScroll.current = false; n.scrollTop = top; return }
    const jump = !was.current.drawn
    was.current.drawn = true
    if (byScroll.current) { byScroll.current = false; return }
    if (Math.abs(n.scrollTop - top) < 1) return
    const still = jump || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!still && typeof n.scrollTo === 'function') n.scrollTo({ top, behavior: 'smooth' })
    else n.scrollTop = top
  }, [value, base, first])
  /* A MOUSE PRESSED AND DRAGGED MOVES THE LIST, AS A FINGER DOES (owner D2170, 17 Nov 26 — "when i drag and scroll the
     months and years, i tried it on a desktop it doesnt work. only mouse scrolling works"). A desktop browser scrolls a
     box under a finger and the wheel, never under a mouse press and drag, so the list does it itself — for a MOUSE only:
     a finger and a pen keep the browser's own handling, untouched (`touch-action` in the stylesheet; a pen not tried).
       · Nothing happens until the mouse has moved a few pixels: a plain click on a row still chooses it (the press is
         not held, so the click lands on the row it was made on).
       · While it is dragged the list follows the mouse one to one, the browser's snapping off — a snapping box would
         jump back to a whole row at every move — and nothing is chosen (`settle` waits, as it waits for a finger).
       · Let go, it comes to rest on the nearest whole row; let go while still moving fast, it glides on first, slowing
         as a finger's fling does, and lands on a whole row — the snapping back on only once it is there, so it never
         jumps. Less motion asked for: it lands at once, no glide.
       · The click that follows a drag is the drag's, not a row's: it chooses nothing, and the press held by the list
         means it never reaches the veil, which would close the calendar.
     A press, a wheel or a key while it glides stops the glide where it is (a key then acts on the row in the band). */
  const drag = useRef<{ id: number; y: number; top: number; moved: boolean; caught: boolean; pts: { t: number; y: number }[] } | null>(null)
  const glide = useRef(0)
  const swallow = useRef(false)
  const stopGlide = () => {
    if (!glide.current) return
    cancelAnimationFrame(glide.current); glide.current = 0
    const n = ref.current
    if (n) n.style.scrollSnapType = ''
  }
  useLayoutEffect(() => () => { if (timer.current) clearTimeout(timer.current); if (glide.current) cancelAnimationFrame(glide.current) }, [])

  /* the chosen row and the window AS THEY STAND NOW, not as they stood in the render a settle timer was set in: a drag
     lands by itself (below) and its last scroll may still set a timer after it — a settle reading the old row would
     choose the same row twice (React keeps the value, so the "chosen by scrolling" mark is never used up, and the next
     arrow key's row would not be scrolled into the band) or, after the window re-centred, a row of the old window */
  const live = useRef({ value, first })
  useLayoutEffect(() => { live.current = { value, first } })
  /* nothing is chosen while a mouse is held on the list, moved or not (the fix round's read, 17 Nov 26): a glide caught
     by a press and held still left the glide's last wait running, which chose the row under the press — and a choice
     far enough on re-centred the list's window, so the drag that followed started from the old window's place and
     jumped some 30 years. The press's own end settles instead (onPointerUp, and the lost press in onPointerMove). */
  const settle = () => {
    const n = ref.current
    if (!n || drag.current || glide.current) return
    const at = live.current.first + Math.round(n.scrollTop / ROW)
    if (at !== live.current.value) { live.current.value = at; byScroll.current = true; onChange(at) }
  }
  const onScroll = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(settle, 110)
  }
  /* A GLIDE STOPPED PART-WAY BY A KEY: the row in the band now is what the key acts on — never the row chosen before
     the flick, which is still the chosen one until the glide lands (Astra's read, 17 Nov 26: ArrowDown during a glide
     through 2036 from 2026 chose 2027; Enter closed the lists on 2026) */
  const stopGlideAt = () => {
    const was = !!glide.current
    stopGlide()
    const n = ref.current
    return was && n ? live.current.first + Math.round(n.scrollTop / ROW) : live.current.value
  }
  /* the list comes to rest on a row: the snapping back on only now, once it is exactly there, so nothing jumps */
  const land = (n: HTMLDivElement, to: number) => { n.scrollTop = to; n.style.scrollSnapType = ''; settle() }
  const onPointerDown = (e: PointerEvent) => {
    swallow.current = false
    /* any press stops a glide — a finger's or a pen's too, which then scroll the list as the browser does (Astra) */
    if (e.pointerType !== 'mouse' || e.button !== 0 || !ref.current) { stopGlide(); return }
    /* A MOUSE PRESS CATCHES A GLIDE WHERE IT IS, as a finger catches a fling (the fresh read, 17 Nov 26): the glide's
       frames stop but the snapping stays off — turned back on now, it threw the list up to half a row at the press —
       until the press ends: a drag lands as any drag does, a press let go where it is lands on the nearest row, and
       picks nothing, as a tap that stops a fling on his phone picks nothing (the agent's reading) */
    const caught = !!glide.current
    if (caught) { cancelAnimationFrame(glide.current); glide.current = 0 }
    drag.current = { id: e.pointerId, y: e.clientY, top: ref.current.scrollTop, moved: false, caught, pts: [{ t: e.timeStamp, y: e.clientY }] }
    /* A PRESS LET GO OFF THIS LIST BEFORE IT TOOK HOLD (the fix round's read, 17 Nov 26): the list does not hold the
       mouse until it has moved, so it never heard the release — pressed on the months and let go on the years, the
       months kept the press, and a later press carried back over them moved them from the old press's place. The
       window hears every release: the press ends there (a drag that took hold ends on the list, which holds the mouse,
       and its own release finds nothing left to end). */
    const id = e.pointerId
    window.addEventListener('pointerup', u => {
      const d = drag.current
      if (d && d.id === id && u.pointerId === id && !d.moved) onPointerUp(u)
    }, { capture: true, once: true })
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current, n = ref.current
    if (!d || !n || e.pointerId !== d.id) return
    /* THE BUTTON IS NO LONGER HELD: a press carried sideways off the list and let go there was never heard (the list is
       not holding the mouse until the drag takes hold), so it ends here — a mouse coming back over the list with no
       button down moves nothing (Astra's read, 17 Nov 26) */
    if (!(e.buttons & 1)) { if (d.moved || d.caught) onPointerUp(e); else { drag.current = null; settle() } return }
    const dy = e.clientY - d.y
    if (!d.moved) {
      if (Math.abs(dy) < 4) return
      d.moved = true
      n.setPointerCapture?.(e.pointerId)
      n.style.scrollSnapType = 'none'
    }
    n.scrollTop = d.top - dy
    d.pts.push({ t: e.timeStamp, y: e.clientY })
    while (d.pts.length > 2 && e.timeStamp - d.pts[0].t > 100) d.pts.shift()
  }
  /* only what it reads: the window's own release (onPointerDown) comes here too, not only the list's */
  const onPointerUp = (e: Pick<PointerEvent, 'pointerId' | 'type' | 'timeStamp'>) => {
    const d = drag.current, n = ref.current
    if (!d || e.pointerId !== d.id) return
    drag.current = null
    if (!n) return
    if (!d.moved) { if (d.caught) { swallow.current = true; land(n, Math.round(n.scrollTop / ROW) * ROW) } else settle(); return }
    swallow.current = true
    if (n.hasPointerCapture?.(e.pointerId)) n.releasePointerCapture(e.pointerId)
    /* how fast the list was moving as it was let go: the mouse over its last tenth of a second, and nothing if it had
       been held still since (a slow drag that stops, then lets go, lands where it is) */
    const last = d.pts[d.pts.length - 1], firstPt = d.pts[0]
    const dt = last.t - firstPt.t
    const still = e.type === 'pointercancel' || e.timeStamp - last.t > 60 || dt <= 0
    /* the list's speed, px a ms, down the rows — never past 3: a mouse flicked hard read up to 30 and more, and the
       walk saw one flick of two rows carry the years on by 13 to 39; at 3 the longest glide is about a dozen rows */
    const v = still ? 0 : Math.max(-3, Math.min(3, -(last.y - firstPt.y) / dt))
    const max = (n.scrollHeight - n.clientHeight)
    const from = n.scrollTop
    /* a fling slows as a picker's does on his phone (a "fast" slowing, about 0.995 a ms): it runs on v × 200 more */
    const calm = !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    /* less motion: no glide at all — it lands on the row nearest where it was let go */
    const reach = calm || Math.abs(v) < 0.2 ? 0 : v * 200
    const to = Math.max(0, Math.min(max, Math.round((from + reach) / ROW) * ROW))
    if (calm || Math.abs(to - from) < 0.5) { land(n, to); return }
    /* an ease out of the speed it was let go at: a cubic's start is 3 × distance / time, so the time is set by that,
       never shorter than a short settle nor longer than a long fling */
    const dist = to - from
    const ms = Math.max(160, Math.min(900, Math.abs(v) > 0.05 ? (3 * Math.abs(dist)) / Math.abs(v) : 200))
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      n.scrollTop = from + dist * (1 - Math.pow(1 - k, 3))
      if (k < 1) { glide.current = requestAnimationFrame(step); return }
      glide.current = 0
      land(n, to)
    }
    glide.current = requestAnimationFrame(step)
  }
  /* the click a drag ends with is the drag's: it chooses no row (the next real click does) */
  const onClickCapture = (e: MouseEvent) => {
    if (!swallow.current) return
    swallow.current = false
    e.stopPropagation(); e.preventDefault()
  }
  const onKey = (e: KeyboardEvent) => {
    /* WHILE A MOUSE DRAGS THE LIST, ENTER AND THE ARROWS WAIT (the fix round's read, 17 Nov 26): the row chosen is still
       the one before the drag, so Enter closed the lists on it while the band showed another, and an arrow scrolled the
       list against the hand. Let go, the list lands, and the keys act on that row. Any held press, moved or not (round
       2 of that read): a glide caught and held chooses nothing until it is let go, so the keys would act on the row
       before the flick. */
    if (drag.current && (e.key === 'Enter' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); return }
    const at = stopGlideAt()
    /* ENTER IS THE WAY BACK TO THE DATES (the design look of 13 Oct 26 — K4; owner D830). It did nothing here, and the
       only way back was to go up to the title and press it again. A row is chosen as it comes into the band, so Enter
       has nothing left to choose: it closes the lists onto that month — the row in the band, a glide stopped part-way
       included. */
    if (e.key === 'Enter') { e.preventDefault(); if (at !== live.current.value) { live.current.value = at; onChange(at) } onEnter(); return }
    /* …AND THE KEYS THAT ARE NOT A LIST'S DO NOTHING HERE (the check's walk of 14 Oct 26). The list is a scrolling box
       that holds the keyboard, so the browser scrolled it for Home, End, Page Up, Page Down and Space by itself — and
       a row left in the band when the scrolling stops IS the choice (settle, above): End ran the years to the foot of
       their window and chose 2086 from 2026, Page Down and Space six years on, each by a key the calendar gives no
       meaning in a list. The arrows move a list one row; a wheel or a finger scrolls it; no other key moves it. */
    if (e.key === 'Home' || e.key === 'End' || e.key === 'PageUp' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); return }
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
    e.preventDefault()
    const to = at + (e.key === 'ArrowDown' ? 1 : -1)
    live.current.value = to
    onChange(to)
    /* the row chosen, in the band, stays where it can be seen in a form with little room (ui/sight.ts) */
    if (ref.current) showCursor(ref.current)
  }

  const rows: ReactNode[] = []
  for (let i = first; i <= base + SPAN; i++) {
    rows.push(
      <div key={i} role="option" id={`${tid}-o${i}`} aria-selected={i === value} className={'dcal-opt' + (i === value ? ' is-at' : '')} onClick={() => onChange(i)}>{label(i)}</div>,
    )
  }
  return (
    <div className="dcal-col" ref={ref} role="listbox" tabIndex={0} aria-label={name} aria-activedescendant={`${tid}-o${value}`}
      data-testid={tid} onScroll={onScroll} onKeyDown={onKey} onWheel={stopGlide} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onLostPointerCapture={onPointerUp} onClickCapture={onClickCapture}>{rows}</div>
  )
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- the app's one date calendar (D796) for every screen: its four kinds (one date, a run, several days, a month only) share one month, one keyboard place, one set of refs and the order its layout effects run in (the slide, the keys put back); split, the kinds could drift apart and that order would move
export function DateCal(p: {
  /** one date (the default), a run of dates, several separate days (the OIL question's "Only some days…" — D923), or
   *  a month only: the calendar opened straight on its month and year lists, which it never leaves (the Inputs and SANS
   *  calendars' title — D1562) */
  mode?: 'one' | 'run' | 'many' | 'month'
  /** a month only: the lists came to rest on this month (1–12) */
  onMonth?: (y: number, m: number) => void
  /** a month only: the choice is made — Enter in a list, or a tap on the title */
  onDone?: () => void
  /** several days: the days turned on */
  picked?: string[]
  /** several days: a tap turned this day on or off */
  onToggle?: (iso: string) => void
  /** the only dates that may be tapped — every other date is faint (several days: the input's non-working days) */
  only?: string[]
  /** one date: the date picked, "" for none */
  value?: string
  /** one date: a tap on a date */
  onPick?: (iso: string) => void
  /** a run: its first and last day ("" for none; one day is the same day twice) */
  from?: string
  to?: string
  /** a run: a tap made it, or began it over */
  onRun?: (from: string, to: string) => void
  /** a run that is FINISHED even when it is one day: the next tap begins a new run, never stretches this one. An input's
   *  own window (ui/RangeCal.tsx) holds its dates this way — a saved input's first tap starts its new dates (D901: kept
   *  as it was) — where a run of one day is otherwise half of one, waiting for its end. */
  finished?: boolean
  /** the Today icon does this instead of going to today's month — "Jump to a date", whose Today goes there at once (D901:
   *  kept as it was) */
  onToday?: () => void
  /** a weekday that stands out (0 = Monday) — "Every Thursday" (D795); every date may still be picked */
  markWd?: number
  /** the first date that may be picked; earlier ones are faint */
  min?: string
  /** the last date that may be picked; later ones are faint — `min`'s mirror in everything (the design look of
   *  13 Oct 26 — L14, owner D830: the Tracker's boxes that refuse a day after today showed tomorrow as pickable) */
  max?: string
  /** the month to open on when no date is picked — a date in it */
  at?: string
  /** today's date; the real one unless a test holds it still */
  today?: string
  /** the prefix of its test ids — a calendar inside a form takes its form's */
  tid?: string
  /** a run said in words beneath, as its form says it */
  foot?: ReactNode
}) {
  const tid = p.tid || 'dcal'
  const run = p.mode === 'run'
  const many = p.mode === 'many'
  const month = p.mode === 'month'
  const picked = new Set(p.picked || [])
  /* the dates that may be tapped, in order — the keyboard steps over the rest to the next of these (below) */
  const onlyList = p.only ? [...p.only].sort() : null
  const only = onlyList ? new Set(onlyList) : null
  const today = p.today || isoToday()
  const from = run ? p.from || '' : p.value || ''
  const to = run ? p.to || p.from || '' : p.value || ''
  const [ym, setYm] = useState(() => ymOf(validIso(from) ? from : validIso(p.at) ? p.at : validIso(p.min) && p.min > today ? p.min : validIso(p.max) && p.max < today ? p.max : today))
  /* a month only: the lists are all there is, from the first frame (D1562) */
  const [lists, setLists] = useState(month)
  /* the month list's own number: it goes round, so it is kept apart from the month it stands for */
  const [mi, setMi] = useState(() => (month ? ym.m - 1 : 0))
  /* the date the keyboard is on (one tab stop for the whole month), and a date to put the keyboard on once drawn */
  const [kb, setKb] = useState<string | null>(null)
  const want = useRef<string | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  /* where the keyboard goes once the lists have opened or closed BY A KEY (K3, K4): into the month list, or back onto
     the dates */
  const wantIn = useRef<'' | 'list' | 'dates'>('')
  const root = useRef<HTMLDivElement>(null)

  const dates = monthDates(ym.y, ym.m)
  const may = (iso: string) => (!p.min || iso >= p.min) && (!p.max || iso <= p.max) && (!only || only.has(iso))
  const step = (by: number) => setYm(({ y, m }) => { const n = y * 12 + (m - 1) + by; return { y: Math.floor(n / 12), m: (n % 12) + 1 } })
  /* THE TITLE OPENS THE LISTS — AND A KEY TAKES THE KEYBOARD INTO THE MONTH LIST (the design look of 13 Oct 26 — K3;
     owner D830). Enter on the title opened them and left the keyboard on the title: a further Tab was needed before an
     arrow did anything. A click made by a key carries no pointer's count (`detail` 0 — how ui/DateBox.tsx tells the two
     apart); a tap or a mouse click moves the keyboard nowhere, as before. Closing them from the title leaves the
     keyboard on the title, as built. */
  const openLists = (e: MouseEvent) => { if (month) { p.onDone?.(); return } setMi(ym.m - 1); if (!lists && e.detail === 0) wantIn.current = 'list'; setLists(v => !v) }
  /* Enter in a list (K4): the dates of the month chosen, with the keyboard back on them — a month only: the choice made */
  const closeLists = () => { if (month) { p.onDone?.(); return } wantIn.current = 'dates'; setLists(false) }
  /* A MONTH ONLY: THE MONTH FOLLOWS THE LISTS AS THEY COME TO REST (D1562 — "the calendar turns to the month as soon as
     the wheels stop"). A list chooses its row only once its scrolling has stopped (Wheel's settle), so a fling through
     the years turns the page behind once, where it lands. Handed over at the choice itself, never by an effect. */
  /* each list changes only its own half, read from the month as it stands NOW — not from the render a list's settle timer
     was set in: two lists settling within a moment of each other (two fingers) would otherwise put back the other's
     choice (the fresh code read of 2 Nov 26) */
  const ymNow = useRef(ym)
  useLayoutEffect(() => { ymNow.current = ym })
  const chooseMonth = (part: { y?: number; m?: number }) => {
    const n = { y: part.y ?? ymNow.current.y, m: part.m ?? ymNow.current.m }
    ymNow.current = n
    setYm(n)
    if (month) p.onMonth?.(n.y, n.m)
  }
  const goToday = () => { if (p.onToday) { p.onToday(); return } setLists(false); setYm(ymOf(today)) }
  /* ESCAPE SHUTS THE LISTS FIRST (owner D1012, 18 Oct 26 — "as recommended"; the design guide's "Escape closes what
     opened last"). A form holding this calendar (the OIL question, an input's own window) hears Escape on the way DOWN
     at the document and closed itself with the lists still open — a waiting swap was then not made. While the lists are
     open the key is the calendar's: heard at the window on the way down, before any form, it shuts the lists and puts
     the keyboard back on the title; the next Escape is the form's again. The floating calendar over a date box does the
     same since D1020 (18 Oct 26): its layer (ui/DateBox.tsx) takes the key from everything behind it, leaves the lists'
     Escape to this listener, and closes itself only on the next press (datebox.test.tsx). */
  /* a month only: the lists never shut — Escape is its layer's, and closes the card (ui/MonthJump.tsx) */
  useStands(() => root.current?.querySelector<HTMLElement>('.dcal-lists') ?? null, lists && !month, () => {
    setLists(false)
    const title = root.current?.querySelector<HTMLElement>('.dcal-title')
    if (title) { title.focus({ preventScroll: true }); showCursor(title) }
  }, { inPlace: true })

  const tap = (iso: string) => {
    if (!may(iso)) return
    setKb(iso)
    /* several days: each tap turns that one day on or off, and nothing else (D923) */
    if (many) { p.onToggle?.(iso); return }
    if (!run) { p.onPick?.(iso); return }
    /* a finished run starts over; one day stretches forward; a tap before it starts over there */
    if (!from || from !== to || p.finished || iso < from) p.onRun?.(iso, iso)
    else p.onRun?.(from, iso)
  }

  /* ONE TAB STOP for the whole month — the date the keyboard was last on, else the picked one, else today, else the
     first that may be picked */
  const firstPick = many ? [...picked].filter(d => d.slice(0, 7) === dates[0].slice(0, 7)).sort()[0] : from
  const stop = [kb, firstPick, today].find(d => !!d && d.slice(0, 7) === dates[0].slice(0, 7) && may(d)) || dates.find(may) || ''
  /* WHAT A KEY MOVES THE KEYS TO COMES WHOLE INTO SIGHT ([CALENDAR-KEYS-UNSEEN], 30 Dec 26; ui/sight.ts). Each place below gives the keys with the
     browser's own scroll off, as that would centre the date and move the page behind; in a low form the arrows then went on to dates behind its
     buttons, and Enter took one unseen. All of them run for a key alone, so a press never moves the form (his D4741) */
  useLayoutEffect(() => {
    const iso = want.current
    if (!iso) return
    const el = grid.current?.querySelector<HTMLElement>(`[data-iso="${iso}"]`)
    if (el) { want.current = null; el.focus({ preventScroll: true }); showCursor(el) }
  })
  useLayoutEffect(() => {
    const to = wantIn.current
    const n = root.current
    if (!to || !n) return
    wantIn.current = ''
    /* back on the dates: the month's one tab stop (the picked date, else today, else the first that may be picked).
       A month with no date that may be picked has none — the keyboard goes to the title rather than to nothing */
    const el = to === 'list'
      ? n.querySelector<HTMLElement>('.dcal-col')
      : n.querySelector<HTMLElement>('.dcal-grid button[tabindex="0"]') || n.querySelector<HTMLElement>('.dcal-title')
    if (el) { el.focus({ preventScroll: true }); showCursor(el) }
  })
  /* …and Tab, which the browser or the window round the calendar moves, from wherever the keys were */
  useEffect(() => (root.current ? followTab(root.current) : undefined), [])
  /* A DATE PRESSED WITH THE MOUSE WHILE AN ARROW IS STILL HELD: the held key's repeats would move the form under the button, and the press would
     miss. So while a press is down on the calendar a repeated key does nothing, and the browser does not scroll the form for it either. Asked of
     the press itself (`:active`), so nothing is kept that could stick */
  const heldUnderPress = (e: KeyboardEvent) => {
    if (e.repeat && root.current?.matches(':active')) { e.preventDefault(); e.stopPropagation() }
  }
  const onKey = (e: KeyboardEvent) => {
    const cur = (e.target as HTMLElement).getAttribute?.('data-iso')
    if (!cur) return
    let to2 = ''
    if (e.key === 'ArrowLeft') to2 = addDays(cur, -1)
    else if (e.key === 'ArrowRight') to2 = addDays(cur, 1)
    else if (e.key === 'ArrowUp') to2 = addDays(cur, -7)
    else if (e.key === 'ArrowDown') to2 = addDays(cur, 7)
    /* HOME AND END ARE THE WEEK'S TWO ENDS — its Monday and its Sunday (D797), into the month beside this one where the
       week crosses a month's end, as the arrows go (the design look of 13 Oct 26 — K1; owner D830; the design guide's
       §2: "Home / End to the week's ends"). Before, nothing moved. */
    else if (e.key === 'Home') to2 = addDays(cur, -weekdayOf(cur))
    else if (e.key === 'End') to2 = addDays(cur, 6 - weekdayOf(cur))
    else if (e.key === 'PageUp' || e.key === 'PageDown') {
      /* the same day of the month before or after — its last day, where that month is shorter. WITH SHIFT, A YEAR
         (K2 — D830): it went one month, and a far date needed the lists. */
      const n = +cur.slice(0, 4) * 12 + (+cur.slice(5, 7) - 1) + (e.key === 'PageDown' ? 1 : -1) * (e.shiftKey ? 12 : 1)
      const md = monthDates(Math.floor(n / 12), (n % 12) + 1)
      to2 = md[Math.min(+cur.slice(8, 10), md.length) - 1]
    } else return
    e.preventDefault()
    /* WHERE ONLY SOME DATES MAY BE TAPPED (`only` — the OIL question's several days), a key that lands on another date goes
       on, the way it was going, to the next one that may be: from a Saturday, → is the Sunday, and the Sunday's → the next
       weekend's Saturday — never stuck on a date it may not stand on. With nothing further that way it stays. */
    /* …except Home and End, which are the WEEK's two ends (K1): there they go to the first, or the last, day of this week
       that takes a tap, between the week's end and the date the keys are on — and stay where they are when there is none.
       Searched "the way it was going", Home from a Sunday whose Monday is faint walked back out of the week (the scenario
       designer's F1, 17 Oct 26). */
    if (onlyList && (e.key === 'Home' || e.key === 'End')) {
      const home = e.key === 'Home'
      const edge = to2
      to2 = (home ? onlyList.find(d => d >= edge && d <= cur && may(d)) : [...onlyList].reverse().find(d => d <= edge && d >= cur && may(d))) || ''
      if (!to2) return
    }
    if (onlyList && !may(to2)) {
      to2 = (to2 > cur ? onlyList.find(d => d >= to2 && may(d)) : [...onlyList].reverse().find(d => d <= to2 && may(d))) || ''
      if (!to2) return
    }
    if (!may(to2)) return
    want.current = to2
    setKb(to2)
    setYm(ymOf(to2))
  }

  /* A SIDEWAYS FINGER ON THE DATES TURNS THE MONTH (owner D800, 13 Oct 26 — "All as recommended": as in the Calendar
     window and on his iPhone's own calendar). The Calendar window's own gesture (ui/sideswipe.ts — touch only, 50px,
     more sideways than up-and-down, the one click that may follow swallowed, so a swipe begun on a date picks
     nothing). On the dates only: the lists are scrolled, not swiped. The month that arrives slides in from that side. */
  const slid = useRef(0)
  useEffect(() => {
    const el = grid.current
    if (!el) return
    return initSideSwipe(el, dir => { slid.current = dir; step(dir) })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the dates are drawn again when the lists close; `step` only sets state
  }, [lists])
  useLayoutEffect(() => {
    const dir = slid.current
    slid.current = 0
    if (dir) slideIn(grid.current, dir)
  }, [ym.y, ym.m])

  const lead = weekdayOf(dates[0])
  const cells: ReactNode[] = []
  for (let i = 0; i < 42; i++) {
    const iso = dates[i - lead]
    if (!iso) { cells.push(<span key={'b' + i} className="dcal-d is-blank" aria-hidden="true" />); continue }
    const wd = i % 7
    const sel = many ? picked.has(iso) : !!from && (iso === from || iso === to)
    const band = !!from && to > from && iso >= from && iso <= to
    const cls = ['dcal-d']
    if (wd >= 5) cls.push('is-we')
    if (p.markWd === wd) cls.push('is-mk')
    if (iso === today) cls.push('is-today')
    if (sel) cls.push('is-sel')
    if (band) cls.push('is-in', iso === from ? 'is-from' : iso === to ? 'is-to' : 'is-mid')
    if (!may(iso)) cls.push('is-out')
    cells.push(
      <button key={iso} type="button" className={cls.join(' ')} data-iso={iso} data-testid={`${tid}-day-${iso}`}
        tabIndex={iso === stop ? 0 : -1} disabled={!may(iso)} aria-pressed={sel}
        aria-label={sayDateY(iso) + (sel ? ', picked' : iso === today ? ', today' : '')}
        onClick={() => tap(iso)}><b>{+iso.slice(8, 10)}</b></button>,
    )
  }

  return (
    <div className={'dcal' + (p.markWd != null ? ' is-marked' : '') + (many ? ' is-many' : '')} ref={root} onKeyDownCapture={heldUnderPress} data-testid={tid} data-month={dates[0].slice(0, 7)} data-today={today} data-min={p.min || undefined} data-max={p.max || undefined}>
      <div className="dcal-hd">
        <button type="button" className={'dcal-title' + (lists ? ' is-open' : '')} data-testid={`${tid}-title`} aria-expanded={lists}
          aria-label={`${MONTHS[ym.m - 1]} ${ym.y} — ${lists ? 'show the dates' : 'choose the month and year'}`} onClick={openLists}>
          {/* the words and their small arrow in one element: the title is a fixed room (the stylesheet's 10em), and its
              keyboard ring goes round THIS — not round the empty room beside the words (L13 — D830) */}
          <span className="dcal-tw"><span className="dcal-my">{MONTHS[ym.m - 1]} {ym.y}</span><i aria-hidden="true">{lists ? '▾' : '›'}</i></span>
        </button>
        {/* the page with today's number — the icon "Jump to a date" has (08-windows-tools.css `.wc-today`) */}
        <button type="button" className="wc-today" data-testid={`${tid}-today`} aria-label="Go to today" title="Go to today" onClick={goToday}>
          <span className="wc-pg"><span className="wc-n">{+today.slice(8, 10)}</span></span>
        </button>
        <span className="dcal-sp" />
        {!lists && <button type="button" className="dcal-nav" data-testid={`${tid}-prev`} aria-label="Previous month" onClick={() => step(-1)}>&#8249;</button>}
        {!lists && <button type="button" className="dcal-nav" data-testid={`${tid}-next`} aria-label="Next month" onClick={() => step(1)}>&#8250;</button>}
      </div>
      {lists ? (
        <div className="dcal-lists" data-testid={`${tid}-lists`}>
          <div className="dcal-band" aria-hidden="true" />
          <Wheel tid={`${tid}-months`} name="Month" value={mi} label={i => MONTHS[mod12(i)]} onEnter={closeLists}
            onChange={i => { setMi(i); chooseMonth({ m: mod12(i) + 1 }) }} />
          <Wheel tid={`${tid}-years`} name="Year" value={ym.y} label={i => String(i)} onEnter={closeLists} onChange={y => chooseMonth({ y })} />
        </div>
      ) : (
        <>
          <div className="dcal-dow" data-testid={`${tid}-dow`} aria-hidden="true">
            {DOW.map((d, i) => <span key={d} className={p.markWd === i ? 'is-mk' : undefined}>{d}</span>)}
          </div>
          <div className="dcal-grid" data-testid={`${tid}-grid`} ref={grid} role="group" aria-label={`${MONTHS[ym.m - 1]} ${ym.y}`} onKeyDown={onKey}>{cells}</div>
        </>
      )}
      {p.foot != null && <div className="dcal-foot" data-testid={`${tid}-foot`}>{p.foot}</div>}
    </div>
  )
}
