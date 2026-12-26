/* [ARCH-STACK] Step 3 — the one global undo timeline (design §3–§5, §8).

   A single append-only timeline over the command stream replaces the three
   snapshot stacks. It subscribes to onCommit, folds each user action and its
   transitively-caused projection children into ONE UndoEntry (a causal closure),
   and drives undo/redo by REPLAYING recorded inverse data through each store's
   write() seam — never a reconciler re-derivation (§2, the bug family it
   dissolves).

   Built ADDITIVELY in phase 1: the timeline records and can drive undo, but no
   module is CUT OVER yet (setCutoverModules is empty in production until phase
   2+), so every entry is ineligible and globalUndo/globalRedo are no-ops live —
   the legacy stacks still drive the buttons. The engine + its property tests are
   what phase 1 delivers; the cutover wires it to the buttons (§9, phase 2).

   State is module-level `let`s + functions, the app's own idiom (view.ts,
   commit.ts). Design of record: 2026-09-17-arch-stack-3-global-undo-design.md
*/
import {
  onCommit, commandStream, revisionOf, definePermission, anyone, deriveActor,
} from '../command'
import { commitAs, CmdRefused, commitPhase } from '../command/commit'
import { deepEqual } from '../command/util'
import type {
  Actor, Change, CommitEnvelope, EnlistableStore, Module, RecordEntry, Scope, Txn,
} from '../command'
import type { RecordCtx, RecordOwner, UndoEntry } from './types'
import {
  deriveContexts, deriveOwners, invertClosure, recordKeyIn, sharesKeys, weekOf, dayKeyOf, stampKey } from './derive'
import { describeEntry, bubbleText } from './describe'
import { UNIT } from '../engine/unitview'
import { unitOf } from '../storage/unitid'

/* ---- pluggable app hooks (snap, bubble, locks, publish-day resolve) ------- */
export type PendingLanding = { accept: () => string | null; land: () => void }
export interface UndoHooks {
  /* BEFORE EVERY UNDO AND REDO (U2 fix round 4, part 2 — state/acctlines.ts tellMovesFirst): the app's own work that
     must not be lost to a restore is done first — a squadron move whose day has come and is not yet told, since a
     restore may rewrite or remove the very account and rights its telling is read from. Called first of all, before
     the step is picked: what it writes is the app's own command, out of band, never a step of this list. */
  tellFirst?(): void
  /* snap-to-context: bring an off-screen week/war/course into view before the
     inverse applies (§8.1). Multi-context loads happen before any write. `entry`
     is passed so the consumer can tell a week context that is weekstash-ONLY (an
     off-week edit whose only records are the stash blob) from one carrying loaded-
     week records — the former must NOT loadWeek, or the target week becomes CURWEEK
     and the CURWEEK stash-write guard then refuses the off-week apply (C7). */
  loadContext?(ctx: RecordCtx, entry: UndoEntry): void
  /* A landing that drops open work waits for the restore's final check and lands on success only. */
  snapView?(entry: UndoEntry, dir: 'undo' | 'redo'): void | PendingLanding
  /* pop the undo/redo bubble (§8.2). */
  showBubble?(text: string): void
  /* B1 — carry a seen mark (`type`, its change `seen`) onto an image of the same record an older step will restore:
     return the image with the seen state on, or the same object when nothing changes (carrySeen) */
  seenOverlay?(type: string, seen: Change, image: unknown): unknown
  /* an undo or a redo just SUCCEEDED ([DRAFT-PENDING], 28 Sep 26 — Astra DP-04): the change history writes its line
     here, on the days the step touched, outside the undo timeline so an undo can never undo its own record. Never
     called on a refusal. */
  reversed?(entry: UndoEntry, dir: 'undo' | 'redo', restore?: { changes: Change[]; stood: ReadonlySet<string> | null }): void
  /* WHICH OF THE RECORDS THIS RESTORE IS ABOUT TO WRITE STAND NOW (U2L fix round 2 — the blind read of round 1, Fable 1):
     asked inside the restore, just before its write, of the changes it will write (what the leave-out left out is not
     among them); the answer — whatever ids the consumer cares to name — is handed to `reversed` with those changes, so
     it can tell a record this very restore took away or put back from one that was already gone, or already there
     (state/undo-wire.ts: the bell lines an Undo's or Redo's answers are owed for). Not wired: `stood` is null. */
  linesStood?(changes: Change[]): ReadonlySet<string>
  /* §3.4 — re-install HIST.lock + lw.hist for the restore's duration ONLY, to
     stop a legacy step being pushed; returns a restore(). Does NOT gate the
     reconcilers (they read the private SYNCING). */
  reinstallLocks?(): () => void
  /* §6.3 — resolve a publish boundary's issued verId to its day, when the
     closure carries no days/sched.issuance key to read it from. */
  resolvePublishDay?(id: string): { weekId: string; di: number } | null
  /* §6.2/C5 — a per-entry scheduler adjustment run INSIDE the restore reducer (so
     its mutation is enlisted/derived into the envelope), AFTER the inverse writes.
     Undo of a PUBLISH boundary clears the day's sign-offs (re-sign on republish,
     GU5-005) rather than restoring the pre-publish signed state the inverse carries.
     `pulledBack` (walk W3 F-w3-1, 24 Sep 26) — the days whose publication, made AFTER
     this entry, has since been undone: the entry's recorded images predate that
     publish, so they still carry the sign-offs it spent, and must not hand them back. */
  postRestore?(entry: UndoEntry, dir: 'undo' | 'redo', pulledBack: Array<{ weekId: string; di: number }>): void
  /* the CURRENT effective actor for mayReverse (§5); defaults to deriveActor(). */
  currentActor?(): Actor
  /* A DOMAIN RULE THE RESTORE MUST OBEY (the absence-record re-test, W3-F8, 26 Sep 26): the timeline's own conflict
     test knows only "touches the same thing", so a bid put back by Undo or Redo onto a day a medical had since been
     filed on — a war record beside an Inputs record, no shared key — stood on the sick day. The module that owns a
     rule answers here: the sentence that refuses the restore, or null. Asked BEFORE the view snaps, so a refusal moves
     nothing. */
  /* The Plan check needs the step itself to check who may give or end Plan. */
  restoreRefusal?(changes: Change[], dir: 'undo' | 'redo', entry?: UndoEntry): string | null
  /* D148, D4093 — MAY THIS UNDO OR REDO PUT LEAVE BACK WHERE IT WAS (state/undo-wire.ts leaveConflict): the conflict that lies between
     DIFFERENT records, which the "touches the same thing" test never meets. `beside` is what it is judged against, kept on the step. */
  leaveConflict?(entry: UndoEntry, changes: Change[], dir: 'undo' | 'redo', since: number): LeaveConflict | null
  beside?(changes: Change[]): UndoEntry['beside']
  squadronRefusal?(entry: UndoEntry, dir: 'undo' | 'redo'): string | null
  /* [POST-OUT-OUTCOMES] (the plan's Round 2, Astra round-2 2, Fable round-2 1): a step whose restore would put a DELETED
     man back (state/person-delete.ts deletedRestoreProblem) can NEVER be taken — a delete is final — so the dispatcher
     passes over it when it chooses the next step (it stays in the list, still guarding older steps that share its
     records), and the button never stalls behind it. The sentence, or null. */
  /* (`entry` — the step itself: what it was, where it was made; person-delete.ts tells a war step's approval by its module) */
  deadRefusal?(changes: Change[], dir: 'undo' | 'redo', entry?: UndoEntry): string | null
  /* D148 (24 Sep 26) — "if someone else has since changed the very same thing, Undo refuses and SAYS WHO". The name a
     person goes by on screen (his callsign), or null — through a hook so the timeline stays free of the roster
     (the change-recording plan B6.3). */
  nameOf?(actor: Actor): string | null
  /* THE FILER'S RULE, asked of a step's recorded images (the group input, plan §3.13): may this person reverse a
     change to an input that is ANOTHER man's — one he filed for him, a kind he may file for others, the members'
     switch on now? `before` / `after` are the record as the step found and left it (null: created / deleted). Through
     a hook so the timeline stays free of the permission module's roster and settings; none installed = never. */
  filerMay?(cur: Actor, before: unknown, after: unknown): boolean
  /* IS THIS CHANGE TO AN INPUT HIS OWN PART OF IT — his own one-person request, or himself taken out of (put back
     into) an input he shares (state/perms.ts ownPart; the one-rule plan §4.9, Fable F5)? None installed: the record's
     one `person`, as before. */
  ownPart?(cur: Actor, before: unknown, after: unknown): boolean
  /* D1263 — WHICH RECORDS THE STEP CHANGED ON A DAY ALREADY CLOSED FOR ITS MAKER (a member's Leave War day not open for
     him: state/perms.ts lwClosedKeys). Asked once, as the step is recorded, and kept on the entry: only an Undo of such a
     step may put a bid back on a closed day (verifiedWarRestore). None installed: none. */
  closedAtStep?(changes: Change[], actor: Actor): string[]
  /* A RECORD A RESTORE PUTS BACK ONLY TO NO ONE (fix read 4, claim 2 — the Opus read's §2; his D2218): a bell line its
     step wrote for a man who has since moved squadron has left his bell for good, so an Undo or Redo putting it back
     would write to another squadron's bell what no one there may write, and show nobody anything. Such a record is left
     out of the restore, the rest of the step going through without it. None installed: nothing left out. */
  /* (Piece B — the reshape plan §4.3 "At the restore": a right whose man has moved since its start, one on another man's
     sign-in, any right of a step that changed an account's man, a Plan by one who is not a master admin, a removal of a
     right not stored. The hook is handed the step — the holders it recorded, `stoodBefore` — and the restore's other
     changes, to see a re-link in it. A step this leaves nothing to write commits nothing and is blocked for good.) */
  leaveOut?(change: Change, dir: 'undo' | 'redo', entry?: UndoEntry, changes?: Change[]): boolean
  /* Piece B — the man and the link day of each grant row's account a step touches, asked once as the step is recorded and
     kept on it (`holders`). None installed: none kept. */
  holdersAtStep?(changes: Change[]): UndoEntry['holders'] | undefined
  /* Piece B, guardrail 1 — a restore that changes an account's man while a right given since stands on that sign-in would
     carry it to the other man: the record key of that right (`collection/id`), so the step is blocked for good, naming who
     wrote it. None installed, or null: none. */
  standingKey?(changes: Change[], dir: 'undo' | 'redo', entry: UndoEntry): string | null
  /* A RIGHT AN UNDO OR REDO TURNS ON IS DATED TODAY (fix read 9, fault A — Fable 1, the fresh Opus read's O9-2; his
     D2218, D2223): a grant or the master mark put back with the day its step recorded, after the man moved squadron,
     brought back a line his move had retired. The image is re-dated BEFORE the restore is named for verifiedReplay, so
     the image vouched for is the one written (state/perms.ts restoreRedated). None installed: written as recorded. */
  /* (fix read 10, fault E — O10-1, Fable F10-5): `offAt`, the moment the right went off — an Undo's: the step's own
     moment (`madeAt`); a Redo's: its Undo's (`undoneOn`) — so a right put back with no move of its man since keeps its
     recorded day, as the world it puts back had it. */
  /* (fix read 12, fault E — Astra 2): `stood`, the record as it stood just before the latest restore the OTHER way wrote
     it — the right or link that restore took away, with the day an earlier restore had given it (`stoodNow` reads it). */
  redate?(change: Change, dir: 'undo' | 'redo', offAt?: number, stood?: unknown): Change
  /* the record a restore is about to write, as it stands now (only the rights and links the redate hook dates); none
     installed: nothing kept */
  stoodNow?(change: Change): unknown
  /* A-v (the reshape plan §3.2) — WHICH SQUADRON A WORLD HOLDS NOW: the Leave War's (`lw`) or the Tracker's (`trk`) — the
     gate's own probes (state/perms.ts lwUnitNow, trkUnitNow). A step stamped with a world's squadron is eligible only
     while that world holds it again, asked at selection and again just before the restore writes. None installed: every
     stamp holds (no world door, one war). */
  worldNow?(world: 'lw' | 'trk'): string | null
  /* HAS HE LEFT THIS SQUADRON: it stands, and he can no longer pick it with rights to change it (he has moved, or lost his Plan of it) —
     read by his ACCOUNT, whatever view he is in. None installed: never. */
  hasLeft?(unit: string): boolean
  /* the squadron's number, for the words that name it (D4248, D4249); null once it is gone, or would be with `changes` made. None installed: no such words. */
  squadronNum?(unit: string, changes?: readonly Change[]): string | null
  /* IS THIS STEP WORK ON A SQUADRON THESE CHANGES TAKE AWAY (his D4249: "+ New squadron" is undone only while the new one is empty)? */
  workOn?(step: UndoEntry, changes: readonly Change[]): boolean
  /* would a right stand on a sign-in that cannot bear it, were these changes made now (a Plan on a member, any right on a master admin)? The
     sentence, or null: said once and passed over while that stands. */
  unbearable?(changes: Change[]): string | null
  /* DOES A NEW STEP END THE REDO OF AN UNDONE ONE, no record shared: only where it is of the same thing under a new id (a right given again, a
     squadron of the same number added again), as a new change to the same record does. None installed: never. */
  endsRedo?(undone: UndoEntry, fresh: UndoEntry): boolean
  /* …and, that Redo ended, does a later undone one go with it: of the same right, place or number, or resting on what the ended one made? */
  restsOn?(later: UndoEntry, ended: UndoEntry): boolean
  /* THE CHANGES AS THE APP READS THEM: a row never stored yet reads as its seed, so it was not made from nothing, and one stored as it already
     read is no change. */
  asRead?(changes: readonly Change[]): Change[]
  /* CAN HE STILL REACH THIS SQUADRON — his own page's squadron now, or one a pick of his reaches (a master admin's, or one he
     holds Plan of today)? A step sharing a record with a step left in a world he can never enter again is blocked for good
     (Fable 4 of round 3). None installed: always. */
  canReach?(unit: string): boolean
  /* A STEP HE CAN NO LONGER REACH (fix read 2 — Opus 2's F1, Fable 2's F2): what its restore would write can never go
     through for the person pressing — a man's or an account's row of a squadron he is no longer an admin of, a right of
     one, an admin's step once his account gives no admin role, a squadron that can never be taken away again
     (state/undo-wire.ts stepStuck). Asked first of every press: blocked for good in today's words, the next press named,
     never refused on every press with his older steps out of reach. None installed: never.
     (U2 — his D2807): a sentence means stuck, said in that sentence; `true` means stuck in today's words (OUT_OF_BAND);
     `false` or empty, not stuck. */
  stuck?(changes: Change[], dir: 'undo' | 'redo', entry: UndoEntry): boolean | string
  /* …AND AN INPUT'S STEP OUT OF HIS REACH (Astra's read of round 2, F1 — state/undo-wire.ts inputStuck): an input of
     squadrons he is no longer an admin of. Asked AFTER the answers a press already gives — the view he is in, a later
     change to the same thing, a right standing on a re-linked sign-in, a step the leave-out empties — so each of those
     reads as it did; where none speaks, the step is blocked for good in today's words instead of the gate refusing its
     restore on every press. None installed: never. */
  stuckLate?(changes: Change[], dir: 'undo' | 'redo', entry: UndoEntry): boolean
  /* THE STORE OF ONE RECORD, WHEN IT IS NOT ITS COLLECTION'S (the reshape plan §3.2 A-ii, "Through Undo, in both
     directions" — Fable 3, Opus 4 of round 3): a planning record of a squadron not loaded is written by that squadron's
     stored calendar (state/plan-foreign.ts), never the schedule's store, which refuses another squadron's planning record.
     Asked as the restore is applied — the squadron loaded then decides — with how the store joins: it loads the records it
     will write before it enlists, so its before-image is the record as stored. None installed, or null: the collection's. */
  storeFor?(c: Change): { store: EnlistableStore; join(txn: Txn, changes: Change[]): void } | null
}
let hooks: UndoHooks = {}
export function setUndoHooks(h: UndoHooks): void { hooks = h }
/* is anything told of an Undo or a Redo (the change history's line)? A test world may install the timeline alone: the
   standing rule of testing/history-rule.ts then has nothing to hold */
export const reversalsAreTold = (): boolean => !!hooks.reversed

/* ---- collection → store map (the restore reducer's write targets) --------- */
const storeOf = new Map<string, EnlistableStore>()
export function registerUndoStore(store: EnlistableStore, collections: string[]): void {
  for (const c of collections) storeOf.set(c, store)
}

/* ---- eligibility (strangler; §7) ----------------------------------------- */
let cutover = new Set<Module>()
export function setCutoverModules(mods: Module[]): void { cutover = new Set(mods); bumpUndo() }

/* ---- timeline state ------------------------------------------------------- */
let entries: UndoEntry[] = []
const bySeq = new Map<number, UndoEntry>()
/* the ROOT user-entry a projection seq chains to, walked transitively (§3.1
   R2-13). Maps every folded envelope seq → its entry's root seq. */
const rootOfSeq = new Map<number, number>()
const expected = new Map<string, number>()   // §4.1 expectation map
const barrier = new Map<string, number>()    // §4.1 sticky out-of-band barriers
/* WHO set each barrier (D148 — the refusal says who): another person's remote change, the app's own pass (the system
   actor), or — for a change found only by its revision — the writer of that revision on the stream. Kept with `barrier`
   across a sign-in (endUndoSession), cleared only by _resetTimeline. */
const BARRIER_BY = new Map<string, Actor>()
let stamp = 0                                // monotonic undoneAt source (R3-06)
let installed = false
let unsub: (() => void) | null = null

/* ---- the timeline's OWN external store (button refresh, C4) ----------------
   The retargeted Undo/Redo controls subscribe to THIS (useSyncExternalStore),
   NOT the domain stores. Notifying schedStore/lwStore just to refresh a button
   would run their reconcilers (roster reproject, OIL, sync) on every
   record/undo/redo and enqueue projections mid-delivery, altering the entry's
   closure/eligibility. This is a pure version counter over undoState(). */
let undoVersion = 0
const undoSubs = new Set<() => void>()
export function getUndoVersion(): number { return undoVersion }
export function subscribeUndo(fn: () => void): () => void { undoSubs.add(fn); return () => { undoSubs.delete(fn) } }
function bumpUndo(): void { undoVersion++; for (const fn of Array.from(undoSubs)) fn() }

/* THE MARK OF A STEP TAKEN BACK OR TAKEN AGAIN (his D4359): how many Undos and Redos have gone through. A window open on what
   the step changed cannot tell his own Undo from somebody else's change by the record alone, so it reads this: risen
   since it last looked, the change is his (D148 — Undo takes only his own steps) and the window follows it, asking nothing.
   Raised once the restore has succeeded and before the page lands, since a landing can draw the page; never at a refusal or
   a failed save, and never set back, so no two steps share one. Read it in a component through ui/undofollow.ts useUndoMark. */
let restores = 0
export function restoreMark(): number { return restores }

export interface UndoResult {
  ok: boolean
  reason?: string      // a plain-words refusal message when !ok
  entry?: UndoEntry
}

/* ---- install -------------------------------------------------------------- */
export function installUndo(h?: UndoHooks): void {
  if (h) hooks = h
  if (installed) return
  installed = true
  definePermission('undo.restore', anyone)   // mayReverse (§5) is the real gate
  unsub = onCommit(ingest)
}

/* ---- ingest one envelope (the stream subscriber) -------------------------- */
function ingest(env: CommitEnvelope): void {
  switch (env.origin) {
    case 'user': {
      if (isNavOnly(env)) { /* navigation is not an entry (§3.1 R2-10) */ trackExpectation(env); return }
      /* B1 — a person's own "seen" mark is never an Undo step: taking it back would bring a note back, not the
         squadron's record, and a member's could never be taken at all (Fable S2) */
      if (NOT_STEPS.has(env.type)) { trackExpectation(env); carrySeen(env); return }
      recordEntry(env)
      break
    }
    case 'projection': {
      /* §11.1 (Fable's red team 1–2) — THE POSTING PASS IS THE APP'S OWN CHANGE, never part of a person's step. It runs
         from the repaint of whatever command came first on the posting's date, so its envelope chains to that command —
         and folded in, a Quals tick would carry an archive, a suspension and a war record, and vanish from Undo (D350)
         or, undone, bring a posted man back. It sets a barrier that names the app instead. */
      /* (…and so is the app's own line that a move has taken effect — batch 1's second half §16 D11: written beside the pass,
         never part of the step of whoever's press woke it) */
      /* (…and the app's own line that a posting could not run — §7 item 7, §15 D10: never part of the press that woke it) */
      if (env.type === 'lw.postoutRun' || env.type === 'account.told' || env.type === 'posting.failed') { outOfBand(env); break }
      const root = resolveRoot(env)
      if (root != null) foldProjection(root, env)   // a tracked causal child
      else if (causedByRestoreOrSeed(env)) advanceExpectedNoBarrier(env)
      else outOfBand(env)
      // ^ an orphan (chained to nothing) is out-of-band the moment it lands: its barrier and its actor are set NOW
      // (§11.1), so a refusal can name it and the pre-check catches it before any snap.
      // ^ §3.4/C8 (Codex GU-P2-007): a projection a RESTORE (our own undo/redo) woke —
      // e.g. undoing a Leave War edit wakes the OIL/sync reconciler. It is out-of-band
      // for FOLDING (E1 stops resolveRoot at the restore, so it never splices into the
      // reversed entry), but its revision bump is REAL and legitimate, so `expected`
      // must advance to it WITHOUT a barrier. Without this, an immediate redo whose
      // closure shares that key pins a stale expected revision and is wrongly refused.
      break
    }
    case 'restore':
    case 'seed':
      trackExpectation(env)   // our own undo/redo, a nav, or the seed baseline
      break
    case 'remote':
      /* D148 — another person's change (Step 5; modelled today). Never an entry of HIS; a barrier on every record it
         wrote, with its actor, so an older step of his on the same thing refuses naming who, and one on anything else
         is untouched (Astra 11–12, Fable S8) */
      outOfBand(env)
      break
  }
}

/* B1 — the commands that are never an Undo step: each person's own "seen" (the changes window's "Mark all as seen", the
   admins' bell, the welcome-back note, "OK, seen" on a Leave War notice — §10) and a waiting person's own request for
   access (he has no Undo door). Their revisions are still tracked, so nothing reads as out-of-band. */
/* (…and the Leave War's "taken back" follow-up after an Undo or a Redo — M4 9.3: the line says what the Undo did, and is
   no step of its own) */
/* (…and a bug report filed, and a master admin's look at the reports — the bell section's step BL4, state/reports.ts:
   "filing a report is not a schedule edit". As a step, Osprey's Undo after a report would be of the report, refused by
   the gate, his Undo stuck behind it; and a master admin's Undo after opening Help would relight his own bell) */
const NOT_STEPS = new Set<string>(['changes.seen', 'notices.seen', 'access.seen', 'person.backSeen', 'access.request', 'lw.ack', 'lw.notice', 'lw.apprseen', 'lw.seen', 'bell.squadrons', 'bug.file', 'bug.seen', 'display.colours'])

/* A seen mark written INTO a record a step also holds (his welcome note on his own roster record, "OK, seen" on a Leave
   War day's list, the admins' bell on the requests) — the older step's before- and after-images still hold it unseen,
   so undoing or redoing that step would bring the note, the notice or the bell back (Fable's final read, F4; Astra's,
   F1). Every image of that record, undone or not, takes the seen state on — through the hook, which knows each mark's
   field; the revision is untouched (trackExpectation already advanced it). */
function carrySeen(env: CommitEnvelope): void {
  const over = hooks.seenOverlay
  if (!over) return
  for (const sc of env.changes) {
    const k = recordKeyIn(sc, env.stamp)   // (A-v: each record as its own squadron's — a 149 "OK, seen" is never 142's)
    for (const e of entries) for (const list of [e.inverse, e.forward]) for (let i = 0; i < list.length; i++) {
      const c = list[i]
      if (recordKeyIn(c,e.stamp) !== k) continue
      const before = c.before == null ? c.before : over(env.type, sc, c.before)
      const after = c.after == null ? c.after : over(env.type, sc, c.after)
      if (before !== c.before || after !== c.after) list[i] = { ...c, before, after }
    }
  }
}

/* an envelope out of every entry's causal line (another person's, the app's own pass, an orphan projection): a sticky
   barrier on each record it wrote, the actor kept, and `expected` advanced to what it left. */
function outOfBand(env: CommitEnvelope): void {
  const revs = env.revs
  if (!revs) return
  for (const key of Object.keys(revs)) {
    barrier.set(key, env.seq)
    BARRIER_BY.set(key, env.actor)
    expected.set(key, revs[key])
  }
}

/* an envelope whose changes are ALL navigation (lw.current, and — refined at the
   Tracker cutover — a trk.plan pointer-only change). Not an undo entry, and never
   truncates redo (§3.1). */
function isNavOnly(env: CommitEnvelope): boolean {
  if (env.changes.length === 0) return false
  return env.changes.every(c => c.collection === 'lw.current')
}

/* walk causedBy UPWARD transitively to the root user entry, or null if this
   projection is an orphan / chains to no tracked entry (§3.1 R2-13). */
function resolveRoot(env: CommitEnvelope): number | null {
  let cause = env.causedBy
  const guard = new Set<number>()
  while (cause != null && !guard.has(cause)) {
    guard.add(cause)
    if (bySeq.has(cause)) return cause                 // reached a tracked user entry
    const parent = rootOfSeq.get(cause)                // a folded projection → its root
    if (parent != null) return parent
    const env2 = findEnv(cause)
    if (!env2) return null
    // §3.4 — a restore/seed in the chain is a HARD STOP. A projection caused by our
    // own undo/redo (or by the seed) is out-of-band; it must NOT fold into the entry
    // the restore was reversing. applyRestore commits the restore with causedBy =
    // entry.seq, so without this stop resolveRoot would walk restoreSeq → env2(restore)
    // → entry.seq → the original entry, and foldProjection would splice the reconciler's
    // write into that entry's closure — corrupting its redo and its eligibility. Invisible
    // in phase 1 (restores wake no reconciler); fires the moment Leave War is cut over.
    if (env2.origin === 'restore' || env2.origin === 'seed') return null
    cause = env2.causedBy
  }
  return null
}
function findEnv(seq: number): CommitEnvelope | undefined {
  const s = commandStream()
  for (let i = s.length - 1; i >= 0; i--) if (s[i].seq === seq) return s[i]
  return undefined
}

/* §3.4/C8 — does this projection's causal chain reach a restore/seed envelope (vs a
   tracked user entry, or nothing at all)? resolveRoot returns null both for a
   restore-descended projection and for a true orphan; this tells the two apart so the
   former can advance `expected` while the latter is left for the barrier. */
function causedByRestoreOrSeed(env: CommitEnvelope): boolean {
  let cause = env.causedBy
  const guard = new Set<number>()
  while (cause != null && !guard.has(cause)) {
    guard.add(cause)
    if (bySeq.has(cause) || rootOfSeq.has(cause)) return false   // a tracked entry — not restore-descended
    const env2 = findEnv(cause)
    if (!env2) return false
    if (env2.origin === 'restore' || env2.origin === 'seed') return true
    cause = env2.causedBy
  }
  return false
}
/* advance `expected` for every touched record WITHOUT the barrier check — the caller
   has established the change is legitimate (restore-caused), so it is accounted for,
   not out-of-band. */
function advanceExpectedNoBarrier(env: CommitEnvelope): void {
  const revs = env.revs
  if (!revs) return
  for (const key of Object.keys(revs)) expected.set(key, revs[key])
}

/* D1263 — the step's records on a day already closed for its maker, read NOW, as the step lands (the day may open or
   close later; what counts is how it stood when he acted) */
/* (A-v, Opus 6 of round 3: the hook names each record `<collection>/<id>`; it is kept under the step's stamp, so
   verifiedWarRestore compares the one key — a 149 cell is never mistaken for 142's) */
function closedAtOf(forward: Change[], actor: Actor, stamp?: Record<string, string>): { closedAt?: string[] } {
  const keys = hooks.closedAtStep ? hooks.closedAtStep(forward, actor) : []
  return keys.length ? { closedAt: keys.map(k => stampKey(k, stamp)) } : {}
}
/* Piece B (the reshape plan §4.3) — the man and the link day of each grant row's account, read NOW, as the step lands, and
   kept on it: a removal, then the sign-in re-linked to another man the same day, then the removal's Undo — the link day
   alone could not tell the two acts apart */
function holdersOf(forward: Change[], into?: UndoEntry['holders']): { holders?: UndoEntry['holders'] } {
  const got = hooks.holdersAtStep ? hooks.holdersAtStep(forward) : undefined
  if (!got || !Object.keys(got).length) return into ? { holders: into } : {}
  return { holders: { ...got, ...(into || {}) } }   // (a child folded in later never re-reads an account the step had)
}
/* the stamps of a step and of a child folded into it: a world the step had not written yet takes the child's squadron */
function mergeStamp(into: Record<string, string> | undefined, add: Record<string, string> | undefined): Record<string, string> | undefined {
  if (!add) return into
  const out = { ...(into || {}) }
  for (const w of Object.keys(add)) if (!(w in out)) out[w] = add[w]!
  return out
}

const read = (changes: readonly Change[]): Change[] => (hooks.asRead ? hooks.asRead(changes) : changes.slice())
/* record a fresh user action as a new entry (its projection children fold in as
   they arrive, later in the same synchronous drain). */
function recordEntry(env: CommitEnvelope): void {
  const forward = read(env.changes)
  if (!forward.length) { trackExpectation(env); return }   // (a save that changed nothing as the app reads it is no change: his D4590)
  const entry: UndoEntry = {
    seq: env.seq,
    scope: env.scope,
    contexts: deriveContexts(forward),
    actor: env.actor,
    type: env.type,
    label: '',
    owners: deriveOwners(forward),
    inverse: invertClosure(forward),
    forward,
    revs: { ...(env.revs || {}) },
    boundary: env.boundary,
    ...(env.detail ? { detail: env.detail } : {}),
    ...(env.stamp ? { stamp: { ...env.stamp } } : {}),
    madeOn: UNIT,
    ...closedAtOf(forward, env.actor, env.stamp),
    ...holdersOf(forward),
    beside: hooks.beside?.(forward),
    eligible: false,      // recomputed lazily (modules may cut over after record)
    undone: false,
    since: ++stamp,
    madeAt: Date.now(),   // (fault E of fix read 10: the day a right an Undo puts back went off)
  }
  entry.label = describeEntry(entry)
  entries.push(entry)
  bySeq.set(entry.seq, entry)
  abandonForkedRedo(entry)
  trackExpectation(env)
  bumpUndo()
}

/* §4.3 — "refuse redo of E if … any newer entry committed after E's undo shares a key". That makes E
   dead for good the moment such a change is committed, but the code only refused E while the newer
   entry stood; E stayed an "earlier undone change" and, once the newer entry was undone too, refused
   ITS redo with "redo that first" — which no control can do, since Redo only ever offers the most
   recently undone (walk W3 F-w3-2, 24 Sep 26: sign Friday, undo, sign Saturday, undo, Redo → stuck).
   So a NEW change ABANDONS every undone entry it shares a record with — the redo tail a classic undo
   stack drops — and, transitively, every undone entry NEWER than an abandoned one that shares a record
   with it (its images were built on top of it: redoing it would bring half of the abandoned step
   back). An undone entry touching none of those records stays redoable, as before. Called again as a
   projection child widens the entry's closure. */
function abandonForkedRedo(fresh: UndoEntry): void {
  const freshKeys = keySet(fresh)
  const dead: UndoEntry[] = []
  for (const o of entries) {
    if (o === fresh || !o.undone || o.abandoned) continue
    if (sharesKeys(keySet(o), freshKeys) || hooks.endsRedo?.(o, fresh)) { o.abandoned = true; dead.push(o) }
  }
  for (let i = 0; i < dead.length; i++) {
    const d = dead[i], dk = keySet(d)
    for (const o of entries) {
      if (o === fresh || !o.undone || o.abandoned || o.seq <= d.seq) continue
      if (sharesKeys(keySet(o), dk) || hooks.restsOn?.(o, d)) { o.abandoned = true; dead.push(o) }
    }
  }
}

/* fold a causal projection child into its root entry's closure (§3.1). */
function foldProjection(rootSeq: number, env: CommitEnvelope): void {
  const entry = bySeq.get(rootSeq)
  if (!entry) return
  rootOfSeq.set(env.seq, rootSeq)
  /* (A-v) the child's worlds join the step's stamp — before its records are keyed by it below */
  const st = mergeStamp(entry.stamp, env.stamp)
  if (st) entry.stamp = st
  { const h = holdersOf(env.changes, entry.holders).holders; if (h) entry.holders = h }
  entry.forward.push(...read(env.changes))
  // recompute the closure-derived fields (contexts/owners/inverse) over the whole
  // forward list; NEVER coalesce a doubly-touched record (R2-14 — invertClosure
  // keeps both).
  entry.contexts = deriveContexts(entry.forward)
  entry.owners = deriveOwners(entry.forward)
  entry.inverse = invertClosure(entry.forward)
  entry.beside = hooks.beside?.(entry.forward)
  Object.assign(entry.revs, env.revs || {})
  entry.label = describeEntry(entry)
  abandonForkedRedo(entry)   // the child's records fork the timeline too (F-w3-2)
  trackExpectation(env)
  bumpUndo()
}

/* §4.1 — before EVERY expectation update (a tracked entry, a folded child, a
   restore, a nav, the seed), check the out-of-band barrier, then update
   `expected`. `before = revs[key]-1` because one envelope bumps each touched
   record's revision by exactly one (commit.ts finalize). */
function trackExpectation(env: CommitEnvelope): void {
  const revs = env.revs
  if (!revs) return
  for (const key of Object.keys(revs)) {
    const before = revs[key] - 1
    if (expected.has(key) && expected.get(key) !== before) {
      barrier.set(key, env.seq)   // an unaccounted change slipped in — sticky
      const w = writerOf(key, before)
      if (w) BARRIER_BY.set(key, w.actor); else BARRIER_BY.delete(key)
    }
    expected.set(key, revs[key])
  }
}

/* the envelope that left `key` at revision `rev` (newest first), or undefined — the belt for naming who, when a change
   was found only by its revision (D148; Fable's red team 2) */
function writerOf(key: string, rev: number): CommitEnvelope | undefined {
  const s = commandStream()
  for (let i = s.length - 1; i >= 0; i--) if (s[i].revs && s[i].revs![key] === rev) return s[i]
  return undefined
}
/* …and the newest envelope that wrote `key` and made the change `by` asks for (outOfBandWords' `by`, above) */
function writerWhere(key: string, by: (env: CommitEnvelope) => boolean): CommitEnvelope | undefined {
  const s = commandStream()
  for (let i = s.length - 1; i >= 0; i--) if (s[i].revs && s[i].revs![key] != null && by(s[i])) return s[i]
  return undefined
}
function liveRevision(key: string): number {
  const slash = key.indexOf('/')
  return revisionOf(key.slice(0, slash), key.slice(slash + 1))
}

/* ---- eligibility + key helpers ------------------------------------------- */
function modulesOf(entry: UndoEntry): Set<Module> {
  const mods = new Set<Module>([entry.scope.module])
  for (const ch of entry.forward) mods.add(moduleOfColl(ch.collection))
  return mods
}
function moduleOfColl(collection: string): Module {
  if (collection === 'inputs' || collection === 'notices') return 'inputs'   // a notice is part of the input change that made it
  if (collection === 'plan') return 'plan'
  if (collection === 'people') return 'people'
  if (collection === 'settings') return 'settings'
  if (collection === 'insights.role') return 'insights'
  if (collection.startsWith('lw.')) return 'lw'
  if (collection.startsWith('trk.')) return 'trk'
  return 'sched'
}
/* Collections whose MODULE is cut over but which cannot be restored yet, so an
   entry whose closure touches one is ineligible until its phase lands (§7, C2).
   `lw.postouts`: restoring the record does not rebuild the roster posting-out
   windows (that reproject is §10.1 / phase 5), so an undo would leave a person
   visibly posted-out with the record removed. `lw.config` is deliberately NOT
   here — it restores cleanly (applyLwRecord + reprojectRoster re-reads it), and
   LW's settings undo depends on it. `people`/`settings`/`trk.*` need no entry
   here: their modules aren't cut over, so module-level eligibility already
   excludes them. Remove `lw.postouts` when §10.1 lands (phase 5).
   AND WHEN IT DOES, §10.1's re-lay becomes MANDATORY, not a tidy-up (the
   independent code read, 22 Sep 26). `leavewar/state/store.ts` `setPeople` now
   CAPTURES a posting window that arrives on a person with no record behind it —
   which is what stopped the demo's posting-out date being lost on every reload.
   Lift this deferral without re-laying restored `postOuts` over the projection
   and the two meet: an undo restores the record without the person, and the next
   roster change re-captures the window the admin had just undone. The undo would
   read as reversed on screen and stand in the record. */
const deferredCollections = new Set<string>(['lw.postouts'])
/* D350 (28 Sep 26) by the ACT, not only by the record it writes: adding a person (alone, with his sign-in, or a request
   given access as a new person), Archive, Restore / Restore as, Delete and a posting are not undone in this build — each
   has its own way back. Every production door writes the war's stints (lw.postouts) and is caught above too; this is
   the belt for a door that ever skips the post-in date. Lift with `[UNDO-POSTING-RECORD]`. */
const NOT_UNDONE_TYPES = new Set<string>(['person.add', 'account.addNew', 'access.approveNew', 'person.archive', 'person.restore', 'person.delete', 'lw.postout'])
function touchesDeferred(entry: UndoEntry): boolean {
  return NOT_UNDONE_TYPES.has(entry.type) || entry.forward.some(ch => deferredCollections.has(ch.collection))
}
function isEligible(entry: UndoEntry): boolean {
  for (const m of modulesOf(entry)) if (!cutover.has(m)) return false
  if (touchesDeferred(entry)) return false
  return true
}
/* (A-v) each record under the step's stamp — so `sharesKeys`, the barrier, `expected`, `writerOf`, `liveRevision` and the
   forks all tell 142's war record from 149's (derive.ts recordKey) */
function keySet(entry: UndoEntry): Set<string> {
  return new Set(entry.forward.map(c => recordKeyIn(c,entry.stamp)))
}

/* ---- authorization: mayReverse (§5) -------------------------------------- */
function currentActor(): Actor {
  return hooks.currentActor ? hooks.currentActor() : deriveActor()
}
/* why a step is not his to reverse, in his words ([POST-OUT-OUTCOMES], D292 — Fable F12): a step he made AS ADMIN,
   refused while he is in the member view, is his own — he is told to switch back, not that it was someone else's */
function reverseRefusal(entry: UndoEntry, dir: 'undo' | 'redo'): string {
  const cur = currentActor()
  if (entry.actor.role === 'admin' && cur.role !== 'admin' && cur.personId != null && entry.actor.personId === cur.personId)
    return `Switch back to the admin view to ${dir} that.`
  /* his own step, holding an input he filed for another man, and the filer's rule says no: the members' switch has
     been turned off since (the plan §3.13) — he is told that, not that the change was someone else's */
  if (cur.role !== 'admin' && isOwn(entry, cur) && othersInputs(entry, cur).length)
    return `You can’t ${dir} that while filing for other people is switched off — the person it was filed for, or an admin, can change it.`
  return dir === 'undo' ? 'You can’t undo that — it was someone else’s change.' : 'You can’t redo that — it was someone else’s change.'
}
/* D148 (24 Sep 26) — "Undo reverses only your OWN changes": the same PERSON, whatever the role he made it in. Chosen on
   the person alone, so his own admin step, in the member view (D292), is still his next step — and then refused with
   "switch back" by mayReverse, every press (Astra's red team 6), never skipped to an older member step. No person on
   either side (a session with no account — the localhost bridge, a headless test) is one and the same. */
function isOwn(entry: UndoEntry, cur: Actor): boolean {
  return (entry.actor.personId ?? null) === (cur.personId ?? null)
}
/* UNDO BY SQUADRON, FROM THE ONE STREAM (multi-squadron batch 1, step 2 — plan §3.4; whole since chat 596, his D2593). There is one change
   stream and one list of steps, never a list per squadron: a step keeps the squadron he had picked when he made it (`madeOn`), and a
   person's Undo or Redo looks only at his steps of the squadron he has picked now. So an Undo on 142 never takes back a change he made on
   149: it waits for him there. */
/* …AND EACH WORLD IT WROTE HOLDS NOW THE SQUADRON IT WAS WRITTEN IN (the reshape plan §3.2 A-v — Fable F2, Astra 2 of
   round 1). A Leave War or Tracker step names no squadron in its ids, so it passed here in any squadron: after the midnight
   swap (or a master admin's pick) an Undo would have written 142's war step into 149's war. Its stamp says which squadron
   each world held; while the world holds another, the step waits — passed over silently, as a step in another squadron
   is (Fable 5: no new words). "In view" is the page's squadron (the hook; equal to the pick today). A step with no stamp
   (made with no world door, or before this build) is judged as before (D56). */
function stampHolds(e: UndoEntry): boolean {
  const st = e.stamp, now = hooks.worldNow
  if (!st || !now) return true
  for (const w of Object.keys(st)) if (now(w as 'lw' | 'trk') !== st[w]) return false
  return true
}
/* A STEP BELONGS TO THE SQUADRON HE HAD PICKED WHEN HE MADE IT (his D2593, D4248, D4249), and Undo and Redo reach it only with that squadron
   picked. One whose records name no squadron (an input, a person, an account), made on a squadron he has since left, is his where he is, as
   the input itself is (his D2621: filed at 23:50, his move counting at midnight). */
const namesSquadron = (e: UndoEntry): boolean => e.forward.some(c => !!unitOf(String(c.id)))
function inUnitView(e: UndoEntry): boolean {
  return (e.madeOn === UNIT || (!!hooks.hasLeft?.(e.madeOn) && !namesSquadron(e))) && stampHolds(e)
}
/* the number of the squadron a step of his waits on, where he can pick it and take the step there; null: it is in view, or he cannot */
const elsewhere = (e: UndoEntry): boolean => e.madeOn !== UNIT && !inUnitView(e)
const inReach = (e: UndoEntry): boolean => elsewhere(e) && (!hooks.canReach || hooks.canReach(e.madeOn))
const waitsOn = (e: UndoEntry): string | null => (inReach(e) ? hooks.squadronNum?.(e.madeOn) ?? null : null)
/* A STEP LEFT IN A WORLD HE CAN NEVER ENTER AGAIN (Fable 4 of round 3): its stamp names a squadron that is not his own
   page's now, and no pick of his reaches it (he is no master admin and holds no Plan of it today). It can never be taken,
   so a step that shares a record with it — an input filed at 23:30 and moved in 142's Leave War at 23:50, his move to 149
   counting at midnight — can never pass either: blocked for good, in today's sticky words, instead of "undo that first"
   on every press. One he can still go back to keeps "undo that first". */
function unreachable(o: UndoEntry): boolean {
  if (!o.stamp || stampHolds(o) || !hooks.canReach) return false
  return Object.values(o.stamp).some(u => !hooks.canReach!(u))
}
/* AN INPUT HE FILED FOR ANOTHER MAN (the group input — owner D654, D655; the build plan §3.13, both readers' finding
   G3). A member's step may hold records whose person is not him: a Meeting he filed for another man, an entry he
   filed for six. "Every record his own person's" would stop him undoing his own filing — so for each input in the
   step that is another man's, the question the commit gate asks of a forward command is asked of the step's RECORDED
   images (hooks.filerMay — state/perms.ts filedForOther: he its filer, the same man before and after, a kind he may
   file for others), under the members' switch and the kinds as they stand NOW. Switched off, his Undo of a filing made
   while it was on is refused — and is his again when it is turned back on. The same-person rule, the roles, the
   revision checks and every barrier stay as they are (D148). */
const inputOf = (x: unknown): any => (x && typeof x === 'object' ? x : null)
function othersInputs(entry: UndoEntry, cur: Actor): Change[] {
  const his = (x: any) => x == null || x.person == null || String(x.person) === cur.personId
  const own = (b: any, a: any) => (hooks.ownPart ? hooks.ownPart(cur, b, a) || (b == null && a == null) : his(b) && his(a))
  return entry.forward.filter(ch => ch.collection === 'inputs' && ch.id !== '__order'
    && !own(inputOf(ch.before), ch.op === 'delete' ? null : inputOf(ch.after)))
}
export function mayReverse(entry: UndoEntry, cur: Actor): boolean {
  /* an admin may reverse only his own (D148 — the change-recording plan B6.1: "admin may reverse anything" is gone) */
  if (cur.role === 'admin') return isOwn(entry, cur)
  if (!(entry.actor.role !== 'admin' && cur.personId != null && entry.actor.personId === cur.personId)) return false
  if (!entry.owners.every(o => o.person == null || o.person === cur.personId || o.key.startsWith('inputs/'))) return false
  return othersInputs(entry, cur).every(ch =>
    !!hooks.filerMay && hooks.filerMay(cur, inputOf(ch.before), ch.op === 'delete' ? null : inputOf(ch.after)))
}

/* ---- a restore the commit gate may trust (the plan §3.13, "Undo and Redo") --
   Undo and Redo must put back what was there — a record another man placed, an OIL answer the step had voided — which
   the gate's own tests on a member's command would call forgery (state/perms.ts inputBreach, tests 1 and 3). The gate
   passes them over ONLY for a record this function vouches for: the envelope is the restore THIS module is applying
   right now (`origin: 'restore'`, caused by the step), the step was made by the same person, and the record is, image
   for image, what the step recorded — its before-image on an Undo, its after-image on a Redo. A command that merely
   calls itself `undo.restore` is not being applied here, so it gains nothing. */
let APPLYING: { entry: UndoEntry; changes: Change[]; dir: 'undo' | 'redo' } | null = null
/* THE MOMENT A RIGHT THIS RESTORE PUTS BACK WENT OFF (fix read 10, fault E): an Undo's — the step's own; a Redo's — the
   Undo that took it off. The redate hook is handed it, and the commit gate asks it of the restore being applied
   (restoreOffAt), so both judge one day. */
/* (fix read 11, fault G — F11-5a): an Undo after a Redo reads the Redo's moment — the step was made again then, so a
   right it took off went off then, not on the day the step was first made */
const offAtOf = (entry: UndoEntry, dir: 'undo' | 'redo'): number | undefined => (dir === 'undo' ? entry.redoneOn ?? entry.madeAt : entry.undoneOn)
export function restoreOffAt(env: { origin: string; type: string; causedBy?: number }): number | undefined {
  const a = APPLYING
  if (!a || env.origin !== 'restore' || env.type !== 'undo.restore' || env.causedBy !== a.entry.seq) return undefined
  return offAtOf(a.entry, a.dir)
}
/* (fix read 11, fault G — F11-6): which way the restore being applied runs — the gate keeps a re-link's recorded days
   only on an Undo that puts the account back on its own man (a Redo of a re-link makes it again, dated today) */
export function restoreDir(env: { origin: string; type: string; causedBy?: number }): 'undo' | 'redo' | undefined {
  const a = APPLYING
  if (!a || env.origin !== 'restore' || env.type !== 'undo.restore' || env.causedBy !== a.entry.seq) return undefined
  return a.dir
}
/* (Piece B — the reshape plan §4.3 "At the gate"): the step whose restore the gate is judging, the way it runs and what it
   writes — so the gate's probe (state/perms.ts setRestoreGrantCtx, installed by state/undo-wire.ts) reads the holders the
   step recorded and the row as it stood, as the restore's own leave-out did */
export function applyingRestore(env: { origin: string; type: string; causedBy?: number }): { entry: UndoEntry; dir: 'undo' | 'redo'; changes: Change[] } | null {
  const a = APPLYING
  if (!a || env.origin !== 'restore' || env.type !== 'undo.restore' || env.causedBy !== a.entry.seq) return null
  return { entry: a.entry, dir: a.dir, changes: a.changes }
}
const landed = (x: unknown): unknown => {
  const o: any = inputOf(x)
  if (!o || o.acc !== 'g') return x
  const c = { ...o }; delete c.acc; return c      // the landing mark is re-derived by a restore, never trusted from the image
}
export function verifiedReplay(env: { origin: string; type: string; causedBy?: number; actor: Actor }): ((c: Change) => boolean) | null {
  const a = APPLYING
  if (!a || env.origin !== 'restore' || env.type !== 'undo.restore' || env.causedBy !== a.entry.seq) return null
  if ((a.entry.actor.personId ?? null) !== (env.actor.personId ?? null)) return null
  /* a closure may write one record twice (never coalesced): what it is left as is the LAST image. Inputs and — since the
     overhaul's M4 security read (its finding 1, 27 Oct 26) — the war's own records: a request's "placed by" / "decided by"
     is written back only by the restore this module is applying, never by a change that merely calls itself one */
  const want = new Map<string, Change>()
  /* (M5a: and a member's own typed figure — his Undo or Redo puts back the earlier row with its older day and snapshot) */
  /* (fix read 3, O2: and a bell line — the admin's Undo of a war step that told a man since moved squadron puts back what
     the step found; the commit gate's bell check asks it only for a line the actor himself made) */
  /* (fix read 8, fault G: and a right in a unit or an account — the gate holds a grant's day and the master mark's day to
     today on a forward command, so an Undo or Redo putting back the day its step recorded must be vouched for here; the
     row prefixes are state/units-model.ts GRANT_PFX and state/accounts.ts ACCOUNT_PFX, spelled here as this module
     imports nothing of state/) */
  /* (U2 fix round 9, rule 2: and every squadron row — a squadron, a place, a squadron's place, a person's home — the
     prefixes of state/units-model.ts UNIT_ROW_PREFIXES, spelled here for the same reason. The gate now refuses, inside
     an Undo or Redo, any change of a person, a sign-in, a right or a squadron row that this does not vouch for, so the
     honest Undo of a move, of "+ New squadron" and of a squadron's new place must be vouched for here too) */
  const UNIT_ROWS = ['unit:', 'place:', 'unitplace:', 'grant:', 'home:']
  const settingsRow = (coll: string, id: string) => coll === 'settings' && (id.startsWith('account:') || UNIT_ROWS.some(p => id.startsWith(p)))
  /* (chat 155, Astra's fix re-read #1: and a person's row — the commit gate holds a member's own SANS days to what his
     Quals tick writes TODAY, so his Undo or Redo of yesterday's tick, putting back the days its step recorded, must be
     vouched for here, image for image; the gate still checks every field he may not write before it asks) */
  const replays = (coll: string, id: string) => coll === 'inputs' || coll === 'lw.cell' || coll === 'lw.balance' || coll === 'notices' || coll === 'people' || settingsRow(coll, id)
  for (const ch of a.changes) if (replays(ch.collection, String(ch.id))) want.set(`${ch.collection}/${ch.id}`, ch)
  const gone = (x: Change): boolean => x.op === 'delete' || x.after == null
  return (c: Change): boolean => {
    const w = replays(c.collection, String(c.id)) ? want.get(`${c.collection}/${c.id}`) : undefined
    if (!w) return false
    /* A RECORDED REMOVAL IS VOUCHED BY A CHANGE THAT LEAVES NOTHING (U2 fix round 9, rule 2 — measured by the plan
       read's two probes): a step that CREATED a row inverts to a `delete`, but the settings store derives the same
       removal as a `put` of nothing (and a recorded put of nothing may be derived as a delete). Compared by `op`
       alone, the honest Undo of a step that made a sign-in or a right was never vouched for here, row for row
       (leavewar/multi-sqn-fixread8, 9, 10 and 12) */
    if (gone(w)) return gone(c)
    if (c.op !== 'put') return false
    return c.collection === 'inputs' ? deepEqual(landed(w.after), landed(c.after)) : deepEqual(w.after, c.after)
  }
}

// D4069 — restoring a refusal after bidding closes creates no live bid. A live
// request on the other half must already be there, unchanged. Undo may also
// take away the new bid that displaced the refusal.
function restoresOnlyRefused(c: Change): boolean {
  if (c.op !== 'put' || !Array.isArray(c.after)) return false
  const before = Array.isArray(c.before) ? c.before : []
  const kept = new Map(before.map(r => [r.id, r]))
  let restored = false
  for (const r of c.after) {
    if (kept.has(r.id)) {
      if (!deepEqual(kept.get(r.id), r)) return false
      kept.delete(r.id)
    } else {
      if (r.kind !== 'request' || r.state !== 'refused') return false
      restored = true
    }
  }
  return restored && [...kept.values()].every(r => r.kind === 'request' && (r.state === 'pending' || r.state === 'acknowledged'))
}

/* D1263 (22 Oct 26, his "no" — [LW-REDO-ONTO-CLOSED]): A MEMBER'S RESTORE ON A LEAVE WAR DAY CLOSED FOR HIM. Undo and Redo
   cannot tell "back" from "new" by the records alone, so the commit gate (state/perms.ts, the `lw.cell` case) asks here.
   It vouches for a war record only when the restore THIS module is applying is an UNDO of the same person's step, the
   step changed that record on a day already closed for him (`closedAt`) or restores only a refusal, and the
   record is, image for image, what the step found there. So his Undo of deleting his own pending bid on a closed day
   puts it back (B-F1), and his Undo of an Inputs-page half day that cut his bid there gives the bid its whole day back;
   a Redo is never vouched for. */
export function verifiedWarRestore(env: { origin: string; type: string; causedBy?: number; actor: Actor }): ((c: Change) => boolean) | null {
  const a = APPLYING
  if (!a || a.dir !== 'undo' || env.origin !== 'restore' || env.type !== 'undo.restore' || env.causedBy !== a.entry.seq) return null
  if ((a.entry.actor.personId ?? null) !== (env.actor.personId ?? null)) return null
  const closed = new Set(a.entry.closedAt ?? [])
  const want = new Map<string, Change>()
  for (const ch of a.changes) if (ch.collection === 'lw.cell') want.set(ch.id, ch)
  return (c: Change): boolean => {
    /* (A-v, Opus 6 of round 3: under the step's stamp, as `closedAt` was kept) */
    if (c.collection !== 'lw.cell') return false
    const w = want.get(c.id)
    if (!w) return false
    if (!closed.has(recordKeyIn(c, a.entry.stamp)) && !restoresOnlyRefused(w)) return false
    if (w.op === 'delete') return c.op === 'delete'
    return c.op === 'put' && deepEqual(w.after, c.after)
  }
}

/* ---- the publication barrier (§6.3) -------------------------------------- */
function resolveBoundaryDay(entry: UndoEntry): { weekId: string; di: number } | null {
  for (const ch of entry.forward) {
    if (ch.collection === 'sched.issuance') {
      const dk = dayKeyOf(ch.collection, ch.id)
      if (dk && dk.includes('#')) { const [wk, di] = dk.split('#'); return { weekId: wk, di: Number(di) } }
    }
  }
  for (const ch of entry.forward) {
    if (ch.collection === 'days') {
      const [wk, di] = ch.id.split('#')
      return { weekId: wk, di: Number(di) }
    }
  }
  const id = entry.boundary?.ids[0]
  return id && hooks.resolvePublishDay ? hooks.resolvePublishDay(id) : null
}
/* the newest not-undone publish seq per day, cleared by a newer not-undone
   unpublish (DERIVED, keyed weekId#di — §6.3). */
function computePubBar(): Map<string, number> {
  const bar = new Map<string, number>()
  const unpub = new Map<string, number>()
  for (const e of entries) {
    if (e.undone || !e.boundary) continue
    const day = resolveBoundaryDay(e)
    if (!day) continue
    const dk = `${day.weekId}#${day.di}`
    if (e.boundary.kind === 'publish') bar.set(dk, Math.max(bar.get(dk) ?? -1, e.seq))
    else unpub.set(dk, Math.max(unpub.get(dk) ?? -1, e.seq))
  }
  for (const [dk, upseq] of unpub) {
    const pb = bar.get(dk)
    if (pb != null && upseq > pb) bar.delete(dk)
  }
  return bar
}
/* §6.2/C5 — the days whose publication, made AFTER `entry`, has since been undone (an abandoned one
   too: it was still pulled back). GU5-005: "a published day that is pulled back always re-signs on
   republish, whether pulled back by Undo or by the button" — the publish SPENT the day's sign-offs, but
   every older entry's recorded images (the sign-offs ride one week-wide record) still carry them, so
   undoing or redoing such an entry handed them back and "Publish day" worked with nobody re-signing
   (walk W3 F-w3-1, 24 Sep 26). postRestore clears them again. Errs towards clearing: a day unpublished
   by the button in between re-signs as well, which costs a re-sign and never lets a day out unsigned. */
function pulledBackDays(entry: UndoEntry): Array<{ weekId: string; di: number }> {
  const out: Array<{ weekId: string; di: number }> = []
  for (const e of entries) {
    if (e === entry || !e.undone || e.seq <= entry.seq || e.boundary?.kind !== 'publish') continue
    const d = resolveBoundaryDay(e)
    if (d && !out.some(x => x.weekId === d.weekId && x.di === d.di)) out.push(d)
  }
  return out
}

/* the weekId#di a scheduler-week change belongs to (a day's content, or an issued version of it). */
function dayKeysOf(entry: UndoEntry): string[] {
  const out: string[] = []
  for (const ch of entry.forward) {
    if (ch.collection === 'days') { const [wk, di] = ch.id.split('#'); out.push(`${wk}#${di}`) }
    else if (ch.collection === 'sched.issuance') { const dk = dayKeyOf(ch.collection, ch.id); if (dk && dk.includes('#')) out.push(dk) }
  }
  return out
}

/* ---- conflict pre-checks (§4) -------------------------------------------- */
/* D148 — the refusal for a change made OUTSIDE his line of steps on the same thing, naming who made it: another person
   (his callsign), the app's own posting pass, or — when nothing names it — today's words. */
const OUT_OF_BAND = 'Something else changed this after your action — it can’t be undone now.'
const OWN_CHANGE = 'You changed this somewhere else after this action — it can’t be undone now.'
/* (exported for a refusal the wiring finds by its own rule on a record another person changed — state/undo-wire.ts
   masterRightRefusal, the fix reads' A4 and their third round — so it names him by this one body.) `by`: where the thing
   that blocks is one CHANGE of the record rather than its last write — the master mark set on an account whose name was
   changed since by someone else — the newest command that wrote the record AND made that change is the one named, never
   the row's later writer of another field; his own step in this line (origin 'user') names nobody, as here always. */
export function outOfBandWords(key: string, by?: (env: CommitEnvelope) => boolean): string {
  const writer = (): CommitEnvelope | undefined => (by ? writerWhere(key, by) : writerOf(key, liveRevision(key)))
  let a = by ? undefined : BARRIER_BY.get(key)
  if (!a) { const w = writer(); if (w && w.origin !== 'user' && w.origin !== 'restore') a = w.actor }
  if (!a) return OUT_OF_BAND
  if (a.role === 'system') {
    const w = writer()
    return w && w.type === 'lw.postoutRun'
      ? 'The app changed this after your action (a posting out ran) — it can’t be undone now.'
      : 'The app changed this after your action — it can’t be undone now.'
  }
  const cur = currentActor()
  if (a.personId != null && a.personId === cur.personId) return OWN_CHANGE
  const nm = hooks.nameOf ? hooks.nameOf(a) : null
  return changedByWords(nm)
}
export function changedByWords(nm?: string | null): string {
  return nm ? `${nm} changed this after your action — it can’t be undone now.` : OUT_OF_BAND
}
/* a refusal, and whether it can NEVER pass (a sticky barrier — someone else's, or the app's, change on the same thing):
   only those are passed over on the next press (§11.5 (a)); every other conflict refuses every press */
interface Conflict { text: string; sticky: boolean; own?: boolean; on?: string }
/* `refusal`: a refused bid is one of the two, so D4093's own words come before any other. `medical`: what stands in the way is a medical,
   whose words say so whoever filed it. `on`: the entry that stands in the way. */
export interface LeaveConflict { text: string; by?: string; on?: string; refusal?: boolean; medical?: boolean }
/* the sticky part of the check, shared by undo and redo: the barrier after `since`, and the stateless revision check
   (§8.1, B6.5 — a record whose revision is not the one this timeline expects has been changed by someone outside it:
   refused in words BEFORE the view moves, never reaching the restore's "stale revision") */
function outOfBandConflict(entry: UndoEntry, since: number): Conflict | null {
  for (const key of keySet(entry)) {
    const b = barrier.get(key)
    if (b != null && b > since) return { text: outOfBandWords(key), sticky: true }
    if (expected.has(key) && liveRevision(key) !== expected.get(key)) return { text: outOfBandWords(key), sticky: true }
  }
  return null
}
// D4093 checks across records. His own later leave or refusal can go away,
// so keep the step available. Whoever changed the step's own record is named
// first, but for D4093's words of somebody else.
function recordConflict(entry: UndoEntry, dir: 'undo' | 'redo'): Conflict | null {
  const since = dir === 'undo' ? entry.seq : entry.undoneSeq ?? entry.seq
  const changes = keptOf(entry, dir === 'undo' ? entry.inverse : entry.forward, dir)
  const leave = changes.some(c => c.collection === 'lw.cell' || c.collection === 'inputs')
    ? hooks.leaveConflict?.(entry, changes, dir, since) : null
  const other = outOfBandConflict(entry, since)
  const own = !!leave?.by && leave.by === entry.actor.personId
  if (!leave || (other && !(leave.refusal && leave.by && !own))) return other
  if (own) return { text: leave.medical ? leave.text : OWN_CHANGE, sticky: false, own, on: leave.on }
  return { text: leave.text, sticky: !!leave.by || !leave.medical }
}
/* whether a step wrote this entry: an input, or a bid in a day's list */
const holdsEntry = (o: UndoEntry, id: string) => o.forward.some(c => c.id === id || [c.before, c.after].flat().some(r => (r as { id?: unknown } | null | undefined)?.id === id))
function undoConflictOf(entry: UndoEntry, way = true): Conflict | null {
  const conflict = recordConflict(entry, 'undo')
  if (conflict && !conflict.own) return conflict
  const keys = keySet(entry)
  // publication barrier (§6.3): an edit behind a later publish of the same day
  const pubBar = computePubBar()
  for (const dk of dayKeysOf(entry)) {
    const pb = pubBar.get(dk)
    /* name the door the scheduler has — the day's Unpublish button (register AM39c; it said "take the
       published day back", which no control is called — [HUMAN-RETEST] amendment re-test, 24 Sep 26) */
    if (pb != null && pb > entry.seq) return { text: 'A day on this week was published after that change — tap Unpublish on that day first, or edit its working copy.', sticky: false }
  }
  // non-linear: a newer not-undone entry shares a key (§4.3). An INELIGIBLE newer
  // entry (a deferred-collection closure) is still a hard barrier — refuse whole,
  // never skip it (skipping would let this older before-image overwrite the newer
  // value, the SEQ-003 stale-inverse hazard) — but the refusal must not tell the
  // owner to "undo that first" when they can't (C1). Nor when the newer step is one
  // the dispatcher passes over for good (a deleted man's — deadFor): walker A1-F1,
  // 28 Sep 26 — "undo that first" pointed at a publish no press could ever reach.
  for (const o of entries) {
    if (o === entry || o.undone || o.seq <= entry.seq) continue
    /* (D4093: or it holds his own later leave or refusal that stands in the way, a record of its own) */
    const work = !!hooks.workOn?.(o, entry.inverse)
    if (work || sharesKeys(keySet(o), keys) || (conflict?.on != null && holdsEntry(o, conflict.on))) {
      /* the newer step is BLOCKED for good (gateWords — D1263's code read): no press will ever take it, so this one can
         never pass either — passed over the same way, naming the step the next press takes */
      if (passedOver(o, 'undo')) return { text: 'A later change touches the same thing and can’t be undone.', sticky: true }
      /* …and so is one left in a world he can never enter again (A-v, Fable 4 of round 3): today's sticky words */
      if (unreachable(o)) return { text: 'A later change touches the same thing and can’t be undone.', sticky: true }
      /* (one that waits on another squadron: say which — his D4249's words) */
      if (isEligible(o) && !deadFor(o, 'undo')) return firstThere(entry, 'undo', o, way)
      /* the newer step is one Undo never takes (D350): say which act, and that the way back is by hand (plan B3; Fable's
         final read, F3 — the generic sentence left a suspension behind an added person with no way forward) */
      if (NOT_UNDONE_TYPES.has(o.type)) return { text: 'A later change to a person (added, archived, restored or posted) touches the same thing, so this can’t be undone — change it back by hand.', sticky: work }
      /* (…and work on the squadron it added that no Undo takes, a student added on its Tracker: said once, and passed over) */
      if (work) return { text: 'A later change touches the same thing and can’t be undone.', sticky: true }
      return { text: isEligible(o) ? 'A later change touches the same thing and can’t be undone.' : 'A later change touches the same thing and can’t be undone yet.', sticky: false }
    }
  }
  return conflict
}
function undoConflict(entry: UndoEntry): string | null { const c = undoConflictOf(entry); return c ? c.text : null }
function redoConflictOf(entry: UndoEntry, way = true): Conflict | null {
  /* B6.4 — Redo has a barrier too: a change made by someone else while the step stood undone (Fable 3c-3) */
  const conflict = recordConflict(entry, 'redo')
  if (conflict) return conflict
  const keys = keySet(entry)
  for (const o of entries) {
    if (o === entry) continue
    // an ABANDONED entry is never redone, so it can never be "redone first" (F-w3-2)
    if (o.undone && !o.abandoned && o.seq < entry.seq && sharesKeys(keySet(o), keys)) {
      /* the earlier step is BLOCKED for good (gateWords — the narrow read of D1263's fix, R1): no press will redo it, so
         this one never passes either — passed over, naming the step the next press takes */
      if (passedOver(o, 'redo')) return { text: 'An earlier undone change touches the same thing and can’t be redone.', sticky: true }
      /* (A-v, Fable 4 of round 3: an earlier step left in a world he can never enter again is never redone) */
      if (unreachable(o)) return { text: 'An earlier undone change touches the same thing and can’t be redone.', sticky: true }
      return firstThere(entry, 'redo', o, way)
    }
    if (!o.undone && o.seq > entry.seq && sharesKeys(keySet(o), keys)) {
      /* (…and a later one there is never undone: sticky in this case only) */
      return { text: 'A later change touches the same thing — it can’t be redone over.', sticky: unreachable(o) }
    }
  }
  return null
}
function redoConflict(entry: UndoEntry): string | null { const c = redoConflictOf(entry); return c ? c.text : null }

/* ---- apply an inverse/forward as one restore commit (§3.2) --------------- */
function toRecordEntry(ch: Change): RecordEntry {
  return ch.op === 'delete'
    ? { collection: ch.collection, id: ch.id, op: 'delete' }
    : { collection: ch.collection, id: ch.id, value: ch.after, op: 'put' }
}
/* what a restore writes: its changes less what the leave-out hook leaves out (a bell line put back to no one, D2218; a right
   Piece B's guardrails never put back — the reshape plan §4.3) */
function keptOf(entry: UndoEntry, changesIn: Change[], dir: 'undo' | 'redo'): Change[] {
  const leave = hooks.leaveOut
  return leave ? changesIn.filter(c => !leave(c, dir, entry, changesIn)) : changesIn
}
const LEFT_EMPTY = 'left out whole'
/* A STEP THE LEAVE-OUT EMPTIES (the reshape plan §4.3): an Undo of a right's removal or lowering after its man's move —
   one row, left out — has nothing left to write. Nothing is committed and the step is blocked for good in that direction,
   in today's words, the next press naming the step it takes. Asked before the view moves. */
function emptiedBy(entry: UndoEntry, changesIn: Change[], dir: 'undo' | 'redo'): boolean {
  return changesIn.length > 0 && keptOf(entry, changesIn, dir).length === 0
}
/* GUARDRAIL 1 (§4.3): an Undo or Redo of a re-link while a right given since stands on that sign-in would carry the right to
   the other man (the gate's re-link line refuses it). Said first: blocked for good, naming who gave it (D148 — a later
   change by another to the same thing refuses, and says who); his own giving since, a newer step of his still standing, is
   undone first. */
function standingConflict(entry: UndoEntry, changes: Change[], dir: 'undo' | 'redo'): Conflict | null {
  const key = hooks.standingKey ? hooks.standingKey(changes, dir, entry) : null
  if (!key) return null
  const cur = currentActor()
  if (entries.some(o => o !== entry && !o.undone && o.seq > entry.seq && isOwn(o, cur) && keySet(o).has(key)))
    return { text: 'A later change touches the same thing — undo that first.', sticky: false }
  return { text: outOfBandWords(key), sticky: true }
}
function applyRestore(entry: UndoEntry, changesIn: Change[], dir: 'undo' | 'redo', landing: void | PendingLanding): { ok: boolean; reason?: string; seq?: number } {
  /* (what the restore leaves out — the leaveOut hook above: a bell line put back on a man it has left, D2218) */
  const kept = ASKING ? changesIn : keptOf(entry, changesIn, dir)
  /* (Piece B: a step the leave-out empties commits nothing — said once by refusalOf) */
  if (kept.length === 0 && changesIn.length > 0) return { ok: false, reason: LEFT_EMPTY }
  /* (and a right it turns on, dated today — the redate hook above; fix read 9, fault A) */
  const redate = hooks.redate
  const offAt = offAtOf(entry, dir)
  /* (fix read 12, fault E — Astra 2): what the restore the other way last took away, as it stood — a repeated Undo / Redo
     puts back the day an earlier restore gave it, never the step's older recorded day; and what this one is about to
     write, as it stands now, kept for the restore that reverses it */
  const other = entry.stoodBefore?.[dir === 'undo' ? 'redo' : 'undo']
  const stoodNow = hooks.stoodNow
  const stood: Record<string, unknown> = {}
  /* (every key here under the step's stamp — A-v: the one key everywhere Undo compares records) */
  const key = (c: Change) => recordKeyIn(c,entry.stamp)
  if (stoodNow) for (const c of kept) { const v = stoodNow(c); if (v !== undefined) stood[key(c)] = v }
  const changes = redate ? kept.map(c => redate(c, dir, offAt, other?.[key(c)])) : kept
  // group the write entries by their owning store
  const byStore = new Map<EnlistableStore, RecordEntry[]>()
  /* (A-ii: the store a record goes to, chosen per record — a planning record of a squadron not loaded to its stored
     calendar, which joins with the records it will write) */
  const joins = new Map<EnlistableStore, { join(txn: Txn, changes: Change[]): void; changes: Change[] }>()
  const missing: string[] = []
  for (const ch of changes) {
    const alt = hooks.storeFor ? hooks.storeFor(ch) : null
    const store = alt ? alt.store : storeOf.get(ch.collection)
    if (!store) { missing.push(ch.collection); continue }
    let list = byStore.get(store)
    if (!list) { list = []; byStore.set(store, list) }
    list.push(toRecordEntry(ch))
    if (alt) { const j = joins.get(store); if (j) j.changes.push(ch); else joins.set(store, { join: alt.join, changes: [ch] }) }
  }
  if (missing.length) return { ok: false, reason: `no restore target for ${missing.join(', ')}` }
  // pin the expected revisions of every written record (§4.2 atomic net)
  const expectedRevs: Record<string, number> = {}
  for (const ch of changes) {
    const k = key(ch)
    if (expected.has(k)) expectedRevs[k] = expected.get(k)!
  }
  const cur = currentActor()
  const pulledBack = pulledBackDays(entry)   // read BEFORE the apply, from the timeline as it stands
  /* this restore, named for the commit gate's question (verifiedReplay) — for exactly as long as it is being applied */
  APPLYING = { entry, changes, dir }
  let r: ReturnType<typeof commitAs>
  try { r = restoreCommit(entry, changes, dir, byStore, expectedRevs, cur, pulledBack, joins, landing?.accept) } finally { APPLYING = null }
  /* a DELIBERATE refusal raised inside (CmdRefused — a restore rule's second check, B5 §11.3) keeps its own sentence */
  if ((r as any).ok === false) return { ok: false, reason: (r as any).reason === 'refused' && (r as any).message ? `REFUSE: ${(r as any).message}` : ((r as any).message || 'conflict') }
  entry.stoodBefore = { ...entry.stoodBefore, [dir]: stood }
  return { ok: true, seq: (r as any).seq }
}
function restoreCommit(entry: UndoEntry, changes: Change[], dir: 'undo' | 'redo', byStore: Map<EnlistableStore, RecordEntry[]>,
  expectedRevs: Record<string, number>, cur: Actor, pulledBack: Array<{ weekId: string; di: number }>,
  joins: Map<EnlistableStore, { join(txn: Txn, changes: Change[]): void; changes: Change[] }> = new Map(),
  acceptRestore?: PendingLanding['accept']): ReturnType<typeof commitAs> {
  return commitAs(
    {
      type: 'undo.restore',
      scope: entry.scope,
      expectedRevs,
      apply: (txn) => {
        /* THE RULES AGAIN, INSIDE, before any write (the change-recording plan §11.3 — Astra's red team 2): the view-snap
           ran between the first ask and here (a week loaded, projections ran), so the world the first ask saw may have
           moved. A refusal now rolls back nothing, because nothing was written — and keeps its own words. */
        const again = ASKING ? null : (hooks.deadRefusal && hooks.deadRefusal(changes, dir, entry)) || (hooks.restoreRefusal && hooks.restoreRefusal(changes, dir, entry))
        if (again) throw new CmdRefused(again)
        /* A-v (the reshape plan §3.2): the step's worlds are asked again just before it writes — each must still hold the
           squadron it was made in, or the restore would write one squadron's war or Tracker into another's. Nothing has
           been written yet; today's words, as for any restore that could not go through */
        if (!stampHolds(entry)) throw new CmdRefused('That couldn’t be completed just now.')
        const relock = hooks.reinstallLocks ? hooks.reinstallLocks() : undefined
        try {
          // C5 — enlist EVERY store in the closure FIRST, so a later store's refusal
          // rolls back every earlier store's snapshot (publish closures are multi-store).
          /* (a store chosen per record joins its own way — it loads what it will write, then enlists: A-ii) */
          for (const [store] of byStore) { const j = joins.get(store); if (j) j.join(txn, j.changes); else txn.enlist(store) }
          /* (what stands just before the write — the linesStood hook above; read after the stores have joined, so a
             record loaded for this restore is seen) */
          const stood = hooks.linesStood ? hooks.linesStood(changes) : null
          for (const [store, list] of byStore) store.write!(list, { allowIssued: true, restore: true })
          if (hooks.postRestore) hooks.postRestore(entry, dir, pulledBack)
          /* the change history's Undo / Redo line, INSIDE the restore ([DB-READINESS] group A, phase 4.1 — F2-03): it is
             kept with the restore's own latched effects, so it travels in the restore's saved group and its change-log
             batch — and a restore refused after this point leaves no line */
          if (hooks.reversed) hooks.reversed(entry, dir, { changes, stood })
          WRITTEN = true
        } finally { if (relock) relock() }
      },
    },
    { actor: cur, origin: 'restore', causedBy: entry.seq, acceptRestore },
  )
}

/* ---- snap-to-context (§8.1) ---------------------------------------------- */
function snap(entry: UndoEntry, dir: 'undo' | 'redo'): void | PendingLanding {
  if (hooks.loadContext) for (const ctx of entry.contexts) hooks.loadContext(ctx, entry)
  return hooks.snapView?.(entry, dir)
}

/* §4/N11 — the restore reducer's own refusals (a stale-revision conflict, a
   missing store) are technical strings; the owner never reads them. Any
   applyRestore ok:false maps to plain words here. */
function plainRestoreReason(reason?: string, entry?: UndoEntry): string {
  // Fable#2 — an off-week change captured on the week's SAVED COPY (weekstash) can't
  // be undone while that week is the one loaded (its live copy is authoritative, so
  // the stash write is refused). Say what to do, not "something changed".
  if (reason && /weekstash write to the loaded week/.test(reason))
    return 'That change is on the saved copy of this week. Open a different week first, then undo it.'
  /* a refusal a restore rule raised inside the reducer (B5's second check) keeps its own words */
  if (reason && /^REFUSE: /.test(reason)) return reason.slice(8)
  /* B6.6 — a stale revision can never succeed on a retry: say what happened, never "Try again" (Fable 3c-5) */
  if (reason && /stale revision/.test(reason)) return OUT_OF_BAND
  /* D1263 — a member's Undo or Redo that would put his bid back on a Leave War day closed for him since (state/perms.ts,
     the `lw.cell` case): say why, in the closed note's own words, never "couldn't be completed just now" */
  if (reason && /war day not open for bidding/.test(reason)) return 'Bidding is closed on that day, so your bid can’t go back on it.'
  /* "this week" only for a week's records (Fable 3c-5 — it read "this week" for a war or roster record) */
  const onWeek = !entry || entry.forward.some(c => weekOf(c.collection, c.id) != null)
  return onWeek ? 'That couldn’t be completed just now — something else changed on this week.' : 'That couldn’t be completed just now.'
}

/* §8.1/C7(b) — the applicability pre-check, run BEFORE snap: every collection in
   the change set must have a registered store, or applyRestore would refuse AFTER
   the view already moved. Returns the unregistered collections (empty = all fine). */
function missingStores(changes: Change[]): string[] {
  const out: string[] = [], seen = new Set<string>()
  for (const ch of changes) if (!storeOf.has(ch.collection) && !seen.has(ch.collection)) { seen.add(ch.collection); out.push(ch.collection) }
  return out
}

/* ---- the dispatcher: globalUndo / globalRedo (§9) ------------------------ */
/* a step that can never be taken (deadRefusal) — decided once and kept, since a delete is final */
function deadFor(e: UndoEntry, dir: 'undo' | 'redo'): string | null {
  const k = dir === 'undo' ? '__deadU' : '__deadR'
  if ((e as any)[k]) return (e as any)[k]
  const r = hooks.deadRefusal ? hooks.deadRefusal(dir === 'undo' ? e.inverse : e.forward, dir, e) : null
  if (r) (e as any)[k] = r
  return r
}
/* the sentence of the newest step passed over, when nothing else was left — said instead of "Nothing to undo" */
let LAST_DEAD: string | null = null
/* B3 (D350, 28 Sep 26) — the steps the one Undo does not take in this build: adding a person, Archive, Restore, Delete and
   a posting. Each writes the war's record of when a man is in the squadron (his stints), which Undo cannot yet put back
   (CMDLF-002, `[UNDO-POSTING-RECORD]`). The greyed button says so instead of going quiet (the plan's §11.4 wording —
   "a delete is final", D287: no door undoes one). */
export const NOT_UNDONE_HERE = 'Adding, archiving or restoring a person, and a posting, aren’t undone here — use Restore, Delete or the posting sheet’s own Undo. A delete is final.'
let LAST_INELIG: UndoEntry | null = null
/* the newer own step of that kind an Undo went past, named in its bubble (walker A2-F3: "a person who has just posted a
   man out and presses Undo sees his bid vanish and the PO remain") */
function notUndoneWhat(e: UndoEntry): string {
  if (e.type === 'lw.postout' || e.forward.every(c => c.collection === 'lw.postouts')) return 'posting'
  if (e.type === 'person.delete') return 'delete'
  if (e.type === 'person.archive') return 'archive'
  if (e.type === 'person.restore') return 'restore'
  return 'change to a person'
}
/* ==== MAY THIS STEP GO NOW, AND IF NOT WHAT DOES HE DO? One question (`refusalOf`), worked out each time it is asked, for Undo and Redo alike, of the
   step he presses and of one passed over. Nothing of an answer is kept but that he was TOLD it (`UndoEntry.told`), so none can be out of date
   (his D2593, D4249; the redesign of 26 Dec 26, docs/undo-contract.md §4). ==== */
type Dir = 'undo' | 'redo'
const other = (dir: Dir): Dir => (dir === 'undo' ? 'redo' : 'undo')
/* THE ORDER OF EACH ARROW: the last thing he did there first. For Undo that is when a step was made or last brought back, never only when it was made: by
   that alone a step brought back late stays behind an older one that waits for it, and two squadrons each send him to the other. */
const lastFirst = (dir: Dir) => (a: UndoEntry, b: UndoEntry): number => (dir === 'undo' ? (b.since ?? 0) - (a.since ?? 0) || b.seq - a.seq : (b.undoneAt ?? 0) - (a.undoneAt ?? 0))
const imagesOf = (e: UndoEntry, dir: Dir): Change[] => (dir === 'undo' ? e.inverse : e.forward)
/* `once`: nothing he presses clears it (or, for a Redo, only taking back newer work of his): said once and passed over while it stands.
   `gate`: only the save gate knows why. `final`: it can never change. */
interface Refusal { text: string; once?: boolean; gate?: boolean; final?: boolean }

/* `way`: say where to go (a search). `gate`: ask the save gate too. Neither is asked while a page is drawn: only whether it stands. */
function refusalOf(e: UndoEntry, dir: Dir, way = true, gate = way): Refusal | null {
  const all = imagesOf(e, dir), kept = keptOf(e, all, dir)
  const conflict = () => (dir === 'undo' ? undoConflictOf(e, way) : redoConflictOf(e, way))
  /* a step he can no longer reach (fix read 2): before any other answer — "switch back to the admin view" is no answer to a man whose account gives none */
  const stuck = hooks.stuck ? hooks.stuck(kept, dir, e) : false
  if (stuck) {
    /* (a man he added himself on the squadron this step added: say that, never "something else changed this") */
    const own = dir === 'undo' && typeof stuck !== 'string' ? conflict() : null
    return { text: typeof stuck === 'string' ? stuck : own?.sticky ? own.text : OUT_OF_BAND, once: true }
  }
  if (!mayReverse(e, currentActor())) return { text: reverseRefusal(e, dir) }
  /* a later change to the same thing; then Piece B (the reshape plan §4.3): a right given since standing on a re-linked sign-in */
  const c = conflict() ?? standingConflict(e, all, dir)
  if (c) return { text: c.text, once: c.sticky }
  if (hooks.stuckLate?.(kept, dir, e)) return { text: OUT_OF_BAND, once: true }
  /* the rules of what would then stand: those that have words of their own, then the save gate itself */
  const own = hooks.restoreRefusal?.(all, dir, e) ?? null, bare = hooks.unbearable?.(kept) ?? (emptiedBy(e, all, dir) ? OUT_OF_BAND : null)
  const no = own || bare || !gate ? null : gateSays(e, kept, dir)
  if (!own && !bare && no == null) return null
  const from = no == null ? null : gateWords(e, no)
  if (from?.final) return from
  if (!way) return { text: own ?? bare ?? '', once: true }   // (it still stands: all a drawn page asks)
  const go = wayOn(e, dir)
  if (go) return { ...go, gate: no != null }
  /* (words that name another person keep standing at each press, as before: only his change could have brought them) */
  return bare ? { text: own ?? bare, once: bare === OUT_OF_BAND } : own ? { text: own } : { ...from!, once: true, gate: true }
}

/* THE SAVE GATE, ASKED AND NOT COPIED: the restore run to the gate's last word and put back whole, as a refused one is (command/commit.ts acceptRestore).
   Nothing is saved, told or moved. So a rule only the gate knows (a place no squadron is at, a right on a squadron that is gone) is known here too.
   Null: it takes it, or it was never reached (a save that fails is for the press itself to say). Asked of steps that write people or settings, whose rules
   lie between records of different squadrons. */
const ASKED = 'asked'
let ASKING = false, WRITTEN = false, DRAWN = false   // (DRAWN: asked for a greyed arrow's words, while a page may be drawn: never the gate)
const plain = (c: Change): boolean => c.collection === 'people' || c.collection === 'settings'
const access = (e: UndoEntry): boolean => e.forward.some(plain)
function gateSays(e: UndoEntry, changes: Change[], dir: Dir): string | null {
  if (DRAWN || !access(e) || !stampHolds(e) || commitPhase() !== 'idle' || missingStores(changes).length) return null
  ASKING = true; WRITTEN = false
  try { const r = applyRestore(e, changes, dir, { accept: () => ASKED, land: () => {} }); return !WRITTEN || r.reason === `REFUSE: ${ASKED}` ? null : r.reason ?? '' } finally { ASKING = false }
}
/* a refusal of the gate's, in his words. For good: a Leave War day closed for him by time (D1263), a move or a place whose day has begun (D2119), a step the
   leave-out empties. */
function gateWords(e: UndoEntry, reason?: string): Refusal {
  const text = plainRestoreReason(reason, e)
  if (reason && /war day not open for bidding/.test(reason)) return { text, once: true, final: true }
  if (reason === LEFT_EMPTY || (reason && /changed for a day already begun/.test(reason))) return { text: OUT_OF_BAND, once: true, final: true }
  return { text }
}

/* ---- THE WAY ON: the presses of his on other squadrons, each of which goes, after which this one goes. The first of them is named. So the words name a press
   that goes at once, on a squadron that has a part in it. Tried in this order, the fewest presses first in each: this arrow on one other squadron; this arrow
   on several; both arrows. An Undo that other Undos open never asks for a Redo, so he only ever goes back towards how things stood before: no circle.
   A press is what the button there takes: its newest step standing (Undo), the one undone last (Redo). Steps with no part in any rule (a week, a plan) are
   passed over, unless they are work on a squadron this one takes away or share a record with it. What stands in an Undo's way was put in force after it
   (lastFirst), so each squadron named leads to a later step and the chain ends. Where no such way is found, the same again past the
   steps there that are themselves stuck, so one of those never hides the way. ---- */
interface Ahead { net: Change[]; gone: ReadonlyMap<UndoEntry, Dir>; first: [UndoEntry, Dir] | null; next: Map<string, UndoEntry | null>; opens?: boolean }
const MOST = 1500, GATE_MOST = 40   // (how often one search may ask the rules, and the gate: a press stays quick however long his lists)
const netOf = (changes: Change[]): Change[] => {   // (each record once, as it would stand at the end)
  const net = new Map<string, Change>()
  for (const c of changes) { const k = `${c.collection} ${c.id}`, was = net.get(k); net.set(k, was ? { ...c, before: was.before } : c) }
  return [...net.values()]
}
function wayOn(e: UndoEntry, dir: Dir): Refusal | null {
  const cur = currentActor(), sets = new Map<UndoEntry, Set<string>>(), able = new Map<string, boolean>(), taken = new Map<UndoEntry, boolean>(), worlds = new Map<string, Ahead>()
  let asks = DRAWN ? MOST / 5 : MOST, gates = GATE_MOST
  const keys = (o: UndoEntry) => { let k = sets.get(o); if (!k) sets.set(o, k = keySet(o)); return k }
  const writes = (o: UndoEntry, d: Dir) => { const all = imagesOf(o, d), kept = keptOf(o, all, d); return kept.length ? kept : all }
  const mine = writes(e, dir), up = (o: UndoEntry, w: Ahead) => (w.gone.has(o) ? w.gone.get(o) === 'redo' : !o.undone)
  const his = entries.filter(o => o !== e && !o.abandoned && inReach(o) && isOwn(o, cur) && isEligible(o)
    && (access(o) || sharesKeys(keys(o), keys(e)) || !!hooks.workOn?.(o, mine)))
  const on = [...new Set([...his].sort(lastFirst(dir)).map(o => o.madeOn))]
  /* may it go at all, whatever he presses first (another's change, the view he is in)? */
  const free = (o: UndoEntry, d: Dir) => {
    const k = `${d} ${o.seq}`
    if (!able.has(k)) able.set(k, !deadFor(o, d) && !hooks.stuck?.(writes(o, d), d, o) && mayReverse(o, cur) && !recordConflict(o, d) && !hooks.stuckLate?.(writes(o, d), d, o))
    return able.get(k)!
  }
  /* would it go in the world the presses so far leave: no later step on the same record, its squadron there, the rules kept? */
  const goes = (w: Ahead, o: UndoEntry, d: Dir) => {
    const changes = writes(o, d)
    for (const x of entries) {
      if (x === o || x.abandoned) continue
      const stands = up(x, w)
      if (stands && hooks.workOn?.(x, changes)) return false
      if ((d === 'undo' ? stands && x.seq > o.seq : stands === x.seq > o.seq) && sharesKeys(keys(x), keys(o))) return false
    }
    if (asks-- <= 0) return false
    const net = netOf([...w.net, ...changes])
    return !(hooks.squadronNum && !hooks.squadronNum(o.madeOn, net)) && !hooks.restoreRefusal?.(net, d, o) && !hooks.unbearable?.(net)
  }
  const press = (w: Ahead, unit: string, d: Dir, past: boolean): UndoEntry | null => {
    const k = `${unit} ${d} ${past}`
    if (!w.next.has(k)) w.next.set(k, ((): UndoEntry | null => {
      for (const [o, was] of w.gone) if (o.madeOn === unit && was !== d) return null   // (that only takes back what he has just pressed)
      const run = his.filter(o => o.madeOn === unit && up(o, w) === (d === 'undo'))
      run.sort(lastFirst(d))
      for (const o of run) { if (free(o, d) && goes(w, o, d)) return o; if (!past && !o.told?.[d]) return null }
      return null
    })())
    return w.next.get(k)!
  }
  /* the world one more press leaves; the same presses in another order leave the same one */
  const after = (w: Ahead, o: UndoEntry, d: Dir): Ahead => {
    const gone = new Map(w.gone).set(o, d), k = [...gone.keys()].map(x => x.seq).sort((a, b) => a - b).join()
    if (!worlds.has(k)) worlds.set(k, { net: netOf([...w.net, ...writes(o, d)]), gone, first: w.first ?? [o, d], next: new Map() })
    return worlds.get(k)!
  }
  /* does this step go there? The rules with words first, then the gate: of the whole, and of the first press alone */
  const opens = (w: Ahead) => (w.opens ??= goes(w, e, dir) && gates-- > 0 && gateSays(e, netOf([...w.net.filter(plain), ...mine]), dir) == null && ((): boolean => {
    const [f, fd] = w.first!
    if (!taken.has(f)) taken.set(f, gateSays(f, writes(f, fd), fd) == null)
    return taken.get(f)!
  })())
  const start: Ahead = { net: [], gone: new Map(), first: null, next: new Map() }
  for (const past of [false, true]) for (const [dirs, one] of [[[dir], true], [[dir], false], [[dir, other(dir)], false]] as [Dir[], boolean][]) {
    const seen = new Set<Ahead>()
    for (let ring = [start]; ring.length && asks > 0;) {
      const next: Ahead[] = []
      for (const w of ring) for (const d of dirs) for (const unit of on) {
        if (one && w.first && w.first[0].madeOn !== unit) continue
        const o = press(w, unit, d, past), to = o && after(w, o, d)
        if (!to || seen.has(to)) continue
        seen.add(to); next.push(to)
        if (opens(to)) { const [f, fd] = to.first!; return { text: `${fd === 'undo' ? 'Undo' : 'Redo'} your changes on ${waitsOn(f)} first.`, once: dir === 'redo' && fd === 'undo' } }
      }
      ring = next
    }
  }
  return null
}
/* a step on another squadron is in the way of this one, by the same record or as work on the squadron it added: say where to go; where no way is found, there,
   and its own words lead on */
function firstThere(e: UndoEntry, dir: Dir, o: UndoEntry, way: boolean): Conflict {
  const go = way ? wayOn(e, dir) : null, num = waitsOn(o)
  if (go) return { text: go.text, sticky: !!go.once }
  if (num) return { text: `${dir === 'undo' ? 'Undo' : 'Redo'} your changes on ${num} first.`, sticky: false }
  return { text: dir === 'undo' ? 'A later change touches the same thing — undo that first.' : 'An earlier undone change touches the same thing — redo that first.', sticky: false }
}

/* ---- §11.5, D4249: SAID ONCE, THEN PASSED OVER WHILE IT STANDS. It is asked again each time, and offered again once nothing stands in its way. It stays
   where it was in the list, so it still guards every older step that shares its records (SEQ-003); only the choice of the NEXT step moves past it. ---- */
/* has anything been written since that could change the words, or the gate's answer: people or settings (whose rules lie between steps), or a record of its own? */
const touched = (e: UndoEntry, at: number): boolean => commandStream().slice(at).some(v => v.changes.some(c => plain(c) || keySet(e).has(recordKeyIn(c, v.stamp))))
function passedOver(e: UndoEntry, dir: Dir): string | null {
  const told = e.told?.[dir]
  if (!told) return null
  if (told.final || told.at === commandStream().length) return told.text   // (nothing has changed since)
  /* (one only the gate knew is offered again after such a change: the gate is not asked while a page is drawn) */
  if (told.gate ? !touched(e, told.at) : refusalOf(e, dir, false)?.once) return told.text
  delete e.told![dir]
  return null
}
/* …and the words, where the greyed arrow still says them after other changes: where to go may have moved */
function toldWords(e: UndoEntry, dir: Dir): string {
  const told = e.told![dir]!
  if (told.final || !touched(e, told.at)) return told.text
  DRAWN = true
  try {
    const r = refusalOf(e, dir, true, false)
    if (r?.once) e.told![dir] = { ...r, at: commandStream().length }; else delete e.told![dir]   // (he can clear it now: offered at the next look)
    return r?.text ?? told.text
  } finally { DRAWN = false }
}
/* the refusal said; where it is said once, it names the step the NEXT press will take, so one button never does two different things with nothing said between */
function tell(e: UndoEntry, dir: Dir, r: Refusal): string {
  if (!r.once) return r.text
  e.told = { ...e.told, [dir]: { ...r, at: commandStream().length } }
  const next = nextStep(dir)
  bumpUndo()
  return next ? `${r.text} Press ${dir === 'undo' ? 'Undo' : 'Redo'} again for: ${next.label}.` : r.text
}

/* the step the next press takes: Undo what he did last (made, or brought back by a Redo), Redo the one he undid last. Only his own (D148: another person's is passed over silently, never
   refused on), of the squadron he has picked. */
let LAST_TOLD: UndoEntry | null = null
function nextStep(dir: Dir): UndoEntry | null {
  LAST_DEAD = null; LAST_TOLD = null; if (dir === 'undo') LAST_INELIG = null
  const cur = currentActor()
  const list = entries.filter(e => (dir === 'undo' ? !e.undone : e.undone && !e.abandoned)).sort(lastFirst(dir))
  for (const e of list) {
    if (!isOwn(e, cur) || !inUnitView(e)) continue
    if (!isEligible(e)) { if (dir === 'undo' && !LAST_INELIG && touchesDeferred(e) && allCutOver(e)) LAST_INELIG = e; continue }
    const dead = deadFor(e, dir)
    if (dead) { if (!LAST_DEAD) LAST_DEAD = dead; continue }
    if (passedOver(e, dir)) { if (!LAST_TOLD) LAST_TOLD = e; continue }
    return e
  }
  return null
}
function allCutOver(e: UndoEntry): boolean { for (const m of modulesOf(e)) if (!cutover.has(m)) return false; return true }
/* HIS LAST STEP ELSEWHERE (D4248): with nothing to take here, the grey arrow names the last squadron he changed that he can still pick for that step */
function pickHint(dir: Dir): string | null {
  const cur = currentActor()
  const his = entries.filter(e => (dir === 'undo' ? !e.undone : e.undone && !e.abandoned) && isOwn(e, cur) && e.madeOn !== UNIT)
  for (const e of his.sort(lastFirst(dir))) {
    const num = waitsOn(e)
    if (num && isEligible(e) && !passedOver(e, dir) && !deadFor(e, dir)) return dir === 'undo' ? `Pick ${num} to undo your last change there.` : `Pick ${num} to redo what you undid there.`
  }
  return null
}
/* what the greyed arrow (or a press with nothing to take) says: a step said once, a deleted man's, one not undone here, then where his last step waits */
function nothingWhy(dir: Dir): string {
  return (LAST_TOLD ? toldWords(LAST_TOLD, dir) : null) || LAST_DEAD || (dir === 'undo' && LAST_INELIG ? NOT_UNDONE_HERE : null) || pickHint(dir)
    || (dir === 'undo' ? 'Nothing to undo.' : 'Nothing to redo.')
}

export function globalUndo(onlyStep?: number): UndoResult { return press('undo', onlyStep) }
export function globalRedo(): UndoResult { return press('redo') }
function press(dir: Dir, onlyStep?: number): UndoResult {
  if (hooks.tellFirst) hooks.tellFirst()
  const entry = nextStep(dir)
  if (onlyStep !== undefined && entry?.seq !== onlyStep) return { ok: false }
  if (!entry) return { ok: false, reason: nothingWhy(dir) }
  /* the newest own step of the kind not undone here, if Undo is about to go past it (A2-F3) — read before the apply */
  const passedInelig = dir === 'undo' && LAST_INELIG && lastFirst('undo')(LAST_INELIG, entry) < 0 ? LAST_INELIG : null
  const no = refusalOf(entry, dir)
  if (no) return { ok: false, reason: tell(entry, dir, no) }
  const changes = imagesOf(entry, dir)
  // C7(b) — refuse an unrestorable closure BEFORE the view-snap moves anything.
  if (missingStores(changes).length) return { ok: false, reason: plainRestoreReason() }
  const sq = hooks.squadronRefusal ? hooks.squadronRefusal(entry, dir) : null; if (sq) return { ok: false, reason: sq }
  const landing = snap(entry, dir)
  // N11 — loadContext's loadWeek can emit orphan projections that bump revisions
  // AFTER the pre-check, so re-run the conflict check now that the target week is
  // on screen; a fresh barrier here refuses cleanly instead of applyRestore failing
  // phase-5 with a technical "stale revision" string.
  const post = dir === 'undo' ? undoConflictOf(entry) : redoConflictOf(entry)
  if (post) return { ok: false, reason: tell(entry, dir, { text: post.text, once: post.sticky }) }
  const r = applyRestore(entry, changes, dir, landing)
  if (!r.ok) return { ok: false, reason: tell(entry, dir, gateWords(entry, r.reason)) }
  restores++
  const now = Date.now()   // (fix reads 10 and 11: the day a right this press puts back, or takes off, went off)
  if (dir === 'undo') { entry.undone = true; entry.undoneAt = ++stamp; entry.undoneSeq = r.seq; entry.undoneOn = now }
  else { entry.undone = false; entry.since = ++stamp; entry.undoneAt = undefined; entry.undoneOn = undefined; entry.redoneOn = now }
  entry.beside = hooks.beside?.(entry.forward)
  landing?.land()
  bumpUndo()
  if (hooks.showBubble) hooks.showBubble(bubbleText(entry, dir) + (passedInelig ? ` — the later ${notUndoneWhat(passedInelig)} stays; it isn’t undone here.` : ''))
  return { ok: true, entry }
}

/* ---- UI state (for the buttons the cutover wires, phase 2) --------------- */
export function undoState(): { canUndo: boolean; canRedo: boolean; undoLabel: string | null; redoLabel: string | null; undoWhy: string | null; redoWhy: string | null } {
  const u = nextStep('undo')
  /* [POST-OUT-OUTCOMES]: nothing left but steps that can never be taken — the greyed button says why (its hover);
     B3 (D350): and a step not undone here says so too */
  const undoWhy = u ? null : nothingWhy('undo')
  const r = nextStep('redo')
  const redoWhy = r ? null : nothingWhy('redo')
  return {
    canUndo: !!u,
    canRedo: !!r,
    undoLabel: u ? u.label : null,
    redoLabel: r ? r.label : null,
    undoWhy,
    redoWhy,
  }
}

/** WHERE THE TIMELINE STANDS RIGHT NOW — the seq of the entry Undo would
 *  reverse next, or -1 when there is nothing to reverse. NOT 0: seq 0 is a real
 *  entry, so 0 would make "nothing to undo" and "the very first change" the same
 *  answer, and a screen comparing marks would stop one press too early. An opaque marker: a
 *  screen that must stop Undo at the point it OPENED records one on the way in
 *  and compares on every press, rather than counting presses itself (which
 *  cannot survive a redo, a refusal, or anything else writing in between).
 *  The OIL Earn mode is the first caller — see ui/oilmode.ts. */
export function undoMark(): number {
  const u = nextStep('undo')
  return u ? u.seq : -1
}

/** THE COMMANDS ONE STEP IS MADE OF — its own and every change the app folded into it (rootOfSeq), for the change
 *  history's Undo and Redo lines to name ([DRAFT-COUNT-AFTER-UNDO] — state/changelines.ts logReversed). Read only. */
export function stepSeqs(entry: { seq: number }): number[] {
  const out = [entry.seq]
  for (const [s, root] of rootOfSeq) if (root === entry.seq && s !== entry.seq) out.push(s)
  return out
}

/* ---- the end of a sign-in ([ACCOUNTS], 26 Sep 26) ----------------------------
   Undo is per login session (owner, 13 Sep 26) and "the list clears when they sign
   out" (D148). The global undo never cleared it, so an admin who signed in after a
   member could reverse the member's change under his own name (Fable R1-7, Astra
   R1-10). state/store.ts resetSession calls this on every sign-in and sign-out.
   Empties the entries AND the seq maps (bySeq, rootOfSeq — so a projection caused by a
   pre-sign-in command cannot fold into an entry no longer listed, Fable R2-7); KEEPS
   the installed stream subscription, the registered stores, the cutover, `expected`
   (D148's conflict detection rides it) and `barrier` (the publication barrier). */
export function endUndoSession(): void {
  entries = []
  bySeq.clear(); rootOfSeq.clear()
  bumpUndo()
}

/* ---- test-only inspectors + reset ---------------------------------------- */
export function _timelineEntries(): readonly UndoEntry[] { return entries }
export function _undoConflict(entry: UndoEntry): string | null { return undoConflict(entry) }
export function _redoConflict(entry: UndoEntry): string | null { return redoConflict(entry) }
export function _pubBar(): Map<string, number> { return computePubBar() }
export function _barrier(): Map<string, number> { return barrier }
export function _expected(): Map<string, number> { return expected }
export function _resetTimeline(): void {
  if (unsub) unsub()
  unsub = null
  entries = []
  bySeq.clear(); rootOfSeq.clear(); expected.clear(); barrier.clear()
  storeOf.clear(); cutover = new Set(); stamp = 0; installed = false; hooks = {}
  undoVersion = 0; undoSubs.clear()
}
