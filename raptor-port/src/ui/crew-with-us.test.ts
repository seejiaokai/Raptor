// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, PID, SIGN, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accountByName, addPersonAndAccount, signIn, updateAccount } from '../state/accounts'
import { notify, switchUnit, loadWeek, enterSquadron } from '../state/store'
import { setGrant } from '../state/units'
import '../state/sign-more'
import { isScheduler } from '../engine/people'
import { setWithUs } from '../engine/roster'
import { commandStream } from '../command'
import { getState, setPostIn, setPostOut, worldUnit } from '../leavewar/state/store'
import { availableFor, dayFacts, postOut, postingHeldNote, runPoOutcomes, archivePerson, restoreArchivedPerson, undoPostOut, withUsOn } from '../leavewar/sync'

import { updatePersonField } from '../state/quals-write'
import { armSlot, disarmSlot, afterSchedMutate } from '../state/view'
import { withFaceAttrs, rosterIds, rosterShown } from '../engine/faceattrs'
import { commitSetDayApproved } from '../state/sched-commit'
import { DAYS } from '../engine/data'
import { dayIso } from '../engine/verid'
import { CURWEEK } from '../engine/waves'
import { availByWave } from '../engine/avail'
import { OILLIST, setOilList } from './pops'
import { INPUTS } from '../engine/inputs'
import { draftOf, commitInput } from './inputedit'
import { holdSave, holdLater, holdStands, signPick } from './oilsign'
import { SCHED, SIGN_ROLES, resetSched, signOf, signShown, signPeople, dayPendingItems } from '../engine/publish'
import { paletteHTML } from '../ui/palette-html'

useMsqWorld()

it('D4280 — a held posting takes him out while sign-in stays open', () => {
  const today = '2026-07-15'
  // Kestrel hands over to Osprey, who is then the last admin for the second case.
  for (const [who, outcome] of [['kestrel', 'overseas'], ['osprey', 'delete']] as const) {
    const pid = PID[who]
    const [name, pass] = SIGN[who]
    signInAs(who)
    expect(worldUnit()).toBe('u149')
    const status = () => ({
      canSignIn: signIn(name, pass).kind === 'ok',
      pilots: dayFacts(today).availP,
      included: availableFor(today, [600, 660]).includes(pid),
      done: getState().postOuts[pid]?.poDone,
    })
    // D4280. Remove other assignments so only the posting can take him out of the free list.
    const empty = { ...DAYS[2], waves: [], ground: [], allhands: [], dutywaves: [], sims: {}, notes: [] }
    expect(availByWave(empty).anyWave).toContain(pid)
    const crew = () => {
      expect.soft(puck(pid, 2), 'crew').toBe(false)
      expect.soft(signPeople(false, null, 2), 'CUR CK').not.toContain(pid)
      expect.soft(availByWave(empty).anyWave, 'free all day').not.toContain(pid)
    }
    const before = status()
    expect(before).toMatchObject({ canSignIn: true, included: true })
    expect(before.pilots).toBeGreaterThan(0)
    // A self-delete is refused. The master admin sets this one in 149.
    if (outcome === 'delete') {
      signInAs('saber')
      switchUnit('u149')
      expect(worldUnit()).toBe('u149')
    }
    expect(postOut(pid, today, outcome)).toBe(true)
    for (const step of ['held', 'signed in again']) {
      if (step === 'signed in again') signInAs(who)
      expect(postingHeldNote(pid)).toMatch(/last admin/)
      const held = status()
      expect.soft(held.pilots, outcome + ' ' + step + ' — available pilots').toBe(before.pilots! - 1)
      expect.soft(held, outcome + ' ' + step).toEqual({ ...before, pilots: before.pilots! - 1, included: false })
      crew()
    }
    const completed = () => commandStream().filter(c => c.type === 'lw.postoutRun' && c.changes.length > 0).length
    const runs = completed()
    if (who === 'kestrel') expect(updateAccount(ACCT.osprey, { role: 'admin' })).toBeNull()
    else expect(addPersonAndAccount('wren', { cs: 'Wren', ini: 'WR', seat: 'FCP', cat: 'C' }, 'admin', '2026-07-20')).toBeNull()
    notify()
    runPoOutcomes()
    signInAs(who === 'kestrel' ? 'osprey' : 'wren')
    expect(accountByName(name)?.on).toBeFalsy()
    const after = status()
    crew()
    expect.soft(after).toMatchObject({ canSignIn: false, included: false, pilots: before.pilots! - 1 })
    expect(postingHeldNote(pid)).toBeNull()
    runPoOutcomes()
    expect(status()).toEqual(after)
    expect(completed() - runs, 'posting runs exactly once').toBe(1)
  }
})


it('D308 D2328 D2243 D4281 — live crew, availability and fresh CUR CK choices start on the joining day', () => {
  signInAs('saber')
  const join = '2026-07-17'
  const add = (cs: string, ini: string, date = join) => {
    const name = cs.toLowerCase()
    expect(addPersonAndAccount(name, { cs, ini, seat: 'FCP', cat: 'C' }, 'main', date)).toBeNull()
    return accountByName(name)!.pid!
  }
  const ordinary = add('Lark', 'LK')
  const restored = add('Wren', 'WR', '2026-07-01')
  expect(archivePerson(restored).bad).toBeNull()
  expect(restoreArchivedPerson(restored, join)).toBe(true)
  const sans = add('Swift', 'SW')
  expect(updatePersonField(sans, { tick: 'san' })).toBeNull()

  for (const di of [3, 4]) {
    const iso = dayIso(String(CURWEEK), di)
    expect(iso).toBe(di === 3 ? '2026-07-16' : join)
    const joined = iso === join
    const free = availByWave(DAYS[di]).anyWave
    const choices = signPeople(false, null, di)
    // SANS must also be planned that day to count in ALL AVAIL. Name him outside the briefing.
    const planned = { ...DAYS[di], ground: [{ prog: 'BRIEFING', who: sans, str: '1600', end: '1700' }] }
    const crowd = availableFor(iso, [600, 660], planned)
    const lists = [['Edit Schedule', {}], ['Board', { head: false }]] as const
    const crewLists = lists.map(([place, opts]) => {
      const crew = document.createElement('div')
      crew.innerHTML = paletteHTML(di, opts)
      return { place, crew }
    })
    for (const [kind, id] of Object.entries({ ordinary, restored, sans })) {
      const label = kind + ' pilot on ' + iso
      expect.soft(choices.includes(id), label + ' — CUR CK').toBe(joined)
      expect.soft(free.includes(id), label + ' — Available all day').toBe(joined)
      expect.soft(crowd.includes(id), label + ' — ALL AVAIL').toBe(joined)
      for (const { place, crew } of crewLists) {
        expect.soft(!!crew.querySelector(`.rpuck[data-person="${id}"]`), label + ' — ' + place).toBe(joined)
      }
    }
  }
})

const fri = '2026-07-17'
const sat = '2026-07-18'
const puck = (id: string, di: number) => paletteHTML(di).includes('data-person="' + id + '"')
it('D2328 — an armed seat, Personnel and the following week follow the joining day', () => {
  signInAs('saber')
  expect(addPersonAndAccount('wren', { cs: 'Wren', ini: 'WR', seat: 'GND', cat: '' }, 'main', fri)).toBeNull()
  const id = accountByName('wren')!.pid!
  armSlot('d:2.0.0')
  try {
    expect.soft(puck(id, 2)).toBe(false)
    expect(puck(id, 4)).toBe(true)
  } finally { disarmSlot() }
  expect(availableFor(fri, [600, 660])).not.toContain(id)
  expect(rosterIds(fri)).not.toContain(id)
  expect(addPersonAndAccount('lark', { cs: 'Lark', ini: 'LK', seat: 'FCP', cat: 'C' }, 'main', '2026-07-21')).toBeNull()
  const pilot = accountByName('lark')!.pid!
  // The two lists above leave out all ground crew, Wren on any day. Only aircrew show that they follow the joining day.
  for (const [iso, has] of [['2026-07-20', false], ['2026-07-21', true]] as const) {
    expect(availableFor(iso, [600, 660]).includes(pilot), 'free list ' + iso).toBe(has)
    expect(rosterIds(iso).includes(pilot), 'day roster ' + iso).toBe(has)
  }
  loadWeek('20/07/2026')
  try {
    expect.soft(puck(pilot, 0)).toBe(false)
    expect(puck(pilot, 1)).toBe(true)
    expect(signPeople(false, null, 1)).toContain(pilot)
  } finally { loadWeek('13/07/2026') }
})
it.each(['overseas', 'delete', 'none'] as const)('D4280 — changing and undoing a future %s posting', outcome => {
  signInAs('saber')
  const id = 'rocky'
  const days = () => [3, 4, 5].map(di => puck(id, di))
  // D3164. Only old practice data can have no outcome. Keep the live refusal and load that saved shape.
  if (outcome === 'none') expect(postOut(id, fri, outcome)).toBe(false)
  const post = outcome === 'none' ? setPostOut : postOut
  expect(post(id, fri, outcome)).toBe(true)
  expect.soft(days()).toEqual([true, false, false])
  expect(post(id, sat, outcome)).toBe(true)
  expect.soft(days()).toEqual([true, true, false])
  expect(undoPostOut(id)).toBe(true)
  expect(days()).toEqual([true, true, true])
})

// D4281. Read each box with its own Scheduler requirement, including the own-only CUR CK.
function offers(id: string, di: number, scheduler: boolean, cur: boolean) {
  expect(SIGN_ROLES.map(r => r[0])).toEqual(['cur', 'sked', 'plan', 'appr'])
  for (const [role, label, tick] of SIGN_ROLES) {
    expect.soft(signPeople(tick, undefined, di).includes(id), label + ' on ' + di).toBe(role === 'cur' ? cur : scheduler)
  }
}

it('D4281 — Saber leaves 142 on Friday and cannot sign for either squadron from then', () => {
  signInAs('saber')
  expect(isScheduler(PID.saber)).toBe(true)
  expect(postOut(PID.saber, fri, 'overseas')).toBe(true)
  for (const unit of ['u142', 'u149']) {
    enterSquadron(unit)
    expect(worldUnit()).toBe(unit)
    offers(PID.saber, 3, true, unit === 'u142')
    offers(PID.saber, 5, false, false)
  }
  // D4281. The engine alone has no posting reader and keeps the old choices.
  setWithUs(null)
  try { offers(PID.saber, 5, true, false) } finally { setWithUs(withUsOn) }
})

it('D4280, D4281 — a last admin whose posting still waits is no longer offered', () => {
  signInAs('saber')
  expect(updateAccount(ACCT.hunter, { on: false })).toBeNull()
  expect(postOut(PID.saber, '2026-07-14', 'overseas')).toBe(true)
  expect(postingHeldNote(PID.saber)).toMatch(/last admin/)
  offers(PID.saber, 2, false, false)
  enterSquadron('u149')
  offers(PID.saber, 0, true, false)
  offers(PID.saber, 2, false, false)
})

it('D4281 — 149 offers a master admin only from his post-in to 142', () => {
  signInAs('saber')
  expect(setPostIn(PID.saber, fri)).toBe(true)
  notify()
  enterSquadron('u149')
  offers(PID.saber, 3, false, false)
  offers(PID.saber, 4, true, false)
})

it('D4281 — Hunter keeps Plan of 149 but cannot sign after leaving 142', () => {
  signInAs('saber')
  expect(setGrant(ACCT.hunter, 'u149', 'admin', PID.hunter).ok).toBe(true)
  if (!isScheduler(PID.hunter)) expect(updatePersonField(PID.hunter, { tick: 'sched' })).toBeNull()
  expect(postOut(PID.hunter, fri, 'overseas')).toBe(true)
  enterSquadron('u149')
  offers(PID.hunter, 3, true, false)
  offers(PID.hunter, 5, false, false)
})

it('D4281 — a posting as SANS keeps him on both schedules for Saturday', () => {
  signInAs('saber')
  expect(postOut(PID.saber, fri, 'sans')).toBe(true)
  offers(PID.saber, 5, true, true)
  enterSquadron('u149')
  offers(PID.saber, 5, true, false)
})

function saturday149() {
  signInAs('saber')
  enterSquadron('u149')
  resetSched()
  Object.assign(DAYS[5], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
  afterSchedMutate()
  offers(PID.saber, 5, true, false)
}

function leave142() {
  enterSquadron('u142')
  expect(postOut(PID.saber, fri, 'overseas')).toBe(true)
  enterSquadron('u149')
}

it('D4281 — a signature already given on 149 stays shown and offered after departure', () => {
  saturday149()
  for (const role of ['sked', 'plan', 'appr']) expect(signPick(5, role, PID.saber)).toBe('signed')
  leave142()
  offers(PID.saber, 5, false, false)
  for (const role of ['sked', 'plan', 'appr']) {
    expect(signShown(5)[role]).toBe(PID.saber)
    expect(signPeople(true, signShown(5)[role], 5)).toContain(PID.saber)
  }
})

it.each(['sked', 'plan', 'appr'])('D4281 — a held %s on 149 cannot sign after departure', role => {
  for (const press of ['Save', 'Later']) {
    saturday149()
    const title = 'Saturday duty ' + press
    const d = draftOf({ person: PID.osprey, type: 'Duty', title, date: 'Jul 18', yr: 2026, allday: true, remarks: '' })
    expect(commitInput(null, d, [PID.osprey])).toBe(true)
    const iid = INPUTS.find(r => r.title === title)!.iid
    expect(signPick(5, role, PID.saber)).toBe('held')
    const hold = OILLIST!.hold!
    expect(holdStands(hold, sat, 'u149')).toBe(true)
    leave142()
    expect(OILLIST?.hold).toEqual(hold)
    expect.soft(holdStands(hold, sat, 'u149')).toBe(false)
    if (press === 'Save') expect(holdSave(hold, sat, 'u149', { [iid]: 'y' })).toBe(true)
    else holdLater(hold, sat, 'u149')
    expect(INPUTS.find(r => r.iid === iid)?.oil?.[sat]).toBe(press === 'Save' ? 1 : undefined)
    expect.soft(signOf(5)[role] || '', press).toBe('')
    setOilList(null)
    enterSquadron('u142')
    expect(undoPostOut(PID.saber)).toBe(true)
  }
})

function publish(di: number, all: boolean) {
  signInAs('saber')
  resetSched()
  Object.assign(DAYS[di], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [],
    allhands: all ? [{ prog: 'EVENT', str: '0800', end: '1500', who: 'ALL AVAIL' }] : [] })
  afterSchedMutate()
  Object.assign(signOf(di), { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' })
  commitSetDayApproved(di, true)
  expect(SCHED.dayOK[di]).toBeTruthy()
  expect(dayPendingItems(di)).toEqual([])
  return SCHED.orig[di]
}

it('D44, D45 — the live list changes alone and the issued list stays frozen', () => {
  const face = publish(5, false)
  const saved = JSON.stringify(face)
  expect(postOut('rocky', fri, 'overseas')).toBe(true)
  expect(rosterIds(sat)).not.toContain('rocky')
  expect(withFaceAttrs(face, () => rosterShown(sat))).toContain('rocky')
  expect(dayPendingItems(5)).toEqual([])
  expect(JSON.stringify(SCHED.orig[5])).toBe(saved)
})
it('D327 — archiving after an issued event keeps the original crowd', () => {
  const face = publish(1, true)
  const saved = JSON.stringify(face)
  const crowd = () => availableFor('2026-07-14', [600, 660], DAYS[1])
  const before = crowd()
  expect(before).toContain('rocky')
  expect(archivePerson('rocky').bad).toBeNull()
  expect(crowd()).toEqual(before)
  expect(dayPendingItems(1)).toEqual([])
  expect(JSON.stringify(SCHED.orig[1])).toBe(saved)
})
it('D45 — an actual change to a future crowd still reads pending', () => {
  const saved = JSON.stringify(publish(5, true))
  expect(availableFor(sat, [600, 660], DAYS[5])).toContain('rocky')
  expect(postOut('rocky', fri, 'overseas')).toBe(true)
  expect(availableFor(sat, [600, 660], DAYS[5])).not.toContain('rocky')
  expect(dayPendingItems(5).length).toBeGreaterThan(0)
  expect(JSON.stringify(SCHED.orig[5])).toBe(saved)
})

it('D4281 — an existing signature remains on an otherwise unchanged day', () => {
  signInAs('saber')
  resetSched()
  Object.assign(DAYS[4], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
  afterSchedMutate()
  expect(signPick(4, 'cur', 'rocky')).toBe('signed')
  expect(postOut('rocky', fri, 'overseas')).toBe(true)
  expect(signPeople(false, undefined, 4)).not.toContain('rocky')
  expect(signPeople(false, 'rocky', 4)).toContain('rocky')
  expect(signShown(4).cur).toBe('rocky')
})

it.each(['Save', 'Later'])('D4281 — moving his departure behind the list drops the held name on %s', press => {
  signInAs('saber')
  resetSched()
  Object.assign(DAYS[5], { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] })
  afterSchedMutate()
  const d = draftOf({ person: 'ammo', type: 'Duty', title: 'Late duty', date: 'Jul 18', yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, ['ammo'])).toBe(true)
  const iid = INPUTS.find(r => r.title === 'Late duty')!.iid
  expect(postOut('rocky', '2026-07-20', 'overseas')).toBe(true)
  expect(signPick(5, 'cur', 'rocky')).toBe('held')
  const hold = OILLIST!.hold!
  expect(holdStands(hold, sat, 'u142')).toBe(true)
  expect(postOut('rocky', fri, 'overseas')).toBe(true)
  expect.soft(holdStands(hold, sat, 'u142')).toBe(false)
  if (press === 'Save') expect(holdSave(hold, sat, 'u142', { [iid]: 'y' })).toBe(true)
  else holdLater(hold, sat, 'u142')
  expect(INPUTS.find(r => r.iid === iid)?.oil?.[sat]).toBe(press === 'Save' ? 1 : undefined)
  expect(signOf(5).cur || '').toBe('')
  setOilList(null)
})
