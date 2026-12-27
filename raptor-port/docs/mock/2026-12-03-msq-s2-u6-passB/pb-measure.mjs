// pb-measure - U6 Pass B's measures (3 Dec 26), on the build of claude/msq-s2-u6-232 with Pass B built, served on 4756
// (vite preview, the port checked free first, under the checks lock). The questions kit's staged world jump142 (Hunter,
// 142's admin, on his own 142: People 59, Outgoing 1, Incoming 1, "From other squadrons" 1) re-used as saved.
//   size desk = his PC: Chromium STARTED at 1.25 (--force-device-scale-factor, no viewport emulation), its window
//        1536x730 CSS px; P_DZ=1.5 his PC zoomed to 150% (the sweep's deskin way);
//   size side = a phone on its side: WebKit 874x402 x3, touch (the desktop's layout).
// No fixed waits: each step waits on what it measures (a selector, a class, the page at rest - its scroll unchanged over
// ten frames).
// node docs/mock/2026-12-03-msq-s2-u6-passB/pb-measure.mjs [desk|side]   (from raptor-port/)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const ORIGIN = 'http://localhost:4756'
const SIZE = process.argv[2] || 'desk'
const DZ = +process.env.P_DZ || 1
const TAG = SIZE === 'desk' ? (DZ === 1 ? 'd' : `dz${DZ}`) : 's'
const OUT = HERE
mkdirSync(OUT, { recursive: true })
const facts = {}
const FACT = (k, v) => { facts[k] = v; console.log('FACT', k, JSON.stringify(v)) }

const br = SIZE === 'desk'
  ? await chromium.launch({ args: [`--force-device-scale-factor=${1.25 * DZ}`, `--window-size=${Math.round(1536 / DZ)},${Math.round(730 / DZ)}`] })
  : await webkit.launch()
const state = JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8'))
const ctx = await br.newContext({
  timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: state,
  ...(SIZE === 'desk' ? { viewport: null } : { viewport: { width: 874, height: 402 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }),
})
const page = await ctx.newPage()
const errs = []
page.on('pageerror', e => errs.push(String(e).slice(0, 200)))
page.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)) })
const ev = (f, a) => page.evaluate(f, a)
/* the page at rest: its scroll the same over ten frames running */
const atRest = () => page.waitForFunction(() => new Promise(res => {
  let last = scrollY, n = 0
  const f = () => { if (scrollY === last) { if (++n >= 10) return res(true) } else { last = scrollY; n = 0 } requestAnimationFrame(f) }
  requestAnimationFrame(f)
}), null, { timeout: 8000 })
const shot = async (name, sel = null, pad = 8) => {
  const opt = { path: resolve(OUT, `${TAG}-${name}.png`), scale: 'device' }
  if (sel) {
    const b = await ev(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, sel)
    const vw = await ev(() => innerWidth), vh = await ev(() => innerHeight)
    const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad)
    opt.clip = { x, y, width: Math.min(vw, b.x + b.w + pad) - x, height: Math.min(vh, b.y + b.h + pad) - y }
  }
  await page.screenshot(opt)
}
const press = async sel => { const l = page.locator(sel).filter({ visible: true }).first(); if (SIZE === 'desk') await l.click(); else await l.tap() }

await page.goto(ORIGIN + '/')
await page.waitForSelector('#luser')
await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
await page.click('#loginForm button[type=submit]')
await page.waitForSelector('#vWeek .day, #page-viewsched, #page-admin', { state: 'attached' })
await page.waitForFunction(() => [...document.querySelectorAll('#topnav a[data-page="admin"], #burger')].some(e => e.getBoundingClientRect().width > 0))
FACT('bundle', await ev(() => [...document.scripts].map(s => s.src).find(s => /index-/.test(s)) || ''))
FACT('window', await ev(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, bar: getComputedStyle(document.documentElement).getPropertyValue('--topbar-h') })))
if (await page.locator('#topnav a[data-page="admin"]').filter({ visible: true }).count()) await press('#topnav a[data-page="admin"]')
else { await press('#burger'); await page.waitForSelector('#drawerNav a[data-page="admin"]', { state: 'visible' }); await press('#drawerNav a[data-page="admin"]') }
await page.waitForSelector('#page-admin .adm-jumps [data-jump]')
await atRest()

/* 1. the column at rest on Users: the card, the list's lines against the card, the column against its room */
const col = () => ev(() => {
  const r = e => { const b = e.getBoundingClientRect(); return { top: +b.top.toFixed(1), left: +b.left.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) } }
  const rail = document.querySelector('#page-admin .adm-rail'), card = document.querySelector('.adm-catcard'), btn = card.querySelector('.adm-cat')
  const ic = btn.querySelector('.adm-cat-ic'), words = btn.querySelector('.adm-cat-l')
  const lines = [...document.querySelectorAll('.adm-jumps [data-jump]')]
  const cs = getComputedStyle(rail)
  return {
    rail: r(rail), railMax: cs.maxHeight, railScrolls: rail.scrollHeight > rail.clientHeight + 1, h2: r(rail.querySelector('h2')), card: r(card), btn: r(btn), icon: r(ic),
    lines: lines.map(l => ({ k: l.dataset.jump, ...r(l), wordsLeft: +l.querySelector('.adm-jump-w').getBoundingClientRect().left.toFixed(1), countRight: +l.querySelector('.adm-jump-n').getBoundingClientRect().right.toFixed(1), lit: l.getAttribute('aria-current') })),
    usersWordsLeft: +words.getBoundingClientRect().left.toFixed(1),
    entries: [...document.querySelectorAll('#page-admin .adm-cat')].map(b => ({ t: b.querySelector('.adm-cat-l').firstChild.textContent, ...r(b) })),
    cardBg: getComputedStyle(card).backgroundColor, btnBg: getComputedStyle(btn).backgroundColor, cardEdge: getComputedStyle(card).borderLeftColor,
  }
})
const c0 = await col()
FACT('col.users.rest', c0)
await shot('col-users', '#page-admin .adm-rail')

/* 2. the top row at rest: its box, the first line under it, no hairline */
const top = () => ev(() => {
  const t = document.getElementById('accTop'), b = t.getBoundingClientRect()
  const next = t.nextElementSibling, nb = next.getBoundingClientRect()
  const after = getComputedStyle(t, '::after'), before = getComputedStyle(t, '::before')
  return { top: +b.top.toFixed(1), h: +b.height.toFixed(1), stuck: t.hasAttribute('data-stuck'), next: next.id || next.className, gapUnder: +(nb.top - b.bottom).toFixed(1), hairline: after.content !== 'none' ? after.height : 'none', fill: before.backgroundColor, scrollY, pad: getComputedStyle(document.documentElement).scrollPaddingTop }
})
FACT('top.rest', await top())
await shot('top-rest', '#page-admin .adm-pane')

/* 3. halfway down: the row stuck, the band, the strip between the bar and the band's foot holding nothing of the list */
const strip = () => ev(() => {
  const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h'))
  const pane = document.querySelector('#page-admin .adm-pane').getBoundingClientRect()
  const t = document.getElementById('accTop'), tb = t.getBoundingClientRect()
  const foot = tb.bottom + 13
  const seen = []
  for (let y = Math.ceil(bar) + 0.5; y < foot; y += 2) for (const x of [pane.left + 4, pane.left + pane.width / 2, pane.right - 4]) {
    const e = document.elementFromPoint(x, y)
    if (e && e.closest('.acc-row, .od-head, .od-grp, #accWaitHead, .adm-sep, .od-list')) seen.push({ x: Math.round(x), y: +y.toFixed(1), what: e.className || e.tagName })
  }
  return { bar, rowTop: +tb.top.toFixed(1), bandTop: +(tb.top - 16).toFixed(1), bandFoot: +(tb.bottom + 13).toFixed(1), band: +(tb.bottom + 13 - bar).toFixed(1), stuck: t.hasAttribute('data-stuck'), hairline: getComputedStyle(t, '::after').height, leaks: seen }
})
await ev(() => window.scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) / 2)))
await atRest()
await page.waitForFunction(() => document.getElementById('accTop').hasAttribute('data-stuck'), null, { timeout: 4000 }).catch(() => {})
FACT('top.mid', await strip())
FACT('col.mid', (await col()).rail)
await shot('mid')
/* the page's end: the column still in reach, the row still stuck */
await ev(() => window.scrollTo(0, document.documentElement.scrollHeight))
await atRest()
FACT('top.end', await strip())
FACT('col.end', (await col()).rail)
await shot('end')
/* back to the top: the hairline gone, the row where it rests */
await ev(() => window.scrollTo(0, 0))
await atRest()
await page.waitForFunction(() => !document.getElementById('accTop').hasAttribute('data-stuck'), null, { timeout: 4000 }).catch(() => {})
FACT('top.back', await top())

/* 4. the run: "Incoming" pressed at the top — the time to rest, where its heading stops against the line, the lit jump,
   the white; then "From other squadrons"; then "People" from the end */
const heads = () => ev(() => Object.fromEntries(['accPeopleHead', 'accOutHead', 'accInHead', 'accOtherHead'].map(id => [id, +(document.getElementById(id)?.getBoundingClientRect().top ?? NaN).toFixed(1)])))
const runTo = async (k, name) => {
  /* the run's own time, in the page: from the press to its last scroll event, and its frames (scroll events) */
  await ev(() => { window.__run = { t0: 0, last: 0, n: 0 }; document.addEventListener('click', () => { window.__run.t0 = performance.now() }, { once: true, capture: true }); if (!window.__runL) { window.__runL = true; addEventListener('scroll', () => { window.__run.last = performance.now(); window.__run.n++ }) } })
  await press(`.adm-jumps [data-jump="${k}"]`)
  await shot(`run-${name}-press`, '#page-admin .adm-rail')
  const litAtPress = await ev(() => [...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.dataset.jump))
  await atRest()
  const ms = await ev(() => ({ ms: Math.round(window.__run.last ? window.__run.last - window.__run.t0 : 0), scrolls: window.__run.n }))
  await page.waitForSelector('[data-jumpwhite="on"]', { timeout: 3000 }).catch(() => {})
  const white = await ev(() => [...document.querySelectorAll('[data-jumpwhite]')].map(e => `${e.id}:${e.dataset.jumpwhite}:${getComputedStyle(e).color}`))
  const line = await ev(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) + document.getElementById('accTop').getBoundingClientRect().height + 25 + 8)
  FACT(`run.${name}`, { msToRest: ms, litAtPress, lit: await ev(() => [...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.dataset.jump)), heads: await heads(), line, scrollY: await ev(() => scrollY), max: await ev(() => document.documentElement.scrollHeight - innerHeight), white })
  await shot(`run-${name}-reached`)
  await page.waitForFunction(() => !document.querySelector('[data-jumpwhite]'), null, { timeout: 4000 }).catch(() => {})
}
await runTo('people', 'people-top')
await runTo('incoming', 'incoming')
await runTo('others', 'others')
await runTo('people', 'people')
/* a jump reached in the middle of the page — open the Archived fold? no: the place rule read by a hand scroll (Q B) */
for (const f of [0.25, 0.5, 0.9, 0.97, 1]) {
  await ev(f => window.scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) * f)), f)
  await atRest()
  FACT(`place.${f}`, { y: await ev(() => scrollY), lit: await ev(() => [...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.dataset.jump)), heads: await heads() })
}
await shot('place-end', '#page-admin .adm-rail')

/* 5. "+ Add a person" pressed from halfway: the page brought to its top, the form under the row, the Callsign box in sight */
await ev(() => window.scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) / 2)))
await atRest()
await press('#accAddOpen')
await page.waitForSelector('#accAddBlock')
await atRest()
FACT('add.fromHalf', await ev(() => {
  const t = document.getElementById('accTop').getBoundingClientRect(), f = document.getElementById('accAddBlock').getBoundingClientRect(), cs = document.getElementById('accAddCs').getBoundingClientRect()
  return { scrollY, rowTop: +t.top.toFixed(1), rowFoot: +t.bottom.toFixed(1), formTop: +f.top.toFixed(1), csTop: +cs.top.toFixed(1), keys: document.activeElement?.id, stuck: document.getElementById('accTop').hasAttribute('data-stuck') }
}))
await shot('add-from-half')
await press('#accAddCancel')
await page.waitForFunction(() => !document.getElementById('accAddBlock'))

/* 6. another Admin page: the entries do not move, the list stands unlit; a jump there opens Users and runs */
await ev(() => window.scrollTo(0, 0)); await atRest()
const before = (await col()).entries
await press('#page-admin .adm-cat >> text=Squadrons')
await page.waitForSelector('#admSquadrons.on')
const sq = await col()
FACT('other.squadrons', { moved: sq.entries.map((e, i) => ({ t: e.t, dy: +(e.top - before[i].top).toFixed(1) })), lit: sq.lines.filter(l => l.lit).map(l => l.k), rail: sq.rail, cardBg: sq.cardBg })
await shot('col-squadrons', '#page-admin .adm-shell')
for (const cat of ['Squadron config', 'Data']) {
  await press(`#page-admin .adm-cat >> text=${cat}`)
  await page.waitForFunction(c => document.querySelector('.adm-pane-head h3').textContent.startsWith(c), cat)
  const o = await col()
  FACT(`other.${cat}`, { moved: o.entries.map((e, i) => ({ t: e.t, dy: +(e.top - before[i].top).toFixed(1) })), rail: o.rail, scrolls: o.railScrolls })
}
await press('.adm-jumps [data-jump="outgoing"]')
await page.waitForSelector('#admUsers.on')
await atRest()
FACT('other.jump', { open: await ev(() => document.querySelector('.adm-pane-head h3').textContent), lit: await ev(() => [...document.querySelectorAll('.adm-jumps [aria-current]')].map(b => b.dataset.jump)), heads: await heads(), scrollY: await ev(() => scrollY) })
await shot('other-jump-reached')

FACT('errors', errs)
writeFileSync(resolve(OUT, `${TAG}-facts.json`), JSON.stringify(facts, null, 1))
await ctx.close(); await br.close()
