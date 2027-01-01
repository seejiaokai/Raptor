// THE "OPEN FOR BIDDING" WINDOW (owner, D1177, D1168, D1169, D1172 — 21 Oct 26; drawn r7-17, r7-17b, r7-18 of the
// overhaul's page and approved with the build plan, D1250). The stages went: the admin opens the days the squadron
// may bid on, here, and nothing is open until he does.
//
//   · THE MONTH BUTTONS (D1168): the period's months, a tap opens a whole month first day to last, a second tap closes
//     it; a month open in part is lit with a dotted edge, and a tap opens it whole. Two rows of six on a phone, one
//     row on a desktop.
//   · A HOLD AND DRAG ACROSS THEM (D1169) opens every month from the first to the one under the finger, in CALENDAR
//     order — never only those the finger crossed (the red team's A7b: on a phone's two rows a finger from MAY to SEP
//     never touches JUL or AUG). A drag that starts on an open month closes instead. A phone arms the drag once the
//     finger has been held, OR at once when it moves mostly sideways (his D1294 — a quick swipe across OCT–DEC picked
//     nothing); a finger that moves mostly up or down scrolls the window and opens nothing; a quick tap stays a tap.
//     ONE command for the whole drag — one Undo, one repaint (the red team's B12).
//   · ONE LINE A STRETCH, its days counted, a calendar icon (never a pencil — D1172) that opens the calendar for exact
//     days; a tap on the line opens the same calendar. "+ Open more dates" opens it for a new stretch.
//   · NOTHING OPEN: "Nothing is open, so bidding is closed." and, once anything was closed, the last open stretch and
//     who closed it (D1177's reading — what a tap on "Bidding closed" shows).
//   · A MEMBER reads it: the same months and lines, lit as they are FOR HIM (from today — D1211), no controls.
//
// Every write is the store's (`openDates`, `closeDates`, `setStretch` — admin only, re-checked there).

import { lwEscCloses } from './lwescape'
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import {
  memberToday, monthSpan, monthState, openFrom, periodMonths, stretchDays, stretchLabel, type OpenStretch,
} from '../engine'
import { closeDates, getState, openDates, setStretch, type OpenResult } from '../state/store'
import { CalIcon } from '../../ui/icons'
import { escHeld } from '../../ui/sheetfocus'
import { carried, holdOf, type Hold } from '../../ui/holds'
import { RangePicker, type Range } from './RangePicker'
import { Sheet, SheetX } from './Sheet'
import { changedBoxes } from './sheetcount'
import { shortSpan } from './dates'
import { usePhone } from './phone'
import { useVersion } from './useStore'

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
/** How long a finger must rest on a month before a drag across months arms (a phone) — the grid's own hold. */
const HOLD_MS = 180

/* G1-1 — the sheet's count (the comment at its `<Sheet>` says what it covers): none while no exact-days calendar is
   drawn or its stretch has gone; else the picked days, one box, against the stretch it opened on, with the war's record
   for a stretch being changed. Kept out of the component so its branches add nothing to the sheet's own. */
function daysCount(editing: OpenStretch | 'new' | null, draft: Range | null, open: OpenStretch[], warId: string) {
  if (editing === null) return { boxes: 0 }
  if (editing !== 'new' && !open.some(s => s.from === editing.from && s.to === editing.to)) return { boxes: 0 }
  const boxes = changedBoxes([draft && { from: draft.from, to: draft.to }], [editing === 'new' ? null : { from: editing.from, to: editing.to }])
  return editing === 'new' ? { boxes } : { boxes, record: { coll: 'lw.war', id: warId } }
}

export function OpenDatesSheet({ onClose }: { onClose: () => void }) {
  useVersion()
  const { period, role, people } = getState()
  const admin = role === 'admin'
  const phone = usePhone()
  /* what this person sees as open: everything for the admin; from today for a member (D1211 — he never bids before it) */
  const open: OpenStretch[] = admin ? period.open : openFrom(period, memberToday())
  const shown = { open }
  const months = periodMonths(period)
  /* A MONTH WHOLLY BEFORE TODAY IS PAST (owner D1265, D1268, 23 Oct 26 — "1 yes" to the drawing): dimmed with the grid's
     small padlock and not pressable, for the admin too; a drag passes over it. Opening a past day changes nothing for
     anyone — a member never bids before today (D1211) and the admin bids there without opening it. Today as the member's
     (D1211's), so the day clock (D1266) moves it at midnight. */
  const today = memberToday()
  const isPast = (ix: number) => { const m = months[ix]; return !!m && m.to < today }
  /* the current month read from TODAY (the fresh read, F1): opened from today it is open, not "open in part" — its days
     before today change nothing — so a second tap closes it rather than trying to open it again */
  const live = <M extends { from: string; to: string }>(m: M): M => (m.from < today && today <= m.to ? { ...m, from: today } : m)
  const [editing, setEditing] = useState<OpenStretch | 'new' | null>(null)
  const [problem, setProblem] = useState('')
  const say = (r: OpenResult) => {
    if (r === 'set' || r === 'unchanged') { setProblem(''); return true }
    setProblem(r === 'outside' ? `Those dates leave ${period.name}, which runs ${shortSpan(period.start, period.end)}.`
      : r === 'backwards' ? 'The end date is before the start date.'
        : 'Only an admin can open or close dates.')
    return false
  }

  /* ---- the month buttons: a tap, or a held drag across them ---- */
  const drag = useRef<{ start: number; cur: number; closing: boolean; armed: boolean; moved: boolean; x: number; y: number; timer: number | null; id: number; by: Hold | null; done: () => void } | null>(null)
  const swallowClick = useRef(false)
  const [span, setSpan] = useState<{ lo: number; hi: number; closing: boolean } | null>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const idxAt = (x: number, y: number): number | null => {
    const el = document.elementFromPoint(x, y)?.closest('[data-month-ix]') as HTMLElement | null
    return el && stripRef.current?.contains(el) ? Number(el.dataset.monthIx) : null
  }
  /* MONTHS BEING SWEPT ARE IN THE HAND (D1581, D2112): Escape lets them go before the window closes, and letting go then opens or closes none */
  const letGo = useRef<(() => void) | null>(null)
  const endDrag = () => {
    const d = drag.current
    if (d?.timer) window.clearTimeout(d.timer)
    d?.done()
    drag.current = null
    letGo.current?.(); letGo.current = null
    setSpan(null)
  }
  const sweep = (d: NonNullable<typeof drag.current>, ix: number) => {
    letGo.current ??= escHeld(endDrag, d.by)
    setSpan({ lo: Math.min(d.start, ix), hi: Math.max(d.start, ix), closing: d.closing })
  }
  /* (the window closed by the keys with months in the hand: letting go then opens or closes none) */
  const ends = useRef(endDrag)
  useLayoutEffect(() => { ends.current = endDrag })
  useEffect(() => () => ends.current(), [])
  /* an armed drag owns the finger: the page must not scroll under it (a listener that can cancel, so not React's) */
  useEffect(() => {
    const el = stripRef.current
    if (!el) return
    const stop = (e: TouchEvent) => { if (drag.current?.armed) e.preventDefault() }
    el.addEventListener('touchmove', stop, { passive: false })
    return () => el.removeEventListener('touchmove', stop)
  }, [])
  const onDown = (e: React.PointerEvent, ix: number) => {
    /* A NEW PRESS ENDS THE SWALLOW (M1's code read — both readers, M1 / F3): a drag released on ANOTHER month sends its
       click to the strip (the two buttons' common parent), and a finger that moved sends none, so the flag set below
       stayed up and ate the next real tap. The click a drag leaves, if any, always comes before the next press. */
    swallowClick.current = false
    if (!admin || e.button !== 0 || isPast(ix)) return
    const closing = monthState(shown, live(months[ix]!)) === 'open'
    const touch = e.pointerType === 'touch'
    const d = { start: ix, cur: ix, closing, armed: !touch, moved: false, x: e.clientX, y: e.clientY, timer: null as number | null, id: e.pointerId, by: holdOf(e), done: () => {} }
    if (touch) d.timer = window.setTimeout(() => { if (drag.current === d && !d.moved) { d.armed = true; sweep(d, ix) } }, HOLD_MS)
    drag.current = d
    /* NO POINTER CAPTURE: captured, a mouse's click went to the strip and never reached the month pressed (the test
       helper's read, 22 Oct 26). The moves bubble to the strip; a release anywhere ends the drag. */
    const end = () => { window.removeEventListener('pointerup', end); if (drag.current === d) onUpRef.current() }
    window.addEventListener('pointerup', end)
    /* (from the press: another window, or a let-go missed, ends it before it has swept too: his D4981, ui/holds.ts) */
    const off = carried(d.by, endDrag)
    d.done = () => { off(); window.removeEventListener('pointerup', end) }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return       // another finger's is not this sweep's
    if (!d.armed) {
      const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y)
      if (dx <= 8 && dy <= 8) return
      /* a phone's finger that moves before the hold: mostly up or down is a scroll of the window — let it go; mostly
         SIDEWAYS is a swipe across the months (his D1294), armed at once from the month first touched. The buttons'
         `touch-action: pan-y` leaves a sideways move to the page, so the browser never takes it for its own. */
      if (dy >= dx) { endDrag(); return }
      if (d.timer) window.clearTimeout(d.timer)
      d.armed = true
      sweep(d, d.start)
    }
    const ix = idxAt(e.clientX, e.clientY)
    if (ix === null || ix === d.cur) return
    d.cur = ix
    d.moved = d.moved || ix !== d.start
    sweep(d, ix)
  }
  const onUp = () => {
    const d = drag.current
    if (!d) return
    if (d.moved) {
      const s = monthSpan(months, d.start, d.cur)
      /* the past months a drag passed over stay as they are (D1268): the span starts at today */
      const from = s && s.from < today ? today : s?.from
      if (s && from && from <= s.to) say(d.closing ? closeDates(from, s.to) : openDates(from, s.to))
      swallowClick.current = true          // the click that follows a drag is not a tap
    }
    endDrag()
  }
  const onUpRef = useRef(onUp)
  useLayoutEffect(() => { onUpRef.current = onUp })
  const tap = (ix: number) => {
    if (swallowClick.current) { swallowClick.current = false; return }
    if (!admin || isPast(ix)) return
    const m = months[ix]!
    /* a month part past opens from today, as a drag across it does (D1268): the days before today change nothing */
    const lm = live(m)
    say(monthState(shown, lm) === 'open' ? closeDates(lm.from, m.to) : openDates(lm.from, m.to))
  }

  /* ---- the calendar for exact days ----
     A picked run is a DRAFT until its button applies it: the calendar reports a one-day run on its first tap and the
     whole run on the second, so applying on every report made only one-day stretches (the test helper's read). */
  const [draft, setDraft] = useState<Range | null>(null)
  const startEdit = (e: OpenStretch | 'new' | null) => { setEditing(e); setDraft(e && e !== 'new' ? { ...e } : null); setProblem('') }
  const applyExact = () => {
    if (!draft) return
    if (editing === 'new') { if (say(openDates(draft.from, draft.to))) startEdit(null); return }
    if (editing && say(setStretch(editing, draft.from, draft.to))) startEdit(null)
  }
  /* ESCAPE PEELS ONE LAYER (M1's walk, A-F2): with the calendar for exact days open, Escape closes the calendar only,
     and the window stays: it stands in the app's one Escape list by itself, so opened again it is the newest. The calendar's own month-and-year lists shut first (D1012, ui/DateCal.tsx). */
  const putAway = useEffectEvent(() => startEdit(null))
  useLayoutEffect(() => (editing ? lwEscCloses(() => document.querySelector<HTMLElement>('[data-testid="open-dates"] .od-apply'), () => putAway(), null, { inPlace: true }) : undefined), [editing])
  const closeExact = () => { if (editing && editing !== 'new' && say(closeDates(editing.from, editing.to))) startEdit(null) }
  const exactFoot = (forNew: boolean) => (
    <div className="od-apply">
      <button type="button" className="dchip approve" data-testid="od-apply" disabled={!draft} onClick={applyExact}>
        {draft ? `${forNew ? 'Open' : 'Save'} ${stretchLabel(draft)}` : 'Pick the first and last day'}
      </button>
      {!forNew && <button type="button" className="dchip del" data-testid="od-close-stretch" onClick={closeExact}>Close these days</button>}
      <button type="button" className="dchip" data-testid="od-cancel" onClick={() => startEdit(null)}>Cancel</button>
    </div>
  )

  const yearOf = (key: string) => key.slice(2, 4)
  const multiYear = months.length > 0 && months[0]!.key.slice(0, 4) !== months[months.length - 1]!.key.slice(0, 4)
  const last = period.lastClosed
  const closedBy = last ? people.find(p => p.id === last.by)?.callsign ?? '' : ''

  return (
    /* G1-1 — WHAT A DOOR WOULD LOSE OF IT (his D3349, D3613 Q-A, Q-B; the survey
       docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md row 12): only the exact-days calendar's
       picked days, one box, against the stretch it opened on (none for a new one), while the calendar is drawn (its
       stretch still open) — a month's tap saves at once (Q-G).
       Its record, a stretch being changed: the one its Save writes in the change stream — the war's own record,
       `lw.war/<id>`, which holds its open dates (state/store.ts lwDecompose, setStretch); none for a new stretch */
    <Sheet testid="open-dates" label="Open for bidding" onClose={onClose} page
      count={daysCount(editing, draft, open, period.id)}>
      <div className="bidsheet-hd">
        <span className="who">Open for bidding</span>
        <span className="dt">{period.name}</span>
        <SheetX testid="open-dates-close" label="Close" />
      </div>
      <div
        ref={stripRef}
        className={`od-months${phone ? ' phone' : ''}`}
        data-testid="od-months"
        role="group"
        aria-label={admin ? 'Months — tap to open or close a month, hold and drag across months' : 'Months open for bidding'}
        onPointerMove={onMove}
        onPointerCancel={endDrag}
        onClick={e => { if (!(e.target as HTMLElement).closest('[data-month-ix]')) swallowClick.current = false }}
        onKeyDown={() => { swallowClick.current = false }}
      >
        {months.map((m, i) => {
          const st = monthState(shown, live(m))
          const inSpan = span && i >= span.lo && i <= span.hi
          const word = `${MON[+m.key.slice(5, 7) - 1]}${multiYear ? ` ${yearOf(m.key)}` : ''}`
          return (
            <button
              key={m.key}
              type="button"
              className={`od-m ${st}${isPast(i) ? ' past' : ''}${inSpan && !isPast(i) ? (span!.closing ? ' sweep-close' : ' sweep-open') : ''}`}
              data-month-ix={i}
              data-testid={`od-month-${m.key}`}
              data-state={st}
              disabled={!admin || isPast(i)}
              aria-pressed={st === 'open'}
              aria-label={`${word} — ${isPast(i) ? 'past' : st === 'open' ? 'open' : st === 'part' ? 'open in part' : 'closed'}`}
              onPointerDown={e => onDown(e, i)}
              onClick={() => tap(i)}
            >
              {word}
            </button>
          )
        })}
      </div>
      <div className="od-lines" data-testid="od-lines">
        {open.length === 0 && (
          <div className="od-none" data-testid="od-none">
            <span>Nothing is open, so bidding is closed.</span>
            {last && (
              <span className="od-last" data-testid="od-last">
                Last open {stretchLabel(last)}{closedBy ? ` · closed by ${closedBy}` : ''}
              </span>
            )}
          </div>
        )}
        {open.map(s => {
          const key = `${s.from}|${s.to}`
          const isEditing = editing !== null && editing !== 'new' && editing.from === s.from && editing.to === s.to
          /* a stretch wholly before today reads "past" in place of its day count (D1268) */
          const past = s.to < today
          const days = past ? 'past' : `${stretchDays(s)} days`
          return (
            <div key={key} className="od-line-wrap">
              <div className={`od-line${past ? ' past' : ''}`} data-testid={`od-line-${s.from}`}>
                {admin ? (
                  <button type="button" className="od-line-go" onClick={() => startEdit(isEditing ? null : s)}
                    aria-expanded={isEditing} aria-label={`${stretchLabel(s)}, ${days} — change its days`}>
                    <span className="od-span">{stretchLabel(s)}</span>
                    <span className="od-days">{days}</span>
                  </button>
                ) : (
                  <span className="od-line-go ro">
                    <span className="od-span">{stretchLabel(s)}</span>
                    <span className="od-days">{days}</span>
                  </span>
                )}
                {admin && (
                  <button type="button" className="od-cal" data-testid={`od-cal-${s.from}`} title="Exact days"
                    aria-label={`Exact days of ${stretchLabel(s)}`} aria-expanded={isEditing}
                    onClick={() => startEdit(isEditing ? null : s)}>
                    <CalIcon />
                  </button>
                )}
              </div>
              {isEditing && (
                <>
                  <RangePicker testid="od-range" min={period.start} max={period.end} value={draft} onChange={setDraft} />
                  {exactFoot(false)}
                </>
              )}
            </div>
          )
        })}
        {admin && (
          editing === 'new' ? (
            <>
              <RangePicker testid="od-new" min={period.start} max={period.end} anchor={open[open.length - 1]?.to ?? period.start} value={draft} onChange={setDraft} />
              {exactFoot(true)}
            </>
          ) : (
            <button type="button" className="od-more" data-testid="od-more" onClick={() => startEdit('new')}>
              + Open more dates
            </button>
          )
        )}
        {problem && <span className="note warn" data-testid="od-problem">{problem}</span>}
      </div>
    </Sheet>
  )
}
