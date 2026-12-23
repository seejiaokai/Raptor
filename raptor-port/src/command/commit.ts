/* [ARCH-STACK] Step 2 — the commit gate + transaction engine (design §3.2).

   commit(cmd) opens a transaction and drives the nine phases:
     1. derive actor+origin (§3.5); authorize cmd.type. Reject => nothing applied.
     2. snapshot by EXPLICIT enlistment (txn.enlist) — dynamic, covers the full
        transitive write set incl. causal children. A whole-world debug guard
        (signatures of registered stores) fails the commit if a change appears
        in an un-enlisted store.
     3. apply the reducer (synchronous). A commit/commitAs raised from inside the
        reducer JOINS this transaction (txn.child) — shared snapshot, shared
        rollback, ONE envelope. Causally-related mutations stay in one reducer.
     4. derive Change[] by per-record deep-equal over every enlisted record.
     5. conflict + hard-invariant checks. (put-once on issued records is NOT
        hard-enforced here — Step 3, §3.4.)
     6. on any failure: restore the snapshots, discard the latched effects, emit
        nothing.
     7. emit the envelope; assign seq; advance the per-record revision (§3.3).
     8. release the latch => today's histPush/persistAll/notify/toast run AS
        THEY ALWAYS DID (additive), each carrying its captured suppression token.
     9. drain the post-commit queue SYNCHRONOUSLY, inside the outermost commit():
        a commit a subscriber raises during delivery is ENQUEUED (not nested)
        and drained after, subscribers seeing envelopes strictly in order.

   Undo/redo are NOT routed through commit() at Step 2 (design §0). Legacy
   persistence + the snapshot undo stacks stay authoritative; this layer records
   ALONGSIDE them.
*/
import type {
  Command, CommitEnvelope, CommitResult, Actor, Origin, Change, Boundary,
  EnlistableStore, RecordEntry, Txn,
} from './types'
import { deriveActor, systemActor } from './actor'
import { authorize } from './permissions'
import { deepClone, deepEqual } from './util'
import { captureContexts, installContexts } from './latch'
import { checkHardInvariants } from './harness'

/* ---- module state -------------------------------------------------------- */
let SEQ = 0
type Phase = 'idle' | 'reducer' | 'post'
let phase: Phase = 'idle'
let active: TxnState | null = null
/* is the running command's own reducer (its `apply`) on the stack — the only stretch of the reducer phase in which
   another command may join it (dispatch, below) */
let applying = false
/* the store the engine itself is putting back as it was, this moment — a refused command's rollback, or the
   whole-world guard's restore of a store changed without being enlisted. The reducer phase's one other stretch in which
   a guarded row may be written (isWritingOwnChanges, below): a restore writes each row back through the same door the
   command wrote it by (state/people-settings-commit.ts restoreSettings). WHICH store, never just "a restore is
   running": any command may enlist a store of its own making, and that store's `restore` is code like any other — it
   may not write another store's guarded rows because the engine happens to be calling it. */
let restoring: EnlistableStore | null = null
function putBack(store: EnlistableStore, snap: unknown): void {
  const was = restoring
  restoring = store
  try { store.restore(snap) } finally { restoring = was }
}
let deliveringSeq: number | undefined = undefined
/* [CMDL-FINISH] §2.1(1) — the CAUSE a phase-8/9-raised commit chains to. Unlike
   deliveringSeq (live only during phase-9 subscriber delivery), causalSeq is live
   across BOTH phase 8 (deferred legacy effects — the LW notify that wakes the
   reconciler) AND phase 9. Set to a pipeline's OWN seq at finalize; a no-op
   pipeline (nothing finalized) keeps its inherited cause so `N → no-op projection
   → changing projection` still chains to N (R2-009). Saved/restored around every
   runPipeline; never −1. */
let causalSeq: number | undefined = undefined

const stream: CommitEnvelope[] = []
const subscribers: Array<(env: CommitEnvelope) => void> = []
const guardedStores: EnlistableStore[] = []
const revisions = new Map<string, number>()
let conflictChecker: ((changes: Change[]) => string | null) | null = null

interface Enlisted { store: EnlistableStore; before: Map<string, RecordEntry>; snap: unknown }
interface Deferred { fn: () => void; snaps: unknown[] }
interface TxnState {
  cmd: Command
  actor: Actor
  origin: Origin
  enlisted: Map<string, Enlisted>
  deferred: Deferred[]
  boundary?: Boundary
  causedBy?: number
  env: CommitEnvelope
  api: Txn
  /* [CMDL-FINISH] CMDLF-012 — a joined child's expectedRevs, merged here so the
     phase-5 conflict check covers the child's staged base too, not only the
     root's (a child-joined command's optimistic guard was silently discarded). */
  childRevs?: Record<string, number>
  /* phase 2's picture of every registered store, taken before `apply` ran — kept so a store is judged, as it enlists,
     against how it stood when the command BEGAN (enlist, below — U2 fix round 12) */
  guardBefore?: Map<string, GuardEntry>
  /* an enlist the engine refused. Kept, and thrown again as `apply` returns: the body is code like any other and may
     swallow the refusal it was thrown, then write on — the command is refused all the same (round 12) */
  refusal?: string
}
interface QueuedCommit {
  cmd: Command; actor: Actor; origin: Origin; causedBy?: number
  /* [CMDL-FINISH] §2.1(4) / CMDLF-002 — the suppression contexts captured when
     this commit was enqueued (HIST.lock / lw.hist / …). Re-installed for the
     duration of its drained pipeline so a Raptor-driven LW projection's
     recordHistory sees the lock exactly as it did at raise time and pushes NO
     stray undo step. */
  snaps: unknown[]
  resolve: (r: CommitResult) => void
}
const queue: QueuedCommit[] = []

/* [ARCH-STACK-4] phase 0 (design §20.1, §21.1, §22.1, §23.1) — ONE command's
   durable writes land all-or-nothing. The storage whiteboard is installed here
   (by `wirePersist`, identity when unset — headless tests, the parity harness).
   The outermost dispatch opens ONE whiteboard transaction and closes it after
   the queue drains, so the command's whole causal closure (in-reducer persists,
   both latch drains, drained projections) reaches the postman as ONE group.
   Every pipeline takes a SAVEPOINT: a RETURNED refusal rolls the whiteboard back
   to that pipeline's savepoint only; a THROW out of the pipeline (a phase 8/9
   effect after the seal) means the command happened, so its writes stay. The
   interface is structural so the command layer never imports storage. */
export interface TxnSavepoint { readonly before: unknown }
export interface TxnHandle {
  savepoint(): TxnSavepoint
  rollbackTo(sp: TxnSavepoint): void
  release(sp: TxnSavepoint): void
  commit(): void
  abort(): void
}
/* [DB-READINESS] group A, phase 4.1 (plan §2.7) — who opened the group: the outermost command's type and actor, handed
   to the wrapper so the group's change-log batch can name them (state/changebatch.ts), even when that command itself
   changed nothing and only what it drained did (F3-10). */
export interface TxnInfo { type: string; actor: Actor }
export interface TxnWrapper { transaction(info?: TxnInfo): TxnHandle }
let txnWrapper: TxnWrapper | null = null
let openTxn: TxnHandle | null = null
export function setTxnWrapper(w: TxnWrapper | null): void { txnWrapper = w }

/* ---- public + internal entry points -------------------------------------- */

/* public: forward user writes. Actor+origin derived internally. */
export function commit(cmd: Command): CommitResult {
  return dispatch(cmd, deriveActor(), 'user')
}

/* internal: sync/seed/restore/projection supply actor+origin explicitly.
   NOT exported from the module index. A restore (Step 3 undo/redo) also supplies
   `causedBy` = the seq of the user entry it reverses (design §3.2), so the
   restore's own projection children chain to it and the reconciler-fixpoint
   assertion (§3.4) can name the restore. Only meaningful for a top-level raise
   (a restore is always dispatched outside any reducer); a reducer-join or a
   phase-8/9 enqueue derive their own cause and ignore this. */
export function commitAs(
  cmd: Command,
  opts: { actor: Actor; origin: Origin; causedBy?: number; acceptRestore?: () => string | null },
): CommitResult {
  return dispatch(cmd, opts.actor, opts.origin, opts.causedBy, opts.acceptRestore)
}

/* [CMDL-FINISH] §2.1(5) — a projection commit: the SYSTEM actor + `projection`
   origin. This is how a reconciler (LW sync, People auto-archive, Tracker) emits
   its causally-related child write: raised from inside a reducer it JOINS the
   parent (ONE envelope); raised at phase 8/9 it ENQUEUEs with the parent's seq as
   its cause. `commitAs` stays unexported — reconcilers use this narrow door. No
   `definePermission` is needed for projection types: the system actor
   short-circuits authorize (permissions.ts:49). */
export function commitProjection(cmd: Command): CommitResult {
  return dispatch(cmd, systemActor(), 'projection')
}

function dispatch(cmd: Command, actor: Actor, origin: Origin, causedBy?: number, acceptRestore?: () => string | null): CommitResult {
  /* a commit raised from INSIDE a running reducer JOINS the open transaction */
  if (phase === 'reducer' && active) {
    /* …BUT ONLY FROM INSIDE THAT COMMAND'S OWN `apply` (U2 fix round 9, rule 3 — the security reader's S8-1, S8-2, S8-4;
       the plan read's proof through a guarded store's `signature()`). The reducer phase also runs code that is not the
       command: the begin hooks, the permission resolver, the whole-world guard's signatures, the transaction wrapper's
       savepoint, the conflict checker, the record-key hook, the invariants, a rollback's restores. A commit raised
       from any of those used to join the open command — its changes rode that command's envelope, under its origin and
       its cause — so page code joined a hand-made change into the timeline's own Undo, or into one of the app's own
       system commands. Raised there — by `commit`, `commitAs` or `commitProjection` alike — it is refused before any
       join or queue, as an ordinary returned refusal: nothing of it is applied, enlisted or deferred, and the command
       being opened or checked goes on untouched. Neither honest begin hook commits (engine/editlog.ts elogAdoptHeld
       only defers; leavewar/sansunfiled.ts only reads). */
    if (!applying) return { ok: false, reason: 'refused', message: 'no command may be raised while another is being opened or checked' }
    active.api.child(cmd)
    /* the child's changes are appended to the parent envelope at parent phase 4;
       nothing is sealed yet, so return a live reference to the parent env. */
    return { ok: true, seq: -1, envelope: active.env }
  }
  /* a commit raised while delivering envelopes (a subscriber reaction) is
     ENQUEUED, never nested (design §3.2 ph.9). */
  if (phase === 'post') {
    return enqueue(cmd, actor, origin)
  }
  /* outermost: run the pipeline, then drain everything it queued, synchronously.
     The finally is load-bearing (Fable-1): if a deferred legacy effect or a
     subscriber throws during phase 8/9 (a sync pass on odd data, a whiteboard
     quota error, a listener bug — things that today just log and let the edit
     stick), the exception must NOT leave the dispatcher wedged in 'post'/'reducer'
     — otherwise every later commit() enqueues into a dead txn (never applies) and
     every notify() defers into it (repaints stop). Reset unconditionally.
     [CMDL-FINISH] §2.1(3) / C6 — drainQueue runs in the finally, so a throw in
     phase 8/9 still drains the items an earlier subscriber enqueued (each drained
     pipeline is isolated), instead of leaving them to fire on the next unrelated
     commit with their stale captured cause. The pipeline's throw is rethrown
     AFTER the drain + reset. */
  let result: CommitResult | undefined
  const wtx = txnWrapper ? txnWrapper.transaction({ type: cmd.type, actor }) : null
  openTxn = wtx
  try {
    result = runPipeline(cmd, actor, origin, causedBy, acceptRestore)
  } finally {
    try { drainQueue() } finally {
      phase = 'idle'; active = null; openTxn = null; applying = false; restoring = null
      /* §21.1b — a RETURNED refusal of the outermost pipeline leaves nothing in
         storage (its savepoint already put the keys back; abort makes it
         explicit). A throw (result undefined) is a command that happened. */
      if (wtx) { if (result && 'ok' in result && result.ok === false) wtx.abort(); else wtx.commit() }
    }
  }
  return result!
}

function enqueue(cmd: Command, actor: Actor, origin: Origin): CommitResult {
  let resolve!: (r: CommitResult) => void
  const done = new Promise<CommitResult>(r => { resolve = r })
  /* [CMDL-FINISH] §2.1(2) / C10 — chain a cause to NON-`user` origins only. A
     projection/restore/seed raised in phase 8/9 belongs to the causal closure of
     the pipeline that raised it; a `user` commit raised then (a member editing
     their own row from a reaction) is its OWN undo entry, independent — never
     folded into another envelope's closure. causalSeq is the phase-8/9-live
     cause (fallback deliveringSeq for the phase-9 delivery window). */
  const causedBy = origin === 'user' ? undefined : (causalSeq ?? deliveringSeq)
  /* CMDLF-002 — capture the ambient suppression contexts NOW; drainQueue
     re-installs them so the drained pipeline records as it would have inline. */
  queue.push({ cmd, actor, origin, causedBy, snaps: captureContexts(), resolve })
  return { queued: true, done }
}

function drainQueue(): void {
  /* strictly in enqueue order; each drained item may itself enqueue more. A
     throwing queued pipeline resolves as invalid rather than starving the rest
     of the queue (Fable-1). Each item's captured suppression contexts are
     installed for the duration of its pipeline (CMDLF-002). */
  while (queue.length) {
    const q = queue.shift()!
    const restore = installContexts(q.snaps)
    let res: CommitResult
    try { res = runPipeline(q.cmd, q.actor, q.origin, q.causedBy) }
    catch (e) { res = errResult(e) }
    finally { restore() }
    q.resolve(res)
  }
}

/* ---- the pipeline -------------------------------------------------------- */
/* HOOKS RUN AS EVERY LOCAL PIPELINE'S REDUCER BEGINS (phase 3, before `apply`) — [DB-READINESS] group A, the group-wide
   walk's finding H2 (30 Sep 26). The board's in-place edits and a text box make their change FIRST and open the command
   that saves it right after (state/view.ts afterSchedMutate's self-wrap, ui/textedit.ts); the history line that change
   logs arrives with no command running. The edit log holds such a line and hands it over here, so it is kept among
   THIS command's latched effects — the edit and its line one saved group, one change-log batch — and dropped with it if
   the command is refused. Only a person's own command (origin `user`) adopts: a projection the app runs in the same turn
   (the Leave War's sync) or a remote change never carries someone's line. */
/* …A HOOK MAY ALSO ASK FOR A RESTORE, and is handed the envelope (chat 156, the four reads of 0eaacc411 — Fable's F2 and
   F5): an admin's Undo of a SANS tick he put on owes the man a line, judged against how things stood as the restore began
   (leavewar/sansunfiled.ts wireSansBackBefore), and that note is taken only for a command of the module that can change a
   posting or a tick. Origins default to a person's own commands, as before. */
const beginHooks: Array<{ fn: (env: CommitEnvelope) => void; origins: readonly Origin[] }> = []
export function onPipelineBegin(fn: (env: CommitEnvelope) => void, origins: readonly Origin[] = ['user']): () => void {
  const h = { fn, origins }
  beginHooks.push(h)
  return () => { const i = beginHooks.indexOf(h); if (i >= 0) beginHooks.splice(i, 1) }
}

function runPipeline(cmd: Command, actor: Actor, origin: Origin, causedBy?: number, acceptRestore?: () => string | null): CommitResult {
  const env: CommitEnvelope = {
    seq: -1, at: '', actor, origin, scope: cmd.scope, type: cmd.type,
    changes: [], causedBy, emit: origin !== 'remote',
    ...(cmd.meta && typeof cmd.meta.key === 'string' ? { detail: cmd.meta.key } : {}),
  }
  const txn: TxnState = { cmd, actor, origin, enlisted: new Map(), deferred: [], env, api: null as any }
  txn.api = makeTxnApi(txn)
  active = txn
  phase = 'reducer'
  for (const h of beginHooks.slice()) if (h.origins.includes(origin)) h.fn(env)
  /* [CMDL-FINISH] §2.1(1) — this pipeline's causal context. INHERIT the cause it
     was raised with (a queued projection's captured causedBy); finalize replaces
     it with this pipeline's OWN seq once it emits. A no-op keeps the inherited
     cause so a no-op projection that raises a changing projection still chains to
     N (R2-009). Restored to the enclosing value in the finally — a drained
     pipeline never leaks its cause into the next drained item. */
  const savedCausal = causalSeq
  causalSeq = causedBy
  /* §22.1 — this pipeline's savepoint on the one whiteboard transaction */
  const wtx = openTxn
  const sp = wtx ? wtx.savepoint() : null
  let rolledBack = false
  try {
   try {
    // phase 1 — authorize
    if (!authorize(cmd.type, actor, cmd.meta)) {
      throw new CmdError('unauthorized', `type ${cmd.type} not permitted for ${actor.role}`)
    }
    // phase 2 — whole-world guard: signatures of every registered store, pre-apply
    const guardBefore = guardSnapshot()
    txn.guardBefore = guardBefore
    // phase 3 — apply the reducer (children join via txn.child)
    // (…the one stretch in which another command may join this one: `applying`, at the head of dispatch)
    applying = true
    try { cmd.apply(txn.api) } finally { applying = false }
    // an enlist refused inside the body stands, whatever the body did with the throw (round 12 — enlist, below)
    if (txn.refusal) throw new CmdError('invalid', txn.refusal)
    // phase 2 (check) — a change in an un-enlisted registered store is a bug
    guardCheck(guardBefore, txn)
    // phase 4 — derive Change[] by per-record deep-equal over enlisted records
    txn.env.changes = deriveChanges(txn)
    // phase 5 — conflict + hard invariants
    // [CMDL-FINISH] §3 (F8) — the SCOPED, per-command optimistic-concurrency
    // guard: each expectedRevs entry must still match the current revision, else
    // the base the caller staged against has moved and this commit is a stale
    // conflict (rolled back, emits nothing). Checked against the PRE-finalize
    // revision map (finalize bumps them). The undo step is the consumer at Step 3.
    checkExpectedRevs(cmd.expectedRevs)     // the root command's staged base
    checkExpectedRevs(txn.childRevs)        // [CMDL-FINISH] CMDLF-012 — every joined child's too
    if (conflictChecker) {
      const c = conflictChecker(txn.env.changes)
      if (c) throw new CmdError('conflict', c)
    }
    const bad = checkHardInvariants(txn.env)
    if (bad) throw new CmdError('invalid', bad)
    // Only the timeline's top-level restore can need a final view check. All
    // record checks have passed, but a window that cannot close can still veto
    // the step. Like the other checks this cannot join a write to the command.
    if (origin === 'restore' && acceptRestore) {
      const refusal = acceptRestore()
      if (refusal) throw new CmdRefused(refusal)
    }
    // phase 7 — emit, UNLESS the command changed no record. An empty-change
    // commit (a refused/no-op write — e.g. an unsigned publish that toasted and
    // returned) records NO envelope: no seq, nothing on the stream, no revision
    // advance, no subscriber delivery — but its latched repaints STILL release
    // below, so a no-op that repainted looks exactly as it did pre-Step-2
    // (design approach decision #5). A reducer THROW is the separate path above
    // (rollback + emit nothing); this is the clean, non-throwing no-op.
    if (txn.env.changes.length) finalize(txn)
  } catch (e) {
    // phase 6 — rollback: restore snapshots, discard latched effects, emit nothing
    rollback(txn)
    /* …and a registered store the body changed WITHOUT enlisting goes back too (round 12). The whole-world check does
       this when `apply` returns; a body that threw — or was refused at an enlist — never reached it, and its change
       to a store held in memory (the roster) stayed, for the next honest save of that record to carry. */
    if (txn.guardBefore) restoreUnenlisted(txn.guardBefore, txn)
    /* §23.1 — a RETURNED refusal: this pipeline's durable writes (an inline
       persist inside the reducer) go back too — only this pipeline's */
    if (wtx && sp) { wtx.rollbackTo(sp); rolledBack = true }
    active = null
    return errResult(e)
  }

  // phases 8 + subscriber delivery run at 'post' so a reaction enqueues
  const emitted = txn.env.changes.length > 0
  phase = 'post'
  let firstErr: unknown = undefined
  const take = (e: unknown) => { if (e !== undefined && firstErr === undefined) firstErr = e }
  try {
    take(releaseLatch(txn))              // phase 8 — legacy effects, with suppression tokens (always)
    if (emitted) take(deliver(txn.env))  // phase 9 — stream consumers (in order); reactions enqueue
    take(releaseLatch(txn))              // any effect a subscriber deferred DURING delivery (Fable-9)
  } finally {
    active = null                        // never leave a dead txn active (dispatch's finally also guards)
  }
  if (firstErr !== undefined) throw firstErr   // surface it AFTER the phase/active reset (Fable-1)
  // an un-emitted no-op returns ok with seq -1 (nothing was recorded)
  return { ok: true, seq: emitted ? txn.env.seq : -1, envelope: txn.env }
  } finally {
    causalSeq = savedCausal   // restore the enclosing cause (§2.1(1))
    if (wtx && sp && !rolledBack) wtx.release(sp)   // it happened (or threw after the seal): keep its writes
  }
}

function finalize(txn: TxnState): void {
  txn.env.seq = SEQ++
  // [CMDL-FINISH] §2.1(1) — this pipeline now HAS a seq; a commit its phase-8/9
  // effects raise chains to it (a no-op that never reached here keeps the cause
  // it inherited — R2-009).
  causalSeq = txn.env.seq
  txn.env.at = new Date().toISOString()
  if (txn.boundary) txn.env.boundary = txn.boundary
  // per-record revision map (§3.3): every authoritative write advances the
  // touched record's revision; the envelope pins the causal result's revisions.
  /* A-v (the reshape plan §3.2): the worlds' squadrons are stamped on the envelope first, and each record is counted
     under the key the hook gives it — `<collection>/<unit>@<id>` for a Leave War or Tracker record — so 142's and 149's
     `lw.config/all` are two records to Undo, never one */
  const stamp = keyHook ? keyHook.stamp(txn.env.changes) : undefined
  if (stamp) txn.env.stamp = stamp
  const revs: Record<string, number> = {}
  for (const c of txn.env.changes) {
    const key = keyHook ? keyHook.key(c, stamp) : `${c.collection}/${c.id}`
    const next = (revisions.get(key) || 0) + 1
    revisions.set(key, next)
    revs[key] = next
  }
  txn.env.revs = revs
  stream.push(txn.env)
}

function deliver(env: CommitEnvelope): unknown {
  deliveringSeq = env.seq
  let firstErr: unknown = undefined
  try {
    /* isolate each subscriber so one throwing consumer does not stop the others
       from seeing the envelope (Fable-1); return the first error afterwards. */
    for (const fn of subscribers.slice()) {
      try { fn(env) } catch (e) { if (firstErr === undefined) firstErr = e; console.error('[commit] subscriber threw', e) }
    }
  } finally {
    deliveringSeq = undefined
  }
  return firstErr
}

/* ---- the transaction API handed to reducers ------------------------------ */
function makeTxnApi(txn: TxnState): Txn {
  return {
    get actor() { return txn.actor },
    get origin() { return txn.origin },
    /* A STORE JOINS THE COMMAND AS IT STOOD WHEN THE COMMAND BEGAN (U2 fix round 12, R11-1 and R11-2 — the security
       reader's S11-1, the fresh Opus reader's 1 and 2, Fable's 1). The before-image is taken HERE, at the moment the
       body enlists, and everything the gate judges is the difference from it. So whatever the body did to the store
       BEFORE enlisting it was already "before": in no recorded change, never judged, kept. Ranger (142's member)
       wrote his own sign-in a master admin's, then enlisted the settings store and made a harmless change — ok, no
       change recorded — and went on to make a squadron and give Plan of 149 at the real doors; Hunter switched 149
       off on Kestrel's bell the same way; Ranger changed Kestrel's person in memory, moved the saved roster on, then
       enlisted the people store. And the engine knew a store by its key alone: a made-up object enlisted as
       "settings" made the real store's enlist a no-op and blinded the whole-world check to it. Three rules:
         1. ONE KEY, ONE STORE. A key a registered store holds is enlisted only as that very object, and a key already
            enlisted only as the object enlisted under it.
         2. THE BEFORE-IMAGE IS THE COMMAND'S START. For a store phase 2 photographed: its saved image (`capture`, what
            its records and a rollback come from) is the one phase 2 took — whatever the body has done to the live
            world since is then still to be recorded, an honest order (the posting pass puts the roster back to what
            is saved before it enlists: leavewar/sync.ts, revertUnsavedPeople) — OR it has been brought up to a live
            world that has not moved since phase 2 (the scheduler's saved image trails a write made outside every
            command, and a command brings it up before enlisting: sched-commit.ts resyncBeforeEnlist; nothing of the
            body's is in it). Anything else — the image moved AND the world moved, or the image moved to something
            that is not the world — is a before-image holding the body's own writes: refused. The entry is recorded
            with phase 2's snapshot first, so the rollback puts the store back as the command found it.
            A store that reads its rows in from the saved copy as it joins (state/plan-foreign.ts — "it loads before
            it joins") says so (`loadsAsItJoins`) and is not asked: its image moves by design, to rows no body wrote.
         3. A REFUSAL HERE STANDS. It is thrown, and kept on the transaction (`refusal`): a body that swallows the
            throw and writes on is refused as its `apply` returns. */
    enlist(store: EnlistableStore) {
      const refuse = (msg: string): never => { if (!txn.refusal) txn.refusal = msg; throw new CmdError('invalid', msg) }
      const reg = guardedStores.find(s => s.key === store.key)
      const had = txn.enlisted.get(store.key)
      if ((reg && reg !== store) || (had && had.store !== store)) refuse(`a store enlisted as "${store.key}" is not that store`)
      if (had) return
      const snap = store.capture()
      const pre = reg && !store.loadsAsItJoins ? txn.guardBefore?.get(store.key) : undefined
      if (pre && !stoodAsBegun(store, snap, pre)) {
        txn.enlisted.set(store.key, { store, before: new Map(), snap: pre.snap })
        refuse(`store "${store.key}" changed before it was enlisted`)
      }
      txn.enlisted.set(store.key, {
        store,
        before: cloneRecords(store.records()),
        snap,
      })
    },
    child(cmd: Command) {
      /* a joined child inherits the PARENT's declared permission (Fable R4-7):
         no re-authorization. It shares the snapshot set (its enlist calls add to
         txn.enlisted), the rollback, and the ONE envelope. [CMDL-FINISH]
         CMDLF-012 — its expectedRevs join the parent's phase-5 conflict check
         (checked pre-finalize, same as the root's). */
      if (cmd.expectedRevs) txn.childRevs = Object.assign(txn.childRevs || {}, cmd.expectedRevs)
      cmd.apply(txn.api)
    },
    boundary(b: Boundary) { txn.boundary = b },
  }
}

/* ---- change derivation --------------------------------------------------- */
function cloneRecords(m: Map<string, RecordEntry>): Map<string, RecordEntry> {
  const out = new Map<string, RecordEntry>()
  for (const [k, e] of m) out.set(k, { collection: e.collection, id: e.id, value: deepClone(e.value) })
  return out
}

function deriveChanges(txn: TxnState): Change[] {
  const changes: Change[] = []
  for (const { store, before } of txn.enlisted.values()) {
    const after = store.records()
    const keys = new Set<string>([...before.keys(), ...after.keys()])
    for (const k of keys) {
      const b = before.get(k)
      const a = after.get(k)
      if (a && !b) {
        changes.push({ op: 'put', collection: a.collection, id: a.id, after: deepClone(a.value) })
      } else if (b && !a) {
        changes.push({ op: 'delete', collection: b.collection, id: b.id, before: b.value })
      } else if (b && a && !deepEqual(b.value, a.value)) {
        changes.push({ op: 'put', collection: a.collection, id: a.id, before: b.value, after: deepClone(a.value) })
      }
    }
  }
  return changes
}

/* ---- the whole-world debug guard ----------------------------------------- */
function storeSignature(s: EnlistableStore): string {
  if (s.signature) return s.signature()
  const parts: string[] = []
  for (const [k, e] of s.records()) parts.push(k + '=' + JSON.stringify(e.value))
  parts.sort()
  return parts.join('')
}
interface GuardEntry { sig: string; snap: unknown; store: EnlistableStore }
function guardSnapshot(): Map<string, GuardEntry> {
  const m = new Map<string, GuardEntry>()
  for (const s of guardedStores) {
    /* capture the restorable snapshot AND, separately, the guard signature.
       [ARCH-STACK] follow-up #1 (SR-005): the signature must come from
       storeSignature(s) (i.e. s.signature()), NOT the capture() string. The old
       `typeof snap==='string' ? snap : …` shortcut was only valid while
       capture()===signature(); the scheduler store now returns a LAGGING BASELINE
       from capture() while signature() stays LIVE (histSnap()), so reading the
       signature off capture() would compare the stale baseline before and after
       and blind the whole-world guard. guardCheck below also compares against
       storeSignature(s), so both ends must use the same (live) function. */
    const snap = s.capture()
    const sig = storeSignature(s)
    m.set(s.key, { sig, snap, store: s })
  }
  return m
}
function guardCheck(before: Map<string, GuardEntry>, txn: TxnState): void {
  /* a change in an un-enlisted registered store is a missing txn.enlist() (a
     programming bug). Restore the offending store from its snapshot BEFORE
     throwing so the guard failure is all-or-nothing (Codex-1) — otherwise the
     un-enlisted store stays mutated while the commit returns invalid, defeating
     the guard and the atomicity contract. The throw then rolls back the enlisted
     stores too. */
  const bad = restoreUnenlisted(before, txn)
  if (bad) throw new CmdError('invalid', `un-enlisted store "${bad}" changed during ${txn.cmd.type} — a txn.enlist() is missing`)
}
/* every registered store changed since phase 2 and not enlisted, put back as phase 2 found it; the first one's key.
   "Enlisted" is THAT object under its key, never just the key (round 12: enlist refuses another object under a
   registered key, and this does not take one for the store either). */
function restoreUnenlisted(before: Map<string, GuardEntry>, txn: TxnState): string | null {
  let bad: string | null = null
  for (const s of guardedStores) {
    if (txn.enlisted.get(s.key)?.store === s) continue // enlisted stores are allowed to change
    const rec = before.get(s.key)
    if (rec && rec.sig !== storeSignature(s)) {
      putBack(rec.store, rec.snap)
      if (!bad) bad = s.key
    }
  }
  return bad
}
/* does this store, about to be enlisted, still hold the before-image the command began with (enlist's rule 2)? `snap`
   is its saved image now, `pre` phase 2's picture of it. The saved image is compared first — for the stores whose
   image is one string (the settings, the roster, the schedule) that is the whole cost on every honest enlist; the
   live signature is worked out only when the image has moved. */
function stoodAsBegun(store: EnlistableStore, snap: unknown, pre: GuardEntry): boolean {
  if (typeof snap === 'string') {
    if (snap === pre.snap) return true
    const sig = storeSignature(store)
    return sig === pre.sig && snap === sig
  }
  /* an image that is no string cannot be told from the live world by comparing the two: the world unmoved, or the
     image unmoved */
  return storeSignature(store) === pre.sig || deepEqual(snap, pre.snap)
}

/* [CMDL-FINISH] §3 (F8) — the scoped optimistic-concurrency check, against the
   PRE-finalize revision map (finalize bumps them). Shared by the root command
   and every joined child (CMDLF-012). */
function checkExpectedRevs(exp: Record<string, number> | undefined): void {
  if (!exp) return
  for (const key of Object.keys(exp)) {
    const have = revisions.get(key) || 0
    if (have !== exp[key]) throw new CmdError('conflict', `stale revision for ${key}: expected ${exp[key]}, have ${have}`)
  }
}

/* ---- latch release + rollback -------------------------------------------- */
function releaseLatch(txn: TxnState): unknown {
  /* run EVERY deferred effect even if one throws (Fable-1): one bad subscriber
     must not starve the others (histPush/persistAll/notify all need to run).
     Return the first error (the tail aggregates + rethrows once, after the phase
     reset) to preserve today's error visibility without wedging the dispatcher. */
  let firstErr: unknown = undefined
  /* [ARCH-STACK-4] §22.3 — EVERY deferred effect runs, however deep: an effect
     that defers another (the scheduler's histPush now defers persistAll during
     phase 8) is drained in the same release, bounded at 8 rounds, then a
     diagnostic and one final drain. */
  let rounds = 0
  while (txn.deferred.length) {
    if (++rounds > 8) {
      console.warn('[commit] deferred effects still re-deferring after 8 rounds — final drain', txn.cmd.type)
      if (rounds > 9) { txn.deferred.length = 0; break }
    }
    const batch = txn.deferred.splice(0)   // effects deferred DURING this drain re-queue onto txn.deferred
    for (const d of batch) {
      const restore = installContexts(d.snaps)
      try { d.fn() } catch (e) { if (firstErr === undefined) firstErr = e; console.error('[commit] deferred effect threw', e) } finally { restore() }
    }
  }
  return firstErr
}
function rollback(txn: TxnState): void {
  for (const { store, snap } of txn.enlisted.values()) putBack(store, snap)
  txn.deferred.length = 0 // discarded, never run
}

/* ---- errors -------------------------------------------------------------- */
type CmdErrorKind = 'conflict' | 'invalid' | 'unauthorized' | 'refused'
class CmdError extends Error {
  kind: CmdErrorKind
  constructor(kind: CmdErrorKind, message: string) {
    super(message); this.kind = kind
  }
}
/* [CMDL-FINISH] §6 / R3-003 — a DELIBERATE refusal (a protected-week clear, an
   off-week edit), NOT a bug. Thrown from a reducer it triggers the same phase-6
   rollback as any CmdError (every enlisted store is restored), but it is SILENT:
   errResult maps it to `{ok:false, reason:'refused'}` and — being a CmdError —
   it never hits the bug-shaped console.error below. The wrapper reads the result
   and maps `ok:false`→false rather than surfacing a scary log. */
export class CmdRefused extends CmdError {
  constructor(message: string) { super('refused', message) }
}
function errResult(e: unknown): CommitResult {
  if (e instanceof CmdError) return { ok: false, reason: e.kind, message: e.message }
  // a reducer that threw mid-way is a rolled-back, invalid command (property (a)).
  // Surface it — the {ok:false} is not read by today's call sites, so without this
  // a reducer bug that used to reach the console goes silent (Fable-12).
  console.error('[commit] reducer threw (rolled back)', e)
  return { ok: false, reason: 'invalid', message: (e as any)?.message || String(e) }
}

/* ---- latch API for wired legacy effects (phases 2-5) --------------------- */
/* a legacy side-effect calls this: if a commit is in flight, the effect is
   deferred (to run at phase 8 with its captured suppression token) and true is
   returned; otherwise false and the caller runs it inline exactly as today. */
export function deferEffect(fn: () => void): boolean {
  if (active && (phase === 'reducer' || phase === 'post')) {
    active.deferred.push({ fn, snaps: captureContexts() })
    return true
  }
  return false
}
export function isCommitting(): boolean {
  return active != null && (phase === 'reducer' || phase === 'post')
}
/* IS THIS WRITE ONE OF THE RUNNING COMMAND'S OWN CHANGES (U2 fix round 11, R10-1 — Fable's 1, the security reader's
   S10-1, the fresh Opus reader's 1, Astra's 1)? True only inside the command's own `apply` (a joined child's runs
   inside it), and — for the store a caller names as its own — while the engine puts THAT store back (a rollback, the
   whole-world guard's restore). `isCommitting()` is true for the
   WHOLE pipeline, and most of that is not the command: the begin hooks run before the before-image is taken; the
   deferred effects and the stream's listeners run after the changes are sealed and judged. A row written in any of
   those is in no command's recorded changes — the gate never sees it — yet it was kept (the pipeline's savepoint is
   released after the post phase). So "is a command running" was the wrong test for "may a guarded row be written":
   Ranger (142's member) wrote his own sign-in a master admin's from a `deferEffect` of a harmless save, then made a
   squadron and gave Plan of 149; Kestrel (149's admin) made Osprey an admin from an `onCommit` listener, nobody told;
   a begin hook's write landed before the before-image, so the gate took it as saved. Every guard of "written only
   inside a command" asks this instead (state/people-settings-commit.ts the settings write hook, state/units.ts,
   state/person-delete.ts, state/roster-add.ts). `isCommitting()` stays for what it was made for: the latch — "is
   there a command to defer to, or to queue behind". */
/* …AND, FOR A STORE THE CALLER NAMES, ONLY ONCE THAT STORE IS ENLISTED (U2 fix round 12, R11-1). "Inside the body" was
   still too wide: a store's before-image is taken when the body enlists it, so a row written in the body BEFORE that
   was no change of the command's — unjudged, kept (enlist, above). Asked with a store, the answer inside the body is
   true only when that very object is already enlisted — by key alone a made-up store under the same key answered for
   it. So the settings write hook refuses a guarded row written ahead of the enlist in its own words, and a known
   setting written there becomes a joined command that enlists first and is recorded. Asked with no store — "am I
   inside a command's body at all" — as before. */
export function isWritingOwnChanges(ownStore?: EnlistableStore): boolean {
  if (active == null || phase !== 'reducer') return false
  if (ownStore != null && restoring === ownStore) return true
  if (!applying) return false
  return ownStore == null || active.enlisted.get(ownStore.key)?.store === ownStore
}
/* [CMDL-FINISH] §2.1(5) — a reconciler router needs to tell a NESTED causal child
   (raised while the reducer is still running → child-joins the parent) from a
   phase-8/9 raise (→ enqueues). `isInReducer()` is true only during phase 3. */
export function isInReducer(): boolean {
  return active != null && phase === 'reducer'
}
export function commitPhase(): 'idle' | 'reducer' | 'post' { return phase }
/* the envelope of the command now running — its changes are final from phase 4, so a phase-8 effect can read which records
   the command wrote ([DB-READINESS] group A, phase 6 (c): the holder base moves only for the days a command's rows name).
   null outside a command. */
export function activeEnvelope(): CommitEnvelope | null { return active ? active.env : null }
/* has the command now running enlisted this store yet? (its before-side is then set: what the store's records change
   from here on rides the command's changes). False outside a command. Read by the scheduler's input command, which
   decides from it whether the bell's before-image follows its resync (state/sched-commit.ts — fix read 8, fault W). */
export function isEnlisted(key: string): boolean { return !!active && active.enlisted.has(key) }

/* ---- stream + subscriptions ---------------------------------------------- */
export function onCommit(fn: (env: CommitEnvelope) => void): () => void {
  subscribers.push(fn)
  return () => { const i = subscribers.indexOf(fn); if (i >= 0) subscribers.splice(i, 1) }
}
export function commandStream(): readonly CommitEnvelope[] { return stream }
export function revisionOf(collection: string, id: string): number {
  return revisions.get(`${collection}/${id}`) || 0
}

/* ---- the record-key hook (the reshape plan §3.2 A-v) ----------------------
   Undo compares records by key: the revision counted here, the envelope's `revs`, the expected revisions a restore pins.
   A Leave War or Tracker record's id names no squadron — each squadron has a world of its own and the storage door adds
   the squadron — so `lw.config/all` was one record for 142 and 149: an Undo in 142 was told "a later change touches the
   same thing" about 149's change, and a background change in 149 barred a 142 step for good. The hook (installed by
   state/undo-wire.ts, built in undo/derive.ts recordKey) stamps the envelope with each world's squadron as the command
   ends and gives each record its key: `<collection>/<unit>@<id>` for those worlds, the second store's rows keyed as the
   war's own record they are, every other record `<collection>/<id>` as before. None installed: as before. The command
   layer imports nothing of Undo, hence the hook. */
export interface RecordKeyHook {
  /** the squadron each world held, for the worlds these changes wrote — or undefined */
  stamp(changes: readonly Change[]): Record<string, string> | undefined
  /** the record's key, given the envelope's stamp */
  key(c: Change, stamp: Record<string, string> | undefined): string
}
let keyHook: RecordKeyHook | null = null
export function setRecordKeyHook(h: RecordKeyHook | null): void { keyHook = h }

/* ---- store registration for the debug guard ------------------------------ */
export function registerGuardedStore(s: EnlistableStore): void {
  if (!guardedStores.some(x => x.key === s.key)) guardedStores.push(s)
}

/* ---- conflict checker (MemoryDoor in tests; Step 5 real) ----------------- */
export function setConflictChecker(fn: ((changes: Change[]) => string | null) | null): void {
  conflictChecker = fn
}

/* ---- test-only reset ----------------------------------------------------- */
export function _resetCommandEngine(): void {
  SEQ = 0; phase = 'idle'; active = null; applying = false; restoring = null; deliveringSeq = undefined
  stream.length = 0; subscribers.length = 0; guardedStores.length = 0
  revisions.clear(); queue.length = 0; conflictChecker = null
  txnWrapper = null; openTxn = null; keyHook = null
}
