// W37: unsaved chart edit + "+ Input" with remark open; pick 149 -> question; Stay; again; Discard
import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await W.makeChartEdit(s)
await W.shot(s, 'w37-1-chart-edit')
const ok = await W.openNewInput(s, 'W37 wg remark')
say('input window typed', ok, JSON.stringify(await W.rmkVal(s)))
await W.shot(s, 'w37-2-input-open')
// tracker pending? go look at the tracker's undo state via the top bar later
await W.pick(s, 149); await sleep(1200)
await W.shot(s, 'w37-3-after-pick')
const q = await W.qBox(s); say('question', JSON.stringify(q))
await W.state(s, 'question up')
say('remark while question up', JSON.stringify(await W.rmkVal(s)))
if (q) {
  await W.pressText(s, /^Stay$/i, 'button', 900)
  await W.shot(s, 'w37-4-after-stay')
  await W.state(s, 'after Stay'); say('remark after Stay', JSON.stringify(await W.rmkVal(s)))
  await W.pick(s, 149); await sleep(1200)
  const q2 = await W.qBox(s); say('question again', JSON.stringify(q2))
  await W.shot(s, 'w37-5-question-again')
  // keyboard: Tab then check focus; then press Discard
  await page.keyboard.press('Tab'); say('focus after Tab', await page.evaluate(() => document.activeElement.tagName + ':' + document.activeElement.textContent.trim().slice(0, 20)))
  await W.pressText(s, /^Discard/i, 'button', 1500)
  await W.shot(s, 'w37-6-after-discard')
  await W.state(s, 'after Discard'); say('remark after Discard', JSON.stringify(await W.rmkVal(s)))
  say('Tab after discard focus', await page.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id))
  // reopen inputs on 149 and 142 look for the remark
  await W.go(s, 'inputs'); await sleep(800)
  say('page txt has W37 (149)', await page.evaluate(() => document.body.innerText.includes('W37 wg remark')))
  await W.pick(s, 142); await sleep(1500)
  await W.state(s, 'picked 142 back')
  say('page txt has W37 (142)', await page.evaluate(() => document.body.innerText.includes('W37 wg remark')))
  await W.go(s, 'tracker'); await sleep(1500)
  await W.shot(s, 'w37-7-142-tracker')
}
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
