/* A DELETE — a man who leaves flying for good ([POST-OUT-OUTCOMES], 27 Sep 26).

   Owner D287 (26 Sep 26), "I think B, truly delete him": his account AND his person go, from every list. D290 (27 Sep),
   "3. hidden mark": underneath, his row is KEPT, marked deleted and invisible everywhere — never erased (the data
   model's tombstone). D297 (27 Sep), "5. recommended yes": every day he already flew keeps his puck, published or not;
   days still to come lose him (on a published day that reads pending, as any change does). D299 (27 Sep), "yes approve":
   a delete takes him out of today and the future; the past keeps its record of him — the list in the approved mock-up's
   §5 (docs/mock/post-out.html). D298: the act is named "Delete".

   WHAT IT DOES, in ONE command over the people, settings, scheduler and week-stash stores (all or nothing — a refusal
   or a throw anywhere rolls every one back, command/commit.ts phase 6):
   1. marks him — `deleted`, `deletedFrom` (the cutoff), `archived` (so every roster filter that hides an archived man
      hides him with no change of its own), `archivedBy: 'del'` (never 'po', so the Post out's own undo never reads the
      delete's archive as its own — Fable F3) — and rebuilds the callsign index (his callsign is free — D297);
   2. removes his account (and a request waiting under its sign-in name) — accounts.ts dropAccountOfPid;
   3. takes him off every day ON OR AFTER THE CUTOFF: the week on screen (its seats, landed rows, sign-offs, parked plans
      and OIL-mode switches — worked out after the command, below; one change-history line per seat he held, as built),
      and the planning calendar's pucks (a GAP, never a splice). Every PUBLISHED version is a record and is
      never rewritten: on a published day to come the working copy then differs, so the day reads pending and its four
      fall (D45, D103, D297).
      SINCE [DB-READINESS] group A PHASE 6 (d) NO WEEK IS WRITTEN FOR IT (data-model.md §9 rule 9 — a delete never waits
      for a held day, D450): the loaded week's strip is worked out AFTER the command (applyDelete's deferred effect, the
      command layer's baseline moved on with it), so no command records or saves it — it is in memory only (the FULL check
      of phase 6, 30 Sep 26: this said "in the undo records … state/persist.ts DERIVED_DAY_TYPES", a type list the plan
      withdrew before the build); a saved week is NOT rewritten — every week, the loaded one on its next load included, reads
      without him from his cutoff (engine/overlay.ts overlayDeletedWeek, applied wherever a week's days come into
      memory); the day's holder saves it without him at his next change to it;
   4. deletes his inputs that start on or after the cutoff, and ends the day before it any that spans it (its "till"
      tail rewritten — the truth, D189; its documents stay stored — D299: how long medical records are kept is the
      organisation's rule, at the database step); a landed row on a day on or after the cutoff goes with it.
   Days BEFORE the cutoff are never touched. Taking a man off leaves no mark on the row (D91).

   THE CUTOFF — ONE clock (the plan's Round 2, Astra A2/round-2 1, Fable round-2 4): the later of the delete's own date
   and TODAY, and today is the CALENDAR date (localToday — the clock the Leave War and the posting pass already run on).
   So a day he already flew is never touched, and D299's "today and the future" includes today. (The scheduler draws its
   demo weeks around a notional today, ui/weeknav.ts TODAY — a delete made now leaves him on those July days, which are
   past by the calendar; on the owner's card, question 3.)

   THE PREFLIGHT (Astra A1): every stashed week with a day on or after the cutoff — and the week on screen when it is
   read-only (Fable's final read of phase 6, F1) — is read BEFORE the command; one that cannot be read, or is
   byte-preserved while holding him there, REFUSES the whole delete with its reason. Nothing is skipped silently.

   THE LEAVE WAR HALF (Part B): his war records from the cutoff go, his posting window closes the day before and he is
   marked `gone` (leavewar/sync.ts deletePersonOnWar — the seam); a deleted man earns no OIL from his cutoff and is read
   by date in the ALL AVAIL crowd (sync.ts creditable, availableFor). A posting's Delete runs the same mutation from the
   posting pass (sync.ts runPoOutcomes). */
import { PEOPLE, whoId, indexCallsigns } from '../engine/people'
import { DAYS } from '../engine/data'
import { CURWEEK } from '../engine/waves'
import { dayIso } from '../engine/verid'
import { slotVal, whoArr } from '../engine/slots'
import { logEdit } from '../engine/editlog'
import { INPUTS, dateOrd, remarksTyped, tillSettle, nowStamp, holds as inInput, idsOf, inputUnitOf, settleStamp } from '../engine/inputs'
import { ownInputOf, takePerson } from '../engine/inputown'
import { ordShift, ordLabel } from '../engine/medical'
import { stashEntries, stashGet, stashWeekState, isPreservedWeek } from '../engine/weekstash'
import { UNIT } from '../engine/unitview'
import { qualify, localOf } from '../storage/unitid'
import { stripPersonFromDay, hisLanded } from '../engine/overlay'
import { validate } from '../engine/validate'
import { addDays, localToday } from '../leavewar/engine/period'
import { PLANPUCKS, stripGoneFrom } from './plan'
import { storedCalendar, storedPlan } from './plan-foreign'
import { units } from './units'
import { commit, CmdRefused, isWritingOwnChanges, isInReducer } from '../command'
import { peopleStore, settingsStore, finishPeopleWrite } from './people-settings-commit'
import { schedStore, schedApplyEnd, resyncBeforeEnlist } from './sched-commit'
import { mayDeletePerson, byAfterLeaving } from './perms'
import { deleteAccountProblem, dropAccountOfPid, accountsAfter, accountOfPid } from './accounts'
import { tellMovesFirst, accessWas, tellAccess } from './acctlines'
import { saidOf } from './roster-add'
import { stampChanged, stampWho } from './inputstamp'
import { deletePersonOnWar, postingOutIds, postingRefusedFrom, postingRestoreWhy, refusedFrom, warIdentityIfHidden } from '../leavewar/sync'
import { inputDates, takenWindow } from '../leavewar/absences'
import { overlaps, type Win } from '../leavewar/engine/dayview'
import { requestWin, type RequestRec } from '../leavewar/engine/warrecs'
import { HOOKS } from '../engine/hooks'
import { deferEffect as cmdDeferEffect } from '../command'

/* ---- the one clock and the cutoff ---- */
export const effectiveToday = (): string => localToday()
const ISO = /^\d{4}-\d{2}-\d{2}$/
export function deleteCutoff(dateIso?: string | null): string {
  const t = effectiveToday()
  const d = dateIso && ISO.test(String(dateIso)) ? String(dateIso) : t
  return d > t ? d : t
}
const isoOrd = (iso: string): number => +iso.replace(/-/g, '')
const ordIso = (o: number): string => `${Math.floor(o / 10000)}-${String(Math.floor(o / 100) % 100).padStart(2, '0')}-${String(o % 100).padStart(2, '0')}`

/* ---- where he sits on a LIVE day: every slot key that holds his id (the funnel's key grammar, engine/slots.ts).
   The roll-call of slot kinds (bug-check order §6) — each tested by name in person-delete.test.ts: a flying seat, a
   desk's holder and its extras, a sim's seats, passengers and extras, a ground row's name and extras (a row that came
   from an input goes with its input, never by its name), a Common Programme name and its extras. ---- */
export function personKeysOnDay(di: number, id: string): string[] {
  const d: any = (DAYS as any)[di]; const out: string[] = []
  if (!d || !id) return out
  ;(d.waves || []).forEach((w: any, gi: number) => (w && w.formations || []).forEach((f: any, li: number) =>
    (f && f.aircraft || []).forEach((a: any, ai: number) => { for (const seat of ['p', 'w']) if (a && a[seat] === id) out.push(`${di}.${gi}.${li}.${ai}.${seat}`) })))
  ;(d.dutywaves || []).forEach((dw: any, dwi: number) => (dw && dw.rows || []).forEach((r: any, ri: number) => {
    if (!r) return
    if (r.id === id) out.push(`d:${di}.${dwi}.${ri}`)
    ;(r.more || []).forEach((v: any, n: number) => { if (v === id) out.push(`d:${di}.${dwi}.${ri}.x${n}`) })
  }))
  Object.keys(d.sims || {}).forEach(kind => ((d.sims || {})[kind] || []).forEach((r: any, ri: number) => {
    if (!r) return
    if (Array.isArray(r.pax)) r.pax.forEach((v: any, n: number) => { if (v === id) out.push(`s:${di}.${kind}.${ri}.pax.${n}`) })
    for (const seat of ['p', 'w']) if (r[seat] === id) out.push(`s:${di}.${kind}.${ri}.${seat}`)
    ;(r.more || []).forEach((v: any, n: number) => { if (v === id) out.push(`s:${di}.${kind}.${ri}.x${n}`) })
  }))
  ;(d.ground || []).forEach((r: any, ri: number) => {
    if (!r) return
    if (!r.src && whoId(r.who) === id) out.push(`g:${di}.${ri}`)
    ;(r.more || []).forEach((v: any, n: number) => { if (v === id) out.push(`g:${di}.${ri}.x${n}`) })
  })
  ;(d.allhands || []).forEach((r: any, ri: number) => {
    if (!r) return
    whoArr(r).forEach((v: any, n: number) => { if (whoId(v) === id) out.push(`a:${di}.${ri}.${n}`) })
    ;(r.more || []).forEach((v: any, n: number) => { if (v === id) out.push(`a:${di}.${ri}.x${n}`) })
  })
  return out
}

/* ---- the same, on a day OBJECT that is not the loaded week (a parked plan, a day read from storage): stripPersonFromDay,
   stripOilSwitches, stripSign and trimTail moved, unchanged, to engine/overlay.ts ([DB-READINESS] group A, phase 6 (d)) —
   the read-time overlay that takes a deleted man off every day from his cutoff lives in the engine, which may not import
   state/. Re-exported here for the callers that knew them here. ---- */
export { stripPersonFromDay }

/* ---- the refusals, in the app's words, first one found ---- */
/* THE LOAD BELT (the plan's Round 2 — D297): a version loaded onto the working copy or a saved plan switched in is a
   whole-day replacement; on a day FROM a deleted man's cutoff it never brings him back. Strips every such man from the
   incoming day model `nd` (every kind of slot, his landed rows, his OIL switches — stripPersonFromDay) and returns their
   callsigns for the door's message. Installed on the engine's hook below (engine/drafts.ts calls it). */
export function stripDeletedFromDay(di: number, nd: any): string[] {
  if (!nd) return []
  const iso = dayIso(CURWEEK, +di)
  const out: string[] = []
  for (const id of Object.keys(PEOPLE)) {
    const p: any = (PEOPLE as any)[id]
    if (!p || !p.deleted || iso < String(p.deletedFrom || '')) continue
    /* his landed rows: a row landed from one of HIS requests — decided by the request's CURRENT holder, never the name
       the version's row carries (the one rule every read uses, engine/overlay.ts hisLanded — Fable's round-2 read of the
       phase-6 plan, F1: a request handed on since the version was issued is its new holder's row, and a version load
       must not take it with a deleted former holder) */
    if (stripPersonFromDay(nd, id, hisLanded(nd, id))) out.push(String(p.cs))
  }
  return out
}
HOOKS.stripDeleted = stripDeletedFromDay

export function deleteProblem(id: string): string | null {
  const p = (PEOPLE as any)[id]
  if (!p || p.special) return 'That is not a person'
  if (p.deleted) return `${p.cs} is already deleted`
  return deleteAccountProblem(id)
}
/* every stashed week with a day on or after the cutoff, read first — and the loaded week when it is read-only: a week that
   cannot be read — or a byte-preserved one that holds him on such a day — refuses the whole delete (Astra A1; the loaded
   week, Fable's final read of phase 6, F1). null = all clear. */
export function stashPreflight(id: string, cutoff: string): string | null {
  /* THE WEEK ON SCREEN TOO (Fable's final read of phase 6, F1, 30 Sep 26): a read-only week holding him on a day to come
     refused the delete only while it was OFF screen. On screen, the delete went ahead and the after-command overlay took
     him off the screen — but a read-only week is shown as it is saved, so a reload put him back. One rule for both: the
     loaded model is the week as it stands (its stash entry, skipped below, is the stale copy written on the way out). */
  if (isPreservedWeek(CURWEEK) && dayIso(CURWEEK, 6) >= cutoff) {
    for (let di = 0; di < DAYS.length; di++) if (dayIso(CURWEEK, di) >= cutoff && JSON.stringify((DAYS as any)[di] || {}).includes(`"${id}"`))
      return `The week of ${CURWEEK} can't be changed — the delete was not made`
  }
  /* EVERY SQUADRON'S STASHED WEEKS, not the schedule in view's alone (multi-squadron step 3): a man's days are worked out
     of whatever week holds them, 149's as 142's, so a read-only or unreadable week of the squadron NOT on screen refuses
     the delete just as one of the squadron on screen does. The keys are unit-qualified (`u149@13/07/2026`); only the
     loaded week's own entry is skipped — the stale copy written on the way out. The message names the week by its date. */
  const loaded = qualify(UNIT, String(CURWEEK))
  for (const [v] of stashEntries()) {
    if (v === loaded) continue
    if (dayIso(v, 6) < cutoff) continue                         // the whole week is before the cutoff — untouched
    const st = stashWeekState(v)
    if (st === 'ok') continue
    if (st === 'unreadable') return `The week of ${localOf(v)} can't be read — the delete was not made`
    /* preserved: refused only if he is on it on or after the cutoff */
    try {
      const p = JSON.parse(stashGet(v) || '{}'); const days = Array.isArray(p.d) ? p.d : []
      for (let di = 0; di < days.length; di++) if (dayIso(v, di) >= cutoff && JSON.stringify(days[di] || {}).includes(`"${id}"`))
        return `The week of ${localOf(v)} can't be changed — the delete was not made`
    } catch (_e) { return `The week of ${localOf(v)} can't be read — the delete was not made` }
  }
  return null
}

/* ---- THE MUTATION — inside a command that enlisted the people, settings, scheduler and week-stash stores ---- */
export function applyDelete(id: string, cutoff: string): void {
  /* only inside a command — its writes (the mark, the account, the inputs) have no other rollback (Fable's code read 5) */
  if (!isWritingOwnChanges()) throw new Error('applyDelete runs only inside a command')
  const p = (PEOPLE as any)[id]
  if (!p || p.special || p.deleted) return
  /* the stored weeks, asked again INSIDE the command (every door asks before it; this catches a week that became
     unreadable in between): refused, the whole command rolls back — never a delete with a week still holding him
     (Astra's code read 1, 27 Sep 26) */
  const pre = stashPreflight(id, cutoff)
  if (pre) throw new CmdRefused(pre)
  const cut = isoOrd(cutoff)
  /* 1. the mark (and the callsign index follows — his callsign is free) */
  Object.assign(p, { deleted: true, deletedFrom: cutoff, archived: true, archivedBy: 'del' })
  indexCallsigns()
  /* 2. his account */
  dropAccountOfPid(id)
  /* 4a. his inputs — which go, which end the day before (decided before anything moves: a landed row is found by the
     input's own id, `src`) */
  /* (THE RECORDS — a writer finds the record, never a per-person line: Fable's read of the one-rule plan, F1. An input
     that holds OTHER PEOPLE TOO is not his to delete or to end: from his cutoff on he leaves its LIST and the input
     carries on for the others (`left`); where it spans his cutoff he is first given an input of his own for the days
     he was there (engine/inputown.ts ownInputOf — the plan §4.6), and that is what ends the day before.) */
  const mine = INPUTS.filter((r: any) => r && inInput(r, id))
  const gone: any[] = [], ended: any[] = [], left: any[] = [], split: any[] = []
  for (const r of mine) {
    const a = dateOrd(r.date, r.yr); if (a == null) continue
    const b = r.endDate ? dateOrd(r.endDate, r.yr) : a
    const alone = idsOf(r).length === 1
    if (a >= cut) (alone ? gone : left).push(r)
    else if (b != null && b >= cut) (alone ? ended : split).push(r)
  }
  /* 3. the loaded week, from the cutoff. NOT CHANGED INSIDE THE COMMAND ([DB-READINESS] group A, phase 6 (d) —
     data-model.md §9 rule 9; D450): in the database a day is saved only by the scheduler holding it, and a delete (or the
     posting pass that runs one, which can join another person's command) must never write — or wait for — a day. So the
     command changes his own records alone; the week on screen is worked out AFTER it (the deferred effect below: the same
     read-time overlay every week gets as it comes into memory — engine/overlay.ts), with the command layer's baseline
     moved on, so it is nobody's change and nothing saves it until the day's holder next changes that day. What the
     command DOES keep, as built (D337 — "everything the delete took away, one line each"): one change-history line per
     seat he held on the week on screen, the same line the funnel wrote when the delete emptied it. A landed row of a
     request that SPANS the cutoff leaves the day to come with the overlay; the kept part stays accepted — its filing is
     never parked "taken off" (Fable's code read 1, 27 Sep 26). */
  for (let di = 0; di < DAYS.length; di++) {
    if (dayIso(CURWEEK, di) < cutoff) continue
    for (const k of personKeysOnDay(di, id)) logEdit(k, slotVal(k), '')
  }
  /* the week on screen is worked out by the ONE after-command pass every scheduler command registers at its apply-end
     (state/sched-commit.ts afterCommandPass → state/holderbase.ts — [DB-READINESS] phase 6 (c) v3): from the holder base,
     his seats, landed rows, sign-offs, plans and OIL switches go from his cutoff; never over a read-only week (the preflight
     above refuses a delete it would need — Fable's final read, F1). Both doors end in that apply-end (deletePerson below,
     and the posting pass — leavewar/sync.ts). */
  /* 4b. then the inputs themselves */
  for (const r of gone) { const ix = INPUTS.indexOf(r); if (ix >= 0) INPUTS.splice(ix, 1) }
  /* WHO FILED IT PASSES ON WITH ITS FILER (the one-rule job's check, 12 Oct 26 — the Opus trial read, claim 9, reproduced
     red in leavewar/trialread.test.ts; he was told, D759 reading 7: "'by Ranger' stays while Ranger is in it and passes
     to the scheduler who takes him out"). The input's own window and the row's door do it (ui/inputedit.tsx commitInput);
     this door left an input the others still hold reading "By <a man who is gone>", its OIL question his alone. To the
     admin whose delete this is; for a posting that runs by itself on its date there is nobody acting, and it passes as
     it does when a filer takes himself out (state/perms.ts byAfterLeaving). His OWN part of an input that spans his
     cutoff keeps him as its filer — those days are his record (D299). */
  const passBy = (r: any): void => {
    if (String(r.by ?? '') !== String(id)) return
    const who = stampWho()
    const by = who && who !== String(id) ? who : byAfterLeaving(r, id)
    if (by != null) r.by = by
  }
  /* out of every input he shared from his cutoff on: the others keep it, and its row is re-made without him */
  /* (left naming nobody — ALL AVAIL / ALL alone — it stays on the squadron it stood on: the stamp is settled as the
     input's own window settles it, engine/inputs.ts settleStamp — his D2243 Q1; read by its filer's home it moved to
     another squadron's schedule, and its own squadron's admin was refused the delete) */
  for (const r of left) { passBy(r); const unitWas = inputUnitOf(r); takePerson(r, id); settleStamp(r, unitWas); stampChanged(r) }
  /* …and one that spans his cutoff: his own part of it, which ends the day before like any input of his */
  for (const r of split) { const unitWas = inputUnitOf(r); const own = ownInputOf(r, id); if (own) { passBy(r); settleStamp(r, unitWas); stampChanged(r); ended.push(own) } }
  for (const r of ended) {
    const a = dateOrd(r.date, r.yr) as number
    const end = ordShift(cut, -1) as number
    if (end <= a) delete r.endDate
    else r.endDate = ordLabel(end, r.yr)
    r.remarks = remarksTyped(r.remarks, r)       // its new last day is printed from its dates (owner D948)
    tillSettle(r)                                // …and a till-date tick the cut overtook goes (owner D953 reading 2)
    r.mod = nowStamp()
    /* who ended it, and when (D629): the admin whose delete this is — or, for a posting that runs by itself on its
       date, the moment alone and no name (state/inputstamp.ts) */
    stampChanged(r)
  }
  /* 3b. every saved week — NOT rewritten since phase 6 (d): each reads without him from his cutoff when its days come
     into memory (engine/overlay.ts). */
  /* 3c. the planning calendar's pucks — a gap, never a splice (the surviving pucks keep their places). The row's day is
     its `date` (state/plan.ts) — this once read `iso`, a field no calendar row carries, so a delete never took him off one
     ([DB-READINESS] group A, phase 2: found moving the calendar to one row each); a NOTE's people too, whatever `kind` it
     was saved with (D684: one kind of section since 9 Oct 26); a note left with neither words nor people is not kept
     (D695's reading). The one strip body, state/plan.ts stripGoneFrom, shared with 3d. */
  for (const e of stripGoneFrom([...PLANPUCKS], id, cutoff).empty) PLANPUCKS.splice(PLANPUCKS.indexOf(e), 1)
  /* 3d. …AND EVERY OTHER SQUADRON'S CALENDAR THAT NAMES HIM (the reshape plan §6.2 B1 — Fable 1 of the full review; D299:
     a delete takes him out of every day still to come). Step 3c reaches only the calendar loaded — the schedule in view's
     — so a master admin deleting a 149 man with 142 in view, or 142's admin deleting a man moved 149 → 142 still on a
     future 149 note, left him there. Each squadron's calendar not loaded is read as stored; where it names him on or after
     his cutoff its stored half joins THIS command (loading those notes first, so each before-image is the note as stored)
     and the same strip is written through it — saved with the delete, rolled back whole with it (state/plan-foreign.ts).
     The commit gate lets the delete change those notes, and only so, though its admin holds no right in that squadron
     (perms.ts section 7, deleteStripsOnly). Both doors reach here: the admin's Delete and a posting's (leavewar/sync.ts). */
  stripOtherCalendars(id, cutoff)
  validate()
}

/* 3d's body: every squadron's calendar but the one loaded, read as stored; only one that names him from his cutoff joins */
function stripOtherCalendars(id: string, cutoff: string): void {
  for (const u of units()) {
    if (!u || u.id === UNIT) continue
    const naming = storedCalendar(u.id).pucks.filter((p: any) => p && p.id != null && Array.isArray(p.ids) && String(p.date || '') >= cutoff && p.ids.includes(id))
    if (!naming.length) continue
    const stored = storedPlan(u.id)
    const locals = naming.map((p: any) => `pp:${p.id}`)
    /* JOINED TO THE DELETE'S OWN COMMAND: applyDelete is handed no transaction (the posting pass calls it too), and a
       command raised inside a running reducer joins it — one envelope, one rollback, no second authorization — so the
       stored half loads his notes and enlists through that join (command/commit.ts dispatch) */
    if (!isInReducer()) throw new Error('applyDelete strips another squadron\'s calendar only inside a command')
    commit({ type: 'person.delete', scope: { module: 'people' }, meta: null, apply: (txn: any) => stored.join(txn, locals) })
    const notes = locals.map(l => stored.get(l)).filter(Boolean)
    const { hit, empty } = stripGoneFrom(notes, id, cutoff)
    const gone = new Set(empty)
    for (const n of hit) { if (gone.has(n)) stored.drop(`pp:${n.id}`); else stored.put(`pp:${n.id}`, n) }
  }
}

/* ---- UNDO AND REDO NEVER PUT HIM BACK (the plan's Round 1 and 2 — Fable F2, Astra A1 / round-2 2) ----
   A restore image that would put a DELETED man on a day (or its sign-offs, a parked plan, a stored week, an input, the
   planning calendar) ON OR AFTER his cutoff is refused — "Hex has been deleted — that change can't be undone" — never
   repaired silently. The undo timeline asks it when it CHOOSES the next step (undo/timeline.ts — a refused step is
   passed over, so the button never stalls behind it; it still guards older steps that share its records) and again just
   before it restores. The record names are the command layer's (state/sched-commit.ts decompose): `days` `<wk>#<di>`,
   `sched.book` `<wk>#<di>` (that day's `sg` sign-offs and `dr` parked plans), `inputs` `<iid>`, `plan` `pp:<id>`, `weekstash`
   `<wk>#<di>` (a saved week's day row — state/weekrows.ts; its other rows name no day he could be put back on). */
// D4069. A date present both before and after may be a landing, as when 20–21 moves to 21–22.
export function _carriedDays(lost: ReadonlySet<string>, gained: ReadonlySet<string>): Set<string> {
  if (lost.size !== gained.size) return new Set()
  const gone = [...lost].filter(day => !gained.has(day)).sort()
  if (!gone.length) return new Set()
  const first = Date.parse(gone[0]!)
  for (const target of gained) {
    const shift = (Date.parse(target) - first) / 86_400_000
    const moved = new Set(gone), landings = new Set<string>()
    // Set iteration visits each displaced day added here, following the whole chain.
    for (const day of moved) {
      const to = addDays(day, shift)
      if (!gained.has(to)) break
      landings.add(to)
      if (lost.has(to)) moved.add(to)
    }
    // Every other day stayed, and no landing overlaps it. Equal counts then account for all of gained.
    if (landings.size === moved.size) return landings
  }
  return new Set()
}

/* DOES THIS STEP REPLAY A WAR APPROVAL OF HIS LEAVE, FROM `from` ON — the one body both restore refusals ask: a deleted
   man's (below, decided once and kept) and a man whose Delete posting has not yet run ([LW-DELETE-POSTING-RESTORE],
   `postingRestoreProblem`, asked fresh). Moved here whole from `deletedRestoreProblem` (1 Nov 26); what counts as an approval is as its comment says:
   a war step's Redo that adds war-approved days for him overall AND from `from`; an Undo that takes a request of his off the
   war from `from` and writes war-approved leave for him there (the Undo of a send-back). */
function replaysApproval(changes: any[], dir: 'undo' | 'redo' | undefined, module: string | undefined, id: string, from: string, type?: string): boolean {
  const lwDays = (row: any): number => (row && row.lw && inInput(row, id) ? inputDates(row).filter(d => d >= from).length : 0)
  /* THE DAYS FROM `from` A REQUEST OF HIS IS TAKEN OFF BY THE STEP — gone from the step altogether, never carried to another
     day (a move carries a bid with its own id). ONE reading for both directions (the fresh code read's finding 1, 1 Nov 26:
     the Undo judged it one record at a time, so the Undo of a block move carrying his approved leave and his bid read as a
     bid taken off the day it had landed on, beside approved leave written back — refused, though the live Move refuses no
     posting day). */
  const takenDays = (): Set<string> => {
    const reqsOf = (list: unknown): RequestRec[] => Array.isArray(list) ? list.filter(r => r?.kind === 'request') : []
    const before = new Map<string, { day: string; bid: RequestRec }>(), after = new Set<string>()
    const landed: { day: string; bid: RequestRec }[] = []
    for (const ch of changes || []) if (ch && ch.collection === 'lw.cell') {
      const parts = String(ch.id || '').split(':')
      if (parts[parts.length - 2] !== id) continue
      const day = parts[parts.length - 1]!
      for (const bid of reqsOf(ch.before)) before.set(bid.id, { day, bid })
      if (ch.op !== 'delete') for (const bid of reqsOf(ch.after)) {
        after.add(bid.id)
        landed.push({ day, bid })
      }
    }
    const removed = [...before.values()].filter(({ day, bid }) => day >= from && !after.has(bid.id))
    if (dir !== 'redo' || type !== 'lw.move' || !removed.some(r => r.bid.state === 'refused')) return new Set(removed.map(r => r.day))

    // D4069. A move re-files each carried slice with a fresh iid (doorMoveApproved).
    // Match its original filing, kind and hours, then require one shift for all moved days.
    const carried = new Map<string, Win[]>()
    const land = (day: string, win: Win) => carried.set(day, [...(carried.get(day) ?? []), win])
    for (const { day, bid } of landed) {
      const old = before.get(bid.id)
      if (old && old.day !== day && bid.state !== 'refused') land(day, requestWin(bid.code))
    }
    const filings = new Map<string, { win: Win; lost: Set<string>; gained: Set<string> }>()
    for (const ch of changes) if (ch?.collection === 'inputs') {
      for (const side of ['before', 'after'] as const) {
        const row = ch[side]
        if (!row?.lw || !inInput(row, id) || (side === 'after' && ch.op === 'delete')) continue
        const win = takenWindow(row)
        const key = JSON.stringify([row.lw, row.lwU, row.by, row.at, row.type, win])
        const part = filings.get(key) ?? { win, lost: new Set<string>(), gained: new Set<string>() }
        for (const d of inputDates(row)) (side === 'before' ? part.lost : part.gained).add(d)
        filings.set(key, part)
      }
    }
    for (const { win, lost, gained } of filings.values()) {
      for (const d of _carriedDays(lost, gained)) land(d, win)
    }
    return new Set(removed.filter(({ day, bid }) => bid.state !== 'refused' ||
      !carried.get(day)?.some(w => overlaps(w, requestWin(bid.code)))).map(r => r.day))
  }
  if (dir === 'redo') {
    if (module !== 'lw') return false
    const all = (row: any): number => (row && row.lw && inInput(row, id) ? inputDates(row).length : 0)
    let grew = 0, added = 0
    for (const ch of changes || []) if (ch && ch.collection === 'inputs') {
      const a = ch.op === 'delete' ? null : ch.after
      grew += all(a) - all(ch.before); added += lwDays(a) - lwDays(ch.before)
    }
    if (grew > 0 && added > 0) return true
    /* …AND DAY BY DAY, NOT ONLY AS A NET SUM ([LW-DELETED-REDO-NETSUM], the security read of 7d0c12b24, 4 — built 1 Nov 26):
       one war step that approves his refused 13 Jul AND sends back his approved 10 Jul nets nothing (+1 −1), so the sum let
       its Redo through. A war step's Redo is refused, too, when it takes a request of his off a day from `from` — the
       request gone from the step altogether, not carried to another day — and leaves his war-approved leave on that same
       day at a time of it where there was none (by its half or its typed hours — takenWindow; the scenario designer's F1: keyed by the day
       alone, a morning approved beside an afternoon sent back left the day "held" both before and after): that is an
       approval of the day, whatever else the step did. Asked of every war writer before it
       was built (the item's caution, RR-A — it must never refuse what the live door allows): only the approval door
       (sync.ts doorApprove — Approvals, Approve all, the windows' Approve, Auto-approve's placeApproved) turns a request into
       war-approved leave, and the live door refuses his days from `from` (approveWhy — refusedWhole, postingOutWhy); a move
       carries a bid with its own id and lands approved leave only where no live bid stands (sync.ts doorMoveApproved,
       'occupied'); a re-typed approved leave (decideApproved) takes no request; a filing (doorFile) writes no war mark;
       the inputs door's swap of a bid for a notice is an Inputs-page step, never `lw` (finding B, above). */
    const taken = takenDays()
    if (!taken.size) return false
    /* his war-approved leave's time on each day (minutes, its half or the whole day), before the step and after it */
    const winsOn = (side: 'before' | 'after'): Map<string, Array<readonly [number, number]>> => {
      const out = new Map<string, Array<readonly [number, number]>>()
      for (const ch of changes || []) if (ch && ch.collection === 'inputs') {
        const row = side === 'after' ? (ch.op === 'delete' ? null : ch.after) : ch.before
        if (!row || !row.lw || !inInput(row, id)) continue
        const win = takenWindow(row)
        for (const d of inputDates(row)) out.set(d, [...(out.get(d) ?? []), [win[0], win[1]] as const])
      }
      return out
    }
    /* is [a, b] wholly inside what `list` covers (a morning 0–720 and an afternoon 721–1439 together cover the day) */
    const covered = (list: ReadonlyArray<readonly [number, number]>, a: number, b: number): boolean => {
      let at = a
      for (const [x, y] of [...list].sort((p, q) => p[0] - q[0])) {
        if (x > at) break
        if (y >= at) at = y + 1
        if (at > b) return true
      }
      return at > b
    }
    const had = winsOn('before'), has = winsOn('after')
    return [...taken].some(d => (has.get(d) ?? []).some(([a, b]) => !covered(had.get(d) ?? [], a, b)))
  }
  if (!takenDays().size) return false
  return (changes || []).some(ch => !!ch && ch.collection === 'inputs' && ch.op === 'put' && lwDays(ch.after) > 0)
}

/* ---- A DELETE POSTING NOT YET RUN ([LW-DELETE-POSTING-RESTORE], found 31 Oct 26, built 1 Nov 26) ----
   Undo and Redo never put back an approval of his leave on a day from his posting-out date, which the live Approve refuses
   (his D1545: a posting out with the Delete outcome keeps refusing his leave from its date — the two doors agree, D754).
   Every other posting refuses nothing (D1541), and once the Delete posting has run he is deleted and `deletedRestoreProblem`
   answers. Asked by the timeline's restoreRefusal — fresh on every Undo and Redo, never kept with the step as a delete's is
   — because a posting can be moved, taken back ("Undo post out") or given another outcome, and the same Redo must then go
   back. The days are the live door's (leavewar/sync.ts postingRefusedFrom); what counts as an approval is
   `replaysApproval`'s, the deleted man's own body: a move, a shortening, a delete or an Inputs-page edit of his leave is no
   approval and passes. (First built for every posting as [LW-POSTED-OUT-RESTORE], 057ca75ab, and reverted under D1541.) */
export function postingRestoreProblem(changes: any[], dir: 'undo' | 'redo', module?: string, type?: string): string | null {
  for (const id of postingOutIds()) {
    const from = postingRefusedFrom(id)
    if (!from) continue
    if (replaysApproval(changes, dir, module, id, from, type)) return postingRestoreWhy(id, dir)
  }
  return null
}

const holds = (v: any, id: string): boolean => { try { return JSON.stringify(v ?? null).includes(`"${id}"`) } catch (_e) { return false } }
export function deletedRestoreProblem(changes: any[], dir?: 'undo' | 'redo', module?: string, type?: string): string | null {
  const gone = Object.keys(PEOPLE).filter(id => (PEOPLE as any)[id] && (PEOPLE as any)[id].deleted)
  if (!gone.length) return null
  /* the accounts the step would leave — one row per account since [DB-READINESS] group A, phase 4.4: an account row put
     back that is his, or a step leaving NO account row, which the loader reads as the seeded list (accounts.ts
     accountsAfter; Fable's final read, F5) — would bring his sign-in back */
  const accts = accountsAfter(changes)
  if (accts) for (const id of gone) if (accts.some((a: any) => a && a.pid === id)) return `${(PEOPLE as any)[id].cs} has been deleted — that change can't be undone`
  /* …AND NEVER AN APPROVAL OF HIS LEFTOVER BID PUT BACK ([LW-DELETED-NO-ROW-APPROVE], 30 Oct 26 — his D1447, reading R21: a
     man deleted on Admin → Users keeps the refusal of his leftover pending leave; R3-6: "in every door"). The days before his
     cutoff keep his record (D299), so the check below lets a past input of his come back — but the Undo of a send-back made
     after his delete is that refused approval replayed: the step takes a request of his off the war (`lw.cell
     <war>:<pid>:<date>`, a request in what is there now and not in what it leaves) and writes the leave the war approved for
     it (an `inputs` row carrying `lw`, holding him). A war-approved leave of his put back WITHOUT taking a request away (the
     Undo of its delete) is his past kept, and passes. (This request test is an UNDO's only, since the second fix round: a
     Redo is judged by the war count below — the paragraphs that follow say how it came to be so; the code read of 7d0c12b24,
     its tidiness note 2.)
     …AND A REDO THAT APPROVES HIS LEAVE IN ANY FORM (the blind code read of 14403cf57, finding 1): Auto-approve places and
     approves in ONE gesture (store.ts placeApproved — the bid window and the drag window), so its step takes no request off
     the war, and its Redo wrote approved leave for a man deleted since. A Redo re-takes a step made forward, and a forward
     step that ADDS days of war-approved leave for him — an approval, a place-and-approve, an approval that extends a leave —
     is an approval; one that moves, shortens or deletes his leave, or edits its words, adds none and passes. An Undo keeps
     the request test above: an Undo that adds war-approved days without taking a request is the Undo of a delete — his past.
     …ONLY FOR A MAN REFUSED WHOLE (the read's finding 2): a Delete POSTING that has run marks him deleted too, yet his days
     before the posting's date still approve at the live door (D1447 R20, D1436 — sync.ts refusedWhole, the one body
     approveWhy asks); his days from the cutoff are refused by the check below, as for every deleted man.
     …FROM THE DAY THE LIVE DOOR REFUSES (the narrow read of fdc66f528, finding 1): a Delete posting dated before the day it ran
     deletes him only from the run day, and his days between keep their records — the live door refuses them, so every count
     and test here reads only his days from `refusedFrom` (sync.ts — '' every day for a man refused whole).
     …AND ONLY THE WAR'S OWN STEPS ARE COUNTED AS APPROVALS (its finding 2): an admin's Inputs-page edit that lengthens his
     war-approved leave keeps the war's mark (ui/inputedit.tsx) and is allowed live after his delete (D321 (10)); what tells
     it from an approval is the step's module — a war step is `lw` (`lw.decide`, `lw.placeApproved`), an Inputs-page step
     `inputs`.
     …A MOVE ADDS NO DAYS, EVEN ACROSS THE FIRST REFUSED DAY (the narrow read of the second fix round, `read-fix2.md`
     finding A, [LW-DELETED-RESTORE-OVERREFUSE] — built 31 Oct 26): counted only from `from`, a war move of his approved leave
     from before that day to after it read as adding days, and its Redo was refused for good, though the same move live goes
     through. A war step's Redo is refused only when it adds days of war-approved leave for him OVERALL and adds days from the
     first refused day — an approval, a place-and-approve, an approval that extends a leave into the refused days.
     …AND ONLY A WAR STEP APPROVES (its finding B): every other Redo that takes a request of his and writes war-marked leave
     is the inputs door's swap — an admin's Inputs-page edit that lengthens his war-approved leave over his own pending bid,
     the bid swapped for a notice — which is allowed live after his delete (D321 (10)); the read's survey of every writer
     found no other. So no Redo falls to the request test; an Undo keeps it. (Since 1 Nov 26 both directions read which
     requests a step takes with one body, over the whole step — `replaysApproval`'s `takenDays` — and a war step's Redo is
     asked it too, day by day: [LW-DELETED-REDO-NETSUM].) */
  for (const id of gone) {
    const from = refusedFrom(id)
    if (from == null) continue
    if (replaysApproval(changes, dir, module, id, from, type)) return `${(PEOPLE as any)[id].cs} has been deleted — that change can't be undone`
  }
  for (const ch of changes || []) {
    if (!ch || ch.op !== 'put') continue
    const v = ch.after, rid = String(ch.id || '')
    for (const id of gone) {
      const cut = String((PEOPLE as any)[id].deletedFrom || '')
      let hit = false
      if (ch.collection === 'days') { const [wk, di] = rid.split('#'); hit = !!wk && dayIso(wk, +di) >= cut && holds(v, id) }
      else if (ch.collection === 'sched.book') { const [wk, di] = rid.split('#'); hit = !!wk && di != null && dayIso(wk, +di) >= cut && (holds(v && v.sg, id) || holds(v && v.dr, id)) }
      else if (ch.collection === 'weekstash') {
        const [wk, di] = rid.split('#')
        if (wk && di != null && /^[0-6]$/.test(di)) { try { const row = typeof v === 'string' ? JSON.parse(v) : v; hit = dayIso(wk, +di) >= cut && (holds(row && row.d, id) || holds(row && row.sg, id) || holds(row && row.dr, id)) } catch (_e) { hit = false } }
      }
      /* an input of his on ANY day from his cutoff — not only one that STARTS there: one that starts before it and runs on
         past it put him back on those days (the security read of 7d0c12b24, 4 — an Inputs-page lengthening's Redo) */
      else if (ch.collection === 'inputs') hit = !!v && inInput(v, id) && inputDates(v).some(d => d >= cut)
      /* one calendar row per record since phase 2 (`plan/pp:<id>`); its day is its `date` */
      // eslint-disable-next-line react-doctor/js-set-map-lookups -- each calendar row's own short list of people, searched once for the one man deleted
      else if (ch.collection === 'plan') hit = !!v && String(v.date || '') >= cut && Array.isArray(v.ids) && v.ids.includes(id)
      /* B4 of the change-recording re-test (28 Sep 26): once the one Undo takes roster and settings steps, HIS OWN RECORD
         put back un-deleted, or an accounts list that still holds his account, would bring him back whole (D287 — a
         delete is final; a man the war does not hold leaves no posting record to keep the step dead — Fable's red team 10) */
      else if (ch.collection === 'people') hit = rid === id && !!v && !v.deleted
      if (hit) return `${(PEOPLE as any)[id].cs} has been deleted — that change can't be undone`
    }
  }
  return null
}

/* ---- THE DOOR — the admin's delete (Admin → Users' "Delete account", its second tap) ----
   A string back is the refusal, said on screen; null = done. `dateIso` — the delete's own date (a posting's; blank =
   today); the cutoff is the later of it and today. */
export function deletePerson(id: string, dateIso?: string | null): string | null {
  if (!mayDeletePerson()) return 'Only an admin can delete someone'
  const bad = deleteProblem(id)
  if (bad) return bad
  const cutoff = deleteCutoff(dateIso)
  const pre = stashPreflight(id, cutoff)
  if (pre) return pre
  /* HIS OWN DUE MOVES ARE TOLD FIRST (U2 fix round 4, part 2 — acctlines.ts tellMovesFirst): the delete takes his
     account, and with it everything a move of his not yet told owes — his own lines and "Plan of 149 ended: he moved to
     150" to 149's admins. Here, at the door's outer entry: applyDelete and dropAccountOfPid run inside the command,
     where the telling could only wait until he was gone. */
  const acct = accountOfPid(id)
  if (acct) tellMovesFirst(acct.id)
  return saidOf(commit({
    type: 'person.delete', scope: { module: 'people' }, meta: null,
    apply: (txn: any) => {
      /* the baseline to LIVE before enlisting, and the bell's image with it (sched-commit.ts resyncBeforeEnlist — fix
         read 9, fault B: a bare resync refused the Delete after a write outside every command) */
      resyncBeforeEnlist()
      txn.enlist(peopleStore); txn.enlist(settingsStore); txn.enlist(schedStore)   // no saved week is written (phase 6 (d))
      /* a man the war does not show (a SANS man with Show SANS off) is caught as the war would draw him BEFORE the mark
         takes him off every projection — so the months he was here keep his row (D299; Astra 3, Fable 3) */
      const frozen = warIdentityIfHidden(id)
      /* (every Plan he held of another squadron ends with him: its admins told "Plan of 149 ended: deleted · Saber" —
         U2L, his D2808; acctlines.ts tellAccess walks the account the delete takes) */
      const was = accessWas()
      applyDelete(id, cutoff)
      /* the war half — his records from the cutoff, his window closed, `gone` (through the sync, the one seam) */
      deletePersonOnWar(txn, id, cutoff, frozen)
      tellAccess(txn, was)
      finishPeopleWrite()
      schedApplyEnd()
      /* …and the schedule's own save step, as every schedule command ends (sched-commit.ts): validate + persist the
         live week at the transaction boundary. Without it the loaded week's emptied days were never filed — a reload
         put him back on every day to come of the week on screen (found by the walk, 27 Sep 26) */
      cmdDeferEffect(() => { HOOKS.reflow(); HOOKS.histPush() })
    },
  }))
}
