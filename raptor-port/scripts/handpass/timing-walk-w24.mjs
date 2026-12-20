/* W24 — a tab behind another (chat 167; evidence sheet docs/handpass/2026-11-24-timing-readout.md).
   Why a script of its own: Playwright keeps every page it drives "visible", whatever is in front — chat 164's headless
   run, chat 165's real window off the screen, and chat 167's tries (tabs opened by the developer protocol, Playwright
   connected to a plainly started browser, its focus emulation switched off) all read "visible" in a tab behind another.
   A Chromium started plainly and driven ONLY through its developer port hides a tab behind another as his desktop does
   (proved first, chat 167). The window stays off the screen; `--disable-backgrounding-occluded-windows` keeps a window
   off the screen from counting as covered, so only the tab in front is visible.
   From raptor-port/, on a build already made: TW_OUT=<picture folder> node scripts/handpass/timing-walk-w24.mjs */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { bookWalk } from '../pc-places.mjs'
import { chromium, PRESS, readout, row, pageRows, waitRows, frames, judge, step, walk, until, need, browserError } from './timing-walk-lib.mjs'

const sockets = new Set()
let port
async function http(endpoint) {
  const r = await fetch('http://127.0.0.1:' + port + endpoint, { signal: AbortSignal.timeout(10000) })
  need(r.ok, endpoint + ' ' + r.status)
  return r.json()
}

function socket(url) {
  const w = new WebSocket(url)
  sockets.add(w)
  let id = 0
  const pending = new Map()
  function failed() {
    if (sockets.has(w)) browserError('Lost Chromium connection')
    for (const done of pending.values()) done({ error: { message: 'Disconnected' } })
  }
  w.onerror = w.onclose = failed
  w.onmessage = m => {
    const d = JSON.parse(m.data), p = d.params
    if (pending.has(d.id)) pending.get(d.id)(d)
    if (d.method === 'Runtime.exceptionThrown' || (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') ||
        (d.method === 'Log.entryAdded' && p.entry.level === 'error') || d.method === 'Network.loadingFailed' ||
        (d.method === 'Network.responseReceived' && p.response.status >= 400)) browserError(m.data.slice(0, 500))
  }
  const send = async (method, params = {}) => {
    await until(() => w.readyState === WebSocket.OPEN, 'Chromium socket', 10000)
    return new Promise((resolve, reject) => {
      const i = ++id
      const timer = setTimeout(() => { pending.delete(i); reject(Error('Timeout ' + method)) }, 30000)
      pending.set(i, d => {
        clearTimeout(timer)
        pending.delete(i)
        if (d.error) reject(Error(method + ' ' + d.error.message))
        else resolve(d)
      })
      w.send(JSON.stringify({ id: i, method, params }))
    })
  }
  return { send }
}

const VIS = `window.__vis = [[document.visibilityState, performance.now()]]
document.addEventListener('visibilitychange', () => window.__vis.push([document.visibilityState, performance.now()]))`
/* a page driven through its own developer-port socket, with the few calls the walk's helpers use */
async function tab(targetId) {
  const t = (await http('/json/list')).find(x => x.id === targetId)
  const s = socket(t.webSocketDebuggerUrl)
  for (const domain of ['Page', 'Runtime', 'Log', 'Network']) await s.send(domain + '.enable')
  await s.send('Page.addScriptToEvaluateOnNewDocument', { source: VIS })
  await s.send('Page.addScriptToEvaluateOnNewDocument', { source: PRESS })
  const page = {
    id: targetId,
    async evaluate(fn, arg) {
      const expression = typeof fn === 'function' ? `(${fn})(${arg === undefined ? '' : JSON.stringify(arg)})` : fn
      const r = await s.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'evaluate failed')
      return r.result.result.value
    },
    async goto(url) { const nav = await s.send('Page.navigate', { url }); need(!nav.result.errorText, nav.result.errorText) },
    async waitFor(test, ms = 60000) { await until(() => page.evaluate(test), String(test), ms) },
    async box(sel) { return page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); const x = b.x + b.width / 2, y = b.y + b.height / 2; return b.width && b.height && e.contains(document.elementFromPoint(x, y)) ? { x, y } : null }, sel) },
    async click(sel) {
      const b = await page.box(sel); if (!b) throw new Error('no ' + sel)
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s.send('Input.dispatchMouseEvent', { type, x: b.x, y: b.y, button: 'left', clickCount: type === 'mouseMoved' ? 0 : 1 })
    },
    async fill(sel, v) { await page.click(sel); await page.evaluate(sel => { const e = document.querySelector(sel); e.select && e.select() }, sel); await s.send('Input.insertText', { text: v }) },
    async front() { await s.send('Page.bringToFront') },
    async shot(dir, name) { const r = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(dir, name + '.png'), Buffer.from(r.result.data, 'base64')) },
  }
  return page
}

async function hiddenForThirty(page) {
  await page.waitFor(() => document.visibilityState === 'hidden' && window.__vis?.at(-1)[0] === 'hidden')
  await page.waitFor(() => performance.now() - window.__vis.at(-1)[1] >= 30000)
  await page.front()
  await page.waitFor(() => document.visibilityState === 'visible' && window.__vis.at(-1)[0] === 'visible')
  const vis = await page.evaluate(() => window.__vis)
  need(vis.at(-2)?.[0] === 'hidden' && vis.at(-1)[1] - vis.at(-2)[1] >= 30000, 'Hidden interval missing')
  return vis
}
async function loaded(page) {
  return until(async () => {
    const r = await readout(page)
    if (!r.open || !r.rows.some(x => x.label === 'Sign-in shown' && /^(at |under |not timed)/.test(x.value))) return
    pageRows(r)
    return r
  }, 'Sign-in shown reading')
}

async function exercise(base, dir) {
  const browser = socket((await http('/json/version')).webSocketDebuggerUrl)
  const newTab = async background => tab((await browser.send('Target.createTarget', { url: 'about:blank', background })).result.targetId)
  const page = await tab((await http('/json/list')).find(t => t.type === 'page').id)
  const other = await newTab(true)
  await page.goto(base + '/?timing')
  await page.waitFor(() => document.querySelector('#luser')?.offsetParent && document.visibilityState === 'visible')
  await loaded(page)
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.evaluate(() => window.__tw.arm('viewsched'))
  await page.click('#loginForm button[type=submit]')
  await page.waitFor(() => window.__tw.done > 0)
  await page.click('#topnav a[data-page="inputs"]')
  const before = pageRows(await waitRows(page, 0, 30000, 'Inputs'))
  need(before.length === 1, 'Need one positive control row')
  await page.evaluate(() => {
    window.__tw.arm('editsched')
    window.__framesBeforeHide = 0
    addEventListener('click', function count(e) {
      if (!e.isTrusted || !e.target.closest('#topnav a[data-page="editsched"]')) return
      function tick() {
        if (window.__vis.length === 1 && ++window.__framesBeforeHide < 3) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { capture: true, once: true })
  })
  await page.click('#topnav a[data-page="editsched"]')
  await other.front()
  await other.waitFor(() => document.visibilityState === 'visible')
  const vis = await hiddenForThirty(page)
  await page.waitFor(() => window.__tw.done > 0 && !!document.querySelector('#page-editsched.on #eWeek .day'))
  const [press, framesSeen] = await page.evaluate(() => [window.__tw.press, window.__framesBeforeHide])
  need(vis.map(x => x[0]).join() === 'visible,hidden,visible' && press > 0 && press <= vis[1][1],
    'No visible Edit Schedule press before hiding ' + JSON.stringify(vis))
  need(framesSeen < 3, 'Tab switched too late to interrupt the measurement')
  judge('hidden', true, JSON.stringify({ press, framesSeen, vis }))
  await frames(page)
  const after = pageRows(await readout(page))
  need(after.length, 'Lost the positive control row')
  // A wait spanning a hidden tab is dropped. The earlier Inputs row must still be there.
  judge('interval', JSON.stringify(after) === JSON.stringify(before), JSON.stringify({ before, after }))
  await page.shot(dir, 'hidden-and-back')
  await page.click('#topnav a[data-page="inputs"]')
  const back = pageRows(await waitRows(page, after, 30000, 'Inputs'))
  judge('resume', back.length === after.length + 1 && back[0].tag === 'opened before' &&
    JSON.stringify(back.slice(1)) === JSON.stringify(after), JSON.stringify(back))

  const timed = v => /^(at \d+\.\d|under 0\.1) s$/.test(v)
  for (const background of [true, false]) {
    const p = await newTab(background)
    if (!background) await p.front()
    await p.goto(base + '/?timing')
    await p.waitFor(() => !!window.__vis && !!document.querySelector('#luser'))
    const trace = background ? await hiddenForThirty(p) : await p.evaluate(() => window.__vis)
    need(trace.map(x => x[0]).join() === (background ? 'hidden,visible' : 'visible'), 'Wrong startup visibility')
    const r = await loaded(p)
    const values = ['Site answered', 'App loaded', 'Sign-in shown'].map(k => row(r, k).value)
    const key = background ? 'background' : 'front'
    judge(key, timed(values[0]) && values.slice(1).every(v => background ? v === 'not timed, tab not in front' : timed(v)),
      JSON.stringify({ trace, values }))
    await p.shot(dir, key + '-load')
  }
}

step('W24', 'hidden interval resume background front', async ({ base, dir }) => {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tw-w24-'))
  const ticket = await bookWalk()
  let ch, stopped = false, failure
  try {
    ch = spawn(chromium.executablePath(), ['--remote-debugging-port=0', '--user-data-dir=' + prof, '--no-first-run',
      '--no-default-browser-check', '--disable-backgrounding-occluded-windows', '--window-position=-3200,0',
      '--window-size=1366,850', 'about:blank'], { stdio: 'ignore', windowsHide: true })
    ch.on('error', e => { failure = e; browserError(String(e)) })
    ch.once('close', () => { stopped = true })
    const file = path.join(prof, 'DevToolsActivePort')
    port = await until(() => {
      need(!failure && !stopped, 'Chromium startup failed')
      return fs.existsSync(file) && Number(fs.readFileSync(file, 'utf8').split('\n')[0])
    }, 'Chromium port')
    await exercise(base, dir)
  } finally {
    for (const w of sockets) w.close()
    sockets.clear()
    try {
      if (ch && !stopped) {
        ch.kill()
        await until(() => stopped, 'Chromium shutdown', 10000)
      }
    } finally { ticket.finish(stopped) }
  }
})
await walk('w24', 'W24')
