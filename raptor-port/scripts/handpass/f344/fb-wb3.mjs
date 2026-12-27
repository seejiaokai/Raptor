// WB3 — the week's three search boxes (Edit Schedule #searchE, View-only #searchV, the Board #searchB), a word typed so pucks light; pick;
// then a change of WEEK on one squadron with words in the box (RECORD).
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb3', 'fb-wb3 v1')
const lit = s => s.page.evaluate(() => ({ hl: document.querySelectorAll('.puck.hl').length, dim: document.querySelectorAll('.puck.dim').length }))
const vis = (s, id) => s.page.evaluate(id => { const e = [...document.querySelectorAll('#' + id)].find(n => n.getBoundingClientRect().width > 1); return e ? e.value : null }, id)
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const s = await mk(size, 'base')
  await A.signIn(s, 'ad')
  for (const [pg, id] of [['editsched', 'searchE'], ['viewsched', 'searchV']]) {
    const t = `${tag}-${pg}`
    await A.go(s, pg); await sleep(1200)
    const l0 = await lit(s)
    await A.typeIn(s, '#' + id, 'Reaper'); await sleep(600)
    const l1 = await lit(s); const v1 = await vis(s, id)
    const p1 = await shot(s, `${t}-1-typed`)
    await L.pickVia(s, 149, `${t}-2-pick`); await sleep(600)
    const v2 = await vis(s, id); const l2 = await lit(s); const bar = await L.barNum(s)
    const p3 = await shot(s, `${t}-3-149`)
    check(`${t} WB3: word typed (lit ${l0.hl}->${l1.hl}); pick 149: box empty, nothing lit`, l1.hl > 0 && v1 === 'Reaper' && bar === '149' && (v2 === '' || v2 === null) && l2.hl === 0 && l2.dim === 0, { l0, l1, v1, v2, l2, bar }, [p1, p3])
    await L.pickVia(s, 142)
    const v3 = await vis(s, id)
    row(`${t} WB3: back on 142 (no remembered words)`, v3 === '' || v3 === null ? 'PASS' : 'FAIL', { v3 })
  }
  /* the Board: Done -> pick -> reopen */
  {
    const t = `${tag}-board`
    await A.go(s, 'editsched'); await sleep(1000)
    await A.press(s, '[data-sbday]', null, 900)
    const open = await L.shown(s, '#searchB')
    const p0 = await shot(s, `${t}-0-open`)
    if (open) {
      await A.typeIn(s, '#searchB', 'Reaper'); await sleep(600)
      const l1 = await lit(s); const v1 = await vis(s, 'searchB')
      const p1 = await shot(s, `${t}-1-typed`)
      await A.press(s, '#sbDone', null, 700)
      await L.pickVia(s, 149, `${t}-2-pick`); await sleep(600)
      await A.go(s, 'editsched'); await sleep(900)
      await A.press(s, '[data-sbday]', null, 900)
      const v2 = await vis(s, 'searchB'); const l2 = await lit(s); const bar = await L.barNum(s)
      const p3 = await shot(s, `${t}-3-reopened-149`)
      check(`${t} WB3: Board typed (lit ${l1.hl}), Done, pick 149, reopen: box empty, nothing lit`, l1.hl > 0 && v1 === 'Reaper' && bar === '149' && (v2 === '' || v2 === null) && l2.hl === 0, { l1, v1, v2, l2, bar }, [p1, p3])
      await A.press(s, '#sbDone', null, 600)
      await L.pickVia(s, 142)
    } else row(`${t} WB3: the Board did not open`, 'NOT WALKED', { }, [p0])
  }
  /* a change of WEEK on one squadron, words in the box (reading F-R2) */
  {
    const t = `${tag}-week`
    await A.go(s, 'editsched'); await sleep(1000)
    await A.typeIn(s, '#searchE', 'Reaper'); await sleep(600)
    const l1 = await lit(s); const v1 = await vis(s, 'searchE')
    const p1 = await shot(s, `${t}-1-typed`)
    const wk = await s.page.evaluate(() => [...document.querySelectorAll('[data-wk]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.wk + ':' + (e.classList.contains('on') ? 'on' : '')))
    const pressedWk = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-wk]')].filter(e => e.getBoundingClientRect().width > 1); const i = b.findIndex(e => e.classList.contains('on')); const n = b[i + 1] || b[i - 1]; if (!n) return false; n.setAttribute('data-f344wk', '1'); return true })
    if (pressedWk) await A.press(s, '[data-f344wk="1"]', `${t}-2-week-changed`, 900)
    const v2 = await vis(s, 'searchE'); const l2 = await lit(s)
    const p3 = await shot(s, `${t}-3-settled`)
    row(`${t} WB3: change of week on 142 with words in the box (reading F-R2)`, 'RECORD', { weeks: wk, pressedWk, before: { v1, lit: l1 }, after: { v2, lit: l2 } }, [p1, p3])
  }
}
await A.finish()
