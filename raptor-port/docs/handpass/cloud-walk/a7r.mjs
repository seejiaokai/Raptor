/* a7 (a) again where the first script's press fell on the event window itself: here the press is on a grid day that is really in sight (P), or on the shade (D) */
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
/* a man's day in sight, nothing over it; on D the shade lies over it, which is what the press meets */
const dayInSight = k => k.p.evaluate(() => { const win = document.querySelector('[data-testid="event-sheet"]').getBoundingClientRect(); for (const e of document.querySelectorAll('[data-testid^="cell-"]')) { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width < 2 || x < 260 || x > innerWidth - 20 || y > innerHeight - 10 || y < 150) continue; if (x > win.left - 8 && x < win.right + 8 && y > win.top - 8) continue; const t = document.elementFromPoint(x, y); return { id: e.dataset.testid, x, y, meets: String(t?.dataset?.testid || t?.className || t?.tagName).slice(0, 40) } } return null })
const through = async (k, H, name, way) => {
  await way(); await k.pic(name + '-asked'); if (await H.snap(name) === 'NO QUESTION') return
  k.say('   grid meanwhile', await k.grid(), '| page', await k.where()); await H.keep(); k.say('   kept: keys', await k.keys(), await k.up()); await H.ev('   kept')
  await way(); await k.key('Escape', 400); k.say('   Escape: keys', await k.keys(), await k.up()); await H.ev('   Escape'); await way(); const b = await k.L('discard-card').boundingBox(); await k.raw(b.x + b.width / 2, b.y > 120 ? b.y - 30 : b.y + b.height + 30); await k.wait(400); k.say('   beside:', await k.up()); await H.drop(name + '-discarded', 900); await H.snap('   Discard'); k.say('   page', await k.where(), 'grid', await k.grid())
}
const grid = k => async () => { const d = await dayInSight(k); k.say('   the day pressed', d); await k.raw(d.x, d.y); await k.wait(600) }
await run([
  ['a7r-day', 'P', async k => { const H = h(k); await k.camp(); await k.open(14); await k.type('event-text', 'camp'); await through(k, H, 'gridday', grid(k)) }],
  ['a7r-desk', 'D', async k => { const H = h(k); await k.camp(); for (const [n, w] of [['grid', grid(k)], ['topbar', () => k.poke('#topnav [data-page="inputs"]', 500)], ['view', () => k.poke('war-picker', 500)]]) { await k.open(14); await k.type('event-text', 'camp'); await through(k, H, n, w) } }],
  ['a7r-keys', 'D', async k => { const H = h(k); await k.camp(); await k.open(14); await k.type('event-text', 'camp'); await k.key('Enter'); await H.snap('Enter in Name'); await H.ev('Enter'); k.say('grid', await k.grid()); await H.arrows('Enter'); await k.pic('enter')
    const t = []; for (let i = 0; i < 25; i++) { await k.key('Tab', 60); t.push(await k.keys()) } k.say('25 Tabs', t); await k.pic('tabs'); await H.snap('after the Tabs') }],
])
