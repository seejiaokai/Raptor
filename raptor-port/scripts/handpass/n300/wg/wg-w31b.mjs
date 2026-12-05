// W31: flex / showall - try to reach the squadron button by the keys (C4), then Enter, then pick 149 row
import * as W from './wg-lib.mjs'
const { say, sleep, pressAt } = W
const run = process.argv[2]
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
if (run === 'flex') {
  await pressAt(s, '#flexBtn', 800)
  await page.mouse.click(723, 348); await page.keyboard.press('Control+A'); await page.keyboard.type('9', { delay: 30 }); await sleep(300)
} else if (run === 'showall') { await pressAt(s, '#showAllBtn', 900) }
const seq = []
let reached = false
for (let i = 0; i < 45; i++) {
  await page.keyboard.press(process.argv[3] === 'back' ? 'Shift+Tab' : 'Tab'); await sleep(60)
  const f = await page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '#' + (a.id || '') + '.' + String(a.className).slice(0, 15) : '' })
  seq.push(f)
  if (/sqnMenuBtn/.test(f)) { reached = true; break }
}
say('tab seq', JSON.stringify(seq))
say('reached squadron button by Tab', reached)
await W.shot(s, 'w31-' + run + 'k-1-tabbed')
if (reached) {
  await page.keyboard.press('Enter'); await sleep(700)
  await W.shot(s, 'w31-' + run + 'k-2-menu')
  const ok = await page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '149'); if (!r) return false; r.setAttribute('data-dwalk', 'pick'); return true })
  say('row 149 drawn', ok)
  if (ok) { await pressAt(s, '.sqm-row[data-dwalk="pick"]', 1500) }
  await W.state(s, 'after pick 149 by keys+mouse row')
  await W.shot(s, 'w31-' + run + 'k-3-after')
}
await W.state(s, 'end')
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
