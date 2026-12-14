import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('we-mako-waiting'); const { page } = s
await K.signIn(s, 'ad')
await K.users(s)
const wait = () => page.evaluate(() => document.getElementById('admWaiting')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 120))
say('waiting before', await wait())
// (c) open Give access
const gv = await page.evaluate(() => { const b = [...document.querySelectorAll('#admWaiting button')].find(b => /Give access/.test(b.textContent) && b.getBoundingClientRect().width > 1); if (!b) return null; b.setAttribute('data-we', 'give'); return true })
await K.bringAndPress(s, '[data-we="give"]', 900)
say('after Give access press', J(await page.evaluate(() => [...document.querySelectorAll('#admWaiting button, #admWaiting input, #admWaiting select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + ':' + b.tagName + ':' + (b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25) || b.value) + ':' + b.getAttribute('aria-pressed')))))
await K.shot(s, 'we-w26ce-c-1-give-open')
// set a squadron line: press an unpressed aria-pressed button inside the waiting card
const chg = await page.evaluate(() => { const bb = [...document.querySelectorAll('#admWaiting button[aria-pressed="false"]')].filter(b => b.getBoundingClientRect().width > 1)[0]; if (!bb) return null; bb.setAttribute('data-we', 'line'); return bb.closest('[aria-label]')?.getAttribute('aria-label') + ':' + bb.textContent.trim() })
say('line to press', chg)
if (chg) await K.bringAndPress(s, '[data-we="line"]', 600)
await K.shot(s, 'we-w26ce-c-2-line-set')
say('state', J(await state(s)))
await K.pick(s, 149); await sleep(1500)
say('after pick 149', J(await state(s))); await K.shot(s, 'we-w26ce-c-3-on149')
await K.pick(s, 142); await sleep(1000); await K.users(s)
say('waiting after back', await wait(), 'people', await page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.trim()), 'mako in people', await page.evaluate(() => [...document.querySelectorAll('#accList .acc-name')].some(e => /Mako/.test(e.textContent))))
await K.shot(s, 'we-w26ce-c-4-142-back')
// (e) archived: find bottom of the list
say('bottom text', J(await page.evaluate(() => [...document.querySelectorAll('#page-admin [id], #page-admin details, #page-admin summary')].filter(b => b.getBoundingClientRect().height > 1 && /rchiv/i.test(b.textContent.slice(0, 80))).map(b => (b.id || b.tagName) + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)).slice(0, 10))))
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
