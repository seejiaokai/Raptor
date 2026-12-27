/* ADMIN → USERS — THE FILTER AND THE OTHER SQUADRONS' FOLDED GROUPS (batch 1's second half §4 items 1–2; his D2335,
   D2307 — one Filter button by the search, tick groups; D2306 — the Role tick "Plans 149"; D322 — rows only hidden, A
   to Z kept; the drawings docs/mock/2026-11-22-msq-b1-screens/img/nfa–nfd, n1c0; S2's step U3 — his D2629, D2652 N13 c,
   D2654 E8, the drawings docs/mock/2026-11-25-msq-pick-guard-q3/drawn/s2-21-*, u6-*-folded). Pure reads, no screen:
   ui/UsersPanel.tsx draws what this answers.

   - Seat, CAT, Role: several ticks in one group mean any of them; the groups combine (all of them).
     Seat — Pilots, WSOs, Personnel (the row's own words, UsersPanel seatText). CAT — the CATs held by everyone the
     filter governs, the folded groups' men included, whether a group is open or not (the U3 brief's decision 14 — Astra
     7). Role — by his account, as his row's badge reads it (accounts.ts isAdminAccount): "Member" a sign-in that is not
     an admin's; "Admin" an admin who is not a master admin (the drawing's one role each — Saber shows under "Master
     admin"); "Plans 149" a man of another squadron holding Plan of the page's squadron that day (R-O4 — since U5's Pass
     B1 the Plan holders "From other squadrons" carries, People holding none: the brief's R3); "Master admin". A man with
     no sign-in holds no role, so a Role tick hides him.
   - THE SQUADRON TICK IS RETIRED (his D2654 E8, narrowing D2270 and D2631): every page shows the squadron in view open
     and each other squadron as one folded group of its live men at the page's foot, for everyone, a master admin too —
     "▸ 142 · 38 people" (D2629, D2652 N13 c), in the one order, his home first, then by number (D2730 Q1). To change
     another squadron's man he picks that squadron (or "Edit on 142 →", D2652 N5). A group's rows are its squadron's live
     men (ui/userslist-model.ts foldsOf), the ticks applied as on the list; its count is the squadron's whole live count,
     kept while searching or ticking (D2652 N13). With it the Archived fold is the page's own squadron's men alone — the
     tick once brought another squadron's archived men into it, with Restore and Delete (the security read of U1,
     finding B).
   - The count on the button: one a tick.
   - The line over the list: "Showing 1 of 61 · Clear" — the rows shown of the rows the list would show with no Seat, CAT
     or Role tick, the page's own list only: the folded groups are counted by neither. */
import { PEOPLE } from '../engine/people'
import { accountOfPid, isAdminAccount, levelAcct } from '../state/accounts'
import { unitById, grantOfOn, homeOn } from '../state/units'
import { inSquadronOrder } from '../state/perms'
import { usersListOf, foldsOf, blockOf } from './userslist-model'
import { postingAheadOf, postedOutStays } from '../leavewar/sync'

export type SeatTick = 'Pilots' | 'WSOs' | 'Personnel'
export type RoleTick = 'member' | 'admin' | 'plans' | 'master'
export interface UsersFilter { seat: SeatTick[]; cat: string[]; role: RoleTick[] }
export const NO_FILTER: UsersFilter = { seat: [], cat: [], role: [] }
export type FilterGroup = keyof UsersFilter

export const SEAT_TICKS: SeatTick[] = ['Pilots', 'WSOs', 'Personnel']
export const ROLE_TICKS: RoleTick[] = ['member', 'admin', 'plans', 'master']
/* the CATs in the drawing's order (IP, IW, A, B, C, OCU), the rest of the app's CATs where they fall */
const CAT_ORDER = ['IP', 'IW', 'IR', 'FI', 'A', 'B', 'C', 'D', 'OCU']

const P = (pid: string): any => (PEOPLE as any)[pid]
const num = (u: string): string => String(unitById(u)?.num ?? u)
const byCs = (x: string, y: string) => String(P(x)?.cs ?? '').localeCompare(String(P(y)?.cs ?? ''))

export const roleWord = (r: RoleTick, unit: string): string =>
  r === 'member' ? 'Member' : r === 'admin' ? 'Admin' : r === 'plans' ? `Plans ${num(unit)}` : 'Master admin'

export function seatOf(pid: string): SeatTick {
  const p = P(pid)
  return p && (p.pers || p.seat === 'GND') ? 'Personnel' : p && p.seat === 'FCP' ? 'Pilots' : 'WSOs'
}
const catOf = (pid: string): string | null => (seatOf(pid) === 'Personnel' ? null : (P(pid)?.q ? String(P(pid).q) : null))
function rolesOf(pid: string, unit: string, iso: string): RoleTick[] {
  const a = accountOfPid(pid)
  if (!a) return []
  const out: RoleTick[] = []
  if (a.master) out.push('master')
  else if (isAdminAccount(a)) out.push('admin')
  else out.push('member')
  if (homeOn(pid, iso) !== unit && grantOfOn(levelAcct(a), unit, iso)?.level === 'admin') out.push('plans')
  return out
}

/* does this man pass the Seat, CAT and Role ticks (`unit` — the page's squadron, whose Plan "Plans 149" asks)? */
export function keeps(f: UsersFilter, pid: string, unit: string, iso: string): boolean {
  if (f.seat.length && !f.seat.includes(seatOf(pid))) return false
  if (f.cat.length && !f.cat.includes(catOf(pid) ?? '')) return false
  const want = new Set(f.role)
  if (want.size && !rolesOf(pid, unit, iso).some(r => want.has(r))) return false
  return true
}
/* the button's count (D2335 "a set filter lights the button with its count") */
export function filterCount(f: UsersFilter): number {
  return f.seat.length + f.cat.length + f.role.length
}
export const toggleTick = (f: UsersFilter, g: FilterGroup, v: string): UsersFilter => {
  const on = (f[g] as string[]).includes(v)
  return { ...f, [g]: on ? (f[g] as string[]).filter(x => x !== v) : [...(f[g] as string[]), v] }
}

/* (the page's own group — a heading of its own went with the Squadron tick, D2654 E8: "People · N" heads it) */
export interface UsersGroup { unit: string; rows: string[] }
/* one other squadron's folded group: `head` its words after the arrow the page draws ("142 · 38 people", "150 · 1
   person" — W6.folded, the words review §2); `count` its live count; `rows` its live men the search and ticks keep, A to
   Z — while a search is typed, less the men "From other squadrons" shows (shown once — U5's Pass B2, R6); `matched` — a search is typed and the group holds a row it found (the page draws such a group open on its
   matches, D2647's reading; one whose matches the ticks all hide has nothing to show, so is not matched) */
export interface UsersFold { unit: string; head: string; count: number; rows: string[]; matched: boolean; parts: FoldParts | null }
/* …AND, OPENED, LAID OUT AS THAT SQUADRON'S OWN PAGE IS (his D3166, 3 Dec 26 — card 84's A, narrowing D3128's one list):
   `people`, `outgoing` and `incoming` — the same rows as `rows`, split by the own page's one rule (movingOf, below):
   People A to Z, the men leaving and the men joining each by date, soonest first; each `count` its whole count, the
   search and the ticks aside, as the own page's headings count. null — one list, no small headings — where nobody of the
   squadron is leaving or joining. */
export interface FoldPart { rows: string[]; count: number }
export interface FoldParts { people: FoldPart; outgoing: FoldPart; incoming: FoldPart }
/* THE PAGE'S ONE ORDERED LIST OF GROUPS (S2's step U4 — his D2647, D2650, D2652 N13; his answers D3092–D3095 of 30 Nov
   26; the brief docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md §3 R1–R5, §5 Pass A): the one answer the page
   draws, U5 fills and U6's jumps read. Top to bottom: Waiting, People, the Archived fold, U5's places (Outgoing and
   Incoming — entered by U5's Pass C; "From other squadrons" and its "View only", `parent` 'others' — entered by U5's
   Pass B1; placesOf below), then each other squadron's fold in the one order (D2730 Q1). For each:
   - `onPage` — would it be drawn with no search: Waiting and People always; the Archived fold while an archived man of
     the page passes the ticks (`archivedAll` — today's rule, the orchestrator's answer 2 of U4's Pass 0); a squadron's
     fold while it has anyone live (U3's decision 4); U5's places as placesOf answers them;
   - `rows` — its matching rows, the search and the ticks applied, WHATEVER ITS FOLD STATE (F4): the very list it draws
     when open, through usersListOf's one matcher (R5, D2730 Q9 — never a second match, so a heading can never give back
     a sign-in another squadron's short row hides). Waiting's requests are not the model's: none here;
   - `shows` — with no search, `onPage`; while a search is typed (his D2647: "a group with no match hides"), `onPage` and
     a matching row — except Waiting, which the search never filters: shown while anyone is waiting (his D3092). By his
     D3092–D3095 this holds whatever else stands on the page: requests waiting, an archived man (D3093), a Filter tick
     (D3094), the Add form open (D3095) — the brief's "drawn case" is simply "a search is typed";
   - `open` — whether its contents are drawn: Waiting and People always (never folds); a fold by FoldChoices below;
   - `count` — its whole count, the same with or without a search (D2652 N13 j): the requests waiting, "People · 10"
     (since U5's Pass C less the men under Outgoing and Incoming — his D3081),
     "Archived · N" (the ticks applied, as its button reads today), "▸ 142 · 38 people". */
export type GroupKey = 'waiting' | 'people' | 'archived' | 'outgoing' | 'incoming' | 'others' | 'viewonly' | `sqn:${string}`
/* (`parent` — the group a fold sits inside: "View only" is the block's, 'others' — so U6 never draws a jump for it, and
   whatever holds or opens it holds or opens the block too) */
export interface PageGroup { key: GroupKey; onPage: boolean; rows: string[]; shows: boolean; open: boolean; count: number; parent?: GroupKey }
/* HIS FOLDS (U3's two layers, the Archived fold's with them — R3a, A5): `tap` his choice with no search, kept while the
   page is mounted; `q` his presses during the search as it stands, let go when it changes. Keyed by a squadron's id for
   its fold (as the page's Folds are), and ARCHIVED for the Archived fold. A fold is open: the one holding his open row
   (`held` — never folded by the search, the orchestrator's decision 3, narrowing U3's decision 3); else while a search
   is typed, his press during it, or — none — a match in it or his tap; else his tap. So clearing the search puts every
   fold back as he left it (§19.12, V35), the Archived fold included (A5). A fold with no match is not shown while the
   search is typed, whatever this says (`shows`).
   S2's step U5 (its brief's decision 5; his D2650, D3086): the same one rule for its four folds, each with a default —
   Outgoing, Incoming and "From other squadrons" open until he folds them (D2650), "View only" closed (D2652 N3 c), as
   the Archived fold and the squadrons' folds are; a default is read only where he has made no choice (`??`), so every
   tap he makes is kept. A folded heading opens on a match while a search is typed and folds back on clearing (his
   D3086 — the page's one fold rule). "View only" sits inside the block: a row held in it holds the block open too
   (FOLD_PARENT — the model derives the parent; `held` stays one key). Their keys can never be a squadron's id (a
   squadron's id is 'u…', units.ts addUnit). */
export interface FoldChoices { tap: Record<string, boolean>; q: Record<string, boolean> }
export const ARCHIVED = 'archived'
export const OUTGOING = 'outgoing'
export const INCOMING = 'incoming'
export const OTHERS = 'others'
export const VIEW_ONLY = 'viewonly'
export const NO_CHOICES: FoldChoices = { tap: {}, q: {} }
const FOLD_PARENT: ReadonlyMap<string, string> = new Map([[VIEW_ONLY, OTHERS]])
/* what the page hands the model of its own state: the requests waiting on its squadron (accounts.ts waitingHere — the
   model stays pure), his folds, and the fold held open on his open row (a squadron's id; ARCHIVED for an archived man's
   open row the Archived fold has been drawn on — UsersPanel's archHeld, U4's fix round 2; People's or none: no fold
   held) */
export interface UsersPage { waiting?: number; folds?: FoldChoices; held?: string | null }
export const foldIsOpen = (at: string, matched: boolean, fo: FoldChoices, searching: boolean, held: string | null, open0 = false): boolean =>
  at === held || (held !== null && FOLD_PARENT.get(held) === at)
    || (searching ? (fo.q[at] ?? (matched || (fo.tap[at] ?? open0))) : (fo.tap[at] ?? open0))
/* the list worked out from what usersView has already read — no second walk, no second match (R5); U5's four places
   (`places` — placesOf's answers) entered in it where the page draws them, so "Nobody matches." and the two rules read
   them (Pass 0's D1: a group joins them in the pass that draws it — "From other squadrons" and its "View only" at Pass
   B1, Outgoing and Incoming at Pass C) */
function pageOrder(
  v: { searching: boolean; rows: string[]; people: number; archived: string[]; archivedAll: number; folds: UsersFold[] }, page: UsersPage,
  places: Places,
): { order: PageGroup[]; nobody: boolean; rules: { a: boolean; b: boolean } } {
  const { searching } = v
  const fo = page.folds ?? NO_CHOICES, held = page.held ?? null, waiting = page.waiting ?? 0
  /* (a group on the page shows with no search; while one is typed, only with a matching row) */
  const shows = (onPage: boolean, rows: string[]) => onPage && (!searching || rows.length > 0)
  const fold = (key: GroupKey, at: string, onPage: boolean, rows: string[], count: number): PageGroup =>
    ({ key, onPage, rows, shows: shows(onPage, rows), open: foldIsOpen(at, searching && rows.length > 0, fo, searching, held), count })
  const order: PageGroup[] = [
    { key: 'waiting', onPage: true, rows: [], shows: !searching || waiting > 0, open: true, count: waiting },
    { key: 'people', onPage: true, rows: v.rows, shows: shows(true, v.rows), open: true, count: v.people },
    fold('archived', ARCHIVED, v.archivedAll > 0, v.archived, v.archivedAll),
    places.outgoing, places.incoming, places.others, places.viewOnly,
    ...v.folds.map(x => fold(`sqn:${x.unit}`, x.unit, true, x.rows, x.count)),
  ]
  /* (the searched groups — every group but Waiting) */
  const searched = order.filter(g => g.key !== 'waiting')
  const nobody = searching && !searched.some(g => g.rows.length > 0)
  const isSqn = (g: PageGroup) => g.key.startsWith('sqn:')
  const b = order.some(g => isSqn(g) && g.shows) && order.some(g => !isSqn(g) && g.key !== 'waiting' && g.shows)
  return { order, nobody, rules: { a: order[0]!.shows, b } }
}
/* THE SAME LIST, WITH THE PAGE'S OWN STATE (U4's Pass B): the page works out where the open row stands from the rows
   (UsersPanel's openPlace) before it knows which fold that holds open, so it asks for the view once and lays its state
   over it here — the one rule above, no second walk of the people and no second match (R5) */
export function withPage(v: UsersView, query: string, page: UsersPage): UsersView {
  const searching = !!String(query ?? '').trim()
  const listed = (g: PageGroup, count = g.count): Listed => ({ rows: g.rows, count })
  const places = placesOf({
    outgoing: listed(v.outgoing), incoming: listed(v.incoming),
    named: listed(v.others, v.others.count - v.viewOnly.count), viewOnly: listed(v.viewOnly),
  }, searching, page)
  return {
    ...v,
    ...pageOrder({ searching, rows: v.groups[0]?.rows ?? [], people: v.people, archived: v.archived, archivedAll: v.archivedAll, folds: v.folds }, page, places),
    ...places,
  }
}
/* U5'S PLACES (S2's step U5, Pass A — its brief's §3 R2, R4, R7; Pass 0's D1): Outgoing, Incoming, "From other
   squadrons" and its "View only", each answered as `order`'s groups are — `onPage`, `rows` (the search and the ticks
   applied, whatever the fold state), `shows`, `open` (the one fold rule, its default open but for "View only"), `count`
   (whole — no search, no tick: D2652 N13 j, and his D3085's "its whole count"). Held on fields of their own on the view,
   and entered in `order` (so in `nobody` and `rules`) by the pass that drew each: the block and "View only" by B1,
   Outgoing and Incoming by C (pageOrder's `places`).
   - Outgoing, Incoming: on the page while anyone is in them (D2652 N13 e — an empty one hidden, heading and all); with
     no search shown even when a tick empties it (his D3085: its heading, its whole count and "Nobody matches.").
   - "From other squadrons": always on the page (N13 e — the heading with no count and its one grey line when nobody);
     `rows` its named rows; it shows while its named rows OR its "View only" rows have a match; its count all of them,
     named and View only (§19.12; j6's "· 4"); a match in "View only" opens it too.
   - "View only": on the page while anyone holds View; its `parent` the block. */
type Listed = { rows: string[]; count: number }
interface Places { outgoing: PageGroup; incoming: PageGroup; others: PageGroup; viewOnly: PageGroup }
function placesOf(l: { outgoing: Listed; incoming: Listed; named: Listed; viewOnly: Listed }, searching: boolean, page: UsersPage): Places {
  const fo = page.folds ?? NO_CHOICES, held = page.held ?? null
  const shows = (onPage: boolean, any: boolean) => onPage && (!searching || any)
  const group = (key: GroupKey, at: string, x: Listed, onPage: boolean, open0: boolean, any = x.rows.length > 0): PageGroup =>
    ({ key, onPage, rows: x.rows, shows: shows(onPage, any), open: foldIsOpen(at, searching && any, fo, searching, held, open0), count: x.count })
  return {
    outgoing: group('outgoing', OUTGOING, l.outgoing, l.outgoing.count > 0, true),
    incoming: group('incoming', INCOMING, l.incoming, l.incoming.count > 0, true),
    others: group('others', OTHERS, { rows: l.named.rows, count: l.named.count + l.viewOnly.count }, true, true,
      l.named.rows.length > 0 || l.viewOnly.rows.length > 0),
    viewOnly: { ...group('viewonly', VIEW_ONLY, l.viewOnly, l.viewOnly.count > 0, false), parent: 'others' },
  }
}
/* PEOPLE OF THE SQUADRON'S OWN (S2's step U5, Pass A — the orchestrator's C1, Pass 0's D7 and D8; `alone` is what the
   page's `groups` holds since Pass C, `own` — the movers still in — kept beside it): `rows` — the search and the ticks applied, A to Z;
   `count` — "People · n"; "Showing n of m" over People alone, `of` the rows the search keeps with no tick (D8 —
   search-narrowed, as today) */
export interface PeopleList { rows: string[]; count: number; shown: number; of: number; line: string | null }
export interface UsersView {
  /* (U4 — above) the page's groups in their one order; "Nobody matches." alone (`nobody` — a search typed and no
     searched group with a matching row; Waiting never counts — A2, F3); the page's two rules (`rules` — R1, F9: A under
     Waiting while it shows; B above the folds where a fold shows and People, the Archived fold or one of U5's groups
     shows above it, so two rules never stand in a row — the orchestrator's answer 3) */
  order: PageGroup[]
  nobody: boolean
  rules: { a: boolean; b: boolean }
  groups: UsersGroup[]          // the page's own list: its squadron's men, one group (U5's Pass B1 — R3: the Plan holders are the block's; Pass C — D3081: the men coming or going are Outgoing's and Incoming's)
  folds: UsersFold[]            // each other squadron with anyone live, in the one order (D2730 Q1)
  archived: string[]            // the Archived fold's rows — the page's own squadron's men only — search and ticks applied
  archivedAll: number           // its count on the fold's button: ticks applied, no search
  people: number                // "People · 61": the page's squadron's own people, less those under Outgoing and Incoming (D3081)
  shown: number; of: number     // the rows shown, of those the list would show with no Seat, CAT or Role tick
  line: string | null           // "Showing 1 of 61" (· Clear drawn beside it), or null with nothing ticked
  cats: string[]                // the CAT chips: the CATs held by everyone the filter governs, a ticked one kept
  /* (U5 — above: placesOf, PeopleList. The block and "View only" drawn since Pass B1, Outgoing and Incoming since Pass C,
     each also in `order`; `alone` is People's — `groups`, `people`, `shown`, `of`, `line` — since Pass C) */
  outgoing: PageGroup           // "▾ Outgoing · 4": the squadron's own men with a posting out still to come, by date (D3083)
  incoming: PageGroup           // "▾ Incoming · 1": the squadron's own men with a post-in still to come, by date (D3083)
  others: PageGroup             // "▾ From other squadrons · 3": its named rows (Plan holders, master admins); count all
  viewOnly: PageGroup           // "▸ View only · 1 person", inside the block (`parent` 'others')
  own: PeopleList               // People with the Plan holders out (Pass B1 — N3 e, V31), the movers still in
  alone: PeopleList             // …and the men in Outgoing and Incoming out too (Pass C — his D3081): what `groups` holds
}
/* A SQUADRON'S PEOPLE AS OF TODAY (U6 Pass E — his D3100, 2 Dec 26, and D3128, 3 Dec 26; D2328's rule, "only their
   actual status on the day itself"): of its live men, those whose post-in is still to come are not counted yet — read
   through the one posting reader (leavewar/sync.ts postingAheadOf), as Incoming is; a man leaving counts until his
   posting-out date — and not from it: a posting with no outcome leaves him on the roster, his row still listed and
   tagged "posted out <date>", but no longer counted (U6 fix round 3 — Astra's read, finding 3; leavewar/sync.ts
   postedOutStays). One rule for Admin → Squadrons (squadrons-model.ts squadronRows, through `countToday`) and for
   another squadron's folded heading on Admin → Users (usersView, from the fold's own rows). */
/* WHO IS COMING OR GOING — THE ONE RULE (U5's Pass C — his D3081, D3083; read for another squadron's fold too since his
   D3166): of a squadron's own live men, through the one posting reader the tag is worded from (leavewar/sync.ts
   postingAheadOf — decision 2), read once a man: `moving` those with a posting out ('out') or a post-in ('in') still to
   come; `byDate` by its date, soonest first, A to Z within a date (his D3083 — the A to Z sort first, the date's sort
   stable over it). */
function movingOf(live: readonly string[]) {
  const ahead = new Map(live.map(pid => [pid, postingAheadOf(pid)] as const))
  const moving = (ls: readonly string[], dir: 'in' | 'out') => ls.filter(pid => ahead.get(pid)?.dir === dir)
  const byDate = (ls: readonly string[]) => [...ls].sort((x, y) => ahead.get(x)!.date.localeCompare(ahead.get(y)!.date))
  return { moving, byDate }
}
/* ANOTHER SQUADRON'S FOLD, SPLIT AS ITS OWN PAGE IS (his D3166 — FoldParts, above): `live` its whole live men (no search,
   no tick), `shown` those the fold draws (A to Z) */
function partsOf(live: readonly string[], shown: readonly string[]): FoldParts | null {
  const { moving, byDate } = movingOf(live)
  const out = moving(live, 'out'), inn = moving(live, 'in')
  if (!out.length && !inn.length) return null
  const movers = new Set([...out, ...inn])
  return {
    people: { rows: shown.filter(pid => !movers.has(pid)), count: live.length - movers.size },
    outgoing: { rows: byDate(moving(shown, 'out')), count: out.length },
    incoming: { rows: byDate(moving(shown, 'in')), count: inn.length },
  }
}
export const todayCount = (live: readonly string[]): number =>
  live.filter(pid => postingAheadOf(pid)?.dir !== 'in' && !postedOutStays(pid)).length
export const countToday = (unit: string, iso: string): number => todayCount(usersListOf(unit, iso, '').own)
export function usersView(unit: string, iso: string, query: string, f: UsersFilter, page: UsersPage = {}): UsersView {
  const l = usersListOf(unit, iso, query)
  const searching = !!String(query ?? '').trim()
  const kept = (ls: string[]) => [...new Set(ls)].sort(byCs).filter(pid => keeps(f, pid, unit, iso))
  /* (U5 — the block, read once, the search's and the whole) */
  const blk = blockOf(unit, iso, query), blkAll = blockOf(unit, iso, '')
  /* (U5 — Outgoing and Incoming: the squadron's own men on its roster (C5), through the one posting reader the tag is
     worded from (leavewar/sync.ts postingAheadOf — decision 2), read once a man; by date, soonest first, A to Z within a
     date (his D3083 — the A to Z sort first, the date's sort stable over it)) */
  const all = usersListOf(unit, iso, '')
  const { moving, byDate } = movingOf(all.own)
  const places = placesOf({
    outgoing: { rows: byDate(kept(moving(l.own, 'out'))), count: moving(all.own, 'out').length },
    incoming: { rows: byDate(kept(moving(l.own, 'in'))), count: moving(all.own, 'in').length },
    named: { rows: kept(blk.named), count: blkAll.named.length },
    viewOnly: { rows: kept(blk.viewOnly), count: blkAll.viewOnly.length },
  }, searching, page)
  /* SHOWN ONCE WHILE SEARCHING (U5's Pass B2 — his D2652 N13 d; the brief's R6; the orchestrator's answer D2): with no
     search a man of another squadron holding a right in the page's squadron stands in "From other squadrons" AND in his
     home's fold (N4); while a search is typed, one it finds stands in the block alone — left out of his home fold's
     matching rows (so that fold hides where he was its only match, D2647; its count stays whole, N13 j). The men taken
     out are the block's own rows as drawn — its named rows and its "View only" (`others.rows ∪ viewOnly.rows`), through
     the one matcher and the same ticks (R5): never a second match. The block's rows themselves are untouched, so the
     guard's block fact (UsersPanel's blockAt — R8a) compares exactly what it compared before. His open row pressed in
     that fold follows him into the block meanwhile (his D3084 — UsersPanel's openPlace: People, then the block, before
     the folds) and is back in the fold once the search is cleared. */
  const shownOnce = new Set(searching ? [...places.others.rows, ...places.viewOnly.rows] : [])
  /* each other squadron with anyone live (decision 4: none, no group), in the one order. ITS HEADING COUNTS AS OF TODAY
     (U6 Pass E — his D3128, 3 Dec 26, as Admin → Squadrons does, D3100): its live men less a man whose post-in is still
     to come (todayCount, below); a man leaving counts until his date. Its rows still list every live man, the man
     leaving and the man arriving each tagged on his row as his own squadron's page tags him (UsersPanel's ShortSub);
     opened, laid out as that page is — People, Outgoing, Incoming — where anyone is leaving or joining (his D3166, 3 Dec
     26, narrowing D3128's one list: `parts`, partsOf). Whole while searching or ticking (D2652 N13 j) — read from the
     fold with no search. A squadron whose only live men are still to arrive keeps its fold (it lists them), its heading 0. */
  const fl = foldsOf(unit, iso, query), live = fl.filter(x => x.count > 0)
  const whole = searching ? foldsOf(unit, iso, '') : fl
  const folds: UsersFold[] = inSquadronOrder(live.map(x => x.unit), iso).map(u => {
    const x = live.find(y => y.unit === u)!
    const r = kept(x.rows).filter(pid => !shownOnce.has(pid))
    const wholeRows = whole.find(y => y.unit === u)?.rows ?? []
    const c = todayCount(wholeRows)
    return { unit: u, head: `${num(u)} · ${c} ${c === 1 ? 'person' : 'people'}`, count: c, rows: r, matched: searching && r.length > 0, parts: partsOf(wholeRows, r) }
  })
  const n = filterCount(f)
  const held = new Set<string>()
  /* (…the page's own archived men too — the same ticks govern the Archived fold, so a CAT only an archived man of the
     page holds stays offered (fix round 1 — the read of four's Astra 2); never another squadron's archived men: no list
     of the page's holds them — R6) */
  const everyone = [...all.own, ...all.planners, ...all.archived, ...whole.flatMap(x => x.rows)]
  for (const pid of everyone) { const c = catOf(pid); if (c) held.add(c) }
  for (const c of f.cat) held.add(c)
  const archived = kept(l.archived), archivedAll = kept(all.archived).length
  /* THE PAGE'S OWN LIST — PEOPLE IS THE SQUADRON'S OWN (U5's Pass B1 — his D2652 N3 e, the brief's R3, V31): its
     squadron's men, A to Z (D322); the Plan holders of it stand in "From other squadrons" instead. A Plan holder whose
     home cannot be read stays on People, as built (Pass 0's D6) — he stands in no block and no fold. "Showing n of m"
     counts these alone (Pass 0's D8 — U3's lead 3, "Showing 6 of 11" under "People · 10", gone) */
  const inBlock = new Set(blkAll.named)
  const ownBefore = [...new Set([...l.own, ...l.planners.filter(pid => !inBlock.has(pid))])]
  const movers = new Set([...moving(all.own, 'out'), ...moving(all.own, 'in')])
  const peopleOf = (searched: string[], count: number): PeopleList => {
    const r = kept(searched)
    return { rows: r, count, shown: r.length, of: searched.length, line: n ? `Showing ${r.length} of ${searched.length}` : null }
  }
  /* …AND ONE PLACE FOR A MAN COMING OR GOING (U5's Pass C — his D3081; the orchestrator's C1, Pass 0's D7, D8): a man
     with a posting out still to come stands under Outgoing alone until his date, a man with a post-in still to come under
     Incoming alone — never on People as well, never in neither (the groups are read from the same men, through the one
     posting reader). So People — its rows, "People · n" and "Showing n of m" — is the squadron's own less them (`alone`);
     the groups count them. listOf's count and the other pages' folds stay whole (D7: on 142's page a 149 man posting out
     is one of 149's live men until his date). */
  const own = peopleOf(ownBefore, l.count)
  const alone = peopleOf(ownBefore.filter(pid => !movers.has(pid)), l.count - movers.size)
  return {
    ...pageOrder({ searching, rows: alone.rows, people: alone.count, archived, archivedAll, folds }, page, places),
    ...places,
    own,
    alone,
    groups: [{ unit, rows: alone.rows }],
    folds,
    archived,
    archivedAll,
    people: alone.count,
    shown: alone.shown, of: alone.of,
    line: alone.line,
    cats: CAT_ORDER.filter(c => held.has(c)).concat([...held].filter(c => !CAT_ORDER.includes(c)).sort()),
  }
}

/* ---- THE JUMPS (S2's step U6, Pass A — its brief docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md, decisions 1
   and 5, §3 R1, R4, R6, R7, R9; Pass 0's report §8, the coordinator's answers). Pure reads, no screen: the desktop's list
   under "Users" and the phone's row of jumps are two looks of one part reading these (Passes B and C1). Additive — nothing
   above changes. ---- */
/* the four groups a jump stands for, in the page's order (D2652 way A, N13 h) — never "View only" (its `parent` is the
   block), Waiting, the Archived fold or a squadron's fold */
export type JumpKey = 'people' | 'outgoing' | 'incoming' | 'others'
export const JUMP_KEYS: readonly JumpKey[] = ['people', 'outgoing', 'incoming', 'others']
/* THE WORDS — the brief's §4, the nav designer's words table read by a fresh Fable (D2730); no other. `words` the
   desktop's (the heading's own), `short` the phone's ("Others" — a screen reader still hears the full words, R4) */
const JUMP_WORDS: Record<JumpKey, { words: string; short: string }> = {
  people: { words: 'People', short: 'People' },
  outgoing: { words: 'Outgoing', short: 'Outgoing' },
  incoming: { words: 'Incoming', short: 'Incoming' },
  others: { words: 'From other squadrons', short: 'Others' },
}
/* ONE JUMP (decision 1): `count` — its heading's own number, read from the same group the heading draws (`order`), never
   a second count, whole whatever the search or the Filter hides (D2652 N13 j); `onPage` — its group is drawn, so the
   jump is (R1: Outgoing or Incoming with nobody in it has none, the rest close up; People and the block always);
   `shows` — live, or grey where the search hides its group (R9; a group a tick empties with no search still shows, his
   D3085). A jump is live while both hold. */
export interface Jump { key: JumpKey; words: string; short: string; count: number; onPage: boolean; shows: boolean }
export function jumpsOf(v: UsersView): Jump[] {
  return JUMP_KEYS.map(key => {
    const g = v.order.find(x => x.key === key)!
    return { key, ...JUMP_WORDS[key], count: g.count, onPage: g.onPage, shows: g.shows }
  })
}
const isLive = (j: Jump): boolean => j.onPage && j.shows
/* THE TICKS HIDE EVERYONE IN THE GROUP A JUMP OPENS (his D3305, 5 Dec 26 — card 86's B): pressed from another Admin page,
   a jump lets go of the Filter's ticks where, with no search (the press clears it — D3169), they hide everyone in its
   group — the group's heading would read "Nobody matches." under them — as a bell tap lets go of ticks that hide the man
   it lands on (D3007). Ticks that hide nobody there stay; so do ticks that hide only some of it, and a group with nobody
   in it at all keeps them (ruled D3289, 4 Dec 26 — question R2's A, "keep the ticks unless they hide everyone": "everyone in the group" is its whole count above 0, none of it
   left). `v` the page's view read with no search and the ticks as they stand; "From other squadrons" counts its "View
   only" with it (its heading's count is both). */
export function ticksHideGroup(v: UsersView, key: JumpKey): boolean {
  const g = v.order.find(x => x.key === key)
  if (!g || g.count <= 0) return false
  if (key === 'others') return g.rows.length === 0 && v.viewOnly.rows.length === 0
  return g.rows.length === 0
}
/* THE PHONE'S LOOK, FROM MEASURED WIDTHS — never a screen width (decision 5; D2730 Q2's Step 0; R4's three steps).
   `full` each jump's width with its count, `bare` without it (as the row would draw them), `row` the row's width, `gap`
   the space between two (6px). 1. every one fits an equal share → they share the row equally; 2. else, each as wide as
   its own words with its count, if that fits the row → by words; 3. else the counts leave the buttons (the headings
   keep them). Asked again whenever a count, the set of jumps, the row's width or the font changes (Pass C1).
   4. THE FOURTH LOOK, HIS D3302 (card 70, "as recommended" — S2's step U6, Pass C1): where even the bare words overrun
   the one row (the zoomed phones — Pass 0 §1 item 5), they stand two to a row, each a half (`two`), all in sight, the
   counts back where every label with its count fits its half (card 70's drawing: R4's own first step applied to the
   half — all or none, one look for the four), else none (`two-bare`); and one to a row, each the row's width (`one`,
   `one-bare` — counts where every one fits the row), where even half a row cannot hold the widest bare label ("Outgoing"
   on his iPhone at 200%). Not one row sliding sideways (D3302). Three jumps the same way: the third under the first. */
export type PhoneLook = 'equal' | 'words' | 'bare' | 'two' | 'two-bare' | 'one' | 'one-bare'
export function phoneLook(m: { full: number[]; bare: number[]; row: number; gap: number }): { look: PhoneLook; widths: number[] } {
  const n = m.full.length
  if (!n) return { look: 'equal', widths: [] }
  const gaps = m.gap * (n - 1)
  const share = (m.row - gaps) / n
  if (m.full.every(w => w <= share)) return { look: 'equal', widths: m.full.map(() => share) }
  if (m.full.reduce((s, w) => s + w, 0) + gaps <= m.row) return { look: 'words', widths: [...m.full] }
  if (m.bare.reduce((s, w) => s + w, 0) + gaps <= m.row) return { look: 'bare', widths: [...m.bare] }
  const half = (m.row - m.gap) / 2
  if (m.bare.every(w => w <= half)) return { look: m.full.every(w => w <= half) ? 'two' : 'two-bare', widths: m.full.map(() => half) }
  return { look: m.full.every(w => w <= m.row) ? 'one' : 'one-bare', widths: m.full.map(() => m.row) }
}
/* G — the small gap under what is pinned where a jump stops its heading (R5): the questions kit's 8px; it could not be
   read off the film (Pass 0 §1 item 11), so it stays 8 (Pass 0 §8 answer 9). R5's stopping line and R7's line start at
   the same place: the pinned foot plus G — one number, never two. */
export const STOP_GAP = 8
/* THE LIT JUMP BY PLACE — R7 POINT 3, THE INTERIM OF HIS QUESTION B, BUILT AS RECOMMENDED (his D3103); written so that
   question changes this one function. The line starts at R5's stopping line (`pinFoot` — the measured foot of what is
   pinned: the bar on a desktop, the bar and the pinned rows on a phone — plus G). Over the page's last stretch of travel
   — one list-height (`screen` less that start), or the whole travel where the page has less — it slides evenly down,
   reaching the screen's foot at the page's very end (`left` — the travel still below, 0 at the end; `travel` — the whole
   travel). The lit jump is the last of `heads` — the LIVE jumps' headings (R5's one element each), in the page's order,
   each its top on screen — at or above the line, within 1px; none is → the first live jump; none live → none. A page with
   no travel: the line stays at its start and the first live jump is lit (the brief's §7). It reads only where the page
   stands, so scrolling back up runs the same steps backwards. The questions kit's `litNow` (u6-draw.mjs) is this rule. */
export function litByPlace(m: { heads: { key: JumpKey; top: number }[]; pinFoot: number; screen: number; left: number; travel: number }): JumpKey | null {
  if (!m.heads.length) return null
  const start = m.pinFoot + STOP_GAP
  if (m.travel <= 0) return m.heads[0]!.key
  const stretch = Math.min(m.screen - start, m.travel)
  const f = stretch > 0 ? Math.min(1, Math.max(0, 1 - m.left / stretch)) : 0
  const line = start + f * (m.screen - start)
  let lit = m.heads[0]!.key
  for (const h of m.heads) if (h.top <= line + 1) lit = h.key
  return lit
}
/* THE LIT JUMP OVER ALL — R7's order: 0. Users is not the page on his screen (another Admin page, a phone's first Admin
   screen, the member view) → none, nothing judged; 1. a jump that is not live is never lit — none live, none lit; 2. the
   newest press or landing holds its jump lit (`hold`), while it is live; 3. otherwise the place (`place` — litByPlace's
   answer, read from the live headings); a place not live — or none given — is the first live jump. */
export function litJump(s: { onUsers: boolean; jumps: Jump[]; hold: JumpKey | null; place: JumpKey | null }): JumpKey | null {
  if (!s.onUsers) return null
  const live = s.jumps.filter(isLive).map(j => j.key)
  if (!live.length) return null
  if (s.hold && live.includes(s.hold)) return s.hold
  return s.place && live.includes(s.place) ? s.place : live[0]!
}
/* A HOLD WHOSE JUMP STOPS BEING LIVE ENDS FOR GOOD (R7 point 2) — a search hides its group, and clearing the search does
   not bring it back: the page keeps what this returns as its hold, so the place decides from then on */
export const holdStands = (hold: JumpKey | null, jumps: Jump[]): JumpKey | null =>
  hold && jumps.some(j => j.key === hold && isLive(j)) ? hold : null
/* A LANDING'S JUMP (R7's mapping): a man landed in People, Outgoing or Incoming → that group's; in "From other squadrons"
   or its "View only" → the block's; under a squadron's fold, in the Archived fold or in Waiting → no jump is held — an
   earlier hold is dropped all the same, and the place decides (the brief's R7, as its planner wrote it) */
export function landingJump(at: GroupKey | null): JumpKey | null {
  if (at === 'viewonly') return 'others'
  return at !== null && (JUMP_KEYS as readonly string[]).includes(at) ? (at as JumpKey) : null
}
/* WHAT A PRESS DOES TO HIS FOLDS (R6): a jump to a folded group opens it as his own press of that heading would — the
   same choice kept: his press during the search (`q`) while one is typed, else his tap (UsersPanel's pressFold, the one
   fold rule of U4's Folds). It opens only what is closed: an open group, and People (which never folds), are left as they
   are — the same choices handed back — and nothing else is touched (it never folds anything, never closes a row). */
export function jumpFolds(v: UsersView, key: JumpKey, fo: FoldChoices, query: string): FoldChoices {
  if (key === 'people') return fo
  const g = v.order.find(x => x.key === key)
  if (!g || g.open) return fo
  return String(query ?? '').trim() ? { ...fo, q: { ...fo.q, [key]: true } } : { ...fo, tap: { ...fo.tap, [key]: true } }
}
