// "Who put the red box on" (chat 620), drawn on the running app: the History bubble and dot of a row's red box and
// information only, and their lines in the Changes window. Every change is made by real presses on the Scheduler Board;
// only what the app does not write yet is laid in, from the app's own nodes with their words changed.
// Run from raptor-port/, after a build:
//   WALK_PORT=auto WALK_BROWSERS=1 HP_SHOTS=<folder> node --import ./scripts/pc-browser.mjs docs/mock/2026-12-28-mark-lines/draw.mjs [d|p|dp]
import { mkdirSync } from 'node:fs'
import { chromium, webkit } from '@playwright/test'
import { walkPreview, launchWalk, walkAddress, finishWalk } from '../../../scripts/handpass/walk-late.mjs'

const OUT = process.env.HP_SHOTS; if (!OUT) throw Error('HP_SHOTS is not set'); mkdirSync(OUT, { recursive: true })
const WHICH = process.argv[2] || 'dp'
const FRI = 4, B = '#schedBoard ', MARK = '2px dashed #b98cff'   // the drawn-part mark of the pages of 26 and 27 Dec
const log = (...a) => console.log(...a)
const fails = []; const must = (ok, what) => { log(ok ? '  ok ' : '  FAIL', what); if (!ok) fails.push(what) }

async function start(size) {
  const phone = size === 'p'
  const browser = await launchWalk(walkPreview(), phone ? webkit : chromium, { headless: true })
  const ctx = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, timezoneId: 'Asia/Singapore', locale: 'en-GB' }
    : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2, timezoneId: 'Asia/Singapore', locale: 'en-GB' })
  const page = await ctx.newPage()
  page.on('pageerror', e => { log('PAGEERROR', e.message); fails.push('page error ' + e.message) })
  page.on('response', r => { if (r.status() >= 400) { log('HTTP', r.status(), r.url()); fails.push('HTTP ' + r.status()) } })
  /* the afternoon before the Friday shown, so the times read as they would for him */
  await page.clock.install({ time: new Date('2026-07-16T14:05:00+08:00') })
  await page.goto(walkAddress(browser) + '/')
  await page.addStyleTag({ content: '*{scroll-behavior:auto !important}' })
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await page.waitForTimeout(600)
  const s = { size, phone, page, browser }
  s.vis = sel => page.locator(sel).filter({ visible: true }).first()
  s.wait = ms => page.waitForTimeout(ms)
  s.hit = async (sel, ms = 500) => {
    const el = s.vis(sel); await el.waitFor({ state: 'visible', timeout: 8000 })
    await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await s.wait(150)
    await (phone ? el.tap() : el.click()); await s.wait(ms)
  }
  s.min = n => page.clock.fastForward(n * 60000)
  s.shot = async (name, clip) => { await page.screenshot({ path: `${OUT}/${name}-${size}.png`, ...(clip ? { clip } : {}) }); log('  shot', name + '-' + size, clip ? JSON.stringify(clip) : '') }
  s.toast = () => page.evaluate(() => { const t = document.getElementById('toastEl'); return t && t.textContent })
  return s
}

const name = i => `${B}[data-bfld="ap:${FRI}.${i}.prog"]`
const box = (s, sel) => s.vis(sel).evaluate(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
const now = s => s.page.evaluate(() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getDate()}/${d.getMonth() + 1} ${p(d.getHours())}:${p(d.getMinutes())}` })
const rowsOf = s => s.page.evaluate(() => [...document.querySelectorAll('#schedBoard [data-bfld^="ap:4."][data-bfld$=".prog"]')].filter(e => e.offsetWidth).map(e => e.value))
const noToast = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (t) t.style.display = 'none' })
async function typeTime(s, key, v) {
  const sel = `${B}[data-bfld="${key}"]`, el = s.vis(sel)
  await s.hit(sel, 200); await el.fill(v); await el.evaluate(e => e.blur()); await s.wait(500)
}

/* Friday signed and published, by its own boxes */
async function publish(s) {
  const { hit, vis, wait } = s
  if (s.phone) { await hit('#burger'); await hit('#drawer [data-page="editsched"]') } else await hit('#topnav [data-page="editsched"]')
  await hit(`#eWeek [data-sbday="${FRI}"]`, 900)
  for (const b of ['cur', 'sked', 'plan', 'appr']) {
    const el = vis(`${B}[data-sign="${b}"]`)
    const v = await el.evaluate(e => { const o = [...e.options].filter(x => x.value && !x.disabled); return (o.find(x => /Hunter|Saber/.test(x.textContent)) || o[0] || {}).value })
    await el.selectOption(v); await wait(400)
  }
  await hit(`${B}[data-beak="${FRI}"]`, 900)
  must((await vis(`${B}.verchip`).textContent()).includes('ORIG'), 'Friday is published')
}
/* the beer call dragged by its grip to above SQN PT */
async function drag(s) {
  const { page } = s, grip = i => `${B}[data-move="mv:p.${FRI}.${i}"] .sb-grip`
  await s.vis(grip(1)).evaluate(e => e.scrollIntoView({ block: 'center' })); await s.wait(300)
  const from = await box(s, grip(2)), to = await box(s, `${B}[data-move="mv:p.${FRI}.1"]`)
  await page.mouse.move(from.x + from.w / 2, from.y + from.h / 2); await page.mouse.down(); await s.wait(500)
  await page.mouse.move(from.x + 20, from.y - 10, { steps: 5 }); await page.mouse.move(from.x + 20, to.y + 5, { steps: 12 }); await s.wait(300)
  await page.mouse.up(); await s.wait(800)
  const rows = await rowsOf(s); log('  rows', JSON.stringify(rows)); must(rows[1].startsWith('MASS'), 'the row stands in its new place')
}
/* THE PATTERNS, from a day of their own: a real group of two from-to lines, and a real "Auto sorted" line under "The day" */
async function patterns(size) {
  const s = await start(size)
  await publish(s); await typeTime(s, `ap:${FRI}.2.str`, '1730'); await typeTime(s, `ap:${FRI}.2.end`, '1830')
  await drag(s); await s.hit(`${B}[data-sortsec="p.${FRI}"]`, 700); await s.hit('#sbHist', 800)
  const t = await s.page.evaluate(() => {
    const two = [...document.querySelectorAll('.chgwin .cw-g')].find(x => /MASS DEBRIEF/.test(x.textContent))
    const auto = [...document.querySelectorAll('.chgwin .cw-gl .cw-l')].find(l => /Auto sorted/.test(l.textContent))
    return { two: two && two.outerHTML, auto: auto && auto.outerHTML, day: auto && auto.closest('.cw-g').querySelector('.cw-ghname').textContent }
  })
  log('  PATTERNS', JSON.stringify(t)); must(t.two && t.auto && /^The day/.test(t.day), 'both patterns are the app\'s own, "Auto sorted" under "The day"')
  await s.browser.close(); return t
}
/* the day pictured: published, then SQN PT cancelled, a row dragged, SODB red-boxed */
async function stage(s) {
  const { hit, min } = s
  await publish(s); await min(6)
  await hit(`${B}[data-pcx="${FRI}.1"]`); await hit('#cxPop [data-cxq="WX"]', 200); await hit('#cxSave', 700); log('  cancel ->', await s.toast())
  await min(5); await drag(s); s.moveAt = await now(s)
  await min(4); await hit(`${B}[data-pflag="${FRI}.0"]`, 700); log('  red box ->', await s.toast()); s.redAt = await now(s)
}

async function bubbles(s) {
  const { page, hit, phone } = s
  await hit('#sbHist', 800); must(await page.locator('.chgwin').isVisible(), 'History is on: the Changes window is open')
  if (phone) await hit('.chgwin .win-hide', 500)
  else { /* the window out of the way, by its own bar */
    const b = await box(s, '.chgwin .win-bar'); await page.mouse.move(b.x + 120, b.y + 14); await page.mouse.down(); await page.mouse.move(1390, 500, { steps: 12 }); await page.mouse.up(); await s.wait(300)
  }
  await noToast(s); await s.vis(name(1)).evaluate(e => e.scrollIntoView({ block: 'center' })); await s.wait(300)
  const panel = async () => { const a = await box(s, name(0)); return phone ? { x: 0, y: a.y - 98, width: 402, height: 366 } : { x: 10, y: a.y - 96, width: 640, height: 214 } }
  const over = async i => {
    if (phone) await s.vis(name(i)).tap()
    else { await page.mouse.move(5, 5); const r = await box(s, name(i)); await page.mouse.move(r.x + 60, r.y + r.h / 2, { steps: 4 }) }
    await s.wait(400)
  }
  const dotted = i => s.vis(name(i)).evaluate(e => e.hasAttribute('data-histdot'))
  /* today: the cancelled row's own bubble and dot */
  await over(2)
  const real = await page.evaluate(() => { const b = document.querySelector('.histbub'); return b && { html: b.outerHTML, text: b.innerText, h: b.offsetHeight } })
  log('  the real bubble:', JSON.stringify(real))
  must(!!real && /CX DUE WX/.test(real.text), 'the cancelled row answers with "CX DUE WX"'); must(await dotted(2), 'and its name wears the gold dot')
  await s.shot('1-cancelled-real', await panel())
  /* today: nothing on the red-boxed row */
  await over(0); must(!(await page.locator('.histbub').count()) && !(await dotted(0)), 'today the red-boxed row has no dot and no bubble')
  await s.shot('0-redbox-today', await panel())
  /* drawn: the app's own dot attribute on its name, and the app's own bubble re-lettered, placed by the app's own rule
     (ui/histbubble.ts place: 8px above the box, its left edge on the box's) */
  const d = await page.evaluate(([sel, html, when, mark]) => {
    const el = [...document.querySelectorAll(sel)].find(e => e.offsetWidth)
    el.setAttribute('data-histdot', '')
    const w = document.createElement('div'); w.innerHTML = html; const b = w.firstElementChild; b.id = 'mkBub'
    b.querySelector('.hb-what').textContent = b.querySelector('.hb-what').textContent.replace('SQN PT', 'SODB')
    b.querySelector('.hb-chg').innerHTML = 'red box <b>off</b> <i class="hbar">→</i> <b>on</b>'
    b.querySelector('.hb-who').textContent = 'Saber · ' + when
    b.style.outline = mark; b.style.outlineOffset = '3px'; b.style.left = '0px'; b.style.top = '0px'; document.body.appendChild(b)
    const r = el.getBoundingClientRect()
    b.style.left = Math.round(Math.max(6, Math.min(innerWidth - b.offsetWidth - 6, r.left))) + 'px'; b.style.top = Math.round(r.top - b.offsetHeight - 8) + 'px'
    const c = document.createElement('div'); c.id = 'mkDot'
    c.style.cssText = `position:fixed;z-index:438;box-sizing:border-box;width:20px;height:20px;border:${mark};border-radius:50%;pointer-events:none;left:${r.right - 18}px;top:${r.bottom - 18}px`
    document.body.appendChild(c)
    return { text: b.innerText, h: b.offsetHeight, top: b.getBoundingClientRect().top }
  }, [name(0), real.html, s.redAt, MARK])
  log('  drawn', JSON.stringify(d)); must(d.h === real.h && d.top >= 0, 'the drawn bubble is as tall as the real one, and on the screen')
  await s.shot('2-redbox-drawn', await panel())
  must(await page.locator('#mkBub').isVisible() && await dotted(0), 'the drawn bubble and dot stood through the picture')
  await page.evaluate(sel => { document.querySelectorAll('#mkBub,#mkDot').forEach(e => e.remove()); document.querySelectorAll(sel).forEach(e => e.removeAttribute('data-histdot')); document.activeElement?.blur?.() }, name(0))
}

async function windowLines(s) {
  const { page, hit, phone, min } = s
  await min(2); await hit(`${B}[data-pinfo="${FRI}.0"]`, 700); log('  info ->', await s.toast()); const infoAt = await now(s)
  log('  heading', await page.evaluate(() => [...document.querySelectorAll('#schedBoard .dpend')].filter(e => e.offsetWidth).map(e => e.textContent.trim()).join(' / ')))
  await noToast(s); if (phone) await hit('.chgwin .cw-barbtn', 600); else { /* brought back up by its bar, so all of it is on the screen */ const b = await box(s, '.chgwin .win-bar'); await page.mouse.move(b.x + 120, b.y + 14); await page.mouse.down(); await page.mouse.move(b.x + 40, 220, { steps: 12 }); await page.mouse.up(); await page.mouse.move(5, 5); await s.wait(300) }
  const list = () => page.evaluate(() => document.querySelector('.chgwin').innerText.split('\n').filter(Boolean).join(' / '))
  const was = await list(); log('  THE WINDOW TODAY:', was)
  must(!/red box|information only|order changed/.test(was), 'today the window says nothing of the three')
  const clip = async () => { const b = await box(s, '.chgwin'); return { x: Math.max(0, b.x - 8), y: b.y - 8, width: Math.min(b.w + 16, phone ? 402 : 1536), height: Math.min(b.h + 16, page.viewportSize().height - b.y + 8) } }
  await s.shot('3-window-today', await clip())
  await page.evaluate(([infoAt, redAt, moveAt, mark, pat]) => {
    const body = document.querySelector('.chgwin .cw-body')
    const day = [...body.querySelectorAll('.cw-g')].find(x => x.querySelector('.cw-ghname')?.textContent.startsWith('The day'))
    const node = html => { const w = document.createElement('div'); w.innerHTML = html; return w.firstElementChild }
    const ring = e => { e.style.outline = mark; e.style.outlineOffset = '-3px'; e.dataset.mk = '1' }
    /* SODB: the app's own two-line group, re-lettered */
    const sodb = node(pat.two)
    sodb.querySelector('.cw-ghname').firstChild.textContent = 'Programme · SODB '
    sodb.querySelector('.cw-ghwhen').textContent = infoAt.split(' ')[1]
    const put = (l, tag, a, b, at) => { l.querySelector('.cw-det').textContent = tag; l.querySelector('.cw-txt s').textContent = a; l.querySelector('.cw-txt b').textContent = b; l.querySelector('.cw-who').textContent = 'Saber · ' + at; ring(l) }
    const ls = sodb.querySelectorAll('.cw-l'); put(ls[0], 'information only', 'no', 'yes', infoAt); put(ls[1], 'red box', 'off', 'on', redAt)
    /* the day: the app's own "Auto sorted" line, re-lettered */
    const ln = node(pat.auto); ln.querySelector('.cw-txt').textContent = 'Programme · order changed'; ln.querySelector('.cw-who').textContent = 'Saber · ' + moveAt; ring(ln)
    day.querySelector('.cw-gl').prepend(ln)
    const n = day.querySelector('.cw-ghn'); n.textContent = n.textContent.replace(/[0-9]+/, x => +x + 1); day.querySelector('.cw-ghwhen').textContent = moveAt.split(' ')[1]
    body.prepend(day); body.prepend(sodb)   // the latest change on top, as the window orders its groups
    const c = document.querySelector('.chgwin .win-tab .c'); c.textContent = +c.textContent + 3
    body.scrollTop = 0
  }, [infoAt, s.redAt, s.moveAt, MARK, s.pat])
  await s.wait(200); log('  DRAWN:', await list())
  await s.shot('4-window-drawn', await clip())
  must(await page.locator('.chgwin [data-mk]').count() === 3, 'the three drawn lines stood through the picture')
  const fit = await page.evaluate(() => { const b = document.querySelector('.chgwin .cw-body'), r = b.getBoundingClientRect(); return { sideways: b.scrollWidth > b.clientWidth, inView: [...b.querySelectorAll('[data-mk]')].every(e => e.getBoundingClientRect().bottom <= r.bottom + 1), tall: [...b.querySelectorAll('[data-mk]')].map(e => e.offsetHeight) } })
  await hit('.chgwin .win-tab:nth-child(2)', 500); log('  TO GO OUT, the app today:', await list())
  log('  fits', JSON.stringify(fit)); must(!fit.sideways && fit.inView, 'the three lines are in view, nothing runs sideways')
}

async function run(size) {
  log('==', size); let s
  try { const pat = await patterns(size); s = await start(size); s.pat = pat; await stage(s); await bubbles(s); await windowLines(s) }
  catch (e) { log('ERR', String(e.stack || e).slice(0, 1200)); fails.push(String(e).slice(0, 200)); await s?.shot('err').catch(() => {}) }
  await s?.browser.close()
}
for (const z of WHICH) await run(z)
log(fails.length ? 'FAILED ' + fails.join(' | ') : 'ALL OK')
await finishWalk(fails.length ? 1 : 0)
