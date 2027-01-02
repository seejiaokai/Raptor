/* THE SCHEDULER'S RECORD SHAPES, DECLARED (Part C of the schema-hardening
   design, docs/superpowers/specs/2026-09-09-schema-hardening-design.md).

   Every record this file describes is typed `any` where it lives (PEOPLE,
   INPUTS, DAYS, SCHED, the snapshots) and that stays so: the engine bodies
   are verbatim ports and a `:any` there is load-bearing. What was missing was
   ONE place that says what a Person, an Input, a Day actually carry — the
   prose is in docs/data-schema.md, but prose cannot fail a build. These types
   are that place, and schema.test.ts walks the live seed data against the
   same shapes at runtime, so a field added to a seed without being declared
   here goes red rather than drifting.

   Declarations only. The few `const` literal lists are here because the
   union types are derived from them and the conformance test reads the same
   lists — one spelling, not two.

   STYLE: this file is NEW, not a port, so it uses ordinary TS style (2-space,
   no semicolons, single quotes) rather than the compressed one-line style the
   ported engine bodies keep. Every field comment says what the field means,
   its unit or format, and who writes it: `seed` (the authored literal),
   `engine` (src/engine at boot or on an action), `screen` (a page in src/ui
   or src/state). Types already declared elsewhere are re-exported, never
   duplicated. */

import type { WaveKind, WaveTpl, WaveTplLine } from './wavetpl'
import type { DutyWave, DutyTpl, DutyTplRow } from './dutytpl'
import type { DayTpl, DayTplBlob } from './daytpl'
import type { Note } from './note'
import type { QualCol } from './qualcols'
import type { Lookahead } from './lookahead'
import type { ELogRow } from './editlog'

export type { WaveKind, WaveTpl, WaveTplLine, DutyWave, DutyTpl, DutyTplRow, DayTpl, DayTplBlob, QualCol, Lookahead, ELogRow }

/* ---------------------------------------------------------------------------
   People — PEOPLE[id], src/engine/people.ts
   --------------------------------------------------------------------------- */

/** Cockpit seat: front (pilot), rear (WSO), or ground crew. */
export const SEATS = ['FCP', 'RCP', 'GND'] as const
export type Seat = (typeof SEATS)[number]

/** The CAT ladder lowest to highest (people.ts QORDER), plus '' for ground crew who hold no CAT. */
export const QLEVELS = ['OCU', 'D', 'C', 'B', 'A', 'IW', 'IP', 'IR', 'FI', ''] as const
export type QLevel = (typeof QLEVELS)[number]

/** A currency tick that can also be an instructor mark — 'I' outranks true (AAR only). */
export type IFlag = boolean | 'I'

/** The derived LoX qualification flags, `deriveQuals` (people.ts). Ground crew hold `{}`, so every key is optional. */
export type Quals = {
  /** SXO-qualified — engine, `!!p.sxo`. */
  sxo?: boolean
  /** Instrument-met current — engine, CAT above OCU. */
  imc?: boolean
  /** NVG current — engine, CAT above OCU. */
  nvg?: boolean
  /** Terrain following — engine mirrors `p.tf`, then screen (Quals page) ticks it. */
  tf?: boolean
  /** SANS member — engine mirrors `p.san`. */
  san?: boolean
  /** Scheduler appointment (feeds the sign-off drop-downs) — engine boot pass, then screen. */
  sched?: boolean
  /** SC day currency — engine boot pass, then screen. */
  scDay?: boolean
  /** SC night currency; demoted when day is absent — engine boot pass, then screen. */
  scNight?: boolean
  /** Day AAR, front seat only; 'I' = may instruct it — engine boot pass, screen promotes. */
  daar?: IFlag
  /** Night AAR, demoted when day is absent — engine boot pass, screen promotes. */
  naar?: IFlag
  /** Any admin-added LoX column (qualcols.ts `k`) is ticked straight into this object by the Quals page. */
  [custom: string]: IFlag | undefined
}

/** A SANS member's quarter progress (people.ts) — demo data, engine-written. */
export type SanQ = {
  /** Sorties flown this quarter. */
  flown: number
  /** Shortfall carried in from last quarter (sorties). */
  carry: number
  /** Consecutive quarters proficiency was missed. */
  missedQtrs: number
}

/** One roster entry. The key of PEOPLE is the id every other record refers to. */
export type Person = {
  /** Callsign, the display name — seed; screen (Personnel rename, slots.ts). */
  cs: string
  /** The person's place in the roster's order — engine (`mintPeopleOrd`, [DB-READINESS] group A, phase 2; the design's `Person.sortIndex`). Never on a placeholder puck. */
  ord?: number
  /** Seat — seed. */
  seat: Seat
  /** CAT level, '' for ground crew — seed; screen (Quals page dropdown). */
  q: QLevel
  /** SXO-qualified — seed; screen (Quals page). */
  sxo?: boolean
  /** Initials — seed (ground crew); screen (the Quals page writes it for aircrew too). */
  initials?: string
  /** Flight — seed (ground crew); screen (the Quals page writes it for aircrew too). */
  flight?: string
  /** Free-text note, ground crew — seed; screen (Personnel table). */
  remarks?: string
  /** Ground personnel: a real body with no flying qualification — seed. */
  pers?: boolean
  /** Sentinel body (ALL, ALL AVAIL): fills slots, is not a person — seed. */
  special?: boolean
  /** Kept out of every roster and list — seed. */
  archived?: boolean
  /** who archived him: 'po' = the Leave War's Post out pass (its date came, "Archive on PO date" on) — the archive the
   *  posting sheet's Undo, a later date and the switch turned off take back; 'admin' = Archive on Admin → Users
   *  ([ONE-DOOR], D310, D323 — Restore there is the one way back); 'del' = a delete's (`state/person-delete.ts`, with
   *  `deleted`); absent = archived by hand on Quals before D310 — screen. */
  archivedBy?: 'po' | 'admin' | 'del'
  /** When he was archived (D329 — his row says how and when): the day an admin archived him, or his posting's date — screen. */
  archivedOn?: string
  /** The admin who archived him, by his person id (D329; absent for a posting's archive) — screen. */
  archivedWho?: string
  /** Deleted for leaving flying for good — the hidden mark, never erased (D287, D290, D297): on no list, every day he
   *  already flew still points at him — screen (`state/person-delete.ts`). */
  deleted?: boolean
  /** The first day a deleted man is gone, ISO — state (person-delete.ts, the cutoff: the later of the delete's date and
   *  today, D304). Every WORKING day from it reads without him (engine/overlay.ts, [DB-READINESS] group A, phase 6 (d));
   *  every day before it, and every issued version, keeps him (D297, D299). */
  deletedFrom?: string
  /** His SANS tick was made by a SANS posting on its date (D283) — the tick the posting's Undo, or Archive, takes back;
   *  absent = ticked by hand — screen (`leavewar/sync.ts`). */
  sanBy?: 'po'
  /** The first day (ISO) of the SANS he holds now — state (`engine/people.ts sansStart`: a posting's own date, a hand
   *  tick's day). Absent on a SANS man: SANS from always (a tick older than D2313, the demo's SANS men). Every reader about
   *  a DAY asks `sansOn(id, iso)`, never `san` alone (D2313). */
  sanFrom?: string
  /** Each earlier stretch of SANS that has ended, `[first day, the day it ended]` — the end day is not a SANS day; a
   *  first day of '' is "from always" — state (`engine/people.ts sansStop`: a tick taken off by hand, an archive). */
  sanWas?: [string, string][]
  /** The days a SANS POSTING had him fly with us before an archive closed his stint, `[the posting's date, the archive's
   *  day]` (the end day not one of them) — state, written by the archive from his saved posting (leavewar/sync.ts
   *  archivePerson); the ALL AVAIL crowd counts him on such a day when he is named and free (D327, D283, D27 — round 4b's
   *  reads of D2328, 22 Nov 26). Kept apart from his SANS tick, which a hand change can fold or end. */
  sanPo?: [string, string][]
  /** The squadron his Scheduler tick was given in, and the day (ISO) — state (`state/quals-write.ts` writes them with
   *  the tick; `state/units-model.ts schedTickHolds` reads them: the tick counts there until the start of his move day,
   *  D2160). Absent on a ticked man: the squadron of his first home row, from always. */
  schedOf?: string
  schedFrom?: string
  /** Restored and not yet told: his own "Welcome back — check your quals and CAT" note shows on his next sign-in until
   *  he answers it (D305, [ONE-DOOR]) — screen (`leavewar/sync.ts restoreBody`, cleared by `person.backSeen`). */
  back?: boolean
  /** SANS member — engine (SANS_IDS pass at module load). */
  san?: boolean
  /** Quarter progress, present only when `san` — engine. */
  sanQ?: SanQ
  /** Terrain-following mark, granted by hand — screen. */
  tf?: boolean
  /** Scheduler appointment, granted by hand — screen. */
  sched?: boolean
  /** SC day currency seed — screen. */
  scDay?: boolean
  /** SC night currency seed — screen. */
  scNight?: boolean
  /** Day AAR seed — screen. */
  daar?: IFlag
  /** Night AAR seed — screen. */
  naar?: IFlag
  /** DERIVED flags — engine (`deriveQuals` on every person at module load and on every Quals-page edit). Absent only inside the seed literal before that pass. */
  quals: Quals
}

/* ---------------------------------------------------------------------------
   Inputs — INPUTS[], src/engine/inputs.ts
   --------------------------------------------------------------------------- */

/** The catalogue codes (inputs.ts INPUT_META keys). schema.test.ts pins this list against the catalogue. */
export const INPUT_TYPES = [
  'LL', 'OL', 'OIL', 'CCL', 'PL', 'FCL', 'EL', 'CL',
  'HL', 'OML', 'ATT C', 'ATT B', 'Upchit',
  'Training', 'CSE', 'Meeting', 'Attach', 'Personal', 'Appointment', 'Duty', 'Event', 'OD', 'Other',
  'SANS Availability',
] as const
export type InputType = (typeof INPUT_TYPES)[number]

/** What happened to an activity input: landed on the Ground Programme, actioned to Unavailable, or removed by a scheduler (dormant). Absent = never landed. */
export type InputAcc = 'g' | 'u' | 'r'

/** Which SANS events a SANS Availability input offers: fly, OFT, AMT. */
export type SansOffer = { f?: true; o?: true; a?: true }

/** One of an input's people (`Input.people`). */
export type InputPerson = {
  /** A PEOPLE id, or a placeholder (`allavail` / `all` — at most one in an input, D753). */
  p: string
  /** Who put THIS person in (a PEOPLE id), and when (ms) — the filer for the people an input was filed with. */
  by?: string
  at?: number
  /** His OWN late date, kept only where it is later than the input's `mod` — only a person added later can be late. */
  mod?: string
  /** The input's `hand` when he was put in: a scheduler's OIL switch about him made under an earlier holding reads as
   *  nothing (engine/oilev.ts pruneHandedOverDecisions). Absent = 0, in it from the filing. */
  h?: number
}

/** AN ARRIVAL ON THE PROGRAMME (D4882). `t`: its number, a fresh id, one an arrival; the row it puts there wears it (GroundRow.arr), so the app
 *  can tell a line that stands from one that left and came back. `over`, `under`: the lines over and under the place it was given (order.ts
 *  nameOf), asked only while no saved day has its row. `plans`: THE SAME FOR EACH PLAN OF THAT DAY THAT WAS PARKED AS IT CAME, by the plan's id: the
 *  lines over and under the place it takes on THAT plan's sheet, worked out at the same moment, by that sheet's own lines and the times everything had
 *  then (state/sched-commit.ts keepCame). Asked only until the plan's sheet is written, when the live day is next left (drafts.ts levelGround). */
export type CamePlace = { over: string[]; under: string[] }
export type Came = CamePlace & { t: string; plans?: Record<string, CamePlace> }
/** One filed input (leave / away / medical / activity). */
export type Input = {
  /** Stable opaque id (`newId('i')`, engine/newid.ts), minted at creation — engine (`mintInpIds` at boot, `inpId` on add). What filing/accept/undo/edit address by (13 Sep 26, ARCH-STACK 1A). Absent only inside a seed literal before boot. */
  iid?: string
  /** Its place in the list of requests — state (`mintOrd`, [DB-READINESS] group A, phase 2; the design's `Input.sortIndex`). Absent only inside a seed literal before boot. */
  ord?: number
  /** WHO IS IN IT — the list of its people, in the order they joined ([ALL-AVAIL-AS-MEMBER], owner D756, D759 — 12 Oct
   *  26: "an input is stored as ONE record with the list of its people"). Every input a command writes carries it — an
   *  input for one person is a list of one. Read through engine/inputs.ts peopleOf, never directly — screen
   *  (ui/inputedit.tsx commitInput, commitNewInput; engine/inputown.ts; the demo seed). */
  people?: InputPerson[]
  /** THE OLD SHAPE — a record stored before the one-rule build, and every verbatim seed literal: its one person (a
   *  PEOPLE id, or a placeholder). It reads as a one-person input for ever (peopleOf) and is rewritten with `people`
   *  the first time who is in it changes; nothing stored is converted (D56). A record has `people` or `person`. */
  person?: string
  /** First day, display form 'Jul 13'; carries a trailing year ('Jan 3 2027') when outside the anchor year — seed; screen. */
  date: string
  /** Last day of a span, same format — seed; screen. */
  endDate?: string
  /* D999 (18 Oct 26): a downchit's end as it was filed, kept the first time an upchit cuts it — what a later move of the
     upchit may give back, and never more; gone once it is given back whole */
  firstEnd?: string
  /** The row's own anchor year for bare labels — engine (boot) and screen (on create/edit). */
  yr?: number
  /** All day, or a window — seed; screen. */
  allday: boolean
  /** Window start, minutes from midnight; present with `e` when not all-day — seed; screen. */
  s?: number
  /** Window end, minutes from midnight; may be below `s` when the window crosses midnight — seed; screen. */
  e?: number
  /** Half-day marker — screen. */
  half?: 'am' | 'pm'
  /** Catalogue code — seed; screen. */
  type: InputType
  /** Free text, may be ''; absent on the demo SANS seed rows — seed; screen. */
  remarks?: string
  /** The input's own name ([INPUT-OWN-TITLE], owner D715, D716 — 9 Oct 26): present only where its filer typed one that
   *  differs from its kind's name, on a kind that takes a title (inputs.ts titledKind, titleOf) — demo seed; screen. */
  title?: string
  /** Where an Attach is attached (his D1373, 25 Oct 26 — "Attach · 145 Sqn"): free words, at most 40, present only where typed (inputs.ts toOf) — screen. */
  to?: string
  /** Last-modified stamp for the lateness mark: ISO 'yyyy-mm-dd', or the literal 'now' the Inputs page writes — seed; screen. */
  mod: string
  /** ITS LAST ARRIVAL ON THE GROUND OR THE COMMON PROGRAMME, engine (state/sched-commit.ts keepCame, in the write that brings it there). A
   *  member's write saves no day, so its row is worked out at every read and put where `over` and `under` say, and nothing done since moves it.
   *  Absent on rejection or under Unavailable, which reserves no place. Never part of the printed details. */
  came?: Came
  /** Landing state — engine (slots.ts acceptInput / unacceptInput). */
  acc?: InputAcc
  /** The squadron an input of ALL AVAIL / ALL alone was filed on (`u142`) — it stays there when its filer moves (the
   *  reshape plan §12 Q1, D2243). Stamped at filing (ui/inputedit.tsx commitNewInput, commitInput; the demo seed); read by
   *  engine/inputs.ts inputSquadrons / inputOnDay. Absent on an input naming anyone, and on one filed before the stamp. */
  u?: string
  /** The Leave War's loop-breaker: the id of the war this leave came from (never a boolean) — screen (src/leavewar/sync.ts). Only on a leave:
   *  it goes when that is made something else (ui/inputedit.tsx commitInputEdit). */
  lw?: string
  /** Attachment id — screen (state/docs.ts). */
  docId?: string
  /** Every attachment id when there is more than one — screen. */
  docIds?: string[]
  /** Per-day OIL credit decision, ISO date → 0 / 0.5 / 1 — screen (ui/inputedit.tsx). */
  oil?: Record<string, 0 | 0.5 | 1>
  /** SANS Availability only: which events are offered — screen. */
  sans?: SansOffer
  /** A counter, +1 each time a person is PUT IN after the filing (engine/inputown.ts putPerson, swapPerson; for a record
   *  in the old shape, at every change of `person` — ui/inputedit.tsx commitInputEdit); absent = 0, never handed on. An OIL decision about its holder records the holding it was made under (`oild.pa`,
   *  engine/oilev.ts), so a refusal made for one holding reads as nothing once the request moves on — even when it
   *  comes back to the same man ([DB-READINESS] group A, phase 6 (a); data-model.md §9 rule 9). */
  hand?: number
  /** Person id → the holding (`hand`) at which the request LEFT him — written by the hand-over (ui/inputedit.tsx
   *  commitInputEdit) and, since step 3 of the one-rule build, whenever a person is taken out of an input's list
   *  (engine/inputown.ts takePerson, swapPerson — dropped again when he is put back, his entry's `h` saying it then). An OIL decision about him made under an earlier holding reads as nothing (engine/oilev.ts
   *  pruneHandedOverDecisions) — the old write-side clear, said on the request instead of every day (phase 6 (a)). */
  leftAt?: Record<string, number>
  /** THE SCHEDULER'S MARKS, THE INPUT'S OWN since step 4 of the one-rule build (owner D760): cancelled, with its reason
   *  (`cx` false and no `cxr` once un-cancelled); the red box; information only. Written only by a scheduler, through
   *  the row's door (ui/reqdoor.ts rowMark); the row carries a copy (engine/overlay.ts requestRowFields) — engine
   *  (inputs.ts inputFlags, oilev.ts landedStanding) and screen. */
  cx?: boolean
  cxr?: string
  flag?: boolean
  info?: boolean
  /** Who PLACED it: the signed-in person (a PEOPLE id) who filed it — which can differ from `person`, the man it is
   *  for (an admin filing for a member, an approval on the Leave War). Absent on a record filed before 7 Oct 26, or
   *  with nobody signed in — it then shows no "placed by" line. Never changed by an edit; a piece cut from a record
   *  carries that record's — screen (state/inputstamp.ts stampPlaced; owner D629). */
  by?: string
  /** When it was placed — the moment, ms since the epoch (never a calendar day) — screen (state/inputstamp.ts). */
  at?: number
  /** Who last CHANGED it (a PEOPLE id); equal to `by` on a record nobody has changed. Absent when the last change was
   *  the app's own act — a posting that ran by itself on its date — screen (state/inputstamp.ts stampChanged). */
  modBy?: string
  /** When it was last changed, ms; equal to `at` on a record nobody has changed. Beside `mod`, never instead of it:
   *  `mod` is the DATE the late rule reads and is written exactly as before — screen (state/inputstamp.ts). */
  modAt?: number
  /** NOT WRITTEN ANY MORE (the one-rule build, D756): an input filed for several is ONE record with `people`. A record
   *  stored before it may still carry the two fields below; it reads as a one-person input (D759 reading 10).
   *  A GROUP id — the same on every record of one input filed for several people; absent on an ordinary input. Until
   *  that build the group was kept as one record per man, and an "entry" was worked out on read — the records sharing
   *  a `grp` AND the same shared fields (state/inputgroup.ts entriesOf, removed with the dead code; owner D654, D655).
   *  The one reader that still groups by it is the changes window, for lines written before the build
   *  (ui/changesmodel.ts). */
  grp?: string
  /** The ENTRY'S FILER (a PEOPLE id) — the same on every record of the group, never changed once set; what lets the
   *  member who filed a shared input change the whole of it, whoever later added a man (state/perms.ts). `by` stays
   *  the truth of who placed THIS man's record. Always with `grp`, never alone. */
  grpBy?: string
}

/* ---------------------------------------------------------------------------
   A schedule day — DAYS[0..6], src/engine/data.ts (+ week2.ts)
   --------------------------------------------------------------------------- */

/** The cancel / red-box flag family every crewed row can carry — engine (board.ts cxCommit) and screen. */
export type RowFlags = {
  /** Cancelled — engine/screen. */
  cx?: boolean
  /** Cancel reason (from the cancel-reasons list), only with `cx` — engine/screen. */
  cxr?: string
  /** Red-box flag — screen. */
  flag?: boolean
}

/** A Common Programme item (day.allhands[i]). Since ARCH-STACK 1C `who` stores the stable PEOPLE id (resolved id-first by whoId); a legacy callsign string still resolves, and genuine free text such as 'EXT SQN' or a list is left as-is. */
export type AllhandsRow = RowFlags & {
  /** Item name — seed; screen. */
  prog: string
  /** Start, 'HHMM' (or 'HH:MM'), may be '' — seed; screen. */
  str: string
  /** End, same format, may be '' — seed; screen. */
  end: string
  /** Who runs it: one id or free text, or an array when more than one — seed; engine (`whoSet`). */
  who?: string | string[]
  /** Overflow crew beyond `who` — engine (slots.ts). */
  more?: string[]
  /** Info-only, not checked — screen. */
  info?: boolean
  /** Stable row id — engine (rowids.ts); minted before the first baseline, never printed, optional only in a seed literal. */
  rid?: string
}

/** A Ground Programme row (day.ground[i]); same family as AllhandsRow plus the input it was promoted from. */
export type GroundRow = AllhandsRow & {
  /** The submitter's input remarks, carried into the row when landed — engine (acceptInput). */
  rmks?: string
  /** Back-reference to the INPUT it was landed from — its stable id (`iid`, since ARCH-STACK 1A, 13 Sep 26) — engine (acceptInput). */
  src?: string
  /** The TYPE of the input it was landed from ([ARCH-STACK] step 4 §8.1), so the clash grade survives the input's deletion — engine (acceptInput, shiftHardGround). */
  srcType?: string
  /** What the row was last made or re-made from — a short hash of the six fields its request writes ([DB-READINESS] phase 6
   *  (c); engine/overlay.ts srcvOf); a row re-made on read when it differs. Not canonical (restore.ts dayKeys). */
  srcv?: string
  /** The number of the arrival that put it there (Input.came.t; D4882), engine (overlay.ts). Not its input's present one: the input left and came
   *  back since, and the row goes to its time. Not canonical, no reader sees it. */
  arr?: string
  /** NOT WRITTEN ANY MORE (the one-rule build, 12 Oct 26 — D755, D756): an input is ONE record and its row ONE row, so
   *  there is no entry mark. A row stored or issued before that build may still carry it — the old entry's identity, the
   *  group's id and a short hash of every shared field ([GROUP-INPUT-ONE-ROW], D661; engine/inputentry.ts entryIdOf,
   *  removed). It is dropped at the row's next re-make (engine/overlay.ts reconcileRequestRows) and from a day
   *  template's rows (engine/daytpl.ts), and read by ONE body: ui/pendlist.ts, for "came off with him" on a row issued
   *  before the build. Not canonical (restore.ts dayKeys). */
  srcg?: string
  /** A dead row: its request is gone or cannot stand on the day. A load made one until 1 Jan 27; nothing in the app does now (D4885), so only a day
   *  saved before that holds one. Cleared in the view once its request can stand there again (phase 6 (c)). Not canonical. */
  kept?: boolean
}

/** A standalone wave kind: SC, AVALON, BB (a flying wave has none). */
export type SaKind = Exclude<DutyWave, ''>

/** A per-jet store / config toggle; keys are the STORE_CFG keys plus `bombs`, whose value is text. */
export type AircraftOpts = Record<string, boolean | string>

/** One seat pair on a formation line (formation.aircraft[i]). */
export type AircraftSeat = RowFlags & {
  /** FCP, a PEOPLE id or '' — seed; screen. */
  p: string
  /** RCP, a PEOPLE id or '' — seed; screen. */
  w: string
  /** Operating area, may be '' — seed; screen. */
  area: string
  /** Remarks; AAR / seat-segment text lives here — seed; screen. */
  rmks: string
  /** Store toggles — seed; screen. */
  opts: AircraftOpts
  /** Standalone crew row: this is a SPARE line — engine (`saCrewRow`), screen flips it. */
  spare?: boolean
  /** Mirrors `spare` as the row label — engine/screen. */
  role?: 'MAIN' | 'SPARE'
  /** Standalone crew row ticked "Flies" by hand — it flies with nothing typed on its shift ([STANDBY-FLIES], D1061);
   *  written only when set, by the board's Flies chip; a shift with its B or R typed flies without it (waves.ts saFlies). */
  fly?: boolean
  /** Stable row id — engine (rowids.ts); minted before the first baseline, never printed, optional only in a seed literal. */
  rid?: string
}
export type Aircraft = AircraftSeat

/** A "Go" (wave.formations[i]). */
export type Formation = {
  /** Callsign, may be '' — seed; screen. */
  cs: string
  /** Mission, may be '' — seed; screen. */
  msn: string
  /** Standalone-only shift label ('AM', 'PM', 'NIGHT', 'SHIFT') — engine (`makeStandalone`). */
  shift?: string
  /** Take-off 'HH:MM', may be '' — seed; screen. */
  to: string
  /** Land 'HH:MM', may be '' — seed; screen. */
  ld: string
  /** Typed SC in-time 'HH:MM' — screen (board SC B-box editor). */
  br?: string
  /** The formation's own rally 'HH:MM' (D1026), may be absent or '' — screen (the R box, week and board); a flying
   *  line's only — a standalone wave carries none. */
  rl?: string
  /** A typed-over AREA strip for the whole formation (the derived per-seat areas otherwise) — screen (ui/textedit.ts). */
  area?: string
  /** A typed-over area-TIME strip for the whole formation ('0800-0900' form) — screen (ui/textedit.ts). */
  atime?: string
  /** The seat pairs — seed; engine. */
  aircraft: AircraftSeat[]
  /** Whole-line cancel — engine (cxCommit / rollCx). */
  cx?: boolean
  /** Cancel reason — engine. */
  cxr?: string
  /** Stable row id — engine (rowids.ts); minted before the first baseline, never printed, optional only in a seed literal. */
  rid?: string
}

/** A wave (day.waves[i]). */
export type Wave = {
  /** Display label — seed; engine (`makeStandalone`). */
  label: string
  /** Night wave — seed; engine. */
  night: boolean
  /** In-time lines, may be [] — seed; screen. */
  intimes: string[]
  /** Traffic lines, may be [] — seed; screen. */
  traffic: string[]
  /** The Goes — seed; engine. */
  formations: Formation[]
  /** SC / AVALON / BB wave — engine (`makeStandalone`). */
  standalone?: boolean
  /** Which standalone kind, only on standalone waves — engine. */
  kind?: SaKind
  /** Whole wave exempt from cross-checks (AVALON / BB) — engine. */
  noconf?: boolean
  /** A night wave turned into a standby kind by a title typed on Edit Schedule or picked on the board, so the title typed
   *  back makes it a night wave again (D4459) — screen (`ui/turnwave.ts`); gone once it flies again. No page shows it, so
   *  it is no part of what goes out (`restore.ts dayKeys`). */
  wasNight?: true
  /** Stable row id — engine (rowids.ts); minted before the first baseline, never printed, optional only in a seed literal. */
  rid?: string
}

/** A sim row (day.sims.amt[i] / day.sims.oft[i]); crewed as {p,w}, or {pax}, or {who}. */
export type SimRow = RowFlags & {
  /** Row label — seed; screen. */
  label: string
  /** Start 'HHMM', may be '' — seed; screen. */
  str: string
  /** End 'HHMM', may be '' — seed; screen. */
  end: string
  /** Remarks — seed; screen. */
  rmks?: string
  /** FCP id (two-seat form) — seed; screen. */
  p?: string
  /** RCP id (two-seat form) — seed; screen. */
  w?: string
  /** Any-size crew list of ids (box form) — seed; screen. */
  pax?: string[]
  /** Free text ('EXT SQN') only — sim crew are p/w/pax, never `who`; since ARCH-STACK 1C the engine does NOT resolve this to a person — seed; screen. */
  who?: string
  /** Overflow crew — engine (slots.ts). */
  more?: string[]
  /** Stable row id — engine (rowids.ts); minted before the first baseline, never printed, optional only in a seed literal. */
  rid?: string
}

/** A duty row (block.rows[i]). */
export type DutyRow = RowFlags & {
  /** Desk / role name, may be '' — seed; engine (`blockFromTpl`). */
  role: string
  /** The crewed PEOPLE id, may be '' — seed; screen. */
  id: string
  /** Start 'HHMM', may be '' — seed; screen. */
  str: string
  /** End 'HHMM', may be '' — seed; screen. */
  end: string
  /** Overflow crew — engine (slots.ts). */
  more?: string[]
  /** Stable row id — engine (rowids.ts); minted before the first baseline, never printed, optional only in a seed literal. */
  rid?: string
}

/** A duty block (day.dutywaves[i]). */
export type DutyBlock = {
  /** Block label — seed; engine (`blockFromTpl`). */
  label: string
  /** The desks — seed; engine. */
  rows: DutyRow[]
  /** Which standalone wave this desk serves — engine (`blockFromTpl`). */
  sa?: SaKind
  /** Mirrors the wave's cross-check exemption — engine. */
  noconf?: boolean
  /** Stable row id — engine (rowids.ts); minted before the first baseline, never printed, optional only in a seed literal. */
  rid?: string
}

/** One day of the loaded week. */
export type Day = {
  /** 'Monday'..'Sunday' — seed. */
  dow: string
  /** Display date 'Jul 13' — seed; engine re-labels on stash restore. */
  dt: string
  /** Flying-tally badge fallback text, e.g. '4 X 4 X 0' — seed. */
  wc: string
  /** Calendar today marker — seed; engine re-stamps on restore/draft. */
  today?: boolean
  /** Overall Notes lines, may be [] — each `{ rid?, t }` (engine/note.ts); addressed positionally by `dn:di.i`, rid minted at boot like a row's (13 Sep 26). Seed; screen. */
  notes: Note[]
  /** Common Programme — seed; screen. */
  allhands: AllhandsRow[]
  /** Flying and standalone waves — seed; screen. */
  waves: Wave[]
  /** Sim rows under the two fixed boxes — seed; screen. */
  sims: { amt: SimRow[]; oft: SimRow[] }
  /** Duty blocks — seed; screen. */
  dutywaves: DutyBlock[]
  /** Ground Programme — seed; engine (acceptInput); screen. */
  ground: GroundRow[]
  /** Sim section note — screen (board note editor). */
  simnotes?: string
  /** Programme section note — screen. */
  prognotes?: string
  /** Duty section note — screen. */
  dutynotes?: string
  /** Ground section note — screen. */
  grndnotes?: string
  /** Which section notes are public — shown on the view-only schedule ('pn', 'dtn', 'sn', 'gn'); absent = none — screen
   *  (the "Make public" toggle, D1588). Day content: it rides the issued copy and the next amendment (D1592). */
  npub?: string[]
  /** Section display order override; absent = house default — engine (order.ts). */
  secOrder?: string[]
  /** THE SCHEDULER'S OIL DECISIONS ([OIL-AUTO-REMOVE] §9.3, engine/oilev.ts):
   *  the whole-day blanket, the per-item marks and the three-state per-person
   *  decisions. Day CONTENT — it rides the snapshot, a parked plan and an undo
   *  like any other field, and changing it is publishable as an amendment.
   *  Absent = nothing decided, so the ordinary rules decide alone. */
  oild?: OilDecisions
  /** THE FROZEN OIL EVIDENCE — on an ISSUED SNAPSHOT'S day copy ONLY, attached
   *  by `daySnap` and stripped from every clone back onto a working copy. It is
   *  the whole block (the decisions above, the projected inputs and the resolved
   *  sentinel membership) as it stood at publication, and it is the ONLY thing
   *  the credit pass reads on a published day. Never present on a live day —
   *  there it is derived on read, so it cannot go stale (§9.3). */
  oilev?: OilEvidence
}

/* The OIL evidence block's own shapes live beside the body that builds them. */
import type { OilDecisions, OilEvidence } from './oilev'
export type { OilDecisions, OilEvidence, OilInputEv, OilDecision } from './oilev'

/* ---------------------------------------------------------------------------
   The publish book — SCHED, src/engine/publish.ts
   --------------------------------------------------------------------------- */

/** The four sign-off names for a day; each is a PEOPLE id ('' unsigned) on SCHED.sign, a callsign on an issued AL. */
export type SignSet = { cur: string; sked: string; plan: string; appr: string }
/** AM-06 (Phase 3) — the content a signed role is bound to, captured at sign
 *  time: the canonical digest (§5.0), the schedule date, the current issued base
 *  id, and the candidate (plan/draft) revision. A signature is content-valid only
 *  while all four still match the live day; validity is recomputed, never cleared. */
export type SignBinding = { dg: string; iso: string; base: string; rev: string; fil: string; oil?: string; gord?: string; pd?: string;   // pd: the whole pending comparison on a published day (D103)
  /** the Logic values the day's OIL was worked out from at signing (D592 (4)); null on a day that earns nothing */
  orv?: Record<string, number> | null
  /** each input's OIL answer as it stood at signing, null for a question still open (D2800, D2868, D2869) */
  oa?: Record<string, number | null> | null
  /** the brief setting at signing, where the working copy of a published day prints a suggested brief and the issued day printed none; else null (D103, D186) */
  bl?: number | null }
/** Per-day, per-role bindings — only roles signed through `setSign` appear. */
export type SignBindSet = Record<number, Partial<Record<keyof SignSet, SignBinding>>>

/** A frozen day plus the AL marks it carried — engine (`daySnap`). */
export type DaySnapshot = {
  /** Deep copy of the day. */
  d: Day
  /** Slot key → per-day sequence, for this day only. */
  c: Record<string, number>
  /** The filing fingerprint frozen at issue (inputId → 'u'|'g'|'r'|'') — Phase 2 (§3 axis 4). */
  fil?: Record<string, string>
  /** The Original snapshot (SCHED.orig[di]) carries its own verId (`iso#0`); AL snapshots do not (the record does). */
  id?: string
  /** The Original's four signers, by day index (callsigns) — kept since 25 Sep 26 (D95, D102: the Signed line); an AL
   *  keeps its own on the record. */
  sign?: Record<number, SignSet>
  /** The inputs covering the day at issue, a full copy keyed by input id — engine (`daySnap`, [LEAVE-LATE-PUBLISHED],
   *  D177–D179): the issued face reads these, never the live records. */
  inp?: Record<string, Input>
  /** The day's slice of the official warnings at issue — engine (`freezeWarn`, D179): the issued face shows these; the
   *  pending comparison measures today's judgement against them. The warnings that stay LIVE on a published face
   *  (validate.ts `LIVE_ON_FACE` — a crew-rest breach, the 7-day run, a lapsed qualification, the war's "no period",
   *  D184/D185) and the marks they raise are never stored here. */
  w?: WarnSlice
  /** The men on the day as the roster drew them at issue (id → CAT, seat, posting flags) — engine (`freezeWarn`): the
   *  issued face draws each puck's CAT and seat from these (`engine/faceattrs.ts`, D179) and the pending comparison
   *  measures today's roster against them. */
  pa?: Record<string, { q: any; seat: any; pers: boolean; san: boolean; sxo: boolean; archived: boolean }>
  /** The Logic settings the day was published under (owner D2005, 12 Nov 26) — engine (`freezeWarn`, `faceattrs.ts
   *  dayRuleVals`): every setting the day's own checks read (`KEPT_RULE_KEYS`) and the SC MAIN clash table
   *  (`shiftHard`). The validator judges the published day by them (`faceattrs.ts withDayRules`) until its next
   *  amendment keeps today's. The brief lead is also the one value the face PRINTS (a blank brief's time — the face, CSV
   *  and print read it, D179/D186), and the only one the pending comparison measures today's setting against — only
   *  where a flying line prints a suggested brief (`faceRuleValsCompared`). A version issued before D1991/D2005 kept
   *  only `briefLead`, or nothing: the rest read today's (demo data, D56). */
  rv?: { briefLead: number; [setting: string]: any; shiftHard?: Record<string, boolean> }
  /** The aircrew roster at issue (ids, not posted out, not ground crew) — engine (`freezeWarn`): the issued day panel's
   *  "free all day" counts these (`engine/faceattrs.ts rosterShown`); drawn, never compared. */
  ros?: string[]
}
/** One day's slice of the warning bundle (engine/validate.ts `warnSliceOf`): its warning list less the live ones, and per
 *  person the ring severity, the printed flag and the dashed ring those warnings raise. `trace` (the next-day crew-rest
 *  mark) is always null — it stays live (D183). Empty parts are null. */
export type WarnSlice = {
  byDay: { di: number; dow: string; warns: any[] } | null
  sev: Record<string, string> | null
  chip: Record<string, string> | null
  dash: Record<string, boolean> | null
  trace: Record<string, any> | null
  /** the WHOLE face the version showed at issue — every warning (the live ones too) and every mark, for a look at it once
   *  it is superseded (D187); never compared */
  face?: { warns: any[]; sev: Record<string, string> | null; chip: Record<string, string> | null; dash: Record<string, boolean> | null; cs?: Record<string, string> }
  /** person id → the callsign its warnings were worded with (a rename is a label, never a change) */
  cs?: Record<string, string>
  /** THE WARNINGS THIS VERSION WENT OUT WITH HIDDEN ([WARN-HIDE-KEPT], owner D469 / D471, 1 Oct 26) — their keys
   *  (engine/warnhide.ts hideKey: day | rule | the men named | the words, callsigns folded to ids — for a clash, its two
   *  items' row ids in place of the words, D2001). Absent = nothing was
   *  hidden. The published face strikes these lines and drops their flags; a hide made since waits for the next
   *  amendment. Never compared as part of the warnings (the slice above stays as the rules raised it). */
  wo?: string[]
  /** …and the rings, flags and dashes of the warnings that freeze, AS SHOWN when it went out (the hidden ones' marks left
   *  out) — kept only when `wo` is; the face draws these, the comparison reads `sev` / `chip` / `dash` above. In `face`,
   *  a hidden warning carries `off: true` and its marks are the shown ones. */
  shown?: { sev: Record<string, string> | null; chip: Record<string, string> | null; dash: Record<string, boolean> | null }
}

/** A per-day alternate draft blob — engine (drafts.ts). Since 15 Sep 26 (item 1a)
 *  each plan OWNS its four sign-offs: draftDup/draftSelect stow the day's sign state
 *  (`sign`) and its AM-06 content bindings (`signBind`) on the blob, so switching
 *  plans carries each plan's own sign-offs. Optional — a pre-15-Sep blob has neither
 *  and loads as unsigned (fail closed). */
export type DayDraft = { id: string; name: string; d: Day; sign?: SignSet; signBind?: Partial<Record<keyof SignSet, SignBinding>>; parked?: [ticket: string, issue: number] }

/** One canonical delta entry in an AL's frozen `diff` — engine (canonical.ts `DeltaEntry`). */
export type AlDiffEntry = { addr: string; kind: 'add' | 'delete' | 'change' | 'move' | 'input' | 'oil' | 'warn' | 'hide'; from?: any; to?: any }   // hide: a warning hidden or flagged again (D471) — addr `hide:<di>.<fingerprint of its key>`, from / to `shown` / `hidden`

/** One published amendment (SCHED.als[i]) — engine (`alIssue`). Phase 2: SINGLE-DAY,
 *  identified by its immutable verId; `diff` replaces the old `keys` list. */
export type AlRecord = {
  /** Immutable version id — `verId(iso, seq)` (`iso#seq`), e.g. `2026-07-13#1`. */
  id: string
  /** Day index (0..6) — one record = one day. */
  di: number
  /** The day's full ISO date (`yyyy-mm-dd`, incl the year). */
  iso: string
  /** Per-day display sequence: 1 = AL1, 2 = AL2 … */
  seq: number
  /** The frozen day document + issued marks slice + filing fingerprint. */
  snap: DaySnapshot
  /** The canonical delta vs the prior issued version, frozen at issue (replaces `keys`). */
  diff: AlDiffEntry[]
  /** The item count as a person counts it, frozen at issue — a man moved is one (D109, 25 Sep 26); absent on a record
   *  issued before, which falls back to the diff's length (alCount). */
  units?: number
  /** Its per-kind split in the same unit (D114, 25 Sep 26 — a request taken off is "1 removal", not a removal and a
   *  filing); absent on a record issued before, which falls back to the diff's split (diffCounts). */
  ukinds?: { total: number, add: number, del: number, chg: number, mov: number, inp: number, oil: number, warn?: number, hide?: number }   // hide: warnings hidden or flagged again (counted inside chg — D471)
  /** Which unit `units` and `ukinds` were counted in: 2 for the units of engine/units.ts (D4163, D4165, D4166); absent
   *  for the one before, on every amendment issued before engine/unitswitch.ts was turned on (27 Dec 26). */
  uv?: number
  /** Signatures at issue, by day index (callsigns) — Phase 3 binds them. */
  sign: Record<number, SignSet>
}
export type Amendment = AlRecord

/** Everything about the loaded week's publication state; all maps keyed by day index 0..6 except the slot-key maps. */
export type Sched = {
  /** Amendment counter — engine. */
  al: number
  /** Slot keys edited since the last publish — engine (`markEdit`). */
  pending: Record<string, 1>
  /** Slot key → the per-day sequence it was published under (drives the colour) — engine. */
  changes: Record<string, number>
  /** Structural adds not yet issued — engine (`markStructuralAdd`). */
  added: Record<string, 1>
  /** Every published amendment, newest last — engine. */
  als: AlRecord[]
  /** Days published (approved) individually — engine (`setDayApproved`). */
  dayOK: Record<number, 1>
  /** Sign-off names per day — engine (`signOf`); screen picks them. */
  sign: Record<number, SignSet>
  /** AM-06 content bindings per day/role — engine (`setSign`/`signBindOf`); a signature reads valid only while its binding still matches the live content. */
  signBind: SignBindSet
  /** The day as first published (seq 0), carrying its own verId — engine. */
  orig: Record<number, DaySnapshot>
  /** Which version each day currently shows — a verId (`iso#seq`; Original = `iso#0`) — engine. */
  cur: Record<number, string>
  /** Per-day alternate drafts — engine (drafts.ts); absent until first used. */
  drafts?: Record<number, DayDraft[]>
  /** The live draft id per day — engine (drafts.ts). */
  curDraft?: Record<number, string>
  /** Addressing-by-rid book-format version — engine (rowids.ts `RID_BOOK_VERSION`). A live SCHED always carries it; a persisted snapshot WITHOUT it (`SchedFields.v` absent) is foundation-era and is migrated once at load. */
  ridV: number
  /** Phase-2 amendment-record format version — engine (`AMBOOK_VERSION`). A live SCHED always carries it; a persisted book WITHOUT it that still holds publication content is a PRE-Phase-2 book (`amFormatOf` → 'unsupported', read-only). */
  amV?: number
  /** The withdrawn issuances, keyed `<verId>~<n>` (n = 1, 2 … per version) — engine (`retireIssued`, [GLOBAL-UNDO] §6.1). */
  retired?: Record<string, RetiredEntry>
  /** A day being corrected after an Unpublish: the verId it may reissue under the same label — engine. */
  correcting?: Record<number, string>
}
/** One withdrawn issuance (an Unpublish) — engine (`retiredEntry`). `rec` is the issued record kept whole, so the
    stored issuance row can always be told from it ([DB-READINESS] group A, phase 1); the rest is read from it. */
export type RetiredEntry = {
  id: string; n: number; di: number; iso: string; seq: number
  snap: any; diff: any[]; units?: number; ukinds?: any; uv?: number; sign: Record<number, SignSet>
  at: string; by: string | null; restoreSeq?: number; logged: boolean
  rec: AlRecord | DaySnapshot | null
}

/* ---------------------------------------------------------------------------
   The planning layer — src/state/plan.ts
   --------------------------------------------------------------------------- */

/** A NOTE dropped on a calendar day — its words, its people, or both; never neither (owner D684, D695, 9 Oct 26: a
 *  note carries its own pucks). ONE kind of record since then. */
export type PlanNote = {
  /** Minted 'pp' + n — screen. */
  id: string
  /** ISO 'yyyy-mm-dd' — screen. */
  date: string
  /** The note's words, '' where it holds people alone — screen. */
  text?: string
  /** Its people: PEOPLE ids, '' for a gap a removed man left (his place is held) — screen. */
  ids?: string[]
  /** Not written any more. A record saved before D684 may carry 'pucks' (the old pucks row: people, no words) or
   *  'note'; nothing reads it — a section is read by its `text` and its `ids`. */
  kind?: 'note' | 'pucks'
  /** Its place in the calendar's list — state (`mintOrd`, [DB-READINESS] group A, phase 2; the design's `PlanningPuck.sortIndex`). */
  ord?: number
}
/** The old name of a note of people and no words; kept for the declarations that hold it. */
export type PuckRow = PlanNote
export type PlanPuck = PlanNote

/** ISO 'yyyy-mm-dd' → the day's free-text title — screen. */
export type DayRmk = Record<string, string>

/** ONE THING A NOTICE SAYS HAPPENED — data, never a sentence (state/notices.ts writes the words on read). */
export type NoticePartRec = {
  /** in / out — HE was put in or taken out · del — deleted · cx / uncx — cancelled / brought back (`oil`) · off / on — taken
   *  off the programme / put back · unav / unavoff — filed under Unavailable / taken out of it (D815) · when — its
   *  day(s) or hours moved · add / rem — others put in or taken out · kind — its kind changed (D2521: "LL changed to
   *  OL") · title — renamed, its title's own words changed · rmk — its remark changed · oil — its OIL answer given or changed
   *  (D4762) · info — marked information only, or the mark taken off, where a Yes hangs on it (D4763; `on`). */
  k: 'del' | 'in' | 'out' | 'cx' | 'uncx' | 'off' | 'on' | 'unav' | 'unavoff' | 'when' | 'add' | 'rem' | 'kind' | 'title' | 'rmk' | 'oil' | 'info'
    /** oilhol — a day made a public holiday after inputs stood on it ([OIL-ASK-NOTIFY], D780): the notice is about no one
     *  input (its `iid` is ''), its `name` is the holiday's ('' where it has none of its own) and `a`..`b` the run of
     *  dates as they were when it was made. It stores no count: how many inputs still need an answer is read live. */
    | 'oilhol'
    /** sqinp — a shared input deleted, told to the schedulers of its squadron (D4347): the notice names no input (its
     *  `iid` is ''), and carries its squadron's stamp. */
    | 'sqinp'
  /** sqinp: the input it was — state. */
  iid?: string
  /** sqinp: everyone it held, PEOPLE ids, a placeholder among them — screen (counted: "Deleted for all 5 people"); with
   *  `c` 'off' or 'last' (D4663), who was taken off it: that scheduler's own people alone, ALL AVAIL or ALL told to all. */
  ids?: string[]
  /** cx: the reason, where one was given — screen. */
  why?: string
  /** when: its first and last day NOW, ISO, where the days moved — screen. */
  a?: string
  b?: string
  /** oilhol: the squadron the line was written for (the reshape plan §19 PB4 — its count, dates, name and the list it
   *  opens are that squadron's) — store. A line saved before it reads as its reader's home squadron (D56). */
  u?: string
  /** when: its hours NOW ("10:00–11:00", "all day"), where they moved — screen. A line saved before D2521 may hold a
   *  half's clock times here ("00:00–12:00 am"); it reads as it always did. */
  t?: string
  /** when: a half day NOW, in place of `t` (D2521 Q2 — "Now LL (AM)") — screen. */
  h?: 'AM' | 'PM'
  /** when, with `h`: its kind, where its bold name is its kind (no title) — screen. */
  c?: string
  /** add / rem: who — PEOPLE ids, a placeholder among them — screen. */
  who?: string[]
  /** title: what it was called before · kind: the kind it was — screen. */
  was?: string
  /** kind: the kind it is now — screen. */
  now?: string
  /** when / kind: the change ended a Yes to the OIL question, or its reader's own OIL (D4768), or, on when, a Yes is told that earns nobody any (D4863) — what it is now earns none (D4762) · oil: the
   *  Yes told earns nobody any (D4863) — screen. */
  noil?: true
  /** It earns OIL for others, not for whoever reads it (D4863): uncx / on / unav / when, beside `oil` 'again' · info, with `on` false ·
   *  when / kind, by itself, where the change ended his own (or, on when, where a Yes is told that earns him none) · oil, a Yes told that earns him none. Never beside `noil` — screen. */
  oth?: true
  /** oil: the input's whole answer as it now stands, every day Yes, every day No, or neither — screen. */
  v?: 'y' | 'n' | 'mix'
  /** oil: given for the first time, for a day that had none, or the same again for new days, not changed — screen. */
  first?: true
  /** uncx / on / unav: how its OIL stands for whoever reads it (D4765, D4768) — it earns again, or it is marked information only;
   *  none where it earns that reader none for any other reason · when: its new days bring back OIL for whoever reads it, by an answer it had
   *  kept (D4767) — 'again', never beside `noil` — screen. */
  oil?: 'again' | 'info'
  /** info: marked information only, or the mark taken off — screen. */
  on?: boolean
}
/** A LINE OF A PERSON'S BELL — someone else changed an input he is in (the one-rule build's step 7, 12 Oct 26 — owner
 *  D755 (3), D760, D769; state/notices.ts). Made inside the command that changed the input; never rewritten. */
export type NoticeRec = {
  /** Minted 'n…' — state. */
  id: string
  /** The person told: a PEOPLE id — state. */
  to: string
  /** Who made the change: a PEOPLE id; null where the app did (a posting run on its date, a delete) — screen. */
  by: string | null
  /** When, ms — screen (its age). */
  at: number
  /** The input — state (a tap opens it). */
  iid: string
  /** What the input was called then: its title, else its kind — screen. */
  name: string
  /** Its first day then, ISO — screen. */
  day: string
  /** What happened — screen. */
  what: NoticePartRec[]
}

/* ---------------------------------------------------------------------------
   The week snapshots — histSnap() (state/history.ts) and weekStashSnap()
   (state/store.ts). Both are JSON strings of these objects.
   --------------------------------------------------------------------------- */

/** The SCHED fields under their short snapshot names — `schedFields()` (history.ts). `dr`/`cd` are absent until drafts are first used. */
export type SchedFields = {
  c: Sched['changes']
  p: Sched['pending']
  ad: Sched['added']
  a: Sched['als']
  al: Sched['al']
  ok: Sched['dayOK']
  sg: Sched['sign']
  sb: Sched['signBind']
  o: Sched['orig']
  cv: Sched['cur']
  dr?: Sched['drafts']
  cd?: Sched['curDraft']
  /** Book-format version — absent on a foundation-era snapshot, which loads through migrateLegacyIds. */
  v?: Sched['ridV']
  /** Phase-2 amendment-record format version — absent on a PRE-Phase-2 snapshot (`amFormatOf` → 'unsupported'). */
  am?: Sched['amV']
  rt?: Sched['retired']
  cr?: Sched['correcting']
}

/** The whole-state undo record — `histSnap()`. */
export type WeekSnapshot = SchedFields & {
  /** = DAYS. */
  d: Day[]
  /** = INPUTS (global, every week's). */
  i: Input[]
  /** Muted warning ids, from the WARNOFF set. */
  wo: string[]
  /** = PLANPUCKS. */
  pp: PlanPuck[]
  /** = DAYRMK. */
  dm: DayRmk
  /** = NOTICES — the bell's notices (state/notices.ts); absent on a snapshot taken before the one-rule build's step 7. */
  nt?: NoticeRec[]
}

/** The per-week stash record — `weekStashSnap()`: no inputs or plan layer (those are global). The removed-request list
    (`un`) it once carried is worked out on read from each request's own 'r' mark ([DB-READINESS] group A — F3-02). */
export type WeekStashSnapshot = SchedFields & {
  /** = DAYS. */
  d: Day[]
  /** Muted warning ids. */
  wo: string[]
}

/* ---------------------------------------------------------------------------
   A week IN STORAGE — its rows, one per thing (state/weekrows.ts; [DB-READINESS] group A, phase 1 — the design's
   ScheduleWeek, ScheduleDay, Amendment, AmendmentRetraction). Stored under `weeks/<dd-mm-yyyy><suffix>`.
   --------------------------------------------------------------------------- */

/** `weeks/<wk>` — the two format stamps, nothing else. */
export type ScheduleWeekRow = { v?: number; am?: number }
/** `weeks/<wk>#<di>` — the day and every field that names it; a map with no key for the day is left out. */
export type ScheduleDayRow = {
  d: Day
  c?: Record<string, number>; p?: Record<string, 1>; ad?: Record<string, 1>
  ok?: 1; sg?: SignSet; sb?: any; cv?: string; dr?: any[]; cd?: string; cr?: string
  /** the muted warnings whose key leads with this day */
  wo?: string[]
}
/** `weeks/<wk>:is:<verId>~<n>` — one issuance, written once: the Original (a DaySnapshot) or an amendment (an AlRecord). */
export type IssuanceRow = AlRecord | DaySnapshot
/** `weeks/<wk>:rx:<verId>~<n>` — the Unpublish of that issuance. */
export type RetractionRow = { at: string; by: string | null; restoreSeq?: number; logged: boolean }

/* ---------------------------------------------------------------------------
   Settings — the sqn142_* keys (docs/data-schema.md). Each key stores null
   while the squadron is on the shipped standard.
   --------------------------------------------------------------------------- */

/** The editable rule thresholds (rules.ts VCONF). schema.test.ts pins this list against VCONF. */
export const VCONF_KEYS = [
  'briefLead', 'dur', 'step', 'dekit', 'minTurn', 'tightTurn', 'crewRest', 'debrief', 'reportLead', 'reportText',
  'longDay', 'epBrief', 'simDebrief', 'amtDebrief', 'openEnd', 'maxRun', 'inputLead',
  'inputCutMode', 'inputCutWd', 'inputCutWeeks', 'sansLead', 'sansCutMode', 'sansCutWd', 'sansCutWeeks',
  'scDayFrom', 'scDayTo', 'simLen', 'fltLen', 'oilFullMin',
] as const
export type VConfKey = (typeof VCONF_KEYS)[number]

/** The event kinds an SC shift may clash with (rules.ts SHIFT_HARD). Pinned by schema.test.ts. */
export const SHIFT_KINDS = ['fly', 'sim', 'duty', 'shift', 'ground', 'prog'] as const
export type ShiftKind = (typeof SHIFT_KINDS)[number]

/** The board's section keys in canonical order (order.ts SECTIONS). Pinned by schema.test.ts. */
export const SECTION_KEYS = ['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'] as const
export type SectionKey = (typeof SECTION_KEYS)[number]

/** Who last changed one setting: when (ms), his name as it was then, his person id under it (D1589) — the change
 *  history's own three fields (`ELogRow`). */
export type RuleWho = { t: number; who: string; pid: string | null }
/** Overrides only — thresholds off the standard, and which kinds hard-clash a shift — engine (`rulesSave`). `by`: who last
 *  changed the brief lead and each value OIL reads, and when (D4293 T7, D4191) — put on by the `settings.rules` command
 *  itself (`rulesStamped`); absent while nobody has, and a key missing from it reads blank. The record is stored while it
 *  holds a name, though `v` and `s` are both empty. */
export type RuleOverrides = {
  v: Partial<Record<Exclude<VConfKey,'reportText'>, number>> & { reportText?: string }
  s: Partial<Record<ShiftKind, boolean>>
  by?: Partial<Record<'briefLead' | 'reportLead' | 'debrief' | 'oilFullMin' | 'fltLen', RuleWho>>
}
/** The stores list, [key, label] pairs; keys are ^[a-z0-9]+$ — engine (stores.ts). */
export type StoresCfg = [string, string][]
/** The cancel-reason list — engine (cxreasons.ts). */
export type CxReasons = string[]
/** The house section order, a permutation of SECTION_KEYS — engine (order.ts). */
export type SecDefault = SectionKey[]
/** The house wave order, a subset of WaveKind in order; [] = unset — engine (reorder.ts). */
export type WaveDefault = WaveKind[]
/** Hidden wave-template ids / built-in keys — engine (wavetpl.ts). */
export type WaveHide = string[]
/** The look-ahead window as STORED (`lookaheadSave`): weeks, to-Sunday. In memory it is `Lookahead`. */
export type LookaheadStored = { w: number; s: boolean }

/** Every settings key and the record it stores (before the "null = standard" rule). */
export type SettingsRecord = {
  daytpl: DayTpl[]
  wavetpl: WaveTpl[]
  wavehide: WaveHide
  wavedefault: WaveDefault
  dutytpl: DutyTpl[]
  cxreasons: CxReasons
  lookahead: LookaheadStored
  secdefault: SecDefault
  stores: StoresCfg
  qualcols: QualCol[]
  rules: RuleOverrides
}
export type SettingsKey = keyof SettingsRecord
/** What the store actually holds under a key: the record, or null for "on the standard". */
export type SettingsValue<K extends SettingsKey> = SettingsRecord[K] | null
