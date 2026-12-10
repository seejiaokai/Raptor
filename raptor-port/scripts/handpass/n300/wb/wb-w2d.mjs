import * as K from '../kr-d-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, pressAt, vis } = K
const J = x => JSON.stringify(x)
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
say('start', J(await observe(page)))
await K.adminCat(s, 'Squadron config'); await sleep(600)
await pressAt(s, '#admDutyTpl', 900)
await pressAt(s, '#tplModal input.tm', 200)
await page.keyboard.press('Control+A'); await page.keyboard.type('0730', { delay: 40 })
say('typed', await page.evaluate(() => document.querySelector('#tplModal input.tm').value))
await K.shot(s, 'w2d-1-typed')
// press 1: the Schedules (squadron) button only
await pressAt(s, '#sqnMenuBtn', 0)
await sleep(120); say('press1 +120ms', J(await observe(page))); await K.shot(s, 'w2d-2a-press1-fast')
await sleep(1500); const o1 = await observe(page); say('press1 settled', J(o1), 'menu rows', await vis(s, '.sqm-row').count()); await K.shot(s, 'w2d-2b-press1-settled')
// if the list is not open, press again
if (!(await vis(s, '.sqm-row').count())) { await pressAt(s, '#sqnMenuBtn', 800); say('press2', J(await observe(page)), 'rows', await vis(s, '.sqm-row').count()); await K.shot(s, 'w2d-3-press2') }
if (await vis(s, '.sqm-row').count()) {
  say('rows', J(await page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))))
  await K.shot(s, 'w2d-3b-list')
  const ok = await page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '149'); if (!r) return false; r.setAttribute('data-wb', 'r149'); return true })
  if (ok) { await pressAt(s, '[data-wb="r149"]', 1500); say('after row 149', J(await observe(page))); await K.shot(s, 'w2d-4-after-149') }
}
say('stored tpl?', await page.evaluate(() => Object.keys(localStorage).filter(k => /tpl|duty/i.test(k)).join(',')))
// Retry then pick again
await pressAt(s, await tagBtn(page, '^Retry$', 'retry'), 1500)
say('after Retry', J(await observe(page))); await K.shot(s, 'w2d-5-after-retry')
await K.pick(s, 149); await sleep(1500)
say('pick again', J(await observe(page))); await K.shot(s, 'w2d-6-pick-again')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
