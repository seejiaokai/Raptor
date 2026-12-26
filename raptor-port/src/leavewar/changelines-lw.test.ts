/* THE LEAVE WAR'S DECISIONS ARE LINES IN THE CHANGE HISTORY ([DRAFT-PENDING], 28 Sep 26 — the owner's D263: the
   Leave War's approve, refuse, back-to-bid and move, each a line with who and when; ONE line per decision — an approval
   files its Input in the same command, and the two must not read as two changes). Runs in the Leave War project (fixed
   TZ), over the full wired sync, the way causal-envelope.test.ts does. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { INPUTS, holds, tillShown } from '../engine/inputs'
import { ELOG, elogClear, elogFlush, elogLoad, rowTouches } from '../engine/editlog'
import { hydrate, wireRows, writeSeedRows } from '../state/persist'
import { Whiteboard } from '../storage/whiteboard'
import { makeSchema } from '../storage/schema'
import { SCHEMA_VERSION } from '../storage/reset'
import { installGlobalUndo } from '../state/undo-wire'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline, _timelineEntries } from '../undo/timeline'
import { NOTICES, noticesFor, noticeWords } from '../state/notices'
import { initStore as raptorInitStore, notify, resetSession, writeInputs } from '../state/store'
import { projectPeople } from './state/raptorRoster'
import { fileStraight, getState, initStore as lwInitStore, setCell, setBidState, setPeople, setRole, closeDates, setDayAward, clearCells, grantOil, changeAbsenceById, moveCells, moveRecords } from './state/store'
import { accountsLoad, signIn, sessionFor } from '../state/accounts'
import { storeBackend } from '../engine/hooks'
import { homeOn, setHome, unitsLoad } from '../state/units'
import { inpId } from '../engine/inputs'
import { deletePerson } from '../state/person-delete'
import { memoryBackend } from './state/storage'
import { wireLeaveWarSync, postOut, undoPostOut, runPoOutcomes, setWarWorldDoor, leaveInputAt, leaveInputsAt } from './sync'
import { activeEnvelope, commandStream, setConflictChecker } from '../command'
import { changeLinesFor } from '../state/changelines'
import { lwHistInit, movableRecords, placeApproved, recordsAt, worldUnit } from './state/store'
import { PEOPLE } from '../engine/people'
import { commitInput } from '../ui/inputedit'
import { setBidStates, setCellRange, openDates } from './state/store'
import { rowDocIds } from '../state/docs'
import { pressWithWords } from './ui/wordskeeper'
/* [LW-SPARE-MOVE-DOORS] (28 Sep 26): the old one-bid mover `shiftBid` is RETIRED — every move goes through the one door,
   `moveRecords`, which the grid, the one-day sheet and the day's list all use. These tests keep what they pinned by asking
   that door the way a drag of the day does (`moveCells`, the store's kept cell adapter over it) and answering in the old
   words ('shifted' / the refusal's reason). */
const bidGap = (a: string, b: string) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86400000)
const moveBidVia = (pid: string, from: string, to: string) => { const r = moveCells([{ personId: pid, date: from }], bidGap(from, to)); return r === 'moved' ? 'shifted' : r.reason }
/* [LW-SPARE-MOVE-DOORS] (28 Sep 26): `moveAbsenceById` (the day's list's old date-box move) is RETIRED — the day's list
   moves one record through the one door, `moveRecords` (D266). These tests keep what they pinned by moving that one leave,
   by its id, through that door: null when it moved, else the refusal's reason. */
const leaveGap = (a: string, b: string) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86400000)
const moveLeaveVia = (pid: string, date: string, iid: string, to: string): string | null => { const r = moveRecords([{ personId: pid, date, id: iid, kind: 'absence' }], leaveGap(date, to)); return r === 'moved' ? null : r.reason }


const ISNAP = JSON.stringify(INPUTS)
let pid = ''
beforeEach(() => {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  raptorInitStore()
  lwInitStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  setRole('admin')
  pid = getState().people[0].id
  setCell(pid, '2026-02-02', 'LL')
  /* bidding closed before deciding, as the stage step did (the stages went — D1177; the admin decides at any time) */
  { const p = getState().period; closeDates(p.start, p.end) }
  elogClear()
})
const war = () => ELOG.rows.filter(r => r.sect === 'abs')

describe('D263 — the days a Move actually carried', () => {
  const personId = 'bane'
  const mon = '2026-07-20', tue = '2026-07-21'
  const cells = (date: string) => [{ personId, date }]
  const words = (date: string) => leaveInputsAt(personId, date).map(r => r.remarks).sort()
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 6, 10, 8))
    accountsLoad()
    resetSession(sessionFor(signIn('ad', 'a')))
    notify()
    NOTICES.length = 0
    _resetTimeline()
    lwHistInit()
    installGlobalUndo()
  })
  afterEach(() => {
    setConflictChecker(null)
    _resetTimeline()
    resetSession(null)
    vi.useRealTimers()
  })

  function halves(afternoon: string) {
    expect(placeApproved(cells(mon), '*LL', { remarks: 'Dentist' }).approved).toBe(1)
    expect(placeApproved(cells(afternoon), 'LL*', { remarks: 'Trip' }).approved).toBe(1)
    const morning = leaveInputsAt(personId, mon).find(r => r.remarks === 'Dentist')!
    elogClear()
    return String(morning.iid)
  }

  it.each([mon, tue])('a morning moved to Tuesday beside the same leave on %s PM', afternoon => {
    const iid = halves(afternoon)
    if (afternoon === mon) expect(words(mon)).toEqual(['Dentist', 'Trip'])
    const only = movableRecords(cells(mon)).filter(m => String(m.id) === iid)
    expect(only).toHaveLength(1)
    vi.setSystemTime(new Date(2026, 6, 10, 9))
    expect(moveRecords(only, 1)).toBe('moved')
    expect(words(mon)).toEqual(afternoon === mon ? ['Trip'] : [])
    expect(words(tue)).toEqual(afternoon === tue ? ['Dentist', 'Trip'] : ['Dentist'])
    const bell = noticeWords(noticesFor(personId)[0]!)
    expect(`${bell.day} ${bell.what}`).toBe('Mon 20 Jul LL (AM) moved to Tue 21 Jul')
    const lines = war().map(r => r.lbl)
    expect(lines).toHaveLength(1)
    expect(lines[0]).not.toMatch(/approved on the Leave War|deleted|taken back/)
    expect(lines[0]).toMatch(/moved on the Leave War · 20 Jul → 21 Jul/)
    expect(war()[0]).toMatchObject({ fld: 'moved', wdate: mon, date: tue })
  })

  it('a morning sent back beside the same kind’s afternoon reads "approval taken back"', () => {
    const iid = halves(mon)
    expect(changeAbsenceById(personId, mon, iid, 'pending')).toBeNull()
    const lines = war().map(r => r.lbl)
    expect(lines.filter(s => /deleted/.test(s))).toEqual([])
    expect(lines.filter(s => /approval taken back/.test(s))).toHaveLength(1)
  })

  it('a rejected Move and a different Move in the same turn', () => {
    expect(placeApproved([...cells(mon), ...cells(tue)], 'LL').approved).toBe(2)
    elogClear()
    const go = (date: string) => moveRecords(movableRecords(cells(date)), 2)
    setConflictChecker(() => activeEnvelope()?.type === 'lw.move' ? 'conflict' : null)
    expect(go(mon)).toMatchObject({ reason: 'nothing' })
    setConflictChecker(null)
    expect(leaveInputAt(personId, mon)).toBeTruthy()
    expect(go(tue)).toBe('moved')
    const moved = war().filter(r => r.fld === 'moved')
    expect(moved.map(r => [r.wdate, r.wend ?? r.wdate, r.date, r.end ?? r.date]))
      .toEqual([[tue, tue, '2026-07-23', '2026-07-23']])
  })

  it.each([false, true])('a refused move cannot alter the next move history after a microtask %s', async pause => {
    expect(placeApproved(cells(mon), 'LL', { remarks: 'Trip' }).approved).toBe(1)
    const before = leaveInputAt(personId, mon)!
    const n = _timelineEntries().length
    elogClear()
    let reject = true
    setConflictChecker(changes => {
      if (reject && changes.some(c => c.collection === 'inputs' && c.id === before.iid && c.op === 'delete')) {
        reject = false
        return 'Changed before this move saved'
      }
      return null
    })
    expect(moveRecords(movableRecords(cells(mon)), 1)).not.toBe('moved')
    setConflictChecker(null)
    expect(_timelineEntries()).toHaveLength(n)
    expect(leaveInputAt(personId, mon)?.iid).toBe(before.iid)
    if (pause) await Promise.resolve()
    expect(moveRecords(movableRecords(cells(mon)), 3)).toBe('moved')
    expect(_timelineEntries()).toHaveLength(n + 1)
    const moved = war().filter(r => r.fld === 'moved')
    expect(moved).toHaveLength(1)
    expect(moved.map(r => [r.wdate, r.wend ?? r.wdate, r.date, r.end ?? r.date, r.days]))
      .toEqual([[mon, mon, '2026-07-23', '2026-07-23', undefined]])
  })
})

/* D263: "a remark, a document or the till date changed beside the decision keeps its own line". One approval may make a
   leave longer whose words change in the same press. The war's line says its days, and it took the words' lines with it
   (the four blind reads of round 15, their row 7). */
describe('D263 — the words changed in the press that approves the next day', () => {
  const personId = 'bane', mon = '2026-07-20', tue = '2026-07-21'
  const both = [mon, tue].map(date => ({ personId, date }))
  type Words = { t: string; till: boolean | undefined; docs: string[] }
  const words: Words = { t: 'Private', till: false, docs: ['doc-trip'] }
  const his = () => leaveInputsAt(personId, mon).map(r => [r.remarks, tillShown(r), rowDocIds(r)])
  const said = () => war().filter(r => !r.rv).map(r => [r.lbl, r.from, r.to])
  const line = (end: RegExp) => said().filter(r => end.test(r[0]!)).map(r => r.slice(1))
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 6, 10, 8))
    accountsLoad()
    resetSession(sessionFor(signIn('ad', 'a')))
    notify()
    _resetTimeline()
    lwHistInit()
    installGlobalUndo()
    expect(placeApproved([both[0]!], 'LL', { remarks: 'Trip' }).approved).toBe(1)
    openDates(tue, tue)
    expect(setCell(personId, tue, 'LL')).toBe(true)
    elogClear()
  })
  afterEach(() => { _resetTimeline(); resetSession(null); vi.useRealTimers() })
  const approve = (w: Words) => pressWithWords({
    type: 'lw.decide', cells: both, words: w, order: 'words first',
    act: () => setBidStates(both, 'approved', w.till === undefined ? undefined : { till: w.till }), did: out => out.decided > 0,
  })

  it('remark, till date and documents each keep a line beside the approval', () => {
    expect(approve(words)).toMatchObject({ went: true, words: 'saved' })
    expect(his()).toEqual([['Private', false, ['doc-trip']]])
    const first = said()
    expect(line(/ approved on the Leave War · 21 Jul$/)).toHaveLength(1)
    /* (Tuesday's bid had no remark, and says so itself: D4417. The tick and the file are one change over both days) */
    expect(line(/ · remarks$/).sort()).toEqual([['Trip', 'Private'], ['—', 'Private']])
    expect(line(/ · till date$/)).toEqual([['shown', 'hidden']])
    expect(line(/ · documents$/)).toEqual([['none', '1 document']])
    /* the war has said its days: no second line for them, and nothing is told twice */
    expect(first).toHaveLength(5)
    /* one step: Undo takes back the words with the approval, and no old line is lost or written again */
    expect(globalUndo().ok).toBe(true)
    expect(his()).toEqual([['Trip', true, []]])
    expect(globalRedo().ok).toBe(true)
    expect(his()).toEqual([['Private', false, ['doc-trip']]])
    expect(said()).toEqual(first)
  })

  it('an approval with no words changed still writes its one line', () => {
    expect(approve({ t: '', till: undefined, docs: [] })).toMatchObject({ went: true, words: 'none' })
    expect(said().map(r => r[0])).toEqual([expect.stringMatching(/ approved on the Leave War · 21 Jul$/)])
  })
})

/* The same promise where the approval JOINS two approved leaves (row 5 of round 15's seven reads): the later leave goes, its days
   now held by the earlier one, and its words' lines went with it: "Trip" became "Private" and Changes never said so. */
describe('D263 — the words changed in the press that joins two approved leaves', () => {
  const personId = 'bane', sun = '2026-07-19', mon = '2026-07-20', tue = '2026-07-21'
  const cell = (date: string) => ({ personId, date })
  type Words = { t: string; till: boolean | undefined; docs: string[] }
  const said = () => war().filter(r => !r.rv).map(r => [r.lbl, r.from, r.to])
  const line = (end: RegExp) => said().filter(r => end.test(r[0]!)).map(r => r.slice(1))
  const held = () => [sun, mon, tue].map(d => leaveInputsAt(personId, d).map(r => String(r.iid)))
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 6, 10, 8))
    accountsLoad()
    resetSession(sessionFor(signIn('ad', 'a')))
    notify()
    _resetTimeline()
    lwHistInit()
    installGlobalUndo()
  })
  afterEach(() => { _resetTimeline(); resetSession(null); vi.useRealTimers() })
  /* Sunday and Tuesday approved, Monday a bid between them */
  const world = (sunday: object, tuesday: object) => {
    expect(placeApproved([cell(sun)], 'LL', sunday).approved).toBe(1)
    expect(placeApproved([cell(tue)], 'LL', tuesday).approved).toBe(1)
    openDates(mon, mon)
    expect(setCell(personId, mon, 'LL')).toBe(true)
    expect(held().map(x => x.length)).toEqual([1, 0, 1])
    elogClear()
  }
  const approve = (days: string[], w: Words) => pressWithWords({
    type: 'lw.decide', cells: days.map(cell), words: w, order: 'words first',
    act: () => setBidStates(days.map(cell), 'approved', w.till === undefined ? undefined : { till: w.till }), did: out => out.decided > 0,
  })
  const joined = () => { const [a, b, c] = held(); expect(a).toHaveLength(1); expect([b, c]).toEqual([a, a]) }

  it('the leave that was joined keeps its remark and till date lines, once each, through Undo and Redo', () => {
    world({ remarks: 'Private', till: false }, { remarks: 'Trip' })
    expect(approve([mon, tue], { t: 'Private', till: false, docs: [] })).toMatchObject({ went: true, words: 'saved' })
    joined()
    const first = said()
    expect(line(/ approved on the Leave War · 20 Jul$/)).toHaveLength(1)
    expect(line(/ · remarks$/).sort()).toEqual([['Trip', 'Private'], ['—', 'Private']])
    expect(line(/ · till date$/)).toEqual([['shown', 'hidden']])
    expect(first).toHaveLength(4)
    /* said of the days that held the old words, Tuesday's leave and Monday's bid (D4417): Sunday's never changed, so no line
       may say they did */
    expect(war().filter(x => !x.rv && / · (remarks|till date)$/.test(x.lbl)).map(r => [r.lbl.split(' · ').slice(1).join(' · '), r.from, ...[sun, mon, tue].map(d => rowTouches(r, d))]).sort()).toEqual([
      ['LL 20 Jul · remarks', '—', false, true, false], ['LL 20 Jul–21 Jul · till date', 'shown', false, true, true], ['LL 21 Jul · remarks', 'Trip', false, false, true]])
    expect(globalUndo().ok).toBe(true)
    expect(held().map(x => x.length)).toEqual([1, 0, 1])
    expect(globalRedo().ok).toBe(true)
    joined()
    expect(said()).toEqual(first)
  })

  it('each leave whose remark changed says its own old words', () => {
    world({ remarks: 'Dentist' }, { remarks: 'Trip' })
    expect(approve([sun, mon, tue], { t: 'Private', till: undefined, docs: [] })).toMatchObject({ went: true, words: 'saved' })
    joined()
    expect(line(/ · remarks$/).sort()).toEqual([['Dentist', 'Private'], ['Trip', 'Private'], ['—', 'Private']])
  })

  it('two leaves with the same old words, or the same new file, say the change once', () => {
    world({ remarks: 'Trip' }, { remarks: 'Trip' })
    expect(approve([sun, mon, tue], { t: 'Private', till: false, docs: ['doc-trip'] })).toMatchObject({ went: true, words: 'saved' })
    joined()
    expect(line(/ · remarks$/).sort()).toEqual([['Trip', 'Private'], ['—', 'Private']])
    expect(line(/ · till date$/)).toEqual([['shown', 'hidden']])
    expect(line(/ · documents$/)).toEqual([['none', '1 document']])
  })

  it('two leaves moved together, one landing on the other\'s old day, say no remark changed; nor does the Undo', () => {
    const wed = '2026-07-22'
    expect(placeApproved([cell(mon)], 'LL', { remarks: 'Wedding' }).approved).toBe(1)
    expect(placeApproved([cell(wed)], 'LL', { remarks: 'Dentist' }).approved).toBe(1)
    elogClear()
    expect(moveRecords(movableRecords([cell(mon), cell(wed)]), 2)).toBe('moved')
    expect(leaveInputsAt(personId, wed).map(r => r.remarks)).toEqual(['Wedding'])
    expect(leaveInputsAt(personId, '2026-07-24').map(r => r.remarks)).toEqual(['Dentist'])
    expect(line(/ · remarks$/)).toEqual([])
    expect(globalUndo().ok).toBe(true)
    expect(war().filter(r => / · remarks$/.test(r.lbl))).toEqual([])
  })

  it('a join that changes neither leave\'s words tells only the bid\'s own', () => {
    world({ remarks: 'Trip' }, { remarks: 'Trip' })
    expect(approve([mon], { t: 'Trip', till: undefined, docs: [] })).toMatchObject({ went: true })
    joined()
    /* (the bid had no remark and "Trip" was typed onto it: D4417) */
    expect(said().map(r => [r[0]!.split(' · ').slice(1).join(' · '), r[1] || '', r[2] || '']).sort()).toEqual([
      ['LL 20 Jul · remarks', '—', 'Trip'], ['LL approved on the Leave War · 20 Jul', '', '']])
  })
})

describe('D4098 — Changes names each replaced day once', () => {
  const days = ['2026-02-10', '2026-02-11', '2026-02-12']
  const start = days[0]!, end = days[2]!
  const draft = { type: 'OL', allday: true, half: '', start, end: '', sTime: '', eTime: '', remarks: '', sans: null, docIds: [] }
  function refuse(people: string[], dates: string[]) {
    resetSession(sessionFor(signIn('ad', 'a')))
    setRole('admin')
    openDates(start, end)
    for (const p of people) for (const date of dates) {
      expect(setCell(p, date, 'LL')).toBe(true)
      setBidState(p, date, 'refused')
    }
    elogClear()
  }
  function replacements(noun: 'bid' | 'bids' = 'bid') {
    expect(war().map(r => r.lbl).join(' ')).not.toMatch(/deleted|kind changed|bid taken away/)
    const rows = war().filter(r => r.lbl.endsWith(`: refused ${noun} replaced by new leave`))
    expect(rows.some(r => r.fld === 'deleted')).toBe(false)
    return rows
  }
  it.each(['war', 'Inputs'])('%s — three days give three lines', door => {
    refuse(['bane'], days)
    if (door === 'war') expect(setCellRange('bane', start, end, 'OL').written).toBe(3)
    else expect(commitInput(null, { ...draft, end }, ['bane'])).toBe(true)
    const rows = replacements()
    expect(rows.map(r => r.date).sort()).toEqual(days)
    for (const r of rows) expect(r.lbl).toContain(`LL ${Number(r.date!.slice(-2))} Feb: refused bid replaced by new leave`)
    if (door === 'Inputs') expect(ELOG.rows.length).toBeGreaterThan(3)
  })
  it.each([true, false])('Inputs group, one person taken out in this save = %s', remove => {
    const people = ['ammo', 'bane']
    refuse(people, [start])
    let row
    if (remove) {
      expect(commitInput(null, { ...draft, start: '2026-02-09' }, people)).toBe(true)
      row = INPUTS.find(r => r.type === 'OL' && holds(r, 'ammo') && r.date === 'Feb 9')
      expect(row).toBeDefined()
      elogClear()
    }
    const final = remove ? ['ammo'] : people
    expect(commitInput(row ?? null, draft, final)).toBe(true)
    expect(replacements().map(r => r.sub).sort()).toEqual(final)
  })
  it('a separate removal in the same change is not a replacement for the person taken out', () => {
    const both = ['ammo', 'bane']
    refuse(both, [start])
    expect(commitInput(null, { ...draft, start: '2026-02-09' }, both)).toBe(true)
    const row = INPUTS.find(r => r.type === 'OL' && holds(r, 'bane') && r.date === 'Feb 9')
    expect(row).toBeDefined()
    const from = commandStream().length
    expect(commitInput(row, draft, ['ammo'])).toBe(true)
    const edit = commandStream().slice(from).find(e => e.changes.some(c => c.collection === 'inputs' && c.id === row.iid))!
    expect(edit.changes.some(c => c.collection === 'lw.cell')).toBe(true)
    expect(clearCells([{ personId: 'bane', date: start }]).written).toBe(1)
    const removal = commandStream().slice(from).flatMap(e => e.changes).find(c => c.collection === 'lw.cell' && c.id.endsWith(':bane:' + start))!
    expect(removal.before).toMatchObject([{ state: 'refused' }])
    // Feed Changes both real deltas together. The group edit alone leaves his bid standing.
    elogClear()
    changeLinesFor({ ...edit, changes: [...edit.changes, removal] })
    elogFlush()
    expect(replacements().map(r => r.sub)).toEqual(['ammo'])
    expect(war().filter(r => r.sub === 'bane')).toMatchObject([
      { lbl: expect.stringContaining('taken out') },
      { fld: 'deleted', lbl: expect.stringContaining('bid removed') },
    ])
  })
  it.each(['approval', 'Inputs'])('same hours become this war’s leave via %s after approval elsewhere', door => {
    const worlds = { u142: memoryBackend(), u149: memoryBackend() }
    const day = '2026-07-27'
    const login = (name: string, pass: string) => { resetSession(sessionFor(signIn(name, pass))); notify() }
    const backend = storeBackend.impl
    const mem: Record<string, string> = {}
    storeBackend.impl = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, keys: () => Object.keys(mem) }
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 6, 15, 9))
    lwInitStore(worlds.u142)
    raptorInitStore()
    accountsLoad()
    setPeople(projectPeople())
    wireLeaveWarSync()
    setWarWorldDoor(unit => ({ backend: worlds[unit as keyof typeof worlds] }))
    try {
      login('ad', 'a')
      expect(worldUnit()).toBe('u142')
      openDates(day, day)
      expect(setCell('bane', day, 'LL')).toBe(true)
      setBidState('bane', day, 'refused')
      expect(setHome('bane', 'u149').ok).toBe(true)
      vi.setSystemTime(new Date(2026, 6, 16, 9))
      unitsLoad()
      login('ad9', 'a9')
      expect(worldUnit()).toBe('u149')
      expect(homeOn('bane', day)).toBe('u149')
      expect(placeApproved([{ personId: 'bane', date: day }], 'LL').approved).toBe(1)
      const row = INPUTS.find(r => r.lwU === 'u149' && holds(r, 'bane') && r.date === 'Jul 27')
      expect(row).toBeDefined()
      expect(setHome('bane', 'u142').ok).toBe(true)
      vi.setSystemTime(new Date(2026, 6, 17, 9))
      unitsLoad()
      login('ad', 'a')
      expect(worldUnit()).toBe('u142')
      expect(homeOn('bane', day)).toBe('u142')
      expect(recordsAt('bane', day)).toMatchObject([{ state: 'refused' }])
      elogClear()
      // Exercise a direct stamp change at the writer, and the member's real
      // Inputs edit, which drops war approval without moving the hours.
      if (door === 'approval') expect(writeInputs(() => { row.lwU = 'u142' })).toBe(true)
      else {
        login('us', 'us')
        expect(commitInput(row, { ...draft, start: day }, ['bane'])).toBe(true)
      }
      expect(recordsAt('bane', day)).toEqual([])
      expect(replacements().map(r => r.sub)).toEqual(['bane'])
    } finally { setWarWorldDoor(null); resetSession(null); storeBackend.impl = backend; unitsLoad(); vi.useRealTimers() }
  })
  it('keeps the move line beside the replacement', () => {
    refuse(['bane'], [start])
    expect(setCell('bane', end, 'OL')).toBe(true)
    elogClear()
    expect(moveBidVia('bane', end, start)).toBe('shifted')
    expect(replacements()).toHaveLength(1)
    expect(war().filter(r => r.lbl.includes('moved from'))).toHaveLength(1)
  })
  it('a whole day covering two refused halves is one replacement', () => {
    refuse([], [])
    for (const code of ['*LL', 'OL*']) {
      expect(setCell('bane', start, code)).toBe(true)
      setBidState('bane', start, 'refused')
    }
    elogClear()
    expect(setCell('bane', start, 'LL')).toBe(true)
    const rows = replacements('bids')
    expect(rows).toHaveLength(1)
    expect(rows[0]!.lbl).toBe('Leave War · Ranger · LL (AM) / OL (PM) 10 Feb: refused bids replaced by new leave')
  })
})

/* D1525: wherever the war writes a half day in words it reads AM or PM after the code, never the stored "*LL" */
it('a half-day bid is said "LL (AM)" by every line about it: moved, refused, put back, its kind changed, deleted, taken away', () => {
  const day = '2026-02-10', next = '2026-02-11'
  const said = () => { const w = war().map(r => [r.lbl.replace(/^Leave War · [^·]+ · /, ''), r.from, r.to]); elogClear(); return w }
  expect(setCell(pid, day, '*LL')).toBe(true)
  elogClear()
  expect(moveBidVia(pid, day, next)).toBe('shifted')
  expect(said()).toEqual([['LL (AM) 11 Feb: moved from 10 Feb', '', '']])
  setBidState(pid, next, 'refused')
  expect(said()).toEqual([['LL (AM) 11 Feb: refused', '', '']])
  setBidState(pid, next, 'pending')
  expect(said()).toEqual([['LL (AM) 11 Feb: back to a bid', '', '']])
  expect(setCell(pid, next, '*OL')).toBe(true)
  expect(said()).toEqual([['OL (AM) 11 Feb: kind changed', 'LL (AM)', 'OL (AM)']])
  expect(clearCells([{ personId: pid, date: next }]).written).toBe(1)
  expect(said()).toEqual([['OL (AM) 11 Feb: deleted', '', '']])
  expect(setCell(pid, day, '*LL')).toBe(true)
  elogClear()
  expect(writeInputs(() => { INPUTS.push({ iid: 'over', person: pid, type: 'ATT C', date: 'Feb 10', yr: 2026, allday: true, remarks: '' }) })).toBe(true)
  expect(said().map(x => x[0])).toContain('LL (AM) 10 Feb: bid taken away — an input covers it')
})

describe('a decision on the Leave War', () => {
  it('approve: ONE line, "approved on the Leave War", on the day', () => {
    setBidState(pid, '2026-02-02', 'approved')
    expect(war()).toHaveLength(1)
    expect(war()[0]!.lbl).toContain('approved on the Leave War')
    expect(rowTouches(war()[0]!, '2026-02-02')).toBe(true)
  })

  it('refuse, then back to pending: one line each', () => {
    setBidState(pid, '2026-02-02', 'refused')
    expect(war().map(r => r.lbl)).toEqual([expect.stringContaining('refused')])
    elogClear()
    /* Ack is gone (D1158): re-expressed with the decisions that remain */ 
    setBidState(pid, '2026-02-02', 'pending')
    expect(war()).toHaveLength(1)
  })

  it('back to a bid after an approval: ONE line', () => {
    setBidState(pid, '2026-02-02', 'approved')
    elogClear()
    setBidState(pid, '2026-02-02', 'pending')
    expect(war()).toHaveLength(1)
    expect(war()[0]!.lbl).toMatch(/back to a bid/)
  })

  it('a bid moved to another day: ONE line, on the day it left and the day it reached', () => {
    const r = moveBidVia(pid, '2026-02-02', '2026-02-09')
    expect(r).toBe('shifted')
    expect(war()).toHaveLength(1)
    expect(war()[0]!.lbl).toContain('moved from')
    expect(rowTouches(war()[0]!, '2026-02-02')).toBe(true)
    expect(rowTouches(war()[0]!, '2026-02-09')).toBe(true)
    expect(rowTouches(war()[0]!, '2026-02-05')).toBe(false)
  })
})

/* [DRAFT-PENDING] — Fable's scenario design (S12, P10, P11): an OIL award's three acts, a grant on the ledger, and a bid an
   input takes away — none of them had a test */
describe('an OIL award, a grant, and a bid an input takes away', () => {
  it('an award given, changed and taken away: one line each, naming who gave it', () => {
    expect(setDayAward(pid, '2026-02-09', 1, { givenBy: 'Saber' })).toBeNull()
    expect(war().map(r => r.lbl)).toEqual([expect.stringContaining('OIL award given by Saber')])
    elogClear()
    expect(setDayAward(pid, '2026-02-09', 1, { givenBy: 'Saber', note: 'the Sunday duty' })).toBeNull()
    expect(war().map(r => r.lbl)).toEqual([expect.stringContaining('OIL award changed')])
    elogClear()
    clearCells([{ personId: pid, date: '2026-02-09' }])
    expect(war().map(r => r.lbl)).toEqual([expect.stringContaining('OIL award taken away')])
  })

  it('a credit on the OIL tracker is an OIL AWARD like the grid\'s — one kind, one line per person (D25, D400)', () => {
    expect(grantOil([pid], 1, '2026-02-03', 'given')).toBeNull()
    expect(war()).toHaveLength(1)
    expect(war()[0]!.lbl).toContain('OIL award given')
    elogClear()
    /* a correction reads by the counter's name, as the app names it — "OIL", never "oil" */
    expect(grantOil([pid], -0.5, '2026-02-03', 'fix')).toBeNull()
    expect(war()[0]!.lbl).toContain('OIL -0.5')
    expect(war()[0]!.lbl).not.toContain('oil -0.5')
  })

  it('a bid an admin files an input over: the bid leaving is a line too, beside the line for the input itself', () => {
    resetSession(sessionFor(signIn('ad', 'a') as any))
    setRole('admin')
    elogClear()
    const r: any = { person: pid, date: 'Feb 2', yr: 2026, allday: true, type: 'LL', remarks: '' }
    expect(writeInputs(() => { inpId(r); INPUTS.unshift(r) })).toBe(true)
    const lbls = war().map(x => x.lbl)
    expect(lbls.some(l => /added/.test(l)), 'the line for the input itself').toBe(true)
    expect(lbls.some(l => /Leave War/.test(l) && /bid taken away/.test(l)), 'and the bid it took away').toBe(true)
  })
})

/* Astra's final read (ASTRA-DP-FINAL-01): a bid leaving the war in a command that is NOT the war's own is not always an
   input covering it — a person deleted takes his bids and his awards from the delete's date on, and each must say what
   happened, never "an input covers it" (and an award must not leave silently) */
describe('a person deleted: what leaves the war says so', () => {
  it('his bid and his OIL award, each ONE honest line — no "input covers it"', () => {
    resetSession(sessionFor(signIn('ad', 'a') as any))
    setRole('admin')
    expect(setDayAward(pid, '2026-02-09', 1, { givenBy: 'Saber' })).toBeNull()
    elogClear()
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 0, 15, 9, 0, 0))   // "today" before his war days
    try { expect(deletePerson(pid)).toBeNull() } finally { vi.useRealTimers() }
    const lbls = war().map(x => x.lbl)
    expect(lbls.join(' | '), 'never an input that does not exist').not.toMatch(/input covers it/)
    expect(lbls.filter(l => /LL/.test(l) && /removed/.test(l)), 'the bid').toHaveLength(1)
    expect(lbls.filter(l => /OIL award taken away/.test(l)), 'the award').toHaveLength(1)
  })
})

/* Fable's final read (F2): an APPROVED leave changed on the war — deleted, refused, moved — said what actually happened
   only by the shape of the Input change, so a delete read "approval taken back (back to a bid)" and a move read as an
   un-approval plus a fresh approval. Through the war's own doors. */
describe('an approved leave changed on the Leave War', () => {
  const approvedIid = () => {
    const had = new Set(INPUTS.map((x: any) => x.iid))
    setBidState(pid, '2026-02-02', 'approved')
    const inp: any = INPUTS.find((x: any) => holds(x, pid) && !had.has(x.iid))
    expect(inp, 'the approval filed an input').toBeTruthy()
    elogClear()
    return String(inp.iid)
  }
  it('deleted: ONE line that says deleted — never "back to a bid"', () => {
    const iid = approvedIid()
    expect(changeAbsenceById(pid, '2026-02-02', iid, 'removed')).toBeNull()
    const l = war().map(r => r.lbl)
    expect(l, JSON.stringify(l)).toHaveLength(1)
    expect(l[0]).toMatch(/deleted/)
    expect(l[0]).not.toMatch(/back to a bid/)
  })
  it('refused: ONE line that says refused', () => {
    const iid = approvedIid()
    expect(changeAbsenceById(pid, '2026-02-02', iid, 'refused')).toBeNull()
    const l = war().map(r => r.lbl)
    expect(l, JSON.stringify(l)).toHaveLength(1)
    expect(l[0]).toMatch(/refused/)
  })
  it('moved to another day: ONE line, "moved", on the day it left and the day it reached', () => {
    const iid = approvedIid()
    expect(moveLeaveVia(pid, '2026-02-02', iid, '2026-02-03')).toBeNull()
    const rows = war()
    expect(rows.map(r => r.lbl), JSON.stringify(rows.map(r => r.lbl))).toHaveLength(1)
    expect(rows[0]!.lbl).toMatch(/moved/)
    expect(rows[0]!.lbl).not.toMatch(/approved on the Leave War/)
    expect(rowTouches(rows[0]!, '2026-02-02')).toBe(true)
    expect(rowTouches(rows[0]!, '2026-02-03')).toBe(true)
  })
  it('D263: Changes covers both days moved as two adjacent leaves', () => {
    const backend = storeBackend.impl
    const mem: Record<string, string> = {}
    const db = memoryBackend()
    const wb = new Whiteboard()
    // The deletion case above can already have removed the first member.
    const personId = 'ammo'
    const dates = ['2026-07-20', '2026-07-21', '2026-07-22']
    const cells = dates.slice(0, 2).map(date => ({ personId, date }))
    const history = () => ELOG.rows.filter(r => r.fld === 'moved').map(r => [r.wdate, r.wend, r.date, r.end])
    function start() {
      lwInitStore(db)
      raptorInitStore()
      accountsLoad()
      setPeople(projectPeople())
      wireLeaveWarSync()
      resetSession(sessionFor(signIn('ad', 'a')))
      notify()
    }
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(new Date(2026, 6, 15, 8))
      storeBackend.impl = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, keys: () => Object.keys(mem) }
      NOTICES.length = 0
      start()
      _resetTimeline()
      lwHistInit()
      installGlobalUndo()
      wb.set('settings', 'schema', JSON.stringify(makeSchema(SCHEMA_VERSION, true)))
      wireRows(wb)
      writeSeedRows(wb)
      for (const cell of cells) expect(placeApproved([cell], 'LL', { remarks: cell.date }).approved).toBe(1)
      expect(leaveInputAt(personId, dates[0]!)!.iid).not.toBe(leaveInputAt(personId, dates[1]!)!.iid)
      vi.setSystemTime(new Date(2026, 6, 15, 9))
      elogClear()
      expect(moveRecords(movableRecords(cells), 1)).toBe('moved')
      const saved = history()
      expect(globalUndo().ok).toBe(true)
      expect(globalRedo().ok).toBe(true)
      const w = noticeWords(noticesFor(personId)[0]!)
      expect(`${w.day} · ${w.what}`).toContain('Mon 20 – Tue 21 Jul · LL moved to Tue 21 – Wed 22 Jul')
      elogFlush()
      _resetTimeline()
      INPUTS.length = 0
      NOTICES.length = 0
      hydrate(wb)
      start()
      elogLoad()
      expect(history()).toEqual(saved)
      expect(saved).toEqual([[dates[0], dates[1], dates[1], dates[2]]])
    } finally {
      _resetTimeline()
      resetSession(null)
      storeBackend.impl = backend
      vi.useRealTimers()
    }
  })
})

/* Fable's final read (F4): a posting out is an admin's decision on the war (D229) — set, changed or taken back, it is a
   line with who and when (D169); the day it runs is the posting pass's, not a person's */
describe('a posting out', () => {
  it('set, then taken back: ONE line each', () => {
    resetSession(sessionFor(signIn('ad', 'a') as any))
    setRole('admin')
    elogClear()
    expect(postOut(pid, '2026-10-14', 'overseas')).toBe(true)
    const set = ELOG.rows.filter(r => /posting out/.test(r.lbl))
    expect(set.map(r => r.lbl), 'one line for the posting').toHaveLength(1)
    expect(set[0]!.lbl).toMatch(/14 Oct/)
    expect(set[0]!.date).toBe('2026-10-14')
    elogClear()
    expect(undoPostOut(pid)).toBe(true)
    const back = ELOG.rows.filter(r => /posting out/.test(r.lbl))
    expect(back.map(r => r.lbl), 'one line for taking it back').toHaveLength(1)
    expect(back[0]!.lbl).toMatch(/taken back/)
  })

  /* [CHG-BY-ITEM] (Fable F3 / Astra 05): a posting line says WHOSE it is and WHAT it is, by id, so the changes window files
     it under "Leave War · <him>" — never by its words */
  it('each posting line keeps whose it is (sub) and that it is a posting — a Leave War line', () => {
    resetSession(sessionFor(signIn('ad', 'a') as any))
    setRole('admin')
    elogClear()
    expect(postOut(pid, '2026-10-14', 'overseas')).toBe(true)
    const r = ELOG.rows.find(x => /posting out/.test(x.lbl))!
    expect([r.sect, r.sub, r.fld]).toEqual(['abs', pid, 'posting'])
    undoPostOut(pid)
  })
})

/* Astra's read of the fixes (ASTRA-FIX-01): ONE day changed out of an approved leave of several — the war cuts the Input
   and SPLITS it (the day after the cut is a new Input of the same man and type), which must not read as the other days
   leaving, nor as a fresh approval */
describe('one day of a three-day approved leave', () => {
  const threeDays = () => {
    setCell(pid, '2026-02-03', 'LL'); setCell(pid, '2026-02-04', 'LL')
    const had = new Set(INPUTS.map((x: any) => x.iid))
    for (const d of ['2026-02-02', '2026-02-03', '2026-02-04']) setBidState(pid, d, 'approved')
    const mine = INPUTS.filter((x: any) => holds(x, pid) && !had.has(x.iid))
    expect(mine, 'the three approvals are one Input').toHaveLength(1)
    elogClear()
    return String((mine[0] as any).iid)
  }
  it('refused in the middle: ONE line, on that day only', () => {
    const iid = threeDays()
    expect(changeAbsenceById(pid, '2026-02-03', iid, 'refused')).toBeNull()
    const rows = war()
    expect(rows.map(r => r.lbl), JSON.stringify(rows.map(r => r.lbl))).toHaveLength(1)
    expect(rows[0]!.lbl).toMatch(/refused/)
    expect(rowTouches(rows[0]!, '2026-02-03')).toBe(true)
    expect(rowTouches(rows[0]!, '2026-02-04'), 'the 4th did not change').toBe(false)
  })
  it('deleted in the middle: ONE line, on that day only', () => {
    const iid = threeDays()
    expect(changeAbsenceById(pid, '2026-02-03', iid, 'removed')).toBeNull()
    const rows = war()
    expect(rows.map(r => r.lbl), JSON.stringify(rows.map(r => r.lbl))).toHaveLength(1)
    expect(rows[0]!.lbl).toMatch(/deleted/)
    expect(rowTouches(rows[0]!, '2026-02-04'), 'the 4th did not change').toBe(false)
  })
  it('the middle day moved: ONE line, "moved", from that day to its new day', () => {
    const iid = threeDays()
    expect(moveLeaveVia(pid, '2026-02-03', iid, '2026-02-09')).toBeNull()
    const rows = war()
    expect(rows.map(r => r.lbl), JSON.stringify(rows.map(r => r.lbl))).toHaveLength(1)
    expect(rows[0]!.lbl).toMatch(/moved/)
    expect(rowTouches(rows[0]!, '2026-02-03')).toBe(true)
    expect(rowTouches(rows[0]!, '2026-02-09')).toBe(true)
    expect(rowTouches(rows[0]!, '2026-02-04'), 'the 4th did not move').toBe(false)
  })
})

/* ASTRA-FIX-02: a posting taken back AFTER it ran — the take-back is the posting's decision, and it is ONE line, whatever
   the posting had made (an archive, a SANS tick) */
describe('a posting taken back after it ran', () => {
  for (const outcome of ['overseas', 'sans'] as const) {
    it(`${outcome}: ONE line, "posting out taken back" — not the Quals field it had changed`, () => {
      resetSession(sessionFor(signIn('ad', 'a') as any)); setRole('admin')
      /* a man no earlier test in this file has deleted or posted (the file's world is re-seeded per test, the roster's
         marks are not) */
      const pid = getState().people.map(p => p.id).find(id => !['bane', 'stiff'].includes(id) && (PEOPLE as any)[id] && !(PEOPLE as any)[id].deleted && !(PEOPLE as any)[id].archived && !(PEOPLE as any)[id].san && !(PEOPLE as any)[id].special)!
      vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 9, 14, 9, 0, 0))
      try {
        expect(postOut(pid, '2026-10-14', outcome)).toBe(true)
        runPoOutcomes()
        const P: any = (PEOPLE as any)[pid]
        expect(outcome === 'overseas' ? P.archived : P.san, 'the posting ran').toBeTruthy()
        elogClear()
        expect(undoPostOut(pid)).toBe(true)
      } finally { vi.useRealTimers() }
      const l = ELOG.rows.map(r => r.lbl)
      expect(l.filter(x => /posting out taken back/.test(x)), JSON.stringify(l)).toHaveLength(1)
      expect(l.filter(x => /archived|SANS/.test(x)), JSON.stringify(l)).toHaveLength(0)
    })
  }
})

/* Fable's read of the fixes: FF3 — approving the day NEXT TO an approved leave extends that leave's Input (one record, not
   two); it must read as the approval it is, never a delete. FF2 (a) — a posting that has run, re-dated: ONE "changed"
   line. FF4 — every absence line keeps whose it is (by id), for "To go out" to find it after a move. */
describe('Fable FF2-FF4', () => {
  it('FF3: approving the day next to an approved leave is ONE line, "approved", on that day only', () => {
    setBidState(pid, '2026-02-02', 'approved')
    setCell(pid, '2026-02-03', 'LL')
    elogClear()
    setBidState(pid, '2026-02-03', 'approved')
    const rows = war()
    expect(rows.map(r => r.lbl), JSON.stringify(rows.map(r => r.lbl))).toHaveLength(1)
    expect(rows[0]!.lbl).toMatch(/approved on the Leave War/)
    expect(rows[0]!.lbl).not.toMatch(/deleted/)
    expect(rowTouches(rows[0]!, '2026-02-03')).toBe(true)
    expect(rowTouches(rows[0]!, '2026-02-02'), 'the 2nd was already approved').toBe(false)
    expect((rows[0] as any).sub, 'whose leave it is, by id (FF4)').toBe(pid)
  })
  it('FF2 (a): a posting that has run, re-dated: ONE line, "posting out changed"', () => {
    resetSession(sessionFor(signIn('ad', 'a') as any)); setRole('admin')
    const alt = getState().people.map(p => p.id).find(id => !['bane', 'stiff'].includes(id) && (PEOPLE as any)[id] && !(PEOPLE as any)[id].deleted && !(PEOPLE as any)[id].archived && !(PEOPLE as any)[id].san && !(PEOPLE as any)[id].special)!
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 9, 14, 9, 0, 0))
    try {
      expect(postOut(alt, '2026-10-14', 'overseas')).toBe(true)
      runPoOutcomes()
      expect((PEOPLE as any)[alt].archived, 'the posting ran').toBeTruthy()
      elogClear()
      expect(postOut(alt, '2026-10-21', 'overseas')).toBe(true)
    } finally { vi.useRealTimers() }
    const l = ELOG.rows.map(r => r.lbl)
    expect(l.filter(x => /posting out changed/.test(x)), JSON.stringify(l)).toHaveLength(1)
    expect(l.filter(x => /archived/.test(x)), JSON.stringify(l)).toHaveLength(0)
  })
})

/* Astra's round-3 read: a line about approved leave keeps EVERY record it is about (the moved day's new record first, so a
   tap goes where the leave is now; the old one too, so "To go out" on the day it left finds it by id — never by guessing
   from the man), and the EXACT days when they are not one run (a gap day is untouched) */
describe('Astra R3', () => {
  const threeDays = () => {
    setCell(pid, '2026-02-03', 'LL'); setCell(pid, '2026-02-04', 'LL')
    const had = new Set(INPUTS.map((x: any) => x.iid))
    for (const d of ['2026-02-02', '2026-02-03', '2026-02-04']) setBidState(pid, d, 'approved')
    const mine = INPUTS.filter((x: any) => holds(x, pid) && !had.has(x.iid))
    elogClear()
    return String((mine[0] as any).iid)
  }
  it('R3-01/02: the middle day moved — the line points at the record on its new day, and keeps the old one too', () => {
    const iid = threeDays()
    expect(moveLeaveVia(pid, '2026-02-03', iid, '2026-02-09')).toBeNull()
    const row: any = war()[0]
    const now: any = INPUTS.find((x: any) => String(x.iid) === row.iid)
    expect(now, 'the line names a record that exists').toBeTruthy()
    expect(String(now.date), 'the record on the new day').toMatch(/Feb 9\b/)
    expect(row.iids, 'and the record it left').toContain(iid)
  })
  it('R3-03: two approved leaves with a gap between, removed together — the gap day is untouched', () => {
    setCell(pid, '2026-02-04', 'LL')
    setBidState(pid, '2026-02-02', 'approved'); setBidState(pid, '2026-02-04', 'approved')
    elogClear()
    clearCells([{ personId: pid, date: '2026-02-02' }, { personId: pid, date: '2026-02-04' }])
    const rows = war().filter(r => /deleted/.test(r.lbl))
    expect(rows.map(r => r.lbl), JSON.stringify(war().map(r => r.lbl))).toHaveLength(1)
    expect(rowTouches(rows[0]!, '2026-02-02')).toBe(true)
    expect(rowTouches(rows[0]!, '2026-02-04')).toBe(true)
    expect(rowTouches(rows[0]!, '2026-02-03'), 'the gap').toBe(false)
  })
})

/* Fable's round-3 read (G1, G2): a two-day approved leave slid one day by a block move (2–3 Feb → 3–4 Feb) is what the
   line says — not "2 Feb → 4 Feb" — and its record is the one on the new days */
describe('Fable G1-G2', () => {
  it('a two-day leave slid one day: "2 Feb–3 Feb → 3 Feb–4 Feb", pointing at the leave where it is now', () => {
    setCell(pid, '2026-02-03', 'LL')
    setBidState(pid, '2026-02-02', 'approved'); setBidState(pid, '2026-02-03', 'approved')
    elogClear()
    const r = moveCells([{ personId: pid, date: '2026-02-02' }, { personId: pid, date: '2026-02-03' }], 1)
    expect(r, JSON.stringify(r)).toBe('moved')
    const rows: any[] = war()
    expect(rows.map(x => x.lbl), JSON.stringify(rows.map(x => x.lbl))).toHaveLength(1)
    expect(rows[0].lbl).toContain('2 Feb–3 Feb → 3 Feb–4 Feb')
    const now: any = INPUTS.find((x: any) => String(x.iid) === rows[0].iid)
    expect(now && String(now.date), 'the leave where it is now').toMatch(/Feb 3\b/)
  })
})

/* THE TILL-DATE TICK ACROSS AN APPROVAL (owner D953 — the scenario designer's 8, 17 Oct 26): approving a day that would
   bridge a leave whose date is unticked and one whose date is not joins the one before only — one record holds one tick,
   so a bridge would drop a choice; an extension of the unticked one alone keeps its untick. */
describe('the till-date tick across an approval (D953)', () => {
  const leaves = () => INPUTS.filter((r: any) => String(r.lw || '') && JSON.stringify(r).includes(pid) && r.type === 'LL')
  it('a day between an unticked leave and a ticked one joins the unticked one only; neither choice is lost', () => {
    setBidState(pid, '2026-02-02', 'approved')
    setCell(pid, '2026-02-04', 'LL'); setBidState(pid, '2026-02-04', 'approved')
    const first = leaves().find((r: any) => r.date === 'Feb 2')!
    expect(writeInputs(() => { first.till = false })).toBe(true)
    setCell(pid, '2026-02-03', 'LL'); setBidState(pid, '2026-02-03', 'approved')
    const now = leaves().map((r: any) => [r.date, r.endDate ?? '', r.till ?? null]).sort()
    expect(now, JSON.stringify(now)).toEqual([['Feb 2', 'Feb 3', false], ['Feb 4', '', null]])
  })
})

/* ROUND 2's FULL check — the fresh code read's F1: a course or an overseas duty filed on the war (lw.file — his D1318, "doesnt
   need an approval … directly approved like an input") wrote "OD approved on the Leave War" in the change history, and its
   own "added" line never. Only a leave the war approved (an input carrying the war's `lw` mark) is a war decision. */
describe('round 2 — a course or an overseas duty filed on the war is added, never approved', () => {
  it('its line says "added"; no line says "approved"', () => {
    expect(fileStraight([{ personId: pid, date: '2026-02-11' }], 'OD').done).toBe(1)
    const lines = ELOG.rows.map(r => String(r.lbl))
    expect(lines.filter(l => /added/.test(l)), JSON.stringify(lines)).toHaveLength(1)
    expect(lines.some(l => /approved|approval/.test(l)), JSON.stringify(lines)).toBe(false)
  })
})
