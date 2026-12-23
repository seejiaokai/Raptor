// W31: Edit chart layout open, nothing moved: door = pick 149 | badge
import * as W from './wg-lib.mjs'
const { say, sleep, pressAt } = W
const door = process.argv[2]
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#sylMenuBtn', 500); await pressAt(s, '#arrangeBtn', 1200)
const arr = () => page.evaluate(() => !![...document.querySelectorAll('#page-tracker button')].find(b => b.textContent.trim() === 'Select all' && b.getBoundingClientRect().width > 1))
say('arrange open before', await arr())
await W.shot(s, 'w31-arr-' + door + '-1-before')
if (door === 'pick') { await W.pick(s, 149) } else { await pressAt(s, '#roleBadge', 1500) }
await sleep(1200)
await W.shot(s, 'w31-arr-' + door + '-2-after')
await W.state(s, 'after ' + door)
say('arrange open after', await arr())
say('badge text', await page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()))
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
