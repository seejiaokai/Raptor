import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
let s, page
const q = () => page.evaluate(() => !!document.querySelector('[data-testid="oil-yes"]') && document.querySelector('[data-testid="oil-yes"]').getBoundingClientRect().width > 1)
const card = () => page.evaluate(() => !!document.querySelector('[data-testid="inped-escask-stay"]') && document.querySelector('[data-testid="inped-escask-stay"]').getBoundingClientRect().width > 1)
const win = () => page.evaluate(() => !![...document.querySelectorAll('#inpEditSave')].find(e => e.getBoundingClientRect().width > 1))
const menu = () => page.evaluate(() => !![...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1))
const topAt = () => page.evaluate(() => { const b = document.querySelector('#sqnMenuBtn').getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) })
async function setup(typeRemarks) {
  s = await K.open('base'); page = s.page; await K.signIn(s, 'ad')
  await K.go(s, 'inputs'); await sleep(1200); await W.pressText(s, '^List$', 900); await pressAt(s, '#inNew', 900)
  await pressAt(s, '#inpEditType', 300); await page.keyboard.type('Tra'); await page.keyboard.press('Enter'); await sleep(500)
  await pressAt(s, '[data-testid="inpEdCal-day-2026-07-18"]', 400)
  if (typeRemarks) { await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('W30 words', { delay: 15 }) }
  await pressAt(s, '#inpEditSave', 1200)
}
for (const typed of [false, true]) {
  const tag = typed ? 'words' : 'nowords'
  await setup(typed); say('=== ' + tag, 'question up', await q(), 'topmost at squadron button', await topAt())
  for (let i = 1; i <= 4; i++) {
    await pressAt(s, '#sqnMenuBtn', 1200)
    say(tag, 'press', i, JSON.stringify({ oilQ: await q(), closeItCard: await card(), inputWindow: await win(), pickerMenuOpen: await menu(), unit: await W.unit(s), focus: await W.focus(s) }))
    await K.shot(s, `w30-d-b-${tag}-press${i}`)
  }
  say('errs', JSON.stringify(s.errs)); await K.done(s)
}
await K.closeAll()
