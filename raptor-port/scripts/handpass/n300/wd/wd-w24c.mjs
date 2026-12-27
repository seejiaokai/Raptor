import { K, say, sleep, pressAt, vis, state, topbar, openList, newInput, pressText } from './wd-lib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(3500)
await pressAt(s, '[data-testid="cell-dice-2026-12-20"]', 1200)
await K.shot(s, 'w24c-1-cell')
say('sheet', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.floatwin *, [class*=sheet] *, .modal *')].filter(e => e.getBoundingClientRect().width > 1 && (e.tagName === 'BUTTON' || e.tagName === 'SELECT' || e.tagName === 'INPUT')).map(e => e.tagName + '#' + e.id + '|' + (e.dataset.testid || '') + '|' + (e.textContent || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 30)).slice(0, 40))))
await pressAt(s, '[data-testid="bid-more"]', 900)
await K.shot(s, 'w24c-2-more')
say('more', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().top > 560).map(e => (e.dataset.testid || '') + '|' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))))
await pressText(s, '^Post out$', 1000)
await K.shot(s, 'w24c-3-postout')
say('postout', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.floatwin, [class*=sheet], .modal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 500)))))
await K.done(s); await K.closeAll()
