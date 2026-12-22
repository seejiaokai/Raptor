// D4020. Node --import for walk scripts, including older direct launches.
// npm owns both build phases or the install, including a fresh checkout.
// Never make a command depend on an installed Playwright or a readable record.
import Module, { createRequire } from 'node:module'

import { fileURLToPath } from 'node:url'

// --import alone reaches only the parent. Plain Node children may even
// change folders, so pass on an absolute URL and keep all other options.
const option = '--import=' + import.meta.url
if (process.env.CI === undefined && !process.env.NODE_OPTIONS?.split(/\s+/).includes(option))
  process.env.NODE_OPTIONS = [process.env.NODE_OPTIONS,option].filter(Boolean).join(' ')

// Allow the walk owner's crash route (ownership plan R3, D4030): while a walk
// group lives, a crash closes its browsers and returns its places before
// exiting 1. Installed only while a group lives, so other processes keep
// Node's own crash handling.
globalThis[Symbol.for('raptor.crashRoute')] = true

const entry = (process.argv[1] || '').replaceAll('\\','/')
const tool = /\/node_modules\/(?:npm\/bin\/(?:npm|npx)-cli\.js|typescript\/bin\/tsc|vite\/bin\/vite\.js|vitest\/vitest\.mjs|(?:@playwright\/test|playwright(?:-core)?)\/(?:cli\.js|lib\/worker\/workerProcessEntry\.js))$/i
const warn = e => console.error('Running browser uncounted: ' + (e?.message ?? e))
if (process.env.CI === undefined && /\/npm-cli\.js$/i.test(entry)) {
  try {
    const { npmJob, targetsPackage } = await import('./pc-install.mjs')
    const job = npmJob(process.argv.slice(2))
    if (job && targetsPackage(process.cwd(), job.prefix, fileURLToPath(new URL('../',import.meta.url)))) {
      const { startLightJob } = await import('./pc-places.mjs')
      await startLightJob(job.command === 'build' ? 'build' : 'install', undefined, process.env)
    }
  } catch (e) {
    if (e.code === 'INVALID_BOOKING') throw e
    console.error('Running npm uncounted: ' + e.message)
  }
} else if (process.env.CI === undefined && !tool.test(entry)) {
  const count = api => {
    const raw = Symbol.for('raptor.bookedLaunch')
    for (const engine of [api.chromium, api.webkit, api.firefox]) try {
      if (!engine || engine[raw]) continue
      engine[raw] = engine.launch
      for (const method of ['launch','launchPersistentContext','launchServer']) {
        const launch = engine[method]
        engine[method] = async function (...args) {
          let ticket
          try {
            const { ownExclusive, bookWalk, hasWalk } = await import('./pc-places.mjs')
            // The group answers first: no lock read for a walk's next browser (D4030).
            if (hasWalk() || !ownExclusive()) {
              // A direct launch may be the only chance to protect the preview
              // from release. In the reserved range this chat must own the port.
              const port = Number(process.env.WALK_PORT)
              ticket = Number.isInteger(port) && port >= 4600 && port <= 4649
                ? await bookWalk(undefined, port) : await bookWalk()
            }
          } catch (e) {
            if (e.code === 'INVALID_BOOKING') throw e
            warn(e)
          }
          try {
            const opened = await launch.apply(this,args)
            await ticket?.track(opened, method === 'launch' ? 'disconnected' : 'close')
            return opened
          } catch (e) { ticket?.finish(); throw e }
        }
      }
    } catch (e) { warn(e) }
  }
  try { count(createRequire(import.meta.url)('playwright-core')) } catch (e) { warn(e) }
  // A script of another checkout, or behind a resolve hook, loads its own Playwright: count each one as it is loaded, by the
  // file it came from. The name asked for can be anything, and a helper passing a launch on would be counted twice.
  const theirs = /[\\/]node_modules[\\/](?:@playwright[\\/]test|playwright(?:-core)?)[\\/]/
  const load = Module._load
  Module._load = function (...args) {
    const loaded = load.apply(this, args)
    try {
      // Playwright's own file first: reading a property of any other module could run its code or make Node warn
      if (Object.getOwnPropertyDescriptor(Object(loaded), 'chromium')?.value &&
        Object.values(Module._cache).some(m => m?.exports === loaded && theirs.test(m.filename)) && loaded.chromium.launch) count(loaded)
    } catch (e) { warn(e) }
    return loaded
  }
}
