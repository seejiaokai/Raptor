// @vitest-environment jsdom
/* THE ESCAPE CHECKER SPEAKS (testing/escape-checker.ts; chat 530, 23 Dec 26). It stands under every test and says nothing while all is well, so
   one that had gone deaf would look the same as one with nothing to say. One of each fault is planted here, and its words are looked for. That it
   is loaded in both suites is held by ui/msq-guard-rollcall.test.ts. */
import { afterEach, expect, it } from 'vitest'
import { getFn } from 'vitest/suite'
import { fireEvent } from '@testing-library/react'
import { escCloses } from '../ui/sheetfocus'
import { _found } from './escape-checker'

const offs: (() => void)[] = []
const put = (html: string, into: Element = document.body) => { into.insertAdjacentHTML('beforeend', html); return into.lastElementChild as HTMLElement }
const join = (el: HTMLElement, more: Parameters<typeof escCloses>[3] = {}) => { offs.push(escCloses(() => el, () => {}, null, more)); return el }
/* (what was planted is taken away at once: the checker looks again as the test's own steps end) */
const clear = () => { offs.splice(0).forEach(f => f()); document.body.innerHTML = '' }
const said = () => { fireEvent.keyDown(document.body, { key: 'a' }); const f = _found(); clear(); return f }
afterEach(clear)

it('all well: nothing', () => { join(put('<div class="floatwin"></div>')); join(put('<div class="wavemenu"></div>')); expect(said()).toEqual([]) })
it('a window that stands over the page and has not joined the list', () => {
  put('<div class="floatwin"></div>')
  expect(said()).toEqual([expect.stringMatching(/^\[escape-checker\] div\.floatwin stands over the page and is not in the app's one Escape list/)])
})
it('…with an opened row of its own in the list: still named', () => {
  const win = put('<div class="floatwin"></div>'); join(put('<div class="acc-row"></div>', win), { inPlace: true })
  expect(said()).toEqual([expect.stringMatching(/div\.floatwin stands over the page and is not in the app's one Escape list/)])
})
it('something open inside a window with a shade that says neither that it is a part of it nor that it keeps Tab', () => {
  const win = join(put('<div class="airpop"></div>')); join(put('<div class="little"></div>', win))
  expect(said()).toEqual([expect.stringMatching(/div\.little is in the app's one Escape list and stands inside div\.airpop, which draws a shade/)])
})
it('…also where the window round it never joined, which what joined inside it would have hidden', () => {
  const win = put('<div class="airpop"></div>'); join(put('<div class="little"></div>', win))
  expect(said()).toEqual([expect.stringMatching(/div\.little is in the app's one Escape list and stands inside div\.airpop, which draws a shade/)])
})
it('…and nothing is said of one that says it is the window, or a part of a window that joined', () => {
  join(put('<div class="ic-pick"></div>', put('<div class="ic-pickwrap"></div>')), { holds: true })
  const win = join(put('<div class="airpop"></div>')); join(put('<div class="little"></div>', win), { inPlace: true })
  expect(said()).toEqual([])
})
it('…one that a test\'s own stand-in holds is asked about too; the stand-in itself is not', () => {
  put('<div class="askcard"></div>', put('<div class="bidsheet" data-stand-in></div>'))
  expect(said()).toEqual([expect.stringContaining('div.askcard stands over the page')])
})
it('the newest drawn behind an older one', () => {
  join(put('<div class="wavemenu"></div>')); const newer = join(put('<div class="floatwin"></div>'))
  newer.style.zIndex = '12'
  expect(said()).toEqual([expect.stringMatching(/Escape would close div\.floatwin .* and div\.wavemenu .* is drawn over it/)])
})
it.each([['pinned', 'week-nav'], ['a ground', 'schedboard']])('a menu whose number counts only inside the box it hangs in (%s), named with the rule that makes it so', (_n, cls) => {
  join(put('<div class="sb-moremenu"></div>', put(`<div class="${cls}"></div>`)))
  expect(said()).toEqual([expect.stringMatching(new RegExp(`div\\.sb-moremenu .* hangs in div\\.${cls} \\(ui/scheduler/.*\\{ .*\\}\\), which has a layer of its own`))])
})
it('it looks once more as a test\'s own steps end', async ({ task }) => {
  expect(_found()).toEqual([])
  const run = getFn(task)
  expect(String(run), 'the test is run by the checker\'s own last look').toContain('look()')
})
