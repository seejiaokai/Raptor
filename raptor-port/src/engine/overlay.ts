/* WHAT A DAY SHOWS, WORKED OUT WHEN IT IS READ ([DB-READINESS] group A, phase 6 — plan
   docs/superpowers/plans/2026-09-30-db-readiness-phase6-plan.md §2.1; data-model.md §9 rule 9).

   In the database a day is written only by the scheduler holding it (the day lock, D450). So a change made somewhere
   else — here, a man deleted (a Delete on Admin → Users, or the posting pass on its date) — must not REWRITE the days it
   affects; it writes its own record (the person's `deletedFrom`), and every day SHOWS its effect because the effect is
   worked out whenever a week's days come into memory: the loaded week (state/store.ts applyWeekModel, before the command
   layer's baseline, so it is nobody's change), a saved week read for the cross-week checks and the next-week peek
   (engine/weekstash.ts stashDays), and a week never saved (engine/weekctx.ts bundle, ui/peek.ts). The day's holder then
   saves it, overlay and all, at his next change to it.

   Pure over the day objects it is handed (a parsed copy, or the model being installed); it never reads storage and
   never writes a record. An ISSUED version is never handed here — it keeps everything it was issued with (D299).

   A man deleted: on every WORKING day dated on or after his `deletedFrom`, every seat he holds is emptied (flying, desk
   and extras, sim seats / passengers / extras, a ground row's name and extras, a Common Programme name and extras — the
   same roll-call as state/person-delete.ts personKeysOnDay), a ground row landed from one of his requests goes, his OIL
   switches go, and the day's working sign-offs and its saved plans lose him. Days before it keep him (D297). */
import { onCommon } from './grouprows'
import { drawnGround, nameOf, placeBack, ruledPlace, ruleOrder } from './order'
import type { Came, CamePlace } from './schema'
import { PEOPLE, whoId } from './people'
import { whoArr } from './slots'
import { dayIso } from './verid'
import { UNIT } from './unitview'
import { unitOf } from '../storage/unitid'
import { goesOnProg, INPUTS, inputOnDay, inputAtIso, inpId, inpLabel, isPersonal, inputCoversDate, dateOrd, idsOf, leadOf, onlyNamed, remarksShown, inputUnitOf } from './inputs'
import { hhmm } from './time'
import { inputProtected } from './quarantine'
import { savedRowElsewhere } from './weekstash'
import { DAYS } from './data'
import { rowsOf } from './rowids'
import { homesSig } from './roster'

const ROLES = ['cur', 'sked', 'plan', 'appr'] as const
export const trimTail = (arr: any[]) => { while (arr.length && !arr[arr.length - 1]) arr.pop() }

/* ---- a day OBJECT (a stored day, a parked plan's day, the model being installed): blanked in place, holding every index
   as the funnel does (a list keeps its positions; only trailing blanks are trimmed), and a ground row that came from one
   of `srcs` (his requests) removed with it. Returns true if anything changed. (Moved here from state/person-delete.ts,
   unchanged, so the engine's own readers can apply it — the engine may not import state/.) ---- */
export function stripPersonFromDay(d: any, id: string, srcs: Set<string>): boolean {
  if (!d || !id) return false
  let changed = false
  const blankList = (arr: any, match: (v: any) => boolean) => {
    if (!Array.isArray(arr)) return
    arr.forEach((v: any, n: number) => { if (match(v)) { arr[n] = ''; changed = true } })
    trimTail(arr)
  }
  const isHim = (v: any) => v === id
  ;(d.waves || []).forEach((w: any) => (w && w.formations || []).forEach((f: any) => (f && f.aircraft || []).forEach((a: any) => {
    for (const seat of ['p', 'w']) if (a && a[seat] === id) { a[seat] = ''; changed = true }
  })))
  ;(d.dutywaves || []).forEach((dw: any) => (dw && dw.rows || []).forEach((r: any) => {
    if (!r) return
    if (r.id === id) { r.id = ''; changed = true }
    blankList(r.more, isHim)
  }))
  Object.keys(d.sims || {}).forEach(kind => ((d.sims || {})[kind] || []).forEach((r: any) => {
    if (!r) return
    blankList(r.pax, isHim)
    for (const seat of ['p', 'w']) if (r[seat] === id) { r[seat] = ''; changed = true }
    blankList(r.more, isHim)
  }))
  if (Array.isArray(d.ground)) {
    const keep = d.ground.filter((r: any) => !(r && r.src && srcs.has(String(r.src))))
    if (keep.length !== d.ground.length) { d.ground = keep; changed = true }
    d.ground.forEach((r: any) => {
      if (!r) return
      /* …and the name box of a row that came from an input, where that row is DEAD (`kept` — the reconcile never re-makes
         it) or its input no longer holds him: a live row of an input that still holds him is left for the re-make, which
         writes the whole row from the input once the delete has taken him out of its list (Fable's read of the finished
         code, finding 2 — 12 Oct 26: his name stayed on a dead row of a SHARED input; pinned in overlay-strip.test.ts) */
      const srcHolds = () => { const inp: any = (INPUTS as any[]).find(x => x && String(inpId(x)) === String(r.src)); return !!inp && idsOf(inp).map(String).includes(String(id)) }
      if (whoId(r.who) === id && (!r.src || r.kept || !srcHolds())) { r.who = ''; changed = true }
      blankList(r.more, isHim)
    })
  }
  ;(d.allhands || []).forEach((r: any) => {
    if (!r) return
    const arr = whoArr(r); let hit = false
    arr.forEach((v: any, n: number) => { if (whoId(v) === id) { arr[n] = ''; hit = true } })
    if (hit) { trimTail(arr); r.who = arr.length > 1 ? arr : (arr[0] || ''); changed = true }
    blankList(r.more, isHim)
  })
  if (stripOilSwitches(d, id)) changed = true
  return changed
}
/* the OIL mode's per-man switches on a day (`oild.people`, keyed `<id>|<item>` — engine/oilev.ts), and the holding
   stamps and what they were tapped over, beside them (`oild.pa`, phase 6 (a); `oild.kept`) */
export function stripOilSwitches(d: any, id: string): boolean {
  const pp = d && d.oild && d.oild.people
  if (!pp || typeof pp !== 'object') return false
  let changed = false
  for (const k of Object.keys(pp)) if (k.startsWith(`${id}|`)) { delete pp[k]; if (d.oild.pa) delete d.oild.pa[k]; if (d.oild.kept) delete d.oild.kept[k]; changed = true }
  return changed
}
/* a sign-off record ({cur, sked, plan, appr}) and its bindings: his name cleared, its binding with it */
export function stripSign(sign: any, bind: any, id: string): boolean {
  if (!sign || typeof sign !== 'object') return false
  let changed = false
  for (const r of ROLES) if (sign[r] === id) { sign[r] = ''; if (bind && typeof bind === 'object') delete bind[r]; changed = true }
  return changed
}
/* his landed rows on a day: a ground row landed from one of HIS requests — the request's CURRENT holder decides, never
   the name the stored row last carried (a request handed to another man since the row was saved is that man's row, and
   stays — Astra's red team of the phase-6 plan, finding 2: the order "hand A's request to B, then delete A" must leave
   B's row); a row whose request is gone (the delete removes his requests from the cutoff) goes by the name it carries. */
export const hisLanded = (d: any, id: string) => new Set<string>(((d && d.ground) || []).filter((r: any) => {
  if (!r || !r.src) return false
  const inp: any = (INPUTS as any[]).find(x => x && String(inpId(x)) === String(r.src))
  /* HIS where he is the input's ONLY named person (step 2 (a) of the one-rule build — the plan §4.3): from an input that
     holds others he leaves the LIST (the delete's own trim) and the row is re-made without him; the row goes whole only
     where it was his alone. An old-shaped record is a one-person input, so it answers as it always did. */
  return inp ? String(onlyNamed(inp) || '') === id && idsOf(inp).length === 1 : whoId(r.who) === id
}).map((r: any) => String(r.src)))

/* ---- the deleted men, with the first day each is gone ---- */
export function deletedCutoffs(): Array<[string, string]> {
  const out: Array<[string, string]> = []
  for (const id of Object.keys(PEOPLE)) {
    const p: any = (PEOPLE as any)[id]
    if (p && p.deleted && p.deletedFrom) out.push([id, String(p.deletedFrom)])
  }
  return out
}
/* a stable signature of who is deleted from when — a memo keyed on a week's stored bytes must also key on this, or it
   serves an answer from before a delete (engine/weekstash.ts stashGroundBySrc) */
export function deletedSig(): string { return deletedCutoffs().map(([id, c]) => `${id}@${c}`).join(',') }
/* does week `v` (its Monday, dd/mm/yyyy) have a day on or after anyone's cutoff — i.e. would the overlay change anything */
export function deletedOverlayDue(v: string): boolean {
  const cuts = deletedCutoffs()
  if (!cuts.length || !v) return false
  const last = dayIso(String(v), 6)
  return cuts.some(([, c]) => last >= c)
}

/** A WEEK'S DAYS, A MAN DELETED WORKED OUT ON READ. `v` is the week's Monday (dd/mm/yyyy); `days` its seven day objects,
 *  changed in place; `book` (optional) the week's sign-offs, their bindings and its saved plans, each keyed by day
 *  index (the loaded week's SCHED.sign / SCHED.signBind / SCHED.drafts, or a saved week's sg / sb / dr). Returns true if
 *  anything changed. */
export function overlayDeletedWeek(v: string, days: any[], book?: { sign?: any; signBind?: any; drafts?: any }): boolean {
  if (!Array.isArray(days) || !deletedOverlayDue(v)) return false
  const cuts = deletedCutoffs()
  let changed = false
  for (let di = 0; di < days.length; di++) {
    const iso = dayIso(String(v), di)
    for (const [id, cut] of cuts) {
      if (iso < cut) continue
      const d = days[di]
      if (d && stripPersonFromDay(d, id, hisLanded(d, id))) changed = true
      if (book) {
        if (stripSign(book.sign && book.sign[di], book.signBind && book.signBind[di], id)) changed = true
        for (const t of ((book.drafts || {})[di] || [])) if (t) {
          if (stripPersonFromDay(t.d, id, hisLanded(t.d, id))) changed = true
          if (stripSign(t.sign, t.signBind, id)) changed = true
        }
      }
    }
  }
  return changed
}

/* ==== (c) A REQUEST'S ROW, WORKED OUT FROM THE REQUEST WHEN ITS DAY IS READ ([DB-READINESS] group A, phase 6 (c) v3 — plan
   docs/superpowers/plans/2026-09-30-db-readiness-phase6-plan.md §3 (c); data-model.md §9 rule 9).

   In the database a day is written only by the scheduler holding it (D450). A member's filing, any edit of a request, a
   delete and a hand-over therefore write the REQUEST alone; what they do to the day — the request's row made, re-made or
   taken away — is worked out HERE, on a copy, whenever a week's days come into memory: the week on screen after every
   command and at every load (state/holderbase.ts, from the day as its holder last committed it — the holder base), a saved
   week read for the cross-week checks and the peek (weekstash.ts stashDays), a week never saved (weekctx.ts bundle,
   ui/peek.ts). One body, so the person who acted, a reload and another device all see the same day. Pure: it changes only
   the day objects it is handed — never a request, a mark or a record — and writes no history line (Fable F3).
   ==== */

/* THE SIX FIELDS A REQUEST WRITES ON ITS ROW — the one body acceptInput (a scheduler's Accept, the board's "+ Inputs"), a
   landing on read and a re-made row share, so the three cannot mint a row two ways. Title is the input's NAME — its own title, else its TYPE (inpLabel; an Other USED TO read by
   its remarks), the submitter's remarks land in the row's remarks cell, `who` is the stable person id. */
/* …AND ITS PEOPLE — the row is a COPY of the input, written whole ([ALL-AVAIL-AS-MEMBER] step 2 (b), 12 Oct 26 — owner
   D755: "a row that came from an input IS the input: whoever stands on it … is in the input"; the plan
   docs/superpowers/plans/2026-10-11-one-rule-plan.md §4.3). The first to join stands in the name box, the rest under
   it in the order they joined; nobody on such a row is "the row's own" any more — a hand that puts someone there
   changes the INPUT, through its door (ui/reqdoor.ts), and the row follows by the re-make rule. `more` is written only
   where there is someone to put in it (the re-make takes the key away where there is not). The old entry mark
   (`srcg`, one row a man drawn as one) is gone: a row is a row. */
/** `year`: the year of the week the row stands in, where it is not the loaded week (viewOfWeek) — its printed "till" date
 *  takes its year from there (engine/inputs.ts tillOf, D1095) */
export function requestRowFields(inp: any, year?: number) {
  const f: any = {
    prog: inpLabel(inp).toUpperCase(),
    str: inp.allday ? '' : hhmm(inp.s), end: inp.allday ? '' : hhmm(inp.e),
    who: leadOf(inp),
    /* the remark as every screen prints it — the typed words, then "till <its last day>" from its dates (owner D948): the
       row is the schedule's copy, so its words are what the day prints, freeze with it when it is published, and read
       "1 pending" when the input is stretched or cut (D189). Its box still sends what is typed to the input alone
       (ui/reqrow.ts → setInpField, which takes the date back out). */
    rmks: remarksShown(inp, year), srcType: inp.type,
  }
  const rest = idsOf(inp).slice(1)
  if (rest.length) f.more = rest
  /* …AND THE SCHEDULER'S MARKS (step 4 of that build — owner D760: "a CX the scheduler puts on a row that came from an
     input cancels the input itself … the red box and 'information only' go with the input too"). Written as a row
     has always carried them, and only where set — the re-make takes each key away where the input has none (as it
     does `more`). So a request moved to another day arrives with them, and nothing stays behind (D468 as changed). */
  if (inp.cx) { f.cx = true; f.cxr = String(inp.cxr || '') }
  if (inp.flag) f.flag = true
  if (inp.info) f.info = true
  return f
}
/* THE SAME PEOPLE AS WENT OUT STAND IN THE ORDER THEY WENT OUT IN (the one-rule job's check, 12 Oct 26 — the Opus trial
   read, claim 6, reproduced red in state/inputcount.test.ts; owner D98: "a day that is back to what was published shows
   nothing pending"; D755: two routes to the same people give the same row). A row carries its input's people in the
   order they JOINED, and a published day compares a row's people place by place (restore.ts dayKeys). So the first to
   have joined, taken out and put back, came back LAST: the same three people on every screen — the row draws them A to
   Z — and the day read "1 pending · order changed" for good, its sign-offs fallen; a load re-made the row from the
   input and it was pending again. Where the issued day's row of the same request holds exactly the people the input
   holds now, the row is written in the ISSUED order: the day is then what went out, and reads so. `f` is changed in
   place and handed back. */
export function asIssuedOrder(f: any, issuedRow: any): any {
  if (!f || !issuedRow) return f
  const id = (v: any) => String(whoId(v) || v || '')
  const was = [issuedRow.who, ...((issuedRow.more || []) as any[])].map(id).filter(Boolean)
  const now = [f.who, ...((f.more || []) as any[])].map(id).filter(Boolean)
  if (!was.length || now.length < 2) return f
  const have = new Set(now), went = new Set(was)
  if (have.size !== now.length || went.size !== was.length) return f
  /* …AND WHERE THE PEOPLE DIFFER, THOSE WHO WENT OUT WITH THE DAY STILL STAND FIRST, IN THE ORDER THEY WENT OUT IN, AND
     WHOEVER JOINED SINCE AFTER THEM (the second re-walk, RX3-2 — the same day). Written in the issued order only while
     the people were EXACTLY the issued ones, the row fell back to the joined order the moment a fourth man was added
     after one had been taken out and put back: every puck then sat on a new place, and all four wore the hollow "goes
     out as ALn" tag where only the new man's is a change (D93, D736). Someone who LEFT closes the gap as before — the
     next man takes his place (state/inputcount.test.ts "the first person leaves"). */
  const order = [...was.filter(p => have.has(p)), ...now.filter(p => !went.has(p))]
  if (order.join('\u0000') === now.join('\u0000')) return f   // the separator as an escape, never a raw NUL byte: React Doctor reads a file holding one as binary and cannot compare it
  f.who = order[0]
  if (order.length > 1) f.more = order.slice(1); else delete f.more
  return f
}
/* the issued day's row of a request — the row the version PLACED (never one that was dead, `kept`, when it went out) */
export const issuedRowOf = (snap: any, id: any): any =>
  (((snap && snap.d && snap.d.ground) || []) as any[]).find((g: any) => g && String(g.src || '') === String(id) && !g.kept)

/* `srcv` — what a row was last made or re-made from: a short hash of those six fields. A row whose `srcv` differs from its
   request's is re-made (rule 6). *(Until 11 Oct 26 a scheduler could type in the row's own cells, which left `srcv`
   alone, so his words stood until the request itself changed — "today's relink rule". Those four cells are the
   request's now — owner D739, D740; requestOfBox below — so a typed time or remark moves the request, and with it
   `srcv`.)* Not canonical (restore.ts dayKeys never names it): it moves no digest,
   count or signature. */
export function srcvOf(inp: any, year?: number): string {
  const f = requestRowFields(inp, year)
  /* EVERYTHING the request writes, people included — and a mark of the build that made the row a whole copy (`2`), so
     every row made before it is re-made ONCE, at its first read: whoever a scheduler had put on an old request's row
     without putting him in the input comes off it then (stored demo rows only — D56; told to him, the plan's R6). */
  /* (`3`: the marks are the input's since step 4 — D760 — so a row made before it is re-made once more, and a CX, red
     box or "information only" a scheduler had put on the ROW of an old request comes off: the input never carried it.
     Stored demo rows only — D56.) */
  const s = '3|' + [f.prog, f.str, f.end, f.who, f.rmks, f.srcType].map(x => String(x ?? '')).join('|') + '|' + (f.more || []).join(',')
    + '|' + [f.cx ? 'cx:' + f.cxr : '', f.flag ? 'f' : '', f.info ? 'i' : ''].join('|')
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return (h >>> 0).toString(36)
}
/* a landing's row id — the request's own, so the row a request lands is the SAME row right after the act and after a
   reload (a random id would change at every read). Never one another row of the week already holds (the holder's dead,
   `kept` row of the same request can carry it): a second copy would be re-minted by the next command's apply-end
   (rowids.ts ensureRowIds) — inside a member's command, a change to a day he may not make (§11) */
export function landedRid(iid: string, days: any[], taken?: Set<string>, wentOut?: any, di?: number): string {
  /* NAMED BY ITS INPUT AND ITS DAY (1 Jan 27): the day it was moved from or to may hold a name of the input alone in its saved copy long after the line
     has left, and the line that came home was then another line to the count: one off and one on, on a day nobody changed. Another day never holds this
     name, and what holds it on this day is the line it takes the place of. (Month and day alone: the label of a week read with
     another year on screen carries its year, its own does not.) */
  const at = di == null ? null : days[di], on = at && /^([A-Za-z]{3}) *(\d{1,2})/.exec(String(at.dt)), own = on ? `r${iid}_${on[1]}${on[2]}` : ''
  const mine = own && !((at.ground || []) as any[]).some(g => g && String(g.rid) === own && (g.kept || String(g.src || '') !== iid)) ? own : ''
  if (mine && (!wentOut || String(wentOut) === own)) return mine
  /* …nor one a row of the days AS HANDED IN holds (`taken`): a request's row the view took away because the request moved
     to another day still sits in the holder's stored day with its id, and the holder base de-duplicates ids week-wide
     (rowids.ts ensureRowIds, first seen wins) — the landing would be re-minted at the new day's next save, and its marks
     lost with its old id (the FULL check, Fable's final read F1) */
  const held = new Set<string>(taken || [])
  for (const d of days || []) for (const g of ((d && d.ground) || [])) if (g && g.rid) held.add(String(g.rid))
  /* (the row of it that went out first: one that left and came back is that row again, never one off and one on) */
  if (wentOut && !held.has(String(wentOut))) return String(wentOut)
  if (mine) return mine
  let rid = 'r' + iid, n = 2
  while (held.has(rid)) rid = 'r' + iid + 'x' + n++
  return rid
}

/* the requests by id, without minting one (a read never writes) */
function requestsById(): Map<string, any> {
  const m = new Map<string, any>()
  for (const r of INPUTS as any[]) if (r && r.iid) m.set(String(r.iid), r)
  return m
}
/* A SQUADRON'S REQUESTS AS THEY LAND — each judged on its OWN FIRST DAY, the day a request lands on (the reshape plan
   §3.2 A-iii, Fable F4: "a body that writes never iterates the touches list"). One input across a man's move is two
   squadrons'; a writer run over every input touching a squadron, from each squadron's load, would undo the other's
   accepted mark. So the landing below, the cheap landing test and the holder's accepted-mark pass (state/holderbase.ts)
   keep today's answer — inputsFor(unit) with no day was its first day — under its new name, inputOnDay on that day.
   An input with no readable first day lands nowhere, as before (its day is never found). */
export function landingRequests(unit: string): any[] {
  return (INPUTS as any[]).filter((r: any) => { const d = r ? inputAtIso(r.date, r.yr) : undefined; return !!d && inputOnDay(r, unit, d) })
}
/* Can the version's row belong to this input after filing is restored? This is about type and dates.
   Rejection and the arrival number are checked separately for every working row. */
export const rowMayStand = (r: any, dt: any): boolean => !!r && (isPersonal(r.type) || goesOnProg(r)) && r.acc !== 'u' && inputCoversDate(r, dt)
/* A rejection owns no row (D4781).
   Only an eligible input may match by number, including an unnumbered seed pair.
   NEW is a placement by the command in progress. The command replaces it before saving. */
const offProgramme = (r: any): boolean => r.acc === 'r'
export const wearsNumber = (row: any, r: any): boolean =>
  !!r && !offProgramme(r) && (row.arr === NEW || (row.arr || '') === (r.came?.t || ''))

/* A resolved day, including an issued one. The frozen input has no arrival number. Never apply
   the live arrival test to it or it can report a conflict with its own row. */
export function standingRow(row: any, r: any, dt: any): boolean {
  if (!row || !row.src || !r) return false
  if (inputProtected(r)) return true
  return rowMayStand(r, dt)
}

/** Raw saved days may still contain departed rows. Only this input's current arrival can claim one. */
export const ownsRow = (row: any, r: any, dt: any): boolean =>
  standingRow(row, r, dt) && (inputProtected(r) || wearsNumber(row, r))

/* THE REQUEST'S STANDING ROW ON ONE DAY — the row that is its row there, or undefined. Never a dead `kept` row (the holder's
   version row on a day its request cannot stand on — D363), which can sit in the same week as the request's real row once
   the request has come back to another day: every lookup that ACTS on "the request's row" (Accept's one-row guard, ✕, the
   OIL evidence, a plan's leave-out) asks this, never the first row carrying its id (Astra's round-3 read, finding 1: the
   OIL evidence found the dead row, cancelled, first and credited nothing for the live one). `r`: the request, when the caller
   has it (found by id otherwise). */
export function standsOn(d: any, id: any, r?: any): any {
  const want = String(id || '')
  if (!want || !d) return undefined
  const req = r !== undefined ? r : (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === want)
  return ((d.ground || []) as any[]).find((g: any) => g && String(g.src || '') === want && standingRow(g, req, d.dt))
}

/* THE FOUR BOXES OF ITS ROW THAT ARE THE REQUEST'S (owner D739, D740 — 10 Oct 26: "a time or a remark the scheduler types
   on a request's row changes the request itself"; the plan docs/superpowers/plans/2026-10-10-group-input-one-row-plan.md
   §4.4). The row's name, its two times and its remark are what the request writes on it (requestRowFields) — so a hand
   that types there is changing the REQUEST, and the row follows by the re-make rule. `requestOfBox` answers, for one
   row of one day, WHOSE they are: the request, when this is its standing row and the request can be changed from the
   schedule — else null, and the boxes are the row's own, written as any ground row's are: a row nobody filed, a dead
   `kept` row (D363), a row whose request is gone, and a read-only request's. ONE predicate for the door that
   sends the typing to the request (ui/reqrow.ts) and the belt that refuses a raw write (slots.ts txtSet), so the two
   cannot disagree about a row. ITS PEOPLE ARE THE REQUEST'S TOO since the one-rule build (owner D755; the plan
   2026-10-11-one-rule-plan.md §4.4): the same predicate answers for the door a hand on a puck asks (ui/reqdoor.ts)
   and the belt behind it (slots.ts inputSeatBar). Its CX, red box and "information only" are the request's too since
   step 4 of that build (owner D760; ui/reqdoor.ts rowMark) — the row carries a COPY of them, written by
   requestRowFields above — so nothing on such a row is the row's own. */
export const REQ_BOX = /^(prog|str|end|rmks)$/
export function requestOfBox(d: any, row: any): any {
  if (!d || !row || !row.src || row.kept) return null
  const id = String(row.src)
  const r = (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === id)
  if (!r || r.acc === 'r' || inputProtected(r)) return null
  return standsOn(d, id, r) === row ? r : null
}
export type ViewDayInfo = {
  /* the request rows differ from the day handed in (a row made, re-made or taken away — not the deleted strip) */
  reqChanged: boolean
  /* rows taken away, with why: the request gone, retyped to a kind that never goes on the programme, no longer covering
     the day, filed under Unavailable, or a second row for one request */
  gone: Array<{ src: string; why: 'gone' | 'type' | 'cover' | 'u' | 'dup' | 'left' }>
  /* a re-made row whose new holder stood among its extras — blanked there (D271) */
  blanked: Array<{ src: string; who: string }>
  landed: string[]
}
export type ViewCtx = {
  /* this is the week on screen being worked out (its DAYS are the result), not another week read */
  loaded: boolean
  /* a PUBLISHED day's current issued version (its snapshot: `d` the day, `fil` the filings), else null */
  issued: (di: number) => any
  /* the book to strip a deleted man from (the week on screen's sign-offs and plans) */
  book?: { sign?: any; signBind?: any; drafts?: any }
  /* the year of the week's Monday — set by viewOfWeek: its rows print their "till" date in their own week's year */
  year?: number
}

/** Does this input have a working line on these days? Also used with the saved days before a change. */
export const lineOn = (days: any[], id: string, r: any): boolean =>
  !!r && (days || []).some((d: any) => ((d && d.ground) || []).some((g: any) => g && String(g.src || '') === id && ownsRow(g, r, d.dt)))

/* ---- reconcile: each row with `src`, against its request (plan §3 (c) rules 1–7) ---- */
function reconcileRequestRows(days: any[], info: ViewDayInfo[], ctx: ViewCtx, saved: any[][], unit: string): Map<any, any>[] {
  const reqs = requestsById()
  const first = new Set<string>()                         // rule 7: the first standing row per request, in day order
  const sent = days.map(() => new Map<any, any>())        // each day's rows that go to another place, with each as it was saved (placeRows)
  /* does its line stand somewhere, by its number: on a day handed in (as they came in, before any is changed), on the week on screen where another of its
     squadron's is read, or in another saved week of that squadron (unreadable fails closed, as the landing does) */
  const lined = new Map<string, boolean>()
  const hasLine = (id: string, r: any): boolean => {
    if (!lined.has(id)) lined.set(id, lineOn(saved.map((ground, j) => ({ ground, dt: days[j] && days[j].dt })), id, r) || (!ctx.loaded && unit === UNIT && lineOn(DAYS as any[], id, r)) || savedRowElsewhere(id, r, unit) !== null)
    return lined.get(id)!
  }
  days.forEach((d: any, di: number) => {
    if (!d || !Array.isArray(d.ground) || !d.ground.some((g: any) => g && g.src)) return
    const keep: any[] = []
    for (const [ri, row] of d.ground.entries()) {
      if (!row || !row.src) { keep.push(row); continue }
      const id = String(row.src), r = reqs.get(id), old = saved[di]![ri]
      if (r && inputProtected(r)) { keep.push(row); first.add(id); continue }   // a read-only request: left as it is
      const may = rowMayStand(r, d.dt)
      /* 3. kept: while its request is gone or cannot stand here, the holder's version choice stands (a dead row); once
         the request can stand here again the row is its row again — the flag clears in the view (the stored row keeps
         it until the holder next saves the day) */
      if (row.kept) {
        if (!may || offProgramme(r)) { keep.push(row); continue }
        delete row.kept                                   // not canonical: no mark rebuilt for it
      }
      if (!r) { info[di].gone.push({ src: id, why: 'gone' }); info[di].reqChanged = true; continue }            // 1.
      if (!may) {                                                                                                  // 2.
        info[di].gone.push({ src: id, why: !(isPersonal(r.type) || goesOnProg(r)) ? 'type' : r.acc === 'u' ? 'u' : 'cover' }); info[di].reqChanged = true; continue
      }
      if (offProgramme(r)) { info[di].gone.push({ src: id, why: 'left' }); info[di].reqChanged = true; continue }
      /* A ROW THAT DOES NOT WEAR ITS INPUT'S NUMBER IS OF A LINE THAT LEFT THIS DAY (wearsNumber, above; D4882), on whichever day it is. It is not the
         input's line, so it claims nothing: it goes. ONE CASE KEEPS THE ROW ITSELF: on the day the input starts, where the input has no line anywhere
         and so comes here now, the same row (its id, its marks) is sent to its time with the new number, so that nothing reads as one row off and one
         on. (Until 31 Dec 26 the number was asked on the first day alone: a row left behind on another day the input covered counted as its line, so
         a meeting moved away and stretched back over the day jumped to its old dragged place: the plan's reader, find 2.) */
      const t = r.came?.t
      if (row.arr === NEW) { if (t) row.arr = t; else delete row.arr }
      let anew = false
      if (!wearsNumber(row, r)) {
        anew = !first.has(id) && dateOrd(r.date, r.yr) === dateOrd(d.dt) && !hasLine(id, r)
        if (!anew) { info[di].gone.push({ src: id, why: 'left' }); info[di].reqChanged = true; continue }
      }
      if (first.has(id)) { info[di].gone.push({ src: id, why: 'dup' }); info[di].reqChanged = true; continue }     // 7.
      first.add(id)
      keep.push(row)
      if (anew) { if (t) row.arr = t; else delete row.arr; sent[di].set(row, old); info[di].reqChanged = true }
      const sv = srcvOf(r, ctx.year)
      /* (the same people as went out, in the order they went out in — asIssuedOrder, above) */
      const f: any = asIssuedOrder(requestRowFields(r, ctx.year), issuedRowOf(ctx.issued(di), id))
      const shows = (x: any) => JSON.stringify([x.prog, x.str, x.end, whoId(x.who) || x.who || '', x.rmks, x.srcType, (x.more || []).map((v: any) => whoId(v) || v || '').filter(Boolean), !!x.cx, x.cx ? String(x.cxr || '') : '', !!x.flag, !!x.info])
      /* LEFT ALONE ONLY WHERE IT IS WHAT THE REQUEST WRITES — its "made from" mark AND the row itself (the one-rule job's
         check, 12 Oct 26 — the Opus trial read, claim 11, reproduced red in state/reqorphan.test.ts). The mark alone was
         trusted: while a request reads "taken off" and its own row stands again (a saved plan switched in), the row is
         nobody's input's and a man dropped on it is a plain write; Accept then adopted the row, its mark still matched,
         and the schedule showed a man the input, the Inputs calendar and OIL did not hold — until the input next
         changed and dropped him without a word. */
      if (row.srcv === sv && shows(row) === shows(f)) continue
      /* 5 + 6. RE-MADE IN PLACE, WHOLE (step 2 (b) of the one-rule build — the plan §4.3): its id and its place in the
         list are kept; everything the request writes — its name, times, remark, EVERYONE on it, and since step 4 the
         marks a scheduler makes (CX with its reason, red box, information only — D760) — is written over the stored row. So a person the holder's stored
         day still carries under the row, after he was put in the input or taken out of it, cannot show twice or
         linger: the re-make owns the row's people. A row with no hash at all (made before hashes) is re-made too.
         `reqChanged` only where something a reader sees moved — a row re-made to the very same words is no change. */
      const was = shows(row)
      if (!f.more) delete row.more
      if (!f.cx) { delete row.cx; delete row.cxr }
      if (!f.flag) delete row.flag
      if (!f.info) delete row.info
      delete row.srcg
      Object.assign(row, f); row.srcv = sv
      if (shows(row) !== was) info[di].reqChanged = true
      /* (its place too, whatever start it has now: D4882. Only one that goes on to the Common Programme or comes off it is asked where it goes) */
      if (sentAnew(old, row)) { sent[di].set(row, old); info[di].reqChanged = true }
    }
    if (keep.length !== d.ground.length) d.ground = keep
  })
  return sent
}

/* ---- WHERE AN INPUT'S ROW GOES AS IT COMES TO THE GROUND PROGRAMME (owner, D4882) — ONE BODY, comeTo, for the three doors that put one there: a
   scheduler's Accept (placeRequestRow), the working-out (viewOfWeek) and a plan's sheet brought level with the live day (drafts.ts levelGround).
   AT ITS TIME, by the lines that stand there and no others, the first time or again (order.ts ruledPlace); from then on it stands where it is. No
   place is kept for a line that has left. ONE THING IS REMEMBERED, and only of a line that is on: an input a member files or moves saves no day
   (D1751), so its row is worked out at every read, and it is put each time between the lines it came between (Input.came), or a new time given it
   before the day is saved would move it. Once the day is saved its row is in the list. ---- */
/** An Accept's newly placed row, till the command ends and its arrival is numbered (state/sched-commit.ts keepCame) */
export const NEW = 'new'
const inputOf = (id: any): any => (INPUTS as any[]).find((r: any) => r && String(r.iid || '') === String(id))
function comeTo(d: any, row: any, came?: CamePlace | null): number {
  const list: any[] = d.ground = d.ground || []
  const at = onCommon(row) ? list.length : (came ? placeBack(list, came) : null) ?? ruledPlace(list, row)
  list.splice(at, 0, row)
  return at
}
export const placeRequestRow = (d: any, row: any): number => comeTo(d, row)
/** THE ROWS THAT COME TO THE GROUND PROGRAMME OF `d`: `sent`, those it holds that go to another place (one that goes on to the Common Programme keeps
 *  its stored place: nothing on screen asks for another), and `come`, those it has not. Each sees the ones that arrived before it. `asCame`: beside
 *  the lines they came between, if they are here.
 *  `asCame` a plan's id: on that plan's sheet, beside the lines they came between THERE (Came.plans), for the arrival the row wears. */
export function placeRows(d: any, sent: Iterable<any>, come: any[] = [], asCame: boolean | string = false): void {
  const off = new Set([...sent].filter(row => !onCommon(row)))
  if (off.size) d.ground = d.ground.filter((x: any) => !off.has(x))
  const first = (a: any, b: any) => (a.arr && b.arr ? (a.arr < b.arr ? -1 : a.arr > b.arr ? 1 : 0) : a.arr ? -1 : b.arr ? 1 : 0) || ruleOrder(a, b)
  const where = (row: any): CamePlace | null | undefined => {
    const came: Came | undefined = asCame ? inputOf(row.src)?.came : undefined
    return typeof asCame === 'string' ? (came && came.t === row.arr ? came.plans?.[asCame] : null) : came
  }
  for (const row of [...off, ...come].sort(first)) comeTo(d, row, where(row))
}
/** An input's arrival, numbered `t`, on `d` (dayNow's copy, which takes its row so that the next to arrive finds it there); and on `sheets`, each plan
 *  of that day that is parked, by its id, as it would read were it picked at this moment (drafts.ts parkedAsNow), which take its row the same way. THE
 *  PLACE ON EVERY SHEET IS WORKED OUT HERE, AT THE ONE MOMENT WHEN ALL IT HANGS ON IS KNOWN: the lines that stand on each sheet and the time each has
 *  now. A time given later, to it or to another, is never asked again (D4882). */
export function arrives(r: any, d: any, t: string, sheets: Record<string, any> = {}): Came {
  const id = String(inpId(r)), row = { ...requestRowFields(r), src: id, arr: t }, own = (g: any): boolean => !!g && !g.kept && String(g.src || '') === id
  if (!d || onCommon(row)) return { t, over: [], under: [] }
  const into = (day: any): CamePlace => {
    const stands = day.ground.find((g: any) => own(g) && !onCommon(g))   // (put there by the same press, an Accept: that place)
    if (stands) stands.arr = t
    else { day.ground = day.ground.filter((g: any) => !own(g)); comeTo(day, { ...row }) }
    const rows = drawnGround(day).map(x => x.row), k = rows.findIndex(own), names = (part: any[]) => part.map(nameOf).filter(Boolean)
    return { over: names(rows.slice(0, k)), under: names(rows.slice(k + 1)) }
  }
  const plans: Record<string, CamePlace> = {}
  for (const [plan, day] of Object.entries(sheets)) if (day && Array.isArray(day.ground)) plans[plan] = into(day)
  return { t, ...into(d), ...(Object.keys(plans).length > 0 && { plans }) }
}
/** a day as an arrival finds it: a copy of its list, each input's line as its input now is, less those whose input is off the day (they left in the same
 *  command) */
export function dayNow(day: any): any {
  if (!day) return day
  const now = (g: any) => { if (!g) return []; if (!g.src || g.kept) return [g]; const x = inputOf(g.src); return standingRow(g, x, day.dt) ? [{ ...g, more: undefined, ...requestRowFields(x) }] : [] }
  return { ground: ((day.ground || []) as any[]).flatMap(now) }
}
/** A template put on: the inputs of the day go by the times it then shows, not beside the lines they once came between. This squadron's alone: the other's
 *  stand on a day of their own, which nobody touched, and its inputs are not this day's holder's to write */
export function forgetPlaces(dt: any): void {
  for (const r of INPUTS as any[]) if (r?.came && (r.came.over.length || r.came.under.length) && dateOrd(r.date, r.yr) === dateOrd(dt) && (inputUnitOf(r) || UNIT) === UNIT) r.came = { t: r.came.t, over: [], under: [], ...(r.came.plans && { plans: r.came.plans }) }   // (the plans that were parked keep theirs: no template touched them)
}
/** does the row go on to the Common Programme, or come off it */
export const sentAnew = (was: any, now: any): boolean => onCommon(was) !== onCommon(now)

/* ---- land: an activity request with no row standing anywhere goes on its START day, if that day is in this week ---- */
function landRequests(days: any[], ctx: ViewCtx, info: ViewDayInfo[], taken?: Set<string>, unit: string = UNIT): any[][] {
  const come: any[][] = days.map(() => [])
  const ordOf = days.map((d: any) => (d && d.dt != null ? dateOrd(d.dt) : null))
  const reqs = requestsById()
  /* (its LINE: a row that wears another number than its input's is of a line that left, and holds no landing back — wearsNumber) */
  const stands = (ds: any[], id: string) => lineOn(ds, id, reqs.get(id))
  /* OLDEST FIRST: a filing goes to the FRONT of the request list, so the list read backwards lands each request after the
     ones filed before it — a row never moves down a line because someone else filed (the board's "nothing re-orders
     itself", 10 Aug 26; the build before (c) appended each landing at its filing). Found by the FULL check's walk. */
  /* ONLY THIS WEEK'S UNIT'S REQUESTS LAND ON IT (multi-squadron step 3): a 149 member's filing never stands on 142's
     day — judged on the request's own first day, the day it lands on (landingRequests, above) */
  const mine = landingRequests(unit)
  for (let i = mine.length - 1; i >= 0; i--) {
    const r = mine[i]
    if (!r || !r.iid || !goesOnProg(r) || offProgramme(r) || r.acc === 'u' || inputProtected(r)) continue
    const s0 = dateOrd(r.date, r.yr)
    if (s0 == null) continue
    const di = ordOf.indexOf(s0)
    if (di < 0) continue
    const id = String(r.iid)
    if (stands(days, id) || come.some(rows => rows.some(x => x.src === id))) continue
    /* a week read that is not on screen: the loaded week's own rows stand too, where it is this squadron's */
    if (!ctx.loaded && unit === UNIT && stands(DAYS as any[], id)) continue
    /* …and every other saved week's of THIS week's squadron, whichever is in view (the finder never lands, so this cannot
       recurse); unreadable fails closed */
    if (savedRowElsewhere(id, r, unit) !== null) continue
    /* The issue supplies identity and people order, never a veto on a fresh arrival. An input with no number (an older save's) keeps the old default: its
       day went out with it and holds it no more, so it is not landed again. */
    const snap = ctx.issued(di), out = issuedRowOf(snap, id), t = r.came?.t
    if (out && !t) continue
    come[di]!.push({ ...asIssuedOrder(requestRowFields(r, ctx.year), out), src: id, srcv: srcvOf(r, ctx.year), ...(t && { arr: t }), rid: landedRid(id, days, taken, out?.rid, di) })
    info[di].landed.push(id); info[di].reqChanged = true
  }
  return come
}

/** A WEEK'S DAYS WITH THEIR REQUEST ROWS WORKED OUT — (i) reconcile, (ii) the deleted men stripped (d), (iii) land. `v` is
 *  the week's Monday (dd/mm/yyyy), `days` its seven day objects (a COPY — changed in place). Returns what changed per day. */
export function viewOfWeek(v: string, days: any[], ctx: ViewCtx): ViewDayInfo[] {
  const info: ViewDayInfo[] = (days || []).map(() => ({ reqChanged: false, gone: [], blanked: [], landed: [] }))
  if (!Array.isArray(days)) return info
  const taken = new Set<string>()
  for (const d of days) for (const r of rowsOf(d || {})) if (r && r.rid) taken.add(String(r.rid))
  /* every row is written in its OWN week's year (D1095 — the fresh read's F1, 20 Oct 26): a week read while another is on
     screen comes out as it does when it is loaded itself */
  const own = { ...ctx, year: +String(v).split('/')[2] || undefined }
  const saved = days.map((d: any) => (d && Array.isArray(d.ground) ? d.ground.map((g: any) => (g && g.src ? { ...g, ...(g.more && { more: [...g.more] }) } : g)) : []))
  const unit = unitOf(String(v)) ?? UNIT
  const sent = reconcileRequestRows(days, info, own, saved, unit)
  overlayDeletedWeek(String(v), days, ctx.book)
  const come = landRequests(days, own, info, taken, unit)
  /* (a row to be sent to its time that a deletion has taken off the day since is not put back: its input lands as any other, once) */
  days.forEach((day, di) => { if (day && (sent[di]!.size || come[di]!.length)) placeRows(day, [...sent[di]!.keys()].filter(row => day.ground.includes(row)), come[di], true) })
  return info
}
/* would a week read need the view's landing — some activity request, not taken off or filed, starts on one of its days.
   A cheap test so a never-saved week with nothing to land keeps its cached seed (weekctx.ts bundle). */
export function landingDue(v: string): boolean {
  const lo = +dayIso(String(v), 0).replace(/-/g, ''), hi = +dayIso(String(v), 6).replace(/-/g, '')
  for (const r of landingRequests(unitOf(String(v)) ?? UNIT)) {
    if (!r || !goesOnProg(r) || offProgramme(r) || r.acc === 'u') continue
    const s0 = dateOrd(r.date, r.yr)
    if (s0 != null && s0 >= lo && s0 <= hi) return true
  }
  return false
}
/* the activity requests' signature — what a memo of a week's worked-out rows must also key on (the peek) */
export function requestsSig(): string {
  let s = ''
  for (const r of INPUTS as any[]) if (r && (isPersonal(r.type) || r.odGround)) s += `${r.iid}|${r.acc || ''}|${r.odGround ? 'o' : ''}|${r.date}|${r.endDate || ''}|${r.yr || ''}|${srcvOf(r)}|${r.came?.t || ''};`
  return s
}
/* the loaded week's ground rows, by the request each came from (`src`) — a request with a row there lands nowhere else in its own squadron's weeks
   (weekstash.ts savedRowElsewhere), so a memo of another week's worked-out rows keys on it too: the peek (ui/peek.ts), and the
   SANS reminder's weeks held (leavewar/sansunfiled.ts — moved here from the peek, round 2 of the reads of f73602f9f) */
/* ONLY THE ROWS A REQUEST LANDED (round 3 of the reads of the SANS words — the Opus read's O3-2): every row once wrote an
   entry, an empty one where no request made it, so a plain briefing row added to or taken off the week on screen changed
   the signature though no request's row had moved — and every memo keyed on it was thrown away (the SANS reminder read
   all its held weeks again: about 150 ms over 40 of them). A row nobody filed lands nothing anywhere; the day each
   request's row stands on is still kept (the `/`), since a row stands by its day (standingRow). */
// any: a day of the engine's week is untyped (a verbatim port, src/engine/data.ts)
export function loadedSrcSig(): string { return DAYS.map((d: any) => ((d && d.ground) || []).map((g: any) => (g && g.src) || '').filter(Boolean).join(',')).join('/') }
/* EVERYTHING A WEEK'S WORKED-OUT ROWS ARE READ FROM BESIDE ITS OWN SAVED COPY, AS ONE SIGNATURE (round 3 — Astra's F2: "a
   shared overlay dependency signature"): the men deleted, the requests, the loaded week's request rows — and each man's
   home squadron by date, which decides whose week a request lands on (landingRequests → engine/inputs.ts inputOnDay). The
   SANS reminder's weeks held kept the first three and not the fourth, so a man moved to another squadron from a date went
   on being named on his old squadron's days past it. A reader that keeps a week's reading keys on this, so the next
   thing the landing comes to read is added here once, for all of them. */
export function landingSig(): string { return `${deletedSig()}|${requestsSig()}|${loadedSrcSig()}|${homesSig()}` }
