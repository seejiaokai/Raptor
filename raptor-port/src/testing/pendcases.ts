/* THE WORKED CASES FOR "N PENDING" ([DRAFT-COUNT-HANDOVER] step 2, 24 Dec 26): one act each on one fixed published day, with
   the number his rulings give once the unit function counts, worked out by hand and its ruling in the title. The number and
   the lines of today's count for the same acts were written down before the count was touched
   (testing/pendbefore.ts). Used by tests alone. */
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { clearWorld, input, land, plainDay, publishWed, setPeople, WED } from './pendworld'

const inputs = INPUTS as any[]
export const wed = (): any => DAYS[WED]
export const rec = (iid: string): any => inputs.find(r => r.iid === iid)
export function fixedDay() {
  clearWorld()
  plainDay()
  const two = { date: 'Jul 14', endDate: 'Jul 16' }          // filed over two more days: its row stands on the Tuesday
  inputs.push(input('one', ['bane'], { title: 'Dentist' }), input('many', ['pike', 'split', 'rocky'], { title: 'Safety brief', s: 720, e: 780 }),
    input('solo', ['stiff'], { title: 'Handover', s: 800, e: 860, ...two }), input('away', ['ignite', 'taipan', 'snap'], { title: 'Course work', s: 900, e: 960, ...two }),
    input('leave', ['slash', 'romeo'], { type: 'LL', allday: true, acc: '', title: '', endDate: 'Jul 16' }))
  land()
  publishWed()
}
const inNow = (iid: string): string[] => rec(iid).people.map((x: any) => x.p)
const put = (iid: string, p: string) => setPeople(rec(iid), [...inNow(iid), p])
const take = (iid: string, p: string) => setPeople(rec(iid), inNow(iid).filter(x => x !== p))
const swapFor = (iid: string, out: string, came: string) => setPeople(rec(iid), inNow(iid).map(x => x === out ? came : x))
const gone = (iid: string) => { inputs.splice(inputs.indexOf(rec(iid)), 1) }
const flight = () => wed().waves[0].formations[0]
const seat = () => flight().aircraft[0]
const row = (rid: string) => wed().ground.find((g: any) => g.rid === rid)

type Case = [name: string, on: number, act: () => void]
export const CASES: Case[] = [
  ['nothing', 0, () => {}],
  ['a slipped flight: brief, take-off and landing (D4165)', 1, () => Object.assign(flight(), { br: '07:50', to: '09:10', ld: '10:10' })],
  ['the start and end of a row (D4165)', 1, () => Object.assign(row('g1'), { str: '07:30', end: '08:30' })],
  ['the time and remark of a row (D4165)', 2, () => Object.assign(row('g1'), { str: '07:30', rmks: 'Hall B' })],
  ['the times and the mission of a flight (D4165)', 2, () => Object.assign(flight(), { to: '09:10', msn: 'ACT' })],
  ['a wave renamed and made night (D4165)', 1, () => Object.assign(wed().waves[0], { label: 'EARLY', night: true })],
  ['two in-time lines (D4197)', 2, () => { wed().waves[0].intimes = ['VL 06:10', 'RU 07:10'] }],
  ['two traffic lines (D4197)', 2, () => { wed().waves[0].traffic = ['TANKER 0930', 'HELO 1130'] }],
  ['one in-time line added (D4210)', 1, () => { wed().waves[0].intimes.push('ALL 05:00') }],
  ['one in-time line removed (D4210)', 1, () => { wed().waves[0].intimes.shift() }],
  ['the in-time lines in another order (D4293)', 1, () => { wed().waves[0].intimes.reverse() }],
  ['a wave added with two lines and a flight (D4165)', 1, () => { wed().waves.push({ rid: 'nw', label: 'NIGHT', night: true, intimes: ['BM 18:00'], traffic: ['X'],
    formations: [{ rid: 'nf', cs: 'BM', msn: '', to: '20:00', ld: '21:00', br: '', rl: '', aircraft: [{ rid: 'nj', p: 'drill', w: '', rmks: '', area: null, atime: null, opts: {} }] }] }) }],
  ['the two waves in another order (D4165)', 1, () => { wed().waves.reverse() }],
  ['the two notes in another order (D4165)', 1, () => { wed().notes.reverse() }],
  ['a note reworded and one added (D4165)', 2, () => { wed().notes[0].t = 'Bring two'; wed().notes.push({ rid: 'n9', t: 'Fog' }) }],
  ['a section note reworded (D4195)', 1, () => { wed().prognotes = 'Hall B' }],
  ['a seat replaced (D4166)', 1, () => { seat().p = 'drill' }],
  ['one replaced in a crowd (D4166)', 1, () => { wed().allhands[0].who = ['chaps', 'drill'] }],
  ['a crowd in another order (D4165)', 1, () => { wed().allhands[0].who = ['ammo', 'chaps'] }],
  ['out of one seat and someone else into another (D4308)', 2, () => { seat().p = ''; seat().w = 'drill' }],
  ['from a jet to a desk (D109)', 1, () => { seat().p = ''; wed().dutywaves[0].rows[0].id = 'glass' }],
  ['two people swapped on two jets (D109)', 2, () => { const [a, b] = flight().aircraft; a.p = b.w; b.w = 'glass' }],
  ['a row removed (D4165)', 1, () => { wed().allhands.shift() }],
  ['into a new row (D109)', 2, () => { seat().p = ''; wed().dutywaves[0].rows.push({ rid: 'nd', role: 'DESK', str: '', end: '', rmks: '', id: 'glass', more: [] }) }],
  /* inputs, whole */
  ['an input filed, its row landing (D114)', 1, () => { inputs.push(input('new', ['drill', 'wolf'])) }],
  ['a leave filed (D4165)', 1, () => { inputs.push(input('nl', ['drill'], { type: 'LL', allday: true, acc: '', title: '' })) }],
  ['an input deleted, its row going (D114)', 1, () => gone('one')],
  ['an input deleted that had no row here (D4165)', 1, () => gone('away')],
  ['an input taken off the programme (D114)', 1, () => { rec('many').acc = 'r' }],
  ['an input taken off the programme and re-timed (D114)', 1, () => { Object.assign(rec('many'), { acc: 'r', s: 730 }) }],
  ['an input moved off the day (D4165)', 1, () => { rec('one').date = 'Jul 16' }],
  ['an input put under Unavailable and re-timed (D114, D4165)', 1, () => { Object.assign(rec('many'), { acc: 'u', s: 730 }) }],
  ['an input put under Unavailable and re-timed, one person put in (D114, D4165)', 2, () => { Object.assign(rec('many'), { acc: 'u', s: 730 }); put('many', 'drill') }],
  ['an input filed for the man who was on a jet (D109)', 2, () => { inputs.push(input('new', ['glass'])); seat().p = '' }],
  /* an input's own fields */
  ['the start of an input (D4165)', 1, () => { rec('one').s = 610 }],
  ['the start of an input with no row here (D4165)', 1, () => { rec('solo').s = 810 }],
  ['the time and remark of an input (D4165)', 2, () => Object.assign(rec('one'), { s: 610, remarks: 'Bring card' })],
  ['the time and remark of an input with no row here (D4165)', 2, () => Object.assign(rec('solo'), { s: 810, remarks: 'Bring card' })],
  ['the title, remark, cancel and red box of an input (D4165)', 1, () => Object.assign(rec('one'), { title: 'Review', remarks: 'Room 4', cx: true, cxr: 'WX', flag: true })],
  ['the red box of an input alone (D760)', 1, () => { rec('one').flag = true }],
  ['the start and the red box of an input (D760, D4165)', 2, () => Object.assign(rec('one'), { s: 610, flag: true })],
  ['an input stretched: the date it prints (D189)', 1, () => { rec('solo').endDate = 'Jul 17' }],
  ['an input of this day stretched, the date on its row too (D189)', 1, () => { rec('many').endDate = 'Jul 16' }],
  ['a leave stretched (D189)', 1, () => { rec('leave').endDate = 'Jul 17' }],
  ['a leave stretched and its remark (D189, D4165)', 2, () => Object.assign(rec('leave'), { endDate: 'Jul 17', remarks: 'Las Vegas' })],
  /* an input's people, with a row and without */
  ...([['with a row', 'one', 'bane', 'many', 'pike'], ['with no row', 'solo', 'stiff', 'away', 'ignite']] as const).flatMap(([how, one, only, many, first]): Case[] => [
    [`put in, ${how} (D4165)`, 1, () => put(many, 'drill')],
    [`put in beside the only person, ${how} (D4165)`, 1, () => put(one, 'drill')],
    [`taken out, ${how} (D4165)`, 1, () => take(many, first)],
    [`two put in, ${how} (D4165)`, 2, () => { put(many, 'drill'); put(many, 'wolf') }],
    [`the only person replaced, ${how} (D4166)`, 1, () => swapFor(one, only, 'drill')],
    [`one replaced, others staying, ${how} (D4166)`, 1, () => swapFor(many, first, 'drill')],
    [`the only person replaced and the start moved, ${how} (D4166)`, 2, () => { swapFor(one, only, 'drill'); rec(one).s += 10 }],
    [`one replaced, others staying, and the start moved, ${how} (D4166)`, 2, () => { swapFor(many, first, 'drill'); rec(many).s += 10 }],
    [`one taken out and the start moved, ${how} (D4165)`, 2, () => { take(many, first); rec(many).s += 10 }],
    [`dragged from a jet, ${how} (D109)`, 1, () => { seat().p = ''; put(many, 'glass') }],
    [`dragged onto a jet, ${how} (D109)`, 1, () => { seat().w = first; take(many, first) }],
    [`dragged to another input, ${how} (D109)`, 1, () => { put(one, first); take(many, first) }],
    [`the only person swapped with one on a jet, ${how} (D109)`, 2, () => { seat().p = only; swapFor(one, only, 'glass') }],
    [`one swapped with one on a jet, others staying, ${how} (D109)`, 2, () => { seat().p = first; swapFor(many, first, 'glass') }],
    [`ALL AVAIL put in, ${how} (D755, D4165)`, 1, () => put(many, 'allavail')],
    [`taken out and put back last, ${how} (D98)`, 0, () => { take(many, first); put(many, first) }],
  ]),
  ['a person given his own part of a leave (D736)', 1, () => {
    const l = rec('leave')
    inputs.push({ ...JSON.parse(JSON.stringify(l)), iid: 'cut', person: 'romeo', people: [{ p: 'romeo' }], allday: false, s: 480, e: 720 })
    take('leave', 'romeo')
  }],
  ['a person given his own part and someone else put in (D4166)', 2, () => {
    const l = rec('leave')
    inputs.push({ ...JSON.parse(JSON.stringify(l)), iid: 'cut', person: 'romeo', people: [{ p: 'romeo' }], allday: false, s: 480, e: 720 })
    swapFor('leave', 'romeo', 'drill')
  }],
]
export function runCase(name: string) {
  fixedDay()
  CASES.find(x => x[0] === name)![2]()
  land()
}
