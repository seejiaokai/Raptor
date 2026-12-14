// d-j40r v1 - walker D: J40 reproduced (Hunter, jump142, his PC, a fresh world). (1) mid-list, no hold: Tab from the
// column's "Data" onto the stuck search, Filter, "+ Add a person"; (2) mid-list, Shift+Tab from the first row under the
// band up into the stuck row. scrollY after each key; every scroll the page's own code asks logged (reads only).
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, settle, assertWhole, sleep } from './d-lib.mjs'
say('d-j40r v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
await P.evaluate(() => {
  window.__asks = []
  const log = (k, a) => window.__asks.push([k, Math.round(scrollY), JSON.stringify(a).slice(0, 60)])
  for (const k of ['scrollTo', 'scrollBy', 'scroll']) { const f = window[k].bind(window); window[k] = (...a) => { log('window.' + k, a); return f(...a) } }
  for (const k of ['scrollIntoView', 'scrollTo', 'scrollBy']) { const f = Element.prototype[k]; Element.prototype[k] = function (...a) { log((this.id || String(this.className).slice(0, 20) || this.tagName) + '.' + k, a); return f.apply(this, a) } }
})
const F = () => P.evaluate(() => { const a = document.activeElement; return { el: a.id || (a.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim()) || String(a.className).slice(0, 20), y: Math.round(scrollY), asks: window.__asks.splice(0) } })
await toTop(s); await toY(s, 1500)
await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /^\s*Data/.test(b.textContent)).focus({ preventScroll: true }))
const a = [await F()]
for (let i = 0; i < 3; i++) { await P.keyboard.press('Tab'); await sleep(250); await settle(s); a.push(await F()) }
say('TAB DOWN', J(a)); await shot(s, 'J40-r-tab-down')
await toTop(s); await toY(s, 1500)
await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(); const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => r.getBoundingClientRect().top > t.bottom + 12); r.querySelector('.acc-tap').focus({ preventScroll: true }) })
const b = [await F()]
for (let i = 0; i < 4; i++) { await P.keyboard.press('Shift+Tab'); await sleep(250); await settle(s); b.push(await F()) }
say('SHIFT TAB UP', J(b)); await shot(s, 'J40-r-shift-tab-up')
say('errs', s.errs)
await done(s); await closeAll()
