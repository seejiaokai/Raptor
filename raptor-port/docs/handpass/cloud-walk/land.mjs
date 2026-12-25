// v7 — press a change in the open changes window by a real click, and read inside the page where its box came to rest
import { say, saber, nav } from './lib.mjs'
/* opens "All changes · Week · Everything" by the page's own door */
export async function openList(page, on, day = 0) {
  if (on === 'board') { await page.locator(`#eWeek [data-sbday="${day}"]`).first().click(); await page.waitForSelector('#sbBoard'); await page.locator('#sbHist').click() }
  else if (on === 'viewsched') await page.locator('#vWeek .day-head :is(.dpend,.dhist):visible').first().click()
  else await page.click('#histBtn')
  await page.waitForSelector('.chgwin:not([hidden])')
  await page.locator('.chgwin .win-tab', { hasText: 'All changes' }).click()
  await page.locator('.chgwin .cw-day', { hasText: 'Week' }).click()
  await page.locator('.chgwin .cw-view button', { hasText: 'Everything' }).click()
  await page.waitForTimeout(150)
}
/* the lines of the list: [{ i, day, words }], one for each place, only those that can be pressed */
export const lines = page => page.evaluate(() => {
  const out = [], seen = new Set(); let day = ''
  document.querySelectorAll('.chgwin .cw-l').forEach((e, i) => {
    const g = e.closest('.cw-g'), head = (g?.querySelector('.cw-ghname')?.innerText || e.querySelector('.cw-what')?.innerText || '')
    day = (head.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/) || [day])[0]
    const k = e.dataset.cwkey || 'x' + i
    if (e.tagName !== 'BUTTON') return
    if (seen.has(k)) return; seen.add(k)
    out.push({ i, key: k, day, words: (head + ' :: ' + e.innerText).split(String.fromCharCode(10)).join(' ').replace(/Saber · 13.7 09:\d\d/g, '').slice(0, 90) })
  })
  return out
})
/* what the page looks like at rest, for "nothing moved" */
export const where = page => page.evaluate(() => { const w = document.querySelector(document.querySelector('#vWeek')?.offsetParent ? '#vWeek' : '#eWeek'); return [Math.round(scrollX), Math.round(scrollY), Math.round(w?.scrollLeft || 0), ...[...document.querySelectorAll('#schedBoard:not([hidden]) *')].filter(e => (e.scrollTop || e.scrollLeft) && !e.closest('.chgwin')).map(e => Math.round(e.scrollTop) + '/' + Math.round(e.scrollLeft))].join() })
export async function press(page, i, { tap = false } = {}) {
  const show = page.locator('.chgwin.bar .cw-barbtn'); if (await show.count()) { tap ? await show.tap() : await show.click(); await page.waitForTimeout(120) }
  const l = page.locator('.chgwin .cw-l').nth(i); await l.scrollIntoViewIfNeeded()
  const win = await page.locator('.chgwin').boundingBox()
  /* the place of every scroller before the press, kept in the page: what stood where is worked out after it */
  await page.evaluate(() => {
    /* a press made soon after another must not read the earlier ring: only a ring that STARTS after this press counts */
    if (!window.__hear) { window.__hear = true; document.addEventListener('animationstart', e => { if (e.animationName === 'chgflash') window.__lit = e.target }, true) }
    window.__lit = null; const t = document.getElementById('toastEl'); window.__noteBox = t && t.style.opacity !== '0' && t.innerText ? [t.innerText, ...['left', 'top', 'width', 'height'].map(k => Math.round(t.getBoundingClientRect()[k]))].join() : ''
    window.__was = [[document.scrollingElement, scrollX, scrollY], ...[...document.querySelectorAll('*')].filter(e => e !== document.scrollingElement && (e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight)).map(e => [e, e.scrollLeft, e.scrollTop])] })
  tap ? await l.tap() : await l.click({ position: { x: 60, y: 8 } })
  const r = await rest(page)
  if (!r.none) Object.assign(r, await judge(page))
  const now = await page.locator('.chgwin').boundingBox()
  r.winStill = tap || JSON.stringify(win) === JSON.stringify(now)
  return r
}
/* waits for the ring, then for the box to stop, then measures: which bars, windows or notes stand over the box or its ring */
export const rest = page => page.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)); let el = null
  for (let i = 0; i < 50 && !el; i++) { el = window.__lit; if (!el) await wait(16) }
  const note = () => { const t = document.getElementById('toastEl'); return t && t.style.opacity !== '0' && t.getBoundingClientRect().height ? t.innerText : '' }
  if (!el) return { none: true, note: note() }
  /* WebKit's glide can start late: still for a third of a second, or for half on a phone, is at rest */
  const still = innerWidth <= 620 ? 16 : 10; let last = '', same = 0; for (let i = 0; i < 90 && same < still; i++) { const q = el.getBoundingClientRect(), s = q.left + ',' + q.top; same = s === last ? same + 1 : 0; last = s; await wait(33) }
  const r = el.getBoundingClientRect(), over = [], board = document.querySelector('#schedBoard:not([hidden])')
  for (const c of document.querySelectorAll('.chgwin, .availwin, .topbar, .hscroll.on, .ros-rail, .ros-tab, #toastEl, #schedBoard .sb-top, .week-nav, .ros')) {
    const inBoard = !!c.closest('#schedBoard')
    if (board && !inBoard && !c.matches('.chgwin,.availwin,#toastEl')) continue
    if (!board && inBoard) continue
    if (c.id === 'toastEl' && !note()) continue
    const q = c.getBoundingClientRect(); if (!q.height || getComputedStyle(c).visibility === 'hidden') continue
    const w = Math.min(r.right + 3, q.right) - Math.max(r.left - 3, q.left), h = Math.min(r.bottom + 3, q.bottom) - Math.max(r.top - 3, q.top)
    if (w > 0.5 && h > 0.5) over.push((c.id || c.className).split(' ')[0] + ' ' + Math.round(w) + 'x' + Math.round(h))
  }
  if (r.top < 3) over.push('off top'); if (r.bottom + 3 > innerHeight) over.push('off foot'); if (r.left < 0) over.push('off left ' + Math.round(r.left)); if (r.right > document.documentElement.clientWidth) over.push('off right ' + Math.round(r.right - innerWidth))
  /* what a press would land on, at nine points of the box */
  let hit = 0; for (const fx of [.05, .5, .95]) for (const fy of [.2, .5, .8]) { const h = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if (h && (el.contains(h) || h.contains(el)) && !h.closest('.chgwin,.availwin')) hit++ }
  const wk = document.querySelector(document.querySelector('#vWeek')?.offsetParent ? '#vWeek' : '#eWeek'), day = el.closest('.day')
  return { box: [r.left, r.top, r.width, r.height].map(Math.round), over, hit, text: (el.value || el.innerText || '').split(String.fromCharCode(10)).join(' ').slice(0, 34), day: day?.dataset.day, pan: wk ? Math.round(wk.scrollLeft) : null,
    dayLefts: board ? null : [...wk.querySelectorAll('.day:not(.peek)')].map(d => Math.round(d.getBoundingClientRect().left - wk.getBoundingClientRect().left)), y: Math.round(scrollY), note: note() }
})
/* moved: how far the box travelled; needless: it was already whole and clear before the press, on the same day drawn, yet it moved;
   seen / best: the share of the box (its ring too) in sight where it rests, and the best share any whole-day pan and any scroll could give */
export const judge = page => page.evaluate(() => {
  const el = window.__lit; if (!el || !el.isConnected) return {}
  const board = document.querySelector('#schedBoard:not([hidden])'), r = el.getBoundingClientRect()
  let dx = 0, dy = 0, list = null, week = null
  for (const [e, x, y] of window.__was || []) { if (e !== document.scrollingElement && !e.contains(el)) continue; const nx = e === document.scrollingElement ? scrollX : e.scrollLeft, ny = e === document.scrollingElement ? scrollY : e.scrollTop; dx += nx - x; dy += ny - y }
  for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p); if (board && p.closest('#schedBoard') && /auto|scroll/.test(o.overflowY) && p.scrollHeight > p.clientHeight + 1) list = p; if (p.id === 'vWeek' || p.id === 'eWeek') week = p }
  const top = board ? Math.max(document.querySelector('#schedBoard .sb-top').getBoundingClientRect().bottom, list ? list.getBoundingClientRect().top : 0) : document.querySelector('.topbar').getBoundingClientRect().bottom
  const hs = !board && document.querySelector('.hscroll.on')?.getBoundingClientRect(), foot = Math.min(innerHeight, hs && hs.height ? hs.top : innerHeight, list ? list.getBoundingClientRect().bottom : innerHeight)
  const wq = week ? week.getBoundingClientRect() : { left: 0, right: innerWidth }, right = Math.min(wq.right, document.documentElement.clientWidth), left = Math.max(0, wq.left)
  const covers = [...document.querySelectorAll('.chgwin,.availwin,' + (board ? '#schedBoard .ros-tab' : '.ros-rail,.ros-tab'))].map(e => e.getBoundingClientRect()).filter(q => q.height && q.width)
  const share = (sx, sy) => { const b = { l: r.left - 3 - sx, r: r.right + 3 - sx, t: r.top - 3 - sy, b: r.bottom + 3 - sy }, all = (b.r - b.l) * (b.b - b.t)
    let a = Math.max(0, Math.min(b.r, right + 3) - Math.max(b.l, left - 3)) * Math.max(0, Math.min(b.b, foot) - Math.max(b.t, top))
    for (const c of covers) a -= Math.max(0, Math.min(b.r, c.right, right) - Math.max(b.l, c.left, left)) * Math.max(0, Math.min(b.b, c.bottom, foot) - Math.max(b.t, c.top, top)); return a / all }
  const up = board ? (list ? list.scrollTop : 0) : scrollY, dn = board ? (list ? list.scrollHeight - list.clientHeight - list.scrollTop : 0) : document.documentElement.scrollHeight - innerHeight - scrollY
  const pans = [0]; if (week) { const max = week.scrollWidth - week.clientWidth; for (const d of week.querySelectorAll('.day:not(.peek)')) { const p = d.getBoundingClientRect().left - wq.left - (innerWidth <= 620 ? 0 : 20); if (week.scrollLeft + p >= -1 && week.scrollLeft + p <= max + 1) pans.push(p) } }
  let best = 0, bs = null; for (const p of pans) for (let s = -up; s <= dn; s += 4) { const q = share(p, s); if (q > best + 1e-4) { best = q; bs = [Math.round(p), Math.round(s)] } }
  const before = share(-dx, -dy), seen = share(0, 0)
  return { hadNote: window.__noteBox || undefined, moved: [Math.round(dx), Math.round(dy)], needless: before > 0.999 && (Math.abs(dx) > 1 || Math.abs(dy) > 1), seen: +seen.toFixed(3), best: +Math.max(best, seen).toFixed(3), bs: best > seen + .01 ? bs : undefined }
})
export const tally = (name, rows) => { const bad = rows.filter(r => r.bad); say(`== ${name}: ${rows.length} presses, ${bad.length} not clear`); bad.forEach(b => say('  ✗', b.t, JSON.stringify(b.r))) }
