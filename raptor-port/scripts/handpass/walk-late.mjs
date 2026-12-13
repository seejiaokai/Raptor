// [PC-PLACES] step 2 (D3994, D4000). A fixed wait can finish before the
// page has caught up. Keep this evidence beside the picture, out of the
// walk's log and exit status, so step 3 can compare the original logs.
import { appendFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'

const contexts = new WeakSet()
const readers = new WeakMap()
const groups = new Map()
// M5 will set the real threshold.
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
  if (window.__raptorWalkTick385 || (window.top && window !== window.top)) return
  let last = performance.now(), worst = 0
  setInterval(() => {
    const now = performance.now()
    worst = Math.max(worst, now - last - 100)
    last = now
  }, 100)
  window.__raptorWalkTick385 = () => {
    const value = Math.max(worst, performance.now() - last - 100)
    worst = 0
    return Math.round(value)
  }
}

async function picture(page, options, take) {
  const readNode = readers.get(page)
  if (!readNode || typeof options?.path !== 'string') return take()
  let pageMs = null
  try { pageMs = await page.evaluate(() => window.__raptorWalkTick385?.() ?? null) } catch {}
  const nodeMs = readNode()
  const at = new Date().toISOString()
  // Let the original screenshot succeed or fail exactly as it would alone.
  const result = await take()
  try {
    const folder = dirname(resolve(options.path)), picture = basename(options.path)
    const worst = Math.max(nodeMs, pageMs ?? 0)
    const late = worst > limitMs
    const group = groups.get(folder) || { total: 0, late: 0, worst: 0 }
    group.total++
    if (late) group.late++
    group.worst = Math.max(group.worst, worst)
    groups.set(folder, group)
    appendFileSync(join(folder, 'walk-lateness.jsonl'),
      JSON.stringify({ picture, at, nodeMs, pageMs, limitMs, late }) + '\n')
  } catch {}
  return result
}

// The shared drivers also crop to locators (including chained ones). Wrap
// those calls here without changing Playwright's prototypes for other users.
export function locatorPicture(page, locator, options) {
  return picture(page, options, () => locator.screenshot(options))
}

export async function watchLateness(ctx) {
  try {
    if (contexts.has(ctx)) return
    contexts.add(ctx)
    let last = performance.now(), worst = 0
    const timer = setInterval(() => {
      const now = performance.now()
      worst = Math.max(worst, now - last - 100)
      last = now
    }, 100)
    timer.unref()
    ctx.once?.('close', () => clearInterval(timer))
    const readNode = () => {
      const value = Math.max(worst, performance.now() - last - 100)
      worst = 0
      return Math.round(value)
    }
    const watch = page => {
      try {
        if (readers.has(page)) return
        const take = page.screenshot.bind(page)
        readers.set(page, readNode)
        page.screenshot = options => picture(page, options, () => take(options))
      } catch {}
    }
    ctx.on('page', watch)
    try { await ctx.addInitScript(pageClock) } catch {}
    for (const page of ctx.pages()) {
      watch(page)
      try { await page.evaluate(pageClock) } catch {}
    }
  } catch {}
}
