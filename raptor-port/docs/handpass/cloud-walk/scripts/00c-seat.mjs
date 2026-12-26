// How a filled seat takes another man: press, press the crew list; or drag him there.
import { launch, open, go, sleep, pic } from './lib.mjs'
const b = await launch(); const p = await open(b, { w: 1536, h: 860 }); p.setDefaultTimeout(4000)
await go(p, 'editsched'); await p.evaluate(() => window.openScheduler(2)); await sleep(500)
const at = s => p.evaluate(s => window.slotVal(s), s)
console.log('before', await at('2.0.0.0.p'))
await p.locator('#sbBoard [data-slot="2.0.0.0.p"]').first().click(); await sleep(200)
console.log('ARM', await p.evaluate(() => [window.ARM, document.querySelector('#sbBoard [data-slot="2.0.0.0.p"]').className, document.querySelector('#sbBoard [data-slot="2.0.0.0.p"]').outerHTML.slice(0, 300)]))
await pic(p, '00-seat')
await p.locator('#sbRoster [data-person="beams"]:visible').first().click(); await sleep(300)
console.log('after press-press', await at('2.0.0.0.p'))
const box = async s => { const r = await p.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
const [x, y] = await box('#sbRoster [data-person="boosh"]:visible'), [u, v] = await box('#sbBoard [data-slot="2.0.0.0.p"]')
await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - 20, y + 5, { steps: 4 }); await p.mouse.move(u, v, { steps: 12 }); await sleep(100); await p.mouse.up(); await sleep(400)
console.log('after drag', await at('2.0.0.0.p'))
await b.close()
