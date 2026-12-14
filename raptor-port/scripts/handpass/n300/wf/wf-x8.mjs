import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'leavewar'); await sleep(2500)
await pressAt(s, '[data-testid="month-JAN"]', 1200)
await pressAt(s, '[data-testid="cell-bane-2026-01-19"]', 900)
await pressAt(s, '[data-testid="bid-remarks"]', 200); await page.keyboard.type('W6 keys probe', { delay: 15 })
let n = 0
for (; n < 300; n++) {
  await page.keyboard.press('Tab')
  const id = await page.evaluate(() => document.activeElement?.id)
  if (id === 'sqnMenuBtn') break
}
say('tabs to squadron button', n, await W.focus(s))
await K.shot(s, 'x8-keys')
say('remarks still there', JSON.stringify(await W.vals(s)))
await K.done(s); await K.closeAll()
