import * as K from '../kr-d-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, pressAt, vis, bringAndPress } = K
const J = x => JSON.stringify(x)
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
await K.go(s, 'tracker'); await sleep(4000)
await pressAt(s, '#sylMenuBtn', 800)
await K.shot(s, 'p3-sylmenu')
say('menu', J(await page.evaluate(() => [...document.querySelectorAll('button,[role=menuitem],a,div')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().left > 400 && b.getBoundingClientRect().left < 900 && b.getBoundingClientRect().top > 100 && b.getBoundingClientRect().top < 600 && b.children.length < 3 && b.textContent.trim().length < 40 && b.textContent.trim().length > 2).map(b => b.tagName + '#' + b.id + ' ' + b.textContent.replace(/\s+/g, ' ').trim()).slice(0, 30))))
await K.done(s); await K.closeAll()
