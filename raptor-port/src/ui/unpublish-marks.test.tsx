// @vitest-environment jsdom
/* [UNPUBLISH-MARKS] (1 Jan 27, three readers of pull request 1088, blind to each other): an amendment withdrawn hands the
   day back to the version before it, and the marks are made again against THAT version. They were only ever taken off:
   a real change stood unmarked, an unchanged name went out marked, and a mark of the earlier amendment was lost
   (D98, D101, D2618, D2619, AM20, AM37c). The count was right throughout. */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, FRONT, friday, plainDay, said, useFriday } from '../test-support/waiting-doors'
import { press, route } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, daySnapOf } from '../engine/publish'
import { slotVal } from '../engine/slots'
import { remarkDay } from '../state/holderbase'
import { writeSlot } from '../state/store'
import { dayHTML, viewDayHTML } from './html'
import * as K from '../test-support/ground-load-kit'
const { THU, FRI, card, drag, file, go, inp, line, pend, pub, redo, save, settle, span, txt, undo, ver } = K

useMsqWorld()
useFriday()
beforeEach(async () => {
  plainDay(); as('saber', 7); (INPUTS as any[]).splice(0)
  for (const d of DAYS as any[]) d.ground = []
  await settle(); await go(FRI)
})

/** the button a scheduler presses, never the command behind it */
const withdraw = async () => {
  await go(FRI); expect(dayHTML(FRI, true)).toContain(`data-unpub="${FRI}"`)
  route({ unpub: String(FRI) }); await settle()
}
/** the next amendment out, and really out */
const amend = async (n: number) => { expect(await K.amend(n), 'the amendment goes out').toBe(true) }
const cut = async (p: string) => { press({ grdel: `4.${typed(p)}` }); await settle(); expect(typed(p)).toBe(-1) }
const typed = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
/** this day's marks of one book, a row's hidden name written R (the meeting) or by what is typed on it */
const marks = (book: any) => {
  const out: Record<string, number> = {}
  for (const k of Object.keys(book || {})) {
    if (!/^([a-z]*:)?4\./.test(k)) continue
    let s = k
    for (const g of friday().ground as any[]) if (g.rid) s = s.replace(g.rid, g.src ? 'R' : g.prog)
    out[s] = +book[k]
  }
  return out
}
const waiting = () => Object.keys(marks(SCHED.pending)).sort()
const wentOut = () => marks(daySnapOf(FRI, ver(FRI))!.c)
/** every mark the day holds, to compare one moment with another */
const book = () => JSON.stringify([marks(SCHED.pending), marks(SCHED.changes), marks(SCHED.added)].map(m => Object.entries(m).sort()))
/** what is painted on the meeting's own line */
const painted = (issued: boolean) => {
  const box = document.createElement('div'); box.innerHTML = issued ? viewDayHTML(FRI) : dayHTML(FRI, true)
  const line = [...box.querySelectorAll('.pl-row')].find(r => r.textContent?.includes('REVIEW'))!
  return [...line.querySelectorAll(issued ? '[data-alc]' : '[data-aln]')].map(e => e.textContent)
}

describe('a meeting that left in the withdrawn amendment and came back changed: the box that changed is the one marked', () => {
  const off: Record<string, [() => Promise<unknown>, () => Promise<unknown>]> = {
    'moved to Thursday and back': [async () => { await span(THU); await go(FRI) }, async () => { await span(FRI); await go(FRI) }],
    'rejected and accepted': [() => card('x', FRI), () => card('g', FRI)],
  }
  const edit: Record<string, [() => Promise<unknown>, string]> = {
    'a remark': [() => save({ remarks: 'bring kit' }), 'gr:4.R.rmks'],
    'another person': [() => save({}, 'Review', ['shaft']), 'g:4.R'],
    'a new start': [() => txt(`gr:4.${friday().ground.findIndex((g: any) => g.src)}.str`, '08:30'), 'gr:4.R.str'],
  }
  for (const [how, [away, back]] of Object.entries(off)) for (const [what, [change, want]] of Object.entries(edit))
    it(`${how}, ${what}`, async () => {
      await line(FRI, 'BASE', '16:00'); await file(['pike'], FRI); await pub(FRI)
      await away(); await amend(FRI)
      await back(); await change(); await withdraw()
      expect([pend(FRI), said().length]).toEqual([1, 1])
      expect(waiting()).toEqual([want])
      await amend(FRI)
      expect(wentOut()).toEqual({ [want]: 1 })
    })
})

it('as painted: a meeting taken off by AL1, back at a new time: the time is marked, waiting and gone out', async () => {
  await file(['pike'], FRI); await pub(FRI); await card('x', FRI); await amend(FRI)
  await card('g', FRI); await save({ sTime: '09:15' }); await withdraw()
  expect([pend(FRI), painted(false)]).toEqual([1, ['09:15']])
  await amend(FRI)
  expect(painted(true)).toEqual(['09:15'])
})

it('as painted: a meeting AL1 added, its times changed since: one mark, on its name', async () => {
  await pub(FRI); await file(['pike'], FRI); await amend(FRI)
  await save({ sTime: '09:10', eTime: '10:20' }); await withdraw()
  expect([pend(FRI), painted(false)]).toEqual([1, ['REVIEW']])
  await amend(FRI)
  expect([(SCHED.als as any[]).at(-1).units, painted(true)]).toEqual([1, ['REVIEW']])
})

describe("an earlier amendment's own mark stands through the withdrawal of the next", () => {
  it('a person added in AL1; the meeting rejected in AL2, accepted again, AL2 withdrawn and put out for something else', async () => {
    await file(['pike'], FRI); await pub(FRI)
    await save({}, 'Review', ['pike', 'shaft']); await amend(FRI)
    const was = wentOut(); expect(Object.values(was)).toEqual([1])
    await card('x', FRI); await amend(FRI); await card('g', FRI); await withdraw()
    expect([pend(FRI), waiting(), marks(SCHED.changes)]).toEqual([0, [], was])
    await line(FRI, 'BRIEF', '13:00'); await amend(FRI)
    expect(Object.fromEntries(Object.entries(wentOut()).filter(([k]) => k.includes('.R')))).toEqual(was)
  })
  it('a meeting AL1 added; AL2 took it off: its name wears AL1 again, not AL2', async () => {
    await pub(FRI); await file(['pike'], FRI); await amend(FRI)
    await card('x', FRI); await amend(FRI); await card('g', FRI); await withdraw()
    expect([pend(FRI), marks(SCHED.changes), marks(SCHED.added)]).toEqual([0, { 'gr:4.R.prog': 1 }, {}])
    await line(FRI, 'BRIEF', '13:00'); await amend(FRI)
    expect(wentOut()['gr:4.R.prog']).toBe(1)
  })
  it('a new time in AL1, another in AL2: AL2 withdrawn, the time waits; typed back to AL1, it wears AL1', async () => {
    await line(FRI, 'BASE', '11:00'); await pub(FRI); const k = `gr:4.${typed('BASE')}.str`
    await txt(k, '11:30'); await amend(FRI); await txt(k, '12:00'); await amend(FRI); await withdraw()
    expect([pend(FRI), waiting(), marks(SCHED.changes)]).toEqual([1, ['gr:4.BASE.str'], {}])
    await txt(k, '11:30')
    expect([pend(FRI), waiting(), marks(SCHED.changes)]).toEqual([0, [], { 'gr:4.BASE.str': 1 }])
  })
})

describe('what is not a meeting', () => {
  it('a line taken off by AL1 leaves one removal waiting, and no second one once AL1 is out again', async () => {
    await line(FRI, 'BASE', '11:00'); await line(FRI, 'STORES', '12:00'); await pub(FRI)
    await cut('STORES'); await amend(FRI); await withdraw()
    expect(pend(FRI)).toBe(1)
    expect(waiting().filter(k => k.startsWith('del:'))).toHaveLength(1)
    await amend(FRI)
    expect(Object.keys(wentOut()).filter(k => k.startsWith('del:'))).toHaveLength(1)
  })
  it('a line AL1 added and deleted after the withdrawal: nothing waits and no removal is marked', async () => {
    await line(FRI, 'BASE', '11:00'); await pub(FRI); await line(FRI, 'STORES', '12:00'); await amend(FRI); await withdraw()
    expect(pend(FRI)).toBe(1)
    await cut('STORES')
    expect([pend(FRI), waiting(), marks(SCHED.added)]).toEqual([0, [], {}])
  })
  it('an order AL1 changed waits once, and not at all where it was dragged back before the withdrawal', async () => {
    await line(FRI, 'BASE', '11:00'); await line(FRI, 'STORES', '11:00'); await pub(FRI)
    await drag(FRI, 'STORES', 'BASE'); await amend(FRI); await withdraw()
    expect([pend(FRI), waiting().filter(k => k.startsWith('mov:')).length]).toEqual([1, 1])
    await amend(FRI); await drag(FRI, 'STORES', 'BASE'); await withdraw()
    expect([pend(FRI), waiting(), marks(SCHED.added)]).toEqual([0, [], {}])
  })
  it('a name on a flight: changed in AL1, changed again after, withdrawn: one mark on the seat', async () => {
    const put = async (who: string) => { writeSlot(FRONT, who); await settle() }
    const was = slotVal(FRONT); await pub(FRI)
    await put('split'); await amend(FRI); await put('ignite'); await withdraw()
    expect([pend(FRI), waiting().length]).toEqual([1, 1])
    await put(was)
    expect([pend(FRI), waiting()]).toEqual([0, []])
  })
})

describe('the withdrawal is one step, of one day', () => {
  it('Undo puts every mark back as it stood, Redo makes the new ones again', async () => {
    await file(['pike'], FRI); await pub(FRI); await card('x', FRI); await amend(FRI)
    await card('g', FRI); await save({ sTime: '09:15' })
    const before = book(); await withdraw(); const after = book()
    expect(after).not.toBe(before)
    await undo(); expect(book()).toBe(before)
    await redo(); expect(book()).toBe(after)
  })
  it("another published day's marks are not touched", async () => {
    await line(THU, 'BASE', '11:00'); await pub(THU); await txt('gr:3.0.str', '11:30')
    const thu = () => JSON.stringify([SCHED.pending, SCHED.changes, SCHED.added].map(m => Object.keys(m).filter(k => /^([a-z]*:)?3\./.test(k)).sort()))
    const was = thu(); expect(was).toContain('.str')
    await file(['pike'], FRI); await pub(FRI); await card('x', FRI); await amend(FRI); await card('g', FRI); await withdraw()
    expect(thu()).toBe(was)
  })
  it('the Original withdrawn leaves a draft with no amendment mark on it', async () => {
    await file(['pike'], FRI); await pub(FRI); await save({ sTime: '09:15' }); await withdraw()
    expect([pend(FRI), marks(SCHED.changes)]).toEqual([-1, {}])
  })
})

it('a busy day: after each withdrawal the marks are what they would be made afresh', async () => {
  await line(FRI, 'BASE', '11:00'); await line(FRI, 'STORES', '12:00')
  await file(['pike'], FRI); await file(['shaft'], FRI, FRI, 'Lunch', 12); await pub(FRI)
  await txt(`gr:4.${typed('BASE')}.rmks`, 'ROOM 2'); await card('x', FRI, 'Lunch'); await line(FRI, 'FOD', '12:00'); await amend(FRI)
  await card('g', FRI, 'Lunch'); await save({ sTime: '12:30' }, 'Lunch'); await card('x', FRI); await drag(FRI, 'FOD', 'STORES'); await amend(FRI)
  await card('g', FRI); await save({ remarks: 'bring kit' }); await txt(`gr:4.${typed('BASE')}.rmks`, '')
  for (let n = 2; n > 0; n--) {
    await withdraw(); const now = book(), count = pend(FRI)
    remarkDay(FRI)
    expect([book(), pend(FRI)], `AL${n} withdrawn`).toEqual([now, count])
  }
})
