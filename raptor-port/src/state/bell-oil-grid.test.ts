// @vitest-environment jsdom
/* EVERY MIX OF CHANGES ONE SAVE CAN MAKE, AGAINST WHAT ITS LINE MUST SAY OF THE OIL ([INFO-ONLY-BELL], 30 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-info-only-bell-plan.md, "Why two roads were left" and "For others, not you"; his D4762, D4763, D4765 to D4769, D4863). A save that did
   several things at once lost its news on a new road each time it was looked at, because the rule had been tried one road at a time. So here
   each mix of a new date, new hours, a new kind, its people, its three marks, the answer told and what it earns the reader before and after
   goes through the bell's own line (state/notices.ts common, noticeWords).
   WHAT IT MUST SAY IS WORKED OUT HERE, from the change and the rulings alone (`ought`): the very words, or the reason there are none. The
   rule's own reason is then held against it, never asked for it. What a save truly does to a person's OIL is given to it, not worked out:
   that is held against the OIL credit by state/bell-oil-model.test.ts, and through the real doors by state/sharedinput-keeps-bell.test.ts. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { HEX, OUTLAW, RANGER, SABER, TALLY } from '../test-support/shareddelete-bell-kit'
import { oilAskPlan } from '../leavewar/sync'
import { setOilPlan } from './inputgate-hook'
import { common, noticeWords, oilSay, oilTold, type NoticePart, type OilFacts, type OilUntold, type ReaderOil } from './notices'

withThird()

/* ---- one mix ---- */
/* the new kinds: one that can earn and stands on the programme; an overseas duty, which can earn and which the Unavailable list shows by its
   kind alone, with no `g` on it; and a Personal, which earns none. (A course can earn, and is saved as filed there: the `u` rows.) */
type Kind = 'Duty' | 'Meeting' | 'OD' | 'Personal'
type Told = { k: 'oil'; v: 'y' | 'n' | 'mix'; first?: true } | null
interface Mix {
  // any: an input record is untyped (a verbatim port, src/engine/inputs.ts)
  b: any; a: any; kind: Kind; moved: boolean; hours: boolean; who: 'same' | 'off' | 'replaced'
  part: Told; noil: boolean; waits: boolean
  /** `own`: the OIL his line goes by, his own or, for whoever filed it, anybody's; `idle`: he filed it, it is his, and it earns him nothing */
  him: string; filed: boolean; own: ReaderOil; anybody: ReaderOil; readers: ReaderOil[]; idle: boolean; facts: OilFacts
}
const ON_OFF = [[0, 0], [1, 0], [0, 1], [1, 1]] as const
/** its row: on the programme (g), rejected (r), filed under Unavailable (u) */
const ROWS = [['g', 'g'], ['r', 'g'], ['g', 'r'], ['r', 'r'], ['r', 'u'], ['g', 'u']] as const
const ANSWERS: readonly Told[] = [null, { k: 'oil', v: 'n' }, { k: 'oil', v: 'y', first: true }, { k: 'oil', v: 'y' }, { k: 'oil', v: 'mix', first: true }]
/** every mix for this kind, a Duty before: what cannot be together is left out (nobody is asked, or answers, while it is silent) */
function each(kind: Kind, fn: (m: Mix) => void): void {
  const people = [HEX, OUTLAW, RANGER].map(p => ({ p })), asks = kind !== 'Personal'
  for (const moved of [false, true]) for (const hours of [false, true]) for (const who of ['same', 'off', 'replaced'] as const)
    for (const [cx0, cx1] of ON_OFF) for (const [i0, i1] of ON_OFF) for (const [r0, r1] of ROWS) {
      const row = (type: string, day: string, s: number, ps: unknown[], acc: string, cx: number, info: number) => ({ iid: 'x', type, date: day, yr: 2026, s, e: 600, by: RANGER, people: ps, acc: type === 'OD' && acc === 'g' ? undefined : acc, ...(cx ? { cx: true } : {}), ...(info ? { info: true } : {}) })
      const b = row('Duty', 'Jul 18', 540, people, r0, cx0, i0)
      const a = row(kind, moved ? 'Jul 19' : 'Jul 18', hours ? 480 : 540, who === 'same' ? people : who === 'off' ? people.filter(x => x.p !== OUTLAW) : [{ p: TALLY }], r1, cx1, i1)
      const hushB = !!(cx0 || i0 || r0 === 'r'), hushA = !!(cx1 || i1 || r1 === 'r'), gone = who === 'replaced'
      for (const part of asks && !hushA ? ANSWERS : [null]) for (const noil of !part && !hushA && !hushB && (moved || hours || !asks) ? [false, true] : [false])
        /* (everybody replaced and a Yes ended: no day is asked about now, so it earns nobody anything) */
        for (const waits of asks && !hushA && !noil && (!part || part.v === 'mix') ? [false, true] : [false]) {
          /** three yes-or-noes: would it have earned him some without its marks, would it now, on a kept answer */
          const oil = (n: number): ReaderOil => { const bare = !!(n & 1), unmarked = !!(n & 2) && asks && !cx1 && r1 !== 'r' && !(gone && noil), now = unmarked && !i1; return { bare, before: bare && !hushB, unmarked, now, kept: now && !!(n & 4) && !gone } }
          /** `his`: whose it is, of whoever filed it — his before and after, by name or by its ALL AVAIL, though he may be busy; his now alone, put in by this save; or no more his than anyone's (D4863) */
          const read = (him: string, mine: ReaderOil, any: ReaderOil, his: 'both' | 'now' | '' = ''): void => {
            const filed = him !== HEX, own = filed ? any : mine, idle = !!his && !mine.now
            fn({ b, a, kind, moved, hours, who, part, noil, waits, him, filed, own, anybody: any, idle, readers: his === 'both' ? [any, mine] : [own], facts: { told: () => ({ part, noil }), gone: () => gone, waits: () => waits, within: () => his === 'both', none: () => idle, of: w => (w === '' ? any : mine) } })
          }
          for (let n = 0; n < 8; n++) {
            const x = oil(n)
            if (gone) { read(RANGER, x, x); continue }
            read(SABER, oil(0), x)                                                                        // one who filed it for others by name: anybody's
            for (let o = 0; o < 8; o++) {
              const y = oil(o), any = { bare: x.bare || y.bare, before: x.before || y.before, unmarked: x.unmarked || y.unmarked, now: x.now || y.now, kept: x.kept || y.kept }
              if (o === 0 || o === 3) read(HEX, x, any)                                                   // Hex, his own: beside nobody else who earns, or others who did and do
              read(RANGER, x, any, 'both'); if (!x.bare) read(RANGER, x, any, 'now')
            }
          }
        }
    }
}

/* ---- what its line must say ---- */
const NONE = 'which earns no OIL', AGAIN = 'so it earns OIL again', STILL = 'but info only, so it earns no OIL', OTHERS = 'for others, not you'
/** the answer as the line tells it */
const answered = (part: Told): string => (!part ? '' : `${part.first ? 'OIL answered' : 'OIL answer changed'}${part.v === 'mix' ? '' : `${part.first ? ': ' : ' to '}${part.v === 'y' ? 'Yes' : 'No'}`}`)
/** the very words on how his OIL stands, or why there are none; neither: it did not change, and nothing may be said of it */
function ought(m: Mix): { words?: string; why?: OilUntold } {
  const { b, a, moved, part } = m, retyped = m.kind !== 'Duty', off = !!a.cx || a.acc === 'r'
  const uncancelled = !!b.cx && !a.cx, putBack = b.acc === 'r' && a.acc !== 'r', unmarked = !!b.info && !a.info
  const date = `now ${[moved ? 'Sun 19 Jul' : '', m.hours ? '08:00–10:00' : ''].filter(Boolean).join(' ')}`
  const some = m.anybody.now, ends = m.idle && some ? `which earns OIL ${OTHERS}` : NONE, not = m.idle ? ` ${OTHERS}` : ''   // it earns others, and not him who filed it (D4863)
  const ending = moved && m.kind !== 'Personal' ? `${date}, ${ends}` : retyped ? `Duty changed to ${m.kind}, ${ends}` : `${date}, ${ends}`
  /* a Yes told to one whom it earns nothing (D4863): the ending once, on its new days, on the kind that ended it for everyone, or on the answer; but
     the info mark off, which brings a kept Yes back for others, says it itself */
  if (part?.v === 'y' && (m.filed ? m.idle || !some : !m.own.now)) {
    if (unmarked && !uncancelled && !putBack && m.idle && some && !m.own.before && m.own.kept && m.own.bare) return { words: `no longer info only, ${AGAIN}${not}` }
    const says = some ? `which earns OIL ${OTHERS}` : NONE
    return { words: moved ? `${date}, ${says}` : !some && retyped && m.readers.some(x => x.before && !x.now) ? `Duty changed to ${m.kind}, ${says}` : `${answered(part)}, ${says}` }
  }
  if (m.noil && !m.own.now) return { words: ending }                                                    // a Yes ended: to each whom it earns nothing now, by anybody's for whoever filed it (D4769)
  if (m.readers.some(x => x.before && !x.now)) {
    if (off) return { why: 'off' }                                                                      // "Cancelled", "Taken off the programme" stay short (D4768)
    if (!!a.info && !b.info) return { words: `marked info only, ${NONE}` }                              // D4763
    if (!moved && !retyped) return { why: 'people' }                                                    // as built (the plan, question 3)
    return part?.v === 'n' ? { why: 'no' } : m.waits ? { why: 'waits' } : { words: ending }             // D4768, reading 5
  }
  /* the way back: the cancel off, put back or filed, before the info mark off; beside an answer told, only on an answer it had kept and
     where it would have earned him some all along (D4765, D4766, D4768) */
  const filedNow = a.acc === 'u' || m.kind === 'OD', lift = uncancelled ? 'un-cancelled' : putBack ? (filedNow ? 'filed under Unavailable' : 'back on the programme') : ''
  const free = !part || (m.own.kept && m.own.bare)
  if (lift && !off && a.info && m.own.unmarked) return { words: `${lift}, ${STILL}` }
  const back = m.readers.filter(x => !x.before && x.now)
  if (!back.length) return {}
  if ((lift || unmarked) && free && !m.own.before && m.own.now) return { words: `${lift ? `${lift}, ${lift.startsWith('filed') ? 'and it earns OIL again' : AGAIN}` : `no longer info only, ${AGAIN}`}${not}` }
  if (!moved && !retyped && !lift && !unmarked) return { why: 'people' }                                // its hours or its people alone
  if (m.who === 'replaced') return { why: 'replaced' }
  if (!back.some(x => x.kept)) return { why: part ? 'given' : m.waits ? 'waits' : 'people' }            // as built (the plan, question 2), but where an answer says it
  return moved ? { words: `${date}, ${AGAIN}${not}` } : { why: 'people' }                               // D4767
}
/** the words as `count` finds them, whatever letter the line gives them */
const count = (line: string, w: string): number => line.toLowerCase().split(w.toLowerCase()).length - 1
/** the mix, for whoever reads a failing one */
function told(m: Mix): string {
  const { b, a } = m, oil = (x: ReaderOil): string => `${x.before ? 'earned' : x.bare ? 'would have earned but for its marks' : 'earned none'} → ${x.now ? `earns${x.kept ? ' on a kept answer' : ''}` : x.unmarked ? 'would but for the info mark' : 'earns none'}`
  const changes = [m.moved && 'Sat 18 to Sun 19', m.hours && 'new hours', m.kind !== 'Duty' && `Duty made ${m.kind}`, m.who === 'off' && 'Outlaw taken off', m.who === 'replaced' && 'everybody replaced by Tally',
    (b.cx || a.cx) && `cancelled ${!!b.cx} → ${!!a.cx}`, (b.info || a.info) && `info only ${!!b.info} → ${!!a.info}`, (b.acc !== 'g' || a.acc !== 'g') && `row ${b.acc} → ${a.acc ?? 'shown there by its kind'}`,
    m.part && `answer told: ${m.part.v}`, m.noil && 'a Yes ended', m.waits && 'a day waits']
  const who = m.him === HEX ? 'Hex, in it' : m.him === RANGER ? 'Ranger, who filed it' : 'Saber, who filed it, not in it'
  return `${changes.filter(Boolean).join('; ') || 'nothing changed'} | ${who}: ${m.filed ? `anybody ${oil(m.own)}${m.readers[1] ? `, himself ${oil(m.readers[1])}` : m.idle ? ', put in, and it earns him none' : ''}` : `${oil(m.own)}, anybody ${oil(m.anybody)}`}`
}
const words = (what: NoticePart[]): string => noticeWords({ id: 'n', to: HEX, by: null, at: 0, iid: 'x', name: 'Duty', day: '2026-07-18', what }).what

/* the phrases of how the OIL stands, each as the end of what is said, and which of them each kind can bring out: a Personal earns none, so it can only end */
const SAID = [`Sun 19 Jul, ${NONE}`, `, ${NONE}`, `marked info only, ${NONE}`, `un-cancelled, ${AGAIN}`, `un-cancelled, ${STILL}`, `back on the programme, ${AGAIN}`, `back on the programme, ${STILL}`,
  'filed under Unavailable, and it earns OIL again', `filed under Unavailable, ${STILL}`, `no longer info only, ${AGAIN}`, `Sun 19 Jul, ${AGAIN}`,
  ...[`Sun 19 Jul, which earns OIL`, `Yes, which earns OIL`, `un-cancelled, ${AGAIN}`, `back on the programme, ${AGAIN}`, 'filed under Unavailable, and it earns OIL again', `no longer info only, ${AGAIN}`, `Sun 19 Jul, ${AGAIN}`].map(w => `${w} ${OTHERS}`),
  `Yes, ${NONE}`]
describe('every mix of changes in one save: each ending and each return has its words, or its reason', () => {
  for (const kind of ['Duty', 'Meeting', 'OD', 'Personal'] as const) {
    it(kind === 'Duty' ? 'a duty that stays one' : `a duty made ${kind}`, () => {
      const bad = new Map<string, { n: number; first: string }>(), said: Record<string, number> = {}, untold: Partial<Record<OilUntold, number>> = {}
      let mixes = 0
      each(kind, m => {
        mixes++
        const answer = answered(m.part)                    // before the app is asked: it is shared by every reader, and a change made to it would move what is expected with it
        const line = words(common(m.b, m.a, m.him, false, m.filed, m.facts)), { words: want, why } = ought(m), low = line.toLowerCase()
        const fault = (what: string): void => { const had = bad.get(what); if (had) had.n++; else bad.set(what, { n: 1, first: `${told(m)} => reads "${line}"${want ? `, not "${want}"` : ''}` }) }
        if (want && count(line, want) !== 1) fault('how his OIL stands is not said')
        if ((low.match(/earns? no oil|earns oil again|earns? oil for others/g) ?? []).length !== (want ? 1 : 0)) fault(want ? 'how his OIL stands is said twice, or another way' : `said, and it is to say nothing${why ? ` (${why})` : ''}`)
        if (count(line, OTHERS) !== (want?.endsWith(OTHERS) ? 1 : 0)) fault('"for others, not you" where he earns or nobody does, or not where it is owed')
        if (m.part && Object.keys(m.part).some(k => k === 'oth' || k === 'noil')) fault('his ending written on the answer every reader shares')
        if (count(line, STILL) !== (want?.endsWith(STILL) ? 1 : 0)) fault('"but info only" where the info mark alone does not stop it, or not where it does')
        if (answered(m.part) !== answer) fault('the answer every reader shares, changed by asking for one line')
        if (count(line, 'OIL answer') !== (answer ? 1 : 0) || !line.includes(answer)) fault('the answer is not told, or told though none was given')
        /* against a plain answer: the answer, then "but", then his own (D4768, reading 5) */
        const against = !!want && !want.startsWith('OIL answer') && ((m.part?.v === 'y' && /which earns (no OIL|OIL for)/.test(want)) || (m.part?.v === 'n' && want.includes('earns OIL again')))
        if (against ? !low.includes(`${answer}, but ${want}`.toLowerCase()) : /, but (?!info only)/.test(low)) fault('the last word goes against his own OIL, or a "but" that is none')
        /* a line that tells of the OIL counts neither where it stands nor who was taken off (D4663, D815, D4765, D4768) */
        if (/oil/.test(low)) for (const [on, w] of [[m.a.cx && !m.b.cx, 'cancelled'], [m.b.cx && !m.a.cx, 'un-cancelled'], [m.b.acc === 'g' && m.a.acc === 'r', 'taken off the programme'], [m.a.acc === 'u', 'filed under unavailable'], [m.b.acc === 'r' && m.a.acc !== 'r' && m.a.acc !== 'u', kind === 'OD' ? 'filed under unavailable' : 'back on the programme'], [m.who !== 'same', 'taken off']] as const)
          if (on && !low.includes(w)) fault(`counted, and not said: ${w}`)
        const got = oilSay(common(m.b, m.a, m.him, true), m.b, m.a, m.facts, m.him, m.filed), rule = typeof got === 'string' ? got : undefined
        /* (cancelled or rejected, or by its people or its hours alone, it answers so before it asks whether there was anything to tell) */
        if (why ? rule !== why : rule && (want || (rule !== 'off' && rule !== 'people'))) fault(`the rule’s own reason is ${rule ?? 'none'}, not ${why ?? 'none'}`)
        if (why) untold[why] = (untold[why] ?? 0) + 1
        if (want) for (const w of SAID) if (want.endsWith(w)) said[w] = (said[w] ?? 0) + 1
      })
      expect([...bad].map(([what, { n, first }]) => `${what}, ${n} of ${mixes} mixes; the first: ${first}`)).toEqual([])
      /* what it was asked: a grid that brings a phrase or a reason out nowhere would pass whatever became of it */
      const earns = kind !== 'Personal', can = SAID.filter(w => (earns ? kind !== 'OD' || !w.startsWith('back on') : w === `, ${NONE}` || w.startsWith('marked')))
      expect(Object.keys(said).sort(), JSON.stringify(said)).toEqual([...can].sort())
      expect(Object.keys(untold).sort(), JSON.stringify(untold)).toEqual(earns ? ['given', 'no', 'off', 'people', 'replaced', 'waits'] : ['off'])
    })
  }
})

describe('three days, every way they can be asked about and answered before and after', () => {
  it('everybody in it replaced: the Yes they held ends where no day asks any more, and every answer told is a first (D4769, D4762)', () => {
    const DAYS3 = ['2026-07-18', '2026-07-19', '2026-07-25'], bad: string[] = [], seen = { told: 0, ended: 0, waits: 0 }
    const sets = Array.from({ length: 8 }, (_x, m) => DAYS3.filter((_d, i) => m & (1 << i))), threes = Array.from({ length: 27 }, (_x, m) => [m % 3, Math.floor(m / 3) % 3, Math.floor(m / 9)])
    setOilPlan((r: any) => r.asks.map((iso: string) => ({ iso, amt: 1 })))
    try {
      for (const was of sets) for (const now of sets) for (const old of threes) for (const act of threes) {
        if (act.some((v, i) => v && !now.includes(DAYS3[i]!))) continue
        /* the old answers go with the people; only what this save gives is left */
        const oil: Record<string, number> = {}, next: Record<string, number> = {}
        DAYS3.forEach((d, i) => { if (old[i]) oil[d] = old[i]! - 1; if (act[i]) next[d] = act[i]! - 1 })
        const b = { type: 'Duty', date: 'Jul 18', people: [{ p: HEX }], asks: was, oil }, a = { ...b, date: 'Jul 19', asks: now, oil: next, people: [{ p: OUTLAW }] }
        const { part, noil } = oilTold(b, a, new Set(Object.keys(next))), gave = Object.keys(next).length > 0
        const ends = !gave && was.some(d => oil[d] === 1) && !now.length
        if (!!part !== gave || (part && !part.first) || noil !== ends) bad.push(JSON.stringify({ was, oil, now, next, part, noil }))
        if (part) seen.told++; else if (noil) seen.ended++; else seen.waits++
      }
    } finally { setOilPlan(oilAskPlan) }
    expect([bad.length, bad[0]]).toEqual([0, undefined])
    for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(50)
  })
  it('an answer is told if, and only if, one was given for a day not asked about just before, or says another thing now (D4762)', () => {
    const DAYS3 = ['2026-07-18', '2026-07-19', '2026-07-25'], NAMES = ['Sat 18', 'Sun 19', 'Sat 25'], bad = new Map<string, { n: number; first: string }>()
    const sets = Array.from({ length: 8 }, (_x, m) => DAYS3.filter((_d, i) => m & (1 << i))), threes = Array.from({ length: 27 }, (_x, m) => [m % 3, Math.floor(m / 3) % 3, Math.floor(m / 9)])
    const seen = { told: 0, same: 0, ended: 0, silent: 0 }
    setOilPlan((r: any) => r.asks.map((iso: string) => ({ iso, amt: 1 })))
    try {
      /* `old`: each day not answered, No, or Yes. `act`: left as it is, No given, or Yes given; the same one too, as where the new hours had dropped it */
      for (const was of sets) for (const now of sets) for (const old of threes) for (const act of threes) {
        if (act.some((v, i) => v && !now.includes(DAYS3[i]!))) continue                                  // only a day asked about is answered
        const oil: Record<string, number> = {}, next: Record<string, number> = {}, given = new Set<string>()
        DAYS3.forEach((d, i) => { if (old[i]) next[d] = oil[d] = old[i]! - 1; if (act[i]) { next[d] = act[i]! - 1; given.add(d) } })
        const b = { type: 'Duty', date: 'Jul 18', people: [{ p: HEX }], asks: was, oil }, a = { ...b, date: 'Jul 19', asks: now, oil: next }
        const { part, noil } = oilTold(b, a, given)
        const fault = (what: string): void => {
          const say = (days: readonly string[], o: Record<string, number>): string => DAYS3.map((d, i) => `${NAMES[i]}${days.includes(d) ? '' : ' (not asked)'} ${o[d] == null ? '–' : o[d] ? 'Yes' : 'No'}`).join(', ')
          const had = bad.get(what); if (had) had.n++; else bad.set(what, { n: 1, first: `${say(was, oil)} → ${say(now, next)}; given ${[...given].join(', ') || 'none'} => ${JSON.stringify(part)}, a Yes ended: ${noil}` })
        }
        const news = [...given].filter(d => !was.includes(d) || oil[d] !== next[d]), all = now.map(d => next[d]), v = all.every(x => x === 1) ? 'y' : all.every(x => x === 0) ? 'n' : 'mix'
        if (!!part !== news.length > 0) fault(part ? 'told, and none was given' : 'given, and not told')
        if (part && part.v !== v) fault('told as another answer')
        const ends = !news.length && was.some(d => oil[d] === 1) && all.every(x => x === 0)
        if (noil !== ends) fault(noil ? 'a Yes said to end, and it did not' : 'a Yes ended, and it is not said')
        /* "changed": another answer now for a day that had one; or every day it had was answered, none of them is asked about now, and the new ones do not say the same */
        const whole = was.length > 0 && was.every(d => oil[d] != null) && !now.some(d => was.includes(d)), said = was.map(d => oil[d])
        const same = whole && ((v !== 'mix' && said.every(x => x === (v === 'y' ? 1 : 0))) || said.join() === all.join())
        const changed = news.some(d => was.includes(d) && oil[d] != null) || (whole && !same)
        if (part && !part.first !== changed) fault('"answered" for "changed", or the other way round')
        if (part) { seen.told++; if (same) seen.same++ } else if (noil) seen.ended++; else seen.silent++
      }
    } finally { setOilPlan(oilAskPlan) }
    expect([...bad].map(([what, { n, first }]) => `${what}, ${n} times; the first: ${first}`)).toEqual([])
    for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(100)
  })
})
