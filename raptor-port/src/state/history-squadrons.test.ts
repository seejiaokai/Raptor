// @vitest-environment jsdom
/* WHOSE HISTORY A LINE ABOUT AN ABSENCE IS IN, AND UNDER WHOM (D263, D2243; round 15, 23 Dec 26). Each squadron's history tells
   the days a man of the line is ITS man: the days the line reached by the people in it after the change, the days it left by
   the people in it before, each copy filed under a man who is that squadron's there. Ranger is 149's from Thu 16 Jul; Hunter
   stays 142's. */
import { describe, expect, it } from 'vitest'
import { moveMan, signInAs, useMsqWorld } from '../test-support/msq-world'
import { ELOG, elogClear, elogFlush, elogLoad, lineRuns, type ELogRow } from '../engine/editlog'
import { store } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { movableRecords, moveRecords, recordsAt, setCell } from '../leavewar/state/store'
import { commitInput, draftOf } from '../ui/inputedit'
import { globalRedo, globalUndo } from '../undo'
import { enterSquadron, writeInputs } from './store'

useMsqWorld()
const RANGER = 'bane', HUNTER = 'prowler'
const D = (n: number) => `2026-07-${n}`
const wipe = () => { elogFlush(); for (const k of store.keys('elog:')) store.set(k, null); elogClear() }
const nums = (rs: ReadonlyArray<readonly [string, string]>) => rs.flatMap(([a, b]) => { const out: number[] = []; for (let n = +a.slice(8); n <= +b.slice(8); n++) out.push(n); return out })
/* a squadron's lines of one sort: whose, the days reached, the days left (kept only where they are not the same days) */
const told = (u: string, want: RegExp | 'undo' | 'redo') => {
  elogFlush(); enterSquadron(u)
  return ELOG.rows.filter((r: ELogRow) => (want instanceof RegExp ? !r.rv && want.test(r.lbl) : r.rv === want)).map(r => [r.sub, nums(lineRuns(r).now), nums(lineRuns(r).was)])
}
const days = (u: string, want: 'undo' | 'redo') => told(u, want).flatMap(x => x[1] as number[]).sort((a, b) => a - b)
/* an input of these men, 15 to 17 Jul unless it says otherwise; then Ranger's move is saved */
const world = (men: string[], more: object = {}) => {
  signInAs('saber')
  expect(writeInputs(() => { INPUTS.push({ iid: 'own', type: 'LL', people: men.map(p => ({ p })), date: 'Jul 15', endDate: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip', ...more } as any) })).toBe(true)
  expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  wipe()
  return INPUTS.find(x => x.iid === 'own')! as any
}
const save = (r: any, change: object, men: string[]) => { expect(commitInput(r, { ...draftOf(r), ...change }, men)).toBe(true) }
const KINDS = ['Meeting', 'LL', 'CSE'] as const

/* his D4432: a save that takes a leave off every day it had in a squadron tells that squadron it was shortened, and nothing else
   the save changed; a squadron whose days it still covers hears it all */
describe('cut back as something else of it changes (D4432)', () => {
  const lines = (u: string) => { elogFlush(); enterSquadron(u); return ELOG.rows.filter(r => !r.rv).map(r => [r.lbl.split(' · ').pop(), nums(lineRuns(r).now), nums(lineRuns(r).was)]).sort() }
  it.each([['remarks', { remarks: 'Private' }], ['times', { allday: false, sTime: '10:00', eTime: '12:00' }], ['type', { type: 'OL' }]])('to the 15th, its %s changed: 149 hears of the days alone, 142 of both', (what, change) => {
    save(world([RANGER]), { ...change, end: D(15) }, [RANGER])
    expect(lines('u149').map(x => x[0])).toEqual(['dates'])
    expect(lines('u142').map(x => x[0]).sort()).toEqual(['dates', what].sort())
    expect(lines('u142').flatMap(x => x[1] as number[])).toEqual([15, 15])
  })
  it('to the 16th: 149 still has a day of it, and hears the new remark', () => {
    save(world([RANGER]), { remarks: 'Private', end: D(16) }, [RANGER])
    expect(lines('u149').map(x => x[0])).toEqual(['dates', 'remarks'])
    expect(lines('u142').map(x => x[0])).toEqual(['dates', 'remarks'])
  })
  it('off 142’s days instead: 142 hears of the days alone, 149 of both', () => {
    save(world([RANGER]), { remarks: 'Private', start: D(16) }, [RANGER])
    expect(lines('u142').map(x => x[0])).toEqual(['dates'])
    expect(lines('u149').map(x => x[0])).toEqual(['dates', 'remarks'])
  })
  it('off 149’s days onto new ones of 142’s: 142 hears the remark, on the days it now has', () => {
    save(world([RANGER], { date: 'Jul 16' }), { remarks: 'Private', start: D(13), end: D(14) }, [RANGER])
    expect(lines('u149').map(x => x[0])).toEqual(['dates'])
    expect(lines('u142')).toEqual([['dates', [13, 14], []], ['remarks', [13, 14], []]])
  })
})

describe('a leave across the move', () => {
  it('begun a day earlier: the dates’ line, its Undo and its Redo, each squadron on its own days', () => {
    const r = world([RANGER])
    save(r, { start: D(14) }, [RANGER])
    for (const f of [globalUndo, globalRedo]) expect(f().ok).toBe(true)
    expect(told('u142', / · dates$/)).toEqual([[RANGER, [14, 15], [15]]])
    expect([days('u142', 'undo'), days('u142', 'redo')]).toEqual([[14, 15], [14, 15]])
    expect(told('u149', / · dates$/)).toEqual([[RANGER, [16, 17], []]])
    expect([days('u149', 'undo'), days('u149', 'redo')]).toEqual([[16, 17], [16, 17]])
  })
  it('its times, and then the leave itself deleted: told in both', () => {
    const r = world([RANGER])
    save(r, { allday: false, half: 'am' }, [RANGER])
    expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(r), 1) })).toBe(true)
    for (const [u, on] of [['u142', [15]], ['u149', [16, 17]]] as const) {
      expect(told(u, / · times$/), u).toEqual([[RANGER, on, []]])
      expect(told(u, / deleted · /), u).toEqual([[RANGER, on, []]])
    }
  })
})

describe('an input of Ranger and Hunter: Hunter is 142’s on all three days', () => {
  it.each(KINDS.flatMap(k => [[k, RANGER, HUNTER], [k, HUNTER, RANGER]] as const))('%s, %s listed before %s: 142 told all three, 149 the two that are Ranger’s, under Ranger', (type, a, b) => {
    const r = world([a, b], { type })
    save(r, { remarks: 'Private', start: D(14) }, [a, b])
    expect(told('u142', / · remarks$/)).toEqual([[a, [15, 16, 17], []]])
    expect(told('u142', / · dates$/)).toEqual([[a, [14, 15, 16, 17], [15, 16, 17]]])
    expect(told('u149', / · remarks$/)).toEqual([[RANGER, [16, 17], []]])
    expect(told('u149', / · dates$/)).toEqual([[RANGER, [16, 17], []]])
  })
})

describe('an input handed from Ranger to Hunter', () => {
  it.each(KINDS)('%s: 142 told it is Hunter’s, 149 told its man lost the days that were its own, and so its Undo', type => {
    const r = world([RANGER], { type })
    save(r, {}, [HUNTER])
    expect(globalUndo().ok).toBe(true)
    expect(told('u142', / · whose$/)).toEqual([[HUNTER, [15, 16, 17], [15]]])
    expect(days('u142', 'undo')).toEqual([15, 16, 17])
    expect(told('u149', / · whose$/)).toEqual([[RANGER, [16, 17], []]])
    expect(days('u149', 'undo')).toEqual([16, 17])
  })
})

describe('one man put in or taken out while the input changes', () => {
  /* (both squadrons, his and the meeting's: his D4514. 142, whose meeting it is, heard nothing of either) */
  it('put in as it moves from the 15th to the 16th: on the 16th alone, in both', () => {
    const r = world([HUNTER], { type: 'Meeting', endDate: undefined })
    save(r, { start: D(16) }, [HUNTER, RANGER])
    expect(told('u142', / · added$/)).toEqual([[RANGER, [16], []]])
    expect(told('u149', / · added$/)).toEqual([[RANGER, [16], []]])
  })
  it('taken out as it moves on and changes kind: on the days he had, by the name it had', () => {
    const r = world([HUNTER, RANGER], { type: 'Meeting', date: 'Jul 16' })
    save(r, { type: 'Training', start: D(20), end: D(21) }, [HUNTER])
    for (const u of ['u142', 'u149']) {
      expect(told(u, / · taken out$/), u).toEqual([[RANGER, [16, 17], []]])
      expect(ELOG.rows.filter(x => / · taken out$/.test(x.lbl)).map(x => [x.lbl, x.itype]), u).toEqual([['Ranger · Meeting 16 Jul–17 Jul · taken out', 'Meeting']])
    }
  })
})


/* A LINE ABOUT AN INPUT AS A WHOLE, shared by several or led by ALL AVAIL, IS ABOUT THE PEOPLE WHO ARE IN IT BEFORE AND AFTER THE
   PRESS (four blind reads and the design of 23 Dec 26). Who stands first in the list decides nothing; a man put in or taken out
   by the same press is told that, on his own days, and nothing of what the input became. */
describe('an input as a whole', () => {
  const ALL = 'allavail'
  /* a meeting of these men on one day, or as `more` says; Ranger is 149's from the 16th */
  const meeting = (men: string[], day: number, more: object = {}) => {
    signInAs('saber')
    expect(commitInput(null, draftOf({ person: men[0], type: 'Meeting', date: `Jul ${day}`, yr: 2026, allday: true, remarks: 'Trip', ...more } as any), men)).toBe(true)
    expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
    wipe()
    return INPUTS.find(x => x.remarks === 'Trip')! as any
  }
  /* every day a squadron is told on, reached or left */
  const on = (u: string, want: RegExp | 'undo') => [...new Set(told(u, want).flatMap(x => [...x[1] as number[], ...x[2] as number[]]))].sort((a, b) => a - b)
  const words = (u: string) => { elogFlush(); enterSquadron(u); const got = ELOG.rows.map(r => `${r.sub}: ${r.lbl}${r.from || r.to ? ` ${r.from} → ${r.to}` : ''}`).sort(); enterSquadron('u142'); return got }

  it.each([[[HUNTER, ALL, RANGER]], [[HUNTER, RANGER, ALL]], [[ALL, HUNTER, RANGER]]])('of %j, re-worded and undone: told in both squadrons, each under a named man of its own', men => {
    const r = meeting(men, 17)
    save(r, { remarks: 'Private' }, men)
    expect(globalUndo().ok).toBe(true)
    expect([told('u142', / · remarks$/), told('u149', / · remarks$/), on('u142', 'undo'), on('u149', 'undo')]).toEqual([[[HUNTER, [17], []]], [[RANGER, [17], []]], [17], [17]])
  })
  it.each([[[HUNTER, ALL, RANGER]], [[ALL, HUNTER, RANGER]]])('of %j, deleted: told in both', men => {
    const r = meeting(men, 17)
    expect(writeInputs(() => { INPUTS.splice(INPUTS.indexOf(r), 1) })).toBe(true)
    expect([on('u142', / deleted · /), on('u149', / deleted · /)]).toEqual([[17], [17]])
  })
  it.each([[[RANGER, ALL]], [[ALL, RANGER]]])('of %j, put from Wed 15 to Fri 17 Jul: 142 told the day it left, 149 the day it reached', men => {
    const r = meeting(men, 15)
    save(r, { start: D(17), end: D(17) }, men)
    expect([on('u142', / · dates$/), on('u149', / · dates$/)]).toEqual([[15], [17]])
  })
  it.each([[RANGER, ALL, 'u149'], [RANGER, HUNTER, 'u149'], [ALL, RANGER, 'u142']])('%s’s meeting of the 17th given to %s: %s told it lost it', (had, gets, u) => {
    const r = meeting([had], 17)
    save(r, {}, [gets])
    expect(on(u, / · whose$/)).toEqual([17])
  })
  const NEW = { allday: false, half: '', sTime: '10:00', eTime: '11:00', remarks: 'Private' }
  it('Ranger’s given to Hunter with new hours and a new remark: 149 hears its man lost it, and nothing of hours he never had', () => {
    const r = meeting([RANGER], 17)
    save(r, NEW, [HUNTER])
    expect(words('u149')).toEqual([`${RANGER}: Meeting 17 Jul · whose Ranger → Hunter`])
  })
  it('Ranger taken out with new hours and a new remark: 149 hears he is out, and no more', () => {
    const r = meeting([RANGER, HUNTER], 17)
    save(r, NEW, [HUNTER])
    expect(words('u149')).toEqual([`${RANGER}: Ranger · Meeting 17 Jul · taken out`])
    expect(told('u142', / · taken out$/), '142, whose meeting it is (D4514)').toEqual([[RANGER, [17], []]])
  })
  it('…and with new days: the same, though the meeting went on elsewhere', () => {
    const r = meeting([HUNTER, RANGER], 15, { endDate: 'Jul 17' })
    save(r, { start: D(20), end: D(21) }, [HUNTER])
    expect(words('u149')).toEqual([`${RANGER}: Ranger · Meeting 15 Jul–17 Jul · taken out`])
  })
  it('Ranger put in while its remark changes: 149 hears he was added, and not of a remark he was never in', () => {
    const r = meeting([HUNTER], 17)
    save(r, { remarks: 'Private' }, [HUNTER, RANGER])
    expect(words('u149')).toEqual([`${RANGER}: Ranger · Meeting 17 Jul · added`])
    expect(told('u142', / · added$/), '142, whose meeting it is (D4514)').toEqual([[RANGER, [17], []]])
    expect(told('u142', / · remarks$/)).toEqual([[HUNTER, [17], []]])
  })
  it('ALL AVAIL put in, and taken out, beside men of two squadrons: told in the input’s own squadron', () => {
    const r = meeting([HUNTER, RANGER], 17)
    save(r, {}, [HUNTER, RANGER, ALL])
    expect([told('u142', / · added$/), told('u149', / · added$/)]).toEqual([[[ALL, [17], []]], []])
    save(r, {}, [HUNTER, RANGER])
    expect([told('u142', / · taken out$/), told('u149', / · taken out$/)]).toEqual([[[ALL, [17], []]], []])
  })
  /* (no new input can name nobody; one kept from before inputs held a list of people still may) */
  it('that names nobody: told as a line about nobody always was, in the squadron on screen', () => {
    signInAs('saber')
    expect(writeInputs(() => { INPUTS.push({ iid: 'none', type: 'Meeting', date: 'Jul 17', yr: 2026, allday: true, remarks: 'Trip' } as any) })).toBe(true)
    wipe()
    expect(writeInputs(() => { INPUTS.find(x => x.iid === 'none')!.remarks = 'Private' })).toBe(true)
    expect(told('u142', / · remarks$/).map(x => x[1])).toEqual([[17]])
  })
  /* (only one who may write in every squadron of a shared input may change it: state/perms.ts inputWhoProblem. The one thing left
     to anybody else is to take themselves out, D755) */
  it('left by Ranger, 142’s still, though its day is one of 149’s: told in both, on that day (D4512, D4514)', () => {
    const r = meeting([HUNTER, RANGER], 17)
    signInAs('ranger'); wipe()
    save(r, {}, [HUNTER])
    expect([told('u142', / · taken out$/), told('u149', / · taken out$/)]).toEqual([[[RANGER, [17], []]], [[RANGER, [17], []]]])
  })
  /* THE ROW SAYS WHICH IT IS ABOUT, so no reader works it out from the man it is filed under */
  it('its row says so, after a reload too; a man put in or out, a hand-over and one man’s input do not', () => {
    const marks = () => { elogFlush(); enterSquadron('u142'); elogLoad(); return ELOG.rows.map(r => [r.lbl.split(' · ').pop(), (r as any).all ?? 0]).sort() }
    const r = meeting([HUNTER, 'stiff'], 15)
    save(r, { remarks: 'Private' }, [HUNTER, 'stiff'])
    expect(marks()).toEqual([['remarks', 1]])
    wipe(); save(r, {}, [HUNTER]); save(r, { remarks: 'Trip' }, [HUNTER]); save(r, {}, ['stiff'])
    expect(marks()).toEqual([['remarks', 0], ['taken out', 0], ['whose', 0]])
    wipe(); save(r, { remarks: 'Private' }, [ALL])
    expect(marks()).toEqual([['remarks', 1], ['whose', 0]])
  })
})

/* (Astra's finding 9: the war's own door takes a bid off a day that is 149's by now and lands it on one that is still 142's) */
it('a waiting bid moved from the 17th to the 15th: 142 told where it landed, 149 the day it left', () => {
  signInAs('saber')
  expect(setCell(RANGER, D(17), 'LL')).toBe(true)
  expect(moveMan(RANGER, 'u149')).toMatchObject({ ok: true })
  wipe()
  expect(moveRecords(movableRecords([{ personId: RANGER, date: D(17) }]), -2)).toBe('moved')
  expect(recordsAt(RANGER, D(15)).filter(r => r.kind === 'request')).toHaveLength(1)
  expect(told('u142', /moved from/)).toEqual([[RANGER, [15], []]])
  expect(told('u149', /moved from/)).toEqual([[RANGER, [17], []]])
})
