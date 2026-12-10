import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
let s, page
const obs = async n => say(n, JSON.stringify(await W.state(s)))
const q = () => page.evaluate(() => !!document.querySelector('[data-testid="oil-yes"]') && document.querySelector('[data-testid="oil-yes"]').getBoundingClientRect().width > 1)
async function door(num, tag) { for (let i = 0; i < 3; i++) { await K.pick(s, num); await sleep(1800); const u = await W.unit(s); await obs(tag + ' press' + (i + 1) + ' qUp=' + await q()); await K.shot(s, `w30-d-${tag.replace(/ /g, '-')}-press${i + 1}`); if (u.startsWith(String(num))) return } }
async function setup() {
  s = await K.open('base'); page = s.page; await K.signIn(s, 'ad')
  await K.go(s, 'inputs'); await sleep(1200); await W.pressText(s, '^List$', 900); await pressAt(s, '#inNew', 900)
  await pressAt(s, '#inpEditType', 300); await page.keyboard.type('Tra'); await page.keyboard.press('Enter'); await sleep(500)
  await pressAt(s, '[data-testid="inpEdCal-day-2026-07-18"]', 400)
  await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('W30 oil question', { delay: 15 })
  await pressAt(s, '#inpEditSave', 1200)
  say('question up', await q())
}
// RUN 1: mouse door
await setup(); await K.shot(s, 'w30-d-1-question-up')
await door(149, 'mouse')
await K.go(s, 'inputs'); await sleep(800); await W.pressText(s, '^List$', 700)
say('149 inputs rows', await page.evaluate(() => document.querySelector('#page-inputs')?.textContent.replace(/\s+/g, ' ').slice(0, 300)))
await door(142, 'mouse back'); await K.go(s, 'inputs'); await sleep(800); await W.pressText(s, '^All dates', 600).catch(() => {})
say('142 inputs after', await page.evaluate(() => document.querySelector('#page-inputs')?.textContent.replace(/\s+/g, ' ').slice(0, 400)))
await K.shot(s, 'w30-d-2-142inputs-after')
say('errs', JSON.stringify(s.errs)); await K.done(s)
// RUN 2: keys
await setup()
let n = 0, hit = false
for (; n < 80; n++) { await page.keyboard.press('Tab'); const id = await page.evaluate(() => document.activeElement?.id); if (id === 'sqnMenuBtn' || (await page.evaluate(() => document.activeElement?.dataset?.page)) === 'inputs') { hit = true; break } }
say('KEYS: Tab presses until squadron button/Schedules reached', n, hit, 'focus', await W.focus(s), 'question still up', await q())
await K.shot(s, 'w30-d-3-keys')
say('errs', JSON.stringify(s.errs)); await K.done(s); await K.closeAll()
