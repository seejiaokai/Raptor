/* Editing ONE personal input, wherever it is read from.
   ------------------------------------------------------------------------
   The Inputs page has had a row editor since Aug 26; the owner asked (10 Aug
   26) for the same edit — times, type, remarks and delete — from Edit Schedule
   and the schedule board, writing back to the Inputs page. Two editors over one
   list is how the two drift apart, so everything that is genuinely the EDIT
   lives here and both surfaces call it: the halves, the span control, the draft
   shape, the commit (including the accepted-row relink, which is the part that
   is easy to get wrong) and the delete.

   What is NOT here is the Inputs page's own furniture — the calendar, the
   `till` remarks tail, the pins and the flashes. Those belong to a page that
   is a list; the dialog is a single row, opened from a day. */
import { isOD, inputDormant, INPUTS, INPUT_TYPES, TYPE_GROUPS, TYPE_FAMILY_LABEL, titleOf, DATES, inpId, inpMeta, inpType, typeGroup, isoLabel, inputCoversDate, isPersonal, isUnavail, isSansAvail, isUpchit, isDownchit, isLeave, needsDoc, defaultAllday, dateOrd, dateIx, baseYear, remarksTyped, oilAsks, oilNeverEarns, oilSilent, nowStamp, placeholderProblem, idsOf, leadOf, firstOf, namedOf, holds, isPlaceholderInput, shapeProblem, inputStampISO, inpLabel, filingOf, landsUnavail, listedUnavail, isOther, isFly, toOf, placeOf, inputSpanIso, inputUnitOf, noneRemain, settleStamp as settleStampOf } from '../engine/inputs'
import { upchitTrimPlan, upchitEffects, upchitDeletePlan, newMedTrimPlan, medClashes, subtractSpans, medStartOrd, medEndOrd, ordLabel, firstEndIso, firstEndOrd } from '../engine/medical'
import { OilConfirm } from './OilConfirm'
import { DocConfirm } from './DocConfirm'
import { docFields, rowDocIds } from '../state/docs'
import { acceptInput } from '../engine/slots'
import { iuParts } from '../engine/keys'
import { ownInputOf, toPeople, markFirst, putPerson, takePerson, swapPerson, pieceOf } from '../engine/inputown'
import { rowInputOf, noteOwnOf } from '../engine/rowinput'
import { DAYS } from '../engine/data'
import { PEOPLE, isSpecial, sansFiler, sansOnP, sansOpenFrom } from '../engine/people'
import { isoDayWords } from '../engine/weekstash'
import { hhmm, parseHM, hmOK } from '../engine/time'
import { HOOKS } from '../engine/hooks'
import { inputRef, noteBecame } from '../leavewar/state/moved'
import { lockedWeekNote } from '../engine/publish'
import { logAction, elogSweep, todayIso } from '../engine/editlog'
import { elogReason } from '../state/changelines'
import { stampPlaced, stampChanged } from '../state/inputstamp'
import { writeInputsBatch, tryInputsBatch, notify, protectedDates, inputProtected } from '../state/store'
import { hearGateCuts } from '../state/inputgate-hook'
import { oilAskPlan } from '../leavewar/sync'
import { leaveKey } from '../leavewar/absences'
import { voidedOil, repricedOil } from '../engine/oil'
import { CmdRefused } from '../command'
import { PLANPUCKS, DAYRMK } from '../state/plan'
import { CURWEEK } from '../engine/waves'
import { rosterOf, rosterToday } from '../engine/roster'
import { UNIT } from '../engine/unitview'
import { keyToIso, mondayOf } from './weeknav'
import { canEditOwn, canEditSched } from '../state/auth'
import { me, isMe, mayEditInput, mayDeleteInput, mayFileInputFor, membersFileOn, memberFilesForOthers, filerAfter, filerSwitchedOff, filedForOther, filerStillOfIt, mayMovePlace, pageUnit, inputWhoProblemNow } from '../state/perms'
import { accountOfPid, isAdminAccount } from '../state/accounts'
import { unitById, homeOn, homeChangesOn } from '../state/units'
import { pageIsHome } from '../state/inputsqn'
import { noticeDay, noticeRun, sansDaysWords } from '../state/notices'
import { isUnitId } from '../storage/unitid'
import { INPEDIT, setInpEdit, setOilAsk, setMedMove } from './pops'
import { oilDayWords } from './oildaywords'
import { OILWAIT, type OilWaitKind } from '../state/view'
import { holdForOil } from './oilwait'
import { RangeCal } from './RangeCal'
import { toastIsReceipt } from './toast'
import { changedParts } from './inputparts'
/* The Leave War seam (sync.ts is the one crossing point, .claude/rules/seams/leave-war.md
   §Architecture): retracting a synced row's war cells when it is edited or deleted
   here — not a new seam, a Raptor-side caller of the existing one. */

/* THE ROSTER LIST, one place — the Inputs page's add form, its own row
   editor and this dialog's new Person field must never disagree on who is
   offered or in what order, so all three call this rather than each sorting
   PEOPLE their own way. */
/* …of ONE squadron (multi-squadron step 3 — engine/roster.ts): the schedule in view's by default (the board, the palette,
   reassign); the Inputs page and its calendars pass the signed-in person's own (state/perms.ts myUnit — D2132) */
/* …ON A DAY (the reshape plan §3.3 C6): the draft's first day for whose roster a picker lists, the day acted on for the
   board's reassign pool — never today's by default (`iso` left out: today, kept only while the Inputs page's own caller
   moves, the reshape's phase 3 contract) */
export const rosterOptions = (unit: string = UNIT, iso: string = rosterToday()) => rosterOf(unit, iso).filter(id => !PEOPLE[id].archived)
  .sort((a, b) => PEOPLE[a].cs.localeCompare(PEOPLE[b].cs))
/* [ARCH-STACK] step 4 (clash check H5, owner answer C, 20 Sep 26): an admin
   can still FILE leave for someone who has posted out (clearing leave) or has
   not posted in yet — so the Inputs page's own person pickers offer the
   archived bodies too, in their own group below the roster. Every OTHER roster
   surface (the board, the palette, reassign) keeps rosterOptions(). */
/* never a DELETED man — he is on no list ([POST-OUT-OUTCOMES], D287, D299) */
export const archivedOptions = (unit: string = UNIT, iso: string = rosterToday()) => rosterOf(unit, iso).filter(id => PEOPLE[id].archived && !PEOPLE[id].special && !PEOPLE[id].deleted)
  .sort((a, b) => PEOPLE[a].cs.localeCompare(PEOPLE[b].cs))

/* ---- WHOM MAY HE FILE THIS DRAFT FOR — ONE WHOLE-DRAFT ANSWER AT THE WINDOW (the reshape plan §3.3 C6 — Astra 5, Opus M5;
   D2221 as D2240 and D2241 read it). A first day is not enough: Ranger is 142's on a draft's first day and 149's after it,
   so a first-day picker offered him to Hunter, 142's plain admin, and the save was refused. The picker, the save door and
   an existing input's save ask the commit gate's own who-rule (state/perms.ts inputWhoProblem, over the live rows), of the
   record as the save would leave it — asked again on every draw, so whenever the draft's dates or people change. ------ */
/** the record a save of this draft would leave: the draft's kind, its days as dates and its people, over the record as it
 *  stands (`rec`, null for a new input) — what the who-rule is asked of. A draft with no date yet is judged on today. */
export function draftImage(rec: any | null, draft: any, people: readonly any[]): any {
  const start = draft && draft.start ? String(draft.start) : ''
  const end = draft && draft.end && draft.end !== draft.start ? String(draft.end) : ''
  const out: any = { ...(rec || {}), type: draft ? draft.type : rec && rec.type, date: start, people: people.map(p => ({ p: String(p) })) }
  delete out.person
  if (end) out.endDate = end; else delete out.endDate
  /* …WITH WHO FILES IT AND THE SQUADRON STAMP THE SAVE WILL WRITE (the fix round of 22 Nov 26 — the three readers' find;
     his D2243 Q1): the image carried neither, so a draft of ALL AVAIL / ALL alone was read by the home of nobody — the
     demo's fallback squadron. 149's admin and members were refused their own squadron's ALL AVAIL meeting at this door,
     and never offered ALL AVAIL in the Person list, while 142's people passed for any squadron; the gate itself judged
     the saved record rightly. A new draft's stamp is the squadron its window files on (`draft.u`, else the page's own —
     filedOn, the save's own answer); an existing input's is settled as its save settles it (commitInput). */
  if (!rec) { const mine = me(); if (mine != null && out.by == null) out.by = String(mine); settleStamp(out, filedOn(draft)) }
  else if (!ownTakeOutOf(rec, people.map(String))) settleStamp(out, inputUnitOf(rec))
  return out
}
/* a member's own "Take me out": he alone leaves, nobody joins — the save writes nothing but his own entry, the stamp
   included (commitInput), so the image writes none either */
function ownTakeOutOf(rec: any, next: readonly string[]): boolean {
  const mine = me()
  if (canEditOwn() || mine == null || !rec) return false
  const have = idsOf(rec).map(String), haveSet = new Set(have), nextSet = new Set(next)
  return next.every(p => haveSet.has(p)) && have.filter(p => !nextSet.has(p)).join() === String(mine)
}
/** whom the picker offers for this draft: a man where the draft with him added passes (with him in place of the one
 *  person, or beside those picked, `several`); a man already picked always stays — nothing is substituted for what he
 *  picked (ui/PeoplePick.tsx). His own input as a member is the gate's own-input rules' (`own`), so it is offered. */
/*  A REFUSAL THE MEN ALREADY PICKED BRING IS THEIRS, NOT THE NEXT MAN'S (the second re-walk of 22 Nov 26, item 9b): in
    "Several people" a man was asked of the draft with him added to ALL those picked, so one picked man the draft may not
    hold refused it for everyone. Hunter picked Ranger alone for Tue 14 Jul and moved the draft to Fri 17, when Ranger is
    149's: the picker emptied of every 142 name, Ranger could not be let go (never the last man), and only Cancel or the
    date got him out. Each picked man the who-rule names as the one refused is set aside and the draft asked again, so a
    man is offered where adding him brings no refusal of his own; the save door still refuses the draft while that
    picked man stays in it, and he keeps his puck to be taken out (ui/PeoplePick.tsx). */
/*  (`runTo` — the draft's last day: the picker offers a SANS man for a run that reaches his SANS date, since the save then
    takes the days from that date on — D2388, ui/peoplepick-model.ts) */
export function offersFor(rec: any | null, draft: any, picked: readonly any[], several = false): ((id: string) => boolean) & { runTo?: string } {
  const have = picked.map(String)
  const f = (id: string) => {
    const me0 = String(id)
    if (have.includes(me0)) return true
    const ppl = new Set(several ? [...have, me0] : [me0])
    for (;;) {
      const who = inputWhoProblemNow(rec, draftImage(rec, draft, [...ppl]))
      if (!who || who.own) return true
      /* refused by the man himself, or by no one man of the draft (a squadron stamp, a filer, a man the saved input had):
         not offered */
      if (who.pid == null || who.pid === me0 || !ppl.has(who.pid)) return false
      ppl.delete(who.pid)
    }
  }
  return Object.assign(f, draft && isSansAvail(draft.type) && draft.end && !several ? { runTo: String(draft.end) } : {})
}
/** THE SAVE DOOR'S QUESTION, before the gate: null where the save may go on, else the words it is refused in. Leave that
 *  runs across a man's move, saved by someone who may not change it, is said in his approved words (D2240, D2241 — the
 *  drawing docs/mock/2026-11-20-multi-sqn-reshape/ 8b): "Blocked: Ranger is 149's from Thu 16 Jul. Only Ranger or an
 *  admin of both 142 and 149 can change leave that runs across his move." It opens "Blocked:", his standing rule for a
 *  refused change (D1667: never "Not saved", the failed-save band's alone; the drawing had no opening word). Any other refusal by the who-rule has no words
 *  of its own yet: the gate's own refusal, as it is said today (NOT_SAVED). */
export function whoDoorRefusal(before: any | null, after: any | null): string | null {
  /* A SAVE IS A CHANGE: the window closes before this where nothing differs, so the record is judged as changed even where
     what changed is not in the image (a remark, a time) — Kestrel's remarks on Ranger's leave are refused here as the gate
     refuses them. Except his own take-out as a member (D755 — the gate's own exception, perms.ts inputWhoProblem): asked
     unmarked, as the gate asks it. */
  const mine = me()
  const takeOut = !canEditOwn() && mine != null && before && after && holds(before, mine) && !holds(after, mine)
    && idsOf(after).every((p: any) => holds(before, p))
  const who = inputWhoProblemNow(before, after && !takeOut ? { ...after, _save: 1 } : after)
  if (!who || who.own) return null
  return acrossMoveWords(who.pid, before, after) ?? NOT_SAVED
}
function acrossMoveWords(pid: string | null, before: any, after: any): string | null {
  if (pid == null || !isLeave((after || before || {}).type)) return null
  const numOf = (u: string | null) => (u ? String(unitById(u)?.num ?? u) : '')
  /* the leave as the save would leave it, as it stands — and THE CHANGE ITSELF, from the earlier first day to the later
     last one (the schedule-side re-walk of 22 Nov 26, item (c)): a one-day leave on Tue 14 moved to Thu 16 runs across
     his move in neither image, yet the move of it does — the calendar's drag and the window's Save said the gate's bare
     words for it */
  const spA = after ? inputSpanIso(after) : null, spB = before ? inputSpanIso(before) : null
  const both: [string, string] | null = spA && spB ? [spA[0] < spB[0] ? spA[0] : spB[0], spA[1] > spB[1] ? spA[1] : spB[1]] : null
  for (const sp of [spA, spB, both]) {
    if (!sp) continue
    const d = homeChangesOn(pid, sp[0], sp[1])[0]
    if (!d) continue
    const from = homeOn(pid, sp[0]), to = homeOn(pid, d)
    if (!from || !to || from === to) continue
    const cs = PEOPLE[pid] ? String(PEOPLE[pid].cs) : pid
    return `Blocked: ${cs} is ${numOf(to)}'s from ${noticeDay(d)}. Only ${cs} or an admin of both ${numOf(from)} and ${numOf(to)} can change leave that runs across his move.`
  }
  return null
}

const MON = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/* yyyy-mm-dd → the stored label ('2026-07-14' → 'Jul 14'). The loaded week's
   year is left implicit so an ordinary date reads 'Jul 14' with no clutter; a
   date in ANY OTHER year keeps its year in the label ('2027-01-03' →
   'Jan 3 2027') so a leave running into the new year sorts and covers correctly
   (dateOrd/inputCoversDate read the year back) and the reader can see at a
   glance it is not this year (owner, 12 Aug 26). */
export const fmt = (d: any) => {
  if (!d) return DATES[0]
  const [y, m, da] = d.split('-')
  const lbl = MON[+m] + ' ' + String(+da)
  return +y === baseYear() ? lbl : lbl + ' ' + y
}
/* fmt's inverse — the model stores 'Jul 14' labels, the calendar speaks
   yyyy-mm-dd. A label carrying a trailing year ('Jan 3 2027') round-trips it;
   a bare one belongs to the loaded week's year, exactly as fmt left it. */
/* ISO 'yyyy-mm-dd' → a DAY-FIRST label ('2026-07-13' → '13 Jul'), the voice
   the Inputs page now speaks throughout (owner, 21 Aug 26 — "standardise the way
   the inputs are shown"). Same year rule as fmt: this year stays implicit, any
   other keeps its full year so a leave into January still reads unambiguously
   ('2027-01-03' → '3 Jan 2027'). Display only — the model still stores the
   month-first labels fmt/unfmt round-trip. */
export const fmtDay = (iso: any) => {
  if (!iso) return ''
  const [y, m, da] = String(iso).split('-')
  if (!m) return String(iso)
  const lbl = String(+da) + ' ' + MON[+m]
  /* (printed, so the year is two digits — owner D1096; fmt above KEEPS four, being a stored label) */
  return +y === baseYear() ? lbl : lbl + ' ' + y.slice(-2)
}
/* ISO 'yyyy-mm-dd' → a 'day month year' STAMP with a two-digit year
   ('2026-07-06' → '6 Jul 26'), matching the app's own week voice ('13 Jul 26').
   Anything stamped TODAY reads "now" — the display kept from when 'now' was
   stored literally (ARCH-STACK 1b froze the stored stamp to an ISO date, so a
   this-session edit is today's ISO; the column still says "now" for it, and
   shows the real date once the record is a day old). The legacy literal 'now'
   still maps through for any pre-freeze record. This is the one date the owner
   named — the Inputs page's Last-modified column (owner, 21 Aug 26 — "change the
   modified date to show day month year"). */
export const fmtDMY = (iso: any) => {
  const s = String(iso || '')
  if (!s || s === 'now' || s === nowStamp()) return s === '' ? s : 'now'
  const [y, m, da] = s.split('-')
  if (!m) return s
  return `${+da} ${MON[+m] || ''} ${String(y).slice(2)}`
}
/* `yr` is the row's own anchor year (24 Aug 26): a bare label on a record
   belongs to the year the record was created under, not to whatever week is
   loaded when it is next opened for edit — without it, editing a 2026 input
   from a 2027 week silently re-dated it a year forward. */
export const unfmt = (lbl: any, yr?: any) => {
  const p = String(lbl || '').trim().split(/\s+/)
  const mi = MON.indexOf(p[0])
  if (mi < 1 || !p[1]) return ''
  const y = p.length > 2 && isFinite(+p[2]) ? +p[2] : (isFinite(+yr) && +yr > 0 ? +yr : baseYear())
  return `${y}-${String(mi).padStart(2, '0')}-${String(+p[1]).padStart(2, '0')}`
}

/* AM is 00:00–12:00 and PM is 12:01 to late, the squadron's own halves (the AM
   start was 04:00 until the owner moved it to midnight, 10 Aug 26 — a man on
   morning leave is off from the start of the day, and an 04:00 start left four
   hours in which the app still thought he was at work).
   The control writes nothing new: it fills in the two time fields the form
   already had, so the engine still reads only s/e. `half` rides along as a
   label, so reopening the editor says "AM" rather than guessing from minutes,
   and the week can print "local leave (AM)".
   Offered for leave and medical only (owner's call) — the other types take an
   exact range, which is finer than a half-day. */
export const HALF_AM: [string, string] = ['00:00', '12:00']
export const HALF_PM: [string, string] = ['12:01', '23:59']
export const hasHalf = (t: string) => !!(inpMeta(t) || {}).half
export type Span = 'all' | 'am' | 'pm' | 'custom'
export const spanOf = (allday: boolean, half: string): Span => allday ? 'all' : half === 'am' ? 'am' : half === 'pm' ? 'pm' : 'custom'
/* This is the ONE place the input colour code is decided — the Inputs
   table's row stripes and the month calendar's chips (a view built in
   parallel) both import this instead of each re-deriving its own tone, so
   the two surfaces cannot drift apart. Red = a man who is absent (leave,
   medical, OD); amber = a local commitment (activity / duty & other
   commitments); purple = SANS Availability, wearing the same `--san`
   purple the rest of the app already reads as SANS. */
export const inputTone = (t: any) => isSansAvail(t) ? 'san' : isUpchit(t) ? 'amb' : isUnavail(t) ? 'red' : 'amb'
/* what a span means in the four fields it drives */
export const spanFields = (m: Span) => m === 'all' ? { allday: true, half: '', sTime: '06:00', eTime: '18:00' }
  : m === 'am' ? { allday: false, half: 'am', sTime: HALF_AM[0], eTime: HALF_AM[1] }
    : m === 'pm' ? { allday: false, half: 'pm', sTime: HALF_PM[0], eTime: HALF_PM[1] }
      : { allday: false, half: '', sTime: '', eTime: '' }      // custom keeps whatever is typed

export const SPANS: Array<[Span, string, string]> = [
  ['all', 'All day', 'The whole day'],
  ['am', 'AM', 'Morning — 00:00 to 12:00'],
  ['pm', 'PM', 'Afternoon and evening — 12:01 onwards'],
  ['custom', 'Custom', 'Type your own start and end time'],
]

/* THE SANS SUB-FORM (owner, 14 Aug 26; reworked the same day) — the only
   place a record's Fly/AMT/OFT flags are typed, shared by the add form, the
   in-table row editor and this file's own modal (the same three surfaces
   SpanPicker already serves). Fly / OFT / AMT, in that display order — the
   one order every place reads them in, his card's and the crew list's F, O, A
   letters and the lines' "offered OFT and AMT only" (owner D2755, 27 Nov 26;
   it was Fly / AMT / OFT before).
   It is FLAGS ONLY now, three checkboxes and nothing else — the owner's own
   phone bug (14 Aug 26): a per-event `<input type=time>` pair could not be
   cleared with one tap, only typed over one digit at a time, and there was
   no way back to "no time stated" short of retyping both ends blank one
   after another. SANS Availability carries its ONE window in the record's
   own standard allday/half/s/e fields now, exactly like a leave input, so
   clearing a timing is the same one tap "All day" already gives every other
   type — SpanPicker draws it, not this picker. */
export const SANS_ROWS: Array<[string, string]> = [['f', 'Fly'], ['o', 'OFT'], ['a', 'AMT']]
/* Flags only — every ticked key becomes `true`; anything falsy, including a
   legacy `{s,e}` value shape from before the 14 Aug rework, is dropped.
   Shared so the add form and commitInputEdit can never normalise a payload
   two different ways. */
export const sansFlags = (sans: any): any => {
  const flags: any = {}
  for (const k of Object.keys(sans || {})) if (sans[k]) flags[k] = true
  return flags
}
/* THE SANS PAYLOAD REFUSALS — one function, so the add form, the in-table
   editor and this modal (via commitInputEdit) can never disagree on the
   wording. Two checks now the payload is flags-only: restricted to SANS
   aircrew, and at least one box ticked. The record's one window rides the
   SAME span/time validation every other half-day type goes through — there
   is no third check here for it any more. Returns '' when the payload is
   fine to save. */
/* …AND IT GOES BY THE DAY FILED (owner D2340, 23 Nov 26 — "a SANS man may file SANS availability ahead, as soon as his
   SANS posting is saved, for days from its date (narrows D2327: filing goes by the day filed)"). Until then it went by who
   was SANS today, so a man posted out as SANS from a date ahead could be filed for by nobody until that date. Now a man
   SANS today, or by a SANS posting saved for a date ahead (engine/people.ts sansFiler), may be filed for, on the days he is
   SANS — every day of the filing one of his SANS days (sansOnP with that day), so a filing never holds a day it would be
   hidden on (D2341 — engine/inputs.ts sansShownOn), save a day the entry being changed (`except`) already held: a record
   one of whose days was hidden by a later change of his posting still saves as it stands. `from` / `to`: the filing's
   first and last days (yyyy-mm-dd); without them only the man is asked, as before. A day before his SANS starts is refused
   naming the day it starts — "Hex is SANS from Fri 17 Jul: file SANS availability for days from then" (the agent's words,
   in the note's form, told to him). */
/* …AND IN A SHARED OFFER IT SAYS WHAT TO DO (his D2394 Q10, 23 Nov 26): "Hex is SANS from Fri 24 Jul. Take him out of this
   offer to add earlier days." `several` — the filing names more than this one man (a saved record of several says so
   itself); a one-man filing keeps the words above. */
export function sansRefusal(person: any, sans: any, from?: string, to?: string, except?: any, several = false): string {
  const p = PEOPLE[person]
  /* with days given the days are asked, each by sansOnP below — so a past day he was SANS (his tick since taken off, his
     SANS days kept, D2313) is accepted (Astra's read, chat 152, #5: the calendar and the picker offered him on it, the save
     refused him for not being SANS today); with no days, the man alone, as before */
  const dated = !!from && /^\d{4}-\d{2}-\d{2}$/.test(from)
  if (!p || (!dated && !sansFiler(p))) return 'SANS Availability is for SANS aircrew only'
  if (dated && from) {
    const last = to && /^\d{4}-\d{2}-\d{2}$/.test(to) && to > from ? to : from
    /* EVERY NEW DAY IS ASKED, HOWEVER FAR ON (Astra's fix re-read #3, chat 154): the walk used to stop after 400 days
       counted from the record's start, the days it already held included, and read the rest as approved — so a two-year
       filing stretched by two days past his SANS untick saved them. The days the record being changed already held for
       him are now stepped over in one jump, and no limit reads the rest as approved (a day's question is a few lookups,
       so even years of new days are walked in a moment). */
    const kept = except && isSansAvail(except.type) && holds(except, person) ? inputSpanIso(except) : null
    /* …and it stops at the day from which every later day is his SANS day, never stepping past a four-digit year (the
       fresh Opus re-read 2's F3, chat 155: an open-ended filing walked on to 9999 and refused a made-up day) */
    const open = sansOpenFrom(p)
    /* (the day after 31 Dec 9999 reads "+010000-01", sorting before every real date — the walk ends on its last real
       day, and a jump over held days that reaches the end ends it too: the fresh Opus re-read 3's F1) */
    for (let d = from; d <= last && d[0] !== '+'; d = isoPlus(d, 1)) {
      if (open && d >= open) break
      if (kept && d >= kept[0] && d <= kept[1]) { if (kept[1] >= last) break; d = kept[1]; continue }
      /* (a day the entry being changed already held FOR HIM — never for another man on it: the fresh Opus read's F2,
         chat 152 — an admin added Hex to Other's Thu 16 offer, a day before Hex's SANS date, and the save let it in) */
      /* …and only a SANS availability record (the security read's S1, chat 152: a Personal record of his covering the day
         was handed in as "the entry being changed" and excused the day) */
      if (sansOnP(p, d) || (except && isSansAvail(except.type) && inputCoversDate(except, fmt(d)) && holds(except, person))) continue
      /* the next day he is SANS, within a year — the date the refusal names */
      const next = sansNextDay(person, d)
      const shared = several || (!!except && isSansAvail(except.type) && idsOf(except).length > 1)
      return !next ? 'SANS Availability is for SANS aircrew only'
        : shared ? `${p.cs} is SANS from ${isoDayWords(next)}. Take him out of this offer to add earlier days.`
          : `${p.cs} is SANS from ${isoDayWords(next)}: file SANS availability for days from then`
    }
  }
  if (!sans || !Object.keys(sans).some(k => sans[k])) return 'Tick at least one of Fly / OFT / AMT'
  return ''
}
const isoPlus = (iso: string, n: number): string => {
  const t = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + n))
  return t.toISOString().slice(0, 10)
}
/** the next day after `iso` he is SANS, within a year, or '' — the date a refusal, or the greyed "+ Commitment", names */
export function sansNextDay(person: any, iso: string): string {
  const p = PEOPLE[person]
  if (!p) return ''
  for (let x = isoPlus(iso, 1), m = 0; m < 400 && x[0] !== '+'; x = isoPlus(x, 1), m++) if (sansOnP(p, x)) return x
  return ''
}
/* A RUN THAT STARTS TOO EARLY SAVES FROM HIS DATE (his D2388, 23 Nov 26 — "why dont 1 just reject the 16 jul input and allow
   the 17 and 18 jul input and state why"). For one man and a run of days whose first days are before his SANS date, and
   which from that date on the save would take: that date, and the days left out. Null for anything else, which goes to
   the save as it is and meets its refusal there — a run with no SANS day, or with a day that is not SANS in its MIDDLE
   (the agent's readings, told to him: never split into two filings). A day the entry being changed already holds is not
   "too early": it is his to keep or take off (sansRefusal's `except`), so such a run is not cut. */
export function sansRunTrim(person: any, from: string, to: string, except?: any): { from: string; left: string[] } | null {
  const p = PEOPLE[person], iso = /^\d{4}-\d{2}-\d{2}$/
  if (!p || !iso.test(from) || !iso.test(to) || to <= from || sansOnP(p, from)) return null
  const left: string[] = []
  let first = ''
  for (let d = from, m = 0; d <= to && m < 400 && d[0] !== '+'; d = isoPlus(d, 1), m++) {
    if (sansOnP(p, d)) { first = d; break }
    if (except && isSansAvail(except.type) && holds(except, person) && inputCoversDate(except, fmt(d))) return null
    left.push(d)
  }
  if (!first || sansRefusal(person, { f: true }, first, to, except)) return null
  return { from: first, left }
}
/* A DRAFT OF ONE MAN'S SANS AVAILABILITY, CUT TO THE DAYS IT CAN SAVE, with the note that says so (D2388 — the words his,
   D2394 Q1: "Saved Fri 17 – Sat 18 Jul. Thu 16 Jul was left out because you're SANS from Fri 17 Jul.", "…because Ranger is
   SANS…" for someone else; several days left out are one run, said as the "Saved" half says its days, D2441: they are
   every day from the first picked up to the day before his date, so never a broken run — sansRunTrim). */
type SansCut = { draft: any; note: string }
function sansCut(draft: any, except: any): SansCut | null {
  if (!draft || !isSansAvail(draft.type) || !draft.start || !draft.end) return null
  const who = draft.person == null || draft.person === '' ? me() : draft.person
  if (who == null) return null
  /* (a hand-over to another man, and a record of several, are never cut: Q10's refusal is theirs) */
  if (except && (idsOf(except).length > 1 || !holds(except, who))) return null
  const t = sansRunTrim(who, draft.start, draft.end, except)
  if (!t) return null
  const subject = isMe(who) ? "you're" : `${PEOPLE[who].cs} is`
  const out = t.left.length > 1 ? noticeRun(t.left[0]!, t.left[t.left.length - 1]!) : sansDaysWords(t.left)
  const note = `Saved ${noticeRun(t.from, draft.end)}. ${out} ${t.left.length === 1 ? 'was' : 'were'} left out because ${subject} SANS from ${noticeDay(t.from)}.`
  return { draft: { ...draft, start: t.from, end: t.from === draft.end ? '' : draft.end }, note }
}
/** THE DRAFT A SAVE REALLY WRITES, with what it says of the difference — where the save tidies it by looking at the record and the
 *  people, which no compare of two drafts can know. One rule today: one man's SANS run cut to his date (above). `people`:
 *  whom the save leaves in it. ONE BODY (23 Dec 26, the sixth redesign of the open window) for the window's two saves
 *  (commitInput, commitInputEdit), for what is said before them (inputAfter) and for "has anything changed?" (ui/InputWindow.tsx
 *  typedOver): a day picked that the cut takes off again was a change of nothing, and the ✕ asked about it. */
export function draftSaved(rec: any | null, draft: any, people: readonly any[]): { draft: any; note?: string } {
  const cut = draft && people.length === 1 ? sansCut({ ...draft, person: people[0] }, rec) : null
  return cut ? { draft: { ...cut.draft, person: draft.person }, note: cut.note } : { draft }
}
/* THE NOTE IS SAID ONCE THE SAVE HAS LANDED, never before: inside a larger save (saveBatchX) that can still be refused it
   waits for that save's answer, and is dropped with it. In the input's window it stands alone: the window's own "Input
   added" would only repeat it (ui/toast.ts toastIsReceipt). */
let SAVE_DEPTH = 0
let CUT_NOTE: string | null = null
export function sayCut(note: string): void {
  if (SAVE_DEPTH > 0) { CUT_NOTE = note; return }
  HOOKS.toast(note, 'warn')
  toastIsReceipt(note)
}

/* ONE SANS RECORD PER DAY (bug-test fix). SANS Availability is one window per
   record: two records covering the same person on the same day break silently —
   sansGate/sansAvailOn (engine/inputs.ts) read only the FIRST, and the card grid
   draws BOTH. (The edit-address half of this hazard is gone since 13 Sep 26:
   cards address the input by its stable inpId, not the shared inpKey, so a click
   can no longer edit or delete the wrong record — but sansGate still reads only
   the first, which is reason enough to keep the rule.) So refuse a new/edited record whose date RANGE
   overlaps an existing SANS record for the same person; `except` is the row
   being edited, which never clashes with itself. To offer two windows on one
   day the member ticks both events on the one record — the feature's own model.
   Returns '' when clear. */
export function sansOverlapRefusal(person: any, date: any, endDate: any, except: any): string {
  const na = dateOrd(date), nb = dateOrd(endDate || date)
  if (na == null || nb == null) return ''
  const clash = INPUTS.some((x: any) => {
    if (x === except || !holds(x, person) || !isSansAvail(x.type)) return false
    /* each existing record's labels resolve through ITS anchor year — a
       record for this month/day LAST year is not a clash (24 Aug 26) */
    const a = dateOrd(x.date, x.yr), b = dateOrd(x.endDate || x.date, x.yr)
    return a != null && b != null && na <= b && a <= nb
  })
  return clash ? 'A SANS availability is already filed for one of these days — edit that entry instead of adding another' : ''
}

/* ---- THE MEDICAL REFUSALS AND THE TRIM APPLIER (owner, 27 Aug 26) --------
   Same-type medical overlap is REFUSED — the person is told to edit the
   entry already on file (and attach the new document to it), because two
   same-type records over one day share an edit address exactly like the
   SANS case above. A DIFFERENT-type overlap is not refused: the new input
   wins its days and the planner (engine/medical.ts) trims the old one — the
   applier below is the write half of that plan. */
export function medOverlapRefusal(person: any, type: any, date: any, endDate: any, except: any): string {
  const na = dateOrd(date), nb = dateOrd(endDate || date)
  if (na == null || nb == null) return ''
  const t = inpType(type)
  const clash = INPUTS.some((x: any) => {
    if (x === except || !holds(x, person) || !isDownchit(x.type) || inpType(x.type) !== t) return false
    const a = dateOrd(x.date, x.yr), b = dateOrd(x.endDate || x.date, x.yr)
    return a != null && b != null && na <= b && a <= nb
  })
  /* the article follows the initials as they are said — an A-T-T C, an H-L, an O-M-L (W2's re-walk, 26 Sep 26) */
  const an = /^[AEFHILMNORSX]/i.test(String(t)) ? 'An' : 'A'
  return clash ? `${an} ${t} is already filed over these days — edit that entry instead, and attach the new document to it` : ''
}
/* An upchit is ONE date closing a real, still-open medical-down period —
   four refusals: a ranged upchit, an upchit with nothing on file to close,
   one for an episode ALREADY closed (a second later-dated upchit would trim
   nothing and sit in Upchit Complete as paperwork for no event), and a
   second upchit on the same day (the shared-edit-address hazard again). */
export function upchitRefusal(person: any, date: any, endDate: any, except: any): string {
  if (endDate) return 'An upchit is a single date — pick the day he is medically up'
  const x = dateOrd(date)
  if (x == null) return ''
  /* something to close: a downchit COVERING x (this upchit will trim it to
     end the day before — the upchit day is a fit day, owner 27 Aug 26), or
     an expired one still unanswered — no upchit already on/after its end
     (the same covering test pendingUpchits reads, so the refusal and the nag
     cannot disagree about what "open" means; >= also admits the canonical
     day-after closer) */
  let running = false, latestEnd: any = null
  for (const r of INPUTS) {
    if (!isDownchit(r.type) || !holds(r, person)) continue
    const a = dateOrd(r.date, r.yr), b = dateOrd(r.endDate || r.date, r.yr)
    if (a == null || b == null || a > x) continue
    if (b >= x) { running = true; break }
    if (latestEnd == null || b > latestEnd) latestEnd = b
  }
  if (!running && latestEnd == null) return 'There is no medical-down entry to upchit — file the medical input first'
  if (!running) {
    const answered = INPUTS.some((r: any) => {
      if (r === except || !holds(r, person) || !isUpchit(r.type)) return false
      const o = dateOrd(r.date, r.yr)
      return o != null && o >= latestEnd
    })
    if (answered) return 'That medical-down period is already closed — edit the existing upchit instead'
  }
  const dup = INPUTS.some((r: any) => r !== except && holds(r, person) && isUpchit(r.type) && dateOrd(r.date, r.yr) === x)
  return dup ? 'An upchit is already filed for that day — edit that entry instead' : ''
}

/* A downchit cannot RUN OVER — or END ON — one of the person's upchits: the
   upchit day itself is a FIT day (owner, 27 Aug 26), so a downchit covering
   it would read "medically down" and "medically up" at once, and the Medical
   view would list him in two sections. The trimmed convention is now
   end-the-day-before (down 10–13, upchit 12 → 10–11), which is why ending ON
   the date conflicts too. STARTING on it stays allowed — a man cleared in
   the morning and down again the same day is a new episode, not a
   contradiction. The refusal follows the edit-that-entry shape of its
   siblings above. */
export function downOverUpchitRefusal(person: any, date: any, endDate: any): string {
  const na = dateOrd(date), nb = dateOrd(endDate || date)
  if (na == null || nb == null) return ''
  const hit = INPUTS.find((r: any) => {
    if (!holds(r, person) || !isUpchit(r.type)) return false
    const o = dateOrd(r.date, r.yr)
    return o != null && o > na && o <= nb
  })
  return hit ? `An upchit is filed for ${hit.date} — edit or delete that entry first` : ''
}
/* ord (dateOrd form) → ISO, for the remarks-tail rewrites here and in the
   clash-segment writers the forms run */
/** a draft's own date ('2026-01-16') as the number the medical rules compare (20260116). A DRAFT'S DATES ARE WHOLE
 *  DATES — year and all — so this is the one honest way to ask "which days would this save take": the label a date is
 *  STORED under leaves its year out when it is the loaded week's, and reading such a label back in the record's OLD
 *  year asked the medical question about the wrong year (both readers of the input card's check, 10 Oct 26 — a
 *  downchit moved from next year onto another medical entry of this year was saved with no question, the other entry
 *  cut in silence). */
export const isoOrd = (iso: any): number => +String(iso || '').replace(/-/g, '')
export const ordISO = (o: any) => `${Math.floor(o / 10000)}-${String(Math.floor(o / 100) % 100).padStart(2, '0')}-${String(o % 100).padStart(2, '0')}`
/* Apply a trim plan from engine/medical.ts. Runs INSIDE the caller's
   writeInputsBatch so the new input and the rows it shortens land as ONE
   undo step. A delete goes through dropInputRow (Leave-War retraction and
   the ground-row un-accept both live there); a trim follows
   commitInputEdit's own discipline for a Leave-War-synced row — the span is
   part of the sync signature, so the old grant is withdrawn first and the
   lw tag dropped, and the next reconcile lands the shorter span as
   Raptor-owned cells. A piece keeps only the typist's own words: its "till …"
   is printed from its own dates (owner D948 — engine/inputs.ts remarksShown), so
   "ATT C till 13 Jul" follows the new end. inpKey is person|date|type|s — an
   end-trim moves none of them, so no accepted-row relink is needed. */
export function applyMedPlan(plan: any[]) {
  if (medPlanProtected(plan)) { medicalLocked(); return false }
  const cs = (r: any) => { const p = leadOf(r); return PEOPLE[p] ? PEOPLE[p].cs : p }
  for (const p of plan || []) {
    const r = p.row
    /* The surviving TAIL of a row the new input only partly covered — minted
       BEFORE the head is trimmed or dropped, while the row still says what it
       covered. A second row of the same type, person, year anchor and
       document (the certificate covers the whole original episode), spanning
       the days past the new input's end: the new input wins exactly its own
       days, and the man does not silently read as fit for the rest of a long
       downchit because a two-day one landed in the middle of it. */
    if (p.tail && p.tail.startOrd != null && p.tail.endOrd != null) {
      const t: any = { ...pieceOf(r), date: ordLabel(p.tail.startOrd, r.yr), mod: nowStamp() }
      delete t.iid          // its own address, minted below — never a copy
      delete t.ord          // …and its own place in the list: with the old one, another person's input was given a new place
      delete t.lw           // a plain Raptor row; the war re-lands it inbound
      delete t.firstEnd     // D999: a piece is not the row an upchit cut
      delete t.acc
      if (p.tail.endOrd > p.tail.startOrd) t.endDate = ordLabel(p.tail.endOrd, r.yr)
      else delete t.endDate
      t.remarks = remarksTyped(r.remarks, r)      // its date is printed from its own dates (D948) — never written in
      inpId(t)
      /* a piece of the old record: it keeps who placed that (the copy carries `by` and `at`), changed now (D629) */
      stampChanged(t)
      INPUTS.push(t)
      noteBecame(inputRef(r.iid), inputRef(t.iid))
      elogReason(t.iid, 'the tail of a split medical entry')
    }
    /* Every cut leaves a line in the day log — the trim cascade is the one
       writer of medical paperwork that is not a person's own hand, and a row
       that shortens or vanishes with no record anywhere is exactly the
       untraceable edit the log exists to end. */
    if (p.action === 'delete') {
      /* `why` lets the caller log the honest reason — an upchit's removals say
         so, instead of every delete claiming "overwritten by a newer entry" */
      /* the line is the change history's one writer's (state/changelines.ts — Astra DP-03); the reason rides in */
      elogReason(r.iid, p.why || 'overwritten by a newer medical entry')
      dropInputRow(r)
      continue
    }
    /* D999: an upchit moved later gives the downchit it had cut its days back — up to the day before the new date, never
       past the end it was first filed with (upchitTrimPlan works out how far); back at that first end, the note of it goes */
    if (p.action === 'grow' && p.newEndOrd != null) {
      r.endDate = ordLabel(p.newEndOrd, r.yr)
      if (firstEndOrd(r) === p.newEndOrd) delete r.firstEnd
      r.remarks = remarksTyped(r.remarks, r)
      r.mod = nowStamp()
      stampChanged(r)
      elogReason(r.iid, p.why || 'given back by a moved upchit')
      continue
    }
    if (p.action !== 'trim' || p.newEndOrd == null) continue
    /* D999: the end it was filed with, kept the FIRST time an upchit cuts it — what a later move of the upchit may give
       back, and never more */
    if (p.up) { if (r.firstEnd == null) { const fe = medEndOrd(r); if (fe != null) r.firstEnd = firstEndIso(fe) } }
    /* a cut by ANOTHER medical starts its own story: what was kept no longer says how far an upchit may give back
       (the fresh read of D999, 1) */
    else delete r.firstEnd
    /* [ARCH-STACK] step 4: the Leave War READS this row — trimming it trims the
       war with nothing to retract. */
    const a = dateOrd(r.date, r.yr)
    if (a != null && p.newEndOrd <= a) delete r.endDate
    else r.endDate = ordLabel(p.newEndOrd, r.yr)
    r.remarks = remarksTyped(r.remarks, r)        // its date is printed from its own dates (D948)
    r.mod = nowStamp()
    stampChanged(r)
    elogReason(r.iid, 'cut by a medical')
  }
}

/* THE CLASH RESOLUTION (owner, 27 Aug 26 — a new medical entry that overlaps
   a DIFFERENT-type one asks at save time who holds the shared days, exactly
   like the upchit sheet). Given the sheet's per-clash choices ('new' — the
   new entry takes the shared days, today's programmatic default — or 'old' —
   the existing status keeps them), the day segments the new entry actually
   keeps: the kept statuses' whole spans are subtracted, so a 'kept' row is
   never trimmed (the segments cannot touch it) and the choice needs no
   second enforcement anywhere. Empty = the kept statuses cover every day of
   the new entry — toasted here, and the caller writes nothing. */
export function medKeptSegments(aOrd: any, bOrd: any, clashes: any[], choices: string[]) {
  const winners = clashes
    .filter((_: any, i: number) => choices[i] === 'old')
    .map((c: any) => ({ s: medStartOrd(c.row), e: medEndOrd(c.row) }))
  const segs = subtractSpans(aOrd, bOrd, winners)
  if (!segs.length) HOOKS.toast('The statuses you kept cover every day of this entry — nothing left to file', 'warn')
  return segs
}
/* Mint the 2nd..nth kept segments as SIBLING rows of `base` (same person,
   type, times and document — the applyMedPlan tail idiom: the certificate
   covers the whole filed episode), each trimmed against whatever it still
   overlaps — only rows the filer chose to overwrite, since kept rows are
   outside every segment by construction. Runs INSIDE the caller's
   writeInputsBatch so the whole resolution is one undo step. */
export function mintMedSegments(base: any, segs: any[], keepTail?: any, entryEnd?: any) {
  if (medSegmentsProtected(base, segs, keepTail, entryEnd)) { medicalLocked(); return false }
  for (const g of segs) {
    const t: any = { ...pieceOf(base), date: ordLabel(g.startOrd, base.yr), mod: nowStamp() }
    delete t.iid          // its own address, minted below — never a copy
    delete t.ord          // …and its own place in the list (as applyMedPlan's)
    delete t.lw           // a plain Raptor row; the war re-lands it inbound
    delete t.acc
    if (g.endOrd > g.startOrd) t.endDate = ordLabel(g.endOrd, base.yr)
    else delete t.endDate
    t.remarks = remarksTyped(base.remarks, base)     // its date is printed from its own dates (D948)
    inpId(t)
    /* a sibling of `base`: who placed it is base's (a new filing's own filer, or the edited record's — D629) */
    stampChanged(t)
    INPUTS.push(t)
    noteBecame(inputRef(base.iid), inputRef(t.iid))
    elogReason(t.iid, 'a kept piece of a split medical entry')
    applyMedPlan(newMedTrimPlan(leadOf(t), t.type, g.startOrd, g.endOrd, t, keepTail, entryEnd))
  }
}

/* THE TYPE CONTROLS. Twenty types is too many for a flat list, so every
   dropdown is cut into the same three groups the legend uses, generated from
   INPUT_META — the list you pick from, the explanation you read and the rule
   the engine applies are one thing.
   `allow` (owner, 19 Aug 26) narrows the list for the board's context-bound
   adds — the Ground Programme's + Inputs offers activity types only, the
   Unavailable + Add leave/medical/OD only — without minting a second list
   that could drift; a group whose every type is filtered out is skipped
   rather than left as an empty heading. No filter = the full list, which is
   what every EDIT and the Inputs page keep. */
/* `families` (owner D1179, M3 7.4): the Inputs page's FILTER heads each group with a choice for the whole family —
   "All leave", "All medical", "All duty & commitments" (engine/inputs.ts typeMatches); an input's own kind list never */
export const typeOptions = (allow?: (t: string) => boolean, families = false) => TYPE_GROUPS.map((g: any) => {
  const ts = INPUT_TYPES.filter((t: string) => typeGroup(t) === g.k && (!allow || allow(t)))
  return ts.length ? <optgroup key={g.k} label={g.t}>{families && <option value={`grp:${g.k}`}>{TYPE_FAMILY_LABEL[g.k]}</option>}{ts.map((t: string) => <option key={t}>{t}</option>)}</optgroup> : null
})

/* The draft is held apart from the model so Cancel is a real cancel. */
/** WHERE AN INPUT STANDS, as an Other's "Goes to" reads it: 'u' under Unavailable, 'r' rejected by a scheduler (the
 *  scenario designer's G5), else 'g' — the programme. One reading for the window, the save and its "anything changed?" */
export const goesOf = (r: any): 'g' | 'u' | 'r' => (r && r.acc === 'u' ? 'u' : r && r.acc === 'r' ? 'r' : 'g')
/** A SCHEDULER'S MOVE IS MARKED ON THE INPUT (his D1388, 26 Oct 26 — [LW-OTHER-GOES-TO-LOCK]): from then on only a
 *  scheduler changes where it stands (state/perms.ts mayMovePlace). Written by each of his doors, inside the command that
 *  makes the move, so one Undo takes both back — Reject, → Ground, → Unavail (ui/interactions.ts), its Ground Programme
 *  row removed (ui/board.ts), his window's Goes to or a retype that moves it (commitInputEdit). Never on his own
 *  one-person input, which is nobody's to keep from him. Filing is not a move: one he files for a member under
 *  Unavailable is the member's to pick again, as whoever files an Other picks (D1356).
 *  `people` — whom the running save leaves in it, where the record does not say so yet (commitInput). */
export function markMoved(r: any, people: readonly string[] = idsOf(r)) {
  if (r && canEditOwn() && !(people.length <= 1 && isMe(people[0]))) r.schedPlaced = true
}
export const draftOf = (r: any) => ({
  person: leadOf(r), type: r.type, allday: !!r.allday, half: r.half || '',
  start: unfmt(r.date, r.yr), end: r.endDate ? unfmt(r.endDate, r.yr) : '',
  sTime: r.allday ? '06:00' : hhmm(r.s), eTime: r.allday ? '18:00' : hhmm(r.e),
  /* the words a person typed — a date saved in the remark before D948 is printed from the dates instead, never shown in
     the box (engine/inputs.ts remarksTyped) */
  remarks: remarksTyped(r.remarks, r),
  /* the till-date tick's hand choice (owner D953): true / false where someone ticked or unticked it against its default,
     undefined where it follows the default (engine/inputs.ts tillShown) */
  till: typeof r.till === 'boolean' ? r.till : undefined,
  /* the input's own title ([INPUT-OWN-TITLE], D715): NULL while it is named by its kind — the box then SHOWS the kind's
     name and follows a change of kind — and a string once somebody has typed in it ('' when he emptied it: the box
     stays empty for him to type in, rather than snapping back to the kind's name under his cursor). Nothing is stored
     until what was typed differs from the kind's own name (engine/inputs.ts titleOf). */
  title: r.title || null,
  /* an Attach's "To" (his D1373) — where he is attached; '' where none */
  to: r.to || '',
  /* an Other's "Goes to" (his D1356): 'u' while it stands under Unavailable, 'r' while a scheduler has rejected it (the
     scenario designer's G5 — it read "Ground Programme"), else 'g' — the window's choice. A NEW one opened from the
     Unavailable list's "+ Add" starts on Unavailable (the M3 code read's Q3) — the list it was added from */
  goes: r && r._new && r._ctx === 'u' ? 'u' : goesOf(r),
  // SANS Availability's own Fly/AMT/OFT payload — a plain object, not derived from s/e/half
  sans: r.sans ? { ...r.sans } : null,
  /* the supporting documents' ids (medical types) — the blobs live in
     state/docs. A LIST since 1 Sep 26 (several files on one entry);
     rowDocIds reads the legacy single-docId rows into it. */
  docIds: rowDocIds(r),
})

/* Edit ONLY the remarks of an existing input, through the one commit path
   (owner, 27 Aug 26 — the published Leave War remarks editor). Everything but
   the remark is seeded back from the row, so `rowSig` is unchanged: a
   Leave-War-synced leave keeps its lw tag and its grid cells, only the note
   the Inputs page reads is rewritten. The member-own / scheduler-any gate,
   the mod timestamp and the undo snapshot all come free from commitInputEdit
   — this must NOT grow its own copy of any of them. */
/* ON ONE MAN'S CELL OF A LEAVE FILED FOR SEVERAL THE REMARK IS HIS ALONE (Fable's read of the finished code, finding 1 —
   12 Oct 26; the one-rule plan §4.6; owner D737, D755 (3), reading R5). The sheet is opened on a PERSON's cell and is
   handed whatever leave stands behind it (leavewar/sync.ts leaveInputAt — a leave filed on the Inputs page for several
   as readily as one the war approved for one man). So where the input holds several, he is first given a leave of his
   own, in the same command (engine/inputown.ts ownInputOf), and the remark is written on THAT — the others' leave is
   untouched, and the man himself may do it (the piece is his one-person input). The same shape as `saveFromRow`'s
   one-man branch. Pinned in leavewar/onerecord-write.test.ts. */
/* …and its documents, where the caller hands them (the Leave War's remarks window — M3 7.3, D1150, D1159): one save,
   the same gate; a documents-only change prints nowhere on the schedule (inpDetailKey reads no document) */
/* …and its "till <date>" tick, where the caller hands one (the Leave War's bid windows and day's list show the leave's
   Remarks row whole — round 3, D1307: the box, the tick and the Document button; D953's hand choice, settled by the one
   input write as every save is) */
export function setLeaveRemarks(row: any, remarks: string, person?: any, docIds?: string[], till?: boolean): boolean {
  const withDocs = (d: any) => ({ ...d, remarks, ...(docIds ? { docIds: [...docIds] } : {}), ...(typeof till === 'boolean' ? { till } : {}) })
  /* the window keeps the leave it was opened on across its saves — after the first gave him a leave of his own, the
     second follows him there, never onto the others' (rowInputOf, below) */
  if (person != null && person !== '') { row = rowInputOf(row, person); if (!row) return false }
  if (person != null && person !== '' && idsOf(row).length > 1 && holds(row, person)) {
    return ownPartSave(row, person, own => commitInputEdit(own, withDocs(draftOf(own))))
  }
  return commitInputEdit(row, withDocs(draftOf(row)))
}
/* ONE MAN'S PART IS CHANGED, OR NOTHING IS (the one-rule job's check, 12 Oct 26 — the Opus trial read, claim 4, reproduced
   red in leavewar/trialread.test.ts). Both one-man doors — a box typed on his row of the Unavailable list, the Leave
   War's remark on his cell — first give him an input of his own (engine/inputown.ts ownInputOf: he is OUT of the shared
   one from that line on) and then save the change on it. A save refused there answered false, and a batch whose body
   only ANSWERS false is still committed: a start typed equal to the end was refused with its sentence, the cell healed,
   and the man had been taken out of the shared leave all the same, the others told by their bells. So a refusal inside
   THROWS, which is what rolls the command back whole (state/store.ts runInputWrite) — the idiom commitInput's own
   body uses (`stop`). The refusal has already said why; saveBatch says so itself only where nothing did. */
function ownPartSave(inp: any, who: any, save: (own: any) => boolean): boolean {
  let made: any = null
  const ok = saveBatch(() => {
    const own = ownInputOf(inp, who)
    if (!own || !save(own)) throw new CmdRefused('one man’s part was not saved')
    made = own
    return true
  })
  if (ok && made && made !== inp) noteOwnOf(inp.iid, who, made.iid)
  return ok
}

/* ONE MAN'S ROW FOLLOWS HIM TO THE INPUT OF HIS OWN (chat 170's night walk, W3 — 25 Nov 26; fixed by chat 177, pinned
   in leavewar/sharedrow-follows.test.ts). Each door above is handed the input its row or window ADDRESSES — the box's
   `iu:<iid>~<person>` on the Board's Unavailable list (board.ts) and the week (textedit.ts), the leave a Leave War remark
   window was opened on (SelectSheet, ReqWords). The first change gives him an input of his own, a NEW record; the row
   under the caret is held back from repainting and the window keeps what it was handed, so the next change came back
   with the SHARED input's address — which no longer holds him — and was saved onto it whole: onto the OTHERS' leave
   (Ranger's end 11:00 saved as Hex's, Ranger left at 10:00). So every cut-out is remembered here, the shared input's id
   and the man's against the id of his own, and a door asks `rowInputOf` for the input his row stands for now: the one
   it addresses while he is still in it; else the one cut out for him, followed as far as it was cut again; else none —
   and a door with none saves NOTHING, never the others' input. Only a pointer, checked against the records each time,
   so an Undo that puts him back in the shared input is followed by itself, and a stale one finds nothing; it lives
   for the page's life and is not saved — a reload repaints every row with its own address. */
/* (the pointer and its lookup live in engine/rowinput.ts since chat 178 — the engine's "does an armed row still exist"
   asks it too; its doors import it from here as before) */
export { rowInputOf }


/** THE HOURS A DRAFT'S SAVE WRITES — all day, or its two times in minutes, and the half-day label they make. Null while a time is
 *  missing, is no time, or both are the same: the save refuses those (normalizeInputDraft), and says which. One body for the
 *  save and for what its window says it would leave (inputAfter). */
export function hoursOf(draft: any): { allday: boolean; s: number; e: number; half: string } | null {
  if (draft.allday) return { allday: true, s: 0, e: 1439, half: '' }
  const s = parseHM(draft.sTime), e = parseHM(draft.eTime)
  if (s == null || e == null || !hmOK(draft.sTime) || !hmOK(draft.eTime) || s === e) return null
  return { allday: false, s, e, half: hasHalf(draft.type) ? halfOf(s, e) : '' }
}

/* The refusals and the derivations EVERY input write shares — the edit dialog
   (commitInputEdit) and the board's + Add (commitNewInput). Kept in one place
   so a second creation path can never quietly disagree with the editor about,
   say, whether an overnight range is allowed or how a span's year is read.
   Toasts the reason and returns null on refusal — the caller keeps its editor
   open, so nothing typed is lost; on success it returns the model-ready fields.
   `except` is the row to leave out of the SANS overlap check: an edit excludes
   itself, a brand-new input excludes nothing (null). */
export function normalizeInputDraft(draft: any, except: any, several = false):
  { s: number, e: number, date: string, endDate: string | undefined, half: string } | null {
  const s = draft.allday ? 0 : parseHM(draft.sTime), e = draft.allday ? 1439 : parseHM(draft.eTime)
  if (!draft.allday && (s == null || e == null)) { HOOKS.toast('Give the input a start and end time, or tick All day', 'warn'); return null }
  /* and they have to be times a clock can show. Without this an out-of-range
     value reached the model through the DIALOG even after the cells were
     guarded, and anything past 24:00 was refused only by accident — hhmm()
     turned it into `100:39`, which failed the re-parse above and so complained
     that no time had been given, when one had (audit, 12 Aug 26). */
  if (!draft.allday && (!hmOK(draft.sTime) || !hmOK(draft.eTime))) {
    /* the schedule's own words, naming what was typed — the first box that failed (his D2521 Q4a) */
    HOOKS.toast(`${hmOK(draft.sTime) ? draft.eTime : draft.sTime} is not a time. Try 0900 or 09:00.`, 'warn'); return null
  }
  /* An end EARLIER than the start crosses midnight — 22:00–02:00 is a real
     absence, and a duty row, a sim box and a night sortie have all rolled that
     way since the port (win() in time.ts). Personal inputs were the one row type
     that refused it outright, so an overnight absence could not be recorded at
     all (owner, 11 Aug 26). Only an end EQUAL to the start is refused now: that
     is a zero-length absence, which means nothing either way. The cost of the
     roll is that a transposed 09:00–08:00 becomes a 23-hour absence instead of
     an error — the same trade every other row type on the board already makes. */
  if (!draft.allday && (e as number) === (s as number)) { HOOKS.toast('Give the input a start and end that are not the same time', 'warn'); return null }
  /* A CLEARED DATE IS REFUSED, never guessed at. fmt() answers a blank with
     the loaded week's Monday — the right default for a field that was never
     shown — but a dialog's date box CAN be emptied by hand, and silently
     filing the input on Monday is the missing-input trap the doctrine names:
     on an upchit it would then trim the man's downchits against a date
     nobody picked. The add form already refuses this; the dialogs share it
     here so no editor can disagree. */
  if (!draft.start) { HOOKS.toast('Pick the date first', 'warn'); return null }
  /* A MEDICAL RECORD KEEPS ITS FAMILY (owner, 27 Aug 26): a downchit stays a
     downchit type, an upchit stays an upchit — retyping one into leave would
     strand its document and walk it out of the tracker without a trace. The
     dialogs already narrow their type lists; this is the write-path half, so
     a hand-made call cannot do what the picker will not offer. */
  if (except && isDownchit(except.type) && !isDownchit(draft.type)) {
    HOOKS.toast('A medical entry stays medical — delete it instead if it was filed in error', 'warn'); return null
  }
  if (except && isUpchit(except.type) && !isUpchit(draft.type)) {
    HOOKS.toast('An upchit stays an upchit — delete it instead if it was filed in error', 'warn'); return null
  }
  const date = fmt(draft.start), endDate = draft.end && fmt(draft.end) !== date ? fmt(draft.end) : undefined
  /* AN INPUT FOR ALL AVAIL / ALL: one of seven kinds (Personal among them since D778, 12 Oct 26), one day ([INPUT-ALL-AVAIL] — placeholderRefused above says why).
     Here, at the one body every editor's commit passes through, so no door can write what the picker will not offer. */
  if (placeholderRefused({ person: draft.person, type: draft.type, date, endDate })) return null
  /* A SPAN HAS TO RUN FORWARDS. Dates now carry their year whenever it is not
     the loaded week's (fmt above), so a leave into the new year — Dec 28 →
     Jan 3 — stores its end as 'Jan 3 2027', dateOrd orders it AFTER the start,
     and inputCoversDate covers every day between. This used to be refused
     outright: the labels dropped the year, so a yearless 'Jan 3' sorted BEHIND
     'Dec 28' and the leave covered nothing, blocked nothing and vanished from
     the Inputs table; a same-month-and-day span a year long lost its end
     silently the same way (owner, 12 Aug 26 — the fix he then asked for).
     What is STILL refused is a genuinely backwards range — an end that falls
     before its start in real time. The calendar cannot produce one (RangeCal
     flips a reversed second click into the new start), but the write path
     guards it anyway, the same as every other malformed value here. */
  if (endDate) {
    const a = dateOrd(date), b = dateOrd(endDate)
    if (a == null || b == null || b < a) {
      HOOKS.toast('The end date has to fall on or after the start date', 'warn')
      return null
    }
  }
  /* SANS AVAILABILITY IS RESTRICTED TO SANS AIRCREW, AND NEEDS AT LEAST ONE
     BOX TICKED (owner, 14 Aug 26) — an unrestricted or empty record would be
     a type that means nothing, so both are refused here, the one place every
     editor's commit passes through. */
  if (isSansAvail(draft.type)) {
    const why = sansRefusal(draft.person, draft.sans, draft.start, draft.end, except, several)
    if (why) { HOOKS.toast(why, 'warn'); return null }
    const dup = sansOverlapRefusal(draft.person, date, endDate, except)
    if (dup) { HOOKS.toast(dup, 'warn'); return null }
  }
  /* REPLACE-DON'T-STRIP (owner, 1 Sep 26): an already-medical row that HAS
     paperwork cannot be saved with none — deleting the LAST file would strip an
     entry of the proof it went in on; replace it instead. This guard stays here,
     at the one write path, so a hand-made call cannot do what the picker will not.
     The OTHER half — "a medical input needs a document AT ALL" — is now a PROMPT,
     not a hard refusal (owner, [SYNC-INTEG]): saving a NEW medical (or one retyped
     INTO the medical group) with no document opens a [Upload] / [No document] ask
     at the commit sites (docGate + DocConfirm), so a record that genuinely isn't
     available can still be filed. A pre-feature bare medical row still edits
     freely. rowDocIds reads the draft's list and the bare docId alike. */
  if (needsDoc(draft.type) && !rowDocIds(draft).length
      && except && needsDoc(except.type) && rowDocIds(except).length) {
    HOOKS.toast('Keep at least one document on this entry. Add the replacement before removing the last file.', 'warn'); return null
  }
  /* the medical refusals (owner, 27 Aug 26) — same-type overlap says "edit
     that entry"; an upchit has to be a single date closing something real */
  if (isDownchit(draft.type)) {
    const dup = medOverlapRefusal(draft.person, draft.type, date, endDate, except)
    if (dup) { HOOKS.toast(dup, 'warn'); return null }
    /* ...and it must not swallow an upchit: extending a downchit back over
       the date that closed it would say "down" and "up" at once (27 Aug 26
       overnight pass — the contradiction was accepted silently). */
    const over = downOverUpchitRefusal(draft.person, date, endDate)
    if (over) { HOOKS.toast(over, 'warn'); return null }
  }
  if (isUpchit(draft.type)) {
    const why = upchitRefusal(draft.person, date, endDate, except)
    if (why) { HOOKS.toast(why, 'warn'); return null }
  }
  /* Derived once, here, because the Leave-War check reads the input's PORTION
     and the label write near the end of commitInputEdit reads the same value —
     deriving it twice is how the two would drift (see the note at that write). */
  const h = hoursOf(draft)!                       // whole by now: every refusal of the hours is above
  return { s: h.s, e: h.e, date, endDate, half: h.half }
}

/* THE MEDICAL-DOCUMENT GATE (owner, [SYNC-INTEG]) — the withOilAsk doctrine's
   sibling, so every editor that can save a medical input asks the SAME question
   the SAME way. Given the draft about to be saved and the row it replaces (null
   for an add), decide whether the missing-document PROMPT is needed:
   - 'ask'  — a NEW medical input, or one retyped INTO the medical group, with no
              document. The caller opens DocConfirm ([Upload] / [No document]);
              "No document" re-runs the save with the doc treated as resolved, so
              a record that genuinely isn't available can still be filed.
   - 'ok'   — everything else, and the caller proceeds straight to the commit:
              a non-medical type; a draft that already carries a document; OR an
              already-medical row being edited (whether it keeps its file, strips
              it — normalizeInputDraft's replace-don't-strip guard refuses that at
              the commit — or is a pre-feature bare record that edits freely). No
              prompt nags an existing medical row.
   The five certificate types are exactly `needsDoc` (ATT C / ATT B / HL / OML /
   Upchit). rowDocIds reads the draft's list and the bare docId alike. */
/* …AND A NEW LEAVE ASKS FOR ITS DOCUMENT (owner D1150, M3 7.4 — "something similar to medical where it asks a question
   for a document to attach. But its not a hard stop"): a NEW leave, or one retyped INTO leave, with none, asks the same
   [Upload] / [No document]; a leave already saved and edited never asks. */
export function docGate(draft: any, except: any): 'ok' | 'ask' {
  if (!draft || rowDocIds(draft).length) return 'ok'
  if (needsDoc(draft.type)) return except && needsDoc(except.type) ? 'ok' : 'ask'
  if (isLeave(draft.type)) return except && isLeave(except.type) ? 'ok' : 'ask'
  return 'ok'
}

/* WHO IS IN AN INPUT AFTER A SAVE, IN THE RECORD'S OWN ORDER: whoever stays keeps his place, whoever is new joins at the
   end. One body for the save (commitInput) and the question before it (oilGate): the first of them sets the OIL
   threshold (D2195), so two orders would price one answer twice. The window reads the first of them here too, for whoever
   its one-man save and its questions are about (ui/InputWindow.tsx `lead`). */
export function stayThenJoin(have: readonly string[], want: readonly string[]): string[] {
  const wanted = new Set(want), saved = new Set(have)
  return have.filter(p => wanted.has(p)).concat(want.filter(p => !saved.has(p)))
}

/** AN ANSWER IS WRITTEN OVER THE ONES THAT STAND, NEVER IN THEIR PLACE (chat 507's row 8, 22 Dec 26 — D762, D731, D2869):
 *  a question may be about some of an input's days, and the days it did not ask keep what they say — with the names
 *  signed over them, and an answer for a day the input no longer covers. Every save that writes a given answer goes
 *  through it; where nobody the input held remains the old ones are taken off first, so it never brings one back.
 *  Answers that all say what stands leave the record's own as they are (oilStands); where any of them turns, every one given
 *  is written at the amount its question showed, so the history never sets half a day beside a full one for two Yeses. */
export function mergeOil(r: any, answers: Readonly<Record<string, number>>): Record<string, number> {
  return oilStands(r, answers) ? { ...(r && r.oil) } : { ...(r && r.oil), ...answers }
}
/** …and an answer that says only what the record says already is NO CHANGE: nothing is written, nobody is stamped, and no Undo
 *  step is taken for it (22 Dec 26) — by the window, the List and an input of several alike. AN ANSWER IS YES OR NO: a Yes
 *  given again after the "Full day of OIL" line moved is the same Yes, whatever half or full day it was stored at — the
 *  hours give the amount wherever OIL is counted (engine/oilev.ts claimDefault; the read by four of 22 Dec 26). A Yes the
 *  input's new hours no longer price has been dropped by then (engine/oil.ts voidedOil), so it is written afresh. */
export function oilStands(r: any, answers: Readonly<Record<string, number>>): boolean {
  const said = (v: any) => (v == null ? null : Number(v) > 0)
  return Object.keys(answers).every(k => said(r?.oil?.[k]) === said(answers[k]))
}

/** AN INPUT'S OIL ANSWERS AS ONE VALUE TO COMPARE: has one been given, changed or taken back since a question about it was put?
 *  Its own answer then belongs to other circumstances, and is not written (22 Dec 26 — the window's question; D4356).
 *  Every question's own check at its Save is ui/oilkey.ts. */
export const oilSaid = (r: any): string => JSON.stringify(Object.entries(r?.oil ?? {}).sort())

/** what the bell's tap says as the question it goes to opens (D769) — by the input's window, never where nothing is asked */
export const OIL_BELL_SAID = 'Weekend/PH work — confirm your OIL'

/** WHERE A SAVE LEAVES AN INPUT ON THE SCHEDULE — its `acc` ('u' under Unavailable, 'r' rejected, none: the programme) and an overseas
 *  duty's `odGround` — from where it stood (`was`; null: a new input), whether that place is a scheduler's alone (`held`:
 *  state/perms.ts mayMovePlace said no), its new kind, the "Goes to" picked (undefined: the draft states none) and whom the
 *  save leaves in it. `moved`: the save moved it, and a scheduler's is marked (markMoved).
 *  ONE BODY (23 Dec 26, the sixth redesign of the open window): the save writes what this says (saveInputEdit, whose own
 *  rules these are, moved here whole, each with its ruling), and the window draws "Goes to" and its OIL lines by it
 *  (inputAfter). It had read the draft's own "Goes to", so a rejected duty a scheduler made an Other said "Rejected by a
 *  scheduler" and was saved onto the Ground Programme (D1399). */
export function placeAfter(was: { type: any; acc?: any; odGround?: any } | null, held: boolean, type: any, goes: any, people: readonly string[]): { acc?: string; odGround?: any; moved: boolean } {
  const ph = people.some(p => isSpecial(p))
  /* a new input is filed under Unavailable by its kind (a course, an Attach — D1372, D1374) or its filer's "Goes to" (an Other —
     D1356); never one for ALL AVAIL / ALL (engine/inputs.ts placeholderProblem) */
  if (!was) return filingOf(type, goes) && !ph ? { acc: 'u', moved: false } : { moved: false }
  const wasType = was.type, retyped = type !== wasType, x: any = { type, acc: was.acc, odGround: was.odGround }
  /* A DORMANT record whose TYPE changes COUNTS AGAIN (26 Aug 26 bug pass).
     Dormancy marks "the scheduler removed THIS commitment"; retype it and it
     is a different commitment, so it fails CLOSED — it flags — rather than
     inheriting the old removal. Without this, retyping a removed Meeting to
     LL minted a permanently-dormant absence: the validator said nothing while
     the crew picker still barred the man (the forbidden two-voice drift), and
     because LL is not a Personal-Inputs type there was no Accept button left
     to wake it. Time/remark edits on a dormant record still keep it parked —
     only Accept (or a retype) revives it, per the owner's removal rule. */
  if (was.acc === 'r' && retyped) delete x.acc
  /* 'u' (filed under Unavailable) is a scheduler's filing DECISION on the request, not a landing — it survives an edit
     (P2-REV2-06: an edit off the loaded week used to turn it into a fresh, flagging input). Except a retype to a kind that
     is never filed there — a leave, a medical, an overseas duty (acceptInput refuses those): then the request is simply
     that kind, as the loaded week's relink always left it. One rule on and off the loaded week now (P2-QREV/Fable-9 had
     the off-week edit re-derive on any type change). */
  if (x.acc === 'u' && retyped && isUnavail(type)) delete x.acc
  /* an overseas duty's way out of Unavailable (D1393, engine/inputs.ts odOut) is its own: retyped into or out of one, the
     new kind stands where it stands by itself — no row kept on the programme by an old mark */
  if (retyped && (isOD(wasType) || isOD(type))) { delete x.odGround; if (isOD(type) && x.acc === 'g') delete x.acc }
  /* WHERE IT IS FILED FOLLOWS ITS KIND AND ITS "GOES TO" (his D1356, D1372, D1374): a retype INTO a kind that lands
     under Unavailable by itself files it there; a retype OUT of one takes it off again (to where its new kind lands —
     the programme, worked out on read), unless it became an Other whose filer picked Unavailable; and an Other's
     "Goes to" changed in the window moves it. A scheduler's own filing of any other kind is left as it is (D1357). */
  {
    const goesWas = goesOf(x), stated = goes !== undefined
    /* a scheduler's Reject stands until a scheduler changes it (G5): a member's edit never moves a rejected Other, as his
       edit of a rejected request's time never revives it */
    /* …nor, since his D1388, one a scheduler has moved: where it stands is then the scheduler's (`held`) */
    const goesNow = stated && !held ? goes : goesWas
    if (retyped && landsUnavail(type)) x.acc = 'u'
    else if (retyped && landsUnavail(wasType) && x.acc === 'u' && !(isOther(type) && goesNow === 'u')) delete x.acc
    else if (isOther(type) && stated && goesNow !== goesWas) { if (goesNow === 'u') x.acc = 'u'; else if (goesNow === 'g') delete x.acc }
    else if (retyped && isOther(type) && goesNow === 'u') x.acc = 'u'
    /* an Other its filer had under Unavailable, retyped to another commitment, lands where that kind lands — the Ground
       Programme until a scheduler moves it (D1357; the scenario designer's G4) */
    else if (retyped && isOther(wasType) && !isOther(type) && x.acc === 'u') delete x.acc
  }
  /* …and except an input turned into a PLACEHOLDER's ([INPUT-ALL-AVAIL]; Astra's read of the code, 9 Oct 26): an input
     filed for ALL AVAIL / ALL is never under Unavailable (engine/inputs.ts placeholderProblem) — it goes back onto
     the programme, where its row, its crowd and its OIL are (state/holderbase.ts lands it after this command). */
  /* …asked of whom the save LEAVES: ALL AVAIL taken out by it is no reason to put a course back on the programme (D1372) */
  if (x.acc === 'u' && ph) delete x.acc
  /* WHERE A SCHEDULER PUT IT, A MEMBER'S SAVE LEAVES IT (his D1388, D1398): whatever the rules above did with his retype — an
     Attach sent under Unavailable by itself, a rejected one revived by its new kind, one taken off Unavailable as another
     commitment — it goes back where it stood (a kind that cannot stand there was refused before the write). A
     scheduler's own save that moves it marks it moved. */
  const moved = placeOf(x) !== placeOf(was)
  if (moved && held) { x.acc = was.acc; x.odGround = was.odGround }
  return { ...(x.acc != null ? { acc: x.acc } : {}), ...(x.odGround ? { odGround: x.odGround } : {}), moved: moved && !held }
}

/** THE INPUT AS A SAVE OF THIS DRAFT WOULD LEAVE IT (23 Dec 26, the sixth redesign of the open window) — ONE body for everything that
 *  speaks of the input before it is saved: the OIL question's gate (below), the window's OIL lines and their buttons (D4356,
 *  D4357), its "Goes to", and the dates in its title where no calendar is drawn. Each had worked it out for itself, a part of
 *  the save copied by hand, and every round of fixes found one that had fallen behind the save.
 *  What it carries: the kind; WHO is in it, in the record's own order (stayThenJoin; `opts.swap`: `people` is in that order
 *  already); the DAYS the save writes (draftSaved: one man's SANS run cut to his date, D2388); the HOURS (hoursOf — a time half
 *  typed is worth the saved hours until it is whole); who filed it and its squadron stamp (draftImage); WHERE IT STANDS
 *  (placeAfter); and of its OIL answers those the save leaves standing (engine/oil.ts voidedOil). Not its title, remarks,
 *  documents and ticks: nothing asks them of it (what of those a draft changes: ui/inputparts.ts changedParts).
 *  Asked on every draw, so it refuses nothing and says nothing. ui/inputafter.test.tsx holds it to the save itself. */
export function inputAfter(rec: any | null, draft: any, people: readonly string[], opts: { swap?: boolean } = {}): any {
  const next = opts.swap ? people.map(String) : stayThenJoin(rec ? idsOf(rec).map(String) : [], people)
  const d = draftSaved(rec, draft, next).draft
  const h = hoursOf(d) ?? (rec ? { allday: !!rec.allday, s: rec.s, e: rec.e } : { allday: !!d.allday, s: undefined, e: undefined })
  const after: any = { ...draftImage(rec, d, next), date: d.start ? fmt(d.start) : '', endDate: d.end && d.end !== d.start ? fmt(d.end) : undefined, yr: baseYear(), allday: h.allday, s: h.s, e: h.e }
  const pl = placeAfter(rec, !!rec && !mayMovePlace(rec), d.type, d.goes, next)
  if (pl.acc != null) after.acc = pl.acc; else delete after.acc
  if (pl.odGround) after.odGround = pl.odGround; else delete after.odGround
  const oil = rec ? voidedOil(rec, after) : undefined
  if (oil) after.oil = oil; else delete after.oil
  return after
}

/** STILL REJECTED AFTER THIS SAVE (his D4441, 23 Dec 26): an input a scheduler has rejected earns no OIL while it stays so, and the list,
 *  the bell and its window's lines say nothing of it, so saving it — a remark, other hours, a drag — asks nothing about OIL. Asked by
 *  the two doors that save it where it stands, the window's Save and a drag, and NOT inside the gate below: a scheduler's Accept and
 *  → Unavail ask that gate of the input still rejected, before they move it (his D793, D804), and so do the doors of a retype that
 *  brings it back (D1399: `inputAfter` says where it will stand). */
export const staysRejected = (rec: any | null, draft: any, people: readonly string[]): boolean => !!rec && inputDormant(inputAfter(rec, draft, people))

/* THE OIL ASK GATE (owner, 28 Aug 26) — one decision body for every save
   path that can write a duty-&-commitments input, so the predicate cannot
   drift between the three editors (the withOilAsk doctrine). Given the
   draft about to be saved and the row it replaces (null for an add):
   - 'none'    — no sheet needed, save straight through (not an ask-set
                 type, no applicable days, or the standing answers already
                 cover the plan — an untouched remarks edit re-asks nothing);
   - 'refused' — normalizeInputDraft toasted; the caller aborts the save
                 exactly as the upchit/medical gates do on a bad draft;
   - 'ask'     — open OilConfirm with this payload; its Save writes the
                 decisions onto the row INSIDE the caller's own batch.
   A prior answer covers its day while it STANDS — the very rule the save
   leaves answers by (engine/oil.ts voidedOil): not where nobody it was
   given for remains, nor a Yes whose price the new hours move — so a
   re-timed input asks again rather than riding a stale yes, and a question
   is never asked that the save would have kept the answer to.
   `people` — WHOM THE SAVE LEAVES, said by every door (chat 507's rows 4 and
   6: left out, it fell back in silence on the people as saved, so a man
   dragged in, or picked in the window, was never asked for).
   `force` (the revise button, owner 29 Aug 26 — "change my OIL answer")
   skips that covered-already bailout so the sheet re-opens over EVERY
   applicable day with the standing answers pre-loaded; everything else —
   the normalize, the toast on a refused draft, the plan — is the same
   body, so a revise can never price a day differently than a save.
   `swap` — one man takes another's place in the list (reassignInput), so
   `people` is already in the order the save writes.
   `days` — THE QUESTION NARROWED to the days with no standing answer: all
   of them ('open' — "Answer…" and the List's "OIL?"), or those of them the
   bell carried here. None left, nothing is asked. Every other door asks
   the days it always asked, and its save merges (mergeOil, above).
   `prev` — the answers that STAND in this draft, which "Only some days…"
   starts from: a Yes the new hours made stale is not ticked for him.
   `type`, `ids` — the kind it is asked of and whom the save leaves in it:
   with the days, the amounts and `prev` they are what the question is about,
   and ui/oilkey.ts asks this gate again by them before an answer is written.
   `total` — how many days the input covers, narrowed or not: the sheet's
   sentence says that, never the count it happens to be asking. */
export function oilGate(draft: any, prevRow: any, people: readonly string[], opts: { force?: boolean, swap?: boolean, days?: 'open' | readonly string[] } = {}):
  { kind: 'none' } | { kind: 'refused' } |
  { kind: 'ask', who: string, typeLabel: string, plan: { iso: string, amt: 0.5 | 1 }[], total: number, prev: Record<string, number>, type: string, ids: string[] } {
  if (!draft || !oilAsks(draft.type)) return { kind: 'none' }
  /* a cancelled or information-only input can earn nothing, so no door asks for it — the save, the put-back, the
     filing, the revise button (owner D814; engine/inputs.ts oilNeverEarns) */
  if (oilNeverEarns(prevRow)) return { kind: 'none' }
  if (!normalizeInputDraft(draft, prevRow)) return { kind: 'refused' }
  // D2195, D762. Any named person's holiday can ask. The first sets the threshold.
  const after = inputAfter(prevRow, draft, people, opts), next = idsOf(after).map(String)
  const plan = oilAskPlan(after)
  if (!plan.length) return { kind: 'none' }
  /* THE ANSWERS BELONG TO A MAN, NOT TO THE REQUEST (hand pass finding 1,
     21 Sep 26; both red teams 22 Sep). Pricing a NEW holder's plan against the
     OLD holder's answers finds the amount unchanged and reports nothing to ask
     — so the new man was never asked, the commit below then voided those
     answers anyway (its own comment already said "the new person must be asked
     again"), and he arrived unanswered. Unanswered is drawn with the wording of
     a refusal, so a man who worked was shown as having been refused and paid
     nothing, silently. Reproduced end to end: Talisman refused and published,
     the request handed to Ace, Ace's published Saturday blank and Talisman's
     back. A person change is therefore ALWAYS stale, and the sheet opens with
     NO ticks pre-loaded — the new holder answers for himself. (…where nobody
     it held remains — engine/inputs.ts noneRemain: one man replaced, or all
     of several, chat 507's row 16. While somebody stays, the input's one
     answer is still his, D762.) */
  const stands: Record<string, number> = after.oil || {}
  const open = plan.filter(p => stands[p.iso] == null), days = opts.days
  if (!opts.force && prevRow && !open.length) return { kind: 'none' }
  const carried = days && days !== 'open' ? new Set(days) : null
  const asked = !days ? plan : carried ? open.filter(p => carried.has(p.iso)) : open
  if (!asked.length) return { kind: 'none' }
  /* headed for one of the people the save leaves (row 15: with the first man taken out, it was headed with his name) */
  const head = next.some(p => p === String(draft.person)) || !next.length ? draft.person : next[0]
  return {
    kind: 'ask',
    who: PEOPLE[head] ? PEOPLE[head].cs : String(head || ''),
    /* named as every screen names it — its own title where it has one ([INPUT-OWN-TITLE]); the question itself is
       asked, and priced, by its KIND and hours */
    typeLabel: titleOf(draft.type, draft.title) || String(draft.type || ''), plan: asked, total: plan.length, prev: stands,
    type: String(draft.type), ids: next,
  }
}

/* WHETHER THE REVISE BUTTON SHOWS (owner, 29 Aug 26 — the button follows the
   question: it appears exactly where an OIL decision exists to change), of the
   row it is handed: the saved one on the List, the one its Save would leave in
   the input's window (`inputAfter`, above). Read raw the way oilPendingFor reads
   rows — NEVER through normalizeInputDraft, which toasts on a refused draft and
   this runs per render. Unanswered days alone are "Answer…" and the "OIL?":
   this affordance only ever REVISES. */
export function oilAnswered(row: any): boolean {
  if (!row || !oilAsks(row.type) || oilSilent(row)) return false
  const prev = (row.oil || {}) as Record<string, number>
  return oilAskPlan(row).some(p => prev[p.iso] != null)
}
/** THE APPLICABLE DAYS NOBODY HAS ANSWERED FOR, in order, and how many it
 *  covers (Fable F6, 22 Sep 26; every one of them, not the first alone,
 *  since D4357). The mirror of `oilAnswered`, and the sign that was missing
 *  everywhere outside the mode: when a scheduler hands a request over and then
 *  cancels the question, the new holder is correctly left unanswered — and the
 *  row carried no mark, the warning list said nothing, and the bell is
 *  per-member, so it lit for the man and not for the scheduler who made the
 *  change. He would never have found it.
 *
 *  Derived, like the bell: answer the day, move the request or retype it out of
 *  the ask set and the row stops matching, with nothing to clear. */
export function oilUnanswered(row: any): { days: string[]; total: number } {
  if (!row || !oilAsks(row.type) || oilSilent(row)) return { days: [], total: 0 }
  const prev = (row.oil || {}) as Record<string, number>
  const plan = oilAskPlan(row)
  return { days: plan.filter(x => prev[x.iso] == null).map(x => x.iso), total: plan.length }
}
/** …and the first of them, or '' */
export const oilUnansweredDay = (row: any): string => oilUnanswered(row).days[0] ?? ''
/** …and all of them in words, or '' (ui/oildaywords.ts, the one body — D4357) */
export function oilUnansweredWords(row: any): string {
  const { days, total } = oilUnanswered(row)
  return oilDayWords(days, total)
}
/** THE "OIL?" SIGN — the day nobody has answered for, FOR A READER WHO MAY ANSWER IT; '' otherwise (owner D777, 12 Oct
 *  26: "Oil pictures looks good" — the pictures of record docs/mock/2026-10-12-oil-ask/). An input's card — the opened
 *  day's and the List's on a phone (ui/InputCard.tsx) — wears a small outlined "OIL?" tag for it, and the desktop List's
 *  row its "OIL?" button, for an input of ONE person and of SEVERAL alike (ui/InputsPage.tsx). ONE body for the three,
 *  so they cannot disagree about an input.
 *  WHO SEES IT is who the input's own window offers "Answer…" to (state/perms.ts mayEditInput): its only person, whoever
 *  filed it for others and the one it was first filed for alone (D4667) while they may still change it, an admin. That is what closes the gap the one-rule job's walk
 *  found (A8, H4, H7; the Opus trial read, claim 3): a scheduler puts someone into a member's input and shuts the
 *  question — the member may no longer answer, no bell asks (D762 reading 3), and the List said nothing to the one
 *  person who could. A man merely IN a shared input sees none: he has no answer of his own to give (D762). */
export function oilSignDay(row: any): string {
  const iso = oilUnansweredDay(row)
  return iso && mayEditInput(row) ? iso : ''
}
/** …and its words: the tag's title, and what the card's label says to a screen reader — every unanswered day of it (D4357) */
export const oilSignWords = (row: any): string => (oilSignDay(row) ? `Nobody has answered the OIL question for ${oilUnansweredWords(row)}` : '')
/* the one-line standing beside the button: how many applicable days the
   record currently credits — or, none credited, how many it was answered No for
   while others are still unanswered (D4357: "no OIL on its 3" stood over a line
   saying two of the three were not answered) */
export function oilSummary(row: any): string {
  const plan = oilAskPlan(row)
  const prev = (row.oil || {}) as Record<string, number>
  const yes = plan.filter(p => (prev[p.iso] ?? 0) > 0).length
  const n = plan.length
  const no = plan.filter(p => prev[p.iso] != null).length - yes
  if (!yes && no < n) return `no OIL on ${no} of ${n} non-working days`
  if (!yes) return n === 1 ? 'no OIL on its non-working day' : `no OIL on its ${n} non-working days`
  if (n === 1) return 'credited on its non-working day'
  return `credited on ${yes} of ${n} non-working days`
}
/* ONE LABEL FOR AN OIL DAY, wherever one is named (`[CARD-CHECK-SEEN]` 8 — walker C, scenario 78: the question of an
   input in January 2027 named "9 JAN"). Every other date outside the year in hand says its year — the List's day
   headings, a card's "till 1 Jan 2027". Several days are said from it by one body (ui/oildaywords.ts): the question's
   heading (ui/OilConfirm.tsx), the window's "Not answered yet" line and the desktop row's "OIL?" (ui/InputsPage.tsx). */
export function oilDayLabel(iso: any): string {
  const s = isoLabel(iso)
  return s && +String(iso).slice(0, 4) !== baseYear() ? `${s} ${String(iso).slice(2, 4)}` : s   // two digits (D1096)
}

/* The default type a board panel's + Add opens on — a personal (activity) type
   for the Personal Inputs panel, a leave/medical type for Unavailable, so the
   new row lands in the panel it was added from. The scheduler can change it in
   the dialog; SANS Availability is deliberately never the Unavailable default
   (it is an offer, not an absence, and carries its own aircrew restriction). */
export const firstPersonalType = () => INPUT_TYPES.find((t: any) => isPersonal(t)) || INPUT_TYPES[0]
/* THE NEW INPUT OF THE INPUTS PAGE — one seed for its two doors: "+ Input" in a day opened on the calendar (and a
   drag across several days), and "+ Input" on the List (owner D729 — the design vet's V1, 10 Oct 26: "one '+ Input'
   button … opens the same window the calendar opens"). The calendar hands in the day it was pressed on; THE LIST HANDS
   IN NONE — the window then opens with no date picked ("pick a start date"), as the List's own form always did:
   quietly dating an input nobody dated was the trap that form's first check named. Everything else is the calendar's
   seed as it was (ui/InputsCal.tsx openAdd): filed for the signed-in person, its kind's own all-day default.
   `_calendar` is what gives the window its date calendar and keeps the saved input in view (InputEditor, below).
   ITS KIND IS OL (owner D917, 15 Oct 26 — "the default type to be OL since that's the most common leave taken"), not
   the first "Duty & other commitments" kind it opened on until then; OL takes no title (D716). Only these doors: a
   board panel's + Add keeps `firstPersonalType`, SANS "+ Commitment" its own kind, a saved input its own. A squadron
   whose kinds carry no OL falls back to the old start.
   ON ANOTHER SQUADRON'S PAGE IT NAMES NOBODY (the guard rail's plan §18.6, his D2628 C2, D2655 D12): where his Inputs page
   stands on a squadron that is not his home that day (a master admin's or a Plan holder's, following his pick), the
   window opens with its Person box empty — "Pick…" — and its list that squadron's men alone; he files his own on his own
   squadron. Filed for himself from there, it would leave the list he filed it on (§5.1). */
export const newInputSeed = (from?: string, until?: string) => {
  const [iso, end] = from && until && until < from ? [until, from] : [from, until]
  const t = INPUT_TYPES.includes('OL') ? 'OL' : firstPersonalType()
  return { _new: true, _calendar: true, _ctx: 'i', person: pageIsHome() ? me() : '', type: t, date: iso ? fmt(iso) : undefined,
    endDate: iso && end && end !== iso ? fmt(end) : undefined, allday: defaultAllday(t), s: 360, e: 1080 }
}
export const firstUnavailType = () => INPUT_TYPES.find((t: any) => isUnavail(t) && !isSansAvail(t)) || INPUT_TYPES[0]
export const firstSansType = () => INPUT_TYPES.find((t: any) => isSansAvail(t)) || INPUT_TYPES[0]
/* which types each board add offers (owner, 19 Aug 26) — the Ground
   Programme's + Inputs takes what can land on the programme, Unavailable
   takes what makes a man absent, and SANS Availability is nowhere else's
   business (it is an offer, not an absence, so it appears in NEITHER of the
   other two lists — its own panel's + Add is where it is filed) */
export const TYPE_ALLOW: any = {
  g: (t: any) => isPersonal(t),
  /* Upchit is excluded like SANS — it is not an absence, so the Unavailable
     panel's + Add must not offer it; it is filed on the Inputs page or from
     the Medical view's pending card */
  /* …and, since his D1372 / D1374, a course and an Attach, which land there by themselves, and an Other, which goes there
     on its "Goes to" (D1356 — opened from here it starts on Unavailable, draftOf): the M3 code read's Q3 — a scheduler
     adding one from this list was offered none of them */
  u: (t: any) => (isUnavail(t) && !isSansAvail(t) && !isUpchit(t)) || landsUnavail(t) || isOther(t),
  s: (t: any) => isSansAvail(t),
  /* the Inputs tab's own "+ Input": everything but SANS availability, which is filed on the SANS calendar and nowhere
     else (owner D620, 7 Oct 26) */
  i: (t: any) => !isSansAvail(t),
}

/* ADD a brand-new input from a schedule surface (owner, Aug 26 — "scheduler
   board should have the authority to add inputs... under unavailable and
   personal inputs"). The board's + Add seeds a blank row for the OPEN DAY and
   opens the SAME dialog an edit uses; Save lands here. It runs the identical
   refusals and derivations an edit does (normalizeInputDraft) and unshifts the
   row exactly as the Inputs page's own add form does — one write through
   writeInputsBatch, so it joins the undo stack as ONE step, re-validates the
   week, and (for a leave/medical type) crosses to Leave War on the same notify
   the Inputs page add already rides. Dates were a single day here until the
   Unavailable + Add grew the range picker (owner, 19 Aug 26) — a draft
   carrying an end date lands a span through the same normalize the Inputs
   page's calendar feeds.
   `toGround` (owner, 19 Aug 26 — the Ground Programme's + Inputs): the new
   row is ACCEPTED onto the open day's ground programme in the same batch, so
   the button on that panel puts the item where the button is. One undo step
   still — writeInputsBatch swallows acceptInput's own history pushes exactly
   as commitInputEdit's relink already relies on. */
/* an UNSUPPORTED (pre-Phase-2 / wrong-week) book is read-only (P2-IMPL-03). An
   input op that touches a date on such a week — the row's own date (source) OR a
   normalized destination date — would land/edit/remove/re-file a row on a frozen
   schedule, so refuse it at the UI entry and say why. Date-based and GLOBAL
   (P2-REREVIEW-02): protectedDates() spans the loaded week AND every stashed
   protected week, so an input for an unvisited protected week is refused from any
   loaded week. The engine's acceptInput/unacceptInput are the hard backstop; this
   also stops the input row's own fields diverging from the frozen day, and gives
   the user a reason rather than a silent no-op. Callers pass NORMALIZED
   destinations (P2-REREVIEW-01) so the date fields it reads actually exist. */
export function protectedInput(...rows: any[]): boolean {
  const dates = protectedDates()
  if (!dates.length) return false
  const hit = rows.some(r => r && dates.some((dt: any) => inputCoversDate(r, dt)))
  /* (the read-only week's one sentence — engine/publish.ts lockedWeekNote, owner D837: said by all four doors of this file,
     in the grey "Blocked:" note, saying why the week is read-only — its saved copy will not read, or an older version
     published it — D1785, D1667–D1669) */
  if (hit) HOOKS.toast(lockedWeekNote(), 'blocked')
  return hit
}
/* a row-like {date,endDate,yr} built from a NORMALIZED draft, for the protection
   check on the DESTINATION dates (the editor draft carries sTime/eTime/start/end,
   not the model's date/endDate — reading those raw was the P2-REREVIEW-01 no-op). */
const normDest = (n: { date: string, endDate: string | undefined }, yr: any) => ({ date: n.date, endDate: n.endDate, yr })
/* PREFLIGHT A MEDICAL PLAN (P2-QREV-01). The medical create/trim cascade
   (applyMedPlan) mutates EXISTING rows — trims and deletes — and (before
   [ARCH-STACK] step 4) withdrew Leave War cells as a side effect the input
   funnel's model-rollback could not take back. So a plan that touches ANY
   protected-date row must be refused BEFORE it runs, not rolled back after: this
   preflights the whole plan (its target rows, and the surviving tail a split
   would mint) so nothing executes on a frozen record. */
export const medPlanProtected = (plan: any[]) => (plan || []).some((p: any) =>
  (p.row && inputProtected(p.row)) ||
  /* D999: a give-back reaches days the row does not cover yet — they are checked too (the fresh read of D999, 3) */
  (p.action === 'grow' && p.row && p.newEndOrd != null && inputProtected({ date: p.row.date, endDate: ordLabel(p.newEndOrd, p.row.yr), yr: p.row.yr })) ||
  (p.tail && inputProtected({ date: ordLabel(p.tail.startOrd, p.row?.yr), endDate: p.tail.endOrd > p.tail.startOrd ? ordLabel(p.tail.endOrd, p.row?.yr) : undefined, yr: p.row?.yr })))

export const medicalLocked = () => HOOKS.toast(lockedWeekNote(), 'blocked')

/* Check every kept segment and its cascade against the unchanged model. Forms
   run this before committing segment one; the sibling writer also guards itself. */
export const medSegmentsProtected = (base: any, segs: any[], keepTail?: any, entryEnd?: any, except = base) =>
  segs.some(g => inputProtected({ ...base, date: ordLabel(g.startOrd, base.yr), endDate: ordLabel(g.endOrd, base.yr) }) ||
    medPlanProtected(newMedTrimPlan(leadOf(base), base.type, g.startOrd, g.endOrd, except, keepTail, entryEnd)))

/* IS THIS DRAFT A PLACEHOLDER INPUT THAT MAY NOT BE SAVED? ([INPUT-ALL-AVAIL] — owner D700, D711, D712, D713; the plan
   docs/superpowers/plans/2026-10-09-input-all-avail-plan.md §3.2.) An input for ALL AVAIL / ALL is one of seven kinds (Personal among them since D778, 12 Oct 26), ONE
   day, never in a group — engine/inputs.ts placeholderProblem, the one body. This is its voice at a save DOOR: it says
   the sentence and answers true, and the caller keeps its window open. Asked FIRST by every save handler — before the
   document question, the medical sheets and the OIL question (Astra's read of the plan, 9 Oct 26: changing an ALL AVAIL
   input's kind to a medical one reached the document question before any refusal) — and again inside
   normalizeInputDraft, which every other door passes through (the calendar's drag, the time cells, each man of a group
   save). A draft carries ISO `start` / `end`; a record carries `date` / `endDate`. The save boundary's hard check
   (state/store.ts) is behind them all. */
export function placeholderRefused(d: any): boolean {
  const why = placeholderWhy(d)
  if (why) HOOKS.toast(why, 'warn')
  return !!why
}
/** …and the sentence itself, said by nobody: '' where the draft's `person` is no placeholder, or is one this input may
 *  hold. Since step 3 of the one-rule build (D750, D753) a placeholder may stand beside other people, so this asks
 *  only what is the placeholder's own — its kind and its one day; the people picker greys its two pucks by it. */
export function placeholderWhy(d: any): string {
  if (!d || !isSpecial(d.person)) return ''
  const iso = d.start != null || d.end != null
  const date = iso ? (d.start ? fmt(d.start) : '') : d.date
  const endDate = iso ? (d.end && d.end !== d.start ? fmt(d.end) : undefined) : d.endDate
  return placeholderProblem({ person: d.person, type: d.type, date, endDate, yr: d.yr ?? baseYear(), acc: d.acc })
}

/* WHY A MEMBER MAY NOT FILE THIS KIND FOR ANOTHER MAN, in a sentence — one wording for the new-input door, the edit door
   and (with the Inputs calendar) the people picker's own line. The members' switch being off is said as that; else the
   kind is named: a member files for others only duties and commitments (D655), never SANS availability (D658). */
export function fileForOtherRefusal(type: any): string {
  if (!membersFileOn() && memberFilesForOthers(type)) return 'Filing for other people is switched off — you can file this only for yourself'
  const what = isLeave(type) ? 'leave' : isUpchit(type) ? 'an upchit' : isDownchit(type) ? 'a medical entry' : isSansAvail(type) ? 'SANS availability' : 'this'
  return `You can file ${what} only for yourself`
}

/* the squadron a new input is filed on (C3, D2243 Q1): the one its window was opened among, else the page's own */
const filedOn = (draft: any): string => (isUnitId(draft && draft.u) ? String(draft.u) : pageUnit('own', todayIso()))
/* …and the stamp follows who is in it as a save changes them, so his two routes end the same (D755 reading (a) —
   ui/phmember.test.tsx T1): filed for ALL AVAIL, or filed for Ranger, ALL AVAIL dropped on and Ranger taken off — both
   stamped with the squadron the input stood on. An input holding ALL AVAIL / ALL keeps a stamp it has — men named in
   it or not, since the fix round of 22 Nov 26 — else takes `was` (the squadron the input was before the save — its
   people's, or its own stamp), else the page's own; one holding neither, none. */
/* (one body with a man's delete since the sign-in kinds night, 21 Nov 26 — engine/inputs.ts settleStamp) */
const settleStamp = (r: any, was: string | null): void => settleStampOf(r, isUnitId(was) ? String(was) : null, () => pageUnit('own', todayIso()))
export function commitNewInput(draft: any, toGround?: boolean, keepTail?: any, entryEnd?: any, onAdded?: (row:any)=>void): boolean {
  /* (a SANS run that starts too early saves from his date, and says so — D2388) */
  const cut = sansCut(draft, null)
  const ok = fileNewInput(cut ? cut.draft : draft, toGround, keepTail, entryEnd, onAdded)
  if (ok && cut) sayCut(cut.note)
  return ok
}
function fileNewInput(draft: any, toGround?: boolean, keepTail?: any, entryEnd?: any, onAdded?: (row:any)=>void): boolean {
  if (!draft) return false
  /* write-path role backstop (owner, 22 Aug 26 — a member files inputs only
     for whoever they are viewing as; the Person choice is a scheduler's).
     The member-reachable seeds (the calendar's openAdd) already carry ME and
     render no Person control, so for a real gesture this changes nothing —
     it is the net for a hand-made call, the same place-and-shape as
     reassignInput's own gate below. Pinned BEFORE normalize so the SANS
     aircrew check judges the person actually being written. */
  if (!canEditOwn()) {
    /* [ACCOUNTS]: filed for the SIGNED-IN person (perms.ts me()); someone signed in
       without access (waiting for it, or switched off — there is no guest since D2239) is
       nobody's person and files nothing */
    const mine = me()
    if (mine == null) { HOOKS.toast('Sign in with your own account to file an input', 'warn'); return false }
    /* A MEMBER'S DRAFT FOR ANOTHER MAN IS ASKED, NEVER RE-POINTED AT HIMSELF IN SILENCE (the group input — owner D654,
       D655, D658; the build plan §3.13). Until 7 Oct 26 this line wrote his own name over whatever the draft said:
       right while a member could file for nobody else, and now the quiet substitution of one man for another that the
       picker's rule forbids ("nothing is ever substituted for what he picked"). A draft naming nobody is still his
       own; one naming another man is filed for that man where the one rule allows it (perms.ts mayFileInputFor — a
       duty or a commitment, the members' switch on) and refused with the sentence where it does not. */
    if (draft.person == null || draft.person === '') draft = { ...draft, person: mine }
    else if (!mayFileInputFor(draft.person, draft.type)) { HOOKS.toast(fileForOtherRefusal(draft.type), 'warn'); return false }
  }
  const n = normalizeInputDraft(draft, null)
  if (!n) return false
  if (protectedInput(normDest(n, draft.yr))) return false   // read-only quarantine, NORMALIZED destination (P2-REREVIEW-01/02)
  const { s, e, date, endDate, half } = n
  const flags = isSansAvail(draft.type) ? sansFlags(draft.sans) : {}
  /* WRITTEN WITH ITS PEOPLE (the one-rule build, step 2 — owner D756: "an input is stored as ONE record with the list
     of its people"): a filing for one person is a list of one. The entry takes who placed it and when from the
     filing's own stamp, below. */
  const row: any = {
    people: [{ p: draft.person }], type: draft.type, allday: !!draft.allday,
    /* yr anchors the bare date labels to the year they were picked under —
       fmt leaves the loaded year implicit, and this is what reads it back */
    /* the typed words only — its "till <date>" is printed from its dates (owner D948) */
    s, e, date, yr: baseYear(), remarks: remarksTyped(draft.remarks, draft), mod: nowStamp(),
    /* its own title, only where one was typed and its kind takes one (D715, D716 — titleOf is the one normaliser) */
    ...(titleOf(draft.type, draft.title) ? { title: titleOf(draft.type, draft.title) } : {}),
    /* where an Attach is to (his D1373 — free words, optional) */
    ...(isFly(draft.type) && toOf(draft.to) ? { to: toOf(draft.to) } : {}),
    /* FILED UNDER UNAVAILABLE BY ITSELF (his D1372 a course, D1374 an Attach) or by its filer's "Goes to" (an Other — D1356):
       the same `acc:'u'` a scheduler's "→ Unavail" writes, so the schedule draws it under Unavailable and the Leave War
       counts him out (D1357) — from the board's Ground "+ Inputs" too (the code read's F1: there a one-man Other with Goes
       to Unavailable, and an Attach, landed on the programme, the war counting him in, while the same window for two men
       filed both under Unavailable; the filing wins, so one man and several agree) — never for ALL AVAIL / ALL, which is
       never under Unavailable (placeholderProblem). */
    ...(filingOf(draft.type, draft.goes) && !isSpecial(draft.person) ? { acc: 'u' } : {}),
    /* the till-date tick, where it was turned against its default (D953) — one that matches the saved dates' default is
       dropped by the write itself (state/store.ts runInputWrite → tillSettle) */
    ...(typeof draft.till === 'boolean' ? { till: draft.till } : {}),
    ...(endDate ? { endDate } : {}),
    ...(half ? { half } : {}),
    ...(Object.keys(flags).length ? { sans: flags } : {}),
    /* the supporting documents' ids only — the blobs stay in state/docs, so
       history snapshots (JSON of INPUTS) never copy a file. EVERY KIND keeps them since the Leave War overhaul's M3 7.4
       (owner D1150 — "I should allow all inputs to have the option to attach photo/PDF"): the window draws the Document
       row for every kind, so what it holds is what the filer sees (it used to be gated on a medical type, which a
       certificate left behind by a switch to leave relied on — the row now shows it, and its ✕ takes it off). */
    ...docFields(rowDocIds(draft)),
  }
  /* AN INPUT OF ALL AVAIL / ALL ALONE STAYS ON THE SQUADRON IT WAS FILED ON (the reshape plan §12 Q1 — his D2243): its
     filer may move squadron later, and a squadron's own meeting is its own business (D2194), so the filing stamps the
     squadron it is filed on — the window's (`draft.u`: the schedule in view's from a schedule, the page's own on the
     Inputs page), else the page's own — and the reader (engine/inputs.ts inputSquadrons, inputOnDay) honours it. An input
     naming anyone carries none: whose it is follows its people. */
  if (isSpecial(draft.person)) row.u = filedOn(draft)
  /* the row's own address, minted before the write so the snapshot this add
     pushes already carries it — the Inputs page add's own withId precedent */
  inpId(row)
  /* who placed it, and when (D629 — state/inputstamp.ts): the signed-in person, whoever it is filed FOR */
  stampPlaced(row)
  { const e = row.people[0]; if (row.by != null) e.by = row.by; if (row.at != null) e.at = row.at }
  /* whom it is first filed for, alone (his D4665 — engine/inputown.ts markFirst): before the write, or it is not saved */
  markFirst(row)
  /* the medical trim cascade, computed and PREFLIGHTED before the batch (P2-QREV-01):
     it mutates existing rows and fires Leave War withdrawals the funnel cannot undo,
     so a plan touching a protected-date row is refused whole, before anything runs. */
  const medPlan = isDownchit(row.type)
    ? newMedTrimPlan(draft.person, row.type, dateOrd(date, row.yr), dateOrd(endDate || date, row.yr), row, keepTail, entryEnd)
    : isUpchit(row.type)
      ? upchitTrimPlan(draft.person, dateOrd(date, row.yr), row).map((p: any) => ({ ...p, why: 'closed by the upchit' }))
      : null
  if (medPlan && medPlanProtected(medPlan)) {
    HOOKS.toast(lockedWeekNote(), 'blocked')
    return false
  }
  const ok = writeInputsBatch(() => {
    INPUTS.unshift(row)
    /* a new medical input wins its overlapping days from a DIFFERENT-type
       downchit, and an upchit cuts everything covering its date to end the
       day before — the upchit day is a fit day (owner, 27 Aug 26) — planned
       pure, applied here so the add and its trims are ONE undo step */
    if (medPlan) applyMedPlan(medPlan)
    if (toGround && row.acc !== 'u') {
      /* the board's Ground "+ Inputs" is a DELIBERATE scheduler act — it lands
         the row on the programme whatever the day's publish state (an ordinary
         AL on a published day), and reports the one duplicate-content-key
         refusal. isUnavail is acceptInput's own refusal, re-checked here only
         to say something useful if a future caller mis-routes; the dialog's
         ground context can only offer activity types. */
      const di = dateIx(date)
      if (di >= 0 && !isUnavail(row.type) && !acceptInput(di, row, 'g'))
        HOOKS.toast('An identical row is already on the Ground Programme, so this one was added under Personal Inputs instead', 'warn')
    }
    /* every OTHER add puts an activity input on the programme (owner, Aug 26 — the default is "on the programme") —
       worked out after this command, from the request ([DB-READINESS] phase 6 (c) — state/holderbase.ts): the filing
       writes the request and no day (D450); a request filed LIVE on a PUBLISHED day lands on the working copy as a pending
       amendment (owner 16 Sep 26), the issued face frozen, and the scheduler removes it if unwanted. The board's Ground
       "+ Inputs" above is a scheduler's own placement: its row is written inside this command, and saved with it. */
  })
  /* the funnel backstop rolled the batch back (a protected date slipped the
     preflights above) — report failure, don't log a phantom "Input added" (P2-QREV-04) */
  if (!ok) return false
  /* its history line is the change history's one writer's (state/changelines.ts — Astra DP-03, 28 Sep 26) */
  onAdded?.(row)
  return true
}

/* Commit a draft onto its row. Returns false and toasts when it will not go —
   the caller keeps its editor open on a false, so nothing typed is lost.
   Runs through writeInputsBatch like every other mutation, so an edit joins
   the undo stack as ONE step and re-validates the week. */
/* A REQUEST WHOSE ROW IS ON A WEEK NOT ON SCREEN IS EDITED AND DELETED LIKE ANY OTHER ([DB-READINESS] group A, phase 6 (c)).
   Until phase 6 an edit or a delete here was refused with "Load the week of … to edit / delete this accepted input" (13 Sep
   26, the inspect's finding 1): the row on that week could not be reached, and would have stayed with its old times or
   person. The row is worked out from the request whenever its week is read now (engine/overlay.ts viewOfWeek — the saved
   week's row re-made, taken away or landed on its new day), so the edit goes ahead and that week shows it when it is
   opened; the refusal, and its "can't tell" twin for an unreadable saved week, went with it. */

/* `opts.sched` — THE SAVE COMES FROM A ROW ON THE SCHEDULE (owner D741, D742, D739 reading 4 — 10 Oct 26; the plan
   docs/superpowers/plans/2026-10-10-group-input-one-row-plan.md §4.6, §4.7): a time or a remark typed on the input's
   row, a different man dropped on it. For someone who may edit the schedule, such a save does NOT move the late date
   (`mod` — "no change made there makes an input that was on time read LATE"), and keeps a Yes to the OIL question at
   what the new hours give instead of dropping it. Who changed it, and when, is still stamped. Asked of the ROLE here,
   not trusted from the caller: a hand-made call by anyone else is an ordinary save. The input's own window never
   passes it, wherever it was opened from (D742 reading 3). */
/* `opts.oil` — THE INPUT'S ONE OIL ANSWER, given with this save (owner D762; commitInput below): written on the record,
   for everyone in it. */
/* `opts.moved` — A DRAG OF THE WHOLE ENTRY TO OTHER DATES (ui/caldrag.ts): it says where the entry now stands, so a day it
   cannot stand on is refused as before, never cut off it (D2388 is about a run of days being picked). */
/* `opts.peopleAfter` — EVERYONE THE WHOLE SAVE LEAVES IN IT, in the record's order: commitInput changes who is in it after this
   body, and it alone hands this over (the four readers of 22 Dec 26). What the save MAKES of the input is judged for them —
   the kind and the dates, the medicals it cuts, the squadron that prices its hours (engine/oil.ts yesStale), whether ALL
   AVAIL keeps it off Unavailable, whose move is marked. WHO MAY change it, and where it stood, are asked of the record as
   it is: never widened by whom the save would leave. */
export type InputSaveOpts = { sched?: boolean; oil?: Record<string, number>; moved?: boolean; peopleAfter?: readonly string[] }
export const schedSide = (opts?: InputSaveOpts): boolean => !!(opts && opts.sched) && canEditOwn()
/* who is putting a person in, and when — the running command's own person and moment (state/inputstamp.ts) */
const stampOf = (): { by?: string; at?: number } => { const t: any = stampPlaced({}); return { by: t.by, at: t.at } }
export function commitInputEdit(r: any, draft: any, keepTail?: any, entryEnd?: any, opts?: InputSaveOpts) {
  /* (a SANS run stretched back before his date, in the input's window, saves from his date and says so — D2388; commitInput has
     cut its own already, for the man it leaves: cut here again, it went by the date of the man taken out) */
  const as = opts && (opts.moved || opts.sched || opts.peopleAfter) ? { draft, note: undefined } : draftSaved(r, draft, [draft?.person])
  const ok = saveInputEdit(r, as.draft, keepTail, entryEnd, opts)
  if (ok && as.note) sayCut(as.note)
  return ok
}
function saveInputEdit(r: any, draft: any, keepTail?: any, entryEnd?: any, opts?: InputSaveOpts) {
  if (!r || !draft) return false
  const sched = schedSide(opts)
  const after = opts?.peopleAfter, man = after ? after[0] : draft.person   // whom it leaves, and who leads them (InputSaveOpts)
  if (INPUTS.indexOf(r) < 0) {                 // deleted or undone underneath us
    HOOKS.toast('That input is no longer there — nothing was saved', 'warn')
    return false
  }
  /* the SOURCE date is checked here (r is a model row with real date/endDate);
     the normalized DESTINATION is checked after normalizeInputDraft below, so a
     move INTO a protected week is refused too (P2-REREVIEW-01/02). */
  if (protectedInput(r)) return false
  /* write-path role backstop (owner, 27 Aug 26): a LOGGED-IN MEMBER edits only
     their OWN inputs. The row's ✎ is hidden on everyone else's, so a real
     gesture cannot reach here; this refuses a hand-made call. "Member" is any
     signed-in session that cannot edit the schedule — the same predicate the
     render gate reads (InputsPage), NOT a role literal: the first cut compared
     against 'member', a string no account ever carries (the member login is
     role 'main', auth.ts), so the gate never fired in production while its
     test logged in with the fabricated shape and stayed green. The app's own
     internal edit cascades (sync retraction, medical trims, the accepted-row
     relink) stay person-scoped to the row's own person, so a member's cascade
     is their own row and still passes; a sessionless test/boot context is not
     a member and is not gated. */
  if (!mayEditInput(r)) {   // [ACCOUNTS]: the one rule, perms.ts (the man, whoever filed it, the one it was first filed for alone (D4665), an admin — no one else)
    /* an input of several, or one a scheduler has since changed, says who CAN (sharedRefusal — one body with the window) */
    HOOKS.toast(idsOf(r).length > 1 || isPlaceholderInput(r) ? sharedRefusal([r], 'change this for everyone') : oneManRefusal(r, 'change this'), 'warn')   // D2944
    return false
  }
  /* WHO IS IN AN INPUT OF SEVERAL IS NEVER CHANGED HERE (the one-rule build, step 2): this body saves what an input
     SAYS, and re-points an input of ONE person; commitInput changes the list, reassignInput one man's Unavailable row.
     A draft naming someone else for an input that holds several is refused — it used to be passed over in silence,
     saving nothing of it and moving the late date all the same. */
  if (idsOf(r).length > 1 && draft.person != null && draft.person !== '' && !holds(r, draft.person)) {
    /* (owner D837 + D839, 14 Oct 26 — N24: "is changed in its own window" was read as a report that something had just
       been changed, not as the rule; this line and reassignInput's below are a pair and are worded alike) */
    HOOKS.toast('Open this input’s own window to change who is in it', 'warn')
    return false
  }
  /* write-path role backstop (owner, 22 Aug 26): moving an input onto a
     DIFFERENT person is a scheduler's act — the same line reassignInput and
     the calendar drag (caldrag.ts) already draw. A member's editors no
     longer render a Person control at all, so a real gesture cannot trip
     this; it refuses the hand-made call. Editing their own row's times,
     type or remarks stays theirs (draftOf seeds person from the row, so an
     untouched person sails through). */
  if (!canEditOwn() && draft.person !== leadOf(r)) {
    HOOKS.toast('Only a scheduler can move an input to another person', 'warn')
    return false
  }
  /* …and what a member FILED for another man stays a kind he may file for him (the group input, plan §3.13): retyping
     his Meeting for Hex into Hex's leave is refused here with its sentence — the commit gate would roll it back with
     none. His own input retypes as freely as ever (mayFileInputFor: himself, any kind). */
  if (!canEditOwn() && !isMe(draft.person) && !mayFileInputFor(draft.person, draft.type)) {
    HOOKS.toast(fileForOtherRefusal(draft.type), 'warn')
    return false
  }
  /* WHERE A SCHEDULER PUT IT STAYS PUT (his D1388 — "the member could quietly move it back"): a member's save of one a
     scheduler moved keeps it where it stands — its Goes to is not his, and a retype is put back there in the write below.
     A kind that cannot stand there — a leave or a medical on the programme or parked, an overseas duty on the programme
     with no move of its own — is refused here, with its reason, before anything is written. */
  const held = !mayMovePlace(r)
  if (held && draft.type !== r.type && placeOf({ ...r, type: draft.type }) !== placeOf(r)) {
    HOOKS.toast(`A scheduler has moved this input, so only a scheduler can change it to ${inpType(draft.type)}`, 'warn')
    return false
  }
  const n = normalizeInputDraft(after ? { ...draft, person: man } : draft, r)
  if (!n) return false
  if (protectedInput(normDest(n, draft.yr))) return false   // refuse a move INTO a protected week (P2-REREVIEW-01/02)
  const { s, e, date, endDate, half } = n
  /* preflight the medical trim cascade this edit would trigger, BEFORE the batch
     (P2-QREV-01) — its trims/deletes and Leave War withdrawals cannot be rolled
     back. Computed with the edit's NEW values (== what the in-batch call uses once
     r is mutated); `r` is excluded as self. */
  const medPlan = isDownchit(draft.type)
    ? newMedTrimPlan(man, draft.type, dateOrd(date, baseYear()), dateOrd(endDate || date, baseYear()), r, keepTail, entryEnd)
    : isUpchit(draft.type)
      ? upchitTrimPlan(man, dateOrd(date, baseYear()), r).map((p: any) => ({ ...p, why: 'closed by the upchit' }))
      : null
  if (medPlan && medPlanProtected(medPlan)) {
    HOOKS.toast(lockedWeekNote(), 'blocked')
    return false
  }
  /* A HAND-OVER WRITES THE REQUEST ALONE ([DB-READINESS] group A, phase 6 (a)). Until phase 6 the week stash joined this
     batch when the holder moved ([OIL-XWEEK-DENY], 22 Sep 26), because the hand-over cleared the old holder's refusal out
     of weeks nobody was looking at too. That clear is gone — the refusal is ignored on read (engine/oilev.ts
     pruneHandedOverDecisions, by the request's `hand` below) — so no week is written, and one Undo still puts back the
     assignment and the refusal together: the count rides the request. */
  /* A DOCUMENT ADDED OR TAKEN OFF IS NOT A CHANGE TO WHAT WAS FILED (the M3 fresh read's 3; D1150 — "they can apply first but
     upload after"): the late mark measures the input's last change (`mod`), and a file attached after the cut-off made an
     on-time leave read LATE. Where the draft differs from the record by its documents alone, its time is left as it was. */
  /* (judged on what the save would write — ui/inputparts.ts changedParts, 23 Dec 26: a time left under "all day" beside a new
     document was a change too, and an on-time leave read LATE) */
  const docsOnly = changedParts(draft, draftOf(r)).every(k => k === 'docs')
  /* the squadron of whoever is first named after the WHOLE save prices its hours: a man taken out in the same save would still
     have priced them, read off the record */
  const priceUnit = after ? inputUnitOf({ ...draftImage(r, draft, after), date, endDate, yr: baseYear() }) : null
  const ok = writeInputsBatch(() => {
    /* A Leave-War-synced row (owner, 17 Aug 26 — full two-way): editing the
       LEAVE ITSELF — its person, type, dates or which half — changes the war
       too. The old grant is WITHDRAWN first, while the row still says what the
       war approved, and the lw tag is dropped — the edited row is an ordinary
       input from here on, which inbound lands as Raptor-owned cells exactly
       like a leave filed on this page ("Raptor owns what Raptor last wrote").
       Leaving either half out resurrects the snap-back: keep the cells and
       outbound re-mints the old row; keep the tag and inbound skips the edited
       one.
       But editing ONLY THE REMARKS leaves the leave untouched, and that is the
       common case now (owner, 18 Aug 26 — a member adding where they are going
       for an OL). The leave's sync signature is unchanged, so the row STAYS
       lw-tagged: Leave War keeps the leave (it does not show remarks anyway),
       and the next reconcile MATCHES this row rather than re-minting it, so the
       refined remark survives. rowSig folds the type vocabulary and the portion
       exactly as reconciliation does, so "did the leave change?" here cannot
       disagree with what a re-sync would decide. */
    /* [ARCH-STACK] step 4 (design §5.4, owner §13 Q1): the war READS this row, so
       nothing is retracted — the edit simply shows there. What changes is who
       may edit it on the war: a MEMBER's own date / type / person edit of a
       leave the admin approved clears `lw` (it stays green and gains the blue
       "filed on the Inputs page" edge; from then on it is changed here). A
       remarks-only edit, and an admin's edit that leaves it a leave, keep it war-approved.
       MADE SOMETHING ELSE, BY ANYONE, IT IS NO LONGER A LEAVE THE WAR APPROVED (chat 624, 28 Dec 26; D759): the mark stayed on the Meeting
       unseen, its `by` still read as an approval, so its filing passed to nobody, nobody could be added to it, and made leave again it
       came back as approved. `lwMoved`, the days a move on the war carried, goes with it: without the mark the save check refuses a member's
       next change. `lwBy`, `lwAt` and `lwU` stay, as after a member's change: Undo knows an entry by `lwAt`, the save check compares all
       three with what was kept (perms.ts warPlacerForged), and without the mark none of them approves anything. Here, above the writes, so that who files it (filerAfter, below) is asked of what it is now. */
    /* …compared in the year the save WRITES (`baseYear()` — the labels above were made against it): read in the record's
       old year, a leave moved to the same day of another year looked unchanged and kept its approval (both readers of
       the input card's check, 10 Oct 26) */
    const leaveSame = leaveKey({ ...r, person: leadOf(r) }) === leaveKey({ person: draft.person, type: draft.type, date, endDate, yr: baseYear(), allday: draft.allday, half, s, e })
    if (r.lw && (!isLeave(draft.type) || (!leaveSame && !canEditOwn()))) { delete r.lw; delete r.lwMoved }
    /* THE EDIT WRITES THE REQUEST ALONE ([DB-READINESS] group A, phase 6 (c) — D450; plan §3 (c) §6). Its row — on the
       week on screen or on any other — is worked out from the request after this command and whenever its week is read
       (engine/overlay.ts viewOfWeek): re-made in place when the request changed (its id, its place and everything the
       scheduler set on it kept; D271 said there), taken away when it no longer covers the day or is retyped to a kind that
       never goes on the programme (said there too), landed on its new start day when it moved. The un-accept / re-accept
       relink that did it here, with its extras restore and its toasts, went with it. What stays here is the request's own
       filing: a 'taken off' record retyped counts again (below), and one filed under Unavailable stays filed unless it is
       retyped to a kind never filed there. */
    /* captured for the filing rules below — the writes overwrite r.type */
    const wasType = r.type, wasPerson = leadOf(r)
    /* …and for the OIL answers (below): who it held and the hours they were given for */
    const oilWas = { people: idsOf(r).map(p => ({ p })), allday: r.allday, s: r.s, e: r.e, oil: r.oil }
    /* …and where it stood (placeAfter, below) */
    const stood = { type: r.type, acc: r.acc, odGround: r.odGround }
    /* WHO IT IS FOR — its one person, replaced (a hand-over), written in its list (engine/inputown.ts swapPerson: the entry
       replaced, the holding moved on). One in the old shape gets its list first, so the newcomer is never read as the one it
       was first filed for (his D4665). An input of SEVERAL is never re-pointed here: who is in it is changed by commitInput,
       below. */
    const handed = draft.person !== wasPerson && idsOf(r).length <= 1
    const unitWas = inputUnitOf(r)
    if (handed) { toPeople(r); if (!swapPerson(r, wasPerson, draft.person, stampOf())) putPerson(r, draft.person, stampOf()) }
    /* …and who filed it, where he did (perms.ts filerAfter). Here, so every door that hands one person's input over has it: its
       window, its Unavailable row, its row on the schedule, a medical's question */
    if (handed) { const by = filerAfter(r, [wasPerson]); if (by !== r.by) r.by = by }
    /* (handed to ALL AVAIL / ALL alone, it stays on the squadron it was — C3; handed to a man, it follows him) */
    settleStamp(r, unitWas)
    r.type = draft.type; r.allday = draft.allday
    /* THE REMARK HOLDS ONLY WHAT WAS TYPED (owner D948, 16 Oct 26): its "till <last day>" is printed from the dates on
       every screen (engine/inputs.ts remarksShown), so a moved or stretched input's date follows by itself — the one save
       every door uses writes the typed words alone, a date token typed or saved before the build taken out. */
    const rem = remarksTyped(draft.remarks, { type: draft.type, date: r.date, endDate: r.endDate, start: draft.start, end: draft.end })   // its old days and its new
    const wasDateD999 = r.date, wasEndD999 = r.endDate, wasYrD999 = r.yr
    r.s = s; r.e = e; r.date = date; r.remarks = rem
    /* the date the late mark reads — left as it is by a scheduler's change made from a row on the schedule (D741, D742) */
    if (!sched && !docsOnly) {
      r.mod = nowStamp()
      /* …and a member's own change of his input takes a scheduler's LATE drop off (owner D1620 — a new late change brings
         the mark back), the same day too: the drop was of the change before; a scheduler's own change keeps it. The save
         stamps the record's change time anew (stampChanged, below), which is what the commit gate checks. */
      if (!canEditOwn()) delete r.lateOff
    }
    /* THE TITLE FOLLOWS THE DRAFT ([INPUT-OWN-TITLE]): written where one was typed, and the key REMOVED where the box
       was put back to the kind's own name, emptied, or the kind retyped to one that takes no title — a leave never
       keeps the name of the Event it used to be. A draft that does not STATE a title (no `title` key at all — a
       hand-made call; every door of the app seeds one through draftOf, where NULL says "none") leaves the record's
       own where its kind still takes one: silence is not an instruction to wipe a name. */
    { const tt = titleOf(draft.type, draft.title === undefined ? r.title : draft.title); if (tt) r.title = tt; else delete r.title }
    /* …AND SO DOES AN ATTACH'S "TO" (his D1373), on the same terms: a draft that states it writes it; a kind that is not
       an Attach keeps none */
    { const to = isFly(draft.type) ? toOf(draft.to === undefined ? r.to : draft.to) : ''; if (to) r.to = to; else delete r.to }
    /* …AND SO DOES THE TILL-DATE TICK (owner D953), on the same terms: a draft that states one (every door of the app
       seeds `till` through draftOf, undefined meaning "as its dates say") writes it; a hand-made call with no `till` key
       leaves the record's own. A choice the new dates overtook is dropped by the write itself (runInputWrite). */
    if ('till' in draft) { if (typeof draft.till === 'boolean') r.till = draft.till; else delete r.till }
    /* …and who changed it, and when — `by` and `at` are never touched by a change (D629 — state/inputstamp.ts) */
    stampChanged(r)
    /* the edit re-derived its labels against the CURRENT loaded year (fmt),
       so the anchor moves with them — an edit is a re-statement of the date */
    r.yr = baseYear()
    /* SANS Availability used to force allday:true and carry per-event windows
       of its own in `sans` — that is what made a per-event time pair
       impossible to clear on a phone (see SansPicker above). It is a normal
       timed input now: r.allday/s/e/half just above ARE its one window,
       exactly like a leave input, and `sans` here is normalised to flags
       only — which events are offered, never a shape of its own. */
    /* …and of a SANS offer alone, as a title and a "To" are of their kinds: the window hands over what is saved for a part its
       kind has no box for */
    const flags = isSansAvail(draft.type) ? sansFlags(draft.sans) : {}
    if (Object.keys(flags).length) r.sans = flags; else delete r.sans
    /* the draft's file list REPLACES the record's reference pair — an edit
       that touched nothing else re-applies the same list (draftOf seeded it
       from the row), so paperwork is never silently dropped, while an
       explicit ✕ or an added file lands exactly as shown. The refusals
       above already stopped the list going empty on a row that had files.
       Only on a type that KEEPS documents — the family guard above stops a
       medical row leaving the group, so this bites only on stray ids a
       dialog carried while the type was flipped among non-medical picks. */
    /* …for EVERY kind since M3 7.4 (D1150): a leave's or a duty's ✕ that empties its list takes the files off the record;
       a medical's list never goes empty here (the replace-don't-strip refusal above). A draft that carries no list at all
       (a caller that never drew the Document row) leaves the record's as it is. */
    if (Array.isArray(draft.docIds) && (!needsDoc(draft.type) || rowDocIds(draft).length)) {
      delete (r as any).docId
      delete (r as any).docIds
      Object.assign(r, docFields(rowDocIds(draft)))
    }
    /* DERIVED from the times, never copied from the draft (audit, 12 Aug 26).
       The in-place cells already derived it (halfOf), but the Inputs page's own
       two time boxes did not: press AM, then type 08:00 over the start, and the
       row kept a half:'am' label describing an 08:00–12:00 window — the week
       and the palette then printed "local leave (LL) (AM)" for a window that is
       not the morning. One derivation for all three editors is the only way the
       label cannot drift from the hours it claims to describe.
       hasHalf too, not just the hours: a type that has no halves (CSE) must
       drop the label even when the times happen to land on one, or it would be
       stranded on a record with no control left to change it. `half` is derived
       once above the write (the Leave-War check needs it too). */
    if (half) r.half = half; else delete r.half
    /* D999: a downchit's dates changed BY HAND are what the man says now — the end an upchit once cut it from no longer
       bounds a give-back (the fresh read of D999, 1) */
    /* compared as DATES, not labels: the form writes a label with its year whenever the loaded week is in another year,
       so a remarks-only edit would read as a move (the fix read of D999) */
    if (r.firstEnd != null && (dateOrd(date, baseYear()) !== dateOrd(wasDateD999, wasYrD999)
      || dateOrd(endDate || date, baseYear()) !== dateOrd(wasEndD999 || wasDateD999, wasYrD999))) delete r.firstEnd
    if (endDate) r.endDate = endDate; else delete r.endDate
    /* The OIL answers (owner, 28 Aug 26) belong to the commitment as it was
       acknowledged: retyped out of the ask set, or moved to ANOTHER person,
       they are void — the new shape (or the new person) must be asked again
       (the delete half/sans precedent). Date-only moves KEEP them: an entry
       for a day the row no longer covers is inert to the credit pass, which
       re-checks coverage live. reassignInput and the calendar drag both land
       here, so they inherit the person rule. */
    /* …and the per-day rule further down (a positive answer the new hours no longer price). ONE function says all of
       it — engine/oil.ts voidedOil — shared with the check on what a member's command really changed (state/perms.ts,
       the plan §3.13): what a save did not answer afresh must be exactly what this leaves. */
    /* …from a row on the schedule a Yes is KEPT, at what the new hours give — engine/oil.ts repricedOil (D739 reading 4) */
    const keptOil = sched ? repricedOil(oilWas, r) : voidedOil(oilWas, r, priceUnit ?? inputUnitOf(r))
    if (keptOil) r.oil = keptOil; else delete r.oil
    /* …AND THE ANSWER GIVEN WITH THIS VERY SAVE ([OIL-ASK-NOTIFY] — owner D783: a swap "is not made until the question
       is answered", so the new holder's answer arrives WITH the swap, in its one command). Written HERE, after the
       hand-over above voided the old holder's — a line earlier and the same save would void it too (Fable's read of
       the plan, A8). */
    if (opts && opts.oil) r.oil = mergeOil(r, opts.oil)
    /* ...and the SCHEDULER's own override on this request dies with the
       assignment too (Codex scenario 7, 22 Sep 26). Voiding the member's
       answers above was only half of it: a refusal the scheduler made about the
       old holder stayed on the day, dormant while someone else held the
       request, and live again the moment it was handed back. Since [DB-READINESS]
       group A phase 6 (a) it is not cleared off the days — a hand-over writes no
       day (D450) — but counted: the request's holding moves on, and every
       decision made under an earlier one reads as nothing (engine/oilev.ts
       pruneHandedOverDecisions). The same record, so one undo puts it back.
       Written with the hand-over above (engine/inputown.ts swapPerson: `hand`, and `leftAt` for the man it left). */
    /* AND a positive answer whose HOURS no longer price what was approved is
       void per day (bug pass, 28 Aug 26): the three gated editors re-ask via
       oilGate, but the board's and week's IN-PLACE cells commit straight
       through here — a scheduler stretching a confirmed 2h Saturday
       appointment to all-day would otherwise silently reprice an
       acknowledged HO into an FO cell, the exact silence the feature exists
       to prevent. Dropping the entry makes the day read UNANSWERED again, so
       the bell lights and the owner re-confirms; an explicit 0 (a decline)
       stays — hours cannot change a No. Gate saves are unaffected: they
       write their fresh decisions after this commit, in the same batch. */
    /* (applied above, with the retype / hand-over rule: voidedOil) */
    /* an EDIT restates the span, so the same medical rules run against the
       person's other rows — the row itself is excluded (except-style). The plan
       was computed + preflighted above, before the batch (P2-QREV-01). */
    if (medPlan) applyMedPlan(medPlan)
    /* WHERE IT STANDS AFTER THIS SAVE — ONE BODY, placeAfter (above; 23 Dec 26): the rules that stood here moved there whole (a
       rejected one retyped counts again; 'u' outlives an edit; an overseas duty's own way out; its kind and its "Goes to";
       never a placeholder's under Unavailable; where a scheduler put it a member's save leaves it), so the window says where
       Save will put it by the very rules that put it there. Written only where it differs, so a record nothing moved keeps its
       very shape. */
    const pl = placeAfter(stood, held, r.type, draft.goes, after ? after.map(String) : idsOf(r).map(String))
    if ((pl.acc ?? null) !== (r.acc ?? null)) { if (pl.acc != null) r.acc = pl.acc; else delete r.acc }
    if ((pl.odGround || null) !== (r.odGround || null)) { if (pl.odGround) r.odGround = pl.odGround; else delete r.odGround }
    if (pl.moved) markMoved(r, after)
  })
  /* the funnel backstop rolled the batch back — report failure so the editor
     stays open and nothing typed is lost (P2-QREV-04) */
  return ok
}

/* ---- THE MEDICAL QUESTIONS FOLLOW A DRAG AND A REASSIGN (the absence-record re-test, AB4, 26 Sep 26 — Fable F4 and
   Astra A, found independently) ------------------------------------------------------------------------------------
   The edit window and the Inputs table put a different-type medical overlap to the filer (the clash sheet — "choose who
   holds the shared days", NO default) and an upchit's effects to him (the summary sheet) BEFORE anything is written
   (owner, 27 Aug 26). The calendar's chip drag and the schedule's reassign went straight to commitInputEdit, whose trim
   plan then resolved the clash with the safety default (every tail kept) — silently. These three are the one body the
   sheets' callers share: what to ask, and what each sheet's Save writes for an EDIT of an existing row. The Inputs
   table's edit runs through them, and so does the move hand-off (ui/MedMoveConfirm.tsx), so a drag, a reassign and
   an edit answer the same question the same way. */
export type MedAsk =
  | { kind: 'clash'; who: string; newType: string; span: string; clashes: any[]; a: number; b: number }
  | { kind: 'up'; who: string; dateLabel: string; effects: { plan: any[]; leftovers: any[] }; cuts: string[] }

/** What saving `draft` over the existing row `r` must put to the filer first: null when nothing (not a medical, or a
 *  downchit that meets no different-type medical), 'refused' when the shared refusals toasted. */
export function medAskFor(r: any, draft: any): MedAsk | null | 'refused' {
  if (!draft || !draft.start || !(isUpchit(draft.type) || isDownchit(draft.type))) return null
  /* the shared refusals FIRST — a bad draft toasts at once, never after a sheet was shown */
  if (!normalizeInputDraft(draft, r)) return 'refused'
  const who = PEOPLE[draft.person] ? PEOPLE[draft.person].cs : String(draft.person || '')
  if (isUpchit(draft.type)) {
    /* an upchit is NEVER saved silently: the summary runs whatever it finds */
    const dateLabel = fmt(draft.start)
    const effects = upchitEffects(draft.person, isoOrd(draft.start), r)
    if (!growsBack(effects.plan)) return { kind: 'up', who, dateLabel, effects, cuts: [] }
    /* days given back (D999): what the Leave War's rules will cut there, said first (D1023) — the save the sheet's Save
       runs (commitEditUpchit), tried; then the sheet's rows read again off the lists as they now stand */
    const iid = String(r.iid)
    const find = () => INPUTS.find((x: any) => String(x.iid) === iid)
    const cuts = giveBackCuts(() => { const x = find(); return !!x && commitEditUpchit(x, { ...draft }, []) })
    const again = find()
    return { kind: 'up', who, dateLabel, effects: upchitEffects(draft.person, isoOrd(draft.start), again ?? r), cuts }
  }
  /* the days the SAVE will take — the draft's own whole dates (`isoOrd`), never its labels read in the record's old year */
  const a = isoOrd(draft.start)
  const b = isoOrd(draft.end || draft.start)
  const clashes = medClashes(draft.person, draft.type, a, b, r)
  if (!clashes.length) return null
  return { kind: 'clash', who, newType: draft.type,
    span: fmtDay(draft.start) + (draft.end && draft.end !== draft.start ? ' – ' + fmtDay(draft.end) : ''), clashes, a, b }
}

/** The clash sheet's Save for an EDIT: the edited row becomes the first kept segment, the rest are minted as
 *  siblings — all one undo step. */
export function commitEditMedChoices(r: any, draft: any, ask: { clashes: any[]; a: number; b: number }, choices: string[], keepTail: any[]): boolean {
  const segs = medKeptSegments(ask.a, ask.b, ask.clashes, choices)
  if (!segs.length) return false
  if (medSegmentsProtected({ ...draft, yr: r.yr }, segs, keepTail, ask.b, r)) { medicalLocked(); return false }
  const g0 = segs[0]
  const d2 = {
    ...draft,
    start: ordISO(g0.startOrd),
    end: g0.endOrd > g0.startOrd ? ordISO(g0.endOrd) : '',
    remarks: remarksTyped(draft.remarks, draft),     // the date is printed from the dates (D948)
  }
  return saveBatch(() => {
    const ok = commitInputEdit(r, d2, keepTail, ask.b)
    if (ok) mintMedSegments(r, segs.slice(1), keepTail, ask.b)
    return ok
  })
}

/* ---- THE OUTER SAVE'S ANSWER IS THE ANSWER ([INPUT-SAVE-SAYS-OK-WHEN-REFUSED], found 7 Oct 26, fixed 8 Oct 26 with the
   group input — the build plan §3.13) --------------------------------------------------------------------------------
   Several doors wrap one or more per-record saves in ONE outer save, so the whole is one Undo step. A save raised
   inside a running save JOINS it and answers "yes" at once — before the outer command has been checked (the check on
   what a member's command really changed, the locked-week backstop, one man once an entry). Each door then reported
   the INNER answer: an outer command that was refused, and rolled back whole, still said "Input added" and closed its
   window. So every such door saves through here.

   `fn` is the door's own body; returning false means an inner save already refused and said why. The answer is
   `ok` — saved — and `refused`: the inner saves were content and the OUTER command said no. A refusal that said
   nothing of its own (the commit gate has no voice) is said here, so no Save is ever silent. A refused command puts
   the list back as NEW objects: a door that holds a record across the save finds it again by its id. */
/* a refusal of one change opens with "Blocked:" and wears the grey note (owner D1667, D1668 — its words as drawn:
   docs/mock/2026-11-05-notsaved-refusal/img/R5c-schedule-r2grey-*.png); "Not saved" is the failed-save band's alone */
export const NOT_SAVED = 'Blocked: nothing was kept'
export const NOT_YOURS = 'Blocked: that change is not yours to make'
/** a refusal with its own reason (D1669): "Blocked: <reason>. Nothing was saved[ for anyone: take that person off the list, or change it]." */
export const reasonRefusal = (why: string, several: boolean): string =>
  `Blocked: ${why.replace(/[.\s]+$/, '')}. Nothing was saved${several ? ' for anyone: take that person off the list, or change it' : ''}.`
export function saveBatchX(fn: () => boolean | void): { ok: boolean; refused: boolean } {
  const say = HOOKS.toast
  /* held in an object: the door's answer is set inside the save's own callback */
  const got: { inner: boolean | void; spoke: boolean } = { inner: undefined, spoke: false }
  let done = false
  HOOKS.toast = (...a: any[]) => { got.spoke = true; return (say as any)(...a) }
  SAVE_DEPTH++
  /* (what a SANS save left out is taken up here whatever the save did, so a save that threw leaves no note for the next
     one to say — Fable's Q-c) */
  let note: string | null = null
  try { done = writeInputsBatch(() => { got.inner = fn() }) } finally { HOOKS.toast = say; SAVE_DEPTH--; if (!SAVE_DEPTH) { note = CUT_NOTE; CUT_NOTE = null } }
  const content = got.inner !== false
  const refused = content && !done
  if (refused && !got.spoke) say(NOT_SAVED, 'blocked')
  /* (what a SANS save left out, said now it has landed — D2388, sayCut) */
  if (note && content && done) sayCut(note)
  return { ok: content && done, refused }
}
export const saveBatch = (fn: () => boolean | void): boolean => saveBatchX(fn).ok

/** WOULD THIS SAVE GO THROUGH? — the door's own body, run for real and thrown away (state/store.ts tryInputsBatch;
 *  [OIL-ASK-NOTIFY], owner D783 — the OIL question is put BEFORE the change, so the change must be known good before
 *  anyone is asked). Silent: whatever the save says is said when it is run for real — a refusal by the real run, in
 *  its own words. A refused try puts the lists back as NEW objects: find a record again by its id afterwards. */
export function dryRun(fn: () => boolean | void): boolean {
  const say = HOOKS.toast
  HOOKS.toast = () => {}
  try { return tryInputsBatch(fn) } finally { HOOKS.toast = say }
}
/** WHAT A GIVE-BACK WILL CUT, SAID ON THE UPCHIT SHEET BEFORE ANYTHING CHANGES (owner D1023, 18 Oct 26 — "Ok as
 *  recommended"). Days an upchit moved later or deleted gives back to a downchit can hold leave filed since, and a bid —
 *  and the Leave War's rules cut them inside the same command ("sick cuts leave"; a clashing input replaces an undecided
 *  bid). Rather than work the cut out a second way, the door's own write is TRIED AND THROWN AWAY (dryRun) with those
 *  rules heard as they cut (state/inputgate-hook.ts hearGateCuts): one line each, in their warning's own words — so the
 *  sheet and the save cannot disagree. A write that would be refused cuts nothing. The tried save puts the lists back
 *  as NEW objects: an open window's record is found again by its id here — marked as the same record, so the window
 *  keeps what was typed (InputEditor) — and every caller finds its own again. */
export function giveBackCuts(write: () => boolean | void): string[] {
  const held = INPEDIT && !INPEDIT._new && INPEDIT.iid != null ? String(INPEDIT.iid) : null
  let ok = false
  const lines = hearGateCuts(() => { ok = dryRun(write) })
  if (held != null) {
    const again = INPUTS.find((x: any) => String(x.iid) === held)
    if (again && again !== INPEDIT) setInpEdit(again, true)
  }
  notify()                                           // every screen reads its records again after the thrown-away save
  return ok ? lines : []
}
const growsBack = (plan: any[]) => plan.some((p: any) => p.action === 'grow')
/** THE OIL QUESTION FIRST, FOR A DOOR OF THIS FILE THAT IS NOT AN INPUT'S ROW ([OIL-ASK-NOTIFY] — owner D780: "…holds at
 *  every door"; D783: a change that raises the OIL question "is NOT MADE until the question is answered"; the plan
 *  §3.1, readings R1). The Unavailable row's person (reassignInput, below) and the Inputs calendar's date drag
 *  (ui/caldrag.ts) each made their change and THEN put the question, and a Cancel left it made with nobody having
 *  answered. They now go the way the row's door goes (ui/reqdoor.ts `gated`): the door's own save is tried and thrown
 *  away; a change that would be refused is refused, in its own words; one that raises the question writes NOTHING and
 *  waits (ui/oilwait.ts); the answer runs `make` again WITH it — the change and the answer one command, one Undo.
 *  The record is found again by its id each time (a tried save puts the list back as new objects), and `same` says
 *  whether it is still what the question was asked about. True: the change was made now. */
export function oilFirst(o: {
  kind: OilWaitKind
  lead: string
  iid: string
  /** the change, on the record as it stands; false — refused, and it said why */
  make: (r: any, oil?: Record<string, number>) => boolean
  same: (r: any) => boolean
  gate: (r: any) => ReturnType<typeof oilGate>
  /** what flashes when it is not answered (ui/oilwait.ts — `sel:` + a selector) */
  places: string[]
  /** this door asked afresh — the bar's "Answer OIL"; true: made */
  again: () => boolean
  /** who the waiting question is HEADED for, on the record as it stands — everyone the one answer is written for (owner
   *  D762), as the row's door heads it (ui/reqdoor.ts `gated`). The gate's own heading names the draft's one person, so a
   *  door that changes an input of several says who it will hold ([OIL-ASK-HEAD-SEVERAL] — the narrow read's FX-1,
   *  13 Oct 26: a drag on the Inputs calendar and a hand-over on the Unavailable row headed it with one man). '' or
   *  absent: the gate's. */
  who?: (r: any) => string
}): boolean {
  const find = () => INPUTS.find((x: any) => String(x.iid) === String(o.iid))
  const run = (oil?: Record<string, number>): string => { const r = find(); return !r || !o.same(r) ? 'none' : o.make(r, oil) ? 'done' : 'refused' }
  /* THE GATE FIRST, THE TRY ONLY WHERE THERE IS A QUESTION: nothing to ask (a working day, a kind that never earns) →
     the change is made exactly as it always was, on the very record — a thrown-away save puts every record back as a
     NEW object, and that is paid only where a question is about to be put. The gate is asked without a word: a draft
     it would refuse is the save's to refuse, in the save's own words. */
  const say = HOOKS.toast
  let g: ReturnType<typeof oilGate> | null = null
  HOOKS.toast = () => {}
  try { const r = find(); g = r ? o.gate(r) : null } finally { HOOKS.toast = say }
  if (!g || g.kind !== 'ask') return run() === 'done'
  if (!dryRun(() => run() === 'done')) {
    /* it would be refused: the real run says why and writes nothing. (Should the two ever disagree, the change is made
       as it always was and the question follows it — never silent.) */
    const a = run()
    if (a === 'done') askOilIfPending(find())
    else notify()                                    // every screen reads its records again after the thrown-away save
    return a === 'done'
  }
  const now = find()                                   // a tried save puts every record back as a new object
  holdForOil({
    kind: o.kind, lead: o.lead, places: o.places,
    gate: { who: (o.who && now ? o.who(now) : '') || g.who, typeLabel: g.typeLabel, plan: g.plan, prev: g.prev },
    asked: g, gateNow: () => { const r = find(); return r && o.same(r) ? o.gate(r) : null },
    redo: oil => run(oil),
    ask: () => { const x = find(); if (!x || !o.same(x)) return 'none'; return o.again() ? 'done' : OILWAIT ? 'asked' : 'refused' },
  })
  return false
}

/** The upchit sheet's Save for an EDIT: the edit and the ticked leftover removals as ONE undo step (the nested batch
 *  is safe — the inner writeInputsBatch's push is a no-op under the outer). */
export function commitEditUpchit(r: any, draft: any, removals: any[]): boolean {
  if (medPlanProtected(removals.map((row: any) => ({ row })))) { medicalLocked(); return false }
  return saveBatch(() => {
    const ok = commitInputEdit(r, draft)
    if (ok && removals.length)
      applyMedPlan(removals.map((lr: any) => ({ row: lr, action: 'delete', why: 'removed with the upchit' })))
    return ok
  })
}

/* ---- CHANGING THE PUCK (owner, 14 Aug 26 — "allow Unavailable to be
   editable too... even down to changing the puck") ---------------------
   The Unavailable row's person cell plants and drops like any other seat
   (interactions.ts's tap-arm-then-plant, drag.ts's applyDrop) — both call
   this ONE function rather than poking `r.person` themselves, so the
   accepted-row relink above runs exactly once, the same way for a tap, a
   drag or the dialog's own Person field below. No eligibility bar: this is
   a data edit to who is unavailable, not a seat assignment, so any roster
   member (including one already filed unavailable elsewhere, or flying) is
   a legal target. */
export function reassignInput(iid: any, personId: any): boolean {
  /* write-path role backstop (CLAUDE.md: role checks at the write path, not
     only the render). Reassigning WHOSE day an Unavailable row is, is a
     scheduler action — the dialog's Person field and the iu: arm/drop targets
     are already canEditOwn()-gated, but this is the one write path and must
     not depend on every future caller remembering to gate first. Distinct from
     commitInputEdit, which a member may legitimately reach to edit their OWN
     input's times/remarks. */
  if (!canEditOwn()) return false
  /* `iid` is the row's address after its `iu:` — the input's id, or `<iid>~<person>` for one man's row of an input
     that holds several (engine/keys.ts iuParts — the one parser) */
  const at = iuParts('iu:' + String(iid)) || { iid: String(iid), person: null }
  /* one man's row stands for HIS input once a change on it cut one out for him — the row may still carry the shared
     input's id (rowInputOf; the fresh Opus scenario designer's M5: the drop fell back to the shared input's lead man and
     swapped HEX out for a gesture on Ranger's row) — and for nothing once he is out of it by another door */
  const r0 = INPUTS.find((i: any) => i.iid === at.iid)
  const r = at.person != null ? rowInputOf(r0, at.person) : r0
  if (!r) { HOOKS.toast('That input is no longer there — nothing was changed', 'warn'); return false }
  /* whose row it is: the man it names, else the input's one person */
  const from = at.person != null && holds(r, at.person) ? at.person : leadOf(r)
  if (protectedInput(r)) return false          // read-only quarantine (P2-IMPL-03)
  /* the roster PALETTE (unlike rosterOptions() above) still carries the
     SPECIALS — sentinel placeholders like ALL AVAIL, never real aircrew — so
     a drag or an armed tap can reach here with one even though the dialog's
     own Person field can never offer it. "Unavailable" describes a real
     person's day; a placeholder has no day to describe. */
  if (!PEOPLE[personId]) return false
  /* …and it SAYS so (walker B of the ALL AVAIL check, 9 Oct 26: the drop was refused with no words at all — a gesture
     the palette invites, declined in silence) */
  if (isSpecial(personId)) { HOOKS.toast(`Unavailable is a real person’s day — ${PEOPLE[personId].cs} cannot take it`, 'warn'); return false }
  /* …AND A PLACEHOLDER IS NEVER THE SOURCE EITHER ([INPUT-ALL-AVAIL]; both first-round plan readers, 9 Oct 26). An input
     filed for ALL AVAIL / ALL carries the filer's one OIL answer for everyone behind it (D711 (1)); dragging a man onto
     it would turn it into that man's own input by a gesture that asks nothing. Its own window is the one door. */
  if (isSpecial(from)) { HOOKS.toast(`An ${PEOPLE[from].cs} input can only be changed in its own window. Open it to change who it is for.`, 'warn'); return false }
  if (from === personId) return false           // dropped back on themselves — nothing to say
  const was = PEOPLE[from] ? PEOPLE[from].cs : String(from || '')
  /* ONE MAN OF SEVERAL REPLACED IN THE LIST (the one-rule build, step 2 (g); the plan §4.6 — "he is REPLACED in the list
     by the person dropped — the swap, as built for one record"): the input, its time and its filing are everyone's and
     stay; only who stands in his place changes. Every refusal a save can meet is asked for the newcomer alone. */
  if (idsOf(r).length > 1) {
    if (holds(r, personId)) { HOOKS.toast(`${PEOPLE[personId].cs} is already on this input`, 'warn'); return false }
    if (!normalizeInputDraft({ ...draftOf(r), person: personId }, r)) return false
    /* (THE OIL QUESTION FIRST — oilFirst, above: the input keeps its ONE answer through this swap, D762, so there is a
       question only where it has none yet; then the swap waits on it and is made with the answer) */
    return oilFirst({
      kind: 'swap', lead: `Putting ${PEOPLE[personId].cs} in place of ${was}`, iid: String(r.iid),
      same: x => holds(x, from) && !holds(x, personId),
      make: (x, oil) => {
        if (!saveBatch(() => {
          { const by = filerAfter(x, [from]); if (by !== x.by) { toPeople(x); x.by = by } }
          swapPerson(x, from, personId, stampOf())
          if (oil) x.oil = mergeOil(x, oil)
          stampChanged(x)
        })) return false
        HOOKS.toast(isPersonal(x.type) && x.acc !== 'u' ? `${PEOPLE[personId].cs} is on ${inpLabel(x)} instead of ${was}` : `${PEOPLE[personId].cs} is now unavailable instead of ${was}`, 'ok')
        return true
      },
      gate: x => oilGate(draftOf(x), x, idsOf(x).map(String).map(p => p === String(from) ? personId : p), { swap: true }),
      /* headed for everyone the one answer is written for — the people it will hold, the newcomer in his place (D762,
         [OIL-ASK-HEAD-SEVERAL]; the same list the row's door builds, ui/reqdoor.ts) */
      who: x => inputWho({ people: idsOf(x).map(String).map(p => p === String(from) ? personId : p).map(p => ({ p })) }),
      places: [`sel:[data-inpseat="${String(iid)}"]`],
      again: () => !!reassignInput(iid, personId),
    })
  }
  const draft = draftOf(r)
  draft.person = personId
  /* a MEDICAL handed to a man who already carries a different medical there (or an upchit) is asked about first,
     exactly as the edit window asks (AB4, 26 Sep 26 — the second door both plan reviews named): the move waits on
     ui/MedMoveConfirm.tsx and nothing is written until it is answered */
  const ask = medAskFor(r, draft)
  if (ask === 'refused') return false
  if (ask) {
    setMedMove({ iid: r.iid, draft, ask, via: 'reassign', said: `${PEOPLE[personId].cs} is now unavailable instead of ${was}` })
    notify()
    return false
  }
  /* from a row on the schedule: the late date is not moved (D742 reading 3). The new holder's OIL answer is void all
     the same — he has not answered — so THE QUESTION IS PUT FIRST and the hand-over is made with its answer (oilFirst,
     above — [OIL-ASK-NOTIFY], owner D783; until then the hand-over was made and the question followed it, and a Cancel
     left the new holder unanswered). A medical never asks the OIL question, so its own wait, just above, and this
     one never meet on one gesture (Fable's read of the plan, A10). */
  return oilFirst({
    kind: 'swap', lead: `Putting ${PEOPLE[personId].cs} in place of ${was}`, iid: String(r.iid),
    same: x => idsOf(x).length === 1 && holds(x, from),
    make: (x, oil) => {
      if (!commitInputEdit(x, { ...draftOf(x), person: personId }, undefined, undefined, oil ? { sched: true, oil } : { sched: true })) return false
      HOOKS.toast(`${PEOPLE[personId].cs} is now unavailable instead of ${was}`, 'ok')
      return true
    },
    gate: x => oilGate({ ...draftOf(x), person: personId }, x, [personId]),
    places: [`sel:[data-inpseat="${String(iid)}"]`],
    again: () => !!reassignInput(iid, personId),
  })
}
/* (what stood here until [OIL-ASK-NOTIFY]: the hand-over made, then the question — kept for its reasoning)
  if (!commitInputEdit(r, draft, undefined, undefined, { sched: true })) return false
  HOOKS.toast(`${PEOPLE[personId].cs} is now unavailable instead of ${was}`, 'ok')
  /* THE SECOND DOOR ONTO THE SAME BUG (Fable M2, 22 Sep 26). This helper goes
     straight to commitInputEdit, so the gate's own person-change rule never
     runs and the new holder arrives unanswered — which the mode then draws with
     the wording of a refusal. Refusing the drag was the cheaper repair and is
     the wrong one: the app DRAWS this gesture as available, and inviting a
     gesture then declining it is the defect G5 is about. So the reassign stands
     and the question follows.
  askOilIfPending(r)
  return true
} */

/** THE QUESTION FOLLOWS A SAVE THAT LEFT A DAY UNANSWERED — the one body, so
 *  every door that writes an input straight through `commitInputEdit` raises it
 *  the same way and none of them can drift (Codex ranks 5 and 6, 22 Sep 26).
 *
 *  Three doors reach it: the drag-reassign above, the calendar's date drag, and
 *  the two in-place time cells (both of which go through `setInpField`, so
 *  neither the board's handler nor the week's contenteditable can bypass this).
 *  *(11 Oct 26 — owner D739 reading 4, D740 reading 4: the in-place cells no longer reach it for a scheduler. Hours
 *  typed on a row of the schedule keep a Yes at the new amount and open nothing — engine/oil.ts repricedOil; the
 *  drag-reassign and the calendar's drag still do.)*
 *  Each of them correctly voids an answer their edit made stale — a new holder
 *  has not answered, a moved date was never answered for, hours that no longer
 *  price an answer kill it — and each of them then relied on the member's
 *  notification bell being noticed later. The bell is per-member, so the
 *  SCHEDULER who made the change sees nothing at all, and the day pays nothing
 *  until somebody happens to look.
 *
 *  THE SPLIT THIS SETTLES: Fable reads the bell as the 28 Aug design for these
 *  two doors and Codex reads them as missing asks. The evidence that decides it
 *  is the app's own behaviour on the door that WAS closed — the drag-reassign
 *  asks immediately, on the same surface, with no navigation. Two gestures of
 *  the same kind, on the same record, answered two different ways is the drift
 *  the one-body rule exists to stop. The bell remains, for the member and for
 *  everything nobody was standing in front of.
 *
 *  It asks only where there is something to ask: an ask-set type, and a gate
 *  that reports a covered day with no answer that prices it. A remarks-only
 *  edit, a weekday move and a type that never earns all pass through silently.
 *  The editor is mounted at App level, so the sheet opens over whatever surface
 *  the gesture happened on — no navigation, unlike the bell, which is taking a
 *  member somewhere. */
export function askOilIfPending(r: any, shut = false): boolean {
  if (!r || !oilAsks(r.type)) return false
  /* `shut` — the question was raised from the input's ROW on the schedule (ui/reqdoor.ts): the dialog it opens in closes
     with the sheet, answered or not — whoever put the person on the row was on the schedule, not in the input's window
     (found re-expressing the editor's tests, 12 Oct 26: the mark went unset when the question became the input's one
     answer, and an unanswered question left a dialog standing on the schedule that nobody had opened). */
  /* OF EVERY MAN OF A SHARED ENTRY, NOT OF THE ONE RECORD THE GESTURE HELD (Sol's read of the calendar job's bug check,
     8 Oct 26 — seen failing in `groupeditor.test.tsx` before this): the first man's standing No said nothing about a
     man beside him with no answer, who was then left to his own bell — what D660 rules out. The sheet opens on the
     first record that needs an answer. */
  /* (since the one-rule build the question is the INPUT's — one answer for everyone in it, D762 — so there is one record
     to ask of) */
  const live = INPUTS.find((x: any) => x.iid === r.iid) || r
  if (oilGate(draftOf(live), live, idsOf(live).map(String)).kind !== 'ask') return false
  setOilAsk(live.iid, shut); setInpEdit(live); notify()
  return true
}

/* ---- ONE FIELD, TYPED IN PLACE (owner, 10 Aug 26) ------------------------
   "Instead of pressing a type to edit... edit the input directly like changing
   the start and end time... The remarks can be edited as well... in the same
   modality as ground programme." So the times and the remarks are ordinary
   cells on both surfaces now, and each commits one field through the SAME
   commitInputEdit the dialog and the Inputs page use — the accepted-row
   relink is exactly as easy to forget here as anywhere else.

   HOW ALL-DAY IS SAID, now that the two cells are times: CLEAR ONE. That is
   what the engine already believes (`awayAllDay` reads a record with no usable
   window as off for the whole day, and fails closed), so the cell and the rule
   agree without a third control to keep in step.
   It is deliberately ASYMMETRIC with filling one in, and the first cut of this
   was symmetric and WRONG: "blank both cells" could not actually be done. The
   moment the first cell was cleared the other end defaulted to the edge of the
   day and the row stayed timed, so the second cell was never blank at the same
   moment as the first, and an all-day row was a one-way trip. TYPING a time
   still defaults the other end — "from 09:00" is how a scheduler reads a
   half-filled row, and an all-day row has nothing in either cell, so without
   that default typing a start into one would do nothing at all.
   And the AM/PM label is DERIVED here rather than set: times that land exactly
   on a half get it, anything else clears it, so the printed "(AM)" can never
   describe a window that is no longer a half. */
const halfOf = (s:number, e:number) => (s === 0 && e === 720) ? 'am' : (s === 721 && e === 1439) ? 'pm' : ''
export function setInpField(inp: any, field: 'str' | 'end' | 'rmks', text: any, who?: any) {
  /* one man's row: the input it stands for NOW — his own, once the first change cut it out (rowInputOf) */
  inp = rowInputOf(inp, who)
  if (!inp) return false
  const d: any = draftOf(inp)
  /* the typed words only: a remark box on the schedule's Ground Programme row shows its "till <date>" (the row prints
     it), and a Tab through it hands that back — taken out here, so nothing changed reads as nothing changed (D948) */
  if (field === 'rmks') { d.remarks = remarksTyped(text, inp) }
  else {
    const cur: any = { str: d.allday ? '' : d.sTime, end: d.allday ? '' : d.eTime }
    cur[field] = String(text == null ? '' : text).trim()
    /* an unreadable time is a typo, not a clear — refuse it and let the cell
       heal back, the same way txtSet does for a schedule field */
    for (const k of ['str', 'end']) {
      /* hmOK, not parseHM: the format test alone let an OUT-OF-RANGE clock
         through (audit, 12 Aug 26). `2570` parsed to 26:10 and the absence
         then overlapped nothing on its own day — a man on leave lost every
         warning he had and was offered for the very seat he was off for,
         while the leave reappeared on the NEXT day through the midnight
         tail. Same test the schedule cells use (engine/time.ts). */
      if (cur[k] && !hmOK(cur[k])) { HOOKS.toast(`${cur[k]} is not a time. Try 0900 or 09:00.`, 'warn'); return false }   /* (his D2521 Q4a) */
    }
    if (!cur[field]) { d.allday = true; d.half = '' }      // the cell just cleared
    else {
      const s = cur.str ? parseHM(cur.str) as number : 0
      const e = cur.end ? parseHM(cur.end) as number : 1439
      d.allday = false; d.sTime = hhmm(s); d.eTime = hhmm(e); d.half = halfOf(s, e)
    }
  }
  /* THIS DOOR IS REACHED ONLY FROM A ROW ON THE SCHEDULE (the week's `data-inp`, the board's `data-ifld`), so its save
     is a schedule-side one (D741, D742): the late date stays, and a Yes to the OIL question stays at what the new hours
     give — NO question opens (D739 reading 4, D740 reading 4; the plan §4.7). That replaces the fourth door's "the
     question follows the save" (Codex rank 6, 22 Sep 26), which stands only where the save was an ordinary one: a
     hand-made call by someone who may not edit the schedule, whose stale Yes was dropped as the window drops it. */
  const ok = saveFromRow(inp, d, who)
  if (ok && !schedSide({ sched: true })) askOilIfPending(inp)
  return ok
}
/* ONE ROW, ONE TIME — FOR EVERYONE ON IT (owner D735; D739 — "a time or a remark the scheduler types on a shared input's
   row … changes the input itself, for everyone in it"; the plan §4.4, the shared half). The schedule draws a shared
   input as ONE row and under Personal Inputs as ONE line, so a box typed there is the ENTRY's: every record of it is
   saved alike, in the entry's one command (commitGroup — one Undo step, one line of history), and the rows stay one
   row. Asked of the same thing the drawing asks: an activity kind, not filed under Unavailable, whose entry holds more
   than one record. ON THE UNAVAILABLE LIST A TYPED BOX CHANGES THAT MAN'S RECORD ALONE, as built — that list stays a
   row a man (D737; reading R7), and he then reads as his own input. A one-man input is saved as it always was. */
/* …SINCE THE ONE-RULE BUILD (step 2 (g); the plan 2026-10-11-one-rule-plan.md §4.6): the input is ONE record, so a box
   typed on its row or its Personal Inputs line saves that record — for everyone in it. ON THE UNAVAILABLE LIST one
   man's row of an input that holds SEVERAL is his part alone (`who` — the row names him: engine/keys.ts iuParts): he is
   first given an input of his own, in the same command (engine/inputown.ts ownInputOf), and the box changes that —
   what "a record changed alone leaves the entry" did by itself before, said in the data (D737, D759 reading 4; told
   to him as R5). */
function saveFromRow(inp: any, d: any, who?: any): boolean {
  /* ONE MAN'S PART ONLY WHERE THE ROW IS ONE MAN'S: LISTED UNDER UNAVAILABLE, by the drawing's own test (engine/inputs.ts
     listedUnavail — ui/html.ts, ui/board-html.ts). It asked "not an activity kind left out of Unavailable", which an
     overseas duty a scheduler sent back to Personal Inputs (D1393) also passed: its ONE line there, for everyone in it
     (D661, D737, D739), cut the first man drawn out alone — found by chat 178 reading this save, 25 Nov 26; pinned
     through the real doors in ui/sharedrow-buttons.test.tsx */
  const mine = who != null && who !== '' && idsOf(inp).length > 1 && holds(inp, who) && listedUnavail(inp)
  if (!mine) return commitInputEdit(inp, d, undefined, undefined, { sched: true })
  /* WHAT HIS ROW ALREADY SAYS, TYPED AGAIN, CUTS NOTHING (the fresh, blind Fable scenario designer's S5, 25 Nov 26 —
     chat 178): "0800" typed over his row's 08:00 is a change to the box and none to the input, but he was first given an
     input of his own and the unchanged time saved onto it — two leaves with the same hours, a history line, an Undo
     step and, on a published day, a waiting change nobody made. Compared on the fields this door can change (the two
     times, all day, the half, the remark); the caller then shows the time as saved, as after any save. */
  const was: any = draftOf(inp)
  if (['allday', 'sTime', 'eTime', 'half', 'remarks'].every(k => (d.allday && was.allday && (k === 'sTime' || k === 'eTime')) || String(d[k] ?? '') === String(was[k] ?? ''))) return true
  return ownPartSave(inp, who, own => commitInputEdit(own, { ...d, person: who }, undefined, undefined, { sched: true }))
}
/* THE NAME TYPED ON A REQUEST'S ROW IS THE INPUT'S OWN TITLE (owner D739, D740; reading R1, told to him — the plan
   2026-10-10-group-input-one-row-plan.md §4.4): the row's name box on the Ground Programme is reached through
   ui/reqrow.ts, and what is typed there becomes the title, in the letters typed — through the one normaliser inside
   the save (engine/inputs.ts titleOf: 40 characters; the kind's own name, in any case, is no title and takes one
   away). Like setInpField it is reached only from a row on the schedule, so its save is a schedule-side one: the late
   date stays (D741). A name does not price OIL, so nothing follows it. */
export function setInpTitle(inp: any, text: any) {
  if (!inp) return false
  const d: any = draftOf(inp)
  d.title = String(text == null ? '' : text)
  return saveFromRow(inp, d)
}
/* Deleting an ACCEPTED input used to leave its ground row on the programme for
   good — nothing pointed at it any more, so it could never be removed and it
   still printed and validated as a real commitment. */
export function removeInput(r: any) {
  const inx = INPUTS.indexOf(r)
  if (inx < 0) { HOOKS.toast('That input is no longer there', 'warn'); return false }
  if (protectedInput(r)) return false          // read-only quarantine (P2-IMPL-03)
  /* write-path role backstop (owner, 27 Aug 26): a LOGGED-IN MEMBER deletes
     only their OWN inputs — the row's ✕ is hidden on everyone else's, this
     refuses a hand-made call. Same predicate as commitInputEdit's gate above
     (and the render gate): any signed-in session that cannot edit the
     schedule — not the role literal 'member', which no account carries and
     which left this gate inert in production. */
  if (!mayDeleteInput(r)) {   // [ACCOUNTS]: the one rule, perms.ts
    /* an input of several, or one for ALL AVAIL, is deleted for everyone by whoever filed it, the one it was first
       filed for or an admin — said in the shared sentence (the old removeEntry's, folded in here with the dead code, step 6 of the one-rule build) */
    HOOKS.toast(idsOf(r).length > 1 || isPlaceholderInput(r) ? sharedRefusal([r], 'delete this for everyone') : oneManRefusal(r, 'delete this input'), 'warn')   // D2944
    return false
  }
  /* WHAT was deleted, and which day it logs against — captured before the
     splice below, the same "read the row, then remove it" order every
     deletion in board.ts follows. di follows interactions.ts:424's rule for
     this same input machinery: the day it is actually live on when it has
     one (accepted into that day's ground programme), else null — an input
     that was never accepted has no day to pin the removal to. */
  /* its history line is the change history's one writer's (state/changelines.ts — Astra DP-03, 28 Sep 26) */
  /* the save's own answer, never a bare "yes": a delete the commit gate refused is not a delete (saveBatch) */
  /* a man taking himself out of a shared input that goes on: what stood on his place goes with him, and his line says so */
  /* AN UPCHIT DELETED GIVES THE DOWNCHIT IT CUT ITS DAYS BACK (owner D1022, 18 Oct 26 — as a moved one does, D999), in the
     same command: one Undo step puts back the upchit and the cut together. Every door that deletes one says so first
     (upchitDeleteAsk, below); this is the write, whoever asked. A give-back onto a locked day is refused whole. */
  /* THE WHO-RULE, ASKED BEFORE THE GATE AS THE SAVE ASKS IT (the fix round of 22 Nov 26, Fable's read F4 (a)): Hunter,
     142's admin, deleting Ranger's leave that runs across his move was told the gate's bare "Blocked: nothing was kept"
     — the Delete now says his approved words (D2240, whoDoorRefusal), and any other refusal by the rule as before. */
  const whoWhy = whoDoorRefusal(r, null)
  if (whoWhy) { HOOKS.toast(whoWhy, 'blocked'); return false }
  const back = upchitDeletePlan(r).map((p: any) => ({ ...p, why: 'given back by a deleted upchit' }))
  if (back.length && medPlanProtected(back)) { medicalLocked(); return false }
  return saveBatch(() => { if (back.length) applyMedPlan(back); dropInputRow(r) })
}
/** THE QUESTION BEFORE AN UPCHIT IS DELETED (D1022 — "the save sheet says so before anything changes"): what its delete
 *  would give back, for the upchit sheet to say — null where the delete changes nothing else (any other input, an upchit
 *  whose downchit has nothing to get back), and the door then deletes at once as it always has (D792). */
export function upchitDeleteAsk(r: any): { who: string; dateLabel: string; effects: { plan: any[]; leftovers: any[] }; cuts: string[] } | null {
  if (!upchitDeletePlan(r).length) return null
  const o = dateOrd(r.date, r.yr)
  const p = leadOf(r)
  /* …and each leave and bid of his the days given back will cut (D1023): the delete itself (removeInput), tried; the
     plan then worked out again off the lists as they now stand (the tried save put them back as new objects) */
  const iid = String(r.iid)
  const find = () => INPUTS.find((x: any) => String(x.iid) === iid)
  const cuts = giveBackCuts(() => { const x = find(); return !!x && removeInput(x) })
  const plan = upchitDeletePlan(find() ?? r)
  return { who: PEOPLE[p] ? PEOPLE[p].cs : String(p ?? ''), dateLabel: o != null ? fmt(ordISO(o)) : String(r.date || ''), effects: { plan, leftovers: [] }, cuts }
}

/* DELETE A WHOLE SHARED INPUT — every record of the entry, as ONE command and one Undo step (owner D655: "shown and
   edited as one thing"; the plan §3.13: Delete "for all 4 people" is the filer's or an admin's). All or nothing: asked
   of the one rule for EVERY record before anything goes. A man in it who is neither takes HIMSELF out — removeInput on
   his own record, which is still his. */
/* WHO MAY CHANGE A SHARED INPUT, SAID TO SOMEONE WHO MAY NOT — one body for every door that says it (the window's foot
   has its own two sentences and asks the same question first): Delete for everyone, a save, the Delete key on the
   opened day's line (ui/InputsCal.tsx), a bar's drag (ui/caldrag.ts). "Only Saber — who filed it — or an admin can
   <do this>". TO THE FILER HIMSELF, WITH THE MEMBERS' SWITCH OFF (owner D731 (8), 10 Oct 26): that sentence named HIM as
   the one who could — "Only Ranger — who filed it — or an admin can change this", read by Ranger. He is told what is
   true: the switch is off. No right is decided here (state/perms.ts filerSwitchedOff — the reason, never the rule).
   A FILER WHO MAY NOT IS NEVER NAMED AS ONE WHO CAN (the final words of 28 Dec 26, D4345): a member's filing a scheduler has
   made a kind a member may not file for others (LL) says so, to him and to everyone else, before the switch's sentence, which
   would be untrue of it; with the switch off the others read what its filer reads. An admin's own filing still names him: he
   can change it, whatever the kind and the switch. "Changed who is in this" went with the lock (his D4239).
   THE ONE IT WAS FIRST FILED FOR, ALONE, MAY CHANGE IT TOO (his D4665, 28 Dec 26), so he is named first, in his D4666's
   sentence: "Only Hex, Ranger (who filed it) or an admin can change this for everyone." — while the rule lets him
   (state/perms.ts filedForOther) and he is not its filer himself. As in a one-man input's sentence (oneManRefusal) he is
   left out once he can no longer sign in, and named where he never had an account; its filer beside him only while he can
   sign in. A filer who holds no right in the input's squadron any more is left out of every one of these sentences, as one who
   can no longer sign in is (filerOut). One who is an admin is never named, he or its filer: "an admin" says it, and with the first left out today's
   words stand. */
export const FILING_OFF = 'Filing for other people is switched off — an admin can change this.'
export function sharedRefusal(rows: any[], what: string): string {
  const by = rows.find(r => r && r.grpBy)?.grpBy ?? rows.find(r => r && r.by)?.by
  const adminFiled = by != null && isAdminAccount(accountOfPid(String(by)))
  const kind = rows.find(r => r && !memberFilesForOthers(r.type))
  if (kind && (!adminFiled || isMe(by))) return `This is ${String(kind.type ?? '')}, so only an admin can ${what.replace(' this ', ' it ')}`
  if (filerSwitchedOff(rows)) return FILING_OFF
  const held = rows.find(r => r && firstOf(r) != null), first = held ? String(firstOf(held)) : ''
  if (held && first !== String(by ?? '') && PEOPLE[first] && !signedOut(first) && !isAdminAccount(accountOfPid(first)) && filedForOther(first, held, held)) {
    const filer = by != null && signsIn(String(by), held) && filedForOther(String(by), held, held) ? `, ${PEOPLE[by].cs} (who filed it)` : ''
    return `Only ${PEOPLE[first].cs}${filer} or an admin can ${what}.`
  }
  /* a filer who can no longer sign in — his account suspended, or he archived — is left out (his D2947, 29 Nov 26), and so is
     one who has lost the squadron: said before the switch, which is not what stops him */
  if (PEOPLE[by] && rows.some(r => r && filerOut(String(by), r))) return `Only an admin can ${what}`
  if (!membersFileOn() && PEOPLE[by] && !adminFiled) return FILING_OFF
  return `Only ${PEOPLE[by] ? PEOPLE[by].cs : 'whoever filed it'} — who filed it — or an admin can ${what}`
}
/* CAN NO LONGER SIGN IN (his D2947, 29 Nov 26 — the round-3 look, Q1): his account suspended, or he archived or deleted.
   A person with no account at all is not "signed out" here: the ruling names suspended and archived only. */
const signedOut = (id: string): boolean => {
  const p = PEOPLE[id], a = accountOfPid(id)
  return !!p && (!!p.archived || !!p.deleted || (!!a && a.on === false))
}
/* A FILER WHO CAN NO LONGER CHANGE THIS INPUT, HOWEVER HE LOST IT: the above, or his rights in its squadron gone — his Plan of it
   ended, or he was made a member again (state/perms.ts filerStillOfIt, the rights the save asks). The one body for the filer in
   every sentence here. */
const filerOut = (id: string, r: any): boolean => signedOut(id) || !filerStillOfIt(id, r)
/* …and CAN SIGN IN AS A MEMBER, for a filer named beside "or an admin": he has a member's account, on, is neither
   archived nor deleted, and still holds the input's squadron */
const signsIn = (id: string, r: any): boolean => { const a = accountOfPid(id); return !!a && !isAdminAccount(a) && !!PEOPLE[id] && !filerOut(id, r) }
/* WHO MAY CHANGE A ONE-MAN INPUT, SAID TO SOMEONE WHO MAY NOT (his D2856 and D2855, round 3's F3 — the window's foot;
   D2944, 29 Nov 26 — the change, delete and move refusals, which said "You can only edit your own inputs", "…delete your
   own inputs" and "Only a scheduler can move someone else's input"). Its man; whoever filed it for him, named only while
   he may change it (the members' switch on, a kind he may file for others — state/perms.ts filedForOther, the rule's
   own test; an admin filer is already "an admin"); an admin. "Ace" stands for the man, "Ranger" for the filer.
   Named only while he can sign in as a member to do it — his account on, he neither archived nor deleted (Fable's scenario
   design for the FULL check, 29 Nov 26, M7), and his rights in the input's squadron still held — and of the record's two filer marks (`by`, `grpBy` — the rule accepts
   either, perms.ts filerOf), the one who may (M8). */
export function oneManRefusal(r: any, what: 'change this' | 'delete this input'): string {
  const cs = (id: any) => (PEOPLE[id] ? PEOPLE[id].cs : String(id ?? ''))
  const lead = leadOf(r)
  const by = r ? [r.by, r.grpBy].filter((x: any) => x != null).map(String)
    .find((x: string) => x !== String(lead) && signsIn(x, r) && filedForOther(x, r, r)) : undefined
  /* …and the man himself is left out once he can no longer sign in (his D2947 — Astra's read of the FULL check) */
  const man = lead != null && signedOut(String(lead)) ? '' : (cs(lead) || 'its owner')
  return by ? `Only ${man ? man + ', ' : ''}${cs(by)} (who filed it) or an admin can ${what}.`
    : man ? `Only ${man} or an admin can ${what}.` : `Only an admin can ${what}.`
}
/* THE one per-row removal body — removeInput above (one row, its own batch)
   and clearHistoryBefore below (bulk, one batch) both run exactly this, so
   the bulk sweep can never drift from what a single delete does.
   A Leave-War-synced row (owner, 17 Aug 26 — full two-way): deleting it
   here WITHDRAWS the leave from the war too, before the splice while the
   row still says what was granted. Without this the next reconcile would
   re-mint the row from the still-approved cells — the snap-back. */
function dropInputRow(r: any) {
  /* [ARCH-STACK] step 4: deleting the row IS deleting the absence — the war
     reads it, so there is nothing to withdraw (deliberate delete propagates
     and sticks, owner decision 2, 13 Sep 26). */
  /* THE DELETE WRITES THE REQUEST ALONE ([DB-READINESS] group A, phase 6 (c) — D450): its row goes from every week as that
     week is read (engine/overlay.ts viewOfWeek, rule 1 — the week on screen straight after this command), a published day
     reads it pending (D114, D178), and an Undo gives the request back and with it the exact row (state/holderbase.ts). A
     request "taken off" whose own row stands again (a plan switched in — [REQ-ORPHAN-ROW] 3) needs nothing of its own
     either: rule 1 takes that row too. */
  const ix = INPUTS.indexOf(r); if (ix >= 0) INPUTS.splice(ix, 1)
}

/* ---- THE ONE WRITER OF AN INPUT ([ALL-AVAIL-AS-MEMBER] step 2 (a), 12 Oct 26 — owner D756: "an input is stored as ONE
   record with the list of its people"; D762: one OIL answer for everyone in it; D755 (3): a person in it "may always
   withdraw himself"; D763: "who is in an input is changed only by whoever filed it or by a scheduler" — and, his
   D4665, by the one it was first filed for alone; the plan
   docs/superpowers/plans/2026-10-11-one-rule-plan.md §4.4 "The writer") -------------------------------------------------
   `rec` — the input's record, or null for a new filing. `draft` — what it should say (its `person` is not read).
   `people` — who it should hold, in the order wanted; someone already in it keeps his place and his entry, someone new
   is appended. `opts.sched` — the save comes from the input's row on the schedule (the late date is not moved, a Yes to
   the OIL question is re-priced, not dropped — commitInputEdit). `opts.oil` — the input's one OIL answer.

   IT RUNS EVERY REFUSAL FIRST — who may, what one record may hold (engine/inputs.ts shapeProblem), and every refusal a
   single person's input can meet, asked for EVERY person and said with his callsign where it is his alone — and then
   ONE command: one record put. One Undo step. What the input SAYS is saved by the one body every input's fields go
   through (commitNewInput for a filing, commitInputEdit for a change — the remark's date word, the late date, the
   voiding of an OIL answer the hours no longer price, the stamps, the absence rules at the door), so no rule of a
   single input can be missed for one of several.

   WHO MAY (state/perms.ts — the one module): an admin; the input's only named person; its filer, for a kind he may file
   for others, and under the same limits the one it was first filed for alone while he is in it (D4665). ANYONE IN IT may
   take HIMSELF out (D755 (3)); one who is none of these does nothing else, and adds nobody (D763).

   A PERSON PUT IN LATER is stamped with who put him in and when, and — where the save is the input's own window, after
   the input's own late date — with a late date of his own: only the person added can be late; the input's own date and
   everyone else's entry are left alone.

   A filing for ONE person is written with its list of one too (commitNewInput — step 2 (g)); a record stored in the old
   shape reads the same (inputs.ts peopleOf) and is rewritten with its list the first time who is in it changes.

   Returns true when it is saved (or there was nothing to save); false, having said why, when it is not. */
/** who an input is CALLED BY in a title or a question: its one person; for several, the first A to Z and how many more
 *  ("Ace +2") — a placeholder never leads while a named person is in it. '' for a record naming nobody. */
export function inputWho(rec: any): string {
  const ids = rec ? idsOf(rec) : []
  if (!ids.length) return ''
  const cs = (p: any) => (PEOPLE[p] ? PEOPLE[p].cs : String(p ?? ''))
  if (ids.length === 1) return cs(ids[0])
  const named = namedOf(rec).map((e: any) => cs(e.p)).sort((a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  return `${named.length ? named[0] : cs(ids[0])} +${ids.length - 1}`
}
/** HOW MANY AN INPUT HOLDS, IN WORDS, for the window's own sentences — "Input added for …", "Delete this input for …?",
 *  "It stays for …": the PEOPLE are counted and a placeholder is said beside them ("2 people and ALL AVAIL"; one named
 *  person keeps his callsign, "Ranger and ALL AVAIL") — ALL AVAIL stands for whoever is free on the day (D702), so it is
 *  nobody to count. The warning before a delete words its people from its own body (ui/shareddelete-model.ts deleteWords);
 *  pinned to this one by ui/phmember.test.tsx. (Found by the look at step 3 of the one-rule build, 12 Oct 26: "Input added for 3
 *  people" for two people and ALL AVAIL.) */
export function howMany(ids: readonly any[]): string {
  const cs = (p: any) => (PEOPLE[p] ? String(PEOPLE[p].cs) : String(p ?? ''))
  const named = ids.filter(p => !isSpecial(p)), phs = ids.filter(p => isSpecial(p)).map(cs)
  return [named.length === 1 ? cs(named[0]) : named.length ? `${named.length} people` : '', ...phs].filter(Boolean).join(' and ')
}
export function commitInput(rec: any | null, draft: any, people: any[], opts?: InputSaveOpts): boolean {
  if (!draft) return false
  const say = HOOKS.toast
  const cs = (p: any) => (PEOPLE[p] ? PEOPLE[p].cs : String(p ?? ''))
  const want: string[] = []
  { const seen = new Set(want); for (const p of people || []) { const id = p == null ? '' : String(p); if (id && !seen.has(id)) { seen.add(id); want.push(id) } } }
  if (rec && INPUTS.indexOf(rec) < 0) { say('That input is no longer there — nothing was saved', 'warn'); return false }
  if (!want.length) { say('Pick at least one person', 'warn'); return false }
  const scheduler = canEditOwn(), mine = me()
  if (!scheduler && mine == null) { say('Sign in with your own account to file an input', 'warn'); return false }
  /* ONE MAN'S SANS RUN THAT STARTS TOO EARLY saves from his date and says so (D2388), as the one-person save does. A shared
     offer is never cut: its refusal says who to take out (D2394 Q10). */
  const { draft: cutDraft, note: cut } = opts && (opts.moved || opts.sched) ? { draft, note: undefined } : draftSaved(rec, draft, want)
  draft = cutDraft
  const have: string[] = rec ? idsOf(rec).map(String) : []
  const wantSet = new Set(want), haveSet = new Set(have)
  const gone = have.filter(p => !wantSet.has(p))
  const added = want.filter(p => !haveSet.has(p))
  /* his list, in the record's own order, then whoever is new */
  const next = stayThenJoin(have, want)
  /* nobody it held stays: the OIL answers were theirs, and go with them (engine/inputs.ts noneRemain) */
  const allGone = noneRemain(rec, next)

  /* EVERY REFUSAL A SINGLE PERSON'S INPUT CAN MEET, FOR EVERY PERSON, BEFORE ANYTHING IS WRITTEN — asked quietly, then
     said once: as it is where everyone meets the same one (a missing time), with his callsign where it is one's alone */
  const norm = new Map<string, NonNullable<ReturnType<typeof normalizeInputDraft>>>()
  const refused: Array<[string, string]> = []
  for (const p of next) {
    let why = ''
    HOOKS.toast = (m: any) => { if (!why) why = String(m) }
    let n: ReturnType<typeof normalizeInputDraft>
    try { n = normalizeInputDraft({ ...draft, person: p }, rec, next.length > 1) } finally { HOOKS.toast = say }
    if (!n) refused.push([p, why || 'This input could not be saved'])
    else norm.set(p, n)
  }
  if (refused.length) {
    const same = refused.length === next.length && refused.every(x => x[1] === refused[0][1])
    const [who, why] = refused[0]
    say(same || why.startsWith(cs(who)) ? why : `${cs(who)} — ${why}`, 'warn')
    return false
  }
  const first = norm.get(next[0])!
  /* ALL AVAIL / ALL PUT INTO ONE A SCHEDULER MOVED UNDER UNAVAILABLE would take it off again (a placeholder is never under
     Unavailable — below): where he put it is his to change (his D1388) */
  if (rec && rec.acc === 'u' && next.some(p => isSpecial(p)) && !mayMovePlace(rec)) {
    say('A scheduler has moved this input under Unavailable, so only a scheduler can put ALL AVAIL or ALL in it', 'warn'); return false
  }
  /* WHAT ONE RECORD MAY HOLD — the same body the save boundary holds every command to (state/store.ts) */
  /* (an input under Unavailable that now holds a placeholder is taken back onto the programme by this save, below —
     so where it is filed TODAY is not held against the placeholder) */
  const offU = !!rec && rec.acc === 'u' && next.some(p => isSpecial(p))
  const shape = shapeProblem({ type: draft.type, date: first.date, endDate: first.endDate, yr: baseYear(), acc: rec && !offU ? rec.acc : undefined, lw: rec ? rec.lw : undefined, people: next.map(p => ({ p })) })
  if (shape) { say(shape, 'warn'); return false }
  /* (A PLACEHOLDER IS ONE OF AN INPUT'S PEOPLE since step 3 of the one-rule build — owner D750, D753, D755: it may be
     put in beside them, be left alone when they go, or take the input over in one save. Until then every one of those
     was refused here as "filed on its own".) */
  if (protectedInput(...(rec ? [rec] : []), normDest(first, draft.yr))) return false

  /* does what it SAYS change? ONE BODY with the window's own "has anything changed?" since 23 Dec 26 (ui/inputparts.ts
     changedParts), judged on what the save would write: this was a hand list of its own, and it compared the till-date tick as
     it was typed, so a tick turned and then hidden by a new kind stamped the input and took an Undo step for nothing. A part the
     draft does not state changes nothing, as before. (Its documents are among them — Fable's read, 22 Nov 26, F1; his D1150: a
     file attached to an input of several was once no change, so nothing was written and the window said "Input updated".) */
  const says = !!rec && changedParts(draft, draftOf(rec)).some(k => k !== 'person')
  /* (judged as the save would leave them, merged: an answer that says what stands is no change) */
  const answers = !!opts && !!opts.oil && (!rec || !oilStands(rec, opts.oil))

  /* WHO MAY — asked before anything is written, of the one module (state/perms.ts) */
  for (const p of added) if (!mayFileInputFor(p, draft.type)) { say(fileForOtherRefusal(draft.type), 'warn'); return false }
  /* a member never hands an input someone else filed for him to another person — he may add people to it, or take
     himself out; moving it is a scheduler's (commitInputEdit says the same of one person's input). The one it was first
     filed for may leave and add in one save while it holds others, as its filer may (his D4665) */
  if (rec && !scheduler && mine != null && added.length && gone.includes(String(mine)) && String(rec.by ?? '') !== String(mine)
    && !(firstOf(rec) === String(mine) && have.length > 1)) {
    say('Only a scheduler can move an input to another person', 'warn'); return false
  }
  if (rec) {
    const selfOut = !scheduler && mine != null && gone.length === 1 && gone[0] === String(mine) && !added.length && !says && !answers
    if (!selfOut && (says || answers || gone.length || added.length) && !mayEditInput(rec)) {
      say(sharedRefusal([rec], 'change this for everyone'), 'warn'); return false
    }
  }
  /* (a SANS filing stretched back before his date, cut back to what it was: nothing to save, but the cut is still said —
     Fable's F3, D2388 "saying why") */
  if (rec && !says && !answers && !gone.length && !added.length) { if (cut) sayCut(cut); return true }

  /* THE ONE COMMAND. What the doors and the absence rules say inside it is gathered, and said once afterwards. */
  const heard: string[] = []
  const heardSet = new Set<string>()
  HOOKS.toast = (m: any) => { for (const part of String(m).split(' · ')) if (part && !heardSet.has(part)) { heardSet.add(part); heard.push(part) } }
  let ok = false
  try {
    ok = writeInputsBatch(() => {
      const stop = (): never => { throw new CmdRefused(heard[heard.length - 1] || 'refused') }
      let r: any = rec
      if (!r) {
        if (!commitNewInput({ ...draft, person: next[0] }, false, undefined, undefined, x => { r = x }) || !r) stop()
        for (const p of next.slice(1)) r.people.push({ p, ...(r.by != null ? { by: r.by } : {}), ...(r.at != null ? { at: r.at } : {}) })
        /* filed for several, or for a man and ALL AVAIL: nobody is the one it was first filed for, the first name among them
           neither (D4665 — the one-person body above marked him) */
        markFirst(r)
        /* the squadron stamp is a placeholder-only input's (C3): one naming people beside ALL AVAIL follows them */
        settleStamp(r, filedOn(draft))
        /* an Other its filer sent under Unavailable, filed with ALL AVAIL / ALL among its people, lands on the programme
           instead — a placeholder is never under Unavailable (placeholderProblem; the scenario designer's G3: it was
           refused whole, after the window had offered "Goes to") */
        if (r.acc === 'u' && isPlaceholderInput(r)) delete r.acc
      } else {
        /* the draft's own documents go through (F1, above): until 22 Nov 26 the record's old list was passed in their
           place, so the one-person body, which adds and takes off files (and leaves the late date alone for a change of
           documents only), never saw the change */
        const unitWas = inputUnitOf(r)
        if (says && !commitInputEdit(r, { ...draft, person: leadOf(r) }, undefined, undefined, { ...opts, peopleAfter: next })) stop()
        { const by = filerAfter(r, gone); if (by !== r.by) { toPeople(r); r.by = by } }   // who filed it (state/perms.ts)
        for (const p of gone) takePerson(r, p)
        const st: any = added.length ? stampOf() : null
        /* only the person added can be late: his own date, where this save is the input's own window and falls after
           the input's (a change from the schedule never makes anyone read late — D741) */
        if (st && !schedSide(opts)) { const today = nowStamp(); if (String(inputStampISO(r) || '') < today) st.mod = today }
        /* a person a member adds is a change of the input: it takes a scheduler's LATE drop off (owner D1620) */
        if (added.length && !scheduler && !schedSide(opts)) delete r.lateOff
        for (const p of added) putPerson(r, p, st)
        /* (an input holding ALL AVAIL / ALL keeps the squadron it was filed on, men named in it or not — C3, his D2243 Q1,
           engine/inputs.ts settleStamp; while a man is named it is read by its people).
           A member's own take-out writes NO stamp (the fix round of 22 Nov 26): the stamp is carried from the filing on,
           so his take-out leaves it exactly as it was — the commit gate lets him change nothing but his own entry
           (state/perms.ts ownPart, D770 — onerecord-write OR29), and a stamp differing before and after is refused. */
        const ownTakeOut = !scheduler && mine != null && !added.length && gone.length === 1 && gone[0] === String(mine)
        if (!ownTakeOut) settleStamp(r, unitWas)
        /* …and an input filed for ALL AVAIL / ALL is never under Unavailable — it goes back onto the programme (the
           same rule the one-person save keeps, commitInputEdit; found by the re-expressed tests, 12 Oct 26) — a
           scheduler's move, marked (his D1388; the code read's F2: unmarked, its filer could send it back) */
        if (r.acc === 'u' && isPlaceholderInput(r)) { delete r.acc; markMoved(r) }
        /* (adding people never changes who filed it, whoever adds them — his D4665, 28 Dec 26; until then the one person of an
           input who added others became its filer. The one it was first filed for keeps his right by his entry's mark) */
        if (gone.length || added.length) stampChanged(r)
        /* everyone replaced: the newcomer has not answered, so he is asked when his own day asks (chat 507's row 16: he
           inherited the old Yes, and a holiday his squadron made later read as answered). Before the answer given with
           this very save, below, which is his. */
        if (allGone) delete r.oil
      }
      if (opts && opts.oil && !oilStands(r, opts.oil)) { r.oil = mergeOil(r, opts.oil); stampChanged(r) }
    })
  } finally { HOOKS.toast = say }
  if (!ok) {
    const why = heard[0]
    /* a refusal that carries its own reason is grey "Blocked:" too (owner D1669, 7 Nov 26 — "Q1 yes"; pictured
       docs/img/handpass/2026-11-06-notsaved-refusal/question/Q1-reason-grey-*.png): the reason, then what it cost, each a sentence */
    if (why) say(reasonRefusal(why, next.length > 1), 'blocked')
    else say(NOT_YOURS, 'blocked')
    return false
  }
  if (heard.length) say(heard.join(' · '), 'warn')
  if (cut) sayCut(cut)
  return true
}
/* one man's own input, for the bodies of this file that change his part alone (engine/inputown.ts) */
export { ownInputOf }

/* ---- CLEAR OLD DATA / CLEAR EDIT HISTORY (owner, 25 Aug 26 — "an option on
   the admin page to clear a set date of history data … so that the app stays
   snappy", then the same day: "On specific dates or a range or from this day
   till history onwards"). The PERIOD GRAMMAR is one resolver shared by both
   sweeps: 'before' a date (open-ended into the past), 'on' one date, or a
   'range' inclusive of both ends — resolved once into an inclusive-lower /
   EXCLUSIVE-upper ISO window, so every comparison below is the same
   `>= lo && < hi` shape whatever the mode.

   The DATA sweep is CLUTTER-ONLY (owner, 13 Sep 26 — [SYNC-INTEG] P4). It
   clears past calendar pucks and day titles (state/plan.ts) and NOTHING ELSE.
   Doctrine points, deliberate:
   - It NEVER deletes any leave / medical / duty INPUT, so it never changes a
     leave balance (balances are derived from inputs) — that whole class of
     data loss is designed out, not guarded against. The old input sweep and
     its Leave War withdrawals are gone.
   - It NEVER drops a stashed week. A stash is not safely "clutter": a
     published-then-unpublished day keeps its issuance history in a stash even
     when the day reads empty, and an authored week that was deliberately
     EMPTIED holds that fact ONLY as an empty stash — dropping it would resurrect
     the seed. Both were proven in the pre-build red-team (SYNC-003 / SYNC-005),
     so saved weeks are left alone.
   - It NEVER touches the currently-loaded week, in either collection — a puck
     or title on any of its seven days is excluded even when the period covers it.
   - DELETION FAILS CLOSED: an impossible date (isoOk) clears nothing; only a
     puck/title wholly inside the period goes.
   - The pucks/titles sweep is ONE writeInputsBatch, so it lands as a single
     undo step (history.ts snapshots both) — the safety net for a destructive
     button, and enough on its own now that no stash or input is touched.
   - `dry` answers "how many would go?" without touching anything — the
     panel's confirm step shows the count it is about to act on, from the
     same selection logic it will act with (one body, no drift).
   - canEditSched at the write path, per the standing role doctrine — the
     Admin page's own gate is the page, this is the belt.

   The EDIT-HISTORY sweep clears ELOG rows by the LOCAL calendar date of when
   the edit was made (the date the history list prints), never touching the
   schedule itself. It is permanent — the log was never in the undo snapshot
   (editlog.ts's header says why) — and the clear itself is logged AFTER the
   sweep, so the record that history was cleared, and by whom, survives its
   own clearing even when the period covers today. */
export type ClearMode = 'before' | 'on' | 'range'
const ISO_RX = /^\d{4}-\d{2}-\d{2}$/
/* FAIL CLOSED on an IMPOSSIBLE date too (SYNC-006): the pattern alone accepts
   2026-02-31, and nextIso would silently normalise it to 3 Mar, widening the
   window past what was asked. Round-trip through a UTC date and reject anything
   the calendar does not actually hold — a bad month/day, 29 Feb in a non-leap
   year — so a typo clears NOTHING instead of the wrong span. */
const isoOk = (s: any) => {
  const str = String(s || '')
  if (!ISO_RX.test(str)) return null
  const [y, m, d] = str.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null
  return str
}
const nextIso = (iso: string) => {
  const p = iso.split('-')
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1)).toISOString().slice(0, 10)
}
/* mode + dates → the window, or null when a needed date is missing or
   malformed (FAIL CLOSED: no window, nothing cleared). A reversed range is
   swapped, not refused — the two pickers don't order themselves. `said` is
   the sentence fragment both sweeps log with. */
function clearWindow(mode: ClearMode, a: string, b?: string): { lo: string | null, hi: string, said: string } | null {
  const A = isoOk(a)
  if (!A) return null
  if (mode === 'before') return { lo: null, hi: A, said: `from before ${A}` }
  if (mode === 'on') return { lo: A, hi: nextIso(A), said: `on ${A}` }
  const B = isoOk(b)
  if (!B) return null
  const x = A <= B ? A : B, y = A <= B ? B : A
  return { lo: x, hi: nextIso(y), said: `between ${x} and ${y}` }
}
/* The 7-day ISO span of the currently-loaded week, [lo, hi) — its Monday to the
   NEXT Monday. A puck or title on any of these seven days is never cleared, so
   the sweep can never disturb the week on screen (owner, [SYNC-INTEG] P4). */
function loadedWeekSpan(): { lo: string, hi: string } {
  const lo = keyToIso(mondayOf(CURWEEK))
  const p = lo.split('-')
  const hi = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 7)).toISOString().slice(0, 10)
  return { lo, hi }
}

export function clearHistoryData(mode: ClearMode, a: string, b?: string, dry?: boolean): number {
  if (!canEditSched()) return 0
  const w = clearWindow(mode, a, b)
  if (!w) return 0
  const loaded = loadedWeekSpan()
  /* in the period, and NOT on the loaded week (owner: never touch the week on
     screen — a puck/title on any of its seven days is excluded even when the
     period covers it). Pucks/titles are keyed by their own ISO `date` field
     (SYNC-004: the old `.iso` read matched nothing, so real pucks were never
     cleared — state/plan.ts writes `date`). */
  const inWin = (iso: any) => !!iso && iso < w.hi && (w.lo == null || iso >= w.lo) &&
    !(iso >= loaded.lo && iso < loaded.hi)
  const oldPucks = PLANPUCKS.filter((s: any) => inWin(s.date))
  const oldRmk = Object.keys(DAYRMK).filter(inWin)
  const n = oldPucks.length + oldRmk.length
  if (dry || !n) return n
  /* ONE writeInputsBatch → ONE undo step (history.ts snapshots pucks + titles).
     No input is deleted, no balance moves, no stashed week is dropped and the
     loaded week is untouched, so there is nothing to preflight or persist beyond
     what the batch already does. */
  /* its history line INSIDE the batch ([DB-READINESS] group A, phase 4.1): one saved group, one change-log batch.
     A save the gate refuses answers -1, never its count — the form then says it could not be saved (helper "left2",
     21 Nov 26: a refused save once read "Cleared 3 items"). */
  const ok = writeInputsBatch(() => {
    oldPucks.forEach((s: any) => { const ix = PLANPUCKS.indexOf(s); if (ix >= 0) PLANPUCKS.splice(ix, 1) })
    oldRmk.forEach(k => { delete DAYRMK[k] })
    logAction(null, `Cleared ${n} item${n === 1 ? '' : 's'} of old clutter ${w.said}`, { date: todayIso(), sect: 'day' })
  })
  return ok ? n : -1
}

/* kept as the one-argument spelling of the 'before' mode — the original
   control shipped with this name and the pins in wipe.test.tsx hold it */
export function clearHistoryBefore(iso: string, dry?: boolean): number {
  return clearHistoryData('before', iso, '', dry)
}

export function clearEditHistory(mode: ClearMode, a: string, b?: string, dry?: boolean): number {
  if (!canEditSched()) return 0
  const w = clearWindow(mode, a, b)
  if (!w) return 0
  /* ISO date → LOCAL midnight ms, because ELOG rows are stamped with the
     wall clock and the history list prints local dates */
  const ms = (iso: string | null) => {
    if (iso == null) return null
    const p = iso.split('-')
    return new Date(+p[0], +p[1] - 1, +p[2]).getTime()
  }
  /* ONE named command (`elog.sweep` — engine/editlog.ts): the exact lines it clears, and its own line — dated today
     (Fable F3): a line with no day is in no week's window, and the record that history was cleared, and by whom, must
     be seen — in one saved group ([DB-READINESS] group A, phase 4.3); a refused save answers -1, as the clutter sweep's */
  return elogSweep(ms(w.lo), ms(w.hi), dry, k => `Edit history cleared — ${k} entr${k === 1 ? 'y' : 'ies'} ${w.said}`)
}

/* ---- the dialog the week and the board open (owner, 10 Aug 26) -----------
   A modal rather than an in-place row editor, because both surfaces that open
   it are string-built and swapped wholesale on every repaint: a set of live
   fields inside that markup would lose its caret the first time anything else
   on the day changed. It is a SIBLING of the shell and the board (App.tsx),
   the same place CxDialog sits, so it paints above whichever of the two opened
   it.

   The row itself is held, never its index or its key: undo is still live under
   the modal, and both renumber INPUTS and rewrite the content key an accept
   button would have carried.

   DATES ARE STILL NOT HERE — moving the span makes the row vanish from the
   day you opened it from, which is the Inputs page's job, and the footer
   says so. PERSON now IS here (owner, 14 Aug 26 — "allow Unavailable to be
   editable too... even down to changing the puck"), but only for a
   scheduler: reassigning changes WHOSE row this is, not which day it sits
   on, so it stays inside what this dialog already keeps in view — unlike a
   date move, the row you are looking at is still the row you are looking
   at afterwards, just under a different name. */
/* (THE FIELDS OF AN INPUT AS A WINDOW WEIGHS THEM, and what of it a draft changes: ui/inputparts.ts PARTS and changedParts since
   23 Dec 26 — this file's list, the Undo note's and the window's went into that one table.) */
/** a field's value in words, for "theirs … yours …" (the people are said from their lists — ui/InputWindow.tsx) */
export function fieldSay(k: string, d: any): string {
  if (!d) return 'nothing'
  if (k === 'type') return String(d.type || 'none')
  if (k === 'start' || k === 'end') return d[k] ? fmtDay(d[k]) : 'none'
  if (k === 'hours') return d.allday ? 'all day' : d.half ? String(d.half).toUpperCase() : `${d.sTime}–${d.eTime}`
  if (k === 'remarks') return d.remarks ? `“${d.remarks}”` : 'none'
  if (k === 'till') return typeof d.till === 'boolean' ? (d.till ? 'shown' : 'hidden') : 'as its dates say'
  if (k === 'title') return `“${titleOf(d.type, d.title) || String(d.type || '')}”`
  if (k === 'sans') return d.sans ? (['f', 'o', 'a'].filter(x => d.sans[x]).map(x => x.toUpperCase()).join(' ') || 'none ticked') : 'none'
  /* an Attach's "To" and an Other's "Goes to" — a rejected one in the window's own words (it was called "the programme") */
  if (k === 'to') return d.to ? `“${d.to}”` : 'none'
  if (k === 'goes') return d.goes === 'u' ? 'Unavailable' : d.goes === 'r' ? 'rejected by a scheduler' : 'the programme'
  const n = (d.docIds || []).length
  return n ? `${n} document${n > 1 ? 's' : ''}` : 'none'
}

/* WHICH PROGRAMME an input lands on, said in words — the Common Programme where its people hold ALL or ALL AVAIL (owner D955;
   ui/html.ts onCommon reads the same off the row), the Ground Programme otherwise */
export const progOf = (ids: readonly any[]): string => ids.some((id: any) => PEOPLE[id] && PEOPLE[id].special) ? 'Common Programme' : 'Ground Programme'

