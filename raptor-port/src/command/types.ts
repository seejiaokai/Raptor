/* [ARCH-STACK] Step 2 — the one write/command layer (ADDITIVE).

   This module ADDS a command gate + a record-level change stream and runs them
   ALONGSIDE today's machinery (persistAll / HOOKS.histPush / the three snapshot
   undo stacks all stay and behave exactly as today). Every FORWARD write is
   routed through commit(), which calls today's in-place writers and then emits
   an envelope onto the stream. Undo/redo are NOT routed through commit() at
   Step 2 — they run exactly as now (design §0/§3.2).

   The stream is the foundation later steps consume (Step 3 global undo, Step 5
   record-level persistence + Dataverse). No cutover of persistence or undo
   happens here — those are Steps 3/5. Nothing here changes a rendered byte
   (tfin.js 728/0) or how persistence/undo currently behave.

   Design of record: docs/superpowers/specs/2026-09-16-arch-stack-2-command-layer-design.md
*/

/* WHERE a change came from (design §3.3). Only `user` is an undo entry (Step 3
   consumes it); `remote` applies silently (emit:false, no echo); `projection`
   /`restore`/`seed` emit locally but are never undo entries. */
export type Origin = 'user' | 'remote' | 'projection' | 'restore' | 'seed'

/* The logical record collections — the DERIVED-from-code registry (design §3.1).
   A logical record is the unit undo/persistence/sync reason about; several may
   share one physical blob (the LOGICAL_TO_BLOB map in registry.ts). Rows are
   NESTED in the day record: a slot edit yields ONE `days` Change, not a day +
   a row Change (R3-6). */
export type LogicalCollection =
  // scheduler — per day (`<wk>#<di>`): the day, its slice of the mutable book, its muted warnings; and the week's two
  // format stamps (`<wk>`) — [DB-READINESS] group A, phase 1: the records follow the stored rows (state/weekrows.ts)
  | 'days' | 'sched.book' | 'sched.mutes' | 'sched.week'
  // scheduler — every issued version of a day, written once (`<wk>:<verId>~<n>` — the Original is sequence 0, n the
  // withdrawals before it went out), and every Unpublish beside it; an Unpublish never touches the issuance (R2-04)
  | 'sched.issuance' | 'sched.retraction'
  // the other scheduler-side stores
  | 'inputs' | 'plan' | 'people' | 'settings' | 'insights.role'
  // the bell's notices — one record a person told that an input he is in was changed (state/notices.ts)
  | 'notices'
  // off-week session memory (the weekstash) — one record per stashed week, so a
  // protected-week clear that drops it rolls back atomically ([CMDL-FINISH] §6)
  | 'weekstash'
  // leave war (per-cell so the revision map is cell-granular — R4-005); one opening balance per person and counter, one
  // posting window and one personnel label per person ([DB-READINESS] group A, phase 3 — leavewar/state/rows.ts)
  | 'lw.cell' | 'lw.war'
  | 'lw.ledger' | 'lw.opening' | 'lw.balance' | 'lw.grade' | 'lw.oilpolicy' | 'lw.postouts' | 'lw.label' | 'lw.current' | 'lw.config'
  // ANOTHER squadron's stored war, written only by Admin → Users' Archive, Restore, Restore as and Delete of its man while
  // another war is loaded (multi-squadron batch 1, A3 — leavewar/state/foreign.ts): his posting window, his war records,
  // his ledger entries; each id `<unit>@<local>`, so the gate's section 7 asks about THAT squadron
  | 'lwx.profile' | 'lwx.rec' | 'lwx.ledger'
  // tracker (the v3: keys)
  | 'trk.marks' | 'trk.dates' | 'trk.roster' | 'trk.layout' | 'trk.syls'
  | 'trk.plan' | 'trk.pace' | 'trk.lulls' | 'trk.eventinfo' | 'trk.catalogue' | 'trk.courses'
  // the Tracker's flex settings — one row, a Setting: the admin's (D1006, D1014)
  | 'trk.flex'

export type Module = 'sched' | 'inputs' | 'plan' | 'people' | 'settings' | 'lw' | 'trk' | 'insights'

/* The undo-scope key (design §3.7). Step 3 keys the retiring snapshot stacks on
   scope.module + origin so a foreign module's command never pushes another's
   stack; Step 2 only records it. */
export type Scope =
  | { module: 'sched'; weekId: string }
  | { module: 'insights'; weekId: string }
  | { module: 'inputs' }
  | { module: 'plan' }
  | { module: 'people' }
  | { module: 'settings' }
  | { module: 'lw'; warId: string }
  | { module: 'trk'; courseId: string; sylId: string; student?: string }

/* WHO made the change (design §3.5). Since [ACCOUNTS] (26 Sep 26, D166): the
   account id and its role from SESSION (`main` -> `member`), and the person the
   account belongs to — signing in makes you that callsign, so personId is the
   real person, not a "View as" lens (retired). `pending` and `off` are people
   signed in without access (D204): every forward command refuses them, except a
   pending person asking for access (`principal` = his sign-in name). (`guest` went
   with the guest view, his D2239.)
   `system` is ONLY the explicit seed / load / projection actor, never inferred
   for a user (Astra R1-4). Its personId is undefined (Fable R4-6). */
export interface Actor {
  id: string
  role: 'admin' | 'member' | 'pending' | 'off' | 'system'
  personId?: string
  principal?: string
  session: any
}

/* A derived per-record diff (design §3.1). `Change` is a DERIVED OUTPUT
   (per-record deep-equal after apply), never a Command input. */
export interface Change {
  op: 'put' | 'delete'
  collection: LogicalCollection
  id: string
  staged?: boolean
  before?: unknown
  after?: unknown
}

/* The publish boundary flag Step 3 reads to choose silent-reverse vs
   forward-withdrawal (design §3.4). `crossable` flips to false on an explicit,
   monotonic disclosure signal keyed by the issued id. */
export interface Boundary {
  /* 'publish' — a day was issued (an Original or an AL). 'unpublish' (Step 3,
     §6.5) — an issued day was retracted back to a working copy. Both carry the
     issued id(s) in `ids`; the derived publication barrier (§6.3) reads them. */
  kind: 'publish' | 'unpublish'
  ids: string[]
  crossable: boolean
}

/* One recorded envelope on the stream (design §3.1). */
export interface CommitEnvelope {
  seq: number
  at: string
  actor: Actor
  origin: Origin
  scope: Scope
  type: string
  changes: Change[]
  boundary?: Boundary
  causedBy?: number
  /* per-logical-record revisions AFTER this commit (design §3.3), keyed
     `${collection}/${id}`. Undo (Step 3) pins the causal result's revisions. */
  revs?: Record<string, number>
  /* WHICH SQUADRON EACH WORLD HELD when the command was made (the reshape plan §3.2 A-v): `{ lw: 'u142' }` for a command
     that wrote the Leave War loaded then, `trk` for the Tracker's. Their record ids name no squadron (the storage door adds
     it), so Undo reads the squadron here — its record keys (`<collection>/<unit>@<id>`, in `revs` too) and whether the
     step's world still holds that squadron. Set by the record-key hook (setRecordKeyHook); absent with no world door. */
  stamp?: Record<string, string>
  /* remote changes apply silently — the fold/persistence subscriber does not
     echo them (design §3.3). Annotated now; consumed at Step 5. */
  emit?: boolean
  /* WHICH box a text command wrote — the command's `meta.key`, copied as a fact (the change-recording plan B8, §11.7):
     Undo's words read it ("a take-off time"), never a label string stored at write time (design §8.2) */
  detail?: string
}

/* A store that can be enlisted in a transaction (design §3.2). In-place
   singleton mutation has no write seam to auto-hook, so each wrapped writer
   calls txn.enlist(store) BEFORE mutating (Fable R4-3). */
export interface RecordEntry {
  collection: LogicalCollection
  id: string
  /* OPTIONAL only so a write() DELETE entry can omit it; a store's records()
     output and every 'put' entry always carry it. */
  value?: unknown
  /* [CMDL-FINISH] §3 — only meaningful in a write() ENTRY (the inverse record-set
     an undo applies): 'delete' REMOVES the record, 'put' (the default) creates or
     overwrites it. A store's records() output leaves it undefined (records are
     just current state). */
  op?: 'put' | 'delete'
}
export interface EnlistableStore {
  /* identity for the enlisted-set map (one per physical store) */
  key: string
  /* deep snapshot for rollback (opaque; only restore() reads it) */
  capture(): unknown
  /* roll back to a snapshot from capture() — real even with legacy persistAll
     installed, because the side-effects were latched, not executed (§3.2 ph.6) */
  restore(snap: unknown): void
  /* enumerate the store's current logical records, keyed `${collection}/${id}`.
     Used to derive Change[] (before vs after) and by the whole-world debug
     guard to catch a change in an un-enlisted store. */
  records(): Map<string, RecordEntry>
  /* OPTIONAL cheap whole-store signature for the debug guard (design §3.2):
     the scheduler's histSnap() / LW's historySnap() are already computed
     strings, so the guard compares them instead of deep-cloning records() of
     every registered store on every commit (keeps the perf ceilings). Falls
     back to a records()-derived signature when absent. */
  signature?(): string
  /* OPTIONAL batch, delete-aware, per-collection record write ([CMDL-FINISH] §3,
     F8/GU-007). Applies ALL entries to live state first, THEN one derived-index
     rebuild; persist + HOOKS.histPush + notify release at the TRANSACTION
     boundary (phase 8) via cmdDeferEffect, NEVER inline — so a multi-store
     restore never reconciles on a half-applied world. Called ONLY from a reducer
     that already enlisted this store, and never opens its own command. The undo
     step (Step 3) is the consumer; at CMDL-FINISH it is built + unit-tested but
     has no production caller (no stream-driven undo yet). `opts.allowIssued`
     lets the restore path write append-only-intended issued records
     (sched.issuance); a normal write refuses them (C7). `opts.restore`
     marks this write as an undo/redo restore, so a store that keeps DERIVED
     per-week state (the scheduler's input landings) can re-reconcile it against
     the restored records — never on an ordinary forward write ([GLOBAL-UNDO] §11/C3). */
  write?(entries: RecordEntry[], opts?: { allowIssued?: boolean; restore?: boolean }): void
  /* OPTIONAL: this store reads its rows in from the saved copy at the moment it joins a command, so its image has
     moved, by design, between the command's start and its enlist — and to rows no command body wrote. The engine's
     "a store joins as it stood when the command began" test (command/commit.ts enlist, U2 fix round 12) is not asked
     of it. Read off the REGISTERED object only, so nothing made up for one command can claim it. */
  readonly loadsAsItJoins?: boolean
}

/* The reducer's handle onto the open transaction (design §3.2). */
export interface Txn {
  /* snapshot a store before mutating it (dynamic enlistment) */
  enlist(store: EnlistableStore): void
  /* a commit/commitAs raised from inside the reducer JOINS this transaction
     (shared snapshot set, shared rollback, ONE envelope, changes appended). */
  child(cmd: Command): void
  /* declare the publish boundary for this commit (design §3.4) */
  boundary(b: Boundary): void
  /* the actor/origin this transaction is running as (read-only) */
  readonly actor: Actor
  readonly origin: Origin
}

/* apply = SYNCHRONOUS mutation only. Async prompts/reads (uiPrompt, confirms,
   await sSet) are moved OUTSIDE commit; causally-related mutations stay in ONE
   reducer (design §3.2 / R3-004). */
export interface Command {
  type: string
  scope: Scope
  meta?: any
  apply: (txn: Txn) => void
  /* OPTIONAL per-command optimistic-concurrency guard ([CMDL-FINISH] §3, F8):
     keyed `${collection}/${id}` → the revision the caller read before staging
     this command. Checked at phase 5 — a mismatch REJECTS as `conflict` and
     rolls back. The undo step (Step 3) is the consumer that pins these; at this
     step no production path sets it (the only checker in use is MemoryDoor in
     tests), so it is latent. */
  expectedRevs?: Record<string, number>
}

/* commit() outcome. A queued (subscriber-raised) commit returns
   { queued:true, done } — not a synchronous final result (R3-007); by the time
   the outer commit() returns, `done` is already resolved (synchronous drain,
   Fable R4-5). */
export type CommitResult =
  | { ok: true; seq: number; envelope: CommitEnvelope }
  | { ok: false; reason: 'conflict' | 'invalid' | 'unauthorized' | 'refused'; message?: string }
  | { queued: true; done: Promise<CommitResult> }

export function isOk(r: CommitResult): r is { ok: true; seq: number; envelope: CommitEnvelope } {
  return (r as any).ok === true
}
export function isQueued(r: CommitResult): r is { queued: true; done: Promise<CommitResult> } {
  return (r as any).queued === true
}
