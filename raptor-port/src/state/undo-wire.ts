/* [GLOBAL-UNDO] §13 phase 2 — the LIVE cutover wiring (design §8/§9, plan Rev 3
   step 7 / "2.3 remaining").

   This is the ONE place the global undo timeline is turned on in production: it
   installs the stream subscriber, registers the three real stores against the
   collections they own, declares the cut-over module set, and supplies the app
   hooks the engine calls during a restore (view-snap, bubble, locks, publish-day
   resolve, the per-entry publish adjustment). Until this runs, `cutover` is empty
   and globalUndo/globalRedo are no-ops — the engine records but drives nothing.

   Called once from main.tsx after both history baselines are taken (histInit /
   lwHistInit) and before the probe bridge. Kept OUT of main.tsx itself so the
   whole cutover — every hook and every registration — reads in one file, and so
   the button retarget (§9) imports the same helpers.

   Ordinary TS/React-layer style (new file). */
import { logReversed, reversalWords } from './changelines'
import { describeFor } from '../undo/describe'
import { elogStepId } from '../engine/editlog'
import { roleStore, invalidateRoleTargets } from './mission-roles'
import { decodeRoleId } from '../engine/mission-role'
import { peopleStore, settingsStore } from './people-settings-commit'
import { rosterRestoreProblem } from './roster-restore'
import { seedAccounts, seedAccountRow, levelIn, accountById, ACCOUNT_PFX, REQ_PFX, signedInAccount, adminNow, masterRightLeft, plansOnMembers, accountsAfter, ACCOUNTS_LIST, mayGivePlanNow, mayGivePlanByAccount, makeAdminUndoWords, readAccounts, madeAdminAcct, adminLineAudience } from './accounts'
import { unitRows, seedUnitRow, homeOn, unitRowsBefore, unitRowsAfter, unitById, madeAdminsNow, grantRowHolds, datedBreach } from './units'
import { trackerWaitsOn } from '../tracker/undo-bridge.js'
import { setDescribeUnits } from '../undo/describe'
import { store } from '../engine/hooks'
import { deletedRestoreProblem, onlyHisAwardBack } from './person-delete'
import {
  installUndo, registerUndoStore, setCutoverModules, setUndoHooks, setDescribeNames,
  restoreMark,
} from '../undo'
import { isAccessChange } from './access-change'
import { endedOf, moveIn } from './undo-ended'
import { HOOKS } from '../engine/hooks'
import { begunNote, endedNote } from '../undo/notes'
import { verifiedReplay, verifiedWarRestore, restoreOffAt, restoreDir, applyingRestore, stepSeqs, outOfBandWords, changedByWords, switchBackWords, globalUndo, globalRedo, type LeaveConflict, type PendingLanding } from '../undo/timeline'
import { filedForOther, ownPart, setInputReplayCheck, lwClosedKeys, setLwRestoreCheck, restoreRedated, restoreStood, setRestoreOffAt, setRestoreDir, setRestoreLine, lwUnitNow, trkUnitNow, pageUnit, isAdmin, restoreLeavesOut, setRestoreGrantCtx, madeAsAdmin, inputWhoProblem, pageOffered, myUnit, type RestoreGrantCtx } from './perms'
import { refuse, saidNote, UNSAID, closeOpen, askDiscardAt, closeWarWork, type DiscardWhich } from './guard'
import type { RecordCtx, UndoEntry } from '../undo/types'
import type { Change } from '../command'
import { commandStream, deferEffect, deriveActor } from '../command'
import { setRecordKeyHook } from '../command/commit'
import { weekOf, dayKeyOf, recordKeyIn, stampOf } from '../undo/derive'
import { todayIso } from './units'
import { schedStore, schedPostRestore, undoesStep } from './sched-commit'
import { weekstashStore, loadWeek, stepPage, notify } from './store'
import { HIST } from './history'
import { VIEW_RESET, armDrop, prunePreviews, SBDAY, CURPAGE, setBoardDay, focusQualsRow, requestAdminUsers, requestAdminSquadrons, setSecDefOffer, setInpView, setInpMode, setCalMonth, INPVIEW, CALMONTH, clearInpReveal, requestInpReveal, requestPlanReveal } from './view'
import { canEditSched, SESSION } from './auth'
import { bringDayIntoView } from '../ui/highlights'
import { boardTab } from '../ui/board'
import { boardLandKeys, bringBoardChangeOnScreen } from '../ui/boardland'
import { bringManOnScreen, bringRequestOnScreen } from '../ui/onscreen'
import { clearToast, toast, toastShowing } from '../ui/toast'
import { CURWEEK } from '../engine/waves'
import { PEOPLE } from '../engine/people'
import { parseVerId, dayIso } from '../engine/verid'
import { lwStore, LW_COLLS, rawState, selectWar, focusDay, bumpLwHistEpoch } from '../leavewar/state/store'
import { cellParts } from '../leavewar/state/rows'
import { bidsReader, inputById, inputHours, restoreAbsencesOf, warUnitOn, warNoticesReversed, acctNoticesReversed, warDayRefusal, showWarGrid } from '../leavewar/sync'
import { askApprStep, lwPage } from '../leavewar/ui/lwnav'
import { addedLeaveHours, barsWrite, isLeaveCode, isSickCode, notation, overlaps, recContribs, requestWin, warHolding, winsOf, type Contrib, type RequestRec, type Win } from '../leavewar/engine'
import { dm, onMedical, typeLabel } from '../leavewar/inputgate'
import { inputDates, inputWindow, warCodeOf, warCounts, type InputRead } from '../leavewar/absences'
import { DATES, inputCoversDate, isSansAvail, namedOf } from '../engine/inputs'
import { UNIT_ROW_PREFIXES, GRANT_PFX, HOME_PFX, UNIT_PFX, UNITPLACE_PFX, PLACE_PFX } from './units-model'
import { noticeDay, noticeLeftBell, isAcctNotice, isPlanLine, isSqInpLine, NOTICES, type Notice } from './notices'
import { tellMovesFirst, linesMoved } from './acctlines'
import { plansNow, planLost, planLostWords, planNotBack, type PlansWas } from './planlost'
import { UNIT } from '../engine/unitview'
import { split, localOf, qualify } from '../storage/unitid'
import { storedPlan } from './plan-foreign'

/* the 8 collections schedStore owns (the scheduler week + inputs + plan). NOT
   `weekstash` — that is the separate weekstashStore's one collection, registered
   below, so an off-week undo routes through its CURWEEK-guarded write() seam. */
/* (`notices` — the bell's notices ride the input command that made them, and its Undo takes them back: state/notices.ts) */
const SCHED_COLLS = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices']

/* ---- context helpers ------------------------------------------------------ */

/* is the week context W carried ONLY by weekstash records in this closure? An
   off-week edit's only record is the stash blob (`weekstash/<wk>`); a loaded-week
   edit also carries days / sched.* records for the same week. loadContext must NOT
   loadWeek a weekstash-only context (C7): loading it makes the week CURWEEK, and
   the weekstash write() seam then refuses (its blob would be lost by persistAll). */
function weekIsStashOnly(entry: UndoEntry, wk: string): boolean {
  let sawWeek = false
  for (const ch of entry.forward) {
    if (weekOf(ch.collection, ch.id) !== wk) continue
    sawWeek = true
    if (ch.collection !== 'weekstash') return false   // a real loaded-week record
  }
  return sawWeek
}

/* the day index a scheduler closure touched, for the view-snap: a day's content first, then an issued version of it, then
   the one day whose sign-offs, plans or mutes changed — every schedule record names its day since [DB-READINESS] group
   A, phase 1 (walk S14a: Saturday's sign-off redone with the board on Friday must land on Saturday). */
function schedDayOf(entry: UndoEntry): number | null {
  for (const ch of entry.forward) if (ch.collection === 'insights.role') {
    const id=decodeRoleId(ch.id)
    if (id) for (let di=0;di<7;di++) if (dayIso(id.weekKey,di)===id.dayISO) return di
  }
  const dayOfCh = (ch: Change) => { const dk = dayKeyOf(ch.collection, ch.id); return dk && dk.includes('#') ? Number(dk.split('#')[1]) : null }
  for (const ch of entry.forward) if (ch.collection === 'days') return dayOfCh(ch)
  for (const ch of entry.forward) if (ch.collection === 'sched.issuance' || ch.collection === 'sched.retraction') { const d = dayOfCh(ch); if (d != null) return d }
  const days = new Set<number>()
  for (const ch of entry.forward) if (ch.collection === 'sched.book' || ch.collection === 'sched.mutes') { const d = dayOfCh(ch); if (d != null) days.add(d) }
  return days.size === 1 ? [...days][0] : null
}

/* Keep the date and person together. A block may cover several men's inputs, and the first man's leave
   need not be the one with the earliest changed day (D670, D672). */
type WarLanding = { date: string; person: string | null; requestIds?: string[] }
/** `dir` — which way the step goes: with it, the day a bid comes back to is asked for before one it leaves (D672) */
function lwLandingOf(entry: UndoEntry, offWar = false, dir?: 'undo' | 'redo'): WarLanding | null {
  const dayOnly = entry.type?.startsWith('lw.holiday.') || entry.type?.startsWith('lw.event.')
  if (dayOnly) {
    try {
      const date = JSON.parse(entry.detail || 'null')?.from
      if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) return { date, person: null }
    } catch { /* no note */ }
  }
  /* THE FIRST DAY THE STEP CHANGES, of waiting bids, OIL given and approved leave alike, whatever order it wrote them in (29 Dec
     26: a two-day leave approved, undone and approved again was written last day first, and its Undo brought the 13th to the
     names with the 12th behind them). `back` — the step puts something on that day: those come before days it only empties, so
     what was moved is met where it returns to. What stands there both before and after is no part of it, OVER THE WHOLE STEP AND ONE MAN AT
     A TIME, whichever record holds it: a leave cut in two gives its last part a record of its own, and sick leave gives one man of three his
     own, their days unchanged (Redo landed on the first of them); while leave given another kind or half on the Inputs page keeps its record
     and its days, and has changed on every one. The same day is the same man's, kind and hours. */
  const days: (WarLanding & { back: boolean })[] = []
  let first: WarLanding | null = null
  const ofWar = (ch: Change) => ch.collection === 'inputs' && (!!entry.type?.startsWith('lw.') || entry.scope?.module === 'inputs')
  const leaveDays = (which: 'before' | 'after') => {
    const all = new Map<string, WarLanding>()
    for (const ch of entry.forward.filter(ofWar)) {
      const row = ch[which] as InputRead | null
      if (!row || !warCounts(row)) continue
      const men = namedOf(row).map(n => n.p), win = inputWindow(row)
      for (const date of inputDates(row)) for (const p of men.length ? men : [null])
        all.set(JSON.stringify([p, date, row.type, win]), { date, person: p == null || p === '' ? null : String(p) })
    }
    return all
  }
  const puts = (ch: Change) => dir === 'undo' ? [ch.before, ch.after] : dir === 'redo' ? [ch.after, ch.before] : [null, null]
  for (const ch of entry.forward) {
    const [to, from] = puts(ch)
    /* A war id may contain a colon. The last two parts are always the man and day. */
    if (ch.collection === 'lw.cell') {
      const p = ch.id.split(':')
      if (p.length >= 3) {
        const had = new Set(requests(from).map(r => JSON.stringify(r)))
        days.push({ date: p[p.length - 1]!, person: dayOnly ? null : p[p.length - 2] || null, back: requests(to).some(r => !had.has(JSON.stringify(r))) })
        continue
      }
    }
    if (ch.collection === 'lw.ledger') {
      const award = (ch.after ?? ch.before) as { date?: string; personId?: string } | null
      if (award?.date && /^\d{4}-\d{2}-\d{2}$/.test(award.date)) days.push({ date: award.date, person: award.personId || null, back: !!to })
    }
  }
  /* LEAVE APPROVED ON THE WAR IS AN INPUT (the one absence record — no `lw.cell` is left for it). With Balances left
     up, Undo of an Auto-approval from another page came forward on Balances, the day undone never shown (walker C
     of [LW-RETURN-KEEPS-SEARCH]'s re-walk, 11 Dec 26, D672). Ask for the earliest day covered on just one side of
     the step: a day cut from the end of a long leave otherwise lands at its start, the day put back out of view
     (the fix's fresh Opus read, chat 358, D670). With only words changed (the drag window's remarks, `lw.reqmeta`)
     there is no such day. On the war nothing moves (that fix's own read, F1 — the grid had jumped to the leave's
     start). From another page its first day still brings the grid forward (D672). */
  const stood = leaveDays('before'), stands = leaveDays('after')
  for (const [own, other, back] of [[stood, stands, dir === 'undo'], [stands, stood, dir === 'redo']] as const) for (const [key, at] of own) {
    if (!other.has(key)) days.push({ ...at, back })
    if (offWar && (!first || at.date < first.date)) first = at
  }
  if (!days.length) return first
  const { date, person } = days.reduce((a, b) => (b.back !== a.back ? b.back : b.date < a.date) ? b : a)
  return { date, person }
}

// D4093. Keep the person's id for the timeline's own-change check.
type LeaveWriter = { action: 'filed' | 'approved' | 'changed' | 'refused'; by?: string }
function leaveConflictWords(date: string, { action, by }: LeaveWriter): LeaveConflict {
  const who = callsignOf(by)
  if (action === 'changed') return { by, text: changedByWords(who) }
  const what = {
    filed: who ? `${who} added leave` : 'Leave was added',
    approved: who ? `${who} approved the bid` : 'The bid was approved',
    refused: who ? `${who} refused a bid` : 'A bid was refused',
  }[action]
  return { by, text: `${what} for ${noticeDay(date)} after your action — it can’t be undone now.` }
}

const callsignOf = (pid?: string): string | undefined => pid ? PEOPLE[pid]?.cs : undefined
const requests = (value: unknown): RequestRec[] => Array.isArray(value) ? value.filter(r => r?.kind === 'request') : []
const liveHours = (bids: RequestRec[]) => bids.filter(r => r.state !== 'refused').map(r => requestWin(r.code))
// Several changes of one record as one: its first image before, its last after.
const foldChange = (net: Map<string, Change>, c: Change) => { const first = net.get(c.id); net.set(c.id, first ? { ...c, before: first.before } : c) }
// A man's day, whichever squadron's war it is in.
const dayKey = (pid: string, date: string) => `${pid}:${date}`
const cellDay = (c: Change) => { const { pid, date } = cellParts(c.id); return dayKey(pid, date) }
// The hours of leave these changes take off that day and put on it.
function leaveOnDay(inputs: readonly Change[], pid: string, date: string): { before: Win[]; after: Win[] } {
  const of = inputHours(inputs).filter(h => h.personId === pid && h.date === date), on = (side: string) => of.filter(h => h.side === side).flatMap(h => winsOf(h.c))
  return { before: on('before'), after: on('after') }
}

// WHO to name for it, never whether: the filer wins over a later edit.
// Null: no command since names those hours.
function leaveWriter(pid: string, date: string, hours: readonly Win[], since: number): LeaveWriter | null {
  const stream = commandStream()
  const touches = (w: Win) => hours.some(h => overlaps(w, h))
  const bids = (value: unknown) => requests(value).filter(r => r.state !== 'refused' && touches(requestWin(r.code)))
  let latest: LeaveWriter | undefined
  for (let i = stream.length - 1; i >= 0; i--) {
    const env = stream[i]!
    if (env.seq <= since) break
    const cell = env.changes.find(c => c.collection === 'lw.cell' && cellDay(c) === dayKey(pid, date))
    const inputs = env.changes.filter(c => c.collection === 'inputs')
    if (!cell && !inputs.length) continue
    const day = leaveOnDay(inputs, pid, date)
    const prior = bids(cell?.before), next = bids(cell?.after)
    const before = [...day.before, ...liveHours(prior)]
    const after = [...day.after, ...liveHours(next)]
    const by = env.actor.personId
    if (addedLeaveHours(after, before).some(touches)) return { action: 'filed', by }
    if (latest) continue
    if (sameImage(prior, next) && !day.before.some(touches) && !day.after.some(touches)) continue
    // Like the bell, count Auto-approve as approving the old bid only
    // when the leave that took its place was of the same kind.
    const approved = day.after.some(touches) && prior.some(r => {
      if (next.some(n => n.id === r.id)) return false
      if (env.type === 'lw.decide') return true
      return env.type === 'lw.placeApproved' && inputs.some(c =>
        c.op === 'put' && warCodeOf((c.after as InputRead).type) === r.code.replace(/\*/g, '') &&
        leaveOnDay([c], pid, date).after.some(w => overlaps(w, requestWin(r.code))))
    })
    latest = { action: approved ? 'approved' : 'changed', by }
  }
  return latest ?? null
}

/* ---- MAY HIS UNDO OR REDO PUT LEAVE BACK THERE (his D148, D4093): ONE QUESTION, ASKED HERE ------------------------------
   A step holds some records of a man's day; others go on working in the rest of it. Its Undo or Redo is refused where it would put on the
   same hours two entries the app's rules keep apart (`apart`) that stood together NEITHER WHEN HE PRESSED NOR NOW. One of the two is then
   newer than his step: it stays, and whoever put it there is named. Two that stood together then are no news, whatever they are: "Dentist"
   waiting or refused beside "Bank", each with its own hours in one morning (D4510).
   WHAT STOOD THERE WHEN HE PRESSED IS KEPT WITH THE STEP (`besideStep`), never worked out afterwards from the day as it is now: every cure that
   worked it out answered for one pair and missed the next. */
/* `by`, `at`: who refused a bid, and when: they tell a second refusal from the first. `placed`: when it was placed, kept from the bid to
   the leave it becomes and back, and by each piece of a leave that is cut or shared out, so an entry is known under a new id. */
type Held = Contrib & { by?: string; at?: number; placed?: number }
type Beside = ReadonlyMap<string, readonly Held[]>
const heldBids = (list: unknown): Held[] => requests(list).map(r => ({ ...recContribs([r])[0]!, by: r.decidedBy, at: r.decidedAt, placed: r.placedAt }))
/* the same of an input, from its record: the one maker for what stands there and for what comes back, so each is known by when it was placed */
const heldInput = (c: Contrib, record: unknown): Held => { const x = record as { lwAt?: number; at?: number } | null; return { ...c, placed: x?.lwAt ?? x?.at } }
/** what a man's day holds now: his bids, his leave, his medicals. HIS squadron's war is read, loaded or not: an Undo of a change to Inputs may be
 *  pressed, or that change made, while another squadron's war is on screen. */
function heldNow(): (day: string) => Held[] {
  const bids = bidsReader(), absences = restoreAbsencesOf([])
  return day => {
    const [pid, date] = day.split(':') as [string, string]
    return [...heldBids(bids(pid, date)), ...absences(pid, date).map(c => heldInput(c, inputById(c.id)))]
  }
}
const leaveOrSick = (type: unknown) => { const code = warCodeOf(type); return isLeaveCode(code) || isSickCode(code) }
/** the days a step's records are on, and which entries of them are its own */
function daysOfStep(changes: readonly Change[]): { days: Set<string>; own: Set<string> } {
  const cells = changes.filter(c => c.collection === 'lw.cell'), inputs = changes.filter(c => c.collection === 'inputs')
  return { days: new Set([...cells.map(cellDay), ...inputHours(inputs, leaveOrSick).map(h => dayKey(h.personId, h.date))]),
    own: new Set([...inputs.map(c => c.id), ...cells.flatMap(c => [c.before, c.after].flatMap(requests).map(r => r.id))]) }
}
/** what stands on the step's days beside its own entries, read as he presses */
function besideStep(changes: readonly Change[]): Beside | undefined {
  const { days, own } = daysOfStep(changes)
  if (!days.size) return undefined
  const held = heldNow()
  return new Map([...days].map(day => [day, held(day).filter(h => !own.has(h.id))]))
}
/** the app's own rules for two entries of one man on the same hours: leave or a waiting bid keeps out leave, a waiting bid and a medical; a
 *  refused bid keeps out leave and a waiting bid (D4069, D4093), never a medical (D4097) */
function apart(a: Held, b: Held, unit: string): boolean {
  const over = (no: Held, leave: Held) => no.state === 'refused' && leave.state !== 'refused' && isLeaveCode(leave.code) && (!leave.lwU || leave.lwU === unit) &&
    winsOf(no).some(x => winsOf(leave).some(y => overlaps(x, y)))
  return barsWrite(a, b) || over(a, b) || over(b, a)
}
/** one entry, though it may be known under a new id */
const same = (a: Held, b: Held) => a.id === b.id || (a.placed != null && a.placed === b.placed)
/** the hours of entry `n` that are newer TO `m`, the entry coming back: held now, and not then by the same entry as one kept apart from `m`.
 *  Re-worded, cut shorter, sent back to pending or known under a new id, `n` holds none; made longer or moved here, those hours; all of them for
 *  a refusal made since, even of a bid refused before, and for one that stood there as a kind that may stand beside `m` (an ATT B made ATT C) */
function newerHours(n: Held, then: readonly Held[], m: Held, unit: string): readonly Win[] {
  const was = then.filter(t => same(t, n) &&
    (n.state !== 'refused' || (t.state === 'refused' && t.by === n.by && t.at === n.at)) && apart(m, { ...t, wins: winsOf(n) }, unit))
  return addedLeaveHours(winsOf(n), was.flatMap(t => (n.kind === 'request' ? [requestWin(notation(t.code, t.win))] : t.kind === 'absence' ? winsOf(t) : [])))
}
function leaveConflict(entry: UndoEntry, changes: Change[], dir: 'undo' | 'redo', since: number): LeaveConflict | null {
  // A command closure can write the same row twice. Only its last image will stand.
  const cells = new Map<string, Change>(), inputs = new Map<string, Change>()
  for (const c of changes) if (c.collection === 'lw.cell' || c.collection === 'inputs') foldChange(c.collection === 'lw.cell' ? cells : inputs, c)
  const { days, own } = daysOfStep(changes), stood = entry.beside as Beside | undefined, held = heldNow(), leave = restoreAbsencesOf([...inputs.values()])
  const cellOn = new Map([...cells.values()].map(c => [cellDay(c), c]))
  let changedBid: LeaveConflict | null = null, ours: LeaveConflict | null = null
  // Another person's entry stays, so it is said before one of his own, which he can still take away.
  const mine = (c: LeaveConflict) => !!c.by && c.by === entry.actor.personId
  for (const day of days) {
    const [pid, date] = day.split(':') as [string, string], unit = warUnitOn(pid, date), now = held(day), then = stood?.get(day) ?? [], cell = cellOn.get(day)
    // On a shared timeline the decision can be a local step of another
    // person. Pass over the bid he refused just as for a remote decision.
    const theirs = now.find(h => h.state === 'refused' && h.by &&
      requests(cell?.before).some(b => b.id === h.id && b.state !== 'refused') && !requests(cell?.after).some(b => b.id === h.id))
    if (theirs) changedBid = leaveConflictWords(date, { action: 'changed', by: theirs.by })
    const his = now.filter(h => own.has(h.id)), back: Held[] = [...heldBids(cell?.after), ...leave(pid, date).flatMap(c => { const x = inputs.get(c.id); return x ? [heldInput(c, x.after)] : [] })]
    for (const n of now) {
      if (own.has(n.id)) continue
      // Where the entry coming back stands beside this one now, it may come back on that half of the day: on both, where its hours cross noon.
      const besideNow = (b: Held) => his.filter(h => same(h, b) && apart(h, n, unit)).flatMap(h => winsOf(h).map(w => requestWin(notation(h.code, w))))
      const m = back.find(b => apart({ ...b, wins: addedLeaveHours(winsOf(b), besideNow(b)) }, { ...n, wins: newerHours(n, then, b, unit) }, unit))
      if (!m) continue
      if (isSickCode(n.code)) {
        const by = commandStream().filter(e => e.changes.some(c => c.collection === 'inputs' && c.id === n.id)).at(-1)?.actor.personId
        const on = { by, on: n.id, medical: true, text: m.kind === 'request' ? `Can’t ${dir} that — ${callsignOf(pid) ?? pid}’s ${typeLabel(n.code)} now holds ${dm(date)}, and a bid can’t go over it.` : `${onMedical(pid, n, date)}.` }
        if (!mine(on)) return on
        ours ??= on
        continue
      }
      // (No writer: no command since wrote those hours. Without one the words say leave was added, and name nobody.)
      const who = n.state === 'refused' ? { action: 'refused' as const, by: n.by } : leaveWriter(pid, date, newerHours(n, then, m, unit), since) ?? { action: 'filed' as const }
      const on = { ...leaveConflictWords(date, who), on: n.id, refusal: n.state === 'refused' || m.state === 'refused' }
      if (!mine(on)) return on
      ours ??= on
    }
  }
  return ours ?? changedBid
}

/* Approvals can only show pending requests. Prefer the first one restored by
   this step, ignoring untouched bids beside a changed credit or notice. */
function requestLanding(entry: UndoEntry, dir: 'undo' | 'redo'): WarLanding | null {
  let pending: WarLanding | null = null
  let first: WarLanding | null = null, removed: WarLanding | null = null
  let removedPending: WarLanding | null = null
  const ids: string[] = []
  for (const c of entry.forward) {
    if (c.collection !== 'lw.cell') continue
    const before = requests(c.before), after = requests(c.after)
    if (sameImage(before, after)) continue
    const { pid, date } = cellParts(c.id)
    // A move lands at its restored end. A removal has no line to ring (D672).
    const [restored, other] = dir === 'undo' ? [before, after] : [after, before]
    const changed = restored.filter(r => !other.some(o => sameImage(o, r)))
    const gone = other.filter(o => !restored.some(r => sameImage(r, o)))
    const requestIds = changed.map(r => r.id)
    const landing = { date, person: pid, requestIds }
    ids.push(...requestIds)
    if (changed.some(r => r.state === 'pending')) pending ??= landing
    if (requestIds.length || entry.type === 'lw.decide') first ??= landing
    // D4006, D4013 — when nothing comes back, follow the request that waited on Approvals.
    // A refusal removed in another period had no line there (D4036).
    if (gone.some(r => r.state === 'pending')) removedPending ??= landing
    removed ??= landing
  }
  const target = pending ?? first
  return target ? { ...target, requestIds: ids } : (removedPending ?? removed)
}

/* ---- the hooks (UndoHooks) ------------------------------------------------- */
/* The guard and the landing must agree before either moves the period (D4005, D4006).
   A bid or holiday has a war context. Required and awards can have just a day. */
function warDestination(entry: UndoEntry, land: Landing | null, from: string, dir: 'undo' | 'redo') {
  const onWar = land && (land.primary === 'leavewar' || (from === 'leavewar' && land.also.includes('leavewar')))
  // A weekend publish carries a war context for the OIL it earned, but lands on Edit Schedule.
  if (!onWar) return null
  const state = rawState()
  const changes = dir === 'undo' ? entry.inverse : entry.forward
  if (changes?.some(c => c.collection === 'lw.war' && c.op === 'delete' && c.id === state.currentId)) {
    // Even the last period has work to close. In that case selectWar
    // safely ignores its removed id and the store shows the empty page.
    const survivor = state.wars.find(w => w.period.id !== state.currentId)
    return { switchTo: survivor?.period.id ?? state.currentId, date: undefined, person: null }
  }
  const page = from === 'leavewar' ? lwPage() : null
  if (page === 'balances') return null
  const landing = page === 'approvals' ? requestLanding(entry, dir) : lwLandingOf(entry, from !== 'leavewar', dir)
  if (page === 'approvals' && !landing) return null
  // A shared weekday rule has no single day on the grid (D670).
  const date = landing?.date ?? flyDateOf(entry, land.primary !== 'leavewar')
  /* a change of the squadron's own settings lies in no one year, though it wrote on events in several (a preset renamed, its events kept as they were:
     D4970): he stays on the year he is on, as before it wrote any */
  const ctx = entry.forward.some(c => c.collection === 'lw.config') ? undefined : entry.contexts?.find(c => c.kind === 'war')
  const war = (date && warHolding(state.wars, date)) || (ctx && state.wars.find(w => w.period.id === ctx.warId))
  // Undo of New period names the period it removes. It cannot be a landing.
  if (war && (dir === 'undo' ? entry.inverse : entry.forward)?.some(c =>
    c.collection === 'lw.war' && c.op === 'delete' && c.id === war.period.id)) return null
  return { date, person: landing?.person, requestIds: landing?.requestIds, switchTo: war && war.period.id !== state.currentId ? war.period.id : null }
}

/* the board's day, when a week load for an undo closed it (loadWeek shuts the board) — reopened on the changed day by
   snapView (walker A1-F2, 28 Sep 26: the board's Undo that crossed to another week closed the board, landing on the
   week on the wrong day, its Redo gone with it) */
let BOARD_WAS: number | null = null
function loadContext(ctx: RecordCtx, entry: UndoEntry): void {
  if (ctx.kind === 'week') {
    if (weekIsStashOnly(entry, ctx.weekId)) return   // off-week apply via the stash — do NOT load (C7)
    /* the week names its unit (`u149@13/07/2026` — storage/unitid.ts, step 2). Undo never changes the unit in view: a
       week of another unit is put back through the stash, as an off-week one is, and only the unit in view's own weeks
       are loaded — by their date part, which is what loadWeek takes */
    const wk = split(ctx.weekId)
    if (wk.unit != null && wk.unit !== UNIT) return
    if (wk.local !== CURWEEK) { if (SBDAY != null) BOARD_WAS = SBDAY; loadWeek(wk.local) }
  }
  // War and page are chosen together in snapView. The Tracker has its own Undo.
}

/* WHICH PAGE THE CHANGE LIVES ON — the change-recording re-test B7 (§11.6; walker A2-F4). The register's AM39b: an undo
   "takes you to where the change was". The page is the ACT's, read from the step's own area (its scope), never from a
   consequence folded into it (Astra's final read, F2: a weekend publish carries the Leave War's OIL credit and landed on
   the war, leaving the board on the wrong day): a schedule step to Edit Schedule, for someone who has it; a war's to the
   Leave War; an input to Inputs, the planning calendar to Inputs on its calendar (Fable's final read, F2), the inputs'
   look-ahead to Inputs; a roster record to Quals, on his row; the accounts and the requests to Admin →
   Users (the guest switch went with the guest view, D2239); a rule to Logic; the LoX columns to Quals; the templates and the default arrangement to Admin. The stores and the
   cancel reasons are edited on the board and the week, so they stay. `also` = the pages an undo may stay on because the
   change shows there too — only an input's: the loaded week it lands on (walk S16) and, for an absence, the Leave War
   (step4-leavewar's ATT C cut). null = stay where you are. */
type Landing = { primary: string | null; also: string[]; then?: () => void; men?: string[]; reqs?: string[] }
const inputRows = (c: { before?: unknown; after?: unknown }) => [c.before, c.after].filter(v => v && typeof v === 'object') as any[]
/* the loaded week's day an input covers — its day on Edit Schedule */
function inputDayOf(entry: UndoEntry): number | null {
  for (const c of entry.forward) {
    if (c.collection !== 'inputs') continue
    for (const r of inputRows(c)) for (let di = 0; di < 7; di++) if (DATES[di] && inputCoversDate(r, DATES[di])) return di
  }
  return null
}
/* the date a flying-plan step is about: its first day row, the start of its run, or the start of its rule */
function flyDateOf(entry: UndoEntry, dayOnly = false): string | null {
  /* a unit's row is named with its unit (`u149@flyday:<iso>` — step 2): read by its plain name */
  const ids = entry.forward.filter(c => c.collection === 'settings').map(c => localOf(c.id))
  const day = ids.filter(k => k.startsWith('flyday:') || (!dayOnly && k.startsWith('flyrun:'))).map(k => k.slice(7)).sort()[0]
  if (day || dayOnly) return day ?? null
  const rule: any = entry.forward.find(c => c.collection === 'settings' && localOf(c.id).startsWith('flyrule:'))
  const r = rule && (rule.after || rule.before)
  return r && typeof r.from === 'string' ? r.from : null
}
/* WHOSE ROW ON ADMIN → USERS A STEP CHANGED (his D672; the walk of 28 Dec 26, lead 21): the man of each account, right and home squadron the
   step holds, read from its own records, the image this press puts back first. One save changes one man, so there is one; where a step ever
   holds several they stand in its own order, and the first is the one landed on. A request put back or taken off names nobody of the
   list (reqsOf, below). A deleted man has no row to land on. An archived man and another squadron's have theirs, under a
   heading the landing opens for them (ui/UsersPanel.tsx landWrites) */
function menOf(entry: UndoEntry, dir: 'undo' | 'redo'): string[] {
  const out = new Set<string>()
  for (const c of entry.forward) {
    if (c.collection !== 'settings') continue
    const r = ((dir === 'undo' ? c.before ?? c.after : c.after ?? c.before) ?? {}) as { pid?: unknown; account?: unknown }
    const acc = isGrantRow(c) ? String(r.account ?? '') : ''
    const pid = isAccountRow(c) || String(c.id).startsWith(HOME_PFX) ? r.pid : acc ? accountById(acc)?.pid ?? entry.holders?.[acc]?.pid : null
    const man = pid == null ? null : (PEOPLE as any)[String(pid)]
    if (man && !man.deleted && !man.special) out.add(String(pid))
  }
  return [...out]
}
/* …AND THE REQUESTS THIS PRESS PUTS BACK in "Waiting for access" ("Refuse", then Undo) — one taken off again names none */
const reqsOf = (entry: UndoEntry, dir: 'undo' | 'redo'): string[] => entry.forward
  .filter(c => c.collection === 'settings' && localOf(c.id).startsWith(REQ_PFX) && (dir === 'undo' ? c.before : c.after) != null)
  .map(c => localOf(c.id).slice(REQ_PFX.length))
function landingOf(entry: UndoEntry, dir:'undo'|'redo'): Landing | null {
  const fwd = entry.forward, m = entry.scope.module
  const also: string[] = []
  let primary: string | null = null
  let then: (() => void) | undefined
  let men: string[] | undefined, reqs: string[] | undefined
  if (m === 'lw') primary = 'leavewar'
  else if (m === 'sched' || m === 'insights') primary = canEditSched() ? 'editsched' : null
  else if (m === 'inputs' || m === 'plan') {
    primary = 'inputs'
    /* the calendar's own records (a day title, its puck rows — saved through the Inputs page's door, so filed under
       inputs) and no input row: the change is on the calendar */
    if (fwd.some(c => c.collection === 'plan') && !fwd.some(c => c.collection === 'inputs')) {
      /* …AND ITS MONTH, WHEN ANOTHER IS SHOWING (D672: the screen moves to the change only when it is out of view; the
         day-window check, 9 Oct 26 — Astra's scenario 2.5: a note undone from another month changed nothing a person
         could see). A note's day is its `date` — the image this direction restores, else the other; a day title's is
         in its id (`dm:<iso>`). Setting the month it already shows moves nothing. */
      const pl = fwd.find(c => c.collection === 'plan') as Change
      const img: any = (dir === 'undo' ? pl.before : pl.after) || pl.after || pl.before
      const plId = localOf(pl.id)   // `u149@dm:<iso>` — the unit split off (step 2)
      const raw = plId.startsWith('dm:') ? plId.slice(3) : img && typeof img === 'object' && typeof img.date === 'string' ? img.date : pl.id
      const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : ''
      /* …and the DAY is handed to the calendar: a day window open on ANOTHER day goes to it (Sol S3), as it does for
         an input (requestInpReveal) */
      then = () => { clearInpReveal(); setInpMode('member'); setInpView('cal'); if (iso) { setCalMonth({ y: +iso.slice(0, 4), m: +iso.slice(5, 7) }); requestPlanReveal(iso) } }
    }
    else if(m==='inputs') {
      const changes=fwd.filter(c=>c.collection==='inputs')
      const image=(c:Change)=>dir==='undo'?c.before:c.after
      // snapView runs BEFORE the restored writes. Use their directional image,
      // never the old live row. New retained medical segments outrank removed tails.
      const change=changes.find(c=>image(c)&&(dir==='undo'?!c.after:!c.before))??changes.find(c=>image(c))
      const row=(change?image(change):null) as any
      const fallback=(dir==='undo'?changes[0]?.after:changes[0]?.before) as any
      if(row||fallback) then=()=>{
        clearInpReveal();setInpMode(isSansAvail((row??fallback).type)?'sans':'member')
        /* only when the undo LANDED on Inputs (snapView has changed page by now): an input undone from Edit Schedule
           stays there, and a reveal left waiting would open that day by itself at the next visit to Inputs, however
           much later (Opus's own read of the build, step 0, 7 Oct 26) */
        /* …and NOT from the Medical tab (the fix read of [MEDICAL-CARDS-3], 17 Oct 26): neither calendar is in view there, so
           an Undo or Redo of a filing made on it turned the month unseen and left the reveal waiting for the next visit */
        if(row&&change&&CURPAGE==='inputs'&&INPVIEW!=='med')requestInpReveal({...row,iid:change.id})
      }
    }
  } else if (m === 'people') {
    primary = 'quals'
    const person = fwd.find(c => c.collection === 'people')
    /* (AN ARCHIVED MAN HAS NO ROW ON QUALS: a step that leaves him archived — his "Save name" — lands at his row in the Archived list on
       Admin → Users, as his other changes there do, menOf) */
    const left = person && ((dir === 'undo' ? person.before : person.after) as { archived?: unknown; deleted?: unknown } | null | undefined)
    if (person && left?.archived && !left.deleted) { primary = 'admin'; then = () => requestAdminUsers(false); men = [person.id] }
    else if (person) then = () => focusQualsRow(person.id)
  } else if (m === 'settings') {
    /* each setting by its plain name: a unit's is named with its unit (`u149@rules` — step 2) */
    const ids = fwd.filter(c => c.collection === 'settings').map(c => localOf(c.id))
    /* …and the squadrons' rows (multi-squadron batch 1, step 1 — units, places, homes, rights: Admin's, where step 3
       draws them; until then Admin → Users, where every account change already lands) */
    if (ids.some(k => k.startsWith('account:') || k.startsWith('accessreq:') || UNIT_ROW_PREFIXES.some(p => k.startsWith(p)))) {
      primary = 'admin'
      /* A STEP OF SQUADRONS AND PLACES IS THE SQUADRONS PANEL'S (the second half's walk, F3; the fix read's A3, D672):
         "+ New squadron" or a squadron's place undone or redone lands on Admin → Squadrons, where it shows — from another
         page, and from another Admin panel; pressed on Squadrons it stays there (the panel is already the one asked for).
         Asking for Users here put the squadron's going out of sight. Every other step of these rows opens Users. */
      const squadrons = ids.some(k => k.startsWith(UNIT_PFX) || k.startsWith(PLACE_PFX) || k.startsWith(UNITPLACE_PFX))
      then = squadrons ? () => requestAdminSquadrons() : () => requestAdminUsers(false)
      if (!squadrons) { men = menOf(entry, dir); reqs = reqsOf(entry, dir) }
    }
    else if (ids.includes('rules') || ids.includes('insights')) {
      primary = 'logic'
      /* A LATE CUT-OFF IS SET BEHIND A CALENDAR'S OWN GEAR TOO (D639 — one setting, two ways in), so the Inputs page
         shows it as the Logic page does: an Undo of a cut-off pressed there leaves him there (D672), and from
         anywhere else it lands on Logic, as every rule's does. */
      const row = fwd.find(c => c.collection === 'settings' && localOf(c.id) === 'rules')
      const vals = (x: any) => (x && x.v) || {}
      const a = vals(row && row.before), b = vals(row && row.after)
      const moved = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k])
      if (row && moved.length && moved.every(k => /^(input|sans)(Lead|CutMode|CutWd|CutWeeks)$/.test(k))) also.push('inputs')
    }
    else if (ids.includes('qualcols')) primary = 'quals'
    else if (ids.includes('lookahead')) primary = 'inputs'
    /* the three day colours are the SANS calendar's own: its month, whichever it is showing */
    else if(ids.includes('sanscalendar')){
      primary='inputs';then=()=>{ clearInpReveal(); setInpView('cal');setInpMode('sans') }
    }
    /* THE FLYING PLAN (state/flyplan.ts; the plan §3.2): a required figure is typed on the Leave War, so its Undo
       lands there, on its date (snapView reads the date off the row — flyDateOf); a day's class or a weekday's rule
       shows on the Leave War and on both calendars, so it stays where he is if that page shows it, else the SANS month */
    else if (ids.some(k => k.startsWith('flyday:') || k.startsWith('flyrun:') || k.startsWith('flyrule:'))) {
      const rows = fwd.filter(c => c.collection === 'settings')
      const fig = (v: any, s: string) => (v && v[s] != null ? v[s] : null)
      const figures = ids.some(k => k.startsWith('flyrun:')) ||
        rows.some(c => localOf(c.id).startsWith('flyday:') && (fig(c.before, 'p') !== fig(c.after, 'p') || fig(c.before, 'w') !== fig(c.after, 'w')))
      if (figures) primary = 'leavewar'
      else {
        primary = 'inputs'; also.push('leavewar')
        const iso = flyDateOf(entry)
        /* IN VIEW ALREADY, NOTHING MOVES (D672; both readers of the calendar job's bug check, 8 Oct 26). A day's class
           shows on BOTH calendars, so a calendar of the Inputs page that is up keeps its TAB; its month turns only when
           the date is not on it - and a weekday's rule is on every month from the one it starts in. It used to switch
           to the SANS tab and the rule's first month whatever was on screen. Read HERE, before the page is changed. */
        const onCal = CURPAGE === 'inputs' && INPVIEW === 'cal'
        const want = iso ? +iso.slice(0, 4) * 12 + +iso.slice(5, 7) : 0, at = CALMONTH ? CALMONTH.y * 12 + CALMONTH.m : 0
        const shown = onCal && !!want && (ids.some(k => k.startsWith('flyrule:')) ? at >= want : at === want)
        then = () => {
          if (CURPAGE !== 'inputs' || shown) return
          clearInpReveal()
          if (!onCal) { setInpView('cal'); setInpMode('sans') }
          if (iso) setCalMonth({ y: +iso.slice(0, 4), m: +iso.slice(5, 7) })
        }
      }
    }
    else if (ids.some(k => k === 'dutytpl' || k === 'wavetpl' || k === 'wavehide' || k === 'daytpl' || k === 'secdefault' || k === 'wavedefault')) primary = 'admin'
  }
  if (m === 'inputs') {
    if (canEditSched() && inputDayOf(entry) != null) also.push('editsched')
    if (fwd.some(c => c.collection === 'inputs' && inputRows(c).some(r => warCounts(r)) /* a commitment under Unavailable shows on the war too (D1357) */)) also.push('leavewar')
  }
  return primary || also.length ? { primary, also, then, men, reqs } : null
}

function snapView(entry: UndoEntry, dir: 'undo' | 'redo'): void | PendingLanding {
  const boardWas = BOARD_WAS; BOARD_WAS = null
  const land = landingOf(entry,dir)
  /* not when the change already shows on the page you are on (an input filed on Inputs, undone there) */
  /* …THROUGH THE PAGE DOOR, ON ITS ANSWER (step K6 — the guard rail's plan §4.1 row 13, §4.5): no button reaches a landing
     on one of his own pages while a squadron he only views is picked, so the door is the belt; where it does not go (a
     refusal, or the Tracker's question), the landing's own `then` and the rest of the view-snap are not run — only on
     'went' */
  /* …THE STEP'S OWN DOOR, stepPage (step K7b): the same question, but the page set with no notify of its own, so his own
     squadron is entered on the step's own notify, AFTER its writes — never here, ahead of them (store.ts stepPage) */
  /* …CARRYING HIS ANSWER (G1-4 — the G1-4 brief's Revision 3 B7, the second Fable check's F7 item 5): where the Undo's hook
     asked "Discard what you typed?" and he answered Discard, the forms he discarded go with the page change and the landing,
     read here, after the hook let the step through, in the same call; with nothing asked, nothing is carried */
  const answered = answeredForms()
  /* the page he pressed from — read before the landing moves it (the Leave War's grid below) */
  const from = CURPAGE
  const target = warDestination(entry, land, from, dir)
  if (land && land.primary && CURPAGE !== land.primary && !land.also.includes(CURPAGE) && stepPage(land.primary, answered ? { discard: [...answered] } : {}) !== 'went') return
  if (land && land.then) land.then()
  const landOnWar = () => {
    if (target?.switchTo) selectWar(target.switchTo)
    if (!target?.date) return
    if (from !== 'leavewar') showWarGrid()
    else if (lwPage() === 'approvals') {
      if (target.person) {
        askApprStep({ warId: target.switchTo ?? rawState().currentId, switching: !!target.switchTo, personId: target.person, date: target.date,
          requestIds: target.requestIds ?? [] })
      }
      return
    }
    const { date, person: row } = target
    focusDay(date, row ? { ifHidden: true, row } : { ifHidden: true })
  }
  // Keep the old period and its sheets through the second conflict and restore
  // checks. A stuck sheet can still veto before the step is recorded (D4005).
  const pending = target?.switchTo ? { accept: () => closeWarWork() ? null : UNSAID, land: landOnWar } : undefined
  if (target && from === 'leavewar' && lwPage() === 'approvals' && !pending) return { accept: () => null, land: landOnWar }
  if (target) return pending ?? landOnWar()
  /* THE MAN CHANGED ON ADMIN → USERS BROUGHT ON SCREEN (his D672 — menOf, above), once the step has gone through, so a refused one points at
     nobody. From another page: the page's own landing at his row, ringed, as a bell line's. PRESSED ON ADMIN ITSELF nothing closes and nothing is
     let go of: a landing at a man closes another's open row and clears the search, so there the page only scrolls, and only where he is drawn
     and not wholly on screen (ui/onscreen.ts bringManOnScreen) — after the draw, as the board's box is */
  const men = land?.men
  if (men?.length) return {
    accept: () => null,
    land: () => {
      if (from !== 'admin') { requestAdminUsers(false, men[0]); notify() }
      else setTimeout(() => bringManOnScreen(men), 0)
    },
  }
  /* …and a request put back, the same way (a step that names a man too lands at him). From another page Users opens at its top, where it is */
  const reqs = land?.reqs
  if (reqs?.length && from === 'admin') return { accept: () => null, land: () => { setTimeout(() => bringRequestOnScreen(reqs), 0) } }
  if (CURPAGE !== 'editsched') return
  const di = schedDayOf(entry) ?? inputDayOf(entry)
  if (di == null) return
  /* the board: bring the changed day onto it — and reopen it there when a week load closed it (A1-F2) */
  /* …and the changed box onto the screen when it is out of view, never when it is in view (D672 — [BOARD-UNDO-SAME-DAY]:
     the board only changed day, so a change scrolled out of view on the day already open went back unseen). Which box
     is read NOW, from the step's own images; the screen is moved once the step is applied and the board repainted.
     ONLY ONCE IT HAS BEEN APPLIED (the fresh Opus reader, F3, 11 Nov 26): this is asked before the restore, and a
     restore can still be REFUSED — the landing was booked all the same and scrolled the board to a box whose value never
     changed back. undo/timeline.ts marks the step in the same turn it applies it (`undone` true after an Undo, false
     after a Redo), so by the time the landing runs the mark says whether it went through. */
  const toBox = () => {
    const keys = boardLandKeys(entry, dir, di)
    if (keys.length) setTimeout(() => { if (!!entry.undone === (dir === 'undo')) bringBoardChangeOnScreen(keys, di) }, 0)
  }
  if (SBDAY != null) { if (SBDAY !== di) boardTab(di); toBox(); return }
  if (boardWas != null) { setBoardDay(di); toBox(); return }
  /* the week (walker A1-F3): the changed day brought on screen — stepped to on a phone, to the front on a desktop — once
     the undo has repainted it */
  setTimeout(() => bringDayIntoView(di), 0)
}

/* §3.4 / Fable N9 — hold the scheduler HIST.lock for the restore's duration, so
   the deferred histPush the restore's write() raises no-ops (a legacy step would
   feed the barrier-blind E3 hazard). The LW half is redundant — lwStore.write
   already runs its persist under locked(). Returns the un-lock. */
function reinstallLocks(): () => void {
  const prev = HIST.lock
  HIST.lock = true
  return () => { HIST.lock = prev }
}

/* §6.3 — resolve an AL/publish boundary's issued verId to its day when the
   closure carries no days/sched.issuance key. A publish always lands on the loaded
   week, so match the id's ISO date against CURWEEK's seven days (best-effort). */
function resolvePublishDay(id: string): { weekId: string; di: number } | null {
  const iso = parseVerId(id).iso
  /* the day key names its unit, as every other day key does (multi-squadron step 2), so the timeline compares like with like */
  for (let di = 0; di < 7; di++) if (dayIso(CURWEEK, di) === iso) return { weekId: qualify(UNIT, CURWEEK), di }
  return null
}

/* §6.2/C5 + the restore epilogue (Fable N5). schedPostRestore clears the day's
   sign-offs on undo of a publish (GU5-005); the epilogue reproduces what the
   legacy histApply does after a restore but the write() seam does not:
   - armDrop(): a swapped-out model may leave the armed slot pointing at a row that
     no longer exists — put it down before anything repaints.
   - prunePreviews(): a day previewing a version the undo just un-published would
     otherwise render the live day while claiming to show history.
   - bumpLwHistEpoch(): signal the LW matrix to drop any in-flight drag/select.
   Runs INSIDE the restore reducer, so it precedes the deferred reflow — the same
   order histApply uses (armDrop/prunePreviews before reflow). */
function postRestore(entry: UndoEntry, dir: 'undo' | 'redo', pulledBack: Array<{ weekId: string; di: number }>, asking = false): void {
  /* (the save gate only asked, and all of it put back: the day's sign-offs are part of the answer, the screen is not: his armed slot and any offer stay) */
  if (asking) { if (!entry.forward.every(ch => ch.collection === 'insights.role')) schedPostRestore(entry, dir, pulledBack); return }
  invalidateRoleTargets()
  if (entry.forward.every(ch=>ch.collection==='insights.role')) return
  undoesStep(dir === 'undo' ? entry.seq : undefined)
  schedPostRestore(entry, dir, pulledBack)
  /* the "use this section order as the default?" offer asks about the drag just made — once any step is undone or
     redone it asks about an order no longer on screen (walker A1 O5: "Set as default" would have promoted the order
     just undone, and on a phone the bubble sat over its buttons) */
  setSecDefOffer(null)
  armDrop()
  prunePreviews()
  // Selected days follows a successful restore only. A rollback drops this effect.
  deferEffect(bumpLwHistEpoch)
}

/* ---- the cutover ---------------------------------------------------------- */
/* Idempotent by construction: installUndo guards its own stream subscription,
   registerUndoStore is a Map set, and setCutoverModules/setUndoHooks replace.
   So a second call (e.g. a test after _resetTimeline) re-establishes the same
   wiring harmlessly rather than being skipped by a stale one-shot flag. */
/* B1 — each seen mark's field, carried onto an older step's image of the same record (timeline.ts carrySeen; Fable's
   final read F4, Astra's F1). His welcome note: `back` gone from his roster record. "OK, seen": the notices it removed
   (by their seq — a notice spans the days of one filing) gone from the day's list. Anything else: the image untouched.
   (The admins' bell had a branch here while each request carried its `seenBy`; since [DB-READINESS] group A, phase 4.4
   each admin's seen is a row of his own — AccessRequestSeen — which no step's image of a request holds.) */
function seenOverlay(type: string, seen: Change, image: unknown): unknown {
  if (!image || typeof image !== 'object') return image
  const b: any = seen.before, a: any = seen.after
  if (type === 'person.backSeen') {
    if (!(b && b.back) || (a && a.back) || !(image as any).back) return image
    const c = { ...(image as any) }; delete c.back; return c
  }
  if (type === 'lw.ack') {
    if (!Array.isArray(image) || !Array.isArray(b)) return image
    const kept = new Set((Array.isArray(a) ? a : []).map((r: any) => r && r.id))
    const gone = new Set(b.filter((r: any) => r && r.kind === 'notice' && !kept.has(r.id)).map((r: any) => r.seq))
    if (!gone.size) return image
    const next = image.filter((r: any) => !(r && r.kind === 'notice' && gone.has(r.seq)))
    return next.length === image.length ? image : next
  }
  return image
}

/* ---- A-v: every Undo step carries its squadron (the reshape plan §3.2) --------------------------------------------
   The Leave War's and the Tracker's records name no squadron in their ids, so each command that writes one is stamped
   with the squadron that world holds — through the gate's own probes (perms.ts lwUnitNow, trkUnitNow; none answers with
   no world door, and nothing is stamped) — and every record is keyed by undo/derive.ts recordKey, in the revision counter
   (command/commit.ts) as in the timeline. */
const worldNow = (w: 'lw' | 'trk'): string | null => (w === 'lw' ? lwUnitNow() : trkUnitNow())
/* a squadron he can still reach: his own page's squadron now, or — an admin in force — one he is an admin of today (a
   master admin's every squadron, a Plan holder's — units-model.ts levelFrom); a View holder never reaches a war */
const canReach = (u: string): boolean => {
  if (u === pageUnit('own')) return true
  return !!SESSION && isAdmin() && levelIn(SESSION.user, u, todayIso()) === 'admin'
}

/* …and one that stands, but that he has left: his ACCOUNT gives him no page of it to change, whatever view he is in (timeline.ts hasLeft) */
const hasLeft = (u: string): boolean => !!SESSION && !!unitById(u) && u !== myUnit(todayIso()) && levelIn(SESSION.user, u, todayIso()) !== 'admin'

/* ---- Piece B: the restore lines (the reshape plan §4.3 "At the restore", "A step the leave-out empties", "At the gate") --
   The core's one body (perms.ts restoreLeavesOut) decides; this file hands it what the step recorded. */
const isGrantRow = (c: Change) => c.collection === 'settings' && String(c.id).startsWith(GRANT_PFX)
const isAccountRow = (c: Change) => c.collection === 'settings' && String(c.id).startsWith(ACCOUNT_PFX)
/* an account row's image on one side of a change, read as the account list reads it: a row never stored is its seed */
function accountImage(id: string, v: unknown): any {
  if (v && typeof v === 'object') return v
  return seedAccounts().find(a => a.id === id) ?? null
}
/* WOULD A PLAN STAND ON A MEMBER'S SIGN-IN, were these changes made now (accounts.ts plansOnMembers; a right under the master mark is masterRightRefusal's,
   below)? Read of what would stand, not of who did what when: an admin of 142 may hold View of 149, so making him one is in nobody's way. One that
   stands so already is not this change's doing. */
function unborne(changes: readonly Change[]): boolean {
  if (!changes.some(c => isAccountRow(c) || isGrantRow(c))) return false
  const then = plansOnMembers(accountsAfter(changes) ?? ACCOUNTS_LIST, unitRowsAfter(changes as any))
  if (!then.size) return false
  const now = plansOnMembers(ACCOUNTS_LIST, unitRows())
  return [...then].some(g => !now.has(g))
}
/* A NEW SQUADRON'S TRACKER HOLDS WORK while a record he changed there is not again what it was, and the Tracker's own Undo has not taken back every
   write of it (it goes back ONE step: a chart saved, changed again and undone once is still the saved chart). In doubt it is work: 151 stays, said
   once, and nothing of his is taken away in silence (D4249). Its saves enter this list too, as steps never taken; its own Undo's do not, so both are
   read from the stream, that squadron's alone: every Tracker keeps its built-in charts under the same record names. While its own Undo can still take
   something back, squadronRefusal sends him there. */
function trackerWork(e: UndoEntry): boolean {
  if (trackerWaitsOn(e.madeOn)) return false
  const bare = (v: unknown) => (v === '' || v === '{}' || v === '[]' ? null : v ?? null)
  const there = commandStream().filter(o => o.stamp?.trk === e.madeOn)
  return e.forward.some(c => {
    const his = there.flatMap(o => o.changes.filter(x => x.collection === c.collection && x.id === c.id).map(x => ({ x, by: o.type })))
    const left = his.reduce((n, h) => n + (h.by === 'tracker.undo' ? -1 : 1), 0)
    return left > 0 && !sameImage(bare(his[0]?.x.before), bare(his[his.length - 1]?.x.after))
  })
}
/* the squadron these changes take away, if any; and whether a step is work done on it (his D4249) */
const goneBy = (changes: readonly Change[]): string => {
  const c = changes.find(x => x.collection === 'settings' && String(x.id).startsWith(UNIT_PFX) && (x.op === 'delete' || x.after == null))
  return c ? String(c.id).slice(UNIT_PFX.length) : ''
}
const workOn = (e: UndoEntry, changes: readonly Change[]): boolean => {
  const u = goneBy(changes)
  return !!u && e.madeOn === u && (!e.forward.some(c => c.collection.startsWith('trk.')) || trackerWork(e))
}
/* A ROW NEVER STORED YET IS ITS SEED, not nothing: the first change of the demo's sign-ins stores every one of them, and the first of its place has no row
   before it. Read as nothing, that step's Undo took them all away, and any later change of another man's was "the same record". A row stored as it already read is no
   change, and a save of such rows alone is no step (timeline.ts recordEntry; his D4590). */
function asRead(changes: readonly Change[]): Change[] {
  return changes.flatMap(c => {
    if (c.collection !== 'settings' || c.before != null || c.after == null) return [c]
    const id = String(c.id), seed = isAccountRow(c) ? seedAccountRow(id.slice(ACCOUNT_PFX.length)) : seedUnitRow(id)
    return !seed ? [c] : sameImage(seed, c.after) ? [] : [{ ...c, before: seed }]
  })
}
/* does this change put the account on another man — a re-link, its Undo, its Redo (guardrail 1). A row the restore takes
   away is the account gone — unless the restore takes away every stored account row, when the list reads its seeds again
   (the Undo of the list's very first stored write; the gate reads it so too — perms.ts accountAfter) */
function relinks(c: Change, acct: string, changes: Change[]): boolean {
  if (!isAccountRow(c) || String(c.id) !== ACCOUNT_PFX + acct) return false
  const was = accountImage(acct, c.before)
  let is: any = c.after && typeof c.after === 'object' ? c.after : null
  if (!is) {
    const goes = new Set(changes.filter(x => isAccountRow(x) && x.after == null).map(x => String(x.id)))
    if (store.keys(ACCOUNT_PFX).filter(k => store.get(k, null) != null).every(k => goes.has(k))) is = accountImage(acct, null)
  }
  return !!was && !!is && String(was.pid) !== String(is.pid)
}
/* the man and the link day of each grant row's account the step touches, as they stand as it lands (kept on the step) */
function holdersOf(changes: Change[]): Record<string, { id: string; pid: string; pidFrom: string | undefined }> | undefined {
  let out: Record<string, { id: string; pid: string; pidFrom: string | undefined }> | undefined
  for (const c of changes) {
    if (!isGrantRow(c)) continue
    const acc = String(((c.after ?? c.before) as any)?.account ?? '')
    if (!acc || (out && out[acc])) continue
    const a = accountById(acc)
    if (!a) continue
    ;(out ??= {})[acc] = { id: acc, pid: String(a.pid), pidFrom: a.pidFrom }
  }
  return out
}
/* what the one body is asked about one grant row of a restore: whether the restore re-links its account, the man the step
   recorded, the row as it stood before the restore the other way took it, and whether the presser may give Plan of that
   row's squadron as he stands today (`mayPlan` — U2, his D2626, replacing "is he a master admin": accounts.ts
   mayGivePlanNow, the one rule; the gate asks its own actor the same, perms.ts mayGivePlanOf) */
function grantCtx(c: Change, dir: 'undo' | 'redo', entry: UndoEntry, changes: Change[], stored?: boolean): RestoreGrantCtx | null {
  if (!isGrantRow(c)) return null
  const acc = String(((c.after ?? c.before) as any)?.account ?? '')
  const holder = acc ? entry.holders?.[acc] : undefined
  const stood = entry.stoodBefore?.[dir === 'undo' ? 'redo' : 'undo']?.[recordKeyIn(c, entry.stamp)]
  return {
    relink: !!acc && changes.some(x => relinks(x, acc, changes)),
    ...(holder ? { holder } : {}),
    ...(stood !== undefined ? { stood } : {}),
    ...(stored !== undefined ? { stored } : {}),
    mayPlan: mayGivePlanNow(String(((c.after ?? c.before) as any)?.unit ?? '')),
  }
}
function grantLeftOut(c: Change, dir: 'undo' | 'redo', entry: UndoEntry, changes: Change[]): boolean {
  const ctx = grantCtx(c, dir, entry, changes)
  return !!ctx && restoreLeavesOut(c, ctx)
}
/* HIS OWN ACCOUNT'S LINE FOLLOWS THE RIGHT IT TELLS OF (batch 1's second half, plan §16 D7′, beside Piece B's guardrails):
   the step's line about a squadron's right ("View of 150 ended") is taken away by its Undo, or put back by its Redo, only
   with that right — where the guardrails leave out every row of that right the step holds (his man moved since, the
   sign-in re-linked, a Plan by one who is not a master admin), the line is left out too. Kept, it would say his right
   came back, or ended again, when nothing of it changed — and a step the guardrails empty would not be empty, so the
   Undo went through taking only the line, and was never blocked in today's words. A line with no squadron (the master
   mark, his role at home, his sign-in) rides with its account row, which no guardrail leaves out. */
/* …AND SO DOES A SQUADRON'S PLAN LINE (U2 — the brief §5, the plan §19.2 (c)): its squadron is its stamp and its man the
   part's `who`, so "Plan of 149 ended: made a member" stands while the Undo of that make-member, pressed by one who may not
   give Plan of 149, leaves the Plan out (perms.ts restoreLeavesOut, rule 4). And a line a Redo would put back on a reader
   no longer among that squadron's admins today (accounts.ts adminLineAudience) is left out too: it is no line of his now
   (notices.ts rightHolds hides it), and the gate owes it only to the audience (perms.ts planLineViolation). */
function acctLineLeftOut(c: Change, dir: 'undo' | 'redo', entry: UndoEntry, changes: Change[]): boolean {
  if (c.collection !== 'notices') return false
  const n: any = c.op === 'delete' ? c.before : (c.after ?? c.before)
  const plan = isPlanLine(n)
  if (!isAcctNotice(n) && !plan) return false
  if (plan && c.op === 'put' && c.after && !adminLineAudience(String(n.u ?? ''), todayIso()).includes(String(n.to))) return true
  const u = plan ? n.u : n.what?.[0]?.u
  if (!u) return false
  const to = plan ? String(n.what?.[0]?.who ?? '') : String(n.to)
  const pidOf = (acc: string) => String(entry.holders?.[acc]?.pid ?? accountById(acc)?.pid ?? '')
  const rows = changes.filter(x => {
    if (!isGrantRow(x)) return false
    const g: any = x.after ?? x.before
    return !!g && String(g.unit) === String(u) && pidOf(String(g.account ?? '')) === to
  })
  return rows.length > 0 && rows.every(x => grantLeftOut(x, dir, entry, changes))
}
/* …AND A SCHEDULER'S LINE OF A SHARED INPUT (his D4347, D4663): the Redo of the change that owed it puts it back only on a man who is among that
   squadron's schedulers today. One suspended, made a member or whose Plan ended between the Undo and the Redo is left
   out, never the whole Redo refused: the save check owes the line to that audience alone (perms.ts sqInpLineViolation) */
const sqInpLineLeftOut = (c: Change): boolean => c.collection === 'notices' && c.op === 'put' && isSqInpLine(c.after)
  && !adminLineAudience(String((c.after as Notice).u ?? ''), todayIso()).includes(String((c.after as Notice).to))
/* GUARDRAIL 1 (§4.3): a restore that puts an account on another man while a right stands on that sign-in — given since, to
   the man then on it — would carry the right to the other man: the record key of that right (any row naming the account
   that the restore itself does not take away), so the timeline blocks the step naming who wrote it */
function standingRightKey(changes: Change[]): string | null {
  for (const c of changes) {
    if (!isAccountRow(c)) continue
    const acc = String(c.id).slice(ACCOUNT_PFX.length)
    if (!relinks(c, acc, changes)) continue
    const goes = new Set(changes.filter(x => isGrantRow(x) && (x.op === 'delete' || x.after == null)).map(x => String(x.id)))
    const g = unitRows().grants.find(r => r.account === acc && !goes.has(GRANT_PFX + r.id))
    if (g) return `settings/${GRANT_PFX}${g.id}`
  }
  return null
}

/* ---- A STEP HE CAN NO LONGER REACH (fix read 2 — Opus 2's F1, Fable 2's F2; his D148) --------------------------------
   A person's row, an account's row and a right's row name no squadron in their ids and carry no stamp (A-v stamps only the
   war's and the Tracker's), so the timeline reads them as in view wherever he presses — and the commit gate then refused
   the restore on every press in the generic words, with every older step of his out of reach until he signed out. Asked
   BEFORE anything else of a press, of what the restore would write: a step that can never go through is blocked for
   good in today's words, the next press named, as the move's begun day and A-v's steps already are. A REACH CHECK, never
   the gate's English reason (the readers' tidiness note): the gate still judges every restore that is let through.
   Stuck, each read off the account as it stands today, whatever view he is in:
   - an admin's step, and his account gives him no admin role today (his own move's day come — K3 — or made a member): a
     member never reverses an admin's step (timeline.ts mayReverse), and he has no admin view to switch back to;
   - a person's row, or an account's, of a man at home today in a squadron he is not an admin of (the gate's section 8) —
     never his own row, which the member rules hold; a row the restore leaves as it reads now asks nothing (the account
     list's first write stores every seeded row);
   - a right's row of a squadron he is not an admin of today (section 6's who-rule) — where the step changes no account
     and no person (a delete's, a re-link's and a demotion's drops are the gate's to judge);
   - a squadron taken away again (the Undo of "+ New squadron") while a man's home in it has begun: a begun home row
     never changes (D2119), so the squadron is named for good.
   - (an input of squadrons he is no longer an admin of today — the gate's 7c — is `inputStuck`'s, below, asked later.)
   A master admin reaches every squadron, so only the squadron taken away can hold him. No account behind the session (the
   localhost bridge, a headless test): never. */
const sameImage = (x: unknown, y: unknown): boolean => JSON.stringify(x ?? null) === JSON.stringify(y ?? null)
function stepStuck(changes: Change[], entry: UndoEntry): boolean {
  const acct = signedInAccount()
  if (!acct) return false
  const today = todayIso()
  const rows = unitRows()
  for (const c of changes) {
    if (c.collection !== 'settings') continue
    const id = String(c.id)
    if (!id.startsWith(UNIT_PFX) || id.startsWith(UNITPLACE_PFX) || !(c.op === 'delete' || c.after == null)) continue
    const key = id.slice(UNIT_PFX.length)
    if (rows.homes.some(h => h.unit === key && String(h.from) <= today)) return true
  }
  if (!madeAsAdmin(entry.actor)) return false
  /* (the session as it was made again from his account — ui/App.tsx, accounts.ts sessionNow: `acct` is the role the
     account gave then; a session with none, the developer bridge's, is never judged — nor one whose role in force is
     still an admin's: no real session holds an admin's role over a member's account (perms.ts switchRoleInForce lets
     only an admin account switch, and the midnight refresh sets role and `acct` together), so that is the localhost
     bridge's raptorRole over a member's sign-in — the browser tests' admin — who has an admin view, and whose restore
     the gate still judges. Read without this, every Undo of the Leave War's browser tests was blocked for good,
     22 Nov 26) */
  if (SESSION.acct && SESSION.acct !== 'admin' && !isAdmin() && !adminNow(acct)) return true
  if (acct.master) return false
  const mine = String(acct.pid)
  const adminOf = (u: string): boolean => levelIn(acct.id, u, today) === 'admin'
  const strangers = (pid: unknown): boolean => {
    if (pid == null || String(pid) === mine) return false
    const p = (PEOPLE as any)[String(pid)]
    if (!p || p.special) return false
    const h = homeOn(String(pid), today)
    return !!h && !adminOf(h)
  }
  const bare = !changes.some(c => c.collection === 'people' || isAccountRow(c))
  for (const c of changes) {
    const after = c.op === 'delete' ? null : c.after
    if (c.collection === 'people') {
      if (!sameImage(c.before, after) && strangers(c.id)) return true
    } else if (isAccountRow(c)) {
      const aid = String(c.id).slice(ACCOUNT_PFX.length)
      const was = accountImage(aid, c.before), is = accountImage(aid, after)
      if (!sameImage(was, is) && (strangers(was?.pid) || strangers(is?.pid))) return true
    } else if (bare && isGrantRow(c)) {
      for (const img of [c.before as any, after as any]) if (img && img.unit != null && !adminOf(String(img.unit))) return true
    }
  }
  return false
}
/* …AND AN INPUT'S STEP (Astra's read of round 2, F1 — the limit fix read 2 left: "an input whose man moved … can still
   refuse each press"). Hunter, holding Plan of 149, files Osprey a Meeting; his Plan is taken away; the gate's 7c refused
   the Meeting's Undo on every press, his older steps out of reach behind it. Asked of THE GATE'S OWN BODY (perms.ts
   inputWhoProblem), never a second copy of its rule — over the rows as the gate reads them, of the admin his account (or
   the role in force — the localhost bridge's admin over a member's sign-in) makes him today, whatever view he is in: so
   his own input, his own take-out, and an input of squadrons he is still an admin of are answered as the gate answers
   them. Asked at its most lenient — as a verified replay, which is what an honest Undo is — so no restore the gate would
   pass is ever held: the two cases the gate judges by other rules are left to it (`own` — his own input, held by the
   member's own-input rules; his own part of an input he shares, in or out). What is left is a restore 7c refuses for as
   long as his rights stand as they do: blocked once, in today's words, the next press named.
   ASKED LATE (the timeline's `stuckLate`), after what a press already answers — a later change to the same thing among
   them, whose words stay as they were (state/midnight-swap-undo.test.ts, "Fable 4 for an admin with Plan of 142 after his move"). An admin's step only, as above; a master
   admin reaches every squadron; no account behind the session: never. */
function inputStuck(changes: Change[], entry: UndoEntry): boolean {
  const acct = signedInAccount()
  if (!acct || acct.master || !madeAsAdmin(entry.actor)) return false
  const today = todayIso()
  const ins = changes.filter(c => c.collection === 'inputs' && String(c.id) !== '__order')
  if (!ins.length || !(adminNow(acct) || isAdmin())) return false
  const mine = String(acct.pid)
  const actor = { ...deriveActor(), role: 'admin' as const, personId: mine }
  const rows = unitRowsBefore(changes)
  for (const c of ins) {
    const was = c.before ?? null, is = c.op === 'delete' ? null : c.after ?? null
    if (sameImage(was, is) || ownPart(mine, was, is)) continue
    const who = inputWhoProblem(actor, rows, was, is, today, true)
    if (who && !who.own) return true
  }
  return false
}

/** tests only — the landing, driven with a made-up entry */
export const _snapView = (e: UndoEntry, d: 'undo' | 'redo'): void => { snapView(e, d)?.land() }
/** Test door: whose row an Undo or a Redo of this Leave War step brings into view (D672). */
export const _lwPersonOf = (e: UndoEntry): string | null => lwLandingOf(e)?.person ?? null
export const _lwLandingOf = lwLandingOf

/* AN UNDO OR REDO THAT WOULD CHANGE THE SQUADRON IN VIEW IS ASKED OF THE GUARD BEFORE ITS STEP (step K8 — the guard rail's
   plan §4.1 rows 13 and 21; his D2654 E7). Asked by undo/timeline.ts globalUndo / globalRedo as the last of their
   refusals, just ahead of the view-snap, so a refusal moves nothing and writes nothing — never half way, as a refusal at
   the landing's page door (stepPage, inside snapView) would be: the step's writes come after the view-snap. Either road
   brings his own squadron into view by itself, after the step:
   - row 21: the step's own changes — its inverse for an Undo, its forward for a Redo — remove or change the row of the
     squadron in view (`unit:<id>`, its UNIT_PFX row; any image other than the one it holds now, its going included), so
     the pick stands on nothing and the next notify enters his home (store.ts maybeReenter) — the Undo of "+ New
     squadron" while that squadron is picked (pressed, P4 1c);
   - row 13: the step's landing (landingOf) is a page the squadron in view does not offer, so the landing enters his own
     squadron to show it (store.ts landOnOfferedPage) — read exactly as snapView reads it.
   Then the guard is asked as a door: since his D2825 (step KR-4) refused only while a save has failed ("Not saved") —
   an open window, row or form no longer refuses; with no failed save the step goes on. Refused, the seam says the note under the Undo
   button and the reason handed back is the words said (UNSAID for a Redo, whose ending is not his yet — the K8 report),
   so the engine that pressed it says nothing more (ui/topstate.ts). The squadron it would enter: his own, today. With this
   ask ahead of the step, stepPage's own refusal is no longer reached from an Undo or Redo (the state cannot change between
   the two asks but by the view-snap's own week load); it stays the landing's door, a belt. */
/* LET THROUGH ON ROW 21, IT CLOSES WHAT THE GUARD CLOSES — HERE, BEFORE THE STEP'S WRITES (step K8c; question 27's words
   check, P1; his D2596, D2597, D2627 A4). Row 21's squadron change comes later, by the store's own re-entry
   (store.ts maybeReenter, on the step's notify), which closes nothing — the same road as his own move at midnight, which
   must close nothing (A14, A15) — so the closing step cannot live there; it runs here, the one place that knows his press
   is changing the squadron. Here, not after the writes: Logic's mode ends by writing a value still waiting its beat
   (LogicPage.tsx flushRuleApply), and only while 151 is in view does that write go to 151, as its own step; the step this
   Undo takes is already chosen ("+ New squadron"), so the value's step is never the one taken back. Left out, the value
   landed on 142's rules a beat after the Undo. Row 13 closes nothing here: its landing enters his own squadron through the
   page door's landing, which closes the windows itself after the Tracker's question (store.ts landOwn), so a Stay there
   still closes nothing.
   SINCE STEP KR-4 (his D2825; the KR plan §5, §14 risk 7) row 21 closes EVERYTHING open, each by its own way out
   (guard.ts closeOpen — closeShown()'s place), the window it was pressed in included: an Undo is pressed from the top
   bar, inside no window. This hook is synchronous, so it takes only the plan's steps 2 (the refusal above), 3a (the
   question, below), 6 (the closing) and the step; no Tracker question and no wait for a save (§14 risk 7 — the walk's to
   look at). A closing that could not close the Leave War's sheets (a fault, never a wait) refuses the step, silently
   (UNSAID): nothing written.
   "DISCARD WHAT YOU TYPED?" FIRST (G1-4 — his D3413 137 A: it asks wherever an Undo or a Redo would close a form with two
   boxes changed, the Input window at one, 141 A; Keep editing means the Undo or Redo is not made; where the form stays open
   nothing is asked; the KR plan §16.3, the G1-4 brief's Revision 4 and its two Fable checks). Asked here, the last refusal
   before anything moves, since only here is it known which step the press takes and where it lands. "Not saved" first, for
   the two squadron cases only (the page's line, D2627, D2825); then the card, for the forms this step would close — row 21
   every form a door's closing closes, row 13 every form (its landing changes the page too), any other step the forms it
   closes where they stand (its record removed under it — ui/guard.ts reads which) and, where it lands on another page of
   the same squadron, the forms a page change loses; one card naming each form once. While the card stands the step is refused for now with UNSAID, so the
   engine says nothing and nothing is marked blocked: the same step is offered at the next press. Keep editing: nothing
   more. Discard: the press run again with his answer, naming this step and its direction (askFirst, below). */
function squadronRefusal(entry: UndoEntry, dir: 'undo' | 'redo'): string | null {
  const changes = dir === 'undo' ? entry.inverse : entry.forward
  const row = UNIT_PFX + UNIT
  const takesUnit = changes.some(c => c.collection === 'settings' && String(c.id) === row
    && !sameImage(c.before, c.op === 'delete' ? null : c.after))
  /* ("Not saved" stops the Undo that removes a squadron, his D4249 and D2825, from wherever it is pressed: since D2593 that is the squadron he added it from) */
  const goneId = goneBy(changes), removes = !!goneId
  /* (what its Tracker's own Undo can still take back: a list of its own, D349, so the words send him to that page) */
  if (removes && trackerWaitsOn(goneId)) return `Undo your changes on ${unitById(goneId)?.num}’s Tracker first.`
  const land = takesUnit ? null : landingOf(entry, dir)
  /* (the landing's page change — read exactly as snapView reads it) */
  const moves = !!land && !!land.primary && CURPAGE !== land.primary && !land.also.includes(CURPAGE)
  const awayToLand = moves && !pageOffered(land!.primary!)
  if ((takesUnit || removes || awayToLand) && refuse(dir, myUnit(todayIso()), { from: 'bar' })) return saidNote() ?? UNSAID
  const warSwitch = !takesUnit && !awayToLand && !!warDestination(entry, land, CURPAGE, dir)?.switchTo
  const which: DiscardWhich = takesUnit ? 'all' : awayToLand ? 'signout'
    : { step: { changes, restores: !entry.forward.every(c => c.collection === 'insights.role') }, page: moves,
        warSwitch }
  if (askFirst(entry, dir, which)) return UNSAID
  const answered = answeredForms()
  if (takesUnit && !closeOpen([], answered ? { discard: answered } : {})) return UNSAID
  return null
}

/* THE ANSWER, HELD FOR THE ONE RE-RUN DISCARD MAKES (G1-4 — the KR plan §16.3: the press run again with an answer that names
   the step and its direction; the second Fable check's F3, F7, F10). The engine (undo/timeline.ts globalUndo / globalRedo)
   takes no argument and is not changed, so the answer is held here — never a flag left for a later press: set for the length
   of one synchronous call (withAnswer, its `finally`), and spent as the hook lets its own step through, so it lets no other
   step through and never the other direction; a re-run that meets another step, or a form it does not name, asks afresh. Its
   forms stay readable by snapView for the rest of that call (the landing carries them). Every refusal asked before the hook
   is asked again on the re-run, "Not saved" among them: the answer stands in only for the card.
   THE PRESS'S BODY (ui/topstate.ts — the top bar's pair, the board's, the Events window's: one engine) is handed here for the
   length of its call (undoPress), so a card raised in it keeps the body, and Discard runs that body again — its refusal's
   note and its redraw with it — never the caret's let-go (offCaret: the caret was let go at the first press). A bare call (a
   test's, the probe's) has no body: Discard then runs the engine and tells the page. `closeForm` — how a form the step
   closes in place is closed quietly once the step is seen taken (`after`: G1-4 part (b)); with none handed, nothing is closed
   after the step. */
export type UndoAnswer = { entry: UndoEntry; dir: 'undo' | 'redo'; forms: readonly string[]; after?: readonly string[]; at?: unknown }
type PressBody = { dir: 'undo' | 'redo'; run: (onlyStep?: number) => void; closeForm?: (id: string) => void; onlyStep?: number }
let PRESS: PressBody | null = null
let ANSWER: (UndoAnswer & { spent: boolean }) | null = null
/** a press of the one Undo or Redo: its body, handed to the hook for the length of the call */
export function undoPress(dir: 'undo' | 'redo', run: PressBody['run'], closeForm?: (id: string) => void, onlyStep?: number): void {
  const was = PRESS
  PRESS = { dir, run, closeForm, onlyStep }
  try { run(onlyStep) } finally { PRESS = was }
}
/** `fn` run with his answer held — for that call alone */
export function withAnswer<T>(a: UndoAnswer, fn: () => T): T {
  const was = ANSWER
  ANSWER = { ...a, spent: false }
  try { return fn() } finally { ANSWER = was }
}
/** tests only — the answer held now (null outside a re-run) */
export const _heldAnswer = (): UndoAnswer | null => ANSWER
/* the forms his answer named, once the hook has let its own step through with it */
const answeredForms = (): readonly string[] | undefined => (ANSWER?.spent ? ANSWER.forms : undefined)
/* the question, at this step: true while the card stands (the step refused for now). The answer held for this very step and
   direction leaves out the forms it named, and is spent where nothing more is asked */
function askFirst(entry: UndoEntry, dir: 'undo' | 'redo', which: DiscardWhich): boolean {
  const held = ANSWER && !ANSWER.spent && ANSWER.entry.seq === entry.seq && ANSWER.dir === dir ? ANSWER : null
  const asked = askDiscardAt(held ? { discard: [...held.forms] } : {}, which, ANSWER?.at)
  if (!asked) { if (held) held.spent = true; return false }
  const go: UndoAnswer = { entry, dir, forms: [...(held?.forms ?? []), ...asked.named], after: [...(held?.after ?? []), ...(asked.after ?? [])], at: asked.at }
  const body = PRESS
  void asked.go.then(ok => { if (ok) rerun(go, body) })
  return true
}
/* Discard: the press run again with his answer — its body, or, a bare call, the engine and the page told; then, only where the
   step is seen taken (its mark, set by the engine in this same call), each form the step closes in place closed quietly by
   the closer the press handed */
function rerun(a: UndoAnswer, body: PressBody | null): void {
  withAnswer(a, () => {
    if (body) undoPress(body.dir, body.run, body.closeForm, body.onlyStep)
    else { if (a.dir === 'undo') globalUndo(); else globalRedo(); notify() }
    const close = body?.closeForm
    if (close && a.after?.length && !!a.entry.undone === (a.dir === 'undo')) for (const id of a.after) close(id)
  })
}
/** tests only — the hook, asked of a made-up step */
export const _squadronRefusal = (e: UndoEntry, d: 'undo' | 'redo'): string | null => squadronRefusal(e, d)

/* NO RIGHT LEFT ON A MASTER ADMIN'S ACCOUNT BY AN UNDO OR REDO (§15 D14 — the fix read's A1), and the refusal SAYS WHO wrote
   what blocks it (D148 — the fix reads' A4 and their third round, the shape of undo/timeline.ts standingConflict: a record
   key, named through outOfBandWords). The account the restore would leave a right holding on, and that right
   (accounts.ts masterRightLeft, over the accounts and squadron rows the restore would leave):
   - the step puts the RIGHT back (it writes that right's row) — what blocks it is the mark set since: the newest command
     that set the mark on that account is named, never a later writer of another field of the row (a name changed); his
     own step in this line names nobody ("Something else changed this…"), his other session "You changed this…";
   - the step puts the MARK back (it writes the account's row) — what blocks it is the right given since: that right's
     row's writer is named.
   Today's anonymous words only where nothing names the writer. Asked only of a step that changes an account or a
   squadron row. */
function masterRightRefusal(changes: readonly Change[]): string | null {
  const touches = changes.some(ch => ch.collection === 'settings' && (String(ch.id).startsWith(ACCOUNT_PFX) || UNIT_ROW_PREFIXES.some(p => String(ch.id).startsWith(p))))
  if (!touches) return null
  const left = masterRightLeft(accountsAfter(changes) ?? ACCOUNTS_LIST, unitRowsAfter(changes as any))
  if (!left) return null
  const acctRow = ACCOUNT_PFX + left.account
  const writesRight = changes.some(ch => ch.collection === 'settings' && String(ch.id) === GRANT_PFX + left.grant)
  if (!writesRight) return outOfBandWords(`settings/${GRANT_PFX}${left.grant}`)
  const setsMark = (env: { changes: readonly Change[] }) => env.changes.some(ch => ch.collection === 'settings' && String(ch.id) === acctRow
    && (ch.after as any)?.master === true && (ch.before as any)?.master !== true)
  return outOfBandWords(`settings/${acctRow}`, setsMark)
}

/* ---- WHO MAY PUT PLAN BACK, OR TAKE IT AGAIN, BY UNDO OR REDO (U2 — his D2626, D2730 Q10, Q11; the brief
   docs/superpowers/briefs/2026-11-27-msq-s2-u2-brief.md R3, R4) -------------------------------------------------------
   An Undo or Redo of Plan is a give or an end of Plan like any other: the one pressing must be one who may give Plan of
   that row's squadron AS HE STANDS TODAY (accounts.ts mayGivePlanNow — its own admins or a master admin). Before U2 the
   gate let a verified replay through, so Kestrel, made a member since his step, still put Plan back by Undo. The gate now
   asks the replay too (perms.ts unitRowViolation); these two make the same answer a step the timeline blocks for good,
   in words, before anything is written — never a refusal on every press. Read over the step's FULL images
   (entry.inverse / entry.forward), never the list the leave-outs have thinned, so a Plan row left out never turns a
   refused step into a half one. Both ask the ACCOUNT's own role (accounts.ts mayGivePlanByAccount — U2 fix round 1,
   fix 1), never the role in force: an admin's own step pressed in the member view is the timeline's "Switch back to the
   admin view to undo that." (D292), never blocked for good. The app's own actor (nobody signed in — a headless test, the boot)
   is left to the gate, never called stuck here: since U2 fix round 1, fix 5 the gate itself refuses the app's actor a
   Plan row or a made admin (perms.ts unitRowViolation, madeAdminViolation — only origin `seed` or `remote`, and a removal
   inside the posting pass, excepted), so such a replay is refused on its press, not let through (U2 fix round 2, fix 4 —
   Fable's note: this said the gate passed it); a session with no account fails closed, as the gate's reader does. */
const restoreOf = (entry: UndoEntry, dir: 'undo' | 'redo'): Change[] => (dir === 'undo' ? entry.inverse : entry.forward)
/* the account rows as stored now (none stored: the seeded list), as accounts.ts accountsAfter reads the other side */
const accountRowsNow = (): any[] => {
  const out: any[] = []
  for (const k of store.keys(ACCOUNT_PFX)) { const v = store.get(k, null); if (v != null) out.push(v) }
  return out.length ? out : seedAccounts()
}
const byTheApp = (): boolean => deriveActor().role === 'system'
const holderNow = (acc: string, list: readonly any[]) => {
  const a = list.find(x => x && x.id === acc)
  return a ? { id: acc, pid: String(a.pid), pidFrom: a.pidFrom } : null
}
/* the Plans a restore's full images put back, those the leave-outs dropped among them (for the note: planlost.ts planNotBack) */
const plansIn = (changes: readonly Change[]): { unit: string; account: string }[] => changes.flatMap(c => {
  const n = isGrantRow(c) && c.op !== 'delete' ? c.after as { level?: unknown; unit?: unknown; account?: unknown } | null : null
  return n && n.level === 'admin' ? [{ unit: String(n.unit), account: String(n.account) }] : []
})
/* R3 (b): a grant row that is a Plan holding on either side — before the restore (the rows as they stand) or after it —
   where the presser may not give that squadron's Plan, refuses the step whole. Not asked of: a row the guardrails leave
   out for another reason (a move since, a re-link — restoreLeavesOut asked as though he might); the make-member pair,
   R3 (c): the Undo of "made a member" puts the role back and leaves the Plan out (rule 4 of restoreLeavesOut, the gate's
   backstop the same), and its Redo drops the Plan under the member's drop (perms.ts, "THE MEMBER'S DROP") */
function planRestoreStuck(entry: UndoEntry, dir: 'undo' | 'redo'): boolean {
  if (byTheApp()) return false
  const changes = restoreOf(entry, dir)
  if (!changes.some(isGrantRow)) return false
  const today = todayIso()
  /* (both sides from the stored rows, as makeAdminStuck below reads them) */
  const rowsB = unitRowsAfter([]), rowsA = unitRowsAfter(changes as any)
  const acctB = readAccounts(accountRowsNow()), acctA = readAccounts(accountsAfter(changes) ?? accountRowsNow())
  const swapIn = (list: readonly Change[], acc: string, from: string, to: string): boolean => list.some(x => {
    if (!isAccountRow(x) || String(x.id) !== ACCOUNT_PFX + acc) return false
    const was = accountImage(acc, x.before), is = x.op === 'delete' ? null : accountImage(acc, x.after)
    return !!was && !!is && String(was.pid) === String(is.pid) && was.role === from && is.role === to
  })
  const roleSwap = (acc: string, from: string, to: string): boolean => swapIn(changes, acc, from, to)
  /* WAS THE STEP ITSELF "MADE A MEMBER" (U2 fix round 1, fix 2 — opus1 F2, opus2 F2, security S4): over the step's
     FORWARD images, whichever way it is pressed — the account admin → member, the same man kept, AND this very Plan row
     ended (taken away) in the same step. Only that step's pair is left out rather than refused (R3 (c)); the Redo of
     "made an admin and given Plan in one Save" has the same shape as the Undo of "made a member" and was halved — the
     role made, the Plan silently left out — where the rule says refused whole */
  const dropped = (acc: string, rowId: string): boolean => {
    const fw = entry.forward
    const demoted = swapIn(fw, acc, 'admin', 'main')
    const ended = fw.some(x => isGrantRow(x) && String(x.id) === rowId && (x.before as any)?.level === 'admin'
      && (x.op === 'delete' || x.after == null) && String((x.before as any)?.account ?? '') === acc)
    return demoted && ended
  }
  for (const c of changes) {
    if (!isGrantRow(c)) continue
    const ctx = grantCtx(c, dir, entry, changes)
    if (ctx && restoreLeavesOut(c, { ...ctx, mayPlan: true })) continue
    const b: any = store.get(String(c.id), null)
    const n: any = c.op === 'delete' ? null : c.after
    const acc = String((n ?? b)?.account ?? '')
    /* the Undo of "made a member": the role back, the Plan left out (R3 (c)) */
    if (dir === 'undo' && n && n.level === 'admin' && roleSwap(acc, 'main', 'admin') && dropped(acc, String(c.id))) continue
    /* the Redo of "made a member": the Plan dropped again under the member's drop (D2250) */
    if (dir === 'redo' && b && b.level === 'admin' && !n && roleSwap(acc, 'admin', 'main') && dropped(acc, String(c.id))) continue
    const hB = holderNow(String(b?.account ?? ''), acctB), hA = holderNow(String(n?.account ?? ''), acctA)
    const planB = !!b && b.level === 'admin' && !!hB && grantRowHolds(hB, b, today, rowsB)
    const planA = !!n && n.level === 'admin' && !!hA && grantRowHolds(hA, n, today, rowsA)
    if ((planB && !mayGivePlanByAccount(String(b.unit))) || (planA && !mayGivePlanByAccount(String(n.unit)))) return true
  }
  return false
}
/* R4 (his D2807): a restore that makes a man an admin of his squadron (units.ts madeAdminsNow — the one helper the gate's
   Q8 asks too, perms.ts madeAdminViolation), pressed by one who may not give that squadron's Plan, is blocked for good:
   an Undo in D2807's own sentence, a Redo in today's out-of-band words, a stand-in until the Redo's words are ruled */
function makeAdminStuck(entry: UndoEntry, dir: 'undo' | 'redo'): string | boolean {
  if (byTheApp()) return false
  const changes = restoreOf(entry, dir)
  const after = accountsAfter(changes)
  if (!after) return false
  /* both sides read the same way, from the stored rows — the accounts as the loader reads them, the squadron rows as stored
     — so a list held in memory that lags the store never reads as a man made an admin (the gate reads its two worlds the
     same way, perms.ts buildWorlds) */
  /* (THE ROLE ALONE — his D2903, 28 Nov 26: the Undo of a Suspend or an Archive of an admin switches him back on with the
     role he had, which is not making an admin, so it goes through for whoever may manage the squadron's people; round
     1's fix 4 handed each side's switch and people to the helper and blocked it — gone) */
  const made = madeAdminsNow({
    /* (with each account's sign-in name, as the gate hands them — U2 fix round 4, part 3: the Undo or Redo of a 149
       admin's rename hands his seat to another sign-in) */
    acctB: readAccounts(accountRowsNow()).map(madeAdminAcct), acctA: readAccounts(after).map(madeAdminAcct),
    rowsB: unitRowsAfter([]), rowsA: unitRowsAfter(changes as any), today: todayIso(),
  })
  for (const m of made) {
    if (!mayGivePlanByAccount(m.unit)) return dir === 'undo' ? makeAdminUndoWords(m.unit) : true
  }
  return false
}
/** tests only — the timeline's three stuck checks without U2's two Plan checks, so a test can see the gate refuse alone */
let PLAN_CHECKS = true
export const _planChecks = (on: boolean): void => { PLAN_CHECKS = on }

/* A MOVE WHOSE DAY HAS BEGUN IS ANSWERED BY THAT, BEFORE THE LAST-ADMIN LOCK (with his D4720): it can never be taken back
   (D2119), and that answer is said once and passed over, so the older steps behind it are reached. Asked first, the lock
   ("Hunter is 150's last admin…" — his first admin moved in yesterday) stood in its way at every press. The save gate gives
   the answer, as before; here its own question (units.ts datedBreach) is only asked early, of a step that holds a man's
   squadron row, so any other step still hears the lock. */
function moveBegun(changes: readonly Change[]): boolean {
  const pids = changes.filter(c => c.collection === 'settings' && String(c.id).startsWith(HOME_PFX))
    .map(c => String(((c.after ?? unitRows().homes.find(h => HOME_PFX + h.id === c.id)) as { pid?: unknown } | undefined)?.pid ?? ''))
  return pids.length > 0 && datedBreach(unitRows(), unitRowsAfter(changes), todayIso(), { pids, units: [] })?.code === 'begun'
}

/* THE UNDO'S NOTE, AND WHAT AN OPEN WINDOW ADDS TO IT (his D1582, widened by D4359): "Undid: Ace's Trip. The remark you typed
   was replaced." The window learns what of his it replaced only as it is drawn again, after the note is up, so the note
   is shown again whole in that same moment, before anything is painted; where a landing draws the page first, what is to be
   added waits for the note. Kept for one Undo or Redo (its mark), each sentence once; and added only while that note is the
   one showing, never over a later one.
   IT ALSO SAYS WHERE THE STEP LEFT A SQUADRON NOBODY BUT A MASTER ADMIN CAN PLAN (his D4720 — state/planlost.ts), and is then
   amber, whichever of the two raises it; and so where the step had ended its last Plan and that Plan does not come back
   with the rest (planNotBack: "Undid: Ranger’s role. Only a master admin can plan 150 now. …"). `lost` — such squadrons, read against who could plan each when the press was made
   (PRESS_PLANS, taken by `tellFirst` before every press and spent by the note, so a press refused leaves nothing to a later one). */
let PRESS_PLANS: PlansWas | null = null
let NOTE = { mark: -1, head: '', says: new Set<string>(), kind: '' }
const noteNow = () => (NOTE.mark === restoreMark() ? NOTE : (NOTE = { mark: restoreMark(), head: '', says: new Set(), kind: '' }))
const noteWords = (n: typeof NOTE): string => (n.says.size ? `${n.head}${/[.!?]$/.test(n.head) ? '' : '.'} ${[...n.says].join(' ')}` : n.head)
export function sayUndone(text: string, lost: readonly string[] = []): void {
  const n = noteNow(); n.head = text
  if (lost.length) { n.says.add(planLostWords(lost)); n.kind = 'warn' }
  toast(noteWords(n), n.kind)
}
export function undoNoteReplaced(says: readonly string[]): void {
  const n = noteNow(), up = !!n.head && toastShowing()?.msg === noteWords(n)
  if (n.head && !up) return
  const had = n.says.size
  for (const x of says) n.says.add(x)
  if (n.says.size === had) return
  if (up) toast(noteWords(n), n.kind)
}

/* "SWITCH BACK TO THE ADMIN VIEW TO UNDO THAT." GOES ONCE HE HAS (the walk of 28 Dec 26, lead 22): it stood on for the rest of its time, telling
   him to do what he had just done. That note alone, and only while it is the one showing: any other stands its full time. (No note shows
   while notes are hushed, ui/toast.ts hushToast, so this never lifts the hush) */
VIEW_RESET.push({ name: 'SWITCHBACKNOTE', scopes: ['admin'], reset: () => {
  const up = toastShowing()?.msg
  if (up === switchBackWords('undo') || up === switchBackWords('redo')) clearToast()
} })

export function installGlobalUndo(): void {
  installUndo()
  /* A-v — the stamp and the one record key, in the command layer's revision counter */
  setRecordKeyHook({ stamp: (changes) => stampOf(changes, worldNow), key: (c, stamp) => recordKeyIn(c, stamp) })
  /* the words name a man by his callsign (describe.ts — the Leave War's records carry his id) */
  setDescribeNames((pid) => ((PEOPLE as any)[pid] ? String((PEOPLE as any)[pid].cs) : null), (k) => (k === 'accounts' ? seedAccounts() : null))
  /* (Admin → Users' one Save — "Plan of 149 given · Hunter", D2326: the squadron's number and the account's man) */
  setDescribeUnits(u => unitById(u)?.num ?? null, id => { const a = accountById(id); const p = a ? (PEOPLE as any)[a.pid] : null; return p ? String(p.cs) : null })
  registerUndoStore(schedStore, SCHED_COLLS)
  registerUndoStore(lwStore, LW_COLLS as unknown as string[])
  registerUndoStore(weekstashStore, ['weekstash'])
  /* B2 of the change-recording re-test (28 Sep 26, [UNDO-ROSTER-SETTINGS]): the roster and the settings join — the
     16 Sep 26 rule "roster and settings edits ARE undoable" (register AM39d), narrowed by D350: adding, archiving,
     restoring, deleting a person and a posting still write the war's stints (lw.postouts), which stay deferred
     (undo/timeline.ts), so those five stay out and say why (B3). A delete is kept dead by person-delete.ts (B4). */
  registerUndoStore(peopleStore, ['people'])
  registerUndoStore(settingsStore, ['settings'])
  registerUndoStore(roleStore, ['insights.role'])
  setCutoverModules(['sched', 'lw', 'inputs', 'plan', 'people', 'settings', 'insights'])
  setUndoHooks({
    loadContext,
    snapView,
    showBubble: (text, entry, dir) => {
      const was = PRESS_PLANS; PRESS_PLANS = null
      const lost = was ? planLost(was) : [], left = entry && dir ? planNotBack(plansIn(restoreOf(entry, dir))) : []
      sayUndone(text, [...new Set([...lost, ...left])])
    },
    /* the change history's line for an undo or a redo, on every day it touched ([DRAFT-PENDING], Astra DP-04) */
    reversed: (entry, dir, restore) => {
      logReversed(entry as any, dir)
      /* M4 9.3 (D1216): a Leave War line the member had read leaves "taken back"; a Redo after it, a fresh line — the step's
         own notices, as it made them (its forward images) */
      warNoticesReversed(entry.forward as any, dir)
      /* …and a change of a man's own access he had read: the opposite line, or a Redo's fresh one (§16 D7′) */
      /* …ONLY FOR A LINE THIS VERY RESTORE TOOK AWAY OR PUT BACK (U2L fix round 2 — the blind read of round 1, Fable 1;
         the orchestrator's decision 2 on U2L: "never an answer to a line the restore did not take"): of the bell lines
         the restore wrote, `took` — those it deleted that stood just before its write; `put` — those it put that did
         not. A line already gone since an earlier Undo (the Redo between left it out), or one that stood all along (this
         restore left it out), is in neither, and is answered by nobody. */
      acctNoticesReversed(entry.forward as any, dir, restore && restore.stood ? linesMoved(restore.changes, restore.stood) : undefined)
    },
    linesStood: (changes) => {
      const live = new Set(NOTICES.map(n => String(n.id)))
      return new Set(changes.filter(c => c.collection === 'notices' && live.has(String(c.id))).map(c => String(c.id)))
    },
    reinstallLocks,
    resolvePublishDay,
    postRestore,
    leaveConflict,
    beside: besideStep,
    /* B5 (the change-recording re-test): what a roster or settings restore must re-check — one callsign on the
       roster, the accounts' guards, a man still named somewhere (state/roster-restore.ts) */
    /* …and A7 (the reshape plan §6.2): an entry put back on a man's day now another squadron's says war's sentence before
       anything is written — a removal, of one entry of two or of the last, still passes (leavewar/sync.ts warDayRefusal) */
    /* …and A1 / A4 (the fix reads): no right left on a master admin's account, refused naming who made him one (D148) */
    /* (…a move whose day has begun aside: the gate's own answer, moveBegun above) */
    restoreRefusal: (changes, dir, entry) => (moveBegun(changes) ? null : rosterRestoreProblem(changes as any, dir))
      /* …and U2's R3 (b): a Plan given or ended by one who may not, asked here too so the gate path agrees */
      || (PLAN_CHECKS && entry && planRestoreStuck(entry, dir) ? outOfBandWords('', () => false) : null)
      || warDayRefusal(changes as any),
    /* [POST-OUT-OUTCOMES]: a step that would put a deleted man back is passed over, never taken (person-delete.ts) */
    /* the direction and the step's module: a war step's Redo is judged by the leave it adds (person-delete.ts) */
    deadRefusal: (changes, dir, entry) => deletedRestoreProblem(changes as any, dir, entry?.scope?.module, entry?.type),
    deadByAward: (changes, dir, entry) => onlyHisAwardBack(changes as any, dir, entry?.scope?.module, entry?.type),
    /* step K8: an Undo or Redo that would change the squadron in view, asked of the guard before its step (above) */
    squadronRefusal,
    /* D148 — the refusal says who: the callsign he goes by (a rename moves nothing, so it is read live) */
    seenOverlay,
    nameOf: (a) => (a.personId != null && (PEOPLE as any)[a.personId] ? String((PEOPLE as any)[a.personId].cs) : null),
    /* the group input (plan §3.13): a member reverses his own step though it holds an input that is another man's —
       one he FILED for him. The one rule, asked of the step's recorded images (state/perms.ts filedForOther) */
    filerMay: (cur, before, after) => cur.personId != null && filedForOther(String(cur.personId), before, after),
    /* …and his own part of an input he shares: himself taken out, or put back by his own Undo (perms.ts ownPart) */
    ownPart: (cur, before, after) => cur.personId != null && ownPart(String(cur.personId), before, after),
    /* D1263 — the war records a member's step changed on a day already closed for him, kept with the step as it lands */
    closedAtStep: (changes, actor) => lwClosedKeys(changes, actor),
    /* fix read 4, claim 2 (the Opus read's §2; his D2218): an Undo or Redo never puts a bell line back on a man it has
       left — a line of his old squadron's, once he has moved (state/notices.ts noticeLeftBell). The Redo of Kestrel's
       Open for bidding goes through without Osprey's line, now 142's; taking a line AWAY still rides the restore */
    /* …and PIECE B's guardrails (the reshape plan §4.3 "At the restore" — the core's one body, perms.ts restoreLeavesOut):
       a right put back only on the man the step recorded, never after his move since its start, never by a re-link's Undo
       or Redo, a Plan only by a master admin's restore (his D2250), and no removal of a right not stored */
    leaveOut: (c, dir, entry, changes) => (c.collection === 'notices' && c.op === 'put' && !!c.after && noticeLeftBell(c.after as Notice))
      || (!!entry && grantLeftOut(c, dir, entry, changes ?? []))
      || sqInpLineLeftOut(c)
      /* …and his own account's line about a right those guardrails left out goes with it (acctLineLeftOut, above) */
      || (!!entry && acctLineLeftOut(c, dir, entry, changes ?? [])),
    holdersAtStep: (changes) => holdersOf(changes),
    standingKey: (changes) => standingRightKey(changes),
    /* fix read 9, fault A (Fable 1, the fresh Opus read's O9-2; his D2218, D2223): a grant or the master mark an Undo or
       Redo turns on is dated today, as a command dates it — the recorded day, pressed after a move, brought a retired
       line back. The gate asks the same rule (state/perms.ts restoreRedated, grantKept, masterKept) */
    /* (fix read 10, fault E — O10-1, Fable F10-5): with the moment the right went off, so one his man has not moved
       squadron since keeps the day it had (a mistaken removal undone gives back what it took) */
    /* (fix read 12, fault E — Astra 2): and with the right as it stood before the restore the other way took it, so a
       repeated Undo / Redo puts back the day an earlier restore gave it, never the step's older one */
    redate: (c, dir, offAt, stood) => restoreRedated(c, offAt, dir, stood),
    /* a move whose day has come and is not yet told is told before every Undo and Redo (acctlines.ts tellMovesFirst); then who
       can plan each squadron is read, for the note (D4720) */
    tellFirst: () => { tellMovesFirst(); PRESS_PLANS = plansNow() },
    stoodNow: (c) => restoreStood(c),
    /* A-v: which squadron each world holds now, and the squadrons he can still reach or has left */
    worldNow,
    hasLeft,
    workOn,
    unbearable: changes => masterRightRefusal(changes) ?? (unborne(changes) ? outOfBandWords('', () => false) : null),
    asRead,
    /* what ends the other squadron's Undo of such changes, and the note he is owed of one (his D4590) */
    isAccess: isAccessChange,
    endedNote: (e, by, dir) => endedNote(endedOf(e, by, dir)),
    begunNote: (e, dir) => { const m = moveIn(e); return m && begunNote(m.num, m.place, dir) },
    squadronNum: u => unitById(u)?.num ?? null,
    holdNotes: () => {
      const was = HOOKS.toast, held: any[][] = []
      HOOKS.toast = (...a: any[]) => { held.push(a) }
      return () => { HOOKS.toast = was; return held.length ? () => { for (const a of held) (HOOKS.toast as any)(...a) } : null }
    },
    canReach,
    /* fix read 2: a step he can no longer reach is blocked for good, never refused on every press */
    /* …then U2's two (his D2807; the brief R3, R4), in this order: a man made an admin by one who may not (D2807's
       sentence on an Undo), then a Plan given or ended by one who may not (today's out-of-band words) */
    stuck: (changes, dir, entry) => stepStuck(changes, entry)
      || (PLAN_CHECKS && (makeAdminStuck(entry, dir) || planRestoreStuck(entry, dir))),
    /* …and an input's step out of his reach, asked after the answers a press already gives (Astra's read of round 2, F1) */
    stuckLate: (changes, _dir, entry) => inputStuck(changes, entry),
    /* the planning record's per-record store (the reshape plan §3.2 A-ii, "Through Undo, in both directions"): a note or
       a day title of a squadron NOT loaded as the restore is applied goes to that squadron's stored calendar
       (state/plan-foreign.ts), which loads the records it will write before it enlists — so the note is put back as it
       was, stored and in the page's kept copy, and a refused restore rolls it back whole; the squadron loaded keeps the
       schedule's store, as before */
    storeFor: (c) => {
      if (c.collection !== 'plan') return null
      const u = split(String(c.id)).unit
      if (!u || u === UNIT) return null
      const s = storedPlan(u)
      return { store: s, join: (txn, cs) => s.join(txn, cs.map(x => split(String(x.id)).local)) }
    },
    // currentActor OMITTED — the timeline defaults to deriveActor().
  })
  /* …and the commit gate trusts a restore only where the timeline vouches for it, record by record (perms.ts) */
  setInputReplayCheck(verifiedReplay)
  /* …and asks the same moment of the restore it judges (fault E) */
  setRestoreOffAt(restoreOffAt)
  setRestoreDir(restoreDir)
  /* …and which steps it takes back and in what words its line says so, where that line is let into a squadron its maker holds
     no rights in (perms.ts elogReversalOk) */
  setRestoreLine(env => { const a = applyingRestore(env); return a && { steps: stepSeqs(a.entry).map(elogStepId), words: (u: string) => reversalWords(describeFor(a.entry, u), a.dir) } })
  /* …and a member's restore onto a Leave War day closed for him only where it is his Undo of a closed-day step (D1263) */
  setLwRestoreCheck(verifiedWarRestore)
  /* …and Piece B's backstop reads what the restore's step recorded, as the leave-out did (perms.ts restoreGrantCtx) — its
     row as the gate sees it was stored before the restore wherever the restore had a before-image of it */
  setRestoreGrantCtx((env, c) => {
    const a = applyingRestore(env)
    return a ? grantCtx(c, a.dir, a.entry, a.changes, c.before != null) : null
  })
}
