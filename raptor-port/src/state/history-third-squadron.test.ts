// @vitest-environment jsdom
/* A SQUADRON THAT NEVER HAD THE MAN IS TOLD NOTHING OF HIM, WHATEVER PAGE IS OPEN (D2243, D4512; found by the security read of 23 Dec
   26). Hunter is 142's admin with Plan of 149 and View of 150, and moves to 150 from Thu 16 Jul. With 149's page open he changed
   his own leave, and 149's history, which he may write in, was told both his remarks: a line its own squadron refused fell to
   the one on screen. */
import { describe, expect, it } from 'vitest'
import { moveMan, signInAs, third, withThird } from '../test-support/msq-world'
import { elogClear, elogFlush, rowTouches } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

withThird()
const HUNTER = 'prowler'
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
/* every line kept, whichever squadron's: its squadron's number, Undo's or Redo's or the field, and its days of 13 to 19 Jul */
const kept = () => {
  elogFlush()
  const num = (u: string) => (u === third.u150 ? '150' : u.slice(1))
  return store.keys('elog:').map(k => store.get(k, null) as any).filter(r => r?.lbl)
    .map(r => [num(r.u), r.rv ?? r.lbl.split(' · ').pop(), [13, 14, 15, 16, 17, 18, 19].filter(n => rowTouches(r, `2026-07-${n}`))])
    .sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1))
}
const reword = (type: string, from: string) => {
  signInAs('saber')
  expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true })
  expect(writeInputs(() => { INPUTS.push({ iid: 'own', type, people: [{ p: HUNTER }], date: from, endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
  signInAs('hunter'); enterSquadron('u149'); wipe()
  const r = INPUTS.find(x => x.iid === 'own')! as any
  expect(commitInput(r, { ...draftOf(r), remarks: 'Private' }, [HUNTER])).toBe(true)
}

describe('149’s page open, and 149 has nothing to do with Hunter', () => {
  it('his leave across his move: 142 and 150 on their own days, its Undo and Redo the same', () => {
    reword('LL', 'Jul 15')
    expect(kept()).toEqual([['142', 'remarks', [15]], ['150', 'remarks', [16, 17]]])
    wipe()
    expect(globalUndo().ok).toBe(true); expect(globalRedo().ok).toBe(true)
    expect(kept()).toEqual([['142', 'redo', [15]], ['142', 'undo', [15]], ['150', 'redo', [16, 17]], ['150', 'undo', [16, 17]]])
  })
  it('his leave wholly on 150’s days: 150 alone', () => {
    reword('LL', 'Jul 16')
    expect(kept()).toEqual([['150', 'remarks', [16, 17]]])
  })
  /* (what is his own is told as his leave is, his D4512: until then all of it was told in 142) */
  it('a meeting of his across his move: 142 and 150 on their own days', () => {
    reword('Meeting', 'Jul 15')
    expect(kept()).toEqual([['142', 'remarks', [15]], ['150', 'remarks', [16, 17]]])
  })
  it('a meeting of his wholly on 150’s days: 150 alone', () => {
    reword('Meeting', 'Jul 16')
    expect(kept()).toEqual([['150', 'remarks', [16, 17]]])
  })
})

/* a line about the whole of it, told to both men's squadrons */
describe('a meeting of Hunter (150’s from the 16th) and Ranger (142’s)', () => {
  const RANGER = 'bane'
  const file = () => {
    signInAs('saber')
    expect(moveMan(HUNTER, third.u150)).toMatchObject({ ok: true })
    expect(writeInputs(() => { INPUTS.push({ iid: 'own', type: 'Meeting', people: [HUNTER, RANGER].map(p => ({ p })), date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
    wipe()
    return INPUTS.find(x => x.iid === 'own')! as any
  }
  it('re-worded by the master: 142 all three days, 150 its two', () => {
    const r = file()
    expect(commitInput(r, { ...draftOf(r), remarks: 'Private' }, [HUNTER, RANGER])).toBe(true)
    expect(kept()).toEqual([['142', 'remarks', [15, 16, 17]], ['150', 'remarks', [16, 17]]])
  })
  it('re-worded by Hunter with 149’s page open: refused, for they may not write in 150, and nobody hears of it', () => {
    const r = file()
    signInAs('hunter'); enterSquadron('u149'); wipe()
    expect(commitInput(r, { ...draftOf(r), remarks: 'Private' }, [HUNTER, RANGER])).toBe(false)
    expect(kept()).toEqual([])
  })
  it('Ranger taken out as it moves on: 142 hears he is out, and of the days Hunter left it on; 150 hears he is out of what is Hunter’s there (D4514)', () => {
    const r = file()
    expect(commitInput(r, { ...draftOf(r), start: '2026-07-18', end: '2026-07-19', allday: false, half: '', sTime: '10:00', eTime: '11:00' }, [HUNTER])).toBe(true)
    const got = kept()
    expect(got.filter(x => x[1] === 'taken out')).toEqual([['142', 'taken out', [15, 16, 17]], ['150', 'taken out', [16, 17]]])
    expect(got.filter(x => x[1] === 'dates')).toEqual([['142', 'dates', [15]], ['150', 'dates', [16, 17, 18, 19]]])
  })
})
