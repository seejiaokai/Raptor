// @vitest-environment jsdom
/* WHAT IS OWED A NOTE, AND WHERE IT IS SAID (his D4590, D4611, D292; the plan's section 16, points 2 to 6; most from Astra's blind read of the plan, 27 Dec 26).
   World: Saber, master admin of 142; Hunter, 142's admin with Plan of 149; Ranger, 142's member with View of 149; Kestrel, 149's admin; Osprey, 149's member. */
import { describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { ACCT, PID, accountById, call, give, isEnded, name, note, noteOn, ok, older, rawEnter, redo, right, role, same, saveAccess, signInAs, start, undo, undoState } from '../test-support/undo-access-kit'
import { archivePerson } from '../leavewar/sync'
import { addPersonAndAccount } from './accounts'
import { switchRoleInForce } from './perms'
import { deletePerson } from './person-delete'
import { notify } from './store'
withThird()

const PAGE = 'Change it back on Admin → Users.'
/* an access change on 149, and back */
const on149 = () => { rawEnter('u149'); name(ACCT.osprey, 'newosprey'); rawEnter('u142') }
const memberView = () => { expect(switchRoleInForce('main')).toBe(true); notify() }

describe('the words he approved (his drawings 1a, 1b, 1c)', () => {
  it('1a: View given, and it still stands', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); start(); note(0, 'N'); give(ACCT.ranger, 'u149', 'view'); on149()
    same(undo(), `Can’t undo that, because you’ve changed access on 149 since. Ranger still has View of 149. ${PAGE} Press Undo again for your older change: a day note.`)
  })
  it('1b and 1c: Plan given on 142, taken away on 149', () => {
    const his = (before: boolean) => { start(); give(ACCT.hunter, 'u149', 'none'); start(); if (before) note(0, 'N'); give(ACCT.hunter, 'u149', 'plan'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'none'); rawEnter('u142') }
    his(true); same(undo(), 'Already undone. Hunter no longer has Plan of 149. Press Undo again for your older change: a day note.')
    his(false); same([undoState().canUndo, undoState().undoWhy], [false, 'Already undone. Hunter no longer has Plan of 149.'])
  })
  it('taken away, and still so; Plan given, and View by now: never "still", never "change it back"', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); on149(); same(undoState().undoWhy, `Can’t undo that, because you’ve changed access on 149 since. Ranger still has no View of 149. ${PAGE}`)
    start(); give(ACCT.hunter, 'u149', 'none'); start(); give(ACCT.hunter, 'u149', 'plan'); rawEnter('u149'); give(ACCT.hunter, 'u149', 'view'); rawEnter('u142')
    same(undoState().undoWhy, 'Can’t undo that, because you’ve changed access on 149 since. Hunter has View of 149 now.')
  })
  it('a sign-in name, and a later callsign (every sentence: undo-access-words)', () => {
    start(); name(ACCT.ranger, 'r1'); on149(); same(undoState().undoWhy, 'Can’t undo that, because you’ve changed access on 149 since. Ranger still has the new sign-in name. Change it back on Admin → Users.')
    start(); give(ACCT.ranger, 'u149', 'none'); rawEnter('u149'); call(PID.osprey, 'Ozzy'); rawEnter('u142'); expect(undoState().undoWhy).toMatch(/^Can’t undo that, because you’ve changed the roster on 149 since\. Ranger still has no View of 149\./)
  })
})

describe('a new reason is a new thing to say', () => {
  it('a callsign that could not go back, heard; then ended: its note is owed, the day note left alone', () => {
    start(); note(0, 'N'); call(PID.ranger, 'Rex'); ok(addPersonAndAccount('newman', { cs: 'Ranger', ini: 'BB', seat: 'FCP', cat: 'A' } as any, 'main'))
    expect(undo()).toContain('taken'); on149(); const first = undo(); expect([isEnded(first), noteOn(0)], first).toEqual([true, 'N'])
  })
  it.each([['by the role alone', () => role(ACCT.hunter, 'main')], ['by the one Save on Admin → Users', () => ok(saveAccess(ACCT.hunter, { role: 'main' }))]] as const)('Kestrel, with Plan of 142, makes Hunter a member (%s): "said once" heard; then ended: the note, once', (_n, press) => {
    start(); give(ACCT.kestrel, 'u142', 'plan'); signInAs('kestrel'); rawEnter('u142'); note(0, 'N'); press()
    const before = undo(); expect(before).toContain('Only 142'); same(noteOn(0), 'N'); on149()
    const first = undo(); expect([isEnded(first), older(first), noteOn(0), accountById(ACCT.hunter)!.role], `${before} then ${first}`).toEqual([true, 'a day note', 'N', 'main']); same([undo(), noteOn(0)], ['goes', ''])
  })
})

describe('an ended Redo is said, as an ended Undo is', () => {
  it('said once where it comes first, and the next press takes the next one', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); start(); give(ACCT.ranger, 'u149', 'view'); note(0, 'N'); same([undo(), undo()], ['goes', 'goes']); on149()
    const r = redo(); expect([/^Can’t redo that, because you’ve changed access on 149 since\./.test(r), / Press Redo again for your newer change: a day note\.$/.test(r), noteOn(0), right(ACCT.ranger, 'u149')], r).toEqual([true, true, '', null]); same([redo(), noteOn(0)], ['goes', 'N'])
  })
  it('with nothing behind it, the grey arrow says it', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); same(undo(), 'goes'); on149(); expect([undoState().canRedo, undoState().redoWhy]).toEqual([false, expect.stringMatching(/^Can’t redo that, .* on 149 since\./)])
  })
  it('a new change of his on 142 after that ends it without a word: "Nothing to redo."', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); undo(); on149(); note(0, 'N'); same([undoState().canRedo, undoState().redoWhy, redo()], [false, 'Nothing to redo.', 'Nothing to redo.'])
  })
})

describe('a man since archived or deleted keeps his note', () => {
  it.each([['his sign-in name', () => name(ACCT.ranger, 'rangernew')], ['a View', () => { give(ACCT.ranger, 'u149', 'none'); start(); note(0, 'N'); give(ACCT.ranger, 'u149', 'view') }]] as const)('deleted: %s: said, never "Change it back", the day note left alone', (_n, press) => {
    start(); note(0, 'N'); press(); on149(); same(deletePerson(PID.ranger), null); const first = undo()
    expect([noteOn(0), accountById(ACCT.ranger) == null, isEnded(first), first.includes('Change it back')], first).toEqual(['N', true, true, false]); same([undo(), noteOn(0)], ['goes', ''])
  })
  it('archived on 142 since: the grey arrow still says it, never only that an archive is not undone here', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); start(); give(ACCT.ranger, 'u149', 'view'); same(archivePerson(PID.ranger).bad, null); on149(); same(undoState().undoWhy, 'Can’t undo that, because you’ve changed access on 149 since. Ranger is archived now.')
  })
  it('made a master admin since: he has it all, so never "already undone"', () => {
    start(); give(ACCT.ranger, 'u149', 'none'); start(); give(ACCT.ranger, 'u149', 'view'); rawEnter('u149'); ok(saveAccess(ACCT.ranger, { role: 'admin', master: true })); rawEnter('u142')
    same(undoState().undoWhy, 'Can’t undo that, because you’ve changed access on 149 since. Ranger is a master admin now, with full access.')
  })
})

describe('the grey arrow in the member view', () => {
  it.each(['undo', 'redo'] as const)('%s: says what the lit one would: switch back first, never "Admin → Users"', dir => {
    start(); give(ACCT.ranger, 'u149', 'none'); if (dir === 'redo') undo(); on149(); const why = () => (dir === 'undo' ? undoState().undoWhy : undoState().redoWhy); expect(why()).toContain('149')
    memberView(); same([dir === 'undo' ? undoState().canUndo : undoState().canRedo, why()], [false, `Switch back to the admin view to ${dir} that.`])
  })
})
