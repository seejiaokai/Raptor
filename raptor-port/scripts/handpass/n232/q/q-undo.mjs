// q-undo - a posting out taken back on the Leave War by its own "Undo post out" (the top bar's Undo refuses a posting).
// The road: his cell for today -> the sheet; if no Undo there, "⋯" -> "Post out" (the sheet then shows the posting with
// "Undo post out" at its foot). Returns what it did, in words.
import { go, tap, sleep, vis, TT, TODAY, nrm, shot } from './q-lib.mjs'
export async function undoPostOut(w, cs, picName = null, day = TODAY) {
  const p = w.page
  await go(w, 'leavewar'); await sleep(1200)
  if (await vis(w, TT('lw-tab-grid')).count()) await tap(w, TT('lw-tab-grid'), 800)
  const pid = await p.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  const cell = TT(`cell-${pid}-${day}`)
  for (let i = 0; i < 3 && !(await vis(w, cell).count()); i++) await tap(w, TT('month-DEC'), 1200)
  if (!(await vis(w, cell).count())) return 'no cell today'
  await tap(w, cell, 800)
  let road = 'cell'
  if (!(await vis(w, TT('postout-undo')).count()) && await vis(w, TT('bid-more')).count()) {
    await tap(w, TT('bid-more'), 500)
    if (await vis(w, TT('bid-postout')).count()) { await tap(w, TT('bid-postout'), 700); road = 'cell > more > Post out' }
  }
  if (!(await vis(w, TT('postout-undo')).count())) {
    if (picName) await shot(w, picName)
    const sheet = nrm(await p.locator('[role="dialog"]').filter({ visible: true }).last().innerText().catch(() => '')).slice(0, 200)
    if (await vis(w, '[data-testid="bid-cancel"]').count()) { await p.keyboard.press('Escape'); await sleep(400) }
    return 'no Undo post out found (' + road + '): ' + sheet
  }
  await tap(w, TT('postout-undo'), 1000)
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await p.keyboard.press('Escape'); await sleep(400) }
  return 'undone by "Undo post out" (' + road + ')'
}
