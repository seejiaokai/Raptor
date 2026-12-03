/* [TRAFFIC-FROZEN] walker C, group 2 — every way out, the bar above the window, the keys, long traffic
   (Astra 27, 28, 29; Fable S32, S33, S34). After the fixture, WAVE 2 gets 13 lines (odd characters, a long last line)
   typed on Edit Schedule and published as AL2; then WAVE 2's first line is changed on the working copy (waiting). */
import { openWorld, go, picDir, readAir, press, pressAt, floaters, newFloaters, snap, resetLog, log } from './tf-walk-c-lib.mjs'
import { buildFixture, airBtn, addLine, editLine, closeAir, signAndPublish, setTraffic } from './tf-walk-c-fix.mjs'
const VER = 'tf-walk-c-g2 v3'
const size = process.argv[2] || 'D'
const dir = picDir('g2-' + size)
const LOG = `${dir}/log.txt`
resetLog(LOG, VER + ' ' + size + ' ' + new Date().toISOString())
const w = await openWorld(size, 'a'); const { page } = w
await buildFixture(page, size, () => {})
let n = 0
const pic = async (name) => { const f = `${dir}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); return f.split('/').pop() }
const qpath = (name) => size === 'P' ? `${dir}/${String(++n).padStart(2, '0')}-${name}-tap.png` : null

const LONG = ['2 X F-15 / <090 inbound / A&B / "NORTH"', '<090 inbound / FL250']
for (let i = 3; i <= 12; i++) LONG.push(`LINE ${i} / 1 X TANKER / AAR TRACK ${i}`)
LONG.push('LAST LINE 1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H / RECOVERY VIA SOUTH GATE AFTER THE EXERCISE IS COMPLETE')
await press(page, await airBtn(page, 0, 1), size)
await setTraffic(page, size, LONG)
await closeAir(page, size, 'done')
log(LOG, 'AL2 publish: ' + JSON.stringify(await signAndPublish(page, 0)))
await press(page, await airBtn(page, 0, 1), size)
await editLine(page, size, 0, 'LIVE CHANGED')
await closeAir(page, size, 'done')
log(LOG, 'world: ' + JSON.stringify(await page.evaluate(() => window.DAYS[0].waves.map(w => w.label + ' ' + (w.traffic || []).length + ' lines, first ' + (w.traffic || [])[0]))))

const state = () => page.evaluate(() => {
  const sel = document.querySelector('#vWeek select[data-vwork="0"]')
  const pm = document.querySelector('#eWeek [data-planmenu="0"], #schedBoard [data-planmenu="0"]')
  const sc = document.querySelector(window.CURPAGE === 'viewsched' ? '#vWeek' : '#eWeek')
  return { page: window.CURPAGE, board: !!document.querySelector('#schedBoard'), sbday: window.SBDAY, vwork: sel ? sel.options[sel.selectedIndex].text : null,
    plan: pm ? pm.textContent.replace(/\s+/g, ' ').trim() : null, sx: sc ? Math.round(sc.scrollLeft) : null, sy: Math.round(window.scrollY),
    bsy: document.querySelector('#schedBoard') ? Math.round(document.querySelector('#schedBoard').scrollTop) : null }
})
const bar = () => page.evaluate(() => {
  const b = document.querySelector('#schedBoard .sb-top, #schedBoard .sbbar, #schedBoard header') || document.querySelector('.topbar')
  return b ? Math.round(b.getBoundingClientRect().bottom) : null
})
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/* A27 / S32 — every way out, on each face */
async function waysOut(face, opener, ways) {
  for (const way of ways) {
    await opener().scrollIntoViewIfNeeded(); await page.waitForTimeout(200)
    const s0 = await state(), w0 = await snap(page)
    const q1 = qpath(`${face}-${way}-open`)
    await press(page, opener(), size, { shotAfter: q1 })
    const a = await readAir(page)
    if (!a.open) { log(LOG, `  ${face} · ${way}: the window did NOT open`); continue }
    const barB = await bar()
    let how = ''
    const q2 = qpath(`${face}-${way}-close`)
    if (way === 'x') { await press(page, page.locator('#airClose'), size, { shotAfter: q2 }); how = 'pressed the head ✕' }
    else if (way === 'done') { await press(page, page.locator('#airDone'), size, { shotAfter: q2 }); how = 'pressed Done' }
    else if (way === 'esc') { await page.keyboard.press('Escape'); await page.waitForTimeout(400); how = 'Escape' }
    else if (way === 'grey') {
      const y = a.boxRect.b + 40 < (size === 'P' ? 860 : 850) ? a.boxRect.b + 40 : a.veilTop + 12
      await pressAt(page, 12, y, size); how = `pressed the grey at 12,${y}`
      if (q2) await page.screenshot({ path: q2 })
    } else if (way === 'inside') {
      const first = page.locator('#airBody .airview > div, #airBody [data-airi]').first()
      await press(page, first, size, { shotAfter: q2 }); how = 'pressed inside the list (a line)'
    }
    await page.waitForTimeout(300)
    const after = await readAir(page)
    const s1 = await state(), w1 = await snap(page)
    const focus = await page.evaluate(() => { const e = document.activeElement; return e ? (e.dataset && e.dataset.air ? 'Traffic button ' + e.dataset.air : (e.id || e.tagName + '.' + e.className)) : null })
    const p = await pic(`${face}-${way}`)
    log(LOG, `  ${face} · ${way}: opened "${a.title}" [${(a.readLines.length ? a.readLines : a.inputs).join(' | ').slice(0, 120)}] veilTop=${a.veilTop} barBottom=${barB}; ${how} → window ${after.open ? 'STILL OPEN' : 'closed'}; page behind ${same(s0, s1) ? 'unchanged' : 'CHANGED ' + JSON.stringify(s0) + ' → ' + JSON.stringify(s1)}; model ${w0 === w1 ? 'unchanged' : 'CHANGED'}; focus → ${focus}; pics ${[q1, q2].filter(Boolean).map(x => x.split('/').pop()).join(',')}${q1 ? ',' : ''}${p}`)
    if (after.open) { await press(page, page.locator('#airClose'), size) }
  }
}

log(LOG, 'A27/S32 — WAYS OUT')
await go(page, 'viewsched')
const vAir = (gi = 0) => page.locator(`#vWeek [data-air="0|${gi}"]`).first()
const eAir = (gi = 0) => page.locator(`#eWeek [data-air="0|${gi}"]`).first()
const ways = size === 'D' ? ['x', 'grey', 'esc', 'inside'] : ['x', 'grey', 'inside']
await waysOut('VI', () => vAir(0), ways)
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 1 }); await page.waitForTimeout(500)
await waysOut('VW', () => vAir(0), ways)
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 0 }); await page.waitForTimeout(500)
await go(page, 'editsched')
await waysOut('EL', () => eAir(0), [...ways, 'done'])
await press(page, page.locator('#eWeek [data-planmenu="0"]').first(), size)
await press(page, page.locator('button:visible', { hasText: /^Original/ }).first(), size)
await waysOut('ELOOK', () => eAir(0), ways)
const back = page.locator('#eWeek [data-golive="0"]').first()
if (await back.isVisible()) await press(page, back, size)
await press(page, page.locator('#eWeek [data-sbday="0"]:visible').first(), size)
await page.waitForSelector('#schedBoard', { timeout: 8000 }); await page.waitForTimeout(600)
const bAir = (gi = 0) => page.locator(`#schedBoard [data-air="0|${gi}"]:visible`).first()
await waysOut('BOARD', () => bAir(0), [...ways, 'done'])
log(LOG, '  board still open after the ways out: ' + JSON.stringify(await state()))

/* A28 / S32 — the bar above the window */
log(LOG, 'A28 — THE BAR WITH THE WINDOW OPEN')
async function barPress(face, opener, ctl, label) {
  const o = await press(page, opener(), size)
  const a = await readAir(page)
  const c = page.locator(ctl).first()
  const vis = await c.count() && await c.isVisible()
  if (!vis) { log(LOG, `  ${face} · ${label}: control not shown (${ctl})`); if (a.open) await press(page, page.locator('#airClose'), size); return }
  const dis = await c.isDisabled().catch(() => false)
  const f0 = await floaters(page), s0 = await state()
  const q = qpath(`${face}-bar-${label}`)
  await press(page, c, size, { shotAfter: q })
  await page.waitForTimeout(300)
  const after = await readAir(page), f1 = newFloaters(f0, await floaters(page)), s1 = await state()
  const p = await pic(`${face}-bar-${label}`)
  log(LOG, `  ${face} · ${label}${dis ? ' (greyed)' : ''}: before "${a.title}" [${(a.readLines.length ? a.readLines : a.inputs).join(' | ').slice(0, 90)}] → after press: window ${after.open ? 'OPEN "' + after.title + '" [' + (after.readLines.length ? after.readLines : after.inputs).join(' | ').slice(0, 90) + ']' : 'closed'}; new on screen ${JSON.stringify(f1.filter(x => !/airpop/.test(x.key)).map(x => x.key + ' «' + x.text.slice(0, 80) + '»'))}; page ${same(s0, s1) ? 'same' : JSON.stringify(s1)}; pics ${q ? q.split('/').pop() + ',' : ''}${p}`)
  if (after.open) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); log(LOG, `    then Escape → window ${(await readAir(page)).open ? 'STILL OPEN' : 'closed'}`) }
  // close whatever the bar control opened, by its own ✕ or Escape once
  // only a window the bar control opened (changes, bell, insights, the side menu) — never a pinned panel: a spare Escape closes the board
  const f2 = newFloaters(f0, await floaters(page)).filter(x => /chgwin|bell|insight|drawer|menu/i.test(x.key))
  if (f2.length) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); log(LOG, `    closed ${f2.map(x => x.key).join(',')} by one Escape`) }
}
// the board first (still open)
await barPress('BOARD', () => bAir(1), '#schedBoard #sbUndo, #schedBoard [aria-label="Undo"]', 'undo')
await barPress('BOARD', () => bAir(1), '#schedBoard #sbRedo, #schedBoard [aria-label="Redo"]', 'redo')
await barPress('BOARD', () => bAir(1), '#sbHist', 'history')
await barPress('BOARD', () => bAir(1), '#sbBell', 'bell')
await barPress('BOARD', () => bAir(1), size === 'D' ? '#sbNextDay' : '#sbNextDay', 'next-day')
log(LOG, '  board after next-day: ' + JSON.stringify(await state()))
await barPress('BOARD', () => page.locator(`#schedBoard [data-air]:visible`).first(), '#sbDone', 'done')
log(LOG, '  after the board Done: ' + JSON.stringify(await state()))
// Edit Schedule live
await go(page, 'editsched')
await barPress('EL', () => eAir(1), '#undoBtn', 'undo')
await barPress('EL', () => eAir(1), '#redoBtn', 'redo')
await barPress('EL', () => eAir(1), '#histBtn', 'history')
await barPress('EL', () => eAir(1), '#notifyBell', 'bell')
await barPress('EL', () => eAir(1), '#insightBtn', 'insights')
// Edit Schedule's look
await press(page, page.locator('#eWeek [data-planmenu="0"]').first(), size)
await press(page, page.locator('button:visible', { hasText: /^Original/ }).first(), size)
await barPress('ELOOK', () => eAir(1), '#undoBtn', 'undo')
await barPress('ELOOK', () => eAir(1), '#notifyBell', 'bell')
if (await back.isVisible()) await press(page, back, size)
// View-only issued
await go(page, 'viewsched')
await barPress('VI', () => vAir(1), '#undoBtn', 'undo')
await barPress('VI', () => vAir(1), '#notifyBell', 'bell')
await barPress('VI', () => vAir(1), '#insightBtn', 'insights')
await barPress('VI', () => vAir(1), '#burger', 'menu')

/* A29 / S34 — long, odd traffic on the issued face (AL2), the working draft, the look and live */
log(LOG, 'A29/S34 — LONG TRAFFIC')
async function longRead(face, opener) {
  const q = qpath(`${face}-long-open`)
  await press(page, opener(), size, { shotAfter: q })
  const a = await readAir(page)
  const m = await page.evaluate(() => {
    const b = document.getElementById('airBody'), box = document.querySelector('.airpop-box'), x = document.getElementById('airClose')
    const xr = x.getBoundingClientRect(), hit = document.elementFromPoint(xr.left + xr.width / 2, xr.top + xr.height / 2)
    const br = box.getBoundingClientRect()
    return { bodyScroll: b.scrollHeight + '/' + b.clientHeight, boxTop: Math.round(br.top), boxBottom: Math.round(br.bottom), vh: innerHeight,
      xHit: hit === x || x.contains(hit), lastShown: (() => { const rows = b.querySelectorAll('.airview > div, .airrow'); const l = rows[rows.length - 1]; if (!l) return null; const r = l.getBoundingClientRect(); return Math.round(r.bottom) + ' vs body bottom ' + Math.round(b.getBoundingClientRect().bottom) })() }
  })
  const lines = a.readLines.length ? a.readLines : a.inputs
  const exact = face.startsWith('VI') ? JSON.stringify(lines) === JSON.stringify(LONG) : null
  const p1 = await pic(`${face}-long`)
  // scroll the list to its foot as a person does: the wheel on D; on P a finger drag inside the list
  const b0 = await page.evaluate(() => ({ body: document.getElementById('airBody').scrollTop, win: window.scrollY }))
  const bb = await page.locator('#airBody').boundingBox()
  if (size === 'D') { await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.wheel(0, 800); await page.waitForTimeout(500) }
  else {
    const cdp = null // WebKit: no CDP finger; record only
  }
  const b1 = await page.evaluate(() => ({ body: document.getElementById('airBody').scrollTop, win: window.scrollY, last: (() => { const b = document.getElementById('airBody'); const rows = b.querySelectorAll('.airview > div, .airrow'); const l = rows[rows.length - 1]; const r = l.getBoundingClientRect(), br = b.getBoundingClientRect(); return r.bottom <= br.bottom + 1 && r.top >= br.top - 1 })() }))
  const p2 = await pic(`${face}-long-foot`)
  log(LOG, `  ${face}: "${a.title}" ${lines.length} lines${exact === null ? '' : exact ? ' — EXACTLY the 13 typed (the <, & and quotes kept)' : ' — NOT the 13 typed'}; first "${lines[0]}"; last "${lines[lines.length - 1]}"; boxes=${a.inputs.length} x=${a.rowX} add=${a.addRow} done=${a.done}; measure ${JSON.stringify(m)}; wheel over the list: list ${b0.body}→${b1.body}, page ${b0.win}→${b1.win}, last line fully shown after: ${b1.last}; pics ${q ? q.split('/').pop() + ',' : ''}${p1},${p2}`)
  await press(page, page.locator('#airClose'), size)
}
await go(page, 'viewsched')
await longRead('VI-AL2', () => vAir(1))
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 1 }); await page.waitForTimeout(500)
await longRead('VW', () => vAir(1))
await page.locator('#vWeek select[data-vwork="0"]').selectOption({ index: 0 }); await page.waitForTimeout(500)
await go(page, 'editsched')
await longRead('EL-live', () => eAir(1))
await press(page, page.locator('#eWeek [data-planmenu="0"]').first(), size)
const items = await page.locator('button:visible').evaluateAll(bs => bs.map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => /^(Original|AL\d)/.test(t)))
log(LOG, '  plans menu issued items: ' + JSON.stringify(items))
const al1 = page.locator('button:visible', { hasText: /^AL1/ }).first()
if (await al1.count()) { await press(page, al1, size); await longRead('ELOOK-AL1', () => eAir(1)) } else { await page.keyboard.press('Escape') }

/* S33 — the keys (D only), on the issued face */
if (size === 'D') {
  log(LOG, 'S33 — KEYS ON THE ISSUED FACE')
  await go(page, 'viewsched')
  await page.locator('#vWeek select[data-vwork="0"]').focus()
  let steps = 0, at = null
  for (; steps < 40; steps++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(60)
    at = await page.evaluate(() => document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.air || null : null)
    if (at) break
  }
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineColor)
  const pk = await pic('S33-focus-on-traffic')
  await page.keyboard.press('Enter'); await page.waitForTimeout(400)
  const a = await readAir(page)
  const pe = await pic('S33-after-enter')
  const tabs = []
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(80); tabs.push(await page.evaluate(() => { const e = document.activeElement; return (e.id || e.tagName) + (e.closest('#airpop') ? '(in window)' : '(OUTSIDE window)') })) }
  const pt = await pic('S33-after-tabs')
  await page.keyboard.press('Escape'); await page.waitForTimeout(400)
  const back2 = await page.evaluate(() => document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.air || document.activeElement.tagName : null)
  const pb = await pic('S33-after-escape')
  log(LOG, `  Tab from the version selector reached Traffic ${at} in ${steps + 1} presses (focus look: ${ring}); Enter → ${a.open ? 'opened "' + a.title + '" [' + a.readLines.join(' | ') + '] boxes=' + a.inputs.length : 'NOTHING'}; Tab ×4 → ${tabs.join(', ')}; Escape → window ${(await readAir(page)).open ? 'STILL OPEN' : 'closed'}, keys on ${back2}; pics ${pk},${pe},${pt},${pb}`)
}
log(LOG, 'errors: ' + JSON.stringify(w.errors))
await w.browser.close()
