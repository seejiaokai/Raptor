// D4020. Node --import for walk scripts, including older direct launches.
// npm, Vite, tsc and the test runners already have their own counting.
// Never make a command depend on an installed Playwright or a readable record.
import { createRequire } from 'node:module'

const entry = (process.argv[1] || '').replaceAll('\\','/')
const tool = /\/node_modules\/(?:npm\/bin\/(?:npm|npx)-cli\.js|typescript\/bin\/tsc|vite\/bin\/vite\.js|vitest\/vitest\.mjs|(?:@playwright\/test|playwright(?:-core)?)\/(?:cli\.js|lib\/worker\/workerProcessEntry\.js))$/i
const warn = e => console.error('Running browser uncounted: ' + e.message)
if (process.env.CI === undefined && !tool.test(entry)) {
  try {
    const api = createRequire(import.meta.url)('playwright-core')
    const raw = Symbol.for('raptor.bookedLaunch')
    for (const engine of [api.chromium, api.webkit, api.firefox]) {
      if (engine[raw]) continue
      engine[raw] = engine.launch
      for (const method of ['launch','launchPersistentContext','launchServer']) {
        const launch = engine[method]
        engine[method] = async function (...args) {
          let ticket
          try {
            const { ownExclusive, bookWalk } = await import('./pc-places.mjs')
            if (!ownExclusive()) ticket = await bookWalk()
          } catch (e) { warn(e) }
          try {
            const opened = await launch.apply(this,args)
            ticket?.track(opened, method === 'launch' ? 'disconnected' : 'close')
            return opened
          } catch (e) { ticket?.finish(); throw e }
        }
      }
    }
  } catch (e) { warn(e) }
}
