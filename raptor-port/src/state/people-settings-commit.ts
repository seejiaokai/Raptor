/* [ARCH-STACK] Step 2 phase 3 — routing PEOPLE + VCONF + the full SETTINGS
   inventory through the command gate (design §5.2, §8 item 3). ADDITIVE: the
   in-place people/settings writers run UNCHANGED; this only ADDS the auth gate +
   the record-level change stream around them, at the ONE persist seam each
   module already funnels through — so the ~30 UI call sites are untouched and no
   durable write can bypass the layer (the design's "forbid the raw settingsAdapter
   back door", enforced structurally rather than site-by-site). The legacy persist
   seams (the settingsAdapter store.set; persistPeople) are LEFT RUNNING — no
   cutover (Steps 3/5).

   TWO EnlistableStores, each keyed onto its module's persisted representation:

   - SETTINGS is ONE store over the 11 durable keys. Every settings writer ends in
     `store.set(key, …)`; engine/hooks.ts now routes that through an injected
     write hook (installed below) which, outside a running command, opens a named
     `settings.<key>` command that enlists the settings store and does the raw
     write. The store's records()/capture() read the PERSISTED value (store.get) —
     which is exactly the record source — so a command's before-image is the old
     persisted value and its after-image the new one; rollback writes the snapshot
     back AND re-runs every xLoad() to rebuild the module CFGs (correct even for a
     throw between a mutation and its save, since the mutators don't save
     internally and xLoad re-derives the CFG from the unchanged store).

   - PEOPLE is ONE store over the roster. Every people writer ends in
     persistPeople(); the wrapped persistPeople below opens a `people.edit` command
     that enlists the people store and does the raw persist. The store's
     records()/capture() read a module-level BASELINE string (the last-persisted
     roster), NOT the live PEOPLE object — because PEOPLE is mutated in place
     BEFORE persistPeople is called, so reading live PEOPLE as the before-image
     would show no diff. persistPeople updates the baseline inside the command, so
     the before-image is the pre-edit roster and the after-image the post-edit one;
     rollback rebuilds PEOPLE (and its ID_BY_CS index) from the snapshot.

   Permissions are PERMISSIVE (anyone) at Step 2, exactly as the scheduler phases:
   the real gates (the admin-only Admin/Quals pages at the write path) are
   UNCHANGED and authoritative, so a tighter command permission here could only ADD
   a refusal and regress a legitimate write. Each type is still EXPLICITLY
   registered (the registry refuses an unregistered type). Real auth is Step 5. */
import type { EnlistableStore, RecordEntry, Scope, CommitResult, Command } from '../command'
import {
  commit, commitProjection, isCommitting, isWritingOwnChanges, definePermission, anyone, registerRecord, registerGuardedStore,
  cmdDeferEffect,
} from '../command'
import { PEOPLE, indexCallsigns } from '../engine/people'
import { store, setSettingsWriteHook, setSettingsGroupHook, HOOKS, storedKey } from '../engine/hooks'
import { split, localOf } from '../storage/unitid'
import { rulesLoad, rulesResetMem, rulesStamped } from '../engine/rules'
import { lookaheadLoad } from '../engine/lookahead'
import { qualColsLoad } from '../engine/qualcols'
import {
  storesLoad, cxReasonsLoad, dutyTplLoad, waveTplLoad, dayTplLoad,
  secDefaultLoad, waveDefaultLoad,
} from '../engine'
import { mintOrd, byOrd } from '../command/ord'
import { insightsLoad } from '../engine/insights-config'
import { FLY_TYPES, FLY_ROW_PREFIXES } from './flyplan-model'
import { UNIT_TYPES, UNIT_ROW_PREFIXES } from './units-model'
/* This file imports NONE of the files that save through it (accounts, changes, noticeseen, apprseen, lwseen, flyplan,
   roster-add, memberfile): each imports its commit helpers from here, so importing them back made 13 import cycles
   (React Doctor, [RD-LEFT-1108], 8 Nov 26). What it needs of them — their loaders and their command-type lists — is
   handed in at registration by state/people-settings-wire.ts, the one file start-up calls. */

/* ---- the SETTINGS EnlistableStore ---------------------------------------- */
/* the 11 durable settings keys (design §3.1). `wavetpl` + `wavehide` are two
   records written by one save (waveTplSave, two store.set calls) and rebuilt by
   one load (waveTplLoad). */
export const SETTINGS_KEYS = [
  'rules', 'stores', 'cxreasons', 'daytpl', 'dutytpl', 'wavetpl', 'wavehide',
  'qualcols', 'lookahead', 'secdefault', 'wavedefault',
  /* (`guestview` — [ACCOUNTS]' guest switch, D204 — stood here until the guest view was removed, his D2239 of 20 Nov 26:
     no command writes it, and a value an older build stored is no settings record any more, read by nothing — D56) */
  'insights', 'sanscalendar',
  /* (`flynames` — a saved name for each of the Leave War's Required rows — stood here from step 1 of the Inputs / SANS
     redesign until 8 Oct 26: D668, the Required rows keep their names.) */
  /* the members' switch — "members may file duties and commitments for other people" (D654, D655; the plan §3.13).
     A boolean, absent = ON. Listed HERE or it would be written raw, outside permission and Undo (the hook below
     writes an unlisted key straight through). Written ONLY by state/memberfile.ts, through `settings.memberfile`;
     read by state/perms.ts membersFileOn. */
  'memberfile',
] as const
/* THE SETTINGS RECORDS KEPT ONE ROW PER THING ([DB-READINESS] group A, phase 4 — plan §2.5's matrix, §2.9: the command
   layer's records follow the storage grain). Each row is its own record, `settings/<prefix><id>`, found by its prefix:
   - `account:<id>`, `accessreq:<id>`, `reqseen:<accountId>` — the Shell's `User`, `AccessRequest` and
     `AccessRequestSeen` (they were the whole-list `accounts` and `accessreqs`); written ONLY by state/accounts.ts,
     through its intent commands ([ACCOUNTS], D166, D204);
   - `seen:<pid>` — each person's own "seen" for the change history, `EditLogSeen` (it was the shared `changeseen`);
     written ONLY by state/changes.ts, through its one command `changes.seen` (own row only — D170).
   The change history's own lines (`elog:<lineId>`) are NOT records here: written raw by engine/editlog.ts inside the
   command that made them, never undone (the log is not in any Undo). */
/* - `flyday:<iso>`, `flyrule:<id>`, `flyrun:<iso>` — the flying plan (state/flyplan.ts; the plan §3.2): what is set
     for one date, a weekday's repeating rule, a required figure running from a date. (`sansday:<iso>`, the first calendar build's
     day row, went with that build's SANS screen on 8 Oct 26 — the plan §3.10; it never left this branch, and a row of
     it still sitting in a browser's storage is read by nothing.) */
/* - `noticeseen:<pid>` — what each person has read of his bell's notices, `NoticeSeen`; written ONLY by
     state/noticeseen.ts, through its one command `notices.seen` (own row only — the one-rule build's step 7). */
/* (…'apprseen:' — each admin's own moment of opening the Leave War's Approvals, M4 8.4: state/apprseen.ts) */
/* the sign-ins' three, by themselves: the settings write hook below refuses a bare write of any of them (U2 fix round
   10, R9-1); msq-s2-u2fix10-gate.test.ts holds them equal to state/accounts.ts ACCOUNT_PFX, REQ_PFX, REQSEEN_PFX */
export const SIGNIN_ROW_PREFIXES = ['account:', 'accessreq:', 'reqseen:'] as const
/* (…'bugreport:', 'bugseen:' — Help's bug reports and each master admin's own "seen", one row each: state/reports.ts,
   the bell section's step BL4; spelled here as the sign-ins' are, this file importing none of the files that save
   through it — state/reports-model.ts BUGREPORT_PFX, BUGSEEN_PFX, held equal by ui/msq-s3-reports.test.tsx) */
/* (…'sqncol:' — each person's own squadron colours from Admin → Display, one row each: state/displaycolours.ts, the bell
   section's step BL2; spelled here as the others are — state/sqncolour.ts SQNCOL_PFX, held equal by
   ui/msq-s3-display.test.tsx) */
export const SETTINGS_ROW_PREFIXES = ['account:', 'accessreq:', 'reqseen:', 'seen:', 'noticeseen:', 'apprseen:', 'lwseen:', 'bellsqn:', 'bugreport:', 'bugseen:', 'sqncol:', ...FLY_ROW_PREFIXES,
  /* the units, places, homes and rights (state/units.ts — multi-squadron batch 1, step 1), one row each */
  ...UNIT_ROW_PREFIXES] as const
/* EVERY UNIT'S SETTINGS, NAMED WITH ITS UNIT (multi-squadron batch 1, step 2 — engine/hooks.ts storedKey): a unit's own
   setting or row is the record `settings/<unit>@<name>` (`settings/u149@rules`, `settings/u149@flyday:2026-07-13`), a
   community one keeps its plain name. The records hold EVERY unit's stored settings — not only the unit in view's — so a
   change to 149's rules is 149's record whichever unit is on screen, and an Undo of it writes 149's back by that name.
   A record's kind is read from its name with the unit split off (localOf). */
const isRowKey = (k: string) => { const l = localOf(k); return SETTINGS_ROW_PREFIXES.some(p => l.startsWith(p)) }
const isFixedKey = (k: string) => (SETTINGS_KEYS as readonly string[]).includes(localOf(k))
/* every row stored now — ONE pass over the settings keys (the guard reads this on every command, so never one per kind) */
const settingsRowKeys = (): string[] => store.keys('').filter(isRowKey)
/* every settings record's key: the fixed ones — the unit in view's always (absent reads as null), and every other unit's
   that is stored — then each row stored now */
function settingsRecordKeys(): string[] {
  const out = new Set<string>(SETTINGS_KEYS.map(k => storedKey(k)))
  for (const k of store.keys('')) if (isFixedKey(k) && split(k).unit != null) out.add(k)
  return [...out, ...settingsRowKeys()]
}
/* the loaders of the four files that save through this layer and keep a copy in memory — the accounts, the change
   history's and the bell's seen marks, the flying plan — handed in at registration (see the imports' note). Until then
   a signed-in person's command of theirs is refused (each type is registered in the same call, and the gate refuses an
   unregistered type); the app's own headless actor is not checked by type, but every way into the app loads
   state/store.ts, whose wireStore() registers before anything runs — so no rollback in the app meets these empty ones
   (chat 32's reads, 8 Nov 26). */
export interface ModuleLoaders { accounts: () => void; changes: () => void; noticeSeen: () => void; flyplan: () => void; units: () => void }
const noLoad = () => {}
let MODULE_LOADERS: ModuleLoaders = { accounts: noLoad, changes: noLoad, noticeSeen: noLoad, flyplan: noLoad, units: noLoad }
/* every xLoad(), run to rebuild the module CFGs from the (restored) store on a
   rollback — deduped (waveTplLoad rebuilds both wavetpl + wavehide). In the order the list has always run. */
const settingsLoaders = (): Array<() => void> => [
  rulesLoad, storesLoad, cxReasonsLoad, dayTplLoad, dutyTplLoad, waveTplLoad,
  qualColsLoad, lookaheadLoad, secDefaultLoad, waveDefaultLoad,
  MODULE_LOADERS.accounts, MODULE_LOADERS.changes, MODULE_LOADERS.noticeSeen, insightsLoad, MODULE_LOADERS.flyplan,
  MODULE_LOADERS.units,
]
function settingsRecords(): Map<string, RecordEntry> {
  const m = new Map<string, RecordEntry>()
  /* the fixed keys, each by its stored name (`u142@rules`); a row is a record while it is stored; absent, it is no
     record (so adding one is a put, removing it a delete) */
  for (const k of settingsRecordKeys()) m.set(`settings/${k}`, { collection: 'settings', id: k, value: store.get(k, null) })
  return m
}
function captureSettings(): string {
  const o: Record<string, unknown> = {}
  for (const k of settingsRecordKeys()) o[k] = store.get(k, null)
  return JSON.stringify(o)
}
/* [CMDL-FINISH] R3-001 — the side-effect-free RESET-then-overlay rehydrator,
   shared by restore() and write(). rulesLoad only OVERLAYS overrides, so a plain
   loader pass would leave a dropped override live when an OLDER/smaller rules
   record is restored (or `rules` is deleted). Reset VCONF/SHIFT_HARD to the
   squadron standard IN MEMORY first (rulesResetMem — no storage write), THEN run
   every loader (each of the other nine already reset-then-overlays from a module
   constant, so re-running them is a full re-derive). The store is ALREADY at the
   target values here, so the loaders read the restored records. */
function rehydrateSettings(): void {
  rulesResetMem()
  for (const load of settingsLoaders()) load()
}
/* THE UNIT IN VIEW CHANGED (state/store.ts switchUnit — multi-squadron step 2): every setting held in memory (VCONF, the
   templates, the flying plan …) is the unit in view's, so the same reset-then-overlay re-derive reads the new unit's
   records; nothing is written */
export const reloadUnitSettings = (): void => rehydrateSettings()
/* rollback: restore each key's persisted value, then the reset-then-overlay
   re-derive. Writes go through the raw setter (the hook writes raw inside a
   command's own body and while the engine restores — command/commit.ts
   isWritingOwnChanges) so nothing nests. */
function restoreSettings(snap: string): void {
  const o = JSON.parse(snap)
  /* every record the snapshot held, back as it was (each by its stored name, so another unit's is put back as that unit's);
     every one written since, removed */
  for (const k of settingsRecordKeys()) if (!(k in o)) store.set(k, null)
  for (const k of Object.keys(o)) store.set(k, o[k])
  rehydrateSettings()
}
/* FROZEN (U2 fix round 11): the write hook lets the engine's restore of THIS store write the guarded rows back, from
   the snapshot this store's own `capture` took. A page that could swap `capture` or `restore` on the object would
   hand the engine a made-up snapshot to "put back". */
export const settingsStore: EnlistableStore = Object.freeze<EnlistableStore>({
  key: 'settings',
  capture: captureSettings,
  restore: (snap) => restoreSettings(snap as string),
  records: settingsRecords,
  signature: captureSettings,
  /* [CMDL-FINISH] §3 — batch record write for the undo seam. store.set is the
     record source AND the persist (the hook writes raw while committing, so
     nothing nests); a `delete` clears the key to null (records() reads
     get(k,null), so absent === null). One reset-then-overlay re-derive after ALL
     entries, then a boundary-deferred re-validate + repaint (a restored `rules`
     record changed the thresholds the warnings ride on). */
  write(entries: RecordEntry[]): void {
    /* each record's name read ONCE (round 12, R11-3 — with engine/hooks.ts store.set) */
    for (const e of entries) {
      const id = String(e.id)
      if (e.op === 'delete') store.set(id, null)
      else store.set(id, e.value)
    }
    rehydrateSettings()
    // HOOKS.reflow = validate() + notify(), released at the transaction boundary
    // (a restored `rules` record changed the thresholds the warnings ride on).
    cmdDeferEffect(HOOKS.reflow)
  },
})

/* ---- the PEOPLE EnlistableStore ------------------------------------------ */
/* the last-persisted roster, the record source (see the header). Initialised at
   registration; advanced inside each people command; snapshot on rollback. */
let PEOPLE_BASELINE: string | null = null
function baseline(): string { return PEOPLE_BASELINE ?? JSON.stringify(PEOPLE) }
/* A PERSON AS THE ROSTER COMMANDS HOLD HIM — the saved roster, never the live object (U2 fix round 8, R7-4's belt): the
   commit gate reads a person its command did not record from here (perms.ts buildWorlds), so a mark put on the live
   roster outside every command — a browser's console — changes nothing the gate decides. Asked while a command is
   judged, after its apply: a person the command changed is in its own changes, and for everyone else the saved roster
   is the same before and after. Parsed once a roster, not once a question. */
let SAVED_FROM: string | null = null
let SAVED: Record<string, unknown> = {}
export function savedPerson(pid: string): any {
  const b = baseline()
  if (b !== SAVED_FROM) { SAVED = JSON.parse(b) as Record<string, unknown>; SAVED_FROM = b }
  return Object.prototype.hasOwnProperty.call(SAVED, pid) ? SAVED[pid] : undefined
}
/* …and the whole saved roster as it stands at this moment, never changed afterwards (the next roster command parses a
   new one): a door takes it before it writes, so the lines it owes are addressed over the people as they were then
   (acctlines.ts accessWas — U2 fix round 9, rule 1). Read with an own-key test, as savedPerson reads it. */
export function savedRoster(): Record<string, unknown> {
  savedPerson('')
  return SAVED
}
function peopleRecords(): Map<string, RecordEntry> {
  const m = new Map<string, RecordEntry>()
  const roster = JSON.parse(baseline())
  for (const id of Object.keys(roster)) {
    m.set(`people/${id}`, { collection: 'people', id, value: roster[id] })
  }
  return m
}
/* rebuild PEOPLE + its callsign index from a snapshot, exactly as persist.ts's
   hydrate does (a stored callsign must resolve after a restore). */
function restorePeople(snap: string): void {
  PEOPLE_BASELINE = snap
  const obj = JSON.parse(snap)
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  Object.assign(PEOPLE, obj)
  indexCallsigns()
}
/* THE ROSTER'S ORDER, ON EACH PERSON ([DB-READINESS] group A, phase 2 — plan §2.3): once each person is one stored row,
   the roster's order (the key order 27 readers iterate) is each person's own `ord`. Minted at every roster command's
   finish for a person who needs one — a new person takes 1024 below/above/between his neighbours, nobody else is
   touched; the placeholder pucks (ALL, ALL AVAIL) are code and carry none. */
const isPlaceholderBody = (id: string) => id === 'all' || id === 'allavail' || !!((PEOPLE as any)[id] && (PEOPLE as any)[id].special)
export function mintPeopleOrd(): void {
  const ids = Object.keys(PEOPLE).filter(id => !isPlaceholderBody(id))
  const rows = ids.map(id => (PEOPLE as any)[id])
  const pidOf = new Map(rows.map((p: any, i: number) => [p, ids[i]]))
  mintOrd(rows, (p: any) => pidOf.get(p)!)
}
/* put the roster back in its order after a restore: every person by (ord, id), the placeholders last — so an Undo that
   brings a person back puts him back where he stood, not at the end */
function reorderPeople(): void {
  const cmp = byOrd((row: any) => row.__pid)
  const ids = Object.keys(PEOPLE).filter(id => !isPlaceholderBody(id))
    .sort((a, b) => cmp({ ord: (PEOPLE as any)[a]?.ord, __pid: a }, { ord: (PEOPLE as any)[b]?.ord, __pid: b }))
  const keep = [...ids, ...Object.keys(PEOPLE).filter(isPlaceholderBody)].map(id => [id, (PEOPLE as any)[id]] as [string, any])
  for (const k of Object.keys(PEOPLE)) delete (PEOPLE as any)[k]
  for (const [id, p] of keep) (PEOPLE as any)[id] = p
}
/* rebuild ID_BY_CS from the whole live PEOPLE (a delete must drop the old cs
   mapping, so a touched-ids-only pass would leave a stale entry — full rebuild is
   the same work restorePeople does). The ONE index body — the roster and the
   placeholders only ([POST-OUT-OUTCOMES], D286: an archived man's callsign is free). */
const rebuildIdByCs = indexCallsigns
const PEOPLE_JOINED = 'The saved roster moves only inside a command that has joined the people store'
export const peopleStore: EnlistableStore = {
  key: 'people',
  capture: () => baseline(),
  /* the engine's alone — a rollback, the whole-world check's put-back — or a command's that has enlisted this store
     (U2 fix round 12): called by hand it set the saved roster AND memory to any roster handed in, nothing recorded */
  restore: (snap) => {
    if (!isWritingOwnChanges(peopleStore)) throw new Error('The roster is put back only by the command engine')
    restorePeople(snap as string)
  },
  records: peopleRecords,
  /* THE LIVE ROSTER, NOT THE SAVED ONE (U2 fix round 8, R7-4 — the fresh Opus reader's 1; as SR-005 asks of the
     scheduler store, sched-commit.ts `signature: () => histSnap()`). This answered `baseline()`, the saved roster, which
     moves only when a roster command finishes — so the whole-world guard (command/commit.ts guardCheck) compared the
     saved roster with itself and never saw a command change the roster WITHOUT enlisting it. A hand-made settings
     command set a placeholder mark on a man in memory inside its apply: no people change was recorded, so the commit
     gate's mark rule saw nothing, read him a placeholder on both sides, and owed him no line and his move no telling.
     Read live, such a change is refused and the roster put back from the saved one (`capture` stays the saved roster —
     the image a rollback restores). Every honest roster writer enlists this store in the command it writes in:
     commitPeople / commitPeopleIntent / commitPeopleSettingsIntent / persistPeople here, and the commands that enlist
     it beside other stores (person-delete.ts, leavewar/sync.ts's archive, restore, posting and SANS commands). */
  signature: () => JSON.stringify(PEOPLE),
  /* [CMDL-FINISH] §3 — batch record write for the undo seam. Apply every
     people/<id> into PEOPLE (delete removes it), put the roster back in its order,
     rebuild the callsign index once and advance the baseline in the apply. Each
     restored person's row is written from this command's own change (the stream
     consumer, state/rowmap.ts — [DB-READINESS] group A, phase 2). */
  write(entries: RecordEntry[]): void {
    /* "called only from a reducer that already enlisted this store" (command/types.ts) — held, since U2 fix round 12:
       it moves the saved roster as finishPeopleWrite does */
    if (!isWritingOwnChanges(peopleStore)) throw new Error(PEOPLE_JOINED)
    for (const e of entries) {
      // [GLOBAL-UNDO] GU2-009 — clone-on-write: never alias the undo entry's recorded
      // image with the live roster record, or a later in-place edit would corrupt it.
      if (e.op === 'delete') delete (PEOPLE as any)[e.id]
      // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the roster record lands as saving stores it (keys set to undefined dropped), the same image a reload reads; structuredClone would keep them
      else (PEOPLE as any)[e.id] = e.value == null ? e.value : JSON.parse(JSON.stringify(e.value))
    }
    reorderPeople()
    rebuildIdByCs()
    PEOPLE_BASELINE = JSON.stringify(PEOPLE)
    cmdDeferEffect(HOOKS.reflow)       // re-validate + repaint (roster feeds the warnings)
  },
}

/* ---- command types + the commit helpers ---------------------------------- */
export const PEOPLE_TYPES = { edit: 'people.edit' } as const
const settingsType = (k: string) => `settings.${k}`

const peopleScope = (): Scope => ({ module: 'people' })
const settingsScope = (): Scope => ({ module: 'settings' })

/* who is saving, and when, as the change history writes it (engine/editlog.ts logEdit); null with nobody signed in */
const whoNow = () => {
  const who = HOOKS.whoami()
  return who === 'Unknown' ? null : { t: Date.now(), who, pid: HOOKS.whoamiId() }
}
function commitSettings(type: string, fn: () => void): CommitResult {
  const cmd: Command = { type, scope: settingsScope(), apply: (txn) => { txn.enlist(settingsStore); fn() } }
  return commit(cmd)
}
/* `fn` receives the transaction ([ONE-DOOR], D308): a new person's post-in date is written on the war INSIDE the same
   command (HOOKS.warPostIn enlists the war's store), so the person and his war record commit or roll back together */
function commitPeople(type: string, fn: (txn: any) => void, meta?: any): CommitResult {
  const cmd: Command = { type, scope: peopleScope(), meta, apply: (txn) => { txn.enlist(peopleStore); fn(txn) } }
  return commit(cmd)
}
/* [ACCOUNTS] — ONE intent command over the settings store (Astra R2-3, Fable R2-3): an
   account change that touches two keys (approve = a new account AND the request
   cleared) writes both inside this one command, so they commit or roll back together.
   `fn` writes through store.set, which writes raw while a command is running. `meta`
   carries what the gate reads (perms.ts cmdAuthorize: meta.owner for a pending
   person's own request). */
/* (`fn` is handed the transaction, as commitPeopleIntent's is: a step that owes a bell line enlists the bell in the same
   command — state/acctlines.ts tellAccess) */
export function commitSettingsIntent(type: string, meta: any, fn: (txn: any) => void): CommitResult {
  const cmd: Command = { type, scope: settingsScope(), meta, apply: (txn) => { txn.enlist(settingsStore); fn(txn) } }
  return commit(cmd)
}
/* [ACCOUNTS-NEW-PERSON] (D214, D217) — a NAMED people intent (`person.add`: Person C, never
   `people.edit`'s Person U — Astra's plan read 3), and the ONE command that makes a person
   and his account together (`account.addNew`, `access.approveNew`): it enlists BOTH stores,
   so a refusal or a throw anywhere inside restores both — the person, the callsign index,
   the people baseline and every settings key (command/commit.ts phase 6). Both finish the
   people half with the same body every roster command uses (advancePeople). */
export function commitPeopleIntent(type: string, meta: any, fn: (txn: any) => void): CommitResult {
  return commitPeople(type, txn => { fn(txn); advancePeople() }, meta)
}
export function commitPeopleSettingsIntent(type: string, meta: any, fn: (txn: any) => void): CommitResult {
  const cmd: Command = {
    type, scope: peopleScope(), meta,
    apply: (txn) => { txn.enlist(peopleStore); txn.enlist(settingsStore); fn(txn); advancePeople() },
  }
  return commit(cmd)
}
function commitPeopleProjectionCmd(type: string, fn: () => void): CommitResult {
  const cmd: Command = { type, scope: peopleScope(), apply: (txn) => { txn.enlist(peopleStore); fn() } }
  return commitProjection(cmd)
}
/* every roster command's finish — and so the one place the callsign index follows an archive, a restore, a rename, an
   add, the posting pass or a delete ([POST-OUT-OUTCOMES], D286: who is ON the roster decides what a typed callsign
   means, so it is re-read after every change to the roster) */
/* …and it saves nothing itself: each changed person's row is written from the command's own change (the stream
   consumer — [DB-READINESS] group A, phase 2); a new person first takes his place in the roster's order (mintPeopleOrd) */
const advancePeople = () => { mintPeopleOrd(); indexCallsigns(); PEOPLE_BASELINE = JSON.stringify(PEOPLE) }
/* the same finish for a command that enlists the people store beside others (state/person-delete.ts — a delete writes
   people, accounts, the schedule and the stash in ONE command) */
/* …ONLY INSIDE A COMMAND THAT HAS ENLISTED THE PEOPLE STORE (U2 fix round 12, R11-2 — the fresh Opus reader's 2). It
   moves the saved roster to whatever memory holds, and the saved roster is what the people store's before-image and
   the gate's "saved person" (savedPerson) are read from: Ranger (142's member) changed Kestrel's person in memory,
   called this, THEN enlisted the people store — no change to Kestrel was recorded, and Kestrel's next own save wrote
   the forged field into his row. Called from a deferred effect or a listener it did the same after the changes were
   sealed. Every honest caller has enlisted the store first (person-delete.ts; leavewar/sync.ts's posting pass, Post
   out, restore, archive and SANS commands). */
export const finishPeopleWrite = () => {
  if (!isWritingOwnChanges(peopleStore)) throw new Error(PEOPLE_JOINED)
  advancePeople()
}

/* [CMDL-FINISH] C10 — a durable roster write, ALWAYS through a command (never the
   old raw branch). A raw persist while a command is in flight changes PEOPLE
   WITHOUT enlisting peopleStore, and now that peopleStore is a guarded store the
   whole-world guard rolls that commit back. Routed: nested in a reducer it
   child-joins the parent; at phase 8 it enqueues; at idle it runs immediately. */
export function persistPeople(): void {
  commitPeople(PEOPLE_TYPES.edit, advancePeople)
}
/* the RECONCILER (auto-archive) people write — a causally-chained PROJECTION, not
   a stray `user` envelope (C10): raised at phase 8 by a reconcile it enqueues with
   the triggering command's seq as its cause. */
export function persistPeopleProjection(): void {
  commitPeopleProjectionCmd(PEOPLE_TYPES.edit, advancePeople)
}
/* wrap a user roster action (its mutations + the persist) in ONE command so a
   cross-seam gesture is a SINGLE envelope — restoreArchivedPerson's setPostOut
   (LW, child-joins) + archived flip + persist (C10). */
export function commitPeopleEdit(fn: () => void, meta?: any): CommitResult {
  return commitPeople(PEOPLE_TYPES.edit, () => { fn(); advancePeople() }, meta)
}

/* ---- one-time registration (called from initStore, after the scheduler, through state/people-settings-wire.ts) --- */
let registered = false
/* `loaders` — the four files' loaders (ModuleLoaders above); `moduleTypes` — the command types those files declare, in
   the order the wire file lists them (the accounts', the change history's, the bell's, the Leave War's seen marks', the
   Approvals' seen marks'), each declared here as it always was */
/* the change history's write guard (state/perms.ts elogWriteProblem, with the running command's actor), handed in by
   state/store.ts so this file imports no permission module (the import-cycle note above) */
let ELOG_WRITE_GUARD: ((key: string, v: unknown) => string | null) | null = null
export function setElogWriteGuard(fn: ((key: string, v: unknown) => string | null) | null): void { ELOG_WRITE_GUARD = fn }

export function registerPeopleSettingsCore(loaders: ModuleLoaders, moduleTypes: readonly string[]): void {
  if (registered) return
  registered = true
  MODULE_LOADERS = loaders
  PEOPLE_BASELINE = JSON.stringify(PEOPLE)   // the seed/hydrated roster is the first baseline
  definePermission(PEOPLE_TYPES.edit, anyone)
  for (const k of SETTINGS_KEYS) definePermission(settingsType(k), anyone)
  /* the account intents, the change history's and the bell's "seen" (own row only), the Leave War's and the Approvals'
     "seen" (own row only — M5a); `anyone` only DECLARES them — their authority is perms.ts COMMAND_OPS through the
     resolver store.ts wireStore installs */
  for (const t of moduleTypes) definePermission(t, anyone)
  for (const t of FLY_TYPES) definePermission(t, anyone)   // the same: perms.ts COMMAND_OPS decides
  for (const t of UNIT_TYPES) definePermission(t, anyone)  // the same; and the commit gate reads each row's unit
  registerGuardedStore(peopleStore)
  registerGuardedStore(settingsStore)
  // route every durable settings write (store.set) through a named command.
  // Inside a running command (a rollback, or a save nested in another command)
  // or for an unknown key, write raw so nothing nests or is refused-and-lost.
  /* every check reads the setting's plain name (`rules`, never `u149@rules` — engine/hooks.ts storedKey): a unit's setting
     is written by its own named command, `settings.rules`, whichever unit it is (the gate then asks whether the actor is
     an admin OF that unit — perms.ts unitAdminViolation, from the record's name) */
  setSettingsWriteHook((key, v, raw) => {
    const k = localOf(String(key))
    /* IS THIS WRITE ONE OF A RUNNING COMMAND'S OWN CHANGES — inside its own body, or the engine putting a refused
       command's rows back (command/commit.ts isWritingOwnChanges)? Every refusal below, and the raw-or-command choice
       at the foot, asks THIS, never "is a command running" (U2 fix round 11, R10-1): a command is "running" through
       its begin hooks, its deferred effects and the stream's listeners too, none of which is in the changes the gate
       judges — and a guarded row written from there was kept unjudged (Ranger, 142's member, made himself a master
       admin from a deferred effect of a harmless save; Kestrel made Osprey 149's admin from a listener, nobody told).
       The engine's restore counts only while it puts THIS store back: another store's `restore`, run by the same
       rollback, is refused like any other code. */
    const own = isWritingOwnChanges(settingsStore)
    if (k.startsWith('missionrole:')) throw new Error('Mission-role rows require the typed annotation command')
    /* a history line kept, rewritten or deleted inside a person's command is judged by its squadron (the second fix read,
       security H5 — state/perms.ts 7d, installed by state/store.ts; a line is a raw write, never seen by the gate) */
    if (k.startsWith('elog:') && isCommitting() && ELOG_WRITE_GUARD) {
      const p = ELOG_WRITE_GUARD(String(key), v)
      if (p) throw new Error(`Refused: ${p}`)
    }
    if (!own && k === 'sanscalendar') throw new Error('SANS calendar settings require the typed settings command')
    if (!own && FLY_ROW_PREFIXES.some(p => k.startsWith(p))) throw new Error('The flying plan is written only by its typed commands')
    if (!own && UNIT_ROW_PREFIXES.some(p => k.startsWith(p))) throw new Error('Units, places, homes and rights are written only by their typed commands')
    if (!own && k === 'memberfile') throw new Error('The switch for members filing for other people is written only by its typed command')
    /* a person's read record (state/noticeseen.ts) is written only by his own `notices.seen` command (docs/data-model.md
       §11 NoticeSeen): a bare write outside every command was SAVED as it stood, unjudged — an admin wrote his man's record
       saying he had read a line he never read, and a take-back then left a struck line where D1710 says an unread line
       simply goes (chat 147's security re-read, SEC2-2 (a)) */
    if (!own && k.startsWith('noticeseen:')) throw new Error('A read record is written only by its own command')
    /* …AND A SIGN-IN, A REQUEST TO JOIN AND AN ADMIN'S SEEN REQUESTS (U2 fix round 10, R9-1 — the security reader's S9-2,
       the fresh Opus reader's 2; docs/data-model.md §11 User, AccessRequest, AccessRequestSeen). None is a SETTINGS_KEYS
       key, so a bare write outside every command fell through to the raw write below and was SAVED as it stood: no
       command, no gate, no bell line. And since round 9 the gate takes the stored sign-in row as the one thing a page
       cannot change (perms.ts actorRowBefore, savedAccountRow, cmdAuthorize's master check): Kestrel (149's admin) wrote
       Osprey's row as an admin's and nobody was told (D2251); Hunter (142's admin, Plan of 149) wrote his own as a
       master admin's, then made a squadron and gave Plan of 149 (D2191, D2626); Ranger (142's member) wrote his own as
       both. Every writer of the three runs inside a command (state/accounts.ts writeAccounts, writeReqs,
       markRequestsSeen, dropAccountOfPid — each inside an account intent, a posting's, an archive's or a delete's
       command; the Undo's restore, inside its own), where the gate judges the recorded change. A writer ever found
       outside one goes through a command (commitProjection for the app's own), never an exempted prefix. The prefixes
       are state/accounts.ts ACCOUNT_PFX, REQ_PFX, REQSEEN_PFX, spelled here as this file imports no module of the
       accounts' (the import-cycle note above). */
    if (!own && SIGNIN_ROW_PREFIXES.some(p => k.startsWith(p))) throw new Error('A sign-in is written only by its own command')
    /* …AND EVERY OTHER ROW KEPT ONE PER THING (U2 fix round 11, R10-2 — the security reader's S10-2): a bell's Show
       switch, and the "seen" rows of the change history, the Approvals and the Leave War. None is a SETTINGS_KEYS key,
       so a bare write fell through to the raw write below: Hunter (142's admin, Plan of 149) switched 149 off on
       Kestrel's (149's admin) bell, and the "Given Plan of 149" line owed to Kestrel never showed — with one squadron
       he has no Show row to switch it back. Each has its own command, and its one writer runs inside it
       (state/bellsqn.ts `bell.squadrons`, state/changes.ts `changes.seen`, state/apprseen.ts `lw.apprseen`,
       state/lwseen.ts `lw.seen`), where the gate judges whose row it is. The whole list, so a prefix added to it is
       guarded from its first day. */
    if (!own && SETTINGS_ROW_PREFIXES.some(p => k.startsWith(p))) throw new Error('This record is written only by its own command')
    /* a write that is one of a running command's own changes, or of a key that is no settings record, goes straight
       through; a known setting written from ANYWHERE ELSE becomes a command of its own, judged by the gate (R10-3 —
       Fable's 3: this line asked "is a command running", so a member's deferred effect overwrote 142's Logic settings
       raw). From a deferred effect or a listener that command queues behind the one running and runs in turn; from a
       begin hook — or any other stretch in which no command may be raised — it is refused, and nothing is written. */
    if (own || !(SETTINGS_KEYS as readonly string[]).includes(k)) { raw(key, v); return }
    /* THE LOGIC RECORD NAMES WHO LAST MOVED THE BRIEF SETTING AND EACH OIL SETTING ([DRAFT-COUNT-HANDOVER] step 6a part 1 —
       D4293 T7, D4191). Worked out HERE, inside the one command every save of it runs in, from the record stored under this
       very key (its own squadron's), so each writer keeps it without carrying it: the Logic page's save and "Reset to
       standard" (engine/rules.ts) and another squadron's cut-off (state/cutoff.ts) all rebuild the record from its values.
       An Undo, a Redo and a rollback write inside a command (above), so they put back the record just as it stood, the
       earlier name and time with it. */
    if (k === 'rules') { commitSettings(settingsType(k), () => raw(key, rulesStamped(store.get(key, null), v, whoNow()))); return }
    commitSettings(settingsType(k), () => raw(key, v))
  })
  // a save that writes several keys (store.group) is ONE command, named for its first key; inside a running command's
  // own body the body just runs (every store.set in it then writes raw) — "its own body", as the write hook above asks:
  // from a deferred effect or a listener the group is its own queued command, never several, one a key (round 11)
  setSettingsGroupHook((name, fn) => {
    if (isWritingOwnChanges(settingsStore)) { fn(); return }
    commitSettings(settingsType(name), fn)
  })
  // the derived registry entries (§3.1)
  registerRecord({ key: 'people:<personId>', cls: 'record', collection: 'people', module: 'people' })
  for (const k of SETTINGS_KEYS) {
    registerRecord({ key: `settings:${k}`, cls: 'record', collection: 'settings', module: 'settings' })
  }
  /* the rows kept one per thing ([DB-READINESS] group A, phase 4) — one registry entry per kind */
  for (const p of SETTINGS_ROW_PREFIXES) {
    registerRecord({ key: `settings:${p}<id>`, cls: 'record', collection: 'settings', module: 'settings' })
  }
}

/* PUT THE ROSTER IN MEMORY BACK TO WHAT IS SAVED ([SYSTEM-PASS-SAVES-ROSTER], D1510's security read, 29 Oct 26 — built
   31 Oct 26). Every roster write in the app is made inside its own command, which saves it as it ends (advancePeople moves
   the baseline on), so outside a command the live roster IS the saved one — except for a change made in memory outside
   every command, which only a browser's console can make. A command that runs as the app itself (the posting pass) would
   save such a change unchecked, because the baseline it diffs against is the saved roster and its finish takes the whole
   live roster. So the pass calls this first: each person whose live record differs from his saved one gets his saved
   record back, IN PLACE (the same object, so nothing holding him reads a stale copy); a person in memory and not saved
   goes; a saved person missing from memory comes back, in his place in the order. Never called inside another command's
   reducer — there the live roster holds that command's own unsaved change (sync.ts runPoOutcomes decides). Returns the
   ids it put back. */
export function revertUnsavedPeople(): string[] {
  if (PEOPLE_BASELINE == null) return []
  const base = JSON.parse(PEOPLE_BASELINE)
  const out: string[] = []
  let added = false
  for (const id of Object.keys(PEOPLE)) {
    /* the placeholder pucks are code, never saved rows — ALL and ALL AVAIL by their ids alone: a body added in memory and
       marked `special` is no placeholder and goes (the security read of 7d0c12b24, 3 — it stalled every pass until a reload) */
    if ((id === 'all' || id === 'allavail') && !(id in base)) continue
    if (!(id in base)) { delete (PEOPLE as any)[id]; out.push(id); continue }
    if (JSON.stringify((PEOPLE as any)[id]) === JSON.stringify(base[id])) continue
    const p: any = (PEOPLE as any)[id]
    if (p && typeof p === 'object' && base[id] && typeof base[id] === 'object') {
      for (const k of Object.keys(p)) delete p[k]
      Object.assign(p, base[id])
    } else (PEOPLE as any)[id] = base[id]
    out.push(id)
  }
  for (const id of Object.keys(base)) if (!(id in PEOPLE)) { (PEOPLE as any)[id] = base[id]; out.push(id); added = true }
  if (added) reorderPeople()
  if (out.length) indexCallsigns()
  return out
}

/* re-sync the people baseline to the CURRENT PEOPLE. MUST run after any path that
   replaces the roster out-of-band — above all persist.ts hydrate() at boot, which
   rewrites PEOPLE in place with the STORED roster AFTER this module's registration
   captured the seed at import time (Fable-5). Without this the first post-boot
   people command's before-image is the seed, so it emits a bogus diff for every
   edited person, and a rollback would rebuild PEOPLE from the seed and the next
   persistAll would write that seed to storage — losing every roster edit.
   initStore() calls this after hydrate; a unit test that restores the roster calls
   it too. persistPeople keeps the baseline live thereafter. Every person takes his
   place in the roster's order first ([DB-READINESS] group A, phase 2), so the
   baseline is the roster as the app holds it. */
export function resyncPeopleBaseline(): void { mintPeopleOrd(); PEOPLE_BASELINE = JSON.stringify(PEOPLE) }
