import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'editsched'); await sleep(1000)
const mark = (txt, nth = 0, tag = 'wx') => page.evaluate(([txt, nth, tag]) => { const l = [...document.querySelectorAll('button,a,[role=button],[role=menuitem],li,div.mi')].filter(b => b.getBoundingClientRect().width > 1 && b.textContent.replace(/\s+/g, ' ').trim() === txt); const b = l[nth]; if (!b) return null; b.setAttribute('data-' + tag, '1'); return l.length }, [txt, nth, tag])
say('templ', await mark('Templates', 0))
await pressAt(s, '[data-wx="1"]', 700)
await K.shot(s, 'x-templ')
const items = await page.evaluate(() => [...document.querySelectorAll('button,a,[role=menuitem]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)).filter(t => /templ|duty|wave|plan|day/i.test(t)))
say('items', JSON.stringify(items))
await page.keyboard.press('Escape'); await sleep(300)
say('live', await mark('Live working copy▾', 0, 'wy'))
await pressAt(s, '[data-wy="1"]', 700)
await K.shot(s, 'x-plans')
const items2 = await page.evaluate(() => [...document.querySelectorAll('button,a,[role=menuitem],input')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)).slice(0, 200))
say('items2', JSON.stringify(items2))
await K.done(s); await K.closeAll()
