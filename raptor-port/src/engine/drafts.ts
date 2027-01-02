import { DAYS } from './data'
import { noteMatch } from './units'
import { SCHED, dayApproved, approvedDays, verLabel, dayCurVer, daySnapOf, deletionKey, moveKey, trackStructuralAdd, protectedWeek, rowsLeftOut, dayPendingItems } from './publish'
import { inputProtected } from './quarantine'
import { isOD, INPUTS, inputsOnDay, inputCoversDate, inpId, inpLabel, goneRequestName, idsOf } from './inputs'
import { UNIT } from './unitview'
import { PEOPLE, whoId } from './people'
import { dayKeys } from './restore'
import { keyDay } from './keys'
import { drawnGround } from './order'
import { parseHM } from './time'
import { HOOKS } from './hooks'
import { ridKey, posKey, rowsOf, ensureRowIds } from './rowids'
import { isoDayWords } from './weekstash'
import { requestRowFields, standingRow, standsOn, placeRows, sentAnew } from './overlay'
import { onCommon, rowPeopleDrawn } from './grouprows'
import { CURWEEK } from './waves'
import { dayIso, verSeq } from './verid'
import { elogTicket } from './editlog'

/* PER-DAY ALTERNATE DRAFTS (owner ask, 15 Aug 26 — "allow me to duplicate the
   current day's schedule and edit over it… if one variable change, they can
   select Draft 2… it is not limited to just three").

   A draft is an ALTERNATE CONTENT BLOB for one day, made before that day is
   published. The live DAYS[di] IS the working copy of the SELECTED draft —
   there is no shadow copy being edited somewhere else. Switching drafts stows
   the live day back into the selected entry's blob, then loads the other blob
   in as the live day. Publishing needs no change at all: setDayApproved
   publishes whatever is live, which is by construction the selected draft —
   that is the whole point of the shape.

   State rides SCHED (engine/publish.ts) rather than a module of its own:
     SCHED.drafts   — {di: [{id, name, d, sign?, signBind?}]}  the day's blobs
                      (sign/signBind ride the blob since 15 Sep 26 — each plan owns
                      its four sign-offs, item 1a)
     SCHED.curDraft — {di: id}                which entry the live day IS
   so it serializes with undo exactly like the AL records do —
   state/history.ts's histSnap/histApply carry both fields explicitly. Like
   the AL list, none of it persists past the session.

   A blob `d` is a deep clone of the WHOLE day object (daySnap's JSON idiom) —
   content only, never a changes slice: a draft is pre-publish by definition,
   so there are no issued marks that could belong to it. The logic lives here,
   not in publish.ts, so that file's verbatim body stays lean; publish.ts's own
   daySnapOf gained the one 'd:<id>' resolution branch (the preview machinery
   reads snapshots only through it), and everything else imports from there. */

export const MAX_DRAFT_NAME = 24

const clone = (o: any) => JSON.parse(JSON.stringify(o))
/* A DAY COMING BACK ONTO THE WORKING COPY NEVER CARRIES FROZEN OIL EVIDENCE
   ([OIL-AUTO-REMOVE] §9.3). `daySnap` attaches the block to the issued day copy,
   so a recovery or a plan swap that clones a snapshot would install a projection
   of the inputs AS THEY WERE — stale OIL, silently, because the credit pass
   reads a present block in preference to deriving one. The live day stores only
   the DECISIONS (`oild`, ordinary content that must survive the clone) and
   re-derives everything else on read. */
const liveDay = (d: any) => { const nd = clone(d); delete nd.oilev; return nd }

/* PER-PLAN SIGN-OFFS (owner, 15 Sep 26 — item 1a): a plan is an alternate VERSION
   of the day and owns its four sign-offs. draftDup/draftSelect stow and load the
   day's sign state on the plan blob alongside its content, so signing Plan B never
   bleeds onto Plan A. Cloned so a stowed blob never shares the object SCHED.sign[di]
   keeps mutating; signBind rides too so validity survives the round trip (a plan-rev
   mismatch alone invalidates a signature — engine/signbind). schedFields already
   serializes sg+sb, so undo/stash carry a plan's sign the same way. */
const signSnap = (di: number) => ({
  sign: clone((SCHED.sign || {})[di] || { cur: '', sked: '', plan: '', appr: '' }),
  signBind: clone((SCHED.signBind || {})[di] || {}),
})
/* A PLAN'S PARKING, STAMPED ON IT (engine/waiting.ts DayDid; state/changelines.ts plansIn; D99): a ticket, under which the history
   keeps who had built the plan as it was parked, and the issue the day stood at then (-1 not out, 0 the Original, n ALn). So when the
   plan is put in again "To go out" can tell one parked before the day went out as it now stands (all it differs by stood on it then:
   whoever puts it in is named) from one parked since (only the record under its ticket can say who built it; none, and nobody is
   named). Set wherever the live day is stowed into a plan, and nowhere else; it rides the plan through Undo, a reload and the week. */
const parkedNow = (di: number): [ticket: string, issue: number] => {
  const ver = dayApproved(di) ? dayCurVer(di) : null
  return [elogTicket(), ver == null ? -1 : verSeq(String(ver))]
}

/* A content-preserving plan transition (a duplicate, or a delete down to one) changes
   only a signature binding's plan-REVISION (currentBind.rev = SCHED.curDraft[di]), not
   the content it signed. Without this, duplicating or collapsing a SIGNED day would
   silently blank its sign-offs (Codex PSF-002 / Fable #1): the copied binding still
   names the old plan revision and fails the rev check. Re-stamp a binding's rev from
   `from` to `to` ONLY when it currently reads `from` — dg/iso/base are still checked,
   so this can never revive a signature the content or issued base has moved out from
   under, it only carries an IDENTICAL-content signature onto its new plan id. */
const restampRev = (bind: any, from: any, to: any) => {
  if (!bind) return
  for (const r of Object.keys(bind)) { if (bind[r] && bind[r].rev === from) bind[r].rev = to }
}

/* ONE REQUEST, ONE ROW (owner, D175, 25 Sep 26): the requests whose row the last plan switch LEFT OUT because that request
   already stands on another loaded day (publish.ts rowsLeftOut), with whose it is, what, and those days' names; and, of a
   switch or a load, the deleted men stripped. Read by both doors' messages right after the replacement, through
   rowsLeftSentences. What a load leaves out is in its box instead (versionInputs, below; ui/leftout.ts). */
export let ROWSLEFT: Array<{ id: string, who: string, what: string, days: string[], dead?: boolean, unknown?: boolean }> = []
const leftWords = (x: ReturnType<typeof rowsLeftOut>[number]): (typeof ROWSLEFT)[number] => {
    /* named from the request; from the row itself if the request is gone (the row carries whose and what — the
       pending list's own fallback, D114-2) */
    const inp: any = INPUTS.find((i: any) => inpId(i) === x.id), r: any = x.row || {}
    const csOf = (pid: any) => (pid && (PEOPLE as any)[pid] ? (PEOPLE as any)[pid].cs : String(pid || ''))
    const who = inp ? idsOf(inp).map(csOf).join(', ') : csOf(r.who)
    const what = inp ? inpLabel(inp) : (goneRequestName(r) || 'A request')
    /* a row whose request stands on ANOTHER week names that day ([REQ-ORPHAN-ROW], 28 Sep 26 — "on Sun 19 Jul's programme") */
    /* …and one whose request covers a saved week that cannot be read is left out on that unknown, and says so (Astra's
       final read #1) — never an empty day name */
    if (x.away === 'unreadable') return { id: x.id, who, what, days: [], unknown: true }
    return { id: x.id, who, what, days: x.away ? [isoDayWords(x.away)] : x.days.map(dj => String((DAYS[dj] || {}).dow || '')) }
}
/* …and a DELETED man is never put back on a day from his cutoff ([POST-OUT-OUTCOMES], D297): stripped from the
   incoming day, and the same message says so */
const deletedLeft = (di: number, nd: any): typeof ROWSLEFT => HOOKS.stripDeleted(di, nd).map((cs: string) => ({ id: 'dead:' + cs, who: cs, what: '', days: [], dead: true }))
/* AN INPUT'S ROW GOES BY THE INPUT, NEVER BY THE PLAN (owner, D4781, D4783, 29 Dec 26). Whether a meeting or any other input is on the
   programme is the input's own, one answer for the whole day; a plan is its scheduler's own rows, boxes and lines. So every plan takes the
   live day's answer: out of it goes every row of an input that is deleted, rejected, under Unavailable or no longer on this day (`on`: the
   inputs that have a row on the day as it stands), and into it comes the row, as it stands on the live day and under the same id, of every
   input on the programme that the plan has no row for. Before this, a plan parked while a meeting was on brought it back after it was
   rejected or deleted, and one parked before it was filed took it off a published day. A read-only input (quarantine.ts) stays as the live
   day has it, whatever its filing says. A LOAD GOES THE SAME WAY (his "Yes" of 1 Jan 27): the version's sheet takes the live day's answer, on a copy, so
   no load puts an input on a day or takes one off, there or on any other (loadVersionToWorkingCopy, below).

   EVERY PLAN IS A WHOLE SHEET, THE ORDER OF ITS ROWS WITH IT, AND A PICK PUTS THE SHEET DOWN AS IT STANDS (the owner's design, D4785).
   WHAT CHANGED OF THE INPUTS IS WRITTEN ON EVERY OTHER SHEET AT ONE MOMENT: AS THE LIVE DAY IS LEFT (levelPlans), all of them together, from
   the live day as it then stands. Not at each press: most presses that change an input write no day at all (the rows are worked out after
   them, state/holderbase.ts), an Undo of one would have to find its way back onto every sheet, and a template takes
   rows off the live day and lands them again within one press. Till the day is left nobody has the other sheets but the look, which works
   out the very same (dayFromPlan). So a plan left and come back to, by any road, is the very day it was, and nothing is asked again until
   somebody changes something. */
const inputRows = (d: any): Map<string, any> => {
  const on = new Map<string, any>()
  for (const g of ((d && d.ground) || [])) {
    if (!g || !g.src || on.has(String(g.src))) continue
    const r = inputOf(g.src)
    if (r && (inputProtected(r) || (!g.kept && r.acc !== 'r' && standingRow(g, r, d.dt)))) on.set(String(g.src), g)
  }
  return on
}
const inputOf = (id: any): any => (INPUTS as any[]).find((i: any) => i && String(i.iid || '') === String(id))
/* THE GROUND PROGRAMME OF A SHEET, LEVEL WITH THE LIVE DAY (D4785, D4882): its own lines and its own order, not one of them moved. An input's row
   there takes the live row's words at the place it has, its new time too. One whose input is off the day goes. One the sheet has not, or has from
   before its input left and came back (the numbers differ: schema.ts Came), comes in at the place it was given on this sheet as it came (D5000). Nothing is asked of another plan's order.
   `asOut`: a published version's sheet, loaded. Its order is a record of the day, and the load brings it back whole (D4885, D98): an input that is on
   goes where the version has it, though it left and came back since; only one the version has not goes to its time. */
function levelGround(on: Map<string, any>, plan: any, asOut = false, id = ''): any {
  const had = new Set<string>(), come: any[] = [], day = { ...plan, ground: [] as any[] }
  for (const g of plan.ground || []) {
    const id = g.src && String(g.src)
    if (!id) { day.ground.push(g); continue }
    if (!on.has(id) || had.has(id)) continue
    const row = clone(on.get(id)); had.add(id)
    if ((sentAnew(g, row) || (!asOut && g.arr !== row.arr)) && !onCommon(row)) come.push(row)
    else day.ground.push(row)
  }
  /* WHERE ONE THAT COMES GOES. ON A PLAN (`id`): where it was given its place on this very sheet the moment it came (Came.plans, kept on the input:
     overlay.ts arrives), for the input came to the day, so to every plan of it, then; only the writing waited till the live day was left (D4785). So
     a time given since, to it or to another, moves no line here, as it moved none on the live day (D5000, D4882). Where no place was kept (an older save):
     by the times of today. A VERSION LOADED (`asOut`): it is a record, no sheet of the day, and the input never came to it. It comes onto that list
     at the load, so by the times of today, its own and the other inputs' (D4885). */
  placeRows(day, [], [...come, ...[...on.values()].filter((x: any) => !had.has(String(x.src))).map(clone)], !asOut && !!id && id)
  return day
}
/** EVERY PARKED PLAN OF A DAY AS IT WOULD READ WERE IT PICKED NOW, by its id, for an arrival to take its place on (overlay.ts arrives; state/sched-commit.ts
 *  keepCame). `now`: the live day as the arrival finds it (overlay.ts dayNow). Copies: nothing is written on a plan here, for the arrival may be a
 *  member's, who writes no day (D1751). */
export function parkedAsNow(plans: any[], cur: any, now: any): Record<string, any> {
  const on = new Map<string, any>()
  for (const g of (now && now.ground) || []) if (g && g.src && !g.kept && !on.has(String(g.src))) on.set(String(g.src), g)
  const out: Record<string, any> = {}
  for (const p of plans || []) if (p && p.d && String(p.id) !== String(cur ?? '')) out[String(p.id)] = { ground: levelGround(on, p.d, false, String(p.id)).ground }
  return out
}
/* THE LIVE DAY IS LEFT: every plan parked is brought level with it, and it is parked itself. One body for the switch and the copy, the two
   places where a plan is parked. `picked`: the plan going in, brought level by dayFromPlan. `away`: the rows a plan lost to another day this
   way, kept beside its day, never on it, until it is picked: it is then that its own note names them (D175). */
function levelPlans(di: number, cur: any, picked?: any): void {
  const on = inputRows(DAYS[di])
  for (const p of dayDrafts(di)) {
    if (p === cur || p === picked || !p.d) continue
    const lost = [...(p.away || []), ...(p.d.ground || []).filter((g: any) => g.src && !on.has(String(g.src)) && inputOf(g.src))]
    p.d = levelGround(on, p.d, false, String(p.id))
    if (lost.length) p.away = [...new Map(lost.map((g: any) => [String(g.src), g])).values()]
  }
  if (cur) Object.assign(cur, { d: clone(DAYS[di]), ...signSnap(di), parked: parkedNow(di) })
}
/* THE DAY A PLAN MAKES ONCE IT IS PICKED — the one body for the pick (draftSelect) and for the look at it (ui/html.ts withDaySnap), so the
   look shows the day the pick leaves; and THE DAY A VERSION MAKES ONCE IT IS LOADED (loadVersionToWorkingCopy, and what its load
   discards). Pure: the plan's or the version's own record and the live day are read, never changed. `left`: the rows whose input
   now stands on another day, for the switch's sentence (D175); a rejected, deleted or Unavailable one is off every plan and is not told
   of, and nor is one the live day has. */
/* `plan`: whose sheet it is, by name, for an input that comes onto it has its place kept under that plan's id (levelGround); null for a version
   loaded, which is no plan of the day. Asked of every caller: one that left it out would be given the times of today without a word. */
export function dayFromPlan(di: any, planDay: any, plan: { id: any; away?: any[] } | null): { day: any; left: typeof ROWSLEFT } {
  const away = plan?.away || [], live = DAYS[+di], sheet = liveDay(planDay), on = inputRows(live)
  const moved = rowsLeftOut(+di, { ...sheet, ground: [...(sheet.ground || []), ...away] }).filter(x => { const r = inputOf(x.id); return !on.has(x.id) && r && r.acc !== 'r' && r.acc !== 'u' })
  const left = [...moved.map(leftWords), ...deletedLeft(+di, sheet)], day = plan ? levelGround(on, sheet, false, String(plan.id)) : levelGround(on, sheet, true)
  day.today = !!(live && live.today)
  return { day, left }
}
/* …what a load leaves, for its button's count ("Discard N edits & load", publish.ts dayDiscardCount) */
export const dayAsLoadLeaves = (di: any, snapDay: any): any => dayFromPlan(di, snapDay, null).day
HOOKS.dayAsLoadLeaves = dayAsLoadLeaves
/* THE INPUTS A VERSION HAD ON ITS PROGRAMME, as it went out and in the order it shows them, the Common Programme's first: the name, the people as
   their row draws them, the start. What a load of it leaves out is told from these (ui/leftout.ts). */
export type VersionInput = { id: string, name: string, who: string, str: string, common: boolean }
export function versionInputs(d: any): VersionInput[] {
  const out: VersionInput[] = (((d && d.ground) || []) as any[]).flatMap((g, ri) => (g && g.src ? [{
    id: String(g.src), name: String(g.prog || '').trim() || 'A request', str: String(g.str || ''), common: onCommon(g),
    who: rowPeopleDrawn(d, 0, ri).map(p => ((PEOPLE as any)[p.id] ? String((PEOPLE as any)[p.id].cs) : p.id)).join(', '),
  }] : []))
  return [...out.filter(x => x.common), ...out.filter(x => !x.common)]
}
/** does the input have its row on this day of the working copy */
export const inputStands = (di: any, id: string): boolean => inputRows(DAYS[+di]).has(String(id))
/** …and the inputs on it that the version did not have there: accepted or filed since */
export const inputsSince = (di: any, snapDay: any): number => { const had = new Set(versionInputs(snapDay).map(x => x.id)); return [...inputRows(DAYS[+di]).keys()].filter(id => !had.has(id)).length }
/* …and the member inputs changed since the day was issued, which a load never puts back — a member's record is his, and
   it may cover other days (AM1; the plan's layer 1, built after Fable's code read F5, 26 Sep 26): after the load the day
   still reads them pending, so the sentence says why. Read AFTER the load. '' when there are none. */
/* `since`: an older version was loaded, and this is the one sentence said of the inputs that stay on though it had them not (ui/interactions.ts); the two
   of the version that is out would count some of them again */
export function inputsLeftSaid(di: any, since = ''): string {
  const items = dayPendingItems(+di)
  const n = items.filter((x: any) => (!!x.val || x.kind === 'input') && !x.inp).length   // (a red box is no value: penditems.ts, D760)
  /* …and an input filed since the day went out, which landed on the programme: a load leaves it there, and
     "already at the Original" beside its "1 pending" says why */
  /* …and one the day already held when it went out — under Unavailable, or parked — since moved onto the programme, which
     a load leaves there: "filed since publishing" was untrue of it. Told apart by the version's own list of the inputs it
     went out with (snap.inp). */
  const ver = dayCurVer(+di), snap: any = ver != null ? daySnapOf(+di, ver) : null
  const held = (x: any) => { const id = String((x.inp && x.inp.addr) || '').replace(/^inp:\d+\./, ''); return !!(id && snap && snap.inp && Object.prototype.hasOwnProperty.call(snap.inp, id)) }
  const adds = since ? [] : items.filter((x: any) => x.kind === 'add' && !!x.inp)
  const m = adds.filter((x: any) => !held(x)).length, mv = adds.length - m
  /* a sentence of its own (owner D863, 15 Oct 26 — the load's note is short plain sentences) */
  return (n ? ` ${n === 1 ? "1 change to a member's input stays" : n + " changes to members' inputs stay"} pending. A load never puts back a member's own input.` : '')
    + (m ? ` ${m === 1 ? '1 input filed since publishing stays' : m + ' inputs filed since publishing stay'} on the programme, pending.` : '')
    + (mv ? ` ${mv === 1 ? '1 input moved onto the programme since publishing stays' : mv + ' inputs moved onto the programme since publishing stay'} there, pending.` : '') + since
}
/* A ROW LEFT OUT, AS A SENTENCE — for the load's note (owner D863, 15 Oct 26 — "Shorten it") and the plan switch's
   (owner D865, 15 Oct 26 — "the same way"); it replaced the older " · Bane · Meeting left out — …" clauses, whose last
   user the switch was. '' when nothing was left out. */
export function rowsLeftSentences(list: Array<{ who: string, what: string, days: string[], dead?: boolean, unknown?: boolean }>): string {
  return (list || []).map(x => {
    const whose = x.who ? `${x.who}'s ${x.what}` : x.what
    return x.dead ? ` ${x.who} is left out: he has been deleted.`
      : x.unknown ? ` ${whose} is left out. It may be on another week that could not be read: load that week, then accept it here if it is not.`
      : ` ${whose} is left out because it is on ${x.days.join(' and ')}'s programme.`
  }).join('')
}

/* the day's draft list — empty array (not undefined) when the day has none,
   so every caller can .map/.length without a guard */
export function dayDrafts(di: any): any[] {
  return ((SCHED.drafts || {})[+di]) || []
}

/* which entry the live day currently is, or undefined when the day has no
   drafts (or the stamp went stale under a hand-edit — callers treat that the
   same as "no selection", and the next dup/select restamps it) */
export function curDraftId(di: any) {
  return (SCHED.curDraft || {})[+di]
}

/* 'd:<id>' — the version-string shape daySnapOf resolves for a draft preview */
export function isDraftVer(ver: any) {
  return typeof ver === 'string' && ver.slice(0, 2) === 'd:'
}

/* the label a version string reads as wherever versions are labelled: a
   draft ver names its draft, everything else stays verLabel's business */
export function draftVerLabel(di: any, ver: any) {
  if (!isDraftVer(ver)) return verLabel(ver)
  const t = dayDrafts(di).find((x: any) => 'd:' + x.id === ver)
  return t ? t.name : 'Draft'
}

/* ids are per-day (the list lives under its day key and DPREV's 'd:<id>'
   entries are per-day too), minted as max numeric suffix + 1 over the day's
   OWN list rather than a module counter — deterministic across the histApply
   round trips a module counter would not survive, and two days reusing 'dr1'
   can never meet. */
const newId = (list: any[]) => {
  let n = 0
  list.forEach((t: any) => { const m = /^dr(\d+)$/.exec(String(t.id)); if (m) n = Math.max(n, +m[1]!) })
  return 'dr' + (n + 1)
}

/* the next default name: LETTERED plans (owner, 15 Sep 26 — "Draft" became
   "Plan", lettered A/B/C). Walk the sequence Plan A … Plan Z, then Plan 27, Plan
   28, … and return the first name NO existing entry holds. Comparing whole
   candidate NAMES (not just the letter index) is load-bearing: past Z the fallback
   is numeric, and a letter-only "used" set would never mark "Plan 27" used and so
   would mint it forever (Codex PS-005 / Fable #1). It also means a rename to
   "Plan C" frees C for reuse and blocks a fresh "Plan C" — one uniqueness rule,
   the same day-wide invariant draftRename enforces. */
const nextName = (list: any[]) => {
  const names = new Set(list.map((t: any) => String(t.name)))
  for (let i = 0; ; i++) {
    const nm = 'Plan ' + (i < 26 ? String.fromCharCode(65 + i) : String(i + 1))
    if (!names.has(nm)) return nm
  }
}

/* Duplicate the live day into a new draft and switch the working copy to it.
   FIRST ever call on a day: the live day is stowed as "Draft 1" AND a copy is
   minted as "Draft 2", selected — one tap turns "the schedule" into two named
   alternatives, which is the owner's own phrasing of the feature. Later
   calls: stow live into the selected entry, mint "Draft N" as a copy of live,
   select it.
   A PUBLISHED day duplicates too (owner, 15 Aug 26 — the original refusal is
   gone; see rebaseDayPending below for why switching became safe). A dup
   changes no content at all — live is stowed and an identical copy selected —
   so the day's pending marks are left exactly as they were: whatever was
   already heading for the next AL still is.
   No histPush/reflow here — the UI caller's afterSchedMutate() owns the one
   undo step, the same contract restoreDayVersion and applyDayTpl carry. */
export function draftDup(di: any) {
  di = +di
  if (!DAYS[di]) return null
  /* READ-ONLY QUARANTINE (P2-REV2-02): an unsupported / wrong-week book is frozen
     and its engine cannot safely re-key it, so no structural mutation is accepted.
     draftDup stows the live day into a blob and installs a clone — a DAYS[di]
     mutation whose result the preserved-blob writeback would silently discard on
     reload. Every draft/recovery/whole-day mutator carries this same guard; it
     addresses only the loaded week, so protectedWeek() is the exact test. */
  if (protectedWeek()) return null
  SCHED.drafts = SCHED.drafts || {}
  SCHED.curDraft = SCHED.curDraft || {}
  const list = SCHED.drafts[di] = SCHED.drafts[di] || []
  /* STOW HARDENING (Fable #2 / Astra RID-IR-05): mint any missing id on the live
     day BEFORE cloning it into a blob, so a parked draft never carries an id-less
     row. UI paths already histPush (mint) between an add and a stow, but a
     programmatic path (e.g. applyDayTpl, which strips ids, then draftDup before
     the caller's histPush epilogue) could otherwise stow id-less rows that
     backfillSnapshotIds would later position-pair to an unrelated live row. In
     production the day already carries its ids, so this is a no-op. */
  ensureRowIds(DAYS)
  if (!list.length) {
    /* DRAFTS KEEP THEIR IDS (11 Sep 26, revised after five red-team rounds).
       A saved draft is an alternate VERSION of the same day, not an independent
       copy — the live day, its parked drafts and its issued document all speak
       ONE rid-space, so switching between them installs a blob that already
       resolves against every frozen amendment. So draftDup no longer strips or
       re-mints: both blobs are plain clones of the live day, sharing its ids.
       (Contrast a DAY TEMPLATE / DUPLICATED WAVE, which genuinely COEXIST in the
       live model and must still strip — ensureRowIds would otherwise dedupe them;
       a parked draft never coexists in DAYS, so its shared ids never meet the
       first-seen dedupe.) A genuinely new row added inside a draft still gets a
       fresh id at the next histPush, so a real add is never read as a survivor —
       which is what let the swap-time adoption gate (and its RID-R4-01 hole) be
       removed entirely. */
    /* both blobs copy the live day's current sign state (they are identical copies
       of the live day), so a day SIGNED before it was duplicated carries its
       sign-offs into both plans — validity is still recomputed per plan (item 1a).
       The pre-dup day had no plan (rev ''), so re-stamp each destination's binding
       rev to its own id, and the live copy (which IS Plan B) to Plan B's id, or the
       identical-content signatures would read invalid (restampRev above). */
    const a = { id: newId(list), name: nextName(list), d: clone(DAYS[di]), ...signSnap(di), parked: parkedNow(di) }   // Plan A
    list.push(a)
    const t = { id: newId(list), name: nextName(list), d: clone(DAYS[di]), ...signSnap(di) }   // Plan B, selected
    list.push(t)
    SCHED.curDraft[di] = t.id
    restampRev(a.signBind, '', a.id)                       // Plan A IS the pre-dup day
    restampRev(t.signBind, '', t.id)                       // Plan B is an identical copy
    restampRev((SCHED.signBind || {})[di], '', t.id)       // the live day IS Plan B now
    return t
  }
  const cur = list.find((x: any) => x.id === SCHED.curDraft[di])
  /* a later dup: stow live into the entry being left behind and mint a new
     entry as a plain clone of live — both keep live's ids (keep-ids, above) and
     both carry the live sign state (per-plan sign-offs, item 1a) */
  levelPlans(di, cur)
  const t = { id: newId(list), name: nextName(list), d: clone(DAYS[di]), ...signSnap(di) }
  list.push(t)
  SCHED.curDraft[di] = t.id
  /* the new plan is an identical copy of the plan just left (cur) — carry cur's
     signatures onto the new plan id so an identical copy stays signed (cur's own
     blob keeps its rev and stays valid for cur). */
  const from = cur ? cur.id : ''
  restampRev(t.signBind, from, t.id)
  restampRev((SCHED.signBind || {})[di], from, t.id)
  return t
}

/* Switch the live day to another draft: stow live into the currently-selected
   entry, install a CLONE of the target blob as DAYS[di] (a clone, so editing
   the live day never reaches back into the stowed copy), re-stamping `.today`
   from the live day — 'today' tracks the calendar, not the document (the
   restoreDayVersion precedent, engine/restore.ts:90-110).
   On an UNPUBLISHED day the day's own SCHED.pending/SCHED.added keys are
   retired the same way restoreDayVersion retires them: the swap does not line
   up old and new row indices, so a stale address may now point at a different
   row entirely — each draft's edits were recorded while IT was live and stop
   meaning anything the moment it is not. Retiring costs nothing there: a
   draft day's pending marks never reach an AL anyway (publishableKeys skips
   unpublished days), and first publish spends them wholesale.
   On a PUBLISHED day (owner, 15 Aug 26 — "change to draft 1 to publish as
   AL1") the marks are NOT retired but REBASED: rebaseDayPending recomputes
   the whole day's pending set as the true diff between the new live content
   and the issued snapshot, so the next AL carries exactly what hand-editing
   to the same result would have carried. That is what retired the old
   "Reopen the day first" refusal — the divergence it existed to prevent is
   no longer silent.
   Deliberately NO histPush and NO reflow — the UI caller's afterSchedMutate()
   is the single undo step, exactly the restore/applyDayTpl contract.
   Refuses (returns false): unknown id, or the already-selected id (nothing to
   do, and "stow then reload yourself" must not clobber live edits with a
   stale stow). */
export function draftSelect(di: any, id: any) {
  di = +di
  ROWSLEFT = []
  if (!DAYS[di]) return false
  if (protectedWeek()) return false   // read-only quarantine — never swap a frozen day (P2-REV2-02)
  const list = dayDrafts(di)
  const t = list.find((x: any) => x.id === id)
  if (!t) return false
  const curId = curDraftId(di)
  if (id === curId) return false
  const cur = list.find((x: any) => x.id === curId)
  /* a stale/missing selection stamp means there is no entry that owns the
     live content — skip the stow rather than guess which blob to overwrite.
     Mint before the stow (Astra RID-IR-05) so the stowed blob never carries an
     id-less row; a no-op in production where the day already has its ids. */
  if (cur) ensureRowIds(DAYS)
  /* the inputs' rows as the live day has them (levelGround, above), and a row whose request has since been put on another day left out and
     named by the caller's message (D175). So the pick changes no input's filing, and there is none to reconcile, as a
     template must (slots.ts reconcileDayFiling). Then the day left is parked as it was left (a plan is what you leave it as;
     reqonerow.test.tsx pins it) and the others brought level with it. The record of the plan picked stays as it was picked till that plan is left: the
     live day is the plan in use */
  const { day, left } = dayFromPlan(di, t.d, t)
  levelPlans(di, cur, t)
  delete t.away
  ROWSLEFT = left
  DAYS[di] = day
  if (dayApproved(di)) {
    rebaseDayPending(di)
  } else {
    Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.pending[k] })
    Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
  }
  /* PER-PLAN SIGN-OFFS (owner, 15 Sep 26 — item 1a): load the incoming plan's own
     sign state (the outgoing plan's was stowed on its blob above). A plan never
     signed reads empty; one that was signed comes back green, because signBind rode
     the blob and its plan-rev now matches curDraft again. */
  SCHED.sign = SCHED.sign || {}
  SCHED.sign[di] = clone(t.sign || { cur: '', sked: '', plan: '', appr: '' })
  SCHED.signBind = SCHED.signBind || {}
  SCHED.signBind[di] = clone(t.signBind || {})
  SCHED.curDraft = SCHED.curDraft || {}
  SCHED.curDraft[di] = id
  return true
}

/* A REQUEST'S NEW ROW ON A PUBLISHED DAY WEARS THE MARKS ITS ACCEPT GIVES IT — the add, on its item (engine/slots.ts
   acceptInput → markStructuralAdd `gr:di.ri.prog`). The rebuild against the issued version (rebaseDayPending)
   marks every box that holds something on a row the issued day lacks (every box, empty or not, until 1 Jan 27), so the same
   filing read one way as a member's (a pending outline on its start, end and remarks, a hollow ALn tag on its puck) and
   another as the scheduler's Accept, and the build before (c) drew the filing as Accept does. A box the scheduler has since set apart from what the request makes (his own time or
   words, a man of his on the row) keeps its mark: it is his change. Found by the FULL check's walk (P), 1 Oct 26.
   Every rebuild ends here since 1 Jan 27: a load and a pick of a plan left it out, and the times and people of a meeting filed since went out marked. */
function requestAddMarks(di: number): void {
  const ver = dayCurVer(di), snap: any = ver != null ? daySnapOf(di, ver) : null
  const issued = new Set((((snap && snap.d && snap.d.ground) || []) as any[]).map((g: any) => g && g.rid).filter(Boolean))
  const d: any = DAYS[di]
  for (const row of ((d && d.ground) || []) as any[]) {
    if (!row || !row.src || !row.rid || row.kept || issued.has(row.rid)) continue
    const r = (INPUTS as any[]).find((x: any) => x && String(x.iid || '') === String(row.src))
    /* its STANDING row only: a dead kept row is the holder's addition, and keeps every mark it has (the FULL check, Astra's
       final read #4) */
    if (!r || inputProtected(r) || !standingRow(row, r, d.dt)) continue
    const f: any = requestRowFields(r)
    const drop: string[] = []
    for (const k of ['str', 'end', 'rmks']) if (String(row[k] || '') === String(f[k] || '')) drop.push(`gr:${di}.${row.rid}.${k}`)
    /* …and its PEOPLE, where they are what the request writes (the one-rule build, step 2 (b)): a row the issued day
       lacks is ONE addition, marked once on its name — the pucks of the people it arrived with wear none. (A person
       added to a row the issued day HELD is not this loop's: that row is not new, and his puck's own mark is the
       sign that he is what is waiting — D93, D736.) */
    if (whoId(row.who) === String(f.who ?? '')) drop.push(`g:${di}.${row.rid}`)
    ;((row.more || []) as any[]).forEach((v: any, n: number) => { if (String(whoId(v) || '') === String((f.more || [])[n] ?? '\u0000')) drop.push(`g:${di}.${row.rid}.x${n}`) })
    for (const k of drop) delete SCHED.pending[k]
  }
}

/* ---- A PUBLISHED DAY'S MARKS: THE ONE WORKING-OUT (owner, 15 Aug 26; the one body since 1 Jan 27, [UNPUBLISH-MARKS]) ------
   A mark says "this differs from the version that is out now" (AM20, D98); a thing nobody changed wears none; an earlier
   amendment's own mark stays on what still stands as that amendment left it (D2618, D2619, D2971, D2974). That is a statement
   about two documents, the day as it stands and the version that is out, and about nothing else: not which key a press
   touched, nor in what order. So it is worked out HERE, from those two, and everywhere else asks here:
     · every command's ending on a published day (reconcileIssuedMarks, below — a press's own mark is replaced by this);
     · an amendment withdrawn: the same ending compares with the version under it;
     · a version loaded, a plan picked (loadVersionToWorkingCopy, draftSelect);
     · the view of a day changed by requests or people taken off (state/holderbase.ts rederive).
   Until 1 Jan 27 a press made its own marks (and a sweep took stale ones off), and this rebuild was a second working-out for
   the swaps only, coarser than the press: it compared by the walker's keys alone, so a note by its place, a line's area by
   the number of its jets, and every empty box of a new row as a change. Unpublish, moved from the first to the second, then
   marked what nobody touched. The walker (restore.ts dayKeys) still gives every box its address and value; what it cannot
   say is WHICH thing on the other side is the same thing:
     · a row by its id, wherever it stands in either document (a row with none, and a sheet from before ids: by its place);
     · a note by its words, as counted (units.ts noteMatch, D4165);
     · a line's area and area time by the line's own value and each jet's that is on both sides (`sameArea`).
   And what follows:
     · a box whose value differs from the same thing's issued one → waiting;
     · a box that stands as issued → wears its issued mark again (snap.c), so an earlier amendment's colour survives;
     · an issued sub-value gone from a row that stays (a who[] hole, a shrunk more[]) → waiting: the address is stable and
       the amendment carries the clear (D2975, D2980);
     · a row or note the version has and the day lacks → one inert del: tombstone (a line: one a jet), never via
       markDeletion/markEdit, whose histPush would shred the caller's one-undo-step contract;
     · a row or note the day has and the version lacks → its NAME box waiting and its key in SCHED.added (what its + button
       gives it: markStructuralAdd), so deletionWasIssued still answers "add-then-delete is a no-op"; every other box of
       it, and of whatever came under it, waiting only where it holds something (`empty`) — a request's row less what its
       request made (requestAddMarks);
     · the rows or notes on both sides in another order → one inert mov: for that list;
     · inp: pending keys are PRESERVED — an input filing addresses INPUTS, not the day blob; nothing reads them now.
   Nothing is kept from the marks the day wore before: the same two documents always give the same marks, whatever was
   pressed to get there. No histPush/reflow here — this runs inside its caller's one step. */
export function rebaseDayPending(di: any) {
  di = +di
  /* every row and note of THIS day is known by its id before the two documents are laid side by side: a row a press has just made
     (a new line's first jet, a template block's rows, a note) has none until the command ends, and by its place alone it was
     compared with whatever stood at that place in the version (a wave taken off, a wave added: the new wave's line against the
     old one's). This day alone, never the week: an id minted on another day is a change to a day this command does not hold
     (state/holderbase.ts rederive). And only on a day that speaks ids: one with none (a sheet from before rows had them) pairs
     place for place with a version that has none either, and ids on one side alone would part them */
  if (DAYS[di] && rowsOf(DAYS[di]).some((r: any) => r && r.rid)) ensureRowIds([DAYS[di]])
  const ver = dayCurVer(di)
  const snap = ver != null ? daySnapOf(di, ver) : null
  if (!snap) {
    /* unreachable on an approved day (first publish stamps SCHED.orig) —
       guard for probe/import states with the plain unpublished wipe */
    Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.pending[k] })
    Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
    return
  }
  const nowD = DAYS[di], wasD = snap.d
  const snapArr: any[] = []; snapArr[di] = wasD
  const now = dayKeys(nowD, di)
  const was = dayKeys(wasD, di)
  Object.keys(SCHED.pending).forEach((k: any) => {
    if (keyDay(k) === di && !/^inp:/.test(String(k))) delete SCHED.pending[k]
  })
  Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
  Object.keys(SCHED.changes).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.changes[k] })
  /* re-install the issued marks — single-hop: keep-ids means the snapshot's
     changes slice is already keyed in the SAME rid-space the live day speaks.
     Only reinstall a mark whose ROW is present in the incoming draft: a mark on
     a row the draft DELETED must not be resurrected into the live changes map, or
     unpublishAL would return a field key no live row holds to pending — a
     dangling amendment (Astra RID-IR-04). Notes follow with their matching below. */
  Object.keys(snap.c || {}).forEach((k: any) => { if (!/^dn:/.test(k) && posKey(k, DAYS) != null) SCHED.changes[k] = snap.c[k] })
  /* markEdit's invariant: a pending key never also wears a changes-mark —
     only the preserved inp: keys can collide here */
  Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.changes[k] })
  const pend = (k: any) => { SCHED.pending[k] = 1; delete SCHED.changes[k] }
  /* A LINE'S AREA AND AREA TIME ARE ITS OWN ([UNPUBLISH-MARKS]): the walker's value for them holds the line's own and a list with one
     entry a jet, so a jet added or taken off made the line's untouched area read as changed. Compared by what they hold: the line's
     own, and each jet that is on both sides by its id (by its place where it has none). A jet that came or went is its own mark. */
  const isArea = (k: any) => /^a[rt]:/.test(String(k))
  const lineAt = (d: any, k: any) => { const a = String(k).slice(3).split('.'); return ((((d.waves || [])[+a[1]] || {}).formations || [])[+a[2]]) || {} }
  const areaOf = (k: any) => (String(k)[1] === 'r' ? 'area' : 'atime'), N = (v: any) => (v == null ? null : String(v))
  const sameArea = (k: any, sp: any) => {
    const fld = areaOf(k), f = lineAt(nowD, k), g = lineAt(wasD, sp)
    if (N(f[fld]) !== N(g[fld])) return false
    const old = new Map<string, any>((g.aircraft || []).map((a: any, i: number) => [a.rid || '#' + i, a]))
    return (f.aircraft || []).every((a: any, i: number) => { const b = old.get(a.rid || '#' + i); return !b || N(a[fld]) === N(b[fld]) })
  }
  /* A BOX NOBODY FILLED, ON A ROW THE VERSION LACKS, WEARS NO MARK ([UNPUBLISH-MARKS]): the row is one addition, marked on its name
     (below, with the rows that came), and a box on it is marked where it holds something. Every box of such a row was marked, the
     empty ones too: an empty seat then read, once out, as a man taken off (D2975, D2980). Empty is what the walker reads off a row
     with nothing on it, so the two cannot drift apart. A name box carries more than its words (the walker's composites): its row's
     CX and reason, its red box, a standby row's Flies tick — each something a person put there, so each makes the box hold
     something. Not so what a row is MADE with: a standby jet's MAIN or SPARE and a standby line's shift come with the row
     (waves.ts saCrewRow, wavetpl.ts), and are left out, or every jet of a new standby wave drew a mark on an empty remark box. */
  const empty = (k: any, v: any) => {
    if (isArea(k)) { const fld = areaOf(k), f = lineAt(nowD, k); return !f[fld] && (f.aircraft || []).every((a: any) => !a[fld]) }
    const s = String(k), c = s.indexOf(':'), a = (c < 0 ? s : s.slice(c + 1)).split('.').map((x: string) => (/^\d+$/.test(x) ? '0' : x))
    if (/^sr?:/.test(s)) a[1] = 'k'
    const own = (x: any) => { const p = String(x).split('␟'); if (/^fr:/.test(s)) p.splice(4, 2); else if (/^ff:.*\.cs$/.test(s)) p.splice(2, 1); return p.join('␟') }
    return own(v) === own(BLANK.get((c < 0 ? '' : s.slice(0, c + 1)) + a.join('.')) ?? '')
  }

  /* ---- VALUE DIFF, joined by rid ------------------------------------------
     A shared rid may sit at DIFFERENT positions in the live day and the issued
     snapshot (an edit-then-move), so each field is compared to the SAME ROW's
     issued value — located by translating the positional key to rid and back
     into the other structure — never to whatever now shares its position (Astra
     RID-R5-01, which a positional diff drops as a false negative reconcile can
     never repair). A snapshot written before ids cannot resolve the rid and
     falls back to the same position (legacy position-pairing). Marks are STORED
     rid-anchored. */
  /* Only a snapshot written BEFORE ids (no rid on any row) may be position-paired;
     when it carries rids, a rid absent from it is a genuine ADD/REMOVAL, so return
     null (honour null-as-absent) instead of a positional coincidence — Astra
     RID-IR-01, the same rule reconcile applies. */
  const snapHasRids = rowsOf(wasD).some((r: any) => r && r.rid)
  const snapPos = (k: any) => { const p = posKey(ridKey(k, DAYS), snapArr); if (p != null) return p; return snapHasRids ? null : String(k) }
  const livePos = (k: any) => { const p = posKey(ridKey(k, snapArr), DAYS); if (p != null) return p; return snapHasRids ? null : String(k) }
  now.forEach((v: any, k: any) => {
    if (/^dn:/.test(k)) return
    const sp = snapPos(k)
    /* sp null = absent from a rid-bearing snapshot = a box of a row that came; not in `was` = a place a list on a row that stays has
       grown by. Either way there is nothing to compare it with: it is marked where it holds something */
    if (sp == null || !was.has(sp)) { if (!empty(k, v)) pend(ridKey(k, DAYS)); return }
    if (isArea(k) ? !sameArea(k, sp) : was.get(sp) !== v) pend(ridKey(k, DAYS))
  })
  was.forEach((v: any, k: any) => {
    if (/^dn:/.test(k)) return
    const lk = livePos(k)
    if (lk == null || now.has(lk)) return         // lk null = the snap row is gone from live → structural (tombstone owns it); has = survives with a value (handled above)
    const rowK = rowKeyOf(String(k))              // only a variable-length sub-list key can outlive its row
    if (!rowK) return                             // a row-level key gone → structural, owned by the set-diff
    const rowLk = livePos(rowK)
    /* …where it held someone: a place that went out empty ([empty, Bane] on a desk's extras) and is gone with the list's end is
       nobody taken off, and wears no mark — as the press leaves none there (ui/al-emptied.test.tsx, the fix list's item 7) */
    if (rowLk != null && now.has(rowLk) && !empty(k, v)) pend(ridKey(lk, DAYS))   // a who[]/more[]/pax[] hole on a SURVIVING row
  })

  /* ---- STRUCTURAL DIFF = rid SET-DIFFERENCE, ancestor-collapsing ----------
     Attribution is by IDENTITY, not tail index, so an add reordered off the
     tail is still credited to the row that was added and a delete to the row
     that went (Astra RID-02, which the old length+tail form mis-attributed).
     Only the TOPMOST changed rid emits (a whole wave gone is ONE wave
     tombstone, not one per aircraft); the per-kind expansion keeps the exact
     keys/counts the board's own +/✕ buttons mint. A row with no rid falls back
     to its positional path, reducing this to the old length diff for a
     legacy/pristine day. The notes follow, by their words. */
  const enumRows = (d: any): any[] => {
    const out: any[] = []
    ;(d.waves || []).forEach((w: any, gi: number) => {
      const wid = w.rid || `#w${gi}`
      out.push({ id: wid, parent: null, kind: 'wave', gi })
      ;(w.formations || []).forEach((f: any, li: number) => {
        const fid = f.rid || `#w${gi}f${li}`
        out.push({ id: fid, parent: wid, kind: 'formation', gi, li, aircraftN: (f.aircraft || []).length })
        ;(f.aircraft || []).forEach((a: any, ai: number) => out.push({ id: a.rid || `#w${gi}f${li}a${ai}`, parent: fid, kind: 'aircraft', gi, li, ai }))
      })
    })
    ;(d.allhands || []).forEach((r: any, i: number) => out.push({ id: r.rid || `#a${i}`, parent: null, kind: 'programme', i }))
    const s = d.sims || {}
    Object.keys(s).forEach((kind: any) => (s[kind] || []).forEach((r: any, i: number) => out.push({ id: r.rid || `#s${kind}${i}`, parent: null, kind: 'sim', simkind: kind, i })))
    ;(d.dutywaves || []).forEach((b: any, wi: number) => {
      const bid = b.rid || `#b${wi}`
      out.push({ id: bid, parent: null, kind: 'dutyblock', wi })
      ;(b.rows || []).forEach((r: any, ri: number) => out.push({ id: r.rid || `#b${wi}r${ri}`, parent: bid, kind: 'duty', wi, ri }))
    })
    ;(d.ground || []).forEach((r: any, i: number) => out.push({ id: r.rid || `#g${i}`, parent: null, kind: 'ground', i }))
    return out
  }
  const nowRows = enumRows(nowD), wasRows = enumRows(wasD)
  const nowIds = new Set(nowRows.map((r: any) => r.id)), wasIds = new Set(wasRows.map((r: any) => r.id))
  const tomb = (kind: string, n: number) => { for (let i = 0; i < n; i++) pend(deletionKey(di, kind)) }
  /* a row that came is marked once, on its name, whatever its name holds: the mark its + button gives it (markStructuralAdd). What came
     with it (a new wave's first line, a block's rows) is covered by it, and wears a mark only where a box of it holds something */
  const came = (key: string) => pend(trackStructuralAdd(key))
  nowRows.forEach((r: any) => {
    if (wasIds.has(r.id)) return                                  // a survivor
    if (r.parent != null && !wasIds.has(r.parent)) return         // parent also added → its expansion covers it
    if (r.kind === 'wave') came(`wl:${di}.${r.gi}`)
    else if (r.kind === 'formation') came(`ff:${di}.${r.gi}.${r.li}.cs`)
    else if (r.kind === 'aircraft') came(`fr:${di}.${r.gi}.${r.li}.${r.ai}`)
    else if (r.kind === 'programme') came(`ap:${di}.${r.i}.prog`)
    else if (r.kind === 'sim') came(`sr:${di}.${r.simkind}.${r.i}.label`)
    else if (r.kind === 'dutyblock') came(`dl:${di}.${r.wi}`)
    else if (r.kind === 'duty') came(`dr:${di}.${r.wi}.${r.ri}.role`)
    else if (r.kind === 'ground') came(`gr:${di}.${r.i}.prog`)
  })
  wasRows.forEach((r: any) => {
    if (nowIds.has(r.id)) return
    if (r.parent != null && !nowIds.has(r.parent)) return         // parent also removed → collapsed into it
    if (r.kind === 'formation') tomb('line', r.aircraftN)         // a formation gone → one line per aircraft
    else if (r.kind === 'aircraft') tomb('line', 1)
    else tomb(r.kind, 1)                                          // wave/programme/sim/dutyblock/duty/ground
  })
  /* D4165: the count's own pairs. A retyped word can be the one that stood, and a note with the very same id
     can be a removal and an addition. Carry the colour to the surviving copy, even across a move. */
  const { kept, lines, reordered } = noteMatch(wasD, nowD)
  kept.forEach((i, j) => {
    if (i < 0) pend(`dn:${di}.${j}`)
    else if (snap.c?.[`dn:${di}.${i}`]) SCHED.changes[`dn:${di}.${j}`] = snap.c[`dn:${di}.${i}`]
  })
  for (const [i, j] of lines) {
    if (j === undefined) tomb('note', 1)
    else if (i === undefined) trackStructuralAdd(`dn:${di}.${j}`)
  }
  if (reordered) pend(moveKey(di, 'note'))

  /* ---- mov: on a reorder that changed nothing else -------------------------
     An order-only change leaves equal values and empty set-differences, so
     nothing above records it — but reorder.ts requires an issued-row move to be
     an amendment (Fable #1). Compare the SURVIVING rids' order per section; a
     difference mints one mov: for that section. Rid-only (a legacy/no-rid day
     cannot reorder detectably) and survivors only, so displacement caused
     purely by adds/deletes never counts. */
  const wasRidSet = new Set(rowsOf(wasD).map((r: any) => r.rid).filter(Boolean))
  const nowRidSet = new Set(rowsOf(nowD).map((r: any) => r.rid).filter(Boolean))
  const movIf = (kind: string, nowArr: any, wasArr: any) => {
    const a = (nowArr || []).map((r: any) => r.rid).filter((id: any) => id && wasRidSet.has(id))
    const b = (wasArr || []).map((r: any) => r.rid).filter((id: any) => id && nowRidSet.has(id))
    if (a.length > 1 && a.join('') !== b.join('')) pend(moveKey(di, kind))
  }
  movIf('wave', nowD.waves, wasD.waves)
  movIf('programme', nowD.allhands, wasD.allhands)
  movIf('dutyblock', nowD.dutywaves, wasD.dutywaves)
  /* …as DRAWN there: an input's row on the Common Programme is not in its order (owner D955 — grouprows.ts onCommon) */
  movIf('ground', drawnGround(nowD).map(x => x.row), drawnGround(wasD).map(x => x.row))
  ;[...new Set([...Object.keys(nowD.sims || {}), ...Object.keys(wasD.sims || {})])].forEach((kind: any) => movIf('sim', (nowD.sims || {})[kind], (wasD.sims || {})[kind]))
  /* nested sections, matched by the parent's rid so an add/delete of a whole
     parent never reads as a move of its children */
  const byRid = (arr: any) => { const m = new Map(); (arr || []).forEach((x: any) => { if (x && x.rid) m.set(x.rid, x) }); return m }
  const wWas = byRid(wasD.waves)
  ;(nowD.waves || []).forEach((w: any) => { const ww = w.rid && wWas.get(w.rid); if (ww) {
    movIf('formation', w.formations, ww.formations)
    const fWas = byRid(ww.formations)
    ;(w.formations || []).forEach((f: any) => { const wf = f.rid && fWas.get(f.rid); if (wf) movIf('aircraft', f.aircraft, wf.aircraft) })
  } })
  const bWas = byRid(wasD.dutywaves)
  ;(nowD.dutywaves || []).forEach((b: any) => { const wb = b.rid && bWas.get(b.rid); if (wb) movIf('duty', b.rows, wb.rows) })
  requestAddMarks(di)
}

/* what the walker reads off a row with nothing on it, one of each kind, under the shape of its key: the day and every place 0, a sim's
   kind `k` (rebaseDayPending's `empty`). Read off the walker itself, at first use, so a box added to it is known here too. */
let BLANKS: Map<string, string> | null = null
const BLANK = { get: (shape: string) => (BLANKS ||= dayKeys({ notes: [{ t: '' }], allhands: [{}], waves: [{ formations: [{ aircraft: [{}] }] }], dutywaves: [{ rows: [{}] }], sims: { k: [{}] }, ground: [{}] }, 0)).get(shape) }

/* the key whose presence in the live walk means a was-only key's ROW is still
   there — only the variable-length sub-arrays (who[], more[], pax[]) can lose
   a key while their row survives; everything else vanishes only with its row,
   which the tombstones own. null = structural, not this function's business. */
const rowKeyOf = (k: string) => {
  const c = k.indexOf(':'); const p = c < 0 ? '' : k.slice(0, c)
  const a = (c < 0 ? k : k.slice(c + 1)).split('.')
  if (!p) return `fr:${a[0]}.${a[1]}.${a[2]}.${a[3]}`
  if (p === 'a') return `ap:${a[0]}.${a[1]}.prog`
  if (p === 'd') return `dr:${a[0]}.${a[1]}.${a[2]}.role`
  if (p === 's') return `sr:${a[0]}.${a[1]}.${a[2]}.label`
  if (p === 'g') return `gr:${a[0]}.${a[1]}.prog`
  return null
}

/* rename: trimmed, 1..24 chars, and never a duplicate within the day — two
   drafts answering to one name would make the switch toast, the version
   labels and the picker ambiguous at once */
export function draftRename(di: any, id: any, name: any) {
  di = +di
  if (protectedWeek()) return false   // read-only quarantine — the draft list rides the frozen blob (P2-REV2-02)
  const list = dayDrafts(di)
  const t = list.find((x: any) => x.id === id)
  if (!t) return false
  const nm = String(name == null ? '' : name).trim().slice(0, MAX_DRAFT_NAME)
  if (!nm) return false
  if (list.some((x: any) => x.id !== id && x.name === nm)) return false
  t.name = nm
  return true
}

/* delete: any entry EXCEPT the selected one — the selected draft IS the live
   day, and deleting the thing being edited from underneath itself is exactly
   the ambiguity this refusal exists to prevent (the caller toasts "Switch to
   another draft first").
   DELETE DOWN TO ONE CLEARS THE DAY'S PLANS (owner, 15 Sep 26 — B1 option a):
   once only the selected plan is left, the list no longer holds an ALTERNATIVE,
   so the "Plan A" label is meaningless — the day is just its live working copy
   again. Drop SCHED.drafts[di]/curDraft[di] entirely so the selector returns to
   "Live working copy" (the matrix's no-plans state). The live DAYS[di] IS the
   surviving plan's content, so nothing is lost; histApply round-trips the empty
   fields exactly as it round-trips a populated list. */
export function draftDelete(di: any, id: any) {
  di = +di
  if (protectedWeek()) return false   // read-only quarantine — the draft list rides the frozen blob (P2-REV2-02)
  if (id === curDraftId(di)) return false
  const list = dayDrafts(di)
  const i = list.findIndex((x: any) => x.id === id)
  if (i < 0) return false
  list.splice(i, 1)
  if (list.length === 1) {
    /* collapsing to one plan drops the plan structure (the live day is just its
       working copy again, rev ''). Re-stamp the surviving live signatures from the
       plan id to '' so a SIGNED survivor keeps its sign-offs — content is unchanged,
       only the plan-revision (Codex PSF-002 / Fable #1). Do this BEFORE clearing
       curDraft, while it still names the survivor. */
    restampRev((SCHED.signBind || {})[di], String(curDraftId(di)), '')
    if (SCHED.drafts) delete SCHED.drafts[di]
    if (SCHED.curDraft) delete SCHED.curDraft[di]
  }
  return true
}

/* LOAD A PUBLISHED VERSION ONTO THE WORKING COPY (owner, 16 Aug 26 — "the
   view only schedule should still see AL1, it shouldn't go to Original without
   me publishing the working copy"). This is what "Load onto working copy" does
   now — NOT the old rollback. It installs the version's content as the live
   working day and rebases the day's pending set as the true diff against the
   STILL-ISSUED document, exactly as draftSelect does when you switch drafts on
   a published day. It deliberately does NOT touch SCHED.cur: the issued version
   the view page shows is unchanged, so nothing reaches viewers until a new AL
   is published — publishing the loaded-then-edited copy becomes the next AL.
   The single undo step is the UI caller's afterSchedMutate(), the same contract
   draftSelect and restoreDayVersion carry. Refuses (false) an unknown version. */
/* THE FILED INPUTS ARE LEFT ALONE (his "Yes" of 1 Jan 27; D4882, D4781, D4783): the version's sheet comes in as a plan's does (dayFromPlan, on a copy: the
   version's own record is never written), so an input on the live day stays on as it now is, one rejected, deleted, under Unavailable or on another day
   since stays off, and no input's filing is touched: that is one answer for every day the input covers, and a load is about one day. Everything
   else the version had comes back: its typed lines, flying, duties, notes and order, its OIL decisions, its hidden warnings. (Until then a load put
   the version's filings back, and each design of that took a meeting off another day or put one back on it.) */
export function loadVersionToWorkingCopy(di: any, ver: any) {
  di = +di
  ROWSLEFT = []
  if (protectedWeek()) return false   // read-only quarantine — never roll a version over a frozen day (P2-REV2-02)
  const snap = daySnapOf(di, ver)
  if (!snap) return false
  const { day, left } = dayFromPlan(di, snap.d, null)
  ROWSLEFT = left.filter(x => x.dead)   // (an input left out is in the box; a man deleted is still said)
  DAYS[di] = day
  /* …AND THE WARNINGS THAT VERSION WENT OUT WITH HIDDEN ([WARN-HIDE-KEPT], owner D469 / D471 with D98): the day's working
     hides become the loaded version's own (`w.wo`), so a day loaded back to what is published reads nothing pending. HERE,
     before the caller's afterSchedMutate(), so the load's own command saves them (Fable F8.2). A saved plan carries no
     hides — they belong to the day, not to a plan — so loading one leaves them alone. */
  if (HOOKS.setDayHides && !isDraftVer(ver)) HOOKS.setDayHides(di, ((((snap as any).w || {}).wo) || []) as string[])
  if (dayApproved(di)) {
    rebaseDayPending(di)
  } else {
    Object.keys(SCHED.pending).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.pending[k] })
    Object.keys(SCHED.added || {}).forEach((k: any) => { if (keyDay(k) === di) delete SCHED.added[k] })
  }
  return true
}

/* AFTER EVERY CHANGE TO A PUBLISHED DAY, ITS MARKS ARE MADE AGAIN ([UNPUBLISH-MARKS], 1 Jan 27; owner, 16 Aug 26 — "if original
   was 0830, I change to 0835 you show an edit dotted line, but when I switch back to 0830 it shouldn't register as a change").
   A mark means "different from the issued document", NOT "this field was touched" (AM20, D98), and there is ONE body that says
   what differs: rebaseDayPending, above. A press still raises its own mark (noteChange, markEdit, markStructuralAdd, markDeletion,
   markMove — they run before or beside the write, write the edit's line of the history, and are all a day never published has);
   on a published day this pass, run after the write by every command's ending (state/sched-commit.ts applyEnd), replaces them with what the
   day now differs by from the version that is out. So a press and a rebuild cannot disagree: they are the same working-out.
   Until 1 Jan 27 this pass only took a stale mark off, key by key, with the walker's value for that key: it could not add a mark
   a press had missed, it judged a note by its place and a line's area by the number of its jets (a note typed back after the one
   above it was taken off, or an area typed back after a jet was added, stayed marked and went out marked), and it left every
   removal and move mark standing (a row dragged away and back kept two). The rebuild, reached by a load, a pick, a filing and an
   Unpublish, was a second working-out beside it, coarser than the press.
   A day whose current version cannot be read is left as it is (nothing to compare with), and so is a week kept read-only.
   ONLY THE DAYS THE COMMAND TOUCHED ([DB-READINESS] group A, phase 1.3 — plan §3, R2-07): a day is one saved row, and
   an ordinary edit must write only the day(s) it changed (under the day lock, only the day its scheduler holds). `only`
   names the days. Only the raw, outside-command epilogue and headless callers ask for all of them. */
export function reconcileIssuedMarks(days?: number[]) {
  if (protectedWeek()) return
  approvedDays().forEach((di: any) => {
    if (days && !days.includes(+di)) return
    const ver = dayCurVer(di)
    if (ver != null && daySnapOf(di, ver)) rebaseDayPending(di)
  })
}
