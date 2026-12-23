// d-s10 v1 - walker D, his PC: J40 (Tab into the stuck row - the page must not move), J45 (Quals' add-person opener as a
// road onto the pad), and "if time" J09 (a run longer than a second and a half - every fold opened) and J41 (Tab down the
// rows - no focused control hidden under the band). Hunter on jump142; Saber on cards for J45.
import { open, signIn, users, adminCat, go, pick, jumps, jstr, lit, line, topRow, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, sleep, pressAt, wheel, frames, recStart, recStop, recSum, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, noteNow, vis } from './d-lib.mjs'
const ONLY = (process.env.ONLY || 'J40,J45,J09,J41').split(',')
say('d-s10 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s)
const Y = () => P.evaluate(() => Math.round(scrollY))
const F = () => P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const t = document.getElementById('accTop')?.getBoundingClientRect(); return { el: a.id || (a.dataset?.jump ? 'jump:' + a.dataset.jump : '') || (a.closest('[id$="Head"]')?.id) || (a.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim()) || String(a.className).slice(0, 20), top: Math.round(r.top), bottom: Math.round(r.bottom), bandFoot: t ? Math.round(t.bottom + 12) : null, y: Math.round(scrollY), inTop: !!a.closest('#accTop') } })

if (ONLY.includes('J40')) {
  const out = {}
  // with "Incoming" held, the page mid-way: Tab down from the column's Data into the stuck row
  await toTop(s); await toY(s, 1500); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1500)
  await toY(s, 1500)
  const y0 = await Y(), l0 = (await lit(s)).join('+')
  await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => /^\s*Data/.test(b.textContent)).focus({ preventScroll: true }))
  const down = []
  for (let i = 0; i < 4; i++) { await P.keyboard.press('Tab'); await sleep(250); await settle(s); down.push(await F()) }
  out.down = { y0, lit0: l0, stops: down, lit: (await lit(s)).join('+') }
  await shot(s, 'J40-tab-down')
  // Shift+Tab back up: from the first control after the stuck row, to "+ Add a person", Filter, the search box
  const up = []
  for (let i = 0; i < 3; i++) { await P.keyboard.press('Shift+Tab'); await sleep(250); await settle(s); up.push(await F()) }
  out.up = { stops: up, lit: (await lit(s)).join('+') }
  await shot(s, 'J40-shift-tab-up')
  // from a pressed row mid-list, Shift+Tab: the keys climb the rows above it
  await toY(s, 1500); await P.mouse.click(1400, 600); const rs = await rowSel(s, 'Outlaw'); await bringAndPress(s, rs, 400); await P.keyboard.press('Escape'); await sleep(200)
  const rowUp = []; for (let i = 0; i < 3; i++) { await P.keyboard.press('Shift+Tab'); await sleep(200); rowUp.push(await F()) }
  out.rowUp = rowUp
  const moved = [...down, ...up].filter(x => x.inTop).map(x => x.y)
  row('J40', moved.every(y => y === y0) ? 'PASS' : 'FAIL', out, ['J40-tab-down.png', 'J40-shift-tab-up.png'])
}

if (ONLY.includes('J41')) {
  await toTop(s); await P.evaluate(() => document.getElementById('accAddOpen').focus())
  const hid = [], seen = []
  for (let i = 0; i < 70; i++) {
    await P.keyboard.press('Tab'); await sleep(90)
    const f = await F(); seen.push(f.el)
    if (f.y > 0 && !f.inTop && f.top < f.bandFoot) hid.push(f)
    if (/accOtherHead|accArchToggle/.test(f.el)) break
  }
  await shot(s, 'J41-last-tab')
  row('J41', hid.length ? 'FAIL' : 'PASS', { stops: seen.length, hiddenUnderBand: hid.slice(0, 6), last: seen.slice(-4) }, ['J41-last-tab.png'])
}

if (ONLY.includes('J09')) {
  // every squadron fold and Archived opened so the page is longer
  await toFoot(s)
  for (const n of ['149', '150']) { const st = await P.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-dwf', n); return b.getAttribute('aria-expanded') }, n); if (st === 'false') await bringAndPress(s, `[data-dwf="${n}"]`, 400) }
  if (await boxOf(s, '#accArchToggle')) { const e = await P.getAttribute('#accArchToggle', 'aria-expanded'); if (e === 'false') await bringAndPress(s, '#accArchToggle', 400) }
  const vt = await P.evaluate(() => document.getElementById('accViewToggle')?.getAttribute('aria-expanded')); if (vt === 'false') await bringAndPress(s, '#accViewToggle', 400)
  const res = []
  for (const [k, from] of [['people', 'foot'], ['others', 'top']]) {
    if (from === 'foot') await toFoot(s); else await toTop(s)
    await recStart(s); await pressAt(s, JS(k), 0); await settle(s); await sleep(1700)
    const r = await recStop(s); const sum = recSum(r)
    const runEnd = r.lastScroll ?? 0
    const fr = r.frames
    const firstWhite = fr.find(x => x[3].includes(k))?.[0] ?? null
    res.push({ k, from, runMs: runEnd, max: (await line(s)).max, litSeq: sum.litSeq, litChangesBeforeEnd: fr.filter(x => x[0] <= runEnd && x[2] !== k && x[0] > 30).length, firstWhite, whiteBeforeRest: firstWhite != null && firstWhite < runEnd })
    await shot(s, `J09-${k}-from-${from}`)
  }
  row('J09', res.every(x => x.litChangesBeforeEnd === 0) ? 'PASS' : 'FAIL', res, ['J09-people-from-foot.png', 'J09-others-from-top.png'])
  row('J09 SHOW HIM', 'SHOW HIM', res.map(x => ({ k: x.k, runMs: x.runMs, firstWhite: x.firstWhite })), [])
}
say('errs', s.errs)
await done(s)

if (ONLY.includes('J45')) {
  // Quals' add-person opener as a road: Saber, cards
  const k = await open('cards'); const K = k.page
  await signIn(k, 'ad'); await go(k, 'quals'); await sleep(900)
  const opener = await K.evaluate(() => { const b = [...document.querySelectorAll('#page-quals button, #page-quals a')].find(b => b.getBoundingClientRect().width > 1 && /add (a )?person|\+ ?Add/i.test(b.textContent)); if (!b) return null; b.setAttribute('data-dwq', '1'); return b.textContent.replace(/\s+/g, ' ').trim() })
  let r = { opener }
  if (opener) {
    await bringAndPress(k, '[data-dwq="1"]', 1200); await settle(k)
    r.after = await K.evaluate(() => { const t = document.getElementById('accTop')?.getBoundingClientRect(); const a = document.getElementById('accAddBlock')?.getBoundingClientRect(); return { page: window.CURPAGE, y: Math.round(scrollY), topRow: t ? [Math.round(t.top), Math.round(t.bottom)] : null, form: a ? Math.round(a.top) : null, keys: document.activeElement?.id, stuck: document.getElementById('accTop')?.hasAttribute('data-stuck') } })
    await shot(k, 'J45-quals-opener')
  }
  row('J45 Quals opener', 'RECORD', r, ['J45-quals-opener.png'])
  say('errs', k.errs); await done(k)
}
dump('s10.json')
await closeAll()
