// @vitest-environment jsdom
/* THE GROUND PROGRAMME'S TIMES ARE OUT OF ORDER (owner, D4882; its look his, D4883): a new time moves no line, so the list can stand out of time
   order, and its own Auto sort button on the Scheduler Board turns amber and reads "Auto sort?" until it is put right. No other section's button, no word anywhere, nothing
   on Edit Schedule. It stops nothing and counts nowhere. By the app's own controls. */
import { beforeEach, describe, expect, it } from 'vitest'
import { PID, useMsqWorld } from '../test-support/msq-world'
import { as, file, FRI, friday, plainDay, publish, save, settle, type, useFriday } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { dayShownPendCount, signShown } from '../engine/publish'
import { globalUndo } from '../undo/timeline'
import { boardHTML } from './board'
import { dayHTML, viewDayHTML } from './html'
import { writeSign } from './oilsign'

useMsqWorld(); useFriday()
const HINT = 'Times out of order. Sort this section.'
const at = (p: string) => friday().ground.findIndex((g: any) => g.prog === p)
const start = (p: string, t: string) => type(`gr:${FRI}.${at(p)}.str`, t)
const line = async (p: string, t: string) => { press({ gradd: String(FRI) }); await settle(); const i = friday().ground.length - 1; await type(`gr:${FRI}.${i}.prog`, p); if (t) { await type(`gr:${FRI}.${i}.str`, t); await type(`gr:${FRI}.${i}.end`, '16:00') } }
const drag = async (p: string, q: string) => { arrow(`mv:g.${FRI}.${at(p)}`, `mv:g.${FRI}.${at(q)}`); await settle() }
/** is it up: the Ground Programme's own Auto sort on the board, and nothing else on any screen */
const up = (): boolean => {
  const board = document.createElement('div'); board.innerHTML = boardHTML(FRI)
  const its = board.querySelector(`[data-sortsec="g.${FRI}"]`)!, amber = [...board.querySelectorAll('.astray')]
  expect(its.textContent!.trim()).toBe(amber.length ? 'Auto sort?' : 'Auto sort')
  for (const b of board.querySelectorAll('[data-sortsec]')) if (b !== its) expect(b.textContent!.trim()).toBe('Auto sort')
  expect(board.querySelectorAll('[data-sortsec]').length).toBeGreaterThan(1)
  expect(amber).toEqual(its.classList.contains('astray') ? [its] : [])
  expect(its.getAttribute('title')).toBe(amber.length ? HINT : 'Sort this section')
  for (const h of [dayHTML(FRI, true), dayHTML(FRI, false), viewDayHTML(FRI)]) expect(h).not.toMatch(/astray|out of order/i)
  return amber.length === 1
}
beforeEach(() => { plainDay(); friday().ground = []; as('saber', 7) })

describe('the Auto sort button of a Ground Programme out of time order (D4883)', () => {
  it('none on an empty list or one in order; two of one start are in order', async () => {
    expect(up()).toBe(false); await line('BRIEF', '09:00'); await line('STORES', '09:00'); await line('WALK', '10:00'); expect(up()).toBe(false)
  })
  it('up by a time typed, gone by its Undo, and by Auto sort', async () => {
    await line('BRIEF', '09:00'); await line('STORES', '10:00'); await start('STORES', '08:00'); expect(up()).toBe(true)
    globalUndo(); await settle(); expect(up()).toBe(false)
    await start('STORES', '08:00'); expect(up()).toBe(true); press({ sortsec: `g.${FRI}` }); await settle(); expect(up()).toBe(false)
  })
  it('up by a drag, gone by the drag back', async () => {
    await line('BRIEF', '09:00'); await line('STORES', '10:00'); await drag('BRIEF', 'STORES'); expect(up()).toBe(true); await drag('BRIEF', 'STORES'); expect(up()).toBe(false)
  })
  it('up by a meeting given a new time in its own window, gone when it is given back', async () => {
    await file(['pike']); await line('BRIEF', '10:00'); expect(up()).toBe(false)
    await save({ sTime: '11:00', eTime: '12:00' }); expect(up()).toBe(true); await save({ sTime: '09:00', eTime: '10:00' }); expect(up()).toBe(false)
  })
  it('a line with no time never brings it up, nor hides one that is out of order past it', async () => {
    await line('BRIEF', '10:00'); await line('FOD WALK', ''); await line('STORES', '11:00'); await drag('FOD WALK', 'BRIEF'); expect(up()).toBe(false)
    await drag('FOD WALK', 'BRIEF'); await start('STORES', '08:00'); expect(up()).toBe(true)
  })
  it('an input on the Common Programme is not asked', async () => {
    await line('BRIEF', '10:00'); await file(['allavail'], 'Safety'); expect(up()).toBe(false)
  })
  it('it stops nothing and counts nowhere: with it up the four sign, the day goes out, and nothing waits', async () => {
    await line('BRIEF', '09:00'); await line('STORES', '10:00'); await start('STORES', '08:00'); expect(up()).toBe(true)
    for (const r of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, r, PID.saber)
    expect([up(), Object.values(signShown(FRI)).filter(Boolean).length]).toEqual([true, 4]); await publish(); expect([up(), dayShownPendCount(FRI)]).toEqual([true, 0])
  })
})
