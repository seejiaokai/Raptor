import { K, say, sleep, tapAt, vis, state, tapText } from './wd-plib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.openBurger(s)
await K.shot(s, 'px1-burger')
say(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,a')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(b => b.tagName + '#' + b.id + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25)).filter(t => /logout|member|Hunter/i.test(t)))))
await K.done(s); await K.closeAll()
