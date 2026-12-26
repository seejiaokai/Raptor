// d-j36c v1 - walker D: J36 (c) reproduced - the half of a row showing just below the stuck band pressed with the mouse
// (Hunter, jump142, his PC). Three rows at three depths under the band; and, beside it, the same row pressed whole in the
// middle of the screen. Logs every scroll the page's own code asks (reads only) and the page's scroll each frame.
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, settle, assertWhole, sleep, wheel, openRowInfo } from './d-lib.mjs'
say('d-j36c v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
await P.evaluate(() => {
  window.__asks = []
  const log = (k, a) => window.__asks.push([k, Math.round(scrollY), JSON.stringify(a).slice(0, 80), (new Error().stack || '').split('\n').slice(2, 4).map(x => x.trim()).join(' | ').slice(0, 160)])
  for (const k of ['scrollTo', 'scrollBy', 'scroll']) { const f = window[k].bind(window); window[k] = (...a) => { log('window.' + k, a); return f(...a) } }
  for (const k of ['scrollIntoView', 'scrollTo', 'scrollBy']) { const f = Element.prototype[k]; Element.prototype[k] = function (...a) { log((this.id || String(this.className).slice(0, 20) || this.tagName) + '.' + k, a); return f.apply(this, a) } }
  const fo = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (...a) { log((this.id || String(this.className).slice(0, 20) || this.tagName) + '.focus', a); return fo.apply(this, a) }
  window.__ys = []; addEventListener('scroll', () => window.__ys.push(Math.round(scrollY)), { passive: true })
})
const out = []
for (const [i, target, depth] of [[1, 1500, 20], [2, 1800, 35], [3, 2100, 10], [4, 1500, -1]]) {
  await P.keyboard.press('Escape'); await sleep(300)
  await toTop(s); await toY(s, target); await settle(s)
  // the row cut by the band's foot (or, depth -1, a row whole in the middle of the screen)
  const r = await P.evaluate(depth => {
    const t = document.getElementById('accTop').getBoundingClientRect(); const foot = t.bottom + 12
    const rows = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1)
    const row = depth < 0 ? rows.find(r => r.getBoundingClientRect().top > 350) : rows.find(r => { const q = r.getBoundingClientRect(); return q.top < foot && q.bottom > foot + 12 })
    if (!row) return null; const q = row.getBoundingClientRect()
    return { name: row.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(q.top), bottom: Math.round(q.bottom), foot: Math.round(foot), x: 900, y: depth < 0 ? Math.round((q.top + q.bottom) / 2) : Math.round(Math.min(q.bottom - 4, foot + Math.max(4, (q.bottom - foot) / 2))) }
  }, depth)
  if (!r) { out.push({ i, none: true }); continue }
  await P.evaluate(() => { window.__asks.length = 0; window.__ys.length = 0 })
  const y0 = await P.evaluate(() => Math.round(scrollY))
  await P.mouse.click(r.x, r.y); await sleep(700); await settle(s)
  const o = await openRowInfo(s)
  const res = { i, pressed: r, y0, y1: await P.evaluate(() => Math.round(scrollY)), opened: o?.name, rowTop: o?.top, editorBottom: o?.bottom, asks: await P.evaluate(() => window.__asks), ys: await P.evaluate(() => window.__ys.slice(0, 15)) }
  out.push(res); say('REPRO', J(res))
  await shot(s, `J36-c-repro-${i}`)
}
say('errs', s.errs)
await done(s); await closeAll()
