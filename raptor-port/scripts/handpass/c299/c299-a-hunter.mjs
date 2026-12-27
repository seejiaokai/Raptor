// c299-a-hunter v1 (walker A) — Hunter (Plan of 149 and 150), desktop 1536x864: C3 C4 C5 C7 C8 C14 (a --part filter picks groups)
import * as A from './c299-a-lib.mjs'
const { row, check, shot, sleep } = A
const part = (process.argv.find(a => a.startsWith('--part=')) || '--part=all').slice(7)
const on = k => part === 'all' || part.split('+').includes(k)
A.lot('a2-hunter-' + part, 'v1')
const p = await A.profile(); const s = await A.win(p)
const { page } = s
// ---- world: 150 made, Hunter given Plan of 149 and 150 by Saber's own controls
await A.signIn(s, 'ad')
await A.newSquadron(s, 150, 'Kestrel · 149')
const g1 = await A.setAccess(s, 'Hunter', 149, 'plan'); const g2 = await A.setAccess(s, 'Hunter', 150, 'plan')
row('setup', 'RECORD', { g1, g2, menu: await A.menuOrder(s) })
await A.signOut(s); await A.signIn(s, 'ad2')
const bellNow = async n => A.realBell(s, n)
// Hunter's bell: show 142, 149, 150 all on
await A.bellOpen(s); await A.showSet(s, { '142': true, '149': true, '150': true }); const b0 = await A.bellRead(s); await A.bellClose(s)
row('setup-hunter-bell', 'RECORD', { show: b0.show.map(x => `${x.t}${x.on ? '+' : '-'}`), lines: b0.lines.map(l => l.words) })
await A.display(s)
const sw = async n => (await A.snap(s)).rows.find(r => r.num === n).swatch
const realShow = async n => ((await A.realBell(s)).show || []).find(x => x.startsWith(n))
const GOLD = 'rgb(212, 175, 55)'
const rowsOnly = a => a.rows.map(r => `${r.num}${r.open ? '*' : ''}:${r.swatch}`).join(' ')
const dropSlide = async () => { // close the open row (drops a slide), as a person does
  const st = await A.dspState(s); if (st.open) await A.dspOpen(s, st.open)
}
if (on('c3')) {
  /* C3: slide there and back */
  await A.dspOpen(s, 149, '10-c3-open149')
  const o = await A.snap(s)
  row('C3-untouched', 'RECORD', { save: o.st.save, reset: o.st.reset, sw: await sw('149'), light: o.st.light, hue: o.st.hue })
  await A.keys(s, 'hue', 'ArrowRight', 5); const r5 = await A.snap(s)
  await shot(s, '11-c3-right5')
  await A.keys(s, 'hue', 'ArrowLeft', 5); const l5 = await A.snap(s)
  await shot(s, '12-c3-back5')
  row('C3-keys-there-and-back', 'RECORD', { afterRight5: { save: r5.st.save, sw: r5.rows.find(r => r.num === '149').swatch, hue: r5.st.hue.v, light: r5.st.light.v }, afterLeft5: { save: l5.st.save, sw: l5.rows.find(r => r.num === '149').swatch, hue: l5.st.hue.v, light: l5.st.light.v }, original: GOLD })
  // the mouse drag through blue and violet and back
  const st0 = await A.dspState(s)
  await A.dragMouse(s, 'hue', 0.7, '13-c3-drag-to-violet')
  const dv = await A.snap(s)
  await A.dragMouse(s, 'hue', st0.hue.v / 359, '14-c3-drag-back')
  const db = await A.snap(s)
  row('C3-drag-through-violet-and-back', 'RECORD', { lightBegan: st0.light, lightAtViolet: dv.st.light, lightBack: db.st.light, hueBack: db.st.hue.v, sw: db.rows.find(r => r.num === '149').swatch, save: db.st.save, same: db.rows.find(r => r.num === '149').swatch === GOLD })
  // now a real change, Save, and look at what is shown
  await A.dspSet(s, 'hue', 150); const shownBefore = await sw('149'); const pvBefore = ((await A.snap(s)).pv.show.find(x => x.t === '149') || {}).color
  await A.dspSave(s, '15-c3-save')
  const aft = await A.snap(s); const real = await realShow('149')
  row('C3-after-save', 'RECORD', { openRow: aft.st.open, save: aft.st.save, reset: aft.st.reset, swatchShownBeforeSave: shownBefore, swatchAfter: aft.rows.find(r => r.num === '149').swatch, previewBefore: pvBefore, previewAfter: (aft.pv.show.find(x => x.t === '149') || {}).color, realBell: real, focus: aft.st.focus })
  check('C3 a changed colour is saved, then row, preview and real bell agree and equal the colour shown at Save', aft.rows.find(r => r.num === '149').swatch === shownBefore && /149\+/.test(real || '') && real.endsWith(shownBefore.replace('rgb', 'rgb')), { shownBefore, after: aft.rows.find(r => r.num === '149').swatch, real })
  if (aft.st.save.lit) { await A.dspSave(s, '16-c3-save-again'); row('C3-save-again', 'RECORD', await A.dspState(s)) } else row('C3-save-again', 'RECORD', { note: 'Save greyed after the first press; nothing to press again' })
  await A.dspReset(s, '17-c3-reset-clean'); await dropSlide()
}
if (on('c4')) {
  /* C4: doors inside Display; once with Colour only, once with both sliders */
  await A.dspOpen(s, 149) // open from closed state (Reset left it open? handled)
  await dropSlide()
  const doors = ['escape', 'row142-then-row150', 'row149-again']
  for (const both of [false, true]) {
    for (const door of doors) {
      const tag = `${both ? 'both' : 'colour'}-${door}`
      await dropSlide(); await A.dspOpen(s, 149)
      await A.keys(s, 'hue', 'ArrowRight', 12)
      if (both) await A.keys(s, 'light', 'ArrowRight', 4)
      const pre = await A.snap(s)
      await shot(s, `20-c4-${tag}-slid`)
      if (door === 'escape') await page.keyboard.press('Escape')
      else if (door === 'row142-then-row150') { await A.dspOpen(s, 142, `21-c4-${tag}-142`); var mid = await A.snap(s); await A.dspOpen(s, 150, `22-c4-${tag}-150`) }
      else await A.dspOpen(s, 149, `21-c4-${tag}-149again`)
      await sleep(400)
      const post = await A.snap(s)
      const real = await realShow('149')
      await shot(s, `23-c4-${tag}-after`)
      const openRows = post.rows.filter(r => r.open).map(r => r.num)
      row(`C4-${tag}`, 'RECORD', { slid: pre.rows.find(r => r.num === '149').swatch, afterRows: rowsOnly(post), openRows, midOpen: door.startsWith('row142') ? mid.rows.filter(r => r.open).map(r => r.num) : undefined, previewAfter: (post.pv.show.find(x => x.t === '149') || {}).color, realBell: real, focusAfter: post.st.focus, saveLit: post.st.save, note: 'reading (c) — shown to him' })
      check(`C4 ${tag}: one row open at a time; slide not saved to anyone`, openRows.length <= 1 && (post.rows.find(r => r.num === '149').swatch === GOLD || openRows.includes('149')) && /rgb\(212, 175, 55\)/.test(real || ''), { openRows, real, swatch149: post.rows.find(r => r.num === '149').swatch })
    }
  }
  await dropSlide()
}
if (on('c5')) {
  /* C5: leaving Display with a slide and coming back */
  const leaves = [
    ['users-in-admin-list', async () => { await A.adminCat(s, 'Users') }],
    ['edit-schedule-top-bar', async () => { await A.go(s, 'editsched') }],
    ['reload', async () => { await page.reload(); await sleep(1500); if (await A.shown(s, '#luser')) await A.signIn(s, 'ad2') }],
  ]
  for (const both of [false, true]) for (const [nm, leave] of leaves) {
    const tag = `${both ? 'both' : 'colour'}-${nm}`
    if ((await A.curPage(s)) !== 'admin') await A.go(s, 'admin')
    await A.display(s); await dropSlide(); await A.dspOpen(s, 149)
    await A.keys(s, 'hue', 'ArrowRight', 12); if (both) await A.keys(s, 'light', 'ArrowRight', 4)
    const slid = await sw('149'); await shot(s, `30-c5-${tag}-slid`)
    await leave(); await sleep(600)
    await shot(s, `31-c5-${tag}-left`)
    const where = await A.where(s)
    // back at once
    let back = {}
    if ((await A.curPage(s)) !== 'admin') await A.go(s, 'admin')
    const onDisplayAtOnce = await A.shown(s, '[data-testid="display-row-149"]')
    if (!onDisplayAtOnce) await A.display(s)
    await sleep(400)
    const a1 = await A.snap(s); await shot(s, `32-c5-${tag}-back`)
    back = { adminReopenedOnDisplay: onDisplayAtOnce, rows: rowsOnly(a1), open: a1.st.open, save: a1.st.save, real149: await realShow('149') }
    // after another page has settled
    await A.go(s, 'viewsched').catch(() => {}); await sleep(900)
    if ((await A.curPage(s)) !== 'admin') await A.go(s, 'admin')
    const again = await A.shown(s, '[data-testid="display-row-149"]'); if (!again) await A.display(s)
    const a2 = await A.snap(s)
    row(`C5-${tag}`, 'RECORD', { slid, whereAfterLeave: where, back, afterAnotherPage: { reopenedOnDisplay: again, rows: rowsOnly(a2), open: a2.st.open }, note: 'reading (c) — shown to him' })
    check(`C5 ${tag}: saved colours intact, the slide not saved`, a1.rows.find(r => r.num === '149').swatch === GOLD && a2.rows.find(r => r.num === '149').swatch === GOLD, { a1: rowsOnly(a1), a2: rowsOnly(a2) })
  }
}
if (on('c7')) {
  /* C7: a slide stays a draft until Save */
  if ((await A.curPage(s)) !== 'admin') await A.go(s, 'admin'); await A.display(s); await dropSlide(); await A.dspOpen(s, 149)
  await A.keys(s, 'hue', 'ArrowRight', 40)
  const slid = await sw('149')
  const bl = await A.realBell(s, '40-c7-real-bell-over-display')
  row('C7-real-bell-while-slid', 'RECORD', { slid, realShow149: (bl.show || []).find(x => x.startsWith('149')), lines: bl.lines, preview: ((await A.snap(s)).pv.show.find(x => x.t === '149') || {}).color, note: 'reading — what the real bell shows with a slide open' })
  check('C7 the real bell does NOT wear an unsaved slide', /212, 175, 55/.test((bl.show || []).find(x => x.startsWith('149')) || ''), { show: bl.show })
  await A.dspSave(s, '41-c7-saved')
  const bl2 = await A.realBell(s, '42-c7-real-bell-after-save')
  check('C7 after Save the real bell wears it', (bl2.show || []).find(x => x.startsWith('149')).includes(slid.replace('rgb(', '').replace(')', '')), { slid, show: bl2.show, lines: bl2.lines })
  await A.dspReset(s); await dropSlide()
}
if (on('c8')) {
  /* C8: Escape's order with something open over the row */
  if ((await A.curPage(s)) !== 'admin') await A.go(s, 'admin'); await A.display(s); await dropSlide(); await A.dspOpen(s, 149)
  await A.keys(s, 'hue', 'ArrowRight', 12)
  const slid = await sw('149')
  await A.bellOpen(s, '50-c8-bell-open')
  await page.keyboard.press('Escape'); await sleep(500)
  const e1 = { bellOpen: await A.bellOpenNow(s), st: await A.dspState(s), sw: await sw('149'), active: await page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.getAttribute('data-testid') || a.className || a.tagName) : null }) }
  await shot(s, '51-c8-after-esc-1')
  await page.keyboard.press('Escape'); await sleep(500)
  const e2 = { bellOpen: await A.bellOpenNow(s), st: await A.dspState(s), sw: await sw('149') }
  await shot(s, '52-c8-after-esc-2')
  check('C8 first Escape closes the bell only; row and slide stay', e1.bellOpen === false && e1.st.open === '149' && e1.sw === slid, { slid, e1 })
  row('C8-second-escape-bell', 'RECORD', { e2, note: 'reading (c)' })
  // the Schedules menu
  await A.dspOpen(s, 149); if ((await A.dspState(s)).open !== '149') await A.dspOpen(s, 149)
  await A.keys(s, 'hue', 'ArrowRight', 12)
  const slid2 = await sw('149')
  await A.press(s, '#sqnMenuBtn', '53-c8-menu-open', 500)
  const menuUp = await A.shown(s, '.sqm-row')
  await page.keyboard.press('Escape'); await sleep(500)
  const m1 = { menuStill: await A.shown(s, '.sqm-row'), st: await A.dspState(s), sw: await sw('149'), active: await page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.getAttribute('data-testid') || a.className || a.tagName) : null }) }
  await shot(s, '54-c8-menu-after-esc-1')
  check('C8 first Escape closes the Schedules menu only; row and slide stay', menuUp && !m1.menuStill && m1.st.open === '149' && m1.sw === slid2, { menuUp, slid2, m1 })
  await page.keyboard.press('Escape'); await sleep(500)
  row('C8-second-escape-menu', 'RECORD', { st: await A.dspState(s), sw: await sw('149'), note: 'reading (c)' })
  await dropSlide()
}
if (on('c14')) {
  /* C14: the preview: a look or a control? */
  if ((await A.curPage(s)) !== 'admin') await A.go(s, 'admin'); await A.display(s); await dropSlide()
  const pre = await A.snap(s)
  const rb0 = await A.realBell(s)
  const attrs = await page.evaluate(() => { const pv = document.querySelector('[data-testid="display-preview"]'); const b = pv.querySelector('button'); const cs = getComputedStyle(b); return { inert: pv.hasAttribute('inert'), ariaHidden: pv.getAttribute('aria-hidden'), pe: cs.pointerEvents, cursor: cs.cursor, tabindexButtons: [...pv.querySelectorAll('button')].map(x => x.tabIndex), lines: [...pv.querySelectorAll('.bl-line')].length, markAll: !!pv.querySelector('[data-testid="bell-markall"]') || /Mark all read/i.test(pv.textContent), words: pv.textContent.replace(/\s+/g, ' ').trim() } })
  row('C14-preview-facts', 'RECORD', attrs)
  await shot(s, '60-c14-preview')
  // click the 149 Show button, a line, an unread dot — by the mouse at their place
  const pts = await page.evaluate(() => { const pv = document.querySelector('[data-testid="display-preview"]'); const q = (sel, f) => { const e = [...pv.querySelectorAll(sel)].find(f || (() => true)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }; return { show149: q('button', b => b.textContent.trim() === '149'), line: q('.bl-line'), dot: q('.bl-dot') } })
  const before = JSON.stringify({ rb: rb0.show, lines: rb0.lines, page: await A.curPage(s), open: pre.st.open })
  const results = {}
  for (const [k, pt] of Object.entries(pts)) {
    if (!pt) { results[k] = 'not drawn'; continue }
    await page.mouse.move(pt[0], pt[1]); await sleep(200); await shot(s, `61-c14-hover-${k}`)
    await page.mouse.click(pt[0], pt[1]); await sleep(400); await shot(s, `62-c14-click-${k}`)
    results[k] = { pageNow: await A.curPage(s), previewShow149: ((await A.snap(s)).pv.show.find(x => x.t === '149') || {}).on, cursorAt: await page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, pt) }
  }
  const rb1 = await A.realBell(s)
  const after = JSON.stringify({ rb: rb1.show, lines: rb1.lines, page: await A.curPage(s), open: (await A.dspState(s)).open })
  check('C14 clicking the preview changes nothing (real bell, page, lines)', before === after, { results, realBeforeAfterSame: before === after, show: rb1.show })
  // Tab stops inside the preview
  await page.mouse.click(5, 400); await sleep(100)
  let inPv = 0; const seq = []
  for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); const f = await page.evaluate(() => { const a = document.activeElement; return { inPv: !!a.closest('[data-testid="display-preview"]'), t: (a.id || a.getAttribute('data-testid') || a.className || a.tagName).toString().slice(0, 30) } }); seq.push(f.t); if (f.inPv) inPv++ }
  check('C14 Tab never stops inside the preview', inPv === 0, { stops: seq.slice(0, 25) })
  // the Show button of the preview vs the real bell's 149 (switch the real one off) — does the preview follow?
  await A.bellOpen(s); await A.showPress(s, 149); await A.bellClose(s)
  const offState = await A.snap(s)
  row('C14-real-149-off-then-preview', 'RECORD', { previewShow: offState.pv.show.map(x => `${x.t}${x.on ? '+' : '-'}`), rowsStillListed: offState.rows.map(r => r.num) })
  await shot(s, '63-c14-real-149-off')
  await A.bellOpen(s); await A.showPress(s, 149); await A.bellClose(s)
}
await A.finish()
