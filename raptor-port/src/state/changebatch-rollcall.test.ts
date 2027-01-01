// @vitest-environment jsdom
/* [DB-READINESS] group A, phase 4.1 + 4.2 (plan §3 phase 4.1, 4.2; §8 P3-CELL-DIFF's items test; Fable F2-03) — THE
   ROLL-CALL OF EVERY SAVE AFTER BOOT, and A SECOND CLIENT READING THE CHANGE LOG.

   1. Every group that reaches storage after the boot carries EXACTLY ONE change-log batch whose items are the rest of
      the group, row for row — except the NAMED exempt writers, which carry none and touch only their own keys:
      - the Tracker's first mount (`core.init()` — its seed, its one-time migrations and their flags: its own world,
        once, before its command routing is on).
      Every other writer that used to reach storage outside a command is now inside one, each with its disposition:
      the change history's lines (written inside the command that made them — phase 4.3), an idle line (its own
      command), the Undo / Redo lines (inside the restore), a week switch (read-only; a saved week's re-landing is the
      `sched.load` command — phase 1.3), the Leave War's idle writes (carried by the turn's projection — phase 3), the
      Tracker's saves and its own Undo / Redo (phase 4.1). The battery drives each kind of writer on the real wiring.
   2. A Leave War MOVE is exactly one row in its batch's items (P3-CELL-DIFF's "exact ChangeBatch.items").
   3. THE STAND-IN READER (plan §3 phase 4.2): a second client, holding the store as it stood when it last read, reads
      the batches written since its mark, re-reads EACH named row ONCE, and ends with the first client's view — an
      input, a day, a war record and a history line — without reading anything else. */
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { inView } from '../engine/unitview'
import { INPUTS, inpId } from '../engine/inputs'
import { storeBackend, store } from '../engine/hooks'
import { txtSet } from '../engine/slots'
import { markEdit } from '../engine/publish'
import { ELOG, logAction } from '../engine/editlog'
import { validate } from '../engine/validate'
import { initStore, histInit, weekStashSnap, weekDirty, writeInputs, resetSession, loadWeek } from './store'
import { hydrate, wirePersist, wireRows, leaveWarStarted } from './persist'
import { resyncSchedBaseline, schedWrite, SCHED_TYPES } from './sched-commit'
import { installGlobalUndo } from './undo-wire'
import { addPlanPuck } from './plan'
import { updatePersonField } from './quals-write'
import { signIn, sessionFor, addAccount, ACCOUNTS_LIST, requestAccess } from './accounts'
import { markSeen } from './changes'
import { globalUndo, globalRedo } from '../undo'
import { initStore as lwInitStore, lwHistInit, getState, setCell, recordsAt, moveCells, setRole } from '../leavewar/state/store'
import { installDemoWorld } from '../leavewar/state/demoworld'
import { setMemberTodayForTests } from '../leavewar/engine/opendates'
import { addDays } from '../leavewar/engine/period'
import { wireLeaveWarSync } from '../leavewar/sync'
import { bootStorage } from '../storage/boot'
import { settingsAdapter, leavewarAdapter, trackerTarget } from '../storage/adapters'
import { MemoryBackend } from '../storage/memory'
import { openBootGroup } from '../storage/schema'
import { tableOf } from '../storage/tables'
import { recordKey, splitKey, type Snapshot } from '../storage/backend'
import type { Change, Whiteboard } from '../storage/whiteboard'
import { setStorageImpl } from '../tracker/storage.js'
import * as trk from '../tracker/app/core.js'
import { PEOPLE } from '../engine/people'
import { PERMS, T } from './perms'
import { NOTICES } from './notices'
import { unreadFor, markAllNoticesRead } from './noticeseen'

/* read on a day of the app's own weeks, not on today's: left to the clock, it failed from 1 January 2027 on */
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 6, 13, 9)) })
afterAll(() => { vi.useRealTimers() })

let be: MemoryBackend
let wb: Whiteboard
let flushAll: () => Promise<void>
/* every group after the boot, and whether it was written while the Tracker's first mount ran */
const groups: Array<{ g: Change[]; trkInit: boolean }> = []
let inTrkInit = false

beforeAll(async () => {
  be = new MemoryBackend()
  const { wb: w, postman } = await bootStorage(be)
  wb = w
  const bootGroup = openBootGroup(wb)
  storeBackend.impl = settingsAdapter(wb)
  setStorageImpl(trackerTarget(wb))
  hydrate(wb)
  wireRows(wb)
  initStore()
  const had = leaveWarStarted(wb)
  lwInitStore(leavewarAdapter(wb), { started: had })
  installDemoWorld(had)
  validate()
  resyncSchedBaseline()
  wireLeaveWarSync()
  validate()
  histInit()
  lwHistInit()
  installGlobalUndo()
  wirePersist(wb, { weekSnap: weekStashSnap, weekDirty })
  bootGroup.seal()
  await postman.flush()
  flushAll = () => postman.flush()
  wb.subscribe(g => groups.push({ g: g.slice(), trkInit: inTrkInit }))
})
afterAll(() => { storeBackend.impl = null; setStorageImpl(null); resetSession(null) })

const itemsOf = (g: Change[]) => g.filter(c => c.collection !== 'changes')
  .map(c => ({ table: tableOf(c.collection, c.id), key: recordKey(c.collection, c.id), op: c.value === null ? 'delete' : 'put' }))
const byKey = (a: { key: string }, b: { key: string }) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)

describe('the roll-call: every save after boot carries its batch', () => {
  it('drives every kind of writer; each group is ONE batch naming the rest — or a named exempt writer', async () => {
    const from = groups.length
    resetSession(sessionFor(signIn('ad', 'a') as any))
    /* the scheduler: a day's note, through the board's own door */
    schedWrite(SCHED_TYPES.text, () => { txtSet('dn:0.0', 'ROLL-CALL NOTE'); markEdit() })
    /* a request, the roster, the planning calendar */
    expect(writeInputs(() => { INPUTS.push({ person: 'dj', date: 'Jul 14', allday: true, type: 'LL', remarks: 'ROLL', mod: '2026-07-01' }) })).toBe(true)
    /* …and one for the member who signs in below, so his bell has something to read (the bell's notices — the one-rule
       build's step 7, 12 Oct 26; owner D755 (3), D769): a request someone ELSE files for a man writes his notice in the
       same group — a kind of writer this battery did not have before, checked below */
    expect(writeInputs(() => { INPUTS.push({ person: 'bane', date: 'Aug 4', allday: false, s: 540, e: 600, type: 'Meeting', remarks: 'ROLL FOR THE MEMBER', mod: '2026-07-01' }) })).toBe(true)
    expect(updatePersonField('dj', { remarks: 'roll-call' } as any)).toBeNull()
    expect(addPlanPuck('2026-07-15', 'ROLL PUCK')).not.toBe(false)
    /* a setting, an account, each person's seen, the admins' bell */
    store.set('lookahead', 21)
    const pid = Object.keys(PEOPLE).find(id => !(PEOPLE as any)[id].special && !(PEOPLE as any)[id].archived && !ACCOUNTS_LIST.some(a => a.pid === id))!
    expect(addAccount('roll@mail', pid, 'main')).toBeNull()
    markSeen(ELOG.rows)
    /* a line with no command running (an idle toggle's line) */
    logAction(0, 'ROLL idle line')
    /* the Leave War: a bid, then a move */
    setRole('admin')
    const lwPid = getState().people[0].id
    const day = String(getState().period.open[0]?.from ?? getState().period.start)
    expect(setCell(lwPid, day, 'LL')).toBe(true)
    /* Undo and Redo (their history lines ride the restore) */
    expect(globalUndo().ok).toBe(true)
    expect(globalRedo().ok).toBe(true)
    /* a week switch there and back — read-only unless a saved week re-lands (then the `sched.load` command) */
    loadWeek('20/07/2026'); loadWeek('13/07/2026')
    /* sign out and in again */
    resetSession(null); resetSession(sessionFor(signIn('ad', 'a') as any))
    /* the Tracker: its first mount (exempt), then a save and its own Undo */
    const board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
    inTrkInit = true
    await trk.init()
    inTrkInit = false
    const Z = 'sROLLZ'
    if (!(trk as any).roster.some((e: any) => e.id === Z)) ((trk as any).roster as any).push({ id: Z, name: 'ROLL Z' })
    if (!(trk as any).marks[Z]) (trk as any).marks[Z] = {}
    await (trk as any).setEpw(Z, '4')
    await (trk as any).doUndo()
    await new Promise(r => setTimeout(r, 0))
    board.remove()
    await flushAll()

    const after = groups.slice(from)
    expect(after.length).toBeGreaterThan(10)
    const bare: string[] = []
    for (const { g, trkInit } of after) {
      const bs = g.filter(c => c.collection === 'changes' && c.value !== null)
      if (!bs.length) {
        /* the named exempt writer: the Tracker's first mount — its own keys only */
        if (trkInit && g.every(c => c.collection === 'tracker')) continue
        bare.push(g.map(c => recordKey(c.collection, c.id)).join(', '))
        continue
      }
      expect(bs, 'exactly one batch in a group').toHaveLength(1)
      const b = JSON.parse(bs[0]!.value!)
      expect([...b.items].sort(byKey)).toEqual(itemsOf(g).sort(byKey))
    }
    expect(bare, 'groups saved after boot with no batch, outside the named exempt writers').toEqual([])
    /* D755 (3): the battery DID drive the bell's notice writer — a notice row rode the request's own group, named in
       that group's batch like every other row (the loop above held it to the batch, row for row) */
    const withNotice = after.filter(({ g }) => itemsOf(g).some(i => i.table === 'Notice'))
    expect(withNotice.length, 'a filing for another man saved his notice').toBeGreaterThanOrEqual(2)
    for (const { g } of withNotice) expect(itemsOf(g).some(i => i.table === 'Input'), 'a notice never travels without its input').toBe(true)
  })

  /* THE FINAL READ'S F1 (Fable, 30 Sep 26): every row a MEMBER's own actions save must be one his role may write in the
     permissions table (perms.ts PERMS = data-model.md §11) — the database checks the signed-in person's rights on every row
     of his changeset. A history line (EditLog) rides every one of them; §11 said a member only reads it. Two exceptions,
     each named in §11 / the backlog: his own request landing on its day (ScheduleDay — until phase 6(c)) and the Leave
     War's "which period is on screen" (`leavewar/current` — filed for group B). */
  it("a member's own actions save only rows his role may write (§11)", async () => {
    resetSession(sessionFor(signIn('us', 'us') as any))
    const me = (ACCOUNTS_LIST.find(a => a.name === 'us') || {} as any).pid as string
    expect(me, 'the member has a person').toBeTruthy()
    const from = groups.length
    expect(writeInputs(() => { INPUTS.push({ person: me, date: 'Aug 3', allday: true, type: 'LL', remarks: 'MEMBER OWN', mod: '2026-07-01' }) })).toBe(true)
    expect(updatePersonField(me, { remarks: 'member own' } as any)).toBeNull()
    markSeen(ELOG.rows)
    /* THE BELL'S NOTICES ARE HIS OWN ACTIONS TOO (the one-rule build's step 7, 12 Oct 26 — owner D755 (3), D769; §11's
       `Notice` and `NoticeSeen`): he reads what the admin's filing told him — his own read record — and he files a
       duty for another man (D655), whose notice rides his own command; then his own Undo takes that notice away again.
       Each of those rows must be one §11 lets a member write. */
    expect(unreadFor(me), 'the roll-call above filed one for him').toBeGreaterThan(0)
    expect(markAllNoticesRead()).toBe(true)
    const nBefore = NOTICES.length
    expect(writeInputs(() => { INPUTS.push({ person: 'dj', by: me, at: Date.now(), date: 'Aug 5', allday: false, s: 540, e: 600, type: 'Duty', remarks: 'MEMBER FOR DJ', mod: '2026-07-01' }) }), 'a duty he files for another man').toBe(true)
    expect(NOTICES.length, 'that man is told, inside the member\'s own command').toBe(nBefore + 1)
    expect(globalUndo().ok, 'his own Undo').toBe(true)
    expect(NOTICES.length, 'and the notice went with it').toBe(nBefore)
    setRole('member')
    /* his own bid on an open day he has nothing on yet (the roll-call above already bid on the first open day for him —
       re-typing the same bid writes nothing, so the bid's rows would never reach the check below) */
    const first = getState().period.open[0]!
    let day = first.from
    while (recordsAt(me, day).length && day < first.to) day = addDays(day, 1)
    /* A MEMBER NEVER BIDS BEFORE TODAY (D1211) — and the demo's open dates are fixed 2026 dates the real calendar passes;
       today is pinned back so his bid is really made and its rows really held to §11 below */
    setMemberTodayForTests('2000-01-01')
    try { expect(setCell(me, day, 'LL'), 'his own bid, on an open day').toBe(true) } finally { setMemberTodayForTests(null) }
    await flushAll()
    /* (the three kinds of row the bell added were really saved — else the check below would hold them to nothing) */
    const saved = groups.slice(from).flatMap(({ g }) => itemsOf(g)).map(i => `${i.table} ${i.op}`)
    for (const want of ['NoticeSeen put', 'Notice put', 'Notice delete']) expect(saved, want).toContain(want)
    const permKey = (table: string) => Object.keys(PERMS).find(k => k.split(', ').includes(table))
      ?? (table === 'ScheduleDay' || table === 'ScheduleWeek' ? T.sched : table === 'AmendmentRetraction' ? T.amendment : undefined)
    const refused: string[] = []
    for (const { g } of groups.slice(from)) {
      for (const it of itemsOf(g)) {
        if (it.table === 'ScheduleDay' || it.key === 'leavewar/current') continue
        const k = permKey(it.table)
        const c = k ? (PERMS as any)[k].member : null
        const act = it.op === 'delete' ? 'D' : 'C'
        const ok = !!c && (c.all.includes(act) || c.own.includes(act) || (act === 'C' && (c.all.includes('U') || c.own.includes('U'))))
        if (!ok) refused.push(`${it.table} ${it.op} ${it.key}`)
      }
    }
    expect(refused, 'rows a member saves that §11 does not let him write').toEqual([])
    resetSession(sessionFor(signIn('ad', 'a') as any))
  })

  /* a person waiting for access saves ONE group: his own request and its batch — both his to create (§11: AccessRequest
     own C, ChangeBatch C — the group-A final read, Fable F1 / Astra 2); nothing else, no history line */
  it('a waiting person’s access request saves only his request and its batch — both his role may create (§11)', async () => {
    resetSession(sessionFor(signIn('wren@mail', 'x') as any))
    const from = groups.length
    expect(requestAccess({ cs: 'Wren', ini: '', seat: 'GND', cat: '' } as any)).toBeNull()
    await flushAll()
    const mine = groups.slice(from).map(x => x.g)
    expect(mine, 'one saved group').toHaveLength(1)
    const items = itemsOf(mine[0]!)
    expect(items.map(i => i.table).sort()).toEqual(['AccessRequest'])
    const pend = (t: string) => (PERMS as any)[Object.keys(PERMS).find(k => k.split(', ').includes(t))!].pending
    expect(pend('AccessRequest').own).toContain('C')
    expect(pend('ChangeBatch').all).toContain('C')
    expect(pend('ChangeBatch').all, 'he creates the batch, and reads none').not.toContain('R')
    resetSession(sessionFor(signIn('ad', 'a') as any))
  })

  /* …AND THE BATCH DOES NOT NAME HIM BY HIS SIGN-IN NAME (the member / guest check's security read, F1 — 5 Nov 26). A batch
     is read by every member (§11: ChangeBatch member C R; a guest too until the guest view went, D2239); a waiting person has no account, so his
     session's id is `principal:<sign-in name>` — his defence mail at the database step — which §11 shows to admins only
     (AccessRequest: admin R D, nobody else). Written into the batch's `actorId`, every member would read who is asking for
     access. The batch says only that a waiting person acted; the request row names him, for the admins. */
  it('a waiting person’s batch names his role, never his sign-in name — members read every batch (§11)', async () => {
    resetSession(sessionFor(signIn('kite@mail', 'x') as any))
    const from = groups.length
    expect(requestAccess({ cs: 'Kite', ini: '', seat: 'GND', cat: '' } as any)).toBeNull()
    await flushAll()
    const mine = groups.slice(from).map(x => x.g)
    expect(mine).toHaveLength(1)
    const b = JSON.parse(mine[0]!.find(c => c.collection === 'changes' && c.value !== null)!.value!)
    expect(b.type).toBe('access.request')
    expect(b.actorId, 'the batch names the role only').toBe('pending')
    expect(JSON.stringify(b)).not.toContain('kite')
    resetSession(sessionFor(signIn('ad', 'a') as any))
  })

  it('a Leave War MOVE is exactly one row in its batch (P3-CELL-DIFF): the record, put, at its new date', () => {
    setRole('admin')
    const lwPid = getState().people[1].id
    const day = String(getState().period.open[0]?.from ?? getState().period.start)
    expect(setCell(lwPid, day, 'LL')).toBe(true)
    const id = recordsAt(lwPid, day)[0]!.id
    const from = groups.length
    expect(moveCells([{ personId: lwPid, date: day }], 1)).toBe('moved')
    const g = groups.slice(from).map(x => x.g)
    expect(g).toHaveLength(1)
    const b = JSON.parse(g[0]!.find(c => c.collection === 'changes' && c.value !== null)!.value!)
    const bids = b.items.filter((i: any) => i.table === 'LeaveBid')
    expect(bids).toEqual([{ table: 'LeaveBid', key: `leavewar/rec:${getState().period.id}:${id}`, op: 'put' }])
    /* nothing else of the war — the rest is the move's history line */
    expect(b.items.filter((i: any) => i.table !== 'LeaveBid' && i.table !== 'EditLog')).toEqual([])
  })
})

/* ---- THE STAND-IN READER (phase 4.2) — a test-only second client ---- */
class StandInReader {
  view: Snapshot
  seen = new Set<string>()
  reads = 0
  constructor(private backend: MemoryBackend, start: Snapshot) {
    this.view = JSON.parse(JSON.stringify(start))
    for (const id of Object.keys(start.changes)) this.seen.add(id)
  }
  /* read the batches since the mark, then each row they name ONCE */
  async sync(): Promise<number> {
    const snap = await this.backend.loadAll()
    const fresh = Object.keys(snap.changes).filter(id => !this.seen.has(id))
    const named = new Set<string>()
    for (const id of fresh) { this.seen.add(id); for (const it of JSON.parse(snap.changes[id]!).items) named.add(it.key) }
    for (const key of named) {
      const [c, id] = splitKey(key)
      this.reads++
      const v = this.backend.peek(c, id)
      if (v == null) delete this.view[c][id]; else this.view[c][id] = v
    }
    return named.size
  }
}

describe('the stand-in reader (phase 4.2): a second client catches up from the change log alone', () => {
  it('an input, a day, a war record and a history line reach it — each named row read once', async () => {
    await flushAll()
    const reader = new StandInReader(be, await be.loadAll())
    resetSession(sessionFor(signIn('ad', 'a') as any))
    setRole('admin')
    expect(writeInputs(() => { INPUTS.push({ person: 'dj', date: 'Jul 16', allday: true, type: 'LL', remarks: 'READER', mod: '2026-07-01' }) })).toBe(true)
    schedWrite(SCHED_TYPES.text, () => { txtSet('dn:2.0', 'READER NOTE'); markEdit() })
    schedWrite(SCHED_TYPES.text, () => { txtSet('dn:2.0', 'READER NOTE 2'); markEdit() })
    const day = String(getState().period.open[0]?.from ?? getState().period.start)
    /* the first man with nothing on that day takes the bid */
    const lwPid = getState().people.map(p => p.id).find(id => !recordsAt(id, day).length && setCell(id, day, 'LL'))!
    expect(lwPid, 'a man took the bid').toBeTruthy()
    await flushAll()
    const named = await reader.sync()
    expect(reader.reads, 'each named row read once').toBe(named)
    /* its view of every row the first client wrote is the first client's */
    const iid = inpId(INPUTS.find((r: any) => r.remarks === 'READER'))
    expect(reader.view.inputs[iid]).toBe(wb.get('inputs', iid))
    const dayRow = Object.keys(reader.view.weeks).find(k => k.endsWith('#2') && k.startsWith(inView('13-07-2026')))!   // the stored week id carries its unit (step 2)
    expect(reader.view.weeks[dayRow]).toContain('READER NOTE 2')
    expect(reader.view.weeks[dayRow]).toBe(wb.get('weeks', dayRow))
    const rec = recordsAt(lwPid, day)[0]!
    expect(reader.view.leavewar[`rec:${getState().period.id}:${rec.id}`]).toBe(wb.get('leavewar', `rec:${getState().period.id}:${rec.id}`))
    const line = ELOG.rows[ELOG.rows.length - 1]!
    expect(reader.view.settings[`elog:${line.lineId}`]).toBe(wb.get('settings', `elog:${line.lineId}`))
    /* and the whole of what it holds is the first client's store, row for row */
    const now = wb.snapshot()
    for (const c of ['inputs', 'weeks', 'leavewar', 'people', 'plan'] as const) expect(reader.view[c]).toEqual(now[c])
    /* …AND THE BELL'S NOTICES (the one-rule build's step 7, 12 Oct 26 — owner D755 (3)): the request above was filed for
       another man, so its group carried his notice; the reader — who may BE that man, on his own phone — gets it from
       the change log like every other row, or his bell would stay dark until a reload */
    const nid = Object.keys(now.notices).find(k => JSON.parse(now.notices[k]!).iid === iid)
    expect(nid, 'the filing told the man it was for').toBeTruthy()
    expect(reader.view.notices[nid!]).toBe(wb.get('notices', nid!))
    expect(reader.view.notices).toEqual(now.notices)
  })
})
