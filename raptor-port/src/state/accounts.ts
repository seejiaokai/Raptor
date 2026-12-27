/* ACCOUNTS — who can sign in, and as whom ([ACCOUNTS], 26 Sep 26).

   Owner, D166 (25 Sep 26): "leave war should not be tagged to view as, it should be
   tagged to callsigns which is tagged to defence mails … There isint a need for preview
   as a member" · "Currently the user login and password is simulating that the user is
   logging in with their defence mail". D165: the admin creates each person and ties them
   to their defence mail. D204 (26 Sep 26): a new user joins either way — the admin adds
   him first, or he signs in, finds he is on no list and asks; the admin approves, sets
   member or admin and links him to a puck (a typed callsign never claims one); while
   waiting he sees a waiting screen, and only it — D2239 (20 Nov 26) removed the admin
   switch that let people waiting see the programme read-only as a guest.

   THE RECORDS (the Shell's `User`, `AccessRequest` and `AccessRequestSeen`, and one `Setting` —
   data-model §3, §11), durable settings rows written ONLY here, through intent commands
   (commitSettingsIntent — one command per intent, every row it needs inside it). ONE ROW PER THING
   since [DB-READINESS] group A, phase 4.4 (plan §2.5's matrix): `account:<id>`, `accessreq:<id>`,
   `reqseen:<accountId>` — two admins adding accounts, or marking requests seen, at once each write
   their own rows, never a shared list. A write changes EXACTLY the rows its own list edit changed
   (the list before this command against the list after — never against storage, so a client that
   has not yet read someone else's new account can never remove it):
   - `account:<id>` { id, name, role, pid, on, offBy?, seenFrom?, createdAt? }. `name` is the sign-in name,
                  which stands for the defence mail address; `pid` the person it belongs
                  to (one person, one account); `on` false = suspended (D285; `offBy: 'po'`
                  when a posting out suspended it). Removed only with its person, by a delete
                  ([POST-OUT-OUTCOMES], D287 — state/person-delete.ts). `createdAt` (ms) — two
                  accounts stored for ONE person (two admins at once, before the database's unique
                  `personId` refuses the second — group B): the older is kept, the other dropped
                  on load with a logged line (a seeded account, with none, is the oldest).
                  NO ROWS AT ALL = the seeded list, in memory (as a missing record was): the first
                  write then stores every account of the list it leaves, so none is lost.
   - `accessreq:<id>` { id, name, cs, ini, seat, cat, at, unit }: the
                  signed-in principal who asked (from the session, never a typed field);
                  what he typed — the displayed callsign/name, initials, pilot / WSO /
                  personnel, CAT (text only: approving with New person makes the person
                  from it, with the admin's corrections — [ACCOUNTS-NEW-PERSON], D214);
                  when; the squadron he asks to join (`unit` — batch 1's second half §5, D2111:
                  only its admins see and answer it; one stored before has none and reads as
                  the boot squadron's, D56).
   - `reqseen:<accountId>` { userId, seenRequestIds } — which requests that admin has had on
                  screen (the bell — D216, D227); his own row, removed with his account. In
                  memory each request still carries `seenBy` (every admin who has seen it), read
                  from these rows at load — never stored on the request (design corrected, R3-04).
   (`guestview`, the guest switch's boolean, went with the guest view — D2239: a value an older build stored is left
   where it lies and read by nothing, D56.)

   PASSWORDS — NONE STORED (data-model §3: "no password is ever stored in this model";
   Astra R1-7). At the database step Microsoft checks the password and the authenticator
   and tells the app who signed in. Today the sign-in's password box stands for that
   check: an account the admin adds takes any non-empty password, and so does a name on
   no list (which then lands on "Request access"). The two sign-ins every test and the
   owner already use keep their old passwords (24 Aug 26 — `ad`/`a`, `us`/`us`, a wrong
   one still refused) in SEED_PASS below — code only, never in a stored record. The
   consequence, on his look card: until Microsoft's sign-in, anyone who knows an added
   account's sign-in name can sign in as it (as anyone could pick anyone in "View as"
   before). NONE of this is security; the app sits behind his hosting sign-in.

   THE GUARDS (each refusal says why on screen): at least one account ON and admin, whose
   person exists, always remains; an admin never changes his own account; one person one
   account; one sign-in name one account; adding an account for a name that has asked
   answers the request. A person ARCHIVED under an account keeps it (posting out archives
   automatically — leavewar/sync.ts runPoArchive — so refusing sign-in would lock out
   whoever it catches); the Admin list marks it. [ONE-DOOR] (D310, D322, 27 Sep 26): an
   archived man keeps his account but it is SUSPENDED — Archive suspends it, an overseas
   posting suspends it, Enable is refused while he is archived, and Restore enables it
   whatever suspended it; his row sits in Admin → Users' Archived group. */
import { elogNow, type LinePos } from '../engine/editlog'
import { store } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { rosterOf } from '../engine/roster'
import { BOOT_UNIT } from '../engine/unitview'
import { SESSION } from './auth'
import { isAdmin, mayManageAccounts, mayManageRoster, mayRequestAccess, me, roleOf, pageUnit } from './perms'
import { commitSettingsIntent, commitPeopleSettingsIntent, commitPeopleIntent } from './people-settings-commit'
import {
  MAX_CS, MAX_INITIALS, SEATS, catsFor, seatLabel, tidyPerson, newPersonProblem, putNewPerson, addRosterPerson, saidOf,
  postInProblem, newHomeProblem, notAdminAddWords, type NewPerson,
} from './roster-add'
import { HOOKS } from '../engine/hooks'
import { putNewHome, dropGrantsOfAccount, dropGrantRows, levelOfAccount, levelBefore, homeBefore, todayIso, homeOn, units, unitById, unitRows, grantOfOn, grantRowHolds, lockBreach, rowsDraft, putGrantLine, mayGivePlanOn, madeAdminsNow } from './units'
import { moveFrom, type UnitRows, type Grant, type GrantLevel } from './units-model'
import type { LockBreach } from './lastadmin'
import { noticeDay } from './notices'
import { accessWas, tellAccess, tellMovesFirst } from './acctlines'
import { isUnitId, type UnitLevel, type LevelAccount } from './units-model'
import { validIso } from './flyplan-model'

export type AccountRole = 'admin' | 'main'
/* `offBy: 'po'` — the account was SUSPENDED BY A POSTING OUT ([POST-OUT-OUTCOMES], D280 — the overseas outcome suspends
   it on the date), so "he's back" (Restore, Undo post out) enables exactly that suspension and never one an admin made
   by hand; any Enable or Suspend by hand drops it (the plan's Round 1, Astra A5 — a hand change is never undone) */
/* `seenFrom` ([DRAFT-PENDING], Fable F6, 28 Sep 26): where the change history stood when the account was made — a
   POSITION in its order, (at, lineId), since [DB-READINESS] group A, phase 4.3 (Fable F2-02) — someone given access
   later starts with nothing new; the lines before it are the squadron's past, not news to him (state/changes.ts).
   Absent on the seeded accounts (the demo history starts empty). `createdAt` — see the header. */
/* `masterFrom` (fix read 7, fault P — Astra's A2, Fable's 2): the day the master mark was set, written by setMaster only.
   A bell line his move retired asks whether he was still told on that day (state/notices.ts adminThen); a mark given after
   it must not bring the line back — given on the move's own day neither: a move day counts only a mark held before that
   day began (fix read 8, fault D). Absent on a mark set before it was kept (the demo's seeded master — D56): counts from
   always. It rides with `master` and goes with it. */
/* `pidFrom` (fix read 10, fault D — the fresh Opus read's O10-4, Fable's F10-4, Astra): the day the account was linked to
   the person it names now, written by updateAccount whenever it re-links one. A right held through the account — a grant
   (units-model.ts Grant.from) or the master mark — is his only from then (state/notices.ts adminThen), so a right moved to
   a moved man by re-linking the account that holds it never brings back a line his move retired. Absent on a row linked
   before it was kept (D56): counts from always. */
/* `adminOf`, `adminFrom` (the sign-in kinds review's K3 — his D2160, the transfer: "he joins as a member"): the squadron
   an admin role was given in and the day it was given — units-model.ts adminRoleHolds reads them: the role counts at
   home only there, only while his squadron has not changed since. Written only where the plain reading (no record: the
   squadron of his first home row, from always) would not make him an admin of the squadron he is in — a man made an admin
   after a move (adminRecFor below). Only on an admin's row; they go when the role does. */
/* `adminAt`, `masterAt`, `kept` (batch 1's second half, plan §16 D1′ and D1′a — his D2310, D2218, D2198): the MOMENTS
   (ms) the home admin role and the master mark began — the bell shows a squadron's admin line only where the right its
   reader holds there began no later than the line (notices.ts rightStart), so a right taken and given back later brings
   none of the old lines back. Written by the one row writer (writeAccounts → stampMoments): `adminAt` whenever the home
   role becomes admin (made an admin, an admin's record written anew, a re-link), `masterAt` whenever the mark is set (or
   the account re-linked); kept while unchanged; they go with the role and the mark. `kept` — made a master admin, the
   squadrons he held Plan of then, each with that Plan's own moment (0: one from before moments were kept): for those his
   right counts from the Plan's start, and his bell's default for them reads "on" (state/bellsqn.ts bellDefault); written
   by the door that sets the mark (saveAccess, setMaster), it goes with the mark. An Undo restores the row whole. Absent on
   a row from before they were kept (D56): from always. The gate holds every one (perms.ts accountShapeAndMasterViolation). */
/* (`liveAt`, "the moment this sign-in last came back into force" — U2 fix rounds 2 and 3 — is GONE: his D2908, 28 Nov 26.
   It existed to rebuild who read a squadron's lines on a move day already past; a move's line now goes once, to the
   admins of the moment it is sent (acctlines.ts moveTellingsOwed), so no past day is rebuilt and nothing reads it. A
   stored row or an Undo step's image that still carries one loads without it — readAccounts drops it, no check refuses
   it — and the next save of that row writes it out. `adminAt` is unchanged: the bell's retirement reads it, D2310.) */
export interface Account { id: string; name: string; role: AccountRole; pid: string; on: boolean; offBy?: 'po'; seenFrom?: LinePos; createdAt?: number; master?: true; masterFrom?: string; pidFrom?: string; adminOf?: string; adminFrom?: string; adminAt?: number; masterAt?: number; kept?: Record<string, number> }
/* the master mark as a row keeps it — the mark, and its day where it has one; and the day of the link, where it has one;
   and where the admin role was given, where that is recorded; and the moments (§16 D1′) */
const masterOf = (x: { master?: true; masterFrom?: string; pidFrom?: string; role?: string; adminOf?: string; adminFrom?: string; adminAt?: number; masterAt?: number; kept?: Record<string, number> }) => ({
  ...(x.master ? { master: true as const, ...(x.masterFrom ? { masterFrom: x.masterFrom } : {}), ...(Number.isFinite(x.masterAt) ? { masterAt: x.masterAt } : {}), ...(x.kept ? { kept: { ...x.kept } } : {}) } : {}), ...(x.pidFrom ? { pidFrom: x.pidFrom } : {}),
  ...(x.role === 'admin' && x.adminOf ? { adminOf: x.adminOf, ...(x.adminFrom ? { adminFrom: x.adminFrom } : {}) } : {}),
  ...(x.role === 'admin' && Number.isFinite(x.adminAt) ? { adminAt: x.adminAt } : {}),
})
/* a stored `kept` as the loader takes it: squadron id → a moment; anything else is none */
const keptOf = (v: any): Record<string, number> | undefined => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined
  const out: Record<string, number> = {}
  for (const [k, x] of Object.entries(v)) if (isUnitId(k) && Number.isFinite(x)) out[k] = +(x as number)
  return out
}
/* THE MOMENTS, STAMPED BY THE ONE ROW WRITER (§16 D1′): `prev` the row as it stood, `a` as the door leaves it */
export function stampMoments(prev: Account | undefined, a: Account, now: number = Date.now()): Account {
  const out: Account = { ...a }
  const relinked = !prev || String(prev.pid) !== String(a.pid)
  if (out.role !== 'admin') delete out.adminAt
  else if (relinked || prev!.role !== 'admin' || prev!.adminOf !== out.adminOf || prev!.adminFrom !== out.adminFrom) out.adminAt = now
  else if (prev!.adminAt === undefined) delete out.adminAt
  else out.adminAt = prev!.adminAt
  if (out.master !== true) { delete out.masterAt; delete out.kept }
  /* (`kept` as the door wrote it — but never carried to another man by a re-link: those Plans were the old man's) */
  else if (relinked || prev!.master !== true) { out.masterAt = now; if (relinked && prev) delete out.kept }
  else {
    if (prev!.masterAt === undefined) delete out.masterAt; else out.masterAt = prev!.masterAt
    if (prev!.kept === undefined) delete out.kept; else out.kept = { ...prev!.kept }
  }
  return out
}
/* made a master admin: the squadrons he holds Plan of today, each with that Plan's moment (§16 D1′a) */
function keptPlans(a: Account): Record<string, number> | undefined {
  const today = todayIso(), acct = levelAcct(a)
  const out: Record<string, number> = {}
  for (const g of unitRows().grants) {
    if (g.account !== a.id || g.level !== 'admin' || grantOfOn(acct, g.unit, today)?.id !== g.id) continue
    out[g.unit] = Number.isFinite(g.fromAt) ? g.fromAt! : 0
  }
  return Object.keys(out).length ? out : undefined
}
/* THE MASTER MARK SET OR CLEARED, AND THE RIGHTS THAT GO WITH A CHANGE OF MARK OR ROLE — ONE body for the mark's own door
   (setMaster) and Admin → Users' one Save (saveAccess) (the second half's final reads, R3: setMaster had its own copy,
   which dropped nothing, so a Plan holder made a master admin by it kept his Plan, hidden behind "Full access" and back
   when the mark came off — R-O10). `markWith` writes the mark on `next` — its day, and, made one, the Plans he holds
   with each one's moment (§16 D1′a); `rightsDropped` names the rows the same command drops: made a master admin, every
   right holding today; made a member, his Plan holding today (PA2 — D2250). */
function markWith(next: Account, a: Account, on: boolean, today: string): void {
  if (on) { next.master = true; next.masterFrom = today; const k = keptPlans(a); if (k) next.kept = k; else delete next.kept }
  else { delete next.master; delete next.masterFrom; delete next.kept }
}
function rightsDropped(a: Account, masterAfter: boolean, roleAfter: AccountRole): Grant[] {
  const today = todayIso(), acct = levelAcct(a)
  const holds = (g: Grant) => g.account === a.id && grantOfOn(acct, g.unit, today)?.id === g.id
  return unitRows().grants.filter(g => holds(g) && (masterAfter && !a.master ? true : a.role === 'admin' && roleAfter !== 'admin' ? g.level === 'admin' : false))
}
/* `seat` 'FCP' | 'RCP' | 'GND' (never '' on a request made now — the card refuses it; an
   old stored one reads '' and the admin picks at approval); `cat` '' for personnel */
export interface AccessRequest { id: string; name: string; cs: string; ini: string; seat: string; cat: string; at: number; seenBy: string[]; unit: string }

/* the intent commands (perms.ts COMMAND_OPS decides who may run each) */
/* (`guestview.set`, the guest switch's command, went with the guest view — D2239) */
export const ACCOUNT_TYPES = ['access.request', 'access.decline', 'access.approve', 'account.add', 'account.update',
  /* [ACCOUNTS-NEW-PERSON]: a person alone, a person and his account, approving with a new
     person, and the admins' bell's "seen" */
  'person.add', 'account.addNew', 'access.approveNew', 'access.seen',
  /* [POST-OUT-OUTCOMES]: a delete — his account and his person (D287, D290; state/person-delete.ts); he's back —
     Restore (leavewar/sync.ts restoreBody); a posting write, or its Undo, that takes back what the posting made (sync.ts
     takeBack, and restoreBody's undo mode — the posting command since [DRAFT-PENDING]); the posting pass on its date
     (sync.ts runPoOutcomes — a reconciler) */
  'person.delete', 'person.restore', 'lw.postout', 'lw.postoutRun',
  /* [ONE-DOOR]: Archive on Admin → Users (leavewar/sync.ts archivePerson); the man's own "welcome back" seen (D305) */
  'person.archive', 'person.backSeen',
  /* multi-squadron batch 1, step 1: the master mark set or cleared (setMaster below) — a master's alone */
  'account.master',
  /* batch 1's second half, plan §4 item 5: Admin → Users' one Save — the role, the master mark and every squadron's line
     of one account in one command (saveAccess below) */
  'account.access',
  /* batch 1's second half, plan §7 item 6 (§15 D11, §16 D11′): the app's own line on a man's bell on the day his move
     takes effect (state/acctlines.ts writeMoveLines) — the system actor; perms.ts acctLineViolation has its own section */
  'account.told',
  /* …and §7 item 7 (§15 D10, §16 D10′): the app's own line that a posting could not run (leavewar/sync.ts
     tellPostingFailed) — the system actor; perms.ts postingFailedViolation has its own section */
  'posting.failed'] as const

/* ---- the seeds (demo data, D56 — wiped with everything else before the database) ----
   `us` stays Ranger (bane), as "View as" left every member test before; `ad` is Saber
   (stiff) because one person holds one account; `outlaw` and `hex` are members NOT
   posted out in the demo world. */
const SEED: readonly Account[] = Object.freeze([
  { id: 'acad', name: 'ad', role: 'admin', pid: 'stiff', on: true, master: true },   // the demo's master (step 1)
  { id: 'acus', name: 'us', role: 'main', pid: 'bane', on: true },
  { id: 'acoutlaw', name: 'outlaw', role: 'main', pid: 'casper', on: true },
  { id: 'achex', name: 'hex', role: 'main', pid: 'rocky', on: true },
  /* multi-squadron batch 1, step 4: the second demo squadron's admin (Kestrel) and member (Osprey), and a second 142
     admin (Hunter) — so a walk can sign in on each side and see both squadrons' admins told of one change */
  { id: 'acad9', name: 'ad9', role: 'admin', pid: 'kes9', on: true },
  { id: 'acus9', name: 'us9', role: 'main', pid: 'osp9', on: true },
  { id: 'acad2', name: 'ad2', role: 'admin', pid: 'prowler', on: true },
].map(a => Object.freeze(a as Account)))
/* code only — never written to a stored record (see the header) */
const SEED_PASS: Record<string, string> = { acad: 'a', acus: 'us', acad9: 'a9', acus9: 'us9', acad2: 'a2' }

/* THE SEEDS ARE THE DEMO'S ([DB-READINESS] group A, phase 5.3 — plan §3 phase 5.3). On a SHARED store (the boot
   policy's `seedDemo` false — src/bootpolicy.ts, set at every boot by state/seeds.ts) there are none: no account rows
   read as NO accounts (never the seeded list), a list with no admin who can sign in is left as it is (never the seed
   admin added — at the database step the environment's own administrator restores access), and the store's first admin
   is made at its first boot from the build's configuration (src/boot.ts bootstrapFirstAdmin). On by default. */
let SEEDS_ON = true
export function setAccountSeeds(on: boolean): void { SEEDS_ON = on; if (!ACCOUNTS_STORED) ACCOUNTS_LIST = seedAccounts() }
export let ACCOUNTS_LIST: Account[] = SEED.map(a => ({ ...a }))
/* a stored accounts record of null means the seeded list (accountsLoad) — the candidate a restore to it would leave;
   none at all on a shared store */
export const seedAccounts = (): Account[] => SEEDS_ON ? SEED.map(a => ({ ...a })) : []
export let ACCESS_REQS: AccessRequest[] = []

export const MAX_SIGNIN = 80
export { MAX_CS, MAX_INITIALS }
export const normName = (s: any): string => String(s ?? '').trim().toLowerCase()
const isAccountRole = (r: any): r is AccountRole => r === 'admin' || r === 'main'
/* a person an account can belong to — never a placeholder, never a man DELETED ([POST-OUT-OUTCOMES], D287, D290 —
   kept underneath, invisible; Fable F13: the lock-out guard and the delete's own "last admin" check read this one body) */
const personOk = (pid: string) => !!(PEOPLE as any)[pid] && !(PEOPLE as any)[pid].special && !(PEOPLE as any)[pid].deleted

/* ---- the rows ([DB-READINESS] group A, phase 4.4) ---- */
export const ACCOUNT_PFX = 'account:'
export const REQ_PFX = 'accessreq:'
export const REQSEEN_PFX = 'reqseen:'
const isPos = (v: any): v is LinePos => !!v && typeof v === 'object' && Number.isFinite(v.at) && typeof v.lineId === 'string'
/* every stored row under a prefix, by its id (the key after the prefix) — read, never written */
function rowsOf(pfx: string): Map<string, any> {
  const m = new Map<string, any>()
  /* a removed row is no row: a settings rollback writes "nothing" over every row its command added, and a saved copy that
     keeps that as an empty row (not every one deletes the key) made the re-read count the accounts as stored — an empty
     list, the seed admin alone put back — so a retry after a refused first write ran on that list (fix read 12, fault A
     (3) — Opus O12-2 :136) */
  for (const k of store.keys(pfx)) { const v = store.get(k, null); if (v != null) m.set(k.slice(pfx.length), v) }
  return m
}
/* whether the accounts are stored as rows yet — none means the seeded list, held in memory (see the header) */
let ACCOUNTS_STORED = false
/* an account as its row stores it */
const accountRow = (a: Account) => ({ id: a.id, name: a.name, role: a.role, pid: a.pid, on: a.on, ...(a.offBy ? { offBy: a.offBy } : {}), ...(a.seenFrom ? { seenFrom: a.seenFrom } : {}), ...(a.createdAt != null ? { createdAt: a.createdAt } : {}), ...masterOf(a) })
/* a request as its row stores it — who has seen it is not on it (reqseen rows) */
const reqRow = (r: AccessRequest) => ({ id: r.id, name: r.name, cs: r.cs, ini: r.ini, seat: r.seat, cat: r.cat, at: r.at, unit: r.unit })

/* the accounts a list of stored images would load as — the loader's own reading (dedupe, the older of two for one
   person, a deleted man's never), without the lock-out repair. `why` hears each image dropped. Pure. `person` — the
   roster a man's deleted mark is read from (the live one by default): the commit gate reads the list before a command
   over the people as they stood, and after it over the people it leaves — ONE reading for the loader and the gate (the
   second fix read, 18 Nov 26 — Astra 2, security H1: the gate compared raw rows the loader would not keep) */
export function readAccounts(images: any[], why?: (text: string) => void, person: (pid: string) => any = pid => (PEOPLE as any)[pid]): Account[] {
  const ok = images.filter(x => x && typeof x.id === 'string' && x.id && typeof x.pid === 'string' && x.pid && isAccountRole(x.role))
  /* the OLDER wins a clash (two admins adding at once — plan §3 phase 4.4): a seeded account (no createdAt) is oldest */
  ok.sort((a, b) => (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const seenId = new Set<string>(), seenName = new Set<string>(), seenPid = new Set<string>()
  const out: Account[] = []
  for (const x of ok) {
    /* an account whose person is DELETED is never loaded — the delete removes it in the same command
       ([POST-OUT-OUTCOMES], Fable F13: the invariant, stated where it is read) */
    if (person(x.pid) && person(x.pid).deleted) continue
    const name = normName(x.name)
    if (!name || name.length > MAX_SIGNIN || seenId.has(x.id)) continue
    if (seenName.has(name) || seenPid.has(x.pid)) { if (why) why(`accounts: ${x.id} (${name}) is dropped — an older account already has ${seenPid.has(x.pid) ? 'its person' : 'its sign-in name'}`); continue }
    seenId.add(x.id); seenName.add(name); seenPid.add(x.pid)
    out.push({
      id: x.id, name, role: x.role, pid: x.pid, on: x.on !== false,
      ...(x.on === false && x.offBy === 'po' ? { offBy: 'po' as const } : {}),
      ...(isPos(x.seenFrom) ? { seenFrom: { at: +x.seenFrom.at, lineId: x.seenFrom.lineId } } : {}),
      ...(Number.isFinite(x.createdAt) ? { createdAt: +x.createdAt } : {}),
      ...(x.master === true ? masterOf({ master: true, ...(validIso(x.masterFrom) ? { masterFrom: String(x.masterFrom) } : {}), ...(Number.isFinite(x.masterAt) ? { masterAt: +x.masterAt } : {}), ...(keptOf(x.kept) ? { kept: keptOf(x.kept) } : {}) }) : {}),
      ...(validIso(x.pidFrom) ? { pidFrom: String(x.pidFrom) } : {}),
      ...(x.role === 'admin' && isUnitId(x.adminOf) ? { adminOf: String(x.adminOf), ...(validIso(x.adminFrom) ? { adminFrom: String(x.adminFrom) } : {}) } : {}),
      ...(x.role === 'admin' && Number.isFinite(x.adminAt) ? { adminAt: +x.adminAt } : {}),
    })
  }
  return out
}

/* THE SIGN-INS AS THE APP READS THEM FROM A SET OF STORED ROWS — the loader's whole reading, in its one home (U6 fix
   round 5): no row at all is the seeded list; else the rows as readAccounts takes them, with the way back from a
   lock-out. `rows` is whatever set the caller holds: the stored rows now (accountsLoad below), or the rows as they stood
   at an earlier point of the record of changes (ui/useraccess-model.ts accessChangedSince — which had re-derived "no
   row means the seed" by hand, row by row, and twice got half of it: fix rounds 4 and 5). `person` as readAccounts'. */
export const accountRowsNow = (): Map<string, any> => rowsOf(ACCOUNT_PFX)
export function accountsReadFrom(rows: ReadonlyMap<string, any>, why?: (text: string) => void, person?: (pid: string) => any): Account[] {
  if (!rows.size) return seedAccounts()
  const out = readAccounts([...rows.values()], why, person)
  /* THE WAY BACK FROM A LOCK-OUT (Fable R2-6, Astra R3-4): a stored list with no admin
     who can sign in gets the seed admin ADDED, keeping every real account — and the
     seed admin WINS any collision (an entry holding its id, its sign-in name `ad` or
     its person), or the fallback could still end with no admin. At the database step
     there are no seeds: the environment's own administrator restores access. */
  if (!SEEDS_ON || out.some(a => isAdminAccount(a) && a.on && personOk(a.pid))) return out
  const s = SEED[0]
  const fixed = out.filter(a => a.id !== s.id && a.name !== s.name && a.pid !== s.pid)
  fixed.push({ ...s })
  return fixed
}

/* ---- load (a settings loader: runs at boot and inside every settings rollback, so it
   NEVER writes — no rows means the in-memory seeded list) ---- */
export function accountsLoad(): void {
  const stored = rowsOf(ACCOUNT_PFX)
  ACCOUNTS_STORED = stored.size > 0
  ACCOUNTS_LIST = accountsReadFrom(stored, text => console.warn(text))
  /* the requests — one row each, oldest first — and who has had each on screen (each admin's own reqseen row) */
  const seenByReq = new Map<string, string[]>()
  for (const [acct, v] of rowsOf(REQSEEN_PFX)) {
    const ids = v && Array.isArray(v.seenRequestIds) ? v.seenRequestIds : []
    for (const id of ids) if (typeof id === 'string') seenByReq.set(id, [...(seenByReq.get(id) || []), acct])
  }
  const rq = [...rowsOf(REQ_PFX).values()].filter(x => x && typeof x === 'object')
    .sort((a: any, b: any) => (Number(a.at) || 0) - (Number(b.at) || 0) || (String(a.id) < String(b.id) ? -1 : 1))
  const reqs: AccessRequest[] = []
  const seenReq = new Set<string>()
  for (const x of rq) {
    const name = normName(x && x.name)
    /* a request under a name that already has an account is answered, whatever wrote it —
       dropped here in memory (the load never writes) so it is never listed or counted */
    if (!x || typeof x.id !== 'string' || !name || seenReq.has(name) || accountByName(name)) continue
    seenReq.add(name)
    /* read defensively (the load never writes): an unknown seat or a CAT that seat cannot
       hold reads '' (the admin picks at approval); the slicing is only for records written
       by an older build — every writer REFUSES an over-long value instead (D226) */
    const seat = SEATS.some(v => v.v === x.seat) ? String(x.seat) : ''
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- a seat's CATs are a handful (six at most), asked once a request at load: a Set would cost more than the scan it saves
    const cat = seat && seat !== 'GND' && catsFor(seat).includes(x.cat) ? String(x.cat) : ''
    reqs.push({
      id: x.id, name, cs: String(x.cs ?? '').slice(0, MAX_CS), ini: String(x.ini ?? '').toUpperCase().slice(0, MAX_INITIALS),
      seat, cat, at: Number(x.at) || 0,
      seenBy: seenByReq.get(x.id) || [],
      /* the squadron he asked to join; none stored (a request of before §5) — the boot squadron's (D56) */
      unit: typeof x.unit === 'string' && x.unit ? x.unit : bootRequestUnit(),
    })
  }
  ACCESS_REQS = reqs
}

/* ---- reads ---- */
export const accountByName = (name: any): Account | undefined => ACCOUNTS_LIST.find(a => a.name === normName(name))
/** what his Role box says (Member, Admin, Master admin), of a sign-in or of a record of one; none, no sign-in. `today`: read as it stands, an admin who has moved squadron a
 *  member of the one he joined (K3). */
export const roleBoxWords = (a: any, today = false): string | null => (!a ? null : a.role !== 'admin' || (today && !a.master && !adminNow(a)) ? 'Member' : a.master ? 'Master admin' : 'Admin')
export const accountById = (id: any): Account | undefined => ACCOUNTS_LIST.find(a => a.id === id)
export const accountOfPid = (pid: any): Account | undefined => ACCOUNTS_LIST.find(a => a.pid === pid)
export const requestByName = (name: any): AccessRequest | undefined => ACCESS_REQS.find(r => r.name === normName(name))
/* ---- WHO A REQUEST IS FOR (batch 1's second half §5 — D2111, D2094; §15 D3, D12) ----
   A request is its squadron's: the admins of that squadron — its own, a Plan holder of it, a master admin (the one
   answer, levelOfAccount — "an admin of 149", D2336) — see it, are told of it and answer it, and nobody else.
   `requestsFor` — every request an account is an admin of the squadron of (the bell: every squadron of his; the
   bell's squadron switch, D2198, is step F's); `waitingHere` — those of the page's squadron (`pageUnit('own')`),
   which the Waiting list shows and the Admin tab's and the drawer's badges count, so every badge has a row behind it. */
export const adminOfRequest = (a: Account | undefined, r: AccessRequest, iso: string = todayIso()): boolean =>
  !!a && a.role === 'admin' && (a.master === true || levelOfAccount(levelAcct(a), r.unit, iso) === 'admin')
export const requestsFor = (a: Account | undefined, iso: string = todayIso()): AccessRequest[] =>
  ACCESS_REQS.filter(r => adminOfRequest(a, r, iso))
const signedInAdmin = (): Account | undefined => { const id = currentAdminAccountId(); return id ? accountById(id) : undefined }
/* THE BOOT SQUADRON a request with none named belongs to — a request of before §5 (D56), or one asked with none: the
   demo's first squadron where the store has it, else the store's first (a shared store whose first squadron is 149) */
export const bootRequestUnit = (): string => (unitById(BOOT_UNIT) ? BOOT_UNIT : units()[0]?.id ?? BOOT_UNIT)
export const waitingHere = (): AccessRequest[] => {
  const u = pageUnit('own')
  return requestsFor(signedInAdmin()).filter(r => r.unit === u)
}
export const waitingCount = (): number => waitingHere().length
/* THE ONE REFUSAL FOR ANSWERING A REQUEST OF A SQUADRON NOT HIS (§15 D12, his D2324 — F8's words): approving, declining,
   linking, and every other door that would answer it — an account added, or a sign-in renamed, under its name */
export function requestNotHis(r: AccessRequest | undefined): string | null {
  if (!r) return null
  const a = SESSION ? accountById(SESSION.user) : undefined
  /* no account behind the session (a probe's or a test's) — the gate judges */
  if (!a || adminOfRequest(a, r)) return null
  const num = unitById(r.unit)?.num ?? r.unit
  return `He asked to join ${num} — only an admin of ${num} can answer it.`
}
/* what he gave, in one line — "JKB · Pilot · CAT C" / "BC · Personnel" — Admin → Users reads this one body (a blank
   part drops out); the waiting screen shows the same parts as the pass's fields since D1656 (ui/AccessScreen.tsx) */
export function requestSummary(r: AccessRequest): string {
  const seat = r.seat === 'GND' ? 'Personnel' : seatLabel(r.seat)
  return [r.ini, seat, r.cat && `CAT ${r.cat}`].filter(Boolean).join(' · ')
}
/* the callsign an account belongs to, read LIVE (a rename moves nothing) */
export function accountCallsign(a: Account | undefined): string {
  const p = a && (PEOPLE as any)[a.pid]
  return p ? String(p.cs) : ''
}
/* the people an account can be linked to: on the roster, not archived, not the ALL /
   ALL AVAIL placeholders, and without an account (`keep` is the one already linked — kept
   even when he has since been ARCHIVED: posting out keeps his account, and the editor's
   picker must show who it belongs to, not a blank "Pick…" over a hidden value — Astra's
   fix check #2; pidProblem already lets an account keep its archived person).
   BY SQUADRON (batch 1's second half §4 item 1 — O3): the page's squadron's men only (`pageUnit('own')` — his own, or
   the one picked for a master admin or a Plan holder of it), read through rosterOf, the one walk; `keep` stays whatever
   his squadron, for the same reason as above. */
export function linkablePeople(keep?: string, unit: string = pageUnit('own')): string[] {
  const ids = rosterOf(unit, todayIso())
  if (keep && (PEOPLE as any)[keep] && !ids.includes(keep)) ids.push(keep)
  return ids.filter(id => {
    const p = (PEOPLE as any)[id]
    return p && !p.special && (id === keep || (!p.archived && !accountOfPid(id)))
  }).sort((a, b) => String((PEOPLE as any)[a].cs).localeCompare(String((PEOPLE as any)[b].cs)))
}
/* AN ADMIN, AS HIS ACCOUNT STANDS ON A DAY (K3 — D2160): the admin role, counting in the squadron he is at home in that
   day (units-model.ts adminRoleHolds — an admin who moved squadron is a member there until made an admin again); a master
   admin always; a man with no squadron at all (a shared store before its rows) by his role alone. The sign-in's role
   (sessionFor), Admin → Users' "Admin" badge and every list of admins read this one body. (`rows` — the squadron rows to
   read instead of the store's: an Undo or Redo step's outcome, judged before it is taken — G1-4, UsersPanel's afterStep) */
export const adminNow = (a: Account | undefined, iso: string = todayIso(), rows?: UnitRows): boolean => {
  if (!a || a.role !== 'admin') return false
  if (a.master) return true
  const h = rows ? homeBefore(a.pid, iso, rows) : homeOn(a.pid, iso)
  return !h || (rows ? levelBefore(levelAcct(a), h, iso, rows) : levelOfAccount(levelAcct(a), h, iso)) === 'admin'
}
export const isAdminAccount = (a: Account | undefined) => adminNow(a)
/* A SQUADRON'S ADMINS ON A DAY — ONE AUDIENCE (the reshape plan §6.2 step 6 — Opus M6 of round 2; Astra 3, Fable 5,
   Opus 8 of round 3; D2194, D2202, D2198): the people a squadron's admin lines go to (a posting's, its take-back's, the
   "off the manpower" line), asked by the war's two posting passes and by the commit gate alike, with the same day — the
   run's day, today, read after the outcomes. Who: an account that can sign in as an admin (admin role, switched on, its
   man on the roster — not archived, deleted or a placeholder) that is (a) at home in that squadron that day, or (b) not
   a master admin and holding Plan of it that day by a right (D2202: "while an admin holds Plan of another squadron, his
   bell carries that squadron's admin lines, on by default"). Here a master admin counts through his home only — the bell's lines go to adminLineAudience below, which holds every master admin (§7 item 2; D2198: his
   other squadrons' lines are off by default); a View holder never. Person ids, as a bell line is addressed. */
/* (`rows` — the unit rows to read: the commit gate hands in the rows as they stood before the command, so a command can
   never widen the audience it writes to; the passes read the live rows) */
export function adminsOf(unit: string, iso: string = todayIso(), rows?: UnitRows): string[] {
  const out: string[] = []
  for (const a of ACCOUNTS_LIST) {
    if (a.role !== 'admin' || !a.on || !a.pid || !personOk(a.pid) || (PEOPLE as any)[a.pid].archived) continue
    const acct = levelAcct(a)
    /* (at home there AS ITS ADMIN that day — K3: an admin moved in is a member there, and is told nothing as an admin) */
    const home = (rows ? homeBefore(a.pid, iso, rows) : homeOn(a.pid, iso)) === unit
      && (rows ? levelBefore(acct, unit, iso, rows) : levelOfAccount(acct, unit, iso)) === 'admin'
    const plan = !home && !a.master && (rows ? levelBefore(acct, unit, iso, rows) : levelOfAccount(acct, unit, iso)) === 'admin'
    if (home || plan) out.push(String(a.pid))
  }
  return out
}
/* WHO IS TOLD A SQUADRON'S ADMIN LINES — ONE AUDIENCE, USED EVERYWHERE IT IS READ (batch 1's second half, plan §7 item 2
   — R-O2; D2198, D2202): adminsOf above, and every master admin who can sign in. A master admin is an admin of every
   squadron, so the lines of each reach his bell; whether he sees those of a squadron not his home is his bell's switch
   (notices.ts noticeLive — D2198: off by default), never who is written to. The five places that must agree read this
   one body: the posting runner's audience (leavewar/sync.ts postingAdmins), the holiday's (holidayTodo), the posting
   pass's gate (perms.ts adminOfPosting), the line rule's own-squadron door (perms.ts ownsLine, PC1) and a request's
   admins (adminOfRequest) — widening one alone would refuse the command that writes the line, or write nothing.
   An account that can sign in (admin role, switched on, its man on the roster) whose level in that squadron that day is
   admin — at home there as its admin, a plain admin holding Plan of it, or the master mark (units-model.ts levelFrom). */
/* (`accounts`, `person` — THE WORLD TO READ, U2 fix round 9, rule 1 (Fable's 2): the commit gate and the door that
   writes a squadron's Plan line hand in the accounts and the people AS SAVED before the command (perms.ts buildWorlds,
   acctlines.ts tellAccess), never the list and the roster in memory, which a page can change outside every command —
   the readers marked archived on the live roster, or their sign-ins switched off in memory inside a hand-made command,
   and the gate agreed with the writer that nobody was owed. Not handed in — the posting passes, the screens — it is
   the live list and roster, as before.) */
export function adminLineAudience(unit: string, iso: string = todayIso(), rows?: UnitRows,
  accounts: readonly Account[] = ACCOUNTS_LIST, person: (pid: string) => any = pid => (PEOPLE as any)[pid]): string[] {
  const out: string[] = []
  for (const a of accounts) {
    const p = a.pid ? person(a.pid) : null
    if (a.role !== 'admin' || !a.on || !a.pid || !p || p.special || p.deleted || p.archived) continue
    if ((rows ? levelBefore(levelAcct(a), unit, iso, rows) : levelOfAccount(levelAcct(a), unit, iso)) === 'admin') out.push(String(a.pid))
  }
  return out
}
/* (A MOVE'S LINE reads this same audience, over the day it is SENT — his D2908, 28 Nov 26: "Plan of 149 ended: he moved
   to 150" goes once, to the squadron's admins as they are at that moment, acctlines.ts moveTellingsOwed. The audience
   "as the records held it on the move day" — adminLineAudienceOn, U2 fix rounds 1 to 3 — is gone with the moments it
   read: no past day is rebuilt.) */
/* THE MASTER MARK (multi-squadron batch 1, step 1 — D2191): a master is an admin of every unit and the only one who
   makes a unit or another master. The mark lives on the account row (the database's User.master) and changes only by
   its own command, setMaster below — the commit gate (perms.ts unitRowViolation) refuses a change of it in any other. */
export const isMasterAccount = (id: any): boolean => !!accountById(id)?.master
/* the signed-in person's own account (none signed in, or a session with no account behind it — none) */
export const signedInAccount = (): Account | undefined => (SESSION ? accountById(SESSION.user) : undefined)
/* AN ACCOUNT AS THE LEVEL READER TAKES IT (the reshape plan §4.3 — Fable 3, Opus L1): its id, its man, the day it was
   linked to him (a right counts from the later of its own day and the link's — units-model.ts grantStart), its role (or
   the role the caller reads — the role in force), its master mark. One body, so no account reaches the reader without
   its link day. */
export const levelAcct = (a: { id: string; pid: unknown; pidFrom?: string; role: string; master?: boolean; adminOf?: string; adminFrom?: string }, role: string = a.role): LevelAccount =>
  ({ id: a.id, pid: String(a.pid), pidFrom: a.pidFrom, role, master: a.master === true, ...(a.role === 'admin' && a.adminOf ? { adminOf: a.adminOf, adminFrom: a.adminFrom } : {}) })
/* A SIGN-IN'S ACCESS AS THE ACCESS READERS TAKE IT, AS ONE STRING TO COMPARE (U6 fix round 5 — the security reader's
   lead): never a hand-picked list of fields but the level reader's own account (levelAcct above — its man, the day of
   the link, its role, the master mark, and where and from when an admin role was given: adminRoleHolds reads
   `adminFrom`, which a hand-picked list had left out), with the two things a sign-in is beyond its level: its name, and
   whether it is on. A field levelAcct gains is counted here by itself. Not in it, being no access: the moments, what he
   has read of his bell, `offBy`, `kept`, and `masterFrom` (the bell's alone — notices.ts adminThen). */
export const accessFactsOf = (a: Account): string => JSON.stringify([levelAcct(a), a.name, a.on])
/* AN ACCOUNT AS THE MADE-AN-ADMIN HELPER READS IT (units-model.ts madeAdminsIn — U2 fix round 4, part 3): levelAcct's
   reading with its sign-in name, so a 149 admin's row put on another sign-in reads as an admin made. One body for the
   doors (makeAdminOfStep below), the gate (perms.ts madeAdminViolation) and the Undo's check (undo-wire.ts
   makeAdminStuck) */
export const madeAdminAcct = (a: Parameters<typeof levelAcct>[0] & { name?: string }): LevelAccount & { name?: string } =>
  ({ ...levelAcct(a), name: a.name })
/* WHERE AN ADMIN ROLE IS RECORDED AS GIVEN (K3): nothing where the plain reading already makes him an admin of the
   squadron he is in today (a man who has not moved since his first home row — every seeded admin, every new account);
   else his squadron of today, from today — an admin made after his move. `a` — the row as it will be saved. */
const adminRecFor = (a: Account): Account => {
  const { adminOf: _o, adminFrom: _f, ...bare } = a
  if (a.role !== 'admin') return bare
  const today = todayIso(), h = homeOn(a.pid, today)
  if (!h) return bare
  if (levelOfAccount(levelAcct(a), h, today) === 'admin') return a
  if (levelOfAccount(levelAcct(bare), h, today) === 'admin') return bare
  return { ...bare, adminOf: h, adminFrom: today }
}
/* an account's level in a unit on a date — its own role in its home unit, the right that holds that day elsewhere, admin
   everywhere for a master, otherwise null (state/units-model.ts levelFrom — the one answer) */
export const levelIn = (accountId: any, unit: string, iso: string): UnitLevel | null => {
  const a = accountById(accountId)
  return levelOfAccount(a ? levelAcct(a) : null, unit, iso)
}
const canSignInAsAdmin = (a: Account) => isAdminAccount(a) && a.on && personOk(a.pid)

/* MAY THE SIGNED-IN PERSON GIVE OR END PLAN OF THIS SQUADRON — AND SO MAKE A MAN ITS ADMIN (his D2626; D2730 Q8, D2806;
   D2730 Q10 — the brief docs/superpowers/briefs/2026-11-27-msq-s2-u2-brief.md R1): the doors' and the screen's reader of
   the one body (units-model.ts mayGivePlanAt, through units.ts mayGivePlanOn). The signed-in account, the role in force
   (roleOf — an admin's only where the account's role is an admin's too, so a master admin in the member view gives
   nothing), the live rows, his person and today. FAILS CLOSED: nobody signed in, or a session with no account behind it
   (a probe's, a hand-made test's), answers no — the door no longer leaves a Plan to the gate (the security check's F7).
   It lives here, not in units.ts, because units.ts already imports from this file; an installed hook there would answer
   "no" in every test that never loads perms.ts. */
export function mayGivePlanNow(unit: string): boolean {
  const mine = signedInAccount()
  if (!mine) return false
  const role = roleOf() === 'admin' && mine.role === 'admin' ? 'admin' : 'main'
  return mayGivePlanOn({ ...levelAcct(mine, role), on: mine.on }, (PEOPLE as any)[mine.pid], unit, todayIso(), unitRows())
}
/* THE SAME QUESTION OF THE ACCOUNT ITSELF, WHATEVER VIEW HE IS IN (U2 fix round 1, fix 1 — opus1 F1): the account's own
   role in place of the role in force; otherwise mayGivePlanNow's body, failing closed the same. Asked only by the Undo's
   two stuck checks (undo-wire.ts planRestoreStuck, makeAdminStuck), which say "blocked for good": the member view is
   not a lost right — it is the timeline's "Switch back to the admin view to undo that." (D292, mayReverse), and once he
   is back the step goes through. mayGivePlanNow stays for the apply (grantCtx's mayPlan), the doors and the screen. */
export function mayGivePlanByAccount(unit: string): boolean {
  const mine = signedInAccount()
  if (!mine) return false
  return mayGivePlanOn({ ...levelAcct(mine), on: mine.on }, (PEOPLE as any)[mine.pid], unit, todayIso(), unitRows())
}
/* THE WORDS OF WHO MAY (each his, exactly — the brief's §4): a squadron's number, else its id */
const numOfUnit = (unit: string | null | undefined): string => (unit ? String(unitById(unit)?.num ?? unit) : '')
/* the line's sentence — the greyed Plan's, and every Plan door's refusal (D2626, final on the section page, D2730) */
export const planWords = (unit: string): string => {
  const n = numOfUnit(unit)
  return `Only ${n}'s own admins or a master admin can give or end Plan of ${n}.`
}
/* the Role box's grey line, and every door's refusal of making a man an admin (D2806; the door's use is the agent's
   reading B6, named in the U2 report, READING D2806) */
export const makeAdminWords = (unit: string): string => {
  const n = numOfUnit(unit)
  return `Only ${n}'s own admins or a master admin can make an admin of ${n}.`
}
/* THE SIGN-IN BOX'S GREY LINE ON A ROW OF THAT SQUADRON'S ADMIN, AND EVERY DOOR'S REFUSAL OF CHANGING THAT SIGN-IN (his
   D2998, 28 Nov 26 — these words exactly): changing the sign-in of an admin of his home squadron hands his admin seat to
   another sign-in (makeAdminOfStep below), so it is refused to one who may not make an admin of it — said in the words
   of what he is doing; a role changed to admin keeps Q8's own sentence (makeAdminWords above) */
export const signInWords = (unit: string): string => {
  const n = numOfUnit(unit)
  return `Only ${n}'s own admins or a master admin can change a ${n} admin's sign-in.`
}
/* the refused Undo (his D2807 — the curly apostrophe, as the app's other Undo words: the planning read's B4; the
   squadron's possessive curly too, so the one note — with the app's tail " Press Undo again for: Osprey’s role." —
   carries one kind of apostrophe: Fable's word review, U2 fix round 1, fix 9) */
export const makeAdminUndoWords = (unit: string): string => {
  const n = numOfUnit(unit)
  return `Only ${n}’s own admins or a master admin can make an admin of ${n}, so this can’t be undone.`
}
/* Q8 AT A DOOR (his D2730 Q8, D2806): a man whose role is made an admin's of `unit` is refused for one who may not give
   Plan of it — `unit` his home that day (or, for a man the door makes, where his home will be); no home known (a shared
   store before its rows) fails closed, as the reader does. Asked of the ROLE alone, whatever his sign-in's switch or his
   archive: switching an admin back on, or restoring him, is not making one (his D2903) */
export function makeAdminProblem(unit: string | null | undefined, words: (unit: string) => string = makeAdminWords): string | null {
  if (!unit) return 'This change could not be saved.'
  return mayGivePlanNow(unit) ? null : words(unit)
}
/* Q8 OVER A WHOLE STEP AT A DOOR (U2 fix round 4, part 3 — Fable's proof 1 of the round 3 re-read; D2806): every man the
   step leaves an admin of his squadron who was not, by the one helper the gate and the Undo ask (units.ts
   madeAdminsNow), so a door never lets through what the gate refuses as "That did not save". Its new half is the sign-in
   name: Hunter (Plan of 149, not its own admin) changed a switched-off 149 admin's sign-in name to a mail of his
   choosing and pressed Enable (D2903), and whoever signed in with that mail was 149's own admin. Handing a man's admin
   seat to another sign-in is making an admin, refused — since his D2998 (28 Nov 26) in the sign-in's own sentence
   (signInWords), the one the sign-in box's grey line says; a man the step makes an admin by his role or his man keeps
   Q8's. Which is which, by the same helper again without the names (it then asks only the man and the role, as before):
   a man it names only with them is a seat handed on. `list` — the accounts the step leaves; `rows` — the rows it leaves
   (none: as they stand) */
function makeAdminOfStep(list: readonly Account[], rows?: UnitRows): string | null {
  const w = { rowsB: unitRows(), rowsA: rows ?? unitRows(), today: todayIso() }
  const made = madeAdminsNow({ ...w, acctB: ACCOUNTS_LIST.map(madeAdminAcct), acctA: list.map(madeAdminAcct) })
  const byRole = new Set(madeAdminsNow({ ...w, acctB: ACCOUNTS_LIST.map(a => levelAcct(a)), acctA: list.map(a => levelAcct(a)) }).map(m => m.account))
  for (const m of made) { const q = makeAdminProblem(m.unit, byRole.has(m.account) ? makeAdminWords : signInWords); if (q) return q }
  return null
}

/* NEVER A SQUADRON LEFT WITH NO ADMIN OF ITS OWN (D2184 Q10 — "and so is any later step that would cause it, such as
   removing another admin"; the full check's reads, 18 Nov 26: the lock counted every squadron's admins as one, so 142's
   admin could switch 149's only admin off). `list` — the accounts a step would leave; a squadron that has an admin at
   home there who can sign in now must still have one after. An admin of it by a grant or the master mark is not
   counted — he is not ITS admin (the agent's reading, put to him). The whole app's lock first, as before. `person` — the
   roster a restore would leave; `rows` — the rows a step would leave (a re-link's or a demotion's dropped rights).
   ONE BODY (the reshape plan §5.2, Piece C — B3): the rule, every date it can bite on and who counts are
   state/lastadmin.ts's, the commit gate's own, so a door never lets through what the gate refuses as "That did not save";
   the words are lockWords' below. */
function lockProblem(list: readonly any[], person?: (pid: string) => any, rows?: UnitRows): string | null {
  return lockProblemFor({ list, person, rows })
}
const livePerson = (pid: string): any => (PEOPLE as any)[pid]
/* the lock over a step's draft — the accounts, the roster and the rows it would leave (each, when not given, as it
   stands) — against what stands now, on every date (state/lastadmin.ts) */
function lockOf(d: { list?: readonly any[]; person?: (pid: string) => any; rows?: UnitRows }): LockBreach | null {
  const rowsB = unitRows()
  return lockBreach({
    rowsB, rowsA: d.rows ?? rowsB, acctB: ACCOUNTS_LIST, acctA: d.list ?? ACCOUNTS_LIST,
    personB: livePerson, personA: d.person ?? livePerson, today: todayIso(),
  })
}
export function lockProblemFor(d: { list?: readonly any[]; person?: (pid: string) => any; rows?: UnitRows }): string | null {
  const b = lockOf(d)
  return b ? lockWords(b, d.rows) : null
}
/* THE LOCK'S ONE WORDS TABLE (the reshape plan §5.2): today — "Kestrel is 149's last admin. Make another admin of 149
   first." (D2184 Q10); a later date — the approved drawing's "Kestrel is 149's last admin from Fri 27 Nov, when Osprey
   moves to 142. Make another admin of 149 first." (D2217 Q15, picture 9b); and to one who cannot make an admin of that
   squadron — "… Only 149's own admins or a master admin can make another." (his D2806, which replaced D2246's words), or,
   where the squadron has no admin of its own, "… Only a master admin can make another." (his D2816). The whole app's:
   ADMIN_LOCK. */
export function lockWords(b: LockBreach, rows?: UnitRows): string {
  if (b === 'app') return ADMIN_LOCK
  const numOf = (u: string | null) => (u ? String(unitById(u)?.num ?? (rows ? rows.units.find(x => x.id === u)?.num : undefined) ?? u) : '')
  const num = numOf(b.unit)
  const goneAcct = b.gone ? accountById(b.gone) : undefined
  const cs = goneAcct ? accountCallsign(goneAcct) : ''
  if (!cs) return `At least one admin of ${num} must keep access`
  /* WHO CAN MAKE ANOTHER (his D2806, D2816 — U2's R5): the reader who may make an admin of the squadron (its own admin, a
     master admin — mayGivePlanNow) reads the approved words (D2184 Q10); anyone else is told who can — its own admins or
     a master admin where the squadron had an admin of its own on that date, a master admin alone where it had none. No
     Plan holder of the squadron counts any longer as one who can make another. Nobody signed in (no account behind the
     session): the approved words, as before. In the dated form too. */
  const mine = signedInAccount()
  const tail = !mine || mayGivePlanNow(b.unit) ? `Make another admin of ${num} first.`
    : b.own ? `Only ${num}'s own admins or a master admin can make another.` : 'Only a master admin can make another.'
  const mover = b.cause && b.date > todayIso() ? (PEOPLE as any)[b.cause.pid]?.cs : ''
  if (mover && b.cause!.to) return `${cs} is ${num}'s last admin from ${noticeDay(b.date)}, when ${mover} moves to ${numOf(b.cause!.to)}. ${tail}`
  return `${cs} is ${num}'s last admin. ${tail}`
}
/* A MAN OF ANOTHER SQUADRON'S ACCOUNT (D2191 — a man of the other squadron is given View on Admin → Users, "nothing else of
   his row changeable"; the full check's reads, 18 Nov 26): the signed-in admin changes an account only as an admin of
   the man's own squadron — his home's admin role, an admin grant there, or the master mark. The commit gate holds the
   same (perms.ts homeUnitViolation), whatever door wrote the row; this says it in words first. */
function otherSquadronProblem(pid: string): string | null {
  const mine = SESSION ? accountById(SESSION.user) : undefined
  const u = homeOn(pid, todayIso())
  if (!mine || !u) return null
  if (levelOfAccount(levelAcct(mine, 'admin'), u, todayIso()) === 'admin') return null
  const num = unitById(u)?.num ?? u
  /* two sentences, as the last-admin lock's words beside it: a dash does not join two thoughts (the guide's §1b) */
  return `He is ${num}'s. Only an admin of ${num} can change his account.`
}
/* WHO MAY LINK A SIGN-IN TO ANOTHER PERSON (fix read 10, fault D; the reshape plan §4.3 guardrail 1, refined by the Plan
   audit's PA3 — D2199, D2201, D2241). The re-link drops every right of the sign-in in its own command (updateAccount), so
   the line guards the drop: a sign-in holding a Plan that HOLDS today is re-linked only by one who may end that Plan —
   that squadron's own admins or a master admin (his D2626; the rule asked, mayGivePlanNow); one holding a View that holds
   today, by an admin of that squadron — at home or by Plan — or a master admin. Ended rows decide nothing: a right that
   holds nothing gives nothing, so dropping one is no act for its squadron (§14 item 6). The gate holds the same (perms.ts
   G4). A master's own account is a master's alone already (masterChangeProblem). The words: a View's, D2241's, as built;
   a Plan's, his D2730 Q12. */
function relinkRightsProblem(a: Account): string | null {
  const mine = SESSION ? accountById(SESSION.user) : undefined
  if (mine?.master) return null
  const today = todayIso()
  for (const u of new Set(unitRows().grants.filter(g => g.account === a.id).map(g => g.unit))) {
    const g = grantOfOn(levelAcct(a), u, today)
    if (!g) continue
    const num = unitById(u)?.num ?? u
    if (g.level === 'admin') {
      if (mayGivePlanNow(u)) continue
      return `This sign-in holds a right in ${num}. Only ${num}'s own admins or a master admin can link it to another person.`
    }
    if (mine && levelOfAccount(levelAcct(mine, 'admin'), u, todayIso()) === 'admin') continue
    return `This sign-in holds a right in ${num}. Only a master admin or an admin of ${num} can link it to another person.`
  }
  return null
}
/* the same door for the PERSON — Archive, Restore and a Quals edit on Admin → Users: an admin of one squadron acting on
   another squadron's man is told whose he is, as Suspend and Delete tell him, never the commit gate's own words, "You can
   only edit your own row" or "That did not save" (the fix read of multi-squadron batch 1's full check, 18 Nov 26 — Opus
   4). An admin's question only: a member stays "your own row only", which is his rule. */
/* (`account` — the door asks for the account's sentence, "…can change his account.", the one his rulings carry; the
   sign-in re-walk of 22 Nov 26 found Archive saying "…can change him." beside Member, Suspend and Delete's. Its door,
   leavewar/sync.ts archivePerson, passes it when the host wires it; every other caller keeps its words.) */
export function otherSquadronPersonProblem(pid: string, account = false): string | null {
  const mine = SESSION ? accountById(SESSION.user) : undefined
  /* an admin is the role IN FORCE, as the commit gate reads it — the developer bridge's raised role included (the second
     fix read, 18 Nov 26 — Astra 7: a member raised to admin heard "You can only edit your own row"); the account's own
     identity, home and master mark still decide where he is an admin */
  if (!mine || roleOf() !== 'admin') return null
  const u = homeOn(pid, todayIso())
  if (!u) return null
  if (levelOfAccount(levelAcct(mine, 'admin'), u, todayIso()) === 'admin') return null
  const num = unitById(u)?.num ?? u
  return account ? `He is ${num}'s. Only an admin of ${num} can change his account.` : `He is ${num}'s. Only an admin of ${num} can change him.`
}

/* ---- SIGNING IN: what the sign-in card turns into (D204) ---- */
export type SignIn =
  | { kind: 'bad' }
  | { kind: 'ok'; account: Account }
  | { kind: 'off'; name: string }
  | { kind: 'new'; name: string }
  | { kind: 'waiting'; name: string }
/* a person who asked signs in `waiting`, always — never as a guest: the guest view and its switch are removed (his
   D2239, 20 Nov 26), and a switch an older build stored is read by nothing (D56) */
export function signIn(nameIn: any, pass: any): SignIn {
  const name = normName(nameIn)
  if (!name || name.length > MAX_SIGNIN || typeof pass !== 'string' || !pass) return { kind: 'bad' }
  const a = accountByName(name)
  if (a) {
    if (SEED_PASS[a.id] != null && SEED_PASS[a.id] !== pass) return { kind: 'bad' }
    if (!a.on) return { kind: 'off', name }
    return { kind: 'ok', account: a }
  }
  if (requestByName(name)) return { kind: 'waiting', name }
  return { kind: 'new', name }
}
/* (the waiting screen's way into the guest view, D221, went with it — D2239) */
/* the session a sign-in result starts (state/store.ts resetSession is the one writer) */
export function sessionFor(r: SignIn): any {
  switch (r.kind) {
    /* `acct` — the ACCOUNT's role, kept apart from `role` (the role in force): an admin may switch himself to the
       member view and back (D292, 27 Sep 26), and `acct` is what says the way back exists — never changed by the
       switch, so a member can never climb (state/perms.ts mayViewAsMember) */
    /* (K3 — D2160: the role his account gives TODAY — an admin who moved squadron signs in as a member of the squadron he
       joined until made an admin there, adminNow) */
    case 'ok': { const role: AccountRole = adminNow(r.account) ? 'admin' : 'main'; return { user: r.account.id, role, pid: r.account.pid, name: r.account.name, acct: role } }
    case 'off': return { user: `principal:${r.name}`, role: 'off', pid: null, name: r.name }
    case 'new': case 'waiting': return { user: `principal:${r.name}`, role: 'pending', pid: null, name: r.name }
    default: return null
  }
}

/* ---- WRITES — each one intent command; a string back is the refusal, said on screen ---- */
function commitIntent(type: typeof ACCOUNT_TYPES[number], meta: any, fn: () => void): string | null {
  /* never the command layer's own words on screen — they name records, not people; a
     refusal raised inside (CmdRefused) keeps its own reason (roster-add.ts saidOf) */
  /* …and every account command tells each man whose access it changed, inside it (batch 1's second half §7 item 6 — his
     D2251, D2309): his access before the writes against after, one body for the writer and the gate (state/acctlines.ts) */
  return saidOf(commitSettingsIntent(type, meta, txn => { const was = accessWas(); fn(); tellAccess(txn, was) }))
}
/* a write stores EXACTLY the rows this command's list edit changed — the list before it against the list after (plan
   §2.2: never inferred from storage, so a stale client never removes what it has not read); the very first write on a
   store still holding the seeded list stores every account it leaves, so no seeded account is lost */
function writeAccounts(next0: Account[]) {
  /* (the moments, stamped here for every door at once — §16 D1′: a right begun is dated now, one unchanged keeps its own) */
  const prevById = new Map(ACCOUNTS_LIST.map(a => [a.id, a]))
  const now = Date.now()
  const next = next0.map(a => stampMoments(prevById.get(a.id), a, now))
  const before = new Map(ACCOUNTS_LIST.map(a => [a.id, JSON.stringify(accountRow(a))]))
  for (const a of next) {
    const row = accountRow(a)
    if (!ACCOUNTS_STORED || before.get(a.id) !== JSON.stringify(row)) store.set(ACCOUNT_PFX + a.id, row)
  }
  /* a dropped account's row is removed — but on the very first write none is stored, and the list stored simply leaves
     it out (the loader reads the stored rows alone once there are any). Writing "nothing" over a row never stored made a
     change with no before, which the commit gate refuses from the posting pass (perms.ts postingPassViolation): a Delete
     posting due on a store that had never written its accounts was refused, and only passed on the pass's own retry
     (the fix read of multi-squadron batch 1's full check, 18 Nov 26 — found when Opus 1's loop break ended that retry) */
  const kept = new Set(next.map(a => a.id))
  if (ACCOUNTS_STORED) for (const id of before.keys()) if (!kept.has(id)) store.set(ACCOUNT_PFX + id, null)
  ACCOUNTS_STORED = true
  ACCOUNTS_LIST = next
}
function writeReqs(next: AccessRequest[]) {
  const before = new Map(ACCESS_REQS.map(r => [r.id, JSON.stringify(reqRow(r))]))
  for (const r of next) { const row = reqRow(r); if (before.get(r.id) !== JSON.stringify(row)) store.set(REQ_PFX + r.id, row) }
  const kept = new Set(next.map(r => r.id))
  for (const id of before.keys()) if (!kept.has(id)) store.set(REQ_PFX + id, null)
  ACCESS_REQS = next
}
function newAccountId(): string { return 'ac' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }
/* a new account's own fields: where the history stands now (seenFrom) and when it was made (createdAt) */
const newAccountStamp = () => ({ seenFrom: elogNow(), createdAt: Date.now() })

/* the problems with linking `pid` / naming `name` for account `selfId` (or a new one) */
function nameProblem(name: string, selfId?: string): string | null {
  if (!name) return 'Type the sign-in name (the defence mail address)'
  if (name.length > MAX_SIGNIN) return `A sign-in name is at most ${MAX_SIGNIN} characters`
  const other = accountByName(name)
  if (other && other.id !== selfId) return `${name} already has an account`
  return null
}
function pidProblem(pid: string, selfId?: string): string | null {
  const p = (PEOPLE as any)[pid]
  if (!p || p.special) return 'Pick the callsign or name this account belongs to'
  const other = accountOfPid(pid)
  if (other && other.id !== selfId) return `${p.cs} already has an account (${other.name})`
  /* [ONE-DOOR] (D310): Restore lives on Admin → Users now (round 1, Fable F6 — the screen's own words follow the door) */
  if (p.archived && !(selfId && accountById(selfId)?.pid === pid)) return `${p.cs} is archived — restore him on Admin → Users first`
  return null
}
const ADMIN_LOCK = 'At least one admin must keep access'
const ownAccount = (a: Account) => (SESSION && SESSION.user === a.id) || (me() != null && a.pid === me())

/* the admin adds an account (D166 (1)); a request waiting under that name is answered */
export function addAccount(nameIn: any, pid: string, role: AccountRole, ask = false): string | null {
  if (!mayManageAccounts()) return 'Only an admin can add an account'
  const name = normName(nameIn)
  const bad = requestNotHis(requestByName(name)) || nameProblem(name) || pidProblem(pid) || otherSquadronProblem(pid) || (isAccountRole(role) ? null : 'Pick member or admin')
    /* (Q8 — D2730, D2806: an admin's account is given only by one who may make an admin of his squadron) */
    || (role === 'admin' ? makeAdminProblem(homeOn(pid, todayIso())) : null)
  if (bad || ask) return bad
  return commitIntent('account.add', null, () => {
    writeAccounts([...ACCOUNTS_LIST, adminRecFor({ id: newAccountId(), name, role, pid, on: true, ...newAccountStamp() })])
    if (requestByName(name)) writeReqs(ACCESS_REQS.filter(r => r.name !== name))
  })
}

/* the admin changes an account: its sign-in name, role, puck, or switches it off / on */
export function updateAccount(id: string, patch: { name?: any; role?: AccountRole; pid?: string; on?: boolean }, ask = false): string | null {
  if (!mayManageAccounts()) return 'Only an admin can change an account'
  const a = accountById(id)
  if (!a) return 'That account is gone'
  if (ownAccount(a)) return "You can't change your own account — ask another admin"
  /* a master's account is a master's alone (D2205) — said before the other squadron's words, as a master's delete is */
  const masterOnly = masterChangeProblem(a.pid) || (patch.pid !== undefined ? masterChangeProblem(patch.pid) : null)
  if (masterOnly) return masterOnly
  /* A MASTER ADMIN IS NEVER MADE A MEMBER WHILE HE HOLDS THE MARK (his D2260, 21 Nov 26 — the sign-in kinds review's K2:
     Kestrel, made a master admin, made Saber a member, and Saber was left a member carrying the mark): refused, in his
     words, so the mark is only ever taken off on purpose, by a master admin (setMaster). The gate holds the same
     (perms.ts accountShapeAndMasterViolation) */
  if (a.master && patch.role !== undefined && patch.role !== 'admin' && isAccountRole(patch.role)) return `${accountCallsign(a)} is a master admin — take that off first`
  const other = otherSquadronProblem(a.pid) || (patch.pid !== undefined ? otherSquadronProblem(patch.pid) : null)
  if (other) return other
  const next: Account = { ...a }
  /* (a rename onto a waiting request's name answers it — only an admin of its squadron, §15 D12) */
  if (patch.name !== undefined) { const n = normName(patch.name); const bad = (n !== a.name ? requestNotHis(requestByName(n)) : null) || nameProblem(n, a.id); if (bad) return bad; next.name = n }
  if (patch.pid !== undefined) { const bad = pidProblem(patch.pid, a.id); if (bad) return bad; next.pid = patch.pid }
  /* RE-LINKED: A RIGHT THE ACCOUNT HOLDS CHANGES HANDS TODAY (fix read 10, fault D — O10-4, F10-3, F10-4). The link is
     dated today, and the master mark with it (a right that changes hands is a right given today — perms.ts masterKept);
     the master mark is otherwise held as before (re-linking a master's account was refused for its old day — Fable F10-3).
     And a sign-in holding a right in a squadron he is no admin of is re-linked only by a master (the agent's reading of
     D2094 / D2199: an admin of a squadron is made only by its own admins or a master admin). */
  if (next.pid !== a.pid) {
    const held = relinkRightsProblem(a)
    if (held) return held
    next.pidFrom = todayIso()
    if (next.master) next.masterFrom = todayIso()
  }
  if (patch.role !== undefined) { if (!isAccountRole(patch.role)) return 'Pick member or admin'; next.role = patch.role }
  /* where his admin role is given (K3 — D2160): made an admin, or an admin's sign-in linked to another man, it is recorded
     for the squadron he is in today where the plain reading would not have it; made a member, the record goes. Any other
     change leaves it as it is — a rename never makes a moved man an admin */
  /* [ONE-DOOR] (D322 — "no Enable on an archived row"): an archived man is never let sign in while archived — Restore
     brings his sign-in back with him (the write path refuses what the screen no longer offers) */
  if (patch.on === true && !a.on) {
    const p = (PEOPLE as any)[a.pid]
    if (p && p.archived && !p.deleted) return `${p.cs} is archived — restore him on Admin → Users`
  }
  if (patch.on !== undefined) { next.on = !!patch.on; delete next.offBy }   // a hand Suspend / Enable is the admin's own
  const next0 = next.role !== 'admin' || patch.role === 'admin' || next.pid !== a.pid ? adminRecFor(next) : next
  /* Q8 (his D2730 Q8, D2806): a role change to admin, or a re-link that leaves a man an admin of his squadron who was not
     one, only by one who may make an admin of that squadron — its own admins or a master admin, never a Plan holder of it;
     the re-link's refusal in the same sentence (the agent's reading, B6, READING D2806 — named in the U2 report) */
  if (next0.role === 'admin' && (patch.role === 'admin' || next0.pid !== a.pid) && !(next0.pid === a.pid && adminNow(a)) && adminNow(next0)) {
    const q = makeAdminProblem(homeOn(next0.pid, todayIso()))
    if (q) return q
  }
  /* ENABLE IS NOT MAKING AN ADMIN (his D2903, 28 Nov 26 — "switching a suspended, archived or posted-out admin back on
     is not making an admin": whoever may manage that squadron's people may do it, and the man returns with the role he
     had). Round 1's fix 4 asked Q8 here of an admin's sign-in switched off → on (that fix's own assumption about R2, since replaced by his D2903); it is
     gone, with its twins on Restore and the posting's take-backs (leavewar/sync.ts) and the "in force" half of the
     gate's helper (units-model.ts madeAdminsIn). A role changed to admin in the same call is still asked, just above. */
  /* A RE-LINK CARRIES NO RIGHT (the reshape plan §4.3, guardrail 1): every right of the sign-in, holding or ended, goes in
     the re-link's own command, whoever re-links (who may, relinkRightsProblem above); the man now on the sign-in is given
     what he needs anew. MAKING A PLAN HOLDER A MEMBER (the Plan audit's PA2; his D2250, replacing R7's D2248): any admin
     who may change his account — an admin of his own squadron, at home there, by Plan of it, or a master admin
     (otherSquadronProblem above) — and his Plan rows that hold today go in the same command, as only an admin holds Plan;
     the last-admin lock below still guards the squadron he held it of (D2247). The commit gate holds both (perms.ts, the
     re-link line and the Plan line). */
  const relink = next.pid !== a.pid
  const plans = !relink && a.role === 'admin' && next.role !== 'admin'
    ? unitRows().grants.filter(g => g.account === a.id && g.level === 'admin' && !!grantOfOn(levelAcct(a), g.unit) && grantOfOn(levelAcct(a), g.unit)!.id === g.id)
    : []
  const list = ACCOUNTS_LIST.map(x => x.id === a.id ? next0 : x)
  /* the lock over what the step leaves — its dropped rights with it (a sign-in holding a squadron's only Plan, re-linked or
     made a member, leaves it no admin — the reshape plan §5.2) */
  const planIds = new Set(plans.map(g => g.id))
  const rowsA = relink ? rowsDraft(unitRows(), { dropGrants: g => g.account === a.id })
    : plans.length ? rowsDraft(unitRows(), { dropGrants: g => planIds.has(g.id) }) : undefined
  /* (Q8 over the whole step where the sign-in name changes — an admin of his squadron's seat handed to another sign-in:
     makeAdminOfStep above) */
  if (next.name !== a.name) { const q = makeAdminOfStep(list, rowsA); if (q) return q }
  const locked = lockProblem(list, undefined, rowsA)
  if (locked) return locked
  if (ask) return null
  /* a sign-in name taken by a rename answers a request waiting under it, as adding an
     account does (Fable's scenario read, 26 Sep 26: the request stayed listed, could never
     be approved — "already has an account" — and kept the Admin tab's count up) */
  const answered = next.name !== a.name && !!requestByName(next.name)
  /* HIS OWN DUE MOVES ARE TOLD FIRST (U2 fix round 4, part 2 — acctlines.ts tellMovesFirst): what a move not yet told
     ended is read from this account and its rights as they stand, so a role change here loses his own "Made a member"
     line and a re-link the whole telling, 149's admins' lines with it. Told before this door's own snapshot and commit,
     outside any command; nothing where no move of his is due. */
  tellMovesFirst(a.id)
  return commitIntent('account.update', null, () => {
    writeAccounts(list)
    if (relink) dropGrantsOfAccount(a.id)
    else if (plans.length) dropGrantRows(plans.map(g => g.id))
    if (answered) writeReqs(ACCESS_REQS.filter(r => r.name !== next.name))
  })
}

/* THE MASTER MARK SET OR CLEARED (multi-squadron batch 1, step 1 — D2191, "only a master admin makes another"): by a
   master only, never on his own account, and never leaving no master. The same three are held at the commit gate
   (perms.ts unitRowViolation), so no other door — a forged command, an Undo — can do what this one refuses. */
export function setMaster(id: string, on: boolean): { ok: boolean; message?: string } {
  const a = accountById(id)
  if (!SESSION || !mayManageAccounts() || !isMasterAccount(SESSION.user)) return { ok: false, message: 'Only a master admin can do that' }
  if (!a) return { ok: false, message: 'That account is gone' }
  if (ownAccount(a)) return { ok: false, message: "You can't change your own account — ask another master admin" }
  if (!!a.master === on) return { ok: false, message: on ? 'He is a master admin already' : 'He is not a master admin' }
  /* only an admin is a master admin (D2260's reading: the gate refuses the mark on an account whose role is not admin) —
     the generic words until the door that makes a second master admin is drawn (D1625) */
  if (on && a.role !== 'admin') return { ok: false, message: 'This change could not be saved.' }
  const next: Account = { ...a }
  /* (its day with it — fault P: a line his move retired stays retired however the mark comes later) */
  /* (and, made one, the squadrons he holds Plan of with each Plan's moment — §16 D1′a; writeAccounts dates the mark) */
  markWith(next, a, on, todayIso())
  /* (made one, every View and Plan he holds today goes in this same command, as the one Save drops them — R-O10, R3) */
  const drops = rightsDropped(a, on, a.role)
  const dropIds = new Set(drops.map(g => g.id))
  const list = ACCOUNTS_LIST.map(x => (x.id === a.id ? next : x))
  /* (only an admin's account counts as a master admin left — D2260) */
  if (!list.some(x => x.master && x.role === 'admin')) return { ok: false, message: 'At least one master admin must be left' }
  /* a master admin counts only at home (Piece C): marking a squadron's only Plan admin a master leaves it none — said in
     the lock's words, as every other door says it (Fable's blind read, 2) — over the rows the command leaves */
  const locked = lockProblem(list, undefined, drops.length ? rowsDraft(unitRows(), { dropGrants: g => dropIds.has(g.id) }) : undefined)
  if (locked) return { ok: false, message: locked }
  const bad = commitIntent('account.master', null, () => { writeAccounts(list); if (drops.length) dropGrantRows(drops.map(g => g.id)) })
  return bad ? { ok: false, message: bad } : { ok: true }
}

/* ---- ADMIN → USERS' ONE SAVE (batch 1's second half, plan §4 item 5 — D2303, R-O3, R-A5, R-O10) ----
   The opened row's changes — the role, the master admin mark, every other squadron's line ("149 None · View · Plan") —
   saved together, as one `account.access` command and one Undo step. Each check only for the part it governs:
   - the role or the mark changed → the account's own checks (updateAccount's and setMaster's): not his own account, a
     master admin's account only by a master admin, the mark a master admin's alone to set or clear, the role an admin's
     of his own squadron (otherSquadronProblem); a row where only another squadron's line changed asks none of these
     (Kestrel giving Hunter View of 149 — R-O3b);
   - each squadron's line → setGrant / removeGrant's for that squadron: Plan given, changed or taken only by that squadron's
     own admins or a master admin (his D2626 — mayGivePlanNow); View given or taken by an admin of that squadron (R5 — D2336's words); Plan only on an admin's account, judged
     on the role AFTER the Save (Member → Admin with Plan in one Save passes — R-O3c); never his own squadron; never one
     given between a move saved and its day; never on a master admin's account (R4: "Full access", no buttons);
   - the last-admin and last-master locks once, over the whole state the Save leaves.
   Picking Member for a master admin is the mark off and the role down in this one command (D2303), a master admin's
   alone. Made a master admin, every View and Plan he holds today is dropped in the same command (R-O10 — the agent's
   decision, technical, told to him: a kept row would be hidden behind "Full access" and come back when the mark comes
   off). Made a member, the Plan he holds today goes (PA2 — D2250, as updateAccount does). The first refusal is the one
   said; nothing of the Save is committed. The commit gate checks the same rows by the same rules (perms.ts).
   THE SIGN-IN NAME RIDES IN THE SAME COMMAND (`name` — the second half's final reads, R4): the row's Save ran the access
   here and then a rename through updateAccount, two commands — a refused rename left the access saved, a good one took
   two Undos. A rename is checked here with updateAccount's own checks (a master admin's account a master admin's, an
   admin of his own squadron's, a request waiting under the new name only an admin of its squadron's — §15 D12 — and the
   name free) before anything is written, and answers that request in this command, as updateAccount's rename does. */
export type AccessLine = 'none' | 'view' | 'plan'
/* `ask`, here and on the other doors that take it: would this door take it? Answered by its own checks, nothing saved (state/undo-ended.ts: a note never sends him to a page
   that would refuse him) */
export interface AccessSave { role?: AccountRole; master?: boolean; grants?: Readonly<Record<string, AccessLine>>; name?: any }
const lineLevel = (l: AccessLine): GrantLevel | null => (l === 'plan' ? 'admin' : l === 'view' ? 'view' : null)
export function saveAccess(id: string, want: AccessSave, ask = false): string | null {
  if (!mayManageAccounts()) return 'Only an admin can change an account'
  const a = accountById(id)
  if (!a) return 'That account is gone'
  if (ownAccount(a)) return "You can't change your own account — ask another admin"
  const today = todayIso()
  const mine = signedInAccount()
  const actorMaster = mine?.master === true
  const roleAfter: AccountRole = want.role ?? a.role
  if (!isAccountRole(roleAfter)) return 'Pick member or admin'
  /* (only an admin carries the mark — D2260; picking Member is taking it off, D2303) */
  if (want.master === true && roleAfter !== 'admin') return 'This change could not be saved.'
  const masterAfter = roleAfter === 'admin' && (want.master ?? a.master === true)
  /* (Admin picked for an admin who moved squadron — a member of the one he joined while his account still stores "admin"
     (K3, D2160) — is a change too, recorded for the squadron he is in today, as updateAccount does: the fix read 2 case,
     msq-fix2-users-moved-admin.test.tsx, found when Admin → Users' Save moved onto this door) */
  const remade = want.role === 'admin' && a.role === 'admin' && !adminNow(a)
  const roleCh = roleAfter !== a.role || remade, masterCh = masterAfter !== (a.master === true)
  const acct = levelAcct(a)
  const lines: Array<{ unit: string; to: GrantLevel | null; had: Grant | undefined }> = []
  for (const [unit, l] of Object.entries(want.grants ?? {})) {
    const to = lineLevel(l), had = grantOfOn(acct, unit, today)
    if ((had?.level ?? null) !== to) lines.push({ unit, to, had })
  }
  const nameAfter = want.name !== undefined ? normName(want.name) : a.name
  const nameCh = nameAfter !== a.name
  if (!roleCh && !masterCh && !nameCh && !lines.length) return null
  /* the account's own part */
  if (roleCh || masterCh || nameCh) {
    const masterOnly = masterChangeProblem(a.pid)
    if (masterOnly) return masterOnly
    if (masterCh && !actorMaster) return MASTER_ONLY_WORDS
    if (roleCh || nameCh) { const other = otherSquadronProblem(a.pid); if (other) return other }
    /* Q8 (his D2730 Q8, D2806): Admin picked — a member made one, or a moved admin re-made (`remade`) — only by one who may
       make an admin of his squadron that day; said before anything of the Save is written, the rename and the lines with it */
    if (roleCh && roleAfter === 'admin') { const q = makeAdminProblem(homeOn(a.pid, today)); if (q) return q }
  }
  /* (a rename onto a waiting request's name answers it — only an admin of its squadron, §15 D12; as updateAccount) */
  if (nameCh) { const bad = requestNotHis(requestByName(nameAfter)) || nameProblem(nameAfter, a.id); if (bad) return bad }
  const next: Account = { ...a, role: roleAfter, name: nameAfter }
  /* (made one, the Plan rows the Save drops below are kept on his account, each with its moment — §16 D1′a: for those
     squadrons his right counts from the Plan's start, and his bell's default reads "on"; his own bell choices still win) */
  if (masterCh) markWith(next, a, masterAfter, today)
  const next0 = roleCh ? adminRecFor(next) : next
  /* the squadrons' part */
  for (const ln of lines) {
    const u = unitById(ln.unit)
    if (!u) return 'That squadron is gone'
    if (homeOn(a.pid, today) === ln.unit) return 'That is his own squadron — his role there is set on his account'
    if (masterAfter && ln.to) return 'This change could not be saved.'
    const plan = ln.to === 'admin' || ln.had?.level === 'admin'
    /* (Plan of that squadron given, raised, lowered or ended only by its own admins or a master admin — his D2626) */
    if (plan && !mayGivePlanNow(ln.unit)) return planWords(ln.unit)
    if (!plan && !(mine && levelOfAccount(levelAcct(mine, 'admin'), ln.unit, today) === 'admin')) return `Only an admin of ${u.num} can give access to ${u.num}.`
    if (ln.to === 'admin' && roleAfter !== 'admin') return 'Plan is for admins only.'
    if (ln.to === 'admin' && !adminNow(next0)) return 'This change could not be saved.'
    const gives = !ln.had || (ln.had.level === 'view' && ln.to === 'admin')
    if (ln.to && gives && homeOn(a.pid, moveFrom(today)) !== homeOn(a.pid, today)) return 'He moves squadron tomorrow — give this after the move'
  }
  /* what the Save drops with it: made a master admin, every right holding today; made a member, his Plan holding today */
  const drops = rightsDropped(a, masterAfter, roleAfter)
  const dropIds = new Set(drops.map(g => g.id))
  const laid: Grant[] = []
  for (const ln of lines) if (ln.to) laid.push({ id: ln.had && !dropIds.has(ln.had.id) ? ln.had.id : `~${ln.unit}`, account: a.id, unit: ln.unit, level: ln.to, from: today })
  const gone = new Set([...dropIds, ...lines.filter(ln => !ln.to && ln.had).map(ln => ln.had!.id)])
  const list = ACCOUNTS_LIST.map(x => (x.id === a.id ? next0 : x))
  if (masterCh && !list.some(x => x.master && x.role === 'admin')) return 'At least one master admin must be left'
  const rowsA = rowsDraft(unitRows(), { dropGrants: g => gone.has(g.id), grants: laid })
  /* (Q8 over the whole Save where the sign-in name changes — an admin of his squadron's seat handed to another sign-in:
     makeAdminOfStep above) */
  if (nameCh) { const q = makeAdminOfStep(list, rowsA); if (q) return q }
  const locked = lockProblem(list, undefined, rowsA)
  if (locked) return locked
  if (ask) return null
  const accountCh = roleCh || masterCh || nameCh
  const answered = nameCh && !!requestByName(nameAfter)
  /* (his own due moves told first — acctlines.ts tellMovesFirst: a role rewritten here loses "Made a member: you moved
     to 150" from a move not yet told; before this door's own snapshot and commit, outside any command) */
  tellMovesFirst(a.id)
  return commitIntent('account.access', null, () => {
    if (accountCh) writeAccounts(list)
    if (answered) writeReqs(ACCESS_REQS.filter(r => r.name !== nameAfter))
    if (drops.length) dropGrantRows(drops.map(g => g.id))
    for (const ln of lines) if (!(ln.to == null && ln.had && dropIds.has(ln.had.id))) putGrantLine(a.id, ln.unit, ln.to)
  })
}

/* the admin approves a request: the account AND the request cleared, one command */
export function approveRequest(reqId: string, pid: string, role: AccountRole): string | null {
  if (!mayManageAccounts()) return 'Only an admin can approve a request'
  const rq = ACCESS_REQS.find(r => r.id === reqId)
  if (!rq) return 'That request is gone'
  /* only an admin of the squadron he asked to join, and only to a man of that squadron (§5 — linking offers that
     squadron's men only; the Waiting list's picker is the page's squadron's, which is the request's) */
  const notHis = requestNotHis(rq)
  if (notHis) return notHis
  const h = homeOn(pid, todayIso())
  if (h && h !== rq.unit) return 'That did not save'
  const bad = nameProblem(rq.name) || pidProblem(pid) || otherSquadronProblem(pid) || (isAccountRole(role) ? null : 'Pick member or admin')
    /* (Q8 — D2730, D2806: approved as an admin only by one who may make an admin of the squadron he asked to join) */
    || (role === 'admin' ? makeAdminProblem(rq.unit) : null)
  if (bad) return bad
  /* linked to a man already on the roster, he keeps the squadron he has — no home is written here: a new home row moved
     the man linked into the approving admin's squadron from today (the full check, 18 Nov 26). A NEW man's home is
     written by approveRequestNew below, where it belongs. */
  return commitIntent('access.approve', null, () => {
    writeAccounts([...ACCOUNTS_LIST, adminRecFor({ id: newAccountId(), name: rq.name, role, pid, on: true, ...newAccountStamp() })])
    writeReqs(ACCESS_REQS.filter(r => r.id !== reqId))
  })
}
export function declineRequest(reqId: string): string | null {
  if (!mayManageAccounts()) return 'Only an admin can decline a request'
  const rq = ACCESS_REQS.find(r => r.id === reqId)
  if (!rq) return 'That request is gone'
  const notHis = requestNotHis(rq)
  if (notHis) return notHis
  return commitIntent('access.decline', null, () => writeReqs(ACCESS_REQS.filter(r => r.id !== reqId)))
}
/* (setGuestView — the Admin "Guest view" switch's door — went with the guest view, D2239) */

/* a person signed in but on no list asks for access (D204) — ONCE, as himself: the
   sign-in name comes from the session, never from a typed box. He gives what the admin's
   New person form asks ([ACCOUNTS-NEW-PERSON], D214): the displayed callsign/name (D222),
   initials (asked, never required — D225), pilot / WSO / personnel (D220), CAT — refused
   with its reason when a pick is missing or the name is over 14 letters (D226). Never
   whether a callsign is taken: a person not yet let in may not read the roster. */
/* `unit` — the squadron he asks to join (§5, picture 4: asked first on the card); none named, the boot squadron's, as a
   request of before §5 reads */
export function requestAccess(npIn: NewPerson, unit: string = bootRequestUnit()): string | null {
  if (!mayRequestAccess()) return 'You cannot ask for access from here'
  if (!unitById(unit)) return 'That did not save'
  const name = normName(SESSION && SESSION.name)
  if (!name) return 'Sign in first'
  if (accountByName(name)) return 'This sign-in already has an account — sign out and in again'
  if (requestByName(name)) return 'You have already asked — an admin will answer it'
  const bad = newPersonProblem(npIn, { roster: false })
  if (bad) return bad
  const np = tidyPerson(npIn)
  return commitIntent('access.request', { owner: name }, () =>
    writeReqs([...ACCESS_REQS, {
      id: 'rq' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name,
      cs: np.cs, ini: np.ini, seat: np.seat, cat: np.cat, at: Date.now(), seenBy: [], unit,
    }]))
}

/* ---- A DELETE TAKES HIS ACCOUNT ([POST-OUT-OUTCOMES], D280, D285, D287) ----
   "Delete account" — for a man who leaves flying for good, his account AND his person go (D287; the person is kept
   underneath as a hidden mark, D290 — state/person-delete.ts). These two are the account half, read and written by that
   one command. `deleteAccountProblem` — the refusals, in the app's words: not his own account (an admin never changes
   his own — the D166 guard), and never the last admin who can sign in (ADMIN_LOCK — the same body the lock-out guard
   reads). `dropAccountOfPid` — the mutation alone, INSIDE the delete's command (it enlists the settings store): his
   account removed, and a request waiting under his sign-in name answered with it. */
export function deleteAccountProblem(pid: string): string | null {
  /* a master's sentence FIRST, whoever asks — another squadron's admin, his own squadron's, the master himself: it is the
     reason that holds whatever else changes (the second fix read, 18 Nov 26 — Astra 6: Kestrel heard "He is 142's…",
     Saber "your own account", before it) */
  const master = masterDeleteProblem(pid)
  if (master) return master
  const a = accountOfPid(pid)
  if (a && ownAccount(a)) return "You can't delete your own account — ask another admin"
  if (me() != null && pid === me()) return "You can't delete yourself — ask another admin"
  const other = otherSquadronProblem(pid)
  if (other) return other
  return lockProblem(ACCOUNTS_LIST.filter(x => x.pid !== pid))
}
/* THE POSTING'S SUSPENSION ([POST-OUT-OUTCOMES], D280): the overseas outcome suspends his account on the date — never
   the last admin who can sign in ('lock': the pass skips it and says so); 'none' when there is no account or it is
   already suspended. Mutations only — INSIDE the posting pass's command (it enlisted the settings store). */
export function suspendForPosting(pid: string): 'done' | 'none' | 'lock' {
  const a = accountOfPid(pid)
  if (!a || !a.on) return 'none'
  const list = ACCOUNTS_LIST.map(x => (x.id === a.id ? { ...x, on: false, offBy: 'po' as const } : x))
  if (postingLock(list)) return 'lock'
  writeAccounts(list)
  return 'done'
}
/* THE POSTING'S LAST-ADMIN LOCK, ON EVERY DATE (fix read 3, Astra's 1 — D2184 Q10, D306): the posting pass is the app
   acting, which the commit gate's own check (perms.ts lastAdminViolation, G3) used to pass over, and its preflight read
   today alone and counted an ARCHIVED admin as one who can sign in — so an Overseas Sqn posting of 149's admin ran the
   day before another 149 admin's saved move to 142, leaving 149 with none from the move on; and an archived admin (who
   cannot sign in) was counted as the one left. The same calculation as the gate's now: `list` — the accounts the step
   would leave; a squadron that has an admin at home on a date who can sign in (an account on, a man on the roster —
   never deleted, a placeholder or ARCHIVED) must still have one after, on today and on every saved home row's date from
   today on. The archived man's account itself stays as it is, loadable for his Restore — only "can sign in" leaves him
   out. 'app' for the whole app's last admin; else the squadron (and its date) left without one; null when none is. */
/* (one body with every door and the gate since the reshape plan §5.2, Piece C — state/lastadmin.ts) */
function postingLock(list: readonly any[]): LockBreach | null {
  return lockOf({ list })
}
/* he is back (Restore, Undo post out) or the posting no longer suspends him today: enable the account the POSTING
   suspended — never one suspended by hand. True when it was enabled. */
export function enableAfterPosting(pid: string): boolean {
  const a = accountOfPid(pid)
  if (!a || a.on || a.offBy !== 'po') return false
  writeAccounts(ACCOUNTS_LIST.map(x => (x.id === a.id ? { id: x.id, name: x.name, role: x.role, pid: x.pid, on: true, ...(x.seenFrom ? { seenFrom: x.seenFrom } : {}), ...(x.createdAt != null ? { createdAt: x.createdAt } : {}), ...masterOf(x) } : x)))
  return true
}
/* [ONE-DOOR] (owner D310, D322, 27 Sep 26): ARCHIVE suspends his sign-in — as a hand suspension (no mark: Restore
   enables whatever suspended it, D322 — round 1, Fable F10); 'lock' when it would leave no admin able to sign in (the
   Archive is then refused whole, before anything is written — D306's rule). RESTORE enables it, whatever suspended it.
   Mutations only — INSIDE the Archive / Restore command (it enlisted the settings store). */
export function suspendForArchive(pid: string): 'done' | 'none' | 'lock' {
  const a = accountOfPid(pid)
  if (!a || !a.on) return 'none'
  const list = ACCOUNTS_LIST.map(x => (x.id === a.id ? { id: x.id, name: x.name, role: x.role, pid: x.pid, on: false, ...(x.seenFrom ? { seenFrom: x.seenFrom } : {}), ...(x.createdAt != null ? { createdAt: x.createdAt } : {}), ...masterOf(x) } : x))
  if (lockProblem(list)) return 'lock'
  writeAccounts(list)
  return 'done'
}
/* ARCHIVED OR POSTED OVERSEAS, HIS VIEW AND PLAN END (his D2311 — batch 1's second half, plan §4 item 8, R-O1, R-A4):
   every right his sign-in holds today in another squadron is dropped INSIDE the archive's own command — Archive on Admin →
   Users, an Overseas Sqn posting run at once or by the pass — even where his account was already suspended by hand (the
   suspension helpers above return early there). Restore does not put them back; a hand Suspend leaves them. The commit
   gate lets these removals through only where the same command archives that account's man (perms.ts
   personArchivedHere, and the pass's own rule in postingPassViolation). Mutations only. */
export function endRightsOfArchived(pid: string): void {
  const a = accountOfPid(pid)
  if (!a) return
  const today = todayIso(), acct = levelAcct(a)
  const ids = unitRows().grants.filter(g => g.account === a.id && grantOfOn(acct, g.unit, today)?.id === g.id).map(g => g.id)
  if (ids.length) dropGrantRows(ids)
}
export function enableForRestore(pid: string): boolean {
  const a = accountOfPid(pid)
  if (!a || a.on) return false
  writeAccounts(ACCOUNTS_LIST.map(x => (x.id === a.id ? { id: x.id, name: x.name, role: x.role, pid: x.pid, on: true, ...(x.seenFrom ? { seenFrom: x.seenFrom } : {}), ...(x.createdAt != null ? { createdAt: x.createdAt } : {}), ...masterOf(x) } : x)))
  return true
}
/* HIS WELCOME NOTE SEEN ([ONE-DOOR], D305): the signed-in man clears his OWN `back` — the `person.backSeen` command,
   own row required (perms.ts; ownershipViolation lets a member change only his own Person). Nothing when there is
   nothing to clear. */
export function markBackSeen(): string | null {
  const id = me()
  const p = id != null ? (PEOPLE as any)[id] : null
  if (!p || !p.back) return null
  return saidOf(commitPeopleIntent('person.backSeen', { owner: id }, () => { delete (PEOPLE as any)[id!].back }))
}
/* A SESSION THAT HAS LAPSED ([ONE-DOOR] round 1 — Fable F8 / Astra 4, the agent's call on the look card): the signed-in
   account is suspended, or its person archived or deleted, since he signed in (a posting's date came, an admin acted in
   another session at the database step). The App then turns the session off (the "Your access is suspended" screen)
   on its next repaint, so no write of his goes through. A session with no account behind it (the localhost probe
   bridge, a headless test) never lapses. */
export function sessionLapsed(): boolean { return sessionNow() !== undefined }
/* WHAT THE SIGNED-IN SESSION SHOULD NOW BE — undefined when it stands. Turned OFF when his account is suspended, his
   person archived or deleted — or, for a session made from an ACCOUNT (it carries `acct`), when that account is gone
   (deleted by another admin, or by a Delete posting on its date — the final code read, Astra 1, 27 Sep 26: this said
   "fine" for a missing account). Made AGAIN from the account as it now stands when another admin changed its role or
   the person it belongs to (Astra 1: a demoted admin kept his admin session) — he stays signed in, with what his account
   now gives. The admin's own member view (D292) is not a change: `acct` is still the account's role. A session with
   no `acct` (the localhost probe bridge, a headless test) has no account to lose and never lapses on that count. */
export function sessionNow(): any {
  const r = SESSION && SESSION.role
  if (r !== 'admin' && r !== 'main' && r !== 'member') return undefined
  const off = () => sessionFor({ kind: 'off', name: String(SESSION.name || '') } as any)
  const a = accountById(SESSION.user)
  if (!a) return SESSION.acct ? off() : undefined
  const p = (PEOPLE as any)[a.pid]
  if (!a.on || !p || p.archived || p.deleted) return off()
  /* (the Power Apps build's sign-in turns away an account linked to another person than its own — the hosting trial's
     contract (b), powerapps/signin.ts — so a relink while he is in the app turns his session off too, never makes it
     again as the other person: T2's code read, 7 Dec 26, Fable F2) */
  if (import.meta.env.MODE === 'powerapps' && a.pid !== SESSION.pid) return off()
  /* (the role his account gives today — K3: his move day come, an admin's session is made again as a member's) */
  if (SESSION.acct && ((adminNow(a) ? 'admin' : 'main') !== SESSION.acct || a.pid !== SESSION.pid)) return sessionFor({ kind: 'ok', account: a } as any)
  return undefined
}
export const accountSuspendedByPosting = (pid: string): boolean => { const a = accountOfPid(pid); return !!a && !a.on && a.offBy === 'po' }
/* would removing or suspending this person's account leave no admin who can sign in? (the posting pass's own check —
   it is not a person acting, so "yourself" never applies there) */
export function lastAdminIfGone(pid: string): string | null {
  const lock = postingLock(ACCOUNTS_LIST.filter(x => x.pid !== pid))
  return lock ? lockWords(lock) : null
}
/* WHICH LOCK HOLDS HIM — for the doors that word the lock their own way (a posting that waits, Archive): the squadron
   whose last admin he is, or 'app' for the whole app's last admin who can sign in, or null. Removing one man's account
   can leave only HIS squadron without an admin of its own, so the squadron named is his (the fix read, 18 Nov 26 —
   Opus 5: those doors still said "the last admin who can sign in" while 142 had three) */
export function lastAdminLock(pid: string): { num: string } | 'app' | null {
  /* (the squadron named is the one the lock found — on a later date it can be the squadron he is at home in then: fix
     read 3, Astra's 1) */
  const lock = postingLock(ACCOUNTS_LIST.filter(x => x.pid !== pid))
  if (!lock) return null
  if (lock === 'app') return 'app'
  return { num: String(unitById(lock.unit)?.num ?? lock.unit) }
}
/* THE LOCK FOR A MOVE OF SQUADRON (the second fix read — Astra 1, security H3: the master moving Kestrel, 149's only
   admin, to 142 from tomorrow left 149 with none) — since the reshape plan §5.2 (Piece C) units.ts setHome hands its
   draft rows to lockProblemFor above, the one body, every date judged. */
/* A MASTER IS NEVER DELETED (the fix read, 18 Nov 26 — Opus 1): the master mark changes only by its own command (D2191;
   perms.ts unitRowViolation), so a delete that takes a master's account away is refused at the commit gate whatever
   door made it. Said first, in words, by every delete door — Admin → Users and a posting's Delete — so a posting's Delete
   for him waits on its date (it used to be refused whole there, holding every other posting of that day back). */
export function masterDeleteProblem(pid: string): string | null {
  const a = accountOfPid(pid)
  return a && a.master ? `${accountCallsign(a)} is a master admin, so he can't be deleted` : null
}
/* ONLY A MASTER ADMIN CHANGES A MASTER ADMIN'S ACCOUNT (his D2205, 18 Nov 26 — the second fix read's security H4: a plain
   admin could suspend, demote, rename or archive Saber). Said first by the doors that change his account or what makes
   it — Suspend / Enable, role and sign-in name, his callsign, Archive, Restore — in the words the master mark's own door
   already says; the commit gate holds the same for every door (perms.ts accountShapeAndMasterViolation, G1). The rest of
   his Quals row stays any admin of his squadron's (D218). No session or a master signed in: nothing to say. */
export function masterChangeProblem(pid: string): string | null {
  const a = accountOfPid(pid)
  if (!a || !a.master) return null
  const mine = SESSION ? accountById(SESSION.user) : undefined
  return mine && mine.master ? null : MASTER_ONLY_WORDS
}
export const MASTER_ONLY_WORDS = 'Only a master admin can do that'
export function dropAccountOfPid(pid: string): void {
  const a = accountOfPid(pid)
  if (!a) return
  /* his rights in other squadrons go with his sign-in, in this same command (fix read 11, fault E) */
  dropGrantsOfAccount(a.id)
  writeAccounts(ACCOUNTS_LIST.filter(x => x.id !== a.id))
  if (requestByName(a.name)) writeReqs(ACCESS_REQS.filter(r => r.name !== a.name))
  /* his own bell's row goes with his account (AccessRequestSeen, removed with its User — R3-04) */
  if (store.get(REQSEEN_PFX + a.id, null) != null) store.set(REQSEEN_PFX + a.id, null)
}

/* ---- WHAT THE ACCOUNTS AND REQUESTS WOULD BE AFTER A RESTORE ([DB-READINESS] group A, phase 4.4) ----
   A step that touched accounts holds one change per ROW it wrote (`settings/account:<id>`, `settings/accessreq:<id>`).
   The candidate a restore would leave is what is stored now with those rows put back or removed — read the way the
   loader reads it (readAccounts), and, when it would leave NO account row at all, the seeded list, as the loader does.
   Null when the changes touch none of them. Read by the Undo's rules (roster-restore.ts), its words (undo/describe.ts)
   and the delete's guard (person-delete.ts) — one body, so the three can never read a candidate differently. */
const rowChanges = (changes: readonly any[] | null | undefined, pfx: string) =>
  (changes || []).filter(ch => ch && ch.collection === 'settings' && typeof ch.id === 'string' && ch.id.startsWith(pfx))
export function accountsAfter(changes: readonly any[] | null | undefined): any[] | null {
  const mine = rowChanges(changes, ACCOUNT_PFX)
  if (!mine.length) return null
  const rows = rowsOf(ACCOUNT_PFX)
  for (const ch of mine) { const id = ch.id.slice(ACCOUNT_PFX.length); if (ch.op === 'delete' || ch.after == null) rows.delete(id); else rows.set(id, ch.after) }
  return rows.size ? [...rows.values()] : seedAccounts()
}
export function requestsAfter(changes: readonly any[] | null | undefined): any[] | null {
  const mine = rowChanges(changes, REQ_PFX)
  if (!mine.length) return null
  const rows = rowsOf(REQ_PFX)
  for (const ch of mine) { const id = ch.id.slice(REQ_PFX.length); if (ch.op === 'delete' || ch.after == null) rows.delete(id); else rows.set(id, ch.after) }
  return [...rows.values()]
}
/* the account an account row's image names, before a step — an unsaved seeded account (no row yet) reads as the seed */
/* a seeded account as its row would store it, or null (state/undo-wire.ts asRead) */
export const seedAccountRow = (id: string): any => { const a = SEEDS_ON ? SEED.find(x => x.id === id) : null; return a ? accountRow(a) : null }
export const accountBefore = (id: string, image: any): any => image ?? (SEEDS_ON ? SEED.find(a => a.id === id) : null) ?? null

/* NO RIGHT STANDS ON A MASTER ADMIN'S ACCOUNT AFTER A RESTORE (§15 D14 — the fix read's A1): an Undo of a right taken
   away, or a Redo of one given, after another master admin made that man one since, would put the right back hidden under
   "Full access" — back again the day the mark comes off; and an Undo of the mark taken off, or a Redo of it given, after
   someone gave him a right since, would hide that right the same way. The account such a restore would leave a right
   holding on, with that right's id, or null. The Undo refuses it naming whoever wrote what blocks it — the right, or the
   mark (D148 — state/undo-wire.ts masterRightRefusal, the fix reads' A4 and their third round); the gate refuses the same
   (perms.ts unitRowViolation). */
export function masterRightLeft(list: readonly any[], rows: UnitRows): { account: string; grant: string } | null {
  const today = todayIso()
  for (const a of list) {
    if (!a || a.master !== true) continue
    const h = { id: String(a.id), pid: String(a.pid), pidFrom: a.pidFrom }
    const g = rows.grants.find(x => x.account === a.id && grantRowHolds(h, x, today, rows))
    if (g) return { account: String(a.id), grant: String(g.id) }
  }
  return null
}

/* …AND NO PLAN STANDS ON A MEMBER'S SIGN-IN (his D2250: a Plan is an admin's): the Plans held today by one who is no admin. A View is anyone's. Read by
   the Undo (state/undo-wire.ts unborne), so a refusal the commit gate would make is known before the page moves. */
export function plansOnMembers(list: readonly any[], rows: UnitRows): Set<string> {
  const today = todayIso(), left = new Set<string>()
  for (const a of list) {
    if (!a || a.role === 'admin') continue
    const h = { id: String(a.id), pid: String(a.pid), pidFrom: a.pidFrom }
    for (const g of rows.grants) if (g.account === a.id && g.level === 'admin' && grantRowHolds(h, g, today, rows)) left.add(String(g.id))
  }
  return left
}

/* ---- WHAT AN UNDO OR REDO MAY PUT BACK ON THE ACCOUNTS (the change-recording re-test B5, 28 Sep 26) ----
   Once the one Undo takes settings steps ([UNDO-ROSTER-SETTINGS]), an account change taken back or redone must obey the
   SAME guards the write path does — never accountsLoad's forgiving repair, which would quietly drop a duplicate or re-add
   the seed admin and hide a lock-out until the database step (Astra's red team 2, Fable S21). Asked over the WHOLE
   candidate (the stored images the restore would write, over the roster as it would then stand — `people`), before the
   view moves and again inside the restore itself (undo/timeline.ts applyRestore). A sentence, or null.
   `next` — the accounts list the restore would leave (null: unchanged); `reqs` — the access requests it would leave. */
/* (`rows` — the unit rows the restore would leave, when it changes any: the lock judges them, as the gate does) */
export function accountsRestoreProblem(next: any[] | null, reqs: any[] | null, people: Record<string, any>, rows?: UnitRows, rowsChange = false): string | null {
  const list: any[] = next ?? ACCOUNTS_LIST
  /* at least one admin who can sign in, and one of each squadron (ADMIN_LOCK — the write path's own guard). Asked when
     the restore changes an account OR a squadron row (`rowsChange` — a move, a right given, lowered or taken away: fix
     read 2 — such a step changes no account, so the lock was never asked and the gate's refusal reached him as the
     generic words, D2184 Q10). Asked first, as the doors ask it. */
  if (next || rowsChange) {
    const locked = lockProblem(list, pid => people[pid], rows)
    if (locked) return locked
  }
  if (next) {
    const ids = new Set<string>(), names = new Set<string>(), pids = new Set<string>()
    for (const a of list) {
      if (!a || typeof a.id !== 'string') return 'That would leave an account unreadable — it can’t be undone now.'
      const nm = normName(a.name)
      if (names.has(nm)) return `That would give the sign-in name ${nm} two accounts — it can’t be undone now.`
      if (pids.has(a.pid)) return `That would give ${people[a.pid]?.cs || 'one person'} two accounts — it can’t be undone now.`
      ids.add(a.id); names.add(nm); pids.add(a.pid)
      /* an account for someone no longer on the roster (a deleted man is kept dead elsewhere — person-delete.ts) */
      if (!people[a.pid] || people[a.pid].special) return 'That account’s person is no longer on the roster — it can’t be undone now.'
      /* D322: an archived man's sign-in stays suspended — Restore brings it back with him, never Undo */
      const live = ACCOUNTS_LIST.find(x => x.id === a.id)
      const p = people[a.pid]
      if (a.on !== false && p.archived && !p.deleted && !(live && live.on)) return `${p.cs} is archived — restore him on Admin → Users first`
    }
    /* never the signed-in person's own account (the D166 guard — every field he would sign in with: Astra's red team 2) */
    const mine = ACCOUNTS_LIST.find(ownAccount)
    if (mine) {
      const there = list.find(a => a.id === mine.id) || list.find(a => a.pid === mine.pid)
      const same = there && normName(there.name) === mine.name && there.role === mine.role && there.pid === mine.pid && (there.on !== false) === mine.on
        && !!there.master === !!mine.master   // the master mark too (step 1): never his own, by any door
      if (!same) return "You can't change your own account — ask another admin"
    }
  }
  /* a request waiting under a name that has an account is answered — a restore never puts one back (Fable's red team 11:
     the loader would drop it in memory while the stored list kept it, record and screen disagreeing) */
  if (reqs) for (const r of reqs) {
    const nm = normName(r && r.name)
    if (nm && list.some(a => normName(a.name) === nm)) return `${nm} already has an account`
  }
  return null
}

/* ---- THE FIRST ADMIN OF A SHARED STORE ([DB-READINESS] group A, phase 5.4 — P0-BOOTSTRAP) ----
   The account row src/boot.ts writes at a shared store's first boot, beside his person and the "started" stamp, in the
   boot's one saved group: an admin, on, tied to his person, the history's start as its `seenFrom` (nothing before him
   is news to him) and its `createdAt`. The key and the stored image, exactly as every other account row. */
export function firstAdminRow(nameIn: any, pid: string, master = false): [string, any] {
  const a: Account = { id: newAccountId(), name: normName(nameIn), role: 'admin', pid, on: true, ...newAccountStamp(), ...(master ? { master: true as const } : {}) }
  return [ACCOUNT_PFX + a.id, accountRow(a)]
}
/* the stored account rows that hold a sign-in name — read straight from the store (the boot asks before the accounts
   are loaded) */
export function storedAccountNamed(nameIn: any): boolean {
  const name = normName(nameIn)
  for (const v of rowsOf(ACCOUNT_PFX).values()) if (v && normName(v.name) === name) return true
  return false
}

/* ---- A NEW PERSON WITH HIS ACCOUNT, IN ONE STEP ([ACCOUNTS-NEW-PERSON], D214, D217) ----
   Admin → Users' "New person": the person (the one add, roster-add.ts) and his account are
   ONE command over the people and settings stores — both made or neither (a refusal inside
   rolls both back and still says why). A blank sign-in makes a roster-only person (D217 —
   someone who will not use the app): the people command alone. */
/* `postIn` — his post-in date (D308, [ONE-DOOR]): written on the war in the same command (HOOKS.warPostIn) */
/* `unit` — his home squadron (Add a person's "Home squadron", batch 1's second half §4 item 7 — R-A3): his home row and
   his first stint both that squadron's, in this one command (roster-add.ts newHomeProblem; leavewar/sync.ts postInNewPerson) */
export function addPersonAndAccount(nameIn: any, np: NewPerson, role: AccountRole, postIn?: string, unit?: string): string | null {
  const name = normName(nameIn)
  if (!name) return addRosterPerson(np, postIn, unit)
  if (!mayManageAccounts() || !mayManageRoster()) return notAdminAddWords(true)
  const bad = newHomeProblem(unit, notAdminAddWords(true)) || requestNotHis(requestByName(name)) || nameProblem(name) || newPersonProblem(np) || (isAccountRole(role) ? null : 'Pick member or admin')
    || (postIn !== undefined ? postInProblem(postIn) : null)
    /* (Q8 — D2730, D2806: added as an admin only by one who may make an admin of the squadron his home will be — the one
       named, else the page's, as putNewHome writes it) */
    || (role === 'admin' ? makeAdminProblem(unit ?? pageUnit('own')) : null)
  if (bad) return bad
  return saidOf(commitPeopleSettingsIntent('account.addNew', null, txn => {
    const was = accessWas()
    const pid = putNewPerson(np)
    /* his home unit, in the same command — the adder's own by default (D2094); written BEFORE the war's post-in, which
       finds him in the projection of the war's own squadron (the second fix read, 18 Nov 26 — Astra 4) */
    putNewHome(pid, me(), unit)
    if (postIn !== undefined) HOOKS.warPostIn(txn, pid, postIn)
    writeAccounts([...ACCOUNTS_LIST, { id: newAccountId(), name, role, pid, on: true, ...newAccountStamp() }])
    if (requestByName(name)) writeReqs(ACCESS_REQS.filter(r => r.name !== name))
    tellAccess(txn, was)   // made an admin, he is told who made him one — his D3328 (a member's sign-in tells nothing)
  }))
}
/* approving with New person: the person from what he gave, with the admin's corrections,
   his account, and the request answered — one command */
/* the new man is the squadron's he asked to join (§5 — `putNewHome(pid, rq.unit)`), his first stint in its war */
export function approveRequestNew(reqId: string, np: NewPerson, role: AccountRole, postIn?: string): string | null {
  if (!mayManageAccounts() || !mayManageRoster()) return 'Only an admin can approve a request'
  const rq = ACCESS_REQS.find(r => r.id === reqId)
  if (!rq) return 'That request is gone'
  const notHis = requestNotHis(rq)
  if (notHis) return notHis
  const unit = rq.unit
  const bad = nameProblem(rq.name) || newPersonProblem(np) || (isAccountRole(role) ? null : 'Pick member or admin')
    || (postIn !== undefined ? postInProblem(postIn) : null)
    /* (Q8 — D2730, D2806: as approveRequest — the squadron he asked to join) */
    || (role === 'admin' ? makeAdminProblem(unit) : null)
  if (bad) return bad
  return saidOf(commitPeopleSettingsIntent('access.approveNew', null, txn => {
    const was = accessWas()
    const pid = putNewPerson(np)
    putNewHome(pid, me(), unit)   // his home unit, before the war's post-in (Astra 4) — the squadron he asked to join (§5)
    if (postIn !== undefined) HOOKS.warPostIn(txn, pid, postIn)
    writeAccounts([...ACCOUNTS_LIST, { id: newAccountId(), name: rq.name, role, pid, on: true, ...newAccountStamp() }])
    writeReqs(ACCESS_REQS.filter(r => r.id !== reqId))
    tellAccess(txn, was)   // (as addPersonAndAccount — D3328)
  }))
}

/* ---- THE ADMINS' BELL (D216, D227): each admin's own "seen" ----
   The signed-in admin's ACCOUNT — on, an admin, his person on the roster — or null: the
   localhost probe bridge can make a session's role "admin" with no admin account behind
   it, and a headless test has no session; neither is anybody's bell (Astra's plan read 6,
   Fable's F12). */
export function currentAdminAccountId(): string | null {
  if (!SESSION || !isAdmin()) return null
  const a = accountById(SESSION.user)
  return a && a.on && isAdminAccount(a) && personOk(a.pid) ? a.id : null
}
export function unseenRequests(): AccessRequest[] {
  const id = currentAdminAccountId()
  return id ? requestsFor(accountById(id)).filter(r => !r.seenBy.includes(id)) : []
}
/* what lights the bell for access: an admin with a request he has not had on screen */
export const accessAlert = (): boolean => unseenRequests().length > 0
/* the waiting list was on screen for this admin (Admin → Users — on a phone, drilled in):
   ONE command marking every waiting request seen by him; nothing when nothing is new */
/* (since §5 — R-O9, R-A8: the requests SHOWN, the page's squadron's Waiting list, merged with the ones he had already
   seen that still wait — never the whole list, so opening 142's leaves 149's new) */
export function markRequestsSeen(shownIds?: string[]): string | null {
  const id = currentAdminAccountId()
  if (!id) return null
  const shown = new Set(shownIds ?? waitingHere().map(r => r.id))
  const fresh = unseenRequests().filter(r => shown.has(r.id))
  if (!fresh.length) return null
  /* his OWN row only — the requests waiting now (one he saw that has since gone is no longer kept) */
  const seen = ACCESS_REQS.filter(r => r.seenBy.includes(id) || shown.has(r.id)).map(r => r.id)
  const now = new Set(seen)
  return commitIntent('access.seen', { owner: me() }, () => {
    store.set(REQSEEN_PFX + id, { userId: id, seenRequestIds: seen })
    ACCESS_REQS = ACCESS_REQS.map(r => r.seenBy.includes(id) || !now.has(r.id) ? r : { ...r, seenBy: [...r.seenBy, id] })
  })
}
