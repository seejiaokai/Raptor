/* W1: does one press of Done close the plans' rename window? 12 renames, each one press, at SIZE (D1536|P402) */
process.env.ALW_OUT ||= 'docs/img/handpass/2026-12-04-banner-row/W1/rename'
const W = await import('./brw1-lib.mjs')
const { L, T, log } = W
console.log('brw1-rename v1', process.env.SIZE)
const { b, p } = await W.world(process.env.SIZE === 'P402' ? 'P' : 'D')
await L.signIn(p, 'ad', 'a')
const { plans } = await W.makePlans(p)
const A = plans.find(x => !x.live).id, B = plans.find(x => x.live).id
const names = [[A, 'Wet weather backup'], [B, 'Afternoon recovery plan'], [B, 'Wet weather backup with tanker'], [A, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], [A, 'Wet & windy <backup>'], [B, 'ZYXWVUTSRQPONMLKJIHGFEDCBA'], [A, 'Plan A'], [B, 'Plan B'], [A, 'Wet weather backup'], [B, 'Night surge alternate'], [A, 'Short'], [B, 'Other']]
let stuck = 0, k = 0
for (const [id, name] of names) {
  k++
  await L.weekDay(p, W.UNP, 'editsched')
  await T.planMenu(p, W.UNP)
  await p.locator(`.wavemenu [data-planedit="${id}"]`).filter({ visible: true }).first().click(); await L.wait(p, 700)
  const box = p.locator('#draftsModal .tpl-name').first()
  const tabOn = await p.locator('#draftsModal .tpl-tab.on').first().innerText()
  await box.click(); await p.keyboard.press('Control+A'); await p.keyboard.type(name, { delay: 5 }); await L.wait(p, 300)
  const done = p.locator('#draftsModal button').filter({ hasText: /^Done$/ }).first()
  const bb = await done.boundingBox()
  /* watch the Done button for being replaced between press and lift */
  await p.evaluate(() => { window.__w1 = []; const m = document.getElementById('draftsModal'); window.__w1obs = new MutationObserver(r => window.__w1.push(r.length)); window.__w1obs.observe(m, { subtree: true, childList: true }); document.addEventListener('click', e => window.__w1.push('click:' + e.target.tagName + ':' + (e.target.textContent || '').trim().slice(0, 10)), { capture: true, once: true }) })
  if (p.phone) await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  await L.wait(p, 900)
  const open = await p.locator('#draftsModal').isVisible().catch(() => false)
  const ev = await p.evaluate(() => window.__w1 || null)
  const saved = (await W.drafts(p)).find(x => x.id === id).name
  let pic = ''
  if (open) { stuck++; pic = `rename-${p.size}-${k}-stuck.png`; await p.screenshot({ path: `${W.OUT}/${pic}` }); const tab2 = await p.locator('#draftsModal .tpl-tab.on').first().innerText().catch(() => ''); log(k, 'STUCK', JSON.stringify(name), 'tab before', tabOn, 'tab now', tab2, 'saved', saved, 'events', JSON.stringify(ev)); await p.locator('#draftsModal button').filter({ hasText: /^Done$/ }).first().click(); await L.wait(p, 700); log(k, 'second Done closes:', !(await p.locator('#draftsModal').isVisible().catch(() => false))) }
  else log(k, 'closed', JSON.stringify(name), 'tab', tabOn, 'saved', saved, 'events', JSON.stringify(ev))
}
log('STUCK TOTAL', stuck, 'of', names.length, 'errors', p.errs)
await b.close()
