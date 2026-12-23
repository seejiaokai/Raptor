import { K, say, sleep, tapAt, vis, state, stored, tapText, signOut } from './wd-plib.mjs'
const s = await K.open('wd-w24'); const { page } = s
await K.signIn(s, 'ad')
await tapAt(s, '#notifyBell', 'pw24-1-bell', 900)
say('bell lines', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.bl-line')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)))))
await page.evaluate(() => { const e = [...document.querySelectorAll('.bl-line')].find(x => x.getBoundingClientRect().width > 1 && /holiday|Dec/i.test(x.textContent) && /OIL|holiday/i.test(x.textContent)); if (e) e.setAttribute('data-wdline', '1') })
await tapAt(s, '[data-wdline="1"]', 'pw24-2-line', 1500)
say('after line', JSON.stringify(await state(s)), 'oil list', await page.evaluate(() => !!document.querySelector('.oildaywin') && document.querySelector('.oildaywin').getBoundingClientRect().width > 1))
await page.evaluate(() => { const e = [...document.querySelectorAll('.oildaywin *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /^W24 oil input$/.test(e.textContent.trim()))[0]; if (e) e.setAttribute('data-wdcard', '1') })
await tapAt(s, '[data-wdcard="1"]', 'pw24-3-card', 1500)
say('after card', JSON.stringify(await state(s)), 'list still open', await page.evaluate(() => !!document.querySelector('.oildaywin') && document.querySelector('.oildaywin').getBoundingClientRect().width > 1), 'floatwins', await page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(e => e.getBoundingClientRect().width > 1).map(e => String(e.className).slice(0, 30))))
// close the input (Cancel) and see the list
await tapText(s, '^Cancel$', 'pw24-4-cancel', 900)
say('after close input', JSON.stringify(await state(s)), 'list open', await page.evaluate(() => !!document.querySelector('.oildaywin') && document.querySelector('.oildaywin').getBoundingClientRect().width > 1))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
