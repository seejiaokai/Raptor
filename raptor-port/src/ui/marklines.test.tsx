// @vitest-environment jsdom
/* THE RED BOX, INFO ONLY AND A NEW ORDER EACH LEAVE THEIR LINE ([ASTRA-LOOK-BACK-FAULTS] R2-3, [DRAFT-COUNT-PREEXISTING] (2) and (4),
   28 Dec 26; D169, D99, D100, his words D4135). Until now nothing in the history said who flagged a row, made it information only or
   dragged a list into another order, so "To go out" could name nobody. */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on, PID } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { dayApproved, dayPendingItems, SCHED } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeText } from '../state/store'
import { writeSign } from './oilsign'
import { setPage, setBoardDay, HISTMODE, setHistMode, CURPAGE } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad, weekDates } from '../engine/editlog'
import { affectsSchedule } from '../engine/histclass'
import { ensureRowIds } from '../engine/rowids'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { CURWEEK } from '../engine/waves'
import { globalUndo, globalRedo } from '../undo/timeline'
import { askSortAll, boardMbtn, sortAllCommit } from './board'
import { byItem, linesFor } from './changesmodel'
import { jumpOf } from './changesjump'
import { hideHistBub, pinHistBubAt } from './histbubble'
import { pendListHTML } from './pendlist'
import { commitInput, draftOf } from './inputedit'

useMsqWorld()
const di = 0
/* the week as the test world leaves it (its inputs landed, its times filled), copied once */
let SNAP = ''
beforeEach(() => {
  SNAP ||= JSON.stringify(DAYS)
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d)); ensureRowIds(DAYS as any)
  /* (rows typed by hand alone, and no demo requests to land others: put back for each test, they get new ids, and an all-day one's row
     then stands with no times and stops the day going out) */
  ;(INPUTS as any[]).splice(0)
  DAYS[di].ground = DAYS[di].ground.filter((g: any) => !g.src)
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld(); hideHistBub()
})
const day = () => DAYS[di] as any
const as = (who: 'saber' | 'hunter', hour: number, m = 0) => { signInAs(who); setPage('editsched'); setBoardDay(di); on(15, hour, m) }
const press = (data: Record<string, string>) => {
  const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data)
  boardMbtn({ target: b } as unknown as MouseEvent)
}
const arrow = (from: string, to: string, down = true) => {
  const list = document.createElement('div')
  const a = `<div data-move="${from}"><button class="mbtn" ${down ? 'data-mvdn' : 'data-mvup'}></button></div>`, b = `<div data-move="${to}"></div>`
  list.innerHTML = down ? a + b : b + a
  boardMbtn({ target: list.querySelector('button') } as unknown as MouseEvent)
}
const out = () => {
  writeSign(di, 'cur', 'ignite'); writeSign(di, 'sked', 'bane'); writeSign(di, 'plan', 'stiff'); writeSign(di, 'appr', 'pump')
  commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true); expect(dayPendingItems(di)).toHaveLength(0)
}
const said = (from: number) => ELOG.rows.slice(from).map(r => [r.lbl, r.from, r.to].filter(Boolean).join(' ~ '))
/* "To go out": each line's place, words and who */
const list = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(di)
  return [...d.querySelectorAll('.pl-item')].map(r => [r.querySelector('.pl-where')?.textContent || '', [...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), r.querySelector('.pl-who')?.firstChild?.textContent || ''])
}
const whoOf = (re: RegExp) => list().filter(l => re.test(l[0] + ' ' + l[1])).map(l => l[2])
const groups = () => byItem(linesFor([weekDates(CURWEEK)[di]!]), false)

it('D169 D99 D100 — Board switches and programme moves each leave an attributed history line', () => {
  signInAs('saber'); setPage('editsched'); setBoardDay(di); out()
  const start = ELOG.rows.length, rows = day().allhands
  expect(rows[0].prog).toBe('SODB')
  const times = [Date.now()]
  press({ pinfo: '0.0' }); expect(rows[0].info).toBe(true); expect(dayPendingItems(di)).toHaveLength(1)
  on(15, 9, 1); times.push(Date.now()); press({ pflag: '0.1' }); expect(rows[1].flag).toBe(true)
  on(15, 9, 2); times.push(Date.now()); arrow('mv:p.0.0', 'mv:p.0.1'); expect(rows[1].prog).toBe('SODB')
  const edits = ELOG.rows.slice(start)
  expect(edits, 'History entries for Info only, red box and reorder').toHaveLength(3)
  expect(edits.map(r => [r.pid, r.t, r.date])).toEqual(times.map(t => [PID.saber, t, '2026-07-13']))
  for (const r of edits) expect(r.lbl || r.to).toBeTruthy()
})

describe('the seven marks', () => {
  const at = () => {
    const d = day(), g = d.ground.findIndex((x: any) => !x.src), wi = d.dutywaves.findIndex((w: any) => w.rows.length), kind = Object.keys(d.sims).find(k => d.sims[k].length)!
    return { g, wi, kind }
  }
  it('each says its row, what was pressed, and off then on; back again too; all "Affects schedule"', () => {
    as('saber', 9)
    const { g, wi, kind } = at(), d = day(), jets = d.waves[0].formations.findIndex((f: any) => f.aircraft.length > 1), f = d.waves[0].formations[jets]
    const marks: [Record<string, string>, string, string, string][] = [
      [{ lflag: `0.0.${jets}.1` }, `${f.cs} ${f.msn} · #2 · red box`, 'off', 'on'],
      [{ pflag: '0.0' }, 'Programme · SODB · red box', 'off', 'on'],
      [{ pinfo: '0.0' }, 'Programme · SODB · information only', 'no', 'yes'],
      [{ drflag: `0.${wi}.0` }, `Duty · ${d.dutywaves[wi].rows[0].role} · red box`, 'off', 'on'],
      [{ srflag: `0.${kind}.0` }, `Sim · ${kind.toUpperCase()} ${d.sims[kind][0].label} · red box`, 'off', 'on'],
      [{ grflag: `0.${g}` }, `Ground · ${d.ground[g].prog} · red box`, 'off', 'on'],
      [{ grinfo: `0.${g}` }, `Ground · ${d.ground[g].prog} · information only`, 'no', 'yes'],
    ]
    for (const [data, lbl, off, onWord] of marks) {
      const n = ELOG.rows.length
      press(data); expect(said(n), lbl).toEqual([`${lbl} ~ ${off} ~ ${onWord}`])
      press(data); expect(said(n + 1), lbl).toEqual([`${lbl} ~ ${onWord} ~ ${off}`])
      expect(ELOG.rows.slice(n).every(affectsSchedule)).toBe(true)
    }
  })
  it('in the changes window it stands under the row\'s own name, tagged, and a press goes to the row; a jet of two by its number', () => {
    as('saber', 9); press({ pflag: '0.0' })
    const jets = day().waves[0].formations.findIndex((f: any) => f.aircraft.length > 1); press({ lflag: `0.0.${jets}.1` })
    const g = groups().map(x => [x.title, x.entries[0]!.detail, x.entries[0]!.text, x.entries[0]!.from, x.entries[0]!.to, jumpOf(x.entries[0]!.line, weekDates(CURWEEK), null)?.keys[0]])
    expect(g[0]!.slice(1)).toEqual(['#2 red box', '', 'off', 'on', `fr:0.0.${jets}.1`])
    expect(g[1]).toEqual(['Programme · SODB', 'red box', '', 'off', 'on', 'ap:0.0.prog'])
  })
  it('the bubble on the row: its name for a heading, each line what changed (the drawing of 28 Dec)', () => {
    as('saber', 9); press({ pflag: '0.0' }); as('hunter', 10); press({ pinfo: '0.0' })
    const el = document.createElement('input'); el.dataset.bfld = 'ap:0.0.prog'; document.body.append(el)
    try {
      expect(CURPAGE).toBe('editsched'); if (!HISTMODE) setHistMode(true)
      expect(pinHistBubAt(el)).toBe(true)
      const b = document.querySelector('.histbub')!
      expect(b.querySelector('.hb-what')!.textContent).toBe('Programme · SODB')
      expect([...b.querySelectorAll('.hb-chg')].map(x => x.textContent)).toEqual(['red box off → on', 'information only no → yes'])
      expect([...b.querySelectorAll('.hb-who')].map(x => x.textContent!.split(' · ')[0])).toEqual(['Saber', 'Hunter'])
    } finally { el.remove(); hideHistBub() }
  })
  it('"To go out" names the hand of the mark, apart from the hand of the name; Undo and Redo; a reload', () => {
    as('saber', 9); out()
    as('saber', 10); expect(writeText('ap:0.0.prog', 'SODB TWO')).toBe(true)
    as('hunter', 11); press({ pflag: '0.0' })
    expect(whoOf(/SODB/)).toEqual(['Hunter'])
    expect(globalUndo().ok).toBe(true); expect(whoOf(/SODB/)).toEqual(['Saber'])
    expect(globalRedo().ok).toBe(true); expect(whoOf(/SODB/)).toEqual(['Hunter'])
    elogLoad(); expect(whoOf(/SODB/)).toEqual(['Hunter'])
    /* cleared by Saber again: only his new name waits */
    as('saber', 12); press({ pflag: '0.0' }); expect(whoOf(/SODB/)).toEqual(['Saber'])
  })
  it('a row that came from an input: the input\'s own one line, as before', async () => {
    as('saber', 9)
    expect(commitInput(null, draftOf({ person: 'bane', type: 'Meeting', title: 'Team meeting', date: 'Jul 13', yr: 2026, allday: false, s: 840, e: 900, remarks: '' }), ['bane'])).toBe(true)
    await Promise.resolve()
    const iid = (INPUTS as any[]).find(r => r.title === 'Team meeting').iid, ri = day().ground.findIndex((g: any) => g.src === iid), n = ELOG.rows.length
    expect(ri).toBeGreaterThanOrEqual(0)
    press({ grflag: `0.${ri}` }); await Promise.resolve(); await Promise.resolve()
    expect(ELOG.rows.slice(n)).toHaveLength(1); expect(ELOG.rows[n]!.iid).toBe(iid)
  })
})

describe('a list put in another order', () => {
  const ids = (a: any[]) => a.map(r => r.rid)
  it('every mover: the list by its name, once; moved back, a second line', () => {
    as('saber', 9); const d = day()
    while (d.notes.length < 2) press({ nadd: '0' })
    const w = d.waves.findIndex((x: any) => x.formations.length > 1), li = d.waves[w].formations.findIndex((f: any) => f.aircraft.length > 1), f = d.waves[w].formations[li]
    const wi = d.dutywaves.findIndex((x: any) => x.rows.length > 1), kind = Object.keys(d.sims).find(k => d.sims[k].length > 1)!
    const g = d.ground.map((_: any, i: number) => i).filter((i: number) => !d.ground[i].src)
    const moves: [string, string, string][] = [
      ['mv:p.0.0', 'mv:p.0.1', 'Programme'], ['mv:n.0.0', 'mv:n.0.1', 'Day notes'], ['mv:w.0.0', 'mv:w.0.1', 'Flying waves'],
      [`mv:ac.0.${w}.${li}.0`, `mv:ac.0.${w}.${li}.1`, `${f.cs} ${f.msn}`], [`mv:ac.0.${w}.0.0`, `mv:ac.0.${w}.1.0`, d.waves[w].label],
      [`mv:d.0.${wi}.0`, `mv:d.0.${wi}.1`, `Duty block · ${d.dutywaves[wi].label}`], [`mv:s.0.${kind}.0`, `mv:s.0.${kind}.1`, `Sim · ${kind.toUpperCase()}`],
      ...(g.length > 1 ? [[`mv:g.0.${g[0]}`, `mv:g.0.${g[1]}`, 'Ground'] as [string, string, string]] : []),
    ]
    expect(moves.map(m => m[2])).toContain('Ground')
    for (const [a, b, name] of moves) {
      const n = ELOG.rows.length
      arrow(a, b); expect(said(n), name).toEqual([`${name} · order changed`])
      if (name === 'Ground') continue                          // (its rows are renumbered by the first move by hand)
      arrow(a, b); expect(said(n + 1), name + ' back').toEqual([`${name} · order changed`])
    }
    expect(groups().find(x => x.title === 'The day')!.entries.some(e => /order changed/.test(e.text))).toBe(true)
  })
  it('"To go out" names who changed the order; put back by hand, nothing waits', () => {
    as('saber', 9); out(); const was = ids(day().allhands)
    as('hunter', 10); arrow('mv:p.0.0', 'mv:p.0.1')
    expect(whoOf(/Order changed/)).toEqual(['Hunter'])
    elogLoad(); expect(whoOf(/Order changed/)).toEqual(['Hunter'])
    as('saber', 11); arrow('mv:p.0.0', 'mv:p.0.1'); expect(ids(day().allhands)).toEqual(was); expect(list()).toEqual([])
  })
  it('Saber swaps two; Hunter drags a row of his own, added since, above them: the order is Saber\'s', () => {
    as('saber', 9); out()
    as('saber', 10); arrow('mv:p.0.0', 'mv:p.0.1')
    as('hunter', 11); press({ padd: '0' }); let i = day().allhands.length - 1
    for (; i > 0; i--) arrow(`mv:p.0.${i}`, `mv:p.0.${i - 1}`, false)
    expect(whoOf(/Order changed/)).toEqual(['Saber'])
  })
  it('Hunter turns another pair after: both, the newest last (D4780); his Undo gives Saber', () => {
    as('saber', 9); out(); expect(day().allhands.length).toBeGreaterThan(2)
    as('saber', 10); arrow('mv:p.0.0', 'mv:p.0.1')
    as('hunter', 11); arrow('mv:p.0.1', 'mv:p.0.2')
    expect(whoOf(/Order changed/)).toEqual(['Saber, Hunter'])
    expect(globalUndo().ok).toBe(true); expect(whoOf(/Order changed/)).toEqual(['Saber'])
  })
  it('Auto sort keeps its words, and "To go out" names its hand; one that moves nothing writes nothing', () => {
    as('saber', 9); day().allhands[0].str = '20:00'; settleWorld(); out()
    as('hunter', 10); let n = ELOG.rows.length; press({ sortsec: 'p.0' })
    expect(said(n)).toEqual(['Programme · Auto sorted']); expect(whoOf(/Order changed/)).toEqual(['Hunter'])
    n = ELOG.rows.length; press({ sortsec: 'p.0' }); expect(said(n)).toEqual([])
  })
  it('Sort all is one line, and each list it moved is its hand\'s', () => {
    as('saber', 9); const d = day(); d.allhands[0].str = '20:00'
    const kind = Object.keys(d.sims).find(k => d.sims[k].length > 1)!; d.sims[kind][0].str = '21:00'; settleWorld(); out()
    as('hunter', 10); const n = ELOG.rows.length; askSortAll(di); sortAllCommit()
    expect(said(n)).toEqual([`Every section on ${d.dow} sorted`])
    const who = whoOf(/Order changed/); expect(who.length).toBeGreaterThan(1); expect(new Set(who)).toEqual(new Set(['Hunter']))
  })
})
