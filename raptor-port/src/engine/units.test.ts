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
  // Compare as a multiset. arrayContaining alone could reuse one identical line twice.
  const byBoxes = (a: ReturnType<typeof line>, b: ReturnType<typeof line>) =>
    JSON.stringify(a).localeCompare(JSON.stringify(b))
  expect(result.map(({ aspect, boxes }) => ({ aspect, boxes })).sort(byBoxes)).toEqual(expected.sort(byBoxes))
  return result
}

it('D4165 slipped flight keeps all three times together', () => {
  const b = day()
  Object.assign(b.waves[0].formations[0], { br: '07:00', to: '09:00', ld: '10:00' })
  const [unit] = check(day(), b, line('when',
    box('ff:2.0.0.to', '08:00', '09:00'), box('ff:2.0.0.ld', '09:00', '10:00'), box('ff:2.0.0.br', '06:00', '07:00')))
  expect(unit.jump).toEqual(['ff:2.0.0.to', 'ff:2.0.0.ld', 'ff:2.0.0.br'])
  expect(unit.item).toBe('ff:2.w.wf.cs')
  expect(unit.keys).toEqual(['ff:2.w.wf.to', 'ff:2.w.wf.ld', 'ff:2.w.wf.br'])
})

it('D4197 two formations change in-time on one wave', () => {
  const b = day()
  b.waves[0].intimes = ['A1', 'B1']
  const units = check(day(), b, line('line', box('it:2.0', 'A', 'A1')), line('line', box('it:2.0', 'B', 'B1')))
  for (const u of units) expect(u).toMatchObject({ item: 'wl:2.w', jump: ['it:2.0'], keys: ['it:2.w'] })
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
  const [unit] = check(day(), b, order('dn:2', ['First', 'Last']))
  expect(unit).toMatchObject({ item: 'dn:2', jump: [], keys: ['dn:2.0', 'dn:2.1'] })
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
  const [unit] = check(day(), b, order('a:2.0.L', ['bane', 'slash']))
  expect(unit).toMatchObject({ item: 'a:2.a.L', jump: ['a:2.0.0', 'ap:2.0.prog'], keys: ['a:2.a.0', 'a:2.a.1'] })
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
  const [unit] = check(day(), b, line('what', rename))
  expect(unit).toMatchObject({ item: 'wl:2.w', jump: ['wl:2.0'], keys: ['wl:2.w'] })
})

// Structural changes include every value in the subtree, including empty boxes.
function whole(a: Day, b: Day, owns: RegExp) {
  const boxes = [...canonicalContent(b, 2)].filter(([k]) => owns.test(k))
  expect(boxes.length).toBeGreaterThan(1)
  const [add] = check(a, b, line('add', ...boxes.map(([k, v]) => box(k, null, v))))
  const [remove] = check(b, a, line('remove', ...boxes.map(([k, v]) => earlier(k, v))))
  return { add, remove }
}

it('D4165 meeting for four added or removed', () => {
  const a = day(), b = day()
  a.ground = []
  b.ground[0].more = ['slash', 'pike', 'hex']
  const { add, remove } = whole(a, b, /^gr?:/)
  const item = 'gr:2.g.prog'
  const keys = [item, 'gr:2.g.str', 'gr:2.g.end', 'gr:2.g.rmks', 'g:2.g', 'g:2.g.x0', 'g:2.g.x1', 'g:2.g.x2']
  expect(add).toMatchObject({ item, keys, jump: ['gr:2.0.prog'] })
  expect(remove).toMatchObject({ item, keys, jump: [] })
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
  expect(unit).toMatchObject({ item: 'mov:2.sim.oft', jump: [], keys: [] })
  expect(check(b, a, order('mov:2.sim', [], ['s1', 's2']))[0].item).toBe('mov:2.sim.amt')
})

it('D4207 splitting two sim rows leaves no list of two, recombining them does', () => {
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

it('D4166 D4308 different seats on one flight are two places, on the same jet or across jets', () => {
  const a = day(), b = day()
  firstJet(a).p = 'bane'
  firstJet(b).w = 'pike'
  check(a, b, line('who', box(seat, 'bane', '')), line('who', box(back, '', 'pike')))
  firstJet(b).w = ''
  b.waves[0].formations[0].aircraft[1].w = 'pike'
  check(a, b, line('who', box(seat, 'bane', '')), line('who', box('2.0.0.1.w', '', 'pike')))
})

it('D4166 one out and one in on a list, then two out and one in', () => {
  const b = day()
  b.allhands[0].who = ['pike', 'slash']
  const replacement = line('who', box('a:2.0.0', 'bane', 'pike'))
  const [unit] = check(day(), b, replacement)
  expect(unit).toMatchObject({ item: 'ap:2.a.prog', jump: ['a:2.0.0', 'ap:2.0.prog'], keys: ['a:2.a.0', 'a:2.a.1'] })
  b.allhands[0].who = ['pike']
  check(day(), b, replacement, line('who', earlier('a:2.0.1', 'slash', '')))
})

it('D109 D4166 a move pairs before replacements even when the list closes up', () => {
  const b = day()
  b.allhands[0].who = ['pike']
  firstJet(b).p = 'bane'
  check(day(), b, line('who', earlier('a:2.0.0', 'bane', ''), box(seat, '', 'bane')),
    line('who', earlier('a:2.0.1', 'slash', ''), box('a:2.0.0', '', 'pike')))
})

it('D109 D4166 swapping the sole meeting member out to a jet keeps both moves', () => {
  const a = day()
  a.ground[0].more = []
  firstJet(a).p = 'pike'
  const b = structuredClone(a)
  firstJet(b).p = 'bane'
  b.ground[0].who = 'pike'
  check(a, b, line('who', earlier('g:2.0', 'bane', ''), box(seat, '', 'bane')),
    line('who', box(seat, 'pike', ''), box('g:2.0', '', 'pike')))
})

it('D4165 repeated placeholders survive closing up, a separate reorder still counts', () => {
  const a = day(), b = day()
  a.allhands[0].who = ['bane', 'all', 'slash', 'all']
  b.allhands[0].who = ['all', 'slash', 'all']
  const off = line('who', earlier('a:2.0.0', 'bane', ''))
  check(a, b, off)
  b.allhands[0].who = ['all', 'all', 'slash']
  check(a, b, off, order('a:2.0.L', a.allhands[0].who, b.allhands[0].who))
  check(b, a, line('who', box('a:2.0.0', '', 'bane')), order('a:2.0.L', b.allhands[0].who, a.allhands[0].who))
})

it.each(['departure', 'arrival'])('D4165 the first of two ALLs changes, no reorder on %s', direction => {
  const a = day(), b = day()
  a.allhands[0].who = ['all', 'bane', 'all']
  b.allhands[0].who = ['bane', 'all']
  if (direction === 'departure') check(a, b, line('who', earlier('a:2.0.0', 'all', '')))
  else check(b, a, line('who', box('a:2.0.0', '', 'all')))
})

it('D4165 matching repeated placeholders can skip an occurrence on each side', () => {
  const a = day(), b = day()
  a.allhands[0].who = ['all', 'bane', 'all', 'allavail', 'slash']
  b.allhands[0].who = ['allavail', 'bane', 'all', 'allavail', 'slash']
  check(a, b, line('who', box('a:2.0.0', 'all', 'allavail')))
  check(b, a, line('who', box('a:2.0.0', 'allavail', 'all')))
})

it('D4165 repeated placeholders outside the ordered match still keep their own cell', () => {
  const a = day(), b = day()
  const old = ['all', '', 'all', 'bane', 'slash'], live = ['bane', 'slash', 'all']
  a.allhands[0].who = old
  b.allhands[0].who = live
  check(a, b, order('a:2.0.L', old, live), line('who', earlier('a:2.0.0', 'all', '')))
  check(b, a, order('a:2.0.L', live, old), line('who', box('a:2.0.0', '', 'all')))
})

it('D4165 a list departure uses the earlier row and cell even when the row survives', () => {
  const a = busy(), b = busy()
  b.allhands.reverse()
  b.allhands[1].who = ['bane']
  check(a, b, order('mov:2.programme', ['a', 'b']), line('who', earlier('a:2.0.1', 'slash', '')))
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
  expect(check(day(), b, added)[0]).toMatchObject({ item: 'note:new', jump: ['dn:2.0'], keys: ['dn:2.0'] })
  expect(check(b, day(), line('remove', earlier('dn:2.0', 'Before')))[0])
    .toMatchObject({ item: 'note:new', jump: [], keys: [] })
})

it('D4165 a note in the place of another is one changed line, with or without ids', () => {
  const a = day(), b = day()
  a.notes = [{ t: 'First' }]
  b.notes = [{ t: 'Other' }]
  check(a, b, line('what', box('dn:2.0', 'First', 'Other')))
  b.notes[0].rid = 'named'
  check(a, b, line('what', box('dn:2.0', 'First', 'Other')))
  a.notes[0].rid = 'different'
  check(a, b, line('what', box('dn:2.0', 'First', 'Other')))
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
  it.each([
    [['08:10', '08:20'], ['08:20', '08:20'], [['08:10', '08:20']]],
    [['A', 'B'], ['B', 'C'], [['A', null], [null, 'C']]],
    [['A', 'B'], ['B', 'A2'], [['A', null], [null, 'A2']]],
    [['A', 'B', 'C'], ['A', 'B', 'B', 'A'], [['C', 'B'], [null, 'A']]],
  ] as [string[], string[], [string | null, string | null][]][])(
    'D4210 ' + field + ' longest match, fewest edits, then same position %j to %j', (a, b, edits) => {
      check(edit(...a), edit(...b), ...edits.map(([x, y]) => change(x, y)))
      check(edit(...b), edit(...a), ...edits.map(([x, y]) => change(y, x)))
    })
  it.each([
    [['A', 'C', 'B'], ['B', 'C', 'X'], [['A', 'X']]],
    [['A', 'B'], ['B', 'A', 'C'], [[null, 'C']]],
    [['A', 'B', 'C'], ['C', 'X', 'B'], [['A', 'X']]],
    [['V', 'R', 'S'], ['S', 'V', 'R2'], [['R', 'R2']]],
    [['A', 'A', 'B'], ['A', 'B', 'A', ''], [[null, '']]],
    // The second A stayed in place. The first A is the one that changed.
    [['A', 'T', 'A', 'C', 'D'], ['X', 'C', 'A', 'D', 'Y'], [['A', 'X'], ['T', 'Y']]],
    // None is more alike than another, so they pair in order.
    [['X', 'A', 'Y', 'B', 'Z', 'C'], ['B', 'A', 'y', 'x', 'C', 'z'], [['X', 'y'], ['Y', 'x'], ['Z', 'z']]],
  ] as [string[], string[], [string | null, string | null][]][])(
    'D4309 ' + field + ' reordered with edits %j to %j', (a, b, edits) => {
      check(edit(...a), edit(...b), order(addr, a, b), ...edits.map(([x, y]) => change(x, y)))
      check(edit(...b), edit(...a), order(addr, b, a), ...edits.map(([x, y]) => change(y, x)))
    })
  it('D4309 ' + field + ' order, retimed line and wave rename each keep their own values and target', () => {
    const a = ['V', 'RU 07:00', 'S'], b = ['S', 'V', 'RU 06:50']
    const after = edit(...b)
    after.waves[0].label = 'PM'
    const units = check(edit(...a), after, order(addr, a, b), change('RU 07:00', 'RU 06:50'),
      line('what', box('wl:2.0', rename.from, 'PM␟0␟␟0␟0')))
    const key = field === 'intimes' ? 'it:2.w' : 'tr:2.w'
    expect(units.find(u => u.aspect === 'order')).toMatchObject({ item: key, jump: [addr], keys: [key] })
    expect(units.find(u => u.aspect === 'line')).toMatchObject({ item: 'wl:2.w', jump: [addr], keys: [key] })
    expect(units.find(u => u.aspect === 'what')).toMatchObject({ item: 'wl:2.w', jump: ['wl:2.0'], keys: ['wl:2.w'] })
  })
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
  expect(result).toMatchObject([
    { item: 'it:2.w', jump: ['it:2.0'], keys: ['it:2.w'] },
    { item: 'tr:2.w', jump: ['tr:2.0'], keys: ['tr:2.w'] },
  ])
})

// Try every ordered pairing of identical lines, charging each gap separately.
// Independently cross off copies regardless of order to detect a reshuffle.
function directLineCount(a: string[], b: string[]) {
  const unused = [...b]
  for (const word of a) {
    const index = unused.indexOf(word)
    if (index >= 0) unused.splice(index, 1)
  }
  const common = b.length - unused.length
  let longest = 0, fewest = Infinity
  function search(i: number, j: number, kept: number, edits: number) {
    const total = edits + Math.max(a.length - i, b.length - j)
    if (kept > longest) { longest = kept; fewest = total }
    else if (kept === longest) fewest = Math.min(fewest, total)
    for (let x = i; x < a.length; x++) {
      for (let y = j; y < b.length; y++) {
        if (a[x] === b[y]) search(x + 1, y + 1, kept + 1, edits + Math.max(x - i, y - j))
      }
    }
  }
  search(0, 0, 0, 0)
  const reordered = longest < common
  return { reordered, count: reordered ? 1 + Math.max(a.length, b.length) - common : fewest }
}

// In four parts, each taking every fourth first list: in one it ran past the
// time limit on a busy machine. Together they are every pair, 116,281.
it.each([0, 1, 2, 3])('D4309 both wave lists agree with a direct count both ways up to four lines over four words, part %i of 0 to 3', part => {
  const words = ['A', 'B', 'C', 'D']
  const lists: string[][] = [[]]
  for (const list of lists) {
    if (list.length < 4) for (const word of words) lists.push([...list, word])
  }
  expect(new Set(lists.map(list => list.join(''))).size).toBe(341)
  const days = lists.map(lines => ({
    ...crews([], []), waves: [{ ...wave('w'), formations: [], intimes: lines, traffic: lines }],
  }))
  // The full product includes the reverse of each pair and equal lists.
  let pairs = 0
  lists.forEach((a, i) => i % 4 === part && lists.forEach((b, j) => {
    const { count, reordered } = directLineCount(a, b)
    const units = unitsOf(days[i], days[j], 2)
    for (const addr of ['it:2.0', 'tr:2.0']) {
      const changes = units.filter(u => u.boxes[0].addr === addr)
      const orders = changes.filter(u => u.aspect === 'order').length
      if (changes.length !== count || orders !== Number(reordered)) {
        expect({ count: changes.length, orders }, JSON.stringify({ a, b, addr }))
          .toEqual({ count, orders: Number(reordered) })
      }
    }
    pairs++
  }))
  // 86, 85, 85 and 85 first lists, each with all 341
  expect(pairs).toBe((part ? 85 : 86) * 341)
})

const lists: [string, (d: Day, who: string[]) => void][] = [
  ['a:2.0.', (d, who) => { d.allhands[0].who = who }],
  ['d:2.0.0.x', (d, who) => { d.dutywaves[0].rows[0].more = who }],
  ['g:2.0.x', (d, who) => { delete d.ground[0].src; d.ground[0].more = who }],
  ['s:2.amt.0.pax.', (d, who) => { d.sims.amt[0].pax = who }],
  ['s:2.amt.0.x', (d, who) => { d.sims.amt[0].more = who }],
]
for (const [prefix, set] of lists) {
  const cells = (...who: string[]) => {
    const d = busy()
    set(d, who)
    return d
  }
  const first = prefix + '0', second = prefix + '1', third = prefix + '2'
  it('D4165 keep the ALL in its own cell on ' + prefix, () => {
    const a = cells('all', 'all'), b = cells('', 'all')
    check(a, b, line('who', earlier(first, 'all', '')))
    check(b, a, line('who', box(first, '', 'all')))
  })
  it('D4166 replace in the same cell first on ' + prefix, () => {
    const a = cells('bane', 'slash'), b = cells('', 'pike')
    check(a, b, line('who', earlier(first, 'bane', '')), line('who', box(second, 'slash', 'pike')))
    check(b, a, line('who', box(first, '', 'bane')), line('who', box(second, 'pike', 'slash')))
  })
  it('D4166 one replacement in two different cells on ' + prefix, () => {
    const a = cells('bane', 'slash'), b = cells('', 'slash', 'pike')
    check(a, b, line('who', earlier(first, 'bane', ''), box(third, '', 'pike')))
    check(b, a, line('who', earlier(third, 'pike', ''), box(first, '', 'bane')))
  })
}

it('D4166 D4308 desk holder and extras are separate places, a move still counts once', () => {
  const a = busy(), b = busy()
  const holder = 'd:2.0.0', extra = holder + '.x0'
  const row = b.dutywaves[0].rows[0]
  row.id = 'pike'
  check(a, b, line('who', box(holder, 'holder', 'pike')))
  row.id = ''
  row.more = ['holder', 'e', 'f']
  check(a, b, line('who', box(holder, 'holder', ''), box(extra, '', 'holder')))
  row.more[0] = 'pike'
  check(a, b, line('who', box(holder, 'holder', '')), line('who', box(extra, '', 'pike')))
  row.more.shift()
  firstJet(b).p = 'holder'
  const [move] = check(a, b, line('who', box(holder, 'holder', ''), box(seat, '', 'holder')))
  expect(move).toMatchObject({ item: 'ff:2.w.wf.cs', jump: [seat], keys: ['d:2.d.da', '2.w.wf.wfa.p'] })
})

it('D4166 sim seat replacement and move, passenger out and a different extra in', () => {
  const a = busy(), b = busy()
  const row = b.sims.amt[0]
  const pilot = 's:2.amt.0.p', extra = 's:2.amt.0.x2'
  row.p = 'pike'
  check(a, b, line('who', box(pilot, 'pilot', 'pike')))
  row.p = ''
  row.more!.push('pilot')
  check(a, b, line('who', box(pilot, 'pilot', ''), box(extra, '', 'pilot')))
  a.sims.amt[0].pax = ['bane']
  row.pax = []
  row.more![2] = 'pike'
  check(a, b, line('who', earlier('s:2.amt.0.pax.0', 'bane', '')), line('who', box(extra, '', 'pike')))
})

it('D4165 an input keeps one list when the next person takes the name box', () => {
  const a = day(), b = day()
  Object.assign(b.ground[0], { who: 'slash', more: [] })
  check(a, b, line('who', earlier('g:2.0', 'bane', '')))
  check(b, a, line('who', box('g:2.0', '', 'bane')))
  delete b.ground[0].src
  // The source itself is part of the row's words. The people still share
  // one list when only one side has a source.
  const row = 'Meeting␟0␟0␟0␟␟'
  check(a, b, line('what', box('gr:2.0.prog', row + 'ginput', row)), line('who', earlier('g:2.0', 'bane', '')))
  check(b, a, line('what', box('gr:2.0.prog', row, row + 'ginput')), line('who', box('g:2.0', '', 'bane')))
})

it('D4165 a blank cell added to a list still counts', () => {
  const b = day()
  b.allhands[0].who = ['bane', 'slash', '']
  check(day(), b, order('a:2.0.L', ['bane', 'slash'], b.allhands[0].who))
})

it('D4165 a whole duty block includes both desks and their people', () => {
  const b = day()
  b.dutywaves.push(block('d'))
  whole(day(), b, /^(?:dl|dr|d):/)
})

it('D4195 four section notes reworded', () => {
  const a = day(), b = day()
  Object.assign(a, { prognotes: 'P', grndnotes: 'G', dutynotes: 'D' })
  Object.assign(b, { prognotes: 'P2', grndnotes: 'G2', dutynotes: 'D2', simnotes: 'S2' })
  check(a, b, line('what', box('pn:2', 'P', 'P2')), line('what', box('gn:2', 'G', 'G2')),
    line('what', box('dtn:2', 'D', 'D2')), line('what', box('sn:2', 'Private', 'S2')))
})

it('D4165 retyping the first note with another id adds nothing to the last edit', () => {
  const b = day()
  b.notes[0].rid = 'retyped'
  b.notes[1].t = 'Last2'
  check(day(), b, line('what', box('dn:2.1', 'Last', 'Last2')))
  check(b, day(), line('what', box('dn:2.1', 'Last2', 'Last')))
  b.notes[1].t = 'Last'
  b.notes.reverse()
  expect(unitsOf(day(), b, 2).map(u => u.aspect)).toEqual(['order'])
})

it('D4165 equal words swapped add nothing beside a real note edit', () => {
  const a = day()
  a.notes[1].t = 'First'
  a.notes.push({ rid: 'last', t: 'Last' })
  const b = structuredClone(a)
  b.notes = [b.notes[1], b.notes[0], { rid: 'last', t: 'Last2' }]
  check(a, b, line('what', box('dn:2.2', 'Last', 'Last2')))
  check(b, a, line('what', box('dn:2.2', 'Last2', 'Last')))
  b.notes[0].rid = 'new1'
  b.notes[1].rid = 'new2'
  check(a, b, line('what', box('dn:2.2', 'Last', 'Last2')))
})

it.each([true, false])('D4165 retiming past a neighbour in automatic Ground order, input = %s', input => {
  const a = busy()
  delete a.gman
  if (!input) delete a.ground[0].src
  const b = structuredClone(a)
  b.ground[0].str = '10:00'
  expect(canonicalDiff(a, b, 2)).toContainEqual({ kind: 'move', addr: 'mov:2.ground' })
  check(a, b, line('when', box('gr:2.0.str', '08:00', '10:00')))
  check(b, a, line('when', box('gr:2.0.str', '10:00', '08:00')))
  // Arranged by hand on the earlier day, the same picture: the flag is not read (D109).
  a.gman = true
  check(a, b, line('when', box('gr:2.0.str', '08:00', '10:00')))
  check(b, a, line('when', box('gr:2.0.str', '10:00', '08:00')))
})

it('D4167 Ground order still counts with unchanged starts or an independent swap beside a retiming', () => {
  const a = busy()
  a.gman = false
  a.ground.push(meeting('k'))
  const b = structuredClone(a)
  b.ground.reverse()
  check(a, b, order('mov:2.ground', ['g', 'h', 'k']))
  b.ground[2].str = '10:00'
  check(a, b, order('mov:2.ground', ['g', 'h', 'k']), line('when', box('gr:2.2.str', '08:00', '10:00')))
})

function crews(ids: string[], rows: string[][]): Day {
  return { ...day(), waves: [], ground: [], notes: [], allhands: rows.map((who, i) => ({ ...programme(ids[i]), who })) }
}

it('D109 the same person on removed and added rows makes no move', () => {
  const a = crews(['old'], [['bane']]), b = crews(['new'], [['bane']])
  for (const [from, to] of [[a, b], [b, a]]) {
    expect(unitsOf(from, to, 2).map(u => u.aspect).sort()).toEqual(['add', 'remove'])
  }
  // Force people to be compared as well, even though the two heads cover Ranger.
  a.allhands.push({ ...programme('keep'), who: ['slash'] })
  b.allhands.push({ ...programme('keep'), who: [] })
  const result = unitsOf(a, b, 2)
  expect(result.map(u => u.aspect).sort()).toEqual(['add', 'remove', 'who'])
  expect(result.find(u => u.aspect === 'who')?.boxes).toEqual([earlier('a:2.1.0', 'slash', '')])
})

it('D109 two surviving rows take priority over an added and a removed row', () => {
  const a = crews(['old', 'f', 'g'], [['all'], ['all'], []])
  const b = crews(['new', 'f', 'g'], [['all'], [], ['all']])
  const result = unitsOf(a, b, 2)
  expect(result.map(u => u.aspect).sort()).toEqual(['add', 'remove', 'who'])
  expect(result.find(u => u.aspect === 'who')?.boxes)
    .toEqual([earlier('a:2.1.0', 'all', ''), box('a:2.2.0', '', 'all')])
})

it.each(['abc', 'zba'])('D109 equal moves leave the fewest lines, then use day order, ids %s', ids => {
  const a = crews([...ids], [['all'], ['all'], []])
  const b = crews([...ids], [['bane'], [], ['all']])
  check(a, b, line('who', earlier('a:2.1.0', 'all', ''), box('a:2.2.0', '', 'all')),
    line('who', box('a:2.0.0', 'all', 'bane')))
  check(b, a, line('who', earlier('a:2.2.0', 'all', ''), box('a:2.1.0', '', 'all')),
    line('who', box('a:2.0.0', 'bane', 'all')))
  b.allhands[0].who = []
  check(a, b, line('who', earlier('a:2.0.0', 'all', ''), box('a:2.2.0', '', 'all')),
    line('who', earlier('a:2.1.0', 'all', '')))
  check(b, a, line('who', earlier('a:2.2.0', 'all', ''), box('a:2.0.0', '', 'all')),
    line('who', box('a:2.1.0', '', 'all')))
  b.allhands[0].who = ['bane']
  b.allhands[1].who = ['slash']
  check(a, b, line('who', earlier('a:2.0.0', 'all', ''), box('a:2.2.0', '', 'all')),
    line('who', box('a:2.0.0', '', 'bane')), line('who', box('a:2.1.0', 'all', 'slash')))
  check(b, a, line('who', earlier('a:2.2.0', 'all', ''), box('a:2.0.0', '', 'all')),
    line('who', earlier('a:2.0.0', 'bane', '')), line('who', box('a:2.1.0', 'slash', 'all')))
})

// Independent exhaustive search on surviving rows. Cancel stays, try every
// possible move or no move, then count unpaired people by row. These fixtures
// have no internal reorders.
function minimum(a: string[][], b: string[][]) {
  const minus = (left: string[][], right: string[][]) => left.flatMap((row, i) => {
    const same = [...right[i]]
    return row.filter(t => {
      if (!same.includes(t)) return true
      same.splice(same.indexOf(t), 1)
      return false
    }).map(token => ({ token, i }))
  })
  const off = minus(a, b), on = minus(b, a)
  let mostMoves = -1, fewest = Infinity
  const left = a.map(() => 0)
  function search(n: number, remaining: typeof on, moves: number) {
    if (n === off.length) {
      const lines = moves + left.reduce((sum, count, i) =>
        sum + Math.max(count, remaining.filter(p => p.i === i).length), 0)
      if (moves > mostMoves) { mostMoves = moves; fewest = lines }
      else if (moves === mostMoves) fewest = Math.min(fewest, lines)
      return
    }
    const { token, i } = off[n]
    left[i]++
    search(n + 1, remaining, moves)
    left[i]--
    remaining.forEach((p, j) => {
      if (p.token === token) search(n + 1, remaining.filter((_, k) => j !== k), moves + 1)
    })
  }
  search(0, on, 0)
  return fewest
}

it('D4166 matches the brute-force minimum on small days with shuffled row ids', () => {
  const choices = [[], ['all'], ['allavail'], ['all', 'allavail']]
  const days = choices.flatMap(x => choices.flatMap(y => choices.map(z => [x, y, z])))
  for (const ids of ['abc', 'cab']) {
    const fixtures = days.map(rows => crews([...ids], rows))
    days.forEach((a, i) => days.forEach((b, j) => {
      const n = minimum(a, b)
      const got = unitsOf(fixtures[i], fixtures[j], 2).length
      expect(got, JSON.stringify({ ids, a, b })).toBe(n)
    }))
  }
})

it('D4166 two kinds of placeholder competing for one replacement still leave the minimum', () => {
  const a = [[], ['allavail'], ['all'], ['allavail', 'all']]
  const b = [['all', 'allavail'], [], ['bane'], ['slash']]
  expect(minimum(a, b)).toBe(4)
  for (const ids of ['abcd', 'zyxw']) {
    const from = crews([...ids], a), to = crews([...ids], b)
    expect(unitsOf(from, to, 2)).toHaveLength(4)
    expect(unitsOf(to, from, 2)).toHaveLength(4)
  }
})

it('D4165 D4210 seeded ties across lines and several rows count the same both ways', () => {
  let state = 501
  const pick = (size: number) => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) >>> 12) % size
  for (let i = 0; i < 80; i++) {
    const sample = () => {
      const d = crews(['r', 'a', 'c', 'b'], Array.from({ length: 4 }, () =>
        Array.from({ length: 1 + pick(2) }, () => ['all', 'allavail', ''][pick(3)])))
      const words = () => Array.from({ length: 2 + pick(4) }, () => ['A', 'B', 'C'][pick(3)])
      d.waves = [{ ...wave('w'), intimes: words(), traffic: words() }]
      return d
    }
    const a = sample(), b = sample()
    expect(compareDays(a, b), 'sample ' + i).toHaveLength(compareDays(b, a).length)
  }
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
  // §2.2, written independently of the classifier and both key enumerators.
  const expected = new Map<string, { item: string, aspect: string }>()
  function put(item: string, aspect: string, ...addresses: string[]) {
    for (const addr of addresses) expected.set(addr, { item, aspect })
  }
  for (const addr of ['sn:2', 'pn:2', 'gn:2', 'dtn:2']) put(addr, 'what', addr)
  for (const list of ['wave', 'programme', 'ground', 'dutyblock', 'sim', 'formation', 'aircraft', 'duty']) {
    put('mov:2.' + list, 'order', 'mov:2.' + list)
  }
  for (const i of ['2.0', '2.1']) {
    put('dn:' + i, 'what', 'dn:' + i)
    put('wl:' + i, 'what', 'wl:' + i)
    put('wl:' + i, 'line', 'it:' + i, 'tr:' + i)
    put('dl:' + i, 'what', 'dl:' + i)
    const prog = 'ap:' + i, ground = 'gr:' + i
    put(prog + '.prog', 'what', prog + '.prog', prog + '.sub', prog + '.rmks')
    put(prog + '.prog', 'when', prog + '.str', prog + '.end')
    put(prog + '.prog', 'who', 'a:' + i + '.0', 'a:' + i + '.1')
    put(ground + '.prog', 'what', ground + '.prog', ground + '.rmks')
    put(ground + '.prog', 'when', ground + '.str', ground + '.end')
    put(ground + '.prog', 'who', 'g:' + i, 'g:' + i + '.x0')
    for (const j of [i + '.0', i + '.1']) {
      const ff = 'ff:' + j, dr = 'dr:' + j
      put(ff + '.cs', 'what', ff + '.cs', ff + '.msn', 'ar:' + j, 'fa:' + j)
      put(ff + '.cs', 'when', ff + '.br', ff + '.rl', ff + '.to', ff + '.ld', 'at:' + j, 'ft:' + j)
      put(dr + '.role', 'what', dr + '.role', dr + '.rmks')
      put(dr + '.role', 'when', dr + '.str', dr + '.end')
      put(dr + '.role', 'who', 'd:' + j, 'd:' + j + '.x0', 'd:' + j + '.x1')
      for (const k of [j + '.0', j + '.1']) {
        put(ff + '.cs', 'what', 'fr:' + k, 'st:' + k, 'aa:' + k)
        put(ff + '.cs', 'when', 'au:' + k)
        put(ff + '.cs', 'who', k + '.p', k + '.w')
      }
    }
  }
  for (const i of ['2.amt.0', '2.amt.1', '2.oft.0', '2.oft.1']) {
    const sr = 'sr:' + i, s = 's:' + i
    put(sr + '.label', 'what', sr + '.label', sr + '.rmks')
    put(sr + '.label', 'when', sr + '.str', sr + '.end')
    put(sr + '.label', 'who', s + '.x0', s + '.x1')
    if (i === '2.amt.0') put(sr + '.label', 'who', s + '.pax.0', s + '.pax.1')
    else put(sr + '.label', 'who', s + '.p', s + '.w')
  }
  expect(addresses).toEqual(new Set(expected.keys()))
  for (const [addr, value] of expected) expect(aspectOf(addr), addr).toEqual(value)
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
        expect(compareDays(a, b).map(u => u.boxes)).toEqual([[earlier(addr, token, '')]])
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
it("D4192 day's record boundary only: four signatures, clearing and signing again add no day boxes", () => {
  const signed = { ...day(), sign: { cur: 'a', sked: 'b', plan: 'c', appr: 'd' } }
  check(day(), signed)
  check(signed, day())
  check(signed, { ...day(), ...{ sign: { ...signed.sign, appr: 'e' } } })
})
it("D4195 day's record boundary only: document and LATE mark add no day boxes", () => {
  const a = day(), b = day()
  Object.assign(b.ground[0], { docId: 'file' })
  check(a, b)
  Object.assign(b.ground[0], { mod: 'now' })
  check(a, b)
})
it("D4193 D4203 day's record boundary only: calendar notes and day titles add no schedule boxes", () => {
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
