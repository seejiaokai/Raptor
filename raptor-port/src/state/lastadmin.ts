/* ONE LAST-ADMIN RULE (the reshape plan §5.2, Piece C — D2184 Q10, D2217 Q15, D2246). Six bodies used to answer "would
   this step leave a squadron with no admin?" each its own way — the doors on today alone, the gate on every date, the
   rights and "+ New squadron" not at all — so a correct refusal reached the screen as "That did not save" (B3) and a
   squadron could be made, or left, with no admin (B6). This is the one body: pure, over the rows and accounts a step
   leaves against the ones it found; every door (accounts.ts, units.ts) and the commit gate (perms.ts lastAdminViolation)
   ask it, so the door's words and the gate's verdict are the same answer. Words are the caller's (accounts.ts lockWords).

   - THE DATES: today, and every home row's and every right's `from` from today on, either side — a right ends only on a
     home change (units-model.ts grantOn), so no other day can change who counts.
   - WHO COUNTS: an account that can sign in — admin role, switched on, its man on the roster (never deleted, archived or a
     placeholder). A master admin counts as an admin AT HOME in his own squadron, never as a Plan holder (Opus L1). An
     admin counts AT HOME only where his role holds — the squadron it was given in (levelFrom, K3 — D2160): moved to
     another squadron he is its member, and counts there for nothing.
   - THE RULE (his D4720, 28 Dec 26): a squadron is protected from the moment it has its first admin of its own, and only
     its own admins count, never one who only holds Plan of it. A squadron standing before and after the step is judged
     only where it has, TODAY and before the step, an admin at home; then, on each date it had one at home before, it keeps
     one at home after. One with none of its own today is not judged on any date (the agent's reading, told to him), so a
     Plan holder may be made a member, suspended, archived or lose his Plan, and a first admin's move in may be taken back;
     the app says so after the save instead (state/planlost.ts). A squadron NEW in this step needs an admin at home or a (non-master)
     Plan holder on every judged date (Opus M4, B6) — a Plan holder is one whose LEVEL there that day is admin by a right,
     read through levelFrom, so a Plan sign-in re-linked to a member counts as the member he is (Opus L5). A squadron the
     step removes whole is not judged (the Undo of "+ New squadron" — Fable F7, Opus M3); 'app' when the whole app is left
     with no admin who can sign in.
   - WHO PLANS A SQUADRON (plannersOn, hasOwnAdmin) is read here too, by the same three questions, so the note after a
     save, the posting sheet's forecast and the reminder never count a man this rule would not. */
import { homeUnitOn, homeChangesIn, levelFrom, unitIn, isAdminRole, type UnitRows, type LevelAccount } from './units-model'

export interface LockAccount { id: string; pid: unknown; pidFrom?: string; role: string; on?: boolean; master?: boolean; adminOf?: string; adminFrom?: string }
export interface LockWorld {
  rowsB: UnitRows; rowsA: UnitRows
  acctB: readonly LockAccount[]; acctA: readonly LockAccount[]
  personB: (pid: string) => any; personA: (pid: string) => any
  today: string; fallback: string | null
}
/* the squadron left with none, the first date it is, the account the step took from it (an id — the account the step
   found), and, on a later date, the man whose saved move makes that the day (never the one taken) */
export interface LockHit { unit: string; date: string; gone: string | null; cause: { pid: string; to: string | null } | null }
export type LockBreach = 'app' | LockHit

const onRoster = (p: any): boolean => !!p && !p.special && !p.deleted && !p.archived
/* (the squadron his admin role was given in rides along — `adminOf` / `adminFrom`, units-model.ts adminRoleHolds) */
const asLevel = (x: LockAccount): LevelAccount => ({ id: x.id, pid: String(x.pid), pidFrom: x.pidFrom, role: x.role, master: x.master === true, adminOf: x.adminOf, adminFrom: x.adminFrom })

type PersonOf = (pid: string) => any
/* THE THREE QUESTIONS, one copy for the rule and the readings below: can he sign in (his role read by each caller); is he
   an admin AT HOME there that day; does he hold its Plan that day.
   AN ADMIN AT HOME is one whose LEVEL there that day is admin (K3 — his D2160: an admin's role counts at home only in
   the squadron it was given in, so an admin who moved squadron is a member of the one he joined and is not counted as
   its admin — Kestrel, 149's only admin, was let be suspended once Hunter had arrived from 142). A master admin's level
   is admin wherever he is at home. */
const adminHeld = (x: LockAccount, person: PersonOf): boolean => isAdminRole(x) && x.pid != null && onRoster(person(String(x.pid)))
export const canSignIn = (x: LockAccount, person: PersonOf): boolean => adminHeld(x, person) && x.on !== false
const able = (l: readonly LockAccount[], person: PersonOf): LockAccount[] => l.filter(x => canSignIn(x, person))
const atHome = (x: LockAccount, u: string, d: string, r: UnitRows, fallback: string | null): boolean => homeUnitOn(r, String(x.pid), d, fallback) === u
const home = (x: LockAccount, u: string, d: string, r: UnitRows, fallback: string | null): boolean =>
  atHome(x, u, d, r, fallback) && levelFrom(asLevel(x), u, d, r, fallback) === 'admin'
const plan = (x: LockAccount, u: string, d: string, r: UnitRows, fallback: string | null): boolean =>
  x.master !== true && !atHome(x, u, d, r, fallback) && levelFrom(asLevel(x), u, d, r, fallback) === 'admin'

/* who can plan `unit` on `date`: its own admins and its Plan holders, each able to sign in (a master admin plans every
   squadron and is named here only at home, among its own) */
export function plannersOn(rows: UnitRows, accounts: readonly LockAccount[], person: PersonOf, unit: string, date: string, fallback: string | null): { own: LockAccount[]; plan: LockAccount[] } {
  const l = able(accounts, person)
  return { own: l.filter(x => home(x, unit, date, rows, fallback)), plan: l.filter(x => plan(x, unit, date, rows, fallback)) }
}
/* has it an admin of its own on `date`, his man on the roster, WHETHER OR NOT his sign-in is suspended — the reminder's
   question (D4720's choice: a suspended one still ends it, his row showing it); a master admin at home counts */
export const hasOwnAdmin = (rows: UnitRows, accounts: readonly LockAccount[], person: PersonOf, unit: string, date: string, fallback: string | null): boolean =>
  accounts.some(x => adminHeld(x, person) && home(x, unit, date, rows, fallback))

export function lastAdminBreach(w: LockWorld): LockBreach | null {
  const ableB = able(w.acctB, w.personB), ableA = able(w.acctA, w.personA)
  if (ableB.length && !ableA.length) return 'app'
  const ableAById = new Map(ableA.map(y => [y.id, y] as const))
  const homeBOn = (u: string, d: string) => ableB.filter(x => home(x, u, d, w.rowsB, w.fallback))
  const homeAt = (y: LockAccount, u: string, d: string) => home(y, u, d, w.rowsA, w.fallback)
  const dates = new Set<string>([w.today])
  for (const r of [w.rowsB, w.rowsA]) {
    for (const h of r.homes) if (typeof h.from === 'string' && h.from > w.today) dates.add(h.from)
    for (const g of r.grants) if (typeof g.from === 'string' && g.from > w.today) dates.add(g.from)
  }
  const days = [...dates].sort()
  /* the squadrons judged: each made by this step, and each standing one with an admin of its own today, before it */
  const judged = w.rowsA.units.map(u => ({ id: u.id, made: !unitIn(w.rowsB, u.id) })).filter(u => u.made || homeBOn(u.id, w.today).length)
  for (let i = 0; i < days.length; i++) {
    const d = days[i]!
    for (const u of judged) {
      const homeB = u.made ? [] : homeBOn(u.id, d)
      if (!u.made && !homeB.length) continue
      if (ableA.some(y => homeAt(y, u.id, d))) continue
      if (u.made) {
        if (ableA.some(y => plan(y, u.id, d, w.rowsA, w.fallback))) continue
        return { unit: u.id, date: d, gone: null, cause: null }
      }
      /* left with none on `d`: who it was (one the step took), and — on a later date — whose move makes it that day */
      const gone = homeB.find(x => { const y = ableAById.get(x.id); return !y || !homeAt(y, u.id, d) }) ?? null
      let cause: LockHit['cause'] = null
      if (i > 0) {
        const prev = days[i - 1]!
        const mover = ableA.find(y => y.id !== gone?.id && String(y.pid) !== String(gone?.pid) && homeAt(y, u.id, prev)
          && homeChangesIn(w.rowsA, String(y.pid), prev, d, w.fallback).at(-1) === d)   // (its days come sorted: a change on `d` is the last)
        if (mover) cause = { pid: String(mover.pid), to: homeUnitOn(w.rowsA, String(mover.pid), d, w.fallback) }
      }
      return { unit: u.id, date: d, gone: gone ? gone.id : null, cause }
    }
  }
  return null
}
