// @vitest-environment jsdom
/* WHOSE AN "ORDER CHANGED" IS, ONCE AN INPUT THAT COMES AGAIN GOES TO ITS TIME (D4882, D4780, D4781, D4785; engine/waiting.ts). An input that comes
   on is its bringer's act on the order of every pair it is in; a drag, a sort, or the pick that brought in a plan on which the lines already stood so
   are their makers'. One that comes back to the place it went out in turns nothing. By the app's own controls. */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { accept, as, file, FRI, friday, moveTo, plainDay, plan, plans, publish, said, save, settle, two, type, useFriday } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { DAYTPL_CFG } from '../engine/daytpl'
import { drawnGround } from '../engine/order'
import { dayApproved, dayShownPendCount } from '../engine/publish'

useMsqWorld(); useFriday()
const rows = () => drawnGround(friday()).map(x => x.row.prog).join(' ')
const at = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
const count = () => (dayApproved(FRI) ? dayShownPendCount(FRI) : 0)
const order = () => said().filter(l => /order changed/i.test(`${l.where} ${l.what}`)).map(l => l.who).join()
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
const line = async (p: string, t = '09:00') => { press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1; await type(`gr:${FRI}.${i}.prog`, p); if (t) await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '16:00') }
let clock = 0
const by = (who: 'saber' | 'hunter') => { clock += 5; as(who, 8 + Math.floor(clock / 60), clock % 60) }
beforeEach(() => { plainDay(); friday().ground = []; clock = 0; as('saber', 7); DAYTPL_CFG.splice(0) })

describe('"Order changed" is whoever turned two lines, an input put on again among them', () => {
  const four = async () => { await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); await line('BUS', '11:00'); expect(rows()).toBe('STORES REVIEW BRIEF BUS'); await publish() }
  it.each([
    ['rejects and accepts it', () => accept('x'), () => accept('g')],
    ['moves it to another day and back', () => moveTo(FRI - 1), () => moveTo(FRI)],
  ] as [string, () => Promise<unknown>, () => Promise<unknown>][])('Hunter %s, Saber drags BUS to the top meanwhile: Saber for the lines that stood, Hunter for the one he put under BUS; BUS dragged back, nobody', async (_n, off, on) => {
    await four(); by('hunter'); await off(); by('saber'); await drag('BUS', 'STORES'); by('hunter'); await on()
    expect([rows(), count(), order()]).toEqual(['BUS STORES REVIEW BRIEF', 1, 'Saber, Hunter'])
    by('saber'); await drag('BUS', 'BRIEF'); expect([rows(), count(), order()]).toEqual(['STORES REVIEW BRIEF BUS', 0, ''])
  })
  const pair = async () => { await line('BASE', '11:00'); await file(['pike']); await drag('REVIEW', 'BASE'); await line('LATE', '12:00'); await line('LAST', '13:00'); expect(rows()).toBe('BASE REVIEW LATE LAST'); await publish() }
  it.each([[true, 'Saber, Hunter'], [false, 'Hunter, Saber']])('the newest stands last, by the clock: Saber moves the meeting away and back, Hunter drags another pair (Saber first: %s)', async (first, who) => {
    await pair(); const back = async () => { by('saber'); await moveTo(FRI - 1); await moveTo(FRI) }, move = async () => { by('hunter'); await drag('LAST', 'LATE') }
    await (first ? back : move)(); await (first ? move : back)(); expect([rows(), count(), order()]).toEqual(['REVIEW BASE LAST LATE', 1, who])
  })
  it('three pairs, Saber, Hunter, Saber again: his latest is the newest, and he stands once', async () => {
    for (const s of 'ABCDEF') await line(s, '10:00')
    await publish(); by('saber'); await drag('A', 'B'); by('hunter'); await drag('C', 'D'); expect(order()).toBe('Saber, Hunter')
    by('saber'); await drag('E', 'F'); expect([rows(), count(), order()]).toEqual(['B A D C F E', 1, 'Hunter, Saber'])
  })
  it('a new time is the time alone, before Auto sort and after, and names nobody for an order; put back once another has sorted, the order is the sorter\'s', async () => {
    const retime = (h: string) => save({ sTime: `${h}:00`, eTime: `${h}:30` }), see = () => [rows(), count(), order()]
    await line('STORES'); await file(['pike']); await line('BRIEF', '10:00'); await retime('09'); await publish()
    by('saber'); await retime('11'); expect(see()).toEqual(['STORES REVIEW BRIEF', 1, ''])
    by('hunter'); press({ sortsec: `g.${FRI}` }); await settle(); expect(see()).toEqual(['STORES BRIEF REVIEW', 1, ''])
    by('saber'); await retime('09'); expect(see()).toEqual(['STORES BRIEF REVIEW', 1, 'Hunter'])
  })
  it('one Hunter moved away and back, given new words and then a new time by Saber: where it stands is still Hunter\'s', async () => {
    await line('BRIEF', '10:00'); await file(['pike']); await drag('REVIEW', 'BRIEF'); expect(rows()).toBe('BRIEF REVIEW'); await publish()
    by('hunter'); await moveTo(FRI - 1); await moveTo(FRI); expect([rows(), order()]).toEqual(['REVIEW BRIEF', 'Hunter'])
    by('saber'); await save({ remarks: 'ROOM 4' }); expect([rows(), order()]).toEqual(['REVIEW BRIEF', 'Hunter'])
    await save({ sTime: '08:00' }); expect([rows(), order()]).toEqual(['REVIEW BRIEF', 'Hunter'])
  })
  it('5. a turn that stood on Plan B as the day went out, a meeting among the two, rejected and accepted on A since: at its time on B too, no order for anybody', async () => {
    await line('STORES'); await file(['pike']); expect(rows()).toBe('STORES REVIEW'); const { a, b } = await two(); await drag('REVIEW', 'STORES'); expect(rows()).toBe('REVIEW STORES')
    await plan(a); expect(rows()).toBe('STORES REVIEW'); await publish()
    by('saber'); await accept('x'); await accept('g'); expect([rows(), count(), order()]).toEqual(['STORES REVIEW', 0, ''])
    by('hunter'); await plan(b); expect([rows(), count(), order()]).toEqual(['STORES REVIEW', 0, ''])
    expect(plans()).toContain(a)
  })
})
