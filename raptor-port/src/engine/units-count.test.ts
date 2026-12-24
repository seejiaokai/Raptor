/* [DRAFT-COUNT-HANDOVER] step 1: random small days against a count written apart from the code. Everything down to
   `the run` works from the rulings alone and takes nothing from units.ts, listmatch.ts or lineup.ts: a count that
   copied the code's own rule is how the earlier wrong numbers passed. A wave's two lists are counted in count.ts, from the
   rows of D4531 and the rulings beside it, and every line named is held against it. The seed and the number of days are fixed. */
import { expect, it } from 'vitest'
import { canonicalDiff } from './canonical'
import type { Day } from './schema'
import { countList, type L, type Story } from './count'
import { trStep } from './trafficmarks'
import { unitsOf } from './units'

type Row = any
type Unit = ReturnType<typeof unitsOf>[number]

/* ---------- the days ----------
   Math.imul keeps every step inside 32 bits. A plain multiplication overflows and falls into a short cycle: an earlier
   version of this check ran 12,005 pairs of which only 324 were different, so the test states how many it saw. */
function source(seed: number) {
  let state = seed
  const rnd = (n: number) => {
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % n
  }
  const pick = <T,>(xs: T[]) => xs[rnd(xs.length)]
  const crew = () => pick(['bane', 'slash', 'all', 'all', 'allavail', ''])
  const list = (n: number) => Array.from({ length: rnd(n + 1) }, crew)
  const words = (n: number) => Array.from({ length: rnd(n + 1) }, () => pick(['A', 'B', 'C', 'D', '']))
  /* most of the rows, now and then in another order */
  const some = (ids: string[]) => {
    const xs = ids.filter(() => rnd(5) > 0)
    for (let i = xs.length - 1; i > 0; i--) if (rnd(4) === 0) {
      const j = rnd(i + 1);
      [xs[i], xs[j]] = [xs[j], xs[i]]
    }
    return xs
  }
  const time = () => pick(['07:00', '08:00', '0800', '09:00', ''])
  const ground = (rid: string): Row => ({
    rid, prog: 'G', str: time(), end: pick(['12:00', '12:00', '13:00']), rmks: pick(['', '', '', 'Hall']),
    who: crew(), more: list(2),
    /* an input's row, one brought back without its input (kept), or an ordinary one, afresh on each day */
    ...(rnd(2) && { src: 'in', ...(rnd(4) === 0 && { kept: true }) }),
  })
  const day = (mode: string): any => {
    const d: any = { dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [], ground: [], dutywaves: [],
      sims: { amt: [], oft: [] }, waves: [] }
    const all = mode === 'everything', people = all || mode === 'people'
    if (people) {
      d.allhands = some(all ? ['a1', 'a2'] : ['a1', 'a2', 'a3']).map(rid =>
        ({ rid, prog: 'P', str: '08:00', end: '09:00', who: list(3), rmks: '' }))
      d.dutywaves = [{ rid: 'b', label: 'D', rows: some(['d1']).map(rid =>
        ({ rid, role: 'S', str: '', end: '', id: crew(), more: list(1), rmks: '' })) }]
      d.sims.amt = some(['s1']).map(rid => ({ rid, label: 'S', str: '', end: '', more: list(1), rmks: '',
        ...(rnd(3) ? { p: crew(), w: crew() } : { pax: list(2) }) }))
    }
    if (people || mode === 'lines') {
      d.waves = [{ rid: 'w', label: 'W', night: false, formations: [],
        intimes: mode === 'people' ? [] : words(all ? 3 : 6), traffic: mode === 'people' ? [] : words(all ? 3 : 6) }]
    }
    if (people) {
      d.waves[0].formations = [{ rid: 'f', cs: 'VL', msn: '', to: '', ld: '', br: '', rl: '', aircraft: some(['j1', 'j2']).map(rid =>
        ({ rid, p: rnd(2) ? crew() : '', w: rnd(2) ? crew() : '', rmks: '', opts: {} })) }]
    }
    if (all || mode === 'notes') {
      d.notes = some(['n1', 'n2', 'n3', 'n4', 'n5']).slice(0, all ? 3 : 5).map(rid =>
        ({ rid: rnd(4) ? rid : rid + 'x' + rnd(99), t: pick(['A', 'B', 'C', '']) }))
    }
    if (all || mode.startsWith('ground')) {
      d.ground = some(all ? ['g1', 'g2'] : ['g1', 'g2', 'g3', 'g4']).map(ground)
      if (rnd(4) === 0) d.gman = true
      if (mode === 'ground, no ids') for (const r of d.ground) delete r.rid
    }
    return d
  }
  /* A wave whose lines carry clock times and name its formations (D4313). The later day's lines are mostly the earlier
     day's, a few of them retimed, reworded, typed twice (as they are or with another time), deleted or dragged; its
     formations now and then renamed on their row, dropped, or typed again on a new one. No two formations of a day share
     a callsign. */
  const clock = () => pick(['06:00', '0610H', '07:00', '0700H:', '0750'])
  const timed = (field: string): string => {
    const cs = pick(['VL', 'RU', 'BM']), t = clock()
    return field === 'intimes'
      ? pick([`${cs} ${t}`, `${t} ${cs} WX`, `${t} ${cs} IN TIME + WX`, `VL + RU ${t}`, `ALL CREW ${t}`, t, `STEP ${cs}`])
      : pick([`TANKER ${t}`, `TANKER ${t}`, `HELO FL100-250 ${t}`, `HELO FL 240 ${t}`, `HELO 123.450 MHz ${t}`, `JET 1500 FT ${t}`,
        `JET ${t} - ${clock()}`, `${cs} ${t}`, t, 'VIP'])
  }
  /* the feet of a line are not its time */
  const retimed = (line: string) => line.split(' ')
    .map((w, i, all) => all[i + 1] !== 'FT' && /^\d\d:?\d\d/.test(w) ? clock() : w).join(' ')
  /* another remark, frequency or altitude */
  const reworded = (line: string) => line.replace(/ (WX|IN TIME \+ WX)$/, '').replace('240', '260')
    .replace('100-250', '100-300').replace('123.450', '124.500').replace('1500 FT', '1200 FT')
  const edited = (field: string, lines: string[]) => {
    const xs = [...lines]
    for (let n = rnd(4); n >= 0; n--) {
      const i = rnd(xs.length + 1), what = rnd(9)
      if (i === xs.length) { if (what < 3 && xs.length < 6) xs.push(timed(field)) }
      else if (what < 3) xs[i] = retimed(xs[i])
      else if (what < 6) xs.splice(rnd(xs.length), 0, ...xs.splice(i, 1))
      else if (what === 6) xs[i] = reworded(xs[i])
      else if (what === 7) xs.splice(i, 1)
      else if (xs.length < 6) xs.splice(i, 0, pick([xs[i], retimed(xs[i]), timed(field)]))
    }
    return xs
  }
  const wavePair = (): [any, any] => {
    const a = day('lines'), b = day('lines'), names = ['VL', 'RU', 'BM', 'HK']
    const row = (rid: string, cs: string) => ({ rid, cs, msn: '', to: '', ld: '', br: '', rl: '', aircraft: [] })
    a.waves[0].formations = ['f1', 'f2', 'f3'].slice(rnd(2)).map((rid, i) => row(rid, names[i]))
    b.waves[0].formations = structuredClone(a.waves[0].formations)
    const rows: Row[] = b.waves[0].formations, i = rnd(rows.length), free = names.filter(n => !rows.some(r => r.cs === n))
    const what = rnd(8)
    if (what === 0) rows[i].cs = pick(free)
    else if (what === 1) rows.push(row('new', rows.splice(i, 1)[0].cs))
    else if (what === 2) rows.splice(i, 1)
    else if (what === 3) rows.reverse()
    for (const field of ['intimes', 'traffic']) {
      const lines: string[] = a.waves[0][field] = Array.from({ length: 1 + rnd(4) }, () => timed(field))
      /* half the lists hold a line again at another time, so copies of one wording are common on both days */
      if (rnd(2)) lines.splice(rnd(lines.length + 1), 0, retimed(pick(lines)))
      b.waves[0][field] = rnd(6) ? edited(field, a.waves[0][field]) : Array.from({ length: rnd(5) }, () => timed(field))
      /* a renamed formation's lines are mostly renamed with it */
      if (what === 0 && field === 'intimes' && rnd(3)) {
        const [old, now] = [a.waves[0].formations[i].cs, rows[i].cs]
        b.waves[0][field] = b.waves[0][field].map((x: string) => x.split(' ').map(w => w === old ? now : w).join(' '))
      }
    }
    return [a, b]
  }
  /* half the time the later day is the earlier one with one or two things changed */
  const pair = (mode: string): [any, any] => {
    if (mode === 'timed lines') return wavePair()
    const a = day(mode)
    if (rnd(2)) return [a, day(mode)]
    const b = structuredClone(a), other = day(mode)
    const keys = Object.keys(b).filter(k => Array.isArray(b[k]))
    for (let i = 0; i <= rnd(2); i++) { const k = pick(keys); b[k] = other[k] }
    for (const r of b.ground) if (rnd(3) === 0) {
      const people = [r.who, ...r.more].reverse()
      r.who = people[0]
      r.more = people.slice(1)
    }
    return [a, b]
  }
  return { rnd, pick, pair }
}

/* ---------- the count ---------- */
const minutes = (s: string) => { const m = /^(\d\d):?(\d\d)$/.exec(s); return m ? +m[1] * 60 + +m[2] : null }
/* what the first list holds and the second does not, copy by copy */
function minus(a: string[], b: string[]) {
  const rest = [...b]
  return a.filter(x => { const i = rest.indexOf(x); if (i < 0) return true; rest.splice(i, 1); return false })
}
/* The crew's cells and the day's notes are counted here, and of a wave's lines what the two tests alone say (D4531): how often
   the random days meet them is told from it. What a wave's lines must come to is count.ts's to say (ruled, below).
   HOW MANY lines are known again needs no place: of each reading as many stood as both days hold;
   of the rest, "identical wording ignoring all clock times", as many as both days still hold; then, where the formations of
   the two days are given, "by formation if exactly one line per day remains for it". WHICH of several copies they are is
   open, so every choice that keeps the list in its order is tried, and the fewest lines taken. Where there is none the list
   is in a new order, and the number is the same whichever are taken, as then no place matters. */
const none = ''
/* a colon typed after a clock is not of the clock. A frequency (123.450) and a level (FL 240) are not written like one here,
   and a number before FT is feet (D4314). */
const wordsOnly = (line: string) => line.split(' ')
  .map((w, i, all) => all[i + 1] === 'FT' ? w : w.replace(/^([01]\d|2[0-3]):?[0-5]\d[HL]?(:?)$/, '$2')).filter(Boolean).join(' ')
/* an empty line has no words at all, so it is nobody's line; one that is only a clock has none left, and that is a wording */
const worded = (line: string) => line.trim() ? 'words ' + wordsOnly(line) : none
/* The same line in the stretches between its clock times, the first before its first clock (D4532, 24 Dec 26): a number typed
   after a line's times is no part of a number typed before them, so count.ts is told where each clock stood. `times`, where
   the maker of the days says them itself: a callsign as the In-time box saves it (VIPER 01:01) is no clock. */
type Read = (line: string) => { parts: string[], times?: number[] }
const stretches: Read = line => ({ parts: line.split(' ').map((w, i, all) => all[i + 1] === 'FT' ? w
  : w.replace(/^([01]\d|2[0-3]):?[0-5]\d[HL]?(:?)$/, '|$2')).join(' ').split('|').map(x => x.trim()) })
/* a formation still on its row is that formation, whatever it is called now; one whose row is new or gone, its callsign */
/* a callsign is the same in either letter case, and a line that names one names every row that has it */
const formationsOf = (rows: Row[], other: Row[]) => (words: string) => rows.filter(r => words.toLowerCase().split(' ').includes(r.cs.toLowerCase()))
  .map(r => other.some(o => o.rid === r.rid) ? 'row ' + r.rid : 'called ' + r.cs.toLowerCase()).sort().join() || none
type Link = { was: string, is: string, times: number, by: 'reading' | 'words' | 'formation' }
/* Which formations a wording left over on a day may stand for (D4313). Nothing says which of its lines is the one left over,
   so it is one name for each different answer its lines give, and "exactly one line" is asked for every one of them. */
type StandsFor = (words: string) => string[]
/* `why`, `names` and `stories` are a wave's lists' alone: what decided the number, whether the lines named are ones the
   rulings give, and in a list that kept its order every way of saying them, each with how alike its changed lines are */
type Said = [from: string | null, to: string | null][]
const keyOf = (pairs: Said) => pairs.map(p => JSON.stringify(p)).sort().join(' ')
/* `gave`: the second line is the first with words added at the same clock times, known from how the two were made */
type Gave = (less: string, more: string) => boolean
type ListCount = { lines: number, reordered: boolean, links: Link[], differing: boolean, why?: string, names?: (said: Said) => boolean, stories?: Story[], gave?: Gave }
/* The clocks of a line, in minutes: its figures that are not among its words. The words are known from how the line was made. */
const timesOf = (line: string, words: string) => {
  const rest = words.split(' ').flatMap(w => w.match(/\d+|\D+/g) ?? [])
  return (line.match(/\d\d:\d\d|\d+|\D+/g) ?? []).flatMap(part => {
    if (!/^\d/.test(part)) return []
    const k = rest.indexOf(part), digits = part.replace(':', '')
    if (k < 0) return [+digits.slice(0, -2) * 60 + +digits.slice(-2)]
    rest.splice(k, 1)
    return []
  })
}
/* A wave's list as the rulings count it (count.ts), beside what the two tests alone say of it. A line's times are worked out
   once: the days hold the same few lines again and again. */
type Told = (line: string) => string
const madeLines = new Map<string, L>()
function ruled(a: string[], b: string[], words: Told, tests: ListCount, named?: [Told, Told], read: Read = stretches): ListCount {
  const made = (lines: string[]) => lines.map((text): L => {
    const said = words(text) === none ? null : words(text).slice('words '.length), { parts, times } = read(text), key = JSON.stringify([text, said, parts, times])
    const line = madeLines.get(key) ?? { text, words: said, times: said === null ? [] : times ?? timesOf(text, said), parts: said === null ? [] : parts }
    madeLines.set(key, line)
    return line
  })
  const by = (name: Told) => (l: L) => name(l.text) || null
  const count = countList(made(a), made(b), named && [by(named[0]), by(named[1])])
  /* in a list that kept its order the whole story; in a new order which look-alike line became which */
  const alike = ([x, y]: Said[number]) => x !== null && y !== null && words(x) !== none && words(x) === words(y)
  const names = (pairs: Said) => count.order ? count.known.includes(keyOf(pairs.filter(alike))) : count.stories.some(s => s.key === keyOf(pairs))
  const gave: Gave = (less, more) => {
    const [x, y] = made([less, more]), spoken = (l: L) => (l.words ?? '').toUpperCase().split(' ').filter(w => /[A-Z0-9]/.test(w))
    const old = spoken(x), now = spoken(y)
    let k = 0
    for (const w of now) if (w === old[k]) k++
    return x.words !== null && y.words !== null && x.times.join() === y.times.join() && k === old.length && now.length > old.length
  }
  return { ...tests, lines: count.n, reordered: count.order, why: count.why, names, stories: count.stories, gave }
}
function listCount(a: string[], b: string[], words: (line: string) => string = () => none, formations?: [StandsFor, StandsFor]): ListCount {
  const links: Link[] = []
  /* the names both hold, each as often as both do */
  const link = (x: string[], y: string[], by: Link['by']) => {
    for (const name of new Set(x)) {
      const times = Math.min(...[x, y].map(list => list.filter(z => z === name).length))
      if (name !== none || by === 'reading') if (times) links.push({ was: name, is: name, times, by })
    }
  }
  link(a, b, 'reading')
  const left = minus(a, b).map(words), came = minus(b, a).map(words)
  link(left, came, 'words')
  if (formations) {
    const [was, is] = formations
    const old = minus(left, came).map(w => ({ w, names: was(w) })), now = minus(came, left).map(w => ({ w, names: is(w) }))
    for (const { w, names: [name, ...others] } of old) {
      const [x, y] = [old, now].map(list => list.filter(l => l.names.includes(name)))
      if (name === none || others.length || x.length !== 1 || y.length !== 1 || y[0].names.length !== 1) continue
      links.push({ was: w, is: y[0].w, times: 1, by: 'formation' })
    }
  }
  const sum = (by: Link[]) => by.reduce((n, l) => n + l.times, 0)
  const known = sum(links), again = known - sum(links.filter(l => l.by === 'reading'))
  /* every choice in order: each next known line below the last on both days, until each link is used up */
  const rest = links.map(l => l.times), wa = a.map(words), wb = b.map(words), found = new Set<number>()
  const go = (i: number, j: number, need: number, cost: number) => {
    if (!need) { found.add(cost + Math.max(a.length - i, b.length - j)); return }
    for (let x = i; x <= a.length - need; x++) for (let y = j; y <= b.length - need; y++) links.forEach((l, k) => {
      const joins = l.by === 'reading' ? a[x] === l.was && b[y] === l.is : wa[x] === l.was && wb[y] === l.is && a[x] !== b[y]
      if (!rest[k] || !joins) return
      rest[k]--
      go(x + 1, y + 1, need - 1, cost + Math.max(x - i, y - j))
      rest[k]++
    })
  }
  go(0, 0, known, 0)
  const reordered = !found.size
  const over = reordered ? 1 + Math.max(a.length, b.length) - known : Math.min(...found)
  return { lines: again + over, reordered, links, differing: found.size > 1 }
}
/* a wave's two lists: the formations speak for the in-times only. The callsigns of these days are in the words of a line, so
   every line of a wording names the same ones. */
type WaveLists = [string, string[], string[], ListCount][]
const sayOne = (rows: Row[], other: Row[]): StandsFor => words => [formationsOf(rows, other)(words)]
const waveLists = (a: any, b: any, words = worded, read = stretches): WaveLists => !a.waves[0] ? [] : [
  ['it:', a.waves[0].intimes, b.waves[0].intimes, ruled(a.waves[0].intimes, b.waves[0].intimes, words,
    listCount(a.waves[0].intimes, b.waves[0].intimes, words,
      [sayOne(a.waves[0].formations, b.waves[0].formations), sayOne(b.waves[0].formations, a.waves[0].formations)]),
    [line => formationsOf(a.waves[0].formations, b.waves[0].formations)(words(line)),
      line => formationsOf(b.waves[0].formations, a.waves[0].formations)(words(line))], read)],
  ['tr:', a.waves[0].traffic, b.waves[0].traffic, ruled(a.waves[0].traffic, b.waves[0].traffic, words,
    listCount(a.waves[0].traffic, b.waves[0].traffic, words), undefined, read)],
]

const idOf = (r: Row, i: number): string => r.rid ?? '#' + i
const jetsOf = (d: any): Row[] => d.waves[0]?.formations[0]?.aircraft ?? []
/* the Ground rows that are an input's on either day: its people are one list on both */
function inputsOf(a: any, b: any) {
  const ids = new Set<string>()
  for (const d of [a, b]) d.ground.forEach((r: Row, i: number) => { if (r.src && !r.kept) ids.add(idOf(r, i)) })
  return ids
}
type Place = { row: string, cells: string[] }
function placesOf(d: any, inputs: Set<string>) {
  const places = new Map<string, Place>()
  const add = (name: string, row: string, cells: string[]) => places.set(name + ' ' + row, { row, cells })
  d.allhands.forEach((r: Row) => add('list', r.rid, r.who))
  d.dutywaves.forEach((b: Row) => b.rows.forEach((r: Row) => { add('seat', r.rid, [r.id]); add('list', r.rid, r.more) }))
  d.sims.amt.forEach((r: Row) => {
    if (r.pax) add('passengers', r.rid, r.pax)
    else { add('front', r.rid, [r.p]); add('rear', r.rid, [r.w]) }
    add('list', r.rid, r.more)
  })
  jetsOf(d).forEach(r => { add('front', r.rid, [r.p]); add('rear', r.rid, [r.w]) })
  d.ground.forEach((r: Row, i: number) => {
    const id = idOf(r, i)
    if (inputs.has(id)) add('list', id, [r.who, ...r.more])
    else { add('seat', id, [r.who]); add('list', id, r.more) }
  })
  return places
}
/* what a Ground row's own lines say, apart from its people: its times, and its words with the input it came from */
const ownLines = (x: Row, y: Row) => Number(minutes(x.str) !== minutes(y.str) || minutes(x.end) !== minutes(y.end)) +
  Number((x.src ?? '') !== (y.src ?? '') || (x.rmks ?? '') !== (y.rmks ?? ''))

function peopleCount(a: any, b: any): number | null {
  const inputs = inputsOf(a, b), was = placesOf(a, inputs), is = placesOf(b, inputs)
  type Event = { who: string, place: string, stays: boolean }
  const off: Event[] = [], on: Event[] = []
  const wasRows = new Set([...was.values()].map(p => p.row)), isRows = new Set([...is.values()].map(p => p.row))
  let orders = 0
  for (const place of new Set([...was.keys(), ...is.keys()])) {
    const x = was.get(place)?.cells ?? [], y = is.get(place)?.cells ?? []
    const { row } = (was.get(place) ?? is.get(place))!
    const stays = wasRows.has(row) && isRows.has(row)
    const p = x.filter(Boolean), q = y.filter(Boolean)
    const left = minus(p, q), came = minus(q, p)
    off.push(...left.map(who => ({ who, place, stays })))
    on.push(...came.map(who => ({ who, place, stays })))
    if (!stays || JSON.stringify(x) === JSON.stringify(y)) continue
    const same = !left.length && !came.length
    if (inputs.has(row)) {
      /* an input's people are drawn A to Z, so their order is said only where nothing else about the row is */
      const at = (d: any) => d.ground.find((r: Row, i: number) => idOf(r, i) === row)
      if (same && !ownLines(at(a), at(b))) orders++
    } else if (same || listCount(p, q).reordered) orders++
  }
  if (off.length > 6 || on.length > 7) return null
  /* every set of moves: the most between rows that stay, then the most at all, then the fewest lines */
  let best = [-1, -1, 0]
  const taken = new Set<number>()
  const go = (i: number, staying: number, other: number, left: Event[]) => {
    if (i < off.length) {
      const x = off[i]
      on.forEach((y, j) => {
        if (taken.has(j) || y.who !== x.who || !(x.stays || y.stays)) return
        taken.add(j)
        go(i + 1, staying + Number(x.stays && y.stays), other + Number(x.stays !== y.stays), left)
        taken.delete(j)
      })
      go(i + 1, staying, other, x.stays ? [...left, x] : left)
      return
    }
    const came = on.filter((y, j) => !taken.has(j) && y.stays)
    let lines = staying + other
    for (const place of new Set([...left, ...came].map(x => x.place))) {
      lines += Math.max(left.filter(x => x.place === place).length, came.filter(x => x.place === place).length)
    }
    if (staying > best[0] || (staying === best[0] && (other > best[1] || (other === best[1] && lines < best[2])))) {
      best = [staying, other, lines]
    }
  }
  go(0, 0, 0, [])
  return orders + best[2]
}

function rowCount(a: any, b: any) {
  const rows = (d: any) => new Map<string, Row>([...d.allhands, ...d.dutywaves.flatMap((x: Row) => x.rows), ...d.sims.amt, ...jetsOf(d)]
    .map((r: Row): [string, Row] => [r.rid, r]).concat(d.ground.map((r: Row, i: number): [string, Row] => [idOf(r, i), r])))
  const was = rows(a), is = rows(b)
  let n = 0
  for (const id of new Set([...was.keys(), ...is.keys()])) {
    const x = was.get(id), y = is.get(id)
    n += !x || !y ? 1 : 'str' in x ? ownLines(x, y) : 0
  }
  const moved = (x: Row[], y: Row[]) => {
    const p = x.map(r => r.rid), q = y.map(r => r.rid)
    return Number(p.filter(r => q.includes(r)).join() !== q.filter(r => p.includes(r)).join())
  }
  n += moved(a.allhands, b.allhands) + moved(jetsOf(a), jetsOf(b))
  /* formations: added, removed, called something else, or in a new order */
  const flights = (d: any): Row[] => d.waves[0]?.formations ?? []
  for (const x of flights(a)) n += Number(flights(b).find(y => y.rid === x.rid)?.cs !== x.cs)
  n += flights(b).filter(y => !flights(a).some(x => x.rid === y.rid)).length + moved(flights(a), flights(b))
  /* the Ground list as drawn: by start, a row without one last, ties as stored; by hand, as stored. An input for ALL or
     ALL AVAIL is drawn on the Common Programme instead. */
  const at = (r: Row) => minutes(r.str) ?? 9999
  const drawn = (d: any): Row[] => {
    const shown = d.ground.filter((r: Row) => r.rid && !(r.src && [r.who, ...r.more].some(w => w === 'all' || w === 'allavail')))
    return d.gman ? shown : [...shown].sort((x: Row, y: Row) => at(x) - at(y))
  }
  const x = drawn(a), y = drawn(b)
  const both = x.filter(r => y.some(s => s.rid === r.rid)).map(r => {
    const later = y.findIndex(s => s.rid === r.rid)
    return { was: at(r), is: at(y[later]), later }
  })
  /* the times say that one row now stands below another only if it started no later, starts no earlier, and the two were
     not level on both days */
  const said = (p: typeof both[number], q: typeof both[number]) =>
    p.was <= q.was && p.is >= q.is && !(p.was === q.was && p.is === q.is)
  return n + Number(both.some((p, i) => both.slice(i + 1).some(q => p.later > q.later && !said(p, q))))
}

const texts = (d: any): string[] => d.notes.map((n: Row) => n.t)
function countOf(a: any, b: any, lists: WaveLists): number | null {
  const people = peopleCount(a, b)
  if (people === null) return null
  return lists.reduce((n, [, , , { lines }]) => n + lines, people + rowCount(a, b) + listCount(texts(a), texts(b)).lines)
}

/* ---------- what every line must say ---------- */
/* the row and the cell an address names on a day, and the place it belongs to */
function cellAt(d: any, addr: string, inputs: Set<string>) {
  const c = addr.indexOf(':'), p = c < 0 ? '' : addr.slice(0, c), k = addr.slice(c + 1).split('.')
  const rows: Row[] = p === 'a' ? d.allhands : p === 'g' ? d.ground : p === 'd' ? d.dutywaves[0].rows : p === 's' ? d.sims.amt : jetsOf(d)
  const i = +k[p === 'a' || p === 'g' ? 1 : p ? 2 : 3], id = idOf(rows[i], i)
  const cell = p === 'a' ? k[2] : p === 'g' ? k[2] : p ? k[3] : k[4]
  const read = (r: Row | undefined): string => {
    const found = !r ? '' : p === 'a' ? r.who[+cell] : cell?.[0] === 'x' ? r.more[+cell.slice(1)]
      : cell === 'pax' ? r.pax?.[+k[4]] : p === 'g' ? r.who : p === 'd' ? r.id : r.pax ? '' : r[cell]
    return found ?? ''
  }
  const name = p === 'a' || cell?.[0] === 'x' || (p === 'g' && inputs.has(id)) ? 'list'
    : cell === 'pax' ? 'passengers' : cell === 'p' ? 'front' : cell === 'w' ? 'rear' : 'seat'
  return { id, read, row: rows[i], place: name + ' ' + id }
}
const bag = (words: string[]) => JSON.stringify([...words].sort())
/* The lines said of a list, x to y, add up to what the two days differ by.
   CHANGED 24 Dec 26 (D4531, his 2A). It used to ask that the old lines said are exactly the lines the earlier day has more of,
   and the new ones those the later day has more of, so no reading could be both. It still asks that wherever the two tests,
   Q2 or a new order decided. Where Q1 decided (`gave` is handed in), a line given words may leave its old words to a line
   typed below it: that reading is then said twice, and the two cancel. Nothing else may: for each time a reading stands on
   both sides, a line must have been given words from that very reading and a line of it added; or, the days the other way
   round, a line have lost its words to it and a line of it been removed. So a line that stood and is said as removed and
   added, or as typed over while it is added below, still does not add up. */
function addsUp(said: Said, x: string[], y: string[], gave?: Gave): boolean {
  const from = said.flatMap(([w]) => w ?? []), to = said.flatMap(([, w]) => w ?? [])
  if (!gave) return bag(from) === bag(minus(x, y)) && bag(to) === bag(minus(y, x))
  if (bag(minus(from, to)) !== bag(minus(x, y)) || bag(minus(to, from)) !== bag(minus(y, x))) return false
  const both = minus(from, minus(from, to)), turned = said.map(([p, q]): Said[number] => [q, p])
  return both.every(w => [said, turned].some(way => {
    const times = both.filter(v => v === w).length
    return way.filter(([p, q]) => p === w && q !== null && gave(w, q)).length >= times && way.filter(([p, q]) => p === null && q === w).length >= times
  }))
}
function faultIn(a: any, b: any, units: Unit[], lists: WaveLists): string | null {
  const inputs = inputsOf(a, b), was = placesOf(a, inputs), is = placesOf(b, inputs)
  const moved = new Map<string, { left: string[], came: string[] }>()
  const at = (place: string) => moved.get(place) ?? moved.set(place, { left: [], came: [] }).get(place)!
  const seen = new Set<string>()
  const twice = (key: string) => seen.has(key) || !seen.add(key)
  for (const { aspect, kind, boxes } of units) {
    if (aspect !== 'who') { if (kind) return 'a line that is not about a person has a kind'; continue }
    const left = boxes.map(x => x.from).filter(Boolean), came = boxes.map(x => x.to).filter(Boolean)
    if (left.length > 1 || came.length > 1) return 'more than one person each way'
    if (kind !== (left[0] && came[0] ? left[0] === came[0] ? 'move' : 'replace' : came[0] ? 'in' : 'out')) return 'the wrong kind: ' + kind
    for (const x of boxes) {
      const here = cellAt(x.was ? a : b, x.addr, inputs), other: any = x.was ? b : a
      const word = here.read(here.row)
      const rows: Row[] = x.addr.startsWith('a:') ? other.allhands : x.addr.startsWith('g:') ? other.ground
        : x.addr.startsWith('d:') ? other.dutywaves[0].rows : x.addr.startsWith('s:') ? other.sims.amt : jetsOf(other)
      const there = here.read(rows.find((r, i) => idOf(r, i) === here.id))
      if (word === there) return 'names a cell that reads the same on both days: ' + JSON.stringify(x)
      if (x.was ? word !== x.from || x.to !== '' : x.from && x.from !== there) return 'not who stood there: ' + JSON.stringify(x)
      if (x.to && x.to !== word) return 'not who stands there: ' + JSON.stringify(x)
      if ((x.from && twice(`off ${x.was} ${x.addr}`)) || (x.to && twice('on ' + x.addr))) return 'one cell used twice'
      if (x.from) at(here.place).left.push(x.from)
      if (x.to) at(here.place).came.push(x.to)
    }
  }
  /* each list's lines add up to its difference */
  for (const [place, { cells }] of was) {
    const live = is.get(place)?.cells
    if (!live) continue
    const { left, came } = at(place), p = cells.filter(Boolean), q = live.filter(Boolean)
    if (bag(left) !== bag(minus(p, q)) || bag(came) !== bag(minus(q, p))) return place + ' does not add up'
  }
  const adds = (prefix: string, x: string[], y: string[], gave?: Gave) =>
    addsUp(units.filter(u => u.aspect !== 'order').map(u => u.boxes[0]).filter(q => q.addr.startsWith(prefix)).map((q): Said[number] => [q.from, q.to]), x, y, gave)
  if (!adds('dn:', texts(a), texts(b))) return 'the notes do not add up'
  for (const [prefix, was, is, { reordered, names, why, gave }] of lists) {
    if (!adds(prefix, was, is, why === 'q1' ? gave : undefined)) return prefix + ' does not add up'
    const mine = units.filter(u => u.boxes[0].addr.startsWith(prefix))
    if (mine.some(u => u.aspect === 'order') !== reordered) return prefix + ' a new order said or missed'
    if (names && !names(mine.filter(u => u.aspect === 'line').map(({ boxes: [x] }) => [x.from, x.to]))) return prefix + ' names lines the rulings do not'
  }
  for (const { aspect, boxes: [x] } of units) {
    if (aspect === 'order' || !x.addr.startsWith('dn:')) continue
    const i = +x.addr.split('.')[1], old = texts(a)[i], live = texts(b)[i]
    if (old === live || (x.was ? x.from !== old : x.to !== live)) return 'names the wrong note: ' + JSON.stringify(x)
  }
  return null
}

/* every hidden id replaced by one that sorts the other way round */
function renamed(days: string): [any, any] {
  const other = (id: string) => 'z' + [...id].map(c => String.fromCharCode(170 - c.charCodeAt(0))).join('')
  return JSON.parse(days.replace(/(?<="rid":")[^"]+/g, other))
}
/* a line without its ids: a new order of rows is said by their ids, so it is left out */
const plain = (units: Unit[]) => units.filter(u => !u.boxes[0].addr.startsWith('mov:'))
  .map(({ aspect, kind, boxes, jump }) => JSON.stringify({ aspect, kind, boxes, jump }))

/* Of the ways the rulings leave open, the most alike is the one named (D3283, D3336), in the lists that Q1 or Q2 decided (D4531).
   It is asked of the timed lines and of the third set of days, where such lists have more than one way. What the two tests
   decided is held against mostAlike, below. `back`: the lines are those of the later day against the earlier. */
function lessAlike(units: Unit[], lists: WaveLists, back: boolean): { asked: number, fault: string | null } {
  let asked = 0
  for (const [prefix, , , { why, stories = [] }] of lists) {
    if (why !== 'q1' && why !== 'q2') continue
    const said = units.filter(u => u.aspect === 'line').map(u => u.boxes[0]).filter(x => x.addr.startsWith(prefix))
      .map((x): Said[number] => back ? [x.to, x.from] : [x.from, x.to])
    const mine = stories.find(s => s.key === keyOf(said)), best = Math.max(...stories.map(s => s.alike))
    asked += Number(stories.some(s => s.alike < best - 1e-9))
    if (!mine || mine.alike < best - 1e-9) return { asked, fault: `${prefix} ${why} the lines named are ${mine?.alike} alike, others ${best}` }
  }
  return { asked, fault: null }
}

/* ---------- lists that leave open which line is the old one ----------
   The bars on lists with a choice of names (one way of saying them more alike than another) were set at 10 and 30 when the rule
   on words added reached further. Of the same random days his narrow rule (D4530) leaves 5 and 20, so lists are made for that
   alone, beside the days and never among them: no tally below counts them, and the bars stay where they were.
     - Two lines stand where one stood, at its time, each with all its words and other words added; the lines beside it stay
       or are given words too, and now and then a look-alike is typed at the foot. The other way round, words taken off and
       lines deleted.
     - Look-alikes slip by exactly the gap (Q2), and the line under them gives way to two others.
   A line is made from a pattern, @ where its clock goes; `write` makes it. What the lines must come to is not said here: the
   count written apart says it, as for every other day. */
const ADDED = [' WX', ' STEP', ' LATE CREW', ' HOLD FOR FUEL']
function openLists<T>({ rnd, pick }: ReturnType<typeof source>, patterns: string[], write: (pattern: string, clock: string) => T): [T[], T[]] {
  const left = [...patterns], kind = () => left.splice(rnd(left.length), 1)[0]
  const colon = rnd(2) ? ':' : '', at = (hour: number) => String(hour).padStart(2, '0') + colon + '00'
  const added = () => pick(ADDED), first = 6 + rnd(4)
  if (rnd(3) === 0) {
    const slips = kind() + pick(['', added()]), under = kind()
    return [[write(slips, at(first)), write(slips, at(first + 1)), write(under, at(first + 3))],
      [write(slips, at(first + 1)), write(slips, at(first + 2)), write(kind() + pick(['', added()]), at(first + 3)), write(kind(), at(first + 4))]]
  }
  const kinds = Array.from({ length: 1 + rnd(3) }, kind), open = rnd(kinds.length), old: T[] = [], live: T[] = []
  kinds.forEach((pattern, i) => {
    old.push(write(pattern, at(first + i)))
    const one = added(), two = pick(ADDED.filter(x => x !== one))
    const now = i === open ? [one, two] : [rnd(2) ? '' : one]
    live.push(...now.map(more => write(pattern + more, at(first + i))))
  })
  if (rnd(2)) live.push(write(kinds[open], at(first + 5)))
  return rnd(2) ? [old, live] : [live, old]
}

/* ---------- how often the days of a wave's lines meet the rule (D4313), in each of its ways ---------- */
const met = { words: 0, formation: 0, traffic: 0, 'a new order as well': 0, 'a renamed formation': 0, 'copies on both days': 0,
  'more copies on one day': 0, 'which copy is open': 0, 'open, and a new order': 0, 'the copy taken moves the number': 0,
  'a frequency or an altitude': 0 }
function meet(a: any, b: any, lists: WaveLists) {
  for (const [prefix, was, is, { reordered, links, differing }] of lists) {
    const again = links.filter(l => l.by !== 'reading')
    if (!again.length) continue
    const old = was.map(worded), now = is.map(worded)
    /* the lines of a wording whose copies were retimed, on each day */
    const some = (test: (x: number, y: number) => boolean) => again.some(l => l.by === 'words' &&
      test(old.filter(w => w === l.was).length, now.filter(w => w === l.is).length))
    for (const { by, times } of again) met[prefix === 'tr:' ? 'traffic' : by === 'words' ? 'words' : 'formation'] += times
    const open = some((x, y) => x > 1 || y > 1)
    met['a new order as well'] += Number(reordered)
    met['copies on both days'] += Number(some((x, y) => x > 1 && y > 1))
    met['more copies on one day'] += Number(some((x, y) => x !== y))
    met['which copy is open'] += Number(open)
    met['open, and a new order'] += Number(open && reordered)
    met['the copy taken moves the number'] += Number(differing)
    met['a frequency or an altitude'] += Number(again.some(l => /MHz|FL|FT/.test(l.was)))
    met['a renamed formation'] += again.filter(l => l.by === 'formation' && a.waves[0].formations.some((r: Row) =>
      l.was.split(' ').includes(r.cs) && b.waves[0].formations.some((s: Row) => s.rid === r.rid && s.cs !== r.cs))).length
  }
}

/* ---------- the run ---------- */
it.each([
  ['people', 1500, 1500],
  ['ground', 3000, 2998],
  ['ground, no ids', 2000, 1999],
  ['lines', 1500, 1473],
  ['timed lines', 3000, 3000],
  ['notes', 2000, 1997],
  ['everything', 1200, 1200],
] as [string, number, number][])(
  'D109 D4165 D4210 D4308 D4313 random days agree with a count written apart, both ways: %s', (mode, pairs, different) => {
    const { pair } = source(2212 + mode.length), open = source(4530), made = new Set<string>()
    const seen = new Set<string>()
    let chosen = 0
    /* after them, for the timed lines, the days made to leave a choice of names */
    const choices = (): [any, any] => {
      const day = (intimes: string[], traffic: string[]): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [], ground: [],
        dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, intimes, traffic, formations: ['VL', 'RU', 'BM', 'HK'].map((cs, i) =>
          ({ rid: 'f' + i, cs, msn: '', to: '', ld: '', br: '', rl: '', aircraft: [] })) }] })
      const lists = [['VL @', 'RU @', 'BM @ IN TIME', '@ HK', 'ALL CREW @', '@'], ['TANKER @', 'HELO FL100-250 @', 'JET 1500 FT @', 'BUS @', '@ VAN', 'TANKER SHELL @']]
        .map(patterns => openLists(open, patterns, (pattern, clock) => pattern.replace('@', clock)))
      return [day(lists[0][0], lists[1][0]), day(lists[0][1], lists[1][1])]
    }
    for (let done = 0; done < pairs + (mode === 'timed lines' ? 60 : 0);) {
      const extra = done >= pairs, [a, b] = extra ? choices() : pair(mode)
      const lists = waveLists(a, b), count = countOf(a, b, lists)
      if (count === null) continue                        // too many people moved to try every set of moves
      done++
      const days = JSON.stringify([a, b])
      const those = extra ? made : seen
      those.add(days)
      if (mode === 'timed lines' && !extra) meet(a, b, lists)
      const units = unitsOf(a as Day, b as Day, 2), back = unitsOf(b as Day, a as Day, 2)
      chosen += lessAlike(units, lists, false).asked
      const fault = units.length !== count ? `${units.length} lines, the count is ${count}`
        : back.length !== count ? `${back.length} lines backwards, ${count} forwards`
          : (units.length > 0) !== (canonicalDiff(a, b, 2).length > 0) ? 'nothing said beside a stored change, or the reverse'
            : faultIn(a, b, units, lists) ?? faultIn(b, a, back, waveLists(b, a)) ?? lessAlike(units, lists, false).fault ?? lessAlike(back, lists, true).fault
      if (fault) expect.fail(`${fault}\n${JSON.stringify(units)}\n${days}`)
      if (mode !== 'ground, no ids') expect(plain(unitsOf(...renamed(days), 2)), days).toEqual(plain(units))
      const retyped = { ...b, notes: b.notes.map((n: Row, i: number) => ({ ...n, rid: 'fresh' + i })) }
      if (b.notes.length) expect(unitsOf(a, retyped, 2), days).toHaveLength(count)
      if (JSON.stringify([a, b]) !== days) expect.fail('a day was changed: ' + days)
    }
    expect(seen.size).toBe(different)
    /* so many lists that Q1 or Q2 decided could be said in several ways, one more alike than another */
    if (mode === 'timed lines') expect(chosen).toBeGreaterThanOrEqual(10)
    if (mode === 'timed lines') expect(made.size).toBe(60)
    // CHANGED 24 Dec 26. It used to expect 334 lists with a new order as well and 118 open with a new order. It then expected 308
    // and 95: on some of these days a reworded line in its place (Q1) or a slip (Q2) takes the new order off (D4530).
    // CHANGED again the same day (the mend): from 308 and 95 to 310 and 96. Q1 is words added or taken off, no longer any word
    // in common, so fewer lines are the old line reworded and two more lists are in a new order (D4530, his Q1).
    if (mode === 'timed lines') expect(met).toEqual({
      // CHANGED 24 Dec 26 (the narrow rule): 'a new order as well' 310 became 311 (D4530: the rule stays out where anything else changed).
      words: 581, formation: 381, traffic: 634, 'a new order as well': 311, 'a renamed formation': 86,
      'copies on both days': 385, 'more copies on one day': 130, 'which copy is open': 484,
      'open, and a new order': 96, 'the copy taken moves the number': 39,
      'a frequency or an altitude': 260 })
  })

/* ---------- the same again on waves the days above never make ----------
   Formations that share a callsign, in either letter case, one of them removed, renamed or typed again; copies of a line;
   and altitudes in every spelling (D4314). A line is made from a pattern, @ where a clock goes and # where one typed as a
   time must, so what is left of it without its clock times is known from how it was made: the count beside the code here
   has no reader of its own to be wrong in the same way. The days are apart from those above, so none of theirs moves. */
type Line = { pattern: string, text: string }
const ALTITUDES = [['FL100-250', 'FL100-240'], ['FL100\u2013250', 'FL150\u2013250'], ['FL100 TO 250', 'FL100 TO 240'], ['FL100/250', 'FL100/240'],
  ['A100\u2014250', 'A100\u2014240'], ['A22', 'A23'], ['FL 240', 'FL 250'], ['500-1000 FT', '600-1000 FT'], ['500\u20131000 FT', '500\u20131200 FT'],
  ['500 TO 1000 FT', '600 TO 1000 FT'], ['500-1,000 FT', '600-1,000 FT'], ['1,500-2,000 FT', '1,300-2,000 FT'], ['1000-1500 FT', '1200-1500 FT']]
function sharing(seed: number) {
  const { rnd, pick } = source(seed)
  const wordsOf = new Map<string, string>(), partsOf = new Map<string, string[]>()
  const write = (pattern: string): Line => {
    const text = pattern.replace(/@/g, () => pick(['06:00', '0610H', '0700', '0750', '1000', '0810 L'])).replace(/#/g, () => pick(['0900H', '09:10', '1000H']))
    const words = pattern.replace(/[@#]/g, '').split(' ').filter(Boolean).join(' ')
    if ((wordsOf.get(text) ?? words) !== words) throw Error('one line of two patterns: ' + text)
    wordsOf.set(text, words)
    partsOf.set(text, pattern.split(/[@#]/))
    return { pattern, text }
  }
  const timed = (field: string): Line => {
    if (field === 'intimes') return write(pick(['VL @', 'VL @ WX', '@ vl', 'VL @ WALK', 'vl @ WX', 'RU @', 'RU @ WX', 'VL + RU @', 'ALL CREW @', 'FERRY']))
    const altitude = pick(pick(ALTITUDES))
    return write(pick(['TANKER @', 'TANKER @', 'TANKER LOW', 'HELO ' + altitude + ' @', '@ HELO ' + altitude, 'HELO @ - 500 FT', 'HELO @/500 FT', 'JET @ - 1500 FT',
      'JET # - ' + altitude, 'JET ' + altitude + ' / # - #', '1.# TANKER', '2.# HELO', 'VIP']))
  }
  /* another remark, or the altitude's neighbour in the list above */
  const reworded = ({ pattern }: Line) => {
    const pair = ALTITUDES.find(([x, y]) => pattern.includes(x) || pattern.includes(y))
    return write(!pair ? pattern.replace(/ (WX|WALK|LOW)$/, '') + pick(['', ' WX', ' WALK'])
      : pattern.includes(pair[0]) ? pattern.replace(pair[0], pair[1]) : pattern.replace(pair[1], pair[0]))
  }
  const edited = (field: string, lines: Line[]) => {
    const xs = [...lines]
    for (let n = rnd(4); n >= 0; n--) {
      const i = rnd(xs.length + 1), what = rnd(9)
      if (i === xs.length) { if (what < 3 && xs.length < 5) xs.push(timed(field)) }
      else if (what < 3) xs[i] = write(xs[i].pattern)
      else if (what < 6) xs.splice(rnd(xs.length), 0, ...xs.splice(i, 1))
      else if (what === 6) xs[i] = reworded(xs[i])
      else if (what === 7) xs.splice(i, 1)
      else if (xs.length < 5) xs.splice(i, 0, pick([xs[i], write(xs[i].pattern), timed(field)]))
    }
    return xs
  }
  const row = (rid: string, cs: string) => ({ rid, cs, msn: '', to: '', ld: '', br: '', rl: '', aircraft: [] })
  const day = (formations: Row[], intimes: Line[], traffic: Line[]): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [],
    ground: [], dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, formations,
      intimes: intimes.map(x => x.text), traffic: traffic.map(x => x.text) }] })
  const pair = (): [any, any] => {
    const before = [row('v', 'VL'), row('r', 'RU')], cs = () => pick(['VL', 'vl'])
    if (rnd(5)) before.splice(rnd(3), 0, row('u', cs()))
    if (rnd(5) === 0) before.splice(rnd(before.length + 1), 0, row('x', cs()))
    const after: Row[] = structuredClone(before), mine = after.filter(r => r.cs !== 'RU'), one = after.indexOf(pick(mine)), what = rnd(8)
    if (what < 2) after.splice(one, 1)
    else if (what === 2) after[one].cs = 'BM'
    else if (what === 3) after.splice(rnd(after.length), 0, row('new', after.splice(one, 1)[0].cs))
    else if (what === 4) after.push(row('new', cs()))
    else if (what === 5) after.reverse()
    const lists = ['intimes', 'traffic'].map(field => {
      const old = Array.from({ length: 1 + rnd(3) }, () => timed(field))
      if (rnd(2)) old.splice(rnd(old.length + 1), 0, pick([pick(old), write(pick(old).pattern)]))
      return [old, rnd(6) ? edited(field, old) : Array.from({ length: rnd(4) }, () => timed(field))]
    })
    return [day(before, lists[0][0], lists[1][0]), day(after, lists[0][1], lists[1][1])]
  }
  return { pair, words: (line: string) => 'words ' + wordsOf.get(line)!, read: (line: string) => ({ parts: partsOf.get(line)! }) }
}

/* how alike two lines are (D3283): the letters they share in order, over their average length */
function likeness(x: string, y: string) {
  const best = Array.from({ length: x.length + 1 }, () => Array<number>(y.length + 1).fill(0))
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) {
    best[i][j] = x[i - 1] === y[j - 1] ? best[i - 1][j - 1] + 1 : Math.max(best[i - 1][j], best[i][j - 1])
  }
  return 2 * best[x.length][y.length] / (x.length + y.length)
}
/* the most alike that the changed lines of one list can be, of every choice in order that gives the fewest lines */
function mostAlike(a: string[], b: string[], links: Link[], words: (line: string) => string) {
  /* as many of these pairs as there can be, in order, and of those the most alike */
  const paired = (old: string[], live: string[], need = Math.min(old.length, live.length)): number => !need ? 0
    : Math.max(...old.slice(0, old.length - need + 1).flatMap((x, i) => live.slice(0, live.length - need + 1)
      .map((y, j) => likeness(x, y) + paired(old.slice(i + 1), live.slice(j + 1), need - 1))))
  const rest = links.map(l => l.times), wa = a.map(words), wb = b.map(words)
  let best = [Infinity, 0]
  const go = (i: number, j: number, need: number, lines: number, alike: number) => {
    const upTo = (x: number, y: number) => [lines + Math.max(x - i, y - j), alike + paired(a.slice(i, x), b.slice(j, y))]
    if (!need) {
      const [n, sum] = upTo(a.length, b.length)
      if (n < best[0] || (n === best[0] && sum > best[1])) best = [n, sum]
      return
    }
    for (let x = i; x <= a.length - need; x++) for (let y = j; y <= b.length - need; y++) links.forEach((l, k) => {
      const joins = l.by === 'reading' ? a[x] === l.was && b[y] === l.is : wa[x] === l.was && wb[y] === l.is && a[x] !== b[y]
      if (!rest[k] || !joins) return
      rest[k]--
      const [n, sum] = upTo(x, y)
      go(x + 1, y + 1, need - 1, n, sum + (l.by === 'reading' ? 0 : likeness(a[x], b[y])))
      rest[k]++
    })
  }
  go(0, 0, rest.reduce((n, times) => n + times, 0), 0, 0)
  return best[1]
}

it('D4313 D4314 random days whose formations share a callsign agree with the count written apart, both ways, and name the most alike lines', () => {
  const { pair, words, read } = sharing(4313), seen = new Set<string>()
  const hit = { 'two formations of a callsign': 0, 'one of them gone, new or renamed': 0, 'known by formation beside a namesake': 0,
    'an altitude on a line known again': 0, 'a new order': 0, 'a choice of copies': 0 }
  for (let k = 0; k < 1500; k++) {
    const [a, b] = pair(), days = JSON.stringify([a, b])
    if (seen.has(days)) continue
    seen.add(days)
    const lists = waveLists(a, b, words, read), count = countOf(a, b, lists)!
    const units = unitsOf(a as Day, b as Day, 2), back = unitsOf(b as Day, a as Day, 2)
    const fault = units.length !== count ? `${units.length} lines, the count is ${count}`
      : back.length !== count ? `${back.length} lines backwards, ${count} forwards`
        : faultIn(a, b, units, lists) ?? faultIn(b, a, back, waveLists(b, a, words, read))
    if (fault) expect.fail(`${fault}\n${JSON.stringify(units)}\n${days}`)
    expect(plain(unitsOf(...renamed(days), 2)), days).toEqual(plain(units))
    for (const [prefix, was, is, { reordered, links, why }] of lists) {
      /* mostAlike tries the ways the two tests leave open. Where Q1 or Q2 decided, the names are held by faultIn. */
      if (why !== 'tests') continue
      /* which of two lines that read the same on both days is the one that stood is the marks' to say (D3336), so there the
         lines named may be less alike. In a new order each line is taken by itself, not the best of all of them together. */
      const twins = links.some(l => l.by === 'reading' && [was, is].some(list => list.filter(x => x === l.was).length > 1))
      if (twins) continue
      const best = mostAlike(was, is, links, words)
      for (const said of [units, back]) {
        const sum = said.filter(u => u.aspect === 'line').map(u => u.boxes[0]).filter(x => x.addr.startsWith(prefix) && x.from !== null && x.to !== null)
          .reduce((n, x) => n + likeness(x.from!, x.to!), 0)
        if (Math.abs(sum - best) > 1e-9) expect.fail(`${prefix} the lines named are ${sum} alike, others ${best}: ${days}`)
      }
      hit['a choice of copies'] += Number(links.some(l => l.by === 'words' && [was, is].some(list => list.filter(x => words(x) === l.was).length > l.times)))
    }
    const [x, y]: Row[][] = [a, b].map(d => d.waves[0].formations), named = (list: Row[]) => list.filter(r => /^vl$/i.test(r.cs))
    hit['two formations of a callsign'] += Number(named(x).length > 1)
    hit['one of them gone, new or renamed'] += Number(named(x).length > 1 && named(x).some(r => !named(y).some(s => s.rid === r.rid)))
    hit['known by formation beside a namesake'] += Number(named(x).length > 1 && lists[0][3].links.some(l => l.by === 'formation' && /vl/i.test(l.was)))
    hit['an altitude on a line known again'] += Number(lists[1][3].links.some(l => l.by === 'words' && /FT|FL|A\d/.test(l.was)))
    hit['a new order'] += Number(lists.some(([, , , { reordered }]) => reordered))
  }
  // CHANGED 24 Dec 26. It used to expect 452 days with a new order and 126 with a choice of copies. It now expects 429 and 125:
  // Q1 and Q2 take the new order off the others, and the names of a day that Q1 decided are held whole instead (D4530).
  // CHANGED again the same day (the mend): from 125 to 126 with a choice of copies. Q1 is words added or taken off, no longer
  // any word in common, so one list more is decided by the two tests (D4530, his Q1).
  expect({ days: seen.size, ...hit }).toEqual({ days: 1500, 'two formations of a callsign': 1260, 'one of them gone, new or renamed': 602,
    // CHANGED 24 Dec 26 (the narrow rule): 'a new order' 429 became 431 (D4530).
    'known by formation beside a namesake': 52, 'an altitude on a line known again': 245, 'a new order': 431, 'a choice of copies': 126 })
})

/* ---------- and on waves with what both sets of days above leave out ----------
   Every fault the last round's readers found lay on a day neither set could make: a sign straight behind a height (D4314); a
   formation called FL or FT (D4317); a numbered line with no H; callsigns with a number that reads as a clock (until 24 Dec 26 it
   was taken for one, so that one wording named two formations); a new formation that is not a VL come back; a callsign that is no text. And nothing asked
   WHICH lines were named in a new order. A line is again made from a pattern: @ is any clock, & one typed with its colon, %
   four bare figures, and what stands in [ ] is a callsign's number, which stays among the words (24 Dec 26: a figure in one of
   the wave's own callsigns is no clock time; until then it went out of the words as a clock does). So the
   words, and the formations a line names, are known from how it was made. */
const MARKED = [['FL100-250', 'FL100-240'], ['FL200\u2013250', 'FL200\u2013240'], ['FL100 TO 250', 'FL100 TO 230'], ['A100-250', 'A100-240'], ['A22', 'A23'],
  ['FL 240', 'FL 250'], ['500 FT', '600 FT'], ['500-1000 FT', '600-1000 FT'], ['500-1,000 FT', '600-1,000 FT'], ['123.450 MHz', '123.475 MHz']]
type Made = { pattern: string, says: string[], text: string }
function unlike(seed: number) {
  const { rnd, pick } = source(seed)
  const madeFrom = new Map<string, { words: string, says: string[], parts: string[] }>()
  /* `clock`: the clock to type, where it is not any clock */
  const write = (pattern: string, says: string[], clock?: string): Made => {
    const text = (clock ? pattern.replace(/[@&%]/g, clock) : pattern).replace(/[[\]]/g, '').replace(/@/g, () => pick(['0600', '06:10', '0610H', '0700', '0750', '0930H', '1000']))
      .replace(/&/g, () => pick(['06:00', '06:10', '07:00', '07:50H'])).replace(/%/g, () => pick(['0600', '0610', '0700', '0930', '1000']))
    const words = pattern.replace(/[[\]@&%]/g, '').split(' ').filter(Boolean).join(' '), known = madeFrom.get(text)
    if (known && (known.words !== words || known.says.join() !== says.join())) throw Error('one line of two patterns: ' + text)
    madeFrom.set(text, { words, says, parts: pattern.replace(/[[\]]/g, '').split(/[@&%]/) })
    return { pattern, says, text }
  }
  const words = (line: string) => 'words ' + madeFrom.get(line)!.words, read: Read = line => ({ parts: madeFrom.get(line)!.parts })
  const timed = (field: string, flights: any[]): Made => {
    if (field === 'intimes') {
      /* straight after FL, and before FT, only a colon makes a time, and the box always writes one */
      const cs = String(pick(flights)), typed = cs.replace(/\d{3}/, '[$&]'), t = /^F[LT]$/.test(cs) ? '&' : '@'
      /* the VIPERs' lines are of few wordings, so that the two often differ in their number alone */
      const pattern = pick(typed !== cs ? [`${typed} ${t}`, `${typed} ${t}`, `${typed} STEP ${t}`, `${typed} BRIEF ${t}`, 'FERRY', 'BUS'] : [`${typed} ${t}`, `${typed} ${t}`, `${typed} ${t} WX`, `${t} ${typed} WX`, `${typed} STEP ${t}`, `${typed} BRIEF ${t}`,
        'ALL CREW @', 'FERRY'])
      return write(pattern, pattern.includes(typed) ? [cs.toLowerCase()] : [])
    }
    const height = pick(pick(MARKED)), block = pick(pick(MARKED.slice(0, 4)))
    return write(pick(['TANKER @', 'TANKER @', 'TANKER @', 'TANKER LOW', `HELO ${block}: @`, `TANKER ${height}: @`, `HELO ${height}${pick([';', ')', '.', ','])} @`,
      `JET ${height}${pick([':', ';'])}%`, `@ JET ${height}`, '1.% TANKER', '2.% HELO', '12.% JET', 'HELO FL & WX', 'VIP']), [])
  }
  const retimed = ({ pattern, says }: Made) => write(pattern, says)
  /* another remark, or the height's neighbour in the list above */
  const reworded = ({ pattern, says }: Made) => {
    const pair = MARKED.find(([x, y]) => pattern.includes(x) || pattern.includes(y))
    return write(pair ? pattern.includes(pair[0]) ? pattern.replace(pair[0], pair[1]) : pattern.replace(pair[1], pair[0])
      : says.length ? pattern.replace(/ (WX|STEP|BRIEF)/, '') + pick(['', ' STEP', ' BRIEF']) : pattern, says)
  }
  const drag = (xs: Made[]) => xs.splice(rnd(xs.length), 0, ...xs.splice(rnd(xs.length), 1))
  const edited = (field: string, flights: any[], lines: Made[]) => {
    let xs = [...lines]
    /* half the time every line is retimed, as when a wave slips, and one of them dragged */
    if (rnd(2)) { xs = xs.map(x => rnd(4) ? retimed(x) : x); drag(xs) }
    for (let n = rnd(4); n > 0; n--) {
      const i = rnd(xs.length + 1), what = rnd(9)
      if (i === xs.length) { if (xs.length < 5) xs.push(timed(field, flights)) }
      else if (what < 2) xs[i] = retimed(xs[i])
      else if (what < 4) xs[i] = reworded(xs[i])
      else if (what === 4) { xs[i] = reworded(xs[i]); drag(xs) }
      else if (what < 7) xs.splice(i, 1)
      /* every line of its wording struck off */
      else if (what === 7) { const gone = words(xs[i].text); xs = xs.filter(x => words(x.text) !== gone) }
      else if (xs.length < 5) xs.splice(i, 0, retimed(xs[i]))
    }
    return xs
  }
  const row = (rid: string, cs: any) => ({ rid, cs, msn: '', to: '', ld: '', br: '', rl: '', aircraft: [] })
  const day = (formations: Row[], intimes: Made[], traffic: Made[]): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [],
    ground: [], dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, formations,
      intimes: intimes.map(x => x.text), traffic: traffic.map(x => x.text) }] })
  const pair = (): [any, any] => {
    const flights: any[] = pick([['VL', 'RU', 'ST'], ['FL', 'RU'], ['FT', 'FL', 'VL'], ['VIPER 101', 'VIPER 102'], ['VIPER 101', 'VIPER 102'], ['RU', 7]])
    const before = flights.map((cs, i) => row('f' + i, cs)), after: Row[] = structuredClone(before), i = rnd(after.length), what = rnd(10)
    const fresh = pick(['BM', 'HK', 'ST'].filter(cs => !flights.includes(cs)))
    if (what === 0) after.splice(i, 1)
    else if (what === 1) after.push(row('new', fresh))
    else if (what === 2) after.splice(i, 1, row('new', fresh))
    else if (what === 3) after.push(row('new', after.splice(i, 1)[0].cs))
    else if (what === 4) after[i].cs = fresh
    else if (what === 5) after.reverse()
    const lists = ['intimes', 'traffic'].map(field => {
      const old = Array.from({ length: 2 + rnd(3) }, () => timed(field, flights)), now = after.length ? after.map(r => r.cs) : flights
      for (let k = rnd(3); k > 0 && old.length < 5; k--) old.splice(rnd(old.length + 1), 0, retimed(pick(old)))
      /* now and then a line for each VIPER in the same words but for its number, and one of them again in other words; and
         the later day has one line for one of them, above or below two lines that are new */
      if (field === 'intimes' && flights[0] === 'VIPER 101' && rnd(3) === 0) {
        const viper = (n: string, remark: string) => write(`VIPER [${n}]${remark} @`, ['viper ' + n]), either = () => pick(['101', '102'])
        const lines = [viper('101', ''), viper('102', ''), viper(either(), ' STEP'), timed(field, flights)]
        drag(lines)
        drag(lines)
        const kept = viper(either(), pick([' STEP', ' BRIEF'])), others = [write('CREW LOW', []), write('CREW ROOM', [])]
        return [lines, rnd(2) ? [kept, ...others] : [...others, kept]]
      }
      return [old, rnd(6) ? edited(field, now, old) : Array.from({ length: rnd(5) }, () => timed(field, now))]
    })
    return [day(before, lists[0][0], lists[1][0]), day(after, lists[0][1], lists[1][1])]
  }
  /* the days made to leave a choice of names (openLists) */
  const open = source(4530), choices = (): [any, any] => {
    const flights = ['VIPER 101', 'VIPER 102', 'RU'], rows = () => flights.map((cs, i) => row('f' + i, cs))
    const say = (pattern: string, clock: string) => write(pattern, flights.filter(cs => pattern.replace(/[[\]]/g, '').includes(cs)).map(cs => cs.toLowerCase()), clock)
    const intimes = openLists(open, ['VIPER [101] @', 'VIPER [102] @', 'RU @', '@ RU', 'ALL CREW @', 'CREW LOW @'], say)
    const traffic = openLists(open, ['TANKER FL100-250: @', 'HELO A22; @', '1.@ TANKER', '2.@ HELO', 'JET 500 FT) @', 'TANKER 123.450 MHz @'], say)
    return [day(rows(), intimes[0], traffic[0]), day(rows(), intimes[1], traffic[1])]
  }
  /* the rows of one day that a line names, each by its row where the other day has it too, else by its callsign */
  const named = (rows: Row[], other: Row[]) => (line: string) => rows.filter(r => madeFrom.get(line)!.says.includes(String(r.cs).toLowerCase()))
    .map(r => other.some(o => o.rid === r.rid) ? 'row ' + r.rid : 'called ' + String(r.cs).toLowerCase()).sort().join() || none
  return { pair, choices, words, named, read }
}
it('D3283 D4313 D4314 D4317 random days of heights with signs, formations called FL and VIPER 101 and numbered lines: the count written apart, both ways, and the lines the rulings name', () => {
  const { pair, choices, words, named, read } = unlike(4317), seen = new Set<string>(), made = new Set<string>()
  const hit = { 'a sign behind a height': 0, 'a formation called FL or FT': 0, 'a numbered line known again': 0, 'a wording that names two formations': 0,
    'a new formation': 0, 'known by formation': 0, 'a callsign that is no text': 0, 'a new order': 0 }
  let chosen = 0
  const listsOf = (a: any, b: any): WaveLists => {
    const [was, is] = [a.waves[0], b.waves[0]]
    /* "exactly one" is asked of the lines that did not stand (D4531), so the lines of the other day are needed to know them */
    const stands = (lines: string[], other: string[], name: Told): StandsFor =>
      w => [...new Set(minus(lines, other).filter(x => words(x) === w).map(name))]
    const by: [Told, Told] = [named(was.formations, is.formations), named(is.formations, was.formations)]
    const tests = listCount(was.intimes, is.intimes, words, [stands(was.intimes, is.intimes, by[0]), stands(is.intimes, was.intimes, by[1])])
    return [['it:', was.intimes, is.intimes, ruled(was.intimes, is.intimes, words, tests, by, read)],
      ['tr:', was.traffic, is.traffic, ruled(was.traffic, is.traffic, words, listCount(was.traffic, is.traffic, words), undefined, read)]]
  }
  /* after the 2,500, the days made to leave a choice of names: held in every way the others are, and in no tally */
  for (let k = 0; k < 2560; k++) {
    const extra = k >= 2500, [a, b] = extra ? choices() : pair(), days = JSON.stringify([a, b]), those = extra ? made : seen
    if (those.has(days)) continue
    those.add(days)
    const lists = listsOf(a, b), count = countOf(a, b, lists)!
    const units = unitsOf(a as Day, b as Day, 2), back = unitsOf(b as Day, a as Day, 2)
    const fault = units.length !== count ? `${units.length} lines, the count is ${count}`
      : back.length !== count ? `${back.length} lines backwards, ${count} forwards`
        : faultIn(a, b, units, lists) ?? faultIn(b, a, back, listsOf(b, a)) ?? lessAlike(units, lists, false).fault ?? lessAlike(back, lists, true).fault
    if (fault) expect.fail(`${fault}\n${JSON.stringify(units)}\n${days}`)
    chosen += lessAlike(units, lists, false).asked
    expect(plain(unitsOf(...renamed(days), 2)), days).toEqual(plain(units))
    if (extra) continue
    const { intimes, traffic, formations } = a.waves[0], later: Row[] = b.waves[0].formations, both = [...formations, ...later]
    hit['a sign behind a height'] += Number([...traffic, ...b.waves[0].traffic].some(x => /(?:FT|A\d+|FL ?\d+|[-\u2013O] ?\d+)[:;).,]/.test(x)))
    hit['a formation called FL or FT'] += Number(both.some((r: Row) => /^F[LT]$/.test(r.cs)))
    hit['a numbered line known again'] += Number(lists[1][3].links.some(l => l.by === 'words' && /\d\. /.test(l.was)))
    hit['a wording that names two formations'] += Number(intimes.some((x: string) => new Set(intimes.filter((y: string) => words(y) === words(x)).map(named(formations, later))).size > 1))
    hit['a new formation'] += Number(later.some(r => r.rid === 'new' && !formations.some((f: Row) => f.cs === r.cs)))
    hit['known by formation'] += Number(lists[0][3].links.some(l => l.by === 'formation'))
    hit['a callsign that is no text'] += Number(both.some((r: Row) => typeof r.cs !== 'string'))
    hit['a new order'] += Number(lists.some(([, , , { reordered }]) => reordered))
  }
  // so many lists that Q1 or Q2 decided could be said in several ways, one more alike than another
  expect(chosen).toBeGreaterThanOrEqual(30)
  expect(made.size).toBe(60)
  // CHANGED 24 Dec 26. It used to expect 283 known by formation and 1,100 with a new order. It now expects 292, as a line that
  // stood no longer counts against "exactly one", and 1,034, as Q1 and Q2 take the new order off the others (D4530). Two tallies
  // of look-alike lines named crosswise in a new order (494 and 264) are gone with their check: every name is now held whole.
  // CHANGED again the same day (the mend): from 1,034 to 1,044 with a new order. Q1 is words added or taken off, no longer any
  // word in common, so on ten more days no line is the old one reworded (D4530, his Q1).
  expect({ days: seen.size, ...hit }).toEqual({ days: 2500, 'a sign behind a height': 1899, 'a formation called FL or FT': 850,
    // CHANGED 24 Dec 26. A figure in one of the wave's own callsigns is no clock time now, so VIPER 101 and VIPER 102 are two
    // wordings: 'a wording that names two formations' 361 became 0, 'known by formation' 292 became 394, and with the narrow rule
    // (D4530) 'a new order' 1,044 became 1,060.
    'a numbered line known again': 484, 'a wording that names two formations': 0, 'a new formation': 456, 'known by formation': 394,
    'a callsign that is no text': 427, 'a new order': 1060 })
})

/* ---------- and what all three sets of days leave out (D4532, 24 Dec 26) ----------
   The readers of the mend found faults on lines none of the sets could make: a number typed after a line's times (20 PAX, fuel
   between two times, ships behind them); a callsign with a letter after it (VIPER 101 L) and one as the In-time box saves it
   (VIPER 01:01); a number with a comma; a range joined by a slash, by TO and by a long dash; and a line typed over where it
   stands beside a copy of another line typed again at the foot. A line is again made from a pattern, @ where a clock goes: its
   words, the stretches between its clocks, its times and the formations it names are known from how it was made. */
const LOADS = [' 20 PAX', ' 4 PAX', ' 2 SHIPS', ' 10 KLBS', ' - 2 CHICKS', ' 500 FT', ' WX', ' HOLD']
type Laden = { pattern: string, clocks: string[], says: string[], text: string }
function laden(seed: number) {
  const { rnd, pick } = source(seed)
  const madeFrom = new Map<string, { words: string, parts: string[], times: number[], says: string[] }>()
  const write = (pattern: string, clocks: string[], says: string[]): Laden => {
    let k = 0
    const text = pattern.replace(/@/g, () => clocks[k++]), words = pattern.replace(/@/g, ' ').split(' ').filter(Boolean).join(' '), known = madeFrom.get(text)
    if (known && (known.words !== words || known.says.join() !== says.join())) throw Error('one line of two patterns: ' + text)
    madeFrom.set(text, { words, parts: pattern.split('@'), times: clocks.slice(0, k).map(c => +c.slice(0, 2) * 60 + +c.replace(':', '').slice(2, 4)), says })
    return { pattern, clocks, says, text }
  }
  const clock = () => pick(['0600H', '06:10H', '0700H', '07:30H', '0900H', '10:00H', '1100H', '13:00H'])
  const timed = (field: string): Laden => {
    const clocks = [clock(), clock()]
    if (field === 'intimes') {
      const n = pick(['101', '102']), cs = pick([`VIPER ${n}`, `VIPER ${n}`, `VIPER 01:${n.slice(1)}`, 'RU'])
      const pattern = pick([`${cs} @`, `${cs} @`, `${cs} STEP @`, `${cs} @-@`, `${cs} @ - @`, `${cs} @ TO @`, `@: FIRST WAVE ${cs} IN TIME + WX/NOTAMS`, '@: IN TIME + WX/NOTAMS', 'FERRY'])
      return write(pattern, clocks, pattern.includes(cs) ? [cs === 'RU' ? 'ru' : 'viper ' + n] : [])
    }
    const n = pick(['101', '102']), craft = pick(['1 X C130', '1 X KC135', '2 X F16', 'JET FL240', 'TANKER TEXACO 1'])
    return write(pick(['TANKER @', 'TANKER @', `HELO ${pick(['500', '600', '1,500', '500-1000'])} FT @`,
      `JET ${pick(['FL240', 'FL250', 'FL240-260', 'FL240/260', 'FL240 TO 260', 'FL240\u2013260'])} @`, `${craft} @ - @`, `${craft} @ - @`, `${craft} @-@`, `${craft} @ TO @`,
      `VIPER ${n} L @`, `VIPER ${n} H/O @`, 'VIP']), clocks, [])
  }
  const more = (l: Laden, load: string) => l.pattern.endsWith(load) ? l : write(l.pattern + load, l.clocks, l.says)
  /* fuel typed between a line's two times */
  const between = (l: Laden) => !l.pattern.includes('@ - @') ? l : write(l.pattern.replace('@ - @', '@ 10 KLBS - @'), l.clocks, l.says)
  /* a height made a range, or a number one with a comma, and back: a word changed, never a word added */
  const HEIGHTS = [['FL240 ', 'FL240-260 '], ['FL240 ', 'FL240/260 '], ['FL240 ', 'FL240 TO 260 '], ['FL240 ', 'FL240\u2013260 '], [' 500 FT', ' 1,500 FT'], [' 500 FT', ' 500-1000 FT']]
  const raised = (l: Laden) => {
    const can = HEIGHTS.filter(([x, y]) => l.pattern.includes(x) || l.pattern.includes(y))
    if (!can.length) return l
    const [x, y] = pick(can)
    return write(l.pattern.includes(y) ? l.pattern.replace(y, x) : l.pattern.replace(x, y), l.clocks, l.says)
  }
  const row = (rid: string, cs: string) => ({ rid, cs, msn: '', to: '', ld: '', br: '', rl: '', aircraft: [] })
  const day = (intimes: Laden[], traffic: Laden[]): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [], ground: [],
    dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, formations: [row('f0', 'VIPER 101'), row('f1', 'VIPER 102'), row('f2', 'RU')],
      intimes: intimes.map(x => x.text), traffic: traffic.map(x => x.text) }] })
  /* the two days, and whether a line was typed over on a list where a line was typed again as it stood */
  const pair = (): [any, any, boolean] => {
    let both = false
    const lists = ['intimes', 'traffic'].map(field => {
      const old = Array.from({ length: 2 + rnd(3) }, () => timed(field)), now = [...old]
      let over = false, again = false
      for (let n = 1 + rnd(4); n > 0; n--) {
        const i = rnd(now.length || 1), what = rnd(14)
        if (!now.length || what === 0) now.push(timed(field))
        else if (what > 11) now[i] = raised(now[i])
        else if (what < 4) now[i] = more(now[i], pick(LOADS))
        else if (what === 4) now[i] = between(now[i])
        else if (what < 7) { now[i] = timed(field); over = true }
        else if (what < 9) { now.push(pick(old)); again = true }
        else if (what === 9) { const l = pick(old); now.push(write(l.pattern, [clock(), clock()], l.says)) }
        else if (what === 10) now.splice(i, 1)
        else now.splice(rnd(now.length), 0, ...now.splice(i, 1))
      }
      both ||= over && again
      return rnd(2) ? [old, now] : [now, old]
    })
    return [day(lists[0][0], lists[1][0]), day(lists[0][1], lists[1][1]), both]
  }
  const of = (line: string) => madeFrom.get(line)!
  const named: Told = line => of(line).says.map(cs => 'row ' + ({ 'viper 101': 'f0', 'viper 102': 'f1', ru: 'f2' } as Record<string, string>)[cs]).sort().join() || none
  return { pair, words: (line: string) => 'words ' + of(line).words, named, read: (line: string) => of(line), of }
}
it('D4532 D4531 random days with numbers typed before, between and after a line\'s times, callsigns as the box saves them and with a letter after them, and lines typed over beside a copy: the count written apart, both ways, and the lines the rulings name', () => {
  const { pair, words, named, read, of } = laden(4532), seen = new Set<string>()
  const hit = { 'a number typed after a line\'s times': 0, 'a number before the times and one straight after them': 0, 'a callsign as the box saves it': 0,
    'a callsign with a letter after it': 0, 'a number with a comma': 0, 'a range by a slash, TO or a long dash': 0, 'a line typed over beside a copy typed again': 0,
    'Q1 decided': 0, 'a new order': 0, 'a choice of names': 0 }
  const listsOf = (a: any, b: any): WaveLists => {
    const [was, is] = [a.waves[0], b.waves[0]]
    const stands = (lines: string[], other: string[]): StandsFor => w => [...new Set(minus(lines, other).filter(x => words(x) === w).map(named))]
    const tests = listCount(was.intimes, is.intimes, words, [stands(was.intimes, is.intimes), stands(is.intimes, was.intimes)])
    return [['it:', was.intimes, is.intimes, ruled(was.intimes, is.intimes, words, tests, [named, named], read)],
      ['tr:', was.traffic, is.traffic, ruled(was.traffic, is.traffic, words, listCount(was.traffic, is.traffic, words), undefined, read)]]
  }
  for (let k = 0; k < 2000; k++) {
    const [a, b, both] = pair(), days = JSON.stringify([a, b])
    if (seen.has(days)) continue
    seen.add(days)
    const lists = listsOf(a, b), count = countOf(a, b, lists)!
    const units = unitsOf(a as Day, b as Day, 2), back = unitsOf(b as Day, a as Day, 2)
    const fault = units.length !== count ? `${units.length} lines, the count is ${count}`
      : back.length !== count ? `${back.length} lines backwards, ${count} forwards`
        : faultIn(a, b, units, lists) ?? faultIn(b, a, back, listsOf(b, a)) ?? lessAlike(units, lists, false).fault ?? lessAlike(back, lists, true).fault
    if (fault) expect.fail(`${fault}\n${JSON.stringify(units)}\n${days}`)
    expect(plain(unitsOf(...renamed(days), 2)), days).toEqual(plain(units))
    const all: string[] = [a, b].flatMap(d => [...d.waves[0].intimes, ...d.waves[0].traffic]), some = (test: (line: string) => boolean) => Number(all.some(test))
    hit['a number typed after a line\'s times'] += some(x => of(x).parts.slice(1).some(p => /\d/.test(p)))
    hit['a number before the times and one straight after them'] += some(x => /\d\s*$/.test(of(x).parts[0]) && of(x).parts.slice(1).some(p => /^[\s-]*\d/.test(p)))
    hit['a callsign as the box saves it'] += some(x => x.includes('VIPER 01:'))
    hit['a callsign with a letter after it'] += some(x => /VIPER 10\d (L|H\/O) /.test(x))
    hit['a number with a comma'] += some(x => x.includes('1,500'))
    hit['a range by a slash, TO or a long dash'] += some(x => /FL240(\/| TO |\u2013)260/.test(x))
    hit['a line typed over beside a copy typed again'] += Number(both)
    hit['Q1 decided'] += Number(lists.some(([, , , { why }]) => why === 'q1'))
    hit['a new order'] += Number(lists.some(([, , , { reordered }]) => reordered))
    hit['a choice of names'] += lessAlike(units, lists, false).asked
  }
  // so the days cannot go hollow: how many of them hold each thing the three sets above left out
  expect({ days: seen.size, ...hit }).toEqual({ days: 2000, 'a number typed after a line\'s times': 1310, 'a number before the times and one straight after them': 618,
    'a callsign as the box saves it': 1059, 'a callsign with a letter after it': 995, 'a number with a comma': 170, 'a range by a slash, TO or a long dash': 330,
    'a line typed over beside a copy typed again': 304, 'Q1 decided': 1887, 'a new order': 399, 'a choice of names': 89 })
})

it('D4531 2A a line typed again is the one reading said twice: a line that stood and is counted as removed and added is still a fault', () => {
  const day = (intimes: string[]): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [], ground: [],
    dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, intimes, traffic: [], formations: [] }] })
  const a = day(['VL 06:00', 'RU 07:00']), b = day(['VL 06:00 WX', 'RU 07:00', 'VL 06:00'])
  for (const [x, y] of [[a, b], [b, a]]) {
    const lists = waveLists(x, y), units = unitsOf(x, y, 2), one = units.find(u => u.aspect === 'line')!
    const say = (from: string | null, to: string | null): Unit => ({ ...one, boxes: [{ ...one.boxes[0], from, to }] })
    expect(faultIn(x, y, units, lists)).toBe(null)
    // RU 07:00 stood, and is said as removed and added
    expect(faultIn(x, y, [...units, say('RU 07:00', null), say(null, 'RU 07:00')], lists)).toBe('it: does not add up')
    // VL 06:00 said as removed and added, beside the line given WX that is typed new
    expect(faultIn(x, y, [say('VL 06:00', null), say(null, 'VL 06:00'), x === a ? say(null, 'VL 06:00 WX') : say('VL 06:00 WX', null)], lists)).toBe('it: does not add up')
  }
  // RU 07:00 said as typed over by the line typed again, and added below
  const { gave } = waveLists(a, b)[0][3], said: Said = [['VL 06:00', 'VL 06:00 WX'], ['RU 07:00', 'VL 06:00'], [null, 'RU 07:00']]
  expect(addsUp(said, a.waves[0].intimes, b.waves[0].intimes, gave)).toBe(false)
})

/* D4313 set the two apart on purpose. The count knows a retimed line again wherever it sits; the window's marks stay as
   built and do not. HELO 0810, TANKER 0900 to JET 1000, HELO 0800 is the HELO retimed, the TANKER removed and a JET added,
   where the marks colour two lines and draw no dot. So with a line known again the lines coloured must still be the same,
   and the count may name more removed lines than there are dots, never fewer. */
it('D3283 D3336 D4210 D4313 the traffic lines say what the traffic marks beside them say', () => {
  const { rnd, pick } = source(9)
  const words = ['HELO 0800', 'HELO 0810', 'TANKER 0900', 'TANKER 0910', 'JET 1000', 'JET 1005', 'VIP']
  const day = (traffic: string[]): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [], ground: [],
    dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, intimes: [], traffic, formations: [] }] })
  const list = () => Array.from({ length: rnd(5) }, () => pick(words))
  const seen = new Set<string>()
  let orders = 0, moreGone = 0
  for (let k = 0; k < 12000; k++) {
    const a = list(), b = list(), name = JSON.stringify([a, b])
    if (seen.has(name)) continue
    seen.add(name)
    const units = unitsOf(day(a), day(b), 2)
    /* the marks have no word for a new order, so only lists that kept theirs can be set side by side */
    const { reordered, links } = ruled(a, b, worded, listCount(a, b, worded)), known = links.some(l => l.by === 'words')
    if (units.some(u => u.aspect === 'order') !== reordered) expect.fail('a new order said or missed: ' + name)
    if (reordered) { orders++; continue }
    const marks = trStep(a.map(text => ({ text, seq: null })), b, 1).filter(m => m.seq === 1)
    const boxes = units.map(u => u.boxes[0])
    const said = { gone: boxes.filter(x => x.to === null).length, now: boxes.flatMap(x => x.to ?? []).sort() }
    const drawn = { gone: marks.filter(m => 'gone' in m).length, now: marks.flatMap(m => 'gone' in m ? [] : m.text).sort() }
    if (known && said.gone > drawn.gone) { moreGone++; drawn.gone = said.gone }
    if (JSON.stringify(said) !== JSON.stringify(drawn)) expect(said, name).toEqual(drawn)
  }
  expect({ lists: seen.size, orders, moreGone }).toEqual({ lists: 8115, orders: 814, moreGone: 225 })
})

it('D3336 D4313 one of two equal TANKERs retimed, the other reworded: the dot and the coloured lines are the lines counted', () => {
  const day = (traffic: string[]): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [], ground: [],
    dutywaves: [], sims: { amt: [], oft: [] }, waves: [{ rid: 'w', label: 'W', night: false, intimes: [], traffic, formations: [] }] })
  const a = ['HELO', 'TANKER 0900', 'TANKER 0900'], b = ['TANKER LOW', 'TANKER 0910']
  /* one dot, above the two lines, so it is the HELO's */
  expect(trStep(a.map(text => ({ text, seq: null })), b, 1)).toEqual([{ gone: true, seq: 1 }, { text: 'TANKER LOW', seq: 1 }, { text: 'TANKER 0910', seq: 1 }])
  expect(unitsOf(day(a), day(b), 2).map(({ boxes: [x] }) => [x.from, x.to]).sort())
    .toEqual([['HELO', null], ['TANKER 0900', 'TANKER 0910'], ['TANKER 0900', 'TANKER LOW']])
})
