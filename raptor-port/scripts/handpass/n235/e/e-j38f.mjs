// e-j38f v1 - walker E: J38 frame by frame - with ?savefail (his D1666 test switch, a stand-in), stuck mid-list, Outlaw's
// role changed and Save pressed at its middle; every frame for 2 s: the "Not saved" band's foot, the top bar's foot, the
// pinned row's top, the column's top, the page's place, Outlaw's row top. A frame with the band drawn and the pinned row
// above its foot (an overlap) or more than 12 below it (a gap) is named; pictures at the band's first frame and after.
import { open, signIn, users, shot, say, J, closeAll, done, toY, sleep, bringAndPress, rowSel, row, dump } from './e-lib.mjs'
say('e-j38f v1')
const s = await open('jump142', { suffix: '?savefail' }); const P = s.page
await signIn(s, 'ad2'); await users(s); await toY(s, 1200)
await bringAndPress(s, await rowSel(s, 'Outlaw'), 700)
await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); e?.setAttribute('data-ew', 'role') })
await P.locator('[data-ew="role"]').selectOption('admin')
await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Save$/.test(b.textContent.trim())); b?.setAttribute('data-ews', '1') })
// Save brought into sight by the wheel first, as a person would (it stood below the window's foot)
for (let i = 0; i < 10; i++) { const bx = await P.evaluate(() => { const e = document.querySelector('[data-ews="1"]').getBoundingClientRect(); return [e.top, e.bottom, innerHeight] }); if (bx[1] < bx[2] - 10) break; await P.mouse.move(900, 400); await P.mouse.wheel(0, 200); await sleep(300) }
await sleep(400)
await P.evaluate(() => {
  window.__f = []; const t0 = performance.now(); let on = true
  const f = () => { if (!on) return; const e = [...document.querySelectorAll('body *')].find(e => e.children.length < 4 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().height > 1); const bar = document.querySelector('.topbar, header').getBoundingClientRect(); const t = document.getElementById('accTop').getBoundingClientRect(); const col = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside').getBoundingClientRect(); const o = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Outlaw')?.getBoundingClientRect(); window.__f.push([Math.round(performance.now() - t0), e ? Math.round(e.getBoundingClientRect().bottom) : null, Math.round(bar.bottom), Math.round(t.top), Math.round(col.top), Math.round(scrollY), o ? Math.round(o.top) : null]); requestAnimationFrame(f) }
  requestAnimationFrame(f); window.__fstop = () => { on = false; return window.__f }
})
const b = await P.evaluate(() => { const e = document.querySelector('[data-ews="1"]').getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 } })
await P.mouse.click(b.x, b.y)
let shotAt = null
for (let i = 0; i < 40; i++) { await sleep(50); const has = await P.evaluate(() => window.__f.some(x => x[1] != null)); if (has) { shotAt = await P.evaluate(() => window.__f.length); await shot(s, 'J38f-1-band-first'); break } }
await sleep(1500)
const fr = await P.evaluate(() => window.__fstop())
await shot(s, 'J38f-2-after')
const first = fr.findIndex(x => x[1] != null)
const bad = fr.filter(x => x[1] != null && (x[3] < x[1] - 1 || x[3] > x[1] + 14))
const changes = fr.filter((x, i) => i === 0 || J(x.slice(1)) !== J(fr[i - 1].slice(1)))
say('J38f', J({ n: fr.length, first, bad: bad.slice(0, 10), changes: changes.slice(0, 30) }))
row('J38 frame by frame (?savefail stand-in)', first < 0 ? 'NOT WALKED' : bad.length ? 'FAIL' : 'PASS', { frames: fr.length, firstBandFrame: fr[first], frameBefore: fr[first - 1], bad: bad.slice(0, 10), changes: changes.slice(0, 30), cols: '[ms, band foot, bar foot, pinned row top, column top, scrollY, Outlaw row top]' }, ['J38f-1-band-first.png', 'J38f-2-after.png'])
dump('j38f.json'); await done(s); await closeAll()
