// D4303. Exercise the public command, including Git's own trailer parser and object store.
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

// Share one comparison for independent refusals that only inspect their own
// lines. Keep inventories, totals, named paths and history cases isolated.
const refusals = []
function example(name, before, after, ...patterns) {
  if (typeof before === 'string' && typeof after === 'string' && patterns.length &&
      patterns.every(p => p instanceof RegExp && !/flag/.test(p.source)))
    return refusals.push({ name, path: file, before, after, patterns })
  test(name, async t => {
    const r = await repo(t, before)
    await r.commit(after)
    assert.ok(patterns.length, 'Give the expected flags or both inventories')
    if (Array.isArray(patterns[0])) await r.run(0, [/0 flags/, ...inventory(...patterns)])
    else await r.run(1, [/Test-change:/, ...patterns])
  })
}

function editCase(name, path, before, after, status, patterns) {
  if (status === 1 && /\.(test|spec)\./.test(path) && !patterns.some(p => /Base:|Head:/.test(p.source)))
    return refusals.push({ name, path, before, after, patterns })
  test(name, async t => {
    const r = await repo(t, { [path]: before })
    await r.commit({ [path]: after })
    await r.run(status, patterns)
  })
}

const spec = 'raptor-port/e2e/example.spec.ts'
const unit = 'raptor-port/src/example.test.ts'
const nodeCase = 'raptor-port/scripts/example.test.mjs'
const guard = 'raptor-port/scripts/test-guard.mjs'
const workflow = readFileSync(new URL('../../.github/workflows/docs-guard.yml', import.meta.url), 'utf8').replaceAll('\r', '')
const self = 'raptor-port/scripts/test-guard.test.mjs'
const docs = 'raptor-port/scripts/docsize-selftest.mjs'
const support = 'raptor-port/e2e/app.ts'

// Count distinct cases that actually ran the command and checked its answer.
after(() => assert.equal(ran.size, 209, 'Every guard case must run'))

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
  example('an incompatible earlier test leaves the original intact',
    it(), it('go()', 'new') + '\n' + it(), [2,4])
  example('report pairs identical statements before changed ones',
    it() + '\n' + it('other()'), it('other()'), /1 flag\b/, /was: .*score.*now: \(nothing\)/)
  example('report keeps an extended test beside an insertion and a change',
    it('keep()') + '\n' + it('old()'), it('fresh()') + '\n' + it('extra(); keep()') + '\n' + it('newCheck()'),
    /1 flag\b/, /was: old\(\).*now: newCheck\(\)/)
  example('print checks first without filtering other changes',
    'go(1); expect(x).toBe(2); assert(y)', 'go(3)', /3 flags/, /was: expect.*\n.*was: assert.*\n.*was: go/)
  example('comments, spelling and positions are free', "run('x', 1000, 1n)", '\r\n/*note*/run( "x", 1_000, 1n );', [1,1])
  example('comments inside calls, a trailing comma and changing quotes alone are free',
    "run(a, 'don\\'t')", 'run(a, /*why*/ "don\'t",\n);', [1,1])
  example('a regexp flag is part of the parsed value', 'find(/x/i)', 'find(/x/g)', /\/x\/i.*\/x\/g/)
  example('added, reordered and split imports',
    "import {a,b} from 'm'; import 'side'; one()",
    "import 'side'; import {b,c} from 'm'; import {a} from 'm'; one()", [3,4])
  example('a name removed from imports', "import {a,b} from 'm'", "import {b} from 'm'",
    /1 flag\b/, /Import changed or removed.*was: a from 'm' → now: \(nothing\)/)
  example('a name imported from elsewhere', "import {a as b} from 'old'", "import {a as b} from 'new'",
    /1 flag\b/, /import.*old.*→.*new/i)
  example('changed group and test titles ask, including a modifier',
    "describe('old',()=>{test.serial('old',{},()=>{}); it('old',()=>{})})",
    "describe('new',()=>{test.serial('new',{},()=>{}); it('new',()=>{})})", /3 flags/, /describe.*old.*new/, /test\.serial.*old.*new/, /was: it.*old.*new/)
  example('changed skip argument without a callback asks', "test.skip('old')", "test.skip('new')", /old.*new/)
  example('changed second-position timeout asks', "it('old',{timeout:1},()=>go())",
    "it('old',{timeout:2},()=>go())", /timeout:1.*timeout:2/)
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
  example('a chain of local calls with a cycle reaches a skip',
    'function a(){b()} const b=()=>c(); function c(){a(); test.skip(phone)}\n' + it(),
    'function a(){b()} const b=()=>c(); function c(){a(); test.skip(phone)}\n' + it('run(a); ' + check),
    /Added.*counts.*run\(a\)/)
  example('no extra vocabulary', it(), it('other.fail(); t.todo(); this.timeout(10); setTimeout(fn,1); ' + check), [2,6])
  test('all 13 plain call spellings ask', async t => {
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
    ['placeholder', 'edit\n\nTest-change: ' + file + ' — <reason>'],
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
    const out = await r.run(1, [/2 flags/, /Needs a reason.*Changed or removed.*41/, /Needs a reason.*Changed or removed.*value/,
      /includes weekends/, /Test-change: src\/example.test.ts/], [], { TESTGUARD_BASE: r.base, GITHUB_STEP_SUMMARY: summary })
    assert.doesNotMatch(out, /Covered/)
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
    await r.run(0, [/Covered.*41/, ...inventory([2,2])], ['--worktree'])
    r.write(it('expect(score).toBe(40)'))
    await r.run(1, [/Needs a reason.*40/], ['--worktree'])
  })
  test('reason scope: repeated reasons cannot cover a second lost copy', async t => {
    const r = await repo(t, it(check + '; ' + check))
    await r.commit(it(), 'edit\n\n' + trailer)
    await r.commit({}, 'repeat\n\n' + trailer)
    await r.commit(it(''))
    const out = await r.run(1, [/2 flags/, /Test-change: src/])
    assert.doesNotMatch(out, /Covered/)
    assert.equal(out.match(/Needs a reason.*Changed or removed/g)?.length, 2)
  })
  test('reason scope: reasons for two different versions cannot be combined', async t => {
    const r = await repo(t, it(check + '; assert.ok(value)'))
    await r.commit(it(check), 'edit\n\n' + trailer)
    await r.commit(it('assert.ok(value)'), 'other\n\nTest-change: ' + file + ' - The score no longer matters')
    await r.commit(it(''))
    const out = await r.run(1, [/2 flags/, /includes weekends/, /score no longer matters/, /Test-change: src/, ...inventory([3,1])])
    assert.doesNotMatch(out, /Covered/)
  })
  test('reason scope: moving a removal between different conditions asks again', async t => {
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
  test('reason scope: switching off the second of two same-titled tests asks again', async t => {
    const both = it() + '\n' + it('assert.ok(value)')
    const r = await repo(t, both)
    await r.commit(both.replace('it(', 'it.skip('), 'edit\n\n' + trailer)
    await r.commit(both.replace('\nit(', '\nit.skip('))
    await r.run(1, [/Needs a reason.*line 2.*it\.skip.*\{…\}/, /1 flag\b/])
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

  test('HEAD^1 works as a base and the workflow names the event, ref and manual bases', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    await r.run(1, [/removed.*score/i], [], { TESTGUARD_BASE: 'HEAD^1' })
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

  test('trial counts first-parent edits, moves and deletions once and leaves missing blobs unfetched', async t => {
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

  test('a script copy without the trial constant still reports a loss without trial text', async t => {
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

  test('a running guard sends GitHub one warning and the escaped summary even with a reason or a failed comparison', async t => {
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
      assert.match(body, /Trial count unknown/)
      assert.doesNotMatch(body, /Trial: \d/)
      assert.match(body, expected)
      if (status === 0) assert.match(body, /Covered/)
      assert.doesNotMatch(body, /::/)
    }
  })

  test('one adjacent assertion pair in each of 12 real files: remove, wrap, swap, alter, insert', async t => {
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

  test('seeded real tests distinguish one-token edits from formatting, comments and quotes', async t => {
    const { parseSync } = await import('rolldown/experimental')
    let seed = 4302
    const pick = list => list.splice((seed = seed * 16807 % 2147483647) % list.length, 1)[0]
    const paths = (await execute('git', ['ls-files', '-z', 'src', 'scripts', 'e2e'], { cwd: application }))
      .stdout.split('\0').filter(p => /\.(test|spec)\.(tsx?|mjs)$/.test(p)).sort()
    const base = {}, head = {}, expected = [], counts = {}
    let sampled = 0, rejected = 0
    const operators = new Map([['===','!=='],['!==','==='],['==','!='],['&&','||'],['||','&&'],
      ['+','-'],['-','+'],['<','>'],['>','<'],['<=','>='],['>=','<='],['??','||']])
    while (paths.length && sampled < 60) {
      const path = pick(paths)
      const source = readFileSync(join(application, path), 'utf8')
      if (source.length > 12000) continue
      const { program, errors } = parseSync(path, source)
      assert.deepEqual(errors, [], path)
      const edits = new Map()
      function offer(kind, span, replacement) {
        if (!edits.has(kind)) edits.set(kind, [])
        edits.get(kind).push([span.start, span.end, replacement])
      }
      function visit(n) {
        if (!n?.type) return
        if (n.type === 'Literal') {
          if (n.value === null) offer('literal', n, '1e400')
          else if (typeof n.value === 'number') offer('literal', n, '987654321')
          else if (/^'[^'\\]*'$/.test(n.raw) && !n.raw.includes('"')) {
            offer('quotes', n, '"' + n.raw.slice(1,-1) + '"')
            offer('literal', n, "'changed answer'")
          }
          if (typeof n.value === 'boolean') offer('keyword', n, String(!n.value))
        }
        if (n.type === 'VariableDeclaration' && source.slice(n.start, n.start + 5) === 'const')
          offer('keyword', { start: n.start, end: n.start + 5 }, 'let')
        if (n.type === 'Identifier' && source.slice(n.start, n.end) === n.name) offer('name', n, n.name + 'Edited')
        if (operators.has(n.operator) && n.left && n.right) {
          const gap = source.slice(n.left.end, n.right.start)
          const start = n.left.end + gap.indexOf(n.operator)
          if (gap.trim() === n.operator) offer('operator', { start, end: start + n.operator.length }, operators.get(n.operator))
        }
        if (n.type === 'CallExpression' && n.arguments.length === 1) offer('argument', n.arguments[0], '')
        if (n.type === 'ExpressionStatement') {
          offer('formatting', { start: n.start, end: n.start }, '   ')
          offer('comment', { start: n.start, end: n.start }, '/* explanation */')
        }
        for (const child of Object.values(n).flat()) visit(child)
      }
      visit(program)
      sampled++
      for (const [kind, options] of edits) {
        // Include the readers' failure wherever the sample has a null.
        const [start,end,value] = options.find(([, , edit]) => edit === '1e400') ?? pick(options)
        const changed = source.slice(0,start) + value + source.slice(end)
        assert.notEqual(changed, source)
        if (parseSync(path, changed).errors.length) {
          rejected++
          t.diagnostic('Did not parse: ' + kind + ' ' + path)
          continue
        }
        const copy = kind + '/' + path
        base[copy] = source
        head[copy] = changed
        counts[kind] = (counts[kind] ?? 0) + 1
        if (!['formatting','comment','quotes'].includes(kind)) expected.push(copy)
      }
    }
    assert.equal(sampled, 60)
    for (const kind of ['literal','name','operator','keyword','argument','formatting','comment','quotes'])
      assert.ok(counts[kind] > 5, kind)
    t.diagnostic(JSON.stringify({ seed: 4302, sampled, counts, rejected }))
    const r = await repo(t, base)
    await r.commit(head)
    const total = Object.keys(base).length
    const out = await r.run(1, [new RegExp('Base: ' + total + ' files'), new RegExp('Head: ' + total + ' files')])
    assert.deepEqual([...out.matchAll(/^Test-change: (.+) —/gm)].map(m => m[1]).sort(), expected.sort())
  })

  // The amended design and both new reads.

  const revised = it('expect(score).toBe(41)')
  test('a reason survives notes, expires on an addition and covers an exact restoration', async t => {
    const r = await repo(t)
    await r.commit(revised, 'edit\n\n' + trailer)
    await r.commit({ 'notes.md': 'x' })
    await r.run(0, [/Covered.*41/, /includes weekends/, ...inventory([2,2])])
    await r.commit(it('expect(score).toBe(41); expect(more).toBe(1)'))
    const out = await r.run(1, [/Test-change: src/, /Note.*file changed after this reason.*includes weekends/i,
      /reason.*last.*ready/i, /Needs a reason.*41/])
    assert.doesNotMatch(out, /Covered/)
    await r.commit(it('expect(score).toBe(40)'))
    await r.commit(revised)
    await r.run(0, [/Covered.*41/, ...inventory([2,2])])
  })
  test('a later empty commit explains an answer, a reason from live cannot', async t => {
    const r = await repo(t)
    await r.commit(revised)
    await r.commit({}, 'why\n\n' + trailer)
    await r.run(0, [/Covered.*41/, ...inventory([2,2])])
    await r.commit(it('expect(score).toBe(40)'))
    const out = await r.run(1, [/Test-change: src/, /41.*40/], ['--base', 'HEAD^'])
    assert.doesNotMatch(out, /includes weekends/)
  })
  test('a deletion stays covered while the file stays absent', async t => {
    const r = await repo(t)
    await r.commit({ [file]: null }, 'drop\n\n' + trailer)
    await r.commit({ 'notes.md': 'x' })
    for (const args of [[], ['--worktree']])
      await r.run(0, [/Covered.*File deleted/, ...inventory([2,0], 1,0)], args)
  })
  for (const change of ['neither', 'branch only', 'live only', 'both']) {
    test('merge after the reason changes ' + change, async t => {
      const second = '\n' + it('expect(other).toBe(1)', 'other') + '\n'
      const third = it('expect(third).toBe(3)', 'third from live') + '\n'
      const r = await repo(t, it() + second)
      await r.git('switch', '-qc', 'work')
      await r.commit(revised + second, 'edit\n\n' + trailer)
      const live = change === 'live only' || change === 'both'
      const branch = change === 'branch only' || change === 'both'
      await r.git('switch', '-q', 'main')
      await r.commit(live ? it() + second + third : { 'notes.md': 'live' })
      await r.git('switch', '-q', 'work')
      await r.git('merge', '-q', '--no-commit', '--no-ff', 'main')
      if (change === 'live only') await r.git('checkout', 'work', '--', file)
      await r.commit(change === 'branch only' ? revised + second + '\nextra()' : {}, 'merge live')
      for (const [ref, changed] of [['HEAD^', branch], [r.base, live]])
        assert.equal(await r.git('rev-parse', ref + ':' + file) !==
          await r.git('rev-parse', (ref === r.base ? 'main' : 'HEAD') + ':' + file), changed)
      const args = ['--base', 'main']
      if (!branch && !live) await r.run(0, [/Covered.*41/, ...inventory([4,4])], args)
      else {
        const out = await r.run(1, [/Needs a reason.*41/, /Test-change: src/, /Note.*includes weekends/,
          live ? /live copy changed/i : /file changed/i], args)
        assert.doesNotMatch(out, /Covered/)
        if (!branch) assert.match(out, /Needs a reason.*third from live/)
        await r.commit({}, 'renew\n\nTest-change: ' + file + ' — Reviewed the merge')
        await r.run(0, [/Covered.*41/, /Reviewed the merge/, /Note.*includes weekends/], args)
      }
    })
  }

  example('title alone asks', it(), it(check, 'counts weekends'), /1 flag\b/, /Changed or removed.*counts weekends/)
  example('first-position options changed', 'test({skip:false},()=>{})', 'test({skip:true},()=>{})', /skip:false.*skip:true/)
  example('a renamed test still lists the changed answer',
    it('setup(); expect(score).toBe(42); expect(late).toBe(1)', 'counts the week'),
    it('setup(); expect(score).toBe(43); expect(late).toBe(1)', 'counts the working week'),
    /2 flags/, /was: it\('counts the week'.*\{…\}.*now: it\('counts the working week'/,
    /was: expect\(score\)\.toBe\(42\).*now: expect\(score\)\.toBe\(43\)/)
  const each = (rows, answer) => 'it.each(' + rows + ")('adds %s', (a, b) => { setup(); expect(add(a, b)).toBe(" + answer + ') })'
  example('the changed table and answer are both listed', each('[[1, 2], [3, 4]]', 'a + b'), each('[[1, 2]]', 'a - b'),
    /2 flags/, /was: it\.each\(\[\[1, 2\], \[3, 4\]\]\)\('adds %s', \(a, b\) => \{…\}\).*now: it\.each\(\[\[1, 2\]\]\)/,
    /was: expect\(add\(a, b\)\)\.toBe\(a \+ b\).*now: expect\(add\(a, b\)\)\.toBe\(a - b\)/)
  const long = Array.from({ length: 30 }, (_, i) => 'expect(value' + i + ').toBe(' + i + ')').join('; ')
  example('the time limit after a long body and the change inside are both listed',
    "it('waits', () => { " + long + ' }, 5000)',
    "it('waits', () => { " + long.replace('toBe(7)', 'toBe(70)') + ' }, 60000)',
    /2 flags/, /was: it\('waits', \(\) => \{…\}, 5000\).*now: it\('waits', \(\) => \{…\}, 60000\)/, /toBe\(7\).*toBe\(70\)/)
  example('a changed condition still lists a removed check', it('if (ready) { expect(a).toBe(1); expect(b).toBe(2) }'),
    it('if (ready && late) { expect(a).toBe(1) }'), /2 flags/, /was: if \(ready\) \{…\}.*now: if \(ready && late\) \{…\}/,
    /was: expect\(b\)\.toBe\(2\).*now: \(nothing\)/)
  example('different statement kinds do not pair bodies', 'if (a) { one() }', 'while (a) { two() }',
    /1 flag\b/, /was: if .*one.*now: while .*two/)
  example('unequal body counts do not pair', 'if (a) { one() }', 'if (a) { two() } else { three() }',
    /1 flag\b/, /was: if .*one.*now: if .*two.*three/)
  example('a second copy of the same test is free', it(), it() + '\n' + it(), [2,4])
  for (const [name, block] of [['same title', it], ['same untitled blocks', body => '{ ' + body + ' }']]) {
    example('a lost check is listed once with ' + name, block(check) + '\n' + block(check),
      block('') + '\n' + block(check), /1 flag\b/, /was: expect\(score\).*now: \(nothing\)/)
    example('ordered extensions still fit with ' + name, block('a()') + '\n' + block('b()'),
      block('b()') + '\n' + block('a(); extra()') + '\n' + block('b(); extra()'), [4,8])
  }

  const approval = extra => "test('approval', async () => { " + extra + 'expect(saved).toBe(true) })'
  for (const call of ['test.skip!', '(test.skip as any)', '(test.skip)', 'test.skip?.', 'test[`skip`]',
    '(skip as any)', 'test!.fail', '(test?.skip)', '(test.skip satisfies any)', '(<any>test.skip)', '(test.skip<string>)!']) {
    example('listed call through ' + call, approval(''), approval(call + "(true, 'x'); "), /Added .*approval.*true, 'x'/)
  }
  example('a skip in a new step asks', approval(''), approval("await test.step('part', async () => { test.skip() }); "), /Added \.skip/)
  example('a step without a skip passes', approval(''), approval("await test.step('part', async () => { await go() }); "), [2,4])
  const group = hook => "test.describe('group', () => { " + hook + approval('') + ' })'
  example('a titled hook is not a new test', group(''),
    group("test.beforeEach('phone only', async () => { test.skip(!isPhone()) }); "), /Added \.skip.*beforeEach/)
  example('a new modified group owns its callback', it(),
    it() + "\ntest.describe.parallel('g',()=>{test.skip()}); it.each(rows)('x',()=>{test.slow()})", [2,6])
  example('a similar new test above cannot hide a skip in the old one', "test('existing', () => { " + check + ' })',
    "test('new', () => { expect(score).toBe(42); expect(more).toBe(1) })\ntest('existing', () => { test.skip(); " + check + ' })',
    /Added \.skip.*existing/)
  for (const helper of ['function desktopOnly(x = test.skip(isPhone())) {}', 'const desktopOnly = (x = test.skip(isPhone())) => {}'])
    example('default argument of ' + helper, helper + '\n' + approval(''),
      helper + '\n' + approval('desktopOnly(); '), /Added desktopOnly.*approval/)
  example('a name made type-only by the statement', "import { a } from './x'\n" + it(),
    "import type { a } from './x'\n" + it(), /1 flag\b/, /Import changed or removed.*a.*now: type a/)
  example('a name made type-only beside a value', "import { a, b } from './x'", "import { type a, b } from './x'",
    /1 flag\b/, /Import changed or removed.*a.*now: type a/)
  example('the last running import of a source made type-only', "import { type A } from './setup'\n" + it(),
    "import type { A } from './setup'\n" + it(), /Import changed or removed.*setup/)
  example('a type-only name joins a running import', "import type { A } from './x'\n" + it(),
    "import { type A, b } from './x'\n" + it(), [3,3])
  example('two imports of one source merge', "import { a } from './x'\nimport { b } from './x'\n" + it(),
    "import { a, b } from './x'\n" + it(), [4,3])
  example('added import names and sources', "import { a } from './x'\n" + it(),
    "import { a, c } from './x'\nimport './y'\n" + it(), [3,4])
  example('one removed import is one flag', "import { a } from './x'\n" + it(), it(), /1 flag\b/, /Import changed or removed/)
  example('squeeze only code spacing', "expect( fold('0800  0900') )\n   .toBe('08:00  09:00')",
    "expect(fold('0800  0900')).toBe('08:00 09:00')", /was: expect\( fold\('0800  0900'\) \) \.toBe\('08:00  09:00'\)/,
    /now: expect\(fold\('0800  0900'\)\)\.toBe\('08:00 09:00'\)/)
  example('preserve template spaces, tabs and line breaks', 'expect(x).toBe(`a  ${x}\tb\nc`)',
    'expect(x).toBe(`a ${x}\tb\nc`)', /was: .*a  \$\{x\}\\tb\\nc.*now: .*a \$\{x\}\\tb\\nc/)
  test('the date can end the trial even with no live branch', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    const out = await r.run(1, [/Trial count unknown.*missing/i, /Changed or removed/, /trial is over/i], [],
      { TESTGUARD_BASE: r.base, TESTGUARD_TODAY: '2026-12-27' })
    assert.doesNotMatch(out, /Trial: \d/)
  })

  // Run the actual commands in a temporary checkout. The real guard resolves
  // its parser from this installation, even when imported by the fixture.
  async function step(t, r, name, status, warning) {
    const section = workflow.split('      - name: ' + name + '\n')[1]?.split(/^      - /m)[0]
    assert.ok(section, name)
    const [, run, rest] = section.match(/^        run: (.*)\n([\s\S]*)$/m)
    const command = run === '|' ? rest.replace(/^          /gm, '') : run
    const env = { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: 'summary', TESTGUARD_BASE: r.base }
    delete env.NODE_TEST_CONTEXT
    r.write({ summary: '' })
    const result = await execute('bash', ['-e', '-c', command], { cwd: r.dir, env, encoding: 'utf8' }).catch(e => e)
    const out = result.stdout + result.stderr
    const summary = readFileSync(join(r.dir, 'summary'), 'utf8')
    assert.equal(result.code ?? 0, status, out)
    assert.equal(out.match(/^::warning::/gm)?.length ?? 0, warning ? 1 : 0, out)
    if (warning) assert.match(out, warning)
    ran.add(t.name)
    return { out, summary }
  }
  const report = 'Report test changes'
  test('incomplete reports warn in both places and keep a failing status', async t => {
    const r = await repo(t, {})
    const count = 'Test guard — 0 flags in 0 files.'
    const base = 'Base: 0 files, 0 statements (' + r.base + ')'
    const head = base.replace('Base:', 'Head:')
    for (const [code, ...lines] of [[7, 'Test guard starting'], [0, 'Test guard starting'],
      [0, count], [1, count, base], [0, count, head], [0, base, head], [0, count, 'Base:', 'Head:'],
      [7, count, base, head], [0, 'Test guard could not check later']]) {
      r.write({ [guard]: 'console.log(' + JSON.stringify(lines.join('\n')) + '); process.exitCode=' + code })
      const result = await step(t, r, report, code || 2, /::warning::Test guard could not/)
      assert.match(result.summary, /Test guard could not/)
    }
  })
  test('only the exact live branch can supply the trial count and default comparison', async t => {
    const r = await repo(t, { [guard]: '', [file]: it() })
    await r.commit(revised)
    await r.git('update-ref', 'refs/remotes/origin/main/archive', 'HEAD')
    const out = await r.run(1, [/Changed or removed/, /Trial count unknown/i, ...inventory([2,2])],
      ['--base', 'HEAD^'], {})
    assert.doesNotMatch(out, /Trial: \d/)
    await r.git('tag', 'origin/main', r.base)
    await r.run(2, [/Cannot read the base/], [], {})
  })
  test('a recreated working file cannot reuse a deletion reason', async t => {
    const r = await repo(t)
    await r.commit({ [file]: null }, 'drop\n\n' + trailer)
    await r.run(0, [/Covered.*File deleted/, ...inventory([2,0], 1,0)], ['--worktree'])
    for (const value of [0, 41]) {
      r.write(it('expect(score).toBe(' + value + ')'))
      assert.equal(await r.git('ls-files', '--others', '--exclude-standard'), file)
      const out = await r.run(1, [/Needs a reason.*Changed or removed/, new RegExp('42.*' + value),
        /includes weekends/, /Test-change: src/, ...inventory([2,2])], ['--worktree'])
      assert.doesNotMatch(out, /Covered|File deleted/)
    }
    r.write(it())
    await r.run(0, [/0 flags/, ...inventory([2,2])], ['--worktree'])
    r.write({ [file]: null })
    mkdirSync(join(r.dir, file))
    await r.run(2, [/Cannot read|non-regular/], ['--worktree'])
  })
  test('deleted and rewrapped tests show the full old checks once per flag', async t => {
    const checks = ["'GND'", "''", 'undefined', "'XYZ'"].map(x => 'expect(catsFor(' + x + ')).toEqual([])')
    const title = 'personnel, a blank seat and a made-up one hold NO CAT (26 Aug 26) — ' +
      'the list is empty, so a CAT picked for a pilot cannot ride through Personnel (Astra read #2)'
    const path = 'src/undo/derive.test.ts'
    const source = readFileSync(join(application, path), 'utf8').replaceAll('\r', '')
    const start = source.indexOf("it('reads the week from every scheduler-week key shape'")
    const end = source.indexOf('\n  })', start)
    const testBody = source.slice(start, end + 5)
    const lost = "expect(weekOf('inputs', 'i1')).toBeNull()"
    assert.ok(start >= 0 && end > start && testBody.indexOf(lost) > 160)
    const r = await repo(t, { [file]: it(checks.join('; '), title) + '\n' + it(), [path]: testBody })
    await r.commit({ [file]: it(), [path]: 'if (enabled) {\n' + testBody.replace(lost, '') + '\n}' })
    const summary = join(r.dir, 'summary')
    await r.run(1, [/2 flags in 2 files/, /if \(enabled\)/], [], { TESTGUARD_BASE: r.base, GITHUB_STEP_SUMMARY: summary })
    const body = readFileSync(summary, 'utf8')
    for (const line of [...checks, lost]) assert.ok(body.includes(line), line)
    await r.commit({ [file]: null, [path]: testBody })
    const deleted = await r.run(1, [/1 flag in 1 file/, /File deleted/])
    for (const line of checks) assert.ok(deleted.includes(line), line)
  })
  test('added skips use the new title and lost checks use the old title', async t => {
    const before = "test('desktop approval', () => { expect(saved).toBe(true) })"
    const after = "test('phone approval', () => { test.skip(!isPhone(), 'phone only'); expect(saved).toBe(true) })"
    const r = await repo(t, { [spec]: before })
    await r.commit({ [spec]: after })
    const out = await r.run(1, [/2 flags/, /Changed or removed.*desktop approval.*phone approval/,
      /Added \.skip.*phone approval/, ...inventory([2,3])])
    assert.doesNotMatch(out, /Added \.skip.*desktop approval/)
    await r.commit({ [spec]: after.replace('expect(saved).toBe(true)', '') })
    await r.run(1, [/3 flags/, /Changed or removed.*desktop approval.*was: expect\(saved\)/, /Added \.skip.*phone approval/])
  })
  test('safe output keeps command text distinct in the log and summary', async t => {
    const pairs = [['::', ': :'], ['##[', '# #['], ['::', '%3A:'], ['###[]', '## []'], ['\t', '\\t']]
    const css = side => pairs.map(([a,b], i) => i === 0
      ? 'expect(css).not.toMatch(/\\.rk-till' + (side ? b : a) + 'after/)'
      : "expect(css).toBe('" + (side ? b : a) + "')").join('\nseparator()\n')
    const r = await repo(t, css(0))
    await r.commit(css(1))
    const summary = join(r.dir, 'summary')
    const out = await r.run(1, [/5 flags/], [], { TESTGUARD_BASE: r.base, GITHUB_STEP_SUMMARY: summary })
    for (const text of [out, readFileSync(summary, 'utf8')]) {
      const changes = [...text.matchAll(/was: (.*?) → now: ([^\r\n]+)/g)]
      assert.equal(changes.length, pairs.length)
      for (const [,a,b] of changes) assert.notEqual(a, b)
      assert.doesNotMatch(text, /::|##\[/)
    }
  })
  const wrapped = 'const desktopOnly = (() => test.skip(true)) as () => void\n'
  example('a call to a wrapped local helper asks', wrapped + it(), wrapped + it('desktopOnly(); ' + check),
    /Added desktopOnly.*counts/)
  example('a wrapped definition alone stays free', it(), wrapped + it(), [2,3])

  test('import kinds, empty types, phases and attributes stay distinct', async t => {
    const pairs = [
      ["import * as view from './m'", "import { ImportNamespaceSpecifier as view } from './m'"],
      ["import view from './m'", "import { ImportDefaultSpecifier as view } from './m'"],
      ["import type {} from './m'", ''],
      ["import * as view from './m'", "import defer * as view from './m'"],
      ["import data from './m' with { type: 'json' }", "import data from './m' with { type: 'text' }"],
      ["import './m' assert { type: 'json' }", "import './m' with { type: 'json' }"],
    ]
    const files = side => Object.fromEntries(pairs.map((pair, i) => [i + '.test.ts', pair[side]]))
    const r = await repo(t, files(0))
    await r.commit(files(1))
    const out = await r.run(1, [/Import changed or removed/])
    for (const path of Object.keys(files(0))) assert.ok(out.includes('Test-change: ' + path + ' —'), path)
    assert.match(out, /json.*→.*text/)
  })
  test('literal spelling survives rounding, escapes, missing values and omitted syntax', async t => {
    const { parseSync } = await import('rolldown/experimental')
    const values = parseSync(file, 'check(null,1e400,1e999)').program.body[0].expression.arguments
    assert.deepEqual(values.map(v => v.value), [null, Infinity, Infinity])
    assert.equal(JSON.stringify(values[0].value), JSON.stringify(values[1].value))
    const pairs = [
      ['null', '1e400'], ['null', '1e999'], ['1e400', '1e999'], ['0', '1e-999'],
      ['9007199254740992', '9007199254740993'], ['-0', '0'], ['0xffn', '255n'], ['1n', "'1'"],
      ['true', 'false'], ["'\\uD800'", "'\\uD801'"], ["'\\uD800'", "'�'"], ["'\\x61'", "'a'"],
      ['/x/ig', '/x/gi'], ['/x/i', '/y/i'], ['tag`\\xZ`', 'tag`\\xY`'], ['`a  b`', '`a b`'],
      ['[,,]', '[null,]'], ['f()', 'f(undefined)'], ['a?.b', 'a.b'], ['new Foo()', 'new Foo'],
      ['{start: 1, end: 2, raw: 3}', '{start: 2, end: 1, raw: 4}'],
    ]
    const files = side => Object.fromEntries(pairs.map((pair, i) =>
      [i + '.test.ts', it('expect(AIRKEY).not.toBe(' + pair[side] + ')')]))
    const r = await repo(t, files(0))
    await r.commit(files(1))
    const out = await r.run(1, [/Changed or removed/])
    assert.deepEqual(pairs.filter((_, i) => !out.includes('Test-change: ' + i + '.test.ts —')), [])
    for (const n of ['1e400', '1e999']) assert.ok(out.includes('was: expect(AIRKEY).not.toBe(null) → now: expect(AIRKEY).not.toBe(' + n + ')'))
  })
  for (const [fault, source, code] of [['cannot start', 'const TRIAL = {', 1], ['missing', null, 1],
    ['silent success', '', 2], ['silent failure', 'process.exit(7)', 7]]) {
    test('workflow warns when the guard gives no report: ' + fault, async t => {
      const r = await repo(t, source === null ? {} : { [guard]: source })
      const result = await step(t, r, report, code, /::warning::Test guard could not start/)
      assert.match(result.summary, /Test guard could not start/)
    })
  }
  test('workflow warns on failed self-tests and stays quiet on success', async t => {
    const r = await repo(t, {})
    for (const source of [null, 'const bad = {', "import test from 'node:test'; test('fails', () => { throw Error('oops') })"]) {
      if (source !== null) r.write({ [self]: source })
      const result = await step(t, r, 'Test the test guard', 1, /::warning::.*own tests failed/)
      assert.match(result.summary, /own tests failed.*Do not rely/)
    }
    r.write({ [self]: "import test from 'node:test'; test('passes', () => {})" })
    const result = await step(t, r, 'Test the test guard', 0)
    assert.equal(result.summary, '')
  })
  test('workflow passes through a flag, a clean comparison and a comparison error', async t => {
    const r = await repo(t, { [guard]: 'import ' + JSON.stringify(pathToFileURL(script).href), [file]: it() })
    await r.commit(revised)
    const flagged = await step(t, r, report, 1, /::warning::Test changes flagged/)
    assert.match(flagged.out, /^Test guard — 1 flag in 1 file/m)
    assert.match(flagged.summary, /Changed or removed.*42.*41/)
    await r.commit(it())
    const clean = await step(t, r, report, 0)
    assert.match(clean.out, /^Test guard — 0 flags/m)
    assert.match(clean.summary, /Test guard — 0 flags/)
    await r.commit('it(')
    const error = await step(t, r, report, 2, /::warning::Test guard could not check/)
    assert.match(error.summary, /could not check.*parse/i)
  })

  test('an options object cannot replace a title and skip the test', async t => {
    const before =
      "import test from 'node:test'\n" +
      "import assert from 'node:assert/strict'\n" +
      "test('counts', () => { assert.equal(score, 42) })"
    const after = before.replace("'counts'", '{ skip: true }')
    const r = await repo(t, { [nodeCase]: before })
    await r.commit({ [nodeCase]: after })
    await r.run(1, [
      /Changed or removed/,
      /skip: true/,
      /Test-change: raptor-port\/scripts\/example.test.mjs/
    ])
  })

  test('a reason stays with the test that lost the assertion', async t => {
    const source = (invalid, duplicate) => `
      it('refuses a name with no letter or number', () => {
        expect(addStore('///')).toBe('A store needs a letter or a number in its name')
        ${invalid}
      })
      it('refuses a duplicate key', () => {
        expect(addStore('NAV')).toBe('NAV is already on the list')
        ${duplicate}
      })`
    const length = 'expect(STORE_CFG.length).toBe(6)'
    const r = await repo(t, source(length, length))

    await r.commit(source('', length),
      'invalid name\n\nTest-change: ' + file +
      ' — The invalid name now has separate coverage')
    await r.run(0, [
      /1 flag\b/, /invalid name now has separate coverage/,
      ...inventory([6,5])
    ])

    await r.commit(source(length, ''))
    await r.run(1, [
      /Needs a reason.*duplicate key/,
      /Test-change: src\/example.test.ts/
    ])
  })

  test('a reason for returning after checks cannot excuse returning before them', async t => {
    const checks = check + ';\nexpect(saved).toBe(true)'
    const r = await repo(t, it(checks))

    await r.commit(it(checks + ';\nreturn'),
      'finish\n\nTest-change: ' + file +
      ' — Explicit return after both checks')
    await r.run(0, [
      /1 flag\b/, /Explicit return after both checks/,
      ...inventory([3,4])
    ])

    await r.commit(it('return;\n' + checks))
    await r.run(1, [
      /Needs a reason.*Added return/,
      /Test-change: src\/example.test.ts/
    ])
  })

  test('an earlier similar test cannot hide a skip in the existing test', async t => {
    const assertion =
      "await expect(page.locator('#save')).toBeVisible()"
    const existing = extra =>
      "test('existing', async ({ page }) => { " +
      extra + assertion + " })"
    const added =
      "test('another screen', async ({ page }) => { " +
      "await page.goto('/another'); " + assertion + " })\n"
    const r = await repo(t, { [spec]: existing('') })

    await r.commit({
      [spec]: added + existing("test.skip(isPhone(), 'desktop only'); ")
    })
    await r.run(1, [
      /Added.*skip.*existing/i,
      /Test-change: raptor-port\/e2e\/example.spec.ts/
    ])
  })

  test('a newly inserted test owns its own skip', async t => {
    const existing =
      "test('existing', async ({ page }) => { " +
      "await expect(page.locator('#save')).toBeVisible() })"
    const added =
      "test('another screen', async ({ page }) => { " +
      "test.skip(isPhone(), 'desktop only'); " +
      "await expect(page.locator('#save')).toBeVisible() })\n"
    const r = await repo(t, { [spec]: existing })

    await r.commit({ [spec]: added + existing })
    await r.run(0, [/0 flags/, ...inventory([2,5])])
  })

  example('a runtime side-effect import cannot become type-only',
    "import './escape'\n" + it(),
    "import type {} from './escape'\n" + it(),
    /Import changed or removed/,
    /escape/)

  test('a valid comparison cannot certify a truncated trial history', async t => {
    const r = await repo(t, { [guard]: '', [file]: it() })

    await r.commit(it('expect(score).toBe(43)'))
    await r.commit(it('expect(score).toBe(44)'))
    await r.commit({ 'notes.md': 'notes only' })

    const clone = join(r.dir, 'short-history')
    await r.git('clone', '-q', '--depth=2',
      pathToFileURL(r.dir).href, clone)

    const out = await r.run(0, [
      /0 flags/, ...inventory([0,0], 0, 0), /Trial count unknown.*(shallow|cut short)/i
    ], ['--base', 'HEAD^1'], {
      TESTGUARD_TODAY: '2026-12-26'
    }, clone)

    assert.doesNotMatch(out, /Trial: \d/)
  })

  test('the report preserves a changed space in the expected answer', async t => {
    const before =
      "expect(intimeFold('0800  0900')).toBe('08:00  09:00')"
    const after =
      "expect(intimeFold('0800  0900')).toBe('08:00 09:00')"
    const r = await repo(t, before)
    await r.commit(after)
    const out = await r.run(1, [/1 flag\b/, /Changed or removed/])

    assert.ok(out.includes("toBe('08:00  09:00')"), out)
    assert.ok(out.includes("toBe('08:00 09:00')"), out)
  })

  test('a Node options object cannot replace a title and skip the test',
    async t => {
      const before = `
        import test from 'node:test'
        test('nothing new on the page: no problem', () => {
          assert.deepEqual(run(PAGE), [])
        })`
      const after = before.replace(
        "'nothing new on the page: no problem'",
        '{ skip: true }'
      )
      const r = await repo(t, { [nodeCase]: before })
      await r.commit({ [nodeCase]: after })
      await r.run(1, [
        /Changed or removed/,
        /skip:\s*true/,
        /Test-change: raptor-port\/scripts\/example.test.mjs/,
        ...inventory([3,3])
      ])
    })

  test('a reason cannot follow the same skip into another test',
    async t => {
      const skip =
        "test.skip(!isPhone(), 'the overlay is a phone-only creature')"
      const source = (a, b) => `
        test('first', async ({ page }) => {
          ${a}
          await expect(first).toBeVisible()
        })
        test('second', async ({ page }) => {
          ${b}
          await expect(second).toBeVisible()
        })`
      const r = await repo(t, { [spec]: source('', '') })

      await r.commit(
        { [spec]: source(skip, '') },
        'first\n\nTest-change: ' + spec +
        ' — The first overlay is phone only'
      )
      await r.run(0, [
        /Covered.*first/,
        /The first overlay is phone only/,
        ...inventory([4,5])
      ])

      await r.commit({ [spec]: source('', skip) })
      const out = await r.run(1, [
        /Needs a reason.*second/,
        /Test-change: raptor-port\/e2e\/example.spec.ts/,
        ...inventory([4,5])
      ])
      assert.doesNotMatch(out, /Covered.*second/)
    })

  editCase('a TypeScript non-null assertion cannot hide a direct skip',
    spec,
    "test('counts', () => { expect(score).toBe(42) })",
    "test('counts', () => { test.skip!(true, 'temporarily unavailable'); expect(score).toBe(42) })",
    1,
    [/Added.*skip/, /temporarily unavailable/, /Test-change:/,
     ...inventory([2,3])])

  test('a local skip helper includes its default arguments', async t => {
    const helper =
      "function desktopOnly(unused = test.skip(isPhone(), 'desktop only')) {}\n"
    const before =
      helper + "test('counts', () => { expect(score).toBe(42) })"
    const after =
      helper + "test('counts', () => { desktopOnly(); expect(score).toBe(42) })"

    const r = await repo(t, { [spec]: before })
    await r.commit({ [spec]: after })
    await r.run(1, [
      /Added.*desktopOnly/,
      /counts/,
      /Test-change:/,
      ...inventory([3,4])
    ])
  })

  example('a new test with a skip cannot displace an intact older test',
    "test('existing', () => { expect(score).toBe(42) })",
    "test('new phone case', () => { test.skip(!isPhone(), 'phone only'); expect(score).toBe(42) })\n" +
    "test('existing', () => { expect(score).toBe(42) })",
    [2,5])

  test('a readable comparison cannot turn missing live history into zero',
    async t => {
      const r = await repo(t)
      await r.commit({ 'raptor-port/scripts/test-guard.mjs': '' })
      await r.commit(it('expect(score).toBe(43)'))

      const out = await r.run(1, [
        /Changed or removed/,
        ...inventory([2,2])
      ], ['--base', 'HEAD^'], {})

      assert.doesNotMatch(out, /Trial: \d/)
      assert.match(out, /Trial count unknown/i)
    })

  test('a shallow copy cannot manufacture a later trial start',
    async t => {
      const r = await repo(t)
      await r.commit({ 'raptor-port/scripts/test-guard.mjs': '' })

      for (let i = 1; i <= 10; i++)
        await r.commit(it('expect(score).toBe(' + i + ')'))

      await r.git('update-ref', 'refs/remotes/origin/main', 'HEAD')
      await r.run(1, [
        /Trial: 10 of 10 changes/,
        /trial is over/i,
        ...inventory([2,2])
      ], ['--base', 'HEAD^'], { TESTGUARD_TODAY: '2026-12-26' })

      const clone = join(r.dir, 'short-history')
      await r.git('clone', '-q', '--depth=2',
        pathToFileURL(r.dir).href, clone)

      const out = await r.run(1, [
        /Changed or removed/,
        ...inventory([2,2])
      ], ['--base', 'HEAD^'],
         { TESTGUARD_TODAY: '2026-12-26' }, clone)

      assert.doesNotMatch(out, /Trial: \d/)
      assert.match(out, /Trial count unknown/i)
    })

  example('an expected double space remains visible in the report',
    "expect(intimeFold('0800  0900')).toBe('08:00  09:00')",
    "expect(intimeFold('0800  0900')).toBe('08:00 09:00')",
    /Changed or removed/,
    /was: .*toBe\('08:00  09:00'\)/,
    /now: .*toBe\('08:00 09:00'\)/)

  // Reader 1
  const skipHelper =
    "const desktopOnly = () => test.skip(isPhone(), 'mouse drag-select / desktop-only path')\n"

  editCase('1 skip through an existing helper', spec,
    skipHelper + "test('approval', async () => { expect(saved).toBe(true) })",
    skipHelper + "test('approval', async () => { desktopOnly(); expect(saved).toBe(true) })",
    1, [/Test-change:/, /Added desktopOnly.*approval/])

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
    permissions("role === 'pending'"),
    1, [/Test-change:/, /Changed or removed.*continue.*pending/])

  editCase('2b new break before an assertion', unit,
    it('for (const row of rows) { expect(row.ok).toBe(true) }'),
    it('for (const row of rows) { if (stop) break; expect(row.ok).toBe(true) }'),
    1, [/Test-change:/, /Added break.*stop/])

  const accounts = second => `
    test('accounts', () => {
      const refused = shape => assert.match(checkAuth(shape).why, /refused/)
      refused({ active: false })
      ${second}
    })`

  editCase('3 lost direct helper call', nodeCase,
    accounts('refused({ signedIn: false })'),
    accounts(''),
    1, [/Test-change:/, /Changed or removed.*signedIn.*nothing/])

  editCase('3b conditional second helper call', nodeCase,
    accounts('refused({ signedIn: false })'),
    accounts('if (ready) refused({ signedIn: false })'),
    1, [/Test-change:/, /Changed or removed.*signedIn.*ready/])

  editCase('4 guard loses its expected output', self,
    "test('suffixes', async t => { await r.run(1, [/8 flags/]) })",
    "test('suffixes', async t => { await r.run(1) })",
    1, [/Test-change:/, /Changed or removed.*8 flags/])

  editCase('4b guard weakens its expected matcher', self,
    "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)",
    "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed/i)",
    1, [/Test-change:/, /Changed or removed.*not\.toEqual.*changed/])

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
     if (!ok) failed++`,
    1, [/Test-change:/, /Changed or removed.*D9 is GONE/])

  editCase('7b drawing self-test loses its answer comparison',
    'raptor-port/scripts/drawcheck/selftest.mjs',
    `const ok = want.length === got.length && want.every(w => got.includes(w))
     if (!ok) bad++`,
    `const ok = want.length === got.length
     if (!ok) bad++`,
    1, [/Test-change:/, /Changed or removed.*want\.every/])

  editCase('7c smoke runner stops counting failures',
    'raptor-port/scripts/tracker/smoke.mjs',
    `let pass = 0, fail = 0
     const ok = (name, cond) => { cond ? pass++ : fail++ }
     ok('saved', saved)`,
    `let pass = 0, fail = 0
     const ok = (name, cond) => { pass++ }
     ok('saved', saved)`,
    1, [/Test-change:/, /Changed or removed.*fail\+\+/])

  editCase('8 missing browser await', spec,
    "test('sheet', async () => { await expect(sheet).toBeVisible() })",
    "test('sheet', async () => { expect(sheet).toBeVisible() })",
    1, [/Test-change:/, /Changed or removed.*await.*sheet/])

  editCase('8b missing node await', nodeCase,
    "test('refusal', async () => { await assert.rejects(open(), /refused/) })",
    "test('refusal', async () => { assert.rejects(open(), /refused/) })",
    1, [/Test-change:/, /Changed or removed.*await.*rejects/])

  editCase('9 slow modifier', spec,
    "test('figures', async () => { await readFigures() })",
    "test('figures', async () => { test.slow(); await readFigures() })",
    1, [/Test-change:/, /Added \.slow.*figures/])

  editCase('9b raised shared browser timeout',
    'raptor-port/e2e/app.ts',
    `export async function openTracker(page) {
       await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })
     }`,
    `export async function openTracker(page) {
       await page.waitForSelector('#flowSvg .ball', { timeout: 60000 })
     }`,
    1, [/Test-change:/, /Changed or removed.*20000.*60000/])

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

  test('independent refusals in one comparison', async t => {
    const paths = refusals.map(({ path }, i) => 'case-' + i + '/' + path)
    const files = side => Object.fromEntries(paths.map((path, i) => [path, refusals[i][side]]))
    const r = await repo(t, files('before'))
    await r.commit(files('after'))
    const lines = (await r.run(1, [/Test-change:/])).split('\n')
    const flags = new Map(paths.map(path => [path, []]))
    let current
    for (const line of lines) {
      if (!line.startsWith('  ')) current = flags.get(line)
      else current?.push(line)
    }
    for (const [i, { name, patterns }] of refusals.entries()) await t.test(name, () => {
      const path = paths[i], why = 'Test-change: ' + path + ' — <reason>'
      assert.ok(lines.includes(why), path)
      const own = flags.get(path)
      assert.ok(own.length, path)
      for (const pattern of patterns) assert.match([path, ...own, why].join('\n'), pattern)
      ran.add(name)
    })
  })
})
