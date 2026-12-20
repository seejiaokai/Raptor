// D4300. Exercise the public command, including Git's own trailer parser and object store.
import { after, suite, test } from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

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
  async function run(status, patterns = [], args = [], vars = { TESTGUARD_BASE: base }, cwd = dir) {
    const r = await execute(process.execPath, [script, ...args], {
      cwd, env: { ...env, ...vars }, encoding: 'utf8', timeout: 30000,
    }).catch(error => {
      // Only an actual exit status can be an expected guard refusal.
      if (error.killed || !Number.isInteger(error.code)) throw error
      return error
    })
    const out = r.stdout + r.stderr
    assert.equal(r.code ?? 0, status, out)
    assert.match(out, /test guard/i)
    for (const pattern of patterns) assert.match(out, pattern)
    ran.add(t.name)
    return out
  }
  return { dir, git, write, commit, base, run }
}

// Each side gives the number of files read, test declarations and effective checks.
function inventory(base, head) {
  const line = (side, [files, tests, checks]) =>
    new RegExp('^' + side + ': ' + files + ' test files?, ' + tests + ' tests?, ' + checks + ' checks?$', 'im')
  return [/0 flags/i, line('Base', base), line('Head', head)]
}

function example(name, before, after, ...patterns) {
  test(name, async t => {
    const r = await repo(t, before)
    await r.commit(after)
    assert.ok(patterns.length, 'Give the expected flags or both inventories')
    if (Array.isArray(patterns[0])) await r.run(0, inventory(...patterns))
    else await r.run(1, patterns)
  })
}

// Each case keeps its own repository. Count only cases that actually ran the
// command and checked its answer, independently of the runner's registration count.
after(() => assert.equal(ran.size, 212, 'Every guard case must run'))

suite('Test guard', { concurrency: 4 }, () => {
  example('lost copy', it(check + '; ' + check), it(), /1 flag\b/i, /removed.*counts.*expect\(score\)/i)
  example('changed answer', it(), it('expect(score).toBe(43)'), /changed.*counts.*toBe\(42\).*→.*toBe\(43\)/i)
  example('changed answer beside a deleted test that once gave that answer',
    it('expect(open()).toBe(false)', 'refuses') + '\n' + it('expect(open()).toBe(true)', 'other'),
    it('expect(open()).toBe(true)', 'refuses'), /changed.*refuses.*false.*→.*true/i, /test removed.*other/i)
  example('swapping checks between tests preserves both',
    it(check, 'one') + '\n' + it('expect(score).toBe(43)', 'two'),
    it('expect(score).toBe(43)', 'one') + '\n' + it(check, 'two'), [1,2,2], [1,2,2])
  example('subject changes in the same test as an addition', it(), it('expect(total).toBe(42); assert.ok(extra)'), /removed.*score.*total/i)
  example('conditional helper called inside skipped test', it(),
    'function verify(){' + check + '}\n' + it('') + "\nit.skip('other',()=>verify())", /conditional|removed/i)
  example('a second check moved into the first test', it(check, 'one') + '\n' + it('assert.ok(x)', 'two'),
    it(check + '; assert.ok(x)', 'one') + '\n' + it('', 'two'), [1,2,2], [1,2,2])
  example('multiple timeouts reordered', it('wait({timeout: 100}); wait({timeout: 200})'),
    it('wait({timeout: 200}); wait({timeout: 100})'), [1,1,0], [1,1,0])
  example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)
  example('new subject', it(), it('expect(total).toBe(42)'), /removed.*score.*→.*total/i)
  example('soft poll async and custom matchers',
    it('expect.soft(a).resolves.toWork(1); expect.poll(read).not.toBe(2); expect(b).rejects.toThrow()'),
    it('expect.soft(a).resolves.toWork(2); expect.poll(read).toBe(2); expect(b).resolves.toThrow()'),
    /3 flags/, /changed.*soft/, /changed.*poll/, /changed.*rejects/)
  example('assert and helper arguments', it('assert(x); assert.equal(a, "yes"); assertRow(x, 2); expectRow(y, 2)'),
    it('assert(x); assert.equal(a, "no"); assertRow(x, 3); expectRow(y, 3)'), /3 flags/, /changed.*assert.equal/, /changed.*expectRow/)
  example('helper implementation in support', { 'test-support/s.ts': 'export function expectDay(v) { if (!v) throw Error() }' },
    { 'test-support/s.ts': 'export function expectDay(v) {}' }, /changed.*expectDay/i)
  example('check moved into a called helper', it(), 'function verify(){' + check + '}\n' + it('verify()'), [1,1,1], [1,1,1])
  example('uncalled helper cannot rescue a check', it(), 'const verify = () => {' + check + '};' + it(''), /conditional|removed/i)
  example('nested describe skip', "describe('outer',()=>{describe('inner',()=>{" + it() + '})})',
    "describe.skip('outer',()=>{describe('inner',()=>{" + it() + '})})', /switched off.*outer.*inner.*counts.*describe.skip/i)
  for (const modifier of ['skip','todo','fixme','fails','skipIf(flag)','runIf(flag)']) {
    example('disabled ' + modifier, it(), it().replace('it(', 'it.' + modifier + '('), /switched off.*counts/i)
  }
  example('todo without body', it(), "it.todo('counts')", /switched off.*counts/i)
  example('Playwright conditional skip', it(), it('test.skip(!ready); ' + check), /switched off.*test.skip/i)
  example('it.each', "it.each([1,2])('row %i', x=>expect(x).toBe(1))",
    "it.each([1,2])('row %i', x=>expect(x).toBe(2))", /changed.*row %i.*toBe\(2\)/i)
  for (const [name, body] of Object.entries({
    if: 'if (started) ' + check, ternary: 'started ? ' + check + ' : 0',
    and: 'started && ' + check, or: 'started || ' + check, fallback: 'started ?? ' + check,
    switch: 'switch (kind) { case 1: ' + check + '; break }',
    catch: 'try { go() } catch { ' + check + ' }', callback: 'rows.forEach(() => ' + check + ')',
    loop: 'for (const row of rows) ' + check, return: 'if (!ready) return; ' + check,
    nestedReturn: 'if (a) { if (b) return } ' + check,
  })) example('conditional ' + name, it(), it(body), /conditional.*counts.*score.*→.*score/i)
  example('condition changed in place', it('if (a) ' + check), it('if (b) ' + check), /conditional/i)
  example('conditional copy added', it(), it('if (a) ' + check + '; ' + check), [1,1,1], [1,1,2])
  example('stronger, no condition', it('if (a) ' + check), it(), [1,1,1], [1,1,1])
  example('adding a loop case', it('for (const x of [1]) ' + check), it('for (const x of [1,2]) ' + check), [1,1,1], [1,1,1])
  example('literal loop cannot be empty', it(), it('for (const x of [1]) ' + check), [1,1,1], [1,1,1])
  example('a list can become empty', it('for (const x of [1]) ' + check), it('for (const x of rows) ' + check), /conditional.*rows/i)
  example('a spread alone can be empty', it(), it('for (const x of [...rows]) ' + check), /conditional.*rows/i)
  example('a callback argument cannot hide a skip in a suite', "describe('suite',()=>{" + it() + '})',
    "describe('suite',()=>{test.skip(({ready}) => !ready, 'needs data');" + it() + '})', /switched off.*counts/i)
  example('skip via test options', it(), "it('counts', {skip:true}, ()=>{" + check + '})', /switched off.*counts/i)
  example('an ordinary test data field is not a skip', it(), it('const options = { skip: true }; ' + check), [1,1,1], [1,1,1])
  example('raised positional timeout before callback', "it('counts',10,()=>{" + check + '})', "it('counts',20,()=>{" + check + '})', /timeout.*10.*20/i)
  example('removed test', it('exercise()') + '\n' + it(check, 'kept'), it(check, 'kept'), /test removed.*counts/i)
  example('deleted file', it(), { [file]: null }, /file deleted/i, /Test-change: src\/example.test.ts —/)
  example('file renamed and weakened', it(), { [file]: null, 'other.spec.js': it('expect(score).toBe(0)') },
    /changed.*toBe\(0\)/i, /Test-change: src\/example.test.ts —/)
  example('raised test timeout', it().replace('})', '}, 1000)'), it().replace('})', '}, 2000)'), /timeout.*1000.*→.*2000/i)
  for (const key of ['timeout','retry','retries']) {
    const timed = n => "test('counts', {" + key + ': ' + n + '}, () => {' + check + '})'
    example('raised ' + key, timed(1), timed(2), new RegExp(key + '.*1.*→.*2', 'i'))
    example('added ' + key, it(), timed(2), new RegExp(key + '.*2', 'i'))
    example('reduced ' + key, timed(2), timed(1), [1,1,1], [1,1,1])
  }
  example('inline timeout option', it('wait({timeout: 500})'), it('wait({timeout: 900})'), /timeout.*500.*900/i)
  example('setTimeout raised', it('test.setTimeout(500)'), it('test.setTimeout(800)'), /timeout.*500.*800/i)
  example('new files and stored evidence', { 'raptor-port/docs/copy.test.js': it() },
    { 'raptor-port/docs/copy.test.js': 'invalid !', 'added.test.ts': it('test.skip(flag)') }, [0,0,0], [1,1,0])
  example('added tests', it(), it() + '\n' + it('test.skip(flag)', 'new'), [1,1,1], [1,2,1])
  example('added check', it(), it('assert.ok(x); ' + check), [1,1,1], [1,1,2])
  example('unchanged renamed file', it(), { [file]: null, 'new name.spec.mts': it() }, [1,1,1], [1,1,1])
  example('test moves from TS to JS', it(), { [file]: null, 'same.spec.js': it() }, [1,1,1], [1,1,1])
  example('file and test renamed together', it(), { [file]: null, 'new.spec.js': it(check, 'new') }, [1,1,1], [1,1,1])
  example('nested test.describe skip', "test.describe('d',()=>{" + it() + '})',
    "test.describe.skip('d',()=>{" + it() + '})', /switched off.*test.describe.skip/i)
  example('new retry in describe', "describe('d',()=>{" + it() + '})',
    "describe('d',{retry: 2},()=>{" + it() + '})', /retry.*d.*2/i)
  example('chain losing .not', it('expect(x).not.toEqual(1)'), it('expect(x).toEqual(1)'), /changed.*not/i)
  example('callback invoked via condition', it(), 'function verify(){' + check + '}\n' + it('if (ok) verify()'), /conditional.*ok/i)
  example('new check in helper', 'function expectRow() {' + check + '}', 'function expectRow() {assert.ok(x);' + check + '}', [1,0,1], [1,0,2])
  example('format only in conditional', it('if (x) ' + check), it('if ( x /* y */ ) { ' + check + '; }'), [1,1,1], [1,1,1])
  example('unnamed test with changed matcher still kept', it(), it('expect(score).toBe(0)', 'new'), /1 flag\b.*needed/, /changed.*counts/i)
  example('disabled test moved into otherwise unchanged file', it(), { [file]: null, 'new.spec.ts': it().replace('it(', 'it.skip(') }, /switched off/i)
  example('added timed test does not change existing limits', it(), it() + "\ntest('new', { timeout: 5000 }, () => {})", [1,1,1], [1,2,1])
  example('added check with its own wait', it(), it(check + '; expect(y).toBeVisible({timeout: 4000})'), [1,1,1], [1,1,2])
  example('a new helper used by a new test has its own limit', it(),
    it() + "\nfunction prep(){ test.setTimeout(10000) }\n" + it('prep()', 'added'), [1,1,1], [1,2,1])
  example('a helper limit raised', 'function prep(){test.setTimeout(10)}\n' + it('prep()'),
    'function prep(){test.setTimeout(20)}\n' + it('prep()'), /timeout.*10.*20/i)
  example('unchanged check under the same callback', it('rows.map(x => ' + check + ')'), it('rows.map(x => { ' + check + ' })'), [1,1,1], [1,1,1])
  example('helper with an extra check and unchanged call', 'function expectFoo(a) {assert(a)}\n' + it('expectFoo(x)'),
    'function expectFoo(a) {assert(a); assert.ok(a.ready)}\n' + it('expectFoo(x)'), [1,1,1], [1,1,2])
  example('switch from an unconditional helper call to a conditional one',
    'function verify(){' + check + '}\n' + it('verify()'), 'function verify(){' + check + '}\n' + it('if (go) verify()'), /conditional.*go/i)
  example('no changes when a title and check message both change',
    it('expect(score,"old").toBe(42)'), it('expect(score,"new").toBe(42)', 'new'), [1,1,1], [1,1,1])
  example('blank test cannot hide behind the same check in a skipped suite',
    it(), it('') + "\ndescribe.skip('skipped',() => {" + it(check,'elsewhere') + "})", /conditional|removed/i)
  example('new test and its retry inside new suite', it(), it() + "\ndescribe('suite',{retry:1},()=>{" + it(check,'new') + '})', [1,1,1], [1,2,2])
  example('changed expect.poll message', it("expect.poll(load,{message:'old'}).toBe(1)"),
    it("expect.poll(load,{message:'new'}).toBe(1)"), [1,1,1], [1,1,1])
  example('poll timeout raised', it('expect.poll(load,{timeout:10}).toBe(1)'),
    it('expect.poll(load,{timeout:20}).toBe(1)'), /timeout.*10.*20/i)
  example('a skip on the suite including existing tests', it(), 'test.skip(isWin);' + it(), /switched off.*isWin/i)
  example('removed check still counted beside new test skip', it(), it('') + "\nit.skip('other',()=>" + check + ')', /conditional|removed/i)
  example('move test across files', it() + '\n' + it('go()', 'keep'), { [file]: it('go()', 'keep'), 'new.spec.ts': it() }, [1,2,1], [2,2,1])
  example('move check across files', it(), { [file]: it(''), 'new.spec.ts': it(check, 'moved') }, [1,1,1], [2,2,1])
  example('move under a condition', it(), { [file]: it(''), 'new.spec.ts': it('if (ok) ' + check, 'moved') }, /conditional/i)
  example('format comments quotes CRLF and messages',
    it("expect(x,'why').toBe('yes'); assert.equal(a,2,'msg'); assert.ok(v, 'old')"),
    it('/* expect(false) */\r\n expect( x , msg ).toBe("yes");\r\n assert.equal(a, 2);assert.ok(v, newMsg);'), [1,1,3], [1,1,3])
  example('reorder tests', it() + '\n' + it('go()', 'two'), it('go()', 'two') + '\n' + it(), [1,2,1], [1,2,1])
  example('title only', it(), it(check, 'renamed'), [1,1,1], [1,1,1])
  example('standalone runners', {
    'raptor-port/scripts/tracker/smoke.mjs': "ok('tracker', x)",
    'raptor-port/reference/tfin.js': "L('legacy', x)",
    'raptor-port/scripts/docsize-selftest.mjs': "scenario('doc', true, c => c.edit())",
  }, {
    'raptor-port/scripts/tracker/smoke.mjs': "ok('tracker', true)",
    'raptor-port/reference/tfin.js': "L('legacy', true)",
    'raptor-port/scripts/docsize-selftest.mjs': "scenario('doc', false, c => c.edit())",
  }, /tracker.*true/, /legacy.*true/, /doc.*false/)
  example('other runner checks', {
    'raptor-port/scripts/drawcheck/selftest.mjs': "const cases=[{name:'draw', want:['height']}]",
    'raptor-port/scripts/docsize-selftest.mjs': "const cases=[()=>['case',get(),true]]",
    'raptor-port/scripts/secrets-scan-selftest.mjs': "if (x) fails.push('lost')",
    'raptor-port/probes/adapted/wrap-async.cjs': "T('probe', got, 'yes')",
  }, {
    'raptor-port/scripts/drawcheck/selftest.mjs': "const cases=[{name:'draw', want:[]}]",
    'raptor-port/scripts/docsize-selftest.mjs': "const cases=[()=>['case',get(),false]]",
    'raptor-port/scripts/secrets-scan-selftest.mjs': "if (x && ready) fails.push('lost')",
    'raptor-port/probes/adapted/wrap-async.cjs': "T('probe', got, 'no')",
  }, /changed.*height/i, /changed.*get.*false/i, /conditional.*ready/i, /changed.*probe/i)
  example('helper implementation in testkit', { 'src/a-testkit.ts': 'export const assertDay = x => check(x)' },
    { 'src/a-testkit.ts': 'export const assertDay = x => true' }, /changed.*assertDay/i)
  example('changing only spaces around skip', it('test.skip(x);' + check), it('test.skip( x );' + check), [1,1,1], [1,1,1])
  example('empty list in it.each', "it.each([1])('row', x=>expect(x).toBe(1))",
    "it.each([])('row', x=>expect(x).toBe(1))", /conditional.*row/i)
  example('title change and added check', it(), it(check + '; assert.ok(extra)', 'new'), [1,1,1], [1,1,2])
  example('test moved to support no longer runs', it(), { [file]: null, 'test-support/s.ts': it() }, /test removed/i)
  example('test level fixme condition', it(), it('test.fixme(enabled);' + check), /switched off.*fixme/i)
  example('named callback newly conditional', it(), it('rows.forEach(function handle() {' + check + '})'), /conditional/i)
  example('regexp changed', it('expect(word).toMatch(/posts/)'), it('expect(word).toMatch(/post(s|ed)/)'), /changed.*posts/i)
  example('helper named after assertion does not drop expected value', it('expectRow(v, "old")'), it('expectRow(v, "new")'), /changed.*old.*new/i)
  example('same assertion moved to another test, behind return', it(), it('') + '\n' + it('if (!ok) return; ' + check, 'new'), /conditional.*return/i)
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
    for (const ref of ['missing', '0'.repeat(40), '']) await r.run(2, [/base/i], [], { TESTGUARD_BASE: ref })
    await r.run(2, [/head/i], ['--head', 'missing'])
  })
  test('default base, net change and explicit head', async t => {
    const r = await repo(t)
    await r.git('update-ref', 'refs/remotes/origin/main', r.base)
    await r.commit(it(''))
    await r.run(1, [/removed/i], [], {})
    await r.commit(it())
    await r.run(0, inventory([0,0,0], [0,0,0]))
    await r.run(1, [/removed/i], ['--base', 'origin/main', '--head', 'HEAD^'], { TESTGUARD_BASE: 'missing' })
  })
  test('staged and unstaged work', async t => {
    const r = await repo(t)
    await r.commit({}) // A real commit with no test edits, before the working change.
    r.write(it(''))
    await r.run(0, inventory([0,0,0], [0,0,0]))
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
    await r.run(0, [/2 flags/, /includes weekends/, /assert.ok/], [], { TESTGUARD_BASE: r.base, GITHUB_STEP_SUMMARY: summary })
    assert.match(readFileSync(summary, 'utf8'), /includes weekends/)
  })
  test('unused trailer is a note', async t => {
    const r = await repo(t)
    await r.commit({}, 'reason\n\n' + trailer)
    await r.run(0, [/note/i, /includes weekends/])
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
    await r.run(0, [/includes weekends/, /Another reason/])
  })
  test('quotes and workflow commands are printed safely', async t => {
    const r = await repo(t, it(check, '"::error::boom"'))
    await r.commit(it('', '"::error::boom"'), 'edit\n\n' + trailer + ' ::warning::hi ##[error]oops')
    const out = await r.run(0, [/boom/, /includes weekends/])
    assert.doesNotMatch(out, /::|##\[/)
  })

  test('reason scope: another check in the file still needs a reason', async t => {
    const r = await repo(t, it(check + '; assert.ok(value)'))
    await r.commit(it('expect(score).toBe(41); assert.ok(value)'), 'edit\n\n' + trailer)
    await r.commit(it('expect( score /* note */ ).toBe(41)') + '\n' + it('go()', 'neighbour'))
    const summary = join(r.dir, 'summary')
    const out = await r.run(1, [/2 flags/, /Covered.*Check changed.*41/, /Needs a reason.*Check removed.*value/,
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
    assert.equal(out.match(/Covered.*Check removed/g)?.length, 1)
    assert.equal(out.match(/Needs a reason.*Check removed/g)?.length, 1)
  })
  test('reason scope: reasons for different changes add up', async t => {
    const r = await repo(t, it(check + '; assert.ok(value)'))
    await r.commit(it(check), 'edit\n\n' + trailer)
    await r.commit(it('assert.ok(value)'), 'other\n\nTest-change: ' + file + ' - The score no longer matters')
    await r.commit(it(''))
    await r.run(0, [/2 flags/, /includes weekends/, /score no longer matters/])
  })
  test('reason scope: same assertion removed from another test', async t => {
    const both = (a, b) => it(a, 'one') + '\n' + it(b, 'two')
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
    await r.run(0, [/1 flag\b/, /includes weekends/], ['--base', 'main'])
  })
  for (const sameCheck of [false, true]) test('reason scope: main later changes ' + (sameCheck ? 'the old answer' : 'another file'), async t => {
    const r = await repo(t)
    await r.git('switch', '-qc', 'topic')
    await r.commit(it('expect(score).toBe(41)'), 'edit\n\n' + trailer)
    await r.git('switch', '-q', 'main')
    await r.commit(sameCheck ? it('expect(score).toBe(45)') : { 'extra.spec.ts': it() })
    await r.git('switch', '-q', 'topic')
    await r.git('merge', '-q', '--no-edit', '-X', 'ours', 'main')
    await r.run(sameCheck ? 1 : 0, [sameCheck ? /Needs a reason.*45.*41/ : /includes weekends/], ['--base', 'main'])
  })
  test('reason scope: rename and formatting keep the old path and code', async t => {
    const r = await repo(t)
    await r.commit(it("expect(score).toBe('none')"), 'edit\n\n' + trailer)
    await r.commit({ [file]: null, 'other.spec.ts': it('go()', 'next') + '\n' + it('expect(score, "why").toBe( /* note */ "none" )') })
    await r.run(0, [/1 flag\b/, /src\/example.test.ts/, /includes weekends/])
  })
  test('reason scope: switching off a different test with the same title', async t => {
    const both = it() + '\n' + it('assert.ok(value)')
    const r = await repo(t, both)
    await r.commit(both.replace('it(', 'it.skip('), 'edit\n\n' + trailer)
    await r.commit(both.replace('\nit(', '\nit.skip('))
    await r.run(1, [/Needs a reason.*switched off.*value/])
  })
  test('reason scope: the same number on a different limit', async t => {
    const r = await repo(t)
    await r.commit(it('test.setTimeout(50); ' + check), 'edit\n\n' + trailer)
    await r.commit(it('wait({ timeout: 50 }); ' + check))
    await r.run(1, [/Needs a reason.*timeout: 50/])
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

  // Reader 1
  const spec = 'raptor-port/e2e/example.spec.ts'
  const unit = 'raptor-port/src/example.test.ts'
  const nodeCase = 'raptor-port/scripts/example.test.mjs'

  function checkEdit(name, path, before, after, status = 1) {
    test(name, async t => {
      const r = await repo(t, { [path]: before })
      await r.commit({ [path]: after })
      await r.run(status, status === 1 ? [/Test-change:/] : inventory([1,0,1], [1,0,2]))
    })
  }

  const skipHelper =
    "const desktopOnly = () => test.skip(isPhone(), 'mouse drag-select / desktop-only path')\n"

  checkEdit('1 skip through an existing helper', spec,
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

  checkEdit('2 broadened continue', unit,
    permissions("role === 'pending' && t === 'access.request'"),
    permissions("role === 'pending'"))

  checkEdit('2b new break before an assertion', unit,
    it('for (const row of rows) { expect(row.ok).toBe(true) }'),
    it('for (const row of rows) { if (stop) break; expect(row.ok).toBe(true) }'))

  const accounts = second => `
    test('accounts', () => {
      const refused = shape => assert.match(checkAuth(shape).why, /refused/)
      refused({ active: false })
      ${second}
    })`

  checkEdit('3 lost direct helper call', nodeCase,
    accounts('refused({ signedIn: false })'),
    accounts(''))

  checkEdit('3b conditional second helper call', nodeCase,
    accounts('refused({ signedIn: false })'),
    accounts('if (ready) refused({ signedIn: false })'))

  const guardTests = 'raptor-port/scripts/test-guard.test.mjs'

  checkEdit('4 guard loses its expected output', guardTests,
    "test('suffixes', async t => { await r.run(1, [/8 flags/]) })",
    "test('suffixes', async t => { await r.run(1) })")

  checkEdit('4b guard weakens its expected matcher', guardTests,
    "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed.*not.toEqual/i)",
    "example('changed matcher', it(), it('expect(score).not.toEqual(42)'), /changed/i)")

  test('5 reason cannot transfer between conditional copies', async t => {
    const a = 'if (m.alc == null) expect(m.alo).toBeNull()'
    const b = 'if (face == null) expect(m.alo).toBeNull()'
    const r = await repo(t, it(a + '\n' + b))
    await r.commit(it(b),
      'remove waiting check\n\nTest-change: ' + file +
      ' — Waiting marks now use another check')
    await r.run(0, [/1 flag/, /Waiting marks/])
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
    await r.run(0, [/Undo waits/])
    await r.commit({ [spec]: buttons(3000, 9000) })
    await r.run(1, [/Needs a reason.*notifyBell/, /Test-change:/])
  })

  checkEdit('7 document self-test loses its required message',
    'raptor-port/scripts/docsize-selftest.mjs',
    `const ok = r.status !== 0 && (r.stdout + r.stderr).includes('D9 is GONE')
     if (!ok) failed++`,
    `const ok = r.status !== 0
     if (!ok) failed++`)

  checkEdit('7b drawing self-test loses its answer comparison',
    'raptor-port/scripts/drawcheck/selftest.mjs',
    `const ok = want.length === got.length && want.every(w => got.includes(w))
     if (!ok) bad++`,
    `const ok = want.length === got.length
     if (!ok) bad++`)

  checkEdit('7c smoke runner stops counting failures',
    'raptor-port/scripts/tracker/smoke.mjs',
    `let pass = 0, fail = 0
     const ok = (name, cond) => { cond ? pass++ : fail++ }
     ok('saved', saved)`,
    `let pass = 0, fail = 0
     const ok = (name, cond) => { pass++ }
     ok('saved', saved)`)

  checkEdit('8 missing browser await', spec,
    "test('sheet', async () => { await expect(sheet).toBeVisible() })",
    "test('sheet', async () => { expect(sheet).toBeVisible() })")

  checkEdit('8b missing node await', nodeCase,
    "test('refusal', async () => { await assert.rejects(open(), /refused/) })",
    "test('refusal', async () => { assert.rejects(open(), /refused/) })")

  checkEdit('9 slow modifier', spec,
    "test('figures', async () => { await readFigures() })",
    "test('figures', async () => { test.slow(); await readFigures() })")

  checkEdit('9b raised shared browser timeout',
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

  checkEdit('11 added assertion-only loop is free', spec,
    `function expectOneLine(ids) {
       for (const id of ids) expect(boxes[id]).toBeTruthy()
     }`,
    `function expectOneLine(ids) {
       for (const id of ids) expect(boxes[id]).toBeTruthy()
       for (const id of ids) expect(boxes[id].width).toBeGreaterThan(0)
     }`, 0)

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

    await r.run(1, [/switched off.*counts|conditional.*counts/i])
  })

  example('one guarded helper call beside an unconditional call',
    "function verify(x) { expect(x).toBe(42) }\n" +
    "it('first', () => { verify(a) })\n" +
    "it('second', () => { verify(b) })",

    "function verify(x) { expect(x).toBe(42) }\n" +
    "it('first', () => { if (ready) verify(a) })\n" +
    "it('second', () => { verify(b) })",

    /conditional.*first|conditional.*ready/i)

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

  example('move and rename while adding an assertion',
    it(),
    {
      [file]: null,
      'moved.spec.ts': it(check + '; assert.ok(extra)',
        'counts the weekend')
    }, [1,1,1], [1,1,2])

  example('editing only the skip explanation is harmless',
    it("test.skip(!isPhone(), 'phone only'); " + check),
    it("test.skip(!isPhone(), 'requires a touch screen'); " + check), [1,1,1], [1,1,1])

  example('editing the skip condition still needs a reason',
    it("test.skip(!isPhone(), 'phone only'); " + check),
    it("test.skip(isPhone(), 'phone only'); " + check),
    /switched off/i)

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

    await r.run(0, [
      /0 flags/i,
      /base.*1 test.*1 check/i,
      /head.*1 test.*2 checks/i
    ])
  })

  test('an empty fixture cannot prove an added check', async t => {
    const r = await repo(t, {})
    await r.commit({})

    await assert.rejects(
      r.run(0, inventory([1,1,1], [1,1,2])),
      { name: 'AssertionError' }
    )

    await r.run(0, [/0 flags/i, /base.*0 tests/i, /head.*0 tests/i])
  })

  test('a concise reason for removing a duplicate is accepted', async t => {
    const r = await repo(t, it(check + '; ' + check))

    await r.commit(it(),
      'edit\n\nTest-change: ' + file +
      ' — Removed duplicate assertion')

    await r.run(0, [/1 flag\b/i, /Removed duplicate assertion/])
  })

  // Boundaries of the same rules.
  const many = 'function verify(x){expect(x).toBe(1); assert.ok(x); assert.ok(x.ready)}\n'
  example('one lost call with three checks', many + it('verify(a); verify(b)'), many + it('verify(a)'),
    /1 flag\b/, /removed.*verify\(b\)/i)
  example('nested skip with recursion', 'function a(){b()} function b(){a(); test.skip(phone)}\n' + it(),
    'function a(){b()} function b(){a(); test.skip(phone)}\n' + it('a(); ' + check), /switched off.*phone/i)
  example('shadowed helper cannot stand in for an outer definition',
    many + it('verify(a); { const verify = x => assert.ok(x); verify(b) }'),
    many + it('{ const verify = x => assert.ok(x); verify(b) }'), /1 flag\b/, /removed.*verify\(a\)/i)
  example('a parameterized extraction preserves the assertion', it(),
    'function verify(x){expect(x).toBe(42)}\n' + it('verify(score)'), [1,1,1], [1,1,1])
  example('a helper limit reaches the new caller',
    'function prep(){test.setTimeout(9000)}\n' + it(), 'function prep(){test.setTimeout(9000)}\n' + it('prep();' + check),
    /timeout.*counts.*9000/i)
  example('switch jump guards the rest of its case', it('switch(x){case 1: ' + check + '}'),
    it('switch(x){case 1: {if (stop) break} ' + check + '}'), /conditional.*stop/i)
  example('no jump beyond its target', it(), it('for(const x of rows){if(x) continue} switch(k){case 1:break} ' + check),
    [1,1,1], [1,1,1])
  example('a return and an await wait for the same check',
    "test('sheet',async()=>{await expect(x).toBeVisible()})",
    "test('sheet',async()=>{return expect(x).toBeVisible()})", [1,1,1], [1,1,1])
  example('a returned promise dropped', "it('sheet',()=>expect(x).resolves.toBe(1))",
    "it('sheet',()=>{expect(x).resolves.toBe(1)})", /await|return/i)
  example('async helper must still be awaited', 'async function read(){await assert.rejects(go())}\n' + it('return read()'),
    'async function read(){await assert.rejects(go())}\n' + it('read()'), /await|return/i)
  example('suite slow predicate', "test.describe('d',()=>{" + it() + '})',
    "test.describe('d',()=>{test.slow(({phone})=>phone,'device');" + it() + '})', /slow.*phone/i)
  example('slow explanation alone', it("test.slow(phone,'old')"), it("test.slow(phone,'new')"), [1,1,0], [1,1,0])
  example('slow declaration', it(), "test.slow('counts',()=>{" + check + '})', /slow.*counts/i)
  example('an ordinary data timeout is free', it('save({timeout: 10})'), it('save({timeout: 20})'), [1,1,0], [1,1,0])
  example('a support data timeout is free', { 'e2e/app.ts': 'const x={timeout:10}' },
    { 'e2e/app.ts': 'const x={timeout:20}' }, [1,0,0], [1,0,0])
  example('different waits reordered', it('waitForA({timeout:1});waitForB({timeout:2})'),
    it('waitForB({timeout:2});waitForA({timeout:1})'), [1,1,0], [1,1,0])
  example('new assertion block alone', 'function expectRow(){' + check + '}',
    'function expectRow(){' + check + '; if(x){assert.ok(y)}}', [1,0,1], [1,0,2])
  example('guard exit status changed', { [guardTests]: it('r.run(1, [/lost/])') },
    { [guardTests]: it('r.run(0, [/lost/])') }, /changed.*run/i)
  example('drawing stops counting failures', { 'raptor-port/scripts/drawcheck/selftest.mjs': 'if(!ok) bad++' },
    { 'raptor-port/scripts/drawcheck/selftest.mjs': 'if(!ok) log()' }, /removed.*bad/i)
  test('one word is for the reader to judge', async t => {
    const r = await repo(t)
    await r.commit(it(''), 'edit\n\nTest-change: ' + file + ' - Duplicate')
    await r.run(0, [/1 flag\b/, /Reason.*Duplicate/])
  })
  test('dispatch uses first parent on main and cannot cancel pushes', async t => {
    const r = await repo(t)
    await r.commit(it(''))
    await r.run(1, [/removed.*score/i], [], { TESTGUARD_BASE: 'HEAD^1' })
    const workflow = readFileSync(new URL('../../.github/workflows/docs-guard.yml', import.meta.url), 'utf8')
    assert.match(workflow, /group: docs-guard-.*github\.event_name.*github\.ref/)
    assert.match(workflow, /TESTGUARD_BASE: .*workflow_dispatch.*refs\/heads\/main.*HEAD\^1.*origin\/main/)
  })

  example('runner failure decision cannot be dropped',
    { 'raptor-port/scripts/docsize-selftest.mjs': 'if (!ok) failed++' },
    { 'raptor-port/scripts/docsize-selftest.mjs': 'failed++' }, /changed.*failed/i)
  example('guard changes the status of a named example',
    { [guardTests]: "example('lost', old, next, /missing/); example('ok', old, next)" },
    { [guardTests]: "example('lost', old, next); example('ok', old, next, /missing/)" }, /changed.*lost/i)
  example('different routes into the same helper are separate calls',
    many + it('verify(a);verify(b)'), many + it('verify(a);verify(a)'), /1 flag\b/, /verify\(b\)/)
  example('all calls gone, definition retained', many + it('verify(a);verify(b)'), many + it(''),
    /2 flags/, /removed.*verify\(a\)/i, /removed.*verify\(b\)/i)
  example('default parameters keep the call input',
    'function verify(x=0){expect(x).toBe(1)}\n' + it('verify(1)'),
    'function verify(x=0){expect(x).toBe(1)}\n' + it('verify(0)'), /verify\(1\).*verify\(0\)/)
  example('async test returning a matcher implicitly',
    "test('sheet',()=>expect(sheet).toBeChecked())",
    "test('sheet',()=>{expect(sheet).toBeChecked()})", /await|return/i)
  example('a browser default limit in support',
    { 'e2e/app.ts': 'page.setDefaultTimeout(50)' },
    { 'e2e/app.ts': 'page.setDefaultTimeout(90)' }, /timeout.*50.*90/i)
  example('slow on a newly added suite around an old test', it(),
    "test.describe('d',()=>{test.slow();" + it() + '})', /slow.*counts/i)
  example('a slow condition changed in place', it('test.slow(phone)'), it('test.slow(tablet)'), /slow.*tablet/i)
  example('a helper called twice loses its check in only one test',
    many + it('verify(a)', 'first') + '\n' + it('verify(b)', 'second'),
    many + it('', 'first') + '\n' + it('verify(b)', 'second'), /1 flag\b/, /removed.*first.*verify\(a\)/i)

  example('a synchronous truth check moved out of a callback',
    it('asMember(user, () => expect(fileReport()).toBeTruthy())'),
    it('try { expect(fileReport()).toBeTruthy() } finally { restore() }'), [1,1,1], [1,1,1])
  example('a newly unconditional skip through a helper still needs a reason',
    'function only(){test.skip(phone)}\n' + it('if (ready) only();' + check),
    'function only(){test.skip(phone)}\n' + it('only();' + check), /switched off.*phone/i)
  example('an awaited check moved into an awaited helper',
    "test('x',async()=>{await expect(sheet).toBeVisible()})",
    "async function visible(){await expect(sheet).toBeVisible()}\ntest('x',async()=>{await visible()})",
    [1,1,1], [1,1,1])

  example('guard direct run loses its patterns', { [guardTests]: 'run(1, [/lost/])' },
    { [guardTests]: 'run(1)' }, /changed.*run/i)
  example('expression helper gains a block of checks', 'const expectFoo = x => assert(x)',
    'const expectFoo = x => {assert(x); assert.ok(x.ready)}', [1,0,1], [1,0,2])
  example('a lost call with its unused definition left behind',
    'function verify(){' + check + '}\n' + it('verify()'),
    'function verify(){' + check + '}\n' + it(''), /1 flag\b/, /removed.*verify\(\)/i)
})
