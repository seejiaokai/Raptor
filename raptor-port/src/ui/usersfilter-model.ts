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
     admin"); "Plans 149" a man of another squadron holding Plan of the page's squadron that day (R-O4 — the Plan holders
     the list carries); "Master admin". A man with no sign-in holds no role, so a Role tick hides him.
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
import { usersListOf, foldsOf } from './userslist-model'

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
   Z; `matched` — a search is typed and the group holds a row it found (the page draws such a group open on its
   matches, D2647's reading; one whose matches the ticks all hide has nothing to show, so is not matched) */
export interface UsersFold { unit: string; head: string; count: number; rows: string[]; matched: boolean }
/* THE PAGE'S ONE ORDERED LIST OF GROUPS (S2's step U4 — his D2647, D2650, D2652 N13; his answers D2992–D2995 of 30 Nov
   26; the brief docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md §3 R1–R5, §5 Pass A): the one answer the page
   draws, U5 fills and U6's jumps read. Top to bottom: Waiting, People, the Archived fold, U5's three places (Outgoing,
   Incoming, "From other squadrons" — always empty in U4, never on the page), then each other squadron's fold in the one
   order (D2730 Q1). For each:
   - `onPage` — would it be drawn with no search: Waiting and People always; the Archived fold while an archived man of
     the page passes the ticks (`archivedAll` — today's rule, the orchestrator's answer 2 of U4's Pass 0); a squadron's
     fold while it has anyone live (U3's decision 4); U5's three never, in U4;
   - `rows` — its matching rows, the search and the ticks applied, WHATEVER ITS FOLD STATE (F4): the very list it draws
     when open, through usersListOf's one matcher (R5, D2730 Q9 — never a second match, so a heading can never give back
     a sign-in another squadron's short row hides). Waiting's requests are not the model's: none here;
   - `shows` — with no search, `onPage`; while a search is typed (his D2647: "a group with no match hides"), `onPage` and
     a matching row — except Waiting, which the search never filters: shown while anyone is waiting (his D2992). By his
     D2992–D2995 this holds whatever else stands on the page: requests waiting, an archived man (D2993), a Filter tick
     (D2994), the Add form open (D2995) — the brief's "drawn case" is simply "a search is typed";
   - `open` — whether its contents are drawn: Waiting and People always (never folds); a fold by FoldChoices below;
   - `count` — its whole count, the same with or without a search (D2652 N13 j): the requests waiting, "People · 10",
     "Archived · N" (the ticks applied, as its button reads today), "▸ 142 · 38 people". */
export type GroupKey = 'waiting' | 'people' | 'archived' | 'outgoing' | 'incoming' | 'others' | `sqn:${string}`
export interface PageGroup { key: GroupKey; onPage: boolean; rows: string[]; shows: boolean; open: boolean; count: number }
/* HIS FOLDS (U3's two layers, the Archived fold's with them — R3a, A5): `tap` his choice with no search, kept while the
   page is mounted; `q` his presses during the search as it stands, let go when it changes. Keyed by a squadron's id for
   its fold (as the page's Folds are), and ARCHIVED for the Archived fold. A fold is open: the one holding his open row
   (`held` — never folded by the search, the orchestrator's decision 3, narrowing U3's decision 3); else while a search
   is typed, his press during it, or — none — a match in it or his tap; else his tap. So clearing the search puts every
   fold back as he left it (§19.12, V35), the Archived fold included (A5). A fold with no match is not shown while the
   search is typed, whatever this says (`shows`). */
export interface FoldChoices { tap: Record<string, boolean>; q: Record<string, boolean> }
export const ARCHIVED = 'archived'
export const NO_CHOICES: FoldChoices = { tap: {}, q: {} }
/* what the page hands the model of its own state: the requests waiting on its squadron (accounts.ts waitingHere — the
   model stays pure), his folds, and the fold held open on his open row (a squadron's id; ARCHIVED for an archived man's
   open row the Archived fold has been drawn on — UsersPanel's archHeld, U4's fix round 2; People's or none: no fold
   held) */
export interface UsersPage { waiting?: number; folds?: FoldChoices; held?: string | null }
export const foldIsOpen = (at: string, matched: boolean, fo: FoldChoices, searching: boolean, held: string | null): boolean =>
  at === held || (searching ? (fo.q[at] ?? (matched || !!fo.tap[at])) : !!fo.tap[at])
/* the list worked out from what usersView has already read — no second walk, no second match (R5) */
function pageOrder(
  v: { searching: boolean; rows: string[]; people: number; archived: string[]; archivedAll: number; folds: UsersFold[] }, page: UsersPage,
): { order: PageGroup[]; nobody: boolean; rules: { a: boolean; b: boolean } } {
  const { searching } = v
  const fo = page.folds ?? NO_CHOICES, held = page.held ?? null, waiting = page.waiting ?? 0
  /* (a group on the page shows with no search; while one is typed, only with a matching row) */
  const shows = (onPage: boolean, rows: string[]) => onPage && (!searching || rows.length > 0)
  const fold = (key: GroupKey, at: string, onPage: boolean, rows: string[], count: number): PageGroup =>
    ({ key, onPage, rows, shows: shows(onPage, rows), open: foldIsOpen(at, searching && rows.length > 0, fo, searching, held), count })
  const none = (key: GroupKey): PageGroup => ({ key, onPage: false, rows: [], shows: false, open: false, count: 0 })
  const order: PageGroup[] = [
    { key: 'waiting', onPage: true, rows: [], shows: !searching || waiting > 0, open: true, count: waiting },
    { key: 'people', onPage: true, rows: v.rows, shows: shows(true, v.rows), open: true, count: v.people },
    fold('archived', ARCHIVED, v.archivedAll > 0, v.archived, v.archivedAll),
    none('outgoing'), none('incoming'), none('others'),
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
  return { ...v, ...pageOrder({ searching, rows: v.groups[0]?.rows ?? [], people: v.people, archived: v.archived, archivedAll: v.archivedAll, folds: v.folds }, page) }
}
export interface UsersView {
  /* (U4 — above) the page's groups in their one order; "Nobody matches." alone (`nobody` — a search typed and no
     searched group with a matching row; Waiting never counts — A2, F3); the page's two rules (`rules` — R1, F9: A under
     Waiting while it shows; B above the folds where a fold shows and People, the Archived fold or one of U5's groups
     shows above it, so two rules never stand in a row — the orchestrator's answer 3) */
  order: PageGroup[]
  nobody: boolean
  rules: { a: boolean; b: boolean }
  groups: UsersGroup[]          // the page's own list: its squadron's men and its Plan holders, one group
  folds: UsersFold[]            // each other squadron with anyone live, in the one order (D2730 Q1)
  archived: string[]            // the Archived fold's rows — the page's own squadron's men only — search and ticks applied
  archivedAll: number           // its count on the fold's button: ticks applied, no search
  people: number                // "People · 61": the page's squadron's own people
  shown: number; of: number     // the rows shown, of those the list would show with no Seat, CAT or Role tick
  line: string | null           // "Showing 1 of 61" (· Clear drawn beside it), or null with nothing ticked
  cats: string[]                // the CAT chips: the CATs held by everyone the filter governs, a ticked one kept
}
export function usersView(unit: string, iso: string, query: string, f: UsersFilter, page: UsersPage = {}): UsersView {
  const l = usersListOf(unit, iso, query), all = usersListOf(unit, iso, '')
  const searching = !!String(query ?? '').trim()
  const kept = (ls: string[]) => [...new Set(ls)].sort(byCs).filter(pid => keeps(f, pid, unit, iso))
  /* the page's own list: its squadron's men and the Plan holders of it, A to Z (D322) */
  const before = [...new Set([...l.own, ...l.planners])]
  const rows = kept(before)
  /* each other squadron with anyone live (decision 4: none, no group), in the one order */
  const fl = foldsOf(unit, iso, query), live = fl.filter(x => x.count > 0)
  const folds: UsersFold[] = inSquadronOrder(live.map(x => x.unit), iso).map(u => {
    const x = live.find(y => y.unit === u)!
    const r = kept(x.rows)
    return { unit: u, head: `${num(u)} · ${x.count} ${x.count === 1 ? 'person' : 'people'}`, count: x.count, rows: r, matched: searching && r.length > 0 }
  })
  const n = filterCount(f)
  const held = new Set<string>()
  /* (…the page's own archived men too — the same ticks govern the Archived fold, so a CAT only an archived man of the
     page holds stays offered (fix round 1 — the read of four's Astra 2); never another squadron's archived men: no list
     of the page's holds them — R6) */
  const everyone = [...all.own, ...all.planners, ...all.archived, ...(searching ? foldsOf(unit, iso, '') : fl).flatMap(x => x.rows)]
  for (const pid of everyone) { const c = catOf(pid); if (c) held.add(c) }
  for (const c of f.cat) held.add(c)
  const archived = kept(l.archived), archivedAll = kept(all.archived).length
  return {
    ...pageOrder({ searching, rows, people: l.count, archived, archivedAll, folds }, page),
    groups: [{ unit, rows }],
    folds,
    archived,
    archivedAll,
    people: l.count,
    shown: rows.length, of: before.length,
    line: n ? `Showing ${rows.length} of ${before.length}` : null,
    cats: CAT_ORDER.filter(c => held.has(c)).concat([...held].filter(c => !CAT_ORDER.includes(c)).sort()),
  }
}
