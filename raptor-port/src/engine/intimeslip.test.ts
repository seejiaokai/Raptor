/* A TIME TYPED AND NOT READ HAS A RED NOTE OF ITS OWN (D4479, 24 Dec 26): "the app can’t read the time", where a line with no time
   keeps "no in-time found". One set of words for every slip, those told at once and those that wait for the take-off (D4462), so
   a note hidden on "RU IN TIME TBC" never hides a slip typed there later (D4477; on the page itself, ui/intimehide.test.tsx).
   Only the words change: when a note shows, and which rows join, stay as they are. */
import { describe, expect, it } from 'vitest'
import { reportingIssuesForWave } from './reporting'

const wave = (intimes: string[], to = '13:40') => ({ label: 'WAVE 1', intimes, formations: [{ cs: 'VL', to: '12:40' }, { cs: 'RU', to }] })
const notes = (...lines: string[]) => reportingIssuesForWave(wave(lines)).filter(i => i.code !== 'REPORT_ORDER')
const SLIP = (who: string, n: number) => `${who}: the app can’t read the time on In-time line ${n}. Type a time like 09:00.`
const NONE = (who: string, n: number) => `${who}: no in-time found on In-time line ${n}. Type a time like 09:00.`
const VL = 'VL IN TIME 09:00'

describe('D4479 a time typed and not read says so', () => {
  it.each(['RU IN TIME 10:0', 'RU IN TIME 07:0', 'RU IN TIME 2590', 'RU IN TIME 10', 'RU 2590'])('told at once, as before: %s', line => {
    expect(notes(VL, line).map(i => [i.msg, i.waits])).toEqual([[SLIP('RU', 2), undefined]])
    /* before the take-off is typed too (D4462) */
    expect(reportingIssuesForWave(wave([VL, line], '')).map(i => i.msg)).toEqual([SLIP('RU', 2)])
  })
  it.each(['RU 07:0', 'RU 10', 'RU IN TIME 10AM', 'RU IN TIME 7PM', 'RU IN TIME 7 PM', 'RU IN TIME O900', 'RU IN TIME 07OO', 'RU IN TIME 10 00',
    'RU IN TIME 07;00', 'RU IN TIME 07-00', 'RU IN TIME 09.0', 'RU IN TIME 8h0', 'RU IN TIME 07000', '10 RU IN TIME', 'RU IN TIME AT 10', 'RU IN TIME 10 HRS', 'RU IN TIME 10 WX', 'RU IN TIME 10 + WX/NOTAMS', 'RU IN TIME 10, BRING NVG', 'RU IN TIME 10-12'])('waiting for the take-off, as before: %s', line => {
    expect(notes(VL, line).map(i => [i.msg, i.waits])).toEqual([[SLIP('RU', 2), true]])
    expect(reportingIssuesForWave(wave([VL, line], ''))).toEqual([])
  })
  it('a line for the whole wave says it with the wave\'s name', () => {
    expect(notes('IN TIME 07:0').map(i => i.msg)).toEqual([SLIP('WAVE 1', 1)])
    expect(notes('IN TIME 7PM').map(i => i.msg)).toEqual([SLIP('WAVE 1', 1)])
  })
  it('it is the same note: it never stops publishing and is one of the three only schedulers see (D4476)', () => {
    expect(notes(VL, 'RU IN TIME 7PM')).toMatchObject([{ code: 'REPORT_UNRESOLVED', blocking: false }])
  })
})
describe('D4479 no time typed keeps "no in-time found"', () => {
  it.each(['RU IN TIME', 'RU IN TIME TBC', 'RU IN TIME TBC (24 DEC)', 'RU IN TIME TBC ROOM 12', 'RU IN TIME TBC, CALL 91234567', 'RU IN TIME 2 SHIPS',
    'RU BRING 2 NVG', 'RU BRING 2-4 NVG', 'LINE 2: RU BRING NVG', 'RU IN TIME 3 HRS BEFORE T/O', 'RU IN TIME 2.5 HRS PRIOR', 'RU CARRY 10 - 12 DEC', 'RU IN TIME BRIEF 10.20', 'RU IN TIME AS PER VL', 'RU IN TIME TBC X2', 'RU IN TIME BRIEF 1020'])('%s', line => {
    expect(notes(VL, line).map(i => i.msg)).toEqual([NONE('RU', 2)])
  })
  it('a figure in the callsign is no time', () => {
    const w = { label: 'WAVE 1', intimes: [VL, 'RU10 IN TIME TBC'], formations: [{ cs: 'VL', to: '12:40' }, { cs: 'RU10', to: '13:40' }] }
    expect(reportingIssuesForWave(w).map(i => i.msg)).toEqual([NONE('RU10', 2)])
  })
  it('a line with no note still has none', () => {
    for (const line of ['10:0', '10AM', 'WX 07:0', 'BRIEF 10.20', 'WX/NOTAMS']) expect(notes('VL/RU IN TIME 09:00', line), line).toEqual([])
  })
})
