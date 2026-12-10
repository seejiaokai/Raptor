// THE DRAWING OF ADMIN → DISPLAY, REDRAWN ON TODAY'S BUILD — for the drawing check of the bell section's step BL2
// (chat 298, 5 Dec 26; the part list: specs/msq-s3-display.mjs). The approved drawings — docs/mock/2026-11-25-msq-pick-
// guard-q3/drawn/e3g-d-display-crop.png (desktop, 149 gold), e3g-p-display-crop.png (phone), e3g2-d-display-moved-crop.png
// (desktop, 149 slid to green) — were drawn by scripts/handpass/n176/draw-r5b-display.mjs on the 4700 build of 25–26 Nov 26
// in round 1's Saber world (.tmp/n176-draw/state-e3s.json). That world is gone (searched for on every working copy and on
// D: on 5 Dec 26 — none) and the build is gone with the 4700 server, so the drawing cannot be replayed as drawn.
// This script is the drawing's own recipe run again on the build under check: the page-building step of
// draw-r5b-display.mjs is COPIED WHOLE below (its words, its inline sizes, its colours, the app's own classes), so the
// record measures what the drawing's recipe draws today. Two adaptations, each named where it is made:
//   1. today's rail already holds the built "Display" entry; it is taken out before the recipe clones the rail's last
//      entry, so the clone is of "Data", as it was when the drawing was made (the drawing has five entries, not six);
//   2. the bell's list is today's (the demo world's lines, or "Nothing new"), painted in the drawing's colours as the
//      drawing painted it; the drawing's own lines (Hunter's "Given Plan of 149" and the rest) are not remade — the
//      preview's words are not compared (the part list says so).
// The world: the demo's, signed in as Saber, with 150 made by Admin → Squadrons → "+ New squadron" (Home base, first
// admin Kestrel · 149) as n176/world.mjs step 1 made it — so the page holds 142, 149 and 150 as the drawing's did.
// After each picture it compares the redraw's colour column (the pane's head, the two headings, the note, the three
// rows, the two sliders, Save and Reset) with the same area of the approved picture, pixel for pixel (24 colour levels,
// as record.mjs), and prints the result: identical means the recipe still draws what was approved there.
// Record (from raptor-port/, a built dist; the pictures to a scratch folder, never the approved one):
//   P_OUT=<scratch> DRAWCHECK_SPEC=scripts/drawcheck/specs/msq-s3-display.mjs DRAWCHECK_DIST=dist \
//     DRAWCHECK_ORIGIN=http://localhost:4298 DRAWCHECK_APPROVED=docs/mock/2026-11-25-msq-pick-guard-q3/drawn \
//     DRAWCHECK_DRAWN_ON='redrawn by msq-s3-display-redraw.mjs on <branch> at <commit>' \
//     node --import ./scripts/drawcheck/record.mjs scripts/drawcheck/msq-s3-display-redraw.mjs
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium, webkit, LAUNCH } from './lib.mjs'
import { displayWorld, APPROVED } from './specs/msq-s3-display.mjs'

const ORIGIN = process.env.DRAWCHECK_ORIGIN || 'http://localhost:4298'
const OUT = resolve(process.env.P_OUT || '.tmp/drawcheck-display-redraw'); mkdirSync(OUT, { recursive: true })
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const LIST = '[data-testid="bell-list"]'
const BELL = '#notifyBell, .bellbtn'
const wait = ms => new Promise(r => setTimeout(r, ms))

// ---- the drawing's own constants (draw-r5b-display.mjs, copied whole)
const BASE = { '142': '#F28C28', '149': '#D4AF37', '150': '#3B82F6' }
const TEXT = { tab: 'Display', head: 'Squadron colours', quiet: 'How each squadron looks on your bell. Only you see your colours.', colour: 'Colour', bright: 'Brightness', save: 'Save', reset: 'Reset', preview: 'Preview' }
const hue = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let x = 0; if (d) x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(((x * 60) + 360) % 360) }
const JOBS = [['e3g', 'd', 'e3g-d-display', BASE], ['e3g', 'p', 'e3g-p-display', BASE], ['e3g2', 'd', 'e3g2-d-display-moved', { ...BASE, '149': '#2FB36D' }]]
// the drawing's sizes (n175/lib.mjs SIZES and mk: both at a device scale of 2)
const SIZE = { d: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 }, p: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } }

async function tapAt(page, desk, sel) {
  const b = await page.locator(sel).filter({ visible: true }).first().boundingBox()
  if (desk) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); else await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await wait(900)
}

/* the region of the approved crop and of the redraw's crop that both hold the colour column; a canvas compares them */
async function regionDiff(browser, fileA, fileB, rect, dpr, tol = 24, shift = 6) {
  const ctx = await browser.newContext(), page = await ctx.newPage()
  const url = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
  const r = await page.evaluate(async ([a, b, rect, dpr, tol, shift]) => {
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
    const [A, B] = await Promise.all([load(a), load(b)])
    const x = Math.round(rect.x * dpr), y = Math.round(rect.y * dpr), w = Math.round(rect.w * dpr), h = Math.round(rect.h * dpr)
    if (x - shift * dpr < 0 || y - shift * dpr < 0 || x + w + shift * dpr > A.width || y + h + shift * dpr > A.height || x + w > B.width || y + h > B.height) return { same: false, why: `the area ${x},${y} ${w}×${h} does not fit both pictures (${A.width}×${A.height}, ${B.width}×${B.height})` }
    const px = img => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, x, y, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h).data }
    /* the approved crop's own frame may stand a few pixels off the redraw's (its corner is worked out from the rail and
       the pane, and today's rail box is not the drawing's — the Users entry's list): the column is looked for in the
       approved picture within `shift` whole css pixels each way, the best match taken, and its offset reported */
    const pxAt = (img, ox, oy) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, x + ox, y + oy, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h).data }
    const db = px(B); let best = null
    for (let sy = -shift; sy <= shift; sy++) for (let sx = -shift; sx <= shift; sx++) {
      const da = pxAt(A, sx * dpr, sy * dpr); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1
      for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) > tol || Math.abs(da[i + 1] - db[i + 1]) > tol || Math.abs(da[i + 2] - db[i + 2]) > tol) {
        n++; const p = i / 4, xx = p % w, yy = (p / w) | 0; if (xx < x0) x0 = xx; if (yy < y0) y0 = yy; if (xx > x1) x1 = xx; if (yy > y1) y1 = yy
      }
      if (!best || n < best.n) best = { n, sx, sy, where: n ? [x0, y0, x1, y1] : null }
    }
    return { same: best.n === 0, pixels: best.n, share: best.n / (w * h), offset: [best.sx, best.sy], where: best.where && best.where.map(v => Math.round(v / dpr)), area: [x, y, w, h], sizes: [A.width, A.height, B.width, B.height] }
  }, [url(fileA), url(fileB), rect, dpr, tol, shift])
  await ctx.close()
  return r
}

const browsers = {}
try {
  for (const [key, sz, name, COL] of JOBS) {
    if (ONLY.length && !ONLY.includes(`${key}-${sz}`) && !ONLY.includes(key)) continue
    const desk = sz === 'd'
    const eng = desk ? 'chromium' : 'webkit'
    browsers[eng] ||= await (desk ? chromium.launch(LAUNCH) : webkit.launch())
    const ctx = await browsers[eng].newContext(SIZE[sz])
    const page = await ctx.newPage()
    page.on('pageerror', e => console.log(`PAGEERROR ${name}: ${String(e).slice(0, 200)}`))
    try {
      const why = await displayWorld(page, { origin: ORIGIN, phone: !desk })
      if (why) throw new Error(why)
      /* his bell as the drawing painted it (draw-r5b-display.mjs: boxes and Show buttons in the colours). ADAPTATION 2:
         today's lines, not the drawing's cloned ones */
      await tapAt(page, desk, BELL)
      if (!(await page.locator(LIST).count())) await tapAt(page, desk, BELL)
      const bellHtml = await page.evaluate(({ L, COL }) => {
        const list = document.querySelector(L); if (!list) return null
        const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',')
        const paint = (b, c) => Object.assign(b.style, { color: c, borderColor: `rgba(${hex(c)},.6)`, background: `rgba(${hex(c)},.16)` })
        for (const x of list.querySelectorAll('.bl-sqn')) { const c = COL[x.textContent.trim()]; if (c) paint(x, c) }
        for (const b of list.querySelectorAll('[data-testid="bell-show"] button')) { const c = COL[b.textContent.trim()]; if (c) paint(b, c) }
        return list.outerHTML
      }, { L: LIST, COL })
      if (!bellHtml) throw new Error('the bell list did not open')
      await page.keyboard.press('Escape'); await wait(300)
      if (await page.locator(LIST).count()) await tapAt(page, desk, BELL)
      /* the drawing's usersTab (n175/p6-lib.mjs): Admin, back out of a drilled page on a phone, then Users */
      if (await page.evaluate(() => window.CURPAGE) !== 'admin') {
        if (desk) await page.click('#topnav a[data-page="admin"]')
        else { await page.tap('#burger'); await wait(600); await page.tap('#drawerNav a[data-page="admin"]') }
        await page.waitForFunction(() => window.CURPAGE === 'admin')
      }
      if (await page.locator('.adm-back').filter({ visible: true }).count()) { const b = page.locator('.adm-back').filter({ visible: true }).first(); if (desk) await b.click(); else await b.tap(); await wait(500) }
      const users = page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: /^Users/ }).first()
      if (desk) await users.click(); else await users.tap()
      await wait(1100)
      /* ADAPTATION 1: today's built "Display" entry out of the rail, so the recipe's clone is of "Data", as drawn */
      /* …and nothing else in today's rail left lit (the Users entry's own card and its People line, built after the
         drawing, light while Users is open; the recipe un-lights only the entries' buttons): only the recipe's Display
         is lit, as drawn */
      await page.evaluate(() => {
        for (const c of document.querySelectorAll('#page-admin .adm-rail .adm-cat')) if (c.querySelector('.adm-cat-l')?.textContent.trim() === 'Display') (c.closest('.adm-catcard') && c.closest('.adm-catcard') !== c.closest('.adm-rail') ? c.closest('.adm-catcard') : c).remove()
        for (const e of document.querySelectorAll('#page-admin .adm-rail .on')) e.classList.remove('on')
      })
      /* THE PAGE — draw-r5b-display.mjs's page-building step, copied whole */
      const r = await page.evaluate(({ T, COL, bellHtml, hues, desk }) => {
        const rail = document.querySelector('#page-admin .adm-rail'), cats = [...rail.querySelectorAll('.adm-cat')]
        cats.forEach(c => { c.classList.remove('on'); c.removeAttribute('aria-current') })
        const d = cats[cats.length - 1].cloneNode(true); d.classList.add('on'); d.setAttribute('aria-current', 'page'); d.id = 'r5bCat'
        d.querySelector('.adm-cat-l').textContent = T.tab; d.querySelector('.adm-cat-s').textContent = T.head
        d.querySelector('.adm-cat-ic').innerHTML = '<svg class="btnglyph" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><circle cx="8.5" cy="10" r="1.3"></circle><circle cx="12" cy="7.5" r="1.3"></circle><circle cx="15.5" cy="10" r="1.3"></circle><path d="M12 21a2.5 2.5 0 0 1 0-5h2.5"></path></svg>'
        cats[cats.length - 1].after(d)
        document.querySelector('#page-admin .adm-pane-head h3').textContent = T.tab
        const bodyEl = document.querySelector('#page-admin .adm-pane-body')
        bodyEl.querySelectorAll('.adm-panel').forEach(p => p.classList.remove('on'))
        const sec = document.createElement('section'); sec.className = 'adm-panel on'; sec.id = 'r5bDisplay'; bodyEl.prepend(sec)
        const rootCs = getComputedStyle(document.documentElement), v = n => rootCs.getPropertyValue(n).trim()
        const edge = getComputedStyle(document.querySelector('#page-admin .adm-sep')).borderTopColor
        const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',')
        const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
        const grid = el('div'); grid.id = 'r5bGrid'; Object.assign(grid.style, desk ? { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: '28px', alignItems: 'start' } : { display: 'block' })
        const left = el('div'); grid.appendChild(left)
        left.appendChild(el('h4', 'adm-sub', T.head)); const q = el('p', 'adm-note', T.quiet); q.style.marginBottom = '12px'; left.appendChild(q)
        const strip = (bg, at, fill, id) => { const w = el('div'); w.id = id; Object.assign(w.style, { position: 'relative', height: '14px', borderRadius: '7px', background: bg, margin: '6px 9px 14px' })
          const h = el('div'); Object.assign(h.style, { position: 'absolute', top: '50%', left: (at * 100) + '%', width: '20px', height: '20px', marginLeft: '-10px', marginTop: '-10px', borderRadius: '50%', border: '2px solid #fff', background: fill, boxShadow: '0 1px 4px rgba(0,0,0,.6)', boxSizing: 'border-box' }); w.appendChild(h); return w }
        for (const n of ['142', '149', '150']) {
          const c = COL[n]
          const row = el('div'); row.dataset.r5bRow = n
          const top = el('div'); Object.assign(top.style, { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0' })
          const b = el('span', 'bl-sqn', n); Object.assign(b.style, { marginLeft: '0', color: c, borderColor: `rgba(${hex(c)},.6)`, background: `rgba(${hex(c)},.16)` })
          const sw = el('span'); Object.assign(sw.style, { width: '22px', height: '22px', borderRadius: '50%', background: c, display: 'inline-block', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.18)' })
          top.append(b, sw); row.appendChild(top)
          if (n === '149') {
            Object.assign(row.style, { background: v('--panel-2') || 'rgba(255,255,255,.04)', borderRadius: '12px', padding: '0 14px 14px', margin: '0 -14px' })
            const f1 = el('div', 'mfield'); f1.appendChild(el('label', null, T.colour))
            f1.appendChild(strip('linear-gradient(90deg,#f00,#ff0 16.7%,#0f0 33.3%,#0ff 50%,#00f 66.7%,#f0f 83.3%,#f00)', hues[n] / 360, c, 'r5bHue'))
            const f2 = el('div', 'mfield'); f2.appendChild(el('label', null, T.bright))
            f2.appendChild(strip(`linear-gradient(90deg, hsl(${hues[n]} 55% 8%), ${c}, hsl(${hues[n]} 55% 92%))`, 0.5, c, 'r5bBright'))
            const acts = el('div', 'acc-acts'); const sv = el('button', 'abtn primary', T.save); sv.type = 'button'; const rs = el('button', 'abtn', T.reset); rs.type = 'button'; acts.append(sv, rs)
            row.append(f1, f2, acts)
          } else row.style.borderBottom = `1px solid ${edge}`
          left.appendChild(row)
        }
        const right = el('div'); right.id = 'r5bPreview'; if (!desk) right.style.marginTop = '22px'
        right.appendChild(el('h4', 'adm-sub', T.preview))
        const hh = document.createElement('div'); hh.innerHTML = bellHtml; const bl = hh.firstElementChild
        bl.removeAttribute('data-testid'); bl.id = 'r5bBell'
        Object.assign(bl.style, { position: 'static', inset: 'auto', left: 'auto', right: 'auto', top: 'auto', bottom: 'auto', transform: 'none', width: '100%', maxWidth: 'none', maxHeight: 'none', margin: '8px 0 0', zIndex: 'auto', animation: 'none', opacity: '1', visibility: 'visible' })
        right.appendChild(bl); grid.appendChild(right); sec.appendChild(grid)
        return {
          rail: [...rail.querySelectorAll('.adm-cat')].map(c => c.querySelector('.adm-cat-l').textContent + (c.classList.contains('on') ? ' (selected)' : '')),
          paneHead: document.querySelector('#page-admin .adm-pane-head h3').textContent,
          rows: ['142', '149', '150'].map(n => `${n} ${COL[n]}`),
        }
      }, { T: TEXT, COL, bellHtml, hues: Object.fromEntries(Object.entries(COL).map(([n, c]) => [n, hue(c)])), desk })
      console.log(`redraw ${name}:`, JSON.stringify(r))
      /* the drawing's picture (shotTall): the whole screen, then the crop of the rail and the pane to the preview's foot */
      await page.evaluate(() => scrollTo(0, 0)); if (desk) await page.mouse.move(1, 1).catch(() => {}); await wait(300)
      const box = sel => page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, sel)
      const pane = await box('#page-admin .adm-pane'), rail = await box('#page-admin .adm-rail')
      const pv = await page.evaluate(() => { const r = document.querySelector('#r5bPreview').getBoundingClientRect(), g = document.querySelector('#r5bGrid').getBoundingClientRect(); return { bottom: Math.max(r.bottom, g.bottom) } })
      const L = desk && rail ? Math.min(rail.x, pane.x) : pane.x, R = pane.x + pane.w, T = desk && rail ? Math.min(rail.y, pane.y) : pane.y
      await page.screenshot({ path: `${OUT}/${name}.png` })
      const pad = 14, clip = { x: Math.max(0, L - pad), y: Math.max(0, T - pad), width: R - L + 2 * pad, height: pv.bottom + 16 - T + 2 * pad }
      await page.screenshot({ path: `${OUT}/${name}-crop.png`, clip, fullPage: true })
      /* the colour column, compared with the approved crop: from the pane's top to the last row's foot, the pane's left
         to the column's right (its own width on a phone), in the crop's own frame */
      const col = await page.evaluate(() => { const l = document.querySelector('#r5bGrid > div').getBoundingClientRect(), last = document.querySelector('[data-r5b-row="150"]').getBoundingClientRect(), p = document.querySelector('#page-admin .adm-pane').getBoundingClientRect(); return { x: p.left, y: p.top, r: l.right + 14, b: last.bottom + 4 } })
      const rect = { x: col.x - clip.x, y: col.y - clip.y, w: col.r - col.x, h: col.b - col.y }
      const d = await regionDiff(browsers[eng], `${APPROVED}/${name}-crop.png`, `${OUT}/${name}-crop.png`, rect, 2)
      console.log(`redraw ${name}: the colour column against the approved ${name}-crop.png — ${d.same ? 'IDENTICAL' : 'DIFFERS: ' + (d.why || `${d.pixels} pixels (${(d.share * 100).toFixed(2)}%) in css ${JSON.stringify(d.where)} of the column`)}; the approved picture's column found at an offset of ${JSON.stringify(d.offset)} css px; crop ${JSON.stringify(clip)}; sizes ${JSON.stringify(d.sizes)}`)
    } finally { await ctx.close().catch(() => {}) }
  }
} finally { for (const b of Object.values(browsers)) await b.close().catch(() => {}) }
