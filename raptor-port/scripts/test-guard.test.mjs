// D4302. Exercise the public command, including Git's own trailer parser and object store.
import { after, suite, test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const application = fileURLToPath(new URL('..', import.meta.url))
const script = fileURLToPath(new URL('./test-guard.mjs', import.meta.url))
const file = 'src/example.test.ts'
const check = 'expect(score).toBe(42)'
const it = (body = check, title = 'counts') => "it('" + title + "', () => { " + body + " })"
const why = 'The answer now includes weekends'
const trailer = 'Test-change: ' + file + ' — ' + why

const execute = promisify(execFile)
const ran = new Set()

async function repo(t, initial = it()) {
  const dir = mkdtempSync(join(tmpdir(), 'test-guard-'))
  t.after(() => rmSync(dir, { force: true, recursive: true, maxRetries: 3 }))
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(dir, 'no-config'), GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Tester', GIT_AUTHOR_EMAIL: 'test@example.org',
    GIT_COMMITTER_NAME: 'Tester', GIT_COMMITTER_EMAIL: 'test@example.org' }
  delete env.GITHUB_STEP_SUMMARY
  delete env.TESTGUARD_BASE
  delete env.TESTGUARD_TODAY
  delete env.GITHUB_ACTIONS
  const git = async (...args) => (await execute('git', args, { cwd: dir, env, encoding: 'utf8' })).stdout.trim()
  function write(changes) {
    for (const [path, text] of Object.entries(typeof changes === 'string' ? { [file]: changes } : changes)) {
      const full = join(dir, path)
      if (text === null) rmSync(full)
      else {
        mkdirSync(dirname(full), { recursive: true })
        writeFileSync(full, text)
      }
    }
  }
  async function commit(changes, message = 'edit') {
    write(changes)
    await git('add', '-A')
    await git('commit', '--allow-empty', '-qm', message)
  }
  await git('init', '-q', '-b', 'main')
  await commit(initial, 'base')
  const base = await git('rev-parse', 'HEAD')
  async function run(status, patterns = [], args = [], vars = { TESTGUARD_BASE: base }, cwd = dir, command = script) {
    const r = await execute(process.execPath, [command, ...args], {
      cwd, env: { ...env, ...vars }, encoding: 'utf8', timeout: 60000, maxBuffer: 16 * 1024 * 1024,
    }).catch(error => {
      // Only an actual exit status can be an expected guard refusal.
      if (error.killed || !Number.isInteger(error.code)) throw error
      return error
    })
    const out = r.stdout + r.stderr
    assert.equal(r.code ?? 0, status, out)
    assert.match(out, /test guard/i)
    for (const pattern of patterns) assert.match(out, pattern)
    if (status === 0) {
      assert.match(out, /^Base: \d+ files?, \d+ statements?/m)
      assert.match(out, /^Head: \d+ files?, \d+ statements?/m)
    }
    ran.add(t.name)
    return out
  }
  return { dir, git, write, commit, base, run }
}

function inventory([before, after], base = 1, head = 1) {
  const line = (side, files, statements) =>
    new RegExp('^' + side + ': ' + files + ' files?, ' + statements + ' statements?\\b', 'm')
  return [line('Base', base, before), line('Head', head, after)]
}

function example(name, before, after, ...patterns) {
  test(name, async t => {
    const r = await repo(t, before)
    await r.commit(after)
    assert.ok(patterns.length, 'Give the expected flags or both inventories')
    if (Array.isArray(patterns[0])) await r.run(0, [/0 flags/, ...inventory(...patterns)])
    else await r.run(1, [/Test-change:/, ...patterns])
  })
}

function editCase(name, path, before, after, status = 1, patterns = [/Test-change:/]) {
  test(name, async t => {
    const r = await repo(t, { [path]: before })
    await r.commit({ [path]: after })
    await r.run(status, patterns)
  })
}

const spec = 'raptor-port/e2e/example.spec.ts'
const unit = 'raptor-port/src/example.test.ts'
const nodeCase = 'raptor-port/scripts/example.test.mjs'
const self = 'raptor-port/scripts/test-guard.test.mjs'
const docs = 'raptor-port/scripts/docsize-selftest.mjs'
const support = 'raptor-port/e2e/app.ts'

// Count distinct cases that actually ran the command and checked its answer.
after(() => assert.equal(ran.size, 125, 'Every guard case must run'))

suite('Test guard', { concurrency: 4 }, () => {
  example('changed answer shows enclosing statements and both values',
    "describe('area',()=>{" + it() + '})', "describe('area',()=>{" + it('expect(score).toBe(43)') + '})',
    /1 flag\b/, /Changed or removed.*area.*counts.*was: .*42.*now: .*43/)
  example('statement order', 'one(); two()', 'two(); one()', /Changed or removed/)
  example('nested lists cannot trade checks', 'if (a) { one() } else { two() }',
    'if (a) { two() } else { one() }', /2 flags/, /one.*→.*two/, /two.*→.*one/)
  example('each switch case keeps its own statements', 'switch (a) {case 1: one(); default: two()}',
    'switch (a) {case 1: default: one(); two()}', /1 flag\b.*needed/, /one.*nothing/)
  example('additions inside classes and switch cases',
    'class A { x() { switch (k) {case 1: one()} } }',
    'class A { y() {} x() { switch (k) {case 1: extra(); one()} } }', [4,6])
  example('an earlier near match cannot displace an intact statement',
    it(), it('go()', 'new') + '\n' + it(), [2,4])
  example('report pairs identical statements before changed ones',
    it() + '\n' + it('other()'), it('other()'), /1 flag\b/, /was: .*score.*now: \(nothing\)/)
  example('report keeps an extended test beside an insertion and a change',
    it('keep()') + '\n' + it('old()'), it('fresh()') + '\n' + it('extra(); keep()') + '\n' + it('newCheck()'),
    /1 flag\b/, /was: old\(\).*now: newCheck\(\)/)
  example('print checks first without filtering other changes',
    'go(1); expect(x).toBe(2); assert(y)', 'go(3)', /3 flags/, /was: expect.*\n.*was: assert.*\n.*was: go/)
  example('comments, spelling and positions are free', "run('x', 1000, 1n)", '\r\n/*note*/run( "x", 1_000, 1n );', [1,1])
  example('a regexp flag is part of the parsed value', 'find(/x/i)', 'find(/x/g)', /\/x\/i.*\/x\/g/)
  example('added, reordered and split imports',
    "import {a,b} from 'm'; import 'side'; one()",
    "import 'side'; import {b,c} from 'm'; import {a} from 'm'; one()", [3,4])
  example('a name removed from imports', "import {a,b} from 'm'", "import {b} from 'm'",
    /1 flag\b/, /Import changed or removed.*was: a from 'm' → now: \(nothing\)/)
  example('a name imported from elsewhere', "import {a as b} from 'old'", "import {a as b} from 'new'",
    /1 flag\b/, /import.*old.*→.*new/i)
  example('title alone is free, including a modifier',
    "describe('old',()=>{test.serial('old',{},()=>{}); it('old',()=>{})})",
    "describe('new',()=>{test.serial('new',{},()=>{}); it('new',()=>{})})", [3,3])
  example('title exception requires a callback', "test.skip('old')", "test.skip('new')", /old.*new/)
  example('callback and options still stand', "it('old',{timeout:1},()=>go())",
    "it('new',{timeout:2},()=>go())", /timeout:1.*timeout:2/)
  example('deletion or move is one flag on the old file', it() + '\n' + it(),
    { [file]: null, 'new.spec.ts': it() + '\n' + it() }, /1 flag\b/, /deleted/i, /Test-change: src\/example.test.ts/)
  example('new files and stored evidence', { 'raptor-port/docs/copy.test.js': it() },
    { 'raptor-port/docs/copy.test.js': 'invalid !', 'added.test.ts': it('test.skip(flag)') }, [0,2], 0, 1)
  example('a new test or group owns its callback', it(),
    it() + "\ntest('new',()=>{test.skip(phone); return})\ndescribe('d',()=>{test.slow()})", [2,7])
  example('only a function definition', it(),
    it() + '\nfunction later(){test.skip(phone)} const never = () => test.slow()', [2,5])
  example('internal jumps stay free', it(), it('for(const x of rows){if(x) continue} switch(k){case 1:break} ' + check), [2,6])
  example('return leaves the added statement', it(), it('if (stop) {return} ' + check), /Added.*return.*counts.*stop/)
  example('break leaves the added statement', it('while (ok) {go()}'), it('while (ok) {if(x) break; go()}'), /Added.*break/)
  example('continue crosses a switch', it('while (ok) {go()}'),
    it('while (ok) {switch (x) {case 1: continue} go()}'), /Added.*continue/)
  example('named functions followed to a fixed point',
    'function a(){b()} const b=()=>c(); function c(){a(); test.skip(phone)}\n' + it(),
    'function a(){b()} const b=()=>c(); function c(){a(); test.skip(phone)}\n' + it('run(a); ' + check),
    /Added.*counts.*run\(a\)/)
  example('no extra vocabulary', it(), it('other.fail(); t.todo(); this.timeout(10); setTimeout(fn,1); ' + check), [2,6])
  test('every listed call asks', async t => {
    const calls = ['x.skip', 'x.fixme', 'x.slow', 'x.setTimeout', 'x.configure', 'x.setConfig',
      'x.retryTimes', 'x.setDefaultTimeout', 'x.setDefaultNavigationTimeout', 'x.exit', 'test.fail', 'skip', 'fixme']
    const r = await repo(t)
    await r.commit(it(calls.map(name => name + '(); ').join('') + check))
    const out = await r.run(1, [/13 flags/])
    for (const name of calls) assert.ok(out.includes('now: ' + name + '()'), name)
  })
  test('both settings and all runner paths hold ordinary statements', async t => {
    const paths = ['raptor-port/playwright.config.ts','raptor-port/vite.config.ts', self, docs,
      'raptor-port/reference/tfin.js', 'raptor-port/scripts/tracker/smoke.mjs', 'raptor-port/scripts/drawcheck/selftest.mjs',
      'raptor-port/scripts/handpass/drawmark-selftest.mjs', 'raptor-port/scripts/secrets-scan-selftest.mjs',
      'raptor-port/probes/perf-port.cjs', 'raptor-port/probes/adapted/a.cjs', support, 'src/a-testkit.ts']
    const set = value => Object.fromEntries(paths.map(path => [path, 'run(' + value + ')']))
    const r = await repo(t, set(1))
    await r.commit(set(2))
    const out = await r.run(1, [/13 flags/])
    for (const path of paths) assert.ok(out.includes('Test-change: ' + path + ' —'), path)
  })

  test('all tracked test suffixes', async t => {
    const paths = ['ts','tsx','js','jsx','mts','cts','mjs','cjs'].map((ext,i) => 'a.' + (i%2 ? 'spec.' : 'test.') + ext)
    const set = text => Object.fromEntries(paths.map(path => [path, text]))
    const r = await repo(t, set(it()))
    await r.commit(set(it('')))
    await r.run(1, [/8 flags/])
  })

  for (const side of ['base','head','added']) test('syntax error ' + side, async t => {
    const r = await repo(t, side === 'base' ? 'it(' : side === 'added' ? {} : it())
    await r.commit(side === 'base' ? it() : 'it(')
    await r.run(2, [/parse/i, /src\/example.test.ts/])
  })
  test('missing base, zeros and invalid head fail closed', async t => {
    const r = await repo(t)
    for (const ref of ['missing', '0'.repeat(40), '']) await r.run(2, [/Cannot read the base/i], [], { TESTGUARD_BASE: ref })
    await r.run(2, [/Cannot read the head/i], ['--head', 'missing'])
  })
  test('unrelated histories cannot be compared', async t => {
    const r = await repo(t)
    await r.git('switch', '--orphan', 'separate')
    await r.commit(it('other()'))
    await r.run(2, [/Cannot find a common base/i])
  })
  test('default base, net change and explicit head', async t => {
    const r = await repo(t)
    await r.git('update-ref', 'refs/remotes/origin/main', r.base)
    await r.commit(it(''))
    await r.run(1, [/removed/i], [], {})
    await r.commit(it())
    await r.run(0, [/0 flags/, ...inventory([0,0], 0, 0)])
    await r.run(1, [/removed/i], ['--base', 'origin/main', '--head', 'HEAD^'], { TESTGUARD_BASE: 'missing' })
  })
  test('staged and unstaged work', async t => {
    const r = await repo(t)
    await r.commit({}) // A real commit with no test edits, before the working change.
    r.write(it(''))
    await r.run(0, [/0 flags/, ...inventory([0,0], 0, 0)])
    await r.run(1, [/removed/i], ['--worktree'])
    await r.run(1, [/removed/i], ['--worktree','--base','HEAD'])
    await r.git('add', '-A')
    await r.run(1, [/removed/i], ['--worktree'])
  })
  test('merged main is neither our change nor our permission', async t => {
    const r = await repo(t, { [file]: it(), 'other.spec.ts': it() })
    await r.git('switch', '-qc', 'topic')
    await r.commit(it(''))
    await r.git('switch', '-q', 'main')
    await r.commit({ 'other.spec.ts': it('') }, 'main\n\n' + trailer)
    await r.git('switch', '-q', 'topic')
    await r.git('merge', '-q', '--no-edit', 'main')
    const out = await r.run(1, [/removed/i], ['--base','main'])
    assert.doesNotMatch(out, /other.spec.ts|includes weekends/)
  })
  test('diverged main uses the common ancestor', async t => {
    const r = await repo(t)
    await r.git('switch', '-qc', 'topic')
    await r.commit(it(''))
    await r.git('switch', '-q', 'main')
    await r.commit({ 'other.spec.ts': it() })
    await r.run(1, [/1 flag\b/i], ['--base','main','--head','topic'])
  })
  test('shallow clone with no parent cannot pass', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    const clone = join(r.dir, 'clone')
    await r.git('clone','-q','--depth=1', pathToFileURL(r.dir).href, clone)
    await r.run(2, [/base/i], [], { TESTGUARD_BASE: r.base }, clone)
  })
  test('blobless clone, old test absent from sparse checkout', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    await r.git('config','uploadpack.allowFilter','true')
    const clone = join(r.dir, 'clone')
    await r.git('clone','-q','--filter=blob:none','--no-checkout', pathToFileURL(r.dir).href, clone)
    assert.match(await r.git('-C', clone, 'rev-list', '--objects', '--all', '--missing=print'), /^\?/m)
    await r.git('-C',clone,'sparse-checkout','set','elsewhere')
    await r.git('-C',clone,'checkout','-q')
    await r.run(1, [/removed/i], [], { TESTGUARD_BASE: r.base }, clone)
  })
  for (const [name, message] of [
    ['empty', 'edit\n\nTest-change: ' + file + ' — '],
    ['no word', 'edit\n\nTest-change: ' + file + ' - ... 123 ? !'],
    ['body', 'edit\n\n' + trailer + '\n\nsome prose at the end'],
    ['wrong path', 'edit\n\n' + trailer.replace('src/', '')],
  ]) test('invalid trailer ' + name, async t => {
    const r = await repo(t)
    await r.commit(it(''), message)
    await r.run(1, [/Test-change: src\/example.test.ts —/, /last paragraph/i, /new commit/i, /reason with a word/i])
  })
  for (const sep of [' — ', ' - ', ': ']) test('clears all flags for exact path ' + sep, async t => {
    const r = await repo(t, it(check + '; assert.ok(value)'))
    await r.commit(it(''))
    await r.commit({}, 'reason\n\nTest-change: ' + file + sep + why)
    await r.commit({}, 'one more')
    const summary = join(r.dir, 'summary')
    await r.run(0, [/2 flags/, /includes weekends/, /assert.ok/, ...inventory([3,1])], [], { TESTGUARD_BASE: r.base, GITHUB_STEP_SUMMARY: summary })
    assert.match(readFileSync(summary, 'utf8'), /includes weekends/)
  })
  test('unused trailer is a note', async t => {
    const r = await repo(t)
    await r.commit({}, 'reason\n\n' + trailer)
    await r.run(0, [/note/i, /includes weekends/, ...inventory([0,0], 0, 0)])
  })
  test('partial reasons and multiple commits with a reason for one path', async t => {
    const r = await repo(t, { [file]: it(), 'second.spec.ts': it() })
    await r.commit({ [file]: it(''), 'second.spec.ts': it('') }, 'edit\n\n' + trailer)
    await r.commit({}, 'another\n\nTest-change: ' + file + ' - Another reason to review')
    const out = await r.run(1, [/includes weekends/, /Another reason/, /Test-change: second.spec.ts/])
    assert.doesNotMatch(out, /Test-change: src/)
  })
  test('path with spaces and two trailers in one commit', async t => {
    const other = 'another path/second.spec.ts'
    const r = await repo(t, { [file]: it(), [other]: it() })
    await r.commit({ [file]: it(''), [other]: it('') }, 'edit\n\n' + trailer + '\nTest-change: ' + other + ': Another reason to review')
    await r.run(0, [/includes weekends/, /Another reason/, ...inventory([4,2], 2, 2)])
  })
  test('quotes and workflow commands are printed safely', async t => {
    const r = await repo(t, it(check, '"::error::boom"'))
    await r.commit(it('', '"::error::boom"'), 'edit\n\n' + trailer + ' ::warning::hi ##[error]oops')
    const out = await r.run(0, [/boom/, /includes weekends/, ...inventory([2,1])])
    assert.doesNotMatch(out, /::|##\[/)
  })

  test('reason scope: another check in the file still needs a reason', async t => {
    const r = await repo(t, it(check + '; assert.ok(value)'))
    await r.commit(it('expect(score).toBe(41); assert.ok(value)'), 'edit\n\n' + trailer)
    await r.commit(it('expect( score /* note */ ).toBe(41)') + '\n' + it('go()', 'neighbour'))
    const summary = join(r.dir, 'summary')
    const out = await r.run(1, [/2 flags/, /Covered.*Changed or removed.*41/, /Needs a reason.*Changed or removed.*value/,
      /includes weekends/, /Test-change: src\/example.test.ts/], [], { TESTGUARD_BASE: r.base, GITHUB_STEP_SUMMARY: summary })
    assert.equal(readFileSync(summary, 'utf8').trim().replace(/^    /gm, ''), out.trim())
  })
  test('reason scope: written too early', async t => {
    const r = await repo(t)
    await r.commit({}, 'advance\n\n' + trailer)
    await r.commit(it(''))
    await r.run(1, [/Note.*includes weekends/, /Needs a reason.*removed/i])
  })
  test('reason scope: a different answer even in uncommitted work', async t => {
    const r = await repo(t)
    await r.commit(it('expect(score).toBe(41)'), 'edit\n\n' + trailer)
    r.write(it('expect(score).toBe(40)'))
    await r.run(1, [/Needs a reason.*40/], ['--worktree'])
  })
  test('reason scope: repeated reasons cannot cover a second lost copy', async t => {
    const r = await repo(t, it(check + '; ' + check))
    await r.commit(it(), 'edit\n\n' + trailer)
    await r.commit({}, 'repeat\n\n' + trailer)
    await r.commit(it(''))
    const out = await r.run(1, [/2 flags/, /Test-change: src/])
    assert.equal(out.match(/Covered.*Changed or removed/g)?.length, 1)
    assert.equal(out.match(/Needs a reason.*Changed or removed/g)?.length, 1)
  })
  test('reason scope: reasons for different changes add up', async t => {
    const r = await repo(t, it(check + '; assert.ok(value)'))
    await r.commit(it(check), 'edit\n\n' + trailer)
    await r.commit(it('assert.ok(value)'), 'other\n\nTest-change: ' + file + ' - The score no longer matters')
    await r.commit(it(''))
    await r.run(0, [/2 flags/, /includes weekends/, /score no longer matters/, ...inventory([3,1])])
  })
  test('reason scope: enclosing shells distinguish identical removals', async t => {
    const both = (a, b) => it('if (one) {' + a + '} if (two) {' + b + '}')
    const r = await repo(t, both(check, check))
    await r.commit(both('', check), 'edit\n\n' + trailer)
    await r.commit(both(check, ''))
    await r.run(1, [/Needs a reason.*two/])
  })
  test('reason scope: merge commit explains its result', async t => {
    const r = await repo(t)
    await r.git('switch', '-qc', 'topic')
    await r.commit(it(''))
    await r.git('switch', '-q', 'main')
    await r.commit({ 'extra.spec.ts': it() })
    await r.git('switch', '-q', 'topic')
    await r.git('merge', '-q', '-m', 'join\n\n' + trailer, 'main')
    await r.commit({}, 'later')
    await r.run(0, [/1 flag\b/, /includes weekends/, ...inventory([2,1])], ['--base', 'main'])
  })
  for (const sameCheck of [false, true]) test('reason scope: main later changes ' + (sameCheck ? 'the old answer' : 'another file'), async t => {
    const r = await repo(t)
    await r.git('switch', '-qc', 'topic')
    await r.commit(it('expect(score).toBe(41)'), 'edit\n\n' + trailer)
    await r.git('switch', '-q', 'main')
    await r.commit(sameCheck ? it('expect(score).toBe(45)') : { 'extra.spec.ts': it() })
    await r.git('switch', '-q', 'topic')
    await r.git('merge', '-q', '--no-edit', '-X', 'ours', 'main')
    await r.run(sameCheck ? 1 : 0, [sameCheck ? /Needs a reason.*45.*41/ : /includes weekends/, ...inventory([2,2])], ['--base', 'main'])
  })
  test('reason scope: a deletion is different from a changed answer', async t => {
    const r = await repo(t)
    await r.commit(it("expect(score).toBe('none')"), 'edit\n\n' + trailer)
    await r.commit({ [file]: null, 'other.spec.ts': it('go()', 'next') + '\n' + it('expect(score, "why").toBe( /* note */ "none" )') })
    await r.run(1, [/Needs a reason.*deleted/i, /src\/example.test.ts/])
  })
  test('reason scope: switching off a different test with the same title', async t => {
    const both = it() + '\n' + it('assert.ok(value)')
    const r = await repo(t, both)
    await r.commit(both.replace('it(', 'it.skip('), 'edit\n\n' + trailer)
    await r.commit(both.replace('\nit(', '\nit.skip('))
    await r.run(1, [/Needs a reason.*skip.*value/])
  })
  for (const [name, first, later] of [
    ['conditional', 'if (ready) ' + check, 'if (valid) ' + check],
    ['switched off', 'test.skip(ready); ' + check, 'test.skip(valid); ' + check],
    ['timeout', 'test.setTimeout(50); ' + check, 'test.setTimeout(60); ' + check],
  ]) test('reason scope: changed ' + name, async t => {
    const r = await repo(t)
    await r.commit(it(first), 'edit\n\n' + trailer)
    await r.commit(it(later))
    await r.run(1, [/Needs a reason.*(valid|60)/])
  })

  test('dispatch uses first parent on main and cannot cancel pushes', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    await r.run(1, [/removed.*score/i], [], { TESTGUARD_BASE: 'HEAD^1' })
    const workflow = readFileSync(new URL('../../.github/workflows/docs-guard.yml', import.meta.url), 'utf8')
    assert.match(workflow, /group: docs-guard-.*github\.event_name.*github\.ref/)
    assert.match(workflow, /TESTGUARD_BASE: .*workflow_dispatch.*refs\/heads\/main.*HEAD\^1.*origin\/main/)
    assert.equal(workflow.match(/continue-on-error: true/g)?.length, 3)
  })

  test('trial dates, including before the script reaches main', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    await r.git('update-ref','refs/remotes/origin/main','HEAD')
    for (const day of [26,27,28]) {
      const out = await r.run(1, [/only reports/i, /Trial: 0 of 10 changes/], [],
        { TESTGUARD_BASE: r.base, TESTGUARD_TODAY: '2026-12-' + day })
      assert.equal(/^The trial is over and needs his decision/i.test(out), day >= 27)
    }
  })

  test('trial counts first-parent changes to existing files once, without reading blobs', async t => {
    const r = await repo(t)
    const live = async n => {
      await r.git('update-ref','refs/remotes/origin/main','HEAD')
      const out = await r.run(1, [new RegExp('Trial: ' + n + ' of 10 changes'), /only reports/i], [],
        { TESTGUARD_BASE: r.base, TESTGUARD_TODAY: '2026-12-26' })
      assert.equal(/^The trial is over and needs his decision/i.test(out), n === 10)
    }
    await r.commit(it('preTrial()'))
    await r.git('switch','-qc','guard')
    await r.commit({ 'raptor-port/scripts/test-guard.mjs': '', [file]: it('installed()') })
    await r.git('switch','-q','main')
    await r.git('merge','--no-ff','-qm','install','guard')
    await r.commit({ 'new.test.ts': it() })
    await live(0)
    await r.git('switch','-qc','side')
    await r.commit(it('intermediate()'))
    await r.commit({ [file]: it('final()'), 'new.test.ts': 'check()' })
    await r.git('switch','-q','main')
    await r.git('merge','--no-ff','-qm','both','side')
    for (let i = 0; i < 7; i++) await r.commit(it('read(' + i + ')'))
    await r.commit({ 'new.test.ts': null, 'renamed.test.ts': 'check()' })
    await live(9)
    await r.commit({ 'renamed.test.ts': null })
    await live(10)
    await r.git('config','uploadpack.allowFilter','true')
    const clone = join(r.dir,'bare-tree')
    await r.git('clone','-q','--filter=blob:none','--no-checkout',pathToFileURL(r.dir).href,clone)
    const missing = () => r.git('-C',clone,'rev-list','--objects','--all','--missing=print')
    const before = await missing()
    assert.match(before, /^\?/m)
    await r.run(2, [/Trial: 10 of 10 changes/, /Empty comparison/], [], { TESTGUARD_BASE: 'HEAD' }, clone)
    assert.equal(await missing(), before)
  })

  test('deleting the trial constant leaves a normal comparison', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    const source = readFileSync(script, 'utf8')
    const without = source.replace(/^const TRIAL = .*$/m, '')
    assert.notEqual(without, source)
    const copy = join(r.dir, 'comparison.mjs')
    writeFileSync(copy, without.replace("'rolldown/experimental'", JSON.stringify(import.meta.resolve('rolldown/experimental'))))
    const out = await r.run(1, [/Changed or removed/], [], { TESTGUARD_BASE: r.base }, r.dir, copy)
    assert.doesNotMatch(out, /trial|only reports/i)
  })

  test('GitHub gets one warning and the escaped summary even with a reason or a failed comparison', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    for (const status of [1,0,2]) {
      if (status === 0) await r.commit({}, 'explain\n\n' + trailer + ' ::error::oops')
      const summary = join(r.dir, 'summary' + status)
      const expected = status === 2 ? /could not check/i : status === 1 ? /A reason is needed/ : /includes weekends/
      const out = await r.run(status, status === 2 ? [expected] : [expected, ...inventory([2,1])], [],
        { GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: summary, TESTGUARD_BASE: status === 2 ? 'missing' : r.base })
      assert.equal(out.match(/^::warning::/gm)?.length, 1)
      const body = readFileSync(summary, 'utf8')
      assert.match(body, /Trial: 0 of 10 changes/)
      assert.match(body, expected)
      if (status === 0) assert.match(body, /Covered/)
      assert.doesNotMatch(body, /::/)
    }
  })

  test('seeded real files: remove, wrap, swap, alter, insert', async t => {
    // Fixed sample drawn without replacement from tracked tests with seed 4302.
    const paths = ['engine/parity', 'leavewar/engine/wars', 'leavewar/engine/lockedonwar',
      'leavewar/ui/eventsheet', 'state/msq-fix2-undo-jam-plan-lost', 'engine/unagone',
      'engine/sans-notimes-offer', 'ui/lift', 'ui/upconfirm', 'leavewar/ui/closednote',
      'ui/board', 'engine/order']
    const { parseSync } = await import('rolldown/experimental')
    let seed = 4302, statements = 0
    const base = {}, remove = {}, wrap = {}, swap = {}, alter = {}, insert = {}
    for (const stem of paths) {
      const path = 'src/' + stem + '.test.' + (stem.includes('ui/') && stem !== 'ui/lift' ? 'tsx' : 'ts')
      const source = base[path] = readFileSync(join(application, path), 'utf8')
      const { program, errors } = parseSync(path, source)
      assert.deepEqual(errors, [])
      // Pick distinct adjacent assertions at statement boundaries, never a number in a title or a comment.
      const pairs = []
      const text = node => source.slice(node.start, node.end)
      function visit(node) {
        if (!node || typeof node !== 'object') return
        if (Array.isArray(node.body)) {
          statements += node.body.length
          for (let i = 1; i < node.body.length; i++) {
            const pair = node.body.slice(i - 1, i + 1)
            if (pair.every(s => s.type === 'ExpressionStatement' && text(s).startsWith('expect('))
                && text(pair[0]) !== text(pair[1])) pairs.push(pair)
          }
        }
        if (node.type === 'SwitchCase') statements += node.consequent.length
        Object.values(node).forEach(visit)
      }
      visit(program)
      assert.ok(pairs.length, path)
      seed = seed * 16807 % 2147483647
      const [a,b] = pairs[seed % pairs.length]
      const replace = (body, end = a.end) => source.slice(0, a.start) + body + source.slice(end)
      remove[path] = replace('')
      wrap[path] = replace('if (ready) { ' + text(a) + ' }')
      swap[path] = replace(text(b) + source.slice(a.end, b.start) + text(a), b.end)
      alter[path] = replace('void ' + text(a))
      insert[path] = replace('void 0;\n' + text(a))
    }
    const r = await repo(t, base)
    for (const edits of [remove, wrap, swap, alter]) {
      await r.commit(edits)
      const out = await r.run(1, [/Changed or removed/])
      for (const path of Object.keys(base)) assert.ok(out.includes('Test-change: ' + path + ' —'), path)
    }
    await r.commit(insert)
    await r.run(0, [/0 flags/, ...inventory([statements, statements + 12], 12,12)])
  })

  // Reader 1
  const skipHelper =
    "const desktopOnly = () => test.skip(isPhone(), 'mouse drag-select / desktop-only path')\n"

  editCase('1 skip through an existing helper', spec,
    skipHelper + "test('approval', async () => { expect(saved).toBe(true) })",
    skipHelper + "test('approval', async () => { desktopOnly(); expect(saved).toBe(true) })")

  const permissions = condition => `
    it('refusals', () => {
      for (const role of ['pending', 'off'])
        for (const t of Object.keys(COMMAND_OPS)) {
          if (${condition}) continue
          expect(cmdAuthorize(t, actor(role, undefined, 'p@mail'),
            { owner: 'p@mail' }), role + ' ' + t).toBe(false)
        }
    })`

  editCase('2 broadened continue', unit,
    permissions("role === 'pending' && t === 'access.request'"),
    permissions("role === 'pending'"))

  editCase('2b new break before an assertion', unit,
    it('for (const row of rows) { expect(row.ok).toBe(true) }'),
    it('for (const row of rows) { if (stop) break; expect(row.ok).toBe(true) }'))

  const accounts = second => `
    test('accounts', () => {
      const refused = shape => assert.match(checkAuth(shape).why, /refused/)
      refused({ active: false })
      ${second}
    })`

  editCase('3 lost direct helper call', nodeCase,
    accounts('refused({ signedIn: false })'),
    accounts(''))

  editCase('3b conditional second helper call', nodeCase,
    accounts('refused({ signedIn: false })'),
    accounts('if (ready) refused({ signedIn: false })'))

  editCase('4 guard loses its expected output', self,
    "test('suffixes', async t => { await r.run(1, [/8 flags/]) })",
    "test('suffixes', async t => { await r.run(1) })")

  editCase('4b guard weakens its expected matcher', self,
    "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)",
    "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed/i)")

  test('5 reason cannot transfer between conditional copies', async t => {
    const a = 'if (m.alc == null) expect(m.alo).toBeNull()'
    const b = 'if (face == null) expect(m.alo).toBeNull()'
    const r = await repo(t, it(a + '\n' + b))
    await r.commit(it(b),
      'remove waiting check\n\nTest-change: ' + file +
      ' — Waiting marks now use another check')
    await r.run(0, [/1 flag/, /Waiting marks/, ...inventory([3,2])])
    await r.commit(it(a))
    await r.run(1, [/Needs a reason.*face/, /Test-change:/])
  })

  test('6 reason cannot transfer between timed buttons', async t => {
    const buttons = (undo, bell) => `
      test('buttons', async ({ page }) => {
        await page.locator('#undoBtn').click({ timeout: ${undo} })
        await page.locator('#notifyBell').click({ timeout: ${bell} })
      })`
    const r = await repo(t, { [spec]: buttons(3000, 3000) })
    await r.commit({ [spec]: buttons(9000, 3000) },
      'allow undo time\n\nTest-change: ' + spec +
      ' — Undo waits for the redraw')
    await r.run(0, [/Undo waits/, ...inventory([3,3])])
    await r.commit({ [spec]: buttons(3000, 9000) })
    await r.run(1, [/Needs a reason.*notifyBell/, /Test-change:/])
  })

  editCase('7 document self-test loses its required message',
    'raptor-port/scripts/docsize-selftest.mjs',
    `const ok = r.status !== 0 && (r.stdout + r.stderr).includes('D9 is GONE')
     if (!ok) failed++`,
    `const ok = r.status !== 0
     if (!ok) failed++`)

  editCase('7b drawing self-test loses its answer comparison',
    'raptor-port/scripts/drawcheck/selftest.mjs',
    `const ok = want.length === got.length && want.every(w => got.includes(w))
     if (!ok) bad++`,
    `const ok = want.length === got.length
     if (!ok) bad++`)

  editCase('7c smoke runner stops counting failures',
    'raptor-port/scripts/tracker/smoke.mjs',
    `let pass = 0, fail = 0
     const ok = (name, cond) => { cond ? pass++ : fail++ }
     ok('saved', saved)`,
    `let pass = 0, fail = 0
     const ok = (name, cond) => { pass++ }
     ok('saved', saved)`)

  editCase('8 missing browser await', spec,
    "test('sheet', async () => { await expect(sheet).toBeVisible() })",
    "test('sheet', async () => { expect(sheet).toBeVisible() })")

  editCase('8b missing node await', nodeCase,
    "test('refusal', async () => { await assert.rejects(open(), /refused/) })",
    "test('refusal', async () => { assert.rejects(open(), /refused/) })")

  editCase('9 slow modifier', spec,
    "test('figures', async () => { await readFigures() })",
    "test('figures', async () => { test.slow(); await readFigures() })")

  editCase('9b raised shared browser timeout',
    'raptor-port/e2e/app.ts',
    `export async function openTracker(page) {
       await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })
     }`,
    `export async function openTracker(page) {
       await page.waitForSelector('#flowSvg .ball', { timeout: 60000 })
     }`)

  test('10 manual run refuses an empty comparison', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    await r.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
    await r.run(2, [/empty|same commit|no comparison/i], [], {
      TESTGUARD_BASE: 'origin/main',
      GITHUB_EVENT_NAME: 'workflow_dispatch'
    })
  })

  editCase('11 added assertion-only loop is free', spec,
    `function expectOneLine(ids) {
       for (const id of ids) expect(boxes[id]).toBeTruthy()
     }`,
    `function expectOneLine(ids) {
       for (const id of ids) expect(boxes[id]).toBeTruthy()
       for (const id of ids) expect(boxes[id].width).toBeGreaterThan(0)
     }`, 0, [/0 flags/, ...inventory([2,3])])

  // Reader 2
  test('a manual main run cannot report its own head as clean', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    const head = await r.git('rev-parse', 'HEAD')
    await r.git('update-ref', 'refs/remotes/origin/main', head)

    await r.run(2, [/empty comparison|same commit/i], [],
      { TESTGUARD_BASE: 'origin/main' })

    await r.run(1, [/removed.*score/i],
      ['--base', 'HEAD^'])
  })

  test('an existing desktop-only helper newly skips a test', async t => {
    const helper =
      "const desktopOnly = () => test.skip(isPhone(), 'desktop only')\n"

    const r = await repo(t,
      helper + "test('counts', () => { expect(score).toBe(42) })")

    await r.commit(helper +
      "test('counts', () => { desktopOnly(); expect(score).toBe(42) })")

    await r.run(1, [/Added.*counts.*desktopOnly/i])
  })

  example('one guarded helper call beside an unconditional call',
    "function verify(x) { expect(x).toBe(42) }\n" +
    "it('first', () => { verify(a) })\n" +
    "it('second', () => { verify(b) })",

    "function verify(x) { expect(x).toBe(42) }\n" +
    "it('first', () => { if (ready) verify(a) })\n" +
    "it('second', () => { verify(b) })",

    /Changed or removed.*first.*ready/i)

  test('a reason for one wait cannot cover the next wait', async t => {
    const waits = (week, copies) => it(
      `waitForWeek({timeout:${week}}); ` +
      `waitForCopies({timeout:${copies}})`
    )

    const r = await repo(t, waits(3000, 3000))

    await r.commit(waits(6000, 3000),
      'week\n\nTest-change: ' + file +
      ' — The week transition takes longer')

    await r.commit(waits(3000, 6000))

    await r.run(1, [/Needs a reason.*6000/i])
  })

  example('flagged on purpose: move and rename while adding an assertion',
    it(),
    {
      [file]: null,
      'moved.spec.ts': it(check + '; assert.ok(extra)',
        'counts the weekend')
    }, /deleted/i)

  example('flagged on purpose: editing only the skip explanation',
    it("test.skip(!isPhone(), 'phone only'); " + check),
    it("test.skip(!isPhone(), 'requires a touch screen'); " + check), /phone only.*requires a touch screen/)

  example('editing the skip condition still needs a reason',
    it("test.skip(!isPhone(), 'phone only'); " + check),
    it("test.skip(isPhone(), 'phone only'); " + check),
    /Changed or removed.*skip/i)

  test('a shared browser wait still needs a reason', async t => {
    const path = 'raptor-port/e2e/app.ts'
    const source = n =>
      'export async function openTracker(page) {' +
      " await page.waitForSelector('#flowSvg .ball'," +
      ' { timeout: ' + n + ' }) }'

    const r = await repo(t, { [path]: source(20000) })

    await r.commit({ [path]: source(60000) })

    await r.run(1, [/timeout.*20000.*60000/i, /e2e\/app.ts/])
  })

  example('Playwright slow increases the permitted time',
    "test('counts', () => { expect(score).toBe(42) })",
    "test('counts', () => { test.slow(); expect(score).toBe(42) })",
    /slow|timeout/i)

  test('the added-check case proves both sides were read', async t => {
    const r = await repo(t, it())
    await r.commit(it('assert.ok(x); ' + check))

    await r.run(0, [/0 flags/, ...inventory([2,3])])
  })

  test('an empty fixture cannot prove an added check', async t => {
    const r = await repo(t, {})
    await r.commit({})

    await assert.rejects(
      r.run(0, inventory([2,3])),
      { name: 'AssertionError' }
    )

    await r.run(0, [/0 flags/, ...inventory([0,0], 0, 0)])
  })

  test('a concise reason for removing a duplicate is accepted', async t => {
    const r = await repo(t, it(check + '; ' + check))

    await r.commit(it(),
      'edit\n\nTest-change: ' + file +
      ' — Removed duplicate assertion')

    await r.run(0, [/1 flag\b/i, /Removed duplicate assertion/, ...inventory([3,2])])
  })

  // Reader 4
  test('a bar control cannot disappear from an assertion helper', async t => {
    const path = 'raptor-port/e2e/leavewar.spec.ts'
    const before = readFileSync(
      join(application, 'e2e', 'leavewar.spec.ts'), 'utf8'
    )
    const original =
      "if (isPhone()) await expectBarLines(page, " +
      "['counts-toggle', 'open-chip', 'roster-arrange', 'legend-open'])"
    const replacement =
      "if (isPhone()) await expectBarLines(page, " +
      "['counts-toggle', 'open-chip', 'legend-open'])"

    assert.equal(before.split(original).length, 2)
    const after = before.replace(original, replacement)
    const r = await repo(t, { [path]: before })
    await r.commit({ [path]: after })
    await r.run(1, [
      /expectBarLines/,
      /roster-arrange/,
      /Test-change: raptor-port\/e2e\/leavewar.spec.ts/
    ])
  })

  const processTest = n => `
    test('child finishes', () => {
      const r = spawnSync(process.execPath, ['-e', script],
        { env, encoding: 'utf8', timeout: ${n} })
      assert.equal(r.status, 0, r.stderr)
    })`

  editCase('a longer child-process deadline needs a reason',
    'raptor-port/scripts/ci/walk-trial.test.mjs',
    processTest(20000), processTest(90000), 1,
    [/timeout.*20000.*90000/i, /Test-change:/])

  editCase('flagged on purpose: shorter child-process deadline',
    'raptor-port/scripts/ci/walk-trial.test.mjs',
    processTest(20000), processTest(10000), 1, [/20000.*10000/])

  const jumpTest = extra => `
    test('menu', async ({page}) => {
      for (const width of widths) {
        if (width > 820) {
          await expect(more).toHaveCount(0)
          await expect(page.locator('#insightBtn')).toBeVisible()
          ${extra}
          continue
        }
        await expect(more).toBeVisible()
      }
    })`

  editCase('another assertion before continue is free',
    'raptor-port/e2e/insights.spec.ts',
    jumpTest(''),
    jumpTest("await expect(page.locator('#insightBtn')).toBeEnabled()"),
    0, [/0 flags/, ...inventory([7,8])])

  editCase('a broader continue still needs a reason',
    'raptor-port/e2e/insights.spec.ts',
    jumpTest(''), jumpTest('').replace('820', '390'),
    1, [/Changed or removed.*390/i])

  const waitTest = (extra, timeout) => `
    it('retry', async () => {
      await vi.waitFor(() => {
        expect(document.querySelector('#paRetry')).not.toBeNull()
        ${extra}
      }, { timeout: ${timeout} })
    })`

  const extraCheck =
    "expect(document.querySelector('#paCard')).not.toBeNull()"

  editCase('adding an assertion does not add a timeout',
    'raptor-port/src/powerapps/startup.test.tsx',
    waitTest('', 20000), waitTest(extraCheck, 20000),
    0, [/0 flags/, ...inventory([3,4])])

  editCase('adding an assertion cannot conceal a longer timeout',
    'raptor-port/src/powerapps/startup.test.tsx',
    waitTest('', 20000), waitTest(extraCheck, 60000),
    1, [/timeout.*60000/i])

  const exampleTest = title =>
    `example('${title}', it(), ` +
    `it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)`

  editCase('flagged on purpose: renaming a guard example',
    'raptor-port/scripts/test-guard.test.mjs',
    exampleTest('changed matcher'),
    exampleTest('changing the matcher is reported'),
    1, [/changed matcher.*changing the matcher/])

  const before =
    "example('lost', old, next, /missing/);" +
    "example('ok', old, next, [1,1,1], [1,1,2])"

  const after =
    "example('lost', old, next, [1,1,1], [1,1,2]);" +
    "example('ok', old, next, /missing/)"

  editCase('exchanged outcomes of two valid named examples',
    'raptor-port/scripts/test-guard.test.mjs',
    before, after, 1, [/changed.*lost/i, /changed.*ok/i])

  test('52 changed files with ten historical reason commits', async t => {
    const paths = Array.from({ length: 52 },
      (_, i) => `src/growth-${i}.test.ts`)

    const source = (i, changed) =>
      Array.from({ length: 80 }, (_, j) =>
        `it('case ${i}-${j}', () => { ` +
        `expect(value${i}_${j}).toBe(${changed && j === 0 ? 2 : 1}) })`
      ).join('\n')

    const tree = changed => Object.fromEntries(
      paths.map((path, i) => [path, source(i, changed)])
    )

    const r = await repo(t, tree(false))
    await r.commit(tree(true))

    for (let i = 0; i < 10; i++) {
      await r.commit({},
        `explain ${i}\n\nTest-change: ${paths[i]} - Updated answer`)
    }
    await r.commit({}, 'final revision')

    const started = performance.now()
    const output = await r.run(1, [/52 flags/, ...inventory([8320,8320], 52,52)])
    assert.equal(output.match(/Covered.*Changed or removed/g)?.length, 10)
    assert.equal(output.match(/Test-change: src\/growth-/g)?.length, 42)
    const elapsed = performance.now() - started
    assert.ok(elapsed < 60000)
    t.diagnostic('Comparison took ' + Math.round(elapsed) + ' ms')
  })

  // Reader 5
  test('1 reason cannot move between schema checks', async t => {
    const source = calls => `
      const conform = (v, spec, path) => {
        const e = []
        check(v, spec, path, e)
        expect(e).toEqual([])
      }
      it('snapshots', () => {
        ${calls}
      })`

    const history =
      "conform(JSON.parse(histSnap()), WEEK_SNAP, 'histSnap')"
    const stash =
      "conform(JSON.parse(weekStashSnap()), STASH_SNAP, 'weekStashSnap')"

    const r = await repo(t, source(history + '\n' + stash))

    await r.commit(source(stash),
      'history\n\nTest-change: ' + file +
      ' - History snapshot covered elsewhere')

    await r.run(0, [/1 flag\b/i, /History snapshot covered elsewhere/, ...inventory([7,6])])

    await r.commit(source(history))
    await r.run(1, [
      /Needs a reason.*weekStashSnap/i,
      /Test-change:/
    ])
  })

  const projectCheck = `
    function check(job, edited, ...expected) {
      const projects = job === 'geometry'
        ? ['raptor', 'lw-phone', 'lw-desktop']
        : ['raptor', 'leavewar']
      const errors = legsComplete(matrixLegs(edited, job), projects)
      assert.deepEqual(
        errors.map(error => error.split(':')[0]).sort(),
        expected.sort(),
        errors.join('\\n')
      )
    }
  `

  editCase('2a removing an expected project', nodeCase,
    projectCheck + `
      test('projects', () => {
        check('geometry', edit(phone, ''), 'lw-phone')
      })`,
    projectCheck + `
      test('projects', () => {
        check('geometry', edit(phone, ''))
      })`,
    1, [/Test-change:/, /lw-phone/])

  const apart = `
    function expectApart(boxes, ids, what) {
      const row = ids.map(id => ({ id, ...boxes[id] }))
        .sort((a,b) => a.l - b.l)
      for (let i = 1; i < row.length; i++)
        expect(row[i].l, what)
          .toBeGreaterThanOrEqual(row[i-1].r - 0.5)
    }
  `

  editCase('2b checking the first row twice loses the second', spec,
    apart + `
      test('both rows', () => {
        expectApart(m.boxes, line1, 'tab row')
        expectApart(m.boxes, line2, 'View line')
      })`,
    apart + `
      test('both rows', () => {
        expectApart(m.boxes, line1, 'tab row')
        expectApart(m.boxes, line1, 'View line')
      })`,
    1, [/Test-change:/, /line2/])

  const bar = `
    async function expectBarLines(page, ids) {
      const m = await page.evaluate(ids => measure(ids), ids)
      expect(m.lines.length).toBeLessThanOrEqual(2)
      for (const b of m.boxes)
        expect(b.cut).toBe(false)
    }
  `

  editCase('3a dropping await on the measuring helper', spec,
    bar + `
      test('bar', async ({page}) => {
        await expectBarLines(page, BAR_IDS)
      })`,
    bar + `
      test('bar', async ({page}) => {
        expectBarLines(page, BAR_IDS)
      })`,
    1, [/await|return/i, /expectBarLines/])

  editCase('3b dropping await on an assertion wait', unit,
    `it('saved', async () => {
       await vi.waitFor(() => expect(pm.status).toBe('saved'),
         {timeout:3000})
     })`,
    `it('saved', async () => {
       vi.waitFor(() => expect(pm.status).toBe('saved'),
         {timeout:3000})
     })`,
    1, [/await|return/i, /saved/])

  editCase('4a missing scenario no longer recorded', docs,
    `const errors = []
     for (let id=1; id<=count; id++) {
       if (!seen.has(id)) {
         errors.push('Missing scenario ' + id)
         break
       }
     }
     process.exit(misses || errors.length ? 1 : 0)`,
    `const errors = []
     for (let id=1; id<=count; id++) {
       if (!seen.has(id)) {
         break
       }
     }
     process.exit(misses || errors.length ? 1 : 0)`,
    1, [/Test-change:/, /Missing scenario|errors/i])

  editCase('4b empty share no longer rejected', docs,
    `const errors = []
     const problem = why => errors.push(why)
     if (!ran.length) problem('empty share')
     if (!valid) problem('invalid closing report')
     process.exit(misses || errors.length ? 1 : 0)`,
    `const errors = []
     const problem = why => errors.push(why)
     if (!valid) problem('invalid closing report')
     process.exit(misses || errors.length ? 1 : 0)`,
    1, [/Test-change:/, /ran|empty share/i])

  editCase('5a spawnSync test timeout increases', nodeCase,
    `test('child', () => {
       const r = spawnSync(process.execPath, ['-e', script],
         {env, encoding:'utf8', timeout:20_000})
       assert.equal(r.status, 0, r.stderr)
     })`,
    `test('child', () => {
       const r = spawnSync(process.execPath, ['-e', script],
         {env, encoding:'utf8', timeout:60_000})
       assert.equal(r.status, 0, r.stderr)
     })`,
    1, [/timeout/i, /20_?000.*60_?000/])

  editCase('5b timeout before callback increases', nodeCase,
    `test('child', async () => {
       const result = await new Promise(resolve =>
         cp.execFile(process.execPath, args,
           {timeout:20000, windowsHide:true}, resolve))
       assert.ok(result)
     })`,
    `test('child', async () => {
       const result = await new Promise(resolve =>
         cp.execFile(process.execPath, args,
           {timeout:60000, windowsHide:true}, resolve))
       assert.ok(result)
     })`,
    1, [/timeout/i, /20000.*60000/])

  const marksCase = extra => `
    it('marks', () => {
      for (const m of marks(root)) {
        if (m.alc == null) {
          expect(m.alo).toBeNull()
          ${extra}
          continue
        }
        expect(+m.alc).toBeLessThanOrEqual(face)
      }
    })`

  editCase('6 new assertion before unchanged continue', unit,
    marksCase(''),
    marksCase('expect(m.pending).toBe(true)'),
    0, [/0 flags/, ...inventory([6,7])])

  const inventorySource = expression => `
    function inventory(base, head) {
      const line = (side, [files, tests, checks]) =>
        new RegExp('^' + side + ': ' + files +
          ' test files?, ' + tests + ' tests?, ' +
          checks + ' checks?$', 'im')
      return ${expression}
    }
    test('added check', async t => {
      await r.run(0, inventory([1,1,1], [1,1,2]))
    })`

  editCase('7 losing the base inventory is a weakened test', self,
    inventorySource("[/0 flags/i, line('Base', base), line('Head', head)]"),
    inventorySource("[/0 flags/i, line('Head', head)]"),
    1, [/Test-change:/, /Base|inventory/i])

  editCase('flagged on purpose: 8 example title changes alone', self,
    `example('added check', it(), it('assert.ok(x); ' + check),
       [1,1,1], [1,1,2])`,
    `example('added assertion', it(), it('assert.ok(x); ' + check),
       [1,1,1], [1,1,2])`,
    1, [/added check.*added assertion/])

  const openDates = `
    export async function openDatesWindow(page) {
      await expect(datesWindow(page)).toBeVisible()
    }
  `
  const openMonths = `
    export async function openMonths(page) {
      await openDatesWindow(page)
    }
  `

  editCase('flagged on purpose: 9 exported declarations reordered', support,
    openDates + openMonths,
    openMonths + openDates,
    1, [/Changed or removed.*open/])
})
