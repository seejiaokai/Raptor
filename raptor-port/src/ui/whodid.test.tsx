// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES ([ASTRA-LOOK-BACK-FAULTS], redesigned twice, 28 Dec 26 — D4597; D99, D119, D4165, D4167, D4585). The number
   compares two whole days; the name was read back from the history's sentences, with a matcher of its own, so each act the sentences
   could not explain named the wrong hand or nobody. Each fault the three blind reads of 28 Dec found is pressed here by its own
   control, F1 to F11 as the plan numbers them (docs/superpowers/plans/2026-12-28-lookback-published-names-plan.md §3). */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { noRecordAsked } from '../testing/record-rule'
import { arrow, as, day, di, freshDay, names, orderBy, out, plan, press, route, signAll, twoPlans, waits } from '../test-support/waiting-kit'
import { CmdRefused } from '../command'
import { dayDrafts } from '../engine/drafts'
import { dayCurVer, markEdit } from '../engine/publish'
import { ELOG, elogLoad, elogSweep } from '../engine/editlog'
import { store } from '../engine/hooks'
import { idsOf, INPUTS } from '../engine/inputs'
import { afterSchedMutate, writeText } from '../state/store'
import { commitPublishALDay, commitSchedVoid, commitSetDayApproved, commitUnpublish } from '../state/sched-commit'
import { setBoardDay, setPage } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { commitInput, draftOf, setInpField } from './inputedit'
import { AirPop } from './Modals'
import { planMenu } from './board'
import { setAirKey } from './pops'
import { writeSign } from './oilsign'
import { routeFocusOut } from './textedit'

useMsqWorld()
beforeEach(freshDay)

const A = 'IN TIME 09:00 + WX', B = 'IN TIME 07:00 + NOTAMS', C = 'IN TIME 08:00 + STEP'
const lines = () => day().waves[0].intimes as string[]
const drag = (i: number) => arrow(`mv:it.0.0.${i}`, `mv:it.0.0.${i + 1}`)
/* an In-time box typed in and left */
const type = (i: number, words: string) => {
  const box = document.createElement('span'); box.setAttribute('contenteditable', 'true'); box.dataset.itline = `0|0|${i}`; box.textContent = words
  document.body.append(box)
  try { routeFocusOut({ target: box } as any) } finally { box.remove() }
  settleWorld()
}
const three = (l = [A, B, C]) => { as('saber', 9); day().waves[0].intimes = l.slice(); out() }
const notes = (l: string[]) => { as('saber', 9); while (day().notes.length < l.length) press({ nadd: '0' }); l.forEach((t, i) => writeText(`dn:0.${i}`, t)); out() }
const said = () => day().notes.map((x: any) => x.t)

describe('the eleven faults of 28 Dec 26', () => {
  it('F1 an In-time line deleted and typed again at the foot, after another\'s drag: both, the hand that typed it last (D4780)', () => {
    three(); as('saber', 10); drag(1); expect(orderBy()).toEqual(['Saber'])
    as('hunter', 11); route({ itdel: '0|0|0' }); route({ itadd: '0|0' }); type(2, A); expect(lines()).toEqual([C, B, A])
    expect(orderBy()).toEqual(['Saber, Hunter'])
  })
  it('F1 In-time lines typed back as they went out, then two others swapped', () => {
    three(); as('saber', 10); drag(1)
    as('hunter', 11); type(1, B); type(2, C); expect(waits()).toEqual([])
    type(0, B); type(1, A); expect(lines()).toEqual([B, A, C]); expect(orderBy()).toEqual(['Hunter'])
  })
  it('F1 a day note deleted and typed again at the foot', () => {
    notes(['ALPHA', 'BRAVO', 'CHARLIE']); as('saber', 10); arrow('mv:n.0.1', 'mv:n.0.2'); expect(orderBy()).toEqual(['Saber'])
    as('hunter', 11); press({ ndel: '0.0' }); press({ nadd: '0' }); writeText('dn:0.2', 'ALPHA'); expect(said()).toEqual(['CHARLIE', 'BRAVO', 'ALPHA'])
    expect(orderBy()).toEqual(['Saber, Hunter'])
  })
  it('F1 day notes typed back, then two others swapped', () => {
    notes(['ALPHA', 'BRAVO', 'CHARLIE']); as('saber', 10); arrow('mv:n.0.1', 'mv:n.0.2')
    as('hunter', 11); writeText('dn:0.1', 'BRAVO'); writeText('dn:0.2', 'CHARLIE'); expect(waits()).toEqual([])
    writeText('dn:0.0', 'BRAVO'); writeText('dn:0.1', 'ALPHA'); expect(orderBy()).toEqual(['Hunter'])
  })
  it('F2 Saber turns the first two; Hunter types all three so that another pair is turned', () => {
    three(); as('saber', 10); drag(0); expect(lines()).toEqual([B, A, C])
    as('hunter', 11); type(0, A); type(1, C); type(2, B); expect(lines()).toEqual([A, C, B])
    expect(orderBy()).toEqual(['Hunter'])
  })
  it('F3 a switch to a plan just like it owns nothing of a later drag, where a line holds " / "', () => {
    as('hunter', 9); day().waves[0].intimes = ['VL / RU IN TIME 09:00', B]; out()
    const { a } = twoPlans(); plan(a); expect(waits()).toEqual([])
    as('saber', 10); drag(0); expect(orderBy()).toEqual(['Saber'])
  })
  it('F4 two notes that read the same change places: nothing anyone sees moved, so no line, and the real move keeps its hand', () => {
    notes(['ALPHA', 'SAME', 'SAME']); as('saber', 10); arrow('mv:n.0.0', 'mv:n.0.1'); arrow('mv:n.0.1', 'mv:n.0.2'); expect(said()).toEqual(['SAME', 'SAME', 'ALPHA'])
    const n = ELOG.rows.length; as('hunter', 11); arrow('mv:n.0.0', 'mv:n.0.1'); settleWorld()
    expect(ELOG.rows.length - n, 'no line').toBe(0); expect(orderBy()).toEqual(['Saber'])
  })
  it('F6 two In-time lines swapped by typing over both boxes', () => {
    three([A, B]); as('hunter', 10); type(0, B); type(1, A); expect(lines()).toEqual([B, A]); expect(orderBy()).toEqual(['Hunter'])
  })
  it('F6 two notes swapped by typing over both', () => {
    notes(['ALPHA', 'BRAVO']); as('hunter', 10); writeText('dn:0.0', 'BRAVO'); writeText('dn:0.1', 'ALPHA'); expect(orderBy()).toEqual(['Hunter'])
  })
  it('F6 two Traffic lines swapped in the Traffic window, which saves each box as it is left', async () => {
    ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
    as('saber', 9); day().waves[0].traffic = ['TANKER 0900', 'HELO 1000']; out()
    as('hunter', 10); setAirKey('0|0')
    const host = document.createElement('div'); document.body.append(host); const root = createRoot(host)
    await act(async () => { root.render(createElement(AirPop)) })
    const retype = async (i: number, v: string) => {
      const b = host.querySelector(`[data-airi="${i}"]`) as HTMLInputElement
      await act(async () => { b.focus(); b.value = v; b.dispatchEvent(new Event('input', { bubbles: true })) })
      await act(async () => { b.blur() })
    }
    try { await retype(0, 'HELO 1000'); await retype(1, 'TANKER 0900') } finally { await act(async () => { root.unmount() }); host.remove(); setAirKey(null) }
    expect(day().waves[0].traffic).toEqual(['HELO 1000', 'TANKER 0900']); expect(orderBy()).toEqual(['Hunter'])
  })
  it('words typed in the Traffic window and saved by something else before the box is left: whoever typed them', async () => {
    ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
    as('saber', 9); day().waves[0].traffic = ['TANKER 0900', 'HELO 1000']; out()
    as('hunter', 10); setAirKey('0|0')
    const host = document.createElement('div'); document.body.append(host); const root = createRoot(host)
    await act(async () => { root.render(createElement(AirPop)) })
    const b = host.querySelector('[data-airi="0"]') as HTMLInputElement
    try {
      await act(async () => { b.focus(); b.value = 'BUS 0900'; b.dispatchEvent(new Event('input', { bubbles: true })) })
      afterSchedMutate(); settleWorld()
      await act(async () => { b.blur() })
    } finally { await act(async () => { root.unmount() }); host.remove(); setAirKey(null) }
    expect(day().waves[0].traffic).toEqual(['BUS 0900', 'HELO 1000']); expect(waits()).toHaveLength(1); expect(names()).toEqual(['Hunter'])
  })
  it('F7 Plan B picked, then A, then B again: the last switch brought its order, its red box and its words', () => {
    as('saber', 8); const { a, b } = twoPlans(); arrow('mv:p.0.0', 'mv:p.0.1'); press({ pflag: '0.2' }); writeText('ap:0.3.rmks', 'ON PLAN B'); settleWorld()
    plan(a); out()
    as('saber', 10); plan(b); expect(names()).toEqual(['Saber']); expect(waits()).toHaveLength(3)
    as('saber', 11); plan(a); expect(waits()).toEqual([])
    as('hunter', 12); plan(b); expect(waits()).toHaveLength(3); expect(names()).toEqual(['Hunter'])
  })
  it('F8 an older issued version loaded over a newer one: whoever loaded it, as a switch of plan names who switched (D4167)', async () => {
    as('saber', 9); out(); const orig = String(dayCurVer(di)); as('hunter', 10); arrow('mv:p.0.0', 'mv:p.0.1'); settleWorld(); signAll()
    expect((commitPublishALDay(di) as any).ok).toBe(true); settleWorld(); expect(waits()).toEqual([])
    as('saber', 11); route({ restore: '0', rver: orig }); settleWorld(); await Promise.resolve(); await Promise.resolve()   // (its line is kept a moment after the press)
    expect(orderBy()).toEqual(['Saber'])
  })
  it('F9 Saber ticks a store, Hunter ticks another and unticks it: what waits is Saber\'s', () => {
    const chip = (k: string) => { route({ stcfg: '0.0.0.0' }); (document.querySelector(`[data-cfg="${k}"]`) as HTMLButtonElement).click(); document.querySelector('.stmenu')?.remove() }
    as('saber', 9); day().waves[0].formations[0].aircraft[0].opts = {}; out()
    as('saber', 10); chip('tpod'); as('hunter', 11); chip('nav'); expect(names()).toEqual(['Hunter'])
    chip('nav'); expect(waits()).toHaveLength(1); expect(names()).toEqual(['Saber'])
  })
  it('F11 the first of two notes that read the same is deleted: who deleted it', () => {
    notes(['SAME', 'SAME']); as('hunter', 10); press({ ndel: '0.0' }); expect(waits()).toHaveLength(1); expect(names()).toEqual(['Hunter'])
  })
})

describe('an input since the day went out (F5, F10)', () => {
  const WED = 2
  const settle = async () => { await Promise.resolve(); await Promise.resolve() }
  const asW = (who: any, hour: number) => { signInAs(who); setPage('editsched'); setBoardDay(null as any); on(15, hour, 0) }
  const outW = async () => {
    writeSign(WED, 'cur', 'ignite'); writeSign(WED, 'sked', 'bane'); writeSign(WED, 'plan', 'stiff'); writeSign(WED, 'appr', 'pump')
    commitSetDayApproved(WED, true); await settle(); expect(waits(WED)).toEqual([])
  }
  const duty = { type: 'OD', date: 'Jul 15', yr: 2026, allday: true, remarks: 'Exercise X' }
  const only = (man: string) => (INPUTS as any[]).find(x => idsOf(x).map(String).join() === man && /^Exercise X/.test(x.remarks || ''))
  it('F5 filed by Saber for one man, handed to another by Hunter: Hunter', async () => {
    asW('saber', 9); await outW()
    asW('saber', 10); expect(commitInput(null, draftOf({ person: 'rocky', ...duty }) as any, ['rocky'])).toBe(true); await settle()
    expect(waits(WED).map(l => l[2])).toEqual(['Saber'])
    asW('hunter', 11); const r = only('rocky'); expect(commitInput(r, draftOf(r) as any, ['split'])).toBe(true); await settle()
    expect(waits(WED).map(l => l[2])).toEqual(['Hunter'])
  })
  it('F10 a man\'s own part, cut by Saber, handed to another by Hunter: both lines are Hunter\'s', async () => {
    asW('saber', 9); expect(commitInput(null, draftOf({ person: 'split', ...duty }) as any, ['split', 'rocky', 'ignite'])).toBe(true); await settle(); await outW()
    asW('saber', 10); expect(setInpField((INPUTS as any[]).find(x => idsOf(x).length === 3), 'rmks', 'Exercise X back Thursday', 'rocky')).toBe(true); await settle()
    asW('hunter', 11); const r = only('rocky'); expect(commitInput(r, { ...draftOf(r), person: 'prowler' } as any, ['prowler'])).toBe(true); await settle()
    expect(waits(WED).map(l => l[2])).toEqual(['Hunter', 'Hunter'])
  })
})

describe('what happens to the record of an act', () => {
  const start = () => { as('saber', 8); out(); as('saber', 9); writeText('ap:0.0.str', '05:05'); as('hunter', 10); writeText('ap:0.1.str', '05:15'); settleWorld() }
  const hands = () => waits().map(l => l[2])
  it('Undo gives back the hand of before, Redo the one after, a reload changes nothing', () => {
    as('saber', 8); out(); as('saber', 9); writeText('ap:0.0.str', '05:05'); as('hunter', 10); writeText('ap:0.0.str', '05:15'); settleWorld()
    expect(hands()).toEqual(['Hunter']); elogLoad(); expect(hands()).toEqual(['Hunter'])
    expect(globalUndo().ok).toBe(true); settleWorld(); expect(hands()).toEqual(['Saber'])
    expect(globalRedo().ok).toBe(true); settleWorld(); expect(hands()).toEqual(['Hunter'])
  })
  it('an amendment out, then taken back: what waited before it waits again under its own hands', () => {
    start(); signAll(); expect((commitPublishALDay(di) as any).ok).toBe(true); settleWorld(); expect(waits()).toEqual([])
    as('hunter', 11); writeText('ap:0.2.str', '05:25'); expect(hands()).toEqual(['Hunter'])
    commitUnpublish(di); settleWorld(); expect(hands()).toEqual(['Hunter', 'Hunter', 'Saber'])
  })
  it('a plan come back to as it was left: what was changed on it is still theirs who changed it, whatever was done on the other', () => {
    as('saber', 8); const { a, b } = twoPlans(); out()
    as('saber', 9); writeText('ap:0.0.str', '05:05'); as('hunter', 10); plan(a); expect(waits()).toEqual([]); writeText('ap:0.0.str', '05:05'); expect(hands()).toEqual(['Hunter'])
    as('saber', 12); plan(b); expect(hands()).toEqual(['Saber'])
  })
  it('"+ Alt Plan" after the day went out, worked on by another, and the first plan come back to twice: its work is still theirs who did it', () => {
    as('saber', 9); out(); writeText('ap:0.0.str', '05:05'); settleWorld(); expect(names()).toEqual(['Saber'])
    as('hunter', 10); const a = document.createElement('button'); document.body.append(a); planMenu(a, di)
    document.querySelector<HTMLElement>('.wavemenu [data-plandup]')!.click(); a.remove(); settleWorld(); expect(names()).toEqual(['Saber'])
    const [one, two] = dayDrafts(di).map((x: any) => String(x.id)) as [string, string]
    writeText('ap:0.0.str', '06:06'); settleWorld(); expect(names()).toEqual(['Hunter'])
    as('hunter', 11); plan(one); expect(names()).toEqual(['Saber']); plan(two); expect(names()).toEqual(['Hunter']); plan(one); expect(names()).toEqual(['Saber'])
  })
  it('Saber puts Plan B in and works on it, Hunter looks at Plan A and comes back: the plan is Hunter\'s, the work on it Saber\'s', () => {
    as('saber', 8); const { a, b } = twoPlans(); writeText('ap:0.3.rmks', 'ON PLAN B'); settleWorld(); plan(a); out()
    as('saber', 9); plan(b); writeText('ap:0.0.str', '05:05'); arrow('mv:p.0.1', 'mv:p.0.2'); settleWorld()
    const lines = () => waits().map(l => l.slice(0, 2)).sort(), before = lines(), by = () => Object.fromEntries(waits().map(l => [/ON PLAN B/.test(l[1]) ? 'plan' : /order changed/i.test(l[0]) ? 'order' : 'time', l[2]]))
    expect(by()).toEqual({ plan: 'Saber', order: 'Saber', time: 'Saber' })
    as('hunter', 10); plan(a); expect(waits()).toEqual([]); as('hunter', 11); plan(b); expect(lines()).toEqual(before)
    expect(by()).toEqual({ plan: 'Hunter', order: 'Saber', time: 'Saber' })
    as('hunter', 12); plan(a); writeText('ap:0.4.str', '05:35'); plan(b); expect(lines()).toEqual(before); expect(by()).toEqual({ plan: 'Hunter', order: 'Saber', time: 'Saber' })
  })
  it('the oldest lines gone past the history\'s limit read "earlier", the newest still name', () => {
    start(); const cap = ELOG.cap; ELOG.cap = 2
    try { as('hunter', 11); writeText('ap:0.2.str', '05:25'); settleWorld(); expect(hands()).toEqual(['Hunter', 'Hunter', 'earlier']) } finally { ELOG.cap = cap }
  })
  it('the history cleared: every line stands, and nobody is named', () => {
    start(); elogSweep(null, null); settleWorld(); expect(waits()).toHaveLength(2); expect(names().every(n => n === 'earlier' || n === '')).toBe(true)
  })
  it.each([['not a record', 7], ['a day half written', { '2026-07-13': { at: { x: ['a'] } } }], ['a list with no lines', { '2026-07-13': { of: { x: { was: 1, now: [] } } } }]])('a record that cannot be read (%s) names nobody and breaks nothing', (_w, bad) => {
    start(); let spoilt = 0
    for (const k of store.keys('elog:')) { const r: any = store.get(k, null); if (r?.did) { store.set(k, { ...r, did: bad }); spoilt++ } }
    expect(spoilt).toBe(2); elogLoad(); as('hunter', 11); writeText('ap:0.2.str', '05:25'); settleWorld()
    expect(hands()).toEqual(['Hunter', 'earlier', 'earlier'])
  })
  it('a save that is refused leaves no line and takes nobody\'s name', () => {
    start(); const n = ELOG.rows.length, was = JSON.stringify(waits())
    as('hunter', 11); commitSchedVoid('sched.slot', () => { day().allhands[0].str = '09:59'; markEdit('ap:0.0.str', '05:05', '09:59'); throw new CmdRefused('no') })
    settleWorld(); expect(ELOG.rows.length).toBe(n); expect(JSON.stringify(waits())).toBe(was)
  })
  it('a change that left no line of its own names nobody, never the last hand before it', () => {
    noRecordAsked('the point of it: a write no control makes'); start(); commitSchedVoid('sched.slot', () => { day().allhands[0].str = '09:59' }); afterSchedMutate(); settleWorld()
    expect(waits().find(l => /09:?59/.test(l[1]))?.[2]).not.toMatch(/Saber|Hunter/)
  })
})
