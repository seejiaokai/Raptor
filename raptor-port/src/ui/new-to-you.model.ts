/* "N NEW", SAID A SECOND TIME AND PLAINLY — the machine's check of ui/changesmodel.ts ([DRAFT-COUNT-HANDOVER]; his D4571,
   D4569, D3954, D3466, D4133, D4150, D3956, D109, D736). Tests only.

   It shares no code and no idea with the count: it never reads the change history. It is one person looking at a day. She has a
   picture of it in her head, place by place, and the day as it stands is beside it:
   · she presses Mark: her picture becomes the day;
   · she changes something: that place in her picture becomes what she set, and she remembers what was there; an input she
     saves, she sees on the days it stands on;
   · she presses Undo: that place in her picture goes back to what it was (an Undo puts back what she knew), and with it what
     others had done there that she had not taken in; and Redo takes it back to what it was before that Undo;
   · anyone else does anything: her picture does not move.
   A day with several plans is several sheets, and she has a picture of each; a new plan's starts as that of the one it copies.
   What is new to her is where the picture and the day differ, a thing added or gone standing for all that is on it. One thing
   more: she can only miss what she knew of, so a thing that has gone without ever being in her picture is new only if it was
   there when she did something on it, and was not taken away by her.
   The lines behind it: what others did to that place that she has not taken in, less any change of theirs that began and ended
   in there with nothing to show for it, a change and its Undo. */

/* one place of the day as it stands: `R|row`, `C|row|field`, `W|row|seat` (a person's place), `I|input`, `D|input|day`,
   `F|input|field`, `P|switch of plans`; '' is "not there" / empty */
export type Flat = Map<string, string>
/* `up` — the rows each row sits in; `plan` — which plan of the day is in front of them; `plans` — every one it has */
export type World = { flat: Flat; up: Map<string, string[]>; plan: string; plans: string[] }
export type Act = { who: string; kind: 'do' | 'undo' | 'redo' | 'mark'; op: number; n: number; before: World; after: World }
export type Reading = { days: number[]; week: number; news: string[][] }

type Trail = { line: string; key: string }[]
type Saved = { place: string; pic: string | undefined; trail: Trail; day: string; moved: boolean; since?: number }
type Sheet = { pic: Flat; trail: Map<string, Trail>; met: Set<string>; day: Flat }
type Man = { who: string; place: string; crowd: boolean; on: boolean }

const DAYS7 = [0, 1, 2, 3, 4, 5, 6]
const onSheet = (k: string) => k[0] === 'R' || k[0] === 'C' || k[0] === 'W'
const part = (p: string, i: number) => p.split('|')[i]!
const list = (v: string | undefined): string[] => (v ? JSON.parse(v) as string[] : [])
const covers = (v: string, d: number) => { const s = list(v) as unknown as number[]; return s.length === 2 && d >= s[0]! && d <= s[1]! }
const only = <T,>(m: Map<string, T>) => new Map([...m].filter(([k]) => onSheet(k)))
const things = (flat: Flat) => new Set([...flat].filter(([k, v]) => v && (k[0] === 'R' || k[0] === 'D')).map(([k]) => k))

/* men off one place and on another the same day are moves; what is left counts by man in a crowd, by seat elsewhere */
function menUnits(men: Man[]): number {
  let n = 0
  const seats = new Set<string>()
  for (const who of new Set(men.map(m => m.who))) {
    const off = men.filter(m => m.who === who && !m.on), on = men.filter(m => m.who === who && m.on), pairs = Math.min(off.length, on.length)
    n += pairs
    for (const m of [...off.slice(pairs), ...on.slice(pairs)]) if (m.crowd) n++; else seats.add(m.place)
  }
  return n + seats.size
}

export class Person {
  private pic: Flat
  private trail = new Map<string, Trail>()
  private met: Set<string>                                              // the things there when she did something on them, less those she took away
  private saved = new Map<number, Saved[]>()                            // what each step of hers would put back
  private again = new Map<number, Saved[]>()                            // what the Redo of each one she undid would
  private others = new Map<number, { key: string; places: Set<string> }[]>()   // the changes each step of theirs made
  private sheets = new Map<string, Sheet>()
  private up = new Map<string, string[]>()
  constructor(readonly who: string, readonly rowsDay: number, start: World) { this.pic = new Map(start.flat); this.met = things(start.flat) }

  see(a: Act): void {
    for (const w of [a.before, a.after]) for (const [k, v] of w.up) this.up.set(k, v)
    const was = a.before.flat, now = a.after.flat, turned = a.before.plan !== a.after.plan
    if (turned) this.turn(a.before, a.after)
    const mine = a.who === this.who
    if (a.kind === 'mark') { if (mine) this.mark(now); return }
    const v = (m: Flat, k: string) => m.get(k) ?? ''
    const places = [...new Set([...was.keys(), ...now.keys()])].filter(k => v(was, k) !== v(now, k) && !(turned && onSheet(k)))
    const put = (k: string, pic: string | undefined, trail: Trail) => { if (pic === undefined) this.pic.delete(k); else this.pic.set(k, pic); this.trail.set(k, trail) }
    const keep = (k: string): Saved => ({ place: k, pic: this.pic.get(k), trail: this.trail.get(k) ?? [], day: v(was, k), moved: v(was, k) !== v(now, k) })
    if (mine && a.kind === 'undo') {
      const back = this.saved.get(a.op) ?? [], held = new Map([...new Set(back.map(x => x.place))].map(k => [k, keep(k)]))
      for (const x of back.slice().reverse()) put(x.place, x.pic, [...x.trail, ...(this.trail.get(x.place) ?? [])])
      this.again.set(a.op, [...held.values()].map(x => ({ ...x, since: this.trail.get(x.place)!.length })))
      this.saved.set(a.op, [])
    } else if (mine && a.kind === 'redo') {
      const fwd = this.again.get(a.op) ?? []
      this.saved.set(a.op, fwd.map(x => keep(x.place)))
      for (const x of fwd) put(x.place, x.pic, [...x.trail, ...(this.trail.get(x.place) ?? []).slice(x.since)])
    } else if (mine) {
      /* a save of hers on an input is hers on every day it then stands on (D4569): she had it open there */
      const own = new Set(places)
      for (const k of places) if (k[0] === 'F') for (const d of DAYS7) { const x = `D|${part(k, 1)}|${d}`; if (v(now, x)) own.add(x) }
      const s = this.saved.get(a.op) ?? []
      for (const k of own) {
        s.push(keep(k))
        this.pic.set(k, v(now, k)); this.trail.set(k, [])
      }
      this.saved.set(a.op, s)
    } else this.theirs(a, places, v)
    if (!mine) return
    const on = new Set<string>()
    for (const k of places) {
      if (onSheet(k)) for (const r of [part(k, 1), ...(this.up.get(part(k, 1)) ?? [])]) on.add('R|' + r)
      else if (k[0] !== 'P') for (const d of DAYS7) on.add(`D|${part(k, 1)}|${d}`)
    }
    const moved = new Set(places)
    for (const t of on) if (now.get(t)) this.met.add(t); else if (moved.has(t)) this.met.delete(t)
  }

  private mark(now: Flat): void {
    this.pic = new Map(now); this.trail.clear(); this.met = things(now)
    for (const s of this.sheets.values()) { s.pic = new Map(s.day); s.trail = new Map(); s.met = things(s.day) }
    /* what she would go back to is now what the day held then; where her act changed nothing there is nothing to go back to */
    for (const m of [this.saved, this.again]) for (const [op, s] of m) m.set(op, s.filter(x => x.moved).map(x => ({ ...x, pic: x.day, trail: [], since: 0 })))
  }

  /* what someone else did: her picture stays, and the places keep what was done there */
  private theirs(a: Act, places: string[], v: (m: Flat, k: string) => string): void {
    const was = a.before.flat, now = a.after.flat, moved = (k: string) => v(was, k) !== v(now, k)
    const built = places.some(k => k[0] === 'R'), parts = this.others.get(a.op) ?? [], own = { key: `${a.op}.${a.n}`, places: new Set<string>() }
    if (a.kind === 'do') this.others.set(a.op, [...parts, own])
    for (const k of places) {
      const of = part(k, 1), filed = moved('I|' + of)
      /* what comes with a new thing, or goes with a lost one, is that thing's own news: only what it came with is kept */
      if (((k[0] === 'C' || k[0] === 'W') && moved('R|' + of)) || (k[0] === 'F' && filed)) { if (!this.pic.has(k)) this.pic.set(k, v(now, k)); continue }
      const line = a.kind !== 'do' ? '*' : k[0] === 'P' ? 'plan' : built ? 'row' : k[0] !== 'D' ? k : filed ? 'I|' + of : `F|${of}|${moved(`F|${of}|dates`) ? 'dates' : 'filed'}`
      const keys = a.kind === 'do' ? [own.key] : parts.filter(x => x.places.has(k)).map(x => x.key)
      own.places.add(k)
      this.trail.set(k, [...(this.trail.get(k) ?? []), ...keys.map(key => ({ line: `${a.n}#${line}`, key }))])
    }
  }

  /* another sheet is in front of them: this one is put away as it is, with what she knew of it */
  private turn(from: World, to: World): void {
    const sheet = (): Sheet => ({ pic: only(this.pic), trail: only(this.trail), met: new Set([...this.met].filter(onSheet)), day: only(from.flat) })
    this.sheets.set(from.plan, sheet())
    const had = new Set(from.plans)
    for (const id of to.plans) if (!had.has(id)) this.sheets.set(id, sheet())
    /* the same day under another name, a copy just made or taken back: she knows of it what she knew */
    const same = [only(from.flat), only(to.flat)].map(m => JSON.stringify([...m].filter(([, v]) => v).sort()))
    if (same[0] === same[1]) return
    const s = this.sheets.get(to.plan)!
    this.pic = new Map([...[...this.pic].filter(([k]) => !onSheet(k)), ...s.pic])
    this.trail = new Map([...[...this.trail].filter(([k]) => !onSheet(k)), ...s.trail])
    this.met = new Set([...[...this.met].filter(k => !onSheet(k)), ...s.met])
  }

  /* the lines on a place she has not taken in, a change and its Undo of theirs left out */
  private lines(k: string): string[] {
    const t = this.trail.get(k) ?? [], n = new Map<string, number>()
    for (const x of t) n.set(x.key, (n.get(x.key) ?? 0) + 1)
    return t.filter(x => n.get(x.key)! % 2).map(x => x.line)
  }

  reads(w: World): Reading {
    const day = w.flat, days = DAYS7.map(() => 0), news = DAYS7.map(() => new Set<string>()), D = this.rowsDay
    let week = 0
    const val = (k: string) => day.get(k) ?? '', head = (k: string) => this.pic.get(k) ?? '', tell = (d: number, ls: string[]) => { for (const l of ls) news[d]!.add(l) }
    const all = (kinds: string) => new Set([...day.keys(), ...this.pic.keys(), ...this.trail.keys(), ...this.met].filter(k => kinds.includes(k[0]!)))
    /* a thing is new to her, gone from her, simply not there, or one she knows */
    const state = (k: string) => (val(k) ? (head(k) ? 'known' : 'new') : head(k) || this.met.has(k) ? 'gone' : 'off')
    const goneLines = (k: string) => (head(k) ? this.lines(k) : (this.trail.get(k) ?? []).slice(-1).map(x => x.line))
    const men: Man[][] = DAYS7.map(() => [])

    /* the rows of the one day they are on; the rows one act added are one */
    const tops = new Set<string>()
    let n = 0
    for (const k of all('R')) {
      const st = state(k), above = (this.up.get(part(k, 1)) ?? []).map(u => state('R|' + u))
      if (st === 'off' || above.includes('gone') || above.includes('off')) continue
      const own = st === 'gone' ? goneLines(k) : st === 'new' ? this.lines(k) : []
      tell(D, own)
      if (st !== 'known' && !above.includes('new')) tops.add(own.at(-1) ?? k)
      if (st === 'gone') continue
      const inside = st === 'new' || above.includes('new')
      for (const c of all('CW')) {
        if (part(c, 1) !== part(k, 1) || val(c) === head(c)) continue
        const l = this.lines(c)
        if (!l.length) continue
        tell(D, l)
        if (inside) continue
        if (c[0] === 'C') n++
        else men[D]!.push(...[{ who: head(c), on: false }, { who: val(c), on: true }].filter(m => m.who).map(m => ({ ...m, place: c, crowd: part(c, 2)[0] === '#' })))
      }
    }
    /* a switch of plans is one thing of its own */
    for (const k of all('P')) if (val(k) !== head(k) && this.lines(k).length) { tell(D, this.lines(k)); n++ }
    n += tops.size
    days[D]! += n; week += n + menUnits(men[D]!)

    /* the inputs, each on the days it covers */
    for (const i of new Set([...all('ID')].map(k => part(k, 1)))) {
      let whole = false, some = false, moved: Man[] = []
      for (const d of DAYS7) {
        const k = `D|${i}|${d}`, st = state(k)
        if (st === 'off') continue
        if (st === 'gone') { tell(d, goneLines(k)); days[d]!++; whole = true; continue }
        const strange = !head('I|' + i), fresh = st === 'new' || strange
        if (fresh) { days[d]!++; whole = true; if (strange) tell(d, this.lines('I|' + i)); if (st === 'new') tell(d, this.lines(k)) }
        let one = false
        for (const f of ['rem', 'time', 'cx', 'type', 'title', 'dates', 'people']) {
          const c = `F|${i}|${f}`, l = this.lines(c)
          if (val(c) === head(c) || !l.length) continue
          if (f === 'dates' && !(covers(head(c), d) && covers(val(c), d))) continue
          tell(d, l)
          if (fresh) continue
          if (f !== 'people') { one = true; continue }
          const a = new Set(list(head(c))), b = new Set(list(val(c)))
          moved = [...[...a].filter(p => !b.has(p)).map(who => ({ who, on: false })), ...[...b].filter(p => !a.has(p)).map(who => ({ who, on: true }))].map(m => ({ ...m, place: c, crowd: true }))
          men[d]!.push(...moved)
        }
        if (one) { days[d]!++; some = true }
      }
      week += whole ? 1 : (some ? 1 : 0) + menUnits(moved)
    }
    for (const d of DAYS7) days[d]! += menUnits(men[d]!)
    return { days, week, news: news.map(s => [...s].sort()) }
  }
}
