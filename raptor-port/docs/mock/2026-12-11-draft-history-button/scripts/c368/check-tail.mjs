
const TABLE = []
async function frame(name, sel, clipSel, opts = {}) {
  await page.waitForTimeout(150)
  const m = await measure(sel)
  if (!m) { console.log('!! no head', name); return null }
  const tot = m.H + m.sgH + m.keyH
  TABLE.push({ name, H: m.H, n: m.n, sg: m.sgH, key: m.keyH, kl: m.keyLines, tot, bad: m.bad.join('; ') })
  console.log(`${SIZE} ${name}: head H=${m.H} rows=${m.n} W=${m.W} · Signed ${m.sgH} (${m.sgLines} line) · Changed in ${m.keyH} (${m.keyLines} line, free ${m.keyFree}) · TOTAL ${tot} ${m.bad.length ? '!! ' + m.bad.join('; ') : 'ok'}`)
  for (const q of m.rows) console.log(`      y ${q.y} · widest gap ${q.gap}:  ${q.parts}`)
  const cb = await page.locator(clipSel).boundingBox(), vp = page.viewportSize()
  const end = await page.evaluate(sel => { const h = document.querySelector(sel), w = h.closest('.day') || h.closest('#sbSignBar') || h.closest('#schedBoard'); const k = w.querySelector('.alkey') || w.querySelector('.signedln') || h; return k.getBoundingClientRect().bottom }, sel)
  const x = Math.max(0, cb.x), y = Math.max(0, cb.y - 3)
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip: { x, y, width: Math.min(cb.width, vp.width - x), height: Math.min(vp.height - y, end - y + (opts.below ?? 16)) } })
  return m
}
async function showDay(root, di) {
  await page.evaluate(({ root, di }) => document.querySelector(`${root} .day[data-day="${di}"]`).scrollIntoView({ block: 'start', inline: 'start' }), { root, di })
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200))); await page.waitForTimeout(250)
}
const E = di => [`#eWeek .day[data-day="${di}"] .day-head`, `#eWeek .day[data-day="${di}"]`]
await asAd(page); await goPage(page, 'editsched')
{ await showDay('#eWeek', 4); const [s, c] = E(4); await frame('edit-Fri-A-tosign', s, c) }
{ await showDay('#eWeek', 2); const [s, c] = E(2); await frame('edit-Wed-busy-A-tosign', s, c) }
// the days the drawing did not stage: a published day with nothing waiting (chat 368's browser check), and drafts
for (const di of [0, 1, 3, 5, 6]) { await showDay('#eWeek', di); const [s, c] = E(di); await frame(`edit-day${di}-extra`, s, c) }
// the Scheduler Board, the busy Wednesday
{ await goPage(page, 'editsched'); await showDay('#eWeek', 2)
  await page.locator(`#eWeek [data-sbday="2"]:visible`).first().click()
  await page.waitForSelector('#schedBoard'); await page.waitForTimeout(900)
  await frame('board-Wed-busy-A', '#schedBoard #sbSignBar .sb-pub', '#schedBoard #sbSignBar', { below: 8 })
  await page.click('#sbDone').catch(() => {}); await page.waitForTimeout(500) }
// View-only Sched, the busy Wednesday, issued and working draft
{ await goPage(page, 'viewsched'); await showDay('#vWeek', 2)
  const s = '#vWeek .day[data-day="2"] .day-head', c = '#vWeek .day[data-day="2"]'
  await frame('view-Wed-busy-issued-A', s, c)
  const sel = page.locator('#vWeek .day[data-day="2"] select.dver')
  if (await sel.count()) await sel.selectOption('working')
  else { await page.locator('#vWeek .day[data-day="2"] .planselbtn').first().click(); await page.waitForTimeout(300); await page.getByRole('option', { name: /Working/ }).first().click().catch(() => page.getByText(/Working draft|working copy/i).first().click()) }
  await page.waitForTimeout(700)
  await frame('view-Wed-busy-working-A', s, c) }
// last: all four really sign — "To publish"
{ await goPage(page, 'editsched')
  for (const di of [4, 2]) { await showDay('#eWeek', di); await signOff(page, di); await page.waitForTimeout(500); await showDay('#eWeek', di); const [s, c] = E(di)
    await frame(`edit-${di === 4 ? 'Fri' : 'Wed-busy'}-A-topublish`, s, c) } }
console.log('\n=== heights (' + SIZE + ') head / Signed / Changed in (lines) / total ===')
for (const r of TABLE) console.log(r.name.padEnd(40), String(r.H).padStart(4), '/', String(r.sg).padStart(3), '/', String(r.key).padStart(3), `(${r.kl})`, '/', String(r.tot).padStart(4), r.bad ? '  !! ' + r.bad : '')
console.log('errors', JSON.stringify(errors))
await browser.close()
