/* [ARCH-STACK] Step 2 phase 2 — routing the SCHEDULER through the command gate
   (design §5.1, §8 item 2). ADDITIVE: the interim histPush/persistAll/snapshot
   undo stack are LEFT RUNNING; this only ADDS the auth gate + the record-level
   change stream around the existing write funnel.

   The scheduler's snapshot boundary already IS histSnap()/histRestore() (the
   whole-world undo snapshot). So the command layer models the scheduler as ONE
   EnlistableStore whose capture()/restore() are exactly those two primitives —
   rollback reuses the battle-tested restore rather than a second one that could
   drift — and whose records() decomposes that same world into the logical
   records the stream needs (design §3.1). Enlisting "the scheduler store" is
   therefore identical to taking the undo snapshot, and a command rollback is
   identical to an undo restore.

   Permissions at Step 2 are deliberately PERMISSIVE (anyone): the real edit gate
   (canEditSched at the write path / editMode in the UI) is UNCHANGED and still
   authoritative, so a tighter command permission here could only ADD a refusal
   the app never had and regress a legitimate write. The gate MECHANISM
   (adminOnly/ownOrAdmin, proven in command-auth.test.ts) is in place and every
   write passes through authorize(); its tightening lands with real auth at Step
   5 / stream-driven undo at Step 3. See design §3.5 "real auth at Step 5".

   Edit-log / toast latching is NOT wired here (they are engine-layer, append-
   only and order-insensitive, and a wrapped scheduler write does not roll back
   in live flow at Step 2 — the only rollbacks are the reducer-internal quarantine
   backstop, which restores itself, and a hard-invariant/guard failure that
   well-formed scheduler writes never trigger). Full effect latching lands with
   Step 3, when undo becomes stream-driven and rollback is routine. The MODEL and
   the HOOKS repaint/history effects ARE latched (below), so model atomicity holds.
*/
import type { EnlistableStore, RecordEntry, Scope, CommitResult, Command } from '../command'
import { inputGate, publishGate } from './inputgate-hook'
import {
  commit, commitProjection, definePermission, anyone, registerRecord, registerGuardedStore,
  registerEffectContext, installBaselineInvariants, cmdDeferEffect, CmdRefused,
} from '../command'
import { DAYS } from '../engine/data'
import { arrives, dayNow, lineOn, NEW } from '../engine/overlay'
import { madeAt, newId } from '../engine/newid'
import { hhmm } from '../engine/time'
import { weekKeyOfOrd } from '../engine/weeks-data'
import { workedDays } from '../engine/weekctx'
import { INPUTS, mintInpIds, namedOf, inputAtIso, inputUnitOf, isPlaceholderInput, placeOf } from '../engine/inputs'
import { reconcileDayFiling } from '../engine/slots'
import { ensureRowIds, rowsOf } from '../engine/rowids'
import { SCHED, setDayApproved, publishALDay, unpublishDay, dayCurVer, signClear, signClearPlans, protectedWeek, dayApproved, dayHasChanges } from '../engine/publish'
import { refuseForTime } from './timeguard'
import { dayIso, parseVerId } from '../engine/verid'
import { splitParts, canonicalBook, issuedBook, parseVerN, dayIndexOf, BOOK_BY_KEY, BOOK_BY_DAY, type WeekParts } from './weekrows'
import { mintOrd, sortByOrd } from '../command/ord'
import { reconcileIssuedMarks, parkedAsNow, dayDrafts, curDraftId } from '../engine/drafts'
import { keyDay } from '../engine/keys'
import { CURWEEK } from '../engine/waves'
import { isPreservedWeek, lineSavedIn, stashPlans } from '../engine/weekstash'
import { UNIT, inView } from '../engine/unitview'
import type { OilWorld } from '../engine/oilev'
import { qualify, split } from '../storage/unitid'
import { HIST, histSnap, histRestore, setSchedResync } from './history'
import { setSchedEpilogueHook, HOOKS } from '../engine/hooks'
import { issuedDisclosed, discloseIssued } from './disclosure'
import { PLANPUCKS, DAYRMK } from './plan'
import { storedPlanJoined } from './plan-foreign'
import { NOTICES, noticePass, oilGivenOf, quietOilOf, replacedBidsOf, APP_ACTS, notePassMade, noticeSqInp, sqInpLinesOwed } from './notices'
import { sqInpActor } from './perms'
import { schedulersAsSaved } from './acctlines'
import { WARNOFF, DPREV, FRESH_MS, prunePreviews } from './view'
import { canEditSched } from './auth'
import { deriveActor, isCommitting, isEnlisted, activeEnvelope } from '../command'
import { rederive, daysNamed, baseGroundDay, marksOf } from './holderbase'
import { rowsMoved, type LineMove } from './changelines'
import { commitAs } from '../command/commit'
import { systemActor } from '../command/actor'

/* ---- the scheduler EnlistableStore (a LAGGING BASELINE, decomposed) --------
   [ARCH-STACK] follow-up #1: copy the People pattern. The unrouted board/text/
   stores paths mutate the model IN PLACE and then reach the epilogue, so reading
   LIVE DAYS/SCHED as the before-image would show no diff. Instead records()/
   capture() decompose a lagging BASELINE snapshot string (the last-persisted
   world), advanced to the live world at each command's apply-end (applyEnd) and
   re-synced whenever the world is replaced out-of-band (setSchedResync, via
   history.ts). signature() stays LIVE (histSnap) so the whole-world guard still
   fires (SR-005) — capture()/signature() are DIFFERENT functions now, which is
   why commit.ts guardSnapshot was fixed to read signature(), not the capture
   string. Invariant between commands: SCHED_BASELINE === histSnap(). */
let SCHED_BASELINE: string | null = null
function baseline(): string { return SCHED_BASELINE ?? histSnap() }
/* re-sync the baseline to the CURRENT live world. MUST run after any out-of-band
   replacement of DAYS/SCHED/INPUTS/WARNOFF that does not go through a command:
   registered as the history.ts callback (undo/redo/quarantine/loadWeek/boot BY
   construction) and called explicitly from resetSession + the demo overlay. */
export function resyncSchedBaseline(): void { SCHED_BASELINE = histSnap() }
/* THE BASELINE BROUGHT UP TO MEMORY BEFORE A COMMAND ENLISTS THE SCHEDULER STORE — AND THE BELL'S IMAGE WITH IT (fix read
   8, fault W; fix read 9, fault B — the fresh Opus read's O9-1, Fable 2). Every command that resyncs before enlisting
   calls this, never the bare resync: an input command (commitInputsWith), an admin's Delete (person-delete.ts), the
   posting pass and the posting sheet's Undo post out and Restore (leavewar/sync.ts). After a write outside every command,
   a bare resync left the bell's before-image (taken when the whole-world guard captured the store) lacking that write, so
   the pass told it as this command's change and the gate refused the whole command ("a bell line not as the pass writes
   it") — an unrelated Delete or Undo post out refused. The image is taken again after the resync only while the
   scheduler store is not yet enlisted: the store's before-side is then the resynced baseline too, so what the resync took
   up is no change of the command; once enlisted (a child joining an outer command), the outer image stands. */
export function resyncBeforeEnlist(): void {
  const fresh = !isEnlisted(schedStore.key)
  resyncSchedBaseline()
  tellBegin(fresh)
}
/* dev/test guardrail (R2-06): between commands the baseline must equal live. An
   escape site (a durable write that opened no command) leaves it dirty, so a test
   asserting this after each gesture catches a missed route loudly. The whole-world
   guard does NOT catch this (it only sees changes DURING a command). */
export function schedBaselineClean(): boolean { return baseline() === histSnap() }

/* decompose a histSnap() STRING (the baseline), the same fields history.ts
   serialises (schedFields + d/i/wo/pp/dm). Reads each input row's r.iid DIRECTLY
   — never inpId(r), which MINTS an id as a side effect of being read (SR-006), a
   write to the live world during derivation. A row with no iid yet is skipped
   (R2-07): applyEnd mints them before advancing, so a real baseline never has
   any, and a transient un-minted row must not enter the stream half-formed.

   THE RECORDS FOLLOW THE STORAGE GRAIN ([DB-READINESS] group A, phase 1 — plan §2.9; data-model.md §3): the week is
   split exactly as its stored rows are (state/weekrows.ts) — per day, the day (`days/<wk>#<di>`), its slice of the
   book (`sched.book/<wk>#<di>`: its marks, sign-offs, plans, publish state) and its muted warnings
   (`sched.mutes/<wk>#<di>`); the week's two format stamps alone (`sched.week/<wk>`); every issued version, written
   once (`sched.issuance/<wk>:<verId>~<n>` — the Original is sequence 0), and every Unpublish beside it
   (`sched.retraction/<wk>:<verId>~<n>`). So an Undo step names days, and a change on another day — another person's,
   or the app's own — never blocks it (D148). The derived record set is memoised on the snapshot string: records() runs
   at every enlist and again at the change derivation, both on the same baseline. */
/* THE UNIT IN EVERY ID (multi-squadron batch 1, step 2 — plan §3.4 "Identity, end to end"): every record of the loaded
   week, and every planning calendar record, names the unit in view (engine/unitview.ts), `days/u142@13/07/2026#3`,
   `sched.issuance/u142@13/07/2026:2026-07-15#2~1`, `plan/u142@pp:<id>` (storage/unitid.ts). So a 149 week and a 142 week
   of the same dates are different records in the change stream, its revisions, its permission check, Undo's choice of
   step and the rows they are saved in — never told apart only where they are stored. `wk` below is the QUALIFIED week;
   CURWEEK is its date part. */
let DECOMPOSED: { snap: string; wk: string; m: Map<string, RecordEntry> } | null = null
let SPLIT_WARNED = false
function decompose(snapStr: string): Map<string, RecordEntry> {
  const wk = inView(CURWEEK)
  if (DECOMPOSED && DECOMPOSED.wk === wk && DECOMPOSED.snap === snapStr) return DECOMPOSED.m
  const s = JSON.parse(snapStr)
  const m = new Map<string, RecordEntry>()
  const { i: _i, pp: _pp, dm: _dm, nt: _nt, ...week } = s
  let parts: WeekParts | null = null
  try { parts = splitParts(week, CURWEEK) } catch (e) {
    /* a week the split cannot place (a book from an older build, loaded read-only — protectedWeek) is one opaque record:
       nothing may change it, and its stored rows are never rewritten (state/rowmap.ts skips a preserved week). A live
       week that fails here is a new field with no home in state/weekrows.ts — said once, loudly; its save fails too */
    if (!SPLIT_WARNED) { SPLIT_WARNED = true; console.warn('[sched] the loaded week does not split into rows', e) }
    /* …and a command that would LEAVE a live week in that state is refused, rolled back and said — never "saved" with
       nothing stored (the group-A final read, Fable F4, 30 Sep 26: the row writer skips a week that will not split, so
       every edit after it would have read saved and been lost on reload). A read-only (preserved) week is not asked. */
    if (isCommitting() && !isPreservedWeek(wk)) throw new CmdRefused(`this week can't be saved as rows: ${(e as Error)?.message || e}`)
  }
  if (parts) {
    parts.days.forEach((p, di) => {
      const id = `${wk}#${di}`
      m.set(`days/${id}`, { collection: 'days', id, value: p.d })
      m.set(`sched.book/${id}`, { collection: 'sched.book', id, value: canonicalBook(p.book) })
      m.set(`sched.mutes/${id}`, { collection: 'sched.mutes', id, value: p.wo })
    })
    m.set(`sched.week/${wk}`, { collection: 'sched.week', id: wk, value: { v: parts.week.v, am: parts.week.am } })
    for (const [vn, rec] of parts.is) m.set(`sched.issuance/${wk}:${vn}`, { collection: 'sched.issuance', id: `${wk}:${vn}`, value: rec })
    for (const [vn, meta] of parts.rx) m.set(`sched.retraction/${wk}:${vn}`, { collection: 'sched.retraction', id: `${wk}:${vn}`, value: meta })
  } else {
    m.set(`sched.week/${wk}`, { collection: 'sched.week', id: wk, value: { frozen: week } })
  }
  /* the requests, one record each. Their ORDER is meaningful (runInbound keeps the first value per portion; writers use
     push AND unshift) and rides each request as its own place, `ord` ([DB-READINESS] group A, phase 2 — state/ord.ts):
     a delete→restore puts the request back where it was by its ord, and a new request on top changes ONE record, never
     a list of every id (the old `inputs/__order` record, CMDLF-010, retired with it). */
  for (const r of ((s.i as any[]) || [])) {
    const id = r && r.iid
    if (!id) continue
    m.set(`inputs/${id}`, { collection: 'inputs', id, value: r })
  }
  /* the planning calendar, one record per note or pucks row (`pp:<id>`) and per day title (`dm:<iso>`) — the stored rows
     `PlanningPuck` and `DayRemark` (phase 2); a note's order is its own `ord` too */
  for (const p of ((s.pp as any[]) || [])) {
    if (!p || p.id == null) continue
    const id = inView(`pp:${p.id}`)
    m.set(`plan/${id}`, { collection: 'plan', id, value: p })
  }
  const dm = s.dm && typeof s.dm === 'object' ? s.dm : {}
  for (const iso of Object.keys(dm)) { const id = inView(`dm:${iso}`); m.set(`plan/${id}`, { collection: 'plan', id, value: dm[iso] }) }
  /* the bell's notices, one record each (`notices/<id>` — state/notices.ts): written by the command that changed the
     input, never rewritten, removed only by that command's own Undo */
  for (const n of ((s.nt as any[]) || [])) {
    if (!n || n.id == null) continue
    m.set(`notices/${n.id}`, { collection: 'notices', id: String(n.id), value: n })
  }
  DECOMPOSED = { snap: snapStr, wk, m }
  return m
}
/* the loaded week's records for one command's row writer (state/rowmap.ts) — the committed world after the command,
   which is the baseline its applyEnd advanced to */
export function schedRecordsNow(): Map<string, RecordEntry> { return schedRecords() }
function schedRecords(): Map<string, RecordEntry> { return decompose(baseline()) }

/* [CMDL-FINISH] §3 — the reserved id of the retired whole-order record (CMDLF-010); a write() entry carrying it is
   ignored — the order rides each request's own `ord` since [DB-READINESS] group A, phase 2 */
const INPUT_ORDER_ID = '__order'
const inputIdOf = (r: any) => r && r.iid
const puckIdOf = (p: any) => p && p.id

/* [GLOBAL-UNDO] GU2-009 — CLONE-ON-WRITE. write() applies an undo entry's RECORDED
   inverse image; assigning that image into live state BY REFERENCE would alias the
   entry's stored `after` with the live record, so a later in-place edit would mutate
   the recorded image and corrupt a re-undo (or the history line). Deep-clone at
   every assignment site so live state and the recorded image never share an object.
   Restore is not a hot path, so the clone costs nothing that matters. */
// eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the restored day lands as saving stores it (keys set to undefined dropped), the same image a reload reads; structuredClone would keep them
const cw = <T>(v: T): T => (v == null ? v : JSON.parse(JSON.stringify(v)))

/* the live SCHED field behind each of a day's book-slice fields (state/weekrows.ts) */
const BOOK_FIELD: Record<string, string> = {
  c: 'changes', p: 'pending', ad: 'added', ok: 'dayOK', sg: 'sign', sb: 'signBind', cv: 'cur', dr: 'drafts', cd: 'curDraft',
  cr: 'correcting',
}
/* apply ONE DAY's decomposed `sched.book` record back onto the live book — the exact inverse of decompose()'s per-day
   slice: that day's marks (the keys naming it) replaced, that day's entry of every day-indexed map set or removed; no
   other day is touched. Clone-on-write (GU2-009). */
function applyBookDay(di: number, v: any): void {
  const b = v || {}
  for (const f of BOOK_BY_KEY) {
    const live = (SCHED[BOOK_FIELD[f]] = SCHED[BOOK_FIELD[f]] || {})
    for (const k of Object.keys(live)) if (keyDay(k) === di) delete live[k]
    Object.assign(live, cw(b[f]) || {})
  }
  for (const f of BOOK_BY_DAY) {
    const live = (SCHED[BOOK_FIELD[f]] = SCHED[BOOK_FIELD[f]] || {})
    if (Object.prototype.hasOwnProperty.call(b, f)) live[di] = cw(b[f]); else delete live[di]
  }
}
/* the day a per-day record id names (`<wk>#<di>`), refusing another week's */
function dayOfId(id: string, wk: string): number {
  const h = id.indexOf('#')
  if (h < 0 || id.slice(0, h) !== wk) throw new CmdRefused(`scheduler write: foreign week ${id}`)
  const di = Number(id.slice(h + 1))
  if (!(di >= 0 && di <= 6)) throw new CmdRefused(`scheduler write: no such day ${id}`)
  return di
}

/* [CMDL-FINISH] §3 (F8/GU-007) — the batch, delete-aware, per-collection record
   write for the undo seam. Apply EVERY record back into the live world first,
   THEN one ensureRowIds/mintInpIds + advance the baseline (applyEnd), and defer
   validate + persist (HOOKS.histPush) + notify to the transaction boundary — so
   a multi-store restore never re-validates or persists on a half-applied world.
   A FOREIGN-week write is refused for every week-scoped collection (R2-011); an
   issued record (sched.issuance) is refused unless the restore path passes
   {allowIssued:true} (C7). Called only from a reducer that already enlisted
   schedStore. */
function schedWriteRecords(entries: RecordEntry[], opts?: { allowIssued?: boolean; restore?: boolean }): void {
  /* the QUALIFIED loaded week: a record of another unit's week of the same dates is a foreign week, refused like any other
     (multi-squadron step 2) — it is saved through the week stash's own seam, never written over the schedule in view */
  const wk = inView(CURWEEK)
  let inputsTouched = false, pucksTouched = false
  /* the issuances and retractions this write touches, applied together after the loop (state/weekrows.ts issuedBook) */
  const issued: { now: { is: Map<string, any>; rx: Map<string, any> } | null } = { now: null }
  const issuedNow = () => {
    if (issued.now) return issued.now
    const p = splitParts({ d: DAYS.slice(0, 7), o: SCHED.orig, a: SCHED.als, rt: SCHED.retired }, CURWEEK)
    return (issued.now = { is: new Map(p.is), rx: new Map(p.rx) })
  }
  /* [GLOBAL-UNDO] §11/C3 — on a RESTORE, the derived per-week input landing (acc)
     must be re-reconciled against the restored day records, not trusted from the
     inverse: 'g' is week-relative, and a days-only inverse can drop or add a ground
     row without an accompanying inputs record. So on restore we (1) strip a stored
     'g' from each restored input (on the CLONE, never the recorded inverse — GU2-009),
     and (2) run reconcileDayFiling per touched day AFTER the apply — two-way, so it
     clears a dangling 'g' and re-files a row the day image restored, and NEVER pushes
     a new row (which would land another person's input outside auth/revisions). */
  const restore = !!opts?.restore
  const touchedDays = new Set<number>()
  const restoredIids = new Set<string>(), restoredPersons = new Set<string>()
  const versionOf = (id: string) => {
    const c = id.indexOf(':')
    if (c < 0 || id.slice(0, c) !== wk) throw new CmdRefused(`scheduler write: foreign week ${id}`)
    const vn = id.slice(c + 1)
    if (!parseVerN(vn)) throw new CmdRefused(`scheduler write: no version in ${id}`)
    return vn
  }
  for (const e of entries) {
    switch (e.collection) {
      case 'days': {
        const di = dayOfId(e.id, wk)
        if (e.op !== 'delete') DAYS[di] = cw(e.value)
        if (restore) touchedDays.add(di)
        break
      }
      case 'sched.book':
        applyBookDay(dayOfId(e.id, wk), e.op === 'delete' ? {} : e.value)
        break
      case 'sched.mutes': {
        const di = dayOfId(e.id, wk)
        for (const k of [...WARNOFF]) if (String(k).split('|')[0] === String(di)) WARNOFF.delete(k)
        if (e.op !== 'delete') ((e.value as any[]) || []).forEach(k => WARNOFF.add(k))
        break
      }
      case 'sched.week': {
        if (e.id !== wk) throw new CmdRefused(`scheduler write: foreign week ${e.id}`)
        const v: any = e.value || {}
        if (e.op !== 'delete' && !v.frozen) { SCHED.ridV = v.v; SCHED.amV = v.am }
        break
      }
      case 'sched.issuance': {
        const vn = versionOf(e.id)
        if (!opts?.allowIssued) throw new CmdRefused(`scheduler write: issued record ${e.id} needs allowIssued`)
        const m = issuedNow().is
        if (e.op === 'delete') m.delete(vn); else m.set(vn, cw(e.value))
        break
      }
      case 'sched.retraction': {
        // [GLOBAL-UNDO] §6.1 — an Unpublish is append-only-INTENDED, so no allowIssued gate: an undo of an UNLOGGED
        // unpublish removes the retraction it added (op:'delete'); a LOGGED (disseminated) one is NEVER removed by an
        // inverse (§6.2 GU4-003 / Codex GU-P2-001) — the audit line survives.
        const vn = versionOf(e.id)
        const m = issuedNow().rx
        if (e.op === 'delete') { if (!(m.get(vn) as any)?.logged) m.delete(vn) }
        else m.set(vn, cw(e.value))
        break
      }
      case 'inputs': {
        if (e.id === INPUT_ORDER_ID) break
        inputsTouched = true
        const ix = INPUTS.findIndex((r: any) => r.iid === e.id)
        if (restore) {
          restoredIids.add(e.id)
          if (ix >= 0) for (const p of namedOf(INPUTS[ix])) restoredPersons.add(String(p.p))
          if (e.op !== 'delete') for (const p of namedOf(e.value as any)) restoredPersons.add(String(p.p))
        }
        if (e.op === 'delete') { if (ix >= 0) INPUTS.splice(ix, 1) }
        else {
          const v = cw(e.value) as any
          // strip the DERIVED 'g' landing on a restore; reconcileDayFiling re-derives it
          if (restore && v && v.acc === 'g') delete v.acc
          if (ix >= 0) INPUTS[ix] = v; else INPUTS.push(v)
        }
        break
      }
      case 'plan': {
        /* a note or pucks row (`pp:<id>`) or a day title (`dm:<iso>`) — one record each since phase 2 */
        const v = cw(e.value) as any   // [GLOBAL-UNDO] GU2-009 — clone-on-write
        /* THE ONE PLANNING RECORD, ROUTED (the reshape plan §3.2 A-ii — Astra 2, Opus M1 of round 2). The calendar in memory
           (PLANPUCKS, DAYRMK) is the unit in view's; a record of another squadron is never put on it (multi-squadron
           step 2). It goes instead to THAT squadron's stored calendar — its stored half, state/plan-foreign.ts — which
           must already be joined to this command, having loaded the stored rows it will write before it joined (Opus 4 of
           round 3): never enlisted from here, half-way through the schedule store's write, with no before-image. Not
           joined, the write is refused, as before. (An Undo or Redo of such a record goes to the stored half directly —
           the timeline's per-record store, helper "undo & roles".) */
        const pl = split(e.id)
        if (pl.unit !== UNIT) {
          const stored = pl.unit ? storedPlanJoined(pl.unit) : null
          if (!stored) throw new CmdRefused(`scheduler write: another unit's planning record ${e.id}`)
          stored.write([e], opts)
          break
        }
        if (pl.local.startsWith('dm:')) {
          const iso = pl.local.slice(3)
          if (e.op === 'delete' || v == null) delete DAYRMK[iso]; else DAYRMK[iso] = v
        } else if (pl.local.startsWith('pp:')) {
          const id = pl.local.slice(3), ix = PLANPUCKS.findIndex((x: any) => x && String(x.id) === id)
          pucksTouched = true
          if (e.op === 'delete') { if (ix >= 0) PLANPUCKS.splice(ix, 1) }
          else if (ix >= 0) PLANPUCKS[ix] = v; else PLANPUCKS.push(v)
        } else throw new CmdRefused(`scheduler write: no planning record ${e.id}`)
        break
      }
      case 'notices': {
        /* a notice goes with the change that made it: an Undo removes it, a Redo puts it back as it was */
        const ix = NOTICES.findIndex((x: any) => x && String(x.id) === e.id)
        if (e.op === 'delete') { if (ix >= 0) NOTICES.splice(ix, 1) }
        else { const v = cw(e.value) as any; if (ix >= 0) NOTICES[ix] = v; else NOTICES.push(v) }
        break
      }
      default:
        throw new CmdRefused(`scheduler write: unexpected collection ${e.collection}`)
    }
  }
  /* a restored request or note goes back to its place — its own ord (state/ord.ts) */
  if (inputsTouched) sortByOrd(INPUTS, inputIdOf)
  if (pucksTouched) sortByOrd(PLANPUCKS, puckIdOf)
  if (issued.now) {
    /* the book's Originals, live amendments and retired log, rebuilt from the issuances and retractions as they now
       stand — the same join the saved week's reader runs, so the two cannot disagree (amendments in day / sequence
       order, the order every reader sorts them in) */
    const { o, a, rt } = issuedBook([...issued.now.is], issued.now.rx, CURWEEK)
    SCHED.orig = o; SCHED.als = a; SCHED.retired = rt
  }
  /* [GLOBAL-UNDO] §11/C3 — reland BEFORE applyEnd so the re-derived landings are in
     the baseline snapshot and the emitted envelope (never a stale envelope the next
     forward edit would absorb). Two-way, per touched day; never auto-lands a row. */
  if (restore) for (const di of touchedDays) reconcileDayFiling(di)
  /* [ARCH-STACK] step 4 (clash check B7) — an undo / redo obeys the same absence
     rules as every other door: a restore that would put two leaves on the same
     time, or leave over a medical, is refused with the blocker named */
  if (restore && restoredIids.size) inputGate()?.vetRestore(restoredIids, restoredPersons)
  /* (what one record may hold is held for a restore as for every command — the save boundary's hard check,
     state/store.ts placeholderShapeViolation; the group's own check went with the group, one-rule build step 2 (g)) */
  applyEnd()   // one ensureRowIds/mintInpIds + advance SCHED_BASELINE
  // HOOKS.reflow = validate() + notify(); HOOKS.histPush persists — both released
  // at the transaction boundary (never on a half-applied multi-store world).
  cmdDeferEffect(() => { HOOKS.reflow(); HOOKS.histPush() })
}

/* [GLOBAL-UNDO] §6.2/C5 — the scheduler's postRestore adjustment (wired via
   setUndoHooks). Undo of a PUBLISH boundary is an unpublish: the plain inverse
   restored the pre-publish SIGNED book, but a pulled-back published day must
   re-sign on republish (GU5-005), so clear the sign-offs LAST (after the book
   put). Redo re-publishes via the forward image, whose book already carries the
   cleared signs (setDayApproved signClears at publish) — so redo needs nothing.
   The disclosed audit-line append is Step-5 (nothing is disseminated at Step 3);
   the FORWARD unpublish button already writes it (retireIssued), and a logged
   line is protected append-only in schedWriteRecords above. */
function publishDayOf(entry: any): number | null {
  for (const ch of (entry.forward || [])) {
    if (ch.collection !== 'sched.issuance') continue
    const vn = parseVerN(ch.id.slice(ch.id.indexOf(':') + 1))
    const di = vn ? dayIndexOf(CURWEEK, parseVerId(vn.ver).iso) : -1
    if (di >= 0) return di
  }
  return null
}
export function schedPostRestore(entry: any, dir: 'undo' | 'redo', pulledBack: Array<{ weekId: string; di: number }> = []): void {
  const clear = new Set<number>()
  if (dir === 'undo' && entry?.boundary?.kind === 'publish') {
    const di = publishDayOf(entry)
    if (di != null) clear.add(di)
  }
  /* [HUMAN-RETEST] walk W3 F-w3-1 (24 Sep 26) — a restore of an OLDER step writes that step's image
     of the whole week's sign-off record, which still carries the sign-offs a later publish spent.
     Undoing a publish cleared them once, here; the very next Undo ("a sign-off", even on another
     day) wrote them all back, and "Publish day" then worked with nobody re-signing. So every day
     whose later publication has been pulled back (the timeline hands them over) is cleared again —
     only for a day whose sign-off record this restore wrote — the sign-offs are one record per day now ([DB-READINESS]
     group A, phase 1), so a restore that never wrote that day's cannot have handed its spent sign-offs back. */
  const wroteBook = new Set<string>((entry?.forward || []).filter((ch: any) => ch.collection === 'sched.book').map((ch: any) => String(ch.id)))
  /* the day keys name the unit (`u142@13/07/2026#2` — storage/unitid.ts, multi-squadron step 2): only the unit in view's
     loaded week is cleared here; another unit's day is never the one on screen */
  const wk = inView(CURWEEK)
  for (const d of pulledBack) if (d.weekId === wk && wroteBook.has(`${wk}#${d.di}`)) clear.add(d.di)
  if (!clear.size) return
  // every plan of the day re-signs, the parked ones too — the same as the Unpublish button (AM34, AM32)
  for (const di of clear) { signClear(di); signClearPlans(di) }
  /* [GLOBAL-UNDO] Fable#1 / Codex GU-P2-004 — signClear runs AFTER schedWriteRecords'
     applyEnd() already advanced SCHED_BASELINE, so without this the lagging baseline
     stays SIGNED while live is cleared. The restore envelope still captures the clear
     (its diff reads LIVE at finalize), but the NEXT unrelated scheduler edit would
     diff against the stale signed baseline and ABSORB the sign-clear into its own
     entry — and undoing that edit would silently re-sign the pulled-back day. Advance
     the baseline to the sign-cleared live state so the next edit derives cleanly. */
  resyncSchedBaseline()
}

export const schedStore: EnlistableStore = {
  key: 'scheduler',
  capture: () => { tellBegin(); return baseline() },  // the before-image + rollback source (lagging); and the bell's own before-image
  restore: (snap) => { histRestore(snap as string) }, // histRestore re-syncs the baseline itself
  records: schedRecords,
  signature: () => histSnap(),                        // LIVE — keeps the whole-world guard (SR-005)
  write: schedWriteRecords,
}
/* (a bell line owed by another store's command — engine/hooks.ts bellEnlist, state/acctlines.ts) */
HOOKS.bellEnlist = (txn: any) => { if (!isEnlisted(schedStore.key)) { resyncBeforeEnlist(); txn.enlist(schedStore) } }
HOOKS.bellEnd = () => applyEnd()

/* the ONE shared apply-end: mint the ids histPush would mint in phase 8 (but it
   is LATCHED until then, AFTER the baseline would advance — SR-006), then advance
   the baseline to the new live world. Folded into BOTH commitSched and
   commitPublish (SR-001), and idempotent so a nested child-join re-running it is
   harmless. materializeSigns is GONE — the sign readers are non-mutating now. */
function applyEnd(): void {
  keepIdsOnTheirDays()
  ensureRowIds(DAYS)
  mintInpIds()   // the requests' ids AND their places in the list (engine/inputs.ts — phase 2)
  /* the planning notes' places, one `ord` per row, minted beside their ids ([DB-READINESS] group A, phase 2 — plan
     §2.3): only a row with none, or one a writer moved, takes a new one */
  mintOrd(PLANPUCKS, puckIdOf)
  tellPass()
  // After the last write and id mint, while this command still owns both images and its one Undo step.
  if (isCommitting() && !protectedWeek()) reconcileIssuedMarks(touchedDays())
  SCHED_BASELINE = histSnap()
  afterCommandPass()
}

/* THE BELL TELLS HIM (the one-rule build's step 7, 12 Oct 26 — owner D755 (3), D760, D769; the plan §4.10). Every
   command that enlisted the scheduler ends here, BEFORE the baseline moves: each input as it stood before the command
   (the lagging baseline's own records — already worked out when the command enlisted) is set against the list as it
   stands, and whoever is in a changed input, and whoever filed it, gets a notice — inside this command, so its Undo
   takes the notice back with the change. Worked out from the two images, never raised by a door: a door added later
   cannot change an input and tell nobody.
   ONLY A PERSON'S OWN ACT TELLS: a restore (an Undo or a Redo puts back the recorded notices themselves), a load, a
   seed, a change arriving from another device and a reconciler's projection make none. Two commands are the APP's own
   act on a man — a delete and a posting run on its date: the others in his inputs are told with no name (R12).
   ONE COMMAND, ONE TELLING. This end runs more than once inside a command whose reducer raises a nested one (a child
   joins its parent and ends here first — saving an input for several does: the record, then its list), and each run
   moves the baseline. So the command's FIRST run keeps the inputs as they stood before the command, and every later
   run takes back what an earlier run of the same command told and works the whole command out again from that first
   image — a person gets one notice for what the command did to an input, never one a run. */
/* (a posting whose date is today runs inside the admin's own `lw.postout`; one whose date arrives later runs as the
   reconciler's `lw.postoutRun`, a projection — both are the posting acting, and both tell with no name; the list is
   state/notices.ts APP_ACTS, which the commit gate reads too: a line with no maker rides only in one of these) */
/* THE WAR'S OWN DOORS, which tell a man about his leave in ONE line of their own (M4 9.2, B1 — notices.ts skipLw): every
   Leave War command but a posting (which keeps telling, with no name) and a filing (a course, an overseas duty — no war
   leave of its own) */
const warDoor = (type: string): boolean => type.startsWith('lw.') && !APP_ACTS.has(type) && type !== 'lw.file'
const TOLD = new WeakMap<object, { before: Map<string, any>; was: OilWorld; made: Set<string> }>()
/* whose commands tell: a person's own, and the app's own acts on a man whatever raised them — never a restore, a seed
   or a change arriving from another device */
const tells = (env: { origin: string; type: string }): boolean =>
  env.origin === 'user' || (env.origin === 'projection' && APP_ACTS.has(env.type))
/* THE BEFORE-IMAGE IS TAKEN WHEN THE COMMAND FIRST REACHES THE SCHEDULER'S STORE — at its enlist (schedStore.capture),
   and before an input command brings the baseline up to the live list (commitInputsWith) — never at the first END.
   A save that changes an input and then raises a nested input command (a time typed on one man's own Unavailable row:
   he is given an input of his own, then it is saved) had moved the baseline before any end ran, so the first end saw
   the cut already made and the two people left in the shared leave were told nothing — found by the older tests
   re-expressed, 12 Oct 26. */
/* …AND THE WORLD THE CHANGE WAS MADE IN (`was` — 30 Dec 26, his D4766 to D4768): the loaded week's days beside the inputs, from the
   same records, so the bell can ask who an input earned for before the save as it stood then (engine/oilev.ts inputEarns): read of the
   world after, one who had stood behind its ALL AVAIL and was added by name was busy with it already. Pointers to what is already
   read, never copies. Of a week not on screen its stored copy serves both sides: no command that changes an input writes one. */
function tellBegin(rebase = false): void {
  const env = activeEnvelope()
  if (!env || !tells(env)) return
  const had = TOLD.get(env)
  /* (rebase: an input command that starts a command of its own takes the image again once the resync has taken up what
     was written outside every command — fix read 8, fault W, commitInputsWith below; never once a pass has told) */
  if (had && !(rebase && !had.made.size)) return
  const before = new Map<string, any>(), days: any[] = []
  for (const r of schedRecords().values()) if (r.collection === 'inputs') before.set(r.id, r.value); else if (r.collection === 'days') days.push(r.value)
  TOLD.set(env, { before, was: { unit: UNIT, wk: CURWEEK, days, inputs: [...before.values()] }, made: had ? had.made : new Set() })
}
/* EVERY ARRIVAL ON THE PROGRAMME IS NUMBERED (D4882; engine/schema.ts Came), here, as the command that brought it ends: an input that is on the Ground or
   the Common Programme of its first day and was not on that one before, by the same before-image and list as the notices, whatever door brought it
   (a filing, an Accept, a move, a change of its people, a split). The filing says which, not a row on the screen: a member's command makes
   none. A new time or other named people is no arrival. An Undo puts back the recorded number. One number a command, however often it ends. */
const programmeOf = (r: any): string | undefined => (r && placeOf(r) === 'g' ? `${isPlaceholderInput(r) ? 'c' : 'g'}|${inputAtIso(r.date, r.yr)}` : undefined)
function sheetAt(r: any, iso = inputAtIso(r.date, r.yr)) {
  const unit = inputUnitOf(r) || UNIT, week = iso && weekKeyOfOrd(+iso.replace(/-/g, ''))
  if (!week) return undefined
  const di = [0, 1, 2, 3, 4, 5, 6].find(i => dayIso(week, i) === iso)!
  const here = unit === UNIT && week === CURWEEK, key = unit === UNIT ? week : qualify(unit, week)
  return { of: `${key}#${di}`, day: () => (here ? DAYS : workedDays(key))[di], plans: () => (here ? { list: dayDrafts(di), cur: curDraftId(di) } : stashPlans(key, di)) }
}
/* THE DAY AN INPUT'S LINE STANDS ON, READ OFF THE SAVED ROWS BY ITS NUMBER (D4882; engine/overlay.ts wearsNumber), never worked out from its dates. `img`
   is the input as it is asked about, before a change or after it; `t` the number its line wears. The saved row that wears `t` on a day `img` covers, in
   its squadron's saved days (the week on screen as its holder last saved it, state/holderbase.ts; the other weeks as they are stored): that day. No
   saved row wears it (a member's filing saves no day, D1751): its line is worked out at every read, on the day it starts. The days are asked AS SAVED,
   not as worked out: a week that is not on screen is worked out with the inputs as they already are after the change, so it shows where the line
   will be, never where it was (the plan's reader, 31 Dec 26, find 1). */
const spanOf = (r: any): string => (r ? `${r.date}|${r.endDate || ''}|${r.yr ?? ''}` : '')
function savedLine(img: any, t: string | undefined): string | undefined {
  const id = String(img.iid), unit = inputUnitOf(img) || UNIT, ask = { ...img, came: t ? { t, over: [], under: [] } : undefined }
  if (unit === UNIT) for (let di = 0; di < 7; di++) { const d = baseGroundDay(di); if (d && lineOn([d], id, ask)) return `${unit}|${dayIso(String(CURWEEK), di)}` }
  const far = lineSavedIn(unit, ask)
  return far ? `${unit}|${far}` : undefined
}
const lineDay = (img: any, t: string | undefined): string => savedLine(img, t) ?? `${inputUnitOf(img) || UNIT}|${inputAtIso(img.date, img.yr)}`
// A fresh demo is also a set of first filings: each that no saved day has a row of takes its place by the same rule.
export function seedGroundPlaces(): void { keepCame(new Map(), new Map(), true) }

const NUMBERED = new WeakMap<object, Map<string, string>>()
/* …and kept by its number for the ring's six seconds (D4882): one that comes to a day of a week not on screen has no line to ring yet, so the
   week that comes on screen in that time rings it, for what is left of them (state/store.ts enterWeek). */
const CAME = new Map<string, { n: string; till: number }>()
export function ringCame(which: (src: string) => boolean = () => true): void {
  const now = Date.now()
  CAME.forEach((c, src) => { if (c.till <= now) CAME.delete(src) })
  if (CAME.size) (DAYS as any[]).forEach((d, di) => { for (const g of (d && d.ground) || []) {
    const c = g && g.src && !g.kept && g.arr && which(String(g.src)) ? CAME.get(String(g.src)) : undefined
    if (c && c.n === g.arr) HOOKS.flashAdded(`gr:${di}.${g.rid}.prog`, c.till - now)
  } })
}
/* WHERE EACH INPUT'S LINE WENT IN A COMMAND (D4780; changelines.ts rowsMoved), by the rule just above: an input that came to the programme, or to the other
   of the two, is on the day it was accepted on, else the day it starts; one that stayed there is on the day lineDay reads, before and after */
const MOVES = new WeakMap<object, LineMove[]>()
function linesMoved(before: Map<string, any>, put: Map<string, any>): LineMove[] {
  const now = new Map<string, any>((INPUTS as any[]).filter(r => r?.iid).map(r => [String(r.iid), r])), out: LineMove[] = []
  for (const id of new Set([...before.keys(), ...now.keys()])) {
    const was = before.get(id), r = now.get(id), a = programmeOf(was), b = programmeOf(r), on = put.get(id)
    if (!on && a === b && spanOf(was) === spanOf(r)) continue
    const t0 = was?.came?.t, unit = r && (inputUnitOf(r) || UNIT)
    const from = a && lineDay(was, t0), to = !b ? undefined : on ? `${unit}|${on.iso}` : a?.[0] === b[0] ? lineDay(r, t0) : `${unit}|${inputAtIso(r.date, r.yr)}`
    if (from !== to) out.push({ input: id, from, to })
  }
  return out
}
function keepCame(before: Map<string, any>, made: Map<string, string>, seeding = false): LineMove[] {
  const list = (INPUTS as any[]).filter(r => r?.iid).reverse(), put = new Map<string, any>()
  // An Accept supplies its row. It can be on any covered day, including on a later week.
  DAYS.forEach((d: any, di: number) => {
    for (const g of d?.ground || []) if (g?.src && !g.kept && (g.arr === NEW || (g.arr && g.arr === made.get(String(g.src))))) {
      put.set(String(g.src), { row: g, iso: dayIso(String(CURWEEK), di) })
    }
  })
  const moves = seeding ? [] : linesMoved(before, put)
  const comes = new Set(list.filter(r => {
    const id = String(r.iid), was = before.get(id), on = programmeOf(r)
    if (!on || (seeding && savedLine(r, undefined))) { delete r.came; return false }
    if (made.has(id) || put.has(id)) return true
    /* ITS DATES CHANGED, OR THE PROGRAMME IT IS ON. AN ARRIVAL ONLY WHERE ITS LINE COMES TO ANOTHER DAY THAN IT STOOD ON BEFORE THE PRESS (lineDay, above):
       from the Common Programme to the Ground one or back; or the day its line stood on is no longer one of its days, so it comes to the day it now
       starts; or no day was saved with its line, which is then on the day it starts, and that day is another. While the saved row that wears its number
       is still on a day it covers, whatever its first and last day now are, it came to nothing: the line keeps its place and the input its number
       (a scheduler had accepted it there, D175). Both sides are read off the SAVED days by the number it had before the press. */
    if (on !== programmeOf(was) || spanOf(r) !== spanOf(was)) {
      const t0 = was?.came?.t
      if (programmeOf(was)?.[0] !== on[0] || lineDay(was, t0) !== lineDay(r, t0)) return true
    }
    return false
  }).map(r => String(r.iid)))
  const days = new Map<string, any>(), sheets = new Map<string, Record<string, any>>()
  for (const r of list) {
    const id = String(r.iid)
    if (!comes.has(id)) continue
    const placement = put.get(id), at = sheetAt(r, placement?.iso), t = made.get(id) ?? madeAt(newId('t'))
    made.set(id, t)
    if (placement) placement.row.arr = t
    /* (the day as this one finds it: less the rows a week not on screen already shows of those still to come) */
    /* …AND EVERY PLAN OF THAT DAY THAT IS PARKED, AS IT WOULD READ WERE IT PICKED AT THIS MOMENT (engine/drafts.ts parkedAsNow): the input comes to every
       plan of its day (D4882, D4785), and only now is all its place hangs on known: each sheet's own lines, and the time every line has at this moment.
       Read, never written: the place goes on the input (Came.plans), for a member's command may write no day (D1751); the sheet is written when the
       live day is left (drafts.ts levelPlans). */
    if (at && !days.has(at.of)) {
      const d = dayNow(at.day()), now = d && { ground: d.ground.filter((g: any) => !g.src || !comes.has(String(g.src)) || g.arr === NEW || g.arr === made.get(String(g.src))) }
      days.set(at.of, now)
      if (now) { const p = at.plans(); sheets.set(at.of, parkedAsNow(p.list, p.cur, now)) }
    }
    r.came = arrives(r, at && days.get(at.of), t, at ? sheets.get(at.of) : undefined)
  }
  return moves
}
function tellPass(): void {
  const env = activeEnvelope()
  if (!env || !tells(env)) return
  tellBegin()                                          // a command that reached this end by a door of its own
  const t = TOLD.get(env)!
  if (!NUMBERED.has(env)) NUMBERED.set(env, new Map())
  MOVES.set(env, keepCame(t.before, NUMBERED.get(env)!))
  if (t.made.size) {
    for (let i = NOTICES.length - 1; i >= 0; i--) if (t.made.has(NOTICES[i]!.id)) NOTICES.splice(i, 1)
    t.made.clear()
  }
  const pid = env.actor && env.actor.personId != null ? String(env.actor.personId) : null
  const from = NOTICES.length
  const list: readonly any[] = INPUTS                  // read once, for the two passes below
  noticePass(t.before, list, { actor: pid, app: APP_ACTS.has(env.type), skipLw: warDoor(env.type), replaced: replacedBidsOf(env), quiet: quietOilOf(env), was: t.was, given: oilGivenOf(env) })
  /* …AND THE SQUADRON'S SCHEDULERS, OF A SHARED INPUT DELETED (his D4347, D4490, D4495), AND OF SOMEONE A MEMBER
     WHO MAY CHANGE IT TOOK OFF IT (D4663): worked out from the same two images, taken back and written afresh with the rest at a later end, so a command tells
     each of them once */
  if (pid) {
    const live = new Map<string, unknown>()
    for (const r of list) if (r && r.iid != null) live.set(String(r.iid), r)
    noticeSqInp(sqInpLinesOwed([...t.before].map(([id, b]) => [b, live.get(id) ?? null] as const), sqInpActor(env.actor), schedulersAsSaved), pid, from)
  }
  for (let i = from; i < NOTICES.length; i++) t.made.add(NOTICES[i]!.id)
  notePassMade(env, t.made)                            // the gate's word for "the pass wrote it" (notices.ts passMade — fault M)
}

/* THE WEEK ON SCREEN, WORKED OUT AFTER EVERY COMMAND THAT ENLISTED THE SCHEDULER ([DB-READINESS] group A, phase 6 (c) v3 —
   plan §3 (c) §5; state/holderbase.ts). A command changes, inside itself, only what it means to change — a request, a
   person, a day its holder edits — and all of that is saved as always. What it does to the week on screen (a request's
   row made, re-made or taken away; a deleted man taken off) is worked out AFTER it, at phase 8, from the holder base: so it
   is shown at once, it is nobody's change (the baseline moves on with it, so no command records or saves it), and a
   refused command — rolled back before phase 8 — moves nothing. Registered ONCE per command (a nested command joins its
   outer one's envelope), and it reads that envelope's changes: the days whose rows the command wrote are the ones whose
   base moves (the row writer's own rule). The delete's own after-command overlay folded into it (person-delete.ts). */
let PASS_FOR: unknown = null
/* the step an Undo being made takes back (undo-wire.ts postRestore), for the pass that follows it: the saved day kept under it (holderbase.ts KEPT) */
let UNDOES: number | undefined
export const undoesStep = (seq: number | undefined): void => { UNDOES = seq }
function afterCommandPass(): void {
  if (!isCommitting()) return
  const env = activeEnvelope()
  if (!env || PASS_FOR === env) return
  PASS_FOR = env
  cmdDeferEffect(() => {
    if (PASS_FOR === env) PASS_FOR = null
    const back = env.type === 'undo.restore', undoes = back ? UNDOES : undefined
    UNDOES = undefined
    const changed = rederive({ absorb: daysNamed(env.changes), live: true, step: back ? undefined : env.seq, undoes })
    rowsMoved(env, MOVES.get(env) ?? [])
    /* the baseline ALWAYS follows the pass — it may have changed the book (a deleted man's sign-off, his seat in a parked
       plan) with no day moving, and a stale baseline would charge that change to whoever's command came next, whose
       Undo would then be refused (the FULL check, Fable's final read F2; the delete's own effect resynced unconditionally
       before (c)). The checks and the repaint follow what the pass put on screen (Fable F4). */
    resyncSchedBaseline()
    /* EACH INPUT THIS PERSON'S PRESS BROUGHT ONTO THE PROGRAMME WEARS THE JUST-ADDED RING there (D4882), so that nobody has to look for it: by its number,
       so by every door alike, and never for a new time, an Undo or a look */
    const came = env.origin === 'user' ? NUMBERED.get(env) : undefined
    if (came?.size) { came.forEach((n, src) => CAME.set(src, { n, till: Date.now() + FRESH_MS })); ringCame(src => came.has(src)) }
    if (changed) HOOKS.reflow()
  })
}

/* [DB-READINESS] group A, phase 1.3 (plan §3, R2-07) — a day is one saved row, so the command's own housekeeping must not
   change a day it was not asked to. Two writers did:
   - ensureRowIds re-mints the SECOND of two rows sharing an id, week-wide, first seen first — so a copy landing on
     Monday of a row that stands on Thursday re-keyed Thursday's. The day that already held the id (the command's
     before-image) keeps it; the copy on the other day is cleared here and minted fresh by ensureRowIds. No production
     path is known to copy an id across days (a copy strips ids — engine/rowids.ts stripRowIds); this keeps it so.
   - applyEnd rebuilds marks only on the published days this command touched (touchedDays below). */
const idsOf = (d: any): string[] => {
  const out: string[] = []
  for (const r of rowsOf(d || {})) if (r && typeof r === 'object' && typeof r.rid === 'string' && r.rid) out.push(r.rid)
  for (const n of (d && Array.isArray(d.notes) ? d.notes : [])) if (n && typeof n === 'object' && typeof n.rid === 'string' && n.rid) out.push(n.rid)
  return out
}
function keepIdsOnTheirDays(): void {
  const where = new Map<string, Set<number>>()
  DAYS.forEach((d: any, di: number) => { for (const id of idsOf(d)) { let s = where.get(id); if (!s) where.set(id, s = new Set()); s.add(di) } })
  let before: Map<string, RecordEntry> | null = null
  for (const [id, days] of where) {
    if (days.size < 2) continue
    before ??= schedRecords()
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- each day's own list of row ids, made fresh and searched once for one id (only for an id found on two days): a Set built for it would be read once too
    const keeper = [...days].find(di => idsOf(before!.get(`days/${inView(CURWEEK)}#${di}`)?.value).includes(id))
    if (keeper == null) continue                                  // no day held it before: the first-seen rule stands
    for (const di of days) {
      if (di === keeper) continue
      const d: any = DAYS[di]
      for (const r of rowsOf(d || {})) if (r && r.rid === id) delete r.rid
      for (const n of (d && Array.isArray(d.notes) ? d.notes : [])) if (n && n.rid === id) delete n.rid
    }
  }
}
/* The command can change the day, its marks alone (Save reason without changing it), or the version
   it stands against (Unpublish). Never repair a neighbour's book as a side effect of this write. */
function touchedDays(): number[] {
  const before = schedRecords(), wk = inView(CURWEEK)
  const out: number[] = []
  for (let di = 0; di < DAYS.length; di++) {
    if (!dayApproved(di)) continue
    const id = `${wk}#${di}`, was = before.get(`days/${id}`)?.value, book = before.get(`sched.book/${id}`)?.value as any
    if (was === undefined || !book) continue
    const marks = marksOf(di)
    if (book.cv !== SCHED.cur?.[di] || JSON.stringify(was) !== JSON.stringify(DAYS[di])
      || BOOK_BY_KEY.some(f => JSON.stringify(book[f] || {}) !== JSON.stringify(marks[f]))) out.push(di)
  }
  return out
}
/* the same apply-end for a command that enlists the scheduler store beside others (state/person-delete.ts) */
export const schedApplyEnd = () => applyEnd()

/* ---- command types + the commit helper ----------------------------------- */
export const SCHED_TYPES = {
  slot: 'sched.slot',
  fill: 'sched.fill',
  text: 'sched.text',
  delete: 'sched.delete',
  sectionMove: 'sched.section.move',
  sectionReorder: 'sched.section.reorder',
  inputsWrite: 'inputs.write',
  inputsBatch: 'inputs.batch',
  /* a scheduler's tap on the LATE chip drops the mark, or brings it back, for everyone (owner D1586) — its own type so
     Undo names it and the gate holds it to a scheduler */
  lateOff: 'inputs.lateOff',
  // phase 2b — the publish path (design §3.4)
  approve: 'sched.approve',
  publishAL: 'sched.publishAL',
  // [GLOBAL-UNDO] §6.5 — retract a published day to a working copy (the Unpublish button)
  unpublish: 'sched.unpublish',
  // follow-up #1 — the previously-unrouted paths (rows A–G). Auto-registered by
  // the definePermission loop below. `mutate` is the afterSchedMutate backstop.
  mutate: 'sched.mutate',
  stores: 'sched.stores',
  sign: 'sched.sign',
  signClear: 'sched.signClear',
  warnMute: 'sched.warnMute',
  /* a scheduler note made public or scheduler-only again (D1588) — its own type so Undo names it */
  notePub: 'sched.notePub',
  /* [OIL-SEATS-CAN-EARN] step 11 / [OIL-UNDO-WORDS]. An OIL decision rode the
     `mutate` backstop, so undo called it "a change to the schedule" — inside a
     mode that exists precisely because the schedule must NOT move while OIL is
     being decided. Its own type is what lets the undo bubble name it. */
  oil: 'sched.oil',
  draftRename: 'sched.draft.rename',
  draftDelete: 'sched.draft.delete',
  /* RETIRED ([DB-READINESS] group A, phase 6 (c), 1 Oct 26): a week load's landing — worked out by the load itself now, no
     command (state/store.ts workOutLoadedWeek). Kept declared: nothing raises it. */
  load: 'sched.load',
} as const

/* the scope names the week with its unit, as the records do (multi-squadron step 2) */
const schedScope = (): Scope => ({ module: 'sched', weekId: inView(CURWEEK) })
const inputsScope = (): Scope => ({ module: 'inputs' })

/* run a scheduler mutation `fn` inside a command: enlist the scheduler store
   (snapshot), run the existing in-place write (its HOOKS effects latch and
   release in phase 8), derive the record-level changes, emit. `fn` may return a
   value (writeInputs returns a boolean) which is captured and returned. */
/* `meta` — a fact the command carries to the change stream, never to the gate's decision: `{ key }` names the text box a
   `sched.text` wrote ([AMEND-SMALL-SEEN] item 2 — the change-recording plan B8, §11.7), so Undo's bubble, hover and
   history line can say "a take-off time", never "a note on the schedule". A fact, never a label string (design §8.2). */
function commitSched<T>(type: string, scope: Scope, fn: () => T, meta?: any): { result: CommitResult; value: T } {
  let value!: T
  const cmd: Command = { type, scope, meta, apply: (txn) => { txn.enlist(schedStore); value = fn(); applyEnd() } }
  const result = commit(cmd)
  return { result, value }
}
export function commitSchedVoid(type: string, fn: () => void, meta?: any): CommitResult {
  return commitSched(type, schedScope(), fn, meta).result
}
export function commitInputs<T>(type: string, fn: () => T): T {
  return commitSched(type, inputsScope(), fn).value
}
/* [CMDL-FINISH] §2.2 — the PROJECTION sibling of commitInputs: the LW-originated
   reconciler (historically runOutbound, deleted in [ARCH-STACK] step 4) writes Raptor inputs as a causally-chained
   projection, not a user edit. Raised at phase 8 (woken by the LW edit's deferred
   notify) it ENQUEUEs with the edit's seq as its cause; raised at idle (inside
   lwSyncTurn) it runs as a top-level projection. Same enlist + applyEnd body. */
export function commitInputsProjection<T>(type: string, fn: () => T): T {
  let value!: T
  const cmd: Command = { type, scope: inputsScope(), apply: (txn) => { txn.enlist(schedStore); value = fn(); applyEnd() } }
  commitProjection(cmd)
  return value
}
/* [CMDL-FINISH] §6 — an input batch that also enlists EXTRA stores (the off-week
   weekstash), so a reducer throw (a protected-week refusal) rolls back the whole
   set atomically. Returns the CommitResult so the wrapper can map a refusal (a
   CmdRefused → ok:false) to false, rather than reading a value the throw skipped. */
export function commitInputsWith(stores: EnlistableStore[], type: string, fn: () => void): CommitResult {
  const cmd: Command = {
    type, scope: inputsScope(),
    apply: (txn) => {
      // [CMDL-FINISH] §6 — resync the baseline to LIVE before enlisting, so the
      // captured rollback snapshot reflects any out-of-band (bare) INPUTS write
      // that reached the model before this command (the quarantine funnel's whole
      // reason to exist). A no-op in the normal case (baseline === live between
      // commands); it makes a protected-week refusal's phase-6 rollback restore the
      // true pre-batch state instead of a stale baseline that drops the bare row.
      /* the bell's before-image is taken again AFTER the resync (fix read 8, fault W — the security read's SEC8-5): the
         whole-world guard captures the scheduler store before this reducer runs (command/commit.ts), and its image,
         the lagging baseline, still lacked an input written outside every command since the last one — so the pass
         set that write against the list and told it as THIS command's change, to the people in it and its filer, in
         the actor's name, though no change of it rides this command's envelope. The resync takes that write up as the
         starting point, so the pass tells only what this command itself does, a further change to the same input
         included. The image follows the resync only while the scheduler store is not yet enlisted — the store's
         before-side is then the resynced baseline too, so what the resync took up is no change of the command; once
         enlisted (a child joining an outer command that already enlisted it), what the resync takes up still rides the
         command's changes, and the outer image, holding the outer command's own changes, stands. */
      resyncBeforeEnlist()
      txn.enlist(schedStore); for (const s of stores) txn.enlist(s); fn(); applyEnd()
    },
  }
  return commit(cmd)
}
export function commitSchedValue<T>(type: string, fn: () => T, meta?: any): T {
  return commitSched(type, schedScope(), fn, meta).value
}

/* THE WEEK LOAD'S OWN COMMAND (commitSchedLoad, `sched.load`) is gone ([DB-READINESS] group A, phase 6 (c), 1 Oct 26): the load
   works its week out of band (state/store.ts workOutLoadedWeek) and paints nothing, so there is nothing to latch; the type
   stays declared (its permission and the row writer's skip) for a stream that may still carry one from an older session. */

/* the seam for the previously-unrouted paths. schedWrite is JUST commitSchedVoid
   — no isInReducer branch (R2-03): dispatch already child-joins a reducer-time
   commit (enlisting schedStore into the parent) and enqueues a post-phase one, so
   a raw branch that skipped enlist would trip the whole-world guard when the
   parent is a NON-scheduler command. schedWriteValue captures the return value
   the toasts read (a draft rename/delete label, toggleWarnOff's bool — R2-11). */
/* a rejected command (a conflict/guard rollback) reverted the model while the
   caller's own notify/toast may already have fired — so surface it (design §6
   risk 6). Inert at Step 2 (no conflict checker in production; a well-formed
   scheduler write never rolls back), so the toast never fires today; it is the
   Step-3 safety net. Only an explicit ok:false is a failure (a queued post-phase
   result carries no ok and is left alone). */
function toastFail(r: CommitResult): boolean {
  if ((r as any).ok === false) { HOOKS.toast("Couldn’t save that — try again", 'warn'); return true }
  return false
}
export function schedWrite(type: string, fn: () => void, meta?: any): void { toastFail(commitSchedVoid(type, fn, meta)) }
/* `meta` — as schedWrite's: a fact the command carries to the change stream (a hide carries which warning, in words —
   [WARN-HIDE-KEPT]) */
export function schedWriteValue<T>(type: string, fn: () => T, meta?: any): T {
  const { result, value } = commitSched(type, schedScope(), fn, meta)
  // on a rollback the captured value is stale — return a falsy default so a
  // rename/mute that was reverted does not report success (F-04)
  return toastFail(result) ? (undefined as any) : value
}

/* ---- phase 2b: the PUBLISH path (design §3.4) ---------------------------- */
/* the set of issued verIds currently on the loaded week's book — orig[di].id +
   every als[n].id. The Step-5 database adapter reports these ids as ON THE RECORD
   once the backend acknowledges their write (state/disclosure.ts). */
function issuedIdSet(): Set<string> {
  const s = new Set<string>()
  const orig: any = SCHED.orig || {}
  for (const di of Object.keys(orig)) { const id = orig[di] && orig[di].id; if (id) s.add(String(id)) }
  for (const a of ((SCHED.als as any[]) || [])) { if (a && a.id) s.add(String(a.id)) }
  return s
}
/* the loaded week's issued verIds — what a disclosing path (export/print/session
   -end) reports to the disclosure registry (design §3.4). */
export function currentIssuedIds(): string[] {
  return [...issuedIdSet()]
}

/* report the loaded week's issued versions as ON THE SHARED RECORD.
   OWNER RULING 17 Sep 26: the ONLY caller of this is the Step-5 database adapter,
   on a write the backend has acknowledged. Exports, printing and the session
   ending are NOT boundary events and no longer call it (state/disclosure.ts names
   the superseded rule). Unwired at Step 2: with no shared database, nothing can be
   registered, so every issued version stays freely reversible. */
export function discloseCurrentIssued(): void {
  discloseIssued(currentIssuedIds())
}

/* run a publish writer `fn` inside a command: enlist the scheduler store, run the
   existing in-place publish (its histPush/notify latch + release in phase 8 as
   today; toast stays inline), then — if the write actually MINTED a new issued
   version — declare the publish boundary carrying the new ids (design §3.4). A
   refused/no-op publish mints nothing, so no boundary is declared and (with no
   record change) the commit emits nothing. `crossable` is true while none of the
   new ids is on the shared record yet — which at Step 2 is always, there being no
   shared database. Step 3 reads it to choose silent-reverse vs on-the-record undo. */
function commitPublish(type: string, fn: () => void, di: number): CommitResult {
  const cmd: Command = {
    type, scope: schedScope(),
    apply: (txn) => {
      txn.enlist(schedStore)
      const before = issuedIdSet()
      /* ONE PRESS, ONE MESSAGE ([AMEND-SMALL-SEEN] 1, 28 Sep 26): the publish says what it published ("Published AL1 · 14
         items on Sat only") and the OIL check below may speak in the same breath ("…the SXO desk has no usable times, so
         nobody on it earns OIL"); the toast is one element whose text is replaced, so only the second was ever seen.
         Both are said together, in one line (HOOKS.toastBatch — engine/hooks.ts lists its users). */
      HOOKS.toastBatch(() => {
        fn()
        const added: string[] = []
        for (const id of issuedIdSet()) if (!before.has(id)) added.push(id)
        if (added.length) {
          txn.boundary({ kind: 'publish', ids: added, crossable: !added.some(issuedDisclosed) })
          /* [ARCH-STACK] step 4 (B5) — weekend / PH work meets a clashing leave bid here: since the
             owner's 20–21 Sep 26 answer ("keep the bid and flag the day, both ways") the gate KEEPS the
             bid and flags the day (leavewar/sync.ts publishFlagsBids; register AM48c) — it no longer
             replaces it. (Comment corrected by the amendment re-test, 24 Sep 26.) */
          publishGate()?.(di)
        }
      })
      applyEnd()   // SR-001: commitPublish builds its OWN Command, so it needs the shared advance too
    },
  }
  return commit(cmd)
}

/* first-publish a day (stamps its frozen Original — a sched.issuance record, sequence 0, + the
   publish boundary). Routed additively: the engine setDayApproved runs unchanged
   inside the command. */
/* [END-TIME-GUARD] (his D2612, D2855 E1): a day is never published while an item on it is missing a time — refused here,
   before the command, so nothing is minted and no publish gate runs (state/timeguard.ts says the note). Asked only where
   the engine would publish (the fresh Opus red-team read, 2d): the read-only quarantine keeps the first word, and a press
   on a day already published stays the engine's no-op. Before the signature check, so the greyed button's press says
   the time (D2855 E1). The engine's own publish is untouched — a verbatim port the reference parity pins. */
const TIME_REFUSED: CommitResult = { ok: false, reason: 'refused', message: 'a time is missing' }
export function commitSetDayApproved(di: number, on: any): CommitResult {
  if (on && !protectedWeek() && !dayApproved(di) && refuseForTime(di, 'publish')) return TIME_REFUSED
  return commitPublish(SCHED_TYPES.approve, () => setDayApproved(di, on), di)
}

/* publish one day's changes as its next per-day AL (a new sched.issuance record +
   the publish boundary). */
export function commitPublishALDay(di: number): CommitResult {
  /* [END-TIME-GUARD] (D2612): the same refusal, asked only where publishALDay would issue — the quarantine, "…is still a
     draft" and "No changes to publish" keep their own words (2d); a correction reissues with no change (GU5-001) */
  if (!protectedWeek() && dayApproved(di) && (dayHasChanges(di) || !!(SCHED.correcting && SCHED.correcting[di])) && refuseForTime(di, 'publishAL')) return TIME_REFUSED
  /* the issue step freezes EVERY dotted mark on the day as "changed at ALn" (alIssue), while its
     item count comes from the real difference — so a mark left on a detail that is back at the
     issued value went into the published record as a change AL1 never made ([HUMAN-RETEST] walk
     W1-1, 24 Sep 26; AM20, AM19). So the day's marks are made again first, whatever path left them
     (engine/drafts.ts: the one working-out, since 1 Jan 27 — before, a sweep that could only take a
     stale mark off): what the amendment freezes is what the day differs by, no more and no less. */
  return commitPublish(SCHED_TYPES.publishAL, () => { reconcileIssuedMarks([+di]); publishALDay(di) }, di)
}

/* [GLOBAL-UNDO] §6.5 — retract the latest issued version of a published day back
   to a working copy. Declares an `unpublish` boundary carrying the retracted id
   (the publication barrier §6.3 reads it). Scheduler/admin only, and refused while
   the day is previewing an older version (DPREV). Defers reflow + prunePreviews +
   persistence to the transaction boundary, like the write() seam. */
export function commitUnpublish(di: number): CommitResult {
  const cmd: Command = {
    type: SCHED_TYPES.unpublish, scope: schedScope(),
    apply: (txn) => {
      txn.enlist(schedStore)
      if (!canEditSched() || DPREV.has(+di)) throw new CmdRefused(`unpublish: not permitted for day ${di}`)
      const id0 = dayCurVer(di)
      const disclosed = id0 != null && issuedDisclosed(id0)
      const actor = deriveActor()
      const id = unpublishDay(di, { by: actor.personId ?? actor.id, disclosed })
      if (!id) throw new CmdRefused(`unpublish: day ${di} has no retractable latest version`)
      // applyEnd sees the change of current version even if the working day itself did not move.
      txn.boundary({ kind: 'unpublish', ids: [id], crossable: !disclosed })
      applyEnd()
      cmdDeferEffect(() => { prunePreviews(); HOOKS.reflow(); HOOKS.histPush() })
    },
  }
  return commit(cmd)
}

/* ---- one-time registration (called from initStore) ----------------------- */
let registered = false
export function registerSchedCommandLayer(): void {
  if (registered) return
  registered = true
  installBaselineInvariants()
  SCHED_BASELINE = histSnap()   // the seed/hydrated world is the first baseline (mirrors People)
  // the re-sync callback fires from history.ts histInit/histRestore, covering
  // undo/redo/quarantine/loadWeek/boot by construction (R2-07: registered at
  // module-eval via wireStore, so a loadWeek/histInit without initStore is covered)
  setSchedResync(resyncSchedBaseline)
  // the afterSchedMutate BACKSTOP (rows A/A2/B): when the board epilogue runs
  // OUTSIDE a command, wrap it so the preceding in-place mutation is captured.
  // ALWAYS commitSchedVoid — never a raw branch (SR-I-001/F-03, the same reason
  // schedWrite drops it): dispatch child-joins a reducer-time call (enlisting
  // schedStore into the parent, even a NON-scheduler one, so the guard is not
  // tripped) and ENQUEUES a post-phase one (isCommitting() is true in phase 8/9
  // too, so a raw branch there would apply + advance the baseline while emitting
  // nothing). No current caller reaches those cases, but the safe form costs
  // nothing and removes the trap.
  setSchedEpilogueHook((raw) => { toastFail(commitSchedVoid(SCHED_TYPES.mutate, raw)) })
  // permissive gate at Step 2 (see the file header) — the real gate is unchanged
  for (const t of Object.values(SCHED_TYPES)) definePermission(t, anyone)
  registerGuardedStore(schedStore)
  // the suppression-context token: a deferred histPush must see HIST.lock as it
  // was when the effect was raised, so a lock-wrapped forward batch records
  // exactly as today (Codex R4-001 / Fable R4-2).
  registerEffectContext({
    key: 'HIST.lock',
    capture: () => HIST.lock,
    install: (snap) => { const prev = HIST.lock; HIST.lock = snap as boolean; return () => { HIST.lock = prev } },
  })
  // the derived registry entries for the scheduler's logical records (§3.1)
  // [DB-READINESS] group A, phase 1 — the records follow the stored rows (state/weekrows.ts)
  // multi-squadron step 2 — each a unit's: its id leads with the unit (storage/unitid.ts)
  registerRecord({ key: 'weeks:<unit>@<wk>#<di>', cls: 'record', collection: 'days', module: 'scheduler' })
  registerRecord({ key: 'weeks:sched.book/<unit>@<wk>#<di>', cls: 'record', collection: 'sched.book', module: 'scheduler' })
  registerRecord({ key: 'weeks:sched.mutes/<unit>@<wk>#<di>', cls: 'record', collection: 'sched.mutes', module: 'scheduler' })
  registerRecord({ key: 'weeks:sched.week/<unit>@<wk>', cls: 'record', collection: 'sched.week', module: 'scheduler' })
  registerRecord({ key: 'weeks:sched.issuance/<unit>@<wk>:<verId>~<n>', cls: 'record', collection: 'sched.issuance', module: 'scheduler' })
  registerRecord({ key: 'weeks:sched.retraction/<unit>@<wk>:<verId>~<n>', cls: 'record', collection: 'sched.retraction', module: 'scheduler' })
  registerRecord({ key: 'inputs:<iid>', cls: 'record', collection: 'inputs', module: 'inputs' })
  // [DB-READINESS] group A, phase 2 — the planning calendar one record per note / pucks row and per day title
  registerRecord({ key: 'plan:<unit>@pp:<id>', cls: 'record', collection: 'plan', module: 'plan' })
  registerRecord({ key: 'plan:<unit>@dm:<iso>', cls: 'record', collection: 'plan', module: 'plan' })
  // the bell's notices, one record a person told (state/notices.ts) — made inside the input command that owes them
  registerRecord({ key: 'notices:<id>', cls: 'record', collection: 'notices', module: 'inputs' })
}
