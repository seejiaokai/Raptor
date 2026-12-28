// @vitest-environment jsdom
/* THE BELL LINE A DELETED SHARED INPUT WRITES ([ASTRA-LOOK-BACK-FAULTS] R7-1; the plan
   docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md §2c). His rulings:
   D4347, D4490 — once a shared input is deleted, by a member or a scheduler, the bell tells every scheduler in the squadron
                  but the one who pressed Delete; the people in it and its filer are told as before, one line each, never two;
   D4495 — the same for an input for ALL AVAIL (or ALL) alone;
   D4493, D4662 — a member who filed an input, or is named in it (D4760), and takes off someone a scheduler added: that scheduler alone is told, also
                  when the filer empties the input to that person and then deletes it (D4663 replaced D4493 on 28 Dec 26:
                  ALL AVAIL told to every scheduler, the one it was first filed for as its filer — sharedinput-who-bell.test.ts).
   The words are the ones agreed (D4662) or reviewed for him (D4345). Undo and Redo, and each reader's right ending between
   them: shareddelete-bell-undo.test.ts. A tap: ui/shareddelete-belltap.test.tsx.
   The world: three squadrons (withThird). 142's schedulers are Saber (master admin) and Hunter; every press is by the real
   doors, but where the save check itself is asked with a command made by hand. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { AVAIL, ALL, DAY, DRIFTER, FIVE, HEX, HUNTER, KESTREL, NOMAD, OUTLAW, RANGER, SABER, TALLY, TRIDENT,
  added, deleted, draft, filed, forged, iid, lines, people, readers, the, told, toldWhole } from '../test-support/shareddelete-bell-kit'
import { INPUTS, idsOf } from '../engine/inputs'
import { commitInput } from '../ui/inputedit'
import { rowPut } from '../ui/reqdoor'
import { DAYS } from '../engine/data'
import { NOTICES, noticeAboutHim, noticeLive, noticesFor, sqInpLinesOwed, type Notice } from './notices'
import { markNoticeRead, unreadFor } from './noticeseen'
import { schedRecordsNow } from './sched-commit'
import { setBellSquadron } from './bellsqn'
import { saveAccess, updateAccount, accountsLoad } from './accounts'
import { unitsLoad } from './units'
import { switchRoleView, tryInputsBatch, writeInputs, writeInputsBatch } from './store'
import { archivePerson } from '../leavewar/sync'
import { deletePerson } from './person-delete'
import { globalUndo } from '../undo'

withThird()
beforeEach(() => { NOTICES.length = 0 })
const reload = () => { unitsLoad(); accountsLoad() }
const idsNow = (): string[] => idsOf(the()).map(String)
const drop = () => { INPUTS.splice(INPUTS.indexOf(the()), 1) }

describe('who is told once a shared input is deleted (D4347, D4490, D4495)', () => {
  it('Ranger deletes his brief of five: Saber and Hunter one line each, the four others "Deleted" as today, Ranger none, nobody of 149 or 150', () => {
    filed('ranger', FIVE)
    expect(deleted('ranger')).toBe(true)
    expect(toldWhole(SABER)).toEqual(['Safety brief · Tue 21 Jul — Deleted for all 5 people · Ranger'])
    expect(told(HUNTER)).toEqual(['Deleted for all 5 people · Ranger'])
    for (const p of [DRIFTER, HEX, OUTLAW, TALLY]) expect(told(p), p).toEqual(['Deleted · Ranger'])
    expect(readers()).toEqual([SABER, HUNTER, DRIFTER, HEX, OUTLAW, TALLY].sort())
  })
  it('the line itself: no input named, 142\'s, one part holding the input\'s id and everyone it held', () => {
    const id = String(filed('ranger', [...FIVE, AVAIL]).iid)
    expect(deleted('ranger')).toBe(true)
    const n = lines().find(x => x.to === HUNTER)!
    expect({ ...n, id: '', at: 0 }).toEqual({ id: '', at: 0, to: HUNTER, by: RANGER, iid: '', name: 'Safety brief', day: DAY, u: 'u142', what: [{ k: 'sqinp', iid: id, ids: [...FIVE, AVAIL] }] })
    expect(noticeAboutHim(n)).toBe(false)
  })
  it('a scheduler deletes one: every other scheduler is told, he is not', () => {
    filed('ranger', FIVE)
    expect(deleted('saber')).toBe(true)
    expect([told(SABER), told(HUNTER), told(RANGER)]).toEqual([[], ['Deleted for all 5 people · Saber'], ['Deleted · Saber']])
  })
  it('a man holding Plan of 142 is told when another deletes one', () => {
    signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); reload()
    filed('ranger', FIVE)
    expect(deleted('hunter')).toBe(true)
    expect([told(KESTREL), told(SABER), told(HUNTER)]).toEqual([['Deleted for all 5 people · Hunter'], ['Deleted for all 5 people · Hunter'], []])
  })
  it('…and when he deletes one himself, 142\'s two schedulers are told and he is not', () => {
    signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); reload()
    filed('ranger', FIVE)
    expect(deleted('kestrel')).toBe(true)
    expect([told(KESTREL), told(SABER), told(HUNTER)]).toEqual([[], ['Deleted for all 5 people · Kestrel'], ['Deleted for all 5 people · Kestrel']])
  })
  it('a scheduler who is in it, or who filed it, reads today\'s line and no other', () => {
    filed('ranger', [RANGER, HEX, HUNTER])
    expect(deleted('ranger')).toBe(true)
    expect([told(HUNTER), told(SABER)]).toEqual([['Deleted · Ranger'], ['Deleted for all 3 people · Ranger']])
    filed('hunter', [RANGER, HEX, TALLY])
    expect(deleted('saber')).toBe(true)
    expect([told(HUNTER), told(SABER)]).toEqual([['Deleted · Saber'], []])
  })
  it('a scheduler whose sign-in is off is told nothing', () => {
    signInAs('saber'); expect(updateAccount(ACCT.hunter, { on: false })).toBeNull(); reload()
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    expect([told(HUNTER), told(SABER).length]).toEqual([[], 1])
  })
  it('…nor one archived', () => {
    signInAs('saber'); expect(archivePerson(HUNTER).bad).toBeNull(); reload()
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    expect([told(HUNTER), told(SABER).length]).toEqual([[], 1])
  })
  it('the words: two people, people and ALL AVAIL, one and ALL AVAIL, ALL AVAIL alone, and ALL the same (D4495, D4662, D4345)', () => {
    const cases: Array<[string[], string]> = [
      [[RANGER, HEX], 'Deleted for both people'],
      [[DRIFTER, HEX, RANGER], 'Deleted for all 3 people'],
      [[DRIFTER, HEX, RANGER, AVAIL], 'Deleted for 3 people and ALL AVAIL'],
      [[HEX, RANGER, AVAIL], 'Deleted for 2 people and ALL AVAIL'],
      [[HEX, AVAIL], 'Deleted for Hex and ALL AVAIL'],
      [[AVAIL], 'Deleted for ALL AVAIL'],
      [[DRIFTER, HEX, RANGER, ALL], 'Deleted for 3 people and ALL'],
      [[ALL], 'Deleted for ALL'],
    ]
    for (const [who, want] of cases) {
      filed('ranger', who)
      expect(deleted('ranger'), want).toBe(true)
      expect([told(SABER), told(HUNTER)], want).toEqual([[`${want} · Ranger`], [`${want} · Ranger`]])
    }
  })
  it('ALL AVAIL alone deleted by Saber: Hunter one line, Saber none (D4495)', () => {
    filed('hunter', [AVAIL])
    expect(deleted('saber')).toBe(true)
    expect([told(HUNTER), told(SABER)], 'its filer reads today\'s line').toEqual([['Deleted · Saber'], []])
    filed('ranger', [AVAIL])
    expect(deleted('saber')).toBe(true)
    expect([told(HUNTER), told(RANGER)]).toEqual([['Deleted for ALL AVAIL · Saber'], ['Deleted · Saber']])
  })
  it('an input for one person, deleted by him or by a scheduler, tells no scheduler', () => {
    filed('ranger', [RANGER]); expect(deleted('ranger')).toBe(true)
    expect(readers()).toEqual([])
    filed('ranger', [RANGER]); expect(deleted('saber')).toBe(true)
    expect(readers()).toEqual([RANGER])
  })
})

describe('the scheduler whose person is taken off by the member who filed it (D4493, D4662)', () => {
  const brief = [RANGER, HEX, TALLY]
  const without = (...out: string[]) => idsNow().filter(p => !out.includes(p))
  it('Saber added Outlaw, Ranger takes him off: Saber alone is told, with a line that carries the input; the others as today', () => {
    filed('ranger', brief); added('saber', [OUTLAW])
    expect(people('ranger', without(OUTLAW))).toBe(true)
    expect(toldWhole(SABER)).toEqual(['Safety brief · Tue 21 Jul — Outlaw taken off · Ranger'])
    expect([told(HUNTER), told(OUTLAW), told(HEX)]).toEqual([[], ['You were taken off · Ranger'], ['Outlaw taken off · Ranger']])
    const n = lines()[0]!
    expect({ ...n, id: '', at: 0 }).toEqual({ id: '', at: 0, to: SABER, by: RANGER, iid: iid(), name: 'Safety brief', day: DAY, u: 'u142', what: [{ k: 'sqinp', iid: iid(), ids: [OUTLAW], c: 'off' }] })
    expect(noticeAboutHim(n)).toBe(false)
  })
  it('two of one scheduler’s people at once are named, three or more counted; each scheduler reads of his own people only', () => {
    filed('ranger', brief); added('saber', [OUTLAW, DRIFTER])
    expect(people('ranger', brief)).toBe(true)
    expect(told(SABER)).toEqual(['Outlaw, Drifter taken off · Ranger'])
    filed('ranger', brief); added('saber', [OUTLAW, DRIFTER, TRIDENT]); added('hunter', [NOMAD])
    expect(people('ranger', brief)).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['3 people taken off · Ranger'], ['Nomad taken off · Ranger']])
  })
  it('who added him is kept through a scheduler’s change of the hours, the filer’s own edits, and a move of the day', () => {
    filed('ranger', brief); added('saber', [OUTLAW])
    expect(people('hunter', idsNow(), { sTime: '11:00', eTime: '12:00' })).toBe(true)
    expect(people('ranger', idsNow(), { title: 'Kit check', start: '2026-07-22', end: '2026-07-22' })).toBe(true)
    NOTICES.length = 0
    expect(people('ranger', without(OUTLAW))).toBe(true)
    expect(toldWhole(SABER)).toEqual(['Kit check · Wed 22 Jul — Outlaw taken off · Ranger'])
  })
  it('put on its row on the schedule by Saber: Saber added him, and is told when Ranger takes him off', () => {
    const wed = { start: '2026-07-15', end: '2026-07-15' }
    filed('ranger', brief, wed)
    signInAs('saber')
    const at = DAYS[2]!.ground.findIndex((g: { src?: string } | null) => !!g && g.src === iid())
    expect(at, 'the premise: its row on Wednesday').toBeGreaterThanOrEqual(0)
    expect(rowPut(`g:2.${at}.+`, OUTLAW)).toBe('done')
    NOTICES.length = 0
    expect(people('ranger', without(OUTLAW))).toBe(true)
    expect(toldWhole(SABER)).toEqual(['Safety brief · Wed 15 Jul — Outlaw taken off · Ranger'])
  })
  /* TURNED ROUND, 28 Dec 26 (the blind reads' Opus, finding 2): it said that a man given an input of his own out of this one was not
     taken off, so nothing was owed. No door of the app does that in a member's command — a man's own part is cut out of a shared
     input by a scheduler's row, by sick leave on a man's OWN leave and by a delete (every caller of engine/inputown.ts ownInputOf)
     — so all the exception did was let a hand-made save take Saber's man off and leave Saber's line out. */
  it('a member’s hand-made save that takes him off into an input of his own still owes the scheduler who added him the line (D4493)', () => {
    const cutOut = () => {
      const r = the(), own = structuredClone(r)
      Object.assign(own, { iid: 'ipown', person: OUTLAW, people: own.people.filter((e: { p: string }) => e.p === OUTLAW) })
      r.people = r.people.filter((e: { p: string }) => e.p !== OUTLAW)
      INPUTS.push(own)
    }
    filed('ranger', brief); added('saber', [OUTLAW]); signInAs('ranger')
    const r = forged(() => { for (const n of lines()) NOTICES.splice(NOTICES.indexOf(n), 1) }, cutOut)
    expect([r.ok, /a scheduler's line of a shared input this change owes, missing/.test(r.why)], r.why).toEqual([false, true])
    expect(idsNow().includes(OUTLAW), 'nothing kept').toBe(true)
    expect(forged(() => {}, cutOut), 'with the line the app writes').toEqual({ ok: true, why: '' })
    expect(told(SABER)).toEqual(['Outlaw taken off · Ranger'])
  })
  /* TURNED BY HIS D4760 (29 Dec 26): a member named in it who did not file it may take him off too, so his save owes Saber the same line. */
  it('owed only of a member who may change it, its filer or one named in it: a scheduler who filed it and takes the man off owes none, nor a member not in it (D4760)', () => {
    filed('hunter', brief); added('saber', [OUTLAW])
    expect(people('hunter', without(OUTLAW))).toBe(true)
    expect(lines()).toEqual([])
    filed('ranger', brief); added('saber', [OUTLAW])
    const b = structuredClone(the()), a = structuredClone(b)
    a.people = a.people.filter((e: { p: string }) => e.p !== OUTLAW)
    expect(sqInpLinesOwed([[b, a]], { pid: HEX, member: true }, () => [SABER, HUNTER]))
      .toEqual([{ to: SABER, iid: iid(), name: 'Safety brief', day: DAY, what: [{ k: 'sqinp', iid: iid(), ids: [OUTLAW], c: 'off' }], u: 'u142' }])
    expect(sqInpLinesOwed([[b, a]], { pid: NOMAD, member: true }, () => [SABER, HUNTER]), 'not in it, did not file it').toEqual([])
  })
  it('it leaves with the right, and is hidden in the member view, as the squadron’s line is', () => {
    filed('ranger', brief); added('hunter', [OUTLAW])
    expect(people('ranger', without(OUTLAW))).toBe(true)
    const n = lines()[0]!
    signInAs('hunter'); expect(noticeLive(n)).toBe(true)
    switchRoleView(); expect(noticeLive(n), 'the member view').toBe(false); switchRoleView()
    signInAs('saber'); expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull(); reload()
    expect(noticeLive(n)).toBe(false)
  })
  it('added by Saber, taken off, added again by Hunter: the latest adder alone', () => {
    filed('ranger', brief); added('saber', [OUTLAW])
    expect(people('ranger', without(OUTLAW))).toBe(true)
    added('hunter', [OUTLAW])
    expect(people('ranger', without(OUTLAW))).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([[], ['Outlaw taken off · Ranger']])
  })
  it('a scheduler who is in the input reads today’s line and no other (one line, never two)', () => {
    filed('ranger', [RANGER, HEX, SABER]); added('saber', [OUTLAW])
    expect(people('ranger', without(OUTLAW))).toBe(true)
    expect([told(SABER), lines()]).toEqual([['Outlaw taken off · Ranger'], []])
    /* …taken off beside him: the one line says both (his D4668, 28 Dec 26 — it was "You were taken off" alone) */
    filed('ranger', [RANGER, HEX, SABER]); added('saber', [OUTLAW])
    expect(people('ranger', without(OUTLAW, SABER))).toBe(true)
    expect([told(SABER), lines()]).toEqual([['You were taken off, Outlaw taken off · Ranger'], []])
  })
  it('no longer a scheduler, or his sign-in off: told nothing', () => {
    filed('ranger', brief); added('hunter', [OUTLAW])
    signInAs('saber'); expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull(); reload()
    expect(people('ranger', without(OUTLAW))).toBe(true)
    expect(lines()).toEqual([])
    signInAs('saber'); expect(updateAccount(ACCT.hunter, { role: 'admin' })).toBeNull(); reload()
    filed('ranger', brief); added('hunter', [OUTLAW])
    signInAs('saber'); expect(updateAccount(ACCT.hunter, { on: false })).toBeNull(); reload()
    expect(people('ranger', without(OUTLAW))).toBe(true)
    expect(lines()).toEqual([])
  })
  it('none where a scheduler takes him off, where the filer takes off one he put in himself, or where he takes himself out', () => {
    filed('ranger', brief); added('saber', [OUTLAW])
    expect(people('hunter', without(OUTLAW))).toBe(true)
    expect(people('ranger', without(HEX))).toBe(true)
    expect(people('ranger', without(RANGER))).toBe(true)
    expect(lines()).toEqual([])
  })
  it('an ALL AVAIL a scheduler put in, taken off by the filer, is told to every scheduler, not to him alone (D4663; every case: sharedinput-who-bell.test.ts)', () => {
    filed('ranger', brief); added('saber', [AVAIL])
    expect(people('ranger', brief)).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['ALL AVAIL taken off · Ranger'], ['ALL AVAIL taken off · Ranger']])
  })
  it('emptied to Outlaw and then deleted: "Deleted, with only Outlaw in it" to Saber alone (D4664)', () => {
    filed('ranger', [RANGER, HEX]); added('saber', [OUTLAW])
    expect(people('ranger', [OUTLAW])).toBe(true)
    expect(lines()).toEqual([])
    NOTICES.length = 0
    expect(deleted('ranger')).toBe(true)
    expect([toldWhole(SABER), told(HUNTER), told(OUTLAW)]).toEqual([['Safety brief · Tue 21 Jul — Deleted, with only Outlaw in it · Ranger'], [], ['Deleted · Ranger']])
  })
  it('deleted with others still in it: the squadron’s line alone, for Saber too', () => {
    filed('ranger', [RANGER, HEX]); added('saber', [OUTLAW])
    expect(deleted('ranger')).toBe(true)
    expect([told(SABER), told(HUNTER)]).toEqual([['Deleted for all 3 people · Ranger'], ['Deleted for all 3 people · Ranger']])
  })
  it('the only man left was put in by the filer, or is the scheduler himself, or a scheduler deletes it: none', () => {
    filed('ranger', [HEX]); expect(deleted('ranger')).toBe(true)
    expect(lines()).toEqual([])
    filed('ranger', [RANGER]); added('saber', [SABER])
    expect(people('ranger', [SABER])).toBe(true); NOTICES.length = 0
    expect(deleted('ranger')).toBe(true)
    expect([told(SABER), lines()]).toEqual([['Deleted · Ranger'], []])
    filed('ranger', [RANGER]); added('saber', [OUTLAW])
    expect(people('ranger', [OUTLAW])).toBe(true); NOTICES.length = 0
    expect(deleted('hunter')).toBe(true)
    expect(lines()).toEqual([])
  })
  it('the save check: that line missing, sent to another, or naming another man is refused; none may be made up', () => {
    const off = () => { const r = the(); r.people = r.people.filter((e: { p: string }) => e.p !== OUTLAW) }
    const mine = (): Notice => lines().find(n => n.to === SABER)!
    const cases: Array<[string, () => void]> = [
      ['missing', () => { NOTICES.splice(NOTICES.indexOf(mine()), 1) }],
      ['to Hunter', () => { mine().to = HUNTER }],
      ['another man', () => { (mine().what[0] as { ids: string[] }).ids = [HEX] }],
      ['the words of a delete', () => { (mine().what[0] as { c?: string }).c = 'last' }],
      ['the squadron’s words', () => { delete (mine().what[0] as { c?: string }).c }],
      ['a copy to Hunter', () => { NOTICES.push({ ...structuredClone(mine()), id: 'nforged', to: HUNTER }) }],
    ]
    for (const [name, tamper] of cases) {
      filed('ranger', brief); added('saber', [OUTLAW]); signInAs('ranger')
      const r = forged(tamper, off)
      expect([r.ok, /a scheduler's line of a shared input/.test(r.why)], `${name}: ${r.why}`).toEqual([false, true])
      expect([idsNow().includes(OUTLAW), NOTICES.length], `${name}: nothing kept`).toEqual([true, 0])
    }
    filed('ranger', brief); added('saber', [OUTLAW]); signInAs('ranger')
    expect(forged(() => {}, off), 'the control: as the app writes it').toEqual({ ok: true, why: '' })
  })
})

describe('when nothing of this kind is owed (the plan §2c, "Never told")', () => {
  it('"Take only me out", and a scheduler taking people off: only those told today (D4347)', () => {
    filed('ranger', FIVE)
    expect(people('ranger', FIVE.filter(p => p !== RANGER))).toBe(true)
    expect(lines()).toEqual([])
    expect(people('hunter', [DRIFTER, TALLY])).toBe(true)
    expect(lines()).toEqual([])
  })
  it('a save tried and thrown away, as a window asks before it acts, tells nobody', () => {
    filed('ranger', FIVE)
    expect(tryInputsBatch(drop)).toBe(true)
    expect([the() != null, NOTICES.length]).toEqual([true, 0])
  })
  it('a delete that is refused tells nobody', () => {
    filed('ranger', FIVE)
    signInAs('osprey')
    expect(writeInputs(drop), 'by hand, by a man who may not').toBe(false)
    expect([the() != null, NOTICES.length]).toEqual([true, 0])
  })
  it('a person deleted leaves the input to the others: no line of this kind', () => {
    filed('ranger', [RANGER, HEX, OUTLAW])
    signInAs('saber')
    expect(deletePerson(OUTLAW)).toBeNull()
    expect([the() != null, lines()]).toEqual([true, []])
  })
  it('the Undo of its filing takes the input away and tells nobody, as today', () => {
    signInAs('ranger')
    expect(commitInput(null, draft(), [...FIVE])).toBe(true)
    NOTICES.length = 0
    expect(globalUndo().ok).toBe(true)
    expect(NOTICES).toEqual([])
  })
})

describe('told once a command, by whatever door the input goes (D4347)', () => {
  it('a command that ends twice, one input command inside another, tells each scheduler once', () => {
    filed('ranger', FIVE)
    expect(writeInputsBatch(() => { writeInputsBatch(drop) })).toBe(true)
    expect([told(SABER), told(HUNTER), told(HEX)]).toEqual([['Deleted for all 5 people · Ranger'], ['Deleted for all 5 people · Ranger'], ['Deleted · Ranger']])
  })
  it('two shared inputs deleted in one command: a line each', () => {
    const a = filed('ranger', FIVE).iid, b = filed('ranger', [RANGER, AVAIL], { title: 'Sports' }).iid
    signInAs('hunter')
    expect(writeInputsBatch(() => { for (const id of [a, b]) INPUTS.splice(INPUTS.findIndex((x: { iid: string }) => x.iid === id), 1) })).toBe(true)
    expect(toldWhole(SABER).sort()).toEqual(['Safety brief · Tue 21 Jul — Deleted for all 5 people · Hunter', 'Sports · Tue 21 Jul — Deleted for Ranger and ALL AVAIL · Hunter'])
  })
})

describe('the line\'s life on a scheduler\'s bell (D2198, D2202, D2310)', () => {
  const mine = (pid: string): Notice => lines().find(n => n.to === pid)!
  it('it lights his bell and is listed; in the member view it is not there, and back in the scheduler\'s it is, still unread (D292)', () => {
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    signInAs('hunter')
    expect([noticesFor(HUNTER).filter(n => lines().includes(n)).map(n => n.id), noticeLive(mine(HUNTER))]).toEqual([[mine(HUNTER).id], true])
    const lit = unreadFor(HUNTER)
    switchRoleView()
    expect([noticeLive(mine(HUNTER)), unreadFor(HUNTER)], 'the member view').toEqual([false, lit - 1])
    switchRoleView()
    expect(unreadFor(HUNTER)).toBe(lit)
    expect(markNoticeRead(mine(HUNTER).id)).toBe(true)
    expect([noticeLive(mine(HUNTER)), unreadFor(HUNTER)]).toEqual([true, lit - 1])
  })
  it('his Show button for 142 switched off hides it; on again it is back', () => {
    signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); reload()
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    signInAs('kestrel')
    expect(noticeLive(mine(KESTREL))).toBe(true)
    expect(setBellSquadron('u142', false)).toBe(true)
    expect(noticeLive(mine(KESTREL))).toBe(false)
    expect(setBellSquadron('u142', true)).toBe(true)
    expect(noticeLive(mine(KESTREL))).toBe(true)
  })
  it('made a member, or his Plan of 142 ended, it leaves his bell at once', () => {
    signInAs('saber'); expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } })).toBeNull(); reload()
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    signInAs('hunter'); expect(noticeLive(mine(HUNTER))).toBe(true)
    signInAs('kestrel'); expect(noticeLive(mine(KESTREL))).toBe(true)
    signInAs('saber')
    expect(saveAccess(ACCT.kestrel, { grants: { u142: 'none' } })).toBeNull()
    expect(updateAccount(ACCT.hunter, { role: 'main' })).toBeNull(); reload()
    expect([noticeLive(mine(KESTREL)), noticeLive(mine(HUNTER))]).toEqual([false, false])
  })
  it('it is saved with the command, as every bell line is', () => {
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    const kept = schedRecordsNow()
    expect(lines().map(n => kept.get(`notices/${n.id}`)?.value)).toEqual(lines())
  })
})

describe('the save check holds the line whole (D4347, D4490; data-model.md §11)', () => {
  const N = (to: string): Notice => lines().find(n => n.to === to)!
  const other = PID.hunter
  const extra = (o: Record<string, unknown> = {}): Notice => ({ ...structuredClone(N(other)), id: 'nforged', ...o } as Notice)
  it('the delete as the app writes it goes through (the control)', () => {
    filed('ranger', FIVE)
    expect(forged(() => {}, drop)).toEqual({ ok: true, why: '' })
  })
  for (const who of ['ranger', 'saber'] as const) {
    it(`by ${who}: a line missing, a false count, name, day, squadron, signer or time, a second line, a line to an outsider — each refused whole`, () => {
      const cases: Array<[string, () => void]> = [
        ['missing', () => { NOTICES.splice(NOTICES.indexOf(N(other)), 1) }],
        ['its people', () => { (N(other).what[0] as { ids: string[] }).ids = FIVE.slice(0, 3) }],
        ['its input', () => { (N(other).what[0] as { iid: string }).iid = 'another' }],
        ['its name', () => { N(other).name = 'Another brief' }],
        ['its day', () => { N(other).day = '2026-07-22' }],
        ['its squadron', () => { N(other).u = 'u149' }],
        ['no squadron', () => { delete N(other).u }],
        ['its signer', () => { N(other).by = HEX }],
        ['no signer', () => { N(other).by = null }],
        ['its time', () => { N(other).at += 3_600_000 }],
        ['an input named on it', () => { N(other).iid = iid() }],
        ['a filer\'s mark on it', () => { N(other).fu = ['u142'] }],
        ['a second line', () => { NOTICES.push(extra()) }],
        ['to 149\'s admin', () => { NOTICES.push(extra({ to: KESTREL })) }],
        ['to a member', () => { NOTICES.push(extra({ to: 'harpoon' })) }],
        ['to a man in it as well', () => { NOTICES.push(extra({ to: HEX })) }],
        ['to the presser himself', () => { NOTICES.push(extra({ to: who === 'ranger' ? RANGER : SABER })) }],
        ['another kind\'s words on it', () => { N(other).what.push({ k: 'del' }) }],
      ]
      for (const [name, tamper] of cases) {
        filed('ranger', FIVE); signInAs(who)
        const r = forged(tamper, drop)
        expect([r.ok, /a scheduler's line of a shared input/.test(r.why)], `${name}: ${r.why}`).toEqual([false, true])
        expect([the() != null, NOTICES.length], `${name}: nothing kept`).toEqual([true, 0])
      }
    })
  }
  it('a line with no delete behind it, one rewritten, one taken away by hand: refused, whoever does it', () => {
    filed('ranger', FIVE); expect(deleted('ranger')).toBe(true)
    const was = JSON.stringify(NOTICES)
    for (const who of ['ranger', 'hunter', 'saber'] as const) {
      signInAs(who)
      expect(forged(() => { NOTICES.push(extra({ by: PID[who], to: SABER })) }, () => {}).ok, `${who} adds`).toBe(false)
      expect(forged(() => { N(other).name = 'x' }, () => {}).ok, `${who} rewrites`).toBe(false)
      expect(forged(() => { NOTICES.splice(NOTICES.indexOf(N(other)), 1) }, () => {}).ok, `${who} takes away`).toBe(false)
      expect(JSON.stringify(NOTICES)).toBe(was)
    }
  })
})
