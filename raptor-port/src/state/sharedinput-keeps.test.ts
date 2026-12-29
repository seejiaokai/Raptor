// @vitest-environment jsdom
/* EVERYONE NAMED IN A SHARED INPUT MAY CHANGE IT ([SHARED-INPUT-KEEPS], 29 Dec 26; the plan
   docs/superpowers/plans/2026-12-29-shared-input-keeps-plan.md §2, §3, §7.1 to 7.3). His rulings:
   D4760 — everyone named in it may change it for everyone, add people or take them off, delete it and give its one OIL answer, beside
           whoever filed it and an admin; a leave or a medical for several stays the admins'; nobody behind ALL AVAIL or ALL is named.
   Its readings: named is asked of the input as it stood before the change; the kinds and the members' switch bind him as they bind its
   filer, whoever filed it; where a scheduler put it and the scheduler's marks are never his; who filed it never changes by his save.
   It replaces the one it was first filed for (D4665), "adds nobody" (D763), "everyone else only takes himself out" (D4239) and D770.
   Who is told: sharedinput-keeps-bell.test.ts. The words: ui/sharedinput-keeps.test.tsx. After a reload: sharedinput-who-reload.test.ts.
   The world and the doors: test-support/shareddelete-bell-kit.ts. Ranger, Hex and Outlaw are members who sign in; Tally has no sign-in. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withThird, signInAs, mem, on } from '../test-support/msq-world'
import { ALL, AVAIL, HEX, LEAVE, OUTLAW, RANGER, SABER, TALLY, added, deleted, filed, iid, people, readers, told, the } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf } from '../engine/inputs'
import { putPerson, takePerson } from '../engine/inputown'
import { inputItemKey, oilEvidence } from '../engine/oilev'
import { HOOKS } from '../engine/hooks'
import { commitInput, draftOf, oilSignDay } from '../ui/inputedit'
import { oilPendingFor } from '../leavewar/sync'
import { toggleOilPerson } from '../ui/oilmode'
import { INPUT_FILER_NOTE, mayDeleteInput, mayEditInput } from './perms'
import { notify, writeInputs } from './store'
import { setPage } from './view'
import { globalRedo, globalUndo } from '../undo'
import { NOTICES } from './notices'

withThird()
beforeEach(() => { NOTICES.length = 0 })
// any: an input record is untyped (a verbatim port, src/engine/inputs.ts)
type Rec = any
const YES = [true, true], NO = [false, false]
const inIt = (): string[] => idsOf(the()).map(String)
const may = (who: string): boolean[] => { signInAs(who); return [mayEditInput(the()), mayDeleteInput(the())] }
const again = (who: string, over: Record<string, unknown> = {}): boolean => people(who, inIt(), over)
/* the members' switch, turned with nobody's Undo list touched */
const flip = (onNow: boolean) => { if (onNow) delete mem['sqn142_u142@memberfile']; else mem['sqn142_u142@memberfile'] = 'false' }
const SAT = '2026-07-18', DUTY = { type: 'Duty', start: SAT, title: '' }
const answer = (who: string, amt: number, list = inIt()): boolean => { signInAs(who); return commitInput(the(), draftOf(the()), list, { oil: { [SAT]: amt } }) }
/** a save made by hand that must not go: refused, and nothing of it kept */
const refused = (who: string, fn: () => void, what: string) => {
  signInAs(who)
  const was = JSON.stringify(INPUTS)
  expect(writeInputs(fn), what).toBe(false)
  expect(JSON.stringify(INPUTS), `${what}: nothing kept`).toBe(was)
}
const drop = () => { INPUTS.splice(INPUTS.indexOf(the()), 1) }

describe('everyone named in it changes it for everyone, whoever filed it (D4760)', () => {
  for (const by of ['ranger', 'saber'] as const) {
    it(`filed by ${by} for Hex, Tally and Outlaw: Hex and Outlaw each change it, add, take off and delete; it stays ${by}’s filing`, () => {
      const filer = by === 'ranger' ? RANGER : SABER
      filed(by, [HEX, TALLY, OUTLAW])
      expect([may('hex'), may('outlaw')]).toEqual([YES, YES])
      expect(again('hex', { remarks: 'by Hex', sTime: '11:00', eTime: '12:00' })).toBe(true)
      expect(again('outlaw', { start: '2026-07-22' })).toBe(true)
      expect([the().remarks, the().s, the().date, the().by]).toEqual(['by Hex', 660, 'Jul 22', filer])
      expect(people('outlaw', [HEX, OUTLAW]), 'he takes Tally off').toBe(true)
      expect(people('hex', [HEX, OUTLAW, RANGER]), 'he puts Ranger in').toBe(true)
      expect(people('hex', [...inIt(), AVAIL]), 'and ALL AVAIL').toBe(true)
      expect([inIt(), the().by]).toEqual([[HEX, OUTLAW, RANGER, AVAIL], filer])
      expect(may('ranger'), 'anyone they add may too').toEqual(YES)
      expect(deleted('outlaw')).toBe(true)
      expect(the()).toBeNull()
    })
  }
  it('a member not in it, and one behind ALL AVAIL or ALL, may not: by the door and by hand', () => {
    for (const list of [[HEX, TALLY], [AVAIL], [ALL], [HEX, AVAIL]]) {
      filed('ranger', list)
      expect(may('outlaw'), `${list}`).toEqual(NO)
      expect(again('outlaw', { remarks: 'x' })).toBe(false)
      expect(deleted('outlaw')).toBe(false)
      refused('outlaw', () => { the().remarks = 'x' }, `${list}: a word`)
      refused('outlaw', drop, `${list}: deleted`)
      refused('outlaw', () => { putPerson(the(), OUTLAW, { by: OUTLAW, at: Date.now() }) }, `${list}: himself put in`)
    }
  })
  it('the one person named beside ALL AVAIL, whoever filed it', () => {
    for (const by of ['ranger', 'saber']) {
      filed(by, [HEX, AVAIL])
      expect(may('hex'), by).toEqual(YES)
      expect(people('hex', [HEX, OUTLAW]), 'ALL AVAIL off, Outlaw in').toBe(true)
    }
  })
  it('taken off he may not, nor by hand; put back he may again', () => {
    filed('ranger', [HEX, OUTLAW])
    expect(people('saber', [OUTLAW])).toBe(true)
    expect(may('hex')).toEqual(NO)
    refused('hex', () => { the().remarks = 'gone' }, 'after he was taken off')
    refused('hex', drop, 'deleted after he was taken off')
    added('saber', [HEX])
    expect(may('hex')).toEqual(YES)
  })
  it('the last one left of several adds a man, and both keep the right', () => {
    filed('ranger', [HEX, OUTLAW])
    expect(people('hex', [OUTLAW])).toBe(true)
    expect(people('outlaw', [OUTLAW, HEX])).toBe(true)
    expect([the().by, may('outlaw'), may('hex'), may('ranger')]).toEqual([RANGER, YES, YES, YES])
  })
  it('in one of several he leaves and adds in one save; an input of one person he did not file he may not hand over', () => {
    const say = vi.mocked(HOOKS.toast)
    filed('ranger', [HEX, OUTLAW])
    expect(people('hex', [OUTLAW, TALLY])).toBe(true)
    expect([inIt(), the().by, may('hex')]).toEqual([[OUTLAW, TALLY], RANGER, NO])
    filed('ranger', [HEX]); say.mockClear()
    expect(people('hex', [OUTLAW])).toBe(false)
    expect(say.mock.calls.map(c => String(c[0]))).toEqual(['Only a scheduler can move an input to another person'])
    refused('hex', () => { takePerson(the(), HEX); putPerson(the(), OUTLAW, { by: HEX, at: Date.now() }) }, 'by hand')
  })
})

describe('what binds him, whoever filed it (D4760 reading 2; D655, D658, D1388, D760)', () => {
  it('a leave, a medical kind or SANS for several stays the admins’, before the change and after it', () => {
    filed('saber', [HEX, OUTLAW], LEAVE)
    expect(may('hex')).toEqual(NO)
    refused('hex', () => { the().remarks = 'x' }, 'a shared LL')
    refused('hex', () => { the().type = 'Meeting' }, 'a shared LL made a Meeting')
    refused('hex', drop, 'a shared LL deleted')
    filed('saber', [HEX, OUTLAW])
    for (const t of ['LL', 'OML', 'SANS Availability']) refused('hex', () => { the().type = t }, `made ${t}`)
    expect(again('hex', { remarks: 'his' }), 'the control').toBe(true)
  })
  it('the members’ switch off: he may not, also one an admin filed; he still takes himself out', () => {
    filed('saber', [HEX, OUTLAW, TALLY]); flip(false)
    expect(may('hex')).toEqual(NO)
    refused('hex', () => { the().remarks = 'x' }, 'the switch off')
    expect(people('hex', [OUTLAW, TALLY])).toBe(true)
    expect(inIt()).toEqual([OUTLAW, TALLY])
  })
  it('a scheduler’s marks and the place he set, who filed it, and who put each one in', () => {
    filed('saber', [HEX, OUTLAW], { type: 'Other', goes: 'g' })
    expect(again('saber', { goes: 'u' })).toBe(true)
    refused('hex', () => { delete the().acc; delete the().schedPlaced }, 'moved back')
    refused('hex', () => { the().cx = true }, 'cancelled')
    refused('hex', () => { the().flag = true }, 'the red box')
    refused('hex', () => { the().info = true }, 'information only')
    refused('hex', () => { the().by = HEX }, 'who filed it')
    refused('hex', () => { the().people[1].by = HEX }, 'who put Outlaw in')
    refused('hex', () => { const r = the(); r.person = HEX; delete r.people }, 'its list taken off')
    refused('hex', () => { the().people = [...the().people, { p: TALLY, by: SABER, at: Date.now(), h: 1 }] }, 'Tally put in in Saber’s name')
    expect(again('hex', { remarks: 'his' }), 'the rest is his').toBe(true)
  })
  it('an old saved mark of whom it was first filed for says nothing any more, and stands in nobody’s way (D56)', () => {
    filed('ranger', [HEX])
    expect(the().people.some((e: Rec) => 'first' in e), 'none is written').toBe(false)
    added('ranger', [OUTLAW]); signInAs('saber')
    expect(writeInputs(() => { the().people[0].first = true })).toBe(true)
    expect([may('hex'), may('outlaw')]).toEqual([YES, YES])
    expect(people('outlaw', [HEX, OUTLAW, TALLY], { remarks: 'his' })).toBe(true)
    expect(people('saber', [OUTLAW, TALLY])).toBe(true)
    expect(may('hex'), 'taken off, the mark is no right').toEqual(NO)
  })
})

describe('its one OIL answer (D4760, D762)', () => {
  it('anyone named gives and changes it; one not in it may not; an amount the day does not give is refused', () => {
    filed('saber', [HEX, OUTLAW], DUTY)
    expect(answer('hex', 0.5)).toBe(true); expect(the().oil).toEqual({ [SAT]: 0.5 })
    expect(answer('outlaw', 0)).toBe(true); expect(the().oil).toEqual({ [SAT]: 0 })
    expect(answer('ranger', 0.5)).toBe(false)
    refused('hex', () => { the().oil = { [SAT]: 1 } }, 'more than its hours give')
    refused('hex', () => { the().oil = { '2026-07-21': 0.5 } }, 'a day it does not cover')
  })
  it('the "OIL?" sign shows to everyone named; the owed question stays on its filer’s bell alone (D762 reading 3)', () => {
    on(15); filed('ranger', [HEX, OUTLAW], DUTY)
    const sign = (who: string) => { signInAs(who); return !!oilSignDay(the()) }
    const asks = (who: string, pid: string) => { signInAs(who); return oilPendingFor(pid).some(x => x.iid === iid()) }
    expect([sign('hex'), sign('outlaw'), sign('ranger')]).toEqual([true, true, true])
    expect([asks('hex', HEX), asks('outlaw', OUTLAW), asks('ranger', RANGER)]).toEqual([false, false, true])
    filed('saber', [HEX, TALLY], DUTY)
    expect([sign('hex'), sign('outlaw')]).toEqual([true, false])
  })
})

describe('Undo and Redo of a step by one named from the outset who did not file it (D4760, D148)', () => {
  const ok = (r: { ok: boolean }, what: string) => expect(r.ok, `${what}: ${JSON.stringify(r)}`).toBe(true)
  /* [what, the set-up, the step] — Outlaw is named second, so nothing here passes by any earlier right */
  const STEPS: Array<[string, () => void, () => boolean]> = [
    ['the kind changed, Meeting to Training', () => { filed('ranger', [HEX, OUTLAW]) }, () => again('outlaw', { type: 'Training' })],
    ['a person added', () => { filed('ranger', [HEX, OUTLAW]) }, () => people('outlaw', [HEX, OUTLAW, TALLY])],
    ['himself and Hex taken off, leaving Tally', () => { filed('ranger', [HEX, OUTLAW, TALLY]) }, () => people('outlaw', [TALLY])],
    ['a man Saber added taken off', () => { filed('ranger', [HEX, OUTLAW]); added('saber', [TALLY]) }, () => people('outlaw', [HEX, OUTLAW])],
    ['the input deleted', () => { filed('saber', [HEX, OUTLAW]) }, () => deleted('outlaw')],
    ['the OIL answer changed', () => { filed('ranger', [HEX, OUTLAW], DUTY); expect(answer('ranger', 0.5)).toBe(true) }, () => answer('outlaw', 0)],
  ]
  for (const [what, setUp, step] of STEPS) {
    it(`${what}: undone, redone and undone again, exactly, the bell with it`, () => {
      setUp(); NOTICES.length = 0
      const was = structuredClone(the()), shot = () => structuredClone(the())
      expect(step()).toBe(true)
      const is = shot(), bell = readers().map(p => [p, told(p)])
      ok(globalUndo(), 'Undo'); expect(shot()).toEqual(was); expect(readers()).toEqual([])
      ok(globalRedo(), 'Redo'); expect(shot()).toEqual(is); expect(readers().map(p => [p, told(p)])).toEqual(bell)
      ok(globalUndo(), 'Undo again'); expect(shot()).toEqual(was)
    })
    it(`${what}: with the members’ switch off since, neither its Undo nor its Redo goes`, () => {
      setUp(); expect(step()).toBe(true)
      const is = structuredClone(the())
      flip(false); expect(globalUndo().ok).toBe(false); expect(structuredClone(the())).toEqual(is)
      flip(true); ok(globalUndo(), 'on again')
      const was = structuredClone(the())
      flip(false); expect(globalRedo().ok).toBe(false); expect(structuredClone(the())).toEqual(was)
      flip(true)
    })
  }
  it('a scheduler’s "no OIL for this man" ends as someone named takes the man off, and stands again at the Undo', () => {
    filed('ranger', [HEX, OUTLAW, TALLY], DUTY); expect(answer('ranger', 0.5)).toBe(true)
    signInAs('saber'); setPage('editsched'); notify()
    const item = inputItemKey(String(iid())), said = () => ((oilEvidence(5).d.people || {}) as Record<string, string>)[`${TALLY}|${item}`]
    toggleOilPerson(5, TALLY, item)
    expect(said(), 'the premise: Saber’s decision stands').toBe('deny')
    expect(people('outlaw', [HEX, OUTLAW])).toBe(true); expect(said()).toBeUndefined()
    ok(globalUndo(), 'Undo'); expect([inIt(), said()]).toEqual([[HEX, OUTLAW, TALLY], 'deny'])
    ok(globalRedo(), 'Redo'); expect(said()).toBeUndefined()
    expect(people('outlaw', [HEX, OUTLAW, TALLY]), 'put back by hand, not by the Undo: a new holding').toBe(true)
    expect(said()).toBeUndefined()
  })
  it('taking only himself out: still his to undo with the switch off', () => {
    filed('ranger', [HEX, OUTLAW, TALLY]); expect(people('outlaw', [HEX, TALLY])).toBe(true)
    flip(false)
    ok(globalUndo(), 'Undo'); expect(inIt()).toEqual([HEX, OUTLAW, TALLY])
    ok(globalRedo(), 'Redo'); expect(inIt()).toEqual([HEX, TALLY])
    flip(true)
  })
})

describe('the note the server’s rules are translated from (D200; docs/data-model.md §11 word for word: perms.test.ts)', () => {
  it('says everyone named may, and nothing of whom it was first filed for (D4760)', () => {
    expect(INPUT_FILER_NOTE).toContain('D4760')
    expect(INPUT_FILER_NOTE).not.toMatch(/first filed for|firstFiledFor/i)
  })
})
