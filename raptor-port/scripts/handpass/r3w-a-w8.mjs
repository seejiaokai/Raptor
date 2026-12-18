/* Walker A — W8 (F23, A7, A8): "Overlap" wherever a person meets the four brief checks, desktop, as Saber. Edit Schedule's
   Legend and View-only Sched's Legend (opened by their own "Legend — colours & flags"); the week's headings on day 0 and
   day 3 with the warning's own sentence beside each (RECORD); a flagged puck's hover and its B / D chip's hover; the Logic
   page's check names, key and the lines that say "miss"; Insights' warnings by type; the Scheduler Board's list (no
   heading — RECORD). */
import { open, go, pic, freshOut, check, record, summary, DESK } from './r3w-a-lib.mjs'
import { openList, readList, boardOn, boardOff, readBoardList, sleep } from './r3w-a-lib.mjs'
console.log('r3w-a-w8 v1')
freshOut()
const FOUR = ['Overlap flight brief', 'Overlap flight debrief', 'Overlap sim brief', 'Overlap sim debrief']
const { browser, page, errors } = await open({ vp: DESK })

async function legend(box, leg, tag) {
  const s = page.locator(`#${box} > summary`).first()
  await s.evaluate(e => e.scrollIntoView({ block: 'center' })); await s.click(); await sleep(400)
  const r = await page.evaluate(([b, l]) => {
    const open = document.getElementById(b).open
    const items = [...document.querySelectorAll(`#${l} > span`)].filter(e => e.getBoundingClientRect().width > 1).map(e => ({ chip: (e.querySelector('.qk')?.textContent || '').trim(), words: e.textContent.replace((e.querySelector('.qk')?.textContent || ''), '').trim() }))
    return { open, items }
  }, [box, leg])
  const ov = r.items.filter(i => /overlap|miss/i.test(i.words))
  check(tag + ' four Overlap entries', r.open && ['overlap flight brief|B', 'overlap sim brief|B', 'overlap flight debrief|D', 'overlap sim debrief|D'].every(x => ov.some(i => `${i.words}|${i.chip}` === x)), `open ${r.open}; entries ${JSON.stringify(ov)}`)
  /* "Time missing, fill it" is the end-time guard's own entry (D2803), not a brief check — the word "misses"/"missed" is what is looked for */
  check(tag + ' no "misses"/"missed" in the Legend', !r.items.some(i => /\bmiss(es|ed)?\b/i.test(i.words)), `${r.items.length} entries read`)
  await pic(page, tag, page.locator(`#${box}`).first(), 8)
  await s.click(); await sleep(300)
}
await go(page, 'editsched')
await legend('eLegendBox', 'eLegend', 'w8-edit-legend')
/* the week's headings and their sentences */
for (const di of [0, 1, 3]) {
  await openList(page, di)
  const L = await readList(page, di)
  const ov = L.lines.filter(l => /brief|debrief/i.test(l.code))
  check(`w8-week d${di} headings`, ov.length > 0 && ov.every(l => FOUR.includes(l.code)), JSON.stringify([...new Set(ov.map(l => l.code))]))
  record(`w8-week d${di} sentence`, JSON.stringify(ov.map(l => l.text.slice(0, 110))))
}
await pic(page, 'w8-week-d0-heading-and-sentence', page.locator('#eWeek .day[data-day="0"] .witem', { hasText: 'Overlap sim debrief' }).first(), 80)
await pic(page, 'w8-week-d3-heading-and-sentence', page.locator('#eWeek .day[data-day="3"] .witem', { hasText: 'Overlap flight debrief' }).first(), 80)
/* a Conflict's C chip outranks B and D on the same puck, and every brief line of the demo week sits on a man who also has a
   Conflict: hide Piston's (day 0) and Ranger's (day 3) Conflicts by their ✕ so their pucks show the brief chip */
for (const [di, who] of [[0, 'Piston'], [3, 'Ranger']]) {
  await openList(page, di)
  const L = await readList(page, di); const l = L.lines.find(x => x.wdi === di && x.code === 'Conflict' && new RegExp(who).test(x.text))
  if (l) { await page.locator(`#eWeek .day[data-day="${di}"] [data-woff="${di}.${l.ix}"]`).first().click(); await sleep(500); record(`w8-hide d${di}`, `${who}'s Conflict hidden so his puck shows its brief chip`) }
}
/* pucks: every puck with a B or D chip, its own hover and the chip's hover */
const pk = await page.evaluate(() => [...document.querySelectorAll('#eWeek .puck[data-person]')].map(e => ({ who: e.dataset.person, day: e.closest('.day')?.dataset.day, title: e.getAttribute('title'), chip: e.querySelector('.lchip')?.textContent || '', chipTitle: e.querySelector('.lchip')?.getAttribute('title') || '' })).filter(p => p.chip === 'B' || p.chip === 'D' || /brief/i.test(p.title || '')))
const uniq = {}; pk.forEach(p => { const k = p.chip + '|' + p.chipTitle + '|' + (p.title || '').replace(/^[^·]*·/, ''); if (!uniq[k]) uniq[k] = p })
record('w8-pucks', `${pk.length} pucks with a B/D chip or a brief in their hover; distinct: ${JSON.stringify(Object.values(uniq).map(p => [`d${p.day}`, p.title, p.chip, p.chipTitle]))}`)
check('w8-pucks no "miss"', pk.length > 0 && !pk.some(p => /miss/i.test(p.title + p.chipTitle)), `${pk.length} read`)
check('w8-chips still B and D', pk.filter(p => /brief/i.test(p.chipTitle)).every(p => (/debrief/i.test(p.chipTitle) ? 'D' : 'B') === p.chip), JSON.stringify([...new Set(pk.filter(p => p.chipTitle).map(p => p.chip + '=' + p.chipTitle))]))
{
  const one = page.locator('#eWeek .puck[data-person] .lchip', { hasText: /^[BD]$/ }).first()
  if (await one.count()) { await one.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await one.hover(); await sleep(250); await pic(page, 'w8-puck-chip-hovered', one.locator('xpath=..'), 40) }
}
/* the board's list on day 0 */
await boardOn(page, 0)
const B = await readBoardList(page)
record('w8-board list', `head "${B.head}"; the brief lines: ${JSON.stringify(B.lines.filter(l => /brief/i.test(l.text)).map(l => l.text.slice(0, 100)))}`)
await pic(page, 'w8-board-list', page.locator('#schedBoard .sb-warn').first(), 6)
await boardOff(page)
/* View-only Sched's Legend and week */
await go(page, 'viewsched')
await legend('vLegendBox', 'vLegend', 'w8-view-legend')
await openList(page, 0, '#vWeek')
const V = await readList(page, 0, '#vWeek')
check('w8-view week headings', V.lines.filter(l => /brief/i.test(l.code)).every(l => FOUR.includes(l.code)), JSON.stringify([...new Set(V.lines.filter(l => /brief/i.test(l.code)).map(l => l.code))]))
/* the Logic page */
await go(page, 'logic')
const lg = await page.evaluate(() => {
  const t = document.body.innerText
  const lines = t.split('\n').map(s => s.trim()).filter(Boolean)
  return { four: lines.filter(s => /^Overlap (flight|sim) (de)?brief/i.test(s)), miss: lines.filter(s => /miss/i.test(s)), keyish: lines.filter(s => /overlap/i.test(s)).slice(0, 20) }
})
check('w8-logic names', ['Overlap flight brief', 'Overlap flight debrief', 'Overlap sim brief', 'Overlap sim debrief'].every(n => lg.four.some(s => s.startsWith(n))), JSON.stringify(lg.four))
record('w8-logic overlap lines', JSON.stringify(lg.keyish))
record('w8-logic "miss" lines', JSON.stringify(lg.miss))
const lgEl = page.getByText('Overlap flight brief', { exact: true }).first()
if (await lgEl.count()) { await lgEl.evaluate(e => e.scrollIntoView({ block: 'start' })); await page.mouse.wheel(0, -120); await sleep(300); await pic(page, 'w8-logic-names-screen') }
const lgKey = page.getByText('Overlap flight brief', { exact: true }).nth(1)
if (await lgKey.count()) { await lgKey.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(300); await pic(page, 'w8-logic-key-screen') }
const missEl = page.locator('text=/missed brief/').first()
if (await missEl.count()) await pic(page, 'w8-logic-missed-brief', missEl, 40)
/* Insights' warnings by type */
await go(page, 'editsched')
const ib = page.locator('#insightBtn:visible').first()
if (await ib.count()) {
  await ib.click(); await sleep(800)
  const rows = await page.evaluate(() => [...document.querySelectorAll('.irow')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').trim()))
  const br = rows.filter(r => /brief/i.test(r))
  check('w8-insights by type', br.length > 0 && br.every(r => /^Overlap (flight|sim) (de)?brief/.test(r)) && !rows.some(r => /miss/i.test(r)), JSON.stringify(br))
  const el = page.locator('.irow', { hasText: 'Overlap' }).first()
  if (await el.count()) await pic(page, 'w8-insights-by-type', el.locator('xpath=..'), 20); else await pic(page, 'w8-insights')
} else record('w8-insights', 'no Insights button shown')
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
