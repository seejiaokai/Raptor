// g3-probe13 v1 — Admin > Data (setup only)
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-probe13 v1')
G.lot('probe13-d', 'g3-probe13 v1')
const p = await G.mkP(false); const s = await G.win(p)
await G.worldList(s, [{ iso: '2026-02-10', remark: 'Wedding' }])
await G.signIn(s, 'ad')
await G.adminCat(s, 'Data'); await sleep(1000)
say('data page', await s.page.evaluate(() => (document.querySelector('#page-admin')?.innerText || '').split(String.fromCharCode(10)).join(' ').slice(0, 900)))
await G.shot(s, 'p13-data')
await G.finish()
