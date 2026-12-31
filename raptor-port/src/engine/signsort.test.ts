/* AUTO SORT AND THE FOUR SIGN-OFFS ([AMEND-SMALL-SEEN] 9, 28 Sep 26; owner D103, D4880). D103: any change that SHOWS takes the four down, and one
   that does not must not. Until D4880 the Ground Programme was always shown in time order whatever order its rows were stored in, so its Sort
   changed nothing seen and kept the four. Now it is shown as it is stored: an Auto sort that moves a line takes them down, one with nothing
   to move does not, and a start typed takes them down though no line moves. */
import { beforeEach, describe, expect, it } from 'vitest'
import { DAYS } from './data'
import { SCHED, setSign, signShown, SIGN_ROLES, signOf, setDayApproved, dayDelta } from './publish'
import { sortGround, sortProg } from './reorder'
import { ensureRowIds } from './rowids'

const DSNAP = JSON.stringify(DAYS)
const WHO: Record<string, string> = { cur: 'ignite', sked: 'bane', plan: 'stiff', appr: 'pump' }
const D = 4                                    // Friday — never published in the seed
beforeEach(() => {
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.dayOK = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.orig = {}; SCHED.cur = {}
})
const signAll = () => SIGN_ROLES.forEach((r: any) => setSign(D, r[0], WHO[r[0]]))
const shown = () => SIGN_ROLES.map((r: any) => signShown(D)[r[0]])
const allSigned = () => shown().every((w: string, i: number) => w === WHO[SIGN_ROLES[i][0]])
/* a list out of time order: 10:00 above 08:00, and shown so */
function outOfOrder(extra: any[] = []) {
  DAYS[D].ground = [
    { prog: 'LATE ROW', str: '10:00', end: '11:00', who: '', rmks: '' },
    { prog: 'EARLY ROW', str: '08:00', end: '09:00', who: '', rmks: '' },
    ...extra,
  ]
  ensureRowIds(DAYS)
}

describe('Auto sort on a ground programme out of time order', () => {
  it('moves lines he sees, so it takes the four down; pressed again it moves nothing, and keeps them', () => {
    outOfOrder([{ prog: 'NO TIME', str: '', end: '', who: '', rmks: '' }, { prog: 'TIE', str: '08:00', end: '08:30', who: '', rmks: '' }])
    signAll()
    expect(allSigned(), 'signed').toBe(true)
    expect(sortGround(D)).toBeTruthy()
    expect(DAYS[D].ground.map((r: any) => r.prog)).toEqual(['EARLY ROW', 'TIE', 'LATE ROW', 'NO TIME'])
    expect(allSigned(), 'sign again').toBe(false)
    signAll()
    expect(sortGround(D), 'in order already').toBeFalsy()
    expect(shown(), 'the four still stand').toEqual(SIGN_ROLES.map((r: any) => WHO[r[0]]))
  })
})

describe('what takes them down: a change he can see', () => {
  it('a dragged line clears them; putting it back restores them', () => {
    outOfOrder(); sortGround(D)
    signAll()
    DAYS[D].ground.reverse()
    expect(allSigned(), 'another order on screen clears the four').toBe(false)
    DAYS[D].ground.reverse()
    expect(allSigned(), 'put back exactly: they come back').toBe(true)
  })
  it('a start typed clears them, though the line stays where it is', () => {
    outOfOrder(); signAll()
    DAYS[D].ground[0].str = '07:00'
    expect(allSigned()).toBe(false)
  })
  it('the Common Programme is shown in STORED order, so its Sort IS a change on screen — it clears them', () => {
    DAYS[D].allhands = [
      { prog: 'LATER', str: '15:00', end: '16:00', who: [] },
      { prog: 'EARLIER', str: '09:00', end: '10:00', who: [] },
    ]
    ensureRowIds(DAYS)
    signAll()
    expect(allSigned()).toBe(true)
    expect(sortProg(D)).toBeTruthy()
    expect(allSigned(), 'the programme re-ordered on screen — sign again').toBe(false)
  })
})

/* On a published day with changes waiting the signature also binds the pending comparison (D103, `pd`), which names a ground row by its id. */
describe('Sort on a PUBLISHED day with ground rows waiting to go out', () => {
  const P = 1                                   // Tuesday
  const signP = () => SIGN_ROLES.forEach((r: any) => setSign(P, r[0], WHO[r[0]]))
  const shownP = () => SIGN_ROLES.map((r: any) => signShown(P)[r[0]])
  const heldP = () => shownP().every((w: string, i: number) => w === WHO[SIGN_ROLES[i][0]])
  const publishP = () => { ensureRowIds(DAYS); const g = signOf(P); Object.assign(g, WHO); setDayApproved(P, true) }
  it('two rows added in the wrong order: the count holds, and the four fall, for the two change places on screen (D4880)', () => {
    publishP()
    DAYS[P].ground.push({ prog: 'SF LATE ROW', str: '10:00', end: '', who: '', rmks: '' })
    DAYS[P].ground.push({ prog: 'SF EARLY ROW', str: '08:00', end: '', who: '', rmks: '' })
    ensureRowIds(DAYS)
    const pending = dayDelta(P).length
    signP()
    expect(heldP(), 'signed over the two waiting rows').toBe(true)
    expect(sortGround(P)).toBeTruthy()
    expect(dayDelta(P).length, 'the count holds').toBe(pending)
    expect(heldP(), 'sign again').toBe(false)
  })
  it('…and in the right order: Auto sort moves nothing and keeps the four', () => {
    publishP(); sortGround(P); publishP()
    DAYS[P].ground.push({ prog: 'SF LAST ROW', str: '23:30', end: '', who: '', rmks: '' }); ensureRowIds(DAYS)
    sortGround(P); signP(); sortGround(P)
    expect(heldP()).toBe(true)
  })
  it('THE CONTROL — a change made after signing still clears them', () => {
    publishP()
    DAYS[P].ground.push({ prog: 'SF ROW', str: '10:00', end: '', who: '', rmks: '' }); ensureRowIds(DAYS)
    signP()
    DAYS[P].ground[DAYS[P].ground.length - 1].prog = 'SF ROW RENAMED'
    expect(heldP()).toBe(false)
  })
})
