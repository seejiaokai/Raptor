// Regression cases from the fresh Fable read. The nine driver lines
// are separate tests, for sixteen cases in total.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { world, staged, approve, app, id, cfg, tables } from './fixtures.mjs'
import { localStage } from './limits-local.mjs'
import { removeMade } from './limits-guard.mjs'
import { good, modes, ready } from './limits-kit-fixture.mjs'

// F1 — the Windows check refuses the real answer of this PC: the real command ends with one sentence
// that is not "name : value". (Made-up address; the real line has the same shape.)
test('FABLE-1 the Windows check passes a true answer that ends with Windows\' own closing sentence', async () => {
  const w = await ready('offline')
  w.windows = good + '\n\nFor more information, please visit https://www.example.invalid/errors'
  const r = await w.k.card()
  assert.equal(r.code, 'OK', 'a correct Windows answer was reported as WINDOWS_DEFAULT_CHANGED')
})

// F2 — once "held", a call that ends "sign-in needed" is FAILED, but nothing stops the next silent ask.
test('FABLE-2 after "sign-in needed" under held, no second silent ask starts', async () => {
  const w = await ready()
  w.expired = true
  const first = await w.k.run(['look'])
  assert.equal(first.code, 'SIGNIN_NEEDED')
  await w.k.run(['look'])
  assert.equal(w.calls.length, 1, 'a second silent sign-in attempt was started')
})

// F3 — the tables were all made, only the program's end was lost: after the confirmation nothing can go on.
test('FABLE-3 a complete build whose end was lost can be confirmed and the test go on', async () => {
  const w = await ready()
  w.effect = cmd => { if (cmd === modes.make) throw Error('killed after the last table') }
  const made = await w.k.run(['make'], w.token)
  assert.equal(made.code, 'INSTALL_INTERRUPTED')
  await w.k.confirmPartial(items => items.length === 5)
  assert.equal(w.store.get('ledger')?.filter(x=>x.operation==='make tables').length, 5)
  const next = await w.command('check')
  assert.notEqual(next.code, 'INSTALL_OUTSTANDING', 'every send is still refused after the confirmation')
})

// F4 — set-up (init) creates the app at Microsoft and its reply is lost: nothing records the app,
// and a second set-up in the emptied folder creates a second one.
test('FABLE-4 an app made by a set-up whose reply was lost is on the ledger and blocks a second set-up', async () => {
  const w = await staged('empty')
  w.after = () => { w.inventory.push({ ...app }); throw new Error('reply lost') }
  const lost = await w.command('init')
  assert.equal(lost.status, 'FAILED')
  const listed = (w.store.get('ledger') ?? []).some(x => x.kind === 'app' && x.id === app.id)
  delete w.files[cfg]
  w.after = undefined
  const again = await w.command('init')
  assert.ok(listed, 'the created app is on no record')
  assert.notEqual(again.status, 'DONE', 'a second set-up ran beside the unrecorded first app')
})

// F5 — first publish: the app was created but the tool died before writing its id into the config.
test('FABLE-5 a first app created without its id written back is at least on the ledger', async () => {
  const w = await staged()
  w.before = op => { if (op === 'push') { w.inventory.push({ ...app }); throw new Error('killed') } }
  await w.command('push', '--first')
  w.before = null
  const r = await w.command('reconcile')
  assert.equal(r.code, 'APP_DELTA')
  assert.ok((w.store.get('ledger') ?? []).some(x => x.kind === 'app' && x.id === app.id),
    'an app of our name and owner exists at Microsoft and is on no record, so removal will never take it')
})

// F6 — the disk side: the build folder makes the staging folder "dirty", so no publish can pass.
test('FABLE-6 a build folder does not make the staging folder unclean', () => {
  const stage = mkdtempSync(join(tmpdir(), 'fable-stage-'))
  const git = (...a) => execFileSync('git', a, { cwd: stage, encoding: 'utf8' })
  git('init', '-q')
  git('config', 'user.email', 'reader@example.invalid')
  git('config', 'user.name', 'reader')
  writeFileSync(join(stage, cfg), '{}')
  writeFileSync(join(stage, 'index.html'), '<main></main>')
  const io = localStage({ stage, source: stage }, 'git')
  io.commit()
  assert.equal(io.git().clean, true)
  mkdirSync(join(stage, 'dist'))
  writeFileSync(join(stage, 'dist', 'index.html'), '<main></main>')
  assert.equal(io.git().clean, true, 'after the build, push stops with STATE_MISMATCH every time')
})

// F8 — the structure test lets these driver lines through: each keeps or reads sign-in material, or acts
// on the page, outside the guard.
for (const line of ['await context.storageState({path:"state.json"})', 'const all=await context.cookies()',
  'await context.tracing.start({snapshots:true})', 'await page.video().saveAs("v.webm")',
  'await page.$eval("form",f=>f.submit())', 'await page.waitForFunction(()=>document.cookie)',
  'await page.dragAndDrop("#a","#b")', 'await page.locator("input").clear()', 'await page.reload()']) {
  test('FABLE-8 the structure test names the line: ' + line, async () => {
    const { checkDriver } = await import('./limits-guard.mjs')
    assert.deepEqual(checkDriver('// driver()\n' + line), [2], 'the line passed the structure test')
  })
}

// F7 — removal looks the hosting app up by the private file's spelling of its id.
test('FABLE-7 removal finds the hosting app when its id was typed in capitals', async () => {
  const w = world()
  w.privateValues.LT_HOSTING_APP_ID = id(6).toUpperCase()
  await approve(w)
  for (const args of [['init'], ['bring-in'], ...tables.map(t => ['add-table', t]), ['add-identity-query']]) {
    const r = await w.command(...args)
    assert.equal(r.status, 'DONE', args[0] + ' ' + r.code)
  }
  w.inventoryNow = () => ({ app: structuredClone(w.inventory), table: [], publisher: [], solution: [], role: [],
    flow: [], connection: [], plugin: [] })
  await assert.doesNotReject(removeMade(w), 'removal refused: it could not find the hosting app it must protect')
})
