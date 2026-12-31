// The PC's one door ([PC-DOOR], his D4430). Every test uses a disposable lock and record; none opens a browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import cp from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as doorway from './pc-door.mjs'
import { createPC, requireExclusive, startHeavy, startLightJob, tryWriter } from './pc-places.mjs'
import setupBrowser from './pc-places.mjs'
import setupUnits from './pc-record.mjs'
import { status, tryTake } from './gatelock.mjs'
import { readTimes, slowFile } from './ci/tests-form.mjs'
import { verdict } from '../../.claude/hooks/push-guard.mjs'

const { booksItself, door, insideDoor, launches, opensBrowser, parse, REASONS, ROUTES, say, sendName, splitSends, wholeCheck } = doorway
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
  for (const k of ['CI', 'RAPTOR_GATE_HOLDER', 'RAPTOR_LIGHT_TICKET', 'RAPTOR_WALK_GROUP', 'WALK_BROWSERS', 'PC_ONE_FILE', 'PC_BREAK_RUN', 'CLAUDE_CODE_REMOTE'])
    if (!(k in extra)) delete process.env[k]
  t.after(() => { process.env = old })
  return { dir, lock: env.RAPTOR_GATE_LOCK, root: env.RAPTOR_PC_RECORD }
}
const quiet = { sample: async () => 0, busy: async () => false, log() {}, branch: 'claude/job', session: 'one' }
const at = cwd => (kind, facts) => door(kind, { ...facts, files: facts?.files?.map(sendName), cwd, tested: cwd })
/* a stand-in vitest; with a root of its own, its files are there on disk */
const units = (files, extra = {}) => {
  const root = extra.config?.root
  if (root) for (const f of files) { fs.mkdirSync(dirname(join(root, f)), { recursive: true }); if (!fs.existsSync(join(root, f))) fs.writeFileSync(join(root, f), '') }
  return { isRootProject: () => true, vitest: { filenamePattern: ['src/ui'], config: {},
    globTestSpecifications: async () => files.map(f => ({ moduleId: join(root ?? PORT, f).replaceAll('\\', '/') })), ...extra } }
}
const three = ['src/ui/a.test.tsx', 'src/ui/b.test.tsx', 'src/c.test.ts']

test('the door: what GitHub can run is refused, the rest runs with its reason found', t => {
  const cwd = checkout(t)
  for (const kind of ['unit files', 'unit suite', 'browser suite', 'the full gate set', 'Tracker smoke', 'speed check', 'adapted probes', 'document self-test']) {
    const a = door(kind, { cwd, tested: cwd, files: three })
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
  assert.deepEqual(door('unit files', { tested: cwd, files: three }), { run: true, why: 'copy' })
  assert.deepEqual(door('unit suite', { cwd }), { run: true, why: 'copy' })
})
test('the door: the send line names the files as GitHub takes them, split at ten minutes, three at most', t => {
  const cwd = checkout(t)
  const text = (files, facts = {}) => door('unit files', { tested: cwd, files, ...facts }).text
  assert.match(text(['src\\ui\\a.test.tsx', 'src/c.test.ts']), /--files "src\/ui\/a\.test\.tsx src\/c\.test\.ts"/)
  assert.match(text(three), /in the background \(about \d+ min\): node "[^"]*raptor-port\/scripts\/ci\/tests-send\.mjs" --chat <your chat's number>/)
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
  assert.deepEqual(door('unit files', { tested: cwd, files: ['src/a.test.ts', 'tools/b.test.ts'] }), { run: true, why: 'no-route' })
})
test('inside a hold: only one given to a command nobody could read asks again', t => {
  const cwd = checkout(t), facts = { tested: cwd, files: three }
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
    ['npm run probes:adapted', 'adapted probes'], ['npm run test:e2e', 'browser suite'], ['npx playwright test', 'browser suite'], 
    ['node -e 0', 'other'], ['npx playwright test a.spec.ts b.spec.ts', 'other'], ['npm run perf && node x.mjs', 'other']]) {
    assert.equal(wholeCheck([c]), kind, c)
    assert.equal(wholeCheck(c.split(' ')), kind, 'words: ' + c)
  }
})

test('several unit files outside a hold: refused, nothing runs, the send line holds vitest\'s own files', async t => {
  const { lock } = pcWorld(t), cwd = checkout(t)
  const pc = createPC({ ...quiet, door: at(cwd) })
  await assert.rejects(setupUnits(units(three, { config: { root: cwd } }), pc), e => {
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
  const units3 = setupUnits(units(three, { config: { root: cwd } }), pc)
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
  for (const [kind, cwd, says] of [['adapted probes', can, /PC DOOR — NOT RUN HERE/], ['one probe', can, /gatelock\.mjs" exec .* --$/m], ['adapted probes', copy, /gatelock\.mjs" exec .* --$/m]]) {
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
  const r = exec(t, ['t — ci', '--', 'npx', 'vitest', 'run', ONE], { env: { CI: '1' } })
  assert.notEqual(r.status, 0)
  assert.match(r.all, /Cannot take the PC lock|ENOENT/)
  // typed in the command itself it is refused before any lock is asked for (read 3.3)
  const typed = exec(t, ['t — ci', '--', 'CI=1 npx vitest run a.test.ts b.test.ts'], {})
  assert.equal(typed.status, 2)
  assert.match(typed.all, /CI is set in this command/)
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
  for (const kind of ['unit files', 'slow unit file', 'unit suite', 'browser suite', 'chosen browser files', 'the full gate set', 'Tracker smoke', 'speed check', 'adapted probes', 'one probe', 'document self-test', 'break tests', 'other'])
    assert.ok(kind in ROUTES, kind)
})

// ---- the read of step 1 (chat 542, 23 Dec 26): each finding with its own input ------------------------------------------
const node = (args, opts = {}) => {
  const env = { ...(opts.env ?? process.env) }
  const r = cp.spawnSync(process.execPath, args, { cwd: PORT, encoding: 'utf8', windowsHide: true, timeout: 60_000, ...opts, env })
  return { ...r, all: r.stdout + r.stderr }
}
const TWO = [ONE, 'src/engine/keys.test.ts']
/* The real vitest on this project's own files, its setup told that they stand in `cwd`: this checkout may share no commit with main (GitHub's). */
function realVitest(t, cwd) {
  const dir = folder(t), setup = join(dir, 'setup.mjs'), config = join(dir, 'vitest.config.mjs')
  fs.writeFileSync(setup, `import setup from ${JSON.stringify(here('pc-record.mjs'))}\nimport { unitTarget } from ${JSON.stringify(here('pc-door.mjs'))}\nexport default p => setup(p, undefined, x => { const own = unitTarget(x); return own && { ...own, tested: ${JSON.stringify(cwd)} } })\n`)
  fs.writeFileSync(config, `export default { test: { name: 'raptor', include: ['src/**/*.test.{ts,tsx}'], globalSetup: [${JSON.stringify(setup)}] } }\n`)
  return ['--root', PORT, '--config', config]
}
test('read 1: the real vitest, refused, says only the door\'s words and ends with 2, never a failed test\'s 1', t => {
  const cwd = checkout(t)
  pcWorld(t)
  const r = node([join(PORT, 'node_modules/vitest/vitest.mjs'), 'run', ...realVitest(t, cwd), ...TWO], { cwd })
  assert.equal(r.status, 2, r.all)
  assert.match(r.stderr, /PC DOOR — NOT RUN HERE \(D4430\): GitHub can run these 2 unit test files\./)
  assert.doesNotMatch(r.all, /No test files found|Unhandled Error|\n\s+at /)
  assert.match(r.all.trimEnd().split('\n').slice(-7).join('\n'), /PC DOOR/, 'whole within the last lines a chat reads')
})
test('read 1: a refused browser suite says only the door\'s words and ends with 2', t => {
  const cwd = checkout(t), { dir } = pcWorld(t), file = join(dir, 'setup.mjs')
  fs.writeFileSync(file, `import setup from ${JSON.stringify(here('pc-places.mjs'))}\nawait setup({ workers: 1, projects: [], configFile: 'x' })\nconsole.log('it runs')\n`)
  const r = node([file], { cwd })
  assert.equal(r.status, 2, r.all)
  assert.match(r.stderr, /^PC DOOR — NOT RUN HERE/)
  assert.doesNotMatch(r.all, /it runs|\n\s+at /)
})
test('read 2: refused inside a hold, the way out is a reason on the command that was given the PC', t => {
  const where = checkout(t), facts = { cwd: where, tested: where, files: three, command: 'npx vitest run x' }
  for (const kind of ['unit files', 'browser suite']) {
    const { text } = insideDoor(kind, facts, 'x\nwhy: no-route')
    assert.match(text, /start that command again with --why <private\|windows\|timing>/)
    assert.doesNotMatch(text, /exec "/, 'a second exec inside the hold would be refused again')
  }
})
test('read 2: an unknown reason is refused inside a hold too', t => {
  const gl = join(PORT, 'scripts/gatelock.mjs')
  const r = exec(t, ['t — outer', '--', process.execPath, gl, 'exec', 't — inner', '--why', 'banana', '--', process.execPath, '-e', '0'], { lockable: true })
  assert.equal(r.status, 2, r.all)
  assert.match(r.all, /--why takes one of private/)
})
test('read 3: a break list with several test files is sent to GitHub\'s break job, and nothing is broken', t => {
  const cwd = checkout(t), { dir } = pcWorld(t), list = join(dir, 'list.json')
  const one = { n: 1, name: 'a', file: '../a.txt', find: 'a', put: 'b', tests: ['src/a.test.ts'] }
  const ask = (breaks, ...more) => {
    fs.writeFileSync(list, JSON.stringify(breaks))
    return node([join(PORT, 'scripts/handpass/breaks.mjs'), list, ...more], { cwd })
  }
  const both = [one, { ...one, n: 2, tests: ['src/b.test.ts'] }]
  const r = ask(both)
  assert.equal(r.status, 2, r.all)
  assert.match(r.all, /PC DOOR — NOT RUN HERE.*GitHub's break job.*gh workflow run breaks\.yml --ref \S+ -f list=/s)
  assert.doesNotMatch(r.all, /unbroken|ERROR|DONE/i)
  assert.match(ask(both, '1').all, /unbroken first/, 'one test file at a time is a small job')
})
test('read 4: a whole browser check is known however it is typed, and so is the self-test', () => {
  for (const [c, kind] of [['npx playwright test --reporter=line', 'browser suite'], ['npm run test:e2e -- --workers=6', 'browser suite'], ['npm run e2e:quick', 'browser suite'],
    ['npm.cmd run perf', 'speed check'], ['npx.cmd playwright test', 'browser suite'], ['node scripts\\docsize-selftest.mjs', 'document self-test'],
    ['node "scripts/docsize-selftest.mjs" > a.txt 2>&1', 'document self-test'], ['git diff scripts/docsize-selftest.mjs', 'other'], ['node x.mjs scripts/docsize-selftest.mjs', 'other'],
    ['node scripts/docsize-selftest.mjs && node x.mjs', 'document self-test'], ['npx playwright test -c other.ts', 'other'], ['npm run e2e:quick -- e2e/a.spec.ts', 'other']])
    assert.equal(wholeCheck([c]), kind, c)
  assert.equal(booksItself(['npm.cmd run build'], { cwd: PORT, env: {}, oneBrowserFile: () => false }), true)
})
test('read 5: a folder given by vitest\'s short -r, or no config, never runs without the lock', () => {
  for (const c of ['npx vitest run -r other --globals', 'npx vitest run -r=other', 'npx vitest run src/a.test.ts --no-config'])
    assert.equal(booksItself([c], { cwd: PORT, env: {}, oneBrowserFile: () => false }), false, c)
})
test('read 6: a runner gives the words to put in front, never the command; --in names a folder', t => {
  const cwd = checkout(t), r = required(t, 'one probe', {}, cwd)
  assert.match(r.stderr, /type your command again with this in front of the step that started this run\. Fill in <what>:\nnode "[^"]+gatelock\.mjs" exec "[^"]+" --\s*$/)
  assert.doesNotMatch(r.stderr, /&&|x\.cjs/)
  const show = join(folder(t), 'show.mjs')
  fs.writeFileSync(show, 'console.log("in " + process.cwd())')
  const ran = exec(t, ['t — in', '--in', cwd, '--', process.execPath, show], { lockable: true })
  assert.equal(ran.status, 0, ran.all)
  assert.ok(ran.stdout.includes('in ' + fs.realpathSync(cwd)), ran.stdout)
})
test('read 7: a cloud machine has its PC to itself: the door runs what it is asked, reason found', t => {
  const cwd = checkout(t)
  pcWorld(t, { CLAUDE_CODE_REMOTE: 'true' })
  assert.deepEqual(door('unit suite', { cwd }), { run: true, why: 'cloud' })
})
test('read 8: an interrupted small job is given time to hand its place back', { timeout: 60_000 }, t => {
  const { dir, root } = pcWorld(t), job = join(dir, 'job.mjs'), stop = join(dir, 'stop.mjs'), done = join(dir, 'done')
  // a small job that takes a moment to clean up once interrupted, and one that never ends
  fs.writeFileSync(job, `import fs from 'node:fs'\nfs.writeFileSync(${JSON.stringify(join(dir, 'up'))}, '')\nif (process.argv[2] === 'ends') setTimeout(() => { fs.writeFileSync(${JSON.stringify(done)}, ''); process.exit(0) }, 1200)\nelse setInterval(() => {}, 1000)\n`)
  fs.writeFileSync(stop, `import fs from 'node:fs'\nconst t = setInterval(() => { if (fs.existsSync(${JSON.stringify(join(dir, 'up'))})) { clearInterval(t); process.emit('SIGINT') } }, 20)\nt.unref()\n`)
  assert.ok(root)
  // inside its own hold exec runs the command plainly: the same path as a small job's
  fs.mkdirSync(process.env.RAPTOR_GATE_LOCK)
  fs.writeFileSync(join(process.env.RAPTOR_GATE_LOCK, 'owner.txt'), `t — outer\nstarted: ${new Date().toISOString()}\nholder-pid: ${process.pid}\n`)
  const env = { ...process.env, RAPTOR_GATE_HOLDER: String(process.pid) }
  for (const how of ['ends', 'hangs']) {
    fs.rmSync(join(dir, 'up'), { force: true })
    const at = Date.now(), r = node(['--import', pathToFileURL(stop).href, join(PORT, 'scripts/gatelock.mjs'), 'exec', 't — i', '--', process.execPath, job, how], { env })
    assert.equal(r.status, 130, r.all)
    if (process.platform === 'win32') assert.equal(fs.existsSync(done), true, 'its clean-up ran')
    assert.ok(Date.now() - at < 20_000, 'one that never ends is stopped')
  }
})
test('read 9: a checkout under another folder named raptor-port is read by its own', t => {
  const top = join(folder(t), 'raptor-port/x'), port = join(top, 'raptor-port'); fs.mkdirSync(join(port, 'src'), { recursive: true }); git(top, 'init', '-q')
  for (const f of ['src/a.test.ts', 'src/b.test.ts']) fs.writeFileSync(join(port, f), '')
  assert.deepEqual(doorway.unitTarget({ root: port, files: [join(port, 'src/a.test.ts'), join(port, 'src/b.test.ts')] })?.files, ['src/a.test.ts', 'src/b.test.ts'])
  // the door itself shortens nothing: a name with another folder in front is no name of this one's
  assert.deepEqual(door('unit files', { tested: checkout(t), files: ['D:/raptor-port/x/raptor-port/src/a.test.ts', 'src/b.test.ts'] }), { run: true, why: 'no-route' })
})
test('read 10: with CI set the preload books nothing; inside a hold with no reason the scripts and browser runs ask again', async t => {
  const cwd = checkout(t), { root, lock } = pcWorld(t, { CI: 'true' }), cli = join(folder(t), 'npm/bin/npm-cli.js')
  fs.mkdirSync(join(cli, '..'), { recursive: true })
  fs.writeFileSync(cli, 'console.log("npm ran")')
  const r = node(['--import', here('pc-browser.mjs'), cli, 'run', 'build'])
  assert.match(r.stdout, /npm ran/, r.all)
  assert.equal(fs.existsSync(root), false, 'no record was made')
  delete process.env.CI
  fs.mkdirSync(lock)
  fs.writeFileSync(join(lock, 'owner.txt'), `t — x\nstarted: ${new Date().toISOString()}\nholder-pid: ${process.pid}\nwhy: no-route\n`)
  process.env.RAPTOR_GATE_HOLDER = String(process.pid)
  const pc = createPC({ ...quiet, door: at(cwd) })
  await assert.rejects(setupBrowser({ workers: 1, projects: [], configFile: 'x' }, { pc, args: [] }), /PC DOOR/)
  const file = join(folder(t), 'ask.mjs')
  fs.writeFileSync(file, `import { requireExclusive } from ${JSON.stringify(here('pc-places.mjs'))}\nrequireExclusive('node x.cjs', process.argv[2])\nconsole.log('it runs')\n`)
  assert.match(node([file, 'speed check'], { cwd }).stderr, /PC DOOR/)
  assert.match(node([file, 'one probe'], { cwd }).stdout, /it runs/)
})

test('the door says a send is public, and what to do with work that must stay private', () => {
  const text = say.refused('unit files', 'send', { files: ['src/a.test.ts', 'src/b.test.ts'], port: PORT })
  assert.match(text, /unsaved work too, on a public branch[^]*must stay private, run the files one at a time here/)
})

// ---- the last reads (chat 549): read 2's findings, each first shown failing -------------------------------------------------
/* a lock held by this live program for another chat's check */
function heldByOther(lock, why = 'no-route', kind = 'node tests x') {
  fs.mkdirSync(lock)
  fs.writeFileSync(join(lock, 'owner.txt'), `claude/other — node tests\nstarted: ${new Date().toISOString()}\nsession: other\nkind: ${kind}\nholder-pid: ${process.pid}\nwhy: ${why}\n`)
}
const later = (args, opts = {}) => new Promise(res => {
  let all = ''
  const p = cp.spawn(process.execPath, args, { cwd: PORT, windowsHide: true, ...opts, env: { ...(opts.env ?? process.env) } })
  p.stdout.on('data', d => { all += d }); p.stderr.on('data', d => { all += d }); p.on('close', status => res({ status, all }))
})
const VITEST = join(PORT, 'node_modules/vitest/vitest.mjs'), GATELOCK = join(PORT, 'scripts/gatelock.mjs')

test('final 2.1: a check that did not run is never counted as a break caught by the older break scripts', t => {
  const dir = join(PORT, 'scripts/handpass')
  const runs = fs.readdirSync(dir).filter(f => f.endsWith('.mjs') && f !== 'breaks.mjs' && /vitest(?:\.mjs)?['")]*[, ]+'?run\b/.test(fs.readFileSync(join(dir, f), 'utf8')))
  assert.ok(runs.length >= 10, runs.join())
  for (const f of runs) assert.match(fs.readFileSync(join(dir, f), 'utf8'), /stopIfNotRun\(/, f)
  // the real one, in a stand-in project: its vitest is one that the door refused
  const { dir: box } = pcWorld(t), page = join(box, 'src/ui/LogicPage.tsx'), bin = join(box, 'node_modules/.bin')
  for (const d of [join(box, 'src/ui'), join(box, 'node_modules/vitest'), bin]) fs.mkdirSync(d, { recursive: true })
  const text = 'onMouseDown={e => e.preventDefault()}'
  for (const [code, words] of [[75, 'PC BUSY — NOT RUN: waited'], [2, 'PC DOOR — NOT RUN HERE (D4430)']]) {
    fs.writeFileSync(page, text)
    const fake = join(box, 'node_modules/vitest/vitest.mjs')
    fs.writeFileSync(fake, `console.error(${JSON.stringify(words)}); process.exit(${code})`)
    fs.writeFileSync(join(bin, 'vitest.cmd'), `@node "${fake}" %*\r\n`)
    fs.writeFileSync(join(bin, 'vitest'), `#!/bin/sh\nexec node "${fake.replaceAll('\\', '/')}" "$@"\n`, { mode: 0o755 })
    const r = cp.spawnSync(process.execPath, [join(dir, 'breaks-logic-fixes.mjs')], { cwd: box, encoding: 'utf8', env: process.env, windowsHide: true, timeout: 60_000 })
    assert.equal(r.status, code, r.stdout + r.stderr)
    assert.ok((r.stdout + r.stderr).includes(words))
    assert.doesNotMatch(r.stdout, /RED/)
    assert.equal(fs.readFileSync(page, 'utf8'), text, 'the file put back')
  }
})
test('final 2.2: a busy record is said in the door\'s words by exec and by the runners, with the give-up\'s code', async t => {
  const { root, dir } = pcWorld(t, { PC_WAIT_MS: '3000' }), copy = checkout(t, 'git')
  fs.mkdirSync(root)
  const { tryWriter } = await import('./pc-places.mjs')
  const release = tryWriter(root, 'writer')
  const setup = join(dir, 'setup.mjs')
  fs.writeFileSync(setup, `import setup from ${JSON.stringify(here('pc-places.mjs'))}\nprocess.argv = [process.argv[0], 'x', 'test', 'a.spec.ts', 'b.spec.ts']\nawait setup({ workers: 1, projects: [], configFile: 'x' })\nconsole.log('it runs')\n`)
  try {
    const [exec, unit, browser] = await Promise.all([later([GATELOCK, 'exec', 'claude/x — y', '--', 'node --version']),
      later([VITEST, 'run', ...realVitest(t, copy), ...TWO], { cwd: copy }), later([setup], { cwd: copy })])
    for (const [name, r] of Object.entries({ exec, unit, browser })) {
      assert.equal(r.status, 75, name + ': ' + r.all)
      assert.match(r.all, /^PC BUSY — NOT RUN: the PC's record is being written[^]*ask again/m, name)
      assert.doesNotMatch(r.all, /No test files found|Unhandled|it runs|\n\s+at /, name)
    }
  } finally { release() }
})
test('final 2.2: no access to the lock is said in the door\'s words by exec and by the runners', async t => {
  const { dir } = pcWorld(t), copy = checkout(t, 'git')
  process.env.RAPTOR_GATE_LOCK = join(dir, 'file', 'lock')
  fs.writeFileSync(join(dir, 'file'), 'not a folder')
  const deny = join(dir, 'deny.mjs')
  // a sandbox: nothing may be made beside the lock
  fs.writeFileSync(deny, `import fs from 'node:fs'\nimport { syncBuiltinESMExports } from 'node:module'\nconst real = fs.mkdirSync\nfs.mkdirSync = (p, ...a) => { if (String(p).includes('.taking-')) throw Object.assign(Error('EPERM: operation not permitted'), { code: 'EPERM' }); return real(p, ...a) }\nsyncBuiltinESMExports()\n`)
  process.env.RAPTOR_GATE_LOCK = join(dir, 'lock')
  const pre = ['--import', pathToFileURL(deny).href]
  const [exec, unit] = await Promise.all([later([...pre, GATELOCK, 'exec', 'claude/x — y', '--', 'node --version']), later([...pre, VITEST, 'run', ...realVitest(t, copy), ...TWO], { cwd: copy })])
  for (const [name, r] of Object.entries({ exec, unit })) {
    assert.equal(r.status, 2, name + ': ' + r.all)
    assert.match(r.all, /^PC DOOR — NOT RUN: Cannot take the PC lock from this sandbox/m, name)
    assert.doesNotMatch(r.all, /No test files found|Unhandled|\n\s+at /, name)
  }
})
test('final 2.3: a break list whose tests gave up says so, with their code, and calls nothing unbroken', t => {
  const { dir, lock } = pcWorld(t, { PC_WAIT_MS: '800' }), list = join(dir, 'list.json')
  heldByOther(lock)
  fs.writeFileSync(join(dir, 'a.txt'), 'a')
  fs.writeFileSync(list, JSON.stringify([{ n: 1, name: 'a', file: join(dir, 'a.txt'), find: 'a', put: 'b', tests: [ONE] }]))
  const r = node([join(PORT, 'scripts/handpass/breaks.mjs'), list])
  assert.equal(r.status, 75, r.all)
  assert.match(r.all, /^PC BUSY — NOT RUN/m)
  assert.doesNotMatch(r.all, /FAIL UNBROKEN|DONE|CAUGHT/)
  assert.equal(fs.readFileSync(join(dir, 'a.txt'), 'utf8'), 'a')
  // vitest's own five minutes of waiting are not taken from a break's four
  assert.match(fs.readFileSync(join(PORT, 'scripts/handpass/breaks.mjs'), 'utf8'), /timeout: limitMs \+ /)
})
test('final 2.6: behind a long check the chat is told to ask again while its place is still kept', () => {
  const words = n => say.gaveUp({ job: 'heavy', waited: 100, early: true, on: { who: 'claude/x', what: 'e2e', since: Date.now(), freeIn: n * 60_000 } })
  assert.match(words(40), /free in about 40 min[^]*ask again with the same command in about 14 min/)
  assert.match(words(12), /ask again with the same command in about 12 min/)
})
test('final 2.7: a browser test waits five minutes in all, for its build, its browsers or the processor', async t => {
  const { lock } = pcWorld(t, { PC_WAIT_MS: '2000' }), pc = createPC(quiet)
  heldByOther(lock)
  setTimeout(() => fs.rmSync(lock, { recursive: true }), 1300)
  const began = Date.now()
  let built
  const e = await setupBrowser({ configFile: 'x', workers: 1, projects: [] }, { args: ['e2e/geometry.spec.ts'], pc,
    build: async () => { built = Date.now(); heldByOther(lock); return 0 }, preview: async () => ({ close() {} }) }).then(() => assert.fail('it ran'), e => e)
  assert.ok(built, String(e))
  assert.equal(e.busy, true, String(e))
  assert.ok(Date.now() - began < 3300, 'it waited ' + (Date.now() - began) + ' ms of 2000')
  assert.match(e.message, /waited 2 s for/, 'the whole wait is said')
  fs.rmSync(lock, { recursive: true })
  // a run that holds the whole PC: what is left for the processor is what the line did not take
  const figures = { ...doorway.WAIT }
  Object.assign(doorway.WAIT, { settle: 100, look: 100 })
  t.after(() => Object.assign(doorway.WAIT, figures))
  heldByOther(lock)
  setTimeout(() => fs.rmSync(lock, { recursive: true }), 1000)
  const from = Date.now(), loaded = createPC({ ...quiet, sample: async () => 99, door: () => ({ run: true, why: 'windows' }) })
  const slow = await setupBrowser({ configFile: 'x', workers: 1, projects: [] }, { args: [], pc: loaded, build: async () => 0 }).then(() => assert.fail('it ran'), e => e)
  assert.match(slow.message, /processor/)
  assert.ok(Date.now() - from < 3900, 'it waited ' + (Date.now() - from) + ' ms of 2000')
})
test('final 2.9: a break list outside the checkout is told to go where GitHub can read it', t => {
  const cwd = checkout(t), { dir } = pcWorld(t), one = { n: 1, name: 'a', file: '../a.txt', find: 'a', put: 'b', tests: ['src/a.test.ts'] }
  const both = JSON.stringify([one, { ...one, n: 2, tests: ['src/b.test.ts'] }]), out = join(dir, 'my-list.json')
  fs.writeFileSync(out, both)
  const ask = list => node([join(PORT, 'scripts/handpass/breaks.mjs'), list], { cwd }).all
  assert.match(ask(out), /First copy the list to scripts\/handpass\/breaks\/my-list\.json and commit it[^]*-f list=scripts\/handpass\/breaks\/my-list\.json/)
  fs.mkdirSync(join(cwd, 'scripts/handpass/breaks'), { recursive: true })
  fs.writeFileSync(join(cwd, 'scripts/handpass/breaks/in.json'), both)
  const inside = ask('scripts/handpass/breaks/in.json')
  assert.match(inside, /-f list=scripts\/handpass\/breaks\/in\.json/)
  assert.doesNotMatch(inside, /First copy/)
})
test('final 2.10: vitest list and related are known for what they run, and the refusal gives the words to put in front', { timeout: 90_000 }, async t => {
  const cwd = checkout(t), { root } = pcWorld(t)
  const [list, all, named] = await Promise.all([later([VITEST, 'list', ONE]), later([VITEST, 'list', '--root', PORT], { cwd }),
    later([VITEST, 'run', ...realVitest(t, cwd), ...TWO, '-t', 'a b', '--project', 'raptor'], { cwd })])
  assert.equal(list.status, 0, list.all)
  assert.match(fs.readFileSync(join(root, 'light-history.jsonl'), 'utf8'), /"kind":"unit file"/, 'a small job, counted')
  assert.equal(all.status, 2, all.all)
  assert.match(all.all, /NOT RUN[^]*--filesOnly/)
  assert.equal(named.status, 2, named.all)
  assert.match(named.all, /with this in front of the step that started this run\.[^\n]*\r?\nnode "[^"]+gatelock\.mjs" exec "[^"]+" --why <private\|windows\|timing> --\r?$/m)
  // `related` and --changed choose the files: vitest's own list is taken, never "the whole suite" (the real `related` takes
  // vitest half a minute before its setup; tried by hand)
  for (const config of [{ changed: true }, { related: ['src/c.ts'] }]) {
    const chose = files => ({ isRootProject: () => true, vitest: { ...units(files, { config: { root: cwd } }).vitest, filenamePattern: [], config: { ...config, root: cwd }, state: { getPaths: () => files.map(f => join(cwd, f).replaceAll('\\', '/')) } } })
    const pc = createPC({ ...quiet })
    await assert.rejects(setupUnits(chose(three), pc), /these 3 unit test files/)
    const done = await setupUnits(chose(three.slice(0, 1)), pc)
    assert.equal(pc.snapshot().light.length, 1, 'one file is a small job')
    await done()
  }
})
test('final 2.11: the document self-test is known wherever it stands in a command or a script', t => {
  const dir = folder(t)
  fs.writeFileSync(join(dir, 'check.sh'), 'npm run build\nnode scripts/docsize-selftest.mjs\n')
  fs.writeFileSync(join(dir, 'other.sh'), 'npm run build\nnode --test a.test.mjs b.test.mjs\necho "node scripts/docsize-selftest.mjs"\n')
  for (const [c, kind] of [['cd raptor-port && node scripts/docsize-selftest.mjs', 'document self-test'], ['node x.mjs && node scripts/docsize-selftest.mjs --parts 4 > a.txt', 'document self-test'],
    ['node --max-old-space-size=4096 scripts/docsize-selftest.mjs', 'document self-test'], ['bash check.sh', 'document self-test'], ['bash other.sh', 'other'], ['cat check.sh', 'other'],
    ['cd raptor-port && npm run perf', 'speed check'], ['npm run perf && node x.mjs', 'other'], ['git diff scripts/docsize-selftest.mjs', 'other']])
    assert.equal(wholeCheck([c], undefined, dir), kind, c)
  assert.equal(wholeCheck(['bash', 'check.sh'], undefined, dir), 'document self-test')
  assert.equal(doorway.scriptNeedsLock('node scripts/docsize-selftest.mjs'), 'document self-test')
  assert.equal(doorway.scriptNeedsLock('node --test a.test.mjs b.test.mjs'), 'node tests')
  assert.equal(doorway.scriptNeedsLock('npm run build'), null)
})
test('final 2.12: run inside its own hold is refused at once; its refusal says where the reason goes; a set port in use runs nothing', async t => {
  const cwd = checkout(t), { lock, root, dir } = pcWorld(t, { PC_WAIT_MS: '4000' })
  heldByOther(lock, 'windows')
  const began = Date.now(), nested = node([GATELOCK, 'run', '--why', 'windows', '--logs', join(dir, 'logs')], { env: { ...process.env, RAPTOR_GATE_HOLDER: String(process.pid) } })
  assert.equal(nested.status, 2, nested.all)
  assert.match(nested.all, /^PC DOOR — NOT RUN.*already has the PC/m)
  assert.ok(Date.now() - began < 3500, 'it waited for itself')
  fs.rmSync(lock, { recursive: true })
  const no = node([GATELOCK, 'run', '--from', cwd, '--logs', join(dir, 'my logs'), '--chat', '9'])
  assert.equal(no.status, 2)
  assert.match(no.all, /start it again with --why <private\|windows\|timing> after "run"\.\s*$/)
  const server = (await import('node:net')).createServer().listen(0, '127.0.0.1')
  await new Promise(r => server.once('listening', r))
  const port = await later([GATELOCK, 'exec', 't — x', '--why', 'windows', '--', 'npx playwright test a.spec.ts b.spec.ts'], { env: { ...process.env, E2E_PORT: String(server.address().port) } })
  server.close()
  assert.notEqual(port.status, 0)
  assert.match(port.all, /released \(nothing ran\)/)
  assert.doesNotMatch(port.all, /the command exited/)
  const end = fs.readFileSync(join(root, 'door.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x)).filter(x => x.event === 'end').at(-1)
  assert.equal(end.outcome, 'failed')
})

// ---- the read of the fixes (chat 551), each first shown failing ---------------------------------------------------------
test('last 3.2: every break script stops on a check that did not run, whatever it runs and whatever it is written in', t => {
  const dir = join(PORT, 'scripts/handpass'), own = f => fs.readFileSync(join(dir, f), 'utf8')
  const all = fs.readdirSync(dir, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => /break[^/]*\.(?:mjs|py)$/.test(f))
  const judges = all.filter(f => /spawnSync|execSync|subprocess/.test(own(f)))
  assert.ok(judges.length >= 23, judges.join())
  for (const f of judges) assert.match(own(f), /\b(?:stopIfNotRun|mustRun|must_run)\(/, f)
  // the real ones, in a stand-in project whose vitest and Playwright are ones the door refused or that gave up
  const { dir: box } = pcWorld(t), bin = join(box, 'node_modules/.bin'), env = { ...process.env }
  for (const d of ['src/ui', 'src/engine', 'node_modules/.bin'].map(d => join(box, d))) fs.mkdirSync(d, { recursive: true })
  const fake = join(box, 'fake.mjs')
  for (const tool of ['vitest', 'playwright']) {
    fs.writeFileSync(join(bin, tool + '.cmd'), `@node "${fake}" %*\r\n`)
    fs.writeFileSync(join(bin, tool), `#!/bin/sh\nexec node "${fake.replaceAll('\\', '/')}" "$@"\n`, { mode: 0o755 })
  }
  const page = join(box, 'src/ui/LogicPage.tsx'), oil = join(box, 'src/engine/oil.ts')
  const cases = [['breaks-logic-fixes-browser.mjs', page, "        if (rebuilding.current) return   // taken off the page", []],
    ['ows-break.py', oil, 'scIntime(f.br,scWin[0],lead)', ['B28']]]
  for (const [code, words] of [[75, 'PC BUSY — NOT RUN: waited'], [2, 'PC DOOR — NOT RUN HERE (D4430)']]) for (const [script, file, text, args] of cases) {
    fs.writeFileSync(file, text)
    fs.writeFileSync(fake, `console.error(${JSON.stringify(words)}); process.exit(${code})`)
    const r = cp.spawnSync(script.endsWith('.py') ? 'python' : process.execPath, [join(dir, script), ...args], { cwd: box, encoding: 'utf8', env, windowsHide: true, timeout: 60_000 })
    if (r.error?.code === 'ENOENT') continue                                     // a machine with no python
    assert.notEqual(r.status, 0, script)
    assert.ok((r.stdout + r.stderr).includes(words), script + ': ' + r.stdout + r.stderr)
    assert.doesNotMatch(r.stdout, /RED|GREEN|CAUGHT/, script)
    assert.equal(fs.readFileSync(file, 'utf8'), text, script + ': the file put back')
  }
})
test('last 3.3: a break script never cuts its tests short while they wait for the PC', () => {
  const dir = join(PORT, 'scripts/handpass')
  for (const f of fs.readdirSync(dir).filter(f => /break.*\.mjs$/.test(f))) {
    const text = fs.readFileSync(join(dir, f), 'utf8')
    for (const [line] of text.matchAll(/^.*vitest.*\btimeout: .*$/gm)) assert.match(line, /timeout: \w+ \+ .*waitLimit\(\)/, f)
  }
})
test('last 3.4: vitest list is known for the files it loads, whatever was typed', async t => {
  const { root } = pcWorld(t), argv = process.argv
  t.after(() => { process.argv = argv })
  const lists = (files, ...typed) => {
    process.argv = [argv[0], VITEST, 'list', ...typed]
    return { isRootProject: () => true, vitest: { config: {}, state: { getPaths: () => files.map(f => join(PORT, f).replaceAll('\\', '/')) } } }
  }
  for (const typed of [['src/ui'], ['t'], ['--json', 'out.json'], []])
    await assert.rejects(setupUnits(lists(three, ...typed), createPC(quiet)), /NOT RUN[^]*3 test files[^]*--filesOnly/, typed.join(' '))
  const pc = createPC(quiet), done = await setupUnits(lists(three.slice(0, 1), 'src/ui/a'), pc)
  assert.deepEqual(pc.snapshot().light.map(x => x.kind), ['unit file'])
  await done()
  assert.ok(root)
})

// ---- the read of the fixes, its second seat (chat 555), each first shown failing ------------------------------------------
test('last 2.8: the document self-test never gets the PC through exec, whatever starts it, nor a check of a folder moved to', t => {
  const dir = folder(t), S = 'node scripts/docsize-selftest.mjs'
  fs.writeFileSync(join(dir, 'check.cmd'), '@echo off\r\n' + S + '\r\n')
  fs.writeFileSync(join(dir, 'check.sh'), S + '\n')
  for (const c of [`cmd /c "${S}"`, `cmd /d /s /c "${S}"`, `powershell -NoProfile -Command "${S}"`, 'call ' + S, 'start /b ' + S, 'start /wait /b ' + S, 'npx node scripts/docsize-selftest.mjs', 'cmd /c check.cmd', 'call check.cmd', 'bash < check.sh',
    'node --import x scripts/docsize-selftest.mjs', 'node -r ./x.cjs scripts/docsize-selftest.mjs'])
    assert.equal(wholeCheck([c], undefined, dir), 'document self-test', c)
  for (const c of ['cmd /c "node x.mjs scripts/docsize-selftest.mjs"', 'call x.cmd', 'start scripts/docsize-selftest.mjs', 'npx prettier scripts/docsize-selftest.mjs']) assert.equal(wholeCheck([c], undefined, dir), 'other', c)
  // from a folder in no checkout, a command that first moves into one is that checkout's
  const cwd = checkout(t).replaceAll('\\', '/'), away = folder(t)
  pcWorld(t)
  for (const c of [`cd ${cwd} && npm run perf`, `cd "${cwd}" && ${S}`]) {
    const r = node([GATELOCK, 'exec', 't — m', '--in', away, '--', c])
    assert.equal(r.status, 2, r.all)
    assert.match(r.all, /^PC DOOR — NOT RUN HERE/m)
  }
})
test('last 2.12: a build that waits only for a busy record is not told it waits for the PC', async t => {
  const { root } = pcWorld(t), said = []
  let release
  const pc = createPC({ ...quiet, log: line => { said.push(line); release?.() } })
  fs.mkdirSync(root, { recursive: true })
  release = tryWriter(root, 'writer')
  const ticket = await pc.book({ type: 'light', kind: 'build' })
  if (ticket.id) await pc.close?.(ticket.id, true)
  assert.equal(said[0], 'WAIT — build waiting for PC record busy')
})

// ---- the line given back (chat 555; the design: docs/superpowers/plans/2026-12-23-pc-door-line.md) ------------------------
test('line 5: the shell reader keeps every word\'s place in the typed text', () => {
  for (const [tool, cmd] of [['Bash', "cat > n.txt <<'EOF'\nnode --test it's\nEOF\nnode --test \\\n  a.mjs \"b c\" \\\r\n d"], ['PowerShell', "$n = @'\r\nnode it''s \"\r\n'@\r\nnode --test `\n  a.mjs 'b c'"],
    ['Bash', 'A=1 for f in a b; do { x "$f"; }; done # end\nlast'], ['Bash', "x $'it\\'s' $(y z) `w` >out 2>&1; q"]]) {
    const steps = parse(cmd, tool)
    assert.ok(steps.length)
    for (const { w, q, starts, ends } of steps) {
      assert.equal(starts.length, w.length)
      w.forEach((word, i) => { if (!q[i] && !/[\\`]/.test(cmd.slice(starts[i], ends[i]))) assert.equal(cmd.slice(starts[i], ends[i]).replace(/["']/g, ''), word.replace(/["']/g, ''), cmd) })
    }
    const last = steps.at(-1)
    assert.ok(cmd.startsWith(cmd.includes('last') ? 'last' : cmd.endsWith('q') ? 'q' : 'node --test', last.starts[0]), JSON.stringify(last))
  }
})
test('cause A: a quoted command line is taken only where every shell reads it alike, and all else is refused before anything runs', async t => {
  const { howToStart, unlike } = await import('./start-words.mjs'), T = 'node --test a.test.mjs'
  // what every shell reads alike: plain words, "…" words, && between checks, output to a file
  for (const c of [T + ' && ' + T, 'npm run build && npx vitest run src/a.test.ts -t "bad one"', 'node --test --test-name-pattern "it\'s (a|b) ^x; y & z <w> *?" a.test.mjs', 'node D:\\x\\a.mjs > D:/logs/a.log 2>&1 && ' + T,
    'node "D:\\a b\\c.mjs" --flag=1,2 @scope/x', T + ' >> a.log 2>&1', T + ' 1>&2', 'cd raptor-port && npm run test:e2e -- e2e/a.spec.ts e2e/b.spec.ts']) { assert.equal(unlike(c), null, c); assert.equal(howToStart([c]).opts?.shell, true, c) }
  // THE FAMILY: the ways the two shells differ, a row each: what is typed, and the sign the refusal names
  for (const [c, sign] of [[T + " -t 'bad one'", "'"], [T + '\n&& ' + T, '\n'], [T + '\r\n' + T, '\r'], [T + ' 2>&1 | tail -4 && ' + T, '|'], [T + '; ' + T, ';'], [T + ' & ' + T, '&'], [T + ' || ' + T, '|'],
    ['node $FILE x', '$'], ['node "$FILE" x', '$'], ['node $(ls) x', '$'], ['node `ls` x', '`'], ['node "%NAME%" x', '%'], ['node %NAME% x', '%'], ['node a^b x', '^'], ['node --test *.test.mjs', '*'], ['node a?.mjs x', '?'], ['node ~/a.mjs x', '~'],
    [T + ' # note', '#'], ['(' + T + ')', '('], ['node {a,b}.mjs x', '{'], ['node x < in.txt', '<'], ['node !x y', '!'], ['node "a\\"b" x', '\\'], ['node a\\"b x', '\\'], [T + ' &> a.log', '&'], [T + ' >& a.log', '&'], ['node [ab].mjs x', '['], ['node "a b', '"'],
    ['node \u2014x y', '\u2014']]) {
    assert.equal(unlike(c)?.sign, sign, JSON.stringify(c))
    assert.match(howToStart([c]).refused, /^gatelock: a quoted command line is run by the system's own shell[^]*and this one holds [^]* Put the command in a script file[^]*Nothing ran\.$/, c)
  }
  // Windows PowerShell takes the double quotes out of a quoted command: it arrives as several words, and the answer says so
  assert.match(howToStart(['node --test --test-name-pattern bad', 'one a.test.mjs && node --test b.test.mjs']).refused, /^gatelock: the command after "--" arrived as 2 words, and the first \("node --test --test-name-pattern bad"\) holds a space and is no program here[^]*Windows PowerShell[^]*script file[^]*Nothing ran\.$/)
  // a program whose own path holds a space is a program still
  assert.equal(howToStart([process.execPath, '--version']).refused, undefined)
  // …and typed without its ending too, as Git Bash gives /usr/bin/bash on: the same finder that starts it is asked
  if (process.platform === 'win32') assert.equal(howToStart([process.execPath.replace(/\.exe$/i, ''), '--version']).refused, undefined)
  // …and a script of the folder the chat stands in, its name holding a space
  const dir = folder(t), was = process.cwd(); fs.writeFileSync(join(dir, 'my check.sh'), 'exit 0\n')
  try { process.chdir(dir); for (const words of [['my check.sh'], ['my check.sh', 'one']]) assert.doesNotMatch(howToStart(words).refused ?? '', /holds a space/, words.join('|')) } finally { process.chdir(was) }
  // both ways out say how a failing check ends the file, in either shell
  for (const words of [[T + " -t 'x y'"], ['node --test --test-name-pattern bad', 'one a.test.mjs']]) assert.match(howToStart(words).refused, /&& in Bash, and in a \.ps1 the line if \(\$LASTEXITCODE\) \{ exit \$LASTEXITCODE \} after each/)
})
test('cause A 3: a file Windows would open instead of run, named as a program inside a quoted command line, is refused', async () => {
  const { howToStart } = await import('./start-words.mjs'), T = 'node --test a.test.mjs'
  for (const c of ['./check.sh && ' + T, T + ' && D:/x/check.sh', '.\\check.ps1 && ' + T, '"D:/a b/check.ps1" && ' + T, T + ' && run.mjs x', 'check.sh one', './check.sh>out && ' + T, './check.sh> a.log && ' + T, '>a.log ./check.sh && ' + T, '> a.log 2>b.log ./check.sh']) assert.match(howToStart([c]).refused ?? 'taken', /^gatelock: [^]*Windows' shell does not run [^]*calls that a success[^]*Typed in the Bash tool, put bash in front of a Bash script; [^]*give a \.ps1 to the launcher by itself[^]*Nothing ran\.$/, c)
  for (const c of ['bash ./check.sh && ' + T, 'npm.cmd run a && ' + T, '"C:/Program Files/nodejs/node.exe" a.mjs && ' + T, 'node_modules/.bin/vitest run a && ' + T, 'node a.mjs "x && y.sh" && ' + T, 'cd ../x.y && ' + T, 'vitest>out.log && ' + T, 'node a.mjs OUT=1 && ' + T, '> a.log ' + T, '>a.log 2> b.log ' + T]) assert.equal(howToStart([c]).refused, undefined, c)
})
test('cause A 4: a setting typed in front of a program inside a quoted command line, which Windows never sets, is refused', async () => {
  const { howToStart } = await import('./start-words.mjs'), T = 'node --test a.test.mjs'
  for (const c of ['A=1 ' + T, T + ' && OUT=D:/x/out.txt ' + T, 'PATH=./node_modules/.bin vitest run', '>a.log A=1 ' + T]) assert.match(howToStart([c]).refused ?? 'taken', /^gatelock: [^]*sets nothing by [^]*script file, where a check that fails must still end it[^]*Nothing ran\.$/, c)
  // CI has an answer of its own, further on ('exec with CI set…', 'read 3.3')
  assert.equal(howToStart(['CI=1 ' + T]).refused, undefined)
})
test('cause A 2: a cd to another drive inside a quoted command line, which Windows leaves undone without a word, is refused', async () => {
  const { strayCd, howToStart } = await import('./start-words.mjs'), D = 'D:\\work\\copy', T = 'node --test a.test.mjs'
  for (const c of ['cd C:/x && ' + T, 'cd C:\\x && ' + T, 'cd "c:/a b" && ' + T, T + ' && cd  C:/x && ' + T, 'chdir C:/x && ' + T, 'cd D:/x && cd C:/y && ' + T]) assert.equal(strayCd(c, D)?.toLowerCase(), 'c:', c)
  // cd /d does change the drive: from then on that one is where the line stands
  assert.equal(strayCd('cd /d C:/x && ' + T, D), null); assert.equal(strayCd('cd /d C:/x && ' + T + ' && cd D:/y && ' + T, D)?.toLowerCase(), 'd:')
  for (const c of ['cd D:/x && ' + T, 'cd d:\\x && ' + T, 'cd raptor-port && ' + T, 'cd .. && ' + T, 'node C:/x/a.mjs && ' + T, 'node a.mjs "cd C:/x"', T]) assert.equal(strayCd(c, D), null, c)
  // a folder with no drive (Linux) has none to leave
  assert.equal(strayCd('cd C:/x && ' + T, '/home/x'), null)
  if (process.platform !== 'win32') return
  const there = /^c:/i.test(process.cwd()) ? 'D:' : 'C:'
  assert.match(howToStart(['cd ' + there + '/x && ' + T]).refused, /^gatelock: [^]*a folder for each drive[^]*--in "<the folder>"[^]*Nothing ran\.$/)
})
test('line 6: exec hands every word over whole, or says aloud that it cannot, before anything is waited for', { timeout: 60_000 }, async t => {
  const { howToStart, startWords } = await import('./start-words.mjs'), dir = folder(t), win = process.platform === 'win32'
  fs.writeFileSync(join(dir, 'argv.mjs'), 'console.log(JSON.stringify(process.argv.slice(2)))')
  fs.writeFileSync(join(dir, 'argv.sh'), 'node "$(dirname "$0")/argv.mjs" "$@"\n')
  fs.writeFileSync(join(dir, 'shim.cmd'), '@ECHO off\r\nnode "%~dp0argv.mjs" %*\r\n')
  fs.writeFileSync(join(dir, 'argv.ps1'), 'param([string]$Name, [Parameter(ValueFromRemainingArguments)]$Rest)\nnode "$PSScriptRoot/argv.mjs" $Name @Rest\nnode -e "process.exit(3)"\n')
  const said = words => new Promise((res, rej) => {
    const how = howToStart(words)
    if (how.refused) return res(how.refused)
    const p = startWords(how, { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true })
    let out = ''
    p.stdout.on('data', d => { out += d }); p.on('error', rej); p.on('close', code => res(code ? { code, out: JSON.parse(out) } : JSON.parse(out)))
  })
  const sets = [['a.test.mjs', 'b.test.mjs'], ['b c', '--test-name-pattern', '50% ^x'], ['--grep', 'a b|c'], ['drag & drop'], ['%PATH%'], ['^caret', 'a^b'], ['say "hi"'], ["it's"], ['*.mjs'], ['@argv.mjs'], ['{a,b}'], ['C:\\dir with space\\'],
    ['(x)', '<y>', 'a;b', 'a,b', 'a=b', '!x!'], [''], ['$f', '`x`', '~'], ['line1\nline2']]
  await Promise.all(sets.map(async words => {
    assert.deepEqual(await said(['node', join(dir, 'argv.mjs'), ...words]), words, 'node')
    if (!win) return
    const hard = words.some(w => /[%"\n]/.test(w)), cmd = await said([join(dir, 'shim.cmd'), ...words])
    if (hard) assert.match(cmd, /is a \.cmd file[^]*Nothing ran\.$/)
    else assert.deepEqual(cmd, words, '.cmd')
    if (!howToStart(['bash', '-c', 'x']).refused) assert.deepEqual(await said([join(dir, 'argv.sh'), ...words]), words, '.sh')
  }))
  if (win) assert.deepEqual(await said([join(dir, 'argv.ps1'), '-Name', 'a,b', "it's", '%x%']), { code: 3, out: ['a,b', "it's", '%x%'] }, 'a script\'s failure is kept')
  assert.equal(howToStart(['node --version']).opts.shell, true, 'one word with a space is a command line')
  if (!win) return
  const { root } = pcWorld(t)
  for (const words of [['source', 'x.sh'], ['for', 'f'], [join(dir, 'shim.cmd'), '100%']]) {
    const r = node([GATELOCK, 'exec', 't — w', '--', ...words])
    assert.equal(r.status, 2, r.all)
    assert.match(r.all, /Nothing ran\.[^]*NOT RUN — the command after "--" did not start\.\s*$/)
  }
  assert.equal(fs.existsSync(join(root, 'door.jsonl')), false, 'nothing was asked for')
})
test('line 7: nobody writes a command back: every refusal ends with where the reason or the launcher goes', t => {
  const cwd = checkout(t)
  pcWorld(t)
  for (const words of [['npm', 'run', 'perf'], ['npm run perf'], ['cd . && node scripts/docsize-selftest.mjs']]) {
    const r = node([GATELOCK, 'exec', 't — r', '--in', cwd, '--', ...words])
    assert.equal(r.status, 2, r.all)
    assert.match(r.all, /start the same command again with --why <private\|windows\|timing> before its "--"\.\r?\ngatelock: NOT RUN — the command after "--" did not start\.\s*$/)
    assert.doesNotMatch(r.all, /-- (?:npm|cd)/)
  }
  const { stderr } = required(t, 'speed check', {}, cwd)
  assert.match(stderr, /in front of the step that started this run\. Put the reason in place of <private\|windows\|timing>, fill in <what>:\nnode "[^"]+" exec "[^"]+ — <what>" --why <private\|windows\|timing> --\s*$/)
})
test('line 8: a give-up is the last thing said, so a filter typed after the command still shows it; a command that ran adds nothing', async t => {
  const { lock } = pcWorld(t, { PC_WAIT_MS: '1500' })
  const ran = node([GATELOCK, 'exec', 't — a', '--', 'node', '-e', 'process.exit(4)'])
  assert.equal(ran.status, 4, ran.all)
  assert.doesNotMatch(ran.all, /NOT RUN/)
  heldByOther(lock, 'windows')
  const r = node([GATELOCK, 'exec', 't — b', '--', 'node', '-e', '0'])
  assert.equal(r.status, 75, r.all)
  assert.match(r.stderr, /PC BUSY — NOT RUN[^]*\ngatelock: NOT RUN — the command after "--" did not start\.\s*$/)
})

// ---- the read of the redesigned line (chat 558): "read <seat>.<finding>", each first shown failing --------------------------
test('read 3.3: CI is not passed on to a command given the PC with no reason, nor taken in its words', t => {
  const { root } = pcWorld(t), see = ['node', '-e', 'console.log("ci " + process.env.CI)'], env = { ...process.env, CI: '1' }
  const none = node([GATELOCK, 'exec', 't — a', '--', ...see], { env })
  assert.match(none.stderr, /CI is not passed on to it/)
  assert.match(none.stdout, /ci undefined/)
  assert.match(node([GATELOCK, 'exec', 't — a', '--why', 'windows', '--', ...see], { env }).all, /ci 1/)
  for (const words of [['env', 'CI=1', 'npx', 'vitest', 'run'], ['set CI=1&& npx vitest run'], ['CI=1 npx playwright test']]) {
    const r = node([GATELOCK, 'exec', 't — b', '--', ...words])
    assert.equal(r.status, 2, r.all)
    assert.match(r.all, /CI is set in this command[^]*NOT RUN — the command after "--" did not start/)
  }
  assert.equal(doorway.hidesByCI(['node', '--test', 'a', 'CI=1']), false)
  assert.equal(doorway.hidesByCI(['npx', 'vitest', 'run', '-t', 'CI=1 x']), false)
  assert.equal(fs.readFileSync(join(root, 'door.jsonl'), 'utf8').split('"event":"got"').length - 1, 2)
})
test('read 3.7: one word that is a file\'s name is started as that file, its space kept', t => {
  const { dir } = pcWorld(t), win = process.platform === 'win32'
  fs.writeFileSync(join(dir, win ? 'my run.cmd' : 'my run.sh'), win ? '@echo off\r\necho ran-it\r\nexit /b 3\r\n' : '#!/bin/sh\necho ran-it\nexit 3\n', { mode: 0o755 })
  const r = node([GATELOCK, 'exec', 't — s', '--', win ? './my run.cmd' : './my run.sh'], { cwd: dir })
  assert.match(r.all, /ran-it/)
  assert.equal(r.status, 3, r.all)
})
test('read 2.4: a program that cannot start says so, on any system, and is never called run', { timeout: 60_000 }, async t => {
  const { dir, lock, root } = pcWorld(t, { PC_WAIT_MS: '20000' }), win = process.platform === 'win32'
  for (const words of [['nosuchprogram', 'a'], ['source', 'x.sh']]) {
    const r = node([GATELOCK, 'exec', 't — n', '--', ...words])
    assert.equal(r.status, 2, r.all)
    assert.match(r.all, /Nothing ran\.[^]*NOT RUN — the command after "--" did not start\.\s*$/)
  }
  // gone while it waited: there when asked, deleted before the PC is given
  const file = join(dir, win ? 'gone.exe' : 'gone')
  fs.copyFileSync(win ? join(process.env.SystemRoot ?? process.env.SYSTEMROOT, 'System32/where.exe') : '/bin/true', file)
  heldByOther(lock, 'windows')
  const turn = later([GATELOCK, 'exec', 't — g', '--', file, 'x'])
  for (const end = Date.now() + 15_000; !doorway.readLine(root).length;) { assert.ok(Date.now() < end, 'never in line'); await new Promise(r => setTimeout(r, 50)) }
  fs.rmSync(file)
  fs.rmSync(lock, { recursive: true })
  const r = await turn
  assert.equal(r.status, 2, r.all)
  assert.match(r.all, /could not be started \(ENOENT\)\. Nothing ran\.[^]*NOT RUN — the command after "--" did not start\.\s*$/)
  assert.doesNotMatch(r.all, /the command exited/)
  assert.equal(fs.readFileSync(join(root, 'door.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x)).at(-1).outcome, 'failed')
})
test('steady: a port asked for while the record is busy for a moment is still given, the lowest free one', async t => {
  const { root } = pcWorld(t), { givePort } = await import('./pc-record.mjs')
  fs.mkdirSync(root, { recursive: true })
  let release = tryWriter(root, 'writer')
  setTimeout(() => release(), 500)
  assert.equal((await givePort('a', async p => p === 4600))?.port, 4601)
  // busy again between the look and the claim
  const claimed = await givePort('b', async p => {
    if (p === 4602) { release = tryWriter(root, 'writer'); setTimeout(() => release(), 500) }
    return p === 4600
  })
  assert.equal(claimed?.port, 4602)
})
test('third 2.1: a PowerShell file that never ran does not end with 0, and one saved with no mark is read as it was written', { skip: process.platform !== 'win32' && 'Windows only', timeout: 60_000 }, async t => {
  const { howToStart, startWords } = await import('./start-words.mjs'), dir = folder(t)
  const run = async (name, text, ...args) => {
    fs.writeFileSync(join(dir, name), text)
    const child = startWords(howToStart([join(dir, name), ...args]), { stdio: 'pipe' })
    let out = ''
    child.stdout.on('data', d => { out += d })
    return { code: await new Promise(r => child.on('close', r)), out: out.trim() }
  }
  const [dash, none, broken, plain, quiet, root, args] = await Promise.all([run('dash.ps1', 'Write-Output "tests \u2014 ran"; node -e "process.exit(3)"\n'), run('none.ps1', 'nosuchprogram-xyz a\n'), run('broken.ps1', 'if (\n'),
    run('plain.ps1', 'Write-Output fine\n'), run('quiet.ps1', 'Remove-Item nothere.txt -ErrorAction SilentlyContinue\nWrite-Output fine\n'),
    run('root.ps1', '# a note \u2014 here\nWrite-Output "root: $PSScriptRoot"; node -e "process.exit(0)"\n'), run('args.ps1', 'param($a, [switch]$Fast)\nWrite-Output "\u2014 $a $Fast"\n', 'x y', '-Fast')])
  assert.equal(dash.code, 3); assert.match(dash.out, /^tests .* ran$/)
  assert.equal(none.code, 1); assert.equal(broken.code, 1)
  // nothing wrong with these: no program to end, a file quietly not there, a file that asks where it stands
  assert.deepEqual([plain, quiet], [{ code: 0, out: 'fine' }, { code: 0, out: 'fine' }])
  assert.equal(root.code, 0); assert.ok(root.out.includes(dir), root.out)
  assert.equal(args.code, 0); assert.match(args.out, /x y True$/)
})
test('fourth 4: a PowerShell file with a slip in it never ends with 0, dash or not, and one that asks where it stands is told', { skip: process.platform !== 'win32' && 'Windows only', timeout: 60_000 }, async t => {
  const { howToStart, startWords } = await import('./start-words.mjs'), dir = folder(t), D = '# a \u2014 b\n'
  const run = async (name, text, ...args) => {
    fs.writeFileSync(join(dir, name), text)
    const child = startWords(howToStart([join(dir, name), ...args]), { stdio: 'pipe' })
    let out = ''
    child.stdout.on('data', d => { out += d })
    return { code: await new Promise(r => child.on('close', r)), out: out.trim() }
  }
  const [slip, open, param, dashed, wide, quiet, braces, script, plain] = await Promise.all([run('slip.ps1', 'Write-Output "x \u2014 y"; $r = $(node -e "0" && node -e "0"); $r\n'), run('open.ps1', D + 'if ($true) {\n'),
    run('param.ps1', '[CmdletBinding()]param([int]$Count)\nWrite-Output ran\n', '-Cuont', '2'), run('dashed.ps1', D + '[CmdletBinding()]param([int]$Count)\nWrite-Output ran\n', '-Count', 'two'),
    run('wide.ps1', Buffer.from('\ufeffWrite-Output "root: $PSScriptRoot"; node -e "process.exit(3)"\n', 'utf16le')), run('quiet.ps1', D + 'Remove-Item nothere.txt -ErrorAction SilentlyContinue\n'),
    run('braces.ps1', D + 'Write-Output "root: ${PSScriptRoot}"\n'), run('script.ps1', D + 'Write-Output "root: $(Split-Path $script:MyInvocation.MyCommand.Path)"\n'), run('plain.ps1', D + 'Write-Output fine\n')])
  for (const [name, got] of Object.entries({ slip, open, param, dashed })) assert.equal(got.code, 1, name)
  assert.equal(wide.code, 3)
  for (const got of [wide, braces, script]) assert.ok(got.out.includes(dir), got.out)
  for (const got of [quiet, braces, script, plain]) assert.equal(got.code, 0, got.out)
})
test('fifth 6: a PowerShell file that names a program that is not there never ends with 0, whatever else in it passed', { skip: process.platform !== 'win32' && 'Windows only', timeout: 60_000 }, async t => {
  const { howToStart, startWords } = await import('./start-words.mjs'), dir = folder(t), ok = 'node -e "process.exit(0)"\n', gone = 'playwrightx test e2e/a.spec.ts\n'
  const run = async (name, text) => {
    fs.writeFileSync(join(dir, name), text)
    const child = startWords(howToStart([join(dir, name)]), { stdio: 'pipe' })
    child.stdout.resume(); child.stderr.resume()
    return new Promise(r => child.on('close', r))
  }
  const codes = await Promise.all([run('last.ps1', ok + gone), run('first.ps1', gone + ok), run('between.ps1', ok + gone + ok), run('failed.ps1', 'node -e "process.exit(3)"\n' + gone),
    // nothing wrong with these: a program asked after and not started, a file quietly not there after a check that passed, a program's own 0
    run('asked.ps1', 'if (Get-Command nodeex -ErrorAction SilentlyContinue) { nodeex }\n' + ok), run('quiet.ps1', ok + 'Get-Item nothing-there -ErrorAction SilentlyContinue\n'), run('pass.ps1', ok)])
  assert.deepEqual(codes, [1, 1, 1, 3, 0, 0, 0])
})
test('again 1.5: a port asked for while the record stays busy is given up once, in seconds, not port by port', { timeout: 30_000 }, async t => {
  const { root } = pcWorld(t), { givePort } = await import('./pc-record.mjs')
  fs.mkdirSync(root, { recursive: true })
  // busy for the first look too, four seconds of it: the look and the claim share the five
  let release = tryWriter(root, 'writer'), asked = 0
  t.after(() => release?.())
  setTimeout(() => { release(); release = null }, 4000)
  const began = Date.now()
  assert.equal(await givePort('a', async () => { asked++; release ??= tryWriter(root, 'writer'); return false }), null)
  assert.ok(Date.now() - began < 7500, `${Date.now() - began} ms`)
  assert.equal(asked, 1)
})

// ---- one test file known to be slow goes to GitHub at once ([SMALL-TESTS-TO-GITHUB] part 2, his D4851) ----------------------
const times = readTimes(), SLOW = Object.keys(times).find(f => times[f] >= 60_000 && times[f] < 9 * 60_000), QUICK = Object.keys(times).find(f => times[f] < 5000)
const PRIVATE = 'src/powerapps/private-files.test.ts'
/* what one ask came to: the refusal's words, or how it is booked and what the record says of it */
async function ask(t, files, { cwd = checkout(t), config = {}, typed, env = {}, filters = ['src/ui'] } = {}) {
  const { root, lock } = pcWorld(t, env), pc = createPC({ ...quiet }), argv = process.argv
  if (typed) process.argv = [argv[0], 'D:/x/node_modules/vitest/vitest.mjs', ...typed]
  try {
    const done = await setupUnits(units(files, { config: { ...config, root: cwd }, filenamePattern: filters, state: { getPaths: () => files.map(f => join(cwd, f)) } }), pc)
    const booked = pc.snapshot().light.map(x => [x.kind, x.why])
    await done?.()
    return { booked, alone: !fs.existsSync(lock) }
  } catch (e) {
    if (!(e instanceof doorway.DoorRefused)) throw e
    const refused = fs.readFileSync(join(root, 'door.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x)).find(x => x.event === 'refused')
    return { text: e.message, refused, light: pc.snapshot().light.length }
  } finally { process.argv = argv }
}
test('slow: a minute of GitHub\'s own time is slow, a file with no time is not, nor one GitHub could not run', () => {
  const t = { 'src/a.test.ts': 60_000, 'src/b.test.ts': 59_900, 'src/c.test.ts': 11.7 * 60_000, 'src/d.test.ts': 19 * 60_000, [PRIVATE]: 90_000, 'tools/e.test.ts': 90_000 }
  assert.deepEqual([...Object.keys(t), 'src/new.test.ts'].filter(f => slowFile(f, t)), ['src/a.test.ts', 'src/c.test.ts'])
  assert.ok(Object.keys(times).filter(f => slowFile(f, times)).length > 20)
  // a list that cannot be read means the PC does as it always did
  assert.equal(doorway.isSlow('src/new.test.ts'), false); assert.equal(doorway.isSlow('C:\\x\\raptor-port\\' + SLOW.replaceAll('/', '\\')), true)
})
test('slow: refused before it books, in its own words, with the line that sends it and the way back', async t => {
  const got = await ask(t, [SLOW])
  assert.match(got.text, /^PC DOOR — NOT RUN HERE \(D4430\)/); assert.ok(got.text.includes(`--files "${SLOW}"`)); assert.equal(got.light, 0)
  assert.deepEqual([got.refused.kind, got.refused.way, got.refused.file], ['slow unit file', 'send', SLOW])
  assert.match(got.text, /must stay private[^\n]*private/); assert.match(got.text, /Cannot push from here\? List it [^\n]*host/)
  assert.doesNotMatch(got.text, /one at a time/, 'it would be refused again')
  assert.match(got.text, new RegExp(`\\n {2}Bash: cd "[^"]+" \\|\\| exit 1; PC_ONE_FILE=no-result npx vitest run ${SLOW}\\n {2}PowerShell: Set-Location -ErrorAction:Stop -LiteralPath "[^"]+"; cmd /c "set PC_ONE_FILE=no-result&& npx vitest run ${SLOW}"$`))
  assert.ok(got.text.split('\n').length <= 7, 'whole within the last lines a chat reads')
})
test('slow: everything else stays a small job here', async t => {
  const small = async (files, more) => { const got = await ask(t, files, more); assert.ok(got.booked, got.text); assert.equal(got.alone, true); return got.booked }
  assert.deepEqual(await small([QUICK]), [['unit file', undefined]]); assert.deepEqual(await small(['src/not-listed.test.ts']), [['unit file', undefined]])
  assert.deepEqual(await small([SLOW], { config: { testNamePattern: /one/ } }), [['unit file', undefined]], 'a run of one named test')
  assert.deepEqual(await small([SLOW], { filters: [SLOW + ':12'] }), [['unit file', undefined]], 'or of the test on one line')
  assert.deepEqual(await small([PRIVATE]), [['unit file', undefined]]); assert.deepEqual(await small([SLOW], { typed: ['list', SLOW] }), [['unit file', undefined]])
  assert.deepEqual(await small([SLOW], { env: { PC_BREAK_RUN: '1' } }), [['unit file', 'breaks']]); assert.deepEqual(await small([SLOW], { env: { CLAUDE_CODE_REMOTE: 'true' } }), [['unit file', undefined]])
  for (const missing of ['git', 'origin/main', 'sender']) assert.deepEqual(await small([SLOW], { cwd: checkout(t, missing) }), [['unit file', undefined]], 'a folder that cannot send and names no host: ' + missing)
  for (const word of ['no-result', 'private', 'windows', 'timing']) assert.deepEqual(await small([SLOW], { env: { PC_ONE_FILE: word } }), [['unit file', word]])
  assert.match((await ask(t, [SLOW], { env: { PC_ONE_FILE: 'yes' } })).text, /no-result[^]*private \([^]*windows \([^]*timing \(/)
})
test('slow: "no-result" is for one test file alone, never for the whole PC', async t => {
  assert.deepEqual(Object.keys(REASONS), ['private', 'windows', 'timing'])
  const cwd = checkout(t), { dir } = pcWorld(t, { PC_ONE_FILE: 'no-result' })
  for (const kind of ['unit files', 'unit suite', 'the full gate set', 'browser suite']) assert.equal(door(kind, { cwd, tested: cwd, files: three }).run, false, kind)
  assert.match(door('unit files', { tested: cwd, files: three }).text, /PC_ONE_FILE is for one file alone/)
  for (const args of [['exec', 't — x', '--why', 'no-result', '--', 'node', '-e', '0'], ['run', '--why', 'no-result', '--from', cwd]]) {
    const r = node([join(PORT, 'scripts/gatelock.mjs'), ...args], { cwd: dir }); assert.equal(r.status, 2, r.all); assert.match(r.all, /--why takes one of private/)
  }
})
test('slow: inside a hold given with no reason it is refused, whatever word is set; inside one with a reason it runs', async t => {
  const cwd = checkout(t)
  for (const word of [undefined, 'no-result']) for (const [why, runs] of [['no-route', false], ['timing', true], ['copy', true]]) {
    pcWorld(t, word ? { PC_ONE_FILE: word } : {})
    const pc = createPC({ ...quiet, door: at(cwd) }), done = await startHeavy('other', { ...pc, door: () => ({ run: true, why }) }, { command: 'bash x.sh' })
    const got = await setupUnits(units([SLOW], { config: { root: cwd } }), pc).then(() => 'ran', e => e.message)
    done(true)
    if (runs) assert.equal(got, 'ran', why)
    else { assert.match(got, /^PC DOOR — NOT RUN HERE/); assert.match(got, /inside a command that was given the PC with no reason/) }
  }
  const { root } = pcWorld(t), pc = createPC({ ...quiet, door: at(cwd) }), done = await startHeavy('other', { ...pc, door: () => ({ run: true, why: 'timing' }) }, { command: 'x' })
  await setupUnits(units([SLOW], { config: { root: cwd } }), pc); done(true)
  const line = fs.readFileSync(join(root, 'door.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x)).find(x => x.event === 'inside')
  assert.deepEqual([line.kind, line.file], ['unit file', SLOW], 'a small job to the summary, as before')
})
/* a helper's copy: a folder with its own git and no commit shared, whose settings may say whose it is */
function copyOf(t, { host, commit = 'a'.repeat(40) } = {}) {
  const port = checkout(t, 'origin/main'), top = resolve(port, '..')
  if (host) git(top, 'config', 'raptor.host', host)
  if (commit) git(top, 'config', 'raptor.commit', commit)
  return port
}
test('slow: a helper\'s copy that names its chat\'s folder is given the whole line, for one slow file and for several', async t => {
  const host = resolve(checkout(t), '..'), slash = p => p.replaceAll('\\', '/'); fs.writeFileSync(join(host, 'raptor-port/scripts/ci/tests-send.mjs'), '// ' + doorway.COPY_RULES)
  const cwd = copyOf(t, { host }), top = fs.realpathSync.native(resolve(cwd, '..'))
  for (const files of [[SLOW], [QUICK, SLOW]]) {
    const { text } = await ask(t, files, { cwd }), [, sender, folder, commit] = /node "([^"]+)" --chat <your chat's number> --copy "([^"]+)" --commit ([0-9a-f]{40}) --files "/.exec(text) ?? assert.fail(text)
    assert.equal(sender, slash(join(host, 'raptor-port/scripts/ci/tests-send.mjs'))); assert.equal(fs.realpathSync.native(folder).toLowerCase(), top.toLowerCase()); assert.equal(commit, 'a'.repeat(40))
  }
  assert.ok((await ask(t, [QUICK], { cwd })).booked, 'a quick one stays here')
  // naming no host it can use, it runs as it does today
  const empty = folder(t), older = resolve(checkout(t), '..')
  for (const more of [{ host: join(host, 'gone') }, { host: empty }, { host: older }, { host, commit: '' }, { host, commit: 'abc' }, {}]) assert.ok((await ask(t, [SLOW], { cwd: copyOf(t, more) })).booked, JSON.stringify(more))
  assert.deepEqual(door('unit files', { tested: copyOf(t), files: three }), { run: true, why: 'copy' })
  // a chat's own checkout sends by itself, whatever settings it has
  const own = checkout(t); git(resolve(own, '..'), 'config', 'raptor.host', host); git(resolve(own, '..'), 'config', 'raptor.commit', 'a'.repeat(40)); assert.doesNotMatch(door('unit files', { tested: own, files: three }).text, /--copy/)
})
test('slow: the test that reads the PC\'s own list of files is left out of a group\'s send and named as one to run here', t => {
  const { text } = door('unit files', { tested: checkout(t), files: [...three, PRIVATE] })
  assert.match(text, /--files "src\/ui\/a\.test\.tsx src\/ui\/b\.test\.tsx src\/c\.test\.ts"/); assert.match(text, /run src\/powerapps\/private-files\.test\.ts here by itself/)
})
test('slow: a long file goes in a send of its own', () => {
  const t = { 'src/a.test.ts': 11.7 * 60_000, 'src/b.test.ts': 10.6 * 60_000, 'src/c.test.ts': 60_000 }
  assert.deepEqual(splitSends(['src/a.test.ts'], t), [['src/a.test.ts']]); assert.deepEqual(splitSends(['src/a.test.ts', 'src/b.test.ts'], t), [['src/a.test.ts'], ['src/b.test.ts']])
})
test('slow: the real vitest, refused, ends with 2; its way back runs, in both shells\' forms, past the guard', t => {
  const cwd = checkout(t); pcWorld(t)
  const r = node([join(PORT, 'node_modules/vitest/vitest.mjs'), 'run', ...realVitest(t, cwd), SLOW], { cwd })
  assert.equal(r.status, 2, r.all); assert.match(r.stderr, /PC DOOR — NOT RUN HERE \(D4430\)/); assert.ok(doorway.notRun(r)); assert.doesNotMatch(r.all, /No test files found|\n\s+at /)
  const forms = say.oneHere(QUICK, PORT).split('\n').map(l => /^ {2}(\w+): (.+)$/.exec(l).slice(1))
  assert.deepEqual(forms.map(f => f[0]), ['Bash', 'PowerShell'])
  for (const [tool, command] of forms) assert.equal(verdict({ tool_name: tool, cwd: PORT, tool_input: { command } }, { hasPC: () => false, branch: () => 'claude/one', top: () => resolve(PORT, '..'), config: () => null, remoteSha: () => null, runs: () => [], lock: () => null, note() {} })?.refuse, undefined, command)
})
test('slow: a break list marks its own runs, so its test files stay as they were', t => {
  const cwd = checkout(t), { dir } = pcWorld(t), list = join(dir, 'list.json'), fake = join(cwd, 'node_modules/vitest/vitest.mjs')
  fs.mkdirSync(resolve(fake, '..'), { recursive: true }); fs.writeFileSync(fake, 'console.log("marked: " + process.env.PC_BREAK_RUN)\nprocess.exitCode = 1\n')
  fs.writeFileSync(list, JSON.stringify([{ n: 1, name: 'a', file: '../a.txt', find: 'a', put: 'b', tests: [SLOW] }]))
  assert.match(node([join(PORT, 'scripts/handpass/breaks.mjs'), list], { cwd }).all, /marked: 1/)
})

// ---- the first reads of [SMALL-TESTS-TO-GITHUB] (31 Dec 26): each finding, first shown failing -----------------------------------
const hostOf = t => { const host = resolve(checkout(t), '..'); fs.writeFileSync(join(host, 'raptor-port/scripts/ci/tests-send.mjs'), '// ' + doorway.COPY_RULES); return host }
test('reads 1: a copy\'s settings send its chosen unit files alone; its break lists and whole checks stay as they were', t => {
  const cwd = copyOf(t, { host: hostOf(t) })
  for (const kind of ['break tests', 'unit suite', 'browser suite', 'the full gate set', 'Tracker smoke']) assert.deepEqual(door(kind, { cwd, tested: cwd, files: three }), { run: true, why: 'copy' }, kind)
  assert.equal(door('unit files', { tested: cwd, files: three }).run, false)
})
test('reads 2: the way back names the folder it is for, in both forms', async t => {
  const cwd = checkout(t), top = fs.realpathSync.native(cwd), got = (await ask(t, [SLOW], { cwd })).text
  for (const form of ['Bash: cd "', 'PowerShell: Set-Location -ErrorAction:Stop -LiteralPath "']) { const at = got.indexOf(form); assert.ok(at > 0, form); assert.equal(fs.realpathSync.native(got.slice(at + form.length).split('"')[0]), top) }
})
test('reads 3: a wait given up offers no public send to a run kept here by a word, nor for a part of a file', t => {
  const words = more => say.gaveUp({ job: 'light', kind: 'unit file', on: { who: 'x' }, waited: 300_000, files: [SLOW], tested: checkout(t), ...more })
  assert.match(words({}), /tests-send/, 'or the rest proves nothing')
  for (const more of [{ why: 'private' }, { why: 'no-result' }, { why: 'breaks' }, { filtered: true }]) assert.doesNotMatch(words(more), /tests-send/, JSON.stringify(more))
})
test('reads 4: the folder tested decides where a send comes from, not the folder the command was typed in', async t => {
  const typedIn = checkout(t), tested = copyOf(t, { host: hostOf(t) }), { root } = pcWorld(t), old = process.cwd()
  process.chdir(typedIn); t.after(() => process.chdir(old))
  const pc = createPC({ ...quiet })
  await assert.rejects(setupUnits(units([SLOW], { config: { root: tested }, globTestSpecifications: async () => [{ moduleId: join(tested, SLOW) }] }), pc), e => { assert.match(e.message, /--copy "[^"]+" --commit a{40}/); return true })
  assert.ok(fs.existsSync(join(root, 'door.jsonl')))
  process.chdir(old)
})
test('reads 2-E: the search for a polluting test never calls a test clean that did not run', t => {
  const dir = folder(t), key = Object.keys(process.env).find(k => /^path$/i.test(k)), bin = join(dir, 'bin'), work = join(dir, 'work'); fs.mkdirSync(bin); fs.mkdirSync(join(work, 'src'), { recursive: true })
  for (const f of ['a', 'b']) fs.writeFileSync(join(work, `src/${f}.test.ts`), '')
  const slash = p => p.replaceAll('\\', '/'), look = (code, status) => {
    fs.writeFileSync(join(bin, 'npm'), `#!/usr/bin/env bash\necho "$PC_ONE_FILE" >> "${slash(dir)}/word"\ncase "$*" in *b.test.ts) ${code} ;; esac\n`, { mode: 0o755 })
    const r = cp.spawnSync('bash', ['-c', `bash "${slash(join(PORT, '../.claude/skills/systematic-debugging/find-polluter.sh'))}" bad.tmp 'src/*.test.ts'`], { cwd: work, encoding: 'utf8', env: { ...process.env, [key]: bin + (process.platform === 'win32' ? ';' : ':') + process.env[key] } })
    assert.equal(r.status, status, r.stdout + r.stderr); return r.stdout
  }
  for (const code of [2, 75]) { const out = look(`echo "PC BUSY — NOT RUN: x"; exit ${code}`, code); assert.doesNotMatch(out, /all tests clean/); assert.match(out, /PC BUSY — NOT RUN: x\n(?:.*\n)*INCOMPLETE: \.\/src\/b\.test\.ts did not run/) }
  assert.match(look('exit 1', 0), /all tests clean/, 'a failing test ran')
  assert.match(look('touch bad.tmp', 1), /FOUND POLLUTER/)
  assert.match(fs.readFileSync(join(dir, 'word'), 'utf8'), /^private\n/, 'it looks at this PC\'s own files, so a slow one runs here')
})
/* a full PC: another job is ahead and stays there, so the wait is given up at its first look */
const FULL = { ...quiet, waitMs: 0, sample: async () => 0 }
test('redesign 1a: a wait given up offers the folder tested, never the one the command was typed in; with no folder known, none', async t => {
  const typedIn = checkout(t), tested = copyOf(t, { host: hostOf(t) }), old = process.cwd(), on = { who: 'x' }
  process.chdir(typedIn); t.after(() => process.chdir(old))
  const words = more => say.gaveUp({ job: 'light', kind: 'unit file', on, waited: 300_000, files: [QUICK], ...more })
  assert.match(words({ tested }), /--copy "[^"]+" --commit a{40}/); assert.doesNotMatch(words({}), /tests-send/)
  // the whole way: vitest's own root, a small job, four of them ahead, the wait given up
  pcWorld(t); const first = []
  for (let i = 0; i < 12; i++) try { first.push(await startLightJob('unit file', createPC(FULL))) } catch { break }
  await assert.rejects(setupUnits(units([QUICK], { config: { root: tested } }), createPC(FULL)), e => { assert.match(e.message, /--copy "[^"]+" --commit a{40}/, e.message); return true })
  for (const done of first) await done()
  process.chdir(old)
})
test('round 3: every offer of a send says it stays public, and none is made once the door\'s own table says no send', t => {
  const cwd = checkout(t), busy = () => say.gaveUp({ job: 'light', kind: 'unit file', on: { who: 'x' }, waited: 300_000, files: [QUICK], tested: cwd }), was = ROUTES['unit files']
  for (const text of [door('unit files', { tested: cwd, files: three }).text, door('slow unit file', { tested: cwd, files: [SLOW] }).text, busy()]) { assert.match(text, /tests-send/); assert.match(text, /stays public/); assert.doesNotMatch(text, /few minutes/) }
  try { ROUTES['unit files'] = null; assert.doesNotMatch(busy(), /tests-send/) } finally { ROUTES['unit files'] = was }
})
test('trial I: a file that lies outside vitest\'s own root is never offered as that root\'s send', async t => {
  const stood = checkout(t), other = checkout(t); pcWorld(t)
  const got = await setupUnits(units([SLOW], { config: { root: stood }, globTestSpecifications: async () => [{ moduleId: join(other, SLOW).replaceAll('\\', '/') }] }), createPC({ ...quiet })).then(async done => { await done?.(); return 'ran' }, e => e.message)
  assert.ok(!got.includes(fs.realpathSync.native(resolve(stood, '..')).replaceAll('\\', '/') + '/raptor-port/scripts/ci/tests-send'), got)
})
test('trial, the checker\'s 5: files from another folder get no send of this one, several of them or after the wait', async t => {
  const stood = checkout(t), other = checkout(t), name = fs.realpathSync.native(resolve(stood, '..')).replaceAll('\\', '/') + '/raptor-port/scripts/ci/tests-send'; pcWorld(t)
  for (const files of [three, [QUICK, SLOW]]) {
    const got = await setupUnits(units(files, { config: { root: stood }, globTestSpecifications: async () => files.map((f, i) => ({ moduleId: join(i ? other : stood, f).replaceAll('\\', '/') })) }), createPC({ ...quiet })).then(async done => { await done?.(); return 'ran' }, e => e.message)
    assert.ok(!got.includes(name), got)
  }
})
test('build 3: the words a copy\'s door looks for stand in the real sender', () => {
  assert.ok(fs.readFileSync(join(PORT, 'scripts/ci/tests-send.mjs'), 'utf8').includes(doorway.COPY_RULES))
})
test('build 1: whose code a run tests is told by real places, however they are named; anything elsewhere, and nobody\'s is sent', async t => {
  const own = checkout(t), other = checkout(t), { unitTarget } = doorway, put = (d, f) => { fs.mkdirSync(dirname(join(d, f)), { recursive: true }); fs.writeFileSync(join(d, f), ''); return join(d, f) }
  const a = put(own, 'src/a.test.ts'), b = put(own, 'src/b.test.ts'), far = put(other, 'src/b.test.ts'), real = fs.realpathSync.native(own), names = ['src/a.test.ts', 'src/b.test.ts'], base = { root: own, files: [a, b] }
  const link = join(folder(t), 'link'); fs.symlinkSync(resolve(own, '..'), link, 'junction'); t.after(() => fs.rmSync(link, { force: true }))
  const same = [base, { root: join(link, 'raptor-port'), files: [join(link, 'raptor-port/src/a.test.ts'), b] }, { ...base, dir: 'src' }, { ...base, projects: [own, own] }, { ...base, named: ['src/a.test.ts', b, a + ':12', 'b.test'] }]
  if (process.platform === 'win32') same.push({ root: own[0].toLowerCase() + own.slice(1), files: [a[0].toUpperCase() + a.slice(1), b.toUpperCase()] }, { root: '/' + own[0].toLowerCase() + own.slice(2).replaceAll('\\', '/'), files: [a, b] })
  for (const x of same) { const got = unitTarget(x); assert.equal(got?.tested, real, JSON.stringify(x)); assert.deepEqual(got.files, names) }
  fs.symlinkSync(join(other, 'src'), join(own, 'src/link'), 'junction')
  for (const x of [{ ...base, files: [a, far] }, { ...base, files: [join(own, 'src/link/b.test.ts')] }, { ...base, files: [join(own, 'src/gone.test.ts')] }, { ...base, files: [] }, { ...base, root: undefined }, { ...base, root: resolve(own, '..') }, { ...base, root: join(own, 'src') },
    { ...base, dir: join(other, 'src') }, { ...base, projects: [own, other] }, { ...base, projects: [undefined] }, { ...base, named: ['a.test', far] }, { ...base, named: ['a.test', '../../x/b.test.ts'] }]) assert.equal(unitTarget(x), null, JSON.stringify(x))
  fs.rmSync(join(own, 'src/link'), { force: true })
  // one short file from elsewhere is still a small job, and a list of tests is offered no send, however long it waited
  const { root } = pcWorld(t), pc = createPC({ ...quiet }), done = await setupUnits(units([QUICK], { config: { root: own }, globTestSpecifications: async () => [{ moduleId: far }] }), pc); assert.equal(pc.snapshot().light.length, 1); await done(); assert.ok(root)
  const argv = process.argv, first = []; process.argv = [argv[0], 'D:/x/node_modules/vitest/vitest.mjs', 'list', QUICK]
  for (let i = 0; i < 12; i++) try { first.push(await startLightJob('unit file', createPC(FULL))) } catch { break }
  try { await assert.rejects(setupUnits(units([QUICK], { config: { root: own }, state: { getPaths: () => [join(own, QUICK)] } }), createPC(FULL)), e => { assert.match(e.message, /^PC BUSY/); assert.doesNotMatch(e.message, /tests-send/); return true }) } finally { process.argv = argv; for (const f of first) await f() }
})
test('trial, the checker\'s 22: a host whose folder name a shell reads gets no line to paste', () => {
  assert.doesNotMatch(say.send({ port: 'D:/x/host$old/raptor-port', copy: 'D:/x/c', commit: 'a'.repeat(40) }, [QUICK]) ?? '', /node "[^"]*\$/)
})
test('trial IV: a copy whose folder name a shell reads gets no line to paste that would send another folder', t => {
  const top = join(folder(t), 'copy$old'), port = join(top, 'raptor-port'); fs.mkdirSync(port, { recursive: true }); git(top, 'init', '-q'); git(top, 'config', 'raptor.host', hostOf(t)); git(top, 'config', 'raptor.commit', 'a'.repeat(40))
  for (const [kind, files] of [['unit files', three], ['slow unit file', [SLOW]]]) assert.doesNotMatch(door(kind, { tested: port, files }).text ?? '', /--copy "[^"]*\$/, kind)
})
test('redesign 1c: the way back stops where its folder is gone, in both shells; a name a shell reads gets no line to paste', { skip: process.platform !== 'win32' }, t => {
  const gone = join(folder(t), 'gone'), [bash, ps] = say.oneHere(QUICK, gone).split('\n').map(l => l.replace(/^ {2}\w+: /, '').replace(/npx vitest/g, 'echo STARTED'))
  const a = cp.spawnSync('bash', ['-c', bash], { encoding: 'utf8' }), b = cp.spawnSync('powershell.exe', ['-NoProfile', '-Command', ps], { encoding: 'utf8' })
  for (const r of [a, b]) { assert.notEqual(r.status, 0); assert.doesNotMatch(r.stdout, /STARTED/) }
  const odd = say.oneHere(QUICK, 'D:/a[1]'); assert.doesNotMatch(odd, /Bash:|PowerShell:/); assert.ok(odd.includes('D:/a[1]') && odd.includes('PC_ONE_FILE=no-result') && odd.includes(QUICK))
})
test('redesign 1d: no place that speaks of a send works out the folder for itself', t => {
  const src = fs.readFileSync(join(PORT, 'scripts/pc-door.mjs'), 'utf8'), body = (from, to) => src.slice(src.indexOf(from), src.indexOf(to))
  assert.doesNotMatch(body('function sendFrom(', '/* One folder or file by its real place'), /process\.cwd/); assert.doesNotMatch(src.slice(src.indexOf('export const say = {')).split(/\n\}\r?\n/)[0], /process\.cwd/)
  assert.deepEqual(door('unit files', { cwd: checkout(t), files: three }), { run: true, why: 'copy' }, 'the folder typed in is not the folder tested')
  for (const f of ['pc-places.mjs', 'pc-record.mjs']) assert.doesNotMatch(fs.readFileSync(join(PORT, 'scripts', f), 'utf8'), /dir: process\.cwd\(\)/, f)
})
test('redesign 2a: a break list\'s own run stays where its broken line is, a step of two test files too, in a helper\'s copy and in a chat\'s own checkout', async t => {
  const cwd = copyOf(t, { host: hostOf(t) }), own = checkout(t)
  for (const value of [undefined, '']) { pcWorld(t, value === undefined ? {} : { PC_BREAK_RUN: value }); assert.match(door('unit files', { tested: cwd, files: three }).text, /--copy/); assert.match(door('unit files', { tested: own, files: three }).text, /tests-send/) }
  const { root } = pcWorld(t, { PC_BREAK_RUN: '1' })
  for (const port of [cwd, own]) {
    for (const [kind, files] of [['unit files', three], ['slow unit file', [SLOW]]]) assert.deepEqual(door(kind, { tested: port, files }), { run: true, why: 'breaks' })
    assert.deepEqual(insideDoor('unit files', { tested: port, files: three }, 'a\nwhy: no-route\n'), { run: true, why: 'breaks' }, 'inside a hold too')
    const done = await setupUnits(units([QUICK, SLOW], { config: { root: port } }), createPC({ ...quiet })); assert.ok(done); await done()
  }
  assert.doesNotMatch(say.gaveUp({ job: 'light', kind: 'unit file', on: { who: 'x' }, waited: 300_000, files: [QUICK], tested: own }), /tests-send/, 'nor after the wait')
  assert.deepEqual(fs.readFileSync(join(root, 'door.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x)).filter(x => x.event === 'ask').map(x => x.why), ['breaks', 'breaks'], 'its own reason in the record')
  assert.match(say.needsLock({ found: 'breaks' }), /broken line/); assert.equal(door('break tests', { cwd: own, tested: own }).way, 'breaks', 'the list itself still goes to GitHub\'s break job')
})
test('reads 5: every break script marks its runs, so a slow test file of its list is not sent away while the line is broken', () => {
  const dir = join(PORT, 'scripts/handpass'), all = fs.readdirSync(dir, { recursive: true }).map(String).filter(f => /\.(?:mjs|py)$/.test(f) && f !== 'not_run.py')
  const runners = all.filter(f => { const s = fs.readFileSync(join(dir, f), 'utf8'); return /vitest/.test(s) && /mustRun|stopIfNotRun|must_run/.test(s) })
  assert.ok(runners.length >= 17)
  assert.match(fs.readFileSync(join(dir, 'not_run.py'), 'utf8'), /os\.environ\['PC_BREAK_RUN'\] = '1'/)
  for (const f of runners) assert.match(fs.readFileSync(join(dir, f), 'utf8'), /\.py$/.test(f) ? /not_run import/ : /PC_BREAK_RUN/, f)
})

// ---- D4854: several files named whole, and round 4's smaller faults, each seen failing first ----
const PAIR = `${QUICK} ${three.find(f => f !== QUICK)}`, SETTINGS = "export default {\n  globalSetup: ['./scripts/pc-record.mjs'],\n}\n"
/* A folder as vitest would find it: `books`, its settings load the booking. */
const settled = (port, books = true) => { fs.mkdirSync(join(port, 'scripts'), { recursive: true }); fs.mkdirSync(join(port, 'src/ui'), { recursive: true }); fs.writeFileSync(join(port, 'vite.config.ts'), books ? SETTINGS : 'export default {}\n'); fs.writeFileSync(join(port, 'scripts/pc-record.mjs'), ''); return port }
test('D4854 several files known by typed words alone are refused in words, whatever the folder, with nothing filled in', t => {
  const facts = { typed: true, files: ['src/a.test.ts', 'D:/x/raptor-port/src/b.test.ts'], cwd: checkout(t) }, got = door('unit files', facts)
  assert.equal(got.run, false); assert.equal(got.way, 'send'); assert.match(got.text, /^PC DOOR — NOT RUN HERE \(D4430, D4854\): /); assert.doesNotMatch(got.text, /a\.test\.ts|b\.test\.ts|--copy "D:|tests-send\.mjs" --chat/)
  assert.match(got.text, /last line of a send says whose code it was/); assert.equal(door('unit files', { ...facts, why: 'windows' }).run, true)
  const was = ROUTES['unit files'], cloud = process.env.CLAUDE_CODE_REMOTE
  try { ROUTES['unit files'] = null; assert.deepEqual(door('unit files', facts), { run: true, why: 'no-route' }) } finally { ROUTES['unit files'] = was }
  try { process.env.CLAUDE_CODE_REMOTE = '1'; assert.deepEqual(door('unit files', facts).run, true) } finally { if (cloud === undefined) delete process.env.CLAUDE_CODE_REMOTE; else process.env.CLAUDE_CODE_REMOTE = cloud }
})
test('D4854 the launcher with no reason refuses several whole names in every form but the plain one, and starts nothing', t => {
  const base = folder(t), port = settled(join(base, 'mine/raptor-port')), old = settled(join(base, 'old/raptor-port'), false), { lock, root } = pcWorld(t), started = join(base, 'started')
  for (const p of [port, old]) { const v = join(p, 'node_modules/vitest'); fs.mkdirSync(v, { recursive: true }); fs.writeFileSync(join(v, 'vitest.mjs'), `require('fs').writeFileSync(${JSON.stringify(started)}, '')`) }
  const exec = (cwd, ...words) => node([join(PORT, 'scripts/gatelock.mjs'), 'exec', 'claude/one — two', '--', ...words], { cwd }), S = p => p.replaceAll('\\', '/'), two = PAIR.split(' '), wrong = []
  for (const [cwd, ...words] of [
    [resolve(port, '..'), 'npx', 'vitest', 'run', ...two], [join(port, 'src'), 'npx', 'vitest', 'run', ...two], [old, 'npx', 'vitest', 'run', ...two], [port, `cd "${S(old)}" && npx vitest run ${PAIR}`], [port, `cd src; npx vitest run ${PAIR}`],
    [port, 'npx', 'vitest', 'run', ...two, '--config', 'x.ts'], [port, 'npx', 'vitest', 'run', ...two, '--no-config'], [port, 'npx', 'vitest', 'run', ...two, '--root', S(old)], [port, 'npm', '--prefix', S(old), 'test', '--', ...two], [port, 'npm', `--prefi=${S(old)}`, 'test', '--', ...two],
    [port, 'npm', 'test', ...two, `--prefi=${S(old)}`], [port, 'npx', 'vitest', 'run', ...two, '--some-new-option'], [port, 'env', '-C', S(old), 'npx', 'vitest', 'run', ...two], [port, 'bash', '-c', `cd ${S(old)} && npx vitest run ${PAIR}`], [port, `bash -c "cd ${S(old)} && npx vitest run ${PAIR}"`], [port, `npx vitest run ${PAIR} | tail -5`], [port, 'node', 'node_modules/vitest/vitest.mjs', 'run', ...two]]) {
    const r = exec(cwd, ...words); if (r.status !== 2 || !(/PC DOOR — NOT RUN HERE \(D4430, D4854\)/.test(r.stderr) || /;|\|/.test(words[0]) && /^gatelock: a quoted command line is run by the system's own shell/m.test(r.stderr)) || fs.existsSync(started) || fs.existsSync(lock)) wrong.push([words.join(' '), r.status, r.all.slice(0, 300)])
  }
  assert.deepEqual(wrong, []); assert.match(node([join(PORT, 'scripts/gatelock.mjs'), 'exec', 'claude/one — two', '--', 'npx', 'vitest', 'run', ...two], { cwd: resolve(port, '..') }).stderr, /start the same command again with --why/)
  assert.ok(fs.readFileSync(join(root, 'door.jsonl'), 'utf8').trim().split('\n').map(x => JSON.parse(x)).some(x => x.event === 'refused' && x.kind === 'unit files'))
  // round 5: from the launcher's own folder too, where a command may be thought to book for itself; and the filter is spoken of
  for (const words of [['npm', 'test', '--prefi=src', '--', ...two], ['npx', 'vitest', 'run', ...two, '--some-new-option'], ['npx', 'vitest', 'run', ...two, 'ui/c', '--mode', 'test']]) { const r = exec(PORT, ...words, '-t', 'hello'); assert.equal(r.status, 2, words.join(' ')); assert.match(r.stderr, /^PC DOOR — NOT RUN HERE \(D4430, D4854\)[^]*test-name filter is not sent/m, words.join(' ')); assert.ok(!fs.existsSync(lock)) }
})
test('D4854 the launcher lets the plain form go on where the test program asks for itself, and any form with a true reason', t => {
  const base = folder(t), port = settled(join(base, 'mine/raptor-port')), old = settled(join(base, 'old/raptor-port'), false), { asksItself, severalNamed } = doorway, S = p => p.replaceAll('\\', '/')
  for (const c of [`npx vitest run ${PAIR}`, `vitest run ${PAIR}`, `npm test -- ${PAIR}`, `npm run test -- ${PAIR}`, `npx vitest run ${PAIR} > out.log 2>&1`, `npx vitest run --project raptor ${PAIR} -t name --reporter=verbose`]) { assert.equal(asksItself([c], port), true, c); assert.equal(asksItself([`cd "${S(port)}" && ${c}`], old), true, c); assert.equal(asksItself([c], old), false, c) }
  assert.deepEqual(severalNamed(['npx', 'vitest', 'run', ...PAIR.split(' ')]), PAIR.split(' '))
  for (const c of [`npx vitest run ${QUICK}`, 'npx vitest run ui/a ui/b', `node --test scripts/a.test.mjs scripts/b.test.mjs`, `git add ${PAIR}`, `npx vitest run ${QUICK} && npx vitest run ${QUICK}`, `git grep -F "npx vitest run ${PAIR}" -- x`, `echo "npx vitest run ${PAIR}"`,
    // a reader's own tests, outside the project's: GitHub cannot take them
    'npx vitest run --config D:/x/v.ts D:/x/a.test.ts D:/x/b.test.ts', 'npx vitest run --config probe/v.ts probe/a.test.ts probe/b.test.ts', 'npx vitest run "$S/a.test.ts" "$S/b.test.ts"']) assert.equal(severalNamed([c]), null, c)
  for (const c of ['npx vitest list src/ui/a.test.ts src/ui/b.test.ts', 'npx vitest run src/ui/a.test.ts:12 ./src/ui/a.test.ts:21']) assert.equal(severalNamed([c]), null, c)
  assert.match(door('unit files', { typed: true, files: ['src/ui/a.test.ts:12', 'src/ui/b.test.ts'] }).text, /whole files run/)
  assert.deepEqual(severalNamed(['npx vitest run ui/a.test.ts ./src/ui/b.test.ts D:/x/c.test.ts']), ['ui/a.test.ts', './src/ui/b.test.ts'])
  // his answer C (D4854): a test command inside another command, and the two other ways of starting it
  for (const c of [['bash', '-c', `out=$(npx vitest run ${PAIR}); echo "$out"`], [`echo "$(npx vitest run ${PAIR})"`], ['bash', '-c', `eval "npx vitest run ${PAIR}"`], ['bash', '-c', `eval npx vitest run ${PAIR}`], ['bash', '-c', 'out=`npx vitest run ' + PAIR + '`'], ['powershell', '-Command', `Start-Job { npx vitest run ${PAIR} }`], [`npx -c "vitest run ${PAIR}"`], ['npx', '-c', `vitest run ${PAIR}`], [`yarn vitest run ${PAIR}`], ['yarn', 'run', 'vitest', 'run', ...PAIR.split(' ')]]) assert.deepEqual(severalNamed(c), PAIR.split(' '), c.join(' '))
  for (const c of [`echo "$(git add ${PAIR})"`, `npx -c "echo ${PAIR}"`, `yarn add ${PAIR}`]) assert.equal(severalNamed([c]), null, c)
  assert.equal(severalNamed(['git', 'grep', '-F', `npx vitest run ${PAIR}`]), null); for (const c of [['bash', '-c', `npx vitest run ${PAIR}`], ['cmd', '/c', 'npx', 'vitest', 'run', ...PAIR.split(' ')], ['npx', 'vitest@latest', 'run', ...PAIR.split(' '), '--mode', 'test']]) assert.deepEqual(severalNamed(c), PAIR.split(' '), c.join(' '))
  const { lock } = pcWorld(t), out = join(base, 'ran'); fs.writeFileSync(join(old, 'vitest.mjs'), `import { writeFileSync } from 'node:fs'; writeFileSync(${JSON.stringify(out)}, 'x')\n`)
  const r = node([join(PORT, 'scripts/gatelock.mjs'), 'exec', 'claude/one — two', '--why', 'windows', '--', 'node', 'vitest.mjs', 'run', ...PAIR.split(' ')], { cwd: old }); assert.equal(r.status, 0, r.all); assert.ok(fs.existsSync(out)); assert.ok(!fs.existsSync(lock))
})
test('D4854 the real launcher and the real vitest give the exact line, in a chat\'s checkout and in a helper\'s copy', t => {
  pcWorld(t); const run = cwd => node([join(PORT, 'scripts/gatelock.mjs'), 'exec', 'claude/one — two', '--', 'npx', 'vitest', 'run', 'src/engine/keys.test.ts', 'src/engine/elogwho.test.ts'], { cwd })
  const r = run(PORT); assert.notEqual(r.status, 0); assert.match(r.all, RegExp(`tests-send\\.mjs" --chat <your chat's number> --files "src/engine/(?:keys|elogwho)\\.test\\.ts src/engine/(?:keys|elogwho)\\.test\\.ts"`)); assert.doesNotMatch(r.all, /--copy "/)
  // the copy: the launcher lets the plain form go on there, and the real test program, started in it, names it
  const copy = copyOf(t, { host: hostOf(t) }), files = [QUICK, SLOW], c = node([join(PORT, 'node_modules/vitest/vitest.mjs'), 'run', ...realVitest(t, copy), ...files], { cwd: copy })
  assert.notEqual(c.status, 0); assert.match(c.all, /--copy "[^"]+" --commit [0-9a-f]{40} --files "/); settled(copy); assert.equal(doorway.asksItself([`npx vitest run ${files.join(' ')}`], copy), true)
})
test('round 4: a settings file vitest would read before the project\'s own is seen: that run does not book for itself', t => {
  const port = settled(join(folder(t), 'raptor-port')), { loadsBooking } = doorway; assert.equal(loadsBooking(port), true); assert.equal(loadsBooking(PORT), true)
  for (const f of ['vitest.config.ts', 'vitest.config.mjs', 'vitest.workspace.ts', 'vitest.projects.json']) { fs.writeFileSync(join(port, f), ''); assert.equal(loadsBooking(port), false, f); fs.rmSync(join(port, f)) }
  assert.equal(loadsBooking(join(port, 'src')), false); fs.rmSync(join(port, 'scripts/pc-record.mjs')); assert.equal(loadsBooking(port), false)
  for (const c of [`npx vitest run ${QUICK}`, 'npm test']) { assert.equal(booksItself([c], { cwd: PORT, env: {}, oneBrowserFile: () => false }), true); assert.equal(booksItself([c], { cwd: PORT, env: {}, oneBrowserFile: () => false, loads: () => false }), false, c) }
})
test('round 4: where vitest gives no list of its files, the typed words are never offered as a send', async t => {
  const cwd = checkout(t); pcWorld(t)
  const got = await setupUnits(units(three, { config: { root: cwd }, globTestSpecifications: undefined, filenamePattern: three }), createPC({ ...quiet })).then(async done => { await done?.(); return 'ran' }, e => e.message); assert.doesNotMatch(got, /tests-send/)
})
test('round 4: the way back printed for a refused slow file runs that very file, past the guard, in the shell it is for', t => {
  const cwd = checkout(t); pcWorld(t)
  const text = door('slow unit file', { tested: cwd, files: [SLOW] }).text, real = fs.realpathSync.native(cwd).replaceAll('\\', '/')
  const forms = [...text.matchAll(/^ {2}(Bash|PowerShell): (.+)$/gm)].map(m => m.slice(1)); assert.deepEqual(forms.map(f => f[0]), ['Bash', 'PowerShell'])
  for (const [tool, command] of forms) {
    assert.ok(command.includes(SLOW) && command.toLowerCase().includes(real.toLowerCase()), command)
    assert.equal(verdict({ tool_name: tool, cwd: PORT, tool_input: { command } }, { hasPC: () => false, branch: () => 'claude/one', top: () => resolve(cwd, '..'), config: () => null, remoteSha: () => null, runs: () => [], lock: () => null, note() {} })?.refuse, undefined, command)
    // with a stand-in for the test program, to see the word, the folder and the file it is started with
    if (process.platform !== 'win32' && tool === 'PowerShell') continue
    const say_ = command.replace('npx vitest run', `node "${join(cwd, 'said.mjs').replaceAll('\\', '/')}"`); fs.writeFileSync(join(cwd, 'said.mjs'), 'console.log([process.env.PC_ONE_FILE, process.cwd(), ...process.argv.slice(2)].join("|"))\n')
    const quoted = tool === 'PowerShell' ? command.replace('npx vitest run', 'node said.mjs') : say_, r = tool === 'Bash' ? cp.spawnSync('bash', ['-c', quoted], { encoding: 'utf8' }) : cp.spawnSync('powershell.exe', ['-NoProfile', '-Command', quoted], { encoding: 'utf8' })
    assert.equal(r.stdout.trim().replaceAll('\\', '/').toLowerCase(), `no-result|${real}|${SLOW}`.toLowerCase(), r.stderr)
  }
})
test('round 6+: the door reads a folder\'s git as the sender does: what the shell hands down points it at no other folder', t => {
  const own = checkout(t), other = resolve(checkout(t, 'origin/main'), '..'), was = process.env.GIT_DIR
  try { process.env.GIT_DIR = join(other, '.git'); assert.match(door('unit files', { tested: own, files: three }).text ?? '', /tests-send\.mjs" --chat/) } finally { if (was === undefined) delete process.env.GIT_DIR; else process.env.GIT_DIR = was }
  assert.deepEqual(Object.keys(doorway.gitEnv({ GIT_DIR: 'x', GIT_WORK_TREE: 'x', GIT_INDEX_FILE: 'x', GIT_CEILING_DIRECTORIES: 'x', GIT_NAMESPACE: 'x', GIT_OBJECT_DIRECTORY: 'x', GIT_CONFIG_COUNT: '1', GIT_ASKPASS: 'a', GIT_SSH_COMMAND: 's', PATH: 'p' })), ['GIT_CONFIG_COUNT', 'GIT_ASKPASS', 'GIT_SSH_COMMAND', 'PATH'])
})
test('round 7: whose code a run tests is asked in the one environment too: git bisect run and rebase --exec hand down a GIT_DIR', t => {
  const port = checkout(t), was = process.env.GIT_DIR; fs.mkdirSync(join(port, 'src'), { recursive: true }); fs.writeFileSync(join(port, 'src/a.test.ts'), '')
  const want = doorway.unitTarget({ root: port, files: [join(port, 'src/a.test.ts')] }); assert.ok(want)
  try { process.env.GIT_DIR = join(resolve(port, '..'), '.git'); assert.deepEqual(doorway.unitTarget({ root: port, files: [join(port, 'src/a.test.ts')] }), want) } finally { if (was === undefined) delete process.env.GIT_DIR; else process.env.GIT_DIR = was }
})
test('round 7: one file in two spellings of its capitals is one file where the disk says so', () => {
  const two = ['src/engine/keys.test.ts:12', './src/engine/Keys.test.ts:21'], names = doorway.wholeNames(two)
  assert.deepEqual(names, process.platform === 'win32' ? two.slice(0, 1) : two)
  assert.equal(doorway.wholeNames(['src/engine/keys.test.ts', 'src/engine/elogwho.test.ts']).length, 2)
})
test('N10: Git unavailable means an exclusive local group', async t => {
  const root = checkout(t), { lock } = pcWorld(t)
  const project = units(three, { config: { root } })
  const files = three.map(f => join(root, f))
  assert.ok(doorway.unitTarget({ root, files }))
  const keys = Object.keys(process.env).filter(k => /^path$/i.test(k))
  const saved = keys.map(k => process.env[k])
  let done
  try {
    const empty = folder(t)
    for (const k of keys) process.env[k] = empty
    assert.equal(doorway.unitTarget({ root, files }), null)
    assert.deepEqual(door('unit files', { tested: root, files: three }),
      { run: true, why: 'copy' })
    done = await setupUnits(project, createPC({ ...quiet }))
    assert.match(fs.readFileSync(join(lock, 'owner.txt'), 'utf8'),
      /^why: no-route$/m)
  } finally {
    keys.forEach((k, i) => { process.env[k] = saved[i] })
    await done?.()
  }
  assert.equal(fs.existsSync(lock), false)
})

test('N5: the booking itself still refuses a group with inherited Git location',
  async t => {
    const cwd = checkout(t)
    const gitDir = join(resolve(cwd, '..'), '.git')
    const result = await ask(t, three, {
      cwd, env: { GIT_DIR: gitDir }
    })
    assert.match(result.text, /tests-send\.mjs" --chat/)
    assert.equal(result.refused.way, 'send')
    assert.equal(result.light, 0)
  })

test('N5: a host shortcut is printed as the real checkout', t => {
  const host = hostOf(t), short = join(folder(t), 'host-shortcut')
  fs.symlinkSync(host, short, 'junction')
  try {
    const cwd = copyOf(t, { host: short })
    const result = door('unit files', { tested: cwd, files: three })
    assert.equal(result.run, false)
    const text = result.text.replaceAll('\\', '/')
    assert.ok(text.includes(fs.realpathSync.native(host).replaceAll('\\', '/')))
    assert.ok(!text.includes(short.replaceAll('\\', '/')))
  } finally { fs.rmSync(short) }
})
test('round 8: a copy\'s files that need more than three sends get the first three, and are told to ask again for the rest', () => {
  const files = Object.keys(readTimes()).filter(f => slowFile(f)).sort(); assert.ok(files.length > 40, 'slow files to make up four sends of')
  assert.equal(splitSends(files), null)
  const facts = { files, copy: 'D:/c', commit: 'a'.repeat(40), host: 'D:/h', port: 'D:/c/raptor-port', tested: 'D:/c/raptor-port' }
  const said = say.refused('unit files', 'send', facts), lines = said.split('\n').filter(l => /^Send them/.test(l))
  assert.equal(lines.length, 3, said.slice(0, 600)); assert.match(said, /ask again with the other \d+, every one not named above/); assert.doesNotMatch(said, /pull request/)
  const named = lines.join(' ').match(/src\/[^ "]+/g); assert.deepEqual(named, files.slice(0, named.length)); assert.match(said, RegExp(`the other ${files.length - named.length}\\b`))
  // the test program finds them in another order each time, and the same three come first (round 9)
  assert.equal(say.refused('unit files', 'send', { ...facts, files: [...files].reverse() }), said)
  // nor does the order say whether three sends are enough: by the times of 31 Dec 26 these four fit in three only where the two short ones stand together (round 10)
  const four = ['histbubble', 'histjump', 'histlist', 'msq-guard-open'].map(n => `src/ui/${n}.test.tsx`), other = [1, 3, 0, 2].map(i => four[i])
  assert.equal(say.refused('unit files', 'send', { ...facts, files: other }), say.refused('unit files', 'send', { ...facts, files: four }))
  // a chat's own folder: saved and pushed, the pull request runs them all
  assert.match(say.refused('unit files', 'send', { ...facts, copy: undefined }), /pull request's own run/)
})
