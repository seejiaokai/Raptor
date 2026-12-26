// @vitest-environment jsdom
/* HOW A LINE OF THE HISTORY IS READ (D167, D168, D263; round 15, 23 Dec 26): one line may name days that several inputs hold,
   and days with a gap between them, so no reader may take its first input for "the line's input" or its outer edge for "the
   line's days". Each case is a thing a person does, read back through the reader he sees it in. */
import { describe, expect, it, vi } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, elogLoad, elogWeekRows, lineRuns, logAction, rowTouches, weekDates, type ELogRow } from '../engine/editlog'
import { DAYS } from '../engine/data'
import { store } from '../engine/hooks'
import { INPUTS, holds } from '../engine/inputs'
import { dayApproved, signOf } from '../engine/publish'
import { lineInputOn } from '../engine/lineinput'
import { clearCells, placeApproved, setBidStates } from '../leavewar/state/store'
import { personLeave } from '../leavewar/ui/personleave'
import { pressWithWords, saveWordsAlone } from '../leavewar/ui/wordskeeper'
import { jumpOf } from '../ui/changesjump'
import { byItem, entriesOf, linesFor } from '../ui/changesmodel'
import { refreshHistDots, storyOf } from '../ui/histbubble'
import { commitInput, draftOf, setLeaveRemarks } from '../ui/inputedit'
import { pendListHTML } from '../ui/pendlist'
import { globalRedo, globalUndo } from '../undo'
import { commitSchedVoid, commitSetDayApproved } from './sched-commit'
import { setHistMode } from './view'

useMsqWorld()
const P = 'bane'                                              // Ranger, 142's
const D = (n: number) => `2026-07-${n}`
const at = (...ns: number[]) => ns.map(n => ({ personId: P, date: D(n) }))
const leave = (...ns: number[]) => { for (const n of ns) expect(placeApproved(at(n), 'LL', { remarks: 'Trip' }).approved).toBe(1) }
const reworded = (from: number, to: number) =>
  expect(saveWordsAlone(at(...Array.from({ length: to - from + 1 }, (_, i) => from + i)), { t: 'Family', till: undefined, docs: [] }).kept).toBe('saved')
const saved = (): ELogRow[] => { elogFlush(); elogLoad(); return ELOG.rows }
const remark = () => saved().filter(r => / · remarks$/.test(r.lbl))
const inputOf = (n: number, man = P) => (INPUTS as any[]).find(x => holds(x, man) && x.date === `Jul ${n}`)!
const lineOn = (n: number) => linesFor([D(n)]).find(l => / · remarks$/.test(l.rows[0]!.lbl))!

describe('two separate leaves re-worded in one press', () => {
  it('a week lying between them holds none of it: not in the list, and not in the look-up behind the phone’s gold-dot hint', () => {
    signInAs('saber')
    leave(17, 27)
    reworded(17, 27)
    expect(remark()).toHaveLength(1)
    expect(linesFor(weekDates('20/07/2026'))).toEqual([])
    expect(elogWeekRows('20/07/2026')).toEqual([])
    for (const wk of ['13/07/2026', '27/07/2026']) expect(elogWeekRows(wk).some(r => / · remarks$/.test(r.lbl)), wk).toBe(true)
  })
})

describe('one line about two leaves, Tuesday’s and Friday’s', () => {
  const both = () => { signInAs('saber'); leave(14); leave(17); reworded(14, 17); expect(remark()).toHaveLength(1) }
  it('a tap opens the leave of the day looked at', () => {
    both()
    const week = weekDates('13/07/2026')
    for (const [n, di] of [[14, 1], [17, 4]] as const) {
      const j = jumpOf(lineOn(n), week, D(n))
      expect([j?.di, j?.keys.at(-1)], String(n)).toEqual([di, `iu:${inputOf(n).iid}`])
    }
    expect(jumpOf(lineOn(14), week, null)?.di, 'no day picked: its first').toBe(1)
  })
  it('stands under the item of the leave of that day', () => {
    both()
    for (const n of [14, 17]) expect(entriesOf(lineOn(n), [D(n)])[0]!.item, String(n)).toMatchObject({ id: `${D(n)}|I|${inputOf(n).iid}`, title: 'Input · Ranger · LL' })
  })
  it('still says whose it was, and what, when both leaves are gone', () => {
    both()
    for (const n of [14, 17]) INPUTS.splice(INPUTS.indexOf(inputOf(n)), 1)
    expect(entriesOf(lineOn(17), [D(17)])[0]!.title).toBe('Input · Ranger · LL')
    expect(jumpOf(lineOn(17), weekDates('13/07/2026'), D(17))).toBe(null)
  })
})

/* the other places one line about two leaves is met: with History on, the leave's own row (its gold dot, its bubble), and the
   list of what waits to go out, which says who changed a leave last, and when */
describe('one line about two leaves, read off each leave', () => {
  const row = (n: number, di: number) => {
    const day = document.createElement('div'), cell = document.createElement('span')
    day.className = 'day'; day.dataset.day = String(di); cell.dataset.inprow = String(inputOf(n).iid)
    day.appendChild(cell)
    return cell
  }
  it('with History on, both leaves’ rows wear the gold dot, and each bubble tells the remark', () => {
    signInAs('saber')
    leave(14); leave(17)
    saved(); for (const k of store.keys('elog:')) store.set(k, null)
    elogClear()
    reworded(14, 17)
    expect(remark()).toHaveLength(1)
    const root = document.createElement('div'), cells = [row(14, 1), row(17, 4)]
    for (const c of cells) root.appendChild(c.parentElement!)
    document.body.appendChild(root)
    setHistMode(true)
    refreshHistDots(root)
    expect(cells.map(c => c.hasAttribute('data-histdot'))).toEqual([true, true])
    expect(cells.map(c => storyOf(c).map(r => [r.from, r.to]))).toEqual([[['Trip', 'Family']], [['Trip', 'Family']]])
    setHistMode(false); refreshHistDots(root); root.remove()
  })
  it('"To go out" on Friday says who re-worded Friday’s leave, and when: not who filed it', () => {
    signInAs('saber')
    leave(14); leave(17)
    commitSchedVoid('test.empty', () => { for (const di of [1, 4]) Object.assign(DAYS[di] as any, { waves: [], dutywaves: [], sims: {}, ground: [], allhands: [] }) })
    for (const di of [1, 4]) {
      const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      const r = commitSetDayApproved(di, true)
      expect(dayApproved(di), JSON.stringify(r)?.slice(0, 300)).toBe(true)
    }
    const filed = new Date()
    vi.setSystemTime(new Date(filed.getTime() + 95 * 60_000))
    reworded(14, 17)
    saved()
    const clock = `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`
    for (const di of [1, 4]) {
      const box = document.createElement('div')
      box.innerHTML = pendListHTML(di)
      const his = [...box.querySelectorAll('.pl-item')].filter(e => /Ranger/.test(e.querySelector('.pl-where')?.textContent ?? ''))
      expect(his.map(e => (e.querySelector('.pl-who')?.textContent ?? '').includes(clock)), `day ${di}, at ${clock}: ${box.textContent}`).toEqual([true])
    }
  })
})

/* what a line was ABOUT is the line's own record; where a tap GOES is asked of what is there now, and may be nowhere (Astra's
   read of the plan, 23 Dec 26, finding 7) — the title and the tap are read together, as he meets them */
describe('a line whose leave has since become somebody else’s, or is no longer there', () => {
  const shows = (n: number) => { const l = lineOn(n); return [entriesOf(l, [D(n)])[0]!.title, jumpOf(l, weekDates('13/07/2026'), D(n))?.di ?? null] }
  const file = (men: string[]) => {
    signInAs('saber')
    expect(commitInput(null, draftOf({ person: P, type: 'LL', date: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' }), men)).toBe(true)
    return inputOf(17)
  }
  it('handed to another man: still Ranger’s line, under an item of its own, and it opens nothing', () => {
    const r = file([P])
    expect(setLeaveRemarks(r, 'Private')).toBe(true)
    expect(shows(17)).toEqual(['Input · Ranger · LL', 4])
    expect(commitInput(r, draftOf(r), ['prowler'])).toBe(true)
    saved()
    expect(shows(17)).toEqual(['Input · Ranger · LL', null])
    const items = byItem(linesFor([D(17)]), false, [D(17)])
    /* (the filing and the remark were his; the hand-over is about the leave as Hunter's) */
    expect(items.map(g => [g.title, g.entries.length]).sort()).toEqual([['Input · Hunter · LL', 1], ['Input · Ranger · LL', 2]])
  })
  /* (D663, D167; the design of 23 Dec 26: that line was about the leave of both, so it goes with the leave) */
  it('shared, and Ranger since taken out into a leave of his own: the old line, about the leave of both, stays with that leave', () => {
    const r = file([P, 'prowler'])
    expect(setLeaveRemarks(r, 'Private')).toBe(true)
    const old = lineOn(17).rows[0]!
    expect(old.sub).toBe(P)
    expect(setLeaveRemarks(r, 'My own', P)).toBe(true)
    const l = linesFor([D(17)]).find(x => x.rows[0] === old)!
    expect(entriesOf(l, [D(17)])[0]!.title).toBe('Input · Hunter · LL')
    expect(jumpOf(l, weekDates('13/07/2026'), D(17))?.di).toBe(4)
  })
  it('the dates’ line of a leave of both, Ranger since taken out: under Hunter’s leave, and it opens it', () => {
    const r = file([P, 'prowler'])
    expect(commitInput(r, { ...draftOf(r), start: D(16) }, [P, 'prowler'])).toBe(true)
    saved()
    const dates = () => linesFor([D(16)]).find(l => / · dates$/.test(l.rows[0]!.lbl))!
    expect(jumpOf(dates(), weekDates('13/07/2026'), D(16))?.di, 'while both are in it').toBe(3)
    const live = inputOf(16, 'prowler')
    expect(commitInput(live, draftOf(live), ['prowler'])).toBe(true)
    saved()
    expect([entriesOf(dates(), [D(16)])[0]!.title, jumpOf(dates(), weekDates('13/07/2026'), D(16))?.di ?? null]).toEqual(['Input · Hunter · LL', 3])
  })
  /* (no day picked: the first of the week's days it can be opened from, not only the first day it names) */
  it('on the Week view, leave Mon to Fri re-worded and then cut to Wed to Fri: the remark’s line opens it on Wednesday', () => {
    signInAs('saber')
    expect(commitInput(null, draftOf({ person: P, type: 'LL', date: 'Jul 13', endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' }), [P])).toBe(true)
    const r = inputOf(13), week = weekDates('13/07/2026')
    expect(setLeaveRemarks(r, 'Private')).toBe(true)
    expect(commitInput(r, { ...draftOf(r), start: D(15) }, [P])).toBe(true)
    saved()
    const l = linesFor(week).find(x => / · remarks$/.test(x.rows[0]!.lbl))!
    expect([l.rows[0]!.date, jumpOf(l, week, D(15))?.di, jumpOf(l, week, null)?.di, jumpOf(l, week, D(13))]).toEqual([D(13), 2, 2, null])
  })
  it('…and two leaves re-worded in one press, the first since deleted: it opens the one still there', () => {
    signInAs('saber'); leave(14, 17)
    reworded(14, 17)
    INPUTS.splice(INPUTS.indexOf(inputOf(14)), 1)
    saved()
    const week = weekDates('13/07/2026'), l = linesFor(week).find(x => / · remarks$/.test(x.rows[0]!.lbl))!
    expect([jumpOf(l, week, D(17))?.di, jumpOf(l, week, null)?.di]).toEqual([4, 4])
  })
  it('the middle day of three sent back to a bid with new words: it does not open the day beside it', () => {
    signInAs('saber')
    expect(placeApproved(at(16, 17, 18), 'LL', { remarks: 'Trip' }).approved).toBe(3)
    expect(pressWithWords({
      type: 'lw.decide', cells: at(17), words: { t: 'New', docs: [], till: undefined }, order: 'words first', putsBack: true,
      act: () => setBidStates(at(17), 'refused'), did: o => o.decided > 0,
    }).went).toBe(true)
    saved()
    expect(shows(17)).toEqual(['Input · Ranger · LL', null])
  })
  it('a man taken out of a leave: his line is no button, for no row under Unavailable is his; a line about the leave itself still leads there, and from a day it left, to where it went', () => {
    const r = file([P, 'prowler'])
    expect(commitInput(r, draftOf(r), ['prowler'])).toBe(true)
    const outOf = linesFor([D(17)]).find(l => / · taken out/.test(l.rows[0]!.lbl))!
    expect([outOf.rows[0]!.sub, jumpOf(outOf, weekDates('13/07/2026'), D(17))]).toEqual([P, null])
    expect(commitInput(r, { ...draftOf(r), start: D(15) }, ['prowler'])).toBe(true)
    const moved = linesFor([D(17)]).find(l => / · dates$/.test(l.rows[0]!.lbl))!
    expect(jumpOf(moved, weekDates('13/07/2026'), D(17))?.di).toBe(2)
    /* …and still, once it has moved on again: from the day it left to where it is now; from the day it reached and has since
       left, nowhere */
    expect(commitInput(r, { ...draftOf(r), start: D(16) }, ['prowler'])).toBe(true)
    expect(jumpOf(moved, weekDates('13/07/2026'), D(17))?.di).toBe(3)
    expect(jumpOf(moved, weekDates('13/07/2026'), D(15))).toBe(null)
  })
  it('a man taken out of a meeting on the Ground Programme, one row for everyone in it: his line still leads there', () => {
    signInAs('saber')
    expect(commitInput(null, draftOf({ person: P, type: 'Meeting', title: 'Sync', date: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' }), [P, 'prowler'])).toBe(true)
    const r = inputOf(17)
    expect(commitInput(r, draftOf(r), ['prowler'])).toBe(true)
    const outOf = linesFor([D(17)]).find(l => / · taken out/.test(l.rows[0]!.lbl))!, go = jumpOf(outOf, weekDates('13/07/2026'), D(17))
    expect([outOf.rows[0]!.sub, go?.di, go?.keys[0], go?.keys[go.keys.length - 1]]).toEqual([P, 4, expect.stringMatching(/^g:4\./), `iu:${r.iid}`])
  })
  it('several named: his alone, on the day asked; the ids by themselves for a man the roster does not have', () => {
    signInAs('saber')
    expect(commitInput(null, draftOf({ person: 'stiff', type: 'LL', date: 'Jul 20', yr: 2026, allday: true, remarks: 'Trip' }), ['stiff'])).toBe(true)
    leave(20)
    const other = String(inputOf(20, 'stiff').iid), his = String(inputOf(20).iid), on = { date: D(20), sub: P }
    expect(lineInputOn({ ...on, iid: other, iids: [other, his] }, D(20))?.iid).toBe(his)
    expect(lineInputOn({ ...on, iid: other, iids: [other, 'gone'] }, D(20))).toBe(null)
    expect(lineInputOn({ ...on, iid: other }, D(20))).toBe(null)
    expect(lineInputOn({ ...on, iid: his, date: D(20), end: D(21) }, D(21))).toBe(null)
    expect(lineInputOn({ ...on, iid: other, sub: 'nobody' }, D(20))?.iid).toBe(other)
  })
})

describe('leave someone else deleted, in his own window', () => {
  it('counts the days the line names, not the days between them', () => {
    signInAs('ranger')
    ELOG.rows.push({
      seq: 1, lineId: 'x', at: 1, t: Date.now(), pid: 'stiff', who: 'Saber', di: null, key: '', lbl: 'gone', from: '', to: '',
      sub: P, sect: 'abs', fld: 'deleted', itype: 'LL', date: D(14), end: D(24), runs: [[D(14), D(15)], [D(24), D(24)]],
    } as unknown as ELogRow)
    expect(personLeave(P, 0).filter(l => l.state === 'deleted').map(l => [l.from, l.to, l.days])).toEqual([[D(14), D(24), 3]])
  })
  /* (D1480; Astra's finding 8: the leave's record lives on, on the day before, and was read as "it came back") */
  it('the middle day taken out of three is there, struck through; not while the delete is undone; again with its Redo', () => {
    signInAs('saber')
    expect(placeApproved(at(16, 17, 18), 'LL').approved).toBe(3)
    expect(clearCells(at(17)).written).toBeGreaterThan(0)
    /* (a sign-in would empty the Undo list, so the list is read with Saber still signed in, the delete named another's: one's
       own is never news) */
    const struck = () => {
      elogFlush()
      for (const r of ELOG.rows) if (r.fld === 'deleted') r.pid = 'prowler'
      return personLeave(P, 0).filter(x => x.state === 'deleted').map(x => [x.from, x.to])
    }
    expect(struck()).toEqual([[D(17), D(17)]])
    expect(globalUndo().ok).toBe(true)
    expect(struck()).toEqual([])
    expect(globalRedo().ok).toBe(true)
    expect(struck()).toEqual([[D(17), D(17)]])
  })
})

/* EVERY READER ASKS THE ONE ANSWER. Seven readers each looked a line's input up by its first id, and read its days from its
   outer edges; when the writer began to say more (two leaves, days with a gap), all seven were wrong and none knew. So only
   the line's own files read a line's ids and days: a file that reads the history's rows may not do it by hand. */
describe('no reader works a line’s input or its days out for itself', () => {
  const SRC = join(__dirname, '..')
  const HOME = ['engine/editlog.ts', 'engine/lineinput.ts', 'state/changelines.ts']   // the row, its readings, and its one writer
  const files = (dir: string): string[] => readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : [p] })
  const bare = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
  const readers = files(SRC).map(p => [relative(SRC, p).replace(/\\/g, '/'), p] as const)
    .filter(([f]) => /\.tsx?$/.test(f) && !/\.test\.tsx?$|^test-support\/|^testing\/|^zz-/.test(f) && !HOME.includes(f))
    .map(([f, p]) => [f, bare(readFileSync(p, 'utf8'))] as const)
    .filter(([, t]) => /\bELogRow\b|\bELOG\b|\bCLine\b/.test(t))
  it('the readers are found', () => {
    expect(readers.map(r => r[0])).toEqual(expect.arrayContaining([
      'ui/changesmodel.ts', 'ui/changesjump.ts', 'ui/histbubble.ts', 'ui/pendlist.ts', 'ui/ChangesWindow.tsx', 'leavewar/ui/personleave.ts']))
  })
  it.each([
    ['a line’s own list of inputs or days', /[\w)\]!?]\.(iids|runs|wruns|wdays|wdate|wend)\b(?!\()/],
    ['an input looked up by a line’s id', /inpById\((r|r0|l|on|off|row|line)\.iid\)|=== ?(r|r0|l|row|line)\.iid\b|\b(r|r0|l|row|line)\.iid ?[!=]==/],
  ] as const)('%s', (_what, re) => {
    expect(readers.flatMap(([f, t]) => t.split('\n').filter(x => re.test(x)).map(x => `${f}: ${x.trim().slice(0, 140)}`))).toEqual([])
  })
})

/* the row says it, so nobody works it out from the man it is filed under */
it('the mark of a line about an input as a whole: saved, read back after a reload, and never on a man’s own line', () => {
  signInAs('saber')
  elogClear()
  const at = { date: D(17), sect: 'abs', sub: P, iid: 'own' }
  logAction(null, 'whole', { ...at, all: 1 }); logAction(null, 'his', at); logAction(null, 'put in', { ...at, all: 1, one: 1 }); logAction(null, 'handed over', { ...at, all: 1, fld: 'whose' })
  const marks = () => ELOG.rows.map(r => [r.lbl, r.all ?? 0]).sort()
  const want = [['handed over', 0], ['his', 0], ['put in', 0], ['whole', 1]]
  elogFlush()
  expect(marks()).toEqual(want)
  elogLoad()
  expect(marks()).toEqual(want)
})

describe('the runs of days a line keeps', () => {
  const row = (more: object) => ({ t: 1, who: 'Saber', di: null, key: '', lbl: 'x', from: '', to: '', ...more }) as unknown as ELogRow
  it('are the days it is on, and nothing between them', () => {
    const r = row({ date: D(14), end: D(20), runs: [[D(14), D(15)], [D(20), D(20)]], wdate: D(23), wend: D(27), wruns: [[D(23), D(23)], [D(27), D(27)]] })
    expect(Array.from({ length: 16 }, (_, i) => 13 + i).filter(n => rowTouches(r, D(n)))).toEqual([14, 15, 20, 23, 27])
    expect(lineRuns(r)).toEqual({ now: [[D(14), D(15)], [D(20), D(20)]], was: [[D(23), D(23)], [D(27), D(27)]] })
  })
  it('days left with the same outer edges as the days reached are kept; the very same days are not', () => {
    const kept = (left: object) => { elogClear(); logAction(null, 'x', { date: D(15), end: D(17), runs: [[D(15), D(15)], [D(17), D(17)]], wdate: D(15), wend: D(17), ...left }); elogFlush(); return lineRuns(ELOG.rows[0]!).was }
    expect(kept({})).toEqual([[D(15), D(17)]])
    expect(kept({ wruns: [[D(15), D(15)], [D(17), D(17)]] })).toEqual([])
  })
  it('a line kept before the runs, and one of a single run, read the same way', () => {
    expect(lineRuns(row({ date: D(14), end: D(20), days: [D(14), D(20)] })).now).toEqual([[D(14), D(14)], [D(20), D(20)]])
    expect(lineRuns(row({ date: D(14), end: D(16), wdate: D(14) }))).toEqual({ now: [[D(14), D(16)]], was: [[D(14), D(14)]] })
    expect(lineRuns(row({ date: null }))).toEqual({ now: [], was: [] })
  })
})
