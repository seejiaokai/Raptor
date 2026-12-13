// Startup check for node --import and the hookless builder's NODE_OPTIONS.
// Keep it dependency-free for bare npm ci and unrelated commands.
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const entry = (process.argv[1] || '').replaceAll('\\','/')
const args = process.argv.slice(2)
const local = process.env.CI === undefined
if (local && basename(entry) === 'npm-cli.js' && !process.env.RAPTOR_INSTALL_TICKET) {
  let folder = process.cwd(), command
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (/^(?:-g|--global(?:=true)?)$/.test(arg)) { folder = null; break }
    if (arg === '--prefix' || arg === '-C') folder = resolve(args[++i] || '.')
    else if (arg.startsWith('--prefix=')) folder = resolve(arg.slice(9))
    else if (!arg.startsWith('-')) command ??= arg
  }
  if (folder && resolve(folder) === resolve(fileURLToPath(new URL('../', import.meta.url))) &&
      ['install','i','ci'].includes(command)) {
    console.error('Book this install first: npm run pc -- ' + (command === 'ci' ? 'ci' : 'install') + ' with the same arguments.')
    process.exit(1)
  }
}

if (local && /\/scripts\/handpass\/.*\.mjs$/i.test(entry)) {
  const { ownExclusive, startJob } = await import('./pc-places.mjs')
  if (!ownExclusive()) {
    const { walkBooking } = await import('./handpass/walk-late.mjs')
    const raw = Symbol.for('raptor.bookedLaunch')
    for (const api of [await import('playwright'), await import('@playwright/test')]) {
      for (const engine of [api.chromium, api.webkit, api.firefox]) {
        if (engine[raw]) continue
        engine[raw] = engine.launch
        for (const method of ['launch','launchPersistentContext','launchServer']) {
          const launch = engine[method]
          engine[method] = async function (...args) {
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
}
