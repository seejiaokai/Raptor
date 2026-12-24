/* HOW AN IN-TIME LINE'S TIMES ARE SHARED OUT ([INTIME-ONE-RULE], 24 Dec 26; engine/intimeread.ts): the lines people were seen to
   type, and those written to break the reader, each with the answer a person means. The wants were set down before the reader ran
   on them (docs/superpowers/briefs/2026-12-24-intime-design-opus.md). A formation put in LATER than typed, with no red note, is the
   worst fault there is: crew rest and OIL are worked out from it. The plan's own rows are intimerule.test.ts. */
import { describe, expect, it } from 'vitest'
import { callsignsOf, intimeFold, lineClocks, readLine, reportingIssuesForWave, reportingLinesTyped, resolveReporting } from './reporting'
import { doubts, pieces } from './intimeread'

type F = { cs: string, to: string }
const TWO: F[] = [{ cs: 'VL', to: '12:40' }, { cs: 'RU', to: '13:40' }], THREE: F[] = [...TWO, { cs: 'TG', to: '14:40' }]
const mins = (x: string) => { const [, h, m] = /^(\d+):?(\d\d)$/.exec(x)!; return +h! * 60 + +m! }
const hhmm = (t: number) => String(Math.floor(((t + 1440) % 1440) / 60)).padStart(2, '0') + String((t + 1440) % 60).padStart(2, '0')
const wave = (intimes: string[], fs: F[]) => ({ label: 'WAVE 1', intimes, formations: fs })
/* rows typed in one box, saved as the box saves them, read as crew rest reads them */
const saved = (rows: string[], fs: F[]) => { const w = wave([], fs), css = callsignsOf(w); return reportingLinesTyped(rows, w).map(x => intimeFold(x, css)) }
const inTimes = (lines: string[], fs: F[]) => fs.map(f => resolveReporting(wave(lines, fs), f, mins(f.to)).inTime)
const noted = (lines: string[], fs: F[]) => reportingIssuesForWave(wave(lines, fs)).some(i => i.code !== 'REPORT_ORDER')
const codes = (lines: string[], fs: F[]) => new Set(reportingIssuesForWave(wave(lines, fs)).map(i => i.code))
const notes2 = (lines: string[], fs: F[] = TWO) => reportingIssuesForWave(wave(lines, fs)).filter(i => i.code !== 'REPORT_ORDER').map(i => i.msg)
/* each formation's in-time, `p` the evening before, `-` none; after them the red notes, ` n` no in-time found or more than 8 hours early, ` ?` not sure (D4474) */
const boxes = (typed: string, fs: F[]) => typed.split(' || ').flatMap(b => saved(b.split('\\n'), fs))
const answer = (typed: string, fs: F[] = TWO) => { const l = boxes(typed, fs); return inTimes(l, fs).map(t => t == null ? '-' : (t < 0 ? 'p' : '') + hhmm(t)).join(' ') + (['REPORT_UNRESOLVED', 'REPORT_EARLY'].some(c => codes(l, fs).has(c as any)) ? ' n' : '') + (codes(l, fs).has('REPORT_UNSURE') ? ' ?' : '') }

/* `line => in-times [n] [?]`; `\n` the next row of the box, ` || ` another box; `@` the formations and their take-offs for the lines under it */
const each = (list: string, ask: (line: string, want: string, fs: F[]) => void) => {
  let fs = TWO
  for (const l of list.trim().split('\n')) {
    if (l.startsWith('@')) { fs = l.slice(1).split(',').map(x => { const [cs, to] = x.trim().split('='); return { cs: cs!, to: to! } }); continue }
    const [line, want] = l.split(' => ') as [string, string]; ask(line, want, fs)
  }
}
const wrong = (list: string) => {
  let n = 0; const out: string[] = []
  each(list, (line, want, fs) => { const got = answer(line, fs); n++; if (got !== want) out.push(`[${line}] want ${want}, got ${got}`) })
  expect(n).toBeGreaterThan(5)
  return out
}
describe('the lists, every line its wanted answer', () => {
  it('the mends of the plan\'s section 15 and of the hidden lines, and their neighbours', () => { expect(wrong(MENDS)).toEqual([]) })
  it('a line only about a brief, a step or a take-off, whatever the words between (D4458)', () => { expect(wrong(BRIEFS)).toEqual([]) })
  it('the reader\'s lines', () => { expect(wrong(READER)).toEqual([]) })
  it('the designers\' attack lines', () => { expect(wrong(MINE)).toEqual([]) })
  it('the safe side: a remark, the whole wave\'s in-time, nearness (the plan\'s section 16)', () => { expect(wrong(CHOOSING)).toEqual([]) })
  it('the blind read\'s lines and the redesign\'s', () => { expect(wrong(BLIND)).toEqual([]) })
  it('tied to a time, or only spoken of (the plan\'s section 18)', () => { expect(wrong(TIED)).toEqual([]) })
  it('plainly its own time, or the note says so (the plan\'s section 19)', () => { expect(wrong(PROVEN)).toEqual([]) })
  it('D4467 a later time beside a formation\'s own name, where the app uses the wave\'s', () => { expect(wrong(GAVE_WAY)).toEqual([]) })
  it('the third blind read\'s lines (the plan\'s section 20)', () => { expect(wrong(THIRD)).toEqual([]) })
  it('the fourth blind read\'s lines', () => { expect(wrong(FOURTH)).toEqual([]) })
  it('a formation\'s own line wins over the wave\'s time another line lends it (D500)', () => { expect(wrong(OWN_LINE)).toEqual([]) })
  /* known, and told to him: here so that a change to any of them is seen. One that comes right moves to the list above */
  it('still wrong, told: each gives what it gave when it was told', () => {
    const now = STILL.trim().split('\n').map(l => l.split(' => ')), as = (k: number) => now.map(x => x.length < 3 ? x[0] : x[0] + ' => ' + x[k]).join('\n')
    expect(wrong(as(2))).toEqual([]); expect(now.filter(x => x.length > 2 && x[1] === x[2])).toEqual([])
  })
})

/* ONE SHORT LINE FOR EACH FAULT OF THE TABLE AND EACH RULE: with that one taken out, its line breaks. Three answers: a third
   formation, TG, is in the wave */
const TABLE: [string, string, string][] = [
  ['loose', 'IN 0900 VL IN 1000 RU', '0900 1000 - ?'],
  ['unused', 'SIM 0800 VL REPORT 0900 - 1000 RU REPORT BRIEF 1120 STEP 1255', '0900 1000'],
  ['bare', '0900 (VL) / BRIEF 1020 & RU BY 1000 (GYM FIRST)', '0900 1000'],
  ['colon', 'REPORT 1000 FOR RU 1300 TAXI', '- 1000 ?'],
  ['beside', 'VL 0900 BRIEF 1020 STEP', '0900 -'],
  ['order', 'VL 1240 T/O RU 1000', '- 1000'],
  ['nobody', 'IN 0900 VL STEP 1155; IN 1000 RU STEP 1255', '0900 1000'],
  ['remark', '0900 VL / RU IN 1000 WX', '0900 1000'],
  ['apart', 'VL 0900 (WX); IN 1000 RU, SIM 1500', '0900 1000'],
  ['around', '0900 - VL 1020 BRIEF 1155 STEP 1000 - RU / BRIEF 1120, MASS BRIEF 1130', '0900 1000'],
  ['turned', 'SIM 0800 VL IN 0900. RU IN 1000', '0900 1000'],
  ['a take-off only talked of', '0900 (VL), 1000 (RU) T/O AS PLANNED', '0900 1000'],
  ['a take-off talked of, then the next formation', '0900 VL T/O AS PLANNED 1000 RU', '0900 1000'],
  ['T/O REPORT is the take-off\'s', 'T/O REPORT 1240', '- -'],
  ['a bare run of times is one stretch', '0900 1020 1155 1240 VL', '0900 -'],
  ['ALL BUT', 'ALL BUT RU IN TIME 0930', '0930 -'],
  ['WAS no longer holds', 'VL WAS 0800 NOW 0900', '0900 -'],
  ['a name only spoken of', 'VL IN TIME 0900 AFTER RU 1000 BRIEF', '0900 0900'],
  ['OTHERS and REST', 'VL IN TIME 0900, OTHERS 1000', '0900 1000'],
  ['a name with words of its own', '0900 1020 IN RU NOTAMS', '- 0900 ?'],
  ['one each, in order', 'VL/RU 0900/1000', '0900 1000'],
  ['one each, words', 'BRIEF/IN TIME 1020/0900', '0900 0900'],
  ['the order of a day', 'VL T/O 1240 RU 1340', '- -'],
  ['a stop before the words', 'VL IN TIME, 1020H: MASS BRIEF', '- - n'],
  ['the time that opens the line', '0900 WX, VL IN TIME 1000', '0900 0900'],
  ['a number that is no time', 'VL RM 204 REPORT 0900', '0900 -'],
  ['a cut only where each part still says the same', '0900 (VL); 1000 REPORT RU, SIM 1500', '0900 1000'],
  ['figures against a callsign', 'VL0900', '- - n'],
  ['a count of jets in brackets', 'VL (4) IN TIME 0900 - RU (4) IN TIME 1000', '0900 1000'],
  ['words between IN TIME and a brief\'s time', 'VL IN TIME 1 HR BEFORE 1020 BRIEF', '- - n'],
  ['the safe side: the whole wave\'s', 'VL IN TIME 0830, ALL IN TIME 0900', '0830 0900'],
  ['the safe side: not a formation\'s own next step', 'VL IN TIME 0900, RALLY 0930', '0900 - ?'],
  ['the safe side: nor the in-time of something else', 'VL IN TIME 0900. SIM IN TIME 0930', '0900 - ?'],
  ['the safe side: a remark', 'IN TIME 0900 VL SIM 1020', '0900 - ?'],
  ['the safe side: a remark, the others\' kept', 'IN TIME 0900 VL; EVERYONE 0930', '0900 0930'],
  ['the safe side: nearness', 'IN TIME 0900, VL BRIEF 1020, IN TIME 1000', '0900 0900'],
  ['left out of a brief, not of the in-time', 'IN TIME 0900, BRIEF 1020 LESS RU', '0900 0900'],
]
describe('the table of faults, and the rules', () => {
  it.each(TABLE)('%s: %s', (_, line, want) => { expect(answer(line, want.split(' ').filter(x => x !== 'n' && x !== '?').length === 3 ? THREE : TWO)).toBe(want) })
  it('D504 a callsign keeps its formation\'s meaning in remarks too: the line is that formation\'s', () => {
    /* …and where its words may be only a job, or its brief's, the note asks for the others (D4474; the plan's sections 18 and 19) */
    for (const s of ['IN TIME 0900 VL BRIEF 1020', '0900 IN TIME VL WX/NOTAMS', 'VL WX/NOTAMS, IN TIME 0900', 'VL BFM, IN TIME 0900']) expect(answer(s), s).toBe('0900 - ?')
    for (const s of ['VL IN TIME 0900 MEET RU 1130', 'VL IN TIME 0900, STEP WITH RU', 'VL IN TIME 0900 JOIN RU FOR LUNCH', 'VL IN TIME 0900, RU TO DO WX']) expect(answer(s), s).toBe('0900 0900')
  })
  /* his answer of 24 Dec 26, over D504 as it was built: RU was left with no in-time, and nothing said so */
  it('D4473 the whole wave\'s in-time stays the wave\'s where a formation is only given a job, in either order', () => {
    for (const s of ['IN TIME 0900, VL TO DO WX', 'VL TO DO WX, IN TIME 0900', '0900H: FIRST WAVE IN TIME, VL TO DO WX/NOTAMS', 'IN TIME 0900 RU BRING NVG', 'RU TO BRING NVG. IN TIME 0900', 'IN TIME 0900, VL/RU TO DO WX', 'VL TO DO WX, 0900 IN TIME', 'IN TIME 0900 VL TO COLLECT MAPS']) {
      expect(answer(s), s).toBe('0900 0900'); expect(readLine(s, ['VL', 'RU']).map(r => [r.targets, r.names]), s).toEqual([[[], []]])
    }
    /* the formation's own stays its own */
    for (const s of ['VL IN TIME 0900', '0900 VL', 'VL, IN TIME 0900', 'IN TIME 0900 VL', 'IN TIME 0900, VL', 'VL TO BE IN TIME 0900', 'VL TO REPORT, IN TIME 0900', 'VL IN TIME 0900 TO DO WX']) expect(answer(s), s).toBe('0900 -')
    /* one with a time of its own keeps it; two in-times, each beside a job, are each that formation's */
    expect(answer('IN TIME 0900, VL TO DO WX, RU IN TIME 1000', THREE)).toBe('0900 1000 0900')
    expect(answer('VL TO DO WX, IN TIME 0900. RU TO DO NOTAMS, IN TIME 1000')).toBe('0900 1000')
    /* the job's own time is no in-time: nobody is in later than the wave */
    for (const s of ['IN TIME 0900 VL TO DO WX BY 1000', 'IN TIME 0900: VL TO DO WX BY 1000', '0900H: IN TIME VL TO SET UP BY 0930H', 'IN TIME 0900 VL TO COLLECT NVG BY 1000']) expect(answer(s), s).toBe('0900 0900')
    expect(answer('IN TIME 0900, VL TO DO WX AT 1000')).toBe('0900 0900 ?')   // told since D4467; BY is the job's end, and is not
  })
  it('PLUS, and a + after a count of jets, join two formations as AND does', () => {
    for (const s of ['VL PLUS RU IN TIME 0910', 'VL (4) + RU (2) IN TIME 0910', 'VL (4) & RU (2) IN TIME 0910', '0910 VL PLUS RU']) expect(answer(s), s).toBe('0910 0910')
    expect(answer('VL IN TIME 0910 PLUS WX')).toBe('0910 -')
  })
  it('a name left out is bold no more than it is in, and a reading handed out is the caller\'s own', () => {
    const css = ['VL', 'RU'], a = readLine('ALL BUT RU IN TIME 0900', css), b = () => readLine('VL IN TIME 0900', css)
    expect(a.map(r => [r.targets, r.names, r.clock])).toEqual([[['VL'], [], 540]])
    b()[0]!.targets.push('RU'); b()[0]!.names.length = 0; b()[0]!.time!.at = 0
    expect(b().map(r => [r.targets, r.names.length, r.time!.at])).toEqual([[['VL'], 1, 11]])
  })
})

describe('a cut leaves no scraps', () => {
  it.each([
    ['VL IN TIME 0900 (RU 1000)', ['VL IN TIME 0900', 'RU 1000']], ['IN TIME 0900 EXCEPT RU 1000', ['IN TIME 0900', 'RU 1000']],
    ['VL IN TIME 0900 BUT RU IN TIME 1000', ['VL IN TIME 0900', 'RU IN TIME 1000']], ['VL IN TIME 0900, THEN RU IN TIME 1000', ['VL IN TIME 0900', 'RU IN TIME 1000']],
    ['IN TIME 0900 ALL EXCEPT RU 1000', ['IN TIME 0900 ALL', 'RU 1000']], ['VL IN TIME 0900 (RU IN TIME 1000)', ['VL IN TIME 0900', 'RU IN TIME 1000']],
    ['(VL IN TIME 0900 RU IN TIME 1000)', ['VL IN TIME 0900', 'RU IN TIME 1000']], ['VL IN TIME (0900 RU IN TIME 1000)', ['VL IN TIME 0900', 'RU IN TIME 1000']],
    ['VL IN TIME 0900) RU IN TIME 1000', ['VL IN TIME 0900', 'RU IN TIME 1000']], ['VL (IN TIME 0900) RU 1000', ['VL (IN TIME 0900)', 'RU 1000']], ['VL 0900 (WX) RU 1000', ['VL 0900 (WX)', 'RU 1000']],
  ])('%s', (line, want) => { expect(pieces(line, ['VL', 'RU'])).toEqual(want) })
})

/* THE NOTE FOR "NOT SURE", on since his answer of 24 Dec 26 (D4474). The two words of 24 Dec 26, 04:45: a line that names
   the formation is not asked whose the time is, and three times are not "two" */
describe('the note for "not sure"', () => {
  const notes = (typed: string, fs: F[] = TWO) => { const l = boxes(typed, fs); return reportingIssuesForWave(wave(l, fs)).filter(i => i.code !== 'REPORT_ORDER') }
  it.each([
    ['an earlier time passed over', '0900 BRIEF 1020 VL', ['VL: In-time line 1 has two times. The app uses 10:20, not 09:00. Check the in-time.']],
    ['the same for the whole wave is one note', 'DOORS 0845 IN TIME 0900', ['WAVE 1: In-time line 1 has two times. The app uses 09:00, not 08:45. Check the in-time.']],
    ['more than two times', 'VL 0900 BRIEF AUDITORIUM 0850 WX 0800', ['VL: In-time line 1 has more than one time. The app uses 09:00, not 08:00. Check the in-time.', 'RU: no in-time. The app can’t tell who the 08:00 on In-time line 1 is for. Check the line.']],
    ['a time nobody has, a formation the line does not name', 'VL IN TIME 0900 UR 1000', ['RU: no in-time. The app can’t tell who the 10:00 on In-time line 1 is for. Check the line.']],
    ['a brief only talked of, the formation named', '0900 VL BRIEF CANX', ['VL: no in-time. The app can’t tell if the 09:00 on In-time line 1 is an in-time. Check the line.']],
    ['the order of a day', 'VL 0900 - 1240 T/O', ['VL: no in-time. The app can’t tell if the 09:00 on In-time line 1 is an in-time. Check the line.']],
    ['another line gives the time', 'IN TIME 1000 || 0900 VL BRIEF CANX', ['VL: the app uses 10:00, not the 09:00 on In-time line 2. Check the in-time.']],
    ['the same, by the order of a day', 'IN TIME 1000 || VL 0900 - 1240 T/O', ['VL: the app uses 10:00, not the 09:00 on In-time line 2. Check the in-time.']],
    ['its own line\'s time, in words the app does not know, over the wave\'s earlier one (D500)', 'IN TIME 0900 || RU BFM 1000', ['RU: the app uses 10:00, not the 09:00 on In-time line 1. Check the in-time.']],
    ['another line of its own gives it', 'VL IN TIME 1000 || 0900 VL BRIEF CANX', ['VL: the app uses 10:00, not the 09:00 on In-time line 2. Check the in-time.']],
    ['the wave\'s time beside a job in words on no list', 'VL SETTING UP, IN TIME 0900', ['RU: no in-time. The app can’t tell who the 09:00 on In-time line 1 is for. Check the line.']],
    ['the evening before', 'VL SETTING UP, IN TIME 2300', ['RU: no in-time. The app can’t tell who the 23:00 (previous day) on In-time line 1 is for. Check the line.', 'VL: in-time 23:00 (previous day) is more than 8h before take-off 12:40. Check the in-time.']],
    ['a time tried and not read is told alone (D4462)', 'RU SIM 0830, IN TIME 10:0', ['RU: the app can’t read the time on In-time line 1. Type a time like 09:00.']],
    ['a brief\'s and a step\'s are plainly theirs', 'BRIEF 1020, STEP 1155, VL IN TIME', ['VL: no in-time found on In-time line 1. Type a time like 09:00.']],
    ['a time after its words, each formation of the list told (D4474; the plan\'s section 19)', 'IN TIME 0900 VL AND RU 1000', ['VL: In-time line 1 has two times. The app uses 10:00, not 09:00. Check the in-time.', 'RU: In-time line 1 has two times. The app uses 10:00, not 09:00. Check the in-time.'], THREE],
    ['only the wave\'s time that counts, its earliest', 'IN TIME 0930 || IN TIME 0900 || RU ACM 1000', ['RU: the app uses 10:00, not the 09:00 on In-time line 2. Check the in-time.']],
    ['a formation left with none beside another time than its own', 'RU AT 1000, IN TIME 0900', ['VL: no in-time. The app can’t tell who the 09:00 on In-time line 1 is for. Check the line.', 'RU: In-time line 1 has two times. The app uses 09:00, not 10:00. Check the in-time.']],
    ['the usual job after the time, and one that may be what the time is for', 'IN TIME 0900 || RU 1000 TO DO WX', []], ['', 'IN TIME 0900 || RU 1130 COLLECT NVG', ['RU: the app uses 11:30, not the 09:00 on In-time line 1. Check the in-time.']],
    ['such words in brackets', 'IN TIME 0900 || RU 1000 (ACM)', ['RU: the app uses 10:00, not the 09:00 on In-time line 1. Check the in-time.']],
    ['a name with only a job, no stop before it', 'IN TIME 0900 RU 1000 VL TO DO WX', ['VL: In-time line 1 has two times. The app uses 10:00, not 09:00. Check the in-time.']],
    ['a time typed against the next formation\'s name is told, and never lost to it', 'VL IN TIME 0900RU 1000', ['VL: the app can’t read the time on In-time line 1. Type a time like 09:00.']],
    ['D4467 the wave\'s time used, a later one beside his name', 'IN TIME 0600, RU ACM 0700', ['RU: In-time line 1 has two times. The app uses 06:00, not 07:00. Check the in-time.']],
    ['D4467 each formation by the time beside its own name', 'IN TIME 0600, RU ACM 0700, VL ACM 0710', ['VL: In-time line 1 has more than one time. The app uses 06:00, not 07:10. Check the in-time.', 'RU: In-time line 1 has more than one time. The app uses 06:00, not 07:00. Check the in-time.']],
    ['D4467 one note a formation, its first', 'IN TIME 0600, RU ACM 0700, RU BFM 0800', ['RU: In-time line 1 has more than one time. The app uses 06:00, not 07:00. Check the in-time.']],
    ['D4467 on two lines as it was', 'IN TIME 0600 || RU ACM 0700', ['RU: the app uses 07:00, not the 06:00 on In-time line 1. Check the in-time.']],
    ['D4467 a job to be done BY a time says no in-time', 'IN TIME 0900, VL TO DO WX BY 1000', []],
    ['words left between two in-times may be what the second is for (D4474)', 'REPORT 0900 MEETING 1130 VL', ['VL: In-time line 1 has two times. The app uses 11:30, not 09:00. Check the in-time.']],
    ['', '0900 ALL SIM 1130 FOR VL', ['VL: In-time line 1 has two times. The app uses 11:30, not 09:00. Check the in-time.']],
    ['', 'IN TIME 0900 AND MEETING 1130 RU', ['RU: In-time line 1 has two times. The app uses 11:30, not 09:00. Check the in-time.']],
    ['two formations named and one time after them: whose it is is the question', 'VL BFM, RU ACM IN TIME 0900', ['VL: no in-time. The app can’t tell who the 09:00 on In-time line 1 is for. Check the line.']],
    ['the same past the wave\'s time, an earlier one', 'IN TIME 0900. VL WX, RU NOTAMS 0830', ['VL: In-time line 1 has two times. The app uses 09:00, not 08:30. Check the in-time.']],
    ['', 'IN TIME 0900 || VL WX, RU NOTAMS 0830', ['VL: the app uses 09:00, not the 08:30 on In-time line 2. Check the in-time.']],
    ['a mission in a bracket or past a dash is one too', 'IN TIME 0900 VL (BFM)', ['RU: no in-time. The app can’t tell who the 09:00 on In-time line 1 is for. Check the line.']],
    ['more than 8 hours early at the wave\'s time: one note of a kind for one man', 'IN TIME 0400, RU ACM 1000', ['RU: In-time line 1 has two times. The app uses 04:00, not 10:00. Check the in-time.', 'WAVE 1: in-time 04:00 is more than 8h before the first take-off 12:40. Check the in-time.']],
    ['D4467 the later time past a stop from the name', 'IN TIME 0600, RU ACM, IN BY 0700', ['RU: In-time line 1 has two times. The app uses 06:00, not 07:00. Check the in-time.']],
    ['plain lines', '0900 VL, RU 1000', []], ['', 'IN TIME 0900 || RU IN TIME 1000', []], ['', 'IN TIME 0900, VL TO DO WX', []], ['', 'VL IN TIME 0900', []], ['', 'IN TIME 0900 BRIEF 1020', []], ['', 'VL IN TIME 1000 NOT 0900', []],
    ['only about a take-off (D4458)', '1240 T/O 1400 LAND', []],
    ['no time at all keeps its own note', 'VL IN TIME TBC', ['VL: no in-time found on In-time line 1. Type a time like 09:00.']],
    ['one "no in-time" note a man: his own line with no time, and not whose another line\'s time is', 'VL IN TIME 1000 CHANGED TO 0900 || RU IN TIME TBC', ['VL: In-time line 1 has two times. The app uses 10:00, not 09:00. Check the in-time.', 'RU: no in-time found on In-time line 2. Type a time like 09:00.']],
    ['the other order', 'RU IN TIME TBC || VL IN TIME 1000 CHANGED TO 0900', ['VL: In-time line 2 has two times. The app uses 10:00, not 09:00. Check the in-time.', 'RU: no in-time found on In-time line 1. Type a time like 09:00.']],
    ['his own line\'s time not read, told at once', 'VL IN TIME 0900 UR 1000 || RU IN TIME 07:0', ['RU: the app can’t read the time on In-time line 2. Type a time like 09:00.']],
    ['…and one that waits', 'VL BFM, IN TIME 0900 || RU IN TIME 7PM', ['RU: the app can’t read the time on In-time line 2. Type a time like 09:00.']],
    ['a third formation with no line of its own is still told', 'VL IN TIME 0900 UR 1000 || RU IN TIME TBC', ['TG: no in-time. The app can’t tell who the 10:00 on In-time line 1 is for. Check the line.', 'RU: no in-time found on In-time line 2. Type a time like 09:00.'], THREE],
    ['his own line may have it: that note, and not the other line\'s', 'VL IN TIME 1000 CHANGED TO 0930 || 0900 RU BRIEF CANX', ['VL: In-time line 1 has two times. The app uses 10:00, not 09:30. Check the in-time.', 'RU: no in-time. The app can’t tell if the 09:00 on In-time line 2 is an in-time. Check the line.']],
    ['two lines of his own, one with no time', '0900 RU BRIEF CANX || RU IN TIME TBC', ['RU: no in-time found on In-time line 2. Type a time like 09:00.']],
    ['his own line is only about a brief and is not told of, so the question stays', 'VL IN TIME 0900 UR 1000 || RU BRIEF 1120', ['RU: no in-time. The app can’t tell who the 10:00 on In-time line 1 is for. Check the line.']],
    ['the line that lent him the wave\'s time says nothing once he has a line of his own', 'IN TIME 0600, RU ACM 0700 || RU IN TIME 0700', []],
    ['…and another formation lent it is still told', 'IN TIME 0600, RU ACM 0700, VL ACM 0710 || RU IN TIME 0700', ['VL: In-time line 1 has more than one time. The app uses 06:00, not 07:10. Check the in-time.']],
    ['an earlier wave line than the one that lent him its time has him in too, and the later time beside his name is told', 'IN TIME 0600, RU ACM 0700 || IN TIME 0530', ['RU: the app uses 05:30, not the 07:00 on In-time line 1. Check the in-time.']],
    ['…and so is he where his own line\'s words may be what the time is for', 'IN TIME 0600, RU SIM 0700 || RU ACM 0700', ['RU: the app uses 07:00, not the 06:00 on In-time line 1. Check the in-time.']],
  ] as [string, string, string[], F[]?][])('%s: %s', (_, line, want, fs) => { expect(notes(line, fs).map(i => i.msg)).toEqual(want) })
  it('waits for the box to be left and for the take-off, and never blocks (D4462)', () => {
    const [n] = notes('0900 BRIEF 1020 VL'); expect([n!.code, n!.waits, n!.blocking, n!.lines]).toEqual(['REPORT_UNSURE', true, false, [0]])
    expect(notes('0900 BRIEF 1020 VL', [{ cs: 'VL', to: '' }])).toEqual([])
  })
  it('is told (D4474), and asking changes no reading', () => {
    for (const s of ['0900 BRIEF 1020 VL', 'VL IN TIME 0900 UR 1000', '0900 VL BRIEF CANX']) expect(notes(s).map(i => i.code), s).toEqual(['REPORT_UNSURE'])
    const l = saved(['VL IN TIME 0900 UR 1000'], TWO), was = JSON.stringify(readLine(l[0]!, ['VL', 'RU'])); notes('VL IN TIME 0900 UR 1000'); expect(JSON.stringify(readLine(l[0]!, ['VL', 'RU']))).toBe(was)
  })
  it('falls on few of the lines people type, and leaves few later or lost ones untold', () => {
    const tally = (list: string) => { let n = 0, told = 0; each(list, (line, _, fs) => { n++; if (codes(boxes(line, fs), fs).has('REPORT_UNSURE')) told++ }); return told / n }
    expect(tally(READER + MINE)).toBeLessThan(0.04); expect(tally(STILL)).toBeGreaterThan(0.4)
  })
})

/* HIS OWN LINE, WHATEVER THE OTHER LINE SAYS OF HIM (the second walk, 24 Dec 26): he is told that "RU IN TIME 07:00" clears the note */
describe('a formation\'s own line, where another line gives it the wave\'s time', () => {
  const OTHER = ['RU ACM 1000', 'RU SIM 1000', 'RU TO DO WX', 'RU TO DO WX 1000', 'RU BFM', 'RU BFM 1000', 'RU HAIRCUT 1000', 'SIM 1000 FOR RU', 'PHOTO 1000 FOR RU', 'RU ACM, IN BY 1000', 'RU TO DO WX BY 1000'], WAVES = ['IN TIME 0900', 'ALL IN 0900', 'REPORT 0900', 'IN TIME 0900 + WX/NOTAMS']
  it.each([TWO, THREE].map((fs): [number, F[]] => [fs.length, fs]))('%i formations: RU is in by its own line, before the wave\'s time or after it, in either order, and has no note', (_, fs) => {
    const out: string[] = []; let n = 0
    for (const w of WAVES) for (const o of OTHER) for (const t of ['0800', '0900', '1000', '1100']) for (const own of ['RU IN TIME ' + t, 'RU ' + t, t + ' RU']) for (const sp of [' || ', '\\n']) for (const turn of [false, true]) {
      if (sp !== ' || ' && !own.includes('IN TIME')) continue   // a bare row may belong to the row above it
      const lines = [w + ', ' + o, own], line = (turn ? lines.reverse() : lines).join(sp), l = boxes(line, fs), got = inTimes(l, fs), want = fs.map(f => f.cs === 'RU' ? mins(t) : 540), is = reportingIssuesForWave(wave(l, fs)).filter(i => i.code !== 'REPORT_ORDER'); n++
      if (got.join() !== want.join() || is.length) out.push(`[${line}] ${got.map(x => x == null ? '-' : hhmm(x)).join(' ')} ${is.map(i => i.msg).join(' ')}`)
    }
    expect(out).toEqual([]); expect(n).toBeGreaterThan(600)
  })
  /* the line that lends says no more of his in-time than one that names nobody would */
  it('beside every pinned line he is in when he would be had the other line not named him', () => {
    const out: string[] = []; let n = 0
    for (const l of [MENDS, BRIEFS, READER, MINE, CHOOSING, BLIND, TIED, PROVEN, GAVE_WAY, THIRD, FOURTH, STILL]) each(l, (line, _, fs) => {
      if (!fs.some(f => f.cs === 'RU')) return; const night = fs[0]!.to < '06', w = night ? '2200' : '0900', x = night ? '2300' : '1000', turn = n++ % 2 > 0, beside = (a: string) => inTimes(boxes(turn ? a + ' || ' + line : line + ' || ' + a, fs), fs).join()
      const got = beside(`IN TIME ${w}, RU SIM ${x}`), want = beside('IN TIME ' + w); if (got !== want) out.push(`[${line}] ${got}, without ${want}`)
    })
    expect(out).toEqual([]); expect(n).toBeGreaterThan(1700)
  })
  it('its time and its name are bold on its own line; on the other, the wave\'s time alone', () => {
    const bold = (s: string) => readLine(s, ['VL', 'RU']).flatMap(p => p.time ? [p.time, ...p.names] : []).map(x => s.slice(x.at, x.end)).sort()
    expect(bold('IN TIME 09:00, RU ACM 10:00')).toEqual(['09:00']); expect(bold('RU IN TIME 10:00')).toEqual(['10:00', 'RU'])
  })
})

/* WHAT HOLDS OF EVERY PINNED LINE, right or wrong (the plan's section 18) */
describe('over every line of the lists', () => {
  const ALL = [MENDS, BRIEFS, READER, MINE, CHOOSING, BLIND, TIED, PROVEN, GAVE_WAY, THIRD, FOURTH, OWN_LINE, STILL]
  const over = (ask: (line: string, fs: F[], fail: (why: string) => void) => void) => { const out: string[] = []; let n = 0; for (const l of ALL) each(l, (line, _, fs) => { n++; ask(line, fs, why => out.push(`[${line}] ${why}`)) }); expect(n).toBeGreaterThan(1700); return out }
  /* 0900 and a take-off at 12:40 are 23:30 and 03:10: the same rest, the same day's order, the other side of midnight. A line with a
     time of three figures is left out, for the four it becomes would be another kind of number ("RM 204") */
  it('every clock moved by 14½ hours, past midnight, gives the same answer', () => {
    const on = (t: number) => hhmm((t + 870) % 1440), four = (c: { at: number, end: number, suf: string }, s: string) => /^\d\d:?\d\d$/.test(s.slice(c.at, c.end - c.suf.length))
    const shift = (s: string) => lineClocks(s).reduceRight((x, c) => c.min == null ? x : x.slice(0, c.at) + on(c.min) + x.slice(c.end - c.suf.length), s)
    const rest = (typed: string, fs: F[]) => { const l = boxes(typed, fs), c = codes(l, fs); return [...inTimes(l, fs).map((t, i) => t == null ? '-' : mins(fs[i]!.to) - t), c.has('REPORT_UNRESOLVED') || c.has('REPORT_EARLY'), c.has('REPORT_UNSURE')].join(' ') }
    let moved = 0
    const out = over((line, fs, fail) => {
      const parts = line.split(' || ').map(b => b.split('\\n')); if (parts.flat().some(s => lineClocks(s).some(c => c.min != null && !four(c, s)))) return
      const night = parts.map(b => b.map(shift).join('\\n')).join(' || '); if (night === line) return; moved++
      const by = rest(line, fs), at = rest(night, fs.map(f => ({ ...f, to: on(mins(f.to)).replace(/(..)(..)/, '$1:$2') }))); if (by !== at) fail(`${by}, at night ${at}`)
    })
    expect(moved).toBeGreaterThan(1600); expect(out).toEqual([])
  })
  it('no place of a line is bold twice, its times and its names alike', () => {
    expect(over((line, fs, fail) => { for (const s of boxes(line, fs)) { const at = readLine(s, fs.map(f => f.cs)).flatMap(p => p.time ? [p.time, ...p.names] : []).sort((a, b) => a.at - b.at); if (at.some((x, i) => i > 0 && x.at < at[i - 1]!.end)) fail(s) } })).toEqual([])
  })
  it('a name two readings share is bold once: "ALL AND 1020 VL" names VL for both its times', () => {
    const s = '1000 ALL AND 1020 VL (4) / VL (4) REPORT 0830 AND IN TIME 1000 VL/RU', at = readLine(s, ['VL', 'RU', 'TG']).flatMap(p => p.time ? [p.time, ...p.names] : []).map(x => x.at); expect(new Set(at).size).toBe(at.length)
  })
  it('a line saved, read back and saved again is the same line, with the same in-times and the same notes', () => {
    const all = (l: string[], fs: F[]) => JSON.stringify([inTimes(l, fs), reportingIssuesForWave(wave(l, fs)).map(i => i.msg)])
    expect(over((line, fs, fail) => { const l = boxes(line, fs), again = l.flatMap(x => saved([x], fs)); if (again.join('|') !== l.join('|') || all(again, fs) !== all(l, fs)) fail(again.join(' | ')) })).toEqual([])
  })
  /* THE CUT KEEPS THE DOUBT (the plan's section 19): a row cut in two looks plain in each half, so what was in doubt in the whole of it would be told nowhere.
     The lines named are those it does part, each pinned as silent: every formation has its own time beside its own name */
  it('a row cut in two loses no note it had whole, but for the lines named', () => {
    const told = (l: string[], fs: F[]) => { const is = reportingIssuesForWave(wave(l, fs)).filter(i => i.code !== 'REPORT_ORDER'); return fs.map((_f, i) => is.some(x => (x.fails ?? [x.li]).includes(i))) }
    const lost = new Set<string>()
    over((line, fs) => { if (line.includes('\\n')) return; const cut = boxes(line, fs), css = fs.map(f => f.cs), row = line.split(' || ').map(x => intimeFold(x, css)); if (cut.length === row.length) return; const now = told(cut, fs); if (told(row, fs).some((x, i) => x && !now[i])) lost.add(line) })
    expect([...lost].sort()).toEqual([...CUT_SILENT].sort())
  })
  /* one test a separator: together 26,460 lines, which ran out of one test's 20 seconds on a slow machine (24 Dec 26) */
  it.each([', ', '. ', '; ', ' / ', ' - ', '\\n', ' || '])('a formation with only a job never takes another formation\'s time where the line gives the wave one, whatever the order (the plan\'s section 19), its parts joined by "%s"', sp => {
    const WAVES = ['IN TIME 0900', 'ALL IN 0900', '0900H: IN TIME', '0900 IN TIME', 'REPORT 0900', 'IN TIME 0900 + WX/NOTAMS', 'EVERYONE IN BY 0900'], OWN = ['RU 1000', 'RU IN TIME 1000', '1000 RU', 'RU IN AT 1000', 'RU AT 1000', '1000H: RU']
    /* the first seven jobs are read right in every shape but one: VL's job, then "RU AT 1000", then the wave's time. Whatever the job, a man not at his own time is told, but for the
       twelve lines of `quiet`, where RU is in with the wave, early */
    const JOBS = ['VL TO DO WX', 'VL WX/NOTAMS', 'VL TO SET UP BRIEFING ROOM', 'VL LINEUP CARDS', 'VL BRING NVG', 'VL ON OPS DESK', 'VL: NVG', 'WX BY VL', 'VL (WX)', 'VL - WX', 'WX - VL', 'VL BRIEF 1020', 'VL 1020 BRIEF', 'VL (BRIEF 1020)', 'BRIEF 1020 VL'], ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]
    const out: string[] = [], silent: string[] = []
    const quiet = [' / ', ' - '].filter(x => x === sp).flatMap(sp => [...['0900H: IN TIME', '0900 IN TIME'].flatMap(w => [['WX BY VL', '1000 RU', w], ['WX BY VL', '1000H: RU', w]]), ...['IN TIME 0900', 'IN TIME 0900 + WX/NOTAMS'].map(w => [w, 'RU IN TIME 1000', 'BRIEF 1020 VL'])].map(x => x.join(sp)))
    /* VL is never handed RU's time, but in these, his name last or in a bracket, or with a brief alone; and always told */
    const handed = (j: string) => /^WX BY VL$|^VL \(WX\)$|BRIEF 1020|1020 BRIEF/.test(j)
    for (const w of WAVES) for (const o of OWN) for (const j of JOBS) for (const order of ORDERS) {
      const line = order.map(k => [w, o, j][k]).join(sp), l = boxes(line, TWO), [vl, ru] = inTimes(l, TWO), is = reportingIssuesForWave(wave(l, TWO)).filter(i => i.code !== 'REPORT_ORDER'), told = (i: number) => is.some(x => x.fails!.includes(i))
      if (vl === 540 && ru === 600) continue
      if (vl === 540 && ru === 540 && !told(1)) silent.push(line)
      else if ((JOBS.indexOf(j) < 7 && !(o === 'RU AT 1000' && order === ORDERS[5] && vl == null)) || (vl !== 540 && !told(0)) || (vl === 600 && !handed(j)) || (ru !== 600 && !(ru === 540 && told(1)))) out.push(`[${line}] ${vl} ${ru}`)
    }
    expect(out).toEqual([]); expect(silent.sort()).toEqual(quiet.sort())
  })
  it('a time beside one formation\'s own name is never another\'s: past the wave\'s time each keeps the wave\'s, whatever is told of it', () => {
    const out: string[] = []
    for (const w of ['IN TIME 0900', 'REPORT 0900', 'IN TIME 0900 + WX/NOTAMS']) for (const sp of [', ', '. ', '; ']) for (const a of ['ACM', 'BFM', 'TO MEET OC', 'HAIRCUT', 'PHOTO']) for (const b of ['', ' ACM 1030', ' SIM 1030', ' HAIRCUT 0950', ' TO DO WX']) for (const [x, y] of [['VL', 'RU'], ['RU', 'VL']])
      { const line = [w, x + ' ' + a + ' 1000', y + b].join(sp), got = inTimes(boxes(line, TWO), TWO); if (got.some(t => t !== 540)) out.push(`[${line}] ${got.join(' ')}`) }
    expect(out).toEqual([])
  })
  it('D4467 the note is there where the same words on a line of their own put the formation in then, and only there', () => {
    const out: string[] = []; let told = 0, quiet = 0
    for (const w of ['IN TIME 0900', 'ALL IN 0900', 'REPORT 0900', 'IN TIME 0900 + WX/NOTAMS']) for (const sp of [', ', '. ', '; ', ' - ', ' / ']) for (const own of ['RU ACM 1000', 'RU TO DO WX 1000', 'RU HAIRCUT 1000', 'RU TO MEET OC AT 1000', 'RU SIM 1020', 'RU LUNCH 1130', 'RU BRIEF 1020', 'RU STEP 1155', 'RU T/O 1340', 'RU ACM 1340', 'RU ACM 1500', 'ROOM OPENS 1000', 'RU TILL 1000', 'RU TO DO WX', 'RU ACADEMICS 1000', 'RU TO DO WX BY 1000']) for (const first of [true, false]) {
      if (!first && w !== 'IN TIME 0900') continue
      const line = (first ? [w, own] : [own, w]).join(sp), row = boxes(line, TWO), [, ru] = inTimes(row, TWO); if (ru !== 540) continue
      const alone = inTimes(['IN TIME 09:00', ...boxes(own, TWO)], TWO)[1]!, says = notes2(row).filter(m => /^RU: .*The app uses 09:00, not /.test(m)); if (!first && !says.length && notes2(row).length) continue   // told already that VL has none (D4466)
      if (says.length !== (alone > 540 && alone < 820 && !/ BY /.test(own) ? 1 : 0)) out.push(`[${line}] alone ${alone}: ${says.join()}`); if (says.length) told++; else quiet++
    }
    expect(out).toEqual([]); expect(told).toBeGreaterThan(60); expect(quiet).toBeGreaterThan(60)
  })
  it('no line makes the reader fail, however its parts are thrown together', () => {
    const PARTS = ['IN TIME 0900', 'ALL IN 0900', '0900H: IN TIME', 'REPORT 0900', 'RU 1000', '1000 RU', 'RU 1000 TO MEET OC', 'RU (ACM) 1000', 'WX BY VL', 'VL TO DO WX', 'VL 0830 TO DO WX', 'ACM', 'WX/NOTAMS', 'SIM 1130 FOR VL', 'MASS BRIEF 1020', 'VL/RU', 'IN TIME 10:0', '0900RU', 'TBC', 'NOT TG', 'OTHERS 0930', 'TG STEP 1155']
    let seed = 577; const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n, failed: string[] = []
    for (let i = 0; i < 1500; i++) {
      const sp = [' ', ', ', ' + ', ' AND ', '. ', ' - ', ' / ', '\\n', ' || '], line = Array.from({ length: 2 + next(4) }, () => PARTS[next(PARTS.length)] + sp[next(sp.length)]!).join('') + PARTS[next(PARTS.length)]
      for (const fs of [TWO, THREE]) try { answer(line, fs) } catch (e) { failed.push(`[${line}] ${e}`) }
    }
    expect(failed).toEqual([])
  })
  /* THE LAST CODE READ'S FIND (24 Dec 26): the line became the one name's, and the other formation had no in-time with nothing said */
  it('a list with one name that is no formation, a slip or a name changed since: whoever is left with no in-time is told', () => {
    const told = (l: string[], fs: F[] = TWO) => [inTimes(boxes(l.join(' || '), fs), fs).join(), ...notes2(boxes(l.join(' || '), fs), fs)], whose = (cs: string, t: string) => `${cs}: no in-time. The app can’t tell who the ${t} on In-time line 1 is for. Check the line.`
    for (const by of ['/', ' / ', ' AND ', ' and ', ' & ', ' + ', ' PLUS ', ', ']) {
      for (const l of [`VL${by}UR IN TIME 0800`, `UR${by}VL IN TIME 0800`]) expect(told([l]), l).toEqual(['480,', whose('RU', '08:00')])
      const l = `VL${by}RU IN TIME 0800`; expect(told([l]), l).toEqual(['480,480'])
      expect(told([l], TWO.map((f, i) => i ? f : { ...f, cs: 'TG' })), l + ', VL renamed TG').toEqual([',480', whose('TG', '08:00')])
    }
    /* nobody is left out, or the other words are none of a name's: as before */
    for (const [l, t] of [['VL/UR IN TIME 0800 || RU IN TIME 0900', '480,540'], ['VL/RU IN TIME 0800 + WX/NOTAMS', '480,480'], ['VL BFM IN TIME 0900', '540,'], ['VL AND CREW IN TIME 0900', '540,'], ['VL IN TIME 0900 + WX/NOTAMS', '540,'], ['VL WX/NOTAMS IN TIME 0900', '540,']] as const) expect(told(l.split(' || ')), l).toEqual([t])
  })
  /* WHO A LIST LEAVES OUT, by one rule (the redesign of 24 Dec 26, docs/superpowers/briefs/2026-12-24-intime-redesign-left-out.md): each line with its in-times, then who is told he may be
     left out. A part of the list that opens with a word the app does not know may be a formation mistyped or renamed; a mission, a duty, the crew, a day or a remark is none.
     Four stand as they are, not as wanted: `VL, WX/NOTAMS, IN TIME`, `VL + SETTING UP` and `VL + OC` have a note not needed, and `VL BFM/RU ACM/GT SAT` leaves VL without the time, told */
  it('whoever a list may leave out is told, whatever stands round the name; nobody else is', () => {
    each(`
@VL=12:40,RU=13:40
VL/UR IN TIME 0800 => 0800 - RU?
VL/UR BFM IN TIME 0800 => 0800 - RU?
VL BFM/UR ACM IN TIME 0800 => 0800 - RU?
VL 1/UR 1 IN TIME 0800 => 0800 - RU?
VL 1 & UR 1 IN TIME 0800 => 0800 - RU?
VL 1 AND UR 1 IN TIME 0800 => 0800 - RU?
VL/UR WILL BE IN BY 0800 => 0800 - RU?
VL + UR WILL BE IN BY 0800 => 0800 - RU?
VL, UR WILL BE IN BY 0800 => 0800 - RU?
VL AND UR BFM IN TIME 0800 => 0800 - RU?
VL, UR BFM IN TIME 0800 => 0800 - RU?
0800 VL, UR BFM => 0800 - RU?
0800 VL, UR => 0800 - RU?
0800 VL + UR => 0800 - RU?
0800 UR + VL => 0800 - RU?
VL LEAD/UR LEAD IN TIME 0800 => 0800 - RU?
VL/UR LEAD IN TIME 0800 => 0800 - RU?
VL/UR CREWS IN TIME 0800 => 0800 - RU?
VL (4)/UR (2) IN TIME 0800 => 0800 - RU?
VL X4/UR X2 IN TIME 0800 => 0800 - RU?
VL 4-SHIP AND UR 2-SHIP IN TIME 0800 => 0800 - RU?
VL/UR ARRIVE 0800 => 0800 - RU?
VL NIGHT BFM/UR NIGHT ACM IN TIME 0800 => 0800 - RU?
VL NIGHT BFM/UR ACM IN TIME 0800 => 0800 - RU?
VL BFM/UR IN TIME 0800 => 0800 - RU?
VL/UR TO DO WX, IN TIME 0800 => 0800 - RU?
0800H: FIRST WAVE VL/UR IN TIME + WX/NOTAMS => 0800 - RU?
0800H: FIRST WAVE VL/UR BFM IN TIME + WX/NOTAMS => 0800 - RU?
0800H: FIRST WAVE VL BFM/UR ACM IN TIME + WX/NOTAMS => 0800 - RU?
VL BFM IN TIME 0900 => 0900 -
VL/WX IN TIME 0900 => 0900 -
VL, WX/NOTAMS, IN TIME 0900 => 0900 - RU?
VL AND CREW IN TIME 0900 => 0900 -
VL + ALL CREWS IN TIME 0900 => 0900 -
VL/CREW WILL BE IN BY 0900 => 0900 -
MON, VL IN TIME 0900 => 0900 -
FRI 25 DEC, VL IN TIME 0900 => 0900 -
FIRST WAVE, VL IN TIME 0900 => 0900 -
VL IN TIME 0900, BRIEF 1020 VL/SUPERVISOR => 0900 -
VL IN TIME 0900, BRIEF 1020 VL + UR => 0900 -
VL/UR IN TIME 0800 || RU IN TIME 0900 => 0800 0900
VL/UR IN TIME 0800 || IN TIME 0900 => 0800 0900
@TG=12:40,RU=13:40
VL/RU IN TIME 0800 => - 0800 TG?
VL/RU BFM IN TIME 0800 => - 0800 TG?
0800 VL AND RU => - 0800 TG?
@VL=12:40,RU=13:40,TG=14:40
VL/UR/GT IN TIME 0800 => 0800 - - RU? TG?
UR/GT/VL IN TIME 0800 => 0800 - - RU? TG?
VL, UR AND GT IN TIME 0800 => 0800 - - RU? TG?
VL/RU/GT IN TIME 0800 => 0800 0800 - TG?
VL BFM/RU ACM/GT SAT IN TIME 0800 => - 0800 - VL? TG?
VL/UR IN TIME 0800, TG IN TIME 0900 => 0800 - 0900 RU?
VL IN TIME 0800, RU/GT BFM IN TIME 0900 => 0800 0900 - TG?
@VL=12:40,=13:40
VL/RU IN TIME 0800 => 0800 - WAVE?
VL/RU BFM IN TIME 0800 => 0800 - WAVE?
0800 VL AND RU => 0800 - WAVE?
VL IN TIME 0800 => 0800 -
VL AND CREW IN TIME 0800 => 0800 -
VL/RU IN TIME 0800 || IN TIME 0900 => 0800 0900
@VL=12:40,RU=13:40,=14:40
VL/RU IN TIME 0800 => 0800 0800 -
VL/RU/TG IN TIME 0800 => 0800 0800 - WAVE?
VL/UR/TG IN TIME 0800 => 0800 - - RU? WAVE?
@HAWK=12:40,VIPER=13:40
HAWK/VIPR IN TIME 0800 => 0800 - VIPER?
HAWK BFM/COBRA ACM IN TIME 0800 => 0800 - VIPER?
HAWK AND EAGLE IN TIME 0800 => 0800 - VIPER?
@VL=23:30,RU=00:30
VL/UR BFM IN TIME 2000 => 2000 - RU?
@VL=12:40,RU=13:40
VL/UR NVG IN TIME 0800 => 0800 - RU?
VL/UR MUST BE IN BY 0800 => 0800 - RU?
VL AND SOF DUTY IN TIME 0900 => 0900 -
VL + SETTING UP IN TIME 0900 => 0900 - RU?
VL/BFM PHASE IN TIME 0900 => 0900 -
VL AND OPS CREW IN TIME 0900 => 0900 -
VL AND GROUND CREW IN TIME 0900 => 0900 -
VL/ACM IN TIME 0900 => 0900 -
NVG, VL IN TIME 0900 => 0900 -
VL FCP/RCP IN TIME 0900 => 0900 -
0900 VL, SNACKS PROVIDED => 0900 -
VL + OC IN TIME 0900 => 0900 - RU?
@VL=12:40,RU=13:40
VL DACT/UR IN TIME 0900 => 0900 - RU?
0900 VL DCA AND UR => 0900 - RU?
0800 VL, UR DACT => 0800 - RU?
VL 2V2/UR IN TIME 0900 => 0900 - RU?
VL LEAD/UR IN TIME 0900 => 0900 - RU?
VL X4/UR IN TIME 0900 => 0900 - RU?
VL/UR WAVE 1 IN TIME 0800 => 0800 - RU?
0800 VL/UR WAVE 1 => 0800 - RU?
VL BFM/DACT IN TIME 0900 => 0900 -
VL SAT/AAR IN TIME 0900 => 0900 -
VL BFM/2V2 IN TIME 0900 => 0900 -
VL AND ENGINEERS IN TIME 0900 => 0900 -
EARLY WAVE, VL IN TIME 0900 => 0900 -
0900 VL TO DO WX AND SET UP ROOM => 0900 -
0900 VL, ROOM 2 => 0900 -
A/C, VL IN TIME 0900 => 0900 -
@VL=12:40,RU=13:40,TG=14:40
VL DCA/RU DCA/GT IN TIME 0900 => 0900 0900 - TG?
`, (l, want, fs) => {
      const rows = boxes(l, fs), got = inTimes(rows, fs).map(t => t == null ? '-' : hhmm(t)), who = reportingIssuesForWave(wave(rows, fs)).filter(i => i.code !== 'REPORT_ORDER').map(i => (i.msg.split(':')[0] === 'WAVE 1' ? 'WAVE' : i.msg.split(':')[0]) + (i.code === 'REPORT_UNSURE' ? '?' : '!'))
      expect([...got, ...who].join(' '), l).toBe(want)
    })
  })
  it('each mission and each man the reader knows is no name: beside VL it asks nobody, and after VL it hides no slip', () => {
    const told = (l: string) => notes2(boxes(l, TWO))
    for (const w of 'AD DACT DCA OCA CAS SEAD DEAD AAR BVR WVR FCF AHC LFE GAT 2V2 4V4 WINGMAN WINGMEN STUDENT STUDENTS INSTRUCTORS ENGINEERS SOF'.split(' ')) {
      expect(told(`VL/${w} IN TIME 0900`), `VL/${w}`).toEqual([])
      expect(told(`VL ${w}/UR IN TIME 0900`), `VL ${w}/UR`).toEqual(['RU: no in-time. The app can’t tell who the 09:00 on In-time line 1 is for. Check the line.'])
    }
  })
  it('a formation with no callsign yet is named by its wave, never by nothing', () => {
    for (const fs of [[{ ...TWO[0]!, cs: '' }], [TWO[0]!, { ...TWO[1]!, cs: '' }]]) for (const l of ['IN TIME 10:00 CHANGED TO 09:00', '10:00 IN TIME, 09:00 ROOM OPENS', 'VL IN TIME 10:00, ROOM OPENS 09:00', 'IN TIME 04:00', 'IN TIME TBC', 'IN TIME 10:0'])
      expect(notes2([l], fs).filter(m => !/^[A-Z0-9]/.test(m)), l).toEqual([])
    expect(notes2(['IN TIME 10:00 CHANGED TO 09:00'], [{ ...TWO[0]!, cs: '' }])).toEqual(['WAVE 1: In-time line 1 has two times. The app uses 10:00, not 09:00. Check the in-time.'])
  })
  it('nobody is told both "no in-time found" and "not sure" of one line', () => {
    expect(over((line, fs, fail) => { const is = reportingIssuesForWave(wave(boxes(line, fs), fs)), of = (code: string) => is.filter(i => i.code === code).flatMap(i => i.fails!.map(f => f + ' ' + i.lines[0])), both = of('REPORT_UNSURE').filter(x => of('REPORT_UNRESOLVED').includes(x)); if (both.length) fail(both.join()) })).toEqual([])
  })
  it('what the note asks of a line is the same asked twice, and the caller\'s own', () => {
    const css = ['VL', 'RU'], s = 'VL 0900 BRIEF AUDITORIUM 0850 WX 0800', a = doubts(s, css), was = JSON.stringify(a)
    expect(was).toContain('480'); a[0]!.alt.vl = 1; a[0]!.spare.length = 0; a[0]!.loose.push(1); a.length = 0
    expect(JSON.stringify(doubts(s, css))).toBe(was)
  })
})

/* MADE-UP LINES whose right answer is known by how each is made. None may be put in later than typed, or left out, unseen */
describe('over made-up lines nobody is silently later than typed', () => {
  const none = () => ({ n: 0, right: 0, early: 0, later: [] as string[] })
  const ask = (tot: ReturnType<typeof none>, s: string, fs: F[], want: (number | null)[]) => {
    const l = saved([s], fs), got = inTimes(l, fs), note = noted(l, fs); tot.n++
    if (got.every((g, i) => g === want[i])) tot.right++
    else if (!note && got.some((g, i) => want[i] != null && (g == null || g > want[i]!))) tot.later.push(`${s} : ${got.map(g => g == null ? '-' : hhmm(g)).join(' ')}`)
    else tot.early++
  }
  let seed = 4241; const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 }, pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)]!
  const H = (t: number) => hhmm(t) + 'H'

  /* the reader's forms: `f` the formation, `t` its time, `b` its brief's */
  const WAYS = ['f IN TIME t', 'f t', 't f', 't f IN TIME', 't IN TIME f', 't: f IN TIME', 'IN TIME f t', 'IN TIME t f', 'IN TIME t FOR f', 'IN TIME FOR f t', 't IN TIME FOR f', 'f REPORT t', 'f REPORT AT t', 'f TO REPORT AT t', 'f IN AT t', 'f IN BY t', 'f SHOW t']
  const MORE = ['', ' + WX/NOTAMS', ' (CREW REST)', ' BRIEF b', ', BRIEF b', ' (BRIEF b)', ' FOR b BRIEF', ' b BRIEF'], SEPS = [', ', ' ', ' / ', '; ', '. ', ' AND '], TAILS = ['', ', MASS BRIEF 1130', '. MASS BRIEF 1130H', ', 1130H: MASS BRIEF']
  const say = (way: string, f: string, t: number) => way.replace(/\b[ftb]\b/g, x => x === 'f' ? f : H(x === 't' ? t : t + 80))
  it('the 17 ordinary ways of writing one formation\'s in-time, and two the same way', () => {
    const one = none(), two = none()
    for (const w of WAYS) for (const m of MORE) for (const tl of TAILS) {
      ask(one, say(w + m, 'VL', 540) + tl, TWO, [540, null])
      for (const sp of SEPS) ask(two, say(w + m, 'VL', 540) + sp + say(w + m, 'RU', 600) + tl, TWO, [540, 600])
    }
    expect([one.n, one.right, one.later, two.n, two.right, two.later]).toEqual([544, 544, [], 3264, 3264, []])
  })
  it('two formations written two different ways in one row', () => {
    const tot = none(); let k = 0
    for (const a of WAYS) for (const b of WAYS) for (const m of MORE) for (const sp of SEPS) if (a !== b && k++ % 5 === 0) ask(tot, say(a + m, 'VL', 540) + sp + say(b + m, 'RU', 600), TWO, [540, 600])
    expect([tot.n > 2500, tot.n - tot.right, tot.later]).toEqual([true, 0, []])
  })

  /* the designer's, set down apart from the reader's: `t` the time, `b` the brief's, `s` the step's, `o` the take-off's */
  const FORMS = ['f: t', 'f - t', 'f @ t', 'f IN t', 'f NLT t', 'f BY t', 'f TO BE IN BY t', 'f REPORT OPS t', 'f SHOW TIME t', 'f CREW IN TIME t', 'f IN-TIME: t', 'f (IN TIME t)', 'f WX t', 'f MEET OPS t', 'REPORT f t', 'f ALL IN t', 'f IN TIME IS t',
    't - f', 't: f', 't f IN', 't f REPORT', 't FOR f', 't (f)', 't f CREW', 't f SHOW', 't REPORT f', 'REPORT t f', 'IN t f', 'REPORT AT t FOR f', 'IN BY t f']
  const DAYS = ['', ' STEP s', ' BRIEF b STEP s T/O o', ' b BRIEF s STEP', ' / BRIEF b', ' - BRIEF b', ', b BRIEF, s STEP', ' BRIEF AT b', ' (T/O o)', ' FOR b BRIEF', ' BRIEF RM 2 b', ' WX BRIEF b']
  const REMARKS = ['', ' DO WX', ' + FUEL', ' (GYM FIRST)', ', BRING NVG', ' AT OPS', ' 2 SHIPS', ' TBC'], JOINS = [', ', ' ', ' / ', '; ', '. ', ' AND ', ' - ', ' & ', ', THEN '], ENDS = ['', ', MASS BRIEF 1130', '. 1130 MASS BRIEF', ' T/O AS PLANNED']
  const put = (form: string, f: string, t: number) => form.replace(/\b[ftbso]\b/g, x => x === 'f' ? f : hhmm(t + ({ t: 0, b: 80, s: 175, o: 220 } as Record<string, number>)[x]!))
  it.each([['two', TWO], ['three', THREE]] as const)('%s formations, their day\'s other times and remarks', (_, fs) => {
    const tot = none()
    for (let k = 0; k < 1500; k++) {
      const same = rnd() < 0.65, form = pick(FORMS), day = pick(DAYS), rm = rnd() < 0.6 ? '' : pick(REMARKS), sp = pick(JOINS), order = rnd() < 0.8 ? [0, 1, 2] : [1, 0, 2]
      const s = fs.map((_f, i) => { const j = order[i]!, d = same ? day : pick(DAYS); return put((same ? form : pick(FORMS)) + (d ? d : i === fs.length - 1 && !same ? pick(REMARKS) : rm), fs[j]!.cs, 540 + j * 60) }).join(sp)
      ask(tot, s + pick(ENDS), fs as F[], fs.map((_f, i) => 540 + i * 60))
    }
    expect(tot.later).toEqual([]); expect(tot.right / tot.n).toBeGreaterThan(0.99)
  })
  /* a formation's own in-time, then the wave's, or that formation's own next step: the others are in only by the first */
  it('a formation\'s in-time, then everyone\'s, or what that formation does next', () => {
    const OWN = ['f IN TIME t', 'f t', 't f', 'f IN t', 'f REPORT t', 't f IN TIME', 'IN TIME t f', 'f IN BY t', 'f: t', 'IN TIME f t', 't IN TIME f'], STOPS = [', ', '. ', '; ', ' / ']
    const EVERYONE = ['ALL IN TIME u', 'EVERYONE IN TIME u', 'u ALL', 'EVERYONE u', 'WAVE IN TIME u', 'IN TIME u', 'ALL REPORT u', 'OTHERS u', 'REST IN TIME u']
    const NEXT = ['RALLY u', 'REPORT TO OPS u', 'IN BY u', 'SIM u', 'WX/NOTAMS BY u', 'GYM u', 'BRIEF u', 'u MASS BRIEF', 'SIM FOR ALL u', 'SET UP BY u', 'u WX']
    const all = none(), next = none()
    for (const o of OWN) for (const sp of STOPS) for (const u of [555, 585]) {
      const say = (x: string) => x.replace(/\b[ftu]\b/g, y => y === 'f' ? 'VL' : hhmm(y === 't' ? 540 : u))
      for (const x of EVERYONE) ask(all, say(o + sp + x), TWO, [540, u])
      for (const x of NEXT) { const was = next.right; ask(next, say(o + sp + x), THREE, [540, null, null]); if (next.right === was) next.later.push(say(o + sp + x)) }
    }
    expect([all.n, all.right, all.later, next.n, next.right, next.later]).toEqual([792, 792, [], 968, 968, []])
  })
  it('one time for everyone, one formation apart', () => {
    const tot = none()
    for (let k = 0; k < 600; k++) {
      const but = pick(['', ', RU 1000', ' EXCEPT RU 1000', ' (RU 1000)', ', RU IN TIME 1000', '. 1000 RU', ' BUT RU AT 1000']), before = !but && rnd() < 0.4 ? pick(['BRIEF 1020 ', 'MASS BRIEF 1020, ', '1020 BRIEF, ', 'T/O 1240 BRIEF 1020 ', '1020H: MASS BRIEF. ']) : ''
      const s = before + pick(['IN TIME t', 'ALL IN t', 't IN TIME', 'REPORT t', 't REPORT', 'EVERYONE IN BY t', 't WX/NOTAMS', 'SHOW t']) + but + (before ? '' : pick(DAYS))
      ask(tot, put(s, '', 540), TWO, [540, but ? 600 : 540])
    }
    expect(tot.later).toEqual([]); expect(tot.right / tot.n).toBeGreaterThan(0.95)
  })
})

/* THE LISTS. `\n` in a line is the next row typed in the box */
const MENDS = String.raw`
VL n RU in time 0930 => 0930 0930
IN TIME 0930 VL N RU => 0930 0930
VL IN TIME 0900 n RU 1000 => 0900 1000
VL n RU 0900 n 1000 => 0900 1000
VL IN TIME 0900 n BRIEF 1020 => 0900 -
4 SHIP VL / 2 SHIP RU IN TIME 0930 => 0930 0930
4 SHIP VL AND 2 SHIP RU IN TIME 0930 => 0930 0930
VL 4 SHIP, RU 2 SHIP IN TIME 0930 => 0930 0930
4 SHIP VL IN TIME 0900 2 SHIP RU IN TIME 1000 => 0900 1000
4 SHIP VL 0900 / 2 SHIP RU 1000 => 0900 1000
ALL BUT RU IN TIME 0930 => 0930 -
EVERYONE BUT RU IN BY 0930 => 0930 -
0930 ALL BUT RU => 0930 -
IN TIME 0930 FOR ALL BUT RU => 0930 -
ALL EXCEPT RU 0900 => 0900 -
ALL CREWS EXCEPT RU REPORT 0900 => 0900 -
ALL BUT RU 0900, RU 1000 => 0900 1000
RU 1000, ALL BUT RU 0900 => 0900 1000
ALL 0900 BUT RU 1000 => 0900 1000
IN TIME 0900 FOR ALL BUT RU 1000 => 0900 1000
ALL BUT RU AT 0930, BRIEF 1020 => 0930 -
ALL BUT VL IN TIME 0930 => - 0930
@VL=12:40,RU=13:40,TG=14:40
ALL BUT RU IN TIME 0930 => 0930 - 0930
ALL BUT RU AND TG IN TIME 0930 => 0930 - -
ALL BUT RU 0900, RU 1100 => 0900 1100 0900
ALL EXCEPT RU/TG 0900 BRIEF 1020 => 0900 - -
@VL=12:40,RU=13:40
0900 VL T/O AS PLANNED 1000 RU => 0900 1000
0900 VL STEP AS BRIEFED 1000 RU => 0900 1000
0900 VL BRIEF AS USUAL 1000 RU => 0900 1000
0900H VL IN TIME T/O AS PLANNED 1000H RU IN TIME => 0900 1000
0900 VL T/O DELAYED 1000 RU => 0900 1000
0900 VL T/O DELAYED TO 1400, 1000 RU => 0900 1000
0900 VL T/O AS PLANNED 1240 1000 RU => 0900 1000
0900 VL T/O AS PLANNED 1240 => 0900 -
VL T/O AS PLANNED 1240 => - - ?
BRIEF AS PLANNED 1020 VL => - -
T/O AS PLANNED 1240 => - -
0900 VL T/O AS PLANNED 1240, 1000 RU T/O AS PLANNED 1340 => 0900 1000
0900 VL T/O AS PLANNED 1240 RU 1000 => 0900 1000
VL 0900 T/O AS PLANNED RU 1000 => 0900 1000
T/O REPORT 1240 => - -
VL T/O REPORT 1240 => - -
STEP REPORT 1155 => - -
VL T/O REPORT 1240, RU T/O REPORT 1340 => - -
REPORT 0900 T/O REPORT 1240 => 0900 0900
1240 T/O REPORT 0900 => 0900 0900
T/O 1240 REPORT 0900 => 0900 0900
1240 VL T/O REPORT 0900 => 0900 -
T/O, REPORT 0900 => 0900 0900
T/O AS PLANNED, REPORT 0900 => 0900 0900
T/O AS PLANNED REPORT 0900 => 0900 0900
NO BRIEF REPORT 0900 => 0900 0900
0900 1020 1155 1240 VL => 0900 -
0900 1020 1155 VL => 0900 -
0900 1000 VL => 0900 -
0900 1020 1155 1240 VL, 1000 1120 1255 1340 RU => 0900 1000
0900 1020 1155 1240 VL 1000 1120 1255 1340 RU => 0900 1000
0900H 1020H 1155H 1240H VL IN TIME => 0900 -
0900 1020 1155 1240 FOR VL => 0900 -
0900 1020 1155 1240 VL/RU => 0900 0900
IN TIME 0900 1020 1155 1240 VL => 0900 -
0900 1020 1155 1240 => 0900 0900
VL 0900 1000 RU => 0900 1000
@VL=12:40, RU=13:40
IN TIME 0900, BRIEF 1020 EXCEPT RU => 0900 0900
IN TIME 0900 BRIEF 1020 LESS RU => 0900 0900
IN TIME 0900, ALL BUT RU BRIEF 1020 => 0900 0900
0900 ALL BUT RU, 1000 RU => 0900 1000
0900 ALL BUT RU 1000 RU => 0900 1000
0900 ALL EXCEPT RU WHO REPORT 1000 => 0900 1000
ALL BUT RU TO REPORT 0900, RU TO REPORT 1000 => 0900 1000
EVERYBODY EXCEPT RU IN BY 0900 (BRIEF 1020) => 0900 -
IN TIME 0900 ALL EXCEPT RU => 0900 -
ALL FMNS EXCEPT RU 0900 STEP 1155 => 0900 -
RU 1000 ALL BUT RU 0900 => 0900 1000
ALL IN TIME 0900 => 0900 0900
ALL BUT RU BRIEF 1020 => - -
BRIEF ALL BUT RU 1020 => - -
IN TIME 0900 ALL BUT RU, BRIEF 1020 => 0900 - ?
VL IN TIME 0900, STEP AS BRIEFED => 0900 -
VL T/O AS PLANNED, IN TIME 0900 => 0900 - ?
VL T/O AS PLANNED IN TIME 0900 => 0900 -
0900 VL T/O AS PLANNED BRIEF 1020 1000 RU => 0900 1000
0900 VL, T/O AS PLANNED 1000 RU => 0900 1000
0900 VL T/O MOVED TO 1300 1000 RU => 0900 1000
0900 VL T/O CHANGED TO 1300, 1000 RU T/O 1340 => 0900 1000
0900 VL T/O AS PLANNED, 1000 RU T/O AS PLANNED => 0900 1000
0900 VL T/O AS PLANNED 1000 RU T/O AS PLANNED => 0900 1000
1000 RU T/O AS PLANNED 0900 VL => 0900 1000
IN TIME 0900 T/O AS PLANNED => 0900 0900
0900 1020 1155 1240 VL T/O 1240 => 0900 - ?
0900 VL 1000 1120 RU => 0900 1000
VL 0900, 1000 1120 RU => 0900 1000
0900 1020 BRIEF 1155 STEP => 0900 0900
0900 IN 1020 1050 BRIEF => 0900 0900
0900 1000 VL/RU => 0900 0900
2100 VL 2200 RU 1020 BRIEF => p2100 p2200 n ?
VL IN TIME 0900 1020 1155 1240 => 0900 - ?
VL 0900 1020 1155 1240 RU 1000 1120 1255 1340 => 0900 1000
REPORT 0900, T/O REPORT 1240, STEP 1155 => 0900 0900
VL 0900, STEP REPORT 1155 => 0900 -
REPORT 0900 BRIEF REPORT 1020 => 0900 0900
BRIEF 1020 REPORT 0900 VL => 0900 -
BRIEF/REPORT 0900 => 0900 0900`
const BRIEFS = String.raw`
MASS BRIEF IN AUDITORIUM 1020 => - -
BRIEF MEET 1020 => - -
BRIEF RM 2 1020 => - -
MASS BRIEF AUDITORIUM 1020H => - -
BRIEF AT OPS ROOM 1020 => - -
STEP TO JETS 1155 => - -
T/O RWY 02 1240 => - -
VL BRIEF AUDITORIUM 1020 => - -
BRIEF IN AUDITORIUM 1020 STEP 1155 => - -
BRIEF FOR ALL 1020 => - -
BRIEF BY LEAD 1020 => - -
VL 0900 BRIEF AUDITORIUM 1020 => 0900 - ?
BRIEFING ROOM 0900 => 0900 0900
MASS BRIEF @ AUDITORIUM 1020 => - -
STEP WAVE 1: 0900 => - -
BRIEF WAVE 1 1020 => - -`
const READER = String.raw`
0900H: VL IN TIME + WX/NOTAMS => 0900 -
IN TIME 0900 => 0900 0900
VL IN TIME 0900, RU IN TIME 1000 => 0900 1000
VL/RU IN TIME 0900 => 0900 0900
VL & RU IN TIME 0900H => 0900 0900
VL IN TIME 0900 // RU IN TIME 1000 => 0900 1000
VL IN TIME 0900; RU 1000 => 0900 1000
VL 0900, RU 1000 => 0900 1000
VL - 0900 / RU - 1000 => 0900 1000
VL: 0900 RU: 1000 => 0900 1000
VL:0900 RU:1000 => 0900 1000
VL@0900 RU@1000 => 0900 1000
VL=0900 RU=1000 => 0900 1000
VL IN TIME AT 0900, RU AT 1000 => 0900 1000
IN TIME VL 0900 RU 1000 => 0900 1000
IN TIME: VL 0900, RU 1000 => 0900 1000
IN TIME - VL 0900H, RU 1000H => 0900 1000
IN TIME 0900 (VL) 1000 (RU) => 0900 1000
IN TIME 0900 (VL), 1000 (RU) => 0900 1000
0900 (VL), 1000 (RU) IN TIME => 0900 1000
VL (0900) RU (1000) => 0900 1000
VL IN TIME 0900 (RU 1000) => 0900 1000
VL IN 0900 RU IN 1000 => 0900 1000
IN TIME 0900, RU 1000 => 0900 1000
IN TIME 0900 EXCEPT RU 1000 => 0900 1000
IN TIME 0900 (RU 1000) => 0900 1000
ALL IN TIME 0900 RU 1000 => 0900 1000
VL IN TIME 0900 BRIEF 1020 RU IN TIME 1000 BRIEF 1120 => 0900 1000
VL IN 0900 BRIEF 1020 STEP 1155 T/O 1240 => 0900 -
VL IN TIME 0900, BRIEF 1020, STEP 1155, T/O 1240 => 0900 -
IN TIME 0900 / BRIEF 1020 / STEP 1155 => 0900 0900
IN 0900 BRIEF 1020 => 0900 0900
IN 0900 / BRIEF 1020 / STEP 1155 / T/O 1240 => 0900 0900
BRIEF 1020 IN TIME 0900 => 0900 0900
BRIEF: 1020H, IN TIME: 0900H => 0900 0900
T/O 1240 BRIEF 1020 IN TIME 0900 => 0900 0900
VL T/O 1240 IN TIME 0900 => 0900 -
VL 1240 T/O IN TIME 0900 => 0900 -
MASS BRIEF 1020 VL IN TIME 0900 => 0900 -
0900H IN TIME, 1020H MASS BRIEF => 0900 0900
0900 IN TIME 1020 BRIEF 1155 STEP => 0900 0900
0900 IN TIME 1000 MET BRIEF => 0900 0900
0900H: VL IN TIME, 1000H: RU IN TIME => 0900 1000
0900H VL IN TIME 1000H RU IN TIME => 0900 1000
0900H - VL, 1000H - RU => 0900 1000
0900 VL/RU IN TIME, 1020 BRIEF => 0900 0900
VL IN TIME 0900 FOR SIM 1000 => 0900 - ?
VL SIM 0800 IN TIME 1000 => 1000 - ?
VL IN TIME 0900-0930 => 0900 -
VL IN TIME BETWEEN 0900 AND 0930 => 0900 -
VL IN TIME NLT 0900 => 0900 -
VL IN TIME BY 0900 => 0900 -
VL IN TIME NO LATER THAN 0900H => 0900 -
VL IN TIME 0900 (WAS 0800) => 0900 -
VL IN TIME NOW 0900, WAS 0800 => 0900 -
VL IN-TIME 0900 => 0900 -
VL INTIME 0900 => 0900 -
VL IN TIME 0900L => 0900 -
VL IN TIME 0900 LOCAL => 0900 -
VL IN TIME 0100Z => - - n
VL REPORT 0900 RU REPORT 1000 => 0900 1000
VL REPORTING TIME 0900, RU REPORTING TIME 1000 => 0900 1000
VL TO REPORT AT 0900 AND RU AT 1000 => 0900 1000
VL CREW IN AT 0900, RU CREW IN AT 1000 => 0900 1000
VL IN TIME 0900 RU SAME => 0900 0900
VL IN TIME 0900 RU TBC => 0900 - n
VL IN TIME 0900 JOINT BRIEF VL/RU 1020 => 0900 0900
VL IN TIME 0900 MASS BRIEF (VL/RU) 1020 => 0900 0900
VL IN TIME 0900 DEBRIEF 1500 => 0900 -
0900 VL IN TIME 1020 BRIEF, 1000 RU IN TIME 1120 BRIEF => 0900 1000
0900 VL IN TIME BRIEF 1020 1000 RU IN TIME BRIEF 1120 => 0900 1000
VL IN TIME 0900 T/O 1240 LAND 1400 => 0900 -
VL 0900/1020/1155/1240 => 0900 -
STEP 1155 VL => - -
MASS BRIEF 1020H BOTH FMNS => - -
MET BRIEF 0900 MASS BRIEF 1020 => - -
WX BRIEF 0930 => - -
BRIEFING TIME 1020 => - -
BRIEF TIME 1020 => - -
VL IN TIME 0900 BRIEFING TIME 1020 => 0900 - ?
BRIEFING TIME 1020 VL IN TIME 0900 => 0900 - ?
BRIEF TIME 1020, VL IN TIME 0900 => 0900 - ?
VL BRIEF TIME 1020 STEP TIME 1155 => - -
VL 0900 BRIEF TIME 1020 => 0900 - ?
0900 BRIEF ROOM 1 => - -
VL 0900 BRIEF ROOM 2 1020 => 0900 - ?
0900H: IN TIME FOR VL. 1000H: IN TIME FOR RU => 0900 1000
IN TIME FOR VL 0900, FOR RU 1000 => 0900 1000
IN TIME FOR VL IS 0900 AND FOR RU IS 1000 => 0900 1000
IN TIME VL 0900H; RU 1000H; BRIEF 1120H => 0900 1000
VL 0900H, RU 1000H, BRIEF 1120H => 0900 1000
VL 0900H, RU 1000H, MASS BRIEF 1120H => 0900 1000
VL 0900H RU 1000H MASS BRIEF 1120H => 0900 1000
MASS BRIEF 1120H VL 0900H RU 1000H => 0900 1000
MASS BRIEF 1120H. VL 0900H. RU 1000H. => 0900 1000
VL IN TIME 0900. RU IN TIME 1000. MASS BRIEF 1120. => 0900 1000
VL IN TIME 0900,BRIEF 1020 => 0900 -
VL IN TIME 9:00 => 0900 -
VL IN TIME 900 => 0900 -
VL IN TIME 9AM => - - n
VL IN TIME 0900AM => - - n
VL IN TIME 1 HR BEFORE BRIEF => - - n
VL IN TIME 1 HR BEFORE BRIEF 1020 => - - n
VL IN TIME 2H BEFORE T/O 1240 => - - n
VL CREW REST TILL 0900, IN TIME 0930 => 0930 - ?
VL CREW REST 2100, IN TIME 0900 => 0900 - ?
RU EARLIEST IN TIME 0900 DUE CREW REST => - 0900
VL IN TIME 0900 RU IN TIME 1000 DUE NIGHT FLYING 2200 => 0900 1000
VL IN TIME 0900 (EXCEPT 1000 FOR RU) => 0900 1000
VL 2 SHIP IN TIME 0900 RU 4 SHIP IN TIME 1000 => 0900 1000
4 SHIP VL IN TIME 0900, 2 SHIP RU IN TIME 1000 => 0900 1000
4x VL IN TIME 0900; 2x RU IN TIME 1000 => 0900 1000
WAVE 2 VL IN TIME 0900 => 0900 -
2ND WAVE IN TIME 0900 => 0900 0900
0900: VL 1000: RU => 0900 1000
0900:VL 1000:RU => 0900 1000
09:00 VL 10:00 RU => 0900 1000
VL 0900 IN TIME RU 1000 IN TIME => 0900 1000
VL 0900 & RU 1000 IN TIME => 0900 1000
VL IN TIME 0900 & 1000 RU => 0900 1000
VL/RU 0900/1000 IN TIME => 0900 1000
VL/RU IN TIME 0900/1000 => 0900 1000
IN TIME/WX 0900 => 0900 0900
IN TIME + WX/NOTAMS 0900 => 0900 0900
VL IN TIME AND WX/NOTAMS 0900 MASS BRIEF 1020 => 0900 -
0900 WX/NOTAMS 1020 BRIEF => 0900 0900
WX/NOTAMS 0900, BRIEF 1020 => 0900 0900
VL WX 0900 RU WX 0930 => 0900 0930
VL IN TIME 0900 RU TO JOIN AT 1000 => 0900 1000
VL IN TIME 0900 RU LATE IN TIME 1000 => 0900 1000
VL IN TIME 0900 RU CREW 1000 => 0900 1000
VL CREW 0900 RU CREW 1000 => 0900 1000
RU SIM 0800-0900, IN TIME 1000 => - 1000 ?
RU IN TIME 1000 (SIM 0800-0900) => - 1000 ?
VL IN TIME 0900 AT BRIEFING ROOM 2 => 0900 -
0900 VL IN TIME BRIEFING ROOM 2 => 0900 -
VL IN AT 0900 FOR BRIEF AT 1020 => 0900 -
VL IN 0900 FOR 1020 BRIEF => 0900 -
VL IN TIME 0900 PREP FOR 1020 BRIEF => 0900 -
VL IN TIME FOR BRIEF AT 1020 IS 0900 => 0900 -
VL BRIEF 1020 SO IN TIME 0900 => 0900 -
IN TIME 0900 VL BRIEF 1020 RU BRIEF 1040 => 0900 0900
VL IN TIME 0900 BRIEF 1020; RU IN TIME 1000 BRIEF 1040 => 0900 1000
VL 0900 BRIEF 1020; RU 1000 BRIEF 1120 => 0900 1000
VL 0900 BRIEF 1020 RU 1000 BRIEF 1120 => 0900 1000
VL 0900/1020 RU 1000/1120 => 0900 1000
VL 0900 (BRIEF 1020) RU 1000 (BRIEF 1120) => 0900 1000
0900 VL (BRIEF 1020) 1000 RU (BRIEF 1120) => 0900 1000
0900 VL BRIEF 1020, 1000 RU BRIEF 1120 => 0900 1000
VL IN TIME 0900 BRIEF 1020 STEP 1155 RU IN TIME 1000 BRIEF 1120 STEP 1255 => 0900 1000
VL IN 0900 BRF 1020 => 0900 - ?
VL BRF 1020 IN TIME 0900 => 0900 - ?
0900 IN, 1020 BRIEF, 1155 STEP => 0900 0900
IN BY 0900. BRIEF BY 1020 => 0900 0900
BRIEF NLT 1020, VL IN TIME 0900 => 0900 - ?
VL IN TIME 0900 BRIEF NLT 1020 RU 1000 => 0900 1000
BRIEF 1020 FOR ALL, VL IN TIME 0900, RU IN TIME 0930 => 0900 0930
ALL BRIEF 1020, VL IN 0900, RU IN 0930 => 0900 0930
ALL BRIEF 1020. VL 0900. RU 0930. => 0900 0930
BRIEF 1020 VL 0900 RU 0930 => 0900 0930
BRIEF 1020, 0900 VL, 0930 RU => 0900 0930
0900 VL, 0930 RU, BRIEF 1020 => 0900 0930
0900 VL, 0930 RU, 1020 BRIEF => 0900 0930
0900 VL 0930 RU 1020 BRIEF => 0900 0930
0900 VL 0930 RU 1020 MASS BRIEF => 0900 0930
0900 VL 0930 RU IN TIME 1020 BRIEF => 0900 0930
IN TIME 0900 VL 0930 RU => 0900 0930
IN TIME 0900 FOR VL, 0930 FOR RU => 0900 0930
IN TIME IS 0900 FOR VL AND 0930 FOR RU => 0900 0930
IN TIME 0900 FOR VL, RU 0930 => 0900 0930
VL IN TIME 0900 REST 1000 => 0900 1000
VL IN TIME 0900, OTHERS 1000 => 0900 1000
IPS IN TIME 0800, VL IN TIME 0900 => 0900 0800
TAKE OFF AT 1240 => - -
TAKEOFF TIME 1240 => - -
VL IN TIME 0900 WALK 1155 => 0900 -
VL IN TIME 0900\nRU IN TIME 1000 => 0900 1000
VL IN TIME 0900\nBRIEF 1020 => 0900 -
IN TIME\nVL 0900\nRU 1000 => 0900 1000
IN TIME:\nVL - 0900\nRU - 1000 => 0900 1000
IN TIME:\n0900 VL\n1000 RU => 0900 1000
VL\n0900\nRU\n1000 => 0900 1000
0900\nVL\n1000\nRU => 0900 1000
VL IN TIME 0900\nWX/NOTAMS => 0900 -
VL IN TIME 0900\nMASS BRIEF 1020\nRU IN TIME 1000 => 0900 1000
IN TIME 0900\nBRIEF 1020\nSTEP 1155\nT/O 1240 => 0900 0900
IN TIME 0900\nRU 1000 => 0900 1000
IN TIME\n0900 => 0900 0900
MASS BRIEF\n1020 => - -
VL IN TIME 0900\nBRIEF AT\n1020 => 0900 -
VL IN TIME 0900\nRU TBC => 0900 - n
VL IN TIME 0900\n1000 RU => 0900 1000
VL IN TIME\n0900\nBRIEF 1020 => 0900 -
IN TIME 0900\nVL BRIEF 1020 RU BRIEF 1040 => 0900 0900
MASS BRIEF 1020\nVL 0900\nRU 0930 => 0900 0930
0900H: IN TIME FOR VL, 1000H: IN TIME FOR RU => 0900 1000
0900 IN TIME FOR VL, 1000 IN TIME FOR RU => 0900 1000
0900H: IN TIME VL, 1000H: IN TIME RU => 0900 1000
0900H: IN TIME (VL), 1000H: IN TIME (RU) => 0900 1000
IN TIME 0900 FOR VL, IN TIME 1000 FOR RU => 0900 1000
IN TIME 0900 VL, IN TIME 1000 RU => 0900 1000
IN TIME FOR VL: 0900, IN TIME FOR RU: 1000 => 0900 1000
IN TIME 0900 FOR VL AND 1000 FOR RU => 0900 1000
IN TIME 0900H FOR VL, 1000H FOR RU => 0900 1000
IN TIME 0900 - VL, 1000 - RU => 0900 1000
IN TIME IS 0900 FOR VL, 1000 FOR RU => 0900 1000
IN TIME AT 0900 FOR VL, 1000 FOR RU => 0900 1000
VL TO BE IN AT 0900, RU TO BE IN AT 1000 => 0900 1000
VL TO BE IN BY 0900, RU BY 1000 => 0900 1000
VL TO REPORT 0900, RU TO REPORT 1000 => 0900 1000
VL REPORT AT 0900, RU REPORT AT 1000 => 0900 1000
VL REPORT AT 0900. RU AT 1000. => 0900 1000
VL SHOW AT 0900, RU SHOW AT 1000 => 0900 1000
VL IN BY 0900, RU IN BY 1000 => 0900 1000
VL IN TIME NLT 0900, RU NLT 1000 => 0900 1000
VL IN TIME BY 0900, RU BY 1000 => 0900 1000
VL IN TIME 0900H (OPS), RU 1000H => 0900 1000
VL FMN 0900, RU FMN 1000 => 0900 1000
VL FMN IN TIME 0900, RU FMN 1000 => 0900 1000
VL FLT 0900 RU FLT 1000 => 0900 1000
VL IN TIME 0900 WX/NOTAMS, RU 1000 => 0900 1000
VL IN TIME 0900 + WX/NOTAMS, RU 1000 => 0900 1000
VL IN TIME 0900 + WX/NOTAMS RU 1000 => 0900 1000
VL IN TIME 0900 (WX/NOTAMS) RU 1000 => 0900 1000
VL IN TIME 0900 DO WX RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 FOR SIM, RU 1000 => 0900 1000
VL IN TIME 0900 DUE CREW REST, RU 1000 => 0900 1000
VL IN TIME 0900 (CREW REST) RU 1000 => 0900 1000
VL IN TIME 0900, RU LATER 1000 => 0900 1000
VL IN TIME 0900, RU ONLY 1000 => 0900 1000
VL IN TIME 0900 BUT RU 1000 => 0900 1000
VL IN TIME 0900 WHILE RU 1000 => 0900 1000
VL IN TIME 0900 ONLY. RU 1000 => 0900 1000
VL IN TIME 0900 INSTEAD OF 0800, RU 1000 => 0900 1000
IN TIME 0900 INSTEAD OF 0800 => 0900 0900
IN TIME CHANGED TO 0900 => 0900 0900
ALL 0900 EXCEPT RU 1000 => 0900 1000
IN TIME 0900 FOR ALL EXCEPT RU 1000 => 0900 1000
ALL IN TIME 0900 EXCEPT RU IN TIME 1000 => 0900 1000
ALL IN TIME 0900. RU 1000. => 0900 1000
ALL IN TIME 0900 FOR WX, RU 1000 => 0900 1000
ALL IN TIME 0900 LESS RU => 0900 -
0900 VL + WX/NOTAMS + MASS BRIEF => 0900 -
0900 VL WX/NOTAMS MASS BRIEF => 0900 -
0900H: VL + WX/NOTAMS + BRIEF PREP => 0900 -
0900H: VL WX/NOTAMS, BRIEF PREP => 0900 -
0900H: WX/NOTAMS, BRIEF PREP => 0900 0900
0900H WX/NOTAMS/BRIEF PREP => 0900 0900
0900: IN, WX, BRIEF PREP => 0900 0900
0900 IN AND SET UP BRIEF => 0900 0900
0900 SHOW, SETUP MASS BRIEF => 0900 0900
0900 IN FOR MASS BRIEF 1020 => 0900 0900
0900H ALL IN, MASS BRIEF 1020H => 0900 0900
ALL IN 0900H FOR MASS BRIEF 1020H => 0900 0900
ALL IN 0900H FOR 1020H MASS BRIEF => 0900 0900
ALL IN 0900H, MASS BRIEF AT MAIN BRIEFING ROOM => 0900 0900
ALL IN 0900H AT BRIEFING ROOM => 0900 0900
VL IN 0900H AT BRIEFING ROOM => 0900 -
VL REPORT 0900H AT BRIEFING ROOM 2 => 0900 -
VL REPORT TO BRIEFING ROOM 0900H => 0900 -
REPORT TO BRIEFING ROOM AT 0900H => 0900 0900
IN TIME BRIEFING ROOM 0900 => 0900 0900
VL IN TIME AT BRIEFING ROOM 0900 => 0900 -
VL IN TIME (BRIEFING ROOM) 0900 => 0900 -
VL IN TIME 0900 STEP 1155 => 0900 -
VL 0900 STEP 1155 => 0900 -
VL 0900 T/O 1240 => 0900 -
VL 0900 FOR 1240 T/O => 0900 -
VL 0900 (1240 T/O) => 0900 -
VL (T/O 1240) 0900 => 0900 -
VL (T/O 1240) IN TIME 0900 => 0900 -
VL T/O 1240, 0900 => 0900 -
VL T/O 1240 REPORT 0900 => 0900 -
VL T/O 1240 REPORT 0900, RU T/O 1340 REPORT 1000 => 0900 1000
VL T/O 1240 IN 0900, RU T/O 1340 IN 1000 => 0900 1000
VL T/O 1240 IN TIME 0900, RU T/O 1340 IN TIME 1000 => 0900 1000
VL (1240 T/O) IN TIME 0900, RU (1340 T/O) IN TIME 1000 => 0900 1000
VL 1240 T/O 0900 IN TIME => 0900 -
VL BRIEF 1020 IN 0900 => 0900 -
VL BRIEF 1020 REPORT 0900 => 0900 -
VL BRIEF 1020, REPORT BY 0900 => 0900 -
BRIEF 1020, IN 0900 => 0900 0900
BRIEF 1020, ALL IN BY 0900 => 0900 0900
BRIEF 1020. REPORT 0900. => 0900 0900
MASS BRIEF 1020H, REPORT 0900H => 0900 0900
MASS BRIEF 1020H, SHOW 0900H => 0900 0900
1020H MASS BRIEF, 0900H SHOW => 0900 0900
1020H MASS BRIEF. ALL IN BY 0900H. => 0900 0900
MASS BRIEF 1020 (ALL IN 0900) => 0900 0900
MASS BRIEF 1020 (IN TIME 0900) => 0900 0900
STEP 1155, IN 0900 => 0900 0900
T/O 1240, IN 0900 => 0900 0900
T/O 1240 WX/NOTAMS 0900 => 0900 0900
STEP 1155 WX 0900 => 0900 0900
IN TIME 0900 BRIEF 1020 STEP 1155 T/O 1240 LAND 1400 => 0900 0900
0900 IN 1020 BRIEF 1155 STEP 1240 T/O => 0900 0900
0900/1020/1155/1240 => 0900 0900
0900-1020 VL PREP => 0900 -
IN TIME/BRIEF/STEP 0900/1020/1155 => 0900 0900
IN TIME/BRIEF/STEP: 0900/1020/1155 => 0900 0900
IN/BRIEF/STEP 0900/1020/1155 => 0900 0900
VL IN/BRIEF/STEP 0900/1020/1155 => 0900 -
VL IN TIME & BRIEF 0900 & 1020 => 0900 -
VL IN TIME AND BRIEF AT 0900 => 0900 -
VL IN TIME BRIEF-1HR => - - n
VL IN TIME T/O - 3H => - - n
VL IN TIME = BRIEF 1020 => - - n
VL IN TIME AS PER BRIEF 1020 => - - n
IN TIME 24/12 0900 => 0900 0900
24 DEC 0900 IN TIME => 0900 0900
24DEC 0900 VL => 0900 -
0900 24 DEC VL IN TIME => 0900 -
24/12: VL IN TIME 0900 => 0900 -
241200 => - -
VL IN TIME 0900 24/12 => 0900 -
VL IN TIME 0900 @OPS => 0900 -
VL IN TIME 0900 BLDG 1000 => 0900 - ?
VL IN TIME @0900 => 0900 -
VL IN TIME (0900) => 0900 -
VL IN TIME ~0900 => 0900 -
VL IN TIME >0900 => 0900 -
VL IN TIME 0900* => 0900 -
VL IN TIME "0900" => 0900 -
VL 'IN TIME' 0900 => 0900 -
VL IN  TIME  0900 => 0900 -
VL IN.TIME 0900 => 0900 -
VL IN TIMES 0900 => 0900 -
VL IN TIMING 0900 => 0900 -
VL INTIMES 0900 RU 1000 => 0900 1000
IN TIMES: VL 0900, RU 1000 => 0900 1000
IN TIMES: VL 0900 BRIEF 1020, RU 1000 BRIEF 1120 => 0900 1000
IN TIMES VL 0900 / RU 1000 / BRIEF 1020 => 0900 1000
IN TIMES 0900 (VL) / 1000 (RU) => 0900 1000
IN TIME 0900 VL / IN TIME 1000 RU => 0900 1000
IN TIME 0900H (VL), IN TIME 1000H (RU) => 0900 1000
IN TIME: 0900 VL. IN TIME: 1000 RU => 0900 1000
IN TIME 0900 VL IN TIME 1000 RU => 0900 1000
IN TIME 0900 FOR VL. IN TIME 1000 FOR RU. => 0900 1000
IN TIME 0900 FOR VL AND IN TIME 1000 FOR RU => 0900 1000
IN TIME 0900 VL\nIN TIME 1000 RU => 0900 1000
IN TIME 1000 VL, IN TIME 0900 RU => 1000 0900
IN TIME 0900 VL, IN TIME TBC RU => 0900 - n
IN TIME 0900 VL IN TIME TBC RU => 0900 - n
IN TIME 0900 VL BRIEF 1020, IN TIME 1000 RU BRIEF 1120 => 0900 1000
IN TIME VL 0900, IN TIME RU 1000 => 0900 1000
IN TIME VL 0900 IN TIME RU 1000 => 0900 1000
IN TIME VL 0900 / IN TIME RU 1000 => 0900 1000
IN TIME (VL) 0900, IN TIME (RU) 1000 => 0900 1000
IN TIME FOR VL 0900 / IN TIME FOR RU 1000 => 0900 1000
IN TIME FOR VL AT 0900, IN TIME FOR RU AT 1000 => 0900 1000
IN TIME FOR VL IS 0900. IN TIME FOR RU IS 1000 => 0900 1000
IN TIME FOR VL 0900. RU 1000. => 0900 1000
IN TIME FOR VL 0900, RU 1000 => 0900 1000
IN TIME FOR VL IS 0900, RU IS 1000 => 0900 1000
IN TIME VL-0900, RU-1000 => 0900 1000
1020H MASS BRIEF 1155H WALK => - -
1020H: MASS BRIEF 1500H: DEBRIEF => - -
1020H: MASS BRIEF. DEBRIEF 1500H => - -
1020H: MASS BRIEF (WX 0930) => 0930 0930
1020H: MASS BRIEF (ALL IN BY 0900) => 0900 0900
1020H: MASS BRIEF - ALL IN BY 0900 => 0900 0900
1020H MASS BRIEF ALL IN BY 0900H => 0900 0900
1020H MASS BRIEF / 0900H SHOW => 0900 0900
1020 BRIEF - 0900 WX => 0900 0900
1020H: MASS BRIEF. LAND 1400H => - -
1020H: MASS BRIEF TILL 1100 => - -
1020H: MASS BRIEF UNTIL 1100H => - -
1020H: MASS BRIEF, UNTIL 1100H => - -
1020H: MASS BRIEF (1020-1100) => - -
1020H: MASS BRIEF (MOVED FROM 1000) => - -
1020H: MASS BRIEF, WAS 1000 => - -
1020H: MASS BRIEF (WAS 1000) => - -
1020 VL BRIEF UNTIL 1100 => - - ?
1155H STEP - 1240H TAKE OFF - 1400H LAND => - -
1240 T/O 1400 LAND => - -
1240H T/O, 1400H LAND => - -
1155 STEP 1240 T/O 1400 LAND => - -
1155 STEP 1240 AIRBORNE => - -
T/O 1240 LAND 1400 => - -
STEP 1155 TAXI 1220 T/O 1240 => - -
1020 BRIEF 1155 STEP 1220 TAXI 1240 T/O => - -
VL 0900, BRIEF 1020 (WAS 1000) => 0900 -
0900H IN, MASS BRIEF 1020H (WAS 1000H) => 0900 0900
0900H IN. MASS BRIEF 1020H. STEP 1155H. T/O 1240H. LAND 1400H. => 0900 0900
0900H IN; 1020H MASS BRIEF; 1155H STEP; 1240H T/O; 1400H LAND => 0900 0900
0900H: IN / 1020H: MASS BRIEF / 1155H: STEP / 1240H: T/O => 0900 0900
0900H: SHOW / 1020H: MASS BRIEF / 1155H: STEP => 0900 0900
0900H: SHOW, 1020H: MASS BRIEF, 1155H: STEP => 0900 0900
0900H: WX/NOTAMS, 1020H: MASS BRIEF, 1155H: STEP => 0900 0900
0900H: WX/NOTAMS, 1020H: MASS BRIEF => 0900 0900
0900H: WX/NOTAMS\n1020H: MASS BRIEF => 0900 0900
0900H: VL IN TIME + WX/NOTAMS\n1020H: MASS BRIEF => 0900 -
0900H: FIRST WAVE VL IN TIME + WX/NOTAMS => 0900 -
0900H: FIRST WAVE VL IN TIME + WX/NOTAMS, 1000H: RU IN TIME => 0900 1000
0900H: FIRST WAVE VL IN TIME + WX/NOTAMS\n1000H: FIRST WAVE RU IN TIME + WX/NOTAMS => 0900 1000
0900H: FIRST WAVE VL IN TIME + WX/NOTAMS + MASS BRIEF => 0900 -
0900H: FIRST WAVE VL IN TIME + WX/NOTAMS + SET UP MASS BRIEF => 0900 -
0900H: FIRST WAVE VL + WX/NOTAMS + SET UP MASS BRIEF => 0900 -
0900H: FIRST WAVE VL + WX/NOTAMS, SET UP MASS BRIEF => 0900 -
0900H: FIRST WAVE VL/RU IN TIME + WX/NOTAMS => 0900 0900
VL/RU 0900/1000 => 0900 1000
VL & RU 0900 & 1000 => 0900 1000
VL AND RU IN TIME 0900 AND 1000 => 0900 1000
0900/1000 VL/RU => 0900 1000
0900/1000 VL/RU IN TIME => 0900 1000
0900/1000 IN TIME => 0900 0900
0900/1000: VL/RU IN TIME => 0900 1000
VL IN 0900, BRIEF 1020 => 0900 -
VL 0900 IN BRIEF ROOM => 0900 -
VL 0900 (BRIEF PREP) => 0900 -
VL 0900 TO SET UP BRIEF => 0900 -
VL 0900H SETUP FOR MASS BRIEF => 0900 -
VL 0900H SETUP FOR MASS BRIEF 1020H => 0900 -
VL 0900 WX BRIEF PREP => 0900 -
VL CREW IN 0900 FOR MASS BRIEF PREP => 0900 -
0900 VL SET UP BRIEF => 0900 -
0900 VL TO SET UP MASS BRIEF => 0900 -
0900 VL (MASS BRIEF SETUP) => 0900 -
0900 VL FOR BRIEF AT 1020 => 0900 -
0900 VL, BRIEF AT 1020 => 0900 -
VL AT 0900 FOR T/O AT 1240 => 0900 -
VL REPORT 0900 T/O 1240 => 0900 -
VL REPORT 0900 FOR T/O 1240 => 0900 -
VL REPORT 0900. BRIEF 1020. STEP 1155. => 0900 -
REPORT 0900 STEP 1155 => 0900 0900
REPORT 0900, STEP TBC => 0900 0900
REPORT 0900, BRIEF TBC => 0900 0900
VL REPORT 0900, BRIEF TBC => 0900 -
VL 0900, BRIEF TBC => 0900 -
0900 VL, BRIEF TBC => 0900 -
IN 0900, BRIEF TBC => 0900 0900
IN TIME 0900, BRIEF TBC => 0900 0900
0900 IN TIME, BRIEF TBC => 0900 0900
0900 IN, BRIEF TBC => 0900 0900
IN 0900, NO MASS BRIEF => 0900 0900
VL IN 0900, NO MASS BRIEF => 0900 -
REPORT 0900. NO BRIEF. => 0900 0900
ALL IN 0900, SELF BRIEF => 0900 0900
ALL IN 0900 FOR SELF BRIEF => 0900 0900
SHOW 0900, STEP AS USUAL => 0900 0900
0900 SHOW, T/O DELAYED => 0900 0900
VL REPORT 0900 AS T/O DELAYED => 0900 -
VL IN 0900 DUE LATE T/O => 0900 -
VL IN 0900 DUE T/O CHANGE => 0900 -
REPORT 0900 IN BRIEFING ROOM 2 => 0900 0900
REPORT AT 0900 FOR BRIEF => 0900 0900
@VL=12:40, RU=13:40, TG=14:40
VL IN TIME 0900, RU 1000, TG 1100 => 0900 1000 1100
VL IN TIME 0900 RU 1000 TG 1100 => 0900 1000 1100
VL/RU IN TIME 0900, TG 1100 => 0900 0900 1100
VL/RU 0900, TG 1100 => 0900 0900 1100
VL, RU IN TIME 0900. TG IN TIME 1100 => 0900 0900 1100
VL, RU AND TG IN TIME 0900 => 0900 0900 0900
0900 VL/RU, 1100 TG => 0900 0900 1100
0900: VL, RU; 1100: TG => 0900 0900 1100
0900 VL, RU, 1100 TG => 0900 0900 1100
0900 VL, RU. 1100 TG => 0900 0900 1100
IN TIME 0900 (VL/RU), 1100 (TG) => 0900 0900 1100
IN TIME 0900 VL/RU, 1100 TG => 0900 0900 1100
IN TIME 0900 VL/RU 1100 TG => 0900 0900 1100
IN TIME 0900, TG 1100 => 0900 0900 1100
IN TIME 0900. VL 1000. RU 1100. => 1000 1100 0900
VL 0900 BRIEF 1020, RU 1000 BRIEF 1120, TG 1100 BRIEF 1220 => 0900 1000 1100
VL 0900 (BRIEF 1020), RU 1000 (BRIEF 1120), TG 1100 (BRIEF 1220) => 0900 1000 1100
0900 VL, 1000 RU, 1100 TG, MASS BRIEF 1130 => 0900 1000 1100
VL IN TIME 0900\nRU IN TIME 1000\nTG IN TIME 1100 => 0900 1000 1100
VL 0900\nRU 1000\nTG 1100 => 0900 1000 1100
VL IN TIME 0900 AND RU/TG 1000 => 0900 1000 1000
VL IN TIME 0900 BRIEF WITH TG 1020, RU IN TIME 1000 => 0900 1000 0900
VL IN TIME 0900, RU TBC, TG 1100 => 0900 - 1100 n
VL IN TIME 0900 VS RU, TG 1000 => 0900 0900 1000
0900 IN TIME: VL, RU. 1100 IN TIME: TG => 0900 0900 1100
VL AND RU 0900, TG 1100, BRIEF 1200 => 0900 0900 1100
@VL1=12:40, VL2=13:40
VL1 IN TIME 0900, VL2 IN TIME 1000 => 0900 1000
VL1 0900 VL2 1000 => 0900 1000
VL1/VL2 IN TIME 0900 => 0900 0900
VL1/2 IN TIME 0900 => 0900 0900
VL1 & 2 IN TIME 0900 => 0900 0900
VL1&2 0900 => 0900 0900
VL1+2 IN TIME 0900 => 0900 0900
VL IN TIME 0900 => 0900 0900
VL 1 IN TIME 0900, VL 2 IN TIME 1000 => 0900 1000
VL-1 IN TIME 0900 => 0900 -
@VL 1=12:40, VL 2=13:40
VL 1 IN TIME 0900 VL 2 IN TIME 1000 => 0900 1000
VL 1 0900 VL 2 1000 => 0900 1000
VL 1: 0900, VL 2: 1000 => 0900 1000
VL 1:0900, VL 2:1000 => 0900 1000
VL 1/2 IN TIME 0900 => 0900 0900
VL1 IN TIME 0900 VL2 IN TIME 1000 => 0900 1000
IN TIME 0900 VL 1, 1000 VL 2 => 0900 1000
0900 VL 1 1000 VL 2 => 0900 1000
IN TIME VL 1 0900 VL 2 1000 => 0900 1000
IN TIME VL 1 10 VL 2 1000 => - 1000 n
@VL=00:30, RU=01:30
VL IN TIME 2100, RU IN TIME 2200 => p2100 p2200
IN TIME 2100 => p2100 p2100
VL 2100 BRIEF 2210 RU 2200 BRIEF 2310 => p2100 p2200
2100H VL IN TIME, 2210H BRIEF => p2100 -
VL IN TIME 0000 => 0000 -
VL IN TIME 2400 => - - n
@VL=23:30, RU=00:30
IN TIME 1600 => 1600 p1600
VL IN TIME 2000 RU IN TIME 2100 => 2000 p2100
@VL=12:40, RU=13:40
IN TIME\nVL\n0900\nRU\n1000 => 0900 1000
IN TIME VL/RU\n0900/1000 => 0900 1000
IN TIME\n0900 VL\n1000 RU\nBRIEF 1120 => 0900 1000
0900H: IN TIME\n1020H: MASS BRIEF\n1155H: STEP\n1240H: T/O => 0900 0900
0900H IN TIME\n1020H BRIEF\nVL TO DO WX => 0900 0900
VL IN TIME 0900\nVL BRIEF 1020 => 0900 -
VL IN TIME 0900\nRU TO BRING NVG => 0900 - n
IN TIME 0900\nRU TO BRING NVG => 0900 0900
IN TIME 0900\nVL SET UP WX => 0900 0900
IN TIME\n0900\nWX/NOTAMS BY RU => 0900 0900
IN TIME 0900\nSET UP MASS BRIEF BY 1000 => 0900 0900
VL IN TIME 0900\nWX/NOTAMS 0915 => 0900 0915
VL 0900\nBRIEF\n1020\nRU 1000\nBRIEF\n1120 => 0900 1000
VL IN TIME:\n0900\n\nRU IN TIME:\n1000 => 0900 1000
0900\nVL IN TIME => 0900 -
0900H\nVL IN TIME\n1000H\nRU IN TIME => 0900 1000
0900 VL IN TIME\nWX/NOTAMS\n1000 RU IN TIME\nWX/NOTAMS => 0900 1000
IN TIME 0900\nRU 1000\nBRIEF 1120 => 0900 1000
ALL IN TIME 0900\nEXCEPT RU 1000 => 0900 1000
MASS BRIEF 1020H\nALL IN BY 0900H => 0900 0900
VL IN TIME 0900\nRU 10 => 0900 - n
VL IN TIME 0900\nRU 9:0 => 0900 - n
VL IN TIME 0900\nRU 1000H\nTAKE OFF 1340 => 0900 1000
VL REPORT 0900 BRIEF 1020 RU REPORT 1000 BRIEF 1120 => 0900 1000
VL REPORT 0900 BRIEF 1020 RU REPORT 1000 => 0900 1000
VL REPORT 0900H BRIEF 1020H RU REPORT 1000H BRIEF 1120H => 0900 1000
VL REPORT 0900 BRIEF 1020, RU REPORT 1000 BRIEF 1120 => 0900 1000
VL SHOW 0900 BRIEF 1020 RU SHOW 1000 BRIEF 1120 => 0900 1000
VL IN 0900 BRIEF 1020 RU IN 1000 BRIEF 1120 => 0900 1000
VL REPORT 0900 FOR 1020 BRIEF, RU REPORT 1000 FOR 1120 BRIEF => 0900 1000
VL REPORT 0900 BRIEF 1020 STEP 1155 RU REPORT 1000 BRIEF 1120 STEP 1255 => 0900 1000
VL REPORT 0900 BRIEF 1020 STEP 1155 => 0900 -
VL REPORT 0900 BRIEF 1020. RU REPORT 1000 BRIEF 1120. => 0900 1000
VL REPORT 0900 BRIEF 1020 / RU REPORT 1000 BRIEF 1120 => 0900 1000
VL REPORT 0900 BRIEF 1020 T/O 1240 => 0900 -
REPORT 0900 BRIEF 1020 STEP 1155 T/O 1240 => 0900 0900
VL CREW 0900 BRIEF 1020 RU CREW 1000 BRIEF 1120 => 0900 1000
VL WX 0900 BRIEF 1020 RU WX 1000 BRIEF 1120 => 0900 1000
IN TIME 0900 VL 1020 BRIEF, 1130: MASS BRIEF => 0900 -
IN TIME 0900 VL 1020 BRIEF => 0900 -
IN TIME 0900 VL, 1020 BRIEF, 1155 STEP => 0900 -
IN TIME 0900H VL 1020H BRIEF 1155H STEP => 0900 - ?
IN TIME 0900 VL 1020 BRIEF, STEP 1155 => 0900 - ?
IN TIME 0900 1020 BRIEF 1155 STEP => 0900 0900
0900 IN TIME VL 1020 BRIEF 1155 STEP => 0900 - ?
VL IN TIME 0900 1020 BRIEF 1155 STEP => 0900 -
VL 0900/1000 IN TIME => 0900 -
0900-0930 VL IN TIME => 0900 -
VL 0900-0930 IN TIME => 0900 -
VL 0900 TO 0930 IN TIME => 0900 -
RU 0900 - 0930 IN TIME => - 0900
VL 0900 (WAS 0800) IN TIME => 0900 -
VL 0900 OR 0930 IN TIME => 0900 -
VL 0900 / BRIEF 1020 IN TIME => 0900 -
VL WX 0900 IN TIME 0930 => 0930 - ?
IN TIME VL 0900 (RU 1000) => 0900 1000
IN TIME 0900 VL; 1000 RU; BRIEF 1120 => 0900 1000
IN TIME 0900 VL AND RU => 0900 0900
IN TIME 0900 VL, IN TIME 1000 RU, BRIEF 1120 => 0900 1000
IN TIME 0900 VL ONLY => 0900 -
IN TIME 0900 VL 4 SHIP => 0900 -
IN TIME 0900 VL FLT => 0900 -
IN TIME 0900 VL 1000 RU => 0900 1000
FIRST WAVE IN TIME 0900 VL, FIRST WAVE IN TIME 1000 RU => 0900 1000
WAVE 1 IN TIME 0900 VL, IN TIME 1000 RU => 0900 1000
IN TIME 0900H FOR VL + WX/NOTAMS, IN TIME 1000H FOR RU + WX/NOTAMS => 0900 1000`
const MINE = String.raw`
vl 0900 ru 1000 => 0900 1000
VL 9 RU 10 => - - n
VL 0900, RU 1000, BRIEF 1020 => 0900 1000
0900 VL 1000 RU BRIEF 1100 => 0900 1000
BOTH IN TIME 0900 => 0900 0900
ALL IN 0900 => 0900 0900
IN TIME 0900 FOR ALL => 0900 0900
IN TIME: VL 0900 / RU 1000 / BRIEF 1020 => 0900 1000
VL-0900 RU-1000 => 0900 1000
VL 0900H RU 1000H T/O 1240H => 0900 1000
VL 0900 T/O 1240, RU 1000 T/O 1340 => 0900 1000
VL 0900 (T/O 1240) RU 1000 (T/O 1340) => 0900 1000
T/O 1240 VL 0900 RU 1000 => 0900 1000
VL T/O 1240 IN 0900 => 0900 -
0900 IN, 1020 BRIEF, 1240 T/O => 0900 0900
IN 0900 BRIEF 1020 STEP 1155 T/O 1240 => 0900 0900
VL STEP 1155 IN TIME 0900 => 0900 -
STEP 1155 IN TIME 0900 => 0900 0900
VL 0900 RU 1000 BOTH BRIEF 1100 => 0900 1000
VL RU 0900 => 0900 0900
VL+RU 0900 => 0900 0900
VL, RU IN TIME 0900 => 0900 0900
VL IN TIME 0900. RU IN TIME 1000. => 0900 1000
VL IN TIME 0900 - RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 THEN RU 1000 => 0900 1000
VL IN TIME 0900 RU IN TIME 0900 => 0900 0900
VL IN TIME 1000 RU IN TIME 0900 => 1000 0900
RU IN TIME 1000 VL IN TIME 0900 => 0900 1000
1000 RU 0900 VL => 0900 1000
VL IN TIME 0900 RU IN TIME => 0900 - n
VL IN TIME 0900 1000 => 0900 - ?
VL IN TIME 0900-1000 => 0900 -
VL IN TIME 0900 TO 0930 => 0900 -
VL IN TIME NLT 0900 RU NLT 1000 => 0900 1000
VL 0900 RU 1000 WX 0830 => 0900 1000 ?
WX 0830 VL 0900 RU 1000 => 0900 1000
0830 WX, 0900 VL, 1000 RU => 0900 1000
VL 0900 RU => 0900 0900
VL 0900 WITH RU => 0900 0900
VL IN TIME 0900 NOT RU => 0900 -
VL 0900 RU 1000 IN => 0900 1000
VL @ 0900, RU @ 1000 => 0900 1000
VL IN TIME 0900 RU IN TIME 1000 ALL BRIEF 1100 STEP 1200 => 0900 1000
0900 VL IN, 1000 RU IN, 1100 BRIEF => 0900 1000
VL: IN 0900 BRIEF 1020 T/O 1240 => 0900 -
BRIEF 1020 VL IN TIME 0900 RU IN TIME 1000 => 0900 1000
MASS BRIEF 1020. VL 0900. RU 1000 => 0900 1000
VL IN TIME 0900 RU IN TIME 1000 BRIEF TOGETHER 1100 => 0900 1000
VL IN TIME 0900 RU IN TIME 1000 T/O 1240 1340 => 0900 1000
IN TIME 0900 T/O 1240 => 0900 0900
T/O 1240 IN TIME 0900 => 0900 0900
IN TIME 0900 VL T/O 1240 RU T/O 1340 => 0900 0900
VL IN TIME 0900 RU IN TIME 1000 (WAS 0930) => 0900 1000
VL IN TIME 0900 (WAS 0800) RU IN TIME 1000 => 0900 1000
VL 0900 RU 1000 TBC => 0900 1000
VL TBC RU 1000 => - 1000 n
VL 0900 RU TBC => 0900 - n
VL IN TIME 0900,RU IN TIME 1000 => 0900 1000
VL IN TIME 0900/RU IN TIME 1000 => 0900 1000
VL IN TIME 0900;RU IN TIME 1000 => 0900 1000
VL 0900 RU 1000 VL BRIEF 1020 RU BRIEF 1120 => 0900 1000
VL IN TIME 0900 RU IN TIME 1000 VL STEP 1155 => 0900 1000
VL 0900 VL 0930 => 0900 -
VL 0930 VL 0900 => 0900 -
VL IN TIME 0900 RU IN TIME 10:0 => 0900 - n
VL 0900 RU 1000 MEET 1130 => 0900 1000
VL 0900 MEET RU 1130 => 0900 0900
REPORT 0900 => 0900 0900
REPORT 0900 T/O 1240 => 0900 0900
SHOW 0900 BRIEF 1020 => 0900 0900
0900 SHOW 1020 BRIEF 1240 T/O => 0900 0900
BRIEF 1020 SHOW 0900 => 0900 0900
T/O 1240 BRIEF 1020 SHOW 0900 => 0900 0900
VL SHOW 0900 BRIEF 1020 T/O 1240 RU SHOW 1000 BRIEF 1120 T/O 1340 => 0900 1000
VL IN TIME 0900\nRU IN TIME 1000\nBRIEF 1020 => 0900 1000
VL IN TIME 0900 RU IN TIME 1000\nMASS BRIEF 1020 => 0900 1000
VL IN TIME 0900\nBRIEF 1020\nRU IN TIME 1000\nBRIEF 1120 => 0900 1000
VL IN TIME 0900\n+ WX/NOTAMS\nRU IN TIME 1000\n+ WX/NOTAMS => 0900 1000
VL IN TIME 0900\nRU => 0900 - n
0900 VL IN TIME\n1000 RU IN TIME\n1020 MASS BRIEF => 0900 1000
VL IN TIME 0900\nRU IN TIME 10:0 => 0900 - n
VL 0900 RU 1000\nBRIEF 1020 STEP 1155 => 0900 1000
VL 0900\nRU 1000\nT/O 1240 => 0900 1000
@VL=12:40,RU=13:40,TG=14:40
VL 0900 RU 1000 TG 1100 => 0900 1000 1100
0900 VL 1000 RU 1100 TG => 0900 1000 1100
VL IN TIME 0900, RU IN TIME 1000, TG IN TIME 1100 => 0900 1000 1100
VL IN TIME 0900 RU IN TIME 1000 TG IN TIME 1100 => 0900 1000 1100
VL/RU IN TIME 0900 TG IN TIME 1000 => 0900 0900 1000
VL 0900 RU/TG 1000 => 0900 1000 1000
VL IN TIME 0900 RU TG 1000 => 0900 1000 1000
IN TIME 0900 TG 1000 => 0900 0900 1000
VL 0900 RU 1000 TG => 0900 1000 1000
VL RU TG 0900 => 0900 0900 0900
VL 0900, RU 1000, TG SAME AS RU => 0900 1000 1000
VL IN TIME 0900 RU IN TIME 1000 TG IN TIME TBC => 0900 1000 - n
0900 VL/RU 1000 TG => 0900 0900 1000
VL 0900 BRIEF 1020 RU 1000 BRIEF 1120 TG 1100 BRIEF 1220 => 0900 1000 1100
VL RU 0900 TG 1000 BRIEF 1100 => 0900 0900 1000
VL IN TIME 0900\nRU 1000\nTG 1100 => 0900 1000 1100
VL 0900 RU 1000\nTG 1100 => 0900 1000 1100
VL IN TIME 0900 RU IN TIME 1000 TG => 0900 1000 1000
0900 VL, 1000 RU, 1100 TG, 1200 MASS BRIEF => 0900 1000 1100
@VL 2=12:40,RU 4=13:40
VL 2 0900 RU 4 1000 => 0900 1000
VL 2 IN TIME 0900 RU 4 IN TIME 1000 => 0900 1000
0900 VL 2 1000 RU 4 => 0900 1000
VL 2 0900 => 0900 -
VL 2 10 RU 4 11 => - - n
VL 2 2 SHIPS 0900 RU 4 4 SHIPS 1000 => 0900 1000
VL 2 0900 BRIEF 1020 RU 4 1000 BRIEF 1120 => 0900 1000
VL 2/RU 4 IN TIME 0900 => 0900 0900
@VL1=12:40,VL2=13:40
0900 VL1 1000 VL2 => 0900 1000
@VL=12:40,VL 2=13:40
VL 0900 VL 2 1000 => 0900 1000
VL 2 1000 VL 0900 => 0900 1000
@VIPER 11=12:40,VIPER 21=13:40
VIPER 11 0900 VIPER 21 1000 => 0900 1000
VIPER 11 IN TIME 0900 BRIEF 1020 VIPER 21 IN TIME 1000 BRIEF 1120 => 0900 1000
@F15=12:40,RU=13:40
F15 0900 RU 1000 => 0900 1000
@VL=00:30,RU=01:30
VL IN TIME 2100 RU IN TIME 2200 => p2100 p2200
VL 2100 RU 2200 => p2100 p2200
IN TIME 2130 => p2130 p2130
VL IN TIME 2100 BRIEF 2210 RU IN TIME 2200 BRIEF 2310 => p2100 p2200
2100 VL 2200 RU, MASS BRIEF 2230 => p2100 p2200
VL 2200 RU 2300 T/O 0030 => p2200 p2300
@VL=23:30,RU=00:30
IN TIME 2000 => 2000 p2000
@VL=01:00,RU=02:00
VL IN TIME 0000 RU IN TIME 0100 => 0000 0100
VL IN TIME 2200 RU IN TIME 2300 BRIEF 2340 => p2200 p2300
@VL=12:40, RU=13:40
vl 0900 => 0900 -
0900 vl => 0900 -
all 0900 => 0900 0900
0900 all => 0900 0900
IN 0900H => 0900 0900
IN BY 0900H PLS => 0900 0900
EVERYONE IN BY 0900 BRIEF AT 1020 => 0900 0900
EVERYONE IN BY 0900, MASS BRIEF 1020, STEP 1155 => 0900 0900
PLS BE IN BY 0900 FOR WX => 0900 0900
VL TO BE IN BY 0900 => 0900 -
VL TO BE IN BY 0900 LATEST => 0900 -
VL CREW TO REPORT NLT 0900H => 0900 -
VL REPORT OPS 0900 => 0900 -
VL SHOW TIME 0900 => 0900 -
VL SHOWTIME 0900 => 0900 -
REPORT TIME 0900, BRIEF TIME 1020 => 0900 0900
REPORT 0900 / BRIEF 1020 / T/O 1240 => 0900 0900
0900 REPORT 1020 BRIEF => 0900 0900
0900 REPORT, 1020 BRIEF, 1155 STEP, 1240 T/O => 0900 0900
T/O 1240, STEP 1155, BRIEF 1020, IN 0900 => 0900 0900
T/O 1240 STEP 1155 BRIEF 1020 IN TIME 0900 => 0900 0900
T/O 1240 STEP 1155 BRIEF 1020 REPORT 0900 => 0900 0900
VL T/O 1240 STEP 1155 BRIEF 1020 REPORT 0900 => 0900 -
VL T/O 1240 BRIEF 1020 IN 0900 => 0900 -
VL BRIEF 1020 T/O 1240 IN TIME 0900 => 0900 -
VL IN TIME 0900 FOR 1020 BRIEF => 0900 -
VL IN TIME 0900 FOR T/O 1240 => 0900 -
0900 IN TIME FOR 1240 T/O => 0900 0900
0900 WX, 1020 BRIEF => 0900 0900
0900 WX/NOTAMS, 1020 MASS BRIEF, 1155 STEP => 0900 0900
0900 COFFEE AND WX, 1020 BRIEF => 0900 0900
BRIEF 1020 STEP 1155 T/O 1240 => - -
1020 BRIEF, 1155 STEP, 1240 T/O => - -
BRIEF AT OPS 1020 => - -
BRIEF IN ROOM 2 AT 1020 => - -
MASS BRIEF FOR VL AND RU 1020 => - -
MASS BRIEF 1020 FOR VL AND RU => - -
STEP FOR VL 1155 => - -
NO IN TIME CHANGE => - - n
VL IN TIME 0900 INSTEAD OF 0930 => 0900 -
VL IN TIME 0900 (NOT 0930) => 0900 -
VL IN TIME 0900 UNTIL 1100 => 0900 -
VL-0900, RU-1000 => 0900 1000
VL -> 0900, RU -> 1000 => 0900 1000
VL IN BY 0900, RU BY 1000 => 0900 1000
VL TO BE IN BY 0900 AND RU BY 1000 => 0900 1000
VL REPORT 0900 AND RU 1000 => 0900 1000
VL CREW IN 0900. RU CREW IN 1000. => 0900 1000
REPORT: VL 0900, RU 1000 => 0900 1000
REPORT TIMES: VL 0900 RU 1000 => 0900 1000
IN TIMES VL 0900 RU 1000 => 0900 1000
IN TIMES: VL 0900, RU 1000. MASS BRIEF 1120. => 0900 1000
SHOW VL 0900 RU 1000 => 0900 1000
0900 VL, RU 1000 => 0900 1000
VL 0900, 1000 RU => 0900 1000
0900 FOR VL, 1000 FOR RU => 0900 1000
0900 FOR VL 1000 FOR RU => 0900 1000
IN BY 0900 FOR VL, 1000 FOR RU => 0900 1000
REPORT 0900 VL, REPORT 1000 RU => 0900 1000
REPORT 0900 VL 1000 RU => 0900 1000
REPORT AT 0900 FOR VL AND AT 1000 FOR RU => 0900 1000
VL 0900 WX, RU 1000 => 0900 1000
VL 0900 WX RU 1000 => 0900 1000
VL 0900 (WX) RU 1000 (GYM) => 0900 1000
VL 0900 DO WX, RU 1000 DO NOTAMS => 0900 1000
VL 0900 + WX/NOTAMS RU 1000 + FUEL => 0900 1000
VL IN TIME 0900 GYM FIRST, RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 FOR WX AND RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 AND THEN RU AT 1000 => 0900 1000
VL IN TIME 0900, RU TO FOLLOW AT 1000 => 0900 1000
VL IN TIME 0900 BRIEF 1020 STEP 1155 T/O 1240 RU IN TIME 1000 BRIEF 1120 STEP 1255 T/O 1340 => 0900 1000
VL 0900/1020/1155/1240 RU 1000/1120/1255/1340 => 0900 1000
VL 0900 1020 1155 1240, RU 1000 1120 1255 1340 => 0900 1000
VL: 0900 IN, 1020 BRIEF. RU: 1000 IN, 1120 BRIEF. => 0900 1000
VL IN 0900 STEP 1155 RU IN 1000 STEP 1255 => 0900 1000
VL REPORT 0900 STEP 1155 T/O 1240, RU REPORT 1000 STEP 1255 T/O 1340 => 0900 1000
VL T/O 1240 IN TIME 0900 RU T/O 1340 IN TIME 1000 => 0900 1000
VL T/O 1240 REPORT 0900 RU T/O 1340 REPORT 1000 => 0900 1000
VL (T/O 1240) IN TIME 0900, RU (T/O 1340) IN TIME 1000 => 0900 1000
VL BRIEF 1020 IN 0900 RU BRIEF 1120 IN 1000 => 0900 1000
VL 1020 BRIEF 0900 IN TIME => 0900 -
0900 VL WX, 1000 RU WX, 1020 MASS BRIEF => 0900 1000
0900 VL 1000 RU 1020 BRIEF 1155 STEP => 0900 1000
0900 VL BRIEF 1020 1000 RU BRIEF 1120 => 0900 1000
IN TIME VL 0900 BRIEF 1020 RU 1000 BRIEF 1120 => 0900 1000
IN TIME VL 0900, RU 1000, ALL BRIEF 1120 => 0900 1000
RU IN TIME 1000, VL IN TIME 0900, MASS BRIEF 1120 => 0900 1000
RU 1000 VL 0900 => 0900 1000
1000 RU, 0900 VL => 0900 1000
VL IN TIME 1000, RU IN TIME 0900 => 1000 0900
VL 1000 RU 0900 => 1000 0900
VL IN TIME 0900 RU IN TIME 0930 VL BRIEF 1020 RU BRIEF 1050 => 0900 0930
VL AND RU IN BY 0900 => 0900 0900
VL AND RU 0900, BRIEF 1020 => 0900 0900
VL/RU REPORT 0900 STEP 1155 => 0900 0900
VL/RU: 0900 => 0900 0900
0900: VL/RU => 0900 0900
VL IN TIME 0900 (RU TBC) => 0900 - n
VL TBC, RU TBC => - - n
VL IN TIME 0900 RU IN TIME 1000? => 0900 1000
VL IN TIME 0900?? => 0900 -
ALL IN 0900 EXCEPT RU 1000 => 0900 1000
ALL IN 0900 EXCEPT RU AT 1000 => 0900 1000
ALL IN TIME 0900, RU 1000 => 0900 1000
ALL IN TIME 0900 BUT RU 1000 => 0900 1000
EVERYONE 0900, RU 1000 => 0900 1000
IN TIME 0900 (RU: 1000) => 0900 1000
IN TIME 0900, RU TO BE IN AT 1000 => 0900 1000
IN TIME 0900, RU ONLY 1000 => 0900 1000
IN TIME 0900 LESS RU => 0900 -
IN TIME 0900 (LESS RU) => 0900 -
IN TIME 0900 EXCEPT VL WHO REPORT 0830 => 0830 0900
VL IN TIME 0900 REMAINDER 1000 => 0900 1000
VL IN TIME 0900 THE REST 1000 => 0900 1000
VL IN TIME 0900 (WAS 0830) RU IN TIME 1000 (WAS 0930) => 0900 1000
VL WAS 0800 NOW 0900 => 0900 -
IN TIME WAS 0800 NOW 0900 => 0900 0900
VL IN TIME 0800 NOW 0900 => 0800 - ?
VL IN TIME CHANGED FROM 0800 TO 0900 => 0900 -
VL SIM 0800 RU SIM 0900 => 0800 0900
VL OFF SIM 0800, IN TIME 1000 => 1000 - ?
VL IN TIME 1000 AFTER SIM 0800 => 1000 - ?
VL MEDICAL 0830 IN TIME 1000 => 1000 - ?
IN TIME\nVL - 0900\nRU - 1000\nBRIEF - 1120 => 0900 1000
IN TIMES\n0900 VL\n1000 RU => 0900 1000
VL\nIN TIME 0900\nBRIEF 1020\nRU\nIN TIME 1000\nBRIEF 1120 => 0900 1000
VL 0900 BRIEF 1020\nRU 1000 BRIEF 1120 => 0900 1000
VL REPORT 0900 BRIEF 1020\nRU REPORT 1000 BRIEF 1120 => 0900 1000
REPORT 0900\nBRIEF 1020\nSTEP 1155\nT/O 1240 => 0900 0900
0900 REPORT\n1020 BRIEF\n1155 STEP => 0900 0900
0900 VL REPORT\n1000 RU REPORT\n1120 BRIEF => 0900 1000
VL T/O 1240 IN 0900\nRU T/O 1340 IN 1000 => 0900 1000
T/O 1240\nBRIEF 1020\nIN TIME 0900 => 0900 0900
VL IN TIME 0900 RU IN TIME 1000\nWX/NOTAMS => 0900 1000
IN TIME 0900\nVL\nRU => 0900 0900
0900\nVL IN TIME\nRU IN TIME => 0900 - n
@VL=12:40,RU=13:40,TG=14:40
VL IN TIME 0900, RU AND TG 1000 => 0900 1000 1000
VL RU 0900 TG 1100 => 0900 0900 1100
0900 VL RU 1100 TG => 0900 0900 1100
VL REPORT 0900 RU REPORT 1000 TG REPORT 1100 => 0900 1000 1100
VL REPORT 0900 BRIEF 1020 RU REPORT 1000 BRIEF 1120 TG REPORT 1100 BRIEF 1220 => 0900 1000 1100
IN TIME 0900 VL, 1000 RU, 1100 TG => 0900 1000 1100
IN TIME 0900 FOR VL, 1000 FOR RU, 1100 FOR TG => 0900 1000 1100
IN TIME 0900 VL IN TIME 1000 RU IN TIME 1100 TG => 0900 1000 1100
0900 IN TIME VL, 1000 IN TIME RU, 1100 IN TIME TG => 0900 1000 1100
VL IN TIME 0900, OTHERS 1000 => 0900 1000 1000
ALL IN TIME 0900 EXCEPT TG 1100 => 0900 0900 1100
IN TIME 0900, TG 1100, BRIEF 1220 => 0900 0900 1100
VL 0900 RU 1000 TG TBC => 0900 1000 - n
VL IN TIME 0900 RU 1000 BRIEF WITH TG 1120 => 0900 1000 1000
VL 0900 TG 1100 => 0900 - 1100
VL/RU/TG 0900/1000/1100 => 0900 1000 1100
VL T/O 1240 RU T/O 1340 TG T/O 1440 IN TIME 0900 => 0900 0900 0900
0900 VL, 1000 RU, 1100 TG\nMASS BRIEF 1130 => 0900 1000 1100
@VL1=12:40,VL2=13:40
VL1 REPORT 0900 VL2 REPORT 1000 => 0900 1000
0900 VL1, 1000 VL2 => 0900 1000
VL1 IN TIME 0900 BRIEF 1020 VL2 IN TIME 1000 BRIEF 1120 => 0900 1000
VL1/VL2 0900/1000 => 0900 1000
VL1 0900/VL2 1000 => 0900 1000
IN TIME 0900 FOR VL1 AND VL2 => 0900 0900
@VIPER 1=12:40,COBRA 3=13:40
VIPER 1 IN TIME 0900 COBRA 3 IN TIME 1000 => 0900 1000
VIPER 1 0900 COBRA 3 1000 BRIEF 1120 => 0900 1000
IN TIME 0900 VIPER 1, 1000 COBRA 3 => 0900 1000
@101=12:40,202=13:40
101 0900 202 1000 => 0900 1000
101 IN TIME 0900, 202 IN TIME 1000 => 0900 1000
@VL=00:30,RU=01:30
VL REPORT 2100 BRIEF 2210 RU REPORT 2200 BRIEF 2310 => p2100 p2200
VL 2100 BRIEF 2210 STEP 2345 RU 2200 BRIEF 2310 STEP 0045 => p2100 p2200
2100 VL, 2200 RU, 2230 BRIEF => p2100 p2200
IN TIME 2100 BRIEF 2210 T/O 0030 => p2100 p2100
T/O 0030 BRIEF 2210 REPORT 2100 => p2100 p2100
VL T/O 0030 IN TIME 2100, RU T/O 0130 IN TIME 2200 => p2100 p2200
REPORT 2100. BRIEF 2210. STEP 2345. => p2100 p2100
@VL=02:00,RU=03:00
VL IN TIME 2230 RU IN TIME 2330 => p2230 p2330
VL IN TIME 0000 BRIEF 0040 => 0000 -
2300 VL, 0000 RU => p2300 0000
@VL=23:00,RU=23:50
VL 1930 RU 2020 BRIEF 2130 => 1930 2020
@VL=12:40, RU=13:40
VL IN TIME 0900,RU IN TIME 1000,MASS BRIEF 1020 => 0900 1000
VL IN TIME 0900H. RU IN TIME 1000H. BRIEF 1120H. STEP 1255H. => 0900 1000
VL in time: 0900h (brief 1020h); RU in time: 1000h (brief 1120h) => 0900 1000
VL: IN TIME 0900 | RU: IN TIME 1000 => 0900 1000
VL..0900 RU..1000 => 0900 1000
VL 0900.RU 1000 => 0900 1000
VL 0900hrs RU 1000hrs => 0900 1000
VL 0900L RU 1000L => 0900 1000
VL (0900H), RU (1000H), BRIEF (1020H) => 0900 1000
*VL* 0900 *RU* 1000 => 0900 1000
1. VL 0900 2. RU 1000 => 0900 1000
1) VL 0900 2) RU 1000 => 0900 1000
A. VL 0900 B. RU 1000 => 0900 1000
VL IN TIME - 0900 / RU IN TIME - 1000 / BRIEF - 1120 => 0900 1000
IN TIME VL-0900/RU-1000 => 0900 1000
IN TIME FOR VL AND RU IS 0900 => 0900 0900
IN TIME FOR VL AND RU: 0900. BRIEF: 1020. => 0900 0900
IN TIME FOR TODAY 0900 => 0900 0900
IN TIME TOMORROW 0900 => 0900 0900
IN TIME TODAY: VL 0900, RU 1000 => 0900 1000
TODAY'S IN TIME: 0900H => 0900 0900
REVISED IN TIME 0900 => 0900 0900
NEW IN TIME VL 0900 => 0900 -
IN TIME AMENDED VL 0900 RU 1000 => 0900 1000
VL IN TIME CHANGED TO 0900 => 0900 -
VL IN TIME IS NOW 0900 => 0900 -
VL IN TIME BROUGHT FORWARD TO 0800 => 0800 -
VL IN TIME DELAYED TO 1000 => 1000 -
VL IN TIME 1000 (DELAYED FROM 0900) => 1000 -
VL IN TIME 1000 INSTEAD OF 0900 => 1000 -
RU IN TIME DELAYED TO 1000, VL REMAINS 0900 => 0900 1000
VL REMAINS 0900, RU NOW 1000 => 0900 1000
VL AS PER 0900, RU 1000 => 0900 1000
VL IN TIME 0900 TO SET UP BRIEF, RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 (WX/NOTAMS/FUEL), RU IN TIME 1000 (CATERING) => 0900 1000
VL IN TIME 0900 - WX, RU IN TIME 1000 - FUEL => 0900 1000
VL IN TIME 0900 FOR SIM, RU IN TIME 1000 FOR GYM => 0900 1000
VL TO DO WX AT 0900, RU TO COLLECT NVG AT 1000 => 0900 1000
VL WX 0900, RU NOTAMS 1000, BRIEF 1120 => 0900 1000
WX: VL 0900. NOTAMS: RU 1000. => 0900 1000
IN TIME 0900 VL (WX) RU (NOTAMS) => 0900 0900
0900 VL WX RU NOTAMS => 0900 0900
IN TIME 0900. VL WX. RU NOTAMS. => 0900 0900
IN TIME 0900. VL TO DO WX. RU TO DO NOTAMS. => 0900 0900
IN TIME 0900 BRIEF (VL) 1020 STEP (RU) 1255 => 0900 0900
ALL IN BY 0900. RU TO JOIN VL BRIEF 1020 => 0900 0900
VL IN TIME 0900. RU TO JOIN VL BRIEF 1020 => 0900 0900
VL CREW 1 0900, VL CREW 2 0930 => 0900 -
VL CAPT 0900 VL WSO 0930 => 0900 -
VL IN TIME 0900 WSO 0930 => 0900 - ?
VL IN TIME BETWEEN 0900 AND 0930, RU IN TIME BETWEEN 1000 AND 1030 => 0900 1000
VL 0900-0930 RU 1000-1030 => 0900 1000
VL 0900 TO 0930, RU 1000 TO 1030 => 0900 1000
IN TIME VL 0900-0930, RU 1000-1030, BRIEF 1120-1150 => 0900 1000
VL IN TIME 0900 OR 0930 => 0900 -
VL & RU IN TIME 0900 & 1000 => 0900 1000
VL AND RU REPORT AT 0900 AND 1000 => 0900 1000
VL AND RU REPORT AT 0900 AND BRIEF AT 1020 => 0900 0900
IN TIME & BRIEF 0900 & 1020 => 0900 0900
IN TIME AND BRIEF AT 0900 => 0900 0900
IN/BRIEF 0900/1020 => 0900 0900
IN/BRIEF/STEP/T/O 0900/1020/1155/1240 => 0900 0900
VL IN/BRIEF 0900/1020, RU IN/BRIEF 1000/1120 => 0900 1000
0900 IN 1020 BRIEF 1155 STEP 1240 T/O 1400 LAND 1500 DEBRIEF => 0900 0900
IN 0900 BRIEF 1020 STEP 1155 TAXI 1220 T/O 1240 LAND 1400 => 0900 0900
IN TIME 0900 / WX 0930 / BRIEF 1020 / STEP 1155 => 0900 0900
0900 IN TIME, 0930 WX, 1020 BRIEF, 1155 STEP => 0900 0900
T/O 1240 LAND 1400 IN TIME 0900 => 0900 0900
T/O VL 1240 RU 1340 IN TIME VL 0900 RU 1000 => 0900 1000
T/O VL 1240 RU 1340, IN TIME VL 0900 RU 1000 => 0900 1000
BRIEF VL 1020 RU 1120, IN VL 0900 RU 1000 => 0900 1000
IN TIME VL 0900 RU 1000 BRIEF VL 1020 RU 1120 => 0900 1000
IN TIME VL 0900 RU 1000, T/O VL 1240 RU 1340 => 0900 1000
VL T/O 1240, RU T/O 1340, IN TIME 0900 => 0900 0900
VL T/O 1240. RU T/O 1340. VL IN 0900. RU IN 1000. => 0900 1000
MASS BRIEF 1020, VL IN TIME 0900, RU IN TIME 0930, STEP AS BRIEFED => 0900 0930
WX BRIEF 0930 MASS BRIEF 1020 IN TIME 0900 => 0900 0900
BRIEF 1020 LED BY VL => - -
BRIEF 1020 (VL TO LEAD) => - -
STEP 1155 VL FIRST THEN RU => - -
BRIEF 1020 AT OPS THEN STEP 1155 => - -
T/O 1240, RECOVER 1400 => - -
MASS BRIEF 1020 IN MAIN AUDITORIUM, DRESS NO 4 => - -
@VL=12:40,RU=13:40,TG=14:40
VL IN TIME 0900, RU IN TIME 1000, TG IN TIME 1100, MASS BRIEF 1130 => 0900 1000 1100
VL IN 0900 | RU IN 1000 | TG IN 1100 => 0900 1000 1100
VL AND RU IN TIME 0900 TG IN TIME 1100 BRIEF 1220 => 0900 0900 1100
VL IN TIME 0900 AND RU AND TG IN TIME 1000 => 0900 1000 1000
VL IN TIME 0900, RU AND TG IN TIME 1000, MASS BRIEF 1130 => 0900 1000 1000
IN TIME 0900 EXCEPT RU AND TG 1000 => 0900 1000 1000
ALL 0900 EXCEPT TG => 0900 0900 -
VL REPORT 0900 BRIEF 1020, RU REPORT 1000 BRIEF 1120, TG REPORT 1100 BRIEF 1220 => 0900 1000 1100
VL 0900 BRIEF 1020 STEP 1155 RU 1000 BRIEF 1120 STEP 1255 TG 1100 BRIEF 1220 STEP 1355 => 0900 1000 1100
0900 VL 1020 BRIEF 1000 RU 1120 BRIEF 1100 TG 1220 BRIEF => 0900 1000 1100
IN TIME VL 0900 RU 1000 TG 1100 BRIEF VL 1020 RU 1120 TG 1220 => 0900 1000 1100
VL T/O 1240 IN 0900. RU T/O 1340 IN 1000. TG T/O 1440 IN 1100. => 0900 1000 1100
VL IN TIME 0900 WITH TG, RU IN TIME 1000 => 0900 1000 0900
VL/TG 0900, RU 1000 => 0900 1000 0900
VL IN TIME 0900 RU TBC TG 1100 BRIEF 1220 => 0900 - 1100 n
TG IN TIME 1100 RU IN TIME 1000 VL IN TIME 0900 => 0900 1000 1100
@VL=09:00,RU=20:00
VL IN TIME 0600 RU IN TIME 1700 => 0600 1700
VL 0600 BRIEF 0640 RU 1700 BRIEF 1740 => 0600 1700
VL REPORT 0600 STEP 0820, RU REPORT 1700 STEP 1920 => 0600 1700
0600 VL, 0640 BRIEF, 1700 RU, 1740 BRIEF => 0600 1700
VL IN TIME 0600 T/O 0900 RU IN TIME 1700 T/O 2000 => 0600 1700
@VL=22:00,RU=02:00
VL IN TIME 1900 BRIEF 1940 RU IN TIME 2300 BRIEF 2340 => 1900 p2300
VL 1900 RU 2300 => 1900 p2300
2300 RU, 1900 VL => 1900 p2300
VL REPORT 1900 STEP 2115 T/O 2200, RU REPORT 2300 STEP 0115 T/O 0200 => 1900 p2300
RU REPORT 2300 T/O 0200 VL REPORT 1900 T/O 2200 => 1900 p2300
@IN1=12:40,OUT2=13:40
IN1 IN TIME 0900 OUT2 IN TIME 1000 => 0900 1000
IN1 0900 OUT2 1000 => 0900 1000
@STEP=12:40,RU=13:40
STEP IN TIME 0900 RU IN TIME 1000 => 0900 1000
@WX=12:40,TO=13:40
WX IN TIME 0900, TO IN TIME 1000 => 0900 1000
@VIPER=12:40,VIPERS=13:40
VIPER 0900 VIPERS 1000 => 0900 1000
@EAGLE 1=12:40,EAGLE 2=13:40
EAGLE 1 REPORT 0900 STEP 1155 EAGLE 2 REPORT 1000 STEP 1255 => 0900 1000
0900 EAGLE 1 / 1000 EAGLE 2 / 1120 MASS BRIEF => 0900 1000
EAGLE 1 AND 2 IN TIME 0900 => 0900 0900
@VL=12:40, RU=13:40
VL IN TIME 0900 AND RU IN TIME 1000, BRIEF 1120 IN BRIEFING ROOM 2 => 0900 1000
RU IN TIME 1000, VL IN TIME 0900. => 0900 1000
0900: VL IN TIME, WX, NOTAMS. 1000: RU IN TIME, FUEL. 1120: MASS BRIEF. => 0900 1000
0900H - VL IN TIME; 1000H - RU IN TIME; 1120H - MASS BRIEF; 1240H - T/O => 0900 1000
0900 VL IN / 1000 RU IN / 1120 BRIEF / 1240 T/O => 0900 1000
VL TO REPORT AT 0900, RU TO REPORT AT 1000 => 0900 1000
VL REPORTS 0900. RU REPORTS 1000. BRIEF STARTS 1120. => 0900 1000
VL REPORTING 0900 RU REPORTING 1000 => 0900 1000
VL SHOWTIME 0900 RU SHOWTIME 1000 => 0900 1000
VL SHOW 0900/BRIEF 1020/STEP 1155 => 0900 -
EVERYONE IN BY 0900 => 0900 0900
IN TIME 0900 SHARP => 0900 0900
IN TIME 0900 (NO LATER) => 0900 0900
IN TIME 0900 UNLESS OTHERWISE STATED => 0900 0900
IN TIME 0900 FOR ALL CREWS => 0900 0900
ALL CREWS 0900 => 0900 0900
BOTH FORMATIONS 0900 => 0900 0900
BOTH FMNS IN TIME 0900, BRIEF 1020 => 0900 0900
VL AT 0900, RU AT 1000, BRIEF AT 1120 => 0900 1000
VL AT 0900 BRIEF AT 1020 RU AT 1000 BRIEF AT 1120 => 0900 1000
AT 0900 VL, AT 1000 RU => 0900 1000
AT 0900 VL IN TIME, AT 1020 BRIEF => 0900 -
BY 0900 VL, BY 1000 RU => 0900 1000
VL CREW IN BY 0900. RU CREW IN BY 1000. => 0900 1000
VL PILOTS 0900, RU PILOTS 1000 => 0900 1000
VL AND RU PILOTS 0900 => 0900 0900
VL LEAD 0900 VL WINGMAN 0930 RU LEAD 1000 => 0900 1000
IN TIME: 0900 VL, 1000 RU. BRIEF: 1020 VL, 1120 RU. => 0900 1000
IN TIME: VL 0900, RU 1000. BRIEF: VL 1020, RU 1120. STEP: VL 1155, RU 1255. => 0900 1000
IN TIME - VL 0900 RU 1000 BRIEF - VL 1020 RU 1120 => 0900 1000
VL - IN 0900 BRIEF 1020 STEP 1155; RU - IN 1000 BRIEF 1120 STEP 1255 => 0900 1000
VL (IN 0900 BRIEF 1020) RU (IN 1000 BRIEF 1120) => 0900 1000
VL [0900 / 1020 BRIEF] RU [1000 / 1120 BRIEF] => 0900 1000
VL 0900 IN, 1020 BRIEF, RU 1000 IN, 1120 BRIEF => 0900 1000
VL 0900 1020 BRIEF, RU 1000 1120 BRIEF => 0900 1000
0900 VL IN, 1020 VL BRIEF, 1000 RU IN, 1120 RU BRIEF => 0900 1000
0900 VL IN 1000 RU IN 1020 VL BRIEF 1120 RU BRIEF => 0900 1000
0900 IN TIME VL\n1000 IN TIME RU\n1020 BRIEF VL\n1120 BRIEF RU => 0900 1000
IN TIME\n0900 VL\n1000 RU => 0900 1000
IN TIME\nVL 0900\nRU 1000\nBRIEF\nVL 1020\nRU 1120 => 0900 1000
VL\n0900 IN TIME\n1020 BRIEF\nRU\n1000 IN TIME\n1120 BRIEF => 0900 1000
VL 0900\nRU 1000\nMASS BRIEF 1120\nSTEP 1155 => 0900 1000
ALL IN TIME 0900, RU IN TIME 1000 => 0900 1000
IN TIME 0900 BUT RU 1000 => 0900 1000
VL ONLY IN TIME 0900 => 0900 -
IN TIME 0900 EXCL RU => 0900 -
IN TIME 0900 EXCEPT RU WHO REPORT 1000 => 0900 1000
IN TIME 0900 WITH EXCEPTION OF RU => 0900 -
RU IN TIME 1000, REST 0900 => 0900 1000
RU 1000, OTHERS 0900 => 0900 1000
VL IN TIME 0900 (WAS 0800) RU IN TIME 1000 (WAS 0930) => 0900 1000
VL IN TIME NOW 0900 NOT 0800 => 0900 -
IN TIME 0900 (PREVIOUSLY 1000) => 0900 0900
VL IN TIME 0900 RM 204, RU IN TIME 1000 RM 101 => 0900 1000
VL IN TIME 0900 BLDG 212 BRIEF 1020 => 0900 -
IN TIME 0900, CALL 1234 IF LATE => 0900 0900
IN TIME 0900 QNH 1013 => 0900 0900
VL 4-SHIP IN TIME 0900 RU 2-SHIP IN TIME 1000 => 0900 1000
VL X4 0900, RU X2 1000 => 0900 1000
VL TAIL 501 IN TIME 0900 => 0900 -
IN TIME 0900 24 DEC, BRIEF 1020 => 0900 0900
@VL=00:30,RU=01:30
VL IN TIME 2130 RU IN TIME 2230 => p2130 p2230
VL 2130 BRIEF 2210 RU 2230 BRIEF 2310 => p2130 p2230
VL REPORT 2130 STEP 2345 RU REPORT 2230 STEP 0045 => p2130 p2230
2130 VL, 2230 RU, 2300 MASS BRIEF => p2130 p2230
IN TIME 2130, MASS BRIEF 2210, STEP 2345, T/O 0030 => p2130 p2130
@VL=12:40,RU=13:40,TG=14:40
VL/RU IN TIME 0900 BRIEF 1020 TG IN TIME 1100 BRIEF 1220 => 0900 0900 1100
VL/RU 0900 TG 1100 BRIEF 1220 => 0900 0900 1100
VL, RU & TG IN TIME 0900 => 0900 0900 0900
VL 0900 RU 1000 TG 1100 BRIEF 1130 STEP 1155 => 0900 1000 1100
0900 VL 1000 RU 1100 TG 1130 BRIEF 1155 STEP => 0900 1000 1100
0900 VL WX 1000 RU FUEL 1100 TG NVG => 0900 1000 1100
TG 1100, REST 0900 => 0900 0900 1100
IN TIME 0900, TG 1100, BRIEF 1130 => 0900 0900 1100
VL TO REPORT 0900 WITH RU, TG TO REPORT 1100 => 0900 0900 1100
REPORT 0900 VL, REPORT 1000 RU, REPORT 1100 TG => 0900 1000 1100
VL IN 0900 BRIEF 1020 RU IN 1000 BRIEF 1120 TG IN 1100 BRIEF 1220 => 0900 1000 1100
@VL=12:40,RU=13:40
MASS BRIEF AT 1020, STEP AT 1155 => - -
VL BRIEF 1020, RU BRIEF 1120 => - -
1020 VL BRIEF, 1120 RU BRIEF => - -
STEP 1155 / T/O 1240 => - -
VL STEP 1155 T/O 1240 RU STEP 1255 T/O 1340 => - -`
/* the plan's section 16: the safe side, and what is no whole wave's in-time */
const CHOOSING = String.raw`
IN TIME 0900 VL SIM 1020 => 0900 - ?
IN TIME 0900 VL WX BY 0930 => 0900 - ?
0900H IN TIME VL + WX/NOTAMS BY 0930H => 0900 - ?
REPORT 0900 VL SIM 1020 => 0900 - ?
IN TIME 0900 VL GYM 1100 => 0900 - ?
IN TIME 0900 VL SET UP BY 0930, IN TIME 1000 RU => 0900 1000
0900 IN TIME VL SIM 1030, 1000 IN TIME RU => 0900 1000
IN TIME 0900 VL IN TIME 1000 RU => 0900 1000
IN TIME 0900, VL 1000 => 1000 0900
IN TIME 0900, VL SIM 1020 => 0900 0900
VL TO DO WX, IN TIME 0900 => 0900 0900
IN TIME 0900, RU SIM 1000 => 0900 0900
0900 VL, RU 1000 => 0900 1000
VL IN TIME 0830, ALL IN TIME 0900 => 0830 0900
VL IN TIME 0830. IN TIME 0900. => 0830 0900
VL IN TIME 0830, IN TIME 0900 => 0830 0900
VL IN TIME 0830, WAVE IN TIME 0900 => 0830 0900
VL IN TIME 0830. EVERYBODY IN TIME 0900. => 0830 0900
VL 0830, IN TIME 0900 => 0830 0900
VL IN TIME 0830; CREWS IN TIME 0900 => 0830 0900
VL IN TIME 0830, ALL REPORT 0900 => 0830 0900
VL IN TIME 0830 AND ALL IN TIME 0900 => 0830 0900
0830H: VL WX/NOTAMS, 0900H: ALL IN TIME, 1020H: MASS BRIEF => 0830 0900
RU IN TIME 1000, IN TIME 0900 => 0900 1000
IN TIME 0900 VL; EVERYONE 0930 => 0900 0930
IN TIME 0900 VL. WAVE IN TIME 0930 => 0900 0930
VL IN TIME 0900, RALLY 0930 => 0900 - ?
0900 VL, RALLY 0930 => 0900 - ?
VL IN TIME 0900. REPORT TO OPS 0930 => 0900 - ?
VL 0900, REPORT AT OPS BY 0930 => 0900 - ?
VL IN TIME 0900, SHOW 0930 => 0900 - ?
VL IN TIME 0900, 0930 SHOW AT MESS => 0900 - ?
VL IN TIME 0900. IN BY 0930 => 0900 - ?
VL IN TIME 0900, PLS BE IN BY 0930 => 0900 - ?
VL IN TIME 0900, IN TIME FOR SIM 0930 => 0900 - ?
VL IN TIME 0900, IN TIME 0930 FOR SIM => 0900 - ?
VL IN TIME 0900. SIM IN TIME 0930 => 0900 - ?
VL 0800 SIM, IN TIME 1000 => 1000 - ?
VL 1240, IN TIME 0900 => 0900 - ?
VL 1 IN TIME 0800, VL 2 IN TIME 0900 => 0800 - ?
VL 1 & 2 IN TIME 0800, VL 3 & 4 IN TIME 0900 => 0800 - ?
VL 1-2 IN TIME 0800. VL 3-4 IN TIME 0900 => 0800 - ?
VL IN TIME 0900, VL LEAD IN TIME 0930 => 0900 - ?
VL IN TIME 0900, SIM FOR ALL 1000 => 0900 - ?
VL IN TIME 0900, LATEST IN TIME 0930 => 0900 - ?
VL IN TIME 0900. SPARE IN TIME 0930 => 0900 - ?
VL/RU IN TIME 0900, RALLY 0930 => 0900 0900
@VL=12:40,RU=13:40,TG=14:40
VL IN TIME 0900 RU IN TIME 1000, RALLY 1030 => 0900 1000 - ?
VL/RU IN TIME 0900, REPORT TO OPS 0930 => 0900 0900 - ?
VL/RU IN TIME 0900, ALL IN TIME 1000 => 0900 0900 1000
VL IN TIME 0900 RU IN TIME 1000, IN TIME 1100 => 0900 1000 1100
@VL=12:40,RU=13:40
IN TIME 0900, VL BRIEF 1020, IN TIME 1000 => 0900 0900
VL IN TIME 1 HR BEFORE 1020 BRIEF => - - n
IN TIME 1HR PRIOR 1020H BRIEF => - - n
VL IN TIME BY 1020 BRIEF => - - n
VL IN TIME TBC, 1020 MASS BRIEF, RU IN TIME 1000 => - 1000 n
RU IN TIME LATER 1020H MASS BRIEF => - - n
VL IN TIME 1 HR BEFORE 1240 T/O => - - n
VL (4) IN TIME 0900 - RU (4) IN TIME 1000 => 0900 1000
VL (4) 0900 RU (2) 1000 => 0900 1000
VL (4) IN TIME 0900 => 0900 -
VL (2) => - - n
IN TIME (10) => - - n`
/* the blind read's lines and the redesign's, read right */
const BLIND = String.raw`
RU IN TIME 1000 => - 1000
VL & RU IN TIME 0900 => 0900 0900
VL AND RU 0900 => 0900 0900
VL IN TIME 0900 / RU IN TIME 1000 => 0900 1000
VL 0900H, RU 1000H => 0900 1000
VL - 0900, RU - 1000 => 0900 1000
0900 - VL, 1000 - RU => 0900 1000
0900H VL / 1000H RU => 0900 1000
0900H: VL IN TIME / 1000H: RU IN TIME => 0900 1000
IN TIMES: VL 0900 RU 1000 => 0900 1000
IN-TIMES VL 0900 / RU 1000 => 0900 1000
INTIME 0900 VL, 1000 RU => 0900 1000
VL TO REPORT BY 0900, RU BY 1000 => 0900 1000
ALL CREW IN BY 0900 => 0900 0900
ALL IN TIME 0900 EXCEPT RU 1000 => 0900 1000
WAVE 1 IN TIME 0900, RU IN TIME 1000 => 0900 1000
0900H: FIRST WAVE IN TIME + WX/NOTAMS => 0900 0900
0900H: VL IN TIME, 1020H: MASS BRIEF, 1155H: STEP => 0900 -
0900H IN TIME, 1020H BRIEF, 1155H STEP, 1240H T/O => 0900 0900
IN TIME 0900, BRIEF 1020, STEP 1155, T/O 1240 => 0900 0900
VL IN TIME 0900 / BRIEF 1020 / STEP 1155 => 0900 -
VL IN TIME 0900 (BRIEF 1020) RU IN TIME 1000 (BRIEF 1120) => 0900 1000
VL: IN TIME 0900, BRIEF 1020; RU: IN TIME 1000, BRIEF 1120 => 0900 1000
VL IN TIME 0900. RU IN TIME 1000. MASS BRIEF 1030. => 0900 1000
MASS BRIEF 1030 ALL IN BY 0900 => 0900 0900
MASS BRIEF 1030, VL IN TIME 0900, RU IN TIME 0930 => 0900 0930
RU IN TIME 1000, VL IN TIME 0900 => 0900 1000
RU 1000 / VL 0900 => 0900 1000
RU 1000, 0900 VL => 0900 1000
VL IN TIME 0900 SIM 1000 => 0900 - ?
DOORS OPEN 0800, VL IN TIME 0900 => 0900 - ?
VL IN TIME 0900 WX NOTAMS BY 0930 => 0900 - ?
VL IN TIME 0900 TO SET UP 1030 MASS BRIEF => 0900 -
VL IN 0900 TO DO WX, RU IN 1000 => 0900 1000
VL IN TIME 0900 (WX/NOTAMS), RU IN TIME 1000 (BIRDS) => 0900 1000
VL IN TIME NOW 0900 (WAS 1000) => 0900 -
VL IN TIME (WAS 1000) 0900 => 0900 -
VL TBC, RU 1000 => - 1000 n
0900L VL 1000L RU => 0900 1000
VL IN TIME 0900-0930, RU IN TIME 1000-1030 => 0900 1000
VL 0900-1000 RU 1000-1100 => 0900 1000
VL IN TIME 0900 HRS. RU IN TIME 1000 HRS. => 0900 1000
IN TIME 0900 HRS FOR VL, 1000 HRS FOR RU => 0900 1000
0900 FOR VL AND 1000 FOR RU => 0900 1000
IN TIME IS 0900 FOR VL AND 1000 FOR RU => 0900 1000
EVERYONE IN TIME 0900, VL IN TIME 0830 => 0830 0900
EVERYONE 0900, VL 0830 => 0830 0900
0900 ALL, 0830 VL => 0830 0900
0900 IN TIME; VL 0830 => 0830 0900
WAVE IN TIME 0900 VL IN TIME 0830 => 0830 0900
VL 0830, REST 0900 => 0830 0900
VL IN TIME 0830, THE REST 0900 => 0830 0900
VL WX 0830, RU 1000 => 0830 1000
VL IN TIME 0830 FOR WX. RU IN TIME 0930. => 0830 0930
VL CREW IN TIME 0900, RU CREW IN TIME 1000 => 0900 1000
VL 2 SHIP 0900, RU 2 SHIP 1000 => 0900 1000
VL (4) 0900 RU (2) 1000 => 0900 1000
VL 1 & 2 IN TIME 0800, VL 3 & 4 IN TIME 0900 => 0800 - ?
VL 1 & 2 0800, RU 1000 => 0800 1000
T/O 1240, IN TIME 0900 => 0900 0900
VL 0900 T/O 1240 RU 1000 T/O 1340 => 0900 1000
0900 VL - 1240 T/O, 1000 RU - 1340 T/O => 0900 1000
STEP 1155 BRIEF 1020 IN TIME 0900 VL => 0900 -
VL BRIEF 1020 IN TIME 0900, RU BRIEF 1120 IN TIME 1000 => 0900 1000
VL 0900/1020/1155 RU 1000/1120/1255 => 0900 1000
VL IN TIME/BRIEF 0900 => 0900 -
VL SHOW 0900, RU SHOW 1000 => 0900 1000
IN TIMES:\nVL 0900\nRU 1000 => 0900 1000
0900 IN TIME\nBRIEF 1020\nSTEP 1155 => 0900 0900
VL IN TIME 0900\nWX/NOTAMS\nRU IN TIME 1000\nBIRDS => 0900 1000
0830H: ALL IN TIME + WX/NOTAMS, 0900H: MASS BRIEF, 1020H: VL BRIEF, 1120H: RU BRIEF => 0830 0830
0830 VL WX, 0900 ALL, 1000 MASS BRIEF => 0830 0900
IN TIME 0900. MASS BRIEF 0930. VL STEP 1155. RU STEP 1255. => 0900 0900
VL IN TIME 0900 BRIEF 1020 STEP 1155 T/O 1240 LAND 1400 => 0900 -
VL 0900 LAND 1400 RU 1000 LAND 1500 => 0900 1000
VL IN TIME 0900, T/O 1240, LAND 1400. RU IN TIME 1000, T/O 1340, LAND 1500. => 0900 1000
VL 0900 IN 1020 BRIEF 1155 STEP RU 1000 IN 1120 BRIEF 1255 STEP => 0900 1000
0900 IN / 1020 BRIEF / 1155 STEP / 1240 T/O - VL => 0900 - ?
VL 0900 PREPARE BRIEF, RU 1000 => 0900 1000
0900 VL 1000 RU BRIEF 1130 => 0900 1000
VL 0900 BRIEF 1020 IN RM 2, RU 1000 BRIEF 1120 IN RM 3 => 0900 1000
MASS BRIEF 1030 IN MAIN HALL, VL IN TIME 0900 => 0900 -
MASS BRIEF 1030 IN MAIN HALL. VL 0900. RU 0930. => 0900 0930
1. VL IN TIME 0900 2. RU IN TIME 1000 => 0900 1000
FRI 25 DEC: VL 0900, RU 1000 => 0900 1000
VL IN TIME 0900 AT BLDG 212, RU IN TIME 1000 AT BLDG 101 => 0900 1000
vl in time 0900, ru in time 1000 => 0900 1000
VL IM TIME 0900 RU IN TIME 1000 => 0900 1000
VL IN TIME 1000 (MIN REST), RU 0930 => 1000 0930
VL IN TIME 1000 DUE CREW REST, RU IN TIME 0900 => 1000 0900
@VL=02:00,RU=03:00
VL IN TIME 2230, RU IN TIME 2330 => p2230 p2330
IN TIME 2230 BRIEF 2350 STEP 0115 => p2230 p2230
VL 2230 BRIEF 2350 RU 2330 BRIEF 0050 => p2230 p2330
VL IN TIME 2330, MASS BRIEF 0030, RU IN TIME 0000 => p2330 0000
MASS BRIEF 0030, VL 2330, RU 0000 => p2330 0000
VL T/O 0200 IN TIME 2230, RU T/O 0300 IN TIME 2330 => p2230 p2330
@VL=12:40,RU=13:40,TG=14:10
VL 0900 RU 1000 TG 1030 => 0900 1000 1030
VL/RU 0900, TG 1030 => 0900 0900 1030
0900 VL/RU 1030 TG => 0900 0900 1030
VL 0900, RU & TG 1000 => 0900 1000 1000
IN TIME 0900, TG 1030 => 0900 0900 1030
VL/RU/TG IN TIME 0900/1000/1030 => 0900 1000 1030
VL 0900 BRIEF 1020 RU 1000 BRIEF 1120 TG 1030 BRIEF 1150 => 0900 1000 1030
VL IN TIME 0900 RU/TG IN TIME 1000 => 0900 1000 1000
0900 VL, RU 1000, TG 1030 => 0900 1000 1030
ALL 0900 LESS TG 1030 => 0900 0900 1030
@VL=12:40,RU=13:40
VL IN TIME 1 HR BEFORE 1020 BRIEF => - - n
VL IN TIME 3 HRS BEFORE T/O 1240 => - - n
1000 RU VL 0900 => 0900 1000
0900 VL RU 1000 => 0900 1000
RU 1000 0900 VL => 0900 1000
RU IN TIME 1000 0900 VL IN TIME => 0900 1000
VL 0900 1240 1400 RU 1000 1340 1500 => 0900 1000
0900 1240 1400 VL 1000 1340 1500 RU => 0900 1000
VL 0900, 1020, 1155. RU 1000, 1120, 1255. => 0900 1000
RU 1000, 1120, 1255. VL 0900, 1020, 1155. => 0900 1000
0900 VL 1000 RU, BRIEF TOGETHER => 0900 1000
VL 0900 BREAKFAST BRIEF 1020 => 0900 -
VL NOT LATER THAN 0900 => 0900 -
VL NOT 1000 BUT 0900 => 0900 - ?
RU NOT 0900 BUT 1000 => - 1000
VL IN TIME 1000 (12H REST), RU 0930 => 1000 0930
IN TIME 0900, REST 12HRS FOR VL => 0900 - ?
VL CREW REST UNTIL 0900 => - - n
SIM UNTIL 0900, VL IN TIME 1000 => 1000 -
VL MSN 1021 IN TIME 0900 => 0900 - ?
OPS EXT 1015, VL 0900 RU 0930 => 0900 0930
VL IN TIME 0900 RU 1O00 => 0900 - n
VL 09.00 RU 10.00 => - - n
VL IN TIME 0960 RU IN TIME 1000 => - 1000 n
VL IN TIME 090 BRIEF 1020 => - - n
VL IN TIME 0900 RU 10 => 0900 - n
VL IN TIME 08 30 => - - n
VL 0900 RU 9.30 => 0900 - n
VL 0900 | RU 1000 => 0900 1000
* VL 0900 * RU 1000 => 0900 1000
VL IN_TIME 0900 RU IN_TIME 1000 => 0900 1000
VL IN TIME SAME AS RU 1000 => 1000 1000
VL LEAD 0800 VL WING 0900 RU 1000 => 0800 1000
VL IN TIME 0800 (LEAD), 0900 (WINGMEN) => 0800 - ?
VL 500FT IN TIME 0900 => 0900 -
VL 500FT 0900 => 0900 -
VL BFM 1V1 0900, RU ACT 2V2 1000 => 0900 1000
23/12/26 0900 VL 1000 RU => 0900 1000
VL 5 JAN 0900 => 0900 -
0900 VL (WX) 0930 VL (BIRDS) 1000 RU => 0900 1000
VL IN TIME 0900 IF WX GOOD ELSE 0800 => 0900 - ?
MASS BRIEF FOR VL AND RU 1030, IN TIME 0900 => 0900 0900
VL 0800 BRIEF 0930 STEP 1100 RU 1000 BRIEF 1130 STEP 1300 => 0800 1000
0900 VL + 1000 RU + MASS BRIEF 1030 => 0900 1000
0900 VL + 1000 RU + MASS BRIEF => 0900 1000
VL 0900 WX BRIEF BY RU 1000 => 0900 0900
@VL=09:00,RU=13:40
0600 VL IN TIME, 0720 VL BRIEF, 0900 VL T/O, 1000 RU IN TIME, 1120 RU BRIEF, 1340 RU T/O => 0600 1000
0600 VL, 0720 VL BRIEF, 1000 RU, 1120 RU BRIEF => 0600 1000
VL BRIEF 0720, IN TIME 0600. RU 1000. => 0600 1000
MASS BRIEF 0720, VL 0600, RU 1000 => 0600 1000
VL 0600 BRIEF 0720. RU 1000 BRIEF 1120. => 0600 1000
VL T/O 0900, RU IN BY 1000 => - 1000
VL 0600 T/O 0900 RU 1000 T/O 1340 => 0600 1000
RU 1000 T/O 1340 VL 0600 T/O 0900 => 0600 1000
@VL=12:40,RU=13:40,TG=14:10
RU 1000 VL/TG 0900 => 0900 1000 0900
ALL IN TIME 0900 BAR TG => 0900 0900 -
IN TIME 0900 VL RU 1000 TG 1030 => 0900 1000 1030
VL 0900 RU 1000 WX BRIEF 1030 TG 1015 => 0900 1000 1015
@BAR=12:40,RU=13:40
BAR 0900 RU 1000 => 0900 1000
IN TIME 0900, BAR 0830 => 0830 0900
BAR IN TIME 0900, RU IN TIME 1000 => 0900 1000
BAR/RU IN TIME 0900 => 0900 0900
RU 1000, BAR 0900 => 0900 1000
@REST=12:40,RU=13:40
REST IN TIME 0900 RU IN TIME 1000 => 0900 1000
@VL=12:40,RU=13:40
VL 0830, ALL 0900 => 0830 0900
VL 0830. ALL 0900. => 0830 0900
0830 VL, 0900 ALL => 0830 0900
0830 VL, 0900 EVERYONE => 0830 0900
VL IN TIME 0830, EVERYONE 0900 => 0830 0900
VL IN TIME 0830, ALL IN TIME 0900 => 0830 0900
VL IN TIME 0830, WAVE IN TIME 0900 => 0830 0900
VL IN TIME 0830, EVERYONE ELSE 0900 => 0830 0900
VL IN TIME 0830, EVERYONE ELSE IN TIME 0900 => 0830 0900
VL IN TIME 0830, ALL CREW IN TIME 0900 => 0830 0900
VL IN TIME 0830. IN TIME 0900. => 0830 0900
VL IN TIME 0830 (WX), WAVE 0900 => 0830 0900
0830H: VL WX/NOTAMS, 0900H: ALL IN TIME, 1020H: MASS BRIEF => 0830 0900
0830H: VL WX/NOTAMS, 0900H: IN TIME, 1020H: MASS BRIEF => 0830 0900
VL 0830 WX, IN TIME 0900 => 0830 0900
RU 0830, ALL 0900 => 0900 0830
RU IN TIME 0800, ALL IN TIME 0900 => 0900 0800
RU IN TIME 0800, WAVE 1 IN TIME 0900 => 0900 0800
ALL IN TIME 0900, RU IN TIME 0800 => 0900 0800
IN TIME 0900 BRIEF 1020 VL\nIN TIME 1000 BRIEF 1120 RU => 0900 1000
VL IN 0900 - 1240 T/O => 0900 -
VL IN TIME 0900 - 1240 T/O => 0900 -
VL 0900 TO 1020 WX, 1020 BRIEF => 0900 - ?
VL 0900 -- 1020 BRIEF => 0900 -
VL 0900 -> 1020 BRIEF => 0900 -
VL 0900, 1020 BRIEF => 0900 -
VL 0900 / 1020 BRIEF => 0900 -
VL 0900/BRIEF 1020 => 0900 -
RU 1000 / 0900 VL => 0900 1000
0900 VL/1000 RU => 0900 1000
VL 0900/RU 1000 => 0900 1000
RU IN TIME 1000/VL IN TIME 0900 => 0900 1000
VL IN TIME BEFORE 1020 BRIEF => - - n
VL IN TIME 1 HR BEFORE 1240 T/O => - - n
IN TIME 1 HR BEFORE 1020 BRIEF => - - n
IN TIME 1HR PRIOR 1020H BRIEF => - - n
VL IN TIME 30 MINS BEFORE 1020 MASS BRIEF => - - n
VL IN TIME TBC, 1020 BRIEF => - - n
VL IN TIME AS PER USUAL 1020 BRIEF => - - n
VL IN TIME TBC, 1020 MASS BRIEF, RU IN TIME 1000 => - 1000 n
VL IN TIME (TBC) 1020H MASS BRIEF => - - n
VL IN TIME NOT FIXED 1020 BRIEF => - - n
IN TIME AS BRIEFED, 1020 STEP => - - n
VL IN TIME WITH RU, 1020 BRIEF => - - n
VL IN TIME + WX 1020 BRIEF => - - n
VL (4) 0900 => 0900 -
VL (4) IN TIME 0900 => 0900 -
VL (2) IN TIME 0900, RU (4) IN TIME 1000 => 0900 1000
VL(4) 0900 RU(2) 1000 => 0900 1000
VL X4 0900 RU X2 1000 => 0900 1000
VL 4 0900 => 0900 -
0900 VL (4) 1000 RU (2) => 0900 1000
0900 VL (4), 1000 RU (2) => 0900 1000
VL 1/2 0900 => 0900 -
VL 1,2 IN TIME 0900. RU 1,2 IN TIME 1000 => 0900 1000
VL 4 A/C 0900 RU 2 A/C 1000 => 0900 1000
VL T/O 1240 0900 => 0900 -
0900 VL 1000 RU, T/O NO CHANGE => 0900 1000
0900 VL. STEP TOGETHER. => 0900 -
0900 VL BRIEF CANCELLED => 0900 -
0900 VL T/O CHANGED 1000 RU => 0900 1000
0900 VL T/O 1240 1000 RU T/O 1340 => 0900 1000
0900 VL IN TIME T/O NO CHANGE 1000 RU IN TIME => 0900 1000
0900, BRIEF 1020, VL => 0900 - ?
IN TIME 0900 BRIEF 1020 STEP 1155 T/O 1240 VL\nIN TIME 1000 BRIEF 1120 STEP 1255 T/O 1340 RU => 0900 1000
IN TIME 0900 VL BRIEF 1020 IN TIME 1000 RU BRIEF 1120 => 0900 1000
IN TIME VL 0900 BRIEF 1020, IN TIME RU 1000 BRIEF 1120 => 0900 1000
IN TIME 0900 VL. IN TIME 1000 RU. BRIEF 1130. => 0900 1000
IN TIME 0900 WX VL, IN TIME 1000 FUEL RU => 0900 1000
IN TIME 0900 T/O 1240 VL T/O 1340 RU => 0900 0900
IN TIME 0900 STEP 1155 FOR VL, STEP 1255 FOR RU => 0900 0900
RU IN TIME 1000, IN TIME 0900 VL => 0900 1000
VL BRIEF 1020 IN TIME 1 HR BEFORE => - - n
VL IN TIME FOR BRIEF AT 1020 => - - n
VL IN TIME FOR 1020 BRIEF => - - n
VL IN TIME TO MAKE 1020 BRIEF => - - n
VL IN TIME BY 1020 BRIEF => - - n
RU IN TIME LATER, MASS BRIEF 1020 => - - n
RU IN TIME LATER 1020H MASS BRIEF => - - n
RU IN TIME TBC - 1020H MASS BRIEF => - - n
RU IN TIME TBC / 1020 BRIEF => - - n
VL IN TIME 0900, RU IN TIME TBC, 1020 BRIEF, 1155 STEP => 0900 - n
VL IN TIME 0900, RU IN TIME TBC, 1240 T/O => 0900 - n
RU IN TIME + BIRDS, 1020H: MASS BRIEF => - - n
RU IN TIME WITH BIRDS 1020H: MASS BRIEF => - - n
VL 0900 BRIEF 1020 STEP 1155 T/O 1240, RU 1000 => 0900 1000
VL 0900 T/O 1240 RU 1000 => 0900 1000
VL 0900 STEP 1155, RU 1000, TAXI 1300 => 0900 1000
VL IN 0800, BRIEF 0900, RU IN 0930 => 0800 0930
VL 0800 WX BRIEF 0830 RU 0930 MASS BRIEF 1020 => 0800 0930
WX BRIEF 0830, IN 0900 => 0900 0900 ?
WX BRIEF 0830, VL 0900, RU 1000 => 0900 1000 ?
WX BRIEF 0800, 0900 VL, 1000 RU => 0900 1000 ?
IN TIME 0900 VL SIM 1020 => 0900 - ?
IN TIME 0900 VL, SIM 1020 => 0900 - ?
IN TIME 0900 VL (SIM 1020) => 0900 - ?
IN TIME 0900 VL WX 0930 => 0900 - ?
IN TIME 0900 VL WX BY 0930 => 0900 - ?
IN TIME 0900 VL DOORS 1200 => 0900 - ?
IN TIME 0900 VL TAXI 1220 => 0900 - ?
IN TIME 0900 VL LAND 1400 => 0900 - ?
IN TIME 0900 VL GYM 1000 => 0900 - ?
IN TIME 0900 VL TO COLLECT NVG BY 1000 => 0900 0900
IN TIME 0900 VL TO DO WX BY 1000 => 0900 0900
IN TIME 0900 VL SET UP BY 0930, IN TIME 1000 RU => 0900 1000
IN TIME 0900 FOR VL, SIM 1020 => 0900 - ?
IN TIME 0900 VL, 1000 WX => 0900 - ?
IN TIME 0900: VL TO DO WX BY 1000 => 0900 0900
REPORT 0900 VL SIM 1020 => 0900 - ?
0900 IN TIME VL SIM 1020 => 0900 - ?
0900 IN TIME VL WX BY 0930 => 0900 - ?
0900H IN TIME VL + WX/NOTAMS BY 0930H => 0900 - ?
0900 IN TIME: VL, WX BY 0930 => 0900 - ?
0900H: IN TIME VL TO SET UP BY 0930H => 0900 0900
0900 VL SIM 1020 => 0900 - ?
0900 VL WX BY 0930 => 0900 - ?
0900H: VL IN TIME, WX BY 0930H => 0900 - ?
0900H: FIRST WAVE VL IN TIME + WX/NOTAMS BY 0930H => 0900 - ?
VL IN TIME 0900 SIM 1020 => 0900 - ?
VL IN TIME 0900, RU SIM 1020 => 0900 1020
IN TIME 0900 RU SIM 1000 => - 0900 ?
0940H: FIRST WAVE VL IN TIME + WX/NOTAMS => 0940 -
0940H: IN TIME + WX/NOTAMS => 0940 0940
VL/RU IN TIME 0930 => 0930 0930
VL IN TIME 0900 RU IN TIME 1000 => 0900 1000
0900 VL IN TIME 1000 RU IN TIME => 0900 1000
0900 VL 1000 RU => 0900 1000
VL 0900 RU 1000 => 0900 1000
VL 0900 RU 1000 IN TIME => 0900 1000
VL IN TIME 0900 BRIEF 1020 => 0900 -
VL IN TIME 0900, BRIEF 1020, STEP 1155 => 0900 -
BRIEF 1020 VL IN TIME 0900 => 0900 -
VL 0900 BRIEF 1020 => 0900 -
IN TIME 0900 BRIEF 1020 => 0900 0900
1020H: MASS BRIEF => - -
STEP 1155 => - -
T/O 1240 => - -
VL BRIEF 0800 => - -
0900 WX NOTAMS => 0900 0900
0900 VL WX NOTAMS => 0900 -
VL IN TIME 09:00 => 0900 -
VL IN TIME 0900H => 0900 -
VL IN TIME 0900HRS => 0900 -
09:00H: VL IN TIME => 0900 -
0900H VL IN TIME, 1000H RU IN TIME => 0900 1000
0900H: VL IN TIME. 1000H: RU IN TIME. => 0900 1000
VL IN TIME 0900 + WX/NOTAMS, RU IN TIME 1000 + WX/NOTAMS => 0900 1000
IN TIME 0900 VL => 0900 -
IN TIME 0900 FOR VL => 0900 -
IN TIME VL 0900 => 0900 -
VL REPORT 0900 => 0900 -
VL SHOW 0900 => 0900 -
VL IN BY 0900 => 0900 -
VL IN TIME 0900 (CREW REST) => 0900 -
WAVE 1: VL IN TIME 0900 => 0900 -
W1: 0900 VL IN TIME => 0900 -
FIRST WAVE IN TIME 0900 => 0900 0900
VL IN TIME TBC => - - n
VL IN TIME => - - n
RU IN TIME 10 => - - n
VL IN TIME 10.00 => - - n
VL IN TIME 0900 RU IN TIME TBC => 0900 - n
IN TIME 0900, VL IN TIME 0830 => 0830 0900
IN TIME 0900. VL 0830. => 0830 0900
VL IN TIME 0900 MASS BRIEF 1020 STEP 1155 T/O 1240 => 0900 -
VL IN TIME 0900; RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 AND RU IN TIME 1000 => 0900 1000
0900 VL, 1000 RU => 0900 1000
VL: 0900, RU: 1000 => 0900 1000
VL IN TIME 0900 WX/NOTAMS 0930 => 0900 - ?
IN TIME 0900 VL, WX BRIEF BY 0945 => 0900 - ?
VL IN TIME 0900 (BRIEF 1020) => 0900 -
VL IN TIME 0900, RU IN TIME 1000, MASS BRIEF 1130 => 0900 1000
VL IN TIME 0900 RU IN TIME 1000 MASS BRIEF 1130 => 0900 1000
0900H: VL IN TIME + WX/NOTAMS\n1000H: RU IN TIME + WX/NOTAMS\n1130H: MASS BRIEF => 0900 1000
VL IN TIME\n0900 => 0900 -
VL IN TIME0900 => 0900 -
09:00IN TIME => 0900 0900
VL in time 0900 => 0900 -
2 SHIP VL IN TIME 0900 => 0900 -
VL IN TIME 0800 CHANGED TO 0900 => 0800 - ?
VL 500 FT IN TIME 0900 => 0900 - ?
23 DEC VL IN TIME 0900 => 0900 -
VL IN TIME 0900 24 DEC => 0900 -
RALLY 0830 => 0830 0830
VL RALLY 0830 => 0830 -
IN TIME 0600 => 0600 0600
VL IN TIME 0400 => 0400 - n
IN TIME 0900 VL/RU => 0900 0900
0900 IN TIME VL, 1000 IN TIME RU => 0900 1000
0900: VL, 1000: RU => 0900 1000
VL IN TIME 0900 RU 1000 => 0900 1000
VL IN TIME 0900 / RU 1000 => 0900 1000
IN TIME 0900 ALL => 0900 0900
EVERYONE IN TIME 0900 => 0900 0900
VL IN TIME 0900, BRIEF 1020. RU IN TIME 1000, BRIEF 1120. => 0900 1000
VL IN TIME 0900 T/O 1240 => 0900 -
BRIEF 1020 STEP 1200 => - -
IN TIME 0900 + WX/NOTAMS BY 0930 => 0900 0900
VL IN TIME 0900 + WX/NOTAMS BY 0930 => 0900 - ?
IN TIME 0900 VL GYM 1100 => 0900 - ?
REPORT 0900 VL WX 0930 => 0900 - ?
IN TIME 0900 VL, TAXI 1220 => 0900 -
0900 IN TIME VL SIM 1030, 1000 IN TIME RU => 0900 1000
VL IN TIME 0900 SIM 0800 => 0900 - ?
VL SIM 1020 IN TIME 0900 => 0900 - ?
VL IN TIME 0900, DEBRIEF 1500 => 0900 -
IN TIME 0900, DEBRIEF 1500 => 0900 0900
VL IN TIME 0900 LAND 1400 => 0900 -
VL 0900, 1240 T/O => 0900 -
VL 0900 (T/O 1240) => 0900 -
T/O 1240 VL IN TIME 0900 => 0900 -
0900 VL BRIEF DELAYED => 0900 -
VL 0900 NO BRIEF => 0900 -
IN TIME 0830 VL, 0900 RU, 1020 MASS BRIEF => 0830 0900
VL 0830, EVERYONE ELSE 0900 => 0830 0900
VL IN TIME 0830. EVERYBODY IN TIME 0900. => 0830 0900
RU IN TIME 1000, IN TIME 0900 => 0900 1000
0900 IN, 1020 BRIEF, 1155 STEP: VL => 0900 - ?
VL: 0900 IN, 1020 BRIEF, 1155 STEP => 0900 -
VL 0900 1020 1155 1240 => 0900 - ?
VL IN TIME 0900 OR EARLIER => 0900 -
VL IN TIME 0900 NOT 1000 => 0900 -
VL IN TIME 1000 NOT 0900 => 1000 -
VL IN TIME 0900 INSTEAD OF 0800 => 0900 -
VL IN TIME MOVED FROM 0800 TO 0900 => 0900 -
VL IN TIME 0900 QNH 1013 => 0900 -
VL IN TIME 0900 RM 101 => 0900 -
VL IN TIME 0900 FL240 => 0900 -
VL IN TIME 0900 CH 12 => 0900 -
VL IN TIME 0900 2 SHIPS => 0900 -
DOORS 0845 IN TIME 0900 => 0900 0900 ?
IN TIME 0900 FOR VL, 1000 FOR RU => 0900 1000
VL AT 0900 RU AT 1000 => 0900 1000
VL TO REPORT AT 0900 FOR WX BRIEF AT 0930 => 0900 -
VL REPORT 0900 SIM 1020 RU REPORT 1000 => 0900 1000
IN TIME 0900 VL SIM 1020 IN TIME 1000 RU => 0900 1000
VL IN TIME 0900 THEN SIM 1020 => 0900 - ?
VL SIM 0800 THEN IN TIME 1000 => 1000 - ?
VL 0900 EVERYONE ELSE 1000 => 0900 1000
VL 0900 EVERYBODY 1000 => 0900 1000
VL 0900 WX 1000 ALL => 0900 1000`
/* A NAME IS TIED TO A TIME, or the line only speaks of it: the blind read's lines on the finished reader, Fable's and the host's (the
   plan's section 18). First those that were later than typed, or left out, with no note; then what has to stay as it was */
const TIED = String.raw`
@VL=12:40,RU=13:40
IN TIME 0900, SIM 1020 FOR RU => 0900 0900
VL TO DO WX\nIN TIME 0900 => 0900 0900
IN TIME 0900, NVG FROM RU => 0900 0900
IN TIME 0900 WITH VL TO DO WX => 0900 0900
WX BY VL, IN TIME 0900 => 0900 0900
IN TIME 0900, SIM 1020 RU => 0900 0900
IN TIME 0900. SIM 1020 FOR RU => 0900 0900
IN TIME 0900, LUNCH 1130 FOR VL => 0900 0900
IN TIME 0900, GYM 1000 FOR VL => 0900 0900
IN TIME 0900, MEDICAL 1000 FOR RU => 0900 0900
IN TIME 0900 + SIM 1020 FOR RU => 0900 0900
0900 ALL IN, SIM 1020 FOR RU => 0900 0900
0900H: IN TIME, SIM 1020 FOR RU => 0900 0900
IN TIME 0900, 1020 SIM FOR RU => 0900 0900
IN TIME 0900, 1020 SIM RU => 0900 0900
IN TIME 0900 WITH SIM 1020 FOR RU => 0900 0900
IN TIME 0900\nSIM 1020 FOR RU => 0900 0900
IN TIME 0900\nRU SIM 1020 => 0900 0900
IN TIME 0900\nLUNCH 1130 RU => 0900 0900
VL TO SET UP\n0900 IN TIME => 0900 0900
VL TO BRING NVG\nIN TIME 0900 + WX/NOTAMS => 0900 0900
VL WX/NOTAMS\nIN TIME 0900 => 0900 0900
VL TO DO WX\nRU TO DO NOTAMS\nIN TIME 0900 => 0900 0900
IN TIME 0900. MASS BRIEF 1020 BY VL => 0900 0900
IN TIME 0900. MASS BRIEF BY VL => 0900 0900
IN TIME 0900. WX/NOTAMS BY VL => 0900 0900
VL TO PREP, IN BY 0900 => 0900 0900
VL TO DO WX, ALL IN 0900 => 0900 0900
VL TO DO WX, REPORT 0900 => 0900 0900
VL TO DO WX, SHOW 0900 => 0900 0900
IN BY 0900, VL TO DO WX => 0900 0900
REPORT 0900, VL TO DO WX => 0900 0900
ALL REPORT 0900, VL TO DO WX => 0900 0900
ALL IN 0900, VL TO DO WX => 0900 0900
ALL IN BY 0900 VL TO DO WX => 0900 0900
SHOWTIME 0900, VL TO DO WX => 0900 0900
0900 ALL, VL TO DO WX => 0900 0900
0900 ALL IN, VL WX => 0900 0900
0900 VL, RU. 1000 TG => 0900 0900
EVERYONE IN BY 0900, VL SWEEPS THE CREWROOM => 0900 0900
IN TIME 0900, NOTAMS AND WX FROM VL => 0900 0900
ALL REPORT 0900. VL BOOKS THE SIM => 0900 0900
IN TIME 0900, MEDICAL 1100 FOR RU => 0900 0900
IN TIME 0900. PHOTO 0945 VL => 0900 0900 ?
ALL IN 0900, RU DENTAL 1030 => 0900 0900
VL ORGANISES TRANSPORT\nIN TIME 0900 => 0900 0900
0900 VL & RU - COFFEE 0930 => 0900 0900
IN TIME 0900 VL AND RU SQN PHOTO 0950 => 0900 0900
IN TIME 1000 || 0900 VL BRIEF CANX => 1000 1000 ?
IN TIME 1000 || VL 0900 - 1240 T/O => 1000 1000 ?
IN TIME 0900 VL AND RU, SIM 1020 => 0900 0900
IN TIME 0900 VL AND RU SIM 1020 => 0900 0900
IN TIME 0900 VL AND RU + SIM 1020 => 0900 0900
IN TIME 0900 VL, RU, SIM 1020 => 0900 0900
IN TIME 0900 VL & RU, LUNCH 1130 => 0900 0900
0900H: VL AND RU, WX 0930 => 0900 0900
0900 VL AND RU, RALLY 0930 => 0900 0900
IN TIME 0900\nVL TO DO WX => 0900 0900
VL TO DO WX, IN TIME 0900 => 0900 0900
VL TO DO WX\nALL REPORT 0900 => 0900 0900
VL TO DO WX\nALL IN 0900 => 0900 0900
VL TO DO WX\n0900 ALL => 0900 0900
VL TO DO WX\nREPORT 0900 => 0900 0900
VL TO DO WX ALL REPORT 0900 => 0900 - ?
0900H: IN TIME + SIM 1020 FOR RU => 0900 0900
IN TIME 0900 + LUNCH 1130 RU => 0900 0900
IN TIME 0900 || RU SIM 1020 => 0900 0900
IN TIME 0900 || RU 1000 => 0900 1000
IN TIME 0900 || RU SIM 0830 => 0900 0830
IN TIME 0900 || RU LUNCH AT 1130 => 0900 0900
IN TIME 0900 || SIM 1020 FOR RU => 0900 0900
IN TIME 0900 || 1100 GYM RU => 0900 0900
IN TIME 0900 || RU NIGHT SIM 1020 => 0900 0900
IN TIME 0900 || RU SIM MOVED TO 1020 => 0900 0900
IN TIME 0900 || RU DELAYED 1000 => 0900 1000
IN TIME 0900 || RU DELAYED TO 1000 => 0900 1000
IN TIME 0900 || RU DELAYED TILL 1000 => 0900 1000
IN TIME 0900 || RU LATE 1000 => 0900 1000
IN TIME 0900 || RU MOVED TO 1000 => 0900 1000
IN TIME 0900 || RU CHANGED TO 1000 => 0900 1000
IN TIME 0900 || RU PUSHED TO 1000 => 0900 1000
IN TIME 0900 || RU SLIPPED TO 1000 => 0900 1000
IN TIME 0900 || RU REVISED 1000 => 0900 1000
IN TIME 0900 || RU TO COME 1000 => 0900 1000
IN TIME 0900 || RU ARRIVE 1000 => 0900 1000
IN TIME 0900 || RU NOW 1000 => 0900 1000
IN TIME 0900 || RU FROM SIM 1000 => 0900 1000
IN TIME 0900 || RU AFTER SIM 1000 => 0900 1000
IN TIME 0900 || RU BFM 1000 => 0900 1000 ?
IN TIME 0900 || RU ACM 1000 => 0900 1000 ?
IN TIME 0900 || RU NIGHT 1000 => 0900 1000 ?
IN TIME 0900 || RU LEAD 1000 => 0900 1000 ?
IN TIME 0900 || RU MEET OPS 1000 => 0900 1000 ?
IN TIME 0900 || RU SETTING UP 1000 => 0900 1000 ?
IN TIME 0900 || BFM 1000 RU => 0900 1000 ?
IN TIME 0900 || RU LATE FOR PHOTO 1000 => 0900 1000 ?
IN TIME 0900 || RU COLLECT NVG FROM STORES 1000 => 0900 1000 ?
IN TIME 0900\nRU BFM 1000 => 0900 1000 ?
RU BFM 1000 || IN TIME 0900 => 0900 1000 ?
IN TIME 1000 || RU BFM 0900 => 1000 0900
IN TIME 0900, RU DELAYED TO 1000 => 0900 1000
IN TIME 0900. RU LATE, 1000 => 0900 1000
IN TIME 0900, RU AFTER SIM 1000 => 0900 1000
0900 VL, RU DELAYED TO 1000 => 0900 1000
0900 VL, RU ACM 1000 => 0900 1000
0900 VL, RU BFM 1000 => 0900 1000
0900 VL, RU LEAD 1000 => 0900 1000
0900 VL, RU MEET OPS 1000 => 0900 1000
0900 VL (4), RU (2) ACM 1000 => 0900 1000
0900 VL - RU ACM 1000 => 0900 1000
IN TIME 0900 VL, RU ACM 1000 => 0900 1000
IN TIME 0900 VL, RU BFM 1000 => 0900 1000
IN TIME 0900 VL, RU LEAD 1000 => 0900 1000
IN TIME 0900 VL, RU MEET OPS 1000 => 0900 1000
VL 0900, RU ACM 1000 => 0900 1000
IN TIME VL 0900, RU ACM 1000 => 0900 1000
VL IN TIME 0900, RU ACM 1000 => 0900 1000
0900 VL, RU SIM 1020 => 0900 0900
IN TIME 0900 VL, RU SIM 1020 => 0900 0900
IN TIME 0900 VL DELAYED TO 1000 => 0900 - ?
IN TIME 0900, 1000 BFM RU => 0900 1000 ?
IN TIME 0900 || RU SIM, 1020 => 0900 1020 ?
IN TIME 0900 || RU WX 0930 => 0900 0930 ?
IN TIME 0900 || RU TO DO WX BY 0930 => 0900 0930 ?
IN TIME 0900 || RU OFT EP-9 1020 => 0900 1020 ?
IN TIME 0900 || VL AND RU BFM 1000 => 1000 1000 ?
IN TIME 0900 || RU T/O DELAYED TO 1400 => 0900 0900
IN TIME 0900 || RU T/O DELAYED TILL 1400 => 0900 0900
IN TIME 0900 VL || RU BFM 1000 => 0900 1000
IN TIME 0900 || RU REPORT TO OPS 1000 => 0900 1000
IN TIME 1000 || 0900 VL T/O NO CHANGE => 1000 1000 ?
VL IN TIME 1000 || 0900 VL BRIEF CANX => 1000 - ?
IN TIME 1000 || VL 1100 - 1240 T/O => 1000 1000
IN TIME 0900, VL BRIEF 1020, IN TIME 1000 => 0900 0900
0900 ALL IN, VL STEP 1155, IN TIME 1000 => 0900 0900
RU SIM 0830, IN TIME 10:0 => - - n
BRIEF 1020, STEP 1155, VL IN TIME => - - n
VL IN TIME 0900, RU IN TIME TBC, 1020 BRIEF, 1155 STEP => 0900 - n
VL BFM, IN TIME 0900 => 0900 - ?
VL IN TIME 1000 CHANGED TO 0900 => 1000 - ?
VL IN TIME 0900 => 0900 -
IN TIME 0900 VL => 0900 -
VL, IN TIME 0900 => 0900 -
VL BFM IN TIME 0900 => 0900 -
0900 VL TO DO WX => 0900 -
VL\nIN TIME 0900 => 0900 -
VL IN TIME\n0900 => 0900 -
VL TO DO WX\n0900 => 0900 -
0900 VL, RU 1000 => 0900 1000
0900 VL (4), RU (2) 1000 => 0900 1000
0900 VL, RU (1000) => 0900 1000
0900 VL, RU WX IN TIME 1000 => 0900 1000
0900 VL, RU TO DO WX IN TIME 1000 => 0900 1000
0900 VL, RU (WX) IN TIME 1000 => 0900 1000
0900 VL, RU REPORT OPS 1000 => 0900 1000
0900 VL; RU, IN TIME 1000 => 0900 1000
0900 VL, RU BRIEF 1120 IN TIME 1000 => 0900 1000
IN TIME 0900 + WX/NOTAMS 1000 RU => 0900 1000
VL IN TIME 0900 + WX/NOTAMS RU IN TIME 1000 => 0900 1000
IN TIME 0900 VL + WX/NOTAMS => 0900 -
0900H: IN TIME, 1000H: RU BRING NVG => 0900 1000 ?
IN TIME 0900, RU 1000 + WX/NOTAMS => 0900 1000
IN TIME 0900, RU 1000 DUE MEDICAL => 0900 1000 ?
IN TIME 0900, RU 1130 LUNCH => 0900 1130 ?
IN TIME 0900 || RU 1020 SIM => 0900 1020 ?
IN TIME 0900, IN TIME 1000 RU, GYM 1100 => 0900 1000
IN TIME 0900 VL; RU AT 1000 => 0900 1000
IN TIME 0900 VL, RU (1000), T/O 1340 => 0900 1000
IN TIME 0900 VL AND RU AT 1000 BRIEF 1120 => 0900 1000
ALL IN 0900 AND 1000 RU TO DO WX => 0900 1000
WX BY VL 0900 => 0900 - ?
0800 IN TIME + WX, BRIEF WITH VL LEAD => 0800 - ?
ALL IN TIME 0900, BRIEF WITH VL => 0900 0900
VL IN TIME 0900, BRIEF WITH RU => 0900 0900
IN TIME 1000 || WX BY VL 0900 => 0900 1000
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900 VL, RU 1000 => 0900 1000 -
IN TIME 0900 VL AND TG, IN TIME 1000 RU SIM 1100 => 0900 1000 0900
IN TIME 0900, VL, RU 1000 => 1000 1000 0900
ALL IN 0900 VL, RU 1000 => 1000 1000 0900 ?
IN TIME 0900, 1000 RU. TG SIM 1100 => 0900 1000 0900
VL 0900, 1000 RU. TG SIM 1100 => 0900 1000 1100
IN TIME 0900 VL/RU WITH TG, BRIEF 1020 => 0900 0900 0900
VL, RU SETTING UP, IN TIME 0900 => 0900 0900 - ?
IN TIME 0900. LINEUP CARDS: VL AND RU => 0900 0900 - ?
IN TIME 0900 VL (4), RU (2). TG (2) 1100 => 0900 0900 1100
IN TIME 0900 VL, RU. TG 1100 => 0900 0900 1100
0900 VL AND RU. TG 1100 => 0900 0900 1100
IN TIME 0900: VL AND RU. TG 1100 => 0900 0900 1100
IN TIME 0900: VL, RU; TG 1100 => 0900 0900 1100
IN TIME 0900 VL, RU, TG 1100 => 0900 0900 1100
0900 VL AND RU, TG 1100 => 0900 0900 1100
0900 VL & RU, TG AT 1100 => 0900 0900 1100
IN TIME 0900 VL, RU AND TG, PHOTO 0950 => 0900 0900 0900
IN TIME 0900 VL AND RU. TG 1100 => 0900 0900 1100
IN TIME 0900 VL AND RU. TG IN TIME 1100 => 0900 0900 1100
0900 VL, RU AND TG 1000 => 0900 1000 1000
0900 VL, RU AND TG ACM 1000 => 0900 1000 1000
0900 VL, RU, TG ACM 1000 => 0900 0900 1000
0900 VL. RU AND TG, IN TIME 1000 => 0900 1000 1000
VL TO DO WX, IN TIME 0900. RU TO DO NOTAMS, IN TIME 1000 => 0900 1000 - ?
@VL=01:30,RU=02:30
IN TIME 2330 || RU BFM 0030 => p2330 0030 ?
IN TIME 2330 || RU SIM 0030 => p2330 p2330
IN TIME 2330 || RU DELAYED TO 0030 => p2330 0030
IN TIME 2200, VL TO SET UP BY 0015 => p2200 p2200
IN TIME 2200 VL TO DO WX BY 0010 => p2200 p2200
IN TIME 2200, VL SIM 0010 => p2200 p2200
VL IN TIME 2200 UR 2300 => p2200 - ?
VL IN TIME 2200, UR IN TIME 2300 => p2200 - ?
IN TIME 2200, VL TO RIG NVG BY 0015 => p2200 p2200
IN TIME 2230 VL AND RU, SUPPER 2330 => p2230 p2230
IN TIME 2300, RU MIDNIGHT SNACK 0001 => p2300 p2300 ?
ALL IN 2245. VL COLLECTS GOGGLES 0010 => p2245 p2245 ?
IN TIME 2300, GOGGLES ISSUE 2345 FOR RU => p2300 p2300 ?
IN TIME 2230, RU TO BRING NVG BY 0030 => p2230 p2230
VL IN TIME 2200 RU 2300 => p2200 p2300
VL IN TIME 2330, RU IN TIME 0030 => p2330 0030
IN TIME 2315, BRIEF 0020, STEP 0100 => p2315 p2315`
/* PROVEN PLAIN, OR TOLD (the plan's section 19): a formation with only a job wants no time and takes no other's; a time is silent only where its formation's
   name stands plainly beside it. The second blind read's silent lines, the second redesign's and the host's, the wants written first */
const PROVEN = String.raw`
@VL=12:40,RU=13:40
IN TIME 0900, RU 1000, VL TO DO WX => 0900 1000
IN TIME 0900. RU IN TIME 1000. VL TO DO WX/NOTAMS => 0900 1000
IN TIME 0900, VL TO DO WX, RU 1000 => 0900 1000
RU 1000, VL TO DO WX, IN TIME 0900 => 0900 1000
RU 1000, IN TIME 0900, VL TO DO WX => 0900 1000
VL TO DO WX, RU 1000, IN TIME 0900 => 0900 1000
VL TO DO WX, IN TIME 0900, RU 1000 => 0900 1000
VL TO DO WX, 1000 RU, IN TIME 0900 => 0900 1000
1000 RU. VL WX/NOTAMS. IN TIME 0900 => 0900 1000
1000 RU, VL LINEUP CARDS, IN TIME 0900 => 0900 1000
IN TIME 0900, 1000 RU, VL TO DO WX => 0900 1000
0900H: IN TIME / 1000 RU / VL TO DO WX => 0900 1000
0900H: IN TIME, 1000H: RU, VL TO DO WX => 0900 1000
IN TIME 0900, VL 0830 WX, RU LINEUP => 0830 0900
IN TIME 0900, RU 1000, VL SETTING UP THE ROOM => 0900 1000
RU 1000, VL TO DO WX, REST IN 0900 => 0900 1000
IN TIME 0900\nRU 1000\nVL TO DO WX => 0900 1000
IN TIME 0900 || RU 1000 || VL TO DO WX => 0900 1000
VL WX, RU NOTAMS, IN TIME 0900 => 0900 0900
IN TIME 0900, RU ACM 1000, VL TO DO WX => 0900 0900 ?
IN TIME 0900 - 1000 RU => 0900 1000
ALL IN 0900 - 1000 RU => 0900 1000
IN TIME 0900-1000 RU => - 0900
IN TIME 0900 || LUNCH WITH RU 1130 => 0900 0900
IN TIME 0900 || SIM WITH RU 1100 => 0900 0900
IN TIME 0900 || HANDOVER TO RU 1100 => 0900 0900
IN TIME 0900 || TOUR BY VL 1100 => 0900 0900
IN TIME 0900 || PHOTO WITH VL AND RU 1130 => 0900 0900
IN TIME 0900 || RU AFTER VL 1000 => 0900 1000
IN TIME 0900 || RU 1130 COLLECT NVG => 0900 1130 ?
IN TIME 0900 || RU 1200 TO MEET OC => 0900 1200 ?
IN TIME 0900 || RU 1100 TO SET UP TV => 0900 1100 ?
IN TIME 0900 || RU 1130 CHECK NVG => 0900 1130 ?
IN TIME 0900 || 1100H RU COLLECT NVG => 0900 1100 ?
IN TIME 0900 || RU AFTER LUNCH 1300 ACADEMICS => 0900 1300 ?
IN TIME 0900 || RU AFTER ACM 1130 DEBRIEF => 0900 1130 ?
IN TIME 0900 || RU FROM 1100 IN SIM => 0900 1100 ?
IN TIME 0900 || RU MOVED TO 1100 SIM SLOT => 0900 1100 ?
IN TIME 0900 || RU COMES BACK 1300 => 0900 1300 ?
IN TIME 0900 || RU 1000 TO DO WX => 0900 1000
IN TIME 0900 || RU (ACM) 1000 => 0900 1000 ?
IN TIME 0900 || RU 1000 (ACM) => 0900 1000 ?
IN TIME 0900 || RU 1000, ACM => 0900 1000
IN TIME 0900 || RU 1000 - ACM => 0900 1000 ?
IN TIME 0900 || RU 1000 (WX) => 0900 1000
IN TIME 0900 || RU 1000 (WX/NOTAMS) => 0900 1000
IN TIME 0900 || RU 1000 (2) => 0900 1000
IN TIME 0900 || RU IN TIME 1000 (ACM) => 0900 1000
IN TIME 0930 || IN TIME 0900 || RU ACM 1000 => 0900 1000 ?
RU AT 1000, IN TIME 0900 => - 0900 ?
IN TIME 0900, RU 1000 VL TO DO WX => 0900 1000
IN TIME 0900 VL TO DO WX RU 1000 => 0900 1000
VL IN TIME 0900RU 1000 => - 1000 n
VL IN TIME 0900RU IN TIME 1000 => - 1000 n
VL 0900RU 1000 => - 1000 n
@VL=12:40,RU=13:40,TG=14:40
0900 ALL. 1100 TG. RU TO DO WX => 0900 0900 1100
IN TIME 0900. TG 1100. VL WX, RU NOTAMS => 0900 0900 1100
TG 1100, REST 0900, RU TO DO WX => 0900 0900 1100
IN TIME 0900, RU 1000, TG 1100, VL TO DO WX => 0900 1000 1100
0900 VL, RU ON WX 1000 TG => 0900 0900 1000
0900 VL, RU LINEUP 1000 TG => 0900 0900 1000
0900 VL, RU BRING NVG 1000 TG => 0900 0900 1000
IN TIME 0900 VL, RU TO DO WX 1000 TG => 0900 0900 1000
IN TIME 0900 VL AND RU 1000 => 1000 1000 0900 ?
@VL=12:40,RU=13:40
IN TIME 0900, VL ACM 1000, RU => 0900 0900 ?
IN TIME 0900, VL ACM 1000, RU ACM 1030 => 0900 0900 ?
IN TIME 0900, RU ACM 1000, VL ACM 1010 => 0900 0900 ?
IN TIME 0900, RU ACM 1000, VL => 0900 0900 ?
IN TIME 0900. RU TO MEET OC 1000. VL BFM 1010 => 0900 0900 ?
IN TIME 0900, VL 1000, RU => 1000 0900
VL ACM 1000, RU ACM 1030 => 1000 1030
VL ACM 1000, RU => 1000 1000
IN TIME 0900, RU LATE 1000, VL => 0900 1000
IN TIME 0900, 1000 VL, RU => 1000 1000 ?
IN TIME 0900 OR 1000 FOR RU => 0900 1000 ?
IN TIME 0900 / 1000 VL / RU => 1000 1000 ?
IN TIME 0900, VL 0930, RU 1000 => 0930 1000
IN TIME 0900, RU 1000, VL SIM 1130 => 0900 1000
IN TIME 0900, RU 1000, SIM 1130 FOR VL => 0900 1000
RU ON OPS DESK. IN TIME 0900. VL GYM AT 1130 => 1130 0900 ?
VL SIM 1130, RU 1000, IN TIME 0900 => 1130 0900 ?
1000 IN TIME RU, REPORT 0900 => 1000 0900 ?
IN TIME 0900 VL 0830 RU TO DO WX => 0900 0830 ?
REPORT 0900 RU 1000 VL TO DO WX => 1000 0900 ?
ALL 0900 RU 1000 VL TO DO WX => 1000 0900 ?
IN TIME 0900 || SIM (RU 1000) => 0900 1000 ?
IN TIME 0900 || ACM - RU 1000 => 0900 1000 ?
IN TIME 0900 || RU: 1000 (SIM) => 0900 1000 ?
IN TIME 0900 || RU (SIM) 1000 => 0900 1000 ?
IN TIME 0900 || RU 1000 OUT => 0900 1000 ?
IN TIME 0900 || RU OFF AT 1000 => 0900 1000 ?
IN TIME 0900 || RU MEETS VL 1000 => 1000 0900 ?
IN TIME 0900 || 1000 RU VL TO DO WX => 1000 1000 ?
IN TIME 0900 || RU IN BY 1000 => 0900 1000
IN TIME 0900 || 1000 (RU) => 0900 1000
RU 1000 (VL 0900) => 0900 1000
0900 VL WX 1000 RU NOTAMS => 0900 1000
RU 1000 REST 0900 => 0900 1000
VL WX RU 1000 ALL IN 0900 => - 1000 ?
VL TO DO WX RU 1000 IN TIME 0900 => - 0900 ?
0900RU 1000 VL => 1000 - n
0900VL 1000 RU => - 1000 n
0900VL / 1000RU => - - n
IN TIME 0900RU 1000 => - 1000 n
IN TIME 10:0, RU 1000 => - 1000 n
IN TIME TBC, RU 1000 => - 1000 n
VL 2590, RU 1000 => - 1000 n
RU AT 1000, ALL IN 0900, WX BY VL => 0900 1000
WX BY VL. RU 1000. REPORT 0900 => 0900 1000
@VL=23:30,RU=00:30
IN TIME 2230, RU 0010, VL TO DO WX => 2230 0010
@VL=01:30,RU=02:30
IN TIME 2200, RU 2300, VL TO DO WX => p2200 p2300
IN TIME 2200 || RU 0010 COLLECT NVG => p2200 0010 ?`
/* A LATER TIME THAT GAVE WAY TO THE WAVE'S IS TOLD (D4467, 24 Dec 26): a mission, a job or an unknown word beside the formation's own name; not an event the app
   knows, a brief's, a step's or a take-off's time, one a job is to be done BY, one at or after his take-off, one beside nobody's name, nor where the time used is his own */
const GAVE_WAY = String.raw`
@VL=12:40,RU=13:40
IN TIME 0900, RU ACM 1000 => 0900 0900 ?
IN TIME 0900, RU TO DO WX 1000 => 0900 0900 ?
IN TIME 0900, RU HAIRCUT 1000 => 0900 0900 ?
IN TIME 0900, RU ACM 1000, VL ACM 1010 => 0900 0900 ?
IN TIME 0900, VL ACM 1000, RU => 0900 0900 ?
RU TO DO WX 1000, IN TIME 0900 => 0900 0900 ?
ALL IN 0900, RU BFM 1000 => 0900 0900 ?
REPORT 0900. RU TO JOIN 1000 => 0900 0900 ?
IN TIME 0900 + WX/NOTAMS, RU ACM 1000, BRIEF 1020 => 0900 0900 ?
IN TIME 0900, RU SIM 1020 => 0900 0900
IN TIME 0900, RU LUNCH 1130 => 0900 0900
IN TIME 0900, RU BRIEF 1020 => 0900 0900
IN TIME 0900, RU STEP 1155 => 0900 0900
IN TIME 0900, RU T/O 1340 => 0900 0900
IN TIME 0900, RU ACM 1340 => 0900 0900
IN TIME 0900, RU ACM 1400 => 0900 0900
IN TIME 0900, RU ACM 1400, RU BFM 1000 => 0900 0900 ?
IN TIME 0900, ROOM OPENS 1000 => 0900 0900
IN TIME 0900, ACM 1000 => 0900 0900
RU IN TIME 0900, RU ACM 1000 => - 0900
IN TIME 0900 RU ACM 1000 => - 0900 ?
IN TIME 0900, RU 1130 LUNCH => 0900 1130 ?
IN TIME 0900 || RU ACM 1000 => 0900 1000 ?
IN TIME 0900, RU 1000 => 0900 1000
IN TIME 0900, RU 1000, VL TO DO WX => 0900 1000
IN TIME 0900, VL TO DO WX => 0900 0900
IN TIME 0900, VL TO DO WX BY 1000 => 0900 0900
IN TIME 0900. RU LINEUP BY 1000 => 0900 0900
RU TO DO WX BY 1000, IN TIME 0900 => 0900 0900
IN TIME 0900, RU TO DO WX BY 1000, VL ACM 1010 => 0900 0900 ?
IN TIME 0900 || RU TO DO WX BY 1000 => 0900 1000 ?
IN TIME 0900, RU IN BY 1000 => 0900 1000
IN TIME 0900, RU TO REPORT BY 1000 => 0900 1000
@VL=23:30,RU=00:30
IN TIME 2230, RU ACM 0010 => 2230 p2230 ?
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900, RU ACM 1000, TG 1100 => 0900 0900 1100 ?`
/* the third blind read's lines and their neighbours (docs/superpowers/briefs/2026-12-24-intime-blind-read-third.md) */
const THIRD = String.raw`
@VL=12:40,RU=13:40
IN TIME 0900 - VL 1000 - RU => 0900 1000
IN TIME: 0900 - VL / 1000 - RU => 0900 1000
0900 - VL 1000 - RU => 0900 1000
1100 - VL 1000 - RU => 1100 1000
IN TIME 1100 - VL 1000 - RU => 1100 1000
0900 - VL BFM 1000 - RU ACM => 0900 1000
1100 - VL BFM 1000 - RU ACM => 1100 1000
IN TIME 0900 - VL BFM 1000 - RU ACM => 0900 1000
IN TIME 1100 - VL BFM 1000 - RU ACM => 1100 1000
IN TIME 0900. SIM RU 1000 => 0900 0900
IN TIME 0900, SIM VL 1000 => 0900 0900
IN TIME 0900 - SIM RU 1000 => 0900 0900
IN TIME 0900 + SIM RU 1000 => 0900 0900
IN TIME 0900 (SIM RU 1000) => 0900 0900
IN TIME 0900. LUNCH RU 1130 => 0900 0900
IN TIME 0900, MEDICAL FOR VL AT 1000 => 0900 0900
IN TIME 0900, NVG FITTING RU 1000 => 0900 1000 ?
IN TIME 0900, PHOTO VL 0945 => 0945 0900 ?
IN TIME 0900, DUTY RU 1000-1100 => 0900 1000 ?
IN TIME 0900. SIM: VL 1000, RU 1100 => 0900 0900 ?
IN TIME 0900 RU 1000 WX/NOTAMS => 0900 1000
IN TIME 0900 RU 1000 TO DO WX => 0900 1000
IN TIME 0900 RU 1000 BFM => 0900 1000 ?
IN TIME 0900 RU 1000 AFTER SIM => 0900 1000 ?
IN TIME 0900 RU 1000 (SIM) => 0900 1000 ?
IN TIME 0800 RU 0900 WX/NOTAMS => 0800 0900
IN TIME 0900 || VL TO SET UP BRIEF ROOM 0830 => 0830 0900
VL TO SET UP BRIEF ROOM 0830, RU 0900 => 0830 0900
0900 BRIEF ROOM 1 => - -
IN TIME 0900 1000 RU => 0900 1000
ALL IN 0900 1000 RU => 0900 1000
ALL 0900 1000 RU => 0900 1000
IN 0900 1000 RU => 0900 1000
REPORT 0900 1000 RU => 0900 1000
REPORT AT 0900 1000 RU => 0900 1000
SHOW 0900 1000 RU => 0900 1000
IN TIME 0900 1000 FOR RU => 0900 1000
IN TIME 0900 1020 1155 1240 VL => 0900 -
@VL=01:30,RU=02:30
IN TIME 2200 - VL 2300 - RU => p2200 p2300
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900 - VL 1000 - RU 1100 - TG => 0900 1000 1100
0900 - VL 1000 - RU 1100 - TG => 0900 1000 1100
0900 - VL AND RU 1000 - TG => 0900 0900 1000
IN TIME 0900 TG 1100 AFTER SIM => 0900 0900 1100 ?
@VL=12:40,RU=13:40
IN TIME 0900. OPS DESK VL FROM 1000 => 1000 0900 ?
IN TIME 0900 VL BFM 1000 RU ACM => 0900 1000
IN TIME 0900 RU BFM 1000 VL TO DO WX => 1000 0900 ?
@VL=12:40,RU=13:40,TG=14:40
0900 - VL, RU BFM 1100 - TG ACM => 0900 0900 1100
IN TIME 0900 VL BFM 1000 RU ACM 1100 TG SAT => 0900 1000 1100
0900 - VL, RU TO DO WX 1100 - TG => 0900 0900 1100
@VL=12:40,RU=13:40
IN TIME 0900. VL LEAD AND RU LEAD 0830 => 0830 0830
IN TIME 0900. VL AND RU 0830 => 0830 0830
IN TIME 0900 || VL LEAD AND RU LEAD 0830 => 0830 0830
IN TIME 0900 || VL WX AND RU NOTAMS 0830 => 0830 0830
IN TIME 0900 || VL LEAD & RU LEAD IN BY 0830 => 0830 0830
IN TIME 0900, VL LEAD / RU LEAD 0830 => 0830 0830
IN TIME 0900. VL (LEAD) & RU (LEAD) IN TIME 0830 => 0830 0830
IN TIME 0900 VL 1 AND RU 1 0830 => 0900 0830 ?
IN TIME 0900 || VL 1 AND RU 1 0830 => 0830 0830
VL 1 AND RU 1 IN TIME 0830, REST 0900 => 0830 0830
VL LEAD AND RU LEAD IN TIME 0900 => 0900 0900
0900 VL BFM AND 1000 RU ACM => 0900 1000
VL BFM 0900 AND RU ACM 1000 => 0900 1000
0900 VL BFM AND RU ACM 1000 => 0900 1000
IN TIME 0900, VL TO DO WX, RU 0830 => 0900 0830
IN TIME 0900, VL WX, RU 0830 => 0900 0830
IN TIME 0900 || VL WX, RU NOTAMS 0830 => 0900 0830 ?
IN TIME 0900. VL WX, RU NOTAMS 0830 => 0900 0830 ?
IN TIME 0900, VL TO DO WX AND RU 0830 => 0900 0830 ?
IN TIME 0900. VL TO DO WX AND RU TO SET UP BY 0830 => 0900 0830 ?
IN TIME 0900, VL TO DO WX AND RU 1000 => 0900 1000
@VL=01:30,RU=02:30
IN TIME 2300. VL LEAD AND RU LEAD 2230 => p2230 p2230
@VL=12:40,RU=13:40,TG=14:40
VL 1000, RU (ACM) AND TG (SAT) 0900 => 1000 0900 0900
VL 1000, RU ACM AND TG SAT 0900 => 1000 0900 0900
VL 1000, RU ACM, TG SAT 0900 => 1000 1000 0900 ?
IN TIME 0900, RU LEAD, TG LEAD IN TIME 0830 => 0900 0900 0830 ?
IN TIME 0900 || VL LEAD AND RU LEAD AND TG LEAD 0830 => 0830 0830 0830
IN TIME 0900. RU TO DO WX AND TG TO DO NOTAMS, IN BY 0830 => 0900 0900 0830 ?
@VL=12:40,RU=13:40
IN TIME 0900 VL BFM, RU ACM => 0900 0900
IN TIME 0900 VL WX, RU NOTAMS => 0900 0900
IN TIME 0900 VL: BFM, RU: ACM => 0900 0900
IN TIME 0900 VL BFM / RU ACM => 0900 0900
IN TIME 0900 VL BFM - RU ACM => 0900 0900
IN TIME 0900 VL BFM. RU ACM => 0900 0900
IN TIME 0900 RU ACM, VL BFM => 0900 0900
IN TIME 0900: VL BFM, RU ACM => 0900 0900
IN TIME 0900 VL - BFM, RU - ACM => 0900 0900
ALL IN 0900 VL BFM, RU ACM => 0900 0900
0900H: IN TIME VL BFM, RU ACM => 0900 0900
IN TIME 0900 VL BFM, RU ACM 1000 => 0900 1000
IN TIME 0900 VL BFM, RU TO DO WX => 0900 0900
IN TIME 0900 VL BFM => 0900 - ?
IN TIME 0900 VL (BFM) => 0900 - ?
IN TIME 0900 VL - BFM => 0900 - ?
IN TIME 0900. VL (BFM) => 0900 - ?
IN TIME 0900 VL (4) => 0900 -
IN TIME 0900 VL => 0900 -
VL BFM, RU ACM IN TIME 0900 => - 0900 ?
VL WX, RU NOTAMS IN TIME 0900 => - 0900 ?
RU LINEUP. VL SETTING UP IN TIME 0900 => 0900 - ?
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900 VL BFM, RU ACM, TG SAT => 0900 0900 0900
IN TIME 0900 VL BFM / RU ACM / TG SAT => 0900 0900 0900
IN TIME 0900 VL: BFM, RU: ACM, TG: SAT => 0900 0900 0900
IN TIME 0900 VL BFM, RU ACM => 0900 0900 - ?
VL BFM, RU ACM, TG SAT IN TIME 0900 => - - 0900 ?
IN TIME 0900 VL (BFM), RU (ACM) => 0900 0900 - ?
IN TIME 0900 VL (BFM), RU => 0900 0900 - ?
IN TIME 0900 VL, RU => 0900 0900 -
ALL IN TIME 0900 BAR TG => 0900 0900 -
@VL=12:40,RU=13:40
IN TIME 0900 SIM RU 1000 => 0900 0900
IN TIME 0900 SIM: RU 1000 => 0900 0900
IN TIME 0900 AND SIM RU 1000 => 0900 0900
IN TIME 0900 LUNCH FOR RU 1130 => 0900 0900
IN TIME 0900 NVG FITTING RU 1000 => 0900 1000 ?
IN TIME 0900 INTEL UPDATE FOR RU 1000 => 0900 1000 ?
IN TIME 0900 PHOTO VL 0945 => 0945 0900 ?
IN TIME 0900 + WX/NOTAMS RU 1000 => 0900 1000
IN TIME 0900 WX NOTAMS RU 1000 => 0900 1000
VL 0900 SIM RU 1000 => 0900 1000
IN TIME 0900 || SIM VL 1000, RU 1100 => 0900 0900
IN TIME 0900 || SIM: VL 1000 / RU 1100 => 0900 0900
IN TIME 0900 || SIM VL 1000 RU 1100 => 0900 0900
IN TIME 0900 || NVG FITTING VL 1000, RU 1100 => 1000 1100 ?
IN TIME 0900, INTEL UPDATE VL 1000, RU 1015 => 1000 1015 ?
IN TIME 0900 || VL SIM 1000, RU 1100 => 0900 1100
IN TIME 0900 || SIM VL 1000. RU 1100 => 0900 1100
IN TIME 0900 || WX: VL 1000, RU 1100 => 1000 1100 ?
SIM 1000 (RU) / 0900 IN TIME => - 0900 ?
LUNCH 1000 RU / 0900 IN TIME => - 0900 ?
SIM AT 1000 FOR RU - 0900 IN TIME => 0900 0900
SIM 1000 RU, IN TIME 0900 => 0900 0900
@VL=12:40,RU=13:40
IN TIME 0900 + WX/NOTAMS SIM RU 1000 => 0900 0900
IN TIME 0900 + WX/NOTAMS PHOTO FOR VL 1000 => 1000 0900 ?
IN TIME 0900 + WX/NOTAMS SIM 1000 VL => 1000 0900 ?
SIM AT 1000 FOR RU + IN TIME 0900 => 0900 0900
@VL=12:40,RU=13:40
IN TIME 0600, RU ACM, IN BY 0700 => 0600 0600 ?
IN TIME 0600, RU ACM, REPORT BY 0700 => 0600 0600 ?
IN TIME 0600, RU ACM, REPORT 0700 => 0600 0600 ?
IN TIME 0600, RU ACM, 0700 => 0600 0600 ?
IN TIME 0600, RU TO DO WX. REPORT BY 0700 => 0600 0600 ?
IN TIME 0600, VL LATE, IN BY 0700 => 0600 0600 ?
IN TIME 0600, RU HERE BY 0700 => 0600 0600 ?
IN TIME 0600, VL BE HERE BY 0700 => 0600 0600 ?
IN TIME 0600, VL AT WORK BY 0700 => 0600 0600 ?
IN TIME 0600, VL READY BY 0700 => 0600 0600 ?
IN TIME 0600, VL IN OPS BY 0700 => 0600 0600 ?
IN TIME 0600, RU TO BE IN SQN BY 0700 => 0600 0600 ?
IN TIME 0600, RU TO DO WX BY 0700 => 0600 0600
IN TIME 0600, RU ACM BY 0700 => 0600 0600
IN TIME 0600, RU TO SET UP OPS ROOM BY 0700 => 0600 0600
IN TIME 0600, RU ACM, SIM 0700 => 0600 0600
IN TIME 0600, RU TO DO WX, BRIEF 0720 => 0600 0600
IN TIME 0600, RU TO DO WX, ROOM OPENS 0700 => 0600 0600
IN TIME 0600, RU IN BY 0700 => 0600 0700
IN TIME 0400, RU ACM 1000 => 0400 0400 n ?
@VL=12:40,RU=13:40
IN TIME 0900\nVL\nIN TIME 1000\nRU => 0900 1000
IN TIME 0900\n(VL)\nIN TIME 1000\n(RU) => 0900 1000
IN TIME\n0900\nVL\n1000\nRU => 0900 1000
0900 IN TIME\nVL\n1000 IN TIME\nRU => 0900 1000
0900\nVL\n1000\nRU => 0900 1000
VL\nIN TIME 0900\nRU\nIN TIME 1000 => 0900 1000
IN TIME 0900\nVL => 0900 0900
IN TIME 0900\nVL\nRU 1000 => 0900 1000
IN TIME 0900\nVL 1000\nRU => 1000 0900
IN TIME 0900\nVL TO DO WX\nBRIEF 1020\nRU TO BRING NVG => 0900 0900
IN TIME 0400, VL ACM 1000 => 0400 0400 n ?
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900\nVL/RU\nIN TIME 1000\nTG => 0900 0900 1000
IN TIME 0900\nVL AND RU\nIN TIME 1000\nTG => 0900 0900 1000
IN TIME 0900\nVL\n1000\nRU\n1100\nTG => 0900 1000 1100
@VL=01:30,RU=02:30
IN TIME 2200\nVL\nIN TIME 2300\nRU => p2200 p2300
@VL=12:40,RU=13:40
IN TIME 0900. SIM - VL 1000 / RU 1100 => 1000 1100 ?
@VL=12:40,RU=13:40
VL IN TIME 0900 LEAD WX, RU 1000 => 0900 1000
WX BY VL, RU AT 1000, IN TIME 0900 => 0900 0900 ?
IN TIME 0900. BRIEF VL 1020 RU 1120 => 0900 0900
@VL=12:40,RU=13:40,TG=14:40
0900 VL, RU 1000 TG => 0900 0900 1000
0900 - VL, RU 1000 - TG => 0900 0900 1000
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900\nVL\nRU\nIN TIME 1000\nTG => 0900 0900 1000
IN TIME 0900\nVL\nIN TIME 1000\nRU\nTG => 0900 1000 1000
IN TIME\n0900\nVL\nRU\n1000\nTG => 0900 0900 1000
IN TIME 0900\nVL\nRU\nTG => 0900 0900 0900
@VL=12:40,RU=13:40
IN TIME 0900\nVL\nRU\nBRIEF 1020 => 0900 0900
IN TIME 0900\nVL\nBRIEF 1020\nRU => 0900 0900
IN TIME 0830 VL BFM, IN TIME 0930 RU ACM => 0830 0930
IN TIME 0830 + WX/NOTAMS, RU 0930 => 0830 0930
VL (BFM) 0830 / RU (ACM) 0930 => 0830 0930
IN TIME 0830. VL 0800 TO SET UP BRIEF ROOM => 0800 0830
IN TIME 0830, VL TO SET UP BRIEF ROOM BY 0900 => 0830 0830
VL BFM\nRU ACM\nIN TIME 0830 => 0830 0830
RU SIM 0930. IN TIME 0830 => 0830 0830
IN TIME 0830 || GYM VL 0930 / RU 1000 => 0830 0830
@VL=01:40,RU=02:40
IN TIME 2130 VL BFM, RU ACM => p2130 p2130
IN TIME 2330, RU HERE BY 0030 => p2330 p2330 ?`
/* A FORMATION'S OWN LINE, where another line gave its own time up for the wave's (the second walk, 24 Dec 26): his line's time is his, earlier or later, and no note is
   left; a line of his that has no time, or only another event's, changes nothing */
const OWN_LINE = String.raw`
@VL=12:40,RU=13:40
IN TIME 0900, RU ACM 1000 || RU IN TIME 1000 => 0900 1000
RU IN TIME 1000 || IN TIME 0900, RU ACM 1000 => 0900 1000
IN TIME 0900, RU SIM 1000 || RU IN TIME 1000 => 0900 1000
RU IN TIME 1000 || IN TIME 0900, RU SIM 1000 => 0900 1000
IN TIME 0900, RU TO DO WX || RU IN TIME 1000 => 0900 1000
IN TIME 0900, RU BFM || RU IN TIME 1000 => 0900 1000
IN TIME 0900, RU ACM 1000 || RU IN TIME 1100 => 0900 1100
IN TIME 0900, RU ACM 1000 || RU IN TIME 0900 => 0900 0900
IN TIME 0900, RU ACM 1000 || RU IN TIME 0800 => 0900 0800
IN TIME 0900, RU ACM 1000 || 1000 RU => 0900 1000
IN TIME 0900, VL ACM 1000 || VL IN TIME 1000 => 1000 0900
IN TIME 0900, RU ACM 1000, VL ACM 1030 || RU IN TIME 1000 => 0900 1000 ?
IN TIME 0900, RU ACM 1000, VL ACM 1030 || RU IN TIME 1000 || VL IN TIME 1030 => 1030 1000
IN TIME 0900, RU ACM 1000 || IN TIME 0830, RU SIM 0930 || RU IN TIME 1000 => 0830 1000
IN TIME 0900 + SIM 1020 FOR RU || RU IN TIME 1000 => 0900 1000
IN TIME 0900, RU ACM 1000\nRU IN TIME 1000 => 0900 1000
IN TIME 0900\nRU ACM 1000\nRU IN TIME 1000 => 0900 1000
IN TIME 0900 || RU ACM 1000 || RU IN TIME 1000 => 0900 1000
IN TIME 0900 || RU ACM 1000 => 0900 1000 ?
IN TIME 0900, RU ACM 1000 || RU SIM 1020 => 0900 0900 ?
IN TIME 0900, RU ACM 1000 || LUNCH WITH RU 1130 => 0900 0900 ?
IN TIME 0900, RU ACM 1000 || RU BRIEF 1120 => 0900 0900 ?
IN TIME 0900, RU ACM 1000 || RU TO DO WX => 0900 0900 ?
IN TIME 0900, RU ACM 1000 || RU IN TIME TBC => 0900 0900 ?
IN TIME 0900, RU ACM 1000 || RU IN TIME 07:0 => 0900 0900 n ?
IN TIME 0900, RU SIM 1000 || RU SIM 1020 => 0900 0900
IN TIME 0900, RU ACM 1000 || IN TIME 0830 => 0830 0830 ?
IN TIME 0830 || IN TIME 0900, RU SIM 1000 => 0830 0830
IN TIME 0900, RU ACM 1000 || IN TIME 0930 => 0900 0900 ?
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900, RU ACM 1000 || RU IN TIME 1000 => 0900 1000 0900
IN TIME 0900, RU ACM 1000, TG ACM 1100 || RU IN TIME 1000 => 0900 1000 0900 ?
IN TIME 0900, RU ACM 1000, TG ACM 1100 || RU IN TIME 1000 || TG IN TIME 1100 => 0900 1000 1100
IN TIME 0900, RU ACM 1000 || RU/TG IN TIME 1000 => 0900 1000 1000
@VL=01:30,RU=02:30
IN TIME 2200, RU ACM 2330 || RU IN TIME 2330 => p2200 p2330
RU IN TIME 0010 || IN TIME 2200, RU ACM 2330 => p2200 0010
IN TIME 2200, RU SIM 0015 || RU IN TIME 0015 => p2200 0015`
/* The fourth blind read's lines (the wave's time, one formation's own, then another's brief; BEFORE and AFTER ahead of a stop; two men's events with no stop; a job in a
   bracket or past a dash), and the lines of STILL that came right with them */
const FOURTH = String.raw`
@VL=12:40,RU=13:40
IN TIME 0900, RU IN TIME 1000, VL BRIEF 1020 => 0900 1000
IN TIME 0900. RU IN TIME 1000. VL BRIEF 1020. => 0900 1000
IN TIME 0900; RU IN TIME 1000; VL BRIEF 1020 => 0900 1000
IN TIME 0900 / RU IN TIME 1000 / VL BRIEF 1020 => 0900 1000
IN TIME 0900 - RU IN TIME 1000 - VL BRIEF 1020 => 0900 1000
IN TIME 0900 (RU IN TIME 1000) VL BRIEF 1020 => 0900 1000
IN TIME 0900 (RU 1000), VL BRIEF 1020 => 0900 1000
IN TIME 0900 (RU 1000). VL (BRIEF 1020) => 0900 1000
IN TIME 0900\nRU IN TIME 1000\nVL BRIEF 1020 => 0900 1000
IN TIME 0900 || RU IN TIME 1000, VL BRIEF 1020 => 0900 1000
IN TIME 0900, RU IN TIME 1000 || VL BRIEF 1020 => 0900 1000
IN TIME 0900, RU 1000, VL BRIEF 1020 => 0900 1000
IN TIME 0900, RU 1000, VL 1020 BRIEF => 0900 1000
IN TIME 0900, RU 1000, BRIEF 1020 VL => 0900 1000
IN TIME 0900, 1000 RU, VL BRIEF 1020 => 0900 1000
ALL IN 0900, RU 1000, VL BRIEF 1020 => 0900 1000
0900H: IN TIME, RU 1000, VL BRIEF 1020 => 0900 1000
REPORT 0900. RU REPORT 1000. VL BRIEF 1020 => 0900 1000
IN TIME 0900 + WX/NOTAMS, RU 1000, VL BRIEF 1020 => 0900 1000
IN TIME 0900, VL BRIEF 1020, RU IN TIME 1000 => 0900 1000
IN TIME 0900. RU IN TIME 1000. VL BRIEF 1020. RU BRIEF 1120 => 0900 1000
IN TIME 0900, RU 1000, VL BRIEF 1020, RU BRIEF 1120 => 0900 1000
IN TIME 0900 (RU 1000), VL BRIEF 1020, RU BRIEF 1120 => 0900 1000
IN TIME 0900 / RU 1000 / VL BRIEF 1020 / RU BRIEF 1120 => 0900 1000
IN TIME 0900 - RU 1000 - VL BRIEF 1020 - RU BRIEF 1120 => 0900 1000
IN TIME 0900, RU 1000. BRIEF: VL 1020, RU 1120 => 0900 1000
IN TIME 0900, RU IN TIME 1000, VL STEP 1155 => 0900 1000
IN TIME 0900, RU IN TIME 1000, VL T/O 1240 => 0900 1000
IN TIME 0900, RU IN TIME 1000, VL TO SET UP FOR MASS BRIEF 1030 => 0900 1000
IN TIME 0900, RU IN TIME 1000, MASS BRIEF 1030 => 0900 1000
VL IN TIME 0900 BRIEF 1020, RU IN TIME 1000 BRIEF 1120 => 0900 1000
VL BRIEF 1020, IN TIME 0900 => 0900 -
RU IN TIME 1000, VL BRIEF 1020 => 1000 1000
@VL=20:40,RU=21:40
IN TIME 1600, RU IN TIME 1700, VL BRIEF 1740 => 1600 1700
@VL=01:40,RU=02:40
IN TIME 2130, RU IN TIME 2230, VL BRIEF 2330 => p2130 p2230
IN TIME 2130 (RU 2230), VL BRIEF 2330, RU BRIEF 0030 => p2130 p2230
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900, RU IN TIME 1000, VL BRIEF 1020, TG BRIEF 1030 => 0900 1000 0900
IN TIME 0900. TG IN TIME 1100. VL BRIEF 1020. RU BRIEF 1120. => 0900 0900 1100
IN TIME 0900 / TG IN TIME 1100 / VL BRIEF 1020 / RU BRIEF 1120 => 0900 0900 1100
IN TIME 0900 (TG 1100), VL BRIEF 1020, RU BRIEF 1120, TG BRIEF 1220 => 0900 0900 1100
IN TIME 0900 || TG IN TIME 1100, VL BRIEF 1020, RU BRIEF 1120 => 0900 0900 1100
@VL=12:40,RU=13:40
VL IN TIME 0900 (GYM BEFORE), RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 (DAY BEFORE), RU IN TIME 1000 => 0900 1000
VL IN TIME 0900, SIM AFTER, RU IN TIME 1000 => 0900 1000
VL IN TIME 0900. GYM AFTER. RU IN TIME 1000. => 0900 1000
VL IN TIME 0900 - GYM AFTER - RU IN TIME 1000 => 0900 1000
VL IN TIME 0900 / GYM AFTER / RU IN TIME 1000 => 0900 1000
VL 0900 (SIM AFTER). RU 1000 => 0900 1000
RU IN TIME 1000 (GYM BEFORE), VL IN TIME 0900 => 0900 1000
VL IN TIME 0900 AFTER RU => 0900 0900
IN TIME 0900. WX/NOTAMS BY VL => 0900 0900
IN TIME 0900. WX/NOTAMS BY: VL => 0900 0900
IN TIME 0900 || SIM WITH (RU) 1100 => 0900 0900
IN TIME 0900 VL SIM 1000 RU SIM 1100 => 0900 1000 ?
IN TIME 0900 VL LUNCH 1130 RU LUNCH 1200 => 0900 1130 ?
IN TIME 0900 VL MEDICAL 1000 RU DENTAL 1030 => 0900 1000 ?
REPORT 0900 VL GYM 1000 RU GYM 1100 => 0900 1000 ?
0900 IN TIME VL SIM 1000 RU SIM 1100 => 0900 1000 ?
IN TIME 0900 VL BFM 1000 RU ACM => 0900 1000
IN TIME 0900 VL BFM 1000 RU ACM. BRIEF 1120 => 0900 1000
IN TIME 0900 VL BFM 1000 RU ACM 1100 => 0900 1000 ?
@VL=20:40,RU=21:40
IN TIME 1600 VL DINNER 1800 RU DINNER 1830 => 1600 1800 ?
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900 VL SIM 1000 RU SIM 1100 TG SIM 1200 => 0900 1000 1100 ?
IN TIME 0900 VL BFM 1000 RU ACM 1100 TG SAT => 0900 1000 1100
IN TIME 0900 VL SIM 1000 RU SIM 1100 => 0900 1000 - ?
@VL=12:40,RU=13:40
IN TIME 0900. RU IN TIME 1000. VL (WX) => 0900 1000
IN TIME 0900. RU IN TIME 1000. VL - WX => 0900 1000
IN TIME 0900. RU IN TIME 1000. VL - WX/NOTAMS => 0900 1000
IN TIME 0900. RU IN TIME 1000. WX - VL => 0900 1000
IN TIME 0900, RU 1000, VL (WX) => 0900 1000
IN TIME 0900, RU 1000, VL - WX => 0900 1000
IN TIME 0900, RU 1000, WX - VL => 0900 1000
IN TIME 0900 / RU 1000 / VL (WX) => 0900 1000
IN TIME 0900 - RU 1000 - VL (WX) => 0900 1000
IN TIME 0900; RU 1000; VL (WX) => 0900 1000
IN TIME 0900\nRU 1000\nVL (WX) => 0900 1000
IN TIME 0900\nRU 1000\nVL - WX => 0900 1000
IN TIME 0900 || RU 1000 || WX - VL => 0900 1000
IN TIME 0900, VL (WX), RU 1000 => 0900 1000
VL (WX), RU 1000, IN TIME 0900 => 0900 1000
VL (WX), IN TIME 0900 => 0900 - ?
IN TIME 0900. VL (WX) => 0900 - ?
IN TIME 0900. VL (WX), RU (NOTAMS) => 0900 0900
VL (BFM) 0900, RU (ACM) 1000 => 0900 1000
VL (BFM), 0900. RU (ACM), 1000 => 0900 1000 ?
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900. TG IN TIME 1100. VL (WX), RU (NOTAMS) => 0900 0900 1100
IN TIME 0900. TG IN TIME 1100. VL - WX, RU - NOTAMS => 0900 0900 1100
@VL=12:40,RU=13:40
VL BFM, IN TIME 0900 || LUNCH 1130 => 0900 1130 ?
IN TIME 0900 VL ON WX || LUNCH 1130 => 0900 1130 ?
IN TIME 0900 VL BRIEF 1020 || LUNCH 1130 => 0900 1130 ?
IN TIME 0900 || LUNCH 1130 => 0900 0900
IN TIME 0900 VL AND RU || LUNCH 1130 => 0900 0900
VL IN TIME 0900 || RU IN TIME 1000 || LUNCH 1130 => 0900 1000
VL IN TIME 0900 || IN TIME 1000 => 0900 1000
IN TIME 0900: VL LUNCH 1130, RU LUNCH 1200 => 0900 0900
IN TIME 0900: VL SIM 1000, RU SIM 1100 => 0900 0900
IN TIME 0900, VL LUNCH 1130, RU LUNCH 1200 => 0900 0900
IN TIME 0900 - VL LUNCH 1130, RU LUNCH 1200 => 0900 0900
VL / RU 0900 / 1000 => 0900 1000
VL / RU: 0900 / 1000 => 0900 1000
VL/RU IN TIME: 0900 / 1000 => 0900 1000
VL/RU 0900/1000 => 0900 1000
0900 / 1000 VL / RU => 0900 1000
VL 0900 / 1000 RU => 0900 1000
VL 0900 / RU 1000 => 0900 1000
VL AND RU 0900 / BRIEF 1020 => 0900 0900
MET BRIEF 0830. VL IN TIME 0900 => 0900 -
MET BRIEF 0830. IN TIME 0900 => 0900 0900
MASS BRIEF 0830, VL 0900, RU 1000 => 0900 1000
BRIEF 0830. VL IN TIME 0900 => 0900 -
VL BFM - 0900, RU ACM - 1000 => 0900 1000
VL BFM - 0900 / RU ACM - 1000 => 0900 1000
VL BFM - 0900\nRU ACM - 1000 => 0900 1000
VL BFM - 0900 || RU ACM - 1000 => 0900 1000
VL - 0900, RU - 1000 => 0900 1000
IN TIME 0900 VL BFM - 1000 RU ACM => 0900 1000
IN TIME 0900, RU ACM - 1000 => 0900 0900 ?
@VL=12:40,RU=13:40
VL (T/O 1240) 0900, RU (T/O 1340) 1000 => 0900 1000
IN TIME 0900 BRIEF 1020 VL; IN TIME 1000 BRIEF 1120 RU => 0900 1000
IN TIME 0900 BRIEF 1020 VL, IN TIME 1000 BRIEF 1120 RU => 0900 1000
IN TIME 0900 BRIEF 1020 (VL). IN TIME 1000 BRIEF 1120 (RU). => 0900 1000
IN TIME 0900 BRIEF 1020 FOR VL, IN TIME 1000 BRIEF 1120 FOR RU => 0900 1000
IN 0900 BRIEF 1020 VL, IN 1000 BRIEF 1120 RU => 0900 1000
0900 IN 1020 BRIEF VL, 1000 IN 1120 BRIEF RU => 0900 1000
0900 IN TIME 1020 BRIEF VL. 1000 IN TIME 1120 BRIEF RU. => 0900 1000
IN TIME 0900 T/O 1240 VL, IN TIME 1000 T/O 1340 RU => 0900 1000
IN TIME 0900 T/O 1240 (VL), IN TIME 1000 T/O 1340 (RU) => 0900 1000
REPORT 0900 BRIEF 1020 VL; REPORT 1000 BRIEF 1120 RU => 0900 1000
IN TIME 0900 STEP 1155 VL; IN TIME 1000 STEP 1255 RU => 0900 1000
IN TIME 0900/BRIEF 1020 VL, IN TIME 1000/BRIEF 1120 RU => 0900 1000
VL (T/O 1240): 0900, RU (T/O 1340): 1000 => 0900 1000
VL T/O 1240, 0900. RU T/O 1340, 1000. => 0900 1000
IN 0900 BRIEF 1020 STEP 1155 VL, IN 1000 BRIEF 1120 STEP 1255 RU => 0900 1000
IN TIME 0900 BRIEF 1020 STEP 1155 T/O 1240 VL. IN TIME 1000 BRIEF 1120 STEP 1255 T/O 1340 RU. => 0900 1000
0900 IN TIME, 1020 BRIEF, VL. 1000 IN TIME, 1120 BRIEF, RU => 0900 1000
IN TIME 1000 BRIEF 1120 RU, IN TIME 0900 BRIEF 1020 VL => 0900 1000
IN TIME 0900 BRIEF 1020 VL. IN TIME 1000 BRIEF 1120 RU. => 0900 1000
IN TIME 0900 STEP 1155 VL / IN TIME 1000 STEP 1255 RU => 0900 1000
@VL=12:40,RU=13:40
IN TIME 0900. VL (WX). RU STEP 1155 => 0900 0900
IN TIME 0900 / VL STEP 1155 / 1030 RU => 0900 1030
RU IN TIME 1030, VL BRIEF 1020 => 1030 1030 ?
IN TIME 0900. RU BRIEF 0830 => 0900 0900 ?
IN TIME 0900. BRIEF 0830 => 0900 0900 ?
0900H: IN TIME - VL 1020 BRIEF - 1030 FOR RU - BRIEF 1150 => 0900 1030
IN TIME 0900, VL (WX), RU BFM 1030 => 0900 0900 ?
VL T/O 1240, 1140 RU => - - ?
VL IN TIME 1030, BRIEF 1020 => 1030 - ?
0900 IN TIME - WX - VL - 1030 - RU (BRIEF 1150) => 0900 1030
STEP 0830 / VL 0900 => 0900 -
STEP 0830, VL 0900, RU 1000 => 0900 1000
T/O 0830. VL IN TIME 0900 => 0900 -
VL BFM - 0900 - RU ACM - 1000 => 0900 1000
VL BFM / 0900, RU ACM / 1000 => 0900 1000
VL ACM - 1000 => 1000 -
RU TANKER - 1000, VL 0900 => 0900 1000
IN TIME 0900, VL (IN 1000), RU (WX) => 1000 0900
WX - VL, NOTAMS - RU, IN TIME 0900 => 0900 0900
IN TIME 0900, NVG - VL, RU 1000 => 0900 1000
VL RU 0900 / 1000 => 0900 1000
VL AND RU 0900 / 1000 => 0900 1000
VL/RU IN TIME 0900 / 1000 => 0900 1000
IN TIME 0900: VL SIM 1130, RU SIM 1230 => 0900 0900
VL 0900, SIM AFTER, RU 1000 => 0900 1000
VL 0900 (GYM BEFORE), RU 1000 => 0900 1000
VL STEP 1155, 0900. RU STEP 1255, 1000. => 0900 1000
IN TIME 0900 VL (SIM AFTER), RU 1000 => 0900 1000
IN TIME 0900 (WX BEFORE) RU 1000 => 0900 1000
VL IN 0900 (GYM AFTER), RU 1000 => 0900 1000
@VL=12:40,RU=13:40,TG=14:40
1000 VL / RU 1030 / 1100 TG => 1000 1030 1100
1000 (VL) / RU IN 1030 / 1100 (TG) 1220 BRIEF 1355 STEP => 1000 1030 1100
REPORT 0900 / VL 1020 BRIEF / RU TO DO WX / REPORT 1100 TG => 0900 0900 1100
1000 - VL 1120 BRIEF - 1030 - RU 1150 BRIEF - 1100 - TG 1220 BRIEF => 1000 1030 1100
1000: VL 1120 BRIEF / WX - RU / TG BRIEF 1020 / ALL IN 0900 => 1000 0900 0900
ALL IN 0900 / VL (BRIEF 1020) / RU STEP 1155 / IN 1100 TG / BRIEF 1220 => 0900 0900 1100
IN TIME 0900 / VL (WX) / 1030 - RU / 1100 - TG => 0900 1030 1100
BRIEF 1020 VL, RU IN TIME 1030, TG BRIEF 1020, IN TIME 0900 => - 1030 0900 ?
VL - 1100 TO DO WX - RU - 1000 - TG - 0900 => 1100 1000 0900`
/* rows the cut parts though the row read whole has a note: each half is plain, and pinned so */
const CUT_SILENT = String.raw`
101 0900 202 1000
101 IN TIME 0900, 202 IN TIME 1000
VL LEAD 0900 VL WINGMAN 0930 RU LEAD 1000
0830 VL WX, 0900 ALL, 1000 MASS BRIEF
0830 VL, 0900 ALL
0830 VL, 0900 EVERYONE
VL 1,2 IN TIME 0900. RU 1,2 IN TIME 1000
0900 VL (4), RU (2) ACM 1000
IN TIME 0900 VL, RU 1000
VL 0900 - 1000 RU SIM 1100`.trim().split('\n')
/* …and those that are not: the line, what a person means, what the app gives today */
const STILL = String.raw`
ALL IN 0900 - VL - 1000 - RU (BRIEF 1020) => 1000 0900 => 0900 1000
VL LEAD 0900, REST 0930 => 0900 - => 0900 0930
IN TIME 0900 VL WX RU NOTAMS LUNCH 1130 => 0900 0900 => 0900 1130
SIM 1000 RU IN TIME 0900 => 0900 0900 => - 0900
NVG FITTING AT 1000 FOR RU 0900 IN TIME => 0900 0900 => - 0900
0900 1000 RU => 0900 1000 => - 0900
VL 0900 - 1240 T/O => 0900 - => - - ?
VL 0900 - 1020 BRIEF - 1155 STEP => 0900 - => - - ?
0900 VL BRIEF CANX => 0900 - => - - ?
0900 VL 1000 RU T/O NO CHANGE => 0900 1000 => 0900 0900
0900 VL PREPS BRIEF => 0900 - => - - ?
VL 0900 PRINT BRIEF PACKS => 0900 - => - - ?
VL 0900, BRIEF AFTER RU ARRIVES 1000 => 0900 1000 => 0900 0900
VL IN TIME 1HR PRIOR TO 1020 BRIEF, RU IN TIME 1000 => - 1000 n => 1020 1000
IN TIME FOR 1020 BRIEF IS 0900 => 0900 0900 => 1020 1020 ?
IN TIME FOR 1020 BRIEF: VL 0900 => 0900 - => 1020 - ?
RU 1000/0900 VL => 0900 1000 => 1000 1000
VL 0900/1000 RU => 0900 1000 => 0900 0900
VL 0900 STEP TOGETHER WITH RU => 0900 0900 => - -
0900 VL 1000 RU BRIEF TOGETHER => 0900 1000 => 0900 0900
0900 VL T/O NO CHANGE 1000 RU => 0900 1000 => - - ?
0900 VL T/O ON TIME 1000 RU => 0900 1000 => - - ?
VL 0900 T/O SAME, RU 1000 T/O SAME => 0900 1000 => - - ?
VL 0900 STEP LATER => 0900 - => - -
0900 VL DRAW BRIEF BOARD, 1000 RU => 0900 1000 => - - ?
0900 VL COLLECT STEP KIT => 0900 - => - - ?
VL MSN 1021 0900 => 0900 - => 1021 - ?
VL REPORT TO BLDG 1010 AT 0900 => 0900 - => 1010 - ?
VL IN TIME AT BLDG 1010 0900 => 0900 - => 1010 - ?
VL IN TIME 30 MIN BEFORE RU 1000 => - 1000 n => - - n
VL TOT 1310 IN 0900 => 0900 - => p1310 - n ?
IN 0900 B 1020 S 1155 T 1240 VL; IN 1000 B 1120 S 1255 T 1340 RU => 0900 1000 => 1240 1340 ?
VL TO BRIEF RU AT 1000, IN TIME 0900 => 0900 - => 0900 0900
0900 VL 1000 RU MASS BRIEF BLDG 12 => 0900 1000 => 0900 0900
@VL=09:00,RU=13:40
MASS BRIEF 0800 FOR VL. RU 1000. => - 1000 => - - ?
@VL=12:40,RU=13:40,TG=14:10
VL RU TG 0900 1000 1030 => 0900 1000 1030 => 0900 0900 0900
1000 RU TG VL 0900 => 0900 1000 1000 => 0900 1000 0900
@VL=12:40,RU=13:40
0830H: VL WX, 0900H: ALL IN => 0830 0900 => 0830 - ?
0830 VL SET UP, 0900 IN TIME => 0830 0900 => 0830 - ?
VL TO DO WX AT 0830, IN TIME 0900 => 0830 0900 => 0900 0900 ?
0800 RU TO SET UP, 0900 ALL IN => 0900 0800 => - 0800 ?
IN TIME 0900 BRIEF 1020 VL IN TIME 1000 BRIEF 1120 RU => 0900 1000 => 1000 0900
0900 BRIEF 1020 VL, 1000 BRIEF 1120 RU => 0900 1000 => 1020 1020 ?
IN TIME 0900 BRIEF 1020 VL, 1000 BRIEF 1120 RU => 0900 1000 => 0900 0900
0900 - 1020 BRIEF - 1155 STEP - 1240 T/O => 0900 0900 => - -
VL 0900/1020 BRIEF => 0900 - => - - ?
0900/1020 BRIEF VL => 0900 - => - - ?
RU 1000/0900 VL/BRIEF 1130 => 0900 1000 => 1000 1000 ?
RU IN TIME 1000/0900 VL IN TIME => 0900 1000 => - 1000 n
VL IN TIME 1020 BRIEF => - - n => 1020 -
VL IN TIME TBC 1020 BRIEF => - - n => 1020 -
VL 1-4 0900 RU 1-2 1000 => 0900 1000 => - 0900 n
VL (1240) 0900 RU (1340) 1000 => 0900 1000 => 1240 0900
0900 VL BRIEF CXL => 0900 - => - - ?
0900 VL BRIEF POSTPONED 1000 RU => 0900 1000 => - - ?
0900 VL BRIEF SAME 1000 RU BRIEF SAME => 0900 1000 => - -
0900 VL BRIEF VIA ZOOM 1000 RU => 0900 1000 => - - ?
0900 VL BRIEF ONLINE => 0900 - => - - ?
0900 VL WX BRIEF, 1000 RU NOTAMS => - 1000 => - - ?
0900 VL PRINT BRIEF SLIDES, 1000 RU WX => 0900 1000 => - - ?
VL 0900 HELP BRIEF, RU 1000 => 0900 1000 => 0900 0900
IN TIME 0900 VL T/O NO CHANGE 1000 RU => 0900 1000 => 0900 0900
0900: VL T/O NO CHANGE. 1000: RU => 0900 1000 => - - ?
0900 BRIEF 1020 VL => 0900 - => 1020 - ?
0900 BRIEF 1020 VL RU => 0900 0900 => 1020 1020 ?
0900H BRIEF 1020H (VL) => 0900 - => 1020 - ?
0900 / BRIEF 1020 / VL => 0900 - => 1020 - ?
0900 BRIEF 1020 STEP 1155 VL => 0900 - => 1155 - ?
0900 BRIEF 1020 STEP 1155 VL, 1000 BRIEF 1120 STEP 1255 RU => 0900 1000 => 1155 1155 ?
IN 0900 BRIEF 1020 STEP 1155 VL => 0900 0900 => 0900 - ?
IN TIME 0900 T/O 1240 VL => 0900 0900 => 0900 - ?
IN TIME 0900 SIM 1000 VL, IN TIME 1000 SIM 1100 RU => 0900 1000 => 1000 1100 ?
IN TIME 0900 SIM 1000 VL => 0900 - => 1000 0900 ?
IN TIME 0900, WX 0930 VL => 0900 - => 0900 0900 ?
IN TIME 0900 WALK 1155 VL => 0900 - => 1155 0900 ?
VL IN TIME 0900 RU IN TIME TBC 1020 BRIEF => 0900 - n => 0900 1020
RU IN TIME TBC 1240 T/O => - - n => - 1240
VL 0800, BRIEF 0900, RU 0930 => 0800 0930 => 0800 0800
VL 0800 BRIEF 0900 RU 0930 => 0800 0930 => 0800 0800
VL 0800 WX BRIEF 0830. RU 0930. => 0800 0930 => 0800 0800
WX BRIEF 0830 BY VL. RU 0930. => - 0930 => 0930 0930 ?
WX BRIEF 0830 VL, IN TIME 0900 => 0900 0900 => 0900 - ?
WX BRIEF 0830, ALL 0900 => 0900 0900 => - -
IN TIME 0900 VL + WX 0930, IN TIME 1000 RU + BIRDS 1030 => 0900 1000 => 0900 0900 ?
VL IN TIME 0900, RU SAME => 0900 - n => 0900 0900
VL 0900 SELF BRIEF => 0900 - => - - ?
IN TIME 0900 VL DOORS 0845 => 0900 - => 0845 0900
VL IN TIME 0900 UR 1000 => 0900 1000 => 0900 - ?
VL 0900, R 1000 => 0900 1000 => 0900 - ?
IN TIME 0900 VL SETTING UP PROJECTOR => 0900 0900 => 0900 - ?
IN TIME 0900 VL WX => 0900 0900 => 0900 - ?
VL IN CHARGE OF WX, IN TIME 0900 => 0900 0900 => 0900 - ?
VL RESPONSIBLE FOR WX, IN TIME 0900 => 0900 0900 => 0900 - ?
VL HAS WX. IN TIME 0900 => 0900 0900 => 0900 - ?
IN TIME 0900, WX VL => 0900 0900 => 0900 - ?
IN TIME 0900. BRIEF LEAD VL => 0900 0900 => 0900 - ?
IN TIME 0900. WX/NOTAMS: VL => 0900 0900 => 0900 - ?
IN TIME 0900, WX (VL) => 0900 0900 => 0900 - ?
IN TIME 0900 (WX - VL) => 0900 0900 => 0900 - ?
IN TIME 0900. NVG: VL => 0900 0900 => 0900 - ?
IN TIME 0900 + WX/NOTAMS (VL) => 0900 0900 => 0900 - ?
IN TIME 0900 VL PREPPING BRIEF => 0900 0900 => 0900 - ?
IN TIME 0900 VL IS DOING WX => 0900 0900 => 0900 - ?
VL SETTING UP, IN TIME 0900 => 0900 0900 => 0900 - ?
VL ON WX, IN TIME 0900 => 0900 0900 => 0900 - ?
VL HANDLES WX, IN TIME 0900 => 0900 0900 => 0900 - ?
VL: WX, IN TIME 0900 => 0900 0900 => 0900 - ?
VL PREPARES BRIEF, IN TIME 0900 => 0900 0900 => 0900 - ?
VL LEADS, IN TIME 0900 => 0900 0900 => 0900 - ?
IN TIME 0900 VL. RU 1 HR LATER => 0900 - n => 0900 0900
VL MANNING THE OPS DESK, IN TIME 0900 => 0900 0900 => 0900 - ?
IN TIME 0900, PROJECTOR IS VL'S => 0900 0900 => 0900 - ?
IN TIME 0900. COFFEE ON VL => 0900 0900 => 0900 - ?
VL OWES THE CAKE, ALL IN 0900 => 0900 0900 => 0900 - ?
IN TIME 0900. TANKER PLAN - VL => 0900 0900 => 0900 - ?
RU DUTY PHONE, IN TIME 0900 => 0900 0900 => - 0900 ?
IN TIME 0900, LATE LUNCH FOR RU => 0900 0900 => - 0900 ?
IN TIME 0900 VL CHAIRS MET BRIEF => 0900 0900 => 0900 - ?
IN TIME 0900. LINEUP CARDS: RU => 0900 0900 => - 0900 ?
IN TIME 0900 VL MASS BRIEF LEAD => 0900 0900 => 0900 - ?
VL HOT PIT CREW, IN TIME 0900 => 0900 0900 => 0900 - ?
IN TIME 0900, DENTAL 0730 FOR VL => 0900 0900 => 0730 0900
IN TIME 0900, RU BFM 1000 => 0900 1000 => 0900 0900 ?
ALL IN 0900, RU BFM 1000 => 0900 1000 => 0900 0900 ?
REPORT 0900, RU BFM 1000 => 0900 1000 => 0900 0900 ?
0900 VL AND RU ACM 1000 => 0900 1000 => 0900 0900
IN TIME 0900 VL, RU SQN PHOTO 0950 => 0900 0900 => 0900 0950
VL 0900, RU SQN PHOTO 0950 => 0900 0900 => 0900 0950
IN TIME 0900 RU 1000 VL TO DO WX => 0900 1000 => 1000 0900 ?
IN TIME 1000 VL, ALL ELSE IN 0900 => 1000 0900 => 0900 1000 ?
VL 0900 - 1000 RU SIM 1100 => 0900 1000 => 0900 1100
IN TIME 0900 RU 1000 VL => 0900 1000 => 1000 0900
IN TIME 0900 || 1000 VL TO DO WX RU => 0900 1000 => 1000 0900
REPORT 0900 MEETING 1130 VL => 0900 0900 => 1130 0900 ?
0900 ALL SIM 1130 FOR VL => 0900 0900 => 1130 0900 ?
IN TIME 0900 AND MEETING 1130 RU => 0900 0900 => 0900 1130 ?
0900VLRU 1000 => - 1000 n => 1000 1000
VL0900. REPORT 1000 => - - n => 1000 -
0900VL. REPORT 1000 => - - n => 1000 -
0900RU 1000 => - - n => - 1000
@VL=12:40,RU=13:40,TG=14:40
IN TIME 0900 VL AND RU 1000 => 0900 1000 - => 1000 1000 0900 ?
IN TIME 0900 VL AND TG - IN TIME 1000 RU SIM 1100 => 0900 1000 0900 => 0900 1100 1000`
