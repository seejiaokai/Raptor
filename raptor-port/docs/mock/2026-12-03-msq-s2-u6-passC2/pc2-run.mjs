// pc2-run - the rest of U6 Pass C2 (3 Dec 26, the coordinator's answer 6), on this branch's build (`dist`, served inside the
// browser), the questions kit's world jump142 laid in before the app's first script (Hunter on his 142):
//   T  the run timed — a jump pressed from the page's top (People, Incoming, "Others"/"From other squadrons") and People from
//      the end: from the press to the last scroll event, the scroll events counted, where its heading stopped against the
//      stopping line (the root's pad + G); on WebKit (his iPhone 402x874) and Chromium (his PC started at 1.25; and at 2.5,
//      the phone's layout)
//   S  the measured scroll of 142's list, top to foot: by a flick (Chromium: a real touch or wheel gesture through the
//      browser's own input, Input.synthesizeScrollGesture; WebKit has no outside gesture — the browser's own smooth scroll
//      stands in, named) and by a jump to the last group — every frame read (scrollY, the lit jump), the frames counted, the
//      gaps over 25ms counted, and the lit jump checked to change only when the group under the stopping line changes and
//      never back while the page moves one way; during the jump's run the pressed jump held lit every frame
//   K  the keys' lift with the stand-in keyboard (Pass 0's K walk — window.visualViewport replaced, kbscroll.ts taking it in
//      at each focus): the Add form's Callsign box left under the pinned rows and focused; its Sign-in box low in the keys'
//      way and focused; an opened row's box low and focused — on his iPhone and the 375 phone at 100%: no focused box left
//      under the pinned rows
// No fixed waits: each step waits on what it measures. node docs/mock/2026-12-03-msq-s2-u6-passC2/pc2-run.mjs <T|S|K> [size,...]
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { serveDist, layWorld, LAUNCH } from '../../../scripts/drawcheck/lib.mjs'
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../../..')
const { chromium, webkit } = createRequire(resolve(ROOT, 'package.json'))('playwright')
const ORIGIN = 'http://localhost:4193'
const MODE = process.argv[2] || 'T'
const SIZES = {
  phone: { eng: 'webkit', w: 402, h: 874, d: 3 }, se: { eng: 'webkit', w: 375, h: 667, d: 2 },
  pc: { eng: 'chromium', w: 1536, h: 730, d: 1.25 }, pc200: { eng: 'chromium', w: 768, h: 365, d: 2.5 },
}
const ONLY = (process.argv[3] || (MODE === 'K' ? 'phone,se' : 'phone,pc,pc200')).split(',')
const world = JSON.parse(readFileSync(resolve(ROOT, '.tmp/u6-draw/jump142.json'), 'utf8'))
const all = {}

async function open(name) {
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
  await settle()
  const phone = await page.evaluate(() => innerWidth < 821)
  /* a press where the part stands, as a finger or the mouse would — never the driver's own "scroll it into view first"
     (Chrome scrolled a pinned jump 137px before the press, 3 Dec 26: no person's click does that) */
  const press = async sel => {
    const b = await page.locator(sel).filter({ visible: true }).first().boundingBox()
    const x = b.x + b.width / 2, y = b.y + b.height / 2
    if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y)
  }
  return { br, ctx, page, errs, touch, phone, settle, press, eng: S.eng }
}
/* in the page: the jump selector of a key on either look */
const jumpSel = (phone, k) => phone ? `#accTop .od-jumps > [data-jump="${k}"]` : `.adm-jumps [data-jump="${k}"]`
/* in the page: a recorder of every frame (scrollY, the lit jump, the time) and every scroll event, until stop() */
const REC = () => {
  const out = { frames: [], scrolls: 0, t0: performance.now(), lastScroll: 0 }
  const litNow = () => document.querySelector('[data-jump][aria-current]')?.dataset.jump ?? null
  let on = true
  const f = () => { if (!on) return; out.frames.push([Math.round(performance.now() - out.t0), Math.round(scrollY), litNow()]); requestAnimationFrame(f) }
  const s = () => { out.scrolls++; out.lastScroll = Math.round(performance.now() - out.t0) }
  window.addEventListener('scroll', s, { passive: true })
  requestAnimationFrame(f)
  window.__rec = { out, stop: () => { on = false; window.removeEventListener('scroll', s); return out } }
}
/* the pressed jump lit from the first frame after the press that shows it, and held lit on every frame after it (frames
   before the press's own draw show the jump lit before it — not counted) */
const held = (frames, k) => {
  const i = frames.findIndex(x => x[2] === k)
  const off = i < 0 ? [] : frames.slice(i).filter(x => x[2] !== k)
  return { litFromMs: i < 0 ? null : frames[i][0], heldEveryFrameAfter: i >= 0 && !off.length, ...(off.length ? { offFrames: off.slice(0, 8), firstFrames: frames.slice(0, 4) } : {}) }
}
/* in the page: where each live heading stands against the stopping line, and the line */
const LINE = () => {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const heads = Object.fromEntries([['people', 'accPeopleHead'], ['outgoing', 'accOutHead'], ['incoming', 'accInHead'], ['others', 'accOtherHead']]
    .map(([k, id]) => [k, Math.round((document.getElementById(id)?.getBoundingClientRect().top ?? NaN) * 10) / 10]))
  return { line: pad + 8, heads, y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight) }
}

for (const name of ONLY) {
  const o = await open(name)
  const ev = (f, a) => o.page.evaluate(f, a)
  const res = { engine: o.eng, phone: o.phone }
  try {
    if (MODE === 'T') {
      for (const [k, from] of [['people', 'top'], ['incoming', 'top'], ['others', 'top'], ['people', 'end']]) {
        await ev(f => window.scrollTo(0, f === 'top' ? 0 : document.scrollingElement.scrollHeight), from); await o.settle()
        await ev(REC)
        await o.press(jumpSel(o.phone, k))
        await o.settle()
        const r = await ev(() => window.__rec.stop())
        const l = await ev(LINE)
        res[`${k} from the ${from}`] = { ms: r.lastScroll, scrolls: r.scrolls, frames: r.frames.length, heading: l.heads[k], line: l.line, y: l.y, max: l.max, lit: r.frames.at(-1)?.[2], ...held(r.frames, k) }
      }
    }
    if (MODE === 'S') {
      /* by a flick: from the top to the foot */
      await ev(() => window.scrollTo(0, 0)); await o.settle()
      const flick = async () => {
        if (o.eng === 'chromium') {
          /* Chrome's synthesized gesture hung headless (3 Dec 26, over 10 minutes on the PC size), so the flick is the
             mouse wheel through the browser's own input: a notch of 100px a frame, each waiting for the next frame,
             until the foot (at most 400 notches) */
          const vw = await ev(() => [innerWidth, innerHeight])
          await o.page.mouse.move(Math.round(vw[0] / 2), Math.round(vw[1] * 0.7))
          for (let i = 0; i < 400; i++) {
            const at = await ev(() => [Math.round(scrollY), Math.round(document.scrollingElement.scrollHeight - innerHeight)])
            if (at[0] >= at[1] - 1) break
            await o.page.mouse.wheel(0, 100)
            await ev(() => new Promise(r => requestAnimationFrame(() => r())))
          }
          return 'the mouse wheel through Chrome\'s own input, a 100px notch a frame'
        }
        await ev(() => window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: 'smooth' }))
        return 'the browser\'s own smooth scroll (WebKit takes no outside gesture)'
      }
      await ev(REC)
      const how = await flick()
      await o.settle()
      const r = await ev(() => window.__rec.stop())
      /* the lit jump against the groups the stopping line passes: changes counted, and any change back while the page
         only went down */
      const seq = r.frames.map(x => x[2]).filter((x, i, a) => i === 0 || x !== a[i - 1])
      const order = ['people', 'outgoing', 'incoming', 'others']
      const back = seq.some((x, i) => i > 0 && order.indexOf(x) < order.indexOf(seq[i - 1]))
      const gaps = r.frames.slice(1).filter((x, i) => x[0] - r.frames[i][0] > 25).length
      res.flick = { how, frames: r.frames.length, ms: r.frames.at(-1)?.[0], scrolls: r.scrolls, gapsOver25ms: gaps, litSequence: seq, litWentBack: back, endY: r.frames.at(-1)?.[1] }
      /* by a jump: from the top to the last group */
      await ev(() => window.scrollTo(0, 0)); await o.settle()
      await ev(REC)
      await o.press(jumpSel(o.phone, 'others'))
      await o.settle()
      const j = await ev(() => window.__rec.stop())
      const moving = j.frames.filter((x, i) => i > 0 && x[1] !== j.frames[i - 1][1])
      res.jump = { frames: j.frames.length, ms: j.lastScroll, scrolls: j.scrolls, movingFrames: moving.length, gapsOver25ms: j.frames.slice(1).filter((x, i) => x[0] - j.frames[i][0] > 25).length, ...held(j.frames, 'others'), lits: [...new Set(j.frames.map(x => x[2]))] }
    }
    if (MODE === 'K') {
      /* the stand-in keyboard: window.visualViewport replaced; kbscroll.ts reads it afresh at each focus */
      await ev(() => {
        class FakeVV extends EventTarget { constructor() { super(); this.width = innerWidth; this.height = innerHeight; this.offsetTop = 0; this.offsetLeft = 0; this.pageTop = 0; this.pageLeft = 0; this.scale = 1 } }
        const f = new FakeVV(); Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => f }); window.__vv = f
      })
      const KB = 336
      /* the keys up or down; then the page at rest (kbscroll lifts once the stand-in's resize and scroll have been read) */
      const keys = async up => {
        await ev(([h, up]) => { const v = window.__vv; v.height = up ? innerHeight - h : innerHeight; v.dispatchEvent(new Event('resize')); v.dispatchEvent(new Event('scroll')) }, [KB, up])
        await ev(() => new Promise(r => { let n = 0; const f = () => (++n >= 12 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f) }))
        await o.settle()
      }
      const where = sel => ev(([s, KB]) => {
        const e = document.querySelector(s).getBoundingClientRect()
        const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom
        const foot = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
        return { top: Math.round(e.top * 10) / 10, bottom: Math.round(e.bottom * 10) / 10, pinnedFoot: foot, bar: Math.round(bar), keysTop: innerHeight - KB, under: e.top < foot - 0.5, underKeys: e.bottom > innerHeight - KB + 0.5, stuck: document.getElementById('accTop').hasAttribute('data-stuck') }
      }, [sel, KB])
      const shot = tag => o.page.screenshot({ path: resolve(HERE, `k-${name}-${tag}.png`) })
      await o.press('#accAddOpen'); await o.page.waitForSelector('#accAddCs', { state: 'visible' }); await ev(() => document.activeElement?.blur())
      /* B: the Callsign box under the pinned rows, focused with no scroll of its own (the keys' "next" arrow, Safari's pan) */
      await ev(() => { const e = document.querySelector('#accAddCs'); const foot = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; window.scrollBy(0, e.getBoundingClientRect().top - foot + 30) }); await o.settle()
      res.hiddenBefore = await where('#accAddCs')
      await ev(() => document.querySelector('#accAddCs').focus({ preventScroll: true })); await keys(true)
      res.hiddenAfter = await where('#accAddCs'); await shot('hidden-keys-up')
      await ev(() => document.activeElement?.blur()); await keys(false)
      /* A: the Sign-in box low, in the keys' way, focused */
      await ev(KB => { const e = document.querySelector('#accAddName'); window.scrollBy(0, e.getBoundingClientRect().bottom - (innerHeight - KB / 2)) }, KB); await o.settle()
      res.lowBefore = await where('#accAddName')
      await ev(() => document.querySelector('#accAddName').focus({ preventScroll: true })); await keys(true)
      res.lowAfter = await where('#accAddName'); await shot('low-keys-up')
      await ev(() => document.activeElement?.blur()); await keys(false)
      /* A2: an opened row's first box, low, focused */
      await o.press('#accAddCancel'); await o.page.waitForSelector('#accAddOpen', { state: 'visible' })
      const rsel = await ev(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')]; return `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${r[Math.floor(r.length / 2)].dataset.person}"]` })
      await o.page.locator(rsel + ' .acc-tap').scrollIntoViewIfNeeded(); await o.press(rsel + ' .acc-tap')
      const bsel = rsel + ' .acc-edit input:not([type=hidden])'
      await o.page.waitForSelector(bsel, { state: 'visible' })
      await ev(([s, KB]) => { const e = document.querySelector(s); window.scrollBy(0, e.getBoundingClientRect().bottom - (innerHeight - KB / 2)) }, [bsel, KB]); await o.settle()
      res.rowBefore = await where(bsel)
      await ev(s => document.querySelector(s).focus({ preventScroll: true }), bsel); await keys(true)
      res.rowAfter = await where(bsel); await shot('row-keys-up')
      res.noneLeftUnder = !res.hiddenAfter.under && !res.lowAfter.under && !res.rowAfter.under
    }
  } catch (e) { res.error = String(e).split('\n')[0] }
  res.errors = o.errs
  all[name] = res
  console.log(MODE, name, JSON.stringify(res))
  await o.ctx.close(); await o.br.close()
}
writeFileSync(resolve(HERE, `pc2-run-${MODE}.json`), JSON.stringify(all, null, 1))
