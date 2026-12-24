/* A SECOND COUNT OF A CHANGED DAY, WRITTEN APART FROM THE CODE ([DRAFT-COUNT-HANDOVER] step 2, 24 Dec 26). It takes nothing
   from units.ts, penditems.ts or publish.ts: it reads the two days and the two sets of inputs and counts from the rulings
   (D109, D114, D4165, D4166, D4197, D4308). It knows only the days pendworld.ts makes: a line of a wave there is only
   ever retimed where it stands, a note reworded where it stands, and nobody puts a Ground row in another order. What the day
   earns is left out (the caller leaves out the OIL line too). Used by tests alone. */
type Row = any
type Place = { was: string[], is: string[], kept: boolean }

const minutes = (t: any) => { const m = /^(\d\d):?(\d\d)$/.exec(String(t ?? '')); return m ? +m[1]! * 60 + +m[2]! : String(t ?? '') }
const differs = (a: any, b: any) => JSON.stringify(a) !== JSON.stringify(b)
const less = (xs: string[], ys: string[]) => { const left = [...ys]; return xs.filter(x => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false }) }

/* the fewest lines the people changes read as: every move one, then the most replacements, trying every choice of which
   copy of a name is the one that moved */
export function peopleLines(places: Place[]): number {
  type Ev = { name: string, at: number, kept: boolean }
  const off: Ev[] = [], on: Ev[] = []
  places.forEach((p, at) => {
    less(p.was, p.is).filter(Boolean).forEach(name => off.push({ name, at, kept: p.kept }))
    less(p.is, p.was).filter(Boolean).forEach(name => on.push({ name, at, kept: p.kept }))
  })
  const names = [...new Set([...off, ...on].map(e => e.name))]
  const pickings = (xs: Ev[], n: number): Ev[][] => n <= 0 ? [[]] : xs.flatMap((x, i) => pickings(xs.slice(i + 1), n - 1).map(rest => [x, ...rest]))
  let best = Infinity
  const walk = (k: number, lines: number, left: Ev[], came: Ev[]) => {
    if (k === names.length) {
      const replaced = places.reduce((n, _, at) => n + Math.min(left.filter(e => e.at === at).length, came.filter(e => e.at === at).length), 0)
      best = Math.min(best, lines + left.length + came.length - replaced)
      return
    }
    const mine = (xs: Ev[], kept: boolean) => xs.filter(e => e.name === names[k] && e.kept === kept)
    const [offK, onK, offU, onU] = [mine(off, true), mine(on, true), mine(off, false), mine(on, false)]
    const both = Math.min(offK.length, onK.length), out = Math.min(offK.length - both, onU.length), into = Math.min(onK.length - both, offU.length)
    for (const gone of pickings(offK, both + out)) for (const here of pickings(onK, both + into)) {
      walk(k + 1, lines + both + out + into, [...left, ...offK.filter(e => !gone.includes(e))], [...came, ...onK.filter(e => !here.includes(e))])
    }
  }
  walk(0, 0, [], [])
  return best
}

export function countApart(base: any, now: any, frozen: Record<string, any>, all: any[]): number {
  let n = 0
  /* an input moved to other days is off this one, as a deleted one is */
  const dayOf = (label: string) => +label.split(' ')[1]!, live = all.filter(r => dayOf(r.date) <= 15 && dayOf(r.endDate || r.date) >= 15)
  const places: Place[] = []
  const common = (a: Row[], b: Row[]) => a.filter(r => b.some(x => x.rid === r.rid)).map(r => r.rid)
  /* one list of rows: whole rows, the order, then each row kept */
  const rows = (a: Row[] = [], b: Row[] = [], spec: { when?: string[], what?: string[], seats?: string[], list?: string, inner?: (x: Row, y: Row) => void, order?: boolean, all?: (r: Row, side: 0 | 1) => void }) => {
    const one = (r: Row, side: 0 | 1) => {
      for (const s of spec.seats ?? []) places.push(side ? { was: [], is: [r[s]], kept: false } : { was: [r[s]], is: [], kept: false })
      if (spec.list) places.push(side ? { was: [], is: r[spec.list], kept: false } : { was: r[spec.list], is: [], kept: false })
      spec.all?.(r, side)
    }
    for (const r of a) if (!b.some(x => x.rid === r.rid)) { n++; one(r, 0) }
    for (const r of b) if (!a.some(x => x.rid === r.rid)) { n++; one(r, 1) }
    if (spec.order !== false && differs(common(a, b), common(b, a))) n++
    for (const x of a) {
      const y = b.find(r => r.rid === x.rid)
      if (!y) continue
      if ((spec.when ?? []).some(f => minutes(x[f]) !== minutes(y[f]))) n++
      if ((spec.what ?? []).some(f => String(x[f] || '') !== String(y[f] || ''))) n++
      for (const s of spec.seats ?? []) places.push({ was: [x[s] || ''], is: [y[s] || ''], kept: true })
      if (spec.list) {
        const l: string[] = x[spec.list], m: string[] = y[spec.list]
        places.push({ was: l, is: m, kept: true })
        if (differs(l.filter(p => m.includes(p)), m.filter(p => l.includes(p)))) n++
      }
      spec.inner?.(x, y)
    }
  }
  const jets = { seats: ['p', 'w'] }
  const flights = { when: ['to', 'ld', 'br', 'rl'], what: ['cs', 'msn'], inner: (x: Row, y: Row) => rows(x.aircraft, y.aircraft, jets),
    all: (f: Row, side: 0 | 1) => { for (const j of f.aircraft) for (const s of ['p', 'w']) places.push(side ? { was: [], is: [j[s]], kept: false } : { was: [j[s]], is: [], kept: false }) } }
  rows(base.waves, now.waves, {
    what: ['label', 'night'],
    inner: (x, y) => {
      for (const list of ['intimes', 'traffic']) n += x[list].filter((l: string, i: number) => l !== y[list][i]).length
      rows(x.formations, y.formations, flights)
    },
    all: (w, side) => w.formations.forEach((f: Row) => flights.all(f, side)),
  })
  rows(base.allhands, now.allhands, { when: ['str', 'end'], what: ['prog', 'rmks'], list: 'who' })
  rows(base.dutywaves[0].rows, now.dutywaves[0].rows, { when: ['str', 'end'], what: ['role', 'rmks'], seats: ['id'] })
  rows(base.sims.amt, now.sims.amt, { when: ['str', 'end'], what: ['label', 'rmks'], seats: ['p', 'w'] })
  const typed = (d: any) => d.ground.filter((g: Row) => !g.src)
  rows(typed(base), typed(now), { when: ['str', 'end'], what: ['prog', 'rmks'], seats: ['who'], order: false })
  base.notes.forEach((x: Row, i: number) => { if (x.t !== now.notes[i].t) n++ })
  if (base.prognotes !== now.prognotes) n++

  /* ---- the inputs ---- */
  const who = (r: any): string[] => r ? r.people.map((x: any) => x.p) : []
  const on = (r: any) => !!r && r.acc !== 'r'
  const printsDate = (r: any) => r.type === 'LL' || (r.endDate && r.endDate !== r.date) ? r.endDate || r.date : ''
  const when = (r: any) => [r.allday ? 'all' : [r.s, r.e], printsDate(r)]
  const what = (r: any) => [r.type, r.type === 'LL' ? '' : r.title,   // a leave prints no title of its own (D716)
     r.remarks, r.cx ? 'CX ' + r.cxr : '', !!r.info]
  const row = (r: any) => r.date === 'Jul 15' && r.type === 'Meeting' && r.acc === 'g'
  const pairs: [any, any][] = [], came = live.filter(r => !frozen[r.iid]), lost: any[] = []
  for (const w of Object.values(frozen)) { const y = live.find(r => r.iid === w.iid); if (y) pairs.push([w, y]); else lost.push(w) }
  /* A PART OF HIS OWN (D736): the copy cut for one person out of a record that named him when the day went out and does so no
     longer (or is gone, having named others with him: one of his alone that is gone is simply the copy now). His leaving and the part he now has are ONE act and one line, whatever became of the record itself (taken
     off, moved off the day or deleted: D114, D174) and whatever else he was put on or taken off: he is no arrival and no departure
     anywhere else. One a scheduler has rejected is off the day: he has only left. */
  const parted = new Map<any, string[]>()
  for (const r of [...came]) {
    const man = who(r).length === 1 && who(r)[0]
    const from = man && [...pairs, ...lost.map((w): [any, any] => [w, null])].find(([w, y]) => on(w) && (y || who(w).length > 1) && who(w).includes(man) && !(y && who(y).includes(man)) && w.type === r.type && w.at === r.at)
    if (!from) continue
    came.splice(came.indexOf(r), 1)
    if (!on(r)) continue
    n++
    parted.set(from[0], [...(parted.get(from[0]) ?? []), man])
  }
  const stood = (w: any) => who(w).filter(p => !parted.get(w)?.includes(p))
  /* one person's leave gone and another of his filed is one edit */
  for (const w of [...lost]) {
    const y = w.acc === '' && came.find(r => r.acc === '' && r.type === w.type && who(r)[0] === who(w)[0])
    if (!y) continue
    pairs.push([w, y]); lost.splice(lost.indexOf(w), 1); came.splice(came.indexOf(y), 1)
  }
  for (const [w, y] of [...pairs, ...lost.map((w): [any, any] => [w, null]), ...came.map((y): [any, any] => [null, y])]) {
    if (!on(w) && !on(y)) continue
    if (!on(w) || !on(y)) {
      n++
      places.push({ was: on(w) ? stood(w) : [], is: on(y) ? who(y) : [], kept: false })
      continue
    }
    places.push({ was: stood(w), is: who(y), kept: true })
    if (w.acc !== y.acc) { n++; continue }
    if (differs(when(w), when(y))) n++
    if (differs(what(w), what(y)) || (row(w) && row(y) && !!w.flag !== !!y.flag)) n++
  }
  return n + peopleLines(places)
}
