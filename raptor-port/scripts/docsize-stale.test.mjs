/* [STALE-LINES-CHECK] D4233. Real gate, git history and Stop hook in tiny independent repositories. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const guide = 'raptor-port/CLAUDE.md'
const page = '.claude/rules/nested/test.md'
const old = '### [AL-LOOK] Amendments\n'
const job = '### [NEW-JOB] Current work\n'
const handoff = '## Now\n<!-- now:topic -->\nWaiting for merge\n<!-- /now -->\n## Next, in order\n## Gate baseline\n'
function repo(t, { omitStaleModule = false } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'stale-check-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const env = { ...process.env, DOCSGUARD_BASE: '', DOCSGUARD_ALLOW: '', CLAUDE_PROJECT_DIR: cwd.replaceAll('\\', '/') }
  const git = (...a) => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim()
  const write = (file, text) => {
    const dest = join(cwd, file)
    mkdirSync(dirname(dest), { recursive: true })
    if (text === undefined) copyFileSync(join(root, file), dest)
    else writeFileSync(dest, text)
  }
  const commit = msg => { git('add', '-A'); git('commit', '-qm', msg) }
  git('init', '-q', '-b', 'main')
  git('config', 'user.name', 'Fixture')
  git('config', 'user.email', 'fixture@example.invalid')
  git('config', 'core.autocrlf', 'false')
  for (const name of ['docsize', 'docsize-rulings', 'held-by-tests', 'readings'])
    write('raptor-port/scripts/' + name + '.mjs')
  if (!omitStaleModule) write('raptor-port/scripts/docsize-stale.mjs')
  write('raptor-port/docs/held-by-tests.md', '# Built rules held by tests\n')
  write('OUTSTANDING.md', job)
  write('OUTSTANDING-ARCHIVE.md', old)
  write('HANDOFF.md', handoff)
  write(guide, '- [NEW-JOB] not built\n')
  write(page, '---\npaths:\n  - example/**\n---\n')
  write('.claude/hooks/backlog-guard.sh')
  commit('open')
  git('switch', '-qc', 'topic')
  const move = () => { write('OUTSTANDING.md', '# Empty\n'); write('OUTSTANDING-ARCHIVE.md', old + job) }
  const check = (status = 0) => {
    const r = spawnSync(process.execPath, ['raptor-port/scripts/docsize.mjs', '--inventory'], { cwd, env, encoding: 'utf8' })
    const out = r.stdout + r.stderr
    assert.equal(r.status, status, out)
    return out
  }
  const stop = (status = 0, input = '{}') => {
    const r = spawnSync('bash', ['.claude/hooks/backlog-guard.sh'], { cwd, env, input, encoding: 'utf8' })
    assert.equal(r.status, status, r.error?.message || r.stderr + r.stdout)
    if (status) { assert.equal(r.stdout, ''); return r.stderr }
    return r.stdout.trim()
  }
  return { git, write, commit, move, check, stop }
}

test('a newly archived job blocks, then a rewrite clears it. An old job only warns', t => {
  const { move, write, check } = repo(t)
  write(page, '---\npaths:\n  - example/**\n---\n- until [AL-LOOK] is built\n')
  move()
  const out = check(1)
  assert.match(out, /note: .*nested\/test.md.*AL-LOOK/)
  assert.match(out, /- stale: .*CLAUDE.md.*NEW-JOB/)
  assert.doesNotMatch(out, /restore it from the base/i)
  write(guide, '- [NEW-JOB] is live\n')
  assert.match(check(), /note: .*AL-LOOK/)
})

test('a real merge left open brings in an archive move from main as a note', t => {
  const { git, write, move, commit, check } = repo(t)
  write('other', 'work')
  commit('branch work')
  git('switch', '-q', 'main')
  move()
  commit('main finished it')
  git('switch', '-q', 'topic')
  git('merge', '--no-commit', '--no-ff', 'main')
  assert.match(check(), /note: .*NEW-JOB/)
})

test('an unrelated open merge cannot excuse an archive move committed on this branch', t => {
  const { git, write, move, commit, check } = repo(t)
  move()
  commit('closed here')
  git('switch', '-q', 'main')
  write('other', 'main work')
  commit('unrelated')
  git('switch', '-q', 'topic')
  git('merge', '--no-commit', '--no-ff', 'main')
  assert.match(check(1), /- stale: .*NEW-JOB/)
})

test('merged own section blocks only after tracked edits or new commits, until rewritten', t => {
  const { git, commit, check, write, stop } = repo(t)
  write('other', 'first')
  commit('feature')
  git('update-ref', 'refs/remotes/origin/topic', 'HEAD')
  git('switch', '-q', 'main')
  git('update-ref', 'refs/remotes/origin/main', 'HEAD')
  assert.doesNotMatch(check(), /block for topic/)
  git('merge', '--no-ff', '-qm', 'live', 'topic')
  git('update-ref', 'refs/remotes/origin/main', 'HEAD')
  write('other', 'main edit')
  assert.match(check(), /note: .*block for topic/)
  git('restore', 'other')
  git('switch', '-q', 'topic')
  write('untracked', 'ignored')
  assert.match(check(), /note: .*block for topic/)
  write('other', 'next')
  assert.match(check(1), /- stale: .*block for topic/)
  git('add', 'other')
  const failure = stop(2)
  assert.match(failure, /rewrite your own handoff section.*Nothing was lost/i)
  assert.doesNotMatch(failure, /restore it from the base/i)
  commit('carry on')
  assert.match(check(1), /- stale: .*block for topic/)
  write('HANDOFF.md', handoff.replace('Waiting for merge', 'New work'))
  assert.doesNotMatch(check(), /block for topic/)
  git('restore', 'HANDOFF.md')
  git('switch', '-qc', 'elsewhere')
  assert.match(check(), /note: .*block for topic/)
  git('switch', '-q', 'topic')
  git('update-ref', '-d', 'refs/remotes/origin/main')
  assert.match(check(), /note: .*block for topic/)
  git('update-ref', 'refs/remotes/origin/main', 'main')
  write('HANDOFF.md', handoff.replace('Waiting for merge', 'Next job'))
  commit('update the section')
  assert.doesNotMatch(check(), /block for topic/)
})

test('Stop shows changed counts only, even for a different list of the same size. Empty resets it', t => {
  const { write, stop, git, commit } = repo(t)
  assert.equal(stop(), '')
  git('update-ref', 'refs/remotes/origin/topic', 'HEAD')
  git('switch', '-q', 'main')
  write('other', 'main work')
  commit('main moved')
  git('update-ref', 'refs/remotes/origin/main', 'HEAD')
  const warning = '- [AL-LOOK] one-off\n'
  write(guide, warning)
  const first = stop()
  assert.match(JSON.parse(first).systemMessage, /^Leftover notes: 1 rule line and 1 handoff section describe finished work\. Nothing is blocked\.$/)
  assert.equal(stop(), '')
  write(guide, warning.replace('one-off', 'trial'))
  assert.equal(stop(), first)
  git('update-ref', '-d', 'refs/remotes/origin/topic')
  write(guide, '')
  assert.equal(stop(), '')
  git('update-ref', 'refs/remotes/origin/topic', 'HEAD~1')
  write(guide, warning)
  assert.equal(stop(), first)
})

test('Stop sends the fix to the agent, keeps unrelated loss advice, never loops', t => {
  const { move, write, stop } = repo(t)
  move()
  const message = stop(2)
  assert.match(message, /NEW-JOB/)
  assert.match(message, /rewrite.*list/i)
  assert.match(message, /nothing was lost/i)
  assert.doesNotMatch(message, /restore it from the base|looks lost/i)
  assert.equal(stop(0, '{ "stop_hook_active" : true }'), '')
  write('OUTSTANDING-ARCHIVE.md', job)
  assert.match(stop(2), /restore it from the base/i)
})

test('Stop holds a crashed document check even without a failure list', t => {
  const { write, stop } = repo(t)
  write('raptor-port/scripts/docsize.mjs', 'throw Error("unreadable")')
  assert.match(stop(2), /restore it from the base/i)
})

test('Stop still checks for a lost record with garbage input', t => {
  const { write, stop } = repo(t)
  write('OUTSTANDING.md', '# Empty\n')
  const failure = stop(2, 'unreadable')
  assert.match(failure, /NEW-JOB.*GONE/)
  assert.match(failure, /restore it from the base/i)
})

test('the gate requires the stale module even in a copy that never had it', t => {
  const { check } = repo(t, { omitStaleModule: true })
  assert.match(check(1), /Cannot find module .*docsize-stale\.mjs/)
})

test('Stop remembers the last shown list across a failed turn and reports a later change', t => {
  const { write, stop } = repo(t)
  const warning = '- [AL-LOOK] one-off\n'
  write(guide, warning)
  const first = stop()
  assert.match(JSON.parse(first).systemMessage, /1 rule line and 0 handoff sections/)
  write(guide, '')
  write('OUTSTANDING.md', '# Empty\n')
  assert.match(stop(2), /NEW-JOB.*GONE/)
  write('OUTSTANDING.md', job)
  write(guide, warning)
  assert.equal(stop(), '')
  write(guide, warning + '- Trial of [AL-LOOK]\n')
  assert.match(JSON.parse(stop()).systemMessage, /2 rule lines and 0 handoff sections/)
})

async function scan(text, options = {}) {
  const { checkRules } = await import('./docsize-stale.mjs')
  return checkRules({
    pages: new Map([[page, text]]),
    rows: ['| D588 | 5 Oct 26 | [LIVE] | One fix | filed as [AL-LOOK] |',
      '| D589 | 5 Oct 26 | trial | Trial | filed as [LIVE] |'],
    live: new Set(['LIVE']), archived: new Set(['LIVE', 'AL-LOOK', 'OIL-AUTO-REMOVE', 'WARN-WORDS-STANDALONE']),
    baseLive: new Set(['AL-LOOK']), incoming: new Set(), standing: [], ...options,
  })
}

test('the old project guide and Scheduler and OIL lines from the two December clean-ups', async () => {
  const { lines } = await scan([
    '- Sonnet 5.5 helpers walk the app, run checks, do doc chores and build D588\'s one trial fix (read by Opus), never read code for bugs',
    '- A changed puck is marked by its ALn tag alone — solid once it has gone out, hollow while waiting — never a ring or dotted line round it, so a puck\'s edge carries only its warnings; times, areas and remarks keep their marks; View-only Sched included [D92, D93] — until [AL-LOOK] is built [D2619, D3139, D2974, D2977, D2737, D2738, D2735, D2736].',
    '- In the rewording "Tight turning" keeps its name, never "Tight crew rest", and the crew-rest warning keeps his 22 Aug 26 order of facts with what the rest needs added ("needs 12h", from the Logic setting); not built — [WARN-WORDS-STANDALONE] [D2068, D2069].',
    '- The OIL Earn mode (`[OIL-AUTO-REMOVE]` in `OUTSTANDING-ARCHIVE.md`) went live 22 Sep 26 on a spent one-off permission, his five-minute look waived',
  ].join('\n'), {
    archived: new Set(['SONNET-WALKER-TRIAL', 'AL-LOOK', 'WARN-WORDS-STANDALONE', 'OIL-AUTO-REMOVE']),
    rows: ['| D588 | 5 Oct 26 | Walk, checks, chores + one trial fix | Sonnet | `OUTSTANDING.md` `[SONNET-WALKER-TRIAL]` (D588) |'],
  })
  assert.deepEqual(lines.map(l => [l.line, l.ids, l.blocking]), [
    [1, ['SONNET-WALKER-TRIAL'], false], [2, ['AL-LOOK'], true],
    [3, ['WARN-WORDS-STANDALONE'], false], [4, ['OIL-AUTO-REMOVE'], false],
  ])
})

test('build wording, wrapped statements, range and final cell only, no examples or unknown work', async () => {
  const { lines } = await scan([
    '# Trial [AL-LOOK]', '<!-- Trial [AL-LOOK] -->', '~~~', 'Trial [AL-LOOK]', '~~~',
    '- Not yet built', '  [AL-LOOK]', '- Still to be built [D587–D588]', '- trial [UNKNOWN]',
    '- trial [LIVE]', '- trials for [AL-LOOK]', '- one-off `D588`', '- Trial [D589]', '- [AL-LOOK] delivered',
  ].join('\n'))
  assert.deepEqual(lines.map(l => l.line), [6, 8])
})

test('a live job protects the same work, not another clause. Incoming work cannot block ours', async () => {
  const { lines } = await scan([
    '- Not built [AL-LOOK] and [LIVE]', '- [LIVE] not built [D588]', '- Trial [D588, D589]',
    '- Wait until [LIVE] goes live [D588].', '- Wait until [AL-LOOK] is built; [LIVE] stays open.',
    '- [AL-LOOK] not built. [LIVE] stays open.', '- [OIL-AUTO-REMOVE] trial',
  ].join('\n'), { incoming: new Set(['AL-LOOK']), baseLive: new Set(['AL-LOOK', 'OIL-AUTO-REMOVE']) })
  assert.deepEqual(lines.map(l => [l.line, l.blocking]), [[5, false], [6, false], [7, true]])
})

test('until needs a job or its completion in that clause. Ordinary live wording stays quiet', async () => {
  const ordinary = [
    'out until a whole month fits across a phone held upright',
    'Nothing merges until GitHub\'s run on the branch\'s last pushed commit is green',
    'Published days keep their old settings until published again.',
    'red until each difference is fixed or he rules to keep it',
    'Open until he presses Yes, then [AL-LOOK] goes live.',
    'Wait until he says "merge live" — [AL-LOOK].',
    'Nothing until he picks Yes and it is built.',
    'Wait until the sheet is closed.',
  ]
  const done = ['until it is built', 'Until that fix is live', 'until it merges', 'until the job is closed',
    'until it lands', 'until `[AL-LOOK]`', 'until the change goes live', 'until it has been merged']
  const { lines } = await scan([...ordinary, ...done].map(s => '- ' + s + ' [D588]').join('\n'))
  assert.deepEqual(lines.map(l => l.line), [9, 10, 11, 12, 13, 14, 15, 16])
})

test('a standing quote clears its page alone and a missing quote is reported', async () => {
  const standing = [{ page, quote: 'A trial stays small', reason: 'applies to future trials' }]
  const text = 'A trial stays small [AL-LOOK]'
  const result = await scan(text, { standing, pages: new Map([[page, text], [guide, text]]) })
  assert.deepEqual(result.lines.map(l => l.page), [guide])
  assert.deepEqual(result.dead, [])
  assert.deepEqual((await scan('Something else', { standing })).dead, standing)
})

test('D4233 describes the words being checked, both before and after this job closes', async () => {
  const general = '.claude/rules/decisions/how-we-work.md'
  const rule = 'loaded rule lines about finished jobs that still say "trial", "until", "not built" or "one-off", and `HANDOFF.md` `## Now` blocks whose work is live.'
  const current = "The stale-lines check is not built yet. It may start before the last 13 lines are cleaned up. At each turn's end the document check will list "
  const final = "At each turn's end the document check lists "
  for (const opening of [current, final]) {
    const text = '- ' + opening + rule + ' [D4233].\n- A separate trial [D4233].'
    const { lines } = await scan(text, {
      pages: new Map([[general, text]]), standing: undefined,
      rows: ['| D4233 | 18 Dec 26 | His words | The check | filed as [STALE-LINES-CHECK] |'],
      baseLive: new Set(['STALE-LINES-CHECK']), archived: new Set(['STALE-LINES-CHECK']),
    })
    assert.deepEqual(lines.map(l => [l.line, l.blocking]), [[2, true]])
  }
})

test('job names are not status words. An explicit item or a completion in the waiting clause is', async () => {
  const { lines } = await scan([
    '- [OLD-TRIAL] is finished.', '- Wait until the [AL-LOOK] change ships.',
    "- [AL-LOOK] stays until it's live.", '- Until this is merged [D588].',
    '- Wait until [UNKNOWN] is built [D588].', '- Just wait until then [D588].',
    '- [LIVE] is open. This one-off ran already [D588].',
    '- [AL-LOOK] is done. This trial is open [D589].',
  ].join('\n'), { archived: new Set(['OLD-TRIAL', 'AL-LOOK']) })
  assert.deepEqual(lines.map(l => l.line), [2, 3, 4, 7])
})
