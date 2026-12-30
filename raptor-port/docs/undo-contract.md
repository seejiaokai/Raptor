# The command layer & undo contract — the one front door for change

**What this is.** The single, durable explanation of how RAPTOR records change, and the
contract any new module or any new undo feature must satisfy to plug in. It exists so future
undo work — per-person undo, whole-import undo, one global undo, the eventual shared database —
extends the ONE shared structure instead of inventing a fourth store-pattern (the mistake
`docs/architecture-direction.md` §Standing rule exists to prevent).

Read this before touching undo, persistence, sync, or before adding a new tab/module that writes
data. It is the map; the full designs behind it are:

- `docs/superpowers/specs/2026-09-16-arch-stack-2-command-layer-design.md` — step 2, the command
  layer itself (built + live, PR #409/#410). **Its Rev 5.1 sweep is the rule: a doc agreeing with
  a doc is evidence of nothing — only the code counts.** The code is `src/command/`.
- `docs/superpowers/specs/2026-09-17-arch-stack-cmdl-finish-design.md` — step-2 completion for
  Leave War + Tracker: the per-store `write()` seam, one-gesture-one-envelope, the causal
  both-side envelope, off-week capture. (Built; this is what added `write()`.)
- `docs/superpowers/specs/2026-09-17-arch-stack-3-global-undo-design.md` — step 3, the one global
  undo that will CONSUME everything below. Designed, not yet built; gated behind CMDL-FINISH. *(Stale:
  BUILT and merged live 18 Sep 26 — `OUTSTANDING.md` `[GLOBAL-UNDO]`; marked 24 Sep 26.)*

The command core is `src/command/`: `commit.ts` (the engine), `types.ts` (the contracts),
`latch.ts` (suppression contexts), `registry.ts` (the logical-record map), plus `actor.ts`,
`permissions.ts`, `harness.ts`, `door.ts`. The public surface is `src/command/index.ts`.

---

## 0. The one idea

Every durable change in the app goes through ONE gate, `commit()`, which (a) calls today's
in-place writers, then (b) emits a **record-level envelope** onto a stream that says WHAT changed,
by WHOM, from WHERE, all-or-nothing. Undo, persistence, sync and the database are all built ONCE
as consumers of that stream, not four times per module.

This is **additive** as of step 2: `persistAll` / `HOOKS.histPush` / the three legacy snapshot
undo stacks (scheduler `HIST`, Leave War per-war snapshot, Tracker mark history) all still run
exactly as before. The stream is recorded alongside them. Later steps cut over: **step 3** builds
one global undo from the stream and retires the snapshot stacks; **step 5** builds record-level
persistence + the Dataverse adapter from it. Nothing in step 2 changes a rendered byte
(`tfin.js` 728/0) or how persistence/undo currently behave.

**A derived change is made AFTER its command, never inside it (`[DB-READINESS]` group A phase 6, 30 Sep – 1 Oct 26 — plan
`docs/superpowers/plans/2026-09-30-db-readiness-phase6-plan.md` §2.2).** What a request, a hand-over or a delete does to a
day — its row made, re-made or taken away, a deleted man taken off — is worked out after the command, at phase 8
(`state/sched-commit.ts afterCommandPass` → `state/holderbase.ts rederive`), with the command layer's baseline moved on with
it: nobody's change, never on the stream, never an Undo step, never saved (a day's holder saves it, worked out, at his next
change to that day). The week on screen is always worked out from the HOLDER BASE — each day as its holder last committed
it — so undoing the request brings back exactly what its holder had (the phase-6 (c) round-2 finding: an overlay of an
already-overlaid day could not). A member's command may carry no schedule record at all (`state/perms.ts
ownershipViolation`).

**Persistence is now a stream consumer (30 Sep 26, `[DB-READINESS]` group A phase 0 — the "step 5" record-level
persistence above).** `state/rowmap.ts` subscribes to the stream and, at phase 9 of every command, maps each change
to the stored ROW it lives in, writing it inside the command's one whiteboard transaction — so a command's rows reach
storage in its ONE all-or-nothing group. A row is removed only for an explicit `delete` change, never by inference.
Each of group A's phases registers its collection's mapper and, in the same change, stops the legacy whole-blob writer
(`persistAll`, the Leave War's `rawPersist`) for it (`docs/superpowers/plans/2026-09-30-db-readiness-group-a-plan.md`
§2.2). **Phase 1 (30 Sep 26): the schedule's weeks** — a COMPOSER (several records, one stored row: a day row is the
day, its book slice and its mutes) in `state/persist.ts`; `persistAll` no longer writes weeks. The scheduler's records
follow the rows: per day `days/<wk>#<di>`, `sched.book/<wk>#<di>`, `sched.mutes/<wk>#<di>`; the week's stamps
`sched.week/<wk>`; every issued version `sched.issuance/<wk>:<verId>~<n>` (written once) and every Unpublish
`sched.retraction/<wk>:<verId>~<n>`; a saved week off screen `weekstash/<wk><row suffix>`, each value the stored row.
**Phase 2 (30 Sep 26): the requests (`inputs/<iid>`), the roster (`people/<pid>`) and the planning calendar
(`plan/pp:<id>`, `plan/dm:<iso>` — `plan/all` split)** — each a plain per-change mapper; `persistAll` is gone. A list's
order rides each record (`ord`, `command/ord.ts`), so the old `inputs/__order` record is retired and a restore puts a
record back where it stood by its own `ord`. **Phase 3 (30 Sep 26): the Leave War** — its store subscribes to the same
stream and writes through its OWN door (`leavewar/state/rows.ts`; the war keeps its own seam): `lw.war` → `war:<id>`,
`lw.cell` → one row per record at the address (`rec:<war>:<recId>` — diffed across the whole envelope, so a move is one
put and only a record the command removed is removed), `lw.ledger` → `ledger:<id>`, `lw.opening/<pid>:<counter>`
(was `lw.balances/all`) → `opening:…`, `lw.postouts/<pid>` and `lw.label/<pid>` (both were one record for everyone;
the label was inside `lw.config`) → the man's `profile:<pid>`, the rest their ⚙ keys; its `rawPersist` writes nothing.
So a durable change is saved ONLY by a command — a mutation outside one is lost (the persistence funnel,
`raptor-port/CLAUDE.md`). A NEW module's durable records need a mapper there too.
**And the other way round (phase 6, 30 Sep 26 — `data-model.md` §9 rule 9):** what one record's change does to a DAY it
does not hold (a man deleted; with phase 6 (c), a request filed or changed) is NOT made inside the command — it is worked
out AFTER it (a phase-8 effect, the scheduler's baseline moved on: `engine/overlay.ts`), so it is shown at once, saved by
nobody, and never mixed into the command's own changes (a nested command joins its outer one's envelope, so no test of
"which command" could keep it out of the save). The day's holder saves it at his next change to that day.

---

## 1. The change stream

### 1.1 Envelopes

Each `commit()` that changes something emits one `CommitEnvelope` (`src/command/types.ts`):

```ts
interface CommitEnvelope {
  seq: number            // monotonic order on the stream (identity)
  at: string             // ISO timestamp
  actor: Actor           // WHO — account id + effective role + ownership personId (§4)
  origin: Origin         // WHERE FROM — user | remote | projection | restore | seed
  scope: Scope           // WHICH module + which record-family (drives snap-to-context)
  type: string           // the command type (authorization lookup)
  changes: Change[]      // the per-record diffs this commit produced
  boundary?: Boundary    // the publish boundary flag (§5)
  causedBy?: number      // the seq of the user action this is a downstream effect of
  revs?: Record<string,number>  // per-record revisions AFTER this commit (§1.4)
  emit?: boolean         // remote changes apply silently (fold subscriber doesn't echo)
}
```

Subscribe with `onCommit(fn)`; read the log with `commandStream`.

### 1.2 Changes are DERIVED, never authored

```ts
interface Change { op:'put'|'delete'; collection: LogicalCollection; id: string
                   staged?: boolean; before?: unknown; after?: unknown }
```

A `Change` is computed by the layer — a per-record deep-equal of every enlisted record before vs
after the reducer ran. **You never build a `Change` as input to a command**; you mutate live state
inside the reducer and the layer derives the diff. Rows are **nested in the day record**: a slot
edit yields ONE `days/<wk>#<di>` Change (the day owns the inverse), never a day + a row Change.

`before`/`after` are the whole record's value. This is the key property undo relies on: the
envelope already CONTAINS the exact before-image of everything the command touched, so reversing it
is pure recorded data — never a re-derivation, never asking a reconciler to guess (that guessing is
the root of the whole delete/undo bug family — step-3 design §2).

The set of logical records is the `LogicalCollection` union in `types.ts`, mapped to physical
storage blobs by `LOGICAL_TO_BLOB` in `registry.ts`. The registry is **derived from code** (every
`sSet`/`persist()`/`store.set` key builder classified as record / boot-migration / view-preference),
and completeness is proven by reconstructing persisted state from the stream and comparing it to the
legacy serializer — not by "≥1 Change", which would miss an omitted field.

### 1.3 Origins and causal closures — one user action = one closure

```ts
type Origin = 'user' | 'remote' | 'projection' | 'restore' | 'seed'
```

- **`user`** — a person's forward action. **Only `user` envelopes become undo entries.**
- **`projection`** — a downstream, derived effect of a user action (a sync reconciler pass, a
  recompute). Emits on the stream, is NOT its own undo entry.
- **`restore`** — an undo/redo applying recorded inverse data. Emits, is not undoable itself.
- **`seed`** — boot/demo data. Emits locally, no undo entry.
- **`remote`** — a change arriving from the shared DB (step 5). Applies silently, `emit:false`.

A single user action often ripples: approving leave writes the war cell (a `user` command) and the
reconciler mirrors it to a Raptor input. The contract is that **the full ripple is ONE causal
closure** — the `user` envelope plus `causedBy`-chained `projection` children — both sync
directions, no stray second `user` envelope, no spurious undo step. Two mechanisms carry this:

- **Join in-reducer.** A `commit`/`commitAs` (or `commitProjection`) raised from *inside* the
  running reducer JOINS the open transaction via `txn.child(cmd)`: shared snapshot set, shared
  rollback, ONE envelope, its changes appended. (Example since [ARCH-STACK] step 4: a war
  approval's Inputs write, and an Inputs-page filing's bid replacement on the war.)
- **Enqueue-with-causedBy from a subscriber.** A `commit` raised from a notify/subscriber during
  phase-8 delivery is enqueued (not nested) and drained after, carrying `causedBy` = the user
  action's `seq`. `causalSeq` is live across phases 8 AND 9 and is saved/restored around each
  pipeline; a queued projection inherits its captured `causedBy` until it finalizes its own.

The rule for authors: **causally-related mutations stay in ONE reducer.** Move async work (prompts,
confirms, `await`ed reads) OUTSIDE `commit`; the synchronous mutations they used to interleave run
together in one reducer / one envelope (this is what "one Tracker gesture = one envelope" and
`trkGesture` deliver — CMDL-FINISH §4).

### 1.4 Revisions

The layer keeps an **in-memory per-logical-record revision map** (even while several logical
records share one physical blob). Every authoritative write bumps the touched record's revision;
read one with `revisionOf(...)`. An envelope records `revs` — the per-record revisions *after* it
committed.

Undo (step 3) pins the causal result's `revs`, so a later, independent `projection` that writes a
*different* record (or a different cell of a coarse blob) does **not** block a later undo of the
user command. Conflict detection (step 3 §4) compares a record's current revision to what the
timeline expects; if a later edit advanced it, that record is conflicted and the undo is refused
whole. A command may also declare `expectedRevs` for optimistic-concurrency; it's checked at phase 5
and rejects as `conflict`. At step 2 this is single-tab and exercised only by the `MemoryDoor` test
double; real cross-client conflict arrives with the DB at step 5.

---

## 2. The transaction — how one commit runs

`commit(cmd)` opens a transaction and runs these phases (`commit.ts`; design §3.2). Legacy
side-effects — `notify` / `HOOKS.histPush` / module `persist()` / `recordHistory` / toast /
`logEdit` / `logAction` — are **latched** for the middle phases and released on success (discarded
on rollback), so a mid-reducer failure leaves NO partial persist/notify/history:

1. Derive actor + origin internally; authorize `cmd.type`. Reject → nothing applied.
2. **Snapshot by explicit enlistment.** Each wrapped writer calls `txn.enlist(store)` *before*
   mutating (in-place singleton mutation has no seam to auto-hook). The snapshot covers the full
   transitive write set including causal children. A debug/test guard compares whole-world
   signatures and fails the commit if a change appears in an un-enlisted store.
3. **Apply the reducer** — SYNCHRONOUS mutation only. A `commit`/`commitAs` raised here JOINS
   (`txn.child`); one raised from a subscriber later enqueues.
4. Derive `Change[]` by per-record deep-equal over every enlisted record.
5. Conflict + invariant checks (`expectedRevs`, structural integrity, `protectedTouched`).
   NB: put-once immutability of issued records (`sched.issuance` — `sched.orig`/`sched.als` until 30 Sep 26) is NOT hard-enforced here
   — deferred to step 3, because today's silent-undo-before-sent legitimately replaces them.
6. On any failure: restore the enlisted snapshots, discard the latched effects, emit nothing;
   return `conflict` / `invalid` / `unauthorized` / `refused`.
7. Emit the envelope; assign `seq`; advance the touched records' revisions.
8. **Release the latch** → today's `histPush` / `persistAll` / `notify` / toast run as they always
   did (additive).
9. **Drain the post-commit queue synchronously, inside the outermost `commit()`** — subscribers see
   envelopes strictly in order. Every latched/queued effect carries a **suppression-context token**
   (`HIST.lock` / the LW lock / `SYNCING`, captured at raise time and re-applied for the released
   call) so a lock-wrapped forward batch records exactly as today (`latch.ts`).

`CommitResult` is `{ok:true,seq,envelope}` | `{ok:false,reason,message?}` | `{queued:true,done}`.
A subscriber-raised commit returns the `queued` handle (its `done` is already resolved by the time
the outer `commit()` returns, because the drain is synchronous). `commitAs` is **not** exported —
only internal wiring (sync/seed/restore) uses it; the public forward-write entry point is `commit`
(aliased `cmdCommit`). A silent, non-error refusal uses `CmdRefused` and the `'refused'` reason
(e.g. a protected-week clear) so a rolled-back operation reports honestly without a bug-shaped
console error.

---

## 3. The per-store `write()` seam — what undo consumes

This is the load-bearing seam for every future undo feature. `EnlistableStore` (`types.ts`) is the
contract each store implements so the layer can snapshot it, diff it, and — the new part from
CMDL-FINISH — apply a batch of records to it:

```ts
interface EnlistableStore {
  key: string                                   // identity in the enlisted-set map
  capture(): unknown                            // deep snapshot for rollback (opaque)
  restore(snap: unknown): void                  // roll back to a capture()
  records(): Map<string, RecordEntry>           // current logical records, to derive Change[]
  signature?(): string                          // OPTIONAL cheap whole-store version (debug guard)
  write?(entries: RecordEntry[], opts?: { allowIssued?: boolean }): void   // OPTIONAL batch apply
}
```

### 3.1 The `write()` contract (CMDL-FINISH §3, F8/GU-007)

`write(entries)` is how an inverse record-set (an undo) is applied back into a store. Its contract,
which every store's implementation must honour and every caller must respect:

- **Batch and delete-aware.** `entries` is a list of `RecordEntry { collection, id, value?, op? }`;
  `op:'delete'` removes the record, `op:'put'` (the default) creates or overwrites it.
- **Apply-all-then-rebuild.** Apply ALL entries to live state FIRST, THEN do one derived-index
  rebuild (indexes, baselines). Never rebuild per-entry — a multi-store restore must never observe
  a half-applied world.
- **Persist / history / notify release at the TRANSACTION boundary (phase 8), via
  `cmdDeferEffect` — never inline in the reducer.** An inline `notify`/`rawPersist` inside the
  reducer would let a reconciler fire on a half-applied world (e.g. a sync pass reading a
  half-restored Inputs list). Defer them so an N-record write is one persist + one notify at the end.
- **Called only from a reducer that has already enlisted this store, and never opens its own
  command.** `write()` is an apply primitive, not a command.
- **Issued records are refused unless `opts.allowIssued`.** The append-only-intended issued records
  (`sched.issuance`; `sched.orig`/`sched.als` until 30 Sep 26) reject a normal `write()`; only the restore path may pass
  `allowIssued:true` (C7). A scheduler `write()` also refuses a foreign-week write for every
  week-scoped collection.

The consumer is the step-3 undo step. At CMDL-FINISH `write()` is built and unit-tested for all five
stores (scheduler, LW, Tracker, plus people/settings via their commit module) but has **no
production caller yet** — there is no stream-driven undo until step 3. That is deliberate and
self-healing: at this step no production path rejects a commit, so the durable-rollback gap is
latent. *[Stale since 18 Sep 26 (the global-undo cutover) — marked 28 Sep 26 by the change-recording re-test: the one
undo is `write()`'s production caller (`undo/timeline.ts applyRestore`) for the scheduler, the week stash, the Leave War
and, since `[UNDO-ROSTER-SETTINGS]`, people and settings (`state/undo-wire.ts`). The Tracker keeps its own history.]*

### 3.2 `capture`/`restore` and `signature`

`capture()`/`restore()` are the rollback pair the transaction uses in phases 2 and 6; they must
snapshot **everything a command can mutate**, not just the record map. Tracker's `capture` is
`Object.assign({}, mem)` PLUS a snapshot of `undoStack`/`redoStack`/`active`/`sylDirty`, the course
pointer (`course`/`COURSES`) and the unsaved in-editor flow draft (`SYL`) — all state not derivable
from `mem`, so a rejected gesture restores the exact draft rather than rebuilding it from the
persisted def; Leave War's `capture` is the immutable `state` ref. `signature()`
is an optional cheap monotonic durable-version counter (bumped only in the real persist/restore
paths) so the whole-world debug guard compares a string instead of deep-cloning every store's
`records()` on every commit — which keeps the perf ceilings. Register a store as guarded with
`registerGuardedStore`; register its ambient suppression state (its lock) with
`registerEffectContext` so latched effects replay correctly.

---

## 4. Who and where — actor, origin, boundary

**Actor** (`actor.ts`, `types.ts`) = `{ id; role:'admin'|'member'|'system'; personId?; session }`
— account id + effective role from `SESSION` (`SESSION.role` `main`→`member`), **ownership
`personId` from the `ME`/viewer binding, not `SESSION`** (defense-in-depth parity; real identity
arrives with step-5 sign-in). The system/headless actor has `personId` undefined and is used only
for `seed`/`projection`/`loadWeek` — never for a user restore. Snapshot the actor at command
creation.

**Authorization** is at the gate (`permissions.ts`): `definePermission` per type, `authorize`
checks it; the system actor short-circuits. At step 2 forward writes were permissive (`anyone`); **since
`[ACCOUNTS]` (26 Sep 26) the gate's authority IS `state/perms.ts` (COMMAND_OPS, the §11 matrix) through one resolver
— every registered type mapped, an unmapped one refused — plus a commit-gate check that a member's command changed only
his own records; people waiting for access run nothing.** The edit gates (`canEditSched`, the write functions) stay. Undo/redo are ungated at step 2; **reversal authorization is step 3**: for every
change in an inverse, `permission(originating type)` is evaluated against the CURRENT actor +
ownership, so admin-decides → view-as-member → undo-own-admin-decision is REFUSED (the view-as-member flip is gone since
`[ACCOUNTS]`; the undo list now also empties at every sign-in and sign-out — `endUndoSession`, D148). A joined child's
permission is the PARENT command's declared permission — never caller-selected.

**Publish boundary — the UNPUBLISH model** (`Boundary`; step-3 design §6, owner 18 Sep 26 —
SUPERSEDES the earlier "recovery re-publishes under a NEW id" wording). **Undo of a published day =
UNPUBLISH it** back to an editable working copy (a first-class `sched.unpublish` command + a day-
header button, not just an undo). **The choice is by ACTION, not at republish** (round-4 R4-03):
**unpublish = correct quietly** — edit silently and republish as the **SAME version label**
(Original→Original, AL1→AL1), not shown as an amendment; **a real amendment = do NOT unpublish** —
edit the live working copy and publish the next AL. The single checkable fact — **has the shared
database registered/disseminated this version?** — chooses SILENT vs LOGGED:
not disseminated → fully silent, label freely reusable; disseminated → the quiet correction is still
allowed (owner, 18 Sep) but writes a **line in the history** (traceability). **The old "never reuse
an issued version id" rule is SET ASIDE** — the version LABEL is reused, but **every issuance is kept
as its own immutable snapshot** and the correction is logged, so the "never ERASE" half stands and
nothing is lost. At steps 2/3 there is no shared DB, so nothing is ever disseminated and only the
silent path runs live; the logged path is unit-modelled via `MemoryDoor`. An export/print/CSV is
**not** a boundary event (owner, 17 Sep 26 — `src/state/disclosure.ts`). See memory
`undo-of-publish-semantics`.

---

**Whose changes Undo reverses (owner, D148, 24 Sep 26 — "5 agree").** Undo only ever reverses the signed-in
person's OWN changes, and their list clears when they sign out. It never greys out because someone else changed
something since, and never undoes another person's change: in the database era, an admin can still undo his own
change after a second admin has made one. If someone else has since changed the very same thing, Undo refuses and
says who — it never overwrites their newer work. Settles `[GU-MAYREV]` in `[GLOBAL-UNDO]`; extends the 13 Sep 26
direction (undo per login session, never affecting another user).
**BUILT 28 Sep 26** (the change-recording re-test, `undo/timeline.ts`): the next step is chosen among the signed-in
person's OWN entries (`isOwn` — by person, so his admin step in the member view is still his and refuses "switch back",
D292); `mayReverse` no longer lets an admin reverse anyone's. A `remote` envelope and an orphan projection set a sticky
barrier on every record they wrote WITH their actor (`BARRIER_BY`); the refusal names him (`hooks.nameOf` → his
callsign) or the app ("The app changed this after your action (a posting out ran)"); the posting pass never folds into
the step whose repaint woke it. A stateless revision check refuses a stale record BEFORE any snap; Redo counts its
barrier from its undo's restore (`undoneSeq`). A step blocked by such a sticky barrier refuses ONCE, naming the step the
next press takes, then is passed over — still guarding older steps (the plan's §11.5; on his look card). In one browser
another person's change never reaches the list (it empties at every sign-in); the unit models are `timeline-cr.test.ts`.
**One question decides whether an Undo or Redo may put leave back** (`state/undo-wire.ts leaveConflict`, 25 Dec 26): would it put on the same
hours two entries of one man that the rules keep apart, and that stood together neither when he pressed nor now? What stood beside the step is
kept with it in memory (`UndoEntry.beside`), read as he presses, as he undoes and as he redoes. An entry is known by its id or by when it was
placed, the one coming back like the one there (`heldBids`, `heldInput`: one maker each), so a leave cut, moved or shared out since is known under its
new id; a refusal by who made it and when. The question is asked of each pair, the entry coming back and the entry there: an ATT B beside a
waiting bid is no answer for the ATT C it is made since, and only the entry coming back, standing beside the other now, may return to that half
of the day, or to both where its hours cross noon. The newer entry stays and whoever made it is named (D148, D4093, D4510); a newer medical is named
itself, whoever filed it, and leave no command of this session wrote names nobody. The man named is whoever put leave on those hours; where nobody has, whoever changed it last
(`leaveWriter`); of a medical, its last writer. His day is read in the war of the squadron he is in that day, stored or on screen. Someone else's change to the step's own record is named first, save where a refused bid is one
of the two. His own later step that holds the entry in the way is undone first; where it can never be undone, the older one is said once and passed
over. Where another person's entry stands in the way too, that one is said, since his own can still go. Held by the tables
(`state/undo-leave-table*.test.ts`), by one person's presses alone (`state/undo-leave-own-redo.test.ts`) and at random, the answer worked out apart from the app's ids (`state/undo-leave-random*.test.ts`).

**Undo and Redo reach only the squadron picked (his D2593, 24 Nov 26; D4248, D4249; whole since chat 596, 25 Dec 26).** There is ONE change
stream and one timeline, never a list per squadron. A step belongs to the squadron he had PICKED when he made it (`UndoEntry.madeOn`), whatever
its records name: an input, a sign-in, a right and "+ New squadron" as much as a week or a plan. His Undo or Redo takes only steps of the
squadron picked now (`undo/timeline.ts inUnitView`), and, for the Leave War and the Tracker, only while that squadron's own is loaded
(`stampHolds`). One exception: a step whose records name no squadron, made on a squadron he has since left, is his where he is, as the input
itself is (D2621).

**Changes to who may do what are undone on ONE squadron at a time, and a new change ends Redo on its squadron (his D4590, D4611, built 27 Dec
26; the plan `docs/superpowers/plans/2026-12-26-undo-one-squadron-at-a-time.md`, whose section 16 wins).** Both are marked as a change is
made, in one place (`undo/timeline.ts newChange`), so nothing is ever looked for on another squadron when he presses:
1. **An access change** (a sign-in, its name, its role, the master mark, whether it is switched on; View or Plan; a squadron, its place; a place's
   name or time zone; a man's callsign; and archiving, restoring, posting out or deleting a man with a sign-in, whatever it does to the sign-in, D4614) **ends the Undo and Redo of every access change he made on any OTHER squadron, for good**
   (`UndoEntry.endedBy`). So the ones that can still be taken were always made on one squadron, and none can stand in the way of another.
   What is one is read inside the records and never off the command (`state/access-change.ts`; `access-change.test.ts` classes every field, row and
   door by hand). Looking at another squadron ends nothing.
2. **Any new change of his** ends the Redo of everything he had undone on that squadron, without a word. One that wrote Tracker records alone ends
   nothing (D349). Somebody else's change is judged as before (D148, above). A save that changes nothing as the app reads it is no change
   (`asRead`) and makes no step.

An ended change stays in the list: older steps on its records rest on it, and he is owed its note once, however often he had heard another refusal
of it before. `nextStep` offers it while anything is left behind it; the last one left greys the arrow, which says the note. The words are all in
`undo/notes.ts`, as he approved them (D4611, D4614; `superpowers/briefs/2026-12-27-undo-notes-words.md`; held whole, sentence by sentence, by
`state/undo-access-words.test.ts`), made from what stands as they are said (`state/undo-ended.ts`): what the later change was, what his own thing is
today, compared by what he reads on screen and never by a record's id, and the page to change it on, only where that page's own door, asked with
nothing saved (its `ask`), would take it. None is changed or joined another way without him.

- **May this step go, and if not what does he do?** is one question (`undo/timeline.ts refusalOf`), worked out at every press, for Undo and Redo
  alike (D4551). Nothing of the answer is kept but that he was told it (`UndoEntry.told`).
- **It is asked of the rules, then of the save gate itself, before anything moves:** the restore of that one step is run to the gate's last word and put
  back whole (`gateSays`), so a refusal leaves his page, his squadron and what he typed as they were. Where it stops short of the gate (a week not
  loaded) it is no answer: the press goes on and the write asks again. No rule of the gate is copied for Undo. Never asked while a page is drawn, nor
  of a second step but the one a tail would name.
- **The grey arrow** names the last squadron he changed that he can still pick for that step, in the role in force (`pickHint`): "Pick 149 to
  undo your last change there.", "Pick 149 to redo what you undid there.", else "Nothing to undo." / "Nothing to redo.". Never for an ended change. A
  reason of D350's, or of a step here that can never be taken, is said first.
- **The tail** of anything said once ("Press Undo again for your older change: a day note.", D4611) is added only where the very next press takes that
  change.
- **"+ New squadron"** waits for every step of his made on that squadron (`state/undo-wire.ts workOn`), its Tracker's as `trackerWork` says. The
  squadron named is the one the step in the way was made on (`inTheWay`), read off that step.
- "Not saved" stops the Undo that removes a squadron, wherever it is pressed (D4249, D2825).
- The Tracker's steps are in a list of their own (D349), kept for each squadron: its arrow says the same words by the same rule
  (`ui/topstate.ts trackerWhy`), and work left on a new squadron's Tracker
  stops the Undo that would remove it: "Undo your changes on 151’s Tracker first." while its own Undo can take it back (`undo-bridge.js trackerWaitsOn`), else
  said once and passed over (a student added, a chart saved: `state/undo-wire.ts trackerWork`, that squadron's writes less its own Undo's; in doubt
  it is work and the squadron stays). Once that work is taken off again the squadron's adding can be undone after all (`passedOver`).
- On a screen that cannot hover, a grey arrow hears the tap and says its reason in a passing note (`ui/topbits.tsx PairButton`, `greyTap`; D4252).
- Undo never changes the squadron picked.

**Every refusal.** "Once": said, then passed over while it stands and offered again once it does not (`passedOver`). "Stands": said at every press.

| What he did | What he sees | |
|---|---|---|
| an access change here, then one on another squadron | the ended note; in the member view "Switch back to the admin view to undo that." | once; the last one left, on the grey arrow |
| any step he made as an admin, pressed in the member view | "Switch back to the admin view to undo that." | stands; once he is back in the admin view, by any control, that note goes at once and no other does (`view.ts VIEW_RESET`'s `admin` scope; `ui/switch-back-note.test.tsx`) |
| "+ New squadron" here, then work there that is no access change | "Undo your changes on 151 first."; on its Tracker "…on 151’s Tracker first." | stands |
| a step whose records an ended change, or one said once, still holds (a Quals tick before a callsign) | "A later change touches the same thing and can’t be undone."; a Redo: "An earlier undone change touches the same thing and can’t be redone." | once |
| a step whose records one more holds, which would give a deleted man an OIL award back (that one is passed over without a word; `deadByAward`, D4491) | the same two sentences | once |
| the same behind an archive, a delete, a restore, a posting or a person added | "A later change to a person (added, archived, restored or posted) touches the same thing…" | stands ([UNDO-LIST-MOVES-ON]) |
| a callsign since taken | "Ranger is taken on the roster now, so this can’t be undone." ("…redone."): never "rename one of them first", whose rename is itself the next thing Undo takes, or ends this change (D4614) | stands (the same) |
| a sign-in name since taken; a squadron's last admin | the app's own sentence | stands (the same) |
| (his D4720) a step that goes through and leaves nobody but a master admin able to plan a squadron somebody could plan before | not refused: "Undid: Plan of 150 given · Ranger. Only a master admin can plan 150 now. …", one amber note (`state/planlost.ts`, read at `hooks.tellFirst`, said at `hooks.showBubble`); the same where the step had ended its last Plan and the Undo leaves it ended (`planNotBack`), never where its holder cannot sign in: that step cost the squadron nothing | — |
| a squadron's move whose day has begun (`hooks.begunNote`) | "142’s move to East base has already taken effect, so it can’t be undone. Change it back on Admin → Squadrons."; its Redo, "The day for 142’s move to East base has already begun…" | once, for good |
| a right its sign-in could no longer bear (`unbearable`) | "Something else changed this after your action…", or whoever did, named | once; named, it stands |
| the day published since, the publish not undone | "A day on this week was published after that change — tap Unpublish on that day first…" | stands |
| somebody else changed the same thing since | he is named (D148) | once |
| only the save gate knows why | a day closed for bidding: said once, for good; of a person's record or a setting: once, asked again when one of those changes; else its words | as said |
| a change on a week's saved copy, that week on screen | "…Open a different week first, then undo it." | stands |
| adding, archiving, restoring, deleting, a posting (D350) | grey: "Adding, archiving or restoring a person… aren’t undone here…" | on the grey arrow |

**The fallback, built and off (D4613):** `undo/timeline.ts FALLBACK`. Turned on, an access change ends itself as it is made: none is ever undone, every
other Undo and Redo works as above, and the note is one sentence (`state/undo-access-fallback.test.ts`).

Held by `state/undo-access-*.test.ts` (the random walk among them), `state/undo-redo-ends.test.ts`, `state/undo-empty-save*.test.ts`, the `state/msq-undo-*`
files, `tracker/undo-grey-words.test.tsx` and `state/units-switch.test.ts`.

**An input is ONE record — since the one-rule build (12 Oct 26, `[ALL-AVAIL-AS-MEMBER]`; owner D756, D759 reading 9;
the plan `superpowers/plans/2026-10-11-one-rule-plan.md` §4.9, §4.11).** An input filed for several people was one
record a person (a command over N records); it is now the one record `inputs/<iid>`, its before and after images
whole, the list of its people (`people`) inside them. What follows for Undo:
- **The conflict test is unchanged in kind — per record (D148) — and is therefore per INPUT:** an Undo of a change to
  an input is refused once someone else has changed that same input, where before it was refused only when they had
  changed the same man's record. Two people changing their own parts of one input now change one record.
- **Whose record it is** (`undo/derive.ts ownerOfChange`): the input's ONE person, where it holds exactly one named
  person and nothing beside him (`engine/inputs.ts onlyNamed`); an input for several, or one that holds ALL AVAIL /
  ALL, has no single owner. Whose STEP a change to it is, is the step's own actor (`undo/timeline.ts isOwn`).
- **What a member may reverse of it** is asked of the step's recorded images by the ONE predicate the commit gate
  uses for "this change is his own part" — `state/perms.ts ownPart` (`othersInputs`, through `hooks.ownPart`): his
  own one-person input, or the two images differing only in his own entry being in one list and not the other — so
  his Undo of his own "Take me out" is his. Anything else of another person's asks the filer's rule (`hooks.filerMay`),
  as before.
- **What one record may hold is held at the restore too:** `engine/inputs.ts shapeProblem` runs at the save boundary
  for every command, an Undo's and a Redo's included (`state/store.ts`).
- **One hand on an input's row is one step.** A person put on, taken off, replaced or moved on the row, and a CX,
  red box or "information only" set there, is ONE input command (`ui/reqdoor.ts`): the place he was dragged to, or
  the seat the man replaced takes, is written INSIDE it, so one Undo puts back both. The row itself is never part
  of the step — it is worked out from the input after the command, as §0 says of every request's row.
- **A stored record in the old shape** (`person`, no `people`) restores as it was; nothing is converted (D56).

**The bell's notices ride the input command that owes them (the one-rule build's step 7, 12 Oct 26 — D755 (3), D760,
D769; the plan §4.10).** `notices/<id>` is a record of the scheduler's store (`state/notices.ts`, in the snapshot as
`nt`): every command that enlisted the scheduler ends in `state/sched-commit.ts tellPass`, which sets each input as it
stood before the command against the list as it stands and pushes one notice a person told. So:
- **The maker's Undo removes the notices with the change**, a Redo puts them back image for image; nobody is told
  "it was undone". A restore, a load, a seed, a remote change and a projection make none (only `origin: 'user'` tells).
- **One command, one telling:** the before-image is taken when the command first reaches the scheduler's store
  (`tellBegin` — at `schedStore.capture`, and before an input command's baseline resync), never at its first end; that
  end runs again when a reducer raises a nested command, and a later run takes back what the earlier run of the same
  command told and works the whole command out again from that one before-image.
- **A notice is never rewritten** — so no reader can advance its revision and refuse its maker's Undo. What a person
  has READ is `settings/noticeseen:<pid>`, his own record, by `notices.seen` — a `NOT_STEPS` type — and it names the
  notices by ID, never by time: a Redo puts a notice back with its first time, and it must still be new to its reader.
- **`perms.ts ownPart` does not read the landing mark** (`acc: 'g'`) as something an input says — a restore strips it,
  and read as said it refused a member's Undo of his own "Take me out" on the week on screen.
- **Its Undo module is the input's** (`undo/derive.ts`, `undo/timeline.ts`: `notices` → `inputs`), so a step that told
  someone lands and is described as the input change it is; its store is registered in `state/undo-wire.ts SCHED_COLLS`
  — a test harness that registers its own list must name `notices` too.
- **The commit gate** (`state/perms.ts ownershipViolation`): a member's command may put a notice only beside its own
  change to the input it names, naming himself its maker and addressed to someone else; only his own restore removes one.

**Never taken back, once built at the database step (owner, D4577, 26 Dec 26):** a delete of old data or old files (D4576). Undo reaching one is greyed and says why, and no earlier change is undone to bring deleted data back (the agent's readings).

**What the one undo does NOT take back yet (owner, D350, 28 Sep 26 — "4 ok"):** adding a person, Archive, Restore /
Restore as, Delete (never — D287) and a posting — each writes the Leave War's posting record (`lw.postouts`), deferred
since CMDL-FINISH (CMDLF-002); `OUTSTANDING.md` `[UNDO-POSTING-RECORD]`. Every other roster and settings change is
undoable once `[UNDO-ROSTER-SETTINGS]` lands. **BUILT 28 Sep 26:** people and settings are cut over; the five are
ineligible by the record they write AND by their command type (`NOT_UNDONE_TYPES`), and the greyed button says so
(`NOT_UNDONE_HERE`); an older step taken past one says the later one stays. A roster / settings restore re-checks one
callsign on the roster (D286), the accounts' guards and a man still named somewhere — before the snap and again inside the
restore (`state/roster-restore.ts`); a delete stays dead for the man and his account (`person-delete.ts`).
**Never a step** (`NOT_STEPS`): each person's own seen marks — the bell's
"Mark all read" and a tap on one of its lines (`notices.seen`, 12 Oct 26), the admins'
bell, the welcome-back note, the war's "OK, seen" — and a waiting person's own request. **And never UNDONE by another
step** (the two final code reads, 29 Sep 26 — Fable F4, Astra F1): three of them write into a record an older step also
holds (his roster record's `back`, a war day's list, the requests' `seenBy`), so each seen mark is carried onto every saved
image of that record (`timeline.ts carrySeen` + the `seenOverlay` hook in `state/undo-wire.ts`) — an Undo or a Redo of
that older step never brings the note, the notice or the bell back.
**What a restore itself took away or put back** (U2L fix round 2, 30 Nov 26): inside the restore, just before its write,
the timeline asks the `linesStood` hook which of the records it is about to write stand now, and hands the answer, with
the changes it wrote (what the leave-out left out is not among them), to `reversed` as its third argument. The bell
reads it (`state/undo-wire.ts` → `state/acctlines.ts linesMoved`): an Undo answers only a read line that very Undo took
away, a Redo only one it put back — never a line already gone since an earlier Undo, nor one that stood all along because
the restore left it out. A hook that is not wired hands `stood: null`, and every line of the step counts, as before.
**Where an undo lands** (AM39b; `undo-wire.ts landingOf`): the page of the ACT, read from the step's own area, never from
a consequence folded into it (Astra F2 — a weekend publish carries the war's OIL credit and must still land on Edit
Schedule, the board on its day, the day read out of the week's sign-off record where that is what changed); an input's
undo may stay on the loaded week it lands on or, for an absence, on the Leave War; a calendar change opens Inputs on its
calendar; a change of a man's sign-in, role or rights opens Admin → Users at his row, and pressed there only scrolls to him; so does a name change of an archived man, who has no row on Quals (D672;
`ui-contracts.md` "Undo and Redo leave the screen where it is"). A refusal behind a later add / archive / restore / posting names that act and the way back (Fable F3).

## 5. The checklist — plugging a NEW module or a NEW undo feature in

Any new app/tab/module, and any new undo capability, MUST satisfy this. Raise it in the design step,
not after (owner standing rule; `docs/architecture-direction.md`; memory `new-modules-follow-the-command-layer`).

**A new module that writes data:**

1. **Route every durable write through the command layer.** `commit()` / `cmdCommit` is the one
   forward-write door. No write ends outside a command + `HOOKS.histPush` — anything else is lost on
   reload (CLAUDE.md §Architecture rules, "The persistence funnel").
2. **Stable ids on everything (rids).** Records are keyed by opaque stable ids, never by a human
   string or an array position. Renaming/reordering must move nothing.
3. **No bespoke undo stack.** Do not add a fourth snapshot-undo + own store + own storage seam.
   Emit `user` envelopes; global undo (step 3) drives your undo from the stream.
4. **Implement `EnlistableStore` fully:** `key`, `capture`/`restore` (snapshot *all* mutable state,
   not just records), `records()`, `write()` (§3.1 contract), and `signature()`. Register it
   (`registerGuardedStore`) and register its suppression context (`registerEffectContext`).
5. **Add your logical records to the registry** (`types.ts` `LogicalCollection` + `registry.ts`
   `LOGICAL_TO_BLOB`), classified record / boot-migration / view-preference.
6. **One gesture = one causal closure.** Async out of the reducer; causally-related synchronous
   mutations in ONE reducer; downstream effects join (`txn.child`) or emit as `projection` with
   `causedBy`. Never a stray second `user` envelope for one action.
7. **Defer persist/notify to the boundary** via `cmdDeferEffect`; apply-all-then-rebuild inside
   `write()`; refuse issued/append-only records unless `allowIssued`.

**A new undo feature (per-person, whole-import, global, …):** it is a CONSUMER of the stream, built
on the same seam — never a new stack.

- **The inverse is recorded data, not a re-derivation.** Derive it from the envelope's per-record
  `before`/`after` (reverse order; a `put` with no `before` inverts to `delete`, a `delete` to a
  `put` of its `before`). Apply it as ONE `restore`-origin commit whose reducer enlists exactly
  those records and calls each store's `write()`. Never re-run a reconciler as a guessing pass.
- **A `restore` commit LETS the sync reconcilers run and proves they converge** (step-3 design §3.4,
  Rev 3+): the inverse carries both sides' before-images, so a reconciler pass over the fully-restored
  world derives nothing. Do NOT add a reconciler-suppression token (it would hide a non-fixpoint and
  chain drift to a later wrong cause); the property tests assert zero restore-caused projections for
  isolated scenarios, production logs a diagnostic (never throws). Re-install `HIST.lock`/`lw.hist`
  only to stop a legacy step being pushed.
- **Authorize at reversal time** against the CURRENT actor + the FORWARD actor's role + per-record
  ownership (`mayReverse`, step-3 §5); redo carries the same gate. Choose the next step among the current person's OWN
  entries only (D148) — another person's is passed over, never refused on.
- **A write that only records what a person has SEEN is never a step** (add its type to `NOT_STEPS`, `undo/timeline.ts`)
  — its revision still tracked, so nothing reads as out-of-band (the change-recording re-test, B1). If it writes into a
  record a step also holds, give `seenOverlay` (`state/undo-wire.ts`) its case, or an older step's Undo / Redo brings the
  unseen state back.
- **A cross-record rule a restore could break** (a callsign two men would share, an account guard) is asked twice — before
  the view moves and inside the restore before any write — over the ONE combined candidate (`state/roster-restore.ts`);
  never a loader's forgiving repair.
- **Honour the publish boundary — the UNPUBLISH model** (step-3 §6): undo of a publish is an explicit
  unpublish back to a working copy; a quiet correction republishes as the SAME version LABEL, keeping
  each issuance as an immutable snapshot (never ERASE) and, once disseminated, writing a history line
  (the reuse-the-id half of the old rule is deliberately set aside — see memory
  `undo-of-publish-semantics`).
- **Conflict = refuse-whole** at first (step 3): if any target record's revision advanced past what
  the timeline expects, roll back the whole inverse and report plainly.
- **Scope drives snap-to-context**: `scope` on every entry lets an off-screen undo navigate to where
  the change was before repainting. *(This is the owner's 13 Sep 26 "snap-to-page" undo — backlog item
  `[XWEEK-UNDO]`, built in global undo phase 2 and archived 24 Sep 26; the one gap left, an input-only undo that
  does not jump to its week, is `[GLOBAL-UNDO]` GU-E5.)*

If a proposed feature can't be expressed as "emit/consume envelopes over this seam", that's the
signal to stop and revisit the design — not to add a parallel mechanism.

### Insights annotations (D518, D525, D529–D531)

`insights.role.set` is a user command in `{ module:'insights', weekId }`, enlisting only `insights.roles`.
`insights.role/<encoded-id>` records reconstruct their own supported identity/value; the command-stream mapper
persists physical `settings/missionrole:<encoded-id>` rows. Settings capture deliberately excludes this namespace.
The store's capture/restore/records/signature/write and changed-record permission gate are registered centrally.
The global timeline derives exact before/after inverses, expected revisions, actor eligibility and week/day landing;
role-only restore invalidates transient targets and repaints Insights without scheduler post-restore mutation,
pending reconciliation, signature pruning or OIL writes. Annotation dates are navigation context, not a programme
publication-boundary key: publication cannot block Undo of a display annotation. History says formation/role/context,
old/new side, actor and date; no-op, Later and refusal emit no role line.

The actual fresh-identity transport is day-template application. `pickDayTpl` enlists the scheduler and role stores
before replacing the day; validated seeds are a joined `insights.role.copy` child. Day/answers/save batch/Undo are one
closure and roll back together. Copy scope checks preexisting formation IDs and destination records for collisions.
Template seeds stay outside ordinary day content. Tracking is a separate `settings/insights` global-Undo record.

## 6. Worked example — the one absence record ([ARCH-STACK] step 4, 20 Sep 26)

Approved leave is the Raptor Input; the Leave War keeps only requests, OIL credits and notices. So
every absence gesture is ONE `user` envelope carrying real records on BOTH stores, and undo is plain
replay — no reconciler re-derives anything:

- Approve on the war: the requests' `lw.cell` lists + the Input put (`lw` = war id).
- Un-approve / remove / move approved leave: the Input put/delete (a split mints a second Input) +
  the request re-created where it applies.
- File on the Inputs page over a bid: the Input put + the bid's `lw.cell` list (the clashing half
  gone, a notice added when someone else filed it); sick over leave: the medical put + the leave
  trimmed, in the same envelope.
- Publish a weekend/PH day: the book records + the replaced bids' `lw.cell` lists.
- An OIL award ([OIL-AWARD-IS-A-GRANT], 29 Sep 26): ONE ledger entry, its own record `lw.ledger/<entry id>` — the
  ledger is recorded one record per entry, so an Undo conflicts only with a later change to the SAME entry (a person
  delete dropping another man's future award no longer blocks it). A clear that takes a bid and an award is one
  envelope carrying the `lw.cell` list and the `lw.ledger` entry; a batch credit to N people is one envelope of N
  entries. A new entry's id is opaque and never re-minted, so an undone entry's key is never reused.

**Every door re-checks the rules, including redo.** `schedWriteRecords` (the restore body) calls the
absence gate's `vetRestore` after replaying Inputs: a restore that would put two leaves on the same
time, or leave over a medical, is refused whole with the blocker named (clash check B7). The war
re-reads the Inputs after a restore through its ordinary Raptor-notify subscription.
