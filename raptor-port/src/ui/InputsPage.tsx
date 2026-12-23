/* The Personal inputs page — the three tabs, the Calendar | List switch and its filters, and the LIST itself: a table
   on a desktop, the input card under a heading a day on a phone.

   THE LIST HAS NO FORM OF ITS OWN (owner D729 — the design vet's V1, 10 Oct 26: "The list opens on a form, not on the
   list … one '+ Input' button that opens that same window"; D726: "I don't like too wordy interface"). Until then this
   page carried a second maker of an input — its own fields, its own `add()` and its own copies of every question (the
   document, the upchit's summary, the medical clash, OIL) — beside the window the calendar opens (ui/inputedit.tsx
   InputEditor). It filled a phone's first screen and the top third of a desktop's. ONE door now: "+ Input" opens that
   window, as a day on the calendar does. What the form did and where each thing is in the window:
   docs/superpowers/plans/2026-10-10-inputs-vet-plan.md §2 — the three it alone did were moved first (the "?" beside
   Type → ui/TypeLegend.tsx; an admin's posted-out people for a NEW input; the just-saved row lit). */
import { MONTHS } from './daysfmt'
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { bringRowOnScreen, rowOnScreen } from './onscreen'
import { INPUTS, inputLines, inputsListed, inpLabel, inpKindTag, isLateInput, lateNote, isSansAvail, sansLetters, baseYear, dateOrd, nowStamp, idsOf, facesOf, remarksShown, typeMatches, typeFilterLabel, typeGroup } from '../engine/inputs'
import { OilConfirm } from './OilConfirm'
import { useGuardOpen } from './guard'
import { discardStanding } from './discard'
import { useSquadronChanged } from './squadronchange'
import { PEOPLE } from '../engine/people'
import { hhmm } from '../engine/time'
import { HOOKS } from '../engine/hooks'
import { LOOK_MAX, LOOK_MIN, lookaheadParse, lookaheadLabel, lookaheadSavedNote, lookaheadRange, lookaheadOf, setLookaheadFor, type Lookahead } from '../engine/lookahead'
import { canEditOwn } from '../state/auth'
import { me, isAdmin, mayEditInput, mayAnswerOil, pageUnit } from '../state/perms'
import { askQuietly, OIL_CHANGED } from './oilkey'
import { listReach } from '../state/inputsqn'
import { todayIso } from '../engine/editlog'
import { openWinFor } from '../state/cutoff'
import { rosterOf, onRosterOf } from '../engine/roster'
import { notify } from '../state/store'
import { INPVIEW, setInpView, INPMODE, setInpMode, INPREVEAL, clearInpReveal } from '../state/view'
import { inputsInMode } from './sans-calendar-model'
import { INPEDIT, setDocView, setInpSet, setInpEdit } from './pops'
import { CalIcon, ClipIcon, FilterIcon, GearIcon, ListIcon, MedIcon, PenIcon, SrchIcon, UsersIcon } from './icons'
import { MedicalView } from './MedicalView'
import { medDownAsOf, pendingUpchits } from '../engine/medical'
import { TODAY, keyToIso } from './weeknav'
import { InputsCal } from './InputsCal'
import { SansCal } from './SansCal'
/* the draft shape, the OIL question and the new input's seed are the input window's own — see ui/inputedit.tsx */
import {
  fmtDay, fmtDMY, unfmt, typeOptions, draftOf, saveBatch, oilGate, mergeOil, oilStands, oilAnswered, oilUnansweredWords, oilSignDay, oilSignWords, inputWho,
  rosterOptions as people, archivedOptions, inputTone, newInputSeed,
} from './inputedit'
import { docHas, rowDocIds } from '../state/docs'
import { stampChanged } from '../state/inputstamp'
import { PlaceholderGroup } from './PeoplePick'
import { EVERYONE, personFilterId, personFilterValue, inputPassesPerson, inputMatchesSearch, namesOf } from './inputscal-model'
import { useVersion } from './useStore'
import { RangeCal } from './RangeCal'
import { InputCard } from './InputCard'
import { cardOf, cardWhen, cxOf, cxWhy, lateNoteOf } from './inputcard-model'
import { dayWord, lateWord } from './sanscal-model'
import { useMedia } from './usemedia'

/* ---- the table's own view state: which window, and sorted how ------------
   (owner, Aug 5). The list is a planning tool, so it opens on what is COMING:
   sorted by start date, today at the top, the next two months below it. */

/* THE PAGE'S SQUADRON AND WHAT IT LISTS — one place the page and its tests read (the reshape plan
   docs/superpowers/plans/2026-11-20-multi-sqn-b1-reshape.md §3.2 A-ii, §3.3 C2 and C11). The Inputs page is an own page:
   it stays on his own squadron whatever schedule he picks (D2132) — a master admin's, or a Plan holder's, follows his pick
   (D2197, D2201) — and its filter, rows, groups and look-ahead all read that one squadron (state/perms.ts pageUnit). Its
   rows are every input touching that squadron on any of its days (a leave across a move is on both squadrons' lists —
   C1) and every input naming him, wherever it sits (his own input after his move — C2): a list reader, never a writer. */
// eslint-disable-next-line react-doctor/only-export-components -- the page's squadron, read by the page and its proofs
export const inputsPageUnit = (): string => pageUnit('own')
// eslint-disable-next-line react-doctor/only-export-components -- the page's rows before its filters, read by the page and its proofs
export const inputsPageRows = (): any[] => inputsListed(inputsPageUnit(), me(), undefined, listReach())
// eslint-disable-next-line react-doctor/only-export-components -- the Person filter's people, read by the page and its proofs
export const inputsFilterPeople = (): string[] => people(inputsPageUnit())
// eslint-disable-next-line react-doctor/only-export-components -- the look-ahead the page opens on, read by the page and its proofs
export const inputsLookahead = (): Lookahead => lookaheadOf(inputsPageUnit())
// eslint-disable-next-line react-doctor/only-export-components -- the look-ahead's one writer on this page, read by its proofs
export const setInputsLookahead = (weeks: number | string, toSunday: boolean): boolean => setLookaheadFor(inputsPageUnit(), weeks, toSunday)

/* SANS availability is filed on the SANS calendar and nowhere else (D620): no type list on this page offers it */
const notSans = (t: string) => !isSansAvail(t)
const pad = (n: number) => String(n).padStart(2, '0')
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/* Date normalises an overflowing month for us — 31 Dec + 2 months is 3 Mar,
   not 31 Feb — which is the behaviour a "two months from now" window wants */
const plusMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, d.getDate())

/* The archived / posted-out bodies as their own group in an admin's person
   picker ([ARCH-STACK] step 4, H5 — clearing leave is filed for them). */
function ArchivedGroup() {
  /* (the signed-in person's own squadron's — the Inputs page stays on his own, D2132; multi-squadron step 3) */
  const ids = archivedOptions(inputsPageUnit(), todayIso())   // the day given (the reshape plan §3.2 A-i): the page's today
  if (!ids.length) return null
  return <optgroup label="Posted out / archived">{ids.map(id => <option key={id} value={id}>{PEOPLE[id].cs}</option>)}</optgroup>
}
/* A DELETED man's past inputs stay on record (D299 — [POST-OUT-OUTCOMES], 27 Sep 26), so the filter must still find them:
   the deleted men who still have an input, as their own group. Never offered as WHO a new input is for (they are on no
   picker — D287). (The row's own editor, which kept his name as the row's value, went with the List's pencil — D718,
   10 Oct 26; the input's window keeps it the same way.) */
function DeletedGroup() {
  /* one line a named person of each of his own squadron's inputs (engine/inputs.ts) — read once, not once a man */
  const lines = inputLines(inputsPageRows())
  const ids = rosterOf(inputsPageUnit(), todayIso()).filter(id => PEOPLE[id].deleted && lines.some((r: any) => r && r.person === id))
  if (!ids.length) return null
  return <optgroup label="Deleted">{ids.map(id => <option key={id} value={id}>{PEOPLE[id].cs} (deleted)</option>)}</optgroup>
}
export const DEFAULT_SPAN_MONTHS = 2
/* The quick button now applies the SQUADRON'S look-ahead rather than a fixed
   two months (owner, 28 Aug 26 — "i am able to change the button function to
   show the set duration i can click by default by everyone"). One setting, so
   what the page opens on and what this button offers cannot disagree.
   `plusMonths` and DEFAULT_SPAN_MONTHS are kept: the month arithmetic is still
   the reference's, and the constant is exported and read elsewhere. */
const defaultRange = (now = new Date()) => lookaheadRange(now, inputsLookahead())

/* THE TABLE OPENS ON TODAY → TWO WEEKS, AND ONLY ON THAT (owner, 12 Aug 26 —
   "it is ok to show any inputs from the today's date to 2 weeks down the
   road by default").
   It briefly anchored to the loaded week whenever today fell outside it,
   because with the demo week sitting in Jul 26 and the clock past it the
   page opened EMPTY and read as "my leave vanished". The owner looked at
   that and chose the simpler rule instead: the window is always relative to
   today, full stop. **So the empty table is back whenever the data does not
   reach the next fortnight, and it is deliberate** — a squadron running this
   for real has inputs around today, which is the case being designed for,
   and a window that silently jumps somewhere else is harder to reason about
   than one that is always "the next two weeks". The empty state already
   names the way out ("Change the dates, or pick 'All dates'").
   Two WEEKS, not the two MONTHS the range button offers: this is the glance
   a scheduler wants on opening, while `#inRangeDef` stays the wider sweep. */
export const DEFAULT_SPAN_DAYS = 14
const plusDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
/* The fortnight is now the DEFAULT of a squadron setting rather than a literal
   (owner, 28 Aug 26): `LOOK_STD` is 2 weeks with no Sunday extension, which is
   exactly the today+14 above, so an untouched squadron opens on the same window
   it always did. An admin can make it any number of weeks, optionally running
   on to that week's Sunday. */
// eslint-disable-next-line react-doctor/only-export-components -- the List's first window, the page's own rule kept beside the page that opens on it; the tests of that window import it from here
export function initialRange(now = new Date()) {
  return lookaheadRange(now, inputsLookahead())
}

/* The sort key per column. Dates sort on the ISO date the label implies, with
   the minutes appended, so two inputs on the same day order by time of day.
   The minutes run 0–1439, so they are padded to FOUR digits — the shared
   two-digit pad() let '600' (10:00) sort before '65' (01:05), which put a
   mid-morning input above a small-hours one (audit, 12 Aug 26).
   `mod` is a yyyy-mm-dd stamp, frozen at the edit (ARCH-STACK 1b). Anything
   stamped TODAY is the most recent, so it sorts above every older stamp — the
   same top-of-list position the literal 'now' used to hold (kept as a fallback
   for any pre-freeze record).
   `?? 0`, not `|| 0` (found seeding the demo SANS records, 14 Aug 26): a
   timed row that genuinely starts AT midnight (an AM-half preset — s:0)
   has a real, meaningful minute value of 0, and `0 || 0` reads the same as
   a missing value, so it collapsed onto the exact same sort key as an
   all-day row on the same date — indistinguishable, and the sort's own
   tie-break (this same key, see below) could then no longer tell them
   apart. `??` only falls back to 0 for a genuinely absent s/e. */
const pad4 = (m: any) => String(m).padStart(4, '0')
/* a date as the engine numbers it (yyyymmdd) → 'yyyy-mm-dd' */
const isoOfOrd = (o: number) => `${Math.floor(o / 10000)}-${pad(Math.floor(o / 100) % 100)}-${pad(o % 100)}`
/* EVERY DATE HERE IS READ WITH THE ROW'S OWN YEAR (`r.yr` — [INPUTS-LIST-NEXT-YEAR], 17 Oct 26): the Leave War saves a
   leave approved on a next year's period as a bare label and its anchor year ('Jul 20', 2027 — leavewar/absences.ts
   inputRowFor). Read in the loaded week's year, the list printed it without its year, sorted it among this year's dates
   and counted it inside this year's two weeks, as if the man were away now. The sort, the window and the printed dates
   below all pass `r.yr`, as the schedule, the Leave War and the Medical tab already did. */
const SORTKEY: any = {
  /* its first callsign — of its people A to Z, the first name its row shows (ui/inputscal-model.ts namesOf) */
  name: (r: any) => (namesOf(r)[0] || '').toLowerCase(),
  start: (r: any) => unfmt(r.date, r.yr) + pad4(r.allday ? 0 : (r.s ?? 0)),
  end: (r: any) => unfmt(r.endDate || r.date, r.yr) + pad4(r.allday ? 1439 : (r.e ?? 0)),
  type: (r: any) => String(r.type || '').toLowerCase(),
  remarks: (r: any) => remarksShown(r).toLowerCase(),        // as the column prints it (D948)
  mod: (r: any) => (r.mod === 'now' || r.mod === nowStamp() ? '9999-99-99' : String(r.mod || '')),
}

/* How long a just-added row stays lit — harmonized 15 Aug 26 to the board's
   .sb-fresh timing (FRESH_MS in state/view.ts) so a fresh row reads the same
   way everywhere in the app: a steady box that holds most of this, fading
   only in its last 550ms (see @keyframes inflash in scheduler.css). Long
   enough to still be lit by the time a phone user looks up from the form
   this page's own scroll-into-view now carries them to. */
const FLASH_MS = 6000
/* an input's row in the List — the desktop table's or the phone's card — by the id it is drawn under */
const listRow = (iid: string) => `#inBody [data-iid="${iid}"], #inList [data-iid="${iid}"]`

/* THE DATES THE LIST IS SHOWING, IN FEW WORDS — for the line an empty list prints (D729 — V5: "No inputs 10–24 Oct. Try
   All dates."). Two days of one month share the month ("10–24 Oct"); otherwise each says its own ("28 Oct – 3 Nov",
   "28 Dec – 3 Jan 2027" — a day outside the loaded year keeps its year, as everywhere). A window with a start and no
   end yet — the first of the picker's two taps — is "from 10 Oct". */
// eslint-disable-next-line react-doctor/only-export-components -- the List's dates in few words, read with the input window's date helpers (ui/inputedit.tsx), as the Medical tab reads them too; a model file importing those would draw the input window's whole module graph into it
export function rangeWords(from: string, to: string): string {
  if (from && to) {
    if (from.slice(0, 7) === to.slice(0, 7) && fmtDay(from).split(' ').length === 2) return `${+from.slice(8, 10)}–${fmtDay(to)}`
    return `${fmtDay(from)} – ${fmtDay(to)}`
  }
  return from ? `from ${fmtDay(from)}` : `up to ${fmtDay(to)}`
}

/* Does this input have any day inside the window? OVERLAP, not "starts
   inside": a downchit that began last week and runs through next month is
   live today, and a list that hid it would be lying about who is available. */
const inWindow = (r: any, from: string, to: string) => {
  if (!from && !to) return true
  const s = unfmt(r.date, r.yr)
  if (!s) return true                       // unreadable label — never hide data
  const e = unfmt(r.endDate || r.date, r.yr) || s
  if (from && e < from) return false
  if (to && s > to) return false
  return true
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the page's three tabs, the List's filters, its window of dates and the just-saved mark share one set of state; split, the order of the effects that bring a saved input on screen would move
export function InputsPage() {
  useVersion()
  /* A PHONE, as the stylesheet calls one (06-inputs.css: the same `max-width:820px` at which the table used to be
     restyled into cards) — asked of the browser and followed live, because what is DRAWN differs there, not only how it
     is laid out: the list is the input card under a heading a day (D718, D723), and no table at all. */
  const phone = useMedia('(max-width:820px)')
  const tight = useMedia('(max-width:389px)')   // the narrowest phones: the dates button's shorter words (below, D910)
  /* A member lands on THEIR OWN inputs (owner, 27 Aug 26) — the page is their
     paperwork first — with "Everyone" one pick away in the same filter. A
     scheduler (admin) still opens on the whole squadron. One body, read again at a change of squadron (below), so the
     page asks its edit question once (state/edit-rights-readers.test.ts — the inventory counts each asking). */
  const openingPerson = (): string => canEditOwn() ? EVERYONE : (me() ?? '')
  const [memberPerson, setMemberPerson] = useState(openingPerson)
  const [memberType, setMemberType] = useState('all')
  const [memberSearch, setMemberSearch] = useState('')
  /* the filters are the Inputs tab's alone — the SANS calendar has none (the plan §3.5; its own remembered person and
     search went with its list, D620). What is typed here is kept while he looks at the SANS tab and is there when he
     comes back. */
  const fPerson = memberPerson, setFPerson = setMemberPerson
  const fType = memberType, setFType = setMemberType
  const fSearch = memberSearch, setFSearch = setMemberSearch
  const [filtersOpen,setFiltersOpen] = useState(false)
  /* THE THREE TABS (owner D620, D626, 7 Oct 26 — "I like the 3 tabs across the top but make it less tall"): Inputs · SANS
     · Medical. They replace the mode pair and the view trio as buttons; the state behind them is the same two facts
     (state/view.ts INPMODE — which calendar; INPVIEW — the Inputs tab's Calendar or List, or Medical). `inputsView` is
     which of its two the Inputs tab was left on, so Medical — a tab, not a place opened from somewhere — never decides
     where a tab press lands. */
  const inputsView = useRef<'cal'|'table'>(INPVIEW === 'table' ? 'table' : 'cal')
  /* remembered after each commit, never during a render React may throw away — its one reader is a tab press */
  useLayoutEffect(() => { if (INPVIEW !== 'med') inputsView.current = INPVIEW })
  type Tab = 'inputs' | 'sans' | 'med'
  const tab: Tab = INPVIEW === 'med' ? 'med' : INPMODE === 'sans' ? 'sans' : 'inputs'
  /* ARRIVING ON THE PAGE SHOWS IT FROM ITS TOP. The app kept the window's scroll from page to page (the week opens
     scrolled to its day on a phone) — since 30 Oct 26 every page change puts it at the top (ui/Shell.tsx,
     [LW-LEAVE-SCROLL-CARRY]), and this stays as a second guard — and this page starts with its tabs: found on the first look at the running build
     — the calendar came up scrolled, its tabs and tools hidden under the top bar. (The Tracker does the same on its
     own arrival.) Only where the window IS scrolled, so a layout-less test environment is never asked to scroll. */
  useEffect(() => { if (window.scrollY) window.scrollTo(0, 0) }, [])
  /* AND A CALENDAR TAB TAKES THE SCREEN, NO MORE (owner D664: "It should be a full screen of the phone"). The app's
     body keeps 120px of room at its foot for the week pages' pinned chrome; under a month that fills the screen that
     room made the whole page scroll by an empty strip. While a calendar is up — the Inputs month or the SANS month —
     the body carries `in-cal`, which drops it (the Tracker's `tr-on`, without the lock: a month too tall for the
     screen must still scroll the page). The List and Medical are ordinary long pages and keep it. */
  const monthUp = tab === 'sans' || (tab === 'inputs' && INPVIEW === 'cal')
  useEffect(() => {
    if (!monthUp) return
    document.body.classList.add('in-cal')
    return () => document.body.classList.remove('in-cal')
  }, [monthUp])
  /* the tab the keyboard has just chosen takes the keyboard with it, once it is drawn as the selected one */
  const wantTab = useRef<string | null>(null)
  useLayoutEffect(() => { const id = wantTab.current; if (!id) return; wantTab.current = null; document.getElementById(id)?.focus() })
  const chooseTab = (t: Tab) => {
    if (t === tab) return
    clearInpReveal(); setPinned([])
    if (t === 'med') setInpView('med')
    else { setInpMode(t === 'sans' ? 'sans' : 'member'); setInpView(inputsView.current) }
    notify()
  }
  const [range, setRange] = useState(initialRange)
  /* The admin's default-window editor (owner, 28 Aug 26). Draft values while
     open, so a half-typed number never becomes the squadron's setting. */
  const [lookEdit, setLookEdit] = useState(false)
  const [lookWeeks, setLookWeeks] = useState(() => String(inputsLookahead().weeks))
  const [lookSun, setLookSun] = useState(() => inputsLookahead().toSunday)
  /* what the editor opened with — its two boxes are counted against it (G1-6d, below) */
  const [lookAt, setLookAt] = useState(() => ({ weeks: String(inputsLookahead().weeks), sun: inputsLookahead().toSunday }))
  const [calOpen, setCalOpen] = useState(false)
  const [sort, setSort] = useState({ key: 'start', dir: 1 })
  /* Rows just added, newest first, and rows still flashing — each held by its input's ID, never its index (adding,
     deleting or undoing renumbers INPUTS underneath us) and never its object. THE LIT ONES WERE HELD BY ID FIRST (the
     fresh read of the leftovers batch, 14 Oct 26 — F1): a refused command puts every record back as a NEW object, and a
     light held by object went out on the List while the calendar, which was handed ids, kept it. THE HELD ROWS FOLLOWED
     (the fresh read of D1023, 18 Oct 26 — F1): the upchit sheet now tries a give-back's save and throws it away, and a
     just-saved row held by object vanished from the head of a filtered List the moment the question was asked. */
  /* the OIL ask (owner, 28 Aug 26) — the oilGate payload plus the commit to run on Save: the desktop row's OIL chip.
     (The upchit's summary, the medical clash and the document question were the add form's and the pencil's; both are
     gone — D718, D729 — and an input opened or added from here asks them through its window's own sheets.) */
  const [oilConf, setOilConf] = useState<any>(null)
  /* …a question of its own, with no Input window under it: the guard counts it while it is up (ui/guard.ts, §3.2 (e)), and
     a door closes it by its Cancel — the answers picked dropped, nothing written (step KR, D2825) */
  useGuardOpen('oilrevise', !!oilConf, () => setOilConf(null))
  const [pinned, setPinned] = useState<string[]>([])
  const [flash, setFlash] = useState<string[]>([])
  const isLit = (r: any) => flash.indexOf(String(r.iid)) >= 0
  /* ONE TIMER AN INPUT, started again by every light (F1): the six seconds were one timer from the FIRST light, never
     cleared — an input saved a second time four seconds in lost its mark two seconds later, and saved at 5.6 s showed
     neither box nor note (the note is left unsaid while the mark is on it — ui/seen.ts). */
  const flashT = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  useEffect(() => () => { flashT.current.forEach(t => clearTimeout(t)); flashT.current.clear() }, [])
  /* …AND THE BOX ITSELF STARTS AGAIN. It is a stylesheet animation, and one that is already running does not start
     over because the class is still there: its clock is put back to nought on whatever wears this input's mark — a
     table row's box is on its cells. (Never by re-making the row: its Name button is what the window hands the
     keyboard back to.) No browser, no clocks: jsdom has no getAnimations. */
  const [relit, setRelit] = useState<{ id: string } | null>(null)
  useLayoutEffect(() => {
    if (!relit) return
    document.querySelectorAll('[data-fresh]').forEach(el => {
      if (el.getAttribute('data-fresh') !== relit.id) return
      /* (motion is decoration: nothing here may throw out of a layout effect — the narrow read of the fixes) */
      try { for (const n of [el, ...Array.from(el.children)]) for (const a of ((n as any).getAnimations?.() ?? [])) a.currentTime = 0 } catch (_) { /* the mark still shows; only its clock is the first light's */ }
    })
  }, [relit])
  useEffect(()=>()=>clearInpReveal(),[])
  /* THE PINS AND THE REVEAL GO WHERE THE PAGE'S SQUADRON CHANGES (the guard rail's plan §5.1, Opus F-e — his D2621): the
     page stays mounted across a pick, a bell line's entry and his own move at midnight, and a pin held for 142's List is
     no pin of 149's. (What is drawn meanwhile is already only the page's own list — the pins' filter below.) */
  const pinSqn = inputsPageUnit()
  const pinWas = useRef(pinSqn)
  useEffect(() => {
    if (pinWas.current === pinSqn) return
    pinWas.current = pinSqn
    clearInpReveal(); setPinned([])
  }, [pinSqn])
  /* …AND THE PAGE OPENS AS IT WOULD FRESH ON THE NEW SQUADRON (his D3316, 5 Dec 26 "each sqn is separated"; D3318's A: yes
     as drawn, A1 — docs/mock/2026-12-05-switch-clears-pages/ pictures 4 and 8): Person back to its opening choice, every
     type, no search, the dates the new squadron's own look-ahead — on the List and the Calendar, which share these boxes.
     The tab he is on stays (D3318). The phone's Filters panel, the dates' calendar and the "Default window" editor shut
     with it, as a fresh page has them: the editor's Save writes the squadron the page shows NOW, so 142's draft left open
     would have been saved as 149's (found reading the page, 5 Dec 26). Never kept per squadron (D3317). */
  if (useSquadronChanged(pinSqn)) {
    setMemberPerson(openingPerson()); setMemberType('all'); setMemberSearch('')
    setRange(initialRange()); setLookEdit(false); setCalOpen(false); setFiltersOpen(false)
  }

  /* SCROLL THE NEW ROW INTO VIEW (owner — "once an input is made, the view
     will snap to the input u just made"). The row pins to the top and is lit;
     the new <tr> commits to the DOM after this render, so the lookup runs
     from an effect keyed off the id the reveal just set, which fires once
     React has painted it. */
  const [justAddedIid, setJustAddedIid] = useState<{iid:string} | null>(null)
  const reveal=INPREVEAL
  /* its timer is not cleared when the next reveal comes — each input's light runs its own six seconds (F1, above) —
     so it is owned by `flashT`, whose unmount effect above clears every one */
  // eslint-disable-next-line react-doctor/effect-needs-cleanup -- the light's timer is held in flashT and cleared on unmount by the effect above; clearing it on the next reveal would cut a light short
  useLayoutEffect(()=>{
    const row=reveal&&INPUTS.find((r:any)=>r.iid===reveal.iid&&inputsInMode([r],INPMODE).length)
    if(!row||!reveal||reveal.mode!==INPMODE)return
    /* MOVED TO THE TOP OF THE LIST ONLY WHEN ITS ROW IS NOT ALREADY ON SCREEN (owner, D672, 8 Oct 26 — "if it's already
       in view, undo/redo don't need to snap to view"): an Undo of an input he is looking at used to lift it to the top
       every time. A row brought back by the Undo (it was not drawn a moment ago) is still lifted, so it is found. */
    /* THE ROW IT IS DRAWN AS (Astra's read of the code, 10 Oct 26 — finding 2): a shared input stood under its FIRST
       record A to Z while the page was shown whichever record the save made first, so the look-up had to be turned
       into the id the List drew the entry under. An input is ONE record now (owner D756, 11 Oct 26), so the record the
       page is shown IS the row — looked up inside the List, where the month's bars carry ids of their own. */
    const shown=row
    if(!rowOnScreen(document.querySelector(listRow(shown.iid))))setPinned(p=>[String(row.iid),...p.filter(id=>id!==String(row.iid))])
    setJustAddedIid({iid:shown.iid})
    /* …AND IT IS LIT (D729 — V1). The List's own add form lit the row it had just added — "so the add is visible even
       from a view that would filter it out" — and was the only thing that did: an input saved through its window was
       brought into view dark. With the form gone the window is the List's one door, so the light is given HERE, to
       whatever input the page has just been shown: one added, one changed, one put back by Undo (the month's bar
       has always flashed for all three — `[CAL-CHECK-SEEN]`, "its row does not flash on Undo or Redo"). It comes off
       on a timer; the pin waits for him. */
    const id=String(row.iid)
    setFlash(f=>[id,...f.filter(x=>x!==id)])
    clearTimeout(flashT.current.get(id))
    flashT.current.set(id,setTimeout(()=>{ flashT.current.delete(id); setFlash(f=>f.filter(x=>x!==id)) },FLASH_MS))
    setRelit({id})
  },[reveal])
  useEffect(() => {
    if (!justAddedIid) return
    const el = document.querySelector(listRow(justAddedIid.iid))
    /* BROUGHT ON SCREEN BY THE LEAST MOVEMENT, CLEAR OF THE TOP BAR (ui/onscreen.ts bringRowOnScreen). The browser's own
       "nearest edge" scroll, which this was until 8 Oct 26, put a row that was ABOVE the screen at the window's very top
       — behind the app's sticky bar: an Undo of an input scrolled out of view lifted it to the head of the list and hid
       it there (found by the browser check of D672). Where nothing is laid out it is still that scroll, GUARDED exactly
       like interactions.ts:72-79 — jsdom implements no scrolling at all, so scrollIntoView is simply absent on its
       elements; unguarded it throws out of this effect where no test assertion sees it. */
    bringRowOnScreen(el)
  }, [justAddedIid])

  /* A just-added input rides at the top of the table whatever the filters, the
     window and the sort say (owner, Aug 5). Adding something and watching it
     vanish because it falls outside today's view reads as "it didn't save" —
     the one thing the feedback has to rule out. It is a HOLD, not a new
     ordering: the next touch of the filter bar or a column heading is the user
     arranging the table for themselves, and it releases every pin. */
  const unpin = () => { clearInpReveal();setPinned(p => (p.length ? [] : p)) }

  /* first click on a heading sorts it ascending, a second click inverts it —
     every column the same way round, so there is one rule to remember */
  const sortBy = (key: string) => {
    unpin()
    setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 }))
  }

  /* A dropdown that only closes on the button that opened it is a trap: the
     next click is nearly always the thing the user opened it to get at, and it
     lands on a page the popover is still covering. Close on any press outside
     the picker — mousedown, so it is gone before that press becomes a click. */
  /* IT STAYS OPEN AFTER ITS END DATE IS TAPPED (owner D731 (3), 10 Oct 26 — "Yes to all": the range he chose is in
     sight and a quick button is still one press away). What closes it: a press outside, a quick button, its own
     button — and ESCAPE, as every pop-up of the app (`[CARD-CHECK-SEEN]` 9: it did nothing). The key is taken on its
     way IN (the window, before any other listener) and goes no further: with an input's window up as well, one
     Escape closes this calendar and the next is the window's — never both at once, never what he had typed.
     A FINGER'S PRESS COUNTS AS A PRESS OUTSIDE: `pointerdown` beside `mousedown` — an iPhone sends no mouse press for
     a tap on plain page, so there the calendar could only be closed by its own button. */
  /* ONLY WHILE IT CAN BE SEEN (Astra's scenario design of this batch, 10 Oct 26 — scenario 21). The List can be left by
     the keyboard — Tab to "Calendar", Enter — with no press outside to close this calendar: it stays "open" under a
     List that is hidden, and its Escape would then swallow the first Escape meant for whatever IS in front (an opened
     day stayed up, and the key seemed dead). It listens only while the List is the view shown. */
  const listShown = tab === 'inputs' && INPVIEW === 'table'
  const rangeRef = useRef<HTMLDivElement>(null)
  /* "DEFAULT WINDOW" IS A FORM (G1-6d — his D3446, card 156 part 2: "the Inputs page's 'Default window' counts as a form
     (Weeks ahead and 'run to that week's Sunday')"; picture 07): two boxes, each counted while it differs from how the editor
     opened (D3613 Q-B), reported to the guard (ui/guard.ts `defwin`) while the editor is open for an admin, so a page change,
     the bell's tap that opens another page, Logout — and, since the fix round's item 9 (chat 325), a pick of another
     squadron, the view switch and a bell line on this page — ask "Discard what you typed?" first at two; one closes quietly.
     Its closer, handed over while the editor is open, closes the editor and saves nothing: every door's closing runs it, so
     the editor never stands over another squadron's setting with this one's draft (its Save wrote it there). (`lookMay` —
     the one question whether the editor is drawn, asked once a render: the pencil below reads it too) */
  const lookMay = isAdmin()
  /* …AND IT GOES WITH THE SQUADRON IT OPENED ON (chat 325, G1-fix2 item 1 — the second reads' Opus F5, the security read's
     note, Fable S1): the app's own move — his midnight posting, a right lowered (state/store.ts maybeReenter →
     enterSquadron) — is no door, so no door's closing ran, and the editor stood over the new squadron with the old one's
     draft; its Save wrote it there. A change he did not press asks nothing (D3413, told and not contradicted); the editor
     closes, nothing saved, as the Inputs and SANS settings windows close once the page is another squadron's
     (state/cutoff.ts winStale — no note, as there: D2263's note is not built yet). Closed during the draw (useMonthAsked's
     shape), so the old draft is never drawn over the new squadron; Save refuses on its own as well, a belt. */
  const [lookUnit, setLookUnit] = useState<string | null>(null)
  const lookStale = lookEdit && lookUnit !== inputsPageUnit()
  if (lookStale) { setLookEdit(false); setLookUnit(null) }
  const lookCount = lookEdit && !lookStale && lookMay ?(lookWeeks !== lookAt.weeks ? 1 : 0) + (lookSun !== lookAt.sun ? 1 : 0) : null
  useGuardOpen('defwin', lookEdit, () => { setLookEdit(false) }, !!lookCount, lookCount == null ? null : { boxes: lookCount })
  /* …AND THE CARD STANDS OVER IT, THE DATES POP-UP OPEN (picture 07): a press outside closes the pop-up (below) but keeps the
     editor's draft, so the press on a page tab or the ☰ menu closed it before the card came; while a card names this form
     the pop-up is opened again, so the form stands in view behind the card and Keep editing finds its box (his D3413 142 A) */
  const mineAsked = !!discardStanding()?.forms.some(f => { try { return !!rangeRef.current && f.el() === rangeRef.current } catch { return false } })
  useEffect(() => { if (mineAsked && lookEdit && listShown) setCalOpen(true) }, [mineAsked, lookEdit, listShown])
  useEffect(() => {
    if (!calOpen || !listShown) return
    const away = (e: Event) => {
      /* (a press on the card "Discard what you typed?" is its answer, never a press outside — G1-6d) */
      if ((e.target as Element | null)?.closest?.('[data-testid="discard-card"]')) return
      if (!rangeRef.current || !rangeRef.current.contains(e.target as Node)) setCalOpen(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      /* (the card "Discard what you typed?" hears Escape as Keep editing — never this pop-up's, under it — G1-6d) */
      if (discardStanding()) return
      /* NOT WHILE A BLOCKING POP-UP IS IN FRONT (Astra's read of this batch, 10 Oct 26 — finding 3). The row's chips are
         buttons now, so the keyboard can open the document viewer or the OIL question OVER this calendar with no
         press outside to close it first — and this listener, first in line, kept Escape from the pop-up the person
         is looking at. Every blocking pop-up of the app is an `.airpop` that is not `hidden`; while one is up the key
         is left to it. (An input's WINDOW is not one: it does not block, and the calendar still goes first.) */
      if ([...document.querySelectorAll('.airpop')].some(p => !(p as HTMLElement).hidden && !p.closest('[hidden]'))) return
      e.preventDefault(); e.stopPropagation()
      setCalOpen(false)
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('pointerdown', away)
    window.addEventListener('keydown', esc, true)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', esc, true)
    }
  }, [calOpen, listShown])

  /* A MEMBER MAY FILE INPUTS (owner, 5 Aug 26). The reference's role gate turned a member away with "View only — ask
     a scheduler"; the squadron's inputs are the crews' OWN leave, downchits and detachments, so the people they belong
     to enter them — for themselves, and a duty or a commitment for another man while the members' switch is on (D655).
     Who may file what for whom is asked of the one module (state/perms.ts) by the window and at its save; the schedule
     itself is still an admin's, and ACCEPTING an input into the programme is still a scheduler's act.
     "+ INPUT" OPENS THE WINDOW THE CALENDAR OPENS (D729 — V1), with no date picked: the window says "pick a start
     date" and refuses a save until one is (ui/inputedit.tsx newInputSeed). The filters let go of any input they were
     holding in view, as every other touch of the tools does. */
  const openNew = () => { unpin(); setInpEdit(newInputSeed()); notify() }

  /* NO EDIT IN PLACE (owner D718, D723 — 10 Oct 26: "the edit and cross is not needed because … u can click on it to
     edit it or delete it"). The pencil that turned ONE row into fields (Aug 26), its tick, and the row's cross are
     gone: a tap on a row or a card opens the input's own window (ui/inputedit.tsx), which changes every field — its
     dates too, since this change (`datesHere`) — and deletes it. Every question the row's save asked (the document,
     the upchit's summary, the medical clash, OIL) was the window's own body already, so nothing is asked differently. */
  const openInput = (r: any) => { setInpEdit(r); notify() }

  /* WHAT A ROW'S OIL BUTTON WOULD ASK, for this reader ('' — it has none): `open`, the days nobody has answered, of an input
     of one person or of several; `all`, to change the answer of one person's (D777, D762) */
  const oilTag = (r: any): '' | 'open' | 'all' => (oilSignDay(r) ? 'open' : !several(r) && mayEditInput(r) && oilAnswered(r) ? 'all' : '')
  /* REVISE A RECORDED OIL ANSWER from the row itself (owner, 29 Aug 26 — a
     mistaken "No OIL" used to be revisable only by nudging the input's
     times). No field edit rides along: the sheet re-opens over every
     applicable day with the standing answers pre-loaded (oilGate's force),
     priced off the saved row's own fields (draftOf), and Save rewrites
     row.oil alone — one batch, one undo step. The sync pass reads the new
     answers off the notify like any other write.
     `open` — "OIL?", the sign of a question nobody answered: it asks the days
     still unanswered and leaves the others as they stand (chat 507's row 8,
     D762); "OIL" is the revise, over the whole input. */
  const oilPuts = useRef(0)
  const reviseOil = (r: any, open = false) => {
    /* what the row's button puts, of the input as it is handed: `all` over every day, else over the days still unanswered */
    const ask = (x: any, all = !open) => oilGate(draftOf(x), x, idsOf(x).map(String), all ? { force: true } : { days: 'open' })
    /* …AND THE INPUT AS IT IS NOW: an Undo while the question stands puts it back as a new object, and the answer went onto
       the old one, "OIL decision updated" said and nothing saved (22 Dec 26) */
    const liveOf = (): any => (INPUTS.indexOf(r) >= 0 ? r : (r.iid != null && INPUTS.find((x: any) => x.iid === r.iid)) || null)
    const g = ask(r)
    if (g.kind !== 'ask') return
    setOilConf({
      ...g,
      /* made afresh each time it is put, never the one before with its choice still made in it: an input gone and come back asks the very
         same question, so a key made of the question kept his Yes lit, and a second press of Save wrote it (23 Dec 26) */
      key: `${r.iid} ${++oilPuts.current}`,
      again: () => { const live = liveOf(); return live ? ask(live) : null },
      /* headed for EVERYONE the one answer is written for (D762) — the words of the input's own window ("Ace +1"),
         as every other door of the question says it (ui/inputedit.tsx inputWho); the row's "OIL?" button for an
         input of several is new with D777, and headed it with the one man the record leads with (the second
         re-walk, RX2-2) */
      who: inputWho(r) || g.who,
      commit: (dec: Record<string, number>, same: boolean) => {
        /* an answer alone is a change to the record, which keeps who last changed it and when (D629) — never who answered
           (D2802). `mod` — the date the late rule reads — is NOT moved by it, as before */
        const live = liveOf()
        if (!live) { HOOKS.toast('That input is no longer there — nothing was saved', 'warn'); return }
        /* …THE SAME QUESTION, OR NOTHING (D762, D783, D4356; ui/oilkey.ts): the people and the answers were compared here by hand,
           and not the days, the hours that price them or the kind, so "OIL?" for Sunday wrote Sunday's Yes onto a duty an
           Undo had put back on Saturday. Nothing is written, and it is put again for the input as it is now — where its row
           would still ask, and EVERY day of it is this reader's to answer (his D2262; state/perms.ts mayAnswerOil, the rule the
           save is held to: asked again of a man of a squadron he may only view, he was then told "Blocked: nothing was kept").
           Where not, he is told */
        if (!same) {
          const tag = oilTag(live), may = mayAnswerOil()
          const next = tag === 'open' || (tag && !open) ? askQuietly(() => ask(live, tag === 'all')) : null
          if (next?.kind === 'ask' && next.plan.every(p => may(live, p.iso))) reviseOil(live, tag === 'open')
          else HOOKS.toast(OIL_CHANGED, 'warn')
          return
        }
        if (oilStands(live, dec)) return               // the answer that stands, given again
        if (saveBatch(() => { live.oil = mergeOil(live, dec); stampChanged(live) })) HOOKS.toast('OIL decision updated', 'ok')
      },
    })
  }

  let pinCount = 0
  /* (the signed-in person's own squadron's — the Inputs page stays on his own, D2132; multi-squadron step 3) */
  const pageRows = inputsPageRows()
  let rows = inputsInMode(pageRows, INPMODE)
  /* A SHARED INPUT IS ONE LINE (owner D655 — "shown and edited as one thing"; the plan §3.13) — and since the one-rule
     build it IS one record with the list of its people (owner D756, 11 Oct 26; the plan
     docs/superpowers/plans/2026-10-11-one-rule-plan.md §4.5): a row a record, the Name naming EVERYONE in it, A to Z,
     its placeholder last (D727 — "Saber +3" until 10 Oct 26). The filters show an input when ANY of its people passes,
     or its placeholder does, and the search finds it by any of their callsigns — one body with the month and the
     opened day (ui/inputscal-model.ts); it sorts by its first callsign — the first name it shows. "Several people" is
     how many are IN the record (`several`), never how many records. */
  const several = (r: any) => idsOf(r).length > 1
  rows = rows.filter((r: any) => inputPassesPerson(fPerson, r))
  if (fType !== 'all') rows = rows.filter((r: any) => typeMatches(fType, r.type))
  if (fSearch) rows = rows.filter((r: any) => inputMatchesSearch(r, fSearch))
  rows = rows.filter((r: any) => inWindow(r, range.from, range.to))
  {
    const key = SORTKEY[sort.key] || SORTKEY.start
    const cmp = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0)
    /* start date is the tie-break on every other column, so two rows that
       match on the sorted column still come out in a stable, useful order —
       deliberately NOT multiplied by sort.dir, so that secondary order reads
       the same (earliest first) whichever way the primary column is sorted.
       A FINAL index tiebreak, found seeding the demo SANS records (14 Aug
       26): sorting BY 'start' (or 'end') itself makes that "secondary"
       check a no-op — same key as the primary, by construction — so ties
       fell through to Array.sort's native stability, which keeps the
       PRE-SORT array order in both directions alike. Two rows sharing an
       exact key usually show identical text (several "all day" rows on one
       date), where that is invisible; it stopped being invisible the moment
       one tied row had its OWN distinct label (a half-day AM offer, minute
       0, keying identically to "all day" on the same date) — a second click
       no longer inverted the visible list. Breaking the remaining tie on
       each row's ORIGINAL position, WITH sort.dir this time, guarantees a
       genuine reversal regardless of what ties on the sorted column itself. */
    const idx = new Map(rows.map((r: any, i: number) => [r, i]))
    rows.sort((a: any, b: any) =>
      cmp(key(a), key(b)) * sort.dir || cmp(SORTKEY.start(a), SORTKEY.start(b))
      || (idx.get(a)! - idx.get(b)!) * sort.dir)
  }
  /* the pinned rows go on top, ahead of everything the sort just decided, and
     they are removed from the body of the list so a pin never shows twice.
     Deleted and undone rows fall out here — a pin is an id, found again in
     INPUTS as it stands; a row that has left INPUTS simply is not found. */
  {
    /* A PIN IS ITS INPUT'S ONE ROW, ONCE (Sol's read of the calendar job's bug check, 8 Oct 26 — one filing was drawn
       twice while a shared input was a record a man and a pin pointed at one of them). A pin points at a RECORD and
       the record is the row, so each is listed once. */
    /* …AND ONLY FROM THE PAGE'S OWN LIST (the guard rail's plan §5.1, Opus F-e — his D2621): a pin is found in all of
       INPUTS, so his own 142 duty saved on 142's List and pinned would stand at the head of 149's List, its "OIL?" button
       with it, once 149 is picked. A pin the page does not list is not drawn (and the pins are cleared where the page's
       squadron changes — above). */
    const listed = new Set(pageRows)
    const pins = [...new Set(inputsInMode(pinned.map(id => INPUTS.find((x: any) => String(x.iid) === id)).filter(Boolean), INPMODE))].filter(r => listed.has(r))
    if (pins.length) rows = pins.concat(rows.filter((r: any) => pins.indexOf(r) < 0))
    pinCount = pins.length
  }
  /* ON A PHONE THE LIST IS THE INPUT CARD UNDER A HEADING A DAY (owner D718, D723 — 10 Oct 26; ui/InputCard.tsx, the
     card the opened day draws). In date order — a phone's list has no column headings to sort by: each day's inputs
     all-day first, then by the hour they start, then by callsign. An input of several days stands under its FIRST
     day and its corner says the day it runs till. A pinned input (just saved, and hidden by a filter or the
     window) is brought to the head of the list WITH ITS DAY: that day's heading comes first — the card carries no
     date of its own, so the heading says it — the pinned input first under it. Worked out only where it is drawn. */
  const dayGroups = !phone ? [] : (() => {
    const first = (r: any) => dateOrd(r.date, r.yr) ?? 0
    const whoOf = (r: any) => namesOf(r)[0] || ''   // its first callsign, of its people A to Z
    const byDay = (a: any, b: any) =>
      first(a) - first(b) || (a.allday === b.allday ? 0 : a.allday ? -1 : 1) || (a.allday ? 0 : (a.s ?? 0) - (b.s ?? 0)) ||
      whoOf(a).localeCompare(whoOf(b), undefined, { sensitivity: 'base' })
    /* ONE HEADING A DAY (Sol's read of the code, 10 Oct 26): a just-saved input kept in view stood under a heading of
       its own, so a day that also held an input the filters show was drawn twice, each with half the count. The day
       is grouped ONCE; a day holding a just-saved input comes first, whole, that input first inside it. */
    const pins = new Set(rows.slice(0, pinCount))
    const byIso = new Map<string, any[]>()
    for (const r of rows.slice().sort(byDay)) { const iso = isoOfOrd(first(r)); if (!byIso.has(iso)) byIso.set(iso, []); byIso.get(iso)!.push(r) }
    const groups = [...byIso].map(([iso, list]) => {
      const held = list.filter(r => pins.has(r))
      return { key: 'day:' + iso, iso, pinned: held.length > 0, rows: held.concat(list.filter(r => !pins.has(r))) }
    })
    groups.sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1))   // a stable sort: date order is kept inside each part
    return groups
  })()

  const RANGE_ALL = 'All dates'
  /* ON THE NARROWEST PHONES (under 390 — an iPhone SE or mini at 375) the top row holding the List's two buttons (D910)
     runs out of room, and the switch, the filter and the gear keep their size, so the dates button says the same in
     fewer letters: "15–29 Oct" in one month, "28 Sep–12 Oct" across two — the same dates. On any phone a label that
     prints a year ("28 Dec → 11 Jan 2027") is too long for the row too and takes the short form; one day reads once. */
  const fromTo = (a: string, b: string) => {
    /* "15 Oct" / "15 Oct 2027" — the day, the month, and a year where fmtDay prints one; what the two share is said once
       ("4 Jan–1 Feb 2027", never the year twice) */
    if (a === b) return a
    const [ad, am, ay = ''] = a.split(' '), [bd, bm, by = ''] = b.split(' ')
    const yr = by ? ' ' + by : ''
    if (ay === by) return am === bm ? `${ad}–${bd} ${bm}${yr}` : `${ad} ${am}–${bd} ${bm}${yr}`
    return `${a}–${b}`
  }
  /* (a label that prints a year: fmtDay's three words — its year is two digits since D1096, so never a 4-digit test) */
  const short = tight || (phone && (fmtDay(range.from).split(' ').length > 2 || fmtDay(range.to).split(' ').length > 2))
  const rangeLabel = (!range.from && !range.to) ? RANGE_ALL
    : short && range.from && range.to ? fromTo(fmtDay(range.from), fmtDay(range.to))
    : (range.from ? fmtDay(range.from) : '…') + ' → ' + (range.to ? fmtDay(range.to) : '…')
  /* the arrow reads as the direction the column is going, not as a button */
  const th = (key: string, label: string) => (
    <th className={'insort' + (sort.key === key ? ' on' : '')} data-sort={key}
      aria-sort={sort.key === key ? (sort.dir > 0 ? 'ascending' : 'descending') : 'none'}
      title={`Sort by ${label.toLowerCase()}`} onClick={() => sortBy(key)}
      /* the keys sort it too, as a click does (React Doctor's click-events-have-key-events, 6 Nov 26 — the design guide's §3) */
      tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sortBy(key) } }}>
      {label}<span className="inarrow">{sort.key === key ? (sort.dir > 0 ? '▲' : '▼') : ''}</span>
    </th>
  )

  /* the Medical button's badges: TWO counts in the sections' own colours —
     red for down now, amber for owing an upchit (owner, 27 Aug 26 — "show
     the amber count as well"; one summed red number hid which kind of
     attention was needed). As of the app's notional today (weeknav.TODAY —
     the one literal). Derived per render like everything medical, so they
     can never lag the table. */
  const medIso = keyToIso(TODAY)
  const medOrd = +medIso.slice(0, 4) * 10000 + +medIso.slice(5, 7) * 100 + +medIso.slice(8, 10)
  const medDownN = medDownAsOf(medOrd).filter((e: any) => onRosterOf(e.person, inputsPageUnit(), medIso)).length
  const medPendN = pendingUpchits(medOrd).filter((e: any) => onRosterOf(e.person, inputsPageUnit(), medIso)).length
  /* THE SANS TAB IS THE SANS CALENDAR AND NOTHING ELSE (owner D620, 7 Oct 26: SANS availability "leaves the List and is
     filed on the SANS calendar only, which has no list of its own"; the plan §3.5: "the SANS tab has no filters" — the
     Highlight does that job, and the counts ignore filters by ruling, D581). So in that mode the Calendar | List pair,
     the Filters button and the List itself are not drawn; Medical stays, as it is one tab of the three. */
  const sansUp = tab === 'sans'
  const listUp = tab === 'inputs' && INPVIEW === 'table'
  const calUp = tab === 'inputs' && INPVIEW === 'cal'
  const appliedFilters = tab !== 'inputs' ? [] : [fPerson!==EVERYONE?(PEOPLE[personFilterId(fPerson)]?.cs??fPerson):'',fType!=='all'?typeFilterLabel(fType):'',fSearch.trim()?`Search: ${fSearch.trim()}`:''].filter(Boolean)

  /* the tabs: a tab list in the usual manner — one tab stop, the arrow keys move along it and round its ends, and the
     keyboard goes with the tab it chose */
  const TABS: [Tab, string, string][] = [['inputs', 'inMemberMode', 'Inputs'], ['sans', 'inSansMode', 'SANS'], ['med', 'inMedBtn', 'Medical']]
  const tabKey = (e: ReactKeyboardEvent, i: number) => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!by) return
    e.preventDefault()
    const to = TABS[(i + by + TABS.length) % TABS.length]
    wantTab.current = to[1]
    chooseTab(to[0])
  }
  const tabsRow = (
    <div className="inputs-tabs" role="tablist" aria-label="Inputs">
      {TABS.map(([t, id, label], i) => (
        <button key={t} type="button" role="tab" id={id} className="intab" aria-selected={tab === t} tabIndex={tab === t ? 0 : -1}
          title={t === 'inputs' ? 'Leave, medical, duties and other commitments' : t === 'sans' ? 'SANS availability — who has committed, and how many more are needed'
            : 'Who is medically down, owing an upchit, or upchitted'}
          onClick={() => chooseTab(t)} onKeyDown={e => tabKey(e, i)}>
          {t === 'inputs' ? <CalIcon /> : t === 'sans' ? <UsersIcon /> : <MedIcon />}
          <span className="intab-t">{label}</span>
          {/* the Medical tab SIGNALS (owner, 27 Aug 26): red for down now, amber for owing an upchit — a badge that reads
              0-quiet, never a control that comes and goes with the data */}
          {t === 'med' && medDownN > 0 && <span className="medcount" title="Medically down now">{medDownN}</span>}
          {t === 'med' && medPendN > 0 && <span className="medcount pend" title="Owing an upchit">{medPendN}</span>}
        </button>
      ))}
    </div>
  )
  /* UNDER THE INPUTS TAB: one small switch, Calendar | List (D620 — "for inputs maybe still have the option to have list
     mode"), and the filters — the Inputs tab's alone; the SANS calendar has neither (its Highlight does that job, and
     its counts ignore filters by ruling, D581). On a phone the filters fold behind one button.

     THE SWITCH KEEPS ITS PLACE (owner D687, 9 Oct 26 — from his iPhone: "the calander/list button jumps to the left when I
     click on the list. Can it remain in the same position?"; his standing rule of 2 Sep 26: a control tapped
     repeatedly must not move). It stood AFTER the month's arrows and "Today", which the List does not have — so it
     slid left the moment "List" was pressed. It is its own piece, and since D1125 (21 Oct 26) it stands at the row's right
     end on every width, beside the filters and the gear (25-inputs-calendar.css `order`), on the Calendar and the List alike —
     the month's arrows and Today follow the tabs, in the same place as on the SANS calendar. */
  const views = tab !== 'inputs' ? null : (
    <div className="inputs-views" role="group" aria-label="Show inputs as">
      <button className="abtn" id="inCalBtn" title="Calendar — a whole month at a glance" aria-label="Calendar"
        aria-pressed={INPVIEW==='cal'} onClick={() => { setInpView('cal'); notify() }}><CalIcon /><span className="inv-t">Calendar</span></button>
      <button className="abtn" id="inListBtn" title="List" aria-label="List" aria-pressed={INPVIEW==='table'} onClick={()=>{setInpView('table');notify()}}><ListIcon /><span className="inv-t">List</span></button>
    </div>
  )
  /* THE CALENDAR'S MONTH CONTROLS' ROOM, KEPT ON THE LIST (owner D687, D1125): on a desktop the switch stands at the row's right
     end, so the List — which has no month arrows — keeps an invisible copy of them where the Calendar has them; the two rows
     are then the same widths and wrap the same way at every width, and the switch never moves between them (without it, at
     1366 and 1024 the Calendar's row wrapped and the List's did not, and the switch jumped). Hidden from sight, from a
     screen reader and from the keyboard (inert); the same classes size it as the real ones (25-inputs-calendar.css). */
  const ghostYear = new Date().getFullYear()
  const navGhost = (
    <div className="ic-nav ic-nav-ghost" aria-hidden="true" inert>
      {/* real buttons, so their words are drawn exactly as the Calendar's (a span's letters ran 2.6px narrower) */}
      <button type="button" className="abtn ic-ga" tabIndex={-1}>‹</button>
      {/* the title's copy as the title is drawn (ui/MonthJump.tsx — its words' room and its ▾, D1562), so the switch keeps
          its place; a span, not a button, as it is never pressed */}
      <span className="ic-mon mjt"><span className="mjt-w" data-fit={MONTHS.map(m => `${m} ${ghostYear}\u00a0\u25be`).join('\n')}><span className="mjt-t">{MONTHS[0]} {ghostYear}</span></span></span>
      <button type="button" className="abtn ic-ga" tabIndex={-1}>›</button><button type="button" className="abtn ic-gt" tabIndex={-1}>Today</button>
    </div>
  )
  const tools = tab !== 'inputs' ? null : (<>
    <span className="inputs-spring" />
    {/* the switch after the spring in the page as well as on screen, so the keyboard meets it where it is drawn (D1125) */}
    {views}
    {/* THE FILTERS AND THE GEAR ARE ONE GROUP (owner D1702, 5 Nov 26 — round 4 of the consistency look, "all as
        recommended"): at a narrow desktop (1366) the gear alone dropped to a second line; in one group they wrap together, at
        the row's right end, so the gear keeps its corner at every desktop width. On a phone the group is not drawn as a box
        (`display:contents`, 25-inputs-calendar.css), so the phone's row of D693 is untouched. */}
    <div className="inputs-filtergroup">
    <button className={'abtn' + (appliedFilters.length ? ' on' : '')} id="inFiltersBtn" title="Filters" aria-label={appliedFilters.length ? `Filters, ${appliedFilters.length} set` : 'Filters'} aria-expanded={filtersOpen} aria-controls="inFilters" onClick={()=>{ if (phone) setCalOpen(false); setFiltersOpen(o=>!o) }}><FilterIcon /><span className="inv-t">Filters</span>{appliedFilters.length>0&&<span className="inputs-filter-count">{appliedFilters.length}</span>}</button>
    {/* NO WORDS OVER THE THREE BOXES (D729 — V5; D726): "Person", "Type" and "Search" stood over them on a phone, where
        the boxes already read "Everyone", "All types" and "Search inputs". Each keeps its name for a screen reader. */}
    <div className={'inputs-filterfields'+(filtersOpen?' open':'')} id="inFilters">
      <label><select id="inFPerson" aria-label="Person" value={fPerson} onChange={e => { unpin(); setFPerson(e.target.value); notify() }}>
        <option value={EVERYONE}>Everyone</option>
        {/* the inputs filed for ALL AVAIL / ALL, each on its own — never "Everyone" ([INPUT-ALL-AVAIL]) */}
        <PlaceholderGroup all value={personFilterValue} />
        {inputsFilterPeople().map(id => <option key={id} value={id}>{PEOPLE[id].cs}</option>)}
        <ArchivedGroup /><DeletedGroup />
      </select></label>
      <label><select id="inFType" aria-label="Type" value={fType} onChange={e => { unpin(); setFType(e.target.value); notify() }}>
        <option value="all">All types</option>{typeOptions(notSans, true)}
      </select></label>
      <label className="inputs-search searchbox"><SrchIcon /><input id="inFSearch" type="search" aria-label="Search inputs" placeholder="Search inputs" value={fSearch} onChange={e => { unpin(); setFSearch(e.target.value) }} /></label>
    </div>
    {/* THE GEAR (D635, D639): the app's one gear — the Leave War's drawn line gear since D1509, in its button's own white
        (D1707) — never a drawing with rays, which on this calendar would read as the day-flying sun. Admins only. It opens
        the Inputs calendar's settings window: the late cut-off for inputs, the members' switch, and the door to
        "Calendar…" (ui/InputsSettings.tsx); the Logic page's rows open the same window. */}
    {isAdmin() && (
      <button type="button" className="abtn inputs-gear" id="inGear" data-testid="in-gear" title="Inputs calendar settings — the late cut-off, who may file for other people, the Calendar"
        aria-label="Inputs calendar settings" onClick={() => { openWinFor('inputs', inputsPageUnit()); setInpSet(true); notify() }}><GearIcon /></button>
    )}
    </div>
  </>)
  /* the filters put back to none — the summary line's "Clear filters", and the same words in a day opened on the calendar
     whose inputs they all hide (D731 (2); ui/InputsCal.tsx) */
  const clearFilters = () => { unpin(); setFPerson(EVERYONE); setFType('all'); setFSearch(''); notify() }
  const filterSummary = appliedFilters.length>0&&<div className="inputs-filter-summary" id="inFilterSummary"><span>{appliedFilters.join(' · ')}</span><button className="abtn ghost" id="inFiltersClear" onClick={clearFilters}>Clear filters</button></div>

  /* THE LIST'S OWN TWO BUTTONS — "+ Input" and the dates button (with its pop-up). ON A PHONE THEY STAND IN THE ROW OF THE
     SWITCH, THE FILTER AND THE GEAR (owner D907, D910, 15 Oct 26 — "Why don't u move these 2 buttons up and align them
     with the row above? And same height"; drawn by scripts/handpass/mock-inputs-toolbar.mjs and approved as drawn): where
     the Calendar's month arrows, month and Today stand (D705), at the row's button height (D698), so the List has one
     row of controls, not two, and the list and the date pop-up start a row higher. The pop-up then hangs under that row
     (25-inputs-calendar.css). A desktop keeps them on a row of their own under the tabs, as before (D910). */
  /* ONE WAY TO ADD AN INPUT (D729 — V1; the drawing docs/mock/img/inputs-vet/desk-list-drawn.png, phone-list-drawn.png):
     the page's one filled button, as "+ Input" is in a day opened on the calendar.
     WHERE IT STANDS (owner D1787, 8 Nov 26 — the pictures round's question 8, "All as recommended"; drawn by
     scripts/handpass/pr-sched.mjs q4, q-addright-pc-list-A.png): on a desktop at the RIGHT END of its row, after the dates
     button, because its window opens at the right — as "+ Medical" stands on the Medical tab (D1300; D1137 kept them
     alike); the list then makes room for that window (`in-room`, below). On a phone it stays first in the row of the
     switch, the filter and the gear (D910), where a window stands in the middle (D997) — as "+ Medical" does there. The
     page order follows the drawn order, so the keyboard meets the dates button first on a desktop. */
  const newBtn = <button type="button" className="abtn primary in-new" id="inNew" data-testid="in-new" hidden={!listUp} onClick={openNew}>+ Input</button>
  const listTools = (<>
    {phone && newBtn}
    {/* the window of dates, picked on a two-click calendar: first click is the from-date, second the to-date */}
    <div className="inrange" id="inRangeWrap" hidden={!listUp} ref={rangeRef}>
      <button className={'abtn' + (calOpen ? ' primary' : '')} id="inRangeBtn"
        aria-expanded={calOpen} onClick={() => { if (phone) setFiltersOpen(false); setCalOpen(o => !o) }}><CalIcon /><span className="inrange-t">{rangeLabel}</span></button>
      {calOpen && (
        <div className="inrange-pop" id="inRangePop">
          <RangeCal idPrefix="inRange" start={range.from} end={range.to}
            onPick={(s2, e2) => { unpin(); setRange({ from: s2, to: e2 }) }} />
          <div className="rc-read">{range.from
            ? fmtDay(range.from) + (range.to ? ' → ' + fmtDay(range.to) : ' → pick an end date')
            : 'showing every date'}</div>
          <div className="inrange-btns">
            {/* The quick button SAYS the squadron's setting and applies it
                — everyone gets the same default, an admin decides what it
                is (owner, 28 Aug 26). */}
            <button className="abtn" id="inRangeDef" onClick={() => { unpin(); setRange(defaultRange()); setCalOpen(false) }}>{lookaheadLabel(inputsLookahead())}</button>
            <button className="abtn" id="inRangeAll" onClick={() => { unpin(); setRange({ from: '', to: '' }); setCalOpen(false) }}>{RANGE_ALL}</button>
          </div>
          {/* The admin's pencil: how far ahead the page looks by default.
              Admin only, and re-checked at the write (`setLookahead` is the
              one path) rather than merely hidden here. */}
          {lookMay && (
            <div className="inrange-cfg" id="inRangeCfg">
              {!lookEdit && (
                <button className="abtn ghost" id="inRangeEdit" onClick={() => { const la = inputsLookahead(); setLookWeeks(String(la.weeks)); setLookSun(la.toSunday); setLookAt({ weeks: String(la.weeks), sun: la.toSunday }); setLookUnit(inputsPageUnit()); setLookEdit(true) }}>
                  <PenIcon />Default window
                </button>
              )}
              {lookEdit && (
                <>
                  <label className="la-lbl" htmlFor="inLookWeeks">Weeks ahead</label>
                  <input id="inLookWeeks" className="la-in" inputMode="numeric" value={lookWeeks}
                    aria-label="Weeks ahead" onChange={e => setLookWeeks(e.target.value)} />
                  <label className="la-sun">
                    <input type="checkbox" id="inLookSun" checked={lookSun} onChange={e => setLookSun(e.target.checked)} />
                    run to that week&rsquo;s Sunday
                  </label>
                  <button className="abtn primary" id="inLookSave" onClick={() => {
                    if (!isAdmin()) return
                    /* (the belt — G1-fix2 item 1, above: never one squadron's draft written as another's) */
                    if (lookUnit !== inputsPageUnit()) { setLookEdit(false); setLookUnit(null); return }
                    if (!setInputsLookahead(lookWeeks, lookSun)) {
                      // a refused value goes back to the live one on screen,
                      // never left looking saved
                      setLookWeeks(String(inputsLookahead().weeks))
                      /* a good figure whose save was refused (the write read back — engine/lookahead.ts, the fix round of
                         22 Nov 26) says so in the generic words: no ruling gives it its own */
                      HOOKS.toast(lookaheadParse(lookWeeks) === null ? `Give a number of weeks between ${LOOK_MIN} and ${LOOK_MAX}` : 'This change could not be saved.', lookaheadParse(lookWeeks) === null ? undefined : 'blocked')
                      return
                    }
                    setLookEdit(false)
                    setRange(defaultRange())
                    HOOKS.toast(lookaheadSavedNote(inputsLookahead()), 'ok')   /* (his D2521 S1) */
                    notify()
                  }}>Save</button>
                  <button className="abtn ghost" id="inLookCancel" onClick={() => setLookEdit(false)}>Cancel</button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
    {!phone && <span className="inputs-spring" />}
    {!phone && newBtn}
  </>)
  /* THE LIST MAKES ROOM FOR THE INPUT'S WINDOW (owner D1787, 8 Nov 26 — as the Medical tab does, D1300, `med-room`):
     while an input's window is open over the desktop list, the list stops short of it, so the rows stay in view while
     the input is filled in; the room goes when the window closes (Add, Save, Cancel, ✕, Escape), as Medical's does.
     Only where Remarks still keeps a usable width — 1340 wide and up, Name, Start and End narrowing first — the width
     test being the stylesheet's (why, 06-inputs.css; the rules, 25-inputs-calendar.css); narrower, the window covers the list as before. Any input's window, a
     row's as well as "+ Input"'s (the agent's reading of "its window", as Medical's `med-room` does). A window he has
     dragged keeps its place for the session (`winorder.ts`), so the stylesheet makes the room only while the window
     stands where it opens (`:not([data-placed])`, as the calendar's day windows do) — dragged away, the list has its
     width back. A phone makes no room. */
  const room = !phone && listUp && !!INPEDIT
  return (
    <div className={'inputs-workspace tab-' + tab + (room ? ' in-room' : '')}>
      <div className="title"><h1>Inputs</h1></div>
      {/* the Inputs calendar draws the tabs and the tools in its OWN top row, beside the month's arrows — one row of
          controls above the month on a desktop, the tabs and ONE tools row on a phone (the plan §3.6: "four rows of
          buttons above the month" was a fault seen while drawing) */}
      {/* ON A DESKTOP THE SANS CALENDAR TAKES THE TABS INTO ITS OWN MONTH ROW, as the Inputs calendar does (owner D1125,
          21 Oct 26 — one row on both, the arrows, month and Today in the same place); a phone keeps the tabs on their own
          line above SANS's month row, which already matched the Inputs calendar's (D705) */}
      {!calUp && !(sansUp && !phone) && <div className="inputs-top">{tabsRow}{phone && listTools}{listUp && !phone && navGhost}{tools}</div>}
      {!calUp && filterSummary}
      <div className="infilter inputs-listtools" hidden={!listUp || phone}>
        {!phone && listTools}
        {/* (no export here — owner, D773, 12 Oct 26: "I don't need an export to excel function for inputs. U can remove it."
            The List's "Export to Excel" button, its file and ui/export.ts inputRows are gone; pinned by ui/inputs.test.tsx) */}
      </div>
      <div className="inwrap" hidden={!listUp}>
        {phone ? (
          <div className="inlist" id="inList">
            {dayGroups.map(g => (
              <Fragment key={g.key}>
                <div className="icard-day" data-testid="inl-day" data-iso={g.iso}>
                  <b>{dayWord(g.iso) + (+g.iso.slice(0, 4) !== baseYear() ? ' ' + g.iso.slice(2, 4) : '')}</b>
                  <i>{g.rows.length} input{g.rows.length > 1 ? 's' : ''}</i>
                </div>
                {g.rows.map((r: any) => {
                  const b0 = r.endDate ? dateOrd(r.endDate, r.yr) : null
                  const when = cardWhen(r, b0 != null ? isoOfOrd(b0) : g.iso, g.iso)
                  /* the card is handed the input's ONE record, as a list of one (ui/inputcard-model.ts) */
                  return <InputCard key={r.iid} id={r.iid} tid="inl" row facts={cardOf([r], undefined, when)} when={when}
                    late={lateNoteOf([r], lateWord)} oil={oilSignWords(r)} flash={isLit(r)} onOpen={() => openInput(r)}
                    onDoc={() => { setDocView({ row: r }); notify() }} />
                })}
              </Fragment>
            ))}
          </div>
        ) : (
        <table className="intbl" id="intbl">
          <thead><tr>
            {th('name', 'Name')}{th('start', 'Start')}{th('end', 'End')}{th('type', 'Type')}
            {th('remarks', 'Remarks')}{th('mod', 'Changed')}
            <th></th>
          </tr></thead>
          <tbody id="inBody">
            {rows.map((r: any) => {
              /* does it hold several PEOPLE? — the record's own list (owner D756), never how many records */
              const team = several(r), tag = oilTag(r)
              /* WHO IT IS FOR AND WHO FILED IT ARE THE CARD'S OWN ANSWERS (ui/inputcard-model.ts cardOf), so the desktop
                 list, the phone's list and the opened day cannot say different things:
                 · `names` — EVERY person of a shared input, A to Z, wrapping in the Name column; never "Drifter +3"
                   (owner D727, 10 Oct 26 — drawing A; the kind keeps its pill on this list alone).
                 · `by` — "By Saber", ONLY where someone other than the input's own person filed it, and always for
                   several people (D723, D724) — the design vet's V2 (D729), which NARROWS D629 for this table: the
                   full "Placed by Bolt · 6 Jul 26, 09:10" stood under every remark, repeating the first column's name
                   and the last column's date, and made every row two lines. The whole stamp — who, the day, the time,
                   the last change — is in the input's own window. */
              const said = cardOf([r])
              /* DAY-FIRST and de-duplicated (owner, 21 Aug 26 — standardise +
                 compress). Start carries the day-first date + its time; End
                 drops the date when the span stays on one day, so a same-day
                 timed input reads '13 Jul 10:00 → 11:00' rather than repeating
                 the date, and an all-day one-day input reads just '13 Jul' (its
                 End is empty and the card hides it). fmtDay(unfmt(...)) converts
                 the stored 'Jul 13' label without touching what is stored. */
              const sameDay = (r.endDate || r.date) === r.date
              /* A same-day TIMED input keeps its whole span in ONE cell —
                 '13 Jul 10:00–11:00' — so the card reads it on line one without
                 the date wrapping the end time onto a line of its own; End is
                 then empty and the card hides it. A span (all-day range or a
                 timed input crossing midnight) keeps Start and End as two cells
                 joined by the '→', and the desktop table's two columns with it. */
              const day0 = fmtDay(unfmt(r.date, r.yr))
              const day1 = fmtDay(unfmt(r.endDate || r.date, r.yr))
              /* the time run rides its own .tnw span so the phone card's
                 narrow date column wraps '13 Jul' / '12:01–23:59' at the
                 SPACE — never after the en-dash mid-range (owner, 22 Aug 26
                 alignment pass); textContent is unchanged, the desktop Start
                 column is sized to hold the whole thing on one line */
              const stT = r.allday ? '' : sameDay ? `${hhmm(r.s)}–${hhmm(r.e)}` : `${hhmm(r.s)}`
              const st = stT ? <>{day0} <span className="tnw">{stT}</span></> : day0
              const en = sameDay ? '' : (r.allday ? day1 : `${day1} ${hhmm(r.e)}`)
              const inx = INPUTS.indexOf(r)
              /* the stripe mirrors the month calendar's chip tones — both
                 read inputTone so the two surfaces can't disagree on a
                 colour (see ui/inputedit.tsx) */
              /* LIT WHERE THE PAGE WAS JUST SHOWN IT (the host's own find in the walk's pictures, 10 Oct 26 — a just-added
                 shared row stayed dark while it stood under another of its records): the record IS the row now, so
                 the light is asked of it. The phone's card asks the same question the same way. */
              const rowCls = ['in-' + inputTone(r.type), ...(isLit(r) ? ['innew'] : [])].join(' ')
              /* WHO IS LATE (the one-rule plan §4.5 "The late mark"): the input is late when its own late date is; a
                 person in it is late when HIS own is later still — a person added after the cut-off can be late alone.
                 Asked of one FACE a person (engine/inputs.ts facesOf: the record's fields with his id and his own late
                 date — for words only), named A to Z where the input holds several. */
              const csOf = (p: any) => String(PEOPLE[p] ? PEOPLE[p].cs : p)
              const lates = facesOf(r).filter((f: any) => isLateInput(f))
                .sort((a: any, b: any) => csOf(a.person).localeCompare(csOf(b.person), undefined, { sensitivity: 'base' }))
              return (
                /* KEYED BY THE INPUT, not by its place in the list (F1): a new input is put at the list's head, so every
                   row below it changed place — and the row that had drawn the input before it went on to draw the new
                   one, still wearing the older one's box four seconds into its six */
                <tr key={r.iid} className={rowCls} data-iid={r.iid} data-fresh={isLit(r) ? r.iid : undefined}
                  /* A CLICK ON THE ROW OPENS THE INPUT (D718, D723 — the pencil and the cross are gone). Not a press on
                     one of the row's own controls: its Name button opens it by itself, and the paperclip and the OIL
                     chips of the last cell do their own work. */
                  onClick={ev => { const t = ev.target as HTMLElement; if (!t.closest('button')) openInput(r) }}>
                  {/* data-same now marks an EMPTY End — an all-day one-day
                      input, whose date already reads once in Start — so the
                      phone card drops it and reads just "13 Jul". A timed
                      same-day input keeps a non-empty End (the bare end time),
                      so it shows "13 Jul 10:00 → 11:00" (scheduler.css, the
                      inputs card block); the desktop table renders both cells. */}
                  <td data-label="Name">
                    {/* the row's BUTTON — what a keyboard and a screen reader meet (the pencil and the cross were spans a
                        Tab never reached: `[TITLE-CHECK-SEEN]` 6) */}
                    <button type="button" className="in-open" data-testid="in-open" title="Open this input"
                      onClick={() => openInput(r)}>{said.names}</button></td><td data-label="Start">{st}</td><td data-label="End" data-same={en === '' ? '' : undefined}>{en}</td>
                  {/* The two chips too wide for the phone card's aligned type
                      column wear the board day name's split-span idiom (owner,
                      22 Aug 26 — "if there's no space like sans availability u
                      can make it a short form on the phone to be sans avail"):
                      one markup path, the .bl tail hidden under 820px, so the
                      chip reads SANS AVAIL / APPOINT there while textContent
                      stays the raw type string every test and export reads.
                      Appointment (88px, the only other label over the 76px
                      track — measured) rides the same rule. */}
                  {/* a SANS row also wears its F/O/A offer letters (owner,
                      24 Aug 26 — "include the F/O/A in the inputs as well"), the
                      same read the calendar popover and the month chip already
                      give (sansLetters, InputsCal). The letters sit in a chip
                      BESIDE .intag, never inside it, so .intag's textContent
                      stays the pure type string the sort/export/tests read
                      (inputs.test.tsx pins '.intag' === 'OML'). Empty ticks fall
                      back to F/O/A, meaning "offered". The offer's WINDOW is
                      already reflected in the Start/End columns — a timed SANS
                      row reads its span there like any other timed input. */}
                  <td data-label="Type">{/* a titled input reads by its title, its kind kept beside it (D716 (2), D717) */}
                    {/* A CANCELLED INPUT (D767 — look B with his two changes; docs/mock/2026-10-12-one-rule/
                        cancelled-B-desk-list.png): the red CX tag before the title, the title struck through, the reason
                        after it in red — on the title's own line, the kind's pill whole under it as ever. With no title
                        of its own it goes by its kind, so the PILL is struck: the tag before it and the reason after it,
                        on the pill's one line — the row no taller than any other (step 5's look: with the tag on a line
                        of its own the row grew). The pill's own words are untouched either way (the sort, the export
                        and the tests read them). */}
                    {cxOf(r) && inpKindTag(r)
                      ? <span className="in-cxline"><span className="icx" data-testid="in-cx">CX</span><b className="intitle is-cx" data-testid="in-title">{inpLabel(r)}</b>{cxWhy(r) && <span className="icx-why" data-testid="in-why">{cxWhy(r)}</span>}</span>
                      : cxOf(r) ? <span className="icx" data-testid="in-cx">CX</span>
                        : inpKindTag(r) && <b className="intitle" data-testid="in-title">{inpLabel(r)}</b>}<span className={'intag' + (cxOf(r) && !inpKindTag(r) ? ' is-cx' : '')}>{
                    isSansAvail(r.type) ? <>SANS Avail<span className="bl">ability</span></>
                      : r.type === 'Appointment' ? <>Appoint<span className="bl">ment</span></>
                        : r.type
                  }</span>{cxOf(r) && !inpKindTag(r) && cxWhy(r) && <span className="icx-why" data-testid="in-why">{cxWhy(r)}</span>}{isSansAvail(r.type) && <span className="foa" title="Available for">{sansLetters(r) || 'F/O/A'}</span>}</td>
                  {/* the mark reads in Remarks, not beside the type (owner,
                      9 Aug 26) — same column on every surface that draws an
                      input, and the type column stays pure identity */}
                  {/* …and on the remark's own line, in small print, "By Saber" — where the card would say it (`said`,
                      above; a record that never recorded a filer shows none, D56). In the Remarks cell because that is
                      the column with room for it. */}
                  {/* a shared input is LATE on its line where any of its people is — a man added later can be late alone,
                      and the note says who */}
                  <td data-label="Remarks">{lates.length > 0 && <span className="latetag"
                    title={team ? lates.map((f: any) => `${csOf(f.person)}: ${lateNote(f)}`).join(' · ') : lateNote(lates[0])}>LATE</span>}{remarksShown(r)}
                    {said.by && <span className={'in-placed' + (remarksShown(r) || lates.length ? '' : ' alone')} data-testid="in-placed">By {said.by}</span>}</td>
                  <td className="mono" data-label="Modified" style={{ color: 'var(--ink-3)' }}>{fmtDMY(r.mod)}</td>
                  <td className="inact">
                    {/* the paperwork behind a medical row — EVERY account may
                        view it (owner, 27 Aug 26), so this sits ungated where
                        the row's other actions live */}
                    {/* BUTTONS, AS THE ROW'S NAME IS (`[CARD-CHECK-SEEN]` 6, 10 Oct 26): the paperclip and the two OIL chips
                        were <span>s — a Tab never reached them and a screen reader met nothing. The same look, the same
                        size (D487: 06-inputs.css `.inact>button`), each with a name of its own. */}
                    {rowDocIds(r).some(docHas) && <button type="button" className="rclip" data-doc={inx} title="View the document" aria-label="View the document"
                      onClick={() => { setDocView({ row: r }); notify() }}><ClipIcon /></button>}
                    {/* …AND ITS ABSENCE, QUIETLY, ON A LEAVE OR A MEDICAL (owner D1179, M3 7.4 — "in 1 view the admin can see who
                        didnt upload the screen shot"): never on a duty or other commitment, which asks for no paper */}
                    {!rowDocIds(r).length && (typeGroup(r.type) === 'leave' || typeGroup(r.type) === 'med') && !isSansAvail(r.type) &&
                      <span className="in-nodoc" data-testid="in-nodoc">No document</span>}
                    {/* Edit and delete are the owner's OWN-INPUT rights for a
                        member (owner, 27 Aug 26): a scheduler works every row,
                        a member only their own — someone else's row is view
                        only (the document clip above stays, so they can still
                        read the paperwork). The write path repeats this gate.
                        Since the group input (D655): also a duty or commitment
                        he FILED for another man — the one rule, perms.ts
                        mayEditInput, which takes the record. */}
                    {/* NO PENCIL, NO CROSS (owner D718, D723): the row opens the input's window, where it is changed and
                        deleted — a shared input's for everyone, asked first (the plan §3.13). What stays here is what
                        acts on the record WITHOUT opening it: the paperclip above, and the OIL chips of an input of
                        ONE person its reader may change. An input of several has ONE answer for everyone in it (owner
                        D762, 11 Oct 26 — "whoever filed it, or an admin, gives it"), changed in its window beside the
                        names it is given for; no man in it has an answer of his own, and here it has the "OIL?" button
                        alone, while a day of it is unanswered (D777, below). */}
                    {/* ONE OIL BUTTON A ROW AT MOST (owner D4356, 22 Dec 26 — "1A with 1 button"; `oilTag`, above, says which, and
                        for whom). "OIL": revise a recorded answer in place (owner, 29 Aug 26), once every day has one */}
                    {tag === 'all' && <button type="button" className="roil" data-oilrev={inx} title="Change the OIL decision" aria-label="Change the OIL decision"
                      onClick={() => reviseOil(r)}>OIL</button>}
                    {/* "OIL?": THE SIGN WHILE NOBODY HAS ANSWERED FOR SOME DAY OF IT (Fable F6, 22 Sep 26), asking the
                        unanswered days alone. A request whose question was asked and dismissed — a hand-over where the
                        sheet was cancelled — showed nothing at all outside the mode, and the bell is per-member, so it
                        lights for the man and never for the scheduler who made the change; one with Saturday answered and
                        Sunday not showed "OIL", as if all of it were. For an input of several people too (owner D777, 12
                        Oct 26): the answer is the input's ONE answer, for everyone in it (D762), and once given it is
                        changed in its window — no "OIL" here for an input of several, as above. */}
                    {tag === 'open' && <button type="button" className="roil ask" data-oilask={inx}
                      title={`${oilSignWords(r)} — tap to answer it`}
                      aria-label={`Answer the OIL question for ${oilUnansweredWords(r)}`}
                      onClick={() => reviseOil(r, true)}>OIL?</button>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        )}
        {/* an empty table under a date window is almost always the WINDOW, not
            an empty roster — say which, and where the way out is */}
        <div className="empty" id="inEmpty" hidden={rows.length > 0}>
          {/* fewer words (D729 — V5; D726): "No inputs between 10 Oct → 24 Oct. Change the dates, or pick 'All dates'." */}
          {(range.from || range.to)
            ? `No inputs ${rangeWords(range.from, range.to)}. Try ${RANGE_ALL}.`
            : 'No inputs match.'}
        </div>
      </div>
      {/* the table stays mounted underneath — closing the calendar is then a
          free round trip, scroll position and all, rather than a re-navigate
          that has to rebuild the list from scratch */}
      {sansUp && <SansCal lead={phone ? undefined : tabsRow} />}
      {calUp && <InputsCal fPerson={fPerson} fType={fType} fSearch={fSearch} lit={flash} litAt={relit}
        seedIso={range.from || isoOf(new Date())} lead={tabsRow} tools={tools} under={filterSummary} onClearFilters={clearFilters} />}
      {tab === 'med' && <MedicalView />}
      {/* the OIL ask (owner, 28 Aug 26) — the desktop row's OIL chip: Save runs the
          stashed commit with the day decisions, Cancel writes nothing */}
      {oilConf && <OilConfirm key={oilConf.key} who={oilConf.who} typeLabel={oilConf.typeLabel}
        plan={oilConf.plan} total={oilConf.total} prev={oilConf.prev} asked={oilConf} again={oilConf.again}
        onCancel={() => setOilConf(null)}
        onSave={(dec, same) => { const c = oilConf.commit; setOilConf(null); c(dec, same) }} />}
    </div>
  )
}
