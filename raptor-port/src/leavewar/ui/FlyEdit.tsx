// TYPING ONE REQUIRED FIGURE — straight into its cell (the Inputs / SANS redesign, plan
// docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.3 "Typing one cell"; owner D636, D637).
//
// He asked for the required pilots and WSOs to be typed where they are read — "no sheet to open" (D636). So an admin's
// click on a Required cell puts ONE box over that cell, and FlyRows holds at most one of these at a time: an input in
// every cell of a year would be 730 inputs in a grid whose phone budget is counted in nodes (performance.md §E).
//
//   ON A DESKTOP the box is a real input. Enter saves and goes to the next FLYING day (a weekend, a holiday, an Off
//   day and a no-fly day are passed over — he clicks one of those to type it); Tab saves and goes to the other seat;
//   Shift with either goes back; Esc leaves the cell as it was; an empty box and Enter clears the date's typed figure.
//   A press anywhere else saves what was typed and closes the box, as a text box does everywhere in this app.
//
//   ON A TOUCH SCREEN there is NO input at all — the app shows its own number pad. An 11px input inside a grid cell
//   makes iOS zoom the whole page on focus, and a bar fixed above the phone's own keyboard is unreliable there (the
//   plan's words). So the box over the cell is a plain element showing what the pad has typed, and the phone's
//   keyboard is never called up. Which of the two a click gets is decided by the POINTER that made it (FlyRows keeps
//   the last press's kind) — a laptop with a touch screen gets the pad for a finger and the input for its mouse.
//
// THE STRIP names the row and the day and carries the one choice a single cell has: "This day" (a figure for the date
// itself) or "From <date> on" (a figure that RUNS from it — D637: until a different one is typed later, skipping
// weekends, public holidays, Off days and no-fly days). The choice goes back to "This day" at every cell: a run is
// chosen each time, never carried along by Enter. It is not offered on a weekend, a holiday or an Off day — a run
// never shows there, so the cell would look as if nothing had been saved.
//
// NOTHING CHANGED, NOTHING WRITTEN. Enter over a cell he did not touch is how he walks along the row; were that to
// save, every running figure he passed over would become a figure typed for its date and stop following its run.
//
// Each save is ONE command (state/flyplan.ts setFlyDays / setFlyRun / dropFlyRun, reached through sync.ts) — one Undo
// step. A save the app refuses says why in the strip and keeps the box with what was typed.

import { lwEscCloses } from './lwescape'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { dropFlyRun, flyAnswer, getFlyPlan, setFlyDays, setFlyRun, usePlanVersion, type FlySave } from '../sync'
import { isLwOnScreen } from '../state/screen'
import { dayLabel } from './dates'
/* the Required rows' names (`reqName`, `reqShort`) and `liftAbove`: ui/flyeditparts.ts, shared with the Required panel */
import { liftAbove, reqName, reqShort, type ReqRow } from './flyeditparts'

export interface FlyEditAt { row: ReqRow; iso: string; touch: boolean }
type Seat = 'p' | 'w'

const MAX_DIGITS = 3
const digits = (v: string) => v.replace(/\D/g, '').slice(0, MAX_DIGITS)
/** "Tue 6 Jan" → "6 Jan" */
const dm = (iso: string) => dayLabel(iso).split(' ').slice(1).join(' ')

/** A day a figure is typed along: day or night flying, on no holiday or Off day. Enter and the pad's ‹ › stop only
 *  on these; any other day is typed by pressing its own cell. */
function isFlyingDay(iso: string): boolean {
  const a = flyAnswer(iso)
  return !a.kind && (a.cls === 'day' || a.cls === 'night')
}
/** the next (dir 1) or previous (dir -1) flying day among the DRAWN dates; null at the end of what is drawn */
function stepFlyingDay(dates: readonly string[], iso: string, dir: 1 | -1): string | null {
  for (let i = dates.indexOf(iso) + dir; i >= 0 && i < dates.length; i += dir) if (isFlyingDay(dates[i]!)) return dates[i]!
  return null
}

const cellOf = (at: { row: ReqRow; iso: string }) => document.querySelector<HTMLElement>(`[data-testid="${at.row}-${at.iso}"]`)

/* Bring the cell clear of the frozen columns (and of the number pad) before the box is laid over it. The grid scrolls
   sideways inside `.mx-wrap`; up and down it is the page that scrolls (ui-contracts §The Leave War grid scroller has
   no vertical axis). By a DELTA, so it is right wherever the grid already is — as Matrix's own month jump does. */
function bringIntoView(cell: HTMLElement, padTop: number | null) {
  const wrap = cell.closest<HTMLElement>('.mx-wrap')
  const row = cell.parentElement
  const r = cell.getBoundingClientRect()
  if (wrap && row) {
    const w = wrap.getBoundingClientRect()
    const frozen = row.querySelector<HTMLElement>('.bal')?.getBoundingClientRect().right ?? w.left
    if (r.left < frozen) wrap.scrollLeft -= frozen - r.left + r.width
    else if (r.right > w.right) wrap.scrollLeft += r.right - w.right + r.width
  }
  liftAbove(cell, padTop)
}
/* UP AND DOWN, clear of whatever is docked at the foot of the screen: `liftAbove` (ui/flyeditparts.ts) */
/* the foot of the whole BLOCK the four rows stand in — its last row, which since D674 (8 Oct 26) may be a counter the
   admin has put under Available W */
const footOfBlock = () => document.querySelector<HTMLElement>('[data-testid="fly-row-avail-w"]')?.parentElement?.lastElementChild?.getBoundingClientRect().bottom ?? null

/* held, Enter walks this row's days; only from and through boxes nobody has typed in, so a held key never saves twice and never runs past
   the day after the figure he typed (ui/escape.ts) */
const walkedRow = (row: ReqRow, fresh: boolean, mode: 'day' | 'run') => (fresh && mode === 'day' ? row : undefined)

export function FlyEditor({ at, dates, onMove, onClose }: {
  at: FlyEditAt
  /** the DRAWN dates, in order — Enter walks these */
  dates: readonly string[]
  /** go to another cell; `from` is the cell this editor was opened for, so a late answer cannot move a newer editor */
  onMove: (from: FlyEditAt, row: ReqRow, iso: string) => void
  onClose: (from: FlyEditAt) => void
}) {
  const seat: Seat = at.row === 'req-p' ? 'p' : 'w'
  const planV = usePlanVersion()
  /* what the cell shows — the box opens holding it, selected, so the first key replaces it */
  const shown = () => { const v = flyAnswer(at.iso).req[seat]; return v === null ? '' : String(v) }
  /* read once, as the box opens (a lazy first value — never again on a later paint) */
  const [first] = useState(shown)
  const opened = useRef(first)
  const [text, setText] = useState(first)
  /* on the pad, the first digit REPLACES the figure that was there (what select-all does for the input) — and the figure is
     DRAWN selected until then (D1630), so the look says what the next key will do; typed in on a desktop too: ui/escape.ts */
  const [fresh, setFresh] = useState(true)
  const [mode, setMode] = useState<'day' | 'run'>('day')
  const [err, setErr] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const boxRef = useRef<HTMLElement | null>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const padRef = useRef<HTMLDivElement>(null)
  const a = flyAnswer(at.iso)
  /* a running figure never shows on a weekend, a public holiday or an Off day (D637) */
  const runOk = !a.weekend && !a.kind

  /* a figure changed under the open box (an Undo, another screen): while nothing has been typed, show the new one */
  useEffect(() => {
    const now = shown()
    if (now !== opened.current) { if (text === opened.current) setText(now); opened.current = now }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the plan's version is the only thing that can move it
  }, [planV])

  /* ---- where the box and the strip sit: over the cell; under the block the four rows stand in ---- */
  /* Only while the grid is on screen. As the page is left the grid shrinks to a few months, and this runs before it has
     sized the placeholders standing for the rest: a box read then clamps its sideways place for good ([MSQ-FAULTS-486],
     the first read's row 22, 22 Dec 26). Back on the page, the ordinary paint below lays the box over its cell again. */
  const place = () => {
    if (!isLwOnScreen()) return
    const cell = cellOf(at), box = boxRef.current
    if (!cell || !box) return
    const r = cell.getBoundingClientRect()
    box.style.left = `${r.left}px`; box.style.top = `${r.top}px`
    box.style.width = `${r.width}px`; box.style.height = `${r.height}px`
    const strip = stripRef.current
    if (strip && !at.touch) {
      /* UNDER the four rows — never over the figures he types against — and to the RIGHT of the month buttons, which
         sit in the row just below: a strip lying over them would hide the very buttons D665 was ruled to keep clear
         (where the window is too narrow for both, the strip keeps on the screen and the months lose). Under the whole
         BLOCK, that is: a counter may stand below the four since D674, and the strip must not lie over its figures
         either (found by the browser gate — the strip sat on the row a counter had just been dropped into). */
      const foot = footOfBlock() ?? r.bottom
      const months = [...document.querySelectorAll<HTMLElement>('[data-testid="month-strip"] button')].pop()?.getBoundingClientRect().right ?? 0
      const w = strip.offsetWidth || 420
      strip.style.left = `${Math.max(6, Math.min(Math.max(r.left - 40, months + 8), window.innerWidth - w - 6))}px`
      strip.style.top = `${foot + 6}px`
    }
  }
  useLayoutEffect(() => {
    const cell = cellOf(at)
    if (!cell) { onClose(at); return }
    /* (a save that finishes after the page is left can open the next cell's box: it reads and scrolls nothing there) */
    if (isLwOnScreen()) bringIntoView(cell, at.touch ? padRef.current?.getBoundingClientRect().top ?? null : null)
    place()
    if (!at.touch) { inputRef.current?.focus(); inputRef.current?.select() }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, for the cell this editor was opened for (FlyRows remounts it per cell)
  }, [])
  useLayoutEffect(place)        // a figure saved under it can widen the column: follow on every paint
  useEffect(() => {
    let raf = 0
    const again = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!cellOf(at)) onClose(at); else place() }) }
    window.addEventListener('scroll', again, true)
    window.addEventListener('resize', again)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', again, true); window.removeEventListener('resize', again) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---- the one save ---- */
  const save = (): FlySave | null => {
    const t = text.trim()
    const plan = getFlyPlan()
    if (mode === 'run') {
      if (t === '') return plan.runs[at.iso]?.[seat] !== undefined ? dropFlyRun(at.iso, [seat]) : null
      const now = flyAnswer(at.iso)
      if (now.reqFrom[seat] === 'run' && now.runStart[seat] === at.iso && now.req[seat] === +t) return null
      return setFlyRun(at.iso, { [seat]: +t }, { clearDay: true })
    }
    if (t === opened.current) return null                              // nothing changed: nothing written
    if (t === '') return plan.days[at.iso]?.[seat] !== undefined ? setFlyDays([{ iso: at.iso, [seat]: null }]) : null
    return setFlyDays([{ iso: at.iso, [seat]: +t }])
  }
  const saveThen = (then: () => void) => {
    const done = (r: FlySave) => { if (r.ok) then(); else setErr(r.message || 'This change could not be saved.') }
    const r = save()
    if (!r) { then(); return }
    if (r.pending) void r.pending.then(done); else done(r)
  }
  const step = (dir: 1 | -1) => saveThen(() => {
    const to = stepFlyingDay(dates, at.iso, dir)
    if (to) onMove(at, at.row, to); else onClose(at)
  })
  const otherSeat = () => saveThen(() => onMove(at, at.row === 'req-p' ? 'req-w' : 'req-p', at.iso))
  const finish = () => saveThen(() => onClose(at))

  /* latest handlers for the two document listeners below, which are bound once */
  const live = useRef({ finish, close: () => onClose(at) })
  useLayoutEffect(() => { live.current = { finish, close: () => onClose(at) } })
  useEffect(() => {
    /* An outside press normally saves and closes. The box, the strip and the pad are "inside". Capture phase, so it has
       run before the press reaches a cell that opens its own editor. */
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null
      if (t && typeof t.closest === 'function' && t.closest('.flyedit, .flyedit-strip, .flypad')) return
      // Committing an unfinished pad here would replace the step being undone, or clear Redo.
      // A grey one that only hears a tap (ui/topbits.tsx) takes no step, so the figure is kept, as at any press outside.
      if (at.touch && t?.closest(':is(#undoBtn, #redoBtn):enabled:not([aria-disabled="true"])')) { live.current.close(); return }
      live.current.finish()
    }
    /* Esc leaves the cell as it was, in its turn: the app's one Escape list (lwescape.ts), so never under a newer window, never while
       the Leave War is off screen, and the press goes no further */
    /* (`same`: FlyRows makes this editor anew for each cell, and to the eye it is one pad left up, its keys where they stood. By this name ui/opened.ts
       leaves the pad and the figure box out of a window just opened ignoring a finger's tap: READING D4790, open, its UNASKED says why) */
    const offEsc = lwEscCloses(() => padRef.current ?? boxRef.current, () => live.current.close(), null, { same: 'figure' })
    /* a pinch or Ctrl+scroll begins (Matrix.tsx): the box is left as a press outside it leaves it — the figure kept */
    const onZoom = () => live.current.finish()
    document.addEventListener('pointerdown', onDown, true)
    window.addEventListener('lw-zoomstart', onZoom)
    return () => { document.removeEventListener('pointerdown', onDown, true); offEsc(); window.removeEventListener('lw-zoomstart', onZoom) }
  }, [at.touch])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); step(e.shiftKey ? -1 : 1) }
    else if (e.key === 'Tab') { e.preventDefault(); otherSeat() }
  }
  const press = (k: string) => {
    setErr('')
    const base = fresh ? '' : text
    setFresh(false)
    setText(k === 'back' ? base.slice(0, -1) : digits(base + k))
  }
  /* the choice keeps the typing: a button that took the focus would close the input's caret under him */
  const hold = (e: React.MouseEvent | React.PointerEvent) => e.preventDefault()
  const choice = (
    <span className="flyedit-mode" role="group" aria-label="Apply to">
      <button type="button" className={mode === 'day' ? 'on' : ''} aria-pressed={mode === 'day'} data-testid="fly-edit-day" onMouseDown={hold} onClick={() => setMode('day')}>This day</button>
      <button
        type="button" className={mode === 'run' ? 'on' : ''} aria-pressed={mode === 'run'} data-testid="fly-edit-run" disabled={!runOk}
        title={runOk ? `${reqName(at.row)} on every flying day from ${dayLabel(at.iso)}, until a different figure is typed on a later day` : 'A running figure skips weekends, public holidays and Off days'}
        onMouseDown={hold} onClick={() => setMode('run')}
      >From {dm(at.iso)} on</button>
    </span>
  )
  const label = `${reqName(at.row)}, ${dayLabel(at.iso)}`

  if (at.touch) {
    /* WHAT THE KEYS ARE TYPING, SAID WITHOUT WORDS (D1629, D1630 — his "make it intuitive such that the user knows that they
       don't need to tap"): as the pad opens the figure is highlighted, the way a phone draws a selected value, because the
       next key replaces it; once a key is pressed a typing line follows what is typed, and with nothing typed the line
       stands alone. In the pad's top line, in a box drawn like the cell's own; the cell over the grid (about 20 wide on a
       phone) takes the highlight but not this line, which crowded its figure in the drawing — it keeps the thin caret it
       has drawn since D636 (matrix.css .flyedit.touch::after), hidden while the figure is highlighted. */
    const selected = fresh && text !== ''
    return (
      <>
        <div className={selected ? 'flyedit touch selected' : 'flyedit touch'} ref={el => { boxRef.current = el }} data-testid="fly-edit-touch" aria-label={label}>{selected ? <span className="flysel">{text}</span> : text}</div>
        <div className="flypad" ref={padRef} data-testid="fly-pad" role="group" aria-label={`Number pad — ${label}`}>
          <div className="flypad-hd flyedit-strip" data-testid="fly-edit-strip">
            <b>{reqShort(at.row)}</b>
            <span className="flypad-mid">
              <span className="flypad-day">{dayLabel(at.iso)}</span>
              {/* read out as it changes, for a screen reader: the figure is otherwise only seen */}
              <span className="flypad-fig" data-testid="fly-pad-fig" aria-live="polite">{selected ? <span className="flysel">{text}</span> : <>{text}<span className="flycaret" aria-hidden="true" /></>}</span>
            </span>
            <span className="flypad-nav">
              <button type="button" data-testid="fly-pad-prev" aria-label="Previous flying day" onClick={() => step(-1)}>‹</button>
              <button type="button" data-testid="fly-pad-next" aria-label="Next flying day" onClick={() => step(1)}>›</button>
              <button type="button" className="done" data-testid="fly-pad-done" onClick={finish}>Done</button>
            </span>
            <span className="flypad-apply">{choice}{err && <span className="flyedit-err" data-testid="fly-edit-err" role="alert">{err}</span>}</span>
          </div>
          <div className="flypad-keys">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => <button type="button" key={k} data-testid={`fly-pad-${k}`} onClick={() => press(k)}>{k}</button>)}
            <span />
            <button type="button" data-testid="fly-pad-0" onClick={() => press('0')}>0</button>
            <button type="button" className="back" data-testid="fly-pad-back" aria-label="Delete the last digit" onClick={() => press('back')}>⌫</button>
          </div>
        </div>
      </>
    )
  }
  return (
    <>
      <input
        ref={el => { inputRef.current = el; boxRef.current = el }}
        className="flyedit" data-testid="fly-edit-input" aria-label={label}
        type="text" inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={MAX_DIGITS}
        value={text}
        data-enter-walks={walkedRow(at.row, fresh, mode)}
        /* (onInput: React has no onChange for 8 typed over 8) */
        onInput={() => setFresh(false)}
        onChange={e => { setErr(''); setText(digits(e.target.value)) }}
        onKeyDown={onKeyDown}
      />
      <div className="flyedit-strip desk" ref={stripRef} data-testid="fly-edit-strip">
        <b>{reqName(at.row)}</b><span className="flyedit-day">{dayLabel(at.iso)}</span>
        {choice}
        {err
          ? <span className="flyedit-err" data-testid="fly-edit-err" role="alert">{err}</span>
          : <span className="flyedit-keys"><kbd>Enter</kbd> next day <i>·</i> <kbd>Tab</kbd> the other seat <i>·</i> <kbd>Esc</kbd> leave it as it was</span>}
      </div>
    </>
  )
}
