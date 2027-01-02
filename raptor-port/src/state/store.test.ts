/* Phase-3 store tests — the tfin assertions that cover undo/redo, the one
   write path, and pending/changes/AL issue/unpublish/shiftKeys, re-driven
   through the store instead of the reference's buttons. */
import { beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, signOf, dayApproved, setDayApproved, publishALDay, daySnapOf } from '../engine/publish'
import { HOOKS } from '../engine/hooks'
import { slotVal, txtGet } from '../engine/slots'
import { shiftKeys } from '../engine/keys'
import { moveDutyRow, applyMove, sortDutyBlock } from '../engine/reorder'
import { validate, WARN, officialWarn, officialRaw } from '../engine/validate'
import { dayIssuedHTML } from '../ui/html'
import { initStore, subscribe, getVersion, writeSlot, writeFill, writeText, writeDelete, writeInputs, undo, redo, HIST, moveSection, moveSectionTo } from './store'
import { secOrder } from '../engine/order'
import { armSlot, disarmSlot, armedKey, placeArmed, selectPerson, SELID, ARM } from './view'
import * as view from './view'
import { setSession } from './auth'
import { histInit } from './history'
import { ridKey } from '../engine/rowids'
import { noRecordAsked } from '../testing/record-rule'


const rk = (k: string) => ridKey(k, DAYS)
const DSNAP = JSON.stringify(DAYS)
const ISNAP = JSON.stringify(INPUTS)
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }

beforeEach(() => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}
  setSession({ user: 'a', role: 'admin' })
  view.selDrop(); view.armDrop(); view.DPREV.clear()
  initStore()
})

describe('the one write path (tfin M / P2, through the store)', () => {
  it('a write goes through setSlotVal, records its key, and revalidates', () => {
    const key = '0.0.0.0.p'
    const before = slotVal(key)
    writeSlot(key, 'casper')
    expect(slotVal(key)).toBe('casper')
    expect(SCHED.pending[rk(key)]).toBe(1)
    /* revalidated: WARN reflects the new body in the seat */
    expect(WARN.all.length).toBeGreaterThan(0)
    writeSlot(key, before)
  })

  it('a no-op assignment is not an edit — no mark, no undo step, no repaint', () => {
    const key = '0.0.0.0.p'
    const v = slotVal(key)
    const steps = HIST.stack.length, ver = getVersion()
    writeSlot(key, v)
    expect(SCHED.pending[key]).toBeUndefined()
    expect(HIST.stack.length).toBe(steps)
    expect(getVersion()).toBe(ver)
  })

  it('writeText commits through txtSet and reports whether the model moved', () => {
    expect(writeText('fr:0.0.0.0', '  NEW   REMARK ')).toBe(true)
    expect(txtGet('fr:0.0.0.0')).toBe('NEW REMARK')
    const steps = HIST.stack.length
    expect(writeText('fr:0.0.0.0', 'NEW REMARK')).toBe(false)   // unchanged — no step
    expect(HIST.stack.length).toBe(steps)
  })

  it('writeFill appends through fillSlot', () => {
    writeFill('g:0.0.+', 'casper')
    expect(SCHED.pending[rk('g:0.0.x0')] || SCHED.pending[rk('g:0.0')]).toBe(1)
  })

  it('every write notifies subscribers', () => {
    let n = 0
    const off = subscribe(() => n++)
    writeSlot('d:0.0.0', 'casper')
    expect(n).toBeGreaterThan(0)
    off()
  })
})

describe('undo / redo (tfin, through the store)', () => {
  it('undo restores slot, redo reapplies slot', () => {
    const key = '0.0.0.0.p'
    const before = slotVal(key)
    writeSlot(key, 'casper')
    undo()
    expect(slotVal(key)).toBe(before)
    redo()
    expect(slotVal(key)).toBe('casper')
    undo()
  })

  it('undo unpublishes the day, redo re-publishes the day (publishing is its own undo step)', () => {
    sign(0)
    setDayApproved(0, true)
    expect(dayApproved(0)).toBe(true)
    undo()
    expect(dayApproved(0)).toBe(false)
    redo()
    expect(dayApproved(0)).toBe(true)
  })

  it('version snapshots ride the undo stack, and a dead preview is pruned', () => {
    sign(0)
    setDayApproved(0, true)
    /* the Original's immutable verId (Phase 2) — captured before the undo that
       removes SCHED.orig, so it can still be looked up after */
    const ov = SCHED.orig[0].id
    expect(daySnapOf(0, ov)).toBeTruthy()
    /* previewing the Original, then undoing past its publish: the snapshot is
       gone, so the preview must not survive to render a ghost */
    view.setDayPreview(0, ov)
    undo()
    expect(daySnapOf(0, ov)).toBeNull()
    expect(view.DPREV.has(0)).toBe(false)
    redo()
    expect(daySnapOf(0, ov)).toBeTruthy()
  })

  it('personal inputs join the undo stack', () => {
    const n = INPUTS.length
    writeInputs(() => INPUTS.push({ person: 'pike', date: 'Jul 13', allday: true, type: 'LL', remarks: '', mod: '' }))
    expect(INPUTS.length).toBe(n + 1)
    undo()
    expect(INPUTS.length).toBe(n)
  })

  it('undo puts down an armed slot', () => {
    writeSlot('0.0.0.0.p', 'casper')          // a step to undo
    armSlot('0.0.0.0.w')
    expect(armedKey()).toBe('0.0.0.0.w')
    undo()
    expect(armedKey()).toBe('')
  })

  it('the stack is capped and undo past the floor is refused', () => {
    const key = 'dn:0.0'
    const steps = HIST.stack.length
    undo()                                     // at the baseline already
    expect(HIST.stack.length).toBe(steps)
    expect(HIST.ix).toBe(steps - 1)
    void key
  })
})

describe('deletes through the store (tfin B48/P2)', () => {
  it('a delete does not re-mark the address it just deleted', () => {
    DAYS[0].notes = ['A', 'B', 'C']
    SCHED.pending = {}; SCHED.changes = { 'dn:0.2': 1 }
    /* Phase 2: an issued AL's frozen snap.c is IMMUTABLE (never renumbered by a
       later delete), so the "must not still name dn:0.2" check is scoped to the
       LIVE book — pending + changes — which is where a re-mark would show. */
    writeDelete(() => { DAYS[0].notes.splice(1, 1); shiftKeys('dn:0.', 0, 1) }, 0, 'note')
    const live = Object.keys(SCHED.pending).concat(Object.keys(SCHED.changes))
    expect(live.filter(k => k === 'dn:0.2')).toEqual([])       // renumbered, not re-marked
    expect(SCHED.changes['dn:0.1']).toBe(1)
    expect(Object.keys(SCHED.pending)).toEqual([expect.stringMatching(/^del:0\.\d+\.note$/)])
  })

  it('undo restores the removed row and drops its tombstone in one step', () => {
    sign(0); setDayApproved(0, true)
    const before = DAYS[0].notes.slice()
    noRecordAsked("a row taken out by the store call alone: the board writes its line (ui/board.ts)"); writeDelete(() => { DAYS[0].notes.splice(0, 1); shiftKeys('dn:0.', 0, 0) }, 0, 'note')
    expect(Object.keys(SCHED.pending)).toEqual([expect.stringMatching(/^del:0\.\d+\.note$/)])
    undo()
    expect(DAYS[0].notes).toEqual(before)
    expect(Object.keys(SCHED.pending)).toEqual([])
  })

  it('a stale armed slot is put down when its row goes', () => {
    armSlot('0.1.0.0.p')                       // wave 1, formation 0
    expect(armedKey()).toBe('0.1.0.0.p')
    writeDelete(() => { DAYS[0].waves.splice(1, 1) })
    expect(armedKey()).toBe('')
  })

  it('deleting a puck while its person is selected un-clicks everybody', () => {
    const key = '0.0.0.0.p'
    const id = slotVal(key)
    expect(id).toBeTruthy()
    selectPerson(id)
    expect(view.SELID).toBe(id)
    writeSlot(key, '')
    expect(view.SELID).toBe(null)
    writeSlot(key, id)
  })

  it('a second click on the same puck reverses the first', () => {
    selectPerson('bane')
    expect(view.SELID).toBe('bane')
    selectPerson('bane')
    expect(view.SELID).toBe(null)
  })
})

describe('arm and plant, model half (tfin U, through the store)', () => {
  it('tapping the same slot twice disarms it', () => {
    writeSlot('0.0.0.0.p', '')
    armSlot('0.0.0.0.p')
    expect(armedKey()).toBe('0.0.0.0.p')
    armSlot('0.0.0.0.p')
    expect(armedKey()).toBe('')
  })

  it('a darkened name plants anyway, and its reason arrives as the warn toast (owner, 13 Aug 26)', () => {
    writeSlot('0.0.0.0.p', '')
    armSlot('0.0.0.0.p')
    const said: any[] = []
    const t0 = HOOKS.toast
    HOOKS.toast = (m: any, k?: any) => { said.push([String(m), k]) }
    try {
      const wso = 'wolf'                        // a WSO on a front seat
      expect(placeArmed(wso)).toBe(true)
      expect(slotVal('0.0.0.0.p')).toBe('wolf')
      expect(armedKey()).toBe('')               // planting puts the slot down
      /* since the drop delta (5 Sep 26) the voice is the validator's own —
         the QUAL breach the plant just raised, in red — with slotBar's
         "front seat" reason as the fallback when nothing new was raised */
      const warn = said.find(([, k]) => k === 'warn' || k === 'hard')
      expect(warn && /front seat|cannot fly FCP/.test(warn[0]), String(said)).toBeTruthy()
    } finally { HOOKS.toast = t0 }
    writeSlot('0.0.0.0.p', '')
  })

  /* [CROWD-SWAP-SAYS-BUSY] W3's walk (26 Sep 26): the question after an append is asked of the PLACE the fill landed
     on (slots.ts lastFilled), so an ordinary add to a crowd toasts "planned" and a second copy of the same man is named */
  /* D271 (27 Sep 26, "Q1 refused"): the same man again is REFUSED — nothing written, the seat stays armed — where it
     used to plant a second copy and warn ("everything plants, warning after", 13 Aug 26, narrowed for this case) */
  it('an armed crowd: an ordinary add is "planned", the same man again is refused with the reason and nothing written', () => {
    const said: any[] = []
    const t0 = HOOKS.toast
    HOOKS.toast = (m: any, k?: any) => { said.push([String(m), k]) }
    try {
      armSlot('a:0.2.+')
      expect(placeArmed('boosh')).toBe(true)
      expect(said.at(-1)![0], 'a plain add').toMatch(/planned$/)
      const row = JSON.stringify(DAYS[0].allhands[2])
      armSlot('a:0.2.+')
      expect(placeArmed('boosh'), 'refused').toBe(false)
      expect(said.at(-1), 'and says why').toEqual(['Havoc — already on FLIGHT SAFETY STAND-DOWN 08:30–09:00 · not added twice', 'warn'])
      expect(JSON.stringify(DAYS[0].allhands[2]), 'the crowd keeps its one Havoc').toBe(row)
      expect(armedKey(), 'the "+ add" stays armed for the next man').toBe('a:0.2.+')
    } finally { HOOKS.toast = t0; disarmSlot() }
  })

  it("re-planting the seat's own occupant refuses instead of toasting planned", () => {
    writeSlot('0.0.0.0.p', 'casper')
    armSlot('0.0.0.0.p')
    expect(placeArmed('casper')).toBe(false)
    expect(slotVal('0.0.0.0.p')).toBe('casper')
    expect(armedKey()).toBe('0.0.0.0.p')        // the arm survives the no-op
    disarmSlot()
    writeSlot('0.0.0.0.p', '')
  })

  it('a name still showing plants on the first tap, and planting puts the slot down', () => {
    writeSlot('0.0.0.0.p', '')
    armSlot('0.0.0.0.p')
    expect(placeArmed('casper')).toBe(true)
    expect(slotVal('0.0.0.0.p')).toBe('casper')
    expect(armedKey()).toBe('')
  })

  it('a member cannot arm anything', () => {
    setSession({ user: 'user', role: 'main' })
    armSlot('0.0.0.0.p')
    expect(armedKey()).toBe('')
  })

  it('changing the board day disarms a slot on another day', () => {
    setSession({ user: 'a', role: 'admin' })
    writeSlot('0.0.0.0.p', '')
    armSlot('0.0.0.0.p')
    view.setBoardDay(2)
    expect(armedKey()).toBe('')
  })
})

/* finding #5 (whole-branch review, 9 Aug 26): the stale-arm guard checked
   only whether the armed address still EXISTS — armTargetExists — and a
   reorder never changes a list's length, so the guard always passed while
   the address now named a different row. Proven live: arm the first duty
   slot, drag it down, tap a name — it lands on the row that moved INTO that
   index, with a success toast and the amendment mark on the wrong key. The
   fix reuses the same blanket reflex the undo path (interactions.ts) and the
   board's day-tab switch (setBoardDay, above) already apply: disarm
   whenever a reorder touches the DAY the armed slot is on, not only when the
   address stops resolving at all. */
describe('a reorder disarms a stale-armed slot, not just a deleted one (finding #5)', () => {
  it('moving a duty row disarms a slot armed in that same block', () => {
    const rows = DAYS[0].dutywaves[0].rows
    if (rows.length < 2) rows.push({ role: 'TEST', id: '', str: '0800', end: '1700' })
    armSlot('d:0.0.0')
    expect(armedKey()).toBe('d:0.0.0')
    expect(moveDutyRow(0, 0, 0, 1)).toBe(true)
    view.afterSchedMutate()
    /* the OLD guard: armTargetExists('d:0.0.0') is still true (SOME row sits
       at index 0 now — just not the one that was armed), so a bare
       existence check cannot see this at all. */
    expect(armedKey()).toBe('')
  })

  it('a row reorder (the drag gesture, same applyMove path) disarms it too', () => {
    const rows = DAYS[0].dutywaves[0].rows
    if (rows.length < 2) rows.push({ role: 'TEST', id: '', str: '0800', end: '1700' })
    armSlot('d:0.0.0')
    expect(applyMove('mv:d.0.0.0', 'mv:d.0.0.1')).toBe(true)
    view.afterSchedMutate()
    expect(armedKey()).toBe('')
  })

  it('Auto sort on a duty block disarms a slot armed in it', () => {
    /* out of TIME order since 10 Aug 26 — the sort key is the start time now,
       not the role rank, so the fixture has to differ on the times */
    DAYS[0].dutywaves[0].rows = [
      { role: 'RUNNER', id: '', str: '1700', end: '2100' },
      { role: 'SDO', id: '', str: '0800', end: '1700' },
    ]
    armSlot('d:0.0.0')                              // armed on the LATE row, listed first
    expect(sortDutyBlock(0, 0)).toBe(true)           // sorts the 0800 row to the top
    view.afterSchedMutate()
    expect(armedKey()).toBe('')
  })
})

describe('AL flow through the store (tfin B49)', () => {
  /* Phase 2: publishing an AL is the one supported way to change a published
     day; unpublishing an AL is gone (undo-across-publish is Phase 3), so this
     drives the edit → pending → publishALDay → issued path only. */
  it('an edit on a published day becomes pending, then publishes as an AL', () => {
    sign(0); setDayApproved(0, true)
    const key = 'd:0.0.0'
    const before = slotVal(key)
    writeSlot(key, before === 'casper' ? 'vinci' : 'casper')
    expect(SCHED.pending[rk(key)]).toBe(1)
    sign(0)
    publishALDay(0)
    expect(SCHED.changes[rk(key)]).toBe(1)
    expect(SCHED.pending[rk(key)]).toBeUndefined()
  })
})

/* [CRP-FLAG] (the plan's §14 extra case): undoing past an AL's publish puts the day back to waiting — the issued face is
   the version before it again, and its warnings with it; redo publishes it again and the two documents are one */
describe('an undo past a publish updates the issued face and its warnings', () => {
  it('a double booking published in AL1: undo takes it off the issued face and its warnings, redo puts it back', () => {
    sign(0); setDayApproved(0, true)                         // the Original, clean
    const A = '0.0.0.0.p', B = '0.0.0.1.p', man = slotVal(B)
    expect(man, 'the second jet has a pilot (or this test proves nothing)').toBeTruthy()
    /* the warnings that name him on Monday, as code and words — a new one is the double booking */
    const sigs = (b: any) => new Set<string>((b.all || []).filter((x: any) => x.di === 0 && (x.who || []).includes(man)).map((x: any) => x.code + '|' + x.msg))
    validate()
    const base = sigs(WARN), busy = (b: any) => [...sigs(b)].some(k => !base.has(k))
    const onFace = () => (dayIssuedHTML(0).match(new RegExp('data-person="' + man + '"', 'g')) || []).length
    const n0 = onFace()
    expect(busy(officialWarn()), 'the issued Original does not double-book him').toBe(false)
    writeSlot(A, man)                                        // his second seat at the same time: a working change
    validate()
    expect(busy(WARN), 'the desk copy double-books him').toBe(true)
    expect(busy(officialWarn()), 'the issued face does not, until it goes out').toBe(false)
    sign(0); publishALDay(0)                                 // AL1 out
    validate()
    expect(officialRaw(), 'published: one document again').toBe(WARN)
    expect(busy(officialWarn())).toBe(true)
    expect(onFace(), 'the issued face draws him in both jets').toBeGreaterThan(n0)
    undo()                                                   // back past AL1's publish
    validate()
    expect(dayApproved(0), 'the day is still published (the Original)').toBe(true)
    expect(slotVal(A), 'the desk copy keeps the change, waiting again').toBe(man)
    expect(officialRaw(), 'two documents again').not.toBe(WARN)
    expect(busy(officialWarn()), 'the issued face is the Original again: no double booking').toBe(false)
    expect(onFace(), 'and draws him once').toBe(n0)
    expect(busy(WARN), 'the desk copy still has it').toBe(true)
    redo()
    validate()
    expect(officialRaw(), 'redone: one document').toBe(WARN)
    expect(busy(officialWarn())).toBe(true)
  })
})

describe('store bookkeeping', () => {
  it('initStore validates and takes the baseline snapshot', () => {
    histInit()
    expect(HIST.stack.length).toBe(1)
    expect(HIST.ix).toBe(0)
    validate()
    expect(WARN.byDay.length).toBe(DAYS.length)
  })

  it('ARM state is exposed for the UI', () => {
    expect(ARM).toBe(null)
    expect(SELID).toBe(null)
  })
})

describe('moveSection — the section display order (owner, 29 Aug 26)', () => {
  it('re-orders a day and is undoable in one step, marking nothing pending', () => {
    expect(secOrder(DAYS[0])).toEqual(['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
    moveSection(0, 'ground', -1)
    expect(secOrder(DAYS[0])).toEqual(['notes', 'prog', 'waves', 'duty', 'ground', 'sims', 'inputs', 'avail', 'sans', 'unav'])
    /* layout, not an amendment — no pending mark, no AL, no changes entry */
    expect(Object.keys(SCHED.pending)).toEqual([])
    expect(Object.keys(SCHED.changes)).toEqual([])
    undo()
    expect(secOrder(DAYS[0]), 'undo restores the previous order in one step').toEqual(['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
  })

  it('is refused off the write path for a non-admin (role gate, not just the UI)', () => {
    setSession({ user: 'u', role: 'member' })
    moveSection(0, 'ground', -1)
    expect(DAYS[0].secOrder, 'a member cannot re-order the schedule').toBeUndefined()
    setSession({ user: 'a', role: 'admin' })
  })

  it('moveSectionTo drags one section to where another sits, spanning several positions, undoable in one step (AM21b)', () => {
    expect(secOrder(DAYS[0])).toEqual(['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
    /* drop 'ground' onto 'prog' (first) — a multi-position move the ±1
       nudge could not do in one gesture */
    moveSectionTo(0, 'ground', 'prog')
    expect(secOrder(DAYS[0])).toEqual(['notes', 'ground', 'prog', 'waves', 'duty', 'sims', 'inputs', 'avail', 'sans', 'unav'])
    expect(Object.keys(SCHED.pending)).toEqual([])   // display, not an amendment
    expect(Object.keys(SCHED.changes)).toEqual([])
    undo()
    expect(secOrder(DAYS[0])).toEqual(['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
  })

  it('moveSectionTo is refused off the write path for a non-admin', () => {
    setSession({ user: 'u', role: 'member' })
    moveSectionTo(0, 'ground', 'prog')
    expect(DAYS[0].secOrder).toBeUndefined()
    setSession({ user: 'a', role: 'admin' })
  })
})
