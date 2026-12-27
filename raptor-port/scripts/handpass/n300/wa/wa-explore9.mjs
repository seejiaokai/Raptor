import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText } from './wa-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'inputs'); await sleep(900)
await page.evaluate(() => { const d = [...document.querySelectorAll('.ib-day')].filter(b => b.getBoundingClientRect().width > 1)[10]; d.setAttribute('data-wd', '1') })
await pressAt(s, '[data-wd="1"]', 900)
await pressAt(s, '#icAddPuck', 700)
await pressAt(s, '.ic-poppuck-edit', 200)
await page.keyboard.type('zz', { delay: 40 })
await pressAt(s, '#icNewNotePpl', 800)
say('anvil', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length < 3 && /Anvil/.test(e.textContent) && e.textContent.length < 12 && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().y < 960).map(e => e.tagName + '.' + String(e.className).slice(0, 25) + ':' + JSON.stringify(e.textContent) + ' ' + JSON.stringify(e.getBoundingClientRect().toJSON ? [Math.round(e.getBoundingClientRect().x), Math.round(e.getBoundingClientRect().y), Math.round(e.getBoundingClientRect().width)] : 0)))))
await K.done(s); await K.closeAll()
