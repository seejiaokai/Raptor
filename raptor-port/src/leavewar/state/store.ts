// The store. A war keeps only its OWN records (requests, OIL credits,
// replaced-bid notices — engine/warrecs.ts); approved and filed absences are
// Raptor Inputs, READ through the merge (state/merge.ts) and changed only
// through the absence door ([ARCH-STACK] step 4). `setCell` is the only path
// that writes a request; every write is saved (one row per record, from the
// command it runs in — state/rows.ts), bumps the version and notifies. A write
// that skips these is invisible and unsaved.

import { dayWhatIf, standingWhatIf, type DayWhatIf, type WhatIfLevel, type WhatIfWar } from '../engine/whatif'
import {
  addDays,
  isNonWorkingDay,
  assignGroup,
  canDecide,
  canEditCell,
  isOpenOn,
  landingOf,
  focusDateOf,
  memberToday,
  normaliseOpen,
  openPartOf,
  closedRuns,
  withOpened,
  withClosed,
  type OpenStretch,
  type ClosedNote,
  canEditRow,
  DEFAULT_GROUPS,
  offerableGroups,
  orderedGroupIds,
  pruneGroups,
  readGroupDefs,
  SANS_GROUP,
  SANS_GROUP_ID,
  MGMT_KEY,
  type GroupDef,
  inSquadron,
  betweenStints,
  awayFromHome,
  isBiddable,
  isDuty,
  isMedical,
  COUNTERS,
  DEFAULT_FIGURE_ORDER,
  orderedFigures,
  type Figure,
  makeWar,
  overlapping,
  seedLedger,
  seedOpenings,
  seedEventDefs,
  seedPeople,
  seedPeriod,
  seedRequirements,
  seedWars,
  MAX_TEAM_SLOTS,
  MAX_MANNING_RULES,
  SEED_QUAL_CATALOG,
  type CrewFilter,
  type ManningRule,
  type QualDef,
  type RuleCount,
  type TeamSlot,
  autoOrder,
  seatRank,
  groupOf,
  GROUP_ORDER,
  orderedPeople,
  readEventDefs,
  DEFAULT_OIL_POLICY,
  readOilPolicy,
  type OilPolicy,
  type FigureCtx,
  balanceOf,
  codeOf as leaveCodeOf,
  oilLedgerOf,
  withFill,
  localToday,
  bandOverlaps,
  bandAt,
  defKey,
  dayEventKind,
  dayEventShort,
  normShort,
  shortOf,
  SHORT_RULE,
  warHolding,
  type BidState,
  type CounterName,
  type DayInfo,
  type EventBand,
  type EventDef,
  type EventKind,
  EVENT_KINDS,
  addEventDef,
  updateEventDef,
  removeEventDef,
  type Grid,
  type LeaveWar,
  type Recs,
  type WarRec,
  type RequestRec,
  requestWords,
  requestStamps,
  tooManyFiles,
  MAX_CARRIED_REMARK,
  type CreditRec,
  type NoticeRec,
  formatCell,
  type RequestState,
  type Contrib,
  readRecs,
  readRec,
  listProblem,
  isRetiredAward,
  recsAt,
  withList,
  recContribs,
  newRecId,
  isCredit,
  isOilAward,
  awardHalf,
  creditHalf,
  freeHalfFor,
  type Half,
  liveRequestsOn,
  settleRefused,
  replacedRefusals,
  portionOfCode,
  requestWin,
  overlaps,
  barsWrite,
  forbiddenPair,
  isSickCode,
  isLeaveCode,
  parseCell,
  FULL,
  winsOf,
  MAX_GIVEN_BY,
  MAX_GRANT_DAYS,
  MAX_REC_NOTE,
  type Ledger,
  type LedgerEntry,
  type Openings,
  type Period,
  type Person,
  type Stint,
  type PostOutcome,
  type Portion,
  POST_OUTCOMES,
  outcomeOf,
  type Requirements,
  type Role,
  type Threshold,
  type States,
  AVAIL_P,
  AVAIL_W,
  AVAIL_DELETE_MSG,
  classifyEvent,
  derivedShort,
  typedShort as lettersTyped,
  dayStored,
  eventAt,
  sameEvent,
  standsAlone,
  type EventStored,
  writeDayEvent,
  keepsEvents,
  freeEventLine,
  holidayEventKind,
  withHoliday,
  withoutHoliday,
  validDate,
  MAX_HOLIDAY_NAME,
  type HolidayDraft,
  type HolidayRef,
  isAvailId,
  availRuleOf,
  cleanAvailRule,
  blockOrder,
  isFixedRow,
  orderToSave,
  readAvailPoints,
  readReqNames,
  reqNameToKeep,
  type AvailPoints,
  type ReqNames,
} from '../engine'
import { oilNoneWords, type OilLeftOut, type OilPartGiven } from '../engine/oilleft'
import { mergeWar, absencesAt, absenceRows, ownAbsenceRows, absenceVersion, awardsAt, awardRows, awardVersion, setAwardRows, type AwardRows, type MergedWar, type RecordSpans, type Views } from './merge'
import { dayView, notation, type DayView } from '../engine/dayview'
import type { LeaveSource } from '../engine/charge'
import { counterLabel } from '../engine/counters'
import {
  BAL_KINDS, FIG_MAX, isBalKind, KIND_COUNTER, personFigures, readTypedBalShape, snapshotOf, START_GRADES, startYear,
  type Balances, type BalKind, type DayRecs, type GradeDef, type GradeHists, type LeaveYearWorld, type PersonFigures, type SnapEntry, type TypedBal, type WhatIf,
} from '../engine/leaveyear'
import { creditWorth } from '../engine/credit'
import { localBackend, memoryBackend, type StorageBackend } from './storage'
/* [DB-READINESS] group A, phase 3 — the war saved one row per record (state/rows.ts), each list's order on its records
   (command/ord.ts), and the one-time fold of an old store's whole-list records (storage/fold.ts) */
import { lwRows, allRows, WAR, REC, LEDGER, OPENING, PROFILE, BALANCE, GRADE, profileKey, parseRecKey, parseOpeningKey, parseBalanceKey, type LwNow } from './rows'
import { mintOrd, byOrd } from '../../command/ord'
import { registerConverter, type Converter } from '../../storage/fold'
import type { Entry } from '../../storage/backend'
/* [ARCH-STACK] Step 2 phase 4 — the shared command layer (see the persist()
   router below). Imported here so a Leave War user edit joins the SAME change
   stream + auth gate every module funnels through. */
import {
  activeEnvelope, commit as cmdCommit, isCommitting as cmdIsCommitting, deferEffect as cmdDeferEffect,
  definePermission as cmdDefinePermission, anyone as cmdAnyone, registerRecord as cmdRegisterRecord,
  commitProjection as cmdCommitProjection, isInReducer as cmdIsInReducer,
  registerGuardedStore as cmdRegisterGuardedStore, registerEffectContext as cmdRegisterEffectContext,
  CmdRefused, type CommitResult, isQueued, isOk, onCommit as cmdOnCommit,
} from '../../command'
import type { EnlistableStore as CmdEnlistableStore, RecordEntry as CmdRecordEntry, Scope as CmdScope } from '../../command'

interface State {
  people: Person[]
  /** The manning rules ARE data now (owner, 19 Aug 26 — "instead of hard
   *  coding these permutations, make it editable… and these counters can
   *  also be deleted"): `requirements.default.rules` is the squadron's own
   *  set, persisted WHOLE under `manningdefs` and edited through
   *  `saveManningRule` / `deleteManningRule` / the threshold setters, all
   *  ADMIN-gated. It starts EMPTY — a squadron makes the counters it wants
   *  (owner, D669, 8 Oct 26). This deliberately departs from the
   *  stores-list rule about code-owned definitions: the owner asked for the
   *  definitions themselves, and forward-compat lives in `readManningRules`
   *  dropping any stored rule a later build cannot understand. */
  requirements: Requirements
  /** The qualification chips the counter form offers — Raptor's live Quals
   *  catalogue, installed by the projection (`setQualCatalog`) exactly like
   *  the roster; never persisted, and the seed's three keys stand in when
   *  the app runs standalone. */
  qualCatalog: QualDef[]
  /** The squadron's EVENT TYPES — the small library that gives a day-event
   *  word its off/no-leave/work meaning (engine/eventdefs.ts). Squadron-wide,
   *  not per-war, and persisted under its own `eventdefs` key. */
  eventDefs: EventDef[]
  /** Every leave war, in the order they were created. Never empty. */
  wars: LeaveWar[]
  /** Which one is on screen. */
  currentId: string

  // ---- derived from `wars` + `currentId`, never assigned directly ----
  // The current war's period, republished at the top level by `withCurrent()`
  // on every change. (Its grid/states/views are the MERGED read's —
  // `getState()` adds them; the raw state never holds them.)
  period: Period
  /** Where each counter started. A balance is this plus the ledger less what
   *  the grid has drawn — never a stored figure, which would be a second
   *  version of a truth the grid already holds. */
  openings: Openings
  ledger: Ledger
  /** The OIL TRACKER's policy (owner, 2 Sep 26): how long a credit lasts
   *  before it expires (or forever) and the history window the tracker opens
   *  on. Squadron-wide, ADMIN-gated, persisted under `oilpolicy`. Read by
   *  every OIL BAL figure through `figureCtxOf`, so a change here re-reads
   *  every balance at once (engine/oiltracker.ts). */
  oilPolicy: OilPolicy
  /** Who the person at the keyboard says they are. Nothing verifies it —
   *  there is no login — so this decides which controls appear, not who is
   *  allowed to use them. See `docs/known-gaps.md`. */
  role: Role
  /** WHICH PERSON is looking at the page — Raptor's "View as" identity,
   *  mirrored here so the matrix can light their row and the counter picker
   *  can answer with THEIR numbers (owner, 17 Aug 26). Like the role it is
   *  neither read nor persisted: Raptor's `setMe` is the one production
   *  writer (plus the boot in main.tsx), so a stored copy could only ever
   *  disagree with the person actually selected. May name someone this
   *  roster does not hold; consumers check membership. */
  viewer: string | null

  /** The counter column's figure order — the ids of `FIGURES`, in the order
   *  the picker lists them and the column cycles them. Persisted (under
   *  `figorder`) and — since the owner's word, 17 Aug 26 ("normal user
   *  should not have authority to change the leave war column arrangement")
   *  — ADMIN-gated at the write path, while the counter *selection* stays
   *  ungated view state. Read leniently: unknown or missing ids are healed
   *  by `orderedFigures`, never rejected. */
  figureOrder: string[]

  /** The roster's row order — person ids, in the order the matrix draws them
   *  (owner, 18 Aug 26). Empty means "categorised": the matrix falls back to
   *  `autoOrder`. The Auto-sort button writes the grouped order; an edit-mode
   *  drag writes a hand-chosen one. ADMIN-gated at the write path, the same
   *  rule as `figureOrder` — a member does not rearrange the roster. Read
   *  leniently: `orderedPeople` drops ids that have left and appends anyone
   *  the saved order predates. */
  rosterOrder: string[]
  /** An admin's free-text labels for ground-crew rows, keyed by person id —
   *  an override of the projected default (Raptor's `flight`). Ground-crew
   *  only; an aircrew id here is simply never read. */
  persLabels: Record<string, string>

  /** The manning COUNT rows' display order (owner, 18 Aug 26) — rule ids
   *  (`'sets'` plus each requirement rule's id), in the order the matrix draws
   *  them. Empty means the natural order the rules appear in. ADMIN-gated, the
   *  same rule as `figureOrder`/`rosterOrder`. Read leniently: unknown ids are
   *  dropped and any not named are appended in natural order. */
  manningOrder: string[]
  /** The manning count rows an admin has hidden (rule ids). A member never sees
   *  a hidden row at all; an admin sees it dimmed in Rearrange mode, so it can
   *  be brought back. ADMIN-gated at the write path. */
  manningHidden: string[]
  /** The figures an admin has hidden from the column's cycle and the drawer
   *  (owner, 6 Sep 26 — "admin should also be able to customise"). Persisted
   *  under `fighidden`, ADMIN-gated at the write path like `figureOrder`; read
   *  leniently (unknown ids are ignored by `visibleFigures`). At least one
   *  figure always stays visible — the column cannot show nothing. */
  figureHidden: string[]
  /** WHICH GROUPS the roster is drawn in, top to bottom (owner, 28 Aug 26 —
   *  the admin group editor). The seven built-ins by default; an admin may add
   *  a group per QUALIFICATION and drag the order. ADMIN-gated, same rule as
   *  `manningOrder`. Read leniently and pruned against the live qual catalogue,
   *  so a group pinned to a deleted Quals column cannot strand an empty
   *  heading. */
  groupDefs: GroupDef[]
  /** WHO CLAIMS someone matching several groups — a person shows exactly once,
   *  and this decides where. By DEFAULT it FOLLOWS the display order (owner,
   *  3 Sep 26 — "the priority order should also change by default in accordance
   *  with the category order"): the group higher on the page wins a tie, so
   *  dragging the page around reorders who-wins with it. Only meaningful once
   *  `groupPriorityCustom` is set — until then this list is ignored and the
   *  display order is used. */
  groupPriority: string[]
  /** Whether the admin has set a CUSTOM who-wins order, breaking the "follows the
   *  display order" default (owner, 3 Sep 26 — "only if the user is not satisfied
   *  then they change the priority order in the settings"). Set the first time the
   *  who-wins list is dragged; cleared by "Match the page order" and by
   *  `resetGroups`. Persisted (`grouppriocustom`), admin-gated like the orders. */
  groupPriorityCustom: boolean
  /** The COLOUR the admin picked for a qualification group (owner, 3 Sep 26 —
   *  "allow me to pick the colour i want"), by group id, `#rrggbb`. Only `q:`
   *  groups take one (the built-ins wear their CAT colours); a group with no
   *  entry falls back to a palette colour derived from its id (ui/groupColor.ts).
   *  Persisted (`groupcolors`), admin-gated, dropped with the group. */
  groupColors: Record<string, string>

  /** How many EVENT rows the matrix draws (owner, 18 Aug 26 — "add more event
   *  rows if needed"). Two by default; an admin can add up to `MAX_EVENT_ROWS`.
   *  Squadron-wide config (persisted `eventrows`), admin-gated. A day's
   *  `events` array grows on demand as rows are written; a row past a day's
   *  stored length reads '' (`dayEvent`). */
  eventRows: number

  /** Whether SANS aircrew ride the Leave War roster (owner, 18 Aug 26 — "we
   *  will not show the SANS in the leave war however there is a function to
   *  still enable this"). OFF by default: SANS offer availability rather than
   *  being planned as squadron manning, so they neither clutter the grid nor
   *  count in its manning rows. The switch is squadron-wide config (persisted
   *  `showsans`), ADMIN-gated at the write path like `eventRows`, and takes
   *  effect through the roster PROJECTION — sync.ts's reprojectRoster passes
   *  it to projectPeople on every notify, so flipping it re-projects at once. */
  showSans: boolean

  /** The Required P and Required W rows' names, where an admin has renamed one (D1193, 21 Oct 26, narrowing D668 — the
   *  name only; their figures stay typed in their cells). A seat absent reads its original name
   *  (engine/fixedrows.ts REQ_NAMES_ORIGINAL). Squadron-wide config, persisted `reqnames`, admin-gated (`setReqName`). */
  reqNames: ReqNames

  /** The day the matrix has been asked to bring into view, or null. */
  focusDate: string | null
  /** WHO CHOSE THAT DAY (his D4793, 29 Dec 26: the ring that marks today shows only where the period holds today). True: the page's own — it
   *  opened, a period was picked, came back or was made, a squadron was picked, midnight passed. False: somebody asked for it — the bell, Approvals'
   *  dates, the under-manned list, a clash, an Undo — and it is ringed wherever it is. Written each time the day is, also where the day itself does
   *  not change. Read by the date row alone (ui/Matrix.tsx) and the day clock: where the grid lands never asks it */
  focusOwn: boolean
  /** Bumped on every request, including a repeat of the same date. The matrix
   *  jumps on a change to THIS, not to `focusDate`: a year is 365 columns, so
   *  the grid is almost never still where it was left, and asking again for
   *  the day you are notionally already on must snap you back to it. A date
   *  alone cannot say "asked again". */
  focusSeq: number
  /** The last ask was "only if that day is out of view" (owner, D670, 8 Oct 26 — an Undo or a Redo of a change he is
   *  looking at must leave the grid where it is). False for every plain ask: a month's worth of jumps — the
   *  under-manned list, a new or a switched period, the first showing — still put the day at the left. */
  focusSoft: boolean
  /** The mark moves and the VIEW stays — the day clock's ask when the day turns (D1266; the fresh read's F2): a finger
   *  scroll and the month strip never touch the mark, so nothing tells "he has not moved"; the grid is never moved for it. */
  focusQuiet: boolean

  /* (The war's own seat / band / SXO overrides — `personEdits`, written by its
     "Edit person" sheet — are GONE: D460, D461, 30 Sep 26. Quals is the one
     place a man's seat, band and SXO change; the war shows what the projection
     says, and a stored `personedits` is never read.) */

  /** The SQUADRON WINDOWS an admin set by hand, keyed by person id, each
   *  holding the person AS LAST PROJECTED with the window on it. BOTH ends
   *  live here: the posting-OUT date (`setPostOut`, 18 Aug 26) and — since the
   *  owner's 20 Sep 26 ruling "we need a post in button just like post out" —
   *  the posting-IN date (`setPostIn`). One record for both, because they are
   *  one fact (the person's official time in the squadron) and because the
   *  restore, merge and keep rules below then cannot drift apart. Records
   *  written before the post-in half existed carry `from: null`, which is
   *  exactly what the projection gives, so nothing needs migrating. Persisted (8 Sep 26 bug pass — a PO date vanished on reload): on
   *  every `setPeople` the window is laid back onto the projected person, and
   *  someone the projection no longer has (archived once the date arrived) is
   *  put back from the frozen copy, so the months before they left keep
   *  showing their history — `reprojectRoster`'s keep rule, now surviving a
   *  reboot. An entry exists while EITHER end is set; clearing the last one
   *  removes it. The demo overlay's own `to` (no `poArchive`) is not one of
   *  these and still lasts a session. */
  postOuts: Record<string, Person>

  /* ---- M5a: a person's leave figures (the build spec §3; engine/leaveyear.ts) ---- */
  /** The figures last TYPED from the official leave app, per person and kind (D1479) — `lw.balance`, one row each
   *  (`bal:<pid>:<kind>`). OIL is never here (D1209). */
  balances: Balances
  /** Each person's leave grade over time (D1229, D1490) — `lw.grade`, one row each (`grade:<pid>`). */
  gradeHist: GradeHists
  /** The squadron's grades list (D1234, D1486) — `lw.config`'s `grades`. NULL while never edited: the engine then reads
   *  the starting five (START_GRADES, fixed ids); the first admin edit writes the list whole (the spec's narrow read 6 —
   *  no command runs at boot). */
  grades: GradeDef[] | null
  /** "Lock for members" (D1220, D1247, D1488) — `lw.config`'s `balLock`; false while absent. */
  balLock: boolean
}

/** What every screen reads: the raw state with each war MERGED — its own
 *  records together with the absences derived from the Inputs — and the
 *  current war's projections republished at the top level (design §4.2). */
export interface MergedState extends Omit<State, 'wars'> {
  wars: MergedWar[]
  grid: Grid
  states: States
  views: Views
  /** The months the CURRENT war shows something on, per person — what
   *  stretches a row past the person's official squadron dates so leave dated
   *  outside them can still be seen (merge.ts `RecordSpans`). */
  spans: RecordSpans
}

/** The event-row count and its bounds (owner, 18 Aug 26). Two rows is the
 *  historic default; six is a soft cap so the header block cannot be grown
 *  without limit. */
export const DEFAULT_EVENT_ROWS = 2
export const MAX_EVENT_ROWS = 6

let backend: StorageBackend = memoryBackend()
let state: State = blank()
let version = 0
const listeners = new Set<() => void>()

/** Republish the current war's parts at the top level. Every assignment to
 *  `state` goes through this, so the three derived fields cannot fall out of
 *  step with the war they came from. */
function withCurrent(s: Omit<State, 'period'>): State {
  // Falling back to the first war rather than throwing: a `currentId`
  // naming a war that no longer exists is recoverable, and a blank screen
  // is not.
  // A store can hold NO war since [DB-READINESS] group A, phase 5: a shared store starts with none until an admin
  // creates the first (the page then shows its empty state — LeaveWarPage.tsx), and a started store is read as it
  // stands. `period` is then NO_PERIOD: never stored, no days, a draft — every reader of the current period finds
  // nothing inside it, and no screen shows it.
  const war = s.wars.find(w => w.period.id === s.currentId) ?? s.wars[0]
  const period = war?.period ?? NO_PERIOD
  // Undo can remove the selected period. Reads, writes and the grid switch together.
  if (period.id !== s.currentId) return { ...s, ...warFocus(period, s.focusSeq), period }
  return { ...s, period }
}
/** the current period of a store holding no war (above): code, never data — no id, no days, nothing open */
export const NO_PERIOD: Period = Object.freeze({ id: '', name: '', start: '', end: '', open: [], lastClosed: null, days: [], bands: [] }) as unknown as Period

function blank(): State {
  const wars = seedWars()
  return withCurrent({
    people: seedPeople(),
    requirements: seedRequirements(),
    qualCatalog: [...SEED_QUAL_CATALOG],
    eventDefs: seedEventDefs(),
    wars,
    // Open on the period holding the first open date from today, else today (D1177's reading — replaces the
    // stage pick of 7 Sep 26). `landingOf` answers null only for no period, which cannot happen here; the `??`
    // is belt-and-braces so a future change to `seedWars` can never blank the screen.
    currentId: landingOf(wars.map(w => w.period), memberToday())?.periodId ?? wars[0].period.id,
    openings: seedOpenings(),
    ledger: seedLedger(),
    oilPolicy: { ...DEFAULT_OIL_POLICY },
    figureOrder: [...DEFAULT_FIGURE_ORDER],
    rosterOrder: [],
    persLabels: {},
    manningOrder: [],
    manningHidden: [],
    figureHidden: [],
    groupDefs: [...DEFAULT_GROUPS],
    groupPriority: [],
    groupPriorityCustom: false,
    groupColors: {},
    eventRows: DEFAULT_EVENT_ROWS,
    showSans: false,
    reqNames: {},
    // The squadron is the common case, so the app opens as one. An admin
    // says so deliberately rather than arriving with the locks already off.
    role: 'member',
    viewer: null,
    focusDate: null,
    focusOwn: false,
    focusSeq: 0,
    focusSoft: false,
    focusQuiet: false,
    postOuts: {},
    balances: {},
    gradeHist: {},
    grades: null,
    balLock: false,
  })
}

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === 'object' && !Array.isArray(x)
}

const COUNTER_NAMES = new Set<string>(COUNTERS)

// Openings are `personId -> counter -> number`. A non-finite figure is the
// dangerous shape here rather than merely a wrong one: NaN propagates
// silently through every sum it touches, so a single bad leaf would turn a
// whole column of balances into "NaN" with nothing to say why.
//
// (`readPeople` stood here until the sync wires: a stored roster is no
// longer read at all — see initStore — so its validator went with it.)

function readOpenings(x: unknown): Openings | null {
  if (!isPlainObject(x)) return null
  const out: Openings = {}
  for (const [id, row] of Object.entries(x)) {
    if (!isPlainObject(row)) return null
    const kept: Partial<Record<CounterName, number>> = {}
    for (const [counter, amount] of Object.entries(row)) {
      if (!COUNTER_NAMES.has(counter)) return null
      if (typeof amount !== 'number' || !Number.isFinite(amount)) return null
      kept[counter as CounterName] = amount
    }
    out[id] = kept
  }
  return out
}

function readLedger(x: unknown): Ledger | null {
  if (!Array.isArray(x)) return null
  const out: Ledger = []
  for (const e of x) {
    if (!isPlainObject(e)) return null
    const { id, personId, counter, amount, date, reason, approvedBy, givenBy } = e
    if (typeof id !== 'string' || typeof personId !== 'string') return null
    if (typeof counter !== 'string' || !COUNTER_NAMES.has(counter)) return null
    if (typeof amount !== 'number' || !Number.isFinite(amount)) return null
    if (typeof date !== 'string') return null
    // A grant with no reason and no approver is the untraceable free text
    // the ledger exists to replace, so it is not a grant. (A blank reason
    // is a plain-pool credit from the grid since 6 Sep 26 — `reasonRequired`
    // gates that at the write path, not here, so this reader is unchanged.)
    if (typeof reason !== 'string' || typeof approvedBy !== 'string') return null
    const entry: LedgerEntry = { id, personId, counter: counter as CounterName, amount, date, reason, approvedBy }
    // `givenBy` is optional decoration (2 Sep 26); a bad one is dropped.
    if (typeof givenBy === 'string' && givenBy.trim()) entry.givenBy = givenBy.trim().slice(0, MAX_GIVEN_BY)
    /* WHO ENTERED IT AND WHEN (owner, D200 (2)) survive a reload — a person id kept as given, and a date-time that
       parses; a bad one is dropped with the entry kept, as `givenBy` is (Fable's plan read F4, 29 Sep 26) */
    const { enteredBy, enteredAt } = e as { enteredBy?: unknown; enteredAt?: unknown }
    if (typeof enteredBy === 'string' && enteredBy) entry.enteredBy = enteredBy
    if (typeof enteredAt === 'string' && !Number.isNaN(Date.parse(enteredAt))) entry.enteredAt = enteredAt
    /* AN HO'S HALF (owner, D1164) survives a reload — only on an OIL award worth half a day, the only entry that has
       one; a bad or misplaced one is dropped with the entry kept, as `givenBy` is. None at all — every award given
       before D1164 — reads as the morning (`awardHalf`); nothing is converted (D401). */
    const { half } = e as { half?: unknown }
    if (counter === 'oil' && amount === 0.5 && (half === 'am' || half === 'pm')) entry.half = half
    out.push(entry)
  }
  return out
}

// The figure order is just a list of ids. Validated only as "an array of
// strings" and no more: `orderedFigures` already heals an unknown id (skip) or
// a missing one (append), so tightening it to "known ids only" here would buy
// nothing and would reject a blob written by a build that had a figure this
// one has since renamed. A non-array or a non-string leaf IS rejected — that
// is corruption, and the caller falls back to the default order.
function readFigureOrder(x: unknown): string[] | null {
  if (!Array.isArray(x)) return null
  if (x.some(id => typeof id !== 'string')) return null
  return x as string[]
}

/** A stored id list (the roster order), same shape as the figure order. */
const readIdList = readFigureOrder

/* (The amber / red OVERLAY of the pre-definitions build — `manningthresh`, read at boot until 8 Oct 26 so a browser
   from before 19 Aug 26 kept its tuned lines over the built-in rows — is no longer read: there are no built-in rows
   for it to lie over (D669). A store that holds only that record starts with no counters, as every store does.) */

// ---- The stored manning rules (owner, 19 Aug 26) ---------------------------
//
// Read with the label-map tolerance: one rule a later build cannot understand
// is dropped, the rest survive. A stored empty LIST is honoured (the admin
// deleted every counter — a decision, not damage); a non-empty list where
// nothing survived is corruption and reads as no saved list at all — which,
// since D669, is a block with no counters (it was the built-in set).

const isShortString = (x: unknown): x is string => typeof x === 'string' && x.length > 0 && x.length <= 80

function readStringList(x: unknown): string[] | null {
  if (!Array.isArray(x) || x.length > 24) return null
  return x.every(isShortString) ? [...x] : null
}

function readFilter(x: unknown): CrewFilter | null {
  if (!isPlainObject(x)) return null
  const out: CrewFilter = {}
  const lists: [keyof CrewFilter, unknown][] = [
    ['seats', x.seats], ['cats', x.cats], ['notCats', x.notCats], ['quals', x.quals], ['notQuals', x.notQuals],
  ]
  for (const [key, v] of lists) {
    if (v === undefined) continue
    const list = readStringList(v)
    if (!list) return null
    if (key === 'seats' && !list.every(s => s === 'pilot' || s === 'wso')) return null
    if (list.length) (out as Record<string, unknown>)[key] = list
  }
  return out
}

function readThreshold(x: unknown): Threshold | null {
  if (!isPlainObject(x)) return null
  const { amber, red } = x as { amber?: unknown; red?: unknown }
  if (typeof amber !== 'number' || !Number.isFinite(amber) || amber < 0) return null
  if (typeof red !== 'number' || !Number.isFinite(red) || red < 0) return null
  return { amber, red }
}

function readRuleCount(x: unknown): RuleCount | null {
  if (!isPlainObject(x)) return null
  if (x.kind === 'people') {
    const filter = readFilter(x.filter)
    return filter ? { kind: 'people', filter } : null
  }
  if (x.kind !== 'team' || !Array.isArray(x.slots)) return null
  if (x.slots.length < 1 || x.slots.length > MAX_TEAM_SLOTS) return null
  const slots: TeamSlot[] = []
  for (const s of x.slots) {
    if (!isPlainObject(s)) return null
    const { count } = s as { count?: unknown }
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > 9) return null
    const filter = readFilter(s.filter)
    if (!filter) return null
    slots.push({ count, filter })
  }
  const out: RuleCount = { kind: 'team', slots }
  if (x.show === 'people') out.show = 'people'
  if (x.presence === true) out.presence = true
  return out
}

/** One rule, or `null` when it is not usable. Shared by the storage read and
 *  the write path (`saveManningRule`), so nothing malformed can arrive by
 *  either door. */
function readManningRule(x: unknown): ManningRule | null {
  if (!isPlainObject(x)) return null
  if (!isShortString(x.id) || !isShortString(x.label)) return null
  const threshold = readThreshold(x.threshold)
  const count = readRuleCount(x.count)
  if (!threshold || !count) return null
  const out: ManningRule = { id: x.id, label: x.label, count, threshold }
  if (typeof x.desc === 'string' && x.desc.length <= 2000) out.desc = x.desc
  /* the Available rows' amber and red points (D1190, D1191, D1202) — read on those two rows only; a pair that will not
     read is left out, and the row reads as it always did (red under Required, no amber) */
  if (isAvailId(x.id) && x.points !== undefined) { const p = readAvailPoints(x.points); if (p) out.points = p }
  return out
}

function readManningRules(x: unknown): ManningRule[] | null {
  /* the two Available rows (engine/availrows.ts) sit in this list once an admin has changed them, BESIDE the squadron's
     own counters and never counted against their limit — so the list may be two longer than the limit, and it is the
     ordinary counters that are counted below */
  if (!Array.isArray(x) || x.length > MAX_MANNING_RULES + 2) return null
  const out: ManningRule[] = []
  const seen = new Set<string>()
  let dropped = 0
  for (const r of x) {
    let rule = readManningRule(r)
    if (!rule || seen.has(rule.id)) continue
    if (isAvailId(rule.id)) {
      /* a stored Available row that is not a people count is left out — the built-in one serves — and one that is
         has its threshold held at 0, whatever was stored: its amber and red are its points against the day's Required
         (D1190, D1191, D1202), never a threshold */
      rule = cleanAvailRule(rule)
      if (!rule) { dropped++; continue }
    }
    out.push(rule)
    seen.add(rule.id)
  }
  if (out.filter(r => !isAvailId(r.id)).length > MAX_MANNING_RULES) return null
  /* a list whose only loss was a bad Available row is still the squadron's list (an empty one included) */
  if (dropped && out.length + dropped === x.length) return out
  // A stored EMPTY list is a decision — the admin deleted every counter. A
  // non-empty list where every entry was dropped is corruption, and reads as
  // no saved list, like any other unreadable blob.
  return out.length || x.length === 0 ? out : null
}

/** A stored id→label map (personnel labels). Non-string values are dropped
 *  rather than rejecting the whole blob — one bad entry should not blank the
 *  admin's other labels. */
/* Untrusted storage for a posting-out entry (8 Sep 26): it must be keyed by its
   own id, name a callsign and carry a date it exists for. (The override record
   read beside it, `personedits`, is gone — D460, D461.) */
/* EITHER END MAKES A WINDOW WORTH KEEPING (22 Sep 26). This insisted on `to`
   being a string, which was right while a posting-OUT date was the only one
   there was. `setPostIn` (owner, 20 Sep 26 — "we need a post in button just like
   post out. Because those dates are official dates") writes the other end
   through the same `windowRecord`, and the WRITE was always correct: the record
   reached storage carrying `from` with `to` null. This reader then threw it
   away, so a man's official joining date was lost on every reload — the same
   failure, in the same record, as the demo overlay's posting-out window that
   `setPeople` now captures, and found the same way: by reading this file again
   after fixing that one.
   The guard is not loosened, only widened to the shape the writer produces: the
   id must still match its key, the callsign must still be a string, and at least
   one end must be a real date with the other a date or null. A record with
   neither end is not a window and is still dropped — `windowRecord` deletes it
   rather than storing it, so one could only arrive from a damaged file. */
/* A DATE HAS TO LOOK LIKE A DATE (the follow-up code read). The first version
   of this accepted any string, and a nonsense `from` is not inert: it is laid
   onto the live person, where `inSquadron` compares it LEXICALLY against real
   `yyyy-mm-dd` values. "June 15" sorts after every 2026 date, so the man reads
   as not yet arrived on every day of the year — out of availability, out of the
   manning counts, out of every crowd a placeholder stands for, silently.
   The same `^\d{4}-\d{2}-\d{2}$` shape `setPostOut`/`setPostIn` demand at the
   write, so the reader now asks for exactly what the writer promises. */
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const dateEnd = (v: unknown): v is string | null => v === null || isDay(v)
/* D320 ([ONE-DOOR], 27 Sep 26): his closed earlier stints, read as the writers promise them — each `{ from: day | null,
   to: day }` with `from <= to`, oldest first, each ending before the next begins, and the last ending before the
   current stint begins (whose start must then be a day). Anything else is dropped WHOLE (tolerant — D56: a stored list
   the writers never produce is demo data, never repaired by guessing), leaving the current stint as it is. */
function readPast(v: Record<string, unknown>): Stint[] | undefined {
  const raw = v.past
  if (!Array.isArray(raw) || !raw.length) return undefined
  const out: Stint[] = []
  for (const e of raw as unknown[]) {
    if (!isPlainObject(e)) return undefined
    const s = e
    if (!dateEnd(s.from) || !isDay(s.to)) return undefined
    if (s.from !== null && s.from > s.to) return undefined
    const prev = out[out.length - 1]
    if (prev && (s.from === null || s.from <= prev.to)) return undefined
    out.push({ from: s.from, to: s.to })
  }
  if (!isDay(v.from) || v.from <= out[out.length - 1].to) return undefined
  return out
}
function readPostOuts(x: unknown): Record<string, Person> | null {
  if (!isPlainObject(x)) return null
  const out: Record<string, Person> = {}
  for (const [id, v] of Object.entries(x)) {
    if (!isPlainObject(v) || v.id !== id || typeof v.callsign !== 'string') continue
    if (!dateEnd(v.from) || !dateEnd(v.to)) continue
    const past = readPast(v)
    if (!isDay(v.from) && !isDay(v.to) && !past) continue
    const rec: Record<string, unknown> = { ...v }
    if (past) rec.past = past; else delete rec.past
    /* the record as stored, its id and callsign and its two ends checked above — the shape the writers give a window */
    out[id] = rec as unknown as Person
  }
  return out
}
function readLabelMap(x: unknown): Record<string, string> | null {
  if (!isPlainObject(x)) return null
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(x)) if (typeof v === 'string') out[k] = v
  return out
}

/** The picked group colours: only `q:` ids, only `#rrggbb` values survive. */
function readColorMap(x: unknown): Record<string, string> | null {
  if (!isPlainObject(x)) return null
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(x)) {
    if (k.startsWith('q:') && typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) out[k] = v
  }
  return out
}

// A stored war is its period plus its grid and states. `days` is stored in
// full rather than rebuilt from start/end, because a day carries events, a
// blocked flag and its reason — facts the range cannot regenerate and a
// scheduler would lose on every reload.
function readWar(x: unknown): LeaveWar | null {
  if (!isPlainObject(x)) return null
  const { period, recs } = x
  if (!isPlainObject(period)) return null
  const { id, name, start, end, days, bands } = period
  if (typeof id !== 'string' || typeof name !== 'string') return null
  if (typeof start !== 'string' || typeof end !== 'string' || end < start) return null
  if (!Array.isArray(days)) return null

  /* THE OPEN DATES (D1177, 21 Oct 26 — the stages went). NAMED HERE OR THEY VANISH ON A RELOAD: this rebuilds the
     period from the fields it names. Read leniently, into the one normal form (`normaliseOpen`): an entry that is not a
     stretch is dropped, never failing the war. AN OLD SAVED WAR STILL LOADS (the build plan, batch 1; D401): one stored
     with a stage and a bidding window and no `open` reads an OPEN war's window as one open stretch (no window — the
     whole period) and any other stage as nothing open. The demo store is cleared before the database (D22, D56), but a
     browser that holds the old row the morning this goes live must still open the war. */
  const p = period as Record<string, unknown>
  let open: OpenStretch[]
  if (Array.isArray(p.open)) {
    open = normaliseOpen({ start, end }, (p.open as unknown[]).filter(isPlainObject).map(o => ({ from: String(o.from), to: String(o.to) })))
  } else if (p.stage === 'open') {
    const from = typeof p.bidFrom === 'string' ? p.bidFrom : start
    const to = typeof p.bidTo === 'string' ? p.bidTo : end
    open = normaliseOpen({ start, end }, [{ from, to }])
  } else open = []
  const lc = p.lastClosed
  const lastClosed: ClosedNote | null = isPlainObject(lc) && typeof lc.from === 'string' && typeof lc.to === 'string'
    && typeof lc.by === 'string' && typeof lc.at === 'string' && lc.from <= lc.to
    ? { from: lc.from, to: lc.to, by: lc.by, at: lc.at } : null

  const readDays: DayInfo[] = []
  for (const d of days) {
    if (!isPlainObject(d)) return null
    const { date, events, eventKinds, eventShorts, blocked, blockedReason, ph } = d
    if (typeof date !== 'string') return null
    // At LEAST two event lines (the historic default), and any number beyond
    // that (an admin can add rows since 18 Aug 26). Every entry a string.
    if (!Array.isArray(events) || events.length < 2) return null
    if (events.some(e => typeof e !== 'string')) return null
    if (typeof blocked !== 'boolean' || typeof ph !== 'boolean') return null
    if (typeof blockedReason !== 'string') return null
    // Instance tags are READ LENIENTLY, like the window and the bands: absent
    // on every war stored before per-event tags (18 Aug 26) and that means
    // "untagged", which is exactly how those wars behaved. An entry that is
    // not a known kind reads as null rather than failing the day.
    const readKinds: (EventKind | null)[] = Array.isArray(eventKinds)
      ? eventKinds.map(k => (typeof k === 'string' && EVENT_KINDS.includes(k as EventKind) ? (k as EventKind) : null))
      : []
    /* THE SHORT FORMS ARE NAMED HERE OR THEY VANISH ON A RELOAD (the build plan §3.12): this rebuilds a day from the
       fields it names and drops the rest. Read as leniently as the tags — absent on every day stored before short
       forms, and an entry that breaks the rule reads as none (engine/eventshort.ts), never failing the day. A day
       with none keeps no list, so it is stored exactly as it was. */
    const readShorts: (string | null)[] = Array.isArray(eventShorts) ? eventShorts.map(s => normShort(s)) : []
    readDays.push({
      date, events: [...events], eventKinds: readKinds,
      ...(readShorts.some(Boolean) ? { eventShorts: readShorts } : {}),
      blocked, blockedReason, ph,
    })
  }

  // Bands are READ LENIENTLY, like the open dates above: a war stored before
  // merged events existed has no `bands` key, and `undefined` there means "no
  // merged labels", which is exactly how that war behaved. A key that is
  // present but not an array, or holds a malformed band, IS rejected — that is
  // corruption, not an older shape. A band whose dates fall outside the period,
  // are backwards, or sit on neither event line is dropped rather than failing
  // the whole war.
  const readBands: EventBand[] = []
  if (bands !== undefined) {
    if (!Array.isArray(bands)) return null
    for (const b of bands) {
      if (!isPlainObject(b)) return null
      const { line, from: bf, to: bt, text, kind, short } = b
      // Any row an admin can have (variable event rows, 18 Aug 26) — the old
      // `0 | 1` check silently dropped a band on an added row at reload.
      if (typeof line !== 'number' || !Number.isInteger(line) || line < 0 || line >= MAX_EVENT_ROWS) continue
      if (typeof bf !== 'string' || typeof bt !== 'string' || typeof text !== 'string') continue
      if (bt < bf || bf < start || bt > end) continue
      if (bandOverlaps(readBands, line, bf, bt)) continue
      // The band's instance tag, read as leniently as the days' (null when
      // absent or unrecognised).
      const bk = typeof kind === 'string' && EVENT_KINDS.includes(kind as EventKind) ? (kind as EventKind) : null
      /* its short form, named here for the same reason as a day's above — through the one rule */
      const bs = normShort(short)
      readBands.push({ line, from: bf, to: bt, text, kind: bk, ...(bs ? { short: bs } : {}) })
    }
  }

  /* The war's own records ([ARCH-STACK] step 4). An old-shape war (a grid
     and states pair, a source on a record, a stored "approved") is NOT read
     half-way: the whole blob is rejected and the demo re-seeds — reset, don't
     migrate (design §2.2, §9; the schema bump clears it first anyway). */
  const readRecsOrNull = readRecs(recs)
  if (!readRecsOrNull) return null

  return {
    period: {
      id, name, start, end, open, lastClosed,
      days: readDays,
      bands: readBands,
      /* its place among the wars ([DB-READINESS] group A, phase 3); a bad one is dropped and re-minted */
      ...(typeof p.ord === 'number' && Number.isFinite(p.ord) ? { ord: p.ord } : {}),
    },
    recs: readRecsOrNull,
  }
}

function readWars(x: unknown): LeaveWar[] | null {
  if (!Array.isArray(x) || x.length === 0) return null
  const out: LeaveWar[] = []
  for (const w of x) {
    const war = readWar(w)
    if (!war) return null
    out.push(war)
  }
  // Two wars claiming the same day is the one shape nothing downstream can
  // resolve — `warHolding` would answer with whichever came first and the
  // manning counts would double-count the man. Reject the whole blob.
  for (let i = 0; i < out.length; i++) {
    for (let j = i + 1; j < out.length; j++) {
      if (overlapping(out[i].period, out[j].period)) return null
    }
  }
  if (new Set(out.map(w => w.period.id)).size !== out.length) return null
  return out
}

/** What the backend holds under `key`, or `null` if there is nothing usable
 *  there. `null` covers both "never written" and "written but unreadable" —
 *  the caller's answer to each is the same, which is to fall back. */
function read<T>(key: string, valid: (x: unknown) => x is T): T | null {
  return readStored(key, x => (valid(x) ? x : null))
}

/** As `read`, but the reader may CONVERT rather than merely accept — which
 *  is what the states migration needs. Returning `null` from `parse` means
 *  the stored value is unusable and the caller should fall back. */
function readStored<T>(key: string, parse: (x: unknown) => T | null): T | null {
  const raw = backend.read(key)
  if (!raw) return null
  try {
    return parse(JSON.parse(raw))
  } catch {
    return null
  }
}

/* THE WAR'S ROWS, READ BACK — a started store ([DB-READINESS] group A, phase 3; state/rows.ts). Each row is read with
   the reader the old whole record was read with. A row that will not read — or a record naming a war no row holds, a
   second war claiming a day another already holds, a record that would break its address's rules (two people each
   bidding the same half at once) — is left in storage as it is and not read: never deleted (plan §2.2), said once. Each
   address's records in their order (ord, id); the wars in theirs; the ledger by date. */
/* M5a — the two new records, read from untrusted storage (the build spec §3): a figure typed is a half (a figure below
   zero may be typed — reading 10), its carried forward a half from 0 to the figure (LVE only), its day a date, its
   snapshot a list of [date, half]; a grade history a list of { id | null, from }. Anything else is not read. */
/* the one exact shape rule lives in the engine, so the gate asks the same one (the security read's finding 1) */
export const readTypedBal = readTypedBalShape
export function readGradeHist(x: unknown): GradeHists[string] | null {
  if (!isPlainObject(x)) return null
  const hist: unknown = x.hist
  if (!Array.isArray(hist)) return null
  const out: GradeHists[string] = []
  for (const e of hist as unknown[]) {
    if (!isPlainObject(e) || !isDay(e.from) || !(e.id === null || (typeof e.id === 'string' && e.id))) return null
    out.push({ id: e.id as string | null, from: e.from })
  }
  return out
}
export function readGrades(x: unknown): GradeDef[] | null {
  if (!Array.isArray(x)) return null
  const out: GradeDef[] = []
  for (const g of x) {
    if (!isPlainObject(g)) return null
    const v = g
    if (typeof v.id !== 'string' || !v.id || typeof v.name !== 'string' || typeof v.order !== 'number' || !Array.isArray(v.days)) return null
    const days = v.days as unknown[]
    if (!days.every(d => isPlainObject(d) && typeof d.n === 'number' && Number.isFinite(d.n) && isDay(d.from))) return null
    const goneFrom = v.goneFrom
    if (goneFrom !== undefined && !isDay(goneFrom)) return null
    /* every day checked above: a finite `n` and a date `from` */
    out.push({ id: v.id, name: v.name, order: v.order, days: (days as Array<{ n: number; from: string }>).map(d => ({ n: d.n, from: d.from })), ...(goneFrom ? { goneFrom } : {}) })
  }
  return out
}

function readWorldRows(): { wars: LeaveWar[]; openings: Openings; ledger: Ledger; postOuts: Record<string, Person>; persLabels: Record<string, string>; balances: Balances; gradeHist: GradeHists } {
  const periods: Period[] = []
  const recRows: Array<{ key: string; warId: string; pid: string; date: string; rec: WarRec }> = []
  const openings: Openings = {}
  const ledger: Ledger = []
  const postOuts: Record<string, Person> = {}
  const persLabels: Record<string, string> = {}
  const balances: Balances = {}
  const gradeHist: GradeHists = {}
  const skipped: string[] = []
  const parse = (k: string): unknown => { try { return JSON.parse(backend.read(k) ?? 'null') } catch { return undefined } }
  for (const k of backend.keys()) {
    if (k.startsWith(WAR)) {
      const w = readWar({ period: parse(k), recs: {} })
      if (w && w.period.id === k.slice(WAR.length)) periods.push(w.period)
      else skipped.push(k)
    } else if (k.startsWith(REC)) {
      const at = parseRecKey(k), x = parse(k)
      /* a hand-typed award from before awards were ledger entries is retired demo data (D401) — skipped, as readRecs does */
      if (isPlainObject(x) && isRetiredAward(x)) continue
      const rec = at && isPlainObject(x) && x.id === at.recId && typeof x.pid === 'string' && x.pid && isDay(x.date) ? readRec(x) : null
      /* a record is read only from a value whose pid and date passed the checks above */
      if (at && rec) { const { pid, date } = x as { pid: string; date: string }; recRows.push({ key: k, warId: at.warId, pid, date, rec }) }
      else skipped.push(k)
    } else if (k.startsWith(LEDGER)) {
      const e = readLedger([parse(k)])?.[0]
      if (e && e.id === k.slice(LEDGER.length)) ledger.push(e)
      else skipped.push(k)
    } else if (k.startsWith(OPENING)) {
      const o = parseOpeningKey(k), n = parse(k)
      /* the figure is stored only once readOpenings has read it as one (a finite number) */
      if (o && readOpenings({ [o.pid]: { [o.counter]: n } })) (openings[o.pid] ??= {})[o.counter as CounterName] = n as number
      else skipped.push(k)
    } else if (k.startsWith(BALANCE)) {
      const at = parseBalanceKey(k), b = at ? readTypedBal(parse(k), at.kind) : null
      if (at && b) (balances[at.pid] ??= {})[at.kind as BalKind] = b
      else skipped.push(k)
    } else if (k.startsWith(GRADE)) {
      const pid = k.slice(GRADE.length), h = pid ? readGradeHist(parse(k)) : null
      if (h) gradeHist[pid] = h
      else skipped.push(k)
    } else if (k.startsWith(PROFILE)) {
      const pid = k.slice(PROFILE.length), x = parse(k)
      const post = isPlainObject(x) && x.post !== undefined ? readPostOuts({ [pid]: x.post })?.[pid] : undefined
      if (!isPlainObject(x) || (x.post !== undefined && !post)) { skipped.push(k); continue }
      if (post) postOuts[pid] = post
      if (typeof x.label === 'string' && x.label) persLabels[pid] = x.label
    }
  }
  periods.sort(byOrd((p: Period) => p.id))
  const wars: LeaveWar[] = []
  for (const period of periods) {
    if (wars.some(w => overlapping(w.period, period))) { skipped.push(WAR + period.id); continue }
    wars.push({ period, recs: {} })
  }
  const recOrder = byOrd((r: WarRec) => r.id)
  recRows.sort((a, b) => recOrder(a.rec, b.rec))
  /* each id's FIRST war, as a find over the list would answer it */
  const warOf = new Map<string, LeaveWar>()
  for (const w of wars) if (!warOf.has(w.period.id)) warOf.set(w.period.id, w)
  for (const { key, warId, pid, date, rec } of recRows) {
    const war = warOf.get(warId)
    const list = war ? ((war.recs[pid] ??= {})[date] ??= []) : null
    if (!list || listProblem([...list, rec])) { skipped.push(key); continue }
    list.push(rec)
  }
  ledger.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.enteredAt ?? '') < (b.enteredAt ?? '') ? -1 : (a.enteredAt ?? '') > (b.enteredAt ?? '') ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  if (skipped.length) console.warn(`leavewar: ${skipped.length} saved row(s) this build cannot read are kept as they are, not read: ${skipped.slice(0, 5).join(', ')}${skipped.length > 5 ? ' …' : ''}`)
  return { wars, openings, ledger, postOuts, persLabels, balances, gradeHist }
}

/* what stands now for the half of a man's profile a command did not change (state/rows.ts lwRows) */
const nowOf = (s: State): LwNow => ({ post: pid => s.postOuts[pid], label: pid => s.persLabels[pid] })

/* the rows the boot itself stored (the seed, before the demo world dressed it) — persistBootWorld removes the ones the
   dressed world no longer has (an opening keyed by a seed person's id) */
let BOOT_KEYS: Set<string> | null = null
/* THE WHOLE WORLD AS ROWS — the first boot's seed (initStore) and the demo world that replaces it (persistBootWorld),
   both inside the boot's one group. The only writes the war makes outside a command. */
/* `recordsOnly` — a SHARED store's first boot ([DB-READINESS] group A, phase 5): its world holds no war, opening, ledger
   entry or window, and its settings-like keys are the code's defaults, which read back the same with no row at all — so
   nothing of the war is stored until someone does something (a demo store's first boot still stores its whole world) */
function writeWorldRows(recordsOnly = false): void {
  const isRecord = (k: string) => [WAR, REC, LEDGER, OPENING, PROFILE, BALANCE, GRADE].some(p => k.startsWith(p))
  const rows = allRows(lwDecompose(state).values(), nowOf(state)).filter(r => !recordsOnly || isRecord(r.key))
  const keys = new Set(rows.map(r => r.key))
  if (BOOT_KEYS) for (const k of BOOT_KEYS) if (!keys.has(k)) backend.remove(k)
  for (const r of rows) if (r.value !== null) backend.write(r.key, r.value)
  BOOT_KEYS = keys
}

/* EVERY LIST'S ORDER ON ITS RECORDS ([DB-READINESS] group A, phase 3 — plan §8 P3-CELL-DIFF; command/ord.ts). Run at the
   war's apply-end — persistNotify, which every durable write passes — over the addresses the write changed, compared
   with `prev` (the last committed world; null = every address): a record with no place, or one a writer moved out of
   order, takes one from its neighbours; a record still in order keeps its own, so a new bid writes one row. The wars'
   own order (the picker's — the order they were created in) the same way. Records are REPLACED, never mutated: the
   committed world is the undo's before-image. */
function placeRecords(prev: State | null, s: State): State {
  const outOfOrder = <T extends { ord?: number }>(list: readonly T[], idOf: (r: T) => string): boolean => {
    const cmp = byOrd(idOf)
    return list.some((r, i) => typeof r.ord !== 'number' || (i > 0 && cmp(list[i - 1], r) >= 0))
  }
  let wars = s.wars
  if (outOfOrder(wars.map(w => w.period), (p: Period) => p.id)) {
    const ps = wars.map(w => ({ ...w.period }))
    mintOrd(ps, (p: Period) => p.id)
    wars = wars.map((w, i) => (ps[i]!.ord === w.period.ord ? w : { ...w, period: ps[i]! }))
  }
  const placed = wars.map(w => {
    const pw = prev ? prev.wars.find(x => x.period.id === w.period.id) : undefined
    if (pw && pw.recs === w.recs) return w
    let recs = w.recs
    for (const pid of Object.keys(w.recs)) {
      const row = w.recs[pid]!, prow = pw ? pw.recs[pid] : undefined
      if (prow === row) continue
      for (const date of Object.keys(row)) {
        const list = row[date]!
        if ((prow && prow[date] === list) || !outOfOrder(list, (r: WarRec) => r.id)) continue
        const copy = list.map(r => ({ ...r }))
        mintOrd(copy, (r: WarRec) => r.id)
        recs = withList(recs, pid, date, list.map((r, i) => (copy[i]!.ord === r.ord ? r : copy[i]!)))
      }
    }
    return recs === w.recs ? w : { ...w, recs }
  })
  return placed.some((w, i) => w !== s.wars[i]) ? withCurrent({ ...s, wars: placed }) : s
}

/* THE ONE-TIME FOLD OF AN OLD STORE (storage/fold.ts — plan §2.6): the war's whole-list records become its rows — each
   list's order kept as `ord`, the wars' too — and the old records are removed in the same group. Read with the readers
   the boot used on them; a record that will not read is left as it is (never read again). `personedits` is dropped
   whole: the war's Edit person is gone (D461). Pure: it writes the war's own collection only. */
export const leavewarConverter: Converter = {
  name: 'leavewar',
  collections: ['leavewar'],
  convert(snap) {
    const lw: Record<string, string> = snap.leavewar ?? {}
    const json = (k: string): unknown => { try { return JSON.parse(lw[k]!) } catch { return undefined } }
    const recs: Array<{ collection: string; id: string; value: unknown }> = []
    const replaced: string[] = []
    const wars = lw.wars != null ? readWars(json('wars')) : null
    if (wars) {
      const periods = wars.map(w => { const p = { ...w.period }; delete p.ord; return p })
      mintOrd(periods, (p: Period) => p.id)
      wars.forEach((w, i) => {
        recs.push({ collection: 'lw.war', id: w.period.id, value: periods[i] })
        for (const pid of Object.keys(w.recs)) for (const date of Object.keys(w.recs[pid]!)) {
          const list = w.recs[pid]![date]!.map(r => { const c = { ...r }; delete c.ord; return c })
          mintOrd(list, (r: WarRec) => r.id)
          recs.push({ collection: 'lw.cell', id: `${w.period.id}:${pid}:${date}`, value: list })
        }
      })
      replaced.push('wars')
    }
    const openings = lw.openings != null ? readOpenings(json('openings')) : null
    if (openings) {
      for (const pid of Object.keys(openings)) for (const c of Object.keys(openings[pid]!)) recs.push({ collection: 'lw.opening', id: `${pid}:${c}`, value: openings[pid]![c as CounterName] })
      replaced.push('openings')
    }
    const ledger = lw.ledger != null ? readLedger(json('ledger')) : null
    if (ledger) { for (const e of ledger) recs.push({ collection: 'lw.ledger', id: e.id, value: e }); replaced.push('ledger') }
    const postOuts = lw.postouts != null ? readPostOuts(json('postouts')) : null
    if (postOuts) { for (const pid of Object.keys(postOuts)) recs.push({ collection: 'lw.postouts', id: pid, value: postOuts[pid] }); replaced.push('postouts') }
    const labels = lw.perslabels != null ? readLabelMap(json('perslabels')) : null
    if (labels) { for (const pid of Object.keys(labels)) if (labels[pid]) recs.push({ collection: 'lw.label', id: pid, value: labels[pid] }); replaced.push('perslabels') }
    if (lw.personedits != null) replaced.push('personedits')
    const out: Entry[] = []
    for (const r of allRows(recs, { post: () => undefined, label: () => undefined })) if (r.value !== null) out.push({ collection: 'leavewar', id: r.key, value: r.value })
    for (const k of replaced) out.push({ collection: 'leavewar', id: k, value: null })
    return out
  },
}
registerConverter(leavewarConverter)

let INIT_HOOK: (() => void) | null = null
/** Test-only: run after every initStore (the Leave War suite's seed absences). */
export function _setInitHook(fn: (() => void) | null): void { INIT_HOOK = fn }

/* WHOSE WORLD THIS IS (multi-squadron batch 1, step 4 — the plan §3.4 "The Leave War and the Tracker — each a whole world
   per unit"). The store holds ONE squadron's Leave War — its wars, records, ledger, openings, figures, grades, profiles
   and settings — read through that squadron's own door (storage/adapters.ts leavewarAdapter(wb, unit)); its roster is
   that squadron's people (state/raptorRoster.ts projectPeople). The boot loads the boot unit's; signing in loads the
   person's own squadron's in its place (sync.ts swapWarWorld). The store never filters: the other squadron's records
   are simply not in it. 'u142' — the demo's squadron — until a boot or a swap names one. */
let WORLD_UNIT = 'u142'
export const worldUnit = (): string => WORLD_UNIT
/** WHICH WAR IS ON SCREEN, for whatever a page keeps of one alone: its squadron and its period, since two squadrons' periods of the same dates share
 *  an id (their grids' own notes: ui/Matrix.tsx) */
export const warKey = (periodId: string): string => `${WORLD_UNIT}|${periodId}`

export function initStore(b?: StorageBackend, opts: {
  started?: boolean; seedDemo?: boolean
  /** the squadron whose world this is (the door `b` is its own) — the store's own tests leave it at the demo's */
  unit?: string
  /** a store that has not started takes the seed's wars WITH their demo records (the seed people's bids, openings and
   *  ledger, which the demo world dresses onto 142's men) — false for a second squadron's first world: the same leave
   *  periods and holidays, nobody's records (its people are not the seed's) */
  demoRecords?: boolean
  /** a SWAP of worlds after the boot (sync.ts swapWarWorld): the page's and the sync's subscribers stay — the boot's
   *  first load clears them, as it always has */
  keepListeners?: boolean
} = {}): void {
  backend = b ?? localBackend()
  state = blank()
  BOOT_KEYS = null
  WORLD_UNIT = opts.unit ?? 'u142'
  const demoRecords = opts.demoRecords ?? true

  /* [DB-READINESS] group A, phase 3 — THE WAR IS READ FROM ITS ROWS (state/rows.ts). Whether the store has STARTED is
     the boot's answer (main.tsx: the stamp's `initialized` — storage/schema.ts), or, standalone and in the tests,
     whether it holds a war row. A started store is read as it stands: no opening, ledger entry or window stored means
     none — never the seed's (a store an admin emptied must not get the demo back). A store that has not started takes
     the seed, and stores it as rows at once (writeWorldRows, at the end).
     PHASE 5 (plan §3 phase 5): a started store holding no war has NONE — the page shows its empty state, never the
     seed's wars; and a store that has not started takes the seed only under the demo policy (`seedDemo`, the default —
     src/bootpolicy.ts): a SHARED store starts with no war, opening, ledger entry or window, and an admin creates its
     first period. */
  const started = opts.started ?? backend.keys().some(k => k.startsWith(WAR))
  const seedDemo = opts.seedDemo ?? true
  const stored = started ? readWorldRows() : null
  /* A WORLD NOT YET STARTED MAY ALREADY HOLD A MAN'S PROFILE (A3, Fable's design A): the master's Archive, Restore or Delete
     of another squadron's man writes that squadron's stored profile row (leavewar/state/foreign.ts) whether or not anyone
     has opened its war. Its first open takes the seed's periods as ever, and keeps the windows and labels already stored
     — never the seed's empty ones over them. */
  const early = !stored && backend.keys().some(k => k.startsWith(PROFILE)) ? readWorldRows() : null
  const wars = stored ? stored.wars : seedDemo ? (demoRecords ? seedWars() : seedWars().map(w => ({ ...w, recs: {} }))) : []
  /* THE TAB ALWAYS OPENS ON THE WAR BEING WORKED (owner, 7 Sep 26, restated
     and reaffirmed 17 Sep 26) — since the stages went (D1177, 21 Oct 26), on the
     period holding the first open date from today, else on the one holding
     today. A remembered choice does NOT override it.

     This deliberately IGNORES the stored `current`. It used to win here, and
     that was a REGRESSION nobody made on purpose: before the storage seam
     (8 Sep 26) nothing was ever stored, so this stage pick ran on every load
     and the owner's rule held by accident. Once the Leave War persisted, the
     remembered war started winning from the second visit — so a squadron that
     had glanced at the DRAFT 2027 year would reopen there instead of on the
     year actually open for bidding. `current` is still RECORDED (below, at
     every switch) because it is the reader's last choice and the shared
     database may yet want it per user; it is simply not honoured at boot. */
  const currentId = landingOf(wars.map(w => w.period), memberToday())?.periodId ?? (wars[0] ? wars[0].period.id : '')

  const openings = stored ? stored.openings : seedDemo && demoRecords ? seedOpenings() : {}
  const ledger = stored ? stored.ledger : seedDemo && demoRecords ? seedLedger() : []
  const eventDefs = readStored('eventdefs', readEventDefs) ?? seedEventDefs()
  const oilPolicy = readStored('oilpolicy', readOilPolicy) ?? { ...DEFAULT_OIL_POLICY }
  const figureOrder = readStored('figorder', readFigureOrder) ?? [...DEFAULT_FIGURE_ORDER]
  const rosterOrder = readStored('rosterorder', readIdList) ?? []
  /* the personnel labels ride each man's profile row with his posting window (LeavePersonProfile) */
  const persLabels = stored ? stored.persLabels : early ? early.persLabels : {}
  const manningOrder = readStored('manningorder', readIdList) ?? []
  const manningHidden = readStored('manninghidden', readIdList) ?? []
  const figureHidden = readStored('fighidden', readIdList) ?? []
  /* Untrusted storage: keep only structurally sound entries. NOT pruned against
     the catalogue here (bug hunt, 4 Sep 26): at boot the catalogue is still the
     seed's three keys, so pruning now threw away every saved TF / NVG / custom
     group — and its picked colour — before Raptor's real column list had a
     chance to land. The list is pruned where the catalogue is real: at every
     read (`groupsInOrder`) and when the catalogue arrives (`setQualCatalog`,
     which also persists the pruned list). */
  const groupDefs = readStored('groupdefs', readGroupDefs) ?? [...DEFAULT_GROUPS]
  const groupPriority = readStored('grouppriority', readIdList) ?? []
  const groupPriorityCustom = readStored('grouppriocustom', x => (typeof x === 'boolean' ? x : null)) ?? false
  const groupColors = readStored('groupcolors', readColorMap) ?? {}
  // The squadron's own rule set — or none: the Manning block comes with no count rows of its own (D669).
  const storedRules = readStored('manningdefs', readManningRules)
  const requirements: Requirements = storedRules
    ? { default: { rules: storedRules }, overrides: {} }
    : seedRequirements()
  const eventRows = readStored('eventrows', x =>
    typeof x === 'number' && Number.isInteger(x) && x >= DEFAULT_EVENT_ROWS && x <= MAX_EVENT_ROWS ? x : null,
  ) ?? DEFAULT_EVENT_ROWS
  const showSans = readStored('showsans', x => (typeof x === 'boolean' ? x : null)) ?? false
  const reqNames = readStored('reqnames', readReqNames) ?? {}
  const postOuts = stored ? stored.postOuts : early ? early.postOuts : {}
  const balances = stored ? stored.balances : {}
  const gradeHist = stored ? stored.gradeHist : {}
  const grades = readStored('grades', readGrades)
  const balLock = readStored('ballock', x => (typeof x === 'boolean' ? x : null)) ?? false

  /* The role is neither read nor persisted since the Raptor merge: it is
     derived from the Raptor login on every session change (resetSession in
     ../../state/store.ts calls setRole), so a stored copy could only ever
     disagree with the session that is actually looking at the page. Boot
     leaves the default ('member'); the login that follows sets it. */
  /* PEOPLE are neither read nor persisted since the sync wires, for the same
     reason as the role: the roster is a PROJECTION of Raptor's own PEOPLE
     (state/raptorRoster.ts), installed by main.tsx via setPeople on every
     boot, so a stored copy could only ever disagree with the roster Raptor
     is actually flying. Boot leaves the seed — the vendored unit suite reads
     it pristine — and the projection that follows replaces it. What IS read
     back is what Leave War owns about a person (8 Sep 26): the posting-out
     windows, laid onto the projection by setPeople. (The admin's identity
     overrides it read beside them are gone — D460, D461.) */
  state = withCurrent({ ...state, wars, currentId, openings, ledger, oilPolicy, eventDefs, figureOrder, rosterOrder, persLabels, manningOrder, manningHidden, figureHidden, groupDefs, groupPriority, groupPriorityCustom, groupColors: colorsFor(groupDefs, groupColors), requirements, eventRows, showSans, reqNames, postOuts, balances, gradeHist, grades, balLock })
  /* every list's order on its records — the seed's, and a stored record not yet placed (command/ord.ts) */
  state = placeRecords(null, state)
  /* another squadron's war in this one's place opens with its landing day marked, as a period picked does (D1177), and D1266 moves the mark at
     midnight. Quietly: the grid itself decides whether its view moves (Matrix.tsx, `landedPeriod`) */
  if (opts.keepListeners && state.period.id) state = { ...state, focusDate: focusDateOf(state.period, memberToday()), focusOwn: true, focusQuiet: true }
  /* the committed world is this one: a command the test hook below runs diffs against it, not the last world */
  LW_BASELINE = state

  /* a fresh store starts its count at 0; a world loaded IN PLACE (keepListeners — sync.ts swapWarWorld, a squadron's war
     after a pick or a sign-in) moves it on instead: the page redraws when the count moves, and one started again at 0
     could, a few changes later, read the very number it read before the swap — the Approvals page then kept drawing the
     old squadron's war under the new one's number (the second half's re-walk N1, the fix read's A2) */
  version = opts.keepListeners ? version + 1 : 0
  if (!opts.keepListeners) listeners.clear()
  MERGED = null
  // [ARCH-STACK] step 4 — the Leave War suite's setup files the seed's
  // approved leave as Inputs here (test-only; production files it through
  // installDemoWorld). Never set in the app.
  INIT_HOOK?.()
  /* a store that had not started stores its world now, one row per record — the seed as the boot left it; main.tsx's
     demo world then replaces it with the dressed one (persistBootWorld), inside the same boot group */
  if (!started) writeWorldRows(!seedDemo)
  // Baseline undo/redo to the freshly loaded world. main.tsx re-baselines once
  // more after the demo world and the first sync pass are in (so those boot
  // writes fold into the baseline rather than becoming undo steps); this keeps
  // the stack sane for the standalone unit suite, which boots the store alone.
  lwHistInit()
}

/* THE AWARD INDEX, rebuilt from the ledger whenever the ledger changes
   ([OIL-AWARD-IS-A-GRANT], D402; Fable's plan read F1). Every ledger writer
   replaces the array, so its identity is the key; a reset of the merge cache
   (a world swap in tests) bumps the index version, which also forces a rebuild.
   A person whose OIL awards are the same objects in the same order keeps his
   previous inner map, so the merge re-merges only the people a write touched. */
let LAST_LEDGER: Ledger | null = null
let LAST_AWD_VER = -1
function syncAwardIndex(ledger: Ledger): void {
  if (ledger === LAST_LEDGER && awardVersion() === LAST_AWD_VER) return
  const prev = awardRows()
  const byPerson = new Map<string, LedgerEntry[]>()
  for (const e of ledger) {
    if (!isOilAward(e)) continue
    const list = byPerson.get(e.personId)
    if (list) list.push(e); else byPerson.set(e.personId, [e])
  }
  const next = new Map<string, ReadonlyMap<string, readonly LedgerEntry[]>>()
  for (const [pid, list] of byPerson) {
    const m = new Map<string, LedgerEntry[]>()
    for (const e of list) {
      const day = m.get(e.date)
      if (day) day.push(e); else m.set(e.date, [e])
    }
    /* the SAME days holding the same entries in the same order keep his previous map — compared day by day, so awards
       entered out of date order (3 Jan, 5 Jan, 3 Jan) still match (both final reads, Astra OA-004 / Fable F3) */
    const old = prev.get(pid)
    const same = !!old && old.size === m.size && [...m].every(([d, es]) => {
      const was = old.get(d)
      return !!was && was.length === es.length && es.every((e, i) => e === was[i])
    })
    next.set(pid, same ? old! : m)
  }
  setAwardRows(next as AwardRows)
  LAST_LEDGER = ledger
  LAST_AWD_VER = awardVersion()
}

/* ---- EACH SQUADRON'S PUBLIC HOLIDAYS ARE ITS OWN (his D2195, 18 Nov 26: "The holiday list shouldn't be shared.
   Individual sqns will own it" — the reshape plan §7, A4). Step 4 of batch 1 laid the other squadrons' public holidays at
   this squadron's place onto the war a person opened (D2160's shared list); D2195 narrowed that away, so that overlay is
   gone: the war a person opens reads only the holidays written into it — its own squadron's Holidays list (D638). A
   holiday one squadron adds never touches another squadron's days, OIL or bell. */

/** the wars another squadron keeps behind its own door, read as the boot reads them (readWar) — its periods (days,
 *  bands, events) and its event types — for the sync's reads of that squadron's own days off and holidays
 *  (leavewar/sync.ts nonWorkingFor, unitDayFacts). Records are not read: nothing outside a squadron's own war reads
 *  another's leave. */
export function readStoredPeriods(b: StorageBackend): { periods: Period[]; eventDefs: EventDef[] | null } {
  const periods: Period[] = []
  const parse = (k: string): unknown => { try { return JSON.parse(b.read(k) ?? 'null') } catch { return undefined } }
  for (const k of b.keys()) {
    if (!k.startsWith(WAR)) continue
    const w = readWar({ period: parse(k), recs: {} })
    if (w && w.period.id === k.slice(WAR.length)) periods.push(w.period)
  }
  const defs = parse('eventdefs')
  return { periods, eventDefs: defs == null ? null : readEventDefs(defs) }
}

/* the merged read, cached on the raw state ref, the absence index version and
   the award index version, so a view-only render pays nothing (design §4.2/§4.3) */
let MERGED: { raw: State; ver: number; awd: number; out: MergedState } | null = null
export function getState(): MergedState {
  syncAwardIndex(state.ledger)
  const ver = absenceVersion()
  const awd = awardVersion()
  if (MERGED && MERGED.raw === state && MERGED.ver === ver && MERGED.awd === awd) return MERGED.out
  const wars = state.wars.map(w => mergeWar(w))
  const cur = wars.find(w => w.period.id === state.currentId) ?? wars[0]
  /* no war at all (phase 5 — withCurrent): nothing on any person's any day */
  const out: MergedState = cur
    /* the top-level period is the current war's as read */
    ? { ...state, wars, period: cur.period, grid: cur.grid, states: cur.states, views: cur.views, spans: cur.spans }
    : { ...state, wars, grid: {}, states: {}, views: {}, spans: new Map() }
  MERGED = { raw: state, ver, awd, out }
  return out
}

/** The RAW state — the war's own records only. For writers, persistence, the
 *  command layer and tests of the stored shape; screens read getState(). */
export function rawState(): State {
  return state
}

/* A MAN'S POSTING AS SAVED — the war's own stored profile row, read as a reload reads it (readWorldRows), or null where
   none is saved. The posting pass is judged against it (fix read 13, item B — SEC13-1: perms.ts postingPassViolation,
   through the probe sync.ts installs), never against memory: a posting changed in place outside every command changes the
   committed world's object too, since the two share it, so only the stored row tells a real posting from a made-up one. */
export function savedPostOut(pid: string): Person | null {
  let x: unknown
  try { x = JSON.parse(backend.read(profileKey(pid)) ?? 'null') } catch { return null }
  if (!isPlainObject(x) || x.post === undefined) return null
  return readPostOuts({ [pid]: x.post })?.[pid] ?? null
}
/* a posting as a reload would read it — the one shape both sides of the comparisons below are put in; one a reload would
   not read at all is still a posting, never read as none */
const postNorm = (pid: string, p: unknown): string => {
  if (p == null) return 'null'
  const s = JSON.stringify(p)
  return JSON.stringify(readPostOuts({ [pid]: JSON.parse(s) })?.[pid] ?? { unreadable: s })
}
/** a stored profile row's posting window as the boot reader takes it (null: none) — another squadron's stored war read by
 *  the posting pass over every squadron (sync.ts storedPostings — the reshape plan §6.2 A5), the same reader as the war's own */
export function readStoredPost(pid: string, raw: unknown): Person | null {
  if (raw == null) return null
  return readPostOuts({ [pid]: raw })?.[pid] ?? null
}
/** are two posting records (or none) the same posting, as a reload would read them — the gate's probe for another
 *  squadron's stored posting (sync.ts foreignPostingSaved) */
export function samePosting(pid: string, a: unknown, b: unknown): boolean {
  return postNorm(pid, a) === postNorm(pid, b)
}
/** is `p` (a posting record, or null for none) the man's posting exactly as saved? */
export function postOutIsSaved(pid: string, p: unknown): boolean {
  return postNorm(pid, p) === postNorm(pid, savedPostOut(pid))
}
/* THE POSTINGS IN MEMORY PUT BACK TO THE SAVED ONES (fix read 13, item B — SEC13-1), as the roster is put back
   (people-settings-commit.ts revertUnsavedPeople) before the posting pass runs: every in-app posting write is saved by its
   own command, its row written as it lands, so only a posting changed in memory outside every command (a browser's
   console) differs — and the pass, run as the app itself in whoever's browser is signed in, must never carry it out.
   Called by sync.ts runPoOutcomes before it reads which postings are due, never inside another command (that command's
   own unsaved posting is its own). The committed world takes the same postings, so nothing of this reads as a change.
   Before the war has started (boot) nothing is put back. The men whose postings were put back. */
export function revertUnsavedPostOuts(): string[] {
  if (!LW_READY) return []
  /* each posting memory holds, against its saved row — one read a man, on every pass (a posting memory lost cannot be
     carried out, so the saved rows memory does not hold are not read) */
  const mem = state.postOuts
  const saved: Record<string, Person> = {}
  const out = Object.keys(mem).filter(pid => {
    const s = savedPostOut(pid)
    if (s) saved[pid] = s
    return postNorm(pid, mem[pid]) !== postNorm(pid, s)
  })
  if (!out.length) return out
  const asSaved = (from: Record<string, Person>): Record<string, Person> => {
    const o = { ...from }
    for (const pid of out) { if (saved[pid]) o[pid] = saved[pid]; else delete o[pid] }
    return o
  }
  const postOuts = asSaved(mem)
  state = { ...state, postOuts }
  /* the committed world's postings as saved too: the pass's change is worked out against it */
  LW_BASELINE = LW_BASELINE.postOuts === mem ? { ...LW_BASELINE, postOuts } : { ...LW_BASELINE, postOuts: asSaved(LW_BASELINE.postOuts) }
  /* (inside the pass's own command the command's own repaint follows) */
  if (!cmdIsInReducer()) notify()
  return out
}

/** A repaint after the absence index changed (sync.ts) — no persist, no
 *  envelope: nothing of the war's own changed (design §4.1). */
export function absencesChanged(): void {
  rawNotify()
}

export function getVersion(): number {
  return version
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

/* [CMDL-FINISH] §2.2 — the pure repaint primitive. The user/reconciler write
   paths repaint through persistNotify (which defers this into the command so the
   cross-side reconcile it wakes runs in phase 8 with the causal seq live); the
   view-only setters (setRole/setViewer/focusDay/setPeople/…) call the bare
   notify() alias below — a repaint with no durable write and no envelope. */
function rawNotify(): void {
  version += 1
  for (const fn of listeners) fn()
}
function notify(): void { rawNotify() }

/* THE DURABLE STEP'S EPILOGUE. Since [DB-READINESS] group A, phase 3 the war is
   saved FROM THE COMMAND STREAM — every command's changes to the war, mapped to
   the rows they land in (state/rows.ts) and written through the war's own door
   by the subscriber lwRegisterCommands installs, inside the command's own saved
   group — so nothing is written here any more: a change outside every command is
   not saved (the persistence funnel, raptor-port/CLAUDE.md). The boot's seed and
   demo world are the one exception, written whole (writeWorldRows). What is left
   here is the durable version and the legacy undo step. (It wrote every big
   record whole until then — `wars`, `openings`, `ledger`, `postouts`, … — the
   fold removes them; `current` and each ⚙ setting are still their own keys,
   written by the same subscriber.) */
function rawPersist(): void {
  LW_SIG++   // [CMDL-FINISH] C9 — the durable version advanced
  // A save IS an undo step: record the durable snapshot now that the backend
  // holds it (the UNDO / REDO block below). Skipped while a restore or a
  // sync-driven write holds the lock, and a no-op when nothing durable moved.
  recordHistory()
}

/* =====================================================================
   [ARCH-STACK] Step 2 phase 4 — the Leave War COMMAND LAYER (ADDITIVE, §5.3)
   ---------------------------------------------------------------------
   Every durable LW write funnels through persist(). A STANDALONE USER edit now
   runs its identical body (rawPersist) inside commit(), emitting the record-level
   change stream — per-populated-cell `lw.cell` / `lw.bid` records plus the coarse
   ledger / balances / oilpolicy / postouts / current / config records (§3.1).

   Everything else runs RAW, exactly as today, so no delicate path changes:
   - LOCKED writes — the four sync reconcilers and undo/redo (historyApply) — the
     lock is the sync loop-breaker, and undo is NOT routed through commit at Step 2
     (§0);
   - a write NESTED in another command (a causal Raptor->LW write) — deferred JOIN;
   - boot/seed persists (before LW_READY, set at the end of the boot lwHistInit).

   The immutable `state` ref IS the snapshot (capture is O(1)); a rollback simply
   reassigns it. LW's snapshot undo stack is left running. lwStore is deliberately
   NOT a guarded store: a causal Raptor->LW write (locked) legitimately changes it
   outside any LW command, and the whole-world guard would wrongly flag that.

   DEFERRED (a documented follow-up; they need the owner's live-scenario sign-off
   on the delicate Raptor<->LW sync loop, which a headless run can't perform):
   sync-reconcilers-as-projection (commitAs) and the causal input-delete->bid-
   delete JOIN into the originating Raptor command's transaction. Until then those
   writes stay raw — additive and behaviour-identical to today.
   ===================================================================== */
let LW_BASELINE: State = state   // the last-persisted state ref — the record source
let LW_READY = false             // enabled after boot (lwHistInit), so seed persists stay raw
let LW_REGISTERED = false
/* [CMDL-FINISH] C9 — a monotonic DURABLE-version counter, bumped only where the
   backend actually changes (rawPersist / restore). signature() returns it so the
   whole-world guard asks "changed?" cheaply, instead of serialising the world
   every commit. Registered guarded at the END of P3 (once routing is complete). */
let LW_SIG = 0
/* [CMDL-FINISH] F1 (§2.2/§2.3) — the causal-envelope router state.
   - LW_RESTORING: the legacy LW undo/redo (historyApply) persists OFF-STREAM —
     it is not a new edit, so it must emit no projection and wake no reconcile as
     a command (C4). Checked FIRST in persistNotify.
   - LW_PROJ_PENDING: coalesces a multi-cell reconcile to ONE lw.sync projection
     per turn (N1/C5) — armed on the first cell, every later cell takes the raw
     branch and does NOT advance LW_BASELINE, so the one projection still diffs
     every cell against the pre-reconcile baseline.
   - LW_SYNC_TURN: F4-1 — an IDLE reconcile (week-nav loadWeek→runOilPass) is
     wrapped in lwSyncTurn, which arms LW_PROJ_PENDING and holds it across the
     turn; this counter stops the defensive idle reset from clearing the flag the
     wrapper just armed. */
let LW_RESTORING = false
let LW_PROJ_PENDING = false
let LW_SYNC_TURN = 0
/* did a DURABLE LW write actually go through the router during the current idle
   turn? lwSyncTurn's trailing projection fires ONLY if so — a view-only setter
   (setRole/setViewer/focusDay) that wakes the reconcilers but changes no cell
   must not trigger a spurious durable persist. */
let LW_TURN_WROTE = false

/* decompose a durable State into its logical records (design §3.1): one record
   per POPULATED grid cell / bid (sparse), plus the coarse side records. */
function lwDecompose(s: State): Map<string, CmdRecordEntry> {
  const m = new Map<string, CmdRecordEntry>()
  for (const w of s.wars) {
    const warId = w.period.id
    /* the war's own period record — id/name/open dates/days (events/PH/
       blocked). Without this an opening or closing of dates, a war rename or
       a brand-new (cell-less) war produces an empty diff and is dropped (Fable-2). */
    m.set(`lw.war/${warId}`, { collection: 'lw.war', id: warId, value: w.period })
    /* [ARCH-STACK] step 4 — ONE record per populated address: the war's own
       list there (requests / credits / notices). Same lw.cell collection and
       warId:pid:date id as before, so undo's war/date snapping reads it
       unchanged; the value is now the list. */
    const recs = (w.recs || {}) as Recs
    for (const pid of Object.keys(recs)) {
      const row = recs[pid] || {}
      for (const date of Object.keys(row)) {
        if (!row[date]?.length) continue
        const id = `${warId}:${pid}:${date}`
        m.set(`lw.cell/${id}`, { collection: 'lw.cell', id, value: row[date] })
      }
    }
  }
  /* ONE RECORD PER LEDGER ENTRY ([OIL-AWARD-IS-A-GRANT], 29 Sep 26 — Fable F6, Astra F11). It was one record for the
     whole ledger, so once every OIL award lived here any other ledger write — the app's own person delete dropping
     another man's future award, the posting pass — shared a key with every earlier award and refused its Undo ("a
     later change … touches the same thing"). Per entry, an Undo conflicts only with a change to the same award. */
  for (const e of s.ledger) m.set(`lw.ledger/${e.id}`, { collection: 'lw.ledger', id: e.id, value: e })
  /* ONE RECORD PER OPENING BALANCE, PER POSTING WINDOW, PER LABEL ([DB-READINESS] group A, phase 3) — each is its own
     stored row (state/rows.ts; a man's window and label share his profile row), so an Undo of one man's opening,
     window or label conflicts only with a change to the same one. They were one record each for everyone. */
  for (const pid of Object.keys(s.openings)) {
    const row = s.openings[pid] as Record<string, number> | undefined
    for (const c of Object.keys(row || {})) m.set(`lw.opening/${pid}:${c}`, { collection: 'lw.opening', id: `${pid}:${c}`, value: row![c] })
  }
  /* M5a — one record per typed figure and per person's grade, each its own row (state/rows.ts) */
  for (const pid of Object.keys(s.balances)) {
    const row = s.balances[pid] || {}
    for (const k of Object.keys(row)) m.set(`lw.balance/${pid}:${k}`, { collection: 'lw.balance', id: `${pid}:${k}`, value: row[k as BalKind] })
  }
  for (const pid of Object.keys(s.gradeHist)) m.set(`lw.grade/${pid}`, { collection: 'lw.grade', id: pid, value: { hist: s.gradeHist[pid] } })
  for (const pid of Object.keys(s.postOuts)) m.set(`lw.postouts/${pid}`, { collection: 'lw.postouts', id: pid, value: s.postOuts[pid] })
  for (const pid of Object.keys(s.persLabels)) m.set(`lw.label/${pid}`, { collection: 'lw.label', id: pid, value: s.persLabels[pid] })
  m.set('lw.oilpolicy/all', { collection: 'lw.oilpolicy', id: 'all', value: s.oilPolicy })
  m.set('lw.current/all', { collection: 'lw.current', id: 'all', value: s.currentId })
  m.set('lw.config/all', {
    collection: 'lw.config', id: 'all', value: {
      eventDefs: s.eventDefs, figureOrder: s.figureOrder, rosterOrder: s.rosterOrder,
      manningOrder: s.manningOrder, manningHidden: s.manningHidden,
      figureHidden: s.figureHidden, groupDefs: s.groupDefs, groupPriority: s.groupPriority,
      groupPriorityCustom: s.groupPriorityCustom, groupColors: s.groupColors,
      requirements: s.requirements, eventRows: s.eventRows, showSans: s.showSans, reqNames: s.reqNames,
      /* the grades list only once an admin has edited it — absent, never an empty list (narrow read 6) */
      ...(s.grades ? { grades: s.grades } : {}), balLock: s.balLock,
    },
  })
  return m
}

/* the `lw.config` record as lwDecompose writes it — and as one from an older build reads: no names (before D1193), no
   grades list or lock (before M5a) */
type LwConfigRecord = Pick<State, 'eventDefs' | 'figureOrder' | 'rosterOrder' | 'manningOrder' | 'manningHidden' | 'figureHidden'
  | 'groupDefs' | 'groupPriority' | 'groupPriorityCustom' | 'groupColors' | 'requirements' | 'eventRows' | 'showSans'>
  & { reqNames?: ReqNames; grades?: GradeDef[]; balLock?: boolean }

/* [CMDL-FINISH] §3 — apply ONE decomposed LW record onto a MUTABLE state clone
   (write() clones first, so mutating in place here never touches the captured
   baseline). Cell/bid ids are `${warId}:${pid}:${date}`; warId may itself carry
   colons, so the two trailing segments (pid, date) are split from the RIGHT. */
function applyLwRecord(s: State, e: CmdRecordEntry): void {
  const coll = e.collection
  if (coll === 'lw.war') {
    const ix = s.wars.findIndex(w => w.period.id === e.id)
    if (e.op === 'delete') { if (ix >= 0) s.wars.splice(ix, 1) }
    else if (ix >= 0) s.wars[ix].period = e.value as Period
    else s.wars.push({ period: e.value as Period, recs: {} })
    return
  }
  if (coll === 'lw.cell') {
    const iDate = e.id.lastIndexOf(':'); const date = e.id.slice(iDate + 1)
    const rest = e.id.slice(0, iDate); const iPid = rest.lastIndexOf(':')
    const pid = rest.slice(iPid + 1); const warId = rest.slice(0, iPid)
    const war = s.wars.find(w => w.period.id === warId)
    if (!war) return
    war.recs = withList(war.recs, pid, date, e.op === 'delete' ? [] : (e.value as WarRec[]))
    return
  }
  switch (coll) {
    case 'lw.ledger': {
      /* one entry: replaced in place, appended when new, removed on a delete — the order of the rest kept */
      const cur = s.ledger
      const ix = cur.findIndex(x => x.id === e.id)
      if (e.op === 'delete') { if (ix >= 0) s.ledger = cur.filter(x => x.id !== e.id) }
      else if (ix >= 0) s.ledger = cur.map(x => (x.id === e.id ? e.value as LedgerEntry : x))
      else s.ledger = [...cur, e.value as LedgerEntry]
      return
    }
    case 'lw.opening': {
      /* one opening balance: `<pid>:<counter>`, the counter from the RIGHT */
      const i = e.id.lastIndexOf(':'), pid = e.id.slice(0, i), c = e.id.slice(i + 1)
      const openings = { ...s.openings }
      const row: Record<string, number> = { ...(openings[pid] || {}) } as Record<string, number>
      if (e.op === 'delete') delete row[c]; else row[c] = e.value as number
      if (Object.keys(row).length) openings[pid] = row; else delete openings[pid]
      ;s.openings = openings
      return
    }
    case 'lw.balance': {
      /* one typed figure: `<pid>:<kind>`, the kind from the RIGHT */
      const i = e.id.lastIndexOf(':'), pid = e.id.slice(0, i), k = e.id.slice(i + 1)
      const all = { ...s.balances }
      const row: Record<string, TypedBal> = { ...(all[pid] || {}) } as Record<string, TypedBal>
      if (e.op === 'delete') delete row[k]; else row[k] = e.value as TypedBal
      if (Object.keys(row).length) all[pid] = row; else delete all[pid]
      ;s.balances = all
      return
    }
    case 'lw.grade': {
      const all = { ...s.gradeHist }
      if (e.op === 'delete') delete all[e.id]; else all[e.id] = (e.value as { hist: GradeHists[string] }).hist
      ;s.gradeHist = all
      return
    }
    case 'lw.label': {
      const labels = { ...s.persLabels }
      if (e.op === 'delete') delete labels[e.id]; else labels[e.id] = e.value as string
      ;s.persLabels = labels
      return
    }
    case 'lw.oilpolicy': s.oilPolicy = e.value as OilPolicy; return
    /* [CMDL-FINISH] CMDLF-002 — DEFERRED to [GLOBAL-UNDO]. Restoring postOuts sets
       the record, but the people posting-WINDOWS on the roster are a projection:
       reprojectRoster carries each window from the CURRENT person (ex.from/to), not
       from postOuts, so a postouts-only restore is invisible to it. Rebuilding them
       correctly means re-laying the restored postOuts over the CLEAN Raptor
       projection (setPeople(projectPeople)) — which crosses the LW↔Raptor projection
       boundary sync.ts owns and, fired at this write() boundary, re-enters the
       reconcilers. That orchestration belongs to the undo consumer (with the
       clean-projection context), not to a bare record apply. Latent: no production
       path restores postOuts at this step. */
    case 'lw.postouts': {
      /* one man's window (per person since [DB-READINESS] group A, phase 3) */
      const po = { ...s.postOuts }
      if (e.op === 'delete') delete po[e.id]; else po[e.id] = e.value as Person
      ;s.postOuts = po
      return
    }
    case 'lw.current': s.currentId = e.value as string; return
    case 'lw.config': {
      const v = e.value as LwConfigRecord
      Object.assign(s, {
        eventDefs: v.eventDefs, figureOrder: v.figureOrder, rosterOrder: v.rosterOrder,
        manningOrder: v.manningOrder, manningHidden: v.manningHidden,
        figureHidden: v.figureHidden, groupDefs: v.groupDefs, groupPriority: v.groupPriority,
        groupPriorityCustom: v.groupPriorityCustom, groupColors: v.groupColors,
        requirements: v.requirements, eventRows: v.eventRows, showSans: v.showSans,
        /* a config record from before D1193 carries no names: both rows read their originals */
        reqNames: v.reqNames ?? {},
        /* M5a: a config record from before the grades list or the lock reads the starting five, unlocked */
        grades: v.grades ?? null, balLock: v.balLock === true,
      })
      return
    }
  }
}

/* exported for the [CMDL-FINISH] write()-seam unit tests (the two-store round-trip
   Q2); production wiring uses it only through this module. */
export const lwStore: CmdEnlistableStore = {
  key: 'leavewar',
  capture: () => LW_BASELINE,                                  // the immutable ref IS the snapshot
  /* a rollback keeps the ROLE AND VIEWER in force — they are the session's (setRole at sign-in and the admin's member view,
     D292; setViewer the "View as" mirror), never records, and neither moves the baseline: restoring them from the snapshot
     put an admin's controls under a member badge after a refused change ([LW-NIGHT1025-OLDER] (f), `rolerestore.test.ts`).
     The jump-to-a-day fields (focusDate / focusSeq …) are still put back with the rest: a period switched to moves them
     beside `currentId`, a record, so keeping them live could part the two — filed (the code read of 6 Nov 26, F5). */
  restore: (snap) => { const s = { ...(snap as State), role: state.role, viewer: state.viewer }; state = s; LW_BASELINE = s; LW_SIG++ },
  records: () => lwDecompose(LW_BASELINE),
  signature: () => String(LW_SIG),                             // [CMDL-FINISH] C9
  /* [CMDL-FINISH] §3 (F8/GU-007) — batch, delete-aware record write for the undo
     seam. Clone the current state (preserving the NON-record fields the decompose
     omits — people/role/viewer/focus), apply every entry, republish the derived
     top-level fields (withCurrent), advance the baseline, then persist + notify at
     the transaction boundary under the lock (a restore must push NO LW undo step).
     Called only from a reducer that already enlisted lwStore. */
  write(entries: CmdRecordEntry[]): void {
    // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the restored world must read exactly as a reload reads it: this clone drops keys set to undefined (as saving does), which structuredClone would keep
    const next = JSON.parse(JSON.stringify(state)) as State   // fields are all JSON-durable (rawPersist proves it)
    /* [CMDL-FINISH] Fable#8 — apply lw.war entries FIRST: a cell/bid record whose
       war does not exist yet is dropped by applyLwRecord, so a restore set that
       lists a war and its cells in any order would lose the cells. Wars first
       guarantees the war exists before its cells land. */
    const ordered = entries.slice().sort((a, b) => (a.collection === 'lw.war' ? 0 : 1) - (b.collection === 'lw.war' ? 0 : 1))
    for (const e of ordered) {
      /* [CMDL-FINISH] Fable#7 — clone-on-write: an entry's value comes from the
         record set / an undo snapshot; installing an object BY REFERENCE would let
         a later in-place live edit corrupt that snapshot. Cell/bid values are
         strings (primitives, no aliasing), so clone only object values. */
      const val = e.value
      // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the same as the world's clone above: the record lands as saving would store it, keys set to undefined dropped
      applyLwRecord(next, (val && typeof val === 'object') ? { ...e, value: JSON.parse(JSON.stringify(val)) } : e)
    }
    const was = state
    state = withCurrent(next)
    LW_BASELINE = state
    /* (told only once the step has gone through: a refused one drops what was deferred, and the save gate's asking is such a one) */
    const events = eventsSig(was.period, was.eventRows, was.eventDefs) !== eventsSig(state.period, state.eventRows, state.eventDefs)
    cmdDeferEffect(() => { if (events) eventEpoch++; locked(() => rawPersist()); notify() })
  },
}

/* [GLOBAL-UNDO] §13 phase 2 (Codex GU-P2-009) — the AUTHORITATIVE list of the
   collections lwStore owns. ONE exported source, used for BOTH the command-
   layer record registration below AND the undo-store registration (undo-wire.ts):
   an omitted collection would fail the restore reducer with "no restore target".
   `lw.current` is in the list (harmless — nav is never restored). */
export const LW_COLLS = ['lw.cell', 'lw.war', 'lw.ledger', 'lw.opening', 'lw.balance', 'lw.grade', 'lw.oilpolicy', 'lw.postouts', 'lw.label', 'lw.current', 'lw.config'] as const

function lwRegisterCommands(): void {
  if (LW_REGISTERED) return
  LW_REGISTERED = true
  cmdDefinePermission('lw.edit', cmdAnyone)   // permissive at Step 2 (the real role gates are unchanged)
  /* [ARCH-STACK] step 4 — the war gestures. The role gates live in the writers
     (canDecide / canEditRow), exactly as lw.edit's do. */
  for (const t of ['lw.decide', 'lw.placeApproved', 'lw.file', 'lw.reqmeta', 'lw.move', 'lw.ack', 'lw.approve', 'lw.decideApproved', 'lw.removeApproved', 'lw.moveApproved']) cmdDefinePermission(t, cmdAnyone)
  /* D352 narrowed by D1177: opening or closing dates is its own command so Undo can name it ("Undid: opening bidding
     1 Apr – 30 Apr"); its authority is perms.ts COMMAND_OPS (admin-only), as every war command's */
  cmdDefinePermission('lw.open', cmdAnyone)
  /* [OIL-AWARD-IS-A-GRANT] (Astra's round-2 read, R2-01): an OIL award, a ledger entry and a clear that takes an award
     are their OWN commands, so the command gate asks the right row of the permissions table (perms.ts COMMAND_OPS:
     the award's, the ledger's) rather than the bid's */
  for (const t of ['lw.award', 'lw.ledger', 'lw.clear']) cmdDefinePermission(t, cmdAnyone)
  /* the Holidays list's three writers (holidayAdd / holidayChange / holidayRemove below): their own types so Undo can
     say "a public holiday on 9 Aug"; admin only, by perms.ts COMMAND_OPS and by the writers themselves — and the
     Event sheet's Save and Delete (saveEvent / deleteEvent), for the same two reasons */
  for (const t of ['lw.holiday.add', 'lw.holiday.change', 'lw.holiday.remove', 'lw.holiday.import', 'lw.event.save', 'lw.event.remove']) cmdDefinePermission(t, cmdAnyone)
  /* the Manning block's two settings of the overhaul's batch 3, each its own command so the gate asks the Setting row
     (perms.ts COMMAND_OPS — the admin's): an Available row's Save — its name, who it counts and its amber and red points
     (D1190, D1191, D1202) — and a Required row's name (D1193) */
  for (const t of ['lw.availrow', 'lw.reqname']) cmdDefinePermission(t, cmdAnyone)
  /* M5a — a typed figure, a person's grade, the grades list and the lock: each its own command, so the gate asks its
     own row of the permissions table (perms.ts COMMAND_OPS) and Undo names it (undo/describe.ts) */
  for (const t of ['lw.balance', 'lw.grade', 'lw.grades', 'lw.balLock']) cmdDefinePermission(t, cmdAnyone)
  for (const c of LW_COLLS) cmdRegisterRecord({ key: `leavewar:${c}`, cls: 'record', collection: c, module: 'leavewar' })
  /* [DB-READINESS] group A, phase 3 — THE WAR'S ROWS, WRITTEN FROM THE COMMAND STREAM (state/rows.ts): every command's
     changes to the war, mapped to the rows they land in and written through the war's own door at phase 9 — inside the
     command's own saved group (the whiteboard's, in the app). A remote change applied silently is never echoed back. */
  cmdOnCommit(env => {
    if (env.emit === false) return
    const mine = env.changes.filter(c => c.collection.startsWith('lw.'))
    if (!mine.length) return
    for (const r of lwRows(mine, nowOf(LW_BASELINE))) {
      if (r.value === null) backend.remove(r.key)
      else backend.write(r.key, r.value)
    }
  })
  // [CMDL-FINISH] C9/P3-END — now that every LW write routes through the command
  // layer (the only post-boot raw path is LW_RESTORING, which runs at idle and is
  // never nested inside another command), lwStore is safe to guard. The guard
  // uses the cheap durable-version signature(), not a whole-state serialise.
  cmdRegisterGuardedStore(lwStore)
  // [CMDL-FINISH] §2.1(4)/CMDLF-002 — the LW HIST.lock is a DIFFERENT object than
  // the scheduler's 'HIST.lock'. A Raptor-driven LW reconcile enqueues an lw.sync
  // projection under LW's locked(); that lock unwinds before drainQueue runs the
  // projection's rawPersist→recordHistory, so without capturing THIS lock the
  // reconcile would record as a spurious LW undo step (and truncate redo). The
  // queued projection captures + re-installs it (commit.ts enqueue/drain).
  cmdRegisterEffectContext({
    key: 'lw.hist',
    capture: () => HIST.lock,
    install: (snap) => { const prev = HIST.lock; HIST.lock = snap as boolean; return () => { HIST.lock = prev } },
  })
}

/* [CMDL-FINISH] §2.3 (Rev 4 + F4-1) — the persist+notify ROUTER. Every durable LW
   write path (the ~48 former `persist(); notify()` sites) calls this. It replaces
   the old persist() (whose raw body is rawPersist) AND the following notify(), so
   a user edit's repaint DEFERS into the command (phase 8, causal seq live) and the
   cross-side reconciler it wakes chains to the edit instead of orphaning (C1). */
function persistNotify(): void {
  /* [DB-READINESS] group A, phase 3 — every list's order on its records, before the write is taken (placeRecords) */
  state = placeRecords(LW_BASELINE, state)
  const scope = { module: 'lw', warId: state.currentId } as CmdScope
  if (!LW_READY)    { rawPersist(); LW_BASELINE = state; rawNotify(); return }   // boot/seed
  if (LW_RESTORING) { rawPersist(); LW_BASELINE = state; rawNotify(); return }   // legacy undo — off-stream (C4)
  // defensive: at idle with no turn armed, nothing is pending (M3 + F4-1: the
  // !LW_SYNC_TURN guard keeps lwSyncTurn's armed flag from being cleared here).
  if (!cmdIsCommitting() && !LW_SYNC_TURN) LW_PROJ_PENDING = false
  if (HIST.lock || cmdIsCommitting()) {                                          // reconciler OR nested causal
    if (cmdIsCommitting() && cmdIsInReducer()) {                                 // nested causal child (Gap 2) — JOINs the parent
      /* [ARCH-STACK-4] §5.2 FB2-05 — the durable write defers to phase 8 (run on
         success, discarded if the parent command is refused after its reducer) */
      cmdCommitProjection({ type: 'lw.sync', scope, apply: (t) => { t.enlist(lwStore); cmdDeferEffect(() => locked(() => rawPersist())); LW_BASELINE = state } })
    } else if (!LW_PROJ_PENDING) {                                               // first cell of a turn — ONE projection
      LW_PROJ_PENDING = true
      const r = cmdCommitProjection({ type: 'lw.sync', scope, apply: (t) => { LW_PROJ_PENDING = false; t.enlist(lwStore); rawPersist(); LW_BASELINE = state } })
      if (isQueued(r)) r.done.then(x => { if (!isOk(x)) rawNotify() })           // a rejected drained projection → re-read the grid (Q1)
    } else {
      rawPersist()                                                               // COALESCED — raw only, do NOT advance LW_BASELINE (N1)
      if (LW_SYNC_TURN) LW_TURN_WROTE = true                                     // this idle turn actually wrote — arm the trailing projection
    }
    rawNotify()                                                                  // inline (the SYNCING loop-breaker needs it firing now)
    return
  }
  // a standalone USER edit -> the identical durable body inside a command that
  // emits the change stream; the repaint defers to phase 8 (causal seq live).
  const r = cmdCommit({
    type: 'lw.edit', scope,
    /* [ARCH-STACK-4] §21.1c (FB5-03) — the backend write defers with the repaint */
    apply: (txn) => {
      txn.enlist(lwStore); cmdDeferEffect(rawPersist)
      const before = LW_BASELINE
      LW_BASELINE = state
      tellHolidays(before)                       // [OIL-ASK-NOTIFY]: the Event row's writers, a band, an event type — this end
      /* …and a man's own bid changed by someone else outside a gesture — the one-day window's re-type of a pending bid (his
         D1460, 28 Oct 26). Only the war's own records change on this path, never an approved leave (an Input), so the
         leave before and after is the one read now. */
      if (TELL && before.wars !== state.wars) { const l = TELL.leave(); const tells = decisionTells('lw.edit', before, state, l, l, actorNow()); if (tells.length) TELL.decisions(tells) }
      cmdDeferEffect(rawNotify)
    },
  })
  if ('ok' in r && r.ok === false) rawNotify()   // a rejected edit reverted the model; re-read the grid + toast idiom
}

/* [CMDL-FINISH] F4-1/M3 — coalesce an IDLE multi-cell reconcile (week-nav
   loadWeek→runOilPass crediting K cells, a view-only setter that wakes the
   reconcilers) into ONE lw.sync projection. Arm LW_PROJ_PENDING so every cell
   inside `fn` takes the coalesced raw branch (each rawPersists but does not
   advance LW_BASELINE), then emit ONE trailing projection UNDER THE LOCK — else
   recordHistory would push an LW undo step for an idle reconcile. A no-op when
   already committing (the phase-8 lane coalesces on its own). */
export function lwSyncTurn<T>(fn: () => T): T {
  // Already committing (phase-8 lane coalesces on its own) or already inside an
  // outer turn (the outermost turn emits the ONE projection) — just run fn.
  if (cmdIsCommitting() || LW_SYNC_TURN > 0) return fn()
  LW_SYNC_TURN++
  LW_TURN_WROTE = false
  LW_PROJ_PENDING = true
  try {
    return fn()
  } finally {
    LW_SYNC_TURN--
    // ONE trailing projection for the whole turn — but ONLY if a durable LW write
    // happened (else a view-only setter that woke the reconcilers would persist
    // spuriously). Under the lock so recordHistory pushes no undo step for a
    // reconcile. Its before-image is the pre-turn baseline (the coalesced cells
    // never advanced it), so the one envelope diffs every cell.
    if (LW_TURN_WROTE) {
      locked(() => {
        cmdCommitProjection({
          type: 'lw.sync', scope: { module: 'lw', warId: state.currentId } as CmdScope,
          apply: (t) => { LW_PROJ_PENDING = false; t.enlist(lwStore); rawPersist(); LW_BASELINE = state },
        })
      })
    }
    LW_PROJ_PENDING = false
  }
}

/* =====================================================================
   UNDO / REDO (owner, 30 Aug 26 — "Add undo and redo on leave war")
   ---------------------------------------------------------------------
   A snapshot stack over the DURABLE state — precisely the fields persist()
   writes. The push lives inside persist(), because in this store a save and a
   user edit are the same event: every path that changes the war ends in
   persist()+notify(), and the pure-view notifiers (setRole / setViewer /
   focusDay / setPeople) call notify() WITHOUT persist, so they make no step.

   NOT in the snapshot, on purpose:
   - currentId / focus / role / viewer — navigation and who-is-looking, not
     edits; an undo must not switch wars or change the viewer. Switching wars
     instead RE-BASELINES the stack (selectWar), so undo is scoped to the war
     on screen — the same rule the scheduler follows per week.
   - people / qualCatalog — a live PROJECTION of Raptor's roster (sync.ts),
     owned by Raptor's Quals page; undo here must not fight it.

   Raptor-DRIVEN writes (the OIL pass's ingestDutyCredit / clearRaptorCell;
   since [ARCH-STACK] step 4 leave is never copied onto the war) run under `locked`, so
   a change Raptor pushed never becomes a Leave War undo step — undoing a cell
   Raptor still holds an input for would only be re-applied by the next
   reconcile pass, growing the stack forever. A restore (historyApply) is
   locked for the same reason AND so the sync reconcilers it wakes — which
   converge the Raptor side to the restored grid, retracting or re-minting
   inputs exactly as sync.ts's wiring note anticipates ("an Undo that removes
   an lw-tagged row") — do not themselves push a step.
   ===================================================================== */
const HIST: { stack: string[]; ix: number; lock: boolean; cap: number } =
  { stack: [], ix: -1, lock: false, cap: 60 }

/** Run `fn` with history recording suppressed, re-entrancy safe: a nested
 *  lock restores to the OUTER value, so an inner `finally` can never unlock a
 *  restore (or an outer sync pass) that is still in flight. */
function locked<T>(fn: () => T): T {
  const was = HIST.lock
  HIST.lock = true
  try {
    return fn()
  } finally {
    HIST.lock = was
  }
}

/** The durable state, serialised — the same field set persist() writes, minus
 *  `current` (which war is on screen is navigation, not an edit). */
function historySnap(): string {
  const s = state
  return JSON.stringify({
    wars: s.wars, openings: s.openings, ledger: s.ledger, oilPolicy: s.oilPolicy, eventDefs: s.eventDefs,
    figureOrder: s.figureOrder, rosterOrder: s.rosterOrder, persLabels: s.persLabels,
    manningOrder: s.manningOrder, manningHidden: s.manningHidden, figureHidden: s.figureHidden,
    groupDefs: s.groupDefs, groupPriority: s.groupPriority, groupPriorityCustom: s.groupPriorityCustom,
    requirements: s.requirements, eventRows: s.eventRows, showSans: s.showSans, reqNames: s.reqNames,
    balances: s.balances, gradeHist: s.gradeHist, grades: s.grades, balLock: s.balLock,
  })
}

/** Push a snapshot after a durable change: drop the redo tail, cap the stack,
 *  and treat an identical snapshot (nothing durable moved — a same-value write,
 *  or a bare war-switch whose only change was `current`) as a no-op. */
function recordHistory(): void {
  if (HIST.lock) return
  const snap = historySnap()
  if (HIST.stack[HIST.ix] === snap) return
  HIST.stack.splice(HIST.ix + 1)
  HIST.stack.push(snap)
  if (HIST.stack.length > HIST.cap) HIST.stack.shift()
  HIST.ix = HIST.stack.length - 1
}

/** Baseline the stack to the state on screen — called once at boot (main.tsx,
 *  after the demo world and the first sync pass are installed) and again
 *  whenever a different war comes on screen (selectWar). */
export function lwHistInit(): void {
  HIST.stack = [historySnap()]
  HIST.ix = 0
  HIST.lock = false
  /* [ARCH-STACK] phase 4: enable command routing now that the boot sequence
     (demo world + first sync pass) has finished its raw seed persists, and
     baseline the record source to the state on screen. Also called on selectWar
     (re-baseline), which harmlessly re-syncs the baseline to the switched war. */
  lwRegisterCommands()
  LW_BASELINE = state
  LW_READY = true
}

export function lwCanUndo(): boolean {
  return HIST.ix > 0
}
export function lwCanRedo(): boolean {
  return HIST.ix < HIST.stack.length - 1
}

/** Bumped on every restore (undo OR redo). The matrix watches it to drop any
 *  transient gesture state a restore would otherwise strand — an in-progress
 *  MOVE, an open selection, a landing preview — the way the schedule's undo
 *  calls armDrop/prunePreviews. Without it, undoing mid-move left the grid in
 *  move mode with a selection whose cells the undo had just cleared, so the
 *  next drag was read as a move-landing and no sheet opened (bug test, 30 Aug
 *  26). A plain notify is too broad to key off — a sync pass mid-move would
 *  cancel it — so this fires for a restore and nothing else. */
let historyEpoch = 0
export function lwHistEpoch(): number {
  return historyEpoch
}
/* [GLOBAL-UNDO] §13 phase 2 (Fable N5) — bump the epoch from the GLOBAL restore
   path too. The legacy historyApply bumps it inside itself so the matrix drops an
   in-flight drag/select; a globalUndo/globalRedo restores LW through the write()
   seam, which does NOT run historyApply, so the undo consumer bumps it explicitly
   (in the restore epilogue) to get the same "drop the gesture" signal. */
export function bumpLwHistEpoch(): void { historyEpoch++ }

/* HIS UNDO OR REDO CHANGED THE EVENTS (his word of 2 Jan 27, "A": the open event window then closes by itself). The events are what an event window stands on:
   of the period on screen, each day's words with their kinds and letters, the merged bars and the number of Event rows; and the presets. What a step CHANGES is
   compared, never whether the war's record was written: a leave bid's step writes that record too. Asked of a step before it lands (`stepChangesEvents`: the question
   "Discard what you typed?", ui/guard.ts) and told once it has (`eventsEpoch`, moved by `lwStore.write`), by the one reading, so the two cannot part.
   AND A HOLIDAY HE CHANGED IN THE CALENDAR WINDOW (his D4991): told by `writeHolidays` alone, never by every write of the events, or "Edit presets" would close its own window. */
const eventsSig = (p: Period | undefined, rows: number, defs: EventDef[]): string => JSON.stringify([
  rows, defs, (p?.bands ?? []).map(b => [b.line, b.from, b.to, b.text, b.kind ?? null, b.short ?? null]),
  (p?.days ?? []).map(d => d.events.flatMap((text, l) => (text ? [[d.date, l, text, d.eventKinds?.[l] ?? null, d.eventShorts?.[l] ?? null]] : []))),
])
let eventEpoch = 0
export function eventsEpoch(): number { return eventEpoch }
/** would these changes, a step's own in the direction taken, change the events an open event window stands on? */
export function stepChangesEvents(changes: readonly { collection: string; id: unknown; op?: string; after?: unknown }[]): boolean {
  let p: Period | undefined = state.period, rows = state.eventRows, defs = state.eventDefs
  for (const c of changes) {
    if (c.collection === 'lw.war' && c.id === state.currentId) p = c.op === 'delete' ? undefined : c.after as Period
    if (c.collection === 'lw.config' && c.after) { const v = c.after as LwConfigRecord; rows = v.eventRows; defs = v.eventDefs }
  }
  return eventsSig(p, rows, defs) !== eventsSig(state.period, state.eventRows, state.eventDefs)
}

/** Restore snapshot `i`. Locked across the whole apply so neither the restore
 *  itself nor the sync reconcilers `notify()` wakes push a new step; the
 *  `notify()` inside the lock is what lets sync converge the Raptor side to the
 *  restored grid. */
function historyApply(i: number): void {
  if (i < 0 || i >= HIST.stack.length) return
  const snap = JSON.parse(HIST.stack[i]) as Pick<State,
    'wars' | 'openings' | 'ledger' | 'oilPolicy' | 'eventDefs' | 'figureOrder' | 'rosterOrder'
    | 'persLabels' | 'manningOrder' | 'manningHidden' | 'figureHidden' | 'groupDefs'
    | 'groupPriority' | 'groupPriorityCustom' | 'requirements' | 'eventRows' | 'showSans' | 'reqNames'
    | 'balances' | 'gradeHist' | 'grades' | 'balLock'>
  HIST.ix = i
  historyEpoch++   // signal the matrix to drop any in-flight gesture (see above)
  locked(() => {
    // withCurrent republishes period/grid/states from the restored wars and
    // the CURRENT currentId — the war on screen does not change, only its data.
    state = withCurrent({ ...state, ...snap })
    // [CMDL-FINISH] C4 — a legacy LW undo/redo is NOT a new edit: persist it
    // OFF-STREAM (rawPersist, no projection, wakes no reconcile as a command).
    // The reconcilers still converge the Raptor side via the rawNotify inside.
    const was = LW_RESTORING; LW_RESTORING = true
    try { persistNotify() } finally { LW_RESTORING = was }
  })
}

/** Step back / forward one edit. No-ops (not errors) at the ends, so the
 *  buttons may call them freely and read lwCanUndo / lwCanRedo for disabled. */
export function lwUndo(): void {
  if (lwCanUndo()) historyApply(HIST.ix - 1)
}
export function lwRedo(): void {
  if (lwCanRedo()) historyApply(HIST.ix + 1)
}

/**
 * Set while a multi-day write is in flight, so `updateCurrent` builds the
 * state and skips the save and the notify. The caller releases it and does
 * both once.
 *
 * A module-level flag rather than a batching API, because there is exactly
 * one batching caller and JavaScript here is single-threaded: nothing can
 * interleave between setting it and clearing it. `setCellRange` clears it in
 * a `finally`, so a throw mid-range cannot leave the store permanently
 * silent — which is the one failure this shape could otherwise have.
 */
let quiet = false

/** Replace the war on screen, republish the derived fields, save and
 *  notify. Every write to a cell, a decision or the open dates goes through here,
 *  so none of them can update a war without the interface following. */
function updateCurrent(fn: (war: LeaveWar) => LeaveWar): void {
  updateWar(state.currentId, fn)
}

/** As updateCurrent, but for a NAMED war — the Raptor ingest/clear pair
 *  writes into whichever war holds the input's date, which need not be the
 *  one on screen. Same save-and-notify epilogue, same `quiet` batching. */
function updateWar(id: string, fn: (war: LeaveWar) => LeaveWar): void {
  const wars = state.wars.map((w: LeaveWar) => (w.period.id === id ? fn(w) : w))
  state = withCurrent({ ...state, wars })
  if (quiet) return
  persistNotify()
}

/* (setPerson — the war's own seat / band / SXO writer behind its "Edit person"
   sheet — is GONE: D460, D461, 30 Sep 26. A man's seat, band and SXO change only
   on Quals; the war shows what the projection says.) */

/** D4433. Compare the saved posting even when showing SANS hides its end date.
 *  A matching posting may still be due to run. */
export function postingSame(id: string, kind: 'in' | 'out', date: string, outcome?: PostOutcome): boolean {
  if (kind === 'out') {
    const rec = state.postOuts[id]
    return !!date && !!rec && rec.to === addDays(date, -1) && outcomeOf(rec) === outcome
  }
  const shown = state.people.find(p => p.id === id)
  return !!shown && dated(shown).from === date
}
/** Has this very posting out RUN? (Saved with its date come, it runs inside the save.) */
export const postingRan = (id: string, date: string, outcome: PostOutcome): boolean =>
  postingSame(id, 'out', date, outcome) && state.postOuts[id]!.poDone === date
/** The choice saved on his posting out while that posting has NOT RUN — its date to come, or come and held or refused — else
 *  null. A posting stored with none (practice data, D4439) is no choice. */
export function postingWaiting(id: string): PostOutcome | null {
  const rec = state.postOuts[id]
  if (!rec || rec.gone || rec.to === null || rec.poDone === addDays(rec.to, 1)) return null
  const o = outcomeOf(rec)
  return o && o !== 'none' ? o : null
}

/**
 * Post a person OUT from a date, or clear it (owner, 18 Aug 26 — "PO… they are
 * not counted in the manpower… grey with diagonal stripe through the boxes").
 *
 * `fromDate` is the first day they are GONE, so their last day in the squadron
 * is the day before — `to = fromDate − 1`. Everything from `fromDate` on then
 * reads as posted out: `inSquadron` is false there, which the grey `.gone`
 * hatch and the `PO` chip already key off, and which every manning count
 * (`countsFor` → `availabilityOf`) already treats as zero. `null` clears the
 * post-out (the undo). ADMIN-gated, checked here — the role switch is an
 * affordance, so the store is the only place it can mean anything.
 *
 * ANY date is legal, not just a day of the loaded war (owner, 19 Aug 26 —
 * "prior to this date to infinity… now till the future infinity… and also
 * custom dates"): a past date strikes the person's whole history from there,
 * a date beyond the war's end simply has nothing on screen to grey yet. Only
 * a malformed string is refused — same line as every guard rail: refuse
 * malformed data, never a decision.
 *
 * `archive` is the sheet's "Archive on PO date" switch (default ON): when the
 * date arrives, sync.ts's auto-archive pass moves the Raptor body into the
 * Quals archive. Stored explicitly true/false so a `to` that was NOT set
 * through this path (the demo overlay) stays untouched by that pass; clearing
 * the post-out clears the flag with it.
 *
 * Session-only like the rest of this store, and safe against the live
 * re-projection: `reprojectRoster` refreshes each person's identity from
 * Raptor's projection but preserves posting-out (`from`/`to`/`poArchive`)
 * explicitly, so this window survives every Raptor notify.
 */
export function setPostOut(id: string, fromDate: string | null, archive: boolean | PostOutcome = true): boolean {
  if (state.role !== 'admin') return false
  if (fromDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) return false
  const person = state.people.find(p => p.id === id)
  if (!person) return false
  /* a DELETED man's posting is final ([POST-OUT-OUTCOMES], D287 — Fable F3): no door changes it or takes it back */
  if (person.gone) return false
  if (postingLocked(id)) return false               // archived on Admin → Users — Restore there ([ONE-DOOR])
  /* WHICH posting it is (D229, D294): the four chips' outcome; the old switch reads the old way — on = overseas
     (archived), off = none. `poArchive` is kept in step for the readers that still name it. */
  const outcome: PostOutcome = typeof archive === 'string' ? archive : (archive ? 'overseas' : 'none')
  if (!POST_OUTCOMES.includes(outcome)) return false
  const to = fromDate ? addDays(fromDate, -1) : null
  /* A window that closes before it opens is not a decision, it is a typo, and
     it would hide the person on EVERY date at once (`inSquadron` answers false
     both sides). Refused here rather than clamped: silently moving the other
     end would be the app deciding a posting date for the admin. */
  if (to !== null && person.from !== null && to < person.from) return false
  /* `poDone` — the outcome has run for this date — survives only while the date AND the outcome are unchanged: a
     changed posting runs again on its own date (the plan's Round 2, Fable 5) */
  /* …judged from the SAVED posting, never the man as the grid shows him: with "+ SANS" on a ran SANS posting is drawn with
     no end date (windowFor), so a re-save of the same posting read as a change, ran again and told every admin twice (the
     [PO-CHANGE-RETRACT] fix's own read, 3, 5 Nov 26) */
  const rec = state.postOuts[id]
  const same = !!fromDate && postingSame(id, 'out', fromDate, outcome)
  const people = state.people.map(p =>
    (p.id === id ? {
      ...p, to,
      poArchive: fromDate ? outcome === 'overseas' : undefined,
      poOutcome: fromDate ? outcome : undefined,
      poDone: same ? rec!.poDone : undefined,
    } : p))
  state = withCurrent({ ...state, people, postOuts: windowRecord(people, id) })
  persistNotify()
  return true
}

/* does this person have an account? — the posting's one line says "account suspended" / "with his account" only then
   ([POST-OUT-OUTCOMES]). The war never reads Raptor's accounts itself: the sync (the one seam) installs the answer. */
let ACCOUNT_LOOKUP: ((id: string) => boolean) | null = null
export function setAccountLookup(fn: ((id: string) => boolean) | null): void { ACCOUNT_LOOKUP = fn }
export const hasAccount = (id: string): boolean => !!(ACCOUNT_LOOKUP && ACCOUNT_LOOKUP(id))
/* would this posting's outcome be held back on its date — the last admin who can sign in is never deleted, nor his
   account suspended, by a posting (the plan's Round 2, Fable 3: the sheet says so, not only a one-time message). The
   sentence, or null; installed by the sync, like the account lookup above. */
let BLOCK_LOOKUP: ((id: string, outcome: PostOutcome) => string | null) | null = null
export function setPostingBlockLookup(fn: ((id: string, outcome: PostOutcome) => string | null) | null): void { BLOCK_LOOKUP = fn }
export const postingBlocked = (id: string, outcome: PostOutcome): string | null => (BLOCK_LOOKUP ? BLOCK_LOOKUP(id, outcome) : null)
/* …and would it go, and leave a squadron nobody but a master admin can plan — on which day (his D4720)? The sentence, or null;
   it takes the date in the box, and holds nothing back: "Post out" never reads it (ui/usePostingChoice.ts postingDim). The
   sheets draw it on the same amber line, which the one above has first. Installed by the sync in the same way. */
let PLAN_LOOKUP: ((id: string, outcome: PostOutcome, poDate: string) => string | null) | null = null
export function setPostingPlanLookup(fn: ((id: string, outcome: PostOutcome, poDate: string) => string | null) | null): void { PLAN_LOOKUP = fn }
export const postingEndsPlan = (id: string, outcome: PostOutcome, poDate: string): string | null => (PLAN_LOOKUP ? PLAN_LOOKUP(id, outcome, poDate) : null)
/* a man archived on Admin → Users: his posting dates are READ-ONLY on the war — Restore there is the one way back
   ([ONE-DOOR], round 1 Fable F1; the walk's design, Fable 4.2 / 4.3, 27 Sep 26: the Post out sheet alone was locked, and
   the Post in sheet could still move or clear his post-in under the stint Archive had closed). Both writers ask it, so
   no door can go round it. The sentence, or null; installed by the sync, like the lookups above. */
let LOCK_LOOKUP: ((id: string) => string | null) | null = null
export function setPostingLockLookup(fn: ((id: string) => string | null) | null): void { LOCK_LOOKUP = fn }
export const postingLocked = (id: string): string | null => (LOCK_LOOKUP ? LOCK_LOOKUP(id) : null)

/** THE POSTING WINDOW A STORED RECORD LAYS ON ITS PERSON — the ONE body `setPeople` and the sync's re-projection both
 *  use ([POST-OUT-OUTCOMES]; Astra's plan read A4: two overlays laying it differently would defeat the SANS rule).
 *  D283: a SANS posting with "Show SANS" ON lays NO window — from the date he is a SANS man, in the SANS group and
 *  tracked there; with it OFF the window is laid — his old place, posted out, untracked. The deleted man's `gone`
 *  rides the record. */
export function windowFor(w: Person | undefined, showSans: boolean): Partial<Person> {
  if (!w) return {}
  /* …only once the posting has RUN (`poDone` is its date): before it, a SANS posting to come shows as any posting does —
     hatched from its date, its Post out sheet the door to change or undo it (Fable's scenario 3, 27 Sep 26: with Show
     SANS on, a SANS posting to come left no trace on the grid and no door) */
  const sansShown = outcomeOf(w) === 'sans' && showSans && w.to !== null && w.poDone === addDays(w.to, 1)
  return {
    from: w.from, to: sansShown ? null : w.to, poArchive: w.poArchive, poOutcome: w.poOutcome, poDone: w.poDone,
    /* D320: his closed earlier stints ride with the current one, whatever Show SANS says (D283 acts on the current) */
    past: w.past && w.past.length ? w.past : undefined,
    ...(w.gone ? { gone: true } : {}),
  }
}

/** A posting's outcome has RUN for its date (sync.ts runPoOutcomes) — recorded once, so the pass never repeats it and
 *  never undoes a later hand change (the plan's Round 1). Quiet: inside the pass's own command. */
export function markPostingDone(id: string, poDate: string): void {
  /* the RECORD is updated in place — never rebuilt from the person: a SANS posting shown with Show SANS on lays no
     window on him (windowFor), so rebuilding it from the person threw the posting away (found 27 Sep 26 — the posting
     could then never be taken back) */
  const rec = state.postOuts[id]
  if (!rec) return
  const people = state.people.map(p => (p.id === id ? { ...p, poDone: poDate } : p))
  state = withCurrent({ ...state, people, postOuts: { ...state.postOuts, [id]: { ...rec, poDone: poDate } } })
  persistNotify()
}

/* THE WAR'S PICTURE OF A MAN IT DOES NOT SHOW RIGHT NOW (a SANS man with Show SANS off; an archived man with no row) —
   the projection's `identity` with HIS OWN stored posting record laid on, as `setPeople` lays it. The projection knows
   nothing of his dates (`from: null`), so without this an archive, a restore or a delete rebuilt his record from it and
   his post-in date was lost — his months before it then read as "here" (the walk's design, Fable 4.4, 27 Sep 26: every
   new person has a post-in date since D308). */
function withStored(identity: Person): Person {
  const w = state.postOuts[identity.id]
  return w ? { ...identity, ...windowFor(w, false) } : identity
}
/* …and a man the war DOES show: his DATES are still his stored record's, never the displayed row's — Show SANS lays no
   window on a man whose SANS posting has run (D283), a display choice that must not decide what an Archive or a delete
   stores (the final code read, Fable F1, 27 Sep 26: the same Archive stored two dates as the switch stood) */
function dated(p: Person): Person {
  const w = state.postOuts[p.id]
  return w ? { ...p, ...windowFor(w, false) } : p
}

/** A DELETED man's war half ([POST-OUT-OUTCOMES], D287, D297, D299): his records dated on or after `iso` go from every
 *  war (requests, credits, notices — "his future leave, bids" and "his Leave War row after he left"); his posting
 *  window closes the day before (kept if it already closes earlier); he is marked `gone` — kept as a posted-out man is,
 *  so the months he was here keep his leave and OIL. Runs ONLY inside the delete's command (sync.ts
 *  deletePersonOnWar enlists this store); the command's gate has decided, so no role check here. */
export function forgetPersonFrom(id: string, iso: string, frozen: Person | null = null): void {
  const wars = state.wars.map(w => {
    const pr = w.recs?.[id]
    if (!pr) return w
    const kept: Recs[string] = {}
    let n = 0
    for (const d of Object.keys(pr)) { if (d < iso) kept[d] = pr[d]; else n++ }
    if (!n) return w
    return { ...w, recs: { ...w.recs, [id]: kept } }
  })
  const had = state.people.some(p => p.id === id)
  /* a man the war did not show (a SANS man with Show SANS off) with a past to keep: his row comes back as the war drew
     him (`frozen` — the seam passes it only when he has a record from the months he was here: a war record, or an
     input, which the war cannot see), closed the day before and `gone`, so those months keep his leave and OIL whatever
     Show SANS says after (D299; Astra 3, Fable 3) */
  const hadPast = !had && !!frozen
  /* D320: his earlier stints are cut at the cutoff too (one opening on or after it goes), and a current stint that would
     open after it is DROPPED — the last past stint becomes current again, never a stint closing before it opens
     (round 1, Fable F4 / Astra 3) */
  /* …and a man who never arrived (his only stint still to come, no earlier one) has no months to keep: his row and his
     record go — never a stint closing before it opens (the walk's design, Fable 4.5, 27 Sep 26) */
  const cut = (p: Person): Person | null => personCut(p, iso)
  const back = hadPast ? cut(withStored(frozen as Person)) : null
  const people = had
    ? state.people.flatMap(p => (p.id === id ? (cut(dated(p)) ?? []) : [p]))
    : back ? [...state.people, back] : state.people
  const kept = people.some(p => p.id === id)
  const { [id]: _dropped, ...rest } = state.postOuts
  /* …but the date he was to arrive is kept (Astra's read of D2328, 22 Nov 26, finding 2): with his record gone the ALL
     AVAIL crowd found no post-in date for him and counted him on every day before his delete — days he was never ours
     (D2328, D308). The kept record is no row on the war and nothing to run: his post-in date, no end, `gone`. */
  const arrival = !kept && (had || hadPast)
    ? arrivalKept(had ? dated(state.people.find(p => p.id === id)!) : withStored(frozen as Person))
    : null
  const postOuts = kept ? windowRecord(people, id) : arrival ? { ...rest, [id]: arrival } : had || hadPast ? rest : state.postOuts
  /* HIS OIL AWARDS FROM THE CUTOFF GO TOO — what the delete took when they were war records ([OIL-AWARD-IS-A-GRANT],
     the award plan §2.6a); his past awards stay (D299), corrections and other pools are untouched, as before. An
     archive takes nothing (D323). */
  const ledger = state.ledger.some(e => e.personId === id && isOilAward(e) && e.date >= iso)
    ? state.ledger.filter(e => !(e.personId === id && isOilAward(e) && e.date >= iso))
    : state.ledger
  state = withCurrent({ ...state, wars, people, postOuts, ledger })
  persistNotify()
}

/** THE DELETE'S CUT OF ONE MAN, PURE (A3 — the master's Delete of another squadron's man writes that squadron's stored
 *  war through the same body, leavewar/state/foreign.ts): his stints from `iso` cut, the current one closed the day
 *  before and `gone`; null for a man who never arrived (no months to keep). `forgetPersonFrom` above is its caller for
 *  the war loaded. */
export function personCut(p: Person, iso: string): Person | null {
  const last = addDays(iso, -1)
  const past = (p.past || []).filter(s => s.from === null || s.from < iso).map(s => ({ from: s.from, to: s.to < last ? s.to : last }))
  if (p.from !== null && p.from > last) {
    if (!past.length) return null
    const prev = past.pop()!
    return { ...p, from: prev.from, to: prev.to, past: past.length ? past : undefined, gone: true }
  }
  return { ...p, to: p.to !== null && p.to < last ? p.to : last, past: past.length ? past : undefined, gone: true }
}

/** WHAT A DELETE KEEPS OF A MAN WHO NEVER ARRIVED (`personCut` above gave null): the date he was to be posted in, so the
 *  days before it stay days he was not ours (Astra's read of D2328, finding 2) — no end, no earlier stint, no posting
 *  outcome to run, `gone`; null where he has no post-in date to keep. One body for the war loaded (`forgetPersonFrom`)
 *  and another squadron's stored war (sync.ts deleteOnForeign). */
export function arrivalKept(p: Person): Person | null {
  if (p.from === null) return null
  const { past: _p, poOutcome: _o, poDone: _d, poArchive: _a, ...rest } = stripHome(p)
  return { ...rest, to: null, gone: true }
}

/**
 * Post a person IN from a date, or clear it (owner, 20 Sep 26 — "we need a
 * post in button just like post out. Because those dates are official dates").
 *
 * `date` is the first day they ARE here, stored straight onto `from`; the
 * post-out sheet's date is the first day they are GONE, so the two read the
 * same way round on screen ("PI from", "PO from") while landing on opposite
 * ends of the window. `null` clears it, which is the undo.
 *
 * Before this existed `from` was ALWAYS null — the Raptor projection has no
 * joining date to give — so every person read as having always been here.
 * That is why answer C's "a pre-joining day may be bid on" had nothing to
 * stand on: there were no pre-joining days.
 *
 * The date is OFFICIAL and nothing more: it decides manning (`inSquadron`,
 * `availabilityOf`) and the grey hatch, and it deliberately does NOT decide
 * what may be filed. A man can be on leave before he posts in and after he
 * posts out (the owner, same ruling), so records outside the window are
 * allowed, shown and charged — the row stretches to reach them (`rowInWindow`)
 * without the official dates moving an inch.
 *
 * Same guard rails as the post-out: admin-gated in the store because the role
 * switch is only an affordance, any real date accepted, only malformed strings
 * refused, and the window preserved across every Raptor re-projection.
 */
export function setPostIn(id: string, date: string | null): boolean {
  if (state.role !== 'admin') return false
  if (date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  /* judged and written from the SAVED posting (`dated`), never the man as the grid shows him: with "+ SANS" on a ran SANS
     posting is drawn with no end date (windowFor), and a post-in written from that row wiped the posting from the record —
     Admin → Users' "posted out" gone, its SANS tick and bell line never to be taken back (the [PO-CHANGE-RETRACT] fix
     round's narrow read, 2, 5 Nov 26; the same as setPostOut's `same`) */
  const shown = state.people.find(p => p.id === id)
  if (!shown) return false
  const person = dated(shown)
  if (person.gone) return false                   // a deleted man's posting is final (Fable F3)
  if (postingLocked(id)) return false             // archived on Admin → Users — Restore there ([ONE-DOOR])
  if (date !== null && person.to !== null && date > person.to) return false
  /* D320: back from a posting — his post-in may move, but never onto or before the day his last stint closed, and it is
     never cleared (that would lay "here from always" over the stint he left — past stints are read-only on the war) */
  const lastPast = person.past && person.past.length ? person.past[person.past.length - 1] : null
  if (lastPast && (date === null || date <= lastPast.to)) return false
  /* the day after his earlier stint closed JOINS the two — one stint, no boundary, no "posted out" corner on a day he
     never left (the final code read, Fable F3; the same join Restore makes, `openStint`, Fable F5) */
  const joins = !!lastPast && date === addDays(lastPast.to, 1)
  const rest = joins ? person.past!.slice(0, -1) : person.past
  const next: Person = joins ? { ...person, from: lastPast!.from, past: rest && rest.length ? rest : undefined } : { ...person, from: date }
  /* the record from the saved posting; the roster's row drawn from it as setPeople draws every row */
  const people = state.people.map(p => (p.id === id ? { ...next, ...windowFor(next, state.showSans) } : p))
  state = withCurrent({ ...state, people, postOuts: windowRecord(state.people.map(p => (p.id === id ? next : p)), id) })
  persistNotify()
  return true
}

/** WHY A POSTING DATE WOULD BE REFUSED — the sentence every posting door shows (the absence-record re-test, AB5,
 *  26 Sep 26). `setPostOut` / `setPostIn` refuse a window that closes before it opens, and every sheet swallowed that
 *  refusal: the bid sheet's confirm closed as though it had worked, the posting sheets' date box snapped back, the
 *  drag-selection's sheet reported done — and nothing was said (Fable F5, reproduced on screen). The doctrine: a
 *  refused value is put back AND the person is told. The same tests as the two writers, so the words and the refusal
 *  cannot disagree; null when the date would be taken. Dates in the sheets' own voice (they print 2026-06-15). */
export function postingProblem(id: string, kind: 'in' | 'out' | 'restore', date: string, identity?: Person): string | null {
  /* the writers' own reading — the saved posting, never the "+ SANS" display (setPostIn above) */
  const shown = state.people.find(p => p.id === id)
  const person = shown ? dated(shown) : identity
  if (!person) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Pick a whole date first.'
  if (kind !== 'restore') { const locked = postingLocked(id); if (locked) return locked }
  /* the day-first date voice ("15 Jun 26" — ui/dates.ts shortDate's wording), never the stored 2026-06-15 (the
     absence-record re-test's re-walk: this sentence first printed the machine date; `[LW-ISO-DATES]` is the rest) */
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const said = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]} ${iso.slice(2, 4)}`
  /* D320 (round 1, Fable F2 / Astra 1): a man back from a posting — his EARLIER stint's dates are read-only here */
  const lastPast = person.past && person.past.length ? person.past[person.past.length - 1] : null
  if (lastPast && person.from !== null && ((kind === 'out' && addDays(date, -1) < person.from) || (kind === 'in' && date <= lastPast.to)))
    return `${person.callsign} was posted out on ${said(addDays(lastPast.to, 1))} and came back on ${said(person.from)} — an earlier stint's dates can't be moved here.`
  if (kind === 'out' && person.from !== null && addDays(date, -1) < person.from)
    return `Posted in on ${said(person.from)} — the post-out has to be after that day.`
  if (kind === 'in' && person.to !== null && date > person.to)
    return `Posted out from ${said(addDays(person.to, 1))} — the post-in has to be before that day.`
  /* Restore's post-in date (D308, D320): after the day his stint closed (the day after reopens it — Fable F5) */
  if (kind === 'restore') return restoreDateProblem(person, date)
  return null
}
/** Restore's post-in date judged on a man's own saved person, PURE (A3 — the same sentence for the war loaded and for
 *  another squadron's stored war): a whole date, after the day his stint closed (the day after reopens it). */
export function restoreDateProblem(person: Person, date: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Pick a whole date first.'
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const said = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]} ${iso.slice(2, 4)}`
  const lastPast = person.past && person.past.length ? person.past[person.past.length - 1] : null
  const closed = person.to !== null ? person.to : lastPast ? lastPast.to : null
  if (closed !== null && date <= closed) return `Posted out from ${said(addDays(closed, 1))} — the post-in has to be on or after that day.`
  return null
}

/** RESTORE'S WAR HALF ([ONE-DOOR], owner D308 and D320, 27 Sep 26): he is back from `date`. His current stint, if a
 *  posting closed it, goes into `past` and a new one opens `{ from: date, to: null }` with no posting on it; a post-in
 *  on the day after it closed REOPENS that stint instead (no boundary — round 1, Fable F5); an open current stint (never
 *  posted out) simply starts on `date`. Refused on or before the day his stint closed (`postingProblem(…, 'restore')`
 *  says why). `identity` — the war's picture of a man it does not show right now (archived with no window, a SANS man
 *  with Show SANS off), laid on as the delete's `frozen` is. Runs inside Restore's command (leavewar/sync.ts). */
export function openStint(id: string, date: string, identity?: Person, archivedOn?: string): boolean {
  if (state.role !== 'admin') return false
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const person = state.people.find(p => p.id === id) || (identity && withStored(identity))
  if (!person || person.gone) return false
  if (postingProblem(id, 'restore', date, person)) return false
  const next = stintOpened(person, date, archivedOn)
  if (!next) return false
  const had = state.people.some(p => p.id === id)
  const people = had ? state.people.map(p => (p.id === id ? next : p)) : [...state.people, next]
  state = withCurrent({ ...state, people, postOuts: windowRecord(people, id) })
  persistNotify()
  return true
}

/** RESTORE'S NEXT PERSON, PURE (A3 — `openStint` above for the war loaded, leavewar/state/foreign.ts's caller for
 *  another squadron's stored war): his new stint from `date`, or null where Restore refuses (a deleted man, a date on or
 *  before the day his stint closed — `restoreDateProblem` says why). No role check: the command's gate decides. */
export function stintOpened(person: Person, date: string, archivedOn?: string): Person | null {
  person = stintOnArchive(person, archivedOn)
  if (person.gone || restoreDateProblem(person, date)) return null
  const clear = { poArchive: undefined, poOutcome: undefined, poDone: undefined }
  if (person.to !== null) {
    return date === addDays(person.to, 1)
      ? { ...person, to: null, ...clear }
      : { ...person, past: [...(person.past || []), { from: person.from, to: person.to }], from: date, to: null, ...clear }
  }
  return { ...person, from: date, ...clear }
}

/** ARCHIVE'S WAR HALF ([ONE-DOOR], owner D323, 27 Sep 26 — "posted out from today", his past kept): the current stint
 *  closes the day before `today`, as a posting that has RUN (outcome overseas, `poDone` its own posting date — Fable F9)
 *  so the posting pass never repeats it; a stint a posting already closed keeps its date; a posting still to come is
 *  replaced (its outcome returned, for the message — Fable F13); a stint not yet begun is DROPPED — the last past stint
 *  becomes current again, or, with none, no stint is closed (he was never here) — never a stint closing before it opens
 *  (round 1, Fable F4 / Astra 3). `identity` as in `openStint`. Runs inside Archive's command (leavewar/sync.ts); the
 *  command's gate has decided who may, so no role check here (as `forgetPersonFrom`). */
export function closeStintOnArchive(id: string, today: string, identity?: Person): { replaced: PostOutcome | null } {
  const shown = state.people.find(p => p.id === id)
  const person = shown ? dated(shown) : (identity && withStored(identity))
  if (!person || person.gone) return { replaced: null }
  const { next, replaced } = stintClosed(person, today)
  const had = state.people.some(p => p.id === id)
  const people = had ? state.people.map(p => (p.id === id ? next : p)) : [...state.people, next]
  state = withCurrent({ ...state, people, postOuts: windowRecord(people, id) })
  persistNotify()
  return { replaced }
}
/** ARCHIVE'S NEXT PERSON, PURE (A3 — `closeStintOnArchive` above for the war loaded, leavewar/state/foreign.ts's caller
 *  for another squadron's stored war): the rules above, on one man's saved person. */
export function stintClosed(person: Person, today: string): { next: Person; replaced: PostOutcome | null } {
  const yesterday = addDays(today, -1)
  /* a posting that has not RUN yet (its date to come — or come, with nothing repainted since midnight, or held) is
     replaced; one that has run keeps its date (the final code read, Fable F5: the date alone called a due-today posting run) */
  const pending = person.to !== null && person.poDone !== addDays(person.to, 1) ? outcomeOf(person) ?? null : null
  let next: Person = person
  if (person.to === null || person.to > yesterday) {
    if (person.from !== null && person.from > yesterday) {
      const past = [...(person.past || [])]
      const prev = past.pop()
      next = prev ? { ...person, from: prev.from, to: prev.to, past: past.length ? past : undefined } : { ...person, to: null }
    } else next = { ...person, to: yesterday }
  }
  next = next.to !== null
    ? { ...next, poArchive: true, poOutcome: 'overseas', poDone: addDays(next.to, 1) }
    : { ...next, poArchive: undefined, poOutcome: undefined, poDone: undefined }
  return { next, replaced: pending && pending !== 'none' ? pending : null }
}
/** HIS STINT AS HIS ARCHIVE LEFT IT, FOR A RESTORE (Astra's read of D2338, finding 3 — 23 Nov 26): the archive closes a
 *  stint only where the war keeps a window for him — it shows his row, or he has a past on it (leavewar/sync.ts
 *  archivePerson, pastOnWar). A hand-ticked SANS man with "+ SANS" off and nothing filed has neither, so his stint stayed
 *  open: while archived he is read by the archive's date (sync.ts availableFor, round 4b's F1), but Restore dropped that
 *  date and `stintOpened` replaced his start with the post-in date — the crowd of every day he was here lost him again
 *  (D327). Saving a closed stint at the archive would put him back on the war as a row it never showed (setPeople's
 *  frozen-copy rule), so the close is made here instead, at the Restore, from the archive's own date (`archivedOn`, D329)
 *  by the archive's own rules (`stintClosed`): an arrived man's stint ends the day before it and the post-in opens or
 *  reopens beside it; a man who never arrived keeps none; a stint already closed is left as it is. PURE. */
export function stintOnArchive(person: Person, archivedOn?: string): Person {
  if (!archivedOn || !/^\d{4}-\d{2}-\d{2}$/.test(archivedOn) || person.to !== null || person.gone) return person
  return stintClosed(person, archivedOn).next
}
/** whether a man's saved person is a posting window worth a record (`windowRecord` below — the same test) */
export const keepsWindow = (p: Person): boolean => p.from !== null || p.to !== null || !!(p.past && p.past.length)

/* The persisted squadron window (State.postOuts): the person as they stand
   now, kept while EITHER end is set — or he has a closed earlier stint (D320) —
   and dropped once all are clear. One body so the ends cannot disagree about
   when the record goes. */
/* A SQUADRON STINT IS NEVER A POSTING (the multi-squadron reshape, A1 — plan §6.2): the projection lays his stints in this
   war's squadron on his row (`home`, raptorRoster.ts), fresh on every projection; a posting record saved from that row
   never carries them, so no move ever reaches a saved posting, the posting tag or Admin → Users */
export function stripHome(p: Person): Person {
  if (!('home' in p)) return p
  const { home: _drop, ...rest } = p
  return rest
}
function windowRecord(people: Person[], id: string): Record<string, Person> {
  const next = { ...state.postOuts }
  const p = people.find(x => x.id === id)!
  if (keepsWindow(p)) next[id] = stripHome(p)
  else delete next[id]
  return next
}

/**
 * Install the roster. The one production caller is main.tsx's boot, which
 * hands in the projection of Raptor's PEOPLE (state/raptorRoster.ts, plus
 * the demo overlay in state/demoworld.ts).
 *
 * Deliberately NOT persisted, mirroring setRole: the projection is derived
 * from Raptor's roster on every boot, so a stored copy could only ever
 * disagree with it. Raptor's Quals page owns identity — the war has no writer
 * of its own for a seat, a band or SXO (D460, D461).
 */
export function setPeople(people: Person[]): void {
  /* Lay Leave War's own record over the projection (State.postOuts, persisted
     since 8 Sep 26): a stored posting-out window goes back onto its person, and a person
     with a window whom the projection no longer has (archived when the date
     arrived) is put back from the frozen copy — reprojectRoster's keep rule,
     which used to hold only within a session. Empty records make this the
     plain install it always was. */
  const po = state.postOuts
  const next: Person[] = people.map(p => {
    const w = po[p.id]
    return w ? { ...p, ...windowFor(w, state.showSans) } : { ...p }
  })
  const ids = new Set(next.map(p => p.id))
  /* (a frozen record put back below is a saved posting: it carries no squadron stints — stripHome) */
  /* `.to`, not merely a record (22 Sep 26). The comment above says what this is
     for and says the other half out loud: a body archived WITHOUT a posting-out
     window leaves at once, because that ✕ meant "should never have been here".
     [ONE-DOOR] (D323, 27 Sep 26 — "Ok what u recommend"): the Quals ✕ is gone; Archive
     on Admin → Users is "posted out from today" — it closes his stint (closeStintOnArchive),
     so an archived man keeps his row and his months here keep their record. What
     still leaves at once is a man archived with no stint closed (his post-in was still
     to come — he was never here).
     The test was membership of `postOuts`, which `windowRecord` fills from
     EITHER end — so a man with only a JOINING date who was then archived came
     back anyway. It lasted a session before, because the boot reader discarded
     a record with no leaving date; now that the reader keeps one (a joining date
     is an official date too), it would have lasted for good. */
  for (const id of Object.keys(po)) if (!ids.has(id) && po[id].to) next.push(stripHome(po[id]))
  /* AND A WINDOW THAT ARRIVES WITH THE PROJECTION IS RECORDED (the walk's F1 and
     F2, 22 Sep 26 — two reported defects, one cause).
     This body laid the stored record ON but never took one OFF, and the one
     writer that puts a window straight onto a person is the demo overlay
     (state/demoworld.ts, first boot only). So the single window the app writes
     for itself was the single window it never saved: next reload the man was
     back in the squadron, and every reader of who is available answered
     differently with nobody having touched anything.
     On an ISSUED day that is money. The men behind an ALL / ALL AVAIL puck are
     frozen at publication (D44), so the working copy gained a man the issued
     copy did not have — the day reopened as "1 pending" and cleared its four
     signatures for an amendment nobody made, and the count beside the puck read
     one higher than the Leave War would ever pay.
     It is caught HERE, not in the overlay, because this is the one body that
     owns the record: catching it at the seam makes "a window on a person with no
     record behind it" a state the store cannot be left in, rather than a rule
     the next writer has to remember. `setPostOut` already records its own, so
     this never fires for it; an admin who CLEARS a window leaves no window to
     catch, so a cleared one is never resurrected. */
  const caught: Record<string, Person> = {}
  /* (A1: the row's squadron stints are never part of what is caught — stripHome) */
  for (const p of next) if (!po[p.id] && (p.from != null || p.to != null || (p.past && p.past.length))) caught[p.id] = stripHome(p)
  const got = Object.keys(caught).length > 0
  state = withCurrent({ ...state, people: next, ...(got ? { postOuts: { ...po, ...caught } } : {}) })
  /* A CAPTURE IS A PROJECTION, NEVER AN EDIT (the independent code read, F6).
     At boot the command router is not on yet — `LW_READY` is set by
     `lwHistInit`, which main.tsx calls AFTER the demo world installs — so this
     is a raw seed persist and nothing more, which is what it should be. If it
     ever fires AFTER boot, a bare `persistNotify` at idle would route as
     `lw.edit`: a change-stream envelope and an UNDO STEP for a change nobody
     made, labelled as a Leave War edit. `lwSyncTurn` files it as the
     reconciliation it is.
     Nothing reaches it today — `projectPeople` emits no window, `setPerson`
     cannot carry one, and the global undo DEFERS `lw.postouts` — so this is a
     belt. It stops being one the day `[GLOBAL-UNDO]` phase 5 lifts that
     deferral: an undo of a posting-out would then restore the RECORD without
     re-laying the person, and the next roster change would re-capture the
     window the admin had just undone, silently and persisted.
     `lwSyncTurn` ALONE IS NOT ENOUGH, and the test is what showed it: the
     router's gate is `HIST.lock || cmdIsCommitting()`, not the turn flag, so a
     bare `lwSyncTurn(persistNotify)` at idle still fell straight through to
     `lw.edit` and the turn's trailing projection never armed. `locked` is what
     puts it on the reconciler's branch — the same pairing `sync.ts` uses for
     `runOilPass`. */
  if (got) { if (LW_READY) lwSyncTurn(() => locked(persistNotify)); else persistNotify() } else notify()
}

/**
 * The roster in display order (owner, 18 Aug 26). ALWAYS grouped: every group
 * in `GROUP_ORDER`, and WITHIN each group the members ordered by the admin's
 * hand-order (or the categorised default). Grouping the output — rather than
 * returning a flat hand-order — means the groups are always contiguous, so the
 * matrix draws exactly one heading per group; a cross-group drag reorders a
 * person within their own group (they cannot leave the category their CAT puts
 * them in) instead of stranding a row under a duplicated heading.
 */
export function displayRoster(saved: string[] = state.rosterOrder): Person[] {
  /* `saved` defaults to the stored hand order; rosterFollowsDefault asks with an empty one — the default display */
  const order = saved.length ? saved : liveAutoOrder()
  const pos = new Map(order.map((id, i) => [id, i]))
  const out: Person[] = []
  /* The groups the ADMIN configured, in their display order, and the priority
     order that decides who claims a person fitting several (owner, 28 Aug 26;
     following the page by default since 3 Sep 26). With the default list this is
     byte-identical to the old GROUP_ORDER walk — `groupOf` is that same walk. */
  const defs = groupsInOrder()
  const priority = groupPriorityIds()
  const home = new Map(state.people.map(p => [p.id, assignGroup(p, defs, priority)]))
  /* Within a block: every pilot above every WSO, ALWAYS (owner, 3 Sep 26 —
     "arrange all pilots at the top always and wso at the bottom of the same
     section"), and inside each seat the hand-order (or the ranked default). A
     drag that would carry a WSO up among the pilots lands them at the top of the
     WSOs instead — the seat split is not something a drag can undo. A body
     missing from the saved order (just arrived) sinks to the end of its seat
     rather than jumping to the top. */
  const within = (a: Person, b: Person) =>
    seatRank(a) - seatRank(b) || (pos.get(a.id) ?? Infinity) - (pos.get(b.id) ?? Infinity)
  for (const d of defs) {
    const members = state.people.filter(p => home.get(p.id) === d.id)
    members.sort(within)
    out.push(...members)
  }
  /* Anyone no configured group claims still gets a row — under "Everyone else",
     always last. Without this an admin whose list is all qualifications would
     drop people off the grid entirely. */
  const rest = state.people.filter(p => !defs.some(d => home.get(p.id) === d.id))
  rest.sort(within)
  out.push(...rest)
  return out
}

/** The configured group list, pruned to the live qual catalogue and in the
 *  admin's display order. One body, so every reader agrees.
 *
 *  While `showSans` is on, the SANS group is APPENDED at the foot (owner, 3 Sep
 *  26 — SANS as their own category at the bottom). It is auto-injected here, never
 *  stored, so it can never be dragged, removed or persisted like the rest — it
 *  appears and leaves with the Show SANS switch alone. */
export function groupsInOrder(): GroupDef[] {
  const defs = pruneGroups(state.groupDefs.length ? state.groupDefs : DEFAULT_GROUPS, state.qualCatalog)
  const ids = orderedGroupIds(defs, state.groupDefs.map(d => d.id))
  const ordered = ids.map(id => defs.find(d => d.id === id)!).filter(Boolean)
  return state.showSans ? [...ordered, SANS_GROUP] : ordered
}

/**
 * The tie-break order — who claims a person matching several groups.
 *
 * By DEFAULT it FOLLOWS the display order (owner, 3 Sep 26 — "the priority order
 * should also change by default in accordance with the category order"): the group
 * higher on the page wins. Only once the admin sets a CUSTOM order
 * (`groupPriorityCustom`) does the stored `groupPriority` take over, healed against
 * the groups that exist.
 *
 * SANS is forced to the FRONT whenever shown, independent of custom/auto: it sits
 * LAST on the page but must still CLAIM its own people, or a SANS body would be
 * drawn under its CAT instead of the SANS group at the foot.
 */
export function groupPriorityIds(): string[] {
  const groups = groupsInOrder()
  const base = state.groupPriorityCustom
    ? orderedGroupIds(groups, state.groupPriority)
    : groups.map(d => d.id)
  if (!state.showSans) return base
  return [SANS_GROUP_ID, ...base.filter(id => id !== SANS_GROUP_ID)]
}

/** Whether the admin has set a custom who-wins order (the settings sheet shows a
 *  "Match the page order" reset only then). */
export function isGroupPriorityCustom(): boolean {
  return state.groupPriorityCustom
}

/** Which group a person is drawn under, for callers that need the answer
 *  without walking the whole roster (the group editor's counts, the matrix). */
export function groupIdOf(p: Person): string {
  return assignGroup(p, groupsInOrder(), groupPriorityIds())
}

/** Every group an admin can pick from — the seven built-ins plus one per
 *  qualification the squadron currently has. Grows on its own. */
export function offerableGroupList(): GroupDef[] {
  return offerableGroups(state.qualCatalog)
}

/** Replace the group list (add / remove / reorder). ADMIN-gated, like every
 *  other arrangement writer. Pruned on the way in so a stale qualification
 *  cannot be stored back. */
export function setGroupDefs(defs: GroupDef[]): void {
  if (state.role !== 'admin') return
  // SANS is auto-managed by the Show SANS switch — never let it into the stored
  // list, whatever a caller passes.
  const cleaned = defs.filter(d => d.id !== SANS_GROUP_ID)
  const groupDefs = pruneGroups(cleaned, state.qualCatalog)
  state = withCurrent({ ...state, groupDefs, groupColors: colorsFor(groupDefs, state.groupColors) })
  persistNotify()
}

/** A picked colour lives and dies with its group: keep only the entries whose
 *  group is still in the list, so a removed-then-re-added group starts fresh
 *  (its fallback colour) rather than resurrecting a pick nobody can see. */
function colorsFor(defs: readonly GroupDef[], colors: Record<string, string>): Record<string, string> {
  const keep: Record<string, string> = {}
  for (const d of defs) if (colors[d.id]) keep[d.id] = colors[d.id]
  return keep
}

/** Pick a qualification group's colour (owner, 3 Sep 26 — "allow me to pick the
 *  colour i want"). ADMIN-gated; only a group currently shown, only a `q:` group
 *  (the built-ins wear their CAT colours), only a `#rrggbb` value. */
export function setGroupColor(id: string, hex: string): void {
  if (state.role !== 'admin') return
  if (!id.startsWith('q:') || !/^#[0-9a-f]{6}$/i.test(hex)) return
  if (!groupsInOrder().some(d => d.id === id)) return
  if (state.groupColors[id] === hex) return
  state = withCurrent({ ...state, groupColors: { ...state.groupColors, [id]: hex } })
  persistNotify()
}

/**
 * Add a group to the roster, landing it just ABOVE the first category in the
 * DISPLAY order.
 *
 * Since who-wins now FOLLOWS the display order by default (owner, 3 Sep 26 —
 * "higher on the page wins"), placing a new qualification group above the
 * categories is what makes it actually CLAIM its people: a qual group below the
 * exhaustive built-ins would never draw anyone (they are all claimed first). Add
 * order is preserved — it lands above the cats but after any qual groups already
 * there — so adding SC Day then SC Night keeps SC Day higher.
 *
 * In CUSTOM who-wins mode the same "above the cats" insert is mirrored into the
 * stored priority, so a new group claims its people there too. The SANS group is
 * not addable here — it is the Show SANS switch.
 */
export function addGroup(d: GroupDef): void {
  if (state.role !== 'admin') return
  if (d.id === SANS_GROUP_ID) return
  const current = groupsInOrder().filter(x => x.id !== SANS_GROUP_ID)
  if (current.some(x => x.id === d.id)) return    // already shown
  /* MANAGEMENT STANDS FIRST (owner D1149, D1200, D1502): the group of the Quals column the war knows by its KEY (never
     its heading) lands at the very top of the page — and of a custom who-wins order — not merely above the categories.
     He may drag it elsewhere afterwards, as any group. */
  const first = d.kind === 'qual' && d.k === MGMT_KEY
  const catAt = current.findIndex(x => x.kind === 'cat')
  const insertAt = first ? 0 : catAt < 0 ? current.length : catAt
  const merged = pruneGroups([...current.slice(0, insertAt), d, ...current.slice(insertAt)], state.qualCatalog)
  if (!merged.some(x => x.id === d.id)) return    // a qual key the catalogue lost
  let priority = state.groupPriority
  if (state.groupPriorityCustom) {
    const byId = new Map(merged.map(x => [x.id, x]))
    const pr = groupPriorityIds().filter(id => id !== d.id && id !== SANS_GROUP_ID)
    const pAt = first ? 0 : pr.findIndex(id => byId.get(id)?.kind === 'cat')
    priority = pAt < 0 ? [...pr, d.id] : [...pr.slice(0, pAt), d.id, ...pr.slice(pAt)]
  }
  state = withCurrent({ ...state, groupDefs: merged, groupPriority: priority })
  persistNotify()
}

/** Move one group before another in the DISPLAY order (the grid drag, in
 *  rearrange mode). Mirrors `moveRosterRow` / `moveManningRowTo`, guard included.
 *  ADMIN-gated. The auto-placed SANS group at the foot is never movable; dropping
 *  a group "before SANS" means to the end of the real groups. Because who-wins
 *  follows the page by default, this drag also reorders who-wins unless the admin
 *  has set a custom order. */
export function moveGroupTo(id: string, beforeId: string | null): void {
  if (state.role !== 'admin') return
  if (beforeId === id) return
  if (id === SANS_GROUP_ID) return
  const defs = groupsInOrder().filter(d => d.id !== SANS_GROUP_ID)
  const from = defs.findIndex(d => d.id === id)
  if (from < 0) return
  const [moved] = defs.splice(from, 1)
  const target = beforeId === SANS_GROUP_ID ? null : beforeId
  const at = target ? defs.findIndex(d => d.id === target) : defs.length
  defs.splice(at < 0 ? defs.length : at, 0, moved!)
  setGroupDefs(defs)
}

/** Move one group in the PRIORITY order — the separate who-wins list in ⚙. Doing
 *  so switches who-wins to CUSTOM (owner, 3 Sep 26 — the override), so it stops
 *  following the page order. Seeds from the effective order so the first drag
 *  starts from what the admin currently sees; SANS is never part of it (it is
 *  auto-forced first). ADMIN-gated. */
export function moveGroupPriorityTo(id: string, beforeId: string | null): void {
  if (state.role !== 'admin') return
  if (beforeId === id) return
  if (id === SANS_GROUP_ID) return
  const ids = groupPriorityIds().filter(x => x !== SANS_GROUP_ID)
  const from = ids.indexOf(id)
  if (from < 0) return
  ids.splice(from, 1)
  const target = beforeId === SANS_GROUP_ID ? null : beforeId
  const at = target ? ids.indexOf(target) : ids.length
  ids.splice(at < 0 ? ids.length : at, 0, id)
  state = withCurrent({ ...state, groupPriority: ids, groupPriorityCustom: true })
  persistNotify()
}

/** Drop a custom who-wins order and go back to following the page order (owner,
 *  3 Sep 26 — the "Match the page order" reset in ⚙). ADMIN-gated; a no-op when
 *  already following the page. */
export function clearGroupPriority(): void {
  if (state.role !== 'admin') return
  if (!state.groupPriorityCustom && state.groupPriority.length === 0) return
  state = withCurrent({ ...state, groupPriority: [], groupPriorityCustom: false })
  persistNotify()
}

/** Put the roster grouping back to the seven built-ins, following the page order.
 *  ADMIN-gated. */
export function resetGroups(): void {
  if (state.role !== 'admin') return
  state = withCurrent({ ...state, groupDefs: [...DEFAULT_GROUPS], groupPriority: [], groupPriorityCustom: false, groupColors: {} })
  persistNotify()
}

/** A ground-crew body's label: the admin's override if set, else the projected
 *  default (Raptor's `flight`). */
export function personLabel(p: Person): string {
  return state.persLabels[p.id] ?? p.label ?? ''
}

/**
 * Write the roster's row order. ADMIN-gated, the `figureOrder` rule: a member
 * does not rearrange the roster (the drag handles do not render for them). An empty array clears back to the categorised default.
 */
export function setRosterOrder(order: string[]): void {
  if (state.role !== 'admin') return
  state = withCurrent({ ...state, rosterOrder: order })
  persistNotify()
}

/** The categorised default order against the ADMIN's live grouping — each group
 *  in page order, ranked within. Same shape as the engine's `autoOrder`, but
 *  bucketed by `groupIdOf` rather than the fixed seven, so a person the page
 *  order re-homes (an SXO IP under a lifted IP block) ranks among their new
 *  block instead of carrying their old block's position (owner, 3 Sep 26). */
function liveAutoOrder(): string[] {
  return autoOrder(state.people, groupIdOf, groupsInOrder().map(d => d.id))
}

/** Re-group everyone into the categorised order. Was the Auto-sort button's
 *  action; the button went with the on-grid rearrange bar (owner, 6 Sep 26 —
 *  "Auto sort will be removed"), so nothing in the UI calls this now — kept for
 *  the tests. The UI's "back to the default order" is `resetRosterOrder` below. */
export function autoSortRoster(): void {
  setRosterOrder(liveAutoOrder())
}

/** ⚙ Settings → Reset order (owner, D160, 24 Sep 26 — "9 yes"): put a hand-arranged roster back in the default order.
 *  It CLEARS the saved order rather than saving today's default as a hand order (autoSortRoster's way), so the roster
 *  goes on FOLLOWING the default: a man who joins later, or whose CAT changes, lands in his ranked place, where under a
 *  saved order he would sink to the end of his seat (displayRoster's newcomer rule). ADMIN-gated by setRosterOrder,
 *  the one writer; a roster already following the default is no write at all, so no empty Undo step is left behind. */
export function resetRosterOrder(): void {
  if (!state.rosterOrder.length) return
  setRosterOrder([])
}

/** Does the roster, as DRAWN, stand in the default order? Judged by what the grid shows, not by whether a hand order is
 *  saved (Fable's scenario F10, 26 Sep 26): a man dragged away and back leaves a saved order that draws exactly the
 *  default, and Reset order there would be a press that changes nothing on screen yet leaves an Undo step behind. The
 *  ⚙ Settings line is greyed while this is true. (A saved order equal to today's default still differs later — a man
 *  who joins sinks to the end of his seat — and the line lights again the moment it does.)
 *  `shown` is the grid's own "does his row ride the months on screen" test ([LW-SETTINGS-SMALL], Fable's F4): the grid
 *  draws only the men in the visible months, so a hand order that differs only for a man posted out before them draws
 *  exactly the default there, and must read as the default — both orders are compared over the men the grid draws. */
export function rosterFollowsDefault(shown: (p: Person) => boolean = () => true): boolean {
  const now = displayRoster().filter(shown), dflt = displayRoster([]).filter(shown)
  return now.length === dflt.length && now.every((p, i) => p.id === dflt[i]!.id)
}

/**
 * Move one row to sit before `beforeId` (or to the end when null) — one
 * edit-mode drag. It materialises the CURRENT display order first (so the
 * first drag off the categorised default captures where every row actually
 * was) and writes the whole new order, keeping this the one write path the
 * admin gate covers.
 */
export function moveRosterRow(id: string, beforeId: string | null): void {
  if (state.role !== 'admin') return
  /* "before itself" is where it already is — and without this guard it was
     worse than a no-op: the splice below removes `id` first, so indexOf then
     misses and the row silently jumped to the END (review hardening, 19 Aug
     26, alongside the drag machine's insert-after rework) */
  if (beforeId === id) return
  const ids = displayRoster().map(p => p.id)
  const from = ids.indexOf(id)
  if (from < 0) return
  ids.splice(from, 1)
  const at = beforeId ? ids.indexOf(beforeId) : ids.length
  ids.splice(at < 0 ? ids.length : at, 0, id)
  setRosterOrder(ids)
}

/**
 * Set (or clear) a ground-crew body's free-text label. ADMIN-gated. An empty
 * string removes the override, so the row falls back to the projected default.
 */
export function setPersLabel(id: string, label: string): void {
  if (state.role !== 'admin') return
  const persLabels = { ...state.persLabels }
  const clean = label.trim()
  if (clean) persLabels[id] = clean
  else delete persLabels[id]
  state = withCurrent({ ...state, persLabels })
  persistNotify()
}

/**
 * Re-key every person-keyed record — each war's grid and states, the
 * openings, the ledger — through `map` (old id -> new id). Ids the map does
 * not name pass through unchanged.
 *
 * This exists for exactly one caller: the boot-time demo re-key
 * (state/demoworld.ts), which dresses the seeded demo world in Raptor's real
 * crew. It does not persist itself: installDemoWorld saves the dressed world
 * once, after both demo writers, through `persistBootWorld`.
 * (CORRECTED 30 Sep 26, [DB-READINESS] group A phase 0: this said "a fresh
 * browser simply re-keys again next boot". Not since the storage seam — the
 * boot's setPeople already saved the UNDRESSED seed, so the next boot read a
 * stored war, skipped the demo, and the demo bids sat on the seed's invented
 * callsigns, on nobody's row, until someone happened to write to the war first.)
 */
export function remapPersonKeys(map: Record<string, string>): void {
  const rekey = <T,>(rows: Record<string, T>): Record<string, T> => {
    const out: Record<string, T> = {}
    for (const [id, row] of Object.entries(rows)) out[map[id] ?? id] = row
    return out
  }
  const wars = state.wars.map(w => ({ ...w, recs: rekey(w.recs) }))
  const openings = rekey(state.openings)
  const ledger = state.ledger.map(e => ({ ...e, personId: map[e.personId] ?? e.personId, ...(e.enteredBy ? { enteredBy: map[e.enteredBy] ?? e.enteredBy } : {}) }))
  state = withCurrent({ ...state, wars, openings, ledger })
  notify()
}

/**
 * Boot only: save the Leave War's world exactly as it now stands ([DB-READINESS]
 * group A, phase 0 — plan §2.8). The demo world is dressed in memory by two
 * writers that do not persist (installDemoOil, remapPersonKeys); a first boot
 * must save the DRESSED world, inside the boot group that seals the store's
 * `initialized`, or the next boot finds a started store holding the undressed
 * seed. A raw write, never a command — a boot seed write, like setPeople's
 * (its one caller is installDemoWorld's demo half; initStore has already run
 * lwHistInit, so LW_READY cannot tell boot from a session here).
 */
export function persistBootWorld(): void {
  /* [DB-READINESS] group A, phase 3 — the whole dressed world as rows, replacing the undressed seed's rows initStore
     stored (writeWorldRows), every list's order placed first */
  state = placeRecords(null, state)
  writeWorldRows()
  rawPersist()
}

/**
 * The demo OIL story (state/demoworld.ts), laid over the seed at boot — the
 * second boot-only writer beside `remapPersonKeys` and under the same
 * contract: no persist, no undo step, deterministic, and called BEFORE the
 * re-key so its seed-id keys are re-keyed with everything else. Each cell
 * lands in the war holding its date (a date no war holds is dropped — the
 * seed's wars cover 2026 and 2027 whole); states and ledger entries merge in.
 * The tests never see it — they build the store from the pristine seed.
 */
export function installDemoOil(extra: { recs: Recs; ledger: Ledger }): void {
  const wars = state.wars.map(w => {
    let recs = w.recs
    for (const [person, row] of Object.entries(extra.recs)) {
      for (const [date, list] of Object.entries(row)) {
        if (warHolding(state.wars, date) !== w) continue
        recs = withList(recs, person, date, [...recsAt(recs, person, date), ...list])
      }
    }
    return { ...w, recs }
  })
  const have = new Set(state.ledger.map(e => e.id))
  const ledger = [...state.ledger, ...extra.ledger.filter(e => !have.has(e.id))]
  state = withCurrent({ ...state, wars, ledger })
  notify()
}

/**
 * THE DEMO'S SIX COUNTERS (his D1312, 24 Oct 26 — "add more manning counters like 6 rows so our mock ups caters for
 * it"): the third boot-only writer beside `installDemoOil` and `remapPersonKeys`, under the same contract — no persist
 * (`persistBootWorld` saves the dressed world), no undo step, deterministic. Each goes through the one reader the
 * "+ Counter" save uses, so a demo counter is an ordinary counter an admin may change or delete; an id the list already
 * holds is left as it is. A real squadron's store still starts with none (D669) — the caller lays these on a fresh demo
 * boot only.
 */
export function installDemoCounters(rules: readonly ManningRule[]): void {
  const have = state.requirements.default.rules
  const add = rules.map(r => readManningRule(r)).filter((r): r is ManningRule => !!r && !have.some(h => h.id === r.id))
  if (!add.length) return
  state = withCurrent({ ...state, requirements: { ...state.requirements, default: { rules: [...have, ...add] } } })
  notify()
}

/**
 * THE DEMO'S TYPED FIGURES AND GRADES (the Leave War overhaul's M5a — the build spec §8: "the demo seeded with typed
 * figures, grades, a man with no grade, pending and approved leave either side of the typed date, so the walk has them").
 * A third boot-only writer beside `installDemoCounters` and `installDemoOil`, under the same contract: no command, no
 * persist, no undo step — installDemoWorld lays it on a fresh demo boot only (a shared store's first boot never sees it),
 * keyed by the people's REAL ids, after the re-key, and `persistBootWorld` then saves it with the rest of the dressed
 * world as rows (`lw.balance`, `lw.grade` — lwRecords). A figure or a grade the store already holds is left as it is.
 * The lock is left off (`balLock` absent reads false): the walk turns it on.
 */
export function installDemoBalances(extra: { balances: Balances; gradeHist: GradeHists }): void {
  const balances: Balances = { ...state.balances }
  for (const [pid, row] of Object.entries(extra.balances)) {
    const have = balances[pid] ?? {}
    const add: Partial<Record<BalKind, TypedBal>> = {}
    for (const [k, t] of Object.entries(row)) if (isBalKind(k) && t && !have[k]) add[k] = t
    if (Object.keys(add).length) balances[pid] = { ...have, ...add }
  }
  const gradeHist: GradeHists = { ...state.gradeHist }
  for (const [pid, hist] of Object.entries(extra.gradeHist)) if (!gradeHist[pid]) gradeHist[pid] = hist.map(e => ({ ...e }))
  state = withCurrent({ ...state, balances, gradeHist })
  notify()
}

/** Set which role the interface is being used as. Since the Raptor merge the
 *  one production caller is resetSession (../../state/store.ts), which
 *  derives it from the Raptor login on every login and logout — the
 *  standalone app's on-screen toggle is gone. Still unguarded, and no longer
 *  persisted: the session is the authority, so a stored copy could only
 *  disagree with it. */
export function setRole(next: Role): void {
  if (next === state.role) return
  state = withCurrent({ ...state, role: next })
  notify()
}

/** The viewing person — Raptor's "View as" selection, mirrored on every
 *  change by `setMe` (state/auth.ts) and once at boot by main.tsx. Not
 *  persisted, same reasoning as the role above. */
export function setViewer(next: string | null): void {
  if (next === state.viewer) return
  state = withCurrent({ ...state, viewer: next })
  notify()
}

/* ---- THE WAR'S OWN RECORDS: requests and credits ([ARCH-STACK] step 4) -----
   A war stores only requests, OIL credits and replaced-bid notices (see
   engine/warrecs.ts). An APPROVED absence is a Raptor Input — the war reads it
   (merge.ts) and changes it only through the ABSENCE DOOR below, which sync.ts
   installs: approve a request, un-approve / remove / move an approved leave.
   Each writer here keeps the per-address rules (one undecided request per half,
   one credit) and never lets a new record land on a time it cannot share
   (`forbiddenPair` — leave over leave, leave over a medical, leave over worked
   time), which replaces the old "Raptor owns this cell" refusal. */

/** What the absence door does, installed by sync.ts (the one Raptor seam). Each
 *  runs INSIDE the caller's gesture (one envelope) and reports per item. */
export interface AbsenceDoor {
  /** Turn requests into Inputs (design §5.2 `lw.approve`). Carry this press's till choice
   *  even when the bid no longer stores it because it matches the default (D953). */
  approve(items: Array<{ personId: string; date: string; recId: string }>, chose?: { till?: boolean }): { done: number; skipped: number; why: string[]; whyOf?: WhyOf[] }
  /** un-approve approved leave back into a request of `to` (`lw.decideApproved`); `dated` as `putBackWhys` has it, more than one item
   *  otherwise */
  decideApproved(items: Array<{ personId: string; date: string; iid: string }>, to: RequestState, dated?: boolean): { done: number; skipped: number; why: string[]; whyOf?: WhyOf[] }
  /** delete approved leave days (`lw.removeApproved`) */
  removeApproved(items: Array<{ personId: string; date: string; iid: string }>): { done: number; skipped: number; why: string[] }
  /** slide approved leave days by `delta` (`lw.moveApproved`); null = clear, else the refusal */
  moveApproved(items: Array<{ personId: string; date: string; iid: string }>, delta: number, tracked: boolean, check: boolean, skip?: ReadonlySet<string>): { reason: 'occupied' | 'window' | 'nothing' | 'away'; at?: string } | null
  /** file a course, an overseas duty or the unforeseen absence straight as Inputs (`lw.file` — round 2, D1318): one
   *  input a man a run of days, no bid, no approval */
  file(items: Array<{ personId: string; date: string }>, code: string, words?: ReqWords): { done: number; skipped: number; why: string[] }
  /** M4 (Approvals' one writer, B8): the reason `approve` would skip this one item — a locked week, leave or a medical
   *  already there — asked BEFORE anything is written, so no inner refusal ever sinks the whole command; null when it would go */
  approveWhy?(it: { personId: string; date: string; recId: string }): string | null
  /** …and the reason `decideApproved` would leave each of these as it is, null where it goes: asked for a whole press at once, in its
   *  order, since one that goes may stop a later one. `dated`: the press covers more than one day or one leave */
  putBackWhys?(items: readonly PutBack[], dated: boolean): (string | null)[]
  /** who approved a war-approved leave (the Input's placer, by callsign) — "Already approved by Hex" */
  approvedBy?(iid: string): string | null
}
/** one approved leave's day a press would make a request again */
export interface PutBack { personId: string; date: string; iid: string; to: RequestState }
/** one reason the door gave, and the man it is about (the fixes' round 3, R3-4: a window over several men names each) */
export interface WhyOf { personId: string; why: string }
/* the reasons by man, each once */
const whyByMan = (all: readonly WhyOf[]): WhyOf[] => {
  const seen = new Set<string>()
  return all.filter(w => { const k = `${w.personId}\u0000${w.why}`; if (seen.has(k)) return false; seen.add(k); return true })
}
let DOOR: AbsenceDoor | null = null
export function setAbsenceDoor(d: AbsenceDoor | null): void { DOOR = d }
/** The door installed now — the tests wrap it (a refusal only the commit meets must roll the move back and be said). */
export function absenceDoor(): AbsenceDoor | null { return DOOR }

/* WHO IS ACTING NOW — the name a request's "placed by" and "decided by" carry (the overhaul's M4, 8.6). The signed-in
   person the running command acts for, as an Input's own stamp names him (sync.ts installs state/inputstamp.ts
   stampWho — never a caller's say-so); with none installed (a store-only test) the viewer. */
let ACTOR: (() => string | undefined) | null = null
export function setActorLookup(fn: (() => string | undefined) | null): void { ACTOR = fn }
function actorNow(): string | undefined {
  if (ACTOR) return ACTOR()
  return state.viewer ?? undefined
}
/** a request's "placed" pair, minted now */
function placedNow(): Pick<RequestRec, 'placedBy' | 'placedAt'> {
  const who = actorNow()
  return { ...(who ? { placedBy: who } : {}), placedAt: Date.now() }
}

/** Run a war gesture as ONE command — every cell it touches, requests and
 *  approved leave alike, lands in one envelope and one undo step (design §5.2
 *  OA-003). Inside an already-running command it simply joins. */
/* ---- [OIL-ASK-NOTIFY] A WORKING DAY MADE A HOLIDAY — worked out from the calendar before and after, never raised by a
   door (owner D780, 12 Oct 26: "If a holiday is made afterwards the input is there. There should be a notification to
   the schedulers to award oil on those inputs. And should not be silent."; the plan
   docs/superpowers/plans/2026-10-12-oil-ask-notify-plan.md §3.3, §5a A1).
   A day becomes a holiday by more doors than the Holidays list: a word typed on the Event row, a band, the Event
   sheet's save, an event TYPE whose kind is changed, the list's own change onto new dates. Raised by each door it
   would be forgotten by the next one — so it is worked out here, from the state as last committed and the state now,
   by the ONE test (engine/eventdefs.ts isNonWorkingDay — each state judged with its OWN event types and bands), at the
   TWO ends every write of a person's own passes: `gesture` below, and persistNotify's `lw.edit`. The projections, a
   restore (an Undo or a Redo puts the recorded notices back themselves), a load and the boot are none of them a
   person making a holiday, and tell nobody. What is DONE with the news is the sync's (leavewar/sync.ts tellHoliday:
   the schedulers' notices, the one list) — this store only says which dates. */
export type HolidayRun = { from: string; to: string }
let HOLIDAY_TELL: ((runs: HolidayRun[]) => void) | null = null
export function setHolidayTell(fn: ((runs: HolidayRun[]) => void) | null): void { HOLIDAY_TELL = fn }
/** The dates that were WORKING days in `before` and are non-working in `after`, as runs of days in a row. A weekend
 *  was never a working day; a date no period held before was a working day unless a weekend. */
export function newHolidayRuns(before: State, after: State): HolidayRun[] {
  if (before === after || (before.wars === after.wars && before.eventDefs === after.eventDefs)) return []
  const defsMoved = before.eventDefs !== after.eventDefs
  const was = new Map<string, LeaveWar>()
  for (const w of before.wars) was.set(w.period.id, w)
  const daysBefore = new Map<string, Map<string, Period['days'][number]>>()
  const dayBefore = (date: string): { day: Period['days'][number] | undefined; bands: readonly EventBand[] } => {
    const w = warHolding(before.wars, date)
    if (!w) return { day: undefined, bands: [] }
    let m = daysBefore.get(w.period.id)
    if (!m) { m = new Map(w.period.days.map(d => [d.date, d])); daysBefore.set(w.period.id, m) }
    return { day: m.get(date), bands: w.period.bands }
  }
  const dates: string[] = []
  for (const w of after.wars) {
    const p = w.period
    if (!defsMoved && was.get(p.id)?.period === p) continue          // this period's days and bands did not move
    for (const d of p.days) {
      if (!isNonWorkingDay(d.date, d, after.eventDefs, p.bands)) continue
      const b = dayBefore(d.date)
      if (!isNonWorkingDay(d.date, b.day, before.eventDefs, b.bands)) dates.push(d.date)
    }
  }
  dates.sort()
  const runs: HolidayRun[] = []
  for (const d of dates) {
    const last = runs[runs.length - 1]
    if (last && (d === last.to || d === addDays(last.to, 1))) last.to = d
    else runs.push({ from: d, to: d })
  }
  return runs
}
/** THE HOLIDAY RUNS A COMMAND'S OWN WAR CHANGES MADE (fix read 11, fault C — leavewar/sync.ts holidayLinesOwed): the same
 *  test as tellHolidays, between the state as it stands now — inside the command, after its changes — and that state
 *  with this command's war periods and event types put back to their before-images. Only the command's own changes
 *  count: a holiday already standing owes nothing. */
export function holidayRunsOfChanges(changes: ReadonlyArray<{ collection: string; id: string; op: string; before?: unknown; after?: unknown }>): HolidayRun[] {
  const wc = changes.filter(c => c.collection === 'lw.war')
  const cfg = changes.find(c => c.collection === 'lw.config')
  if (!wc.length && !cfg) return []
  const byId = new Map(wc.map(c => [String(c.id), c]))
  const wars: LeaveWar[] = []
  for (const w of state.wars) {
    const c = byId.get(w.period.id)
    if (!c) { wars.push(w); continue }
    byId.delete(w.period.id)
    if (c.before) wars.push({ ...w, period: c.before as Period })      // a war this command made had none before
  }
  for (const c of byId.values()) if (c.before) wars.push({ period: c.before as Period } as LeaveWar)   // one it took away
  const cb = cfg && cfg.before && typeof cfg.before === 'object' ? (cfg.before as Partial<LwConfigRecord>) : null
  const eventDefs = cb && Array.isArray(cb.eventDefs) ? cb.eventDefs : state.eventDefs
  return newHolidayRuns({ ...state, wars, eventDefs }, state)
}
function tellHolidays(before: State): void {
  if (!HOLIDAY_TELL) return
  const runs = newHolidayRuns(before, state)
  if (runs.length) HOLIDAY_TELL(runs)
}

/* WHAT WAS LAST PLACED, for the manning bubble's words (his D1351, 25 Oct 26 — after a filing the bubble names what was
   filed, "This overseas duty turns Available P red."; a bid keeps "This bid"). Every gesture that PLACES something — a
   bid written or cleared, a leave approved as placed, a decision, a move, a filing — counts one; a filing notes its
   kind at the count it ended on, so the bubble reads "the latest act was this filing" — a bid placed after it counts again
   and is a bid. A save of words alone (`lw.reqmeta`) is not counted, so words saved with the closing of a window that
   filed never make the filing a bid (the night's scenario designer, gap 1); nor is a counter's setting, so a change made
   behind an open window, with nothing placed, raises no bubble (gap 3 — `actCount` unchanged since the "before"). A view
   aid only: nothing is saved. */
const PLACING: ReadonlySet<string> = new Set(['lw.edit', 'lw.placeApproved', 'lw.decide', 'lw.move', 'lw.file'])
let actSeq = 0
let lastFiled: { kind: 'CSE' | 'OD' | 'OTH' | 'ATCH'; at: number } | null = null
/** The count of the war's placing gestures so far — the bubble's "before" keeps it. */
export function actCount(): number { return actSeq }
/** The kind filed by the latest gesture, if that gesture was a filing made after `since` — else null (a bid). */
export function filedSince(since: number): 'CSE' | 'OD' | 'OTH' | 'ATCH' | null {
  return lastFiled && lastFiled.at === actSeq && actSeq > since ? lastFiled.kind : null
}
/* ---- THE BELL'S LEAVE WAR LINES (the overhaul's M4, batch 9 — owner D1142, D1214, D1422; the build spec §2) ----------
   A decision on a man's leave tells HIM, one line a decision: his bid approved or refused, his approved leave put back,
   moved or deleted, leave placed on his row already approved, his pending bid moved or deleted by an admin — naming who
   did it; a run of days decided together is one line. Like the holiday's notice above, it is WORKED OUT from the state
   before and after the command, never raised by a door — so no door, today's or tomorrow's, can decide a man's leave
   and tell nobody — and written INSIDE the command (through the sync's hook, as the scheduler's own record), so the
   decision's Undo takes the line with it (9.3's follow-up says "taken back" where he had read it). Whoever did it is
   never told; nor is anyone of a change to his own row (a member's own move or delete). What is DONE with the news —
   the notices, who is still here to be told — is the sync's. Move names only the days it carried, leaving the
   bell to work out the lines from the leave before and after. */
export interface WarTell {
  personId: string
  d: 'approved' | 'refused' | 'repend' | 'putback' | 'moved' | 'deleted' | 'added' | 'bidmoved' | 'biddel' | 'retyped'
  code: string
  /** a re-typed bid (D1460): the kind it was */
  was?: string
  from: string; to: string
  /** where a move took it: the run it now stands on */
  destFrom?: string; destTo?: string
}
export interface OpenTell { from: string; to: string; open: boolean }
import { becameIn, bidRef, inputRef, movedIn, noteBecame, type MovedDay as CarriedDay } from './moved'
export { noteLeaveMoved, type MovedDay } from './moved'
/* D1142 — the bell reads the grid code alone. Only Changes needs the Input type. */
type MovedDay = Omit<CarriedDay, 'type'>
export interface TellHooks {
  /** each man's war-approved leave as it stands: person → "date|notation|its Input's id" → the leave's notation (LL, *LL) —
   *  one entry a leave a day, so a day holding two war-approved halves keeps both (M2), and so does a half holding two
   *  leaves of set hours */
  leave(): Map<string, Map<string, string>>
  decisions(tells: WarTell[]): void
  openings(tells: OpenTell[]): void
}
let TELL: TellHooks | null = null
export function setDecisionTell(h: TellHooks | null): void { TELL = h }
/* the commands that may decide a man's leave */
const TELLS: ReadonlySet<string> = new Set(['lw.decide', 'lw.placeApproved', 'lw.move', 'lw.edit', 'lw.clear'])

/** every request of one man, by id, in every war — with its date */
function requestsOf(s: State, pid: string): Map<string, { date: string; rec: RequestRec }> {
  const m = new Map<string, { date: string; rec: RequestRec }>()
  for (const w of s.wars) for (const [date, list] of Object.entries(w.recs[pid] ?? {})) {
    for (const r of list) if (r.kind === 'request') m.set(r.id, { date, rec: r })
  }
  return m
}
const dayGap = (a: string, b: string): number =>
  Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86_400_000)

/* ONE LEAVE THE WAR APPROVED ON ONE DAY, KNOWN BY ITS OWN INPUT (25 Dec 26, the walk's find; D1142). The day before a command
   and the day after it were compared by their short names, "LL (AM)": two leaves of one morning, 08:00 and 10:00, have the
   same one, so while the other stood nothing seemed to have changed. He was not told that one was refused, sent back, deleted
   or moved away, and one moved in beside the other read as deleted. Now each entry is followed by its id, and through the ids
   the doors gave its pieces and what it became (state/moved.ts noteBecame), never worked out from its half. */
type HeldDay = { date: string; code: string; iid: string }
const heldDays = (m: Map<string, string> | undefined): HeldDay[] =>
  [...(m ?? [])].map(([k, code]) => ({ date: k.slice(0, 10), code, iid: k.split('|')[2] ?? '' }))
/** what a record became in the running command, of those that stand after it (moved.ts becameIn) */
type Became = (ref: string, stands: (ref: string) => boolean) => string[]

export function decisionTells(type: string, before: State, after: State, leaveBefore: Map<string, Map<string, string>>, leaveAfter: Map<string, Map<string, string>>, actor: string | undefined, moved: readonly MovedDay[] = [], became: Became = () => []): WarTell[] {
  /* the men whose war rows or approved leave moved — nobody else is looked at */
  const who = new Set<string>()
  const was = new Map(before.wars.map(w => [w.period.id, w] as const))
  for (const w of after.wars) {
    const b = was.get(w.period.id)
    if (b && b.recs === w.recs) continue
    for (const pid of new Set([...Object.keys(w.recs), ...Object.keys(b?.recs ?? {})])) if (!b || b.recs[pid] !== w.recs[pid]) who.add(pid)
  }
  for (const pid of new Set([...leaveBefore.keys(), ...leaveAfter.keys()])) {
    const a = leaveBefore.get(pid), b = leaveAfter.get(pid)
    if (!a || !b || a.size !== b.size || [...a].some(([d, c]) => b.get(d) !== c)) who.add(pid)
  }
  type Ev = { d: WarTell['d']; code: string; date: string; dest?: string; was?: string }
  const out: WarTell[] = []
  for (const pid of who) {
    if (actor && pid === actor) continue                                  // his own change tells nobody
    const RB = requestsOf(before, pid), RA = requestsOf(after, pid)
    const LB = heldDays(leaveBefore.get(pid)), LA = heldDays(leaveAfter.get(pid))
    /* what each record turned into, asked once a record */
    const standing = new Set([...LA.map(e => inputRef(e.iid)), ...[...RA.keys()].map(bidRef)])
    const turned = new Map<string, ReadonlySet<string>>()
    const into = (ref: string): ReadonlySet<string> => {
      let to = turned.get(ref)
      if (!to) turned.set(ref, to = new Set(became(ref, r => standing.has(r))))
      return to
    }
    /* the same leave: its Input kept its id, or this is a piece cut from it, or the one it was joined into */
    const sameLeave = (b: HeldDay, a: HeldDay) => b.iid === a.iid || into(inputRef(b.iid)).has(inputRef(a.iid))
    const spot = (e: HeldDay) => `${e.date}|${e.code}`
    const bySpot = (list: readonly HeldDay[]) => {
      const m = new Map<string, HeldDay[]>()
      for (const e of list) { const at = m.get(spot(e)); if (at) at.push(e); else m.set(spot(e), [e]) }
      return m
    }
    const stoodAt = bySpot(LB), standsAt = bySpot(LA)
    const lost = new Set(LB.filter(b => !standsAt.get(spot(b))?.some(a => sameLeave(b, a))))
    const gained = new Set(LA.filter(a => !stoodAt.get(spot(a))?.some(b => sameLeave(b, a))))
    // A whole-day Auto-approve can cover two former bids. Both are
    // accounted for even after the first consumes the one notification.
    const coverage = type === 'lw.placeApproved' ? new Set(gained) : gained
    /* the leave a decision on a bid has told of already: no move may tell of it again */
    const told = new Set<HeldDay>()
    // Keep the incoming leave available to its own move or Auto-approve line.
    // A direct decision approves the very request that left.
    const replaced = new Set<string>()
    const dates = new Set([...RB.values()].filter(x => x.rec.state === 'refused' && !RA.has(x.rec.id)).map(x => x.date))
    for (const date of dates) {
      const onDay = (rows: typeof RB) => [...rows.values()].filter(x => x.date === date).map(x => x.rec)
      const leave = type === 'lw.decide' ? [] : [...gained].filter(e => e.date === date).map(e => requestWin(e.code))
      for (const r of replacedRefusals(onDay(RB), onDay(RA), leave)) replaced.add(r.id)
    }
    /* the leave of `from` on that date that a request became, or that became the request (`linked`, by their ids) — never the
       other half's (M2), nor another of the same half. One given with no id is known by its half alone */
    const itsLeave = (from: ReadonlySet<HeldDay>, date: string, code: string, linked: (e: HeldDay) => boolean) =>
      [...from].find(e => e.date === date && (e.iid ? linked(e) : overlaps(requestWin(e.code), requestWin(code))))
    const evs: Ev[] = []
    /* the days where a NEW request came — a re-typed kind is a new record on the same day (store.ts setCell): the bid
       still stands, so its old record's going is no "deleted" (the scenario designer's ★5) — it is told as what it now is,
       "LL bid changed to OL" (his D1460, 28 Oct 26: R15 struck — "if not they might get a shock") */
    const newOn = new Set([...RA].filter(([id]) => !RB.has(id)).map(([, x]) => x.date))
    const newOnHalf = (date: string, code: string) =>
      [...RA].filter(([nid, x]) => !RB.has(nid) && x.date === date && overlaps(requestWin(x.rec.code), requestWin(code))).map(([, x]) => x.rec)
    const kind = (c: string) => c.replace(/\*/g, '')
    for (const [id, { date, rec }] of RB) {
      if (replaced.has(id)) continue
      const now = RA.get(id)
      if (!now) {
        /* approved: the leave that came is this bid's own kind — leave of ANOTHER kind placed approved over it is the
           admin's own placing, told as "added and approved" below (★6) */
        const g = itsLeave(coverage, date, rec.code, e => into(bidRef(id)).has(inputRef(e.iid)))
        if (g) {
          if (gained.has(g) && (type !== 'lw.placeApproved' || kind(g.code) === kind(rec.code))) {
            evs.push({ d: 'approved', code: g.code, date })
            gained.delete(g)
            told.add(g)
          }
          continue
        }
        if (newOn.has(date) && rec.state !== 'refused') {
          const news = newOnHalf(date, rec.code)
          const n = news.find(x => x.state === 'pending' && kind(x.code) !== kind(rec.code))
          if (n) evs.push({ d: 'retyped', code: kind(n.code), date, was: kind(rec.code) })
          /* …and a whole-day bid re-typed on one half only: the other half went with it — said, never left silent (the bell
             fix read's F2, 28 Oct 26) */
          const halfOf = (c: string) => parseCell(c)?.portion ?? 'full'
          const h0 = news.length ? halfOf(news[0]!.code) : 'full'
          if (halfOf(rec.code) === 'full' && h0 !== 'full' && news.every(x => halfOf(x.code) === h0)) {
            evs.push({ d: 'biddel', code: h0 === 'am' ? `${kind(rec.code)}*` : `*${kind(rec.code)}`, date })
          }
          continue
        }
        /* a refusal another refusal on the same half replaced (decideRequest keeps one) is no news */
        if (type === 'lw.decide' && rec.state === 'refused') continue
        evs.push({ d: 'biddel', code: rec.code, date })
        continue
      }
      if (now.date !== date) { evs.push({ d: 'bidmoved', code: rec.code, date, dest: now.date }); continue }
      if (now.rec.state !== rec.state) evs.push({ d: now.rec.state === 'refused' ? 'refused' : 'repend', code: rec.code, date })
      /* …and the same bid with another kind (a re-type that keeps the record — D1460) */
      else if (now.rec.state === 'pending' && kind(now.rec.code) !== kind(rec.code)) evs.push({ d: 'retyped', code: kind(now.rec.code), date, was: kind(rec.code) })
    }
    for (const [id, { date, rec }] of RA) {
      if (RB.has(id)) continue
      const l = itsLeave(lost, date, rec.code, e => into(inputRef(e.iid)).has(bidRef(id)))
      if (!l) continue
      evs.push({ d: rec.state === 'refused' ? 'refused' : 'putback', code: rec.code, date })
      lost.delete(l)
      told.add(l)
    }
    /* D1142 — a day held both before and after may have moved or simply stayed beside the move.
       Check every pair Move supplied for this kind and half against the leave that travelled, at both ends.
       A request already told above cannot also supply a move. */
    const mine = type === 'lw.move' ? moved.filter(m => m.personId === pid) : []
    for (const code of new Set(mine.map(m => m.code))) {
      const days = mine.filter(m => m.code === code)
      const pairs = days.flatMap(m => {
        const b = stoodAt.get(`${m.from}|${code}`)?.find(e => e.iid === (m.iid ?? '') && !told.has(e))
        const a = b && standsAt.get(`${m.to}|${code}`)?.find(e => sameLeave(b, e) && !told.has(e))
        return b && a ? [{ b, a }] : []
      })
      if (pairs.length !== days.length) continue
      for (const { b, a } of pairs) {
        evs.push({ d: 'moved', code, date: b.date, dest: a.date })
        lost.delete(b)
        gained.delete(a)
      }
    }
    for (const e of lost) evs.push({ d: 'deleted', code: e.code, date: e.date })
    if (type === 'lw.placeApproved') for (const e of gained) evs.push({ d: 'added', code: e.code, date: e.date })
    /* ONE LINE A RUN: the same news about the same kind on days in a row (a move, the same distance) */
    evs.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0) || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0) || (a.date < b.date ? -1 : 1))
    for (const e of evs) {
      const last = out.length && out[out.length - 1]!.personId === pid ? out[out.length - 1]! : null
      const sameMove = !e.dest || (!!last?.destFrom && dayGap(last.from, last.destFrom) === dayGap(e.date, e.dest))
      /* (the same news twice on one day — the two halves of one day re-typed whole — is one line: the bell fix read's F1) */
      if (last && last.d === e.d && last.code === e.code && last.was === e.was && (addDays(last.to, 1) === e.date || last.to === e.date) && sameMove) {
        last.to = e.date
        if (e.dest) last.destTo = e.dest
        continue
      }
      out.push({ personId: pid, d: e.d, code: e.code, from: e.date, to: e.date, ...(e.dest ? { destFrom: e.dest, destTo: e.dest } : {}), ...(e.was ? { was: e.was } : {}) })
    }
  }
  return out
}
function tellDecisions(type: string, before: State, leaveBefore: Map<string, Map<string, string>>): void {
  if (!TELL) return
  const cmd = activeEnvelope()
  const tells = decisionTells(type, before, state, leaveBefore, TELL.leave(), actorNow(), movedIn(cmd), cmd ? (ref, stands) => becameIn(cmd, ref, stands) : undefined)
  if (tells.length) TELL.decisions(tells)
}

/* BIDDING OPENED OR CLOSED (D1214, M4 9.4): what the "Open for bidding" window's one command did to the period on screen —
   the stretch the newly opened days now stand in ("bidding open"), or the run just closed ("bidding closed"); a stretch
   changed to exact days is one line with its new dates. */
export function openingTells(before: Period, after: Period): OpenTell[] {
  const days = (p: Period) => {
    const s = new Set<string>()
    for (const o of p.open) for (let d = o.from; d <= o.to; d = addDays(d, 1)) s.add(d)
    return s
  }
  const B = days(before), A = days(after)
  const out: OpenTell[] = []
  for (const o of after.open) {
    let fresh = false
    for (let d = o.from; d <= o.to && !fresh; d = addDays(d, 1)) if (!B.has(d)) fresh = true
    /* …and a stretch SHORTENED or SPLIT is one line with its new dates too (spec 9.4): its older line hides under the new
       one (notices.ts noticeLive), so a "closed" line alone left the dates still open unsaid (the scenario designer's ★4) */
    const changed = !fresh && !before.open.some(b => b.from === o.from && b.to === o.to)
    if (fresh || changed) out.push({ from: o.from, to: o.to, open: true })
  }
  /* a run closed that no line above already names (a stretch changed to exact days says its new dates only) */
  if (!out.length) for (const r of closedRuns(before.open, after.open)) out.push({ from: r.from, to: r.to, open: false })
  return out
}
function tellOpenings(before: State): void {
  if (!TELL) return
  const b = before.wars.find(w => w.period.id === state.currentId)?.period
  if (!b || b === state.period) return
  const tells = openingTells(b, state.period)
  if (tells.length) TELL.openings(tells)
}

type Refusal = Pick<Extract<CommitResult, { ok: false }>, 'reason' | 'message'>
type GestureAnswer<T> = { saved: true; out: T } | ({ saved: false; out: T } & Refusal)

function gesture<T>(type: string, fn: () => T, opts?: { warId?: string; note?: string }): T {
  return gestureAnswer(type, fn, opts).out
}

function gestureAnswer<T>(type: string, fn: () => T, opts: { warId?: string; note?: string } = {}): GestureAnswer<T> {
  if (PLACING.has(type)) actSeq++
  if (cmdIsCommitting() || !LW_READY || LW_RESTORING) return { out: fn(), saved: true }
  let out!: T
  const r = cmdCommit({
    /* `warId` — the period the gesture writes, where that is not the one on screen (an Undo then returns to IT);
       `note` — what it did, kept on the Undo step for its words (the command's `meta.key`, as a text box's is) */
    type, scope: { module: 'lw', warId: opts.warId ?? state.currentId } as CmdScope,
    ...(opts.note ? { meta: { key: opts.note } } : {}),
    apply: (t) => {
      t.enlist(lwStore)
      const before = LW_BASELINE
      /* (the war-approved leave as it stood — a man's approved leave is an Input, outside this store — for the bell, M4) */
      const leaveBefore = TELL && TELLS.has(type) ? TELL.leave() : null
      out = fn()
      tellHolidays(before)                       // [OIL-ASK-NOTIFY]: inside this command — its Undo takes the notices too
      if (leaveBefore) tellDecisions(type, before, leaveBefore)       // M4 batch 9: the same — his line goes with its Undo
      if (TELL && type === 'lw.open') tellOpenings(before)
      /* the per-cell persists inside ran as joined children (locked — no
         legacy undo step each); ONE unlocked persist at the seal records the
         whole gesture as one step on the legacy Leave War stack too */
      cmdDeferEffect(() => rawPersist())
    },
  })
  if ('ok' in r && r.ok === false) {
    REFUSED?.()
    rawNotify()
    return { out, saved: false, reason: r.reason, message: r.message }
  }
  return { out, saved: true }
}
/* what a refused gesture must re-derive before its repaint (the absence index,
   installed by sync.ts — Codex AS4-R2-001) */
let REFUSED: (() => void) | null = null
export function setRefusalHook(fn: (() => void) | null): void { REFUSED = fn }

/** The war's own list at one address, in the war holding the date. */
function listAt(personId: string, date: string): readonly WarRec[] {
  const war = warHolding(state.wars, date)
  return war ? recsAt(war.recs, personId, date) : []
}
/** Replace the list at one address, in the war holding the date. */
/* A WAR TAKES A MAN'S DAY ONLY WHERE THAT DAY IS ITS SQUADRON'S (the multi-squadron reshape, A7 — plan §6.2; his D2243 Q3:
   for everyone, master admins and Plan holders included). The war's own door: a day his squadron on it is another's (his
   home that day, asked of the home rows through sync.ts's probe, as the commit gate's 7b backstop asks them) takes
   nothing new — no bid, no award, no absence, no credit — and keeps only removals: a list whose every entry left stood
   there unchanged, in the same order (perms.ts removesOnly, the gate's own rule). Unwired (one war on the page), each
   row's own stints answer, and a man the war has no row of is never refused here. */
let WAR_HOME: ((pid: string, iso: string) => string | null) | null = null
export function setWarHomeProbe(fn: ((pid: string, iso: string) => string | null) | null): void { WAR_HOME = fn }
/** whose this day now is where it is not this war's squadron's ('' — it is this war's) */
function awayTo(personId: string, date: string): string {
  if (WAR_HOME) { const h = WAR_HOME(personId, date); return h && h !== WORLD_UNIT ? h : '' }
  // eslint-disable-next-line react-doctor/js-index-maps -- one look a write, never a loop over the roster
  const p = state.people.find(x => x.id === personId)
  return p && awayFromHome(p, date) ? 'away' : ''
}
/* A DELETED MAN IS GIVEN NO OIL ON OR AFTER THE DAY HE WAS DELETED (the look-back's R1-3 — D299, D321, D4491). His row stays for the
   months he was here, so a drag across it could still give him an award on days he had left, and the delete that takes his
   later awards ran only once. The store cannot see the app's people: sync.ts hands it the day (engine/people.ts
   deletedSince), null for a man not deleted. Corrections and the other pools are not asked, as the delete leaves them. */
let WAR_DELETED: ((pid: string) => string | null) | null = null
export function setWarDeletedProbe(fn: ((pid: string) => string | null) | null): void { WAR_DELETED = fn }
/** who among these person-days may not have an award, in the order picked, each with the days he may not have it on */
function oilLeftOut(cells: readonly { personId: string; date: string }[]): OilLeftOut[] {
  const out = new Map<string, OilLeftOut>()
  for (const c of cells) {
    const from = WAR_DELETED ? WAR_DELETED(c.personId) : null
    if (from == null || c.date < from) continue
    const l = out.get(c.personId)
    if (l) l.dates.push(c.date)
    // eslint-disable-next-line react-doctor/js-index-maps -- once for each deleted person in a drag, never for each cell
    else out.set(c.personId, { personId: c.personId, from, dates: [c.date], callsign: state.people.find(p => p.id === c.personId)?.callsign ?? HIDDEN_IDENTITY?.(c.personId)?.callsign ?? c.personId })
  }
  for (const l of out.values()) l.dates.sort()
  return [...out.values()]
}
/** the refusal where every one of them is such a day; null where none is */
function deletedAwardWhy(cells: readonly { personId: string; date: string }[]): string | null {
  const left = oilLeftOut(cells)
  return left.length ? oilNoneWords(left) : null
}
export function notThisWarsDay(personId: string, date: string): boolean { return awayTo(personId, date) !== '' }
/* the app's generic refusal, for a change such a day refuses that no ruling gives words for */
const NOT_SAVED = 'This change could not be saved.'
/** why the last step took a save back, for a person to read: the refusal's own words where they are a sentence, else the above (none, or the command layer's own:
 *  "type … not permitted for …", a bare "conflict") */
const notSavedWhy = (said?: string): string => (said && /^[A-Z“].*\.$/s.test(said) ? said : NOT_SAVED)
const sameRec = (a: WarRec, b: WarRec): boolean => a === b || JSON.stringify(a) === JSON.stringify(b)
function removesOnly(before: readonly WarRec[], after: readonly WarRec[]): boolean {
  let i = 0
  for (const x of after) {
    while (i < before.length && !sameRec(before[i]!, x)) i++
    if (i === before.length) return false
    i++
  }
  return true
}
function putList(personId: string, date: string, list: readonly WarRec[]): boolean {
  const war = warHolding(state.wars, date)
  if (!war) return false
  const before = listAt(personId, date)
  if (notThisWarsDay(personId, date) && !removesOnly(before, list)) return false
  // D4069 — settle only new writes. Undo and Redo restore the saved list verbatim.
  const settled = settleRefused(before, list)
  updateWar(war.period.id, w => ({ ...w, recs: withList(w.recs, personId, date, settled.list) }))
  return true
}

/** The absence door's edit of the war's own records (sync.ts): per address,
 *  drop records by id and add new ones, as ONE write inside the caller's
 *  gesture. Not a user entry point — the door has already checked the rules. */
/* A WRITE THE WAR REFUSES STOPS THE WHOLE COMMAND (the fix read of the reshape — opus-3 F3): the door has already cut the
   leave from its Input when it comes here, so a list the war then refused (a day now another squadron's, A7) left the leave
   gone and no bid in its place. The door's edit now throws on a refused write — the caller's command rolls back whole, as
   a move's does (`MoveRefusedAtCommit`). `lenient` — the Inputs page's own filing over a bid (inputgate.ts
   replaceClashingBids), which is not a war gesture and keeps what it did before: the bid there stays as it was. */
class WarWriteRefused extends Error {
  constructor(personId: string, date: string) { super(`lw: the war refused a write at ${personId} ${date}`) }
}
export function lwEditLists(edits: Array<{ personId: string; date: string; drop: string[]; add: WarRec[] }>, lenient = false): void {
  if (!edits.length) return
  const wasQuiet = quiet
  quiet = true
  try {
    for (const e of edits) {
      const list = listAt(e.personId, e.date).filter(r => !e.drop.includes(r.id))
      if (!putList(e.personId, e.date, [...list, ...e.add]) && !lenient) throw new WarWriteRefused(e.personId, e.date)
    }
  } finally { quiet = wasQuiet }
  if (!quiet) persistNotify()
}

/** Would a new contribution share this address with something it may not
 *  (a filed absence, worked time, another request on the same time)?
 *  `ignore` leaves out records the write is about to replace. */
function occupiedFor(c: Contrib, personId: string, date: string, ignore: readonly WarRec[] = []): boolean {
  const ignored = new Set(ignore)
  const staying = listAt(personId, date).filter(r => !ignored.has(r))
  /* WORK ALWAYS LANDS; only a REQUEST is barred here.
     A CREDIT is work, and the owner ruled on 20 Sep 26 that work lands on a
     leave day and the day is flagged — so an admin typing FO/HO onto someone's
     leave must behave exactly as the published schedule does when it earns a
     credit on that day. It used to be refused, and refused SILENTLY, so the
     same two facts were kept or lost depending on which was entered first
     (Codex review, 20 Sep 26). Incoming credits are therefore never barred.

     NOR DOES IT BAR A BID ANY MORE. Clash-check B5 said "a bid made after the
     publish that overlaps published work is refused at the bid door". That was
     quoted to the owner on 20 Sep 26 with its consequence — the same Saturday's
     leave going through on the Inputs page form and refused on the grid — and
     overruled: flag it everywhere. B5's OTHER half went the same day: publishing
     KEEPS an undecided bid and flags the day (this comment said it stood, which
     was true for a few hours). `barsWrite` carries the rule for every door so
     the four cannot drift apart. */
  return [...recContribs(staying), ...absencesAt(personId, date)].some(o => barsWrite(c, o))
}

/** THE DAY HALF OF A WRITE — asked of the period HOLDING the date, never the one on screen (the red team's B3: a range
 *  30 Dec – 5 Jan asked the period on screen and wrote five days into the next), with a member's today (D1211). The one
 *  body every door below asks, so the grid, the sheets and the store cannot disagree on which day is open. */
function dayWritable(personId: string, date: string): boolean {
  if (state.role !== 'admin') return dayOpenForMember(personId, date)
  return canEditCell(warHolding(state.wars, date)?.period ?? null, state.role, date, memberToday())
}
/** …AND A MEMBER'S HALF OF IT: open for bidding, from today, and not a day between two of his stints — posted out or
 *  archived, then restored from a later date, he is away on the days between, and they take no bid (D320; R6-6 of the
 *  look-back). To him such a day is a closed one: the closed note, his own pending bid there his to delete. The commit
 *  gate asks this one too (sync.ts setLwDayOpenProbe). An admin is bound by neither the open dates nor this (D1177). */
export function dayOpenForMember(personId: string, date: string): boolean {
  if (!canEditCell(warHolding(state.wars, date)?.period ?? null, 'member', date, memberToday())) return false
  // eslint-disable-next-line react-doctor/js-index-maps -- one look a write, never a loop over the roster
  const p = state.people.find(x => x.id === personId)
  return !p || !betweenStints(p, date)
}

/** Is this day open for this person to BID on? The same answer the store's writes use — what the grid asks before it
 *  offers a bid window, and the closed note otherwise (D1176). */
export function canBidOn(personId: string, date: string): boolean {
  return dayWritable(personId, date) && canEditRow(state.role, state.viewer, personId)
}

/** A MEMBER'S OWN PENDING BID ON A DAY SINCE CLOSED MAY STILL BE DELETED (owner, D1225, 22 Oct 26: "a member may delete
 *  his own pending bid on a Leave War day that has since closed for bidding"). Never added or changed there. True when
 *  this role may take the live (undecided) bids at this address though the day is closed for it. */
function mayTakeOwnPending(personId: string, date: string): boolean {
  return !!warHolding(state.wars, date) && canEditRow(state.role, state.viewer, personId)
}

/** The live (not refused) requests on a day this role may delete though the day is closed for it — what the closed
 *  day's note offers Delete for (D1225). Empty when the day is writable (every door then works as ever). */
export function ownPendingOnClosedDay(personId: string, date: string): RequestRec[] {
  if (dayWritable(personId, date) || !mayTakeOwnPending(personId, date)) return []
  return listAt(personId, date).filter((r): r is RequestRec => r.kind === 'request' && r.state !== 'refused')
}

/** WHY a cell write would be refused, in the words the person needs — or null
 *  when it would go through. The picker asks this BEFORE writing, so a refusal
 *  is always explained: `setCell` answers only true/false, and the sheet used
 *  to close on a false as though it had worked, leaving no leave and no
 *  message ([S4-BUGHUNT], 20 Sep 26). Runs the same guards `setCell` runs,
 *  never a second copy of them — the `moveProblem` idiom. */
export function cellProblem(personId: string, date: string, code: string): string | null {
  if (!warHolding(state.wars, date)) return 'That day is in no leave period.'
  if (!dayWritable(personId, date)) return date < memberToday() ? 'You can’t bid on a day before today.' : 'Bidding is closed on that day.'
  if (!canEditRow(state.role, state.viewer, personId)) return 'You can only bid on your own row.'
  const clean = code.trim().toUpperCase()
  if (isMedical(clean)) return 'Medical is filed on the Inputs page, not here.'
  if (!clean) return null
  const list = listAt(personId, date)
  /* AN OIL AWARD IS NOT A CELL CODE ([OIL-AWARD-IS-A-GRANT], 29 Sep 26): it is a ledger entry given from the day's
     +OIL panel or the OIL tracker (`setDayAward`, `grantTo`), and `setCell` refuses FO / HO — said here in the same
     breath, so a picker that asks first is never told "fine" and then silently refused (Fable's plan read F9) */
  if (clean === 'FO' || clean === 'HO') return OIL_DOOR_MSG
  if (!isBiddable(clean) || !parseCell(clean)) return 'That is not something you can bid here.'
  const portion = portionOfCode(clean)
  const replaced = liveRequestsOn(list, portion)
  if (replaced.length === 1 && replaced[0]!.code === clean) return null
  const c: Contrib = { id: 'new', kind: 'request', code: parseCell(clean)!.type, win: requestWin(clean), state: 'pending' }
  const replacedSet = new Set<WarRec>(replaced)
  const staying = list.filter(r => !replacedSet.has(r))
  const blocker = [...recContribs(staying), ...absencesAt(personId, date)].find(o => barsWrite(c, o))
  if (!blocker) return null
  if (isSickCode(blocker.code)) {
    const name = blocker.code === 'ATTC' ? 'ATT C' : blocker.code
    /* a medical recorded with HOURS says them (the absence-record re-test, W5-F4, 26 Sep 26): "That day is already
       ATT C" read as the whole day to a man looking at a morning-drawn box, when the medical ran 09:00–14:00 */
    const ws = winsOf(blocker)
    const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
    if (ws.length === 1 && !(ws[0]![0] === FULL[0] && ws[0]![1] === FULL[1]))
      return `${name} runs ${hm(ws[0]![0])}–${hm(ws[0]![1])} that day — leave can't go over a medical.`
    return `That day is already ${name} — leave can't go over a medical.`
  }
  return `That time is already taken by ${blocker.code} — clear it first.`
}

/** What the merged view shows on top at one address. */
function mainAt(personId: string, date: string): Contrib | null {
  const war = warHolding(getState().wars as MergedWar[], date) as MergedWar | undefined
  return war?.views[personId]?.[date]?.main ?? null
}

/** WHERE A BID OF THIS CODE WOULD LAND ON ONE DAY, OR NULL WHERE THE WRITE REFUSES IT OR WOULD WRITE NOTHING — the day's
 *  own checks of `setCell`, in the one body it runs (round 15, step 5; the plan's §4, "only days the leave can really
 *  reach count" — Astra's read, 7): the row is one he may change, the day is this squadron's and open for him, the code is
 *  a leave he can bid, it is not the very bid already there, and nothing the war takes no leave over holds its hours
 *  (leave or a medical — D3038). `setCell` writes only through it, and the bid windows' note asks it before it says a
 *  refused bid will be replaced (`state/refusednote.ts`), so the note and the write cannot disagree. Writes nothing. */
export function bidLanding(personId: string, date: string, code: string): { list: readonly WarRec[]; replaced: RequestRec[]; clean: string } | null {
  if (!warHolding(state.wars, date)) return null
  if (!canEditRow(state.role, state.viewer, personId)) return null
  const clean = code.trim().toUpperCase()
  if (!clean || notThisWarsDay(personId, date) || !dayWritable(personId, date) || isMedical(clean)) return null
  /* FO / HO is never a cell code: an award is given from the +OIL panel or the tracker (`cellProblem` says so) */
  if (clean === 'FO' || clean === 'HO') return null
  if (!isBiddable(clean) || !parseCell(clean)) return null
  const list = listAt(personId, date)
  const replaced = liveRequestsOn(list, portionOfCode(clean))
  // re-typing the same bid keeps whatever decision it carries
  if (replaced.length === 1 && replaced[0]!.code === clean) return null
  const c: Contrib = { id: 'new', kind: 'request', code: parseCell(clean)!.type, win: requestWin(clean), state: 'pending' }
  if (occupiedFor(c, personId, date, replaced)) return null
  return { list, replaced, clean }
}

/** Write a bid (or, for an admin, a hand-typed FO/HO credit), or clear the
 *  cell with an empty code. Returns whether anything changed. The only path
 *  that writes a request; the same guards as ever — the open day, row, and
 *  no medical from the war (owner, 13 Sep 26) — plus the step-4 occupancy
 *  rule: a bid may not land on a time a filed absence, worked time or
 *  another undecided bid already holds. */
export function setCell(personId: string, date: string, code: string, words?: ReqWords): boolean {
  if (!canEditRow(state.role, state.viewer, personId)) return false
  const clean = code.trim().toUpperCase()
  /* A7: a day that is another squadron's takes no bid here (a clear still goes — it only removes) */
  if (clean && notThisWarsDay(personId, date)) return false
  if (!clean && !dayWritable(personId, date)) {
    /* a day closed for him: only his own pending bids go (D1225) — never an award, a refused bid or anything else */
    const pend = ownPendingOnClosedDay(personId, date)
    if (!pend.length) return false
    const list = listAt(personId, date)
    const pendSet = new Set<WarRec>(pend)
    return gesture('lw.edit', () => putList(personId, date, list.filter(r => !pendSet.has(r))))
  }
  if (!dayWritable(personId, date)) return false
  if (isMedical(clean)) return false
  const list = listAt(personId, date)

  if (!clean) {
    /* clear: the requests at the address, and — for an admin — the day's OIL awards, which are ledger entries now
       ([OIL-AWARD-IS-A-GRANT]; D260: a Clear takes the award with the rest). A generated credit belongs to the
       schedule; a notice to its "OK, seen". ONE command for both stores (Fable's plan read F2). */
    const next = list.filter(r => r.kind !== 'request')
    const awards = awardIdsAt(personId, date)
    if (next.length === list.length && !awards.length) return false
    return gesture(awards.length ? 'lw.clear' : 'lw.edit', () => {
      if (next.length !== list.length) putList(personId, date, next)
      dropLedgerIds(awards)
      return true
    })
  }

  /* the day's own checks, in one body the bid windows' note asks too (`bidLanding`) */
  const landing = bidLanding(personId, date, clean)
  if (!landing) return false
  const { replaced } = landing
  /* ITS WORDS AND PAPERS (M3 5.9, 5.10): the window's remarks, till tick and documents written with the bid, in the same
     command; and A RE-TYPED BID KEEPS ITS WORDS (5.11): LL changed to OL keeps the remark and the documents of the bid it
     replaces — a new code never loses a paper */
  /* (the fresh read's 4) every document of every bid it replaces, with the window's own — a whole day typed over two halves,
     or a range with a typed remark over an existing run, never drops a paper; the words and the tick the window did not give
     are the replaced bid's */
  const old = replaced as RequestRec[]
  const had = old.flatMap(r => r.docIds ?? [])
  const papers = [...new Set([...(words?.docIds ?? []), ...had])]
  if (tooManyFiles(had, papers)) return false   // D4338: a new file past 20 stops it; the replaced bids' own never do
  const carry = requestWords({
    remarks: words?.remarks ?? old.find(r => r.remarks)?.remarks,
    till: typeof words?.till === 'boolean' ? words.till : old.find(r => typeof r.till === 'boolean')?.till,
    docIds: papers,
  })
  /* WHO PLACED IT AND WHEN (M4 8.6): minted here — but a re-typed kind on the same half is the same request and keeps the
     first stamp (the earliest of those it replaces) */
  const first = old.filter(r => typeof r.placedAt === 'number').sort((a, b) => a.placedAt! - b.placedAt!)[0]
  const stamp = first ? { ...(first.placedBy ? { placedBy: first.placedBy } : {}), placedAt: first.placedAt } : placedNow()
  const rec: RequestRec = { id: newRecId(), kind: 'request', code: clean, state: 'pending', ...carry, ...stamp }
  /* a bid written here is a placing act for the bubble's count (`actCount` — this write is no gesture of its own) */
  actSeq++
  for (const r of old) noteBecame(bidRef(r.id), bidRef(rec.id))
  const replacedSet = new Set<WarRec>(replaced)
  return putList(personId, date, [...list.filter(r => !replacedSet.has(r)), rec])
}

/** A REQUEST'S OWN WORDS AND PAPERS (owner D1210, D1226, D1150, D1159; M3 5.9, 5.10): what a bid window writes with a
 *  new bid — its remarks, its till tick (kept only where it differs from the default, D953) and its documents. */
export type ReqWords = Pick<RequestRec, 'remarks' | 'till' | 'docIds'>
/** a change to them: a key present is changed — `remarks: ''`, `till: null`, `docIds: []` take it away */
export interface ReqWordsPatch { remarks?: string; till?: boolean | null; docIds?: string[] }

/** CHANGE A HELD REQUEST'S WORDS AND PAPERS (`lw.reqmeta` — M3 5.9, 5.10): its remarks, till tick or documents, on
 *  a day open or closed (D1150 — "even after its dates are locked"; the commit lets a member's change of his own pending
 *  request's words through on a closed day, perms.ts `onlyChangesWords`, and nothing else). Gated by the row alone
 *  (`canEditRow`): his own, or an admin any. ONE request is one bid of the window — a fortnight's run, its days in a
 *  row with the same code, state and words (the same run `doorApprove` makes one leave of), takes the change on every
 *  day, so one bid carries one set of words. One command, one Undo; false where nothing changed. */
/** WHAT MAKES DAYS ONE RUN OF A BID — its kind, its state, its words, its till tick and its documents: the run a change of its
 *  words is saved across (setRequestWords) and the bid windows' "till <date>" reads (ReqWords runEnd — the fresh read's R8:
 *  the window matched fewer of them and named a last day the save then left out). */
export const reqRunKey = (r: RequestRec): string => JSON.stringify([r.code, r.state, r.remarks ?? '', r.till ?? null, r.docIds ?? []])
/** …AND WHOSE DAY IT IS (D4279): two days are one bid only while he is one squadron's on both, since a day another squadron
 *  has takes nothing from this war. Everything that groups a bid's days reads this one — the writer, the "till" date,
 *  Approvals, the whole-leave window, the grid's joined bar, his own window — so none can name a day the save leaves out.
 *  …AND WHICH PERIOD'S: one leave is the entry within its period (D1467), and an approval makes one leave a period. */
export const reqRunOn = (personId: string, date: string, r: RequestRec): string =>
  `${warHolding(state.wars, date)?.period.id ?? ''}|${awayTo(personId, date)}${reqRunKey(r)}`

/** THE DAYS ONE CHANGE OF A BID'S WORDS IS SAVED ON: this day and those in a row with it holding the same bid. */
export function bidRun(personId: string, date: string, rec: RequestRec): Array<{ date: string; rec: RequestRec }> {
  const same = reqRunOn(personId, date, rec)
  const twin = (d: string) => listAt(personId, d).find((r): r is RequestRec => r.kind === 'request' && reqRunOn(personId, d, r) === same)
  const run: Array<{ date: string; rec: RequestRec }> = [{ date, rec }]
  for (let d = addDays(date, -1), r = twin(d); r; d = addDays(d, -1), r = twin(d)) run.unshift({ date: d, rec: r })
  for (let d = addDays(date, 1), r = twin(d); r; d = addDays(d, 1), r = twin(d)) run.push({ date: d, rec: r })
  return run
}

export function setRequestWords(personId: string, date: string, recId: string, patch: ReqWordsPatch): boolean {
  if (!canEditRow(state.role, state.viewer, personId)) return false
  const rec = listAt(personId, date).find((r): r is RequestRec => r.kind === 'request' && r.id === recId)
  if (!rec) return false
  const key = reqRunKey
  const same = key(rec)
  const run = bidRun(personId, date, rec)
  const apply = (r: RequestRec): RequestRec => {
    const out: RequestRec = { ...r }
    if ('remarks' in patch) { const t = String(patch.remarks ?? '').slice(0, MAX_CARRIED_REMARK); if (t.trim()) out.remarks = t; else delete out.remarks }
    if ('till' in patch) { if (typeof patch.till === 'boolean') out.till = patch.till; else delete out.till }
    if ('docIds' in patch) { const ids = [...new Set((patch.docIds ?? []).map(String).filter(Boolean))]; if (ids.length) out.docIds = ids; else delete out.docIds }
    return out
  }
  if (key(apply(rec)) === same) return false
  if (tooManyFiles(rec.docIds ?? [], apply(rec).docIds ?? [])) return false   // D4338: nothing saved, nothing dropped
  const want = key(apply(rec))
  gesture('lw.reqmeta', () => {
    /* a day that will not take them stops the whole command: alone it is taken back and answers false (below); inside another
       command that one is taken back too, never half saved (D4279) */
    for (const p of run) {
      if (!putList(personId, p.date, listAt(personId, p.date).map(r => (r === p.rec ? apply(p.rec) : r)))) throw new CmdRefused(`lw: ${p.date} refused the bid's words`)
    }
    return true
  })
  /* (the fresh read's 6) what the store holds after the command — a command the commit refused rolled back, and says false */
  const now = listAt(personId, date).find((r): r is RequestRec => r.kind === 'request' && r.id === recId)
  return !!now && key(now) === want
}

/** Can the drag window save its words on this bid? The whole run takes the change. */
export function wordsMayGoOn(personId: string, date: string, r: RequestRec): boolean {
  if (!canEditRow(state.role, state.viewer, personId)) return false
  if (canDecide(state.role) || r.state === 'pending') return true
  /* any day of its run, not only the one dragged: the run is written whole (the narrow read, N1) */
  return bidRun(personId, date, r).every(x => dayWritable(personId, x.date))
}

/** THE DRAG WINDOW'S TYPED WORDS ON THE DAYS DRAGGED (his D1339, D1341 — 25 Oct 26: "1 remarks will apply to all that 3
 *  days"; "Replace them all"). Written on every bid of every dragged day the person may change — each bid's whole run takes
 *  them (`setRequestWords`: one entry, one remark) — in ONE command: the remark REPLACES what each held; a document ADDS to
 *  each bid's own, never taking one away (a new code never loses a paper); the till only where the window holds an
 *  explicit choice (the night's code read, R2 — the window's Document and till were dropped). An empty remark is never
 *  written: an empty box typed nothing. For anyone but an admin a refused bid on a day closed for him is passed over — the
 *  commit lets him change words there only on a pending bid, and one refusal would refuse the whole command (R3).
 *  Returns how many runs changed. */
export function setRemarksOn(cells: { personId: string; date: string }[], patch: { remarks?: string; docIds?: string[]; till?: boolean }): number {
  const t = String(patch.remarks ?? '').slice(0, MAX_CARRIED_REMARK).trim()
  const docs = (patch.docIds ?? []).map(String).filter(Boolean)
  const till = typeof patch.till === 'boolean' ? patch.till : undefined
  if (!t && !docs.length && till === undefined) return 0
  let n = 0
  gesture('lw.reqmeta', () => {
    for (const { personId, date } of cells) {
      for (const r of listAt(personId, date)) {
        if (r.kind !== 'request' || !wordsMayGoOn(personId, date, r)) continue
        const p: ReqWordsPatch = {}
        if (t && (r.remarks ?? '') !== t) p.remarks = t
        if (docs.length) { const ids = [...new Set([...(r.docIds ?? []), ...docs])]; if (ids.length !== (r.docIds ?? []).length) p.docIds = ids }
        // D953. Restoring the default must not split a run with an explicit true.
        if (till !== undefined && (r.till ?? true) !== till) p.till = till ? null : false
        if (Object.keys(p).length && setRequestWords(personId, date, r.id, p)) n++
      }
    }
  })
  return n
}
/** HOW MANY FILES A LEAVE OF THIS CODE WOULD HAVE ON THIS DAY, WHERE HIS NEW ONES MAKE THAT TOO MANY (D4338): those of every
 *  bid it would replace there — a refused bid lends none (D4097) — or of the same bid already waiting, with the ones he
 *  added. 0 where it may be placed, and where it would write nothing. */
export function tooManyIfPlaced(personId: string, date: string, code: string, added: readonly string[]): number {
  const clean = code.trim().toUpperCase()
  const live = liveRequestsOn(listAt(personId, date), portionOfCode(clean))
  const same = live.length === 1 && live[0]!.code === clean
  if (!same && !bidLanding(personId, date, clean)) return 0
  const had = live.flatMap(r => r.docIds ?? [])
  return tooManyFiles(had, [...had, ...added])
}
/** A drag window's press and the words typed with it as ONE command, one Undo (the night's code read, R1: the words, the
 *  approved leaves' words and the decision had been three commands — one Undo took the decision back and left the days'
 *  remarks replaced). The nested commands run inside it (`gesture` runs a call made while committing inline). */
export function inOneWarCommand<T>(type: 'lw.reqmeta' | 'lw.decide' | 'lw.file' | 'lw.award' | 'lw.edit' | 'lw.placeApproved', fn: () => T): T {
  return gesture(type, fn)
}

export type WarPressType = 'lw.reqmeta' | 'lw.decide' | 'lw.file' | 'lw.award' | 'lw.edit' | 'lw.placeApproved' | 'lw.clear'
export type WarPressed<T> =
  | { saved: true; out: T }
  | { saved: false; why: 'nothing'; out: T }
  | ({ saved: false; why: 'refused' } & Refusal)

/* D4240. When no day took the press, roll back its accompanying edits in both stores.
   Keep the work's own explanation in that case. A final refusal instead carries the
   command's reason (D4241). Only the owner of the command may cancel it. */
export function warPress<T>(type: WarPressType, fn: () => T, nothing: (out: T) => boolean = () => false): WarPressed<T> {
  const own = !cmdIsCommitting() && LW_READY && !LW_RESTORING
  let none = false
  let out!: T
  const answer = gestureAnswer(type, () => {
    out = fn()
    none = nothing(out)
    if (none && own) throw new CmdRefused('lw: the press did nothing — taken back whole')
  })
  if (none) return { saved: false, why: 'nothing', out }
  if (!answer.saved) return { saved: false, why: 'refused', reason: answer.reason, message: answer.message }
  return { saved: true, out }
}

/** What a range write did. `skipped` counts days it was not allowed to touch,
 *  which is a fact the person deserves rather than a silent shortfall. */
export interface RangeWrite {
  written: number
  skipped: number
  /** a Delete's: how many of the skipped days keep a leave the door would not take, and the door's reasons */
  left?: number
  why?: string[]
  /** some one day both lost something and kept something, so the two counts do not add up to days */
  part?: boolean
  stopped?: Stopped
}
/** THE LAST CHECK TOOK THE WHOLE PRESS BACK (D4240, D4241): what the writer counted on the way did not happen, so it counts
 *  nothing and hands this to the window, which stays open and says why. Inside a press that is itself one command
 *  (`warPress`) there is nothing to hand over: that command holds the answer. */
export type Stopped = Refusal

/** Write the same code across every day from `from` to `to`, inclusive (the
 *  owner's fortnight-in-one-go ask). PARTIAL BY DESIGN: a day it may not write
 *  (posted out, outside the window, already holding something the bid cannot
 *  share) is skipped and counted, the rest written. ONE gesture — one save,
 *  one undo step. */
export function setCellRange(personId: string, from: string, to: string, code: string, words?: ReqWords): RangeWrite {
  if (to < from) return { written: 0, skipped: 0 }
  const person = state.people.find(p => p.id === personId)
  const dates: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) dates.push(d)
  return writeMany(dates.map(date => ({ personId, date })), code, person ? () => person : undefined, words)
}

/* the shared body of the range and selection writers */
function writeMany(cells: { personId: string; date: string }[], code: string, who?: (id: string) => Person | undefined, words?: ReqWords): RangeWrite {
  let written = 0, skipped = 0
  const find = who ?? ((id: string) => state.people.find(p => p.id === id))
  const clearing = !code.trim()
  gesture('lw.edit', () => {
    const wasQuiet = quiet
    quiet = true
    try {
      for (const { personId, date } of cells) {
        /* clearing an EMPTY cell is neither a write nor a refusal — a loose
           delete-box sweeps up empties around the bids */
        if (clearing && !listAt(personId, date).some(r => r.kind === 'request' || r.kind === 'credit') && !awardIdsAt(personId, date).length) continue
        const person = find(personId)
        if (person && !leaveDateOk(person, date)) { skipped++; continue }
        if (setCell(personId, date, code, words)) written++
        else skipped++
      }
    } finally {
      quiet = wasQuiet
    }
    if (written > 0 && !quiet) persistNotify()
  })
  return { written, skipped }
}

/** May leave be dated on this day for this person? Before they join and after
 *  they post out are both allowed (owner, 20 Sep 26 answer C) — the day must
 *  simply be in the war. A separate question from `inSquadron`, which still
 *  keeps them out of manning. */
function leaveDateOk(_p: Person, date: string): boolean {
  return !!warHolding(state.wars, date)
}

/** Write one code across a hand-picked set of cells. `{written, skipped}` in
 *  the `setCellRange` shape. */
export function setCells(cells: { personId: string; date: string }[], code: string, words?: ReqWords): RangeWrite {
  return writeMany(cells, code, undefined, words)
}

/** D260. The outer command needs the very same award check as the Delete it wraps. */
export function clearCommandOf(cells: { personId: string; date: string }[], awardIds?: readonly string[]): 'lw.clear' | 'lw.edit' {
  const prevOnly = CLEAR_ONLY
  if (awardIds) CLEAR_ONLY = new Set(awardIds)
  try {
    return cells.some(c => awardIdsAt(c.personId, c.date).length > 0) ? 'lw.clear' : 'lw.edit'
  } finally { CLEAR_ONLY = prevOnly }
}

/** Clear a set of cells — the empty-code path of `setCells`, named so the
 *  caller (and the tests) read as delete, not "write nothing". Approved leave
 *  in the selection is REMOVED through the absence door (design §5.2
 *  `lw.removeApproved` — deliberate delete propagates and sticks), in the same
 *  gesture. */
export function clearCells(cells: { personId: string; date: string }[], awardIds?: readonly string[]): RangeWrite {
  let written = 0, skipped = 0, left = 0, part = false
  let why: string[] = []
  /* THE AWARDS IT TAKES ARE THE AWARDS ITS CONFIRM NAMED (D260; Astra's round-2 read, R2-02): a sheet passes the ids
     `awardsIn` gave its confirm, and only those go — an award given on one of these days since the confirm stays. No
     list (a caller that named none) takes the days' awards as they stand. */
  const prevOnly = CLEAR_ONLY
  if (awardIds) CLEAR_ONLY = new Set(awardIds)
  try {
  const answer = gestureAnswer(clearCommandOf(cells), () => {
    const approved = dayBatch()
    const rest: { personId: string; date: string }[] = []
    for (const c of cells) {
      const m = mainAt(c.personId, c.date)
      const leaves = warLeavesAt(c.personId, c.date)
      if (leaves.length || m?.kind === 'absence') {
        /* THE BIDS BENEATH FILED LEAVE GO TOO (the absence-record re-test, W3-F3, 26 Sep 26): a morning filed on the
           Inputs page sits ABOVE an afternoon bid (the ladder), and this asked only the top record — so the bid was
           counted "skipped, owned by Raptor" and left where it was, while Approve / Refuse / Ack in the same box already
           reached it. Taken FIRST, whoever owns the leave on top (Fable's final code read, F3: under a leave the WAR
           approved the bid stayed while the leave went — same gesture, two answers). A leave filed on the Inputs page
           itself stays (it is the Inputs page's); a war-approved one goes by the door, which reads the Input by id. */
        /* …AND THE AWARD BESIDE IT (owner, D260, 27 Sep 26 — "removes everything in the block, awards included"): an
           award flags no leave day (N13), so a day may hold a leave and an award together, and asking only the top
           record left the award behind whichever kind of leave was on top. The awards go by the same door as a Clear
           (the admin's own records; `awardsIn` names them in the confirm first). */
        const reqs = clearRequestsAt(c.personId, c.date, true)
        /* (what went beside a leave that has to stay is still something that went: the day is both) */
        if (leaves.length) approved.add(c.personId, c.date, leaves, reqs)
        else {
          if (reqs) written++
          /* A LEAVE THE WAR APPROVED THAT STAYS IS SAID (Fable's D260 scenarios, S18): a member's delete leaves it (he
             changes it on the Inputs page — D1166), and when the award or bid beside it went the day counted only as
             "deleted" — the sheet closed as though the leave had gone too. Leave filed on the Inputs page staying is by design and counts as nothing
             (W3-F3). */
          if (!reqs || m?.lw) skipped++
        }
      } else rest.push(c)
    }
    const r = writeMany(rest, '')
    written += r.written; skipped += r.skipped
    if (approved.items.length) {
      why = [...new Set(DOOR?.removeApproved(approved.items).why ?? [])]
      const d = approved.count()
      written += d.gone; skipped += d.left; left = d.left; part = d.part
    }
  })
  if (!answer.saved) return { written: 0, skipped: cells.length, stopped: { reason: answer.reason, message: answer.message } }
  } finally { CLEAR_ONLY = prevOnly }
  return { written, skipped, ...(left && why.length ? { left, why, ...(part ? { part } : {}) } : {}) }
}

/** Remove the undecided / decided REQUESTS at one address — the bid beneath an absence the war does not own (W3-F3) —
 *  and, with `awards`, the admin's hand-given OIL awards there too (D260; the same records a Clear takes, `setCell`).
 *  The same gates as every cell write. True when something was removed. */
function clearRequestsAt(personId: string, date: string, awards = false): boolean {
  if (!canEditRow(state.role, state.viewer, personId)) return false
  if (!dayWritable(personId, date)) {
    /* closed for him: his own pending bids only (D1225) */
    const pend = ownPendingOnClosedDay(personId, date)
    const pendSet = new Set<WarRec>(pend)
    return pend.length > 0 && putList(personId, date, listAt(personId, date).filter(r => !pendSet.has(r)))
  }
  const list = listAt(personId, date)
  const next = list.filter(r => r.kind !== 'request')
  const ids = awards ? awardIdsAt(personId, date) : []
  if (next.length === list.length && !ids.length) return false
  if (next.length !== list.length) putList(personId, date, next)
  dropLedgerIds(ids)
  return true
}

/* THE AWARDS A CLEAR MAY TAKE ([OIL-AWARD-IS-A-GRANT], 29 Sep 26). An award is a ledger entry drawn on its day, so the
   clearing doors ask the ledger (`awardsAt`), never the war's records: the admin's (N11 — a member's clear takes none),
   narrowed while a sheet's confirmed Delete runs to the awards its confirm named (CLEAR_ONLY — R2-02). */
let CLEAR_ONLY: ReadonlySet<string> | null = null
function awardIdsAt(personId: string, date: string): string[] {
  /* a day inside a war — the grid's clears never reach any other, and a tracker award dated in no war is on no cell
     to clear (Fable's final read, F2) */
  if (!warHolding(state.wars, date)) return []
  if (state.role !== 'admin') return []
  return awardsOnDay(personId, date).filter(e => !CLEAR_ONLY || CLEAR_ONLY.has(e.id)).map(e => e.id)
}
/** Take ledger entries by id — inside the caller's command (a clear's gesture), never a command of its own, so a
 *  clear that takes a bid and an award is ONE undo step (Fable's plan read F2). */
function dropLedgerIds(ids: readonly string[]): boolean {
  if (!ids.length) return false
  const drop = new Set(ids)
  const ledger = state.ledger.filter(e => !drop.has(e.id))
  if (ledger.length === state.ledger.length) return false
  state = withCurrent({ ...state, ledger })
  if (!quiet) persistNotify()
  return true
}

/** THE OIL AWARDS A CLEAR OF THESE DAYS WOULD TAKE (owner, D260, 27 Sep 26: "the confirm names each award first").
 *  A dragged block's Delete, the bid sheet's Clear and its range Clear all remove the awards on the days they clear —
 *  and each used to do it silently (the absence-record re-test, AB1, AB2). The confirms read THIS before anything goes,
 *  so what they name is exactly what the clear takes: the same gates as `setCell` (the open day / row, a day in a
 *  war) and the same records (an admin's hand-given credit — a member's clear takes none, and the schedule's own credit
 *  is never cleared). In the cells' order; `days` is what each is worth (`creditWorth`). */
export function awardsIn(cells: readonly { personId: string; date: string }[]): Array<{ id: string; personId: string; date: string; code: 'FO' | 'HO'; days: number }> {
  const out: Array<{ id: string; personId: string; date: string; code: 'FO' | 'HO'; days: number }> = []
  for (const { personId, date } of cells) {
    if (!warHolding(state.wars, date)) continue
    if (!dayWritable(personId, date) || !canEditRow(state.role, state.viewer, personId)) continue
    /* the AMOUNT is what an award is worth — never worked back from its FO / HO label (Astra's plan read F05) */
    for (const e of awardIdsAt(personId, date).map(id => state.ledger.find(x => x.id === id)!)) {
      out.push({ id: e.id, personId, date, code: e.amount === 0.5 ? 'HO' : 'FO', days: e.amount })
    }
  }
  return out
}

/** THE OIL AWARDS DRAWN ON ONE DAY — ledger entries, the one kind of hand-given OIL ([OIL-AWARD-IS-A-GRANT], D402).
 *  What a screen asks; the amount is the worth. */
export function awardsOnDay(personId: string, date: string): readonly LedgerEntry[] {
  syncAwardIndex(state.ledger)     // the index follows the ledger on every read — a writer may have just changed it
  return awardsAt(personId, date)
}

/** One OIL credit on a day, as every sheet reads it back — the schedule's own (`award` false) or an award (true). The
 *  amount is the worth; `enteredName` is who entered an award, by his LIVE callsign (D200 (2)), else the approver
 *  typed at the time. */
export interface OilShown {
  id: string
  award: boolean
  code: 'FO' | 'HO'
  days: number
  note?: string
  givenBy?: string
  via?: 'schedule' | 'input'
  spans?: Array<[number, number]>
  enteredName?: string
  enteredAt?: string
  /** an HO's half of the day (owner, D1164) — an award's as picked, the schedule's where its work fell; absent on an FO */
  half?: Half
}
/** Every OIL credit on one day — the schedule's first, then each award (ONE reader for the tap list, the bid sheet and
 *  the member's own award sheet, so none can see a different set — [OIL-AWARD-IS-A-GRANT]). */
export function oilOnDay(personId: string, date: string): OilShown[] {
  const out: OilShown[] = []
  for (const r of listAt(personId, date)) {
    if (r.kind !== 'credit') continue
    const half = creditHalf(r)
    out.push({ id: r.id, award: false, code: r.code, days: creditWorth({ code: r.code, auto: true }), ...(r.note ? { note: r.note } : {}), ...(r.via ? { via: r.via } : {}), ...(r.spans ? { spans: r.spans } : {}), ...(half ? { half } : {}) })
  }
  for (const e of awardsOnDay(personId, date)) out.push(awardShown(e))
  return out
}
export function awardShown(e: LedgerEntry): OilShown {
  const name = (e.enteredBy && state.people.find(p => p.id === e.enteredBy)?.callsign) || e.approvedBy
  const half = awardHalf(e)
  return {
    id: e.id, award: true, code: e.amount === 0.5 ? 'HO' : 'FO', days: e.amount,
    ...(e.reason ? { note: e.reason } : {}), ...(e.givenBy ? { givenBy: e.givenBy } : {}),
    ...(name ? { enteredName: name } : {}), ...(e.enteredAt ? { enteredAt: e.enteredAt } : {}),
    ...(half ? { half } : {}),
  }
}

/** THE HALF AN HO GIVEN ON THIS DAY TAKES UNLESS THE ADMIN PICKS (owner, D1164): the other half beside a half-day box,
 *  else the morning (`freeHalfFor`). What the +OIL panel and the OIL tracker's form open on, and what a write that
 *  names no half stores. `exceptId` leaves out the award being changed. */
export function defaultAwardHalf(personId: string, date: string, exceptId?: string): Half {
  return freeHalfFor(viewAt(personId, date)?.all ?? [], exceptId)
}
/* a half a caller passed, kept only when it is one — anything else is "none picked" */
const pickedHalf = (h: unknown): Half | undefined => (h === 'am' || h === 'pm' ? h : undefined)

/** THE APPROVED LEAVE THIS PERSON MAY TAKE OR SEND BACK ON ONE DAY, each by its own id (round 15's redesign, R5; his D260
 *  "removes everything in the block"): a morning and an afternoon approved apart are two, and one beside something filed on
 *  the Inputs page is that one alone. The block's Delete and Refuse, and the two questions that draw their buttons, all read
 *  it. It once wanted exactly one absence on the day, so two approved halves were never taken and nothing said so. Never the
 *  day's top record: over an approved morning that may be an afternoon filed on the Inputs page. */
function warLeavesAt(personId: string, date: string): Contrib[] {
  /* NOTHING IS FROZEN NOW (D1177, 21 Oct 26 — the stages went, the published stage with them; D418 narrowed: "the
     admin decides bids at any time"). The 21 Sep 26 rule "approved and published is finished paperwork" lived here,
     ONE seat for the five directions the war reaches an approved leave from (the tap list, the bulk decision, a bulk
     clear, a drag-move, a single move); with no published stage the admin may put back, move or delete a leave the war
     approved at any time, and a member changes his own on the Inputs page (D1166). Still one seat, still asked only
     about a leave the WAR approved. */
  return absencesAt(personId, date).filter(a => absenceMovable(personId, date, a.id))
}

/** …AND THOSE A REFUSE OF THE DAY SENDS BACK TO A REQUEST, in the order they start (where one stops another, D4510, the earlier goes):
 *  none while the day shows a bid, since the decision is that bid's. */
function putBackAt(personId: string, date: string): Contrib[] {
  if (liveRequestsOn(listAt(personId, date), 'full').length || mainAt(personId, date)?.kind === 'request') return []
  return warLeavesAt(personId, date).sort((a, b) => winsOf(a)[0]![0] - winsOf(b)[0]![0])
}
/** WHAT A REFUSE OF THESE DAYS WOULD SEND BACK, asked before anything is written (D4338: a bid holds 20 files, so a leave
 *  holding more must be told first). Leaves the door itself would refuse are left out: its own reason is the one to say. */
export function putBackOn(cells: readonly { personId: string; date: string }[]): Array<{ personId: string; date: string; iid: string }> {
  const items = cells.flatMap(({ personId, date }) => putBackAt(personId, date).map(a => ({ personId, date, iid: a.id })))
  const whys = DOOR?.putBackWhys?.(items.map(it => ({ ...it, to: 'refused' })), false)
  return items.filter((_, i) => !whys?.[i])
}

/* A DAY'S APPROVED HALVES HANDED TO THE ABSENCE DOOR, asked again of the day once the door has run. IN DAYS, as a Delete has
   always counted: `gone`, some of what was handed over has left it, or something beside it went already (`took`); `left`,
   some still stands (a day may be both). IN LEAVES, as a decision counts (D4410): `leavesGone`, `leavesLeft` — two halves of
   one day are two. A leave stands by its own id or as the piece of it that kept the day: one from Wednesday to Friday, its Thursday
   refused and its Friday stopped, holds the Friday under a new id, and was counted as gone, so nobody was told it stayed (24 Dec 26). */
function dayBatch() {
  const items: Array<{ personId: string; date: string; iid: string }> = []
  const days = new Map<string, { personId: string; date: string; ids: Set<string>; took: boolean }>()
  return {
    items,
    add(personId: string, date: string, leaves: readonly Contrib[], took = false) {
      const key = `${personId}|${date}`
      if (days.has(key)) return
      days.set(key, { personId, date, ids: new Set(leaves.map(a => a.id)), took })
      for (const a of leaves) items.push({ personId, date, iid: a.id })
    },
    count(): { gone: number; left: number; leavesGone: number; leavesLeft: number; part: boolean } {
      let gone = 0, left = 0, leavesGone = 0, leavesLeft = 0, part = false
      const cmd = activeEnvelope()
      for (const { personId, date, ids, took } of days.values()) {
        const there = new Set(absencesAt(personId, date).map(a => inputRef(a.id)))
        const still = [...ids].filter(id => there.has(inputRef(id)) || (cmd && becameIn(cmd, inputRef(id), r => there.has(r)).length > 0)).length
        const went = took || still < ids.size
        leavesGone += ids.size - still
        leavesLeft += still
        if (went) gone++
        if (still) left++
        if (went && still) part = true
      }
      return { gone, left, leavesGone, leavesLeft, part }
    },
  }
}

/** Decide a set of cells at once — ADMIN ONLY, at any time (`canDecide`; D1177). Each cell acts on what it DISPLAYS (design §18 OA3-001): a
 *  shown request is decided (approving turns it into an Input through the
 *  door), a shown war-approved leave is un-approved back into a request. One
 *  gesture, one envelope; a cell with nothing decidable is skipped. */
/** "APPROVE WHAT I ENTER" (owner D1147, D1186, D1187; M3 5.5): an admin places leave and it is approved as it is placed —
 *  ONE command, ONE Undo (`lw.placeApproved`). The write is the store's own (`writeMany` — every refusal stays the one
 *  rule: closed days, posted out, occupied); then exactly the requests it left of that code on those days go through the
 *  absence door's approve, as a Decide's Approve does. A day the approval refuses (a locked week, leave or a medical
 *  already there) keeps its bid, pending, and is returned in `pending` for the window to name — never a whole failure. */
/* `why` — the door's reasons for the days kept pending ("He posted out on 1 Mar: refuse or delete it"), so the windows say
   what Approvals says, never a guess (the fixes' round 2, R2-4) */
/* D4240. `placed` counts bids this press wrote. `written` also counts matching pending bids already there. `changed` is what
   a window may call written: the days it placed or approved, never a bid that was waiting and still is. */
export function placeApproved(cells: { personId: string; date: string }[], code: string, words?: ReqWords, tick: boolean | undefined = words?.till): { written: number; changed: number; placed: number; skipped: number; approved: number; pending: Array<{ personId: string; date: string }>; why: string[]; whyBy: WhyOf[] } {
  const clean = code.trim().toUpperCase()
  /* (D4338: a new file past 20 on any of these days and none is placed or approved, never one approved without it) */
  if (!canDecide(state.role) || !clean || cells.some(c => tooManyIfPlaced(c.personId, c.date, clean, words?.docIds ?? []))) return { written: 0, changed: 0, placed: 0, skipped: cells.length, approved: 0, pending: [], why: [], whyBy: [] }
  let written = 0, changed = 0, placed = 0, skipped = 0, approved = 0
  let why: string[] = []
  let whyBy: WhyOf[] = []
  const pending: Array<{ personId: string; date: string }> = []
  gesture('lw.placeApproved', () => {
    const portion = portionOfCode(clean)
    /* (the fresh read's 2) a day already holding this very pending bid: re-typing it writes nothing (setCell keeps it), so it
       is not "not written" — it is approved with the rest, and carries the window's words */
    const held = cells.filter(c => liveRequestsOn(listAt(c.personId, c.date), portion).some(r => r.code === clean && r.state === 'pending'))
    const w = writeMany(cells, clean, undefined, words)
    placed = w.written
    written = placed + held.length; skipped = Math.max(0, w.skipped - held.length)
    if (words) for (const c of held) {
      if (notThisWarsDay(c.personId, c.date)) continue   // the approval below says whose the day is
      const r = liveRequestsOn(listAt(c.personId, c.date), portion).find(x => x.code === clean && x.state === 'pending')
      if (r) setRequestWords(c.personId, c.date, r.id, { ...(words.remarks ? { remarks: words.remarks } : {}), ...(typeof words.till === 'boolean' ? { till: words.till } : {}), ...(words.docIds?.length ? { docIds: [...new Set([...(r.docIds ?? []), ...words.docIds])] } : {}) })
    }
    const toApprove: Array<{ personId: string; date: string; recId: string }> = []
    for (const { personId, date } of cells) {
      for (const r of liveRequestsOn(listAt(personId, date), portion)) {
        if (r.code === clean && r.state === 'pending') toApprove.push({ personId, date, recId: r.id })
      }
    }
    if (!toApprove.length) return
    /* (`tick`: the choice itself — a bid's own words keep no tick turned back on, D953) */
    const chose = typeof tick === 'boolean' ? { till: tick } : undefined
    const r = DOOR ? DOOR.approve(toApprove, chose) : { done: 0, skipped: toApprove.length, why: [] as string[] }
    approved = r.done
    why = [...new Set(r.why)]
    whyBy = whyByMan(('whyOf' in r && r.whyOf) || [])
    for (const a of toApprove) {
      if (liveRequestsOn(listAt(a.personId, a.date), portion).some(x => x.id === a.recId)) pending.push({ personId: a.personId, date: a.date })
    }
    changed = placed + held.filter(c => !pending.some(p => p.personId === c.personId && p.date === c.date)).length
  })
  return { written, changed, placed, skipped, approved, pending, why, whyBy }
}

/** FILED STRAIGHT (his D1318 — "OD and course doesnt need an approval, its directly approved like an input. it can go
 *  anytime. member can file it too. dont need document"; round 2, [LW-FILE-OD-CRS]). A course or an
 *  overseas duty placed on the war stands at once as the input it is: no bid, nothing to
 *  approve, on ANY day the war holds — open for bidding or not, a day before today too, as the Inputs page allows — by a
 *  member on his own row or an admin on any (`canEditRow`). ONE command, one Undo (`lw.file`); the absence door writes
 *  the Inputs, through the Inputs door's own rules. */
export const FILED_STRAIGHT: readonly string[] = ['CSE', 'OD', 'OTH', 'ATCH']
/* …AND AN OTHER, STRAIGHT UNDER UNAVAILABLE (his D1365, 25 Oct 26 — "The leave war OTH goes directly to unavailable. If the
   user wants to change the timing instead of AM PM, it can be changed in the inputs section"; D1356, in UNA's place): an
   admin's, from the bid window's ⋯, on the window's Duration — whole day, AM or PM — with its words; filed as the Inputs
   page's "Other" under the schedule's Unavailable list, so it counts him out (1 or 0.5). A course and an overseas duty
   still take no half (D1350).
   …AND AN ATTACH (his D1378–D1380, 25 Oct 26 — "Yes all as recommended"): straight under Unavailable too (D1374), on the
   window's Duration as an Other, by an admin or a member on his own row (`canEditRow`), as a course or an overseas duty
   (D1318); where he is attached (its "To") is added on the Inputs page. */
export function fileStraight(cells: { personId: string; date: string }[], code: string, words?: ReqWords, portion: Portion = 'full'): { done: number; skipped: number; why: string[] } {
  const clean = code.trim().toUpperCase()
  if (!FILED_STRAIGHT.includes(clean)) return { done: 0, skipped: cells.length, why: [] }
  if (clean === 'OTH' && !canDecide(state.role)) return { done: 0, skipped: cells.length, why: [] }
  const filed = clean === 'OTH' || clean === 'ATCH' ? formatCell({ type: clean, portion }) : clean
  const ok = cells.filter(c => !!warHolding(state.wars, c.date) && canEditRow(state.role, state.viewer, c.personId))
  let out = { done: 0, skipped: cells.length - ok.length, why: [] as string[] }
  if (!ok.length || !DOOR) return { ...out, skipped: cells.length }
  /* WHAT THE STORE HOLDS AFTER THE COMMAND (the fix read of the reshape — fable-3 F2 (c); `setRequestWords`' way): a filing
     the commit gate refused rolled back, and the door's own count still said "filed" — the window closed on nothing. The
     days that hold the kind now and did not before are what was filed; fewer than the door counted is a refusal. */
  const bare = filed.replace(/\*/g, ''), half = filed.startsWith('*') ? 'am' : filed.endsWith('*') ? 'pm' : 'full'
  const holds = (c: { personId: string; date: string }) => absencesAt(c.personId, c.date)
    .some(o => o.code === bare && (half === 'full' || (half === 'am' ? o.win[0] <= 720 : o.win[1] >= 721)))
  const keyOf = (c: { personId: string; date: string }) => `${c.personId}|${c.date}`
  const had = new Set(ok.filter(holds).map(keyOf))
  gesture('lw.file', () => {
    const r = DOOR!.file(ok, filed, words)
    out = { done: r.done, skipped: out.skipped + r.skipped, why: r.why }
  })
  const landed = new Set(ok.filter(c => !had.has(keyOf(c)) && holds(c)).map(keyOf)).size
  if (landed < out.done) out = { done: landed, skipped: cells.length - landed, why: out.why }
  if (out.done > 0) lastFiled = { kind: clean as 'CSE' | 'OD' | 'OTH' | 'ATCH', at: actSeq }
  return out
}

/* `why` — the rules' reasons for what the door skipped ("He posted out on 1 Mar: refuse or delete it"), so a bid window says
   what Approvals says (the fixes' M5); `refused` — how many of the skipped the rules refused with a reason, apart from
   the days with nothing to decide (round 2, R2-5: the drag window put the reason against every skipped day). What is decided
   or refused is counted in LEAVES, never days (D4410): a morning and an afternoon of one day are two. A day with nothing to
   decide is one skipped, and a day already approved one `already` */
export function setBidStates(cells: { personId: string; date: string }[], bid: BidState, chose?: { till?: boolean }): { decided: number; skipped: number; already: number; why: string[]; refused: number; whyBy: WhyOf[]; part?: boolean; stopped?: Stopped } {
  const nothing = { decided: 0, skipped: cells.length, already: 0, why: [], refused: 0, whyBy: [] }
  if (!canDecide(state.role)) return nothing
  const why: string[] = []
  const whyOf: WhyOf[] = []
  /* `already` (the absence-record re-test, AB7, 26 Sep 26 — Fable F7, reproduced by W3): an Approve over a leave that
     was ALREADY approved changes nothing, and it was counted as "decided" — "3 decided" for two changes. */
  let decided = 0, skipped = 0, already = 0, refused = 0, part = false
  const answer = gestureAnswer('lw.decide', () => {
    const toApprove: Array<{ personId: string; date: string; recId: string }> = []
    const toUnapprove = dayBatch()
    /* each leave by its day and its own id; the days beside them only to tell a day that is both (`part`) */
    const done = new Set<string>(), still = new Set<string>(), doneDays = new Set<string>(), stillDays = new Set<string>()
    const tally = (did: boolean, personId: string, date: string, recId: string) => {
      const day = `${personId}|${date}`
      if (did) { done.add(`${day}|${recId}`); doneDays.add(day) } else { still.add(`${day}|${recId}`); stillDays.add(day) }
    }
    const wasQuiet = quiet
    quiet = true
    let wrote = false
    try {
      for (const { personId, date } of cells) {
        const m = mainAt(personId, date)
        /* A DAY MAY HOLD BOTH: a filed afternoon leave shows on top of a
           morning bid nobody has decided (the ladder puts an absence above a
           request). Decide the UNDECIDED BID first — it is what a decision is
           for — instead of reading the day as "already approved" and reporting
           a decision that never happened (probe, 20 Sep 26). The tap list
           already acts per record; this is the drag / bulk path. */
        const live = liveRequestsOn(listAt(personId, date), 'full')
        /* (a refused half beside an approved one is on the day too, though the approved is what the day shows: Approve takes it, D4410) */
        if (live.length || m?.kind === 'request' || (bid === 'approved' && listAt(personId, date).some(r => r.kind === 'request'))) {
          /* NO BID WAITS, SO THE REFUSED ONES ARE WHAT IS DECIDED: every half of the day, not only the one on top (a morning
             and an afternoon refused together were approved one of two, and the other was left without a word). Two on the
             same hours cannot both stand: the top one is taken. */
          const bids = live.length ? live : listAt(personId, date).filter((r): r is RequestRec => r.kind === 'request')
            .sort((a, b) => Number(b.id === m?.id) - Number(a.id === m?.id))
            .filter((r, i, all) => !all.slice(0, i).some(x => overlaps(requestWin(x.code), requestWin(r.code))))
          for (const r of bids) {
            if (bid === 'approved') { toApprove.push({ personId, date, recId: r.id }); continue }
            const did = decideRequest(personId, date, r.id, bid)
            tally(did, personId, date, r.id)
            if (did) { wrote = true; continue }
            const stop = stopWhy(personId, date, r, bid)
            if (stop) { why.push(stop); whyOf.push({ personId, why: stop }) }
          }
          continue
        }
        const leaves = putBackAt(personId, date)
        if (!leaves.length) skipped++
        else if (bid === 'approved') already++                        // already approved: nothing to do, and not a decision (AB7)
        else toUnapprove.add(personId, date, leaves)
      }
    } finally {
      quiet = wasQuiet
    }
    if (wrote && !quiet) persistNotify()
    if (toApprove.length) {
      const r = DOOR ? DOOR.approve(toApprove, chose) : { done: 0, skipped: toApprove.length, why: [] }
      why.push(...r.why); whyOf.push(...(('whyOf' in r && r.whyOf) || []))
      for (const { personId, date, recId } of toApprove) tally(!listAt(personId, date).some(x => x.id === recId), personId, date, recId)
    }
    decided += done.size; skipped += still.size
    part = [...doneDays].some(k => stillDays.has(k))
    refused = Math.min(why.length, still.size)
    if (toUnapprove.items.length) {
      const r = DOOR ? DOOR.decideApproved(toUnapprove.items, bid as RequestState, true) : { done: 0, skipped: toUnapprove.items.length, why: [] }
      const d = toUnapprove.count()
      part ||= d.part
      decided += d.leavesGone; skipped += d.leavesLeft; refused += Math.min(r.why.length, d.leavesLeft)
      why.push(...r.why); whyOf.push(...(('whyOf' in r && r.whyOf) || []))
    }
  })
  if (!answer.saved) return { ...nothing, stopped: { reason: answer.reason, message: answer.message } }
  return { decided, skipped, already, why: [...new Set(why)], refused, whyBy: whyByMan(whyOf), ...(part ? { part } : {}) }
}

/** Record a decision on one cell — the single-cell sibling of `setBidStates`,
 *  with the same gate and the same "act on what is shown" rule. */
export function setBidState(personId: string, date: string, bid: BidState): void {
  setBidStates([{ personId, date }], bid)
}

/** Set the state of ONE request by its id (the tap list acts per record).
 *  Approving goes through the door; the rest is a plain edit. */
export function decideRequestById(personId: string, date: string, recId: string, bid: BidState): boolean | string {
  if (!canDecide(state.role)) return false
  if (bid === 'approved') {
    /* an Approve the rules refuse answers with their reason — "He posted out on 1 Mar: refuse or delete it", a locked week —
       so the day's list says what Approvals says, never a guess (the fixes' M5, D1436) */
    return gesture('lw.decide', () => {
      if (!DOOR) return false
      const r = DOOR.approve([{ personId, date, recId }])
      return r.done > 0 ? true : (r.why[0] ?? false)
    })
  }
  if (gesture('lw.decide', () => decideRequest(personId, date, recId, bid))) return true
  /* …and a refusal or a send-back that is stopped says why, as Approvals says it (W2-F3; the walk of 25 Dec 26, W1-1 step 6: "Couldn’t
     change that" was all it said of a refused bid whose time another leave holds) */
  const r = listAt(personId, date).find((x): x is RequestRec => x.kind === 'request' && x.id === recId)
  return (r && stopWhy(personId, date, r, bid)) ?? false
}

/* ---- APPROVALS' ONE WRITER (the overhaul's M4, 8.3 and 8.5 — D1361, D1330, D1421; the red team's A4 and B8) ----------
   A line of the Approvals list is one request as the grid treats it — the days placed together (D1339, D1346) — and a
   press decides the whole line: Approve, Refuse, a second tap on the lit button (back to pending), or Approve all (every
   line shown, ONE command, one Undo). None of the older writers takes a mixed list and answers per line, and each meets
   two faults the list cannot live with (the survey, §3): a record not found is skipped in silence, and a refusal the
   inner Inputs write meets rolls back the WHOLE outer command — one bad line sank every other.
   So every line is checked FIRST — the state it was drawn from (B8: "Already refused by Hex", "No longer there"), the
   clash rules, the locked week or a deletion (D4242) — and only lines that pass are
   written, in one command; a
   line that fails says why and is left exactly as it was. A decision reaches the war that holds each date (`listAt`), so
   a request in another period is decided in its own war. Each line answers with the parts it now has: approving turns a
   request into an Input and a put-back mints a new request, so the list follows the new ids and its own second tap is
   never read as stale (the fresh read's finding 2). */
export type DecideTo = 'approved' | 'refused' | 'pending'
/** one day of a line as it was drawn: a request (by id, in its state) or, once approved, the leave it became (an Input id).
 *  `code` is the request's notation (LL, *LL, LL*) — the half it takes, so a day whose OTHER half holds war-approved leave
 *  is never mistaken for this line's (the fixes' M1). */
export interface DecidePart { date: string; recId?: string; iid?: string; code?: string; state: 'pending' | 'refused' | 'approved' }
export interface DecideLine { personId: string; parts: DecidePart[]; to: DecideTo }
export type DecideOutcome =
  | { kind: 'done'; parts: DecidePart[] }
  /** the rules refused it (a clash, a locked week, a man posted out): the line stays as drawn, its reason in red */
  | { kind: 'refused'; why: string }
  /** drawn from a state since changed — deleted, moved, or decided by someone else (B8) */
  | { kind: 'stale'; why: string }

const csOf = (id: string | undefined): string =>
  (id && (state.people.find(p => p.id === id)?.callsign || state.postOuts[id]?.callsign || state.persLabels[id])) || ''
const shortDay = (iso: string): string => {
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return `${DOW[new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))).getUTCDay()]} ${+iso.slice(8, 10)} ${MON[+iso.slice(5, 7) - 1]}`
}
/** The tag reads "posted out" when the date comes. D4242 keeps that date
 *  separate from the deletion that stops approval (sync.ts postingOutWhy). */
export function postedOutBy(personId: string): string | null {
  const w = state.postOuts[personId] || state.people.find(p => p.id === personId)
  if (!w) return null
  if (w.gone) return 'gone'
  if (w.to && addDays(w.to, 1) <= memberToday()) return w.to
  return null
}

/* the leave the war approved for him on that day, by Input id — what an approved part is */
const warLeaveOn = (personId: string, date: string, iid?: string) =>
  absencesAt(personId, date).find(c => c.kind === 'absence' && !!c.lw && isLeaveCode(c.code) && (iid === undefined || c.id === iid))
/* …and, with no id, the war-approved leave on the HALF a request takes (the fixes' M1 — both code reads, 28 Oct 26). A day
   may hold two halves of war-approved leave, and the day's absences follow the Inputs' order, so "the first leave that day"
   was the older, OTHER half's: Approve re-keyed the line to it, and the second tap or Refuse then put back or refused leave
   approved days before. With the request's code the half is known; without it (a line drawn by an older page) the day
   alone is all there is to go on. */
const warLeaveFor = (personId: string, date: string, code: string | undefined) =>
  code === undefined
    ? warLeaveOn(personId, date)
    : absencesAt(personId, date).find(c => c.kind === 'absence' && !!c.lw && isLeaveCode(c.code) && overlaps(c.win, requestWin(code)))

const alreadyRefused = (r: RequestRec): string => `Already refused by ${csOf(r.decidedBy) || 'an admin'}`
/** WHY A REFUSED BID CANNOT GO BACK TO WAITING, null where it can: it must not share its half with another undecided bid, nor land on a
 *  time taken since (two entries the rules keep apart — D4069, D4093) */
function backWhy(personId: string, date: string, r: RequestRec): string | null {
  const list = listAt(personId, date), rest = list.filter(x => x.id !== r.id)
  if (liveRequestsOn(rest, portionOfCode(r.code)).length) return `${shortDay(date)} holds another bid at that time — decide it first`
  const back: Contrib = { id: r.id, kind: 'request', code: parseCell(r.code)!.type, win: requestWin(r.code), state: 'pending' }
  return occupiedFor(back, personId, date, list.filter(x => x.id === r.id)) ? `${shortDay(date)} is now taken at that time — clear it first` : null
}
/** WHY A REFUSE, OR A SEND-BACK TO WAITING, WOULD LEAVE THIS BID AS IT IS, null where it goes (an Approve asks the door, `approveWhy`): the
 *  one answer of Approvals, the day's list, the one-day window and the drag window. The last two had none, and told him of a waiting bid
 *  that "a decision needs a bid" (the walk of 25 Dec 26, W6b-3) */
function stopWhy(personId: string, date: string, r: RequestRec, to: BidState): string | null {
  if (r.state === to) return to === 'refused' ? alreadyRefused(r) : null
  /* A DAY NOW ANOTHER SQUADRON'S TAKES ONLY REMOVALS (A7, his D2243 Q3), said in the app's generic words (no ruling gives others) */
  if (notThisWarsDay(personId, date)) return NOT_SAVED
  return to === 'pending' ? backWhy(personId, date, r) : null
}

/** what became of a part since it was drawn, or null when it stands as drawn (B8) */
function staleWhy(personId: string, p: DecidePart): string | null {
  if (p.state === 'approved') {
    const leave = p.iid && warLeaveOn(personId, p.date, p.iid)
    if (leave && (p.code === undefined || notation(leave.code, leave.win) === p.code)) return null
    /* (a request back on the line's own half — the other half's bid is another line's) */
    const back = listAt(personId, p.date).find((r): r is RequestRec => r.kind === 'request' && (p.code === undefined || overlaps(requestWin(r.code), requestWin(p.code))))
    if (back) return back.state === 'refused' ? alreadyRefused(back) : 'Already put back to pending'
    return 'No longer there'
  }
  const rec = listAt(personId, p.date).find((r): r is RequestRec => r.kind === 'request' && r.id === p.recId)
  if (rec) {
    if (rec.state === p.state) return p.code === undefined || p.code === rec.code ? null : 'No longer there'
    if (rec.state === 'refused') return alreadyRefused(rec)
    return 'Already put back to pending'
  }
  /* gone from that day: approved there by someone else, moved to another day, or deleted — "approved" only where the
     leave stands on the request's own half (M1) */
  const leave = warLeaveFor(personId, p.date, p.code)
  if (leave) { const by = DOOR?.approvedBy?.(leave.id); return `Already approved${by ? ` by ${by}` : ''}` }
  for (const w of state.wars) for (const [d, list] of Object.entries(w.recs[personId] ?? {})) {
    if (list.some(r => r.id === p.recId)) return `Moved to ${shortDay(d)}`
  }
  return 'No longer there'
}

/* ---- A LEAVE OF SEVERAL DAYS, OPENED WHOLE (his D1448, D1461 — 28 Oct 26; [LW-WHOLE-LEAVE-WINDOW]) --------------------
   A tap on any day of a leave of several days opens the bid window on the whole leave. "The leave" is the ONE entry the app
   already knows, so the window, the grid's joined bar (MatrixRows.tsx entryKey) and the Approvals list's line
   (approvals.ts linesOfWar) can never disagree on it:
   · a bid, pending or refused — the days in a row holding a request with the same run key (`reqRunKey`: its kind, state,
     words, till tick and documents), found from the day's ONE request (a day holding two opens the day's list);
   · a leave the war approved — the days in a row holding the same Input (one id), the war's own (`lw`), a leave code;
   · within the period holding the day tapped — the Approvals list draws a line per period, and the grid shows one period.
   Leave filed on the Inputs page is not one of these (its read-only window), nor a course or any other commitment. One day
   is no run: the window opens as built. A pure read — nothing is written. */
export interface LeaveRun {
  /** 'held': an entry filed on the Inputs page (`heldRunAt` — his D1563, D1565): no records of the war's own, so nothing
   *  to decide, move or delete — what "All" widens there is only what is added over it */
  kind: 'request' | 'absence' | 'held'
  from: string
  to: string
  dates: string[]
  /** the leave's own records, one a day — what Move carries (`movableRecords(cells, only)`) and Delete takes */
  recs: MoveRec[]
  /** the leave as one Approvals line — what Approve and Refuse decide (`decideRequests`) */
  parts: DecidePart[]
  state: 'pending' | 'refused' | 'approved'
}
export function leaveRunAt(personId: string, date: string): LeaveRun | null {
  const war = warHolding(state.wars, date)
  if (!war) return null
  const inWar = (d: string) => warHolding(state.wars, d) === war
  /* walk back and forward from the day while `on` finds the entry there, inside the period */
  const walk = <T>(on: (d: string) => T | undefined): Array<{ date: string; it: T }> => {
    const first = on(date)
    if (first === undefined) return []
    const run = [{ date, it: first }]
    for (let d = addDays(date, -1), x = inWar(d) ? on(d) : undefined; x !== undefined; d = addDays(d, -1), x = inWar(d) ? on(d) : undefined) run.unshift({ date: d, it: x })
    for (let d = addDays(date, 1), x = inWar(d) ? on(d) : undefined; x !== undefined; d = addDays(d, 1), x = inWar(d) ? on(d) : undefined) run.push({ date: d, it: x })
    return run
  }
  const reqs = listAt(personId, date).filter((r): r is RequestRec => r.kind === 'request')
  if (reqs.length === 1) {
    const r0 = reqs[0]!
    /* a request's states are pending and refused (Ack went — D1158); anything else is no leave to open whole */
    if (r0.state !== 'pending' && r0.state !== 'refused') return null
    const k = reqRunOn(personId, date, r0)
    const run = walk(d => listAt(personId, d).find((r): r is RequestRec => r.kind === 'request' && reqRunOn(personId, d, r) === k))
    if (run.length < 2) return null
    const st = r0.state
    return {
      kind: 'request', from: run[0]!.date, to: run[run.length - 1]!.date, dates: run.map(x => x.date), state: st,
      recs: run.map(x => ({ personId, date: x.date, id: x.it.id, kind: 'request' as const })),
      parts: run.map(x => ({ date: x.date, recId: x.it.id, code: x.it.code, state: st })),
    }
  }
  if (reqs.length) return null
  const leave = absencesAt(personId, date).filter(c => c.kind === 'absence' && !!c.lw && isLeaveCode(c.code))
  if (leave.length !== 1) return null
  const iid = leave[0]!.id
  const run = walk(d => (absencesAt(personId, d).some(c => c.kind === 'absence' && c.id === iid) ? iid : undefined))
  if (run.length < 2) return null
  return {
    kind: 'absence', from: run[0]!.date, to: run[run.length - 1]!.date, dates: run.map(x => x.date), state: 'approved',
    recs: run.map(x => ({ personId, date: x.date, id: iid, kind: 'absence' as const })),
    parts: run.map(x => ({ date: x.date, iid, state: 'approved' as const })),
  }
}

/* ---- AN ENTRY OF SEVERAL DAYS FILED ON THE Inputs PAGE, OPENED WHOLE (his D1563, D1565 — 2 Nov 26; [LW-INPUT-RANGE-WHOLE])
   A tap on a day held whole by ONE entry filed on the Inputs page (the bid window's held day, D1548 — the grid has already
   checked that the day holds nothing else, so a day also holding a second entry opens the day's list, as D1466 has it)
   opens the window on that entry's days: the days in a row holding the same Input (its id), within the period holding the
   day tapped — as `leaveRunAt` walks a leave the war approved. The entry is the Inputs page's (D1548), so the run carries no
   records: "All" widens only what is added over it — Grant OIL, CSE, OD, the ⋯'s filings, leave where the war takes it. One
   day is no run. A pure read. */
export function heldRunAt(personId: string, date: string, iid: string): LeaveRun | null {
  const war = warHolding(state.wars, date)
  if (!war) return null
  const on = (d: string) => warHolding(state.wars, d) === war && absencesAt(personId, d).some(c => c.kind === 'absence' && c.id === iid)
  if (!on(date)) return null
  let from = date, to = date
  while (on(addDays(from, -1))) from = addDays(from, -1)
  while (on(addDays(to, 1))) to = addDays(to, 1)
  if (from === to) return null
  const dates: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) dates.push(d)
  return { kind: 'held', from, to, dates, recs: [], parts: [], state: 'approved' }
}

/** May this role take this one record — a request by the gates of every cell write (his row, a day open for him or his own
 *  pending bid on a day since closed — D1225), a war-approved leave by the admin (`warLeavesAt`)? The one answer
 *  `clearRecords` writes by and `deletableRecords` counts by, so the window's Delete is drawn only where it would act. */
function recordTakeable(m: MoveRec): boolean {
  if (!warHolding(state.wars, m.date)) return false
  if (m.kind === 'absence') return warLeavesAt(m.personId, m.date).some(c => c.id === m.id)
  if (!canEditRow(state.role, state.viewer, m.personId)) return false
  const r = listAt(m.personId, m.date).find((x): x is RequestRec => x.kind === 'request' && x.id === m.id)
  if (!r) return false
  return dayWritable(m.personId, m.date) || ownPendingOnClosedDay(m.personId, m.date).includes(r)
}
/** How many of these records a Delete would take (asked without writing). */
export function deletableRecords(recs: readonly MoveRec[]): number {
  return recs.filter(recordTakeable).length
}
/** DELETE THESE RECORDS AND NOTHING ELSE ON THEIR DAYS (the whole-leave window's Delete — D1461): a leave's own requests,
 *  or the leave the war approved (through the door, by its Input id), in ONE command and one Undo. An OIL award or the
 *  other half's bid sharing one of its days stays — what is picked is the leave, not the days (a drag over the days still
 *  takes everything on them, D260). A record this role may not take is counted, never forced. */
export function clearRecords(recs: readonly MoveRec[]): RangeWrite & { why: string[] } {
  let written = 0, skipped = 0
  const why: string[] = []
  const go = recs.filter(m => { const ok = recordTakeable(m); if (!ok) skipped++; return ok })
  if (!go.length) return { written, skipped, why }
  const answer = gestureAnswer('lw.edit', () => {
    const approved: Array<{ personId: string; date: string; iid: string }> = []
    for (const m of go) {
      if (m.kind === 'absence') { approved.push({ personId: m.personId, date: m.date, iid: m.id }); continue }
      const list = listAt(m.personId, m.date)
      putList(m.personId, m.date, list.filter(x => x.id !== m.id))
      written++
    }
    if (approved.length) {
      /* (a day on a locked week is left by the door, with its own reason — said by the window, the scenario designer's G8b) */
      const d = DOOR ? DOOR.removeApproved(approved) : { done: 0, skipped: approved.length, why: [] as string[] }
      written += d.done; skipped += d.skipped; why.push(...d.why)
    }
  })
  if (!answer.saved) return { written: 0, skipped: recs.length, why: [], stopped: { reason: answer.reason, message: answer.message } }
  return { written, skipped, why: [...new Set(why)] }
}

/* a line's parts that are approved leave it would send back to a request */
const putBacksOf = ({ personId, parts, to }: DecideLine): PutBack[] => (to === 'approved' ? []
  : parts.filter(p => p.state === 'approved').map(p => ({ personId, date: p.date, iid: p.iid!, to })))
/** why the rules refuse this line's decision, or null when it would go through (asked before anything is written). It goes whole or not at
 *  all, so EVERY day that stops it is named, each reason once, as a range picked over the same days names them (D335, D4510): told of the
 *  first alone, he put that right, pressed again, and only then heard of the next. `earlier`: what the lines before it in the same press
 *  send back; `dated`: the press covers more than one day or one leave */
export function decideWhy(line: DecideLine, earlier: readonly PutBack[] = [], dated = line.parts.length > 1): string | null {
  const { personId, to } = line
  /* (a reason for each part that is approved leave, in their order: putBacksOf) */
  const back = line.parts.filter(p => p.state === 'approved'), whys = DOOR?.putBackWhys?.([...earlier, ...putBacksOf(line)], dated).slice(earlier.length) ?? []
  const stops = (p: DecidePart): string | null => {
    if (p.state === to) return null
    /* D4242. Every approval uses the same check for a completed Delete. */
    if (to === 'approved') return DOOR?.approveWhy?.({ personId, date: p.date, recId: p.recId! }) ?? null
    /* A DAY NOW ANOTHER SQUADRON'S TAKES ONLY REMOVALS (A7 — `notThisWarsDay`; his D2243 Q3): a Refuse, or a decision sent
       back to waiting, changes the record and is refused there — said in the app's generic words (no ruling gives others),
       never as a locked week (the reshape walk's W2-F3). Delete is the way out, and is never refused. */
    if (notThisWarsDay(personId, p.date)) return NOT_SAVED
    if (p.state === 'approved') return whys[back.indexOf(p)] ?? null
    if (to === 'pending') {
      const r = listAt(personId, p.date).find((x): x is RequestRec => x.kind === 'request' && x.id === p.recId)
      return r ? backWhy(personId, p.date, r) : null
    }
    return null
  }
  const all = [...new Set(line.parts.flatMap(p => stops(p) ?? []))]
  /* (joined, one that brings its own full stop leaves it to the join) */
  return all.length > 1 ? all.map(w => w.replace(/\.$/, '')).join('. ') : all[0] ?? null
}

/** Decide every line given — Approve, Refuse, back to pending, or Approve all — as ONE command and one Undo, each line
 *  answering for itself (see above). Admin only, at any time (`canDecide`; D1177). */
export function decideRequests(lines: readonly DecideLine[]): DecideOutcome[] {
  if (!canDecide(state.role)) return lines.map(() => ({ kind: 'refused', why: 'Only an admin decides leave' }))
  const earlier: PutBack[] = []
  const out: DecideOutcome[] = lines.map(line => {
    for (const p of line.parts) { const s = staleWhy(line.personId, p); if (s) return { kind: 'stale', why: s } }
    const why = decideWhy(line, earlier, lines.length > 1 || line.parts.length > 1)
    if (why) return { kind: 'refused', why }
    earlier.push(...putBacksOf(line))
    return { kind: 'done', parts: line.parts }
  })
  const go = lines.map((l, i) => ({ l, i })).filter(x => out[x.i]!.kind === 'done' && x.l.parts.some(p => p.state !== x.l.to))
  if (!go.length) return out
  /* the ids each day held before, so a put-back's new request is told from what was there */
  const idsBefore = new Map<string, Set<string>>()
  for (const { l } of go) for (const p of l.parts) idsBefore.set(`${l.personId}|${p.date}`, new Set(listAt(l.personId, p.date).map(r => r.id)))
  /* …and the half each request takes, read now (an approved request is gone after the command): the re-read finds the
     leave on THAT half, never the other half's (M1) */
  const codeOf = new Map<DecidePart, string | undefined>()
  for (const { l } of go) for (const p of l.parts) {
    const rec = p.recId ? listAt(l.personId, p.date).find((r): r is RequestRec => r.kind === 'request' && r.id === p.recId) : undefined
    const leave = p.iid && warLeaveOn(l.personId, p.date, p.iid)
    codeOf.set(p, leave ? notation(leave.code, leave.win) : rec?.code ?? p.code)
  }
  gesture('lw.decide', () => {
    const approve: Array<{ personId: string; date: string; recId: string }> = []
    const putBack = new Map<DecideTo, Array<{ personId: string; date: string; iid: string }>>()
    const wasQuiet = quiet
    quiet = true
    let wrote = false
    try {
      for (const { l } of go) for (const p of l.parts) {
        if (p.state === l.to) continue
        if (l.to === 'approved') { approve.push({ personId: l.personId, date: p.date, recId: p.recId! }); continue }
        if (p.state === 'approved') { const a = putBack.get(l.to) ?? []; a.push({ personId: l.personId, date: p.date, iid: p.iid! }); putBack.set(l.to, a); continue }
        if (decideRequest(l.personId, p.date, p.recId!, l.to)) wrote = true
      }
    } finally { quiet = wasQuiet }
    if (wrote && !quiet) persistNotify()
    if (approve.length && DOOR) DOOR.approve(approve)
    for (const [to, items] of putBack) if (DOOR) DOOR.decideApproved(items, to as RequestState)
  })
  /* WHAT THE STORE HOLDS AFTER THE COMMAND (setRequestWords' way): a command the commit refused rolled back, so each line
     is read again — its new parts, or a refusal where nothing landed */
  for (const { l, i } of go) {
    const parts: DecidePart[] = []
    for (const p of l.parts) {
      const code = codeOf.get(p)
      if (l.to === 'approved') {
        const leave = p.state === 'approved' ? warLeaveOn(l.personId, p.date, p.iid) : warLeaveFor(l.personId, p.date, code)
        if (leave && !listAt(l.personId, p.date).some(r => r.id === p.recId)) parts.push({ date: p.date, iid: leave.id, code: notation(leave.code, leave.win), state: 'approved' })
        continue
      }
      const was = idsBefore.get(`${l.personId}|${p.date}`) ?? new Set<string>()
      const rec = p.state === 'approved'
        ? listAt(l.personId, p.date).find((r): r is RequestRec => r.kind === 'request' && r.state === l.to && r.code === code && !was.has(r.id))
        : listAt(l.personId, p.date).find((r): r is RequestRec => r.kind === 'request' && r.id === p.recId && r.state === l.to)
      if (rec) parts.push({ date: p.date, recId: rec.id, code: rec.code, state: l.to })
    }
    out[i] = parts.length === l.parts.length ? { kind: 'done', parts } : { kind: 'refused', why: 'Couldn’t decide that — the week is locked, or something else refused it' }
  }
  return out
}

/* ---- the tap list's per-record actions ([ARCH-STACK] step 4 — design §25
   OA10-001: a day holding several records lists EVERY one, each with its own
   permission-checked actions, so no record can hide under another) ---------- */

/** The war's own records at one address (requests, credits, notices). */
export function recordsAt(personId: string, date: string): readonly WarRec[] {
  return listAt(personId, date)
}

/** Clear ONE war record: a request (whoever may edit that cell today) or a
 *  hand-typed credit (an admin). A generated credit belongs to the schedule and
 *  a notice to its "OK, seen", so neither clears here. */
export function clearRecordById(personId: string, date: string, recId: string): boolean {
  /* an OIL AWARD on the day is a ledger entry ([OIL-AWARD-IS-A-GRANT]) — the admin's to take (N11) */
  if (awardsOnDay(personId, date).some(e => e.id === recId)) {
    if (state.role !== 'admin') return false
    return gesture('lw.award', () => dropLedgerIds([recId]))
  }
  const list = listAt(personId, date)
  const r = list.find(x => x.id === recId)
  if (!r || r.kind !== 'request') return false
  if (!canEditRow(state.role, state.viewer, personId)) return false
  /* a day closed for him: only his own PENDING bid (D1225) */
  if (!dayWritable(personId, date) && !ownPendingOnClosedDay(personId, date).includes(r)) return false
  return gesture('lw.edit', () => putList(personId, date, list.filter(x => x !== r)))
}

/** Change ONE approved-on-the-war absence by its Input id: back to a request
 *  (`pending` / `acknowledged` / `refused`) or `removed` altogether. The admin,
 *  at any time (D1177); the door refuses leave filed on the Inputs page and
 *  says why when a request already sits on that time (§24). Returns null when
 *  done, else the reason in the sheet's own words. */
export function changeAbsenceById(personId: string, date: string, iid: string, to: RequestState | 'removed'): string | null {
  if (!canDecide(state.role)) return 'Only an admin can change approved leave'
  if (!DOOR) return 'Not available'
  const item = [{ personId, date, iid }]
  const r = gesture(to === 'removed' ? 'lw.edit' : 'lw.decide', () => {
    if (to === 'removed') return DOOR!.removeApproved(item)
    return DOOR!.decideApproved(item, to)
  })
  /* a refusal inside the command (a locked week) rolls the gesture back and
     leaves `r` unset — report it rather than read through it (Fable #3) */
  if (!r) return 'Couldn’t change that — the week is locked, or something else refused it'
  if (r.done > 0) return null
  return r.why[0] ?? 'That leave was filed on the Inputs page — change it there'
}

// A decision keeps its place. Like a new bid, a new refusal displaces any
// older refusal it overlaps when putList writes the day.
function decideRequest(personId: string, date: string, recId: string, bid: BidState): boolean {
  if (bid === 'approved') return false
  const list = listAt(personId, date)
  const r = list.find((x): x is RequestRec => x.kind === 'request' && x.id === recId)
  if (!r || r.state === bid || stopWhy(personId, date, r, bid)) return false
  const next: RequestRec = { ...r, state: bid }
  /* WHO DECIDED IT (M4 8.3): a refusal names who and when; back to pending clears both — the record is spread, and a
     pending line must never read "Refused by Hex" */
  if (bid === 'refused') { const who = actorNow(); if (who) next.decidedBy = who; else delete next.decidedBy; next.decidedAt = Date.now() }
  else { delete next.decidedBy; delete next.decidedAt }
  /* the decided record keeps ITS PLACE on the day ([DB-READINESS] group A, the group-wide walk — W3 finding 2): moved to
     the end of the list, it put the day out of order and the record beside it was given a new place — its row
     rewritten by a decision about another, and a stale tab's write of it brought back a record someone had deleted */
  return putList(personId, date, list.map(x => x === r ? next : x))
}

/** "OK, seen" on a replaced-bid notice — the person or an admin. Clears every
 *  notice the same command made (one tap for a five-day replacement). */
export function ackReplacement(personId: string, noticeId: string): number {
  if (state.role !== 'admin' && state.viewer !== personId) return 0
  let seq: number | null = null
  for (const w of state.wars) for (const list of Object.values(w.recs[personId] ?? {})) {
    const n = list.find(r => r.kind === 'notice' && r.id === noticeId) as NoticeRec | undefined
    if (n) seq = n.seq
  }
  if (seq === null) return 0
  let cleared = 0
  gesture('lw.ack', () => {
    const wasQuiet = quiet
    quiet = true
    try {
      for (const w of state.wars) for (const [date, list] of Object.entries(w.recs[personId] ?? {})) {
        const keep = list.filter(r => !(r.kind === 'notice' && r.seq === seq))
        if (keep.length !== list.length) { cleared += list.length - keep.length; putList(personId, date, keep) }
      }
    } finally { quiet = wasQuiet }
    if (cleared && !quiet) persistNotify()
  })
  return cleared
}

/** What opening or closing dates did. */
export type OpenResult = 'set' | 'unchanged' | 'outside' | 'backwards' | 'forbidden'

/* ONE WRITER for the open dates (D1177, D1168, D1169, D1172): every gesture of the "Open for bidding" window — a month's
   tap, a drag across months, a stretch's exact days from the calendar — is ONE command, `lw.open` (one Undo step, one
   repaint — the red team's B12; D352 narrowed: Undo takes back opening or closing dates, and says so). Admin only,
   checked here as well as hidden in the window. Refused, never clamped, when the dates fall outside the period: an
   admin who picked the wrong year is told. A closing records what it took away and who (`lastClosed`) — what a tap on
   "Bidding closed" shows. */
function writeOpen(next: OpenStretch[], closed: OpenStretch | null, note: string): OpenResult {
  const cur = state.period.open
  const same = next.length === cur.length && next.every((x, i) => x.from === cur[i]!.from && x.to === cur[i]!.to)
  if (same) return 'unchanged'
  /* what really closed: the LATEST run of days open before and not now (M1's code read, L3 / F5 — the span the caller
     names can hold days that stayed open, or were never open) */
  const runs = closed ? closedRuns(cur, next) : []
  const took = runs.length ? runs[runs.length - 1]! : null
  const lastClosed: ClosedNote | null = took
    ? { from: took.from, to: took.to, by: state.viewer ?? '', at: new Date().toISOString() }
    : state.period.lastClosed
  gesture('lw.open', () => updateCurrent(w => ({ ...w, period: { ...w.period, open: next, lastClosed } })), { note })
  return 'set'
}
function openGuard(from: string, to: string): OpenResult | null {
  if (state.role !== 'admin') return 'forbidden'
  if (!state.period.id) return 'forbidden'
  if (to < from) return 'backwards'
  if (from < state.period.start || to > state.period.end) return 'outside'
  return null
}

/** Open `from..to` (inclusive) for bidding in the period on screen — joined with any open stretch it meets. */
export function openDates(from: string, to: string): OpenResult {
  const bad = openGuard(from, to)
  if (bad) return bad
  return writeOpen(withOpened(state.period, from, to), null, `opening ${from}..${to}`)
}

/** Close `from..to` for bidding — splitting a stretch it cuts through. Closing takes nothing else away: every bid and
 *  decision stays (a member may still delete his own pending bid there — D1225). */
export function closeDates(from: string, to: string): OpenResult {
  const bad = openGuard(from, to)
  if (bad) return bad
  const gone = openPartOf(state.period, from, to)
  return writeOpen(withClosed(state.period, from, to), gone, `closing ${from}..${to}`)
}

/** Replace one open stretch with exact days — the stretch line's calendar (D1172). Closing the days the old stretch
 *  loses and opening the new is ONE command. */
export function setStretch(old: OpenStretch, from: string, to: string): OpenResult {
  const bad = openGuard(from, to)
  if (bad) return bad
  const without = withClosed(state.period, old.from, old.to)
  const next = normaliseOpen(state.period, [...without, { from, to }])
  const lost = withClosed({ ...state.period, open: [old] }, from, to)
  const gone = lost.length ? { from: lost[0]!.from, to: lost[lost.length - 1]!.to } : null
  return writeOpen(next, gone, `opening ${from}..${to}`)
}

/** Is this day open for bidding in the period holding it? (The pure rule — `isOpenOn` — asked of the right period.) */
export function isDayOpen(date: string): boolean {
  return isOpenOn(warHolding(state.wars, date)?.period ?? null, date)
}

/**
 * Write one of a day's two event lines.
 *
 * Admin-only: these are the scheduler's facts about a day — an exercise, a
 * visit, a range closure — not something a bidder writes about themselves.
 * Checked in the store for the same reason every other write is: the role
 * switch is an affordance, so this is the only place it can bite.
 *
 * Days are stored in full rather than rebuilt from the period's range
 * precisely so these survive a reload; see `readWar`.
 */
export function setDayEvent(date: string, line: number, text: string, kind: EventKind | null = null, short: string | null = null): boolean {
  if (state.role !== 'admin') return false
  if (!state.period.days.some(d => d.date === date)) return false
  if (badShort(short)) return false
  updateCurrent(w => ({
    ...w,
    period: {
      ...w.period,
      days: w.period.days.map(d => (d.date === date ? writeDayEvent(d, line, text, kind, short) : d)),
    },
  }))
  return true
}

/* A SHORT FORM THAT BREAKS THE RULE IS REFUSED AT THE WRITE (the build plan §3.12; engine/eventshort.ts) — by every
   writer below that makes or re-makes an event. None typed (null, or an empty box) is not a breach: the event then
   prints its preset's short form, or one derived from its name. */
function badShort(short: string | null | undefined): boolean {
  return typeof short === 'string' && short.trim() !== '' && !lettersTyped(short)
}

/* (`writeEventLine` and `writeDayEvent` — the one place a day's events are mutated — moved whole to engine/period.ts on
   7 Oct 26, so the Holidays list's writers (engine/holidays.ts) and the writers here share the ONE body.) */

/**
 * Write one event line across a RANGE of days — the "repeat" mode: the same
 * word lands in each covered day's own `events[line]` (e.g. "SC" on every day
 * of a tasking week). The merged-bar mode is `addEventBand` instead.
 *
 * Admin-only, same reason as `setDayEvent`. Any day already under a band on
 * this line keeps the band — the band is the merged label and per-day text
 * beneath it is suppressed anyway — so the repeat writes only the free days.
 * A backwards range is a no-op.
 */
export function setDayEventRange(from: string, to: string, line: number, text: string, kind: EventKind | null = null, short: string | null = null): boolean {
  if (state.role !== 'admin') return false
  if (to < from) return false
  if (badShort(short)) return false
  updateCurrent(w => ({
    ...w,
    period: {
      ...w.period,
      days: w.period.days.map(d => {
        if (d.date < from || d.date > to) return d
        if (bandCoversDate(w.period.bands, line, d.date)) return d
        return writeDayEvent(d, line, text, kind, short)
      }),
    },
  }))
  return true
}

/** Why a merged band was refused. */
export type EventBandResult = 'set' | 'overlap' | 'backwards' | 'outside' | 'forbidden' | 'badshort'

/**
 * Add a MERGED event label spanning a range on one event line.
 *
 * Admin-only. Refused rather than clamped when it overlaps an existing band on
 * the same line (two merged labels over one day has no single right answer) or
 * falls outside the war. On success the per-day text UNDER the band on that
 * line is cleared, so a merged label never hides stray words a later delete
 * would resurrect.
 */
export function addEventBand(line: number, from: string, to: string, text: string, kind: EventKind | null = null, short: string | null = null): EventBandResult {
  if (state.role !== 'admin') return 'forbidden'
  if (badShort(short)) return 'badshort'
  const sh = normShort(short)
  if (to < from) return 'backwards'
  if (from < state.period.start || to > state.period.end) return 'outside'
  if (bandOverlaps(state.period.bands, line, from, to)) return 'overlap'
  updateCurrent(w => ({
    ...w,
    period: {
      ...w.period,
      /* a band with no short form of its own is stored exactly as it always was */
      bands: [...w.period.bands, { line, from, to, text, kind, ...(sh ? { short: sh } : {}) }],
      days: w.period.days.map(d =>
        d.date < from || d.date > to || !d.events[line] ? d : writeDayEvent(d, line, '', null)),
    },
  }))
  return 'set'
}

/* =====================================================================
   THE EVENT SHEET'S SAVE AND DELETE — each ONE command (the build plan
   docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md §3.12; owner D643–D645)
   ---------------------------------------------------------------------
   The sheet used to save in pieces: take the old band away, write the new event, and put the old band back if the
   new one was refused — two or three Undo steps, and a band re-made from its text and kind alone. Now:
   - the whole save is CHECKED before anything is taken away, so a refused replacement leaves the event it would have
     replaced exactly as it was — text, kind and short form;
   - it is ONE command, so ONE Undo step, whose words say what was saved (undo/describe.ts);
   - text, kind and short form are written together, through the one rule for a short form.
   "No tag" is not "no kind": `kind: null` is saved as it is, and a word that matches a preset still takes that
   preset's kind by its name (engine/eventdefs.ts classifyEvent) — an untagged "PH" is a public holiday, as it always
   was. The plain writers above stay for the other callers and the tests. Admin only, as every write to a period is. */
export interface EventSave {
  line: number
  /** the cell the sheet was opened on — the band covering it (if any) is the one being replaced */
  date: string
  /** this day; a range with the word in each day; a range as one merged bar */
  scope: 'day' | 'repeat' | 'merge'
  from?: string
  to?: string
  text: string
  /** WHAT HE DID NOT CHANGE IS LEFT OUT (his D4970): absent, each day of its own event keeps the kind it stores; null = none of its own, a note or its preset's */
  kind?: EventKind | null
  /** what the grid prints: absent, left as each day stores it; '' or null = none of its own */
  short?: string | null
  /** the name of the event the window was opened on: null for a new one, which owns nothing on the row; absent, whatever stands on the cell is its own */
  was?: string | null
  /** the first and last day that event stood on as the window opened: with them its own event is those days that still carry its name. Absent (the Events list's ✕),
   *  the run standing on the cell now */
  wasFrom?: string
  wasTo?: string
  /** the kind and letters written on it as the window opened (null, none): what a day takes where the day it was opened on is gone by Save. They are no change of his, so they are
   *  never handed in as `kind` and `short`: that wrote a new event's nothing over an old public holiday which Undo had put back (his D4970) */
  wasKind?: EventKind | null
  wasShort?: string | null
  /** no row was tapped (a new event from the Events list): the first one free across its dates, `line` not read */
  anyRow?: boolean
}
export type EventSaveFail = 'forbidden' | 'short' | 'noshort' | 'label' | 'dates' | 'backwards' | 'outside' | 'full' | 'refused'
export type EventSaveResult = { ok: true } | { ok: false; reason: EventSaveFail; message: string }

/** ONE EVENT IN THE WAY of another, on the days asked for */
export interface EventInWay { text: string; from: string; to: string }
/** WHERE A SAVE PUTS THE EVENT: its row, the days it writes, which of those it makes a public holiday (each by its own kind: days of one event may store different
 *  ones), whether it leaves the row it stood on, and what made it.
 *  `taken`: the days picked, none of them the event opened, that would hold after the save the very event they held before: another of the same, or his folded into it. "Save and
 *  move" is refused there, for what it would pick up is an event nobody opened (his D4993, D4950; a fresh Fable's design, docs/superpowers/briefs/2027-01-02-save-and-move-redesign-fable.md).
 *  `idle`: a Save would go through and change nothing at all */
export interface EventLanding { line: number; days: string[]; holidays: string[]; moves: boolean; inWay: EventInWay[]; taken: string[]; idle: boolean }
/** no Event row is free: another can be added, or there are as many as there can be (his D4951) — the Holidays form's words too */
const rowsFull = () => state.eventRows >= MAX_EVENT_ROWS
  ? 'All six Event rows on the Leave War are already used on those dates. Delete an event there, or pick other dates.'
  : 'Every Event row is already used on those dates — add an Event row in the Leave War’s ⚙ Settings, then try again.'

/** WHAT A SAVE OF THIS EVENT WOULD DO, nothing written: why it is refused, or where it lands and the write itself. `placeOnly`: the short form, a box still to
 *  put right, is passed over.
 *
 *  A SAVE NEVER DELETES ANOTHER EVENT AND NEVER SKIPS A DAY (his D4950). Its own event is the one the window was opened on, the merged bar or its days (`was`,
 *  `wasFrom`, `wasTo`), and is never in its way. Another event on that row, on the days asked for, is — unless it is the same event already there (engine/eventlist.ts
 *  sameEvent: one standing on its own and one that follows a preset never are, his D4971): a repeat leaves that as it stands; a bar takes it in, save a bar that reaches outside the days asked for. With one in the way
 *  the whole event goes on the first row free on all its days, from the top, leaving its old row on those days; with none free nothing is written.
 *
 *  A SAVE NEVER TURNS WHAT AN EVENT CARRIES INTO WHAT ITS NAME LOOKS UP (his D4970; a fresh Fable's redesign, 1 Jan 27: docs/superpowers/briefs/2027-01-01-preset-keep-redesign-fable.md).
 *  The days of one event may store different things: one its kind (the Holidays form's), one its letters, one neither, looking both up. (One that carries both stands on its
 *  own, as one left behind by its preset does, engine/presetkeep.ts, and is never one event with those: his D4971.) The window hands in what he changed and nothing else, so each day keeps what it stores; where several become one bar, the bar keeps what any of them
 *  carried. Judged by the presets of the moment instead, a new preset of the old name reached the old event three ways. */
function eventPlan(e: EventSave, placeOnly = false): Exclude<EventSaveResult, { ok: true }> | (EventLanding & { run: () => string }) {
  const fail = (reason: EventSaveFail, message: string) => ({ ok: false as const, reason, message })
  if (state.role !== 'admin') return fail('forbidden', 'Only an admin can edit events.')
  if (!state.wars.some(w => w.period.id === state.currentId)) return fail('outside', NOT_SAVED)
  if (!e || typeof e !== 'object' || !Number.isInteger(e.line) || e.line < 0 || e.line >= state.eventRows)
    return fail('dates', 'That Event row is no longer there.')
  const p = state.period
  const text = typeof e.text === 'string' ? e.text.trim() : ''
  if (!placeOnly && badShort(e.short)) return fail('short', SHORT_RULE)
  const typedShort = normShort(e.short)
  const from = e.scope === 'day' ? e.date : e.from, to = e.scope === 'day' ? e.date : e.to
  if (!from || !to) return fail('dates', 'Pick the dates first.')
  if (to < from) return fail('backwards', 'The end date is before the start date.')
  if (from < p.start || to > p.end) return fail('outside', 'Those dates leave this leave war.')
  /* its own event: the bar on the cell, if it is still the one the window was opened on; else the days the window was opened on that still carry its name. Never their extent
     worked out again from the run standing there now: that is read by the presets, which are changed inside the same window (the re-walk of 1 Jan 27) */
  const here = e.anyRow ? null : eventAt(p, e.line, e.date, state.eventDefs)
  const live = e.was === undefined || (e.was !== null && !!here && defKey(e.was) === defKey(here.text)) ? here : null
  const ownBand = live?.band ?? null, { was, wasFrom, wasTo } = e
  const named = p.days.filter(d => (
    ownBand || !was || !wasFrom || !wasTo || e.anyRow ? !!live && live.from <= d.date && d.date <= live.to
      : wasFrom <= d.date && d.date <= wasTo && !!d.events[e.line] && defKey(d.events[e.line]!) === defKey(was) && !bandAt(p.bands, e.line, d.date)
  ))
  /* WHAT THE EVENT IS, in what it stores: the bar; else the day it was opened on, if that still carries the name; else as the window opened on it */
  const opened: EventStored | null = was && (e.wasKind !== undefined || e.wasShort !== undefined) ? { text: was, kind: e.wasKind ?? null, short: normShort(e.wasShort) } : null
  const tapped = named.find(d => d.date === e.date)
  const event: EventStored | null = ownBand ?? (tapped ? dayStored(tapped, e.line) : opened ?? (named[0] ? dayStored(named[0], e.line) : null))
  /* …and of the days it was opened on, one that an Undo made another event is not its own: one standing on its own where this one does not, or the other way about (his D4971).
     (No more is asked of a day's own kind or letters: a preset changed in the very window writes them too, and its own day was taken for another event. That an Undo changed
     them behind it is answered by the window, which closes: his D4990.) For one merged bar, nor is one that by now shows another kind, or other letters, where he changed neither: the bar has one of each, and that day's would go */
  const shownKind = (s: EventStored) => s.kind ?? classifyEvent(state.eventDefs, s.text), shownShort = (s: EventStored) => shortOf(state.eventDefs, s.text, s.short)
  const stillIts = (s: EventStored): boolean => !event || !!ownBand || (standsAlone(s) === standsAlone(event) && (e.scope !== 'merge'
    || ((e.kind !== undefined || shownKind(s) === shownKind(event)) && (e.short !== undefined || shownShort(s) === shownShort(event)))))
  const ownDays = new Set(named.filter(d => stillIts(dayStored(d, e.line))).map(d => d.date))
  const ownDay = (iso: string) => ownDays.has(iso)
  const oldText = ownDays.size ? (live?.text ?? was ?? '') : ''
  if (e.scope === 'merge' && !text) return fail('label', 'A merged event needs a name.')
  /* WHAT ITS OWN EVENT CARRIES, where its name stands: a day it did not have takes what the event does (`event`, above). Under another name nothing is left as it was */
  const sameName = !!event && defKey(event.text) === defKey(text)
  const mine = (d: Period['days'][number]) => sameName && !ownBand && ownDay(d.date)
  /* (its name too, as each day spells it, "PH" and "ph" being one event: unless he changed it, capitals alone included) */
  const nameKept = !!event && text === event.text
  const anchor = sameName ? { kind: event.kind ?? null, short: normShort(event.short) } : null
  const asSaid = { kind: EVENT_KINDS.find(k => k === e.kind) ?? null, short: typedShort }
  const kindKept = e.kind === undefined && !!anchor, shortKept = e.short === undefined && !!anchor
  const kind = kindKept ? anchor!.kind : asSaid.kind, short = shortKept ? anchor!.short : asSaid.short
  /* A NEW name with no letter or digit in it has nothing the grid could print: one must be typed. An OLD event of
     such a name is left alone — saved again unchanged it keeps its name and kind, and prints a dot; gone from under the window, it goes back with the letters it had. */
  const noShort = !!text && !short && text !== oldText && shortOf(state.eventDefs, text, null) === '•'
  if (!placeOnly && noShort)
    return fail('noshort', 'Type what the grid should print for this event — its name has no letter or digit.')
  const range = p.days.map(d => d.date).filter(iso => iso >= from && iso <= to)
  /* the other events on that row on those days: in the way; or the same event, left as it stands (a repeat) or taken in (a bar) */
  const inWay: EventInWay[] = [], stays = new Set<string>(), takenIn = new Set<EventBand>()
  if (text && !e.anyRow) for (let i = 0; i < range.length; i++) {
    if (ownDay(range[i]!)) continue
    const x = eventAt(p, e.line, range[i]!, state.eventDefs)
    if (!x) continue
    /* (to the day before one of its own, where the presets have made the two look one event) */
    const a = range[i]!, next = x.band ? undefined : range.find(iso => iso > a && ownDay(iso)), z = range.filter(iso => iso <= x.to && (!next || iso < next)).pop()!
    const same = sameEvent(state.eventDefs, x, { text, kind, short })
    const whole = !x.band || (from <= x.from && x.to <= to)
    if (same && e.scope !== 'merge') for (const iso of range) { if (iso >= a && iso <= z) stays.add(iso) }
    else if (same && whole) { if (x.band) takenIn.add(x.band) }
    else inWay.push({ text: x.text, from: a, to: z })
    while (i + 1 < range.length && range[i + 1]! <= z) i++
  }
  const line = e.anyRow || inWay.length ? freeEventLine(p, state.eventRows, from, to) : e.line
  if (line < 0) return fail('full', rowsFull())
  /* it moves where nothing of it stays behind: a repeated event tapped on one day is that day (D4920), and its days outside those picked stay where they are */
  const moves = ownDays.size > 0 && line !== e.line && (!!ownBand || [...ownDays].every(iso => from <= iso && iso <= to))
  if (line !== e.line) stays.clear()
  /* an empty word takes its own event's days away and touches nothing else */
  const days = range.filter(iso => (text ? !stays.has(iso) : ownDay(iso))), written = new Set(days)
  /* SEVERAL RECORDS BECOME ONE BAR: its own days, and the same event taken in on the row it stays on. What any of them carries stays on the bar, where that is what the bar is and
     prints anyway: so one left behind by its preset, or made in the Holidays form, is out of a new preset's reach still, and the whole bar with it */
  const absorbed = e.scope !== 'merge' ? [] : [
    ...(anchor ? [anchor] : []),
    ...p.days.filter(d => written.has(d.date) && (mine(d) || (line === e.line && !!d.events[line] && defKey(d.events[line]!) === defKey(text) && !bandAt(p.bands, line, d.date)))).map(d => dayStored(d, e.line)),
    ...(line === e.line ? [...takenIn].map(b => ({ kind: b.kind ?? null, short: normShort(b.short) })) : []),
  ]
  const barKind = kind ?? absorbed.find(r => r.kind && r.kind === classifyEvent(state.eventDefs, text))?.kind ?? null
  const barShort = short ?? absorbed.find(r => r.short && r.short === shortOf(state.eventDefs, text, null))?.short ?? null
  /* WHAT A DAY IS WRITTEN AS: read by the write below and by what the window says of it, so the two cannot part */
  const dayKind = (d: Period['days'][number]) => (e.scope === 'merge' ? barKind : kindKept && mine(d) ? dayEventKind(d, e.line) : kind)
  const holidays = !text ? [] : p.days.filter(d => written.has(d.date) && (dayKind(d) ?? classifyEvent(state.eventDefs, text)) === 'off').map(d => d.date)
  /* the note Undo's words are made from (undo/describe.ts eventLabel) and its landing reads (state/undo-wire.ts) */
  const note = JSON.stringify({ text: text || oldText, from, to })
  const gone = (b: EventBand) => b === ownBand || (line === e.line && takenIn.has(b))
  const bar: EventBand | null = e.scope === 'merge' ? { line, from, to, text, kind: barKind, ...(barShort ? { short: barShort } : {}) } : null
  /* THE PERIOD AS THE SAVE LEAVES IT: what Save writes, and what `taken` and `idle` are read from, so the three cannot part */
  const savedInto = (per: Period): Period => ({
    ...per,
    /* (a bar saved again keeps its place in the list: of two holidays on one day the calendars name the first, and a Save with nothing changed writes nothing) */
    bands: [...per.bands.flatMap(b => (b === ownBand && bar ? [bar] : gone(b) ? [] : [b])), ...(bar && !ownBand ? [bar] : [])],
    days: per.days.map(d => {
      if (!written.has(d.date)) return d
      /* on another row, its own word leaves the old one on the days written: never a day he did not pick */
      const left = line !== e.line && !ownBand && ownDay(d.date) ? writeDayEvent(d, e.line, '', null) : d
      /* the single words under a new bar go, as addEventBand clears them — their short forms with them */
      if (e.scope === 'merge') return left.events[line] ? writeDayEvent(left, line, '', null) : left
      return writeDayEvent(left, line, nameKept && mine(d) ? d.events[e.line]! : text, dayKind(d), shortKept && mine(d) ? dayEventShort(d, e.line) : short)
    }),
  })
  /* ('' where it was saved; else why the command's last step took it back: told as done, the window closed on a change that was never kept) */
  const run = () => {
    const answer = gestureAnswer(text ? 'lw.event.save' : 'lw.event.remove', () => updateCurrent(w => ({ ...w, period: savedInto(w.period) })), { note })
    return answer.saved ? '' : notSavedWhy(answer.message)
  }
  /* (the event opened: the bar, else the one day tapped, never the whole run of a repeated word, his D4920. The same event: as it shows, whether it stands on its own left out, since
     a bar takes its kind and letters from several. Letters or a name Save would refuse: its own words say why, so no day is `taken`) */
  const next = savedInto(p)
  const standsOn = (per: Period, iso: string): EventStored | null => bandAt(per.bands, line, iso)
    ?? per.days.filter(d => d.date === iso && !!d.events[line]).map(d => dayStored(d, line))[0] ?? null
  const looks = (s: EventStored) => JSON.stringify([defKey(s.text), shownKind(s), shownShort(s)])
  const openedOn = (iso: string) => (ownBand ? ownBand.from <= iso && iso <= ownBand.to : iso === e.date && ownDay(iso))
  const taken = !text || badShort(e.short) || noShort ? [] : range.filter(iso => {
    const was = openedOn(iso) ? null : standsOn(p, iso), is = was && standsOn(next, iso)
    return !!was && !!is && looks(was) === looks(is)
  })
  const sameBar = (b: EventBand, c: EventBand | undefined) => !!c && b.line === c.line && b.from === c.from && b.to === c.to && b.text === c.text
    && (b.kind ?? null) === (c.kind ?? null) && normShort(b.short) === normShort(c.short)
  const idle = next.bands.length === p.bands.length && next.bands.every((b, i) => sameBar(b, p.bands[i])) && next.days.every((d, i) => d === p.days[i])
    && !badShort(e.short) && !noShort
  return { line, days, holidays, moves, inWay, taken, idle, run }
}
export function saveEvent(e: EventSave): EventSaveResult {
  const plan = eventPlan(e)
  if ('ok' in plan) return plan
  const why = plan.run()
  return why ? { ok: false, reason: 'refused', message: why } : { ok: true }
}
/** WHERE SAVE WOULD PUT IT — null where the writer itself would refuse, whatever the reason but the short form: the event window's amber line, its green words and
 *  the row the Events list rings are read from this alone, so they and Save can never part (an Event row taken away by Undo was still named, 28 Dec 26). */
export function eventLanding(e: EventSave | null): EventLanding | null {
  const plan = e && (typeof e.text === 'string' && e.text.trim() ? eventPlan(e, true) : null)
  if (!plan || 'ok' in plan) return null
  const { line, days, holidays, moves, inWay, taken, idle } = plan
  return { line, days, holidays, moves, inWay, taken, idle }
}

/** Take away the event on a cell — the merged band covering it, or the day's own word — text, kind and short form
 *  together. ONE command, one Undo step. False where there is nothing there, or for anyone but an admin. */
export function deleteEvent(line: number, date: string): boolean {
  if (state.role !== 'admin') return false
  const band = bandAt(state.period.bands, line, date)
  const text = band ? band.text : (state.period.days.find(d => d.date === date)?.events[line] ?? '')
  if (!text) return false
  const note = JSON.stringify(band ? { text, from: band.from, to: band.to } : { text, from: date, to: date })
  gesture('lw.event.remove', () => updateCurrent(w => (band
    ? { ...w, period: { ...w.period, bands: w.period.bands.filter(b => b !== band) } }
    : { ...w, period: { ...w.period, days: w.period.days.map(d => (d.date === date ? writeDayEvent(d, line, '', null) : d)) } })), { note })
  return true
}

/** Remove the merged band on `line` that covers `date`. Admin-only. A no-op
 *  when no band is there. The days it covered keep their (empty) per-day text —
 *  the band cleared them on the way in; a fresh edit refills them. */
export function removeEventBand(line: number, date: string): boolean {
  if (state.role !== 'admin') return false
  const band = state.period.bands.find(b => b.line === line && b.from <= date && date <= b.to)
  if (!band) return false
  updateCurrent(w => ({
    ...w,
    period: { ...w.period, bands: w.period.bands.filter(b => b !== band) },
  }))
  return true
}

/** True where a band on `line` covers `date`. A module-local reader for the
 *  range writer above; the engine's `bandAt` is the exported one. */
function bandCoversDate(bands: EventBand[], line: number, date: string): boolean {
  return bands.some(b => b.line === line && b.from <= date && date <= b.to)
}

/* =====================================================================
   THE HOLIDAYS LIST'S THREE WRITERS (the build plan docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md
   §3.4; owner D631, D638) — a public holiday or an Off day added, changed or removed from the year's list in Days.
   ---------------------------------------------------------------------
   The list is this store's own record seen as a list (sync.ts holidaysIn), and these write that same record — a tagged
   day event for one day, a merged band for a run (engine/holidays.ts) — so the Leave War's Event row and the list are
   two doors onto one thing (D638). What sets them apart from the Event sheet's writers above:
   - they write to the period HOLDING the date, which need not be the one on screen (the list shows a year, and the
     calendars any month);
   - they FIND their own Event row: the first one free across the whole range;
   - each is ONE named command — one Undo step, whose words say what it was;
   - a refusal is a sentence, with a reason the list's form can act on (`noperiod` offers to make the period);
   - a change is checked WHOLE before anything is taken away, so a refused change leaves the holiday as it was.
   Admin only, as every write to a period is. */
/* ('refused': planned, and taken back at the last step. Every other is the planner's own, which `holidayCheck` gives again for as long as it is true) */
export type HolidayFail = 'forbidden' | 'bad' | 'noperiod' | 'crosses' | 'full' | 'gone' | 'refused'
export type HolidayResult = { ok: true } | { ok: false; reason: HolidayFail; message: string }
const HOL_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* the day-first date voice of the war's own sentences ("9 Aug 26") */
const holDate = (iso: string) => `${+iso.slice(8, 10)} ${HOL_MON[+iso.slice(5, 7) - 1]} ${iso.slice(2, 4)}`
/** one part of a refused run, as the refusal names it: "4 Jan", "3–4 Jan", "30 Jan–2 Feb" */
const holSpan = (from: string, to: string) => {
  const day = (iso: string) => `${+iso.slice(8, 10)} ${HOL_MON[+iso.slice(5, 7) - 1]}`
  return from === to ? day(from) : from.slice(0, 7) === to.slice(0, 7) ? `${+from.slice(8, 10)}–${day(to)}` : `${day(from)}–${day(to)}`
}
/** a run cut wherever a leave period starts or has ended inside it: each part can be a holiday of its own */
const holParts = (wars: readonly LeaveWar[], from: string, to: string): string[] => {
  const starts = [...new Set([from, ...wars.flatMap(w => [w.period.start, addDays(w.period.end, 1)]).filter(d => d > from && d <= to)])].sort()
  return starts.map((d, i) => holSpan(d, i + 1 < starts.length ? addDays(starts[i + 1]!, -1) : to))
}
const holFail = (reason: HolidayFail, message: string): HolidayResult => ({ ok: false, reason, message })

/* What a holiday write would do, worked out and checked before anything changes: the periods to write, or the refusal.
   `replacing` = the line being changed (its record is taken away first, and its own days then count as free). */
function holidayPlan(h: HolidayDraft, replacing: HolidayRef | null, wars: LeaveWar[] = state.wars): HolidayResult | { writes: Array<[string, Period]>; draft: HolidayDraft; made: HolidayRef } {
  if (state.role !== 'admin') return holFail('forbidden', 'Only an admin can change the holidays.')
  if (!h || typeof h !== 'object' || (h.kind !== 'ph' && h.kind !== 'off') || !validDate(h.from) || !validDate(h.to) || h.to < h.from)
    return holFail('bad', 'Choose public holiday or Off day, and a first and last day — the last cannot be before the first.')
  /* the line being changed, gone since it was opened, is said before any box to put right: Delete says the same (`holidayRemove`), and the
     form shows a refusal only while this planner still gives it (ui/HolidaysPanel.tsx) */
  let source: LeaveWar | undefined, cleared: Period | null = null
  if (replacing) {
    source = wars.find(w => w.period.id === replacing.warId)
    cleared = source ? withoutHoliday(source.period, replacing, state.eventDefs) : null
    if (!source || !cleared) return holFail('gone', 'That holiday is no longer there — it was changed on the Leave War.')
  }
  const typed = typeof h.name === 'string' ? h.name.trim().replace(/\s+/g, ' ') : ''
  const nameAsIs = !!replacing?.name && h.name === replacing.name
  if (typed.length > MAX_HOLIDAY_NAME && !nameAsIs) return holFail('bad', `A holiday's name is at most ${MAX_HOLIDAY_NAME} letters.`)
  /* no name typed: the squadron's own word for the kind (its first event type of that kind), else the standard one */
  const kind = h.kind === 'ph' ? 'off' : 'free'
  /* (the name as the form opened with it is the holiday's own, its spaces and its length too, which the event window does not limit: nothing of his to tidy) */
  const name = nameAsIs ? h.name : typed || state.eventDefs.find(d => d.kind === kind)?.name || (h.kind === 'ph' ? 'PH' : 'Off day')
  /* its short form ("On grid" — the plan §3.12, D652): one typed must be a short form; none typed stores none. (The dot, for a name with no letter or digit alone:
     the app's own sheet writes it, and it prints that anyway) */
  if (badShort(h.short) && (derivedShort(name) || !normShort(h.short))) return holFail('bad', SHORT_RULE)
  let short = normShort(h.short)

  if (replacing && source) {
    /* A CHANGE THAT NAMES NO SHORT FORM KEEPS THE ONE THE HOLIDAY HAD — while its name stands. Under a new name the
       old one would mis-name it, so it goes and the new name's own prints. */
    if (h.short === undefined && defKey(name) === defKey(replacing.name)) {
      const line = replacing.line
      const own = replacing.src === 'band'
        ? source.period.bands.find(b => b.line === line && b.from === replacing.from && b.to === replacing.to)?.short
        : replacing.src === 'day' && line != null
          ? dayEventShort(source.period.days.find(d => d.date === replacing.from) ?? { date: '', events: [], blocked: false, blockedReason: '', ph: false }, line)
          : null
      short = normShort(own)
      /* …or, a run of days made one bar: the letters any of its days carries, where they are what it prints anyway (as `eventPlan` has it, his D4970) */
      if (!short && replacing.src === 'day' && line != null) {
        const prints = shortOf(state.eventDefs, name, null)
        short = source.period.days.filter(d => d.date >= replacing.from && d.date <= replacing.to && defKey(d.events[line] ?? '') === defKey(name))
          .map(d => dayEventShort(d, line)).find(s => s === prints) ?? null
      }
    }
  }
  const draft: HolidayDraft = { kind: h.kind, name, from: h.from, to: h.to, ...(short ? { short } : {}) }
  /* WHAT HE LEFT ALONE IS NOT WRITTEN, as the event window has it (his D4970). The form hands its kind in always, and a PH that followed its preset was given one of
     its own by a Save with nothing changed: it stood on its own from then on, and the preset's next change passed it by. */
  let own: EventKind | null | undefined
  if (replacing && source && replacing.line != null && replacing.src !== 'flag' && h.kind === replacing.kind && defKey(name) === defKey(replacing.name)) {
    const at = replacing.line, stored: EventStored[] = replacing.src === 'band'
      ? source.period.bands.filter(b => b.line === at && b.from === replacing.from && b.to === replacing.to)
      : source.period.days.filter(d => d.date >= replacing.from && d.date <= replacing.to).map(d => dayStored(d, at))
    /* nothing changed at all: nothing to write. (A run of several days is still made the one bar it is listed as: [EVENT-WINDOW-LEADS] 53) */
    if ((replacing.src === 'band' || replacing.from === replacing.to) && name === replacing.name && h.from === replacing.from && h.to === replacing.to && stored.length && stored.every(s => h.short === undefined || normShort(s.short) === short))
      return { writes: [], draft, made: { ...replacing } }
    own = stored.find(s => s.kind)?.kind ?? (classifyEvent(state.eventDefs, name) === holidayEventKind(h.kind) ? null : undefined)
  }
  const target = warHolding(wars, draft.from)
  if (!target) {
    /* a period that starts inside the dates: no period made later can take them whole, so they are never "not yet" */
    const inside = wars.map(w => w.period).filter(p => p.start > draft.from && p.start <= draft.to).sort((a, b) => (a.start < b.start ? -1 : 1))[0]
    if (inside) {
      /* the two parts named (his D4741); three or more, a rare case, keep the sentence true for any number of them */
      const parts = holParts(wars, draft.from, draft.to)
      return holFail('crosses', parts.length === 2
        ? `The leave period “${inside.name}” starts on ${holDate(inside.start)}, inside those dates. Add ${parts[0]} and ${parts[1]} as two holidays.`
        : `Those dates run into ${holDate(inside.start)}, the start of the leave period “${inside.name}” — add each part as its own holiday.`)
    }
    return holFail('noperiod', `No leave period covers ${holDate(draft.from)} yet.`)
  }
  if (draft.to > target.period.end) return holFail('crosses', `Those dates run past ${holDate(target.period.end)}, the end of the leave period "${target.period.name}" — add each part to its own period.`)
  const base = source && source === target ? cleared! : target.period
  const line = freeEventLine(base, state.eventRows, draft.from, draft.to)
  if (line < 0) return holFail('full', rowsFull())
  const writes: Array<[string, Period]> = []
  if (source && source !== target) writes.push([source.period.id, cleared!])
  /* (a bar changed stays where it stood in the list, as in the event window: of two holidays on one day the calendars name the first) */
  const stood = replacing?.src === 'band' && source === target
    ? target.period.bands.findIndex(b => b.line === replacing.line && b.from === replacing.from && b.to === replacing.to) : -1
  writes.push([target.period.id, withHoliday(base, line, draft, own, stood)])
  return { writes, draft, made: { warId: target.period.id, src: draft.from === draft.to ? 'day' : 'band', line, from: draft.from, to: draft.to, kind: draft.kind, name: draft.name, ...(draft.short ? { short: draft.short } : {}) } }
}
/** what a holiday's write changes, in the shape an Undo's step is asked about (`stepChangesEvents`; ui/guard.ts) */
export type HolidayChange = { collection: 'lw.war'; id: string; op: 'put'; after: Period }
const changesOf = (writes: Iterable<[string, Period]>): HolidayChange[] => Array.from(writes, ([id, after]) => ({ collection: 'lw.war', id, op: 'put', after }))
/* THE ONE WRITE OF HOLIDAYS, one command however many they are, and the signal that closes the Leave War's open event window (his D4991). What it changes is worked out
   before it lands, and told once the command has gone through, the readers with it: they are repainted inside the command, before the number has moved. Refused at the last
   step nothing is told, and why comes back; '' where it was saved */
function writeHolidays(type: string, writes: Iterable<[string, Period]>, opts: { warId: string; note: string }): string {
  const changes = changesOf(writes), moved = stepChangesEvents(changes)
  const tell = () => { eventEpoch++; notify() }
  const answer = gestureAnswer(type, () => {
    for (const { id, after } of changes) updateWar(id, w => ({ ...w, period: after }))
    if (moved && !cmdDeferEffect(tell)) tell()
  }, opts)
  return answer.saved ? '' : notSavedWhy(answer.message)
}
function holidayRun(type: string, op: 'add' | 'change' | 'remove', writes: Array<[string, Period]>, what: { kind: string; from: string; to: string }): HolidayResult {
  /* the note Undo's words are made from (undo/describe.ts lwLabel) and its landing reads (state/undo-wire.ts) */
  if (!writes.length) return { ok: true }
  const note = JSON.stringify({ op, kind: what.kind, from: what.from, to: what.to })
  const why = writeHolidays(type, writes, { warId: writes[writes.length - 1]![0], note })
  return why ? holFail('refused', why) : { ok: true }
}
export function holidayAdd(h: HolidayDraft): HolidayResult {
  const plan = holidayPlan(h, null)
  if ('ok' in plan) return plan
  return holidayRun('lw.holiday.add', 'add', plan.writes, plan.draft)
}
export function holidayChange(line: HolidayRef, h: HolidayDraft): HolidayResult {
  if (!line || typeof line !== 'object') return holFail('gone', 'That holiday is no longer there — it was changed on the Leave War.')
  const plan = holidayPlan(h, line)
  if ('ok' in plan) return plan
  return holidayRun('lw.holiday.change', 'change', plan.writes, plan.draft)
}
/** THE RECORD `holidayAdd` would write for this holiday — its period, Event row, dates, name, kind and own short form — nothing written; null where it would
 *  refuse. Asked before the add, in the same press: after it, the answer is the next free row. */
export function holidayWhere(h: HolidayDraft): HolidayRef | null {
  const plan = holidayPlan(h, null)
  return 'made' in plan ? plan.made : null
}
/** Is that very record still there, exactly as it was written? Asked of the period itself, never of the Holidays list, which joins neighbours into one line and
 *  so lets a twin on another row, a longer bar or a neighbour's name answer for it (the form's "Saved: …", his D4741). */
export function holidayStands(ref: HolidayRef): boolean {
  const p = state.wars.find(w => w.period.id === ref.warId)?.period
  if (!p || ref.line === null) return false
  const kind = holidayEventKind(ref.kind), short = normShort(ref.short)
  if (ref.src === 'band') return p.bands.some(b => b.line === ref.line && b.from === ref.from && b.to === ref.to && b.text === ref.name && b.kind === kind && normShort(b.short) === short)
  const d = p.days.find(x => x.date === ref.from)
  return !!d && d.events[ref.line] === ref.name && dayEventKind(d, ref.line) === kind && normShort(dayEventShort(d, ref.line)) === short
}
/** What `holidayAdd` — or `holidayChange`, given the line being changed — would answer, worked out without writing anything: the import's
 *  preview asks it of each line of a sheet before he presses Add (D1501), the form before it names a day (HolidaysPanel.tsx). */
export function holidayCheck(h: HolidayDraft, replacing: HolidayRef | null = null): HolidayResult {
  const plan = holidayPlan(h, replacing)
  return 'ok' in plan ? plan : { ok: true }
}

/* HOLIDAYS BY FILE — "ADD n HOLIDAYS" (owner D1501, 29 Oct 26 — "an import first lists what it holds … and adds nothing
   until Add is pressed"). Every new line of the sheet in ONE command, `lw.holiday.import`: one Undo step ("adding 7
   holidays"), ALL OR NOTHING — each line is planned against the wars as the lines before it leave them (its period, its
   free Event row: `holidayPlan`, the one planner `holidayAdd` uses), and if any is refused nothing is written and the
   refusal names that line (`index`, the draft's place in the list). Inside the command a public holiday's own
   after-effects run as for one holiday (the gesture's `tellHolidays` — the OIL question for published work, D783).
   Admin only, as every holiday writer. */
export type HolidayImportResult = { ok: true; added: number } | { ok: false; index: number; reason: HolidayFail; message: string }
/* (the whole import worked out, or the line that stops it) */
function importPlan(drafts: HolidayDraft[]): Extract<HolidayImportResult, { ok: false }> | { writes: Map<string, Period>; firstWar: string } {
  if (state.role !== 'admin') return { ok: false, index: -1, reason: 'forbidden', message: 'Only an admin can change the holidays.' }
  if (!Array.isArray(drafts) || !drafts.length) return { ok: false, index: -1, reason: 'bad', message: 'There are no holidays to add.' }
  let wars = state.wars
  const changed = new Map<string, Period>()
  let firstWar = ''
  for (let i = 0; i < drafts.length; i++) {
    const plan = holidayPlan(drafts[i]!, null, wars)
    if ('ok' in plan) return plan.ok ? { ok: false, index: i, reason: 'bad', message: '' } : { ok: false, index: i, reason: plan.reason, message: plan.message }
    for (const [id, period] of plan.writes) {
      changed.set(id, period)
      if (!firstWar) firstWar = id
      wars = wars.map(w => (w.period.id === id ? { ...w, period } : w))
    }
  }
  return { writes: changed, firstWar }
}
export function holidaysImport(drafts: HolidayDraft[]): HolidayImportResult {
  const plan = importPlan(drafts)
  if ('ok' in plan) return plan
  const froms = drafts.map(d => d.from).sort(), tos = drafts.map(d => d.to).sort()
  /* the note Undo's words are made from (undo/describe.ts holidayLabel) and its landing reads (state/undo-wire.ts) */
  const note = JSON.stringify({ op: 'import', n: drafts.length, from: froms[0], to: tos[tos.length - 1] })
  const why = writeHolidays('lw.holiday.import', plan.writes, { warId: plan.firstWar, note })
  return why ? { ok: false, index: -1, reason: 'refused', message: why } : { ok: true, added: drafts.length }
}

/* (a Delete worked out, or why not) */
function removePlan(line: HolidayRef | null): HolidayResult | { writes: Array<[string, Period]> } {
  if (state.role !== 'admin') return holFail('forbidden', 'Only an admin can change the holidays.')
  const war = line && typeof line === 'object' ? state.wars.find(w => w.period.id === line.warId) : undefined
  const cleared = war && line ? withoutHoliday(war.period, line, state.eventDefs) : null
  if (!war || !cleared) return holFail('gone', 'That holiday is no longer there — it was changed on the Leave War.')
  return { writes: [[war.period.id, cleared]] }
}
export function holidayRemove(line: HolidayRef): HolidayResult {
  const plan = removePlan(line)
  return 'ok' in plan ? plan : holidayRun('lw.holiday.remove', 'remove', plan.writes, line)
}
/** WHAT A SAVE WOULD CHANGE, by the very plan the write uses, nothing written: a holiday added (no `line`), changed (both) or deleted (no `h`). Empty where it would be
 *  refused or has nothing to write. The Calendar window asks "Discard what you typed?" of it before it writes (ui/HolidaysPanel.tsx; his D4991) */
export function holidayWould(h: HolidayDraft | null, line: HolidayRef | null): HolidayChange[] {
  const plan = h ? holidayPlan(h, line) : removePlan(line)
  return 'ok' in plan ? [] : changesOf(plan.writes)
}
/** …and what an import's Add would */
export function holidaysImportWould(drafts: HolidayDraft[]): HolidayChange[] {
  const plan = importPlan(drafts)
  return 'ok' in plan ? [] : changesOf(plan.writes)
}

/** THE NAME OF THE EVENT that stands on this row with exactly these two ends, one day or one bar; null where none does. A waiting "Move…" knows its event by it. */
export function eventNameAt(line: number, from: string, to: string): string | null {
  const band = bandAt(state.period.bands, line, from)
  if (band) return band.from === from && band.to === to ? band.text : null
  return (from === to && state.period.days.find(d => d.date === from)?.events[line]) || null
}

/** Why an event move was refused. Mirrors `MoveResult` for the roster. */
export type EventMoveResult = 'moved' | { reason: 'nothing' | 'outside' | 'overlap' }

/** The validation half of `moveEvent`, held apart so the grid's landing preview
 *  can ask "would this move go?" BEFORE painting it — the same split (and the
 *  same drift-seam reason) `moveProblem`/`moveCells` keep for the roster.
 *  `from`/`to` are the event's own span: `from === to` for a plain single-day
 *  event, the band's two ends for a merged bar. Returns null when the move is
 *  clear, else the reason. Admin-only, like every event mutator. */
export function moveEventProblem(line: number, from: string, to: string, dayDelta: number): Exclude<EventMoveResult, 'moved'> | null {
  if (state.role !== 'admin') return { reason: 'nothing' }
  if (!dayDelta) return { reason: 'nothing' }
  const nFrom = addDays(from, dayDelta), nTo = addDays(to, dayDelta)
  if (nFrom < state.period.start || nTo > state.period.end) return { reason: 'outside' }
  const band = state.period.bands.find(b => b.line === line && b.from === from && b.to === to)
  if (band) {
    // the shifted span must not overlap ANOTHER band on this line (itself excluded)
    if (state.period.bands.some(b => b !== band && b.line === line && nFrom <= b.to && b.from <= nTo)) return { reason: 'overlap' }
    // …nor an event of one day, which the landing would wipe (his D4950)
    if (state.period.days.some(d => d.date >= nFrom && d.date <= nTo && (d.date < from || d.date > to) && !!d.events[line])) return { reason: 'overlap' }
  } else {
    // a plain single-day event: there must be one to move, and its one landing
    // day must be free of a band and of another day's event on this line
    const sday = state.period.days.find(d => d.date === from)
    if (!sday || !sday.events[line]) return { reason: 'nothing' }
    if (bandCoversDate(state.period.bands, line, nFrom)) return { reason: 'overlap' }
    const tday = state.period.days.find(d => d.date === nFrom)
    if (tday && tday.events[line]) return { reason: 'overlap' }
  }
  return null
}

/** Move a whole event — a merged band OR a single-day event — by a day-delta:
 *  the event-line counterpart of `moveCells` (owner, 31 Aug 26 — "drag an
 *  existing event to move it, just like LL"). ONE atomic write, so it is one
 *  undo step and never leaves a half-moved event; validated by
 *  `moveEventProblem` first, so a refused move changes nothing. A band keeps its
 *  text and instance tag; a single-day event carries its stored `eventKinds`
 *  tag along. Admin-only. */
export function moveEvent(line: number, from: string, to: string, dayDelta: number): EventMoveResult {
  const problem = moveEventProblem(line, from, to, dayDelta)
  if (problem) return problem
  const nFrom = addDays(from, dayDelta), nTo = addDays(to, dayDelta)
  const band = state.period.bands.find(b => b.line === line && b.from === from && b.to === to)
  if (band) {
    updateCurrent(w => ({
      ...w,
      period: {
        ...w.period,
        /* text, kind AND short form travel (the build plan §3.12, finding C): the band was re-made from its dates,
           text and kind, and a short form typed for it would have been dropped by the move */
        bands: [...w.period.bands.filter(b => b !== band), { line, from: nFrom, to: nTo, text: band.text, kind: band.kind ?? null, ...(normShort(band.short) ? { short: normShort(band.short)! } : {}) }],
        // clear any stray per-day text under the new span, the same rule addEventBand applies
        days: w.period.days.map(d => (d.date >= nFrom && d.date <= nTo && d.events[line]) ? writeDayEvent(d, line, '', null) : d),
      },
    }))
  } else {
    const src = state.period.days.find(d => d.date === from)
    const text = src?.events[line]
    if (!text) return { reason: 'nothing' }
    const kind = (src?.eventKinds?.[line] ?? null) as EventKind | null
    const short = src ? dayEventShort(src, line) : null                  // …and its short form goes with it
    updateCurrent(w => ({
      ...w,
      period: {
        ...w.period,
        days: w.period.days.map(d => {
          if (d.date === from) return writeDayEvent(d, line, '', null)   // clear the source
          if (d.date === nFrom) return writeDayEvent(d, line, text, kind, short) // land the target
          return d
        }),
      },
    }))
  }
  return 'moved'
}

/** Add one more EVENT row (owner, 18 Aug 26 — "add more event rows if needed"),
 *  up to `MAX_EVENT_ROWS`. ADMIN-gated; returns whether it grew so a control
 *  can disable at the cap. Nothing to migrate — a day's `events` array grows
 *  the first time the new row is written into (`writeEventLine`), and a row
 *  past a day's stored length reads '' until then. */
export function addEventRow(): boolean {
  if (state.role !== 'admin') return false
  if (state.eventRows >= MAX_EVENT_ROWS) return false
  state = withCurrent({ ...state, eventRows: state.eventRows + 1 })
  persistNotify()
  return true
}

/**
 * THE SANS ENABLE FUNCTION (owner, 18 Aug 26 — "we will not show the SANS in
 * the leave war however there is a function to still enable this"). SANS
 * aircrew are excluded from the roster PROJECTION by default; flipping this on
 * asks the next projection to include them. The switch itself changes no
 * roster — sync.ts's reprojectRoster reads it and re-projects on the notify
 * this write fires, so the rows appear (or leave) at once. ADMIN-gated like
 * every squadron-wide config; surfaced in the matrix's Rearrange toolbar.
 */
export function setShowSans(on: boolean): boolean {
  if (state.role !== 'admin') return false
  if (state.showSans === !!on) return true
  state = withCurrent({ ...state, showSans: !!on })
  persistNotify()
  return true
}

/** Why removing the last event row was refused. */
export type RemoveEventRowResult = 'removed' | 'min' | 'nonempty' | 'forbidden'

/** Remove the LAST event row. ADMIN-gated, never below the default two, and
 *  refused if that row still carries any text or band on the current war
 *  (`'nonempty'`) so nothing vanishes unseen — the admin clears it first. This
 *  guard is also what keeps `columnKindFor` honest: it scans every stored event
 *  line, so a row is only ever dropped from view once it is provably empty. */
/* Does ANY war hold text or a band on this event line? `eventRows` is
   squadron-wide across every war, so the remove guard below (and the button
   state in Matrix.tsx) must look at ALL of them (review fix, 19 Aug 26) —
   checking only the open war let an admin remove a row that still carried an
   "Exercise" in another year's war, leaving that text, its column tint and
   its OIL effects invisible with nothing left to see or clear them by. */
export function eventRowUsed(line: number): boolean {
  return state.wars.some(w =>
    w.period.days.some(d => (d.events[line] ?? '') !== '') ||
    w.period.bands.some(b => b.line === line))
}

export function removeEventRow(): RemoveEventRowResult {
  if (state.role !== 'admin') return 'forbidden'
  if (state.eventRows <= DEFAULT_EVENT_ROWS) return 'min'
  if (eventRowUsed(state.eventRows - 1)) return 'nonempty'
  state = withCurrent({ ...state, eventRows: state.eventRows - 1 })
  persistNotify()
  return 'removed'
}

/* THE EVENT-TYPE LIBRARY writers. Admin-only, squadron-wide, persisted under
   the `eventdefs` key. Each wraps a pure helper from engine/eventdefs.ts and
   returns its error sentence unchanged so the sheet can show it; a successful
   edit republishes state, saves and notifies like every other write.

   Every one of them goes through here, and a name that goes leaves its events what they were, in every year of the squadron (his D4970:
   engine/presetkeep.ts), in the same write: one Undo takes both back. */

function commitEventDefs(result: EventDef[] | string): string | null {
  if (typeof result === 'string') return result
  const keep = keepsEvents(state.eventDefs, result)
  const wars = !keep ? state.wars : state.wars.map(w => { const period = keep(w.period); return period === w.period ? w : { ...w, period } })
  state = withCurrent({ ...state, wars: wars.some((w, i) => w !== state.wars[i]) ? wars : state.wars, eventDefs: result })
  persistNotify()
  return null
}

export function addEventType(name: string, kind: EventKind, short?: string): string | null {
  if (state.role !== 'admin') return 'Only an admin can edit event types'
  return commitEventDefs(addEventDef(state.eventDefs, name, kind, short))
}

export function updateEventType(index: number, patch: { name?: string; kind?: EventKind; short?: string }): string | null {
  if (state.role !== 'admin') return 'Only an admin can edit event types'
  return commitEventDefs(updateEventDef(state.eventDefs, index, patch))
}

export function removeEventType(index: number): boolean {
  if (state.role !== 'admin') return false
  const next = removeEventDef(state.eventDefs, index)
  if (next === state.eventDefs) return false
  commitEventDefs(next)
  return true
}

export function resetEventTypes(): void {
  if (state.role !== 'admin') return
  commitEventDefs(seedEventDefs())
}

/* THE OIL TRACKER writers (owner, 2 Sep 26 — "admin can only edit the list,
   members can only view it"). ADMIN-GATED at the write path like every other
   management surface. The tracker itself is DERIVED (engine/oiltracker.ts);
   what an admin writes is the LEDGER (a grant, a correction, an edit or a
   deletion of one — the first interface the ledger has ever had) and the
   POLICY (expiry, default history window). Earned FO/HO days are never
   written here: they are the publish wire's cells, read straight off the
   grid, and a ledger copy would be the two-records-of-one-fact counters.ts
   refuses. */

export const MAX_REASON = 120
/** The optional "given by" on a grant (owner, 2 Sep 26) — a name or a post.
 *  ONE literal, defined with the record field it also caps (engine/warrecs.ts)
 *  and re-exported here so every existing caller keeps its import. */
export { MAX_GIVEN_BY }
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

/** Everything a figure needs to read a person's number, from the live state
 *  — ONE builder so the column, the picker, the breakdown, the Cinch sheet,
 *  the bid-time warning and the tracker all read the same OIL policy and the
 *  same "today". Four hand-built literals used to do this; they could drift. */
export function figureCtxOf(): FigureCtx {
  // `eventDefs` and `people` feed the weekend/PH charging rule (charge.ts,
  // 3 Sep 26): which typed words are a holiday, and who is a pilot.
  // the MERGED wars (design §4.2 FB2-01): approved leave lives in the Inputs now
  const wars = getState().wars
  return { openings: state.openings, ledger: state.ledger, sources: [...wars, outsideSource(wars)], oilPolicy: state.oilPolicy, asOf: localToday(), eventDefs: state.eventDefs, people: state.people }
}

/* THE ABSENCES ON DATES NO LEAVE PERIOD HOLDS, as one more source with no period (Fable's read of the Leave War, F1,
   22 Nov 26). The wars' own views end at their periods, so OIL leave filed on the Inputs page for next year — the
   ordinary case every November and December, before that year's period is made — was never taken off his OIL, while
   the same leave as LL came off his LVE at once (the leave-year engine reads `dayRecsOf`, every date: reading 17). This
   hands the figures the rest of the absence index: a date a period holds is left to that war, so nothing counts twice;
   a source with no period is charged by the weekday rule (charge.ts `held`): only a weekend is excused out here, so
   making the period later moves the figure only where it marks a weekday public holiday (LL behaves the same). It
   widens every figure read through this context alike — CCL, FCL, CL, PL, the totals — as the leave-year engine already
   reads those dates (reading 17). Only absences live out here: a bid exists only inside a war, an award is a ledger entry read apart. Built
   once per absence index and set of wars. */
/* …and, since the squadrons (merge.ts ownAbsenceRows), only the absences that are this war's squadron's, by the rule the
   merged rows and the leave-year engine's dayRecsOf read — a man's days with his other squadron are never charged here.
   Keyed on the absence version, which moves with the index and with the squadron rows the split reads. */
let OUTSIDE: { ver: number; wars: unknown; src: LeaveSource } = { ver: -1, wars: null, src: { grid: {}, states: {}, views: {} } }
function outsideSource(wars: readonly MergedWar[]): LeaveSource {
  const ver = absenceVersion()
  if (OUTSIDE.ver === ver && OUTSIDE.wars === wars) return OUTSIDE.src
  const views: Views = {}
  for (const pid of absenceRows().keys()) {
    const days = ownAbsenceRows(pid)
    if (!days) continue
    let row: Record<string, DayView> | undefined
    for (const [date, list] of days) {
      if (!list.length || warHolding(wars as unknown as LeaveWar[], date)) continue
      ;(row ??= {})[date] = dayView(list)
    }
    if (row) views[pid] = row
  }
  OUTSIDE = { ver, wars, src: { grid: {}, states: {}, views } }
  return OUTSIDE.src
}

/** What a leave FILL would do to the balance it spends — the one question both leave sheets ask before taking someone
 *  below zero (the one-day sheet, a day or a picked range; the drag-selection sheet since his ruling D418, 29 Sep 26,
 *  "Drag asks too"), and the "left" each leave button shows. `before` and `after` are the SAME figure the grid shows
 *  beside his name: since M5a his War bal of the kind the code spends (engine/leaveyear.ts, read through
 *  `leaveFiguresOf` — the build spec §1.4, §1.6), before and with the fill as its what-if (each day's undecided request on
 *  the half it takes replaced, the other half kept — the store's own fill rule). OIL is not a typed kind (D1209) and stays
 *  the tracker's FIFO-and-expiry ledger, read of the wars as the fill would leave them (`withFill`). Only the days the
 *  store would write count (`cellProblem` refuses the rest). null for leave that spends no balance. The sheets ask when
 *  `after` is below zero AND below `before` (`belowzero.ts goesBelow`) — a fill that spends nothing never asks, even of a
 *  man already in the red (Astra's final read, F4). */
export function balanceAfterFill(personId: string, dates: readonly string[], code: string): { counter: CounterName; before: number; after: number; notTyped?: true } | null {
  const spends = leaveCodeOf(code)?.spends
  if (!spends) return null
  const counter = spends.counter
  const writes = dates.filter(d => !cellProblem(personId, d, code))
  if (counter === 'oil') {
    const ctx = figureCtxOf()
    const read = (sources: FigureCtx['sources']) => oilLedgerOf({ ...ctx, sources }, personId).balance
    const before = read(ctx.sources)
    return { counter, before, after: writes.length ? read(withFill(ctx.sources, personId, writes, code)) : before }
  }
  const kind = BAL_KINDS.find(k => KIND_COUNTER[k] === counter)
  if (!kind) return null
  const now = leaveFiguresOf(personId).kinds[kind]
  const before = now.war
  /* A BALANCE NEVER TYPED (D2746, question 11 A): the below-zero question waits until there is a figure. The fill's figures
     are still worked out from 0 as before (the leave buttons' "left"); `notTyped` tells the asking doors (belowzero.ts
     goesBelow) not to ask */
  const nt = now.notTyped ? { notTyped: true as const } : {}
  if (!writes.length) return { counter, before, after: before, ...nt }
  const cell = parseCell(code)
  const after = leaveFiguresOf(personId, { dates: writes, code: cell?.type ?? code, portion: cell?.portion ?? 'full' }).kinds[kind].war
  return { counter, before, after, ...nt }
}

/** WHAT A BID WOULD DO TO MANNING — the bid windows' day line (D1144, D1213; M3): each day of `dates` the store would
 *  write (`cellProblem` refuses the rest, as `balanceAfterFill` does), read off the war on screen as the fill would leave
 *  it (engine/whatif.ts — the grid's own rules). `judge` says where an Available figure stands that day (leavewar/sync.ts
 *  `bidDayLine` hands in the day's Required and the row's points). A day the store would NOT write still gets the day as it
 *  stands where he is already away on it — his approved leave, which a second write may not go over (his D1296; the
 *  batch's walk, 24 Oct 26: the admin's window on his own approved LL drew no line at all); any other refused day is left
 *  out. [] where no day is left. */
export function bidWhatIf(personId: string, dates: readonly string[], code: string, judge: (seat: 'p' | 'w', have: number, date: string) => '' | WhatIfLevel): DayWhatIf[] {
  if (!dates.length) return []
  /* the MERGED war on screen — approved leave lives in the Inputs and reaches the war's views only through getState()
     (as figureCtxOf reads it) */
  const st = getState()
  const war: WhatIfWar = { people: st.people, grid: st.grid, states: st.states, requirements: st.requirements, views: st.views, avail: availRules() }
  const out: DayWhatIf[] = []
  for (const d of dates) {
    const w = cellProblem(personId, d, code) ? standingWhatIf(war, personId, d, judge) : dayWhatIf(war, personId, d, code, judge)
    if (w) out.push(w)
  }
  return out
}

export function setOilPolicy(patch: Partial<OilPolicy>): boolean {
  if (state.role !== 'admin') return false
  // Through the untrusted reader on purpose: it is the one place the bounds
  // live, so a sheet cannot store a policy the next boot would throw away.
  const next = readOilPolicy({ ...state.oilPolicy, ...patch })
  if (!next) return false
  state = withCurrent({ ...state, oilPolicy: next })
  persistNotify()
  return true
}

/**
 * DAYS COME IN HALVES, AND THAT IS A GUARD RAIL (owner, 21 Sep 26 — "put a
 * guard rail to make sure that only 0.5 multiples can be input just like the
 * oil tracker", after "For any type of leave, be it on the inputs or oil
 * tracker or leave war or oil credits it should always round off … This is to
 * prevent bugs and calculation of the leave balances easier").
 *
 * A half day is the smallest thing the grid ever CHARGES, so an odd quantity
 * can never be drawn down cleanly: a remainder under a half strands in the
 * balance and every figure that touches it carries a fraction nobody can
 * spend. That is the bug he is naming, and REFUSING the input is what
 * prevents it — he asked for a guard rail, not a silent correction, because
 * a number quietly changed after it was typed is the very thing this app has
 * spent two days removing.
 *
 * This RESTORES his 6 Sep 26 rule and extends it to the door that had
 * escaped it. It withdraws his own earlier ask on 21 Sep that an odd number
 * be accepted — he saw what it cost and reversed himself the same hour.
 *
 * ONE RULE AND ONE MESSAGE, EVERY POOL AND EVERY DOOR: the war's award, the
 * OIL tracker's grant, a correction, and every other leave type. (The Inputs
 * page needs nothing — leave there is whole or half days by construction,
 * with no way to type a quantity at all.) The war used to word it its own
 * way, which is the drift seam the house rules name: two sentences for one
 * rule drift apart the moment one of them is edited.
 */
const isHalfStep = (n: number) => Math.abs(n * 2 - Math.round(n * 2)) < 1e-9
export const HALF_STEP_MSG = 'Days come in halves — 1, 1.5, 2 …'

/** Which pools NEED a reason on a credit. OIL keeps the tracker's rule — a
 *  credit with no reason is the untraceable free text the ledger replaced;
 *  the other pools take a bare number from the grid (owner, 6 Sep 26 —
 *  "reason only for OIL"). ONE predicate: the writer, the edit path and the
 *  credit form all read it. */
export const reasonRequired = (counter: CounterName): boolean => counter === 'oil'

/** The sentence that stops a bad ledger write, or null. Stricter than the
 *  boot reader (which tolerates any string date and a zero amount, so an
 *  older stored ledger still loads): a NEW entry with no date or nothing in
 *  it is a mistake worth telling the admin about. ONE body for every door;
 *  `requireReason` is the door's own rule (§2.2 of the award plan — the
 *  tracker's form and the figures bar require a reason for OIL, the grid's
 *  +OIL panel never has). */
function ledgerProblem(counter: CounterName, amount: number, date: string, reason: string, givenBy = '', requireReason = reasonRequired(counter)): string | null {
  if (!Number.isFinite(amount) || amount === 0) return 'The amount must be a number other than 0'
  if (!isHalfStep(amount)) return HALF_STEP_MSG
  /* ONE CEILING FOR ONE RECORD (both final reads, Astra OA-001 / Fable F4): an OIL award is at most MAX_GRANT_DAYS
     whichever door gives or changes it — the grid's doors always said so, the tracker's form and editor did not, and
     since the grid's award opens in the tracker's editor the same record had two limits. A correction is not an award;
     the ceiling is not its rule. */
  if (counter === 'oil' && amount > MAX_GRANT_DAYS) return `That is more than ${MAX_GRANT_DAYS} days`
  if (!ISO_DAY.test(date)) return 'Pick a date'
  const clean = reason.trim()
  if (!clean && requireReason) return 'Give a reason'
  if (clean.length > MAX_REASON) return `A reason is at most ${MAX_REASON} characters`
  if (givenBy.trim().length > MAX_GIVEN_BY) return `Given by is at most ${MAX_GIVEN_BY} characters`
  return null
}

/** A NEW ledger entry's id — opaque and never re-minted (Astra's round-2 read, R2-03; Fable's, N5). Each entry is its
 *  own record in the command layer now, so an id is that record's identity: the old `ol-N` "one past the highest
 *  stored" handed an undone entry's id to the next award, which then shared its undo key. Stored ids of any shape
 *  still read. */
const ledgerId = (): string => newRecId('ol-')

/** The approver stamped on a grant: the CALLSIGN of whoever is viewing
 *  (`viewer` is a person id and would leak on screen), or "admin". */
/* the signed-in person's callsign from Raptor's whole roster, mirrored by the sync beside the
   viewer (leavewar/sync.ts): the war's own roster leaves out a SANS man (unless shown) and an
   archived callsign, and an admin who is either still grants — his stamp names him, never
   "admin" (Fable's code read, 26 Sep 26; D166 (5)). View state, not persisted. */
let VIEWER_CS: string | null = null
export function setViewerCallsign(cs: string | null): void { VIEWER_CS = cs }
function approverName(): string {
  return state.people.find(p => p.id === state.viewer)?.callsign ?? VIEWER_CS ?? 'admin'
}
/** WHO ENTERED IT AND WHEN (owner, D200 (2), 26 Sep 26): the signed-in person's ID — drawn by his LIVE callsign where
 *  shown — and the time, stamped by the store on a NEW entry and kept through every edit (who changed it is the change
 *  history's line). No person (a session tied to none) stamps only the time. */
function entered(): { enteredBy?: string; enteredAt: string } {
  return { ...(state.viewer ? { enteredBy: state.viewer } : {}), enteredAt: new Date().toISOString() }
}
/** The command a ledger write runs as (Astra's round-2 read, R2-01): an OIL AWARD is its own row of the permissions
 *  table, every other entry the ledger's. */
const ledgerType = (counter: CounterName, amount: number): string => (isOilAward({ counter, amount }) ? 'lw.award' : 'lw.ledger')

/**
 * Credit a pool to one or many people at once — the tracker's "credit N
 * people" (owner: "drag and select all WSOs to put OIL, date and reason"),
 * and since 6 Sep 26 the figures bar's "+2 for everyone I dragged" on ANY
 * balance. A NEGATIVE amount is a correction, not a second mechanism
 * (§Counters). A positive OIL credit is an OIL AWARD — the one kind of hand-given
 * OIL, drawn on the grid on its date (D400, D402). A reason is REQUIRED for OIL
 * here, as it always was (a direct blank call is refused — Astra's plan read F08).
 * Returns the error sentence for the form, or null on success.
 * One command for the whole batch → one persist, one undo step.
 * An HO (an OIL award of half a day) takes `half` — the half the admin picked (D1164); none picked, each person's own
 * default (`defaultAwardHalf`: the other half beside a half-day box, else the morning). Every other entry ignores it.
 */
export function grantTo(personIds: string[], counter: CounterName, amount: number, date: string, reason: string, givenBy = '', half?: Half): string | null {
  if (state.role !== 'admin') return `Only an admin can credit ${counterLabel(counter)}`
  const ids = [...new Set(personIds)].filter(id => state.people.some(p => p.id === id))
  if (!ids.length) return 'Pick at least one person'
  const problem = ledgerProblem(counter, amount, date, reason, givenBy)
  if (problem) return problem
  /* A7 (the fix read of the reshape, opus-3 F5 / fable-3 F5; his D2243 Q3): a day that is another squadron's takes no award
     and no credit here (`putList`'s rule, said of the ledger) — the app's generic words, nothing written for anyone */
  const gone = isOilAward({ counter, amount }) ? deletedAwardWhy(ids.map(personId => ({ personId, date }))) : null
  if (gone) return gone
  if (ids.some(id => notThisWarsDay(id, date))) return NOT_SAVED
  const approvedBy = approverName()
  const by = givenBy.trim()
  const who = entered()
  const ho = counter === 'oil' && amount === 0.5      // an HO award — the one entry with a half
  const entries: Ledger = ids.map(personId => ({
    id: ledgerId(), personId, counter, amount, date, reason: reason.trim(), approvedBy,
    ...(by ? { givenBy: by } : {}), ...who,
    ...(ho ? { half: pickedHalf(half) ?? defaultAwardHalf(personId, date) } : {}),
  }))
  gesture(ledgerType(counter, amount), () => {
    state = withCurrent({ ...state, ledger: [...state.ledger, ...entries] })
    persistNotify()
  })
  return null
}

/** The OIL case of `grantTo` — kept so the tracker and its tests read as they
 *  always did. */
export function grantOil(personIds: string[], amount: number, date: string, reason: string, givenBy = '', half?: Half): string | null {
  return grantTo(personIds, 'oil', amount, date, reason, givenBy, half)
}

/** Edit a ledger entry in place — amount, date, reason or given by. The approver and who entered it stay; the change
 *  history records who changed it. Three rules keep an OIL AWARD one fact (the award plan, §2.2 and §2.5):
 *  - ITS DATE IS FIXED (D260's reading: an award never moves — its date is the day it was earned and sets when it runs
 *    out; one on the wrong day is removed and given again). Refused only when the date CHANGES — the tracker's Save
 *    sends the date every time (Fable's round-2 read, N1). A correction and every other pool keep their date editor.
 *  - AN OIL ENTRY KEEPS ITS SIGN: an award never becomes a correction or back, or an award could be re-dated in three
 *    steps (Fable's round-2 read, N2).
 *  - ITS REASON: an award keeps one if it had one, and never has to invent one it never had (given on the grid with
 *    none); a correction always needs one; every other pool keeps its own rule (Astra's round-2 read, R2-05).
 *  - ITS HALF (D1164): an award that is (or becomes) an HO takes the half named; none named, an HO keeps the one it has
 *    (an old HO with none still reads as the morning) and an FO turned HO takes the day's default (`defaultAwardHalf`).
 *    One that stops being half a day drops it. */
export function updateLedgerEntry(id: string, patch: { amount?: number; date?: string; reason?: string; givenBy?: string; half?: Half }): string | null {
  // The ENTRY first, then the role — so the refusal can name the pool it is
  // about (review, 6 Sep 26). An id that names nothing answers "That entry is
  // gone" first, which is true for a member and an admin alike.
  const cur = state.ledger.find(e => e.id === id)
  if (!cur) return 'That entry is gone'
  if (state.role !== 'admin') return `Only an admin can edit ${counterLabel(cur.counter)}`
  const amount = patch.amount ?? cur.amount
  const date = patch.date ?? cur.date
  const reason = patch.reason ?? cur.reason
  const givenBy = (patch.givenBy ?? cur.givenBy ?? '').trim()
  const award = isOilAward(cur)
  if (award && date !== cur.date) return 'An OIL award stays on its day — delete it and give it again on the right one'
  if (cur.counter === 'oil' && Math.sign(amount) !== Math.sign(cur.amount)) return award
    ? 'An OIL award stays an award — delete it and enter a correction instead'
    : 'A correction stays a correction — delete it and give an award instead'
  const requireReason = award ? cur.reason.trim() !== '' : reasonRequired(cur.counter)
  const problem = ledgerProblem(cur.counter, amount, date, reason, givenBy, requireReason)
  if (problem) return problem
  /* an FO turned HO takes the default of the day the entry ENDS on (`date`), never the one it had (the scenario designer's
     M4, 23 Oct 26). An award never changes its day today — refused above (D260) — so the two are the same date; read
     from the new one, the default stays right if that rule is ever relaxed. */
  const half: Half | undefined = award && amount === 0.5
    ? pickedHalf(patch.half) ?? (cur.amount === 0.5 ? cur.half : defaultAwardHalf(cur.personId, date, cur.id))
    : undefined
  if (amount === cur.amount && date === cur.date && reason.trim() === cur.reason && givenBy === (cur.givenBy ?? '') && half === cur.half) return null
  /* …nor an award left, or moved, on a day from his delete on (R1-3): asked of the day it would end on */
  const gone = award ? deletedAwardWhy([{ personId: cur.personId, date }]) : null
  if (gone) return gone
  /* A7: an entry on a day now another squadron's is not changed here, nor moved onto one (taking it away still goes) */
  if (notThisWarsDay(cur.personId, date) || notThisWarsDay(cur.personId, cur.date)) return NOT_SAVED
  gesture(ledgerType(cur.counter, cur.amount), () => {
    state = withCurrent({
      ...state,
      ledger: state.ledger.map(e => {
        if (e.id !== id) return e
        const { givenBy: _g, half: _h, ...rest } = e
        return { ...rest, amount, date, reason: reason.trim(), ...(givenBy ? { givenBy } : {}), ...(half ? { half } : {}) }
      }),
    })
    persistNotify()
  })
  return null
}

export function removeLedgerEntry(id: string): boolean {
  if (state.role !== 'admin') return false
  const cur = state.ledger.find(e => e.id === id)
  if (!cur) return false
  return gesture(ledgerType(cur.counter, cur.amount), () => dropLedgerIds([id]))
}

/* =====================================================================
   M5a — A PERSON'S LEAVE FIGURES (the build spec §1, §3; engine/leaveyear.ts)
   ---------------------------------------------------------------------
   One engine every screen reads: the store hands it one man's records on every date and the world beside them, and
   remembers the answer until anything it reads changes. The writers below are the only doors that change a typed
   figure, a grade, the grades list or the lock — each its own named command, so the gate asks the right row of the
   permissions table (state/perms.ts COMMAND_OPS) and Undo names it. */

/** Who a figure is about when he has no row on the war (a SANS man while SANS is off): sync.ts installs the lookup
 *  (`warIdentityIfHidden`'s source), so the pilots' 15-day rule reaches him too (the spec §4). */
let HIDDEN_IDENTITY: ((id: string) => Person | null) | null = null
export function setHiddenIdentityLookup(fn: ((id: string) => Person | null) | null): void { HIDDEN_IDENTITY = fn; FIG_CACHE.clear() }

/** EVERY RECORD OF ONE PERSON ON EVERY DATE: his absences from the Inputs — on every date, whatever period holds it, as
 *  the absence index is war-agnostic (so leave on a date no period covers still counts — reading 17) — and the war's
 *  requests on him. */
export function dayRecsOf(pid: string): DayRecs {
  const out = new Map<string, Contrib[]>()
  /* …that are THIS war's (W2-F2 — merge.ts AbsenceOwner): a man who moved has his old squadron's leave in its war alone */
  const abs = ownAbsenceRows(pid)
  if (abs) for (const [d, list] of abs) out.set(d, [...list])
  for (const w of getState().wars) {
    const row = w.views[pid]
    if (!row) continue
    for (const d of Object.keys(row)) {
      const req = row[d]!.all.filter(c => c.kind === 'request')
      if (req.length) out.set(d, [...(out.get(d) ?? []), ...req])
    }
  }
  return out
}

/** the squadron's grades list as it stands — the starting five until an admin first edits it (narrow read 6) */
export function gradesList(): readonly GradeDef[] { return state.grades ?? START_GRADES }
/** the grades still on the list (a deleted one keeps its record for past 1 Jans — finding 11), in the admin's order */
export function liveGrades(): GradeDef[] {
  const today = memberToday()
  return gradesList().filter(g => !g.goneFrom || g.goneFrom > today).slice().sort((a, b) => a.order - b.order)
}
/** his grade today, null for "No grade" — a grade deleted since reads as none */
export function gradeOf(pid: string): GradeDef | null {
  const today = memberToday()
  let id: string | null = null
  for (const e of state.gradeHist[pid] ?? []) if (e.from <= today) id = e.id
  const g = id ? gradesList().find(x => x.id === id) : undefined
  return g && (!g.goneFrom || g.goneFrom > today) ? g : null
}
/** the days a grade adds on the next 1 Jan, as its list reads today ("+36") */
export function gradeDaysNow(g: GradeDef): number {
  const today = memberToday()
  let n = 0
  for (const d of g.days) if (d.from <= today) n = d.n
  return n
}
export function balancesLocked(): boolean { return state.balLock }

/** THE PEOPLE A COUNT OF ONE MAN'S DAYS IS ASKED OF — the war's roster, and him too where he has no row (a SANS man while
 *  SANS is off the war: the spec §4), so the pilots' 15-day rule (engine/charge.ts isPilot) knows his seat. The engine's
 *  world and Approvals' DAYS (approvals.ts ownDays) read this one list, so the two never part (the code read's 5). */
export function peopleCountedFor(pid: string): Person[] {
  const hidden = HIDDEN_IDENTITY && !state.people.some(p => p.id === pid) ? HIDDEN_IDENTITY(pid) : null
  /* …with HIS OWN stored posting laid on (withStored): the bare projection has no post-in date, so a leave before it came
     off a hidden man's balance (D2747 — both scenario designers of [LW-POSTIN-BALANCE], 27 Nov 26) */
  return hidden ? [...state.people, withStored(hidden)] : state.people
}
function leaveWorld(pid: string): LeaveYearWorld {
  return {
    wars: getState().wars, today: memberToday(),
    ctx: { eventDefs: state.eventDefs, people: peopleCountedFor(pid) },
    balances: state.balances, openings: state.openings, ledger: state.ledger, grades: gradesList(), gradeHist: state.gradeHist,
  }
}
/* remembered until anything the engine reads changes — the merged wars (they carry the requests and the periods), the
   absence index, the figures, the grades, the ledger, the roster, the event types and the app's today */
const FIG_CACHE = new Map<string, PersonFigures>()
let FIG_KEY: unknown[] = []
function figKey(): unknown[] {
  const st = getState()
  /* …and the stored postings: a hidden man's post-in date is read from them (peopleCountedFor — D2747) */
  return [st.wars, absenceVersion(), state.balances, state.gradeHist, state.grades, state.ledger, state.openings, state.people, state.postOuts, state.eventDefs, memberToday()]
}
/** EVERY FIGURE OF ONE PERSON (engine/leaveyear.ts personFigures) — the person window, the Balances page, the grid's
 *  figure beside his name, My leave, Approvals' LVE BAL and the bid windows all read this one answer. */
export function leaveFiguresOf(pid: string, whatIf?: WhatIf): PersonFigures {
  if (whatIf) return personFigures(leaveWorld(pid), pid, dayRecsOf(pid), whatIf)
  const key = figKey()
  if (key.length !== FIG_KEY.length || key.some((k, i) => k !== FIG_KEY[i])) { FIG_CACHE.clear(); FIG_KEY = key }
  let hit = FIG_CACHE.get(pid)
  if (!hit) { hit = personFigures(leaveWorld(pid), pid, dayRecsOf(pid)); FIG_CACHE.set(pid, hit) }
  return hit
}
/** what the engine needs to answer a range question (Days taken, the grid's second line) — the same world */
export function leaveWorldOf(pid: string): { world: LeaveYearWorld; days: DayRecs } {
  return { world: leaveWorld(pid), days: dayRecsOf(pid) }
}
/** the snapshot the store builds now for his kind — what a typed figure keeps, and what the gate compares (finding 9) */
export function snapshotNow(pid: string, kind: BalKind): SnapEntry[] {
  return snapshotOf(dayRecsOf(pid), kind)
}

const isHalfFig = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && Number.isInteger(n * 2)
/** WHY a typed figure cannot be saved, or null — the store's own refusal (the gate repeats every part of it at the
 *  commit, so no other door gets round it). The words are what the box shows. */
export function balanceProblem(pid: string, kind: string, amount: number, cf?: number): string | null {
  if (!isBalKind(kind)) return 'OIL is not typed here: it comes from the OIL tracker'
  if (!isHalfFig(amount)) return 'Type a whole number or a half, like 17 or 17.5'
  if (Math.abs(amount) > FIG_MAX) return `Type a figure from −${FIG_MAX} to ${FIG_MAX}`
  if (cf !== undefined && (kind !== 'LVE' || !isHalfFig(cf) || cf < 0 || cf > Math.max(amount, 0))) return `Carried forward is from 0 to ${Math.max(amount, 0)}`
  if (state.role !== 'admin') {
    if (!state.viewer || pid !== state.viewer) return 'You can change only your own figures'
    if (state.balLock) return 'Locked by admin'
  }
  /* A FIGURE IS TYPED ONLY FOR A MAN OF THE WAR LOADED (the sign-in kinds review's K5 — D1695, D2197: his own leave figures
     stay in his own squadron): on its roster, or in its posting records; a man it has no row of only where today is this
     war's squadron's for him (a SANS man while SANS is off — the spec §4). The hidden-identity lookup alone also answered
     for a man of ANOTHER squadron (sync.ts hiddenIdentity, for a delete's war half), so Hunter, 142's admin holding Plan
     of 149, typed his own balance into 149's war. The gate holds the same (perms.ts warUnitViolation). */
  if (!state.people.some(p => p.id === pid) && !state.postOuts[pid]
    && (!(HIDDEN_IDENTITY && HIDDEN_IDENTITY(pid)) || notThisWarsDay(pid, memberToday()))) return 'That person is not on the Leave War'
  return null
}

/** TYPE A FIGURE (D1479, B6). The whole row is written afresh (narrow read 2): `amount` as the App bal box then shows,
 *  for LVE `cf` as the carried-forward box then shows, clamped to 0 … the figure; the day is the app's today, the typist
 *  the person signed in, the snapshot his approved leave of that kind now. `from` is the running figure shown before the
 *  save — the history line's "18 → 20" (state/changelines.ts). True when it was saved. A man with no row on the war (a
 *  SANS man while SANS is off) is accepted (the spec §4). */
export function setTypedBalance(pid: string, kind: BalKind, amount: number, cf?: number, from?: { amount: number; cf?: number }): boolean {
  const lveCf = kind === 'LVE' ? Math.max(0, Math.min(cf ?? 0, Math.max(amount, 0))) : undefined
  if (balanceProblem(pid, kind, amount, lveCf)) return false
  const rec: TypedBal = { amount, ...(lveCf !== undefined ? { cf: lveCf } : {}), day: memberToday(), by: actorNow() ?? state.viewer ?? '', snap: snapshotNow(pid, kind) }
  /* "from" is the running figure the store itself shows before the save — never the caller's word (the security read's
     finding 2: a caller's `from` of 39 wrote "39 → 40" for a jump from 0); `from` is kept in the signature only so the
     screens' calls stand */
  void from
  const was = leaveFiguresOf(pid).kinds[kind]
  /* a balance never typed had no figure to come from (D2746 — it read "Not typed", never 0): its first figure's history line
     reads "LVE balance → 24", the line the history already writes when there is no "from" (state/changelines.ts) */
  const note = JSON.stringify({ k: kind, ...(was.notTyped ? {} : { from: { amount: was.app, ...(kind === 'LVE' ? { cf: was.cf } : {}) } }), to: { amount, ...(lveCf !== undefined ? { cf: lveCf } : {}) } })
  gesture('lw.balance', () => {
    state = withCurrent({ ...state, balances: { ...state.balances, [pid]: { ...state.balances[pid], [kind]: rec } } })
    persistNotify()
  }, { note })
  return state.balances[pid]?.[kind] === rec
}

/* the grades list written whole, admin only, as one command — the first edit writes the starting five with it */
function writeGrades(next: GradeDef[], note: string): boolean {
  if (state.role !== 'admin') return false
  gesture('lw.grades', () => { state = withCurrent({ ...state, grades: next }); persistNotify() }, { note })
  return state.grades === next
}
const gradeCopy = (): GradeDef[] => gradesList().map(g => ({ ...g, days: g.days.map(d => ({ ...d })) }))
/** two grades on the list may not share a name (the spec §2.2) */
export function gradeNameProblem(name: string, exceptId?: string): string | null {
  const n = name.trim()
  if (!n) return 'Give the grade a name'
  if (liveGrades().some(g => g.id !== exceptId && g.name.trim().toLowerCase() === n.toLowerCase())) return 'Another grade has that name'
  return null
}
export function addGrade(name: string, days: number): string | null {
  if (gradeNameProblem(name) || !Number.isFinite(days) || days < 0) return null
  const list = gradeCopy()
  let id = 'g1'
  for (let i = 1; list.some(g => g.id === id); i++) id = `g${i}`
  list.push({ id, name: name.trim(), order: Math.max(-1, ...list.map(g => g.order)) + 1, days: [{ n: days, from: memberToday() }] })
  return writeGrades(list, `add ${name.trim()}`) ? id : null
}
export function renameGrade(id: string, name: string): boolean {
  if (gradeNameProblem(name, id)) return false
  const list = gradeCopy(), g = list.find(x => x.id === id)
  if (!g || g.name === name.trim()) return false
  const was = g.name
  g.name = name.trim()
  return writeGrades(list, `rename ${was} → ${g.name}`)
}
/** a grade's "+ days" (D1490 — counts from the next 1 Jan: a change on a day replaces that day's) */
export function setGradeDays(id: string, days: number): boolean {
  if (!Number.isFinite(days) || days < 0 || !Number.isInteger(days * 2)) return false
  const list = gradeCopy(), g = list.find(x => x.id === id)
  if (!g) return false
  const today = memberToday()
  if (gradeDaysNow(g) === days) return false
  const last = g.days[g.days.length - 1]
  if (last && last.from === today) last.n = days
  else g.days.push({ n: days, from: today })
  return writeGrades(list, `${g.name} +${days}`)
}
/** drag a grade to its place among the live grades (D1486, D890) */
export function moveGrade(id: string, toIndex: number): boolean {
  const live = liveGrades()
  const from = live.findIndex(g => g.id === id)
  if (from < 0) return false
  const to = Math.max(0, Math.min(live.length - 1, toIndex))
  if (from === to) return false
  const order = live.map(g => g.id)
  order.splice(from, 1); order.splice(to, 0, id)
  const list = gradeCopy()
  for (const g of list) { const i = order.indexOf(g.id); if (i >= 0) g.order = i }
  return writeGrades(list, `move ${live[from]!.name}`)
}
/** how many people hold a grade today — what "Delete" asks first (the spec §2.2) */
export function gradeHolders(id: string): number {
  let n = 0
  for (const pid of Object.keys(state.gradeHist)) if (gradeOf(pid)?.id === id) n++
  return n
}
/** delete a grade: its holders read "No grade" from today; past 1 Jans keep what it added (reading 11); Undo brings it back */
export function deleteGrade(id: string): boolean {
  const list = gradeCopy(), g = list.find(x => x.id === id)
  if (!g || g.goneFrom) return false
  g.goneFrom = memberToday()
  return writeGrades(list, `delete ${g.name}`)
}
/** a person's grade (D1486, D1490 — counts from the next 1 Jan; a second change the same day replaces the first) */
export function setPersonGrade(pid: string, id: string | null): boolean {
  if (state.role !== 'admin') return false
  /* the grade it moves to — one of the live grades, every one of which is on the list (liveGrades) */
  const target = id === null ? null : liveGrades().find(g => g.id === id)
  if (id !== null && !target) return false
  if ((gradeOf(pid)?.id ?? null) === id) return false
  const today = memberToday()
  const hist = [...(state.gradeHist[pid] ?? [])]
  const was = gradeOf(pid)?.name ?? 'No grade'
  if (hist.length && hist[hist.length - 1]!.from === today) hist[hist.length - 1] = { id, from: today }
  else hist.push({ id, from: today })
  gesture('lw.grade', () => { state = withCurrent({ ...state, gradeHist: { ...state.gradeHist, [pid]: hist } }); persistNotify() },
    { note: JSON.stringify({ from: was, to: id && target ? target.name : 'No grade' }) })
  return state.gradeHist[pid] === hist
}
/** "Lock for members" (D1220, D1247, D1488) — the admin's one switch */
export function setBalanceLock(on: boolean): boolean {
  if (state.role !== 'admin' || state.balLock === on) return false
  gesture('lw.balLock', () => { state = withCurrent({ ...state, balLock: on }); persistNotify() })
  return state.balLock === on
}

/* (`setBalance` — an admin's "Set" in the old figures sheet, which moved a counter's OPENING figure — went with M5a: no door
   writes an opening any more; a balance is typed through `setTypedBalance` (the person window and the Balances page), and
   OIL is never typed — the store refuses it there, `balanceProblem`. The OIL openings already stored stay readable.) */

/* (The counter column's figure ORDER and VISIBILITY writers — `moveFigure`, `resetFigureOrder`, `visibleFigures`,
   `toggleFigure` — went with M5a: their one reader, the old figures sheet and its picker (CounterSheet.tsx), was replaced by
   the person window, which shows every kind whatever an old hidden list says (the spec §4). The saved `figureOrder` and
   `figureHidden` are still read and written whole with the war's settings; nothing changes them now.) */

/* THE MANNING COUNT ROWS' order and visibility (owner, 18 Aug 26: "allow me to
   rearrange or hide some rows that are not needed. Admin only."). Same shape and
   same admin gate as the figure order above; persisted under `manningorder` /
   `manninghidden`. The canonical row set is the DEFAULT requirement's rules
   (plus the set rule when there is one); a per-day override that adds a rule the
   default lacks is reconciled in the interface (CountRows), which is the only
   place that walks every day's actual results. */

/** The rule ids the manning block can draw, in their natural order — `'sets'`
 *  when a set rule exists, then each default rule's id. */
export function manningRowIds(): string[] {
  /* never the two Available rows: they are drawn with the Required rows by ui/FlyRows.tsx — at the foot of this block
     since D665 — not as rows of this list
     (engine/availrows.ts) — so they are in no order, no hidden list and no Rearrange */
  return state.requirements.default.rules.filter(r => !isAvailId(r.id)).map(r => r.id)
}

/** THE TWO AVAILABLE ROWS as they stand — the squadron's own where it has changed one, else the built-in (a store
 *  that never touched them, or a damaged row). What the war's rows and the calendars both count by. */
export function availRules(): { p: ManningRule; w: ManningRule } {
  const rules = state.requirements.default.rules
  return { p: availRuleOf(rules, AVAIL_P), w: availRuleOf(rules, AVAIL_W) }
}

/** THE MANNING BLOCK'S ROWS IN THE ORDER THEY ARE DRAWN — the squadron's counters AND the four fixed rows (Required P
 *  and W, Available P and W), each fixed row as its token (engine/fixedrows.ts). Owner, D674, 8 Oct 26: a counter may
 *  stand above the four, between any two of them, or below all four; the four keep their own order. A saved order
 *  that names none of the four — every one saved before D674 — reads as its counters, then the four; a counter made
 *  since the order was saved appears just above Required P. What the block draws and what the drag moves within. */
export function manningBlockOrder(): string[] {
  return blockOrder(state.manningOrder, manningRowIds())
}

/** The squadron's COUNTERS in display order — the block's order with the four fixed rows left out: the admin's
 *  hand-order first (unknown ids dropped), then any not named, so a rule added to the default after an order was
 *  saved still appears rather than vanishing (the `orderedPeople` rule). */
export function orderedManningIds(): string[] {
  return manningBlockOrder().filter(id => !isFixedRow(id))
}

/** Move one manning row up (`-1`) or down (`+1`) among the COUNTERS: it changes places with the counter before or
 *  after it, whatever fixed rows stand between the two (D674 — a fixed row itself never moves). Clamped at the ends;
 *  returns whether it moved so a control can disable at the boundary. ADMIN-gated. No screen calls it. */
export function moveManningRow(id: string, dir: -1 | 1): boolean {
  if (state.role !== 'admin') return false
  const order = manningBlockOrder()
  const ids = order.filter(x => !isFixedRow(x))
  const i = ids.indexOf(id)
  if (i < 0) return false
  const j = i + dir
  if (j < 0 || j >= ids.length) return false
  const a = order.indexOf(ids[i]!), b = order.indexOf(ids[j]!)
  ;[order[a], order[b]] = [order[b]!, order[a]!]
  state = withCurrent({ ...state, manningOrder: orderToSave(order) })
  persistNotify()
  return true
}

/**
 * Move one manning row to sit before `beforeId` (or to the end when null) — the
 * drag-and-drop reorder (owner, 28 Aug 26, replacing the ▲▼ arrows with the
 * same drag the roster rows already use). Same shape as `moveRosterRow`:
 * materialise the current display order, splice `id` out, reinsert before the
 * target, write the whole order. ADMIN-gated.
 *   SINCE D674 (8 Oct 26) THE ORDER IT MOVES WITHIN IS THE WHOLE BLOCK'S — the counters and the four fixed rows — so
 * `beforeId` may be a fixed row's token (the counter lands just above that row) and "the end" is below all four. A
 * fixed row is never the row that moves. What is saved is the order with the four left out while they stand at the
 * foot (`orderToSave`): a squadron that never puts a counter among them saves what it always saved. */
export function moveManningRowTo(id: string, beforeId: string | null): void {
  if (state.role !== 'admin') return
  // "before itself" is where it already is — and the splice removes `id` first,
  // so without this guard indexOf would miss and the row would jump to the end
  // (the same trap moveRosterRow guards).
  if (beforeId === id) return
  if (isFixedRow(id)) return
  const ids = manningBlockOrder()
  const from = ids.indexOf(id)
  if (from < 0) return
  ids.splice(from, 1)
  const at = beforeId ? ids.indexOf(beforeId) : ids.length
  ids.splice(at < 0 ? ids.length : at, 0, id)
  state = withCurrent({ ...state, manningOrder: orderToSave(ids) })
  persistNotify()
}

/* (The eye that hid a manning row — `toggleManningRow` — is GONE with the Archive it fed: owner, D669, 8 Oct 26,
   "instead of hide (eye) we should replace it with a delete cross". Nothing can be hidden now. `manningHidden` is still
   read and saved so a store written before that day loads as it was — nothing stored is converted (D56) — but no
   screen consults it: a row an older store had hidden is simply drawn.) */

/** Put every manning row back — natural order, nothing hidden. ADMIN-gated. */
export function resetManning(): void {
  if (state.role !== 'admin') return
  state = withCurrent({ ...state, manningOrder: [], manningHidden: [] })
  persistNotify()
}

/**
 * Set one manning row's amber/red lines (owner, 19 Aug 26 — "when does the
 * amber show or red show on the box… is customisable"). ADMIN-gated like the
 * row order; the guard-rails line applies — refuse MALFORMED (not a finite
 * non-negative number, or a row that does not exist), accept any decision:
 * amber below red simply means there is no amber band, the SXO seed's own
 * idiom, and refusing it would refuse the seed. Returns whether it wrote, so
 * the sheet can keep its fields on a refusal.
 */
export function setManningThreshold(id: string, amber: number, red: number): boolean {
  if (state.role !== 'admin') return false
  if (!Number.isFinite(amber) || amber < 0 || !Number.isFinite(red) || red < 0) return false
  /* the two Available rows carry no threshold: their amber and red are points against the day's Required (D1191),
     set by setAvailPoints / saveAvailRow */
  if (isAvailId(id)) return false
  const rules = state.requirements.default.rules
  if (!rules.some(r => r.id === id)) return false
  const next = rules.map(r => (r.id === id ? { ...r, threshold: { amber, red } } : r))
  state = withCurrent({ ...state, requirements: { ...state.requirements, default: { rules: next } } })
  persistNotify()
  return true
}

/* (`resetManningThreshold` — a row's amber / red back to its built-in default — is gone with the built-in rows
   themselves: D669, 8 Oct 26. Every counter is the squadron's own now, and its own numbers are its default.) */

/**
 * Create or rework one counter (owner, 19 Aug 26). The rule is pushed through
 * the SAME validator the storage read uses, so the form cannot save a shape a
 * reload would drop. An existing id is replaced in place — the row keeps its
 * position and its hidden flag; a new id is appended and `orderedManningIds`'
 * tail rule shows it at the bottom. ADMIN-gated; returns whether it wrote.
 */
export function saveManningRule(rule: ManningRule): boolean {
  if (state.role !== 'admin') return false
  let clean = readManningRule(rule)
  if (!clean) return false
  /* one of the two Available rows (engine/availrows.ts — D640): renamed and re-defined like any counter, but it stays a
     count of PEOPLE (a "teams" count is refused), its threshold held at 0 and its amber and red kept as its points
     against the day's Required (D1191 — its own window saves through saveAvailRow, one command) */
  if (isAvailId(clean.id)) {
    clean = cleanAvailRule(clean)
    if (!clean) return false
  }
  const rules = state.requirements.default.rules
  /* a NEW counter past the limit the reload keeps is refused — a longer list would read back as damage and be replaced
     by the built-in set (readManningRules); reworking one already in the list is always allowed
     ([STORE-READER-SWEEP], [DB-READINESS] phase 7). The two Available rows are beside that limit, not inside it: the
     reader allows for them, so the squadron's sixty counters can never crowd them out. (A longer list "read back as
     damage" is a list not read at all — no counters; it was the built-in set until D669.) */
  if (!isAvailId(clean.id) && !rules.some(r => r.id === clean!.id) && rules.filter(r => !isAvailId(r.id)).length >= MAX_MANNING_RULES) return false
  const saved = clean
  const next = rules.some(r => r.id === saved.id)
    ? rules.map(r => (r.id === saved.id ? saved : r))
    : [...rules, saved]
  state = withCurrent({ ...state, requirements: { ...state.requirements, default: { rules: next } } })
  persistNotify()
  return true
}

/** AN AVAILABLE ROW'S SAVE — its name, who it counts and its amber and red points (D1190, D1191, D1202 — each a number
 *  plus or minus that day's Required), all from the row's own window, as ONE command (`lw.availrow`): the command gate
 *  asks the Setting row (the admin's — perms.ts COMMAND_OPS) and one Undo takes the whole Save back. The body is
 *  `saveManningRule`'s, so the row is made safe the one way (engine/availrows.ts cleanAvailRule). ADMIN-gated. */
export function saveAvailRow(rule: ManningRule): boolean {
  if (state.role !== 'admin' || !rule || !isAvailId(rule.id)) return false
  return gesture('lw.availrow', () => saveManningRule(rule)) === true
}

/** One Available row's amber and red points alone, the rest of the row kept — the same command as its Save. A pair that
 *  is not one (engine/availrows.ts readAvailPoints) is refused; negatives are allowed. ADMIN-gated. */
export function setAvailPoints(id: string, points: AvailPoints): boolean {
  if (state.role !== 'admin' || !isAvailId(id)) return false
  const p = readAvailPoints(points)
  if (!p) return false
  return saveAvailRow({ ...availRuleOf(state.requirements.default.rules, id), points: p })
}

/** RENAME A REQUIRED ROW (D1193, 21 Oct 26, narrowing D668): the name only — the figures stay typed in their cells. A
 *  blank name, or the original typed back, puts the original back (engine/fixedrows.ts reqNameToKeep), so a phone shows
 *  its short form again. Its own command (`lw.reqname`), the Setting row's — the admin's. Returns whether it holds. */
export function setReqName(seat: 'p' | 'w', name: string): boolean {
  if (state.role !== 'admin' || (seat !== 'p' && seat !== 'w') || typeof name !== 'string') return false
  const keep = reqNameToKeep(seat, name)
  const next: ReqNames = { ...state.reqNames }
  if (keep === null) delete next[seat]; else next[seat] = keep
  if (next.p === state.reqNames.p && next.w === state.reqNames.w) return true   // already so: nothing to save
  return gesture('lw.reqname', () => {
    state = withCurrent({ ...state, reqNames: next })
    persistNotify()
    return true
  }) === true
}

/** Why a counter cannot be deleted, as a sentence for the sheet — null when it can. The two Available rows cannot: the
 *  SANS calendar reads them (engine/availrows.ts). */
export function manningDeleteProblem(id: string): string | null {
  return isAvailId(id) ? AVAIL_DELETE_MSG : null
}

/** Delete one counter outright (owner, 19 Aug 26 — "these counters can also
 *  be deleted"). Its order and hidden entries go with it, so nothing keeps a
 *  dead id alive; the stored list is the whole truth, so it stays deleted over
 *  a reload. The road back is the app's Undo — which is why the cross in
 *  Rearrange (ui/CountRows.tsx — D669) asks nothing first. ADMIN-gated. */
export function deleteManningRule(id: string): boolean {
  if (state.role !== 'admin') return false
  if (manningDeleteProblem(id)) return false
  const rules = state.requirements.default.rules
  if (!rules.some(r => r.id === id)) return false
  state = withCurrent({
    ...state,
    requirements: { ...state.requirements, default: { rules: rules.filter(r => r.id !== id) } },
    manningOrder: state.manningOrder.filter(x => x !== id),
    manningHidden: state.manningHidden.filter(x => x !== id),
  })
  persistNotify()
  return true
}

/* (`resetManningRules` — "Reset counters", the built-in set put back — is gone: the Manning block comes with no
   count rows of its own (owner, D669, 8 Oct 26), so there is nothing to go back to. A counter deleted by mistake
   comes back with the app's Undo.) */

/** Install Raptor's live qualification catalogue for the counter form's
 *  chips — the projection's rider, change-guarded by the caller like the
 *  roster itself. Not persisted and not admin-gated: it is derived squadron
 *  vocabulary, not a decision. */
export function setQualCatalog(catalog: QualDef[]): void {
  /* A group pinned to a qualification the squadron has since deleted would
     draw an empty heading nobody could remove, so the group list is re-pruned
     whenever the catalogue moves (28 Aug 26). This is not an admin write — it
     is the catalogue's own consequence — so it carries no role gate; it only
     ever REMOVES a group whose qualification no longer exists. */
  const groupDefs = pruneGroups(state.groupDefs, catalog)
  const changed = groupDefs.length !== state.groupDefs.length
  // A pruned group takes its picked colour with it, as a removed one does.
  state = withCurrent({ ...state, qualCatalog: catalog, ...(changed ? { groupDefs, groupColors: colorsFor(groupDefs, state.groupColors) } : {}) })
  // a durable group prune persists+notifies; a pure catalogue reprojection just
  // repaints (qualCatalog is a projection, not a persisted field).
  if (changed) persistNotify(); else notify()
}

/** What an inbound Raptor input did here.
 *
 *  `clash` is the one a human has to see: Raptor is asking for a date the
 *  squadron already bid differently on, and the spec's rule is that the
 *  system never overwrites a bid — it raises it and a person decides. */
export type IngestResult = 'written' | 'confirmed' | 'clash' | 'ignored'

/**
 * Post an OIL credit earned on the schedule — sync wire 4's writer.
 *
 * Only `FO` and `HO` come through here, from published weekend/PH work or an
 * acknowledged duty claim (`engine/oil.ts`). The credit is an `auto` record the
 * pass may take away again; `spans` are the actual work times (clash check B4,
 * B8). It lands BESIDE whatever else is on the day — ALWAYS, since the owner's
 * 20 Sep 26 ruling: work overlapping leave, a medical or an undecided bid is
 * reported as a clash and the day goes amber, but the credit is still banked
 * and stays until a human resolves it by removing one side or the other. A
 * hand-typed credit already there is the squadron having recorded the same
 * fact first: taken over in place.
 */
export function ingestDutyCredit(personId: string, date: string, code: 'FO' | 'HO', why?: string, spans?: Array<[number, number]>, via: 'schedule' | 'input' = 'schedule'): IngestResult {
  // Locked — a sync-driven credit is not an undo step.
  return locked(() => ingestDutyCreditImpl(personId, date, code, why, spans, via))
}
function ingestDutyCreditImpl(personId: string, date: string, code: 'FO' | 'HO', why?: string, spans?: Array<[number, number]>, via: 'schedule' | 'input' = 'schedule'): IngestResult {
  if (code !== 'FO' && code !== 'HO') return 'ignored'
  if (!warHolding(state.wars, date)) return 'ignored'
  const list = listAt(personId, date)
  /* THE PASS OWNS ITS OWN CREDIT AND NOTHING ELSE. An award on this day is a
     different fact — days the man is OWED — and a ledger entry, not a war
     record ([OIL-AWARD-IS-A-GRANT]), so this writer cannot see one at all. */
  const had = list.find(r => isCredit(r) && r.oil === 'auto') as CreditRec | undefined
  const note = (why ?? '').trim().slice(0, MAX_REC_NOTE)
  const clean = spans?.filter(s => Array.isArray(s) && s[0] <= s[1] && s[0] >= 0 && s[1] <= 1439)
  const rec: CreditRec = { id: had?.id ?? newRecId('c'), kind: 'credit', code, oil: 'auto', via, ...(note ? { note } : {}), ...(clean && clean.length ? { spans: clean } : {}) }
  const probe = recContribs([rec]).map(c => ({ ...c, id: 'new' }))
  const staying = list.filter(r => r !== had)
  const others = [...recContribs(staying), ...absencesAt(personId, date)]
  /* THE CREDIT LANDS EVEN WHEN IT OVERLAPS AN ABSENCE (owner, 20 Sep 26 —
     "if someone is working, even tho they have leave on that day, it should
     still bank the OIL credit … until that thing is resolved — which means
     that if work is removed, then no OIL credit. If leave is removed then OIL
     still credits").
     This SETS ASIDE clash-check B4's "Overlap → no credit" half. B4's time
     test itself stands, in `forbiddenPair`, and is exactly what turns the day
     amber. Refusing to place the credit was the older reading and it cost more
     than it saved: the forward pass wrote nothing, the reverse pass skipped
     the address because the address was still wanted, and a credit already
     sitting there under evidence that had since changed went on claiming hours
     the person no longer worked. Writing unconditionally fixes that by
     overwriting, and the resolution the owner describes falls out of machinery
     that already exists — `dayView` derives the amber from the very pair we no
     longer refuse, the strip is derived from the same conflicts, and the
     reverse pass already removes an auto credit once the work is gone. */
  const clash = probe.some(p => others.some(o => forbiddenPair(p, o)))
  /* Idempotent on purpose: the pass runs on EVERY change, so an unchanged day
     must recognise its own credit and write nothing. Since N16 that comparison
     is simple again — the record on the day is the pass's own and carries
     nothing it did not put there, so it is compared against exactly what this
     run would write. */
  /* its place at the address (`ord`, [DB-READINESS] group A phase 3) is the store's, not the credit's — compared without it */
  const same = had && had.code === code && JSON.stringify({ ...had, ord: undefined }) === JSON.stringify(rec)
  if (same) return clash ? 'clash' : 'confirmed'
  /* NOTHING IS TAKEN OVER ANY MORE (N16, 21 Sep 26 — "an award and a worked
     day add up. So it's 4. The auto oil credits don't get affected by manual
     OIL inputs").

     What stood here was the take-over: the schedule's credit landing ON TOP of
     an award, with the award stashed in a snapshot so an unpublish could hand
     it back, and — after the 21 Sep defect — the award's quantity and words
     copied across so its worth would not fall. Every line of it existed for
     one reason: a person/date could hold ONE credit, so two facts had to share
     a slot. The owner's ruling gives them a slot each, and the whole apparatus
     goes with it: no snapshot, no hand-back, no keeping the larger of the two.

     That is the point, not a side effect. Both of the silent balance bugs
     found on the night of 20–21 Sep lived inside that snapshot, and so did
     the one both reviewers found in the plan for THIS change. An award the
     pass cannot see is an award the pass cannot damage. */
  /* an existing credit is updated IN ITS PLACE, with its place — never moved to the end, which would give the record
     beside it a new place and rewrite its row (the group-wide walk — W3 finding 2's twin) */
  putList(personId, date, had ? list.map(r => (r === had ? (typeof had.ord === 'number' ? { ...rec, ord: had.ord } : rec) : r)) : [...staying, rec])
  /* 'clash' still REPORTS — the day needs a human — but it no longer means
     "nothing was written". The credit is on the day either way. */
  return clash ? 'clash' : 'written'
}

/** What `setCell` / `cellProblem` say to an FO / HO typed as a cell code. */
export const OIL_DOOR_MSG = 'OIL is given from the day’s +OIL panel or the OIL tracker.'

/**
 * GIVE — OR CHANGE — THE DAY'S OIL AWARD FROM THE GRID (the bid sheet's +OIL panel; owner, 20 Sep 26 — "the admin can
 * also credit OIL on the leave sheet for convenience. We should enable that even on any day", D79).
 *
 * Since [OIL-AWARD-IS-A-GRANT] (29 Sep 26) the award is ONE kind of record whichever door gives it: a positive OIL entry
 * in the ledger, drawn on the grid on its date (D402). This is the grid's door to it. The AMOUNT is the award's worth
 * (`days`); FO / HO is only how the box is labelled (half a day HO, anything else FO).
 *
 * A day holding NO award gets a new one; a day holding exactly ONE has it rewritten (its amount, reason, given by — its
 * date never, D260); a day holding SEVERAL (two tracker credits on one date) is changed from the day's list, one award at
 * a time, never here — the panel would have to guess which. ONE command, ONE undo step. A reason is optional here, as
 * it always was on the grid (the tracker's form asks for one — §2.2 of the plan). Refused only where refusing is the
 * truth: not an admin, no war on that date, days that are not halves. Never refused for clashing with leave: an award
 * clashes with nothing (D80) and adds to a worked day (D82).
 */
/* AN HO TAKES A HALF OF THE DAY (owner, D1164): `opts.half`, the half the admin picked on the panel; none picked, a new
   HO takes the day's default (`defaultAwardHalf` — the other half beside a half-day box, else the morning) and a
   changed one keeps its own (`updateLedgerEntry`). */
export function setDayAward(personId: string, date: string, days: number, opts: { note?: string; givenBy?: string; half?: Half } = {}): string | null {
  if (state.role !== 'admin') return 'Only an admin can enter OIL'
  if (!warHolding(state.wars, date)) return 'That day is in no war'
  if (!Number.isFinite(days) || days <= 0) return 'Type how many days'
  if (!isHalfStep(days)) return HALF_STEP_MSG
  if (days > MAX_GRANT_DAYS) return `That is more than ${MAX_GRANT_DAYS} days`
  const note = (opts.note ?? '').trim()
  const givenBy = (opts.givenBy ?? '').trim()
  const gone = deletedAwardWhy([{ personId, date }])
  if (gone) return gone
  /* A7 (opus-3 F5 / fable-3 F5): no award on a day that is another squadron's — the generic words */
  if (notThisWarsDay(personId, date)) return NOT_SAVED
  const here = awardsOnDay(personId, date)
  if (here.length > 1) return `This day holds ${here.length} OIL awards — change them from the day’s list`
  const half = pickedHalf(opts.half)
  if (here.length === 1) return updateLedgerEntry(here[0]!.id, { amount: days, reason: note, givenBy, ...(half ? { half } : {}) })
  const problem = ledgerProblem('oil', days, date, note, givenBy, false)
  if (problem) return problem
  const entry: LedgerEntry = {
    id: ledgerId(), personId, counter: 'oil', amount: days, date, reason: note, approvedBy: approverName(),
    ...(givenBy ? { givenBy } : {}), ...entered(),
    ...(days === 0.5 ? { half: half ?? defaultAwardHalf(personId, date) } : {}),
  }
  gesture('lw.award', () => {
    state = withCurrent({ ...state, ledger: [...state.ledger, entry] })
    persistNotify()
  })
  return null
}

/**
 * GRANT OIL OVER A DRAG (his D1394, 26 Oct 26 — "one grant on each day picked … one reason for all of them"): every
 * person-day the drag window covers gets ONE new award of `days` — the amount control's (D1392, D1395 H), which opens on
 * half a day for a morning or afternoon Duration and a day for a whole one — with one reason and one giver for all. A day
 * that already holds an award keeps it and gains this one: awards add up (D82), as the tracker's grant to several does.
 * Everything is checked before anything is written; ONE command, ONE undo step. An HO takes each day's default half
 * (`defaultAwardHalf` — the morning unless it is held; which half does not matter, D1391).
 * SOMEONE DELETED IS LEFT OUT FROM THE DAY OF HIS DELETE, AND EVERYONE ELSE STILL GETS THEIRS (his D4491). His days are taken out
 * before any other check, which is then asked only of the days left. Three answers, kept apart because a window takes any
 * sentence as "did nothing" and takes the whole press back: null, every day picked was given; a sentence, nothing was; what was
 * left out (`OilPartGiven`), the rest was given and the window says so.
 */
export function grantOilDays(cells: readonly { personId: string; date: string }[], days: number, opts: { note?: string; givenBy?: string } = {}): string | null | OilPartGiven {
  if (state.role !== 'admin') return 'Only an admin can enter OIL'
  if (!Number.isFinite(days) || days <= 0) return 'Type how many days'
  if (!isHalfStep(days)) return HALF_STEP_MSG
  if (days > MAX_GRANT_DAYS) return `That is more than ${MAX_GRANT_DAYS} days`
  const note = (opts.note ?? '').trim()
  const givenBy = (opts.givenBy ?? '').trim()
  const seen = new Set<string>()
  const picked = cells.filter(c => { const k = `${c.personId}|${c.date}`; if (seen.has(k)) return false; seen.add(k); return !!c.personId })   // the cells come from the grid, as setDayAward's day does
  if (!picked.length) return 'Pick at least one day'
  const left = oilLeftOut(picked), barred = new Map(left.map(l => [l.personId, l.from]))
  const todo = left.length ? picked.filter(c => !(barred.has(c.personId) && c.date >= barred.get(c.personId)!)) : picked
  if (!todo.length) return oilNoneWords(left)
  for (const c of todo) {
    if (!warHolding(state.wars, c.date)) return 'A day picked is in no war'
    const problem = ledgerProblem('oil', days, c.date, note, givenBy, false)
    if (problem) return problem
    /* A7 (opus-3 F5 / fable-3 F5): a day picked that is another squadron's refuses the grant whole — nothing half-given */
    if (notThisWarsDay(c.personId, c.date)) return NOT_SAVED
  }
  const approvedBy = approverName(), who = entered()
  const entries: LedgerEntry[] = todo.map(c => ({
    id: ledgerId(), personId: c.personId, counter: 'oil', amount: days, date: c.date, reason: note, approvedBy,
    ...(givenBy ? { givenBy } : {}), ...who,
    ...(days === 0.5 ? { half: defaultAwardHalf(c.personId, c.date) } : {}),
  }))
  const answer = gestureAnswer('lw.award', () => {
    state = withCurrent({ ...state, ledger: [...state.ledger, ...entries] })
    persistNotify()
  })
  if (!answer.saved) return NOT_SAVED      // the last check took it back: nothing may say it was given, a window that closes included
  if (!left.length) return null
  return { left, gaveDates: [...new Set(todo.map(c => c.date))].sort(), gavePeople: [...new Set(todo.map(c => c.personId))] }
}

/**
 * CHANGE AN AWARD'S REASON, ITS GIVER AND ITS DAYS — AS ONE THING (Astra, 21 Sep 26): the tap list's Edit… and the day
 * window. Addressed by the award's own id (a day may hold several). One command, one undo step; everything is checked
 * before anything is written. `null` days is refused — an award is worth what it says (the old "blank means the code's
 * own worth" went with the code). Returns null when done, else the reason in the sheet's words.
 */
export function editAward(id: string, patch: { note?: string; givenBy?: string; days?: number; half?: Half }): string | null {
  const cur = state.ledger.find(e => e.id === id)
  if (!cur || !isOilAward(cur)) return 'There is no OIL award there'
  if (patch.days !== undefined && patch.days > MAX_GRANT_DAYS) return `That is more than ${MAX_GRANT_DAYS} days`
  return updateLedgerEntry(id, {
    ...(patch.days !== undefined ? { amount: patch.days } : {}),
    ...(patch.note !== undefined ? { reason: patch.note } : {}),
    ...(patch.givenBy !== undefined ? { givenBy: patch.givenBy } : {}),
    ...(patch.half !== undefined ? { half: patch.half } : {}),
  })
}

/**
 * Remove a GENERATED credit the schedule no longer earns — the OIL pass's
 * clean-up, and nothing else's. A hand-typed credit is never touched (design
 * §18 OA3-003). Ignores the open dates and the role: the schedule's word arrives
 * already decided.
 */
export function clearRaptorCell(personId: string, date: string): boolean {
  // Locked: a sync-driven delete is not a Leave War undo step.
  return locked(() => {
    const list = listAt(personId, date)
    const had = list.find(r => r.kind === 'credit' && r.oil === 'auto') as CreditRec | undefined
    if (!had) return false
    /* THE HAND-BACK IS GONE, AND THAT IS THE POINT (N16, 21 Sep 26).
       This used to restore an award the schedule had taken over — a whole
       snapshot-and-return apparatus whose only job was to undo damage the
       takeover had done. Since an award is now its own record, the pass never
       touched it, so there is nothing to give back: removing the schedule's
       credit simply leaves the award standing, which is what design §18
       OA3-003 asked for all along. */
    return putList(personId, date, list.filter(r => r !== had))
  })
}

/* [LW-SPARE-MOVE-DOORS] (28 Sep 26): `shiftBid` (the old single-bid mover — it read the day's TOP record) and
   `moveAbsenceById` (the day's list's old date-box move) are RETIRED. Since [LW-MOVE-STANDARD] every move goes through
   ONE door, `moveRecords` below (the records it picked); two more doors that read differently would drift. What their
   tests pinned (the dotted mark's original origin on a chain of moves, the locked-week refusal, a wrong id moving
   nothing, a retyped medical not moved, no notify on a refusal, the trail across a reload, one change line) now runs
   through `moveRecords`.
 */

/* ---- A MOVE CARRIES THE RECORDS IT PICKED (owner, D265 / D266 / D333, 27 Sep 26 — [LW-MOVE-STANDARD]) ----------------

   "For multiple records for those can be moved, u see my example 3rd and 4th picture, I couldn't see a move button for
    vector."  Every grid move used to ask the day's TOP record (the ladder: leave, medical, OIL credit, course, bid…), so
   a bid beneath an OIL award, beside leave filed on the Inputs page, or in the other half of a day holding approved leave
   could be moved by no door — and a block over such a day moved the wrong thing or nothing. A move now carries RECORDS:
   every record on the chosen days that this role may move (a block, a one-day sheet, a picked range), or exactly the one
   the day's list picked by its id (D266). What cannot move — an award (D260), leave filed on the Inputs page, a medical,
   a course, the schedule's own OIL, approved leave on a published war — stays where it is, and `stayingIn` names it
   (the banner says what stays). The landing rules are the old ones (D265 (1)): refused whole, with where, when a moving
   record cannot land. Scenarios: docs/superpowers/specs/2026-09-27-lw-move-standard-scenarios-fable.md. */


/** One record a move carries: a request (the war's own) or a leave the war approved (an Input, by its iid). */
export interface MoveRec { personId: string; date: string; id: string; kind: 'request' | 'absence' }

/** The merged view of one address (what the grid draws from). */
function viewAt(personId: string, date: string) {
  const war = warHolding(getState().wars as MergedWar[], date) as MergedWar | undefined
  return war?.views[personId]?.[date]
}

/* WHO MAY MOVE — ONE RULE, EVERY DOOR (D333 narrowed by D1177: "a member moves his own bid while it waits and its days are
   open"). A request: on a row this role may write, on a day it may write (a member: his own row, an open day from today
   — `dayWritable`; the admin: any row, any day). A REFUSED request is a record
   only the ADMIN may move — it lands undecided, a move being a proposal (D262 (b)) — never the member: his bid moves
   "while it waits" (D1177), and a refused one does not wait; his move of it landed it pending with the refusal gone, which
   the gate refuses (S16-2), so the door offered a Move that silently did nothing (fix read 17, R1: Fable 1, Opus 1, Astra
   2) — and NOT while a live bid holds its half: it is history beside that bid, and moving the two together would land
   two live bids on one half (Fable's S32). */
function requestMovable(personId: string, date: string, r: RequestRec, list: readonly WarRec[]): boolean {
  if (!canEditRow(state.role, state.viewer, personId)) return false
  if (!isBiddable(r.code) || !dayWritable(personId, date)) return false
  if (r.state === 'refused' && !canDecide(state.role)) return false
  if (r.state === 'refused' && liveRequestsOn(list, portionOfCode(r.code)).length) return false
  /* …AND BENEATH AN ABSENCE ON ITS HALF (Fable's final read, finding 2, 27 Sep 26): a refused morning stays as history
     when a second morning bid is approved (the approval drops only its own record), so a day holds approved leave AND
     the refused bid on the same half. Moved together, the bid landed alive where the leave landed and the door — at the
     commit — refused the leave, silently: half a move. Asked as a LIVE bid would be (a refused one bars nothing). */
  if (r.state === 'refused') {
    const c: Contrib = { id: r.id, kind: 'request', code: parseCell(r.code)!.type, win: requestWin(r.code), state: 'pending' }
    if (absencesAt(personId, date).some(a => barsWrite(c, a))) return false
  }
  return true
}
/* A leave the WAR approved: the admin, at any time (D1177 — nothing is frozen now); by its own iid, so a day holding it beside leave filed on the Inputs page still moves it (Fable's S10 —
   the day's list always could, by id; the grid refused the whole day as "owned by Raptor"). The door checks the rest
   (a locked week, the landing). */
function absenceMovable(personId: string, date: string, iid: string): boolean {
  if (!canEditRow(state.role, state.viewer, personId)) return false
  if (!canDecide(state.role)) return false
  const a = viewAt(personId, date)?.all.find(c => c.kind === 'absence' && c.id === iid)
  return !!a && !!a.lw && isLeaveCode(a.code)
}

/** Every record on these days this role may move — or, with `only`, just the ones named there (the day's list picks
 *  one by its id, D266). In the cells' order; a day listed twice counts once. */
export function movableRecords(
  cells: readonly { personId: string; date: string }[],
  only?: readonly { personId: string; date: string; id: string }[],
): MoveRec[] {
  const out: MoveRec[] = []
  const seen = new Set<string>()
  for (const { personId, date } of cells) {
    const key = `${personId}|${date}`
    if (seen.has(key)) continue
    seen.add(key)
    const list = listAt(personId, date)
    for (const r of list) if (r.kind === 'request' && requestMovable(personId, date, r, list)) out.push({ personId, date, id: r.id, kind: 'request' })
    for (const a of absencesAt(personId, date)) if (absenceMovable(personId, date, a.id)) out.push({ personId, date, id: a.id, kind: 'absence' })
  }
  if (!only) return out
  return out.filter(m => only.some(o => o.personId === m.personId && o.date === m.date && o.id === m.id))
}

/** The cells of a selection that hold something this role may move (the loose-box rule, owner 27 Aug 26 — the empty
 *  cells swept up around the inputs are dropped). Since D265 "something" is ANY record on the day, not its top one. */
export function movableCells(cells: { personId: string; date: string }[]): { personId: string; date: string }[] {
  const has = new Set(movableRecords(cells).map(m => `${m.personId}|${m.date}`))
  return cells.filter(c => has.has(`${c.personId}|${c.date}`))
}

/** What a move leaves behind on its days, and says so (the mock-up's reading, uncorrected — D331: "in a block what can
 *  move goes; what can't stays, and the banner says what stays"). Only the things a person put there and might expect to
 *  travel: an OIL award, leave (filed on the Inputs page, or approved on a published war), a bid this role may not move,
 *  a refused bid kept as history.
 *  A medical, a course, the schedule's own OIL and a notice are never a move's business and go unsaid. */
export function stayingIn(
  cells: readonly { personId: string; date: string }[], movers: readonly MoveRec[],
): Array<{ personId: string; date: string; what: 'award' | 'filed' | 'approved' | 'bid' | 'refused' }> {
  const moving = new Set(movers.map(m => `${m.personId}|${m.date}|${m.id}`))
  const out: Array<{ personId: string; date: string; what: 'award' | 'filed' | 'approved' | 'bid' | 'refused' }> = []
  const seen = new Set<string>()
  for (const { personId, date } of cells) {
    const key = `${personId}|${date}`
    if (seen.has(key)) continue
    seen.add(key)
    /* an award never moves (D260, D265) — it is a ledger entry drawn on its day, and says it stays */
    for (const _a of awardsOnDay(personId, date)) out.push({ personId, date, what: 'award' })
    for (const r of listAt(personId, date)) {
      if (moving.has(`${key}|${r.id}`)) continue
      /* a refused bid staying behind is said too (Astra's final read, 3): history the move does not carry */
      if (r.kind === 'request') out.push({ personId, date, what: r.state === 'refused' ? 'refused' : 'bid' })
    }
    for (const a of absencesAt(personId, date)) {
      if (moving.has(`${key}|${a.id}`) || !isLeaveCode(a.code)) continue
      out.push({ personId, date, what: a.lw ? 'approved' : 'filed' })
    }
  }
  return out
}

/* 'closed' (M3 §4 (4) — M1's code read): a landing day in the war but closed for this person — his own words, apart from a
   landing outside the war's dates ('window') */
/* 'away' (the fix read of the reshape — opus-3 F1, F2; fable-3 F1, F2; astra-3 F1, F2; his D2243 Q3): a landing day that is
   another squadron's now takes nothing new in this war — a bid or approved leave — whoever moves it; said in the app's
   generic words (no ruling gives others) */
export type MoveResult = 'moved' | { reason: 'nothing' | 'raptor' | 'occupied' | 'window' | 'closed' | 'away'; at?: string }

/** The validation half of `moveRecords`, held apart so the grid's landing preview asks the SAME rule the commit
 *  applies. Null when clear. Each record is asked again here (the store's own gate, not the caller's word). */
export function moveRecordsProblem(recs: readonly MoveRec[], dayDelta: number): Exclude<MoveResult, 'moved'> | null {
  if (!dayDelta || recs.length === 0) return { reason: 'nothing' }
  /* a landing is asked of the period HOLDING it (B3) — a move may cross into the next period, where its records go */
  const held = (d: string) => !!warHolding(state.wars, d)
  const reqs: Array<{ personId: string; date: string; rec: RequestRec }> = []
  const abs: Array<{ personId: string; date: string; iid: string }> = []
  for (const m of recs) {
    if (m.kind === 'absence') {
      if (!absenceMovable(m.personId, m.date, m.id)) return { reason: 'raptor', at: m.date }
      abs.push({ personId: m.personId, date: m.date, iid: m.id })
      continue
    }
    const list = listAt(m.personId, m.date)
    const rec = list.find((r): r is RequestRec => r.kind === 'request' && r.id === m.id)
    if (!rec || !requestMovable(m.personId, m.date, rec, list)) return { reason: 'nothing', at: m.date }
    reqs.push({ personId: m.personId, date: m.date, rec })
  }
  const moving = new Set(reqs.map(r => r.rec))
  for (const r of reqs) {
    const to = addDays(r.date, dayDelta)
    if (!held(to)) return { reason: 'window', at: to }
    /* A7: the landing is asked whose day it is BEFORE anything leaves its own day (the source was taken off and the
       landing refused in silence — the bid was lost) */
    if (notThisWarsDay(r.personId, to)) return { reason: 'away', at: to }
    if (!dayWritable(r.personId, to)) return { reason: 'closed', at: to }
    const landing = listAt(r.personId, to).filter(x => !moving.has(x as RequestRec))
    const c: Contrib = { id: r.rec.id, kind: 'request', code: parseCell(r.rec.code)!.type, win: requestWin(r.rec.code), state: 'pending' }
    /* the selection's own approved leave sliding away frees its landing too — THAT DAY of it only (the final reads, Fable 1
       and Astra 1, both blind, 27 Sep 26): a block moves the days of a multi-day leave that sit in it, not the whole
       leave, and asking by id alone let a bid land on the leave's untouched day. Keyed by id AND date, as the door's
       own `leaving` set is. */
    const absHere = absencesAt(r.personId, to).filter(a => !abs.some(x => x.iid === a.id && x.personId === r.personId && x.date === to))
    /* (a request landing where a moving approved leave lands can only come from the same day, in the other half — the
       refused bid beneath leave on its own half is not movable, above; anything the preview cannot see, the door's answer
       at the commit rolls back, `moveRecords`) */
    if ([...recContribs(landing), ...absHere].some(o => barsWrite(c, o))) return { reason: 'occupied', at: to }
    if (liveRequestsOn(landing, portionOfCode(r.rec.code)).length) return { reason: 'occupied', at: to }
  }
  if (abs.length) {
    /* AN APPROVED LEAVE STAYS IN ITS OWN PERIOD (as before the open dates): it carries the war that approved it (`lw`, the
       Input's tag, read where two leaves are joined — sync.ts), and a move across the year's end would leave it tagged
       with a period that no longer holds it. A bid may cross (B3 — it lands in the period holding the day). */
    for (const a of abs) {
      const to = addDays(a.date, dayDelta)
      if (!held(to) || warHolding(state.wars, to) !== warHolding(state.wars, a.date)) return { reason: 'window', at: to }
      /* A7: approved leave lands on no day that is another squadron's either (the door asks the same at the commit) */
      if (notThisWarsDay(a.personId, to)) return { reason: 'away', at: to }
    }
    /* the moving requests still stand on their old days now — the door leaves them out (Fable 3, Astra 1) */
    const skip = new Set(reqs.map(r => r.rec.id))
    const p = DOOR ? DOOR.moveApproved(abs, dayDelta, true, true, skip) : { reason: 'nothing' as const }
    if (p) return p
  }
  return null
}

/** Move these records by a day-delta — ATOMIC: validated first, then ONE gesture — requests re-placed undecided,
 *  approved leave slid through the absence door wearing the dotted "moved" mark (D1177: "on any move of a leave already
 *  approved" — no longer only once bidding closed) — one envelope, one undo step. Every door's move ends here: the drag-select's, the one-day sheet's, the day's list's. */
export function moveRecords(recs: readonly MoveRec[], dayDelta: number): MoveResult {
  const problem = moveRecordsProblem(recs, dayDelta)
  if (problem) return problem
  /* THE MOVED MARK IS A LEAVE ALREADY APPROVED'S (D1177's reading): a bid that only waits carries no trail when it moves —
     nothing approved was moved; an older trail it already carries stays. */
  /* THE DOOR'S ANSWER AT THE COMMIT IS HONOURED (Fable's final read, finding 2 (b), 27 Sep 26): it used to be thrown
     away, so a refusal only the commit met (the requests already landed) left half a move and the banner said nothing.
     A refusal now throws inside the gesture — the command rolls the whole move back — and is returned, said like any
     other. */
  let refused: Exclude<MoveResult, 'moved'> | null = null
  try {
    gesture('lw.move', () => {
    const reqs: Array<{ personId: string; from: string; to: string; rec: RequestRec }> = []
    const abs: Array<{ personId: string; date: string; iid: string }> = []
    for (const m of recs) {
      if (m.kind === 'absence') { abs.push({ personId: m.personId, date: m.date, iid: m.id }); continue }
      const rec = listAt(m.personId, m.date).find((r): r is RequestRec => r.kind === 'request' && r.id === m.id)
      if (rec) reqs.push({ personId: m.personId, from: m.date, to: addDays(m.date, dayDelta), rec })
    }
    const wasQuiet = quiet
    quiet = true
    try {
      // every source out before any landing, so a block sliding over itself
      // never deletes a day it has just filled
      /* A WRITE THE WAR REFUSES ROLLS THE WHOLE MOVE BACK (the fix read of the reshape — all three readers' F1): both
         answers were thrown away, so a landing refused after its source had gone committed half a move */
      const put = (pid: string, date: string, list: readonly WarRec[], why: 'nothing' | 'away') => {
        if (putList(pid, date, list)) return
        refused = { reason: why, at: date }
        throw new MoveRefusedAtCommit(why)
      }
      for (const r of reqs) put(r.personId, r.from, listAt(r.personId, r.from).filter(x => x !== r.rec), 'nothing')
      for (const r of reqs) {
        const landed: RequestRec = {
          id: r.rec.id, kind: 'request', code: r.rec.code, state: 'pending',
          ...(r.rec.shiftedFrom ? { shiftedFrom: r.rec.shiftedFrom } : {}),
          ...(r.rec.carried ? { carried: r.rec.carried } : {}),
          ...requestWords(r.rec),
          /* who placed it stays with it (M4 8.6); it lands pending, so who decided it does not */
          ...requestStamps(r.rec, false),
        }
        put(r.personId, r.to, [...listAt(r.personId, r.to), landed], notThisWarsDay(r.personId, r.to) ? 'away' : 'nothing')
      }
    } finally { quiet = wasQuiet }
    if (reqs.length && !quiet) persistNotify()
    if (abs.length && DOOR) {
      const d = DOOR.moveApproved(abs, dayDelta, true, false)
      if (d) { refused = d; throw new MoveRefusedAtCommit(d.reason) }
    }
    })
  } catch (e) { if (!(e instanceof MoveRefusedAtCommit)) throw e }
  if (refused) return refused
  /* WHAT THE STORE HOLDS AFTER THE COMMAND (fix read 17, R1's second half — all three readers): a command the commit gate
     refused rolls back, and the gesture says nothing; "moved" is said only when every moved request stands on its landing
     day — as `setRequestWords` reads the store after its own command. */
  for (const m of recs) {
    /* …and every moved leave has left its day (fable-3 F2 (b)): the commit gate refused a plain admin's slide onto a day
       another squadron's and the door still said "moved". A moved day is cut from its Input and filed again under a new
       id, so the old id still standing on the old day is a move that did not happen. */
    if (m.kind === 'absence') {
      if (absencesAt(m.personId, m.date).some(c => c.id === m.id)) return { reason: 'nothing', at: m.date }
      continue
    }
    const to = addDays(m.date, dayDelta)
    if (!listAt(m.personId, to).some(r => r.kind === 'request' && r.id === m.id)) return { reason: 'nothing', at: m.date }
  }
  return 'moved'
}

/** The throw that rolls a move back when the absence door refuses at the commit (inside a command the command catches it
 *  and rolls back; outside one — before the war is ready — `moveRecords` catches it). */
class MoveRefusedAtCommit extends Error {
  constructor(reason: string) { super(`lw.move: the absence door refused at the commit — ${reason}`) }
}

/* THE CELL-SHAPED DOORS, KEPT (every caller and test that moves "these days"): a day with nothing this role may move is
   still refused with its reason — a leave the war does not own reads "owned by Raptor", anything else "nothing" — and
   every other day contributes ALL its movable records (D265), where it used to contribute only its top one. */
function cellsToRecords(cells: readonly { personId: string; date: string }[]): MoveRec[] | Exclude<MoveResult, 'moved'> {
  const recs = movableRecords(cells)
  for (const c of cells) {
    if (recs.some(m => m.personId === c.personId && m.date === c.date)) continue
    if (!canEditRow(state.role, state.viewer, c.personId)) return { reason: 'nothing', at: c.date }
    const top = mainAt(c.personId, c.date)
    return { reason: top?.kind === 'absence' ? 'raptor' : 'nothing', at: c.date }
  }
  return recs
}

/** The validation half of `moveCells` — the records on these days, asked as `moveRecordsProblem` asks them. */
export function moveProblem(cells: { personId: string; date: string }[], dayDelta: number): Exclude<MoveResult, 'moved'> | null {
  if (!dayDelta || cells.length === 0) return { reason: 'nothing' }
  const recs = cellsToRecords(cells)
  return Array.isArray(recs) ? moveRecordsProblem(recs, dayDelta) : recs
}

/** Move a whole SELECTION by a day-delta — the drag-select "Move" (owner, 27 Aug 26): every record on its days this role
 *  may move (D265), atomic, one undo step. */
export function moveCells(cells: { personId: string; date: string }[], dayDelta: number): MoveResult {
  if (!dayDelta || cells.length === 0) return { reason: 'nothing' }
  const recs = cellsToRecords(cells)
  return Array.isArray(recs) ? moveRecords(recs, dayDelta) : recs
}

/** WHAT A DECIDE OF THESE DAYS WOULD ANSWER — the number of days on which `setBidStates` would find something to
 *  decide, asked without writing (the final reads, Fable 4 / Astra 2, both blind, 27 Sep 26: with a range picked from a
 *  day holding no bid, the one-day sheet drew no Decide, though D335 widens Decide to the range). The same eligibility
 *  `setBidStates` applies: the admin, at any time; a bid (a refused half too, whatever holds the other: Approve takes it,
 *  D4410), or a leave the war approved that may be sent back. */
export function decidableIn(cells: readonly { personId: string; date: string }[]): number {
  if (!canDecide(state.role)) return 0
  let n = 0
  for (const { personId, date } of cells) {
    if (!warHolding(state.wars, date)) continue
    if (listAt(personId, date).some(r => r.kind === 'request') || warLeavesAt(personId, date).length) n++
  }
  return n
}

/** WHAT A DELETE OF THESE DAYS WOULD CHANGE — the number of days on which `clearCells` would take something, asked
 *  without writing (D332 with the house rule "offer only what can be taken": the sheets draw Delete only where it would
 *  do something). The same gates `clearCells` runs: a request or — for the admin — an award on a day this role may
 *  write; a leave the war approved that the admin may remove (at any time); a member's own pending bid on a day since
 *  closed (D1225). */
export function deletableIn(cells: readonly { personId: string; date: string }[]): number {
  let n = 0
  for (const { personId, date } of cells) {
    if (!warHolding(state.wars, date)) continue
    const writable = dayWritable(personId, date) && canEditRow(state.role, state.viewer, personId)
    /* an award only-day offers Delete to the admin (D260 (c)) — the award is a ledger entry, asked of the ledger */
    const own = writable && (listAt(personId, date).some(r => r.kind === 'request') || awardIdsAt(personId, date).length > 0)
    if (own || warLeavesAt(personId, date).length || ownPendingOnClosedDay(personId, date).length) n++
  }
  return n
}

/**
 * Ask the matrix to bring one day into view.
 *
 * View state in the domain store, deliberately: the top strip and the
 * matrix render independently of each other on purpose — neither takes props
 * from the other, so both stay renderable standalone in their own tests — and
 * the store is already the channel they share. It is not persisted; where
 * someone was last looking is not a fact about the leave war.
 */
/* TODAY MOVES AT MIDNIGHT WITH THE PAGE LEFT OPEN (owner D1266, 23 Oct 26 — found on his iPhone: the page opened before
   midnight kept its landing mark on 22 Oct, and a member's dim, lock and outline, worked out on the last change, stayed a
   day behind, while the chip, read at each draw, said the 23rd). Called by the day clock (ui/dayclock.ts) when the day
   turns: everything that reads today draws again; and the landing mark, if it is the page's own (`focusOwn`) or still stands where the
   page would have landed for the old day, whoever asked for it, moves to where it would land today — quietly: the mark moves and the
   view stays (below). A mark he moved himself (a jump, an Undo) to any other day is his and stays. What is written is the page's own (his
   D4793), so on New Year's night the period gone by loses its ring, and never rings its own 1 January. */
export function dayTurned(prev: string, now: string): void {
  if (prev === now) return
  const period = state.period
  if (period && state.focusDate && (state.focusOwn || state.focusDate === focusDateOf(period, prev))) {
    const next = focusDateOf(period, now)
    /* QUIETLY (the fresh read's F2): the mark moves, the view stays — a finger scroll and the month strip never touch the
       mark, so its standing on the old landing does not mean he has not moved; the grid is never moved for the day */
    if (next !== state.focusDate) { focusDay(next, { quiet: true, own: true }); return }
  }
  state = { ...state }
  notify()
}

export function focusDay(date: string, opts?: { ifHidden?: boolean; open?: string; quiet?: boolean; row?: string; own?: boolean }): void {
  /* `own` — the page chose the day itself, nobody asked for it (his D4793: `focusOwn`). Left out, it was asked for */
  /* `ifHidden` — the soft ask (D670): the matrix jumps only when the day's column is not already on screen. What Undo
     and Redo send (state/undo-wire.ts snapView), so a change he is looking at is taken back where he is looking. */
  /* `open` — a person's id: the ask is "bring that day into view AND open it for him" (below). Every other ask drops
     an `open` nobody has taken up, so it cannot spring up later on some other day. */
  focusOpenAsk = opts && opts.open ? { person: opts.open, date } : null
  /* `row` — a person's id: "…and bring HIS ROW into view, up or down, when it is out of view" (D672 — chat 358's re-walk
     of [LW-RETURN-KEEPS-SEARCH]: an Undo pressed on Inputs for a man far down brought the war forward on the right day,
     but the desktop page opens at its top, so his row — the change undone — was below the window). Taken once by the
     grid (`takeFocusRow`), like `open`, never kept in the war's state: a grid shown again later must not scroll to it. */
  focusRowAsk = opts && opts.row ? { person: opts.row, date } : null
  state = { ...state, focusDate: date, focusOwn: !!(opts && opts.own), focusSeq: state.focusSeq + 1, focusSoft: !!(opts && opts.ifHidden), focusQuiet: !!(opts && opts.quiet) }
  notify()
}

/* "OPEN THAT DAY FOR THAT PERSON" — the clash note's tap ([LW-CLASH-NOTE-PHONE], owner D827, 13 Oct 26: "Decide the bid
   must land on the thing to decide, not only near it"). The under-manned list only jumps to its day; a clash names a
   person as well, and the sheet where his bid is decided is the one a tap on his cell opens. The top strip and the
   grid share nothing but the store (see `focusDay`), so the ask rides the same call — and is TAKEN ONCE by the grid
   (`takeFocusOpen`), never kept in the war's state: a grid drawn again later must not reopen a sheet he has closed. */
let focusOpenAsk: { person: string; date: string } | null = null
/** The person the last `focusDay(date, { open })` asked to open that day for — handed over once, then forgotten. */
export function takeFocusOpen(date: string): string | null {
  const a = focusOpenAsk
  focusOpenAsk = null
  return a && a.date === date ? a.person : null
}
let focusRowAsk: { person: string; date: string } | null = null
/** The person whose row the last `focusDay(date, { row })` asked to bring into view — handed over once, then forgotten. */
export function takeFocusRow(date: string): string | null {
  const a = focusRowAsk
  focusRowAsk = null
  return a && a.date === date ? a.person : null
}

function warFocus(period: Period, seq: number) {
  return {
    currentId: period.id,
    focusDate: period.id ? focusDateOf(period, memberToday()) : null,
    focusOwn: true,
    focusSeq: seq + 1,
    focusSoft: false,
    focusQuiet: false,
  }
}

/** Put a different leave war on screen. Unknown ids are ignored rather than
 *  blanking the grid — a stale link is not worth an empty page. */
export function selectWar(id: string): void {
  if (id === state.currentId) return
  const picked = state.wars.find(w => w.period.id === id)
  if (!picked) return
  // Land on the new war's first open date from today, else today, else its first
  // day (D1177's reading — the same rule as opening the tab). The old focus
  // pointed into the war just left, and since wars do not overlap that date
  // names no column in the new grid — so it had to go; this is a real column
  // here and where the reader wants to be. `focusSeq` bumps so the matrix re-runs its jump even when the two
  // wars happen to share a start date.
  state = withCurrent({ ...state, ...warFocus(picked.period, state.focusSeq) })
  persistNotify()
  // Undo is scoped to the war on screen: switching wars starts a fresh stack,
  // so an undo can never reach back and silently rewrite the war just left
  // (the same per-context re-baseline the scheduler does on loadWeek). The
  // persist() above made no step of its own — only `current` changed.
  lwHistInit()
}

/**
 * Install a full set of wars into the live store, replacing whatever is there,
 * and select `currentId` (falling back to the first war if that id is absent).
 *
 * The raw blob is validated through the SAME `readWars` path a stored blob
 * would have taken at boot, so its states reconcile against their grid exactly
 * as a persisted war did — returns false and changes nothing if it does not
 * pass. It does not persist: this is a live injection, not a save.
 *
 * Its one caller is the e2e probe bridge. The under-manned fixtures — which used
 * to inject a red-day war by writing `leavewar:wars` into localStorage before
 * boot — cannot reach the store that way, so they boot the app and then push the
 * same war object in through here. Not a production path.
 * CORRECTED 17 Sep 26: the old reason given was "Leave War is session-only now (a
 * memory backend)". It is not — Leave War persists on a built site; the memory
 * backend is the dev/test path, which is what the e2e run uses. The bridge is
 * still the right seam because it does not depend on which backend is mounted.
 */
export function loadWars(raw: unknown, currentId: string): boolean {
  const wars = readWars(raw)
  if (!wars) return false
  const id = wars.some(w => w.period.id === currentId) ? currentId : (wars[0] ? wars[0].period.id : '')
  state = withCurrent({ ...state, wars, currentId: id })
  notify()
  // A wholesale world swap re-baselines undo — an undo must not reach back to
  // the world that was here before the injection (same rule as selectWar).
  lwHistInit()
  return true
}

/**
 * Which existing war already covers part of this span, if any.
 *
 * `createWar` returns a bare `'overlap'`, and "those dates overlap a leave
 * war that already exists" sends an admin hunting through the picker for
 * which one. The owner hit exactly that: they typed Apr–Aug 27, were told
 * "overlap", and reasonably concluded it was a bug because the dates plainly
 * did not touch 2026 — the war they clashed with was JAN - DEC 27, and
 * nothing on screen said so.
 *
 * A selector rather than a wider `CreateWarResult`, because the refusal
 * itself is a tested contract and this is a question about the sentence, not
 * about the rule.
 */
export function clashingWar(start: string, end: string): Period | null {
  return state.wars.find(w => overlapping(w.period, { start, end }))?.period ?? null
}

/** Why a war was not created. */
export type CreateWarResult = 'created' | 'overlap' | 'backwards' | 'unnamed' | 'forbidden'

/**
 * WOULD `createWar` REFUSE — the same tests, writing nothing (G1-fix4 item 1 — the fourth reads' Fable F1, Opus F1, the
 * security read's aside A): null where it would create, else the refusal it would give. `createWar` calls it first, so the
 * two can never differ. Asked by a Create before "Discard what you typed?" (WarSheet.tsx, ui/interactions.ts "Create the
 * period"), so a Create that will be refused says why at once, asking nothing and closing nothing — and again after his
 * answer, before anything closes (leavewar/ui/sheetask.ts `still`): a period made meanwhile, or his right gone, closes
 * nothing for a Create that then never happens.
 */
export function createWarProblem(name: string, start: string, end: string): Exclude<CreateWarResult, 'created'> | null {
  // Checked here rather than trusted to the hidden button: the role switch
  // is unguarded, so the store is the only place this can actually mean
  // anything. See `docs/known-gaps.md`.
  if (state.role !== 'admin') return 'forbidden'
  if (!name.trim()) return 'unnamed'
  if (end < start) return 'backwards'
  if (state.wars.some(w => overlapping(w.period, { start, end }))) return 'overlap'
  return null
}

/**
 * Create a leave war over any span the admin asks for, down to a single
 * month. A quarter is the common case, not a rule.
 *
 * It lands in DRAFT and does not take the screen: opening it is a separate
 * act taken when the schedule firms up, and switching to it would yank the
 * admin out of the war they were working in to look at an empty one.
 *
 * The overlap refusal is the load-bearing one. A date must belong to at most
 * one war, or a person could hold leave on it twice over — the manning
 * counts would count him away twice and his balance would be drawn twice,
 * with nothing downstream able to say which war was the real one.
 */
export function createWar(name: string, start: string, end: string): CreateWarResult {
  const problem = createWarProblem(name, start, end)
  if (problem) return problem
  const war = makeWar(`war-${start}-${end}`, name.trim(), start, end)
  state = withCurrent({ ...state, wars: [...state.wars, war] })
  persistNotify()
  return 'created'
}
