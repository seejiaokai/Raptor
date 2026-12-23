// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { ACCT, PID, moveMan, on, signInAs, useMsqWorld } from '../test-support/msq-world'
import { sansNoneWhy } from '../engine/avail'
import { PEOPLE, sansAheadDate, sansAheadFrom, sansOn } from '../engine/people'
import { rosterOf, crewOf, setWithUs } from '../engine/roster'
import { INPUTS } from '../engine/inputs'
import { UNIT } from '../engine/unitview'
import { DAYS } from '../engine/data'
import { SCHED, resetSched, dayPendingItems, signOf } from '../engine/publish'
import { enterSquadron, notify } from '../state/store'
import { afterSchedMutate } from '../state/view'
import { commitSetDayApproved } from '../state/sched-commit'
import { saveAccess } from '../state/accounts'
import { updatePersonField } from '../state/quals-write'
import { inSquadron, outcomeOf } from './engine/people'
import { getState, setShowSans, windowFor, worldUnit } from './state/store'
import { archivePerson, availableFor, postOut, restoreArchivedPerson, setWarWorldDoor, wireLeaveWarSync, withUsOn } from './sync'

useMsqWorld()
const fri = '2026-07-17', sat = '2026-07-18'
const win: [number, number] = [600, 660]
const date = (day: number) => '2026-07-' + day
const briefing = (who: string) => ({ prog: 'BRIEFING', who, str: '1600', end: '1700' })

// D327, D2328, D2329. Keep the pre-extraction calculation independent of the new reader.
// No personal clashes in this table. Every named commitment is after the event.
function previous(iso: string, named: boolean) {
  const { people, postOuts } = getState()
  return rosterOf(UNIT, iso).filter(id => {
    const p = PEOPLE[id]
    if (!p || p.special || p.pers) return false
    const row = people.find(r => r.id === id)
    const w = postOuts[id]
    const noRow = p.archived && !row
    if (p.archived) expect(!!row, id).toBe(!!w?.to)
    if (p.deleted ? iso >= String(p.deletedFrom || '') || (noRow && p.archivedOn && iso >= p.archivedOn)
      : noRow && (!p.archivedOn || iso >= p.archivedOn)) return false
    const ahead = !!w && outcomeOf(w) === 'sans' && !!w.to && iso > w.to &&
      w.poDone !== new Date(Date.parse(w.to) + 86400000).toISOString().slice(0, 10)
    const sans = sansOn(id, iso) || ahead
    if (sans && !named) return false
    const laid = w ? { ...(row || w), ...windowFor(w, true) } : row
    const flew = sans && !(p.archived && !p.archivedOn) &&
      p.sanPo?.some(([a, b]: string[]) => iso >= a! && iso < b!)
    return !laid || inSquadron(ahead ? { ...laid, to: null } : laid, iso) || !!flew
  })
}
function table() {
  for (const show of [false, true]) {
    expect(setShowSans(show)).toBe(true)
    notify()
    for (let d = 13; d <= 26; d++) {
      const iso = date(d)
      const day = { waves: [], sims: {}, dutywaves: [], allhands: [], notes: [], ground: rosterOf(UNIT, iso).map(briefing) }
      const present = withUsOn(UNIT, iso)
      const crew = rosterOf(UNIT, iso).filter(id => !PEOPLE[id].special && !PEOPLE[id].pers && present(id).ours)
      expect(crew, iso).toEqual(previous(iso, true))
      expect(availableFor(iso, win), iso).toEqual(previous(iso, false))
      expect(availableFor(iso, win, day as any), iso).toEqual(previous(iso, true))
    }
  }
}
it.each(['demo', 'archive', 'delete', 'restore', 'run', 'ahead', 'move', 'untick', 'untick and restore'])('D327 — loaded war, two weeks, %s', mode => {
  signInAs('saber')
  INPUTS.length = 0
  const id = 'rocky'
  if (mode === 'move') expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  if (mode === 'delete') expect(postOut(id, date(15), 'delete')).toBe(true)
  if (mode === 'ahead') expect(postOut(id, fri, 'sans')).toBe(true)
  if (mode === 'run' || mode.startsWith('untick')) expect(postOut(id, date(13), 'sans')).toBe(true)
  if (mode.startsWith('untick')) {
    expect(updatePersonField(id, { tick: 'san' })).toBeNull()
    on(20)
    notify()
  }
  if (mode.startsWith('untick') || mode === 'archive' || mode === 'restore') {
    expect(archivePerson(id).bad).toBeNull()
    if (mode.endsWith('restore')) expect(restoreArchivedPerson(id, date(23))).toBe(true)
    // D327. Record the existing (m) gap after a manual untick. Its correction is a separate decision.
    if (mode.startsWith('untick')) expect(availableFor(sat, win)).not.toContain(id)
  }
  table()
})
it('D2328 — the single war still drops a man from his departure', () => {
  signInAs('saber')
  INPUTS.length = 0
  setWarWorldDoor(null)
  expect(postOut('rocky', fri, 'overseas')).toBe(true)
  expect(availableFor(fri, win)).not.toContain('rocky')
  table()
})

it.each([true, false])('D2329, D44 — 149 posting with 142 loaded, named %s', named => compareViews(false, named))
it.each([true, false])('D2329, D45 — 142 posting left behind by a move, named %s', named => compareViews(true, named))
function compareViews(moved: boolean, named: boolean) {
  signInAs('saber')
  expect(saveAccess(ACCT.hunter, { grants: { u149: 'view' } })).toBeNull()
  const id = moved ? PID.ranger : PID.osprey
  if (!moved) signInAs('kestrel')
  expect(postOut(id, fri, 'sans')).toBe(true)
  if (moved) expect(moveMan(id, 'u149').ok).toBe(true)
  signInAs('kestrel')
  resetSched()
  Object.assign(DAYS[5], { waves: [], sims: {}, dutywaves: [], ground: named ? [briefing(id)] : [], notes: [],
    allhands: [{ prog: 'EVENT', str: '0800', end: '1500', who: 'ALL AVAIL' }] })
  afterSchedMutate()
  Object.assign(signOf(5), { cur: id, sked: PID.kestrel, plan: PID.kestrel, appr: PID.kestrel })
  commitSetDayApproved(5, true)
  expect(SCHED.dayOK[5]).toBeTruthy()
  const issued = JSON.stringify(SCHED.orig[5])
  const crowd = () => availableFor(sat, win, DAYS[5])
  const home = crowd()
  expect(home.includes(id)).toBe(moved || named)
  expect(sansOn(id, sat)).toBe(!moved)
  expect(dayPendingItems(5)).toEqual([])
  signInAs('hunter')
  enterSquadron('u149')
  expect([UNIT, worldUnit()]).toEqual(['u149', 'u142'])
  expect(sansAheadDate(PEOPLE[id])).toBe(moved ? fri : null)
  expect.soft(sansOn(id, sat)).toBe(!moved)
  // D2338. The words of a SANS day read his own squadron's posting too, whichever war is loaded.
  expect.soft(sansAheadFrom(PEOPLE[id], sat)).toBe(moved ? null : fri)
  expect.soft(sansNoneWhy(PEOPLE[id], sat)).toBe(moved ? 'SANS — no availability filed for today' : 'SANS from Fri 17 Jul: no availability filed')
  expect.soft(crowd()).toEqual(home)
  expect.soft(JSON.stringify(SCHED.orig[5])).toBe(issued)
  expect.soft(dayPendingItems(5)).toEqual([])
}

it('D2328 — without the war the engine keeps its entire roster', () => {
  signInAs('saber')
  expect(postOut('rocky', fri, 'overseas')).toBe(true)
  setWithUs(null)
  try {
    expect(rosterOf(UNIT, sat)).toContain('rocky')
    expect(crewOf(UNIT, sat)).toEqual(rosterOf(UNIT, sat))
  } finally { wireLeaveWarSync() }
})

it('D2328 — wiring removes only the departed person, keeping both placeholders and the ordinary roster', () => {
  signInAs('saber')
  expect(postOut('rocky', fri, 'overseas')).toBe(true)
  const roster = rosterOf(UNIT, sat)
  expect(roster).toEqual(expect.arrayContaining(['rocky', 'all', 'allavail']))
  expect(crewOf(UNIT, sat)).toEqual(roster.filter(id => id !== 'rocky'))
  expect(crewOf(UNIT, date(16))).toContain('rocky')
  expect(rosterOf(UNIT, sat)).toEqual(roster)
})
