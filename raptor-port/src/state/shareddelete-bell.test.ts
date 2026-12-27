// @vitest-environment jsdom
/* THE BELL LINE A DELETED SHARED INPUT WRITES ([ASTRA-LOOK-BACK-FAULTS] R7-1; the plan
   docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md §2c). His rulings:
   D4347, D4490 — once a shared input is deleted, by a member or a scheduler, the bell tells every scheduler in the squadron
                  but the one who pressed Delete; the people in it and its filer are told as before, one line each, never two;
   D4495 — the same for an input for ALL AVAIL (or ALL) alone;
   D4493, D4662 — a member who filed an input and takes off someone a scheduler added: that scheduler alone is told, also
                  when the filer empties the input to that person and then deletes it.
   The words are the ones agreed (D4662) or reviewed for him (D4345). Undo and Redo, and each reader's right ending between
   them: shareddelete-bell-undo.test.ts. A tap: ui/shareddelete-belltap.test.tsx.
   The world: three squadrons (withThird). 142's schedulers are Saber (master admin) and Hunter; every press is by the real
   doors, but where the save check itself is asked with a command made by hand. */
import { beforeEach, describe, expect, it } from 'vitest'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { AVAIL, ALL, DAY, DRIFTER, FIVE, HEX, HUNTER, KESTREL, OUTLAW, RANGER, SABER, TALLY,
  deleted, draft, filed, forged, iid, lines, people, readers, the, told, toldWhole } from '../test-support/shareddelete-bell-kit'
import { INPUTS } from '../engine/inputs'
import { commitInput } from '../ui/inputedit'
import { NOTICES, noticeAboutHim, noticeLive, noticesFor, type Notice } from './notices'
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
