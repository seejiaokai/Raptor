import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f4probe v1')
L.SIZES.D.opts.deviceScaleFactor = 1
const { b, p } = await L.world('D')
await A.stage(p, 0)
R.out('remark before', await p.locator(R.DAY + '[data-txt="fr:0.0.0.0"]').first().evaluate(e => e.textContent))
await A.erase(p, R.DAY + '[data-txt="fr:0.0.0.0"]'); await A.away(p)
await L.openBoard(p, 0); await L.wait(p, 500)
R.out('board cx-ish', await p.evaluate(() => [...document.querySelectorAll('#schedBoard button, #schedBoard [data-txt]')].filter(e => e.getBoundingClientRect().width > 0 && (/^CX$/.test(e.textContent.trim()) || /cx/i.test(Object.keys(e.dataset).join(' ')) || /^fr:0\.0\.0\./.test(e.getAttribute('data-txt') || ''))).slice(0, 14).map(e => ({ tag: e.tagName, cls: String(e.className).slice(0, 30), ds: JSON.stringify(e.dataset), t: e.textContent.trim().slice(0, 20), y: Math.round(e.getBoundingClientRect().y) }))))
await L.pic(p, 'probe-board')
await b.close()
