// Pressing a line of the changes window and measuring where its change comes to rest. v1
import { sleep, pic, say, WORLD, HOST, signIn, go, board, open as openPage } from './lib.mjs'
import fs from 'node:fs'

/* a page on the saved Wednesday: the store put in place before the app starts, then a real sign-in */
export async function ready(b, build, o = {}) {
  const page = await openPage(b, build, { ...o, state: WORLD(build) })
  page.setDefaultTimeout(5000); page.tag = [build, o.phone ? 'ph' : o.w || 1229].join('-')
  await signIn(page, o.who || 'admin')
  await page.evaluate(() => {
    window.__lit = null
    new MutationObserver(ms => { for (const m of ms) if (m.target.classList.contains('chgflash') && !(m.oldValue || '').split(' ').includes('chgflash')) { window.__lit = m.target; window.__litN = (window.__litN || 0) + 1 } })
      .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true })
  })
  return page
}
export const tapOr = async (page, loc) => page.phone ? loc.tap() : loc.click()
/* History on and the window on All changes; `view` "Everything" or "Affects schedule" where the choice exists */
export async function hist(page, { view, day } = {}) {
  if (!await page.locator('.chgwin:not([hidden])').count()) {
    const onBoard = await page.locator('#schedBoard').isVisible()
    if (onBoard) await tapOr(page, page.locator('#sbHist'))
    else if (await page.locator('#histBtn').isVisible()) await tapOr(page, page.locator('#histBtn'))
    else await tapOr(page, page.locator('#vWeek .day[data-day="2"] .day-head .dpend').first())
    await sleep(350)
  }
  if (await page.locator('.chgwin.bar').count()) await tapOr(page, page.locator('.chgwin .cw-barbtn'))
  await tapOr(page, page.locator('.chgwin .win-tab', { hasText: 'All changes' })); await sleep(150)
  if (day) { await tapOr(page, page.locator('.chgwin .cw-day', { hasText: day })); await sleep(150) }
  if (view) { const v = page.locator('.chgwin .cw-view button', { hasText: view }); if (await v.count()) { await tapOr(page, v); await sleep(150) } }
}
export const list = page => page.evaluate(() => [...document.querySelectorAll('.chgwin button.cw-l')].map((e, i) => ({ i, key: String(window.posKey?.(e.dataset.cwkey || '', window.DAYS) ?? window.posKey?.(e.dataset.cwkey || '') ?? e.dataset.cwkey), words: e.innerText.replace(/\s+/g, ' ').replace(/Saber · \d+\/\d+ \d+:\d+/, '·').slice(0, 60) })))

/* everything measured from the screen itself; run in the page */
const PROBE = () => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom } }
  const el = window.__lit; if (!el || !el.isConnected) return null
  const box = R(el), G = 3, ring = { l: box.l - G, t: box.t - G, r: box.r + G, b: box.b + G }
  const board = document.getElementById('schedBoard'), on = board && board.contains(el)
  const shown = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 }
  const bar = R(document.querySelector(on ? '#schedBoard .sb-top' : '.topbar'))
  const foot = !on && document.querySelector('.hscroll.on')
  const view = { l: 0, r: document.documentElement.clientWidth, t: Math.max(0, bar.b), b: foot && shown(foot) ? R(foot).t : innerHeight }
  /* what each box round it lets show (a box that hides or scrolls what passes its edge) */
  const cuts = []
  for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
    const s = getComputedStyle(p), q = R(p)
    if (p === document.body) break
    if (s.overflowX !== 'visible') { if (q.l > view.l) view.l = q.l; if (q.r < view.r) view.r = q.r }
    if (s.overflowY !== 'visible') { if (q.t > view.t) view.t = q.t; if (q.b < view.b) view.b = q.b }
    if ((s.overflowX !== 'visible' || s.overflowY !== 'visible') && (ring.l < q.l - .6 || ring.t < q.t - .6 || ring.r > q.r + .6 || ring.b > q.b + .6)) cuts.push((p.className + '').split(' ')[0])
  }
  const covers = [...document.querySelectorAll('.chgwin, .availwin, #toastEl' + (on ? '' : ', .week-nav') + ', .ros-rail, .ros-tab')].filter(shown).map(e => ({ n: (e.id || e.className.split(' ')[0]), ...R(e) }))
  const hit = (a, c) => a.l < c.r - .5 && a.r > c.l + .5 && a.t < c.b - .5 && a.b > c.t + .5
  const judge = (bx) => {
    const rg = { l: bx.l - G, t: bx.t - G, r: bx.r + G, b: bx.b + G }
    const ok = a => a.l >= view.l - .6 && a.r <= view.r + .6 && a.t >= view.t - .6 && a.b <= view.b + .6 && !covers.some(c => hit(a, c))
    const st = { l: rg.l, t: rg.t, b: rg.b, r: Math.min(rg.r, bx.l + 240) }
    if (ok(rg)) return 'WHOLE'
    if (ok(bx)) return 'BOXONLY'
    if (ok(st)) return 'START'
    const a = Math.max(0, Math.min(bx.r, view.r) - Math.max(bx.l, view.l)) * Math.max(0, Math.min(bx.b, view.b) - Math.max(bx.t, view.t))
    return a > 0 ? 'PART' : 'OUT'
  }
  const scr = []
  for (let p = el.parentElement; p; p = p.parentElement) if (p.scrollLeft || p.scrollTop || p.scrollWidth > p.clientWidth + 1 || p.scrollHeight > p.clientHeight + 1) scr.push([p, p.scrollLeft, p.scrollTop])
  /* a finger on its first letters, its middle and its far end: is it the box itself up there? */
  const at = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h) || h.contains(el)) }
  const y = (box.t + box.b) / 2
  const f = { start: at(box.l + 2, y), corner: at(box.l + 2, box.t + 2), foot: at(box.l + 2, box.b - 2), q240: at(Math.min(box.r - 2, box.l + 236), y), end: at(box.r - 2, y) }
  const wave = el.closest('.sb-go, .go'), t = wave && (wave.querySelector('.sb-wtitle, [data-txt^="wl:"], .go-h'))
  const title = t ? judgeTitle(R(t)) : null
  function judgeTitle(q) { return q.t >= view.t - 1 && q.b <= view.b + 1 && q.l >= view.l - 1 && !covers.some(c => hit({ ...q, r: Math.min(q.r, q.l + 60) }, c)) }
  /* the app's own pinned History bubble: does it lie over the wave's title, or over the box's first letters? */
  const bub = [...document.querySelectorAll('.histbub')].filter(shown).map(R)[0], over = q => !!bub && !!q && hit(q, bub)
  return { bubTitle: t ? over(R(t)) : false, bubBox: over({ ...box, r: Math.min(box.r, box.l + 240) }), box, view, covers, verdict: judge(box), f, cuts, title, win: covers.find(c => c.n === 'chgwin'), anim: getComputedStyle(el).outlineWidth + ' ' + getComputedStyle(el).outlineColor, cls: (el.className + '').slice(0, 40), scr: [window.scrollX, window.scrollY, ...scr.flatMap(s => [s[1], s[2]])] }
}
export const measure = page => page.evaluate(PROBE)
const spot = page => page.evaluate(() => { const o = {}; o.w = [scrollX, scrollY]; let i = 0; for (const e of document.querySelectorAll('#schedBoard, #schedBoard *, #eWeek, #vWeek')) if (e.scrollLeft || e.scrollTop) o[(e.id || e.className.split(' ')[0]) + (i++)] = [Math.round(e.scrollLeft), Math.round(e.scrollTop)]; return JSON.stringify(o) })
/* the box's own place before and after, by a frame that follows it */
export async function settle(page, max = 2200) {
  return page.evaluate(async max => {
    const t0 = performance.now(); let last = '', same = 0
    while (performance.now() - t0 < max) {
      await new Promise(r => setTimeout(r, 50))
      const e = window.__lit, r = e && e.isConnected ? e.getBoundingClientRect() : null, k = r ? r.left.toFixed(0) + ',' + r.top.toFixed(0) : '-'
      same = k === last && k !== '-' ? same + 1 : 0; last = k
      if (same >= 5 && performance.now() - t0 > 550) return Math.round(performance.now() - t0)
    }
    return -1
  }, max)
}
/* press the n-th button line (or the one whose place is `key`) as a person does: bring it up in the window's own list, press its middle */
export async function pressLine(page, which, { name, quick = false } = {}) {
  if (page.phone && await page.locator('.chgwin.bar').count()) { await tapOr(page, page.locator('.chgwin .cw-barbtn')); await sleep(120) }
  const p = await page.evaluate(which => {
    const all = [...document.querySelectorAll('.chgwin button.cw-l')]
    const e = typeof which === 'number' ? all[which] : all.find(x => String(window.posKey(x.dataset.cwkey || '', window.DAYS)) === which)
    if (!e) return null
    const box = e.closest('.cw-body'), q = box.getBoundingClientRect(), r = e.getBoundingClientRect()
    if (r.top < q.top || r.bottom > q.bottom) box.scrollTop += r.top - q.top - 20
    const s = e.getBoundingClientRect()
    window.__lit = null
    return { x: s.left + Math.min(60, s.width / 2), y: Math.max(q.top + 4, Math.min(q.bottom - 4, (s.top + s.bottom) / 2)), words: e.innerText.replace(/\s+/g, ' ').slice(0, 50) }
  }, which)
  if (!p) return { none: true }
  const before = await spot(page), winBefore = await page.evaluate(() => { const r = document.querySelector('.chgwin').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join() })
  if (page.phone) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y)
  if (quick) return { words: p.words }
  const ms = await settle(page), m = await measure(page), after = await spot(page)
  const winAfter = await page.evaluate(() => { const r = document.querySelector('.chgwin').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join() })
  const out = { words: p.words, ms, ...(m || { verdict: 'NONE' }), moved: before !== after, before, after, winMoved: !page.phone && winBefore !== winAfter, note: await page.evaluate(() => { const t = document.getElementById('toastEl'); return t && getComputedStyle(t).opacity > 0.05 ? t.textContent : '' }) }
  if (name) out.pic = await pic(page, name)
  return out
}
export const line = (id, r) => {
  if (r.none) return id + ' | no such line'
  const n = Math.round, b = r.box
  return `${id} | ${r.words} | ${r.verdict}${r.f ? (r.f.start && r.f.corner && r.f.foot ? '' : ' !start-covered') + (r.f.q240 ? '' : ' !q240') : ''}${r.cuts?.length ? ' cut-by:' + r.cuts.join('/') : ''}${r.bubTitle ? ' bubble-over-title' : ''}${r.bubBox ? ' BUBBLE-OVER-BOX' : ''}${r.title === false ? ' title-out' : r.title ? ' title-in' : ''} | ${r.moved ? 'moved' : 'still'} ${r.ms}ms${b ? ` | box ${n(b.l)},${n(b.t)} ${n(b.r - b.l)}x${n(b.b - b.t)} in ${n(r.view.l)}-${n(r.view.r)}/${n(r.view.t)}-${n(r.view.b)}` : ''}${r.winMoved ? ' WINDOW MOVED' : ''}${r.note ? ' note:"' + r.note + '"' : ''}`
}
/* where the schedule stands before a press */
export async function stand(page, where) {
  return page.evaluate(where => {
    const board = document.getElementById('schedBoard'), up = board && board.getBoundingClientRect().height > 0
    let s = null
    if (up) { for (let p = board.querySelector('[data-move^="mv:g."], [data-gradd]'); p && board.contains(p); p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY)) s = p }
    const set = v => s ? s.scrollTo({ top: v, behavior: 'instant' }) : window.scrollTo({ top: v, behavior: 'instant' })
    if (where === 'top') set(0); if (where === 'foot') set(1e6)
    const side = v => { for (const e of [board, board?.querySelector('.sb-boardwrap'), s, document.getElementById('eWeek'), document.getElementById('vWeek')]) if (e) e.scrollTo({ left: v, behavior: 'instant' }) }
    if (where === 'left') side(0); if (where === 'right') side(1e6)
    return s ? s.className.split(' ')[0] + ' ' + s.scrollLeft + ',' + s.scrollTop : 'page ' + scrollY
  }, where)
}
export { sleep, say, pic, go, board }
