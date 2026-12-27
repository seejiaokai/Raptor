import * as P from '../kr-p-lib.mjs'
import { say, sleep, tapAt, state, tapText, toastVis } from './wa-pcommon.mjs'
const TAG = 'w3p'
const MODE = process.env.WA_MODE || 'valid'
const NAME = 'Night wave B'
const s = await P.open('base'); const { page } = s
const R = {}
const modalOpen = () => page.evaluate(() => !![...document.querySelectorAll('.modal')].find(m => m.getBoundingClientRect().width > 1))
const planNames = () => page.evaluate(() => [...document.querySelectorAll('.modal .tpl-tab')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))
const selBtn = () => page.evaluate(() => { const b = [...document.querySelectorAll('.planselbtn')].find(b => b.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-wp', '1'); return b.textContent.trim() })
async function managePlans(label) {
  await P.go(s, 'editsched'); await sleep(900)
  const bt = await selBtn(); say(label, 'selector', bt)
  if (!bt) return null
  await P.bringAndTap(s, '[data-wp="1"]', null, 700)
  const n = await tapText(s, 'Manage plans', null, 0, 900)
  const names = n ? await planNames() : []
  say(label, 'plans', JSON.stringify(names)); await P.shot(s, `${TAG}-${label}`)
  return names
}
await P.signIn(s, 'ad2')
await P.go(s, 'editsched'); await sleep(900)
await selBtn()
await P.bringAndTap(s, '[data-wp="1"]', `${TAG}-${MODE}-0-sel`, 700)
await tapText(s, '+ Alt Plan', null, 0, 1000)
R.names0 = await managePlans('142-before')
const tabs = await page.evaluate(() => [...document.querySelectorAll('.modal .tpl-tab')].map(b => b.textContent.trim()))
const tabB = tabs.find(t => t.startsWith('Plan B'))
if (tabB) await tapText(s, tabB, null, 0, 500)
R.oldName = await page.evaluate(() => document.querySelector('.modal .tpl-name').value)
await tapAt(s, '.modal .tpl-name', null, 300)
await page.keyboard.press('Control+A')
if (MODE === 'empty') await page.keyboard.press('Backspace')
else await page.keyboard.type(MODE === 'dup' ? 'Plan A' : NAME, { delay: 40 })
R.boxVal = await page.evaluate(() => document.querySelector('.modal .tpl-name').value)
say('old', R.oldName, 'typed box value', JSON.stringify(R.boxVal), 'focus', JSON.stringify((await state(s)).focus))
await P.shot(s, `${TAG}-${MODE}-1-typed`)
await tapAt(s, '#burger', `${TAG}-${MODE}-2-burger`, 1000)
R.press1 = { st: await state(s), modalOpen: await modalOpen(), toast: await toastVis(s) }
say('burger tap on the covered bar', JSON.stringify(R.press1))
const pk = await P.pick(s, 149); await sleep(1500)
R.on149 = await state(s); R.toast149 = await toastVis(s); say('pick149', pk, JSON.stringify(R.on149), 'toast', R.toast149)
await P.shot(s, `${TAG}-${MODE}-3-on149`)
R.names149 = await managePlans('149-' + MODE);
await P.pick(s, 142); await sleep(1000)
R.names142 = await managePlans('142-after-' + MODE)
say('R', JSON.stringify(R)); say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
