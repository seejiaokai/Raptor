/* THE INPUTS CALENDAR — THE MONTH (the build plan docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.6).

   Owner, D626 (7 Oct 26): "I like bars the way Google calendar does" — an input is ONE bar across the days it covers,
   cut at a week's end and carried on. D632 / D639: a desktop shows seven a day before "+N more", compact, no roomy /
   compact switch. D653 / D664: on a phone the week rows share the height the screen gives and the lines a day are what
   fits — never fewer than three; where that cannot fit the WHOLE PAGE scrolls, the month is never a box scrolled
   inside it. D627: a public holiday, an Off day and a no-fly day show as on the SANS calendar, tint and tag — the sun
   and the moon are that calendar's alone. D621 / D626: several days are picked by a mouse drag, or a finger held and
   then dragged; the "Select dates" button is gone. D620: no SANS availability here. D655: a group filing is one bar.

   A REACT component, not a string builder like the week and the board ("React owns chrome, strings own density"): at
   most 42 dates carrying a few bars apiece, no reference to stay byte-for-byte with, and free-text fields (the day's
   title, a note) that live in component state.

   THE MONTH WORKS NOTHING OUT. Which bar sits on which line of which week is ui/inputscal-model.ts (pure); a date's
   class and tag are the ONE resolver's answer (leavewar/sync.ts flyMonth) with the Leave War's short form — the page's
   own squadron's war (unitDayFacts), never the loaded war's when that is another squadron's.
   It hears both stores, so a holiday declared on the war is on the month at once.

   A WEEK IS THREE LAYERS, because a bar lies ACROSS dates and so can sit inside none of them:
     · the DATES themselves (`.ib-day`, `data-icday`) — what a press on empty space lands on, and what the keyboard is on;
     · their HEADS (the number, the tag, the day's title, the planning notes and pucks — drawn in full, as before);
     · the LINES (`.ib-lanes`) — the bars, each placed by its columns and its line, and "+N more".
   The heads and the lines let a press through to the date beneath, except on what they hold.

   WHAT A PRESS DOES is two machines on the one grid, which cannot both take a press: ui/caldrag.ts takes one that
   begins on a bar or a planning note (a tap opens it, a drag moves it by days); ui/calpick.ts takes one that begins on
   a date (a tap opens the day, a mouse drag or a held finger picks several days for "+ Input", a finger slid sideways
   turns the month). Both ask the date under the pointer of the page (ui/caldays.ts), never of the bar.

   THE FIRST CALENDAR WAS A LAYER OVER THE WHOLE SCREEN (22 Aug 26); since the calendar-first Inputs (D574 / D580) it
   has only ever been part of the Inputs page. Its overlay half went with this re-make — the page's scroll lock, its
   own close cross, its failed-save band, and an Escape that left the calendar "back to the list". */
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { INPUTS, inputsListed, inputCoversDate, sansShownOn, isSansAvail, sansLetters, idsOf, isPlaceholderInput, typeMatches } from '../engine/inputs'
import { flyAnswer, flyMonth, unitDayFacts, useWarFacts } from '../leavewar/sync'
import { PEOPLE, QCOLOR, byCrew } from '../engine/people'
import { hhmm } from '../engine/time'
import { puck } from './html'
import { setDayRemark, addPlanPuck, editPlanPuck, removePlanPuck, addPuckPeople, togglePuckPerson, movePuckPerson, movePlanSection } from '../state/plan'
import { notify } from '../state/store'
import { calNow, calUnit, writeCal } from './owncal'
import { CALMONTH, setCalMonth, matchesHiSet, INPREVEAL, clearInpReveal, PLANREVEAL, clearPlanReveal } from '../state/view'
import { HL_GROUPS } from './hlchips-model'
import { canEditOwn } from '../state/auth'
import { isMe, mayDeleteInput, viewerId, me, pageUnit } from '../state/perms'
import { listReach } from '../state/inputsqn'
import { rosterOf } from '../engine/roster'
import { addDays } from '../state/flyplan-model'
import { HOOKS } from '../engine/hooks'
import { inputsInMode } from './sans-calendar-model'
import { fmt, fmtDay, inputTone, newInputSeed, removeInput, upchitDeleteAsk, sharedRefusal, oneManRefusal, commitInput, draftOf, oilSignDay, oilSignNote } from './inputedit'
import { INPEDIT, setDocView, setInpEdit, setMedMove } from './pops'
import { initCalDrag } from './caldrag'
import { initCalPick, SWIPE_MIN } from './calpick'
import { barText, dayTag, fitLanes, itemsOn, layoutBars, monthItems, type BarItem, inputPassesPerson, inputMatchesSearch, namesOf, everyoneIn, monthCells } from './inputscal-model'
import { placedLineOf } from './placedline'
import { InputCard } from './InputCard'
import { AskCard } from './AskCard'
import { cardOf, cardWhen, cxSays, lateNoteOf } from './inputcard-model'
import { cutParts, dayWord, lateWord } from './sanscal-model'
import { FloatWin } from './FloatWindow'
import { frontWin } from './floatwin'
import { WD } from './daysfmt'
import { landOn, markLand, paintLand } from './lift'
import { edgeAutoScroll, findScroller } from './edgescroll'
import { bringRowOnScreen, rowOnScreen } from './onscreen'
import { useVersion } from './useStore'
import { PenIcon, ExpandIcon, CompactIcon } from './icons'
import { useMedia } from './usemedia'
import { useGuardOpen } from './guard'
import { MonthJump } from './MonthJump'
import { KEYBOARD_MIN, screenBox } from './kbscroll'

const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December']

/* THE LINES OF A DAY. A desktop: seven before "+N more" (owner D632, D639 — "compact, no switch"). A phone: whatever
   the screen's height gives, worked out by fitLanes from these three heights, which the stylesheet reads back from the
   grid as custom properties — ONE source, so what is measured is what is drawn. */
export const DESK_LANES = 7
/* "+N more" stands on a line of its own, as tall as a bar's */
const PHONE = { head: 22, lane: 16, more: 16 }
/* expanded (D1386): lines enough for any day, so none says "+N more" */
const EVERY_LANE = 999
const DESK = { head: 26, lane: 20, more: 20 }

/* yyyy-mm-dd → today's own iso, local time (the calendar's "Today" jump and
   its today-ring both want the viewer's own day, not UTC's). */
const isoToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/* One day cell's content: every input covering `iso`, filtered exactly the
   way InputsPage's own table filters its rows (~line 368-370 there) so the
   calendar and the list can never disagree about what a filter hides — plus
   whatever plan pucks were dropped on that day. Pure and exported so the
   chip tests can drive a day directly instead of steering the whole page
   through the DOM to get there. */
/* the calendar's rows, before its filters — the List's own (one body, so the two can never disagree) */
const calRows = (): any[] => inputsListed(pageUnit('own'), me(), undefined, listReach())
// eslint-disable-next-line react-doctor/only-export-components -- one day's inputs as the month and the List both filter them, read with the page's own window helpers (ui/inputedit.tsx); a model file importing those would draw the input window's whole module graph into the pure models, and the tests that drive a day directly import it from here
export function dayEntries(iso: string, f: { fPerson: string, fType: string, fSearch: string }, mode?: 'member') {
  const label = fmt(iso)
  /* (the page's own squadron's — the Inputs calendar stays on his own, D2132, a master admin's or Plan holder's following
     his pick, D2197: the same rows as the List and the month, ui/InputsPage.tsx inputsPageRows — every input touching that
     squadron, every input naming him; the reshape plan §3.3 C1, C2, C11) */
  /* (SANS availability hides on a day its man is not SANS — owner D2341, engine/inputs.ts sansShownOn) */
  let inputs = inputsInMode(calRows(), mode).filter((r: any) => inputCoversDate(r, label) && sansShownOn(r, iso))
  /* one body with the List and the month (ui/inputscal-model.ts): an input passes when ANY of its people does, or its
     placeholder — it is one record with the list of its people (owner D756; the one-rule plan §4.5) */
  inputs = inputs.filter((r: any) => inputPassesPerson(f.fPerson, r))
  if (f.fType !== 'all') inputs = inputs.filter((r: any) => typeMatches(f.fType, r.type))
  /* …and by its NAME — its own title, or its kind — as the List and the month do: a bar found by its title opened a
     day that then hid it ([INPUT-OWN-TITLE], Sol's read of the plan — 5); and by the callsign of anyone in it */
  if (f.fSearch) inputs = inputs.filter((r: any) => inputMatchesSearch(r, f.fSearch))
  /* red (absent) above amber (a local commitment) above purple (SANS, not an
     absence at all) — the same read order the table's row stripes imply,
     then all-day before timed, then earliest start, then callsign. */
  const TONE_ORDER: any = { red: 0, amb: 1, san: 2 }
  inputs = inputs.slice().sort((a: any, b: any) => {
    const dt = TONE_ORDER[inputTone(a.type)] - TONE_ORDER[inputTone(b.type)]
    if (dt) return dt
    if (a.allday !== b.allday) return a.allday ? -1 : 1
    const sa = a.allday ? 0 : (a.s ?? 0), sb = b.allday ? 0 : (b.s ?? 0)
    if (sa !== sb) return sa - sb
    /* its first callsign — of its people A to Z, as the month's own order reads it (monthItems `who`) */
    const csA = namesOf(a)[0] || '', csB = namesOf(b)[0] || ''
    return csA.localeCompare(csB)
  })
  const pucks = calNow().pucks.filter((p: any) => p.date === iso)
  return { inputs, pucks }
}

/* nobody lit: one array for every render that is handed none */
const NONE_LIT: string[] = []

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the month, its opened day and its pickers share one set of state, refs and the one pointer machine on the grid (drag across days, the swipe, the carried bar); split, the order its effects run in moves under every gesture the calendar's walks have pinned
export function InputsCal({ fPerson, fType, fSearch, seedIso, lit = NONE_LIT, litAt, lead, tools, under, onClearFilters }:
  { fPerson: string, fType: string, fSearch: string, seedIso?: string,
    /** the inputs the page has just been shown — one added, one changed, one brought back by Undo — by id, for their six
     *  seconds (ui/InputsPage.tsx `flash`, the List's own light). Each wears the app's one just-added mark where this
     *  calendar draws it: its card in the opened day, or its bar on the month while no day is open (owner D851, D854,
     *  14 Oct 26 — the mark is the feedback, in place of "Input added" / "Input updated"; the design guide's §1). */
    lit?: string[],
    /** a token that is new on EVERY light — the same input lit again leaves `lit` as it was (the narrow read of the
     *  fixes, 14 Oct 26: saved a second time so that it moved to the other end of an open day, the window stayed) */
    litAt?: unknown,
    /** the Inputs page's three tabs — drawn at the head of this calendar's own top row, so a desktop has ONE row of
     *  controls above the month and a phone the tabs and one tools row (the plan §3.6) */
    lead?: ReactNode,
    /** the page's own tools for the Inputs tab — the Calendar | List switch and the filters — after the month's arrows */
    tools?: ReactNode,
    /** a line of the page's own under the top row (what the filters are set to) */
    under?: ReactNode,
    /** puts the page's filters back to none — "Clear filters" in a day whose inputs they all hide (D731 (2)) */
    onClearFilters?: () => void }) {
  const mode = 'member' as const
  const ver = useVersion()
  useWarFacts()
  useVersion()
  const gridRef = useRef<HTMLDivElement>(null)
  /* on a phone the month's name is its first three letters, so the arrows, Today, the switch and the filter button hold
     ONE line across 390px (the SANS month's own rule, ui/SansCal.tsx) */
  const narrow = useMedia('(max-width:820px)')
  /* The month-change slide (owner, 22 Aug 26 — "I want swipe animation when I
     swipe left and right"). `slideDirRef` records which way the last step went
     so the layout effect below can slide the new grid IN from that side, then
     consumes it (back to 0). Only a real ‹ › / swipe / Today sets it, so the
     first open and the seed-month jump both read 0 and DON'T slide. The grid
     itself is never re-keyed/remounted, so the pointer listeners wired on it
     (the deps-[] effect) survive every page. */
  const slideDirRef = useRef(0)

  /* The day popover: which day (if any) is open, and whether it should land
     already switched into one puck's inline edit box — a puck-chip tap opens
     the popover FOR that puck already editing (see the onTap below), not
     just for its day. `null` closed; `''` is a second, narrower meaning —
     the + Note box is open for a brand-new puck rather than an existing
     one's text — so there is exactly one flag for "something on this
     popover is mid-edit" instead of a second one that could fall out of
     step with it. */
  const [popIso, setPopIso] = useState<string | null>(null)
  /* a run of days being drawn by the pointer, first day first — and one stretched by the keyboard */
  const [drawn, setDrawn] = useState<{ a: string; b: string } | null>(null)
  const [kb, setKb] = useState<{ anchor: string; end: string } | null>(null)
  /* the date the keyboard is on (ONE tab stop for the whole month), and a date to focus once it is drawn */
  const [at, setAt] = useState<string | null>(null)
  const wantFocus = useRef<string | null>(null)
  /* which input of the opened day Delete has asked about (its entry's key) */
  const [delAsk, setDelAsk] = useState<string | null>(null)
  /* the card the Delete key acted on: its question hangs from it (owner D1628) */
  const delAt = useRef<HTMLElement | null>(null)
  /* ESCAPE ON "DELETE THIS INPUT?" IS KEEP, WHEREVER THE KEYS ARE (F6 of the 3 Nov 26 re-check): the question answered
     Escape only while the keyboard was on it — after a press on the page behind, Escape reached the month, which closed
     the day and the question with it. While it is up it hears Escape first (the window, capture), puts the question
     away, deletes nothing and leaves the day open; the next Escape is the day's. */
  useEffect(() => {
    if (delAsk == null) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      /* …only while the day is the window in front (K9's twin, the code read of 3 Nov 26: an Escape meant for the settings
         or an input's window in front put the question behind away instead), and only while the question is on screen —
         its row gone another way (an Undo) leaves nothing here to eat the next Escape */
      if (frontWin() && frontWin() !== 'inputsday') return
      if (!document.querySelector('[data-testid="idy-ask"]')) { setDelAsk(null); return }
      e.preventDefault(); e.stopImmediatePropagation()
      setDelAsk(null)
    }
    window.addEventListener('keydown', esc, true)
    return () => window.removeEventListener('keydown', esc, true)
  }, [delAsk])
  /* …and a question whose row went another way — taken by an Undo — is put away with it, so a Redo that brings the row
     back does not bring the question back unasked (the fix round's read, 3 Nov 26). Read after every change of the store. */
  useEffect(() => {
    if (delAsk != null && !document.querySelector('[data-testid="idy-ask"]')) setDelAsk(null)
  }, [delAsk, ver])
  /* WHAT THE DELETE QUESTION ASKED, kept from the moment it was put (Astra's scenario design of the second batch,
     10 Oct 26 — scenario 9; an older fault of this door). The question's words were worked out again at every paint
     from what its reader may do NOW: "Delete this input for all 2 people?" asked of the filer, the members' switch
     then turned off (by an admin, elsewhere, once the squadron shares one database) — and the same question read
     "Take yourself out of this input?" under his finger, its button took HIM out. What was asked is what is done; if
     he may no longer do it, the press is refused in words (ui/inputedit.tsx sharedRefusal) and nothing goes.
     BOTH WAYS (`doDelete`): the words on screen AND the action are the question's — a right LOST refuses the wider
     action, a right GAINED never widens the narrower one. */
  const askedAll = useRef(false)
  const [savedId,setSavedId]=useState<string|null>(null)
  const reveal=INPREVEAL
  const shown=useRef<typeof INPREVEAL>(null)
  /* A SAVED INPUT, OR ONE BROUGHT BACK BY UNDO, IS SHOWN WHERE IT IS (owner D672, 8 Oct 26: "if it's already in view,
     undo/redo don't need to snap to view. Unless it's outside the screen view then it's ok to snap into view" — and its
     reading 9: a save follows the same rule). The month turns to it if it is in another month (unaltered). Then, once
     that month is drawn (`pending`): an input whose BAR is on the month flashes where it stands — brought on screen
     first if the page had it scrolled away — and nothing opens over the month. Only one with no bar (behind "+N more",
     or let through by no filter), or a save made from a day that is open, opens the day, where it is listed. The first
     calendar opened the day every time: an Undo of a bar's move threw a sheet over the month he was looking at. */
  const [pending, setPending] = useState<typeof INPREVEAL>(null)
  useLayoutEffect(()=>{
    const saved=reveal&&INPUTS.find((r:any)=>r.iid===reveal.iid&&inputsInMode([r],mode).length)
    if(!saved||!reveal||(mode&&reveal.mode!==mode)){setSavedId(null);return}
    /* THE MONTH TURNS ONLY WHEN NONE OF IT IS ON THE MONTH SHOWN (D672). It used to turn to the month the input STARTS
       in, whatever was on screen: an input running 29 Jul to 3 Aug, looked at in August, was thrown back to July by an
       Undo of its move (the calendar job's bug check, 8 Oct 26 — walker E). Its span is the model's own (monthItems). */
    const span=monthItems([saved],{fPerson:'all',fType:'all',fSearch:''})[0]
    const at=CALMONTH,lo=at?`${at.y}-${String(at.m).padStart(2,'0')}-01`:'',hi=at?`${at.y}-${String(at.m).padStart(2,'0')}-31`:''
    if(!(span&&at&&span.a<=hi&&span.b>=lo))setCalMonth({y:+reveal.iso.slice(0,4),m:+reveal.iso.slice(5,7)})
    setPending(reveal)
  },[reveal,mode])
  useLayoutEffect(()=>{
    if(!pending)return
    setPending(null)
    if(INPREVEAL!==pending)return
    const key=items.find(it=>it.rows.some((r:any)=>r.iid===pending.iid))?.key
    const bar=key&&popIso==null?gridRef.current?.querySelector(`.ib-bar[data-iid="${key}"]`) as HTMLElement|null:null
    if(bar){
      if(!rowOnScreen(bar))bringRowOnScreen(bar)
      landOn(bar)
      clearInpReveal()
      return
    }
    setSavedId(pending.iid);setPopIso(pending.iso);shown.current=pending
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[pending])
  /* THE REVEAL IS SPENT ONCE ITS DAY HAS BEEN SHOWN AND LEFT (Opus's own read of the build, step 0, 7 Oct 26). It is
     view state that outlives this component — so the List can pin the same row — and nothing took it back when the
     day was closed: List and back to Calendar (or Medical and back) mounted a new calendar, which opened the saved
     day again and pulled the month back to it. Closing the day, opening another, or leaving the calendar spends it.
     Guarded by identity, so a NEWER reveal set while this calendar unmounts (a save that switches mode) is kept. */
  const spendReveal=()=>{ if(shown.current&&INPREVEAL===shown.current)clearInpReveal(); shown.current=null }
  /* THE MARK ON THE MONTH (D851, D854): a lit input's bar, while no day is open over the month */
  /* looked up once a render, by every bar and every card of an opened day (React Doctor's js-set-map-lookups) */
  const litOn=new Set(lit)
  const barLit=(key:string)=>popIso==null&&litOn.has(key)
  /* …AND IN THE OPENED DAY ITS CARD IS BROUGHT INTO THE WINDOW'S OWN VIEW — a day with many inputs lists the new one
     below the fold, and a mark nobody can see is no feedback (the guide's "appears where it belongs, in view"). The
     least movement, inside the window only; jsdom has no scrolling at all, hence the guard.
     THE CARD JUST SAVED, and only when one is (the fresh read's F2, 14 Oct 26): `lit` is newest first. It went to the
     FIRST lit card in the day's own order — the older of two — and, keyed on the whole list, moved the window again
     when an older mark ran out, under his hand. */
  const newest=lit[0]||''
  useEffect(()=>{
    if(popIso==null||!newest)return
    const card=Array.from(document.querySelectorAll('[data-testid="win-inputsday"] .icard.innew')).find(el=>el.getAttribute('data-fresh')===newest) as any
    if(card&&typeof card.scrollIntoView==='function')card.scrollIntoView({block:'nearest'})
  },[newest,popIso,litAt])
  /* every press that opens or closes a day goes through here — the one place the reveal is spent */
  const showDay=(iso:string|null)=>{
    /* A PICKER ENDS WITH ITS DAY (Sol S2): the day closed or changed with the picker up used to leave the picker
       standing, and its Cancel, Escape or OK then wrote onto a day no longer open. It is settled first, as Cancel
       settles it — a new note keeps its words once, unconfirmed ticks are dropped. */
    if(iso!==popIso&&settlePick.current)settlePick.current()
    if(shown.current&&iso!==shown.current.iso)spendReveal(); setPopIso(iso)
  }
  const settlePick=useRef<(()=>void)|null>(null)
  useEffect(()=>()=>spendReveal(),[])
  const pickDate=(iso:string)=>{ showDay(iso);setPopPuckEdit(null);setDelAsk(null) }
  const [popPuckEdit, setPopPuckEdit] = useState<string | null>(null)
  /* ESCAPE WHILE A NOTE IS TYPED LEAVES THE NOTE BOX ONLY (owner D731 (9), 10 Oct 26). The shell's rule is "Escape closes
     the window in front", and the note box is IN the day's window: Escape to give up on a note closed the whole day.
     The box takes the key first: it is put away with nothing written — a new note is not made, an edited one keeps its
     words — and the day stays; the next Escape, with no box open, is the window's as before. `noteGone`: the box's
     own blur SAVES what was typed (leaving it is how a note is finished), and some browsers send a blur as a focused
     box is taken off the page — that blur is this Escape's, and writes nothing. It is cleared when a box next opens. */
  const noteGone = useRef(false)
  useEffect(() => { if (popPuckEdit != null) noteGone.current = false }, [popPuckEdit])
  const noteEsc = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Escape') return
    e.preventDefault(); e.stopPropagation()
    noteGone.current = true
    setPopPuckEdit(null); setPuckDraft('')
  }
  /* the words' own box: Enter finishes the note (its blur saves it), Escape gives it up. A new note's "+ people"
     button beside the box is part of the same thing being made (a Tab between the two saves nothing — below), so it
     takes Escape the same way (`noteEsc` alone: Enter on a button is the button's — Astra's scenario 16). */
  const noteKey = (e: ReactKeyboardEvent) => {
    if (e.key === 'Enter') { (e.target as HTMLElement).blur(); return }
    noteEsc(e)
  }
  /* "How this works" — folded away each time the calendar is opened: it is read once, not looked at daily */
  const [how, setHow] = useState(false)
  /* EVERY INPUT IN THE MONTH ITSELF (his D1386, D1396 — 26 Oct 26: "an expand icon or button to show all inputs at the calendar
     view but growing vertically long and the user can scroll down if needed"; drawn lw-m3n-draw.mjs d4): ⤢ at the end of the
     "How this works" row; expanded, no day says "+n more" — each week is as tall as its inputs need, never shorter than the
     compact month's row, and the page scrolls. Remembered per person on this device (a view convenience, never a record:
     `inp:calexpand:<person>` in the browser's own storage, inside a try — the month draws compact without it). Narrows D653 /
     D664 (the month fits the screen) while expanded. */
  const expandKey = () => { const v = viewerId(); return v ? `inp:calexpand:${v}` : null }
  const [expanded, setExpanded] = useState(() => { try { const k = expandKey(); return !!k && localStorage.getItem(k) === '1' } catch { return false } })
  /* the next value is worked out first and the browser's storage written beside the state, never inside its updater:
     React may run an updater twice, and a write there would happen twice */
  const toggleExpanded = () => {
    const next = !expanded
    try { const k = expandKey(); if (k) { if (next) localStorage.setItem(k, '1'); else localStorage.removeItem(k) } } catch { /* the month still turns */ }
    setExpanded(next)
  }
  /* which late input's note is showing in the opened day (its entry's key) */
  const [rmkDraft, setRmkDraft] = useState('')
  /* the title box's own Escape is in flight: the blur it causes writes nothing (D732 — `titleKey`, in the opened day) */
  const titleGone = useRef(false)
  const [puckDraft, setPuckDraft] = useState('')
  /* the section being DRAGGED to a new position in the popover (owner, 22 Aug
     26 — "shift these up and down by drag and dropping"), and which section
     the pointer is over + which half (the Matrix roster drag's half rule:
     the lower half means "after this one", which is what makes the last
     position reachable at all). Both null outside a drag. */
  const [secDrag, setSecDrag] = useState<string | null>(null)
  const [secOver, setSecOver] = useState<{ id: string, after: boolean } | null>(null)
  /* An in-flight seated-puck or section drag parks a "cancel me, don't commit"
     here (review fix, 24 Aug 26). Both drags run on WINDOW listeners for the
     life of one press; if the popover closes mid-drag (Escape, the ✕, a tap
     outside), the chip unmounts but those window listeners survive, and the
     next stray pointerup anywhere would fire the drop — silently pulling a
     puck off the day that just closed. The effect below fires this canceller
     the instant the popover closes, tearing the listeners down WITHOUT
     committing. Each drag clears it again when it ends on its own. */
  const dragCancelRef = useRef<(() => void) | null>(null)
  useEffect(() => {
    if (popIso == null && dragCancelRef.current) { dragCancelRef.current(); dragCancelRef.current = null }
  }, [popIso])
  /* the multi-select puck picker (owner, 23 Aug 26 — "a placeholder view to
     select a few pucks at 1 go … then press ok"). `pickFor` is the pucks row
     the ticks land on — a real row id, or '' meaning "make a NEW row on OK" —
     and null when the picker is closed; `pickIso` is the day that new row
     belongs to; `pickSel` is the people ticked so far. */
  const [pickFor, setPickFor] = useState<string | null>(null)
  const [pickIso, setPickIso] = useState<string>('')
  /* THE WORDS OF THE NOTE THE PICKER IS FOR, when it is a NEW one (pickFor === ''): taken the moment its "+ people" is
     pressed — so nothing typed or opened elsewhere while the picker is up can become this note's words (the day-window
     check, Astra's scenario 2.2: the one shared draft could have lent a new note another note's words) */
  const [pickWords, setPickWords] = useState('')
  /* true from the press of a new note's "+ people" until its picker closes: the button's own blur must not finish the note */
  const pickingNew = useRef(false)
  const [pickSel, setPickSel] = useState<Set<string>>(new Set())
  /* the picker's HIGHLIGHT is a pure visual filter, NOT a selection (owner,
     24 Aug 26 — "when I mentioned highlight, it just means u will fade those
     pucks so that I know which puck is applicable. Not select them"). `pickHi`
     is the set of lit category keys; a puck matching any of them stays bright,
     the rest fade. `pickGrp` is which of the CAT/Type/Quals tabs is expanded. */
  const [pickHi, setPickHi] = useState<Set<string>>(new Set())
  const [pickGrp, setPickGrp] = useState<string>('')

  /* the remark draft is seeded fresh every time a DIFFERENT day's popover
     opens, never on a repaint — the same "seed on prop change, not on every
     render" rule inputedit.tsx's own draft follows (draftOf re-seeds on `r`
     changing). Re-seeding on every render would stomp what is being typed
     the moment any unrelated store write repaints the page underneath it. */
  useEffect(() => { setRmkDraft(popIso ? (calNow().titles[popIso] || '') : '') }, [popIso])

  /* CALMONTH starts null (state/view.ts) — nobody has opened the calendar
     yet — so the FIRST open derives a month from whatever window the table
     itself is showing (its `range.from`, or today when the table has no
     lower bound) rather than defaulting to "now" and possibly landing
     nowhere near what the scheduler was just looking at. Once a month is
     picked it stays exactly there for the life of the session, the same
     carried-state idea view.ts's own CARRYDAY already uses. */
  useEffect(() => {
    if (CALMONTH) return
    const seed = seedIso || isoToday()
    const y = +seed.slice(0, 4), m = +seed.slice(5, 7)
    const now = new Date()
    setCalMonth({ y: isFinite(y) && y ? y : now.getFullYear(), m: isFinite(m) && m ? m : now.getMonth() + 1 })
    /* the render that ran before this effect fell back to the CURRENT month —
       right only when the seed IS this month. A past-window seed needs the
       repaint, and setCalMonth alone repaints nothing (see step below). */
    notify()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ESCAPE peels one layer: the people picker (a blocking chooser over the day's window — this handler, which stops the
     key there), then the day's window (the shell's own rule, ui/FloatWindow.tsx: the front window, when the keyboard
     is in a window or nowhere). It never leaves the calendar: the month is a tab's screen, not a layer to close.
     THE PICKER HAS THE KEY FIRST, WHATEVER WINDOW IS ALSO UP (Sol's read of the second batch, 10 Oct 26 — finding 3;
     Astra's scenario 18). This handler used to stand down whenever an input's editor was open — written when that
     editor was a blocking pop-up over everything. Since D641 it is a window beside the day, and with both up Escape
     in the picker did NOTHING: the picker stood down for the window, the window declined (the day was in front), the
     shell declined (the keyboard was in the picker) — and with the window in front it closed the WINDOW, typing and
     all, and left the picker up. So the picker listens only while it is open, on the way in (the window, capture —
     before the editor's own listener), and stops the key. It still gives way to a blocking pop-up in front of it (a
     question of the editor's: any `.airpop` not `hidden`) — that is the layer the person is looking at. */
  useEffect(() => {
    if (pickFor == null) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if ([...document.querySelectorAll('.airpop')].some(p => !(p as HTMLElement).hidden && !p.closest('[hidden]'))) return
      /* Escape ends the picker exactly as Cancel does (a new note keeps its words — cancelPick) */
      e.preventDefault(); e.stopPropagation(); cancelPick()
    }
    window.addEventListener('keydown', esc, true)
    return () => window.removeEventListener('keydown', esc, true)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- cancelPick reads only pickFor, pickWords and pickIso (named here) and setters; re-arming per render would reorder the window's Escape listeners
  }, [pickFor, pickWords, pickIso])

  /* THE PICKER'S THREE ENDS, one body each — its Cancel, Escape and OK all come here. A note being WRITTEN is finished
     by its picker whichever way that closes: with the people ticked, or — with none — as its words alone, exactly as
     leaving its box would have made it; no words and no people, no note (a note with neither is not kept, D695). */
  /* ONE OPENER, AND IT IS OWNED (Sol S1): while a picker is up it belongs to the note it was opened for — a second
     "+" (the keyboard could reach one under it) is not a take-over; it does nothing until this one has ended. `words`
     is given for a NEW note (target ''), taken from its box at that moment. The control that opened it gets the
     keyboard back when it ends. */
  const pickOpener = useRef<HTMLElement | null>(null)
  const openPick = (target: string, day: string, words?: string) => {
    if (pickFor != null) return false
    pickOpener.current = document.activeElement as HTMLElement | null
    setPickWords(words || ''); setPickFor(target); setPickIso(day); setPickSel(new Set())
    return true
  }
  const shutPick = () => {
    pickingNew.current = false; setPickFor(null); setPickSel(new Set()); setPickHi(new Set()); setPickGrp(''); setPickWords('')
    const back = pickOpener.current; pickOpener.current = null
    if (back && back.isConnected) setTimeout(() => { if (back.isConnected) back.focus() }, 0)
  }
  const finishNewNote = (ids: string[]) => { if (pickWords || ids.length) writeCal(() => addPlanPuck(pickIso, pickWords, ids)) }
  const cancelPick = () => { if (pickFor === '') finishNewNote([]); shutPick() }
  /* written after each commit, never during a render React may throw away; declared BEFORE the undo reveal's layout
     effect below, which may close the day through showDay() and so read it in the same commit */
  useLayoutEffect(() => { settlePick.current = pickFor != null ? cancelPick : null })
  /* THE KEYBOARD STAYS IN THE PICKER while it is up (Sol S1): it is a blocking chooser, and Tab used to walk out of it
     onto the notes beneath. It takes the focus as it opens; Tab and Shift+Tab turn round at its ends. */
  useEffect(() => {
    if (pickFor == null) return
    const box = document.querySelector('.ic-pick') as HTMLElement | null
    if (box && !box.contains(document.activeElement)) box.focus()
    const tab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !box) return
      const stops = [...box.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, select, [tabindex]:not([tabindex="-1"])')].filter(n => n.offsetParent !== null || n === document.activeElement)
      if (!stops.length) { e.preventDefault(); return }
      const first = stops[0], last = stops[stops.length - 1], at = document.activeElement as HTMLElement | null
      if (!at || !box.contains(at) || at === box) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
      else if (e.shiftKey && at === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', tab, true)
    return () => document.removeEventListener('keydown', tab, true)
  }, [pickFor])
  /* A NOTE CHANGED BY UNDO OR REDO (state/undo-wire.ts → PLANREVEAL; D672, Sol S3): the month has been turned to it; a
     day window open on ANOTHER day is brought to its day — it stood over the change. With no day open, or its own day
     open already, nothing is opened or moved. Spent as it is read. */
  const planReveal = PLANREVEAL
  useLayoutEffect(() => {
    if (!planReveal) return
    clearPlanReveal()
    if (popIso != null && popIso !== planReveal.iso) { setPopPuckEdit(null); setDelAsk(null); showDay(planReveal.iso) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planReveal])
  const confirmPick = () => {
    const ids = [...pickSel]
    if (pickFor === '') finishNewNote(ids)
    else if (ids.length && pickFor) writeCal(() => addPuckPeople(pickFor, ids))
    shutPick()
  }

  /* Seed the add-input modal with the fields a board's "+ Add" seeds
     (interactions.ts, the `data-inpadd` door) — but NOT its kind: this door opens on OL (owner D917, 15 Oct 26),
     the board's add keeps the first commitment kind — and with NO
     canEditSched refusal: page-rights parity means everyone may file their
     OWN input from their own calendar, the same reach a member already has
     on the Inputs table's own + Add. A member's Person field is already
     hidden inside the dialog (inputedit.tsx ~695, canEditSched-gated), so
     the ME seed here is exactly what ends up saved regardless of who opened
     it. */
  /* ONE SEED WITH THE LIST'S "+ Input" SINCE D729 (ui/inputedit.tsx newInputSeed) — the same window, opened the same
     way; this door hands in the day (or the days dragged across), the List's hands in none. */
  const openAdd = (from: string, until?:string) => {
    setInpEdit(newInputSeed(from, until))
    notify()
  }
  const closePop = () => { showDay(null); setPopPuckEdit(null); setDelAsk(null) }
  /* THE GUARD RAIL'S CLOSE OF THE OPENED DAY (step KR — his D2825; the plan §3's `inputsday` row): its ✕, Escape's own
     path — a picker up is settled as its Cancel settles it, so a new note whose words passed to the people picker is
     written with no people, as the ✕ keeps it; the delete question goes with it. Counted by its place in the order of
     windows up, as before (ui/guard.ts) */
  useGuardOpen('inputsday', popIso != null, closePop)

  /* ---- the pointer: two machines on the one grid, wired once; they read the latest handlers through a ref -------- */
  const tapEntry = (entry: any) => {
    if (entry.kind === 'input') {
      const r = INPUTS.find((x: any) => x.iid === entry.iid)
      if (r) { setInpEdit(r); notify() } // object resolve — never index
      return
    }
    showDay(entry.fromIso)
    /* a note with WORDS opens already in its own edit box; one that holds people and no words has none to edit, so
       its tap just opens the day (its people are changed on the note there) */
    const sec = calNow().pucks.find((p: any) => p.id === entry.pid)
    if (sec && !String(sec.text || '').trim()) { setPopPuckEdit(null) }
    else { setPopPuckEdit(entry.pid); setPuckDraft(sec?.text || '') }
  }
  const live = useRef({ tapEntry, pickDate, openAdd, step: (_n: number) => {} })
  live.current.tapEntry = tapEntry; live.current.pickDate = pickDate; live.current.openAdd = openAdd
  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    /* a press that begins on a bar or a planning note: a tap opens it, a drag moves it by days; a finger slid sideways
       from one turns the month, as it does from empty space */
    const offDrag = initCalDrag(el, {
      onTap: entry => live.current.tapEntry(entry),
      onSwipe: (dx, dy) => { if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy)) live.current.step(dx < 0 ? 1 : -1) },
      /* carried to the month's side and held, the month turns and the bar rides on into it (owner D897, D898) */
      onTurn: dir => live.current.step(dir),
    })
    /* a press that begins on a date: everyone may file his OWN input from his own calendar (the reach a member already
       has on the List's add form), so a pick is never refused here */
    const offPick = initCalPick(el, {
      canPick: () => true,
      onTap: iso => { setKb(null); setAt(iso); live.current.pickDate(iso) },
      onPicking: setDrawn,
      onRange: (a, b) => { setKb(null); live.current.openAdd(a, b) },
      onSwipe: dir => live.current.step(dir),
      /* a run held at the month's side turns it, and the run goes on into the next month or the last (owner D897, D898) */
      onTurn: dir => live.current.step(dir),
    })
    return () => { offDrag(); offPick() }
  }, [])

  const cur = CALMONTH || { y: new Date().getFullYear(), m: new Date().getMonth() + 1 }
  /* year rollover mirrors RangeCal.tsx's own step(), adjusted for CALMONTH's
     1-12 month (RangeCal's `view.m` is the 0-11 a JS Date uses).
     setCalMonth is a bare module-let write (state/view.ts's idiom) — it
     repaints NOTHING on its own, so each step must notify() the store the
     way InputsPage's own toggle does. Caught on the live view, not by the
     suite: the tests drove CALMONTH directly and never saw the stuck title. */
  const step = (n: number) => {
    slideDirRef.current = n
    const m0 = (cur.m - 1) + n
    setCalMonth({ y: cur.y + Math.floor(m0 / 12), m: ((m0 % 12) + 12) % 12 + 1 })
    notify()
  }
  /* keep the pointer machines' stepper current — see `live` above (the gesture effect, wired once, must always call the
     CURRENT month stepper, never the one captured on its first render, which would page from the wrong month forever) */
  live.current.step = step
  /* the title's wheels (D1562): a jump, not a page — nothing slides in */
  const jumpTo = (y: number, m: number) => { slideDirRef.current = 0; setCalMonth({ y, m }); notify() }
  const goToday = () => {
    const d = new Date(); const ny = d.getFullYear(), nm = d.getMonth() + 1
    /* Today reads as a jump, not a page — slide only when it actually crosses a
       month, and in the direction it travels (forward if it lands later). */
    slideDirRef.current = (ny * 12 + nm) - (cur.y * 12 + cur.m) < 0 ? -1 : 1
    setCalMonth({ y: ny, m: nm }); notify()
  }

  /* ---- THE KEYBOARD (owner D621, D626 — the set stands as drawn): arrows move from date to date and turn the month at
     its ends; Shift and the arrows stretch a run; Enter opens the day, or files "+ Input" for the run; Escape closes
     the front window, then lets a run go; Delete, on an input in the opened day, removes it — asking first (below, in
     the day's list). ONE tab stop for the month, as the SANS month has. ---- */
  useLayoutEffect(() => {
    const iso = wantFocus.current
    if (!iso) return
    const el = gridRef.current?.querySelector<HTMLElement>(`[data-icday="${iso}"]`)
    if (el) { wantFocus.current = null; el.focus({ preventScroll: false }) }
  })
  const moveTo = (iso: string) => {
    const y = +iso.slice(0, 4), m = +iso.slice(5, 7)
    setAt(iso); wantFocus.current = iso
    if (y !== cur.y || m !== cur.m) { slideDirRef.current = y * 12 + m > cur.y * 12 + cur.m ? 1 : -1; setCalMonth({ y, m }); notify() }
  }
  const ARROWS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
  const onKey = (iso: string) => (e: ReactKeyboardEvent) => {
    if (e.target !== e.currentTarget) return
    const by = ARROWS[e.key]
    if (by !== undefined) {
      e.preventDefault()
      const to = addDays(iso, by)
      if (e.shiftKey) setKb(k => ({ anchor: k ? k.anchor : iso, end: to }))
      else setKb(null)
      moveTo(to)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (kb) { const [a, b] = kb.anchor <= kb.end ? [kb.anchor, kb.end] : [kb.end, kb.anchor]; setKb(null); openAdd(a, b) }
      else pickDate(iso)
    } else if (e.key === 'Escape') {
      /* the front window first, then the run (the plan §3.6). The keyboard is on a date — the page BEHIND the window —
         where the shell leaves Escape to whatever has it (ui/FloatWindow.tsx), so the date itself closes its day. */
      /* …BUT ONLY WHILE THE DAY IS THE WINDOW IN FRONT (the bug check of 3 Nov 26, walker W1 S01): with the settings or the
         Calendar window in front of it, the date closed the day BEHIND them and left the front one up. Then the key is the
         shell's, which closes the front window ("one Escape, the newest window" — F2, F7). */
      if (popIso) { if (frontWin() && frontWin() !== 'inputsday') return; e.preventDefault(); e.stopPropagation(); closePop() }
      else if (kb) { e.preventDefault(); e.stopPropagation(); setKb(null) }
    }
  }

  /* THE SLIDE. After the month's DOM is in place, run the new grid in from the
     side the page turned: next (finger swept left, or ›) enters from the right,
     previous from the left. The Web Animations API plays it on the SAME element
     — no re-key, no second panel — so it never disturbs the gesture listeners
     or the layout. `dir` is consumed each run, so only a real page slides; the
     first open and the seed-month jump (dir 0) don't. Also a no-op when the
     browser honours prefers-reduced-motion, and where `animate` is absent
     (jsdom under test). */
  useLayoutEffect(() => {
    const dir = slideDirRef.current
    slideDirRef.current = 0
    if (!dir) return
    const el = gridRef.current
    if (!el || typeof el.animate !== 'function') return
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const from = dir > 0 ? 28 : -28
    el.animate(
      [{ transform: `translateX(${from}px)`, opacity: 0.25 }, { transform: 'translateX(0)', opacity: 1 }],
      { duration: 240, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur.y, cur.m])

  /* ONE LIFT, EVERY DRAG (owner, 6 Sep 26 — "once I drop the item it should
     flash to show where the new item ended up"). A drop here writes to the
     store, and that write REBUILDS this whole surface, so the landing cannot be
     painted at the drop: the drag marks an address first (lift.ts markLand) and
     this pass flashes it in the very commit that rebuilt it. Deliberately NO
     dep list — every commit is a candidate, and the marked node may appear in
     one that no single dependency describes (the popover's sections and seated
     pucks, and the month grid's chips once a chip move marks one). Its idle
     cost is one null check; lift.ts, not this effect, decides when the mark is
     spent, so a repaint can never restart a flash. */
  useLayoutEffect(() => { paintLand() })

  const cells = monthCells(cur.y, cur.m)
  /* the flat cell list chunked into weeks of 7 — each renders as its own flex
     row (.ic-week) so a packed day grows its week's height instead of spilling
     over the weeks below; see the body's own comment. monthCells always pads to
     a multiple of 7, so every chunk is a full week. */
  const weeks: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  const todayIso = isoToday()

  /* ---- the bars: every input the filters let through, as entries; each week lays out its own ---------------------- */
  const items = monthItems(calRows(), { fPerson, fType, fSearch })
  const answers = flyMonth(cur.y, cur.m, calUnit())   // the page's own squadron's flying plan, never the war loaded's
  const shortOn = (iso: string) => unitDayFacts(calUnit(), iso).short   // …and its holidays' tags, as their kind is

  /* ---- ON A PHONE THE MONTH TAKES THE FULL SCREEN (D653, D664): the week rows share the height from the month's top
     to the foot of the screen — measured from what the browser really shows, and measured again when that changes (its
     own bars sliding away, a turn of the phone, the rows above the month growing). A FLOOR, never a limit: a row is
     never squeezed under three lines, so a short screen or a six-week month makes the month taller than the screen and
     the WHOLE PAGE scrolls — the month has no scroll of its own. On a desktop the rows share the height the same way
     and the lines are seven. ---- */
  const topRef = useRef<HTMLDivElement>(null)
  const sizes = narrow ? PHONE : DESK
  const [fit, setFit] = useState(() => fitLanes(NaN, weeks.length, sizes))
  useLayoutEffect(() => {
    const el = gridRef.current
    if (!el) return
    const measure = () => {
      const vv = window.visualViewport
      /* the visible screen, as the browser's bars leave it — but not as a keyboard leaves it: a month that shrank for the
         keys and grew back as they went jumped twice, behind the box being typed in (D1081); with the keys up the page
         scrolls to the box instead (kbscroll.ts) */
      /* the layout's full height, and its top, from the fixed mark (kbscroll.ts screenBox): his iPhone, the keys up and the
         screen panned, gives the window's height as what is left below the visible top and every box from that top */
      const sb = vv ? screenBox(vv) : null
      const lay = sb ? sb.layH : window.innerHeight
      const h = vv && lay - vv.height <= KEYBOARD_MIN ? vv.height : lay
      const top = el.getBoundingClientRect().top - (sb ? sb.layTop : 0) + (window.scrollY || 0)
      const next = fitLanes(h - top - 12, weeks.length, sizes)
      setFit(f => (f.row === next.row && f.lanes === next.lanes ? f : next))
    }
    measure()
    window.addEventListener('resize', measure)
    window.visualViewport?.addEventListener('resize', measure)
    const ro = typeof ResizeObserver !== 'undefined' && topRef.current ? new ResizeObserver(measure) : null
    if (ro && topRef.current) ro.observe(topRef.current)
    return () => { window.removeEventListener('resize', measure); window.visualViewport?.removeEventListener('resize', measure); ro?.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeks.length, narrow])
  const lanes = expanded ? EVERY_LANE : narrow ? fit.lanes : DESK_LANES
  /* the month's one tab stop: where the keyboard last was, else today, else the 1st */
  const firstIso = cells.find(Boolean) as string
  const tabAt = at && at.slice(0, 7) === firstIso.slice(0, 7) ? at : todayIso.slice(0, 7) === firstIso.slice(0, 7) ? todayIso : firstIso
  const run = drawn || (kb ? (kb.anchor <= kb.end ? { a: kb.anchor, b: kb.end } : { a: kb.end, b: kb.anchor }) : null)

  const KIND_SAY: Record<string, string> = { ph: 'public holiday', off: 'Off day', nf: 'no-fly day' }
  const nameOf = (id: any) => (PEOPLE[id] ? PEOPLE[id].cs : String(id))
  /* a desktop bar's tooltip (D632 — "pointing at a bar shows who placed it"): who, what, when, and the small-print line */
  const tip = (it: BarItem) => {
    const r = it.rows[0]
    const dates = it.a === it.b ? fmtDay(it.a) : `${fmtDay(it.a)} – ${fmtDay(it.b)}`
    const hours = r.allday ? '' : ` · ${hhmm(r.s)}–${hhmm(r.e)}`
    /* a titled input's bar has room for its name only — its kind is said here (D717's row for the month) */
    /* …and EVERYONE in it — the named people A to Z, then its placeholder (D721, D727; the item's own `people`) */
    /* …and that it is CANCELLED, with its reason: the bar has room for neither (D767), a tooltip has */
    return [`${it.people.map(nameOf).join(', ')} · ${it.word}${it.kind ? ' · ' + it.kind : ''} · ${dates}${hours}`, cxSays(r), placedLineOf(it.rows)].filter(Boolean).join('\n')
  }

  /* THE DAY POPOVER — a day's inputs, remark and planning notes without
     leaving the month view. A plain function rather than a separate
     component: it closes over this component's own state setters
     (setPopIso, setPopPuckEdit, the two drafts) the same way the render
     body below already does, and splitting it out avoids a wall of
     ternaries inline in the JSX return. */
  const renderPop = (iso: string) => {
    const entries = dayEntries(iso, { fPerson, fType, fSearch }, mode)
    const saved=INPUTS.find((r:any)=>r.iid===savedId&&inputsInMode([r],mode).length&&inputCoversDate(r,fmt(iso)))
    const revealed=!!saved&&!itemsOn(iso,items).some(it=>it.rows.includes(saved))
    const titles = calNow().titles
    const hasRmk = !!titles[iso]
    const sched = canEditOwn()
    /* Enter commits by handing off to the SAME blur handler that already
       commits (rather than a second copy of the write), so there is exactly
       one place per field that decides what "commit" means. */
    const blurOnEnter = (e: ReactKeyboardEvent) => { if (e.key === 'Enter') (e.target as HTMLElement).blur() }
    /* ESCAPE WHILE THE DAY'S TITLE IS TYPED PUTS THE TITLE BACK AND LEAVES THE DAY OPEN (owner D732, 10 Oct 26 — the
       note box's manners, D731 (9); the roll-call's MISSING row of that batch's check). The title box is IN the day's
       window, and the shell's rule is "Escape closes the window in front": Escape to give up on a title closed the
       whole day. The box takes the key first: the title as last saved shows again, the keyboard leaves the box, and
       nothing is written; the next Escape, with the keyboard nowhere, is the window's as before. `titleGone`: leaving
       the box is how a title is SAVED, and the blur this Escape causes still holds what was typed — it is that
       Escape's, and writes nothing. Cleared by that blur, and by the next focus or keystroke in the box (a key
       pressed with the keyboard elsewhere is followed by no blur). */
    const titleKey = (e: ReactKeyboardEvent) => {
      if (e.key !== 'Escape') { blurOnEnter(e); return }
      e.preventDefault(); e.stopPropagation()
      titleGone.current = true
      setRmkDraft(titles[iso] || '')
      ;(e.target as HTMLElement).blur()
    }
    /* SECTION DRAG (admin) — the Matrix roster drag's shape scaled down: the
       handle starts it, elementFromPoint + the row-half rule track it, and
       the release resolves "after X" to "before whatever follows X" in this
       day's own section order. Window listeners for the life of one drag. */
    const startSecDrag = (e: React.PointerEvent, id: string) => {
      if (e.button != null && e.button !== 0) return
      e.preventDefault()
      setSecDrag(id)
      let over: { id: string, after: boolean } | null = null
      /* the note under a point — by a move, and again after an edge scroll slid the notes under a still pointer */
      const hoverAt = (x: number, y: number) => {
        const el = document.elementFromPoint(x, y)
        const row = el && (el as Element).closest ? (el as Element).closest('[data-sec]') : null
        let overId = row?.getAttribute('data-sec') ?? null
        let after = false
        if (row) {
          const r = (row as HTMLElement).getBoundingClientRect()
          after = r.height > 0 && y > r.top + r.height / 2
        }
        /* ONE LINE A GAP (owner D890 for the Leave War, D891 here — "Yes fix them too"): a note's lower half and the
           upper half of the note below it are ONE drop (the release resolves "after X" to "before whatever follows
           X"), so the hover names that following note and the line is drawn once, on its top edge. Only the last
           note keeps its line on its foot; over the note just above the one being dragged, no line. */
        if (row && after && overId !== id) {
          const next = row.nextElementSibling
          const nextId = next && next.matches('[data-sec]') ? next.getAttribute('data-sec') : null
          if (nextId) { overId = nextId; after = false }
        }
        if (overId !== (over?.id ?? null) || after !== (over?.after ?? false)) {
          over = overId ? { id: overId, after } : null
          setSecOver(over)
        }
      }
      /* CARRIED TO THE EDGE, THE VIEW FOLLOWS (owner D893, 15 Oct 26 — "Yes", after D892 on the Leave War): held near
         the top or foot of the day's list, the list scrolls that way at the app's one edge feel (`./edgescroll`). */
      let px = e.clientX, py = e.clientY
      const auto = edgeAutoScroll({
        from: e.currentTarget as Element, axis: 'y', touch: e.pointerType === 'touch', x: px, y: py,
        onScroll: () => hoverAt(px, py),
      })
      const move = (ev: PointerEvent) => { px = ev.clientX; py = ev.clientY; auto.point(px, py); hoverAt(px, py) }
      const end = (commit: boolean) => {
        auto.stop()
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', cancel)
        window.removeEventListener('keydown', esc, true)
        if (dragCancelRef.current === cancel) dragCancelRef.current = null
        setSecDrag(null); setSecOver(null)
        /* A COMMITTED DROP WITH A TARGET FLASHES WHERE THE THING ENDED UP,
           MOVED OR NOT (7 Sep 26; the owner's words are "once I drop the item
           it should flash to show where the new item ended up", and IN PLACE is
           where it ended up — the Leave War grid already reads this way for a
           drop on a row's own grip). Only a cancel, or a release with nothing
           under it, shows nothing — hence this one early return.
           The flash is DEFERRED through a mark rather than written here, on
           every branch, because the state clears above already guarantee a
           re-render: React is about to rewrite this row's className to drop
           `dragging`, and an imperative class added now would go with it. The
           layout effect paints in that very commit, so nothing is left waiting. */
        if (!commit || !over) return
        const landSel = `[data-sec="${id}"]`     // one address, whichever way the drop resolves
        if (over.id === id) { markLand(landSel); return }   // dropped on itself
        const secs = dayEntries(iso, { fPerson, fType, fSearch }).pucks
        let beforeId: string | null = over.id
        if (over.after) {
          const ix = secs.findIndex((s: any) => s.id === over!.id)
          beforeId = secs[ix + 1]?.id ?? null
        }
        if (beforeId === id) { markLand(landSel); return }  // resolves to its own place
        /* a real move: the same mark, but the write is what rebuilds the
           popover, and movePlanSection may still refuse it as a no-op — either
           way the section is there to flash when the layout effect runs. */
        markLand(landSel)
        writeCal(() => movePlanSection(id, beforeId))
      }
      const up = () => end(true)
      const cancel = () => end(false)
      /* ESCAPE WHILE A NOTE IS CARRIED PUTS IT BACK (as a bar carried on the month — D1581; the bug check of 3 Nov 26,
         walker W1 S23c: Escape closed the whole day window with the note still in the hand). The carry is the newest
         thing on screen: heard first (the window, capture) and kept, so the day stays open; the release after it finds
         no carry, and nothing moves. */
      const esc = (ev: KeyboardEvent) => { if (ev.key !== 'Escape') return; ev.preventDefault(); ev.stopImmediatePropagation(); end(false) }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', cancel)
      window.addEventListener('keydown', esc, true)
      dragCancelRef.current = cancel        // popover close → cancel, don't reorder
    }
    /* DRAG A SEATED PUCK — reorder it, swap it, or lift it off the row (owner,
       23 Aug 26 "i just drag them out … just like edit schedule mode"; 24 Aug 26
       "shift the pucks around … when I move pucks over each other it will swap
       the crew"). It rides the puck itself (no handle): a small drift arms the
       drag and the chip follows the finger. On release —
         • over ANOTHER slot in the same row → SWAP the two (dropping onto an
           empty slot just moves it there, the blank riding back to the vacated
           slot — movePuckPerson),
         • back on its OWN slot / between cells → nothing, a cancel,
         • OUTSIDE the row → drop the person (togglePuckPerson, the removal).
       A press that never drifts is left alone, so a plain tap still does nothing
       destructive (right-click is the other deliberate remove). The lifted chip
       is pointer-events:none (.pk-drag), so elementFromPoint reads the slot UNDER
       the finger, not the chip; the gaps are opacity:0 (not visibility:hidden)
       so an empty slot is a real drop target too. */
    const startPkDrag = (e: React.PointerEvent, rowId: string, personId: string, fromIx: number) => {
      if (e.button != null && e.button !== 0) return       // left button / touch only
      const chip = e.currentTarget as HTMLElement
      const x0 = e.clientX, y0 = e.clientY
      let dragging = false
      try { chip.setPointerCapture(e.pointerId) } catch (_) { /* older engines */ }
      /* which slot is the finger over? cell null / ix -1 when the point is
         between cells; inRow false once it has left the row altogether. */
      const slotAt = (ev: PointerEvent) => {
        const over = document.elementFromPoint(ev.clientX, ev.clientY) as Element | null
        const inRow = !!(over && over.closest && over.closest(`[data-secpucks="${rowId}"]`))
        const cell = over && over.closest ? over.closest(`[data-secpucks="${rowId}"] .ic-secpk`) as HTMLElement | null : null
        const ix = cell && cell.dataset.pkidx != null ? +cell.dataset.pkidx : -1
        return { inRow, ix, cell }
      }
      const clearLit = () => document.querySelectorAll(`[data-secpucks="${rowId}"] .pk-swap-target`).forEach(x => x.classList.remove('pk-swap-target'))
      /* CARRIED TO THE EDGE, THE VIEW FOLLOWS (owner D893): held near the top or foot of the day's list the list
         scrolls at the app's one edge feel (`./edgescroll`). The lifted chip rides the list, so how far the list has
         run since the press is added back into its offset — it stays under the finger — and the slot under the still
         finger is read again. */
      const sc = findScroller(chip, 'y')
      const top0 = sc ? sc.el.scrollTop : 0
      let lastX = x0, lastY = y0
      const follow = () => {
        const ran = sc ? sc.el.scrollTop - top0 : 0
        chip.style.transform = `translate(${lastX - x0}px, ${lastY - y0 + ran}px)`
        const { ix, cell } = slotAt({ clientX: lastX, clientY: lastY } as PointerEvent)
        clearLit()
        if (cell && ix >= 0 && ix !== fromIx) cell.classList.add('pk-swap-target')   // show the swap target
      }
      let auto: ReturnType<typeof edgeAutoScroll> | null = null
      const move = (ev: PointerEvent) => {
        if (!dragging && Math.abs(ev.clientX - x0) < 6 && Math.abs(ev.clientY - y0) < 6) return
        if (!dragging) {
          dragging = true; chip.classList.add('pk-drag'); document.body.classList.add('ic-dragging')
          // the edge scroll starts with the drag itself — a press that never drifts is a tap and scrolls nothing
          auto = edgeAutoScroll({ from: chip, axis: 'y', touch: e.pointerType === 'touch', x: x0, y: y0, onScroll: follow })
        }
        lastX = ev.clientX; lastY = ev.clientY
        auto?.point(lastX, lastY)
        follow()
      }
      const done = (ev: PointerEvent | null) => {
        auto?.stop()
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', cancel)
        window.removeEventListener('keydown', esc, true)
        if (dragCancelRef.current === cancel) dragCancelRef.current = null
        clearLit()
        chip.classList.remove('pk-drag'); chip.style.transform = ''
        document.body.classList.remove('ic-dragging')
        if (!dragging || !ev) return                        // a tap, not a drag — leave the puck seated
        const { inRow, ix } = slotAt(ev)
        if (!inRow) writeCal(() => togglePuckPerson(rowId, personId))                          // off the row → drop
        /* Released back on its OWN slot: a committed drop with a target, so it
           flashes where it ended up — in place (7 Sep 26; the owner's "show
           where the new item ended up"). Straight onto the chip, no mark: there
           is no write, so nothing rebuilds this row and nothing re-renders that
           could wipe the class (the seated puck's className is a constant, and
           this whole drag is imperative — that is why `.pk-drag` works too). */
        else if (ix === fromIx) landOn(chip)
        /* a swap/move LANDS somewhere else, so it flashes there — the SLOT it
           landed in, marked before the write that rebuilds the row
           (src/ui/lift.ts). A drop OFF the row is a removal with no landing
           place, so it marks nothing. */
        else if (ix >= 0) {
          markLand(`[data-secpucks="${rowId}"] .ic-secpk[data-pkidx="${ix}"]`)
          writeCal(() => movePuckPerson(rowId, fromIx, ix))
        }
        // inRow but between cells (ix -1) → a cancel, leave it seated, no flash
      }
      const up = (ev: PointerEvent) => done(ev)
      const cancel = () => done(null)
      /* …and a puck carried off its note the same (W1 S23c's twin): once it is lifted, Escape seats it back; a press that
         never drifted is no carry and leaves Escape alone */
      const esc = (ev: KeyboardEvent) => { if (ev.key !== 'Escape' || !dragging) return; ev.preventDefault(); ev.stopImmediatePropagation(); done(null) }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', cancel)
      window.addEventListener('keydown', esc, true)
      dragCancelRef.current = cancel        // popover close → cancel, don't drop/swap
    }
    /* what the day lists: every input covering it, as the month's own items (one a record — ui/inputscal-model.ts),
       plus the one just saved where no filter lets it through, so a save is never answered with an empty day */
    const list = itemsOn(iso, items)
    /* …as the WHOLE input (Sol's read of the code, 10 Oct 26: a shared input shown by ONE of its records read as that
       man's alone, and its Delete took his record and left the others behind out of sight). It IS one record now
       (owner D756), so the saved record is the whole of it. */
    if (revealed) list.unshift(...monthItems([saved], { fPerson: 'all', fType: 'all', fSearch: '' }))
    /* nothing listed, yet the day HAS inputs when no filter is asked: the filters hide them all (D731 (2), below) */
    const hidden = !list.length && (fPerson !== 'all' || fType !== 'all' || !!fSearch) && itemsOn(iso, monthItems(calRows(), { fPerson: 'all', fType: 'all', fSearch: '' })).length > 0
    const own = unitDayFacts(calUnit(), iso)   // the page's squadron's holiday name and tag, as its kind is
    const kind = dayTag(answers[iso] || flyAnswer(iso, calUnit()), own.short)
    const name = own.name
    const kindWord = !kind ? undefined
      : kind.kind === 'nf' ? 'No fly'
        : (kind.kind === 'ph' ? 'Public holiday' : 'Off day') + (name && !/^(ph|off day|off)$/i.test(name.trim()) ? ' · ' + name : '')
    const openInput = (r: any) => { setInpEdit(r); notify() }
    /* DELETE on a line removes that input — ASKING FIRST (D621): a key pressed by a slip must not take a man's leave
       away. Only where its reader may delete it (the write path's own rule, perms.ts — the screen mirrors it and says
       who can); the question is put under the line, and Escape puts it away without closing the day. */
    const onLineKey = (it: BarItem) => (e: ReactKeyboardEvent) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return
      e.preventDefault()
      const ct = e.currentTarget as HTMLElement
      delAt.current = (ct.closest('.icard') as HTMLElement | null) || ct
      const r = it.rows[0]
      /* AN INPUT OF SEVERAL PEOPLE (the plan §3.13; on the one record — owner D756, D755 (3): a person in it "may always
         withdraw himself" — the one-rule plan §4.9): whoever may delete it for everyone (its filer, an admin —
         perms.ts mayDeleteInput, asked of the RECORD) is asked about everyone; a person IN it who may not is asked
         about himself; anyone else is told who can. "Several" is how many are in it — never how many records. */
      if (it.people.length > 1) {
        const all = mayDeleteInput(r)
        if (!all && !it.people.some(p => isMe(p))) {
          /* one body with every other door's (ui/inputedit.tsx sharedRefusal; to its filer, the switch off: D731 (8)) */
          HOOKS.toast(sharedRefusal([r], 'delete this for everyone'), 'warn'); return
        }
        askedAll.current = all
        setDelAsk(it.key); return
      }
      /* an input filed for ALL AVAIL / ALL has no owner to name — the one who may is whoever FILED it (Sol's read of the
         code, 9 Oct 26: the editor's read-only line was corrected and this keyboard door still said "Only ALL AVAIL …") */
      if (!mayDeleteInput(r)) {
        /* …and to that filer himself, with the members' switch off, that the switch is off (D731 (8) — the roll-call's
           find: a member files for ALL AVAIL only while it is on, D702) — `sharedRefusal`, the one body. An input of
           one named person says F3's delete line — the man, its filer while he may, an admin (his D2944; Fable's scenario
           design for the FULL check, 29 Nov 26, M1: this door still said "Only Hex or an admin …", no filer) — the one
           body every other door says (ui/inputedit.tsx oneManRefusal). One filed for ALL AVAIL / ALL says "delete this for
           everyone", as the input of several above and every other door do (the FULL check's walk, chat 214, W13). */
        HOOKS.toast(isPlaceholderInput(r) ? sharedRefusal([r], 'delete this for everyone')
          : oneManRefusal(r, 'delete this input'), 'warn'); return
      }
      askedAll.current = false
      /* AN UPCHIT WHOSE DELETE GIVES A DOWNCHIT ITS DAYS BACK (owner D1022) is asked on the upchit sheet instead — the one
         question, saying what comes back; its Delete is the delete (ui/MedMoveConfirm.tsx) */
      const back = upchitDeleteAsk(r)
      if (back) { setMedMove({ iid: r.iid, ask: { kind: 'updel', ...back }, via: 'delete', said: 'Input deleted' }); notify(); return }
      setDelAsk(it.key)
    }
    const doDelete = (it: BarItem) => {
      setDelAsk(null)
      /* found again by its id: an Undo under the open question may have handed back another object for the same input */
      const live = INPUTS.find((x: any) => x.iid === it.rows[0].iid)
      if (it.people.length > 1) {
        /* THE QUESTION'S INTENT IS READ FIRST, AND DECIDES (`askedAll`; Astra's read of this batch, 10 Oct 26 — finding 1).
           Asked about EVERYONE: everyone goes if that is still his to do, else it is refused in words — never turned
           into taking himself out. Asked about HIMSELF: only he goes, whatever he may do by now — a right gained while
           the question stood (the switch turned on again, an admin back in his own view) must not turn "Take me out"
           into a delete of the whole input. */
        if (askedAll.current) {
          /* (gone meanwhile: said so) */
          if (!live) HOOKS.toast('That input is no longer there', 'warn')
          else if (mayDeleteInput(live)) { if (removeInput(live)) HOOKS.toast(`Input deleted for ${everyoneIn(it)}`, 'ok') }
          else HOOKS.toast(sharedRefusal([live], 'delete this for everyone'), 'warn')
          return
        }
        /* HE TAKES HIMSELF OUT — the one writer, with everyone but him (ui/inputedit.tsx commitInput: the one change a
           person in an input may always make, D755 (3)); the input goes on for the others. Where he is the only one
           left in it by now, it is his own input and taking himself out is deleting it. */
        if (!live || !idsOf(live).some((p: any) => isMe(p))) return
        const rest = idsOf(live).map(String).filter(p => !isMe(p))
        if (rest.length ? commitInput(live, draftOf(live), rest) : removeInput(live)) HOOKS.toast('You are out of this input', 'ok')
        return
      }
      /* in one batch with the rules' own words, as the window's delete (ui/inputedit.tsx delNow) */
      HOOKS.toastBatch(() => { if (live && removeInput(live)) HOOKS.toast('Input deleted', 'ok') })
    }
    return (
      /* A WINDOW ON THE SHELL (owner D641: it is dragged about and the month behind it still works — so a tap on
         another date re-points this same window, and an input saved behind it shows in it at once). No veil, no close
         on an outside press; it closes by its ✕, by Escape, or by another date taking its place. On a phone it stands
         on the foot of the screen at two heights (D648, the SANS day's own manner) — and opens at the TALL one, with
         an admin's "+ Note" and "+ Pucks" in its bar beside the date (owner D683, 9 Oct 26, from his phone). */
      <FloatWin id="inputsday" title={dayWord(iso)} sub={kindWord} testid="win-inputsday" className="inputsday" rests tallFirst onClose={closePop}
        tools={sched ? <>
          <button type="button" className="abtn sm" id="icAddPuck"
            onClick={() => { setPopPuckEdit(''); setPuckDraft('') }}>+ Note</button>
        </> : null}>
        {/* PINNED: the day's title and "+ Input" stay while the list scrolls under them */}
        <div className="sd-top">
          {/* the day TITLE (owner, 22 Aug 26 — "beside the date, I can input free text there, and it will show up as the
              title on the calendar view"). A scheduler edits it in place (commit on Enter / blur; Escape gives up what
              was typed and leaves the day open — D732, `titleKey`); a member reads it. */}
          {sched ? (
            <input id="icRmkEdit" className="ic-title-edit" placeholder="Day title…"
              aria-label="Day title" value={rmkDraft}
              onFocus={() => { titleGone.current = false }}
              onChange={e => { titleGone.current = false; setRmkDraft(e.target.value) }}
              onBlur={() => {
                if (titleGone.current) { titleGone.current = false; return }      // Escape put the title back: nothing is written
                writeCal(() => setDayRemark(iso, rmkDraft))
              }}
              onKeyDown={titleKey} />
          ) : hasRmk ? (
            <span className="ic-title-ro">{titles[iso]}</span>
          ) : null}
          {/* everyone may add — the reach a member already has on the List's own add form */}
          <div className="sd-acts">
            <button type="button" className="abtn primary sd-add" id="icPopAdd" onClick={() => openAdd(iso)}>+ Input</button>
          </div>
        </div>
        <div className="sd-list" data-testid="idy-list">
            {/* THE NOTES (owner D684, 9 Oct 26 — "For the +note, perhaps just have a function to add pucks on the text
                written, instead of a +pucks button"; D688 "more compact"; D692 drawing A; D694; D695). ONE kind of
                section: a note holds words, people, or both. Its words are one slim line with a small pencil and
                cross; its people stand four across straight under them, the schedule's own pucks, a dashed "+" the
                last of them; a note of people and no words has no line of words at all — the people, the "+", then
                the pencil (which adds words) and the cross. An admin drags the ⠿ handle to rearrange notes; members
                read them, nothing more. A person is taken off as before (D689): his puck dragged off the note, or
                onto another to swap; a right-click removes too. "+ Note" is in the window's bar (D683). */}
            {entries.pucks.length > 0 && (
              <div className="ic-secs">
                {entries.pucks.map((p: any) => {
                  const ids: string[] = Array.isArray(p.ids) ? p.ids : []
                  const ppl = ids.some(Boolean), words = String(p.text || '').trim()
                  /* a note with neither is not kept (state/plan.ts) — one saved empty before D684 draws nothing */
                  if (!words && !ppl) return null
                  const editing = sched && popPuckEdit === p.id
                  const dragCls = secDrag === p.id ? ' dragging'
                    : secDrag && secOver && secOver.id === p.id ? (secOver.after ? ' dragover after' : ' dragover') : ''
                  const pick = () => { openPick(p.id, iso) }
                  const tools = sched && <>
                    {!ppl && <button type="button" data-pkadd={p.id} className="ic-note-ppl" aria-label="Add people to this note" title="Add people" onClick={pick}>+</button>}
                    <button type="button" data-ppedit={p.id} aria-label={words ? 'Edit note' : 'Add words to this note'} title={words ? 'Edit' : 'Add words'}
                      onClick={() => { setPopPuckEdit(p.id); setPuckDraft(words) }}><PenIcon solo /></button>
                    <button type="button" data-ppdel={p.id} aria-label="Delete note" title="Delete this note"
                      onClick={() => writeCal(() => removePlanPuck(p.id))}>✕</button>
                  </>
                  return (
                    <div key={p.id} className={'ic-sec' + dragCls} data-sec={p.id}>
                      {sched && (
                        <span className="ic-sechandle" data-sechandle={p.id} title="Drag to reorder"
                          style={{ touchAction: 'none' }}
                          onPointerDown={e => startSecDrag(e, p.id)}>⠿</span>
                      )}
                      {/* `data-secpucks` is the whole note: a puck let go anywhere on it is a swap or a cancel, and only
                          one let go OUTSIDE it is taken off (startPkDrag) */}
                      <div className={'ic-poppuck ic-note' + (ppl ? ' has-ppl' : '') + (!words && !editing ? ' no-words' : '')} data-secpucks={p.id} data-testid={'idy-note-' + p.id}>
                        {editing ? (
                          <input className="ic-poppuck-edit" autoFocus value={puckDraft}
                            aria-label="Edit planning note" onChange={e => setPuckDraft(e.target.value)}
                            onBlur={() => {
                              if (noteGone.current) return                     // Escape put the box away: nothing is written
                              /* emptied, a note WITH people loses its words and stays (D695); one without is left as it was */
                              const t = puckDraft.trim()
                              if (t !== words && (t || ppl)) writeCal(() => editPlanPuck(p.id, t))
                              setPopPuckEdit(null)
                            }}
                            onKeyDown={noteKey} />
                        ) : words ? <span className="ic-poppuck-txt">{words}</span> : null}
                        {(words || editing) && tools}
                        {ppl && (
                          /* the app's own canonical pucks. Clicks STOP here: the injected puck() markup matches the
                             document-level routeClick's `.puck[data-person]` branch, which would silently toggle the
                             schedule pages' selection from inside this window. A removed puck BLANKS its slot rather
                             than closing the gap (togglePuckPerson), so an empty cell holds the position and the
                             survivors never shift; data-pkidx is the slot's index, read by startPkDrag. */
                          <div className="ic-secpucks" onClick={e => e.stopPropagation()}>
                            <div className="ic-secpk-grid">
                              {ids.map((id: string, i: number) => !id ? (
                                <span key={'g' + i} className="ic-secpk ic-secpk-gap" data-pkidx={i} aria-hidden="true" />
                              ) : (
                                /* a seated puck carries NO ✕ (owner, 24 Aug 26): drag it onto another puck to SWAP, onto
                                   an empty slot to MOVE, or off the note to REMOVE; a right-click also removes (desktop).
                                   touchAction:none so the drag doesn't scroll the window under the finger. */
                                <span key={id} className="ic-secpk" data-pkidx={i} style={sched ? { touchAction: 'none' } : undefined}
                                  onPointerDown={sched ? (e => startPkDrag(e, p.id, id, i)) : undefined}
                                  onContextMenu={sched ? (e => { e.preventDefault(); writeCal(() => togglePuckPerson(p.id, id)) }) : undefined}
                                  title={sched ? `${PEOPLE[id] ? PEOPLE[id].cs : id} — drag to swap, off the note to remove` : (PEOPLE[id] ? PEOPLE[id].cs : id)}>
                                  <span className="seat" dangerouslySetInnerHTML={{ __html: puck(id, 0, true, '') }} />
                                </span>
                              ))}
                              {sched && <button type="button" className="ic-pkadd" data-pkadd={p.id} aria-label="Add people to this note" title="Add people" onClick={pick}>+</button>}
                            </div>
                          </div>
                        )}
                        {!words && !editing && tools}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            {/* A NEW NOTE: its words, and "+ people" beside the box — so a note of people and no words can be made
                (D695). The box and its button are ONE thing being made: the keyboard moving between the two saves
                nothing (a Tab from the words used to save them as a note of their own and take the button away before
                it could be pressed — the day-window check, Astra's scenario 2.1); leaving the pair saves the words.
                "+ people" hands the words to the picker and closes the box: the picker's OK makes the note, words
                and people together, in one step. */}
            {sched && popPuckEdit === '' && (() => {
              const leave = (e: { relatedTarget: EventTarget | null }) => {
                const to = e.relatedTarget as HTMLElement | null
                if (noteGone.current) return                                   // Escape put the box away: nothing is written
                if (pickingNew.current || (to && to.closest && to.closest('.ic-newnote'))) return
                const t = puckDraft.trim()
                if (t) writeCal(() => addPlanPuck(iso, t))
                setPopPuckEdit(null); setPuckDraft('')
              }
              return (
                <div className="ic-newnote">
                  {/* eslint-disable-next-line react-doctor/no-autofocus -- the box opens only because "+ Note" was pressed to type a note: the keys go where he asked, as every box the app opens to be typed in does */}
                  <input className="ic-poppuck-edit" autoFocus value={puckDraft} aria-label="New planning note"
                    placeholder="e.g. brief the new guy"
                    onChange={e => setPuckDraft(e.target.value)} onBlur={leave} onKeyDown={noteKey} />
                  <button type="button" className="ic-pkadd ic-newnote-ppl" id="icNewNotePpl" aria-label="Add people to this note"
                    onPointerDown={e => e.preventDefault()} onBlur={leave} onKeyDown={noteEsc}
                    onClick={() => { if (!openPick('', iso, puckDraft.trim())) return; pickingNew.current = true; setPopPuckEdit(null); setPuckDraft('') }}>+ people</button>
                </div>
              )
            })()}

            {/* THE INPUTS — everyone listed, the list scrolls, never "+ more" (D648). Each is THE INPUT CARD (owner
                D718–D724, 10 Oct 26 — ui/InputCard.tsx, its words from ui/inputcard-model.ts): the one card the Inputs
                list draws on a phone too, so the two cannot differ. A shared input names everyone (D721) — its row of
                pucks and their own LATE tags went with that; who placed it is "By Saber" where the card says it at all
                (D723, D724), and the day and the time of it stay in the input's window. */}
            {/* A DAY WHOSE INPUTS A FILTER HIDES SAYS SO (owner D731 (2), 10 Oct 26 — "No inputs match on this day." with a
                "Clear filters" button beside it). It said "No inputs on this day. Tap + Input to add one." while
                inputs the filter left out stood on it (walker C of the input card's check, scenario 81) — nothing told
                him the filter was the reason. `hidden`: the day has inputs when no filter is asked. A day with none at
                all says what it always said, whatever the filters are. */}
            {list.length === 0 ? (
              hidden
                ? <p className="sd-empty sd-empty-f" data-testid="idy-empty"><span>No inputs match on this day.</span>
                  {onClearFilters && <button type="button" className="abtn ghost" data-testid="idy-clear" onClick={onClearFilters}>Clear filters</button>}</p>
                : <p className="sd-empty" data-testid="idy-empty">No inputs on this day. Tap + Input to add one.</p>
            ) : (
              <>
                <h3 className="sd-gh" data-testid="idy-count">{list.length} input{list.length > 1 ? 's' : ''}</h3>
                {list.map(it => {
                  const r = it.rows[0]
                  /* several PEOPLE in it — the record's own list (D756), never how many records */
                  const team = it.people.length > 1
                  /* the question standing on THIS line keeps the words it was asked in (`askedAll`, above) */
                  const forAll = team && (delAsk === it.key ? askedAll.current : mayDeleteInput(r))
                  const when = cardWhen(r, it.b, iso)
                  return (
                    <InputCard key={it.key} id={it.key} tid="idy" facts={cardOf(it.rows, undefined, when)} when={when} flash={litOn.has(it.key)}
                      late={lateNoteOf(it.rows, lateWord)} oil={oilSignNote(oilSignDay(r))} onOpen={() => openInput(r)} onKey={onLineKey(it)}
                      onDoc={() => { setDocView({ row: r }); notify() }}>
                      {/* HANGS FROM THE CARD THE DELETE KEY ACTED ON (owner D1628, 4 Nov 26): the input window's Delete question
                          and this one are one question, so they look the same — a card at the control (ui/AskCard.tsx) */}
                      {delAsk === it.key && (
                        <AskCard at={delAt.current} onCancel={() => setDelAsk(null)} testid="idy-ask" label="Delete this input?"
                          onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setDelAsk(null) } }}
                          question={!team ? 'Delete this input?' : forAll ? `Delete this input for ${it.ph ? '' : 'all '}${everyoneIn(it)}?` : 'Take yourself out of this input?'}>
                          <button type="button" className="abtn danger" data-testid="idy-del-yes" onClick={() => doDelete(it)}>{team && !forAll ? 'Take me out' : 'Delete'}</button>
                          <button type="button" className="abtn primary" data-testid="idy-del-no" autoFocus onClick={() => setDelAsk(null)}>{team && !forAll ? 'Stay in' : 'Keep'}</button>
                        </AskCard>
                      )}
                    </InputCard>
                  )
                })}
              </>
            )}
        </div>
      </FloatWin>
    )
  }

  /* THE MULTI-SELECT PUCK PICKER (owner, 23 Aug 26 — "a placeholder view to
     select a few pucks at 1 go by clicking a few then press ok"). Opens from
     a note's "+" (pickFor is that note's id → the ticks are added to it) or the "+ people" of a note being written
     (pickFor='' → the note is made on OK, its words and its people together — D684, D695). The category buttons LIGHT UP
     everyone in a category at once (personMatchesCat, the same predicate the
     highlight chips use), toggling the whole group. People already on the
     target row are shown ticked-and-locked so a re-pick can't double them. */
  const renderPicker = () => {
    /* the signed-in person's own squadron's people (multi-squadron step 3 — the Inputs page stays on his own, D2132) */
    const roster = rosterOf(pageUnit('own'), isoToday()).filter(id => !PEOPLE[id].archived && !PEOPLE[id].special)
    const seated = new Set<string>(pickFor ? (((calNow().pucks.find((p: any) => p.id === pickFor)?.ids) || []).filter(Boolean)) : [])
    const toggle = (id: string) => setPickSel(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
    /* HIGHLIGHT = a visual fade, never a selection (owner, 24 Aug 26). Toggling
       a chip lights/darkens its key in pickHi; a puck stays bright when it
       clears the lit chips, otherwise it fades. Selecting is still one tap on
       the puck itself, bright or faded. */
    const toggleHi = (k: string) => setPickHi(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n })
    /* chips within a category are alternatives, across categories they narrow —
       (A or B) and SC-Day (owner, 24 Aug 26 — "CAT A and B for SC D"). Same body
       as the schedule pages' highlight (matchesHiSet, state/view.ts), so the
       picker and the strip can't disagree. */
    const matchesHi = (id: string) => matchesHiSet(PEOPLE[id], pickHi)
    const close = cancelPick, confirm = confirmPick     // the picker's ends are the component's (above): Escape uses them too
    /* the roster is grouped by seat, the way the aircrew palette lays its crew
       out (owner, 24 Aug 26 — "arrange them just like how the placeholders
       arranges them"): Pilots, WSOs, then SANS — split the SAME pilots-then-WSOs
       way (owner, 24 Aug 26) — then Personnel. An empty group is simply dropped
       rather than drawn as a bare heading.
       Within every group the crew read in CAT-ladder order, highest first: FI,
       IR, IP, … for pilots; FI, IW, … for WSOs (owner, 24 Aug 26 — "the cat
       hierarchy order … the order I told previously"). byCrew is the shared
       reading-order comparator (engine/people.ts) — seat, then CAT ladder
       descending, then callsign — the SAME order the availability panel uses,
       one body so the two cannot drift. Each group here is one seat, so byCrew's
       seat term ties and the ladder decides; Personnel (no CAT) stay callsign-
       sorted. */
    const inSeat = (seat: string) => roster.filter(id => !PEOPLE[id].san && PEOPLE[id].seat === seat).sort(byCrew)
    /* SANS carry a seat too; FCP are the SANS pilots, everyone else (RCP — the
       only other aircrew seat) the SANS WSOs. Using `!== 'FCP'` for the WSO side
       rather than `=== 'RCP'` guarantees no SANS member can fall through the two
       groups and vanish from the picker. */
    const sansSeat = (fcp: boolean) =>
      roster.filter(id => PEOPLE[id].san && (fcp ? PEOPLE[id].seat === 'FCP' : PEOPLE[id].seat !== 'FCP')).sort(byCrew)
    const groups: [string, string[]][] = [
      ['Pilots', inSeat('FCP')], ['WSOs', inSeat('RCP')],
      ['SANS · Pilots', sansSeat(true)], ['SANS · WSOs', sansSeat(false)],
      ['Personnel', inSeat('GND')],
    ]
    const puckBtn = (id: string) => {
      const on = pickSel.has(id), already = seated.has(id), dim = !already && !matchesHi(id)
      return (
        <button key={id} type="button" disabled={already} aria-pressed={on || already}
          className={'ic-pickp' + (on ? ' on' : '') + (already ? ' already' : '') + (dim ? ' dim' : '')}
          data-pickp={id} title={already ? 'Already on this row' : (PEOPLE[id] ? PEOPLE[id].cs : id)}
          onClick={() => { if (!already) toggle(id) }}>
          <span className="seat" dangerouslySetInnerHTML={{ __html: puck(id, 0, true, '') }} />
        </button>
      )
    }
    return (
      <div className="ic-pickwrap" onPointerDown={e => { if (e.target === e.currentTarget) close() }}>
        {/* eslint-disable-next-line react-doctor/prefer-html-dialog -- a <dialog> opens in the browser's top layer, above the app's own windows and their stacking order, with its own backdrop and focus rules; the picker sits over its day window on the page's own veil, layered on purpose */}
        <div className="ic-pick" role="dialog" aria-modal="true" aria-label="Add people" tabIndex={-1} onClick={e => e.stopPropagation()}>
          <div className="ic-pick-head">
            <b>Add people</b>
            <span className="ic-pick-n">{pickSel.size} picked</span>
            <button type="button" className="x" id="icPickClose" aria-label="Close" onClick={close}>✕</button>
          </div>
          {/* a NEW note's words, in sight while its people are picked (its box has handed over to this picker) */}
          {pickFor === '' && pickWords && <div className="ic-pick-for" data-testid="ic-pick-for">For the note: <b>{pickWords}</b></div>}
          {/* the CAT/Type/Quals tabs — the SAME grouped strip as the schedule
              (owner, 24 Aug 26: "apply these to all pages"). A chip tap FADES
              everyone NOT in the lit categories so the applicable pucks stand
              out; it never selects them. */}
          <div className="ic-pick-cats">
            {HL_GROUPS.map(([gk, glabel, chips]) => {
              const open = pickGrp === gk
              const active = chips.filter(([k]) => pickHi.has(k)).length
              return (
                <span key={gk} className={'hl-grp' + (open ? ' open' : '')} data-hlgrp={gk}>
                  <button type="button" className={'hl-gtab' + (open ? ' open' : '') + (active ? ' has' : '')}
                    aria-expanded={open} title={`${glabel} filters — fade everyone not in them`}
                    onClick={() => setPickGrp(g => g === gk ? '' : gk)}>{glabel}{active ? <span className="hl-gn">{active}</span> : null}</button>
                  <span className="hl-gchips">{chips.map(([k, t, ttl]) => (
                    <button key={k} type="button" className={'fchip' + (pickHi.has(k) ? ' on' : '')} data-pickcat={k}
                      title={ttl} onClick={() => toggleHi(k)}>{t}</button>
                  ))}</span>
                </span>
              )
            })}
          </div>
          <div className="ic-pick-body">
            {groups.map(([label, ids]) => ids.length === 0 ? null : (
              <div className="ic-pick-grp" key={label}>
                <div className="ic-pick-gh">{label}<span className="ic-pick-gn">{ids.length}</span></div>
                <div className="ic-pick-row">{ids.map(puckBtn)}</div>
              </div>
            ))}
          </div>
          <div className="ic-pick-foot">
            <button type="button" className="abtn" id="icPickCancel" onClick={close}>Cancel</button>
            <button type="button" className="abtn primary" id="icPickOk" disabled={pickSel.size === 0}
              onClick={confirm}>✓ Add{pickSel.size ? ` ${pickSel.size}` : ''}</button>
          </div>
        </div>
      </div>
    )
  }

  /* the page's own squadron's planning calendar, read once a draw (ui/owncal.ts — the reshape plan §3.2 A-ii) */
  const cal = calNow()
  return (
    <div className={'inpcal ib' + (popIso ? ' ic-with-day' : '')} id="inpCal">
      <div className="ib-top" ref={topRef}>
        <div className="ic-head inputs-top">
          {lead}
          <div className="ic-nav">
            <button type="button" className="abtn" id="icPrev" aria-label="Previous month" onClick={() => step(-1)}>‹</button>
            {/* the month's title opens the month and year wheels (D1562); its room is still the widest month (D1122), the
                phone's still its fixed width (D705) */}
            <MonthJump className="ic-mon" testid="ic-mon" y={cur.y} m={cur.m} short={narrow} onMonth={jumpTo} />
            <button type="button" className="abtn" id="icNext" aria-label="Next month" onClick={() => step(1)}>›</button>
            <button type="button" className="abtn" id="icToday" onClick={goToday}>Today</button>
          </div>
          {tools}
        </div>
        {/* "HOW THIS WORKS" AND THE LEGEND — one quiet line under the tools. The fold is FOUR short lines (owner D646:
            "abit wordy" — cut, "the same on the Inputs calendar"; and again by the design vet, D729 — V5, 10 Oct 26: the
            line about red and amber went, because the colour key beside the fold says it, and the other three say the
            same in fewer words); its last states the late cut-off AS IT IS SET, from the setting, so it changes when
            the setting does (D628) — no worked date and no "later is marked LATE"; the date an input missed is said by
            its own LATE tag, in the opened day. The legend names the two colours of a bar — the List's own: an
            absence, a duty ("duty or commitment" until D729) — for everyone. */}
        <div className="ib-sub">
          <button type="button" className="sc-how" data-testid="ib-how" aria-expanded={how} aria-controls="ibHowList" onClick={() => setHow(h => !h)}>
            <span className="sc-how-v" aria-hidden="true" />How this works
          </button>
          <span className="ib-legend" data-testid="ib-legend">
            <span className="ib-key red">absence</span>
            <span className="ib-key amb">duty</span>
          </span>
          <button type="button" className="abtn ib-expand" data-testid="ib-expand" aria-pressed={expanded}
            aria-label={expanded ? 'Show the month compact' : 'Show every input'} title={expanded ? 'Show the month compact' : 'Show every input'}
            onClick={toggleExpanded}>{/* drawn, never typed (D1792 (b)): arrows in while every input shows, out while compact */}
            {expanded ? <CompactIcon /> : <ExpandIcon />}</button>
        </div>
        {how && (
          <ol className="sc-how-list" id="ibHowList" data-testid="ib-how-list">
            <li>Tap a day to open it. Tap a <b>bar</b> to edit it, drag to move it.</li>
            <li><b>Several days:</b> drag across them (phone: hold, then drag).</li>
            <li><b>NF</b> no-fly · green public holiday · grey Off day.</li>
            {/* the cut-off itself in bold (D691) - the same bold the lines above give "bar" and "several days" */}
            <li><span data-testid="ib-how-cut">{(p => <>{p.before}<b>{p.cut}</b>{p.after}</>)(cutParts('inputs', 'File'))}</span></li>
          </ol>
        )}
        {under}
      </div>
      <div className="ib-dow" aria-hidden="true">{WD.map((d, i) => <span key={d} className={i >= 5 ? 'is-we' : ''}>{d}</span>)}</div>
      <div className={'ib-grid' + (run ? ' is-picking' : '')} ref={gridRef} data-testid="ib-grid"
        style={{ ['--ib-row']: fit.row + 'px', ['--ib-head']: sizes.head + 'px', ['--ib-lane']: sizes.lane + 'px', ['--ib-more']: sizes.more + 'px' } as React.CSSProperties}>
        {weeks.map((week, wi) => {
          const wk = layoutBars(week, items, lanes)
          return (
            <div key={wi} className="ib-week" data-testid={'ib-week-' + wi}>
              {/* THE DATES — what a press on empty space lands on */}
              <div className="ib-cells">
                {week.map((iso, ci) => {
                  if (!iso) return <div key={'x' + ci} className="ib-x" />
                  const tag = dayTag(answers[iso], shortOn(iso))
                  const n =itemsOn(iso, items).length
                  const picked = !!run && iso >= run.a && iso <= run.b
                  const cls = 'ib-day' + (ci >= 5 ? ' is-we' : '') + (iso === todayIso ? ' is-today' : '') + (tag ? ' k-' + tag.kind : '') +
                    (picked ? ' is-picked' : '') + (iso === popIso ? ' is-open' : '')
                  return (
                    // eslint-disable-next-line react-doctor/prefer-tag-over-role -- the date's keyboard stop, laid over its cell in the month's grid with no content of its own: a <button> brings the browser's button box and its own press, which the grid's one pointer machine (drag across days, the swipe) would then share
                    <div key={iso} className={cls} data-icday={iso} role="button" tabIndex={iso === tabAt ? 0 : -1} aria-pressed={iso === popIso}
                      aria-label={`${dayWord(iso)}${tag ? ', ' + KIND_SAY[tag.kind] : ''}, ${n ? `${n} input${n > 1 ? 's' : ''}` : 'no inputs'}`}
                      onKeyDown={onKey(iso)} onFocus={() => setAt(iso)} />
                  )
                })}
              </div>
              {/* THEIR HEADS — the number and the tag, then the day's TITLE and the planning notes and pucks, drawn in
                  full above the bars (owner, 22 Aug 26: "if it fills up the whole day box, so be it") */}
              <div className="ib-heads">
                {week.map((iso, ci) => {
                  if (!iso) return <div key={'x' + ci} />
                  const tag = dayTag(answers[iso], shortOn(iso))
                  const rmk = cal.titles[iso]
                  const pucks = cal.pucks.filter((p: any) => p.date === iso)
                  return (
                    <div key={iso} className={'ib-head' + (ci >= 5 ? ' is-we' : '') + (iso === todayIso ? ' is-today' : '')} data-ichead={iso}>
                      <div className="ib-date">
                        <span className="ib-num">{+iso.slice(8, 10)}</span>
                        {tag && <span className={'ib-tag k-' + tag.kind} data-testid={'ib-tag-' + iso}>{tag.text}</span>}
                      </div>
                      {rmk && <div className="ic-rmk" title={rmk}>{rmk}</div>}
                      {/* a note: its words as a chip, and its people as a row of TINY person chips, styled like the app's
                          standard puck (owner, 23 Aug 26): the CATEGORY a colour line on the right, a SANS person a
                          purple line on the left. One note may draw both (D684); either is the note, and drags it. */}
                      {pucks.map((p: any) => {
                        const who = (Array.isArray(p.ids) ? p.ids : []).filter(Boolean), words = String(p.text || '').trim()
                        return (
                          <Fragment key={'p' + p.id}>
                            {words && <div className="ic-chip plan" data-pid={p.id} data-icdrag>{words}</div>}
                            {who.length > 0 && (
                              <div className="ic-pks" data-pid={p.id} data-icdrag>
                                {who.map((id: string) => {
                                  const per = PEOPLE[id]
                                  const cat = per && QCOLOR[per.q]
                                  return <span key={id} className={'ic-pk' + (per && per.san ? ' sans' : '')}
                                    style={cat ? ({ ['--pk-cat']: cat } as React.CSSProperties) : undefined}>{per ? per.cs : id}</span>
                                })}
                              </div>
                            )}
                          </Fragment>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
              {/* THE LINES — one bar across the days an input covers (D626); a bar is not a tab stop: the keyboard opens
                  the day, where every input is listed and reached */}
              <div className="ib-lanes">
                {wk.segs.map(sg => (
                  /* `timed`: an input with hours (a half day too) is drawn LIGHTER than one that takes the whole day — a tint
                     of its colour with a solid edge (D729, V4: "a one-hour appointment looks as heavy as a whole day
                     of leave"; 25-inputs-calendar.css) */
                  /* `innew`: just saved, changed or brought back — the just-added mark, on the month only while no day is
                     open over it (then the day's card wears it, and the bar behind does not light too) */
                  <div key={sg.item.key} className={'ib-bar ' + sg.item.tone + (sg.item.col ? ' kd k-' + sg.item.col : ' duty') + (sg.item.allday ? '' : ' timed') + (sg.head ? '' : ' is-cont') + (sg.tail ? '' : ' is-on') + (sg.item.cx ? ' is-cx' : '') + (barLit(sg.item.key) ? ' innew' : '')}
                    data-iid={sg.item.key} data-fresh={barLit(sg.item.key) ? sg.item.key : undefined} data-icdrag data-testid={'ib-bar-' + sg.item.key} aria-hidden="true" title={tip(sg.item)}
                    style={{ gridColumn: `${sg.c0 + 1} / ${sg.c1 + 2}`, gridRow: sg.lane + 1 }}>{barText(sg.item, narrow)}</div>
                ))}
                {wk.more.map((more, c) => more > 0 && (
                  <button key={'m' + c} type="button" className="ib-more" data-icmore={week[c]!} title={`${more} more on ${fmtDay(week[c])} — open the day`}
                    style={{ gridColumn: c + 1, gridRow: lanes + 1 }} onClick={() => pickDate(week[c]!)}>+{more} more</button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      {popIso != null && renderPop(popIso)}
      {pickFor != null && renderPicker()}
    </div>
  )
}
