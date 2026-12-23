// The PC's one door ([PC-DOOR], his D4430). Every test uses a disposable lock and record; none opens a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import cp from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { booksItself, door, insideDoor, launches, opensBrowser, REASONS, ROUTES, splitSends, wholeCheck } from './pc-door.mjs'
import { createPC, requireExclusive, startHeavy } from './pc-places.mjs'
import setupBrowser from './pc-places.mjs'
import setupUnits from './pc-record.mjs'
import { status, tryTake } from './gatelock.mjs'

const PORT = resolve(fileURLToPath(new URL('../', import.meta.url)))
const here = name => pathToFileURL(join(PORT, 'scripts', name)).href

function folder(t) {
  const dir = fs.mkdtempSync(join(tmpdir(), 'pc-door-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }))
  return dir
}
const git = (cwd, ...args) => {
  const r = cp.spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd, encoding: 'utf8', windowsHide: true })
  assert.equal(r.status, 0, args.join(' ') + ': ' + r.stderr)
}
/* a checkout GitHub can take: git, a commit shared with origin/main, the sender's script. `without` leaves one out. */
function checkout(t, without) {
  const dir = folder(t)
  if (without !== 'sender') {
    fs.mkdirSync(join(dir, 'raptor-port/scripts/ci'), { recursive: true })
    fs.writeFileSync(join(dir, 'raptor-port/scripts/ci/tests-send.mjs'), '')
  } else fs.mkdirSync(join(dir, 'raptor-port'), { recursive: true })
  fs.writeFileSync(join(dir, 'a.txt'), 'a')
  if (without === 'git') return join(dir, 'raptor-port')
  git(dir, 'init', '-q')
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'first')
  if (without !== 'origin/main') git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD')
  return join(dir, 'raptor-port')
}
/* this process as a chat's own program on his PC, with a disposable lock */
function pcWorld(t, extra = {}) {
  const dir = folder(t), old = process.env
  const env = { RAPTOR_GATE_LOCK: join(dir, 'lock'), RAPTOR_PC_RECORD: join(dir, 'record'), RAPTOR_GATE_HISTORY: join(dir, 'history') }
  process.env = { ...old, ...env, ...extra }
  for (const k of ['CI', 'RAPTOR_GATE_HOLDER', 'RAPTOR_LIGHT_TICKET', 'RAPTOR_WALK_GROUP', 'WALK_BROWSERS'])
    if (!(k in extra)) delete process.env[k]
  t.after(() => { process.env = old })
  return { dir, lock: env.RAPTOR_GATE_LOCK, root: env.RAPTOR_PC_RECORD }
}
const quiet = { sample: async () => 0, busy: async () => false, log() {}, branch: 'claude/job', session: 'one' }
const at = cwd => (kind, facts) => door(kind, { ...facts, cwd })
const units = (files, extra = {}) => ({ isRootProject: () => true, vitest: { filenamePattern: ['src/ui'], config: {},
  globTestSpecifications: async () => files.map(f => ({ moduleId: join(PORT, f).replaceAll('\\', '/') })), ...extra } })
const three = ['src/ui/a.test.tsx', 'src/ui/b.test.tsx', 'src/c.test.ts']

test('the door: what GitHub can run is refused, the rest runs with its reason found', t => {
  const cwd = checkout(t)
  for (const kind of ['unit files', 'unit suite', 'browser suite', 'the full gate set', 'Tracker smoke', 'speed check', 'adapted probes', 'document self-test']) {
    const a = door(kind, { cwd, files: three })
    assert.equal(a.run, false, kind)
    assert.match(a.text, /^PC DOOR — NOT RUN HERE \(D4430\)/, kind)
    assert.match(a.text, /--why <private\|windows\|timing>/, kind)
  }
  for (const kind of ['chosen browser files', 'one probe', 'node tests', 'other', 'something new'])
    assert.deepEqual(door(kind, { cwd }), { run: true, why: 'no-route' }, kind)
  assert.match(door('unit suite', { cwd }).text, /pull request's own run/)
})
test('the door: a typed reason runs any kind; any other word is refused with the list, no lock', t => {
  const cwd = checkout(t)
  assert.deepEqual(Object.keys(REASONS), ['private', 'windows', 'timing'])
  for (const why of Object.keys(REASONS)) for (const kind of ['unit files', 'unit suite', 'other'])
    assert.deepEqual(door(kind, { cwd, why, files: three }), { run: true, why })
  for (const why of ['banana', 'no-route', 'copy', 'github-failed', '']) {
    const a = door('other', { cwd, why })
    assert.equal(a.run, false, why)
    assert.equal(a.code, 2)
    for (const r of Object.keys(REASONS)) assert.match(a.text, new RegExp(r))
  }
})
for (const missing of ['git', 'origin/main', 'sender']) test('the door: a folder GitHub cannot take runs as a copy: no ' + missing, t => {
  const cwd = checkout(t, missing)
  assert.deepEqual(door('unit files', { cwd, files: three }), { run: true, why: 'copy' })
  assert.deepEqual(door('unit suite', { cwd }), { run: true, why: 'copy' })
})
test('the door: the send line names the files as GitHub takes them, split at ten minutes, three at most', t => {
  const cwd = checkout(t)
  const text = (files, facts = {}) => door('unit files', { cwd, files, ...facts }).text
  assert.match(text(['.\\src\\ui\\a.test.tsx', join(cwd, 'src/c.test.ts')]), /--files "src\/ui\/a\.test\.tsx src\/c\.test\.ts"/)
  assert.match(text(three), /in the background \(about \d+ min\): cd ".*raptor-port" && node scripts\/ci\/tests-send\.mjs --chat <your chat's number>/)
  assert.doesNotMatch(text(three), /test-name filter/)
  assert.match(text(three, { filtered: true }), /test-name filter is not sent/)
  assert.match(text(three), /one at a time/)
  const times = Object.fromEntries(['a', 'b', 'c', 'd'].map(n => [`src/${n}.test.ts`, 8 * 60_000]))
  assert.equal(splitSends(Object.keys(times).slice(0, 3), times).length, 1, 'three machines-worth side by side')
  const many = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`src/m${i}.test.ts`, 5 * 60_000]))
  const groups = splitSends(Object.keys(many), many)
  assert.ok(groups.length > 1 && groups.length <= 3)
  assert.deepEqual(groups.flat(), Object.keys(many))
  const tooMany = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`src/m${i}.test.ts`, 5 * 60_000]))
  assert.equal(splitSends(Object.keys(tooMany), tooMany), null)
  // a unit file the sender would not take has no way to GitHub
  assert.deepEqual(door('unit files', { cwd, files: ['src/a.test.ts', 'tools/b.test.ts'] }), { run: true, why: 'no-route' })
})
test('inside a hold: only one given to a command nobody could read asks again', t => {
  const cwd = checkout(t), facts = { cwd, files: three }
  assert.equal(insideDoor('unit files', facts, 'x\nwhy: no-route').run, false)
  assert.equal(insideDoor('one probe', facts, 'x\nwhy: no-route').run, true)
  for (const why of ['private', 'windows', 'timing', 'copy']) assert.equal(insideDoor('unit suite', facts, 'x\nwhy: ' + why).run, true)
  assert.equal(insideDoor('unit suite', facts, 'x\nholder-pid: 5').run, true, 'an older launcher')
  assert.equal(insideDoor('unit suite', facts, undefined).run, true, 'an owner that cannot be read')
})

test('books for itself: each tool that books its own place, and each thing that stops it', () => {
  const one = args => args.length === 1 && /\.spec\.ts$/.test(args[0])
  const books = (parts, more = {}) => booksItself([].concat(parts), { cwd: PORT, env: {}, oneBrowserFile: one, ...more })
  for (const c of ['npx vitest run src/a.test.ts', 'npx vitest run src/a.test.ts src/b.test.ts', 'vitest run src/ui', 'npx vitest run src/a.test.ts > out.log',
    'npx vitest run src/a.test.ts 2>&1', 'npx vitest run src/a.test.ts > out.log 2>&1', 'npm test -- src/a.test.ts', 'npm test', 'npm run build', 'npm run build:powerapps',
    'npm run pc -- ci', 'npm run test -- src/a.test.ts', 'npx playwright test e2e/a.spec.ts', 'npm run test:e2e -- e2e/a.spec.ts', 'npm run e2e:leave']) {
    assert.equal(books(c), true, c)
    if (!/>/.test(c)) assert.equal(books(c.split(' ')), true, 'words: ' + c)
  }
  for (const c of ['npx vitest run a.test.ts --config other.ts', 'npx vitest run a.test.ts --config=other.ts', 'npx vitest run a.test.ts -c o.ts', 'npx vitest run --root ..',
    'npx vitest run --dir src', 'npm --prefix x run build', 'npm run build -C x', 'npm run build --workspace x', 'npm run build -w x', 'npx vitest run "a b"',
    "npx vitest run 'a'", 'npx vitest run a | tail -3', 'npx vitest run a && npx vitest run b', 'npx vitest run %A%', 'npx vitest run $A', 'npx vitest run src\\a.test.ts',
    'CI=1 npx vitest run a b', 'env CI=1 npx vitest run a', 'node --test a.mjs', 'node -e 0', 'bash x.sh', 'npx vitest bench', 'npx vitest list a', 'npx playwright test',
    'npx playwright test a.spec.ts b.spec.ts', 'npx playwright show-report', 'npm run test:e2e', 'npm run e2e:quick', 'npm run e2e:board', 'npm run perf', 'npm ci', 'npx tsc -b', '', 'npx']) {
    assert.equal(books(c), false, c)
  }
  assert.equal(books('npx vitest run a.test.ts', { cwd: join(PORT, '..') }), false, 'another folder')
  assert.equal(books('npx vitest run a.test.ts', { env: { CI: '1' } }), false, 'a runner that sees CI books nothing')
  assert.equal(books(['npx', 'vitest', 'run', '$(x)']), false)
})
test('a whole check named by its own command meets the door before the PC is closed', () => {
  for (const [c, kind] of [['node scripts/docsize-selftest.mjs --parts 4', 'document self-test'], ['npm run smoke:tracker', 'Tracker smoke'], ['npm run perf', 'speed check'],
    ['npm run probes:adapted', 'adapted probes'], ['npm run test:e2e', 'browser suite'], ['npx playwright test', 'browser suite'], ['npm run e2e:quick', 'other'],
    ['node -e 0', 'other'], ['npx playwright test a.spec.ts b.spec.ts', 'other'], ['npm run perf && node x.mjs', 'other']]) {
    assert.equal(wholeCheck([c]), kind, c)
    assert.equal(wholeCheck(c.split(' ')), kind, 'words: ' + c)
  }
})

test('several unit files outside a hold: refused, nothing runs, the send line holds vitest\'s own files', async t => {
  const { lock } = pcWorld(t), cwd = checkout(t)
  const pc = createPC({ ...quiet, door: at(cwd) })
  await assert.rejects(setupUnits(units(three), pc), e => {
    assert.match(e.message, /^PC DOOR — NOT RUN HERE/)
    assert.match(e.message, /these 3 unit test files/)
    assert.match(e.message, /--files "src\/ui\/a\.test\.tsx src\/ui\/b\.test\.tsx src\/c\.test\.ts"/)
    return true
  })
  await assert.rejects(setupUnits({ isRootProject: () => true, vitest: {} }, pc), /pull request's own run/)
  assert.equal(fs.existsSync(lock), false)
  assert.equal(pc.snapshot().held.length, 0)
})
test('one unit file still books its small place; a name that matches no file is told so', async t => {
  pcWorld(t)
  await assert.rejects(setupUnits(units([]), createPC(quiet)), /no unit test file matches that name/)
  const pc = createPC({ ...quiet, door: () => assert.fail('the door is not for small jobs') })
  const done = await setupUnits(units(three.slice(0, 1)), pc)
  assert.equal(pc.snapshot().light.length, 1)
  await done()
  assert.equal(pc.snapshot().light.length, 0)
  assert.equal(status(process.env.RAPTOR_GATE_LOCK), null)
})
test('all browser tests refused; chosen browser files hold the PC, reason found', async t => {
  const { lock } = pcWorld(t), cwd = checkout(t)
  const pc = createPC({ ...quiet, door: at(cwd) })
  const never = { build: () => assert.fail('built'), preview: () => assert.fail('served') }
  await assert.rejects(setupBrowser({ workers: 1, projects: [] }, { pc, args: [], ...never }), /^Error: PC DOOR — NOT RUN HERE/)
  assert.equal(fs.existsSync(lock), false)
  let owner
  const done = await setupBrowser({ workers: 1, projects: [] }, { pc, args: ['a.spec.ts', 'b.spec.ts'],
    build: async () => { owner = status(lock).owner; return 0 }, preview: async () => ({ close: async () => {} }) })
  assert.match(owner, /^why: no-route$/m)
  await done()
})
for (const why of ['no-route', 'windows']) test('inside a hold given for ' + why, async t => {
  const { lock } = pcWorld(t), cwd = checkout(t)
  assert.ok(tryTake('claude/job — x', lock, process.pid, 'x', 'one', false, why))
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  const pc = createPC({ ...quiet, door: at(cwd) })
  const units3 = setupUnits(units(three), pc)
  if (why === 'windows') await units3
  else await assert.rejects(units3, /PC DOOR — NOT RUN HERE/)
  assert.equal(status(lock).owner.includes('claude/job — x'), true, 'the hold is left as it was')
})
test('a hold says why, above the waiting line the handover needs last', t => {
  const { lock } = pcWorld(t)
  assert.ok(tryTake('a — b', lock, process.pid, 'k', 'one', true, 'timing'))
  assert.match(status(lock).owner, /\nwhy: timing\nwaiting: drain$/)
})
test('a refused heavy start leaves no lock; an allowed one names its reason', async t => {
  const { lock } = pcWorld(t), cwd = checkout(t)
  await assert.rejects(startHeavy('unit suite', createPC({ ...quiet, door: at(cwd) })), /PC DOOR/)
  assert.equal(fs.existsSync(lock), false)
  const stop = await startHeavy('unit suite', createPC({ ...quiet, door: () => ({ run: true, why: 'copy' }) }))
  assert.match(status(lock).owner, /^why: copy$/m)
  stop(true)
})
/* requireExclusive ends the process, so it is asked in one of its own */
function required(t, kind, env, cwd = PORT) {
  const { dir } = pcWorld(t)
  const file = join(dir, 'ask.mjs')
  fs.writeFileSync(file, `import { requireExclusive } from ${JSON.stringify(here('pc-places.mjs'))}\nrequireExclusive('node x.cjs', ${JSON.stringify(kind)})\nconsole.log('it runs')\n`)
  return cp.spawnSync(process.execPath, [file], { cwd, encoding: 'utf8', env: { ...process.env, ...env }, windowsHide: true })
}
test('a script that needs the PC to itself never runs outside a hold, whatever the door says', t => {
  const can = checkout(t), copy = checkout(t, 'git')
  for (const [kind, cwd, says] of [['adapted probes', can, /PC DOOR — NOT RUN HERE/], ['one probe', can, /gatelock\.mjs" exec .* -- node x\.cjs/], ['adapted probes', copy, /gatelock\.mjs" exec .* -- node x\.cjs/]]) {
    const r = required(t, kind, {}, cwd)
    assert.equal(r.status, 1, kind)
    assert.match(r.stderr, says)
    assert.doesNotMatch(r.stdout, /it runs/)
  }
})
test('on GitHub nothing is asked, booked or refused', async t => {
  const { lock, root } = pcWorld(t, { CI: 'true' })
  const pc = createPC({ ...quiet, door: () => assert.fail('asked') })
  assert.equal(await setupUnits(units(three), pc), undefined)
  assert.equal(await setupBrowser({ workers: 1, projects: [] }, { pc, args: [] }), undefined)
  requireExclusive('x', 'adapted probes')
  const r = required(t, 'adapted probes', { CI: 'true' })
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /it runs/)
  assert.equal(fs.existsSync(lock) || fs.existsSync(join(root, 'places.json')), false)
})

/* exec as chats call it. A lock whose folder's parent is missing can never be taken: a command that ends well took none. */
function exec(t, args, { env = {}, lockable = false, cwd = PORT } = {}) {
  const { dir, root } = pcWorld(t)
  if (!lockable) process.env.RAPTOR_GATE_LOCK = join(dir, 'missing', 'lock')
  const r = cp.spawnSync(process.execPath, ['--import', here('pc-test-cpu.mjs'), join(PORT, 'scripts/gatelock.mjs'), 'exec', ...args],
    { cwd, encoding: 'utf8', env: { ...process.env, ...env }, windowsHide: true, timeout: 60_000 })
  return { ...r, all: r.stdout + r.stderr, root }
}
const ONE = 'src/engine/elogwho.test.ts'
test('exec with one unit file takes no lock: vitest books its own small place', t => {
  const r = exec(t, ['t — one', '--', 'npx', 'vitest', 'run', ONE])
  assert.equal(r.status, 0, r.all)
  assert.match(fs.readFileSync(join(r.root, 'light-history.jsonl'), 'utf8'), /"kind":"unit file"/)
})
test('exec with CI set still takes the lock: a runner that sees CI books nothing', t => {
  for (const [args, env] of [[['npx', 'vitest', 'run', ONE], { CI: '1' }], [['CI=1 npx vitest run a.test.ts b.test.ts'], {}]]) {
    const r = exec(t, ['t — ci', '--', ...args], { env })
    assert.notEqual(r.status, 0)
    assert.match(r.all, /Cannot take the PC lock|ENOENT/)
  }
})
test('exec inside its own hold runs at once, its own key left as it is', t => {
  const inner = join(folder(t), 'inner.mjs')
  fs.writeFileSync(inner, 'console.log("key " + process.env.RAPTOR_GATE_HOLDER)')
  const gl = join(PORT, 'scripts/gatelock.mjs')
  const r = exec(t, ['t — outer', '--', process.execPath, gl, 'exec', 't — inner', '--', process.execPath, inner], { lockable: true })
  assert.equal(r.status, 0, r.all)
  assert.match(r.stdout, /key \d+/)
  assert.equal((r.all.match(/released/g) ?? []).length, 1, 'one hold, one release')
})
test('exec with an unknown reason stops at once with the list, and its value is never the name', t => {
  const r = exec(t, ['--why', 'banana', 't — x', '--', process.execPath, '-e', '0'])
  assert.equal(r.status, 2, r.all)
  assert.match(r.all, /private.*windows.*timing/s)
  const file = join(folder(t), 'owner.mjs')
  fs.writeFileSync(file, `import fs from 'node:fs'\nconsole.log(fs.readFileSync(process.env.RAPTOR_GATE_LOCK + '/owner.txt', 'utf8'))`)
  const ok = exec(t, ['--why', 'windows', '--chat', '540', 't — x', '--', process.execPath, file], { lockable: true })
  assert.equal(ok.status, 0, ok.all)
  assert.match(ok.stdout, /^t — x$/m)
  assert.match(ok.stdout, /^why: windows$/m)
})
test('exec of a whole check is refused before the PC is closed; anything unread says so and runs', t => {
  const cwd = checkout(t)
  const no = exec(t, ['t — self-test', '--', 'node', 'scripts/docsize-selftest.mjs'], { cwd })
  assert.equal(no.status, 2, no.all)
  assert.match(no.all, /PC DOOR — NOT RUN HERE/)
  const yes = exec(t, ['t — x', '--', process.execPath, '-e', '0'], { cwd, lockable: true })
  assert.equal(yes.status, 0, yes.all)
  assert.match(yes.all, /not read: anything inside it that GitHub can run will be refused/)
})
test('run meets the door too', t => {
  const cwd = checkout(t), { lock } = pcWorld(t)
  const r = cp.spawnSync(process.execPath, [join(PORT, 'scripts/gatelock.mjs'), 'run', '--from', cwd], { cwd, encoding: 'utf8', env: process.env, windowsHide: true, timeout: 30_000 })
  assert.equal(r.status, 2, r.stdout + r.stderr)
  assert.match(r.stdout + r.stderr, /PC DOOR — NOT RUN HERE/)
  assert.equal(fs.existsSync(lock), false)
})
test('the booking code itself never reads as a script that opens a browser', () => {
  for (const f of ['pc-door.mjs', 'pc-places.mjs', 'pc-record.mjs', 'gatelock.mjs']) assert.equal(opensBrowser(join(PORT, 'scripts', f)), false, f)
  for (const c of ['chromium.launch()', 'a.launchServer ({})', 'b.launchPersistentContext(x)']) assert.equal(launches(c), true, c)
  assert.equal(launches('"chromium.launch()"'), false, 'a quoted example')
})
test('every kind a runner names has its row', () => {
  for (const kind of ['unit files', 'unit suite', 'browser suite', 'chosen browser files', 'the full gate set', 'Tracker smoke', 'speed check', 'adapted probes', 'one probe', 'document self-test', 'other'])
    assert.ok(kind in ROUTES, kind)
})
