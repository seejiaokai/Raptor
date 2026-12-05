import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state } from './wa-common.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'admin'); await sleep(500)
await K.adminCat(s, 'Squadron config'); await sleep(500)
await pressAt(s, '#admDutyTpl', 800)
await pressAt(s, '.modal input.tm', 200)
await page.keyboard.type('0730', { delay: 40 })
const probe = () => page.evaluate(() => { const b = document.querySelector('#sqnMenuBtn').getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { hit: e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 40), z: getComputedStyle(document.querySelector('.modal')?.parentElement || document.body).zIndex } })
say('probe', JSON.stringify(await probe()))
// tab loop
const seq = []
for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); seq.push(await page.evaluate(() => { const a = document.activeElement; return a.tagName + '#' + a.id + '.' + String(a.className).slice(0, 12) })) }
say('tabseq', JSON.stringify(seq))
await K.shot(s, 'x-tab')
await K.done(s); await K.closeAll()
