import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await pressAt(s, '#notifyBell', 900); await K.shot(s, 'x14-bell')
say('bell text', await page.evaluate(() => { const p = [...document.querySelectorAll('[id*=notif],[class*=notif],[class*=bell]')].filter(e => e.getBoundingClientRect().width > 100 && e.getBoundingClientRect().height > 60).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 900)); return p.join(' ### ') }))
await page.keyboard.press('Escape')
await K.go(s, 'inputs'); await sleep(1200)
await W.pressText(s, '^List$', 900); await K.shot(s, 'x14-inputs-list')
say('OIL tags', await page.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /^OIL\?$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1).length))
await K.done(s); await K.closeAll()
