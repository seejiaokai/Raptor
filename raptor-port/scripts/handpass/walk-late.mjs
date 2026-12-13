// [PC-PLACES] step 2 (D3994, D4000). A fixed wait can finish before the
// page has caught up. Keep this evidence beside the picture, out of the
// walk's log and exit status, so step 3 can compare the original logs.
import { appendFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { createPC, liveDriver, ownExclusive, startJob } from '../pc-places.mjs'

// One booking per launch, including two browsers in the same process.
// A live walk renews only on driver actions, never on a background tick.
const addresses = new WeakMap()
export const walkAddress = browser => addresses.get(browser)
let localPC, automatic, opening
const rawLaunch = Symbol.for('raptor.bookedLaunch')
const launch = (engine, options) => (engine[rawLaunch] || engine.launch).call(engine, options)
let redeemed
export function walkBooking() {
  const id = process.env.WALK_BOOKING
  if (!id || redeemed === id) return
  redeemed = id
  return id
}

export async function launchWalk(base, engine, options, pc, preview) {
  if (process.env.CI !== undefined || ownExclusive()) {
    if (!base) throw Error('Set WALK_PORT to the served port inside an exclusive run or on GitHub.')
    const browser = await launch(engine, options)
    addresses.set(browser, base)
    return browser
  }
  pc ??= localPC ??= createPC()
  const live = process.env.WALK_LIVE === '1'
  const kind = (live ? 'live ' : 'walk ') + basename(process.argv[1] || 'interactive')
  const url = base && new URL(base)
  const job = { type: live ? 'live' : 'walk', kind,
    port: url ? Number(url.port || (url.protocol === 'https:' ? 443 : 80)) : undefined }
  // Concurrent opens wait for the first preview. Each still books a browser.
  let unlock, origin
  if (!base) {
    while (opening) await opening
    opening = new Promise(resolve => { unlock = resolve })
    if (automatic) job.port = automatic.port
  }
  if (!live) job.booking = walkBooking()
  let ticket, ensure, browser, finished = false
  function finish(passed) {
    if (finished) return
    finished = true
    if (live) ensure?.close(passed)
    else ticket?.finish(passed)
    if (origin && --origin.users === 0) {
      automatic = undefined
      origin.server.close().catch(e => console.error(e.message))
    }
  }
  try {
    ticket = live ? await pc.book(job) : await startJob(job, pc)
    ensure = live && liveDriver(pc, ticket)
    if (!base) {
      if (!automatic) {
        preview ??= (await import('vite')).preview
        const server = await preview({ configFile: false, preview: { port: ticket.port, strictPort: true } })
        automatic = { server, port: ticket.port, users: 0 }
      }
      origin = automatic
      origin.users++
      base = 'http://localhost:' + ticket.port
    }
    browser = await launch(engine, options)
    addresses.set(browser, base)
    if (live) protectPresses(browser, ensure)
    // A disconnect alone cannot establish that the script succeeded.
    browser.once('disconnected', () => finish(false))
    if (browser.close && !live) {
      const close = browser.close.bind(browser)
      browser.close = async (...args) => {
        await close(...args)
        ticket.completed()
      }
    }
    return browser
  } catch (e) {
    try { await browser?.close() } finally { finish(false) }
    throw e
  } finally { if (unlock) { opening = undefined; unlock() } }
}

// The Playwright transport is shared by browsers. Follow each message
// up to its own browser, including locators, frames, mouse and keyboard.
const leases = new WeakMap()
const guarded = new WeakSet()
function protectPresses(browser, ensure) {
  const connection = browser._connection
  if (!connection?.sendMessageToServer) throw Error('Cannot check live presses. Restart with node scripts/gatelock.mjs exec under an exclusive hold.')
  leases.set(browser, ensure)
  if (guarded.has(connection)) return
  guarded.add(connection)
  const send = connection.sendMessageToServer
  connection.sendMessageToServer = async function (target, method, ...args) {
    if (/^(?:click|dblclick|tap|press|type|fill|check|uncheck|selectOption|setInputFiles|dragAndDrop|focus|hover|goto|reload|goBack|goForward|keyboard(?:Down|Up|InsertText|Type|Press)|mouse(?:Down|Up|Click|Wheel)|touchscreenTap)$/.test(method)) {
      for (let owner = target; owner; owner = owner._parent) {
        if (leases.has(owner)) { await leases.get(owner)(); break }
      }
    }
    return send.call(this, target, method, ...args)
  }
}

// Check at each driver's import, even when another driver already loaded
// this shared module. A stale address can give a clean walk of the wrong build.
export function walkPreview(defaultPort) {
  const { HP_URL, WALK_PORT } = process.env
  const port = WALK_PORT ?? defaultPort
  const help = 'Set HP_URL to a localhost address or run "node scripts/gatelock.mjs port" and set WALK_PORT to the number it gives you (1024–65535).'
  if (HP_URL === undefined) {
    if (port === 'auto') return null
    if (/^\d+$/.test(port) && Number(port) >= 1024 && Number(port) <= 65535) return 'http://localhost:' + Number(port)
    throw new Error(help)
  }
  let url
  try { url = new URL(HP_URL) } catch { throw new Error(help) }
  if (!['http:', 'https:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error(help)
  }
  const urlPort = url.port || (url.protocol === 'https:' ? '443' : '80')
  if (WALK_PORT !== undefined && (!/^\d+$/.test(WALK_PORT) || Number(WALK_PORT) !== Number(urlPort))) {
    throw new Error(`HP_URL uses port ${urlPort} but WALK_PORT is ${WALK_PORT}. Clear HP_URL or set it to the assigned port.`)
  }
  return HP_URL
}

const contexts = new WeakSet()
const readers = new WeakMap()
const locatorPrototypes = new WeakSet()
const groups = new Map()
// M5 confirmed 250 ms on the driver alone.
const limit = Number(process.env.WALK_LATE_MS)
const limitMs = Number.isFinite(limit) && limit > 0 ? limit : 250

process.once('exit', () => {
  for (const [folder, g] of groups) {
    if (!g.late) continue
    try {
      console.error(`walk lateness: ${g.late} of ${g.total} pictures taken while the PC ran late (worst ${g.worst} ms, limit ${limitMs} ms) — re-run this group: ${folder}`)
    } catch {}
  }
})

// Playwright serializes this function into each document, so it cannot
// refer to the driver's variables. Navigation starts a fresh clock.
function pageClock() {
  if (window.__raptorWalkTick || (window.top && window !== window.top)) return
  // A script can replace the page clock after navigation. Keep the real
  // clock and epoch so we can separate ticks during capture from earlier ones.
  const now = performance.now.bind(performance)
  const origin = performance.timeOrigin ?? Date.now() - now()
  let last = now(), recent = null
  let lastBefore = origin + last
  const ticks = []
  setInterval(() => {
    const time = now()
    ticks.push({ at: origin + time, delay: Math.max(0, Math.round(time - last - 100)) })
    last = time
  }, 100)
  window.__raptorWalkTick = (cutoff = origin + now()) => {
    let count = 0, worst = 0
    for (const tick of ticks) {
      if (tick.at > cutoff) break
      lastBefore = tick.at
      recent = tick.delay
      worst = Math.max(worst, recent)
      count++
    }
    ticks.splice(0, count)
    // The next tick may already be overdue at the instant of capture.
    return { pageMs: Math.max(worst, Math.round(cutoff - lastBefore - 100)), pageRecentMs: recent }
  }
}

async function readPage(page, fn, at) {
  let timer
  try {
    return await Promise.race([
      page.evaluate(fn, at),
      new Promise(resolve => { timer = setTimeout(() => resolve(null), 1000) }),
    ])
  } catch { return null } finally { clearTimeout(timer) }
}

async function picture(page, options, take) {
  const readNode = readers.get(page)
  if (!readNode || typeof options?.path !== 'string') return take()
  const started = Date.now()
  const before = readNode()
  // Let the original screenshot succeed or fail exactly as it would alone.
  const result = await take()
  try {
    // A stall during capture belongs here, even on the walk's last picture.
    const nodeMs = Math.max(before, readNode())
    const at = new Date(started).toISOString()
    const sample = await readPage(page, cutoff => window.__raptorWalkTick?.(cutoff), started)
    const pageMs = sample?.pageMs ?? null, pageRecentMs = sample?.pageRecentMs ?? null
    const folder = dirname(resolve(options.path)), picture = basename(options.path)
    // M5: even unloaded, the page's own tick can exceed 250 ms.
    const late = nodeMs > limitMs
    const group = groups.get(folder) || { total: 0, late: 0, worst: 0 }
    group.total++
    if (late) group.late++
    group.worst = Math.max(group.worst, nodeMs)
    groups.set(folder, group)
    appendFileSync(join(folder, 'walk-lateness.jsonl'),
      JSON.stringify({ picture, at, nodeMs, pageMs, pageRecentMs, limitMs, late }) + '\n')
  } catch {}
  return result
}

// Direct and chained locators share a prototype even across contexts.
function watchLocators(page) {
  const proto = Object.getPrototypeOf(page.locator(':root'))
  if (locatorPrototypes.has(proto)) return
  const take = proto.screenshot
  proto.screenshot = function (options) {
    const owner = this.page()
    if (!readers.has(owner)) return take.call(this, options)
    return picture(owner, options, () => take.call(this, options))
  }
  locatorPrototypes.add(proto)
}

export async function watchLateness(ctx) {
  try {
    if (contexts.has(ctx)) return
    contexts.add(ctx)
    let due = performance.now() + 100, worst = 0
    const timer = setInterval(() => {
      const now = performance.now()
      worst = Math.max(worst, now - due)
      due = now + 100
    }, 100)
    timer.unref()
    ctx.once?.('close', () => clearInterval(timer))
    const readNode = () => {
      const now = performance.now()
      const value = Math.max(worst, now - due)
      // If the tick hasn't fired yet, count only any further delay when it does.
      due = Math.max(due, now)
      worst = 0
      return Math.round(value)
    }
    const watch = page => {
      try {
        if (readers.has(page)) return
        const take = page.screenshot.bind(page)
        readers.set(page, readNode)
        page.screenshot = options => picture(page, options, () => take(options))
        if (page.locator) watchLocators(page)
      } catch {}
    }
    ctx.on('page', watch)
    try { await ctx.addInitScript(pageClock) } catch {}
    for (const page of ctx.pages()) {
      watch(page)
      await readPage(page, pageClock)
    }
  } catch {}
}
