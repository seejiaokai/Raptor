/* A HEIGHT TYPED IN A WAVE'S IN-TIME LINE STAYS A HEIGHT (owner D4315, 22 Dec 26 — "For Q2 A is my answer. Fix it";
   [INTIME-BOX-HEIGHTS]; his ruling, ask him before changing). "500 FT" became "05:00 FT" on leaving the box, and where it
   stood before the line's real time crew rest and OIL read the formation in at 05:00.

   The other half is as much the point: a number that could honestly be a time reads exactly as it did. A lost in-time is
   silent, a misread height is in plain sight. So the old reader stands here word for word, and a sweep of every kind of
   time beside every kind of height is held against it. The grammar and the losses it accepts:
   docs/superpowers/specs/2026-12-22-intime-box-heights-design.md §3. */
import { describe, expect, it } from 'vitest'
import { intimeFold, intimeTime, waveInTime } from './events'
import { fltOilWin } from './oil'
import { parseReportingLines, reportingIssuesForWave, reportingSortKeys, resolveReporting } from './reporting'
import { intimeLineHTML } from '../ui/html'

const at = (hm: string) => +hm.slice(0, 2) * 60 + +hm.slice(3)
const said = (t: number | null) => t == null ? 'none' : `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`

/* the reader and the fold as they stood on 22 Dec 26, word for word — what "exactly as before" is measured against */
function oldTime(s: any) {
  const re = /(?:^|[^A-Za-z0-9])(?:(\d{1,2}):(\d{2})|(\d{3,4}))\s*[HL]?(?![A-Za-z0-9])/gi
  let m: any
  while ((m = re.exec(String(s || '')))) {
    const h = m[1] != null ? +m[1] : +m[3].slice(0, m[3].length - 2)
    const mi = m[1] != null ? +m[2] : +m[3].slice(-2)
    if (h < 24 && mi < 60) return h * 60 + mi
  }
  return null
}
function oldFold(s: any) {
  return String(s == null ? '' : s).replace(
    /(^|[^A-Za-z0-9])(?:(\d{1,2}):(\d{2})|(\d{3,4}))(\s*[HLhl]?)(?![A-Za-z0-9])/g,
    (all, lead, ch, cm, d4, suf) => {
      const h = ch != null ? +ch : +d4.slice(0, d4.length - 2)
      const mi = ch != null ? +cm : +d4.slice(-2)
      if (!(h < 24 && mi < 60)) return all
      return lead + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + suf
    })
}

/* its drawing, for lines with nothing to escape */
const oldDraw = (s: string) => s.replace(/^(\s*)((?:\d{1,2}:\d{2}|\d{3,4})\s*[HL]?)(?![0-9A-Za-z])/i, (_, sp, tok) => `${sp}<b>${oldFold(tok)}</b>`)

const HEIGHTS = [
  '500 FT', '500FT', '500ft', '1500 FT', '1500FT', '050 FT', '1,500 FT', '10,000 FT', '15000 FT', '500\u00a0FT',
  'FL 240', 'FL240', 'fl 240', 'FL 050', 'FL  240', 'A200', 'A22', 'Fl22',
  '500-1000 FT', '500 - 1000 FT', '500/1000 FT', '500 TO 1000 FT', '500 to 1000 ft', '500\u20131000 FT', '500\u20141000 FT', '1000-1500 FT', '1000/1500 FT',
  '500FT-1000FT', '500 FT/1000 FT', '10,000-15,000 FT', '1,500 - 2,500 FT', '500-1,000 FT', '500-10000 FT',
  'FL100-250', 'FL 100-250', 'FL100 - 250', 'FL100/250', 'FL100 TO 250', 'FL100\u2013250', 'FL 100-FL 250', 'FL50-120', 'A100-250', 'A100/250', 'A22-250', 'a80-120',
  '121.500', '121.5', '243.0', '300.25', '121.500MHZ', '121.5mhz',
  /* a frequency beside a height: neither may take the other's figures (22 Dec 26, the walk's designer) */
  '121.500/1000 FT', '121.5-500 FT', '1000 FT/121.500', '121.500 / 1000 FT', 'FL240/121.500',
]

describe('D4315 a height is no in-time, wherever it stands in the line', () => {
  it.each(HEIGHTS)('%s: stays as typed, and is read as nothing', h => {
    for (const s of [h, `${h} VL IN TIME`, `VL IN TIME ${h}`, `HELO ${h}, ${h} / WEST`, `IN TIME:${h}`, `(${h})`, `${h}.`]) {
      expect(said(intimeTime(s)), s).toBe('none')
      expect(intimeFold(s), s).toBe(s)
      expect(intimeLineHTML(s), s).not.toContain('<b>')
    }
  })
  it.each(HEIGHTS)('%s: the real time beside it is the in-time, on either side of it', h => {
    for (const t of ['0900', '09:00', '0900H', '9:00', '09:00L', '1745', '0930H']) {
      const want = said(oldTime(t)), folded = oldFold(t)
      for (const [a, b] of [[`VL ${h} IN TIME ${t}`, `VL ${h} IN TIME ${folded}`], [`${t} VL IN TIME ${h}`, `${folded} VL IN TIME ${h}`], [`${t}: ${h}`, `${folded}: ${h}`], [`${h} ${t} WX`, `${h} ${folded} WX`]]) {
        expect(said(intimeTime(a)), a).toBe(want)
        expect(intimeFold(a), a).toBe(b)
        expect(intimeFold(intimeFold(a)), a).toBe(b)
      }
    }
  })
  it('the drawing bolds and folds a leading time, never a leading height', () => {
    expect(intimeLineHTML('500 FT VL IN TIME 0900')).toBe('500 FT VL IN TIME 0900')
    expect(intimeLineHTML('121.500 MHZ')).toBe('121.500 MHZ')
    /* a time straight after a leading height does not lend it its bold: the height is written over with a letter, not a space */
    for (const h of HEIGHTS) expect(intimeLineHTML(`${h} 09:00 VL`), h).not.toContain('<b>')
    expect(intimeLineHTML('0900H: VL 500 FT')).toBe('<b>09:00H</b>: VL 500 FT')
    expect(intimeLineHTML('2590: bad')).toBe('<b>2590</b>: bad')
    expect(intimeLineHTML('500 FT <WX>')).toBe('500 FT &lt;WX&gt;')
  })
})

describe('D4315 a number that could be a time is still one', () => {
  it.each([
    ['0900 FT IN TIME', '09:00'], ['FL 0900 IN TIME', '09:00'], ['FL 900 IN TIME', '09:00'], ['FL 830 SHOW', '08:30'], ['FL 240H', '02:40'],
    ['1030-500 FT', '10:30'], ['1730-500FT WX', '17:30'], ['900 - 500 FT CEILING', '09:00'], ['1030-1500 FT', '10:30'], ['930-1500 FT', '09:30'], ['1030 TO 1500 FT', '10:30'],
    ['1000 - 1500 FT', '10:00'], ['0900-1000 FT', '09:00'], ['1030/500 FT', '10:30'], ['10:30-500 FT', '10:30'], ['10:00-1500 FT', '10:00'], ['10:00 FT', '10:00'], ['1000H-1500 FT', '10:00'],
    ['A1-1030 IN TIME', '10:30'], ['A330 - 1745 IN TIME', '17:45'], ['A10 - 1200', '12:00'], ['A200 - 0930', '09:30'], ['FL240 - 1300', '13:00'], ['FL240-930', '09:30'], ['FL240/930H', '09:30'], ['FL240 / 930', '09:30'], ['FL240 - 100H', '01:00'],
    ['1.0900 VL IN TIME', '09:00'], ['1.900 VL', '09:00'], ['VL IN TIME 900.2 SHIPS', '09:00'], ['0900.5 WX', '09:00'],
    /* each pins one part of the reading that a break showed no test held (22 Dec 26) */
    ['FL240-532 WX', '05:32'], ['A100-532', '05:32'], ['FL 240 H', '02:40'], ['FL240/930 L', '09:30'], ['FL 10:30 IN TIME', '10:30'], ['FL 10:30-11:30', '10:30'],
    ['230.5.1 WX', '02:30'], ['1.230.5 WX', '02:30'],
    ['A 200', '02:00'], ['PLAN A 0900', '09:00'], ['RAFL 240', '02:40'], ['1000 FTR', '10:00'], ['BLOCK 150-200', '01:50'], ['100 rounds', '01:00'], ['500 FEET', '05:00'],
  ])('%s is in at %s, as it was', (s, want) => {
    expect(said(oldTime(s)), 'the old reader').toBe(want)
    expect(said(intimeTime(s))).toBe(want)
  })

  it('THE SWEEP: every kind of time beside every kind of height reads as it did, but for the ranges the design names', () => {
    const joiners = [' ', '-', ' - ', '\u2013', '/', ' / ', ' TO ', ': ', ', '], lost: Record<string, number> = {}
    let lines = 0
    for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) {
      const hh = String(h).padStart(2, '0'), mm = String(m).padStart(2, '0'), want = h * 60 + m
      const times: [string, string][] = [[hh + mm, 'four'], [`${hh}:${mm}`, 'sure'], [`${hh + mm}H`, 'sure'], [`${hh}:${mm}L`, 'sure'], ...(h && h < 10 ? [[h + mm, 'three']] as [string, string][] : [])]
      for (const [t, kind] of times) for (const x of HEIGHTS) for (const j of joiners) for (const [s, first] of [[t + j + x, true], [x + j + t, false]] as const) {
        lines++
        const now = intimeTime(s)
        if (oldTime(s) === want && now !== want) {
          /* a loss: only a bare time glued into a climbing range, never a sure one, and only where the numbers allow a height */
          expect(kind, s).not.toBe('sure')
          expect(first ? m % 50 : m % 5, s).toBe(0)
          expect([' ', ' / ', ': ', ', '], s).not.toContain(j)
          if (kind === 'four') expect([first, /^\s|\s$/.test(j)], s).toEqual([true, false])
          lost[kind] = (lost[kind] || 0) + 1
        }
        const f = intimeFold(s)
        if (intimeTime(f) !== now || intimeFold(f) !== f) expect.fail(`the fold moved ${s} -> ${f}`)
      }
    }
    expect(lines).toBeGreaterThan(900_000)
    expect(lost).toEqual({ four: 258, three: 1830 })   // 1000-1500 FT and its like; 900-1500 FT, FL240-530, A22-100
  }, 60_000)

  it('a line with no FT, FL, A-number or decimal is read, folded and drawn as before, letter for letter', () => {
    const bits = ['0900', '900', '09:00', '9:5', '2590', '0900H', '1745 L', 'VL', 'RU', 'IN TIME', 'RALLY', '+ WX/NOTAMS', '-', ' - ', '/', ':', ',', '100 rounds', 'A', 'PLAN A', 'TO', '12345', '0800hrs', '(', ')', '8h00', '  ']
    let n = 7, count = 0
    const pick = () => bits[(n = (n * 48271) % 2147483647) % bits.length]
    const seen = new Set<string>()
    while (seen.size < 30_000) {
      const s = Array.from({ length: 1 + (n % 6) }, pick).join(n % 3 ? ' ' : '')
      if (seen.has(s) || /\bFT|FL|A\d|\d\.\d/i.test(s)) { n = (n * 48271) % 2147483647; continue }
      seen.add(s); count++
      if (intimeTime(s) !== oldTime(s) || intimeFold(s) !== oldFold(s) || intimeLineHTML(s) !== oldDraw(s)) expect.fail(JSON.stringify(s))
    }
    expect(count).toBe(30_000)
  }, 30_000)
})

/* through the engine: a take-off of 14:00 with a lead of three hours is a default report of 11:00, so no answer below is
   the one a lost line would give by luck */
const line = (cs: string, to = '14:00') => ({ cs, to, ld: '15:30', br: '', rl: '', aircraft: [] as any[] })
const wave = (intimes: string[], css = ['VL', 'RU'], to?: string) => ({ label: 'WAVE 1', intimes, formations: css.map(cs => line(cs, to)) })
const inAt = (w: any, i = 0) => said(resolveReporting(w, w.formations[i], at(w.formations[i].to)).report)

describe('D4315 what crew rest, OIL, the wave and the sort read', () => {
  it('a height before the real time: the real one, for that formation alone', () => {
    const w = wave(['VL 500 FT IN TIME 0900', '13:00 IN TIME'])
    expect([inAt(w, 0), inAt(w, 1)]).toEqual(['09:00', '13:00'])
    expect(said(waveInTime(w))).toBe('09:00')
    expect(fltOilWin(w, w.formations[0], 180, 60)).toEqual([at('09:00'), at('16:30')])
    expect(reportingSortKeys(w)).toEqual([540, 780])
  })
  it('a line of heights alone sets nobody\'s report: the whole-wave line does, else the default', () => {
    const w = wave(['VL FL 240', '13:00 IN TIME'])
    expect([inAt(w, 0), inAt(w, 1)]).toEqual(['13:00', '13:00'])
    const alone = wave(['HELO 500 FT'])
    expect(inAt(alone)).toBe('none')
    expect(fltOilWin(alone, alone.formations[0], 180, 60)).toEqual([at('11:00'), at('16:30')])
    expect(reportingSortKeys(alone)).toEqual([null])
  })
  it('the evening before still holds beside a height', () => {
    const w = wave(['VL FL 240 IN TIME 2230'], ['VL'], '01:00')
    expect(resolveReporting(w, w.formations[0], 60).report).toBe(at('22:30') - 1440)
  })
  it('D4316 a formation called FT or FL keeps its own in-time: there the word is its name, not a mark', () => {
    for (const [text, want] of [['1200 FT IN TIME', '12:00'], ['1200 FT IN TIME, BRIEF 1315', '12:00'], ['930 ft in time', '09:30']] as const)
      expect(inAt(wave([text, '13:00 IN TIME'], ['VL', 'FT']), 1), text).toBe(want)
    for (const [text, want] of [['FL 530 IN TIME', '05:30'], ['FL 530 IN TIME, BRIEF 1030', '05:30']] as const)
      expect(inAt(wave([text, '13:00 IN TIME'], ['VL', 'Fl']), 1), text).toBe(want)
    /* the cost of it, told to him with the question: another formation's height beside that name is read as a time — and the box says so,
       as it did before, so nobody is in at a time the line does not show (the code reads, 22 Dec 26) */
    for (const [text, cs, want, box] of [['VL 500 FT IN TIME 0900', 'FT', '05:00', 'VL 05:00 FT IN TIME 09:00'], ['VL FL 240 IN TIME 0900', 'FL', '02:40', 'VL FL 02:40 IN TIME 09:00']] as const) {
      expect(inAt(wave([text], ['VL', cs])), text).toBe(want)
      expect(intimeFold(text, ['VL', cs]), text).toBe(box)
    }
    /* the name stands apart from the figures, as any callsign does (D500): a mark joined to them can only be a height's */
    for (const [text, cs] of [['FL100-250 IN TIME 0900', 'FL'], ['FL240 IN TIME 0900', 'FL'], ['500-1000FT IN TIME 0900', 'FT'], ['1200ft IN TIME 0900', 'FT']] as const) {
      const w = wave([text], ['VL', cs])
      expect([inAt(w, 0), inAt(w, 1)], text).toEqual(['09:00', '09:00'])
    }
    /* the other mark still marks: a wave with FT in it knows FL 240 for a level */
    expect(inAt(wave(['FL 240 FT IN TIME 0900'], ['VL', 'FT']), 1)).toBe('09:00')
    /* and with no such formation it is a height */
    expect(inAt(wave(['1200 FT IN TIME', '13:00 IN TIME']), 0)).toBe('13:00')
  })
})

/* what the three blind reads of the finished code found (22 Dec 26), each failing before its fix */
describe('D4315 the code reads: beside its neighbours', () => {
  it.each([
    ['VL 199.0900', '09:00'], ['VL 199.0900H', '09:00'], ['VL 199.09:00', '09:00'], ['VL 199.530 H', '05:30'], ['VL 199.530L WX', '05:30'], ['VL 199.09:00 BRIEF 1200', '09:00'],
  ])('%s: a clock standing against a point is still one, before the box is left and after', (s, want) => {
    expect(said(oldTime(s)), 'the old reader').toBe(want)
    expect(said(intimeTime(s))).toBe(want)
    expect(said(intimeTime(intimeFold(s))), 'saved').toBe(want)
    expect(intimeFold(intimeFold(s)), 'saved twice').toBe(intimeFold(s))
  })
  it.each([
    ['500 FT:1000 FT IN TIME 0900', '500 FT:1000 FT IN TIME 09:00'], ['500 FT:500 FT:FL 240 IN TIME 0900', '500 FT:500 FT:FL 240 IN TIME 09:00'], [':500 FT IN TIME 0900', ':500 FT IN TIME 09:00'],
    ['0900:500 FT', '09:00:500 FT'], ['0900:FL 240', '09:00:FL 240'], ['0900:1000-1500 FT', '09:00:1000-1500 FT'],
    ['VL.121.500 IN TIME 0900', 'VL.121.500 IN TIME 09:00'], ['121.5:0900 IN TIME', '121.5:09:00 IN TIME'],
    ['500\u20111000 FT IN TIME 0900', '500\u20111000 FT IN TIME 09:00'], ['500\u20101000 FT IN TIME 0900', '500\u20101000 FT IN TIME 09:00'], ['FL100\u2212250 IN TIME 0900', 'FL100\u2212250 IN TIME 09:00'],
    ['FL 600 IN TIME 0900', 'FL 600 IN TIME 09:00'], ['FL 240 HIGH IN TIME 0900', 'FL 240 HIGH IN TIME 09:00'], ['FL 240 LOW IN TIME 0900', 'FL 240 LOW IN TIME 09:00'],
  ])('%s: every height stays, and VL is in at 09:00', (s, saved) => {
    expect(intimeFold(s)).toBe(saved)
    expect(intimeFold(saved)).toBe(saved)
    expect([said(intimeTime(s)), said(intimeTime(saved))]).toEqual(['09:00', '09:00'])
  })
  it('the minutes of a clock are never taken for a height', () => {
    for (const s of ['10:30 FT', '9:50-1000 FT', '10:30-1000 FT']) expect(said(intimeTime(s)), s).toBe(said(oldTime(s)))
  })
  it('D500, D504 a formation whose whole callsign begins with a mark keeps its own in-time: there it is a name', () => {
    for (const [text, cs, want] of [
      ['1200 FT 1 SHOW', 'FT 1', '12:00'], ['1200 FT-1 SHOW', 'FT-1', '12:00'], ['1200 ft/vl SHOW', 'FT/VL', '12:00'],
      ['A22 - 530', 'A22', '05:30'], ['A22/530 SHOW', 'A22', '05:30'], ['A10 TO 530', 'A10', '05:30'], ['fl20-530 SHOW', 'FL20', '05:30'], ['A100 - 530', 'a100', '05:30'], ['FL 100 - 530', 'FL 100', '05:30'],
      ['fl 530 IN TIME', 'FL', '05:30'], ['BLUE FL 530', 'BLUE FL', '05:30'], ['1000 FT ONE', 'FT ONE', '10:00'], ['1200 BLUE FT', 'BLUE FT', '12:00'], ['VL, A22 A22 - 530', 'A22', '05:30'],
    ] as const) {
      expect(inAt(wave([text, '13:00 IN TIME'], ['VL', cs]), 1), text).toBe(want)
      /* the box reads it with the wave's names too, so the time gets its colon and outlives a rename of the formation */
      const saved = intimeFold(text, ['VL', cs])
      expect(saved, text).toContain(want)
      expect(intimeFold(saved, ['VL', cs]), text).toBe(saved)
      expect(inAt(wave([saved, '13:00 IN TIME'], ['VL', cs]), 1), text + ' saved').toBe(want)
      expect(inAt(wave([saved], ['VL', 'RU'])), text + ' saved, the formation renamed').toBe(want)
    }
    expect(intimeLineHTML('600 FT IN TIME', ['FT'])).toBe('<b>06:00</b> FT IN TIME')
    expect(intimeLineHTML('600 FT IN TIME', ['VL'])).toBe('600 FT IN TIME')
    /* another formation's height is still one beside it */
    expect(inAt(wave(['VL 500 FT IN TIME 0900'], ['VL', 'FT 1']))).toBe('09:00')
    expect(inAt(wave(['VL A220-530 IN TIME 0900'], ['VL', 'A22']))).toBe('09:00')
    expect(inAt(wave(['A22-250 IN TIME 0900'], ['VL', 'A220']))).toBe('09:00')
  })
})

describe('D4315 the red note', () => {
  const told = (text: string, css = ['VL']) => reportingIssuesForWave(wave([text], css)).map(i => i.msg)
  const NOTE = ['VL: reporting line 1 has no recognised clock. Check the time.']
  it('a height by itself is no attempt at a time', () => {
    for (const h of HEIGHTS) expect(told(`HELO ${h}`), h).toEqual([])
  })
  it('a clock that cannot be read is still told, a height beside it or not', () => {
    for (const s of ['25:90', '500 FT 25:90', '500 FT 0800IN', 'FL 240 8.00', '2590 A200']) expect(told(s), s).toEqual(NOTE)
  })
  it('a line that says IN TIME and whose only number the app used to read as the time is told, so none goes missing unsaid', () => {
    for (const s of ['VL 1200 FT IN TIME', 'FL 530 IN TIME', 'VL IN-TIME 1000-1500 FT']) expect(told(s), s).toEqual(NOTE)
    /* and one that drew the note before this change draws it still: 1200FT was no clock to the old reader, but it was told (the code reads, 22 Dec 26) */
    for (const s of ['1200FT IN TIME', 'VL IN TIME 1200FT', 'VL IN TIME 500FT', '2400 FT IN TIME']) expect(told(s), s).toEqual(NOTE)
    expect(told('1230FT: IN TIME + WX/NOTAMS', ['FT'])).toEqual(['FT: reporting line 1 has no recognised clock. Check the time.'])
    /* the words as a paste or a phone's keyboard spells them: a hard or narrow space, a curly dash, two spaces */
    for (const s of ['VL IN\u00a0TIME 1200 FT', 'VL IN\u202fTIME 1200 FT', 'VL IN\u2011TIME 1200 FT', 'VL IN\u2013TIME 1200 FT', 'VL IN \u00a0TIME 1200 FT']) expect(told(s), s).toEqual(NOTE)
    for (const s of ['FL240 WEST IN TIME', 'A200 IN TIME', 'VL 1200 FT IN TIME 0900', 'VL IN TIME 0900 500FT']) expect(told(s), s).toEqual([])
    expect(parseReportingLines(wave(['VL 1200 FT IN TIME']))[0]).toMatchObject({ clock: null, activities: [], malformed: true })
  })
})
