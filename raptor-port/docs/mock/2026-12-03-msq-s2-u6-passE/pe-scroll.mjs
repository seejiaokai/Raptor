// pe-scroll - U6 Pass E, his D3098 (2 Dec 26): a search on Admin → Users cleared while a row is open brings that row into
// view, stopping under the pinned rows. Pass 0's measured case: the block's man ("From other squadrons") opened in his own
// squadron's fold, a line picked, his callsign searched (the row follows him into the block — his D3084), the search
// cleared (the row back in his fold, far below). Measured after the draw: where the open row stands against the pinned
// foot (the root's scroll-padding-top) and the window's foot. His iPhone (WebKit 402×874) and his PC (Chromium started at
// 1.25, 1536×730). The questions kit's world jump142, Hunter on his 142, laid in before the app's first script (layWorld).
// No fixed waits: each step waits on what it measures. node docs/mock/2026-12-03-msq-s2-u6-passE/pe-scroll.mjs [phone,pc]
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { serveDist, layWorld, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const ORIGIN = 'http://localhost:4195'
const SIZES = { phone: { eng: 'webkit', w: 402, h: 874, d: 3 }, pc: { eng: 'chromium', w: 1536, h: 730, d: 1.25 } }
const ONLY = (process.argv[2] || 'phone,pc').split(',')
const world = JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8'))
const all = {}
/* a run that hangs ends itself, saying where it stood (no fixed wait: a ceiling only) */
let step = 'start'
const T0 = Date.now()
const at = s => { step = s; console.error(`${((Date.now() - T0) / 1000).toFixed(1)}s ${s}`) }
setTimeout(() => { console.error('HUNG at ' + step); process.exit(3) }, 240000).unref()
for (const name of ONLY) {
  at(name + ' open')
  const S = SIZES[name], touch = S.eng === 'webkit'
  const br = touch ? await webkit.launch() : await chromium.launch({ ...LAUNCH, args: [`--force-device-scale-factor=${S.d}`, `--window-size=${S.w},${S.h}`] })
  const ctx = await br.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', ...(touch ? { viewport: { width: S.w, height: S.h }, deviceScaleFactor: S.d, isMobile: true, hasTouch: true } : { viewport: null }) })
  await layWorld(ctx, world, ORIGIN)
  await serveDist(ctx, ORIGIN, resolve(ROOT, 'dist'))
  const page = await ctx.newPage()
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 200)))
  await page.goto(ORIGIN + '/'); await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
  const signedIn = () => page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin'), null, { timeout: 15000 }).then(() => true, () => false)
  await page.click('#loginForm button[type=submit]')
  if (!(await signedIn())) { await page.click('#loginForm button[type=submit]'); await signedIn() }
  await page.evaluate(() => window.go('admin'))
  await page.waitForFunction(() => window.CURPAGE === 'admin')
  const users = page.locator('#page-admin button.adm-cat:has-text("Users")')
  if (touch) await users.tap(); else await users.click()
  await page.waitForFunction(() => (document.getElementById('accOtherHead')?.getBoundingClientRect().height || 0) > 0)
  const settle = () => page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }), null, { timeout: 20000 })
  const tapOn = async loc => { await loc.scrollIntoViewIfNeeded(); if (touch) await loc.tap(); else await loc.click() }
  await settle()
  /* the block's man (a View holder stands in "View only", closed at first — opened for him), and his own squadron's fold */
  if (!(await page.locator('#page-admin [data-testid="acc-others"] [data-person]').count()) && await page.locator('#accViewToggle').count()) {
    await tapOn(page.locator('#accViewToggle'))
  }
  const man = await page.evaluate(() => {
    const r = document.querySelector('#page-admin [data-testid="acc-others"] [data-person]')
    return r ? { pid: r.getAttribute('data-person'), cs: r.querySelector('.acc-name')?.firstChild?.textContent?.trim() } : null
  })
  if (!man) throw new Error('no man in "From other squadrons"')
  const folds = await page.locator('#page-admin [data-testid="acc-folds"] [data-fold]').evaluateAll(bs => bs.map(b => b.getAttribute('data-fold')))
  let fold = null
  for (const f of folds) {
    await tapOn(page.locator(`#page-admin [data-fold="${f}"]`))
    if (await page.locator(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${f}"] [data-person="${man.pid}"]`).count()) { fold = f; break }
  }
  if (!fold) throw new Error('his fold not found')
  const inFold = `#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${fold}"] [data-person="${man.pid}"]`
  await tapOn(page.locator(`${inFold} .acc-tap`))
  await page.waitForSelector(`${inFold} .acc-edit`)
  /* a line picked: the first line button not already lit and not greyed */
  const picked = await page.evaluate(sel => {
    const b = [...document.querySelectorAll(`${sel} .acc-edit [data-line]`)].find(x => !x.disabled && !x.classList.contains('on') && x.getAttribute('aria-pressed') !== 'true')
    if (!b) return null
    b.click(); return b.getAttribute('data-line')
  }, inFold)
  await settle()
  const before = await page.evaluate(sel => ({ y: scrollY, rowTop: document.querySelector(sel).getBoundingClientRect().top }), inFold)
  /* his callsign searched, as typed */
  const box = page.locator('#accFind')
  await tapOn(box)
  await box.fill(man.cs.slice(0, 3).toLowerCase())
  await page.waitForSelector(`#page-admin [data-testid="acc-others"] [data-person="${man.pid}"] .acc-edit`)
  await settle()
  const searching = await page.evaluate(pid => ({ y: scrollY, rowTop: document.querySelector(`#page-admin [data-testid="acc-others"] [data-person="${pid}"]`).getBoundingClientRect().top }), man.pid)
  await page.screenshot({ path: resolve(HERE, `pe-${name}-searching.png`), scale: 'device' })
  /* cleared — every scroll asked of a row logged with where the row stood just after it (the page's own call) */
  at(name + ' clear')
  await page.evaluate(() => {
    window.__runs = []; window.__ys = []
    const orig = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = function (o) {
      orig.call(this, o)
      const r = this.getBoundingClientRect()
      window.__runs.push({ who: this.getAttribute('data-person') || this.id || this.className, o: JSON.stringify(o), top: Math.round(r.top), bottom: Math.round(r.bottom), y: Math.round(scrollY), docH: document.documentElement.scrollHeight })
    }
    /* any other scroll the page asks, with who asked (the stack's first app line) */
    for (const [obj, k] of [[window, 'scrollTo'], [window, 'scrollBy'], [window, 'scroll'], [Element.prototype, 'scrollTo'], [Element.prototype, 'scrollBy']]) {
      const o0 = obj[k]
      obj[k] = function (...a) { window.__runs.push({ call: k, on: this === window ? 'window' : (this.id || this.tagName), a: JSON.stringify(a).slice(0, 80), stack: (new Error().stack || '').split('\n').slice(2, 5).join(' | ').slice(0, 300) }); return o0.apply(this, a) }
    }
    /* the scroll position frame by frame, with the focused element */
    let n = 0; const f = () => { window.__ys.push([Math.round(scrollY), document.activeElement?.id || document.activeElement?.tagName]); if (++n < 90) requestAnimationFrame(f) }; requestAnimationFrame(f)
  })
  /* emptied by the keys, as a person would — never the driver's fill, which first scrolls the box "into view" itself
     (with the root's pad it takes the stuck box for hidden and moves the page: 337px on his PC's size, pe-typeprobe) */
  await box.evaluate(e => e.select())
  await page.keyboard.press('Backspace')
  await page.waitForSelector(`${inFold} .acc-edit`)
  await settle()
  at(name + ' cleared, settled')
  const after = await page.evaluate(sel => {
    const row = document.querySelector(sel), r = row.getBoundingClientRect()
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const pick = row.querySelector('.acc-edit [data-line].on, .acc-edit [data-line][aria-pressed="true"]')?.getAttribute('data-line') ?? null
    const ys = window.__ys.filter((v, i, a) => i === 0 || v[0] !== a[i - 1][0])
    return { runs: window.__runs, ys, docH: document.documentElement.scrollHeight, y: scrollY, rowTop: Math.round(r.top * 10) / 10, rowBottom: Math.round(r.bottom * 10) / 10, pad, vh: innerHeight,
      underPinned: r.top < pad - 1, belowFoot: r.top > innerHeight, inSight: r.top >= pad - 1 && r.top < innerHeight, pick }
  }, inFold)
  await page.screenshot({ path: resolve(HERE, `pe-${name}-cleared.png`), scale: 'device' })
  all[name] = { man, fold, picked, before, searching, after, errs }
  console.log(name, JSON.stringify(all[name]))
  await br.close()
}
writeFileSync(resolve(HERE, `pe-scroll-${ONLY.join('_')}.json`), JSON.stringify(all, null, 1))
