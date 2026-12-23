import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const DOOR = process.env.DOOR || 'pick'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.users(s)
const sel = await K.rowSel(s, 'Zulu'); await K.bringAndPress(s, sel, 800)
await page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button')].find(b => /^Archive$/.test(b.textContent.trim()) && b.getBoundingClientRect().width > 1); b.setAttribute('data-we', 'arch') })
await K.bringAndPress(s, '[data-we="arch"]', 900)
say('archived', J(await state(s)))
await pressAt(s, '#accArchToggle', 800)
const zr = await page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.textContent.trim()).filter(t => /Zulu/.test(t || '')))
say('Zulu rows visible', J(zr))
const asel = await K.rowSel(s, 'Zulu'); say('arch row sel', asel)
await K.bringAndPress(s, asel, 800)
say('archived row open', J(await K.openRowInfo(s)))
await K.shot(s, 'we-w26e2-1-archived-row-open')
// change callsign box
await K.bringAndPress(s, '.acc-edit #accArCs', 200)
await page.keyboard.press('End'); await page.keyboard.type('X', { delay: 30 })
say('after typing', J(await K.openRowInfo(s)))
await K.shot(s, 'we-w26e2-2-typed')
if (DOOR === 'pick') { await K.pick(s, 149) } else { await pressAt(s, '#roleBadge', 300) }
await sleep(1500)
say('after door', J(await state(s))); await K.shot(s, 'we-w26e2-3-after')
if (DOOR === 'badge') { await pressAt(s, '#roleBadge', 300); await sleep(800) }
await K.pick(s, 142); await sleep(1000); await K.go(s, 'admin'); await K.users(s)
say('people', await page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.trim()), 'archived toggle', await page.evaluate(() => document.getElementById('accArchToggle')?.textContent.trim()))
await pressAt(s, '#accArchToggle', 800)
const asel2 = await K.rowSel(s, 'Zulu'); const asel3 = asel2 || await K.rowSel(s, 'ZuluX'); say('rows now', J(await page.evaluate(() => [...document.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1 && /Zulu/.test(r.textContent)).map(r => r.textContent.replace(/\s+/g, ' ').slice(0, 50)))), asel3)
await K.shot(s, 'we-w26e2-4-142-back')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
