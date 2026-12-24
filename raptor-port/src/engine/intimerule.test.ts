/* ONE RULE FOR EVERY IN-TIME LINE ([INTIME-ONE-RULE], 23 Dec 26; his D4444, D4445, D4456 to D4464): which time a line gives and
   to whom, when one row is two lines, which rows join, and the two red notes. The rows are the plan's own lists
   (docs/superpowers/plans/2026-12-23-intime-one-rule-plan.md, sections 6, 11 and 12), typed through the box's reader, saved as
   the box saves them and read by the readers crew rest and OIL use. */
import { describe, expect, it } from 'vitest'
import { callsignsOf, EARLY_INTIME, intimeFold, lineClocks, parseReportingLines, readLine, reportingIssuesForWave, reportingLinesTyped, reportingSortKeys, resolveReporting } from './reporting'
import { seatIntime, waveInTime } from './events'
import { fltOilWin } from './oil'
import { parseHM } from './time'
import { intimeLineHTML } from '../ui/html'

type F = { cs: string, to: string, rl?: string, cx?: string }
const TWO: F[] = [{ cs: 'VL', to: '12:40' }, { cs: 'RU', to: '13:40' }]
const waveOf = (intimes: string[], fs: F[] = TWO) => ({ label: 'WAVE 1', intimes, formations: fs.map(f => ({ aircraft: [], ld: '', br: '', ...f })) })
/* boxes: `||` another box, `|` the next row of one box. `late`: stored before any callsign was typed */
const stored = (typed: string, fs: F[] = TWO, late = false) => {
  const w = waveOf([], late ? [] : fs), css = callsignsOf(w)
  return typed.split(' || ').flatMap(box => reportingLinesTyped(box.split(' | '), w)).map(x => intimeFold(x, css))
}
const hh = (t: number | null) => t == null ? '-' : (t < 0 ? '<' : '') + String(Math.floor(((t + 1440) % 1440) / 60)).padStart(2, '0') + String((t + 1440) % 60).padStart(2, '0')
const has = (w: any, code: string, li: number) => reportingIssuesForWave(w).some(i => i.code === code && i.fails!.includes(li))
/* what each formation gets: its in-time, `<` the evening before, `!` no in-time found, `*` more than 8 hours early */
const gives = (w: any) => w.formations.map((f: any, li: number) =>
  hh(resolveReporting(w, f, parseHM(f.to)!).inTime) + (has(w, 'REPORT_UNRESOLVED', li) ? '!' : '') + (has(w, 'REPORT_EARLY', li) ? '*' : '')).join(' ')
const at = (typed: string, fs: F[] = TWO, late = false) => gives(waveOf(stored(typed, fs, late), fs))
/* …and the "not sure" note, which these lists do not ask of every line: the two whose time is not beside VL's name gained it on 24 Dec 26 (D4474; the plan's section 19) */
const unsure = (typed: string) => { const w = waveOf(stored(typed)); return w.formations.map((_f, li) => has(w, 'REPORT_UNSURE', li)) }
const said = (w: any, code?: string) => reportingIssuesForWave(w).filter(i => i.code !== 'REPORT_ORDER' && (!code || i.code === code)).map(i => i.msg)
const cases = (text: string) => text.trim().split('\n').map(l => { const i = l.lastIndexOf(' ; '); return [l.slice(0, i), l.slice(i + 3).trim()] as [string, string] })

/* VL off 12:40, RU 13:40; the key is the plan's */
const SIX = `
VL IN TIME 0900 RU IN TIME 1000 ; 0900 1000
0900 VL in time 1000 ru in time ; 0900 1000
VL/RU IN TIME 0900 ; 0900 0900
VL IN TIME 0900 BRIEF 1020 ; 0900 -
VL IN TIME 0800 CHANGED TO 0900 ; 0800 -
0900 VL 1000 RU ; 0900 1000
VL 0900 RU 1000 IN TIME ; 0900 1000
0900 VL IN TIME 10 RU IN TIME ; 0900 -!
VL IN TIME 0900 1000 RU IN TIME ; 0900 1000
VL IN TIME 0900 RU IN TIME TBC ; 0900 -!
VL IN TIME 0900 / RU 1000 ; 0900 1000
VL IN TIME 0900 BRIEF RU 1020 ; 0900 0900
VL IN TIME 0900 | RU IN TIME TBC ; 0900 -!
RU IN TIME TBC | VL IN TIME 0900 ; 0900 -!
VL IN TIME | 0900 ; 0900 -
VL IN TIME 0900 | WX/NOTAMS ; 0900 -
VL IN TIME | RU IN TIME | 0900 ; -! 0900
VL IN TIME 0900 | BRIEF 1020 ; 0900 -
VL BRIEF 0800 ; - -
BRIEF 1020 VL IN TIME 0900 ; 0900 -
1020 BRIEF VL IN TIME 0900 ; 0900 -
VL 0900 BRIEF 1020 ; 0900 -
BRIEF 1020 VL IN TIME TBC ; -! -
VL IN TIME BRIEF 1020 ; -! -
BRIEF 10.20 ; - -
1020 BRIEF 0900 VL IN TIME ; 0900 -
VL 500 FT IN TIME 0900 ; 0900 -
09:40H: FIRST WAVE VL IN TIME + WX/NOTAMS ; 0940 -
VL IN TIME 0900HRS ; 0900 -
VL IN TIME 0900HR ; 0900 -
RU IN TIME 10.00 ; - -!
RU IN TIME 10 00 ; - -!
RU IN TIME 10AM ; - -!
RU IN TIME O900 ; - -!
RU IN TIME 1040Z ; - -!
RU IN TIME 10.00 BRIEF 1120 ; - -!
WAVE 1:900 VL IN TIME 1000 ; 1000 -
10 RU IN TIME ; - -!
RU 10 IN TIME ; - -!
RU IN TIME 10 WX ; - -!
VL IN TIME 0900 | 10 RU IN TIME ; 0900 -!
VL IN TIME 0900 | SAME FOR RU ; 0900 -!
VL IN TIME 0900 | WITH RU ; 0900 -!
RU BRING NVG ; - -!
IN TIME 0900 || RU BRING NVG ; 0900 0900
IN TIME 0900 | RU BRING NVG ; 0900 0900
IN TIME 0900 || RU IN TIME TBC ; 0900 0900!
IN TIME 0900 || RU 10 ; 0900 0900
WX/NOTAMS ; - -
IN TIME + WX/NOTAMS ; -! -!
VL RALLY AFTER IN TIME ; - -
RALLY AFTER IN TIME ; - -
RALLY AFTER IN TIME 0700 ; 0700 0700
VL IN TIME 1900 ; <1900* -
RU IN TIME 100 ; - 0100*
IN TIME 0600 ; 0600 0600
IN TIME 0400 ; 0400* 0400*
RU IN TIME 0530 ; - 0530*
RU IN TIME 0540 ; - 0540
VL IN TIME0900 ; 0900 -
VL IN TIME09:00 ; 0900 -
09:00IN TIME VL ; 0900 -
1000 VL IN TIME0900 ; 1000 -
VL IN TIME 0900 | RU IN TIME 1000 ; 0900 1000
VL IN TIME | 0900 | RU IN TIME | 1000 ; 0900 1000
0900 | VL IN TIME | 1000 | RU IN TIME ; 0900 1000
VL IN TIME 0900 | RU IN TIME 10:0 ; 0900 -!
VL IN TIME 0900 | RU IN TIME 10 ; 0900 -!
VL IN TIME 0900 | RU IN TIME | 10:0 ; 0900 -!
VL IN TIME 0900 | RU IN TIME | 10 ; 0900 -!
WAVE 1:0900 ; 0900 0900
WAVE 1:09:00 VL IN TIME ; 0900 -
WAVE 1:900 VL IN TIME ; -! -
WAVE 2: VL IN TIME | 0900 ; 0900 -
RU IN TIME 2590 ; - -!
2590 RU IN TIME ; - -!
VL IN TIME 2 SHIPS | 0900 ; 0900 -
VL RALLY 0830 ; 0830 -
DOORS 0900 ; 0900 0900
VL IN TIME AT 0900 ; 0900 -
VL AND RU IN TIME 0900 ; 0900 0900
VL & RU 0900 ; 0900 0900
0900 VL + RU IN TIME ; 0900 0900
VL IN TIME 0900 + 2 SHIPS ; 0900 -
VL IN TIME 0900-0930 ; 0900 -
2 SHIP VL IN TIME 0900 ; 0900 -
1. VL IN TIME 0900 ; 0900 -
1) VL 0900 | 2) RU 1000 ; 0900 1000
1: VL IN TIME 0900 | 2: RU IN TIME 1000 ; 0900 1000
1ST WAVE VL IN TIME 0900 ; 0900 -
24 DEC VL IN TIME 0900 ; 0900 -
23/12 VL IN TIME 0900 ; 0900 -
QNH 1013 VL IN TIME 0900 ; 0900 -
T/O 1240 VL IN TIME 0900 ; 0900 -
VL STEP 1200 IN TIME 0900 ; 0900 -
[23/12/26, 09:15] OPS: VL IN TIME 0940 ; 0940 -
BRIEF RM 101 VL IN TIME 0900 ; 0900 -
VL IN TIME 0900 JOIN RU FOR BRIEF 1020 ; 0900 0900
VL IN TIME 0900 RU STEP 1200 ; 0900 0900
VL IN TIME 0900 RU IN TIME 1000 BOTH BRIEF 1020 ; 0900 1000
VL IN TIME 0900 + WX/NOTAMS RU IN TIME 1000 + WX/NOTAMS ; 0900 1000
0900H: VL IN TIME + WX/NOTAMS | 1000H: RU IN TIME + WX/NOTAMS ; 0900 1000
0900 VL IN TIME, 1000 BRIEF ; 0900 -
0900H VL IN TIME, BRIEF 1040H, STEP 1155H ; 0900 -
0900 VL IN TIME BRIEF 1020 1000 RU IN TIME ; 0900 1000
0900 VL IN TIME RU IN TIME 1000 ; 0900 1000
VL 0900 AND RU 1000 ; 0900 1000
VL IN 0900 RU IN 1000 ; 0900 1000
VL | IN TIME 0900 ; 0900 -
FIRST WAVE | VL IN TIME | 0900 ; 0900 -
MASS BRIEF AT BLDG 12 || VL IN TIME 0900 || RU IN TIME 1000 ; 0900 1000
VL IN TIME 0900 | RU IN TIME 1000 | BRIEF AT BLDG 12 ; 0900 1000
VL IN TIME 0900 || VL: BRING NVG ; 0900 -
VL IN TIME 0900 | BRIEF | 1020 ; 0900 -
VL IN TIME | BRIEF 1020 | 0900 ; 0900 -
VL IN TIME 0900 | BRIEF RU 1020 ; 0900 -
BRIEF AT 1020 ; - -
VL IN TIME 0900 RU TBC ; 0900 -!
VL 0900 | RU 10 ; 0900 -!
VL IN TIME 0900 RU IN TIME 1000 VL IN TIME 0930 ; 0900 1000
VL IN TIME + RU IN TIME 0900 ; -! 0900
VL IN TIME 0900 RU SAME ; 0900 0900
T/O 1240 VL IN TIME TBC ; -! -`
const ELEVEN = `
0900 VL IN TIME STEP 1200 RU IN TIME 1000 ; 0900 1000
0900 VL IN TIME T/O 1240 RU IN TIME 1000 T/O 1340 ; 0900 1000
0900H: VL IN TIME, BRIEF 1020, STEP 1200, RU IN TIME 1000 ; 0900 1000
VL IN TIME 0900 | BRIEF 1020 STEP 1200 ; 0900 -
VL IN TIME 0900 | BRIEF 1020-1050 ; 0900 -
VL IN TIME 0900 | BRIEF 1020 TO 1050 ; 0900 -
VL IN TIME 0900 | BRIEF VL 1020 RU 1100 ; 0900 -
VL IN TIME 0900 | MASS BRIEF 1020 RM 101 ; 0900 -
VL IN TIME 0900 | BRIEF TIME 1020 ; 0900 -
VL IN TIME 0900 | 1020H: MASS BRIEF ; 0900 -
VL IN TIME 0900 | 1020 WX BRIEF ; 0900 -
VL IN TIME 0900 | MASS BRIEF | 1020 ; 0900 -
VL IN TIME 0900 | BRIEF AT | 1020 ; 0900 -
BRIEF 1020 VL 0900 ; 0900 -
IN TIME/BRIEF 0900/1020 ; 0900 0900
VL IN TIME/BRIEF: 0900/1020 ; 0900 -
VL IN TIME & BRIEF 0900 & 1020 ; 0900 -
VL IN TIME/BRIEF 0900 ; 0900 -
VL IN TIME AND BRIEF 0900 ; 0900 -
0900H: BRIEF + IN TIME ; 0900 0900
RALLY & BRIEF 0830 ; 0830 0830
VL RALLY/BRIEF 0830 ; 0830 -
VL BRIEF/IN TIME 1020/0900 ; 0900 -
VL IN TIME BRIEF 1020-1050 ; -! -
0800H BRIEF, 0540H IN TIME ; 0540 0540
1020 BRIEF 0900 VL IN TIME ; 0900 -
09:00H: FIRST WAVE VL IN TIME + WX/NOTAMS 10:00H: FIRST WAVE RU IN TIME + WX/NOTAMS ; 0900 1000
0900H: FIRST WAVE VL IN TIME + WX/NOTAMS, 1000H: FIRST WAVE RU IN TIME + WX/NOTAMS ; 0900 1000
09:00H: IN TIME + WX/NOTAMS, RU IN TIME 1000 ; 0900 1000
ALL IN TIME 0900 RU IN TIME 1000 ; 0900 1000
IN TIME 0900 RU 1000 ; 0900 1000
0900H: FIRST WAVE IN TIME + WX/NOTAMS, RU 1000H ; 0900 1000
IN TIME 0900 FOR RU ; - 0900
0900 IN TIME VL, 1000 IN TIME RU ; 0900 1000
0900 IN TIME FOR VL, 1000 IN TIME FOR RU ; 0900 1000
VL IN TIME 0900 MEET RU 1130 ; 0900 0900
VL IN TIME 0900 AAR WITH RU 1330 ; 0900 0900
0900 VL IN TIME, T/O AFTER RU 1340 ; 0900 0900
VL IN TIME 0900 + WX/NOTAMS, RU 1000 ; 0900 1000
VL RALLY 0830 RU RALLY 0930 ; 0830 0930
VL REPORT 0900 RU REPORT 1000 ; 0900 1000
VL IN TIME TBC, RALLY AFTER IN TIME ; -! -
VL IN TIME 2-SHIP 0900 ; 0900 -
VL IN TIME 2 SHIPS 0900 ; 0900 -
VL IN TIME 23/12 0900 ; 0900 -
VL IN TIME 3 HRS PRIOR, 0900 ; 0900 -
23.12.26 VL IN TIME 0900 ; 0900 -
23-12 VL IN TIME 0900 ; 0900 -
23.12 VL IN TIME 0900 ; 0900 -
RU IN TIME 10 STEP 1155 ; - -!
IN TIME 10 STEP 1155 ; -! -!
VL IN TIME 0900 RU IN TIME 10 STEP 1255 ; 0900 -!
VL IN TIME 9 BRIEF 1020 STEP 1155 ; -! -
10.00H: RU IN TIME, BRIEF 1120 ; - -!
0830H: RALLY | RU BRING NVG ; 0830 0830
DOORS 0900 | RU BRING NVG ; 0900 0900
WAVE 1: 0900 | RU BRING NVG ; 0900 0900
0900H: FIRST WAVE | VL IN TIME ; 0900 -
VL IN TIME 0900 || VL IN TIME TBC ; 0900 -
late: VL IN TIME 0900 RU IN TIME 1000 ; 0900 1000
late: 0900 VL IN TIME 1000 RU IN TIME ; 0900 1000
late: VL 0900 RU 1000 ; 0900 1000
late: VL IN TIME 0900 | RU 10 ; 0900 -!
late: VL/RU IN TIME 0900 ; 0900 0900`
const TWELVE = `
VL T/O 1240 RU T/O 1340 ; - -
VL IN TIME 0900 || VL T/O 1240 RU T/O 1340 ; 0900 -
VL STEP 1155 RU STEP 1255 ; - -
VL BRIEF 1020 RU BRIEF 1120 ; - -
BRIEF 1020 VL STEP 1155 ; - -
TAKE OFF 1240 ; - -
1020 BRIEF VL 0900 ; 0900 -
1020 BRIEF 0900 VL ; 0900 -
1240 T/O VL 0900 ; 0900 -
T/O 1240, 0900 VL ; 0900 -
BRIEF 1020 0900 VL 1000 RU ; 0900 1000
BRIEF 1020-1050 VL ; - -
0900H: VL IN TIME, 1240H: T/O, 1000H: RU IN TIME, 1340H: T/O ; 0900 1000
0900 VL IN TIME, 1020 BRIEF, 1000 RU IN TIME, 1120 BRIEF ; 0900 1000
VL IN TIME 0900 | STEP | 1155 ; 0900 -
VL IN TIME 0900 | T/O | 1240 ; 0900 -
RU MASS BRIEF ; - -
RU BRIEF AT BLDG 12 ; - -
RU T/O DELAYED ; - -
VL IN TIME 0900 | BRIEF WITH RU ; 0900 -
IN TIME 0900 || RU 1040Z ; 0900 0900!
VL IN TIME 0900 || RU IN TIME 1000 || 1040Z ; 0900! 1000!
VL IN TIME 0900 || IN TIME 1300 ; 0900 1300
VL IN TIME 24 DEC 0900 ; 0900 -
0900 IN TIME, RU 1000 ; 0900 1000
VL 0900 BRIEF 1020 RU 1000 BRIEF 1120 ; 0900 1000
VL IN TIME 0900 BRIEF 1020 RU 1120 ; 0900 0900
VL IN TIME 0900 STEP 1155 RU 1000 ; 0900 1000
VL 0900 + MASS BRIEF ; 0900 -
0900 VL, STEP WITH RU ; 0900 0900
0900 VL + WX/NOTAMS + MASS BRIEF BLDG 12 ; 0900 -
RU IN TIME TBC 1000 ; - 1000
RU IN TIME TBC | 1000 ; - 1000
RU IN TIME 10.00 1000 ; - -!
VL IN TIME BRIEF 1020 0900 ; 0900 -`
const BUILT = `
1020H: MASS BRIEF, VL IN TIME 0900 ; 0900 -
0900H: VL IN TIME, 1000H: RU IN TIME, 1020H: MASS BRIEF ; 0900 1000
VL IN TIME, 1020H: MASS BRIEF ; -! -
0900H: WX/NOTAMS + MASS BRIEF, VL IN TIME ; 0900 -
0900H: VL IN TIME + WX/NOTAMS + MASS BRIEF ; 0900 -
VL IN TIME 0900 MASS BRIEF ; 0900 -
VL BRIEF 1020 RU 1100 ; - -
VL T/O 1240 RU 1340 ; - -
VL 1240 T/O RU 1000 ; - 1000
VL 2-SHIP 0900, RU 4-SHIP 1000 ; 0900 1000`
const LAST = `
VL 0900 BRIEF RU 1020 ; 0900 0900
1020H: MASS BRIEF, 0900 VL, 1000 RU ; 0900 1000
1020H: MASS BRIEF, 0900 VL ; 0900 -
VL 0900 BRIEF 1020 RU 1000 ; 0900 1000
VL BRIEF 1020, 1000 RU ; - -`
/* read so on purpose and told to him, with no note: a row here changes only with his answer. Three did on 24 Dec 26, two given
   the time typed for them, one no longer in at its brief's (D4444, D4458; the plan's section 15) */
const SILENT = `
VL IN TIME 0900 1000 RU ; 0900 1000
0900 IN TIME VL RU 1000 ; 0900 1000
0900H: WX/NOTAMS + MASS BRIEF ; - -
VL IN TIME 0900, BRIEF 1020, RU 1120 ; 0900 0900`
for (const [name, text] of [['section 6, his words and the lines of D4317 to D4409', SIX], ['section 11, the two reads\' lines', ELEVEN], ['section 12, the reader\'s lines', TWELVE], ['section 12, points 21 to 24', BUILT], ['section 12, points 25 and 26', LAST], ['silent still', SILENT]] as const)
  describe(`the plan's ${name}`, () => {
    it.each(cases(text))('%s : %s', (line, want) => {
      const late = line.startsWith('late: '), typed = late ? line.slice(6) : line, lines = stored(typed, TWO, late), w = waveOf(lines)
      expect(gives(w), JSON.stringify(lines)).toBe(want)
      /* a line naming nobody gives ONE note a kind, whichever formations it fails */
      for (const i of reportingIssuesForWave(w).filter(x => x.code !== 'REPORT_ORDER')) {
        expect(i.blocking).toBe(false)
        const same = reportingIssuesForWave(w).filter(x => x.code === i.code && x.lines[0] === i.lines[0] && x.msg === i.msg)
        expect(same).toHaveLength(1)
        if (i.msg.startsWith('WAVE 1:')) expect(reportingIssuesForWave(w).filter(x => x.code === i.code && x.lines[0] === i.lines[0] && x.msg.startsWith('WAVE 1:'))).toHaveLength(1)
        else expect(i.fails).toHaveLength(1)
      }
    })
  })

it('D4474 VL\'s name past a stop from the time that puts it in: RU, left with none, has the "not sure" note', () => {
  for (const s of ['VL IN TIME 3 HRS PRIOR, 0900', '0900H: WX/NOTAMS + MASS BRIEF, VL IN TIME']) expect([at(s), unsure(s)], s).toEqual(['0900 -', [false, true]])
})

describe('three formations, callsigns with figures, the rally box, midnight', () => {
  const THREE: F[] = [...TWO, { cs: 'TG', to: '14:40' }]
  it.each([
    ['0900 VL 1000 RU 1100 TG', '0900 1000 1100', 3], ['VL 0900 RU 1000 TG 1100', '0900 1000 1100', 3], ['0900 VL IN TIME, 1000 RU IN TIME, 1100 TG IN TIME', '0900 1000 1100', 3],
    ['VL/RU IN TIME 0900 TG IN TIME 1000', '0900 0900 1000', 2], ['VL IN TIME 0900 RU/TG IN TIME 1000', '0900 1000 1000', 2], ['IN TIME 0900, RU 1000, TG 1100', '0900 1000 1100', 3],
    ['0900 IN TIME, RU 1000 TG 1100', '0900 1000 1100', 3], ['VL IN TIME 0900 RU IN TIME TBC TG IN TIME 1100', '0900 -! 1100', 3],
  ])('%s', (line, want, n) => { expect(at(line, THREE)).toBe(want); expect(stored(line, THREE)).toHaveLength(n) })
  it('a callsign with figures: the longer name wins, and its figures are no time, folded or not', () => {
    const FIG: F[] = [{ cs: 'VL', to: '12:40' }, { cs: 'VL 2', to: '13:40' }, { cs: 'MG 101', to: '14:40' }]
    expect(at('VL 2 IN TIME 1000', FIG)).toBe('- 1000 -')
    expect(at('VL IN TIME 0900 VL 2 IN TIME 1000 MG 101 IN TIME 1100', FIG)).toBe('0900 1000 1100')
    expect(at('MG 101 IN TIME 1100', FIG)).toBe('- - 1100')
    expect(at('MG 101 IN TIME', FIG)).toBe('- - -!')
    expect(at('0900 VL, 1000 VL 2 10 MG 101', FIG), 'the 2 of VL 2 is no part of the bare 10 before MG 101').toBe('0900 1000 -!')
    expect(intimeFold('MG 101 IN TIME 1100', ['MG 101'])).toBe('MG 101 IN TIME 11:00')
  })
  it('a rally in RU\'s R box: only a line that says IN TIME gets the note (D4457)', () => {
    const R: F[] = [TWO[0]!, { ...TWO[1]!, rl: '11:00' }]
    for (const s of ['RU BRING NVG', 'RU 10', 'RU SAME']) { expect(at(s, R), s).toBe('- -'); expect(at(s), s).toBe('- -!') }
    for (const s of ['RU IN TIME', 'RU IN TIME TBC', '10 RU IN TIME']) expect(at(s, R), s).toBe('- -!')
    expect(at('RU 1040Z', R), 'a time tried is told whatever else is typed').toBe('- -!')
  })
  it('a line naming nobody fails only those with no in-time, in one note', () => {
    const w = waveOf(stored('VL IN TIME 0900 || IN TIME'))
    expect(reportingIssuesForWave(w)).toEqual([{ gi: 0, li: 1, lines: [1], code: 'REPORT_UNRESOLVED', blocking: false, waits: true, fails: [1], msg: 'WAVE 1: no in-time found on In-time line 2. Type a time like 09:00.' }])
  })
  it('VL off 23:30 and RU at 00:30: the first is 23:30, so IN TIME 1600 is 7½ hours before it (D4456)', () => {
    const N: F[] = [{ cs: 'VL', to: '23:30' }, { cs: 'RU', to: '00:30' }]
    expect(at('IN TIME 1600', N)).toBe('1600 <1600')
    expect(at('IN TIME 1500', N)).toBe('1500* <1500*')
    expect(at('RU IN TIME 1600', N), 'RU\'s own line is measured from RU').toBe('- <1600*')
    expect(said(waveOf(stored('IN TIME 1500', N), N))).toEqual(['WAVE 1: in-time 15:00 is more than 8h before the first take-off 23:30. Check the in-time.'])
  })
  it('RU off 14:30: the whole wave\'s 06:00 is measured from VL\'s 12:40, though VL has a line of its own (D4456)', () => {
    expect(at('VL IN TIME 0900 || IN TIME 0600', [TWO[0]!, { cs: 'RU', to: '14:30' }])).toBe('0900 0600')
  })
  it('a cancelled formation counts for nothing: no note, no first take-off', () => {
    const X: F[] = [{ ...TWO[0]!, cx: 'WX' }, { cs: 'RU', to: '14:30' }]
    expect(has(waveOf(['IN TIME 06:00'], X), 'REPORT_EARLY', 1)).toBe(true)
    expect(said(waveOf(['VL IN TIME'], X))).toEqual([])
  })
  it('exactly 8 hours is no note, a minute more is', () => {
    expect(EARLY_INTIME).toBe(480)
    expect([at('VL IN TIME 0440'), at('VL IN TIME 0439')]).toEqual(['0440 -', '0439* -'])
  })
})

describe('D4463 the notes\' words, as he approved them', () => {
  const only = (typed: string, fs = TWO) => said(waveOf(stored(typed, fs), fs))
  it('D4463 note 1: a formation, and a line for the whole wave, said once', () => {
    expect(only('VL IN TIME 0900 || RU IN TIME TBC')).toEqual(['RU: no in-time found on In-time line 2. Type a time like 09:00.'])
    expect(only('IN TIME + WX/NOTAMS')).toEqual(['WAVE 1: no in-time found on In-time line 1. Type a time like 09:00.'])
  })
  it('D4463 note 2: a formation, and a line for the whole wave, said once', () => {
    expect(only('VL IN TIME 1900')).toEqual(['VL: in-time 19:00 (previous day) is more than 8h before take-off 12:40. Check the in-time.'])
    expect(only('IN TIME 0400')).toEqual(['WAVE 1: in-time 04:00 is more than 8h before the first take-off 12:40. Check the in-time.'])
  })
  it('D4463 a line naming both prints each one\'s own take-off', () => {
    expect(only('VL/RU IN TIME 0400')).toEqual(['VL: in-time 04:00 is more than 8h before take-off 12:40. Check the in-time.', 'RU: in-time 04:00 is more than 8h before take-off 13:40. Check the in-time.'])
  })
})

describe('D4462 what is told at once and what waits', () => {
  const none = (typed: string) => { const fs: F[] = [{ cs: 'VL', to: '' }, { cs: 'RU', to: '' }]; return reportingIssuesForWave(waveOf(stored(typed, fs), fs)) }
  it.each(['RU IN TIME 10:0', 'RU IN TIME 2590', 'RU IN TIME 10', 'RU 1040Z', 'RU IN TIME 10.00', 'WAVE 1:900 RU IN TIME', 'RU 10.00 BRIEF 1020'])('%s: at once, before a take-off', s => {
    expect(none(s).map(i => [i.code, i.waits, i.fails])).toEqual([['REPORT_UNRESOLVED', undefined, [1]]])
  })
  it.each(['RU IN TIME TBC', '10 RU IN TIME', 'RU IN TIME', 'RU IN TIME O900', 'RU IN TIME 10AM', 'RU IN TIME 10 00', 'RU BRING NVG', 'VL IN TIME BRIEF 1020', 'VL IN TIME 1900'])('%s: waits for the take-off, and for the box to be left', s => {
    expect(none(s)).toEqual([])
    const w = waveOf(stored(s)), its = reportingIssuesForWave(w); expect(its.length).toBeGreaterThan(0); expect(its.every(i => i.waits === true)).toBe(true)
  })
  it('one take-off is enough: the formation that has it gets the note', () => {
    const fs: F[] = [{ cs: 'VL', to: '12:40' }, { cs: 'RU', to: '' }]
    expect(reportingIssuesForWave(waveOf(['IN TIME'], fs)).map(i => i.fails)).toEqual([[0]])
  })
  it('the time typed over TBC, or straight after it, clears the note', () => {
    expect(at('RU IN TIME TBC')).toBe('- -!'); expect(at('RU IN TIME 1000')).toBe('- 1000'); expect(at('RU IN TIME TBC 1000')).toBe('- 1000')
    expect(at('VL IN TIME BRIEF 1020')).toBe('-! -'); expect(at('VL IN TIME 0900 BRIEF 1020')).toBe('0900 -')
  })
})

describe('D4458 a line only about a brief, a step or a take-off puts nobody in, with no note', () => {
  it.each(['1020 BRIEF 1155 STEP', '1020 BRIEF 1155 STEP 1240 T/O', '1020H: BRIEF, 1155H: STEP', '1020-1050H: MASS BRIEF', '1020 TO 1050 BRIEF', '1020 BRIEF, STEP 1155', 'BRIEF 1020 STEP', '1020/1155 BRIEF/STEP', 'BRIEF/STEP 1020/1155',
    'BRIEFING 1020', 'BRIEFS 1020', 'TAKEOFF 1240', 'TAKE-OFF 1240', 'T/O 1240', 'STEP 1155', 'VL BRIEF TBC', '1020 BRIEF 12 PAX', 'BRIEF 2590', 'RU BRIEF 10.20', '10.20 BRIEF', 'VL 1020-1050 BRIEF', 'VL 1240 T/O RU 1340 T/O', '1240 VL T/O 1340 RU T/O'])('%s', s => { expect(at(s)).toBe('- -') })
  it('a formation\'s own time beside one stays its in-time', () => {
    for (const s of ['VL 0900 BRIEF 1020 STEP', '0900 VL BRIEF 1020 STEP', 'VL 0900 BRIEF TBC', 'VL 0900 BRIEF 10', 'VL 0900 BRIEF 10.20', 'VL 0900 BRIEF RM 12 1020']) expect(at(s), s).toBe('0900 -')
  })
  it('a formation that starts its own words after one is cut off from the words before it (plan section 12, 23)', () => {
    const cut = (s: string) => reportingLinesTyped([s], waveOf([]))
    expect(cut('VL 1240 T/O RU 1000')).toEqual(['VL 1240 T/O', 'RU 1000'])
    expect(cut('VL BRIEF 1020 RU 1000 BRIEF 1120')).toEqual(['VL BRIEF 1020', 'RU 1000 BRIEF 1120'])
    expect(cut('VL 1240 T/O, RU IN TIME 1000')).toEqual(['VL 1240 T/O', 'RU IN TIME 1000'])
    for (const s of ['VL 1240 T/O RU 1000', 'VL BRIEF 1020 RU 1000 BRIEF 1120', 'VL 1240 T/O, RU IN TIME 1000', 'VL 2-SHIP 1240 T/O RU 4-SHIP 1000']) { expect(at(s), s).toBe('- 1000'); expect(at(s, TWO, true), 'stored, never cut: ' + s).toBe('- 1000') }
  })
  it('a mass brief beside each one\'s own in-time, wherever it stands in the row (21)', () => {
    for (const s of ['0900 VL IN TIME, 1000 RU IN TIME, 1020H: MASS BRIEF', '1020H: MASS BRIEF, 0900 VL IN TIME, 1000 RU IN TIME', 'VL IN TIME 0900 RU IN TIME 1000 1020H: MASS BRIEF']) expect(at(s), s).toBe('0900 1000')
    for (const s of ['1020H: MASS BRIEF, VL IN TIME 0900, STEP', 'VL IN TIME TBC 0900 MASS BRIEF', 'VL IN TIME, 0900, BRIEF 1020', '1020H: MASS BRIEF, VL 0900']) expect(at(s), s).toBe('0900 -')
  })
  it('in a line that says IN TIME their times are passed over, a stretch whole', () => {
    for (const s of ['1020 BRIEF, 1155 STEP, VL IN TIME 0900', '1020-1050 BRIEF, VL IN TIME 0900', 'BRIEF 1020, STEP 1155, VL IN TIME 0900']) expect(at(s), s).toBe('0900 -')
    for (const s of ['BRIEF 1020, STEP 1155, VL IN TIME', 'BRIEF 1020-1050 VL IN TIME', '1020-1050 BRIEF, VL IN TIME', 'VL IN TIME/BRIEF/STEP']) expect(at(s), s).toBe('-! -')
    expect(at('VL IN TIME/BRIEF/STEP 0900/1020/1155')).toBe('0900 -')
  })
})

describe('the box: what a row becomes', () => {
  const w = waveOf([])
  it('one row of two is two lines; marks and AND left hanging go, every other word stays', () => {
    expect(reportingLinesTyped(['VL IN TIME 0900 / RU 1000'], w)).toEqual(['VL IN TIME 0900', 'RU 1000'])
    expect(reportingLinesTyped(['VL 0900 AND RU 1000 WX'], w)).toEqual(['VL 0900', 'RU 1000 WX'])
    expect(reportingLinesTyped(['0900 VL IN TIME + WX, 1000 RU IN TIME'], w)).toEqual(['0900 VL IN TIME + WX', '1000 RU IN TIME'])
    expect(reportingLinesTyped(['0900 VL IN TIME 10 RU IN TIME'], w)).toEqual(['0900 VL IN TIME', '10 RU IN TIME'])
    expect(reportingLinesTyped(['WAVE 1: 0900 VL, WAVE 1: 1000 RU'], w)).toEqual(['WAVE 1: 0900 VL', 'WAVE 1: 1000 RU'])
    expect(reportingLinesTyped(['IN TIME 0900 VL, 1000 RU'], w)).toEqual(['IN TIME 0900 VL', '1000 RU'])
    expect(reportingLinesTyped(['0900H: IN TIME + WX/NOTAMS, 1000H: RU IN TIME'], w)).toEqual(['0900H: IN TIME + WX/NOTAMS', '1000H: RU IN TIME'])
  })
  it('a visit writes nothing: a box left as it was stored is never cut, folded or not (3.4)', () => {
    const row = 'VL IN TIME 0900 RU IN TIME 1000', saved = intimeFold(row, ['VL', 'RU'])
    for (const was of [row, saved, ' ' + saved + ' ']) expect(reportingLinesTyped([saved], w, was), was).toEqual([saved])
    expect(reportingLinesTyped([saved + ' WX'], w, saved)).toEqual(['VL IN TIME 09:00', 'RU IN TIME 10:00 WX'])
    expect(at(row, TWO, true), 'and it reads right though it was never cut').toBe('0900 1000')
  })
  it('a stored row read as two: the pieces share its number, each knowing where its time and names stand in it', () => {
    const line = 'WAVE 1: 09:00 VL IN TIME, 10:00H RU IN TIME', p = parseReportingLines(waveOf([line, 'IN TIME 08:00']))
    expect(p.map(x => [x.index, x.targets, x.clock])).toEqual([[0, ['VL'], 540], [0, ['RU'], 600], [1, [], 480]])
    const bit = (s: { at: number, end: number }) => line.slice(s.at, s.end)
    expect(p.slice(0, 2).map(x => [bit(x.time!), x.names.map(bit)])).toEqual([['09:00', ['VL']], ['10:00H', ['RU']]])
  })
  it('Auto sort has one key a stored line, the earliest of its pieces; a line only about a brief is last (D594)', () => {
    expect(reportingSortKeys(waveOf(['BRIEF 10:20', 'VL IN TIME 09:00 RU IN TIME 07:00', 'IN TIME 08:00']))).toEqual([null, 420, 480])
  })
})

/* ONE LINE, ONE TIME: whoever asks */
describe('crew rest, OIL, the sort, the header, the note and the bold all give the same time', () => {
  const VL: F[] = [{ cs: 'VL', to: '12:40' }, { cs: 'RU', to: '' }]
  it.each([['BRIEF RU 1020', null], ['VL IN TIME 0900 BRIEF RU 1020', 540], ['BRIEF 1020 VL IN TIME 0900', 540], ['VL 500 FT IN TIME 0900', 540], ['1020 BRIEF VL 0900', 540], ['VL IN TIME BRIEF 1020', null], ['VL IN TIME 0900HRS', 540],
    ['23.12 VL IN TIME 0900', 540], ['VL IN TIME TBC 0900', 540], ['1000 VL IN TIME 0900', 600], ['T/O 1240', null], ['VL IN TIME 0900 RU IN TIME 1000', 540], ['VL IN TIME 1900', 1140 - 1440]] as [string, number | null][])('%s', (typed, t) => {
    const lines = stored(typed, VL), w: any = waveOf(lines, VL), f = { ...w.formations[0], ld: '13:40' }, one = { ...w, formations: [w.formations[0]] }
    expect(seatIntime(w, f, 760), 'crew rest').toBe(t)
    expect(fltOilWin(w, f, 140, 60)![0], 'OIL').toBe(t ?? 760 - 140)
    const vl = w.intimes.filter((x: string) => readLine(x, ['VL', 'RU']).some(p => !p.targets.length || p.targets.includes('VL')))
    expect(reportingSortKeys({ ...one, intimes: vl }).find(k => k != null) ?? null, 'the sort').toBe(t)
    const only = { ...w, formations: [w.formations[0], { ...w.formations[1], cx: 'WX' }] }
    expect(waveInTime(only), 'the header').toBe(t ?? 760)
    expect(has(w, 'REPORT_UNRESOLVED', 0), 'the note').toBe(t == null && typed.includes('VL'))
    const bold = lines.flatMap(x => [...intimeLineHTML(x, ['VL', 'RU']).matchAll(/<b>(\d\d):(\d\d)/g)].map(m => +m[1]! * 60 + +m[2]!))
    if (t == null) expect(bold, 'the bold').toEqual([]); else expect(bold, 'the bold').toContain((t + 1440) % 1440)
  })
  it('a cut row still on one line has both its formations bold with their times, and the brief plain (D4460)', () => {
    expect(intimeLineHTML('VL IN TIME 0900 RU IN TIME 1000 BRIEF 1120', ['VL', 'RU'])).toBe('<b>VL</b> IN TIME <b>09:00</b> <b>RU</b> IN TIME <b>10:00</b> BRIEF 11:20')
  })
})

/* THE PROPERTIES, over made-up lines */
describe('over many made-up lines', () => {
  const css = ['VL', 'RU'], w = waveOf([])
  const W = ['VL', 'RU', 'VL/RU', 'IN TIME', 'IN TIME', 'BRIEF', '0900', '1000', '09:00', '1020H', '900', '10', '10:0', '2590', '10.00', 'TBC', 'WX/NOTAMS', '+', ',', 'AND', 'WAVE 1:', 'FIRST WAVE', 'RALLY AFTER IN TIME', 'RALLY',
    '2 SHIPS', 'STEP', 'T/O', 'O900', '1040Z', '0900HRS', 'AT', '/', '-', 'WAVE 1:0900', '24 DEC', 'MASS', 'MASS BRIEF', '2-SHIP', 'STEP', 'T/O']
  let seed = 7919
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 }
  const any = (n: number) => Array.from({ length: n }, () => W[Math.floor(rnd() * W.length)]).join(' ')
  /* every third line written as people write two formations' times, the odd word thrown in */
  const one = (cs: string) => [[cs, 'IN TIME', any(1)], [any(1), cs, 'IN TIME'], [cs, any(1)], [any(1), cs]][Math.floor(rnd() * 4)]!.join(' ')
  const make = (n: number) => rnd() < 0.33 ? [one('VL'), rnd() < 0.3 ? any(1) : '', one('RU'), rnd() < 0.3 ? any(2) : ''].filter(Boolean).join(' ') : any(n)
  const reads = (s: string) => readLine(s, css).map(p => [p.targets.join('/'), p.clock, p.malformed])
  /* made of odd words, where it still is one: known, so that a new one is seen. In three the time is later than the one before */
  const SLIPS: string[] = [
    '1000 2 SHIPS MASS BRIEF 900 0900HRS T/O 0900 VL/RU', 'WAVE 1:0900 STEP 0900HRS MASS VL 900 - BRIEF', '24 DEC 2590 0900 VL/RU STEP 900 RU 2-SHIP', 'TBC 10.00 T/O 0900 VL AND',
    '0900HRS T/O 0900HRS VL/RU 2-SHIP AT', '1040Z 2-SHIP 0900HRS MASS MASS BRIEF 1020H VL', '0900 10 T/O 0900HRS VL', '/ 2 SHIPS 09:00 AND MASS BRIEF 1000 AT VL',
    'O900 VL T/O 900 RU', '+ O900 2590 STEP 900 VL 2590 T/O', '10.00 1000 O900 STEP 1020H VL', '0900HRS 0900 2590 MASS BRIEF 1020H VL/RU -',
    'O900 O900 BRIEF 900 AND RU STEP 1040Z', '10:0 MASS STEP 09:00 VL T/O 2-SHIP WAVE 1:0900', '0900HRS STEP 0900 VL/RU - STEP', '1040Z T/O - 1020H - VL/RU',
    '1040Z T/O , 0900HRS RU RU WX/NOTAMS 1040Z', '09:00 + BRIEF 900 VL O900', '1000 2590 WAVE 1:0900 RU T/O 0900HRS TBC VL/RU', '1020H 2590 T/O 0900 1040Z 2590 WAVE 1:0900',
  ]
  it('in a line that does not say IN TIME, a time straight after BRIEF, STEP or T/O is nobody\'s in-time, but for the odd ones named (D4458)', () => {
    let seen = 0, excused = 0; const slips: string[] = []
    for (let k = 0; k < 40_000; k++) {
      const s = make(2 + Math.floor(rnd() * 7)); if (/IN TIME|RALLY/.test(s)) continue
      const its = readLine(s, css).map(p => p.time?.at)
      for (const m of s.matchAll(/(BRIEF|STEP|T\/O)(?:[^A-Za-z0-9]|\bAT\b)+/g)) {
        const at = m.index! + m[0].length, t = lineClocks(s).find(c => c.at === at && c.min != null); if (!t) continue
        const was = lineClocks(s).filter(c => c.end <= m.index!).at(-1)
        /* but of "1020 BRIEF 0900 VL" the one before is the brief's, and the one after VL's (plan section 12, 2). An odd word may stand
           between ("0900 T/O 0900 MASS VL"), and the one before may be a slip ("0900 10 T/O 0900HRS VL"), or its own formation named
           ("0900 VL STEP 900 RU"), if another then follows (the design's section 7). With no time or slip before it, never, and only where
           the one after is EARLIER: a man is in before his brief, so a later one is the brief's own (the blind read of 24 Dec 26) */
        const lead = /(?:^|\s)(?:\S*\d:?\d\d\S*|10|10:0|10\.00)\s((?:WAVE 1:|2 SHIPS|2-SHIP|24 DEC|(?!BRIEF|STEP|T\/O)\D)*)$/.exec(s.slice(0, m.index!))
        if (lead && (/\b(VL|RU)\b/.test(lead[1]!) ? /^(?:(?!BRIEF|STEP|T\/O)[^0-9])*?\b(VL|RU)\b/ : /[A-Za-z0-9]/).test(s.slice(t.end)) && was?.min != null && t.min! < was.min) { excused++; continue }
        /* and a comma parts the word from it where another time stands before (26) */
        if (/[,;]/.test(m[0]) && lineClocks(s).some(c => c.end <= m.index!)) continue
        seen++; if (its.includes(at)) slips.push(s)
      }
    }
    expect([seen > 1000, excused < seen / 10], `${seen} asked, ${excused} excused`).toEqual([true, true])
    expect(slips).toEqual(SLIPS)
  })
  it('the fold never moves an in-time, a cut row is never cut again, and no join loses a time but one under BRIEF, STEP or T/O', () => {
    let cuts = 0, joins = 0
    for (let k = 0; k < 6_000; k++) {
      const s = make(2 + Math.floor(rnd() * 8)), t = intimeFold(s, css)
      if (JSON.stringify(reads(s)) !== JSON.stringify(reads(t))) expect.fail('fold ' + JSON.stringify([s, reads(s), t, reads(t)]))
      if (intimeFold(t, css) !== t) expect.fail('fold twice ' + JSON.stringify([s, t]))
      const x = reportingLinesTyped([s], w), y = x.flatMap(l => reportingLinesTyped([l], w)); if (x.length > 1) cuts++
      if (JSON.stringify(x) !== JSON.stringify(y)) expect.fail('cut twice ' + JSON.stringify([s, x, y]))
      if (JSON.stringify(x.flatMap(l => reads(l))) !== JSON.stringify(reads(s))) expect.fail('cut and stored ' + JSON.stringify([s, x]))
      const rows = Array.from({ length: 2 + Math.floor(rnd() * 2) }, () => make(1 + Math.floor(rnd() * 4))), out = reportingLinesTyped(rows, w), apart = rows.flatMap(r => reportingLinesTyped([r], w)); if (out.length < apart.length) joins++
      const clocks = (ls: string[]) => ls.flatMap(reads).map(r => r[1]).filter(c => c != null), after = clocks(out)
      if (!apart.some(r => /(BRIEF|STEP|T\/O)( AT)?\W*$/.test(r)) && clocks(apart).some(c => !after.includes(c))) expect.fail('join ' + JSON.stringify([rows, out]))
      if (JSON.stringify(out.flatMap(l => reportingLinesTyped([l], w))) !== JSON.stringify(out)) expect.fail('joined then cut ' + JSON.stringify([rows, out]))
    }
    expect([cuts > 100, joins > 1000], `${cuts} cuts, ${joins} joins`).toEqual([true, true])
  })
})
