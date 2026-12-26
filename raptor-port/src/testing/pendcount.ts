/* A SECOND COUNT OF A CHANGED DAY, WRITTEN APART FROM THE CODE ([DRAFT-COUNT-HANDOVER] step 2, 24 Dec 26). It takes nothing
   from units.ts, penditems.ts or publish.ts: it reads the two days and the two sets of inputs and counts from the rulings
   (D109, D114, D4165, D4166, D4197, D4308). It knows only the days pendworld.ts makes: a line of a wave there is only
   ever retimed where it stands, a note reworded where it stands, and nobody puts a Ground row in another order. What the day
   earns is counted where the caller says that it earns, and only from its inputs: nobody stands behind ALL AVAIL there, and no
   OIL switch is touched. Used by tests alone. */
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

export function countApart(base: any, now: any, frozen: Record<string, any>, all: any[], earns = false): number {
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
  const sick = (r: any) => /^ATT/.test(r.type), sameKind = (a: any, b: any) => a.type === b.type || (sick(a) && sick(b))
  /* A PART OF HIS OWN (D4540): a copy, made since, of an input the day went out with, for one of its people who is in it no
     longer. The moment an input was placed at is what a copy keeps and a fresh filing never has; one placed before moments were
     kept is known only beside the input still standing, of its kind and its filer. Where two inputs were placed at one moment it
     is a part of the one of its own kind. That he left it and that he now has this are ONE act and one line, whatever became of
     the input itself, whatever else differs of his part, and whatever else he was put on or taken off. A part a
     scheduler has rejected is off the day: he has only left. */
  const parted = new Map<any, any[]>()
  for (const r of came) {
    const man = who(r)[0]!
    if (!on(r) || who(r).length !== 1) continue
    const homes = Object.values(frozen).filter(w => {
      const y = pairs.find(([x]) => x === w)?.[1]
      return on(w) && who(w).includes(man) && !(y && who(y).includes(man))
        && (r.at != null ? w.at === r.at : w.at == null && y && sameKind(w, r) && [w.by, y.by].includes(r.by))
    }).sort((v, w) => Number(w.type === r.type) - Number(v.type === r.type) || (v.iid < w.iid ? -1 : 1))
    if (homes[0]) parted.set(homes[0], [...(parted.get(homes[0]) ?? []), r])
  }
  /* an input that is gone and left a copy to every one of its people was not emptied: one of the copies is the input, going on.
     The one that says what it said, else its first person's */
  for (const [w, parts] of parted) {
    if (!lost.includes(w) || who(w).some(p => !parts.some(r => who(r)[0] === p))) continue
    const goesOn = [...parts].sort((q, r) => (q.iid < r.iid ? -1 : 1)), as = (r: any) => !differs([when(r), what(r), r.acc], [when(w), what(w), w.acc])
    const it = goesOn.find(as) ?? goesOn.find(r => who(r)[0] === who(w)[0])
    parted.set(w, parts.filter(r => r !== it))
  }
  for (const parts of parted.values()) for (const r of parts) { came.splice(came.indexOf(r), 1); n++ }
  const stood = (w: any) => who(w).filter(p => !parted.get(w)?.some(r => who(r)[0] === p))
  const pair = (w: any, y: any) => { pairs.push([w, y]); lost.splice(lost.indexOf(w), 1); came.splice(came.indexOf(y), 1) }
  /* an input gone and another filed that says the same of the same people is that input: no change */
  for (const w of [...lost]) {
    const y = came.find(r => r.acc === w.acc && !differs([when(r), what(r), [...who(r)].sort()], [when(w), what(w), stood(w).sort()]))
    if (y) pair(w, y)
  }
  /* one person's leave gone and another of his filed is one edit */
  for (const w of [...lost]) {
    const y = w.acc === '' && came.find(r => r.acc === '' && sameKind(r, w) && who(r)[0] === stood(w)[0])
    if (y) pair(w, y)
  }
  /* WHAT THE DAY EARNS (D45, D114). On a day that earns, each input that is work (a leave and sick leave are not) is a claim: whose,
     what kind, filed where, its hours, called off or not. A claim that moved because its input was changed, or because one of
     its people has a part of his own, is said on that line. One that moved any other way has a line of its own. */
  if (earns) {
    const work = (r: any) => on(r) && !sick(r) && !['LL', 'OL'].includes(r.type)
    const claim = (r: any) => JSON.stringify([[...who(r)].sort(), r.type, r.acc, r.allday || [r.s, r.e], !!r.cx, !!r.info])
    const was = new Map(Object.values(frozen).filter(work).map(r => [r.iid, claim(r)])), is = new Map(live.filter(work).map(r => [r.iid, claim(r)]))
    const told = new Set([...lost, ...came, ...[...parted.values()].flat(), ...pairs.flatMap(([w, y]) =>
      differs([when(w), what(w), [...who(w)].sort()], [when(y), what(y), [...who(y)].sort()]) ? [w, y] : [])].map(r => r.iid))
    if ([...was.keys(), ...is.keys()].some(id => was.get(id) !== is.get(id) && !told.has(id))) n++
  }
  for (const [w, y] of [...pairs, ...lost.map((w): [any, any] => [w, null]), ...came.map((y): [any, any] => [null, y])]) {
    if (!on(w) && !on(y)) continue
    if (!on(w) || !on(y)) {
      n++
      places.push({ was: on(w) ? stood(w) : [], is: on(y) ? who(y) : [], kept: false })
      continue
    }
    /* (one put back into it is in it on both days, whatever copy of it he also has: that copy is his line) */
    places.push({ was: who(w).filter(p => stood(w).includes(p) || who(y).includes(p)), is: who(y), kept: true })
    if (w.acc !== y.acc) { n++; continue }
    if (differs(when(w), when(y))) n++
    if (differs(what(w), what(y)) || (row(w) && row(y) && !!w.flag !== !!y.flag)) n++
  }
  return n + peopleLines(places)
}
