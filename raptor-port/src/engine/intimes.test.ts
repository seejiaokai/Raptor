/* THE IN-TIME LINE'S GRAMMAR (owner, 21 Aug 26 — "can u accept any form of
   combination of numbers and words... if it's just intime with no callsign...
   it applies to all formation in the wave... if there is a call sign written
   ... it will be specific to the formation with that callsign").

   What this pins:
     - intimeTime reads every spelling the owner listed — 0900, 09:00, 0900H,
       09:00H, 0900L, 09:00L — takes the FIRST valid clock time in the line,
       and never misreads glued tokens (FL240) or impossible clocks (2590);
     - intimeMap scopes each line by the WAVE'S OWN formation callsigns: a
       named formation gets that line, an unnamed line covers every formation
       without one of its own, and a specific line beats a wide one whatever
       the typing order;
     - waveInTime reads the same grammar (one detector, two readers — a line
       must never set a report time the wave windows cannot see);
     - the SEED's own lines resolve exactly as the reference's stricter
       "<CS> IN TIME" grammar resolves them, which is what keeps parity
       untouched where data exercises it. */
import { describe, expect, it } from 'vitest'
import { waveInTime } from './events'
import { intimeFold as fold, lineClocks, readLine, reportingIssuesForWave, reportingLinesTyped, resolveReporting } from './reporting'
import { hhmm, parseHM } from './time'
const intimeMap=(w:any)=>Object.fromEntries((w.formations||[]).map((f:any)=>[f.cs,resolveReporting(w,f,parseHM(f.to)!).report]).filter(([,t]:any)=>t!=null))
import { DAYS } from './data'
/* the one reader and the fold, with this file's callsigns (both need them since [INTIME-ONE-RULE]) */
const CSS = ['VL', 'RU'], intimeFold = (s: any) => fold(s, CSS), intimeTime = (s: any) => readLine(s, CSS)[0]!.clock

const wave = (intimes: string[], css: string[] = ['VL', 'RU']) => ({
  intimes,
  formations: css.map(cs => ({ cs, to: '12:00', ld: '13:00', aircraft: [] })),
})

describe('intimeTime — the spellings', () => {
  it('reads every form the owner listed', () => {
    for (const s of ['0900', '09:00', '0900H', '09:00H', '0900L', '09:00L', '0900h', '09:00l'])
      expect(intimeTime(`${s}: IN TIME + WX/NOTAMS`), s).toBe(9 * 60)
  })
  it('reads a 3-digit compact time and a time mid-line', () => {
    expect(intimeTime('900 IN TIME')).toBe(9 * 60)
    expect(intimeTime('SHOW AT 1745H FOR WX')).toBe(17 * 60 + 45)
  })
  it('the FIRST valid time in the line wins', () => {
    expect(intimeTime('0900H: RU IN TIME, BRIEF 1000H')).toBe(9 * 60)
  })
  it('never misreads glued tokens or impossible clocks', () => {
    expect(intimeTime('FL240 WEST IN TIME')).toBe(null)
    expect(intimeTime('2590: IN TIME')).toBe(null)
    expect(intimeTime('12:75 IN TIME')).toBe(null)
    expect(intimeTime('IN TIME + WX/NOTAMS')).toBe(null)
    /* an impossible clock is SKIPPED, not fatal — the next valid one reads */
    expect(intimeTime('2590 THEN 0900 IN TIME')).toBe(9 * 60)
  })
})

describe('intimeMap — callsign scoping', () => {
  it('a line naming a formation is that formation\'s alone', () => {
    const m = intimeMap(wave(['0900H: RU IN TIME']))
    expect(m.RU).toBe(9 * 60)
    expect(m.VL).toBeUndefined()
  })
  it('the callsign is detected anywhere in the line, not only as "<CS> IN TIME"', () => {
    expect(intimeMap(wave(['RU 0900'])).RU).toBe(9 * 60)
    expect(intimeMap(wave(['0900 RU show'])).RU).toBe(9 * 60)
    expect(intimeMap(wave(['ru in at 09:00'])).RU).toBe(9 * 60)
  })
  it('a line with NO callsign covers every formation in the wave', () => {
    const m = intimeMap(wave(['0900H: IN TIME + WX/NOTAMS']))
    expect(m.VL).toBe(9 * 60)
    expect(m.RU).toBe(9 * 60)
  })
  it('a specific line beats the wide one, whatever the order', () => {
    for (const lines of [['0900: IN TIME', '1000H: RU IN TIME'], ['1000H: RU IN TIME', '0900: IN TIME']]) {
      const m = intimeMap(wave(lines))
      expect(m.RU, lines.join(' / ')).toBe(10 * 60)
      expect(m.VL, lines.join(' / ')).toBe(9 * 60)
    }
  })
  it('several wide lines: the earliest is the show', () => {
    const m = intimeMap(wave(['1000 IN TIME', '0930 SPARES IN TIME']))
    expect(m.VL).toBe(9 * 60 + 30)
  })
  it('a callsign that is not glued into a longer word', () => {
    /* "TRUE" contains RU but is not the RU line */
    const m = intimeMap(wave(['0900H: TRUE AIRSPEED CHECK']))
    expect(m.RU).toBe(9 * 60)   // no formation named → wide
    expect(m.VL).toBe(9 * 60)
    /* the line this test held until 23 Dec 26: a brief's time is nobody's in-time (D4458) */
    expect(intimeMap(wave(['0900H: TRUE AIRSPEED BRIEF']))).toEqual({})
  })
  it('the seed\'s own lines resolve exactly as the old grammar resolved them', () => {
    DAYS.forEach((d: any) => (d.waves || []).forEach((w: any) => {
      const m = intimeMap(w)
      ;(w.intimes || []).forEach((line: string) => {
        const old = line.match(/\b([A-Z]{2})\s+IN\s+TIME/i)
        if (old) {
          const t = line.match(/(\d{3,4})\s*H/)
          if (t) expect(m[old[1].toUpperCase()], line).toBe(Math.floor(+t[1] / 100) * 60 + (+t[1] % 100))
        }
      })
    }))
  })
})

describe('waveInTime — same grammar', () => {
  it('reads the new spellings for the wave windows too', () => {
    expect(waveInTime(wave(['09:00L stand-to', '1000H: RU IN TIME']))).toBe(9 * 60)
  })
  it('still falls back to the earliest take-off when no line carries a time', () => {
    const w: any = wave(['IN TIME TBD'])
    w.formations[0].to = '11:30'
    expect(waveInTime(w)).toBe(11 * 60 + 30)
  })
})

/* THE COMMIT-TIME FOLD (owner, 30 Aug 26 — every time reads 08:00, and a
   hand-typed line gains its colon on its own). One grammar with intimeTime:
   the fold may only reformat a token the reader accepts, never change what a
   line means. */
describe('intimeFold — the colon appears, the words stay', () => {
  it('folds every spelling the reader accepts, keeping the suffix', () => {
    expect(intimeFold('0900: IN TIME + WX/NOTAMS')).toBe('09:00: IN TIME + WX/NOTAMS')
    expect(intimeFold('0900H: IN TIME')).toBe('09:00H: IN TIME')
    expect(intimeFold('0900l stand-to')).toBe('09:00l stand-to')
    expect(intimeFold('900 show')).toBe('09:00 show')
    expect(intimeFold('9:00 show')).toBe('09:00 show')
    expect(intimeFold('RU 0845, VL 0915H')).toBe('RU 08:45, VL 09:15H')
  })
  it('a token the reader skips is left exactly as typed', () => {
    expect(intimeFold('FL240 block')).toBe('FL240 block')          // glued to letters
    expect(intimeFold('2590: bad clock')).toBe('2590: bad clock')  // out of range
    expect(intimeFold('IN TIME TBD')).toBe('IN TIME TBD')
    expect(intimeFold('')).toBe('')
    expect(intimeFold(null)).toBe('')
  })
  /* the adversarial corpus for the free-text rewriter — every shape a phone
     keyboard could produce in an in-time line */
  const CORPUS = [
    '0900H: IN TIME', 'RU 0845, VL 0915H', '900 show', 'FL240 at 1030',
    '0900H: RU IN TIME, BRIEF 1000H', 'SHOW AT 1745H FOR WX',
    '2590 THEN 0900 IN TIME', '2590: bad clock', '12:75 IN TIME',
    '100 rounds', '245 pax', '2400H: IN TIME', '0000: IN TIME',
    '0800hrs report', '0800-0900 window', '0800  0900', '0800 0900 1000',
    '12345 block', 'A0900 glued', '0900A glued', 'brief 30 prior',
    '', '   ', 'no digits here', '0900H:0930H', 'in at 9', 'at 60',
  ]
  it('SAFETY: what the reader reads never moves across the fold', () => {
    /* the invariant the whole rules engine leans on — the fold may re-spell a
       token but must never create, destroy or shift the report time */
    for (const s of CORPUS)
      expect(intimeTime(intimeFold(s)), JSON.stringify(s)).toBe(intimeTime(s))
  })
  it('is idempotent — a second fold is a no-op (guards the phantom-edit compare)', () => {
    /* textedit.ts refuses a commit when nv === intimeFold(stored); that guard
       only holds if folding twice equals folding once */
    for (const s of CORPUS)
      expect(intimeFold(intimeFold(s)), JSON.stringify(s)).toBe(intimeFold(s))
  })
  it('documents the fold on the edges a 3–4 digit token creates', () => {
    /* an in-time line is a TIME carrier, so a bare 3-digit number gains a colon
       (the reader already reads "100" as 01:00) — surprising for a count, but
       consistent with what the engine does with the same line */
    expect(intimeFold('100 rounds')).toBe('01:00 rounds')
    /* a range in the prose folds both ends; both spaces of a double space survive */
    expect(intimeFold('0800-0900 window')).toBe('08:00-09:00 window')
    expect(intimeFold('0800  0900')).toBe('08:00  09:00')
    /* 24:00 is left compact (the reader rejects hour 24), 5+ digits untouched,
       a token glued to a letter untouched */
    expect(intimeFold('2400H: IN TIME')).toBe('2400H: IN TIME')
    expect(intimeFold('12345 block')).toBe('12345 block')
    expect(intimeFold('0800hrs report')).toBe('08:00hrs report')   // HR and HRS are read as H is (D4445)
  })
})

/* W5 (the Codex stack check, 5 Oct 26): a wave with a reporting line and no take-off yet. The day's checks already
   read the typed clock (buildDay → seatIntime keeps it on its own day); the wave header and the Available-crew band
   read waveInTime, which skipped every formation without a take-off and answered nothing — two readings of one line. */
/* his words, 22 Dec 26: "if VL IN TIME0900. it should still count 0900 timing … or VL IN TIME09:00" (D4317) */
describe('D4317 a time typed straight against IN TIME is still the in-time', () => {
  it.each([
    ['VL IN TIME0900', '09:00', 'VL IN TIME09:00'], ['VL IN TIME09:00', '09:00', 'VL IN TIME09:00'], ['VL IN TIME900', '09:00', 'VL IN TIME09:00'], ['VL IN TIME9:00', '09:00', 'VL IN TIME09:00'],
    ['vl in time0900h', '09:00', 'vl in time09:00h'], ['VL IN-TIME0900L + WX', '09:00', 'VL IN-TIME09:00L + WX'], ['INTIME0900', '09:00', 'INTIME09:00'], ['VL IN\u00a0TIME0900', '09:00', 'VL IN\u00a0TIME09:00'],
    ['VL IN TIME0900, BRIEF 1020', '09:00', 'VL IN TIME09:00, BRIEF 10:20'], ['0800 VL IN TIME0900', '08:00', '08:00 VL IN TIME09:00'],
  ])('%s is in at %s, and the box keeps %s', (line, at, saved) => {
    expect(hhmm(intimeTime(line)!)).toBe(at)
    expect(intimeFold(line)).toBe(saved)
    expect(intimeFold(saved)).toBe(saved)
    expect(hhmm(intimeTime(saved)!)).toBe(at)
  })
  it('it is its formation\'s own in-time, and the wave\'s where it names none', () => {
    const w = { formations: [{ cs: 'VL', to: '14:00', aircraft: [] }, { cs: 'RU', to: '14:00', aircraft: [] }], intimes: ['VL IN TIME0900', 'IN TIME10:00'] }
    expect(w.formations.map(f => hhmm(resolveReporting(w, f, 840).report!))).toEqual(['09:00', '10:00'])
  })
  it('a clock nobody can read there is told, as it is after a space', () => {
    const told = (line: string) => reportingIssuesForWave({ formations: [{ cs: 'VL', to: '14:00', aircraft: [] }], intimes: [line] }).map((i: any) => i.msg)
    for (const s of ['VL IN TIME2590', 'VL IN TIME25:90', 'VL IN TIME8h00', 'VL IN TIME0900X']) {
      expect(intimeTime(s), s).toBeNull()
      expect(intimeFold(s), s).toBe(s)
      expect(told(s), s).toEqual(['VL: the app can’t read the time on In-time line 1. Type a time like 09:00.'])
    }
    expect(told('VL IN TIME0900')).toEqual([])
  })
  it('no other word gives its figures away: they stay part of it, as before', () => {
    for (const s of ['SHOWTIME0900', 'VL TIME0900', 'WITHIN TIME0900', 'VL SHOW0900', 'FL240', 'VL IN TIMES0900', 'VL IN TIME 2 SHIPS', 'VL IN TIME09000']) {
      expect(intimeTime(s), s).toBeNull()
      expect(intimeFold(s), s).toBe(s)
    }
  })
  /* his "Q1 A", 22 Dec 26: "09:00IN TIME" counts as 09:00 too (D4319) */
  it.each([
    ['0900IN TIME', '09:00', '09:00IN TIME'], ['09:00IN TIME', '09:00', '09:00IN TIME'], ['VL 900IN TIME', '09:00', 'VL 09:00IN TIME'], ['9:00in-time VL', '09:00', '09:00in-time VL'],
    ['0900HIN TIME + WX', '09:00', '09:00HIN TIME + WX'], ['0900INTIME', '09:00', '09:00INTIME'], ['0900IN\u00a0TIME', '09:00', '09:00IN\u00a0TIME'], ['1000 VL 0900IN TIME', '10:00', '10:00 VL 09:00IN TIME'],
    ['0900 IN TIME1000', '09:00', '09:00 IN TIME10:00'],
  ])('D4319 before the words too: %s is in at %s, and the box keeps %s', (line, at, saved) => {
    expect(hhmm(intimeTime(line)!)).toBe(at)
    expect(intimeFold(line)).toBe(saved)
    expect(intimeFold(saved)).toBe(saved)
    expect(hhmm(intimeTime(saved)!)).toBe(at)
  })
  it('D4319 only the whole words let it go, and a clock nobody can read there is told', () => {
    const told = (line: string) => reportingIssuesForWave({ formations: [{ cs: 'VL', to: '14:00', aircraft: [] }], intimes: [line] }).length
    for (const s of ['0900IN', '09:00IN', '09:00RALLY', '09:00VL IN TIME', '0900INTIMES', '0900IN TIMES', '0900RALLY', '2590IN TIME', '25:90IN TIME', '8.00IN TIME', '8h00IN TIME']) { expect(intimeTime(s), s).toBeNull(); expect(intimeFold(s), s).toBe(s); expect(told(s), s).toBe(1) }
    /* …and any line that says IN TIME with no in-time in it, since D4457 */
    for (const s of ['FL240IN TIME', 'A0900IN TIME', '12345IN TIME', 'VL 2IN TIME']) { expect(intimeTime(s), s).toBeNull(); expect(told(s), s).toBe(1) }
  })
  it('every line without it reads as it did, and folds as it did but where the fold made another time', () => {
    const times = (s: string) => lineClocks(s).map(c => c.min).filter(t => t != null).join()
    const oldTime = (s: string) => {
      for (const m of s.matchAll(/(?:^|[^A-Za-z0-9])(?:(\d{1,2}):(\d{2})|(\d{3,4}))\s*[HL]?(?![A-Za-z0-9])/gi)) {
        const h = m[1] != null ? +m[1] : +m[3]!.slice(0, -2), mi = m[1] != null ? +m[2]! : +m[3]!.slice(-2)
        if (h < 24 && mi < 60) return h * 60 + mi
      }
      return null
    }
    const oldFold = (s: string) => s.replace(/(^|[^A-Za-z0-9])(?:(\d{1,2}):(\d{2})|(\d{3,4}))(\s*[HLhl]?)(?![A-Za-z0-9])/g, (all, lead, ch, cm, d4, suf) => {
      const h = ch != null ? +ch : +d4.slice(0, -2), mi = ch != null ? +cm : +d4.slice(-2)
      return h < 24 && mi < 60 ? lead + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + suf : all
    })
    const bits = ['VL', 'IN', 'TIME', 'IN TIME', 'IN-TIME', 'INTIME', '0900', '09:00', '2590', '900', '12', 'H', 'L', ':', '-', '/', '.', ',', ' ', '  ', 'SHOW', 'FL240', '500 FT', '8h00']
    let n = 7, count = 0, held = 0   // held: the lines whose reading is held to the old one, the ruled ones left out
    for (let k = 0; k < 60_000; k++) {
      let s = ''
      for (let j = 0; j < 2 + (k % 6); j++) { n = (n * 48271) % 2147483647; s += bits[n % bits.length] }
      if (/IN[\s-]*TIME\d|\d(\s*[HL])?IN[\s-]*TIME/i.test(s)) continue
      if (/\d:\d{3}(?!\d)/.test(s)) continue   // one figure too many: no clock since 23 Dec 26, its own tests below
      const bare = (x: string) => x.replace(/(\d:) (?=\d\d:\d\d)/g, '$1')   // the space after a label's colon (D4407): its own tests below
      count++
      /* the old fold is the fold still, wherever it left every time of the line as it was; where it made another one of
         them ("WAVE 1:0900" saved "WAVE 1:09:00", read 01:09) the time stays, and that one keeps the words typed */
      const was = oldFold(s), kept = times(was) === times(s)
      /* what opens the line and cannot be read, or stands beside IN TIME, decides since D4445: those lines are engine/intimerule.test.ts's; their fold is held here still */
      const ruled = /IN[\s-]*TIME|^[^A-Za-z0-9]*2590/i.test(s); if (!ruled) held++
      if ((!ruled && intimeTime(s) !== oldTime(s)) || (kept ? bare(intimeFold(s)) !== bare(was) : times(intimeFold(s)) !== times(s))) expect.fail(JSON.stringify(s))
    }
    expect(count).toBeGreaterThan(40_000); expect(held).toBeGreaterThan(30_000)
  })
})

/* A1's and A2's find on the first code reads (23 Dec 26, G1), and the older [INTIME-LABEL-COLON] */
describe('the colon the box adds never makes another time', () => {
  it.each([
    /* his M3, 23 Dec 26: a time straight after a label's number and colon takes a space, and its colon with it (D4407) */
    ['WAVE 1:0900', '09:00', 'WAVE 1: 09:00'], ['VL IN TIME1:0900', '09:00', 'VL IN TIME1: 09:00'], ['WAVE 1:0900IN TIME VL', '09:00', 'WAVE 1: 09:00IN TIME VL'],
    ['WAVE 1:0900 BRIEF 1020', '09:00', 'WAVE 1: 09:00 BRIEF 10:20'], ['VL IN TIME 1:9:00 BRIEF 1020', '09:00', 'VL IN TIME 1:9:00 BRIEF 10:20'], ['0900 VL 1:1000H', '09:00', '09:00 VL 1: 10:00H'], ['1:0900', '09:00', '1: 09:00'],
    ['RU IN TIME 10:0900', '09:00', 'RU IN TIME 10: 09:00'], ['VL1:0900 L', '09:00', 'VL1: 09:00 L'], ['FL240:0900 VL', '09:00', 'FL240: 09:00 VL'], ['2590:0900', '09:00', '2590: 09:00'],
    ['WAVE 1: 0900', '09:00', 'WAVE 1: 09:00'],
    /* no label's number before it: as before */
    ['0900:0930 VL', '09:00', '09:00:09:30 VL'], ['IN TIME:0900', '09:00', 'IN TIME:09:00'], ['0900H:0930H', '09:00', '09:00H:09:30H'],
  ])('%s is in at %s and saved %s', (line, at, saved) => {
    expect([hhmm(intimeTime(line)!), intimeFold(line), hhmm(intimeTime(saved)!), intimeFold(saved)]).toEqual([at, saved, at, saved])
  })
  /* his further answer the same day, "yes 09:00": after the word WAVE, or W, and a number a time with a colon of its own is the time */
  it.each([
    ['WAVE 1:09:00', '09:00', 'WAVE 1: 09:00'], ['wave 2:9:30 vl', '09:30', 'wave 2: 09:30 vl'], ['NIGHT WAVE 1:19:00H VL IN TIME', '19:00', 'NIGHT WAVE 1: 19:00H VL IN TIME'],
    ['WAVE1:09:00', '09:00', 'WAVE1: 09:00'], ['WAVE 1:9:00L', '09:00', 'WAVE 1: 09:00L'], ['WAVE 1:09:00IN TIME VL', '09:00', 'WAVE 1: 09:00IN TIME VL'], ['WAVE 12:09:00', '09:00', 'WAVE 12: 09:00'],
    ['WAVE 1:09:00, WAVE 2:10:00', '09:00', 'WAVE 1: 09:00, WAVE 2: 10:00'], ['WAVE 1:09:00:00', '09:00', 'WAVE 1: 09:00:00'],
    /* W and a number is a wave too: "Sometimes we also type W1:0900 or W1: 0900 or W1:09:00 etc" */
    ['W1:0900', '09:00', 'W1: 09:00'], ['W1: 0900', '09:00', 'W1: 09:00'], ['W1:09:00', '09:00', 'W1: 09:00'], ['W 1:09:00', '09:00', 'W 1: 09:00'], ['w2:9:30h ru', '09:30', 'w2: 09:30h ru'], ['VL W 12:09:00', '09:00', 'VL W 12: 09:00'], ['W12:09:00', '09:00', 'W12: 09:00'],
    ['W1 0900', '09:00', 'W1 09:00'], ['W1 09:00', '09:00', 'W1 09:00'], ['WAVE 1 0900', '09:00', 'WAVE 1 09:00'], ['WAVE 1: 0900', '09:00', 'WAVE 1: 09:00'],
    ['NEW1:09:00', '09:00', 'NEW1:09:00'], ['SW1:09:00', '09:00', 'SW1:09:00'], ['SW 10:09:00', '10:09', 'SW 10:09:00'], ['W 09:00:00', '09:00', 'W 09:00:00'],
    /* W09:00:00, its W against the figures, was read by its last two pairs before this, and still is */
    ['W09:00:00', '00:00', 'W09:00:00'],
    /* ...a known limit: a clock with its seconds after WAVE is the wave of that number */
    ['WAVE 10:00:00', '00:00', 'WAVE 10: 00:00'],
    /* ...only there: a clock with its seconds stays the time it is, and no wave's number starts with 0 */
    ['09:00:00', '09:00', '09:00:00'], ['VL 09:00:00', '09:00', 'VL 09:00:00'], ['RU IN TIME 09:00:00', '09:00', 'RU IN TIME 09:00:00'], ['WAVE 09:00:00', '09:00', 'WAVE 09:00:00'],
    ['WAVE VL 10:09:00', '10:09', 'WAVE VL 10:09:00'], ['SHOCKWAVE 10:09:00', '10:09', 'SHOCKWAVE 10:09:00'], ['WAVES 10:09:00', '10:09', 'WAVES 10:09:00'],
    /* ...and with nothing after the pair it is a time, as it was */
    ['WAVE 1:09', '01:09', 'WAVE 01:09'],
    /* ...and two figures after WAVE or W may be the hour itself: a slip is told only after a one-figure number (two blind readers, 23 Dec 26) */
    ['WAVE 12:30:00', '12:30', 'WAVE 12:30:00'], ['w 12:24:00 wx', '12:24', 'w 12:24:00 wx'], ['W 10:30: VL', '10:30', 'W 10:30: VL'], ['SECOND WAVE 12:00: VL IN TIME', '12:00', 'SECOND WAVE 12:00: VL IN TIME'],
    ['SECOND WAVE 1200: VL IN TIME', '12:00', 'SECOND WAVE 12:00: VL IN TIME'], ['WAVE 1030: VL IN TIME, BRIEF 1130', '10:30', 'WAVE 10:30: VL IN TIME, BRIEF 11:30'],
  ])('D4407 %s is in at %s and saved %s', (line, at, saved) => {
    expect([hhmm(intimeTime(line)!), intimeFold(line), hhmm(intimeTime(saved)!), intimeFold(saved)]).toEqual([at, saved, at, saved])
  })
  it.each(['WAVE 1:900', 'W1:900', 'W 1:900'])('D4407 %s, three figures, keeps the red note and is saved as typed', line => {
    const w = { formations: [{ cs: 'VL', to: '14:00', aircraft: [] }], intimes: [line] }
    expect([intimeTime(line), intimeFold(line)]).toEqual([null, line])
    expect(reportingIssuesForWave(w).map((i: any) => i.msg)).toEqual(['Wave: the app can’t read the time on In-time line 1. Type a time like 09:00.'])
    expect(intimeFold('WAVE 1:2590'), 'nor four that are no time').toBe('WAVE 1:2590')
  })
  /* a blind reader's find, 23 Dec 26: after a wave's label the time was a slip, and the wave's own number was read as its hour (01:09), with no note */
  describe('D4407, D4405 a slip after a wave\'s label: the wave\'s number is never the hour', () => {
    const w = { formations: [{ cs: 'RU', to: '14:00', aircraft: [] }] }
    const told = (...intimes: string[]) => reportingIssuesForWave({ ...w, intimes }).map((i: any) => i.msg)
    /* the words D4463's; a line naming nobody is headed by the wave, not each formation (plan section 12, 13) */
    const NOTE = (n: number, line: string) => [`${/\bRU\b/.test(line) ? 'RU' : 'Wave'}: the app can’t read the time on In-time line ${n}. Type a time like 09:00.`]
    it.each(['WAVE 1:09:0', 'WAVE 1:24:00', 'WAVE 1:09:00VL', 'W1:09:0', 'W1:24:00', 'W1:09:00VL', 'W 1:09:0', 'wave1:9:0', 'WAVE 1:09:000', 'W1:09:000', 'WAVE 1:09:60',
      'WAVE 1:09: WX', 'WAVE 1:24:09:00', 'WAVE 1:24:00:0900', 'WAVE 1:09:0:0900', 'RU IN TIME WAVE 1:24:00H'])('%s: no time, saved as typed, the red note, and a line of its own', line => {
      expect([intimeTime(line), lineClocks(line).filter(c => c.min != null), intimeFold(line), waveInTime({ formations: [], intimes: [line] })]).toEqual([null, [], line, null])
      expect(told(line)).toEqual(NOTE(1, line)); expect(told('RU IN TIME 09:00', line)).toEqual(NOTE(2, line))
      expect(reportingLinesTyped(['RU IN TIME 0900', line], w)).toEqual(['RU IN TIME 0900', line])
      expect(reportingLinesTyped([line, 'RU IN TIME 0900'], w)).toEqual([line, 'RU IN TIME 0900'])
    })
    it('another time of the line the app can read is the one used, with no note', () => {
      for (const [line, at, saved] of [['WAVE 1:24:00 RU IN TIME 1000', 600, 'WAVE 1:24:00 RU IN TIME 10:00'], ['0900 WAVE 1:09:0', 540, '09:00 WAVE 1:09:0'], ['W1:09:0, W2:10:00', 600, 'W1:09:0, W2: 10:00']] as const)
        expect([intimeTime(line), intimeFold(line), told(line)], line).toEqual([at, saved, []])
    })
    it('the label is a word of the line: on a row of its own it takes the words\' place, as WAVE 1:900 does', () => {
      for (const s of ['WAVE 1:900', 'WAVE 1:24:00']) expect(reportingLinesTyped([s, 'WX', '1000'], w), s).toEqual([s, 'WX 1000'])
    })
    it('as it was: W1:09 with nothing after it is no time and no try at one', () => {
      expect([intimeTime('W1:09'), intimeFold('W1:09'), told('W1:09')]).toEqual([null, 'W1:09', []])
    })
  })
  it('for many lines: the same times in the same order before and after, and a second fold changes nothing', () => {
    const times = (s: string) => lineClocks(s).map(c => c.min).filter(t => t != null).join()
    const bits = ['VL', 'IN TIME', 'IN-TIME', 'WAVE ', 'W1:', '1:', '09:', '10:0', ':', '0900', '900', '1000H', '9:00', '09:00', '1:9:00', '24:00', '2590', '1', '12', '0', 'H', 'L', ' ', ' ', ',', '/', '-', '8h00']
    let n = 11, refused = 0
    for (let k = 0; k < 20_000; k++) {
      let s = ''
      for (let j = 0; j < 2 + (k % 7); j++) { n = (n * 48271) % 2147483647; s += bits[n % bits.length] }
      const t = intimeFold(s)
      if (times(t) !== times(s) || intimeTime(t) !== intimeTime(s) || intimeFold(t) !== t) expect.fail(JSON.stringify([s, t]))
      if (lineClocks(t).some(c => c.min != null && !/^\d\d:/.test(t.slice(c.at)))) refused++
    }
    expect(refused, 'and some of them did hold a time that could not take its colon').toBeGreaterThan(100)
  })
})

describe('which line joins which (D4318)', () => {
  const w = { formations: [{ cs: 'VL', to: '14:00', aircraft: [] }, { cs: 'RU', to: '14:00', aircraft: [] }] }
  const told = (...intimes: string[]) => reportingIssuesForWave({ ...w, intimes }).map((i: any) => i.msg)
  /* told at once, as every note was before D4462: the rest wait for the box to be left */
  const atOnce = (...intimes: string[]) => reportingIssuesForWave({ ...w, intimes }).filter(i => !i.waits).map(i => i.msg)
  const NOTE = (cs: string, n: number) => `${cs}: the app can’t read the time on In-time line ${n}. Type a time like 09:00.`   // D4479: a time typed and not read
  const NONE = (cs: string, n: number) => `${cs}: no in-time found on In-time line ${n}. Type a time like 09:00.`   // D4463: none typed
  it('the letters of a time nobody can read are no words of the line (A1\'s find, J1)', () => {
    expect(reportingLinesTyped(['8h00', 'VL IN TIME', '1000', 'RU IN TIME'], w)).toEqual(['8h00 VL IN TIME', '1000 RU IN TIME'])
    expect(reportingLinesTyped(['0900H', 'VL IN TIME', '1000H', 'RU IN TIME'], w)).toEqual(['0900H VL IN TIME', '1000H RU IN TIME'])
  })
  it('a time whose hour and minutes are the figure before its colon: folded once is folded for good, or a visit to its box would change it', () => {
    for (const s of ['WAVE 1:0101 VL', 'WAVE 9:0909 VL', '0:0000 IN TIME']) { const once = intimeFold(s); expect([intimeTime(once), intimeFold(once)], s).toEqual([intimeTime(s), once]) }
  })
  /* the host's read of the redesign (23 Dec 26): "09:000" was read 00:00, a crew in at midnight with no note. It is a time tried
     in a spelling the reader does not take, as 8h00 and 8.00 are (W19) */
  describe('one or two figures, a colon and exactly three figures is no clock, but a try at one', () => {
    it.each(['RU IN TIME 09:000', 'RU IN TIME 9:000', 'RU IN TIME09:000', '09:000IN TIME RU', '09:000H: RU IN TIME', 'RU 09:000 L', 'WAVE 1:900 RU'])('%s: no time, saved as typed, the note, and a line of its own', line => {
      expect([intimeTime(line), intimeFold(line), waveInTime({ formations: [], intimes: [line] })]).toEqual([null, line, null])
      expect(told(line)).toEqual([NOTE('RU', 1)])
      expect(told('VL IN TIME 09:00', line)).toEqual([NOTE('RU', 2)])
      expect(reportingLinesTyped(['VL IN TIME 0900', line], w)).toEqual(['VL IN TIME 0900', line])
      expect(reportingLinesTyped([line, 'VL IN TIME 0900'], w)).toEqual([line, 'VL IN TIME 0900'])
    })
    it('the words and the try on two rows open a line of their own', () => {
      expect(reportingLinesTyped(['VL IN TIME 0900', 'RU IN TIME', '09:000'], w)).toEqual(['VL IN TIME 0900', 'RU IN TIME 09:000'])
    })
    it('beside a time the app can read it is passed over; four figures, or no figure before the colon, are a time still', () => {
      /* beside IN TIME it stops the line since D4445: no other time is taken, and the note (was 10:00) */
      expect(['RU IN TIME 09:000 1000', 'VL IN TIME 0900 BRIEF 10:200'].map(intimeTime)).toEqual([null, 540])
      expect(told('RU IN TIME 09:000 1000')).toEqual([NOTE('RU', 1)])
      expect(['WAVE 1:0900', 'IN TIME:900', 'WAVE 1: 900', 'A:900'].map(intimeTime)).toEqual([540, 540, 540, 540])
      expect(['WAVE 1 900 VL', 'WAVE 2/930 VL'].map(intimeTime), 'and after figures with no colon between').toEqual([540, 570])
      /* however many figures stand before the colon: a time, folded, must not change what follows it */
      expect(lineClocks('1210:010').map(c => c.min)).toEqual(lineClocks('12:10:010').map(c => c.min))
    })
  })
  describe('D4405 a half-typed time in a line that says IN TIME stands alone, with the note', () => {
    it.each(['10:0', '9:3', '09:', '10:0H', '10:0 L', '9:H'])('RU IN TIME %s: under VL\'s line, above it and by itself', half => {
      const ru = `RU IN TIME ${half}`
      expect(reportingLinesTyped(['VL IN TIME 0900', ru], w)).toEqual(['VL IN TIME 0900', ru])
      expect(reportingLinesTyped([ru, 'VL IN TIME 0900'], w)).toEqual([ru, 'VL IN TIME 0900'])
      expect(told('VL IN TIME 09:00', ru)).toEqual([NOTE('RU', 2)])
      expect(told(ru)).toEqual([NOTE('RU', 1)])
      expect([intimeTime(ru), intimeFold(ru)]).toEqual([null, ru])
    })
    it.each(['RU IN TIME10:0', '10:0IN TIME RU', '10:0HIN TIME RU', '10:IN TIME RU', '10:0H: RU IN TIME', 'RU IN-TIME 10:0', 'RU IN\u00a0TIME 10:0', 'RU IN  TIME 10:0', 'ru intime 10:0'])('%s the same', line => {
      expect(reportingLinesTyped(['VL IN TIME 0900', line], w)).toEqual(['VL IN TIME 0900', line])
      expect(told(line)).toHaveLength(1)
    })
    /* a figure and a colon with nothing after it is a label too ("WAVE 2:"): a try only where a time would stand */
    it.each(['09: RU IN TIME', 'RU IN TIME 09:', 'RU IN TIME 09: + WX', 'RU IN TIME09: WX', ' 9: RU IN TIME', '09:H RU IN TIME', 'IN TIME RU 09:', 'IN TIME RU 9:L '])('%s: the bare colon opens the line, stands straight after IN TIME or ends the line, so it is a try', line => {
      expect(reportingLinesTyped(['VL IN TIME 0900', line], w)).toEqual(['VL IN TIME 0900', line])
      expect(told(line)).toHaveLength(1)
    })
    it.each(['WAVE 2: RU IN TIME', 'NIGHT 2: IN TIME RU', 'WAVE 2: IN TIME RU + WX', 'RU IN TIME WAVE 2: WX'])('%s: a label, not a time', line => {
      expect(told(line), 'alone: RU has no in-time, so the note (D4457; none before it)').toEqual([NONE('RU', 1)])
      expect(reportingIssuesForWave({ ...w, intimes: [line] })[0]!.waits, 'as a line with none, not as a time tried').toBe(true)
      expect(reportingLinesTyped([line, '0900'], w), 'over a time: one line').toEqual([line + ' 0900'])
      expect(intimeTime(line + ' 0900')).toBe(540)
      expect(reportingLinesTyped(['0900', line], w), 'under one').toEqual(['0900 ' + line])
      expect(reportingLinesTyped(['VL IN TIME 0900', line], w), 'under VL\'s line it says IN TIME again, for RU: its own line (D4444; it joined)').toEqual(['VL IN TIME 0900', line])
      expect(reportingLinesTyped([line, 'VL IN TIME 0900'], w)).toEqual([line, 'VL IN TIME 0900'])
    })
    /* KNOWN LIMIT: where a label opens or ends its line it cannot be told from a time half typed, so a time on the row below is
       not taken for that line. He sees the note, and VL has no time until the line is mended */
    it.each(['2: VL IN TIME', 'VL IN TIME WAVE 2:'])('known limit: %s over a row holding only a time is two lines, with the note', line => {
      expect(reportingLinesTyped([line, '0900'], w)).toEqual([line, '0900']); expect(told(line, '09:00')).toEqual([NOTE('VL', 1)])
    })
    it('a label with a figure after its colon stays a try, anywhere', () => {
      for (const s of ['WAVE 2:1 RU IN TIME', 'RU IN TIME WX 9:3 NOTAMS']) expect(reportingLinesTyped(['VL IN TIME 0900', s], w), s).toEqual(['VL IN TIME 0900', s])
    })
    it('against another word it is a try too, as 09:00VL is', () => {
      expect(reportingLinesTyped(['VL IN TIME 0900', '10:0RU IN TIME'], w)).toEqual(['VL IN TIME 0900', '10:0RU IN TIME'])
      expect(told('10:0RU IN TIME'), 'one note for the wave, not one a formation (plan section 12, 13)').toEqual([NOTE('Wave', 1)])
    })
    it('the words and the half on two lines open a line of their own; under a line with no time they join it', () => {
      expect(reportingLinesTyped(['VL IN TIME 0900', 'RU IN TIME', '10:0'], w)).toEqual(['VL IN TIME 0900', 'RU IN TIME 10:0'])
      expect(reportingLinesTyped(['VL IN TIME 0900', 'RU', 'IN TIME', '10:0'], w)).toEqual(['VL IN TIME 0900', 'RU IN TIME 10:0'])
      expect(reportingLinesTyped(['VL IN TIME', '10:0', 'RU IN TIME', '1000'], w)).toEqual(['VL IN TIME 10:0', 'RU IN TIME 1000'])
      expect(reportingLinesTyped(['FIRST WAVE', 'RU IN TIME 10:0'], w)).toEqual(['FIRST WAVE RU IN TIME 10:0'])
    })
    /* two readers' find, 23 Dec 26: a bare colon counts only where it opens or ends its line, so a row joined to it took the
       note away, and RU had no time and no word of it */
    it.each([
      [['VL IN TIME 0900', 'IN TIME RU 10:', 'WX/NOTAMS'], ['VL IN TIME 0900', 'IN TIME RU 10:', 'WX/NOTAMS']],
      [['RU IN TIME AT 10:', 'WX/NOTAMS'], ['RU IN TIME AT 10:', 'WX/NOTAMS']],
      [['IN TIME FOR VL', '09:', 'WX/NOTAMS'], ['IN TIME FOR VL 09:', 'WX/NOTAMS']],
      [['FIRST WAVE', '09: RU IN TIME'], ['FIRST WAVE', '09: RU IN TIME']],
      [['IN TIME RU 09:', 'WX', 'NOTAMS'], ['IN TIME RU 09:', 'WX NOTAMS']],
    ])('%j: joining never takes a line\'s note away', (typed, lines) => {
      expect(reportingLinesTyped(typed, w)).toEqual(lines); expect(told(...lines)).toHaveLength(1)
    })
    it('...where the time is still read, or still told, the words join as ever', () => {
      for (const s of ['RU IN TIME 10:', 'RU IN TIME 10:0', 'RU IN TIME 2590', 'RU IN TIME 1000']) expect(reportingLinesTyped([s, 'WX/NOTAMS'], w), s).toEqual([s + ' WX/NOTAMS'])
    })
    it('its own H or L is no word, so words with no callsign above it go to it; where neither says IN TIME it is no try, and all stay one line', () => {
      expect(reportingLinesTyped(['VL IN TIME 0900', 'IN TIME', '10:0H'], w)).toEqual(['VL IN TIME 0900', 'IN TIME 10:0H'])
      expect(reportingLinesTyped(['VL IN TIME 0900', 'RU BRIEF', '10:0'], w), 'RU is another formation: its own line (D4444)').toEqual(['VL IN TIME 0900', 'RU BRIEF 10:0'])
    })
    it('beside a time the app can read it is only words: no note', () => {
      expect(intimeTime('VL IN TIME 0900 BRIEF 10:2')).toBe(540); expect(told('VL IN TIME 0900 BRIEF 10:2')).toEqual([])
      /* two that were words until 23 Dec 26: RU's own half, its line cut from VL's (D4444), and one right after IN TIME, where no other time is taken (D4445) */
      expect(intimeTime('VL IN TIME 0900 RU IN TIME 10:0')).toBe(540); expect(told('VL IN TIME 0900 RU IN TIME 10:0')).toEqual([NOTE('RU', 1)])
      expect(intimeTime('IN TIME 10:0 0900')).toBeNull(); expect(told('IN TIME 10:0 0900')).toEqual([NOTE('Wave', 1)])
    })
    it('a line that does not say IN TIME joins with no note, and other figures with no colon are no half', () => {
      /* a brief's row stands apart from an in-time since D4444 and D4458, still with no note */
      expect(reportingLinesTyped(['VL IN TIME 0900', 'BRIEF 10:2'], w)).toEqual(['VL IN TIME 0900', 'BRIEF 10:2']); expect(told('BRIEF 10:2')).toEqual([])
      for (const s of ['RATIO 2:1', '10:0', 'WITHIN TIME 10:0']) {
        expect(reportingLinesTyped(['VL IN TIME 0900', s], w), s).toEqual(['VL IN TIME 0900 ' + s]); expect(told(s), s).toEqual([]) }
      for (const s of ['RU IN TIME 09000', 'RU IN TIME 2 SHIPS', 'RU IN TIME 09.0', 'RU IN TIME 8h0']) { expect(atOnce(s), s).toEqual([]); expect(told(s), 'no in-time: the note that waits (D4457); its words by whether a time was typed (D4479)').toEqual([(s.endsWith('SHIPS') ? NONE : NOTE)('RU', 1)]) }
    })
    /* his M5, 23 Dec 26: the bare hour is the same slip */
    describe('D4409 a line ending in IN TIME and a bare hour is a try at a time too', () => {
      it.each(['RU IN TIME 10', 'RU IN TIME 9', 'RU IN TIME 25', 'RU IN TIME 10H', 'RU IN TIME 9 L', 'RU IN TIME10', 'RU IN-TIME 10', 'ru intime 10', 'IN TIME 10', 'WAVE 2: RU IN TIME 10',
        /* a mark or two after the hour is no word (the last blind reader's find, 23 Dec 26: "10," took VL's 09:00 with no note) */
        'RU IN TIME 10,', 'RU IN TIME 10.', 'RU IN TIME 10 -', 'RU IN TIME 10/', 'RU IN TIME 10+', 'RU IN TIME 10?!', 'RU IN TIME 10H,', 'RU IN TIME 9 L. ', 'RU IN TIME10;', 'RU IN TIME 10:', 'RU IN TIME 10:,'])('%s: the note, and a line of its own under VL\'s and over it', line => {
        expect([intimeTime(line), intimeFold(line)]).toEqual([null, line])
        expect(told(line).length, 'by itself').toBeGreaterThan(0)
        expect(reportingLinesTyped(['VL IN TIME 0900', line], w)).toEqual(['VL IN TIME 0900', line])
        expect(reportingLinesTyped([line, 'VL IN TIME 0900'], w)).toEqual([line, 'VL IN TIME 0900'])
      })
      it('RU gets the note by name, and no time from it', () => {
        expect(told('VL IN TIME 09:00', 'RU IN TIME 10')).toEqual([NOTE('RU', 2)])
      })
      it.each([['10'], ['9H'], ['10,'], ['9H.'], ['10 -']])('the words over %s: a line of its own, as they are over 10:0', hour => {
        expect(reportingLinesTyped(['VL IN TIME 0900', 'RU IN TIME', hour], w)).toEqual(['VL IN TIME 0900', 'RU IN TIME ' + hour])
        expect(reportingLinesTyped(['VL IN TIME 0900', 'RU', 'IN TIME', hour], w)).toEqual(['VL IN TIME 0900', 'RU IN TIME ' + hour])
        expect(reportingLinesTyped(['VL IN TIME 0900', 'IN TIME', hour], w)).toEqual(['VL IN TIME 0900', 'IN TIME ' + hour])
      })
      it('a remark on the row under it never takes the note away', () => {
        expect(reportingLinesTyped(['VL IN TIME 0900', 'RU IN TIME 10', 'WX/NOTAMS'], w)).toEqual(['VL IN TIME 0900', 'RU IN TIME 10', 'WX/NOTAMS'])
      })
      it('only straight after IN TIME and at the line\'s end, and only with no time the app can read', () => {
        for (const s of ['VL IN TIME 2 SHIPS', 'IN TIME 2 SHIPS', 'VL IN TIME 2 SHIPS.', 'RU IN TIME, WX -', 'RU 10,', '0900 VL IN TIME 10,', 'VL IN TIME 30 PRIOR', 'RU WAVE 2', 'IN TIME RU 10', 'RU 10', 'RU IN TIME - 10', 'RU IN TIME AT 10', 'WITHIN TIME 10', 'RU IN TIMES 10', '10 IN TIME RU', '0900 VL IN TIME 10']) expect(atOnce(s), s).toEqual([])
        expect(reportingLinesTyped(['VL IN TIME 0900', '10'], w)).toEqual(['VL IN TIME 0900 10'])
        /* another formation's row never joins VL's (D4444; it did) */
        for (const s of ['RU 2 SHIPS', 'IN TIME RU 10']) expect(reportingLinesTyped(['VL IN TIME 0900', s], w), s).toEqual(['VL IN TIME 0900', s])
        /* the figures on a row of their own belong to IN TIME only where that row stands right under the words */
        expect(reportingLinesTyped(['VL IN TIME 0900', 'RU IN TIME', 'WX', '10'], w)).toEqual(['VL IN TIME 0900', 'RU IN TIME WX 10'])
        expect(reportingLinesTyped(['0900 VL IN TIME', 'RU', '10'], w)).toEqual(['0900 VL IN TIME', 'RU 10'])
      })
      it('words or more figures after the hour: a line of its own too, with the note (D4444, D4457; a known limit until 23 Dec 26, joined and untold)', () => {
        for (const s of ['RU IN TIME 10 WX', 'IN TIME 10 RU', 'RU IN TIME 10, WX', 'RU IN TIME 10-12']) { expect(reportingLinesTyped(['VL IN TIME 0900', s], w), s).toEqual(['VL IN TIME 0900', s]); expect(told(s), s).toEqual([NOTE('RU', 1)]) }
      })
    })
    it('standing alone, RU still has the whole wave\'s line, and never VL\'s time', () => {
      const at = (intimes: string[]) => w.formations.map(f => { const r = resolveReporting({ ...w, intimes }, f, 840).report; return r == null ? null : hhmm(r) })
      expect(at(['VL IN TIME 09:00', 'RU IN TIME 10:0'])).toEqual(['09:00', null])
      expect(at(['VL IN TIME 09:00', 'RU IN TIME 10:0', '08:00 IN TIME'])).toEqual(['09:00', '08:00'])
    })
  })
})

describe('W5 waveInTime — a reporting line on a wave with no take-off yet', () => {
  const blank = (cs = '') => ({ cs, msn: '', to: '', ld: '', br: '', aircraft: [] as any[] })
  it("reads the line's clock, as the day's checks do", () => {
    const w: any = { intimes: ['08:00 IN TIME + WX/NOTAMS'], formations: [blank()] }
    expect(waveInTime(w)).toBe(8 * 60)
    expect(resolveReporting(w, w.formations[0], NaN).report).toBe(8 * 60)
  })
  it('a mix: the untimed formation counts beside the timed one, earliest wins', () => {
    const w: any = { intimes: ['09:00 VL IN TIME', '07:30 RU IN TIME'], formations: [{ ...blank('VL'), to: '12:00', ld: '13:00' }, blank('RU')] }
    expect(waveInTime(w)).toBe(7 * 60 + 30)
  })
  it('every formation cancelled or none yet: the earliest typed clock; no line and no take-off: nothing', () => {
    expect(waveInTime({ intimes: ['10:00 RALLY', '08:15 IN TIME'], formations: [{ ...blank('VL'), cx: 'WX' }] })).toBe(8 * 60 + 15)
    expect(waveInTime({ intimes: ['08:15 IN TIME'], formations: [] })).toBe(8 * 60 + 15)
    expect(waveInTime({ intimes: [], formations: [blank()] })).toBe(null)
    expect(waveInTime({ intimes: ['IN TIME + WX/NOTAMS'], formations: [blank()] })).toBe(null)
  })
})
