// @vitest-environment jsdom
/* AN ACCEPTED MEETING OF THE NEXT DAY, OR THE DAY BEFORE, AGAINST WORK THAT RUNS PAST MIDNIGHT ([ASTRA-LOOK-BACK-FAULTS]; the last read, 29 Dec 26). An
   accepted meeting speaks as its row, on the row's own day; the neighbouring day has no such row, so there the meeting itself must speak (engine/events.ts
   buildDay, engine/avail.ts slotBarNow). It did not: the clash was told by nobody, and a published Thursday lost it, then read "1 pending" and lost
   its four names when Friday's amendment went out. */
import { describe, expect, it } from 'vitest'
import { PID, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, file, FRI, friday, meeting, plainDay, publish, save, seat, settle, type, useFriday, withdraw } from '../test-support/waiting-doors'
import { route } from '../test-support/waiting-kit'
import { slotBar } from '../engine/avail'
import { DAYS } from '../engine/data'
import { idsOf } from '../engine/inputs'
import { dayShownPendCount, daySigned, signShown } from '../engine/publish'
import { officialWarn, workingWarn } from '../engine/validate'
import { commitSetDayApproved } from '../state/sched-commit'
import { setBoardDay } from '../state/view'
import { applyDrop, setDrag } from './drag'
import { accCtl } from './html'
import { writeSign } from './oilsign'

useMsqWorld(); useFriday()

const THU = 3
const row = (di: number) => (DAYS[di] as any).ground.find((r: any) => r.src && r.src === meeting()?.iid)
const put = async (di: number) => {
  if (row(di)) return
  await accept('x'); setBoardDay(di); const box = document.createElement('div'); box.innerHTML = accCtl(di, meeting()); document.body.append(box)
  try { route({ ...box.querySelector<HTMLElement>('[data-acc="g"]')!.dataset } as Record<string, string>) } finally { box.remove() }
  await settle(); setBoardDay(FRI); expect(row(di)).toBeTruthy()
}
const sign = (di: number) => { for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(di, role, PID.saber) }
const issue = async (di: number) => { setBoardDay(di); await settle(); sign(di); expect((commitSetDayApproved(di, true) as { ok?: boolean }).ok).toBe(true); await settle(); setBoardDay(FRI) }
/** Thursday and Friday plain, a meeting of those days filed */
const start = async (from: string, to: string, sTime: string, eTime: string, who = 'badger') => {
  plainDay(); (DAYS[THU] as any).allhands = structuredClone(friday().allhands).map((r: any) => ({ ...r, rid: 'thu' + r.rid }))
  as('saber', 7); await file([who]); await save({ start: from, end: to, sTime, eTime })
}
/** ALPHA TALK of that day given hours and Pixel; what the crew picker had said of him */
const talk = async (di: number, str: string, end: string) => {
  setBoardDay(di); await type(`ap:${di}.2.str`, str); await type(`ap:${di}.2.end`, end); const key = `a:${di}.2.0`, said = slotBar('badger', key); await seat(key, 'badger'); setBoardDay(FRI); return said
}
const clash = (di: number, b = workingWarn()) => ((b as any).byDay[di]?.warns || []).filter((w: any) => /review/i.test(w.msg) && /ALPHA TALK/.test(w.msg) && w.who.includes('badger'))
const T = '2026-07-16', F = '2026-07-17'

describe('work past midnight beside an accepted meeting', () => {
  it('Thursday 23:30 to 02:00, a meeting on Friday 00:30: the picker says so, and it warns once', async () => {
    await start(F, F, '00:30', '01:30'); expect(await talk(THU, '23:30', '02:00')).toMatch(/review.*tomorrow/i); expect(clash(THU)).toHaveLength(1)
  })
  it('Friday 00:30, a meeting on Thursday 23:30 to 02:00: the same, the other way', async () => {
    await start(T, T, '23:30', '02:00'); expect(await talk(FRI, '00:30', '01:30')).toMatch(/review/i); expect(clash(FRI)).toHaveLength(1)
  })
  it('a man carried from tomorrow’s meeting onto tonight’s item leaves the meeting, so the drag does not say he is at it; one who stays is', async () => {
    await start(F, F, '00:30', '01:30'); await save({}, 'Review', ['badger', 'pike']); await talk(THU, '23:30', '02:00'); await seat(`a:${THU}.2.0`, '')
    const r = row(FRI), n = [r.who, ...(r.more || [])].map(String).indexOf('badger'), from = `g:${FRI}.${friday().ground.indexOf(r)}` + (n ? `.x${n - 1}` : ''), to = `a:${THU}.2.+`
    expect(slotBar('badger', to)).toMatch(/review.*tomorrow/i); expect(slotBar('badger', to, undefined, from)).toBe('')
    const cell = document.createElement('div'); cell.dataset.fill = to; document.body.append(cell)
    try { setDrag({ kind: 'slot', key: from }); expect(applyDrop(cell, 0, 0)).toBe(true) } finally { cell.remove() }
    await settle(); expect(idsOf(meeting())).toEqual(['pike']); expect(clash(THU)).toEqual([])
  })
  it('a daytime item warns of neither neighbour', async () => {
    await start(T, F, '00:30', '01:30'); await put(THU); await talk(THU, '10:00', '11:00'); await talk(FRI, '10:00', '11:00'); expect([clash(THU), clash(FRI)]).toEqual([[], []])
  })
  it.each([['Thursday', THU], ['Friday', FRI]] as const)('a take-off at 00:30 on Friday, a meeting of both days at 23:35, its row on %s: the pilot is told, the day that goes out too', async (_, di) => {
    await start(T, F, '23:35', '23:55', 'dice'); await put(di); const key = `${FRI}.0.0.0.p`
    await type(`ff:${FRI}.0.0.br`, ''); await type(`ff:${FRI}.0.0.to`, '00:30'); await type(`ff:${FRI}.0.0.ld`, '01:30')
    expect(slotBar('dice', key)).toMatch(/review/i); await seat(key, 'dice')
    const told = (b: any) => (b.byDay[FRI]?.warns || []).filter((w: any) => /review/i.test(w.msg) && w.code === 'INPUT_FLY' && w.key === key)
    expect(told(workingWarn())).toHaveLength(1); await publish(); expect(told(officialWarn())).toHaveLength(1)
  })
  it('Friday out with its row, the row then moved to Thursday, Thursday out: the clash goes out with Thursday, and stays through Friday’s amendment and its withdrawal, with the four names', async () => {
    await start(T, F, '00:30', '01:30'); await put(FRI); await publish()
    as('hunter', 9); await put(THU); await talk(THU, '23:30', '02:00'); expect(clash(THU)).toHaveLength(1); await issue(THU)
    expect(clash(THU, officialWarn())).toHaveLength(1); expect(dayShownPendCount(THU)).toBe(0)
    sign(THU); await settle(); const names = signShown(THU); expect(daySigned(THU)).toBe(true)
    const holds = () => { expect(dayShownPendCount(THU)).toBe(0); expect(daySigned(THU)).toBe(true); expect(signShown(THU)).toEqual(names); expect(clash(THU, officialWarn())).toHaveLength(1) }
    expect(await amend()).toBe(true); holds(); expect(await withdraw()).toBe(true); holds()
  })
})
