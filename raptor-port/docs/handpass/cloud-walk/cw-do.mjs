/* The presses of the walk, each through the app's own controls, each saying what it did. */
import { log, strip, where, heads, vis, pic } from './cw-lib.mjs'
let fails = 0, passes = 0
export const check = (id, ok, note) => { ok ? passes++ : fails++; log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${note}`); return ok }
export const tally = () => log(`tally: ${passes} pass, ${fails} fail`)
export const waveIds = page => page.evaluate(() => [...document.querySelectorAll('#sbBoard [data-move^="mv:w."]')].map(e => e.dataset.move.slice(5)))
/* + Wave, a kind; returns the new wave's place, read as the difference */
export async function addWave(page, di, kind) {
  const n = (await waveIds(page)).length
  await vis(page, `#sbBoard [data-wvadd="${di}"]`).click(); await page.waitForTimeout(200)
  await page.locator('.wavemenu .wm-row button').filter({ hasText: kind }).first().click(); await page.waitForTimeout(350)
  const ids = await waveIds(page)
  if (ids.length !== n + 1) throw new Error(`+ Wave ${kind}: ${n} -> ${ids.length}`)
  log(`  + Wave ${kind}: ${ids.at(-1)}`)
  return ids.at(-1)
}
/* type in a box, then press outside it */
export async function type(page, key, val, root = '#schedBoard') {
  const l = vis(page, `${root} [data-bfld="${key}"]`)
  await l.click(); await page.waitForTimeout(60)
  await l.fill(val)
  await outside(page); await page.waitForTimeout(300)
  const got = await vis(page, `${root} [data-bfld="${key}"]`).inputValue()
  log(`  typed "${val}" in ${key}; it reads "${got}"`)
  return got
}
/* a real press on plain ground: a column heading or a wave's "Go" word, in view and not covered */
export async function outside(page) {
  const at = await page.evaluate(() => {
    for (const el of document.querySelectorAll('#sbBoard .sb-lcols > span, #sbBoard .sb-lcols span span, #sbBoard .sb-go-h > span, #sbBoard .sb-line, #eWeek .day')) {
      const r = el.getBoundingClientRect()
      const x = el.matches('.sb-line,.day') ? r.left + 3 : r.left + r.width / 2, y = el.matches('.day') ? Math.max(r.top, 300) : r.top + r.height / 2
      if (r.width < 6 || y < 165 || y > innerHeight - 140 || x > innerWidth - 40 || x < 3) continue
      const h = document.elementFromPoint(x, y)
      if (h && (h === el || el.contains(h)) && !h.closest('button,input,textarea,select,[data-slot],[data-txt],[data-drag],[data-sbday]') && !/grip/.test(h.className)) return [x, y]
    }
    return null
  })
  if (at) await page.mouse.click(...at)
  else { await page.evaluate(() => document.activeElement && document.activeElement.blur()); log('  (left the box by blur: no plain ground in view)') }
}
export async function seat(page, slot, name) {
  await vis(page, `#sbBoard [data-slot="${slot}"]`).click(); await page.waitForTimeout(350)
  const p = page.locator('#sbRoster [data-person]').filter({ visible: true }).filter({ hasText: name }).first()
  await p.click(); await page.waitForTimeout(350)
  const got = (await vis(page, `#sbBoard [data-slot="${slot}"]`).innerText()).split(/\s+/).join(' ')
  if (!got.toLowerCase().includes(name.toLowerCase())) throw new Error(`seat ${slot}: wanted ${name}, reads "${got}"`)
  log(`  ${name} in seat ${slot}`)
}
export async function press(page, sel, say) { await vis(page, sel).click(); await page.waitForTimeout(350); log('  pressed ' + (say || sel)) }
/* CX a row, or take it off again, through its own window */
export async function cx(page, sel, on = true) {
  await vis(page, sel).click(); await page.waitForTimeout(250)
  if (await page.locator('#cxPop').isVisible()) { await page.click(on ? '#cxSave' : '#cxUn'); await page.waitForTimeout(350); log(`  ${on ? 'CX' : 'CX off'} ${sel}, by its window`) }
  else log(`  ${on ? 'CX' : 'CX off'} ${sel}, no window`)
}
/* read the strip and check where each man stands: want = { Vandal: '1', Havoc: 'ALL' } */
export async function expectAt(page, id, root, di, want) {
  const s = await strip(page, root, di), got = {}
  for (const n of Object.keys(want)) got[n] = where(s, n)
  const ok = Object.keys(want).every(n => got[n] === want[n])
  check(id, ok, `want ${JSON.stringify(want)} got ${JSON.stringify(got)}; ${heads(s)}`)
  await pic(page, id, `${root} [data-avtog="${di}"]`)
  return s
}
export const total = (s, i) => { const m = s.groups[i] && s.groups[i].t.match(/· (\d+)/g); return m ? +m.at(-1).slice(2) : null }
export { log, strip, where, heads, vis, pic }
