// W41: unsaved chart edit; pick -> question up; by the keys reach the badge (or the bell) and press it
import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await W.makeChartEdit(s, 'WGT41')
await W.pick(s, 149); await sleep(1000)
say('Q1', JSON.stringify(await W.qBox(s)))
await W.shot(s, 'w41-1-question')
const fo = () => page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '#' + (a.id || '') + '.' + String(a.className).slice(0, 18) + '|' + (a.textContent || '').trim().slice(0, 14) : '' })
const seq = []
let hit = null
for (const key of ['Tab', 'Shift+Tab']) {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press(key); await sleep(60)
    const f = await fo(); seq.push(key[0] + ':' + f)
    if (/roleBadge|notifyBell|sqnMenuBtn/.test(f)) { hit = f; break }
  }
  if (hit) break
}
say('key walk', JSON.stringify(seq))
say('reached', hit)
await W.state(s, 'after keys')
if (hit) {
  await page.keyboard.press('Enter'); await sleep(1200)
  await W.shot(s, 'w41-2-after-door-key')
  say('Q2', JSON.stringify(await W.qBox(s)))
  const nq = await page.evaluate(() => [...document.querySelectorAll('#dlgModal')].filter(e => e.getBoundingClientRect().width > 1).length)
  say('visible question boxes', nq)
  await W.state(s, 'after door press')
  await W.pressText(s, /^Stay$/i, '#dlgModal button', 900)
  await W.state(s, 'after Stay')
  say('badge', await page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()))
}
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
