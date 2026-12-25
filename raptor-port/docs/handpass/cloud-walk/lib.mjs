// Shared driver of the cloud walk "landing-2" (chat 598). v1
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
export const here = path.dirname(fileURLToPath(import.meta.url))
export const root = path.resolve(here, '../../..')
const { chromium, webkit } = createRequire(root + '/package.json')('playwright')
export const HOST = { new: 'http://localhost:4610/', main: 'http://localhost:4611/' }
export const PICS = path.join(here, 'pics'); fs.mkdirSync(PICS, { recursive: true })
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const lines = []
export const say = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); lines.push(s); console.log(s) }
export const flush = name => fs.appendFileSync(path.join(here, 'steps.txt'), `\n===== ${name}\n` + lines.splice(0).join('\n') + '\n')
// the demo accounts, read from the project's own browser-test helper, never written here
const src = fs.readFileSync(root + '/e2e/app.ts', 'utf8')
const cred = id => src.match(new RegExp(`'${id}', who === 'a' \\? '([^']*)' : '([^']*)'`)).slice(1)
const U = cred('#luser'), P = cred('#lpass')
export async function browser(engine = 'chrome', args = []) {
  return engine === 'webkit' ? webkit.launch() : chromium.launch({ executablePath: '/usr/bin/google-chrome', args })
}
export async function open(b, build, { w = 1229, h = 800, phone = false, dsf, reduced = false, state, native } = {}) {
  const ctx = await b.newContext({
    viewport: native ? null : { width: w, height: h }, ...(state ? { storageState: state } : {}), timezoneId: 'Etc/GMT-8', locale: 'en-GB',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
    ...(phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : {}), ...(dsf ? { deviceScaleFactor: dsf } : {}),
  })
  const start = Date.UTC(2026, 6, 13, 1, 0, 0)       // Monday 13 July 2026 09:00 at UTC+08:00
  await ctx.addInitScript(([t0]) => {
    const D = Date, k = '__t0'
    let s = D.now()
    try { s = +(sessionStorage.getItem(k) || s); sessionStorage.setItem(k, s) } catch { /* about:blank */ }
    const off = t0 - s
    class F extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off) } static now() { return D.now() + off } }
    globalThis.Date = F
  }, [start])
  const page = await ctx.newPage()
  page.errs = []; page.on('pageerror', e => page.errs.push(e.message))
  await page.goto(HOST[build]); page.phone = phone; page.build = build
  return page
}
export async function signIn(page, who = 'admin') {
  await page.waitForSelector('#luser')
  const i = who === 'admin' ? 0 : 1
  await page.fill('#luser', U[i]); await page.fill('#lpass', P[i])
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(400)
}
export async function go(page, to) {
  await page.evaluate(p => window.go(p), to); await page.waitForFunction(p => window.CURPAGE === p, to); await sleep(350)
}
export async function board(page, di = 2) {
  await page.evaluate(d => window.openScheduler(d), di); await page.waitForSelector('#schedBoard'); await sleep(400)
}
export const pic = async (page, name, o = {}) => { const f = name + (o.clip ? '.png' : '.jpg'); await page.screenshot({ path: path.join(PICS, f), ...(o.clip ? {} : { type: 'jpeg', quality: 72 }), ...o }); return f }
export const WORLD = build => (process.env.WALK_TMP || '/tmp') + '/world-' + build + '.json'
