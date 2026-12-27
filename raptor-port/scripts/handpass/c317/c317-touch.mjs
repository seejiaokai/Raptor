// c317-touch v1 (chat 317, 8 Dec 26) — the walk of D3401 card 135: Admin → Display's sliders take a finger across 44
// on a touch screen, nothing drawn changing. Two frozen builds served side by side: NEW (the fix, --new) and OLD (the
// parent, --old), the old one only as the "before" of a pair that must agree. Scenarios: the combined list in the sheet
// docs/handpass/2026-12-08-msq-s3-d3401-touch.md §5 (a fresh Fable and a fresh Opus in Astra's seat, blind).
//   node scripts/handpass/c317/c317-touch.mjs --new http://localhost:4192 --old http://localhost:4193 --out <folder on D> [--part=<name>]
// Parts: on (W1) · look (W2) · edge (W3) · scroll (W4) · hand (W5) · webkit (W6) · keys (W7) · laptop (W8) · plain (W9)
// Fingers: Chromium touch over CDP (WebKit's test browser drives no scroll or drag by touch — walk-scripts.md §4; it is
// walked by taps). Every press pictured about 100ms after the lift and again settled (lesson 30).
import { chromium, webkit } from '@playwright/test'
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'

const arg = k => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); if (a) return a.slice(k.length + 3); const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null }
const NEW = arg('new') || 'http://localhost:4192', OLD = arg('old') || 'http://localhost:4193'
const OUT = arg('out') || 'D:/raptor-work/317/walks/2026-12-08-msq-s3-d3401-touch'
const ONLY = arg('part')
mkdirSync(OUT, { recursive: true })
const LOG = join(OUT, 'walk.jsonl')
const sleep = ms => new Promise(r => setTimeout(r, ms))
let pass = 0, fail = 0
const row = (id, verdict, data = {}) => { const l = { id, verdict, ...data }; appendFileSync(LOG, JSON.stringify(l) + '\n'); console.log(`${verdict.padEnd(6)} ${id} ${JSON.stringify(data).slice(0, 300)}`) }
const check = (id, ok, data = {}) => { ok ? pass++ : fail++; row(id, ok ? 'PASS' : 'FAIL', data) }

const SIZES = {
  P: { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  Pside: { viewport: { width: 874, height: 402 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  T: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  Tside: { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  D: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 },
  DT: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1, hasTouch: true },
}
const browsers = {}
async function open(eng, size, base) {
  const B = eng === 'webkit' ? webkit : chromium
  browsers[eng] ||= await B.launch()
  const opts = { ...SIZES[size] }
  if (eng === 'webkit') delete opts.isMobile
  const ctx = await browsers[eng].newContext(opts)
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', e => errs.push(String(e)))
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  await page.goto(base + '/')
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(500)
  return { ctx, page, errs, eng, size, base }
}
async function display(s, rowIdx = 0) {
  const { page } = s
  if (await page.locator('#topnav a[data-page="admin"]').isVisible()) await page.click('#topnav a[data-page="admin"]')
  else { await page.click('#burger'); await sleep(300); await page.locator('#drawerNav a[data-page="admin"]').click() }
  await page.waitForFunction(() => window.CURPAGE === 'admin'); await sleep(400)
  await page.locator('#page-admin button.adm-cat', { hasText: /^\s*Display/ }).locator('visible=true').first().click(); await sleep(500)
  if (rowIdx !== null) await openRow(s, rowIdx)
}
const rows = s => s.page.locator('[data-testid^="display-row-"]').evaluateAll(es => es.map(e => e.getAttribute('data-testid').replace('display-row-', '')))
async function openRow(s, idx) {
  const nums = await rows(s); const n = nums[idx < 0 ? nums.length + idx : idx]
  await s.page.locator(`[data-testid="display-row-${n}"] .dsp-rowbtn`).click(); await sleep(400)
  await s.page.getByTestId('display-hue').scrollIntoViewIfNeeded(); await sleep(200)
  return n
}
/* the open row closed by its own button, then opened again (a fresh open: no slide) */
async function reopen(s) {
  if (await s.page.locator('.dsp-row.open .dsp-rowbtn').count()) { await s.page.locator('.dsp-row.open .dsp-rowbtn').click(); await sleep(400) }
  await s.page.locator('[data-testid^="display-row-"] .dsp-rowbtn').first().click(); await sleep(400)
  await s.page.getByTestId('display-hue').scrollIntoViewIfNeeded(); await sleep(200)
}
const shot = async (s, name, el = null) => { const p = join(OUT, `${s.eng}-${s.size}-${name}.png`); el ? await s.page.locator(el).screenshot({ path: p }) : await s.page.screenshot({ path: p }); return p }
const val = (s, id) => s.page.getByTestId(id).evaluate(e => Number(e.value))
const state = s => s.page.evaluate(() => {
  const g = id => document.querySelector(`[data-testid="${id}"]`)
  const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left * 10) / 10, y: Math.round(b.top * 10) / 10, w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10 } }
  return { hue: g('display-hue') && +g('display-hue').value, light: g('display-light') && +g('display-light').value, save: g('display-save') ? !g('display-save').disabled : null, reset: g('display-reset') ? !g('display-reset').disabled : null,
    scrollY: Math.round(scrollY), docH: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth, innerW: innerWidth,
    boxes: { hue: r(g('display-hue')), light: r(g('display-light')), save: r(g('display-save')), reset: r(g('display-reset')), labels: [...document.querySelectorAll('.dsp-edit .mfield label')].map(r), open: r(document.querySelector('.dsp-row.open')), preview: r(document.querySelector('.dsp-preview')) },
    coarse: matchMedia('(any-pointer:coarse)').matches, active: document.activeElement?.getAttribute('data-testid') || document.activeElement?.className || null }
})
/* the strip's middle, as drawn: the element's middle (the e2e test proves the strip is drawn centred in it) */
const strip = async (s, id) => { const b = await s.page.getByTestId(id).boundingBox(); return { ...b, cy: b.y + b.height / 2 } }
const handleX = async (s, id) => { const b = await s.page.getByTestId(id).boundingBox(); const f = await s.page.getByTestId(id).evaluate(e => (+e.value - +e.min) / ((+e.max - +e.min) || 1)); return b.x + 10 + f * (b.width - 20) }
async function finger(s, pts, { step = 25, rest = 120, radius = 0 } = {}) {
  const c = s.cdp ||= await s.ctx.newCDPSession(s.page)
  const r = radius ? { radiusX: radius, radiusY: radius } : {}
  const t = (type, p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], id: 1, ...r }] : [] })
  await t('touchStart', pts[0])
  for (const p of pts.slice(1)) { await t('touchMove', p); if (step) await sleep(step) }
  await sleep(rest); await t('touchEnd', null)
}
const lerp = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n])
async function tapPics(s, name, x, y, how = 'finger') {
  if (how === 'finger') await finger(s, [[x, y]], { rest: 60 })
  else if (how === 'tap') await s.page.touchscreen.tap(x, y)
  else await s.page.mouse.click(x, y)
  await sleep(100); const a = await shot(s, name + '-100ms'); await sleep(600); const b = await shot(s, name + '-settled')
  return [a, b]
}
/* pixels: two pictures compared in a page (no image library here) — the count of pixels that differ */
async function pxDiff(page, a, b) {
  const { readFileSync } = await import('node:fs')
  return page.evaluate(async ([A, B]) => {
    const load = async src => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: g.getImageData(0, 0, i.width, i.height).data } }
    const x = await load(A), y = await load(B)
    if (x.w !== y.w || x.h !== y.h) return { sizes: [x.w, x.h, y.w, y.h], n: -1 }
    let n = 0; for (let k = 0; k < x.d.length; k += 4) if (Math.abs(x.d[k] - y.d[k]) + Math.abs(x.d[k + 1] - y.d[k + 1]) + Math.abs(x.d[k + 2] - y.d[k + 2]) > 6) n++
    return { n, of: x.w * x.h }
  }, [readFileSync(a).toString('base64'), readFileSync(b).toString('base64')])
}
/* painted rows of one column through x: the run unlike the card colour (read beside the element) that crosses y */
async function painted(s, x, y, white = false) {
  const png = await s.page.screenshot({ clip: { x: Math.round(x), y: Math.round(y - 40), width: 1, height: 80 }, scale: 'css' })
  const bgx = (await s.page.getByTestId('display-hue').boundingBox()); const bgp = await s.page.screenshot({ clip: { x: Math.round(bgx.x + bgx.width + 4), y: Math.round(y), width: 1, height: 1 }, scale: 'css' })
  return s.page.evaluate(async ([P, Q, W]) => {
    const load = async src => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data }
    const d = await load(P), q = await load(Q)
    const px = Array.from({ length: d.length / 4 }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]])
    const on = W ? p => p[0] > 225 && p[1] > 225 && p[2] > 225 : p => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) > 40
    if (W) { const r = px.map((p, i) => on(p) ? i : -1).filter(i => i >= 0); return r.length ? { top: r[0] - 40, bottom: r[r.length - 1] + 1 - 40 } : null }
    let t = 40, b = 40; if (!on(px[40])) return null
    while (t > 0 && on(px[t - 1])) t--; while (b < px.length - 1 && on(px[b + 1])) b++
    return { top: t - 40, bottom: b + 1 - 40 }
  }, [png.toString('base64'), bgp.toString('base64'), white])
}
const closeAll = async () => { for (const b of Object.values(browsers)) await b.close() }
const want = p => !ONLY || ONLY.split(',').includes(p)

/* ---------------------------------------------------------------- W1: the rule on where it must be, off where not */
if (want('on')) {
  for (const [eng, size] of [['chromium', 'P'], ['chromium', 'T'], ['chromium', 'DT'], ['chromium', 'D'], ['webkit', 'P'], ['webkit', 'T'], ['webkit', 'D']]) {
    const s = await open(eng, size, NEW); await display(s)
    const st = await state(s)
    const touch = size !== 'D'
    check(`W1 ${eng} ${size}: the rule ${touch ? 'on (44 tall)' : 'off (14 tall)'}`, st.coarse === touch && st.boxes.hue.h === (touch ? 44 : 14) && st.boxes.light.h === (touch ? 44 : 14), { coarse: st.coarse, hue: st.boxes.hue.h, light: st.boxes.light.h })
    await s.ctx.close()
  }
}

/* ---------------------------------------------------------------- W2: nothing drawn changed — old and new, pixel for pixel */
if (want('look')) {
  const cases = [['chromium', 'P'], ['webkit', 'P'], ['chromium', 'T'], ['chromium', 'Tside'], ['chromium', 'Pside'], ['chromium', 'DT'], ['chromium', 'D'], ['webkit', 'T']]
  for (const [eng, size] of cases) {
    for (const [which, rowIdx] of [['first', 0], ['last', -1], ['none', null]]) {
      const pics = {}, sts = {}
      for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
        const s = await open(eng, size, base); await display(s, rowIdx)
        if (rowIdx === null) await s.page.locator('#page-admin .dsp-page').scrollIntoViewIfNeeded()
        await s.page.evaluate(() => document.activeElement?.blur?.()); await sleep(300)
        sts[tag] = await state(s)
        pics[tag] = await shot(s, `W2-${which}-${tag}`)
        if (s.errs.length) row(`W2 ${eng} ${size} ${which} ${tag}: page errors`, 'FAIL', { errs: s.errs.slice(0, 3) })
        await s.ctx.close()
      }
      const s0 = await open('chromium', 'D', NEW)
      const d = await pxDiff(s0.page, pics.old, pics.new); await s0.ctx.close()
      const same = JSON.stringify({ ...sts.old.boxes, hue: null, light: null }) === JSON.stringify({ ...sts.new.boxes, hue: null, light: null })
      check(`W2 ${eng} ${size} ${which} row open: the page pixel for pixel as before, every box where it was`, d.n === 0 && same && sts.old.docH === sts.new.docH && sts.old.docW === sts.new.docW && sts.new.docW <= sts.new.innerW, { diffPx: d, sameBoxes: same, docH: [sts.old.docH, sts.new.docH], docW: [sts.old.docW, sts.new.docW, sts.new.innerW] })
    }
  }
}

/* ---------------------------------------------------------------- W3: where a finger lands near the strip (Chromium touch, P) */
if (want('edge')) {
  for (const id of ['display-hue', 'display-light']) {
    for (const dy of [0, -10, 10, -18, 18, -21, 21]) {
      const s = await open('chromium', 'P', NEW); await display(s)
      const b = await strip(s, id); const x0 = await handleX(s, id); const v0 = await val(s, id)
      const x1 = x0 < b.x + b.width / 2 ? b.x + b.width * 0.85 : b.x + b.width * 0.15
      await finger(s, lerp([x0, b.cy + dy], [x1, b.cy + dy], 10))
      await sleep(100); await shot(s, `W3-${id}-${dy}-100ms`)
      const v1 = await val(s, id); const st = await state(s)
      const f = (v1 - +(await s.page.getByTestId(id).getAttribute('min'))) / ((+(await s.page.getByTestId(id).getAttribute('max')) - +(await s.page.getByTestId(id).getAttribute('min'))) || 1)
      const hx = b.x + 10 + f * (b.width - 20)
      check(`W3 ${id} a finger ${dy} from the strip's middle drags it, the handle under the finger`, v1 !== v0 && Math.abs(hx - x1) <= 4 && st.save === true, { v0, v1, handleAt: Math.round(hx), fingerAt: Math.round(x1), save: st.save })
      await s.ctx.close()
    }
  }
  /* the tablet both sides of the 1100 break, and a fingertip with a size (radius 10): 18 caught, 30 not */
  for (const [size, radius] of [['T', 0], ['Tside', 0], ['P', 10]]) {
    for (const dy of [-18, 18, -30, 30]) {
      const s = await open('chromium', size, NEW); await display(s)
      const b = await strip(s, 'display-hue'); const x0 = await handleX(s, 'display-hue'); const v0 = await val(s, 'display-hue')
      await finger(s, lerp([x0, b.cy + dy], [x0 + b.width * 0.4, b.cy + dy], 10), { radius }); await sleep(100)
      const v1 = await val(s, 'display-hue'); await shot(s, `W3-${size}-r${radius}-${dy}`)
      const inside = Math.abs(dy) <= 21
      if (radius) row(`W3 ${size} a fingertip of radius ${radius} dragged from ${dy}`, 'RECORD', { v: [v0, v1] })
      else check(`W3 ${size} a finger dragged from ${dy}: ${inside ? 'caught' : 'not caught'}`, inside ? v1 !== v0 : v1 === v0, { v: [v0, v1], sliderW: Math.round(b.width) })
      await s.ctx.close()
    }
  }
  /* plain taps, no drag, far along the strip from the handle (Chromium) */
  for (const dy of [0, -10, 10, -18, 18, -21, 21, -30, 30]) {
    const s = await open('chromium', 'P', NEW); await display(s)
    const b = await strip(s, 'display-hue'); const x0 = await handleX(s, 'display-hue'); const v0 = await val(s, 'display-hue')
    const x = x0 < b.x + b.width / 2 ? b.x + b.width * 0.85 : b.x + b.width * 0.15
    await finger(s, [[x, b.cy + dy]], { rest: 40 }); await sleep(250)
    const st = await state(s)
    row(`W3 a plain tap ${dy} from Colour's middle, far from the handle`, 'RECORD', { v: [v0, st.hue], save: st.save, active: st.active })
    await s.ctx.close()
  }
  /* who a finger lands on, down the open card — this build against the one before (Opus designer's S3) */
  for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
    const s = await open('chromium', 'P', base); await display(s)
    const map = await s.page.evaluate(() => {
      const card = document.querySelector('.dsp-row.open').getBoundingClientRect(), hue = document.querySelector('[data-testid="display-hue"]').getBoundingClientRect()
      const name = e => !e ? '-' : e.getAttribute('data-testid') || (e.tagName === 'LABEL' ? 'label:' + e.textContent.trim() : e.className && typeof e.className === 'string' ? e.className.split(' ')[0] : e.tagName)
      const out = []; let last = null
      for (let y = Math.floor(card.top); y < card.bottom + 20; y++) { const n = name(document.elementFromPoint(hue.left + hue.width * 0.85, y)); if (n !== last) { out.push([y - Math.round(card.top), n]); last = n } }
      return out
    })
    row(`W3 the hit map down the open card at 85% across (${tag}) — [px from the card's top, what a finger lands on]`, 'RECORD', { map })
    await s.ctx.close()
  }
  /* fingers meant for something else: each from a fresh open, far along the strip from the handle */
  const s = await open('chromium', 'P', NEW); await display(s)
  const lab = (await state(s)).boxes.labels
  const hb = await strip(s, 'display-hue'), lb = await strip(s, 'display-light')
  const far = async id => { const b = await strip(s, id); const x0 = await handleX(s, id); return x0 < b.x + b.width / 2 ? b.x + b.width * 0.85 : b.x + b.width * 0.15 }
  const probes = [
    ['the word COLOUR, its top edge', 'display-hue', lab[0].y + 1], ['the word COLOUR, its middle', 'display-hue', lab[0].y + lab[0].h / 2], ['the word COLOUR, its bottom edge (inside the 44)', 'display-hue', lab[0].y + lab[0].h - 1],
    ['the word BRIGHTNESS, its top edge', 'display-light', lab[1].y + 1], ['the word BRIGHTNESS, its middle', 'display-light', lab[1].y + lab[1].h / 2], ['the word BRIGHTNESS, its bottom edge (inside the 44)', 'display-light', lab[1].y + lab[1].h - 1],
    ['between the sliders, 16 under Colour\'s middle', 'display-hue', hb.cy + 16], ['between the sliders, 24 under Colour\'s middle (past its 22)', 'display-hue', hb.cy + 24],
    ['the card left of the strip, level with Colour', null, hb.cy],
  ]
  for (const [what, id, y] of probes) {
    await reopen(s)
    const st0 = await state(s); const x = id ? await far(id) : hb.x - 5
    await tapPics(s, `W3-tap-${what.replace(/[^a-z0-9]+/gi, '-')}`, x, y)
    const st1 = await state(s)
    row(`W3 a tap on ${what}`, 'RECORD', { hue: [st0.hue, st1.hue], light: [st0.light, st1.light], save: st1.save, active: st1.active })
  }
  /* Save's and Reset's top edges after a slide (lesson 27: nothing beside them moves) */
  await reopen(s)
  await s.page.getByTestId('display-hue').focus(); await s.page.keyboard.press('ArrowRight'); await s.page.keyboard.press('ArrowRight')
  let st0 = await state(s)
  await tapPics(s, 'W3-save-top-edge', st0.boxes.save.x + st0.boxes.save.w / 2, st0.boxes.save.y + 2)
  let st1 = await state(s)
  check('W3 a tap on Save\'s top edge saves (Save greys, Reset lights), Brightness unmoved, nothing beside moves', st1.save === false && st1.light === st0.light && JSON.stringify(st0.boxes) === JSON.stringify(st1.boxes), { save: st1.save, reset: st1.reset, light: [st0.light, st1.light] })
  st0 = await state(s)
  await tapPics(s, 'W3-reset-top-edge', st0.boxes.reset.x + st0.boxes.reset.w / 2, st0.boxes.reset.y + 2)
  st1 = await state(s)
  check('W3 a tap on Reset\'s top edge resets (Reset greys), Brightness never slid by it', st1.reset === false && st1.save === false, { reset: st1.reset, light: [st0.light, st1.light], hue: [st0.hue, st1.hue] })
  await s.ctx.close()
}

/* ---------------------------------------------------------------- W4: a finger scrolling the page that starts on a slider */
if (want('scroll')) {
  for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
    for (const [what, dy, speed] of [['on the strip, slow', 0, 25], ['18 above, slow', -18, 25], ['18 below, slow', 18, 25], ['on the strip, quick flick', 0, 4], ['18 above, quick flick', -18, 4], ['18 above, slanted 30°', -18, 25]]) {
      /* (v2: on its side — the upright phone holds the whole page, so nothing could scroll) */
      const s = await open('chromium', 'Pside', base); await display(s, -1)
      await s.page.evaluate(() => { const h = document.querySelector('[data-testid="display-hue"]').getBoundingClientRect(); scrollBy(0, h.top - innerHeight * 0.75) }); await sleep(300)
      const b = await strip(s, 'display-hue'); const x = b.x + b.width * 0.6
      const st0 = await state(s)
      const slant = what.includes('slanted') ? 170 : 0
      await finger(s, lerp([x, b.cy + dy], [x + slant, b.cy + dy - 300], 12), { step: speed, rest: speed > 10 ? 120 : 10 })
      await sleep(700); const st1 = await state(s); await shot(s, `W4-${tag}-${what.replace(/[^a-z0-9]+/gi, '-')}`)
      row(`W4 ${tag}: a finger ${what} dragged 300 up`, 'RECORD', { hue: [st0.hue, st1.hue], light: [st0.light, st1.light], save: st1.save, scrolled: st1.scrollY - st0.scrollY })
      await s.ctx.close()
    }
  }
}

/* ---------------------------------------------------------------- W5: the gesture the ways a hand makes it */
if (want('hand')) {
  for (const dy of [-18, 0, 18]) {
    const s = await open('chromium', 'P', NEW); await display(s)
    const b = await strip(s, 'display-hue'); const x0 = await handleX(s, 'display-hue')
    /* a quick flick of 80 */
    await finger(s, lerp([x0, b.cy + dy], [x0 + 80, b.cy + dy], 4), { step: 10, rest: 10 }); await sleep(100); await shot(s, `W5-flick-${dy}-100ms`)
    const v1 = await val(s, 'display-hue'); await sleep(700); const v1s = await val(s, 'display-hue')
    row(`W5 a quick flick of 80 from ${dy}`, 'RECORD', { moved: v1, settled: v1s, handleAt: Math.round(await handleX(s, 'display-hue')), fingerEnd: Math.round(x0 + 80) })
    /* a drag that curls 70 up off the strip and comes back, lifted where it began its curl */
    const x1 = await handleX(s, 'display-hue')
    const curl = [...lerp([x1, b.cy + dy], [x1 + 60, b.cy + dy - 70], 6), ...lerp([x1 + 60, b.cy + dy - 70], [x1 + 120, b.cy + dy], 6).slice(1)]
    await finger(s, curl); await sleep(100); await shot(s, `W5-curl-${dy}-100ms`)
    check(`W5 a drag from ${dy} that curls 70 off the strip and back: the handle ends under the finger`, Math.abs((await handleX(s, 'display-hue')) - (x1 + 120)) <= 4, { handleAt: Math.round(await handleX(s, 'display-hue')), fingerEnd: Math.round(x1 + 120) })
    await s.ctx.close()
    /* a short hold, no move, then lift — on a fresh open (Save must stay grey if nothing changed) */
    const s2 = await open('chromium', 'P', NEW); await display(s2)
    const b2 = await strip(s2, 'display-hue'); const hx = await handleX(s2, 'display-hue'); const v0 = await val(s2, 'display-hue')
    await finger(s2, [[hx, b2.cy + dy]], { rest: 600 }); await sleep(100); await shot(s2, `W5-hold-${dy}-100ms`)
    const st = await state(s2)
    row(`W5 a 600ms hold on the handle's own place at ${dy}, lifted without moving`, 'RECORD', { v: [v0, st.hue], save: st.save })
    await s2.ctx.close()
  }
}

/* ---------------------------------------------------------------- W6: WebKit — taps at the edge, the handle centred, by pixels */
if (want('webkit')) {
  for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
    const s = await open('webkit', 'P', base); await display(s)
    for (const id of ['display-hue', 'display-light']) {
      const b = await strip(s, id); const hx = await handleX(s, id)
      const st = await painted(s, b.x + b.width * 0.9, b.cy), hd = await painted(s, hx, b.cy, true)
      row(`W6 ${tag} WebKit P ${id}: the strip and handle as drawn (rows from the element's middle)`, 'RECORD', { strip: st, handle: hd, elementH: b.height })
      if (tag === 'new') check(`W6 WebKit P ${id}: the handle centred on the strip, the strip 14, the handle 20`, st && hd && st.bottom - st.top === 14 && Math.abs((hd.top + hd.bottom) / 2 - (st.top + st.bottom) / 2) <= 1 && hd.bottom - hd.top >= 19 && hd.bottom - hd.top <= 20, { strip: st, handle: hd })
    }
    await shot(s, `W6-${tag}-card`, '.dsp-row.open')
    for (const dy of [-18, 18]) {
      await reopen(s)
      const b = await strip(s, 'display-hue'); const v0 = await val(s, 'display-hue')
      await tapPics(s, `W6-${tag}-tap-${dy}`, b.x + b.width * 0.85, b.cy + dy, 'tap')
      row(`W6 ${tag} WebKit P a tap ${dy} from Colour's middle, far along the strip`, 'RECORD', { v: [v0, await val(s, 'display-hue')] })
    }
    await s.ctx.close()
  }
}

/* ---------------------------------------------------------------- W7: the keys — Tab, the ring, the arrows */
if (want('keys')) {
  for (const eng of ['chromium', 'webkit']) {
    const pics = {}
    for (const size of ['D', 'DT']) {
      const s = await open(eng, size, NEW); await display(s)
      await s.page.locator('.dsp-row.open .dsp-rowbtn').focus(); await s.page.keyboard.press('Tab'); await sleep(200)
      const a1 = (await state(s)).active
      pics[size + 'hue'] = await shot(s, 'W7-ring-colour', '.dsp-row.open')
      await s.page.keyboard.press('Tab'); await sleep(200)
      const a2 = (await state(s)).active
      pics[size + 'light'] = await shot(s, 'W7-ring-brightness', '.dsp-row.open')
      const v0 = await val(s, 'display-light'); await s.page.keyboard.press('ArrowRight'); const v1 = await val(s, 'display-light')
      await s.page.keyboard.press('Shift+Tab'); await s.page.keyboard.press('Home'); const vh = await val(s, 'display-hue')
      row(`W7 ${eng} ${size}: Tab onto Colour then Brightness, the arrows`, 'RECORD', { focus: [a1, a2], arrow: [v0, v1], home: vh })
      await s.ctx.close()
    }
    const s0 = await open('chromium', 'D', NEW)
    for (const k of ['hue', 'light']) { const d = await pxDiff(s0.page, pics['D' + k], pics['DT' + k]); check(`W7 ${eng}: the ring on ${k === 'hue' ? 'Colour' : 'Brightness'} with touch on drawn pixel for pixel as with a mouse only`, d.n === 0, d) }
    await s0.ctx.close()
  }
}

/* ---------------------------------------------------------------- W8: a touch laptop — the mouse on a screen that also takes touch */
if (want('laptop')) {
  for (const [tag, size] of [['mouse-only', 'D'], ['touch laptop', 'DT']]) {
    const s = await open('chromium', size, NEW); await display(s)
    const b = await strip(s, 'display-hue'); const v0 = await val(s, 'display-hue')
    await s.page.mouse.move(b.x + b.width * 0.85, b.cy - 18); await sleep(150)
    const cursor = await s.page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)).cursor, [b.x + b.width * 0.85, b.cy - 18])
    await tapPics(s, `W8-${tag.replace(' ', '-')}-click-18-above`, b.x + b.width * 0.85, b.cy - 18, 'mouse')
    row(`W8 ${tag}: the mouse 18 above Colour's strip — its pointer, and a click there`, 'RECORD', { cursor, v: [v0, await val(s, 'display-hue')] })
    await s.ctx.close()
  }
}

/* ---------------------------------------------------------------- W5b: the curl, this build against the one before */
if (want('curl')) {
  for (const dy of [0, -18]) {
    const res = {}
    for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
      const s = await open('chromium', 'P', base); await display(s)
      const b = await strip(s, 'display-hue'); const x1 = await handleX(s, 'display-hue')
      const curl = [...lerp([x1, b.cy + dy], [x1 + 60, b.cy + dy - 70], 6), ...lerp([x1 + 60, b.cy + dy - 70], [x1 + 120, b.cy + dy], 6).slice(1)]
      await finger(s, curl); await sleep(100); await shot(s, `W5b-${tag}-curl-${dy}`)
      /* and a level drag that wanders up 40 only after it has started sideways */
      const x2 = await handleX(s, 'display-hue')
      const wander = [...lerp([x2, b.cy + dy], [x2 + 40, b.cy + dy], 4), ...lerp([x2 + 40, b.cy + dy], [x2 + 120, b.cy + dy - 40], 6).slice(1)]
      await finger(s, wander); await sleep(100); await shot(s, `W5b-${tag}-wander-${dy}`)
      res[tag] = { curl: [Math.round(x1), Math.round(x1 + 120)], wander: [Math.round(x2 + 120), Math.round(await handleX(s, 'display-hue'))] }
      await s.ctx.close()
    }
    row(`W5b from ${dy}: a drag whose first move is mostly upward (curl), and one that starts sideways then wanders up`, 'RECORD', res)
  }
}

/* ---------------------------------------------------------------- W10: Save with the Colour strip just under the top bar — does the page jump? */
if (want('jump')) {
  /* (v2: the phone upright and the tablet hold the whole page with two squadrons — nothing scrolls, so the strip never
     stood under the bar; the phone on its side scrolls. The gap reached is recorded beside the result.) */
  for (const [eng, size] of [['chromium', 'Pside'], ['webkit', 'Pside']]) {
    for (const gap of [5, 14]) {
      const res = {}
      for (const [tag, base] of [['old', OLD], ['new', NEW]]) {
        const s = await open(eng, size, base); await display(s, -1)
        await s.page.getByTestId('display-hue').focus(); await s.page.keyboard.press('ArrowRight'); await s.page.evaluate(() => document.activeElement.blur())
        /* the strip's top `gap` under the top bar's foot */
        await s.page.evaluate(g => {
          const bar = parseFloat(document.documentElement.style.getPropertyValue('--topbar-h')) || 0
          const h = document.querySelector('[data-testid="display-hue"]').getBoundingClientRect()
          const stripTop = h.top + h.height / 2 - 7
          scrollBy(0, stripTop - bar - g)
        }, gap)
        await sleep(300)
        const y0 = await s.page.evaluate(() => scrollY)
        const reached = await s.page.evaluate(() => { const bar = parseFloat(document.documentElement.style.getPropertyValue('--topbar-h')) || 0; const h = document.querySelector('[data-testid="display-hue"]').getBoundingClientRect(); return Math.round(h.top + h.height / 2 - 7 - bar) })
        await s.page.getByTestId('display-save').click(); await sleep(100); await shot(s, `W10-${tag}-gap${gap}-100ms`); await sleep(500)
        res[tag] = { reached, moved: (await s.page.evaluate(() => scrollY)) - y0, active: (await state(s)).active }
        await shot(s, `W10-${tag}-gap${gap}-settled`)
        await s.ctx.close()
      }
      check(`W10 ${eng} ${size}: Save with the Colour strip ${gap} under the top bar — the page moves as it did before the change`, res.old.moved === res.new.moved, res)
    }
  }
}

/* ---------------------------------------------------------------- W9: the plain-user round (D1557) — the phone, by finger */
if (want('plain')) {
  const s = await open('chromium', 'P', NEW); await display(s, null)
  const n = await openRow(s, 0)
  const b = await strip(s, 'display-hue'); const x0 = await handleX(s, 'display-hue')
  await finger(s, lerp([x0, b.cy - 18], [b.x + b.width * 0.62, b.cy - 18], 10)); await sleep(200)
  const lb = await strip(s, 'display-light'); const lx = await handleX(s, 'display-light')
  await finger(s, lerp([lx, lb.cy + 18], [lb.x + lb.width * 0.5, lb.cy + 18], 10)); await sleep(200)
  const slid = await s.page.locator(`[data-testid="display-row-${n}"] .dsp-swatch`).evaluate(e => getComputedStyle(e).backgroundColor)
  await shot(s, 'W9-01-slid-by-finger')
  await s.page.getByTestId('display-save').click(); await sleep(400)
  const st = await state(s); await shot(s, 'W9-02-saved')
  check('W9 slid by a finger 18 above Colour and 18 below Brightness, then Save: saved, Save greyed, the keys on Colour', st.save === false && st.reset === true && st.active === 'display-hue', { slid, st: { save: st.save, reset: st.reset, active: st.active } })
  /* the real bell wears it */
  /* (v2: the bell is #sbBell or #notifyBell, whichever is in sight — the first walk's library, c299-lib bellSel) */
  const bellId = await s.page.evaluate(() => ['sbBell', 'notifyBell'].find(i => { const b = document.getElementById(i); return b && b.getBoundingClientRect().width > 0 }))
  await s.page.click('#' + bellId); await sleep(500); await shot(s, 'W9-03-real-bell')
  const bellNum = await s.page.evaluate(nm => { const l = [...document.querySelectorAll('[data-testid="bell-list"]')].find(x => !x.classList.contains('bl-preview') && x.getBoundingClientRect().height > 1); if (!l) return 'no list'; const e = [...l.querySelectorAll('*')].find(x => x.children.length === 0 && x.textContent.trim() === nm && x.getBoundingClientRect().width > 0); return e ? getComputedStyle(e).backgroundColor + ' / ' + getComputedStyle(e).color + ' / ' + getComputedStyle(e).borderTopColor : 'no ' + nm }, n)
  row('W9 the real bell wears the saved colour (its Show button for that squadron)', 'RECORD', { num: n, bellId, bellNum, slid })
  await s.page.keyboard.press('Escape'); await sleep(300)
  if (!(await s.page.getByTestId('display-reset').count())) { row('W9 Escape on the bell also closed the row', 'RECORD', {}); await s.page.locator(`[data-testid="display-row-${n}"] .dsp-rowbtn`).click(); await sleep(400) }
  /* Reset at the press */
  await s.page.getByTestId('display-reset').click().catch(() => {}); await sleep(400); await shot(s, 'W9-04-reset')
  const st2 = await state(s)
  check('W9 Reset: the starting colour at once, Reset greyed', st2.reset === false, { reset: st2.reset, save: st2.save })
  /* the phone's back arrow, and back in */
  await s.page.locator('.adm-back').click().catch(() => {}); await sleep(400); await shot(s, 'W9-05-back')
  await s.page.locator('#page-admin button.adm-cat', { hasText: /^\s*Display/ }).locator('visible=true').first().click(); await sleep(400); await shot(s, 'W9-06-in-again')
  row('W9 ‹ and back into Display', 'RECORD', { rows: await rows(s), errs: s.errs.slice(0, 3) })
  check('W9 no page errors through the round', s.errs.length === 0, { errs: s.errs.slice(0, 3) })
  await s.ctx.close()
}

await closeAll()
writeFileSync(join(OUT, 'summary.txt'), `pass ${pass} fail ${fail}\n`)
console.log(`\npass ${pass} fail ${fail} — ${OUT}`)
