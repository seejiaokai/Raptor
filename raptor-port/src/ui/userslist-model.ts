/* ADMIN → USERS BY SQUADRON — WHO IS ON THE LIST (batch 1's second half, plan §4 item 1 — 7a, R-O4, R3, 5b; O3; S2's
   step U3 — the other squadrons' folded groups). Pure reads, no screen: Admin → Users (ui/UsersPanel.tsx) draws what
   this answers for the page's squadron (`pageUnit('own')` — his own, or the squadron picked for a master admin or a Plan
   holder of it).

   - `own` — the squadron's people on the roster that day (engine/roster.ts rosterOf — the one walk), A to Z; the
     heading counts these only;
   - `planners` — men of other squadrons holding Plan of it that day (6b's "· also plans 149"; the filter's "Plans 149"
     tick finds them — R-O4): a Plan holder's row opens as R3 does, only that squadron's line open to his changes;
   - `archived` — its archived men (the Archived group).
   - `foldsOf` — every other squadron's live men, one group a squadron (his D2629, D2652 N13 c, D2654 E8 — "▸ 142 · 38
     people" at the page's foot), read through the same body as that squadron's own page: on its roster that day, never
     archived, deleted or a placeholder (so a group holds no Restore — the plan's §19.3, security S6). A Plan holder of
     the page's squadron stands in his home's group as well as on the list (the U3 brief's decision 1 — the red team's
     Opus 3.1, D2652 N4: the heading's count and its rows then agree). The search's flat list of such men (`found`) is
     retired with it.
   - `blockOf` — "From other squadrons" (S2's step U5): who from outside holds Plan or View of it, and the other
     squadrons' master admins (below).
   A search (a callsign anywhere in it) narrows every group; the page's own men — on the roster or archived — are matched
   by their sign-in name too, every other man by his callsign only (his D2730 Q9: a sign-in his row there hides is never
   searched). The placeholders and the deleted are on no list. Every squadron's people are read through rosterOf,
   squadron by squadron, so no walk of the whole people list stands here (engine/roster-readers.test.ts). */
import { PEOPLE } from '../engine/people'
import { rosterOf } from '../engine/roster'
import { accountOfPid, levelAcct, ACCOUNTS_LIST } from '../state/accounts'
import { units, grantOfOn, homeOn } from '../state/units'

export interface UsersList { own: string[]; planners: string[]; archived: string[]; count: number }

const P = (pid: string): any => (PEOPLE as any)[pid]
const listable = (pid: string): boolean => { const p = P(pid); return !!p && !p.special && !p.deleted }
const byCs = (x: string, y: string) => String(P(x).cs).localeCompare(String(P(y).cs))

/* THE ONE MATCHER (his D2730 Q9; U4's R5, U5's R5): a man matches the search by his callsign, or — `signIn`, the page's
   own men on their own page — by his sign-in name too; every list here reads through it, never a second match */
const matcherOf = (query: string) => {
  const q = String(query ?? '').trim().toLowerCase()
  return (pid: string, signIn: boolean): boolean => {
    if (!q) return true
    if (String(P(pid).cs).toLowerCase().includes(q)) return true
    const a = signIn ? accountOfPid(pid) : null
    return !!a && a.name.includes(q)
  }
}
/* the one body: `bySignIn` — whether the squadron's own men are matched by their sign-in name too (on their own
   squadron's page) or by their callsign only (in that squadron's group on another's page, D2730 Q9) */
function listOf(unit: string, iso: string, query: string, bySignIn: boolean): UsersList {
  const matches = matcherOf(query)
  const mine = rosterOf(unit, iso).filter(listable)
  const onRoster = mine.filter(pid => !P(pid).archived)
  const listed = new Set(mine)
  /* Plan of this squadron, holding that day — an account's own right (Plan is 'admin' in the rows), on a man of another
     squadron still on the roster; a man of another squadron, so matched by his callsign only (D2730 Q9) */
  const planners = ACCOUNTS_LIST
    .filter(a => !listed.has(a.pid) && listable(a.pid) && !P(a.pid).archived && grantOfOn(levelAcct(a), unit, iso)?.level === 'admin')
    .map(a => a.pid)
  return {
    own: onRoster.filter(pid => matches(pid, bySignIn)).sort(byCs),
    planners: [...new Set(planners)].filter(pid => matches(pid, false)).sort(byCs),
    archived: mine.filter(pid => P(pid).archived).filter(pid => matches(pid, bySignIn)).sort(byCs),
    count: onRoster.length,
  }
}
export function usersListOf(unit: string, iso: string, query: string): UsersList {
  return listOf(unit, iso, query, true)
}
/* "FROM OTHER SQUADRONS" — WHO FROM OUTSIDE HOLDS A RIGHT IN THIS SQUADRON THAT DAY (S2's step U5 — his D2641, D2652 N3
   b–e, N4; the U5 brief's R2, Pass 0's items 8–10 and the orchestrator's answer D6). Each a live man (on a roster, not
   archived, deleted or a placeholder) whose home that day the app can read and is another squadron:
   - `named` — a master admin (read from his account's mark: a master admin holds no grant row, Pass 0 item 9), and
     every account holding Plan of it (Plan is 'admin' in the rows) — A to Z;
   - `viewOnly` — every account, not a master admin's, holding View of it — A to Z.
   A suspended holder stays: his right holds (D2641 "holds"; D2311 — suspended by hand, View and Plan stay); an archived
   man is in neither (his rights end). A Plan holder whose home cannot be read is not here — he stays on the page's own
   list as built (D6, [MSQ-S2-NO-HOME-ROW]). Matched by callsign only — a man of another squadron (the one matcher,
   D2730 Q9). Every such man also stands in his home's fold (foldsOf — N4). */
export interface UsersBlock { named: string[]; viewOnly: string[] }
export function blockOf(unit: string, iso: string, query: string): UsersBlock {
  const matches = matcherOf(query)
  const listed = new Set(rosterOf(unit, iso).filter(listable))
  const outside = (pid: string): boolean => {
    if (listed.has(pid) || !listable(pid) || P(pid).archived) return false
    const h = homeOn(pid, iso)
    return !!h && h !== unit
  }
  const named = new Set<string>(), viewOnly = new Set<string>()
  for (const a of ACCOUNTS_LIST) {
    if (!outside(a.pid)) continue
    const level = a.master ? null : grantOfOn(levelAcct(a), unit, iso)?.level
    if (a.master || level === 'admin') named.add(a.pid)
    else if (level === 'view') viewOnly.add(a.pid)
  }
  const kept = (s: Set<string>) => [...s].filter(pid => matches(pid, false)).sort(byCs)
  return { named: kept(named), viewOnly: kept(viewOnly) }
}
/* EVERY OTHER SQUADRON'S LIVE MEN, FOR ONE SQUADRON'S PAGE (U3 — above): `rows` its own men on its roster that day,
   matched by callsign only, A to Z; `count` its live count, the heading its own page shows (D2652 N13: whole while
   searching). In the squadrons' stored order — usersfilter-model.ts usersView puts them in the one order (D2730 Q1) and
   leaves out a squadron with nobody live (the U3 brief's decision 4). */
export interface UsersFoldList { unit: string; rows: string[]; count: number }
export function foldsOf(unit: string, iso: string, query: string): UsersFoldList[] {
  return units().filter(u => u.id !== unit).map(u => {
    const l = listOf(u.id, iso, query, false)
    return { unit: u.id, rows: l.own, count: l.count }
  })
}
/* DOES HE HAVE A ROW ON THIS SQUADRON'S ADMIN → USERS THAT DAY (U2 fix round 1, fix 7 — opus1 F3, opus2 F3, Astra 4; U3,
   his D2730 Q4): one of its own people (on the roster or archived), a man of another squadron holding Plan of it, or a
   live man of another squadron, in his squadron's folded group — the panel's own lists above, with no search, never a
   copy of their rule. A tap on a squadron's Plan line about a man with none — archived or deleted — opens nothing
   (ui/topstate.ts planLine — D1691's road). */
export function hasUsersRow(unit: string, iso: string, pid: string): boolean {
  const l = usersListOf(unit, iso, '')
  return l.own.includes(pid) || l.planners.includes(pid) || l.archived.includes(pid)
    || foldsOf(unit, iso, '').some(f => f.rows.includes(pid))
}
