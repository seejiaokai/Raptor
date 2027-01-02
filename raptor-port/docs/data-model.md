# Data model — the designed target

For the squadron's technical team, ahead of the shared-database step.
Target platform: **Dataverse**; the model below is relational and is written
so it can be built on any relational store. Date of this draft: 9 Sep 26.

> **The recommendation this document answers:** "Prior to deployment, the
> problem owner should work with relevant technical stakeholders to define the
> application's data model and database schema. This should include key
> entities such as syllabus structures, training events, students, progression
> records and scheduling data to support live data updates, multi-user access
> and long-term maintainability."

## 1. Purpose and how to read it

Two documents, two questions. `docs/data-schema.md` is the **as-is map**:
every record RAPTOR reads or writes today, taken from working code, including
its "Loose spots" and its "Suggested first cut of tables". This document is
the **to-be model**: the entities, keys and relationships the shared database
should hold, and the route from one to the other. Where they disagree, the
as-is map is the fact and this is the destination.

Four things are **already true on the branch** and are treated as done here:
the person identity is one identity (RAPTOR's `PEOPLE` id), and the Tracker
links its students to it through a bridge module plus a links record; every
Tracker mark and date write stamps who made it (`by`) and when (`at`, an ISO
instant); course, syllabus and student names may not contain a colon; and the
scheduler's shapes are declared in `src/engine/schema.ts`, proved for the
shipped seeds and the boot snapshot by a conformance test — those types are
this model's contract. Fields the app writes only after boot (a typed SC
in-time, a landed ground row's `src`, a puck row's `ids`) are declared from
their writers and are checked by that test's "after edits" block, which
exercises the writers rather than the seeds; the as-is map lists each with
its writer.

Everything else is **what the database step adds**: opaque ids in place of
names and positions, ownership and timestamp columns, a version for
concurrency, one date format, an explicit `Attempt` history behind the
Tracker's mark summary, and referential integrity across the seams the app
keeps in separate stores today.

Nothing here changes what a screen does. The app's own units (a week, a chart
layout) survive as JSON columns at stage 1 and normalise later, on the
schedule in section 6.

**When, and who writes the tables (owner, D473, 1 Oct 26):** the app goes into the database at the END, once its features
are built. This document is the table list: it is kept up to date in the same change as any feature that adds or alters
something the app saves, and at the end it is turned into the format the IT side asks for, for them to enter into Dataverse
(they no longer design the tables). The platform as they described it on 1 Oct 26 — no plug-ins or Custom APIs, Dataverse
functions and Power Automate flows, a reading limit of 2,000 rows PER REQUEST, WITH PAGING (their written reply the same day;
every large read is filtered on the server and asked for page by page) — is in `OUTSTANDING.md` `[IT-QUESTIONS]`; the
table list may be in any format a person can read, names anything that says what the table is for, the prefix theirs to
pick when the tables are made; §9's day lock (rule 8, §12 question 8) was designed with one plug-in and is redesigned for that platform
when the lock is built.

**The IT side's written answers, 8 Nov 26 (`OUTSTANDING.md` `[IT-QUESTIONS]`; at the database step this list is first built
in his own test account — his D1749):** the table list goes to them as a `tables.json` in their kit's format, built with the
same kit; they have ONE production environment for code apps, set the short code (prefix) themselves and build their tables
exactly from the `tables.json` we finally send — our test tables are not carried over; access to the app is one user
security group with basic access, and who may do what is the app's own roles, checked by the app — database-level rights are
theirs (§11 carries what this changes; the day lock is now a simple mark the app holds — his D1751); no outside connectors, only M365 services (Power Automate,
Teams); unique keys and change tracking not confirmed (§9's change log has the fallback); large files in SharePoint with a link
(Attachment); a flow runs by itself, owned by the unit's role-based account; auditing is on, its keeping theirs.

## 2. Design rules every entity follows

| Rule | What it means in the schema |
|---|---|
| Dataverse vocabulary | The model is written in the platform's own terms so a Dataverse builder can create it directly: an entity below is a **table**, a field a **column**, an enumerated value a **choice column**, a `ref X` a **lookup** to table X, and a link between two tables a **many-to-many relationship** — or, where the position in the list matters, a **junction table** listed under its own name. The logical names are the ones this document already uses; the publisher prefix is Open question 1. |
| Stable opaque id | Every table has an `id` primary key: a GUID (Dataverse's own row id). It is never a name, never a position, never a composite of either. Positional slot keys (`d:<day>.<section>.<index>`) and name keys (`course:syllabus:student`) both become derived addresses, not identity. |
| Ownership and time | `createdBy`, `createdAt`, `updatedBy`, `updatedAt` on every table. **On Dataverse these are the platform's own `createdby`, `createdon`, `modifiedby`, `modifiedon`**, written by the platform, never by the client; they reference the platform user, which `User` (section 3) maps to a `Person`. Said once here, not repeated per table. |
| Version | Integer `version` — **Dataverse's own `versionnumber`** — incremented by the store on every write and used for optimistic concurrency: the client sends the version it read as `If-Match` on every update, a mismatch is rejected, and the client re-reads (section 9). **The ack is not trusted**: a write is confirmed by reading the row back (or its returned version) and comparing, not by the transport's success. |
| Change feed columns | `changeSeq` (whole number, monotonic across every table, set by the store on each write) on every table, and `isDeleted` on every table as a **tombstone**: a delete is a write that sets it, so the change feed (section 9) carries removals as ordinary rows. A tombstone is purged only after the retention window (section 11). |
| One date format | ISO 8601 throughout: `yyyy-mm-dd` for a date, `yyyy-mm-ddThh:mm:ssZ` for an instant, UTC. The three conventions in the app today (`'Jul 13'` display strings, a 0–6 day index, minutes-from-midnight) stay inside the app; the storage door converts on the way in and out. Clock times inside a schedule day stay `HH:MM` strings — they are a time-of-day on a known date, not an instant. |
| Soft delete where history matters | `deletedBy`/`deletedAt` beside the tombstone on Person, Enrolment, Attempt, Input, Amendment, Attachment, LeaveBid — the tables the app can un-delete (undo) or must keep for history. `Person` is **never hard-deleted**, even after the retention window. Hard delete after the window is allowed only for rows with no history value (display preferences, draft rows never published). *(25 Dec 26, D4576: a later job lets a master admin delete an old period or old files on purpose; this line then gives way for that period, `Person` never.)* |
| Names are attributes, ids are identity | `Person.callsign`, `Course.name`, `Syllabus.name`, `Enrolment.studentName` are ordinary columns that can be renamed or masked without touching a foreign key. The colon guard shipped on the branch stays until stage 2 has moved the Tracker off name keys; after that it is a display rule only. |
| JSON columns, deliberately | A shape the app always reads and writes as one unit may live in a single JSON column: a day's snapshot (a week's, before the day lock — D355), a chart layout's geometry, an aircraft's stores options, a leave period's day/band definitions. **Normalise when something outside the app must query inside the shape** — a report, a Power BI view, a per-row permission, or two people editing different rows of it at once. That last case is why the schedule is stored a row per day from stage 1 (D355, the day lock) and normalises into rows at stage 2, and `Layout` does not. |

## 3. Entity catalogue

Each entity carries the common columns from section 2 (`id`, `createdBy`,
`createdAt`, `updatedBy`, `updatedAt`, `version`, `changeSeq`, `isDeleted`;
`deletedBy`/`deletedAt` where listed) — they are not repeated in the field
tables. A field marked **(new)** exists in neither the as-is map nor the
field inventory and is proposed here. Each entity names its **owning
module** (section 8): only that module writes it.

### Person

Owner: **Shell**. The one identity in the application. The scheduler
roster, the Leave War's projected roster and the Tracker's student link all
point at this row; no second identity is minted anywhere. **Never
hard-deleted** — `archived` and the tombstone are the only ways out. **— NARROWED 26 Sep 26 BY D287 (owner: "truly
delete him"): a man who leaves flying for good is DELETED — gone from every list; D297 (27 Sep 26): every day he
already flew keeps his puck, days still to come lose him. HOW the database does it — **answered 27 Sep 26, D290 ("hidden mark"): the tombstone below** — the row kept, marked
deleted, invisible everywhere; never erased. **BUILT 27 Sep 26 (`[POST-OUT-OUTCOMES]`): the mark is `deleted` + `deletedFrom`
below; the app's delete is `state/person-delete.ts`, reached from Admin → Users' "Delete account" and a posting out's
"Delete" on its date.**

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | guid | yes | opaque. Today's short lowercase handle is kept as `legacyKey` for the import only |
| `callsign` | string | yes | the display name (`cs`) |
| `seat` | choice `FCP\|RCP\|GND` | yes | front cockpit / rear cockpit / ground. The one seat; the Leave War's `personedits.seat` override is dropped — and since D461 (30 Sep 26) the war has no Edit person at all: seat, band and SXO change only on Quals |
| `category` | choice `OCU,D,C,B,A,IW,IP,IR,FI` or empty | yes | the category ladder (`q`); ground crew hold empty |
| `sxo` | bool | no | SXO-qualified — changed only on Quals (D460, D461, 30 Sep 26: the Leave War's `personedits.sxo` copy goes, not folded in) |
| `initials`, `flight`, `remarks` | string | no | ground-crew extras; `initials`/`flight` are written for aircrew too |
| `isGroundPersonnel` | bool | no | `pers` — no flying quals derive |
| `isSentinel` | bool | no | `special` — `ALL`, `ALL AVAIL`; occupies slots, is not a person |
| `archived` | bool | no | kept out of every roster |
| `archivedOn` / `archivedWho` | date / → Person | no | how and when he came to be archived (D329): the date, and the admin who did it (none for a posting's archive); cleared on Restore |
| `archivedBy` | choice (`po`, `del`, `admin`) | no | who archived him: `po` the Post out's own archive, which the posting takes back; `del` a delete's (below); `admin` Archive on Admin → Users (`[ONE-DOOR]`, D310, D323 — only Restore there takes it back); empty = by hand before `[ONE-DOOR]` (26 Sep 26) |
| `back` | yes/no | no | his own "Welcome back — check your quals and CAT" is waiting (`[ONE-DOOR]`, D305): set by every Restore, cleared by him (`person.backSeen` — his own row) or by an Archive |
| `isDeleted` + `deletedFrom` | bool + date | no | **the delete's hidden mark** (D287, D290 — 27 Sep 26): `isDeleted` is the table's tombstone; `deletedFrom` is the first day he is gone — every day from it has lost him, every day before it keeps his puck (D297). Gone from every list and picker, the Archived one included; his callsign free; never restored (a delete is final) |
| `sansBy` | choice (`po`) | no | the SANS tick a posting out put on (D283), which the posting takes back; empty = ticked by hand (27 Sep 26) |
| `isExternal` | bool | no | (new) a visitor from another unit: enrolled on a course, never on the roster, the schedule or a leave war. Open question 7 of the first draft, decided |
| `isSans` | bool | no | `san` |
| `sansFlown`, `sansCarry`, `sansMissedQtrs` | int | no | `sanQ`, present only when `isSans` |
| `legacyKey` | string | no | the pre-migration `PEOPLE` id, import only |

Relationships: 1–n `QualMark`, `Enrolment`, `Input`, `LeaveBid`,
`LeaveLedger`, `LeaveOpening`, `LeaveBalance` (up to six: one per kind); 0–1 `User`; 0–1 `LeavePersonProfile`; 0–1 `LeaveGrade`; 0–1 `LeaveSeen` (M5a, 28 Oct 26);
referenced by every schedule row that seats a body.
From today: `PEOPLE[id]` — one stored row each since 30 Sep 26 (`raptor:people/<pid>`, with `ord` — the `sortIndex`; `[DB-READINESS]` group A, phase 2; `people/all` until then), plus Leave War's `Person`
projection. Its two per-person override records, `personedits` and
`postouts`, and the `perslabels` entry go to `LeavePersonProfile` (below),
except `seat` and `sxo`, which fold into this row.
App change: Leave War stops re-projecting a roster and laying two override
records on top — it reads identity from this row and its own extras from
its own table. `quals` is **not stored**: it stays derived at boot by
`deriveQuals`, from `QualMark` plus category.

### Qualification

Owner: **Shell**. The catalogue of qualification columns — the LoX column
list. Identity is the GUID `id`; `key` is an attribute, so a column can be
re-keyed without touching a mark.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `key` | string | yes | `k`, the column key. Unique, but not the identity |
| `heading` | string | yes | `h`, the column heading |
| `lav`, `apt`, `scq`, `aar`, `fcpOnly` | bool | no | the column's behaviour flags |
| `sortIndex` | int | yes | display order |

Relationships: 1–n `QualMark`.
From today: the `qualcols` setting (`QualCol[]`); Leave War's `QualDef` is
the same list projected.
**Only an admin ticks it (D1510, 29 Oct 26):** a member's own Management cell on Quals reads only, as his callsign does (D218) — built 29 Oct 26 (`state/perms.ts mayTickManagement`, refused at the Quals screen, `state/quals-write.ts` and the commit gate's own-row check, `ownershipViolation`). **The Scheduler column is the admin's too (D1651, 5 Nov 26):** a member's own Scheduler cell reads only and his command that changes it is refused, as here — the tick decides who may sign the schedule, and a scheduler is always an admin (D785); built 5 Nov 26 (`state/perms.ts mayTickScheduler`, the same three places; the column's key `sched`, `engine/qualcols.ts SCHED_KEY`). **One built-in row (D1502, 29 Oct 26):** every squadron's table holds the Management column, `key` `mgmt`, beside SXO,
seeded with the table and never deleted — the Leave War recognises its Management group by this row (its key), not its
heading, so a rename leaves the war's group in place. Its marks are ordinary `QualMark` rows.
App change: the column list becomes a table rather than a settings blob, so a
mark can carry a real foreign key.

### QualMark

Owner: **Shell**. One granted qualification for one person — the ticks
under a LoX column.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `personId` | ref Person | yes | |
| `qualificationId` | ref Qualification | yes | a lookup to the row, not to its `key` |
| `value` | choice `held\|instructor` | yes | `true` or `'I'` today (`daar`/`naar` may be instructor) |
| `grantedBy`, `grantedAt` | ref User / datetime | no | who ticked it (currently unrecorded) |

Relationships: n–1 `Person`, n–1 `Qualification`. Unique on
(`personId`, `qualificationId`).
From today: the boolean fields on the PEOPLE record (`tf`, `sched`, `scDay`,
`scNight`, `daar`, `naar`, `sxo`, `san`) — granted marks, never derived ones.
App change: granted marks move off the person row into their own rows.
`deriveQuals`' ladder invariants (night signed off after day; an instructor
night mark outrunning its day one is demoted) run unchanged on the derived side.

### Course

Owner: **Tracker**. A training course, e.g. an OCU intake.
**One unit's** (multi-squadron batch 1, step 4, 18 Nov 26 — D2167): every Tracker table — courses, the chart catalogue
(`Syllabus`), each chart's events, layout and ball details, enrolments, attempts, plans and the flex settings — is a
unit's world, each row stored under its unit (`raptor:tracker/u149@v3:…`, `storage/adapters.ts trackerTarget(wb, unit)`),
so for the IT side each needs a `unit` (ref Unit) column; no chart is shared across squadrons (a detachment uses its
parent's, batch 2).

| Field | Type | Req | Meaning |
|---|---|---|---|
| `name` | string | yes | today the free-text name, used as a storage key |
| `sortIndex` | int | yes | the `courses` array order |
| `archived` | bool | no | (new) — retires an old intake without deleting its history |

Relationships: 1–n `Enrolment`, 1–n `CoursePlan`.
From today: `students.courses[]` and the per-course key prefix in
`raptor:tracker/v3:<course>:…`. **Stored one row per course since 30 Sep 26** (`[DB-READINESS]` group A phase 5b —
D462): `raptor:tracker/v3:master:course:<id>` = `{ id, name, ord, deleted? }` — `ord` is `sortIndex` (decimal; the
order is `(sortIndex, id)`), and a course deleted in the app (D128 — its records kept, ↺ Restore brings it back) is the
same row with `deleted: true` (the `archived` column).
App change: renaming a course becomes one column write instead of moving
eight storage keys. (Done: a rename writes that one row.)

### Syllabus

Owner: **Tracker**. One chart — an ordered set of training events with a
drawn layout.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `name` | string | yes | the chart name (today the object key) |
| `sortIndex` | int | yes | `charts.order` position |
| `isBuiltIn` | bool | yes | shipped chart vs one drawn in the app |
| `aliasOfId` | ref Syllabus | no | `SYL_ALIAS` — a renamed built-in |
| `hidden` | bool | no | `SYL_HIDDEN` |
| `tombstoned` | bool | no | `SYL_TOMB` — a built-in removed by the squadron |

Relationships: 1–n `TrainingEvent`, 1–1 `Layout`, 1–n `Enrolment`.
From today: `charts.syllabi[name]`, `charts.order`, and the alias/hidden/tomb
registers. **Stored one row per chart since 30 Sep 26** (`[DB-READINESS]` group A phase 5b — D462):
`raptor:tracker/v3:master:chart:<id>` = `{ id, name?, base?, userNamed?, ord?, hidden?, tomb?, def? }` — the chart's
catalogue entry (`name`; `base` = the shipped chart a built-in draws from, so `isBuiltIn`; `userNamed` = renamed by the
squadron), its place (`ord` = `sortIndex`), `hidden`, `tomb` (`tombstoned` — a built-in deleted by the squadron, which
has no name then), and **its events as JSON at stage 1** (`def` — only for a chart drawn or edited in the app; an
untouched built-in reads its shipped events). `aliasOfId` is retired (a rename keeps the id).
App change: a syllabus can be referenced by id from an enrolment, so a rename
no longer has to rewrite marks and rosters.

**One chart, shared — and marks belong to the student (owner, D474, 1 Oct 26):** a syllabus is ONE row every course on it
reads; an edit to it reaches every course and every student on it, and is a change to rows (this one, its `Layout`, a
ball's typed details) — never a new table and never a copy per course. Marks hang on the `Enrolment` and the event's fixed
code, so moving, redrawing or re-wording a ball leaves them where they are; a new ball shows ungraded for everyone on the
chart; deleting a ball removes its marks for everyone on it (D124). A variant for one course is a Duplicate.

### TrainingEvent

Owner: **Tracker**. One event on a chart: what it is, where it sits, and
what must precede it.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `syllabusId` | ref Syllabus | yes | |
| `code` | string | yes | the event's code — today the event `id` within the chart |
| `type` | string | yes | event type (`type`) |
| `phase` | string | yes | chart phase (`phase`) |
| `sequence` | int | yes | `seq` — order within the phase |
| `name` | string | no | from `eventInfo[syllabusId][eventId].name` over the chart's shipped wording |
| `format` | string | no | from `eventInfo[syllabusId][eventId].fmt` over the shipped wording |
| `hours` | decimal | no | from `eventInfo[syllabusId][eventId].hrs` over the shipped wording, **stored as a number** |

Relationships: n–1 `Syllabus`; self-relation through `EventPrerequisite`
(`eventId`, `prerequisiteEventId`, both ref TrainingEvent, unique together) —
the `prereqs` string array today; 1–n `Attempt`.
From today: `charts.syllabi[name][i]` = `{ id, type, seq, prereqs, phase, _b }`
plus `charts.eventInfoBySyl`. `_b` is drawing state and moves to `Layout`.
**Details are per chart since 23 Sep 26 (D126)** — a detail typed on one chart
never shows on another chart with the same code, which is exactly the row this
table already is (one TrainingEvent per syllabus + code).
App change: the event's details stop living in a second container keyed by
chart and event id; `hrs` stops being free text. **At stage 1 (30 Sep 26, `[DB-READINESS]` group A phase 5b — D462,
D464):** a chart's events ride its `Syllabus` row as JSON; what the squadron TYPED on a ball is its own row,
`raptor:tracker/v3:master:info:<sylId>:<ball code, URI-encoded>` = the typed fields `{ name?, fmt?, hrs?, crew?, pre? }`
over the chart's shipped wording — one row per chart and ball, so two people typing on two balls of one chart both
keep their work.

### Enrolment

Owner: **Tracker**. A person on a course, on a syllabus. **This replaces
the Tracker's roster string list and the links record shipped on this
branch.**

| Field | Type | Req | Meaning |
|---|---|---|---|
| `courseId` | ref Course | yes | |
| `syllabusId` | ref Syllabus | yes | |
| `personId` | ref Person | yes at target | who the student is: this id alone (D4900, 31 Dec 26 — picked from the roster, never typed). Nullable during migration only: the demo's own students have none and import with null. A visitor from another unit is a `Person` with `isExternal`, not a null link (decided; see Person) |
| `studentName` | string | yes | the callsign he came with, never who he is nor what he is called: his callsign is read from `Person` (D4900) |
| `sortIndex` | int | yes | roster order |
| `lastSyllDate`, `lastCurrDate` | date | no | `dates[student].lastSyll` / `lastCurr` |
| `downDays` | int | no | **GONE 18 Oct 26 (D1002, D1005) — not needed:** the down days are worked out from the man's medical `Input` rows (HL, OML, ATT C, ATT B) since his course start (`CoursePlan.courseStartDate`), never typed or stored. *As it was:* `dates[student].downDays` |
| `upchitDate` | date | no | **GONE 18 Oct 26 (D1002) — not needed:** the Info panel's Upchit box went; an upchit is an `Input`. *As it was:* `dates[student].upchit` |
| `lastEditedBy`, `lastEditedAt` | ref User / datetime | no | the `by`/`at` stamps already written on this branch |
| `isDeleted` | bool | yes | soft delete — removing a student must not lose their attempts |
| `finishedAtDelete` | bool | no | today `goneKept`: the person was deleted and all his events on this chart's course were done, so he stays on it (D981; never on a chart with no events yet, D4591, unless he has a done or N.A. mark stored there, D132); an import passes him by |

Relationships: n–1 `Person`, `Course`, `Syllabus`; 1–n `Attempt`; 0–1
`CoursePlan`. Unique on (`courseId`, `syllabusId`, `personId`).
From today: the roster key `v3:<course>:<syl>:roster` — an array of
`{ id, name, pid? }` since 10 Sep 26 — the `dates` container keyed by that
id, and `pid` (the person). The row's id IS the entry's `id` (the
migration key); `studentName` is `name`; `personId` is `pid` (null for the
demo's own students). The 9 Sep 26 `v3:links` record is already folded
into `pid` by the app's own migration and is gone from every converted
browser. App change: none — the re-key is done. **Stored one row per enrolment since 30 Sep 26** (`[DB-READINESS]`
group A phase 5b — D462): `raptor:tracker/v3:<course>:<syl>:enr:<id>` = `{ id, name, pid?, ord, goneKept? }` (`ord` =
`sortIndex`) — two people adding students to one course and chart at once both keep theirs.

### Attempt

Owner: **Tracker**. **The progression record.** One try at one event by one
enrolled person. This is the history the Tracker's current `{ g, f, fd, d }`
summary is derived from — today only the summary is stored.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `enrolmentId` | ref Enrolment | yes | |
| `eventId` | ref TrainingEvent | yes | |
| `attemptDate` | date | no | today the `d` (done) or one entry of `fd` (failed). **Nullable**: a counted failure with no date (`fd` holds `null`) imports as an attempt with no date |
| `dateUnknown` | bool | yes | `true` when `attemptDate` is null because the date was never recorded — distinguishes "unknown" from "not yet filled in" |
| `outcome` | choice `pass\|fail\|marginal\|na\|incomplete` | yes | the one outcome column. Today's data yields only `pass` (the `d` date) and `fail` (an `fd` entry); the other three are held for grading the Tracker does not do yet |
| `grade` | int | no | the grade `g` (0 = none); carried on the passing attempt |
| `attemptNo` | int | yes | (new) 1-based order within (`enrolmentId`, `eventId`) |
| `recordedBy`, `recordedAt` | ref User / datetime | yes | the `by`/`at` stamps already written on this branch |
| `isDeleted` | bool | yes | a corrected attempt is retired, not erased |

Relationships: n–1 `Enrolment`, n–1 `TrainingEvent`.
From today: `marks[student][eventId]` = `{ g, f, fd: [iso…], d: iso }`, one
record per event holding a count and a list of dates.
App change: the one genuinely new shape. It makes "how many attempts, on what
dates, recorded by whom" answerable — what a progression report needs. See
the Open questions on whether it is required from day one.

**One write path.** The Tracker keeps writing the summary it knows; the
store owns the translation. `applySummary(enrolmentId, eventId, summary)` —
`summary` being today's `{ g, f, fd, d }` — is the **only** way `Attempt`
rows are created, retired or restored, and undo/redo goes through it too (an
undo re-applies the earlier summary; it never edits an `Attempt` row by
hand). The function diffs the summary against the live rows: a new `d`
becomes a `pass` attempt carrying `g`; a new `fd` entry a `fail` attempt
(null date + `dateUnknown` when the entry is `null`); a removed entry
retires its row with `isDeleted`; a re-added one restores it. Two callers
writing attempts two ways is exactly the drift seam the robustness doctrine
forbids.

### ProgressionSummary (a view, not a table)

The Tracker's mark record, derived. Read-only; the app writes `Attempt`
through `applySummary`.

| Column | Derivation |
|---|---|
| `enrolmentId`, `eventId` | group key |
| `grade` (`g`) | `grade` of the latest live attempt with `outcome = pass`, else 0 |
| `failures` (`f`) | count of live attempts with `outcome = fail` |
| `doneDate` (`d`) | `attemptDate` of the latest live `pass` attempt |
| `failDates` (`fd`) | `attemptDate` of the live `fail` attempts in `attemptNo` order, `null` where `dateUnknown` |
| `by`, `at` | `recordedBy`/`recordedAt` of the latest live attempt |

"Live" = not `isDeleted`. `marginal`, `na` and `incomplete` do not reach the
summary — the Tracker has no cell for them yet — so an `applySummary`
round trip leaves them untouched.
From today: `marks[student][eventId]` — the app's mark record **is this
view**. Keeping the shape identical lets the Tracker's screens, undo/redo
snapshots and the export file stay as they are while the history underneath
becomes real.

### CoursePlan

Owner: **Tracker**. Pace, lull periods and target dates for an enrolment.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `courseId` | ref Course | yes | |
| `enrolmentId` | ref Enrolment | no | null = the course-wide plan (`plan`) |
| `pace` | JSON | no | the per-student `pace` record |
| `courseStartDate` | date | no | the student's course start (D1003, D1018 — 18 Oct 26; today `pace.courseStart`, an ISO date): the day his down days are counted from — set when he is added (today by default), changed in the Info panel; null on the course-wide row. The down days themselves are read from his medical `Input` rows from this day to today, a half day ½ — a view, not a column |
| `lulls` | JSON | no | the per-student `lulls` record |
| `targets` | JSON | no | target dates carried in `plan` |
| `currentSyllabusId` | ref Syllabus | no | `plan.sylName` |

Relationships: n–1 `Course`, 0–1 `Enrolment`.
From today: `students.byCourse[course].plan`, plus the per-course `pace` and
`lulls` keys.
App change: pace and lulls stop being cleared by hand when a student leaves
their last syllabus — the relationship does it.

### ScheduleWeek

Owner: **Scheduler**. One week of the flying programme. **Stage 1 (29 Sep 26, for the day lock — D355, section 9): a
small week row, plus one `ScheduleDay` row per day holding that day as a JSON snapshot. Stage 2: the parent of the row
tables below.** A day, not the week, is what a scheduler takes and what the store saves, so two schedulers on two days
of one week never write the same row.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `unit` | ref Unit | yes | (new, multi-squadron step 2, 18 Nov 26 — D2184 R35) whose schedule this week is; today the `u…@` before the week's id |
| `weekStart` | date | yes | the Monday, ISO. Unique with `unit` — two squadrons each have their own week of the same dates |
| `formatStamps` | JSON | yes | the week-wide format versions the persisted record carries today (`v` — `SCHED.ridV`, `am` — `SCHED.amV`): written when the week is created and by a format upgrade, **never by an edit to a day** |
| `ownedBy` | ref User | yes | (new) who created the week — needed before incoming sync (section 7) |

**The rule that makes the split work (revised 29 Sep 26 after the red team — Astra 3, 4; Fable 1–3, 5, 7, 12):**
nothing a scheduler does while holding a day writes the week row, and **nothing but the day's holder ever writes the
day's row**. Every field of today's persisted week record (`weekStashSnap()`, `state/store.ts`) is placed as follows:

- **Into that day's row:** the day itself (`d[di]`); every `SCHED` map keyed by day index (`ok`, `sg`, `sb`, `cv`,
  `dr`, `cd`, `cr`); every map keyed by slot key, split by the day the key names (`c`, `p`, `ad` — `keyDay()`);
  the muted warnings (`wo` — `warnMuteKey` leads with the day) — **confirmed by D469 (owner, 1 Oct 26): a hidden warning is
  kept with its day, for everyone, until someone unhides it** (so `wo` is part of the day's row, and a hide is the day
  holder's write like any other). *Built 1 Oct 26 (`[WARN-HIDE-KEPT]`): a column of text keys on the day row, each
  `<day index>|<rule>|<person ids>|<words with callsigns folded to ids>`; and each issued version (the `Amendment` row's
  stored warnings, `w`) keeps the keys it went out with (`w.wo`) and its marks as shown (`w.shown`) — D471: a hide on a
  published day waits for the next amendment.* The working sign-offs travel here (Sign-offs, above).
  *(Corrected 30 Sep 26, `[DB-READINESS]` group A phase 1 — plan §2.5, §4: `o` and `rt` are NOT in the day row. The
  Original is issuance 0 of its version and each amendment its own issuance — one `Amendment` row each; a withdrawn
  one keeps its row and gains an `AmendmentRetraction` row beside it. `rt` is keyed by version (`<verId>~<n>`), not by
  day.)*
- **Not stored at all — worked out on read:** the removed-input list (`un` — a cache of `Input.acc` and not-landed,
  Fable 7), the input landings' pending marks (`inp:` — nothing writes one since 30 Sep 26, `[DB-READINESS]` group A phase 6 (b):
  the filing axis counts a filing), and every other effect of a record the holder does not own
  (the day lock, rule 9).
- **Into its own tables, outside any day:** the planning calendar (`PLANPUCKS`, `DAYRMK` — Fable 1): planning pucks and
  day remarks go on ANY date from the Inputs month view, weeks ahead, with no day held — `PlanningPuck` and `DayRemark`
  below. The issued versions and their signatures: `Amendment`, `IssuedSignoff` (above) — the Original (`o`) and every
  amendment (`a`), each one issuance row written once; every Unpublish (`rt`) one `AmendmentRetraction` row.
- **Kept on the week row:** the two format stamps (`v`, `am`). **Dropped:** `SCHED.al` (no reader).

**Built 30 Sep 26 (`[DB-READINESS]` group A, phase 1 — `state/weekrows.ts`).** The stored ids hang off the week's id
(`dd-mm-yyyy`): `weeks/<wk>` the week row, `weeks/<wk>#<di>` a day row, `weeks/<wk>:is:<verId>~<n>` an issuance (n = how
many times that version had been withdrawn before it went out — today's `SCHED.retired` keys less one; `reissue` in
`Amendment`), `weeks/<wk>:rx:<verId>~<n>` its retraction. A version id carries a `#`, so an id is read issuance-first.

**At the build, a test proves the split:** a week record split into its rows and joined back is byte-identical; a key
or field that names no single day fails it; a change on one day produces exactly one day write. *(Built 30 Sep 26:
`state/weekrows.test.ts` — split then join gives the week back, join then split the same bytes;
`state/weekrows-store.test.ts` — one edit writes one day row, a move two.)*

**The same grain above the store (Fable 3).** The command layer's records (`state/sched-commit.ts` `decompose`) split
the same way: `sched.book/<wk>` becomes one book record per day (`sched.book/<wk>#<di>`, the day's slice of `c`, `p`,
`ad`, `ok`, `sg`, `sb`, `cv`, `dr`, `cd`, `cr`) and `sched.mutes/<wk>` one per day; `v` and `am` alone stay week-wide.
So an Undo step names days, and another person's change on another day never blocks it (D148; section 9, rule 11).
*(Built 30 Sep 26, `[DB-READINESS]` group A phase 1: also `sched.week/<wk>` (the stamps) and, replacing `sched.orig`,
`sched.als` and `sched.retired`, `sched.issuance/<wk>:<verId>~<n>` — every issued version, written once — and
`sched.retraction/<wk>:<verId>~<n>` — every Unpublish beside it. Proven red first: another person's Tuesday change had
blocked his Undo of Monday through the one week-wide book record; `state/sched-dayrecords.test.ts`.)*

**What the adapter writes (Astra 3, Fable 2).** The adapter does not infer intent from whole records: it takes the
command layer's write set — which day records a command changed — and sends **one all-or-nothing changeset per
command**, holding every changed day row with the version read, **and never a day the session does not hold** (a local
difference on an unheld day is a bug, logged, not sent). The week row goes only when its stamps changed, so a publish
never sends it (Fable 12); a format upgrade that rewrites every day runs only as an admin holding all seven days, or as
a server job.

Relationships: 1–n `ScheduleDay`.
From today: **stored as these rows since 30 Sep 26** (`[DB-READINESS]` group A, phase 1): each command's changes to a
week are written as exactly the rows they touched, inside its one saved group (`state/persist.ts`, through the stream
consumer `state/rowmap.ts`); a week's first save writes its week row and ONLY the days it changed — a day no one has
saved has no row and reads as the week untouched (a blank day on a shared store; the group-wide walk's finding H3, 30 Sep 26: a first save of all
seven days from the saver's copy wiped another person's day of the same new week, and would save days the saver does not
hold, D450) — and a week load's landing is saved only onto days already saved; a pristine seed week is never written; a row is removed only by an explicit delete (an Undo of a publish or of an Unpublish). **The
reconcile that deleted every stored week the browser did not hold is GONE** (it was correct for one browser and
destructive once shared). A week switch writes nothing of the week left, and NOTHING of the week arriving: its landing
pass (worked out by the load itself since 1 Oct 26 — no command at all, phase 6 (c); one `sched.load` command before) is worked out again at every load, and so is the boot's (the group-A final read, Fable F2 and F1, 30 Sep 26: saving it wrote this browser's copy of rows another person may have changed, and made a member's browser the writer of days a member may not write — the plan's phase 6(c) direction, a landing worked out on read); a day the landing
touched is saved, landing and all, with the first command that changes it. A week that will not read, or was published
by an older build, loads read-only and its rows are never rewritten.

*The stage-1 whole-week snapshot this entry described before 29 Sep 26 is in `docs/archive/data-model-2026-09-29.md` (replaced for the day lock, D355).*

### ScheduleDay at stage 1 — the day, and its lock

**8 Nov 26 — his D1751 replaces D450:** the lock is a simple mark on the day — who is editing it — set when he starts and cleared once his work is saved; the app holds it and the database refuses nobody. The two layers below (row ownership, the server check) are not built; they stay as the record of the earlier design. Taking a day, its idle release and a take-over (D355, D356, D454) are writes to the mark.

**Revised 29 Sep 26 (D450 — the lock is firm; round 1 Fable 16, Astra 2; round 2 Fable 1, Astra 1):** the lock is
columns of the day row, made firm by two layers together:

1. **Row ownership.** `ScheduleDay` is a user/team-owned table. The holder OWNS the row; a free day is owned by the
   **free team**, of which every scheduler is a member. Schedulers have Read at Organization depth and **Write and
   Assign at User depth only**, so nobody can save a day he does not own, and a free day is taken by an ordinary update
   of its owner sent with the version read. **The free team is an OWNER team** (not an access team), given a security
   role with Read on `ScheduleDay` at Organization depth and nothing else — the platform refuses to give a row to an
   owner who cannot read it (round 3, Fable 1).
2. **One small server-side check** — the only custom code the lock needs, in two parts (round 3, Astra 1): a
   **synchronous plug-in registered on every `ScheduleDay` update and change of owner** (and, at stage 2, on every create,
   update and delete of a child row), which no app role may bypass, so even a direct write from the holder's own stale
   tab meets it; and **Custom APIs running as SYSTEM** for the actions a caller cannot do himself — a take-over, the
   take of an idle day, answering or forcing a take-over request. Every change of holder goes through it — a take-over, the take of a day idle 30 minutes, a
   take-over request that ran out (section 9, rule 7) — because Dataverse gives no way to hand a row from one person to
   another without a permission that would also let him save it. And on **every** save to a day it checks the caller's
   `leaseId` and `sessionId` still match (ownership alone cannot tell two tabs of one person apart, nor notice that 30
   minutes have passed) and stamps `touchedAt` with the server's clock. Its rules, in one place, are section 9's. At stage 2 it guards every child row's write by
   its parent day the same way. **It runs as the SYSTEM account** (the plug-in step's user context set to SYSTEM, or the
   Custom API acting as it), so it can change an owner the caller cannot, and reads the caller from its execution
   context for its own rules — admin, lease, session (round 3, Fable 2).

**Platform settings the technical team fixes at build (they cannot be changed afterwards without rework):**
`ShareToPreviousOwnerOnAssign` = false (else a take-over leaves the old holder able to write); every relationship from
`ScheduleDay` — to `Amendment` and on to `IssuedSignoff` — is **Referential, Assign = Cascade None** (else every take
would hand the day's issued versions to the new holder too). A new admin made on Admin → Users joins the free team — the
technical team says how (Open question 8).

| Field | Type | Req | Meaning |
|---|---|---|---|
| `weekId` | ref ScheduleWeek | yes | |
| `dayIndex` | int | yes | 0–6. Unique on (`weekId`, `dayIndex`) |
| `date` | date | yes | ISO |
| `snapshot` | JSON | no | the day and every field of the week record that belongs to it (above), with the scheduler's decisions on the inputs that land on it (section 9, rule 9 — at stage 2 those decisions move to `ScheduleInputPlacement`, below, never lost with the snapshot). **No row = the day untouched** — a day no one has saved is not stored; it reads as the week before any save (a blank day on a shared store — the group-wide walk's finding H3, 30 Sep 26) |
| `ownerid` | ref User / team | yes | the platform's owner: the holder, or the "free" team |
| `leaseId` | guid | no | a new id at every take, so a stale session of the same person is refused (Astra 2) |
| `sessionId` | string | no | the browser tab that took it (a random id kept per tab), so only that tab's closing releases it (Fable 9) |
| `takenAt` | datetime | no | when the holder took it — the take-over dialog says it |
| `takenOverFrom` | ref User | no | set by a take-over, cleared at the next take — drives the old holder's message |
| `touchedAt` | datetime | no | the holder's last change, stamped with the SERVER's clock by the server check on every save and on Keep editing — what "idle 30 minutes" is measured from |

**Idle is measured from `touchedAt`**, stamped by the server check — never from `modifiedon`, which a take, a
take-over or (at stage 2) a child row's write would not move truly (round 2: Astra, over Fable 14's first decline).

**Created together (Fable 5):** a week's `ScheduleWeek` row and its seven `ScheduleDay` rows (snapshot null, owned by
the free team) are created in one batch by the first take or the first save of that week; `weekStart` and (`weekId`,
`dayIndex`) are unique, so a second creator's batch fails and it re-reads and takes as normal. Admin → Data's clear of a
week tombstones the week and its days together, as an admin holding all seven.

**Size:** a Dataverse multi-line text column holds about a million characters; a day of the demo week is far below it —
to be measured on the squadron's busiest real day before the tables settle. At stage 2 the same row gains the columns
of the ScheduleRow family below and its snapshot empties.

**`ScheduleInputPlacement` (stage 2 — round 2, Astra 3):** one row per (`scheduleDayId`, `inputId`), unique — `state`
(`landed` | `takenOff`), `rowId` (the row it landed as), `sortIndex`, `overrides` JSON (the scheduler's times, remarks),
`sourceInputVersion`. *(Note 12 Oct 26 — the one-rule build, owner D755, D760, after D739 and D740: a row that came from an input is a whole COPY of the `Input` — its name, times and remark, its people and the scheduler's CX, red box and "information only" are all fields of the `Input` — so for such a row `overrides` has nothing left to hold, and "taken off" is the `Input`'s own `acc`. What this table still has to say is the row's identity and its place in the day's list.)* The scheduler's, lock-protected like the day. Without it an input a scheduler took off would land
again once the stage-1 snapshot empties.

### PlanningPuck, DayRemark — the planning calendar (new 29 Sep 26, Fable 1)

Owner: **Scheduler**. The Inputs page's planning layer — `PLANPUCKS`, `DAYRMK`: one stored row per note or pucks row (`plan/pp:<id>`, with `ord`) and per day title (`plan/dm:<iso>`) since 30 Sep 26 (`[DB-READINESS]` group A, phase 2; one global record `plan/all` until then).
**No lock** (section 9, rule 10): one record each, reject-and-reload.

- **`PlanningPuck`** — a NOTE on a calendar day (one kind since 9 Oct 26, owner D684, D695: a note carries its own
  pucks): `date` (ISO), `text` — its words, empty where it holds people alone, `personIds` — its people, the list as
  the app keeps it, **gaps kept** (a removed or deleted man leaves a gap, never a splice — `state/plan.ts`,
  `state/person-delete.ts`), `sortIndex`. A row has words, people, or both; one with neither is deleted, not kept.
- **`DayRemark`:** `date` (unique), `text`.

### ScheduleRow family

Owner: **Scheduler**. The stage-2 normalisation of a week. Every row gets a
**stable id** and a `sortIndex`; the positional slot key becomes an address
derived from the ids, so inserting a row no longer renumbers the ones after
it. **The id half is done (10 Sep 26):** every row already carries `rid`
(`engine/rowids.ts`), minted before the first baseline, kept by moves, undo
and restores, re-minted on a copy — that is the migration key for every row
table below. Still to do: the address derived from the ids (`keys.ts`, the
amendment book, the edit log) and the `Attempt` history. Every row also carries `pendingSince` (datetime, set by an edit, cleared
at issue — today `SCHED.pending[key]`) and `changedFrom` (ref Amendment,
nullable — the AL this row was last issued under, today `SCHED.changes[key]
= n`, cleared when the row is edited again), so "what is pending" and "what
did AL 3 change" are queries, not a book beside the week.

| Entity | Parent | Key fields |
|---|---|---|
| `ScheduleDay` | ScheduleWeek | `dayIndex` 0–6, `date`, `dayOfWeek`, `flyingTally` (`wc`), `notes` string[], `programmeNotes`, `dutyNotes`, `simNotes`, `groundNotes`, `publicNotes` string[] (`npub` — which of the four section notes show on the view-only schedule, absent = none; D1588: saved with the note and shared, part of the issued day, so on a published day a change waits for the next amendment — D1592), `sectionOrder` string[] (absent = canonical), `approved` (`dayOK`), `shownAmendmentId` (ref Amendment, null = the original — `cur`), `original` JSON (`orig`, the day as first published) |
| `DayDraft` | ScheduleDay | `blob` JSON (one alternate draft of the day — `SCHED.drafts[di][i]`, its `parked` mark in it: 28 Dec 26, D4780; its `away` too: 29 Dec 26, D175), `isLive` (`curDraft`), `sortIndex` |
| `Wave` | ScheduleDay | `label`, `night`, `inTimes` string[], `traffic` string[], `standalone`, `kind` (`sc\|avalon\|bb`), `noConflictCheck` (`noconf`), `wasNight` (true or absent: a night wave turned into a standby kind, by a typed title or the board's title list, until it flies again — D4459; never part of what a published day is compared on), `sortIndex` |
| `Formation` | Wave | `callsign` (`cs`), `mission` (`msn`), `shift`, `takeOff` (`to`), `land` (`ld`), `inTime` (`br`), `rally` (`rl` — the formation's own rally time, optional; D1026, 19 Oct 26), `area`, `areaTime` (`atime`), `cancelled` (`cx`), `cancelReason` (`cxr`), `sortIndex` |
| `Sortie` (seat pair) | Formation | `frontSeatPersonId` (`p`), `rearSeatPersonId` (`w`), `area`, `remarks` (`rmks`), `stores` JSON (`opts`), `spare`, `role` (`MAIN\|SPARE`), `fliesByHand` (`fly`, a standby row ticked "Flies" by hand — [STANDBY-FLIES], D1061; a shift with its B or R typed flies without it, never stored), `cancelled`, `cancelReason`, `flag`, `sortIndex`. No spare-aircraft column: the engine's `spareAcs` is rebuilt from `spare` rows on every validate, never stored |
| `DutyBlock` | ScheduleDay | `label`, `forWave` (`sa`), `noConflictCheck`, `sortIndex` |
| `DutyRow` | DutyBlock | `role`, `personId` (`id`), `start` (`str`), `end`, `cancelled`, `cancelReason`, `flag`, `sortIndex`; overflow crew (`more`) in `RowPerson` |
| `SimRow` | ScheduleDay | `kind` (`amt\|oft`), `label`, `start`, `end`, `remarks`, `frontSeatPersonId`, `rearSeatPersonId`, `whoText` (free text such as `EXT SQN`), `cancelled`, `cancelReason`, `flag`, `sortIndex`; the `pax` list, a `who` that is an id, and overflow crew in `RowPerson` |
| `ProgrammeRow` | ScheduleDay | `section` (`allhands\|ground`), `item` (`prog`), `start`, `end`, `whoText` (free text), `cancelled`, `cancelReason`, `infoOnly` (`info`), `flag`, `sourceInputId` (ref Input), `arrivalNumber` (`arr`, on an input's row alone: the number of the arrival that put it there, `Input.arrival`'s; D4882), `sortIndex` (the order shown, on the Ground Programme too since 1 Jan 27: nothing else says where a line stands, `gman` is gone — D4882); a `who` that is an id or a list, and overflow crew in `RowPerson` |
| `RowPerson` | DutyRow / SimRow / ProgrammeRow | the junction table for every list of people a row carries: `rowId` (a lookup to exactly one of the three row tables), `personId` (ref Person), `slot` choice `who\|pax\|more` (which list: the named crew, a sim's pax box, or the overflow `more[]`), `position` int (order within the list). Unique on (`rowId`, `slot`, `position`) |

**A `ProgrammeRow` with `sourceInputId` — since the one-rule build (12 Oct 26; owner D755, D760):** its `who` / `more` people in `RowPerson`, and its `cancelled`, `cancelReason`, `infoOnly` and `flag`, are a COPY of the `Input`'s — `InputPerson` and the input's own marks (§Input) — worked out from the `Input` whenever the day is read, never the row's own: a hand that puts a person on such a row or marks it changes the `Input`. One row an input: there is no row a person and no group mark.

Relationships: as the parent column shows; every `*PersonId` is a
`Person` lookup. No row stores an array of person ids — a list is
`RowPerson` rows, and free text that is not a person is `whoText`.
`sourceInputId` is a real lookup: today's `src` is not an input id but the
input's content key (`inpKey`: `person|date|type|start|yr`, `engine/slots.ts`),
which the migration resolves to the one `Input` row it names — an
ambiguous key (two inputs with identical content) is reported, not guessed.
From today: the nested `DAYS[0..6]` structure — `waves[].formations[].aircraft[]`,
`sims.{amt,oft}[]`, `dutywaves[].rows[]`, `allhands[]`, `ground[]`, plus the
publish book's per-key maps.
App change: `keys.ts`' key remapping becomes an id lookup — the as-is map's
third loose spot, and stage-2 work.

### Input

Owner: **Scheduler**. One filed absence or activity — leave, medical, an
appointment, duty, SANS availability.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `people` → child table **`InputPerson`** | one row a person | yes (at least one) | **WHO IS IN IT — since the one-rule build (12 Oct 26, `[ALL-AVAIL-AS-MEMBER]`; owner D756, D759: "an input is stored as ONE record with the list of its people").** The app stores it as an array on the record (`Input.people`, `docs/data-schema.md`); as tables it is a child list of `Input`, like `RowPerson` — proposed columns: `inputId` (ref Input), `personId` (ref Person — a person, or one of the two placeholder `Person` rows, ALL AVAIL / ALL), `position` int (the order they joined), `putBy` / `putAt` (who put THIS person in, and when), `lateDate` (his own late date, only where later than the input's), `holding` int (`h` — the input's `handCount` when he was put in). **Server rules, whoever writes:** at least one row; no person twice; at most ONE placeholder row, and only where `typeCode` is one of Training, Meeting, Appointment, Duty, Event, Other *[SEVEN since 12 Oct 26 — D778: Personal is one of them; D712 stands for "Attach"]*, the input covers ONE date and it is not filed under Unavailable (D753, D711, D712, D713); a medical kind, an upchit and a Personal input hold exactly one person (D755 (4)) *[WITHDRAWN 12 Oct 26 — D776: a Personal input may hold several people, as every other kind; only a medical kind and an upchit are one person's]* — the app holds these at the save boundary, `engine/inputs.ts shapeProblem`. One `oilCredit`, one `acceptance` and one set of marks for everyone in it (D762, D760) |
| `personId` | ref Person | yes | **THE OLD SHAPE — SUPERSEDED 12 Oct 26 by `InputPerson`, above (D756): an `Input` has no single `personId` any more; a record saved before the build reads as a one-person input and nothing stored is converted (D56).** *As it was:* a person — or one of the two placeholder `Person` rows, ALL AVAIL / ALL, for an input filed for whoever is free (D700, D702, 9 Oct 26). No list of names is stored: who stands behind it is worked out for the day and frozen in the day's issued version, as for a placeholder on a schedule row. **A server rule, whoever writes:** such an input's `typeCode` is one of Training, Meeting, Appointment, Duty, Event, Other; it covers ONE date; it has no `groupId` (D711, D712, D713). Nobody behind it has a record or an OIL answer of his own — `oilAnswers` is the filer's, for everyone (D711 (1)) |
| `startDate`, `endDate` | date | yes / no | ISO. Today `date` is a `'Jul 13'` display string with a separate `yr`; both are replaced by one ISO date |
| `firstEndDate` | date | no | a downchit's end as filed, kept the first time an upchit cuts it (D999, 18 Oct 26 — today `firstEnd`, already an ISO date): how far a later move of the upchit may give its days back; null otherwise |
| `allDay` | bool | yes | |
| `startMinutes`, `endMinutes` | int | no | `s`/`e`, minutes from midnight; required together when not all-day; `end < start` legitimately crosses midnight |
| `half` | choice `am\|pm` | no | half-day marker |
| `typeCode` | ref InputType | yes | the catalogue code |
| `remarks` | string | no | may be empty; absent on the seed SANS rows today |
| `tillShown` | bool | no | the till-date tick's hand choice (owner D953, 17 Oct 26 — `till`): null where it follows its default (ticked, except a one-day duty or other commitment — D951, D952); set only where a person ticked or unticked it against that default. The server drops it when a change of dates or kind flips the default (the app's `tillSettle`) |
| `title` | string (40) | no | the input's own name (owner D715, D716 — 9 Oct 26): null unless its filer typed one that differs from its kind's name; only for the "Duty & other commitments" kinds, and "Other leave" once built, where it is required (D3227). What the schedule's row, the calendar and the lists print as the input's name; `typeCode` goes on deciding every rule. A change to it after a day is published is a pending change (D178). |
| `modifiedAt` | datetime | yes | `mod` — drives the late-input mark. Today the Inputs page and the Leave War sync write the literal `'now'`, which the reader resolves to today's date; **the storage door resolves it to a real instant on the way in** — a stored `'now'` would read as "modified today" for ever |
| `acceptance` | choice `ground\|unavailable\|removed` | no | `acc` = `g\|u\|r`; absent = never landed |
| `arrival` | JSON | no | `came` = `{ t, over, under, plans }` (D4882, 1 Jan 27; `plans`, 2 Jan 27: the lines it came between on each plan of the day that was parked then, by the plan): its last arrival on the Ground or the Common Programme. `t` its number, worn by its row too, so a line that stands is told from one that left and came back; `over`, `under` the names of the lines it came between, asked only while no saved day has its row. The app's own, written with whatever change brings the input there, a member's too; never shown, compared, signed or part of an issued version. Absent off the programme |
| `odOnProgramme` | yes/no | no | `odGround` — an overseas duty a scheduler put on the Ground Programme (D1393); absent = no |
| `movedByScheduler` | yes/no | no | `schedPlaced` — a scheduler has moved this input (Reject, → Ground, → Unavail, its Ground Programme row removed, or the Goes to of his own window); from then on only a scheduler changes where it stands — its Goes to and a change of its kind that would land it elsewhere are not the member's (his D1388, 26 Oct 26). Written by a scheduler only, in the same change as the move; filing an input is not a move. Absent = no (§11) |
| `leaveWarId` | ref LeaveWar | no | `lw` — PROVENANCE since [ARCH-STACK] step 4 (20 Sep 26): "approved in war W". Null = filed on the Inputs page. A member's own date/type/person edit clears it (owner, 19 Sep 26), and so does anyone's change of it into something that is no leave (chat 624, 28 Dec 26). No longer a sync loop-breaker — there is no copy to break a loop in |
| `leaveWarPlacedBy` / `leaveWarPlacedAt` | ref Person / datetime | no | `lwBy` / `lwAt` — **who placed the REQUEST this leave was approved from, and when** (the Leave War overhaul's M4, 8.6 — 27 Oct 26): the row's own `placedBy` / `placedAt` name the approver; a put-back gives these back to the request. Written only by the war's approval; never by a member (§11) |
| `leaveWarSquadron` | ref Unit | no | `lwU` — **the squadron whose Leave War approved it** (the reshape walk's W2-F2, 22 Nov 26 — D2243 Q6): leave approved in a man's old squadron's war before his move stays that war's; the Transfer batch is what carries it across |
| `movedFrom` | JSON | no | `lwMoved`: per covered ISO date, the date it was moved from by a closed-bidding move on the war — keeps the dotted "moved" mark through edits and undo; goes with `lw` |
| `oilCredit` | JSON | no | `oil`: ISO date → `0 \| 0.5 \| 1` |
| `sansEvents` | JSON | no | `sans`: which of Fly / OFT / AMT are offered |
| `handCount` | int | no | `hand` — how many times the request has changed hands (+1 at every change of person; absent = 0 — since the one-rule build, 12 Oct 26: +1 each time a person or placeholder is put in, taken out or replaced). An OIL decision about it records the holding it was made under (the day's `oild.pa`) — `[DB-READINESS]` group A phase 6 (a), 30 Sep 26 (section 9 rule 9) |
| `leftAt` | JSON | no | person id → the holding at which the request LEFT him — written by the hand-over and, since step 3 of the one-rule build (12 Oct 26), whenever a person is taken out of the input (dropped when he is put back); an OIL decision about him made under an earlier holding reads as nothing, so a hand-over writes no day (phase 6 (a)) |
| `cancelled` / `cancelReason` | boolean / text | no | `cx` / `cxr`: the scheduler's CX on the row that came from this input cancels the INPUT (owner D760; step 4 of the one-rule build, 12 Oct 26) — it earns nobody OIL, is not checked against the rules, and the mark travels with the input if it moves. Written by a scheduler only (§11) |
| `lateMarkDropped` | boolean | no | `lateOff` — its LATE mark dropped by a scheduler, for everyone (owner D1586, 3 Nov 26): the mark stops showing on every schedule surface for every reader; the Inputs page keeps printing it. A mark, never a change of the input — it does not move `modifiedAt`. Written by a scheduler only (§11); taken off by the member's own later change of the input, the same day too (D1620). Absent = no |
| `redBox` | boolean | no | `flag`: the scheduler's red box on its row — the input's own since the same step; shown on the schedule only |
| `infoOnly` | boolean | no | `info`: information only — the input's own since the same step; not checked against the rules, earns nobody OIL |
| `filedBy` / `filedAt` | FK → Person / datetime | no | `by` / `at`: who PLACED it and when (owner D629, 7 Oct 26) — the signed-in person who filed it, who can differ from `personId` (an admin filing for a member; the approver of a leave on the Leave War). Set once at creation *(since the one-rule build, 12 Oct 26 — D755 (2), D759 reading 7: no longer "set once" — it is the input's ONE filer, there is no `groupFiledBy`, and it changes in one way only — adding people never changes it (his D4665, 28 Dec 26: until then the one person of an input someone else filed became its filer when he added people to it). It passes to the scheduler who takes its filer out of the input, replaces him as its only person, or deletes him, by that scheduler's own press (`perms.ts filerAfter`, the one answer): never to anyone else, never when the filer takes himself out (D4492), never by a delete nobody presses, never on a leave the Leave War approved, and at a delete only for a kind a member may file for others. An input whose filer is deleted and was not passed on keeps his name and has no filer; who put in each person is `InputPerson.putBy`)*; a piece the app cuts from a record carries that record's. Null on a record filed before the fields existed. NOT the platform's own created-by column: Undo and Redo re-make a record and must give these back as they were |
| `changedBy` / `changedAt` | FK → Person / datetime | no | `modBy` / `modAt`: who last changed it and when; equal to `filedBy` / `filedAt` on a record nobody has changed; `changedBy` null when the last change was the app's own act (a posting that ran on its date). Beside `modified` (the DATE the late rule reads), never instead of it. NOT the platform's modified-by column, for the same reason |
| `groupId` / `groupFiledBy` | text / FK → Person | no | **GONE 12 Oct 26 — the one-rule build, owner D756, D759: these two columns are NOT needed. An input filed for several people is ONE `Input` row with its `InputPerson` rows; there is no group id, no "rows sharing a `groupId`" and the two server rules below fall away (their place is taken by `InputPerson`'s). A member's right over an input he filed reads `filedBy` (§11). The text below is the shape of 7 Oct 26, kept as the record.** *As it was:* `grp` / `grpBy`: an input filed for SEVERAL people (owner D654, D655, 7 Oct 26) is one row per man — the shape of this table does not change, and there is no group table. `groupId` is a plain text id, the same on every row of one group filing; `groupFiledBy` is the entry's filer, the same on every row of the group, set once. Both null on an ordinary input, never one without the other. What the app shows as "one shared input" is the rows sharing a `groupId` AND the same type, title, dates, times, half-day, remarks and SANS ticks (`sansEvents`). A medical entry or an upchit is never filed for several people — each man's needs his own document; the app refuses it on screen and at the save (`perms.ts mayFileGroup`), not at the commit gate, so the server should hold it too. The server holds two rules at the write: no two live rows of one `groupId` for the same person with the same type, dates, times, half-day, remarks and SANS ticks; every row of a `groupId` carries the one `groupFiledBy`. A member's right over a row he filed for another man reads `filedBy` or `groupFiledBy` (§11) |
| `isDeleted` | bool | yes | undo can resurrect an input |

`InputType` is a reference table, not free text: `code` (PK), `group`
(`leave\|med\|upchit\|act\|duty\|sans`), `name`, and the flags `work`,
`local`, `ground`, `half`, `shiftHard`. The shipped catalogue (`LL`, `OL`,
`OIL`, `CCL`, `PL`, `FCL`, `EL`, `CL`, `HL`, `OML`, `ATT B`, `ATT C`,
`Upchit`, the eight activity codes, `OD`, `SANS Availability`) is seeded
into it and is the source of truth for what a type means.

Relationships: n–1 `Person`, n–1 `InputType`; n–n `Attachment` through
`InputAttachment` (`inputId`, `attachmentId`) — today `docId` / `docIds`; every kind of input may carry documents since
the Leave War overhaul's M3 7.4 (owner D1150 — a medical's is still the one asked and guarded; a new leave asks too, never a stop);
0–1 `LeaveBid` per covered day.
From today: `INPUTS[]` — one stored row per request since 30 Sep 26 (`raptor:inputs/<iid>`, with `ord` — the `sortIndex`; `[DB-READINESS]` group A, phase 2; `inputs/all` until then), addressed by `iid`.
App change: inputs stay global rather than week-scoped, as they already are.
The display date and `yr` fold into one ISO date at the storage door.

### Amendment (one issued version of one day)

Owner: **Scheduler**. **Rewritten 29 Sep 26 from the day-lock red team (Astra 1, Fable 19) to the record the app has
issued since the amendment core's Phase 2 (`engine/publish.ts`, the head of `SCHED`):** every issuance is ONE day's —
the Original or an amendment (ALn) — numbered on that day's own track (Monday AL1 and Tuesday AL1 are both legal).
**Append-only**: no column of an issued row is ever updated, and none is ever deleted; a correction is the next AL, and
an Unpublish writes an `AmendmentRetraction` row beside it (below) — the issued row itself is never touched.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `scheduleDayId` | ref ScheduleDay | yes | the day it issues |
| `sequence` | int | yes | `seq` — 0 is the Original, 1 is AL1 … (the day's own track) |
| `versionId` | string | yes | `id` = `verId(iso, seq)` — the immutable name the app keys everything on |
| `reissue` | int | yes | 0 for the first issuance under this `versionId`; 1, 2 … for a same-label reissue after an Unpublish (today's `SCHED.retired` keys `<verId>~<n>`), so a reissue never overwrites the one before |
| `snapshot` | JSON | yes | `snap` — the day as issued (`d`, its book slice `c`, the filing `fil`). **Required** — it is the document the squadron signed. Inside it, `rv` — **the Logic settings the day was published under** (owner D2005, 12 Nov 26): every setting its checks read — the assumed flight length `fltLen` among them since D2046, 16 Nov 26, which its OIL evidence keeps too (D2044) — and the SC MAIN clash table (`engine/faceattrs.ts KEPT_RULE_KEYS`, `dayRuleVals`); the day is judged by them until its next amendment keeps today's. Written once with the version, never updated (append-only, as the row) — never a table of rule versions of its own; a version issued before the build kept only the brief lead, or nothing, and reads today's for the rest (demo data, D56) |
| `diff` | JSON | yes | the canonical change against the version before, frozen at issue (replaces the old `keys` list) |
| `units`, `unitsByKind` | int / JSON | no | `units`, `ukinds` — how many changes the amendment went out with, and how many of each kind, as a person counts them; frozen at issue, never counted again (D4163) |
| `unitVersion` | int | no | `uv` — which unit those were counted in: 2 for the units of `engine/units.ts`, empty for the one before. Empty on every amendment issued before `engine/unitswitch.ts` was turned on (27 Dec 26) |
| `issuedBy`, `issuedAt` | ref User / datetime | yes | who pressed Publish, and when |

Unique on (`versionId`, `reissue`). Relationships: n–1 `ScheduleDay`, 1–4 `IssuedSignoff`, 0–1 `AmendmentRetraction`.

**`AmendmentRetraction`** (append-only): `amendmentId` (unique), `retractedBy`, `retractedAt` — written by an Unpublish,
in the same changeset as its day. An organisation-owned table like `Amendment`, so any admin may write it (create only).
From today: `SCHED.als[]` (the live issuances) and `SCHED.retired` (the retracted ones), both inside the persisted week.
**Written only in the same all-or-nothing write as its day** (section 9, the day lock, rule 2): a publish is one
changeset — the day row (with the holder's version, so only the holder's current session can do it), the `Amendment`
row and its four `IssuedSignoff` rows — or nothing.

### Sign-offs — working and issued

**Rewritten 29 Sep 26 (Astra 1).** Two kinds, because they behave differently:

- **Working sign-offs** — the four names on a day not yet (re)issued, and what each one signed. Today `SCHED.sign[di]`
  and `SCHED.signBind[di]` (the binding: the content digest, the date, the issued base and the plan revision each
  signature promised; a signature is valid only while all four still match — D103; since 6 Oct 26 the binding also
  keeps `orv`, the three Logic values the day's OIL was worked out from at signing — `[OIL-WORK-START]`; since 28 Dec 26 `bl`, the
  brief setting, where only the working copy prints a suggested brief). **At stage 1 they ride inside the
  day's snapshot**, so the day lock protects them like any other change to the day; at stage 2, a `WorkingSignoff`
  row per (day, role): `personId`, `signedAt`, `binding` JSON. Their validity is always recomputed, never stored.
- **`IssuedSignoff`** — append-only, written with its `Amendment`: `amendmentId`, `role` (`cur|sked|plan|appr`),
  `personId`, `signedName` (the callsign as it stood — a display copy, never the identity), `signedAt`. Unique on
  (`amendmentId`, `role`). **A signer from another squadron (5 Dec 26, step BL3 — D3337):** today's frozen `sign` holds
  his callsign with that squadron's number, "Hunter · 142" — at the database step the row carries it as a column of
  its own, `signedUnitNum` (the number of his home squadron on the schedule day, empty for the day's own people), so
  `signedName` stays the callsign alone and the Signed line prints the two together.
### EditLog

*Built with the one changes window (`[DRAFT-PENDING]`, 28 Sep 26): it carries every change to an absence (D263 — edited,
cut, moved, deleted, and the Leave War's decisions), Quals changes, a publish or a withdrawal, a sign-off, an Undo / Redo,
with who (the person's id) and when; durable in the browser, kept across sign-outs (D336 (b)), 2,000 lines. Each person's
"seen" is `EditLogSeen` below.*

Owner: **Scheduler**. One recorded change. Per browser today, 2,000 lines — **one stored row per line since 30 Sep 26**
(`settings/elog:<lineId>`, `[DB-READINESS]` group A phase 4.3), written inside the command that made the line, in its
changeset and its `ChangeBatch`; in the database it is durable and shared.
**Its order (Fable F2-02):** `(at, lineId)` — `at` the wall clock, `lineId` the app's own id, rising within a page life —
the same on every client. `seq` below is **yours**: the store's own rising number (its `changeSeq`), store-assigned; the
app keeps no number of its own (its in-memory place in the loaded list is never stored).

**The stamp (25 Dec 26, `[DRAFT-COUNT-HANDOVER]` step 7, D4204):** two columns, `page` (text: `schedule` / `inputs` /
`leavewar` / `quals` / `admin`) and `affects` (yes / no) — the page a line belongs to, and whether it is under "Affects
schedule" in the changes window's All changes. Written once with the line, never changed after; `data-schema.md` §Edit log.

**`EditLogSeen`** (new, `[DRAFT-PENDING]`), **asleep: nothing writes a row and nothing on screen reads one, since "new"
came out of the app (D4585); old rows are never read again if "new" returns.** Its shape: one row per person AND squadron (`unit`, ref Unit — each squadron's history
is read alone, so what he has seen is kept for each: the fix read of multi-squadron batch 1's full check, 18 Nov 26 —
Astra 6) — `personId`, `unit`, `upTo` (every line at or before this
POSITION in the log's order — `(at, lineId)` in the stand-in, the store's `seq` once assigned — is seen), `extra` (lines
after it marked seen one by one, by `lineId`). Written only by that person (own row — §11).
Its place in the app is the rows `settings/seen:<pid>`, holding each squadron's cursor under `units` (they were one shared record,
`changeseen`, until 30 Sep 26, then one cursor for every squadron until 18 Nov 26).

> **If "new" comes back (the plan he kept, D4630: `docs/superpowers/plans/2026-12-27-n-new-plan.md`, sections 3 and 8; not built, his word first), the tables need, beside what is here:**
> - a table of **steps**: the thing (a day, an input, a person's printed marks, the Logic settings), its next number, who, the save's id, do / undo / redo and of which save, and each changed detail before and after;
> - a table of **bookmarks**, one row a person: the last number seen of each thing, for a day also of each plan. It takes this table's place;
> - **lasting identities**, before the format is written (D453's order): an id on each in-time and traffic line, a plan id never used twice, and on an input made by a move or a cut the id it came from;
> - **tried before the format is written (section 9 of the plan, "A lighter save"):** the step as a column of the thing's own saved copy, and that copy's number as the thing's number, in place of a row for each, where the thing itself is saved. As tried, "new" costs about 0.3 s for one to three steps.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `seq` | bigint | yes | the store's own number for the line — only rises, **store-assigned** (`changeSeq`); what `EditLogSeen.upTo` points at once the database assigns it |
| `lineId` | string | yes | the app's own id for the line (`<page>.<n>`) — unique; the stored row's key; with `at`, the log's order until `seq` exists (30 Sep 26) |
| `at` | datetime | yes | `t`, wall clock |
| `byUserId` | ref User | no | `pid` — the person behind it (kept since `[ACCOUNTS]`) |
| `date`, `endDate` | date | no | the calendar day(s) it is on — the span after for an absence |
| `wasDate`, `wasEndDate` | date | no | an absence's span before, when it moved |
| `inputId` | ref Input | no | the input a line is about |
| `part` | string | no | which part of its day a line about leave or a bid is about: `am`, `pm`, or its set hours, `10:00–11:00`; empty, the whole of it (24 Dec 26). The app never works it out again from the input |
| `subjectPersonId`, `subjectField` | ref Person, string | no | a Quals line's person and which of his details (`sub`, `fld` — kept by id, so a rename or a reused callsign never mixes two men); an absence line's person (`sub`); the hand-over line of an input of one (`fld` = `whose`, `sub` = the person it was handed to — 13 Oct 26) |
| `aboutWhole` | boolean | no | the line is about the input as a whole (`all`: it held several people, or ALL AVAIL), not about `subjectPersonId`, who is then only the person this squadron's copy is filed under. Never with `onePerson`, nor on a hand-over (23 Dec 26) |
| `onePerson` | boolean | no | the line is about one person put into or taken out of an input (`one`), `subjectPersonId` |
| `did` | text (JSON) | no | what the step did to each day that is out, before and after, on its first line alone (28 Dec 26, D4597): who "To go out" names is read from it; usually 70 to 800 characters, a plan switch some 160 on top of what it changed and what the plan differed by from each issue it was set aside before (29 Dec 26, D4780), one word changed in eight long day notes about 2,000; `data-schema.md` §Edit log |
| `inputIds` | ref Input, many | no | every input a war decision is about (`iids` — a move re-files the moved day as a new record) |
| `postingOf` | → Person | yes | `po` (2 Jan 27): on a line of a posting out that ran by itself, which carries no name (D2808), the person whose posting did it. "To go out" names whoever last set it |
| `runs`, `wasRuns` | date pair, many | no | the exact days after / before when they are not one run, as runs: the first and last day of each (`runs`, `wruns` — a gap day is not touched). Never one row a day: an input may run to 31 Dec 9999. (Until 23 Dec 26 a list of days, `days`, `wdays`: demo data, nothing to migrate) |
| `place` | string | no | `pl` (12 Dec 26, [DRAFT-COUNT-HANDOVER]) — the place of a line with no `slotKey`: a row added or removed (`row:` and its stable ids), a cancel (`cx:`), a red box or information only (`mark:`), a list put in another order (`order:`), a hidden warning (`hide:`), an input, one of its details or one of its people (`inp:`). It keeps an input's lines on the days it covers now, and says which view its documents and LATE mark stand in. The full grammar: `data-schema.md` §Edit log |
| `placeFrom`, `placeTo` | string | no | `pv` — the place's value before and after, where the line's own from / to are words and not the value (`''` not there / off, `'1'` there, `'cx'`, `'h'`); absent, the line's from / to are the values. A cancelled or restored row's name and words in the changes window are read from it (D4572) |
| `byName` | string | yes | `who`, from `HOOKS.whoami()` |
| `weekId` | ref ScheduleWeek | no | |
| `dayIndex` | int | no | null for a structural edit |
| `slotKey` | string | yes | empty for a structural edit |
| `rowId` | guid | no | (new) the stable row id, from stage 2 |
| `label` | string | yes | `lbl`, frozen at the time |
| `fromValue`, `toValue` | string | yes | before and after |

Relationships: n–1 `User`, n–1 `ScheduleWeek`.
From today: `ELOG.rows`.
App change: the 400-row cap becomes a retention policy the database owns (see
Open questions).

### MissionRoleAnswer — separate Insights annotation (D518, D525, D529–D531)

Owner: **Insights**. One formation-wide Blue/Red answer for an exact supported context, outside signed programme
content. Identity: `(scheduleWeek, dayISO, formationRid, contextVersion=1, context)`; the versioned context contains
normalized mission plus sorted unique cue-bearing Remarks clauses, including cancelled aircraft wording. Exact
DS/RED/RED AIR remains automatic Red and cannot be overridden by an annotation. Noncue formations remain Blue.
Supported conditional contexts with no valid matching answer remain unresolved, never guessed.

Stage 1 uses `settings/missionrole:<URI-encoded JSON tuple>` and `{ format:1, contextVersion:1, weekKey, dayISO,
formationRid, context, side }`. Only the guarded typed Insights command writes; the global timeline/history and
change-log batch carry actor/revisions/audit, rather than mutating the formation or issued snapshot. Same identity
and context share corrections across alternate plans; differing contexts coexist. Fresh template rows receive
validated seeds as independent annotations in the whole-day transaction; same-ID/context restoration never
replays an old answer. Existing schedule-data wipe clears this overlay too. Permission row: §11 below.

### Attachment

Owner: **Scheduler**. Metadata for one uploaded document. **The bytes are not a column** — they live
in a file store and this row references them.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | string | yes | `doc-` + UUID, minted globally unique (already true on this branch) |
| `fileName` | string | yes | `name` |
| `mimeType` | string | yes | `image/*` or `application/pdf` |
| `sizeBytes` | int | yes | capped at 8 MB per file |
| `storeRef` | string | yes | (new) the file store's own reference |
| `uploadedBy`, `uploadedAt` | ref User / datetime | yes | (new) |
| `isDeleted` | bool | yes | append-only in practice — undo can resurrect the input that owned it |

Relationships: n–n `Input` through `InputAttachment`; n–n `LeaveBid` through `LeaveBidAttachment` (M3 7.1).
From today: the `docBackend` map plus the per-browser IndexedDB drawer
`raptor-docs`.
App change: the drawer becomes a **shared** file store. The app keeps its
synchronous in-memory read cache; the database step owns write-behind retry,
durability confirmation, and referential integrity between row and file
(section 7).
**Where the file lives (the IT side, 8 Nov 26 — §12 question 2):** each environment has limited space, so large files go
to SharePoint and this row saves the link (`storeRef`). Who may open a file there — every member (D211) — is set on the
SharePoint library, not by this table; that, and whether the app may reach SharePoint itself, are still to ask them.

### LeaveWar

Owner: **Leave War**. One leave period — a "war".

| Field | Type | Req | Meaning |
|---|---|---|---|
| `name` | string | yes | |
| `startDate`, `endDate` | date | yes | |
| `open` | JSON (`[{from, to}]`) | yes | the days open for bidding (D1177, 22 Oct 26 — the stages and the one bidding window went): inclusive stretches inside the period, sorted, never overlapping or touching; EMPTY = closed (a new period takes no member bid). Small and always read whole by the app — JSON on the row; a child table only if a report must query it |
| `lastClosed` | JSON (`{from, to, by, at}`) | no | what the admin's last closing took away and who (a `personId`) — what a tap on "Bidding closed" shows |
| `days` | JSON | yes | `DayInfo[]` — the calendar's own annotations; each Event line holds its text, its own kind and its own short form (`events`, `eventKinds`, `eventShorts` — what the grid prints, one to three letters or digits; added 8 Oct 26, the Inputs / SANS redesign §3.12) |
| `bands` | JSON | yes | `EventBand[]` — each with its text, its kind and its own short form (`short`, added 8 Oct 26) |
| `sortIndex` | decimal | yes | its place among the wars — the order they were created, which the period picker lists them by (`ord`, `[DB-READINESS]` group A, phase 3; added 30 Sep 26) |

Relationships: 1–n `LeaveBid`.
**One unit's** (multi-squadron batch 1, step 4, 18 Nov 26): every Leave War table — this one, `LeaveBid`, the ledger,
counters, openings, balances, grades, seen marks and profiles — is a unit's world, each row stored under its unit
(`raptor:leavewar/u149@war:<warId>`, `storage/adapters.ts leavewarAdapter(wb, unit)`), so for the IT side each needs a
`unit` (ref Unit) column; one squadron's war never holds another squadron's rows. A public holiday is a row of the war
it was entered in alone: every other squadron at the same place on that date reads it from there (`data-schema.md`
§The Leave War and the Tracker — a whole world per unit), never a copy; an Off day stays its own squadron's.
From today: one stored row per war since 30 Sep 26 (`raptor:leavewar/war:<warId>` — its period, with `ord`; `[DB-READINESS]` group A, phase 3).
Until then `raptor:leavewar/wars` — an array of `{ period, recs }`, one record for every war (`recs` = the war's own
record lists, [ARCH-STACK] step 4), the largest whole-record clobber surface in the app (section 7).
App change: *(built 30 Sep 26)* the record lists came out of the war record into `LeaveBid` rows.

### LeaveBid

Owner: **Leave War**. One of the war's OWN records on one person/date — since
[ARCH-STACK] step 4 (20 Sep 26) several may share a date (a morning bid and an
afternoon bid, a worked morning beside an afternoon bid, a refused bid beside
a medical, a replaced-bid notice). It holds **requests** (`pending` /
`acknowledged` / `refused`), **OIL credits** (`FO`/`HO`, `auto` from the
published schedule; an OIL AWARD is a `LeaveLedger` row since [OIL-AWARD-IS-A-GRANT], 29 Sep 26), **notices** and **UNA** (an
admin has put the man out of the manning for a day or a half — D1338, 24 Oct 26; the war's own record, never an `Input`) — never approved leave, which
is the `Input` alone (with `leaveWarId`). What a day SHOWS is derived from these
plus the Inputs on read.

New leave or a bid, even one left pending, removes each refused bid it overlaps
for that person on that date, whole and without a notice. Other dates, a separate
bid on the other half and refusals under a medical stay. A replacement starts
without the refused bid's remark or files. Approving that bid keeps both, and
Undo of a replacement restores both with the bid (D4069, D4090, D4097).

**To change (his D4510, 24 Dec 26; not built, `[LW-REFUSED-KEEPS-HOURS]`):** a request, pending or refused, keeps the set hours
its leave had, which no field here holds today, and an approval gives them back. Two refusals at different hours of one
half-day then both stand, each with its own remark and files. Until then approved leave is not put back, refused or pending, onto a half
that holds a refused bid: the press is stopped with a reason (`leavewar/sync.ts putBackWhys`), and a half never holds two bids.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `warId` | ref LeaveWar | yes | |
| `personId` | ref Person | yes | |
| `date` | date | yes | |
| `kind` | choice `request\|credit\|notice` | yes | which record this is (`una` was added by D1338 and retired by D1356, 25 Oct 26 — a stored one is dropped on read) |
| `code` | string | yes | the stored notation (`LL`, `*LL` morning, `LL*` afternoon); a notice holds the REPLACED bid's code |
| `portion` | choice `full\|am\|pm` | yes | parsed from the code today (`Cell.portion`) |
| `state` | choice `pending\|acknowledged\|refused` | request only | nothing approved is stored here |
| `oil` | choice `auto` | credit only | generated by the OIL pass (removable by it) — the only credit the war stores; every hand-given OIL award is ONE `LeaveLedger` row (D400, D402) |
| `spans` | JSON | no | a credit's work times (minutes of the day); none = the whole day |
| `shiftedFrom` | date | no | set only for a move made once bidding is closed |
| `carried` | JSON | no | what an un-approval carried back from the Input for the next approval — the moved marks only since M3 (the remark is `remarks`; an older row's `carried.remarks` still reads as it, D401) |
| `remarks` | string | no | a request's own remarks (owner D1210, M3 7.1 — as an input's; ≤ 200 letters), carried onto the Input at approval and back at an un-approval |
| `tillShown` | bool | no | the "till <date>" tick where it differs from the default (D1226, D953 — app field `till`); carried as the remarks are |
| `note` | string | no | a credit's reason |
| `replacedBy` / `replacedWho` / `groupSeq` / `at` | string / string / int / datetime | notice only | what replaced the bid, who (frozen label), the command that did it ("OK, seen" clears the group) |
| `placedBy` / `placedAt` | ref Person / datetime | request only | **who placed the request, and when** (the Leave War overhaul's M4, 8.6 — 27 Oct 26): kept across a move, a re-typed kind on the same half and a put-back (the approved `Input` keeps them as `leaveWarPlacedBy` / `leaveWarPlacedAt`); the Approvals list orders by it and its PLACED column says it; empty on a request saved before M4. A member's change writes only his own, at the time of the change (§11) |
| `decidedBy` / `decidedAt` | ref Person / datetime | request only | **who refused it, and when** (M4 8.3) — "Already refused by Hex", the bid window's "Decided" line; cleared when it goes back to pending. An approval needs none here: it becomes an `Input`, whose `placedBy` names the approver. Only an admin's decision writes it (§11) |
| `notice remarks` / `notice inputId` | string / text | notice only | **what a bid replaced whole carried** (M4 9.3a — M3's leftover (7)): its remarks (its documents through `LeaveBidAttachment`, as a request's), and the `Input` that replaced it — offered onto that leave from the day's list (app fields `remarks`, `docIds`, `iid`) |
| `sortIndex` | decimal | yes | its place among the records at its (`warId`, `personId`, `date`); they read back by (`sortIndex`, key) (`ord`, `[DB-READINESS]` group A, phase 3) |
| `isDeleted` | bool | yes | |

**At the database step (owner D1579, 3 Nov 26): earned OIL leaves this table** for one of its own, one row a person
and a date, with no `warId`, read by the Leave War, the OIL tracker and every other screen — so a weekend in a year no
period covers is still counted. Filed as [DB-OIL-OWN-TABLE]; until then the `credit` kind above stands (D1578).

Relationships: n–1 `LeaveWar`, n–1 `Person`; n–n `Attachment` through
`LeaveBidAttachment` (`leaveBidId`, `attachmentId`) — today the request's `docIds` (≤ 20; D1150, D1159, M3 7.1), carried
onto the Input's `InputAttachment` links at approval and back at an un-approval.
Unique on the record id; per (`warId`, `personId`, `date`) at most one
undecided request per half, one refused per half (until D4510 is built: then two may stand, at different hours), one credit, one UNA per half.
From today: one stored row per record since 30 Sep 26 (`raptor:leavewar/rec:<warId>:<recId>` — the record with its
`pid`, `date` and `ord`; `[DB-READINESS]` group A, phase 3), written from the command that changed it: a MOVE rewrites the one row, and a row
is removed only for a record that command removed — a stale client never writes back a record another deleted. Two
records at one address that would break the rules above (two people each bidding the same half at once) are both
kept in storage; the second in (`sortIndex`, key) order is not read. Until then `recs` (`personId → date → WarRec[]`)
inside the war record.
App change: none beyond the move to rows — the Leave War reads the Inputs and
writes only these records; there is no sync difference to compute and no
loop-breaker to keep ([ARCH-STACK] step 4).

### LeaveLedger, LeaveCounter, LeaveOpening

Owner: **Leave War**. The leave balances.

| Entity | Fields |
|---|---|
| `LeaveCounter` | `code` (PK: `annual`, `oil`, `ccl`, `fcl`, `pl`, `el`, `cl`), `label` — a reference table |
| `LeaveOpening` | `personId`, `counterCode`, `amount` — opening balances (`Openings`). Unique on the pair |
| `LeaveLedger` | `personId`, `counterCode`, `amount` (a grant or a correction), `date`, `reason`, `approvedBy`, `givenBy`, `enteredBy` (ref Person — who entered it, D200 (2)), `enteredAt` (datetime), `half` (choice `am` / `pm`, optional — D1164), `isDeleted` — one `LedgerEntry`. **A row with `counterCode = oil` and `amount > 0` is an OIL AWARD** — the ONE kind of hand-given OIL, whether given on the war grid or from the OIL tracker ([OIL-AWARD-IS-A-GRANT], D400, D402, 29 Sep 26); the grid draws it on its date; its date never changes (D260); a negative OIL row is a correction. **`half`** only on an award of exactly 0.5 (an HO): the half of its day the grid draws it in — the half the admin picked, else the other half beside a half-day leave, else the morning; empty on an HO reads as the morning (D1164, D401); never on any other row |

Relationships: all n–1 `Person` and n–1 `LeaveCounter`.
From today: one stored row each since 30 Sep 26 — `raptor:leavewar/opening:<pid>:<counter>` and
`raptor:leavewar/ledger:<id>` (`[DB-READINESS]` group A, phase 3; `openings` and `ledger`, one record each for everyone, until then).
App change: none to the OIL derivation — `OilLedger`, `OilCredit` and
`OilDebit` stay **derived** from these rows plus the OIL policy, and are not
stored.

**M5a, 28 Oct 26 (D1479): `LeaveOpening` is no longer written for the leave kinds.** The LVE, CCL, FCL, PL, EL and CL
figures are now TYPED from the official leave app and kept in `LeaveBalance` (next section); no door writes an opening
any more. `LeaveOpening` stays for **OIL**: its rows are still bare numbers, read by the OIL tracker (`engine/oiltracker.ts`),
until `[LW-OIL-OPENING-AWARD]` is settled. An old row of another counter (`annual`, `ccl`, `fcl`, `pl`, `el`, `cl`) is read
once as a figure never typed (demo data, D56) — nothing to migrate.

### LeaveBalance, LeaveGrade, LeaveSeen

*(The Leave War overhaul's M5a, 28 Oct 26 — D1479, D1229, D1490, D1231; app side `docs/data-schema.md` §A person's leave
figures; how a figure is worked out `docs/engine-rules.md` §The leave year (M5a); who may write: §11.)*

Owner: **Leave War**. A person's leave figures as last typed from the official leave app, his leave grade, and when he
last looked at his own leave.

| Entity | Fields |
|---|---|
| `LeaveBalance` | `personId` (ref Person), `kind` (choice `LVE`, `CCL`, `FCL`, `PL`, `EL`, `CL` — never `OIL`, D1209), `amount` (decimal, a whole number or a .5, may be below zero), `carriedFwd` (decimal, optional — LVE only, a whole number or a .5 from 0 to `amount`, or 0 when `amount` is below zero; app field `cf`), `dayTyped` (date — **the app's today** when it was typed, app field `day`), `typedBy` (ref Person, app field `by`), `snapshot` (JSON `[[date, 'am' \| 'pm' \| 'day'], …]` — his approved leave of that kind as it stood when it was typed, sorted by date then half, one entry a day and a half, never a total; app field `snap`; small and always read whole), `isDeleted`. **Unique on (`personId`, `kind`)** — one row per person and kind |
| `LeaveGrade` | `personId` (ref Person), `history` (JSON `[{ gradeId \| null, from }]` — `null` is "No grade", `from` a date; app field `hist`; a change counting from the next 1 Jan, D1490). **Unique on `personId`** — one row per person |
| `LeaveSeen` | `personId` (ref Person), `seenAt` (datetime — the moment he last opened his OWN person window; app field `at`, ms). **Unique on `personId`** |

The squadron's **grades list** (its ids, names, order and dated "+ days", and a deleted grade's `goneFrom`) and **"Lock
for members"** are not tables of their own: they are `Setting` values under `lw.config` — `grades` (absent until an
admin first edits it; the starting five `sp` Senior pilot +36, `jp` Junior pilot +33, `sw` Senior WSO +21, `jw` Junior
WSO +18, `opsa` Ops A +14 are then read — fixed ids, D1229) and `balLock` (boolean, absent = false). A grade a person holds
(`gradeId`) is that list's `id`.

Relationships: n–1 `Person` (up to six `LeaveBalance` rows, at most one `LeaveGrade` and one `LeaveSeen`).
**What they replace:** nothing is migrated. They replace the leave kinds' `LeaveOpening` rows, which stop being written
(OIL's `LeaveOpening` rows stay, above). `LeaveSeen` is the person-own twin of `LeaveApprovalsSeen` (an admin's "last
opened Approvals", §11).
From today: one stored row each — `raptor:leavewar/bal:<pid>:<kind>`, `raptor:leavewar/grade:<pid>` and
`raptor:settings/lwseen:<pid>` (`leavewar/state/rows.ts`, `state/lwseen.ts`, `storage/tables.ts`), written from the command
that changed them (`lw.balance`, `lw.grade`, `lw.seen`). The grades list and the lock are fields of the `lw.config` record
(`lw.grades`, `lw.balLock`).
App change: none to the database beyond these tables. **For the server:** the member's own-row rule on `LeaveBalance`
(create, change and delete his own, only while the lock is off at the moment of saving) and the forging checks on a
forward write — `typedBy` is the writer, `dayTyped` is the app's today, `snapshot` is the one the app builds itself from
his approved leave then — are in §11, `LeaveBalance`; the lock is a `Setting` read when his change is saved.

### BugReport, BugReportSeen

*(The bell section's step BL4, 5 Dec 26 — his D2623, D2731 Q5, D3329, D3338; app side `docs/data-schema.md`, the rows `bugreport:`, `bugseen:`;
who may write and read: §11.)*

Owner: **the Shell** (Help). A bug report anyone with access files, and each master admin's own record of the reports
he has looked at. Until this step reports were a list in the open page's memory, lost at Logout.

| Entity | Fields |
|---|---|
| `BugReport` | `reportId` (text — the app's own id, letters and digits; app field `id`), `filedAt` (datetime; app field `t`, ms), `personId` (ref Person — the filer, required; app field `pid`), `category` (choice — the form's list, `state/reports-model.ts BUG_CATS`; app field `cat`), `text` (text, at most 1,000 characters), `unitId` (ref Unit — the squadron in view when it was sent, shown as its grey number on the report's title line; app field `u`). **No name column:** the callsign shown is read from the person. Append-only |
| `BugReportSeen` | `personId` (ref Person — a master admin), `reportId` (ref BugReport), `seenAt` (datetime; app field `at`, ms). **Unique on (`personId`, `reportId`).** Append-only |

Relationships: `BugReport` n–1 `Person`, n–1 `Unit`; `BugReportSeen` n–1 `Person`, n–1 `BugReport`.
**One collection for the whole app**, as the accounts are — never one squadron's own records: a master admin who never
had 149 in view lists 149's reports. From today: one stored row each — `raptor:settings/bugreport:<id>` and
`raptor:settings/bugseen:<pid>:<id>` (`state/reports.ts`, `storage/tables.ts`, `storage/keyowner.ts`), written by
`bug.file` and `bug.seen`. Nothing to migrate (the old list was never stored). **For the server:** the read rule — a
filer his own, a master admin every one, nobody else — and the create checks are §11's; a person deleted later keeps
his reports (his row stays, marked deleted — the tombstone).

### SquadronColours

*(The bell section's step BL2, 5 Dec 26 — his D2639, D2640, D2652 N2 a–e, D2731 Q1–Q3; app side `docs/data-schema.md`,
the row `sqncol:`; who may write and read: §11.)*

Owner: **the Shell** (Admin → Display). The colour each squadron's number wears on one admin's own bell, picked on
Admin → Display's "Squadron colours": his alone — Hunter makes 149 green and Kestrel still sees 149 gold.

| Entity | Fields |
|---|---|
| `SquadronColours` | `personId` (ref Person — whose bell), `unitId` (ref Unit), `colour` (text, `#RRGGBB`). **Unique on (`personId`, `unitId`).** One row a squadron he has saved; a squadron with no row wears its starting colour |

Relationships: n–1 `Person`, n–1 `Unit`. **One collection for the whole app**, never a squadron's own. From today: one
stored row a PERSON, `raptor:settings/sqncol:<pid>` = `{ <unit id>: "#RRGGBB" }` (`state/displaycolours.ts`,
`state/sqncolour.ts`, `storage/tables.ts`, `storage/keyowner.ts`), written by `display.colours` — split into a row a
squadron at the database step. Nothing to migrate. No Undo step. **For the server:** my own rows only, for every role
(§11); a squadron deleted takes its rows with it.

### LeavePersonProfile
*(18 Oct 26, D1001: its personnel `label` — a ground-crew man's flight — is KEPT, for a later option to sort the Leave War by flight; it is not retired.)*

Owner: **Leave War**. What the Leave War knows about a person beyond their
identity — the columns the first draft of this document put on `Person`,
moved here so the Leave War writes its own table and never the shell's.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `personId` | ref Person | yes | Unique — at most one profile per person |
| `fromDate`, `toDate` | date | no | in-squadron window; `toDate` null = open (`Person.from`/`to`) |
| `poOutcome` | choice `overseas\|delete\|sans\|none` | no | **which posting out it is** (D229, D294 — built 27 Sep 26): `overseas` — archived on Quals and his account suspended on the date (D280); `delete` — his person and account deleted on the date (D287); `sans` — SANS on the date (D283); `none` — off the manpower, nothing else (**no longer allowed from 3 Dec 26, now his D4439: every posting carries one of the others; the writer refuses `none` — built 4 Dec 26, [PO-NEED-OUTCOME]; a row already stored with it is practice data, read as before (D56)**). (`transfer`, D281, comes with the multi-squadron database.) Replaces the old `poArchive` (true = `overseas`), which the app still keeps in step for older readers |
| `poDone` | date | no | the posting date its outcome has RUN for — so it runs once and never undoes a later hand change (an account enabled by hand, a SANS tick taken off); cleared when the date or the outcome changes |
| `label` | string | no | the `perslabels` entry for this person |

Relationships: 1–1 `Person` (optional on the Person side).
From today: *(D461, 30 Sep 26: `raptor:leavewar/personedits` goes whole — the war's Edit person is removed; seat and SXO
are the person's, band is worked out from his CAT, so the profile has no `band`)*
`raptor:leavewar/postouts`, and the `perslabels` preference — since 30 Sep 26 one stored row per man
(`raptor:leavewar/profile:<pid>` = `{ post?, label? }` — his window, as the app's frozen copy of him with it on, and his
label; `[DB-READINESS]` group A, phase 3).
App change: `setPeople` lays this row on the projection instead of two
override records and a label map; a posting-out date is a column, not an
entry that exists only while `to` is set.

### Setting

Owner: **Shell** (the row's `scope` says which module reads it). One
configuration key. The whole `sqn142_*` / Leave War preferences family.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `unit` | ref Unit | no | (new, multi-squadron step 2, 18 Nov 26 — D2184 R35) the unit whose setting it is (a unit's setting — `data-schema.md` §Whose is each record); empty for the community's (`account:`, `accessreq:`, the seen rows, `schema`). Today the `u…@` before the key — a blue/red answer (`missionrole:`) too since step 4 |
| `key` | string | yes | e.g. `daytpl`, `rules`, `groupcolors`. Unique with `unit` |
| `scope` | choice `scheduler\|leavewar\|tracker` | yes | (new) — the three worlds share one table |
| `value` | JSON | yes | the record as the app already serialises it |

D511 (3 Oct26): the existing rules row's `value.v` also carries optional
`reportText: string`, beside numeric reportLead. Default IN TIME + WX/NOTAMS,
single line/max60/trimmed, blank falls back. All other v keys remain numbers;
no new Setting key or table. Existing reset, serializable settings snapshot,
export and Undo carry the same typed value and restore missing text to default.

**Who last changed a Logic setting (25 Dec 26 — D4293 T7, D4191):** the `rules` row's `value` also carries
`by: { <key>: { t, who, pid } }` for `briefLead`, `reportLead`, `debrief`, `oilFullMin` and `fltLen` — the time of the
save that last moved that value, the person's name as it was then and his id (ref Person, never a second copy of his
record — D1589). It is per value, so the row's own "modified by" cannot stand for it: a save of another rule must not
change it. It travels with the value (Undo, reload), needs no table or key of its own, and is written by the same admin
command as the values, no permission added. A key missing means never changed since this was built.

Relationships: none.
From today: the `raptor:settings/*` keys and the ~20 `raptor:leavewar/*`
preference keys.
**The flying plan (7 Oct 26, D617–D642 — `docs/data-schema.md` has the stored shapes).** Kept today as rows of this
Setting table (`flyday:<ISO>`, `flyrule:<id>`, `flyrun:<ISO>`, and the key `sanscalendar` — a second key, `flynames`, was dropped on 8 Oct 26 before it shipped: D668, the Required rows keep their names), all written by
admin commands under this table's permissions (§11: `Setting` — Admin C R U D, Member R). **For the IT side: the three
row kinds are per-date records and want tables of their own, not Setting rows** — `FlyingDay` (`date` PK, `flyingClass`,
`requiredPilots`, `requiredWsos`), `FlyingRule` (`id`, `weekday`, `flyingClass`, `fromDate`, `untilDate`), `RequiredRun`
(`fromDate` PK, `pilots`, `wsos` — each nullable, null meaning the run ends there) — organisation-owned, admin-written,
read by every member.

The SANS calendar uses this existing Setting table for ONE row: the global `sanscalendar` (its three day colours —
`yellowFrom`, `amberFrom`, `redFrom`; `data-schema.md`). The typed admin write `settings.sanscalendar` keeps this
row's permissions and Undo; members read it. *(The first calendar build's one `sansday:<ISO>` row per authored date and
its command `sans.day.set` went on 8 Oct 26 — the day's requirement and class are the three flying-plan tables above.
They never reached `main`.)* The two late cut-offs are values of the `rules` row, as every Logic rule is.
App change: **an absent row means "on the shipped standard"** — today's `null`
convention. The default is never written, so a later change to the standard is
picked up rather than frozen. Do not seed this table. (One case more: a `rules` row whose values are all back at the
standard stays while it holds who last changed one, `by` above — its `v` and `s` empty.)

### SchemaVersion

Owner: **Shell**. One row. The front end reads it at boot and refuses to run
against a store it does not understand (section 6). **One object, built 30 Sep 26** (`[DB-READINESS]` group A
phase 0, Astra R3-03 — `src/storage/schema.ts`): it replaced both the bare format number the browser stored and a
separate "already started" record, and it is how the app knows a store has STARTED — never by whether one
particular record happens to exist.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `stage` | int | yes | the migration stage the store is at (1–4) |
| `dataFormatVersion` | int | yes | the shape the records are in — 6 since 30 Sep 26, every record one row per thing (the fold, `src/storage/fold.ts`, converts a format-5 browser once at boot — the manifest complete with the Tracker's converter, group A phase 5b); 5 before. Reset and fold decisions compare THIS, never `stage` |
| `initialized` | bool | yes | the store has started — seeded (the demo), folded, or bootstrapped (an empty shared store's first admin, group A phase 5). An initialized store is never seeded; a wipe clears it |
| `appliedAt` | datetime | yes | when that format was applied |
| `minClient` | int | yes | the oldest front-end data format allowed to write (a build below it refuses to load) |

### User

Owner: **Shell**. The sign-in identity. **Separate from `Person`**, linked
to it — every account IS one callsign (owner, D166, 25 Sep 26).

| Field | Type | Req | Meaning |
|---|---|---|---|
| `signInName` | string | yes | the provider's principal name — the person's defence mail address (D165). Unique |
| `role` | choice `admin\|main` | yes | today's two roles |
| `personId` | ref Person | **yes** | the callsign the account belongs to (D166); one account per person (unique) |
| `enabled` | bool | yes | false = **suspended** (D280, D285 — the button "Suspend" / "Enable"; a man away). The account itself can be DELETED ("Delete account", D285) — always with his person (D287, built 27 Sep 26) |
| `suspendedBy` | choice (`po`) | no | the suspension a posting out made (overseas, D280), which "he's back" (Restore) enables — never one an admin made by hand; any hand Suspend / Enable clears it (27 Sep 26) |
| `seenFrom` | position | no | where the change history stood when the account was made — `(at, lineId)` in the stand-in, the `EditLog.seq` once assigned: still written, read by nothing on screen while "new" is out (D4585) (`[DRAFT-PENDING]`, Fable F6; a position since 30 Sep 26, F2-02) |
| `msId` | string (36) | no | **NEW 29 Dec 26, for the database step, not built** — Microsoft's fixed id of the account (the Entra object id). Empty until the first sign-in; from then on the account is known by it, never by email (D4534, D4770). Cleared, with `joinedAt`, only when an admin corrects a wrong work email (the agent's reading). Unique |
| `joinedAt` | datetime | no | **NEW 29 Dec 26, for the database step, not built** — when the account was joined to a Microsoft account. Joined once: with this set, the work email never opens the entry again, so a leaver's address given to someone else does not open the leaver's account (D4534); cleared only with `msId`, when a wrong work email is corrected |
| `createdAt` | datetime | no | when it was made (the platform's `createdon`) — at stage 1, two accounts stored for one person (two admins at once): the older is kept, the other dropped with a logged line, until your unique `personId` refuses the second (30 Sep 26) |
| `lastSignInAt` | datetime | no | (new) |
| `master` | bool | no | the master admin mark (multi-squadron batch 1, step 1 — D2191): an admin of every unit, the only one who makes a `Unit` or another master admin; changed only by its own command (`account.master`), by a master admin, never on his own account, one master admin always left — the server keeps these too. `role` stays the account's level in its HOME unit (`PersonHome`); rights in other units are `UnitGrant` rows. Only an account whose `role` is admin carries the mark: a master admin is never made a member while he holds it — "Saber is a master admin — take that off first" (D2260), the gate refusing the mark on any other row; in the member view the mark gives a member's level at home and View elsewhere (D2253) |
| `adminOf`, `adminFrom` | unit id, date | no | where and when the admin `role` was given (the sign-in kinds review's K3 — D2160: a man who moves squadron joins as a member): the role counts at home only in that squadron, only while his squadron has not changed since that day; absent — the squadron of his first `PersonHome` row, from always. Written only as his squadron of today, dated today, by the step that makes him an admin (the gate holds it); gone when the role is. The first admin named by "+ New squadron" arrives as its admin by his `UnitGrant.first` Plan (D2191, D2247) |
| `masterFrom` | date | no | the day the master admin mark was set (fix read 7, fault P, 19 Nov 26), cleared with it — read only by the bell's move-day test, so a mark set after a man's move — or on the move's own day: a move day counts only a mark held before that day began (fix read 8, fault D) — never brings back a bell line his move retired (D2218, D2223); never by the permissions; empty on a mark set before it: counts from always |
| `pidFrom` | date | no | the day the account was last linked to another person (fix read 10, fault D, 20 Nov 26) — read only by the bell's move-day test, as `masterFrom` is, so an admin's rights count from the later of their own day and this one: a sign-in re-linked to a man after his move never brings back a line his move retired; never by the permissions; empty on an account never re-linked |
| `adminAt`, `masterAt` | datetime | no | the MOMENTS the home admin role and the master mark began (multi-squadron batch 1's second half, plan §16 D1′, 22 Nov 26 — D2310, D2218): read only by the bell — a squadron's admin line (a posting's, its take-back's, a holiday's) shows only while its reader holds an admin right there by his account's own role, and only where that right began no later than the line, so a right taken and given back later brings none of the old lines back; written whenever the role becomes admin (or its record is written anew, or the account re-linked) and whenever the mark is set; unchanged otherwise; gone with the role and the mark; the commit gate wants now, unchanged, or none, a restore's replay putting back its image whole; empty on a row from before (from always, D56) |
| ~~`liveAt`~~ | — | — | **REMOVED 28 Nov 26 (U2 fix round 4, part 2 — his D2908).** It was the moment the sign-in last came back into force (U2 fix rounds 2 and 3), read only to rebuild who read a squadron's admin lines on a move day already past. A move's bell line now goes once, to the squadron's admins as they are at the moment it is sent (§11, the Notice row), so no past day is rebuilt and nothing reads it: the row writer no longer writes it and the commit gate no longer holds it. A stored row or an Undo step's image that still carries one loads without it and is refused by no rule; the next save of that row writes it out. No column for it in the database |
| `kept` | unit id → datetime | no | with the master mark only (§16 D1′a): made a master admin, each squadron he held Plan of then, with that Plan's own moment — for those squadrons his right counts from the Plan's start, and his bell's default for them reads on (the rest off, D2198); written by the door that sets the mark, gone with it; the gate wants each entry a Plan he held before that command |

**Kept apart at the database step (29 Dec 26; the way forward, `superpowers/plans/2026-12-28-database-way-forward.md`):** the records that say who may do what — `role`, `master`, `adminOf` and the fields that go with them, `enabled`, and every `UnitGrant` — go in tables that hold nothing else, so that at Microsoft those few tables could be given to admins alone if he decides so (today everybody has one and the same right, D4803). `msId` and `joinedAt` stay outside them: a member writes both at a first sign-in, and must never need a right to change his own account type.

The displayed name is the person's callsign, read live — a rename moves nothing (the one-identity rule).
Relationships: 1 `Person`; referenced by every `createdBy`/`updatedBy`.
From today: one row per account, `settings/account:<id>` (since 30 Sep 26 — it was the one `accounts` settings record), `state/accounts.ts` (`[ACCOUNTS]`, 26 Sep 26), managed on Admin → Users.
**No password is ever stored in this model — nor in the app today** (the two seeded demo sign-ins' passwords live in code
only). The auth provider owns credentials; this table maps a signed-in principal to a role and a person. **Two guards the
server keeps too:** at least one enabled admin always remains; an admin never changes his own account.

### AccessRecord — who should be in the Microsoft group (new 29 Dec 26, for the database step, not built)

Owner: **Shell**. One row a person (somebody deleted and added again gets a new row, the old one staying out): what the job that puts people into TALON's Microsoft group, and takes them out, works from (D4804, D4770; the IT guide, `superpowers/specs/2026-12-26-it-guide.md`, section 3 part E).

**It is a copy, on purpose, and named as one (D1580):** it says nothing the accounts do not, but for the job's own marks and the id it found. It is worked out from `User` in the same save as the change it belongs to, and never edited by itself. The reason: a job at Microsoft needs one plain row that says what should be so now, without knowing TALON's rules, and it must still be there after the account is gone.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `userId` | ref User | yes | whose; unique. The row stays when the account is deleted |
| `signInName` | string (≤ 113, Microsoft's longest sign-in name; to confirm at the step) | yes | the work email, used once, to find the person |
| `msId` | string (36) | no | Microsoft's fixed id, once known; from then on the job goes by it alone. Written by the job alone, never at a first sign-in; cleared by TALON only when a wrong work email is corrected, after the person it let in is taken out |
| `shouldBeIn` | bool | yes | in, or out: out when the account is archived, deleted or suspended, by a posting on its date too, and while somebody let in by a wrong work email is taken out. **Never erased, only set to out** |
| `askedAt` | datetime | yes | when the job was last asked to look; changing it starts the job |
| `state` | choice `waiting\|done\|not done\|refused` | yes | `waiting` is written by TALON with every change; the rest by the job, or `done` by an admin who changed the group by hand; what is waiting, not done or refused is shown to the admins (drawn for him first, D1625) |
| `stateAt`, `why` | datetime, string (≤ 200) | no | when, and the reason in plain words |

A role on it (`member` or `admin`) comes only if he decides that Microsoft gives admins a right of their own (the way forward, "His to decide", 1).
Relationships: 1 `User`. From today: nothing; made for every account at the move.

### AccessRequest

Owner: **Shell**. Someone signed in with his defence mail but on no list, asking for access (owner, D204, 26 Sep 26).

| Field | Type | Req | Meaning |
|---|---|---|---|
| `signInName` | string | yes | the principal who asked — from the sign-in, never typed. Unique while waiting |
| `callsign` | string (≤ 14) | yes | the displayed callsign/name he typed (D219, D222) — text only; it never claims a `Person` (the admin picks one on approval, or makes a new one from it) |
| `initials` | string (≤ 12) | no | what he typed — asked, never required (D225) |
| `seat` | choice `FCP\|RCP\|GND` | yes | pilot, WSO or personnel (D220) |
| `cat` | string | for aircrew | his CAT — one the seat may hold; none for personnel |
| `requestedAt` | datetime | yes | |
| `unit` | lookup → `Unit` | yes | the squadron he asks to join (batch 1's second half §5 — D2111, D2094): only an admin of it — its own, a Plan holder of it, a master admin — sees it, is told of it and answers it, at the door and the gate (§11, "8b"); approving with New person makes the new man that squadron's; a squadron a request names is never removed under it. One stored before has none and reads as the boot squadron's (D56) |

*(`seenBy` — the admins who had the waiting list on screen — left this table 30 Sep 26: two admins opening the list at
once each rewrote it. Each admin's own record is `AccessRequestSeen`, below — R3-04.)*

He asks for exactly what the admin's New person form asks (D214, `[ACCOUNTS-NEW-PERSON]`, 26 Sep 26). Approving either
links the `User` to a `Person` the admin picks on the roster, or — **New person** — creates the `Person` from what he gave,
with the admin's corrections, together with the `User`, removing the request in the same step; declining removes it. A
`User` added or renamed onto a waiting sign-in name answers (removes) its request too. The admin sees a count of waiting
requests on the Admin tab, and his bell lights until he has had the list on screen (a Teams message at the database step).
From today: one row per request, `settings/accessreq:<id>` (since 30 Sep 26 — it was the one `accessreqs` settings
record; the typed name field of 26 Sep 26 `[ACCOUNTS]` gave way to the initials — D219). While he waits he sees only the
waiting screen and Sign out: the admin's guest switch (`guestview` — people waiting read the published week) is removed
with the guest view (his D2239, 20 Nov 26), and a value an older build stored under it is read by nothing (D56). The
**members' switch** (`memberfile` — members may file duties and commitments for other people; on by default, D654) is a
`Setting`, which §11's `Input` row reads.

### AccessRequestSeen

Owner: **Shell**. New 30 Sep 26 (`[DB-READINESS]` group A phase 4.4 — Astra R3-04). Each admin's own record of the
waiting requests he has had on screen: his bell lights until he has seen every one (D216, D227 — each admin's bell is his
own). One row per admin, written only by him (own row — §11), removed with his `User`.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `userId` | ref User | yes | the admin — unique |
| `seenRequestIds` | JSON (ids of `AccessRequest`) | yes | the requests waiting when he last had the list on screen |

From today: `settings/reqseen:<accountId>`.

### Squadrons — one app, one database, many squadrons (his D1695, 5 Nov 26 — to design, [MULTI-SQN-DESIGN]; with D281, D282, D1100)

His direction, not yet designed: one app and one database for every squadron; each person given his home squadron when his
account is made; rights that may let him view other squadrons read only; a permanent transfer to another squadron when he
posts out (the Post out sheet's greyed "Transfer to Sqn"); and a day planned half in one squadron and half in another. For
the IT side: every record carries its squadron, and who may read or change another squadron's rows is the database's own
security (business units and security roles on Dataverse) — designed with him, with pictures, before the database step.
**The IT side's advice, 8 Nov 26:** manage it by app role — a column naming the squadron and the app's own rules stopping
one squadron editing another's; database-level rights are theirs and beyond our control. So the "database's own security"
above becomes the app's roles in the design ([MULTI-SQN-DESIGN]), and the column stays on every record.
**Designed and building since 17 Nov 26** (plan `docs/superpowers/plans/2026-11-17-multi-sqn-build-batches.md`). Step 1 of
batch 1 built the five tables below — `Unit`, `Place`, `UnitPlace`, `UnitGrant`, `PersonHome` — and `User.master`;
the squadron column on every unit's record comes with step 2. **One answer for a level, no fact stored twice:** an
account's level in a unit is its `User.role` in its HOME unit, the level of the `UnitGrant` that holds that day in
another (§11's `UnitGrant` row), admin everywhere for a master admin, otherwise none.
**Which unit owns what (step 2, 18 Nov 26 — D2184 R35, first half; D1695's column on every record):** every schedule
week and day (`ScheduleWeek.unit`, its days by their week), every issued version and its retraction (`Amendment`, by its
day's week), the planning calendar (`PlanningPuck`, `DayRemark`) and every unit setting (`Setting.unit` — `rules`, the
templates, the stores and cancel-reason lists, the flying plan's rows, Quals' columns, the members' switch)
names its unit. Two units keep the SAME week of dates apart: the week is unique by (`unit`, `weekStart`), a setting by
(`unit`, `key`). The community's records — `Person`, `Input`, `Notice`, `User`, `AccessRequest`, the
schema stamp and the unit tables themselves — carry none. The change log carries its unit too (the full check of batch 1,
18 Nov 26: a line is its squadron's, `u` on the row today — `data-schema.md` §The unit-qualified id). Today the unit rides in the record's id
(`u149@13/07/2026#2`, `u149@rules` — `data-schema.md` §The unit-qualified id); at the database step it becomes the
column. The commit gate already refuses a change to a unit's records by anyone without rights there (`state/perms.ts`
unitRecordViolation: an admin's command needs admin there; a member's needs to be at home there) — §11.

### Unit

Owner: **Shell**. New 17 Nov 26 (multi-squadron batch 1, step 1). A squadron (a detachment from batch 2). From today:
`settings/unit:<id>`, `state/units.ts`; the demo seeds 142 and 149 in memory.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | text | yes | `u` + base 36 (`u142`) — never a hyphen, a tilde or a dot, so it can sit inside a key that splits on them |
| `num` | text | yes | the number a person reads ("142"); letters and digits, at most 5 (D3330); unique |
| `kind` | choice `sqn` | yes | a squadron (a detachment's kind comes with batch 2) |
| `parent` | ref Unit | no | a detachment's squadron (batch 2) |
| `slot` | whole number, 1 to 9,999 | yes on every squadron made from 5 Dec 26 — the gate refuses a new squadron's row without one; absent only on a row saved before that day | its STARTING SLOT (the bell section's step BL1, 5 Dec 26 — his D2652 N2 b, D2731 Q3c): what the bell's starting colour for this squadron is read from, the same for everyone until a person picks his own (step BL2). Written once, when the squadron is made — the lowest slot no squadron holds; unique across squadrons; never changed after, and never taken off a row that carries it. The demo's 142 holds 1 and 149 holds 2 (in memory, as their rows are); a shared store's first squadron is written with 1 at its first boot. |

Made only by a master admin (`unit.add`, with its place and the admin given Plan of it — D2184, D4720); never removed while a place, a home or a
right that holds today names it.

**The starting slot (5 Dec 26, `state/units-model.ts slotsIn`, `nextSlot`, `slotBreach`; `state/sqncolour.ts`).** A
squadron's starting colour on the bell is never worked out from its number (two numbers cannot promise two colours, and
a colour ranked by number would shift the day a squadron with a lower number is made): it is read from `slot` — 1
orange `#F28C28`, 2 gold `#D4AF37`, 3 blue `#3B82F6` (his drawings' colours, D2638), then a hue stepped round the wheel
for each slot after — and no two slots of the allowed range, 1 to 9,999, give one colour: a slot takes the first of its
candidates no lower slot has (`state/sqncolour.ts`; fix round 1 of chat A282 — Astra's finding 2). **A row stored before `slot` was kept reads one by rule, with nothing written at load:** the rows
with none take, in the order of their ids, the lowest slots that no kept slot holds (a minted id begins with the
moment it was minted, so that is the order they were made; the stored data is demo data, D56). **It cannot shift
later:** the gate (§11, the `Unit` row) refuses any command after which a standing squadron would read another slot,
so a new squadron only ever takes a slot nobody reads; and **no command makes a row without one** — the doors write it,
and the gate refuses a new squadron's row with no slot and a kept slot taken off a standing row, a master admin's
hand-made command and another device's change alike (fix round 1 of chat A282, 5 Dec 26 — the Opus reader's finding 2:
until then the gate checked a slot only where one was written, a slotless row written beside a newer squadron read the
slot above it, and the Undo of that squadron's "+ New squadron", which would have moved it down, was refused for good).
So the only rows with none are those saved before 5 Dec 26: every squadron made since sits above the slots they read,
and none of them leaves the store (the "+ New squadron" that made one belongs to a session long ended). They are never
refused for having none — such a row may be rewritten and stay without, or be given the slot it reads. At the database
step: a column on the squadron's table, unique, set on insert, never updated.

### Place

Owner: **Shell**. New 17 Nov 26 (step 1). Where a unit is. From today: `settings/place:<id>`.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | text | yes | `p` + base 36 |
| `name` | text | yes | "Home base"; at most 60 characters |
| `tz` | text | yes | an IANA time zone ("Australia/Perth"). The GMT label is worked out for each date, never stored — it moves with summer time |

### UnitPlace

Owner: **Shell**. New 17 Nov 26 (step 1). A unit at a place from a date — its place's history. From today:
`settings/unitplace:<id>`.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | text | yes | `up` + base 36 |
| `unitId` | ref Unit | yes | the unit |
| `placeId` | ref Place | yes | where it is |
| `from` | date | yes | from this date on, until its next row; a move counts from the NEXT day (D2119); before a unit's first row, that row holds |

Written only by an admin OF that unit (or a master admin).

### UnitGrant

Owner: **Shell**. New 17 Nov 26 (step 1). A right in a unit that is NOT the account's home (D2094, D2160, D2184, D2191).
From today: `settings/grant:<id>`.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | text | yes | `g` + base 36 |
| `userId` | ref User | yes | the account |
| `unitId` | ref Unit | yes | the other unit; never his home unit |
| `level` | choice `admin|view` | yes | never "member" of another squadron; `view` offers that squadron's View-only Sched and Help alone (D2381), its medical inputs read there in full, as a member reads his own (D2387, D211) |
| `from` | date | no | the day it was given (fix read 7, fault P, 19 Nov 26) — read by the bell's move-day test, so a right given after a man's move — or on the move's own day: a move day counts only a right held before that day began (fix read 8, fault D) — never brings back a bell line his move retired (D2218, D2223); and, since the reshape's Piece B (21 Nov 26), by the permissions: the right holds from this day — or from the day its account was linked to its man, if later — until his squadron next changes (§11's `UnitGrant` row); empty on one saved before it: counts from always |
| `first` | bool | no | the Plan "+ New squadron" gives the admin picked there, who is not that squadron's own admin (D4720; the sign-in kinds review's K3, 21 Nov 26 — D2191): should he move there, he moves into that squadron as its admin, where this Plan held the day before he arrived; every other man who moves squadron joins as a member (D2160). Only on an `admin` row |
| `fromAt` | datetime | no | the MOMENT it became Plan (multi-squadron batch 1's second half, plan §16 D1′, 22 Nov 26 — D2310, D2218): read only by the bell, as `User.adminAt` is — a squadron's admin line shows only where the right began no later than it; written whenever the level becomes `admin`, kept while it stays so, none on a `view` row; the commit gate wants now, unchanged, or none, a restore's replay putting back its image whole (an Undo of the take-away brings its lines back); empty on one saved before (from always, D56) |

No end is stored: a right holds while its man stays in his squadron, one holding per account, unit and day, an ended row
kept beside any new one (D2203 — the rule, and who gives and takes, in §11's `UnitGrant` row). An `admin` grant ("Plan")
is given, raised, lowered or taken only by that squadron's own admins or a master admin who can still sign in, never by a
Plan holder of it (his D2626, D2730 Q10 — built at Admin → Users' step U2, 27 Nov 26, replacing the Plan audit's
master-only PA1, D2199, D2211), its admins told on the bell (§11's `Notice` row), and only on an admin's account; the same
right alone makes a man an admin of that squadron (D2730 Q8, D2806 — §11's `User` row); `first` is written only by "+ New
squadron" (§11's `UnitGrant` row);
View by an admin OF that unit — at home there, by Plan of it, or a master admin (D2191, D2201, D2241).

### PersonHome

Owner: **Shell**. New 17 Nov 26 (step 1). A person's home unit from a date. From today: `settings/home:<id>`.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | text | yes | `h` + base 36 |
| `personId` | ref Person | yes | the person |
| `unitId` | ref Unit | yes | his home unit |
| `from` | date | yes | from this date on; a change counts from the next day; before his first row, that row holds |

Written in the same step that makes the person (`person.add`, `account.addNew`, `access.approveNew` — the adder's own
unit by default, D2094), and by `home.set`; only by an admin OF the unit named, before and after. The transfer (Post out
→ Transfer to Sqn) moves it on its date (batch 4).

### Notice

Owner: **Scheduler**. New 12 Oct 26 (the one-rule build's step 7 — owner D755 (3), D760, D769). A line of a person's
bell: someone else changed an input he is in. One row a person told, written INSIDE the change that owes it — in the
same transaction as the `Input` row it names — never updated; removed only when its maker undoes that change.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `id` | text | yes | the notice — unique |
| `to` | ref Person | yes | the person told |
| `by` | ref Person | no | who made the change; empty where the app did (a posting run on its date, a delete; a posting's own line, `[POSTOUT-RUN-NOTICE]` — D1547: nobody is named as its setter) |
| `at` | datetime | yes | when |
| `inputId` | text (an `Input` id) | yes | the input — NOT a foreign key that cascades: the input may since be deleted, and the notice ("Deleted") must stay (`iid` today); empty for a line about no input (a holiday, the Leave War, a posting out) |
| `name` | text | yes | what the input was called when it changed — its title, else its kind |
| `day` | date | yes | its first day then |
| `what` | JSON | yes | what happened, as a list of parts — never a sentence (the app writes the words, so they can change and a renamed person reads by today's callsign): the kinds are listed in `data-schema.md` §The bell's notices |
| `unit` | ref Unit | no | `u` today — the squadron the line is of (batch 1's second half, §7 item 1): an input's line its input's squadron, a war line its war's, a posting's or its take-back's the posting's, a holiday's the holiday's. The commit gate refuses a new line whose stamp is not the squadron the command acts in, and a line rewritten to another (`state/perms.ts lineStampWrong`, `lineRewritten`; the posting pass's own section asks the posting's squadron). Absent on a line stored before (D56): read as its reader's home |
| `filerUnits` | JSON (text list of `Unit` ids) | no | `fu` today — present only on an input's line to someone told ONLY as its filer (named in the input neither before nor after the change): the squadrons his telling was judged by (each named man's home on each of the input's days — fix read 7, fault Q, his D2225 — or the input's own where it names nobody; the before and after images each read alone, its own men on its own days — fix read 14, item B), only those he was told through: his home while he has not moved since the input was filed, one he holds a right in (the master admin mark, a Plan grant), or — once moved — his home today where he is its admin (fix read 13, item C, his D2228, 20 Nov 26: "that man's admin" again). His move retires the line by this alone, never by the input as it stands later; the commit gate requires it, exact, on such a line and refuses it on a named man's (fix read 6, fault C, 19 Nov 26 — his D2223, D2218) |

**A posting out that ran (5 Nov 26, `[POSTOUT-RUN-NOTICE]` — D1546, D1547, D1690, D1691):** one row an admin who can sign in, `what` = `[{ k: 'po', who, o, acct? }]`, `name` his callsign then, `day` the posting's date — written by the posting pass in its own changeset, never by a person, and kept as the record. A posting with no outcome writes no row: its line is worked out from `LeavePersonProfile` for fourteen days after its date (at the database step a scheduled flow beside the pass may write it instead). **Taken back (5 Nov 26, `[NOTICE-UNDO-RETRACT]` step 1 — D1693, D1699):** the posting sheet's "Undo post out" (the `lw.postout` command) deletes each admin's row about that posting and, for an admin who had read his (`NoticeSeen`), creates one `[{ k: 'poback', who, o, acct? }]` row by the admin who pressed it, never to him. **A SANS man's own line taken back (23 Nov 26 — D2338 with D1693, D1699, D1710):** his worked-out line of planned days with nothing filed is never a row; when his SANS posting is taken back, or changed on its sheet — run or not yet run (D2340) — the same `lw.postout` command creates one `[{ k: 'sansback', days, hid? }]` row to him, by the admin who pressed it, `day` the posting's date: `days` the line's days, struck, where he had READ it; `hid` his filed SANS availability the change hid (D2341), read or not; neither, no row (`leavewar/sansunfiled.ts sansTakeBack`, `state/notices.ts noticeSansBack`). Only a change of his posting, or its verified Undo or Redo, deletes that row (chat 154).

**A man's SANS change line (24 Nov 26 — D2391, D2394):** one row to the man, `what` = `[{ k: 'sansback', days, hid?, how, to?, back?, over?, kept?, again?, ref?, ended? }]` (`docs/data-schema.md` §The bell's notices), written inside the command that changed his SANS posting or unticked him on Quals — or inside an admin's Undo of a SANS tick he put on (the four reads of 0eaacc411, Fable's F2), which the Redo after it takes back: gone while he has not read it, struck "taken back" once he has (round 2 of the reads of f73602f9f) — by the admin who did it, and only as that change owes it, always saying what changed (`how`) and whether it ended his SANS (`ended`) exactly — an Undo's take-back and a Redo's copy (`back` / `again`, each `ref` the line) only as a follow-up of that Undo or Redo (`leavewar/sync.ts followUpsOwed`, by his read record as saved); taken away only by the verified Undo or Redo of the step that holds it, or by the Redo that follows the Undo which wrote it (`Notice` in §11; `state/perms.ts` asks `leavewar/sansunfiled.ts sansBackCovered`, `sansBackEraseViolation`, `SANS_UNDO_TOLD`). **No planning mark beside it any more (his D2560, 24 Nov 26):** each day he was newly put on once carried a `Setting` row, `settings/sansplan:<pid>:<iso>`, a stamp the app wrote; it is gone, with its permission checks. His reminder, once read, lights again only for a day not in it when he read it, and that is read from his own `NoticeSeen` row — the reminder's id names its days, and his reads of it are kept, one id a reminder naming every day he has seen — so the database step needs no table for it.
Read by `to` only (§11). No retention rule yet — every notice is kept; the organisation's rule decides at the database
step (`OUTSTANDING.md` `[NOTICE-RETENTION]`). From today: `notices/<id>`.

**A second kind of notice in the same table (`[OIL-ASK-NOTIFY]`, 13 Oct 26 — D780, D783 (6)):** a working day made a
public holiday, with inputs on it that now need an OIL answer, writes ONE row to each scheduler (every account that is
an admin, switched on, tied to a person — the one who made the holiday too). Its `input` is EMPTY (it is about no one
input), `name` is the holiday's own name ('' where it has none — the preset's word is not a name), `day` its first day, and `what` is one part `{ k: 'oilhol', a, b }` — the run of
dates. It stores NO count: how many inputs are still unanswered is read live, and a row with none left is simply not
shown. Written inside the Leave War command that made the day a holiday (its Undo removes the rows, its Redo returns
them). No new table, no new column; `input` must allow empty.

**A third kind — the Leave War's own lines (the overhaul's M4, 27 Oct 26 — D1142, D1214, D1216, D1422).** About no one input
(`input` empty), `name` "Your leave" or "Leave War": a decision on a member's leave (approved, refused, back to pending,
put back to a bid, moved, deleted, added already approved, his pending bid moved or deleted by an admin), bidding opened or
closed on a stretch (to everyone on the war with a sign-in but the admin who did it), and "… taken back" after an admin's
Undo of a line its member had read. Written inside the war's own command by an ADMIN — his decide, move, delete, place
and open-dates commands; a member's own war command writes none (his change to his own row tells nobody) — and the "taken
back" lines by a follow-up command of their own after the Undo or Redo has landed (`lw.notice`), never an Undo step. A
line that bidding "closed · its dates ended" is not stored: each person's bell works it out from the periods once the date
has passed (at the database step a scheduled flow may write it instead — for the IT side). The kinds of `what` are in
`data-schema.md` §The bell's notices. **And on an input's own line,** a part naming the pending bid that input replaced
("You were added · replaces your LL bid").

### NoticeSeen

Owner: **Scheduler**. New 12 Oct 26, with `Notice`. Which of his notices a person has read — its OWN row, so that
reading never writes to a `Notice` (a notice is part of its maker's Undo step; a reader's write to it would refuse that
Undo — D148). One row per person, written only by him (own row — §11).

| Field | Type | Req | Meaning |
|---|---|---|---|
| `personId` | ref Person | yes | the reader — unique |
| `upTo` | datetime | yes | a floor: every notice made at or before this is read. The app does not move it today (0); it is for a retention sweep, which would raise it and drop the swept ids |
| `ids` | JSON (ids of `Notice`) | yes | the notices he has read after `upTo` — one for a tap on a line, every one of his for "Mark all read". By id, never by time: a notice put back by its maker's Redo carries its first time and must still be new to him |

From today: `settings/noticeseen:<pid>`.

### Layout

Owner: **Tracker**. The drawn geometry of one chart.

| Field | Type | Req | Meaning |
|---|---|---|---|
| `syllabusId` | ref Syllabus | yes | Unique — one layout per chart |
| `geometry` | JSON | yes | box positions, lines, fonts; includes each event's `_b` |

Relationships: 1–1 `Syllabus`.
From today: `charts.layouts[name]`.
App change: none. The clearest case for a JSON column — the app reads and
writes the whole layout as one unit, and nothing outside it queries inside.
**Size (measured 1 Oct 26 on the four shipped charts, for the IT side's question):** the largest drawing is about 33,200
characters of JSON and the largest chart's events (212 events, 285 links — the `Syllabus` row's JSON at stage 1) about
21,300; a multi-line text column's documented ceiling is 1,048,576 characters.

## 4. Relationship diagram

```mermaid
erDiagram
    PERSON ||--o| USER : "signs in as"
    PERSON ||--o{ QUALMARK : holds
    PERSON ||--o{ ENROLMENT : "enrolled by"
    PERSON ||--o{ INPUT : files
    PERSON ||--o{ LEAVEBID : bids
    PERSON ||--o{ LEAVELEDGER : "credited on"
    PERSON ||--o{ SORTIE : "seated in"
    PERSON ||--o{ DUTYROW : mans
    PERSON ||--o{ SIMROW : crews
    PERSON ||--o{ ROWPERSON : "listed as"
    PERSON ||--o{ ISSUEDSIGNOFF : signs
    PERSON ||--o| LEAVEPERSONPROFILE : "known to Leave War as"

    COURSE ||--o{ ENROLMENT : has
    COURSE ||--o{ COURSEPLAN : paced_by
    SYLLABUS ||--o{ TRAININGEVENT : contains
    SYLLABUS ||--|| LAYOUT : "drawn as"
    SYLLABUS ||--o{ ENROLMENT : "followed by"
    TRAININGEVENT ||--o{ TRAININGEVENT : "prerequisite of"
    ENROLMENT ||--o{ ATTEMPT : records
    ENROLMENT ||--o| COURSEPLAN : plans
    TRAININGEVENT ||--o{ ATTEMPT : "attempted in"

    SCHEDULEWEEK ||--o{ SCHEDULEDAY : holds
    SCHEDULEWEEK |o--o{ EDITLOG : "edited in"
    SCHEDULEDAY ||--o{ DAYDRAFT : "drafted as"
    SCHEDULEDAY ||--o{ AMENDMENT : "issued as"
    AMENDMENT ||--o{ ISSUEDSIGNOFF : "signed by"
    AMENDMENT ||--o| AMENDMENTRETRACTION : "withdrawn by"
    SCHEDULEDAY ||--o{ WAVE : flies
    SCHEDULEDAY ||--o{ DUTYBLOCK : mans
    SCHEDULEDAY ||--o{ SIMROW : simulates
    SCHEDULEDAY ||--o{ PROGRAMMEROW : programmes
    WAVE ||--o{ FORMATION : "made of"
    FORMATION ||--o{ SORTIE : seats
    DUTYBLOCK ||--o{ DUTYROW : rows
    DUTYROW ||--o{ ROWPERSON : overflow
    SIMROW ||--o{ ROWPERSON : "pax / who / overflow"
    PROGRAMMEROW ||--o{ ROWPERSON : "who / overflow"
    AMENDMENT |o--o{ SORTIE : "last issued"

    INPUTTYPE ||--o{ INPUT : "typed as"
    INPUT ||--o{ INPUTATTACHMENT : has
    ATTACHMENT ||--o{ INPUTATTACHMENT : "attached by"
    INPUT ||--o| PROGRAMMEROW : "landed as"
    LEAVEWAR |o--o{ INPUT : "approved in"
    LEAVEWAR ||--o{ LEAVEBID : covers
    USER |o--o{ EDITLOG : wrote
```

Read the arrows with the entity tables, not the other way round. Five were
corrected in the review pass: `Input`–`Attachment` is many-to-many through
`InputAttachment`, not one-to-many; `EditLog.weekId` and `EditLog.byUserId`
are nullable, so those parents are optional; one `Input` spans several days
and (before [ARCH-STACK] step 4) mirrored onto several `LeaveBid` rows —
that mirror is gone, the war reads the Input; `InputType` and
`Person`–`Signoff` (`signedByPersonId`) were missing. `AMENDMENT` "last
issued" stands for every row table's `changedFrom`; `SORTIE` is drawn as the
example.

Four entities are left off the diagram for readability and hang off it
simply: `QUALIFICATION` (parent of `QUALMARK`), `LEAVEOPENING` and
`LEAVECOUNTER` (beside `LEAVELEDGER`), and `SETTING` and `SCHEMAVERSION` (no
relationships). `PROGRESSIONSUMMARY` is a view over `ATTEMPT` and is not a
table.

## 5. Mapping — today's records to the target

One row per record in the as-is map, including each of the three storage
worlds' keys. **Read it as a FIELD MAP for the adapter, not a data move (29 Sep 26 — D54, D56, D120): no stored
record crosses into the shared store — the demo data is wiped — except his Tracker charts, by Export → wipe → Import.**
The "migration notes" say how each shape maps, should a record ever need converting.

| Today (record / key) | Target entity | Migration note |
|---|---|---|
| `raptor:people/all` — `PEOPLE[id]` | `Person` + `QualMark` | One row per person; mint a guid and keep the old handle as `legacyKey`. Granted marks (`tf`, `sched`, `scDay`, `scNight`, `daar`, `naar`, `sxo`, `san`, and Management's `mgmt` — D1502, D1510) become QualMark rows. `quals` is **not** migrated — it stays derived at boot |
| `raptor:inputs/all` — `INPUTS[]` | `Input` (+ `InputAttachment`) | One row per `iid`. Convert `date`/`endDate`/`yr` to ISO at the door; resolve a literal `mod: 'now'` to the import instant. `lw` (a war id) becomes the `leaveWarId` lookup, preserved verbatim. `docId`/`docIds` become link rows |
| `raptor:weeks/<dd-mm-yyyy>` — the `weekStashSnap()` week (`d`, the `SCHED` short fields, `wo`; `un` until 30 Sep 26) — stored since 30 Sep 26 as `weeks/<wk>`, `weeks/<wk>#<di>`, `weeks/<wk>:is:<verId>~<n>`, `weeks/<wk>:rx:<verId>~<n>` (`state/weekrows.ts`) | `ScheduleWeek` + seven `ScheduleDay` (+ `Amendment`, `AmendmentRetraction`) | Stage 1 (29 Sep 26, D355; revised after the red team): split by day — the week row keeps the format stamps, each day's row takes the day and every field that names it, free (owned by the free team); `un` and the input marks are worked out on read, not stored (section 3, ScheduleWeek, lists every field). Stage 2: expand each day into the ScheduleRow family and empty its snapshot. *(Before 29 Sep 26: one week row, snapshot as-is — the archive, `docs/archive/data-model-2026-09-29.md`.)* |
| `SCHED.als[]`, `SCHED.retired` (inside the week) | `Amendment` (+ `IssuedSignoff`) | Split out at stage 1: one row per issuance of one day, a retracted one kept with `retractedAt`, a same-label reissue its own row (`reissue`) — section 3 |
| `SCHED.sign`, `SCHED.signBind` | the working sign-offs inside each `ScheduleDay` snapshot (stage 1), `WorkingSignoff` (stage 2); `IssuedSignoff` for each issued version | 29 Sep 26: no week-scoped `Signoff` table — the working names and what they signed are the day's, the issued ones belong to their `Amendment` (section 3, Sign-offs) |
| `SCHED.dayOK` / `cur` / `orig` | inside each `ScheduleDay` snapshot (stage 1, D355) → `ScheduleDay.approved` / `shownAmendmentId` / `original` (stage 2) | Day-level state, never on a sign-off row |
| `SCHED.pending` / `changes` / `added` / `drafts` / `curDraft` | inside the snapshot (stage 1) → row `pendingSince` / `changedFrom`, `DayDraft` (stage 2) | `changes[key] = n` is the AL that issued the key; it resolves to a `changedFrom` lookup |
| `raptor:plan/all` — `PLANPUCKS`, `DAYRMK` | `PlanningPuck`, `DayRemark` (29 Sep 26 — never inside a day row: the planning calendar is written on any date, with no day held — Fable 1) | One global record today; one `PlanningPuck` per entry, one `DayRemark` per date — own rows from stage 1 |
| `ELOG.rows` — one row per line, `settings/elog:<lineId>` (since 30 Sep 26; the one settings key `elog` before), and each person's `settings/seen:<pid>` (the one `changeseen` before) | `EditLog`, `EditLogSeen` | Nothing to migrate — demo data, cleared (D56); the table starts empty. Decide retention first. Field map: the row as stored, `lineId` kept; `seq` yours (store-assigned) |
| `settings/account:<id>`, `settings/accessreq:<id>`, `settings/reqseen:<accountId>` (since 30 Sep 26; the one `accounts` / `accessreqs` records before) | `User`, `AccessRequest`, `AccessRequestSeen` | Not migrated — the demo accounts are wiped (D56); the first admin is the bootstrap (group A phase 5). Field map: one row each, as stored |
| `notices/<id>` — `NOTICES` (the bell's notices), and each person's `settings/noticeseen:<pid>` (12 Oct 26) | `Notice`, `NoticeSeen` | Nothing to migrate — demo data, cleared before the database (D56) |
| `raptor:settings/*` — `daytpl`, `wavetpl`, `wavehide`, `wavedefault`, `dutytpl`, `cxreasons`, `lookahead`, `secdefault`, `stores`, `rules` | `Setting` | One row per key, value verbatim. **Do not write a row for a key that is on the shipped standard** — absent still means default (but keep a `rules` row that holds only `by`, who last changed a setting — §Setting) |
| `raptor:settings/qualcols` | `Qualification` + `Setting` | The column list becomes rows — a GUID each, `k` kept as `key` — so `QualMark` can key off the id; display flags travel with each column |
| IndexedDB `raptor-docs` + `docBackend` map | `Attachment` + shared file store | Bytes to the file store, metadata to the row. Ids are already globally unique (`doc-`+UUID). A pre-drawer browser holds `docId`s with no bytes — import them as "no document on file", never fabricate |
| `ACCOUNTS`, `SESSION`, `ME`, `USERS[]` (code) | `User` | Not migrated — replaced by the auth provider at stage 4. Map each new principal to a `Person` on first sign-in |
| `raptor:leavewar/wars` | `LeaveWar` + `LeaveBid` | One `LeaveWar` per war; explode `recs` into one `LeaveBid` per stored record (several may share a person/date), `sortIndex` from each list's order (the wars' from theirs). Approved leave is already an `Input` — nothing to convert. *(The app does this itself since 30 Sep 26 — the fold, `leavewar/state/store.ts leavewarConverter`, into the rows of `[DB-READINESS]` group A, phase 3; the same for the four rows below)* |
| `raptor:leavewar/openings` | `LeaveOpening` | One row per (person, counter). *(M5a, 28 Oct 26: only OIL's are still written or read as numbers; the other counters' stop being written — the typed figures are `LeaveBalance`, next row — and an old one is read once as a figure never typed, demo data, D56.)* |
| `raptor:leavewar/bal:<pid>:<kind>` (M5a — the app stores it as a row of its own, never inside `openings`), `raptor:leavewar/grade:<pid>`, `raptor:settings/lwseen:<pid>` | `LeaveBalance`, `LeaveGrade`, `LeaveSeen` | Nothing to migrate (new in M5a, 28 Oct 26; the old openings of the leave kinds are demo data, cleared — D56). One row each, uniqueness (`personId`, `kind`) / `personId` / `personId`; field map in §3 "LeaveBalance, LeaveGrade, LeaveSeen". The grades list and the lock are two fields of the `lw.config` record → `Setting` (below) |
| `raptor:leavewar/ledger` | `LeaveLedger` | One row per `LedgerEntry`. The OIL ledger stays derived |
| `raptor:leavewar/oilpolicy`, `eventdefs`, `manningdefs`, `groupdefs`, `grouppriority`, `grouppriocustom`, `groupcolors`, `figorder`, `rosterorder`, `manningorder`, `manninghidden`, `fighidden`, `eventrows`, `showsans`, `reqnames`, `grades`, `ballock`, `current` | `Setting` (scope `leavewar`) | Preferences and definitions, value verbatim, absent = default. **`manningorder` is an ordered list of row keys: counter ids, and — once a counter stands among or below them (D674, 8 Oct 26) — the four fixed rows' tokens `@req-p`, `@req-w`, `@avail-p`, `@avail-w`; a list without the tokens means "these counters, then the four".** **`manningdefs` absent = NO counters** (D669, 8 Oct 26 — a squadron makes its own; there is no built-in set to seed a new squadron's table with). `manninghidden` is carried but no longer used (the eye that hid a count row became a delete cross) — it need not be given a column. **The two Available rows in `manningdefs` (`availp`, `availw`) may carry `points` `{amber?, red}` — their amber and red points, each a number plus or minus that day's Required (D1190, D1191, D1202), absent = red under Required, no amber; `reqnames` is `{p?, w?}`, the Required rows' names where renamed (D1193), absent = "Required P" / "Required W"** (`docs/data-schema.md` has both in full). |
| `raptor:leavewar/perslabels` | `LeavePersonProfile.label` | One profile row per labelled person |
| `raptor:leavewar/personedits` | — *(D461, 30 Sep 26: dropped whole — the war's Edit person is removed)* — was `LeavePersonProfile.band`; `Person.sxo` | `band` to the profile; `sxo` folds onto the person row; the `seat` override is **dropped** (the person's seat is the seat). The override record disappears |
| `raptor:leavewar/postouts` | `LeavePersonProfile.fromDate` / `toDate` / `poOutcome` / `poDone`, and his earlier stints (`past` — `[ONE-DOOR]`, D320: a child table of `{ fromDate, toDate }` rows, closed, in order, never overlapping) | An entry exists while either date is set or he has an earlier stint; a profile row is created for each. An old entry with only `poArchive` reads `true` → `overseas`, `false` → `none` (the app reads it so today) |
| `raptor:tracker/v3:master:chart:<id>` (since 30 Sep 26 — one row per chart, `[DB-READINESS]` group A phase 5b; it replaced `v3:master:syls`, `sylcat`, `sylorder`, `sylhidden`, `syltomb`) | `Syllabus` (+ `TrainingEvent`, `EventPrerequisite` at stage 2) | One row per chart: `name`, `ord` → `sortIndex`, `base` → `isBuiltIn`, `hidden`, `tomb` → `tombstoned`; its events JSON on the row at stage 1 (`def`), one event per row at stage 2 — `prereqs` strings resolve to event ids within the same syllabus |
| `raptor:tracker/v3:master:info:<sylId>:<ball>` (since 30 Sep 26 — one row per chart and ball; it replaced `v3:master:eventinfo`, per chart since D126; the old one-table `v3:eventinfo` is a converted backup) | `TrainingEvent.name` / `format` / `hours` | Merge each ball's row into that chart's event over the shipped wording; parse `hrs` to a number, refuse and report anything that will not parse |
| `raptor:tracker/v3:lay` | `Layout` | One row per chart, geometry JSON verbatim (including each event's `_b`) |
| `raptor:tracker/v3:master:course:<id>` (since 30 Sep 26 — one row per course; it replaced `v3:courses` and `v3:delcourses`) | `Course` | One row each; `ord` → `sortIndex`; `deleted: true` → `archived` |
| `raptor:tracker/v3:<course>:<syl>:enr:<id>` (since 30 Sep 26 — one row per enrolment; it replaced `v3:<course>:<syl>:roster`) | `Enrolment` | One row each; `ord` → `sortIndex`, `pid` → `personId`, `name` → `studentName`; `goneKept` (a deleted man who had finished: his place there is closed, D981) → a yes/no |
| `raptor:tracker/v3:links` (this branch) | `Enrolment.personId` | The links record **disappears** into the column. A student with no link imports with a null `personId` |
| `…:marks` — `{ g, f, fd[], d, by?, at? }` | `Attempt` (+ the `ProgressionSummary` view) | One `applySummary` call per mark: the `d` date becomes one `pass` attempt carrying `g`; each `fd` entry a `fail` attempt; a `null` `fd` entry an attempt with no date and `dateUnknown`, reported. `by`/`at` stamp every row the mark yields |
| `…:dates` — `lastSyll`, `lastCurr`, `downDays`, `upchit` | `Enrolment` | Straight column copy; the `by`/`at` stamps become `lastEditedBy`/`lastEditedAt`. `downDays` and `upchit` are dropped (D1002 — nothing writes them since 18 Oct 26; demo data, D56) |
| `…:plan`, `…:pace`, `…:lulls` | `CoursePlan` | Course-wide plan as the row with a null `enrolmentId`; per-student pace and lulls on the enrolment's row; `pace.courseStart` → `courseStartDate` (D1003) |
| `raptor:tracker/v3:seedstamp` | — | Dropped. It marks a demo seed, which never reaches the shared store |
| `ocuLocal:*` (last course, last crew member) | — | **Stays per browser.** A view preference, deliberately outside the shared prefix; it must not be migrated |

## 6. Migration recipe

The stages match the storage-seam design, so each one is a backend change
behind the existing door rather than a rewrite above it.

| Stage | What lands | What it lets the squadron do | Rollback |
|---|---|---|---|
| **1 — whole-record JSON tables** | The tables of section 5 in their simplest form: `Person`, `Input`, `ScheduleWeek` with one `ScheduleDay` snapshot row per day carrying its lock, `PlanningPuck`, `DayRemark`, `ChangeBatch`, `TakeOverRequest`, `AmendmentRetraction` (29 Sep 26, D355, D450 — the day lock, the change log and the 30-second check of section 9 land with this stage), `Amendment`, `IssuedSignoff`, `EditLog`, `Setting`, `Attachment` metadata, `LeaveWar`, `Course`, `Enrolment`, `Syllabus`, `TrainingEvent`, `Layout`, `CoursePlan`, `SchemaVersion` (the Tracker's since 30 Sep 26 one row per course, enrolment, chart and ball's details — `[DB-READINESS]` group A phase 5b, D462). One record in, one row out. The app's own records ARE the rows *(corrected 30 Sep 26 — `[DB-READINESS]` group A, plan §2.1, both reviewers: the **row fan-out backend** once described here — a `FanOutBackend` behind the postman splitting `people/all`, `inputs/all` and `plan/all` into rows and re-joining them on `loadAll` — is NOT built)*: each stored record is one row of one table, written from the command stream through ONE mapper (`src/state/rowmap.ts`), one changeset per command (section 3, What the adapter writes; D355), so the adapter is a thin, stateless mapping | One shared copy of the squadron's data instead of one per browser. Everyone sees the same roster, the same weeks, the same charts, from any machine. A real backup | Point the front end back at the browser backend; export the rows to the whole-record shapes with the same fan-out run in reverse. No data shape has changed, so nothing is lost |
| **2 — stable row ids** | The ScheduleRow family; Tracker students re-keyed by `Enrolment.id` rather than by typed name; `Attempt` rows behind the mark summary; slot keys become derived addresses; `EditLog.rowId` starts being written. **Each `ScheduleDay.snapshot` stays as a read-only shadow for one release**: the rows are the record, the column is rewritten from them on every write and compared at boot, and it is emptied only in the release after | Two people can edit different rows of the same day without overwriting each other. A renamed course or student stops moving storage keys. Progression history becomes real data, not a count | The shadow column IS the rollback: set `SchemaVersion.stage` back to 1 and the stage-1 build reads the snapshot it always did. `Attempt` rows fold back to a summary through the `ProgressionSummary` view |
| **3 — live-ish sync** | *(29 Sep 26: the incoming side, the change log and the 30-second check moved to stage 1 — D356, section 9; what follows is kept for the stage's other parts.)* The backend contract gains `since(changeSeq)`; the postman gains an incoming side (poll with backoff, one catch-up on return); records reach the whiteboard as per-change deltas; row ownership decides what may be reconciled away. **Dual-write for the whole stage**: every write goes to the rows *and* to the change feed's table, and a nightly job proves the feed replays to the rows | The programme updates on screen while someone else edits it. Presence rides the same poll. This is the stage the "live data updates" half of the recommendation refers to | Switch the incoming side off (a flag); the rows are complete without the feed because of the dual-write, and the stage-2 build reads them unchanged |
| **4 — Dataverse adapter and sign-in** | One new backend passing the existing `contractTests`, plus Microsoft sign-in feeding `HOOKS.whoami()` and the `User` table | Squadron accounts, real names on every edit and sign-off, and the platform's own audit, backup and reporting | Sign-in and storage are separate flags: either can go back to the previous provider alone. `User` rows are recreated on first sign-in, so dropping them loses nothing |

**The boot check.** Every build carries the stage it was written for. At
boot the front end reads the one `SchemaVersion` row and compares: a store
ahead of the build — a later stage, a later `dataFormatVersion`, or a `minClient` above it — refuses to load (built
30 Sep 26: "RAPTOR has been updated — reload to get the latest version", nothing written), a store behind it runs the pending migration only when the signed-in
role is admin and the build says so, and a missing row is an empty store at
stage 1. This is what makes each rollback above a change of flag rather than
a restore from backup.

The Tracker's own move is already rehearsed: **Export with both boxes ticked
→ wipe → Import, answer yes.** The export file is a format, not a store, and
it now carries the `links` block alongside charts and students, so the person
links survive the round trip.
**His charts, syllabi and every ball's typed details are his own work and are kept (D464, 30 Sep 26):** no change
may wipe them without putting them back, and one that would is told to him first, so he can export a copy.

## 7. Multi-user rules the database must own

From the 9 Sep 26 stress test in the storage-seam design, which drove the real
seam against a faked network database. Each is a database-stage requirement,
not a bug in what ships today.

| Rule | Requirement |
|---|---|
| Write-verify | A network store can ack a write that never durably landed, or lose the ack; a later retry of a lost-ack write can resurrect a stale value over a newer one. Confirm every write by version/ETag or read-back. Never report "saved" on the transport's success alone |
| Per-row writes for the big blobs | `inputs/all`, `people/all` and `leavewar/wars` are one record each today; two people editing unrelated rows clobber each other whole-record. *(Built 30 Sep 26 for the requests, the roster and the planning calendar — `[DB-READINESS]` group A, phase 2: one row each, written from the command that changed it; and for the war — phase 3: a war, each of its records, each ledger entry, each opening and each man's profile one row, two people bidding on one war both kept.)* `LeaveWar` is the largest surface. Per-row writes (or a field-level merge) are mandatory before two people share the store. **The same for a week of the programme (29 Sep 26, D355):** saved one row per day, so two schedulers on two days of one week never write the same row (section 9, the day lock) |
| Ownership before incoming sync | Today's reconcile deletes every `weeks/*` record nothing local backs — correct for one browser, destructive against a shared store. Whole-collection ownership assumptions must be replaced by `ownedBy` / row-level rules **before the first shared release** (29 Sep 26, Fable 6 — was "before stage 3"; the 30-second check comes with stage 1, D356): the reconcile never removes a store row; a week is removed only by Admin → Data, as a tombstone, by an admin holding all seven of its days |
| Boot timeout and all-or-nothing hydrate | The boot gate awaits one load with no timeout: a hung network load blanks the app, and a partial load half-hydrates — the hydrated flag latches on one record and can re-seed the demo world over real data. Needs a timeout, a loading state, and a hydrate that is all or nothing |
| Never seed demo data into the shared store | An empty store on first boot must stay empty. The demo roster, days and inputs are test fixtures, not a seed for the squadron's database |
| Referential integrity across the seams | Two of them: the text records reference attachment ids held in a **separate file store**, and cross-key operations (a rename does delete-old + put-new) have no transaction today. The database layer owns both — a foreign key to `Attachment`, and a real transaction around multi-row operations |
| A wedged record must not poison the rest | A never-settling write times out and retries rather than blocking later edits to that record; save status is per record, so one stuck row does not report the whole app as unsaved |
| No legacy import into the shared store | **Corrected 29 Sep 26 (D54, D56, D120 — it read "runs once for the shared store"):** the shared store starts EMPTY; the demo data is wiped, and no stored data is imported by code. The legacy-key import (`sqn142_*`, `leavewar:*`, `ocu:*`) runs only against a browser's own storage and never against the shared store. The one thing that crosses is his hand-drawn Tracker charts, which he moves himself by the app's Export → wipe → Import (section 6, last paragraph) |

## 8. Ownership and the API boundary

The rule from `docs/architecture-direction.md` §3, applied table by table.
**A table is owned by exactly one module, which is the only writer.** Shared
tables are owned by the shell. Another module reads them through the API,
never joins to them in its own queries. A cross-module derivation is
*derived* by the owning module from the change feed (section 9), never
written into another module's table — the same rule the Leave War sync
already follows in the browser (compute the desired state, write only your
own side of the difference).

| Owner (the only writer) | Tables | Read by | Written through |
|---|---|---|---|
| **Shell** | `Person`, `User`, `AccessRecord` (at the database step), `Qualification`, `QualMark`, `Setting`, `SchemaVersion` | every module | one shell function per table — `Person` through the people writer the Quals page already uses (`persistPeople` today); a module that needs a person changed calls it, never the table |
| **Scheduler** | `ScheduleWeek`, `ScheduleDay`, `DayDraft`, `Wave`, `Formation`, `Sortie`, `DutyBlock`, `DutyRow`, `SimRow`, `ProgrammeRow`, `RowPerson`, `Input`, `InputType`, `InputAttachment`, `Attachment`, `Amendment`, `AmendmentRetraction`, `IssuedSignoff`, `TakeOverRequest`, `PlanningPuck`, `DayRemark`, `EditLog`, and at stage 2 `WorkingSignoff`, `ScheduleInputPlacement` (and `ChangeBatch`, written by every module's commands) | Leave War (the published schedule and the leave / medical inputs, as API views); Tracker (nothing today) | the mutation funnel → the storage seam |
| **Leave War** | `LeaveWar`, `LeaveBid`, `LeaveLedger`, `LeaveCounter`, `LeaveOpening`, `LeaveBalance`, `LeaveGrade`, `LeaveSeen`, `LeavePersonProfile` | Scheduler (approved leave and the four medical markers, as an API view) | its own store → its own doorway |
| **Tracker** | `Course`, `Syllabus`, `TrainingEvent`, `EventPrerequisite`, `Enrolment`, `Attempt`, `Layout`, `CoursePlan` | Shell (a qualification picture from marks, later) | `core.js` → `storage.js`, `Attempt` only through `applySummary` |

`Course` is the Tracker's here, not the shell's as the direction document's
sketch lists it: only the Tracker writes a course today, and nothing else
reads one. It moves to the shell the day a second module needs it — a shell
change with its own review, as the contract rule says.

The rules that follow from the table:

- **Write your own tables only.** A module's OpenAPI file lists no write
  endpoint on another module's table, and the server's role check
  (section 11) refuses one that is tried.
- **`Person` changes go through one shell function.** The Leave War's
  posting-out pass, which today sets `archived` (and `archivedBy: po`) on the person, becomes a
  call to that function, not a write to the row.
- **Cross-module reads are API views**, read-only and versioned: the
  scheduler exposes `schedule/published` (issued days) and `inputs/leave`
  (leave and medical inputs); the Leave War exposes `leave/approved`
  (approved cells and the medical markers); the shell exposes `people`. A
  module never queries another's table by name.
- **One read, no copy ([ARCH-STACK] step 4, 20 Sep 26).** The Leave War READS
  `inputs/leave` (an API view the scheduler exposes) and derives what each day
  shows. Approving on the war is the Leave War CALLING the scheduler's absence
  function, never writing the `Input` table itself — the same shape `Person`
  changes already have. Nothing is mirrored, so there is no loop to break.
- **OIL is derived from the change feed.** The Leave War credits OIL from
  `schedule/published` and the acknowledged duty inputs, replaying the feed
  from the last `changeSeq` it saw; it stores nothing on the schedule.
- **Per-collection lazy load.** Today `loadAll()` fetches all seven
  collections at boot. Against the shared store a module loads its own
  collections when first shown (the Tracker already mounts lazily); the
  shell loads `people` and `settings` at boot and nothing else.
- **One OpenAPI file per module**, beside its code
  (`docs/api/shell.yaml`, `scheduler.yaml`, `leavewar.yaml`, `tracker.yaml`),
  written from the storage-seam calls the module already makes. A change to
  a shell table is a shell change with its own review.

## 9. Concurrency and conflicts

What the storage seam does today, from the code, and what the shared store
changes.

**Today.** `src/storage/backend.ts` is `put(collection, id, json)` with no
version, `loadAll()` returns `Record<Collection, Record<string, string>>`
with no version, and `src/storage/postman.ts` retries a failed send with
backoff for ever, keeping "a newer value, if any" — **the last writer
wins**, and nothing can tell a lost race from a saved edit. Correct for one
browser; a clobber against a shared store.

**Contract change.** `put(collection, id, json, version)` — the `version`
the client last read — returns the version the store assigned; `Snapshot`
carries `{ json, version }` per record; `remove` takes a version too. A
mismatched version is **rejected**, not queued: the postman treats it as a
conflict rather than a failure — no backoff, no retry — and the seam
**re-reads the record, replaces it on the whiteboard, tells the app, and
sets an undo barrier on that record naming who wrote the newer version** —
the person's own steps on other records stay undoable (D148; corrected
29 Sep 26 — this said "clears that record's undo stack", Fable 15). The app re-renders from the reloaded
row and the user redoes the edit against it. A transport failure keeps
today's backoff; only a version mismatch takes the reject-and-reload path.
On Dataverse the version is `versionnumber`, sent as `If-Match`; the reject
is the platform's 412.

**The order inside a save (his D4633, 27 Dec 26; not built).** Every save writes its records in ONE fixed order. *Why:* two
saves of the same moved meeting at the same moment, one naming Tuesday first and the other Thursday, held each other up
for as long as 4.8 s; in one order the first was in after 0.28 s and the other, refused once, after 0.84 (10 pairs each).
It does not depend on "new". *How far it was tried:* new rows in ONE table, a clash refused by a taken id, one page and
one account; not an order across tables, not `If-Match`, not two PCs or a phone
(`docs/superpowers/plans/2026-12-27-n-new-plan.md` section 9).
How (the agent's design): "every save" is a save from any page, and one by a job at Microsoft on the same tables. First by
table, by one list of ALL the tables, a row that others point to before those rows; inside a table by something no save
changes: days by their date (not by index: a save may touch two weeks), every other table by the record's own id, **never
by an input's date**, which a move changes, so that two saves could sort the same inputs in opposite orders. For the
schedule: the week, the days, the amendment, its sign-offs. Inputs, people, Leave War and Tracker records have their place
in the same list; the steps of "new", if it is ever built, come just before `ChangeBatch`, which is last. The adapter
sorts, once, where the save is sent; no screen orders its own. A test sends the same records shuffled and expects one
order. *To settle when it is built:* where a removal stands (the Undo of a publish removes an issue: its sign-offs must go before it, section 10).

**Conflict policy, per table.** Reject-and-reload is the floor; some tables
can do better.

| Table | Unit of write | Policy | Stage |
|---|---|---|---|
| `ScheduleDay` (stage-1 snapshot) | one day (D355) | **the day lock below** — only the holder's current session writes a day (D450 — replaced 8 Nov 26 by D1751: the app holds it, the database refuses nobody) — with **reject and reload** underneath, never replaced by it; a take, a take-over and a release are a change of the row's owner sent with the version read, so two people taking one free day cannot both win | 1 |
| `ScheduleWeek` (the week row) | the two format stamps only | reject and reload — written when the week is created and by a format upgrade, never by an edit to a day (section 3, ScheduleWeek) | 1 |
| `PlanningPuck`, `DayRemark` | one row | reject and reload — no lock (rule 10) | 1 |
| `ChangeBatch` | append-only | no conflict possible — one row per command, written in the command's own changeset | 1 |
| ScheduleRow family | one row | **row merge**: two people editing different rows of one day both land; the same row is reject-and-reload. Under the day lock two schedulers never share a day, so at stage 2 this matters for the writes the lock does not cover (a member's input landing, below) and for reporting, not for two schedulers | 2 |
| `LeaveBid` | one record (by id) | **per-record last writer wins** — several records may share a person/date since [ARCH-STACK] step 4; each is one person's bid (or one credit, one notice) and one admin's decision; the row version guards the same record edited twice | 1 |
| `Attempt`, `Enrolment` | one row | reject and reload — a mark is a fact about one attempt; `applySummary` re-reads and re-applies | 2 |
| `Setting` | one key | reject and reload — an admin edit over an admin edit is a conversation, not a merge | 1 |
| `LeaveWar` | one period (its open dates, day events and bands — JSON on the row) | reject and reload — every change to a period is an admin's; two admins on ONE period at once is a conversation, not a merge. The stand-in store has no row versions, so there the later write wins (the group-A walk, 30 Sep 26, W3 finding 1: a stale tab's event brought a closed period back to open) — the database's `If-Match` is what refuses it | 1 |
| `Input`, `Person`, `LeavePersonProfile`, `QualMark` | one row | reject and reload | 1 |
| `Amendment`, `IssuedSignoff` | append-only | no conflict possible: an insert with a duplicate (`versionId`, `reissue`) or (`amendmentId`, `role`) is rejected outright, and each is written only in the same changeset as its day (rule 3) | 1 |

**The stage-1 edit lease** (a whole week, five minutes — the earlier proposal) was replaced by the day lock below on 29 Sep 26 (D355, D356); its text is in `docs/archive/data-model-2026-09-29.md`.

### The day lock — how schedulers share the programme (owner, D355 and D356, 29 Sep 26)

**What the scheduler sees** is the mock-up `docs/mock/day-lock.html` (pictures of the real app with the lock drawn
in, desktop and phone, Edit Schedule and the board). **Why it shapes the tables:** a day is the unit two schedulers
must not share, so a day must be the unit the store saves. Stored as one week (the earlier stage 1), two schedulers
holding Monday and Tuesday of the same week would write the same row and refuse each other on every change. So from
the first shared release **the schedule is stored one row per day** (`ScheduleDay`, a JSON snapshot of the day at
stage 1 — section 3), and the lock sits on the day. This is a product rule, not a stop-gap: the lock stays at stage 2
and after.

The rules — **revised 29 Sep 26 after both providers' red team** (Astra and Fable, both "revise"; their reports and
what was done with each finding: `docs/superpowers/briefs/2026-09-29-day-lock-redteam-reviews.md`) and his rulings
D450, D451, D4548:

1. **Taking a day (D355, D451).** "✎ Edit <day>" on the day, "✎ Edit days…" for several, **or simply changing a free
   day — the change takes it first.** A take is a change of the day row's owner sent with the version read, so two
   people taking one free day cannot both win: the second is refused and shown who has it. "Edit days…" is one command
   PER DAY (not one changeset), so it can keep what it took and report three groups — **Taken**, **Held by <callsign>**, **Failed — retry** — keeping what it took.
   "Done editing all mine" frees every day you hold, on any week. While a day is held, every other scheduler sees
   "<callsign> – editing" on it (Edit Schedule, the board, and View-only Sched for everyone) and reads it only.
2. **One session holds it (Astra 2, Fable 9).** The lock names a person AND the browser tab that took it (`leaseId`,
   `sessionId` — section 3). Another tab or device of the same person shows **"Editing on your other device"** with
   **"Move editing here"**: a take by the same person, a new lease. The old tab's next save is refused (the take
   changed the row's version) and it turns read only at its next check.
3. **Everything a scheduler changes on a day needs the day, and is written all or nothing.** Its rows, notes, times,
   crew, sign-offs, a publish or an amendment, a saved plan brought out, a template, Sort all, the warnings muted on
   it. Each command is **one changeset** (Astra 3): every day row it changed, with the versions read, plus any
   `Amendment` and `IssuedSignoff` rows, plus its `ChangeBatch` — all or nothing. **A change that touches two days
   takes the other day too if it is free (D451)** and refuses, naming the holder, if not — the next week's days
   included. **A day someone else holds cannot be published** ("Ranger is editing Tuesday"). A changeset carries no
   read: each written row's new version comes back in the reply (`Prefer: return=representation`); its rows are always
   written in one fixed order — the week, the days by date, the amendment, its sign-offs, the change log last — so two
   commands never deadlock ("The order inside a save", above: the same for every save, of any page). The biggest commands fit easily (Dataverse allows 1,000 requests in a batch): creating a
   week is 9, "Edit days…" at most 8, a publish 7, a Delete some tens.
   **A publish is checked against what the day reads, not only the day row (round 2, Astra 2).** Inputs and people
   change what a day shows without writing it (rule 9), so the publish carries the client's place in the change log,
   and the server check refuses it if any later batch changed an input covering that day, a person on it, or a qual
   the day's warnings read; the app catches up, the day redraws (its four sign-offs may fall — D103), and the
   scheduler publishes again. *A change committed in the instant between that check and the publish (round 3, Astra 2)
   is not fenced further, on purpose: the issued version is exactly what the four signed, and such a change then reads
   as pending on the published day, the same as one filed a second later (D177, D178) — nothing is lost or issued
   unseen.*
4. **Saved as you go — and honest when not (D356; Fable 8, Astra 7; his question, 29 Sep 26).** No Save button; the day
   stays an unofficial working copy until published; **Done editing** releases it. A change the store has not yet
   confirmed shows **"Not saved"** on the strip; the 25-minute warning does not start while one is waiting. **Signing
   out waits for unsent changes to finish, and with no signal it warns "not saved yet" before it signs out.** If the
   lock is lost while changes are unconfirmed, they are never sent over the new holder's work: the app keeps them as a
   local **"unsaved copy of <day>"** the person can open and copy from, and says so.
5. **Idle and the clock (D356; Fable 10; round 2 and 3, Astra 1).** Idle is no change on the day by its holder for 30
   minutes, measured from the day row's `touchedAt`, which the server check stamps with the server's clock on every
   confirmed save and on Keep editing. The **25-minute warning** is timed from the last confirmed save, so the
   device never believes it has more time than the store. At 30 minutes the day is free: the old holder's strip turns
   to "✎ Edit <day>", and his next change takes it again if it is still free, or is refused if someone has taken it.
6. **Release (D356; Fable 11).** Done editing; signing out; **closing the page — only a real close** (the page going
   away for good, sent by the tab that took the day), **never the phone going to the background or the tab being
   hidden**: a pocketed phone keeps its day until the 30 minutes. A release that never arrives (a dead phone, no
   signal) is covered by the 30 minutes.
7. **Take-over (D355, D454 — his answer, 29 Sep 26).** Any admin — today every scheduler is one (§11).
   - **It asks the holder first.** "Take over" writes a `TakeOverRequest` (below); the holder's screen, at its next
     check, shows **"Saber asks to take over Tuesday"** with **Hand over** / **Keep editing**.
   - **No answer within 1 minute hands it over** — the holder has most likely stepped away, or his phone is in his
     pocket (its check is paused, so it cannot answer). **Keep editing** tells the asker "Ranger is still working on
     Tuesday"; the asker can still press **"Take over anyway"**, asked again and noted in the change history.
   - **Every take-over first keeps a copy:** in the same all-or-nothing step, the day as it stands is saved as a saved
     plan on that day, named **"<callsign> — at take-over HH:MM"** — the holder's work frozen, to compare with the day
     later or bring back.
   - Nothing of the holder's is lost: his work was saved as he went (D356), so the taker carries on from it. The change
     goes through the server check (section 3, ScheduleDay), which allows it only when the request was handed over,
     ran out, or was pressed "anyway" — and changes the owner and the lease, so **from that moment the database refuses
     the old holder's saves** (D450); his unconfirmed changes become his local copy (rule 4). His screen turns read only
     at its next check with "<callsign> has taken over <day>"; the changes window lists everything changed
     after it; the change history (`EditLog`) keeps a line.
8. **The lock is FIRM (owner, D450, 29 Sep 26).** The database itself refuses a schedule save from anyone who does not
   hold the day — by **row ownership plus one small server-side check** (section 3, ScheduleDay). *Corrected 29 Sep 26
   after round 2 (Fable 1, Astra 1): this said "with no custom code". Ownership alone refuses another person's save,
   but it cannot hand a day from one person to another (a take-over, an idle day) without a permission that would also
   let him save it, nor tell two tabs of one person apart — so the server check is required, not a fallback.* **The
   version check stays underneath:** a stale save is refused and reloaded, never silently overwritten.
   **REPLACED 8 Nov 26 by his D1751 (the IT side's answers 2, 3, 8 and 9):** the lock is a simple mark — who is editing
   the day — set when he starts and cleared once his work is saved; the app holds it and the database refuses nobody.
   The version check underneath stays: the database's own refusal if a code app's save can carry the row's version (to
   prove in his test account, D1749), else the app's check before it saves.
9. **Nothing but the holder writes a day; everything else that changes what a day shows is worked out on read from its
   own table** (Astra 4, Fable 4 and 7 — Open question 9's recommendation, now the design). The working-out is applied
   to the day's working copy when it loads and at every check, BEFORE the comparison with the issued version — that is
   what makes such a change read pending (the issued version keeps what it was issued with, a deleted man's details
   included):
   - **A member's input, and a Leave War decision that files or moves an absence:** the member writes only his
     `Input`. The landed row, whether it is accepted or taken off, and its pending marks on each day it covers are
     worked out from the `Input` and the day's issued version (`publish.ts` already compares a filing against the
     issued version this way). What the scheduler decides about it — taken off, moved, its times, remarks, position — is
     stored in the day's snapshot, keyed by the input's id. Take off / Accept also writes `Input.acc` (an admin's
     update of the member's row — reject and reload against his own edit). On a published day it reads pending and the
     four sign-offs fall, as today (D178, D103) — both worked out, nothing written to the day.
     **Built 1 Oct 26 (`[DB-READINESS]` group A phase 6 (c) v3 — plan `superpowers/plans/2026-09-30-db-readiness-phase6-plan.md`
     §3 (c)):** a filing, any edit of a request (the hand-over included), a delete and their Undo / Redo write the `Input`
     alone (the "Load the week of …" refusal is gone). The day's own rows are the holder's: a landed row keeps its place, its
     hand-set times *(CORRECTED 11 Oct 26 — D739, D740: there are none any more; a time, a remark or a name typed on a
     request's row changes the `Input` itself, and the row follows — `engine-rules.md`, "A request's row: its name, its two
     times and its remark are the request's")* and its extras *(CORRECTED 12 Oct 26 — the one-rule build, D755, D760: it keeps NO extras and no marks of its own; everyone on it, and its CX, red box and "information only", are the `Input`'s and are written over the stored row at every re-make — `engine-rules.md`, "A row that came from an input is one row, a whole copy of the input")*, and carries `srcg` *(11 Oct 26, `[GROUP-INPUT-ONE-ROW]`, D661: for a
     row from a record of a shared input only — its entry's identity, the group's id and a hash of every shared field; a
     worked-out mark like `srcv`, not content: the table needs no column of its own for it if rows are worked out from the
     `Input` on read, and one nullable text column if the day's rows are stored as they stand; GONE 12 Oct 26 — the one-rule build, D756: an input is one row, `srcg` is not written and needs no column)* and `srcv` (what it was made from — it is re-made in place when the request has
     changed since) and `kept` (old stored rows alone, no column needed: a row a loaded version or a switched-in plan brought back although
     its request was gone, off the day or filed under Unavailable; neither has made one since 1 Jan 27, D4885, D4781; such a row is NEVER the request's row — not for its money, its filing, its
     placement or its marks — on screen, where the view clears the mark once the request can stand there, and in an issued
     version, which keeps it as it went out).
     Every read works the request rows out from the stored day (`engine/overlay.ts viewOfWeek`: rows whose request is gone, rejected or
     no longer covers the day go, as do those of a line that left (another arrival's number, D4882), changed ones are re-made, a request with no row lands on its start day — on a published day
     unless its issued version placed it there or took it off (one with an arrival's number always) — oldest request first, at its time (D4882); on a
     published day its new row is marked as its Accept marks it, the add on its item — the FULL check, 1 Oct 26), and the week on screen is always worked out from the day AS
     ITS HOLDER LAST SAVED IT (`state/holderbase.ts` — the holder base), so an Undo of a request's delete brings the exact
     row back. What the working-out shows is saved only when the day's holder next saves that day.
   - **A man deleted (a Delete, or the posting pass on its date — D297, D299):** `Person.deletedFrom` is set; every day
     from that date shows the day without him and reads pending; the holder's next save of each day writes it without
     him. **Built 30 Sep 26 (`[DB-READINESS]` group A phase 6 (d)):** no pass rewrites any stored week — the delete writes
     his own records, and every working day from his cutoff is read without him wherever a week's days come into memory
     (`engine/overlay.ts`: the loaded week, every saved week read for anything, a week never saved); the week on screen is
     worked out AFTER the delete's command, never inside it, so nothing saves it (a nested command joins its outer one,
     so no "which command" test could keep it out). Issued versions keep him. The Delete still leaves its gap in
     `PlanningPuck` rows (their own table, no lock).
   - **A request handed to another man:** an OIL decision stored on a day names the man and the request it was made for.
     **Built 30 Sep 26 (phase 6 (a)):** the decision records the holding it was made under (`oild.pa`), the request records
     when it LEFT each man (`Input.leftAt` — since the one-rule build, 12 Oct 26, written whenever a person is taken out of an input's list too, not only by a hand-over; put back in, his `InputPerson.holding` says it and the stamp is dropped), and a decision about a man the request has left since then is ignored on read —
     so a hand-over writes the request alone, and A → B → A cannot revive A's old refusal. **It is NOT dropped at the day's
     next save** (corrected — both reviewers of the phase-6 plan agree): kept inert, an Undo of the hand-over brings it
     back; dropped, the Undo would silently pay a man a scheduler had refused.
     A decision tapped over others also says how many lie under it (`oild.kept`, 28 Dec 26), so taps can put them back one by
     one: the table's row for the switch needs that whole number beside its answer, voided with it, read by nothing else.
   - **A callsign rename, Quals, an archive, a SANS move, an OIL award:** their own tables only.
   So a Delete or a posting never waits for a held day and never fails because of one.
10. **No lock outside the schedule** — Inputs, the Leave War, Quals, the Tracker and the planning calendar keep the
    per-record policy above: two people change the same record at the same moment, the second is refused, told who,
    and shown the newer one to redo. (The design's default; his answer is question 5 on the mock-up.)
11. **Undo (D148; Astra 6, Fable 3).** An Undo step names the days it touched (the command layer's records are per day
    — section 3), so another person's change on another day never blocks it. **Within one day, an Undo step compares
    by address, not by the whole day (round 2, Astra 4):** each step keeps the stable row and field addresses it
    changed with their before and after values; Undo reloads the day, checks only those addresses still hold the
    recorded after-values, and writes the inverse into the current day — so Ranger's change to a sortie never blocks
    Saber's Undo of a note on the same day. A later change to the SAME address refuses that one step and says who. Undo on a day you no longer hold takes it again if it is free and refuses, naming the
    holder, if not (the design's default; his answer is question 4 on the mock-up). An Undo is written as one
    changeset, like any command.
12. **Other people's changes (D356, D4548; Astra 7, Fable 17).** A check at the person's normal speed, 30 seconds at the start, while the page is on screen,
    paused in the background, once at once on return — and **no edit control is enabled on return or after following a
    link until that first check has read the day and its holder.** **Fast sync**, for admins at the start, reads every 5 or 2 seconds, **switches itself
    off after 20 minutes or when the page is left, saying so (D4548)**; a master admin sets each group's normal speed and faster choices, and open pages follow at their next check; **a page untouched for 30 minutes** checks only every 60 seconds until it is touched, and **"Show on a screen"** (only for looking, its own speed, never slowed, "Not up to date since" when the sign-in is lost) stands beside it (D4549); **Refresh now** reads at once. Each check is
    **one request** (the change log below). A change that arrives for the day on screen is applied at once, but the
    day's redraw **waits while a finger or the mouse is down or a box has focus on that day**, so a drag or a half-typed
    word is never swept away. The allowance: about 1,200 requests for a 10-hour day at 30 seconds, 7,200 at 5; 1,800 an hour at 2, Fast
    sync; 40,000 a person a day on the Power Apps per-user licence (`[IT-QUESTIONS]` asks which licence).
13. **Screens still to draw at the build** (Astra 8, Fable 18), with his answers to the mock-up: a published day someone
    else holds (the seal, "N pending", "View issued version" under the amber strip); a published day you hold; the
    first moments after following a link (controls off until the day and its holder are read); "Edit days…"'s three
    groups; the strip after the 30 minutes freed your day; "Not saved" and the unsaved copy; "Editing on your other
    device"; the warnings naming the date when that week is not on screen.

**`TakeOverRequest`** (new 29 Sep 26, D454; bound to one lease — round 3, Astra 4): `scheduleDayId`, `holderId` and
`leaseId` (the hold it asks about), `requestedBy`, `requestedAt` (the store's clock), `state` (`active` | `answered` |
`consumed` | `void`), `answer` (`handOver` | `keepEditing`), `answeredAt`, `forced` (Take over anyway). At most one
`active` request per day. Organisation-owned, and **no app role writes it directly**: asking, answering, forcing and the
take-over itself are Custom APIs (section 3, ScheduleDay) that check who is calling, the lease and the state; the
take-over consumes that exact request in the same step as it keeps the saved plan, changes the owner and writes the
change log. A request for a lease that has ended (the day released, or taken by someone else) is void.

**Still his to answer on the mock-up** (they change screens, not these tables): approve as drawn; whether the board's
✓ Done also frees the day; Undo on a day given back (rule 11's default); no lock outside the schedule (rule 10's
default); the Sync chip opening a menu. Question 2 is answered (D451).

*The change feed as first written (one cross-table read on Dataverse change tracking) is in `docs/archive/data-model-2026-09-29.md`; its replacement is the change log below.*

**The change log (29 Sep 26 — Astra 5, Fable 17).** Dataverse tracks changes one table at a time, each with its own
token and no order across tables, and reading every table at every check would spend the request allowance fast. So
the app keeps its own small log. **Every saved group — one user action with its causal children — also writes ONE
`ChangeBatch` row, in the same changeset:** `id` (`<clientBootId>-<first seq>`), `committedAt` (the store's `createdon`),
`actorId` (the acting account's id — opaque, never a sign-in name — or, for a session that carries no account id (waiting for access, an account switched off), only that role: every member reads every batch, and a waiting person's sign-in name is the admins' alone; the member / guest check's security read, F1, 5 Nov 26), `type` (the action's command), `seqs` (every command that ran in it) and `items` JSON — each OTHER row of the
changeset: its table, its key and its operation (`put` / `delete` — a delete is the tombstone). **A pure invalidation log
(30 Sep 26, Astra R2-05 — corrected): no values, no versions, no GUID.** The writer takes its own rows' new versions from
the changeset's reply; every other reader re-reads the rows a batch names. Built in the stand-in 30 Sep 26
(`[DB-READINESS]` group A phase 4.1, `src/state/changebatch.ts` — the whiteboard seals each group with its batch; the
stand-in keeps the newest 200). **The check reads `ChangeBatch` through Dataverse's own change tracking on that one table**, keeping
its opaque delta token (round 2, Astra 5 — it replaces a time-based overlap, which had no guaranteed bound). A batch is
an **invalidation**, not a replay: the check gathers every new batch, reads the final state of the rows they name once,
and redraws once — never a half state no command produced. One request per check when nothing changed. A writer's own
batch needs no re-read — its versions came back with its changeset. When the token has expired (a screen away too
long), the screen re-reads what it shows. Old batches are purged after the token's lifetime. **Change tracking is switched on for `ChangeBatch`** (a table setting, off by default); the
environment's change-tracking retention sets how long a token lives and is the purge age of old batches (round 3,
Fable 2). *8 Nov 26 — the IT side are not sure change tracking can be switched on, and think not (their answer 5):
until it is proven in his test account (D1749), the check reads `ChangeBatch` by an ordinary query for rows newer than
the last one it saw (by `committedAt`, with a small overlap, dropping batch ids already seen) — still one small request
when nothing changed. Their caution stands: a patchy connection must never set off a flood of re-reads or re-sends.* A "slow down" reply (429) is obeyed. Every write the app makes goes through the one adapter, so every write has its batch; a bulk load by
the technical team must write batches too, or screens see it only on reload. The Leave War's OIL pass and the sync
derivations read the same log.

## 10. Foreign-key policy

What happens to the children when a parent row goes. Dataverse's
relationship behaviours are the terms.

| Parent → child | On delete | Why |
|---|---|---|
| `Person` → everything | **Restrict** — `Person` is never hard-deleted; `archived` + the tombstone are the only exits (**D287, 26 Sep 26: a man who leaves flying for good is deleted — by the tombstone, never erased: D290, see §3 Person**) | Every seat, mark, bid and input points at a person; history must keep pointing |
| `Course` → `Enrolment`, `CoursePlan` | **Restrict** (soft delete: `archived`) | An old intake is retired, never removed; its attempts stay reportable |
| `Syllabus` → `TrainingEvent`, `Layout`, `Enrolment` | **Restrict** (soft delete: `tombstoned` / `hidden`) | A chart with marks against it cannot go; hide it |
| `TrainingEvent` → `Attempt`, `EventPrerequisite` | **Restrict** (soft delete) | A mark records an attempt at *that* event |
| `ScheduleWeek` → `ScheduleDay`, `EditLog` (week-scoped) | **Cascade** | A week is one unit; its days, drafts and rows have no meaning without it |
| `ScheduleDay` → `Amendment` → `IssuedSignoff`, `AmendmentRetraction` | **Restrict**; and in Dataverse **Referential, Assign = Cascade None** (29 Sep 26 — section 3, ScheduleDay) | An issued version is never deleted, and a take of the day must never reassign its issued rows |
| `ScheduleDay` → `DayDraft`, `Wave`, `DutyBlock`, `SimRow`, `ProgrammeRow`; `Wave` → `Formation` → `Sortie`; `DutyBlock` → `DutyRow`; any row → `RowPerson` | **Cascade** | The same unit, one level down |
| `ScheduleDay` → `TakeOverRequest`; stage 2: `ScheduleDay` → `WorkingSignoff`, `ScheduleInputPlacement` | **Cascade**; in Dataverse Assign = Cascade None (29 Sep 26) | They mean nothing without their day; a take must never reassign them |
| `Input` → `ScheduleInputPlacement` (stage 2) | **Restrict** (soft delete) | A scheduler's decision about an input stays while the input is kept for history |
| `Input` → `InputAttachment` | **Cascade** the link row; **restrict** the `Attachment` | The link goes with the input (soft-deleted, so undo restores it); the file row stays |
| `Attachment` → the file store | **Restrict** + **orphan sweep** | The row and the bytes live in two stores with no shared transaction (section 7): the row is written first and the bytes confirmed against it; a nightly sweep lists bytes with no live row and rows with no bytes, and reports both — it deletes bytes only when the row has been tombstoned past the retention window |
| `Enrolment` → `Attempt`, `CoursePlan` | **Restrict** (soft delete: `isDeleted`) | Removing a student must not lose their attempts — the roster case today |
| `LeaveWar` → `LeaveBid` | **Restrict** (a war is closed, never deleted) | The bids are the record of the war |
| `InputType`, `LeaveCounter`, `Qualification` → their rows | **Restrict** | Reference tables; a code with rows against it cannot be removed |
| `User` → `EditLog`, `createdBy`/`updatedBy` everywhere | **Restrict** (`enabled = false` is the exit) | An audit row must keep its author |

## 11. Security roles

**Brought up to every ruling by `[ACCOUNTS]`, 26 Sep 26 (D200 (2); D149, D166, D169, D204, D211, D79, D82).** The app
mirrors this table in ONE place — `src/state/perms.ts` `PERMS` — and `src/state/perms.test.ts` reads THIS table and fails
when the two differ in a row, a letter, a column or a named gap. **Edit the table and `PERMS` together.** The test reads
the letters C R U D in each cell; `own` makes the letters of its clause the own-row rule; words in parentheses are notes;
`gap: [ITEM-ID]` names a rule the app does not obey yet and the backlog item that builds it.

Three roles (D166, D204, D2239): **admin**; **member** (`main`); **pending** — signed in with his defence mail, on no
list: he may ask for access, once. A pending person holds no other right: before he asks he sees the Request access form,
after it only the waiting screen — what he asked and "Waiting for an admin" — each with Sign out, never the programme,
until an admin approves him (`src/ui/AccessScreen.tsx`). **There is no guest (his D2239, 20 Nov 26, replacing D213, D215
and D221):** the guest view, the admin's switch that opened it, the waiting screen's button into it and the guest role
with its column of this table are removed; no sign-in gives that role, and a session or a hand-made call still carrying
it holds nothing, as an account switched off (`src/state/perms.ts` `roleOf`, `allows`). An account switched off reads
and writes nothing. In
Dataverse terms: security roles, one **business unit** (single tenant — one squadron, one environment, no
cross-squadron rows), **row ownership** by the person's `User` where the own-row rule applies. C R U D = create, read,
update, delete (delete is the soft delete throughout).
*8 Nov 26 — the IT side's answers 3, 8 and 9:* access to the app is one user security group from the M365 directory,
giving basic access; who may do what is the app's own roles, controlled inside the app; database-level rights are the
PP CoE's, beyond our control. So this table is held by the app's own checks (the page, the write path, the commit gate —
`src/state/perms.ts`), not by Dataverse security roles, and "The server enforces, the browser mirrors" below does not hold
as written. The day lock follows: a simple mark (his D1751, 8 Nov 26). **28 Dec 26 (his D4803):** in Dataverse everybody has one and the same role on the
app's own tables, the change history read and add only; the table below is what the app itself holds each person to.

| Table | Admin | Member | Pending | Own-row rule and notes |
|---|---|---|---|---|
| `Person` | C R U D | R, U **own** | — | `personId` = my person: every column of his own row — CAT, initials, flight, SXO, SCHEDULER, SANS — except the callsign (D218: an admin's to change), the Management tick (`quals.mgmt`, D1510: an admin's to tick), the SCHEDULER tick (`quals.sched`, D1651: an admin's to tick), `archived`, `special` and `id` (D149); the commit gate refuses a member's own-row command that changes any of them, or his delete mark and date, or who archived him and when (`ownershipViolation`, 29 Oct 26 — the security read); his SANS days (`san`, `sanFrom`, `sanWas`) change only as his own SANS tick writes them — on from today, or off today (D2313) — or as the verified replay of his Undo or Redo of it, on a later day too — the timeline vouches for his row image for image (chat 155, `undo/timeline.ts verifiedReplay`): since D2340 / D2341 they decide which days he may be filed for and which of his filings show (chat 154, the security read's S3); adding, archiving, restoring and deleting a person stay the admin's — a person is created only on Admin → Users, alone or with his `User` in one step (D217); a delete is the hidden mark (the tombstone, D290): gone from every list, his callsign free, the rows of the days he flew still pointing at him (D297), with his `User` in the same step (D287) — the delete's command (`person.delete`) creating (C) the `Notice` rows it owes too: the lines its inputs owe the others in them, and, since U2L (his D2808), "Plan of 149 ended: deleted · Saber" to each squadron's admins whose Plan he held (the `Notice` row; `state/perms.ts COMMAND_OPS`, together — D200); a delete is final (D350): the commit gate refuses any command, whoever raises it — the master admin and the app's own pass included — that clears or changes a deleted man's mark or its date, or his archive mark and who archived him (`archived`, `archivedBy` — every roster filter, Quals among them, hides him by it; fix read 14, item D), or removes his row (`deletedPersonViolation`, fix read 13, item D (1)); a callsign a person's command writes new or changed is a name the doors would store — not blank, trimmed, at most 14 letters (D226) — or the command is refused, a restore's verified replay, another device and a seed apart (U2 fix round 6, B1 — `callsignShapeViolation`); **the placeholder mark and the delete mark are never a person's to shape** (U2 fix round 7): no person's command changes a person's placeholder mark (`special` — no door writes it; only the two seeded pucks carry it) or gives a new person one, and a delete mark it writes or changes is exactly `true` or absent — the app itself, another device, a seed and a restore's verified replay apart (`personMarkViolation`); and since U2 fix round 8 a command that changes the roster in memory without recording it is refused and the roster put back (the roster's change check reads the live roster — `people-settings-commit.ts peopleStore.signature`), the gate reading any person a command did not record from the SAVED roster, never the live one (`savedPerson`, `perms.ts buildWorlds`) |
| `Qualification` | C R U D | R | — | the list of qualification columns (Quals → Edit quals) |
| `QualMark` | C R U D | R, C U D **own** | — | `personId` = my person — a member ticks his own quals, every one (D149) except Management (the column whose `key` is `mgmt`), which is the admin's (D1510, 29 Oct 26), and Scheduler (`key` `sched`), the admin's too (D1651, 5 Nov 26): no member creates, changes or deletes a `QualMark` of either column, his own row included |
| `Setting`, `SchemaVersion` | C R U D | R (`Setting` only) | — | the sync speeds are a `Setting` only a master admin changes (D4548); the members-file-for-others switch is a `Setting` (`memberfile`, D654 — the guest switch, once one too, D204, is removed: D2239); so are the SANS calendar's three colours (`sanscalendar`, D618), the two late cut-offs (values of `rules`, D628, D639) and the flying plan — a date's class and required figures, a weekday's rule, a running figure (`fly.day.set`, `fly.rule.set`, `fly.rule.remove`, `fly.run.set`) and the Tracker's flex settings — its six "From" days and its on / off switch, one record (`trk.flex`, kept in the Tracker's own store as `v3:master:flex` until the database step — D1006, D1014, D1018); and the Leave War's Manning block settings — an Available row's Save, its name, who it counts and its amber and red points against the day's Required (`lw.availrow`, kept in `manningdefs` — D1190, D1191, D1202), and a Required row's name (`lw.reqname`, kept in `reqnames` — D1193): all the admin's. **No row of it is the app's alone any more (his D2560, 24 Nov 26):** a SANS man's planning mark, `sansplan:<pid>:<iso>`, was written only by the app's own `sans.planned` and vouched for at the gate by the command that caused it (chat 156; round 2's RR-SEC-1) — where round 3's reads found a member lighting another man's reminder and the stamp frozen so nobody was told again (Astra F1; the security read's SEC-R3-1, SEC-R3-2). The mark is removed and the gate's check with it (`state/perms.ts` — no `sansPlanViolation`); what lights his reminder again is read from his own `NoticeSeen` row (below), which only he writes — held at the gate for every actor, the app's own included, since round 4's security read (SEC-R4-1) |
| `MissionRoleAnswer` | C R U D | R | — | separate Insights annotation, one formation/date/week/exact versioned mission context; scheduler answers and corrections only (D518, D525, D530). Updates latest-published Insights immediately; no programme, issued snapshot, holder, pending item, sign-off or OIL write. |
| `User` | C R U D | R **own** | — | one account per person, tied to it (D166); created with a new `Person` in one step, or linked to one already on the roster (D214, D217); the sign-in name (the defence mail address) unique; **suspended** (`enabled` false — D280, D285) while he is away, and **deleted with his `Person` when he leaves flying for good** (D287 — at the database step the tombstone, D290); **no password is ever stored** — the organisation's sign-in checks it; at least one enabled admin always remains; an admin never changes or deletes his own account; **who makes an admin** (his D2730 Q8, D2806, D2807 — U2, 27 Nov 26): a man's role is left newly an admin's of a squadron he was not an admin of — whatever his sign-in's switch, his archive or any other mark (his D2903, 28 Nov 26) — only by one who may give that squadron's Plan (the `UnitGrant` row's one rule, judged today, keyed by the man — his home that day, or where a new man's home will be) — at every door that can (`state/accounts.ts saveAccess`'s role, `updateAccount`'s role and its re-link, `addAccount`, `approveRequest`, `approveRequestNew`, `addPersonAndAccount` — refused "Only 149's own admins or a master admin can make an admin of 149.", nothing saved), at the commit gate (`state/perms.ts madeAdminViolation`, beside the home rule, never asked of a home row alone — a new squadron's first admin moving in stays allowed — nor of a command from the seed or from another device — the app's own actor, nobody signed in or the projection door, is judged too and makes no admin (U2 fix round 1, fix 5): "a man made an admin of <unit> by one who may not give its Plan"), and at Undo and Redo: an Undo that would make him an admin again, pressed by one who may not, is refused whole and blocked for good — "Only 149’s own admins or a master admin can make an admin of 149, so this can’t be undone." — a Redo of the same kind in the out-of-band words (`state/undo-wire.ts makeAdminStuck`, which asks the account's own role, never the role in force: an admin's own step in the member view is "Switch back to the admin view to undo that.", D292 — fix 1); **bringing an admin back is NOT making one** (his D2903, 28 Nov 26, replacing the agent's reading U2's fix rounds 1 and 2 had built): Enable of a suspended admin, Restore and "Restore as" of an archived one, the posting sheet's "Undo post out", a posting's date or outcome changed so that the archive or suspension it made is taken back, and the Undo of a Suspend are whoever's may manage that squadron's people — a Plan holder of it too — and the man returns with the role he had; none is asked the make-an-admin question at a door, at the gate or at the Undo, and no mark is watched (`state/units-model.ts madeAdminsIn` reads the role alone, so an admin's role written onto a switched-off or archived MEMBER by one who may not is refused where it is written — U2 fix round 3; `state/msq-s2-u2fix3-d2903.test.ts`, `-role-off`, `-placeholder`); **an admin's seat handed to another sign-in is making an admin** (U2 fix round 4, part 3, 28 Nov 26 — Fable's proof 1 of the round 3 re-read: Hunter, Plan of 149, changed a switched-off 149 admin's sign-in name to a mail of his choosing and pressed Enable, and whoever signed in with it was 149's own admin): the sign-in name changed on an account whose role is an admin's of his home squadron — whatever his switch, his archive or any mark — by a rename or by the row deleted and made again for the same man under another name in one command, only by one who may give that squadron's Plan, at both doors (`saveAccess`, `updateAccount` — refused "Only 149's own admins or a master admin can change a 149 admin's sign-in.", his D2998, 28 Nov 26; a role made an admin's in the same step keeps Q8's sentence), at the commit gate (`madeAdminViolation` — `state/units-model.ts madeAdminsIn` reads each account's sign-in name beside the man and the role, `state/accounts.ts madeAdminAcct`) and at Undo and Redo (`makeAdminStuck`, the same helper); a member's rename stays any admin of his squadron's, a master admin's account a master admin's (D2205) (`state/msq-s2-u2fix4-rename.test.ts`); on Admin → Users "Admin" is greyed in the Role box, with that sentence under it, for one who may not (the opened row, Give sign-in, "+ Add a person", Give access — `ui/UsersPanel.tsx rowLocks`, `RoleSelect`; never on a man already an admin or a master admin); an admin made a member stays any admin of his own squadron's to do (D2250); **the master admin mark** (`master` — multi-squadron batch 1, step 1, D2191): a master admin is an admin of every unit and the only one who makes a unit or another master admin; the mark changes only by its own command (`account.master`) or Admin → Users' one Save (`account.access`, which carries the role, the squadron lines and a change of the sign-in name with it — one Save, one command, nothing written on a refusal of any part (the second half's final reads, R4) — picking Member for a master admin takes the mark off in that one command, D2303), only by a master admin, never on his own account, and one master admin is always left — the commit gate refuses a change of it in any other command; its day (`masterFrom`) counts for the bell's move-day test only as a mark held before that day began (fix read 8, fault D), and the commit gate holds it honest: today when the mark goes on, none while it is off, unchanged otherwise (fault G); "unchanged" is the mark standing on the same person before and after — a row re-pointed to another man is dated today (fix read 9, fault C); an Undo or Redo that turns the mark on is dated today too, the restore writing it so, and only one that leaves it standing keeps the day its step recorded (fix read 9, fault A) — or one that puts the mark back on the same man who has not moved squadron between the day it went off and the restore (fix read 10, fault E, 20 Nov 26: a move since dates it today); **the link to its person is dated too** (`pidFrom`, fix read 10, fault D, 20 Nov 26): the commit gate wants it today when the account is re-linked to another man, unchanged otherwise, a restore that re-links it dated today; a restore that leaves it on the same man keeps the day as it stands, never the older day (or none) an older step's image recorded, and the gate asks it of a restore too (fix read 11, fault F, 20 Nov 26 — F11-4: a rename's Undo after a re-link's Undo put the link's day back to none, and a line Hunter's move had retired came back); an Undo that puts the account back on the man its recorded image names (a re-link by mistake, undone), he not moved squadron since the step, keeps that image's link and mark days — a Redo of a re-link still dates it today (fix read 11, fault G, 20 Nov 26 — F11-6); and an Undo after a Redo counts the moment the right went off from that Redo (`redoneOn`, `undo/timeline.ts offAtOf`), not from the day the step was first made (fault G — F11-5a); and where such a restore keeps the day, a repeated Undo / Redo puts back the day the mark or the link had when the restore the other way took it away — the later day an earlier restore gave it, never the step's older recorded day (fix read 12, fault E, 20 Nov 26 — Astra 2: master admin 10 Jul, off 11 Jul, a move 12 Jul, Undo 13 Jul dated 13 Jul; a Redo and an Undo on 14 Jul had put back 10 Jul and the retired line; `undo/timeline.ts stoodBefore`, `state/perms.ts restoreRedated`); and **a sign-in linked to another person carries no right** (guardrail 1 of the reshape's Piece B, 21 Nov 26): the re-link drops every right of that account, holding or ended, in its own command, whoever re-links, and the commit gate refuses a re-link — a restore's too — that leaves a right naming the account; the man now on the sign-in is given what he needs anew; **who re-links** — an admin of the man's own squadron, where the sign-in holds no right today in a squadron he is not an admin of: one holding a View that holds today is re-linked only by an admin of that View's squadron, at home or by Plan, or a master admin, and one holding a Plan that holds today only by one who may give that Plan — that squadron's own admins or a master admin (his D2626, D2730 Q12 — U2, 27 Nov 26; it was a master admin alone, D2199, D2201, D2241 — the Plan audit's PA3), the drop taking the Plan; a right that has ended decides nothing; refused at the write (`updateAccount`: "This sign-in holds a right in 150. Only a master admin or an admin of 150 can link it to another person.", for a Plan "This sign-in holds a right in 149. Only 149's own admins or a master admin can link it to another person.") and at the commit gate (G4, "re-linked by one who may not end it"), the last-admin rule asked of the drop as well; an Undo or Redo of a re-link puts back the link only, never a right, and is blocked for good while a right given since stands on the sign-in, saying who gave it; **a new account row under an id a standing right still names is a re-link too** (fix read 11, fault E, 20 Nov 26 — SEC11-5: Kestrel deleted his man whose account held Plan of 142, then wrote a new account under that id for another 149 man, who became 142's admin "from always"): the same who-rule and the same drop are asked of it, and its link is dated today (`state/perms.ts rightNamesNew`, G2b and G4); and **an account row is never taken away while a right still names it** — whoever takes it, a master admin too (G5); the person delete drops his account's rights inside its own command (`state/units.ts dropGrantsOfAccount`, from `accounts.ts dropAccountOfPid`), all or nothing, in every squadron, whoever makes the allowed delete: the gate lets a right go there only where the same person delete takes that sign-in's row away (a posting's Delete run at once is that delete too; the delete is read from the command's own records — his `Person` marked deleted, no `User` left naming him, its maker an admin of his squadron — never from the command's label, fix read 12, faults A and B: a command merely labelled a delete stripped another squadron's right from a man who stays; and on the accounts' very first write, which records no change of the row it drops, "takes that sign-in away" is read off the two lists as the loader reads them — fault C), and a bare removal, or one beside an account row kept, stays an admin's of that squadron (fix read 11, fault H, 20 Nov 26 — the host's reading of D2203: a move clears every View and Plan he holds of others, whoever moves him; a delete is a fuller leaving, and taking a right away is the safe direction; E had refused 149's admin his own man's delete, "That did not save", once 142 gave the man Plan of 142); a delete is no Undo step (D350). **A sign-in is never taken from a man who stays, and the posting's suspension mark is the posting's alone (U2 fix round 8):** a person's command that leaves a sign-in gone — its row removed, or dropped by the loader — is refused unless the same command deletes or removes its man, or the row's removal is the timeline's verified replay (the Undo of Add a sign-in; `signInTakenViolation`) — so a sign-in can no longer be swapped for a new id to change his role, switch, Plan or View with no line (D2251, D2626); and a person's command that puts `offBy: 'po'` on a sign-in that did not carry it is refused unless it carries that man's Overseas Sqn posting taking its done mark, its date come, with him archived by the posting, or is the timeline's verified replay (`postingMarkViolation`) — so a manual "Suspended" always names who did it (D2319). U2 fix round 9 (`state/perms.ts`, together — D200): "taking its done mark" reads "the done mark not already standing for an Overseas Sqn posting", so a posting that ran as SANS or with no outcome, changed to Overseas Sqn for the same date, saves; **the gate reads one saved world** — the actor's own account (his link, master mark and Plan) from his stored row, a person from his stored `people` row where the saved copy holds one (the roster store's baseline only where no saved copy is wired or whole, for a placeholder and for a man who came only by another device's change), a recorded person's before-image refused where it differs from that row in a field the gate reads, and every audience a line is owed to worked out over those saved accounts and people, by the writer and the gate alike; **an Undo or Redo is excused change by change** — inside the timeline's own restore a change of a person, a sign-in, a right or a squadron row that the step did not record is refused whole ("a change no Undo step recorded, inside an Undo"); **no command joins another outside that command's own apply** (`command/commit.ts`: "no command may be raised while another is being opened or checked"); and **`remote` and `seed` excuse nobody signed in on this device** — a `remote` change only where its actor is not the person signed in here, a `seed` only as the app itself. Known, not closed: a sign-in re-linked to another man and a new sign-in for the first as an admin owes him no "Made an admin" line — the question is with the owner (D2251) A sign-in row, an access request and its read record are written only inside a command: a bare write outside one is refused at the store (U2 fix round 10, R9-1) — "inside a command" meaning one of the command's OWN changes: written in its own body, or put back by the engine's own rollback of the settings records; a write from a begin hook, a deferred effect or a listener of the command stream is refused as a bare one is, for every guarded row and every row kept one per thing (the bell's Show switch and the "seen" rows too), and a known setting written from there becomes a command of its own, judged by the gate (U2 fix round 11, R10-1 to R10-3 — `command/commit.ts isWritingOwnChanges`); a recorded person's before-image is held to his saved row in every field a rule of the gate reads, the list built from those rules (R9-2). |
| `AccessRequest` | R D | — | C **own** | a person signed in but on no list asks once, giving what the admin's New person form asks — callsign/name, initials, seat, CAT — as typed text (D204, D214); an admin approves — creating the `User`, linked to a person he picks (a typed callsign never claims one) or to a new `Person` made from the request with his corrections — or declines, each one step; a `User` added or renamed onto a waiting sign-in name deletes its request; which admins have had it on screen is no longer on the request — each admin's own `AccessRequestSeen` row (`[DB-READINESS]` group A, phase 4.4 — R3-04). **By squadron (batch 1's second half §5 — D2111; §15 D12, D2324):** it names its `unit`, which must be a squadron in the store; R, approving, declining, linking and every path that deletes it (an account added or renamed onto its name, a delete taking his account) need an admin of that squadron — refused at the door "He asked to join 149 — only an admin of 149 can answer it." and at the gate (`state/perms.ts requestRowViolation`), the app's own posting pass excepted — at the gate an account row added or renamed onto a name a request waited under before the command needs that admin even where the command leaves the request row alone, since the loader drops a request whose name has an account (`requestAnsweredByAccount` — the second half's final reads, R5); linking offers that squadron's men only; marking seen takes the requests shown (the page's squadron's Waiting list) merged with those already seen, so another squadron's stays new |
| `AccessRequestSeen` | C R U **own** | — | — | `userId` = my account — which waiting requests this admin has had on screen, the list of their ids: his bell lights until he has (D216, D227 — each admin's bell is his own); one row per admin, removed with his `User` (`[DB-READINESS]` group A, phase 4.4, 30 Sep 26 — R3-04) |
| ScheduleWeek family, `DayDraft`, `RowPerson` | C R U D | R | — | a member reads the programme; only a scheduler writes it; nobody waiting for access reads it (D2239). **No exception since 1 Oct 26 (phase 6 (c) — built):** a member's own request, filed or changed, writes his `Input` alone; its landing on its day is worked out on read and saved only by the day's holder — the exception said for IT on 30 Sep 26 (a member's changeset carrying the `ScheduleDay` row his request landed on) is gone, and a member's command carrying any schedule record is refused (`state/perms.ts ownershipViolation`). A week load never writes a day (Fable F2, the same read) |
| `Amendment`, `Signoff` | C R | R | — | append-only for everyone |
| `EditLog` | C R D | C R | — | **written by whoever made the change, in the same changeset as the rows it describes, as `ChangeBatch` is** — one row per line (`[DB-READINESS]` group A, phase 4.3; corrected by the group-A final read, Fable F1, 30 Sep 26: it said "written by the store, not a role", and the store would have refused every member's action); append-only for a member; the Admin → Data sweep deletes exact lines (D), as the admin who asked, until the database step, when the button and this D go (D1752, D4803) — its change-log batch names him; members read it, a medical change in full (D169, D211) — the one changes window, for admins and members alike (`[DRAFT-PENDING]`, 28 Sep 26); kept across sign-outs (D336 (b)); retention is Open question 4 |
| `ChangeBatch` | C R | C R | C | one row per saved change, written with it in the same changeset by whoever made the change — admins and members alike, and a waiting person's one access request (Fable F1, 30 Sep 26) — never by hand; append-only; its actor is an account's id or, for a session that carries no account id, its bare role — never a sign-in name, which members would read here (5 Nov 26, the member / guest check's security read F1); read by every screen's 30-second check (section 9 — the change log; `[DB-READINESS]` group A, phase 4.1, 30 Sep 26) |
| `EditLogSeen` | C R U **own** | C R U **own** | — | `personId` = my person — which lines of the history he has seen. Asleep: nothing writes it since "new" came out (D4585), the guard stays (`[DRAFT-PENDING]`, 28 Sep 26) |
| `Notice` | C R D | R D **own**; C | — | `to` = my person: I read the bell's notices addressed to me. One is written (C) only INSIDE the change to the input it names, by whoever made that change — never one addressed to its own maker — and is never rewritten; it is removed (D) only by its maker's own Undo of that change (the one-rule build's step 7, 12 Oct 26 — D755 (3), D760, D769; `state/notices.ts`, `state/perms.ts ownershipViolation`). **And one more writer (13 Oct 26, `[OIL-ASK-NOTIFY]` — D780, D783):** an ADMIN's command that makes a working day a public holiday writes one to each of its own squadron's admins of today — at home there, or a plain admin holding Plan of it (D2195, D2202; the reshape's A4 and the Plan audit's PB3 — it was every scheduler) — himself included, the one notice that IS addressed to its maker — naming no input (`state/notices.ts noticeHoliday`, `leavewar/sync.ts tellHoliday`); a member's command never can. Only the new line passes as the holiday's own — and only one `noticeHoliday` itself minted in that command, signed by the admin making it (fix read 10, fault B — `state/notices.ts holMade`), and only where the command's OWN change of the war makes that holiday — a working day made a holiday by its period or its event types — covering exactly its dates, under its own name, to a scheduler that holiday tells, by an admin of the war's squadron (fix read 11, fault C, 20 Nov 26 — `leavewar/sync.ts holidayLinesOwed`, through `state/perms.ts setHolidayLinesOwed`; no holiday made, no line owed); any other new line in its shape takes the ordinary checks: one already written is deleted or rewritten under the ordinary owner check — never by another squadron's admin — save the verified Undo or Redo of its maker's own step (fix read 9, fault E, 20 Nov 26 — `state/perms.ts adminOwnerViolation`). **And a third (27 Oct 26, the Leave War overhaul's M4 — D1142, D1214, D1216):** an ADMIN's Leave War command — a decision, a move or delete on another man's row, leave placed already approved, opening or closing dates — writes the member's line about it, never to the admin himself; and after his Undo or Redo of such a command, a follow-up command of its own (`lw.notice`, never an Undo step) writes "… taken back" or "… again" (`leavewar/sync.ts tellWar`, `tellBidding`, `warNoticesReversed`; `state/perms.ts COMMAND_OPS`); a member's war command writes none — nor does any member's command carry a Leave War line (a decision, bidding opened or closed, "… taken back", a holiday's OIL line), and `lw.notice` is an admin's command alone (the overhaul's M4 security read, finding 4, 27 Oct 26 — `perms.ts` the notices case, `ADMIN_ONLY_COMMANDS`). **And a fourth (5 Nov 26, `[POSTOUT-RUN-NOTICE]` — D1547):** the POSTING PASS — the app's own act, never a person — writes one line to each admin of the man's squadron who can sign in — at home there, or a plain admin holding Plan of it (D2202) — when a man's posting out runs on its date ("Ranger · Mon 16 Nov / Posted out · archived, account suspended"), never to the man himself; a member's command never carries one (`perms.ts` WAR_LINE_KINDS); in the pass's changeset (`postingPassViolation`, below) every notice is a new row with no maker — a posting's line of that one part, about a man the same changeset posts out, with the outcome that ran and his posting date, to an admin, one an admin a man; any other only in a pass that deletes, about an input the changeset changes. **And a fifth (5 Nov 26, `[NOTICE-UNDO-RETRACT]` step 1 — D1693, D1699):** an ADMIN's "Undo post out" (`lw.postout`) deletes (D) every admin's  posting line about that posting and creates (C) a "taken back" line (`poback`) for each admin who had read his — only an admin of the war's squadron today, at home there or by Plan of it (the Plan audit's PB1, D2202), whoever would be told of it today (his D2218, 19 Nov 26: a moved admin gets nothing, his line having left his bell on his move day), by the admin who pressed it and never to him (`leavewar/sync.ts retractPostingLines`, `state/notices.ts noticePostingBack`, `state/perms.ts COMMAND_OPS` `lw.postout`); a member's command never carries one (`perms.ts` WAR_LINE_KINDS) **And the same command's sixth (23 Nov 26 — D2338, D2340, D2341 with D1693, D1699, D1710; corrected chat 154, the security read's S4):** that "Undo post out" — or a change of a SANS posting on its sheet, run or not yet run (D2340: his line shows from the posting's save) — creates (C) one "taken back" line (`sansback`) to him, by the admin who pressed it, never to that admin, where it has something to say: `days`, struck, where he had READ his worked-out line of SANS days with nothing filed; and `hid` (D2341), his SANS availability filed for days the change made no longer SANS days of his, today on — no read needed; neither, no line. A war kind (`perms.ts` WAR_LINE_KINDS), owed only by a real take-back of his SANS posting — the record's before-image a SANS posting (run, with its run mark, or saved and not yet run), the after-image taking it away, moving its date or giving it another outcome; a new posting, its run on its own date, an archive or a restore leaving the run as it was owes none — to him, on that posting's date, its `hid` EXACTLY his filed days that showed when the command began and do not now, its days EXACTLY the days his live line named when the command began (noted at every person's command's start — `leavewar/sansunfiled.ts wireSansBackBefore`; chat 147's re-reads, Astra's R1, the security reader's SEC2-1: well-formed made-up days had passed), only where he had read the live line by his read record AS SAVED (`state/noticeseen.ts hasReadSaved`, the `NoticeSeen` row), at most one a man and posting in a command (`leavewar/sync.ts warLinesOwed` → `leavewar/sansunfiled.ts sansBackOwed`, `sansBackCovered`; `state/perms.ts` its `sansBacks` count — chat 147's two code reads, 23 Nov 26). **Taken away (D) only with its posting (chat 154 — Astra's read #2):** a stored `sansback` line is deleted only by a command that changes that man's own posting record, or by the verified replay of an Undo or Redo — never by an ordinary command of an admin's, whoever's bell it is (`state/perms.ts sansBackEraseViolation`, in every role's checks). **His worked-out SANS-days line (`sansdue`) is NEVER STORED:** a put of a line carrying it is refused in both sections of the gate, before every door, a verified replay too (`state/perms.ts` NEVER_STORED); a line whose SANS-days part's days are not a list of ISO dates is refused as one that will not read (`lineMalformed`), and the bell reads only ISO date strings from such a part (`state/notices.ts sansDays`), so no stored line can break it **And no other (fix read 9, fault D — 20 Nov 26):** a line with a war part (WAR_LINE_KINDS) is written only by those writers — `noticeWar`, `noticePosting`, `noticePostingBack` — each recording the lines it mints in the running command (`state/notices.ts warMade`); an admin's command carrying one they did not mint is refused, save the verified replay of an Undo or Redo and its follow-up (`state/perms.ts adminOwnerViolation`); the holiday's own new line (`noticeHoliday`) is judged as before. **Minted is not enough (fix read 10, fault A — 20 Nov 26):** those writers are plain functions an ordinary input command could call, so a war line passes only where the command's OWN change of the war owes it — a change of that man's leave on the war (his war row, or a war-approved leave of his) on a day of the line, of its kind; a change of a period that opens or closes exactly that stretch; a change of that man's posting record, its date and outcome — or, in a restore, as the "taken back" / "again" line that restore owes, once (`leavewar/sync.ts warLinesOwed`, `followUpsOwed`); with no war wired, none is owed. **Signed as its writer signs it (fix read 11, fault D — 20 Nov 26):** a war line owed is still refused unless it is signed as its own writer signs it — a posting's line by no one, every other war line (a decision, bidding, "… taken back", "… again") by the command's own maker — so an admin's own change of a member's war-approved leave never carries a line in another admin's name (`state/perms.ts warSignedBy`); and a change of a war-approved leave that leaves its man, dates (its halves included), type and war mark as they were — its remarks or document alone — owes no line at all (`leavewar/sync.ts sameWarLeave`). A war line never rides the telling of an input. Every line written carries at least one part, each naming its kind, in both sections of the gate; a line naming no input is written only by the war's writers above and `noticeHoliday` (or put back by a verified replay). **Written once (fix read 10, fault C — 20 Nov 26):** a line written as new under an id the saved copy already holds is refused, "a record already written", whoever writes it — a line dropped from memory outside every command and then "made" again in someone's own words never overwrites the stored one (`state/perms.ts writtenAsNewViolation`, asking the saved copy through `setStoredRowProbe`, wired by `state/persist.ts wireRows`); only another device's change and a seed are not asked — a week load raises no command, and a person's command labelled as the retired week load (`sched.load`) is refused outright, whatever it holds (fix read 11, fault B — 20 Nov 26: the label had passed any command over this check). **Judged as saved (fix read 11, fault A — 20 Nov 26):** every change of a line — put or delete — whose id the saved copy holds is judged a second time, by the same checks, against the line as saved rather than as memory holds it; either failing refuses it, "a saved record changed outside the app's doors" — a line re-addressed in memory outside every command, then cleared or rewritten by its new "owner", never reaches the stored one (`state/perms.ts storedRowViolation`; the probe answers the stored row); never the rows compared whole, since a week load's landing marks change memory and are never saved. **Never saved, judged as new (fix read 12, fault D — 20 Nov 26):** a change of a line the saved copy does not hold, yet carrying a before-image, is judged again as a new line, so a line made up in memory, dated 2099, never reaches the stored copy (the Input row); nor is a line the saved copy does not hold taken away as if it were, and a delete of a saved line carries the saved line for its Undo (fix read 13, item A — the Input row) **His own account's line** (batch 1's second half §7 item 6, 22 Nov 26 — his D2251, D2309, D2319): C inside every command that changes a man's access — `account.update`, `account.master`, `account.access`, `grant.set`, `grant.remove`, `unit.add`, `person.archive`, `person.restore`, `lw.postout`, `lw.postoutRun` — to the man himself only, in words matching that command's own change part for part, signed by its maker or by no one where the app did it (`state/perms.ts acctLineViolation`, asked before every other bell rule); C by the app alone (`account.told`, the system actor) for a move on its day, its fixed id — and a command labelled `account.told` carries only those lines and squadrons' Plan lines, from the app, judged even where it carries no account line at all (U2 fix round 1, fix 6 — the security read's S2); an Undo takes the step's line away by its verified replay and writes the opposite line inside the restore where he had read it, a Redo a fresh one where he had read that (§16 D7′) — each only for a line that very restore took away or put back, and of another squadron's right only where it took away or put back that right's own line (U2L fix round 2; `state/acctlines.ts acctFollowUps`, `linesMoved`). **A squadron's Plan line** (Admin → Users' step U2, 27 Nov 26 — his D2626, D2654 E6 and E9l; data-schema.md, the `sqplan` kind): C inside a command that gives, raises, ends or lowers a man's Plan of a squadron — "Given Plan of 149", "Plan of 149 ended", "Plan of 149 ended: made a member" — to each reader of that squadron's admin lines on the rows BEFORE the command, never the presser nor the man himself (he keeps his own line), one a reader, signed by the actor, dated now, stamped with that squadron, its words owed by that command's own change of that very Plan row, worked out by the one body the writer asks too (`state/acctlines.ts planLinesOf` over the command's before and after parts); "made a member" only where the same command makes that account a member and drops its Plan; "Plan of 149 ended: he moved to 150" only by the app's own `account.told` on the move's day, unsigned, to an admin of that squadron **as its admins are at the moment the line is sent** (his D2908, 28 Nov 26 — U2 fix round 4, part 2): the first telling that succeeds, on or after the move day and within 31 days of it (30 days old is told, 31 is not), goes to `state/accounts.ts adminLineAudience` over TODAY — its own admins, a Plan holder of it, a master admin — the mover left out; no past day is rebuilt (the dated audience `adminLineAudienceOn` and the moment `liveAt` it read, U2 fix rounds 1 to 3, are gone), so a man made its admin, given Plan of it, made a master admin, enabled or restored before a late telling is told, one who stopped being its admin before it is not, and one who becomes its admin after it never is; and **a move is told ONCE and WHOLE**: once a line of that move is stored for any reader of the squadron, or the mover's own line of it (written in the same `account.told`), no further reader is written one, and the gate refuses a second telling as it refuses any line not owed, reading the notices as they stood before the command (`state/acctlines.ts moveTold`); the app sends ONE `account.told` a move, and the gate judges that command whole against the one body the writer asks (`state/acctlines.ts moveTellingsOwed` — the bell before the command, the rows as it leaves them, today; `state/perms.ts moveTellingViolation`): every line it writes is a line some move owes, and for every move it touches every line that move owes — the mover's own and each reader's — is in it, so one reader of two, the readers without the mover's lines or his lines without the readers are each refused whole, and one move's refusal never holds back another's (`leavewar/sync.ts runMoveLines`, its mark per move and day); an account's own due moves are told before a door changes or removes that account (`state/acctlines.ts tellMovesFirst` — Admin → Users' saves, a re-link, a hand delete, every Undo and Redo, and since round 5 the Leave War’s Post out, whose Delete dated today or earlier removes him inside its own command — and the move pass runs before the posting pass, its telling queued ahead of the posting’s command when a landing command wakes both); (the one body the owed list and the gate `planLineViolation` both ask; a stored line counts as that telling only where it IS the move's line as the app writes it — its kind and part, the mover, the squadron, the day, no signer, no input — never by its id alone: U2 fix round 4, part 1); an Undo or Redo only as its verified replay — taken away only where the restore changes that man's Plan of that squadron too, put back only where owed again, a line to a reader no longer in that audience left out — and any other actor or command refused (`state/perms.ts planLineViolation`, asked for every actor beside `acctLineViolation`; `adminOwnerViolation` passes these lines to it). **And D2808's four endings (step U2L, 29 Nov 26)** — his Plan of a squadron ended without anyone there pressing anything: "Plan of 149 ended: archived" only by Archive (`person.archive`), "… posted out overseas" only where his Overseas Sqn posting ran in that very command, "… deleted" only by the hand delete (`person.delete`) or where his Delete posting ran in that very command, "… made a master admin" only by the commands that set the mark (`account.master`, `account.access`) and their verified Undo or Redo — each to the same rows-before audience, never the man nor the actor, one a reader, dated today; signed by the actor in an admin's command — Archive, the hand delete, the master mark, a Post out that ran his posting at once inside its own command (`lw.postout`) — and UNSIGNED only by the app's own posting pass (`lw.postoutRun`, the system actor), bound there to a posting that pass ran (`state/perms.ts postingRanIn`, the one body the pass's own rule reads; a pass raised inside any other command waits and runs as its own — `leavewar/sync.ts runLoadedPostings`; since U2L fix round 1, fault 1, a posting counts as run in a command also where its done mark stands on a posting whose outcome or date that command changed — a SANS posting that ran, changed on the Post out sheet to Overseas Sqn or Delete on the same date, runs again inside that Post out, its mark the same before and after; the line still needs him newly archived by his posting or newly deleted there); the posting pass's own rule leaves these lines to `planLineViolation` and no other kind (`postingPassViolation`). An Undo or Redo that takes back or puts back a squadron line its reader had read answers it, as his own account's lines are answered: a new line naming (`ref`) the line it answers, in the words the restore owes him, one a reader, man and squadron, by whoever pressed it — a line carrying `ref` anywhere else refused (`state/acctlines.ts planFollowUps`); only to a reader still in that squadron's audience on the restore's own world (the one the gate owes answers to — U2L fix round 1, fault 2): one who has left it since, by someone else's change, is told nothing more, his old line simply going as an unread one does; and only for a line that very Undo took away or that very Redo put back — one already gone since an earlier Undo, or one that stood all along because the restore left it out, is answered by nobody (U2L fix round 2: the writer is told which lines the restore itself moved, read inside the restore just before its write — `undo/timeline.ts` `linesStood`; the gate unchanged). "Undo post out" leaves the overseas line (his Plan stays ended, D2311); Restore writes none. Not written for a re-link that ends a Plan. The app also writes (C) the line that a posting could not run — its own `posting.failed` command, the system actor, out of band, to the admins of the man's squadron of today, each line's id the posting's — passed only where the runner's own record holds the posting refused after its retry alone, or held for a reason other than the last-admin lock (batch 1's second half §7 item 7, §15 D10, §16 D10′ — his D2214); no person's command may write one. **The ids the app gives its own lines are never a person's** (U2 fix round 4, part 1 — the security, Opus and Fable readers' squat): a line a signed-in person writes (C) under a move's fixed ids (`sqplan:mv:`, `acct:mv:`), a failed posting's (`pofail:`) or the two lines the bell works out and never stores (`lwend:`, `po:`) is refused, whatever its words, before every other door — a restore's verified replay apart; a person's account or Plan line is saved under its own id (`state/perms.ts reservedLineIdViolation`). **Every line owed is there** (U2 fix round 6, B3 — D2251, D2626): an admin's forward command that changes an account or a squadron row carries every line of his own account and every squadron Plan line its change owes, or is refused whole — an Undo or Redo, another device, a seed, the app, a re-link and a squadron the command itself makes apart (`acctLineViolation`, `planLineViolation`); since U2 fix round 7 a sign-in the command itself makes is read as holding nothing before it, so a right given with it owes its lines (`madeHere` — a new row under an id a standing right still names is a re-link, and owes none, as before); and since 5 Dec 26 (his D2952, `[SIGNIN-ADMIN-TOLD]`) a sign-in the command makes for a man who stood on the roster before it is read against the same sign-in as a member’s (`state/acctlines.ts newSignInWas`, the one body the doors’ writer asks too), so a new ADMIN sign-in owes him "Made an admin of 149", signed by its maker, exactly as a Role change does — written by Add a sign-in and by approving a request linked to him, and owed of any hand-made command the same; that member’s reading holds no master admin mark, so a new sign-in written WITH the mark (no screen does — a hand-made `account.master` or `account.access`) owes him "Made a master admin: full access to every squadron" as well, and is refused without it (fix round 1 of chat A282, 5 Dec 26 — the Fable reader’s A1; his D2251); a brand-new man made in the same command — "+ Add a person" with a sign-in, Approve with New person — is read and owed the same since 26 Dec 26 (his D3328), his squadron the one the command puts him in (`state/acctlines.ts rowsForNewSignIn`); a man is passed over as deleted or a placeholder only where he was one before the command too; and an Undo or Redo is left out only as the timeline's own restore of that person's own step, the one it is applying (`undo/timeline.ts verifiedReplay` answering for the envelope — never row by row, since an honest restore re-dates a right it turns on to today, D2218) — a command that only calls itself a restore is judged as a forward one (`forwardForLines`), and since U2 fix round 8 so is a person's command under ANY other label (`projection` among them) — only another device's change, a seed and the timeline's own restore are left out; a new sign-in of a man whose old one goes in the same command is read against the old one (`accountBeforeOf`); and the saved-row second pass, the retired command type and the master mark's type check ask the timeline, never the label (`restoreVouched`); the name a line carries is one body for the writers and the gate, his callsign or else his id (`state/notices.ts lineName`, B1). **And a scheduler's line of a shared input deleted (28 Dec 26, [ASTRA-LOOK-BACK-FAULTS] R7-1 — his D4347, D4490, D4495):** whoever deletes one, a member or an admin, writes one line (C) to each scheduler of its squadron, men not in the input and a Plan holder at home elsewhere among them. The save check judges it whole, for every actor (`state/perms.ts sqInpLineViolation`): new, and field for field one this very command's delete owes (`state/notices.ts sqInpLinesOwed`, over the accounts, rows and people as saved before it), one a reader an input, signed by the actor, dated now; **a delete that leaves one of them untold is refused whole**. It is removed, or put back, only as the verified replay of that step, and put back only on a man who is still one of those schedulers. What the timeline vouches for (an Undo of a filing) and another device's change owe none. The same check, whole and none missing, holds the line where a member who may change an input, its filer or anyone named in it (D4760), takes someone off it (his D4663, in place of D4493): ALL AVAIL or ALL, owed to every scheduler of the squadron; a person a scheduler added, to that scheduler alone, by the name on that person's entry (`addedBy`); neither to one who is in the input and stays in it. What one put in or taken off by the same save reads (D4668) stands on his own ordinary line of that save, which this check does not judge: for the server's rules (D4182). |
| `NoticeSeen` | C R U **own**; R | C R U **own** | — | `personId` = my person — which of my notices I have read (a tap on a line, "Mark all read"); its own row, so reading never writes to a notice and never blocks the maker's Undo (D148). **An admin READS every person's (the Leave War overhaul's M4, 9.3 — D1216):** his Undo of a Leave War decision asks whether its member had read the line it takes back, and leaves "… taken back" where he had (`state/noticeseen.ts hasRead`, `leavewar/sync.ts warNoticesReversed`); writing stays each person's own. **Written only inside a command (23 Nov 26 — chat 147's security re-read, SEC2-2 (a)):** a bare write of a read record outside every command was saved as it stood, unjudged — an admin's device wrote his man's record saying he had read a line he never read; it is refused now (`state/people-settings-commit.ts`, the settings write hook). **The permissions check asks it as SAVED (the same read):** whether he had read his SANS-days line before a struck one is written is asked of his read record as saved — as it stood before the command where the command changes it, else the stored row — never of the copy in memory (`state/noticeseen.ts hasReadSaved`). **Written only by its owner, whatever the command and whoever runs it (24 Nov 26 — round 4's security read, SEC-R4-1; D2560):** the person signed in, his own row, by his own `notices.seen` — a tap, "Mark all read", and his own lines dropped after his Undo post out. The app's own projection is refused too, and so is an admin's command of any type on his man's row (it passed as "his own squadron's man"): since D2560 this row alone decides whether a read SANS reminder lights again, and through the projection door a member put another man's reminder out, read days ahead for him, or lit it with nothing planned. Another device's change and a seed are not asked (`state/perms.ts ownershipChecks`). At the database step: the row's owner is its only writer, no service account or admin role holding write on it |
| `LeaveApprovalsSeen` | C R U **own** | — | — | `personId` = my person — when this admin last opened the Leave War's Approvals: the cyan dot and the "New" choice mark what was placed since (the Leave War overhaul's M4, 8.4 — D1231); written when he OPENS the tab, by its one command `lw.apprseen`, never an Undo step; a member has no Approvals (D1254) (`state/apprseen.ts`) |
| `Input` | C R U D | C R U D **own**; R | — | I am its ONLY person, with nobody and no ALL AVAIL beside me — my own request, whoever filed it (D655; since the one-rule build an input is one row with the list of its people, D756; an input that holds me AND ALL AVAIL reaches everyone behind it and is not mine alone — step 3 of that build, D755 (3)) — or — while the squadron's members-file-for-others setting is on — a Duty & other commitments input (not SANS Availability) that I FILED (`filedBy` = my person; D654, D655, D658), also after a scheduler has added people to it (D4239) and after I have taken myself out of it (D4492), but not once a scheduler has taken me out, who then becomes its filer (D759): I may create, change and delete it, change who is in it, and give its one OIL answer for everyone in it (D660, D762); the same, whoever filed it, of an input I am NAMED IN (one of its `InputPerson` rows is mine), as it stood before the change (D4760), save that I never hand an input holding me alone to somebody else; nobody behind ALL AVAIL or ALL is named; adding people never changes who filed it (D4665); an input I neither filed nor am named in is changed and deleted only by whoever filed it, those named in it and an admin (D4239, D4760); from an input I am in I may always take myself out, and I put neither myself nor anybody else into an input I may not change (D755, D4760); the scheduler's marks on an input — cancelled with its reason, the red box, information only, its LATE mark dropped (`lateMarkDropped`, D1586) — are never mine to set or clear, on my own input too (D760), save that my own later change of it takes a dropped LATE mark off (D1620); where an input stands — on the Ground Programme, under Unavailable or rejected — is never mine to change once a scheduler has moved it (`movedByScheduler`), by its Goes to or by changing its kind, on my own input too, and that mark is never mine to set or clear (D1388); an input filed for ALL AVAIL / ALL counts as filed for another person — one of seven kinds, one day (D700, D711, D712, D713, D778). For the IT side: an input has no single owner column any more — its people are `InputPerson` rows; "mine" is a server check that I am its only `InputPerson` row, and the filer's right a check on `filedBy`, on the setting and on the type, never on who added whom (`InputPerson.addedBy`; D4239), as is the right of everyone named in it, on his own row as it stood before the change (D4760); who placed an input (`filedBy`, `filedAt`) and who put each person in (`addedBy`, `addedAt`) are never rewritten by a member, one who adds people to it (D4665) or a filer who takes himself out (D4492: he stays its filer) included; the one OIL answer is only for a day the input covers that asks the question, of the amount its hours price; every member reads every input, a medical one in full (D211 — his 27 Aug 26 rule re-confirmed), and nobody else: the guest who read them too is gone (D2239, replacing D213, D215) — **and from the Leave War** (round 2, D1318, D1324, 24 Oct 26): a course, an overseas duty or the unforeseen absence (UNA) filed there straight, as the input it is (`lw.file`), under this same rule — his own, an admin any. **SANS availability only on his SANS days (D2340 — chat 154, Astra's read #3 and the security read's S4), for everyone, an admin too:** a change that files a man for a day that is not one of his SANS days is refused at the commit gate — a man new to the record asked every day of it, a man already in it only the days it newly covers, so a record a later posting change hid still saves as it stands (D2341); a record of another kind turned into SANS availability is asked whole; every new day is asked, however far on (chat 155 — the check had stopped after 400 days); a man's own part split off a shared record in the same command — a person's delete keeping his past part (D299, `engine/inputown.ts ownInputOf`) — is judged against the record it came from, so only days or people that record did not already hold are asked (chat 155 — `perms.ts splitSourceOf`); his Undo or Redo, the verified replay, puts back what it took (`engine/inputs.ts sansNewDayProblem`, `perms.ts sansDayViolation`; the windows say why first — `ui/inputedit.tsx sansRefusal`). **That a leave was approved on the Leave War** (`leaveWarId`, and the days a move there carried) is never a member's to set: his change keeps it or drops it, and a record he creates carries it only as a piece the app cut from a record of his the same change altered (the overhaul's M4 security read, finding 3, 27 Oct 26 — `perms.ts inputBreach`). **Created once (fix read 10, fault C — 20 Nov 26), for everyone, an admin too:** an input created under an id the saved copy already holds is refused, "a record already written" — one dropped from memory outside every command, then "filed" again under its id for someone else, never overwrites the stored one (`perms.ts writtenAsNewViolation`; the Notice row). **Judged as saved (fix read 11, fault A — 20 Nov 26):** every change or delete of an input whose id the saved copy holds is judged a second time, by the same checks, against the input as saved — 149's man's request renamed in memory to 142's man, then edited or deleted as "his", is refused (`perms.ts storedRowViolation`; the Notice row); not the inputs' order row. **Never saved, judged as new (fix read 12, fault D — 20 Nov 26):** once the saved copy holds every record (the seed written, or a store that came back from storage — `perms.ts setStoredRowsWhole`, from `state/persist.ts`), a change of an input whose id the saved copy does NOT hold, yet which carries a before-image, is judged a second time as if it were new — a request made up in memory outside every command, "filed by Kestrel a month ago", then edited by Ranger, is refused; not asked: another device's change (and a record that came by one), a seed, an Undo or Redo (the app's own timeline, putting back images its step recorded, judged when made). **Never saved, never taken away (fix read 13, item A — 20 Nov 26):** under the same exemptions, a delete of an input the saved copy does not hold (or a change that leaves nothing of it) is refused, "a record never saved, taken away as if it were" — Ranger's own leave "filed by Kestrel", made up in memory and deleted, no longer tells Kestrel nor comes back saved on Undo; and a delete judged against the saved row carries that row as its before-image, so its Undo puts back the request as saved, never a rewrite memory held (`perms.ts storedRowViolation`). **A change's Undo puts back the saved request too (fix read 14, item A — 20 Nov 26):** a change judged against the saved row carries that row as its before-image as well — memory's own only for a week load's landing mark, never saved (on the Ground Programme, or not — fix read 15: never Unavailable or a scheduler's Remove, and never the overseas duty's Ground mark, which are saved filings) — and a change of an input never saved carries none, so Undo takes it away: Ranger's `lw` set on his own leave in memory, dropped by an honest edit, never comes back saved on Undo, nor does a Remove he cleared in memory come off on Undo (D1388) |
| `Attachment`, `InputAttachment` | R (D by sweep only) | C R **own**; R | — | owned by the person who uploaded it; every member may open it (D211) |
| `LeaveWar` | C R U D | R | — | the open dates are the admin's (`lw.open`, one command per opening or closing — D1177, 22 Oct 26) — and its day events: the Holidays list's three commands (`lw.holiday.add`, `lw.holiday.change`, `lw.holiday.remove`, 7 Oct 26) write a public holiday or an Off day into the period holding the date; and the Event sheet's Save and Delete are one command each (`lw.event.save`, `lw.event.remove`, 8 Oct 26) |
| `LeaveBid` | C R U D (decide, move; place and approve in one step — "Approve what I enter", `lw.placeApproved`, D1147, M3; a request's remarks, till tick and documents — `lw.reqmeta`, M3; a UNA, placed, its remarks changed, removed — `lw.una`, D1338, an admin's alone: a member never adds, changes or removes one, on his own row neither, refused at the commit too) | R, C U D **own** on a day open for bidding, not before today (on any other day he may withdraw or narrow his own pending bid, change its remarks, till tick or documents, or clear a notice he has seen — `lw.reqmeta`, D1150, D1210, D1166, D1177, D1211, D1225. Leave the same command adds for him also removes each of his refused bids it overlaps, whole, on that date — D4069, D4090) | — | `personId` = my person. On a closed day (`perms.ts setLwDayOpenProbe`, the red team’s B8), only added leave counts, never a medical. The gate checks it by person, squadron, period, date and actual hours, then checks the remaining records by the usual closed-day rules. Only his own verified Undo can restore a refused bid after bidding closes. A live bid can return on a closed day only by Undo of his own step made while that day was already closed, such as deleting his own pending bid or filing a half day on the Inputs page that cut his bid there (`undo/timeline.ts verifiedWarRestore`, D1263). Deciding, moving an approved leave and "OK, seen" on another's notice are the admin's — Approvals' one writer (`lw.decide`, its Approve all one command, the overhaul's M4) among them. **Who placed and who decided it (M4 8.6, 27 Oct 26):** a member's change writes a request's `placedBy` / `placedAt` only as himself at the time of the change, or keeps a stamp the record already had (a re-typed kind keeps the first of the live bids on the half it replaces, a move carries it — a copy left beside its original carries none; the fixes' M10, 28 Oct 26); he never writes `decidedBy` / `decidedAt`, nor an `Input`'s `leaveWarPlacedBy` / `leaveWarPlacedAt` (`perms.ts ownershipViolation`, `stampForged`); his Undo or Redo writes back the images it took — only the one the undo timeline is applying, record for record (`undo/timeline.ts verifiedReplay`), never a change that merely calls itself a restore. **Vouched by the record it came from (the security read, findings 1 and 2, 27 Oct 26):** the same request (a move, a half cut) keeps exactly its own stamp; a re-typed kind takes the first stamp of those it replaces; a new one is placed by him, now — never stampless, never another record's stamp, never dated ahead (at the database step the server sets the time) |
| `LeaveLedger` (an OIL award: counter oil, amount above 0) | C R U D | R | — | ONE kind of hand-given OIL, whether given on the grid or from the OIL tracker ([OIL-AWARD-IS-A-GRANT], D400, D402, 29 Sep 26); written by an admin only, any day (D79), save that none is created for, or changed onto, a day on or after a deleted person's delete (`deletedFrom` — D4491, D299; a removal always passes, a correction is not an award); an award and a worked day add up (D82); every member reads every man's — the grid draws every row (D402); keeps its typed "Given by", its date (fixed — D260) and who entered it and when (`enteredBy`, `enteredAt` — D200 (2)); an HO's `half` is the admin's to pick and change with the rest of the award, on the same command (D1164) |
| `LeaveOpening`, `LeaveLedger`, `LeaveCounter` | C R U D | R | — | every member reads every man's entries, figures and grants with their reasons — the OIL tracker and the figure breakdown show them (D1008, 18 Oct 26; it was his own only, the gap filed as [LEDGER-READ-ASK]); a ledger grant keeps the approving admin's callsign; written by an admin only |
| `LeavePersonProfile` | C R U D | R | — | — |
| `LeaveBalance` | C R U D | R, C U D **own** while unlocked | — | `personId` = my person — a leave figure TYPED from the official leave app, one row per person and kind (LVE, CCL, FCL, PL, EL, CL — never OIL, D1209), with its carried-forward part (LVE), the day typed, who typed it and the snapshot of his approved leave of that kind then (the Leave War overhaul's M5a, D1479; the build spec §3). Every member reads every man's (D1242); he types his own while the admin's lock is off (D1203, D1220) — his first typing creates the row, his Undo of it deletes it. The lock is read when his change is SAVED, so a box open as the admin locks, and his Undo or Redo after it, are refused alike (B6). On his forward write the server checks the figure a half, carried forward from 0 to the figure, the typist him, the day today and the snapshot the one it builds itself from his approved leave now; his Undo or Redo of his own typing puts back the earlier row as it was (`state/perms.ts ownershipViolation`, `undo/timeline.ts verifiedReplay`) |
| `LeaveGrade` | C R U D | R | — | a person's leave grade over time — `{ id \| null, from }`, a change counting from the next 1 Jan (D1229, D1490); written by an admin only. The grades list itself (its names, order, days and deleted grades) and "Lock for members" are `Setting` rows — `lw.config`'s `grades` and `balLock` (D1234, D1220) |
| `LeaveSeen` | C R U **own** | C R U **own** | — | `personId` = my person — when I last opened my own person window on the Leave War: a line of my leave someone else changed since then wears the cyan dot (M5a — D1231, D1481); written when he opens it, by its one command `lw.seen`, never an Undo step (`state/lwseen.ts`) |
| `BellSquadrons` | C R U **own** | C R U **own** | — | `personId` = my person — which squadrons' lines my bell shows, "Show 142 149" (batch 1's second half §7 item 3 — D2198, D2202): only my own choices, squadron by squadron (`settings/bellsqn:<pid>`, a squadron id against on / off); a squadron never switched takes the default — my home on, a squadron I hold Plan of on, a master admin's other squadrons off. Written by its one command `bell.squadrons`, for every role my own row only — no admin sets another's, nor the app; its squadrons those of the store, never removed — never an Undo step (`state/bellsqn.ts`; the gate's `bellSqnRowViolation`) |
| `BugReport` | C R **own**; R (every report: a master admin's alone — D3329) | C R **own** | — | `personId` = my person — a bug report filed on Help (the bell section's step BL4, 5 Dec 26 — D2623, D3329; `settings/bugreport:<id>`). **Create:** anyone with access files one **as himself** — `personId` is the actor's own person, never empty, and no name is stored (the callsign shown is read from the person); `unitId` is the squadron in view when it is sent, which must be his home that day or one he holds View or Plan of that day — any squadron for a master admin; `category` is one the form offers; `text` is trimmed, not empty and within the form's limit of 1,000 characters; `filedAt` is now. Nobody waiting for access files one. **Read:** its filer reads his own; **every report is read by a master admin alone, in the admin view** (his D3329, 5 Dec 26 — "Bug reports are for master admins only everywhere", narrowing D2628's "one list for every admin": a squadron's own admin reads only his own, as a member does — `state/perms.ts mayReadAllReports`). **No update, no delete, for anyone** — its filer, an admin, a master admin or the app. Written by its one command `bug.file`, never an Undo step (`state/reports.ts`; the gate's `bugRowViolation`). **For the server:** the table above gives the admin column R over every report only by the same convention as `Unit`'s — a master admin is a mark on an account, not a role — so the read rule is this row's words, never the bare R; and the change log's `bug.file` row (`ChangeBatch`: who filed, when — never the text) is read under `ChangeBatch`'s rule by every member, so whether a member may learn that a report was filed, and by whom, is to be settled when the roles are drawn (the security read of BL4, chat A288, 5 Dec 26, O1 and O3) |
| `SquadronColours` | C R U **own** | C R U **own** | — | `personId` = my person — the colour each squadron's number wears on my own bell, picked on Admin → Display (the bell section's step BL2, 5 Dec 26 — D2639, D2652 N2 a; `settings/sqncol:<pid>`, a squadron id against "#RRGGBB"); a squadron never saved wears its starting colour. Written by its one command `display.colours`, for every role my own row only — no admin or master admin sets another's, nor the app; its squadrons those of the store, each a colour; never removed — never an Undo step (`state/displaycolours.ts`; the gate's `sqnColRowViolation`). A member is never offered the page (his bell shows one squadron), but the row would be his own as anyone's |
| `BugReportSeen` | C R **own** (a master admin's alone — D3329) | — | — | `personId` = my person — which bug reports this master admin has looked at: one row a report a master admin (`settings/bugseen:<pid>:<reportId>`, `{ at }`), never a list inside the report, which nobody changes. His bell lights for a report with no row of his — always, whatever his bell's Show buttons say (D3329) — and opening Help adds his rows, so each master admin's own look puts out only his own bell (D2731 Q5). Added only by a master admin whose role in force is admin, under his own person, for a report that is stored; never changed or removed. Written by its one command `bug.seen`, never an Undo step (`state/reports.ts`; the gate's `bugRowViolation`) |
| `Course`, `Syllabus`, `TrainingEvent`, `EventPrerequisite`, `Layout`, `CoursePlan`, `Enrolment`, `Attempt` | C R U D | C R U D | — | **everyone edits** the Tracker — owner, 7 Sep 26; since D121, 23 Sep 26, Import / Export too: admin and member have the same access — except the flex settings, a `Setting` (above), the admin's alone (D1014, 18 Oct 26) |
| `Unit` | C R U D (a master admin's alone — D2191) | R | R | a squadron (multi-squadron batch 1, step 1): its number and kind; every signed-in person reads the units, so a pending person's screen can name theirs; only a master admin makes or changes one (`unit.add`, with its place and the admin given Plan of it — D2184, D4720), and a unit is never removed while a place, a home or a right that holds today names it (an ended right blocks nothing). **Its starting slot never moves (the bell section's step BL1, 5 Dec 26 — `state/perms.ts unitRowViolation` over `state/units-model.ts slotBreach`; together, D200):** a `slot` written is a whole number from 1 to 9,999; a NEW squadron's row carries one, and a squadron standing with a slot kept on its row (or a seed's) keeps it written — a command that leaves either without is refused, a master admin's hand-made one and another device's change alike, save an Undo or Redo the timeline vouches for putting back the very row a step recorded; only a row saved before slots were kept (5 Dec 26) has none, and it may stay so, never refused for it (fix round 1 of chat A282 — the Opus reader's finding 2); no command puts two squadrons on one slot — a pair already stored on one slot before the command is not blamed on it and blocks no later "+ New squadron" — but the Undo of the earlier squadron of such a pair is still refused, a leftover for the database step (the fix round's narrow read, 5 Dec 26; `OUTSTANDING.md` [MSQ-S3-BELL]) — (the same round, his finding 3: a clash can only arrive once a shared store lets two devices' "+ New squadron" land together, and the table's unique slot column is its guard there); and no command — a master admin's hand-made one and a restore included — changes the slot a squadron standing before and after it reads, so a slot is only ever given to a NEW squadron and is one nobody reads (the door writes the lowest). Its number is judged by its shape alone and stays a master admin's to change |
| `Place` | C R U D | R | — | where a unit is: a name and a time zone (the GMT label is worked out from the zone for each date, never stored). **Since batch 1's second half §6 (22 Nov 26 — D2196 as narrowed by D2241 and D2336; §15 D13, §16 D13′):** a new place is made inside the command that puts a squadron there — "+ New squadron" (`unit.add`) or a squadron's move (`unit.place`), one Undo step each — or alone by a master admin; an existing one is changed (or removed) only by an admin of EVERY squadron at it today or from a later day (a move saved for tomorrow counts — `src/state/units-model.ts unitsAtPlace`), a master admin always; one no squadron is at, by a master admin. Refused at the door (`src/state/units.ts placeChangeProblem` — "Only an admin of both 142 and 149 can change the time zone: both squadrons are here.", three or more named the same way) and at the gate (`src/state/perms.ts unitRowViolation`) |
| `UnitPlace` | C R U D | R | — | a unit's place from a date: a move adds a row from the next day (D2119), the history kept; written only by an admin OF that unit (the commit gate reads the row's unit, before and after) |
| `UnitGrant` | C R U D | R **own** | — | a right in a unit that is NOT the account's home — `admin` or `view` (no member of another squadron, D2094); the home level is the account's own role, never a grant. **A right holds while its man stays in his squadron (the reshape's Piece B, 21 Nov 26 — D2203, D2243, D2119):** it holds on a day when its start — the later of its own day (`from`) and the day its account was linked to its man (`pidFrom`); with neither, from always (D56) — is on or before that day, and his squadron has not changed on any day after that start up to it; so it ends at the start of the day he moves, out of his squadron or into the right's own, and never holds again. No end is stored — it is read from his squadron rows (`state/units-model.ts grantOn`) — and an ended row stays stored, naming its account, until a re-link or the account's delete drops it. **One holding per account, squadron and day:** a right given again after one ended is a new row, the ended one never re-dated, and the gate refuses two holding at once. **`home.set` writes no right** (Fable F11): a move writes his squadron rows only, its Undo and Redo put back those alone, and a right removed beside a move is an ordinary removal. **Who gives and takes:** View — an admin OF that unit, at home there or by Plan of it, or a master admin (D2160, D2184, D2191, D2201, D2241); an `admin` grant ("Plan") — given, raised, lowered or taken only by that squadron's own admins or a master admin, never by a Plan holder of it (his D2626, 25 Nov 26 — built at Admin → Users' step U2, 27 Nov 26, replacing the master-only rule of D2199, D2211 and the Plan audit's PA1): one rule, one body (`state/units-model.ts mayGivePlanAt`) — true only for a master admin whose role in force is an admin's (never in the member view), or for one whose home that day is that squadron and whose level there, read through its home alone, is admin ("+ New squadron"'s first admin included, never by a grant), and never for an account switched off, a man archived, deleted or a placeholder (D2730 Q10); asked at every door (`state/accounts.ts mayGivePlanNow` — `units.ts setGrant`, `removeGrant`, `accounts.ts saveAccess`'s lines: "Only 149's own admins or a master admin can give or end Plan of 149.") and at the commit gate of the actor as he stood before the command (`state/perms.ts mayGivePlanOf`, per row's squadron, an Undo or Redo with no exception — "Plan given, changed or taken by one who may not give it"), asked of the app's own actor too — nobody signed in, or the projection door — which may give none, exempt only a command from the seed or another device and a removal inside the posting pass (`lw.postoutRun`), the first mark the same (U2 fix round 1, fix 5 — the security read's S1, steps 1–2); a master admin whose home cannot be read gives none, as every reader fails closed there (fix 3); and only on an admin's account, judged by the role in force after the command: one on an account that is not an admin's is refused and reads as no right (PA2 — D2201, D785); **the `first` mark** is written only by a master admin's "+ New squadron" for that squadron and account (`unit.add`, exactly one), or kept where the row already carried it, or put back by a verified replay of the very row its step recorded ("a squadron's first-admin mark written outside \"+ New squadron\""); another takes a Plan that holds only inside two commands of his own — a person delete (below), and making a Plan holder a member, which any admin of the man's own squadron may, his Plans going with it and the last-admin rule still guarding the squadron he held it of (D2250, D2247; ends with D4720, not built) — a re-link's drop of one is only for one who may give that Plan (the `User` row); read by every admin and by the member it names; its day (`from`) counts for the bell's move-day test only as a right held before that day began (fix read 8, fault D), and the commit gate holds it honest: a new grant, or one whose level changes, is dated today; the same right — the same account, unit and level — keeps its day (fault G), so one re-pointed to another man is dated today (fix read 9, fault C); an Undo or Redo that puts a grant back where none stands, or at another level, is dated today too, the restore writing it so, and only one that leaves the same right standing keeps the day its step recorded (fix read 9, fault A) — or one that puts a removed right back where none stands, for a man who has not moved squadron since (fix read 10, fault E, 20 Nov 26; after a move of his nothing is put back — below) — so too one put back from below admin to admin for the same account in the same squadron, Plan turned to View then undone (fix read 11, fault G — F11-5b) — and a repeated Undo / Redo keeps the day the same right (account, squadron, level) had when the restore the other way took it away, never the step's older one (fix read 12, fault E — the `User` row); **a right goes with its account** — the person delete takes his account's rights in the same command, and no account row is taken away while one still names it (fix read 11, fault E — `User` above); there, a right is dropped by the admin making the delete whatever its squadron (fault H); **and it ends with his move** (D2203) — by the reading rule above, at the start of his move day, the move dropping nothing; between a move saved and its day no right is given or raised to him ("He moves squadron tomorrow — give this after the move"), while a lowering, a removal and a verified Undo or Redo pass — whatever they leave ends at midnight (Fable's sample review, 1, 20 Nov 26); **an ended right never comes back, and no restore puts back a right whose man has moved since its start** (guardrail 2 — `state/perms.ts restoreLeavesOut`, the one body the restore and the gate ask): an Undo or Redo leaves such a row out, judged as it stood when it was taken off and for the man its account named when the step was made, and a step left with nothing to write is blocked for good — "Something else changed this after your action — it can’t be undone now."; a Plan row is put back, or taken away, by an Undo or Redo only where its presser may give that squadron's Plan as he stands today (U2 — the restore's context carries `mayPlan`, judged per row's squadron, anything not handed in counting as "may not"): an Undo or Redo of a Plan given, raised, lowered or ended by one who has since lost the right is refused whole — nothing written, no line struck — in the out-of-band words (`state/undo-wire.ts planRestoreStuck`, asked by the timeline and inside the restore's own refusal, and the gate refuses it alone too); the one put-back LEFT OUT rather than refused is the Plan row in the Undo of a "made a member", where the presser may make the man an admin again but may not give that Plan — the role comes back, no Plan, its "ended" lines standing — while one who may gives back both (D2250); the make-member Redo drops the Plan again (the member's own drop); and at the gate a right that held nothing before a command holds after it only as one given today or as a restore that body lets through; **Admin → Users' one Save** (`account.access` — batch 1's second half, plan §4 item 5, 22 Nov 26): the opened row's role, master admin mark and every other squadron's line ("149 None · View · Plan") saved in one command and one Undo step (`state/accounts.ts saveAccess`), each row judged by the rules above for its own part — Plan by that squadron's own admins or a master admin (D2626; the row's line greyed with that sentence for anyone else — `ui/useraccess-model.ts lineState`), View by an admin of that squadron ("Only an admin of 149 can give access to 149.", D2336), Plan only on an admin's account judged on the role after the Save ("Plan is for admins only."), the account's own checks only where the role or the mark changes — the first refusal said and nothing saved; made a master admin by it — or by the mark's own command, `account.master` (`state/accounts.ts setMaster`, the same body — the second half's final reads, R3) — every View and Plan he holds today goes in the same command (R-O10), and the gate refuses any command that sets the mark leaving one, an Undo or Redo too (§15 D14); **never a right given on a master admin's account** (plan §15 D14): he acts in every squadron and his row reads "Full access" with no buttons, so `setGrant` refuses it and the gate refuses a command writing one — an Undo or Redo too: one that would put a right back on a man another master admin has made one since is refused before anything moves — so is an Undo or Redo putting the mark back over a right given since — naming whoever wrote what blocks it, the mark or the right (D148): "Kestrel changed this after your action — it can’t be undone now.", the anonymous "Something else changed this…" only where nothing names the writer (`state/accounts.ts masterRightLeft`, `state/undo-wire.ts masterRightRefusal` through `undo/timeline.ts outOfBandWords`; the fix reads' A1, A4); **archived or posted overseas, his View and Plan end** (his D2311 — plan §4 item 8, R-O1, R-A4): Archive on Admin → Users and an Overseas Sqn posting (run at once or by the pass, over every squadron) drop every right his sign-in holds today in the archive's own command (`state/accounts.ts endRightsOfArchived`), even where his sign-in was suspended by hand before; Restore does not put them back; a hand Suspend leaves them; the gate passes those removals only where the same command's own records archive that account's man — made by an admin of his own squadron (`state/perms.ts personArchivedHere`, a delete excepted: it is judged by the delete's own rule), or, for the posting pass, the man a verified Overseas Sqn posting of this pass names (`postingPassViolation`); **an ended right is history** (U2 fix round 6, B2): a row that has started and no longer holds today is the evidence an untold move is read from, so no person's command removes or rewrites one — save a person delete or a re-link taking every right of that sign-in (each door tells his due moves first), a restore's verified replay, another device and a seed (`state/perms.ts unitRowViolation`); and **a move not yet told is never lost** (U2 fix round 7 — one rule in place of round 6's list of a delete, a sign-in taken away and a re-link): for a person's command that touches a person, an account or a squadron row, the moves owed are worked out before it and after it by the one body (`state/acctlines.ts moveTellingsOwed`, `movesRead`), and it is refused where one of the mover's own lines owed before is neither owed after nor on the bell it leaves, or a Plan ending not yet told is no longer read — a role or admin-record change and a mark on his person among them; who would be told is never compared (D2908), and a move the pass holds as refused today never blocks (`untoldMoveLossViolation`, read through `state/acctlines.ts moveHeld`) |
| `PersonHome` | C R U D | R | — | a person's home unit from a date: written in the same step that makes the person (the adder's own unit by default, D2094), a change counting from the next day; a man's FIRST squadron is given only by an admin of the unit named; a MOVE (a man who has a squadron today) only by an admin of the squadron he leaves — the squadron he joins is never asked (D2160, the sign-in kinds review's K4), and the Undo of his own move, before its day, is his as an admin of the squadron the man is in today; he joins as a member (D2160 — `User.adminOf`); on the demo a person with no row is at 142 |

**Every unit's record is judged in its own unit (multi-squadron batch 1, step 2, 18 Nov 26).** The letters above are
the role's in the unit the record belongs to: a change to a unit's records — a schedule week, day or version, the
planning calendar, a unit setting (the unit named in the record's id, `data-schema.md` §The unit-qualified id) — is
refused at the commit gate unless the actor holds the right there (`src/state/perms.ts` unitRecordViolation): an admin's
command needs admin in that unit (his home unit's role, an admin grant, or the master admin mark), a member's needs to be at
home there. In his home unit the role read is the one in force for the session, as every other check of the gate reads
it — the account's stored role is what the session starts from, so the two agree on every sign-in (step 3's fix of
18 Nov 26: reading the stored role refused every write of a session raised in place by the developer's test bridge).
A View grant writes nothing. An actor with no account (a test's session) is judged against the unit in view
alone.

**A man, his account and his home are his own squadron's admins' (the full check of batch 1, 18 Nov 26 — D2191, D2184
Q10, D2119; `src/state/perms.ts` homeUnitViolation, the gate's section 8, and the write paths in `state/accounts.ts`,
`state/units.ts`).** For an admin's command: a change to a `Person` row (his name, CAT, quals, a delete) needs admin in
the man's home squadron today — Quals' row of a man of the other squadron reads only (`mayEditQualsOf`); a change to a
`User` row other than one's own needs admin in the home squadron of the person it names, before and after (a plain
admin of 142 can neither raise, switch off nor add an account for a 149 man); a `PersonHome` row needs admin in the
squadron he leaves — never in the one he joins (D2160: "the new one never asked"; K4, 21 Nov 26) — and never takes effect before tomorrow — a row from today only restates the squadron he is at;
nobody moves himself ("You can't move yourself to another squadron — ask another admin"), and only a master admin moves
a master admin (D2249, D2205 — `state/units.ts setHome`, and the gate). A
man new in the same command is judged by the squadron he joins. Whatever the actor, a step that leaves a squadron with
no admin able to sign in is refused, naming him — the one last-admin rule, below. Whether the master admin mark moved is judged on the whole account list, before and after the
command, so dropping a master admin's stored account — the first account write stores every seeded row — is refused like
any other change to it. Approving an access request linked to a man already on the roster leaves his squadron as it
is; a new man approved is the approving admin's squadron's.

**The one last-admin rule (the reshape's Piece C, 21 Nov 26 — D2184 Q10, D2217, D2246; restated 28 Dec 26 by his D4720; `src/state/lastadmin.ts`).**
One body answers "would this step leave a squadron with no admin of its own?", asked by every door (`state/accounts.ts`,
`state/units.ts`) and by the commit gate (`src/state/perms.ts` lastAdminViolation), so a door's words and the gate's
verdict are the same answer. It compares what a step found with what it leaves, on today and on every home row's and
right's day from today on. An admin counts who can sign in: the admin role, switched on, his man on the roster — not
archived, deleted or a placeholder. **A squadron is protected from the moment it has its first admin of its own, and only
its own admins count (D4720):** a master admin counts only at home in his own squadron, a Plan holder never. A squadron
with no admin of its own today is judged on no date, so its Plan holder may be made a member, suspended, archived, deleted or lose his
Plan, and a first admin's move in may be taken back before its day; the save goes through and says that only a master admin can plan
it now (`src/state/planlost.ts`), and a reminder stands until it has an admin of its own. A squadron made by the step needs
an admin at home or a Plan holder on every day judged — "+ New squadron" asks for an admin to give Plan of it to, who is not its
admin — and one the step removes whole is not judged. The app keeps one admin at all. It is asked of every change of an account, a
person or a home, and of a right taken or lowered (the Plan given with the squadron is what makes its holder that squadron's admin on the day he
moves in, so taking it can still leave a protected squadron with none later), a re-link's drop and a new squadron. Its words: "Kestrel is 149's last
admin. Make another admin of 149 first."; for a later day, "Kestrel is 149's last admin from Fri 27 Nov, when Osprey moves
to 142. Make another admin of 149 first."; to one who cannot make an admin of that squadron — neither a master admin nor
its own admin (a Plan holder of it no longer can — his D2626, D2806; U2, 27 Nov 26: `state/accounts.ts lockWords`, asking
`mayGivePlanNow`) — "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another.", the dated
form and Archive's words with the same tail; with nobody signed in, as before;
a posting it holds says "Kestrel is 149's last admin. The posting waits until 149 has another admin." (from the posting's date he counts as gone wherever people are planned or counted; only his sign-in and his place on Quals wait — D4280, which makes that wait a safety net: a replacement is chosen first, not built, [LAST-ADMIN-GUARD])

**Tightened by the fix read of that check (18 Nov 26 — Astra 1, 2 and 5, Opus 2 and 6; `src/state/perms.ts`
homeUnitViolation, lastAdminViolation).** The accounts a command changes are read as the whole list,
before against after, each as the loader reads it (none stored is the seeded list), so an account a first write simply
leaves out is judged as removed. The last-admin lock stands at the gate too, for every actor, the master admin included
(the one rule above). A
`PersonHome` change is judged day by day — today and every date a row starts on, before or after — comparing his
squadron on each: a change on a day already begun is refused, and a later one needs admin in the squadron he leaves on
that day; a man with no squadron may be given one from today, never from a day already gone.

**Tightened again by the second fix read (18 Nov 26 — Astra, a fresh Opus reader and the security read; Fable's fix plan
`docs/superpowers/briefs/2026-11-18-multi-sqn-b1-fixplan-fable.md`; `src/state/perms.ts`).** Records whose ids name no
squadron are judged by whose they are:
- *One guardrail over people, accounts and homes, before against after* (G0–G3): the account list on both sides is read
  as the loader reads it, so a re-keyed or name-colliding account row is judged by what it makes; the last-admin lock
  and the master admin guard are asked of every command that changes a person, an account or a home, not only an account row.
- *A master admin's account* (his D2205): only a master admin changes it — its role, sign-in, callsign, archive, restore,
  suspend — and a master admin is never deleted; a posting that would suspend a master admin (Overseas Sqn) is set only by a master admin,
  a Delete posting for one by no one.
- *A squadron's Leave War* (H2): each squadron's war is its own world, and a war record's id names none, so the war tells
  the gate which squadron's is loaded; every war change but the period on screen needs an admin of that squadron from an
  admin in force, a member at home there from a member. The posting pass (the app itself) carries out a posting only for
  a man of the squadron whose war it runs on.
- *A man's inputs* (Opus 7): an `Input` is judged by the squadrons of the people it names — each one's home on the
  input's first day and on every saved move inside its span (SEC-4) — before and after: an admin in force must be an
  admin of each, a member at home in each (a member names only people of his own squadron), his rights read today; an
  input naming nobody is its filer's squadron's — its placeholder's filer first, else the input's, his home on the
  input's own date, the one reading the filer's telling asks too (`state/notices.ts inputUnit`; fix read 6, fault A, 19
  Nov 26). A member's change that only takes himself out of an input is not judged
  by the others' squadrons (D755), nor his own input naming only himself (§11 "own" — Fable F2) — though an admin's own input on the days of a squadron he is not admin of keeps a member's own-input rules there, as anyone's would (fix read 4, claim 1, 19 Nov 26). An input spanning a
  man's move is changed only by the man himself or an admin of every squadron it touches — at home there, by Plan of it,
  or a master admin (as built; D2240's correction, D2241) — until the Transfer batch rules who else (filed).
- *The change history* (H5): an `EditLog` line's squadron is a field of the line, and a line is written straight to
  storage, never as a record of a command, so the gate never sees one. Two doors hold it instead: a line about one man or
  an Undo's line names another squadron only where the person giving it may file there (else, since 24 Dec 26, a line about a
  Leave War's record is that war's squadron's, any other about a man the squadron's that is his today, and a line about nobody
  the squadron's in view: `engine/editlog.ts elogStandIn`; where its giver may not file there either, it is not kept),
  and a line kept, rewritten or deleted inside a person's command needs, in the line's squadron, admin from an admin and
  home or rights there from anyone else; the squadron in view is asked as well, and a line its giver may file in neither is
  not kept — a View right writes nothing there (job 2, 19 Nov 26: Astra 5); a line naming nobody (an Undo's own line) its
  giver may not file in view goes to an admin's or a member's own squadron (the fix read, 1). **One thing more is let in
  (23 Dec 26, D3461: a change and its Undo meet in one list): an Undo's or a Redo's OWN line is kept in the squadron its step
  was told in, though the presser holds no rights there now** — Ranger's change told in 142, then he is 149's and presses
  Undo. Only when all six hold (`state/perms.ts elogReversalOk`, the one body asked by the writer and by the write guard):
  the command running is the Undo list's own restore; every step the line names is part of the step it takes back; a line of
  that step was kept in that squadron; every day it names lies inside the days those lines named there; its maker is the
  person signed in; it says what such a line says, word for word, and nothing more: no person, no input, no place on the
  schedule, no old or new value. It lets him write one line and read nothing. **And a
  second (his D4512): a person's own change, made before they move squadron, to anything of their own past the move day, leave or
  not, is told in each squadron on its own days** — Ranger, 142's until the 16th, re-words his meeting of 15 to 17 Jul: 142's
  history says so on the 15th, 149's on the 16th and 17th. Only when all five hold (`state/perms.ts elogOwnOk`, asked by
  the same two): the line is about an absence, with no field but those such a line has; it is about the person who made the command and
  names them as its maker, by id and by callsign; that squadron is theirs on every day it names, all still to come; the command
  running, a person's own, has itself changed a bid of theirs or an input that is theirs alone on every one of those days, any input it
  names among them; and its words are the app's own, said by its teller to that very squadron, in that very command, of that person and
  that input (what is worded for one squadron is not let into another, which may be told less: D4432). An admin's own the same. Their own answer to
  an OIL question is not let in (D2262). **One line more under it: that they are OUT of an input they shared** (D4512, D4514). Then the
  command must itself have changed that one input, which held them before and does not after, the line's days lying within it as it
  was; and each day is theirs there, still to come, or, today or to come, one the input is that squadron's by those who stay in it,
  while it still has a day of it. It gives no right there: they read nothing in it, and may still change only what they could. **The check of the
  words guards against a fault in the app, not against forgery:** teller and check run on the same device. At the database step the
  `EditLog` table takes a unit column and the same rule, and the server words the line itself, or judges its words, before it keeps it.
- *An admin's bell lines and read records* (his D2194): a `Notice` addressed to another person, and another person's
  `EditLogSeen` / `LeaveApprovalsSeen` / `AccessRequestSeen` row (the last judged by its account's person;
  job 2, 19 Nov 26: SEC-1; a `NoticeSeen` row left this list on 24 Nov 26 — its owner alone writes it, whoever runs the
  command: §11's `NoticeSeen` row, round 4's security read, SEC-R4-1), need an admin of that person's squadron — or that person be one of the admins, at home or by
  Plan, of a squadron the actor is an admin of (the Plan audit's PC1, D2202); the holiday line crosses no
  more (his D2195, built with the reshape's A4 — it reached every squadron at the place, D2184 R32): a holiday is its own
  squadron's, and its line takes these checks as any admin line does; one line still crosses — the telling of an input the
  same changeset changed, but only to someone that change tells — a person named
  in the input before or after, or its filer while he is still told of it (or the filer of a war-approved leave the same
  changeset folded into it — a Leave War approval bridging two leaves, its words told on the leave that stands:
  `state/notices.ts foldedInto`, fix read 15, Astra 1) — in it, or still in the squadron of a man named
  in it or an admin of it (a master admin everywhere), his D2223, 19 Nov 26: a filer since moved away is no longer told,
  `state/notices.ts filerTold`, the pass's own test — the input itself judged by its people's squadrons, each named man's
  home read on each of the input's own days (before and after a change each read alone — fix read 14, item B), so a filer who never moved stays told for the days still his squadron's
  (his D2225, 19 Nov 26 — fix read 7, fault Q), and a filer who has moved stays told where he is again an admin of a
  squadron that is a named man's home on one of those days — his home's admin role, read today (his D2228, 20 Nov 26 —
  fix read 13, item C; the lines from before his move still leave on the move day, D2218); a member's notice the
  same (job 2, 19 Nov 26: Astra 6, SEC-2, SEC-3). The filer is the one the input had BEFORE the change (on a new input
  only the actor himself, `state/notices.ts changeFiler`); an input naming nobody tells him only while its squadron is
  his home or he is an admin of it; and such a line is signed by the actor (or the app's own act, with no maker — known
  by the lines its pass wrote in that command, never by the command's type: fix read 7, fault S, SEC7-3) — fix
  read 6, fault A, 19 Nov 26: SEC6-A, a forged after-image filer, an ALL AVAIL input and a line signed by another man each
  carried a 142 command's line to a 149 man. Such a line to someone told only as the filer carries the mark
  `filerUnits`, exactly as the pass writes it, and a named man's carries none — a line without its mark would never
  leave a moved filer's bell (fix read 6, fault C, 19 Nov 26; a restore's verified replay puts back the image it took).
  The same holds for a line to an admin's own man (fix read 7, fault M, 19 Nov 26: SEC7-1, Astra's A1): a line naming an
  input is put only by a command that changes that input, carrying the mark the pass would, or is one the pass itself
  wrote in that command (`state/notices.ts passMade`) — and then only where the command changes that input: an input
  written outside every command is taken up as the command's starting point and told by nobody (fix read 8, fault W,
  19 Nov 26: SEC8-5 — `state/sched-commit.ts commitInputsWith` takes the pass's before-image after the resync); and a
  line already written is never rewritten — its reader, input, time and mark stay (`state/perms.ts lineRewritten`,
  `inputLineUnlike`; a restore's verified replay puts back its own image).
  A new line, from any role, carries the time of its change, within five minutes of the clock and never on a later day
  than today (fix read 8, fault N: SEC8-1), but for a restore's verified replay (fix read 7, fault T: SEC7-2 — a line
  dated ahead never left a moved man's bell); one held dated more than a day ahead is read as written before every move,
  so it leaves a moved man's bell as his old squadron's lines do, and stays on the bell of a man who never moved (fix read
  8, fault B); one dated ahead by less than a day — a clock set back — is read as written today, so his new squadron's
  line stays with a moved man, save a filer's line whose squadrons name neither his home nor a right of his today, read
  as before every move (fix read 9, fault F) (`state/perms.ts lineNotNow`, `state/notices.ts noticeLeftBell`).
  At the database step the server sets the time.
  An `AccessRequest`
  names its squadron since batch 1's second half §5 (D2111) and is judged by it — its own rule (`requestRowViolation`,
  the `AccessRequest` row above).
  Nothing else crosses (his D2218, 19 Nov 26 — fix read 3's A2 exception for a posting taken back is gone): a line
  held by a man since moved squadron left his bell on his move day, so no take-back of the old squadron's deletes it or
  tells him; an admin's Undo or Redo of his own step may take such a line of his away, never put one back (the restore
  leaves it out — `state/undo-wire.ts leaveOut`; `state/perms.ts adminOwnerViolation`). A line about the moved man
  himself — a decision on his own leave — follows him (his D2222, 19 Nov 26): the admin's verified Undo or Redo of his own
  step takes it away or puts it back, image for image, and inside that same restore writes his "taken back" or "again"
  line, naming a line about him the restore itself took away or put back (`state/perms.ts followUpOf`,
  `leavewar/sync.ts warNoticesReversed`) — only that line, field for field as the follow-up writer makes it (what it
  says, its name, day, input and reader — `leavewar/sync.ts followUpsFor`, the one body both ask), and one a line it
  names (fix read 6, fault B, 19 Nov 26: SEC6-B, any "taken back" or "again" line rode a genuine restore), and only where
  the restore owes it — he had read the line (an Undo), or a "taken back" stands for it (a Redo), judged on the bell and
  his read record as they stood before the command (`leavewar/sync.ts followUpsOwed`, the one body the writer and the gate
  ask — fix read 7, fault F, 19 Nov 26: Astra's A3, a follow-up worded right but never owed rode a genuine restore); nothing else
  writes to his bell from the old squadron.
- *The Tracker*: each squadron's Tracker is its own world, its record ids naming none; the Tracker tells the gate which
  squadron's is open, and a change there needs admin of it from an admin, home or rights there from a member.
- *A man who moves squadron* (his D2203) loses every right he held in another squadron at the start of his move day —
  by the reading rule, the move itself writing no right (the `UnitGrant` row).
- *Another squadron's war, written from Admin → Users* (A3, 19 Nov 26 — Fable's design A): the Archive, Restore,
  Restore as and Delete of a man whose squadron's war is not the one loaded — a master admin's, or those of an admin with
  Plan of his squadron (D2201, D2241) — write HIS squadron's `LeavePersonProfile`,
  `LeaveBid` and `LeaveLedger` rows, never the war loaded — each a record whose id names that squadron
  (`lwx.profile` / `lwx.rec` / `lwx.ledger`, `<unit>@<local>`), so the unit rule above asks for an admin of it; a member
  writes none of them (`src/state/perms.ts`, the member's admin-only records; `src/leavewar/state/foreign.ts`). Those four
  doors — and the three adds, for the new man's first window only (below) — are a person's only writers of a war that
  is not loaded — the app's own posting pass is the other (below, the
  reshape's A5); the war's other passes for it run when it is next opened. The gate
  holds them to that (job 2's security read, SEC-5, 19 Nov 26): an admin's `lwx` row is refused in any other command,
  refused for the war loaded, and its posting window obeys the master admin's posting rule as the war's own `lw.postouts`
  does — a Delete posting for a master admin never, an Overseas Sqn posting for one only by a master admin.
  **Add a person's Home squadron (batch 1's second half §4 item 7 — R-A3):** the
  three adds (`person.add`, `account.addNew`, `access.approveNew`) name the new man's home squadron — the page's by
  default, any squadron the adder is an admin of (his own, one he holds Plan of, any for a master admin), the door's
  check `src/state/roster-add.ts newHomeProblem` and the gate's `homeUnitViolation`. His home row and his first stint
  are both that squadron's in the one command: where it is not the war loaded, his post-in is his first
  `lwx.profile/<unit>@<pid>` in that squadron's stored war (`src/leavewar/sync.ts postInNewPerson`). The gate takes such
  a row from an add only where the command makes that man (his people row new in it), it is new (no row before), and
  its squadron is the one his new home names (`src/state/perms.ts newManFirstWindow`); any other `lwx` row in an add is
  refused.

**The day lock (29 Sep 26, D355, D450 — section 9):** *(8 Nov 26, his D1751: a simple mark the app holds — none of the Dataverse privileges, team or server check in this paragraph is built.)* the lock is columns of `ScheduleDay` (section 3), so it follows
the ScheduleWeek family's row — an admin takes, releases and takes over a day (every scheduler is an admin; in
Dataverse: Read at Organization depth, Write and Assign at User depth, every scheduler a member of the free team, and
the server check for every change of holder and every save — section 3); a member reads it, so "<callsign> –
editing" shows to everyone. **The "Signoff" in the `Amendment, Signoff` row above now means `IssuedSignoff`**, and
`AmendmentRetraction` follows the same row (create and read only — an Unpublish writes one, never an update); the
working sign-offs are part of the day. The new tables of 29 Sep 26 — `PlanningPuck`, `DayRemark` (a scheduler's, like
the ScheduleWeek family), `IssuedSignoff`, `AmendmentRetraction`, `TakeOverRequest` (D454 — an admin creates, the holder answers),
`ScheduleInputPlacement` (stage 2) — get their own rows here, and in `src/state/perms.ts` with
them, when they are built (`OUTSTANDING.md` `[DB-SYNC-MODEL]`) — the drift test reads every row of this table against
the app, so the rename waits for the build. `ChangeBatch` has its row since it was built (`[DB-READINESS]` group A,
phase 4.1, 30 Sep 26); so has `AccessRequestSeen` (phase 4.4).

**The posting pass — the app's own change to a `Person` (`[SYSTEM-PASS-SAVES-ROSTER]`, D1510's security read, built
31 Oct 26; tightened the same night by the security read of the fix).** A posting out runs by itself on its date (D229) as
the app, not as a person. **It runs over every squadron (the reshape's A5, 21 Nov 26 — `src/leavewar/sync.ts`
runForeignPostings):** the loaded war's postings as ever, then each other squadron's due postings read from its stored
war, one posting a command, the war half written through the second store (`lwx.profile/<unit>@<pid>`) and judged
against THAT squadron's saved posting, for a man at home in that squadron today — so a 149 posting no longer waits for a
149 man to open the app. In one changeset it may change only: each posted man's posting record (`LeavePersonProfile`) —
its done mark set to that posting's own date (the day after his last day in), a date already come, or, for a Delete of a man
who never arrived, the record removed — and only a posting that was SAVED (fix read 13, item B, 20 Nov 26 — SEC13-1): each
change of a posting record starts from a before-image, never none, that image the stored `LeavePersonProfile` posting as it
stands, its date and outcome the same after; a posting made up or rewritten in a browser's memory, outside every changeset,
is never carried out (the pass also puts the postings in memory back to the saved ones before it reads which are due); that man's `Person` row in that outcome's own fields alone, its mark set —
Overseas Sqn `archived`, `archivedBy` = posting, `archivedOn`; SANS `san`, the SANS qualification, `sanQ`, `sanBy` =
posting, and the day it counts from, `sanFrom`, with the earlier stretches `sanWas` (D2313 — at the database step one
child row a stretch of SANS, person, from, to: the app reads who was SANS on a day from them); Delete `deleted`, `deletedFrom`, `archived`, `archivedBy` = delete; his `User` (suspended, or deleted with an
`AccessRequest` under its sign-in name, his `AccessRequestSeen` and every `UnitGrant` naming that `User`, a right he held in
another squadron — fix read 12, fault A, 20 Nov 26: the delete drops them, and the gate refused the whole pass for them) —
and no other person's rows; no `User` row goes while a `UnitGrant` still names it (G5), for the pass as for a person. One exception, the demo's:
a store that has never saved the accounts holds the seeded list, and the pass's first account write stores that whole list —
so on that first write alone (no account row in the changeset stored before) each new row must be the seeded list's own row,
its id, name, role and owner the seed's, the posted man's suspended and every other as seeded. At the database step the
accounts are made at set-up, before any pass can run, and there are no seeds, so the allowance does not carry over. **And the
admins' `Notice` rows (5 Nov 26, `[POSTOUT-RUN-NOTICE]` — D1547):** one new row an admin who can sign in for each posting that
ran, no maker, about a posted man of this changeset with its own outcome and date, never to the man himself; and, for a Delete,
the rows its inputs owe the others in them (the delete's own `Input` and schedule rows with them). The pass first brings the
schedule's starting point up to what is in memory, so nothing outside its own change rides in (the build's security read). The
admins it may tell are read from the `User` table AFTER the changeset (a posted admin suspended or deleted by it is no longer
one). The app's commit gate holds it (`src/state/perms.ts`
`postingPassViolation`; the pass itself first puts the roster and the postings in memory back to what is saved —
`src/leavewar/sync.ts` `runPoOutcomes`, `src/leavewar/state/store.ts` `revertUnsavedPostOuts`), pinned by
`src/leavewar/postout-roster.test.ts` and `src/leavewar/multi-sqn-fixread13.test.ts` (item B). **At the database step the pass runs on the server**, never
under a credential a browser holds (`[SERVER-SIDE-PASSES]`, with the war's and the inputs' own passes).

**Who owns each table's rows — fixed when a table is created, and not changeable afterwards (29 Sep 26, round 2,
Fable 2).** **User- or team-owned** (the owner is a person's `User`, or the free team): `ScheduleDay` (the lock — organisation-owned since his D1751, 8 Nov 26, the lock a plain mark), and
every table with an own-row rule — `Person` (owned by his linked `User`; a person with no sign-in — D217 — by an
admin team; round 3, Astra 3: a member edits his own row, which an organisation-owned table cannot allow), `Input`,
`Attachment`, `InputAttachment`, `QualMark`, `LeaveBid`, `EditLogSeen`, `AccessRequest`, `AccessRequestSeen`, `User`, and (M5a, 28 Oct 26) `LeaveBalance` and `LeaveSeen` — with the other own-row "seen" records, `NoticeSeen` and `LeaveApprovalsSeen`, which this list had not named. **Organisation-owned:** everything else —
`ScheduleWeek` (its `ownedBy` is a plain column, not the platform's owner), `Amendment`, `AmendmentRetraction`,
`IssuedSignoff`, `TakeOverRequest`, `PlanningPuck`, `DayRemark`, `ChangeBatch`, `Qualification`, `Setting`, `SchemaVersion`,
`EditLog`, `LeaveWar`, `LeavePersonProfile`, `LeaveOpening`, `LeaveLedger`, `LeaveCounter` (moved here 18 Oct 26 with D1008: every member reads every man's, only an admin writes — no own-row rule left), `LeaveGrade` (M5a, 28 Oct 26: an admin's alone), and the Tracker's tables.
*(Note 12 Oct 26 — the one-rule build, owner D755 (3), D756, D763: an `Input` now carries SEVERAL people (`InputPerson`), and its own-row rule is no longer "the row's one person" — the §11 `Input` row says who may do what: its only person, its filer, everyone named in it (his D4760, 29 Dec 26), and, whatever its kind and the setting, anyone in it taking HIMSELF out. One owning `User` cannot express the last of these; the app holds it at its commit gate (`src/state/perms.ts inputBreach`, `ownPart`). How the store holds it — the owner being the filer with a server rule for "take myself out", or the rule on `InputPerson` — is for the table format written with the IT side (D473).)*

**The server enforces, the browser mirrors.** Every rule above is a
privilege on the store (a Dataverse security role) and a check at the API's
write path; the browser keeps its `canEditSched` / `canEditRow` / role
checks for feedback only, and a screen that lets a member try something the
role refuses is a bug in the mirror, not a hole. *(8 Nov 26: the IT side keeps database-level rights for itself and
advises the app's own roles — his D4803 settles it: one role for everybody, so the store does not enforce these rules, the app does — see the note at the head of this section.)* **Retention** (placeholder
until the team answers Open question 4): tombstoned rows and the `EditLog`
are kept for a period the squadron sets, then purged by a scheduled job;
`Person`, `Amendment`, `AmendmentRetraction` and `IssuedSignoff` are never purged. *(25 Dec 26, D4576: never by the scheduled job; a later job lets a master admin delete an old period on purpose, `Person` excepted.)*

## 12. Open questions for the technical team

1. **Dataverse table naming and publisher prefix** — the schema names above
   are logical. What prefix? (The platform's own `createdby` / `modifiedby`
   / `versionnumber` columns are used as-is — section 2.) **ANSWERED 8 Nov 26:** the PP CoE sets the short code when it
   creates the tables from our `tables.json`; names are lowercase letters and digits in their kit's format. To ask: the
   code early, so his test tables use the same one and the app's link to the tables does not change. **D1753 (8 Nov 26):**
   his test tables use "talon" for now; a different code of theirs means the app's table names are changed once.
2. **File store** — SharePoint document library, Dataverse file column, or
   Azure Blob? It decides what `Attachment.storeRef` holds and who enforces
   the 8 MB cap. **ANSWERED 8 Nov 26:** Dataverse by default, but space is limited — large files in SharePoint, the
   link saved (`Attachment`). Who may read them there: still to ask.
   **25 Dec 26 (chat 592):** his IT side also said: photos in an image column, or in SharePoint with a link. By Microsoft's pages an image column
   takes GIF, JPEG, BMP and PNG only, up to 30 MB, never a PDF; a file column takes both; both are "preview" in code apps. So: one file column. Space, by the
   Power Platform Licensing Guide of December 2026: a tenant gets 20 GB for the database and 20 GB for files, and each Power Apps Premium licence adds 250 MB and
   2 GB, one pool for the whole tenant, shared with its other apps. For 60 people that adds 15 GB and 120 GB; 600 certificates of 2 MB a year are about 1.2 GB.
   Not known: what his workplace already uses. "We should find out ourselves" (D4527): his own look at his work environment, nothing changed (D3364).
3. **Auth provider** — Entra ID is assumed. How is a signed-in principal
   matched to a `Person` on first sign-in: by callsign, by an admin mapping
   step, or automatically by email? **ANSWERED by the owner, 25 Sep 26 (D165): an
   admin mapping step** — the admin creates the `Person` and records their defence
   mail address; the first sign-in with it becomes that person; "View as" retires. **24 Dec 26 (D4534):** the address
   joins an entry once, whether Microsoft gives it as the email or as the sign-in name; after that only the fixed ID counts.
4. **EditLog retention** — the app keeps the newest 2,000 lines, per browser, durable across sign-outs since
   `[DRAFT-PENDING]` (28 Sep 26 — it capped 400 in memory before). Shared and durable, how long is it kept, and is it a
   compliance record or an operational convenience? (Who may read it is settled: admins and members, a medical change in
   full — D169, D211; each person's own "seen" is `EditLogSeen`, §11.) **And `EditLog.seq` is yours (30 Sep 26):** the
   store's own rising number, assigned as each line is saved; until then the app orders the log by `(at, lineId)`, and
   "seen" and an account's `seenFrom` are positions in that order — please confirm you can assign it. **8 Nov 26:** the
   platform's audit is on and managed by the PP CoE; how long it — and this log — are kept is still to ask. **D1752 (8 Nov 26,
   replacing D351):** Admin → Data's "Clear edit history…" is removed at the database step — no one deletes log lines by
   hand, and the log is kept as long as the audit rule says (the agent's reading: if room is short, older lines are
   dropped by the app itself).
5. **Is `Attempt` history required from day one?** Two routes: build the
   table at stage 1 and back-fill it from the existing `{ g, f, fd, d }`
   summary (one pass, dates present for most rows), or keep the summary
   shape at stage 1 and introduce `Attempt` at stage 2. The second is
   cheaper; the first means no marks are recorded without provenance.
6. **Does the ScheduleWeek normalisation wait for a reporting need?** The
   as-is map's own advice is to normalise only when something outside the app
   must query inside a week. Multi-user editing is now that need — but the
   team should confirm the trade against the schedule. **Narrowed 29 Sep 26
   (D355):** a week is stored one row per DAY from the start, for the day lock
   (section 9); what stays open is only whether a day is split into its rows
   (stage 2) before a report needs it.
7. **Dataverse or a custom API in front of it** — does the front end call
   the Dataverse Web API directly from the Code App (platform roles
   enforce), or a thin API that owns the version check and the change feed?
   Our recommendation: **direct Web API for stage 4**, if platform row
   ownership plus `If-Match` on `versionnumber` cover the conflict policy in
   section 9 — they do for every reject-and-reload table, and change
   tracking gives `since(changeSeq)`. A thin API only if the change feed
   needs it: the cross-module derivations (section 8) and the row merge at
   stage 2 are the two places a server-side step might be simpler than a
   client replaying the feed. **8 Nov 26:** direct — no plug-ins and no outside connectors, so nothing can sit in front;
   and the database's rights are one basic access for everyone (§11's note), so the version check is what the store
   itself enforces, if a code app's save can carry it (to prove in his test account, D1749).
8. **The day lock's one server-side check (29 Sep 26 — the lock must be
   firm: D450).** Row ownership does most of it (the holder owns the
   `ScheduleDay` row; every scheduler is in the free team; Write and Assign
   at User depth), but a change of holder between two people, and telling
   two tabs of one person apart, need one small server-side check in two parts —
   a synchronous plug-in on every write to a day that no app role can
   bypass, and Custom APIs running as SYSTEM for a take-over, an idle day's
   take and a take-over request's answer (section 3, ScheduleDay). Who writes
   and deploys it, and how is it reviewed? How does a new admin join the
   free team when Admin → Users creates him (the app cannot, without the
   team-membership privilege) — or would you rather a service identity own
   free days, every take going through the same check? And please set
   `ShareToPreviousOwnerOnAssign` to false and every relationship from
   `ScheduleDay` to Referential, Assign = Cascade None; make the free team an
   owner team with Read on `ScheduleDay`; run the check as SYSTEM; and switch
   change tracking on for `ChangeBatch`. **Overtaken 7–8 Nov 26:** no plug-ins (7 Nov), no database-level rights of ours
   — the app's own roles (8 Nov, answers 8 and 9) — and change tracking not confirmed (answer 5); so neither row
   ownership nor a server check is ours to set, and the lock is held by the app (rule 8; his D1751, 8 Nov 26: a simple mark, replacing D450).
9. **A member's input, a deleted person, a request handed on — worked out on
   read (29 Sep 26; the design now, section 9 rule 9).** Nothing but a day's
   holder writes the day: a member writes only his `Input`, a delete only
   `Person.deletedFrom`, and each day shows their effect by reading those
   tables. We chose this over a server-side step writing into held days, or
   the next scheduler writing it, because it needs no one online and never
   writes a held day. It is the most work in the app, and it means a day's
   picture is the day row PLUS the inputs and people it reads — please
   confirm it suits your reporting before the tables settle.
10. **Stage 2's biggest commands (29 Sep 26, round 2, Astra 6).** At stage
    1 every command fits one changeset with room to spare. At stage 2 a
    day's rows become their own tables, and Sort all or a template on a
    dense day rewrites every row; seven such days could pass Dataverse's
    1,000-request batch. Before the stage-2 tables settle: a counted
    ceiling per command, or those two commands kept as one server-side
    operation on the day. **This blocks the stage-2 tables, not stage 1's**
    (round 3, Astra 5).
11. **The first admin of an empty store (30 Sep 26 — `[DB-READINESS]` group A phase 5).** Your tables start empty, the
    app admits only people on its own list, and only an admin can add people — so a first admin must exist before anyone
    can sign in. Built on our side, both ways: (a) a build setting (`VITE_BOOTSTRAP_ADMIN`) naming his sign-in and his
    person (callsign/name, initials, pilot / WSO / personnel, CAT) — the app's first start on an empty store makes his
    `Person`, his `User` (admin) and `SchemaVersion.initialized` in ONE changeset, once; or (b) the same setting naming a
    `Person` you have already made (`personId`) — the app adds his `User`. An incomplete setting refuses to start and
    writes nothing. Which do you prefer, and where do app settings live (environment variables)? And which value does
    sign-in hand the app — the mail address, the UPN or an object id — and can the UPN differ from the mail address?

## 13. Security and classification

The model carries **no classified data**. It holds names, seat and category,
absence types, a flying programme and training progress. There is no
operational tasking, no target data, no capability data.

Names are **attributes, not identity**: every relationship is by opaque id, so
a callsign can be masked, pseudonymised or restricted per role without
breaking a foreign key or losing history. `Person`, `Enrolment` and `EditLog`
are the only tables carrying a person's name at all.

The repository has been PRIVATE since 23 Sep 26 (D59 — it was public when this
was written), and the rule is unchanged: the roster, weeks, inputs and
Tracker fixtures committed to it are **invented demo data** and placeholder
names. No real name, date or mark is ever committed, and the shared database
is never seeded from the demo world (section 7).
