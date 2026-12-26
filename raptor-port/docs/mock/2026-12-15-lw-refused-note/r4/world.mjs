// c379-lib v1 (copy of chat 361 r3-lib) — chat 360's drawing of [DRAFT-COUNT-HANDOVER]: the build served inside the test browser (walk-scripts §8),
// helpers taken from chat 345's walkers (c345-serve, w2-lib, w4-lib). Run from a raptor-port folder (playwright found there).
import { createRequire } from 'node:module'
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, extname } from 'node:path'
const require = createRequire('D:/raptor-work/chats/Raptor/dazzling-thompson-eff239/raptor-port/package.json')
export const { chromium, webkit } = require('playwright')
export const BUILD = process.env.C379_BUILD || 'D:/raptor-work/379/build-3260c6e'
export const ORIGIN = 'http://localhost:' + (process.env.C379_PORT || '4379')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' }
console.log('c379-lib v1 (copy of chat 361 r3-lib) build', BUILD)

export async function newWorld(browser, { phone = false, storageState, scale } = {}) {
  const context = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: scale || 3, isMobile: true, hasTouch: true, storageState }
    : { viewport: { width: 1229, height: 584 }, deviceScaleFactor: scale || 2.5, storageState })   // his PC 1536 x 730 at 125%, pictured sharp (2x of 1.25)
  await context.route(ORIGIN + '/**', async route => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname)
    let f = join(BUILD, p)
    if (p === '/' || !existsSync(f) || !extname(p)) f = join(BUILD, 'index.html')
    await route.fulfill({ status: 200, body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' })
  })
  const page = await context.newPage()
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
  page.on('pageerror', e => errors.push('pageerror: ' + e.message))
  page.on('dialog', d => { errors.push('dialog: ' + d.message()); d.dismiss().catch(() => {}) })
  return { context, page, errors }
}
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const T = id => `[data-testid="${id}"]`
export const AP = T('approvals-page')

export async function gridTo(P, who, date) {
  const r = await P.evaluate(({ who, date }) => {
    const cell = document.querySelector(`[data-testid="cell-${who}-${date}"]`)
    if (!cell) return 'no cell'
    let sc = cell.parentElement
    while (sc && sc !== document.body) {
      const cs = getComputedStyle(sc)
      if (sc.scrollWidth > sc.clientWidth + 4 && /(auto|scroll)/.test(cs.overflowX)) break
      sc = sc.parentElement
    }
    if (!sc || sc === document.body) return 'no scroller'
    const row = cell.parentElement
    /* THE PHONE: its grid is drawn zoomed (0.8) with a frozen band of names laid over it, so boxes cannot be compared —
       the scroll is set from the table's own measures instead: the target day's distance from the row's first day,
       scaled by the zoom */
    const zoom = parseFloat(getComputedStyle(row.closest('table')).zoom) || 1
    if (zoom !== 1) {
      const first = [...row.children].find(c => (c.dataset.testid || '').startsWith('cell-'))
      const was0 = sc.style.scrollBehavior
      sc.style.scrollBehavior = 'auto'
      // (measured on the picture: at that scroll the frozen names cover half of the target day, so half a day less)
      sc.scrollLeft = (cell.offsetLeft - first.offsetLeft - cell.offsetWidth / 2) * zoom
      sc.style.scrollBehavior = was0
      return { zoom, scrollLeft: sc.scrollLeft }
    }
    // the names part of the row: its cells that are not day cells (the name, the balance)
    const kids = [...row.children]
    const firstDay = kids.findIndex(c => (c.dataset.testid || '').startsWith('cell-'))
    const names = kids.slice(0, firstDay).filter(c => c.getBoundingClientRect().width > 0)
    const nameRight = () => names.length ? Math.max(...names.map(c => c.getBoundingClientRect().right)) : sc.getBoundingClientRect().left
    // (the phone's grid is drawn zoomed, so a box's place and the scroll are not in the same units: move, measure, correct)
    // (a smooth scroll would read back the old place at once: the picture scripts move it at once — the page's own
    // setting put back after)
    const was = sc.style.scrollBehavior
    sc.style.scrollBehavior = 'auto'
    let ratio = 1
    for (let i = 0; i < 6; i++) {
      const d = cell.getBoundingClientRect().left - nameRight()
      if (Math.abs(d) < 1.5) break
      const before = sc.scrollLeft
      sc.scrollLeft = before + d / ratio
      const moved = sc.scrollLeft - before
      const d2 = cell.getBoundingClientRect().left - nameRight()
      if (moved && Math.abs(d - d2) > 0.5) ratio = Math.max(0.2, Math.min(5, (d - d2) / moved))
    }
    sc.style.scrollBehavior = was
    return { nameRight: nameRight(), now: cell.getBoundingClientRect().left }
  }, { who, date })
  await sleep(250)
  return r
}

export const cellOf = (P, who, date) => P.evaluate(({ who, date }) => {
  const e = document.querySelector(`[data-testid="cell-${who}-${date}"]`)
  if (!e) return null
  return [...e.querySelectorAll('.c')].map(s => ({ text: s.innerText.trim(), cls: s.className }))
}, { who, date })

/* the grid's Manning rows folded by its own button, so the dates sit right over the people */
export async function foldManning(P) {
  const btn = P.locator('button', { hasText: 'Manning' }).filter({ visible: true }).first()
  if (!(await btn.count())) return   // a member's grid has no Manning rows
  const was = await btn.getAttribute('aria-expanded').catch(() => null)
  if (was !== 'false') { await btn.click(); await sleep(400) }
}

