// @vitest-environment jsdom
/* WHICH ANSWERS THE BELL TELLS OF, DOOR BY DOOR ([SHARED-INPUT-KEEPS], 29 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-shared-input-keeps-plan.md §4 "Told to nobody"). His rulings: D4762 — every OIL answer is told to
   those in the input and to whoever filed it; D781, D818, D865 — but for those given in the list that OPENED BY ITSELF, as a day was
   made a holiday or a published version was loaded back (a plan picked opens none: D4781). The same list opened by anyone's press tells: the bell's line, a
   sign-off box, a filing on the Leave War. What the line says: state/sharedinput-keeps-bell.test.ts. */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, signInAs, PID } from '../test-support/msq-world'
import { HEX, OUTLAW, RANGER, filed, iid, the, told } from '../test-support/shareddelete-bell-kit'
import { $, app, doing, guardTeardown, press, tid } from '../test-support/msq-guard-testkit'
import { INPUTS, idsOf } from '../engine/inputs'
import { isScheduler } from '../engine/people'
import { dayCurVer, resetSched, setDayApproved, signOf, signShown } from '../engine/publish'
import { DAYS } from '../engine/data'
import { curDraftId, dayDrafts, draftDup } from '../engine/drafts'
import { ELOG } from '../engine/editlog'
import { afterSchedMutate, setInpView, setPage } from '../state/view'
import { updatePersonField } from '../state/quals-write'
import { writeInputsBatch } from '../state/store'
import { NOTICES, noticesFor } from '../state/notices'
import { fileStraight, holidayAdd } from '../leavewar/state/store'
import { commitInput, draftOf } from './inputedit'
import { switchDraft } from './board'
import { routeClick } from './interactions'
import { OilDayList } from './OilDayList'
import { oilPutBackWatch } from './oilputback'
import { signPick } from './oilsign'
import { OILLIST, setInpEdit, setOilList } from './pops'
import { openNotice } from './topstate'

withThird()
const FRI = '2026-07-17', SAT = '2026-07-18'
const DUTY = { type: 'Duty', title: '', start: SAT }
const YES = 'OIL answered: Yes · Hunter'
beforeEach(() => { NOTICES.length = 0; setOilList(null) })
afterEach(async () => { vi.unstubAllGlobals(); setOilList(null); setInpEdit(null); await guardTeardown() })
/** the list as it is open now: Yes for the one input, and Save */
async function answerInList(id = iid()): Promise<void> {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.body.appendChild(document.createElement('div')), root = createRoot(host)
  try {
    await act(async () => { root.render(createElement(OilDayList)) })
    for (const t of [`odl-yes-${id}`, 'odl-save']) { expect(tid(t), t).toBeTruthy(); await act(async () => { tid(t)!.click() }) }
  } finally { await act(async () => root.unmount()); host.remove() }
}
/** Friday, with a duty of Ranger's for Hex and Outlaw on it, made a holiday by Hunter: the list opens by itself */
const holiday = (): void => {
  filed('ranger', [HEX, OUTLAW], { ...DUTY, start: FRI }); signInAs('hunter')
  expect(holidayAdd({ kind: 'ph', name: 'Founders', from: FRI, to: FRI }).ok).toBe(true)
}

describe('the list that opens by itself tells nobody of the answers given in it (D781, D818)', () => {
  it('as the day is made a holiday', async () => {
    holiday(); expect(OILLIST).toMatchObject({ from: FRI, fresh: true, quiet: true })
    await answerInList()
    expect([the().oil[FRI] > 0, told(HEX), told(RANGER)]).toEqual([true, [], []])
  })
  it('as a published version is loaded back', async () => {
    filed('ranger', [HEX, OUTLAW], DUTY); signInAs('hunter')
    const stand = (acc: string) => { expect(writeInputsBatch(() => { the().acc = acc })).toBe(true); afterSchedMutate() }
    stand('r'); const after = oilPutBackWatch(5); stand('g')
    expect(after()).toBe(1); expect(OILLIST).toMatchObject({ from: SAT, quiet: true })
    NOTICES.length = 0; await answerInList()
    expect([the().oil[SAT] > 0, told(HEX), told(RANGER)]).toEqual([true, [], []])
  })
  /* the door itself, not only its reading: the press of ui/interactions.ts, on a day that went out; and the plans' own, ui/board.ts */
  const SATDI = 5
  const routed = (set: (b: HTMLElement) => void): void => {
    const b = document.createElement('button'); set(b); document.body.appendChild(b)
    try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as unknown as Parameters<typeof routeClick>[0]) } finally { b.remove() }
  }
  const publish = (): void => { Object.assign(signOf(SATDI), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }); setDayApproved(SATDI, true) }
  const onProg = (): boolean => DAYS[SATDI].ground.some((g: { src?: unknown }) => String(g.src) === iid())
  const quietOnly = async (): Promise<void> => {
    expect([onProg(), OILLIST]).toMatchObject([true, { from: SAT, quiet: true }])
    NOTICES.length = 0; await answerInList()
    expect([the().oil[SAT] > 0, told(HEX), told(OUTLAW), told(RANGER)]).toEqual([true, [], [], []])
  }
  it('…the published version really loaded: "Load onto working copy" pressed (D818)', async () => {
    filed('ranger', [HEX, OUTLAW], DUTY); signInAs('hunter'); resetSched(); setPage('editsched')
    expect(onProg(), 'the premise: on the programme').toBe(true)
    publish(); const ver = String(dayCurVer(SATDI))
    routed(b => { b.dataset.acc = 'x'; b.dataset.accd = String(SATDI); b.dataset.acck = iid() })
    expect([onProg(), OILLIST], 'the premise: taken off since it went out').toEqual([false, null])
    for (let i = 0; i < 2 && !onProg(); i++) routed(b => { b.dataset.restore = String(SATDI); b.dataset.rver = ver })
    await quietOnly()
  })
  it('…and "Switch to this plan" opens no such list: it puts no input back (D4781, narrowing D865)', () => {
    signInAs('hunter'); resetSched(); setPage('editsched')
    draftDup(SATDI); const b = curDraftId(SATDI)!, a = dayDrafts(SATDI).find((t: { id: string }) => t.id !== b)!.id
    filed('ranger', [HEX, OUTLAW], DUTY); signInAs('hunter'); setPage('editsched'); publish()
    expect(switchDraft(SATDI, a)).toBe(true); expect([onProg(), OILLIST], 'Plan A, parked before it was filed, has it too').toEqual([true, null])
    expect(switchDraft(SATDI, b)).toBe(true); expect([onProg(), OILLIST]).toEqual([true, null])
  })
  it('…but an input answered in its own window while that list stands is an answer as any other', () => {
    holiday(); NOTICES.length = 0
    expect(commitInput(the(), draftOf(the()), [HEX, OUTLAW], { oil: { [FRI]: 0.5 } })).toBe(true)
    expect([!!OILLIST?.quiet, told(HEX), told(RANGER)]).toEqual([true, [YES], [YES]])
  })
})

describe('the same list opened by a press tells as anyone’s answer does (D4762)', () => {
  it.each([['after "Later"', true], ['while the first still stands', false]])('from the bell’s line, %s', async (_, later) => {
    holiday()
    const line = noticesFor(PID.hunter).find(n => (n.what[0] as { k: string }).k === 'oilhol')
    if (later) setOilList(null)
    openNotice(line!)
    expect([OILLIST?.from, OILLIST?.quiet]).toEqual([FRI, undefined])
    await answerInList()
    expect([told(HEX), told(RANGER)]).toEqual([[YES], [YES]])
  })
  it('from a sign-off box, the name signed with it', async () => {
    filed('ranger', [HEX, OUTLAW], DUTY); signInAs('saber')
    if (!isScheduler(PID.hunter)) expect(updatePersonField(PID.hunter, { tick: 'sched' })).toBeNull()
    signInAs('hunter'); resetSched(); NOTICES.length = 0
    expect(signPick(5, 'sked', PID.hunter)).toBe('held')
    await answerInList()
    expect([told(HEX), told(RANGER), signShown(5).sked]).toEqual([[YES], [YES], PID.hunter])
  })
  it('as the Leave War opens it after a filing for two people: no mark on it', async () => {
    signInAs('hunter')
    expect(fileStraight([HEX, OUTLAW].map(personId => ({ personId, date: SAT })), 'CSE').done, 'the premise: a course each').toBe(2)
    expect(OILLIST).toEqual({ from: SAT, to: SAT, name: '', fresh: false, plain: true, unit: 'u142' })
    NOTICES.length = 0
    await answerInList(String(INPUTS.find((r: any) => r.type === 'CSE' && r.date === 'Jul 18' && idsOf(r).includes(HEX))!.iid))
    expect([told(HEX), told(OUTLAW)], 'only the one answered').toEqual([[YES], []])
  })
})

describe('the Inputs List’s own "OIL?" button (D777, D4760, D4762)', () => {
  it('Hex, named in an input Ranger filed, answers from the row: Ranger and Outlaw are told, and the change history names Hex', async () => {
    filed('ranger', [HEX, OUTLAW], DUTY)
    await guardTeardown(); await app('hex' as Parameters<typeof app>[0])
    await doing(() => { setPage('inputs'); setInpView('table') })
    NOTICES.length = 0
    const n = ELOG.rows.length
    await press($('[data-oilask]'), 'OIL?'); await press(tid('oil-yes'), 'Yes'); await press(tid('oilconf-save'), 'Save')
    expect(the().oil).toEqual({ [SAT]: 0.5 })
    expect([told(RANGER), told(OUTLAW), told(HEX)]).toEqual([['OIL answered: Yes · Hex'], ['OIL answered: Yes · Hex'], []])
    const rows = ELOG.rows.slice(n).filter(r => / · OIL$/.test(r.lbl))
    expect(rows.map(r => [r.pid, r.from, r.to])).toEqual([[HEX, 'not asked', 'earns part OIL']])
  })
})
