/* THE NOTE AFTER A SAVE THAT LEAVES NOBODY BUT A MASTER ADMIN ABLE TO PLAN A SQUADRON (his D4720, 28 Dec 26 — "Saved. Only a
   master admin can plan 150 now. Ask one to make an admin of 150."). Such a save goes through (state/lastadmin.ts: a squadron
   with no admin of its own is not protected), so the app says what it has just cost, once, in the press's own note.

   - `plansNow` is read just before the press writes; `planLost` compares it with what stands ONCE THE PRESS HAS SETTLED, a
     posting it let run included: an Enable, a new admin or an Undo can free a posting that was waiting, and that posting can
     end the last Plan. The sentence is then true, he is there to read it, and it does not say what caused it.
   - Said by Admin → Users' presses (ui/UsersPanel.tsx) and by the one Undo and Redo (state/undo-wire.ts), nobody else: not
     the Leave War's own presses (its posting sheet foretells it — state/planahead.ts), nor the app's own posting run.
   - Who can plan it is read by the last-admin rule's own questions (lastadmin.ts plannersOn), never a second reading here.
   Reads only; nothing is stored. */
import { PEOPLE } from '../engine/people'
import { ACCOUNTS_LIST, accountById, mayGivePlanNow } from './accounts'
import { canSignIn } from './lastadmin'
import { inSquadronOrder } from './perms'
import { plannersIn, todayIso, unitById, unitRows, units } from './units'

const person = (pid: string): any => (PEOPLE as any)[pid]
const planners = (unit: string): string[] => {
  const p = plannersIn(unitRows(), ACCOUNTS_LIST, person, unit, todayIso())
  return [...p.own, ...p.plan].map(a => a.id)
}

/** each squadron, and the sign-ins that can plan it today — ids copied at once, as the people and the rows change in place */
export type PlansWas = ReadonlyMap<string, readonly string[]>
export const plansNow = (): PlansWas => new Map(units().map(u => [u.id, planners(u.id)]))

/* one of its planners made a master admin keeps full access of it, and has lost it nothing (D4720's choice) */
const signsIn = (id: string): boolean => { const a = accountById(id); return !!a && canSignIn(a, person) }
const masterNow = (id: string): boolean => signsIn(id) && accountById(id)!.master === true

/** the squadrons somebody could plan at `was` and nobody but a master admin can now, his own first then by number: one that
 *  stands no more is not one, nor one whose planner has been made a master admin */
export function planLost(was: PlansWas): string[] {
  return inSquadronOrder([...was].filter(([unit, had]) => had.length && unitById(unit) && !planners(unit).length && !had.some(masterNow)).map(([unit]) => unit))
}

/** THE PLANS A STEP'S UNDO WOULD HAVE BROUGHT BACK AND DID NOT (the code read of 28 Dec 26): `rows`, the Plans among what
 *  the step holds; the squadrons of those that stand no more, where nobody but a master admin can plan them now. "Made a
 *  member" undone by an admin who may not give that Plan puts the role back alone (D2626), and he reads why it is not all
 *  mended. Not where its holder cannot sign in now: the step cost that squadron nothing, whether the Plan came back or not
 *  (D4720 speaks where somebody else could plan it before; the reads of the fixes, 29 Dec 26). Nor where he is a master admin now, as above */
export const planNotBack = (rows: readonly { unit: string; account: string }[]): string[] =>
  inSquadronOrder([...new Set(rows.filter(r => unitById(r.unit) && !planners(r.unit).length && signsIn(r.account) && !masterNow(r.account)).map(r => r.unit))])

const numOf = (unit: string): string => String(unitById(unit)?.num ?? unit)
/** "150", "150 and 151", "150, 151 and 152" — every one named (his D2336) */
export const planLostNums = (list: readonly string[]): string => {
  const nums = list.map(numOf)
  return nums.length < 2 ? nums.join('') : `${nums.slice(0, -1).join(', ')} and ${nums[nums.length - 1]}`
}
/** what to do about it: how a master admin makes an admin there; anyone else, whom to ask. The reader who may make one is
 *  the one the app would let (accounts.ts mayGivePlanNow), so a master admin in the member view reads "Ask one" */
export const planLostEnding = (list: readonly string[]): string => {
  const may = list.every(mayGivePlanNow)
  if (list.length === 1) return may ? `Make an admin of ${numOf(list[0]!)} on its Admin → Users.` : `Ask one to make an admin of ${numOf(list[0]!)}.`
  return may ? 'Make an admin of each on its own Admin → Users.' : 'Ask one to make an admin of each.'
}
export const planLostWords = (list: readonly string[]): string => `Only a master admin can plan ${planLostNums(list)} now. ${planLostEnding(list)}`

/** a receipt with the two sentences after it, a full stop between where the receipt ends in none; `lost` false: the receipt alone */
export function withPlanLost(receipt: string, was: PlansWas): { msg: string; lost: boolean } {
  const list = planLost(was)
  return list.length ? { msg: `${receipt}${/[.!?]$/.test(receipt) ? '' : '.'} ${planLostWords(list)}`, lost: true } : { msg: receipt, lost: false }
}
