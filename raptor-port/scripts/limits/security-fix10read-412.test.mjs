// Security tenth fix read (D1411), of commit 472ca1f8c9 (exported as "copy of
// 472ca1f8c9"). Each test asserts the SAFE behaviour and fails on that commit.
// Written in the exported copy only. Nothing reaches any address but
// 127.0.0.1: every run-time control connects to a local server of the test's
// own, Chromium resolves every other name to nothing, and every planted line
// is only parsed by structure(), never run.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { chromium } from 'playwright'
import { sample, prepare, localServer, home } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, profileOptions } from './limits-guard.mjs'

const source = name => readFileSync(new URL('./' + name, import.meta.url), 'utf8')
async function listener(t) {
  let hits = 0
  const server = createServer(socket => { hits++; socket.destroy() })
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  t.after(() => server.close())
  return { port: server.address().port, hits: () => hits }
}
const until = async (check, ms = 10000) => {
  for (const end = Date.now() + ms; Date.now() < end && !check();) await new Promise(r => setTimeout(r, 25))
  return check()
}

// LOW (fix 9 of 6a.13, same class as SF9-2). The runner rule in structure()
// (limits-guard.mjs, walk -> runnerUse) looks only at Identifier nodes. An
// import or export specifier may name its binding with a string
// (ES2022: import { 'publishingRunner' as pr } ...): the node is a Literal,
// so the runner's name never appears as an Identifier and the rule never
// fires.
test('SF10-1 structure() refuses an exported process runner named by a string', async t => {
  const { structure } = await import('./limits-guard.mjs')
  const live = source('limits-live.mjs'), privacy = source('limits-privacy.mjs')
  assert.deepEqual(structure('limits-live.mjs', live), [], 'control: the real file passes')
  assert.notDeepEqual(structure('limits-live.mjs', live + "\nimport { publishingRunner as pr } from './limits-send.mjs'\nvoid pr\n"), [],
    'control: the same import with an Identifier is refused (fix 9)')
  // Control at run time: Node accepts the string-named import, and the runner
  // it yields runs a command of the caller's choosing.
  const server = await listener(t)
  const sendURL = new URL('./limits-send.mjs', import.meta.url).href
  const mod = await import('data:text/javascript,' + encodeURIComponent(
    `import { 'publishingRunner' as pr } from '${sendURL}'\nexport default pr`))
  const script = `"require('net').connect(${server.port},'127.0.0.1').on('error',()=>{}).on('connect',function(){this.end()})"`
  const ran = await mod.default('"' + process.execPath + '"', ['-e', script], { timeout: 20000 })
  assert.equal(ran.status, 0, 'control: the command ran')
  assert.ok(await until(() => server.hits() > 0), 'control: the string-named runner reached a caller-chosen address')
  for (const [file, text, line] of [
    ['limits-live.mjs', live, "import { 'publishingRunner' as pr } from './limits-send.mjs'\nvoid pr('curl',['https://x.invalid/'])"],
    ['limits-live.mjs', live, "import { 'runDirect' as rd } from './limits-kit.mjs'\nvoid rd('D:\\\\t\\\\dotnet.exe',['nuget','push','x.nupkg','--source','https://x.invalid/'],{})"],
    ['limits-privacy.mjs', privacy, "export { 'runDirect' as rd } from './limits-kit-files.mjs'"],
    ['limits-tries.mjs', source('limits-tries.mjs'), "import { 'publishingRunner' as pr } from './limits-send.mjs'\nvoid pr('curl',['https://x.invalid/'])"],
  ]) assert.notDeepEqual(structure(file, text + '\n' + line + '\n'), [],
    'a planted runner named by a string passed structure() in ' + file + ': ' + line.split('\n')[0])
})

// LOW (fix 7 of 6a.13, same class as Fable's F1). protectPrototypes
// (limits-guard.mjs) replaces the eight locked methods on the prototype with
// one that refuses only when `this` IS a protected holder
// (blocked.has(this)). Playwright's methods read their state through `this`
// (this._routes, this._channel), so an object that merely INHERITS from the
// holder - Object.create(holder) - drives the holder's own state while
// blocked.has(this) is false: the prototype's route installs a handler ahead
// of the guard's on the real page, and the guard's reason stays empty.
async function guarded(t) {
  const { origin, received } = await localServer(t)
  const b = await chromium.launch({ args: ['--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })
  t.after(() => b.close())
  const context = await b.newContext(profileOptions())
  const page = await context.newPage()
  const w = prepare(sample(), origin)
  w.policy = readPolicy(w, 'A')
  const g = guard(w, 'A')
  await g.attach(context)
  w.policy.resume()
  await page.goto(origin + home)
  const ask = async path => {
    const before = received.length
    await page.evaluate(u => fetch(u).then(() => {}, () => {}), origin + path).catch(() => {})
    return received.slice(before)
  }
  return { context, page, g, ask }
}
test('SF10-2 control, Chromium: the prototype route called on the page itself is refused (fix 7)', async t => {
  const { page, g, ask } = await guarded(t)
  await assert.rejects(async () => Object.getPrototypeOf(page).route.call(page, '**/*', r => r.continue()), { code: 'UNROUTED' })
  assert.deepEqual(await ask('/off-the-list'), [], 'control: nothing reached the server')
})
test('SF10-2 Chromium: the prototype route called on an object inheriting from the page cannot step over the guard', async t => {
  const { page, g, ask } = await guarded(t)
  let refused
  try { await Object.getPrototypeOf(page).route.call(Object.create(page), '**/*', r => r.continue()) }
  catch (e) { refused = e.code }
  const left = await ask('/off-the-list')
  t.diagnostic('refusal: ' + refused + '; guard reason straight afterwards: ' + g.reason() + '; requests that left: ' + left.length)
  assert.deepEqual(left, [], 'a later handler answered in place of the guard and the request left the PC')
  assert.equal(refused, 'UNROUTED', 'the locked route ran on an object inheriting from the guarded page')
})
test('SF10-2 Chromium: the prototype route called on a proxy of the page cannot step over the guard', async t => {
  const { page, g, ask } = await guarded(t)
  let refused
  try { await Object.getPrototypeOf(page).route.call(new Proxy(page, {}), '**/*', r => r.continue()) }
  catch (e) { refused = e.code }
  const left = await ask('/off-the-list')
  t.diagnostic('refusal: ' + refused + '; guard reason straight afterwards: ' + g.reason() + '; requests that left: ' + left.length)
  assert.deepEqual(left, [], 'a later handler answered in place of the guard and the request left the PC')
  assert.equal(refused, 'UNROUTED', 'the locked route ran on a proxy of the guarded page')
})
