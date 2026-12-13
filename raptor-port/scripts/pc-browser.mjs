// Startup check for node --import and the hookless builder's NODE_OPTIONS.
// A clean installation must start without Playwright present.
import { createRequire } from 'node:module'
import { npmInstall, targetsPackage } from './pc-install.mjs'
import { oldSender, senderAdvice } from './pc-sender.mjs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const entry = (process.argv[1] || '').replaceAll('\\','/')
const args = process.argv.slice(2)
const local = process.env.CI === undefined
if (local && /\/walk-send\.mjs$/i.test(entry) && oldSender(entry)) {
  console.error(senderAdvice)
  process.exit(3)
}
if (local && basename(entry) === 'npm-cli.js' && !process.env.RAPTOR_INSTALL_TICKET) {
  const install = npmInstall(args)
  if (install && targetsPackage(process.cwd(), install.prefix, fileURLToPath(new URL('../', import.meta.url)))) {
    console.error('Book this install first: npm run pc -- ' + install.command + ' with the same arguments.')
    process.exit(1)
  }
}

// Every project Playwright entry point (including require and @playwright/test)
// shares core's engines. The test runner and its workers already reserve their
// browsers through global setup. No lock lookup until someone actually launches.
const runner = /\/node_modules\/(?:@playwright\/test|playwright(?:-core)?)\/(?:cli\.js|lib\/worker\/workerProcessEntry\.js)$/i.test(entry)
if (local && !runner && !/\/(?:npm|npx)-cli\.js$/.test(entry)) {
  const require = createRequire(import.meta.url)
  let core
  try { core = require.resolve('playwright-core') } catch {} // before installation
  if (core) {
    const api = require(core)
    const raw = Symbol.for('raptor.bookedLaunch')
    for (const engine of [api.chromium, api.webkit, api.firefox]) {
      if (engine[raw]) continue
      engine[raw] = engine.launch
      for (const method of ['launch','launchPersistentContext','launchServer']) {
        const launch = engine[method]
        engine[method] = async function (...args) {
          const { ownExclusive, startJob } = await import('./pc-places.mjs')
          if (ownExclusive()) return launch.apply(this,args)
          const { walkBooking } = await import('./handpass/walk-late.mjs')
          if (process.env.WALK_LIVE === '1') throw Error('Use launchWalk for a live walk, or run under an exclusive.')
          const ticket = await startJob({ type: 'walk', noPort: true, booking: walkBooking(),
            kind: 'walk ' + basename(entry) })
          try {
            const opened = await launch.apply(this,args)
            opened.once(method === 'launch' ? 'disconnected' : 'close', () => ticket.finish(false))
            return opened
          } catch (e) { ticket.finish(false); throw e }
        }
      }
    }
  }
}
