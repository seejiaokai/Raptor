// @vitest-environment jsdom
/* THE LIST OF CHANGES BROUGHT BACK BY THE KEYBOARD ALONE is the newest thing he opened: in front, and the one the next Escape closes (D2112, D4258; the
   read of 23 Dec 26). A press brought it forward already; Enter on "Show" did not. */
import '../ui/escape'
import { afterEach, describe, expect, it } from 'vitest'
import { withThird } from '../test-support/msq-world'
import { $, app, avail, doing, escape, guardTeardown, settle } from '../test-support/msq-guard-testkit'
import { keyPress } from '../test-support/msq-guard-drops-kit'
import * as view from '../state/view'
import { openChanges } from '../ui/changesopen'
import { _escFront } from '../ui/sheetfocus'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
withThird()
const mm = window.matchMedia
afterEach(async () => { window.matchMedia = mm; await guardTeardown() })
describe('a narrow window: the list of changes put down to its bar, ALL AVAIL opened, then "Show" pressed by the keys', () => {
  it('the list just shown is the one Escape closes', async () => {
    ;(window as any).matchMedia = (q: string) => ({ matches: /max-width:\s*620px/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })
    await app(); await doing(() => { view.setPage('editsched'); openChanges('week', 'all') })
    await doing(() => view.setChgWin({ ...view.CHGWIN!, bar: true })); await doing(() => avail()); await settle()
    expect(!!$('.cw-barbtn'), 'the premise: the bar').toBe(true)
    await keyPress($('.cw-barbtn'), 'Show'); await settle()
    expect(view.CHGWIN?.bar, 'the premise: the list is back').toBe(false)
    expect(_escFront()?.className).toContain('chgwin')
    await escape()
    expect([!!view.CHGWIN, !!view.AVAILWIN], '[Changes, ALL AVAIL]').toEqual([false, true])
  })
})
