// First look: the pages, the board's fields, what the history starts with.
import { launch, open, go, pic, sleep } from './lib.mjs'
const b = await launch(); const p = await open(b, { w: 1229 })
console.log(await p.evaluate(() => [String(new Date()), navigator.userAgent, window.CURPAGE]))
await pic(p, '00-view'); await go(p, 'editsched'); await pic(p, '00-edit')
await p.evaluate(() => window.openScheduler(2)); await sleep(700); await pic(p, '00-board')
const f = await p.$$eval('#sbBoard [data-bfld]', es => es.map(e => [e.dataset.bfld, e.tagName, (e.value || '').slice(0, 25), Math.round(e.getBoundingClientRect().width)].join('|')))
console.log(f.length, f.join('  '))
console.log((await p.$$eval('#sbBoard [data-slot],#sbBoard [data-fill]', es => es.map(e => e.dataset.slot || e.dataset.fill))).join(' '))
await p.click('#sbHist'); await sleep(500); await pic(p, '00-hist')
console.log(await p.evaluate(() => Object.keys(localStorage).map(k => k + ':' + localStorage[k].length)))
await b.close()
