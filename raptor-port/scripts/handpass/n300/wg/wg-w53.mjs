// W53: unsaved chart edit; Inputs gear -> Calendar window; back to Tracker; Calendar window over middle; pick 149 / badge; probe the question's buttons
import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const door = process.argv[2] || 'pick'
const W_ = +(process.argv[3] || 1536), H_ = +(process.argv[4] || 960)
const s = await W.open('base', { w: W_, h: H_ }); const { page } = s
await W.openTracker(s)
say('edit', await W.makeChartEdit(s, 'WGT53'))
await W.go(s, 'inputs'); await sleep(900)
await pressAt(s, '#inGear', 700)
await W.shot(s, 'w53-' + door + '-1-gear')
const m = await page.evaluate(() => [...document.querySelectorAll('button, [role=menuitem], a, div')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && b.children.length < 3 && /Calendar/.test(b.textContent) && b.textContent.length < 40 }).map(b => b.tagName + '#' + b.id + '|' + b.textContent.trim() + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)))
say('calendar items', JSON.stringify(m))
const ok = await W.pressText(s, /^Calendar…|^Calendar\.\.\./, 'button', 900)
say('calendar pressed', JSON.stringify(ok))
await W.shot(s, 'w53-' + door + '-2-calendar-open')
await W.go(s, 'tracker'); await sleep(1200)
await W.shot(s, 'w53-' + door + '-3-back-on-tracker')
const win = await page.evaluate(() => { const e = document.querySelector('.floatwin'); if (!e) return null; const r = e.getBoundingClientRect(); return { cls: String(e.className), x: r.x | 0, y: r.y | 0, w: r.width | 0, h: r.height | 0, txt: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50) } })
say('floatwin after page change', JSON.stringify(win))
await W.state(s, 'on tracker')
if (!win) { say('NOT REACHABLE: calendar window did not stay open across the page change'); await W.done(s); await W.closeAll(); process.exit(0) }
// drag by its title bar to the middle
const tb = await page.evaluate(() => { const e = document.querySelector('.floatwin'); const h = e.querySelector('[class*=head], [class*=title], .fw-head, header') || e.firstElementChild; const r = h.getBoundingClientRect(); return { x: r.x + Math.min(60, r.width / 3), y: r.y + r.height / 2, cls: String(h.className) } })
say('titlebar', JSON.stringify(tb))
const cx = W_ / 2 - 100, cy = H_ / 2 - 250
await page.mouse.move(tb.x, tb.y); await page.mouse.down(); await page.mouse.move((tb.x + cx) / 2, (tb.y + cy) / 2, { steps: 6 }); await page.mouse.move(cx, cy, { steps: 8 }); await page.mouse.up(); await sleep(500)
const win2 = await page.evaluate(() => { const e = document.querySelector('.floatwin'); const r = e.getBoundingClientRect(); return { x: r.x | 0, y: r.y | 0, w: r.width | 0, h: r.height | 0 } })
say('window after drag', JSON.stringify(win2))
await W.shot(s, 'w53-' + door + '-4-window-moved')
// the door
if (door.startsWith('pick')) await W.pick(s, 149); else await pressAt(s, '#roleBadge', 1000)
await sleep(1000)
await W.shot(s, 'w53-' + door + '-5-question')
say('Q', JSON.stringify(await W.qBox(s)))
const probe = await page.evaluate(() => {
  const out = {}
  for (const id of ['dlgCancel', 'dlgAlt', 'dlgOk']) {
    const b = document.getElementById(id); if (!b) { out[id] = null; continue }
    const r = b.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2
    const e = document.elementFromPoint(x, y)
    out[id] = { label: b.textContent.trim(), x: Math.round(x), y: Math.round(y), top: e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 25) : null, isButtonOrInside: !!e && (e === b || b.contains(e)), inCalendar: !!e && !!e.closest('.floatwin') }
  }
  const fw = document.querySelector('.floatwin'); const dlg = document.getElementById('dlgModal'); const ov = document.getElementById('dlgOverlay')
  out.z = { floatwin: fw ? getComputedStyle(fw).zIndex : null, dlgModal: dlg ? getComputedStyle(dlg).zIndex : null, dlgOverlay: ov ? getComputedStyle(ov).zIndex : null }
  return out
})
say('probe', JSON.stringify(probe))
await W.state(s, 'question up')
// press Stay by a real mouse click at its middle
const pr = probe.dlgCancel
if (pr) { await page.mouse.click(pr.x, pr.y); await sleep(1000) }
await W.shot(s, 'w53-' + door + '-6-after-stay')
await W.state(s, 'after Stay click')
say('badge', await page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim()))
say('calendar still open', await page.evaluate(() => !!document.querySelector('.floatwin')))
say('save btn', await page.evaluate(() => (document.getElementById('saveChanges')?.textContent || '').trim()), 'arrange bar', await page.evaluate(() => !![...document.querySelectorAll('#page-tracker button')].find(b => b.textContent.trim() === 'Select all' && b.getBoundingClientRect().width > 1)))
say('errs', JSON.stringify(s.errs))
await W.done(s); await W.closeAll()
