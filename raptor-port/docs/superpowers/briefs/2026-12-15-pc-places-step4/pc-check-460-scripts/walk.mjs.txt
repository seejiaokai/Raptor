// walk.mjs <D|P> <ending> [seconds] [key=value ...]
// Options: count=N gap=S (open N browsers gap seconds apart), mode=direct (first browser launched
// straight through Playwright from the checkout, not the starter), setport=<p> (set WALK_PORT and
// HP_URL just before the starter, after a direct first browser), child=<ending>, childnopeak=1.
// Endings: close closefail natural throw reject unhandled abrupt fail finish pending pending-close
// closethrow closereject hang second reuse child.
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { resolve, join } from 'node:path'
import { appendFileSync, mkdirSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const argv = process.argv.slice(2)
const pos = argv.filter(a => !a.includes('='))
const opt = Object.fromEntries(argv.filter(a => a.includes('=')).map(a => a.split(/=(.*)/s).slice(0, 2)))
const [size, ending, seconds = '12'] = pos
const folder = process.env.HP_SHOTS
mkdirSync(folder, { recursive: true })
const tag = process.env.TRIAL_TAG
function mark(message) {
  const line = `${new Date().toISOString()} ${tag} ${message} pid=${process.pid}`
  console.log(line)
  appendFileSync(join(process.env.TRIAL_CASE || folder, 'events.log'), line + '\n')
}
let lib
const getLib = async () => lib ??= await import(pathToFileURL(resolve('scripts/handpass/tf-walk-c-lib.mjs')))

async function openDirect(engine, name) {
  mark(`REQUEST-DIRECT ${name}`)
  const pw = createRequire(resolve('package.json'))('@playwright/test')
  const browser = await (engine === 'D' ? pw.chromium : pw.webkit).launch({ headless: true })
  const page = await (await browser.newContext()).newPage()
  if (process.env.HP_URL) await page.goto(process.env.HP_URL + '/')
  mark(`OPEN-DIRECT ${name} ${page.url()}`)
  browser.once('disconnected', () => mark(`CLOSED ${name}`))
  await page.screenshot({ path: join(folder, `${name}.png`) })
  return { browser, page, errors: [] }
}
async function open(engine, name) {
  const l = await getLib()
  mark(`REQUEST ${name}`)
  const w = await l.openWorld(engine)
  mark(`OPEN ${name} ${w.page.url()}`)
  w.browser.once('disconnected', () => mark(`CLOSED ${name}`))
  await w.page.screenshot({ path: join(folder, `${name}.png`) })
  mark(`PICTURE ${name} errors=${JSON.stringify(w.errors)}`)
  return w
}

mark(`pc-walk-v460 ${argv.join(' ')}`)
let first
if (opt.mode === 'direct') {
  first = await openDirect(size, 'first-direct-' + size)
  if (opt.setport) {
    process.env.WALK_PORT = opt.setport
    process.env.HP_URL = 'http://localhost:' + opt.setport
    mark('SETPORT ' + opt.setport)
  }
  if (opt.starter) { const s = await open(size === 'D' ? 'P' : 'D', 'starter'); first.extra = s }
} else {
  first = await open(size, 'first-' + size)
}
const more = []
for (let i = 1; i < Number(opt.count || 1); i++) {
  await wait(Number(opt.gap || 0) * 1000)
  more.push(await open(size, `more${i}-${size}`))
}
await wait(Number(seconds) * 1000)
const l = await getLib()

if (ending === 'close') {
  await first.browser.close(); for (const m of more) await m.browser.close(); if (first.extra) await first.extra.browser.close()
  mark('EXIT AFTER CLOSE'); process.exit(0)
}
if (ending === 'closefail') { await first.browser.close(); process.exit(1) }
if (ending === 'natural') {
  await first.browser.close(); for (const m of more) await m.browser.close(); if (first.extra) await first.extra.browser.close()
  mark('NATURAL END')
} else if (ending === 'throw') {
  throw Error('TRIAL deliberate walk failure')
} else if (ending === 'reject') {
  await Promise.reject(Error('TRIAL rejected top-level await'))
} else if (ending === 'unhandled') {
  void Promise.reject(Error('TRIAL unhandled rejection')); await wait(5000)
} else if (ending === 'abrupt') {
  mark('EXIT WITH BROWSER OPEN'); process.exit(0)
} else if (ending === 'fail') {
  process.exitCode = 1; await l.finishWalk()
} else if (ending === 'hang') {
  mark('HANG'); await new Promise(() => setInterval(() => {}, 1 << 30))
} else if (ending === 'pending') {
  void first.page.waitForSelector('#trial-never', { timeout: 0 })
  mark('FINISH REQUESTED (pending step)'); await l.finishWalk(0); mark('AFTER FINISH')
} else if (ending === 'pending-close') {
  void first.page.waitForSelector('#trial-never', { timeout: 0 })
  await first.browser.close(); for (const m of more) await m.browser.close()
  mark('FELL OFF THE END (pending step closed)')
} else if (ending === 'closethrow') {
  first.browser.once('disconnected', () => { throw Error('TRIAL throw during closing') })
  mark('FINISH REQUESTED (closethrow)'); await l.finishWalk(0)
} else if (ending === 'closereject') {
  first.browser.once('disconnected', async () => { await null; throw Error('TRIAL reject during closing') })
  mark('FINISH REQUESTED (closereject)'); await l.finishWalk(0)
} else {
  if (ending === 'second') { more.push(await open(size === 'D' ? 'P' : 'D', 'second')); await wait(8000) }
  if (ending === 'reuse') { await first.browser.close(); more.push(await open(size === 'D' ? 'P' : 'D', 'replacement')); await wait(8000) }
  if (ending === 'child') {
    const cenv = { ...process.env, TRIAL_TAG: tag + '-child' }
    if (opt.childnopeak) delete cenv.WALK_BROWSERS
    const child = spawn(process.execPath, [process.argv[1], 'P', opt.child || 'finish', opt.childsecs || '8'], { stdio: 'inherit', env: cenv })
    mark(`CHILD ${child.pid}`)
    const [code] = await once(child, 'exit')
    mark(`CHILD EXIT ${code}`)
    if (code !== 0) process.exitCode = 1
  }
  mark('FINISH REQUESTED'); await l.finishWalk(); mark('ERROR AFTER FINISH')
}
