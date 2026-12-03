import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f1probe v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
console.log('cancel toast', await R.cancelPcx(p))
const info = await p.evaluate(() => [...document.querySelectorAll('#schedBoard *')].filter(e => e.children.length === 0 && /programme|brief|PROG/i.test(e.textContent) === false && e.getBoundingClientRect().width > 0 && getComputedStyle(e).textDecorationLine !== 'none').slice(0, 15).map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 40), txt: e.getAttribute('data-txt'), t: e.textContent.trim().slice(0, 30), line: getComputedStyle(e).textDecorationLine })))
console.log(JSON.stringify(info))
const info2 = await p.evaluate(() => [...document.querySelectorAll('#schedBoard .cx, #schedBoard [data-txt^="ap:0.0"], #schedBoard [class*=cx]')].map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 50), txt: e.getAttribute('data-txt'), t: e.textContent.trim().slice(0, 30), line: getComputedStyle(e).textDecorationLine, bgi: getComputedStyle(e).backgroundImage.slice(0, 60) })))
console.log(JSON.stringify(info2))
await L.pic(p, 'probe-board')
await L.closeBoard(p)
console.log(await R.readDeco(p, R.DAY + '[data-txt="ap:0.0.prog"]'))
console.log(p.errs)
await b.close()
