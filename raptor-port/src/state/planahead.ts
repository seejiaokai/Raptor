/* WHO WILL STILL PLAN EACH SQUADRON ONCE THE POSTINGS HAVE RUN (his D4720, 28 Dec 26 — "a posting set ahead says it with its
   date on the posting sheet before Post out"). A posting that ends the last Plan of a squadron with no admin of its own is
   not refused (state/lastadmin.ts), so the sheet foretells it: "From Mon 4 Jan, only a master admin can plan 150. …".

   It only foretells — the posting passes themselves are leavewar/sync.ts's, and it does as they do, day by day: on each day a
   posting falls due it ASKS THE LAST-ADMIN RULE FIRST (lastAdminBreach, that day as its today), one posting at a time in the
   order handed in, so a man it would hold as his own squadron's last admin stays, still plans, and is asked again after every
   other man of that day and on each later one. A man who will be held is so never said to go.
   Who counts is the rule's own answer (lastadmin.ts plannersOn). Pure: rows, accounts and postings in, days out; the caller
   gathers them (leavewar/sync.ts postingPlanNote), every squadron's postings, for an own admin's leaving changes who is held. */
import { lastAdminBreach, plannersOn, type LockAccount } from './lastadmin'
import { homeUnitOn, type UnitRows } from './units-model'

/** a posting not yet run that ends a man's sign-in (Overseas Sqn, Delete): its day, and the squadron whose war holds it —
 *  null on a page with one war */
export interface AheadPosting { pid: string; date: string; unit: string | null }
export interface AheadWorld { rows: UnitRows; accounts: readonly LockAccount[]; person: (pid: string) => any; today: string; fallback: string | null }
export interface PlanEnd { unit: string; date: string }

/** each squadron that will be left with nobody who can plan it but a master admin, and the first day, from today on */
export function plansEnd(w: AheadWorld, postings: readonly AheadPosting[]): Map<string, string> {
  const ends = new Map<string, string>()
  const gone = new Set<string>()
  const standing = () => w.accounts.filter(a => !gone.has(String(a.pid)))
  /* may he go on `day` — his own squadron's posting still, and not one the rule holds */
  const goes = (p: AheadPosting, day: string): boolean => {
    const home = p.unit ? homeUnitOn(w.rows, p.pid, day, w.fallback) : null
    if (home && home !== p.unit) return false
    const acctB = standing()
    return !lastAdminBreach({
      rowsB: w.rows, rowsA: w.rows, acctB, acctA: acctB.filter(a => String(a.pid) !== p.pid),
      personB: w.person, personA: w.person, today: day, fallback: w.fallback,
    })
  }
  const days = new Set<string>([w.today])
  for (const { from } of [...w.rows.homes, ...w.rows.grants]) if (typeof from === 'string' && from > w.today) days.add(from)
  for (const p of postings) if (p.date > w.today) days.add(p.date)
  for (const day of [...days].sort()) {
    for (let moved = true; moved;) {
      moved = false
      for (const p of postings) if (p.date <= day && !gone.has(p.pid) && goes(p, day)) { gone.add(p.pid); moved = true }
    }
    const left = standing()
    for (const u of w.rows.units) {
      if (ends.has(u.id)) continue
      const by = plannersOn(w.rows, left, w.person, u.id, day, w.fallback)
      if (!by.own.length && !by.plan.length) ends.set(u.id, day)
    }
  }
  return ends
}

/** what this one posting ends: the squadrons lost with it that would not be, or not so soon, had he none at all — soonest
 *  first, each on the day it is lost, which is another man's day where he is not the last to go. `his` stands in place of any
 *  he has saved, else last of his squadron's, as it would be saved */
export function plansEndedBy(w: AheadWorld, saved: readonly AheadPosting[], his: AheadPosting): PlanEnd[] {
  const others = saved.filter(p => p.pid !== his.pid)
  const was = saved.findIndex(p => p.pid === his.pid)
  const at = was >= 0 ? was : others.reduce((n, p, i) => (p.unit === his.unit ? i + 1 : n), 0)
  const without = plansEnd(w, others)
  return [...plansEnd(w, [...others.slice(0, at), his, ...others.slice(at)])]
    .filter(([unit, date]) => { const d = without.get(unit); return !d || date < d })
    .map(([unit, date]) => ({ unit, date }))
}
