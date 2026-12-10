import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, openInputWindow, pageHas, allText } from './we-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
say('start', JSON.stringify(await state(s)))
await K.go(s, 'admin'); await sleep(500)
say('admin entries', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))))
say('topnav', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#topnav a')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.page + ':' + b.textContent.trim()))))
say('bar buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('header button, #topbar button, .topbar button, #roleBadge, #sqnMenuBtn')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : b.className.toString().slice(0, 20)) + ':' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25)))))
const ok = await openInputWindow(s, 'Dentist we-a')
say('opened', ok, JSON.stringify(await state(s)))
await K.shot(s, 'we-explore-input')
say('buttons in window', JSON.stringify(await allText(s, '.')))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
