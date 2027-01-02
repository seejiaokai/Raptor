// @vitest-environment jsdom
/* A CHANGE PUT BACK ON A PUBLISHED DAY LEAVES NO WAITING MARK ([INTIME-PUTBACK-MARK], 23 Dec 26). A mark means "differs
   from what was published" (his D98), so an In-time line changed and typed back must read as it did: he saw "0 pending"
   and every line of the wave still underlined. The boxes that mark themselves as they are left (ui/textedit.ts commitText)
   took the stale marks off before putting their own on; the two store-chip presses (ui/interactions.ts) never took them off.
   Through the real boxes and buttons, on the week and the board, on a wave made in the app and on the demo week.
   Second half: every other control that puts a mark on, pressed there and back (the roll-call of [INTIME-PUTBACK-MARK]).
   NOT promised, filed as [PUTBACK-EMPTY-VALUES]: a box that held nothing, typed in and cleared: the stored value differs.
   Last: the wave title picked as SC on the board, for [SC-OLD-INTIME-LINE] (engine/standby-old-lines.test.ts). */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, setSign, daySigned, dayShownPendCount, dayDelta } from '../engine/publish'
import { ensureRowIds } from '../engine/rowids'
import { ELOG } from '../engine/editlog'
import { validate, dayEvents } from '../engine/validate'
import { initStore, wireStore, weekstashStore, notify, writeSlot } from '../state/store'
import { setSession } from '../state/auth'
import { schedStore, schedPostRestore, commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { setPage, afterSchedMutate } from '../state/view'
import { commandStream } from '../command'
import { installUndo, registerUndoStore, setCutoverModules, setUndoHooks } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { applyMove } from '../engine/reorder'
import { acceptInput, unacceptInput } from '../engine/slots'
import { openScheduler, closeScheduler, addWave, cxCommit } from './board'
import { noRecordAsked } from '../testing/record-rule'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const SCHED_COLLS = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices', 'weekstash']
const DSNAP = JSON.stringify(DAYS), ISNAP = JSON.stringify(INPUTS)
const editable = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'isContentEditable')
let host: HTMLDivElement, root: Root
const WEEK = '#eWeek', BOARD = '#sbBoard'
const $ = (sel: string) => { const el = document.querySelector(sel) as HTMLElement | null; expect(el, sel).toBeTruthy(); return el! }
const wait = (ms = 15) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
const click = async (sel: string) => { await act(async () => { $(sel).click() }); await wait() }
const wave = (): any => DAYS[0].waves[0]
const jet = (): any => wave().formations[0].aircraft[0]
/* a box typed in and left, as a person does it */
const type = async (sel: string, words: string) => {
  const el = $(sel)
  await act(async () => { el.focus() })
  await act(async () => { el.textContent = words; el.dispatchEvent(new Event('input', { bubbles: true })) })
  await act(async () => { el.blur() }); await wait()
}
const sign = () => act(async () => { for (const [k, v] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(0, k, v); notify() })
const publish = async () => { await sign(); await act(async () => { commitSetDayApproved(0, true); notify() }); await sign(); await wait() }
const publishAL = async () => { await sign(); await act(async () => { expect((commitPublishALDay(0) as any).ok).toBe(true); notify() }); await sign(); await wait() }
/* every mark drawn on Monday: the waiting ones (data-alp: a changed place; the head's own "Publish AL1" has only data-aln) */
const day = (r: string) => r === WEEK ? $(`${WEEK} .day[data-day="0"]`) : $(BOARD)
const waiting = (r: string) => [...day(r).querySelectorAll('[data-alp]')].map(e => e.textContent)
const issued = (r: string) => [...day(r).querySelectorAll('[data-alc]')].map(e => `${e.getAttribute('data-alc')}|${e.getAttribute('data-alo') || ''}|${e.textContent}`)
const clean = (r: string, why: string) => {
  expect([waiting(r), Object.keys(SCHED.pending), dayShownPendCount(0), daySigned(0)], why).toEqual([[], [], 0, true])
}

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'isContentEditable', { configurable: true, get() {
    const at = (this as HTMLElement).closest('[contenteditable]')
    return !!at && at.getAttribute('contenteditable') !== 'false'
  } })
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
})
/* `made`: Monday holds one wave, made by "+ Wave" (jets with no stores, no area), else the demo week's own Monday */
const start = async (r: string, made: boolean) => {
  /* the other six days emptied, and Monday's other rows where they play no part: they only make every redraw slow */
  DAYS.slice(made ? 0 : 1).forEach((d: any) => Object.assign(d, { waves: [], dutywaves: [], sims: { amt: [], oft: [] }, ground: [], allhands: [], notes: [] }))
  ensureRowIds(DAYS as any); initStore(); wireStore(); setSession({ user: 'ad', role: 'admin' } as any); setPage('editsched')
  _resetTimeline(); installUndo(); setUndoHooks({ postRestore: schedPostRestore })
  registerUndoStore(schedStore, SCHED_COLLS); registerUndoStore(weekstashStore, ['weekstash']); setCutoverModules(['sched', 'inputs', 'plan'])
  await act(async () => { root.render(<App />) }); await wait()
  if (made) { await act(async () => { addWave(0, null) }); wave().formations[0].to = '10:00'; wave().formations[0].ld = '11:00'; wave().formations[0].cs = 'VL' }
  await act(async () => { wave().intimes = []; if (r === BOARD) openScheduler(0); notify() }); await wait()
}
beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(DSNAP)); INPUTS.length = 0; ELOG.rows.length = 0
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
})
afterEach(async () => {
  document.querySelectorAll('.stmenu').forEach(x => x.remove())
  await act(async () => { closeScheduler(); root.render(null) }); _resetTimeline()
})
afterAll(() => {
  act(() => root.unmount()); host.remove()
  if (editable) Object.defineProperty(HTMLElement.prototype, 'isContentEditable', editable); else delete (HTMLElement.prototype as any).isContentEditable
  DAYS.splice(0, DAYS.length, ...JSON.parse(DSNAP)); INPUTS.splice(0, INPUTS.length, ...JSON.parse(ISNAP))
})

const LINE = (r: string, i = 0) => `${r} [data-itline="0|0|${i}"]`
const ADD = (r: string) => `${r} [data-itadd="0|0"]`
const A = '09:00 IN TIME', B = '09:30 IN TIME'
const addLine = async (r: string, words: string) => { await click(ADD(r)); await type(LINE(r, wave().intimes.length - 1), words) }

for (const [where, r] of [['Edit Schedule', WEEK], ['the Scheduler Board', BOARD]] as const) for (const made of [true, false]) describe(`${where}, ${made ? 'a wave made in the app' : 'the demo week'}`, () => {
  const UNDO = r === WEEK ? '#undoBtn' : '#sbUndo', REDO = r === WEEK ? '#redoBtn' : '#sbRedo'
  /* each box as it was published with words of its own typed in it */
  const boxes: Array<[string, () => string, string, string]> = [
    ['an In-time line', () => LINE(r), A, B],
    ['a jet\'s Config box', () => `${r} [data-bombs="0.0.0.0"]`, '2 X GBU-12', '4 X MK-82'],
    ['a formation\'s area', () => `${r} [data-area="0.0.0"]`, 'NORTH-A', 'EAST-B'],
    ['its area time', () => `${r} [data-atime="0.0.0"]`, '1001-1102', '1003-1104'],
  ]
  const dress = async () => { await addLine(r, A); for (const [, sel, a] of boxes.slice(1)) await type(sel(), a) }

  it('each of the four boxes changed and typed back: no mark, "0 pending", the four names stand', async () => {
    await start(r, made); await dress(); await publish(); clean(r, 'the premise: as published')
    for (const [name, sel, a, b] of boxes) {
      await type(sel(), b)
      expect(waiting(r).length, `the premise: ${name} changed waits`).toBeGreaterThan(0)
      expect([dayShownPendCount(0), daySigned(0)], name).toEqual([1, false])
      await type(sel(), a); expect.soft([waiting(r), Object.keys(SCHED.pending), dayShownPendCount(0), daySigned(0)], `${name} typed back`).toEqual([[], [], 0, true])
      SCHED.pending = {}
    }
  }, 60_000)   // the two longest: the board drawn some thirty times each, 21 s on a slow GitHub machine (23 Dec 26)
  it('changed and put back after AL1: AL1\'s colour comes back; the Original\'s words typed instead wait for AL2', async () => {
    await start(r, made); await dress(); await publish()
    for (const [, sel, , b] of boxes) await type(sel(), b)
    await publishAL(); const was = issued(r)
    expect(was.length, 'the premise: AL1 is drawn').toBeGreaterThanOrEqual(4)
    for (const [name, sel, a, b] of boxes) {
      await type(sel(), a)
      expect(waiting(r).length, `${name}: the Original's words differ from AL1`).toBeGreaterThan(0)
      await type(sel(), b); clean(r, `${name} typed back to AL1's words`)
      expect(issued(r), name).toEqual(was)
    }
  }, 60_000)
  it('two lines changed, one put back: only the other is marked', async () => {
    await start(r, made); await addLine(r, A); await addLine(r, '10:00 WX'); await publish()
    await type(LINE(r, 0), B); await type(LINE(r, 1), '10:30 WX')
    expect(waiting(r)).toEqual([B, '10:30 WX'])
    await type(LINE(r, 0), A)
    expect([waiting(r), dayShownPendCount(0)]).toEqual([['10:30 WX'], 1])
  })
  it('a line cleared, then typed again: no mark', async () => {
    await start(r, made); await addLine(r, A); await publish()
    await type(LINE(r), '')
    expect([wave().intimes, dayShownPendCount(0)]).toEqual([[], 1])
    await addLine(r, A); expect(wave().intimes).toEqual([A]); clean(r, 'typed again')
  })
  it('Undo and Redo take back one change with its mark, one press each', async () => {
    await start(r, made); await addLine(r, A); await publish()
    await type(LINE(r), B); await type(LINE(r), A)
    await click(UNDO); expect([wave().intimes, waiting(r), dayShownPendCount(0)], 'the put-back undone').toEqual([[B], [B], 1])
    await click(UNDO); expect(wave().intimes).toEqual([A]); expect(waiting(r)).toEqual([])
    await click(REDO); expect([wave().intimes, waiting(r)]).toEqual([[B], [B]])
    await click(REDO); expect(wave().intimes).toEqual([A]); expect(waiting(r)).toEqual([])
  })
  it('one saved step for each, and both lines in the change history', async () => {
    await start(r, made); await addLine(r, A); await publish()
    const n = commandStream().length, rows = ELOG.rows.length
    await type(LINE(r), B); await type(LINE(r), A); await wait(60)
    expect(commandStream().slice(n).map((e: any) => e.type)).toEqual(['sched.text', 'sched.text'])
    expect(ELOG.rows.slice(rows).filter(x => x.key).map(x => [x.from, x.to])).toEqual([[A, B], [B, A]])
  })

  const CHIP = `${r} [data-store="0.0.0.0.tk2"]`, MENU = `${r} [data-stcfg="0.0.0.0"]`
  it('a store chip published on, taken off and put on: no mark, from the chip and from the list', async () => {
    await start(r, made); await click(MENU)
    if (!jet().opts.tk2) await click('.stmenu [data-cfg="tk2"]')
    document.querySelectorAll('.stmenu').forEach(x => x.remove())
    await publish(); clean(r, 'the premise')
    await click(CHIP); expect([jet().opts.tk2, dayShownPendCount(0)], 'off by its own press').toEqual([false, 1])
    await click(MENU); await click('.stmenu [data-cfg="tk2"]'); clean(r, 'on again from the list')
    await click('.stmenu [data-cfg="tk2"]'); expect(dayShownPendCount(0), 'off from the list').toBe(1)
    await click('.stmenu [data-cfg="tk2"]'); clean(r, 'on again from the list, twice')
  })
  it('two chips put on by an older press, the last one taken off by its own press: no mark', async () => {
    await start(r, made); jet().opts = { tk2: true, nav: false }; await act(async () => { notify() }); await publish()
    await click(MENU); await click('.stmenu [data-cfg="nav"]'); expect(dayShownPendCount(0)).toBe(1)
    await click(`${r} [data-store="0.0.0.0.nav"]`); clean(r, 'nav off again')
  })
})

/* THE OTHER CONTROLS THAT PUT A MARK ON, there and back. Each marks first and clears after its write already; a control
   that loses that order fails here. */
describe('the other marks, pressed there and back on the board', () => {
  const press = (sel: string) => async () => { await click(`#schedBoard ${sel}`) }
  const cx = (sel: string) => [async () => { await press(sel)(); await act(async () => { cxCommit(true, 'WX') }); await wait() },
    async () => { await press(sel)(); await act(async () => { cxCommit(false, '') }); await wait() }] as const
  const field = (key: string, a: string, b: string) => {
    const put = (v: string) => async () => { const f = $(`${BOARD} [data-bfld="${key}"]`) as HTMLInputElement; await act(async () => { f.focus(); f.value = v; f.dispatchEvent(new Event('change', { bubbles: true })) }); await act(async () => { f.blur() }); await wait() }
    return [put(b), put(a)] as const
  }
  const twice = (sel: string) => [press(sel), press(sel)] as const
  const cases: Array<[string, readonly [() => Promise<void>, () => Promise<void>]]> = [
    ['a jet\'s red box', twice('[data-lflag="0.0.0.0"]')],
    ['a programme item\'s red box', twice('[data-pflag="0.0"]')],
    ['a programme item\'s info only', twice('[data-pinfo="0.0"]')],
    ['a duty\'s red box', twice('[data-drflag="0.0.0"]')],
    ['a sim\'s red box', twice('[data-srflag="0.oft.0"]')],
    ['a ground item\'s red box', twice('[data-grflag="0.0"]')],
    ['a ground item\'s info only', twice('[data-grinfo="0.0"]')],
    ['a jet cancelled and restored', cx('[data-lcx="0.0.0.0"]')],
    ['a programme item cancelled and restored', cx('[data-pcx="0.0"]')],
    ['a duty cancelled and restored', cx('[data-drcx="0.0.0"]')],
    ['a sim cancelled and restored', cx('[data-srcx="0.oft.0"]')],
    ['a ground item cancelled and restored', cx('[data-grcx="0.0"]')],
    ['a mission typed', field('ff:0.0.0.msn', 'BFM', 'ACM')],
    ['a take-off typed', field('ff:0.0.0.to', '12:40', '12:50')],
    ['a man off his seat and back', [async () => { await act(async () => { writeSlot('0.0.0.0.p', '') }); await wait() }, async () => { await act(async () => { writeSlot('0.0.0.0.p', MAN) }); await wait() }]],
  ]
  let MAN = ''
  it.each(cases)('%s', async (_name, [there, back]) => {
    await start(BOARD, false)
    const d: any = DAYS[0]; wave().formations[0].msn = 'BFM'; wave().formations[0].to = '12:40'; MAN = jet().p
    if (!d.allhands.length) d.allhands.push({ prog: 'BRIEF', str: '08:00', end: '08:30' })
    if (!d.ground.some((g: any) => !g.src)) d.ground.unshift({ prog: 'MTG', str: '08:00', end: '09:00', who: 'yeti' })
    expect(MAN).toBeTruthy(); ensureRowIds(DAYS as any); await act(async () => { notify() }); await wait(); await publish(); clean(BOARD, 'the premise')
    await there(); expect(Object.keys(SCHED.pending).length, 'the change is marked').toBeGreaterThan(0)
    await back(); clean(BOARD, 'put back')
  })

  it('"+ In-time" and its ✕', async () => {
    await start(BOARD, true); await addLine(BOARD, A); await publish()
    await click(ADD(BOARD)); expect(dayShownPendCount(0)).toBe(1)
    await click(`${BOARD} [data-itdel="0|0|1"]`); clean(BOARD, 'the new line taken away')
  })
  it('an In-time line dragged down and up again; Auto sort and a drag back', async () => {
    await start(BOARD, true); await addLine(BOARD, '10:00 WX'); await addLine(BOARD, A); await publish()
    const drag = async (a: number, b: number) => { await act(async () => { expect(applyMove(`mv:it.0.0.${a}`, `mv:it.0.0.${b}`)).toBe(true); afterSchedMutate(); notify() }); await wait() }
    await drag(0, 1); expect(dayShownPendCount(0)).toBe(1); await drag(1, 0); clean(BOARD, 'dragged back')
    await click(`${BOARD} [data-sortsec="w.0.0"]`); expect([wave().intimes[0], dayShownPendCount(0)]).toEqual([A, 1])
    await drag(0, 1); clean(BOARD, 'the sort dragged back')
  })
  const title = async (v: string) => { const s = $(`${BOARD} [data-wsel="0.0"]`) as HTMLSelectElement; await act(async () => { s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })) }); await wait() }
  it('a wave\'s title picked as SC and back; SC\'s crew rest no longer reads its old line', async () => {
    await start(BOARD, true); await addLine(BOARD, '06:00 IN TIME')
    await act(async () => { jet().p = 'bane'; notify() }); await publish()
    const report = () => { validate(); return dayEvents(0, 'bane')[0].report }
    expect(report()).toBe(360)
    await title('SC'); expect([wave().standalone, wave().intimes, dayShownPendCount(0)]).toEqual([true, ['06:00 IN TIME'], 1])
    expect(report(), 'its START').toBe(600)
    const drawn = () => [...document.querySelectorAll(`${BOARD} .intimes, ${WEEK} .intimes`)].filter(b => b.getAttribute('data-warnkey') === 'it:0.0').length
    expect(drawn(), 'D4425: hidden on both pages').toBe(0)
    await title('1st wave'); expect(drawn(), 'back with the flying title').toBeGreaterThan(0); clean(BOARD, 'the old title back'); expect(report()).toBe(360)
  })
  it('"+ Line" and its ✕', async () => {
    await start(BOARD, true); await publish(); const n = wave().formations.length
    await click(`${BOARD} [data-gline="0.0"]`); expect([wave().formations.length, dayShownPendCount(0)]).toEqual([n + 1, 1])
    await click(`${BOARD} [data-ldel="0.0.${n}.0"]`); clean(BOARD, 'the new line taken away')
  })
  it('a take-off moved above its brief, which takes the brief away: both typed back', async () => {
    await start(BOARD, true); await act(async () => { wave().formations[0].br = '09:00'; notify() }); await publish()
    const put = field('ff:0.0.0.to', '10:00', '08:00'), br = field('ff:0.0.0.br', '09:00', '')
    await put[0](); expect(wave().formations[0].br).toBe('')
    await put[1](); await br[1](); clean(BOARD, 'both back')
  })
  it('an issued duty row dragged down and up again: nothing waits and no place is drawn; only its inert move key stays', async () => {
    await start(BOARD, false); await publish()
    const drag = async (a: number, b: number) => { noRecordAsked("the row is moved by the engine's own call: a drag writes its line (ui/rowdrag.ts)"); await act(async () => { expect(applyMove(`mv:d.0.0.${a}`, `mv:d.0.0.${b}`)).toBe(true); afterSchedMutate(); notify() }); await wait() }
    await drag(0, 1); await drag(1, 0)
    expect([waiting(BOARD), dayShownPendCount(0), daySigned(0)]).toEqual([[], 0, true])
    expect(Object.keys(SCHED.pending).every(k => k.startsWith('mov:'))).toBe(true)
  })
  it('an input\'s row rejected and accepted again', async () => {
    const inp = JSON.parse(ISNAP).find((x: any) => x.type === 'Meeting' && x.date === 'Jul 13'); INPUTS.push(inp)
    await start(BOARD, false)
    const press = async (fn: () => boolean) => { await act(async () => { expect(fn()).toBe(true); afterSchedMutate(); notify() }); await wait() }
    const live = () => INPUTS.find((x: any) => x.iid === inp.iid)
    if (live().acc !== 'g') await press(() => acceptInput(0, live(), 'g'))
    await publish(); clean(BOARD, 'the premise')
    await press(() => unacceptInput(0, live())); expect(dayShownPendCount(0)).toBe(1)
    await press(() => acceptInput(0, live(), 'g')); expect([waiting(BOARD), dayShownPendCount(0), daySigned(0)]).toEqual([[], 0, true])
    expect(Object.keys(SCHED.pending).every(k => k.startsWith('del:')), 'only the inert removal key stays').toBe(true)
  })
  it('a MAIN / SPARE badge and a Flies tick', async () => {
    await start(BOARD, true); await act(async () => { DAYS[0].waves.length = 0; addWave(0, 'sc') }); await publish()
    for (const sel of ['[data-sarole="0.0.0.0"]', '[data-safly="0.0.0.0"]']) {
      await click(`${BOARD} ${sel}`); expect(Object.keys(SCHED.pending).length, sel).toBe(1)
      await click(`${BOARD} ${sel}`); clean(BOARD, sel)
    }
  })
  it('the Traffic window: a row added and taken away, a line typed and typed back', async () => {
    await start(BOARD, true); await act(async () => { wave().traffic = ['1 X TRANSPORT']; notify() }); await publish()
    await click(`${BOARD} [data-air="0|0"]`)
    const box = (i: number) => $(`#airBody [data-airi="${i}"]`) as HTMLInputElement
    await click('#airAdd'); expect(dayShownPendCount(0)).toBe(1)
    await click('#airBody [data-airdel="1"]'); clean(BOARD, 'the row taken away')
    const put = async (v: string) => { const b = box(0); await act(async () => { b.focus() }); await act(async () => { b.value = v; b.dispatchEvent(new Event('input', { bubbles: true })) }); await act(async () => { b.blur() }); await wait() }
    await put('2 X TRANSPORT'); expect(dayShownPendCount(0)).toBe(1)
    await put('1 X TRANSPORT'); clean(BOARD, 'typed back')
    await click('#airDone')
  })
  it('the week\'s own text box: a mission typed and typed back', async () => {
    await start(WEEK, true); await publish(); const M = `${WEEK} [data-txt="ff:0.0.0.msn"]`
    await type(M, 'ACM'); expect(dayShownPendCount(0)).toBe(1)
    await type(M, ''); expect(dayDelta(0)).toEqual([]); clean(WEEK, 'typed back')
  })
})
