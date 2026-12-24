/* [DRAFT-COUNT-HANDOVER] step 1: THE SAME EDITS COUNT THE SAME IN EVERY WORDING (D4531). The app writes a wave's in-times as
   "0600H: FIRST WAVE VL IN TIME + WX/NOTAMS", and an earlier version of the count took two such lines at one time for one
   line reworded, because the words IN TIME were "kept": VL and RU changing times was 2 there and 3 in the bare "VL 06:00".
   Every random day the count had been held against was written bare, so nothing saw it. Here a day is made as formations,
   heights, remarks and times; it is written down in each wording; and words that every line of a list carries must change
   neither the number nor whether there is a new order. What the number itself must be is held in units-count.test.ts and
   units-match.test.ts. */
import { expect, it } from 'vitest'
import type { Day } from './schema'
import { intimeFold } from './reporting'
import { unitsOf } from './units'

/* one line, before it is written in any wording. Every line has a time: one without has no "0600H:" in front in the app's
   full wording, so it would carry fewer of the shared words than its neighbours do. */
type Line = { name: string, height: string, remark: string, time: number }
type Wording = (line: Line) => string
const hhmm = (t: number, colon = '') => String(Math.floor(t / 60)).padStart(2, '0') + colon + String(t % 60).padStart(2, '0')
const said = (...parts: string[]) => parts.filter(Boolean).join(' ')

/* a callsign with one figure is a word the line may say already ("1 X VIPER 1"); one with three reads as a clock time, but for
   the wave's own callsigns (D4531) */
const NUMBERED = ['VIPER 1', 'VIPER 2', 'VIPER 101'], CREWS = ['VL', 'RU', 'BM', 'BLACK KNIGHT', ...NUMBERED]
const LISTS: Record<'intimes' | 'traffic', { names: string[], heights: string[], wordings: Record<string, Wording> }> = {
  intimes: {
    /* '' is an in-time for the whole wave */
    names: ['VL', 'VL', 'RU', 'RU', 'BM', 'BLACK KNIGHT', '', ...NUMBERED], heights: [''],
    wordings: {
      'bare, VL 06:00': x => said(x.name, hhmm(x.time, ':'), x.remark),
      'short, VL IN TIME 0600': x => said(x.name, 'IN TIME', hhmm(x.time), x.remark),
      'in full, 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS': x => said(hhmm(x.time) + 'H:', 'FIRST WAVE', x.name, 'IN TIME + WX/NOTAMS', x.remark),
      /* D4531: the same as the In-time box saves it, a colon put into every three or four figures, so VIPER 101 is kept VIPER 01:01 */
      'in full as the box saves it, 06:00H: FIRST WAVE VIPER 01:01 IN TIME + WX/NOTAMS': x => intimeFold(said(hhmm(x.time) + 'H:', 'FIRST WAVE', x.name, 'IN TIME + WX/NOTAMS', x.remark), []),
    },
  },
  traffic: {
    names: ['TANKER', 'TANKER', 'HELO', 'TANKER SHELL', 'TANKER TEXACO', 'JET', ...NUMBERED, 'VIPER 1', 'VIPER 2'], heights: ['', '', '', 'FL240', '500 FT', '5000 FT'],
    wordings: {
      'bare, TANKER 0900': x => said(x.name, x.height, hhmm(x.time), x.remark),
      'with 1 X and DELTA on every line': x => said('1 X', x.name, '/ DELTA /', x.height, hhmm(x.time) + 'H', x.remark),
    },
  },
}

/* Math.imul keeps every step inside 32 bits, so the numbers never fall into a short cycle */
function source(seed: number) {
  let state = seed
  const rnd = (n: number) => {
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % n
  }
  return { rnd, pick: <T,>(xs: T[]) => xs[rnd(xs.length)] }
}

const crew = (cs: string) => ({ rid: cs, cs, msn: '', to: '', ld: '', br: '', rl: '', aircraft: [] })
const dayWith = (field: string, lines: string[], crews: string[]): Day => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [],
  ground: [], dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, formations: crews.map(crew),
    intimes: [], traffic: [], [field]: lines }] }) as any

/* The floors: how many different days, how many of them with a new order, and how many where one line now stands at the old
   time of another. The last is what the fault needed, so days without it would prove little. */
it.each([['intimes', 1900, 380, 800], ['traffic', 2000, 220, 800]] as const)(
  'D4531 words that every line carries change neither the number nor the new order, both ways: %s', (field, days, orders, onAnOldTime) => {
    const { names, heights, wordings } = LISTS[field], { rnd, pick } = source(4470)
    /* WX is a word that every in-time carries already in the full wording */
    const time = () => 360 + 30 * rnd(6), remark = () => pick(['HOLD', 'STEP', 'LATE', 'WX'])
    const fresh = (): Line => ({ name: pick(names), height: pick(heights), remark: rnd(4) ? '' : remark(), time: time() })
    /* one thing a scheduler does to the list */
    const edited = (list: Line[]): Line[] => {
      const out = list.map(x => ({ ...x })), i = rnd(out.length || 1), j = rnd(out.length || 1), what = rnd(12)
      if (!out.length || what === 0) out.push(fresh())
      else if (what === 1) out[i].time = time()
      else if (what === 2) out[i].remark = out[i].remark && rnd(2) ? '' : remark()
      else if (what === 3) out[i].name = pick(names)
      else if (what === 4) out.splice(i, 1)
      else if (what === 5) out.push({ ...out[i], remark: '', time: time() })
      else if (what === 6) out.splice(j, 0, ...out.splice(i, 1))
      else if (what === 7) [out[i].time, out[j].time] = [out[j].time, out[i].time]
      else if (what === 8) [out[i].name, out[j].name] = [out[j].name, out[i].name]
      else if (what === 9) out[i].height = pick(heights)
      /* another remark typed where the line stands, and the old line typed again below */
      else if (what === 10) {
        out.push({ ...out[i], time: time() })
        out[i].remark = remark()
      }
      else for (const x of out) if (rnd(3)) x.time += 30
      return out
    }
    const seen = new Set<string>(), wrong: string[] = []
    let reordered = 0, taken = 0
    for (let k = 0; k < 2200; k++) {
      const was = Array.from({ length: 2 + rnd(4) }, fresh)
      let is = was
      for (let n = 1 + rnd(3); n > 0; n--) is = edited(is)
      const key = JSON.stringify([was, is])
      if (seen.has(key) || JSON.stringify(was) === JSON.stringify(is)) continue
      seen.add(key)
      /* the wave's formations are the ones its lines name on either day: a row nobody names is only time spent */
      const crews = CREWS.filter(cs => [...was, ...is].some(x => x.name === cs))
      const counts = Object.entries(wordings).map(([name, write]) => {
        const [a, b] = [was, is].map(list => dayWith(field, list.map(write), crews))
        const [there, back] = [unitsOf(a, b, 0), unitsOf(b, a, 0)].map(units =>
          units.length + (units.some(u => u.aspect === 'order') ? ' with a new order' : ''))
        return { name, there, back }
      })
      const [{ there }] = counts
      if (counts.some(x => x.there !== there || x.back !== there)) {
        wrong.push([was, is].map(list => list.map(Object.values(wordings)[0]).join(' | ')).join('  to  ') + ': ' +
          counts.map(x => `${x.name}: ${x.there}, backwards ${x.back}`).join('; '))
      }
      reordered += Number(there.endsWith('order'))
      taken += Number(is.some(x => was.some(y => y.time === x.time && y.name !== x.name) && !was.some(y => y.time === x.time && y.name === x.name)))
    }
    expect(wrong.slice(0, 5), `${wrong.length} of ${seen.size} days`).toEqual([])
    expect(seen.size).toBeGreaterThanOrEqual(days)
    expect(reordered).toBeGreaterThanOrEqual(orders)
    expect(taken).toBeGreaterThanOrEqual(onAnOldTime)
  })
