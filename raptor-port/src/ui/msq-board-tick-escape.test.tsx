// @vitest-environment jsdom
/* NO CONTROL OF THE SCHEDULER BOARD EATS ESCAPE (D349, D812; ui/boardescape.ts; the blind read of 23 Dec 26). A switch or a drop-down holds no
   typed words, yet it was taken for a box he types in: its Escape was left for the box to answer, and nothing did, however often he pressed.
   A switch is a button, so the board closes; a drop-down is left first, as a search box is, and the next press closes the board. */
import '../ui/escape'
import { afterEach, expect, it } from 'vitest'
import { act } from '@testing-library/react'
import { withThird } from '../test-support/msq-world'
import { $, app, doing, escape, guardTeardown, press } from '../test-support/msq-guard-testkit'
import * as view from '../state/view'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
afterEach(async () => { await doing(() => view.setOilDay(null)); await guardTeardown() })
const board = (d: number) => doing(() => { view.setPage('editsched'); view.setBoardDay(d) })
const on = async (n: HTMLElement) => { await act(async () => { n.focus() }); expect(document.activeElement).toBe(n) }

it('the "No OIL earned" switch just pressed: one Escape closes the board', async () => {
  await app(); await board(5); await doing(() => view.setOilDay(5))
  const sw = () => $('#sbBoard input[data-oilblank="5"]')!
  await on(sw()); await press(sw(), 'the switch'); await on(sw())
  await escape()
  expect(view.SBDAY).toBe(null)
})
it.each([['a wave\'s name', '#sbBoard select[data-wsel]'], ['a sign-off', '#schedBoard select[data-sign]']])('%s: the first Escape leaves it, the next closes the board', async (_n, sel) => {
  await app(); await board(0)
  await on($(sel)!)
  await escape()
  expect([view.SBDAY, document.activeElement === $(sel)]).toEqual([0, false])
  await escape()
  expect(view.SBDAY).toBe(null)
})
it('every kind of box on the board: two Escapes leave it or close the board', async () => {
  await app(); await board(0)
  const key = (n: HTMLElement) => [n.tagName, (n as any).type, n.id, n.className.split(' ')[0], Object.keys(n.dataset).join(',')].join('|')
  const all = () => [...$('#schedBoard')!.querySelectorAll<HTMLElement>('input,select,textarea,[contenteditable="true"]')]
  const dead: string[] = []
  let tried = 0
  for (const k of new Set(all().map(key))) {
    const n = all().find(x => key(x) === k)
    if (!n || (n as any).disabled) continue
    await act(async () => { n.focus() })
    if (document.activeElement !== n) continue
    tried++
    await escape(); await escape()
    if (view.SBDAY != null && document.activeElement === n) dead.push(k)
    if (view.SBDAY == null) await board(0)
  }
  expect(tried, 'the premise: boxes were tried').toBeGreaterThan(8)
  expect(dead).toEqual([])
})
