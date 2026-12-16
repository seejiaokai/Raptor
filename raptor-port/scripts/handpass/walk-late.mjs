// [PC-PLACES] step 2 (D3994, D4000). A fixed wait can finish before the
// page has caught up. Keep this evidence beside the picture, out of the
// walk's log and exit status, so step 3 can compare the original logs.
import { appendFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { bookWalk, ownExclusive, endWalks, walkCrashed, servedBuild, hasWalk } from '../pc-places.mjs'

// End a walk: close its browsers, return its places, then exit with the code
// (ownership plan R3, D4030). Unlike process.exit with browsers still open,
// nothing is left holding places, and no line after it runs.
export async function finishWalk(code) {
  const final = code ?? process.exitCode ?? 0
  // A crash while the browsers close must override an earlier success.
  try {
    await endWalks(final)
    // Give Node a turn to report a rejection from the last disconnect.
    await new Promise(resolve => setImmediate(resolve))
  } finally { process.exit(walkCrashed() ? (final || 1) : final) }
}

const addresses = new WeakMap()
export const walkAddress = browser => addresses.get(browser)
const rawLaunch = Symbol.for('raptor.bookedLaunch')

export async function launchWalk(base, engine, options, pc, preview) {
  const launch = engine[rawLaunch] || engine.launch
  let ticket
  try {
    if (process.env.CI === undefined && (hasWalk(pc) || !ownExclusive())) {
      const port = base ? Number(new URL(base).port) : undefined
      if (base && !port) throw Error('Specify the reserved preview port.')
      ticket = await bookWalk(pc, port)
    }
    if (!base && ticket?.inherited && process.env.RAPTOR_WALK_PREVIEW === String(ticket.port))
      base = 'http://localhost:' + ticket.port
    if (!base) {
      if (!ticket) throw Error('Set WALK_PORT to the served port inside a heavy run or on GitHub.')
      const port = ticket.port
      // With no injected preview, the real one refuses when there is no build (D4030).
      const server = await ticket.preview(() => preview
        ? preview({ configFile: false, preview: { port: port || 4600, strictPort: !!port } })
        : servedBuild(port))
      if (ticket.port) process.env.RAPTOR_WALK_PREVIEW = String(ticket.port)
      base = 'http://localhost:' + (server.httpServer?.address().port ?? ticket.port)
    }
    const browser = await launch.call(engine, options)
    addresses.set(browser, base)
    await ticket?.track(browser, 'disconnected')
    return browser
  } catch (e) { ticket?.finish(); throw e }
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
