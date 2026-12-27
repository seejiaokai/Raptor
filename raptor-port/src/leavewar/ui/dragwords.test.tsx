// @vitest-environment jsdom
/* THE DRAG WINDOW'S WORDS ARE KEPT (his D1339, D1341 — 25 Oct 26; round 3's Q3, option A). "When a user drags a select let's
   say 1-3 dec. It will show as 1 input and 1 remarks will apply to all that 3 days"; "Replace them all". Words typed in the
   drag window's Remarks box are saved onto every dragged day's entry on Approve, Refuse and Move — never dropped — and they
   replace whatever remarks those days held, so the dragged days end with one remark. Nothing typed leaves each entry's own
   words. Before this, the box held the words of a NEW leave only: typed over days that already held bids, then Approve,
   Refuse or Move pressed, they went nowhere (round 3's Q3 picture, `q3-today-typed-*.png`). Red first. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tapClock } from './secondtap'
import { INPUTS, tillShown } from '../../engine/inputs'
import { ELOG, elogClear, elogFlush, elogLoad } from '../../engine/editlog'
import { closeDates, initStore, lwHistInit, placeApproved, recordsAt, setBidState, setCell, setPeople, setRemarksOn, setRole, setViewer } from '../state/store'
import { awardsOnDay, movableRecords, moveRecords, setPostIn } from '../state/store'
import { globalRedo, globalUndo } from '../../undo'
import { initStore as raptorInitStore, notify, resetSession, writeInputs } from '../../state/store'
import { accountsLoad, sessionFor, signIn } from '../../state/accounts'
import { storeBackend } from '../../engine/hooks'
import { hydrate, wireRows, writeSeedRows } from '../../state/persist'
import { NOTICES } from '../../state/notices'
import { rowDocIds } from '../../state/docs'
import { Whiteboard } from '../../storage/whiteboard'
import { makeSchema } from '../../storage/schema'
import { SCHEMA_VERSION } from '../../storage/reset'
import { setMe, setSession } from '../../state/auth'
import { projectPeople } from '../state/raptorRoster'
import { leaveInputAt, leaveInputsAt, postOut, wireLeaveWarSync } from '../sync'
import { _resetTimeline, _timelineEntries } from '../../undo/timeline'
import { installGlobalUndo } from '../../state/undo-wire'
import { holds } from '../../engine/inputs'
import type { RequestRec } from '../engine'
import { memoryBackend } from '../state/storage'
import { SelectSheet } from './SelectSheet'
import { useVersion } from './useStore'

const ISNAP = JSON.stringify(INPUTS)
const P = 'dusk'
const D1 = '2026-02-10', D2 = '2026-02-11'

/* the war wired to the Inputs page, as reqwords.test.ts wires it — an approval files the leave there */
beforeEach(() => {
  try { localStorage.clear() } catch { /* none */ }
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore()
  initStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  setRole('admin')
})
afterEach(() => { _resetTimeline(); setSession(null); INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i)) })

const reqs = (date: string) => recordsAt(P, date).filter((r): r is RequestRec => r.kind === 'request')
const sel = { people: [P], from: D1, to: D2, cells: [{ personId: P, date: D1 }, { personId: P, date: D2 }] }
let moved = false
const mount = () => {
  moved = false
  render(<SelectSheet sel={sel as any} people={() => 'Dusk'} role="admin" canDecide
    onDone={() => {}} onMove={() => { moved = true }} onClose={() => {}} onPostOut={() => undefined} />)
}
/** two separate pending bids: the first with words of its own, the second none */
function twoBids() {
  expect(setCell(P, D1, 'LL', { remarks: 'Wedding' })).toBe(true)
  expect(setCell(P, D2, 'OL')).toBe(true)
  expect(reqs(D1)[0]?.remarks).toBe('Wedding')
}
const type = (v: string) => fireEvent.change(screen.getByTestId('sel-remarks'), { target: { value: v } })

describe('the drag window\'s typed words are kept, replacing the days\' own (D1339, D1341)', () => {
  it('Refuse: every dragged bid refused, each carrying the typed words', () => {
    twoBids()
    mount()
    type('Exercise')
    fireEvent.click(screen.getByTestId('sel-refuse'))
    for (const d of [D1, D2]) {
      expect(reqs(d)[0]?.state, d).toBe('refused')
      expect(reqs(d)[0]?.remarks, d).toBe('Exercise')
    }
  })

  /* D4240 keeps the words on every dragged bid once the posting succeeds. */
  it('Post in and Post out keep the typed words on every dragged bid on success', () => {
    for (const [press, confirm] of [['sel-postin', 'sel-pi-confirm'], ['sel-postout', 'sel-po-confirm']] as const) {
      twoBids()
      const done = render(<SelectSheet sel={sel as any} people={() => 'Dusk'} role="admin" canDecide
        onDone={() => {}} onMove={() => {}} onClose={() => {}} onPostOut={() => undefined} onPostIn={() => undefined} />)
      type('Exercise')
      fireEvent.click(screen.getByTestId('sel-more'))
      fireEvent.click(screen.getByTestId(press))
      fireEvent.click(screen.getByTestId(confirm))
      expect(reqs(D1)[0]?.remarks, press).toBe('Exercise')
      expect(reqs(D2)[0]?.remarks, press).toBe('Exercise')
      done.unmount()
      setCell(P, D1, ''); setCell(P, D2, '')
    }
  })

  it('Move: the typed words are saved on every dragged bid before the move starts', () => {
    twoBids()
    mount()
    type('Exercise')
    fireEvent.click(screen.getByTestId('sel-move'))
    expect(moved).toBe(true)
    expect(reqs(D1)[0]?.remarks).toBe('Exercise')
    expect(reqs(D2)[0]?.remarks).toBe('Exercise')
  })

  it('Approve: the leave filed on the Inputs page carries the typed words', () => {
    twoBids()
    mount()
    type('Exercise')
    fireEvent.click(screen.getByTestId('sel-approve'))
    const filed = INPUTS.filter((r: any) => holds(r, P) && (r.type === 'LL' || r.type === 'OL') && !ISNAP.includes(`"iid":${JSON.stringify(r.iid)}`))
    expect(filed.length, 'the bids became inputs').toBeGreaterThan(0)
    for (const r of filed) expect((r as any).remarks, (r as any).type).toBe('Exercise')
    expect(reqs(D1), 'no bid left behind').toHaveLength(0)
  })

  /* "never dropped" (D1339): closed with ✕ — as the one-day window keeps a held bid's words on closing — the typed words
     still go onto the days' bids (the night's scenario designer, gap 7) */
  it('✕ with words typed: they are kept on every dragged bid, as the one-day window keeps them', () => {
    twoBids()
    mount()
    type('Exercise')
    fireEvent.click(screen.getByTestId('sel-cancel'))
    expect(reqs(D1)[0]?.remarks).toBe('Exercise')
    expect(reqs(D2)[0]?.remarks).toBe('Exercise')
    expect(reqs(D1)[0]?.state, 'nothing decided').toBe('pending')
  })

  /* the night's scenario designer, gap 5: a day holding two approved leaves — a morning and an afternoon, two entries on
     the Inputs page — gives the typed words to both, not only the first found */
  it('two approved half-day leaves on one dragged day both take the words', () => {
    const one = [{ personId: P, date: D1 }]
    expect(placeApproved(one, '*LL').approved, 'the morning approved').toBe(1)
    expect(placeApproved(one, 'OL*').approved, 'the afternoon approved').toBe(1)
    const mine = () => INPUTS.filter((r: any) => holds(r, P) && (r.type === 'LL' || r.type === 'OL') && !ISNAP.includes(`"iid":${JSON.stringify(r.iid)}`))
    expect(mine()).toHaveLength(2)
    render(<SelectSheet sel={{ people: [P], from: D1, to: D1, cells: one } as any} people={() => 'Dusk'} role="admin" canDecide
      onDone={() => {}} onMove={() => {}} onClose={() => {}} onPostOut={() => undefined} />)
    type('Exercise')
    fireEvent.click(screen.getByTestId('sel-cancel'))
    for (const r of mine()) expect((r as any).remarks, (r as any).type).toBe('Exercise')
  })

  /* the night's code read, R1: one press, one Undo — the words and the decision together */
  it('Refuse with words typed: one Undo takes the press back whole, the days’ own words with it', () => {
    twoBids()
    mount()
    type('Exercise')
    fireEvent.click(screen.getByTestId('sel-refuse'))
    expect(reqs(D1)[0]?.remarks).toBe('Exercise')
    act(() => { globalUndo() })
    expect(reqs(D1)[0]?.state).toBe('pending')
    expect(reqs(D1)[0]?.remarks, 'one Undo').toBe('Wedding')
  })

  /* R2: the window's till choice goes with the press too, not only the words */
  it('the till unticked in the drag window is kept on the bids, with no words typed', () => {
    twoBids()
    mount()
    fireEvent.click(screen.getByTestId('sel-till'))
    fireEvent.click(screen.getByTestId('sel-cancel'))
    expect(reqs(D1)[0]?.till).toBe(false)
    expect(reqs(D1)[0]?.remarks, 'its words untouched').toBe('Wedding')
  })

  /* R3: a member's refused bid on a day closed for him is passed over — his pending bid still takes the words */
  it('a member: a refused bid on a closed day does not refuse the words on his open day', () => {
    expect(setCell(P, D1, 'LL')).toBe(true)
    expect(setCell(P, D2, 'OL')).toBe(true)
    setBidState(P, D2, 'refused')
    closeDates(D2, D2)
    setSession({ user: 'dk', role: 'member' }); setMe(P)   // the commit's actor is the session's (the last read, T1)
    setRole('member'); setViewer(P)
    expect(setRemarksOn([{ personId: P, date: D1 }, { personId: P, date: D2 }], { remarks: 'Back Monday' })).toBeGreaterThan(0)
    expect(reqs(D1)[0]?.remarks).toBe('Back Monday')
  })

  /* the narrow read, N1: a refused run that crosses onto a closed day is passed over whole — his pending bid still takes the words */
  it('a member: a refused run reaching a closed day does not refuse the words on his pending bid', () => {
    const D3 = '2026-02-12'
    expect(setCell(P, D1, 'OL')).toBe(true)
    expect(setCell(P, D2, 'OL')).toBe(true)
    setBidState(P, D1, 'refused'); setBidState(P, D2, 'refused')
    expect(setCell(P, D3, 'LL')).toBe(true)
    closeDates(D1, D1)
    setSession({ user: 'dk', role: 'member' }); setMe(P)   // the commit's actor is the session's (the last read, T1)
    setRole('member'); setViewer(P)
    setRemarksOn([{ personId: P, date: D2 }, { personId: P, date: D3 }], { remarks: 'Back Monday' })
    expect(reqs(D3)[0]?.remarks).toBe('Back Monday')
  })

  it('nothing typed: each bid keeps its own words', () => {
    twoBids()
    mount()
    fireEvent.click(screen.getByTestId('sel-refuse'))
    expect(reqs(D1)[0]?.remarks).toBe('Wedding')
    expect(reqs(D2)[0]?.remarks ?? '').toBe('')
  })

  /* the agent's reading: an empty box typed nothing, so it never wipes the days' words — a remark is cleared from its own
     window, where the box shows it */
  it('a box typed into and emptied again changes nothing', () => {
    twoBids()
    mount()
    type('x')
    type('')
    fireEvent.click(screen.getByTestId('sel-refuse'))
    expect(reqs(D1)[0]?.remarks ?? '').toBe('Wedding')
  })
})

/* D1339, D1341 — keep the same window through its own saves, as the grid does. A medical on the
   third day makes a leave press partial, so the next press sees the result of the first one. */
describe('words in a drag window that stays open', () => {
  const personId = 'bane'
  const dates = ['2026-07-20', '2026-07-21', '2026-07-22']
  const firstTwo = dates.slice(0, 2)
  const cells = (days: string[]) => days.map(date => ({ personId, date }))
  const bids = (day: string) => recordsAt(personId, day).filter((r): r is RequestRec => r.kind === 'request')
  const bid = (day: string) => {
    const rows = bids(day)
    expect(rows, day).toHaveLength(1)
    return rows[0]!
  }
  const click = (id: string) => fireEvent.click(screen.getByTestId(`sel-${id}`))
  const tick = (on: boolean) => {
    if ((screen.getByTestId('sel-approve-tick').getAttribute('aria-checked') === 'true') !== on) click('approve-tick')
  }
  const escape = () => fireEvent.keyDown(document, { key: 'Escape' })
  const box = () => screen.getByTestId('sel-remarks') as HTMLTextAreaElement
  function editAll() {
    type('New')
    const input = screen.getByTestId('sel-doc-row').querySelector('input[type=file]')!
    fireEvent.change(input, { target: { files: [new File(['pdf'], 'trip.pdf', { type: 'application/pdf' })] } })
    click('till')
  }

  const backend = storeBackend.impl
  let db: ReturnType<typeof memoryBackend>
  let wb: Whiteboard
  function start() {
    initStore(db)
    raptorInitStore()
    accountsLoad()
    setPeople(projectPeople())
    wireLeaveWarSync()
    resetSession(sessionFor(signIn('ad', 'a')))
    notify()
  }
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 6, 15, 8))
    const mem: Record<string, string> = {}
    storeBackend.impl = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, keys: () => Object.keys(mem) }
    NOTICES.length = 0
    db = memoryBackend()
    start()
    _resetTimeline()
    lwHistInit()
    installGlobalUndo()
    wb = new Whiteboard()
    wb.set('settings', 'schema', JSON.stringify(makeSchema(SCHEMA_VERSION, true)))
    wireRows(wb)
    writeSeedRows(wb)
  })
  afterEach(() => {
    cleanup()
    resetSession(null)
    storeBackend.impl = backend
    vi.useRealTimers()
  })
  function reload() {
    _resetTimeline()
    INPUTS.length = 0
    NOTICES.length = 0
    hydrate(wb)
    start()
  }
  function live(days: string[]) {
    const selection = { people: [personId], from: days[0]!, to: days[days.length - 1]!, cells: cells(days) }
    const done = vi.fn()
    const flushRef: { current: (() => void) | null } = { current: null }
    function Live() {
      useVersion()
      return <SelectSheet sel={selection} people={() => 'Ranger'} role="admin" canDecide flushRef={flushRef}
        onPostIn={(p, d) => { setPostIn(p, d) }} onPostOut={(p, d, o) => { postOut(p, d, o) }}
        onDone={done} onMove={() => {}} onClose={() => {}} />
    }
    render(<Live />)
    return { done, flushRef }
  }
  it('D953 toggling till twice before saving changes nothing', () => {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
    live(firstTwo)
    const n = _timelineEntries().length
    click('till')
    click('till')
    escape()
    expect(bid(dates[0]!).till).toBeUndefined()
    expect(_timelineEntries()).toHaveLength(n)
  })

  it('D953 D1339 ticking till again after a partial Refuse restores the bid’s default', () => {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
    live(firstTwo)
    click('till')
    expect(screen.getByTestId('sel-till')).toHaveProperty('checked', false)
    click('refuse')
    expect(screen.getByTestId('select-sheet')).toBeTruthy()
    expect(bid(dates[0]!)).toMatchObject({ state: 'refused', till: false })
    click('till')
    expect(screen.getByTestId('sel-till')).toHaveProperty('checked', true)
    escape()
    expect(bid(dates[0]!).till ?? true).toBe(true)
    expect(bid(dates[0]!).till).toBeUndefined()
  })

  it('D953 the till put back reaches an approved leave too', () => {
    expect(placeApproved(cells(firstTwo), 'LL', { remarks: 'Trip' }).approved).toBe(2)
    const { flushRef } = live(firstTwo)
    const shown = () => tillShown(leaveInputsAt(personId, dates[0]!)[0]!)
    expect(shown()).toBe(true)
    click('till')
    act(() => flushRef.current!())
    expect(shown()).toBe(false)
    click('till')
    act(() => flushRef.current!())
    expect(shown()).toBe(true)
  })

  it('D953 Approve after a partial fill keeps till turned back on beside a hidden date, through Undo, Redo and reload', () => {
    expect(placeApproved(cells(['2026-07-19']), 'LL', { remarks: 'Trip', till: false }).approved).toBe(1)
    const monday = firstTwo[0]!
    expect(setCell(personId, monday, 'LL', { remarks: 'Trip' })).toBe(true)
    live(firstTwo)
    tick(false)
    click('till')
    click('LL')
    expect(bid(monday).till).toBe(false)
    click('till')
    click('approve')
    const read = () => leaveInputsAt(personId, monday).map(tillShown)
    const saved = read()
    cleanup()
    expect(globalUndo().ok).toBe(true)
    expect(bid(monday).till).toBe(false)
    expect(globalRedo().ok).toBe(true)
    const again = read()
    reload()
    expect([saved, again, read()]).toEqual([[true], [true], [true]])
  })

  /* the tick opens as the bid's own window and the Inputs page show it (D1226, D953); it opened on over a hidden date, so
     turned off and on again it read as untouched and the date stayed hidden under a lit tick */
  it.each(['a bid', 'an approved leave'])('D1226 over %s with its date hidden the tick opens off; ticked, Approve shows the date', kind => {
    const monday = firstTwo[0]!, hidden = { remarks: 'Trip', till: false }
    if (kind === 'a bid') expect(setCell(personId, monday, 'LL', hidden)).toBe(true)
    else expect(placeApproved(cells([monday]), 'LL', hidden).approved).toBe(1)
    const { flushRef } = live(firstTwo)
    expect(screen.getByTestId('sel-till')).toHaveProperty('checked', false)
    click('till')
    if (kind === 'a bid') click('approve')
    else act(() => flushRef.current!())
    expect(leaveInputsAt(personId, monday).map(tillShown)).toEqual([true])
  })
  it('D1226 where only some of the entries hide it, the tick opens on and an untouched press changes neither', () => {
    expect(setCell(personId, firstTwo[0]!, 'LL', { remarks: 'Trip', till: false })).toBe(true)
    expect(setCell(personId, firstTwo[1]!, 'OL', { remarks: 'Trip' })).toBe(true)
    live(firstTwo)
    expect(screen.getByTestId('sel-till')).toHaveProperty('checked', true)
    click('approve')
    expect(firstTwo.map(d => leaveInputsAt(personId, d).map(tillShown))).toEqual([[false], [true]])
  })

  it('D953 an untouched bid with till off stays off without a step', () => {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip', till: false })).toBe(true)
    const { flushRef } = live(firstTwo)
    const n = _timelineEntries().length
    act(() => flushRef.current!())
    expect([bid(dates[0]!).till, _timelineEntries().length - n]).toEqual([false, 0])
  })

  function approveMornings() {
    const { done } = live(firstTwo)
    tick(true)
    click('portion-am')
    editAll()
    elogClear()
    click('LL')
    cleanup()
    expect(done).toHaveBeenCalledWith(true)
  }

  it('D263 morning approval with same-type PM on day one', () => {
    expect(placeApproved(cells([dates[0]!]), 'LL*', { remarks: 'Trip' }).approved).toBe(1)
    approveMornings()
    const counts = () => firstTwo.map(d => leaveInputsAt(personId, d).length)
    expect(counts()).toEqual([2, 1])
    const step = ELOG.rows.at(-1)!.step
    const rows = () => ELOG.rows.filter(r => r.step === step && r.sect === 'abs')
    const original = rows().map(r => r.lbl)
    expect(globalUndo().ok).toBe(true)
    expect(counts()).toEqual([1, 0])
    expect(globalRedo().ok).toBe(true)
    elogFlush()
    reload()
    elogLoad()
    expect(counts()).toEqual([2, 1])
    expect(rows().map(r => r.lbl)).toEqual(original)
    const approvals = rows().filter(r => /approved/.test(r.lbl))
    expect(approvals.map(r => [r.date, r.end])).toEqual([firstTwo])
    expect(original.some(s => s.includes('remarks'))).toBe(true)
    expect(original.some(s => s.includes('documents'))).toBe(true)
    expect(original.some(s => s.includes('till date'))).toBe(true)
  })

  it('D263 approving over morning bids beside same type PMs cannot log a deletion', () => {
    expect(placeApproved(cells(firstTwo), 'LL*', { remarks: 'Trip' }).approved).toBe(2)
    for (const d of firstTwo) expect(setCell(personId, d, '*LL', { remarks: 'Visit' })).toBe(true)
    approveMornings()
    expect(firstTwo.map(d => leaveInputsAt(personId, d).length)).toEqual([2, 2])
    const lines = ELOG.rows.map(r => r.lbl)
    expect(lines.filter(s => s.includes('deleted'))).toEqual([])
  })

  function medical() {
    expect(writeInputs(() => {
      INPUTS.push({ iid: 'med', person: personId, type: 'OML', date: 'Jul 22', yr: 2026, allday: true, remarks: '', mod: '2026-07-15' })
    })).toBe(true)
  }
  function partial() {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
    medical()
    const sheet = live(dates)
    expect(box().value).toBe('Trip')
    tick(false)
    click('LL')
    expect(sheet.done).toHaveBeenLastCalledWith(true, true)
    return sheet
  }

  /* D4097 — also start with two matching remarks, one on a refused bid. The first press replaces
     that bid without copying its words. The next press must keep what he typed since then. */
  function mixedPartial() {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
    setBidState(personId, dates[0]!, 'refused')
    expect(bid(dates[0]!).state).toBe('refused')
    expect(setCell(personId, dates[1]!, 'OL', { remarks: 'Trip' })).toBe(true)
    medical()
    const sheet = live(dates)
    tick(false)
    click('LL')
    expect(sheet.done).toHaveBeenCalledWith(true, true)
    expect(bid(dates[0]!).remarks ?? '').toBe('')
    return sheet
  }

  describe.each(['stretched', 'mixed'])('%s partial fill', setup => {
    it.each(['CSE', 'OD', 'ATCH', 'OTH', 'Grant OIL'])(
      'D1339 D3249 D953: %s keeps words, a file and the till on surviving bids in one Undo', action => {
        const { done } = setup === 'stretched' ? partial() : mixedPartial()
        const before = firstTwo.map(d => bid(d))
        const ids = new Set(INPUTS.map(r => r.iid))
        editAll()
        const count = _timelineEntries().length
        if (action === 'Grant OIL') {
          click('oil')
          fireEvent.change(screen.getByTestId('sel-oil-why'), { target: { value: 'Duty' } })
          click('oil-give')
        } else {
          if (action === 'ATCH' || action === 'OTH') click('more')
          click(`file-${action}`)
        }
        expect(done).toHaveBeenLastCalledWith(true)
        cleanup()
        const filed = INPUTS.filter(r => !ids.has(r.iid))
        if (action !== 'Grant OIL') {
          expect(filed.length).toBeGreaterThan(0)
          for (const r of filed) {
            expect(r.remarks).toBe('New')
            expect(rowDocIds(r)).toHaveLength(1)
            expect(r.till).toBe(false)
          }
        }
        const present = () => action === 'Grant OIL'
          ? dates.every(d => awardsOnDay(personId, d).some(e => e.reason === 'Duty' && e.amount === 1))
          : filed.every(row => INPUTS.some(r => r.iid === row.iid && r.remarks === 'New' && rowDocIds(r).length === 1))
        const read = () => firstTwo.map(day => {
          const r = bid(day)
          return [r.remarks, rowDocIds(r).length, r.till]
        })
        expect(present()).toBe(true)
        const saved = read()
        expect(_timelineEntries().length - count).toBe(1)
        expect(globalUndo().ok).toBe(true)
        expect(firstTwo.map(d => bid(d))).toEqual(before)
        expect(INPUTS.filter(r => !ids.has(r.iid))).toEqual([])
        for (const d of dates) expect(awardsOnDay(personId, d)).toHaveLength(0)
        expect(globalRedo().ok).toBe(true)
        expect(present()).toBe(true)
        const redone = read()
        reload()
        expect(present()).toBe(true)
        const want = [['New', 1, false], ['New', 1, false]]
        expect([saved, redone, read()]).toEqual([want, want, want])
      },
    )
  })

  /* D1341, D3249 — filling every morning closes the window. Its words also reach the afternoons,
     so one Undo must bring the old afternoons back as well as removing the mornings. */
  describe.each(['bid', 'approved leave'])('the other half holds %s', other => {
    it.each([false, true])('one Undo takes back the whole press with Auto-approve %s', approve => {
      if (other === 'bid') {
        for (const day of firstTwo) expect(setCell(personId, day, 'LL*', { remarks: 'Trip' })).toBe(true)
      } else {
        expect(placeApproved(cells(firstTwo), 'LL*', { remarks: 'Trip' }).approved).toBe(2)
      }
      const records = () => firstTwo.map(day => [...bids(day), ...leaveInputsAt(personId, day)])
      const before = structuredClone(records())
      const { done } = live(firstTwo)
      tick(approve)
      click('portion-am')
      editAll()
      const count = _timelineEntries().length
      click('OL')
      expect(done).toHaveBeenCalledWith(true)
      cleanup()
      for (const day of firstTwo) {
        const am = approve ? leaveInputAt(personId, day, '*OL') : bids(day).find(r => r.code === '*OL')
        const pm = other === 'bid' ? bids(day).find(r => r.code === 'LL*') : leaveInputAt(personId, day, 'LL*')
        expect(am).toMatchObject({ remarks: 'New', till: false })
        expect(rowDocIds(am)).toHaveLength(1)
        expect(pm).toMatchObject({ remarks: 'New', till: false })
        expect(rowDocIds(pm)).toEqual(rowDocIds(am))
      }
      expect(_timelineEntries().length - count).toBe(1)
      expect(globalUndo().ok).toBe(true)
      expect(records()).toEqual(before)
    })
  })

  it('D1339 D1341: after Refuse saves Dentist, typing Trip again saves the opening words', () => {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
    live(firstTwo)
    expect(box().value).toBe('Trip')
    type('Dentist')
    click('refuse')
    expect(screen.getByTestId('select-sheet')).toBeTruthy()
    expect(bid(dates[0]!)).toMatchObject({ state: 'refused', remarks: 'Dentist' })
    type('Trip')
    escape()
    expect(bid(dates[0]!).remarks).toBe('Trip')
  })

  it('D1339 D1341: after a partial leave press saves Dentist, typing Trip again replaces both remarks', () => {
    expect(setCell(personId, dates[1]!, 'OL', { remarks: 'Trip' })).toBe(true)
    medical()
    live(dates)
    expect(box().value).toBe('Trip')
    type('Dentist')
    tick(false)
    click('LL')
    expect(screen.getByTestId('sel-note').textContent).toContain('skipped')
    expect(bid(dates[0]!).remarks).toBe('Dentist')
    type('Trip')
    escape()
    expect(firstTwo.map(d => bid(d).remarks)).toEqual(['Trip', 'Trip'])
  })

  it('D1341: typed words go with the replacement after Refuse', () => {
    partial()
    type('Dentist')
    click('refuse')
    click('OL')
    expect(firstTwo.map(d => bid(d).remarks)).toEqual(['Dentist', 'Dentist'])
  })

  it('D3613: typing back the opening words before any save adds no Undo step', () => {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
    live(firstTwo)
    tick(false)
    type('X')
    type('Trip')
    const n = _timelineEntries().length
    escape()
    expect(_timelineEntries()).toHaveLength(n)
  })

  it('D1339: closing after Refuse has saved the words adds no Undo step', () => {
    partial()
    type('New')
    click('refuse')
    const n = _timelineEntries().length
    escape()
    expect(_timelineEntries()).toHaveLength(n)
  })

  it.each([[false, 'OL'], [true, 'LL'], [true, 'OL']] as const)(
    'D1339: a full fill with typed words adds one Undo step (Auto-approve %s, %s)', (approve, code) => {
      expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
      live(firstTwo)
      tick(approve)
      editAll()
      const n = _timelineEntries().length
      click(code)
      expect(_timelineEntries()).toHaveLength(n + 1)
    },
  )

  it('D1339: Delete adds one Undo step with no extra write of typed words', () => {
    expect(setCell(personId, dates[0]!, 'LL', { remarks: 'Trip' })).toBe(true)
    live(firstTwo)
    editAll()
    const n = _timelineEntries().length
    const clock = vi.spyOn(tapClock, 'now').mockReturnValueOnce(0).mockReturnValueOnce(600)
    click('delete')
    click('delete')
    clock.mockRestore()
    expect(_timelineEntries()).toHaveLength(n + 1)
    expect(bids(dates[0]!)).toEqual([])
  })

  it.each(['cancel', 'approve', 'refuse', 'move', 'OL', 'postin', 'postout', 'newDrag'])(
    'D1341 D3249: edited partial fill then %s, Undo, Redo and reload', route => {
      const { flushRef } = partial()
      const previous = firstTwo.map(d => bid(d).id)
      editAll()
      if (route === 'postin' || route === 'postout') {
        click('more')
        click(route)
        click(route === 'postout' ? 'po-confirm' : 'pi-confirm')
        expect(db.read(`profile:${personId}`)).toBeTruthy()
      } else if (route === 'newDrag') act(() => flushRef.current!())
      else click(route)
      cleanup()
      function check() {
        for (const day of firstTwo) {
          const row = route === 'approve' ? leaveInputAt(personId, day)! : bid(day)
          expect(row.remarks).toBe('New')
          expect(rowDocIds(row)).toHaveLength(1)
          expect(row.till).toBe(false)
        }
      }
      check()
      if (route === 'move') {
        expect(moveRecords(movableRecords(cells(firstTwo)), 5)).toBe('moved')
        expect(globalUndo().ok).toBe(true)
        check()
      }
      expect(globalUndo().ok).toBe(true)
      expect(firstTwo.map(d => bid(d).id)).toEqual(previous)
      for (const d of firstTwo) expect(bid(d).remarks).toBe('Trip')
      expect(globalRedo().ok).toBe(true)
      check()
      reload()
      check()
    },
  )
})
