/* Walker A's helpers, on top of the shared r3w-lib.mjs (not edited). Every gesture is the app's own control: the day's
   warning bar ([data-daywarn]), the ✕ / flag-again button (data-woff), a time box (contenteditable data-txt on the week,
   data-bfld / data-txt on the board), the day head (.sb-open) that opens the Scheduler Board, #sbDone, a seat armed by a
   tap and the crew list's puck tapped, a puck right-clicked off its seat, a real mouse drag seat to seat.
   window.* is used only to READ (DAYS, SBDAY, CURPAGE) and, through the shared go(), to reach a page. */
export * from './r3w-lib.mjs'
import { pic } from './r3w-lib.mjs'
export const sleep = ms => new Promise(r => setTimeout(r, ms))
console.log('r3w-a-lib v1')

export const surfOf = (board, di) => board ? '#schedBoard .sb-warn' : `#eWeek .day[data-day="${di}"]`

/* the day's warning list on the week (Edit Schedule '#eWeek' or View-only '#vWeek'), opened by its own bar */
export async function openList(page, di, wk = '#eWeek') {
  const st = await page.evaluate(([i, w]) => { const d = document.querySelector(`${w} .day[data-day="${i}"]`); const b = d && d.querySelector(`[data-dwbox="${i}"]`); return b ? b.classList.contains('open') : null }, [di, wk])
  if (st === false) {
    const bar = page.locator(`${wk} .day[data-day="${di}"] [data-daywarn="${di}"]`).first()
    await bar.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await bar.click(); await sleep(350)
  }
  return st
}
export async function closeList(page, di, wk = '#eWeek') {
  const st = await page.evaluate(([i, w]) => { const b = document.querySelector(`${w} .day[data-day="${i}"] [data-dwbox="${i}"]`); return b ? b.classList.contains('open') : null }, [di, wk])
  if (st) { const bar = page.locator(`${wk} .day[data-day="${di}"] [data-daywarn="${di}"]`).first(); await bar.click(); await sleep(300) }
}
/* every line of the list as drawn: index, heading, words, the button's glyph and hover, struck or not */
export async function readList(page, di, wk = '#eWeek') {
  return page.evaluate(([i, w]) => {
    const d = document.querySelector(`${w} .day[data-day="${i}"]`)
    if (!d) return { err: 'no day ' + i }
    const bar = d.querySelector(`[data-daywarn="${i}"]`)
    const lines = [...d.querySelectorAll('.witem[data-wix]')].map(e => {
      const b = e.querySelector('button.witem-mute')
      return { ix: +e.dataset.wix, wdi: +e.dataset.wdi, code: (e.querySelector('.wcode')?.textContent || '').trim(), text: e.innerText.replace(/\s+/g, ' ').trim(), hid: e.classList.contains('hid'), struck: getComputedStyle(e.querySelector('.wtx') || e.querySelector('span:nth-child(2)') || e).textDecorationLine.includes('line-through'), btn: b ? (b.querySelector('svg') ? '↺' : b.textContent.trim()) : null, title: b ? b.getAttribute('title') : null, lineTitle: e.getAttribute('title') }
    })
    return { bar: bar ? bar.innerText.replace(/\s+/g, ' ').trim() : null, lines }
  }, [di, wk])
}
/* the board's list */
export async function readBoardList(page) {
  return page.evaluate(() => {
    const root = document.querySelector('#schedBoard')
    if (!root || !root.offsetWidth) return { err: 'board not open' }
    const box = root.querySelector('.sb-warn')
    const lines = [...root.querySelectorAll('.sb-warn .wln[data-wix]')].map(e => {
      const b = e.querySelector('button.wln-mute')
      return { ix: +e.dataset.wix, di: +e.dataset.wdi, text: (e.querySelector('.wln-t')?.innerText || e.innerText).replace(/\s+/g, ' ').trim(), hid: e.classList.contains('hid'), btn: b ? (b.querySelector('svg') ? '↺' : b.textContent.trim()) : null, title: b ? b.getAttribute('title') : null, lineTitle: e.getAttribute('title') }
    })
    return { head: box ? (box.querySelector('.sb-warnh, h3, .sbw-h, b')?.innerText || '').replace(/\s+/g, ' ').trim() : null, lines, sbday: window.SBDAY }
  })
}
export const findLine = (list, re) => (list.lines || []).find(l => re.test(l.text))

/* the note as set: its inline opacity (the app sets '1' to show, '0' to fade), never the computed one — a fade-in's first
   frame computes 0 (attempt 1 read "null" at the press for that reason) */
export async function toastNow(page) { return page.evaluate(() => { const el = document.getElementById('toastEl'); return el && (el.textContent || '').trim() && el.style.opacity !== '0' ? el.textContent.trim() : null }) }
export async function toastBox(page) { return page.evaluate(() => { const el = document.getElementById('toastEl'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), op: getComputedStyle(el).opacity, sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight } }) }

/* hover the button (a real mouse move onto it) and read its hover words; the row is pictured with the pointer on it */
export async function hoverBtn(page, sel, name) {
  const b = page.locator(sel).first()
  if (!(await b.count())) return { err: 'no button ' + sel }
  await b.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(150)
  await b.hover(); await sleep(250)
  const title = await b.getAttribute('title')
  const row = page.locator(sel).first().locator('xpath=..')
  const shot = name ? await pic(page, name, row, 30) : null
  return { title, shot }
}
/* press the button (mouse click, or a finger tap on a phone); picture straight after, then read the note */
export async function pressBtn(page, sel, name, { phone = false } = {}) {
  const b = page.locator(sel).first()
  if (!(await b.count())) return { err: 'no button ' + sel }
  await b.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(200)
  const bb = await b.boundingBox()
  const t0 = Date.now()
  if (phone) await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2)
  else await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2)
  const quick = await toastNow(page)
  const shot = name ? await pic(page, name + '-at-press') : null
  const ms = Date.now() - t0
  await sleep(350)
  const note = await toastNow(page)
  const box = await toastBox(page)
  return { quick, note, box, ms, shot }
}
/* wait for the note to fade, so the next one is told from it */
export async function noteGone(page) { for (let k = 0; k < 40; k++) { if (!(await toastNow(page))) return; await sleep(300) } }

/* a time box typed through the keyboard; on the week a contenteditable, on the board an input or a contenteditable */
export async function typeBox(page, scope, key, value) {
  const el = page.locator(`${scope} [data-bfld="${key}"]:visible, ${scope} [data-txt="${key}"]:visible`).first()
  if (!(await el.count())) return 'NO BOX ' + key
  await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(150)
  await el.click(); await sleep(100)
  const tag = await el.evaluate(e => e.tagName)
  if (tag === 'INPUT' || tag === 'TEXTAREA') { await el.fill(''); await el.type(String(value), { delay: 10 }) }
  else { await page.keyboard.press('Control+A'); await page.keyboard.type(String(value), { delay: 10 }) }
  await page.keyboard.press('Enter'); await sleep(150)
  await el.evaluate(e => e.blur()).catch(() => {})
  await sleep(600)
  return 'typed'
}
export const boxText = (page, scope, key) => page.evaluate(([s, k]) => { const e = document.querySelector(`${s} [data-bfld="${k}"], ${s} [data-txt="${k}"]`); return e ? (e.value != null && e.tagName === 'INPUT' ? e.value : e.textContent.trim()) : null }, [scope, key])

/* the Scheduler Board opened by the day head's own date (Edit Schedule), closed by its Done */
export async function boardOn(page, di) {
  const cur = await page.evaluate(() => { const b = document.querySelector('#schedBoard'); return b && b.offsetWidth ? window.SBDAY : null })
  if (cur === di) return { already: true }
  if (cur != null) await boardOff(page)
  const h = page.locator(`#eWeek .day[data-day="${di}"] .sb-open[data-sbday="${di}"]`).first()
  if (!(await h.count())) return { err: 'no day head' }
  await h.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await h.click(); await sleep(700)
  return { open: await page.evaluate(() => { const b = document.querySelector('#schedBoard'); return !!(b && b.offsetWidth) }), sbday: await page.evaluate(() => window.SBDAY) }
}
export async function boardOff(page) {
  const x = page.locator('#sbDone:visible').first()
  if (await x.count()) { await x.click(); await sleep(600); return true }
  return false
}
export const boardOpen = page => page.evaluate(() => { const b = document.querySelector('#schedBoard'); return !!(b && b.offsetWidth && !b.hidden) })

/* who sits in a seat key di.gi.fi.ai.seat (read) */
export const holds = (page, k) => page.evaluate(kk => { if (!/^\d/.test(kk)) return '(not a seat key)'; const a = kk.split('.'); const ac = window.DAYS[+a[0]].waves[+a[1]].formations[+a[2]].aircraft[+a[3]]; return ac ? ac[a[4]] || '' : '(no such row)' }, k)
/* every seat a man holds on a day (read) */
export const seatsOf = (page, di, id) => page.evaluate(([i, who]) => { const out = []; (window.DAYS[i].waves || []).forEach((w, gi) => (w.formations || []).forEach((f, fi) => (f.aircraft || []).forEach((a, ai) => ['p', 'w'].forEach(s => { if (a[s] === who) out.push(`${i}.${gi}.${fi}.${ai}.${s}`) })))); return out }, [di, id])

/* arm an empty seat with a tap, then tap the man in the crew list (scope: the board or the week's crew panel) */
export async function handPut(page, key, pid, scope = '#schedBoard') {
  const s = page.locator(`${scope} [data-slot="${key}"]:visible, ${scope} [data-fill="${key}"]:visible`).first()
  if (!(await s.count())) return { err: 'no seat ' + key }
  await s.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(150)
  await s.click(); await sleep(250)
  const armed = await page.evaluate(() => (window.ARM && window.ARM.key) || null)
  const r = page.locator(`.rpuck[data-person="${pid}"]:visible`).first()
  if (!armed || !(await r.count())) return { armed, offered: await r.count() }
  await r.evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(120)
  await r.click(); await sleep(500)
  const msg = await toastNow(page)
  return { armed, msg, now: await holds(page, key) }
}
/* a puck right-clicked off its seat */
export async function rightOff(page, key, scope = '#schedBoard') {
  const pk = page.locator(`${scope} [data-slot="${key}"]:visible .puck[data-person]`).first()
  if (!(await pk.count())) return { err: 'no puck on ' + key }
  await pk.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(150)
  await pk.click({ button: 'right' }); await sleep(500)
  return { msg: await toastNow(page), now: await holds(page, key) }
}
/* a real mouse drag of the man on one seat to another seat */
export async function dragSeat(page, src, dst, scope = '#schedBoard') {
  const a0 = page.locator(`${scope} [data-slot="${src}"]:visible .puck[data-person]`).first()
  const b0 = page.locator(`${scope} [data-slot="${dst}"]:visible, ${scope} [data-fill="${dst}"]:visible`).first()
  if (!(await a0.count()) || !(await b0.count())) return { err: `src ${await a0.count()} dst ${await b0.count()}` }
  await b0.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(150)
  await a0.evaluate(e => e.scrollIntoView({ block: 'nearest', inline: 'nearest' })); await sleep(150)
  const a = await a0.boundingBox(), b = await b0.boundingBox()
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down()
  await page.mouse.move(a.x + a.width / 2 + 8, a.y + a.height / 2 + 8, { steps: 3 })
  await page.mouse.move(b.x + Math.min(b.width / 2, 30), b.y + b.height / 2, { steps: 16 }); await sleep(400)
  await page.mouse.up(); await sleep(700)
  return { msg: await toastNow(page), src: await holds(page, src), dst: await holds(page, dst) }
}
/* the app's own Undo (the week's #undoBtn, or the board's #sbUndo while the board is open) */
export async function undo(page) {
  const onB = await boardOpen(page)
  const b = page.locator(onB ? '#sbUndo' : '#undoBtn').first()
  const dis = await b.isDisabled().catch(() => null)
  await b.click(); await sleep(600)
  return { onBoard: onB, wasDisabled: dis, note: await toastNow(page) }
}
/* the warnings of a day as the app holds them (read; evidence beside the drawn list) */
export const warnsOf = (page, di) => page.evaluate(i => { const g = window.displayedByDay ? window.displayedByDay(i) : null; return g && g.warns ? g.warns.map(w => ({ code: w.code, msg: w.msg, off: !!w.off, items: w.items || null, who: w.who })) : null }, di)
