/* THE ONE LIST'S SAVE ([OIL-ASK-NOTIFY] — owner D782, 12 Oct 26: "can the admin answering all the inputs for oil that day
   have a consolidated list that's easy to select oil yes or no for them? And a yes to all or no to all kinda button";
   D783: the list as drawn — docs/mock/2026-10-12-oil-notify/*-hol-3-list.png; the plan
   docs/superpowers/plans/2026-10-12-oil-ask-notify-plan.md §3.2).

   WHAT THE LIST HOLDS is worked out live, never stored (leavewar/sync.ts oilOpenOn): every input on the programme whose
   OIL question has no answer for a day of the run. The window (ui/OilDayList.tsx) keeps only what was picked.

   THE SAVE writes the picked answers in ONE command — one Undo step for the lot. For each input, each of its
   UNANSWERED days IN THE RUN gets its amount (Yes: what its own hours give that day, the amount the single question
   offers) or 0 (No — an answer too). Its other days are not touched: a Friday-to-Saturday input answered here for the
   Friday holiday keeps whatever its Saturday says. Each answer is the input's own ONE answer, for everyone in it
   (D762), stamped as the window's answer-only save stamps it (who changed it, when).
   Only a scheduler — the list is his (D782); a member answers for his own input in its own window, as before. What is
   listed is found again at the save: an input answered or deleted while the list was up is simply not written — and a
   row a day of which opened after its Yes or No was pressed is not answered by it, nor is an input for other people than it
   was pressed for, of another kind or worth another amount (OilPicked, below).
   It lists the squadron's open inputs, one its reader may not answer among them; WHO may answer is the gate's alone
   (state/perms.ts), and such a row picked by hand is refused there, aloud, the list staying up. */
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { pageUnit, adminOfUnit } from '../state/perms'
import { todayIso } from '../state/units'
import { noteQuietOil } from '../state/notices'
import { activeEnvelope } from '../command'
import { stampChanged } from '../state/inputstamp'
import { oilOpenOn, type OilOpen } from '../leavewar/sync'
import { mergeOil, saveBatchX } from './inputedit'
import { samePeople } from './peoplepick-model'
import { sayDate } from './daysfmt'

export type OilPick = 'y' | 'n'
/** A PICK KEEPS THE DAYS IT WAS MADE FOR (the fix design of 22 Dec 26, correction 9). The list is read live while the page
 *  behind it works (D641), so an Undo there can open a day again: Yes pressed while a Sat–Sun duty had only its Sunday
 *  open then answered the Saturday too, a day nobody had been asked about. A DAY OPENED AGAIN THAT IT WAS NOT MADE FOR PUTS IT OUT
 *  (23 Dec 26, two walkers): cut to its own days it stood lit on a row the heading counted as still to answer, and Save wrote part
 *  of the row and left the rest unanswered with no word. Days only taken away leave it standing, for the days left.
 *  …AND THE PEOPLE IT WAS MADE FOR (`who`; the read of 22 Dec 26 — D762, D783): Yes picked for Cinder's duty, the duty handed back to Hex behind the list, gave Hex the OIL.
 *  …AND THE AMOUNT ITS BUTTON SAID (`amt`; 23 Dec 26): "Yes · FO" picked, the duty then two hours again by his own Undo, stood lit as
 *  "Yes · HO" and Save wrote the half day. …AND THE KIND IT WAS MADE OF (`type`; the fifth read, 23 Dec 26): a Yes picked for a Duty
 *  that his Undo makes a Meeting again is dropped too, as every question on screen is another one then (ui/oilkey.ts). A
 *  bare 'y' or 'n' is every day still open, for whoever is in it — a caller with no window up, so nothing can have changed
 *  since. */
export type OilPicked = OilPick | { v: OilPick; days: readonly string[]; who: readonly string[]; amt: OilOpen['amt']; type: string }
/** the pick as it stands on the input NOW (`o`): what was pressed, for the days still open, EVERY ONE of which it was made for; null
 *  where nothing was picked, the input is for other people (their order is no difference), of another kind or worth another
 *  amount, a day is open that it was not made for, or none is open any more. The window draws by it and the Save writes by it. */
export function pickOn(p: OilPicked | undefined, o: Pick<OilOpen, 'days' | 'who' | 'amt' | 'type'>): { v: OilPick; days: string[]; who: readonly string[]; amt: OilOpen['amt']; type: string } | null {
  if (!p) return null
  const { v, days: pressed, who, amt, type } = typeof p === 'string' ? { v: p, ...o } : p
  if (!samePeople(who, o.who) || amt !== o.amt || type !== o.type) return null
  const made = new Set(pressed)
  return o.days.length && o.days.every(d => made.has(d)) ? { v, days: [...o.days], who, amt, type } : null
}

/** AN ADMIN OF THE LIST'S SQUADRON (the blind read's R3 — the reshape plan §19b; D2201, D2241): the role in force is admin
 *  (canEditSched — the member view is a member, D292) and his level in that squadron today is admin — at home there, by
 *  Plan of it, or a master admin (accounts.ts levelIn, the one reader). The list's window and its Save both ask it. A
 *  session with no account behind it (a hand-made test session) answers for the page's own squadron only, as
 *  perms.ts adminOfPage does. Step A (the second-half plan §2 item 1, its "named squadron" kind): the one body is
 *  perms.ts adminOfUnit — the role in force asked of the role, never of the squadron in view, so a View holder with
 *  149 picked still answers 142's list. */
export function adminOfList(unit: string): boolean {
  return adminOfUnit(unit, todayIso())
}

/** Save the picked answers for the squadron the list lists (`unit` — its own page's squadron where not handed one).
 *  Answers how many inputs were answered; -1 where the save was refused (it said why).
 *  `quiet` — the list opened by itself (ui/pops.ts OILLIST): the people in the inputs are not told of these answers (D781, D818); of
 *  every other list's they are (D4762). */
export function saveOilDay(from: string, to: string, picks: Readonly<Record<string, OilPicked | undefined>>, unit: string = pageUnit('own', todayIso()), quiet = false): number {
  /* (THE LIST'S OWN SQUADRON — R3: it saved only the reader's home squadron's answers, so the master admin answering 149's
     list from his 142 page wrote nothing; its door now asks "an admin of that squadron", the role in force) */
  if (!adminOfList(unit)) { HOOKS.toast('Only a scheduler can answer from this list', 'warn')   /* (its family's words — his D2521 Q4c) */; return -1 }
  const todo = oilOpenOn(from, to, unit).flatMap(o => { const p = pickOn(picks[o.iid], o); return p ? [{ iid: o.iid, ...p }] : [] })
  if (!todo.length) return 0
  let n = 0
  const out = saveBatchX(() => {
    for (const o of todo) {
      const r: any = INPUTS.find((x: any) => String(x.iid) === o.iid)
      if (!r) continue
      r.oil = mergeOil(r, Object.fromEntries(o.days.map(iso => [iso, o.v === 'y' ? o.amt : 0])))
      stampChanged(r)
      if (quiet) noteQuietOil(activeEnvelope(), o.iid)
      n++
    }
    return true
  })
  if (!out.ok) return -1
  HOOKS.toast(n === 1 ? 'OIL answered for 1 input' : `OIL answered for ${n} inputs`, 'ok')
  return n
}

/** WHAT A NEW PUBLIC HOLIDAY PUTS OUT OF DATE, said before it is saved (multi-squadron batch 1, step 4 — D2184 R32): the
 *  form's own squadron's published days on its dates were published as working days and must be published again before
 *  their OIL is earned (the day's own amber line says so after, D2003). In his words, D2207 — no squadron's number, since
 *  the holiday is only its own squadron's (D2195): "Already published as working days: Wed 15 Jul and Thu 16 Jul.
 *  Publish them again so the crew on them earn OIL for the holiday." (one day: "Already published as a working day: Wed
 *  15 Jul. Publish it again so the crew on it earn OIL for the holiday."). Here, not in HolidaysPanel.tsx, so that file
 *  exports its window only (the code check's one-component-file rule). '' where nothing is. */
export function outOfDateSaid(list: { unit: string; days: string[] }[]): string {
  const days = [...new Set(list.flatMap(x => x.days))].sort()
  if (!days.length) return ''
  const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
  const said = and(days.map(sayDate))
  return days.length === 1
    ? `Already published as a working day: ${said}. Publish it again so the crew on it earn OIL for the holiday.`
    : `Already published as working days: ${said}. Publish them again so the crew on them earn OIL for the holiday.`
}
