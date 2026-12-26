import { say, sleep, pressAt, press, K, state, bellOpen, bellInfo } from './wc-lib.mjs'
say('wc-explore15b v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'leavewar'); await sleep(4000)
const iso = K.sgToday()
await page.locator(`[data-testid="cell-dj-${iso}"]`).first().evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(500)
await pressAt(s, `[data-testid="cell-dj-${iso}"]`, 1000)
await K.shot(s, 'x15-sheet')
say('sheet', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.floatwin,[role=dialog]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || b.className) + ':' + b.textContent.replace(/\s+/g, ' ').slice(0, 200)))))
say('ctl', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.floatwin button,.floatwin select,.floatwin input,[role=dialog] button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid ? '@' + b.dataset.testid : '') + ':' + (b.value || b.textContent.replace(/\s+/g, ' ').trim()).slice(0, 24)).slice(0, 50))))
await pressAt(s, '[data-testid="bid-more"]', 800); await K.shot(s, 'x15-more'); say('more', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().top > 200).map(b => (b.dataset.testid ? '@' + b.dataset.testid : '') + ':' + b.textContent.replace(/s+/g, ' ').trim().slice(0, 24)).filter(t => /post|po|out|sans|overseas|transfer|more/i.test(t)).slice(0, 20))))
await pressAt(s, '[data-testid="bid-postout"]', 900); await K.shot(s, 'x15-postout'); say('po', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.floatwin,[role=dialog]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid || b.className) + ':' + b.textContent.replace(/ +/g, ' ').slice(0, 400)))), JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.floatwin button,.floatwin select,.floatwin input')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.dataset.testid ? '@' + b.dataset.testid : '') + ':' + (b.value || b.textContent.trim()).slice(0, 22)).slice(0, 40))))
await K.done(s); await K.closeAll(); process.exit(0)
