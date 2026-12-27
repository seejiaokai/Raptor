// d360-draw v4 — [DRAFT-COUNT-HANDOVER]'s drawing (D3467, D3493, F5, the published day's "7 changes").
// usage (from a raptor-port folder): node d360-draw.mjs D|P
// The world, staged through the app's own controls: Saber (ad, admin) changes Monday and puts it back, publishes Monday
// and Friday, changes Thursday and Undoes it; Hex (a second admin) changes Wednesday; Saber marks all seen; Hex then
// changes Tuesday and Friday. So, for Saber: Mon published, nothing waiting; Tue 2 new; Wed seen; Thu put back by his own
// Undo; Fri published with 1 waiting. A member (us) looks at View-only Sched. "Today" is pictured, then ONE transform:
// each day head's plain count ("N changes") and the kept room are hidden (display:none — never removed), and a History
// clock is inserted — the quiet chip's own look (.dpend.dchg) holding the top bar's own clock glyph (#histBtn's svg);
// variant B adds the word "History". Every new part wears a dashed cyan outline and a "New" tag (drawn on the element).
import { chromium, newWorld, ORIGIN, asAd, asHex, asMember, logout, goPage, put, takeOff, publish, undo, markAllSeen, heads, mk } from './d360-lib.mjs'
const SIZE = process.argv[2] || 'D'
const phone = SIZE === 'P'
const OUT = mk('D:/raptor-work/360/draw/pics/')
console.log('d360-draw v4', SIZE)
const browser = await chromium.launch()
const { page, errors } = await newWorld(browser, { phone })
await page.goto(ORIGIN + '/')
const step = async (t) => console.log(t, JSON.stringify(await heads(page)))

// --- staging
await asAd(page); await goPage(page, 'editsched')
{ const m = await put(page, null, 0, 'a:0.0.+'); await takeOff(page, m, 0) }
console.log('Mon published', await publish(page, 0))
console.log('Fri published', await publish(page, 4))
await put(page, null, 3, 'a:3.0.+'); await undo(page)
await step('Saber after Mon/Thu/Fri')
await logout(page)
await asHex(page); await goPage(page, 'editsched')
await put(page, null, 2, 'a:2.0.+')
await logout(page)
await asAd(page); await goPage(page, 'editsched'); await markAllSeen(page)
await logout(page)
await asHex(page); await goPage(page, 'editsched')
await put(page, null, 1, 'a:1.0.+'); await put(page, null, 1, 'a:1.1.+')
await put(page, null, 4, 'a:4.0.+')
await logout(page)
await asAd(page); await goPage(page, 'editsched')
await step('Saber looks')

// --- picture helpers
async function showDay(root, di) {
  await page.evaluate(({ root, di }) => { const d = document.querySelector(`${root} .day[data-day="${di}"]`); d.scrollIntoView({ block: 'start', inline: 'start' }) }, { root, di })
  await page.waitForTimeout(500)
  await page.evaluate(() => window.scrollBy(0, -(innerWidth < 500 ? 150 : 200)))
  await page.waitForTimeout(300)
}
async function headShot(root, di, name, { dy = 0 } = {}) {
  await showDay(root, di)
  const b = await page.locator(`${root} .day[data-day="${di}"] .day-head`).boundingBox()
  const clip = { x: Math.max(0, b.x - 10), y: Math.max(0, b.y - 10), width: Math.min(b.width + 20, page.viewportSize().width - Math.max(0, b.x - 10)), height: b.height + 20 + dy }
  const geo = await page.evaluate(({ root, di }) => {
    const h = document.querySelector(`${root} .day[data-day="${di}"] .day-head`), pb = h.querySelector('.dbeak'), r = e => e && e.getBoundingClientRect()
    const dow = h.querySelector('.dow'), ver = h.querySelector('.dhver')
    return { headH: Math.round(r(h).height), publishTop: pb ? Math.round(r(pb).top - r(h).top) : null,
      topRowOneLine: ver ? [...ver.children, h.querySelector('.badge')].filter(Boolean).every(e => Math.abs((r(e).top + r(e).bottom) / 2 - (r(dow).top + r(dow).bottom) / 2) < 8) : null,
      rightEdge: Math.round(Math.max(...[...h.querySelectorAll('*')].map(e => r(e).right))), headRight: Math.round(r(h).right) }
  }, { root, di })
  await page.screenshot({ path: OUT + `${SIZE}-${name}.png`, clip })
  console.log('shot', name, JSON.stringify(geo))
}
async function boardShot(di, name) {
  await goPage(page, 'editsched')
  await showDay('#eWeek', di)
  await page.locator(`#eWeek [data-sbday="${di}"]:visible`).first().click()
  await page.waitForSelector('#schedBoard'); await page.waitForTimeout(800)
  return async (tag) => {
    const top = await page.evaluate(() => { const e = document.querySelector('#schedBoard .sb-pub')?.closest('[class*=sb-]'); const r = (e || document.querySelector('#schedBoard')).getBoundingClientRect(); return { y: r.top } })
    await page.screenshot({ path: OUT + `${SIZE}-${name}-${tag}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: phone ? 330 : 230 } })
    console.log('board shot', name, tag, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#schedBoard .dpend, #schedBoard .d360-hist')].map(e => (getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden' ? '(hidden)' : '') + (e.textContent.trim() || 'clock')))))
  }
}
/** THE ONE TRANSFORM — variant 'A' (the clock alone) or 'B' (the clock and "History") */
async function propose(scope, variant) {
  return page.evaluate(({ scope, variant }) => {
    // put back what an earlier variant T moved, then take away only our own parts
    document.querySelectorAll('.dhver .dpend').forEach(c => { const st = c.closest('.day-head')?.querySelector('.dstat'); if (st) st.prepend(c) })
    document.querySelectorAll('.dhver').forEach(v => { v.style.display = ''; v.style.alignItems = ''; v.style.gap = '' })
    document.querySelectorAll('.d360-hist').forEach(e => e.remove())
    if (!document.getElementById('d360-css')) {
      const s = document.createElement('style'); s.id = 'd360-css'
      s.textContent = `.d360-hist{display:inline-flex;align-items:center;gap:4px;position:relative;outline:2px dashed #22d3ee;outline-offset:2px}
.d360-hist svg{width:1.15em;height:1.15em;flex:none}
.d360-hist::before{content:'New';position:absolute;left:50%;transform:translateX(-50%);bottom:-18px;font:700 10px/12px system-ui;color:#04141a;background:#22d3ee;padding:1px 4px;border-radius:3px;white-space:nowrap;pointer-events:none}`
      document.head.appendChild(s)
    }
    /* the top bar's own History clock (#histBtn's svg, copied from Edit Schedule — View-only Sched has no such button) */
    const glyph = '<svg class="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path><path d="M12 7v5l3.5 2"></path></svg>'
    const out = []
    for (const stat of document.querySelectorAll(scope)) {
      const day = stat.closest('[data-day]')?.dataset.day ?? stat.closest('[data-sbday]')?.dataset.sbday ?? '?'
      const chips = [...stat.querySelectorAll('.dpend')]
      if (!chips.length) continue
      const b = document.createElement('button')
      b.className = 'dpend dpendbtn dchg d360-hist'
      b.title = 'History — every change on this day, and who made it'
      b.innerHTML = glyph + (variant === 'B' ? '<span>History</span>' : '')
      let after = null
      for (const c of chips) {
        if (c.classList.contains('dchg')) c.style.display = 'none'      // "N changes" and the kept room go
        else after = c                                                  // "N new" and "N pending" stay
      }
      if (after) after.after(b); else chips[0].before(b)
      /* variant T (the phone): the day's count and the clock move to the top row, just before the DRAFT / ORIG tag */
      if (variant === 'T') { const ver = stat.closest('.day-head')?.querySelector('.dhver'); if (ver) { const vis = [...stat.querySelectorAll('.dpend')].filter(e => e.style.display !== 'none'); ver.prepend(...vis); ver.style.display = 'inline-flex'; ver.style.alignItems = 'center'; ver.style.gap = '6px' } }
      out.push(day + ':' + [...stat.querySelectorAll('.dpend, .d360-hist')].filter(e => e.style.display !== 'none').map(e => e.classList.contains('d360-hist') ? 'CLOCK' : e.textContent.trim()).join('+'))
    }
    return out
  }, { scope, variant })
}
async function unpropose() {
  await page.evaluate(() => {
    document.querySelectorAll('.dhver .dpend').forEach(c => { const st = c.closest('.day-head')?.querySelector('.dstat'); if (st) st.prepend(c) })
    document.querySelectorAll('.dhver').forEach(v => { v.style.display = ''; v.style.alignItems = ''; v.style.gap = '' }); document.querySelectorAll('.d360-hist').forEach(e => e.remove()); document.querySelectorAll('.dpend').forEach(e => { e.style.display = '' }) })
}

// --- Edit Schedule, the admin (Saber)
const days = [[0, 'mon-published-nothing-waiting'], [1, 'tue-2-new'], [2, 'wed-seen'], [3, 'thu-put-back'], [4, 'fri-published-1-waiting']]
for (const [di, n] of days) await headShot('#eWeek', di, `E${di}-today-${n}`)
for (const v of phone ? ['A', 'B', 'T'] : ['A', 'B']) {
  for (const [di, n] of days) {
    if (v === 'B' && ![1, 3].includes(di)) continue
    await showDay('#eWeek', di)
    console.log('propose', v, JSON.stringify(await propose('#eWeek .dstat', v)))
    await headShot('#eWeek', di, `E${di}-prop${v}-${n}`)
  }
  await unpropose()
}
// the clock pressed opens the window — the real one, as "N changes" opens it today (on "All changes")
await showDay('#eWeek', 2)
const wedChip = page.locator('#eWeek .day[data-day="2"] .dchg').first()
console.log('wed chip', await wedChip.textContent().catch(() => 'none'))
await wedChip.click().catch(e => console.log('no wed chip', e.message.slice(0, 80))); await page.waitForTimeout(800)
await page.screenshot({ path: OUT + `${SIZE}-E2-window-opened-from-wed.png` })
await page.keyboard.press('Escape'); await page.waitForTimeout(400)

// --- the Scheduler Board's day heading, Tuesday
const bs = await boardShot(1, 'B1-board-tue')
await bs('today')
console.log('board propose', JSON.stringify(await propose('#schedBoard .sb-pub, #schedBoard .dstat', 'A')))
await bs('propA')
await page.click('#sbDone').catch(() => {}); await page.waitForTimeout(600)

// --- a member on View-only Sched (F5): Thursday was changed and put back, Tuesday holds Hex's changes
await logout(page); await asMember(page); await goPage(page, 'viewsched')
console.log('member heads', JSON.stringify(await heads(page, '#vWeek')))
for (const [di, n] of [[1, 'tue'], [3, 'thu-put-back']]) await headShot('#vWeek', di, `M${di}-today-${n}`)
for (const v of phone ? ['A', 'T'] : ['A']) for (const [di, n] of [[1, 'tue'], [3, 'thu-put-back']]) { await showDay('#vWeek', di); console.log('member propose', v, JSON.stringify(await propose('#vWeek .dstat', v))); await headShot('#vWeek', di, `M${di}-prop${v}-${n}`); await unpropose() }
console.log('errors', JSON.stringify(errors))
await browser.close()
