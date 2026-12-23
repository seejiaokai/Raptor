/* THE SETTLE STEP'S TESTS — [MERGE-ONCE-RECORDS] part 2 (8 Nov 26). Each case builds a throwaway repo in the temp folder,
 * makes a real merge that clashes, runs records-merge.mjs as a child process (as a chat would), and asserts the files and
 * its report. Every case the plan's red team named is here, by its number (Astra n / Opus n); the checks it runs are two
 * small stand-ins in each throwaway repo (`npm run docsize`, `npm run rulecheck`), so a case can make them red.
 *
 * Run alone: node --test raptor-port/scripts/records-merge.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, copyFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawnSync } from 'node:child_process'

const HERE = dirname(fileURLToPath(import.meta.url))
const SCRIPT = join(HERE, 'records-merge.mjs')

/* a stand-in check: red when the file CHECK-FAIL-<name> exists (its text is the failure line), or when HANDOFF.md holds
   every word listed in CHECK-WORDS-<name>; it leaves CHECK-RAN behind so a case can tell it ran */
const FAKE = `import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const name = process.argv[2], root = '..'
writeFileSync(root + '/CHECK-RAN', 'yes')
if (existsSync(root + '/CHECK-FAIL-' + name)) { console.error(readFileSync(root + '/CHECK-FAIL-' + name, 'utf8').trim()); process.exit(1) }
if (existsSync(root + '/CHECK-WORDS-' + name)) {
  const words = readFileSync(root + '/CHECK-WORDS-' + name, 'utf8').split(/\\s+/).filter(Boolean)
  const h = existsSync(root + '/HANDOFF.md') ? readFileSync(root + '/HANDOFF.md', 'utf8') : ''
  if (words.every(w => h.includes(w))) { console.error('both words together: ' + words.join(' ')); process.exit(1) }
}
console.log(name + ' OK')
`
const PKG = JSON.stringify({ name: 'x', private: true, scripts: { docsize: 'node scripts/fake-check.mjs docsize', rulecheck: 'node scripts/fake-check.mjs rulecheck' } })

function makeRepo(files) {
  const dir = mkdtempSync(join(tmpdir(), 'records-merge-test-'))
  const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  const w = (f, t) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t) }
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false')
  w('raptor-port/scripts/records-merge.mjs', readFileSync(SCRIPT, 'utf8'))
  w('raptor-port/scripts/docsize-rulings.mjs', readFileSync(join(HERE, 'docsize-rulings.mjs'), 'utf8'))
  w('raptor-port/scripts/fake-check.mjs', FAKE); w('raptor-port/package.json', PKG); w('.gitignore', 'CHECK-RAN\n')
  for (const [f, t] of Object.entries(files)) w(f, t)
  g('add', '-A'); g('commit', '-q', '-m', 'base')
  const c = {
    dir, git: g, write: w,
    read: f => readFileSync(join(dir, f), 'utf8'),
    has: f => existsSync(join(dir, f)),
    edit: (f, fn) => w(f, fn(readFileSync(join(dir, f), 'utf8'))),
    commit: msg => { g('add', '-A'); g('commit', '-q', '-m', msg) },
    /* the branch's side and main's side, then the merge the step runs after */
    sides(ours, theirs, before = []) {
      g('checkout', '-q', '-b', 'feature'); ours(c); c.commit('ours')
      g('checkout', '-q', 'main'); theirs(c); c.commit('theirs')
      g('checkout', '-q', 'feature')
      return spawnSync('git', [...before, 'merge', '--no-commit', '--no-ff', 'main'], { cwd: dir, encoding: 'utf8' }).status
    },
    run(...a) {
      rmSync(join(dir, 'CHECK-RAN'), { force: true })
      const r = spawnSync(process.execPath, ['raptor-port/scripts/records-merge.mjs', ...a], { cwd: dir, encoding: 'utf8' })
      return { code: r.status, out: r.stdout + r.stderr, ran: existsSync(join(dir, 'CHECK-RAN')) }
    },
    done: () => rmSync(dir, { recursive: true, force: true }),
  }
  return c
}
const withRepo = (files, fn) => () => { const c = makeRepo(files); try { fn(c) } finally { c.done() } }

/* ---------- HANDOFF.md ---------- */
const block = (b, ...ls) => [`<!-- now:${b} -->`, `### \`${b}\``, ...ls, '<!-- /now -->', ''].join('\n') + '\n'
const handoff = (blocks, gate = 'Gate: 100 green (7 Nov).') => `# HANDOFF\n\nRead this first.\n\n## Now\n\n${blocks.join('')}## Next, in order\n\n1. the order\n\n## Gate baseline\n\n${gate}\n\n## Standing constraints\n\n- none\n`
const H0 = handoff([block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])

test('HANDOFF: one-sided edits, a removal and two new blocks are settled; this branch\'s new block above main\'s', withRepo({ 'HANDOFF.md': H0 }, c => {
  const st = c.sides(
    x => x.write('HANDOFF.md', handoff([block('claude/mine', '- new, mine'), block('claude/a', '- a line, edited by a'), block('claude/b', '- b line')])),
    x => x.write('HANDOFF.md', handoff([block('claude/theirs', '- new, theirs'), block('claude/a', '- a line'), block('claude/b', '- b line, edited on main'), block('claude/merged', '- finished, merged')])))
  assert.equal(st, 1, 'the merge must clash')
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  /* Astra 1, Opus 1: the block this branch removed stays removed, though main still has it */
  assert.equal(c.read('HANDOFF.md'), handoff([block('claude/mine', '- new, mine'), block('claude/theirs', '- new, theirs'), block('claude/a', '- a line, edited by a'), block('claude/b', '- b line, edited on main')]))
  assert.ok(r.ran, 'with nothing left, the checks run')
  assert.match(r.out, /green/)
}))

test('HANDOFF: an edit to ANOTHER chat\'s block on this branch is kept (Astra 1, Opus 2 — no branch-name ownership)', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(
    x => x.write('HANDOFF.md', handoff([block('claude/records', '- the follow-up'), block('claude/a', '- a line'), block('claude/b', '- b line', '- D1930 recorded here by a records follow-up'), block('claude/merged', '- finished, merged')])),
    x => x.write('HANDOFF.md', handoff([block('claude/main-new', '- main\'s'), block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(c.read('HANDOFF.md'), /D1930 recorded here/)
  assert.match(c.read('HANDOFF.md'), /claude\/main-new/)
}))

test('HANDOFF: a block both sides changed on one line is left in git\'s marks for that block alone; the rest settled; the checks not run', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(
    x => x.write('HANDOFF.md', handoff([block('claude/a', '- a line, ours'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged'), block('claude/x', '- x')])),
    x => x.write('HANDOFF.md', handoff([block('claude/a', '- a line, theirs'), block('claude/b', '- b line, theirs'), block('claude/merged', '- finished, merged')])))
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  const h = c.read('HANDOFF.md')
  assert.equal((h.match(/^<{7} /gm) || []).length, 1, 'one clash left')
  assert.match(h, /<{7} HEAD\n- a line, ours\n={7}\n- a line, theirs\n>{7} main\n/)
  assert.match(h, /- b line, theirs/); assert.match(h, /claude\/x/)
  assert.match(r.out, /LEFT for you in HANDOFF\.md:\n\s+- the ## Now block for claude\/a — changed on both sides/)
  assert.ok(!r.ran, 'with something left the checks must not run (Opus 7)')
}))

test('HANDOFF: two edits in different lines of one block merge as git would', withRepo({ 'HANDOFF.md': handoff([block('claude/a', '- one', '- two', '- three', '- four')]) }, c => {
  c.sides(x => x.edit('HANDOFF.md', t => t.replace('- one', '- one, ours').replace('Read this first.', 'Read this first, ours.')),
    x => x.edit('HANDOFF.md', t => t.replace('- four', '- four, theirs').replace('Read this first.', 'Read this first!')))
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  const h = c.read('HANDOFF.md')
  assert.match(h, /- one, ours\n- two\n- three\n- four, theirs\n/)
  assert.match(r.out, /the head of the file — changed on both sides/)
}))

test('HANDOFF: the gate baseline changed on both sides is left, even where its lines would merge (Astra 7, D1733)', withRepo({ 'HANDOFF.md': handoff([block('claude/a', '- a')], 'Gate: 100 green (7 Nov).\n\nNotes.') }, c => {
  const st = c.sides(x => x.write('HANDOFF.md', handoff([block('claude/n1', '- n1'), block('claude/a', '- a, ours')], 'Gate: 120 green (8 Nov, ours).\n\nNotes.')),
    x => x.write('HANDOFF.md', handoff([block('claude/n2', '- n2'), block('claude/a', '- a')], 'Gate: 100 green (7 Nov).\n\nNotes, theirs.')))
  assert.equal(st, 1, 'the merge must clash')
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /the section "## Gate baseline" — changed on both sides \(which count is newer/)
  assert.match(c.read('HANDOFF.md'), /- a, ours/)
}))

/* the narrow re-read (Opus re-read 5, 8 Nov 26): the "different new headings at one place" leave, meant for the skill
   log's days, left the WHOLE handoff — every chat's block with it. A handoff section holds no other side's entries, so
   both are kept, this branch's first */
test('HANDOFF: two different new sections added at one place are both kept, this branch\'s first (Opus re-read 5)', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(x => x.edit('HANDOFF.md', t => t + '\n## Ours\n\n- ours\n'), x => x.edit('HANDOFF.md', t => t + '\n## Theirs\n\n- theirs\n'))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('HANDOFF.md'), H0 + '\n## Ours\n\n- ours\n\n## Theirs\n\n- theirs\n')
}))
test('HANDOFF: a block removed on one side and changed on the other is left', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(x => x.write('HANDOFF.md', handoff([block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/z', '- z')])),
    x => x.write('HANDOFF.md', handoff([block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged, and one more fact')])))
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /claude\/merged — removed on this branch and changed on the other/)
  assert.match(c.read('HANDOFF.md'), /<{7} HEAD\n={7}\n<!-- now:claude\/merged -->/)
}))

test('a hand-edited working copy is refused by name and left byte for byte (Opus 3)', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(x => x.edit('HANDOFF.md', t => t.replace('- a line', '- a, ours')), x => x.edit('HANDOFF.md', t => t.replace('- a line', '- a, theirs')))
  c.edit('HANDOFF.md', t => t.replace('Read this first.', 'Read this first — the chat started its part.'))
  const before = c.read('HANDOFF.md')
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /HANDOFF\.md:\n\s+- its working copy is not what git wrote/)
  assert.equal(c.read('HANDOFF.md'), before)
}))

/* Opus 4 (the code read, 8 Nov 26): a conflict style given on the command line only (git -c merge.conflictStyle=…)
   made git's own output look hand-edited, and every record file was refused */
for (const style of ['diff3', 'zdiff3']) {
  test(`a merge run with the ${style} conflict style on the command line only is still recognised as git's own (Opus 4)`, withRepo({ 'HANDOFF.md': H0 }, c => {
    const st = c.sides(x => x.write('HANDOFF.md', handoff([block('claude/n1', '- n1'), block('claude/a', '- a, ours'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])),
      x => x.write('HANDOFF.md', handoff([block('claude/n2', '- n2'), block('claude/a', '- a, theirs'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])), ['-c', `merge.conflictStyle=${style}`])
    assert.equal(st, 1, 'the merge must clash')
    const r = c.run()
    assert.equal(r.code, 2, r.out)
    assert.doesNotMatch(r.out, /not what git wrote/)
    assert.match(r.out, /settled: HANDOFF\.md \(in part\)/)
    assert.match(c.read('HANDOFF.md'), /claude\/n1[\s\S]*claude\/n2/)
    assert.match(c.read('HANDOFF.md'), /^\|{7} /m, `the block left keeps git's ${style} marks`)
  }))
}

test('a second run on the same input changes nothing; --dry-run writes nothing', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(x => x.write('HANDOFF.md', handoff([block('claude/new1', '- n1'), block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])),
    x => x.write('HANDOFF.md', handoff([block('claude/new2', '- n2'), block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])))
  const conflicted = c.read('HANDOFF.md')
  const d = c.run('--dry-run')
  assert.equal(d.code, 0, d.out); assert.match(d.out, /would settle: HANDOFF\.md/)
  assert.equal(c.read('HANDOFF.md'), conflicted, '--dry-run must write nothing')
  assert.ok(!d.ran, '--dry-run runs no check')
  const r1 = c.run(); assert.equal(r1.code, 0, r1.out)
  const once = c.read('HANDOFF.md')
  const r2 = c.run(); assert.equal(r2.code, 0, r2.out)
  assert.match(r2.out, /already settled by an earlier run, unchanged: HANDOFF\.md/)
  assert.equal(c.read('HANDOFF.md'), once)
  assert.equal(c.git('diff', '--name-only', '--diff-filter=U').trim(), 'HANDOFF.md', 'it never stages anything')
}))

/* Astra's and Opus's tidiness notes 2 (the code read, 8 Nov 26): no report line that is not true */
test('a first run that settles nothing never says "already settled by an earlier run"', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(x => x.edit('HANDOFF.md', t => t.replace('- a line', '- a, ours')), x => x.edit('HANDOFF.md', t => t.replace('- a line', '- a, theirs')))
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.doesNotMatch(r.out, /already settled/)
}))

test('a revert on one side is settled like any one-sided change', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.git('checkout', '-q', '-b', 'feature')
  c.edit('HANDOFF.md', t => t.replace('- a line', '- a line, a mistake')); c.commit('mistake')
  c.git('checkout', '-q', 'main'); c.git('merge', '-q', '--ff-only', 'feature'); c.git('checkout', '-q', 'feature')
  c.git('revert', '--no-edit', 'HEAD'); c.edit('HANDOFF.md', t => t.replace('Read this first.', 'Read this first, ours.')); c.commit('ours')
  c.git('checkout', '-q', 'main'); c.edit('HANDOFF.md', t => t.replace('- b line', '- b, theirs').replace('Read this first.', 'Read it first.')); c.commit('theirs'); c.git('checkout', '-q', 'feature')
  spawnSync('git', ['merge', '--no-commit', '--no-ff', 'main'], { cwd: c.dir })
  const r = c.run()
  const h = c.read('HANDOFF.md')
  assert.match(h, /- a line\n/); assert.doesNotMatch(h, /a mistake/); assert.match(h, /- b, theirs/)
  assert.match(r.out, /the head of the file — changed on both sides/)
}))

/* ---------- the skill log ---------- */
const obs = (n, title, ...body) => [`### Observation ${n}: ${title}`, '', ...body, ''].join('\n') + '\n'
const LOG0 = '# Skill Observation Log\n\nObservations captured during task-oriented work.\n\n## 2026-11-01\n\n' + obs(9, 'nine', 'body nine', 'a line ending in a carriage return\r') + obs(10, 'ten', 'body ten')

test('skill log: a doubled number is renumbered past every branch\'s highest; only this branch\'s citations rewritten; main\'s first (Astra 4, Opus 9)', withRepo({ '.claude/skill-observations/log.md': LOG0, 'HANDOFF.md': H0 }, c => {
  /* another open branch already holds 15 */
  c.git('checkout', '-q', '-b', 'other'); c.edit('.claude/skill-observations/log.md', t => t + obs(15, 'fifteen', 'b')); c.commit('other')
  c.git('update-ref', 'refs/remotes/origin/other', 'other'); c.git('checkout', '-q', 'main'); c.git('branch', '-q', '-D', 'other')
  c.sides(
    x => { x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours eleven', 'see Observation 11 and Observation 10') + obs(12, 'ours twelve', 'follows Observation 11', 'as Observation 11, ours eleven, said')); x.edit('HANDOFF.md', t => t.replace('- a line', '- a line (Observation 11)')) },
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'main cites Observation 11')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  /* round 3 (the host's guardrail after the narrow re-read — Astra re-read 1, Opus re-read 4): a citation is NEVER
     rewritten — not inside the renumbered note, not in a line naming its title; every line of this branch's that cites
     the renumbered number is listed with its place in the merged file */
  const log = c.read('.claude/skill-observations/log.md')
  assert.equal(log, LOG0 + obs(11, 'main eleven', 'main cites Observation 11') + obs(16, 'ours eleven', 'see Observation 11 and Observation 10') + obs(12, 'ours twelve', 'follows Observation 11', 'as Observation 11, ours eleven, said'))
  const at = s => log.split('\n').indexOf(s) + 1
  for (const s of ['see Observation 11 and Observation 10', 'follows Observation 11', 'as Observation 11, ours eleven, said'])
    assert.ok(r.out.includes(`look by hand: .claude/skill-observations/log.md:${at(s)} cites Observation 11 (renumbered here to 16)`), `${s} listed at its line ${at(s)}:\n${r.out}`)
  assert.ok(!r.out.includes(`log.md:${at('main cites Observation 11')} cites`), 'main\'s own line is not this branch\'s to look at')
  assert.doesNotMatch(r.out, /rewritten:/)
  assert.match(r.out, /Observation 11 → 16 "ours eleven"/)
  assert.ok(r.out.includes(`look by hand: HANDOFF.md:${c.read('HANDOFF.md').split('\n').indexOf('- a line (Observation 11)') + 1} cites Observation 11 (renumbered here to 16)`), r.out)
  assert.match(c.read('.claude/skill-observations/log.md'), /carriage return\r\n/, 'a carriage return in a line is kept')
  /* and a second run changes nothing */
  const again = c.run(); assert.equal(again.code, 0, again.out); assert.match(again.out, /already settled by an earlier run/)
}))

/* Astra 3 (the code read, 8 Nov 26): a line being new on this branch says who wrote the citation, not which note it
   means — "see Observation 11 on main" must stay attached to main's note */
test('skill log: a citation of main\'s note in this branch\'s lines is not redirected to the renumbered note (Astra 3)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  const st = c.sides(x => x.edit('.claude/skill-observations/log.md', t => t.replace('body nine\n', 'body nine\nSee Observation 11 on main, titled main finding.\n') + obs(11, 'branch finding', 'b')),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main finding', 'm')))
  assert.equal(st, 1, 'the merge must clash')
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /Observation 11 → 12 "branch finding"/)
  const log = c.read('.claude/skill-observations/log.md')
  assert.match(log, /See Observation 11 on main, titled main finding\./)
  assert.match(log, /### Observation 12: branch finding/)
  assert.ok(r.out.includes(`look by hand: .claude/skill-observations/log.md:${log.split('\n').indexOf('See Observation 11 on main, titled main finding.') + 1} cites Observation 11 (renumbered here to 12)`), r.out)
}))
/* the narrow re-read (Astra re-read 1, Opus re-read 4): inside this branch's own renumbered note, "See Observation 11
   on main" and "unlike main's Observation 11" mean MAIN's note — the step rewrote both to the note's new number */
test('skill log: a citation inside the renumbered note itself is never rewritten, only listed (Astra re-read 1, Opus re-read 4)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'Branch finding', 'See Observation 11 on main.', 'unlike main\'s Observation 11, this one is about X')),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'Main finding', 'm')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  const log = c.read('.claude/skill-observations/log.md')
  assert.equal(log, LOG0 + obs(11, 'Main finding', 'm') + obs(12, 'Branch finding', 'See Observation 11 on main.', 'unlike main\'s Observation 11, this one is about X'))
  for (const s of ['See Observation 11 on main.', 'unlike main\'s Observation 11, this one is about X'])
    assert.ok(r.out.includes(`look by hand: .claude/skill-observations/log.md:${log.split('\n').indexOf(s) + 1} cites Observation 11 (renumbered here to 12)`), `${s}:\n${r.out}`)
}))

/* Astra 5 (the code read, 8 Nov 26): a heading inside a code block is an example — never cut as a note, never counted
   for the next number, never renumbered */
test('skill log: a fenced example heading is text — not a note, not a number, not renumbered (Astra 5)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  const ours = obs(11, 'ours eleven', 'body', '~~~', '### Observation 99: an example', '### Observation 11: an example of mine', '~~~', '```', '### Observation 10: another', '```')
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + ours), x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'm')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /Observation 11 → 12 "ours eleven"/)
  assert.equal(c.read('.claude/skill-observations/log.md'), LOG0 + obs(11, 'main eleven', 'm') + ours.replace('### Observation 11: ours eleven', '### Observation 12: ours eleven'))
}))

/* the narrow re-read (Opus re-read 3, 8 Nov 26): a lone "```" that never closes hid every later note heading — this
   branch's 12 sat "inside" the open fence, was not cut as a note, and the file ended with Observation 12 twice. Round 3:
   a fence still open at the end of the text is not a fence */
/* ROUND 4 (Astra r3-3, 9 Nov 26): each side's stray fence read as text on its own, but joined, two strays close each
   other across real notes and hide them. So a log whose base or either side holds a code block that never closes is
   left whole (round 3 settled the one-sided case by renumbering both; the gate still names the stray fence) */
const leftWholeForFence = r => {
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /LEFT for you in \.claude\/skill-observations\/log\.md:\n\s+- left whole — .*code block that never closes/)
}
test('skill log: a code block that never closes on one side leaves the log whole (round 4; was renumbered — Opus re-read 3)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours with a stray fence', 'before', '```', 'after') + obs(12, 'ours later', 'b')),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'm') + obs(12, 'main twelve', 'm')))
  const before = c.read('.claude/skill-observations/log.md')
  leftWholeForFence(c.run())
  assert.equal(c.read('.claude/skill-observations/log.md'), before, 'git\'s own marks untouched')
}))
test('skill log: a stray fence on each side never pairs up across real notes — left whole (round 4 — Astra r3-3)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours with a stray fence', '```') + obs(12, 'ours later', 'b')),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main with a stray fence', '```') + obs(12, 'main later', 'm')))
  const before = c.read('.claude/skill-observations/log.md')
  leftWholeForFence(c.run())
  assert.equal(c.read('.claude/skill-observations/log.md'), before, 'no note turned into a fenced example')
}))
/* the replay's finding (7c3b3afe1 and its like): the log's last note ends with no blank line, so two notes added after it
   on both sides ran together, a heading straight under the other note's last line */
test('skill log: notes both sides added after a last note with no blank line stay apart by one', withRepo({ '.claude/skill-observations/log.md': LOG0.replace(/\n$/, '') }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + '\n' + obs(11, 'ours', 'o').replace(/\n$/, '')), x => x.edit('.claude/skill-observations/log.md', t => t + '\n' + obs(12, 'theirs', 't').replace(/\n$/, '')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('.claude/skill-observations/log.md'), LOG0 + obs(12, 'theirs', 't') + obs(11, 'ours', 'o').replace(/\n$/, ''))
}))

/* Astra 1 (the code read, 8 Nov 26): a note added as the file's last, with no line ending at all, ran straight into the
   next note's heading ("theirs### Observation 11: ours") — zero, one and two endings, both headings and bodies whole */
for (const [name, end] of [['no line ending', ''], ['one line ending', '\n'], ['two line endings', '\n\n']]) {
  test(`skill log: notes both sides added as the last, with ${name}, stay whole and apart (Astra 1)`, withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
    c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + '### Observation 11: ours\n\nours' + end), x => x.edit('.claude/skill-observations/log.md', t => t + '### Observation 12: theirs\n\ntheirs' + end))
    const r = c.run()
    assert.equal(r.code, 0, r.out)
    assert.equal(c.read('.claude/skill-observations/log.md'), LOG0 + '### Observation 12: theirs\n\ntheirs\n\n' + '### Observation 11: ours\n\nours' + end)
  }))
}
/* the insertion-only files read git's own clash regions, and git ends every line of a region — so a side whose text did
   not end at a line end cannot be told apart there; round 3 (the host's guardrails, 8 Nov 26): such a region is LEFT,
   never joined (was settled — Astra 1) */
test('rulings archive: rows both sides added as the last line, with no line ending, are left (round 3; Astra 1)', withRepo({ 'DECISIONS-ARCHIVE.md': '# Archive\n\n| # | ruling |\n|---|---|\n| D1 | one |\n' }, c => {
  c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + '| D2 | ours |'), x => x.edit('DECISIONS-ARCHIVE.md', t => t + '| D3 | theirs |'))
  const before = c.read('DECISIONS-ARCHIVE.md')
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.equal(c.read('DECISIONS-ARCHIVE.md'), before, 'nothing settled there: git\'s own marks untouched')
}))

/* Opus 5, 6 (the code read, 8 Nov 26): the other chats on this PC work in worktrees of the same repository, so their
   unpushed notes are local branches — counted too; and a second run after a fetch that brought a higher number keeps
   the number the first run chose, rather than calling its own file hand-edited */
test('skill log: a local branch\'s number counts, and a run after a fetch keeps the number already chosen (Opus 5, 6)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.git('checkout', '-q', '-b', 'other'); c.edit('.claude/skill-observations/log.md', t => t + obs(15, 'fifteen', 'b')); c.commit('other'); c.git('checkout', '-q', 'main')
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours eleven', 'o')), x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'm')))
  const r1 = c.run()
  assert.equal(r1.code, 0, r1.out)
  assert.match(r1.out, /Observation 11 → 16 "ours eleven"/)
  const once = c.read('.claude/skill-observations/log.md')
  /* a fetch brings a branch holding 30 */
  const wt = c.dir + '-later'
  c.git('worktree', 'add', '-q', '--detach', wt, 'main')
  try {
    const log = join(wt, '.claude/skill-observations/log.md')
    writeFileSync(log, readFileSync(log, 'utf8') + obs(30, 'thirty', 'x'))
    execFileSync('git', ['commit', '-q', '-am', 'later'], { cwd: wt })
    c.git('update-ref', 'refs/remotes/origin/later', execFileSync('git', ['rev-parse', 'HEAD'], { cwd: wt, encoding: 'utf8' }).trim())
  } finally { c.git('worktree', 'remove', '--force', wt) }
  const r2 = c.run()
  assert.equal(r2.code, 0, r2.out)
  assert.match(r2.out, /already settled by an earlier run, unchanged: \.claude\/skill-observations\/log\.md/)
  assert.equal(c.read('.claude/skill-observations/log.md'), once)
}))

test('skill log: with no other branch, the new number is past this branch\'s own higher notes', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours eleven', 'x') + obs(12, 'ours twelve', 'y')),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'z')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /Observation 11 → 13 "ours eleven"/)
  assert.doesNotMatch(r.out, /Observation 12 →/, 'a number that does not clash is never moved')
}))

/* [RECORDS-MERGE-SAME-ADD] (found 9 Nov 26, chat 36; fixed 16 Dec 26, chat 443): a note both sides added word for word,
   under different numbers (this branch took it in an earlier bring-in of main, and its number then moved), was kept
   twice — once as main's, once renumbered as this branch's. The step's own rule: the same on both sides is that side.
   So the two copies are one note, main's, whatever number this branch gave its copy. */
const SHARED = ['"Add-only" was a guess', 'the same body on both sides', 'and a second line']
test('skill log: a note both sides added word for word under clashing numbers is kept once, as main\'s ([RECORDS-MERGE-SAME-ADD])', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  /* this branch holds the shared note as 11; main holds a different 11 and the shared note as 12 — before the fix, this
     branch's 11 clashed with main's, was renumbered to 13 and kept: the shared note twice */
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'shared finding', ...SHARED)),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'm') + obs(12, 'shared finding', ...SHARED)))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  const log = c.read('.claude/skill-observations/log.md')
  assert.equal(log, LOG0 + obs(11, 'main eleven', 'm') + obs(12, 'shared finding', ...SHARED))
  assert.equal(log.split('### Observation').length - 1, 4, 'four notes, none doubled')
  assert.doesNotMatch(r.out, /Observation 11 → /, 'nothing renumbered: the copy is not a different note')
}))
test('skill log: a note both sides added word for word under numbers that do not clash is kept once, as main\'s ([RECORDS-MERGE-SAME-ADD])', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  /* no clash at all: this branch's copy is 13, main's 12 — before the fix both were kept, each as "added" on its side */
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours eleven', 'o') + obs(13, 'shared finding', ...SHARED)),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(12, 'shared finding', ...SHARED)))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  const log = c.read('.claude/skill-observations/log.md')
  assert.equal((log.match(/the same body on both sides/g) || []).length, 1, `the shared note once:\n${log}`)
  assert.match(log, /### Observation 12: shared finding/)
  assert.doesNotMatch(log, /### Observation 13:/, 'this branch\'s copy goes, main\'s number stays')
  assert.match(log, /### Observation 11: ours eleven\n\no\n/, 'this branch\'s own different note survives')
}))
test('skill log: notes that differ on the two sides all survive, a one-word difference included ([RECORDS-MERGE-SAME-ADD])', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  /* the fix must match whole notes only: same title, one word apart in the body, is two notes; different titles with the
     same body is two notes; and every other differing note keeps its place */
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours eleven', 'o') + obs(12, 'near twin', 'the body, as this branch wrote it') + obs(13, 'ours title', 'one body')),
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'm') + obs(12, 'near twin', 'the body, as main wrote it') + obs(13, 'main title', 'one body')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  const log = c.read('.claude/skill-observations/log.md')
  for (const s of ['### Observation 11: main eleven', '### Observation 12: near twin\n\nthe body, as main wrote it', '### Observation 13: main title\n\none body',
    ': ours eleven\n\no\n', ': near twin\n\nthe body, as this branch wrote it', ': ours title\n\none body'])
    assert.ok(log.includes(s), `${JSON.stringify(s)} survives:\n${log}`)
  assert.equal(log.split('### Observation').length - 1, 8, 'two base notes and all six new ones')
}))
test('skill log: a line of this branch\'s citing the number of its dropped copy is listed to look at ([RECORDS-MERGE-SAME-ADD])', withRepo({ '.claude/skill-observations/log.md': LOG0, 'HANDOFF.md': H0 }, c => {
  /* this branch's 11 is the shared note, main's 11 another: after the drop, "Observation 11" in this branch's lines would
     silently mean main's other note — so each such line is listed, as a renumber's citations are */
  c.sides(x => { x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'shared finding', ...SHARED) + obs(14, 'ours later', 'follows Observation 11')); x.edit('HANDOFF.md', t => t.replace('- a line', '- a line (Observation 11)')) },
    x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main eleven', 'm') + obs(12, 'shared finding', ...SHARED)))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  const log = c.read('.claude/skill-observations/log.md')
  assert.equal((log.match(/the same body on both sides/g) || []).length, 1, `the shared note once:\n${log}`)
  assert.ok(r.out.includes(`look by hand: .claude/skill-observations/log.md:${log.split('\n').indexOf('follows Observation 11') + 1} cites Observation 11`), r.out)
  assert.ok(r.out.includes(`look by hand: HANDOFF.md:${c.read('HANDOFF.md').split('\n').indexOf('- a line (Observation 11)') + 1} cites Observation 11`), r.out)
}))

test('skill log: a note archived on one side and its status changed on the other is left (Astra 3, Opus 5)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t.replace('body ten', 'body ten\n**Status:** done')),
    x => x.edit('.claude/skill-observations/log.md', t => t.replace(obs(10, 'ten', 'body ten'), '') + obs(11, 'eleven', 'e')))
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /Observation 10 — removed on main's side and changed on the other/)
  assert.match(c.read('.claude/skill-observations/log.md'), /### Observation 11: eleven/)
}))

test('a refused skill log reports no renumber (the tidiness notes 2)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'ours', 'o')), x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main', 'm')))
  c.edit('.claude/skill-observations/log.md', t => t.replace('# Skill Observation Log', '# Skill Observation Log, edited by the chat'))
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /its working copy is not what git wrote/)
  assert.doesNotMatch(r.out, /renumbered/)
}))

/* ---------- the insertion-only files ---------- */
const LEDGER0 = '# Walk ledger\n\n<!-- ledger:rows -->\n| 7 Nov | a walk | found 1 |\n<!-- /ledger:rows -->\n\n## The figures\n'
test('walk ledger: a row each side added at the same place — this branch\'s, then main\'s', withRepo({ 'raptor-port/docs/walk-ledger.md': LEDGER0 }, c => {
  c.sides(x => x.edit('raptor-port/docs/walk-ledger.md', t => t.replace('<!-- /ledger', '| 8 Nov | ours | found 0 |\n<!-- /ledger')),
    x => x.edit('raptor-port/docs/walk-ledger.md', t => t.replace('<!-- /ledger', '| 8 Nov | theirs | found 2 |\n<!-- /ledger')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('raptor-port/docs/walk-ledger.md'), LEDGER0.replace('<!-- /ledger', '| 8 Nov | ours | found 0 |\n| 8 Nov | theirs | found 2 |\n<!-- /ledger'))
}))

test('walk ledger: a row edited on one side and a row added on the other is left (Astra 3, Opus 5)', withRepo({ 'raptor-port/docs/walk-ledger.md': LEDGER0 }, c => {
  c.sides(x => x.edit('raptor-port/docs/walk-ledger.md', t => t.replace('found 1 |', 'found 1, fixed |')),
    x => x.edit('raptor-port/docs/walk-ledger.md', t => t.replace('<!-- /ledger', '| 8 Nov | theirs | found 2 |\n<!-- /ledger')))
  const before = c.read('raptor-port/docs/walk-ledger.md')
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /LEFT for you in raptor-port\/docs\/walk-ledger\.md/)
  assert.equal(c.read('raptor-port/docs/walk-ledger.md'), before, 'nothing settled there: git\'s own marks untouched')
  assert.equal((before.match(/found 1/g) || []).length, 2, 'both versions shown, neither doubled into the file unmarked')
}))

const FMAP0 = '# File map\n\n8 Nov 26 on `claude/old` (a paragraph).\n\n| file | what |\n|---|---|\n| a.ts | a |\n'
test('file map: a paragraph each side added at the top changelog are both kept (Opus 8)', withRepo({ 'raptor-port/docs/file-map.md': FMAP0 }, c => {
  c.sides(x => x.edit('raptor-port/docs/file-map.md', t => t.replace('# File map\n\n', '# File map\n\n8 Nov 26 on `claude/ours` (added x).\n\n')),
    x => x.edit('raptor-port/docs/file-map.md', t => t.replace('# File map\n\n', '# File map\n\n8 Nov 26 on `claude/theirs` (added y).\n\n')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('raptor-port/docs/file-map.md'), FMAP0.replace('# File map\n\n', '# File map\n\n8 Nov 26 on `claude/ours` (added x).\n\n8 Nov 26 on `claude/theirs` (added y).\n\n'))
}))

const DARCH0 = '# Archive\n\n## Moved 7 Nov 26\n\n| # | Date | ruling |\n|---|---|---|\n| D1 | 7 Nov 26 | one |\n'
/* ROUND 3 (the host's decision after the narrow re-reads, 8 Nov 26 — a cascade of faults in the joining logic): a region
   of an insertion-only file is settled ONLY when both sides only inserted, share no line that is not blank, hold no line
   starting with `#` and no table head, and each is whole rows or whole paragraphs. Anything else is left exactly as git
   marked it — fewer settled, never silently wrong. The cases the earlier rounds settled with headings are left now. */
const leftAsGitMarked = (c, f, r, before) => {
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, new RegExp(`LEFT for you in ${f.replace(/[.]/g, '\\.')}`))
  assert.equal(c.read(f), before, 'nothing settled there: git\'s own marks untouched')
}
test('rulings archive: a "## Moved <day>" heading both sides inserted is left for the chat (round 3; was kept once — Astra 8, Opus 13)', withRepo({ 'DECISIONS-ARCHIVE.md': DARCH0 }, c => {
  const day1 = row => '\n## Moved 8 Nov 26\n\n| # | Date | ruling |\n|---|---|---|\n' + row + '\n'
  c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + day1('| D2 | 8 Nov 26 | ours |')), x => x.edit('DECISIONS-ARCHIVE.md', t => t + day1('| D3 | 8 Nov 26 | theirs |')))
  const before = c.read('DECISIONS-ARCHIVE.md')
  leftAsGitMarked(c, 'DECISIONS-ARCHIVE.md', c.run(), before)
}))
const day = (d, ...rows) => `\n## Moved ${d} Nov 26\n\n| # | Date | ruling |\n|---|---|---|\n${rows.map(r => `| ${r} | ${d} Nov 26 | x |\n`).join('')}`
test('rulings archive: one day heading both sides added at different places is left, never doubled (Opus 1)', withRepo({ 'DECISIONS-ARCHIVE.md': DARCH0 }, c => {
  c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + day(8, 'D2')), x => x.edit('DECISIONS-ARCHIVE.md', t => t + '| D3 | 7 Nov 26 | later |\n' + day(8, 'D4')))
  const before = c.read('DECISIONS-ARCHIVE.md')
  leftAsGitMarked(c, 'DECISIONS-ARCHIVE.md', c.run(), before)
}))
test('rulings archive: main\'s row and this branch\'s new day at one place are left (round 3; was settled — Astra 2, Opus 2)', withRepo({ 'DECISIONS-ARCHIVE.md': DARCH0 }, c => {
  c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + day(8, 'D2') + day(9, 'D3')), x => x.edit('DECISIONS-ARCHIVE.md', t => t + day(8, 'D4')))
  const before = c.read('DECISIONS-ARCHIVE.md')
  leftAsGitMarked(c, 'DECISIONS-ARCHIVE.md', c.run(), before)
}))
test('rulings archive: both sides opening different new days at one place is left (Astra 2)', withRepo({ 'DECISIONS-ARCHIVE.md': DARCH0 }, c => {
  c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + day(8, 'D2') + day(9, 'D3')), x => x.edit('DECISIONS-ARCHIVE.md', t => t + day(8, 'D4') + day(10, 'D5')))
  const before = c.read('DECISIONS-ARCHIVE.md')
  leftAsGitMarked(c, 'DECISIONS-ARCHIVE.md', c.run(), before)
}))
/* the replay's finding (ab43e7413): main opened the day ABOVE a base row, so its heading stood outside the clash and this
   branch's inside it */
test('rulings archive: a day heading inside the clash that already stands outside it is left, never doubled', withRepo({ 'DECISIONS-ARCHIVE.md': DARCH0 + '| D9 | 7 Nov 26 | nine |\n' }, c => {
  const st = c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + day(8, 'D2')),
    x => x.edit('DECISIONS-ARCHIVE.md', t => t.replace('| D9 |', '| D3 | 7 Nov 26 | three |\n' + day(8) + '| D9 |') + '| D4 | 8 Nov 26 | four |\n'))
  assert.equal(st, 1, 'the merge must clash')
  const before = c.read('DECISIONS-ARCHIVE.md')
  leftAsGitMarked(c, 'DECISIONS-ARCHIVE.md', c.run(), before)
}))
test('rulings archive: rows both sides added under the same day, no heading in the clash, are settled — this branch\'s, then main\'s', withRepo({ 'DECISIONS-ARCHIVE.md': DARCH0 }, c => {
  c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + '| D2 | 7 Nov 26 | ours |\n'), x => x.edit('DECISIONS-ARCHIVE.md', t => t + '| D3 | 7 Nov 26 | theirs |\n'))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('DECISIONS-ARCHIVE.md'), DARCH0 + '| D2 | 7 Nov 26 | ours |\n| D3 | 7 Nov 26 | theirs |\n')
}))
test('backlog archive: items both sides archived at one place are left (round 3; was settled with a blank line — Opus 2)', withRepo({ 'OUTSTANDING-ARCHIVE.md': '# Archive\n\n## Moved 6 Nov 26\n\n### [A] a\n\nbody a\n' }, c => {
  c.sides(x => x.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n## Moved 7 Nov 26\n\n### [B] b\n\nbody b\n'), x => x.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n## Moved 7 Nov 26\n\n### [C] c\n\nbody c\n'))
  const before = c.read('OUTSTANDING-ARCHIVE.md')
  leftAsGitMarked(c, 'OUTSTANDING-ARCHIVE.md', c.run(), before)
}))
/* the narrow re-read's findings (Opus re-read 1, 2, 7): the shared start fused two versions of one archived item, the
   shared end moved a last line from one item to the other, and a day heading written with different spacing doubled a
   table head inside one table */
test('backlog archive: two versions of one item archived on both sides are never fused into one (Opus re-read 1)', withRepo({ 'OUTSTANDING-ARCHIVE.md': '# Archive\n\n### [A] a\n\nbody a\n' }, c => {
  c.sides(x => x.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n### [X] the item\n\nFirst line.\nBuilt and live 8 Nov 26 (PR 700).\n'), x => x.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n### [X] the item\n\nFirst line.\nDropped on his word, 8 Nov 26.\n'))
  const before = c.read('OUTSTANDING-ARCHIVE.md')
  leftAsGitMarked(c, 'OUTSTANDING-ARCHIVE.md', c.run(), before)
}))
test('backlog: one new item added on both sides with different lines is never fused (Opus re-read 1)', withRepo({ 'OUTSTANDING.md': '# Outstanding\n\n## Items\n\n### [ALPHA] a\n\nbody\n' }, c => {
  c.sides(x => x.edit('OUTSTANDING.md', t => t + '\n### [NEW] new\n\n**Place:** the board\n'), x => x.edit('OUTSTANDING.md', t => t + '\n### [NEW] new\n\n**Place:** the week\n'))
  const before = c.read('OUTSTANDING.md')
  leftAsGitMarked(c, 'OUTSTANDING.md', c.run(), before)
}))
/* ROUND 4 (Astra r3-1, Opus r3-2, 9 Nov 26): the guard looked only inside the clash, so lines both sides appended to an
   EXISTING item's body were joined into one item, and an indented line continuing the entry above the clash was moved
   under the other side's new entry. A region is settled only at an entry boundary — the line just above it blank, a
   table row or the start of the file — and neither side opening with an indented line */
for (const f of ['OUTSTANDING.md', 'OUTSTANDING-ARCHIVE.md']) {
  test(`${f}: lines both sides appended to an existing item's body are left, never joined (round 4 — Astra r3-1)`, withRepo({ [f]: '# Items\n\n### [A] a\n\nbody a\n\n### [X] the item\n\nFirst line.\n' }, c => {
    c.sides(x => x.edit(f, t => t + 'Built and live 8 Nov 26 (PR 700).\n'), x => x.edit(f, t => t + 'Dropped on his word, 8 Nov 26.\n'))
    const before = c.read(f)
    leftAsGitMarked(c, f, c.run(), before)
  }))
  /* ROUND 5 (Astra r4-1, 9 Nov 26): a blank line inside an item passed for an entry boundary, so two paragraphs both
     sides added to one item — its body, or just before the next item — were joined. Inside an [ID] item, never settled */
  test(`${f}: paragraphs both sides added to an existing item after a blank line are left, never joined (round 5 — Astra r4-1)`, withRepo({ [f]: '# Items\n\n### [X] the item\n\nFirst line.\n\n### [Y] next\n\nbody y\n' }, c => {
    c.sides(x => x.edit(f, t => t.replace('First line.\n\n', 'First line.\n\nBuilt and live 8 Nov 26 (PR 700).\n\n')), x => x.edit(f, t => t.replace('First line.\n\n', 'First line.\n\nDropped on his word, 8 Nov 26.\n\n')))
    const before = c.read(f)
    leftAsGitMarked(c, f, c.run(), before)
  }))
  test(`${f}: paragraphs both sides appended at an item's end after a blank line are left (round 5 — Astra r4-1)`, withRepo({ [f]: '# Items\n\n### [X] the item\n\nFirst line.\n\n' }, c => {
    c.sides(x => x.edit(f, t => t + 'Built and live 8 Nov 26 (PR 700).\n'), x => x.edit(f, t => t + 'Dropped on his word, 8 Nov 26.\n'))
    const before = c.read(f)
    leftAsGitMarked(c, f, c.run(), before)
  }))
}
test('backlog: an indented sub-bullet main added under an entry never moves under this branch\'s new entry (round 4 — Opus r3-2)', withRepo({ 'OUTSTANDING.md': '# Outstanding\n\n## Priority list\n\n- **Night 1:** [A] first\n- **Night 2:** [B] second\n\n## Items\n' }, c => {
  c.sides(x => x.edit('OUTSTANDING.md', t => t.replace('[B] second\n', '[B] second\n- **Night 3:** [C] ours\n')), x => x.edit('OUTSTANDING.md', t => t.replace('[B] second\n', '[B] second\n  - (b) of night 2: [D] theirs\n')))
  const before = c.read('OUTSTANDING.md')
  leftAsGitMarked(c, 'OUTSTANDING.md', c.run(), before)
}))
test('file map: an indented line continuing a note never moves under the other side\'s new note (round 4 — Opus r3-2)', withRepo({ 'raptor-port/docs/file-map.md': '# File map\n\n8 Nov 26 on `claude/old` (a note).\n\n| file | what |\n|---|---|\n' }, c => {
  c.sides(x => x.edit('raptor-port/docs/file-map.md', t => t.replace('(a note).\n', '(a note).\n8 Nov 26 on `claude/ours` (x).\n')), x => x.edit('raptor-port/docs/file-map.md', t => t.replace('(a note).\n', '(a note).\n  and its follow-up (y).\n')))
  const before = c.read('raptor-port/docs/file-map.md')
  leftAsGitMarked(c, 'raptor-port/docs/file-map.md', c.run(), before)
}))
/* ROUND 4 (Opus r3-3, 9 Nov 26): two sides' list items were parted by a blank line, splitting one list. List items join
   like table rows; a side mixing list items with other text is left */
const PRIO = '# Outstanding\n\n## Priority list\n\n- [ALPHA] alpha\n\n## Items\n'
test('backlog: list items both sides added at one place stay one list, no blank line between (round 4 — Opus r3-3)', withRepo({ 'OUTSTANDING.md': PRIO }, c => {
  c.sides(x => x.edit('OUTSTANDING.md', t => t.replace('- [ALPHA]', '- [C] ours\n- [ALPHA]')), x => x.edit('OUTSTANDING.md', t => t.replace('- [ALPHA]', '1. [D] theirs\n- [ALPHA]')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('OUTSTANDING.md'), PRIO.replace('- [ALPHA]', '- [C] ours\n1. [D] theirs\n- [ALPHA]'))
}))
test('backlog: a side mixing list items with other text is left (round 4 — Opus r3-3)', withRepo({ 'OUTSTANDING.md': PRIO }, c => {
  c.sides(x => x.edit('OUTSTANDING.md', t => t.replace('- [ALPHA]', '- [C] ours\nA line of text.\n- [ALPHA]')), x => x.edit('OUTSTANDING.md', t => t.replace('- [ALPHA]', '* [D] theirs\n- [ALPHA]')))
  const before = c.read('OUTSTANDING.md')
  leftAsGitMarked(c, 'OUTSTANDING.md', c.run(), before)
}))
test('backlog archive: a last line both items share is never moved from one to the other (Opus re-read 2)', withRepo({ 'OUTSTANDING-ARCHIVE.md': '# Archive\n\n### [A] a\n\nbody a\n' }, c => {
  c.sides(x => x.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n### [X] x\n\nbody x\nStatus: closed, live.\n'), x => x.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n### [Y] y\n\nbody y\nStatus: closed, live.\n'))
  const before = c.read('OUTSTANDING-ARCHIVE.md')
  leftAsGitMarked(c, 'OUTSTANDING-ARCHIVE.md', c.run(), before)
}))
test('rulings archive: one day heading written with different spacing never doubles a table head (Opus re-read 7)', withRepo({ 'DECISIONS-ARCHIVE.md': DARCH0 }, c => {
  c.sides(x => x.edit('DECISIONS-ARCHIVE.md', t => t + '\n## Moved 8 Nov 26\n\n| # | Date | ruling |\n|---|---|---|\n| D2 | 8 Nov 26 | ours |\n'), x => x.edit('DECISIONS-ARCHIVE.md', t => t + '\n## Moved 8 Nov 26\n| # | Date | ruling |\n|---|---|---|\n| D3 | 8 Nov 26 | theirs |\n'))
  const before = c.read('DECISIONS-ARCHIVE.md')
  leftAsGitMarked(c, 'DECISIONS-ARCHIVE.md', c.run(), before)
}))
/* the file map's notes at its head are lines one under the other: under round 3's rule a paragraph-shaped insertion gets
   one blank line between this branch's text and main's (the host's rule; the chats wrote them with none — the replay
   counts those files as different) */
test('file map: a note line each side added at the head — this branch\'s, one blank line, then main\'s (round 3)', withRepo({ 'raptor-port/docs/file-map.md': '# File map\n\n8 Nov 26 on `claude/old` (a note).\n\n| file | what |\n|---|---|\n' }, c => {
  c.sides(x => x.edit('raptor-port/docs/file-map.md', t => t.replace('# File map\n\n', '# File map\n\n8 Nov 26 on `claude/ours` (x).\n')),
    x => x.edit('raptor-port/docs/file-map.md', t => t.replace('# File map\n\n', '# File map\n\n8 Nov 26 on `claude/theirs` (y).\n')))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('raptor-port/docs/file-map.md'), '# File map\n\n8 Nov 26 on `claude/ours` (x).\n\n8 Nov 26 on `claude/theirs` (y).\n8 Nov 26 on `claude/old` (a note).\n\n| file | what |\n|---|---|\n')
}))
test('file map: a row both sides added the same is left (round 3; was kept once — Opus 3)', withRepo({ 'raptor-port/docs/file-map.md': FMAP0 }, c => {
  c.sides(x => x.edit('raptor-port/docs/file-map.md', t => t + '| shared.ts | same |\n| o.ts | o |\n| z.ts | z |\n'), x => x.edit('raptor-port/docs/file-map.md', t => t + '| shared.ts | same |\n| t.ts | t |\n| z.ts | z |\n'))
  const before = c.read('raptor-port/docs/file-map.md')
  leftAsGitMarked(c, 'raptor-port/docs/file-map.md', c.run(), before)
}))
/* ROUND 3 (the host's guardrail after the narrow re-read, 8 Nov 26 — Astra re-read 2 and its mirror): a note could still
   move under the wrong day heading, so a day heading added on EITHER side since the base leaves the whole log for the
   chat — which note goes under which day is never guessed */
const leftWholeForDays = r => {
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /LEFT for you in \.claude\/skill-observations\/log\.md:\n\s+- left whole — .*changed the day headings/)
}
test('skill log: a day heading both sides opened is left whole (round 3; was settled — Astra 2)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + '## 2026-11-08\n\n' + obs(13, 'ours')),
    x => x.edit('.claude/skill-observations/log.md', t => t + '## 2026-11-08\n\n' + obs(11, 'main') + '## 2026-11-09\n\n' + obs(12, 'main later')))
  const before = c.read('.claude/skill-observations/log.md')
  leftWholeForDays(c.run())
  assert.equal(c.read('.claude/skill-observations/log.md'), before, 'git\'s own marks untouched')
}))
test('skill log: both sides opening different new days at one place is left whole (Astra 2)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + '## 2026-11-09\n\n' + obs(12, 'ours')), x => x.edit('.claude/skill-observations/log.md', t => t + '## 2026-11-08\n\n' + obs(11, 'main')))
  leftWholeForDays(c.run())
}))
test('skill log: a day heading only this branch added is left whole (Astra re-read 2)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + '## 2026-11-08\n\n' + obs(12, 'ours on the new day')), x => x.edit('.claude/skill-observations/log.md', t => t + obs(11, 'main under the old day')))
  const before = c.read('.claude/skill-observations/log.md')
  leftWholeForDays(c.run())
  assert.equal(c.read('.claude/skill-observations/log.md'), before, 'git\'s own marks untouched')
}))
/* ROUND 4 (Astra r3-2, Opus r3-1, 9 Nov 26): the count of day headings missed a heading MOVED (the same count) and one
   REMOVED (a skill review archiving a whole day) — each carried a new note of the other side under another day. Now the
   log is left whole when either side's day headings, with the base notes under each, differ from the base's at all */
const LOG2 = '# Skill Observation Log\n\nObservations captured during task-oriented work.\n\n## 2026-11-07\n\n' + obs(10, 'ten') + '## 2026-11-08\n\n' + obs(20, 'twenty')
const moved = '# Skill Observation Log\n\nObservations captured during task-oriented work.\n\n## 2026-11-07\n\n## 2026-11-08\n\n' + obs(10, 'ten') + obs(11, 'ours') + obs(20, 'twenty')
const added12 = LOG2.replace(obs(20, 'twenty'), '').replace('## 2026-11-08', obs(12, 'main') + '## 2026-11-08').replace(/$/, obs(20, 'twenty'))
test('skill log: a day heading moved on this branch is left whole (round 4 — Astra r3-2)', withRepo({ '.claude/skill-observations/log.md': LOG2 }, c => {
  c.sides(x => x.write('.claude/skill-observations/log.md', moved), x => x.write('.claude/skill-observations/log.md', added12))
  const before = c.read('.claude/skill-observations/log.md')
  leftWholeForDays(c.run())
  assert.equal(c.read('.claude/skill-observations/log.md'), before, 'git\'s own marks untouched')
}))
test('skill log: a day heading moved on main is left whole (round 4 — Astra r3-2, its mirror)', withRepo({ '.claude/skill-observations/log.md': LOG2 }, c => {
  c.sides(x => x.write('.claude/skill-observations/log.md', added12), x => x.write('.claude/skill-observations/log.md', moved))
  leftWholeForDays(c.run())
}))
const DAYS3 = '# Skill Observation Log\n\n## D1\n\n' + obs(9, 'nine') + '## D2\n\n' + obs(10, 'ten')
test('skill log: a day removed whole on this branch while main adds a note under it is left whole (round 4 — Opus r3-1 dayrm)', withRepo({ '.claude/skill-observations/log.md': DAYS3 }, c => {
  c.sides(x => x.write('.claude/skill-observations/log.md', '# Skill Observation Log\n\n## D1\n\n' + obs(9, 'nine')), x => x.write('.claude/skill-observations/log.md', DAYS3 + obs(11, 'main under D2')))
  leftWholeForDays(c.run())
}))
test('skill log: a middle day removed whole, a note added under it on main, is left whole (round 4 — Opus r3-1 dayrm2)', withRepo({ '.claude/skill-observations/log.md': DAYS3 + '## D3\n\n' + obs(12, 'twelve') }, c => {
  c.sides(x => x.write('.claude/skill-observations/log.md', '# Skill Observation Log\n\n## D1\n\n' + obs(9, 'nine') + '## D3\n\n' + obs(12, 'twelve')),
    x => x.write('.claude/skill-observations/log.md', DAYS3 + obs(11, 'main under D2') + '## D3\n\n' + obs(12, 'twelve')))
  leftWholeForDays(c.run())
}))
test('skill log: a day heading only main added is left whole (Astra re-read 2, its mirror)', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  c.sides(x => x.edit('.claude/skill-observations/log.md', t => t + obs(12, 'ours under the old day')), x => x.edit('.claude/skill-observations/log.md', t => t + '## 2026-11-08\n\n' + obs(11, 'main on the new day')))
  leftWholeForDays(c.run())
}))
const OUT0 = '# Outstanding\n\n## Priority list\n\n- [ALPHA] alpha\n- [BRAVO] bravo\n\n## Items\n\n### [ALPHA] a\n\n### [BRAVO] b\n'
test('backlog: an item line removed on one side and a line added beside it on the other is left, never revived (Astra 8, Opus 8)', withRepo({ 'OUTSTANDING.md': OUT0 }, c => {
  c.sides(x => x.edit('OUTSTANDING.md', t => t.replace('- [ALPHA] alpha\n', '')), x => x.edit('OUTSTANDING.md', t => t.replace('- [ALPHA] alpha\n', '- [ALPHA] alpha\n- [NEW] new\n')))
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /LEFT for you in OUTSTANDING\.md/)
}))

/* ---------- other files, the rulings, the checks ---------- */
test('app code is listed, not touched; a rulings file gets the next command', withRepo({ 'raptor-port/src/a.ts': 'export const a = 1\n', '.claude/rules/decisions/x.md': '| D1 | one |\n', 'HANDOFF.md': H0 }, c => {
  c.sides(x => { x.write('raptor-port/src/a.ts', 'export const a = 2\n'); x.write('.claude/rules/decisions/x.md', '| D1 | ours |\n'); x.edit('HANDOFF.md', t => t.replace('## Now\n\n', '## Now\n\n' + block('claude/n1', '- n1'))) },
    x => { x.write('raptor-port/src/a.ts', 'export const a = 3\n'); x.write('.claude/rules/decisions/x.md', '| D1 | theirs |\n'); x.edit('HANDOFF.md', t => t.replace('## Now\n\n', '## Now\n\n' + block('claude/n2', '- n2'))) })
  const code = c.read('raptor-port/src/a.ts')
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.equal(c.read('raptor-port/src/a.ts'), code)
  assert.match(r.out, /not a record file — yours to settle: raptor-port\/src\/a\.ts/)
  assert.match(r.out, /git add HANDOFF\.md\), then run:\n\s+node raptor-port\/scripts\/backlog-archive\.mjs --rulings --merge/)
  assert.ok(!r.ran)
}))

test('a merge that ended clean still runs the checks (Astra 2, Opus 4)', withRepo({ 'HANDOFF.md': H0 }, c => {
  const st = c.sides(x => x.edit('HANDOFF.md', t => t.replace('- a line', '- a, ours')), x => x.edit('HANDOFF.md', t => t.replace('- finished, merged', '- merged, theirs')))
  assert.equal(st, 0)
  const r = c.run()
  assert.equal(r.code, 0, r.out); assert.ok(r.ran); assert.match(r.out, /0 unmerged path/)
}))

test('a check already red on the commit being merged in is not counted (Opus 7)', withRepo({ 'HANDOFF.md': H0 }, c => {
  c.sides(x => x.edit('HANDOFF.md', t => t.replace('## Now\n\n', '## Now\n\n' + block('claude/n1', '- n1')).replace('- a line', '- a, ours')),
    x => { x.edit('HANDOFF.md', t => t.replace('## Now\n\n', '## Now\n\n' + block('claude/n2', '- n2')).replace('- b line', '- b, theirs')); x.write('CHECK-FAIL-docsize', 'an old failure on main') })
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /red the same way on the commit being merged in — not counted/)
  assert.match(c.read('HANDOFF.md'), /- a, ours[\s\S]*- b, theirs/)
  assert.doesNotMatch(c.read('HANDOFF.md'), /^<{7}/m)
}))

test('a NEW check failure puts every settled file back to git\'s conflicted state and names it', withRepo({ 'HANDOFF.md': H0, 'CHECK-WORDS-docsize': 'ALPHA-EDIT BETA-EDIT' }, c => {
  c.sides(x => x.write('HANDOFF.md', handoff([block('claude/n1', '- n1'), block('claude/a', '- a ALPHA-EDIT'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])),
    x => x.write('HANDOFF.md', handoff([block('claude/n2', '- n2'), block('claude/a', '- a line'), block('claude/b', '- b BETA-EDIT'), block('claude/merged', '- finished, merged')])))
  const r = c.run()
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /npm run docsize — a NEW failure:\n\s+both words together/)
  assert.match(c.read('HANDOFF.md'), /^<{7} /m, 'put back to git\'s conflicted state')
  assert.match(r.out, /back to git's conflicted state: HANDOFF\.md/)
}))

/* ---------- the replay (records-merge-replay.mjs) ---------- */
/* Astra 6, Opus 8 (the code read, 8 Nov 26): the replay skipped a file settled in part, and could not fail. Here a
   stand-in step settles HANDOFF.md in part — one block left in git's marks — and DOUBLES a block it settled: the replay
   must compare that settled block, name the doubling and exit 1; with the stand-in writing it once, the replay passes. */
test('the replay compares the records of a file settled in part, and fails on a doubled one (Astra 6, Opus 8)', () => {
  const c = makeRepo({ 'HANDOFF.md': H0 })
  try {
    const ours = handoff([block('claude/n1', '- n1'), block('claude/a', '- a, ours'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])
    const theirs = handoff([block('claude/n2', '- n2'), block('claude/a', '- a, theirs'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])
    c.sides(x => x.write('HANDOFF.md', ours), x => x.write('HANDOFF.md', theirs))
    const p1 = c.git('rev-parse', 'HEAD').trim(), p2 = c.git('rev-parse', 'main').trim()
    /* the chat's own merge */
    c.write('HANDOFF.md', handoff([block('claude/n1', '- n1'), block('claude/n2', '- n2'), block('claude/a', '- a, both'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')]))
    c.git('add', '-A'); c.git('commit', '-q', '-m', 'the chat\'s merge')
    const merge = c.git('rev-parse', 'HEAD').trim()
    c.write('raptor-port/scripts/records-merge-replay.mjs', readFileSync(join(HERE, 'records-merge-replay.mjs'), 'utf8'))
    c.write('raptor-port/scripts/records-merge-replay.json', JSON.stringify({ window: { since: '2026-11-08T00:00:00+08:00', until: '2099-01-01T00:00:00+08:00', by: 'a test' }, merges: [{ merge, p1, p2, committed: 'x', clashed: ['HANDOFF.md'] }] }))
    const left = '<<<<<<< HEAD\n<!-- now:claude/a -->\n### `claude/a`\n- a, ours\n<!-- /now -->\n\n=======\n<!-- now:claude/a -->\n### `claude/a`\n- a, theirs\n<!-- /now -->\n\n>>>>>>> main\n'
    const stand = text => `import { writeFileSync } from 'node:fs'\nwriteFileSync('HANDOFF.md', ${JSON.stringify(text)})\nconsole.log('records-merge: 1 unmerged path(s)\\n  settled: HANDOFF.md (in part)\\n  LEFT for you in HANDOFF.md:\\n    - the ## Now block for claude/a')\nprocess.exit(2)\n`
    const settled = (...bs) => `# HANDOFF\n\nRead this first.\n\n## Now\n\n${bs.join('')}${left}${block('claude/b', '- b line')}${block('claude/merged', '- finished, merged')}## Next, in order\n\n1. the order\n\n## Gate baseline\n\nGate: 100 green (7 Nov).\n\n## Standing constraints\n\n- none\n`
    const sheet = join(c.dir, 'sheet.md'), run = () => spawnSync(process.execPath, ['raptor-port/scripts/records-merge-replay.mjs', '--out', sheet], { cwd: c.dir, encoding: 'utf8' })
    c.write('raptor-port/scripts/records-merge.mjs', stand(settled(block('claude/n1', '- n1'), block('claude/n2', '- n2'), block('claude/n1', '- n1'))))
    c.git('add', '-A'); c.git('commit', '-q', '-m', 'the replay and a stand-in step')
    const bad = run()
    assert.equal(bad.status, 1, bad.stdout + bad.stderr)
    /* the marker as an identity, and its three lines that are not blank by the every-line guard (round 3) */
    assert.match(bad.stderr, /FAILED — 4 failure\(s\)/)
    assert.match(bad.stderr, /every line — "- n1" stands 2 times in the step's file; the chat's 1/)
    assert.match(bad.stderr, /now markers — "<!-- now:claude\/n1 -->" stands 2 times in the step's file; the chat's 1, the first parent's 1, the second's 0/)
    assert.match(readFileSync(sheet, 'utf8'), /HANDOFF\.md \(part: \d+ =, 1 ≠, 1 left\)/)
    assert.match(readFileSync(join(c.dir, 'sheet-diffs.md'), 'utf8'), /Record "now:claude\/n1 \(2\)"/)
    c.write('raptor-port/scripts/records-merge.mjs', stand(settled(block('claude/n1', '- n1'), block('claude/n2', '- n2'))))
    c.git('add', '-A'); c.git('commit', '-q', '-m', 'the stand-in writes each block once')
    const good = run()
    assert.equal(good.status, 0, good.stdout + good.stderr)
    assert.match(readFileSync(sheet, 'utf8'), /HANDOFF\.md \(part: \d+ =, 0 ≠, 1 left\)/)
  } finally { c.done() }
})

/* the narrow re-read (Astra re-read 3, Opus re-read 6, 8 Nov 26): the replay's fail rule could not see a step that
   crashed, a doubled walk-ledger row (no ledger identity), nor a doubled line with no identity at all (a file-map row).
   Round 3: a crash fails the run; the ledger rows are an identity again; and every line that is not blank, held by the
   step's file more often than by the chat's AND by each parent, fails it (only a renumbered heading line is exempt). */
function replayOne(f, base, ours, theirs, chat, stepText, stepCode = 0) {
  const c = makeRepo({ [f]: base })
  try {
    c.sides(x => x.write(f, ours), x => x.write(f, theirs))
    const p1 = c.git('rev-parse', 'HEAD').trim(), p2 = c.git('rev-parse', 'main').trim()
    c.write(f, chat); c.git('add', '-A'); c.git('commit', '-q', '-m', 'the chat\'s merge')
    const merge = c.git('rev-parse', 'HEAD').trim()
    c.write('raptor-port/scripts/records-merge-replay.mjs', readFileSync(join(HERE, 'records-merge-replay.mjs'), 'utf8'))
    c.write('raptor-port/scripts/records-merge-replay.json', JSON.stringify({ window: { since: '2026-11-08T00:00:00+08:00', until: '2099-01-01T00:00:00+08:00', by: 'a test' }, merges: [{ merge, p1, p2, committed: 'x', clashed: [f] }] }))
    c.write('raptor-port/scripts/records-merge.mjs', typeof stepCode === 'string' ? stepCode : stepCode === 1
      ? `console.error('records-merge: something broke'); process.exit(1)\n`
      : `import { writeFileSync } from 'node:fs'\nwriteFileSync(${JSON.stringify(f)}, ${JSON.stringify(stepText)})\nconsole.log('records-merge: 1 unmerged path(s)\\n  settled: ${f}')\n`)
    c.git('add', '-A'); c.git('commit', '-q', '-m', 'the replay and a stand-in step')
    const r = spawnSync(process.execPath, ['raptor-port/scripts/records-merge-replay.mjs', '--out', join(c.dir, 'sheet.md')], { cwd: c.dir, encoding: 'utf8' })
    return { code: r.status, out: r.stdout + r.stderr }
  } finally { c.done() }
}
const L2 = LEDGER0.replace('<!-- /ledger', '| 8 Nov | ours | found 0 |\n<!-- /ledger'), L3 = LEDGER0.replace('<!-- /ledger', '| 8 Nov | theirs | found 2 |\n<!-- /ledger')
const LBOTH = LEDGER0.replace('<!-- /ledger', '| 8 Nov | ours | found 0 |\n| 8 Nov | theirs | found 2 |\n<!-- /ledger')
test('the replay fails when a replayed merge crashed (Astra re-read 3, Opus re-read 6)', () => {
  const r = replayOne('raptor-port/docs/walk-ledger.md', LEDGER0, L2, L3, LBOTH, '', 1)
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /FAILED[\s\S]*stopped with an error/)
})
/* ROUND 4 (Astra r3-4, 9 Nov 26): only status 1 counted as a crash, and the diagnostic text itself was the flag — a
   step ending with status 7 and no output, or killed by a signal, passed and was counted as everything settled */
for (const [name, src] of [['status 7 and no output', 'process.exit(7)\n'], ['a signal', "process.kill(process.pid, 'SIGKILL')\n"]]) {
  test(`the replay fails when the step ends with ${name}, never counting it settled (round 4 — Astra r3-4)`, () => {
    const r = replayOne('raptor-port/docs/walk-ledger.md', LEDGER0, L2, L3, LBOTH, '', src)
    assert.equal(r.code, 1, r.out)
    assert.match(r.out, /FAILED[\s\S]*the step stopped with an error — \S/)
  })
}
test('the replay fails on a doubled walk-ledger row (the ledger rows identity, restored — Opus re-read 6)', () => {
  const r = replayOne('raptor-port/docs/walk-ledger.md', LEDGER0, L2, L3, LBOTH, LBOTH.replace('<!-- /ledger', '| 8 Nov | ours | found 0 |\n<!-- /ledger'))
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /ledger rows — "\| 8 Nov \| ours \| found 0 \|" stands 2 times in the step's file; the chat's 1/)
  const ok = replayOne('raptor-port/docs/walk-ledger.md', LEDGER0, L2, L3, LBOTH, LBOTH)
  assert.equal(ok.code, 0, ok.out)
})
test('the replay fails on any doubled line, one with no identity among them — a file-map row (Opus re-read 6)', () => {
  const F2 = FMAP0 + '| o.ts | o |\n', F3 = FMAP0 + '| t.ts | t |\n', FBOTH = FMAP0 + '| o.ts | o |\n| t.ts | t |\n'
  const r = replayOne('raptor-port/docs/file-map.md', FMAP0, F2, F3, FBOTH, FBOTH + '| o.ts | o |\n')
  assert.equal(r.code, 1, r.out)
  assert.match(r.out, /every line — "\| o\.ts \| o \|" stands 2 times in the step's file; the chat's 1, the first parent's 1, the second's 0/)
})
/* the host's ruling after round 3's replay (8 Nov 26, option 2): a line BOTH sides added — a handoff block's closing
   line when each side adds a block — stands base + 2 times in a correct merge, more than in either parent; the chat's
   file may hold fewer (0db7d583b lost a closer, 8b54a2cd5 dropped a merged branch's block). Bounded by the base, that
   is no failure; a doubled row or block still is (the regressions above) */
test('the replay does not fail on a line both sides added, standing base + 2 times (the host\'s option 2)', () => {
  const ours = handoff([block('claude/n1', '- n1'), block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])
  const theirs = handoff([block('claude/n2', '- n2'), block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])
  const both = handoff([block('claude/n1', '- n1'), block('claude/n2', '- n2'), block('claude/a', '- a line'), block('claude/b', '- b line'), block('claude/merged', '- finished, merged')])
  /* the chat kept only this branch's new block: its file holds the closing line base + 1 times, the step's base + 2 */
  const r = replayOne('HANDOFF.md', H0, ours, theirs, ours, both)
  assert.equal(r.code, 0, r.out)
})

/* ---------- [RECORDS-MERGE-SAME-ADD] round 2 (chat 443, 16 Dec 26): the two blind reads' finds, each reproduced by the
   host on a real merge ---------- */
const L = '.claude/skill-observations/log.md'
const shared = n => obs(n, 'shared', 'S')
/* pins: a second run after a fetch brought a higher number keeps the numbers the first run gave two notes of one title */
test('skill log: a run after a fetch keeps the numbers an earlier run gave two notes sharing a title ([RECORDS-MERGE-SAME-ADD] round 2, reader B 3)', withRepo({ [L]: LOG0 }, c => {
  c.git('checkout', '-q', '--detach'); c.edit(L, t => t + obs(40, 'later', 'x')); c.commit('later')
  const later = c.git('rev-parse', 'HEAD').trim(); c.git('checkout', '-q', 'main')
  c.sides(x => x.edit(L, t => t + shared(20) + obs(11, 'clash', 'a') + obs(12, 'clash', 'b')), x => x.edit(L, t => t + shared(13) + obs(11, 'main', 'm') + obs(12, 'main', 'k')))
  const first = c.run()
  assert.equal(first.code, 0, first.out)
  const once = c.read(L)
  c.git('update-ref', 'refs/remotes/origin/later', later)
  const again = c.run()
  assert.equal(again.code, 0, again.out)
  assert.match(again.out, /already settled by an earlier run/)
  assert.equal(c.read(L), once)
}))
/* pins: a number past what can be counted exactly never yields one number twice — the log is left whole */
test('skill log: a note number too large to count past leaves the log whole, no note overwritten ([RECORDS-MERGE-SAME-ADD] round 2, reader B 4)', withRepo({ [L]: LOG0 }, c => {
  c.sides(x => x.edit(L, t => t + obs(11, 'branch A', 'apple') + obs(12, 'branch B', 'pear') + shared('9007199254740991')), x => x.edit(L, t => t + obs(11, 'main A', 'blue') + obs(12, 'main B', 'red') + shared(13)))
  const before = c.read(L)
  const r = c.run()
  assert.equal(r.code, 2, r.out + '\n' + c.read(L))
  assert.equal(c.read(L), before)
}))
/* pins: this branch's own note keeps its side of a note both sides added, the copy standing as main's for placing */
test('skill log: a branch note between a dropped copy\'s neighbours keeps its place ([RECORDS-MERGE-SAME-ADD] round 2, reader A 1)', withRepo({ [L]: LOG0 }, c => {
  const first = obs(11, 'first', 'x'), middle = obs(12, 'middle', 'y'), last = obs(14, 'last', 'z')
  assert.equal(c.sides(x => x.write(L, LOG0 + first + middle + obs(13, 'last', 'z')), x => x.write(L, LOG0 + first + last)), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), LOG0 + first + middle + last)
}))
/* pins: the never-closed code block check reads lines as the cutter does, a carriage return before the line end included */
test('skill log: a stray fence on a line ending in a carriage return leaves the log whole ([RECORDS-MERGE-SAME-ADD] round 2, reader A 3)', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, LOG0 + obs(11, 'shared', 'same') + obs(13, 'branch', '~~~\r')), x => x.write(L, LOG0 + obs(12, 'shared', 'same') + obs(14, 'main', '~~~\r') + obs(16, 'after', 'text'))), 1)
  const before = c.read(L)
  leftWholeForFence(c.run())
  assert.equal(c.read(L), before)
}))
/* pins: a second run knows its own earlier renumbering by each note's whole text, not its title alone */
test('skill log: a second run is seen as the earlier run when two renumbered notes share a title ([RECORDS-MERGE-SAME-ADD] round 2, reader A 5)', withRepo({ [L]: LOG0 }, c => {
  const ours = LOG0 + obs(11, 'shared', 'same') + obs(12, 'T', 'one') + obs(13, 'T', 'two') + obs(14, 'V', 'three')
  const main = LOG0 + obs(12, 'P', 'p') + obs(13, 'Q', 'q') + obs(14, 'main', 'upstream') + obs(15, 'shared', 'same')
  assert.equal(c.sides(x => x.write(L, ours), x => x.write(L, main)), 1)
  const first = c.run()
  assert.equal(first.code, 0, first.out)
  const once = c.read(L)
  const again = c.run()
  assert.equal(again.code, 0, again.out)
  assert.match(again.out, /already settled by an earlier run/)
  assert.equal(c.read(L), once)
}))
/* pins: notes both sides added, held in a different order on each, are not placed by guess — the log is left whole */
test('skill log: the same new notes in different orders on the two sides leave the log whole ([RECORDS-MERGE-SAME-ADD] round 2, the fix for reader A 1)', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, LOG0 + obs(11, 'one', 'a') + obs(12, 'mine', 'x') + obs(13, 'two', 'b')), x => x.write(L, LOG0 + obs(21, 'two', 'b') + obs(22, 'one', 'a'))), 1)
  const before = c.read(L)
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /left whole — both sides hold the same new notes in different orders/)
  assert.equal(c.read(L), before)
}))

/* ---------- [RECORDS-MERGE-SAME-ADD] round 3 (chat 443, 16 Dec 26): the original fault came back in the commonest
   shape, so the design was rethought before the fix. The finds of round 2's two blind reads, each reproduced by the
   host on a real merge: C = the Fable reader, D = the Opus reader ---------- */
const endOne = t => t.replace(/\n\n$/, '\n')
const onceShared = (c, r) => { const log = c.read(L); assert.equal(r.code, 0, r.out); assert.equal((log.match(/: shared\n/g) || []).length, 1, log) }
const leftWholeForPlace = (c, before, r) => {
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /left whole — both sides added Observation \d+ .*where it and the notes around it go is yours to judge/)
  assert.equal(c.read(L), before)
}
/* pins: a copy under another day than main's note is kept once, on main's day — this branch's next note is never taken
   there with it (left whole until [RECORDS-MERGE-READS-443] 6) */
test('skill log: a note both sides added, under a different day on each (numbers clashing), is kept once on main\'s day, this branch\'s next note staying on its own ([RECORDS-MERGE-SAME-ADD] round 3, reader C 1)', withRepo({ [L]: DAYS3 }, c => {
  const X = n => obs(n, 'shared', 'S')
  const ours = '# Skill Observation Log\n\n## D1\n\n' + obs(9, 'nine') + X(11) + obs(12, 'mine', 'x') + '## D2\n\n' + obs(10, 'ten') + obs(13, 'zed', 'z')
  assert.equal(c.sides(x => x.write(L, ours), x => x.write(L, DAYS3 + obs(11, 'other', 'm') + X(12))), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), '# Skill Observation Log\n\n## D1\n\n' + obs(9, 'nine') + obs(14, 'mine', 'x') + '## D2\n\n' + obs(10, 'ten') + obs(11, 'other', 'm') + X(12) + obs(13, 'zed', 'z'))
}))
/* pins: a note that is the file's last on main (one line end, no blank line) is still its copy's match; the clash renumbers only "mine" */
test('skill log: a note both sides added, the file\'s last on main, is kept once beside a number clash ([RECORDS-MERGE-SAME-ADD] round 3, reader C 2)', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, endOne(LOG0 + obs(11, 'shared', 'S') + obs(12, 'mine', 'x'))), x => x.write(L, endOne(LOG0 + obs(11, 'other', 'm') + obs(12, 'shared', 'S')))), 1)
  const r = c.run()
  onceShared(c, r)
  assert.equal(c.read(L), endOne(LOG0 + obs(11, 'other', 'm') + obs(12, 'shared', 'S') + obs(13, 'mine', 'x')))
  assert.match(r.out, /kept once in .*this branch's Observation 11 "shared" is main's Observation 12/)
}))
/* pins: the same with no number clash at all — the live log's everyday shape */
test('skill log: a note both sides added, the file\'s last on main, is kept once with no number clash ([RECORDS-MERGE-SAME-ADD] round 3, reader C 2)', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, endOne(LOG0 + obs(13, 'shared', 'S') + obs(14, 'mine', 'x'))), x => x.write(L, endOne(LOG0 + obs(12, 'shared', 'S')))), 1)
  onceShared(c, c.run())
  assert.equal(c.read(L), endOne(LOG0 + obs(12, 'shared', 'S') + obs(14, 'mine', 'x')))
}))
/* pins: under ONE number, a pair differing only in how it ends is one note — not renumbered against itself, nothing reported */
test('skill log: a note both sides added under one number, the file\'s last on this branch, is not renumbered against itself ([RECORDS-MERGE-SAME-ADD] round 3, reader C 2)', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, endOne(LOG0 + obs(12, 'mine', 'x') + obs(13, 'shared', 'S'))), x => x.write(L, endOne(LOG0 + obs(12, 'other', 'm') + obs(13, 'shared', 'S') + obs(14, 'more', 'k')))), 1)
  const r = c.run()
  onceShared(c, r)
  assert.doesNotMatch(r.out, /kept once|Observation 13 →/)
  assert.match(r.out, /Observation 12 → 15 "mine"/)
}))
/* pins: the two sides putting the shared note after a different earlier note of ONE day leaves the log too */
test('skill log: a note both sides added at different places in one day leaves the log whole ([RECORDS-MERGE-SAME-ADD] round 3, the rethink)', withRepo({ [L]: LOG0 }, c => {
  const nine = obs(9, 'nine', 'body nine', 'a line ending in a carriage return\r'), ten = obs(10, 'ten', 'body ten')
  assert.equal(c.sides(x => x.write(L, LOG0.replace(ten, obs(11, 'shared', 'S') + obs(12, 'mine', 'x') + ten) + obs(14, 'tail', 't')), x => x.write(L, LOG0 + obs(13, 'shared', 'S'))), 1)
  assert.ok(LOG0.endsWith(nine + ten))
  const before = c.read(L)
  leftWholeForPlace(c, before, c.run())
}))
/* pins: line ends of a carriage return and a line feed — the match ignores only the endings that END the note */
test('skill log: a note both sides added in a log of carriage-return line ends, the file\'s last on main, is kept once ([RECORDS-MERGE-SAME-ADD] round 3, the rethink)', withRepo({ [L]: LOG0.replace(/\n/g, '\r\n') }, c => {
  const crlf = t => endOne(t).replace(/\n/g, '\r\n')
  assert.equal(c.sides(x => x.write(L, crlf(LOG0 + obs(11, 'shared', 'S') + obs(12, 'mine', 'x'))), x => x.write(L, crlf(LOG0 + obs(11, 'other', 'm') + obs(12, 'shared', 'S')))), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  const log = c.read(L)
  assert.equal((log.match(/: shared\r\n/g) || []).length, 1, log)
  assert.match(log, /### Observation 13: mine\r\n/)
}))
/* pins: a second run takes the first free number among notes that are word-for-word twins, instead of a fresh one */
test('skill log: a run after a fetch keeps the numbers of two renumbered notes that are word for word the same ([RECORDS-MERGE-SAME-ADD] round 3, reader C 3)', withRepo({ [L]: LOG0 }, c => {
  c.git('checkout', '-q', '--detach'); c.edit(L, t => t + obs(40, 'later', 'x')); c.commit('later')
  const later = c.git('rev-parse', 'HEAD').trim(); c.git('checkout', '-q', 'main')
  c.sides(x => x.edit(L, t => t + obs(11, 'T', 'a') + obs(12, 'T', 'a')), x => x.edit(L, t => t + obs(11, 'main', 'm') + obs(12, 'main', 'k')))
  const first = c.run(); assert.equal(first.code, 0, first.out); const once = c.read(L)
  c.git('update-ref', 'refs/remotes/origin/later', later)
  const again = c.run()
  assert.match(again.out, /already settled by an earlier run/); assert.equal(c.read(L), once)
}))
/* pins: a line of seven "=" in a note is the note's own text when the working copy is read back, not a conflict mark */
test('skill log: a run after a fetch keeps the number of a renumbered note holding a line like a conflict mark ([RECORDS-MERGE-SAME-ADD] round 3, reader C 4)', withRepo({ [L]: LOG0 }, c => {
  c.git('checkout', '-q', '--detach'); c.edit(L, t => t + obs(40, 'later', 'x')); c.commit('later')
  const later = c.git('rev-parse', 'HEAD').trim(); c.git('checkout', '-q', 'main')
  c.sides(x => x.edit(L, t => t + obs(11, 'T', 'Title', '=======', 'text')), x => x.edit(L, t => t + obs(11, 'main', 'm')))
  const first = c.run(); assert.equal(first.code, 0, first.out); const once = c.read(L)
  c.git('update-ref', 'refs/remotes/origin/later', later)
  const again = c.run()
  assert.match(again.out, /already settled by an earlier run/); assert.equal(c.read(L), once)
}))
/* pins: main's last note kept once with this branch's note after it, and a second run knows that file as its own */
test('skill log: a note both sides added, the file\'s last on main, is kept once and a second run changes nothing ([RECORDS-MERGE-SAME-ADD] round 3, reader D 1)', withRepo({ [L]: LOG0 }, c => {
  const s = n => obs(n, 'shared finding', 'the same body')
  assert.equal(c.sides(x => x.write(L, LOG0 + s(11) + obs(12, 'mine', 'x')), x => x.write(L, LOG0 + obs(11, 'main eleven', 'm') + s(13).replace(/\n$/, ''))), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal((c.read(L).match(/the same body/g) || []).length, 1, c.read(L))
  const again = c.run(); assert.equal(again.code, 0, again.out); assert.match(again.out, /already settled/)
}))
/* pins: the mirror — the copy is the file's last on this branch, main's note has another after it */
test('skill log: a note both sides added, the file\'s last on this branch and followed by a note on main, is kept once ([RECORDS-MERGE-SAME-ADD] round 3, reader D 1)', withRepo({ [L]: LOG0 }, c => {
  const s = n => obs(n, 'shared finding', 'the same body')
  assert.equal(c.sides(x => x.write(L, LOG0 + obs(11, 'mine', 'x') + s(12).replace(/\n$/, '')), x => x.write(L, LOG0 + s(14) + obs(15, 'main later', 'm'))), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal((c.read(L).match(/the same body/g) || []).length, 1, c.read(L))
}))
const DAYSD = '# Skill Observation Log\n\n## D1\n\n' + obs(9, 'nine', 'n') + '## D2\n\n' + obs(10, 'ten', 't')
/* pins: the same with no number clash on the shared note (left whole until [RECORDS-MERGE-READS-443] 6) */
test('skill log: a note both sides added under a different day on each side is kept once on main\'s day, never moving this branch\'s note across a day ([RECORDS-MERGE-SAME-ADD] round 3, reader D 2)', withRepo({ [L]: DAYSD }, c => {
  const s = n => obs(n, 'shared', 'S')
  assert.equal(c.sides(x => x.write(L, DAYSD.replace('## D2', s(11) + obs(12, 'mine', 'x') + '## D2') + obs(13, 'other', 'o')), x => x.write(L, DAYSD + s(13))), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), DAYSD.replace('## D2', obs(12, 'mine', 'x') + '## D2') + s(13) + obs(14, 'other', 'o'))
}))

/* pins: the same note under ONE number at different places in one day leaves the log — round 2 settled this shape and
   moved this branch's "mine" after note 10 (round 3's Opus reader, E6; added by the host, chat 443) */
test('skill log: a note both sides added under one number, at different places in one day, leaves the log whole ([RECORDS-MERGE-SAME-ADD] round 3, reader E6)', withRepo({ [L]: LOG0 }, c => {
  const ten = obs(10, 'ten', 'body ten'), S = obs(11, 'shared', 'S body')
  assert.equal(c.sides(x => x.write(L, LOG0.replace(ten, S + obs(12, 'mine', 'x') + ten) + obs(13, 'tail', 't')), x => x.write(L, LOG0 + S)), 1)
  const before = c.read(L)
  leftWholeForPlace(c, before, c.run())
}))

/* ---------- [RECORDS-MERGE-READS-443] (chat 537, 23 Dec 26): what the reads of [RECORDS-MERGE-SAME-ADD] left for
   later, each reproduced by chat 443's host. (5), the note doubled by a merge with no clash, is a design of its own:
   docs/superpowers/plans/2026-12-23-records-merge-clean-doubles.md ---------- */
/* pins: main put a line above the citation, and an older line of the same words stands where the citation used to */
test('a citation outside the log is listed at the line main moved it to, not at an older line of the same words ([RECORDS-MERGE-READS-443] 1)', withRepo({ [L]: LOG0, 'notes.md': 'See Observation 11\nA\nB\nC\n' }, c => {
  c.sides(x => { x.edit(L, t => t + shared(11)); x.edit('notes.md', t => t + 'See Observation 11\n') }, x => { x.edit(L, t => t + shared(12)); x.edit('notes.md', t => 'top\n' + t) })
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('notes.md'), 'top\nSee Observation 11\nA\nB\nC\nSee Observation 11\n')
  assert.match(r.out, /notes\.md:6 cites Observation 11/)
  assert.doesNotMatch(r.out, /notes\.md:2 cites Observation 11/)
}))
/* pins: the line now standing at the old number may hold the same words too — the place is never guessed from them */
test('…nor at a line of the same words main put where the citation used to stand ([RECORDS-MERGE-READS-443] 1)', withRepo({ [L]: LOG0, 'notes.md': 'A\nB\nC\nD\nE\nF\nG\nSee Observation 11\nH\n' }, c => {
  assert.equal(c.sides(x => { x.edit(L, t => t + shared(11)); x.edit('notes.md', t => t + 'See Observation 11\n') }, x => { x.edit(L, t => t + shared(12)); x.edit('notes.md', t => 'one\ntwo\n' + t) }), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /notes\.md:12 cites Observation 11/)
  assert.doesNotMatch(r.out, /notes\.md:10 cites Observation 11/)
}))
/* pins: in a file git left in its marks, the line is where it stands among them */
test('…and in a file left in git\'s marks, at its line there ([RECORDS-MERGE-READS-443] 1)', withRepo({ [L]: LOG0, 'notes.md': 'See Observation 11\nA\nB\nC\n' }, c => {
  c.sides(x => { x.edit(L, t => t + shared(11)); x.edit('notes.md', t => t + 'See Observation 11\n') }, x => { x.edit(L, t => t + shared(12)); x.edit('notes.md', t => 'top\n' + t + 'theirs\n') })
  const r = c.run()
  assert.equal(r.code, 2, r.out)
  assert.equal(c.read('notes.md'), 'top\nSee Observation 11\nA\nB\nC\n<<<<<<< HEAD\nSee Observation 11\n=======\ntheirs\n>>>>>>> main\n')
  assert.match(r.out, /notes\.md:7 cites Observation 11/)
}))
/* pins: a citation in a block main moved elsewhere is found where the block now stands, not at an older line above it */
test('…and in a block main moved, where the block now stands ([RECORDS-MERGE-READS-443] 1)', withRepo({ [L]: LOG0, 'HANDOFF.md': handoff([block('claude/old', 'See Observation 11'), block('claude/a', '- a'), block('claude/b', '- b 1', '- b 2', '- b 3', '- b 4', '- b 5', '- b 6')]) }, c => {
  const [old, a, b] = [block('claude/old', 'See Observation 11'), block('claude/a', '- a', 'See Observation 11'), block('claude/b', '- b 1', '- b 2', '- b 3', '- b 4', '- b 5', '- b 6')]
  c.sides(x => { x.edit(L, t => t + shared(11)); x.write('HANDOFF.md', handoff([old, a, b])) }, x => { x.edit(L, t => t + shared(12)); x.write('HANDOFF.md', handoff([old, b, block('claude/a', '- a')])) })
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('HANDOFF.md'), handoff([old, b, a]))
  const at = c.read('HANDOFF.md').split('\n').lastIndexOf('See Observation 11') + 1
  assert.deepEqual([...r.out.matchAll(/HANDOFF\.md:(\S+) cites/g)].map(m => +m[1]), [at])
}))
/* pins: a citation taken out of the merged file by hand is gone — not listed, and no older line that says the same stands in for it */
test('…and one taken out by hand is not listed, nor an older line in its place ([RECORDS-MERGE-READS-443] 1)', withRepo({ [L]: LOG0, 'notes.md': 'See Observation 11\nA\nB\n' }, c => {
  c.sides(x => { x.edit(L, t => t + shared(11)); x.edit('notes.md', t => t + 'See Observation 11\n') }, x => x.edit(L, t => t + shared(12)))
  c.write('notes.md', 'See Observation 11\nA\nB\n')
  const r = c.run()
  assert.match(r.out, /kept once in/)
  assert.doesNotMatch(r.out, /look by hand/)
}))
/* the redesign after two blind reads (23 Dec 26, docs/superpowers/plans/2026-12-23-docs-check-redesign.md): a line is this
   branch's when the merged file adds it to main's copy, for the log and every other file alike */
const listed = (out, file) => [...out.matchAll(/look by hand: (\S+):(\d+) cites/g)].filter(m => m[1] === file).map(m => +m[2])
const holding = (c, file, words) => c.read(file).split('\n').flatMap((l, i) => (l.replace(/\r$/, '') === words ? [i + 1] : []))
/* pins: the same fault inside the log — an older note held the words, and its line was named */
test('skill log: a citation added to an old note is listed inside that note, not at an older note\'s line of the same words ([RECORDS-MERGE-READS-443] 1, redesign)', withRepo({ [L]: LOG0.replace('body nine', 'See Observation 11').replace('body ten', 'a\nb\nc\nd\ne') + obs(8, 'eight', 'z') }, c => {
  c.sides(x => x.edit(L, t => t.replace('d\ne', 'd\ne\nSee Observation 11') + shared(11)), x => x.edit(L, t => t.replace('a\nb', 'top\na\nb') + shared(12)))
  const r = c.run()
  const at = holding(c, L, 'See Observation 11')
  assert.deepEqual(at, [9, 20])
  assert.deepEqual(listed(r.out, L), [20], r.out)
}))
/* pins: main's own new line of the same words is never named for this branch's */
test('a citation in a block main moved is listed there, not at main\'s own new line of the same words ([RECORDS-MERGE-READS-443] 1, redesign)', withRepo({ [L]: LOG0, 'HANDOFF.md': handoff([block('claude/old', '- o'), block('claude/a', '- a'), block('claude/b', '- b 1', '- b 2', '- b 3', '- b 4', '- b 5', '- b 6')]) }, c => {
  const b = block('claude/b', '- b 1', '- b 2', '- b 3', '- b 4', '- b 5', '- b 6')
  c.sides(x => { x.edit(L, t => t + shared(11)); x.write('HANDOFF.md', handoff([block('claude/old', '- o'), block('claude/a', '- a', 'See Observation 11'), b])) },
    x => { x.edit(L, t => t + shared(12)); x.write('HANDOFF.md', handoff([block('claude/old', '- o', 'See Observation 11'), b, block('claude/a', '- a')])) })
  const r = c.run()
  const at = holding(c, 'HANDOFF.md', 'See Observation 11')
  assert.equal(at.length, 2)
  assert.deepEqual(listed(r.out, 'HANDOFF.md'), [at[1]], r.out)
}))
/* pins: under the name main gave the file, at its line there */
test('a citation in a file main renamed is listed under the new name ([RECORDS-MERGE-READS-443] 1, redesign)', withRepo({ [L]: LOG0, 'notes.md': 'A\nB\nC\nD\nE\nF\nG\nH\n' }, c => {
  c.sides(x => { x.edit(L, t => t + shared(11)); x.edit('notes.md', t => t + 'See Observation 11\n') }, x => { x.edit(L, t => t + shared(12)); x.git('mv', 'notes.md', 'moved.md'); x.edit('moved.md', t => 'top\n' + t) })
  const r = c.run()
  assert.deepEqual(holding(c, 'moved.md', 'See Observation 11'), [10])
  assert.deepEqual([listed(r.out, 'moved.md'), listed(r.out, 'notes.md')], [[10], []], r.out)
}))
/* pins: a dry run and a second run list the lines of the files as they will stand, so all three name the same ones */
test('a dry run, the run and a second run list the same lines ([RECORDS-MERGE-READS-443] 1, redesign)', withRepo({ [L]: LOG0, 'notes.md': 'A\nB\n', 'HANDOFF.md': handoff([block('claude/a', '- a line')]) }, c => {
  c.sides(x => { x.edit(L, t => t.replace('body nine', 'body nine\nSee Observation 11') + obs(11, 'ours eleven', 'see Observation 11') + obs(12, 'ours twelve', 'follows Observation 11')); x.edit('notes.md', t => t + 'See Observation 11\n'); x.edit('HANDOFF.md', t => t.replace('- a line', '- see Observation 11')) },
    x => { x.edit(L, t => t + obs(11, 'main eleven', 'main cites Observation 11')); x.edit('notes.md', t => 'top\n' + t); x.edit('HANDOFF.md', t => t.replace('Read this first.', 'Read this first.\n\nA new paragraph on main.')) })
  const lines = r => r.out.split('\n').filter(l => l.includes('look by hand'))
  const dry = c.run('--dry-run'), first = c.run(), again = c.run()
  assert.equal(first.code, 0, first.out)
  assert.match(again.out, /already settled by an earlier run/)
  assert.deepEqual(listed(first.out, L), [...holding(c, L, 'See Observation 11'), ...holding(c, L, 'see Observation 11'), ...holding(c, L, 'follows Observation 11')])
  assert.deepEqual([listed(first.out, 'notes.md'), listed(first.out, 'HANDOFF.md')], [holding(c, 'notes.md', 'See Observation 11'), holding(c, 'HANDOFF.md', '- see Observation 11')])
  assert.deepEqual(lines(dry), lines(first)); assert.deepEqual(lines(again), lines(first))
}))
/* pins: the two kinds of line that are main's already are not listed — in main's copy of a shared note, and one both sides added alike */
test('a citing line main holds too is not listed: inside the shared note, or added alike on both sides ([RECORDS-MERGE-READS-443] 1, redesign)', withRepo({ [L]: LOG0, 'notes.md': 'A\nB\n' }, c => {
  const S = n => obs(n, 'shared', 'S', 'see Observation 11')
  c.sides(x => { x.edit(L, t => t + S(11) + obs(14, 'later', 'follows Observation 11')); x.write('notes.md', 'A\nSee Observation 11\nB\n') },
    x => { x.edit(L, t => t + obs(11, 'main eleven', 'm') + S(12)); x.write('notes.md', 'A\nSee Observation 11\nB\n') })
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.deepEqual([listed(r.out, L), listed(r.out, 'notes.md')], [holding(c, L, 'follows Observation 11'), []], r.out)
}))
/* pins: the one doubt left — the same words on a line of main's, only blank lines between the two: one of them is named, once */
test('two lines of the same words, only blank lines between, this branch\'s and main\'s: one is listed ([RECORDS-MERGE-READS-443] 1, redesign)', withRepo({ [L]: LOG0, 'notes.md': 'P1\n\n\nP3\n' }, c => {
  c.sides(x => { x.edit(L, t => t + shared(11)); x.write('notes.md', 'P1\n\nSee Observation 11\n\n\nP3\n') }, x => { x.edit(L, t => t + shared(12)); x.write('notes.md', 'P1\n\n\nSee Observation 11\n\nP3\n') })
  c.write('notes.md', 'P1\n\nSee Observation 11\n\nSee Observation 11\n\nP3\n')
  const at = listed(c.run().out, 'notes.md')
  assert.equal(at.length, 1); assert.ok([3, 5].includes(at[0]), String(at))
}))
/* pins: a line inside a code block of the log is an example */
test('skill log: a fenced example is not listed ([RECORDS-MERGE-READS-443] 1, redesign)', withRepo({ [L]: LOG0 }, c => {
  c.sides(x => x.edit(L, t => t + shared(11) + obs(13, 'mine', '~~~', 'See Observation 11', '~~~', 'and Observation 11')), x => x.edit(L, t => t + obs(11, 'main', 'm') + shared(12)))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.deepEqual(listed(r.out, L), holding(c, L, 'and Observation 11'), r.out)
}))
/* pins: a heading that is the file's very last line, ended by a carriage return alone, is a heading */
test('skill log: a last heading ending in a lone carriage return is a note, kept once when both sides added it ([RECORDS-MERGE-READS-443] 2)', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, LOG0 + obs(13, 'branch', 'local') + '### Observation 19: same\r'), x => x.write(L, LOG0 + obs(14, 'main', 'upstream') + '### Observation 20: same\r')), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), LOG0 + obs(14, 'main', 'upstream') + obs(13, 'branch', 'local') + '### Observation 20: same\r')
  const again = c.run()
  assert.equal(again.code, 0, again.out); assert.match(again.out, /already settled by an earlier run/)
}))
/* pins: the second run knows the number it gave such a heading, though a fetch brought a higher one */
test('skill log: a run after a fetch keeps the number of a renumbered last heading ending in a lone carriage return ([RECORDS-MERGE-READS-443] 2)', withRepo({ [L]: LOG0 }, c => {
  c.git('checkout', '-q', '--detach'); c.edit(L, t => t + obs(40, 'later', 'x')); c.commit('later')
  const later = c.git('rev-parse', 'HEAD').trim(); c.git('checkout', '-q', 'main')
  assert.equal(c.sides(x => x.edit(L, t => t + '### Observation 11: mine\r'), x => x.edit(L, t => t + obs(11, 'main', 'm'))), 1)
  const first = c.run(); assert.equal(first.code, 0, first.out); const once = c.read(L)
  assert.equal(once, LOG0 + obs(11, 'main', 'm') + '### Observation 12: mine\r')
  c.git('update-ref', 'refs/remotes/origin/later', later)
  const again = c.run()
  assert.match(again.out, /already settled by an earlier run/); assert.equal(c.read(L), once)
}))
/* the redesign: one meaning of a line's end — whatever ends its lines, on either side, a note that says the same is one note */
const TAIL = obs(13, 'branch', 'local')
for (const [what, ours, main, kept] of [
  ['a last heading in a lone carriage return, main\'s with a carriage return and a line feed', TAIL + '### Observation 19: same\r', '### Observation 20: same\r\n\r\n' + obs(21, 'main', 'up'), null],
  ['a last body line in a lone carriage return', TAIL + '### Observation 19: t\n\nbody\r', '### Observation 20: t\n\nbody\n\n' + obs(21, 'main', 'up'), null],
  ['a whole copy in carriage returns and line feeds, main\'s in line feeds', TAIL + '### Observation 19: t\r\n\r\nbody\r', '### Observation 20: t\n\nbody\n\n' + obs(21, 'main', 'up'), null],
  ['main\'s last heading in a lone carriage return', '### Observation 19: same\n\n' + obs(22, 'branch', 'local'), obs(14, 'main', 'up') + '### Observation 20: same\r', obs(14, 'main', 'up') + '### Observation 20: same\r\n\n' + obs(22, 'branch', 'local')],
]) test('skill log: a note both sides added is kept once whatever ends its lines — ' + what + ' ([RECORDS-MERGE-READS-443] 2, redesign)', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, LOG0 + ours), x => x.write(L, LOG0 + main)), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), LOG0 + (kept ?? TAIL + main))   // main's copy, every byte of it
  const again = c.run()
  assert.equal(again.code, 0, again.out); assert.match(again.out, /already settled by an earlier run/)
}))
/* pins: under one number on another day, the copy was renumbered against itself and kept twice */
test('skill log: …and under one number on another day ([RECORDS-MERGE-READS-443] 2, redesign)', withRepo({ [L]: DAYSD }, c => {
  const main = DAYSD.replace('## D2', '### Observation 11: same\n\n## D2') + obs(14, 'main', 'text')
  assert.equal(c.sides(x => x.write(L, DAYSD + '### Observation 11: same\r'), x => x.write(L, main)), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), main)
}))
/* pins: a citing last line that ends so is found where it stands */
test('skill log: a citing last line ending in a lone carriage return is listed at its line ([RECORDS-MERGE-READS-443] 2, redesign)', withRepo({ [L]: LOG0 + endOne(obs(8, 'eight', 'z')) }, c => {
  c.sides(x => x.edit(L, t => t.replace('### Observation 8', obs(11, 'mine', 'm') + '### Observation 8') + 'See Observation 11\r'), x => x.edit(L, t => t.replace('### Observation 8', obs(11, 'main', 'M') + '### Observation 8')))
  const r = c.run()
  assert.deepEqual(listed(r.out, L), holding(c, L, 'See Observation 11'), r.out)
}))
/* pins: the fence reader is the document check's own and is not changed: a code block closed by such a line reads as never closed */
test('skill log: a code block whose closing line ends in a lone carriage return leaves the log whole ([RECORDS-MERGE-READS-443] 2, redesign)', withRepo({ [L]: LOG0 }, c => {
  c.sides(x => x.write(L, LOG0 + '### Observation 19: t\n\n~~~\n### Observation 9: example\n~~~\r'), x => x.write(L, LOG0 + obs(19, 'main', 'up')))
  const before = c.read(L), r = c.run()
  leftWholeForFence(r)
  assert.equal(c.read(L), before)
}))
/* the real step replayed over a merge as a chat settled it by hand; the two sides clash over note 9, so the step settles the log in part */
const NINE = LOG0.slice(LOG0.indexOf('### Observation 9'), LOG0.indexOf('### Observation 10'))
function replayLog(c, theirNine, chat) {
  c.sides(x => x.edit(L, t => t.replace('body nine', 'ours') + shared(11)), x => x.edit(L, t => t.replace(NINE, theirNine) + shared(12)))
  const p1 = c.git('rev-parse', 'HEAD').trim(), p2 = c.git('rev-parse', 'main').trim()
  c.write(L, chat); c.commit('historical resolution')
  const merge = c.git('rev-parse', 'HEAD').trim()
  c.write('raptor-port/scripts/records-merge-replay.mjs', readFileSync(join(HERE, 'records-merge-replay.mjs'), 'utf8'))
  c.write('raptor-port/scripts/records-merge-replay.json', JSON.stringify({ window: { since: '2026-11-08T00:00:00+08:00', until: '2099-01-01T00:00:00+08:00', by: 'test' }, merges: [{ merge, p1, p2, committed: 'x', clashed: [L] }] }))
  c.commit('replay fixture')
  const r = spawnSync(process.execPath, ['raptor-port/scripts/records-merge-replay.mjs', '--out', join(c.dir, 'sheet.md')], { cwd: c.dir, encoding: 'utf8' })
  assert.equal(r.status, 0, r.stdout + r.stderr)
  return { sheet: c.read('sheet.md'), diffs: c.read('sheet-diffs.md') }
}
/* pins: a record only the chat's file holds is a difference too, and counted as one */
test('the replay lists a copy the chat kept twice and the step now keeps once ([RECORDS-MERGE-READS-443] 3)', withRepo({ [L]: LOG0 }, c => {
  const { sheet, diffs } = replayLog(c, NINE.replace('body nine', 'theirs'), LOG0 + shared(11) + shared(12))
  assert.match(diffs, /Record "obs:11":\n\n```diff\n\(the step's file has no record "obs:11"\)\n\+ ### Observation 11: shared\n/)
  assert.match(sheet, /log\.md \(part: 4 =, 1 ≠, 1 left\)/)
}))
/* pins: a note standing whole inside git's marks (removed on main, changed here) was left to the chat, not lost by the step */
test('…and never a note the step left to the chat in git\'s marks ([RECORDS-MERGE-READS-443] 3)', withRepo({ [L]: LOG0 }, c => {
  const { sheet, diffs } = replayLog(c, '', LOG0.replace('body nine', 'ours') + shared(12))
  assert.match(sheet, /log\.md \(part: 4 =, 0 ≠, 1 left\)/)
  assert.doesNotMatch(diffs, /has no record/)
}))
/* pins: a heading inside a code block of a note left in marks is an example, and hides no missing note */
test('…nor is a missing note hidden by an example of its heading there ([RECORDS-MERGE-READS-443] 3, redesign)', withRepo({ [L]: LOG0 }, c => {
  const { diffs } = replayLog(c, NINE.replace('body nine', 'theirs\n~~~\n### Observation 11: example\n~~~'), LOG0 + shared(11) + shared(12))
  assert.match(diffs, /Record "obs:11":\n\n```diff\n\(the step's file has no record "obs:11"\)/)
}))
/* pins: a person's own git setting that joins nearby changes never makes an unchanged citation count as this branch's */
test('with diff.interHunkContext set, an unchanged citation between two edits of an old note is not listed ([RECORDS-MERGE-READS-443] 4)', withRepo({ [L]: LOG0.replace('body nine', 'first\nSee Observation 11\nlast') }, c => {
  c.git('config', 'diff.interHunkContext', '200')
  assert.equal(c.sides(x => x.edit(L, t => t.replace('first\n', 'first changed\n').replace('last\n', 'last changed\n') + shared(11)), x => x.edit(L, t => t + obs(11, 'other', 'o') + shared(12))), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /kept once in/)
  assert.doesNotMatch(r.out, /look by hand: .* cites Observation 11/)
}))
/* pins: outside the log the joined lines threw the count of lines out, and an older line of the same words was named */
test('…and this branch\'s own citation in another file keeps its line ([RECORDS-MERGE-READS-443] 4)', withRepo({ [L]: LOG0, 'notes.md': 'See Observation 11\nA\nfirst\nB\nlast\n' }, c => {
  c.git('config', 'diff.interHunkContext', '200')
  c.sides(x => { x.edit(L, t => t + shared(11)); x.write('notes.md', 'See Observation 11\nA\nfirst changed\nB\nSee Observation 11\n') }, x => x.edit(L, t => t + shared(12)))
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /look by hand: notes\.md:5 cites Observation 11/)
  assert.doesNotMatch(r.out, /notes\.md:1 cites/)
}))
/* pins: a shared note stands where main put it; this branch's own notes stay in the day they were written under */
test('skill log: a note both sides added under one number, on another day on each, is kept once on main\'s day and this branch\'s note stays on its own ([RECORDS-MERGE-READS-443] 6)', withRepo({ [L]: DAYS3 }, c => {
  const sh = obs(11, 'shared', 'same'), local = obs(13, 'branch', 'local')
  const main = DAYS3.replace('## D2', sh + '## D2') + obs(14, 'main', 'upstream')
  assert.equal(c.sides(x => x.write(L, DAYS3 + sh + local), x => x.write(L, main)), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), main + local)
  assert.match(r.out, /Observation 11: added on both sides under different days — kept once, where main has it, in the section "## D1" \(this branch had it in the section "## D2"\)/)
  assert.doesNotMatch(r.out, /Observation 11: added on main's side/)
  const again = c.run()
  assert.equal(again.code, 0, again.out); assert.match(again.out, /already settled by an earlier run/); assert.equal(c.read(L), main + local)
}))
/* ---------- the second redesign, 23 Dec 26: how git is asked for this branch's lines ---------- */
const X = 'See Observation 11'
const oursLog = x => x.edit(L, t => t + shared(11)), mainLog = x => x.edit(L, t => t + shared(12))
/* the dry run, the run and a second run list the same lines */
const same3 = c => { const dry = c.run('--dry-run'), r = c.run('--no-checks'), again = c.run('--no-checks'); const ls = o => o.out.split('\n').filter(l => l.includes('look by hand')); assert.deepEqual(ls(dry), ls(r), 'dry run'); assert.deepEqual(ls(again), ls(r), 'second run'); return r }

/* pins: a code block that closes once on each side of a clash left in the log hides no line below it */
test('a citing line below a clash left inside a note with a code block is still listed ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0.replace('body nine', 'intro\n~~~\ncode\n~~~\nafter') }, c => {
  c.sides(x => x.edit(L, t => t.replace('code\n~~~\nafter', 'code, ours\n~~~\nafter, ours') + obs(11, 'mine', 'm') + obs(12, 'later', 'cites Observation 11', '~~~', 'example', '~~~')),
    x => x.edit(L, t => t.replace('code\n~~~\nafter', 'code, main\n~~~\nafter, main') + obs(11, 'main', 'M')))
  const r = same3(c)
  assert.equal(r.code, 2, r.out)
  assert.deepEqual(listed(r.out, L), holding(c, L, 'cites Observation 11'), r.out)
}))
test('…and with nothing left in the log, a citing line inside a code block is an example, not listed ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0 }, c => {
  c.sides(x => x.edit(L, t => t + obs(11, 'mine', 'm') + obs(12, 'later', 'cites Observation 11', '~~~', 'example of Observation 11', '~~~')), x => x.edit(L, t => t + obs(11, 'main', 'M')))
  const r = same3(c)
  assert.equal(r.code, 0, r.out)
  assert.deepEqual(listed(r.out, L), holding(c, L, 'cites Observation 11'), r.out)
}))
for (const [name, end] of [['no line end', ''], ['a lone carriage return', '\r'], ['a carriage return and a line feed', '\r\n']]) {
  test(`main's last citing line, ended by ${name}, is not listed when this branch's note goes after it ([RECORDS-MERGE-READS-443] 1, second redesign)`, withRepo({ [L]: LOG0 }, c => {
    c.sides(x => x.edit(L, t => t + obs(11, 'ours', 'n')), x => x.write(L, LOG0 + '### Observation 11: main\n\n' + X + end))
    const r = same3(c)
    assert.match(r.out, /renumbered in/)
    assert.deepEqual(listed(r.out, L), [], r.out)
  }))
}
test('a file this branch saved with other line ends: main\'s old citing line is not listed, this branch\'s new one is ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0, 'notes.md': 'A\n' + X + '\nB\n' }, c => {
  c.sides(x => { oursLog(x); x.write('notes.md', 'A\r\n' + X + '\r\nB\r\nnew: ' + X + '\r\n') }, mainLog)
  const r = same3(c)
  assert.deepEqual(listed(r.out, 'notes.md'), [4], r.out)
}))
test('an old citing last line with no line end, and this branch adds below it: not listed ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0, 'notes.md': 'A\n' + X }, c => {
  c.sides(x => { oursLog(x); x.write('notes.md', 'A\n' + X + '\nmore\n') }, mainLog)
  const r = same3(c)
  assert.match(r.out, /kept once in/)
  assert.deepEqual(listed(r.out, 'notes.md'), [], r.out)
}))
for (const renames of ['false', 'true']) {
  test(`a file this branch renamed: its old citing lines are not listed, its new one is, with diff.renames=${renames} ([RECORDS-MERGE-READS-443] 1, second redesign)`, withRepo({ [L]: LOG0, 'old.md': 'A\nB\nC\n' + X + '\nD\n' }, c => {
    c.sides(x => { oursLog(x); x.git('mv', 'old.md', 'new.md'); x.edit('new.md', t => t + 'and ' + X + '\n') }, mainLog)
    c.git('config', 'diff.renames', renames)
    const r = same3(c)
    assert.deepEqual(listed(r.out, 'new.md'), [6], r.out)
  }))
}
test('a person whose git compares another way (diff.algorithm=histogram) gets the same list: a line main holds is not named ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0, 'notes.md': [X, '**Status:** OPEN', X, ''].join('\n') }, c => {
  c.sides(x => { oursLog(x); x.write('notes.md', ['**Status:** OPEN', '**Status:** OPEN', X, '**Status:** OPEN', 'a', X, ''].join('\n')) }, mainLog)
  c.git('config', 'diff.algorithm', 'histogram')
  const r = same3(c)
  assert.match(r.out, /kept once in/)
  assert.deepEqual(listed(r.out, 'notes.md'), [], r.out)
}))
/* pins: a list git could not make is never read as an empty one */
test('when git cannot compare, the step says so ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0, 'notes.md': 'A\n' }, c => {
  c.sides(x => { oursLog(x); x.write('notes.md', 'A\n' + X + '\n') }, mainLog)
  c.git('config', 'diff.wsErrorHighlight', 'nonsense')
  const r = c.run('--no-checks')
  assert.match(r.out, /kept once in/)
  assert.match(r.out, /look by hand: git could not compare/, r.out)
}))
/* pins: two settings a person may have that changed the list: how many renamed files git will look for, and a filter that rewrites a file before it is compared */
test('two files this branch renamed, with diff.renameLimit=1: their old citing lines are not listed, the new ones are ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0, 'a1.md': 'A\nB\nC\n' + X + '\nD\n', 'b1.md': 'E\nF\nG\nH\n' + X + '\nI\n' }, c => {
  c.sides(x => { oursLog(x); for (const f of ['a', 'b']) { x.git('mv', f + '1.md', f + '2.md'); x.edit(f + '2.md', t => t + 'and ' + X + '\n') } }, mainLog)
  c.git('config', 'diff.renameLimit', '1')
  const r = same3(c)
  assert.deepEqual([listed(r.out, 'a2.md'), listed(r.out, 'b2.md')], [[6], [7]], r.out)
}))
test('a filter that empties every .md file before git compares it hides no line ([RECORDS-MERGE-READS-443] 1, second redesign)', withRepo({ [L]: LOG0, 'notes.md': 'A\n' }, c => {
  c.sides(x => { oursLog(x); x.write('notes.md', 'A\n' + X + '\n') }, mainLog)
  c.write('.git/info/attributes', '*.md diff=empty\n'); c.git('config', 'diff.empty.textconv', 'true')
  const r = same3(c)
  assert.deepEqual(listed(r.out, 'notes.md'), [2], r.out)
}))
