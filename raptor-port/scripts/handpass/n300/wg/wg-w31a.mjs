// W31 runs: details mode brief open / flex settings with a field typed / Show All with typing -> pick 149, then back to 142
import * as W from './wg-lib.mjs'
const { say, sleep, pressAt } = W
const run = process.argv[2]
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
const lastUrl = await page.evaluate(() => 0)
if (run === 'details') {
  await pressAt(s, '#detailsBtn', 600); await page.mouse.click(516, 212); await sleep(900)
  await W.shot(s, 'w31-details-1-before')
} else if (run === 'flex') {
  await pressAt(s, '#flexBtn', 800)
  const b = await W.boxOf(s, '#flexOverlay input, .flex-from input, input[type=number]')
  say('flex first input', JSON.stringify(b))
  const info = await page.evaluate(() => [...document.querySelectorAll('input')].filter(i => { const r = i.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.x > 650 && r.x < 1100 && r.y > 100 }).map(i => (i.id || i.className) + '|' + i.type + '|' + i.value + '|' + (i.getBoundingClientRect().x | 0) + ',' + (i.getBoundingClientRect().y | 0)))
  say('inputs', JSON.stringify(info))
  await page.mouse.click(723, 348); await page.keyboard.press('Control+A'); await page.keyboard.type('9', { delay: 30 }); await sleep(300)
  say('typed', JSON.stringify(await page.evaluate(() => document.activeElement && document.activeElement.value)))
  await W.shot(s, 'w31-flex-1-before')
} else if (run === 'showall') {
  await pressAt(s, '#showAllBtn', 900)
  await W.shot(s, 'w31-showall-0')
  const info = await page.evaluate(() => [...document.querySelectorAll('#saOverlay input, #saOverlay textarea, #saOverlay select')].filter(i => i.getBoundingClientRect().width > 1).map(i => (i.id || i.className) + '|' + i.type + '|' + (i.getBoundingClientRect().x | 0) + ',' + (i.getBoundingClientRect().y | 0)))
  say('showall inputs', JSON.stringify(info))
}
await W.state(s, 'before door')
await W.pick(s, 149); await sleep(1500)
await W.shot(s, 'w31-' + run + '-2-after-pick149')
await W.state(s, 'after pick 149')
await W.pick(s, 142); await sleep(1500)
await W.state(s, 'back on 142')
await W.shot(s, 'w31-' + run + '-3-back-142')
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
