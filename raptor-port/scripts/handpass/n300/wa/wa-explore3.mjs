import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'editsched'); await sleep(1000)
const mark = (txt, nth = 0, tag = 'wx') => page.evaluate(([txt, nth, tag]) => { const l = [...document.querySelectorAll('button,a,[role=button],[role=menuitem],li,div')].filter(b => b.getBoundingClientRect().width > 1 && b.textContent.replace(/\s+/g, ' ').trim().replace(/^\S*\s?/, m => m) === txt || (b.children.length < 3 && b.getBoundingClientRect().width > 1 && b.textContent.replace(/\s+/g, ' ').trim().endsWith(txt) && b.textContent.length < txt.length + 4)); const b = l[nth]; if (!b) return null; b.setAttribute('data-' + tag, '1'); return l.length }, [txt, nth, tag])
await pressAt(s, (await mark('Templates', 0), '[data-wx="1"]'), 700)
say('manage', await mark('Manage templates', 0, 'wz'))
await pressAt(s, '[data-wz="1"]', 900)
await K.shot(s, 'x-manage')
const items = await page.evaluate(() => [...document.querySelectorAll('button,a,input,textarea,select')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + (b.tagName === 'INPUT' ? '[' + b.type + ':' + b.value + ']' : '') + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)).slice(0, 80))
say('items', JSON.stringify(items))
await K.done(s); await K.closeAll()
