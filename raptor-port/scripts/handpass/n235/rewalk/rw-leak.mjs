// pc2-leak - U6 Pass C2's own leak measures beside the sweep and the pinch (3 Dec 26): Admin → Users on 142, the questions
// kit's staged world jump142 (Hunter, 142's admin: People 59, Outgoing 1, Incoming 1, "From other squadrons" 1), on the
// build of claude/msq-s2-u6-232 with Pass C2 built (`dist`, served from inside the browser — no port). Three states:
//   rest   - at the page's top: the "‹ USERS" head whole and pressable, the fill stopping at its foot, no hairline;
//   mid    - scrolled mid-list: the pinned part stuck where it should be, the hairline shown, and a grid of points from the
//            top bar's foot down to the band's foot (the hairline included, the last point inside it), every one landing on the bar or the pinned
//            part (its fill counts as the part) — never on anything of the list (D1518, D1519: the band the sweep's own
//            probe does not cover, between the bar and the part's box);
//   filter - the same with the Filter panel open: the panel within what he can see, scrolling inside itself, its last
//            tick and "Clear all" reached (R8; [MSQ-S2-FILTER-CLIPPED]); and opened at the page's top, then the page scrolled
//            until the rows stick.
// And the root's pad against the band (R5), the font the page drew. Sizes:
//   phone, phone150, phone200 - his iPhone, WebKit 402x874 x3, page-zoomed (the window / Z at Z times the density);
//   se, se150, se200          - the shortest phone, WebKit 375x667 x2, the same way;
//   pc, pc150, pc200          - his PC, Chromium STARTED at 1.25 (1536x730), 1.875 (1024x487), 2.5 (768x365: the phone's
//                               layout) — no emulation.
// No fixed waits: each step waits on what it measures (a selector, the scroll unchanged over ten frames, an attribute).
// node docs/mock/2026-12-03-msq-s2-u6-passC2/pc2-leak.mjs [size,...]     (from raptor-port/, under the checks lock)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
// rw-leak v1 — U6 re-walk, step 5: Pass C2's pc2-leak copied whole, only its paths changed: the build is the frozen build
// RW_DIST (D:/wt/u6-dist-04d3d97a1), the pictures and facts go to the re-walk's picture folder (leak/), the world the
// walkers' master jump142 (D:/wt/u6-worlds-c0e4c9cf6). Run from anywhere: node scripts/handpass/n235/rewalk/rw-leak.mjs
import { serveDist, layWorld, LAUNCH } from '../../../drawcheck/lib.mjs'
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const HERE = resolve(ROOT, 'docs/img/handpass/2026-12-03-msq-s2-u6/rewalk/leak')
const DIST = process.env.RW_DIST || 'D:/wt/u6-dist-04d3d97a1'
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const ORIGIN = 'http://localhost:4198'
const SIZES = {
  phone: { eng: 'webkit', w: 402, h: 874, d: 3, z: 1 }, phone150: { eng: 'webkit', w: 402, h: 874, d: 3, z: 1.5 }, phone200: { eng: 'webkit', w: 402, h: 874, d: 3, z: 2 },
  se: { eng: 'webkit', w: 375, h: 667, d: 2, z: 1 }, se150: { eng: 'webkit', w: 375, h: 667, d: 2, z: 1.5 }, se200: { eng: 'webkit', w: 375, h: 667, d: 2, z: 2 },
  pc: { eng: 'chromium', w: 1536, h: 730, d: 1.25, z: 1 }, pc150: { eng: 'chromium', w: 1536, h: 730, d: 1.25, z: 1.5 }, pc200: { eng: 'chromium', w: 1536, h: 730, d: 1.25, z: 2 },
}
const ONLY = (process.argv[2] || Object.keys(SIZES).join(',')).split(',')
mkdirSync(HERE, { recursive: true })
const world = readFileSync('D:/wt/u6-worlds-c0e4c9cf6/jump142.json', 'utf8').replace(/http:\/\/localhost:\d+/g, ORIGIN)
const table = []

for (const name of ONLY) {
  const S = SIZES[name]
  const W = Math.round(S.w / S.z), H = Math.round(S.h / S.z), touch = S.eng === 'webkit'
  const br = touch ? await webkit.launch() : await chromium.launch({ ...LAUNCH, args: [`--force-device-scale-factor=${S.d * S.z}`, `--window-size=${W},${H}`] })
  const ctx = await br.newContext({
    timezoneId: 'Asia/Singapore', locale: 'en-GB',
    ...(touch ? { viewport: { width: W, height: H }, deviceScaleFactor: S.d * S.z, isMobile: true, hasTouch: true } : { viewport: null }),
  })
  /* the world laid in before the app's first script — never `storageState` (the first run's half-laid world: lib.mjs layWorld) */
  const laid = await layWorld(ctx, JSON.parse(world), ORIGIN)
  await serveDist(ctx, ORIGIN, DIST)
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)))
  const ev = (f, a) => page.evaluate(f, a)
  const frames = (n = 4) => ev(n => new Promise(r => { const f = k => (k ? requestAnimationFrame(() => f(k - 1)) : r()); f(n) }), n)
  const press = async sel => { const l = page.locator(sel).filter({ visible: true }).first(); if (touch) await l.tap(); else await l.click() }
  /* the scroll where it was put, unchanged over ten frames */
  const settle = () => page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }))
  const facts = { size: name }
  const F = (k, v) => { facts[k] = v; console.log(name, k, JSON.stringify(v)) }

  await page.goto(ORIGIN + '/')
  await page.waitForSelector('#luser')
  { const n = await ev(() => localStorage.length); if (n !== laid) throw new Error(`the world laid ${n} of ${laid} keys`) }
  await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
  /* signed in once the app's own page switch is wired (a press before the app is ready is sent again, never waited out) */
  const signedIn = () => page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin'), null, { timeout: 15000 }).then(() => true, () => false)
  await page.click('#loginForm button[type=submit]')
  if (!(await signedIn())) { await page.click('#loginForm button[type=submit]'); if (!(await signedIn())) throw new Error('not signed in') }
  await ev(() => window.go('admin'))
  await page.waitForFunction(() => window.CURPAGE === 'admin')
  await press('#page-admin button.adm-cat:has-text("Users")')
  await page.waitForSelector('#accFind', { state: 'visible' })
  await page.waitForFunction(() => (document.getElementById('accOtherHead')?.getBoundingClientRect().height || 0) > 0)
  await frames(6)
  F('window', await ev(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, phone: innerWidth < 821 })))
  /* the world as the page drew it: its headings, and the phone's row and look (so a half-laid world shows at once) */
  F('world', await ev(() => ({
    heads: [...document.querySelectorAll('#admUsers h4.adm-sub')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()),
    row: [...document.querySelectorAll('#accTop .od-jumps > [data-jump]')].map(b => b.textContent), look: document.querySelector('#accTop .od-jumps')?.dataset.look ?? null,
  })))
  F('font', await ev(() => {
    const b = document.querySelector('#accFind'), s = getComputedStyle(b)
    const g = document.createElement('canvas').getContext('2d'), T = 'People Outgoing Incoming Others 0123456789'
    const wOf = fam => { g.font = `${s.fontWeight} ${s.fontSize} ${fam}`; return +g.measureText(T).width.toFixed(2) }
    const set = wOf(s.fontFamily)
    const cand = { Arial: wOf('Arial'), 'Segoe UI': wOf('"Segoe UI"'), Helvetica: wOf('Helvetica'), monospace: wOf('monospace'), 'Inter Tight': wOf('"Inter Tight"') }
    return { family: s.fontFamily, set, drawn: Object.entries(cand).filter(([, w]) => Math.abs(w - set) < 0.01).map(([k]) => k) }
  }))

  /* everything measured in one go: the bar, the pinned part (the wrapper on a phone, the top row on a desktop), its band,
     the hairline, the root's pad, the head */
  const read = () => ev(() => {
    const phone = innerWidth < 821
    const bar = document.querySelector('#shell > .topbar').getBoundingClientRect()
    const P = phone ? document.querySelector('#accTop > .od-topwrap') : document.getElementById('accTop')
    const pr = P.getBoundingClientRect()
    const before = getComputedStyle(P, '::before'), after = getComputedStyle(P, '::after')
    const head = document.querySelector('#page-admin .adm-pane-head').getBoundingClientRect()
    const padCss = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const barVar = parseFloat(document.documentElement.style.getPropertyValue('--topbar-h')) || 0
    const r1 = v => Math.round(v * 10) / 10
    return {
      phone, y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight), barFoot: r1(bar.bottom), barVar,
      part: { top: r1(pr.top), bottom: r1(pr.bottom), h: r1(pr.height), left: r1(pr.left), right: r1(pr.right), position: getComputedStyle(P).position },
      partBelowBar: r1(pr.top - bar.bottom),
      fill: { top: r1(pr.top + parseFloat(before.top)), bottom: r1(pr.bottom - parseFloat(before.bottom)) },
      stuck: document.getElementById('accTop').hasAttribute('data-stuck'),
      hairline: after.content !== 'none' && after.content !== 'normal' ? { top: r1(pr.bottom - parseFloat(after.bottom) - parseFloat(after.height)), h: parseFloat(after.height) } : null,
      head: { top: r1(head.top), bottom: r1(head.bottom) },
      pad: r1(padCss), padRule: document.documentElement.style.getPropertyValue('scroll-padding-top'),
    }
  })
  /* the head whole and pressable at rest: a grid over it, every point the head's own; on a phone the back arrow's middle the
     arrow itself */
  const headWhole = () => ev(() => {
    const h = document.querySelector('#page-admin .adm-pane-head'), q = h.getBoundingClientRect()
    const bad = []
    for (const fy of [0.15, 0.5, 0.85]) for (const fx of [0.05, 0.3, 0.6, 0.95]) {
      const x = q.left + q.width * fx, y = q.top + q.height * fy, e = document.elementFromPoint(x, y)
      if (!e || !h.contains(e)) bad.push({ x: Math.round(x), y: Math.round(y), at: e ? (e.id || e.className || e.tagName).toString().slice(0, 40) : null })
    }
    const back = document.querySelector('#page-admin .adm-back'), b = back.getBoundingClientRect()
    const hit = b.width > 0 ? document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) : null
    return { bad, back: b.width > 0 ? !!hit && back.contains(hit) : 'not drawn (a desktop)' }
  })
  /* the band from the bar's foot to the band's foot (the hairline's foot): every point on the bar, the pinned part (its fill
     is its own), or outside the card — never anything of the list or the card's head */
  const band = foot => ev(foot => {
    const phone = innerWidth < 821
    const bar = document.querySelector('#shell > .topbar'), b = bar.getBoundingClientRect()
    const P = phone ? document.querySelector('#accTop > .od-topwrap') : document.getElementById('accTop')
    const pane = document.querySelector('#page-admin .adm-pane')
    const xs = [2, innerWidth * 0.06, innerWidth * 0.25, innerWidth * 0.5, innerWidth * 0.75, innerWidth * 0.94, innerWidth - 2]
    const bad = []; let n = 0
    for (let y = b.bottom + 0.4; y < foot; y += 1) for (const x of xs) {
      const e = document.elementFromPoint(x, y); n++
      if (!e || bar.contains(e) || P === e || P.contains(e)) continue
      /* outside the card (the page's own margin, where nothing of the list ever is) — or the card's own edge */
      if (!pane.contains(e) || e === pane) continue
      bad.push({ x: Math.round(x), y: Math.round(y * 10) / 10, at: (e.id || e.className || e.tagName).toString().slice(0, 48) })
    }
    return { points: n, bad: bad.slice(0, 10), nBad: bad.length }
  }, foot)
  const shot = async (tag, foot) => {
    const vw = await ev(() => innerWidth)
    await page.screenshot({ path: resolve(HERE, `${name}-${tag}.png`), scale: 'device', clip: { x: 0, y: 0, width: vw, height: Math.min(H, Math.round(foot)) } })
  }

  /* REST — the page's top */
  await ev(() => window.scrollTo(0, 0)); await settle()
  const rest = await read()
  F('rest', rest)
  F('rest-head', await headWhole())
  F('rest-fill-vs-head', { fillTop: rest.fill.top, headFoot: rest.head.bottom, over: Math.round((rest.head.bottom - rest.fill.top) * 10) / 10 })
  await shot('rest', rest.part.bottom + 70)

  /* MID — the list scrolled half-way: stuck, the hairline, the band */
  const half = Math.round(rest.max * 0.5)
  await ev(y => window.scrollTo(0, y), half); await settle()
  await page.waitForFunction(() => document.getElementById('accTop').hasAttribute('data-stuck'))
  await frames(2)
  const mid = await read()
  F('mid', mid)
  const bandFoot = mid.hairline ? mid.hairline.top + mid.hairline.h : mid.fill.bottom
  F('mid-band', { foot: bandFoot, height: Math.round((bandFoot - mid.barFoot) * 10) / 10, padLessBar: Math.round((mid.pad - mid.barVar) * 10) / 10 })
  F('mid-leak', await band(bandFoot))
  await shot('mid', bandFoot + 60)

  /* FILTER — open mid-list: within what he can see, scrolling inside itself, its foot reached */
  await press('#accFilter')
  await page.waitForSelector('#accFilterPanel', { state: 'visible' }); await frames(4)
  const filt = () => ev(() => {
    const p = document.getElementById('accFilterPanel'), q = p.getBoundingClientRect()
    const vv = window.visualViewport, foot = vv ? vv.offsetTop + vv.height : innerHeight
    const clear = document.getElementById('accFilterClear')
    const before = { top: Math.round(q.top * 10) / 10, bottom: Math.round(q.bottom * 10) / 10, h: Math.round(q.height * 10) / 10, scrolls: p.scrollHeight > p.clientHeight + 1, inner: p.scrollHeight, foot: Math.round(foot * 10) / 10, clearOff: Math.round((foot - q.bottom) * 10) / 10 }
    p.scrollTop = p.scrollHeight
    const c = clear.getBoundingClientRect(), last = [...p.querySelectorAll('[data-ftick]')].pop().getBoundingClientRect()
    const hit = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)
    const lastHit = document.elementFromPoint(last.left + last.width / 2, last.top + last.height / 2)
    const out = { ...before, clearReached: !!hit && clear.contains(hit), lastTickReached: !!lastHit && lastHit.matches('[data-ftick]'), clearBottom: Math.round(c.bottom * 10) / 10 }
    p.scrollTop = 0
    return out
  })
  F('filter-mid', await filt())
  F('filter-mid-leak', await band(bandFoot))
  await shot('filter-mid', H)
  /* …and opened at the page's top, then the page scrolled until the rows stick */
  await press('#accFilter'); await page.waitForSelector('#accFilterPanel', { state: 'detached' })
  await ev(() => window.scrollTo(0, 0)); await settle()
  await press('#accFilter'); await page.waitForSelector('#accFilterPanel', { state: 'visible' }); await frames(4)
  F('filter-top', await filt())
  await shot('filter-top', H)
  await ev(() => window.scrollTo(0, Math.min(400, document.scrollingElement.scrollHeight - innerHeight))); await settle()
  await page.waitForFunction(() => document.getElementById('accTop').hasAttribute('data-stuck'))
  F('filter-top-scrolled', await filt())
  F('errors', errs)
  writeFileSync(resolve(HERE, `${name}-facts.json`), JSON.stringify(facts, null, 1))
  table.push(facts)
  await ctx.close(); await br.close()
}
const line = f => [f.size, `${f.window.w}x${f.window.h}`, f.font.drawn.join('/') || f.font.family,
  `rest: part ${f.rest.partBelowBar} under the bar, fill top ${f['rest-fill-vs-head'].fillTop} vs head foot ${f['rest-fill-vs-head'].headFoot}, head bad ${f['rest-head'].bad.length}, back ${f['rest-head'].back}, hairline ${f.rest.hairline ? 'SHOWN' : 'none'}`,
  `mid: part ${f.mid.partBelowBar} under the bar, band ${f['mid-band'].height}, pad-bar ${f['mid-band'].padLessBar}, hairline ${f.mid.hairline ? 'shown' : 'NONE'}, leak ${f['mid-leak'].nBad}/${f['mid-leak'].points}`,
  `filter mid: h ${f['filter-mid'].h}, ${f['filter-mid'].clearOff} clear of the foot, scrolls ${f['filter-mid'].scrolls}, Clear ${f['filter-mid'].clearReached}, last tick ${f['filter-mid'].lastTickReached}, leak ${f['filter-mid-leak'].nBad}`,
  `filter top: ${f['filter-top'].clearOff} clear; stuck: ${f['filter-top-scrolled'].clearOff} clear, Clear ${f['filter-top-scrolled'].clearReached}`,
  `errors ${f.errors.length}`].join(' | ')
writeFileSync(resolve(HERE, `pc2-table-${ONLY.join('_')}.txt`), table.map(line).join('\n') + '\n')
console.log(table.map(line).join('\n'))
