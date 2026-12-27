/* ADMIN → USERS — A PERSON'S ACCESS, THE READS BEHIND HIS OPENED ROW (pure reads, no screen; ui/UserAccess.tsx draws them —
   his D2303 design B, D2306, D2320, D2336, D2211; pictures rB1–rB4, p2a, p2b). Kept apart from the screen file so it
   hands out screen parts alone (the code check's only-export-components). */
import {
  ACCOUNTS_LIST, ACCOUNT_PFX, accountOfPid, accountRowsNow, accountsReadFrom, accessFactsOf, levelAcct, isAdminAccount, mayGivePlanNow, planWords, type Account, type AccountRole, type AccessLine,
} from '../state/accounts'
import { commandStream } from '../command'
import { units, unitById, grantOfOn, grantBefore, homeOn, homeBefore, todayIso } from '../state/units'
import { adminOfUnit } from '../state/perms'
import { SESSION } from '../state/auth'
import { squadronOrder, GRANT_PFX, type UnitRows } from '../state/units-model'

export type RolePick = AccountRole | 'master'
export const numOf = (u: string): string => String(unitById(u)?.num ?? u)
const actor = (): Account | undefined => (SESSION ? ACCOUNTS_LIST.find(a => a.id === SESSION.user) : undefined)
export const actorIsMaster = (): boolean => actor()?.master === true

/* his role as the box shows it: the master mark first, then the role his account gives today (UsersPanel's roleNow) */
export const rolePickOf = (a: Account | undefined, roleNow: AccountRole): RolePick => (a?.master ? 'master' : roleNow)

/* each other squadron's line as it stands today: Plan ("plan"), View, or none (`rows` — the squadron rows to read instead
   of the store's: an Undo or Redo step's outcome, judged before it is taken — G1-4, UsersPanel's afterStep) */
export function accessLinesOf(a: Account | undefined, pid: string, iso: string = todayIso(), rows?: UnitRows): Record<string, AccessLine> {
  const out: Record<string, AccessLine> = {}
  const home = rows ? homeBefore(pid, iso, rows) : homeOn(pid, iso)
  for (const u of rows ? rows.units : units()) {
    if (u.id === home) continue
    const g = a ? (rows ? grantBefore(levelAcct(a), u.id, iso, rows) : grantOfOn(levelAcct(a), u.id, iso)) : undefined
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
/* …and where his own Undo or Redo changed that man: the Undo's own note stands, and says after itself only what of his is
   gone (the full check, 27 Dec 26: "so nothing was saved" was read of the Undo, which had gone through; "unsaved", since the
   change just undone was his change to that row too). `what`: the row, or a request being given access */
export const unsavedLostWords = (callsign: string, what: 'row' | 'request', boxes: number): string =>
  `Your unsaved ${boxes > 1 ? 'changes' : 'change'} to ${callsign}’s ${what} ${boxes > 1 ? 'were' : 'was'} lost.`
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
   and a Redo's restore among them), and the sign-in he held. `accessChangedSince` reads every command recorded after
   the mark: a change of his sign-in in what the access readers read of it (below), or ANY change of a line his sign-in
   holds: given, lowered, ended, or ended and made again (a new row each time, so only the record of changes shows it).
   What a sign-in's row also keeps that is no access (what he has read of his bell, the moments) is not counted, nor his
   callsign or seat (his D3168, 3 Dec 26, and D3167 for his own Undo counted too — his answer to D3101's open point,
   U6's build report §1 item 2). A record of changes shorter than the mark (it
   was cleared) can answer nothing: read as changed.
   HIS SIGN-IN IS READ THE STORE'S OWN WAY, BEFORE AND AFTER EACH COMMAND — THE COUNT KEEPS NO RULE OF ITS OWN (U6 fix
   round 5, a reshape: the narrow read of round 4 — Astra, the fresh Opus, the fresh Fable). Rounds 3 and 4 judged each
   changed ROW by hand, and so re-derived a rule the store owns: no stored sign-in row means the seeded list
   (state/accounts.ts accountsLoad). The first save of sign-ins on a store that never saved them (the demo as it first
   opens) writes EVERY sign-in's row with nothing before it, and the Undo of that save takes every row out again —
   neither changes anyone, and a count of rows read each in turn as a change of every man (round 4 cured the first by
   a patch, and its mirror slipped): an open whole row closed with the note and lost what was typed, a short row's Save
   was refused. So the count now:
   1. rebuilds the stored sign-in rows as they stood at the mark — the rows now, with every change after the mark taken
      back, newest first;
   2. walks forward one command at a time, and before and after each command that touched a sign-in's row reads the
      sign-ins as the app reads them from those rows (accountsReadFrom — the loader's own body, the seeded list where no
      row is stored) and takes HIS: every sign-in on his `pid`, and every sign-in id he has held (the mark's among them);
   3. compares the two readings by what the access readers read of a sign-in (accessFactsOf — the level reader's own
      account, its name, on or off; the day an admin role was given is in it, which rounds 3–4's hand-picked list left
      out). A command after which the reading differs is a change — one put back by a later command too, since it was a
      change where it landed; a sign-in newly made for him, moved on or off him, or really removed while other rows
      stay stored, each differ. A first save and its Undo leave the reading as it was.
   The roster is not rebuilt (the record of changes is asked about sign-ins alone): a row is read whoever its man is
   today, so a man deleted since still reads as changed by the command that took his sign-in.
   `step` — AN UNDO OR REDO NOT YET TAKEN, counted as one command more after the record's last (G1-4, the second Fable
   check's F8: UsersPanel's afterStep asks whether the step would close his row, before it is taken). */
export type AccessMark = { at: number; acct: string | null }
export const accessMark = (pid: string): AccessMark => ({ at: commandStream().length, acct: accountOfPid(pid)?.id ?? null })
type StepImage = { collection: string; id: unknown; op?: string; before?: unknown; after?: unknown }
const acctRowId = (c: { collection: string; id: unknown }): string | null =>
  (c.collection === 'settings' && typeof c.id === 'string' && c.id.startsWith(ACCOUNT_PFX) ? c.id.slice(ACCOUNT_PFX.length) : null)
export function accessChangedSince(pid: string, mark: AccessMark, step?: { changes: readonly StepImage[] }): boolean {
  const stream = commandStream()
  if (stream.length < mark.at) return true
  const past: ReadonlyArray<{ changes: readonly StepImage[] }> = stream.slice(mark.at)
  const envs = step ? [...past, step] : past
  const held = new Set<string>()
  if (mark.acct) held.add(mark.acct)
  const lineOfHis = (): boolean => envs.some(env => env.changes.some(c => c.collection === 'settings' && typeof c.id === 'string' && c.id.startsWith(GRANT_PFX)
    && (held.has((c.before as any)?.account) || held.has((c.after as any)?.account))))
  /* (no sign-in's row touched since the mark — every draw of an open row but a few: his sign-in is the mark's) */
  if (!envs.some(env => env.changes.some(c => acctRowId(c) != null))) return lineOfHis()
  /* 1. the rows as they stood at the mark (a step not yet taken is not in the rows now: only the record's are taken back) */
  const rows = accountRowsNow()
  for (let i = past.length - 1; i >= 0; i--) {
    const cs = past[i].changes
    for (let j = cs.length - 1; j >= 0; j--) {
      const id = acctRowId(cs[j])
      if (id == null) continue
      if (cs[j].before == null) rows.delete(id); else rows.set(id, cs[j].before)
    }
  }
  /* 2, 3. his sign-ins as the app reads them, before and after each command */
  const his = (): string => {
    const list = accountsReadFrom(rows, undefined, () => undefined)
    for (const a of list) if (a.pid === pid) held.add(a.id)
    return JSON.stringify(list.filter(a => held.has(a.id)).map(accessFactsOf).sort())
  }
  let was = his()
  for (const env of envs) {
    let touched = false
    for (const c of env.changes) {
      const id = acctRowId(c)
      if (id == null) continue
      touched = true
      if (c.op === 'delete' || c.after == null) rows.delete(id); else rows.set(id, c.after)
    }
    if (!touched) continue
    const is = his()
    if (is !== was) return true
    was = is
  }
  return lineOfHis()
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
