// pc1-measure - U6 Pass C1's measures (3 Dec 26): the phone's row of jumps and its looks, the top row rebuilt on its
// children (decision 6 b), on the build of claude/msq-s2-u6-232 with Pass C1 built, served on 4756 (vite preview, the port
// checked free first, under the checks lock). The questions kit's staged world jump142 (Hunter, 142's admin, on his own
// 142: People 59, Outgoing 1, Incoming 1, "From other squadrons" 1) re-used as saved.
//   phone = his iPhone, WebKit 402x874 x3, touch;  se = the shortest phone, WebKit 375x667 x2, touch;
//   a page zoom Z drawn as the viewport divided by Z at Z times the density (Pass 0's way);
//   pc200 = his PC at 200%: Chromium STARTED at 1.25 x 2, its window 1536x730 / 2 = 768x365 CSS px (the phone's layout).
// No fixed waits: each step waits on what it measures (a selector, frames drawn, the row's look settled).
// node docs/mock/2026-12-03-msq-s2-u6-passC1/pc1-measure.mjs <phone|se|pc200> [zoom] [sweep]   (from raptor-port/)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const ORIGIN = 'http://localhost:4756'
const SIZE = process.argv[2] || 'phone', Z = +(process.argv[3] || 1), SWEEP = process.argv[4] === 'sweep'
const TAG = SIZE === 'pc200' ? 'pc200' : `${SIZE}-z${Math.round(Z * 100)}`
const DIM = { phone: [402, 874, 3], se: [375, 667, 2] }
mkdirSync(HERE, { recursive: true })
const facts = {}
const FACT = (k, v) => { facts[k] = v; console.log('FACT', k, JSON.stringify(v)) }

const br = SIZE === 'pc200'
  ? await chromium.launch({ args: ['--force-device-scale-factor=2.5', '--window-size=768,365'] })
  : await webkit.launch()
const state = JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8'))
const d = DIM[SIZE]
const ctx = await br.newContext({
  timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: state,
  ...(SIZE === 'pc200' ? { viewport: null }
    : { viewport: { width: Math.round(d[0] / Z), height: Math.round(d[1] / Z) }, deviceScaleFactor: d[2] * Z, isMobile: true, hasTouch: true }),
})
const page = await ctx.newPage()
const errs = []
page.on('pageerror', e => errs.push(String(e).slice(0, 200)))
page.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)) })
const ev = (f, a) => page.evaluate(f, a)
const frames = (n = 4) => ev(n => new Promise(r => { const f = k => (k ? requestAnimationFrame(() => f(k - 1)) : r()); f(n) }), n)
const touch = SIZE !== 'pc200'
const press = async sel => { const l = page.locator(sel).filter({ visible: true }).first(); if (touch) await l.tap(); else await l.click() }
const shot = async (name, sel = '#page-admin .adm-pane', below = '#accTop ~ :not(script)') => {
  const b = await ev(([s, n]) => {
    const p = document.querySelector(s).getBoundingClientRect()
    const nx = [...document.querySelectorAll(n)].find(e => e.getBoundingClientRect().height > 0)
    const foot = nx ? nx.getBoundingClientRect().bottom : p.top + 300
    return { x: p.left, y: Math.max(0, p.top), w: p.width, h: Math.min(innerHeight, foot + 10) - Math.max(0, p.top), vw: innerWidth }
  }, [sel, below])
  const x = Math.max(0, b.x - 6)
  await page.screenshot({ path: resolve(HERE, `${TAG}-${name}.png`), scale: 'device', clip: { x, y: b.y, width: Math.min(b.vw, b.x + b.w + 6) - x, height: b.h } })
}

await page.goto(ORIGIN + '/')
await page.waitForSelector('#luser')
await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
await page.click('#loginForm button[type=submit]')
await page.waitForSelector('#vWeek .day, #page-viewsched, #page-admin', { state: 'attached' })
await page.waitForFunction(() => [...document.querySelectorAll('#topnav a[data-page="admin"], #burger')].some(e => e.getBoundingClientRect().width > 0))
FACT('bundle', await ev(() => [...document.scripts].map(s => s.src).find(s => /index-/.test(s)) || ''))
FACT('window', await ev(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent.slice(0, 90) })))
async function toUsers() {
  if (await page.locator('#topnav a[data-page="admin"]').filter({ visible: true }).count()) await press('#topnav a[data-page="admin"]')
  else { await press('#burger'); await page.waitForSelector('#drawerNav a[data-page="admin"]', { state: 'visible' }); await press('#drawerNav a[data-page="admin"]') }
  await page.waitForSelector('#page-admin button.adm-cat', { state: 'visible' })
  if (!(await page.locator('#accTop .od-jumps').filter({ visible: true }).count()))
    await press('#page-admin button.adm-cat:has-text("Users")')
  await page.waitForSelector('#accTop .od-jumps [data-jump]', { state: 'visible' })
  await frames(6)
}
await toUsers()

/* THE FONT THE PAGE DREW (decision 5): the jump's own font set, measured on a canvas against Arial, Segoe UI, Helvetica
   and the monospace fallback — the set's width equal to one of them is the one drawn */
FACT('font', await ev(() => {
  const b = document.querySelector('#accTop .od-jumps [data-jump]'), s = getComputedStyle(b)
  const g = document.createElement('canvas').getContext('2d'), T = 'People Outgoing Incoming Others 0123456789'
  const wOf = fam => { g.font = `${s.fontWeight} ${s.fontSize} ${fam}`; return +g.measureText(T).width.toFixed(2) }
  const set = wOf(s.fontFamily)
  const cand = { Arial: wOf('Arial'), 'Segoe UI': wOf('"Segoe UI"'), Helvetica: wOf('Helvetica'), monospace: wOf('monospace'), 'Inter Tight': wOf('"Inter Tight"') }
  return { family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, set, cand, drawn: Object.entries(cand).filter(([, w]) => Math.abs(w - set) < 0.01).map(([k]) => k) }
}))

/* THE TOP ROW AND THE ROW OF JUMPS: every box, the gaps the brief names (8 under the search, 8 above the button, 18 to the
   first line, 10 to the Add form), the look, the counts shown, each jump's words against its box */
const read = () => ev(() => {
  const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: +b.top.toFixed(1), bottom: +b.bottom.toFixed(1), left: +b.left.toFixed(1), right: +b.right.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) } }
  const vis = e => e && e.getBoundingClientRect().height > 0
  const top = document.getElementById('accTop'), find = top.querySelector('.od-findrow'), row = top.querySelector('.od-jumps')
  const btn = document.getElementById('accAddOpen'), add = document.getElementById('accAddBlock')
  const next = [...document.querySelectorAll('#accTop ~ *')].find(vis)
  const jumps = [...row.querySelectorAll(':scope > [data-jump]')].map(b => {
    const w = b.querySelector('.od-jump-w'), n = b.querySelector('.od-jump-n')
    return { k: b.dataset.jump, ...r(b), words: w.textContent, count: vis(n) ? n.textContent : null, wordsFit: b.scrollWidth <= b.clientWidth + 1, lit: b.classList.contains('on'), off: b.classList.contains('off') }
  })
  const probe = [...row.querySelectorAll('[data-probe]')].map(c => { const n = c.querySelector('.od-jump-n'); const w = c.getBoundingClientRect().width; return { k: c.dataset.probe, full: +w.toFixed(2), bare: +(w - n.getBoundingClientRect().width - (parseFloat(getComputedStyle(c).columnGap) || 0)).toFixed(2) } })
  const foot = add ? null : btn
  return {
    accTop: r(top), accTopDisplay: getComputedStyle(top).display, find: r(find), row: r(row), look: row.dataset.look, btn: r(btn), add: r(add),
    next: next ? { id: next.id || next.className, ...r(next) } : null, jumps, probe,
    gapFindRow: +(row.getBoundingClientRect().top - find.getBoundingClientRect().bottom).toFixed(1),
    gapRowBtn: btn ? +(btn.getBoundingClientRect().top - row.getBoundingClientRect().bottom).toFixed(1) : null,
    gapFootFirst: foot && next ? +(next.getBoundingClientRect().top - foot.getBoundingClientRect().bottom).toFixed(1) : null,
    gapRowAdd: add ? +(add.getBoundingClientRect().top - row.getBoundingClientRect().bottom).toFixed(1) : null,
    pageWide: document.documentElement.scrollWidth > innerWidth + 1 ? document.documentElement.scrollWidth : 0,
    pane: r(document.querySelector('#page-admin .adm-pane')),
  }
})
const rest = await read()
FACT('rest', rest)
await shot('top')
/* the Add form open: the button gone, the jumps there, the form 10 under the row */
await press('#accAddOpen')
await page.waitForSelector('#accAddBlock', { state: 'visible' }); await frames(4)
FACT('add', await read())
await shot('top-add', '#page-admin .adm-pane', '#accAddBlock')
await press('#accAddCancel')
await page.waitForSelector('#accAddOpen', { state: 'visible' }); await frames(4)

/* ROUND EACH SWITCHING POINT (his iPhone's height, WebKit, zoom 1): the row's width set by the window's, a pixel each side
   of where each look gives way to the next, worked out from the widths the page itself measured — the look read back
   after each turn of the phone (a resize: the row's own watcher judges again); then turned on its side and back */
if (SWEEP) {
  const m = rest
  const off = (await ev(() => innerWidth)) - m.row.w
  const full = m.probe.map(p => p.full), bare = m.probe.map(p => p.bare), n = full.length, gaps = 6 * (n - 1)
  const sum = a => a.reduce((s, x) => s + x, 0)
  const edges = {
    'equal | words': Math.max(...full) * n + gaps,
    'words | bare': sum(full) + gaps,
    'bare | two': sum(bare) + gaps,
    'two | two-bare': Math.max(...full) * 2 + 6,
    'two-bare | one': Math.max(...bare) * 2 + 6,
  }
  const out = {}
  for (const [k, R] of Object.entries(edges)) {
    out[k] = { row: +R.toFixed(2) }
    for (const [side, rw] of [['at', Math.ceil(R)], ['1px under', Math.ceil(R) - 1]]) {
      await page.setViewportSize({ width: Math.round(rw + off), height: 874 })
      await frames(6)
      const g = await ev(() => { const row = document.querySelector('#accTop .od-jumps'); return { rowW: +row.getBoundingClientRect().width.toFixed(1), look: row.dataset.look, wide: document.documentElement.scrollWidth > innerWidth + 1 } })
      out[k][side] = g
    }
  }
  FACT('sweep', { off, full, bare, edges: out })
  /* turned on its side (874 x 402: the desktop's layout — the row gives way to the column's list) and back */
  await page.setViewportSize({ width: 874, height: 402 }); await frames(6)
  const side = await ev(() => ({ row: !!document.querySelector('#accTop .od-jumps'), list: !!document.querySelector('.adm-jumps') }))
  await page.setViewportSize({ width: 402, height: 874 }); await frames(6)
  if (!(await page.locator('#accTop .od-jumps').filter({ visible: true }).count())) await toUsers()
  FACT('turned', { side, back: await ev(() => document.querySelector('#accTop .od-jumps')?.dataset.look ?? null) })
  /* a count changed: the squadron picked from 142 (People 59) to 149, at a row width a pixel short of 142's by-words edge */
  const pre = Math.ceil(edges['equal | words']) - 1
  await page.setViewportSize({ width: Math.round(pre + off), height: 874 }); await frames(6)
  const before = await ev(() => ({ look: document.querySelector('#accTop .od-jumps').dataset.look, jumps: [...document.querySelectorAll('#accTop .od-jumps > [data-jump]')].map(b => b.textContent) }))
  await press('#burger'); await page.waitForSelector('#drawerSqnBtn, .sqm-row', { state: 'visible' })
  if (await page.locator('#drawerSqnBtn').filter({ visible: true }).count() && !(await page.locator('.sqm-row').filter({ visible: true }).count())) await press('#drawerSqnBtn')
  await page.locator('.sqm-row').filter({ visible: true }).filter({ has: page.locator('.sqm-num', { hasText: /^149$/ }) }).first().tap()
  await page.waitForFunction(() => /149/.test(document.querySelector('.drawer-sqn .mark, .topbar .mark')?.textContent || ''))
  if (await page.locator('#drawerNav').filter({ visible: true }).count()) { await page.keyboard.press('Escape'); await frames(4) }
  await frames(6)
  const after = await ev(() => ({ look: document.querySelector('#accTop .od-jumps')?.dataset.look ?? null, jumps: [...document.querySelectorAll('#accTop .od-jumps > [data-jump]')].map(b => b.textContent) }))
  FACT('countChange', { rowW: pre, before, after })
  await shot('sqn149')
}
FACT('errs', errs)
writeFileSync(resolve(HERE, `${TAG}-facts.json`), JSON.stringify(facts, null, 1))
await br.close()
