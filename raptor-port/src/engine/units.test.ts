import { expect, it } from 'vitest'
import { canonicalContent, canonicalDiff, canonicalUnits } from './canonical'
import { dayKeys } from './restore'
import type { Day } from './schema'
import { aspectOf, unitsOf } from './units'

// Stable crew ids from people.ts: bane = Ranger, slash = Blade, all = ALL.
const jet = (rid: string) => ({ rid, p: '', w: '', rmks: '', area: 'A', atime: '0800', opts: {} })
const flight = (rid: string) => ({
  rid, cs: 'VL', msn: 'BFM', rl: '05:00', br: '06:00', to: '08:00', ld: '09:00',
  area: 'A', atime: '0800', aircraft: [jet(rid + 'a'), jet(rid + 'b')],
})
const wave = (rid: string) => ({
  rid, label: 'AM', night: false, intimes: ['A', 'B'], traffic: ['X', 'Y'],
  formations: [flight(rid + 'f'), flight(rid + 'g')],
})
const times = { str: '08:00', end: '09:00' }
const meeting = (rid: string) => ({ rid, prog: 'Meeting', ...times, who: 'bane', more: ['slash'], rmks: 'Hall', src: rid + 'input' })
const sim = (rid: string) => ({ rid, ...times, label: 'Sim', p: 'pilot', w: 'back', more: ['c', 'd'] })
const desk = (rid: string) => ({ rid, ...times, role: 'SOF', id: 'holder', more: ['e', 'f'], rmks: 'Ops' })
const block = (rid: string) => ({ rid, label: 'Duties', rows: [desk(rid + 'a'), desk(rid + 'b')] })
const programme = (rid: string) => ({ rid, ...times, prog: 'Brief', who: ['bane', 'slash'], sub: 'Ops', rmks: 'Hall' })
const day = (): Day => ({
  dow: 'Wed', dt: 'Jul 15', wc: '', waves: [wave('w')], ground: [meeting('g')], gman: true,
  allhands: [programme('a')], dutywaves: [], sims: { amt: [], oft: [] },
  notes: [{ rid: 'n', t: 'First' }, { rid: 'm', t: 'Last' }], simnotes: 'Private',
})

type Box = { addr: string, from: string | null, to: string | null, was?: true }
const box = (addr: string, from: string | null, to: string | null): Box => ({ addr, from, to })
const earlier = (addr: string, from: string, to: string | null = null): Box => ({ addr, from, to, was: true })
const line = (aspect: string, ...boxes: Box[]) => ({ aspect, boxes })
const order = (addr: string, from: string[], to = [...from].reverse()) =>
  line('order', box(addr, JSON.stringify(from), JSON.stringify(to)))
const check = (a: Day, b: Day, ...expected: ReturnType<typeof line>[]) => {
  const result = unitsOf(a, b, 2)
  expect(result).toHaveLength(expected.length)
  expect(result.map(({ aspect, boxes }) => ({ aspect, boxes }))).toEqual(expect.arrayContaining(expected))
  return result
}

it('D4165 slipped flight keeps all three times together', () => {
  const b = day()
  Object.assign(b.waves[0].formations[0], { br: '07:00', to: '09:00', ld: '10:00' })
  const [unit] = check(day(), b, line('when',
    box('ff:2.0.0.to', '08:00', '09:00'), box('ff:2.0.0.ld', '09:00', '10:00'), box('ff:2.0.0.br', '06:00', '07:00')))
  expect(unit.jump).toEqual(['ff:2.0.0.to', 'ff:2.0.0.ld', 'ff:2.0.0.br'])
  expect(unit.keys).toEqual(['ff:2.w.wf.to', 'ff:2.w.wf.ld', 'ff:2.w.wf.br'])
})

it('D4197 two formations change in-time on one wave', () => {
  const b = day()
  b.waves[0].intimes = ['A1', 'B1']
  check(day(), b, line('line', box('it:2.0', 'A', 'A1')), line('line', box('it:2.0', 'B', 'B1')))
})

it('safeguard D4197 D4207 stored comparison keeps one in-time entry and the current count stays one', () => {
  const b = day()
  b.waves[0].intimes = ['A1', 'B1']
  const entry = { kind: 'change', addr: 'it:2.0', from: '["A","B"]', to: '["A1","B1"]' }
  expect(canonicalDiff(day(), b, 2)).toEqual([entry])
  expect(canonicalUnits(day(), b, 2).map(u => u.entry)).toEqual([entry])
})

it('D4165 written notes swapped count once', () => {
  const b = day()
  b.notes.reverse()
  check(day(), b, order('dn:2', ['n', 'm']))
})

const start = box('gr:2.0.str', '08:00', '08:30')
it('D4165 both times on one row', () => {
  const b = day()
  Object.assign(b.ground[0], { str: '08:30', end: '09:30' })
  check(day(), b, line('when', start, box('gr:2.0.end', '09:00', '09:30')))
})

it('D4165 meeting time and remark are two changes on the landed row', () => {
  const b = day()
  Object.assign(b.ground[0], { str: '08:30', rmks: 'HQ' })
  check(day(), b, line('when', start), line('what', box('gr:2.0.rmks', 'Hall', 'HQ')))
})

it.each([true, false])('D4166 replacement and later start, Blade stays = %s', stays => {
  const a = day()
  if (!stays) a.ground[0].more = []
  const b = structuredClone(a)
  Object.assign(b.ground[0], { who: 'pike', str: '08:30' })
  check(a, b, line('when', start), line('who', box('g:2.0', 'bane', 'pike')))
})

it('D4165 Pike joins and start moves', () => {
  const b = day()
  Object.assign(b.ground[0], { more: ['slash', 'pike'], str: '08:30' })
  check(day(), b, line('when', start), line('who', box('g:2.0.x1', '', 'pike')))
})

const seat = '2.0.0.0.p', back = '2.0.0.0.w'
const firstJet = (d: Day) => d.waves[0].formations[0].aircraft[0]
it('D4165 two seats filled in stages', () => {
  const b = day()
  firstJet(b).p = 'bane'
  check(day(), b, line('who', box(seat, '', 'bane')))
  firstJet(b).w = 'pike'
  check(day(), b, line('who', box(seat, '', 'bane')), line('who', box(back, '', 'pike')))
})

it('D4166 swap within a list', () => {
  const b = day()
  b.allhands[0].who = ['slash', 'bane']
  check(day(), b, order('a:2.0.L', ['bane', 'slash']))
})

it('D109 D4166 swap between seats counts both moves', () => {
  const a = day(), b = day()
  Object.assign(firstJet(a), { p: 'bane', w: 'pike' })
  Object.assign(firstJet(b), { p: 'pike', w: 'bane' })
  check(a, b, line('who', box(seat, 'bane', ''), box(back, '', 'bane')),
    line('who', box(back, 'pike', ''), box(seat, '', 'pike')))
})

it('D4165 programme name and red box', () => {
  const b = day()
  Object.assign(b.allhands[0], { prog: 'Talk', flag: true })
  check(day(), b, line('what', box('ap:2.0.prog', 'Brief␟0␟␟0␟0', 'Talk␟0␟␟1␟0')))
})

const rename = box('wl:2.0', 'AM␟0␟␟0␟0', 'PM␟1␟␟0␟0')
it('D4197 wave renamed and made night', () => {
  const b = day()
  Object.assign(b.waves[0], { label: 'PM', night: true })
  check(day(), b, line('what', rename))
})

// Structural changes include every value in the subtree, including empty boxes.
function whole(a: Day, b: Day, owns: RegExp) {
  const boxes = [...canonicalContent(b, 2)].filter(([k]) => owns.test(k))
  expect(boxes.length).toBeGreaterThan(1)
  check(a, b, line('add', ...boxes.map(([k, v]) => box(k, null, v))))
  check(b, a, line('remove', ...boxes.map(([k, v]) => earlier(k, v))))
}

it('D4165 meeting for four added or removed', () => {
  const a = day(), b = day()
  a.ground = []
  b.ground[0].more = ['slash', 'pike', 'hex']
  whole(a, b, /^gr?:/)
})

it('D4167 plan switch changes six rooms', () => {
  const a = day()
  a.ground = Array.from({ length: 6 }, (_, i) => meeting('r' + i))
  const b = structuredClone(a)
  b.ground.forEach((r, i) => { r.rmks = 'Room ' + i })
  check(a, b, ...b.ground.map((r, i) => line('what', box('gr:2.' + i + '.rmks', 'Hall', r.rmks!))))
})

function busy() {
  const a = day()
  a.waves.push(wave('v'))
  a.ground.push(meeting('h'))
  a.allhands.push(programme('b'))
  a.dutywaves = [block('d'), block('e')]
  a.sims = { amt: [sim('ma'), sim('mb')], oft: [sim('oa'), sim('ob')] }
  return a
}

it('D4167 Sort all changes three lists', () => {
  const b = busy()
  b.waves.reverse()
  b.ground.reverse()
  b.allhands.reverse()
  check(busy(), b, order('mov:2.wave', ['w', 'v']), order('mov:2.ground', ['g', 'h']), order('mov:2.programme', ['a', 'b']))
})

it('D4167 a move to a sim kind absent on the earlier day still counts once', () => {
  const a = day(), b = day()
  a.sims.amt = [sim('s1'), sim('s2')]
  Reflect.deleteProperty(a.sims, 'oft')
  b.sims.oft = structuredClone(a.sims.amt)
  expect(canonicalDiff(a, b, 2)).toEqual([{ kind: 'move', addr: 'mov:2.sim' }])
  const [unit] = check(a, b, order('mov:2.sim', [], ['s1', 's2']))
  expect(unit.item).toBe('mov:2.sim.oft')
  expect(check(b, a, order('mov:2.sim', [], ['s1', 's2']))[0].item).toBe('mov:2.sim.amt')
})

it('D4207 safeguard: splitting two sim rows leaves no list of two, recombining them does', () => {
  const a = day(), b = day()
  a.sims.amt = [sim('s1'), sim('s2')]
  b.sims = { amt: [sim('s1')], oft: [sim('s2')] }
  // The stored comparison only records lists with at least two live survivors.
  // Its empty/nonempty rule takes precedence over symmetry in this case.
  expect(canonicalDiff(a, b, 2)).toEqual([])
  expect(canonicalDiff(b, a, 2)).toEqual([{ kind: 'move', addr: 'mov:2.sim' }])
  check(a, b)
  check(b, a, order('mov:2.sim', ['s1'], ['s1', 's2']))
})

it('D4167 a new parent does not reorder its children even when another list changes', () => {
  const a = busy(), b = busy()
  b.waves[0].rid = 'newWave'
  b.dutywaves[0].rid = 'newBlock'
  b.allhands.reverse()
  expect(unitsOf(a, b, 2).filter(u => u.aspect === 'order').map(u => u.item)).toEqual(['mov:2.programme'])
})

it('D4167 lists sharing a move address retain their own identity', () => {
  const b = busy()
  b.sims.amt.reverse()
  b.sims.oft.reverse()
  b.waves.forEach(w => {
    w.formations.reverse()
    w.formations[0].aircraft.reverse()
  })
  b.dutywaves.forEach(d => d.rows.reverse())
  const units = check(busy(), b,
    order('mov:2.sim', ['ma', 'mb']), order('mov:2.sim', ['oa', 'ob']),
    order('mov:2.formation', ['wf', 'wg']), order('mov:2.formation', ['vf', 'vg']),
    order('mov:2.aircraft', ['wga', 'wgb']), order('mov:2.aircraft', ['vga', 'vgb']),
    order('mov:2.duty', ['da', 'db']), order('mov:2.duty', ['ea', 'eb']))
  expect(new Set(units.map(u => u.item)).size).toBe(8)
})

it('D4166 one seat replacement', () => {
  const a = day(), b = day()
  firstJet(a).p = 'bane'
  firstJet(b).p = 'pike'
  check(a, b, line('who', box(seat, 'bane', 'pike')))
})

it('D4166 replacements pair across places on one item', () => {
  const a = day(), b = day()
  firstJet(a).p = 'bane'
  firstJet(b).w = 'pike'
  check(a, b, line('who', box(seat, 'bane', ''), box(back, '', 'pike')))
})

it('D4166 one out and one in on a list, then two out and one in', () => {
  const b = day()
  b.allhands[0].who = ['pike', 'slash']
  const replacement = line('who', box('a:2.0.0', 'bane', 'pike'))
  check(day(), b, replacement)
  b.allhands[0].who = ['pike']
  check(day(), b, replacement, line('who', box('a:2.0.1', 'slash', '')))
})

it('D109 D4166 a move pairs before replacements even when the list closes up', () => {
  const b = day()
  b.allhands[0].who = ['pike']
  firstJet(b).p = 'bane'
  check(day(), b, line('who', box('a:2.0.0', 'bane', ''), box(seat, '', 'bane')),
    line('who', box('a:2.0.0', 'slash', 'pike')))
})

it('D109 D4166 swapping the sole meeting member out to a jet keeps both moves', () => {
  const a = day()
  a.ground[0].more = []
  firstJet(a).p = 'pike'
  const b = structuredClone(a)
  firstJet(b).p = 'bane'
  b.ground[0].who = 'pike'
  check(a, b, line('who', box('g:2.0', 'bane', ''), box(seat, '', 'bane')),
    line('who', box(seat, 'pike', ''), box('g:2.0', '', 'pike')))
})

it('D4165 repeated placeholders survive closing up, a separate reorder still counts', () => {
  const a = day(), b = day()
  a.allhands[0].who = ['bane', 'all', 'slash', 'all']
  b.allhands[0].who = ['all', 'slash', 'all']
  const off = line('who', box('a:2.0.0', 'bane', ''))
  check(a, b, off)
  b.allhands[0].who = ['all', 'all', 'slash']
  check(a, b, off, order('a:2.0.L', a.allhands[0].who, b.allhands[0].who))
  check(b, a, line('who', box('a:2.0.0', '', 'bane')), order('a:2.0.L', b.allhands[0].who, a.allhands[0].who))
})

it.each(['departure', 'arrival'])('D278 D4165 the first of two ALLs changes, no reorder on %s', direction => {
  const a = day(), b = day()
  a.allhands[0].who = ['all', 'bane', 'all']
  b.allhands[0].who = ['bane', 'all']
  if (direction === 'departure') check(a, b, line('who', box('a:2.0.0', 'all', '')))
  else check(b, a, line('who', box('a:2.0.0', '', 'all')))
})

it('D4165 matching repeated placeholders can skip an occurrence on each side', () => {
  const a = day(), b = day()
  a.allhands[0].who = ['all', 'bane', 'all', 'allavail', 'slash']
  b.allhands[0].who = ['allavail', 'bane', 'all', 'allavail', 'slash']
  check(a, b, line('who', box('a:2.0.0', 'all', 'allavail')))
  check(b, a, line('who', box('a:2.0.0', 'allavail', 'all')))
})

it('D4165 a lost list cell on a surviving row uses its new row number without an earlier-day mark', () => {
  const a = busy(), b = busy()
  b.allhands.reverse()
  b.allhands[1].who = ['bane']
  check(a, b, order('mov:2.programme', ['a', 'b']), line('who', box('a:2.1.1', 'slash', '')))
})

it('D4165 written notes reworded, inserted or removed by identity', () => {
  const b = day()
  b.notes[1].t = 'Changed'
  check(day(), b, line('what', box('dn:2.1', 'Last', 'Changed')))
  b.notes.unshift({ rid: 'new', t: 'Before' })
  const added = line('add', box('dn:2.0', null, 'Before'))
  const units = check(day(), b, added, line('what', box('dn:2.2', 'Last', 'Changed')))
  // editlog keeps the stable place separately from the bubble's positional key.
  expect(units.find(u => u.aspect === 'what')).toMatchObject({ item: 'note:m', jump: ['dn:2.2'], keys: ['dn:2.2'] })
  b.notes[2].t = 'Last'
  check(day(), b, added)
  check(b, day(), line('remove', earlier('dn:2.0', 'Before')))
})

it('D4165 only notes without ids on both sides pair by position', () => {
  const a = day(), b = day()
  a.notes = [{ t: 'First' }]
  b.notes = [{ t: 'Other' }]
  check(a, b, line('what', box('dn:2.0', 'First', 'Other')))
  b.notes[0].rid = 'named'
  const changes = [line('remove', earlier('dn:2.0', 'First')), line('add', box('dn:2.0', null, 'Other'))]
  check(a, b, ...changes)
  a.notes[0].rid = 'different'
  check(a, b, ...changes)
})

it('D4195 scheduler-only note reworded', () => {
  const b = day()
  b.simnotes = 'Edited'
  check(day(), b, line('what', box('sn:2', 'Private', 'Edited')))
})

it('D4195 scheduler-only note made public', () => {
  const b = day()
  b.npub = ['sn']
  check(day(), b, line('what', box('sn:2', 'Private', 'Private␟public')))
})

it('D4199 stores on four jets', () => {
  const a = day()
  a.waves[0].formations[0].aircraft.push(jet('c'), jet('d'))
  const b = structuredClone(a)
  const jets = b.waves[0].formations[0].aircraft
  jets.forEach(j => { j.opts = { bombs: '2' } })
  check(a, b, line('what', ...jets.map((_, i) => box('st:2.0.0.' + i, '{}', '{"bombs":"2"}'))))
})

it('D4199 one jet added or removed with crew and areas', () => {
  const b = day()
  b.waves[0].formations[0].aircraft.push({ ...jet('z'), p: 'bane' })
  whole(day(), b, /^(?:fr:|st:|aa:|au:)?2\.0\.0\.2(?:\.|$)/)
})

it('D109 D4199 a pilot leaves the deleted jet for the same address on the surviving jet', () => {
  const a = day(), b = day()
  firstJet(a).p = 'bane'
  b.waves[0].formations[0].aircraft.shift()
  firstJet(b).p = 'bane'
  const units = unitsOf(a, b, 2)
  expect(units).toHaveLength(2)
  expect(units.find(u => u.aspect === 'who')?.boxes).toStrictEqual([
    earlier(seat, 'bane', ''), box(seat, '', 'bane'),
  ])
  expect(units.find(u => u.aspect === 'remove')?.boxes).toContainEqual(earlier(seat, 'bane'))
  // The reverse departure is live, on the jet which is now second.
  expect(unitsOf(b, a, 2).find(u => u.aspect === 'who')?.boxes).toStrictEqual([
    box('2.0.0.1.p', 'bane', ''), box(seat, '', 'bane'),
  ])
})

it('D4199 an area and its time', () => {
  const b = day()
  Object.assign(b.waves[0].formations[0], { area: 'B', atime: '0900' })
  check(day(), b, line('what', box('fa:2.0.0', '"A"', '"B"')), line('when', box('ft:2.0.0', '"0800"', '"0900"')))
})

it('D4199 both area families, remarks and stores belong to the flying line', () => {
  const b = day()
  Object.assign(b.waves[0].formations[0], { area: 'B', atime: '0900', rl: '04:45' })
  Object.assign(firstJet(b), { area: 'C', atime: '0910', rmks: 'Jet', opts: { tank: true } })
  const result = check(day(), b,
    line('what', box('fr:2.0.0.0', '␟0␟␟0␟␟0', 'Jet␟0␟␟0␟␟0'), box('st:2.0.0.0', '{}', '{"tank":true}'),
      box('fa:2.0.0', '"A"', '"B"'), box('aa:2.0.0.0', '"A"', '"C"')),
    line('when', box('ff:2.0.0.rl', '05:00', '04:45'), box('ft:2.0.0', '"0800"', '"0900"'), box('au:2.0.0.0', '"0800"', '"0910"')))
  expect(result[0].item).toBe(result[1].item)
  expect(result.find(u => u.aspect === 'when')?.keys).toEqual(['ff:2.w.wf.rl', 'at:2.w.wf'])
  expect(result.find(u => u.aspect === 'what')?.jump).toEqual(['fr:2.0.0.0', 'st:2.0.0.0', 'ar:2.0.0'])
})

it('D4197 whole wave added or removed with both lists and all children', () => {
  const a = day()
  a.waves = []
  whole(a, day(), /^(?:wl:|it:|tr:|ff:|fr:|st:|fa:|ft:|aa:|au:|2\.)/)
})

for (const field of ['intimes', 'traffic'] as const) {
  const addr = field === 'intimes' ? 'it:2.0' : 'tr:2.0'
  const [x, y] = day().waves[0][field]
  const edit = (...words: string[]) => {
    const b = day()
    b.waves[0][field] = words
    return b
  }
  const change = (from: string | null, to: string | null) => line('line', box(addr, from, to))
  it('D4197 one or two changed lines of ' + field, () => {
    check(day(), edit(x, '2'), change(y, '2'))
    check(day(), edit('1', '2'), change(x, '1'), change(y, '2'))
  })
  it('D4197 D4210 insertion and removal in ' + field, () => {
    check(day(), edit('new', x, y), change(null, 'new'))
    check(day(), edit(y), change(x, null))
    check(edit(x, x, y), edit(x, y), change(x, null))
    check(edit('old', x, y), edit(x, 'new', y), change('old', null), change(null, 'new'))
  })
  it('D4210 same lines reordered in ' + field, () => {
    check(day(), edit(y, x), order(addr, [x, y]))
    check(edit(x, x, y), edit(y, x, x), order(addr, [x, x, y]))
  })
  it('D4197 rename and one line of ' + field, () => {
    const b = edit('1', y)
    b.waves[0].label = 'PM'
    check(day(), b, line('what', box('wl:2.0', rename.from, 'PM␟0␟␟0␟0')), change(x, '1'))
  })
}
it('D4293 in-times and traffic reordered independently', () => {
  const b = day()
  b.waves[0].intimes.reverse()
  b.waves[0].traffic.reverse()
  const result = check(day(), b, order('it:2.0', ['A', 'B']), order('tr:2.0', ['X', 'Y']))
  expect(result[0].item).not.toBe(result[1].item)
})

function filled() {
  const a = busy()
  const flags = { cx: true, cxr: 'Wx', flag: true, info: true }
  Object.assign(a, { grndnotes: 'G', prognotes: 'P', dutynotes: 'D', npub: ['sn', 'gn', 'pn', 'dtn'] })
  Object.assign(a.waves[0], { night: true, standalone: true, kind: 'SC', noconf: true })
  Object.assign(a.waves[0].formations[0], flags, { shift: 'AM' })
  Object.assign(firstJet(a), flags, { p: 'hex', w: 'pike', rmks: 'A', role: 'SPARE', spare: true, fly: true, opts: { tank: true } })
  Object.assign(a.dutywaves[0], { sa: 'SC', noconf: true })
  Object.assign(a.sims.amt[0], { pax: ['pike', 'hex'] })
  Object.assign(a.sims.oft[0], { who: 'EXT SQN', rmks: 'Ops' })
  for (const r of [a.ground[0], a.allhands[0], a.dutywaves[0].rows[0], a.sims.oft[0]]) Object.assign(r, flags)
  return a
}

function reverseRows(a: Day) {
  a.waves.reverse()
  a.allhands.reverse()
  a.ground.reverse()
  a.dutywaves.reverse()
  a.sims.amt.reverse()
  a.sims.oft.reverse()
  a.waves[0].formations.reverse()
  a.waves[0].formations[0].aircraft.reverse()
  a.dutywaves[0].rows.reverse()
}

it('D4165 D4197 D4199 every real address has one explicit item and aspect, including every structural kind', () => {
  const a = filled(), b = filled()
  reverseRows(b)
  const addresses = new Set([...dayKeys(a, 2).keys(), ...canonicalContent(a, 2).keys()])
  const moves = canonicalDiff(a, b, 2).filter(e => e.kind === 'move')
  expect(new Set(moves.map(e => e.addr))).toEqual(new Set(
    ['wave', 'programme', 'ground', 'dutyblock', 'sim', 'formation', 'aircraft', 'duty'].map(k => 'mov:2.' + k)))
  for (const e of moves) addresses.add(e.addr)
  const empty = filled()
  Object.assign(empty, { notes: [], waves: [], ground: [], allhands: [], dutywaves: [], sims: { amt: [], oft: [] } })
  const partial = filled()
  partial.waves[0].formations.pop()
  partial.waves[0].formations[0].aircraft.pop()
  partial.dutywaves[0].rows.pop()
  for (const other of [empty, partial]) {
    for (const e of [...canonicalDiff(a, other, 2), ...canonicalDiff(other, a, 2)]) addresses.add(e.addr)
  }
  for (const addr of addresses) {
    expect(aspectOf(addr), addr).toEqual({ item: expect.stringMatching(/.+/), aspect: expect.stringMatching(/^(when|what|who|line|order)$/) })
  }
  expect(aspectOf('ff:2.0.0.future')).toEqual({ item: aspectOf('ff:2.0.0.cs').item, aspect: 'what', unknown: true })
  expect(aspectOf('g:2.0.future').unknown).toBe(true)
})

it('D4165 comparing deep-frozen days does not change them', () => {
  function freeze(o: unknown) {
    if (o && typeof o === 'object') {
      Object.values(o).forEach(freeze)
      Object.freeze(o)
    }
  }
  const a = filled(), b = filled()
  b.waves[0].intimes.reverse()
  const before = structuredClone([a, b])
  freeze(a)
  freeze(b)
  check(a, b, order('it:2.0', ['A', 'B']))
  expect([a, b]).toEqual(before)
})

function compareDays(a: Day, b: Day) {
  const diff = canonicalDiff(a, b, 2)
  const units = unitsOf(a, b, 2)
  expect(units.length === 0).toBe(diff.length === 0)
  // Keep multiplicity: two lists can share an address. Other changes must
  // never mask a missing order unit.
  const moves = diff.filter(e => e.kind === 'move').map(e => e.addr)
  const orders = units.filter(u => u.aspect === 'order' && u.item.startsWith('mov:'))
  expect(orders.map(u => u.boxes[0].addr).sort()).toEqual(moves.sort())
  for (const { boxes } of orders) {
    expect(boxes).toEqual([{ addr: expect.any(String), from: expect.any(String), to: expect.any(String) }])
  }
  return units
}

it.each(['edits', 'sim kinds', 'placeholders'])('D4165 D4207 seeded %s: no units exactly when no diff, same count both ways', mode => {
  const edits: ((d: Day, n: number) => void)[] = [
    reverseRows, d => d.waves.reverse(), d => d.allhands.reverse(), d => d.ground.reverse(),
    d => d.dutywaves.reverse(), d => d.sims.amt.reverse(), d => d.sims.oft.reverse(),
    d => d.waves[0].formations.reverse(), d => d.waves[0].formations[0].aircraft.reverse(),
    d => d.dutywaves[0].rows.reverse(), d => d.notes.reverse(),
    d => d.waves[0].intimes.reverse(), d => d.waves[0].traffic.reverse(),
    d => (d.allhands[0].who as string[]).reverse(), d => d.dutywaves[0].rows[0].more!.reverse(),
    d => d.sims.amt.forEach(r => r.pax?.reverse()), d => d.sims.oft[0].more!.reverse(),
    d => d.ground[0].more!.reverse(),
    (d, n) => d.ground.push(meeting('plus' + n)), d => { if (d.ground.length > 1) d.ground.pop() },
    (d, n) => d.notes.unshift({ rid: 'note' + n, t: 'New' }), d => d.notes.pop(),
    d => { const j = firstJet(d); [j.p, j.w] = [j.w, j.p] },
    d => { firstJet(d).p = d.dutywaves[0].rows[0].id; d.dutywaves[0].rows[0].id = '' },
    d => { d.ground[0].who = 'pike' }, d => { d.waves[0].formations[0].to = '10:10' },
    d => { d.ground[0].rmks = 'Moved' }, d => { d.waves[0].intimes.splice(1, 1, 'Changed') },
    d => d.waves[0].traffic.unshift('New'), d => d.waves[0].traffic.pop(),
    d => { firstJet(d).area = 'B' }, d => { d.waves[0].formations[0].atime = '0915' },
    (d, n) => d.waves.push(wave('extra' + n)), d => { if (d.waves.length > 1) d.waves.pop() },
    (d, n) => d.waves[0].formations[0].aircraft.push(jet('newJet' + n)),
    d => { d.allhands[0].str = '0800' },
  ]
  for (let seed = 1; seed <= (mode === 'edits' ? 216 : 48); seed++) {
    let state = seed
    const next = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0)
    try {
      const a = mode === 'edits' ? filled() : day()
      a.ground[0].more = ['slash', 'pike']
      if (mode === 'sim kinds') {
        const source = seed % 2 ? 'amt' : 'oft'
        const destination = source === 'amt' ? 'oft' : 'amt'
        a.sims[source] = Array.from({ length: 2 + next() % 5 }, (_, i) => sim('s' + i))
        Reflect.deleteProperty(a.sims, destination)
        const b = structuredClone(a)
        b.sims[destination] = b.sims[source].splice(0)
        if (next() & 8) b.sims[destination].reverse()
        if (seed % 3 === 0) b.waves[0].formations.reverse()
        expect(compareDays(a, b)).toHaveLength(seed % 3 === 0 ? 2 : 1)
        expect(compareDays(b, a)).toHaveLength(seed % 3 === 0 ? 2 : 1)
        continue
      }
      if (mode === 'placeholders') {
        const token = seed % 2 ? 'all' : 'allavail'
        const who = ['bane', 'slash', 'pike', 'hex'].slice(0, 1 + (next() >>> 16) % 4)
        const first = next() % who.length
        who.splice(first, 0, token)
        who.splice(first + 2 + next() % (who.length - first - 1), 0, token)
        a.allhands[0].who = who
        const b = structuredClone(a)
        b.allhands[0].who = who.filter((_, i) => i !== first)
        const addr = 'a:2.0.' + first
        expect(compareDays(a, b).map(u => u.boxes)).toEqual([[box(addr, token, '')]])
        expect(compareDays(b, a).map(u => u.boxes)).toEqual([[box(addr, '', token)]])
        continue
      }
      const b = structuredClone(a)
      const count = seed <= edits.length ? 1 : 2 + next() % 8
      for (let i = 0; i < count; i++) edits[i ? next() % edits.length : (seed - 1) % edits.length](b, i)
      if (seed % 10 === 0 && count > 1) Object.assign(b, structuredClone(a))
      expect(compareDays(a, b)).toHaveLength(compareDays(b, a).length)
    } catch (error) {
      throw new Error('seed ' + seed, { cause: error })
    }
  }
})

// These records live outside Day. Pin the comparison boundary even on a wider
// object. The later steps check the actual records and the counts on screen.
it('safeguard D4192 four signatures, clearing and signing again add no day boxes', () => {
  const signed = { ...day(), sign: { cur: 'a', sked: 'b', plan: 'c', appr: 'd' } }
  check(day(), signed)
  check(signed, day())
  check(signed, { ...day(), ...{ sign: { ...signed.sign, appr: 'e' } } })
})
it('safeguard D4195 document and LATE mark add no day boxes', () => {
  const a = day(), b = day()
  Object.assign(b.ground[0], { docId: 'file' })
  check(a, b)
  Object.assign(b.ground[0], { mod: 'now' })
  check(a, b)
})
it('safeguard D4193 D4203 calendar notes and day titles add no schedule boxes', () => {
  const calendar = (date: string, t: string) => ({ ...day(), calendar: [{ date, t }] })
  const a = calendar('2026-07-15', 'Text')
  check(a, calendar('2026-07-15', 'Edited'))
  check(a, calendar('2026-07-16', 'Text'))
  check(a, day())
  const titled = { ...day(), dayRmk: { '2026-07-15': 'Title' } }
  check(day(), titled)
})

it('D4165 D4167 edits follow surviving rows after a reorder', () => {
  const b = busy()
  b.sims.amt.reverse()
  Object.assign(b.sims.amt[0], { str: '07:00', end: '08:00', rmks: 'Late' })
  const units = check(busy(), b, order('mov:2.sim', ['ma', 'mb']),
    line('when', box('sr:2.amt.0.str', '08:00', '07:00'), box('sr:2.amt.0.end', '09:00', '08:00')),
    line('what', box('sr:2.amt.0.rmks', '', 'Late')))
  expect(units.find(u => u.aspect === 'when')?.keys).toEqual(['sr:2.amt.mb.str', 'sr:2.amt.mb.end'])
})

it('D109 D4165 move into a new row or back to a surviving seat keeps the structural unit', () => {
  const a = day(), b = day()
  firstJet(a).p = 'pike'
  b.allhands.push({ ...programme('extra'), who: ['pike'] })
  const added = [...canonicalContent(b, 2)].filter(([key]) => /^ap?:2\.1\./.test(key))
  check(a, b, line('add', ...added.map(([k, v]) => box(k, null, v))),
    line('who', box(seat, 'pike', ''), box('a:2.1.0', '', 'pike')))
  check(b, a, line('remove', ...added.map(([k, v]) => earlier(k, v))),
    line('who', earlier('a:2.1.0', 'pike', ''), box(seat, '', 'pike')))
})

it('D4165 the ground list as displayed can change order with no row moved in storage', () => {
  const a = busy()
  a.ground[0].str = '10:00'
  const b = structuredClone(a)
  b.gman = false
  check(a, b, order('mov:2.ground', ['g', 'h']))
})
