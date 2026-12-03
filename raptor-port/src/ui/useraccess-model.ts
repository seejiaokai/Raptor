/* ADMIN → USERS — A PERSON'S ACCESS, THE READS BEHIND HIS OPENED ROW (pure reads, no screen; ui/UserAccess.tsx draws them —
   his D2303 design B, D2306, D2320, D2336, D2211; pictures rB1–rB4, p2a, p2b). Kept apart from the screen file so it
   hands out screen parts alone (the code check's only-export-components). */
import {
  ACCOUNTS_LIST, ACCOUNT_PFX, accountOfPid, levelAcct, isAdminAccount, mayGivePlanNow, planWords, type Account, type AccountRole, type AccessLine,
} from '../state/accounts'
import { commandStream } from '../command'
import { units, unitById, grantOfOn, homeOn, todayIso } from '../state/units'
import { adminOfUnit } from '../state/perms'
import { SESSION } from '../state/auth'
import { squadronOrder, GRANT_PFX } from '../state/units-model'

export type RolePick = AccountRole | 'master'
export const numOf = (u: string): string => String(unitById(u)?.num ?? u)
const actor = (): Account | undefined => (SESSION ? ACCOUNTS_LIST.find(a => a.id === SESSION.user) : undefined)
export const actorIsMaster = (): boolean => actor()?.master === true

/* his role as the box shows it: the master mark first, then the role his account gives today (UsersPanel's roleNow) */
export const rolePickOf = (a: Account | undefined, roleNow: AccountRole): RolePick => (a?.master ? 'master' : roleNow)

/* each other squadron's line as it stands today: Plan ("plan"), View, or none */
export function accessLinesOf(a: Account | undefined, pid: string, iso: string = todayIso()): Record<string, AccessLine> {
  const out: Record<string, AccessLine> = {}
  const home = homeOn(pid, iso)
  for (const u of units()) {
    if (u.id === home) continue
    const g = a ? grantOfOn(levelAcct(a), u.id, iso) : undefined
    out[u.id] = g?.level === 'admin' ? 'plan' : g?.level === 'view' ? 'view' : 'none'
  }
  return out
}

/* "· also plans 149" — the squadrons other than his home that his account holds Plan of today, by number: numbers inside
   a sentence, kept by number as state/units.ts's sentence is — the one order with no home (units-model.ts squadronOrder),
   never a sort of its own */
export function alsoPlansOf(a: Account | undefined, pid: string, iso: string = todayIso()): string | null {
  if (!a || a.master) return null
  const home = homeOn(pid, iso)
  const us = squadronOrder(units().map(u => u.id).filter(u => u !== home && grantOfOn(levelAcct(a), u, iso)?.level === 'admin'), null, u => u, numOf)
  return us.length ? `also plans ${us.map(numOf).join(', ')}` : null
}

/* ANOTHER SQUADRON'S MAN ON THIS SQUADRON'S PAGE — HIS SHORT ROW'S SECOND LINE (his D2625, D2652 N3 e, D2655 D5; the plan
   §19.1 with §21.2's step-0 block; the drawings docs/mock/2026-11-25-msq-pick-guard-q3/drawn/u6-*-folded, s2-16, s2-17).
   The words are the reviewed drawings' own (scripts/handpass/n176/words-r6-users.mjs W6.roleAdmin, W6.roleMaster,
   W6.alsoPlans, W6.alsoViews; words.mjs noSignInOpened), never this file's.
   - his role in words after seat and CAT: "admin", or "master admin, full access"; a member adds nothing, and a man with
     no sign-in has no role;
   - what he already holds of the page's squadron: "also plans 149" (as built), "also views 149"; a master admin nothing
     more (his role already says full access). */
export function shortRoleOf(a: Account | undefined): string | null {
  if (!a) return null
  if (a.master) return 'master admin, full access'
  return isAdminAccount(a) ? 'admin' : null
}
export function holdsHereOf(a: Account | undefined, unit: string, iso: string = todayIso()): string | null {
  if (!a || a.master) return null
  const g = grantOfOn(levelAcct(a), unit, iso)
  const n = numOf(unit)
  return g?.level === 'admin' ? `also plans ${n}` : g?.level === 'view' ? `also views ${n}` : null
}
/* a man with no sign-in, his short row opened: these words in place of the line, Cancel alone ("142's admin" — his own
   squadron's) */
export const noSignInWords = (homeNum: string): string => `No sign-in. Ask ${homeNum}'s admin to give him one first.`
/* the passing note when the short row was judged again at Save and found changed (his D2730 Q13 — these words exactly,
   the callsign from the row) */
export const changedWhileOpenWords = (callsign: string): string =>
  `${callsign}’s row changed while it was open, so nothing was saved. Open it again.`
/* the passing note when "Add a person", half typed, closed because his own move to another squadron landed (his D2826 —
   these words exactly; with no callsign typed his D2902's). `newNum` — his home's number today; `cs` — the callsign as
   typed, trimmed; `oldNum` — the squadron the form was opened on. Used by Admin → Users alone (UsersPanel's judgeAdd). */
export const notAddedWords = (newNum: string, cs: string, oldNum: string): string =>
  cs ? `You are ${newNum}’s from today, so ${cs} was not added to ${oldNum}.`
    : `You are ${newNum}’s from today, so no one was added to ${oldNum}.`
/* the passing note when "Add a person", half typed, closed because his own move TO the squadron the form is on made him
   a member there (his D2961 — these words exactly; with no callsign typed "…so no one was added.", the agent's reading
   of the twin, shown on his page beside it, READING D2961). `num` — that squadron's number; `cs` — the callsign as typed, trimmed. */
export const memberNotAddedWords = (num: string, cs: string): string =>
  cs ? `You are a member of ${num} from today, so ${cs} was not added.`
    : `You are a member of ${num} from today, so no one was added.`
/* the passing note when "Add person" was pressed just past an ordinary midnight, its Post in box never set and nothing
   redrawn: the form is kept as typed and the box now shows today (his D2962 — these words exactly) */
export const newDayWords = 'It is a new day, so Post in now shows today. Check it, then press Add person again.'

/* why a line's buttons (or its Plan alone) are greyed — the words under it — or the line Plan picked carries */
/* (`rolePick` — the role picked in his row's box, not yet saved: a form's value, never the signed-in person's authority) */
/* HAS HIS ACCESS BEEN CHANGED SINCE A ROW OPENED — COUNTED, NEVER ONLY COMPARED (U6's fix round 3 — Astra 2 and the
   security reader's R-1, the host's settling of his D3101: "changed … while the row was open" is any change, one put back
   before the Save too). A row that only compares what he holds now with what he held at its opening cannot see a change
   and its reversal — another admin taking his Plan and giving it back, the admin's own Undo then Redo — and its Save then
   writes over the later act. So a row also holds a MARK: where the command layer's record of changes stood at the press
   that opened it (command/commit.ts — every change that lands is one entry there, a revision of its record, an Undo's
   and a Redo's restore among them), and the sign-in he held. `accessChangedSince` reads every change recorded after the
   mark: a change of his sign-in's row in what a row calls his access — whose it is, its name, its role (and the
   squadron that role is of), the master admin mark, on or off — or ANY change of a line his sign-in holds: given,
   lowered, ended, or ended and made again (a new row each time, so only the record of changes shows it). The row of a
   sign-in counts where it was his before or after the change, or is the one he held at the mark or holds now. What a
   sign-in's row also keeps that is no access (what he has read of his bell, the moments) is not counted, nor his
   callsign or seat (READING D3101 — the build's reading 2, unchanged). A record of changes shorter than the mark (it was cleared) can
   answer nothing: read as changed.
   A SIGN-IN'S ROW WRITTEN WITH NO "BEFORE" IS A CHANGE ONLY WHERE ITS FACTS DIFFER FROM WHAT WAS LAST KNOWN OF IT (U6 fix
   round 4 — the fresh Fable read's finding 1). The first save of sign-ins on a store that never saved them (the demo as
   it first opens) writes EVERY sign-in's row, each with nothing before it (state/accounts.ts writeAccounts): read as
   "nothing → his row", that was a change of every man's access — an open whole row closed with the note and lost what
   was typed, a short row's Save was refused, though nobody had changed that man (one admin alone reached it: a row
   open, then "+ Add a person" with a sign-in). So the mark also holds the facts of the sign-in he held at the opening,
   and the count keeps each sign-in's facts as last known — from the mark, then from each change read: a row with no
   "before" is measured against those, and a sign-in newly made for him (nothing known of it) still counts. */
const acctFacts = (v: any): string | null =>
  (v && typeof v === 'object' ? JSON.stringify([v.pid ?? null, v.name ?? null, v.role ?? null, v.adminOf ?? null, v.master === true, v.on !== false]) : null)
export type AccessMark = { at: number; acct: string | null; facts: string | null }
export const accessMark = (pid: string): AccessMark => {
  const a = accountOfPid(pid)
  return { at: commandStream().length, acct: a?.id ?? null, facts: acctFacts(a) }
}
export function accessChangedSince(pid: string, mark: AccessMark): boolean {
  const stream = commandStream()
  if (stream.length < mark.at) return true
  const accts = new Set<string>()
  const now = accountOfPid(pid)?.id
  if (mark.acct) accts.add(mark.acct)
  if (now) accts.add(now)
  const changes = stream.slice(mark.at).flatMap(env => env.changes).filter(c => c.collection === 'settings' && typeof c.id === 'string')
  const known = new Map<string, string | null>()
  if (mark.acct) known.set(mark.acct, mark.facts)
  let changed = false
  for (const c of changes) {
    if (!c.id.startsWith(ACCOUNT_PFX)) continue
    const id = c.id.slice(ACCOUNT_PFX.length), before = c.before as any, after = c.after as any
    if (before?.pid !== pid && after?.pid !== pid && !accts.has(id)) continue
    accts.add(id)
    const was = before === undefined || before === null ? known.get(id) ?? null : acctFacts(before), is = acctFacts(after)
    known.set(id, is)
    if (was !== is) changed = true
  }
  if (changed) return true
  return changes.some(c => c.id.startsWith(GRANT_PFX) && (accts.has((c.before as any)?.account) || accts.has((c.after as any)?.account)))
}

export function lineState(p: { hasSignIn: boolean; unit: string; now: AccessLine; pick: AccessLine; rolePick: RolePick }): {
  locked: boolean; planOff: boolean; note: string | null
} {
  const n = numOf(p.unit)
  if (!p.hasSignIn) return { locked: true, planOff: true, note: 'Give him a sign-in first to give access.' }
  if (!adminOfUnit(p.unit)) return { locked: true, planOff: true, note: `Only an admin of ${n} can give access to ${n}.` }
  /* Plan of a squadron is given, changed and ended by its own admins or a master admin, never by a Plan holder (his
     D2626; the words final on the section page, D2730) — the signed-in person's right, read afresh (state/accounts.ts
     mayGivePlanNow, the doors' own reader). In today's order, so one reason shows at a time: a Plan held today is locked
     whole for one who may not end it, BEFORE the Member note — so picking Member never unlocks a held Plan line (the U2
     brief's §5, "Pass C") */
  const may = mayGivePlanNow(p.unit)
  if (!may && p.now === 'plan') return { locked: true, planOff: true, note: planWords(p.unit) }
  if (p.rolePick === 'main') return { locked: false, planOff: true, note: 'Plan is for admins only.' }
  if (!may) return { locked: false, planOff: true, note: planWords(p.unit) }
  /* The line under Plan is his words exactly (D3097, card 64's A, worded by a fresh Fable — D3096): it names what Plan
     does not give, so it never claims more than the doors allow (D2626, D2806). It replaced D2211's words. */
  if (p.pick === 'plan') return { locked: false, planOff: false, note: `Full access to ${n}, every page, except making its admins, changing their sign-ins or who has Plan.` }
  return { locked: false, planOff: false, note: null }
}
