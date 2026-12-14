import { say, sleep, pressAt, press, K, state, openInputsList, bellOpen, bellLines } from './wc-lib.mjs'
say('wc-explore5 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await openInputsList(s)
await press(s, '+ Input', { exact: false, ms: 900 })
await K.shot(s, 'x5-saber-window')
say('win fields', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('input,textarea,select,button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.left > 1080 }).map(b => b.tagName[0] + (b.id ? '#' + b.id : '') + '[' + (b.type || '') + ']' + (b.value || b.textContent.replace(/\s+/g, ' ').trim()).slice(0, 25)).slice(0, 25))))
say('type opts', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#inpEditType option')].map(o => o.textContent))))
say('person ctrl', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[id*=Person],[id*=person],[class*=ppick],[class*=person]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '.' + String(b.className).slice(0, 30) + ':' + b.textContent.replace(/\s+/g, ' ').slice(0, 30)).slice(0, 15))))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
