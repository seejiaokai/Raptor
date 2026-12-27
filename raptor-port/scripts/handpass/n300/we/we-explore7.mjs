import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, openInputWindow } from './we-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await openInputWindow(s, 'x')
say('cands', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.inpedwin *')].filter(e => /^14$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 3).map(e => e.tagName + '.' + e.className.toString().slice(0, 30) + '@' + Math.round(e.getBoundingClientRect().x) + ',' + Math.round(e.getBoundingClientRect().y) + ' ch' + e.children.length))))
await K.done(s); await K.closeAll()
