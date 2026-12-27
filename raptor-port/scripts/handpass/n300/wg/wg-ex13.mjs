import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
page.on('download', d => say('DOWNLOAD event', d.suggestedFilename()))
page.on('popup', p => say('POPUP', p.url()))
await pressAt(s, '#fileMenuBtn', 700)
await W.pressText(s, /^Export/, 'button', 900)
const info = await page.evaluate(() => [...document.querySelectorAll('#copyModal button')].map(b => (b.id || '') + '|' + b.textContent.trim() + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)))
say('modal buttons', JSON.stringify(info))
await W.pressText(s, /^Export$/, '#copyModal button', 2500)
await W.shot(s, 'ex13-after')
await W.state(s, 'after Export press')
say('modal still', await page.evaluate(() => !!document.getElementById('copyModal') && document.getElementById('copyModal').getBoundingClientRect().width > 1))
say('toast', await page.evaluate(() => (document.getElementById('toastEl')?.textContent || '')))
await W.done(s); await W.closeAll()
