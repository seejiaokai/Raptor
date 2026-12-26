// THE ABSENCE RULES AT THE INPUTS DOOR ([ARCH-STACK] step 4 — clash check B7,
// H1, H2, H6; design §25, §26; owner answers A–D, 20 Sep 26).
//
// Every Input write runs through the Raptor inputs door (`runInputWrite`), and
// every undo / redo of Inputs through its restore body; this module is the
// Leave War's seat in both (state/inputgate-hook.ts). One statement of the
// rules, so the Inputs page, the calendar, reassign, the medical cascade and
// the war's own approve / move / remove all obey the same ones:
//
//   1. SICK CUTS LEAVE (H2, §26.1). ATT C / HL / OML filed over a person's
//      leave trims the leave in half-day steps in the same command: a
//      full-day medical removes the leave day; a half-day medical turns a
//      full leave day into the other half, or removes a same-half leave. The
//      charge follows on its own (figures read what is there).
//   2. THE INVARIANT (B7, §25, owner H3-overruled). No two leaves of one
//      person on overlapping TIMES, and no leave over a medical. Refused
//      whole, naming the blocker. Judged only for the records this command
//      changed (their dates, type or times), so an old record elsewhere never
//      blocks an unrelated edit.
//      Leave over RECORDED WORK is NO LONGER refused (owner, 20 Sep 26,
//      setting aside §26.3): it is written, the day goes amber, and the filer
//      is told in the same breath — `vet` returns those notes rather than
//      throwing, so a flag and a door stay separate things.
//   3. A CLASHING INPUT REPLACES AN UNDECIDED BID (owner rule 19 Sep 26 as
//      narrowed by H1 and answer B). Leave, or ATT C / HL / OML, on the same
//      time as a pending or acknowledged bid removes the clashing part of the
//      bid (only the clashing half; the rest keeps its state) in the same
//      command. When anyone but the bid's own person did it, a notice record
//      stays on the war until "OK, seen" (B6). Course, overseas duty, ATT B
//      and everything that never shows on the war leave a bid alone.
//      The war's own writes (approve / move / remove) manage their requests
//      themselves and skip this step (`inDoor`).
//   4. D4069 — on either side of that door, newly covered leave hours
//      remove an overlapping refusal whole, without a notice. Medical
//      never removes a refusal. Approve owns the bids it is deciding.
//
// A restore (undo / redo) runs rule 2 only: it replays exact records.

import { deferEffect as cmdDeferEffect, activeEnvelope, type Change } from '../command'
import { noteReplacedBid } from '../state/notices'
import { CmdRefused } from '../command'
import { HOOKS } from '../engine/hooks'
import { inpId, isLeave, nowStamp, idsOf, namedOf, holds, leadOf } from '../engine/inputs'
import { ownInputOf } from '../engine/inputown'
import { SESSION } from '../state/auth'
import { isMe, me } from '../state/perms'
import { gateCuts, setInputGate } from '../state/inputgate-hook'
import type { InputPerson } from '../engine/schema'
import { buildAbsenceIndex, contribsOfInput, inputDates, rosterBody, warCodeOf, warInputs, warLines, warVisible, type WarInput } from './absences'
import { addDays, warHolding } from './engine'
import { AM, FULL, PM, dayView, forbiddenPair, isLeaveCode, isSickCode, overlaps, winsOf, type Contrib, type Win } from './engine/dayview'
import { creditWins, newRecId, portionOfCode, recsAt, requestWin, type CreditRec, type NoticeRec, type RequestRec, type WarRec } from './engine/warrecs'
import { lwEditLists, rawState, recordsAt } from './state/store'
import { inDoor, leaveReplacements, refreshAbsencesAndRepaint, sliceInput } from './sync'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** '2026-07-18' → '18 Jul'. Exported so the publish door names a day in the
 *  same words this door does. */
export const dm = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const winText = (w: Win) => (w[0] === FULL[0] && w[1] === FULL[1] ? '' : `${hhmm(w[0])}–${hhmm(w[1])}`)
/** A person's callsign, falling back to their id. Exported for the same
 *  reason as `dm` above. */
export const cs = (p: string): string => rosterBody(p)?.cs ?? p
export const typeLabel = (code: string) => (code === 'ATTC' ? 'ATT C' : code === 'ATTB' ? 'ATT B' : code)

/** The fields that decide what an Input claims on the war: who, what, when. A
 *  remark, a document, the `lw` provenance or an acceptance mark is not a new
 *  claim, so it is not re-judged. */
const claimKey = (r: WarInput) => JSON.stringify([idsOf(r).join('+'), r.type, r.date, r.endDate ?? null, r.yr ?? null, !!r.allday, r.half ?? null, r.s ?? null, r.e ?? null])

export type InputClash = {
  who: string; entry: string; existing: string; day: string; hours: string; medical: boolean
}

/** the hours it REALLY covers, where they are one stretch and not the whole day */
const hoursOf = (c: Contrib): string => { const ws = winsOf(c); return ws.length === 1 ? winText(ws[0]!) : '' }
/** what leave over a medical is told, by this gate and by an Undo or Redo (state/undo-wire.ts) */
export const onMedical = (p: string, med: Contrib, day: string): string => {
  const at = hoursOf(med)
  return `${cs(p)} is on ${typeLabel(med.code)} on ${dm(day)}${at ? ` (${at})` : ''} — leave can't go over a medical`
}
function refuse(msg: string, clash: InputClash): never {
  // The passing note still reads the first two arguments. Leave its optional third (a link) empty.
  HOOKS.toast(msg, 'warn', undefined, clash)
  throw new CmdRefused(msg)
}

/* ---- 1. sick cuts leave ------------------------------------------------- */
function sickCutsLeave(changed: WarInput[], changedIds: Set<string>): string[] {
  const said: string[] = []
  for (const med of changed) {
    if (!isSickCode(warCodeOf(med.type))) continue
    /* THE CUT KEEPS THE HOURS THE MEDICAL DOES NOT COVER (owner, 20 Sep 26 —
       "keep leave from 2pm"). Two readings of the same medical, each doing one
       job, and they must not be confused:
         `medWins`   — the REAL hours. Whether this medical touches the leave
                       at all, and how far the surviving piece is pushed clear.
         `medHalves` — the half the six-hour rule DRAWS it in (H2). Which half
                       of a touched day the medical takes.
       A 09:00–14:00 medical draws as a MORNING (five hours, midpoint 11:30),
       so the medical takes the morning and the leave keeps the afternoon — but
       its real hours run to 14:00, so the surviving afternoon starts at 14:00,
       not at 12:01. Reading the cut from the half ALONE left leave standing
       from 12:01 that the invariant then refused, because the real hours were
       still in it: the door cut a leave into a piece it would not accept.
       Reading it from the real hours ALONE took the WHOLE day, which charged
       the man for an afternoon he was free for. */
    const medWins = new Map<string, Win[]>()
    const medHalves = new Map<string, Win[]>()
    /* (a medical entry is one person's; the absence reader is handed his LINE — one man's absences, leavewar/absences.ts) */
    const man = String(leadOf(med) ?? '')
    const lineOf = (r: WarInput) => warLines([r]).find(l => String(l.person) === man) || null
    const medLine = lineOf(med)
    if (!man || !medLine) continue
    for (const [d, c] of contribsOfInput(medLine)) {
      medWins.set(d, [...(medWins.get(d) ?? []), ...winsOf(c)])
      medHalves.set(d, [...(medHalves.get(d) ?? []), c.win])
    }
    for (const leave0 of warInputs().slice()) {
      if (!leave0 || leave0 === med || !holds(leave0, man) || !isLeave(leave0.type)) continue
      if (changedIds.has(String(leave0.iid))) continue   // judged by the invariant instead
      /* HIS part of the leave: where it is filed for several, the cut is worked out on his line first, and only if it
         cuts anything is he given a leave of his own to cut (engine/inputown.ts ownInputOf — the one-rule plan §4.6:
         "sick cuts ONE man's leave out of a leave filed for three; the other two are untouched"). */
      let leave: WarInput | null = lineOf(leave0)
      if (!leave) continue
      const own = new Map<string, Win>()
      /* an overnight leave's tail, keyed by the date it STARTED on (H6: the
         tail counts on the next date, so a next-morning medical cuts it) */
      const tailOf = new Map<string, Win>()
      for (const [d, c] of contribsOfInput(leave)) {
        /* its typed hours (`wins`), never the half it counts as (his D2968): the cut is worked out on the hours it takes */
        if (!c.spill) own.set(d, winsOf(c)[0]!)
        else tailOf.set(addDays(d, -1), c.win)
      }
      /* a shape per date: what survives, and for a trimmed half the exact
         window it survives with, so two dates trimmed differently never merge
         into one run */
      type Shape = { sh: 'keep' | 'drop' | 'am' | 'pm' | 'trim'; s?: number; e?: number }
      const shapes: Array<[string, Shape]> = []
      const cutDays: string[] = []
      for (const d of inputDates(leave)) {
        const lw = own.get(d) ?? FULL
        const mw = medWins.get(d) ?? []
        if (!mw.some(w => overlaps(w, lw))) {
          const tail = tailOf.get(d)
          const next = medWins.get(addDays(d, 1)) ?? []
          if (tail && next.some(w => overlaps(w, tail))) { cutDays.push(addDays(d, 1)); shapes.push([d, { sh: 'trim' }]) }
          else shapes.push([d, { sh: 'keep' }])
          continue
        }
        cutDays.push(d)
        const mh = medHalves.get(d) ?? []
        const medAm = mh.some(w => overlaps(w, AM)), medPm = mh.some(w => overlaps(w, PM))
        /* a leave taking both halves (all day, or its own times across noon)
           keeps the half the medical leaves free (H2), pushed clear of the
           medical's real hours (owner, 20 Sep 26) */
        if (overlaps(lw, AM) && overlaps(lw, PM) && !(medAm && medPm)) {
          const medS = Math.min(...mw.map(w => w[0])), medE = Math.max(...mw.map(w => w[1]))
          const from = leave.allday ? 0 : Number(leave.s), to = leave.allday ? 1439 : Number(leave.e)
          const keep: Shape = medAm
            ? { sh: 'pm', s: Math.max(PM[0], medE, from), e: to }
            : { sh: 'am', s: from, e: Math.min(AM[1], medS, to) }
          // a piece the medical squeezes to nothing is simply gone
          shapes.push([d, keep.s! < keep.e! ? keep : { sh: 'drop' }])
        } else shapes.push([d, { sh: 'drop' }])
      }
      if (!cutDays.length) continue
      /* WHAT HIS LEAVE COSTS ON THOSE DAYS, BEFORE THE CUT (the fix round of pull request 875 — Opus 3): the sentence below
         ended "— that leave goes back to the balance" every time, and since his D2968 a cut may leave the charge where it
         was — LL 10:00–14:00 is half a day, and what an ATT C of 08:00–11:00 leaves of it, 12:01–14:00, is half a day too.
         The clause is kept only where the charge fell. */
      const costDays = new Set([...inputDates(leave), ...cutDays])
      const leaveCost = (): number => {
        const byDay = new Map<string, Contrib[]>()
        for (const r of warInputs()) {
          if (!r || !isLeave(r.type) || !holds(r, man)) continue
          const line = lineOf(r)
          if (!line) continue
          for (const [d, c] of contribsOfInput(line)) if (costDays.has(d)) byDay.set(d, [...(byDay.get(d) ?? []), c])
        }
        let n = 0
        for (const list of byDay.values()) for (const ch of dayView(list).charges) n += ch.amount
        return n
      }
      const costBefore = leaveCost()
      leave = ownInputOf(leave0, man)
      if (!leave) continue
      const runs: Array<{ sh: Shape; from: string; to: string }> = []
      const sameShape = (a: Shape, b: Shape) => a.sh === b.sh && a.s === b.s && a.e === b.e
      for (const [d, sh] of shapes) {
        const last = runs[runs.length - 1]
        if (last && sameShape(last.sh, sh) && addDays(last.to, 1) === d) last.to = d
        else runs.push({ sh, from: d, to: d })
      }
      const pieces: WarInput[] = []
      for (const r of runs) {
        if (r.sh.sh === 'drop') continue
        const piece = sliceInput(leave, r.from, r.to, pieces.length === 0)
        if (r.sh.sh === 'trim') {
          // the overnight tail goes: the leave now ends at midnight (Codex/Opus scenario, H6)
          piece.e = 1439
        } else if (r.sh.sh === 'am' || r.sh.sh === 'pm') {
          /* the surviving window, already pushed clear of the medical above.
             It keeps the half PRESET only when it is exactly that half —
             otherwise it carries its own times, which is how "leave from 2pm"
             is expressed at all (the war reads a real window). */
          piece.allday = false
          piece.s = r.sh.s!
          piece.e = r.sh.e!
          if (r.sh.s === AM[0] && r.sh.e === AM[1]) piece.half = 'am'
          else if (r.sh.s === PM[0] && r.sh.e === PM[1]) piece.half = 'pm'
          else delete piece.half
        }
        pieces.push(piece)
      }
      warInputs().splice(warInputs().indexOf(leave), 1, ...pieces)
      const span = cutDays.length > 1 ? `${dm(cutDays[0]!)}–${dm(cutDays[cutDays.length - 1]!)}` : dm(cutDays[0]!)
      said.push(`${cs(man)}'s ${typeLabel(warCodeOf(leave.type))} on ${span} is cut for the ${med.type}${leaveCost() < costBefore ? ' — that leave goes back to the balance' : ''}`)
    }
  }
  return said
}

/* ---- 2. the invariant ---------------------------------------------------- */
/** Refusals stop the command; the returned notes are things the filer is TOLD
 *  about a write that went through (leave over recorded work — owner, 20 Sep
 *  26). Kept apart on purpose: a refusal is a door, a note is a flag. */
function vet(persons: ReadonlySet<string>, changedIds: ReadonlySet<string>, withWork: boolean): string[] {
  const workNotes: string[] = []
  for (const p of persons) {
    const rows = warLines(warInputs().filter(r => r && r.iid && warVisible(r.type) && holds(r, p))).filter(l => String(l.person) === p)
    const byDate = buildAbsenceIndex(rows).get(p)
    if (!byDate) continue
    for (const [d, list] of byDate) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i]!, b = list[j]!
          if (a.id === b.id) continue
          if (!changedIds.has(a.id) && !changedIds.has(b.id)) continue
          if (!forbiddenPair(a, b)) continue
          const [mine, other] = changedIds.has(a.id) ? [a, b] : [b, a]
          /* the hours the blocker REALLY covers — a medical drawn as a
             morning may be a two-hour appointment, and naming the whole half
             would misdescribe what is in the way (owner, 20 Sep 26) */
          const at = hoursOf(other)
          const clash = {
            who: cs(p), entry: typeLabel(mine.code), existing: typeLabel(other.code), day: dm(d), hours: at,
            medical: isSickCode(other.code) && isLeaveCode(mine.code),
          }
          if (clash.medical) refuse(onMedical(p, other, d), clash)
          refuse(`${clash.who} already has ${clash.existing} on ${clash.day}${at ? ` (${at})` : ''} — ${clash.entry} can't overlap it`, clash)
        }
      }
      if (!withWork) continue
      const war = warHolding(rawState().wars, d)
      if (!war) continue
      /* ONLY A CREDIT THE SCHEDULE EARNED IS EVIDENCE THAT HE WORKED (N13,
         20 Sep 26 — "if I add FO or HO on the leave war or the OIL tracker it
         shouldn't be counting that person as working unless it's stated in
         the input or the schedule").
         This took EVERY credit as attendance, which was harmless only while an
         award and an earned credit could not share a day. It told the filer
         "X is recorded as working on that day — this leave is filed anyway and
         flagged for someone to resolve", and for an award neither half is
         true: `forbiddenPair` exempts an award, so the day never goes amber
         and there is nothing to resolve. The app promised a warning it then
         did not show. N16 is what makes that visible, not what causes it.
         Q7 and B8 — "a hand-typed credit with no times is whole-day work" —
         still stand for the credit they now describe: an AUTOMATIC one whose
         schedule reported no hours. */
      const credits = recsAt(war.recs, p, d).filter((r): r is CreditRec => r.kind === 'credit' && r.oil === 'auto')
      if (!credits.length) continue
      for (const c of list) {
        if (!changedIds.has(c.id) || !isLeaveCode(c.code)) continue
        for (const cr of credits) {
          for (const w of creditWins(cr)) {
            /* (the leave's typed hours — `wins` — as every clash reads them; its `win` is the half it counts as, D2968) */
            if (!winsOf(c).some(x => overlaps(w, x))) continue
            /* LEAVE OVER RECORDED WORK IS FLAGGED, NOT REFUSED (owner, 20 Sep
               26): "does making a hard refusal be a bit contradicting to what
               I'm allowing for the schedule? Currently on the schedule if
               there's a clash I still allow planning but there is just
               flagging." It is. The whole validation engine's doctrine is
               record it, flag it, let a human resolve — a double booking is
               two facts that cannot both be true and the schedule flags it
               rather than blocking the scheduler. The owner had already
               applied that doctrine to this very pair in the other direction
               (work published onto leave: allowed, amber, credit banked until
               resolved), so refusing here made the SAME two facts acceptable
               or forbidden purely by which was entered first.
               So: the leave is written, the day goes amber from this very
               pair in `dayView`, the clash strip names it, and it stands until
               someone removes one side. The filer is told in the same breath,
               so nothing lands silently. */
            const at = winText(w)
            workNotes.push(`${cs(p)} is recorded as working ${at ? `${at} ` : ''}on ${dm(d)} — this ${typeLabel(c.code)} is filed anyway and flagged for someone to resolve`)
          }
        }
      }
    }
  }
  return workNotes
}

/* ---- 3. a clashing claim replaces an undecided bid ---------------------- */
/* A notice group: every notice ONE command made shares it, and "OK, seen"
   clears the group. Unique per command even within one millisecond (Codex
   AS4-003): the time in ms times 1000 plus a rolling counter. */
let GROUP_N = 0
function nextNoticeGroup(): number {
  GROUP_N = (GROUP_N + 1) % 1000
  return Date.now() * 1000 + GROUP_N
}

export interface BidClaim { person: string; date: string; win: Win; byType: string; /** the input that claims it (M4 9.3a) */ iid?: string }

/** Remove the clashing part of every undecided bid the claims overlap — the
 *  one body both doors share (an Input filed on the Inputs page; weekend / PH
 *  work in a publish, answer A). Per person/date the claims' windows are taken
 *  together, so a full-day bid loses only the halves something actually covers
 *  (answer B). A notice goes on the war unless `own(person)` (B6). Runs inside
 *  the caller's command, so its undo brings the bid back. */
export function replaceClashingBids(claims: readonly BidClaim[], byWho: string, own: (p: string) => boolean): string[] {
  const byAddr = new Map<string, { person: string; date: string; wins: Win[]; byType: string; iids: string[] }>()
  for (const c of claims) {
    const k = `${c.person}|${c.date}`
    const e = byAddr.get(k)
    if (e) { e.wins.push(c.win); if (c.iid && !e.iids.includes(c.iid)) e.iids.push(c.iid) }
    else byAddr.set(k, { person: c.person, date: c.date, wins: [c.win], byType: c.byType, iids: c.iid ? [c.iid] : [] })
  }
  const cmd = activeEnvelope()
  const group = nextNoticeGroup()
  const edits: Array<{ personId: string; date: string; drop: string[]; add: WarRec[] }> = []
  const said: string[] = []
  for (const { person: p, date: d, wins, byType, iids } of byAddr.values()) {
    const war = warHolding(rawState().wars, d)
    if (!war) continue
    const hit = (w: Win) => wins.some(x => overlaps(x, w))
    const drop: string[] = []
    const add: WarRec[] = []
    for (const r of recsAt(war.recs, p, d)) {
      if (r.kind !== 'request' || r.state === 'refused' || !hit(requestWin(r.code))) continue
      const bare = r.code.replace(/\*/g, '')
      let keep: RequestRec | null = null
      let gone = r.code
      if (portionOfCode(r.code) === 'full') {
        const amHit = hit(AM), pmHit = hit(PM)
        if (!(amHit && pmHit)) {
          keep = { ...(r as RequestRec), code: amHit ? `${bare}*` : `*${bare}` }
          gone = amHit ? `*${bare}` : `${bare}*`
        }
      }
      drop.push(r.id)
      if (keep) add.push(keep)
      if (!own(p)) {
        /* WHAT THE BID CARRIED, KEPT ON THE NOTICE (M4 9.3a — M3's leftover (7)): a bid replaced whole loses its remarks and
           documents from every record otherwise; a half kept keeps them on itself. Offered onto the replacing leave from
           the day's list (sync.ts carryReplaced). */
        const req = r as RequestRec
        const carried = keep ? {} : {
          ...(req.remarks ? { remarks: req.remarks } : {}),
          ...(req.docIds?.length ? { docIds: [...req.docIds] } : {}),
        }
        const n: NoticeRec = { id: newRecId('n'), kind: 'notice', code: gone, was: 'pending', byType, byWho, seq: group, at: nowStamp(), ...carried, ...(iids[0] ? { iid: iids[0] } : {}) }
        add.push(n)
        /* …and his ONE bell line is the Inputs door's own, naming the bid (9.3a, D1142): "You were added · replaces your LL
           bid" — noted for this command's notice pass (a member's own filing over his own bid tells him nothing: own(p)) */
        for (const iid of iids) noteReplacedBid(cmd, iid, p, r.code)
      }
      /* the half that went, after the code as AM / PM (his D1525): "your LL (AM) bid on 10 Feb" */
      said.push(`${own(p) ? 'your' : `${cs(p)}'s`} ${bare}${keep ? ` (${gone.startsWith('*') ? 'AM' : 'PM'})` : ''} bid on ${dm(d)}`)
    }
    if (drop.length) edits.push({ personId: p, date: d, drop, add })
  }
  /* (lenient: a day the war refuses — another squadron's now, A7 — keeps its bid as it was, and the filing still goes) */
  if (edits.length) lwEditLists(edits, true)
  return said
}

function replaceBids(changed: WarInput[]): string[] {
  /* B6 — whose bid it was is decided by the SIGNED-IN PERSON ([ACCOUNTS], D166 (5),
     26 Sep 26), whatever his role: his own bid replaced by his own input says "your …
     bid" and leaves no notice; anyone else's gets a notice naming who did it, by
     callsign. (It used to be decided by the login's role — a real admin was "always
     someone else acting for the member" and wrote "an admin" — because the admin had no
     person of his own: "View as" was only a lens. Fable R1-6.) */
  const own = (p: string) => isMe(p)
  const mine = me()
  const who = SESSION ? (mine ? cs(mine) : 'someone') : 'the Inputs page'
  const claims: BidClaim[] = []
  for (const row of changed) {
    if (!isLeave(row.type) && !isSickCode(warCodeOf(row.type))) continue
    /* a medical claims the hours it really covers, not the whole half it is
       drawn in (owner, 20 Sep 26) — an afternoon bid survives a two-hour
       morning appointment */
    for (const line of warLines([row]))
      for (const [d, c] of contribsOfInput(line) as Array<[string, Contrib]>)
        for (const w of winsOf(c)) claims.push({ person: String(line.person), date: d, win: w, byType: String(row.type), ...(row.iid != null ? { iid: String(row.iid) } : {}) })
  }
  return replaceClashingBids(claims, who, own)
}

/* ---- the gate ------------------------------------------------------------ */
function snapshot() {
  const claims = new Map<string, string>()
  const leaves = new Map<string, WarInput>()
  for (const r of warInputs()) {
    if (!r?.iid || !warVisible(r.type)) continue
    const id = String(r.iid)
    claims.set(id, claimKey(r))
    // A form can edit the times or the people in place. Keep the old claim
    // even if this row disappears in a split or is replaced under a new id.
    if (isLeave(r.type)) leaves.set(id, { ...r, people: namedOf(r).map(({ p }: InputPerson) => ({ p })) })
  }
  return { claims, leaves }
}

// Compare the final leave rows after any medical cuts. A new id alone does
// not add any hours. Include the old side of deletions for the same reason.
function clearRefused({ claims, leaves }: ReturnType<typeof snapshot>): boolean {
  const changes: Change[] = []
  for (const after of warInputs()) {
    if (!after?.iid || !isLeave(after.type)) continue
    const id = String(after.iid)
    const before = leaves.get(id)
    leaves.delete(id)
    if (before && claims.get(id) === claimKey(after) && (before.lw && before.lwU) === (after.lw && after.lwU)) continue
    changes.push({ collection: 'inputs', id, op: 'put', before, after })
  }
  if (!changes.length) return false
  for (const [id, before] of leaves) changes.push({ collection: 'inputs', id, op: 'delete', before })
  const { days, removed } = leaveReplacements(changes)
  const edits: Parameters<typeof lwEditLists>[0] = []
  for (const [key, { personId, date }] of days) {
    const drop = removed(key, recordsAt(personId, date)).map(r => r.id)
    if (drop.length) edits.push({ personId, date, drop, add: [] })
  }
  lwEditLists(edits)
  return edits.length > 0
}

function apply(before: unknown): void {
  const prior = before as ReturnType<typeof snapshot>
  const changed: WarInput[] = []
  for (const r of warInputs()) {
    if (!r || !namedOf(r).length || !warVisible(r.type)) continue
    inpId(r)
    if (prior.claims.get(String(r.iid)) !== claimKey(r)) changed.push(r)
  }
  if (!changed.length) {
    // A change of approving squadron can bring leave onto this war without changing its hours.
    if (clearRefused(prior)) refreshAbsencesAndRepaint()
    return
  }
  const changedIds = new Set(changed.map(r => String(r.iid)))
  const cut = sickCutsLeave(changed, changedIds)
  const overWork = vet(new Set(changed.flatMap(r => namedOf(r).map((e: InputPerson) => String(e.p)))), changedIds, true)
  const replaced = inDoor() ? [] : replaceBids(changed)
  clearRefused(prior)
  const msgs = [...cut, ...overWork, ...(replaced.length ? [`This replaces ${replaced.join(', ')} on the Leave War`] : [])]
  /* each leave cut and each bid replaced, one line each, in the warning's own words — for a sheet that asks before the
     change (D1023: the upchit sheet); leave over recorded work is a flag, not a cut, so it is not among them */
  gateCuts([...cut, ...replaced.map(b => `This replaces ${b} on the Leave War`)])
  /* AMBER, BECAUSE THESE ARE WARNINGS (owner, 21 Sep 26). They went out on the
     plain face, which is the one used for "Saved" — so the app said a medical
     had cut someone's leave, or that a man is recorded as working the day the
     leave was just filed on, in exactly the voice it says nothing happened.
     The tint also buys the longer hold, which is what he asked for: these are
     whole sentences and several of them can arrive at once. Nothing is
     refused here — the owner's doctrine is record it, flag it, let a human
     resolve — so the colour is the entire signal. */
  /* …SAID ONLY ONCE THE CHANGE LANDS ([LW-M1-READ-LEFTOVERS] (2), M3 §4): this runs inside the filing's command, before
     the commit's own checks — a filing the commit then refused said "This replaces your LL bid" of a bid still there. The
     note rides the command as a deferred effect, which a refused command throws away; outside a command it is said now. */
  if (msgs.length) {
    const say = () => HOOKS.toast(msgs.join(' · '), 'warn')
    if (!cmdDeferEffect(say)) say()
  }
  refreshAbsencesAndRepaint()
}

function vetRestore(iids: ReadonlySet<string>, persons: ReadonlySet<string>): void {
  vet(persons, iids, false)
}

export function installInputGate(): void {
  setInputGate({ snapshot, apply, vetRestore })
}
