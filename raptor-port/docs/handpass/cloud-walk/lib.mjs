/* Walker B's shared helper (cloud walk 598): real presses only; state is read off the screen. */
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const pw = createRequire(path.resolve(HERE, '../../../package.json'))('playwright')
export const PICS = process.env.PICS || path.join(HERE, 'pics')
fs.mkdirSync(PICS, { recursive: true })
export const URL_ = process.env.APP || 'http://localhost:4610/'
export const sleep = ms => new Promise(r => setTimeout(r, ms))
let B = []
export async function open({ phone = false, webkit = false } = {}) {
  const b = webkit ? await pw.webkit.launch() : await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
  B.push(b)
  const ctx = await b.newContext({ viewport: phone ? { width: 402, height: 874 } : { width: 1536, height: 864 }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, timezoneId: 'Etc/GMT-8', locale: 'en-GB' })
  const p = await ctx.newPage(); p.phone = phone; p.ver = b.version()
  p.errs = []; p.on('pageerror', e => p.errs.push(String(e).slice(0, 200)))
  await p.clock.install({ time: new Date('2026-07-13T09:00:00+08:00') }); 
  await p.goto(URL_); await p.waitForSelector('#luser')
  await login(p, 'admin'); return p
}
export async function login(p, who) {
  await p.fill('#luser', who === 'admin' ? 'ad' : 'us'); await p.fill('#lpass', who === 'admin' ? 'a' : 'us')
  await p.click('#loginForm button[type=submit]'); await p.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(500)
}
export async function closeAll() { for (const b of B) await b.close().catch(() => {}); B = [] }
export const vis = (p, s) => p.locator(s).filter({ visible: true }).first()
export async function press(p, s) {
  const l = typeof s === 'string' ? vis(p, s) : s
  await l.waitFor({ state: 'visible', timeout: 6000 })
  await l.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'nearest' })); await sleep(120)
  const b = await l.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2
  if (p.phone) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y)
  await sleep(350)
}
export async function page(p, n) {
  if (p.phone) { await press(p, '#burger'); await press(p, `#drawer [data-page="${n}"]`) } else await press(p, `#topnav [data-page="${n}"]`)
  await sleep(500)
}
export async function board(p, di) { await page(p, 'editsched'); await press(p, `#eWeek [data-sbday="${p.phone ? 0 : di}"]`); await p.waitForSelector('#sbBoard', { timeout: 6000 }); await sleep(500); if (p.phone && di) await toDay(p, di) }
export async function toDay(p, di) {
  if (!p.phone) return press(p, `#schedBoard [data-sbtab="${di}"]`)
  for (let i = 0; i < 8; i++) { const c = await curDay(p); if (c === di) return; await press(p, c > di ? '#sbPrevDay' : '#sbNextDay') }
}
export const curDay = p => p.evaluate(() => +(document.querySelector('#sbBoard [data-wvadd]')?.getAttribute('data-wvadd') ?? -1))
export async function addWave(p, di, kind) {
  const sel = '#sbBoard [data-move^="mv:w.' + di + '."]'
  const ids = () => p.evaluate(s => [...new Set([...document.querySelectorAll(s)].map(e => +e.dataset.move.split('.')[2]))], sel)
  const was = await ids()
  await press(p, `#sbBoard [data-wvadd="${di}"]`)
  await press(p, `.wavemenu [data-wmkind="${kind}"]`); await sleep(500)
  const now = await ids(); const n = now.filter(i => !was.includes(i)); if (n.length !== 1) throw Error('addWave ' + was + ' -> ' + now)
  return n[0]
}
/* a typed time, then a press outside the box */
export async function type(p, sel, v) {
  await press(p, sel); await sleep(200)
  await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace')
  if (v) await p.keyboard.type(v)
  await outside(p); await sleep(450)
  return vis(p, sel).evaluate(e => e.value ?? e.textContent)
}
export async function outside(p) {
  /* a dead spot: the word "Go n" at the head of the wave being typed in; on the week, the day's DRAFT chip's row */
  const l = await p.evaluateHandle(() => { const a = document.activeElement; const g = a?.closest('.sb-go'); return g ? g.querySelector('.sb-go-h > span:not(.wvgrip)') : null })
  const e = l.asElement()
  if (e) { await e.evaluate(x => x.scrollIntoView({ block: 'center' })); await sleep(100); const q = await e.boundingBox(); p.phone ? await p.touchscreen.tap(q.x + 6, q.y + q.height / 2) : await p.mouse.click(q.x + 6, q.y + q.height / 2); return }
  await p.evaluate(() => document.activeElement?.blur())
}
export const bf = (g, k, f = 0, d) => `#sbBoard [data-bfld="ff:${d}.${g}.${f}.${k}"]`
export async function pic(p, n) { await p.screenshot({ path: path.join(PICS, n + '.png') }) }
/* the crew list as drawn: names, struck or not, the reason */
export const roster = p => p.evaluate(() => [...document.querySelectorAll('#sbRoster .rpuck[data-person]')].filter(e => e.offsetWidth).map(e => ({ id: e.dataset.person, t: e.textContent.trim(), cls: e.className, title: e.title || e.getAttribute('aria-label') || '' })))
export const seat = (di, g, f, a, s) => `#sbBoard [data-slot="${di}.${g}.${f}.${a}.${s}"]`
/* press a seat (arming it) and read the crew list; on a phone the list slides in */
export const armed = p => p.evaluate(() => { const e = [...document.querySelectorAll('#sbRoster .ros-arm')].find(x => x.offsetWidth); return e ? e.textContent.trim() : '' })
export async function arm(p, sel) { await press(p, sel); await sleep(300); if (!(await armed(p))) { await press(p, sel); await sleep(300) } if (!(await armed(p))) throw Error('seat not armed ' + sel); return roster(p) }
export const who = (r, ...ids) => ids.map(i => { const x = r.find(e => e.id === i); return x ? x.title + (/ no\b/.test(x.cls) ? ' [STRUCK]' : '') : i + ' NOT IN LIST' }).join(' ; ')
export const warns = (p, re = /./) => p.evaluate(r => [...document.querySelectorAll('#sbWarn .wln-t')].map(e => e.textContent.trim()).filter(t => new RegExp(r).test(t)), re.source)
export const seated = (p, sel) => p.evaluate(s => [...document.querySelectorAll(s + ' [data-person]')].map(e => e.dataset.person + ' “' + e.title + '”').join('; ') || 'EMPTY', sel)
export const toast = p => p.evaluate(() => [...document.querySelectorAll('.toast,#toast,[role=status]')].filter(e => e.offsetWidth && getComputedStyle(e).opacity > 0.1).map(e => e.textContent.trim()).filter(Boolean).join(' / '))
