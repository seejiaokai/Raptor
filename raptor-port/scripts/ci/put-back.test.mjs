/* The tests of put-back.mjs (28 Dec 26, [MAIN-REPEAT-RUN]), on a small project of their own: after it the app is as it was before the
 * merge, every note is as the merge left it, and where that cannot be sure it touches nothing.
 *
 * Run alone: node --test raptor-port/scripts/ci/put-back.test.mjs (deploy.yml's job `build` runs it) */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { putBack } from './put-back.mjs'

/** a project whose main holds one merge of an app change with its notes; `more` may do something after it */
function project(run, { base, change, squash = false, more } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'put-back-'))
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  const write = (f, s) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), s) }
  const read = f => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : null)
  const save = m => { git('add', '-A'); git('commit', '-q', '-m', m); return git('rev-parse', 'HEAD') }
  const p = { dir, git, write, read, save }
  try {
    git('init', '-q', '-b', 'main'); git('config', 'user.name', 't'); git('config', 'user.email', 't@t'); git('config', 'core.autocrlf', 'false')
    write('raptor-port/src/a.ts', 'old a'); write('raptor-port/src/gone.ts', 'was here'); write('raptor-port/src/moved.ts', 'a long line of code that moves\n'.repeat(9)); write('raptor-port/src/n one.ts', 'a name the next one would match as a pattern'); write('raptor-port/docs/img/old.png', 'as it was'); write('HANDOFF.md', 'old notes'); write('raptor-port/docs/held-by-tests.md', 'old register')
    base?.(p)
    p.before = save('before')
    git('checkout', '-q', '-b', 'job')
    if (change) change(p); else {
      write('raptor-port/src/a.ts', 'new a'); write('raptor-port/src/[new] one.ts', 'new'); git('rm', '-q', 'raptor-port/src/gone.ts'); git('mv', 'raptor-port/src/moved.ts', 'raptor-port/src/there.ts')
      write('HANDOFF.md', 'new notes'); write('.claude/rules/decisions/oil.md', 'a ruling'); write('raptor-port/docs/held-by-tests.md', 'new register')
    }
    save('the job')
    git('checkout', '-q', 'main')
    if (squash) { git('merge', '-q', '--squash', 'job'); save('squashed') } else git('merge', '-q', '--no-ff', '-m', 'Merge', 'job')
    p.merge = git('rev-parse', 'HEAD')
    more?.(p)
    git('checkout', '-q', '-b', 'back')
    return run(p)
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

test('changed, added, deleted and moved app files go back; every note stays; it is staged and not committed', () => project(p => {
  const head = p.git('rev-parse', 'HEAD'), r = putBack(p.merge, p.dir)
  assert.deepEqual([r.back.length, r.out.length, r.notes], [4, 2, 2])
  assert.equal(p.read('raptor-port/src/a.ts'), 'old a'); assert.equal(p.read('raptor-port/src/gone.ts'), 'was here')
  assert.equal(p.read('raptor-port/src/[new] one.ts'), null); assert.equal(p.read('raptor-port/src/there.ts'), null); assert.match(p.read('raptor-port/src/moved.ts'), /code that moves/)
  // the register of rules held by tests is a document the tests are read from, so it goes with the app
  assert.equal(p.read('raptor-port/docs/held-by-tests.md'), 'old register')
  assert.equal(p.read('HANDOFF.md'), 'new notes'); assert.equal(p.read('.claude/rules/decisions/oil.md'), 'a ruling')
  assert.equal(p.git('rev-parse', 'HEAD'), head)
  assert.equal(p.git('diff', '--name-only'), '', 'nothing left unstaged')
  assert.equal(p.git('diff', '--cached', '--name-only', p.before), '.claude/rules/decisions/oil.md\nHANDOFF.md')
}))

test('notes that came after the merge stay too', () => project(p => {
  putBack(p.merge, p.dir)
  assert.equal(p.read('HANDOFF.md'), 'later notes'); assert.equal(p.read('raptor-port/src/a.ts'), 'old a')
}, { more: p => { p.write('HANDOFF.md', 'later notes'); p.save('notes') } }))

/* each of these leaves the project as it stood */
const refuses = (words, how, of = p => p.merge) => project(p => {
  const before = p.git('status', '--porcelain') + p.git('rev-parse', 'HEAD')
  assert.throws(() => putBack(of(p), p.dir), words)
  assert.equal(p.git('status', '--porcelain') + p.git('rev-parse', 'HEAD'), before)
}, how)
test('an app change since the merge is never undone with it', () => refuses(/has changed since that merge \(1 files, raptor-port\/src\/b\.ts/, { more: p => { p.write('raptor-port/src/b.ts', 'later'); p.save('a later merge') } }))
test('a merge of notes alone, a squash, and a commit that is not a whole id are refused', () => {
  refuses(/notes alone/, { change: p => p.write('HANDOFF.md', 'new notes') })
  refuses(/no merge of a pull request/, { squash: true })
  refuses(/usage/, {}, p => p.merge.slice(0, 9)); refuses(/usage/, {}, () => undefined)
  refuses(/is not here/, {}, () => 'a'.repeat(40))
})
test('a merge that also changed code that counts as a note is refused: it would stay, and may call on what goes', () => {
  for (const f of ['.claude/hooks/guard.mjs', '.claude/settings.json', '.github/workflows/docs-guard.yml', 'raptor-port/scripts/docsize.mjs', 'raptor-port/scripts/backlog-archive.mjs', 'raptor-port/scripts/records-merge.mjs']) refuses(/counts as a note/, { change: p => { p.write('raptor-port/scripts/lib.mjs', 'x'); p.write(f, 'x') } })
})
/* most merges raise a size limit of the document check, a row that calls on nothing: it stays, as the notes it measures do */
test('a merge that raised a limit row of the document check goes back, the row kept; any other line of it changed is refused', () => {
  const D = 'raptor-port/scripts/docsize.mjs', file = (rows, code = 'const SELF = 1') => `const TIERS = [\n${rows.join('\n')}\n]\n${code}\n`
  const row = (n, why = '') => `  ['OUTSTANDING.md',                     1, ${n}],${why}`, bytes = (n, d) => `  ['.claude/rules/decisions/oil.md', 18200, ${n}, '${d}'],`, open = "  ['.claude/rules/decisions/how-we-work.md', 0, null],"
  const from = file([row(10), bytes(20, 'D3601'), open])
  const going = (to, take) => project(p => take(p, to), { base: p => p.write(D, from), change: p => { p.write('raptor-port/src/a.ts', 'new a'); p.write(D, to) } })
  for (const to of [
    file([row(11, '   // 10 -> 11 (28 Dec 26): a tripwire'), bytes(20, 'D3601'), open]), file([row(10), bytes(21, 'D3608'), open]),
    file([row(10), "  ['.claude/rules/decisions/oil.md', 0, null],", open]), file([row(10), "  ['HANDOFF.md', 1, 5],", bytes(20, 'D3601'), open]),
  ]) going(to, (p, to) => { putBack(p.merge, p.dir); assert.equal(p.read('raptor-port/src/a.ts'), 'old a'); assert.equal(p.read(D), to); assert.equal(p.git('diff', '--cached', '--name-only', p.before), D) })
  for (const to of [
    file([row(10), bytes(20, 'D3601'), open], 'const SELF = 2'), file([row(11), bytes(20, 'D3601'), open], 'const SELF = 2'), file([row(10), bytes(20, 'D3601'), open], "import './new.mjs'\nconst SELF = 1"),
    file([row('limit()'), bytes(20, 'D3601'), open]), file([row(11) + ' run()', bytes(20, 'D3601'), open]), file([row(10), bytes(20, 'D3601'), open], '--count'), file([row(10), bytes(20, 'D3601'), open], '++count'),
  ]) going(to, (p, to) => { assert.throws(() => putBack(p.merge, p.dir), /counts as a note/, to); assert.equal(p.read('raptor-port/src/a.ts'), 'new a'); assert.equal(p.git('status', '--porcelain'), '') })
})
/* the merge's own files are no one else's work: they go first, and only what git does not follow can still stand in the way */
const T = 'raptor-port/tools/runner', turned = {
  'a file into a folder': [T, T + '/index.mjs'], 'a folder into a file': [T + '/index.mjs', T], 'a name into another case': ['raptor-port/src/Card.ts', 'raptor-port/src/card.ts'],
}
for (const [how, [old, now]] of Object.entries(turned)) test(`a merge that turned ${how} is put back`, () => project(p => {
  putBack(p.merge, p.dir)
  assert.equal(p.read(old), 'as it was'); assert.equal(p.git('diff', '--cached', '--name-only', p.before), ''); assert.equal(p.git('diff', '--name-only'), '')
  assert.deepEqual(p.git('ls-files').split('\n').filter(f => f === old || f === now), [old])
}, { base: p => p.write(old, 'as it was'), change: p => { p.git('rm', '-q', old); p.write(now, 'as the merge has it') } }))
test('an ignored file inside a folder the merge made is not taken with it: refused, and everything stands as it did, in a copy without some folders too', () => {
  for (const lean of [false, true]) project(p => {
    if (lean) p.git('sparse-checkout', 'set', '--no-cone', '/*', '!/raptor-port/docs/img/')
    p.write('.git/info/exclude', 'mine.txt'); p.write(T + '/mine.txt', 'somebody\'s later work')
    const staged = p.git('ls-files', '-s', '-t')
    assert.throws(() => putBack(p.merge, p.dir), /runner stands where .*runner would go back/)
    assert.equal(p.read(T + '/mine.txt'), 'somebody\'s later work'); assert.equal(p.read(T + '/index.mjs'), 'as the merge has it'); assert.equal(p.read('raptor-port/src/a.ts'), 'new a')
    assert.equal(p.git('ls-files', '-s', '-t'), staged); assert.equal(p.git('status', '--porcelain'), '')
    assert.equal(p.read('raptor-port/docs/img/new.png'), lean ? null : 'a picture')
    // moved away, as the refusal says, it goes back
    rmSync(join(p.dir, T, 'mine.txt')); putBack(p.merge, p.dir); assert.equal(p.read(T), 'as it was')
  }, { base: p => p.write(T, 'as it was'), change: p => { p.git('rm', '-q', T); p.write(T + '/index.mjs', 'as the merge has it'); p.write('raptor-port/src/a.ts', 'new a'); p.write('raptor-port/docs/img/new.png', 'a picture') } })
})
test('a copy laid down without some folders, as the chats\' are, is put back whole', () => project(p => {
  p.git('sparse-checkout', 'set', '--no-cone', '/*', '!/raptor-port/docs/img/')
  assert.equal(p.read('raptor-port/docs/img/new.png'), null, 'the premise: the picture is not here')
  putBack(p.merge, p.dir)
  assert.equal(p.git('diff', '--cached', '--name-only', p.before), 'HANDOFF.md')
}, { change: p => { p.write('raptor-port/docs/img/new.png', 'a picture'); p.write('raptor-port/docs/img/old.png', 'changed'); p.write('raptor-port/src/a.ts', 'new a'); p.write('HANDOFF.md', 'new notes') } }))
test('later work standing where a file would go back, and kept out of sight by git, is refused and stays as it is', () => {
  const kept = (f, hide, change) => project(p => {
    hide(p); p.write(f, 'somebody\'s later work')
    const staged = p.git('ls-files', '-s')
    assert.throws(() => putBack(p.merge, p.dir), /uncommitted|stands where/, f)
    assert.equal(p.read(f), 'somebody\'s later work'); assert.equal(p.git('ls-files', '-s'), staged)
  }, { change })
  const gone = 'raptor-port/src/gone.ts', ignored = f => p => p.write('.git/info/exclude', f)
  kept(gone, p => p.git('config', 'status.showUntrackedFiles', 'no')); kept(gone, ignored('gone.ts'))
  // a file where its folder was, and a folder where it was
  const alone = p => { p.git('checkout', '-q', 'main'); p.write('raptor-port/src/dir/x.ts', 'x'); p.before = p.save('a folder of one'); p.git('checkout', '-q', '-B', 'job'); p.git('rm', '-q', 'raptor-port/src/dir/x.ts') }
  kept('raptor-port/src/dir', ignored('dir'), alone); kept(gone + '/in.txt', ignored('in.txt'))
})
test('uncommitted work, and a branch without the merge, are refused', () => {
  project(p => { p.write('raptor-port/src/a.ts', 'half done'); assert.throws(() => putBack(p.merge, p.dir), /uncommitted/); assert.equal(p.read('raptor-port/src/a.ts'), 'half done') })
  project(p => { p.git('config', 'status.showUntrackedFiles', 'no'); p.write('raptor-port/src/mine.ts', 'mine'); assert.throws(() => putBack(p.merge, p.dir), /uncommitted/) })
  project(p => { p.git('checkout', '-q', p.before); assert.throws(() => putBack(p.merge, p.dir), /not in this branch/); assert.equal(p.read('raptor-port/src/a.ts'), 'old a') })
})
