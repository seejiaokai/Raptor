// p-s9 v1 - walker P: J45 (every road stops at one line) with the failed-save band present - his D1666 test switch
// `?savefail` (a stand-in for a store that refuses, named), on jump142 as Hunter, his iPhone; then the "if time" ones on
// his iPhone turned on its side (874x402, the desktop's layout, a keyboard): J40 (Tab into the stuck row - the page must
// not move) and J29 (Tab through the column); J18's state table (upright).
import { open, signIn, go, users, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, rowSel, openRowInfo, mark, boxOf, row, dump, typeFind, clearFind, noteNow, ORIGIN } from './p-lib.mjs'
say('p-s9 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"], #page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`
let s, P, Y
if (want('j45')) {
  s = await open('jump142'); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
  await P.goto(ORIGIN + '/?savefail'); await P.waitForSelector('#luser', { timeout: 20000 })
  await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
  // a save that the store refuses: Outlaw's role changed and saved
  await scrollToY(s, 1200); await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700)
  await P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); e?.setAttribute('data-pw', 'role') })
  await P.locator('[data-pw="role"]').selectOption('admin'); await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'), null, 900)
  const fb = await P.evaluate(() => { const e = [...document.querySelectorAll('body *')].find(e => e.children.length < 4 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().height > 1); if (!e) return null; const r = e.getBoundingClientRect(); return { t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 100), top: Math.round(r.top), bottom: Math.round(r.bottom), pos: getComputedStyle(e).position } })
  await shot(s, 'J45-savefail-band', null, 'css')
  const pad = await P.evaluate(() => { const c = getComputedStyle(document.documentElement); return { spt: c.scrollPaddingTop, band: c.getPropertyValue('--pin-band').trim() } })
  const roads = []
  const B = async () => { const b = await band(s); return { pinFoot: b.top?.b, bar: b.bar } }
  // the jump
  await scrollToY(s, 1500); await tapAt(s, JS('people'), null, 0); await settle(s); await sleep(200); let ln = await line(s); roads.push({ road: 'jump People', head: ln.heads.people?.top, line: ln.line, ...(await B()) }); await shot(s, 'J45-jump-people', null, 'css')
  // + Add a person
  await toTop(s); await tapAt(s, '#accAddOpen', null, 600); const f = await P.evaluate(() => { const j = document.querySelector('.od-jumps').getBoundingClientRect(), f = document.getElementById('accAddBlock').getBoundingClientRect(); return { formTop: Math.round(f.top), jumpsFoot: Math.round(j.bottom) } }); roads.push({ road: '+ Add a person', ...f, ...(await B()) }); await shot(s, 'J45-add', null, 'css')
  { const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500) }
  // a cleared search with a row open
  await scrollToY(s, 1200); await bringAndTap(s, await rowSel(s, 'Piston'), null, 700); await toTop(s); await typeFind(s, 'pist'); await clearFind(s); await P.evaluate(() => document.activeElement?.blur()); await settle(s)
  const o = await openRowInfo(s); roads.push({ road: 'cleared search, row open', rowTop: o?.top, rowBottom: o?.bottom, ...(await B()) }); await shot(s, 'J45-cleared-search', null, 'css')
  if (o) await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'), null, 500)
  const fb2 = await P.evaluate(() => { const e = [...document.querySelectorAll('body *')].find(e => e.children.length < 4 && /Not saved/.test(e.textContent) && e.getBoundingClientRect().height > 1); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) } })
  say('J45', J({ fb, fb2, pad, roads }))
  const ok = roads.every(r => (r.head == null || Math.abs(r.head - r.line) <= 1) && (r.rowTop == null || r.rowTop >= r.pinFoot) && (r.formTop == null || Math.abs(r.formTop - r.jumpsFoot - 10) <= 1))
  row('J45 P (failed-save band present)', fb ? (ok ? 'SHOW HIM' : 'FAIL') : 'NOT WALKED', { failedSaveBand: fb, bandAfterRoads: fb2, pad, roads, note: 'the band without it: jump People 149.5/150 (J04), Add 10 under (PU-P 6), cleared search row 736-865 (J54), bell rings 472-614 clear of 131 (J42), keys lift 490-530 above 538 (J44)' }, ['J45-savefail-band.png', 'J45-jump-people.png', 'J45-add.png', 'J45-cleared-search.png'])
  say('errs', J(s.errs)); await done(s)
}
if (want('j18')) {
  s = await open('jump142'); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
  await signIn(s, 'ad2'); await go(s, 'admin')
  const T = []; const rd = async st => T.push({ st, jumps: jstr(await jumps(s)), lit: (await lit(s)).join('+') || '-' })
  await rd('first Admin screen')
  await users(s); await rd('top'); await scrollToY(s, 1400); await rd('mid'); await toFoot(s); await rd('end')
  for (const q of ['outlaw', 'cinc', 'kes', 'mako', 'zzqq']) { await toTop(s); await typeFind(s, q); await rd('search ' + q); await clearFind(s) }
  await P.evaluate(() => document.activeElement?.blur())
  await toTop(s); await tapAt(s, '#accAddOpen', null, 600); await rd('Add open'); { const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500) }
  await scrollToY(s, 1200); await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700); await rd('a row open'); await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'), null, 500)
  row('J18 P (state table)', 'RECORD', T)
  await done(s)
}
if (want('side')) {
  s = await open('jump142', { w: 874, h: 402 }); P = s.page; Y = () => P.evaluate(() => Math.round(scrollY * 10) / 10)
  await signIn(s, 'ad2'); await go(s, 'admin'); await users(s)
  const foc = () => P.evaluate(() => { const a = document.activeElement; return (a?.id || '') + '|' + (a?.dataset?.jump || '') + '|' + (a?.textContent || a?.value || '').replace(/\s+/g, ' ').trim().slice(0, 24) })
  // J40: mid-list, press a row, then Shift+Tab up into the stuck row; Tab down from the column's "Data"
  await scrollToY(s, 1500); await tapAt(s, JS('incoming'), null, 0); await settle(s); await sleep(1700); await scrollToY(s, 1500)
  const l0 = (await lit(s)).join('+')
  const r = await P.evaluate(() => { const rows = [...document.querySelectorAll('#page-admin .acc-row[data-person] .acc-tap')].filter(e => { const b = e.getBoundingClientRect(); return b.top > 200 && b.bottom < 380 }); rows[0]?.setAttribute('data-pw', 'r1'); return rows.length })
  await tapAt(s, '[data-pw="r1"]', null, 600); const opened = await openRowInfo(s); if (opened) { await tapAt(s, '[data-pw="r1"]', null, 600) }
  const y0 = await Y(); const steps = []
  for (let i = 0; i < 12; i++) { await P.keyboard.press('Shift+Tab'); await sleep(250); steps.push({ k: 'S-Tab', focus: await foc(), y: await Y(), lit: (await lit(s)).join('+') }); if (/accFind/.test(steps.at(-1).focus)) break }
  const col = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /^\s*Data/.test(b.textContent)); b?.setAttribute('data-pw', 'data'); return !!b })
  await P.evaluate(() => document.querySelector('[data-pw="data"]')?.focus({ preventScroll: true })); const y1 = await Y(); const down = []
  for (let i = 0; i < 4; i++) { await P.keyboard.press('Tab'); await sleep(250); down.push({ k: 'Tab', focus: await foc(), y: await Y() }) }
  await shot(s, 'J40-side-tab', null, 'css')
  row('J40 P (SIDE)', steps.filter(x => /accFind|accFilter|accAddOpen/.test(x.focus)).every(x => x.y === y0) && down.filter(x => /accFind|accFilter|accAddOpen/.test(x.focus)).every(x => x.y === y1) ? 'PASS' : 'FAIL', { heldBefore: l0, rowOpenedAndClosed: !!opened, y0, up: steps, fromDataY: y1, down }, ['J40-side-tab.png'])
  // J29: Tab from the top bar through the column
  await scrollToY(s, 0); await P.evaluate(() => { const u = document.querySelector('#undoBtn') || document.querySelector('.topbar button'); u?.focus() })
  const seq = []; const yA = await Y()
  for (let i = 0; i < 16; i++) { await P.keyboard.press('Tab'); await sleep(200); const f = await foc(); const ring = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const c = a.closest('.adm-nav, .adm-rail, aside')?.getBoundingClientRect(); return c ? { inCol: true, cut: r.left - 2 < c.left || r.right + 2 > c.right || r.top - 2 < c.top || r.bottom + 2 > c.bottom } : { inCol: false } }); seq.push(f + (ring.inCol ? (ring.cut ? ' [ring near edge]' : '') : ' [page]')); if (!ring.inCol && seq.length > 3 && /acc/.test(f)) break }
  await shot(s, 'J29-side-tab', null, 'css')
  // with hun typed: the grey jumps still stopped on?
  await tapAt(s, '#accFind', null, 200); await P.keyboard.type('hun'); await sleep(400)
  await P.evaluate(() => { const u = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /^\s*Users/.test(b.textContent)); u?.focus() }); const seq2 = []
  for (let i = 0; i < 6; i++) { await P.keyboard.press('Tab'); await sleep(200); seq2.push(await foc()) }
  row('J29 P (SIDE)', (await Y()) === yA ? 'RECORD' : 'FAIL', { fromTopBar: seq, pageMoved: (await Y()) - yA, withHun: seq2 }, ['J29-side-tab.png'])
  say('errs', J(s.errs)); await done(s)
}
dump('s9' + (ONLY ? '-' + ONLY.replace(/,/g, '_') : '') + '.json'); await closeAll()
