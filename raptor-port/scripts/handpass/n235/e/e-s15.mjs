// e-s15 v1 - walker E: J32's other cases - the window drawn 900 > 820 > 900 (the browser's own window bounds) mid-list
// with (a) a row open and an unsaved pick, (b) "+ Add a person" open with a callsign typed, (c) Filter open with a tick;
// then (d) at 820 with Admin's first screen (Users not opened). Hunter, jump142 (Saber, world for the pick). Each width:
// exactly one set of jumps, the open work kept or not (RECORD), the pad the layout's.
import { open, signIn, users, adminCat, go, jumps, jstr, lit, line, map, compact, shot, say, J, closeAll, done, toTop, toY, settle, sleep, pressAt, boxOf, bringAndPress, rowSel, openRowInfo, row, dump, curPage } from './e-lib.mjs'
say('e-s15 v1')
const s = await open('world', { w: 900, h: 730 }); const P = s.page
await signIn(s, 'ad'); await users(s)
const cdp = await s.ctx.newCDPSession(P); const { windowId } = await cdp.send('Browser.getWindowForTarget')
const setW = async w => { await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: w, height: 730 } }); await sleep(700); await settle(s) }
const read = () => P.evaluate(() => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const desk = [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].filter(shown).map(b => b.dataset.jump + (b.classList.contains('on') ? '*' : ''))
  const ph = [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(shown).map(b => b.dataset.jump + (b.classList.contains('on') ? '*' : ''))
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(shown); const row = ed?.closest('.acc-row')
  const cs = getComputedStyle(document.documentElement)
  return { iw: innerWidth, page: window.CURPAGE, desk, phone: ph, pad: cs.scrollPaddingTop, band: cs.getPropertyValue('--pin-band').trim(), openRow: row ? (row.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() + ' ' + [...ed.querySelectorAll('button[aria-pressed="true"]')].map(b => (b.closest('[aria-label]')?.getAttribute('aria-label') || '').replace('Access to ', '') + ':' + b.dataset.line).join(',')) : null, add: [...document.querySelectorAll('#accAddBlock input')].filter(shown).map(i => i.id + '=' + i.value).join(' '), filter: !!([...document.querySelectorAll('.od-fpanel')].find(shown)), ticks: [...document.querySelectorAll('.od-fpanel button[aria-pressed="true"]')].map(b => b.textContent.trim()).join(','), y: Math.round(scrollY) }
})
const out = {}
// (a) a row open with an unsaved pick: Osprey under "▸ 149" on 142, View picked
await toTop(s)
await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); b?.setAttribute('data-ewf', '149') })
await bringAndPress(s, '[data-ewf="149"]', 500)
const osp = await P.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Osprey'); if (!r) return null; r.setAttribute('data-ewr', 'o'); return '.acc-row[data-ewr="o"] .acc-tap' })
if (osp) { await bringAndPress(s, osp, 600); await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]', 300) }
out.a = [{ w: 900, ...(await read()) }]
for (const w of [820, 900]) { await setW(w); out.a.push({ w, ...(await read()) }); await shot(s, `J32-a-row-w${w}`) }
await P.keyboard.press('Escape'); await sleep(300)
// (b) Add open with a callsign typed
await toTop(s); await pressAt(s, '#accAddOpen', 600); await pressAt(s, '#accAddCs', 100); await P.keyboard.type('Walkwide', { delay: 20 })
out.b = [{ w: 900, ...(await read()) }]
for (const w of [820, 900]) { await setW(w); out.b.push({ w, ...(await read()) }); await shot(s, `J32-b-add-w${w}`) }
if (await boxOf(s, '#accAddCancel')) await bringAndPress(s, '#accAddCancel', 300)
// (c) Filter open with Pilots ticked
await toTop(s); await toY(s, 800); await pressAt(s, '#accFilter', 500)
await P.evaluate(() => { const b = [...document.querySelectorAll('.od-fpanel button')].find(b => /^Pilots$/.test(b.textContent.trim())); b?.setAttribute('data-ewp', '1') }); await pressAt(s, '[data-ewp="1"]', 300)
out.c = [{ w: 900, ...(await read()) }]
for (const w of [820, 900]) { await setW(w); out.c.push({ w, ...(await read()) }); await shot(s, `J32-c-filter-w${w}`) }
await P.keyboard.press('Escape'); await sleep(200)
// (d) 820 with Admin's first screen (Users not opened)
await setW(820); await go(s, 'viewsched'); await sleep(300); await go(s, 'admin'); await sleep(500)
out.d = await read(); await shot(s, 'J32-d-820-admin-first')
await setW(1024); out.m1024 = await read(); await shot(s, 'J32-m1024')
say('J32b', J(out))
const both = [...out.a, ...out.b, ...out.c].filter(x => (x.desk.length > 0) === (x.phone.length > 0))
row('J32 (a)(b)(c) open work across 821 (RECORD what is kept)', both.length ? 'FAIL' : 'RECORD', out, ['J32-a-row-w820.png', 'J32-a-row-w900.png', 'J32-b-add-w820.png', 'J32-b-add-w900.png', 'J32-c-filter-w820.png', 'J32-c-filter-w900.png', 'J32-d-820-admin-first.png', 'J32-m1024.png'])
say('errs', s.errs); dump('s15.json'); await done(s); await closeAll()
