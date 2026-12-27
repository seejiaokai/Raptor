// @vitest-environment jsdom
/* EVERY SENTENCE OF THE UNDO AND REDO NOTES, AS HE APPROVED IT (his D4611, D4614; the drawings and the table of 27 Dec 26; the words:
   docs/superpowers/briefs/2026-12-27-undo-notes-words.md), met through the doors he presses and compared whole. A red line here is a changed wording: it goes to him first.
   World: Saber, master admin of 142; Hunter, 142's admin with Plan of 149; Ranger, 142's member with View of 149; Kestrel, 149's admin; Osprey, 149's member. */
import { describe, expect, it } from 'vitest'
import { pastMidnight, withThird } from '../test-support/msq-world'
import { ACCT, PID, accountById, addAccount, addUnit, call, cs, done, give, linkablePeople, moveUnit, name, note, ok, places, rawEnter, redo, role, same, saveAccess, setPlace, start, undo, undoState, updateAccount } from '../test-support/undo-access-kit'
import { act } from '../test-support/by-whom'
import { archivePerson, postOut } from '../leavewar/sync'
import { endedNote, type EndedNote, type NoteThing } from '../undo/notes'
import { commandStream } from '../command'
import { ACCOUNTS_LIST, accountOfPid, addPersonAndAccount } from './accounts'
import { unitRows } from './units'
import { deletePerson } from './person-delete'
withThird()

const CANT = 'Can’t undo that, because you’ve changed access on 149 since.', REDO = 'Can’t redo that, because you’ve changed access on 149 since.'
const USERS = 'Change it back on Admin → Users.', R_USERS = 'Change it on Admin → Users.', SQNS = 'Change it back on Admin → Squadrons.', R_SQNS = 'Change it on Admin → Squadrons.'
const TZ = 'Asia/Singapore', placeNamed = (n: string) => places().find(p => p.name === n)!
/* an access change on 149 (a new name each time: one he has already would save nothing), and back on 142 */
let k = 0
const other = () => name(ACCT.osprey, 'osprey' + ++k)
const on149 = (also: () => unknown = other) => { rawEnter('u149'); also(); rawEnter('u142') }
const grey = () => undoState().undoWhy, greyRedo = () => undoState().redoWhy
/* his change alone on 142, then the later one; what the grey Undo says */
const undoSays = (change: () => unknown, later?: () => unknown, before: () => unknown = () => {}) => { start(); before(); start(); change(); on149(later); return grey() }
/* the same, undone first; what the grey Redo says */
const redoSays = (change: () => unknown, later?: () => unknown, before: () => unknown = () => {}) => { start(); before(); start(); change(); same(undo(), 'goes'); on149(later); return greyRedo() }
const both = (more: () => unknown) => () => { other(); more() }

describe('the drawings', () => {
  it('1: a role, pressed; the older day note is the next press', () => {
    start(); note(0, 'N'); role(ACCT.ranger, 'admin'); on149()
    same(undo(), `${CANT} Ranger’s role is still Admin. ${USERS} Press Undo again for your older change: a day note.`)
  })
  it('2: a squadron’s place, after a man of 149 was archived there; the arrow is grey', () => {
    const home = places()[0]!.name
    same(undoSays(() => done(moveUnit('u142', placeNamed('East base').id)), () => expect(archivePerson(PID.osprey).bad).toBeNull(), () => done(setPlace({ name: 'East base', tz: TZ }))),
      `Can’t undo that, because you’ve changed the roster on 149 since. 142’s place is still set to East base, not ${home}. ${SQNS}`)
  })
  it('3: an added squadron', () => { same(undoSays(() => done(addUnit('151', 'p1', ACCT.kestrel))), `${CANT} 151 is still set up, and can’t be removed now.`) })
  it('4: a Redo, pressed; the newer day note is the next press', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); start(); give(ACCT.ranger, 'u149', 'view'); note(0, 'N'); same([undo(), undo()], ['goes', 'goes']); on149()
    same(redo(), `${REDO} Ranger still has no View of 149. ${R_USERS} Press Redo again for your newer change: a day note.`)
  })
  it('5: a callsign someone else now has', () => {
    start(); call(PID.ranger, 'Rocket'); ok(addPersonAndAccount('newman', { cs: 'Ranger', ini: 'NM', seat: 'FCP', cat: 'C' } as any, 'main'))
    same([undo(), undo()], Array(2).fill('Ranger is taken on the roster now, so this can’t be undone.'))
  })
  it('1a, 1b and 1c of 26 Dec 26, word for word', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); start(); note(0, 'N'); give(ACCT.ranger, 'u149', 'view'); on149()
    same(undo(), `${CANT} Ranger still has View of 149. ${USERS} Press Undo again for your older change: a day note.`)
    start(); give(ACCT.hunter, 'u149', 'none'); start(); note(0, 'M'); give(ACCT.hunter, 'u149', 'plan'); on149(() => give(ACCT.hunter, 'u149', 'none'))
    same(undo(), 'Already undone. Hunter no longer has Plan of 149. Press Undo again for your older change: a day note.')
    same(undoSays(() => give(ACCT.hunter, 'u149', 'plan'), () => give(ACCT.hunter, 'u149', 'none'), () => give(ACCT.hunter, 'u149', 'none')), 'Already undone. Hunter no longer has Plan of 149.')
  })
})

describe('the later change, by what it was', () => {
  const says = (later: () => unknown) => String(undoSays(() => name(ACCT.ranger, 'r1'), later)).replace(/ since\..*/, '')
  it.each<[string, () => unknown]>([
    ['added a squadron', () => done(addUnit('152', 'p1', ACCT.kestrel))],
    ['changed a place', () => done(moveUnit('u149', { name: 'West base', tz: TZ }))],
    ['changed a place', () => done(setPlace({ id: 'p1', name: 'Alpha', tz: places()[0]!.tz }))],
    ['changed the roster', () => call(PID.osprey, 'Ozzy')],
    ['changed the roster', () => expect(archivePerson(PID.osprey).bad).toBeNull()],
    ['changed the roster', () => expect(postOut(PID.osprey, '2026-08-20', 'overseas')).toBe(true)],
    ['changed the roster', () => expect(deletePerson(PID.osprey)).toBeNull()],
    ['changed the roster', () => ok(addPersonAndAccount('newman', { cs: 'Nova', ini: 'NM', seat: 'FCP', cat: 'C' } as any, 'main'))],
    ['changed access', () => role(ACCT.osprey, 'admin')],
  ])('%s', (words, later) => { same(says(later), `Can’t undo that, because you’ve ${words} on 149`) })
  it('the same words once he has undone that later change', () => { same(says(() => { name(ACCT.osprey, 'x1'); same(undo(), 'goes') }), 'Can’t undo that, because you’ve changed access on 149') })
})

describe('View or Plan', () => {
  it('Undo', () => {
    same(undoSays(() => give(ACCT.ranger, 'u149', 'none')), `${CANT} Ranger still has no View of 149. ${USERS}`)
    same(undoSays(() => give(ACCT.ranger, 'u149', 'none'), () => give(ACCT.ranger, 'u149', 'view'), () => give(ACCT.ranger, 'u149', 'view')), 'Already undone. Ranger has View of 149 now.')
    same(undoSays(() => give(ACCT.hunter, 'u149', 'view')), `${CANT} Hunter still has only View of 149. ${USERS}`)
    same(undoSays(() => give(ACCT.hunter, 'u149', 'plan'), undefined, () => give(ACCT.hunter, 'u149', 'view')), `${CANT} Hunter still has Plan of 149. ${USERS}`)
    same(undoSays(() => give(ACCT.hunter, 'u149', 'plan'), () => give(ACCT.hunter, 'u149', 'view'), () => give(ACCT.hunter, 'u149', 'view')), 'Already undone. Hunter has only View of 149 now.')
    same(undoSays(() => give(ACCT.hunter, 'u149', 'view'), () => give(ACCT.hunter, 'u149', 'plan'), () => give(ACCT.hunter, 'u149', 'plan')), 'Already undone. Hunter has Plan of 149 now.')
    same(undoSays(() => give(ACCT.hunter, 'u149', 'view'), () => give(ACCT.hunter, 'u149', 'none'), () => give(ACCT.hunter, 'u149', 'plan')), `${CANT} Hunter no longer has View or Plan of 149.`)
  })
  it('Redo', () => {
    same(redoSays(() => give(ACCT.ranger, 'u149', 'none')), `${REDO} Ranger still has View of 149. ${R_USERS}`)
    same(redoSays(() => give(ACCT.ranger, 'u149', 'none'), () => give(ACCT.ranger, 'u149', 'none')), 'Already redone. Ranger no longer has View of 149.')
  })
  it('he has been made a master admin since', () => {
    same(undoSays(() => give(ACCT.hunter, 'u149', 'view'), () => { rawEnter('u149'); ok(saveAccess(ACCT.hunter, { role: 'admin', master: true })) }), `${CANT} Hunter is a master admin now, with full access.`)
  })
})

describe('a role, a sign-in, a sign-in name', () => {
  const off = (a: string) => ok(updateAccount(a, { on: false })), on = (a: string) => ok(updateAccount(a, { on: true }))
  const master = () => ok(saveAccess(ACCT.ranger, { role: 'admin', master: true }))
  it('a role, master admin included', () => {
    same(undoSays(() => role(ACCT.ranger, 'admin'), both(() => role(ACCT.ranger, 'main'))), 'Already undone. Ranger’s role is Member now.')
    same(redoSays(() => role(ACCT.ranger, 'admin')), `${REDO} Ranger’s role is still Member. ${R_USERS}`)
    /* (his Views go with it: more than one thing) */
    same(undoSays(master), `${CANT} Check Ranger’s sign-in, role, View and Plan on Admin → Users.`)
  })
  it('a sign-in suspended or enabled', () => {
    same(undoSays(() => off(ACCT.ranger)), `${CANT} Ranger’s sign-in is still suspended. ${USERS}`)
    same(undoSays(() => off(ACCT.ranger), both(() => on(ACCT.ranger)), () => on(ACCT.ranger)), 'Already undone. Ranger can sign in now.')
    same(undoSays(() => on(ACCT.ranger), undefined, () => { if (accountById(ACCT.ranger)!.on !== false) off(ACCT.ranger) }), `${CANT} Ranger can still sign in. ${USERS}`)
    same(redoSays(() => off(ACCT.ranger), both(() => off(ACCT.ranger))), 'Already redone. Ranger’s sign-in is suspended now.')
  })
  it('a sign-in given', () => {
    let v = ''; const given = () => { v = linkablePeople()[0]!; ok(addAccount('newman' + ++k, v, 'main')) }, says = (t: string) => t.replace('Viper', cs(v))
    const a = undoSays(given); same(a, says(`${CANT} Viper can still sign in. Suspend him on Admin → Users.`))
    const b = undoSays(given, both(() => ok(updateAccount(accountOfPid(v)!.id, { on: false })))); same(b, says(`${CANT} Viper’s sign-in is suspended now.`))
    const c = redoSays(given); same(c, says(`${REDO} Viper still has no sign-in. ${R_USERS}`))
  })
  it('a sign-in name: which one, never the name itself', () => {
    const was = accountById(ACCT.ranger)!.name
    same(undoSays(() => name(ACCT.ranger, 'r1')), `${CANT} Ranger still has the new sign-in name. ${USERS}`)
    same(undoSays(() => name(ACCT.ranger, 'r2'), both(() => name(ACCT.ranger, 'r1'))), 'Already undone. Ranger has his old sign-in name now.')
    same(undoSays(() => name(ACCT.ranger, 'r2'), both(() => name(ACCT.ranger, 'r3'))), `${CANT} Ranger has another sign-in name now.`)
    same(redoSays(() => name(ACCT.ranger, was)), `${REDO} Ranger still has his old sign-in name. ${R_USERS}`)
    same(redoSays(() => name(ACCT.ranger, 'r9'), both(() => name(ACCT.ranger, 'r9'))), 'Already redone. Ranger has the new sign-in name now.')
  })
  it('the name he wants is another man’s now: that page would refuse it, so it is not named', () => {
    const was = accountById(ACCT.ranger)!.name; same(undoSays(() => name(ACCT.ranger, 'zulu'), () => name(ACCT.osprey, was)), `${CANT} Ranger still has the new sign-in name.`)
  })
})

describe('a callsign', () => {
  it('still, now, and Redo', () => {
    same(undoSays(() => call(PID.ranger, 'Cobalt')), `${CANT} The callsign is still Cobalt, not Ranger. Change it back on Quals.`)
    same(undoSays(() => call(PID.ranger, 'Rex'), both(() => call(PID.ranger, 'Cobalt'))), 'Already undone. The callsign is Cobalt now.')
    same(redoSays(() => call(PID.ranger, 'Zorro')), `${REDO} The callsign is still Cobalt, not Zorro. Change it on Quals.`)
  })
  it('the callsign he wants is taken: said in place of the page', () => {
    same(undoSays(() => call(PID.ranger, 'Mimic'), () => call(PID.osprey, 'Ranger')), 'Can’t undo that, because you’ve changed the roster on 149 since. The callsign is still Mimic, not Ranger. Ranger is taken on the roster now.')
  })
  it('he is archived: his callsign is changed on Admin → Users', () => {
    start(); call(PID.ranger, 'Hawk'); expect(archivePerson(PID.ranger).bad).toBeNull(); on149(); same(grey(), `${CANT} The callsign is still Hawk, not Ranger. ${USERS}`)
  })
})

describe('squadrons and places', () => {
  it('a place’s name and its time zone', () => {
    const n = places()[0]!.name, tz = places()[0]!.tz, city = tz.split('/').pop()!.replace(/_/g, ' ')
    same(undoSays(() => done(setPlace({ id: 'p1', name: 'Main base', tz }))), `${CANT} The place is still called Main base, not ${n}. ${SQNS}`)
    same(undoSays(() => done(setPlace({ id: 'p1', name: 'Old base', tz })), both(() => done(setPlace({ id: 'p1', name: 'Main base', tz })))), 'Already undone. The place is called Main base now.')
    same(undoSays(() => done(setPlace({ id: 'p1', name: 'Main base', tz: 'Australia/Darwin' }))), `${CANT} Main base’s time zone is still Darwin, not ${city}. ${SQNS}`)
    same(redoSays(() => done(setPlace({ id: 'p1', name: 'Main base', tz: 'Australia/Perth' }))), `${REDO} Main base’s time zone is still Darwin, not Perth. ${R_SQNS}`)
    same(undoSays(() => done(setPlace({ id: 'p1', name: 'Main base', tz: 'Australia/Perth' })), both(() => done(setPlace({ id: 'p1', name: 'Main base', tz: 'Australia/Darwin' })))), 'Already undone. Main base’s time zone is Darwin now.')
  })
  it('a squadron’s place moved back by hand, and its Redo', () => {
    const at = () => places().find(p => p.id === 'p1')!.name, make = () => done(setPlace({ name: 'North base', tz: TZ }))
    same(undoSays(() => done(moveUnit('u149', placeNamed('North base').id)), both(() => done(moveUnit('u149', 'p1'))), make), `Already undone. 149’s place is set to ${at()} now.`)
    same(redoSays(() => done(moveUnit('u142', placeNamed('North base').id))), `${REDO} 142’s place is still set to ${at()}, not North base. ${R_SQNS}`)
  })
  it('a squadron added: Redo', () => {
    same(redoSays(() => done(addUnit('153', 'p1', ACCT.kestrel))), `${REDO} 153 is still not set up. Add it on Admin → Squadrons.`)
    same(redoSays(() => done(addUnit('154', 'p1', ACCT.kestrel)), () => done(addUnit('154', 'p1', ACCT.kestrel))), 'Already redone. 154 is set up now.')
  })
  it('a squadron moved to a new place is two things', () => { same(undoSays(() => done(moveUnit('u142', { name: 'Bravo base', tz: TZ }))), `${CANT} Check the squadron and its place on Admin → Squadrons.`) })
})

describe('several things in one Save, and what became of the man', () => {
  it('not all back: where to check; all back: only that', () => {
    same(undoSays(() => ok(saveAccess(ACCT.ranger, { name: 's1', role: 'admin', grants: { u149: 'none' } }))), `${CANT} Check Ranger’s sign-in, role, View and Plan on Admin → Users.`)
    same(undoSays(() => ok(saveAccess(ACCT.ranger, { name: 's2', role: 'main' })), both(() => ok(saveAccess(ACCT.ranger, { name: 's1', role: 'admin' })))), 'Already undone.')
  })
  it('archived since: his sign-in, role, View or Plan is said no more of', () => {
    same(undoSays(() => role(ACCT.ranger, 'admin'), both(() => { rawEnter('u142'); expect(archivePerson(PID.ranger).bad).toBeNull() })), `${CANT} Ranger is archived now.`)
  })
  it('deleted since: one sentence, for Undo and for Redo', () => {
    start(); note(0, 'N'); role(ACCT.ranger, 'admin'); on149(); same(deletePerson(PID.ranger), null)
    same(undo(), `Ranger has been deleted — that change can’t be undone. Press Undo again for your older change: a day note.`)
    const gone = { later: 'access', on: '149', deleted: 'Ranger' } as const
    same([endedNote({ dir: 'undo', ...gone }), endedNote({ dir: 'redo', ...gone })], ['Ranger has been deleted — that change can’t be undone.', 'Ranger has been deleted — that change can’t be redone.'])
  })
})

/* the note asks the page's own door whether it would take the change it sends him to; asking saves nothing and says nothing */
describe('a door asked and not used', () => {
  it('answers as the press would, and changes nothing', () => {
    start(); const before = [commandStream().length, JSON.stringify([ACCOUNTS_LIST, unitRows()])], p = places()[0]!, free = linkablePeople()[0]!
    const asks: [unknown, unknown][] = [
      [addAccount('askname', free, 'main', true), null], [addAccount(accountById(ACCT.osprey)!.name, free, 'main', true) != null, true],
      [updateAccount(ACCT.ranger, { on: accountById(ACCT.ranger)!.on === false }, true), null], [updateAccount(ACCT.saber, { on: false }, true) != null, true],
      [saveAccess(ACCT.ranger, { name: 'askname' }, true), null], [saveAccess(ACCT.ranger, { name: accountById(ACCT.osprey)!.name }, true) != null, true],
      [addUnit('159', p.id, ACCT.kestrel, true).ok, true], [addUnit('149', p.id, ACCT.kestrel, true).ok, false],
      [moveUnit('u142', { name: 'Ask base', tz: TZ }, true).ok, true], [moveUnit('u142', 'gone', true).ok, false],
      [setPlace({ id: p.id, name: 'Ask base', tz: p.tz }, true).ok, true], [setPlace({ id: 'gone', name: 'Ask base', tz: p.tz }, true).ok, false],
    ]
    asks.forEach(([is, want], i) => expect(is, 'door ' + i).toBe(want))
    expect([commandStream().length, JSON.stringify([ACCOUNTS_LIST, unitRows()]), undoState().canUndo]).toEqual([...before, false])
  })
})

describe('refusals that are not of an ended change', () => {
  it('a squadron’s move whose day has begun: Undo, and the Redo of one undone before midnight', () => {
    start(); note(0, 'N'); done(moveUnit('u142', { name: 'Quiet base', tz: TZ })); pastMidnight()
    same(undo(), '142’s move to Quiet base has already taken effect, so it can’t be undone. Change it back on Admin → Squadrons. Press Undo again for your older change: a day note.')
    start(); done(moveUnit('u142', { name: 'Loud base', tz: TZ })); same(undo(), 'goes'); pastMidnight()
    same([redo(), greyRedo()], Array(2).fill('The day for 142’s move to Loud base has already begun, so it can’t be redone. Change it on Admin → Squadrons.'))
  })
  it('a callsign taken, Redo', () => {
    start(); call(PID.ranger, 'Sabot'); same(undo(), 'goes'); act('by another admin', () => call(PID.osprey, 'Sabot')); same(redo(), 'Sabot is taken on the roster now, so this can’t be redone.')
  })
})

describe('the lines no press reaches today, held to their words all the same', () => {
  const say = (t: Partial<NoteThing>, dir: EndedNote['dir'] = 'undo') => endedNote({ dir, later: 'access', on: '149', thing: { kind: 'role', about: 'Ranger', want: null, other: null, now: null, page: null, ...t } as NoteThing })
  it('a sign-in given again elsewhere; the fallback; a squadron whose number is gone', () => {
    same(say({ kind: 'signin', want: 'on', other: null, now: 'on' }, 'redo'), 'Already redone. Ranger can sign in now.')
    same(endedNote({ dir: 'undo', later: 'none', on: '142' }), 'Access, callsigns, squadrons and places can’t be undone here. Check them on Admin or Quals.')
    same(endedNote({ dir: 'undo', later: 'access', on: null, archived: 'Ranger' }), 'Can’t undo that, because you’ve changed access since. Ranger is archived now.')
    same(say({ kind: 'role', want: 'Member', other: 'Admin', now: 'Master admin' }), `${CANT} Ranger’s role is Master admin now.`)
  })
})
