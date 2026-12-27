import { K, say, sleep, pressAt, vis, state, topbar, pressText } from './wd-lib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.adminCat(s, 'Squadrons'); await sleep(900)
await K.shot(s, 'w23x-1-squadrons')
say(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-admin button, #page-admin input, #page-admin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.value || b.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 30)).slice(0, 40))))
await pressText(s, '^\\+ New squadron', 900)
await K.shot(s, 'w23x-2-new')
say(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('input, select, button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().top > 100).map(b => b.tagName + '#' + b.id + '|' + (b.textContent || b.value || b.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 30)).slice(0, 60))))
await K.done(s); await K.closeAll()
