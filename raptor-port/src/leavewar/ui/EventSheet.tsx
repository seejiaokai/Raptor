// The Event sheet — where an admin writes, ranges, merges, tags and deletes a
// day event (owner, Aug 26: "click on the event and an edit button is at the
// top").
//
// It carries the whole surface the two inline textareas used to be:
//   · open text for the day (or a range);
//   · a range, chosen on the same calendar the bid window uses;
//   · for a range, MERGE (one bar, the default) or REPEAT (the word in each
//     day);
//   · a TAG (off / no-leave / work) for THIS event — held on the event itself
//     and saved with it (owner, 18 Aug 26: "I don't want u to save it as a
//     type"). It used to mint the typed word into the type library; now the
//     library changes only inside Edit types, and a library word still
//     classifies by match when the event carries no tag of its own;
//   · and, behind the "Edit types" button at the top, the whole type library.
//
// The tag never shows as words in the grid; it reads only as colour (Matrix
// paints the column; the word itself goes red for work).
//
// REDRAWN 8 Oct 26 (the Inputs / SANS redesign, plan §3.12; owner D643, D644, D645). Shown the sheet above he asked
// "which one do I click?": it had two rows of near-identical chips — a saved word to insert, and a "Tag" to class
// whatever was typed — with nothing saying which did what. The first view is now:
//   · PRESETS — the squadron's own ready-made events, in their colours, the picked one LIT, then "Other…"; under the
//     row a read-out of a few words for the one fact that changes a decision (whether work on the day earns OIL);
//   · NAME, optional under a preset (the event is then the preset's own name), and ON GRID — the short form the grid
//     prints, suggested from the preset or the name and his to type over;
//   · KIND — Public holiday, Off day, No leave, Work, Note — only under "Other…";
//   · this day / a range, the merge choice, the calendar, Save, Move and Delete: as they were.
// Two rules both readers of the plan asked for, and the tests pin (ui/eventsheet-presets.test.tsx):
//   A. OPENING AN EVENT NEVER CHANGES IT. A preset is lit only when its NAME matches the text AND its kind is the
//      event's real kind (its own tag, else its word's); anything else opens on "Other…" with its real kind lit. A
//      Save with nothing changed writes nothing: THE WINDOW HOLDS HIS OWN TOUCHES ALONE and shows the event as it
//      stands now, and a kind or letters he did not touch are not handed in, so each day of a run keeps its own (D4970).
//   B. "NOTE" IS "NO TAG", AND NO TAG IS NOT NO KIND. An untagged word that matches a preset takes that preset's kind
//      by its name, as it always has — so a name that matches a preset IS that preset: as it is typed the sheet
//      lights it and leaves "Other…", and "Note" can never be paired with a preset's name.
// Save and Delete are each ONE command now (state/store.ts saveEvent / deleteEvent): one Undo step, and a refused
// replacement leaves the event it would have replaced exactly as it was.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  bandAt,
  classifyEvent,
  dayEventKind,
  dayEventShort,
  defKey,
  eventAt,
  EVENT_KINDS,
  EVENT_KIND_WORDS,
  EVENTDEF_STD,
  NO_LETTERS,
  normShort,
  standsAlone,
  shortOf,
  type EventDef,
  updateEventDef,
  type EventKind,
} from '../engine'
import {
  addEventType,
  deleteEvent,
  eventLanding,
  eventsEpoch,
  getState,
  removeEventType,
  resetEventTypes,
  saveEvent,
  stepChangesEvents,
  updateEventType,
  type EventLanding,
  type EventSave,
} from '../state/store'
import { compactSpan } from '../engine/compactspan'
import { RangePicker, type Range } from './RangePicker'
import { Sheet, SheetX } from './Sheet'
import { changedBoxes } from './sheetcount'
import { askSheet, sheetCountAsks } from './sheetask'
import { closingForDoor, type FormCount } from '../../state/guard'
import { CURPAGE } from '../../state/view'
import { AskCard } from '../../ui/AskCard'
import { discardStanding } from '../../ui/discard'
import { backToHisBox } from '../../ui/DiscardCard'
import { oneName } from '../../ui/discard-names'
import { outOfDateSaid } from '../../ui/oilday'
import { holidayOutOfDate } from '../sync'
import { shortSpan } from './dates'
import { useEventFoot } from './eventfoot'
import { DAYS_TAKEN, moveAskWords } from './eventmovewords'
import { useFootNoteGuard } from './gridguard'
import { pressNow } from '../../ui/presses'
import { useVersion } from './useStore'
import './eventsheet.css'

const KIND_LABEL: Record<EventKind, string> = {
  off: 'PH',
  free: 'Off day',
  nolv: 'No leave',
  work: 'Work',
}

/* THE KIND ROW under "Other…" — the four kinds in words, then "Note" (no tag). */
const KIND_ROW: readonly { kind: EventKind | null; label: string }[] = [
  { kind: 'off', label: EVENT_KIND_WORDS.off },
  { kind: 'free', label: EVENT_KIND_WORDS.free },
  { kind: 'nolv', label: EVENT_KIND_WORDS.nolv },
  { kind: 'work', label: 'Work' },
  { kind: null, label: 'Note' },
]
/* THE READ-OUT — a few words for the one fact that changes a decision (D644: every helper sentence went; this stayed).
   Under the Presets row it names the kind too, because a preset's chip shows its NAME ("PH", "SC"); under the Kind
   row the kind is the lit button itself, so only the fact is said. */
const PRESET_READOUT: Record<EventKind, string> = {
  off: 'Public holiday · work on it earns OIL',
  free: 'Off day · no OIL',
  nolv: 'No leave · heads-up only',
  work: 'Working event',
}
const KIND_READOUT: Record<EventKind | 'note', string> = {
  off: 'Work on it earns OIL',
  free: 'No OIL for work on it',
  nolv: 'Heads-up only · never blocks a bid',
  work: 'A working commitment',
  note: 'Just a note · no colour',
}
/* the preset an event of this text and kind IS: its name matches (the fold a kind is matched on) AND its kind is `kind` */
const presetOf = (defs: EventDef[], text: string, kind: EventKind | null): number =>
  defs.findIndex(d => defKey(d.name) === defKey(text) && d.kind === kind)
/* THE EVENT GOES ON ANOTHER ROW: what is in its way, then where Save puts it (his D4950; the words as drawn) */
const otherRowSaid = ({ inWay, line, moves }: EventLanding): string => {
  const at = inWay.map(x => compactSpan(x.from, x.to))
  const why = inWay.length === 1 ? `“${inWay[0]!.text}” is already on ${at[0]}`
    : inWay.length === 2 ? `“${inWay[0]!.text}” is already on ${at[0]} and “${inWay[1]!.text}” on ${at[1]}`
      : `Other events are already on ${inWay.reduce((n, x) => n + Math.round((Date.parse(x.to) - Date.parse(x.from)) / 864e5) + 1, 0)} of these days`
  return `${why}, so Save ${moves ? 'moves' : 'puts'} this event ${moves ? 'to' : 'on'} the Event ${line + 1} row.`
}
const presetNamed = (defs: EventDef[], text: string): number =>
  (defKey(text) ? defs.findIndex(d => defKey(d.name) === defKey(text)) : -1)

/* what either view refuses, and the presets its words were said over: at another list of them the words have had their day */
type Refused = { event: string; types: string; of: readonly EventDef[] }
const stale = (r: Refused): Refused => (r.types && r.of !== getState().eventDefs ? { ...r, types: '' } : r)

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the event window and its presets view share one draft (name, kind, days, scope); split, its hooks and the order its effects run in would move
export function EventSheet({ line, date, to, fresh = false, presets = false, run = false, onClose, onMove, onSaved }: {
  line: number
  date: string
  to?: string
  /** A NEW event from the Events list's "＋ Event" (D1500): opened with nothing picked, on `date`'s month; its Event
   *  row is found at Save — the first one free across the dates picked, as a holiday's is (store.ts holidayPlan). */
  fresh?: boolean
  /** Opened from the Events list's "Edit presets" (D1500): straight onto the presets, whose ‹ and Done go back. */
  presets?: boolean
  /** A RUN OF ONE WORD written into each day (the walk's F1, 29 Oct 26): opened from the Events list's one line for it —
   *  `date` to `to`, on "Repeat each day", so a rename keeps it a word a day and Delete takes every day of it. */
  run?: boolean
  onClose: () => void
  onMove?: (m: { line: number; from: string; to: string }) => void
  /** a NEW event saved: its row and first day (the Events list rings it — the walk's F3) */
  onSaved?: (line: number, from: string) => void
}) {
  useVersion()
  const { period, eventDefs: defs, eventRows } = getState()
  /* HIS OWN UNDO OR REDO, OR A HOLIDAY HE CHANGED IN THE CALENDAR WINDOW (his D4991), CHANGED THE EVENTS BEHIND IT: THE WINDOW CLOSES (his word of 2 Jan 27, "A"; until
     [UNDO-BOXES-FOLLOW] has every window follow, his D4360).
     Its days and its name are those of an event that may be split, moved or gone by then, and Save or Delete took another one: a public holiday lost, a man's leave
     charged. Closed before the screen is drawn, so no press comes between; "Discard what you typed?" came first, before the step (`count.closesAt`). On whichever view:
     the presets too, a press on Undo there taking back what he changed on them. Opened by itself from the Events list ("Edit presets") there is no event under it, and it stays */
  const eventsAt = eventsEpoch(), [openedAt] = useState(eventsAt)
  const closing = useRef(onClose)
  useLayoutEffect(() => { closing.current = onClose })
  useLayoutEffect(() => { if (!presets && eventsAt !== openedAt) closing.current() }, [presets, eventsAt, openedAt])
  // The band (if any) that owns this cell. Editing it means replacing it, so
  // it is captured up front and removed on apply/delete.
  // A DRAG opens the sheet already ranged from the swept span (owner, 27 Aug
  // 26); a plain click leaves `to` undefined and opens on the one day.
  const dragged = to !== undefined && to !== date
  /* …AND IS A NEW EVENT, unless it swept exactly the days of one that is there (his D4950: a save never deletes another event): opened as the event on
     its first day, whichever way the finger went, Save wrote over that one. Settled as the window opens; an event it met stays, like any other in the way */
  const [met] = useState(() => (fresh ? null : eventAt(period, line, date, defs)))
  const exact = dragged && !run && !!met && met.from === date && met.to === to
  const isNew = fresh || (dragged && !run && !exact)
  /* THE EVENT IT WAS OPENED ON, its days read this once and told to Save and Delete: worked out again there, by presets changed in this very window, a part of one holiday was
     taken for the whole, and the rest stood in its own way (the re-walk of 1 Jan 27) */
  const opened = !isNew && met ? { was: met.text, wasFrom: met.from, wasTo: met.to, wasKind: met.kind, wasShort: met.short } : { was: null }
  /* a repeated event swept whole is opened whole, as its one line in the Events list opens it: its title names every day, and Delete took the first alone */
  const whole = run || (exact && !met.band)
  const band = isNew ? null : bandAt(period.bands, line, date)
  const day = isNew ? undefined : period.days.find(d => d.date === date)

  /* THE EVENT AS IT IS SAVED — its text, its own tag and its own short form. Null for an empty cell. Read at every drawing while it is still the one the window was
     opened on, by its name: "Edit presets" in this very window, or an Undo, writes on it (his D4970: engine/presetkeep.ts), and what is written shows by itself. Gone, or
     another in its place, the window goes on showing the one it was opened on. Opening an event never changes it (rule A at the head of this file). */
  const now: { text: string; kind: EventKind | null; short: string | null } | null = band
    ? { text: band.text, kind: band.kind ?? null, short: normShort(band.short) }
    : day?.events[line] ? { text: day.events[line]!, kind: dayEventKind(day, line), short: dayEventShort(day, line) } : null
  const [first] = useState(now)
  const stands = !!now && !!first && defKey(now.text) === defKey(first.text)
  const orig = stands ? now : first
  const [text, setText] = useState(orig ? orig.text : '')
  const [scope, setScope] = useState<'day' | 'range'>(band || dragged || fresh ? 'range' : 'day')
  // A RANGE opens on ONE MERGED BAR (owner, 28 Aug 26 — "can the default
  // selection be one merged bar instead of repeat each day"). A span of days
  // that share a name is nearly always one thing — an exercise, a detachment,
  // a stand-down — so the bar is the shape a scheduler wants; repeating the
  // word into each cell is the exception, and it is one tap away. An existing
  // band already opened merged, so this only changes the fresh-range case (a
  // plain click that is then ranged, or a drag-swept span).
  const [mode, setMode] = useState<'merge' | 'repeat'>(whole ? 'repeat' : 'merge')
  const [range, setRange] = useState<Range | null>(
    fresh ? null : band ? { from: band.from, to: band.to } : { from: date, to: to ?? date },
  )
  const [asOpened] = useState({ text, scope, mode, range })
  const [view, setView] = useState<'event' | 'types'>(presets ? 'types' : 'event')
  /* ONE VIEW COME IN THE OTHER'S PLACE at a press: "Done" stands where Save and Delete come, so pressed twice quickly it saved, or deleted, the event
     (a blind read, 31 Dec 26). What came takes nothing from the second tap (gridguard.ts); to the grid it is one window, so it is told here */
  useFootNoteGuard(view)
  /* …and by the keys the press leaves them on nothing, its button gone: they go to the button that leads back. Asked as the view turns, of the last press
     wherever it was: "‹" by the mouse and its question answered by Enter is the keys' */
  const byKeys = useRef(false)
  const turn = (to: 'event' | 'types') => { byKeys.current = !pressNow(); setRefused(r => ({ ...r, types: '' })); setView(to) }
  useLayoutEffect(() => {
    if (!byKeys.current) return
    byKeys.current = false
    document.querySelector<HTMLElement>(`[data-testid="${view === 'types' ? 'types-back' : 'event-edit-types'}"]`)?.focus({ preventScroll: true })
  }, [view])
  /* WHY SOMETHING WAS NOT SAVED, each view its own: a refusal of "Edit presets" is about a preset, never said above the event's Save, and goes as that view is left;
     the event's waits behind it, for a look at the presets puts nothing right. What is said of the presets is said over them as they stood (`of`): at their next
     change it goes, "PH is already an event type" with that PH deleted, reset or undone away, and never comes back by itself. TAKEN AWAY, never only hidden, and never under a
     press (`tell`, below): hidden as the presets changed, it went from under a mouse held on Done, and Done moved (2 Jan 27) */
  const [refused, setRefused] = useState<Refused>({ event: '', types: '', of: defs })
  const says = useRef(0)
  const setProblem = (why: string) => { says.current++; setRefused(r => ({ ...r, [view]: why, ...(view === 'types' ? { of: getState().eventDefs } : {}) })) }
  const problem = refused[view]
  /* THE PRESETS' WAY BACK — to the event, or, opened from the Events list's "Edit presets", to the list (the code read's
     R3 and its fix read, 29 Oct 26). A name or short form is saved as its box loses focus, and the press that leaves is
     usually what takes the focus; from the list, the window used to close over a refusal and the rename was lost with no
     word. Now:
     - a refusal caused by the press that leaves (Done, ‹, the backdrop, Escape) holds the presets open ONCE, so its
       sentence is read — a refusal met earlier, already on view, never holds a later press;
     - a box still being typed in when the window is left (an iPhone keeps the focus there when Done is tapped) is saved
       — or refused — first, not dropped;
     - the sentence comes, and goes, only once the press has finished: drawn at the press, it grew the window under the pointer,
       Done moved 23px, and the release fell on the sentence (the press lost; three presses to leave). A PRESS LASTS UNTIL ITS
       CLICK: a mouse leaves the box as it goes down, a finger only after it is lifted, just before the click (the re-walk of 1 Jan 27). */
  const typesErr = useRef('')
  const leaving = useRef(false)
  const pressing = useRef(false)
  /* what the box left in this press has to say, until the press is over */
  const waits = useRef<(() => void) | null>(null)
  useEffect(() => {
    if (view !== 'types') return
    let t = 0
    /* (and with it the press's own hold: one that closed nothing holds no later press, nor "Discard") */
    const tell = () => { const w = waits.current; waits.current = null; w?.(); setRefused(stale); typesErr.current = ''; leaving.current = false }
    /* ESCAPE IN A BOX PUTS ITS OLD WORDS BACK FIRST, and only the next one closes: the app's one list (ui/sheetfocus.ts, `data-stands`) tells the box so. Left to the
       window's close, half a name was saved as it went, and every event of that preset with it */
    const revert = (e: Event) => { const box = e.target as HTMLInputElement; if (box.matches('[data-saves-itself]')) box.value = box.dataset.stands ?? '' }
    document.addEventListener('lw-revert', revert, true)
    const down = (e: PointerEvent) => {
      clearTimeout(t)
      pressing.current = true
      /* a press of its own: a refusal the last one met, dragged off Done before it was one, holds nothing */
      typesErr.current = ''
      const on = e.target as HTMLElement | null
      // a press on ‹ / Done, or anywhere outside the window (the backdrop), is a press that leaves
      leaving.current = !!on && (!!on.closest('[data-testid="types-done"], [data-testid="types-back"]') || !on.closest('[data-testid="event-types-sheet"]'))
    }
    const over = () => { clearTimeout(t); pressing.current = false }
    const gone = () => { over(); tell() }
    /* (lifted, and no click follows: a swipe, or dragged off what it began on. Counted from the lift, never from the box being left: a mouse held on Done for longer than that
       met the sentence coming or going, and Done moved from under it, 2 Jan 27) */
    const up = () => { clearTimeout(t); t = window.setTimeout(gone, 700) }
    /* (said once the click has been heard by what was pressed, so a question it raises is standing by then: as it leaves the page, or, where something stopped it on the
       way, straight after) */
    const click = () => { over(); t = window.setTimeout(tell) }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('pointerup', up, true)
    document.addEventListener('pointercancel', gone, true)
    /* (at the window, before anything acts on it: a tap outside leaves the box itself, inside its own click, where a finger has not — Sheet.tsx blurIn) */
    window.addEventListener('click', click, true)
    window.addEventListener('click', tell)
    return () => {
      over()
      waits.current = null
      document.removeEventListener('lw-revert', revert, true)
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('pointerup', up, true)
      document.removeEventListener('pointercancel', gone, true)
      window.removeEventListener('click', click, true)
      window.removeEventListener('click', tell)
    }
  }, [view])
  /* THE BOX LEFT BY THE PRESS THAT ASKS "DISCARD WHAT YOU TYPED?" (23 Dec 26): the sentence waits for his answer. Keep editing
     shows it, for the name is back as it was; Discard closes the window, and nothing is said while he signs out (D2825).
     `still`: would it be refused now? The very press may have deleted what was in its way, and then there is nothing to say (the old words stand in the box; what he typed
     is not saved behind him: it would rename every event of that name) */
  const sayProblem = (err: string, still?: () => boolean) => {
    if (err && still && !still()) return
    const card = err ? discardStanding() : null
    if (!card) { setProblem(err); return }
    /* (the question holds the window: a second hold on top of his "Discard" would keep it open) */
    typesErr.current = ''
    void card.done.then(gone => { if (!gone && (!still || still())) setProblem(err) })
  }
  /* show a box's refusal, or take it away: at once, or — mid-press — once the press is over (`gone`, `click`, above), so nothing moves under the pointer. The last
     box left speaks alone, and one that saved takes nothing away that the press itself has said since (＋ with no name) */
  const showProblem = (err: string, still?: () => boolean) => {
    const said = says.current
    waits.current = pressing.current ? () => { if (err || said === says.current) sayProblem(err, still) } : null
    if (!pressing.current) sayProblem(err, still)
  }
  /* (no press going on: a button's own click, Undo, the keys) */
  useLayoutEffect(() => { if (view === 'types' && !pressing.current) setRefused(stale) }, [view, defs])
  const stillRefused = (name: string, patch: Partial<EventDef>, err: string | null) => () => {
    const now = getState().eventDefs
    return updateEventDef(now, now.findIndex(x => x.name === name), patch) === err
  }
  const boxDone = (err: string | null | undefined, still?: () => boolean) => {
    /* A DOOR GOING THROUGH (step KR — his D2825; the plan §3, Astra 6): a refused name is dropped silently, its box already
       put back, and the window is not held for a sentence nobody is left to read (state/guard.ts closingForDoor) */
    if (closingForDoor()) { typesErr.current = ''; return }
    typesErr.current = err && leaving.current ? err : ''
    showProblem(err ?? '', still)
  }
  const heldOnce = (): boolean => {
    // a box still holding what is being typed: saved (or refused) first, as a press that leaves
    const a = document.activeElement as HTMLElement | null
    if (a && a.tagName === 'INPUT' && a.closest('[data-testid="event-types-sheet"]')) { leaving.current = true; a.blur() }
    const hold = !!typesErr.current && !closingForDoor()
    leaving.current = false
    typesErr.current = ''
    return hold
  }
  const typesBack = () => {
    if (heldOnce()) return
    if (presets) onClose(); else turn('event')
  }
  /* (a press outside, or Escape, closes the whole window from an event: over the reason, unread, until 2 Jan 27) */
  const typesClose = () => { if (presets) typesBack(); else if (!heldOnce()) onClose() }

  // THIS event's own tag (owner, 18 Aug 26 — "I don't want u to save it as a
  // type"). Tapping a tag used to write the typed word into the squadron's
  // type library; now the tag is held here and saved ON the event. It starts
  // as whatever instance tag the event already carries; the EFFECTIVE tag the
  // buttons light is that, or failing it the library's word match — so "PH"
  // still reads as an off day without anyone tagging it again.
  /* WHAT IS PICKED. `pressed` is his own choice — a preset's place in the list, "Other…", or nothing yet; `otherKind`
     is the kind lit in the Kind row (null = Note). Until he presses (`hisPress`, `hisKind`) both are the event's, as it stands now. What the sheet SHOWS as picked is worked out from those and the
     Name, because a name that matches a preset IS that preset (rule B):
       · "Other…" with a kind chosen holds, whatever the name — that is how a "PH" is tagged Off day;
       · else a name that matches a preset lights that preset;
       · else his own choice — and a name typed with nothing chosen is "Other…", a note.
     An existing event starts on the preset it IS (name and kind both), else on "Other…" with its real kind. */
  const kindOf = (e: typeof orig) => (e ? (e.kind ?? classifyEvent(defs, e.text)) : null)
  const startsOn = (e: typeof orig) => (!e || presetOf(defs, e.text, kindOf(e)) >= 0 ? null : 'other' as const)
  const startedOn = startsOn(orig)
  const [hisPress, setPressed] = useState<number | 'other' | null>(null)
  const pressed = hisPress ?? startedOn
  const [hisKind, setOtherKind] = useState<EventKind | null | undefined>(undefined)
  const otherKind = hisKind !== undefined ? hisKind : kindOf(orig)
  const named = presetNamed(defs, text)
  const pickFor = (name: string, press: number | 'other' | null, kind: EventKind | null): number | 'other' | null => {
    const at = presetNamed(defs, name)
    return press === 'other' && kind !== null ? 'other'
      : at >= 0 ? at
        : typeof press === 'number' ? (press < defs.length ? press : null)
          : press ?? (name.trim() ? 'other' : null)
  }
  const pick = pickFor(text, pressed, otherKind)
  const preset = typeof pick === 'number' ? defs[pick]! : null
  /* the event's text as it would be saved: the Name, else the picked preset's own name */
  const textNow = text.trim() || (preset ? preset.name : '')

  /* ON GRID. Until he types in the box it shows the SUGGESTION — the preset's short form, or one from the name's
     initials — and follows the Name; once typed it is his and is no longer re-suggested (an emptied box is "none
     typed": the suggestion prints anyway). An event's own saved short form counts as typed — but not one that is what the
     app would suggest: an event left by its preset carries those (engine/presetkeep.ts), and another name has its own. */
  const ownLetters = (e: typeof orig) => (e?.short && e.short !== shortOf(defs, e.text, null) ? e.short : '')
  /* (the letters it would take onto ANOTHER name: settled once, as the window opens, never worked out again from presets changed behind it) */
  const [carry] = useState(() => {
    /* …nor the standard preset's own for the name it stands under, on an event its preset left behind (OFF on an old Off day: an old PH's were re-suggested, its were not),
       nor the dot, which is no letters at all. (A squadron's own preset, gone from the list, leaves nothing to tell its letters from his) */
    const own = ownLetters(first)
    return own === NO_LETTERS || (first && standsAlone(first) && EVENTDEF_STD.some(d => defKey(d.name) === defKey(first.text) && own === shortOf([d], d.name, null))) ? '' : own
  })
  const [grid, setGrid] = useState('')
  const [gridTyped, setGridTyped] = useState(false)
  /* (what it would show untouched, on the event and the presets as they stand now: what is written on either behind the window is no change of his) */
  const openPick = pickFor(asOpened.text, startedOn, kindOf(orig))
  const openName = asOpened.text.trim() || (typeof openPick === 'number' ? defs[openPick]!.name : '')
  const [addBoxes, setAddBoxes] = useState(0)
  // "‹" back to the event (G1-fix2 item 8): asks only for the add row's own count, the card at "‹"
  const askTypesBack = (at: HTMLElement) => {
    const panel = at.closest<HTMLElement>('.bidsheet')
    if (!panel || !sheetCountAsks({ boxes: addBoxes })) { typesBack(); return }
    void askSheet(panel, at, { boxes: addBoxes }).then(go => { if (go) typesBack() })
  }
  const hint = shortOf(defs, textNow, null)
  const suggestion = hint === '•' ? '' : hint

  /* THE KIND SAVED ON THE EVENT. Under "Other…": the kind lit there (Note = none). Under a preset: its kind, saved
     on the event itself when the name is the event's own ("National Day" under PH) so the name need not match a
     library word; with the preset's own name the event carries no tag and follows its preset, as a typed "PH"
     always has. UNTOUCHED — its name stands, and the window shows for its kind what it shows untouched — it is not
     handed in, and each day keeps what it stores (`undefined`; where the day is gone from under the window, what it had goes with the save: `opened`). */
  const sameText = !!orig && defKey(orig.text) === defKey(textNow)
  const kindAsIs = sameText && pick === openPick && (pick !== 'other' || otherKind === kindOf(orig))
  const kindSaved: EventKind | null | undefined = kindAsIs ? undefined : !preset ? otherKind
    : defKey(textNow) !== defKey(preset.name) ? preset.kind : null
  /* A PUBLIC HOLIDAY ON DAYS ALREADY PUBLISHED is said before Save, in the Holidays form's own sentence (his D4740): those
     that went out as a working day or an Off day earn their crews no OIL until they are published again. Read from what Save would
     write and from nothing else: the days it would make a public holiday, each by the kind written on THAT day (`eventLanding`; asked once of the day the window was
     opened on, it named a day that Save left a working one: the code reads of 2 Jan 27); no name yet, nothing would be saved. Its own squadron's days alone (D2195 —
     holidayOutOfDate). A line, never a question: Save is not held by it: `days`, below. */
  /* THE SHORT FORM SAVED ON THE EVENT: what he typed in "On grid"; under another name, untouched, the letters it takes
     there (`carry`), else none — it then prints its preset's or one from its name, and follows them if they change.
     Untouched while its name stands, put back to what the box showed, or emptied where that changes nothing it shows, it is not
     handed in: written, the letters of its own preset made it an event that no longer follows it (his D4971). */
  const own = !orig ? null : sameText ? orig.short : (carry || null)
  const letters = gridTyped ? grid.trim() || hint : own ?? hint, openLetters = orig?.short ?? shortOf(defs, openName, null)
  const lettersAsIs = !gridTyped || (sameText && letters === openLetters) || (grid.trim() === '' && (!own || own === hint))
  const short: string | null | undefined = !lettersAsIs ? grid : sameText ? undefined : own
  /* WHAT CLOSING IT WOULD LOSE: ONE CHANGE ASKS (his D4992, for this window alone), and it is a yes or no, never a count of boxes: the count missed a name in
     other capitals, and each cure of it missed another road ([EVENT-WINDOW-LEADS] 63). Changed is what differs from the window untouched: the name Save would
     write, letter for letter; the preset lit, or "Other…"; the kind under it; the letters to print; the days, and, for a range alone, its dates and its shape
     (under "This day" they are not saved). So what is put back is no change, nor is what the app fills in or the presets bring. */
  const kindNow = preset ? preset.kind : pick === 'other' ? otherKind : null
  const openKind = typeof openPick === 'number' ? defs[openPick]!.kind : openPick === 'other' ? kindOf(orig) : null
  /* (row by row, so a question can say what is not saved. The kind is the one that takes effect, a preset's too: with the same one lit it differs under "Other…"
     alone, so it asks nothing of its own. `letters` is no row: the letters shown change by themselves with the name, and it says whether any of his own would be saved) */
  const differs = {
    name: textNow !== openName, lit: pick !== openPick, kind: kindNow !== openKind, grid: letters !== openLetters, letters: !lettersAsIs && (letters !== openLetters || letters !== (own ?? hint)),
    days: scope !== asOpened.scope || (scope === 'range' && changedBoxes([mode, range], [asOpened.mode, asOpened.range]) > 0),
  }
  const changed = differs.name || differs.lit || differs.kind || differs.grid || differs.days
  /* TWO FORMS, each asked about on its own (D3413 144 A): the event, still at risk while its presets show, and their ＋ row, which asks from two boxes. A
     preset's own boxes save as they are left: never counted (D3613 Q-G). `closesAt`: an Undo or Redo that changes the events closes both; the presets opened by
     themselves stay. The event's `record` is the war's own, which its Save writes; none for a new one.
     THE NAME EACH IS GIVEN on that question is read as it is asked, for a page change does not draw this again. On the Leave War, the window's own: its head says it
     (none given), but the presets' head does not say the event's. From another page that says nothing ("Event 1"), so there it is given in full, by the name and dates
     it was opened with, never what he typed; and so always from the Calendar window, whatever page is shown (`fullName`). */
  const nameOf = (form: 'event' | 'types', full: boolean): string | undefined => {
    if (form === 'types') return full ? 'Leave War event presets' : undefined
    if (!full) return view === 'event' ? undefined : fresh ? 'New event' : `Event ${line + 1}`
    const days = asOpened.range ? `, ${compactSpan(asOpened.range.from, asOpened.range.to)}` : ''
    return (first ? `Leave War event: ${oneName(first.text)}` : 'New Leave War event') + days
  }
  const elsewhere = () => CURPAGE !== 'leavewar'
  const closesAt = presets ? {} : { closesAt: stepChangesEvents }
  const count: FormCount = {
    boxes: addBoxes, always: !presets && changed,
    parts: [
      ...(presets ? [] : [{ boxes: 0, always: changed, ...(orig ? { record: { coll: 'lw.war', id: period.id } } : {}), ...closesAt, fullName: nameOf('event', true), get name() { return nameOf('event', elsewhere()) } }]),
      ...(view === 'types' ? [{ boxes: addBoxes, ...closesAt, fullName: nameOf('types', true), get name() { return nameOf('types', elsewhere()) } }] : []),
    ],
    /* (Undo and Redo, in reach over the window on a phone or a tablet, stop at a reason not yet read, as Done does) */
    ...(view === 'types' ? { holds: heldOnce } : {}),
  }
  /* ONE DRAFT for what the window says and for Save alike: one day picked saves as that day, a run as the merge or repeat chosen; null with no dates yet.
     The row is the writer's to settle (state/store.ts eventPlan): a new event from the list has none, an event that meets another gets a free one */
  const draft = ((): EventSave | null => {
    if ((fresh || scope !== 'day') && !range) return null
    const oneDay = fresh && range!.from === range!.to
    return {
      line: fresh ? 0 : line, anyRow: fresh, ...opened, date: fresh ? range!.from : date,
      scope: scope === 'day' || oneDay ? 'day' : mode, from: range?.from, to: range?.to, text: textNow, kind: kindSaved, short,
    }
  })()
  /* the writer's own answer (`eventLanding`): none where it would refuse the place. A box to put right — a short form that is none — does not silence
     what is said: the same Save goes through a moment later on the same days and row */
  const landing = eventLanding(draft), otherRow = landing?.inWay.length ? otherRowSaid(landing) : ''
  const days = landing?.holidays, written = new Set(days)
  const outOfDate = days?.length ? outOfDateSaid(holidayOutOfDate(days[0]!, days[days.length - 1]!).map(x => ({ ...x, days: x.days.filter(iso => written.has(iso)) }))) : ''

  /* A REFUSAL GOES AT THE NEXT CHANGE, as in the Holidays form ([EVENT-WINDOW-LEADS] 8; the walk of 1 Jan 27): of a box, the dates, or the events, rows and presets
     behind the window. D4951's words say "pick other dates", and stood on beside an amber line that says Save will work. Never shown again by itself */
  const asked = [JSON.stringify(draft), pick, text, grid, period, eventRows, defs]
  const [askedAt, setAskedAt] = useState(asked)
  if (asked.some((v, i) => v !== askedAt[i])) {
    setAskedAt(asked)
    if (refused.event) setRefused({ ...refused, event: '' })
  }

  /* SAVE IS HELD AT THE WINDOW'S FOOT, and what is said stands just above it, always (his D4747): why, and what is measured for it, is eventfoot.ts and
     eventsheet.css `.evfoot`. `tries`: a Save refused again for the same reason shows its reason again, whatever was swiped */
  const said = useRef<HTMLDivElement>(null)
  const [tries, setTries] = useState(0)
  useEventFoot(said, `${otherRow}|${outOfDate}|${problem}|${tries}`, !!problem, view === 'event')

  /* "MOVE…" WITH SOMETHING NOT SAVED ASKS FIRST (his D4993, D4994): the card hangs from it, in this window, so it goes with it. Every part not saved is named, by what Save would
     write (eventmovewords.ts). "Save and move" is Save itself and then the move, from where the event was SAVED; not offered where the save leaves a word repeated on several
     days, for a move takes one day or one bar. Judged by what is picked: one day of a repeated event is that day (his D4920) */
  const [moveAt, setMoveAt] = useState<HTMLElement | null>(null)
  const goMove = (m: { line: number; from: string; to: string }) => { onClose(); onMove?.(m) }
  const moveAsSaved = () => goMove({ line, from: band ? band.from : date, to: band ? band.to : date })
  const firstDay = scope === 'day' ? date : range?.from, lastDay = scope === 'day' ? date : range?.to
  const repeats = scope === 'range' && mode === 'repeat' && firstDay !== lastDay
  const sameDays = firstDay === asOpened.range?.from && lastDay === asOpened.range?.to
  const moveWords = () => moveAskWords(orig?.text ?? '', {
    name: !differs.name ? null : textNow ? 'new' : 'emptied', kind: differs.kind && pick !== null, pick: differs.lit && !differs.name && !differs.kind, letters: differs.letters,
    days: !differs.days ? null : !sameDays ? (firstDay === lastDay ? 'day' : 'days') : { button: scope === 'day' ? 'This day' : mode === 'repeat' ? 'Repeat each day' : 'One merged bar' },
  }, repeats)
  const keepEditing = () => { backToHisBox([moveAt?.closest<HTMLElement>('.bidsheet') ?? null], moveAt); setMoveAt(null) }

  /* what the window itself still asks for before a save, '' where nothing */
  const unready = (): string => {
    if (pick === null) return 'Pick a preset, or type a name.'
    if (pick === 'other' && !text.trim()) return 'Type a name for it.'
    /* rule B, kept at the save as well as on screen: "Note" is never paired with a preset's name */
    if (pick === 'other' && kindSaved === null && named >= 0) return `“${defs[named]!.name}” is a preset — pick it above, or choose its kind here.`
    if (fresh && !range) return 'Pick its day — or its first and last day — on the calendar.'
    return !draft || (scope !== 'day' && !range) ? 'Pick the dates first.' : ''
  }
  /* SAVE WOULD CHANGE NOTHING (the preset of the very kind it has, one day "repeated" over itself): "Move…" has nothing to ask about and moves it as it stands (his D4993:
     nothing changed, no question). Asked, "Save and move" saved nothing, and the second of the two presses of Undo he was told of took back something older */
  const nothingToSave = !!landing && landing.idle && !landing.taken.length && !unready()

  const apply = (move = false) => {
    setProblem('')
    setTries(n => n + 1)
    const why = unready()
    if (why || !draft) return setProblem(why)
    /* A DAY PICKED ALREADY HOLDS THIS SAME EVENT, another of it (`taken`, state/store.ts): Save leaves that one event there (D4950), and "Save and move" would carry away one nobody
       had opened. Refused before anything is saved (his D4993: a refused save moves nothing and the window says why), in the move's own words */
    if (move && landing?.taken.length) return setProblem(DAYS_TAKEN)
    const r = saveEvent(draft)
    if (!r.ok) return setProblem(r.message)
    if (fresh && landing) onSaved?.(landing.line, range!.from)
    if (!move || !landing || !firstDay) return onClose()
    /* (its row as worked out before the save: asked now, the event would stand in its own way. Its days as they stand after it: saved as a bar, that bar) */
    const bar = bandAt(getState().period.bands, landing.line, firstDay)
    goMove({ line: landing.line, from: bar?.from ?? firstDay, to: bar?.to ?? firstDay })
  }

  const del = () => {
    /* a run of one word (F1): every day of it, in one command — an empty word written over the run */
    if (whole && to && to !== date) saveEvent({ line, date, scope: 'repeat', from: date, to, text: '', kind: null, ...opened })
    else deleteEvent(line, date)
    onClose()
  }

  /* Press a preset: it is the pick. A Name that was ANOTHER preset's own name goes with that preset — it was never
     a name of this event's own. */
  const pressPreset = (i: number) => {
    setProblem('')
    if (named >= 0 && named !== i) setText('')
    setPressed(i)
    setOtherKind(null)
  }
  /* Press "Other…": the Kind row opens on the kind the event has NOW (a preset's kind is carried in, lit), so a "PH"
     can be given another kind there; choosing Note for a preset's name hands it back to its preset (rule B). */
  const pressOther = () => {
    setProblem('')
    const carried = pick === 'other' ? otherKind : preset ? preset.kind : null
    setOtherKind(carried)
    setPressed('other')
  }
  /* Choose a kind in the Kind row; the one already lit, pressed again, goes back to Note. */
  const pressKind = (k: EventKind | null) => {
    setProblem('')
    setOtherKind(k !== null && k === otherKind ? null : k)
  }

  if (view === 'types') {
    return (
      <Sheet testid="event-types-sheet" label="Event presets" onClose={typesClose} count={count}>
        <div className="bidsheet-hd">
          <span className="who">PRESETS</span>
          <span className="dt">name · on grid · kind</span>
          {/* "‹" ASKS AS A ✕ DOES (G1-fix2 item 8 — the second reads' Fable F4, Opus F7). Opened by itself, "‹" is this window's
              only head control and closes the window: THE COORDINATOR'S READING — "‹" is that window's ✕, so it is the
              window's own guarded close (his D3413 140 A: ✕ asks on every window), which asks at two boxes and closes by the
              window's own close, typesBack. Opened from an event it goes back to the event, the event's draft kept: it asks
              only for the add row's own count, the card at "‹". "Done" stays quiet (a Cancel, D3413 140 A) */}
          {presets
            ? <SheetX key="back" testid="types-back" label="Back" glyph="‹" />
            : (
              <button key="back" className="x" data-testid="types-back" aria-label="Back"
                onClick={e => askTypesBack(e.currentTarget)}>
                ‹
              </button>
            )}
        </div>
        <div className="evtypes">
          {/* Keyed by the type's NAME, not its index (bug sweep, 18 Aug 26).
              The name field is uncontrolled (defaultValue, applied once on
              mount), so an index key let a mid-list delete shift the array
              under the same DOM inputs: the row then showed a stale name and
              blurring it renamed the WRONG type. Keying by the stable name
              keeps each row bound to its own type across a delete — the same
              fix the personnel-label input (key={val}) already uses. Names are
              unique by the store's own refusal of a duplicate. */}
          {defs.map((d, i) => (
            <div className="evtype" key={d.name} data-testid={`evtype-${i}`}>
              <input
                className="evtype-name"
                data-saves-itself
                data-stands={d.name}
                defaultValue={d.name}
                aria-label={`Name of event type ${i + 1}`}
                data-testid={`evtype-name-${i}`}
                onBlur={e => {
                  const patch = { name: e.target.value }, err = updateEventType(i, patch)
                  boxDone(err, stillRefused(d.name, patch, err))
                  if (err) e.target.value = d.name
                }}
                onKeyDown={e => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              />
              {/* ITS SHORT FORM — what the grid prints for an event of this name (D645). Uncontrolled like the name,
                  and keyed by the saved value so a Reset or a refused edit shows what is really stored. Emptied, the
                  preset carries none and its events print one from the name. */}
              <input
                className="evtype-short"
                data-saves-itself
                data-stands={d.short ?? ''}
                key={d.short ?? ''}
                defaultValue={d.short ?? ''}
                maxLength={3}
                placeholder={shortOf([], d.name, null)}
                aria-label={`What the grid prints for ${d.name}`}
                data-testid={`evtype-short-${i}`}
                onBlur={e => {
                  const patch = { short: e.target.value }, err = updateEventType(i, patch)
                  boxDone(err, stillRefused(d.name, patch, err))
                  if (err) e.target.value = d.short ?? ''
                }}
                onKeyDown={e => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              />
              <div className="evkinds">
                {EVENT_KINDS.map(k => (
                  <button
                    key={k}
                    className={`evkind ${k}${d.kind === k ? ' on' : ''}`}
                    data-testid={`evtype-kind-${i}-${k}`}
                    aria-pressed={d.kind === k}
                    onClick={() => setProblem(updateEventType(i, { kind: k }) ?? '')}
                  >
                    {KIND_LABEL[k]}
                  </button>
                ))}
              </div>
              <button
                className="evtype-del"
                data-testid={`evtype-del-${i}`}
                aria-label={`Delete ${d.name}`}
                onClick={() => removeEventType(i)}
              >
                ✕
              </button>
            </div>
          ))}
          <AddType onProblem={setProblem} onEdit={() => { if (refused.types) setProblem('') }} onCount={setAddBoxes} />
        </div>
        <div className="bidsheet-row">
          <button className="dchip" data-testid="types-reset" onClick={() => resetEventTypes()}>
            Reset to standard
          </button>
          <button className="dchip approve" data-testid="types-done" onClick={typesBack}>
            Done
          </button>
          {problem && <span className="note warn" data-testid="event-problem">{problem}</span>}
        </div>
      </Sheet>
    )
  }

  return (
    <Sheet testid="event-sheet" label="Edit event" onClose={onClose} count={count}>
      <div className="bidsheet-hd">
        <span className="who">{fresh ? 'NEW EVENT' : `EVENT ${line + 1}`}</span>
        <span className={scope === 'range' ? 'dt evdt' : 'dt'}><span>{scope === 'range' && range ? shortSpan(range.from, range.to) : fresh ? '' : shortSpan(date, date)}</span></span>
        {/* (a key of its own: with the presets' "‹" one button to the page, a double tap's second half was let through to "‹") */}
        <button key="edit" className="evtypes-open" data-testid="event-edit-types" onClick={() => turn('types')}>
          Edit presets
        </button>
        <SheetX testid="event-cancel" label="Cancel" />
      </div>

      {/* all that slides behind the foot, and the foot itself, its last part */}
      <div className={`evform${scope === 'range' ? ' cal' : ''}`}>
      {/* PRESETS — the squadron's ready-made events, the picked one lit; then "Other…". */}
      <div className="evlab" id="ev-presets-lab">Presets</div>
      <div className="bidsheet-row evquick" data-testid="event-quickpicks" role="group" aria-labelledby="ev-presets-lab">
        {defs.map((d, i) => (
          <button
            // eslint-disable-next-line react-doctor/no-array-index-as-key -- a preset is picked by its place in the list (the pick holds that index), and the list is not changed while this view is up — Edit presets is a view of its own
            key={i}
            className={`evchip ${d.kind}${pick === i ? ' on' : ''}`}
            data-testid={`event-quick-${i}`}
            aria-pressed={pick === i}
            onClick={() => pressPreset(i)}
          >
            {d.name}
          </button>
        ))}
        <button
          className={`evchip other${pick === 'other' ? ' on' : ''}`}
          data-testid="event-other"
          aria-pressed={pick === 'other'}
          onClick={pressOther}
        >
          Other…
        </button>
      </div>
      {preset && <div className="evreadout" data-testid="event-readout">{PRESET_READOUT[preset.kind]}</div>}

      {/* NAME (optional under a preset) and ON GRID, side by side. */}
      <div className="evnamerow">
        <label className="evlab" htmlFor="ev-name">Name</label>
        <label className="evlab" htmlFor="ev-short">On grid</label>
        <input
          id="ev-name"
          className="evtext"
          data-testid="event-text"
          placeholder={preset ? preset.name : 'Type a name…'}
          value={text}
          /* AUTOFOCUS ONLY A FRESH SINGLE-DAY TAP (owner, 31 Aug 26 — "I want
             to see the full window … the calendar takes a lot of vertical
             space"). A phone can't show the keyboard AND the whole calendar at
             once, but the keyboard is only ever needed to type the NAME, never
             to pick dates. So a plain day tap still focuses the field to type
             at once (the sheet is short and Sheet.tsx lifts it clear of the
             keys); a sheet that opens already ranged — a drag-swept span or an
             existing band, the tall case — opens with NO keyboard, so the full
             window (calendar + Save/Delete) shows. Tapping "A range" is a
             button, which drops the keyboard on its own, so switching a day to
             a range reveals the full window too. */
          autoFocus={!(band || dragged || fresh)}
          onChange={e => setText(e.target.value)}
          /* Enter/Return closes the keyboard (owner, 1 Sep 26 — "when I press
             enter the keyboard should close"). It blurs the field rather than
             saving: the sheet still has the scope, tag and dates to set, so
             Enter means "done typing the name", the same as the type-name row
             above. Dropping focus dismisses the keyboard, and useKeyboardInset
             then lets the panel fall back to the full window. */
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
        />
        {/* What the grid prints — one to three letters or digits, put in capitals as he types. The rule itself is
            the store's (engine/eventshort.ts): a value it refuses comes back as a sentence, the sheet left open. */}
        <input
          id="ev-short"
          className="evtext evshort"
          data-testid="event-short"
          maxLength={3}
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          placeholder={suggestion}
          value={gridTyped ? grid : own ?? suggestion}
          onChange={e => { setGrid(e.target.value.toUpperCase()); setGridTyped(true) }}
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
        />
      </div>

      {/* KIND — only under "Other…". */}
      {pick === 'other' && (
        <>
          <div className="bidsheet-row evtagrow" data-testid="event-kindrow" role="group" aria-label="Kind">
            <span className="evlab">Kind</span>
            {KIND_ROW.map(k => (
              <button
                key={k.kind ?? 'note'}
                className={`evkind ${k.kind ?? 'note'}${otherKind === k.kind ? ' on' : ''}`}
                data-testid={`event-tag-${k.kind ?? 'note'}`}
                aria-pressed={otherKind === k.kind}
                onClick={() => pressKind(k.kind)}
              >
                {k.label}
              </button>
            ))}
          </div>
          <div className="evreadout" data-testid="event-readout">{KIND_READOUT[otherKind ?? 'note']}</div>
        </>
      )}

      {/* One day, or a span. (A new event from the list has no day yet: its calendar is the choice — one tap a day,
          two a run.) */}
      {!fresh && <div className="bidsheet-row evscope">
        <button
          className={`dchip${scope === 'day' ? ' approve' : ''}`}
          data-testid="event-scope-day"
          onClick={() => setScope('day')}
        >
          This day
        </button>
        <button
          className={`dchip${scope === 'range' ? ' approve' : ''}`}
          data-testid="event-scope-range"
          onClick={() => setScope('range')}
        >
          A range
        </button>
      </div>}

      {scope === 'range' && (
        <>
          <div className="bidsheet-row evmode">
            <button
              className={`dchip${mode === 'merge' ? ' approve' : ''}`}
              data-testid="event-mode-merge"
              onClick={() => setMode('merge')}
            >
              One merged bar
            </button>
            <button
              className={`dchip${mode === 'repeat' ? ' approve' : ''}`}
              data-testid="event-mode-repeat"
              onClick={() => setMode('repeat')}
            >
              Repeat each day
            </button>
          </div>
          <div className="bidsheet-row">
            <RangePicker
              testid="event"
              min={period.start}
              max={period.end}
              anchor={fresh ? date : undefined}
              value={range}
              onChange={setRange}
            />
          </div>
        </>
      )}

      {/* the space kept above the foot, so the last dates can be swiped out from under what is said */}
      <div className="evgap" />
      <div className="evfoot">
      {/* WHAT THE WINDOW SAYS: that the event goes on another row (his D4950), the published days this holiday puts out of date, then why Save did not save. Nothing said, nothing drawn */}
      <div className="evsaid" ref={said}>
        {otherRow && <p className="evotherrow" data-testid="event-otherrow">{otherRow}</p>}
        {outOfDate && <p className="evoutofdate" data-testid="event-outofdate">{outOfDate}</p>}
        {problem && <span className="note warn" data-testid="event-problem">{problem}</span>}
      </div>
      {/* Save + Delete sit at the RIGHT of the footer, Save in the app's cyan
          (owner, 31 Aug 26 — "move the save and delete buttons to the right …
          Save … make it blue cyan like how it is usually"). Save is `dchip save`,
          not the green `approve` the scope toggles use, so it reads as the one
          commit button. */}
      <div className="bidsheet-row evactions">
        {/* MOVE an existing event (owner, 31 Aug 26 — "drag an existing event to
            move it, like LL"). Shown only for a placed event/band; it hands the
            event's own span to the matrix, which runs the same drag-to-a-day move
            mode the roster uses. Closes the sheet first, exactly like the roster
            Move button. */}
        {/* …but not for a run of one word on several days opened whole, from the Events list or by a drag over all of it (`whole`, the walk's F1): a move
            takes one day or one band, so it would split the run (the code read's R2, 29 Oct 26) — its window offers
            Repeat and Delete over the run, as the spec lists. */}
        {onMove && !isNew && !whole && (band || (day && day.events[line])) && (
          <button
            className="dchip move"
            data-testid="event-move"
            onClick={e => { if (changed && !nothingToSave) setMoveAt(e.currentTarget); else moveAsSaved() }}
          >
            Move…
          </button>
        )}
        <button className="dchip save" data-testid="event-apply" onClick={() => apply()}>
          Save
        </button>
        {!isNew && (band || (day && day.events[line])) && (
          <button className="dchip refuse" data-testid="event-delete" onClick={del}>
            Delete
          </button>
        )}
      </div>
      </div>
      </div>
      {moveAt && changed && <MoveCard at={moveAt} words={moveWords()} onKeep={keepEditing} onDiscard={moveAsSaved} onSave={repeats ? undefined : () => { setMoveAt(null); apply(true) }} />}
    </Sheet>
  )
}

/** The question at "Move…" (his D4993, D4994), in the app's one look for question cards; a press beside it is Keep editing */
function MoveCard({ at, words, onSave, onDiscard, onKeep }: { at: HTMLElement; words: { question: string; unsaved: string }; onSave?: () => void; onDiscard: () => void; onKeep: () => void }) {
  return (
    <AskCard at={at} onCancel={onKeep} testid="event-move-ask" label={words.question} question={words.question} sub={words.unsaved}>
      {onSave && <button type="button" className="abtn" data-testid="event-move-save" onClick={onSave}>Save and move</button>}
      <button type="button" className="abtn danger" data-testid="event-move-discard" onClick={onDiscard}>Discard and move</button>
      <button type="button" className="abtn primary" data-testid="event-move-keep" onClick={onKeep}>Keep editing</button>
    </AskCard>
  )
}

/** The add-a-type row, its own small state so the name field clears on add. */
function AddType({ onProblem, onEdit, onCount }: { onProblem: (s: string) => void; /** a box of the row changed: what was said of it goes */ onEdit: () => void; onCount: (n: number) => void }) {
  const [name, setName] = useState('')
  const [short, setShort] = useState('')
  const [kind, setKind] = useState<EventKind>('off')
  /* (G1-1: its three boxes against how the row opens, handed to the window's count; none once the row is gone) */
  const boxes = changedBoxes([name, short, kind], ['', '', 'off'])
  // eslint-disable-next-line react-doctor/no-prop-callback-in-effect -- the guard's count (G1-1): the window's one count adds this add row's boxes to the event's, and the boxes live only here; handed up before paint so a door pressed next reads them
  useLayoutEffect(() => { onCount(boxes) }, [boxes, onCount])
  useLayoutEffect(() => () => onCount(0), [onCount])
  const add = () => {
    const err = addEventType(name, kind, short)
    if (err) return onProblem(err)
    setName('')
    setShort('')
    onProblem('')
  }
  return (
    <div className="evtype evtype-add" data-testid="evtype-add">
      <input
        className="evtype-name"
        placeholder="New preset…"
        aria-label="New preset name"
        data-testid="evtype-add-name"
        value={name}
        onChange={e => { onEdit(); setName(e.target.value) }}
        onKeyDown={e => e.key === 'Enter' && add()}
      />
      <input
        className="evtype-short"
        maxLength={3}
        placeholder={shortOf([], name, null) === '•' ? '' : shortOf([], name, null)}
        aria-label="What the grid prints for the new preset"
        data-testid="evtype-add-short"
        value={short}
        onChange={e => { onEdit(); setShort(e.target.value.toUpperCase()) }}
        onKeyDown={e => e.key === 'Enter' && add()}
      />
      <div className="evkinds">
        {EVENT_KINDS.map(k => (
          <button
            key={k}
            className={`evkind ${k}${kind === k ? ' on' : ''}`}
            data-testid={`evtype-add-kind-${k}`}
            aria-pressed={kind === k}
            onClick={() => { onEdit(); setKind(k) }}
          >
            {KIND_LABEL[k]}
          </button>
        ))}
      </div>
      <button className="evtype-add-btn" data-testid="evtype-add-btn" onClick={add} aria-label="Add event type">
        ＋
      </button>
    </div>
  )
}
