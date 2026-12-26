// The drawing check's shared parts (D1494, 29 Oct 26): serving a built folder inside the test browser, and the ONE
// measure both sides use — the drawing when its script takes its picture (record.mjs), the build when the check
// reaches the same screen (check.mjs). One measure for both, so a difference is the screen's, never the ruler's.
import { createRequire } from 'node:module'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, extname, resolve } from 'node:path'

const require = createRequire(new URL('../../package.json', import.meta.url))
// WebKit too: a drawing taken in WebKit (his iPhone's engine) is measured in WebKit, never compared across engines
export const { chromium, webkit } = require('@playwright/test')
// the repo's own browser fallback (playwright.config.ts): a fixed browser only where the container has one
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium'
export const LAUNCH = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }

// Serve a built folder (`dist`) at an origin from inside the browser, `index.html` as the fallback — no second server
// holds a port (walk-scripts.md §8). The app's test hooks answer only on localhost, so the origin is a localhost one.
export async function serveDist(ctx, origin, dist) {
  const root = resolve(dist)
  if (!existsSync(join(root, 'index.html'))) throw new Error('no built index.html in ' + root)
  await ctx.route(origin.replace(/\/$/, '') + '/**', route => {
    const u = new URL(route.request().url())
    let f = join(root, decodeURIComponent(u.pathname))
    if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) f = join(root, 'index.html')
    return route.fulfill({ status: 200, body: readFileSync(f), headers: { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' } })
  })
}

// Lay a saved world (a storage file's localStorage, re-pointed to `origin`) into every page of a context before the app's
// first script, once a page. NEVER `newContext({ storageState })` with an origin served by serveDist: in Playwright's
// WebKit the FIRST context of a freshly launched browser got only the first 283–294 of 422 keys of U6's jump142 world — on a
// blank page too, so before any app script — and later contexts all of them (S2's step U6, Pass C2, 3 Dec 26: the page
// drew "People 40", or no Outgoing, at whichever size ran first). Chromium, and a real server, laid them whole. The
// drawing check's own specs lay their worlds this way already (msq-s2-u4.mjs reachWith). Returns the keys' count.
export async function layWorld(ctx, state, origin) {
  const items = JSON.parse(JSON.stringify(state).replace(/http:\/\/localhost:\d+/g, origin)).origins.find(o => o.origin === origin)?.localStorage
  if (!items) throw new Error('layWorld: no world for ' + origin)
  await ctx.addInitScript(items => {
    if (sessionStorage.getItem('laid-world')) return
    localStorage.clear(); for (const { name, value } of items) localStorage.setItem(name, value)
    sessionStorage.setItem('laid-world', '1')
  }, items)
  return items.length
}

// How far two pictures differ: the share of pixels whose colour differs by more than `tol` in any channel, and the box
// that holds them. Read in a blank page's canvas, so no picture library is needed. Proves a replayed drawing is the
// approved picture (a replay that drew something else would measure the wrong drawing with no error).
export async function pictureDiff(browser, fileA, fileB, tol = 24) {
  const ctx = await browser.newContext(), page = await ctx.newPage()
  const url = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
  const r = await page.evaluate(async ([a, b, tol]) => {
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
    const [A, B] = await Promise.all([load(a), load(b)])
    if (A.width !== B.width || A.height !== B.height) return { same: false, why: `sizes differ: ${A.width}×${A.height} and ${B.width}×${B.height}` }
    const px = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, c.width, c.height).data }
    const da = px(A), db = px(B); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1
    for (let i = 0; i < da.length; i += 4) {
      if (Math.abs(da[i] - db[i]) > tol || Math.abs(da[i + 1] - db[i + 1]) > tol || Math.abs(da[i + 2] - db[i + 2]) > tol) {
        n++; const p = i / 4, x = p % A.width, y = (p / A.width) | 0
        if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y
      }
    }
    return { same: n === 0, share: n / (A.width * A.height), pixels: n, where: n ? [x0, y0, x1, y1] : null, size: [A.width, A.height] }
  }, [url(fileA), url(fileB), tol])
  await ctx.close()
  return r
}

// ---------------------------------------------------------------- the measure (runs in the page)
// parts: [{ name, sel, nth }] — `sel` a CSS selector, `nth` which VISIBLE match (a box wider than zero; the app keeps
// hidden copies). For each: its box, the box of the words it draws (the parts with a width, never innerText —
// walk-scripts.md §4), its words, and the look the eye compares: fill, edges, corners, text alignment, letters.
export function measureParts(parts) {
  const vis = e => { const r = e.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0 }
  const R = r => ({ x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 })
  // `box: 'children'` (S2's step U6, Pass C1): a part that is no box of its own (`display: contents` — on a phone the
  // Admin → Users top row) measured by its children's outer edge, read through any child that is itself no box; null
  // where nothing of it is drawn. A part that is a box measures as before.
  const kids = e => {
    if (getComputedStyle(e).display !== 'contents') { const r = e.getBoundingClientRect(); return vis(e) ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null }
    let u = null
    for (const c of e.children) { const k = kids(c); if (k) u = u ? { left: Math.min(u.left, k.left), top: Math.min(u.top, k.top), right: Math.max(u.right, k.right), bottom: Math.max(u.bottom, k.bottom) } : k }
    return u
  }
  const boxOf = (p, e) => { if (p.box !== 'children') return e.getBoundingClientRect(); const u = kids(e); return { left: u.left, top: u.top, width: u.right - u.left, height: u.bottom - u.top } }
  const out = {}
  for (const p of parts) {
    let all = []
    try { all = [...document.querySelectorAll(p.sel)].filter(p.box === 'children' ? e => !!kids(e) : vis) } catch (e) { out[p.name] = { found: false, why: 'bad selector: ' + e.message }; continue }
    const el = all[p.nth || 0]
    if (!el) { out[p.name] = { found: false, count: all.length, why: `no visible match (${all.length} visible) for ${p.sel}` }; continue }
    // the words drawn: every text node under it whose own element has a width, unioned
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    let t, ink = null; const words = []
    // THE WORDS AS THE BROWSER DRAWS THEM (`drawn`, 16 Dec 26 — chat 434, step 5's quiet line): `text` joins every text
    // node with a space, so React's `“{remarks}”` — three text nodes in one line of words — read "“ Wedding ”" where the
    // screen draws "“Wedding”". `drawn` joins two text nodes with NOTHING when they run on in the same line of words (the
    // same nearest box that is not `display: inline` — a flex item counts as its own box, as the browser blockifies it)
    // and nothing but hidden text lies between them; a space where a blank text node, or another box, stands between.
    // `text` is kept as it was, so a record made before `drawn` existed is still compared with the same ruler
    // (compare.mjs 'text').
    const runOf = n => { let e = n.parentElement; while (e && e !== el && getComputedStyle(e).display === 'inline') e = e.parentElement; return e }
    let drawn = '', lastRun = null, gap = false
    while ((t = tw.nextNode())) {
      if (!t.textContent.trim()) { if (t.parentElement && vis(t.parentElement)) gap = true; continue }
      const pe = t.parentElement; if (!pe || !vis(pe)) continue
      // a drawing's own tag (scripts/handpass/drawmark.mjs) is the drawing's pointer, never the part's words (742)
      if (pe.closest('[data-drawmark-tag]')) continue
      const pr = pe.getBoundingClientRect(); if (pr.width <= 1) continue
      const run = runOf(t)
      drawn += (lastRun && (gap || run !== lastRun) ? ' ' : '') + t.textContent
      lastRun = run; gap = false
      const rg = document.createRange(); rg.selectNodeContents(t)
      for (const r of rg.getClientRects()) {
        if (r.width <= 0) continue
        ink = ink ? { l: Math.min(ink.l, r.left), t: Math.min(ink.t, r.top), r: Math.max(ink.r, r.right), b: Math.max(ink.b, r.bottom) } : { l: r.left, t: r.top, r: r.right, b: r.bottom }
      }
      words.push(t.textContent.replace(/\s+/g, ' ').trim())
    }
    const s = getComputedStyle(el)
    // a typed box's words are drawn from its value, which no text node holds: their place is worked out from the box,
    // its padding and edge, its letters' measured width and its setting (left, centre, right)
    if (!ink && /^(INPUT|TEXTAREA)$/.test(el.tagName) && el.value) {
      const cv = measureParts.cv || (measureParts.cv = document.createElement('canvas')), g = cv.getContext('2d')
      g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`
      const tw = g.measureText(el.value).width, r = el.getBoundingClientRect()
      const L = r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft), Rr = r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight)
      const al = s.textAlign
      const x = /right|end/.test(al) ? Rr - tw : /center/.test(al) ? (L + Rr - tw) / 2 : L
      const fs = parseFloat(s.fontSize)
      ink = { l: x, r: x + tw, t: r.top + (r.height - fs * 1.2) / 2, b: r.top + (r.height + fs * 1.2) / 2 }
    }
    const sides = ['Top', 'Right', 'Bottom', 'Left']
    out[p.name] = {
      found: true, count: all.length,
      box: R(boxOf(p, el)),
      ink: ink ? R({ left: ink.l, top: ink.t, width: ink.r - ink.l, height: ink.b - ink.t }) : null,
      // a typed box's words stand in its value, which no text node holds (walk-scripts.md §4)
      text: (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) ? (el.tagName === 'SELECT' ? el.selectedOptions[0]?.textContent || '' : el.value) + ' ' : '') + words.join(' ').replace(/\s+/g, ' ').trim(),
      drawn: ((/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) ? (el.tagName === 'SELECT' ? el.selectedOptions[0]?.textContent || '' : el.value) + ' ' : '') + drawn).replace(/\s+/g, ' ').trim(),
      typed: /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName),
      // whether the drawing marked this part with the helper's ring (scripts/handpass/drawmark.mjs): only then is a
      // shadow or edge in the marker colour the drawing's pointer, not its design (compare.mjs, the fix round of 14 Nov
      // 26). The part's own ring only — a ring on what holds it puts no pink on this part's edge or shadow
      marked: el.hasAttribute('data-drawmark-ring'),
      look: {
        fill: s.backgroundColor, image: s.backgroundImage === 'none' ? '' : s.backgroundImage.slice(0, 120),
        edge: sides.map(k => `${parseFloat(s['border' + k + 'Width']) || 0}px ${s['border' + k + 'Style']} ${s['border' + k + 'Color']}`),
        corners: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius],
        shadow: s.boxShadow, color: s.color, align: s.textAlign, justify: s.justifyContent,
        font: `${s.fontWeight} ${s.fontSize}`, spacing: s.letterSpacing,
      },
      tag: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 4).join('.') : ''),
    }
  }
  return { viewport: { w: innerWidth, h: innerHeight }, dpr: devicePixelRatio, scroll: { x: scrollX, y: scrollY }, parts: out }
}
