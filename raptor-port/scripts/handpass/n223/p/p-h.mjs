// p-h - U36 (fit and pictures on the phone, Saber), the number's flash read over time (U19 / U21 / U30), and where U10's
// open row stands after the search is cleared
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, lineBtn, foldSel, foldUnit, pick, barSq, PID, boxOf, noteNow, pidOf, inSight, curPage, go, loc, openBurger, closeBurger } from './p-lib.mjs'
say('p-h v1')
const WORLD = resolve(TMP, 'world.json')
const only = process.env.ONLY || ''
/* the number's opacity, sampled every frame for ~1.6 s, inside the page */
const sampleK = w => w.page.evaluate(() => new Promise(res => {
  const k = [...document.querySelectorAll('.topbar .mark .k')].find(e => e.getBoundingClientRect().width > 0)
  const out = []; const t0 = performance.now()
  const f = () => { const o = k ? getComputedStyle(k).opacity : 'none'; const c = k ? getComputedStyle(k).color : ''; if (!out.length || out[out.length - 1].o !== o || out[out.length - 1].c !== c) out.push({ t: Math.round(performance.now() - t0), o, c }); if (performance.now() - t0 < 1700) requestAnimationFrame(f); else res({ text: k?.textContent, out, anims: document.getAnimations().map(a => a.animationName || 'web-anim') }) }
  requestAnimationFrame(f)
}))
if (!only || only === 'flash') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2')
    /* a pick from the ☰ menu: the menu closed by a tap on its shade, then the number read */
    await openBurger(w); await tap(w, '#drawerSqnBtn', 400)
    await w.page.locator('.sqm-row').filter({ visible: true }).filter({ has: w.page.locator('.sqm-num', { hasText: /^149$/ }) }).first().tap(); await sleep(300)
    const drawerAfterPick = await w.page.locator('#drawerNav:visible').count()
    await w.page.touchscreen.tap(395, 700)
    const s1 = await sampleK(w)
    FACT('flash.pick', { drawerAfterPick, bar: await barSq(w), ...s1 })
    await shot(w, 'FL-1-after-pick')
    /* the link */
    await users(w); const u142 = await foldUnit(w, 142)
    await tap(w, foldSel(u142), 400); await tap(w, rowSel(PID.us, u142), 500)
    await loc(w, '#accEdEditOn').tap()
    const s2 = await sampleK(w)
    FACT('flash.link', { bar: await barSq(w), ...s2 })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u10m') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    const u142 = await foldUnit(w, 142)
    await tap(w, '#accFind', 200); await w.page.keyboard.type('Ran', { delay: 40 }); await sleep(500)
    await tap(w, rowSel(PID.us, u142), 500); await tap(w, lineBtn(149, 'none'), 300)
    const before = await boxOf(w, '#page-admin .acc-edit'), sy0 = await w.page.evaluate(() => scrollY)
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
    const fb = await boxOf(w, '#accFind'); await w.page.touchscreen.tap(fb.x + fb.w - 10, fb.y + fb.h / 2); await sleep(800)
    const after = await boxOf(w, '#page-admin .acc-edit'), sy1 = await w.page.evaluate(() => scrollY)
    FACT('U10m', { before, sy0, after, sy1, vh: 874, find: await w.page.inputValue('#accFind'), row: (await openRow(w))?.unsaved })
    await shot(w, 'U10m-after-clear-at-rest')
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u36') {
  const w = await world({ state: WORLD })
  try {
    /* the data: Bandit (no sign-in) and the longest callsign on 142, by Saber's presses */
    await signIn(w, 'ad'); await users(w)
    for (const [cs, ini, seat] of [['Bandit', 'BD', /^Pilot/], ['Wolfmanmammoth', 'WM', /^WSO/]]) {
      if (!(await w.page.locator('#accAddCs:visible').count())) await tap(w, '#accAddOpen', 600)
      await w.page.fill('#accAddCs', cs); await w.page.fill('#accAddIni', ini)
      const sv = await w.page.evaluate(src => [...document.querySelector('#accAddSeat').options].find(o => new RegExp(src).test(o.textContent))?.value, seat.source)
      await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'C'); await sleep(200)
      await tap(w, '#accAdd', 900); FACT('U36.add.' + cs, await noteNow(w))
    }
    await pick(w, 149); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    /* 1. each fold, the Filter, a short row, the search, the link - a picture after each tap and settled */
    const vis = async sel => inSight(w, sel)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
    await press(w, foldSel(u142), 'U36-1a-142-open'); FACT('U36.1a', { below: await vis(foldSel(u142) + ' + .acc-list .acc-row') })
    await press(w, foldSel(u142), 'U36-1b-142-close')
    await press(w, foldSel(u150), 'U36-1c-150-open'); FACT('U36.1c', { below: await vis(foldSel(u150) + ' + .acc-list .acc-row') })
    await press(w, foldSel(u150), 'U36-1d-150-close')
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(w, '#accFilter', 'U36-1e-filter-open'); FACT('U36.1e', await boxOf(w, '#accFilterPanel'))
    await press(w, '#accFilter', 'U36-1f-filter-close')
    await tap(w, '#accFind', 200); await w.page.keyboard.type('Wolf', { delay: 40 }); await sleep(500)
    await shot(w, 'U36-1g-search-wolf')
    const wolf = await pidOf(w, 'Wolfmanmammoth')
    await press(w, rowSel(wolf, u142), 'U36-1h-short-row-longest')
    const ed = await boxOf(w, '#page-admin .acc-edit'), eo = await boxOf(w, '#accEdEditOn'), sv = await boxOf(w, '#accEdSave'), cn = await boxOf(w, '#accEdCancel')
    const nm = await w.page.evaluate(p => { const e = document.querySelector(`#page-admin .acc-row[data-person="${p}"] .acc-name`); const r = e.getBoundingClientRect(); return { w: Math.round(r.width), right: Math.round(r.right), scrollW: e.scrollWidth, clientW: e.clientWidth } }, wolf)
    FACT('U36.1h', { ed, eo, sv, cn, nm, wide: (await usersRead(w)).wide })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
    const fb = await boxOf(w, '#accFind'); await w.page.touchscreen.tap(fb.x + fb.w - 10, fb.y + fb.h / 2); await sleep(40); await shot(w, 'U36-1i-clear-tap'); await sleep(700); await shot(w, 'U36-1i-clear')
    FACT('U36.1i', { find: await w.page.inputValue('#accFind'), row: (await openRow(w))?.pid, rowBox: await boxOf(w, '#page-admin .acc-edit') })
    await press(w, '#accEdEditOn', 'U36-1j-link', 1300)
    FACT('U36.1j', { bar: await barSq(w), ring: await inSight(w, '.acc-ring .acc-name'), row: (await openRow(w))?.short })
    await tap(w, '#accEdCancel', 300)
    /* 2. the longest count */
    await pick(w, 149); await users(w)
    FACT('U36.2', (await usersRead(w)).folds.map(f => f.words))
    /* 3. scroll down the page in steps and back, 142 open: the top bar opaque, no sideways scroll, the last row reachable */
    await tap(w, foldSel(u142), 400)
    const bar = await w.page.evaluate(() => { const b = document.querySelector('.topbar'); const c = getComputedStyle(b); return { bg: c.backgroundColor, bf: c.backdropFilter || c.webkitBackdropFilter, pos: c.position, z: c.zIndex, h: Math.round(b.getBoundingClientRect().height) } })
    FACT('U36.3.bar', bar)
    const H = await w.page.evaluate(() => document.documentElement.scrollHeight)
    const rec = []
    for (let y = 0, i = 0; y <= H; y += 700, i++) {
      await w.page.evaluate(y => window.scrollTo(0, y), y); await sleep(120)
      const m = await w.page.evaluate(() => { const b = document.querySelector('.topbar').getBoundingClientRect(); const pts = [40, 120, 200, 300, 380].map(x => document.elementFromPoint(x, b.bottom - 4)); return { sy: Math.round(scrollY), sx: Math.round(scrollX), sw: document.documentElement.scrollWidth, under: pts.map(e => e ? (e.closest('.topbar') ? 'bar' : (e.className || e.tagName).toString().slice(0, 20)) : 'none') } })
      rec.push(m)
      if (i % 3 === 0) await shot(w, `U36-3-scroll-${String(i).padStart(2, '0')}`, { x: 0, y: 0, w: 402, h: 120 })
    }
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
    await shot(w, 'U36-3z-foot')
    const last = await w.page.evaluate(() => { const rows = [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] .acc-row')]; const l = rows[rows.length - 1]; const r = l.getBoundingClientRect(); return { name: l.querySelector('.acc-name')?.textContent, bottom: Math.round(r.bottom), vh: innerHeight } })
    /* the flick: a fast wheel down and back */
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
    await w.page.mouse.move(200, 500).catch(() => {})
    let flick = 'n/a'
    try { await w.page.mouse.wheel(0, 20000); await sleep(600); const a = await w.page.evaluate(() => scrollY); await w.page.mouse.wheel(0, -20000); await sleep(600); flick = { down: a, back: await w.page.evaluate(() => scrollY) } } catch (e) { flick = 'wheel refused: ' + String(e).slice(0, 80) }
    FACT('U36.3', { steps: rec.length, sideways: rec.filter(r => r.sx || r.sw > 402).length, leaks: rec.filter(r => r.under.some(u => u !== 'bar')).map(r => r.sy + ':' + r.under.join('|')), last, flick })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
await closeAll()
