import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText } from './wa-common.mjs'
const TAG = 'w3d'
const NAME = process.env.WA_NAME || 'Wet weather W23'
const MODE = process.env.WA_MODE || 'valid' // valid | empty | dup
const s = await K.open('base'); const { page } = s
const R = {}
const modalOpen = () => page.evaluate(() => !![...document.querySelectorAll('.modal')].find(m => m.getBoundingClientRect().width > 1))
const planNames = () => page.evaluate(() => [...document.querySelectorAll('.modal .tpl-tab')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))
async function openPlans() {
  if (await K.curPage(s) !== 'editsched') await K.go(s, 'editsched'); await sleep(700)
  await pressText(s, 'Live working copy▾', 0, 500).catch(() => {})
  // the selector button of the first day may read Plan X
  const bt = await page.evaluate(() => { const b = [...document.querySelectorAll('.planselbtn')].find(b => b.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-wp', '1'); return b.textContent.trim() })
  return bt
}
async function managePlans(label) {
  await K.go(s, 'editsched'); await sleep(700)
  const bt = await page.evaluate(() => { const b = [...document.querySelectorAll('.planselbtn')].find(b => b.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-wp', '1'); return b.textContent.trim() })
  await pressAt(s, '[data-wp="1"]', 600)
  await pressText(s, 'Manage plans', 0, 900)
  const names = await planNames(); say(label, 'plans', JSON.stringify(names), 'selector', bt)
  await K.shot(s, `${TAG}-${label}`)
  return names
}
async function closePlans() { await pressAt(s, '#draftsClose', 500) }
await K.signIn(s, 'ad2')
await K.go(s, 'editsched'); await sleep(800)
// make a practice plan on 142 (Alt Plan)
await page.evaluate(() => {})
const b0 = await page.evaluate(() => { const b = [...document.querySelectorAll('.planselbtn')].find(b => b.getBoundingClientRect().width > 1); b.setAttribute('data-wp', '1'); return b.textContent.trim() })
await pressAt(s, '[data-wp="1"]', 600)
await pressText(s, '+ Alt Plan', 0, 1000)
say('made', JSON.stringify(await state(s)))
R.names0 = await managePlans('142-before')
// choose the Plan B tab
await pressText(s, 'Plan B ●', 0, 400).catch(() => {})
const tabs = await page.evaluate(() => [...document.querySelectorAll('.modal .tpl-tab')].map(b => b.textContent.trim()))
say('tabs', JSON.stringify(tabs))
const tabB = tabs.find(t => t.startsWith('Plan B'))
if (tabB) await pressText(s, tabB, 0, 500)
R.oldName = await page.evaluate(() => document.querySelector('.modal .tpl-name').value)
say('box shows', R.oldName)
await pressAt(s, '.modal .tpl-name', 200)
await page.keyboard.press('Control+A')
if (MODE === 'empty') await page.keyboard.press('Backspace')
else await page.keyboard.type(MODE === 'dup' ? 'Plan A' : NAME, { delay: 40 })
R.boxVal = await page.evaluate(() => document.querySelector('.modal .tpl-name').value)
say('typed box value', JSON.stringify(R.boxVal), 'focus', JSON.stringify((await state(s)).focus))
await K.shot(s, `${TAG}-${MODE}-1-typed`)
await pressAt(s, '#sqnMenuBtn', 1200)
R.press1 = { st: await state(s), modalOpen: await modalOpen() }
say('press1 on bar', JSON.stringify(R.press1))
await K.shot(s, `${TAG}-${MODE}-2-press1`)
const pk = await K.pick(s, 149); await sleep(1500)
R.on149 = await state(s); say('pick149', pk, JSON.stringify(R.on149))
await K.shot(s, `${TAG}-${MODE}-3-on149`)
R.names149 = await managePlans('149'); await closePlans()
await K.pick(s, 142); await sleep(1000)
R.names142 = await managePlans('142-after'); await closePlans()
const p150 = await K.pick(s, 150); await sleep(800)
R.on150 = await state(s); say('pick150', JSON.stringify(R.on150))
say('R', JSON.stringify(R))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
