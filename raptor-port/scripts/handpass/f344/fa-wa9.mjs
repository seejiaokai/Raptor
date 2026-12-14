// fa-wa9 v1: WA9 (the first frames after the pick) and WA10 (beside the clear).
const W = await import('./fa-world.mjs'); const L = await import('./fa-lib2.mjs'); const { A, say, sleep, check, row } = L
const rec = s => s.page.evaluate(() => {
  const log = []
  const g = id => document.getElementById(id)
  const shown = e => !!e && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1
  const read = why => {
    const bar = ((g('sqnMenuBtn')?.textContent || '').match(/\d{3}/) || [null])[0]
    const e = { t: Math.round(performance.now()), why, bar, page: window.CURPAGE, inP: g('inFPerson')?.value ?? null, inT: g('inFType')?.value ?? null, inS: g('inFSearch')?.value ?? null, inBtn: g('inFiltersBtn') ? g('inFiltersBtn').textContent.replace(/\s+/g, ' ').trim() : null, q: g('qFilter')?.value ?? null, lgS: g('lgSearch')?.value ?? null, lgB: g('lgFilterBtn') ? g('lgFilterBtn').textContent.replace(/\s+/g, ' ').trim() : null, qRows: g('qtbl') ? g('qtbl').querySelectorAll('tbody tr').length : null }
    const last = log[log.length - 1]
    if (!last || JSON.stringify({ ...last, t: 0, why: 0 }) !== JSON.stringify({ ...e, t: 0, why: 0 })) log.push(e)
  }
  const mo = new MutationObserver(() => read('mut')); mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true })
  let on = true; const raf = () => { if (!on) return; read('raf'); requestAnimationFrame(raf) }; requestAnimationFrame(raf)
  read('start'); window.__farec = { stop: () => { on = false; mo.disconnect(); return log } }
})
const recStop = s => s.page.evaluate(() => window.__farec.stop())
const judge = log => { const f149 = log.filter(e => e.bar === '149'); const bad = f149.filter(e => (e.inP && e.inP !== 'all') || (e.inT && e.inT !== 'all') || (e.inS) || (e.q) || (e.lgS) || (e.lgB && e.lgB !== 'Filter') || /\d/.test(e.inBtn || '')); return { frames: log.length, f149: f149.length, bad: bad.slice(0, 4), first149: f149[0] || null } }
for (const tag of ['d', 'p']) {
  const s = await L.start(tag, 'wa9', 'fa-wa9 v1')
  const w = await W.makeWorld(s)
  /* ---- WA9 Inputs with a 142 man in Person */
  await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  await W.setBoxes(s, { person: 'Anvil', type: 'Training', search: 'a' }); await sleep(300)
  await rec(s)
  await L.pickVia(s, 149, `${tag}-wa9-inputs-pick`); await sleep(1500)
  const lg1 = judge(await recStop(s))
  check(`${tag} WA9 Inputs: no frame of 149 narrowed or with 142's words`, lg1.f149 > 0 && lg1.bad.length === 0, lg1)
  await L.pickVia(s, 142); await sleep(500)
  /* Quals with a filter */
  await A.go(s, 'quals'); await sleep(400); await L.A.typeIn(s, '#qFilter', 'an'); await sleep(300)
  await rec(s); await L.pickVia(s, 149, `${tag}-wa9-quals-pick`); await sleep(1500)
  const lg2 = judge(await recStop(s))
  check(`${tag} WA9 Quals: no frame of 149 narrowed or with 'an' in the box`, lg2.f149 > 0 && lg2.bad.length === 0, lg2)
  await L.pickVia(s, 142); await sleep(500)
  /* Logic on Fired this week */
  await A.go(s, 'logic'); await sleep(400); await A.press(s, '#lgFilterBtn', null, 400); await L.pressText(s, /^Fired this week/, null, 500)
  const lgb = await L.A.shown(s, '#lgFilterBtn') ? await s.page.evaluate(() => document.getElementById('lgFilterBtn').textContent.trim()) : null
  await rec(s); await L.pickVia(s, 149, `${tag}-wa9-logic-pick`); await sleep(1500)
  const lg3 = judge(await recStop(s))
  check(`${tag} WA9 Logic (was "${lgb}"): no frame of 149 narrowed`, lg3.f149 > 0 && lg3.bad.length === 0, lg3)
  await L.pickVia(s, 142); await sleep(500)
  /* ---- WA10 Quals: sort, scroll; pinned heading against 149's columns */
  await A.go(s, 'quals'); await sleep(400)
  await A.press(s, '#qViewA', null, 400)
  const thSel = await s.page.evaluate(() => { const th = [...document.querySelectorAll('#qtbl thead th')].find(t => /^Initials/i.test(t.textContent.trim())) || document.querySelectorAll('#qtbl thead th')[1]; th.setAttribute('data-fa10', '1'); return th.textContent.trim() })
  await A.press(s, '[data-fa10="1"]', null, 400)
  await s.page.evaluate(() => window.scrollTo(0, 400)); await sleep(200)
  const sortMark = () => s.page.evaluate(() => ({ marks: [...document.querySelectorAll('#qtbl thead th')].filter(t => /[▲▼]/.test(t.textContent)).map(t => t.textContent.trim()), scrollY: Math.round(window.scrollY), first: document.querySelector('#qtbl tbody tr:nth-child(2) input, #qtbl tbody tr:nth-child(2) td')?.textContent?.trim().slice(0, 20) }))
  const qb = await sortMark(); await A.shot(s, `${tag}-wa10-quals-142-sorted-scrolled`)
  await L.pickVia(s, 149, `${tag}-wa10-quals-pick`); await sleep(900)
  const qa = await sortMark(); await A.shot(s, `${tag}-wa10-quals-149`)
  row(`${tag} WA10 Quals sort (${thSel}) and scroll before / after the pick (RECORD: opens whole?)`, 'RECORD', { before: qb, after: qa }, [`${tag}-wa10-quals-142-sorted-scrolled`, `${tag}-wa10-quals-149`])
  await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  const align = await s.page.evaluate(() => { const ths = [...document.querySelectorAll('#qtbl thead th')]; const tr = [...document.querySelectorAll('#qtbl tbody tr')].find(r => r.querySelectorAll('td').length > 3); if (!tr) return null; const tds = [...tr.querySelectorAll('td')]; const d = ths.map((t, i) => tds[i] ? Math.round(Math.abs(t.getBoundingClientRect().left - tds[i].getBoundingClientRect().left) * 10) / 10 : null); return { n: ths.length, maxDev: Math.max(...d.filter(x => x !== null)), devs: d.join(',') } })
  await A.shot(s, `${tag}-wa10-quals-149-top`)
  check(`${tag} WA10 Quals heading lines up with 149's columns`, !!align && align.maxDev <= 2, align)
  await L.pickVia(s, 142); await sleep(400)
  /* Inputs: sort, a new input pinned, scroll */
  await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  const inSort = await s.page.evaluate(() => { const th = [...document.querySelectorAll('#intbl thead th')].find(t => /^Name/i.test(t.textContent.trim())); if (!th) return null; th.setAttribute('data-fa10b', '1'); return th.textContent.trim() })
  if (inSort) await A.press(s, '[data-fa10b="1"]', null, 400)
  await A.press(s, '#inCalBtn', null, 600); await A.press(s, '[data-icday="2026-12-17"]', null, 600); await A.press(s, '#icPopAdd', null, 700)
  await s.page.locator('#inpEditPerson').selectOption({ label: 'Basher' }); await s.page.locator('#inpEditType').selectOption({ label: 'Meeting' }); await A.press(s, '#inpEditSave', null, 900)
  for (const x of ['.floatwin.inpedwin .win-x', '[data-testid="win-inputsday-x"]']) if (await A.shown(s, x)) await A.press(s, x, null, 500)
  await A.press(s, '#inListBtn', null, 600)
  await s.page.evaluate(() => window.scrollTo(0, 300)); await sleep(200)
  const inM = () => s.page.evaluate(() => ({ marks: [...document.querySelectorAll('#intbl thead th')].filter(t => /[▲▼]/.test(t.textContent)).map(t => t.textContent.trim()), pinned: [...document.querySelectorAll('#intbl tbody tr, #inList > *')].filter(r => /pin|new|fresh|just/i.test(r.className)).length, rowClasses: [...document.querySelectorAll('#intbl tbody tr, #inList > *')].slice(0, 3).map(r => r.className.slice(0, 40)), scrollY: Math.round(window.scrollY), rows: document.querySelectorAll('#intbl tbody tr, #inList > *').length }))
  const ib = await inM(); await A.shot(s, `${tag}-wa10-inputs-142-sort-pinned`)
  await L.pickVia(s, 149, `${tag}-wa10-inputs-pick`); await sleep(900)
  const ia = await inM(); await A.shot(s, `${tag}-wa10-inputs-149`)
  row(`${tag} WA10 Inputs sort (${inSort}), a pinned new input, scroll before / after the pick (RECORD: opens whole?)`, 'RECORD', { before: ib, after: ia }, [`${tag}-wa10-inputs-142-sort-pinned`, `${tag}-wa10-inputs-149`])
  /* Inputs toolbar neighbours before and after the count goes */
  await L.pickVia(s, 142); await sleep(500); await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  const tb = () => s.page.evaluate(() => Object.fromEntries(['inNew', 'inRangeBtn', 'inCalBtn', 'inListBtn', 'inFiltersBtn', 'inGear', 'inFPerson', 'inFType', 'inFSearch'].map(id => { const e = document.getElementById(id); if (!e || e.getBoundingClientRect().width < 1) return [id, null]; const r = e.getBoundingClientRect(); return [id, `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}x${Math.round(r.height)}`] })))
  await W.setBoxes(s, { person: 'Anvil', type: 'Training', search: 'a' }); await W.panel(s, false); await sleep(300)
  const t1 = await tb(); await A.shot(s, `${tag}-wa10-toolbar-with-count`)
  await L.pickVia(s, 149); await sleep(700); await W.panel(s, false); await sleep(300)
  const t2 = await tb(); await A.shot(s, `${tag}-wa10-toolbar-count-gone`)
  await L.pickVia(s, 142); await sleep(500); await sleep(300)
  const t3 = await tb()
  row(`${tag} WA10 Inputs toolbar: neighbours measured with the count, after the count goes (149), and a 142 round trip (RECORD)`, 'RECORD', { withCount: t1, on149: t2, back142: t3 }, [`${tag}-wa10-toolbar-with-count`, `${tag}-wa10-toolbar-count-gone`])
}
await A.finish()
