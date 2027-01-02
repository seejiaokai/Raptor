// @vitest-environment jsdom
/* WHERE A LINE OF THE GROUND PROGRAMME STANDS (owner, D4882; D4785; engine/order.ts, engine/overlay.ts). A new time moves no line,
   whoever gives it and wherever. A drag puts that one line anywhere, on its own plan only. Auto sort and Sort all put every line, a dragged one too, by
   start: typed items on top as typed, then inputs as filed, no time last. An input that comes on, for the first time or again, goes to its time by
   the lines that show; no place is kept for a line that has left (D4882). An Undo puts the list back as it was. By the app's own controls. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { accept, amend, as, copyPlan, file, FRI, friday, live, load, meeting, moveTo, plainDay, plan, plans, publish, remove, said, save, settle, two, type, useFriday, version } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { addDayTpl, DAYTPL_CFG } from '../engine/daytpl'
import { dayDrafts, dayFromPlan } from '../engine/drafts'
import { DAYS } from '../engine/data'; import { INPUTS } from '../engine/inputs'
import { weekDates } from '../engine/editlog'
import { drawnGround } from '../engine/order'
import { alAttr, dayApproved, dayShownPendCount, signShown, verSigners } from '../engine/publish'
import { posKey } from '../engine/rowids'
import { CURWEEK } from '../engine/waves'
import { loadWeek, writeInputsBatch } from '../state/store'
import { FRESHADD } from '../state/view'
import { _timelineEntries, globalRedo, globalUndo } from '../undo/timeline'
import { askSortAll, pickDayTpl, sortAllCommit } from './board'
import { commonOrder } from './html'
import { commitChipMove } from './caldrag'
import { commitInput, commitNewInput, draftOf } from './inputedit'
import { writeSign } from './oilsign'
import { rowMark, rowPut, rowTake } from './reqdoor'
import { reqRowText } from './reqrow'

useMsqWorld(); useFriday()
const rows = (d: any = friday()) => drawnGround(d).map(x => x.row.prog).join(' ')
const at = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
const look = (id: string) => rows(dayFromPlan(FRI, dayDrafts(FRI).find((x: any) => String(x.id) === id)!.d, { id }).day)
const count = () => (dayApproved(FRI) ? dayShownPendCount(FRI) : 0)
const order = () => said().filter(l => /order changed/i.test(`${l.where} ${l.what}`)).map(l => l.who).join()
const see = (names: string, n: number, who = '') => expect([rows(), count(), order()]).toEqual([names, n, who])
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
const sort = async () => { press({ sortsec: `g.${FRI}` }); await settle() }
const undo = async () => { globalUndo(); await settle() }, redo = async () => { globalRedo(); await settle() }
const start = (p: string, t: string) => type(`gr:${FRI}.${at(p)}.str`, t)
const line = async (p: string, t = '09:00') => { press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1; await type(`gr:${FRI}.${i}.prog`, p); if (t) await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '16:00') }
/* its own window: the Inputs page's, the schedule's */
const retime = (t: string, title = 'Review') => save({ sTime: t, eTime: `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:00` }, title)
/* the lines that wear the just-added ring */
const ringed = () => [...FRESHADD].map(k => posKey(k, DAYS)).flatMap(k => (k ? [friday().ground[+k.split('.')[1]!].prog] : []))
/* away to another week and back, as a reload reads the saved day */
const again = async () => { const v = String(CURWEEK); loadWeek('20/07/2026'); await settle(); expect(String(CURWEEK)).not.toBe(v); loadWeek(v); await settle() }
let clock = 0
const by = (who: 'saber' | 'hunter') => { clock += 5; as(who, 8 + Math.floor(clock / 60), clock % 60) }
beforeEach(() => { plainDay(); friday().ground = []; clock = 0; as('saber', 7); DAYTPL_CFG.splice(0) })

describe('a new time moves no line', () => {
  it('on a typed item: it stays, through a reload and an Undo, till Auto sort', async () => {
    await line('BRIEF', '10:00'); await line('STORES', '11:00'); await start('STORES', '08:00'); expect(rows()).toBe('BRIEF STORES')
    await again(); expect(rows()).toBe('BRIEF STORES'); await undo(); expect([rows(), friday().ground[1].str]).toEqual(['BRIEF STORES', '11:00'])
    await redo(); expect(rows()).toBe('BRIEF STORES'); await sort(); expect(rows()).toBe('STORES BRIEF')
  })
  it('on an input\'s own row: the input gets the time (D739), the row stays, through a reload; one Undo for both', async () => {
    await line('BRIEF', '10:00'); await file(['pike']); expect(rows()).toBe('REVIEW BRIEF')
    expect(reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '14:00')).toBe('saved'); await settle()
    expect([rows(), meeting().s, friday().ground[0].str]).toEqual(['REVIEW BRIEF', 840, '14:00'])
    await again(); expect([rows(), friday().ground[0].str]).toEqual(['REVIEW BRIEF', '14:00'])
    await undo(); expect([rows(), meeting().s, friday().ground[0].str]).toEqual(['REVIEW BRIEF', 540, '09:00']); await redo(); expect([rows(), meeting().s]).toEqual(['REVIEW BRIEF', 840])
    await sort(); expect(rows()).toBe('BRIEF REVIEW')
  })
  it('…its time cleared, all day: it stays; a time that is none is refused and changes nothing', async () => {
    await line('BRIEF', '10:00'); await file(['pike']); expect(reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '2570')).toBe('refused'); await settle(); expect(rows()).toBe('REVIEW BRIEF')
    expect(reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '')).toBe('saved'); await settle(); expect([rows(), !!meeting().allday]).toEqual(['REVIEW BRIEF', true]); await again(); expect(rows()).toBe('REVIEW BRIEF')
  })
  it('on a published day the time alone waits, before Auto sort and after; put back, nothing', async () => {
    await line('BRIEF', '10:00'); await file(['pike']); await publish(); by('hunter')
    reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '14:00'); await settle(); see('REVIEW BRIEF', 1); await sort(); see('BRIEF REVIEW', 1)
    reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '09:00'); await settle(); expect(rows()).toBe('BRIEF REVIEW'); await sort(); see('REVIEW BRIEF', 0)
  })
})

describe('…nor an input\'s, whoever gives it and wherever', () => {
  const at3 = async () => { await line('STORES'); await line('BRIEF', '10:00'); await file(['pike']); expect(rows()).toBe('STORES REVIEW BRIEF') }
  it('in its window, earlier, later, all day and timed again; a reload; it rings nothing; Auto sort puts it at its time', async () => {
    await at3(); await publish(); FRESHADD.clear(); by('hunter')
    for (const t of ['11:00', '07:00']) { await retime(t); see('STORES REVIEW BRIEF', 1); await again(); see('STORES REVIEW BRIEF', 1) }
    await save({ allday: true }); expect(rows()).toBe('STORES REVIEW BRIEF'); await save({ allday: false, sTime: '11:00', eTime: '12:00' }); expect([rows(), ringed()]).toEqual(['STORES REVIEW BRIEF', []])
    await sort(); see('STORES BRIEF REVIEW', 1)
  })
  it('one filed since the day was last saved, which has no saved place: given one new time after another it stays where it came, a reload between or not', async () => {
    await at3(); await file(['badger'], 'Lunch'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
    for (const t of ['12:00', '07:00', '11:00']) { await retime(t, 'Lunch'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF'); await again(); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF') }
    await retime('09:00', 'Lunch'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
    await retime('12:00', 'Lunch'); await start('BRIEF', '10:30'); await retime('07:00', 'Lunch'); await again(); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
    await undo(); expect([rows(), meeting('Lunch').s]).toEqual(['STORES REVIEW LUNCH BRIEF', 720])
  })
  it('…two of them, one given a new time, then a third filed: nobody else moves', async () => {
    await at3(); await file(['badger'], 'Lunch'); await retime('12:00'); await retime('08:00', 'Lunch'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF'); await file(['pike'], 'Drill'); expect(rows()).toBe('STORES REVIEW LUNCH DRILL BRIEF'); await again(); expect(rows()).toBe('STORES REVIEW LUNCH DRILL BRIEF')
  })
  it('…moved to another day and back: it goes to the start it has then, and rings (D4882)', async () => {
    await at3(); await start('BRIEF', '10:30'); await retime('12:00'); FRESHADD.clear(); await moveTo(FRI - 1); expect(rows()).toBe('STORES BRIEF'); await moveTo(FRI); expect([rows(), ringed()]).toEqual(['STORES BRIEF REVIEW', ['REVIEW']])
  })
  it('…a day template put on: it is fitted in among its lines by the time it has now (D5001)', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); const t = addDayTpl(FRI, 'Usual')!.id; await file(['pike']); await retime('11:00'); expect(rows()).toBe('STORES REVIEW BRIEF'); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); expect(rows()).toBe('STORES BRIEF REVIEW')
    await retime('08:00'); await again(); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
})

describe('Auto sort', () => {
  it('his example: typed on top as typed, then the meetings as filed', async () => {
    await line('STORES'); await file(['pike']); await file(['badger'], 'Lunch'); await line('FOD'); expect(rows()).toBe('STORES REVIEW LUNCH FOD'); await sort(); expect(rows()).toBe('STORES FOD REVIEW LUNCH')
  })
  it('a dragged line too (his "A"); Undo gives the drag back', async () => {
    await line('STORES'); await file(['pike']); await drag('REVIEW', 'STORES'); expect(rows()).toBe('REVIEW STORES'); await sort(); expect(rows()).toBe('STORES REVIEW'); await undo(); expect(rows()).toBe('REVIEW STORES')
  })
  it('"as typed" is remembered through a sort: typed first, sorted under, given the other\'s start, sorted', async () => {
    await line('BRIEF', '10:00'); await line('BUS', '09:00'); await sort(); expect(rows()).toBe('BUS BRIEF'); await start('BRIEF', '09:00'); await sort(); expect(rows()).toBe('BRIEF BUS')
  })
  it('no time last, typed first', async () => {
    await file(['pike']); await save({ allday: true }); await line('Q', ''); await line('OWN', '10:00'); await sort(); expect(rows()).toBe('OWN Q REVIEW')
  })
  it('Sort all by the same rule; a list in order: "nothing to sort", no change', async () => {
    await line('BRIEF', '10:00'); await line('BUS', '09:00'); askSortAll(FRI); sortAllCommit(); await settle(); expect(rows()).toBe('BUS BRIEF')
    await publish(); await sort(); askSortAll(FRI); sortAllCommit(); await settle(); see('BUS BRIEF', 0)
  })
  it('an ALL AVAIL input stands on the Common Programme and is not asked: a list in order beside it stays as it is', async () => {
    await line('BRIEF', '10:00'); await file(['allavail'], 'Safety'); await line('OWN', '11:00'); await publish(); const was = friday().ground.map((g: any) => g.prog).join(); await sort(); expect(friday().ground.map((g: any) => g.prog).join()).toBe(was); see('BRIEF OWN', 0)
  })
})

describe('an input goes to its time', () => {
  it('filed, among its start as filed, under the typed', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await file(['pike']); await file(['badger'], 'Lunch'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
  })
  it('its other words, its end and its people move nothing', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await file(['pike'])
    await drag('REVIEW', 'STORES'); await save({ eTime: '15:00' }); await save({ remarks: 'ROOM 4' }); await save({}, 'Review', ['pike', 'badger']); expect(rows()).toBe('REVIEW STORES BRIEF')
    await again(); expect(rows()).toBe('REVIEW STORES BRIEF')
  })
  it('wearing the just-added ring as it comes; a new time by any door, or its other words, ring nothing', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await file(['pike']); FRESHADD.clear(); await save({ remarks: 'ROOM 4' }); expect([...FRESHADD]).toEqual([])
    reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '08:00'); await settle(); expect([...FRESHADD]).toEqual([]); await retime('11:00'); expect(rows()).toBe('STORES REVIEW BRIEF'); expect(ringed()).toEqual([])
    await moveTo(FRI - 1); await moveTo(FRI); expect(ringed()).toEqual(['REVIEW'])
  })
  it('…and so does one filed, one accepted for the first time, and one that went out, rejected and accepted: no change of the day beside it', async () => {
    await line('STORES'); FRESHADD.clear(); await file(['pike']); expect(ringed()).toEqual(['REVIEW']); await accept('x'); FRESHADD.clear(); await accept('g'); expect(ringed()).toEqual(['REVIEW'])
    FRESHADD.clear(); await file(['allavail'], 'Safety'); expect(ringed()).toEqual(['SAFETY']); await remove('Safety')
    await publish(); await accept('x'); FRESHADD.clear(); await accept('g'); expect(ringed()).toEqual(['REVIEW']); see('STORES REVIEW', 0); await accept('x'); expect(count()).toBe(1)
  })
  it('in a list out of time order: where it breaks the order least, of places as good the lowest', async () => {
    await line('TEN', '10:00'); await line('EIGHT', '08:00'); await file(['pike']); expect(rows()).toBe('TEN EIGHT REVIEW')
  })
  it('one drawn on the Common Programme, given to named people alone, comes to its time', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '10:00'); await file(['allavail'], 'Safety'); await line('LAST', '11:00'); expect(rows()).toBe('STORES BRIEF LAST'); await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES SAFETY BRIEF LAST')
  })
  it('two ALL AVAIL inputs of one start stand as filed on the Common Programme, whatever is dragged on the Ground Programme', async () => {
    await line('STORES'); await file(['allavail'], 'Safety'); await file(['allavail'], 'Lunch'); await line('BRIEF')
    const common = () => commonOrder(friday().allhands, friday().ground).filter(e => e.k === 'g').map(e => e.x.prog).join(' ')
    expect(common()).toBe('SAFETY LUNCH'); await accept('x', 'Safety'); await accept('g', 'Safety'); expect(common()).toBe('SAFETY LUNCH'); await publish(); await drag('BRIEF', 'STORES'); await sort(); expect(common()).toBe('SAFETY LUNCH'); see('STORES BRIEF', 0)
  })
})

describe('rejected, then accepted: to its time, like a new one (D4882)', () => {
  it('in a dragged list, on every plan: at its time, and the order waits, whoever accepted it named', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF', '08:00'); await drag('REVIEW', 'STORES'); expect(rows()).toBe('REVIEW STORES BRIEF'); await publish(); const { a, b } = await two()
    await accept('x'); expect(rows()).toBe('STORES BRIEF'); await accept('g'); see('STORES BRIEF REVIEW', 1, 'Saber'); await plan(a); see('STORES BRIEF REVIEW', 1, 'Saber'); await plan(b); see('STORES BRIEF REVIEW', 1, 'Saber')
  })
  it('…a pick between the two: each plan has it at its time, by its own lines', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF', '08:00'); const { a, b } = await two(); await drag('REVIEW', 'BRIEF'); expect(rows()).toBe('STORES BRIEF REVIEW')
    await accept('x'); await plan(a); expect(rows()).toBe('STORES BRIEF'); await accept('g'); expect(rows()).toBe('STORES BRIEF REVIEW'); expect(look(b)).toBe('STORES BRIEF REVIEW'); await plan(b); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('given another start meanwhile: at that one; an Auto sort between or not: by the rule', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); await drag('REVIEW', 'STORES'); await accept('x'); await retime('11:00'); await accept('g'); expect(rows()).toBe('STORES BRIEF REVIEW')
    await retime('09:00'); await accept('x'); await sort(); await accept('g'); expect(rows()).toBe('STORES REVIEW BRIEF')   // (nothing to sort: no step)
    await accept('x'); await drag('BRIEF', 'STORES'); await sort(); expect(rows()).toBe('STORES BRIEF'); await accept('g'); expect(rows()).toBe('STORES REVIEW BRIEF')
  })
  it('…so too on a day that went out with it dragged, through a reload', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); await drag('REVIEW', 'BRIEF'); expect(rows()).toBe('STORES BRIEF REVIEW'); await publish(); await accept('x'); await drag('BRIEF', 'STORES'); await sort(); await again(); await accept('g'); expect(rows()).toBe('STORES REVIEW BRIEF')
  })
})

describe('off the list while other lines are moved: at its time, by the lines that show (D4882)', () => {
  /* STORES 09:00, REVIEW 09:00 (a meeting), BRIEF 10:00, BUS 11:00, out */
  const four = async () => { await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); await line('BUS', '11:00'); expect(rows()).toBe('STORES REVIEW BRIEF BUS'); await publish() }
  const OFF: [string, () => Promise<unknown>, () => Promise<unknown>][] = [
    ['rejected and accepted', () => accept('x'), () => accept('g')],
    ['to another day and back', () => moveTo(FRI - 1), () => moveTo(FRI)],
  ]
  const MOVES: [string, [string, string][], string][] = [
    ['the last line to the top', [['BUS', 'STORES']], 'BUS STORES REVIEW BRIEF'],
    ['the line under it to the top', [['BRIEF', 'STORES']], 'BRIEF STORES REVIEW BUS'],
    ['the line under it to the foot', [['BRIEF', 'BUS']], 'STORES REVIEW BUS BRIEF'],
    ['the line over it to the foot', [['STORES', 'BUS']], 'REVIEW BRIEF BUS STORES'],
    ['two lines, each to the top', [['BRIEF', 'STORES'], ['BUS', 'BRIEF']], 'REVIEW BUS BRIEF STORES'],
    ['a line to the top and back', [['BUS', 'STORES'], ['BUS', 'BRIEF']], 'STORES REVIEW BRIEF BUS'],
  ]
  for (const [how, off, on] of OFF) it.each(MOVES)(`${how}; meanwhile %s`, async (_n, moves, end) => {
    await four(); by('hunter'); await off(); expect(rows()).toBe('STORES BRIEF BUS')
    by('saber'); for (const [p, q] of moves) await drag(p, q)
    by('hunter'); await on(); expect(rows()).toBe(end); await again(); expect(rows()).toBe(end)
    if (end === 'STORES REVIEW BRIEF BUS') see(end, 0)
  })
  const two2 = async () => { await line('EARLY', '08:00'); await file(['pike']); await file(['badger'], 'Lunch') }
  it('two off at once, a line moved between: both at their time', async () => {
    await two2(); await line('BUS', '11:00'); expect(rows()).toBe('EARLY REVIEW LUNCH BUS'); await publish()
    await accept('x'); await accept('x', 'Lunch'); await drag('BUS', 'EARLY'); expect(rows()).toBe('BUS EARLY'); await accept('g', 'Lunch'); await accept('g'); expect(rows()).toBe('BUS EARLY REVIEW LUNCH')
  })
  it('a line typed in, a line deleted, meanwhile: at its time by the lines there now', async () => {
    await four(); await accept('x'); await line('NEW', '12:00'); await drag('NEW', 'BRIEF'); press({ grdel: `${FRI}.${at('BRIEF')}` }); await settle()
    expect(rows()).toBe('STORES NEW BUS'); await accept('g'); expect(rows()).toBe('STORES REVIEW NEW BUS')
  })
  it('on a plan that never held it, its lines in another order: at its time by that plan\'s own lines', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await line('BUS', '11:00'); const { a, b } = await two()
    await drag('BUS', 'STORES'); expect(rows()).toBe('BUS STORES BRIEF'); await plan(a); await file(['pike']); expect(rows()).toBe('STORES REVIEW BRIEF BUS'); await publish()
    await plan(b); expect(rows()).toBe('BUS STORES REVIEW BRIEF')
  })
  it('rejected, a version loaded that lacks it, a line dragged, then accepted', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await line('BUS', '11:00'); await publish(); const orig = version()
    await file(['pike']); expect(rows()).toBe('STORES REVIEW BRIEF BUS'); expect(await amend()).toBe(true)
    await accept('x'); await load(orig); expect(rows()).toBe('STORES BRIEF BUS'); await drag('BUS', 'STORES'); await accept('g'); expect(rows()).toBe('BUS STORES REVIEW BRIEF')
  })
})

describe('where it comes is given by the day as it then stands, and new times leave it there (the faults of 31 Dec)', () => {
  const fileAt = async (who: string[], title: string, t: string, day: number | string = FRI, type = 'Meeting') => {
    const s = +t.slice(0, 2) * 60 + +t.slice(3), draft = draftOf({ person: who[0], type, title, date: 'Jul 17', yr: 2026, allday: false, s, e: s + 60, remarks: '' })
    const iso = typeof day === 'string' ? day : weekDates(CURWEEK)[day]!
    expect(commitInput(null, { ...draft, start: iso, end: iso } as any, who)).toBe(true); await settle()
  }
  const own = async (t: string, p = 'REVIEW') => { expect(reqRowText(`gr:${FRI}.${at(p)}.str`, t)).toBe('saved'); await settle() }

  describe('arriving while others are off', () => {
    const ends = async () => { await line('STORES', '08:00'); await line('BRIEF', '10:00') }
    const add = () => fileAt(['badger'], 'Lunch', '09:30')
    const together = 'STORES REVIEW LUNCH SAFETY BRIEF'
    const changeDay = () => type('gr:' + FRI + '.' + at('BRIEF') + '.rmks', 'ROOM 2')
    it.each(['before a save', 'saved before Lunch', 'saved after Lunch', 'both saves'])('two away, Lunch between, %s', async when => {
      await ends(); await file(['pike']); await fileAt(['hunter'], 'Safety', '09:45'); await publish()
      await moveTo(FRI - 1); await save({}, 'Safety', ['allavail'])
      if (when === 'saved before Lunch' || when === 'both saves') await changeDay()
      await add()
      if (when === 'saved after Lunch' || when === 'both saves') await type('gr:' + FRI + '.' + at('STORES') + '.rmks', 'ROOM 1')
      await save({}, 'Safety', ['hunter']); expect(rows()).toBe('STORES LUNCH SAFETY BRIEF')
      await moveTo(FRI); expect(rows()).toBe(together); await retime('07:00', 'Lunch'); await again(); expect(rows()).toBe(together)
    })
    it('two away with no typed lines, the other way back, after a save', async () => {
      await file(['pike']); await fileAt(['hunter'], 'Safety', '09:45'); await publish()
      await moveTo(FRI - 1); await moveTo(FRI - 1, 'Safety'); await add()
      await line('LAST', '16:00'); await moveTo(FRI); await moveTo(FRI, 'Safety'); await again()
      expect(rows()).toBe('REVIEW LUNCH SAFETY LAST')
    })
    it('two off, then a typed item and Lunch, one given a new time while off: each at the time it comes back with', async () => {
      await file(['pike']); await fileAt(['hunter'], 'Safety', '09:45'); await publish()
      await moveTo(FRI - 1); await moveTo(FRI - 1, 'Safety')
      await line('LAST', '16:00'); await add(); await retime('07:00', 'Safety')
      await moveTo(FRI, 'Safety'); await moveTo(FRI); await again()
      expect(rows()).toBe('SAFETY REVIEW LUNCH LAST')
    })
    it('two off, the only typed line deleted, then Lunch: each at the time it comes back with', async () => {
      await line('STORES', '08:00'); await file(['pike']); await fileAt(['hunter'], 'Safety', '09:45'); await publish()
      await moveTo(FRI - 1); await moveTo(FRI - 1, 'Safety')
      press({ grdel: FRI + '.' + at('STORES') }); await settle()
      await add(); await retime('14:00'); await moveTo(FRI); await moveTo(FRI, 'Safety')
      expect(rows()).toBe('LUNCH SAFETY REVIEW')
    })
    it('first two arrivals not yet saved, a later one filed while they are away', async () => {
      await ends(); await file(['pike']); await fileAt(['hunter'], 'Safety', '09:45')
      await moveTo(FRI - 1); await moveTo(FRI - 1, 'Safety'); await add()
      await moveTo(FRI); await moveTo(FRI, 'Safety'); expect(rows()).toBe(together)
      await retime('14:00'); await again(); expect(rows()).toBe(together)
    })
    it('on the parked plan too, looked at and picked while both are away', async () => {
      await ends(); await file(['pike']); await fileAt(['hunter'], 'Safety', '09:45'); const { a, b } = await two()
      await moveTo(FRI - 1); await save({}, 'Safety', ['allavail']); await add()
      expect(look(a)).toBe('STORES LUNCH BRIEF'); await plan(a); await moveTo(FRI); await save({}, 'Safety', ['hunter'])
      expect([rows(), look(b)]).toEqual([together, together]); await plan(b); await again(); expect(rows()).toBe(together)
    })
    it('a member gives a new time while away and returns after another was filed: at that time', async () => {
      signInAs('ranger'); await file([PID.ranger]); await moveTo(FRI - 1); await retime('14:00')
      as('saber', 9); await add(); signInAs('ranger'); await moveTo(FRI); await again(); expect(rows()).toBe('LUNCH REVIEW')
    })
    it('two rejected, the later one accepted first: both at their times', async () => {
      await ends(); await file(['pike']); await accept('x')
      await fileAt(['badger'], 'Lunch', '08:30'); await accept('x', 'Lunch'); await accept('g', 'Lunch'); await accept('g')
      expect(rows()).toBe('STORES LUNCH REVIEW BRIEF')
    })
    it('a deletion while away and its Undo bring the same input back, whole; moved back, it goes to its time', async () => {
      await ends(); await file(['pike']); await moveTo(FRI - 1); await retime('14:00')
      const before = structuredClone(meeting())
      await remove(); expect(meeting()).toBeUndefined(); await undo()
      expect(meeting()).toEqual(before); await moveTo(FRI); expect(rows()).toBe('STORES BRIEF REVIEW')
    })
    it('goes by the start it comes back with, not the one it left with or the day was saved with', async () => {
      await line('STORES', '08:00'); await line('BRIEF', '12:00'); await file(['pike']); await publish()
      await retime('11:00'); await moveTo(FRI - 1); await retime('08:30')
      await add(); await moveTo(FRI); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
    })
    it('on each plan the meeting that was away goes to the time it comes back with', async () => {
      await line('STORES', '08:00'); await line('BRIEF', '12:00'); await file(['pike']); const { a, b } = await two()
      await retime('11:00'); await moveTo(FRI - 1); await retime('08:30'); await add(); await plan(a); await moveTo(FRI)
      const want = 'STORES REVIEW LUNCH BRIEF'
      expect([rows(), look(b)]).toEqual([want, want])
    })
    it('one back beside another of the same start: as filed', async () => {
      await ends(); await file(['pike']); await publish(); await moveTo(FRI - 1)
      await file(['badger'], 'Lunch'); await moveTo(FRI); await retime('14:00'); await again()
      expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
    })
    it('a new time while away: at that time as it comes back', async () => {
      await ends(); await file(['pike']); await publish(); await moveTo(FRI - 1); await retime('14:00')
      await add(); await moveTo(FRI); expect(rows()).toBe('STORES LUNCH BRIEF REVIEW')
    })
  })
  const out = async () => { await line('BRIEF', '08:00'); await file(['pike']); expect(rows()).toBe('BRIEF REVIEW'); await publish(); by('hunter') }
  it.each([
    ['in its window', () => retime('14:00')], ['on its own row', () => own('14:00')],
  ] as [string, () => Promise<unknown>][])('1. filed after another was given a new time %s: between the two, after a reload too, and it stays; rejected and accepted, at the time it has by then', async (_n, later) => {
    await out(); await later(); await fileAt(['badger'], 'Lunch', '11:00'); expect(rows()).toBe('BRIEF LUNCH REVIEW'); await again(); expect(rows()).toBe('BRIEF LUNCH REVIEW')
    await retime('09:00'); expect(rows()).toBe('BRIEF LUNCH REVIEW'); await again(); expect(rows()).toBe('BRIEF LUNCH REVIEW'); await retime('07:00', 'Lunch'); await again(); expect(rows()).toBe('BRIEF LUNCH REVIEW')
    await accept('x', 'Lunch'); await accept('g', 'Lunch'); expect(rows()).toBe('LUNCH BRIEF REVIEW')
  })
  it('1. …moved in from another day', async () => {
    await out(); await fileAt(['badger'], 'Lunch', '11:00', FRI - 1); await retime('14:00'); await moveTo(FRI, 'Lunch'); expect(rows()).toBe('BRIEF LUNCH REVIEW'); await again(); expect(rows()).toBe('BRIEF LUNCH REVIEW')
  })
  it('1. the mirror: a 14:00 meeting moved to 08:00, another filed at 11:00', async () => {
    await line('BRIEF', '07:00'); await fileAt(['pike'], 'Review', '14:00'); await publish(); by('hunter'); await retime('08:00'); await fileAt(['badger'], 'Lunch', '11:00'); expect(rows()).toBe('BRIEF REVIEW LUNCH'); await again(); expect(rows()).toBe('BRIEF REVIEW LUNCH')
  })
  it('1. three filed one after another with new times between: each where the day then had its time, none moved by the next', async () => {
    await out(); await retime('14:00'); await fileAt(['badger'], 'Lunch', '11:00'); await retime('10:00'); await fileAt(['pike'], 'Drill', '10:30'); expect(rows()).toBe('BRIEF LUNCH REVIEW DRILL')   // out of order by then: where it breaks the order least, the lowest
    await retime('09:30', 'Lunch'); await fileAt(['badger'], 'Safety', '09:45'); expect(rows()).toBe('BRIEF LUNCH SAFETY REVIEW DRILL'); await again(); expect(rows()).toBe('BRIEF LUNCH SAFETY REVIEW DRILL')
    await retime('07:00', 'Drill'); await retime('17:00'); await retime('16:00', 'Safety'); expect(rows()).toBe('BRIEF LUNCH SAFETY REVIEW DRILL'); await again(); expect(rows()).toBe('BRIEF LUNCH SAFETY REVIEW DRILL')
    await remove('Lunch'); expect(rows()).toBe('BRIEF SAFETY REVIEW DRILL'); await undo(); expect(rows()).toBe('BRIEF LUNCH SAFETY REVIEW DRILL'); await again(); expect(rows()).toBe('BRIEF LUNCH SAFETY REVIEW DRILL')
  })
  it('2. a plan the meeting was never on: where the time it was filed with puts it there, though given another since (D5000); Auto sort there goes by its time of today', async () => {
    await line('BRIEF', '10:00'); const { a } = await two(); await file(['pike']); expect(rows()).toBe('REVIEW BRIEF'); await retime('14:00'); await sort(); expect(rows()).toBe('BRIEF REVIEW')
    expect(look(a)).toBe('REVIEW BRIEF'); await plan(a); expect(rows()).toBe('REVIEW BRIEF'); await sort(); expect(rows()).toBe('BRIEF REVIEW')
  })
  it('2. …and one filed on another plan after a meeting this plan holds got a new time: by the times as they are', async () => {
    await file(['pike']); const { a } = await two(); await retime('13:00'); await line('LATE', '15:00'); await fileAt(['badger'], 'Lunch', '09:00'); expect(rows()).toBe('LUNCH REVIEW LATE')
    await plan(a); expect(rows()).toBe('LUNCH REVIEW')
  })
  it('3. rejected, a version loaded, a line dragged and Auto sort pressed, accepted: to its time', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await publish(); const orig = version(); await file(['pike']); await drag('REVIEW', 'STORES'); expect(await amend()).toBe(true); expect(rows()).toBe('REVIEW STORES BRIEF')
    await accept('x'); await load(orig); expect(rows()).toBe('STORES BRIEF'); await drag('BRIEF', 'STORES'); await sort(); expect(rows()).toBe('STORES BRIEF'); await accept('g'); expect(rows()).toBe('STORES REVIEW BRIEF')
  })
  it('3. …with no sort: to its time all the same, the order waiting; a line dragged meanwhile, by the lines as they stand', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await publish(); const orig = version(); await file(['pike']); await drag('REVIEW', 'STORES'); expect(await amend()).toBe(true)
    await accept('x'); await load(orig); await accept('g'); see('STORES REVIEW BRIEF', 1, 'Saber')
    await accept('x'); await load(orig); await drag('BRIEF', 'STORES'); await accept('g'); expect(rows()).toBe('BRIEF STORES REVIEW')
  })
  it('its time cleared, then a return to the day: last, under a typed line with none', async () => {
    await line('BRIEF', '10:00'); await line('Q', ''); await file(['pike']); expect(rows()).toBe('REVIEW BRIEF Q')
    await save({ allday: true }); await moveTo(FRI - 1); await moveTo(FRI); expect(rows()).toBe('BRIEF Q REVIEW')
  })
  it('known besides: one with no time arrives last, under a typed line with none; an Other under Unavailable and back, at its time', async () => {
    await line('BRIEF', '10:00'); await line('Q', ''); await fileAt(['pike'], 'Review', '09:00', FRI - 1); await save({ allday: true }); await moveTo(FRI); expect(rows()).toBe('BRIEF Q REVIEW')
    await fileAt(['badger'], 'Lunch', '09:00', FRI, 'Other'); expect(rows()).toBe('LUNCH BRIEF Q REVIEW'); await drag('LUNCH', 'Q'); expect(rows()).toBe('BRIEF Q LUNCH REVIEW'); expect(await accept('x', 'Lunch')).toBe(true); expect(await accept('u', 'Lunch')).toBe(true); expect(rows()).toBe('BRIEF Q REVIEW')
    await drag('Q', 'BRIEF'); await again(); expect(await accept('x', 'Lunch')).toBe(true); expect(await accept('g', 'Lunch')).toBe(true); expect(rows()).toBe('LUNCH Q BRIEF REVIEW')
  })
  it('known besides: a member\'s own hand: Ranger gives his meeting a new time, then files another; the scheduler finds each where it came, and there it stays', async () => {
    await line('BRIEF', '08:00'); await fileAt([PID.ranger], 'Review', '09:00'); await publish()
    signInAs('ranger'); await retime('14:00'); await fileAt([PID.ranger], 'Lunch', '11:00')
    as('saber', 9); expect(rows()).toBe('BRIEF LUNCH REVIEW'); await again(); expect(rows()).toBe('BRIEF LUNCH REVIEW')
    signInAs('ranger'); await retime('09:00'); await retime('16:00', 'Lunch'); as('saber', 10); expect(rows()).toBe('BRIEF LUNCH REVIEW'); await again(); expect(rows()).toBe('BRIEF LUNCH REVIEW')
  })
  it('known besides: an ALL AVAIL input given to named people for the first time, its time changed meanwhile: to the time it has then', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '10:00'); await file(['allavail'], 'Safety'); await line('LAST', '11:00'); await retime('10:30', 'Safety'); await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES BRIEF SAFETY LAST')
    await again(); expect(rows()).toBe('STORES BRIEF SAFETY LAST'); await save({}, 'Safety', ['allavail']); await drag('LAST', 'STORES'); await save({}, 'Safety', ['pike']); expect(rows()).toBe('LAST STORES BRIEF SAFETY')
  })
  it('an ALL AVAIL input given to named people, then given a new time, the day saved between or not: it stays where it came; so do the next to come', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '10:00'); await file(['allavail'], 'Safety'); expect(rows()).toBe('STORES BRIEF')
    await save({}, 'Safety', ['pike']); expect(rows()).toBe('STORES SAFETY BRIEF'); await retime('14:00', 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF'); await again(); expect(rows()).toBe('STORES SAFETY BRIEF')
    await fileAt(['badger'], 'Lunch', '11:00'); await retime('07:00', 'Safety'); await again(); expect(rows()).toBe('STORES SAFETY BRIEF LUNCH')
  })
  it('…made ALL AVAIL again it is off the list, by its window or by its row; named again, at its time', async () => {
    await line('STORES', '08:00'); await line('BRIEF', '10:00'); await file(['pike'], 'Safety'); expect(rows()).toBe('STORES SAFETY BRIEF'); await save({}, 'Safety', ['allavail']); expect(rows()).toBe('STORES BRIEF')
    await save({}, 'Safety', ['pike']); expect(rowPut(`g:${FRI}.${at('SAFETY')}.+`, 'allavail')).toBe('done'); await settle(); expect(rows()).toBe('STORES BRIEF'); expect(rowTake(`g:${FRI}.${at('SAFETY')}`)).toBe('done'); await settle(); expect(rows()).toBe('STORES BRIEF')
    await drag('BRIEF', 'STORES'); expect(rowPut(`g:${FRI}.${at('SAFETY')}.+`, 'badger')).toBe('done'); await settle(); expect(rowTake(`g:${FRI}.${at('SAFETY')}`)).toBe('done'); await settle(); expect(rows()).toBe('BRIEF STORES SAFETY'); await retime('07:00', 'Safety'); await again(); expect(rows()).toBe('BRIEF STORES SAFETY')
  })
  it('its kind changed to leave and back, a line dragged meanwhile: at its time, with the ring', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await file(['pike']); await drag('REVIEW', 'BRIEF'); expect(rows()).toBe('STORES BRIEF REVIEW')
    const id = String(meeting().iid), kind = async (patch: object) => { const r = (INPUTS as any[]).find(x => String(x.iid) === id); expect(commitInput(r, { ...draftOf(r), ...patch } as any, ['pike'])).toBe(true); await settle() }; await kind({ type: 'Overseas Leave' }); expect(rows()).toBe('STORES BRIEF'); await drag('BRIEF', 'STORES'); FRESHADD.clear(); await kind({ type: 'Meeting', title: 'Review', allday: false, sTime: '09:00', eTime: '10:00' }); expect([rows(), ringed()]).toEqual(['BRIEF STORES REVIEW', ['REVIEW']])
    await again(); expect(rows()).toBe('BRIEF STORES REVIEW')
  })
  it('several that one press brings to the day: each finds the ones before it there', async () => {
    await line('BRIEF', '10:00'); await fileAt(['pike'], 'Drill', '09:00', FRI - 1); await fileAt(['badger'], 'Lunch', '09:00', FRI - 1); await fileAt(['pike'], 'Safety', '11:00', FRI - 1)
    const day = { date: 'Jul 17', yr: 2026 }; expect(writeInputsBatch(() => { for (const t of ['Safety', 'Lunch', 'Drill']) Object.assign(meeting(t), day) })).toBeTruthy(); await settle()
    expect(rows()).toBe('DRILL LUNCH BRIEF SAFETY'); await retime('15:00', 'Drill'); await again(); expect(rows()).toBe('DRILL LUNCH BRIEF SAFETY')
  })
  it('off by Unavailable, rejected and accepted: it wears the ring as it comes back', async () => {
    await line('BRIEF', '10:00'); await fileAt(['badger'], 'Lunch', '09:00', FRI, 'Other'); await accept('x', 'Lunch'); await accept('u', 'Lunch'); FRESHADD.clear(); await accept('x', 'Lunch'); expect(ringed()).toEqual([]); await accept('g', 'Lunch'); expect(ringed()).toEqual(['LUNCH'])
  })
})

describe('D4882: a new time leaves it where it came; off and on again it goes to the time it has then', () => {
  const sides = async () => { await line('STORES', '08:00'); await line('BRIEF', '10:00') }
  const middle = 'STORES REVIEW BRIEF', bottom = 'STORES BRIEF REVIEW'
  const chip = async (from: number, to: number) => {
    const dates = weekDates(CURWEEK)
    expect(commitChipMove({ iid: meeting().iid }, dates[from]!, dates[to]!)).toBe(true); await settle()
  }
  it('Ground + Inputs puts a new meeting on a published day once, through Undo and Redo', async () => {
    await sides(); await publish()
    const draft = draftOf({ person: 'pike', type: 'Meeting', title: 'Review', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
    expect(commitNewInput(draft, true)).toBe(true); await settle(); see(middle, 1)
    await undo(); see('STORES BRIEF', 0); await redo(); see(middle, 1)
    await retime('14:00'); await again(); see(middle, 1)
  })
  it('comes to its time on leaving Common by the row as well, including a second puck and ALL', async () => {
    await sides(); await file(['pike', 'all'])
    expect(rows()).toBe('STORES BRIEF')
    expect(rowTake(`g:${FRI}.${at('REVIEW')}.x0`)).toBe('done'); await settle(); expect(rows()).toBe(middle)
    await retime('14:00'); await again(); expect(rows()).toBe(middle)
    await undo(); await undo(); expect(rows()).toBe('STORES BRIEF')
    await redo(); await redo(); expect(rows()).toBe(middle)
  })
  it('a meeting given a new time goes away after another has landed above it, then returns: at the new time', async () => {
    await sides(); await file(['pike']); await retime('14:00'); await file(['badger'], 'Lunch')
    const both = 'STORES LUNCH REVIEW BRIEF'
    const back = 'STORES LUNCH BRIEF REVIEW'
    expect(rows()).toBe(both); await moveTo(FRI - 1); await moveTo(FRI); expect(rows()).toBe(back)
    await again(); expect(rows()).toBe(back)
  })
  it('no typed rows: the first given a new time, then away and back: under the later one', async () => {
    await file(['pike']); await file(['badger'], 'Lunch'); await retime('14:00'); expect(rows()).toBe('REVIEW LUNCH')
    await moveTo(FRI - 1); await moveTo(FRI); await again(); expect(rows()).toBe('LUNCH REVIEW')
  })
  it('a member moves a meeting away: one command, only Inputs and notices, Undo then Redo; moved back, at the time it has', async () => {
    await sides(); signInAs('ranger'); await file([PID.ranger]); await retime('14:00')
    const before = _timelineEntries().length
    await moveTo(FRI - 1); expect(rows()).toBe('STORES BRIEF')
    expect(_timelineEntries()).toHaveLength(before + 1)
    const changed = _timelineEntries().at(-1)!.forward.map(c => c.collection)
    expect(changed).toContain('inputs')
    expect(changed.filter(c => !['inputs', 'notices'].includes(c))).toEqual([])
    await undo(); expect(rows()).toBe(middle); await redo(); expect(rows()).toBe('STORES BRIEF')
    await moveTo(FRI); await again(); expect(rows()).toBe(bottom)
  })
  it.each(['moved', 'common'])('a saved row %s away, really sorted without it, back at 14:00', async how => {
    await sides(); await file(['pike']); await drag('REVIEW', 'STORES')
    if (how === 'common') await save({}, 'Review', ['allavail']); else await moveTo(FRI - 1)
    await retime('14:00'); await drag('BRIEF', 'STORES'); await sort(); await again()
    if (how === 'common') await save({}, 'Review', ['pike']); else await moveTo(FRI)
    expect(rows()).toBe('STORES BRIEF REVIEW'); await retime('07:00'); await again(); expect(rows()).toBe('STORES BRIEF REVIEW')
  })
  it('two meetings leave before any day save, one with a new time: each back at the time it has', async () => {
    await sides(); await file(['pike']); await retime('14:00'); await file(['badger'], 'Lunch')
    const both = 'STORES LUNCH REVIEW BRIEF'
    expect(rows()).toBe(both)
    await moveTo(FRI - 1); await moveTo(FRI - 1, 'Lunch'); await again(); await moveTo(FRI)
    await moveTo(FRI, 'Lunch'); await again(); expect(rows()).toBe('STORES LUNCH BRIEF REVIEW')
  })
  it('on a copied plan a new meeting goes away and back on each side of a pick: at the time it has, on every plan', async () => {
    await sides(); const { a, b } = await two()
    await file(['pike']); await moveTo(FRI - 1); await plan(a); await retime('14:00'); await moveTo(FRI)
    expect(rows()).toBe(bottom); expect(look(b)).toBe(bottom); await plan(b); expect(rows()).toBe(bottom)
  })
  it('all the lines it stood among were deleted: at its time each time it comes', async () => {
    await line('STORES', '08:00'); await file(['pike']); await start('STORES', '08:15')
    await moveTo(FRI - 1); press({ grdel: FRI + '.' + at('STORES') }); await settle()
    await line('BRIEF', '10:00'); await moveTo(FRI); expect(rows()).toBe('REVIEW BRIEF')
    await retime('14:00'); await again(); expect(rows()).toBe('REVIEW BRIEF')
    await moveTo(FRI - 1); await moveTo(FRI); expect(rows()).toBe('BRIEF REVIEW')
  })
  it('a second absence, a new time given between, with no day save: at the new time', async () => {
    await sides(); await file(['pike']); await drag('REVIEW', 'STORES'); await moveTo(FRI - 1)
    await drag('BRIEF', 'STORES'); await sort(); await moveTo(FRI); expect(rows()).toBe(middle)
    await retime('14:00'); await moveTo(FRI - 1); await moveTo(FRI); await again(); expect(rows()).toBe(bottom)
  })
  it('a cancelled Calendar drag records nothing', async () => {
    await sides(); await file(['pike']); await retime('14:00')
    const before = _timelineEntries().length, iso = weekDates(CURWEEK)[FRI]!
    expect(commitChipMove({ iid: meeting().iid }, iso, iso)).toBe(false)
    await settle(); expect(_timelineEntries()).toHaveLength(before); await again(); expect(rows()).toBe(middle)
  })
  it('a Calendar drag away and back before a day save, a new time on the other day: at that time, and it stays', async () => {
    await sides(); await file(['pike']); expect(rows()).toBe(middle)
    await chip(FRI, FRI - 1); await retime('14:00'); await again(); await chip(FRI - 1, FRI)
    expect(rows()).toBe(bottom); await retime('07:00'); await again(); expect(rows()).toBe(bottom)
  })
  it('a member leaves Ground for Common before a day save, then comes back after a new time: at that time, and it stays', async () => {
    await sides(); signInAs('ranger'); await file([PID.ranger]); expect(rows()).toBe(middle)
    await save({}, 'Review', [PID.ranger, 'allavail']); expect(rows()).toBe('STORES BRIEF')
    await retime('14:00'); await again(); await save({}, 'Review', [PID.ranger])
    expect(rows()).toBe(bottom); await retime('07:00'); expect(rows()).toBe(bottom)
  })
  it('while a meeting is away before any day save, a line is dragged: at its time by the lines as they stand', async () => {
    await sides(); await file(['pike']); await moveTo(FRI - 1); await drag('STORES', 'BRIEF'); await moveTo(FRI)
    expect(rows()).toBe('BRIEF STORES REVIEW')
  })
  it('returns after a real sort while away, then gets another time', async () => {
    await sides(); await file(['pike']); await drag('REVIEW', 'STORES'); await moveTo(FRI - 1)
    await drag('BRIEF', 'STORES'); await sort(); await moveTo(FRI); expect(rows()).toBe(middle)
    await retime('14:00'); await again(); expect(rows()).toBe(middle)
  })
  it('rejected, given a new time, accepted: at that time', async () => {
    await sides(); await file(['pike']); expect(await accept('x')).toBe(true); expect(rows()).toBe('STORES BRIEF')
    await retime('14:00'); await accept('g'); expect(rows()).toBe(bottom)
  })
  it('dragged, made ALL AVAIL, rejected and accepted there, named again: at its time', async () => {
    await sides(); await file(['pike']); await drag('REVIEW', 'STORES')
    await save({}, 'Review', ['allavail']); await accept('x'); await accept('g'); await save({}, 'Review', ['pike'])
    expect(rows()).toBe(middle)
  })
  it('a sorted absence followed by a return from Common freezes the return, not a later start', async () => {
    await sides(); await file(['pike']); await drag('REVIEW', 'STORES')
    await save({}, 'Review', ['allavail']); await drag('BRIEF', 'STORES'); await sort()
    await save({}, 'Review', ['pike']); expect(rows()).toBe(middle); await retime('14:00'); await again(); expect(rows()).toBe(middle)
  })
  it('a published Common input moved away and the day saved comes back, the four names too', async () => {
    await sides(); await file(['allavail']); await publish()
    const out = { ...verSigners(FRI, version()) }
    expect(Object.values(out).filter(Boolean)).toHaveLength(4)
    for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber)
    await settle()
    const signed = signShown(FRI)
    expect(Object.values(signed).filter(Boolean)).toHaveLength(4)
    await moveTo(FRI - 1); await start('STORES', '08:15')
    await moveTo(FRI); await start('STORES', '08:00'); await again()
    expect(at('REVIEW')).toBeGreaterThanOrEqual(0)
    expect([count(), signShown(FRI), verSigners(FRI, version())]).toEqual([0, signed, out])
  })
  it('on the plan that never held it a new time in between changes no look, and the pick agrees with the look (D5000)', async () => {
    await sides(); const { a, b } = await two(); await file(['pike']); expect(look(a)).toBe(middle)
    await retime('14:00'); expect(look(a)).toBe(middle); await plan(a); expect(rows()).toBe(middle)
    await retime('07:00'); expect(rows()).toBe(middle); await plan(b); expect(rows()).toBe(middle)
  })
  it('a first return from Common after a sort is followed by another meeting in the same gap', async () => {
    await sides(); await file(['pike']); await drag('REVIEW', 'STORES'); await save({}, 'Review', ['allavail'])
    await drag('BRIEF', 'STORES'); await sort(); await save({}, 'Review', ['pike']); await file(['badger'], 'Lunch')
    expect(rows()).toBe('STORES REVIEW LUNCH BRIEF'); await retime('14:00'); expect(rows()).toBe('STORES REVIEW LUNCH BRIEF')
  })
  it('one away and back with a new time does not move the other, given a new time meanwhile', async () => {
    await sides(); await file(['pike']); await file(['badger'], 'Lunch'); await retime('14:00')
    await moveTo(FRI - 1); await retime('07:00', 'Lunch'); await moveTo(FRI)
    expect(rows()).toBe('STORES LUNCH BRIEF REVIEW')
  })
  it('an Other on the Inputs page goes under Unavailable and back at a different time: at that time', async () => {
    await sides(); await file(['pike']); await save({ type: 'Other', goes: 'u' }); expect(rows()).toBe('STORES BRIEF')
    await retime('14:00'); await save({ goes: 'g' }); expect(rows()).toBe(bottom)
  })
  it('a new date range keeps only one row and a new time moves none', async () => {
    await sides(); await file(['pike'], 'Review', FRI + 1); await retime('14:00')
    await save({ end: weekDates(CURWEEK)[FRI + 2] }); await again(); expect(rows()).toBe(middle)
    expect(DAYS.flatMap((d: any) => d.ground.filter((g: any) => g.src === meeting().iid))).toHaveLength(1)
  })
  it('CX and its removal do not move a line or break the return to the published day', async () => {
    await sides(); await file(['pike']); await publish()
    const cx = async (on: boolean) => { expect(rowMark(`g:${FRI}.${at('REVIEW')}`, 'cx', on, 'weather')).toBe('done'); await settle() }
    await cx(true); await retime('14:00'); expect(rows()).toBe(middle); await cx(false); await retime('09:00'); see(middle, 0)
  })
})

describe('what was done is not forgotten', () => {
  const two2 = async () => { await line('EARLY', '08:00'); await file(['pike']); await file(['badger'], 'Lunch') }
  const own = async (t: string, p = 'REVIEW') => { expect(reqRowText(`gr:${FRI}.${at(p)}.str`, t)).toBe('saved'); await settle() }
  it('a meeting deleted, the day then changed, both Undone: it is back on the programme, in its place', async () => {
    await two2(); await drag('LUNCH', 'EARLY'); await publish(); by('hunter'); await remove('Lunch'); await own('09:30'); await undo(); await undo(); see('LUNCH EARLY REVIEW', 0)
    await remove('Lunch'); await start('EARLY', '07:00'); await undo(); await undo(); see('LUNCH EARLY REVIEW', 0); await again(); see('LUNCH EARLY REVIEW', 0)
  })
  it('a dragged one given another start in its window, the day then changed, both Undone: where it was dragged', async () => {
    await two2(); await drag('REVIEW', 'EARLY'); await publish(); by('hunter'); await retime('11:00'); await own('09:30'); expect(rows()).toBe('REVIEW EARLY LUNCH'); await undo(); await undo(); see('REVIEW EARLY LUNCH', 0)
  })
  it('…and given its old start again by its window, the day saved between or not: there too, and nothing waits (D98); on another day and back: at its time, and the order waits (D4882)', async () => {
    await two2(); await drag('REVIEW', 'EARLY'); await publish(); by('hunter'); await retime('11:00'); expect(rows()).toBe('REVIEW EARLY LUNCH'); await retime('09:00'); see('REVIEW EARLY LUNCH', 0); await again(); see('REVIEW EARLY LUNCH', 0)
    await retime('11:00'); await own('07:30', 'LUNCH'); await retime('09:00'); expect(rows()).toBe('REVIEW EARLY LUNCH'); await own('09:00', 'LUNCH'); see('REVIEW EARLY LUNCH', 0); await moveTo(FRI - 1); expect(rows()).toBe('EARLY LUNCH'); await moveTo(FRI); see('EARLY REVIEW LUNCH', 1, 'Hunter')
  })
  it.each([['one dragged over the other first', true], ['in time order', false]] as const)('two rejected, two accepted, %s: at their time, as filed, on every plan; the four names stay only on the very day that was signed', async (_, dragged) => {
    await two2(); if (dragged) await drag('LUNCH', 'REVIEW'); expect(rows()).toBe(dragged ? 'EARLY LUNCH REVIEW' : 'EARLY REVIEW LUNCH'); await publish(); await line('ADDED', '13:00'); for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber); const signed = JSON.stringify(signShown(FRI)); const { a, b } = await two()
    for (const [x, y] of [['Lunch', 'Review'], ['Review', 'Lunch']] as const) {
      by('hunter'); await accept('x', x); await accept('x', y); await plan(live() === a ? b : a); await accept('g', y); await accept('g', x); expect([rows(), look(live() === a ? b : a)]).toEqual(['EARLY REVIEW LUNCH ADDED', 'EARLY REVIEW LUNCH ADDED'])
    }
    /* (dragged, the day is no longer the one that was signed: its names fall, as at any change of the day; "ADDED" waits either way, the order beside it) */
    await plan(a); expect([rows(), JSON.stringify(signShown(FRI))]).toEqual(['EARLY REVIEW LUNCH ADDED', dragged ? JSON.stringify({ cur: '', sked: '', plan: '', appr: '' }) : signed]); expect(count()).toBe(dragged ? 2 : 1)
  })
  it('in a list out of time order, a meeting given another start moves no other line', async () => {
    await line('TEN', '10:00'); await line('EIGHT', '08:00'); await file(['pike']); await publish(); await save({ sTime: '08:00' }); await file(['badger'], 'Lunch'); await line('END', '12:00'); expect(rows()).toBe('TEN EIGHT REVIEW LUNCH END'); await retime('11:00'); expect(rows()).toBe('TEN EIGHT REVIEW LUNCH END'); await again(); expect(rows()).toBe('TEN EIGHT REVIEW LUNCH END')
  })
  it.each([
    ['given another start', () => retime('13:00'), 'LUNCH TEN REVIEW EIGHT'], ['given one twice', async () => { await retime('12:00'); await retime('13:00') }, 'LUNCH TEN REVIEW EIGHT'], ['deleted', () => remove(), 'LUNCH TEN EIGHT'],
    ['moved to another day', () => moveTo(FRI - 1), 'LUNCH TEN EIGHT'], ['rejected', () => accept('x'), 'LUNCH TEN EIGHT'],
  ] as [string, () => Promise<unknown>, string][])('…nor one filed since the day was last saved, when another is %s; a reload and Undo or not', async (_, act, want) => {
    await line('TEN', '10:00'); await file(['pike']); await retime('11:00'); await sort(); await line('EIGHT', '08:00'); expect(rows()).toBe('TEN REVIEW EIGHT')
    await file(['badger'], 'Lunch'); expect(rows()).toBe('LUNCH TEN REVIEW EIGHT'); await act(); expect(rows()).toBe(want); await again(); expect(rows()).toBe(want)
  })
  it('one filed after another was given a new start: the first stays where it went', async () => {
    await line('TEN', '10:00'); await file(['pike']); await retime('11:00'); await line('EIGHT', '08:00'); await retime('13:00'); const was = rows(); expect(was).toBe('REVIEW TEN EIGHT')
    for (const [t, p] of [['Lunch', '09:00'], ['Safety', '12:00'], ['Drill', '14:00']] as const) { await file(['badger'], t); await retime(p, t); expect(rows().split(' ').filter(x => was.includes(x)).join(' ')).toBe(was) }
  })
  it('a published meeting changed and given back the start it went out with, by every road but off and on again: nothing waits (D98); off and on, the order waits till it is dragged back (D4882)', async () => {
    await line('STORES'); await file(['pike']); await drag('REVIEW', 'STORES'); await publish(); const back = async () => { await retime('09:00'); see('REVIEW STORES', 0); await again(); see('REVIEW STORES', 0) }
    await own('14:00'); await back()                                                                          // typed on its row, then its window
    await own('08:00'); await own('07:00'); await retime('11:00'); await back()
    await retime('11:00'); await accept('x'); await accept('g'); expect(rows()).toBe('STORES REVIEW')         // its window, off and on again, its window
    await retime('09:00'); see('STORES REVIEW', 1, 'Saber'); await again(); see('STORES REVIEW', 1, 'Saber'); await drag('REVIEW', 'STORES'); see('REVIEW STORES', 0)
  })
  it('…and on a day not out, typed on its row and then given in its window: where it stood', async () => {
    await line('STORES'); await file(['pike']); await drag('REVIEW', 'STORES'); await own('14:00'); expect(rows()).toBe('REVIEW STORES'); await retime('09:00'); expect(rows()).toBe('REVIEW STORES')
  })
  it('the ring goes by the line and has its whole time each time: a line added to the Common Programme and dragged at once; a meeting that comes a second time five seconds after the first', async () => {
    const at = (k: string) => [...FRESHADD].map(x => posKey(x, DAYS)).some(x => x === `ap:${FRI}.${k}.prog`)
    friday().allhands = [{ rid: 'c1', prog: 'SODB', str: '07:00', end: '07:30', who: [] }, { rid: 'c2', prog: 'MET', str: '08:00', end: '08:30', who: [] }]; await settle(); FRESHADD.clear()
    press({ padd: String(FRI) }); await settle(); expect(friday().allhands).toHaveLength(3); expect(at('2')).toBe(true); arrow(`mv:p.${FRI}.2`, `mv:p.${FRI}.0`); await settle(); expect([at('0'), at('2')]).toEqual([true, false])
    await line('TEN', '10:00'); await file(['pike']); const now = Date.now(), put = async () => { await accept('x'); await accept('g') }; vi.useRealTimers(); vi.useFakeTimers({ now, toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    try { FRESHADD.clear(); await put(); vi.advanceTimersByTime(5000); await put(); vi.advanceTimersByTime(1500); expect(ringed()).toEqual(['REVIEW']); vi.advanceTimersByTime(6000); expect(ringed()).toEqual([]) }
    finally { vi.useRealTimers(); vi.useFakeTimers({ now, toFake: ['Date'] }) }
  })
  it('a dragged one made ALL AVAIL, then Undone: where it was dragged; given to named people again: at its time', async () => {
    await two2(); await drag('REVIEW', 'EARLY'); await publish(); by('hunter'); await save({}, 'Review', ['allavail']); expect(rows()).toBe('EARLY LUNCH'); await undo(); see('REVIEW EARLY LUNCH', 0)
    await save({}, 'Review', ['allavail']); await start('EARLY', '08:30'); await save({}, 'Review', ['pike']); await start('EARLY', '08:00'); see('EARLY REVIEW LUNCH', 1, 'Hunter')
  })
  it('an Auto sort with nothing to move is no step: a deletion Undone after it is back in its place', async () => {
    await two2(); await drag('REVIEW', 'EARLY'); await publish(); by('hunter'); await remove(); expect(rows()).toBe('EARLY LUNCH'); await sort(); await undo(); see('REVIEW EARLY LUNCH', 0)
  })
  it('a version loaded without a meeting filed since: it stays on, and on every plan (turned 1 Jan 27: the load took it off)', async () => {
    await line('EARLY', '08:00'); await publish(); const v = version(); await file(['pike']); expect(await amend()).toBe(true); const { a, b } = await two(); await load(v); expect(rows()).toBe('EARLY REVIEW'); await plan(a); expect(rows()).toBe('EARLY REVIEW'); await plan(b); expect(rows()).toBe('EARLY REVIEW')
  })
  it('a start typed on a meeting\'s own row is marked while it waits and once it is out; typed back, no mark (D2619)', async () => {
    const mark = () => alAttr(`gr:${FRI}.${at('REVIEW')}.str`)
    await line('ITEM', '09:30'); await file(['pike', 'badger']); await publish(); by('hunter'); await own('09:45'); expect([count(), mark()]).toEqual([1, expect.stringContaining('data-alp')]); await own('09:00'); expect([count(), mark()]).toEqual([0, ''])
    await retime('09:10'); await own('09:45'); await accept('x'); await accept('g'); expect(mark()).toContain('data-alp'); expect(await amend()).toBe(true); expect(mark()).toContain('data-alc')
  })
  it('the ring goes with the meeting: a line dragged over it, and the Undo', async () => {
    await line('ITEM', '09:30'); await line('LAST', '11:00'); FRESHADD.clear(); await file(['pike']); expect(ringed()).toEqual(['REVIEW']); await drag('LAST', 'REVIEW'); expect([rows(), ringed()]).toEqual(['LAST REVIEW ITEM', ['REVIEW']]); await undo(); expect([rows(), ringed()]).toEqual(['REVIEW ITEM LAST', ['REVIEW']])
  })
})

describe('the plans', () => {
  it('a start typed on a meeting\'s row on one plan and typed back: the other plan, dragged, is the very day that went out', async () => {
    await line('STORES'); await file(['pike']); await drag('REVIEW', 'STORES'); await publish(); const { a } = await two()
    for (const t of ['14:00', '09:00']) { reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, t); await settle() } see('REVIEW STORES', 0); await plan(a); see('REVIEW STORES', 0)
  })
  it('a drag is its own plan\'s; a plan nobody touched is the very day it was', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); const { a, b } = await two(); await drag('BRIEF', 'STORES'); await start('STORES', '12:00')
    await plan(a); expect(rows()).toBe('STORES REVIEW BRIEF'); await plan(b); expect(rows()).toBe('BRIEF STORES REVIEW')
  })
  it('an input\'s new time moves its row on no plan, whichever door gave it; the look shows the same', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); await drag('BRIEF', 'STORES'); const { a } = await two()
    reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '08:00'); await settle(); expect(rows()).toBe('BRIEF STORES REVIEW'); const seen = look(a); await plan(a); expect([seen, rows()]).toEqual(['BRIEF STORES REVIEW', 'BRIEF STORES REVIEW']); await retime('12:00'); expect([rows(), look(plans().find(p => p !== a)!)]).toEqual(['BRIEF STORES REVIEW', 'BRIEF STORES REVIEW'])
  })
  it('one filed while another plan is in use comes to its time on each', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); const { a, b } = await two(); await drag('BRIEF', 'STORES'); await file(['pike']); expect(rows()).toBe('BRIEF STORES REVIEW'); await plan(a); expect(rows()).toBe('STORES REVIEW BRIEF'); await plan(b); expect(rows()).toBe('BRIEF STORES REVIEW')
  })
  it('a deleted one is on none; its Undo brings each sheet back whole', async () => {
    await line('STORES'); await file(['pike']); await drag('REVIEW', 'STORES'); const { a, b } = await two(); await remove(); await plan(a); expect(rows()).toBe('STORES'); await undo(); await undo(); expect([live(), rows()]).toEqual([b, 'REVIEW STORES']); await plan(a); expect(rows()).toBe('REVIEW STORES')
  })
  it('a third plan copied from a dragged one; an older version loaded; a day template of a dragged day', async () => {
    await line('STORES'); await line('FOD'); await publish(); const v = version(); await drag('FOD', 'STORES'); const { a, b: c } = await two(); expect(rows()).toBe('FOD STORES'); await sort(); await plan(a); expect(rows()).toBe('FOD STORES'); await plan(c); expect(rows()).toBe('STORES FOD')
    await plan(a); await load(v); see('STORES FOD', 0)
  })
  it('…the template puts the rows on in the order they were drawn in', async () => {
    await line('STORES'); await line('FOD'); await drag('FOD', 'STORES'); const t = addDayTpl(FRI, 'Usual')!.id; await sort(); expect(rows()).toBe('STORES FOD'); expect(pickDayTpl(FRI, t)).toBe('applied'); await settle(); expect(rows()).toBe('FOD STORES')
  })
})

describe('"Order changed": counted and named', () => {
  it('a drag is one, its maker\'s; dragged back, none; a time typed and sorted, the time alone', async () => {
    await line('STORES'); await line('FOD'); await line('BRIEF', '10:00'); await publish(); by('hunter'); await drag('FOD', 'STORES'); see('FOD STORES BRIEF', 1, 'Hunter'); await drag('FOD', 'STORES'); see('STORES FOD BRIEF', 0)
    await start('STORES', '11:00'); see('STORES FOD BRIEF', 1); await sort(); see('FOD BRIEF STORES', 1)
  })
  it('published out of order, then sorted: an order, the sorter\'s', async () => {
    await line('BRIEF', '10:00'); await line('BUS', '09:00'); await publish(); by('hunter'); await sort(); see('BUS BRIEF', 1, 'Hunter')
  })
  it('given the other\'s start and dragged over it against the rule: an order beside the time', async () => {
    await line('STORES'); await line('BRIEF', '10:00'); await publish(); by('saber'); await start('BRIEF', '09:00'); see('STORES BRIEF', 1); by('hunter'); await drag('BRIEF', 'STORES'); see('BRIEF STORES', 2, 'Hunter')
  })
  it('turned by one, turned back by another, that Undone: the first again; by Redo none', async () => {
    await line('STORES'); await line('FOD'); await publish(); by('saber'); await drag('FOD', 'STORES'); by('hunter'); await drag('FOD', 'STORES'); see('STORES FOD', 0); await undo(); see('FOD STORES', 1, 'Saber'); await redo(); see('STORES FOD', 0)
  })
  it('two hands whose moves both still stand: both are named', async () => {
    await line('STORES'); await line('FOD'); await line('KIT', '10:00'); await line('RADIO', '10:00'); await publish(); by('saber'); await drag('FOD', 'STORES'); by('hunter'); await drag('RADIO', 'KIT'); await settle()
    expect([rows(), count()]).toEqual(['FOD STORES RADIO KIT', 1]); expect(order()).toBe('Saber, Hunter')
  })
  it('a new time is never "Order changed", for whoever gave it, whoever picks a plan, or on a third plan made before the day went out', async () => {
    await line('EARLY', '08:00'); await file(['pike']); await drag('REVIEW', 'EARLY'); const { a, b } = await two(); await copyPlan(); await publish(); by('saber'); await retime('11:00'); see('REVIEW EARLY', 1)
    by('hunter'); for (const p of [a, b]) { await plan(p); see('REVIEW EARLY', 1) } reqRowText(`gr:${FRI}.${at('REVIEW')}.str`, '10:00'); await settle(); await plan(a); see('REVIEW EARLY', 1); await retime('09:00'); see('REVIEW EARLY', 0)
  })
  it('given a new time by one, sorted by another, the time then put back: the order is the sorter\'s', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); await publish(); by('saber'); await retime('11:00'); by('hunter'); await sort(); see('STORES BRIEF REVIEW', 1); by('saber'); await retime('09:00'); see('STORES BRIEF REVIEW', 1, 'Hunter')
  })
  it('what stood on a plan as the day went out is whoever\'s brought it in', async () => {
    await line('STORES'); await file(['pike']); const { a } = await two(); await drag('REVIEW', 'STORES'); await plan(a); const other = plans().find(p => p !== a)!; await publish(); by('hunter'); await plan(other); see('REVIEW STORES', 1, 'Hunter')
  })
  it('one put on again on another plan, at its time: whoever accepted it, and whoever dragged, never who picks', async () => {
    await line('STORES'); await file(['pike']); await line('BRIEF'); expect(rows()).toBe('STORES REVIEW BRIEF'); await publish(); const { a, b } = await two()
    by('saber'); await accept('x'); await drag('BRIEF', 'STORES'); await plan(a); await accept('g'); see('STORES BRIEF REVIEW', 1, 'Saber'); by('hunter'); await plan(b); see('BRIEF STORES REVIEW', 1, 'Saber')
  })
  it('two people\'s meetings, turned on a plan before the day went out, both rejected and accepted since: as filed on that plan too, no order for anybody', async () => {
    await file(['pike']); by('hunter'); await file(['badger'], 'Lunch'); expect(rows()).toBe('REVIEW LUNCH'); const { a, b } = await two(); await drag('LUNCH', 'REVIEW'); await plan(a); await publish()
    by('saber'); await accept('x'); await accept('g'); by('hunter'); await accept('x', 'Lunch'); await accept('g', 'Lunch'); see('REVIEW LUNCH', 0); by('saber'); await plan(b); see('REVIEW LUNCH', 0)
  })
  it('a meeting filed on a published day turns nothing but itself in', async () => {
    await line('BRIEF', '10:00'); await line('STORES', '08:00'); await publish(); by('hunter'); await file(['pike']); expect([count(), order()]).toEqual([1, ''])
  })
})
