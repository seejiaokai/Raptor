#!/usr/bin/env node
/* PROOF THAT THE DOCUMENT GATE STILL CATCHES WHAT IT EXISTS TO CATCH — [DOCS-GUARD], 23 Sep 26.
 *
 * A guard nobody has seen go red is a guard nobody knows works. This builds a throwaway git repo
 * in the temp folder, copies docsize.mjs into it, and replays the 22 Sep 26 destruction and its
 * cousins against a small backlog: an item deleted, bodies doubled, an item moved to the archive
 * but truncated, an archive line removed, a new duplicate id — each must FAIL, by name. Then the
 * legitimate moves (a clean archive move, a declared exception) must PASS, and the ceiling rules
 * of F3 must hold: over a ceiling on a docs-only change fails, over a ceiling inside a code change
 * is deferred, and a ceiling moved in a commit that touches src fails.
 *
 * Run: node scripts/docsize-selftest.mjs [--parts 4]. Exit 1 on any miss or incomplete run. */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync, fork, spawnSync } from 'node:child_process'
import * as READS from './docsize-reads.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const GATE = join(HERE, 'docsize.mjs')
const MOVER = join(HERE, 'backlog-archive.mjs')

const item = (id, n) => [`### [${id}] The ${id} item — OPEN`, '', ...Array.from({ length: n }, (_, i) => `Line ${i + 1} of ${id}, long enough to count as a real body line for the doubling check.`), ''].join('\n')
const LIVE0 = ['# Outstanding', '', '## Items', '', item('ALPHA', 6), item('BRAVO', 6), item('CHARLIE', 6), '## Done', '', item('DELTA', 3)].join('\n')
const ARCH0 = ['# Archive', '', item('OLD', 3)].join('\n')
const RULES0 = "const RULES = {\n  X1: 'first rule',\n  X2: 'second rule',\n}\n"
const REG0 = ['# Register', '', '- **X1** — the first rule.', '', '| X2 | the second rule |', ''].join('\n')
/* The rulings in the D390 shape: each ruling is a SHORT LINE in its area file and a FULL ROW, whole, in the same-named
   file under .claude/decisions-full/; DECISIONS.md holds only the map; the archive holds one row already marked as
   replaced. The full row's meaning cell opens with its bold heading, which is also its short line. */
const AREA = '.claude/rules/decisions/general.md'
const FULL = '.claude/decisions-full/general.md'
const fullRow = (d, w, home = '`OUTSTANDING.md`', date = '21 Sep 26') => `| ${d} | ${date} | ${w} | **Rule ${w}.** ${w} | ${home} |`
const shortRow = (d, w, tail = '', date = '21 Sep 26') => `| ${d} | ${date} | Rule ${w}.${tail} |`
const AREA0 = ['# Rulings — general', '', '| # | Date | The rule |', '|---|---|---|', shortRow('D2', 'b'), shortRow('D1', 'a'), ''].join('\n')
const FULL0 = ['# Rulings — general: the full rows', '', '| # | Date | ruling | meaning | home |', '|---|---|---|---|---|', fullRow('D2', 'b'), fullRow('D1', 'a'), ''].join('\n')
/* the layout before D390, for the converter's and --merge's tests */
const AREA_OLD = ['# Rulings — general', '', 'Also read — nothing yet.', '', '| # | Date | ruling | meaning | home |', '|---|---|---|---|---|', fullRow('D2', 'b'), fullRow('D1', 'a'), ''].join('\n')
const DARCH0 = ['# Archive', '', '## Moved 21 Sep 26', '', '| # | Date | ruling | meaning | home |', '|---|---|---|---|---|', '| D0 | 20 Sep 26 | **REPLACED BY D1 (21 Sep 26).** z | z | `OUTSTANDING.md` |', ''].join('\n')
const mapRow = (area, file, ids) => '| ' + area + ' | ' + '`' + file + '`' + ' | always | ' + ids + ' |'
const DEC0 = ['# DECISIONS', '', '| Area | File | Loads by itself | Rulings |', '|---|---|---|---|', mapRow('General', AREA, 'D2, D1'), mapRow('Archive', 'DECISIONS-ARCHIVE.md', 'D0'), ''].join('\n')
/* HANDOFF.md in its shape ([HANDOFF-SHAPE-GUARD]): three headings in order, a block per chat under ## Now, each
   closed by its end marker; the second block carries the Gates line the 25 Sep 26 span replace started from. */
const HANDOFF0 = ['# HANDOFF', '', 'Read this first.', '', '## Now', '',
  '<!-- now:claude/a -->', '### `claude/a` — where it stands', '- a line', '<!-- /now -->', '',
  '<!-- now:claude/b -->', '### `claude/b` — where it stands', '- b line', '- **Gates:** green', '<!-- /now -->', '',
  '## Next, in order', '', '1. the order', '', '## Gate baseline', '', 'The counts.', '', '## Standing constraints', '', '- none', ''].join('\n')
/* point one map row at a new list of D-numbers */
const setMap = (c, file, ids) => c.edit('DECISIONS.md', t => t.split('\n').map(l => l.includes('`' + file + '`') ? l.replace(/\| [^|]*\|$/, '| ' + ids + ' |') : l).join('\n'))

let failed = 0
const closing = misses => misses ? `\nSELFTEST FAILED — ${misses} scenario(s) not caught as designed.` : '\nselftest OK — every scenario behaved as designed.'

/* The most seconds a part may take. On 22 Dec 26 all four finished within 38 seconds on GitHub, whose job stops at eight
   minutes and would then show none of their lines. A busy Windows PC is far slower: at 240 seconds, on 23 Dec 26, its
   parts were still answering case after case, and were ended with fewer than half done. */
const PART_LIMIT = process.env.GITHUB_ACTIONS ? 240 : 1800
/* A part waits, unable to answer, for the program its case started, so that program must end too or it runs on.
   Windows takes the whole tree from its top. Elsewhere each part leads a group of its own, and the group is ended. */
const GROUPS = process.platform !== 'win32'
function endPart(child) {
  if (GROUPS) { try { process.kill(-child.pid, 'SIGKILL') } catch { /* it ended by itself just now */ } }
  else spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', timeout: 15000 })
  child.kill('SIGKILL')
}
// Send the count separately. Even a miss that prints a whole gate run cannot look like a report.
function runPart(part, parts, limit) {
  return new Promise(resolve => {
    const child = fork(fileURLToPath(import.meta.url), ['--part', String(part), String(parts)], { silent: true, detached: GROUPS })
    const reports = []
    let out = '', err = '', late = false
    child.stdout.setEncoding('utf8').on('data', chunk => { out += chunk })
    child.stderr.setEncoding('utf8').on('data', chunk => { err += chunk })
    child.on('message', report => reports.push(report))
    child.on('error', e => { err += e.message + '\n' })
    const stop = () => endPart(child)
    const finish = (code, signal) => {
      clearTimeout(timer)
      if (GROUPS) for (const s of ['SIGINT', 'SIGTERM']) process.off(s, stop)
      resolve({ part, reports, code, signal, out, err, late })
    }
    const timer = setTimeout(() => {
      late = true
      stop()
      // Its lines are in. Never wait for a pipe that something out of reach still holds open.
      setTimeout(finish, 5000)
    }, limit * 1000)
    // A group of its own no longer hears the launcher being stopped by hand.
    if (GROUPS) for (const s of ['SIGINT', 'SIGTERM']) process.on(s, stop)
    child.on('close', finish)
  })
}

async function runParts(parts, limit) {
  const results = await Promise.all(Array.from({ length: parts }, (_, i) => runPart(i + 1, parts, limit)))
  const seen = new Set(), errors = []
  let count, reported = 0, misses = 0
  for (const { part, reports, code, signal, out, err, late } of results) {
    // Write a whole part at once, including each miss's explanation.
    process.stdout.write(out)
    if (err) process.stdout.write(err + '\n')
    const problem = why => errors.push(`Part ${part}: ${why}`)
    if (late) {
      const last = out.trimEnd().split('\n').pop()
      problem(`not finished after ${limit} seconds, so it was asked to end, with all it had started. `
        + (last ? `It was in the case after its last line: ${last}` : 'It had printed nothing.'))
      continue
    }
    if (signal) problem(`killed by ${signal}`)
    else if (code !== 0) problem(`exited with code ${code}`)
    if (reports.length !== 1) {
      problem(reports.length ? 'more than one closing report' : 'no closing report')
      continue
    }
    const { total, ran, failed } = reports[0] ?? {}
    if (!Number.isSafeInteger(total) || total < 1 || !Array.isArray(ran) || !Number.isSafeInteger(failed) || failed < 0) {
      problem('invalid closing report')
      continue
    }
    reported++
    count ??= total
    if (total !== count) problem(`parts disagree on the count (${total} and ${count})`)
    if (!ran.length) problem('empty share')
    misses += failed
    for (const id of ran) {
      if (!Number.isSafeInteger(id) || id < 1 || id > count) problem(`invalid scenario number ${id}`)
      else if (seen.has(id)) problem(`scenario ${id} ran twice`)
      else seen.add(id)
    }
  }
  for (let id = 1; id <= count; id++) {
    if (!seen.has(id)) { errors.push(`Missing scenario ${id}`); break }
  }
  for (const why of errors) console.log(why)
  // Only what was counted: the cases that gave an answer and the parts that reported.
  console.log(`${seen.size} cases in ${reported} parts`)
  console.log(closing(misses || errors.length))
  // Let the pipe drain before leaving the launcher. Only the children run the cases below.
  await new Promise(done => process.stdout.write('', done))
  process.exit(misses || errors.length ? 1 : 0)
}

const [option, number, size, seconds = PART_LIMIT] = process.argv.slice(2)
if (option === '--parts') {
  // Past this many seconds the timer itself fails: it goes off at once.
  const LONGEST = 2147483
  const whole = value => /^[1-9]\d*$/.test(value) && Number.isSafeInteger(+value)
  const words = process.argv.length - 2
  if (!whole(number) || !whole(seconds) || +seconds > LONGEST || !(words === 2 || (words === 4 && size === '--limit')))
    throw new Error('Use --parts followed by a positive whole number, and nothing else but --limit and its seconds.')
  await runParts(+number, +seconds)
}
const worker = option === '--part'
if (option !== undefined && !worker) throw new Error(`Unknown option: ${option}. Use --parts or no arguments.`)
if (worker && !process.send) throw new Error('Use --parts to start the whole self-test.')
let total = 0
const ran = []
// Deal consecutive cases to different parts so the slow merge tests are spread out.
// Count on entry. Record the number only when the case gives its answer.
function take() {
  total++
  return !worker || (total - 1) % +size === +number - 1
}
function result(line) {
  console.log(line)
  if (!line.startsWith('SKIP ')) ran.push(total)
}
// Only a program that exited can have refused the change as expected.
function runCase(...args) {
  const r = spawnSync(...args)
  if (r.error) throw r.error
  if (r.signal || r.status === null) throw new Error(`${args[0]} stopped without an exit code (${r.signal ?? 'unknown cause'})`)
  return r
}
// Some tables compute the answer as they build each row. Do that only in its own part.
function direct(label, cases) {
  for (const build of cases) {
    if (!take()) continue
    const [name, got, want] = build()
    const ok = got === want
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  ${label}: ${name} — expected [${want}], got [${got}]`)
  }
}

/* A throwaway repo holding a tiny backlog, archive, rulings list, rule map and register. */
function makeRepo(live = LIVE0) {
  const dir = mkdtempSync(join(tmpdir(), 'docsguard-'))
  const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const w = (f, t) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t) }
  g('init', '-q', '-b', 'main')
  g('config', 'user.email', 'selftest@example.invalid'); g('config', 'user.name', 'selftest'); g('config', 'core.autocrlf', 'false')
  /* the gate with a byte tripwire for the test's own area files (every area file needs one — D390) */
  const gate = readFileSync(GATE, 'utf8').replace('const RULING_BYTES = [\n', "const RULING_BYTES = [\n  ['.claude/rules/decisions/general.md', 2, 6000],\n  ['.claude/rules/decisions/other.md', 2, 6000],\n  ['.claude/rules/decisions/fourth.md', 2, 6000],\n")
  if (!gate.includes("general.md', 2, 6000")) throw new Error('RULING_BYTES was not found in docsize.mjs — update this self-test')
  /* …and a hard limit for each, should it become a converted page (D1932) */
  const gate2 = gate.replace('const PAGE_LIMITS = [\n', "const PAGE_LIMITS = [\n  ['.claude/rules/decisions/general.md', 6000, 6000, 'D1932'],\n  ['.claude/rules/decisions/other.md', 6000, 6000, 'D1932'],\n  ['.claude/rules/decisions/fourth.md', 6000, 6000, 'D1932'],\n")
  if (!gate2.includes("other.md', 6000, 6000")) throw new Error('PAGE_LIMITS was not found in docsize.mjs — update this self-test')
  w('raptor-port/scripts/docsize.mjs', gate2)
  w('raptor-port/scripts/docsize-rulings.mjs', readFileSync(join(HERE, 'docsize-rulings.mjs'), 'utf8'))
  w('raptor-port/scripts/docsize-stale.mjs', readFileSync(join(HERE, 'docsize-stale.mjs'), 'utf8'))
  w('raptor-port/scripts/readings.mjs', readFileSync(join(HERE, 'readings.mjs'), 'utf8'))   // the gate imports it (his D2610)
  w('raptor-port/scripts/held-by-tests.mjs', readFileSync(join(HERE, 'held-by-tests.mjs'), 'utf8'))   // the gate imports it (D3306)
  w('raptor-port/docs/held-by-tests.md', '# Built rules held by tests\n')   // …and fails without the register
  w('raptor-port/scripts/ask-gate-lib.mjs', readFileSync(join(HERE, 'ask-gate-lib.mjs'), 'utf8'))   // the gate reads the list by it ([ASK-GATE])
  w('raptor-port/scripts/backlog-archive.mjs', readFileSync(MOVER, 'utf8'))
  w('raptor-port/scripts/rulecheck.mjs', RULES0)
  w('raptor-port/docs/superpowers/specs/x-behaviour-register.md', REG0)
  w('OUTSTANDING.md', live); w('OUTSTANDING-ARCHIVE.md', ARCH0); w('DECISIONS.md', DEC0); w(AREA, AREA0); w(FULL, FULL0); w('DECISIONS-ARCHIVE.md', DARCH0)
  w('HANDOFF.md', HANDOFF0)
  w('raptor-port/src/app.ts', 'export const a = 1\n')
  w('raptor-port/docs/file-map.md', '# The file map\n\n## Rows owed\n\n## File map\n\n### `raptor-port/src/` — the app\n| file | what it does |\n|---|---|\n| `app.ts` | the app |\n')   // every code file is on it (chat 334, 335)
  w('docs/home.md', 'Where the facts of CHARLIE now live.\n')
  g('add', '-A'); g('commit', '-q', '-m', 'base')
  const base = g('rev-parse', 'HEAD').trim()
  return {
    dir, base, git: g,
    read: f => readFileSync(join(dir, f), 'utf8'), write: w,
    commit: (msg) => { g('add', '-A'); g('commit', '-q', '-m', msg) },
    edit: (f, fn) => w(f, fn(readFileSync(join(dir, f), 'utf8'))),
  }
}

function scenario(name, expectFail, mutate, { mustSay, base: baseOverride, env = {} } = {}) {
  if (!take()) return
  const ctx = makeRepo(), dir = ctx.dir, base = ctx.base
  try {
    mutate(ctx)
    // a base may be named after the repo is built (a function of it): the walk-picture cases measure from a later commit
    const r = runCase(process.execPath, ['raptor-port/scripts/docsize.mjs'], { cwd: dir, encoding: 'utf8', env: { ...process.env, DOCSGUARD_BASE: typeof baseOverride === 'function' ? baseOverride(ctx) : (baseOverride ?? base), DOCSGUARD_ALLOW: '', ...env } })
    const out = r.stdout + r.stderr
    const didFail = r.status !== 0
    const said = !mustSay || out.includes(mustSay)
    const ok = didFail === expectFail && said
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  ${name} — expected ${expectFail ? 'FAIL' : 'OK'}, got ${didFail ? 'FAIL' : 'OK'}${said ? '' : ` (output lacks "${mustSay}")`}`)
    if (!ok) console.log(out.split('\n').map(l => '      ' + l).join('\n'))
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

const cut = (t, id) => { const s = t.indexOf(`### [${id}]`); const e = t.indexOf('\n#', s + 1); return [t.slice(0, s) + (e < 0 ? '' : t.slice(e + 1)), t.slice(s, e < 0 ? undefined : e + 1)] }

scenario('unchanged backlog', false, () => {})
scenario('an item deleted outright', true, c => c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]), { mustSay: '[BRAVO] is GONE' })
scenario('an item deleted and committed (the branch is still measured from its base)', true, c => { c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]); c.commit('trim') }, { mustSay: '[BRAVO] is GONE' })
scenario('every body doubled, headings untouched (22 Sep passes 1 and 2)', true, c => c.edit('OUTSTANDING.md', t => t.replace(/^(Line .*)$/gm, '$1\n$1')), { mustSay: 'doubled body' })
scenario('a clean move to the archive', false, c => { const [rest, blk] = cut(c.read('OUTSTANDING.md'), 'CHARLIE'); c.write('OUTSTANDING.md', rest); c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + blk) })
scenario('a move to the archive that truncated the item', true, c => { const [rest, blk] = cut(c.read('OUTSTANDING.md'), 'CHARLIE'); c.write('OUTSTANDING.md', rest); c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + blk.split('\n').slice(0, 4).join('\n')) }, { mustSay: 'truncated on the way' })
scenario('an item closed with a status edit, committed, then moved', false, c => { c.edit('OUTSTANDING.md', t => t.replace('### [CHARLIE] The CHARLIE item — OPEN', '### [CHARLIE] The CHARLIE item — DONE').replace('Line 6 of CHARLIE', 'Closed: line 6 of CHARLIE')); c.commit('close CHARLIE'); const [rest, blk] = cut(c.read('OUTSTANDING.md'), 'CHARLIE'); c.write('OUTSTANDING.md', rest); c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + blk) })
scenario('an item truncated and moved in one COMMITTED step', true, c => { const [rest, blk] = cut(c.read('OUTSTANDING.md'), 'CHARLIE'); c.write('OUTSTANDING.md', rest); c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + blk.split('\n').slice(0, 4).join('\n')); c.commit('move') }, { mustSay: 'truncated on the way' })
scenario('a line removed from the append-only archive', true, c => c.edit('OUTSTANDING-ARCHIVE.md', t => t.replace(/^Line 2 of OLD.*\n/m, '')), { mustSay: 'append-only' })
scenario('a new duplicate id', true, c => c.edit('OUTSTANDING.md', t => t + '\n' + item('ALPHA', 1).replace('Line 1 of ALPHA', 'A different body for ALPHA')), { mustSay: '[ALPHA] now appears 2 times' })
scenario('an id renamed without saying so (the item under "## Done" is still read)', true, c => c.edit('OUTSTANDING.md', t => t.replace(/^Line 2 of DELTA.*\n/m, '').replace('### [DELTA]', '### [DELTA-X]')), { mustSay: '[DELTA] is GONE' })
scenario('a deliberate removal declared in the commit', false, c => { c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]); c.commit('drop BRAVO\n\nDocs-guard-allow: [BRAVO]') })
const renameLive = c => c.edit('OUTSTANDING.md', t => t.replace('### [BRAVO]', '### [BRAVO-CLOSED]'))
scenario('a live id renamed while its old id survives elsewhere — undeclared', true, c => { c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + item('BRAVO', 1).replace('Line 1 of BRAVO', 'The archived record of BRAVO')); c.commit('archive a BRAVO record'); renameLive(c) }, { mustSay: 'truncated on the way' })
scenario('the same rename, declared in the commit', false, c => { c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + item('BRAVO', 1).replace('Line 1 of BRAVO', 'The archived record of BRAVO')); c.commit('archive a BRAVO record'); renameLive(c); c.commit('rename\n\nDocs-guard-allow: [BRAVO]') })
scenario('over a ceiling on a docs-only change', true, c => c.edit('DECISIONS.md', t => t + 'x\n'.repeat(200)), { mustSay: 'over its ceiling' })
scenario('over a ceiling inside a code change is deferred, not failed', false, c => { c.edit('DECISIONS.md', t => t + 'x\n'.repeat(200)); c.edit('raptor-port/src/app.ts', t => t + 'export const b = 2\n') }, { mustSay: 'deferred (D29)' })
/* the row's shape since D141 (24 Sep 26): file, tier, ceiling — the edit must really change the ceiling, or
   these two scenarios would pass for the wrong reason (the "nothing changed" check below guards it) */
const raiseDecisions = t => { const u = t.replace(/(\['DECISIONS\.md',\s+1,\s+)\d+\]/, '$1400]'); if (u === t) throw new Error('the DECISIONS.md ceiling row was not found — update this self-test'); return u }
scenario('a ceiling moved in a commit that also touches src', true, c => { c.edit('raptor-port/scripts/docsize.mjs', raiseDecisions); c.edit('raptor-port/src/app.ts', t => t + 'export const b = 2\n'); c.commit('sneak') }, { mustSay: 'touches raptor-port/src' })
scenario('a ceiling moved in a docs-only commit', false, c => { c.edit('raptor-port/scripts/docsize.mjs', raiseDecisions); c.commit('raise, with its reason') })
/* [DOCSIZE-MERGE-CEILING] (21 Oct 26): a merge of main that CARRIES main's own docs-only ceiling move, beside code on
   both sides, is not a ceiling moved with code — compared with its first parent it read as one (29 Sep 26). The branch
   and main both touch the gate's file (so the merge is not the same as either side) and the same source file. A
   ceiling the merge sets ITSELF, or one moved with code on the branch before the merge, still fails. */
const setCeiling = (file, n) => t => {
  const u = t.replace(new RegExp(`(\\['${file.replace(/[.]/g, '\\.')}',\\s+\\d+,\\s+)\\d+\\]`), `$1${n}]`)
  if (u === t) throw new Error(`the ${file} ceiling row was not found or already ${n} — update this self-test`)
  return u
}
const mergeMainWithRaise = (c, { evil = false, branchMoves = false, pending = false } = {}) => {
  c.git('switch', '-q', '-c', 'feature')
  c.edit('raptor-port/scripts/docsize.mjs', t => t + '// the branch has a note of its own here\n')
  if (branchMoves) c.edit('raptor-port/scripts/docsize.mjs', setCeiling('raptor-port/CLAUDE.md', 999))
  c.edit('raptor-port/src/app.ts', t => t + 'export const b = 2\n'); c.commit('the branch: code')
  c.git('switch', '-q', 'main')
  c.edit('raptor-port/scripts/docsize.mjs', raiseDecisions); c.commit('main: raise, with its reason, docs only')
  c.edit('raptor-port/src/app.ts', t => 'export const z = 0\n' + t); c.commit('main: code')
  c.git('switch', '-q', 'feature')
  c.git('merge', '-q', '--no-ff', '--no-edit', ...(evil || pending ? ['--no-commit'] : []), 'main')
  if (evil) c.edit('raptor-port/scripts/docsize.mjs', setCeiling('DECISIONS.md', 500))
  if (evil && !pending) c.commit('merge main')
}
/* the same merge while it is still being made (not yet committed) — the check is run mid-merge, while resolving */
scenario('the same merge, not yet committed', false, c => mergeMainWithRaise(c, { pending: true }))
scenario('a ceiling set while the merge is still being made, with code', true, c => mergeMainWithRaise(c, { evil: true, pending: true }), { mustSay: 'the merge in progress' })
scenario('a merge of main that carried main\'s own docs-only ceiling move, code on both sides', false, c => mergeMainWithRaise(c))
scenario('a ceiling the merge itself sets (neither side\'s value), with code', true, c => mergeMainWithRaise(c, { evil: true }), { mustSay: 'touches raptor-port/src' })
scenario('a ceiling moved with code on the branch, then main merged in', true, c => mergeMainWithRaise(c, { branchMoves: true }), { mustSay: 'touches raptor-port/src' })

/* THE RULINGS (F7, D137, D390). A ruling is a full row in the full-text folder and a short line in its area file; a
   number is never lost or doubled, the map agrees with the files, and every live full row has one short line. */
const topOf = (t, line) => t.replace(/(\|---\|[-|]*\n)/, `$1${line}\n`)
const dropD = (t, d) => t.replace(new RegExp(`^\\|\\s*${d}\\s*\\|.*\\n`, 'm'), '')
const addBoth = (c, d, w, { full, short, map = true, home } = {}) => { c.edit(FULL, t => topOf(t, full ?? fullRow(d, w, home ?? 'this file'))); c.edit(AREA, t => topOf(t, short ?? shortRow(d, w))); if (map) setMap(c, AREA, `${d}, D2, D1`) }
scenario('a ruling number lost from both its files (F7)', true, c => { c.edit(FULL, t => dropD(t, 'D1')); c.edit(AREA, t => dropD(t, 'D1')); setMap(c, AREA, 'D2') }, { mustSay: 'D1 is GONE' })
scenario('a ruling\'s full row lost, its short line left', true, c => c.edit(FULL, t => dropD(t, 'D1')), { mustSay: 'D1 is GONE' })
scenario('a ruling number newly used twice (F7)', true, c => c.edit(FULL, t => t.replace('| D2 | 21 Sep 26 | b |', '| D1 | 21 Sep 26 | b |')), { mustSay: 'D1 now appears 2 times' })
scenario('a ruling number skipped — a parallel branch holds the range', false, c => addBoth(c, 'D9', 'z'))

/* THE STRUCTURE KEEPS ITSELF (D137, D390) — a ruling in the map file, a map out of step, a marked row left live, a row
   copied to two areas, a short line and its full row out of step: each FAILS by name; clean moves pass. */
const OTHER = '.claude/rules/decisions/other.md', OTHER_FULL = '.claude/decisions-full/other.md'
const OTHER_HEAD = '---\npaths:\n  - raptor-port/src/other/**\n---\n\n# Rulings — other\n\n| # | Date | The rule |\n|---|---|---|\n'
const addOther = (c, ids) => c.edit('DECISIONS.md', t => t.replace('| Archive |', mapRow('Other', OTHER, ids) + '\n| Archive |'))
scenario('the rulings in the D390 shape, unchanged', false, () => {})
scenario('a ruling written in DECISIONS.md instead of its area', true, c => c.edit('DECISIONS.md', t => t + '\n' + fullRow('D9', 'z') + '\n'), { mustSay: 'is written in DECISIONS.md' })
scenario('a new ruling the map does not list', true, c => addBoth(c, 'D9', 'z', { map: false }), { mustSay: 'does not match the files' })
scenario('the map listing a ruling its file does not hold', true, c => setMap(c, AREA, 'D2, D1, D7'), { mustSay: 'does not match the files' })
scenario('a replaced ruling left live in the full-text folder', true, c => c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **REPLACED BY D2 (21 Sep 26).** a |')), { mustSay: 'backlog-archive.mjs --rulings' })
scenario('a spent permission left live', true, c => c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **SPENT 21 Sep 26 — merged.** a |')), { mustSay: 'marked replaced/spent' })
scenario('an archived row without its mark', true, c => c.edit('DECISIONS-ARCHIVE.md', t => t.replace('**REPLACED BY D1 (21 Sep 26).** ', '')), { mustSay: 'without its mark' })
scenario('a ruling copied into a second area', true, c => { c.write(OTHER, OTHER_HEAD + shortRow('D1', 'a') + '\n'); c.write(OTHER_FULL, FULL0.replace('general', 'other').replace(/^\| D2 .*\n/m, '')); addOther(c, 'D1') }, { mustSay: 'D1 now appears 2 times' })
scenario('an area file the map does not name', true, c => c.write(OTHER, OTHER_HEAD), { mustSay: 'is not in the map' })
/* An example row inside a code block is not a ruling (Astra's final read, 24 Sep 26). */
scenario('a lost ruling "replaced" by an example row in a code block', true, c => { c.edit(FULL, t => dropD(t, 'D1') + '\n~~~md\n' + fullRow('D1', 'example') + '\n~~~\n'); c.edit(AREA, t => dropD(t, 'D1')); setMap(c, AREA, 'D2') }, { mustSay: 'D1 is GONE' })
scenario('the map listing a ruling twice', true, c => setMap(c, AREA, 'D2, D1, D1'), { mustSay: 'twice under' })
/* Fable's final read, 24 Sep 26: a ruling filed and then dropped on the SAME branch, a row typed with odd
   spacing, and a mark naming a ruling that does not exist. */
scenario('a ruling added in one commit and dropped in a later one', true, c => { addBoth(c, 'D9', 'z'); c.commit('file D9'); c.edit(FULL, t => dropD(t, 'D9')); c.edit(AREA, t => dropD(t, 'D9')); setMap(c, AREA, 'D2, D1') }, { mustSay: 'D9 is GONE' })
scenario('a row typed with odd spacing is failed for its shape', true, c => addBoth(c, 'D9', 'z', { full: '|D9| 21 Sep 26 | z | **Rule z.** z | this file |' }), { mustSay: 'not in the shape' })
scenario('an oddly spaced row, committed, then dropped', true, c => { addBoth(c, 'D9', 'z', { full: '|D9 | 21 Sep 26 | z | **Rule z.** z | this file |' }); c.commit('file D9'); c.edit(FULL, t => dropD(t, 'D9')); c.edit(AREA, t => dropD(t, 'D9')); setMap(c, AREA, 'D2, D1') }, { mustSay: 'D9 is GONE' })
scenario('a mark naming a ruling that does not exist', true, c => c.edit('DECISIONS-ARCHIVE.md', t => t.replace('**REPLACED BY D1 (21 Sep 26).**', '**REPLACED BY D1370 (21 Sep 26).**')), { mustSay: 'no such ruling exists' })
/* a real new area carries paths: (D137) — without them it would load in every chat (the misfiling check, D140) */
scenario('a ruling MOVED to another area, the map updated', false, c => { c.write(OTHER, OTHER_HEAD + shortRow('D1', 'a') + '\n'); c.write(OTHER_FULL, FULL0.replace('general', 'other').replace(/^\| D2 .*\n/m, '')); c.edit(FULL, t => dropD(t, 'D1')); c.edit(AREA, t => dropD(t, 'D1')); addOther(c, 'D1'); setMap(c, AREA, 'D2') })
scenario('a register row deleted while the rule map still names it (F7)', true, c => c.edit('raptor-port/docs/superpowers/specs/x-behaviour-register.md', t => t.replace('- **X1** — the first rule.\n', '')), { mustSay: 'X1 is in' })

/* THE SHORT LINES (D390): one per live full row, the same area and date, within the cap, their change tail naming
   exactly what the full row's marks name; a full row left in an area file is a new ruling not yet converted. */
scenario('a full row left in an area file', true, c => { c.edit(AREA, t => topOf(t, fullRow('D9', 'z'))); setMap(c, AREA, 'D9, D2, D1') }, { mustSay: 'is still in .claude/rules/decisions/general.md' })
scenario('…and one whose heading cannot serve says so, before the converter is run', true, c => { c.edit(AREA, t => topOf(t, '| D9 | 21 Sep 26 | z | **Three things:** z | `OUTSTANDING.md` |')); setMap(c, AREA, 'D9, D2, D1') }, { mustSay: 'the converter will refuse it' })
scenario('a short line with no full row', true, c => { c.edit(AREA, t => topOf(t, shortRow('D9', 'z'))); setMap(c, AREA, 'D9, D2, D1') }, { mustSay: 'has no full row' })
scenario('a full row with no short line', true, c => c.edit(FULL, t => topOf(t, fullRow('D9', 'z'))), { mustSay: 'has no short line' })
scenario('a short line whose date is not its full row\'s', true, c => c.edit(AREA, t => t.replace(shortRow('D1', 'a'), shortRow('D1', 'a', '', '22 Sep 26'))), { mustSay: 'the date is the full row' })
scenario('a short line over the cap', true, c => c.edit(AREA, t => t.replace(shortRow('D1', 'a'), `| D1 | 21 Sep 26 | ${'x'.repeat(351)} |`)), { mustSay: 'at most 350' })
const narrowD1 = c => c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a | **Rule a.** a |', '| D1 | 21 Sep 26 | a | **— NARROWED 22 Sep 26 BY D2: only b.** **Rule a.** a |'))
scenario('a change mark its short line does not name', true, narrowD1, { mustSay: 'does not name D2' })
scenario('a change tail naming a ruling the full row has no mark for', true, c => c.edit(AREA, t => t.replace(shortRow('D1', 'a'), shortRow('D1', 'a', ' — changed by D2'))), { mustSay: 'carries no mark for' })
scenario('a change mark and its tail, in step', false, c => { narrowD1(c); c.edit(AREA, t => t.replace(shortRow('D1', 'a'), shortRow('D1', 'a', ' — changed by D2'))) })
scenario('a row with five column dividers (a cell missing)', true, c => c.edit(FULL, t => t.replace(fullRow('D1', 'a'), '| D1 | 21 Sep 26 | a | **Rule a.** a `OUTSTANDING.md` |')), { mustSay: 'column dividers' })
scenario('a short line holding a "|" is a row of the wrong shape', true, c => c.edit(AREA, t => t.replace(shortRow('D1', 'a'), '| D1 | 21 Sep 26 | Rule a|b. |')), { mustSay: 'column dividers' })
scenario('an area file with no byte tripwire', true, c => { c.write('.claude/rules/decisions/third.md', OTHER_HEAD.replace('other', 'third')); c.edit('DECISIONS.md', t => t.replace('| Archive |', mapRow('Third', '.claude/rules/decisions/third.md', '—') + '\n| Archive |')) }, { mustSay: 'no byte tripwire' })
scenario('a NEW row that changes an older one the older one does not name (back-mark)', true, c => addBoth(c, 'D9', 'z', { full: '| D9 | 21 Sep 26 | z | **Rule z.** Narrows D1 for one case. | `OUTSTANDING.md` |' }), { mustSay: 'carries no mark naming D9' })
scenario('…and with the older row marked and its tail in step, it passes', false, c => { addBoth(c, 'D9', 'z', { full: '| D9 | 21 Sep 26 | z | **Rule z.** Narrows D1 for one case. | this file |' }); c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a | **Rule a.** a |', '| D1 | 21 Sep 26 | a | **— NARROWED 21 Sep 26 BY D9: one case.** **Rule a.** a |')); c.edit(AREA, t => t.replace(shortRow('D1', 'a'), shortRow('D1', 'a', ' — changed by D9'))) })
scenario('a rulings area file over its byte tripwire on a docs-only change', true, c => c.edit(AREA, t => t + '\n' + 'Prose. '.repeat(1000) + '\n'), { mustSay: 'bytes over its tripwire' })

const addRow = (c, home) => addBoth(c, 'D3', 'c', { home })
scenario('a new ruling whose home does not exist (F6)', true, c => addRow(c, '`docs/nowhere.md`'), { mustSay: 'no such file exists' })
scenario('a new ruling naming a home this change never wrote (D29\'s own defect)', true, c => addRow(c, '`OUTSTANDING.md`'), { mustSay: 'does not touch that file' })
scenario('a new ruling whose home was written in the same change', false, c => { addRow(c, '`OUTSTANDING.md`'); c.edit('OUTSTANDING.md', t => t + '\nThe ruling D3, carried here.\n') })
scenario('a new ruling with only a future home ("on build:")', false, c => addRow(c, 'this file; on build: `OUTSTANDING.md`'))
/* [RULING-HOMES-AUDIT] (28 Sep 26): a document home must also SAY the new ruling's number — touching it is not carrying it */
scenario('a new ruling whose home was touched but never names its number', true, c => { addRow(c, '`OUTSTANDING.md`'); c.edit('OUTSTANDING.md', t => t + '\nThe ruling, carried here without its number.\n') }, { mustSay: 'never mentions D3' })
scenario('a new ruling whose home names it only inside a longer number (D30)', true, c => { addRow(c, '`OUTSTANDING.md`'); c.edit('OUTSTANDING.md', t => t + '\nThe ruling D30, a different one.\n') }, { mustSay: 'never mentions D3' })
scenario('a new ruling whose home names it inside a range (D1–D3)', false, c => { addRow(c, '`OUTSTANDING.md`'); c.edit('OUTSTANDING.md', t => t + '\nThe rulings D1–D3, carried here.\n') })
scenario('a new ruling homed in the append-only archive needs no number there', false, c => { addRow(c, '`OUTSTANDING-ARCHIVE.md`'); c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\nA note appended.\n') })
scenario('a short line naming a path is not read as a home', false, c => c.edit(AREA, t => t.replace(shortRow('D1', 'a'), '| D1 | 21 Sep 26 | Rule a, built in `docs/nowhere.md`. |')))

/* THE PAGES (owner, D1735, 7 Nov 26 — the rules diet, plan raptor-port/docs/superpowers/plans/2026-11-07-rules-diet-plan.md
   §5): an area converted to a page of how it works now, beside one still in short lines — both shapes in one repo, as
   while the areas convert one at a time. Each check fails by name; the legitimate pages pass. */
const PAGE_HEAD = '---\npaths:\n  - raptor-port/src/other/**\n---\n\n<!-- shape: page -->\n\n# Other — how it works now\n\nEach line states a rule as it stands, the rulings behind it after it; their full rows are searched.\n\n'
const otherPage = ({ topic = ['- Rule five holds on every screen of the other area [D5].'], settled = ['- The other screen keeps the look it was built with [D6].'], from = ['- General: rule a bears on the other area too [D1].'], noFrom = false } = {}) =>
  PAGE_HEAD + ['## The rules', ...topic, '', '## Settled designs, by screen', ...settled, '', ...(noFrom ? [] : ['## From other areas', ...from, ''])].join('\n')
const OTHER_FULL0 = ['# Rulings — other: the full rows', '', '| # | Date | ruling | meaning | home |', '|---|---|---|---|---|', fullRow('D6', 'f', 'this file'), fullRow('D5', 'e', 'this file'), ''].join('\n')
const withD7 = topOf(OTHER_FULL0, fullRow('D7', 'g', 'this file'))
const withPage = (c, page = {}, { full = OTHER_FULL0, ids = 'D6, D5' } = {}) => { c.write(OTHER, typeof page === 'string' ? page : otherPage(page)); c.write(OTHER_FULL, full); addOther(c, ids) }
const narrowD5 = full => full.replace('| D5 | 21 Sep 26 | e | **Rule e.** e |', '| D5 | 21 Sep 26 | e | **— NARROWED 22 Sep 26 BY D2: only on Mondays.** **Rule e.** e |')
const RULE_FILE = '.claude/rules/shipping.md'
const GENERAL_PAGE = '<!-- shape: page -->\n\n# General — how it works now\n\n- Rule a holds in every chat, whatever the area [D1].\n- Rule b holds in every chat, whatever the area [D2].\n'
scenario('an area converted to a page beside one still in short lines (both shapes)', false, c => withPage(c))
/* D1932: a converted page's size is a hard limit — every page has a row, is under it, and its limit is raised only with his ruling cited */
const pageLimit = (c, set, limit, by = 'D1932') => c.edit('raptor-port/scripts/docsize.mjs', t => t.replace("['.claude/rules/decisions/other.md', 6000, 6000, 'D1932'],\n", set === null ? '' : `['.claude/rules/decisions/other.md', ${set}, ${limit}, '${by}'],\n`).replace("['.claude/rules/decisions/other.md', 2, 6000]", `['.claude/rules/decisions/other.md', 2, ${limit ?? 6000}]`))
scenario('a converted page with no row in PAGE_LIMITS (D1932)', true, c => { withPage(c); pageLimit(c, null) }, { mustSay: '.claude/rules/decisions/other.md is a converted page with no row in' })
scenario('a converted page over its hard limit (D1932)', true, c => { withPage(c); pageLimit(c, 200, 200) }, { mustSay: 'over its HARD LIMIT of 200' })
scenario('a page\'s limit raised with only D1932 beside it (D1932)', true, c => { withPage(c); pageLimit(c, 200, 6000) }, { mustSay: 'hard limit was raised from 200 to 6000 without a ruling' })
scenario('…raised with a live ruling of his cited, it passes', false, c => { withPage(c); pageLimit(c, 200, 6000, 'D5') })
scenario('a page\'s live ruling stated nowhere', true, c => withPage(c, {}, { full: withD7, ids: 'D7, D6, D5' }), { mustSay: 'D7 is a live ruling of .claude/rules/decisions/other.md, a page, and no statement states it' })
scenario('…cited only in a list of numbers', true, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '- See [D5, D7].'] }, { full: withD7, ids: 'D7, D6, D5' }), { mustSay: 'cited only at .claude/rules/decisions/other.md line' })
scenario('…cited only in a code span (an example, not a citation)', true, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '- A citation written in code, as `[D7]`, is an example only.'] }, { full: withD7, ids: 'D7, D6, D5' }), { mustSay: 'D7 is a live ruling' })
/* the step-1 reader's F1 (7 Nov 26): a ruling is stated on its home page, or — a GENERAL ruling — in an always-loaded
   rules file (plan §2); a scoped area's ruling in an always-loaded file, or on another page, is only pointed to */
scenario('…a scoped area\'s ruling stated only in an always-loaded rules file is not stated (plan §2: only a general ruling may be)', true, c => { withPage(c, {}, { full: withD7, ids: 'D7, D6, D5' }); c.write(RULE_FILE, '# Shipping\n\n- Rule seven holds in every chat, whatever the area [D7].\n') }, { mustSay: 'cited only at .claude/rules/shipping.md line 3, a page or file that may only point to it' })
scenario('…a general ruling stated in an always-loaded rules file instead of the general page', false, c => { c.write(AREA, GENERAL_PAGE.replace('- Rule b holds in every chat, whatever the area [D2].\n', '')); c.write(RULE_FILE, '# Shipping\n\n- Rule b holds in every chat, whatever the area [D2].\n') })
const FOURTH = '.claude/rules/decisions/fourth.md', FOURTH_FULL = '.claude/decisions-full/fourth.md'
const fourthPage = ({ topic = ['- Rule eleven holds on every screen of the fourth area [D11].'], from = ['- General: rule a bears on the fourth area too [D1].'] } = {}) =>
  PAGE_HEAD.replace('src/other/**', 'src/fourth/**').replace('# Other —', '# Fourth —') + ['## The rules', ...topic, '', '## Settled designs, by screen', '- The fourth screen keeps the look it was built with [D11].', '', '## From other areas', ...from, ''].join('\n')
const FOURTH_FULL0 = ['# Rulings — fourth: the full rows', '', '| # | Date | ruling | meaning | home |', '|---|---|---|---|---|', fullRow('D11', 'k', 'this file'), ''].join('\n')
const withFourth = (c, page = fourthPage(), full = FOURTH_FULL0, ids = 'D11') => { c.write(FOURTH, page); c.write(FOURTH_FULL, full); c.edit('DECISIONS.md', t => t.replace('| Archive |', mapRow('Fourth', FOURTH, ids) + '\n| Archive |')) }
const D7in4 = topOf(FOURTH_FULL0, fullRow('D7', 'g', 'this file'))
const point7 = { from: ['- General: rule a bears on the other area too [D1].', '- Fourth: the fourth screen rule bears here too [D7].'] }
scenario('a page\'s ruling pointed to only from another page\'s "From other areas" is not stated (F1)', true, c => { withPage(c, point7); withFourth(c, fourthPage(), D7in4, 'D7, D11') }, { mustSay: 'D7 is a live ruling of .claude/rules/decisions/fourth.md, a page, and no statement states it' })
scenario('…and stated on its own page as well, it passes', false, c => { withPage(c, point7); withFourth(c, fourthPage({ topic: ['- Rule eleven holds on every screen of the fourth area [D11].', '- Rule seven holds on the fourth screens as well [D7].'] }), D7in4, 'D7, D11') })
scenario('a general ruling pointed to only from an area page, the general page not stating it (F1)', true, c => { c.write(AREA, GENERAL_PAGE.replace('- Rule a holds in every chat, whatever the area [D1].\n', '')); withPage(c) }, { mustSay: 'D1 is a live ruling of .claude/rules/decisions/general.md, a page' })
/* the step-1 reader's F2: a line restating a converted area's ruling without the ruling that changed it fails wherever it
   stands — an always-loaded rules file (read in every chat) or another page's pointer — not only on its home page */
scenario('an always-loaded rules file restating a page\'s ruling without its change fails, the page itself right (F2)', true, c => { withPage(c, { topic: ['- Rule five holds on every screen of the other area, on Mondays only [D5, D2].'] }, { full: narrowD5(OTHER_FULL0) }); c.write(RULE_FILE, '# Shipping\n\n- Rule five holds on every screen of the other area, as first ruled [D5].\n') }, { mustSay: '.claude/rules/shipping.md line 3 states D5 but does not cite D2' })
scenario('…the reader\'s shape: the page states only the narrowing, the rules file the ruling as first ruled (F2)', true, c => { withPage(c, { topic: [] }, { full: OTHER_FULL0.replace('| D5 | 21 Sep 26 | e | **Rule e.** e |', '| D5 | 21 Sep 26 | e | **— NARROWED 22 Sep 26 BY D6: only on Mondays.** **Rule e.** e |') }); c.write(RULE_FILE, '# Shipping\n\n- Rule five holds on every day of the week, as first ruled [D5].\n') }, { mustSay: 'states D5 but does not cite D6' })
scenario('another page\'s pointer restating a page\'s ruling without its change fails (F2)', true, c => { withPage(c, point7); withFourth(c, fourthPage({ topic: ['- Rule seven holds on the fourth screens, as rule eleven narrows it [D7, D11].'] }), D7in4.replace('| D7 | 21 Sep 26 | g | **Rule g.** g |', '| D7 | 21 Sep 26 | g | **— NARROWED 22 Sep 26 BY D11: only on Mondays.** **Rule g.** g |'), 'D7, D11') }, { mustSay: '.claude/rules/decisions/other.md line 20 states D7 but does not cite D11' })
/* the step-1 reader's F6: a dash before a number is a range only when the number carries its own D */
scenario('a date after a dash ("D5 – 3 Nov 26") is no range (F6)', false, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area, as ruled D5 – 3 Nov 26 [D5].'] }))
{
  const RLc = await import(pathToFileURL(join(HERE, 'docsize-rulings.mjs')).href)
  for (const [text, want] of [['D1734 – 7 Nov 26', 'D1734'], ['D1500–02', 'D1500'], ['[D5–D7]', 'D5,D6,D7'], ['D654-D656', 'D654,D655,D656']]) {
    if (!take()) continue
    const got = [...RLc.citesIn(text).all].sort().join(), ok = got === want; if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  citesIn: "${text}" — expected ${want}, got ${got}`)
  }
}
scenario('a line stating a ruling as it was, beside a separate line citing the ruling that narrowed it (D43 / D755)', true, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '- Rule b bears on the other area on Mondays only [D2].'] }, { full: narrowD5(OTHER_FULL0) }), { mustSay: 'states D5 but does not cite D2' })
scenario('…and with the narrowing cited on the line it narrows, it passes', false, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area, on Mondays only [D5, D2].'] }, { full: narrowD5(OTHER_FULL0) }))
scenario('a page citing a ruling archived as replaced', true, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '- Rule zero holds on the other screen as before [D0].'] }), { mustSay: 'cites D0, which D1 replaced' })
scenario('a page citing a number that is no ruling', true, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '- Rule four hundred holds on the other screen [D400].'] }), { mustSay: 'cites D400, which is no ruling' })
scenario('a range on a page cites each ruling inside it', false, c => withPage(c, { topic: ['- Rules five and six hold on every screen of the other area, settled designs included [D5–D6].'], settled: ['- The other screen keeps the look it was built with, as the rules above say.'] }))
scenario('a page holding a table row', true, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '', '| D6 | 21 Sep 26 | Rule f. |'] }), { mustSay: 'a page holds no table rows' })
scenario('a full row left on a page', true, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '', fullRow('D7', 'g', 'this file')] }, { full: OTHER_FULL0 }), { mustSay: 'a page holds no rows' })
scenario('an area page without its "From other areas" section', true, c => withPage(c, { noFrom: true }), { mustSay: 'no "## From other areas" section' })
scenario('a statement over the cap', true, c => withPage(c, { topic: ['- Rule five holds ' + 'and holds '.repeat(70) + 'on every screen [D5].'] }), { mustSay: 'at most 600' })
scenario('a statement written in capitals', true, c => withPage(c, { topic: ['- RULE FIVE HOLDS ON EVERY SCREEN OF THE OTHER AREA [D5].'] }), { mustSay: 'mostly in capitals' })
/* A LOOK-ONLY DESIGN CHOICE (his D3241, D3243 — 4 Dec 26): how one screen looks is homed in its job's backlog item (and
   plan) instead of on the page — its full row's last cell opens "Look only: [ITEM]"; the item must name the ruling while it
   is in the backlog, and once it has left, a test must. The check moves, it does not go. */
const lookD7 = (item = 'CHARLIE') => topOf(OTHER_FULL0, fullRow('D7', 'g', `Look only: [${item}]`))
const withLook = (c, { item = 'CHARLIE', cite = true, test = false, full } = {}) => {
  withPage(c, {}, { full: full ?? lookD7(item), ids: 'D7, D6, D5' })
  if (cite) c.edit('OUTSTANDING.md', t => t.replace('### [CHARLIE] The CHARLIE item — OPEN\n', '### [CHARLIE] The CHARLIE item — OPEN\n\nHis D7: the small arrows are drawn 44 wide on this window, nowhere else.\n'))
  if (test) c.write('raptor-port/src/look.test.ts', "it('the small arrows are 44 wide (his D7)', () => {})\n")
}
scenario('a look-only choice homed in its job\'s item, the item naming it: no page line owed (D3241)', false, c => withLook(c), { mustSay: 'kept off the pages by this change: D7 ([CHARLIE])' })
scenario('…the item not naming the ruling: fails, by name', true, c => withLook(c, { cite: false }), { mustSay: 'D7 is a look-only choice homed in [CHARLIE], and that item never names D7' })
scenario('…its item not in the backlog and no test naming it: fails (D3243)', true, c => withLook(c, { item: 'GONE', cite: false }), { mustSay: 'D7 is a look-only choice of [GONE], which is not in OUTSTANDING.md, and no test names D7' })
scenario('…its item gone, a test naming the ruling: held by the test, passes (D3243)', false, c => withLook(c, { item: 'GONE', cite: false, test: true }))
scenario('…the item named only in a code span of the backlog names nothing', true, c => { withLook(c, { cite: false }); c.edit('OUTSTANDING.md', t => t.replace('### [CHARLIE] The CHARLIE item — OPEN\n', '### [CHARLIE] The CHARLIE item — OPEN\n\nAn example, written `D7`, is no citation of the ruling at all.\n')) }, { mustSay: 'that item never names D7' })
scenario('…another item naming the ruling is not its home', true, c => { withLook(c, { cite: false }); c.edit('OUTSTANDING.md', t => t.replace('### [BRAVO] The BRAVO item — OPEN\n', '### [BRAVO] The BRAVO item — OPEN\n\nHis D7 is spoken of here, in another job\'s item.\n')) }, { mustSay: 'that item never names D7' })
/* THE REGISTER OF RULES HELD BY TESTS (his D3306, D3307 — 5 Dec 26). The function has its own tests; these hold the
   WIRING: without them the call could leave docsize.mjs and every scenario above would stay green (the blind Opus read's
   F4, chat A279 — confirmed by running this file with the call removed). One real row each: a title no test has fails
   by name; the same row citing a live test passes. */
const heldRow = title => c => {
  c.write('raptor-port/docs/held-by-tests.md', ['# Built rules held by tests', '', '| Claim | Test file | Title |', '|---|---|---|', `| a claim | \`src/held.test.ts\` | \`${title}\` |`, ''].join('\n'))
  c.write('raptor-port/src/held.test.ts', "it('here', () => {})\n")
}
scenario('the held-rules register naming a test title that does not exist fails, by name (D3306)', true, heldRow('gone'), { mustSay: 'no test titled "gone"' })
scenario('…the same row naming a live test passes', false, heldRow('here'))
/* THE LIST OF WHAT NOBODY CAN DO TODAY ([ASK-GATE], his D4568, D4573 — 25 Dec 26). Every helper is handed it, so a line that
   has come true, or whose step is closed, would shelve real faults. Each line holds by a test and an open item. */
const TODAY = 'raptor-port/docs/cannot-happen-today.md'
const withToday = ({ line = '| `man-moved` | move a man | no screen does it | `moveman` | [CHARLIE] |', ruled = '| `undo-inputs` | Undo reaches one squadron | it reaches both | [ZULU] 2 (on `claude/x`) |', tests = ['| `man-moved` | `src/held.test.ts` | `here` |', '| `undo-inputs` | `src/held.test.ts` | `here` |'], map = TODAY } = {}) => c => {
  c.write(TODAY, ['# The list', '', '## Part 1. What nobody can do today', '', '| Name | Nobody can | Why | Gives it away | Ends when |', '|---|---|---|---|---|', line, '', '## Part 2. What he has ruled that is not built yet', '', '| Name | He has ruled | Today | Ends when |', '|---|---|---|---|', ruled, '', '## The test that holds each line', '', '| Name | Test file | Title |', '|---|---|---|', ...tests, ''].join('\n'))
  c.write('raptor-port/src/held.test.ts', "it('here', () => {})\n")
  c.write('raptor-port/CLAUDE.md', '# The guide\n\n## Where things live\n\n| Need | Go to |\n|---|---|\n| the list | `' + map + '` |\n')
}
scenario('the list of what nobody can do today, each line with its test and its open item: passes', false, withToday())
scenario('…a line with no test fails, by name', true, withToday({ tests: ['| `undo-inputs` | `src/held.test.ts` | `here` |'] }), { mustSay: '`man-moved` has no test' })
scenario('…a test row whose line is gone fails', true, withToday({ tests: ['| `man-moved` | `src/held.test.ts` | `here` |', '| `undo-inputs` | `src/held.test.ts` | `here` |', '| `two-moons` | `src/held.test.ts` | `here` |'] }), { mustSay: '`two-moons` is no line of the list' })
scenario('…a test title that is gone fails', true, withToday({ tests: ['| `man-moved` | `src/held.test.ts` | `gone` |', '| `undo-inputs` | `src/held.test.ts` | `here` |'] }), { mustSay: 'no test titled "gone"' })
scenario('…an "Ends when" that is no open item fails', true, withToday({ line: '| `man-moved` | move a man | no screen does it | `moveman` | [OLD] |' }), { mustSay: 'ends with [OLD], which is no open item' })
scenario('…an item said to stand on another branch that this backlog holds fails', true, withToday({ ruled: '| `undo-inputs` | Undo reaches one squadron | it reaches both | [BRAVO] 2 (on `claude/x`) |' }), { mustSay: 'take the "(on …)" mark off [BRAVO]' })
scenario('…a line the check cannot read fails', true, withToday({ line: '| man-moved | move a man | no screen does it | `moveman` | [CHARLIE] |', tests: ['| `undo-inputs` | `src/held.test.ts` | `here` |'] }), { mustSay: 'a line it cannot read' })
scenario('…a name that stands twice, the second untrue, fails', true, withToday({ line: '| `man-moved` | move a man | no screen does it | `moveman` | [CHARLIE] |\n| `man-moved` | press Undo | none | `undo` | [CHARLIE] |' }), { mustSay: '`man-moved` stands twice' })
scenario('…a line that lost a cell fails', true, withToday({ line: '| `man-moved` | move a man | no screen does it | [CHARLIE] |' }), { mustSay: '4 cells, not 5' })
scenario('…a second line set in by a space is read, and wants its test', true, withToday({ line: '| `man-moved` | move a man | no screen does it | `moveman` | [CHARLIE] |\n | `two-moons` | see two | none | `moon` | [CHARLIE] |' }), { mustSay: '`two-moons` has no test' })
scenario('…with no row in the project guide\'s map it fails', true, withToday({ map: 'nothing' }), { mustSay: 'no row in raptor-port/CLAUDE.md' })
scenario('…the list gone though the base had it fails', true, c => { withToday()(c); c.commit('the list'); c.listed = c.git('rev-parse', 'HEAD').trim(); rmSync(join(c.dir, TODAY)) }, { mustSay: TODAY + ' is gone', base: c => c.listed })
/* the two blind reads' cases (4 Dec 26): what counts as the item NAMING the ruling */
const intoCharlie = (c, text) => c.edit('OUTSTANDING.md', t => t.replace('### [CHARLIE] The CHARLIE item — OPEN\n', '### [CHARLIE] The CHARLIE item — OPEN\n\n' + text + '\n'))
scenario('…an item naming only a range that spans the ruling does not name it (Opus 4)', true, c => { withLook(c, { cite: false }); intoCharlie(c, 'Rulings D5–D9 were read for this job, every one of them.') }, { mustSay: 'that item never names D7' })
scenario('…a stray backtick earlier in the item does not hide the number (Opus 5)', false, c => { withLook(c); intoCharlie(c, 'Where: the `Arrows.tsx file, one backtick short.') })
scenario('…a tilde-fenced example is not a look-only home (Astra 1)', true, c => { withLook(c, { cite: false }); intoCharlie(c, '~~~md\nD7\n~~~') }, { mustSay: 'that item never names D7' })
scenario('…an HTML comment is not a look-only home (Astra 1)', true, c => { withLook(c, { cite: false }); intoCharlie(c, '<!-- D7 -->') }, { mustSay: 'that item never names D7' })
scenario('the page repair the refusal names clears it: the rule stated on the page, "Look only" off its row (Astra 2)', false, c => withPage(c, { topic: ['- Rule five holds on every screen of the other area [D5].', '- The small arrows are drawn 44 wide on this window [D7].'] }, { full: withD7, ids: 'D7, D6, D5' }))
scenario('"Look only" that does not open the home cell is no mark: the ruling is owed a page line as before', true, c => withLook(c, { full: topOf(OTHER_FULL0, fullRow('D7', 'g', 'filed as [CHARLIE]; Look only: [CHARLIE]')) }), { mustSay: 'D7 is a live ruling of .claude/rules/decisions/other.md, a page, and no statement states it' })
scenario('a look-only choice that changes a ruling the page states is still cited on that line (the change marks stand)', true, c => withLook(c, { full: topOf(narrowD5(OTHER_FULL0).replace('BY D2: only on Mondays', 'BY D7: only on Mondays'), fullRow('D7', 'g', 'Look only: [CHARLIE]')) }), { mustSay: 'states D5 but does not cite D7' })
/* A RULING HELD UNDER D3380 (his D3380, D3393 — the plan 2026-12-07-held-by-runners-plan.md §2, Part B, 8 Dec 26): a new
   ruling that only settles how one built thing behaves leaves its page once a test holds it whole; its register entry
   carries "Held under D3380: D<n>", and every test the entry cites must itself carry D<n> and "ask him before changing"
   in its title or a comment inside it or just above it — the old finder (any test anywhere naming it) does not count.
   Written red first (chat 318). */
const ASKW = 'his ruling — ask him before changing'
const withHeld = (c, { mark = 'Held under D3380: D7', test = `// D7 — ${ASKW}\nit('the arrows keep their place', () => {})\n`, stated = false, elsewhere = false } = {}) => {
  withPage(c, stated ? { topic: ['- Rule five holds on every screen of the other area [D5].', '- The arrows keep their place on this window [D7].'] } : {}, { full: withD7, ids: 'D7, D6, D5' })
  c.write('raptor-port/docs/held-by-tests.md', ['# Built rules held by tests', '', '## The other page', '', '#### Line: The arrows keep their place… [D7]', '', '> - The arrows keep their place on this window [D7].', '', ...(mark ? [mark, ''] : []), '| Claim | Test file | Title |', '|---|---|---|', '| 1 The arrows keep their place | `src/held.test.ts` | `the arrows keep their place` |', ''].join('\n'))
  c.write('raptor-port/src/held.test.ts', test)
  /* a test elsewhere that names D7 with the words: the old finder would take it — the mark must not */
  if (elsewhere) c.write('raptor-port/src/other.test.ts', `it('D7 — ${ASKW}', () => {})\n`)
}
scenario('a ruling held under D3380, its cited test carrying its number and the words: no page line owed (D3380, D3393)', false, c => withHeld(c))
scenario('…its cited test lacking the number fails, by name — another test naming it does not count', true, c => withHeld(c, { test: `// ${ASKW}\nit('the arrows keep their place', () => {})\n`, elsewhere: true }), { mustSay: 'D7 is marked "Held under D3380"' })
scenario('…its cited test lacking "ask him before changing" fails, by name', true, c => withHeld(c, { test: "// D7\nit('the arrows keep their place', () => {})\n" }), { mustSay: 'the words "ask him before changing"' })
scenario('…the number and the words only in a comment far from the test fail', true, c => withHeld(c, { test: `// D7 — ${ASKW}\n\nconst far = 1\n\nit('the arrows keep their place', () => {})\n` }), { mustSay: 'D7 is marked "Held under D3380"' })
scenario('…marked, held, and still stated on its page as well: passes', false, c => withHeld(c, { stated: true }))
scenario('…the same entry with no mark: the ruling is unstated, as before', true, c => withHeld(c, { mark: null }), { mustSay: 'D7 is a live ruling of .claude/rules/decisions/other.md, a page, and no statement states it' })
scenario('…a malformed mark fails loud, by line', true, c => withHeld(c, { mark: 'Held under D3380 D7' }), { mustSay: 'Held under D3380: D' })
/* fixes round 2, Astra 3: a mark in a list's, a heading's or a quote's shape fails loud too — even with the ruling still
   stated on its page, so the page line cannot hide the bad mark */
for (const bad of ['1. Held under D3380: D7', '### Held under D3380: D7', '> Held under D3380: D7']) scenario(`…a mark written "${bad}" fails loud, the ruling still stated on its page (Astra 3)`, true, c => withHeld(c, { mark: bad, stated: true }), { mustSay: 'a mark not in its one shape' })
scenario('the map of a converted area naming a ruling its full-text file does not hold', true, c => withPage(c, {}, { ids: 'D7, D6, D5' }), { mustSay: 'does not match the files' })
scenario('the map of a converted area missing a ruling of its full-text file', true, c => withPage(c, {}, { ids: 'D6' }), { mustSay: 'does not match the files' })
scenario('the general area converted — loaded in every chat, it needs no Settled or From other areas section', false, c => c.write(AREA, GENERAL_PAGE))
scenario('once the general page converts, an always-loaded rules file stating a ruling without its change fails', true, c => { narrowD1(c); c.write(AREA, GENERAL_PAGE.replace('[D1].', 'on Mondays only [D1, D2].')); c.write(RULE_FILE, '# Shipping\n\n- Rule a holds in every chat, as it was first ruled [D1].\n') }, { mustSay: '.claude/rules/shipping.md line 3 states D1 but does not cite D2' })
scenario('…while the general area is still in short lines, that file is not judged', false, c => { narrowD1(c); c.edit(AREA, t => t.replace(shortRow('D1', 'a'), shortRow('D1', 'a', ' — changed by D2'))); withPage(c); c.write(RULE_FILE, '# Shipping\n\n- Rule a holds in every chat, as it was first ruled [D1].\n') })

/* THE GUIDE AND ITS FULL TEXT (D391): every short form names one ### heading of guide-full.md, every heading is named
   exactly once, its ## sections mirror the guide's, a short form stays within the cap. */
const GUIDE = 'raptor-port/CLAUDE.md', GFULL = 'raptor-port/docs/guide-full.md'
const gPtr = (h, s = `**Rule ${h}.** Do it.`) => `${s} · full text: docs/guide-full.md §${h}`
const guideOf = (...ls) => ['# Guide', '', '## How to work here', '', ...ls, '', '## Where things live', '', '| Need | Go to |', '|---|---|', '| the full text | `docs/guide-full.md` |', ''].join('\n')
const fullOf = (...hs) => ['# Guide — full text', '', '## How to work here', '', ...hs.flatMap(h => [`### ${h}`, '', `The whole text of ${h}.`, '']), ''].join('\n')
const withGuide = (c, g, f) => { c.write(GUIDE, g); if (f !== undefined) c.write(GFULL, f) }
scenario('the guide and its full text, paired', false, c => withGuide(c, guideOf(gPtr('Alpha'), '', '- ' + gPtr('Bravo')), fullOf('Alpha', 'Bravo')))
scenario('a full text no short form names', true, c => withGuide(c, guideOf(gPtr('Alpha')), fullOf('Alpha', 'Bravo')), { mustSay: '§Bravo is named by 0 short forms' })
scenario('a short form pointing to a heading that is not there', true, c => withGuide(c, guideOf(gPtr('Alpha'), '', gPtr('Charlie')), fullOf('Alpha')), { mustSay: 'no such ### heading there' })
scenario('one heading named by two short forms', true, c => withGuide(c, guideOf(gPtr('Alpha'), '', gPtr('Alpha', 'Another rule.')), fullOf('Alpha')), { mustSay: 'named by 2 short forms' })
scenario('a section of the full text the guide does not have', true, c => withGuide(c, guideOf(gPtr('Alpha')), fullOf('Alpha').replace('## How to work here', '## Somewhere else')), { mustSay: 'not a section of' })
scenario('a short form over the cap', true, c => withGuide(c, guideOf(gPtr('Alpha', 'x'.repeat(351))), fullOf('Alpha')), { mustSay: 'at most 350' })
scenario('a pointer typed with its § not at the end of the line', true, c => withGuide(c, guideOf(gPtr('Alpha'), '', 'See docs/guide-full.md §Alpha for more.'), fullOf('Alpha')), { mustSay: 'not typed as a short form' })
scenario('a heading written twice in the full text', true, c => withGuide(c, guideOf(gPtr('Alpha')), fullOf('Alpha', 'Alpha')), { mustSay: 'more than once' })
const bravoUnderMap = fullOf('Alpha') + '## Where things live\n\n### Bravo\n\nThe whole text of Bravo.\n'
scenario('a full text filed under a section other than its short form\'s', true, c => withGuide(c, guideOf(gPtr('Alpha'), '', gPtr('Bravo')), bravoUnderMap), { mustSay: 'file the full text under the section' })
scenario('a full text under its short form\'s own section passes', false, c => withGuide(c, guideOf(gPtr('Alpha')) + '\n' + gPtr('Bravo') + '\n', bravoUnderMap))
scenario('the full text deleted while the guide still points into it', true, c => { withGuide(c, guideOf(gPtr('Alpha')), fullOf('Alpha')); c.commit('guide'); rmSync(join(c.dir, GFULL)) }, { mustSay: 'which is GONE' })


/* THE MOVER (F5): it must move exactly, refuse what it cannot do exactly, and undo itself. */
function mover(name, expectOk, { live, prep, node, args, check }) {
  if (!take()) return
  const ctx = makeRepo(live)
  try {
    if (prep) prep(ctx)
    const r = runCase(process.execPath, [...(node ? node(ctx) : []), 'raptor-port/scripts/backlog-archive.mjs', ...args], { cwd: ctx.dir, encoding: 'utf8' })
    const why = check ? check(ctx, r) : ''
    const ok = (r.status === 0) === expectOk && !why
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  mover: ${name} — expected ${expectOk ? 'moved' : 'refused'}, got ${r.status === 0 ? 'moved' : 'refused'}${why ? ` (${why})` : ''}`)
    if (!ok) console.log((r.stdout + r.stderr).split('\n').map(l => '      ' + l).join('\n'))
  } finally { rmSync(ctx.dir, { recursive: true, force: true }) }
}
const has = (c, f, s) => c.read(f).includes(s)
const CRLF0 = LIVE0.replace(/\n/g, '\r\n')
mover('a clean move', true, { args: ['CHARLIE', '--homes', 'docs/home.md'], check: (c) =>
  has(c, 'OUTSTANDING.md', '[CHARLIE]') ? 'still in the backlog'
  : !has(c, 'OUTSTANDING-ARCHIVE.md', 'Line 6 of CHARLIE') ? 'not in the archive whole'
  : !has(c, 'OUTSTANDING.md', '## Done') ? 'swallowed the "## Done" heading after it'
  : !has(c, 'OUTSTANDING.md', '### [DELTA]') ? 'took the next item with it' : '' })
mover('no --homes', false, { args: ['CHARLIE'], check: (c, r) =>
  !has(c, 'OUTSTANDING.md', '[CHARLIE]') ? 'moved anyway'
  : r.status === 1 && r.stderr.includes('backlog-archive: --homes is required:') ? '' : 'wrong refusal' })
/* two items archived the same day to the same home — each note names its item, so the doubled-body check has
   nothing to refuse (found 24 Sep 26: the second move was refused and put back) */
mover('two items to the same home on the same day', true, { prep: c => { c.write('raptor-port/docs/superpowers/specs/facts.md', 'Where the facts of CHARLIE and of BRAVO now live.\n'); const r = runCase(process.execPath, ['raptor-port/scripts/backlog-archive.mjs', 'CHARLIE', '--homes', 'raptor-port/docs/superpowers/specs/facts.md'], { cwd: c.dir, encoding: 'utf8' }); if (r.status !== 0) throw new Error('the first move failed: ' + r.stderr) }, args: ['BRAVO', '--homes', 'raptor-port/docs/superpowers/specs/facts.md'], check: c =>
  has(c, 'OUTSTANDING.md', '[BRAVO]') ? 'BRAVO is still in the backlog' : !has(c, 'OUTSTANDING-ARCHIVE.md', '([BRAVO]). Forward facts') ? 'the note does not name BRAVO' : '' })
mover('a home that shows nothing was written there', false, { prep: c => { c.write('raptor-port/docs/superpowers/specs/other.md', 'unrelated\n'); c.commit('other') }, args: ['CHARLIE', '--homes', 'raptor-port/docs/superpowers/specs/other.md'], check: (c, r) =>
  r.status === 1 && r.stderr.includes('it neither mentions CHARLIE nor was changed on this branch, so nothing shows the facts were written there.') ? '' : 'wrong refusal' })
mover('a duplicate id', false, { live: LIVE0 + '\n' + item('CHARLIE', 1).replace('Line 1 of CHARLIE', 'A second CHARLIE'), args: ['CHARLIE', '--homes', 'docs/home.md'], check: (c, r) => /heads 2 items/.test(r.stderr) ? '' : 'wrong reason' })
mover('line endings kept byte for byte', true, { live: CRLF0, args: ['CHARLIE', '--homes', 'docs/home.md'], check: c =>
  !c.read('OUTSTANDING-ARCHIVE.md').includes('Line 6 of CHARLIE, long enough to count as a real body line for the doubling check.\r\n') ? 'the moved lines lost their CRLF'
  : c.read('OUTSTANDING.md') !== CRLF0.replace(cut(CRLF0, 'CHARLIE')[1], '') ? 'the rest of the backlog changed' : '' })
mover('puts both files back when the inventory is not clean afterwards', false, { prep: c => c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]), args: ['CHARLIE', '--homes', 'docs/home.md'], check: (c, r) =>
  !has(c, 'OUTSTANDING.md', '[CHARLIE]') ? 'CHARLIE was not put back' : has(c, 'OUTSTANDING-ARCHIVE.md', 'CHARLIE') ? 'the archive was not put back' : !/put back/.test(r.stderr) ? 'did not say so' : '' })
/* the look-only choices (his D3241, D3243): the mover, the recorder and the one reading both share */
mover('an item holding a look-only choice no test names cannot leave the backlog: put back (D3243)', false, { prep: c => { withLook(c); c.commit('a look-only choice in CHARLIE') }, args: ['CHARLIE', '--homes', 'docs/home.md'], check: (c, r) =>
  !has(c, 'OUTSTANDING.md', '### [CHARLIE]') ? 'CHARLIE was not put back' : !/no test names D7/.test(r.stdout + r.stderr) ? 'did not say why' : '' })
mover('…once a test names the ruling, the item leaves', true, { prep: c => { withLook(c, { test: true }); c.commit('a look-only choice in CHARLIE, held by a test') }, args: ['CHARLIE', '--homes', 'docs/home.md'], check: c => has(c, 'OUTSTANDING.md', '### [CHARLIE]') ? 'still in the backlog' : '' })
mover('the recorder takes a look-only choice its item names, and prints the edit owed when the item does not', false, { prep: c => { withLook(c, { cite: false }); c.commit('a look-only choice its item does not name') }, args: ['--rulings'], check: (c, r) => /D7: its row says "Look only: \[CHARLIE\]", but that item never names D7/.test(r.stdout + r.stderr) ? '' : 'the edit owed was not printed' })
mover('the recorder\'s missing-item refusal gives the complete page repair (Astra 2)', false, { prep: c => { withLook(c, { item: 'GONE', cite: false }); c.commit('a look-only choice of an item not in the backlog') }, args: ['--rulings'], check: (c, r) => /no test names D7 — name it in the test that holds it, or state the rule on .* and take "Look only" off its row/.test(r.stdout + r.stderr) ? '' : 'the repair was not complete' })
mover('the recorder refuses a home that is only a comment (Astra 1)', false, { prep: c => { withLook(c, { cite: false }); intoCharlie(c, '<!-- D7 -->'); c.commit('a look-only choice named only in a comment') }, args: ['--rulings'], check: (c, r) => /D7: its row says "Look only: \[CHARLIE\]", but that item never names D7/.test(r.stdout + r.stderr) ? '' : 'the edit owed was not printed' })
mover('…and with the item naming it, the recorder has nothing owed', true, { prep: c => { withLook(c); c.commit('a look-only choice its item names') }, args: ['--rulings'], check: (c, r) => /STATE ON THE PAGES/.test(r.stdout) ? 'an edit was still owed' : '' })
/* a ruling held under D3380 (his D3380, D3393): the recorder reads the mark as the gate does */
mover('the recorder takes a ruling held under D3380 with no page line: nothing owed', true, { prep: c => { withHeld(c); c.commit('a ruling held under D3380') }, args: ['--rulings'], check: (c, r) => /STATE ON THE PAGES/.test(r.stdout) ? 'an edit was still owed' : '' })
mover('…and names a malformed mark, as the gate does (fixes round 1)', false, { prep: c => { withHeld(c, { mark: 'Held under D3380 D7' }); c.commit('a malformed mark') }, args: ['--rulings'], check: (c, r) => /line 9 — a mark not in its one shape/.test(r.stdout + r.stderr) ? '' : 'the malformed mark was not named' })
mover('…and prints the edit owed when its cited test lacks the number', false, { prep: c => { withHeld(c, { test: `// ${ASKW}\nit('the arrows keep their place', () => {})\n` }); c.commit('a held ruling whose test lacks its number') }, args: ['--rulings'], check: (c, r) => /D7 is marked "Held under D3380"/.test(r.stdout + r.stderr) ? '' : 'the edit owed was not printed' })
{ /* read directly from pageDebts — the gate's and the recorder's one reading */
  const RLk = await import(pathToFileURL(join(HERE, 'docsize-rulings.mjs')).href)
  const row = (d, home = 'x') => `| ${d} | 4 Dec 26 | w | **Rule ${d}.** | ${home} |`
  const live = new Map([['D1', { line: row('D1'), area: 'trk.md' }], ['D2', { line: row('D2', 'Look only: [ARROWS], `docs/plan.md`'), area: 'trk.md' }]])
  const page = ['---', 'paths:', '  - a/**', '---', '', '# Trk — how it works now', '', RLk.PAGE_MARK, '', '## What', '- The first rule is stated here in words [D1].', '', '## Settled — leave', '- Nothing settled here at all [D1].', '', '## From other areas', '- None.', ''].join('\n')
  const debts = (items, named, give = true) => RLk.pageDebts([{ f: 'trk.md', text: page, homes: new Set(['trk.md']), area: 'trk.md' }], live, new Map(), id => named.includes(id), give ? id => items[id] : undefined)
  const say = x => x.map(y => `${y.kind}:${y.d}${y.why ? ':' + y.why : ''}`).sort().join(',')
  const backlog = '# Outstanding\n\n### [ARROWS] The arrows — OPEN\nHis D2: 44 wide.\n\n```\n### [FENCED] not an item\nD2\n```\n\n### [OTHER] Another — OPEN\nNothing.\n\n## Done\n\nD2 after the items.\n'
  const items = RLk.itemTexts(backlog)
  const cases = [
    () => ['the item names it: nothing owed', say(debts({ ARROWS: 'His D2: 44 wide.' }, [])), ''],
    () => ['the item does not name it', say(debts({ ARROWS: 'Nothing here.' }, [])), 'look:D2:item'],
    () => ['the item present, a test naming it is not enough while the work is unbuilt', say(debts({ ARROWS: 'Nothing here.' }, ['D2'])), 'look:D2:item'],
    () => ['a range that only spans the number names nothing (Opus 4)', say(debts({ ARROWS: 'Rulings D1–D9 were read for this job.' }, [])), 'look:D2:item'],
    () => ['a range end written out names it', say(debts({ ARROWS: 'His D2–D4 hold here.' }, [])), ''],
    () => ['a stray backtick lines earlier hides nothing (Opus 5)', say(debts({ ARROWS: 'Where: the `Arrows.tsx file.\nHis D2: 44 wide.\nSee `docs/plan.md`.' }, [])), ''],
    () => ['a number in a code block or a comment is not in the item\'s text (Astra 1)', [...RLk.itemTexts('### [AN-ITEM] An item — OPEN\n~~~md\nD2\n~~~\n<!-- D2 -->\n<!-- a note\nD2 here\n-->\n```\nD2\n```\nPlain words.\n').values()].map(t => /D2/.test(t)).join(','), 'false'],
    () => ['the item gone, no test', say(debts({}, [])), 'look:D2:gone'],
    () => ['the item gone, a test names it', say(debts({}, ['D2'])), ''],
    () => ['a caller that reads no backlog takes no look-only mark', say(debts({}, ['D2'], false)), 'unstated:D2'],
    () => ['the mark: the cell\'s opening words only', [RLk.lookItemOf(['D2', 'd', 'w', 'm', 'Look only: [A-1], `x.md`']), RLk.lookItemOf(['D2', 'd', 'w', 'm', 'filed as [A-1]; Look only: [A-1]']), RLk.lookItemOf(['D2', 'd', 'w', 'm', 'look only: [A-1]'])].join(','), 'A-1,,'],
    () => ['the backlog\'s items: each to the next heading, code blocks skipped', [[...items.keys()].join('+'), /D2/.test(items.get('ARROWS')), /D2/.test(items.get('OTHER'))].join(','), 'ARROWS+OTHER,true,false'],
  ]
  direct('look-only', cases)
  /* a ruling held under D3380 (his D3380, D3393): pageDebts's sixth argument, the register's marks, d -> { at, problems } */
  const held = (marks, named = []) => say(RLk.pageDebts([{ f: 'trk.md', text: page.replace('- The first rule is stated here in words [D1].', '- Nothing is stated here in words at all.').replace('- Nothing settled here at all [D1].', '- Nothing settled here at all.'), homes: new Set(['trk.md']), area: 'trk.md' }],
    new Map([['D1', { line: row('D1'), area: 'trk.md' }]]), new Map(), id => named.includes(id), undefined, marks === undefined ? undefined : id => marks[id]))
  const heldCases = [
    () => ['no reader of marks: unstated as today', held(undefined), 'unstated:D1'],
    () => ['marked, every cited test carrying it: nothing owed, no page line', held({ D1: { at: 'reg line 9', problems: [] } }), ''],
    () => ['marked, a cited test lacking it: owed, by name', held({ D1: { at: 'reg line 9', problems: ['x'] } }), 'held:D1'],
    () => ['…and a test elsewhere naming it does not rescue it (the old finder does not count)', held({ D1: { at: 'reg line 9', problems: ['x'] } }, ['D1']), 'held:D1'],
    () => ['another ruling marked: this one still unstated', held({ D9: { at: 'reg line 9', problems: [] } }), 'unstated:D1'],
  ]
  direct('held under D3380', heldCases)
}

/* ---- Astra's review, 23 Sep 26: one scenario per finding, and the gaps it named ---- */
const moveTo = (c, id, shape) => { const [rest, blk] = cut(c.read('OUTSTANDING.md'), id); c.write('OUTSTANDING.md', rest); c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + shape(blk)) }
scenario('a line cut on the move that also exists in ANOTHER archived item (A1)', true, c => {
  c.edit('OUTSTANDING.md', t => t.replace('Line 3 of CHARLIE, long enough to count as a real body line for the doubling check.', 'Owner: Ops'))
  c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\nOwner: Ops\n'); c.commit('prep')
  moveTo(c, 'CHARLIE', b => b.replace('Owner: Ops\n', ''))
}, { mustSay: 'did not all arrive' })
scenario('one of two identical lines dropped on the move', true, c => {
  c.edit('OUTSTANDING.md', t => t.replace('Line 3 of CHARLIE, long enough to count as a real body line for the doubling check.', 'Same.').replace('Line 4 of CHARLIE, long enough to count as a real body line for the doubling check.', 'Same.')); c.commit('prep')
  moveTo(c, 'CHARLIE', b => b.replace('Same.\n', ''))
}, { mustSay: 'did not all arrive' })
scenario('an item ADDED on the branch, committed, then archived truncated (A2)', true, c => {
  c.edit('OUTSTANDING.md', t => t + '\n' + item('ECHO', 5)); c.commit('add ECHO')
  moveTo(c, 'ECHO', b => b.split('\n').slice(0, 3).join('\n') + '\n'); c.commit('archive ECHO')
}, { mustSay: '[ECHO] left' })
scenario('a ruling home DELETED from disk (A5)', true, c => { c.edit(FULL, t => t.replace(fullRow('D2', 'b'), fullRow('D2', 'b', '`docs/home.md`'))); c.commit('point D2 at home'); rmSync(join(c.dir, 'docs/home.md')) }, { mustSay: 'no such file exists' })
scenario('a body line that only MENTIONS the allow syntax grants nothing (A6)', true, c => { c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]); c.commit('drop BRAVO\n\nDocs-guard-allow: [BRAVO]\nThis is an example only, not an approval.') }, { mustSay: '[BRAVO] is GONE' })
scenario('a new rule whose register is new and not yet staged (A7)', false, c => { c.edit('raptor-port/scripts/rulecheck.mjs', t => t.replace("  X2: 'second rule',\n", "  X2: 'second rule',\n  X3: 'third rule',\n")); c.write('raptor-port/docs/superpowers/specs/new-behaviour-register.md', '- **X3** — the third rule.\n') })
scenario('an unusable DOCSGUARD_BASE still falls back and catches a loss', true, c => c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]), { base: 'not-a-commit', mustSay: '[BRAVO] is GONE' })

const FENCED = LIVE0.replace('Line 2 of CHARLIE, long enough to count as a real body line for the doubling check.\n', 'Line 2 of CHARLIE, long enough to count as a real body line for the doubling check.\n~~~md\n## This is code, not a section\n~~~\n````md\n```\n## Nor is this\n```\n````\n')
mover('an item holding ~~~ and nested ```` code blocks moves WHOLE (A3)', true, { live: FENCED, args: ['CHARLIE', '--homes', 'docs/home.md'], check: c =>
  has(c, 'OUTSTANDING.md', 'Line 6 of CHARLIE') ? 'left the tail behind' : !has(c, 'OUTSTANDING-ARCHIVE.md', '## Nor is this') ? 'lost the code block' : '' })
mover('an id already in the archive', false, { prep: c => { c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + item('CHARLIE', 1).replace('Line 1 of CHARLIE', 'An older CHARLIE')); c.commit('old') }, args: ['CHARLIE', '--homes', 'docs/home.md'], check: (c, r) => /already heads an item/.test(r.stderr) ? '' : 'wrong reason' })
mover('a home that does not exist', false, { args: ['CHARLIE', '--homes', 'docs/nowhere.md'], check: (c, r) => /no such file/.test(r.stderr) ? '' : 'wrong reason' })
mover('a Windows backslash home that was changed on the branch (A9)', true, { prep: c => c.write('raptor-port/docs/superpowers/specs/other.md', 'facts, written just now\n'), args: ['CHARLIE', '--homes', 'raptor-port\\docs\\superpowers\\specs\\other.md'] })
mover('a home outside the repo', false, { args: ['CHARLIE', '--homes', '../outside.md'], check: (c, r) => /inside the repo/.test(r.stderr) ? '' : 'wrong reason' })

/* THE RULING MOVER (backlog-archive.mjs --rulings, D137, D390): it converts a new full row, retires a marked one whole,
   refreshes change tails, moves rulings between areas, keeps the map true — and puts every file back when the inventory
   is not clean afterwards. */
const markD1 = mark => c => { c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', `| D1 | 21 Sep 26 | ${mark} a |`)); c.commit('mark D1') }
mover('--rulings retires a replaced ruling whole and rewrites the map', true, { prep: markD1('**REPLACED BY D2 (21 Sep 26).**'), args: ['--rulings'], check: c =>
  has(c, FULL, '| D1 |') || has(c, AREA, '| D1 |') ? 'D1 is still live'
  : !has(c, 'DECISIONS-ARCHIVE.md', '| D1 | 21 Sep 26 | **REPLACED BY D2 (21 Sep 26).** a | **Rule a.** a | `OUTSTANDING.md` |') ? 'D1 did not arrive whole'
  : !c.read('DECISIONS.md').includes('| always | D0, D1 |') || !c.read('DECISIONS.md').includes('general.md` | always | D2 |') ? 'the map was not rewritten'
  : !/^## Moved /m.test(c.read('DECISIONS-ARCHIVE.md').split('| D0 |')[1]) ? 'no dated heading over the day it moved' : '' })
mover('--rulings leaves a marked example row inside a code block where it is', true, { prep: c => { c.edit(FULL, t => t + '\n~~~md\n| D8 | 21 Sep 26 | **SPENT 21 Sep 26 — an example.** x | x | this file |\n~~~\n'); c.commit('example') }, args: ['--rulings'], check: c =>
  !has(c, FULL, '| D8 |') ? 'the example was moved' : has(c, 'DECISIONS-ARCHIVE.md', '| D8 |') ? 'the example reached the archive' : c.read('DECISIONS.md').includes('D8') ? 'the example reached the map' : '' })
const newFull = (d, meaning) => `| ${d} | 22 Sep 26 | his words | ${meaning} | this file |`
mover('--rulings converts a NEW full row written at the top of its area\'s table', true, { prep: c => c.edit(AREA, t => topOf(t, newFull('D9', '**Nine is the rule.** More detail.'))), args: ['--rulings'], check: c =>
  !c.read(FULL).includes('|---|---|---|---|---|\n' + newFull('D9', '**Nine is the rule.** More detail.') + '\n') ? 'the full row is not at the top of the full-text table, whole'
  : !c.read(AREA).includes('|---|---|---|\n| D9 | 22 Sep 26 | Nine is the rule. |\n') ? 'the short line is not at the top of the area table'
  : !c.read('DECISIONS.md').includes('general.md` | always | D9, D2, D1 |') ? 'the map does not list D9 first' : '' })
mover('--rulings refuses a new row whose heading ends in ":" — and names the fix', false, { prep: c => c.edit(AREA, t => topOf(t, newFull('D9', '**Three things:** one, two, three.'))), args: ['--rulings'], check: (c, r) =>
  !/ends in ":"/.test(r.stderr) ? 'the refusal does not say why' : !has(c, AREA, newFull('D9', '**Three things:** one, two, three.')) ? 'the row moved anyway' : existsSync(join(c.dir, FULL)) && has(c, FULL, '| D9 |') ? 'the full-text file changed' : '' })
mover('--rulings refuses a new row with no bold heading', false, { prep: c => c.edit(AREA, t => topOf(t, newFull('D9', 'No heading at all.'))), args: ['--rulings'], check: (c, r) => /no bold heading/.test(r.stderr) ? '' : 'wrong reason' })
mover('--short-text gives the short line for a row whose heading cannot serve', true, { prep: c => { c.edit(AREA, t => topOf(t, newFull('D9', '**Three things:** one, two, three.'))); c.write('short.tsv', 'D9\tNine means one, two and three.\n') }, args: ['--rulings', '--short-text', 'short.tsv'], check: c =>
  !has(c, AREA, '| D9 | 22 Sep 26 | Nine means one, two and three. |') ? 'the given line was not used' : !has(c, FULL, '**Three things:**') ? 'the full row did not arrive' : '' })
mover('--rulings refreshes a change tail from the full row\'s marks', true, { prep: c => { c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a | **Rule a.** a |', '| D1 | 21 Sep 26 | a | **— NARROWED 22 Sep 26 BY D2: only b.** **Rule a.** a |')) }, args: ['--rulings'], check: c =>
  !has(c, AREA, shortRow('D1', 'a', ' — changed by D2')) ? 'the tail was not written' : '' })
mover('--rulings a second time changes nothing', true, { prep: c => { c.edit(AREA, t => topOf(t, newFull('D9', '**Nine is the rule.**'))); const r = runCase(process.execPath, ['raptor-port/scripts/backlog-archive.mjs', '--rulings'], { cwd: c.dir, encoding: 'utf8' }); if (r.status !== 0) throw new Error('first run failed: ' + r.stderr); c.commit('converted'); c.snap = [c.read(AREA), c.read(FULL), c.read('DECISIONS.md')] }, args: ['--rulings'], check: c =>
  [c.read(AREA), c.read(FULL), c.read('DECISIONS.md')].join('\0') !== c.snap.join('\0') ? 'the second run changed a file' : '' })
mover('--rulings converts an area file still in the old layout, header and all', true, { prep: c => { c.write(AREA, AREA_OLD); rmSync(join(c.dir, FULL)); c.commit('old layout') }, args: ['--rulings'], check: c =>
  !c.read(AREA).includes('| # | Date | The rule |\n|---|---|---|\n' + shortRow('D2', 'b') + '\n' + shortRow('D1', 'a') + '\n') ? 'the area table is not the short table, in order'
  : !c.read(FULL).includes(fullRow('D2', 'b') + '\n' + fullRow('D1', 'a') + '\n') ? 'the full rows did not arrive whole, in order'
  : !has(c, AREA, 'Also read — nothing yet.') ? 'the prose above the table was lost' : '' })
mover('--rulings --move-rows moves the short line and the full row, and the map follows', true, { prep: c => { c.write(OTHER, OTHER_HEAD); addOther(c, '—'); c.commit('other area') }, args: ['--rulings', '--move-rows', 'D1', '--to', 'other'], check: c =>
  has(c, AREA, '| D1 |') || has(c, FULL, '| D1 |') ? 'D1 is still in general'
  : !has(c, OTHER, shortRow('D1', 'a')) || !has(c, OTHER_FULL, fullRow('D1', 'a')) ? 'D1 did not arrive whole in other'
  : !c.read('DECISIONS.md').includes('other.md` | always | D1 |') ? 'the map does not follow' : '' })
mover('--rulings puts every file back when the inventory is not clean afterwards', false, { prep: c => { c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]); c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **SPENT 21 Sep 26 — used.** a |')) }, args: ['--rulings'], check: (c, r) =>
  !has(c, FULL, '| D1 |') ? 'D1 was not put back' : has(c, 'DECISIONS-ARCHIVE.md', '| D1 |') ? 'the archive was not put back' : !/put back/.test(r.stderr) ? 'did not say so' : '' })

/* [DOCSIZE-PATHS-OPEN] (found 8 Nov 26, the rules diet's step 5a): the People & accounts page's first draft lost the `---`
   that closes its frontmatter. The file then would not load by itself with the files its `paths:` name, and both the gate
   and --rulings passed it — read as unscoped, the area-page checks never ran. Each case starts from a page (or a scoped
   rules file) already committed, as that page was, so only the frontmatter check can fail it: the base is HEAD. */
const committedPage = c => { withPage(c); c.commit('the other page, its frontmatter whole') }
const breakFm = (a, b) => t => { const u = t.replace(a, () => b); if (u === t) throw new Error('the frontmatter edit found nothing — update this self-test'); return u }
const PAGE_CLOSE = 'raptor-port/src/other/**\n---\n'
scenario('a page whose frontmatter is never closed (the 8 Nov 26 draft)', true, c => { committedPage(c); c.edit(OTHER, breakFm(PAGE_CLOSE, 'raptor-port/src/other/**\n')) }, { base: 'HEAD', mustSay: `${OTHER} opens a frontmatter block` })
scenario('…its frontmatter never closed, a `---` rule further down taken for its close', true, c => { committedPage(c); c.edit(OTHER, t => breakFm(PAGE_CLOSE, 'raptor-port/src/other/**\n')(t) + '\n---\n\nA closing note.\n') }, { base: 'HEAD', mustSay: 'is not a "- <glob>" item' })
scenario('a page whose paths: key has no list items', true, c => { committedPage(c); c.edit(OTHER, breakFm('paths:\n  - raptor-port/src/other/**\n', 'paths:\n')) }, { base: 'HEAD', mustSay: 'its paths: list has no items' })
scenario('a page whose paths: list holds a line that is no "- <glob>" item', true, c => { committedPage(c); c.edit(OTHER, breakFm(PAGE_CLOSE, 'raptor-port/src/other/**\nraptor-port/src/more/**\n---\n')) }, { base: 'HEAD', mustSay: 'is not a "- <glob>" item' })
scenario('a scoped rules file (not a page) whose frontmatter is never closed', true, c => { c.write('.claude/rules/area-x.md', '---\npaths:\n  - raptor-port/src/x/**\n---\n\n# x\n'); c.commit('a scoped rules file'); c.edit('.claude/rules/area-x.md', breakFm('/**\n---\n', '/**\n')) }, { base: 'HEAD', mustSay: '.claude/rules/area-x.md opens a frontmatter block' })
scenario('…a whole frontmatter, its list with a comment line and a blank line, passes', false, c => { c.write('.claude/rules/area-x.md', '---\npaths:\n  - raptor-port/src/x/**\n  # a comment, as the seam files carry\n\n  - raptor-port/docs/x.md\n---\n\n# x\n'); c.commit('a scoped rules file') }, { base: 'HEAD' })
/* The two blind reads of 3c0b3ac65 (both REVISE): a byte-order mark or spaces around a --- line, which every reader here
   takes for no frontmatter; body lines a lost close swallowed into a scoped file that is not a page (a column-0 "#" line is
   body, not a comment — every live comment is indented); an item whose quotes do not match; and the one-line forms of
   paths:, which pathsOf does not read, refused with a message that says so. */
const AREA_X = '.claude/rules/area-x.md'
const scopedFile = (c, whole, broken) => { c.write(AREA_X, whole); c.commit('a scoped rules file'); if (broken !== undefined) c.write(AREA_X, broken) }
const X_WHOLE = '---\npaths:\n  - raptor-port/src/x/**\n---\n\n# x\n'
scenario('a page saved with a byte-order mark before its frontmatter', true, c => { committedPage(c); c.edit(OTHER, t => '\uFEFF' + t) }, { base: 'HEAD', mustSay: 'byte-order mark' })
scenario('…a byte-order mark and its frontmatter never closed', true, c => { committedPage(c); c.edit(OTHER, t => '\uFEFF' + breakFm(PAGE_CLOSE, 'raptor-port/src/other/**\n')(t)) }, { base: 'HEAD', mustSay: 'byte-order mark' })
scenario('a frontmatter whose closing --- has a trailing space', true, c => scopedFile(c, X_WHOLE, X_WHOLE.replace('/**\n---\n', '/**\n--- \n')), { base: 'HEAD', mustSay: 'line 4 closes the frontmatter but has spaces around its' })
scenario('a scoped file\'s frontmatter never closed, its headings swallowed up to a later ---', true, c => { const whole = '---\npaths:\n  - raptor-port/src/x/**\n---\n\n# x\n\n## y\n\n---\n\nbody text\n'; scopedFile(c, whole, whole.replace('/**\n---\n', '/**\n')) }, { base: 'HEAD', mustSay: 'line 5 ("# x") inside its frontmatter, which is not a "- <glob>" item' })
scenario('…its frontmatter never closed, a "Status: draft" line and prose swallowed', true, c => { const whole = '---\npaths:\n  - raptor-port/src/x/**\n---\n\nStatus: draft\nmore prose\n\n---\n\nbody text\n'; scopedFile(c, whole, whole.replace('/**\n---\n', '/**\n')) }, { base: 'HEAD', mustSay: '("more prose") inside its frontmatter, which is not a "- <glob>" item' })
scenario('a frontmatter with a column-0 "# comment" inside its paths: list', true, c => scopedFile(c, X_WHOLE, '---\npaths:\n# a comment at column 0\n  - raptor-port/src/x/**\n---\n\n# x\n'), { base: 'HEAD', mustSay: '("# a comment at column 0") inside its frontmatter, which is not a "- <glob>" item' })
scenario('a paths: item whose quotes do not match', true, c => scopedFile(c, X_WHOLE, '---\npaths:\n  - "raptor-port/src/x/**\n---\n\n# x\n'), { base: 'HEAD', mustSay: 'a paths: item whose quotes do not match' })
scenario('paths: written on one line as a string', true, c => scopedFile(c, X_WHOLE, '---\npaths: "raptor-port/src/x/**"\n---\n\n# x\n'), { base: 'HEAD', mustSay: 'the project\'s checks read only that shape' })
scenario('paths: written on one line as a bracketed list', true, c => scopedFile(c, X_WHOLE, '---\npaths: ["raptor-port/src/x/**"]\n---\n\n# x\n'), { base: 'HEAD', mustSay: 'the project\'s checks read only that shape' })
scenario('…a whole frontmatter saved with CRLF line endings, quoted items among them, passes', false, c => scopedFile(c, '---\r\npaths:\r\n  - raptor-port/src/x/**\r\n  # a comment\r\n  - "raptor-port/docs/x.md"\r\n  - \'raptor-port/docs/y.md\'\r\n---\r\n\r\n# x\r\n'), { base: 'HEAD' })
/* Astra's re-read of the fix round (REVISE, three holes): a second paths: key the readers ignore, indented text under no
   key, and a closing quote escaped by a backslash, which no reader here decodes. */
scenario('a frontmatter with a second paths: key', true, c => scopedFile(c, X_WHOLE, '---\npaths:\n  - raptor-port/src/x/**\npaths: [raptor-port/src/y/**]\n---\n\n# x\n'), { base: 'HEAD', mustSay: 'has a second paths: key (line 4)' })
scenario('a frontmatter with indented text before any key', true, c => scopedFile(c, X_WHOLE, '---\n  orphan text\npaths:\n  - raptor-port/src/x/**\n---\n\n# x\n'), { base: 'HEAD', mustSay: '("  orphan text") inside its frontmatter, which is not a "- <glob>" item' })
scenario('a paths: item whose closing quote is escaped by a backslash', true, c => scopedFile(c, X_WHOLE, '---\npaths:\n  - "raptor-port/src/x/**\\"\n---\n\n# x\n'), { base: 'HEAD', mustSay: 'the project\'s checks do not decode escapes' })
mover('--rulings refuses a page whose frontmatter is never closed', false, { prep: c => { committedPage(c); c.edit(OTHER, breakFm(PAGE_CLOSE, 'raptor-port/src/other/**\n')) }, args: ['--rulings'], check: (c, r) =>
  /opens a frontmatter block/.test(r.stdout + r.stderr) ? '' : 'refused for another reason, or not at all' })

/* --rulings --merge (D390; Fable and Astra's red team): a real `git merge` between a branch in the OLD layout and one in
   the new, both ways. It starts from the new side, replays the other side's ruling changes three-way, stops on a row both
   sides changed, and prints — never writes — the other side's prose. */
function mergeRulings(name, expectOk, { oldSide, newSide, mergeInto, check }) {
  if (!take()) return
  const ctx = makeRepo()
  const g = (...a) => execFileSync('git', a, { cwd: ctx.dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const run = (...a) => runCase(process.execPath, ['raptor-port/scripts/backlog-archive.mjs', ...a], { cwd: ctx.dir, encoding: 'utf8' })
  try {
    ctx.write(AREA, AREA_OLD); rmSync(join(ctx.dir, FULL)); ctx.commit('the old layout — the merge base')
    g('checkout', '-q', '-b', 'old'); oldSide(ctx); ctx.commit('the old-layout branch')
    g('checkout', '-q', 'main'); g('checkout', '-q', '-b', 'slim')
    const conv = run('--rulings'); if (conv.status !== 0) throw new Error('the conversion failed: ' + conv.stderr)
    if (newSide) newSide(ctx, run); ctx.commit('the slim-down')
    g('checkout', '-q', mergeInto === 'old' ? 'old' : 'slim')
    try { g('merge', '-q', '--no-edit', mergeInto === 'old' ? 'slim' : 'old') } catch { /* it stops on conflicts — the case this command is for */ }
    const r = run('--rulings', '--merge')
    const why = r.status === 0 && [AREA, FULL].some(f => /^(<{7}|>{7}|={7})/m.test(ctx.read(f))) ? 'conflict markers left' : check(ctx, r)
    const ok = (r.status === 0) === expectOk && !why
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  merge: ${name} — expected ${expectOk ? 'resolved' : 'stopped'}, got ${r.status === 0 ? 'resolved' : 'stopped'}${why ? ` (${why})` : ''}`)
    if (!ok) console.log((r.stdout + r.stderr).split('\n').map(l => '      ' + l).join('\n'))
  } finally { rmSync(ctx.dir, { recursive: true, force: true }) }
}
const D9row = newFull('D9', '**Nine is the rule.** Filed on the old branch.')
const D2edit = fullRow('D2', 'b').replace('**Rule b.** b', '**Rule b.** b, edited on the old branch')
const parallel = c => { c.edit(AREA, t => topOf(t, D9row).replace(fullRow('D2', 'b'), D2edit).replace('Also read — nothing yet.', 'Also read — D5, added on the old branch.')); setMap(c, AREA, 'D9, D2, D1') }
const slimMarksD1 = (c, run) => { c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a | **Rule a.** a |', '| D1 | 21 Sep 26 | a | **— NARROWED 22 Sep 26 BY D2: only b.** **Rule a.** a |')); const r = run('--rulings'); if (r.status !== 0) throw new Error(r.stderr) }
const resolvedWell = (c, r) =>
  !c.read(AREA).includes('|---|---|---|\n| D9 | 22 Sep 26 | Nine is the rule. |\n') ? 'D9 was not converted to the top of the short table'
  : !has(c, FULL, D9row) ? 'D9\'s full row did not arrive whole'
  : !has(c, FULL, D2edit) ? 'the old branch\'s one-sided edit of D2 was lost'
  : !has(c, FULL, '**— NARROWED 22 Sep 26 BY D2: only b.**') || !has(c, AREA, shortRow('D1', 'a', ' — changed by D2')) ? 'the slim side\'s mark on D1 was lost'
  : has(c, AREA, 'added on the old branch') ? 'the old branch\'s prose was written — it must only be printed'
  : !/RE-APPLY BY HAND[\s\S]*added on the old branch/.test(r.stdout) ? 'the old branch\'s prose change was not printed'
  : !/UNREAD[\s\S]*D9/.test(r.stdout) ? 'the made short line was not listed UNREAD' : ''
mergeRulings('the old-layout branch merges the slim-down in (new rows, a one-sided edit, prose)', true, { oldSide: parallel, newSide: slimMarksD1, mergeInto: 'old', check: resolvedWell })
mergeRulings('the slim-down merges the old-layout branch in — the same result', true, { oldSide: parallel, newSide: slimMarksD1, mergeInto: 'slim', check: resolvedWell })
mergeRulings('a row both sides changed stops the command, naming it', false, { oldSide: c => c.edit(AREA, t => t.replace(fullRow('D2', 'b'), D2edit)), newSide: c => c.edit(FULL, t => t.replace('**Rule b.** b |', '**Rule b.** b, edited on the slim side |')), mergeInto: 'old', check: (c, r) => /D2 had its row changed on both sides/.test(r.stderr) ? '' : 'it did not name D2' })
mergeRulings('a ruling retired on the old branch stays retired', true, { oldSide: c => { c.edit(AREA, t => dropD(t, 'D1')); c.edit('DECISIONS-ARCHIVE.md', t => t + '\n' + fullRow('D1', 'a').replace('| a |', '| **SPENT 22 Sep 26 — used.** a |') + '\n'); setMap(c, AREA, 'D2'); setMap(c, 'DECISIONS-ARCHIVE.md', 'D0, D1') }, mergeInto: 'old', check: c =>
  has(c, AREA, '| D1 |') || has(c, FULL, '| D1 |') ? 'D1 is live again' : !has(c, 'DECISIONS-ARCHIVE.md', '**SPENT 22 Sep 26 — used.**') ? 'D1 is not in the archive' : '' })


/* ---- THE SPRING CLEAN (owner, D138 + D140, 24 Sep 26) ---- */

/* [DOCSGUARD-MERGE]: a branch that merged `main` in (D78) still carries its own pre-merge commits, in which an item
   `main` later rewrote and archived was live with its OLDER text. That is not a second move; the gate must not
   compare the two. Replayed as a real merge graph, measured the way CI and the local run measure it — against
   the merge base with main. */
function mergeScenario(name, expectFail, build, mustSay) {
  if (!take()) return
  const ctx = makeRepo()
  const g = (...a) => execFileSync('git', a, { cwd: ctx.dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  try {
    build(ctx, g)
    const r = runCase(process.execPath, ['raptor-port/scripts/docsize.mjs'], { cwd: ctx.dir, encoding: 'utf8', env: { ...process.env, DOCSGUARD_BASE: '', DOCSGUARD_ALLOW: '' } })
    const out = r.stdout + r.stderr, didFail = r.status !== 0, said = !mustSay || out.includes(mustSay)
    const ok = didFail === expectFail && said
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  ${name} — expected ${expectFail ? 'FAIL' : 'OK'}, got ${didFail ? 'FAIL' : 'OK'}${said ? '' : ` (output lacks "${mustSay}")`}`)
    if (!ok) console.log(out.split('\n').map(l => '      ' + l).join('\n'))
  } finally { rmSync(ctx.dir, { recursive: true, force: true }) }
}
const branchThenMainArchives = (c, g) => {
  g('checkout', '-q', '-b', 'feature')
  c.edit('OUTSTANDING.md', t => t.replace('Line 1 of ALPHA', 'Line 1 of ALPHA, edited on the branch')); c.commit('the branch touches the backlog')
  g('checkout', '-q', 'main')
  c.edit('OUTSTANDING.md', t => t.replace('### [CHARLIE] The CHARLIE item — OPEN', '### [CHARLIE] The CHARLIE item — DONE').replace('Line 6 of CHARLIE', 'Closed on main: line 6 of CHARLIE')); c.commit('main closes CHARLIE')
  const [rest, blk] = cut(c.read('OUTSTANDING.md'), 'CHARLIE'); c.write('OUTSTANDING.md', rest); c.edit('OUTSTANDING-ARCHIVE.md', t => t + '\n' + blk); c.commit('main archives CHARLIE')
  g('checkout', '-q', 'feature')
  g('merge', '-q', '--no-edit', 'main')
}
mergeScenario('[DOCSGUARD-MERGE] a branch that merged main in, where main had rewritten and archived an item', false, branchThenMainArchives)
mergeScenario('[DOCSGUARD-MERGE] …and a real loss on that branch is still caught', true, (c, g) => { branchThenMainArchives(c, g); c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0]) }, '[BRAVO] is GONE')

/* MISFILING (D140): a document put where the structure has no place for it fails — with the inventory, so at the end
   of every turn — and only what is NEW since the base is judged. */
scenario('a new Markdown file at the repo root (a plan left at the root)', true, c => c.write('PLAN.md', '# a plan\n'), { mustSay: 'new Markdown file at the repo root' })
scenario('a new root file on the allowlist (AGENTS.md, for Codex)', false, c => c.write('AGENTS.md', '# for Codex\n'))
scenario('a new document outside the one docs tree', true, c => c.write('docs/notes/x.md', '# x\n'), { mustSay: 'outside the one docs tree' })
scenario('a new always-loaded rules file nobody registered', true, c => c.write('.claude/rules/new-rule.md', '# a rule for every chat\n'), { mustSay: 'loads in EVERY chat' })
scenario('a new rules file scoped by paths: (loads only with its area)', false, c => c.write('.claude/rules/area-x.md', '---\npaths:\n  - raptor-port/src/x/**\n---\n\n# x\n'))
const NOW = (...bs) => ['# HANDOFF', '', '## Now', '', ...bs.flatMap(b => [`<!-- now:${b} -->`, `### ${b}`, 'where it stands', '<!-- /now -->', '']), '## Next, in order', '', '## Gate baseline', ''].join('\n')
scenario('two ## Now blocks for one branch', true, c => c.write('HANDOFF.md', NOW('claude/x', 'claude/x')), { mustSay: '## Now blocks for claude/x' })
scenario('one ## Now block per branch', false, c => c.write('HANDOFF.md', NOW('claude/x', 'claude/y')))
/* HANDOFF.md's SHAPE ([HANDOFF-SHAPE-GUARD]): the 25 Sep 26 span replace (119dff45, on claude/request-one-row) ate a
   block's last lines, its end marker, the whole ## Next, in order and the ## Gate baseline heading, and the gate passed
   it into main. Replayed here; each cousin fails by name; a block rewritten, added or removed whole passes; damage the
   base already had is reported, not failed. */
scenario('HANDOFF.md: the 25 Sep 26 span replace, from a Gates line to the gate counts', true, c => c.edit('HANDOFF.md', t => t.replace(/- \*\*Gates:\*\* green[\s\S]*The counts\./, '- **Gates:** green · the counts')), { mustSay: 'HANDOFF.md has lost its shape: the ## Now block for claude/b has no <!-- /now -->' })
scenario('HANDOFF.md: a block\'s end marker lost before the next block', true, c => c.edit('HANDOFF.md', t => t.replace('- a line\n<!-- /now -->\n', '- a line\n')), { mustSay: 'no <!-- /now --> before the next block (claude/b)' })
scenario('HANDOFF.md: a heading lost', true, c => c.edit('HANDOFF.md', t => t.replace('## Gate baseline\n', '')), { mustSay: '"## Gate baseline" appears 0 times' })
scenario('HANDOFF.md: a heading doubled', true, c => c.edit('HANDOFF.md', t => t + '\n## Next, in order\n'), { mustSay: '"## Next, in order" appears 2 times' })
scenario('HANDOFF.md: headings out of order', true, c => c.edit('HANDOFF.md', t => t.replace('## Next, in order\n\n1. the order\n\n## Gate baseline\n\nThe counts.\n', '## Gate baseline\n\nThe counts.\n\n## Next, in order\n\n1. the order\n')), { mustSay: 'out of order' })
scenario('HANDOFF.md: a block written below ## Next, in order', true, c => c.edit('HANDOFF.md', t => t.replace('1. the order\n', '1. the order\n\n<!-- now:claude/c -->\n### c\n<!-- /now -->\n')), { mustSay: 'the block for claude/c sits outside ## Now' })
scenario('HANDOFF.md: an opening marker lost, its end marker left', true, c => c.edit('HANDOFF.md', t => t.replace('<!-- now:claude/a -->\n', '')), { mustSay: 'closes no block' })
scenario('HANDOFF.md: deleted', true, c => rmSync(join(c.dir, 'HANDOFF.md')), { mustSay: 'HANDOFF.md is GONE' })
scenario('HANDOFF.md: a block rewritten, one added, one removed whole', false, c => c.edit('HANDOFF.md', t => t.replace('- b line\n', '- b line, rewritten\n- and a second line\n').replace(/<!-- now:claude\/a -->[\s\S]*?<!-- \/now -->\n\n/, '').replace('## Next, in order', '<!-- now:claude/d -->\n### `claude/d` — new\n- d line\n<!-- /now -->\n\n## Next, in order')))
scenario('HANDOFF.md: an example marker inside a code block is not a block', false, c => c.edit('HANDOFF.md', t => t.replace('- b line\n', '- b line\n~~~md\n<!-- now:claude/example -->\n## Next, in order\n~~~\n')))
scenario('HANDOFF.md: damage already at the base is reported, not failed', false, c => { c.edit('HANDOFF.md', t => t.replace('- a line\n<!-- /now -->\n', '- a line\n')); c.commit('an older break, already on main') }, { base: 'HEAD', mustSay: '(already so at the base)' })
/* THE SKILL LOG'S NOTE NUMBERS ([MERGE-ONCE-RECORDS] part 1, 8 Nov 26): two branches each give their next note the same
   number; a merge that ends without a clash (or a hand merge that forgot the renumber) put both on main unseen. Each number
   heads one entry, across the log and its archive folder. */
const SKLOG = '.claude/skill-observations/log.md', SKARCH = '.claude/skill-observations/archive/log-2026-10-27.md'
const obs = (n, t) => `### Observation ${n}: ${t}\n\nthe note's body\n\n`
const SKLOG0 = '# Skill Observation Log\n\n' + obs(7, 'seven') + obs(8, 'eight')
scenario('skill log: every note number once', false, c => { c.write(SKLOG, SKLOG0); c.write(SKARCH, '# archive\n\n' + obs(3, 'three')) })
scenario('skill log: one number heading two notes', true, c => c.write(SKLOG, SKLOG0 + obs(8, 'a different eight')), { mustSay: 'Observation 8 heads 2 entries' })
scenario('skill log: a live number that also heads an archived note', true, c => { c.write(SKLOG, SKLOG0); c.write(SKARCH, '# archive\n\n' + obs(7, 'an older seven')) }, { mustSay: 'Observation 7 heads 2 entries — 1 in .claude/skill-observations/log.md, 1 in .claude/skill-observations/archive/log-2026-10-27.md' })
/* Astra 5 (the code read, 8 Nov 26): a heading inside a code block is an example, not a note — backtick and tilde fences,
   their numbers colliding with real notes */
const OBS_FENCED = obs(7, 'explaining a heading').replace("the note's body", "the note's body\n\n```md\n### Observation 7: an example\n```\n\n~~~\n### Observation 8: another\n~~~")
scenario('skill log: a fenced example heading is not a note', false, c => c.write(SKLOG, '# Skill Observation Log\n\n' + OBS_FENCED + obs(8, 'eight')))
/* Astra 4 (the code read, 8 Nov 26): every number counted across the log and EVERY archive file — within one archive,
   across two, and after both colliding notes left the log; only a doubling already at the base passes (D56) */
const SKARCH2 = '.claude/skill-observations/archive/log-2026-11-01.md'
scenario('skill log: one number heading two notes inside one archive', true, c => { c.write(SKLOG, SKLOG0); c.write(SKARCH, '# archive\n\n' + obs(3, 'three') + obs(3, 'another three')) }, { mustSay: 'Observation 3 heads 2 entries' })
scenario('skill log: one number heading a note in each of two archives', true, c => { c.write(SKLOG, SKLOG0); c.write(SKARCH, '# archive\n\n' + obs(3, 'three')); c.write(SKARCH2, '# archive\n\n' + obs(3, 'a later three')) }, { mustSay: `Observation 3 heads 2 entries — 1 in ${SKARCH}, 1 in ${SKARCH2}` })
scenario('skill log: both notes of a doubled number moved to the archive', true, c => { c.write(SKLOG, '# Skill Observation Log\n\n' + obs(7, 'seven')); c.write(SKARCH, '# archive\n\n' + obs(8, 'eight') + obs(8, 'a different eight')) }, { mustSay: 'Observation 8 heads 2 entries' })
scenario('skill log: a doubling already at the base is the store as it stands, not failed (D56)', false, c => { c.write(SKLOG, SKLOG0); c.write(SKARCH, '# archive\n\n' + obs(3, 'three') + obs(3, 'another three')); c.commit('an older doubling, already on main') }, { base: 'HEAD' })
/* round 3 (Opus re-read 3, 8 Nov 26): a code block that never closes hid every later note heading — so a doubled number
   after it went unseen. The opener is now text, the doubling is seen, and a NEW unclosed block is named */
const STRAY = obs(7, 'a stray fence').replace("the note's body", "the note's body\n\n```")
scenario('skill log: a code block that never closes, new', true, c => c.write(SKLOG, '# Skill Observation Log\n\n' + STRAY + obs(8, 'eight')), { mustSay: `${SKLOG}: a code block opened at line 7 never closes` })
scenario('skill log: a code block that never closes, new, in an archive', true, c => { c.write(SKLOG, SKLOG0); c.write(SKARCH, '# archive\n\n' + STRAY) }, { mustSay: `${SKARCH}: a code block opened at line 7 never closes` })
scenario('skill log: a doubled number after a code block that never closes is still seen', true, c => c.write(SKLOG, '# Skill Observation Log\n\n' + STRAY + obs(8, 'eight') + obs(8, 'a different eight')), { mustSay: 'Observation 8 heads 2 entries' })
scenario('skill log: a code block that never closes, already at the base, is not failed (D56)', false, c => { c.write(SKLOG, '# Skill Observation Log\n\n' + STRAY + obs(8, 'eight')); c.commit('an older stray fence, already on main') }, { base: 'HEAD' })
scenario('a new top-level reference doc that no map names', true, c => c.write('raptor-port/docs/newref.md', '# new\n'), { mustSay: 'no map names' })
scenario('a new top-level reference doc on the map', false, c => { c.write('raptor-port/docs/newref.md', '# new\n'); c.write('raptor-port/CLAUDE.md', '| the new reference | `docs/newref.md` |\n') })
scenario('a design for one task, under superpowers/ (tier 3, no map needed)', false, c => c.write('raptor-port/docs/superpowers/specs/2026-09-24-x.md', '# x\n'))
scenario('over a ceiling says it is a tripwire, not a target (D141)', true, c => c.edit('OUTSTANDING.md', t => t + 'x\n'.repeat(4500)), { mustSay: 'TRIPWIRE' })   // 4500: well past the backlog's tripwire (3310 since 25 Nov 26; at 1400, 2000 and again at 3000, this stopped crossing it when the tripwire rose — keep it well above the marker in docsize.mjs)
scenario('a new area rulings file with no paths: (it would load in every chat)', true, c => c.write(OTHER, '# Rulings — other\n'), { mustSay: 'loads in EVERY chat' })
/* THE SEAM FILES (D1735; the rules-diet plan §2): registered with a file inside the area and one on its seam — a seam file
   loads on both, its area file no longer on the seam, and a seam file nobody registered fails */
const LW_SEAM = '.claude/rules/seams/leave-war.md', LW_AREA = '.claude/rules/decisions/leave-war.md'
const RLs = await import(pathToFileURL(join(HERE, 'docsize-rulings.mjs')).href), LW_SEAMS = RLs.SEAMS[0].seams
const seamFile = (...globs) => `---\npaths:\n${globs.map(g => `  - ${g}`).join('\n')}\n---\n\n# The Leave War — its architecture\n\nMoved whole from its area file.\n`
scenario('a seam file loading inside its area and on its seam', false, c => c.write(LW_SEAM, seamFile('raptor-port/src/leavewar/**', '# where it meets the rest of the app', ...LW_SEAMS)))
scenario('a seam file that misses its seam', true, c => c.write(LW_SEAM, seamFile('raptor-port/src/leavewar/**')), { mustSay: 'does not load on raptor-port/src/ui/InputsPage.tsx, a path of its seam' })
/* the step-1 reader's questions 1 and 2: every seam path is checked, not one probe; a seam file gone while its area no
   longer loads on its seam fails */
scenario('a seam file missing one seam path the old probe did not use', true, c => c.write(LW_SEAM, seamFile('raptor-port/src/leavewar/**', ...LW_SEAMS.filter(g => !g.endsWith('engine/inputs.ts')))), { mustSay: 'does not load on raptor-port/src/engine/inputs.ts, a path of its seam' })
scenario('an area file still loading on a seam path the old probe did not use', true, c => { c.write(LW_SEAM, seamFile('raptor-port/src/leavewar/**', ...LW_SEAMS)); c.write(LW_AREA, seamFile('raptor-port/src/leavewar/**', 'raptor-port/src/ui/QualsPage.tsx').replace('its architecture', 'rulings')) }, { mustSay: 'still loads on raptor-port/src/ui/QualsPage.tsx' })
scenario('a seam file missing one of its area file\'s own paths', true, c => { c.write(LW_SEAM, seamFile('raptor-port/src/leavewar/**', ...LW_SEAMS)); c.write(LW_AREA, seamFile('raptor-port/src/leavewar/**', 'raptor-port/docs/leavewar/**').replace('its architecture', 'rulings')) }, { mustSay: 'does not load on raptor-port/docs/leavewar/**, a path of its area file' })
scenario('a seam file gone once its area file no longer loads on its seam', true, c => c.write(LW_AREA, seamFile('raptor-port/src/leavewar/**').replace('its architecture', 'rulings')), { mustSay: '.claude/rules/seams/leave-war.md is missing' })
if (take()) { /* …but no seam file while the area file still loads on every seam path (today) — read directly: an area file written
     into the test repo would fail the gate's other checks (its map row, its tripwire), not the seam check */
  const area = seamFile('raptor-port/src/leavewar/**', ...LW_SEAMS).replace('its architecture', 'rulings')
  const got = RLs.seamProblems([], f => (f === LW_AREA ? area : '')), ok = !got.length; if (!ok) failed++
  result(`${ok ? 'PASS' : 'MISS'}  …but no seam file while the area file still loads on every seam path (today)${ok ? '' : ` — got: ${got[0]}`}`)
}
scenario('a seam file that misses its own area', true, c => c.write(LW_SEAM, seamFile('raptor-port/src/ui/InputsPage.tsx')), { mustSay: 'a file inside its area' })
if (take()) { /* a browser test loads a rulings page (D1973): one the scheduler's list misses is named, and only it — a listed test,
     a Leave War test (the war's own page loads) and a file outside the tests are not */
  const read = f => f === RLs.TEST_PAGES[0] ? seamFile('raptor-port/e2e/app.ts') : f === RLs.TEST_PAGES[1] ? seamFile('raptor-port/e2e/*leavewar*') : ''
  const files = ['raptor-port/e2e/app.ts', 'raptor-port/e2e/leavewar.spec.ts', 'raptor-port/e2e/new.spec.ts', 'raptor-port/e2e/new2.spec.tsx', 'raptor-port/e2e/sub/leavewar.spec.ts', 'raptor-port/src/a.ts']
  const got = RLs.testPageProblems(files, read), named = got.map(g => g.split(' ')[0]).join(' ')
  /* …a .tsx test and one in a sub-folder too (the war's pattern does not cross folders); a page with no paths: loads in every chat, so nothing is owed */
  const open = RLs.testPageProblems(files, f => f === RLs.TEST_PAGES[0] ? '# The scheduler\n' : read(f))
  const ok = named === 'raptor-port/e2e/new.spec.ts raptor-port/e2e/new2.spec.tsx raptor-port/e2e/sub/leavewar.spec.ts' && !open.length; if (!ok) failed++
  result(`${ok ? 'PASS' : 'MISS'}  a browser test that loads no rulings page is named, and only it${ok ? '' : ` — got: ${got.join(' / ')}`}`)
}
{ /* D4232: only the Tracker covers the first test. Design covers only the second in this fixture. */
  const read = f => f === '.claude/rules/decisions/tracker.md' ? seamFile('raptor-port/e2e/trk-*')
    : f === '.claude/rules/decisions/design.md' ? seamFile('raptor-port/e2e/other.spec.ts') : ''
  for (const [file, problem] of [['trk-chart.spec.ts', false], ['other.spec.ts', true]]) {
    if (!take()) continue
    const path = 'raptor-port/e2e/' + file
    const got = RLs.testPageProblems([path], read)
    const ok = problem ? got.length === 1 && got[0].startsWith(path + ' ') : !got.length
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  ${file} with only ${problem ? 'design is flagged' : 'the Tracker is covered'}${ok ? '' : ` — got: ${got.join(' / ') || 'no problem'}`}`)
  }
}
scenario('a seam file whose area file still loads on the seam', true, c => { c.write(LW_SEAM, seamFile('raptor-port/src/leavewar/**', 'raptor-port/src/ui/InputsPage.tsx')); c.write(LW_AREA, seamFile('raptor-port/src/leavewar/**', 'raptor-port/src/ui/InputsPage.tsx').replace('its architecture', 'rulings')) }, { mustSay: 'still loads on raptor-port/src/ui/InputsPage.tsx' })
scenario('a seam file nobody registered', true, c => c.write('.claude/rules/seams/other.md', seamFile('raptor-port/src/other/**')), { mustSay: 'a seam file nobody registered' })
{ /* the paths: matcher, read directly — the globs the rules files use today */
  const RLp = await import(pathToFileURL(join(HERE, 'docsize-rulings.mjs')).href)
  const cases = [
    () => ['** at the end takes any depth', ['raptor-port/src/**'], 'raptor-port/src/leavewar/ui/Matrix.tsx', true],
    () => ['…but not a sibling folder', ['raptor-port/src/**'], 'raptor-port/srcx/a.ts', false],
    () => ['* stays inside one name', ['raptor-port/src/ui/Input*.tsx'], 'raptor-port/src/ui/InputsPage.tsx', true],
    () => ['…never across a folder', ['raptor-port/src/ui/Input*.tsx'], 'raptor-port/src/ui/Inputs/x.tsx', false],
    () => ['**/ in the middle, then a name pattern, then /**', ['raptor-port/docs/**/*lw-*/**'], 'raptor-port/docs/img/handpass/2026-x-lw-a/b.png', true],
    () => ['**/ matches no folder at all', ['raptor-port/src/**/*Oil*'], 'raptor-port/src/OilDayList.tsx', true],
    () => ['a dot is a dot, not any letter', ['raptor-port/src/*.ts*'], 'raptor-port/src/mainxts', false],
    () => ['paths: read from frontmatter, a comment line skipped', RLp.pathsOf(seamFile('a/**', '# a comment', 'b/c.ts')), 'b/c.ts', true],
  ]
  for (const build of cases) {
    if (!take()) continue
    const [name, globs, file, want] = build()
    const got = RLp.matchesPaths(globs, file), ok = got === want
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  paths: ${name} — expected ${want}, got ${got}`)
  }
}

/* THE TEXT MOVER (backlog-archive.mjs --move, D138): exact, or nothing. */
const SRC = 'raptor-port/docs/superpowers/specs/a.md', DST = 'raptor-port/docs/superpowers/specs/b.md'
const SRC0 = ['# A', '', '## One', 'one body', '', '## Two', 'two body', '~~~md', '## Not a heading', '~~~', 'two tail', '', '## Three', 'three body', ''].join('\n')
const DST0 = ['# B', '', '## Landing', 'landing body', '', '## After', 'after body', ''].join('\n')
const TWO = '## Two\ntwo body\n~~~md\n## Not a heading\n~~~\ntwo tail\n\n'
const docs = (c, a = SRC0, b = DST0) => { c.write(SRC, a); c.write(DST, b); c.commit('two docs') }
const moveTwo = (...more) => ['--move', SRC, '--from', '## Two', '--section', '--dest', DST, ...more]
mover('--move: a section, fenced heading and all, to the end of a heading\'s section, with a pointer', true, { prep: c => docs(c), args: moveTwo('--under', '## Landing', '--pointer', '- Two now lives in b.md'), check: c =>
  c.read(DST).split(TWO).length !== 2 ? 'the section did not arrive exactly once, whole'
  : c.read(DST).indexOf(TWO) > c.read(DST).indexOf('## After') || c.read(DST).indexOf(TWO) < c.read(DST).indexOf('landing body') ? 'it did not land inside ## Landing'
  : c.read(SRC) !== ['# A', '', '## One', 'one body', '', '- Two now lives in b.md', '## Three', 'three body', ''].join('\n') ? 'the source is not exactly what was left plus the pointer' : '' })
mover('--move: a start line that repeats (once in a code block) is refused', false, { prep: c => docs(c, SRC0.replace('## Three', '~~~\n## Two\n~~~\n## Three')), args: moveTwo('--no-pointer'), check: (c, r) => /matches 2/.test(r.stderr) ? '' : 'wrong reason' })
mover('--move: a start line inside a code block is refused', false, { prep: c => docs(c), args: ['--move', SRC, '--from', '## Not a heading', '--section', '--dest', DST, '--no-pointer'], check: (c, r) => /inside a code block/.test(r.stderr) ? '' : 'wrong reason' })
mover('--move: a heading the destination lacks is refused without --create-under', false, { prep: c => docs(c), args: moveTwo('--under', '## Nowhere', '--no-pointer'), check: (c, r) => /is not a line of/.test(r.stderr) && c.read(SRC) === SRC0 ? '' : 'wrong reason, or the source changed' })
mover('--move: --create-under makes the heading at the end', true, { prep: c => docs(c), args: moveTwo('--under', '## Moved here', '--create-under', '--no-pointer'), check: c => c.read(DST).endsWith('## Moved here\n\n' + TWO) ? '' : 'not under a new heading at the end' })
mover('--move: a pointer that does not name the destination is refused', false, { prep: c => docs(c), args: moveTwo('--pointer', '- moved elsewhere'), check: (c, r) => /must name the destination/.test(r.stderr) ? '' : 'wrong reason' })
mover('--move: a pointer that would occur twice is refused', false, { prep: c => docs(c, SRC0 + '- see b.md\n'), args: moveTwo('--pointer', '- see b.md'), check: (c, r) => /more than once/.test(r.stderr) ? '' : 'wrong reason' })
mover('--move: neither --pointer nor --no-pointer is refused', false, { prep: c => docs(c), args: moveTwo(), check: (c, r) => /usage/.test(r.stderr) ? '' : 'wrong reason' })
mover('--move: a block holding a backlog item is refused (use the item mover)', false, { prep: c => docs(c, SRC0.replace('two body', '### [ZULU] an item')), args: moveTwo('--no-pointer'), check: (c, r) => /backlog item/.test(r.stderr) ? '' : 'wrong reason' })
mover('--move: a block holding a ruling row is refused (use --rulings)', false, { prep: c => docs(c, SRC0.replace('two body', '| D9 | 21 Sep 26 | z | z | this file |')), args: moveTwo('--no-pointer'), check: (c, r) => /ruling row/.test(r.stderr) ? '' : 'wrong reason' })
mover('--move: a CRLF source into an LF destination is refused', false, { prep: c => docs(c, SRC0.replace(/\n/g, '\r\n')), args: moveTwo('--no-pointer'), check: (c, r) => /line ending/.test(r.stderr) ? '' : 'wrong reason' })
/* The failure is INJECTED, not arranged: a module loaded before the mover makes its second rename throw, after the
   first has already replaced the source. It used to be arranged by making the destination read-only, which fails
   only on Windows (it will not replace a read-only file); Linux replaces it anyway, so on GitHub the move went
   through and this reported a MISS the first time the Docs guard ran it (24 Sep 26, PR #433). */
const FAIL_SECOND_RENAME = "import fs from 'node:fs'; import { syncBuiltinESMExports } from 'node:module'; const real = fs.renameSync; let n = 0; fs.renameSync = (...a) => { if (++n === 2) { const e = new Error('the second rename, failed on purpose by the self-test'); e.code = 'EACCES'; throw e } return real(...a) }; syncBuiltinESMExports()\n"
mover('--move: the SECOND write failing puts the first file back', false, { prep: c => { docs(c); c.write('fail-second-rename.mjs', FAIL_SECOND_RENAME) }, node: c => ['--import', pathToFileURL(join(c.dir, 'fail-second-rename.mjs')).href], args: moveTwo('--no-pointer'), check: (c, r) =>
  c.read(SRC) !== SRC0 ? 'the source was not put back' : c.read(DST) !== DST0 ? 'the destination changed' : !/put back/.test(r.stderr) ? 'did not say so' : existsSync(join(c.dir, SRC) + '.docmove-tmp') || existsSync(join(c.dir, DST) + '.docmove-tmp') ? 'left a temporary copy' : '' })

/* ---- The final code reads of the slim-down (Fable and Astra, 28 Sep 26): one case per finding ---- */
scenario('a short line holding an escaped "\\|" fails', true, c => c.edit(AREA, t => t.replace(shortRow('D1', 'a'), '| D1 | 21 Sep 26 | Rule a \\| b. |')), { mustSay: 'holds a "|"' })
scenario('a short line hiding a second change tail inside its text fails', true, c => { narrowD1(c); c.edit(AREA, t => t.replace(shortRow('D1', 'a'), '| D1 | 21 Sep 26 | Rule a — changed by D999 — changed by D2 |')) }, { mustSay: 'inside its text' })
scenario('a dated, dashed retire mark left live is caught', true, c => c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **— REPLACED 22 Sep 26 BY D2: b instead.** a |')), { mustSay: 'marked replaced/spent' })
mover('--rulings retires a row with the dated, dashed retire mark', true, { prep: markD1('**— REPLACED 22 Sep 26 BY D2: b instead.**'), args: ['--rulings'], check: c => has(c, FULL, '| D1 |') || !has(c, 'DECISIONS-ARCHIVE.md', '**— REPLACED 22 Sep 26 BY D2: b instead.** a') ? 'D1 was not retired whole' : '' })
mover('--short-text refuses an empty line', false, { prep: c => { c.edit(AREA, t => topOf(t, newFull('D9', '**Three things:** x.'))); c.write('short.tsv', 'D9\t   \n') }, args: ['--rulings', '--short-text', 'short.tsv'], check: (c, r) => /is empty/.test(r.stderr) ? '' : 'wrong reason' })
const archD0text = '| D0 | 20 Sep 26 | z | z | `OUTSTANDING.md` |'
mover('a NEW row under a number the archive holds is refused, never dropped (Fable F1)', false, { prep: c => c.edit(AREA, t => topOf(t, newFull('D0', '**A new rule reusing zero.**'))), args: ['--rulings'], check: (c, r) =>
  !/never reused/.test(r.stderr) ? 'the refusal does not say why' : !has(c, AREA, '**A new rule reusing zero.**') ? 'the new row was dropped' : '' })
mover('a live copy of a retired ruling (the same text) is dropped, not archived twice (Fable F7)', true, { prep: c => { c.edit(FULL, t => topOf(t, archD0text.replace('**REPLACED BY D1 (21 Sep 26).** ', ''))); c.edit(AREA, t => topOf(t, '| D0 | 20 Sep 26 | Rule z. |')) }, args: ['--rulings'], check: c =>
  has(c, FULL, '| D0 |') || has(c, AREA, '| D0 |') ? 'the live copy stayed' : c.read('DECISIONS-ARCHIVE.md').split('| D0 |').length !== 2 ? 'D0 is in the archive other than once' : '' })
mover('an old-layout file holding a marked row converts in ONE run — a second changes nothing (Fable F11)', true, { prep: c => { c.write(AREA, AREA_OLD.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **SPENT 22 Sep 26 — used.** a |')); rmSync(join(c.dir, FULL)); setMap(c, 'DECISIONS-ARCHIVE.md', 'D0'); c.commit('old layout, one row spent') }, args: ['--rulings'], check: c => {
  if (!c.read(AREA).includes('| # | Date | The rule |')) return 'the header was not rewritten in the first run'
  const snap = [c.read(AREA), c.read(FULL)].join('\0'); const r = runCase(process.execPath, ['raptor-port/scripts/backlog-archive.mjs', '--rulings'], { cwd: c.dir, encoding: 'utf8' })
  return r.status !== 0 ? 'the second run failed' : [c.read(AREA), c.read(FULL)].join('\0') !== snap ? 'the second run changed a file' : '' } })
mover('--rulings: the SECOND write failing puts every file back and removes what it created (Astra 5)', false, { prep: c => { c.write(AREA, AREA_OLD); rmSync(join(c.dir, FULL)); c.commit('old layout'); c.snap = [c.read(AREA), c.read('DECISIONS.md')]; c.write('fail-second-rename.mjs', FAIL_SECOND_RENAME) }, node: c => ['--import', pathToFileURL(join(c.dir, 'fail-second-rename.mjs')).href], args: ['--rulings'], check: (c, r) =>
  [c.read(AREA), c.read('DECISIONS.md')].join('\0') !== c.snap.join('\0') ? 'a file was not put back' : existsSync(join(c.dir, FULL)) ? 'the full-text file it created is still there' : existsSync(join(c.dir, AREA) + '.docmove-tmp') ? 'a temporary copy was left' : !/put back/.test(r.stderr) ? 'did not say so' : '' })
mover('--rulings refuses a rulings file that mixes line endings (Fable F6)', false, { prep: c => c.edit(AREA, t => t.replace(shortRow('D1', 'a') + '\n', shortRow('D1', 'a') + '\r\n')), args: ['--rulings'], check: (c, r) => /mixes CRLF and LF/.test(r.stderr) ? '' : 'wrong reason' })
mover('--rulings refuses an area file with no byte tripwire, before writing', false, { prep: c => { c.write('.claude/rules/decisions/third.md', OTHER_HEAD.replace('other', 'third') + newFull('D9', '**Nine.**') + '\n'); c.edit('DECISIONS.md', t => t.replace('| Archive |', mapRow('Third', '.claude/rules/decisions/third.md', 'D9') + '\n| Archive |')) }, args: ['--rulings'], check: (c, r) =>
  !/no byte tripwire/.test(r.stderr) ? 'wrong reason' : existsSync(join(c.dir, '.claude/decisions-full/third.md')) ? 'it wrote anyway' : '' })
mover('--move-rows of several rows sharing a date keeps their order', true, { prep: c => { c.write(OTHER, OTHER_HEAD); addOther(c, '—'); c.commit('other area') }, args: ['--rulings', '--move-rows', 'D1,D2', '--to', 'other'], check: c =>
  !c.read(OTHER).includes(shortRow('D2', 'b') + '\n' + shortRow('D1', 'a')) ? 'the short lines are out of order' : !c.read(OTHER_FULL).includes(fullRow('D2', 'b') + '\n' + fullRow('D1', 'a')) ? 'the full rows are out of order' : '' })
/* THE RECORDER ON A PAGE (owner, D1735 — the rules diet's step 1, part 2; plan §3, §5): the area `other` converted to a
   page beside `general` still in short lines, as while the areas convert one at a time. Recording, a change mark,
   retiring and a renumbered clash in the page shape; --move-rows each way. Each edit owed is named and nothing written. */
const p5 = '- Rule five holds on every screen of the other area [D5].'
const D7full = newFull('D7', '**Seven is the rule.**')
const fullWith = (...rows) => rows.reduce((t, r) => topOf(t, r), OTHER_FULL0)
const nothingWritten = c => c.read('DECISIONS.md') !== c.snap ? 'it wrote anyway' : ''
mover('page: a ruling written in its full-text file and stated on the page is recorded — no short line, the map from the full-text file — beside a short-line area\'s new row', true, { prep: c => { withPage(c, { topic: [p5, '- Rule seven holds on the other screens as well [D7].'] }, { full: fullWith(D7full) }); c.edit(AREA, t => topOf(t, newFull('D9', '**Nine is the rule.**'))) }, args: ['--rulings'], check: c =>
  has(c, OTHER, '| D7 |') ? 'a short line was written on the page' : !c.read(OTHER_FULL).includes('|---|---|---|---|---|\n' + D7full + '\n') ? 'the full row moved'
  : !c.read('DECISIONS.md').includes('other.md` | always | D7, D6, D5 |') ? 'the map does not list the full-text file\'s rulings' : !has(c, AREA, '| D9 | 22 Sep 26 | Nine is the rule. |') ? 'the short-line area was not converted as before' : '' })
mover('page: a ruling the page does not state yet is refused, naming the page and its sections — nothing written', false, { prep: c => { withPage(c, {}, { full: fullWith(D7full) }); c.commit('page'); c.snap = c.read('DECISIONS.md') }, args: ['--rulings'], check: (c, r) =>
  !/D7 \("Seven is the rule\."\): no line of \.claude\/rules\/decisions\/other\.md states it/.test(r.stdout) || !/The rules · Settled designs, by screen · From other areas/.test(r.stdout) ? 'the page and its sections were not named' : !/nothing written/.test(r.stderr) ? 'it did not say nothing was written' : nothingWritten(c) })
mover('page: a full row left on the page moves whole to the top of its full-text table', true, { prep: c => withPage(c, { topic: [p5, '- Rule seven holds on the other screens as well [D7].', '', D7full] }), args: ['--rulings'], check: c =>
  has(c, OTHER, '| D7 |') ? 'the row stayed on the page' : !c.read(OTHER_FULL).includes('|---|---|---|---|---|\n' + D7full + '\n') ? 'the full row did not arrive at the top, whole' : !c.read('DECISIONS.md').includes('other.md` | always | D7, D6, D5 |') ? 'the map does not follow' : '' })
const D5byD7 = fullWith(D7full).replace('| D5 | 21 Sep 26 | e | **Rule e.** e |', '| D5 | 21 Sep 26 | e | **— NARROWED 22 Sep 26 BY D7: only on Mondays.** **Rule e.** e |')
mover('page: a change mark — the line stating the older ruling without the newer is refused, naming its line and section', false, { prep: c => { withPage(c, { topic: [p5, '- Rule seven holds on the other screens as well [D7].'] }, { full: D5byD7 }); c.commit('page'); c.snap = c.read('DECISIONS.md') }, args: ['--rulings'], check: (c, r) =>
  !/other\.md line \d+ \(## The rules\) states D5: cite D7 on it too/.test(r.stdout) ? 'the line to rewrite was not named' : nothingWritten(c) })
mover('…and with the line rewritten to cite both, it is recorded', true, { prep: c => withPage(c, { topic: ['- Rule five holds on every screen of the other area, on Mondays only [D5, D7].'] }, { full: D5byD7 }), args: ['--rulings'], check: c => !c.read('DECISIONS.md').includes('other.md` | always | D7, D6, D5 |') ? 'the map does not list D7' : '' })
const D6out = OTHER_FULL0.replace('| D6 | 21 Sep 26 | f |', '| D6 | 21 Sep 26 | **REPLACED BY D5 (22 Sep 26).** f |')
mover('page: retiring a ruling the page still cites is refused, naming the stale line', false, { prep: c => { withPage(c, {}, { full: D6out }); c.commit('page'); c.snap = c.read('DECISIONS.md') }, args: ['--rulings'], check: (c, r) =>
  !/other\.md line \d+ \(## Settled designs, by screen\) cites D6, which D5 replaced/.test(r.stdout) ? 'the stale line was not named' : has(c, 'DECISIONS-ARCHIVE.md', '| D6 |') ? 'D6 reached the archive' : nothingWritten(c) })
mover('…and with the line rewritten, it retires whole and the map follows', true, { prep: c => withPage(c, { settled: ['- The other screen keeps the look rule five gives it [D5].'] }, { full: D6out }), args: ['--rulings'], check: c =>
  has(c, OTHER_FULL, '| D6 |') ? 'D6 is still live' : !has(c, 'DECISIONS-ARCHIVE.md', '**REPLACED BY D5 (22 Sep 26).** f') ? 'D6 did not arrive whole in the archive' : !c.read('DECISIONS.md').includes('other.md` | always | D5 |') ? 'the map does not follow' : '' })
mover('page: a new full row under a number the archive holds is refused, never reused', false, { prep: c => withPage(c, { topic: [p5, '- Rule zero holds again on the other screens [D0].'] }, { full: fullWith('| D0 | 22 Sep 26 | **A brand-new instruction.** z | z | this file |') }), args: ['--rulings'], check: (c, r) => /never reused/.test(r.stderr) ? '' : 'it was not refused as a reused number' })
mover('page: renumbered on a clash — the page still citing the old number is refused, naming it', false, { prep: c => { withPage(c, { topic: [p5, '- Rule nine holds on the other screens as well [D9].'] }, { full: fullWith(newFull('D10', '**Ten, filed as nine on the other branch.**')) }); c.commit('page'); c.snap = c.read('DECISIONS.md') }, args: ['--rulings'], check: (c, r) =>
  !/cites D9, which is no ruling/.test(r.stdout) || !/D10 \("Ten/.test(r.stdout) ? 'the old number and the unstated new one were not both named' : nothingWritten(c) })
mover('--move-rows from a short-line area into a page: the short line dropped, the full row moved, the page stating it', true, { prep: c => { withPage(c); c.commit('page') }, args: ['--rulings', '--move-rows', 'D1', '--to', 'other'], check: c =>
  has(c, AREA, '| D1 |') || has(c, FULL, '| D1 |') ? 'D1 is still in general' : has(c, OTHER, '| D1 |') ? 'a short line was written on the page' : !has(c, OTHER_FULL, fullRow('D1', 'a')) ? 'the full row did not arrive whole'
  : !c.read('DECISIONS.md').includes('other.md` | always | D6, D5, D1 |') || !c.read('DECISIONS.md').includes('general.md` | always | D2 |') ? 'the map does not follow' : '' })
/* the step-1 reader's F1, the recorder's route: a ruling moved from one page to another that does not state it */
const pages7 = c => { withPage(c, { topic: [p5, '- Rule seven holds on the other screens as well [D7].'] }, { full: fullWith(D7full), ids: 'D7, D6, D5' }); withFourth(c); c.commit('two pages'); c.snap = c.read('DECISIONS.md') }
mover('--move-rows from a page to another page that does not state it is refused — the old page\'s line only points (F1)', false, { prep: pages7, args: ['--rulings', '--move-rows', 'D7', '--to', 'fourth'], check: (c, r) =>
  !/D7 \("Seven is the rule\."\): no line of \.claude\/rules\/decisions\/fourth\.md states it/.test(r.stdout) ? 'the page that must state it was not named' : has(c, OTHER_FULL, '| D7 |') ? nothingWritten(c) || '' : 'D7 left its full-text file' })
mover('…and with the new page stating it, the move is made and the old page\'s line printed to move', true, { prep: c => { pages7(c); c.write(FOURTH, fourthPage({ topic: ['- Rule eleven holds on every screen of the fourth area [D11].', '- Rule seven holds on the fourth screens as well [D7].'] })) }, args: ['--rulings', '--move-rows', 'D7', '--to', 'fourth'], check: (c, r) =>
  has(c, OTHER_FULL, '| D7 |') || !has(c, FOURTH_FULL, '| D7 |') ? 'D7 did not move' : !/MOVE ON THE PAGES[\s\S]*other\.md line \d+ \(## The rules\) states D7, now of fourth\.md/.test(r.stdout) ? 'the old page\'s line was not printed to move' : '' })
mover('--move-rows out of a page: a short line made from its heading, the page line that states it printed to move', true, { prep: c => { withPage(c); c.commit('page') }, args: ['--rulings', '--move-rows', 'D5', '--to', 'general'], check: (c, r) =>
  has(c, OTHER_FULL, '| D5 |') ? 'D5 is still in other' : !has(c, AREA, '| D5 | 21 Sep 26 | Rule e. |') || !has(c, FULL, fullRow('D5', 'e', 'this file')) ? 'the short line and the full row did not arrive in general'
  : !/MOVE ON THE PAGES[\s\S]*other\.md line \d+ \(## The rules\) states D5, now of general\.md/.test(r.stdout) ? 'the page line was not printed to move' : !/UNREAD[\s\S]*\| D5 \|/.test(r.stdout) ? 'the made short line was not listed UNREAD' : '' })
/* Astra 4: an unusable DOCSGUARD_BASE fell back to HEAD~1 and missed a ruling dropped two commits back */
if (take()) {
  const ctx = makeRepo(), g = (...a) => execFileSync('git', a, { cwd: ctx.dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  try {
    g('checkout', '-q', '-b', 'feature'); addBoth(ctx, 'D9', 'z'); ctx.commit('file D9')
    ctx.edit(FULL, t => dropD(t, 'D9')); ctx.edit(AREA, t => dropD(t, 'D9')); setMap(ctx, AREA, 'D2, D1'); ctx.commit('drop D9')
    ctx.edit('docs/home.md', t => t + 'unrelated\n'); ctx.commit('unrelated')
    const r = runCase(process.execPath, ['raptor-port/scripts/docsize.mjs'], { cwd: ctx.dir, encoding: 'utf8', env: { ...process.env, DOCSGUARD_BASE: 'not-a-commit', DOCSGUARD_ALLOW: '' } })
    const ok = r.status !== 0 && (r.stdout + r.stderr).includes('D9 is GONE')
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  an unusable DOCSGUARD_BASE still catches a ruling dropped two commits back (Astra 4)`)
  } finally { rmSync(ctx.dir, { recursive: true, force: true }) }
}

/* --merge, the code reads' cases: a general git scenario (the base in the new layout unless it says otherwise) */
function gitRulings(name, expectOk, build, check) {
  if (!take()) return
  const ctx = makeRepo()
  const g = (...a) => execFileSync('git', a, { cwd: ctx.dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const run = (...a) => runCase(process.execPath, ['raptor-port/scripts/backlog-archive.mjs', ...a], { cwd: ctx.dir, encoding: 'utf8' })
  try {
    const r = build(ctx, g, run)
    const why = check(ctx, r)
    const ok = (r.status === 0) === expectOk && !why
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  merge: ${name} — expected ${expectOk ? 'resolved' : 'stopped'}, got ${r.status === 0 ? 'resolved' : 'stopped'}${why ? ` (${why})` : ''}`)
    if (!ok) console.log((r.stdout + r.stderr).split('\n').map(l => '      ' + l).join('\n'))
  } finally { rmSync(ctx.dir, { recursive: true, force: true }) }
}
/* A run that sets a case up must be seen to succeed before its result is committed, or the case tests something else.
   Where the case would pass without it, `did` shows from the files that it did its work. */
function setUp(run, args, did = () => true) {
  const r = run(...args)
  if (r.status !== 0) throw new Error(`the set-up run ${args.join(' ')} failed: ` + r.stdout + r.stderr)
  if (!did()) throw new Error(`the set-up run ${args.join(' ')} did nothing`)
}
function fileD9(c, run, meaning) {
  const row = newFull('D9', meaning)
  c.edit(AREA, t => topOf(t, row))
  setUp(run, ['--rulings'], () => has(c, FULL, row) && has(c, AREA, '| D9 | 22 Sep 26 |') && !has(c, AREA, row))
}
const mergeIn = (g, into, from) => { g('checkout', '-q', into); try { g('merge', '-q', '--no-commit', '--no-ff', from) } catch { /* stops on conflicts */ } }
gitRulings('no merge in progress is refused', false, (c, g, run) => run('--rulings', '--merge'), (c, r) => /no MERGE_HEAD/.test(r.stderr) ? '' : 'wrong reason')
gitRulings('another conflicted file must be resolved first', false, (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); c.edit('OUTSTANDING.md', t => t.replace('Line 1 of ALPHA', 'Line 1 of ALPHA, a')); c.commit('a')
  g('checkout', '-q', 'main'); c.edit('OUTSTANDING.md', t => t.replace('Line 1 of ALPHA', 'Line 1 of ALPHA, main')); c.commit('main')
  mergeIn(g, 'a', 'main'); return run('--rulings', '--merge') }, (c, r) => /resolve the other conflicted files first/.test(r.stderr) ? '' : 'wrong reason')
gitRulings('a D-number filed on both sides with different text stops', false, (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); fileD9(c, run, '**Nine, from a.**'); c.commit('a')
  g('checkout', '-q', 'main'); fileD9(c, run, '**Nine, from main.**'); c.commit('main')
  mergeIn(g, 'a', 'main'); return run('--rulings', '--merge') }, (c, r) => /D9 was filed on both sides/.test(r.stderr) ? '' : 'it did not name the clash')
gitRulings('a ruling moved to different areas on the two sides stops', false, (c, g, run) => {
  c.write(OTHER, OTHER_HEAD); c.write('.claude/rules/decisions/third.md', OTHER_HEAD.replace('other', 'third')); addOther(c, '—')
  c.edit('DECISIONS.md', t => t.replace('| Archive |', mapRow('Third', '.claude/rules/decisions/third.md', '—') + '\n| Archive |'))
  c.edit('raptor-port/scripts/docsize.mjs', t => t.replace('const RULING_BYTES = [\n', "const RULING_BYTES = [\n  ['.claude/rules/decisions/third.md', 2, 6000],\n")); c.commit('two more areas')
  g('checkout', '-q', '-b', 'a'); setUp(run, ['--rulings', '--move-rows', 'D1', '--to', 'other']); c.commit('a moves D1')
  g('checkout', '-q', 'main'); setUp(run, ['--rulings', '--move-rows', 'D1', '--to', 'third']); c.commit('main moves D1')
  mergeIn(g, 'a', 'main'); return run('--rulings', '--merge') }, (c, r) => /moved to different areas/.test(r.stderr) ? '' : 'it did not name the divergent move')
gitRulings('both sides in the new layout: the other side\'s new row keeps its own hand-written short line (Fable F3)', true, (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); c.edit(AREA, t => topOf(t, newFull('D9', '**Three things:** one, two, three.'))); c.write('short.tsv', 'D9\tNine means one, two and three.\n')
  const r0 = run('--rulings', '--short-text', 'short.tsv'); if (r0.status !== 0) throw new Error(r0.stderr); rmSync(join(c.dir, 'short.tsv')); c.commit('a files D9')
  g('checkout', '-q', 'main'); c.edit(FULL, t => t.replace('**Rule b.** b |', '**Rule b.** b, on main |')); c.commit('main edits D2')
  mergeIn(g, 'main', 'a'); return run('--rulings', '--merge') }, (c, r) =>
  !has(c, AREA, '| D9 | 22 Sep 26 | Nine means one, two and three. |') ? 'the other side\'s short line was not kept' : /UNREAD[\s\S]*\| D9 \|/.test(r.stdout) ? 'it was listed UNREAD although it was read on its own side' : !has(c, FULL, 'b, on main') ? 'our edit was lost' : '')
gitRulings('an old-layout branch that CREATED an area file merges, its map row carried (Astra 2, Fable F2)', true, (c, g, run) => {
  c.write(AREA, AREA_OLD); rmSync(join(c.dir, FULL)); c.commit('the old layout — the merge base')
  g('checkout', '-q', '-b', 'old'); c.write(OTHER, OTHER_HEAD.replace('| # | Date | The rule |\n|---|---|---|\n', '| # | Date | ruling | meaning | home |\n|---|---|---|---|---|\n') + newFull('D9', '**Nine lives in other.**') + '\n'); addOther(c, 'D9'); c.commit('old creates other.md')
  g('checkout', '-q', 'main'); g('checkout', '-q', '-b', 'slim'); const r0 = run('--rulings'); if (r0.status !== 0) throw new Error(r0.stderr); c.commit('slim')
  mergeIn(g, 'slim', 'old'); return run('--rulings', '--merge') }, (c, r) =>
  !has(c, OTHER, '| D9 | 22 Sep 26 | Nine lives in other. |') || c.read(OTHER).split('| D9 |').length !== 2 ? 'D9 is not in other.md exactly once, as a short line'
  : !existsSync(join(c.dir, OTHER_FULL)) || c.read(OTHER_FULL).split('| D9 |').length !== 2 ? 'D9\'s full row is not in other\'s full-text file exactly once'
  : !c.read('DECISIONS.md').includes('other.md` | always | D9 |') ? 'the map row was not carried' : '')
gitRulings('an old row this side moved and the other side marked keeps BOTH changes', true, (c, g, run) => {
  c.write(OTHER, OTHER_HEAD); addOther(c, '—'); c.write(AREA, AREA_OLD); rmSync(join(c.dir, FULL)); c.commit('the old layout, an empty area beside it')
  g('checkout', '-q', '-b', 'old'); c.edit(AREA, t => t.replace(fullRow('D2', 'b'), fullRow('D2', 'b').replace('**Rule b.** b', '**— NARROWED 23 Sep 26 BY D1: less.** **Rule b.** b'))); c.commit('old marks D2')
  g('checkout', '-q', 'main'); g('checkout', '-q', '-b', 'slim'); setUp(run, ['--rulings'], () => existsSync(join(c.dir, FULL)) && has(c, AREA, shortRow('D2', 'b')))
  setUp(run, ['--rulings', '--move-rows', 'D2', '--to', 'other']); c.commit('slim converts and moves D2')
  mergeIn(g, 'slim', 'old'); return run('--rulings', '--merge') }, (c, r) =>
  !has(c, OTHER_FULL, '**— NARROWED 23 Sep 26 BY D1: less.**') ? 'the other side\'s mark was lost, or D2 left other' : has(c, AREA, '| D2 |') ? 'D2 is back in general' : !has(c, OTHER, ' — changed by D1 |') ? 'the tail was not refreshed' : '')

/* ---- The verifications of the fixes (Fable and Astra, 28 Sep 26): one case per point ---- */
{ /* the change-mark grammar, read directly */
  const RLx = await import(pathToFileURL(join(HERE, 'docsize-rulings.mjs')).href)
  const marks = (words, meaning) => [...RLx.marksOf(['D99', '1 Oct 26', words, meaning, 'x'])].sort().join(',')
  const cases = [
    () => ['AMENDED AGAIN, dated', marks('w', '**— AMENDED AGAIN 25 Sep 26 BY D180: x.** **Rule.**'), 'D180'],
    () => ['SUPERSEDED IN PART, dated, lower-case by', marks('w', '**SUPERSEDED IN PART 22 Sep 26 by D24** — y. **Rule.**'), 'D24'],
    () => ['two numbers before the colon', marks('w', '**— ANSWERED 27 Sep 26 BY D310 (a) and D322 (b); BUILT with x**'), 'D310,D322'],
    () => ['a mark in the ruling cell', marks('**EXTENDED BY D86 (same evening): z.** his words', '**Rule.**'), 'D86'],
    () => ['"Narrows D217" names no mark', marks('w', '**Narrows D217** (26 Sep 26). **Rule.**'), ''],
    () => ['SETTLED BY', marks('w', '**— SETTLED 28 Sep 26 BY D345: approved.** **Rule.**'), 'D345'],
  ]
  direct('marks', cases)
}
{ /* D1941's trial: a page carrying the trial marker may name a built ruling of its own area on its "Built, held by tests"
     line instead of stating it — only when a test names it; read directly from pageDebts, the gate's and the recorder's one reading */
  const RLt = await import(pathToFileURL(join(HERE, 'docsize-rulings.mjs')).href)
  const row = d => `| ${d} | 9 Nov 26 | w | **Rule ${d}.** | x |`
  const live = new Map(['D1', 'D2', 'D3'].map(d => [d, { line: row(d), area: 'trk.md' }]).concat([['D9', { line: row('D9'), area: 'other.md' }]]))
  const page = (built, trial = true) => ['---', 'paths:', '  - a/**', '---', '', '# Trk — how it works now', '', RLt.PAGE_MARK, ...(trial ? [RLt.TRIAL_MARK] : []), '',
    '## What', '- The first rule is stated here in words [D1].', '', '## Settled — leave', '- Nothing settled here at all [D1].', '', '## Built, held by tests', `- Built, held by tests: ${built}.`, '', '## From other areas', '- Other: D9.', ''].join('\n')
  const debts = (text, named) => RLt.pageDebts([{ f: 'trk.md', text, homes: new Set(['trk.md']), area: 'trk.md' }], live, new Map(), id => named.includes(id))
  const say = x => x.map(y => `${y.kind}:${y.d}${y.why ? ':' + y.why : ''}`).sort().join(',')
  const cases = [
    () => ['a built ruling a test names leaves the page', say(debts(page('D2, D3'), ['D2', 'D3'])), ''],
    /* D3, stated nowhere else on the page, is also unstated: both debts name it */
    () => ['a number no test names fails, by name', say(debts(page('D2, D3'), ['D2'])), 'built:D3:untested,unstated:D3'],
    () => ['another area\'s number on the line fails', say(debts(page('D2, D3, D9'), ['D2', 'D3', 'D9'])), 'built:D9:area'],
    /* three numbers, so the line's four words are fewer than two a ruling: a list, as the real line is */
    () => ['without the trial marker the line states nothing', say(debts(page('D1, D2, D3', false), ['D1', 'D2', 'D3'])), 'unstated:D2:short,unstated:D3:short'],
    /* …nor with two: words enough for the ordinary rule, but a "Built, held by tests" line outside the trial states nothing */
    () => ['…nor with two numbers, words enough to state by the ordinary rule', say(debts(page('D2, D3', false), ['D2', 'D3'])), 'unstated:D2:short,unstated:D3:short'],
    () => ['the finder: a word, not a longer number or a drawing\'s path', [RLt.namesId('D12', 'see D12)'), RLt.namesId('D12', 'D123'), RLt.namesId('D12', 'M D12.5 3')].join(','), 'true,false,false'],
  ]
  direct('trial', cases)
}
mover('a lookalike under an archived number (its own bold words, then the same tail) is refused, not dropped', false, { prep: c => c.edit(AREA, t => topOf(t, '| D0 | 20 Sep 26 | **A brand-new instruction.** z | z | `OUTSTANDING.md` |')), args: ['--rulings'], check: (c, r) => /never reused/.test(r.stderr) ? '' : 'it was not refused as a reused number' })
mover('a stale live copy whose ruling cell opens with HIS bold words is dropped as the same ruling', true, { prep: c => {
  c.edit('DECISIONS-ARCHIVE.md', t => t.replace('**REPLACED BY D1 (21 Sep 26).** z', '**REPLACED BY D1 (21 Sep 26).** **Never** z')); c.commit('an archived row with his own bold words')
  c.edit(FULL, t => topOf(t, '| D0 | 20 Sep 26 | **Never** z | z | `OUTSTANDING.md` |')); c.edit(AREA, t => topOf(t, '| D0 | 20 Sep 26 | Rule z. |')) }, args: ['--rulings'], check: c => has(c, FULL, '| D0 |') || has(c, AREA, '| D0 |') ? 'the stale copy stayed' : '' })
mover('a full row holding an escaped "\\|" converts', true, { prep: c => c.edit(AREA, t => topOf(t, newFull('D9', '**Nine is the rule.** a \\| b'))), args: ['--rulings'], check: c => !has(c, FULL, 'a \\| b') || !has(c, AREA, '| D9 | 22 Sep 26 | Nine is the rule. |') ? 'it did not convert whole' : '' })
mover('a whole CRLF rulings set converts, every line keeping CRLF', true, { prep: c => { for (const f of ['DECISIONS.md', 'DECISIONS-ARCHIVE.md']) c.edit(f, t => t.replace(/\n/g, '\r\n')); c.write(AREA, AREA_OLD.replace(/\n/g, '\r\n')); rmSync(join(c.dir, FULL)); c.commit('CRLF, old layout') }, args: ['--rulings'], check: c =>
  !c.read(FULL).includes(fullRow('D2', 'b') + '\r\n' + fullRow('D1', 'a') + '\r\n') ? 'the full rows did not arrive with CRLF' : /(^|[^\r])\n/.test(c.read(AREA)) || /(^|[^\r])\n/.test(c.read(FULL)) ? 'a bare LF crept in' : '' })
mover('a temporary copy from an interrupted run stops the next run', false, { prep: c => c.write(FULL + '.docmove-tmp', 'half-written\n'), args: ['--rulings'], check: (c, r) => /interrupted run/.test(r.stderr) && c.read(FULL + '.docmove-tmp') === 'half-written\n' ? '' : 'it did not refuse, or it touched the copy' })
gitRulings('the other side alone moves a ruling between areas: it moves here too', true, (c, g, run) => {
  c.write(OTHER, OTHER_HEAD); addOther(c, '—'); c.commit('an empty other area')
  g('checkout', '-q', '-b', 'a'); setUp(run, ['--rulings', '--move-rows', 'D1', '--to', 'other']); c.commit('a moves D1')
  g('checkout', '-q', 'main'); c.edit(FULL, t => t.replace('**Rule b.** b |', '**Rule b.** b, on main |')); c.commit('main edits D2')
  mergeIn(g, 'main', 'a'); return run('--rulings', '--merge') }, c => has(c, AREA, '| D1 |') || !has(c, OTHER, shortRow('D1', 'a')) || !has(c, OTHER_FULL, fullRow('D1', 'a')) ? 'D1 did not follow the other side\'s move' : !has(c, FULL, 'b, on main') ? 'our edit was lost' : '')
gitRulings('retired there, its row changed here: stops', false, (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **SPENT 22 Sep 26 — used.** a |')); setUp(run, ['--rulings']); c.commit('a retires D1')
  g('checkout', '-q', 'main'); c.edit(FULL, t => t.replace('**Rule a.** a |', '**Rule a.** a, on main |')); c.commit('main edits D1')
  mergeIn(g, 'main', 'a'); return run('--rulings', '--merge') }, (c, r) => /retired there but its row changed here/.test(r.stderr) ? '' : 'wrong reason')
gitRulings('retired here, its short line rewritten there: the retirement stands, no false stop', true, (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); c.edit(AREA, t => t.replace(shortRow('D1', 'a'), '| D1 | 21 Sep 26 | Rule a, rewritten. |')); c.commit('a rewrites D1\'s line')
  g('checkout', '-q', 'main'); c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **SPENT 22 Sep 26 — used.** a |')); setUp(run, ['--rulings'], () => !has(c, FULL, '| D1 |') && has(c, 'DECISIONS-ARCHIVE.md', '| D1 |')); c.commit('main retires D1')
  mergeIn(g, 'main', 'a'); return run('--rulings', '--merge') }, c => has(c, AREA, '| D1 |') || has(c, FULL, '| D1 |') ? 'D1 is live again' : '')
gitRulings('the same ruling filed on both sides (a cherry-pick) stays one ruling', true, (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); fileD9(c, run, '**Nine is the rule.**'); c.commit('a files D9')
  g('checkout', '-q', 'main'); fileD9(c, run, '**Nine is the rule.**'); c.edit(FULL, t => t.replace('**Rule b.** b |', '**Rule b.** b, on main |')); c.commit('main files the same D9')
  mergeIn(g, 'main', 'a'); return run('--rulings', '--merge') }, c => c.read(FULL).split('| D9 |').length !== 2 || c.read(AREA).split('| D9 |').length !== 2 ? 'D9 is not there exactly once' : '')
gitRulings('an edit to a map row\'s "loads by itself" cell on the other side is printed, never lost silently', true, (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); c.edit('DECISIONS.md', t => t.replace(mapRow('General', AREA, 'D2, D1'), mapRow('General', AREA, 'D2, D1').replace('| always |', '| when a general file is read |'))); c.commit('a edits the map row')
  g('checkout', '-q', 'main'); c.edit(FULL, t => t.replace('**Rule b.** b |', '**Rule b.** b, on main |')); c.commit('main edits D2')
  mergeIn(g, 'main', 'a'); return run('--rulings', '--merge') }, (c, r) => /RE-APPLY BY HAND[\s\S]*when a general file is read/.test(r.stdout) ? '' : 'the map row edit was not printed')
gitRulings('a refused heading mid-merge names --short-text, and writes nothing', false, (c, g, run) => {
  c.write(AREA, AREA_OLD); rmSync(join(c.dir, FULL)); c.commit('the old layout — the merge base')
  g('checkout', '-q', '-b', 'old'); c.edit(AREA, t => topOf(t, newFull('D9', '**Three things:** one, two, three.'))); setMap(c, AREA, 'D9, D2, D1'); c.commit('old files D9')
  g('checkout', '-q', 'main'); g('checkout', '-q', '-b', 'slim'); setUp(run, ['--rulings']); c.commit('slim')
  mergeIn(g, 'old', 'slim'); c.snap = c.read(AREA); return run('--rulings', '--merge') }, (c, r) =>
  !/--short-text/.test(r.stderr) || !/read from git/.test(r.stderr) ? 'the refusal does not point at --short-text' : c.read(AREA) !== c.snap ? 'it wrote anyway' : '')

gitRulings('a merge whose result still owes hand work keeps it WRITTEN and names the work (the first real trial, 28 Sep 26)', false, (c, g, run) => {
  c.write(AREA, AREA_OLD); rmSync(join(c.dir, FULL)); c.commit('the old layout — the merge base')
  g('checkout', '-q', '-b', 'old'); c.edit(AREA, t => topOf(t, newFull('D9', '**Nine is the rule.** Narrows D2 for one case.'))); setMap(c, AREA, 'D9, D2, D1'); c.commit('old files D9, which narrows D2, unmarked')
  g('checkout', '-q', 'main'); g('checkout', '-q', '-b', 'slim'); setUp(run, ['--rulings']); c.commit('slim')
  mergeIn(g, 'old', 'slim'); return run('--rulings', '--merge') }, (c, r) =>
  !/WRITTEN/.test(r.stderr) || !/carries no mark naming D9/.test(r.stderr) ? 'it did not say WRITTEN and name the missing mark'
  : !existsSync(join(c.dir, FULL)) || !has(c, FULL, '**Nine is the rule.**') || !has(c, AREA, '| D9 | 22 Sep 26 | Nine is the rule. |') ? 'the result was not left written' : '')

/* --merge ACROSS THE PAGE SHAPE (owner, D1735 — the rules diet's step 1, part 3b; plan §5): a real `git merge` between a
   branch that converted the area `other` to a page (recording D8, stated on it) and one still in short lines (D9 filed,
   D5's short line, D6's full row and the "Also read" line edited), each way. The page is taken whole and keeps no row;
   the old side's rows reach the full-text file; what the old side changed is listed PLACE ON THE PAGE and never written,
   D8 not; the map lists the full-text file's rulings; the gate stays red for D9 until a line states it — so the result is
   judged by the files and the output, and the command ends WRITTEN. Then a page changed on both sides. */
const OTHER_SHORT0 = OTHER_HEAD.replace('# Rulings — other\n\n', '# Rulings — other\n\nAlso read — nothing yet.\n\n') + shortRow('D6', 'f') + '\n' + shortRow('D5', 'e') + '\n'
const D8full = newFull('D8', '**Eight is the rule.**')
const PAGE8 = otherPage({ topic: [p5, '- Rule eight holds on the other screens as well [D8].'] })
const D6edit = fullRow('D6', 'f', 'this file').replace('**Rule f.** f', '**Rule f.** f, edited on the old branch')
function pageMerge(name, { unconverted = false, into }) {
  gitRulings(name, false, (c, g, run) => {
    c.write(OTHER, OTHER_SHORT0); c.write(OTHER_FULL, OTHER_FULL0); addOther(c, 'D6, D5'); c.commit('the base: other in short lines')
    g('checkout', '-q', '-b', 'page'); c.write(OTHER, PAGE8); c.edit(OTHER_FULL, t => topOf(t, D8full)); setMap(c, OTHER, 'D8, D6, D5')
    const r0 = run('--rulings'); if (r0.status !== 0) throw new Error('the page branch is not clean: ' + r0.stdout + r0.stderr); c.commit('page: other converted, D8 recorded')
    g('checkout', '-q', 'main'); g('checkout', '-q', '-b', 'old')
    c.edit(OTHER, t => topOf(t, unconverted ? D9row : shortRow('D9', 'i', '', '22 Sep 26')).replace(shortRow('D5', 'e'), shortRow('D5', 'e').replace('Rule e.', 'Rule e, edited on the old branch.')).replace('Also read — nothing yet.', 'Also read — D1, added on the old branch.'))
    c.edit(OTHER_FULL, t => (unconverted ? t : topOf(t, D9row)).replace(fullRow('D6', 'f', 'this file'), D6edit)); setMap(c, OTHER, 'D9, D6, D5'); c.commit('old: D9, D5, D6 and a line')
    mergeIn(g, into, into === 'page' ? 'old' : 'page'); return run('--rulings', '--merge')
  }, (c, r) => {
    const full = c.read(OTHER_FULL), at = s => full.indexOf(s), place = (r.stdout.split('PLACE ON THE PAGE')[1] || '').split('\n\n')[0]
    const map = (c.read('DECISIONS.md').split('\n').find(l => l.includes('`' + OTHER + '`')) || '').split('|').slice(-2)[0].trim()
    return [OTHER, OTHER_FULL, 'DECISIONS.md'].some(f => /^(<{7}|>{7}|={7})/m.test(c.read(f))) ? 'conflict markers left'
      : c.read(OTHER) !== PAGE8 ? 'the page was not taken whole, or a row was left on it'
      : at(D9row) < 0 || at(D8full) < 0 || at(D6edit) < 0 || Math.max(at(D9row), at(D8full)) > at(D6edit) ? 'D9 and D8 are not both at the top of the full-text table, whole, with the old side\'s edit of D6'
      : !/D9 \("[^"]*"\) — new on/.test(place) || !/D5 — its short line changed/.test(place) || !/D6 — its full row changed/.test(place) || !/\+ Also read — D1, added on the old branch\./.test(place) ? 'PLACE ON THE PAGE does not list D9, D5, D6 and the line'
      : /D8/.test(place) ? 'D8, stated on the page, was listed to place'
      : map.split(', ').sort().join() !== 'D5,D6,D8,D9' ? `the map lists ${map}, not the full-text file's rulings`
      : !/WRITTEN/.test(r.stderr) || !/D9/.test(r.stderr) ? 'it did not end WRITTEN with the gate naming D9' : ''
  })
}
pageMerge('a page merged with a branch still in short lines — the page branch merges the old one in', { into: 'page' })
pageMerge('…the old branch merges the page in — the same result, the old shape never written back', { into: 'old' })
pageMerge('…a ruling the old branch never ran the recorder on, merged into the page branch', { into: 'page', unconverted: true })
pageMerge('…the same, merged into the old branch: its row leaves the page for the full-text table', { into: 'old', unconverted: true })
const pageBoth = (c, g, run, a, m) => {
  withPage(c); c.commit('the base: other a page')
  g('checkout', '-q', '-b', 'a'); c.edit(OTHER, a); c.commit('a')
  g('checkout', '-q', 'main'); c.edit(OTHER, m); c.commit('main')
  mergeIn(g, 'a', 'main'); c.snap = c.read(OTHER); return run('--rulings', '--merge')
}
gitRulings('a page line both sides edited stops the command, naming it — nothing written', false, (c, g, run) => pageBoth(c, g, run, t => t.replace(p5, p5.replace('area', 'area, from a')), t => t.replace(p5, p5.replace('area', 'area, from main'))), (c, r) =>
  !/both sides edited the same page line/.test(r.stderr) || !/from a/.test(r.stderr) || !/from main/.test(r.stderr) ? 'it did not name the line both sides edited' : c.read(OTHER) !== c.snap ? 'it wrote anyway' : '')
gitRulings('different lines of one page edited on each side merge clean', true, (c, g, run) => pageBoth(c, g, run, t => t.replace(p5, p5.replace('area', 'area, from a')), t => t.replace('built with [D6]', 'built with, from main [D6]')), c =>
  !has(c, OTHER, 'area, from a [D5]') || !has(c, OTHER, 'built with, from main [D6]') ? 'one side\'s line was lost' : '')
gitRulings('an area converted to a page on both sides since the base stops the command', false, (c, g, run) => {
  c.write(OTHER, OTHER_SHORT0); c.write(OTHER_FULL, OTHER_FULL0); addOther(c, 'D6, D5'); c.commit('the base: other in short lines')
  g('checkout', '-q', '-b', 'a'); c.write(OTHER, otherPage()); c.commit('a converts')
  g('checkout', '-q', 'main'); c.write(OTHER, otherPage({ settled: ['- The other screen keeps its first look, as built [D6].'] })); c.commit('main converts')
  mergeIn(g, 'a', 'main'); c.snap = c.read(OTHER); return run('--rulings', '--merge') }, (c, r) =>
  !/converted to a page on both sides/.test(r.stderr) ? 'it did not say so' : c.read(OTHER) !== c.snap ? 'it wrote anyway' : '')
/* the step-1 reader's F5: a page stop is resolved in the file itself, and the next run takes the resolution */
const markersIn = c => [OTHER, OTHER_FULL, 'DECISIONS.md'].some(f => /^(<{7}|>{7}|={7})/m.test(c.read(f)))
gitRulings('a page line both sides edited, resolved by hand in the file: the next run takes it (F5)', true, (c, g, run) => {
  withPage(c); c.commit('the base: other a page')
  const rec = (d, row, line) => { c.edit(OTHER_FULL, t => topOf(t, row)); c.edit(OTHER, t => t.replace(p5, p5 + '\n' + line)); const r = run('--rulings'); if (r.status !== 0) throw new Error(r.stdout + r.stderr) }
  const l7 = '- Rule seven holds on the other screens as well [D7].', l8 = '- Rule eight holds on the other screens as well [D8].'
  g('checkout', '-q', '-b', 'a'); rec('D7', D7full, l7); c.commit('a records D7')
  g('checkout', '-q', 'main'); rec('D8', D8full, l8); c.commit('main records D8')
  mergeIn(g, 'a', 'main'); c.r1 = run('--rulings', '--merge')
  c.write(OTHER, otherPage({ topic: [p5, l7, l8] })); return run('--rulings', '--merge') }, c =>
  c.r1.status === 0 || !/both sides edited the same page line/.test(c.r1.stderr) || !/in the file itself/.test(c.r1.stderr) ? 'the first run did not stop, saying to resolve it in the file itself'
  : markersIn(c) ? 'conflict markers left' : !has(c, OTHER, '[D7]') || !has(c, OTHER, '[D8]') ? 'the hand resolution was not kept' : !has(c, OTHER_FULL, D7full) || !has(c, OTHER_FULL, D8full) ? 'a row did not reach the full-text table' : '')
gitRulings('…an area converted on both sides, one side\'s page kept by hand in the file: the next run takes it (F5)', true, (c, g, run) => {
  c.write(OTHER, OTHER_SHORT0); c.write(OTHER_FULL, OTHER_FULL0); addOther(c, 'D6, D5'); c.commit('the base: other in short lines')
  g('checkout', '-q', '-b', 'a'); c.write(OTHER, otherPage()); c.commit('a converts')
  g('checkout', '-q', 'main'); c.write(OTHER, otherPage({ settled: ['- The other screen keeps its first look, as built [D6].'] })); c.commit('main converts')
  mergeIn(g, 'a', 'main'); c.r1 = run('--rulings', '--merge'); c.write(OTHER, otherPage()); return run('--rulings', '--merge') }, c =>
  c.r1.status === 0 || !/in the file itself/.test(c.r1.stderr) ? 'the first run did not stop, saying to resolve it in the file itself' : markersIn(c) ? 'conflict markers left' : c.read(OTHER) !== otherPage() ? 'the kept page was not taken' : '')
/* the step-1 reader's F3: a new area created directly as a page on one side, merged each way */
const newAreaPage = into => (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); withFourth(c, fourthPage({ topic: ['- Rule eleven holds on every screen of the fourth area [D11].', '- Rule seven holds on the fourth screens as well [D7].'] }), D7in4, 'D7, D11')
  const r0 = run('--rulings'); if (r0.status !== 0) throw new Error('the new page is not clean: ' + r0.stdout + r0.stderr); c.commit('a: a new area, made a page')
  g('checkout', '-q', 'main'); c.edit(FULL, t => t.replace('**Rule b.** b |', '**Rule b.** b, on main |')); c.commit('main edits D2')
  mergeIn(g, into, into === 'a' ? 'main' : 'a'); return run('--rulings', '--merge')
}
const newAreaOk = c => c.read(FOURTH_FULL).split('| D7 |').length !== 2 || c.read(FOURTH_FULL).split('| D11 |').length !== 2 ? 'D7 and D11 are not each once in the full-text file' : has(c, FOURTH, '| D') ? 'a row was put on the page' : !has(c, FULL, 'b, on main') ? 'main\'s edit of D2 was lost' : !/fourth\.md` \| always \| D7, D11 \|/.test(c.read('DECISIONS.md')) ? 'the map row did not follow' : ''
gitRulings('a new area made a page on the branch being merged in (F3)', true, newAreaPage('main'), newAreaOk)
gitRulings('…the same, main merged into that branch (F3)', true, newAreaPage('a'), newAreaOk)
/* the step-1 reader's F4: what the side still in short lines retired or moved out of an area the other side made a page */
const pageVsOld = (into, oldWork) => (c, g, run) => {
  c.write(OTHER, OTHER_SHORT0); c.write(OTHER_FULL, OTHER_FULL0); addOther(c, 'D6, D5'); c.commit('the base: other in short lines')
  g('checkout', '-q', '-b', 'page'); c.write(OTHER, otherPage()); const r0 = run('--rulings'); if (r0.status !== 0) throw new Error(r0.stdout + r0.stderr); c.commit('page: other converted')
  g('checkout', '-q', 'main'); g('checkout', '-q', '-b', 'old'); oldWork(c, run); c.commit('old')
  mergeIn(g, into, into === 'page' ? 'old' : 'page'); return run('--rulings', '--merge')
}
const spendD6 = (c, run) => { c.edit(OTHER_FULL, t => t.replace('| D6 | 21 Sep 26 | f |', '| D6 | 21 Sep 26 | **SPENT 22 Sep 26 — used.** f |')); const r = run('--rulings'); if (r.status !== 0) throw new Error(r.stdout + r.stderr) }
const moveD5 = (c, run) => { const r = run('--rulings', '--move-rows', 'D5', '--to', 'general'); if (r.status !== 0) throw new Error(r.stdout + r.stderr) }
const placed = (r, re) => re.test((r.stdout.split('PLACE ON THE PAGE')[1] || '').split('\n\n')[0])
gitRulings('a ruling the short-line branch spent, merged into the page branch, is listed to take off the page (F4)', true, pageVsOld('page', spendD6), (c, r) => placed(r, /D6[^\n]*retired on the branch being merged in[^\n]*take it off the page \(line \d+\)/) ? '' : 'not listed')
gitRulings('…the page merged into the short-line branch (F4)', true, pageVsOld('old', spendD6), (c, r) => placed(r, /D6[^\n]*retired on your branch[^\n]*take it off the page \(line \d+\)/) ? '' : 'not listed')
gitRulings('a ruling the short-line branch moved out, the page merged into it, is listed to move (F4)', true, pageVsOld('old', moveD5), (c, r) => placed(r, /D5[^\n]*moved to general\.md on your branch[^\n]*\(line \d+\)/) ? '' : 'not listed')
gitRulings('…the short-line branch merged into the page branch: MOVE ON THE PAGES names the line (F4)', true, pageVsOld('page', moveD5), (c, r) => /MOVE ON THE PAGES[\s\S]*other\.md line \d+ \(## The rules\) states D5, now of general\.md/.test(r.stdout) ? '' : 'not printed')
/* the second reader's finding (7 Nov 26): a new area made a page on one side WITH A RULING MOVED ONTO IT, that ruling
   changed on the other side since the base — merged each way, the change is listed to place on the page, never stopped
   on for a short line the page side does not have, and never sent to REWRITE as if it had one */
const movedOnto = (into, mainWork) => (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); withFourth(c, fourthPage({ topic: ['- Rule eleven holds on every screen of the fourth area [D11].', '- Rule a holds on every screen of the fourth area as well [D1].'], from: [] }))
  const r0 = run('--rulings', '--move-rows', 'D1', '--to', 'fourth'); if (r0.status !== 0) throw new Error('the move onto the new page did not run clean: ' + r0.stdout + r0.stderr); c.commit('a: a new area made a page, D1 moved onto it')
  g('checkout', '-q', 'main'); mainWork(c, run); c.commit('main changes D1')
  mergeIn(g, into, into === 'a' ? 'main' : 'a'); return run('--rulings', '--merge')
}
const markD1r = (c, run) => { narrowD1(c); const r = run('--rulings'); if (r.status !== 0) throw new Error(r.stdout + r.stderr) }
const rewordD1 = c => c.edit(FULL, t => t.replace('**Rule a.** a |', '**Rule a.** a, reworded on main |'))
const rewordD1both = c => { c.edit(FULL, t => t.replace('**Rule a.** a |', '**Rule a, on main.** a |')); c.edit(AREA, t => t.replace(shortRow('D1', 'a'), shortRow('D1', 'a, on main'))) }
const noShortD1 = c => has(c, AREA, '| D1 |') ? 'a short line for D1 came back to general.md' : ''
const notStoppedOnShort = r => /short line was changed on both sides/.test(r.stderr) ? 'it stopped on a short line the page side does not have' : ''
gitRulings('a ruling moved onto a new page, marked on main, main merged into the page branch: listed, the gate then names the mark', false, movedOnto('a', markD1r), (c, r) =>
  notStoppedOnShort(r) || (!/WRITTEN/.test(r.stderr) ? 'the merge was not written' : !has(c, FOURTH_FULL, 'NARROWED 22 Sep 26 BY D2') ? 'main\'s mark did not reach D1\'s full row' : !placed(r, /fourth\.md: D1[^\n]*short line changed on the branch being merged in/) ? 'the short-line change was not listed to place on the page' : !/does not cite D2/.test(r.stdout + r.stderr) ? 'the missing change mark was not named' : noShortD1(c)))
gitRulings('…its full row reworded on main: listed to read against, never sent to REWRITE', true, movedOnto('a', rewordD1), (c, r) =>
  /REWRITE[\s\S]*D1 —/.test(r.stdout) ? 'it was sent to REWRITE, which reads a short line it does not have' : !placed(r, /fourth\.md: D1[^\n]*full row changed on the other side[^\n]*\(line \d+\)/) ? 'the reworded row was not listed with its page line' : !has(c, FOURTH_FULL, 'a, reworded on main') ? 'main\'s rewording was lost' : noShortD1(c))
gitRulings('…its short line and full row reworded on main: listed, not stopped', true, movedOnto('a', rewordD1both), (c, r) =>
  notStoppedOnShort(r) || (!placed(r, /fourth\.md: D1[^\n]*short line changed on the branch being merged in[^\n]*Rule a, on main/) ? 'the short-line change was not listed' : !has(c, FOURTH_FULL, '**Rule a, on main.**') ? 'main\'s rewording was lost' : noShortD1(c)))
const changedHere = /fourth\.md: D1[^\n]*changed on your branch since the base, and moved onto this page on the branch being merged in[^\n]*\(line \d+\)/
gitRulings('…the page branch merged into main, D1 marked on main: listed, the gate then names the mark', false, movedOnto('main', markD1r), (c, r) =>
  !/WRITTEN/.test(r.stderr) ? 'the merge was not written' : !placed(r, changedHere) ? 'main\'s change was not listed against the page line' : !/does not cite D2/.test(r.stdout + r.stderr) ? 'the missing change mark was not named' : noShortD1(c))
gitRulings('…the page branch merged into main, D1\'s full row reworded on main: listed against the page line', true, movedOnto('main', rewordD1), (c, r) =>
  !placed(r, changedHere) ? 'main\'s rewording was not listed against the page line' : !has(c, FOURTH_FULL, 'a, reworded on main') ? 'main\'s rewording was lost' : noShortD1(c))
gitRulings('…the page branch merged into main, D1\'s short line and full row reworded on main: listed', true, movedOnto('main', rewordD1both), (c, r) =>
  !placed(r, changedHere) ? 'main\'s rewording was not listed against the page line' : !has(c, FOURTH_FULL, '**Rule a, on main.**') ? 'main\'s rewording was lost' : noShortD1(c))
/* the second reader's side note: the map row of an area taken whole is inserted, so it is never offered again to re-apply */
gitRulings('a new area\'s map row, carried by the merge, is not printed again under RE-APPLY BY HAND', true, newAreaPage('main'), (c, r) =>
  /RE-APPLY BY HAND[\s\S]*fourth\.md/.test(r.stdout) ? 'the carried map row is offered again to re-apply' : newAreaOk(c))
/* the third reader's read of that fix (7 Nov 26): a ruling moved onto a page since the base and retired on the other
   side is listed to take off the page (a SPENT ruling is no stale citation to the gate, so only this list catches it);
   a line of DECISIONS.md that only names a new area's file is still re-applied; and a move is never called "changed"
   for a short line this side no longer has */
const spendD1 = (c, run) => { c.edit(FULL, t => t.replace('| D1 | 21 Sep 26 | a |', '| D1 | 21 Sep 26 | **SPENT 22 Sep 26 — used.** a |')); const r = run('--rulings'); if (r.status !== 0) throw new Error('spend: ' + r.stdout + r.stderr) }
const offPage = (side, f = 'fourth') => new RegExp(`${f}\\.md: D1[^\\n]*retired on ${side} since the base: take it off the page \\(line \\d+(?:, \\d+)*\\)`)
gitRulings('a ruling moved onto a new page, spent on main, main merged into the page branch: listed to take off the page', true, movedOnto('a', spendD1), (c, r) =>
  !placed(r, offPage('the branch being merged in')) ? 'not listed' : !has(c, 'DECISIONS-ARCHIVE.md', '| D1 |') ? 'D1 was not archived' : '')
gitRulings('…the page branch merged into main: listed to take off the page', true, movedOnto('main', spendD1), (c, r) =>
  !placed(r, offPage('your branch')) ? 'not listed' : !has(c, 'DECISIONS-ARCHIVE.md', '| D1 |') ? 'D1 was not archived' : '')
const bothPage = into => (c, g, run) => {
  withPage(c); c.commit('the base: other a page')
  g('checkout', '-q', '-b', 'a'); c.edit(OTHER, t => t.replace(p5, p5 + '\n- Rule a holds on the other screens as well [D1].'))
  const r0 = run('--rulings', '--move-rows', 'D1', '--to', 'other'); if (r0.status !== 0) throw new Error('the move onto the page did not run clean: ' + r0.stdout + r0.stderr); c.commit('a moves D1 onto the page')
  g('checkout', '-q', 'main'); spendD1(c, run); c.commit('main spends D1')
  mergeIn(g, into, into === 'a' ? 'main' : 'a'); return run('--rulings', '--merge')
}
gitRulings('…the same on a page both sides hold, main merged into the branch that moved it', true, bothPage('a'), (c, r) => placed(r, offPage('the branch being merged in', 'other')) ? '' : 'not listed')
gitRulings('…the same on a page both sides hold, that branch merged into main', true, bothPage('main'), (c, r) => placed(r, offPage('your branch', 'other')) ? '' : 'not listed')
const proseNamingFourth = 'The area `.claude/rules/decisions/fourth.md` was made a page from the start (a line of its own).'
const newAreaPageProse = (c, g, run) => {
  g('checkout', '-q', '-b', 'a'); withFourth(c, fourthPage({ topic: ['- Rule eleven holds on every screen of the fourth area [D11].', '- Rule seven holds on the fourth screens as well [D7].'] }), D7in4, 'D7, D11')
  c.edit('DECISIONS.md', t => t + proseNamingFourth + '\n')
  const r0 = run('--rulings'); if (r0.status !== 0) throw new Error('the new page is not clean: ' + r0.stdout + r0.stderr); c.commit('a: a new area, made a page')
  g('checkout', '-q', 'main'); c.edit(FULL, t => t.replace('**Rule b.** b |', '**Rule b.** b, on main |')); c.commit('main edits D2')
  mergeIn(g, 'main', 'a'); return run('--rulings', '--merge')
}
gitRulings('…but a line of DECISIONS.md that only names the new area\'s file is still re-applied by hand', true, newAreaPageProse, (c, r) =>
  !/RE-APPLY BY HAND[\s\S]*made a page from the start/.test(r.stdout) ? 'the line naming the new area was dropped unseen' : /RE-APPLY BY HAND[^\n]*\n(?:[^\n]*\n)*?[^\n]*\+ \| Fourth \|/.test(r.stdout) ? 'the carried map row is offered again to re-apply' : newAreaOk(c))
const convertGeneral = (c, run) => { c.write(AREA, GENERAL_PAGE); const r = run('--rulings'); if (r.status !== 0) throw new Error('convert: ' + r.stdout + r.stderr) }
gitRulings('a move onto a page is not called "changed here" because this side made the ruling\'s own area a page', true, movedOnto('main', convertGeneral), (c, r) =>
  /fourth\.md: D1[^\n]*changed on your branch/.test(r.stdout) ? 'D1 was called changed although only its area became a page' : /MOVE ON THE PAGES[\s\S]*general\.md line \d+[^\n]*states D1, now of fourth\.md/.test(r.stdout) ? '' : 'the general page\'s line was not printed to move')

/* docsize --reads (owner, D1735 — the rules diet's step 1, part 3c; plan §1, §5): what a chat reads, followed through
   the rules files' paths: until nothing new loads, each file counted once, in the first column that loads it. Run on a
   small set held in memory; a report, so these cases check the arithmetic and the follow-through, never a ceiling. */
function reads(name, fn) {
  if (!take()) return
  const why = fn()
  if (why) failed++
  result(`${why ? 'MISS' : 'PASS'}  reads: ${name}${why ? ` (${why})` : ''}`)
}
const RFILES = {
  '.claude/rules/always.md': '# Always\n\nLoaded in every chat.\n',
  '.claude/rules/area-a.md': '---\npaths:\n  - app/a/**\n  # a comment line, skipped\n---\n\n# Area A\n',
  '.claude/rules/area-b.md': '---\npaths:\n  - docs/guide.md\n  - .claude/rules/area-a.md\n---\n\n# Area B, read in turn\n',
  '.claude/rules/area-c.md': '---\npaths:\n  - app/c/**\n---\n\n# Area C, never opened\n',
  'app/CLAUDE.md': '# The app guide\n',
  '.claude/hooks/task-observer-session-start.sh': '#!/usr/bin/env bash\n# a comment naming <<EOF, never a note\nread -r -d \'\' X <<\'EOF\' || true\nthe start note\nEOF\n',
  '.claude/hooks/record-decisions.sh': 'cat <<\'NOTE\'\nthe message note\nNOTE\n',
  '.claude/skills/s/SKILL.md': '---\nname: s\ndescription: >\n  a skill, described\n  over two lines\n---\n\nThe body, never listed.\n',
  '.claude/agents/h.md': '---\nname: h\ndescription: a helper\n---\nbody\n',
  'HANDOFF.md': '# Handoff\n', 'OUTSTANDING.md': '# Backlog\n\nthe priority list\n\n## Items\n\nnever read at the start\n',
  'docs/guide.md': '# Guide\n\n## 1. One\n\nthe first part\n\n### 1a. Below it\n\nstill the first\n\n## 2. Two\n\nnot read\n',
}
const rRead = f => RFILES[f] ?? null, rEst = t => t.length
const rRun = (over = {}) => READS.measure({ files: Object.keys(RFILES), read: rRead, est: rEst, jobs: [{ job: 'notes', opens: [], check: false }, { job: 'a', opens: ['app/a/x.ts'] }], taskReads: [{ f: 'HANDOFF.md' }, { f: 'OUTSTANDING.md', upTo: '## Items' }], checkReads: [{ f: 'docs/guide.md', sections: ['## 1.', '## 9.'] }], ...over })
const fs_ = col => col.map(x => x.f + (x.part ? ` (${x.part})` : ''))
reads('a heading is matched to a boundary — "## 1" never takes "## 10" (question 4)', () => { const p = READS.partOf('# T\n\n## 10 Ten\nten\n\n## 1 One\none\n', { sections: ['## 1'] }); return p.text.startsWith('## 1 One') && !p.text.includes('ten') ? '' : `took: ${p.text.split('\n')[0]}` })
/* the rules diet's step 3 (D1735, plan §4 and §6): the bug-check order, the design guide and the ripple map are read by
   section, and some of their parts are no heading of their own — §7.0 to §7.10 are bold-led paragraphs, §1's own text
   stands above its sub-headings, a surface is a table row, and the ripple map's note has a search printed */
const SPANDOC = '# T\n\nhead text\n\n## 1. One\n\nown text\n\n### 1a. Sub\n\nsub text\n\n## 7. Walk\n\n**7.0 Size.** zero\n\n**7.0a Round.** zero-a\n\n**7.1 Day.** one\n\n**7.10 Moment.** ten\n\n**7.11 Lessons.** eleven\n\n## 8. Find\n\n| Name | x |\n|---|---|\n| **Warn** | w |\n| **Warnings** | ws |\n\n```\n| **Fenced** | f |\n**7.11 fenced\n```\n'
const span = o => READS.partOf(SPANDOC, o)
reads('a span runs from a bold-led line to the line before another — "**7.0" takes 7.0a, never stops at "**7.10" for "**7.1"', () => {
  const a = span({ spans: [{ from: '**7.0', to: '**7.11' }] }), b = span({ spans: [{ from: '**7.1', to: '**7.11' }] })
  return a.text !== '**7.0 Size.** zero\n\n**7.0a Round.** zero-a\n\n**7.1 Day.** one\n\n**7.10 Moment.** ten\n' ? `took: ${JSON.stringify(a.text)}` : !b.text.startsWith('**7.1 Day') || !b.text.includes('**7.10') || b.text.includes('eleven') ? `from **7.1 took: ${JSON.stringify(b.text)}` : a.missing.length || b.missing.length ? 'a part was called missing' : ''
})
reads('a span with no from starts at the top; a section\'s own text stops at its first sub-heading', () => { const p = span({ spans: [{ to: '## 1.' }, { from: '## 1.', to: '### 1a.' }] }); return p.text === '# T\n\nhead text\n\n## 1. One\n\nown text\n' ? '' : `took: ${JSON.stringify(p.text)}` })
reads('a row is its one line, matched to a boundary; a line two parts share is counted once', () => {
  const r = span({ rows: ['| **Warn**'] }), both = span({ sections: ['## 8.'], rows: ['| **Warnings**', '| **Warn**'] }), sec = span({ sections: ['## 8.'] })
  return r.text !== '| **Warn** | w |' ? `the row took: ${JSON.stringify(r.text)}` : both.text !== sec.text ? 'a row inside a section was counted twice' : ''
})
reads('the grep reads every line, a fence\'s too, as grep -o would, after the parts; a row inside a fence is not a row', () => {
  const g = span({ sections: ['## 1.'], grep: '^\\| \\*\\*[^*]*\\*\\*' }), f = span({ rows: ['| **Fenced**'] })
  return g.text !== '## 1. One\n\nown text\n\n### 1a. Sub\n\nsub text\n\n| **Warn**\n| **Warnings**\n| **Fenced**' ? `took: ${JSON.stringify(g.text)}` : f.text !== '' || f.missing[0] !== '| **Fenced**' ? 'a fenced line was taken as a row' : ''
})
reads('a span\'s missing from or to, and a missing row, are reported and counted as nothing; alone, a missing upTo counts the file whole', () => {
  const p = span({ spans: [{ from: '**7.9', to: '**7.11' }, { from: '**7.0', to: '**7.99' }], rows: ['| **Nope**'] })
  const m = READS.measure({ files: [], read: f => (f === 'd.md' ? SPANDOC : null), est: rEst, jobs: [{ job: 'a', opens: [] }], taskReads: [{ f: 'd.md', upTo: '## 99.' }], checkReads: [{ f: 'd.md', spans: [{ from: '**7.0', to: '**7.99' }], rows: ['| **Warn**'] }] })
  const t = m.jobs[0].task[0], c = m.jobs[0].check[0]
  return p.text !== '' || p.missing.length !== 3 ? `took ${JSON.stringify(p.text)}, ${p.missing.length} missing` : t.tokens !== SPANDOC.length || !m.missing.some(s => /"## 99\."[^\n]*counted whole/.test(s)) ? 'a missing upTo alone was not counted whole and said so'
    : c.tokens !== '| **Warn** | w |'.length || !m.missing.some(s => /\*\*7\.99[^\n]*counted as nothing/.test(s)) ? 'a missing span end was not reported, or its part was counted' : c.part !== '**7.0 … **7.99 + the row | **Warn**' ? `the part was named "${c.part}"` : ''
})
/* the step-3 script read's missing cases (7 Nov 26): each near-miss comes FIRST, so a plain startsWith fails it */
reads('a span\'s from and to are matched to a boundary with the near-miss first — "**7.1" never takes "**7.10", "**7.0" never "**7.0a"', () => {
  const a = READS.partOf('**7.10 a\n**7.1 b\nc\n**7.2 d\n', { spans: [{ from: '**7.1', to: '**7.2' }] }), b = READS.partOf('**7.0a a\n**7.0 b\nc\n**7.1 d\n', { spans: [{ from: '**7.0', to: '**7.1' }] })
  const c = READS.partOf('**7.0 a\n**7.10 x\n**7.1 b\n', { spans: [{ from: '**7.0', to: '**7.1' }] })
  /* the second script read's medium 1: to is looked for after the from-line — never from the top, nor on the from-line itself */
  const d = READS.partOf('**B x\n**A a\nb\n**B c\n', { spans: [{ from: '**A', to: '**B' }] }), e = READS.partOf('**7.1 a\nb\n**7 c\n', { spans: [{ from: '**7.1', to: '**7' }] })
  return a.text !== '**7.1 b\nc' ? `from **7.1 took ${JSON.stringify(a.text)}` : b.text !== '**7.0 b\nc' ? `from **7.0 took ${JSON.stringify(b.text)}` : c.text !== '**7.0 a\n**7.10 x' ? `to **7.1 stopped at ${JSON.stringify(c.text)}` : d.text !== '**A a\nb' ? `a to before the from took ${JSON.stringify(d.text)}` : e.text !== '**7.1 a\nb' ? `a to the from-line starts with took ${JSON.stringify(e.text)}` : ''
})
reads('a row is matched to a boundary with the near-miss first', () => { const p = READS.partOf('| **Undone** | x |\n| **Undo** / redo | y |\n', { rows: ['| **Undo'] }); return p.text === '| **Undo** / redo | y |' ? '' : `took ${JSON.stringify(p.text)}` })
reads('a span with no from looks for its to from the first line, as upTo does; with no to it runs to the file\'s end', () => {
  const a = READS.partOf('## 0. zero\nz\n## 0. again\ny\n', { spans: [{ to: '## 0.' }] }), b = READS.partOf('a\n**B b\nc\n', { spans: [{ from: '**B' }] })
  return a.text !== '' || a.missing.length ? `with no from took ${JSON.stringify(a.text)}, ${a.missing.length} missing` : b.text !== '**B b\nc\n' || b.missing.length ? `with no to took ${JSON.stringify(b.text)}` : ''
})
reads('upTo with other parts takes its part beside them; missing, it is reported and only its part counts as nothing', () => {
  const a = span({ upTo: '## 1.', rows: ['| **Warn**'] }), b = span({ upTo: '## 99.', rows: ['| **Warn**'] })
  return a.text !== '# T\n\nhead text\n\n| **Warn** | w |' ? `took ${JSON.stringify(a.text)}` : b.text !== '| **Warn** | w |' || b.whole || b.missing[0] !== '## 99.' ? `missing took ${JSON.stringify(b.text)}` : ''
})
reads('a paragraph runs to a blank line or the next block at the margin; a list item keeps its indented lines', () => {
  const D = '**A one.** a\nmore a\n**B two.** b\n\n- **C.** c\n  more c\n- **D.** d\n', p = o => READS.partOf(D, { paras: [o] })
  const m = READS.partOf(D, { paras: ['**Z'] })
  return p('**A').text !== '**A one.** a\nmore a' ? `took ${JSON.stringify(p('**A').text)}` : p('**B').text !== '**B two.** b' ? `took ${JSON.stringify(p('**B').text)}` : p('- **C.').text !== '- **C.** c\n  more c' ? `took ${JSON.stringify(p('- **C.').text)}` : m.text !== '' || m.missing[0] !== '**Z' ? 'a missing paragraph was not reported'
    : ['## 2. b', '| x |', '```', '7. seven'].map(n => READS.partOf(`**A.** a\n${n}\n`, { paras: ['**A.'] }).text).find(t => t !== '**A.** a') ?? ''
})
reads('the grep drops empty matches and reads letters as letters (the u flag)', () => { const a = READS.partOf('aé\nb\n', { grep: 'x*' }), b = READS.partOf('café\n', { grep: '\\p{L}+' }), n = READS.partOf('é\n1\n', { grep: [{ re: '^\\p{L}', n: true }] }); return a.text !== '' ? `empty matches gave ${JSON.stringify(a.text)}` : b.text !== 'café' ? `took ${JSON.stringify(b.text)}` : n.text !== '1:é' ? `-n took ${JSON.stringify(n.text)}` : '' })
reads('a grep\'s range takes only its lines, both ends included as sed -n\'s does; n gives whole lines with their numbers; a missing end is reported', () => {
  const G = '# T\n## 1. A\n- **one** x\n| **two** | y |\n## 2. B\n| **three** | z |\n'
  const end = READS.partOf('# T\n## 1. A\n- **one** x\n## 2. B\n## 3. C\n', { grep: [{ re: '^## [0-9]', from: '## 1.', to: '## 2.' }] })
  if (end.text !== '## 1\n## 2') return `the range's end line was not printed: ${JSON.stringify(end.text)}`
  const a = READS.partOf(G, { grep: [{ re: '^\\| \\*\\*[^*]*\\*\\*|^- \\*\\*[^*]*\\*\\*', from: '## 1.', to: '## 2.' }] }), b = READS.partOf(G, { grep: [{ re: '^## ', n: true }] }), c = READS.partOf(G, { grep: [{ re: 'x', from: '## 1.', to: '## 9.' }] })
  return a.text !== '- **one**\n| **two**' ? `the range took ${JSON.stringify(a.text)}` : b.text !== '2:## 1. A\n5:## 2. B' ? `-n took ${JSON.stringify(b.text)}` : c.text !== '' || !/## 9\.[^\n]*grep's range/.test(c.missing[0] || '') ? 'a missing range end was not reported' : ''
})
reads('a read\'s label is empty when it is counted whole, and names every part — a paragraph, and a grep by its name or its pattern', () => {
  const m = READS.measure({ files: [], read: f => (f === 'd.md' ? SPANDOC : null), est: rEst, jobs: [{ job: 'a', opens: [] }], taskReads: [], checkReads: [{ f: 'd.md' }, { f: 'd.md', upTo: '## 99.' }, { f: 'd.md', spans: [{ from: '**7.1' }], sections: ['## 8.'], paras: ['**7.0a'], grep: [{ re: 'x', name: 'the list' }, '^a', { re: '^#', n: true }] }] })
  const [w, u, p] = m.jobs[0].check
  return w.part !== '' ? `the whole read was named "${w.part}"` : u.part !== '' ? `a missing upTo, counted whole, was named "${u.part}"` : p.part !== '**7.1 … the end + ## 8. + the paragraph **7.0a + the list + grep -o ^a + grep -n ^#' ? `the part was named "${p.part}"` : ''
})
reads('the start: rules with no paths:, the hook\'s note and each description — never a scoped rules file or a skill\'s body', () => {
  const m = rRun(), s = fs_(m.start).join(' | ')
  return s !== '.claude/rules/always.md | .claude/hooks/task-observer-session-start.sh (its note) | .claude/skills/s/SKILL.md (description) | .claude/agents/h.md (description)' ? `start was ${s}`
    : m.start[1].tokens !== 'the start note'.length ? 'the hook\'s note was not read from its here-document' : m.start[2].tokens !== 'a skill, described over two lines'.length ? 'the folded description was not read whole' : ''
})
reads('the note on each message is the hook\'s here-document', () => rRun().message?.tokens === 'the message note'.length ? '' : 'wrong note')
/* the rules diet's step 2 (D1740): a start hook that reads the skill-notes short form from its file is counted by that
   file; with the file missing the hook prints its fallback here-document, and that is what is counted */
const shortHook = '#!/usr/bin/env bash\nSHORT="${CLAUDE_PROJECT_DIR:-.}/.claude/skills/task-observer/SHORT-FORM.md"\nread -r -d \'\' FALLBACK <<\'EOF\' || true\nthe fallback\nEOF\n'
const startOf = files => READS.measure({ files: Object.keys(files), read: f => files[f] ?? null, est: rEst, jobs: [], taskReads: [], checkReads: [] }).start.find(x => /SHORT-FORM|session-start/.test(x.f))
reads('a start hook that names the short form is counted by that file, whole, not by its fallback', () => { const x = startOf({ ...RFILES, '.claude/hooks/task-observer-session-start.sh': shortHook, '.claude/skills/task-observer/SHORT-FORM.md': 'the short form, longer' }); return !x ? 'no start note' : x.f !== '.claude/skills/task-observer/SHORT-FORM.md' ? `counted ${x.f}` : x.tokens !== 'the short form, longer'.length ? 'not counted whole' : '' })
reads('with the short form missing, the same hook is counted by its fallback here-document', () => { const x = startOf({ ...RFILES, '.claude/hooks/task-observer-session-start.sh': shortHook }); return !x ? 'no start note' : x.f !== '.claude/hooks/task-observer-session-start.sh' ? `counted ${x.f}` : x.tokens !== 'the fallback'.length ? 'the fallback was not read' : '' })
/* a fresh reader's F1 and F5 (7 Nov 26): the full guide is not read again as a task read when the start gives the short
   form; a hook naming the file only in a comment, or an empty short form, is counted by the fallback it prints */
const TO_FULL = '.claude/skills/task-observer/SKILL.md', TO_SHORT = '.claude/skills/task-observer/SHORT-FORM.md', TO_HOOK = '.claude/hooks/task-observer-session-start.sh'
const taskOf = files => READS.measure({ files: Object.keys(files), read: f => files[f] ?? null, est: rEst, jobs: [{ job: 'notes', opens: [], check: false }], taskReads: [{ f: TO_FULL }, { f: 'HANDOFF.md' }], checkReads: [] }).jobs[0].task.map(x => x.f)
reads('with the short form given at the start, the full guide is not read again as a task read', () => { const t = taskOf({ ...RFILES, [TO_HOOK]: shortHook, [TO_SHORT]: 'the short form', [TO_FULL]: 'the full guide' }); return t.includes(TO_FULL) ? `task was ${t.join(', ')}` : '' })
reads('with the short form missing, the full guide is a task read again', () => { const t = taskOf({ ...RFILES, [TO_HOOK]: shortHook, [TO_FULL]: 'the full guide' }); return t.includes(TO_FULL) ? '' : `task was ${t.join(', ')}` })
reads('a hook naming the short form only in a comment is counted by its here-document', () => { const x = startOf({ ...RFILES, [TO_HOOK]: '#!/usr/bin/env bash\n# one day: .claude/skills/task-observer/SHORT-FORM.md\nread -r -d \'\' X <<\'EOF\' || true\nthe fallback\nEOF\n', [TO_SHORT]: 'the short form' }); return x?.f === TO_HOOK && x.tokens === 'the fallback'.length ? '' : `counted ${x?.f}` })
reads('an empty short form is counted by the fallback the hook prints', () => { const x = startOf({ ...RFILES, [TO_HOOK]: shortHook, [TO_SHORT]: '\n  \n' }); return x?.f === TO_HOOK && x.tokens === 'the fallback'.length ? '' : `counted ${x?.f}` })
reads('a notes job reads its task files and loads nothing; no check', () => { const j = rRun().jobs[0]; return fs_(j.task).join(' | ') !== 'HANDOFF.md | OUTSTANDING.md (up to ## Items)' ? `task was ${fs_(j.task).join(' | ')}` : j.check.length ? 'a check was counted' : j.task[1].tokens !== '# Backlog\n\nthe priority list\n'.length ? 'the backlog was not cut at its items' : '' })
reads('an opened file loads its area\'s rules and the CLAUDE.md of its folder, followed until nothing new loads; a file loaded once is not counted again', () => {
  const j = rRun().jobs[1], t = j.task.map(x => x.f), c = j.check.map(x => x.f)
  return !t.includes('.claude/rules/area-a.md') || !t.includes('app/CLAUDE.md') ? `task loaded ${t.join(', ')}`
    : !t.includes('.claude/rules/area-b.md') ? 'area B, whose paths: name the loaded area A, was not followed'
    : t.includes('.claude/rules/area-c.md') || c.includes('.claude/rules/area-c.md') ? 'area C, never opened, was counted'
    : c.filter(f => f === '.claude/rules/area-b.md').length ? 'area B was counted again in the check' : ''
})
reads('a check read of named sections takes each to the next heading of its level; a missing heading is reported', () => {
  const m = rRun(), x = m.jobs[1].check[0]
  return x.tokens !== '## 1. One\n\nthe first part\n\n### 1a. Below it\n\nstill the first\n'.length ? `the section read ${x.tokens} characters` : !m.missing.some(s => /no heading or line "## 9\."[^\n]*counted as nothing/.test(s)) ? 'the missing heading was not reported' : ''
})
reads('…and a check read loads in turn what its paths: name (the plan\'s layer J)', () => {
  const m = rRun({ jobs: [{ job: 'b', opens: ['HANDOFF.md'] }] }), c = m.jobs[0].check.map(x => x.f)
  return c.includes('.claude/rules/area-b.md') ? '' : `check loaded ${c.join(', ')}`
})
reads('follow stops on a cycle', () => READS.follow(['x'], [{ f: 'p', globs: ['x', 'q'] }, { f: 'q', globs: ['p'] }], []).map(x => x.f).join() === 'p,q' ? '' : 'it did not stop once each had loaded')

/* WALK PICTURES STAY OUT OF THE PROJECT (his D3374, [WALK-PICS-TO-D], 7 Dec 26): a picture forced in after the change
   fails; one from a commit made before it (no rule in that commit's .gitignore), the drawing check's records, a picture
   taken out again and one saved beside the evidence sheet all pass. */
const PIC_RULE = '# walk pictures\nraptor-port/docs/img/handpass/**/*.png\n!raptor-port/docs/img/handpass/**/drawcheck/**\n'
const walkPic = (c, path, { rule = true, force = true, commit = true } = {}) => {
  if (rule) c.write('.gitignore', PIC_RULE)
  c.write(path, 'not really a picture')
  c.git('add', '-A'); if (force) c.git('add', '-f', '--', path)
  if (commit) c.git('commit', '-q', '-m', 'a walk')
}
const SAID = 'walk picture(s) saved into the project'
scenario('a walk picture forced into the project after the change', true, c => walkPic(c, 'raptor-port/docs/img/handpass/2026-12-07-x/s1.png'), { mustSay: SAID })
scenario('a walk picture forced in and only staged', true, c => walkPic(c, 'raptor-port/docs/img/handpass/2026-12-07-x/s1.PNG', { commit: false }), { mustSay: SAID })
scenario('a walk picture saved by a commit from before the change', false, c => walkPic(c, 'raptor-port/docs/img/handpass/2026-12-01-x/s1.png', { rule: false }))
scenario('a walk picture left to the ignore rule (git add -A skips it)', false, c => walkPic(c, 'raptor-port/docs/img/handpass/2026-12-07-x/s1.png', { force: false }))
scenario("the drawing check's record picture", false, c => walkPic(c, 'raptor-port/docs/img/handpass/drawcheck/slug/a.png'))
scenario('a picture kept beside the evidence sheet', false, c => walkPic(c, 'raptor-port/docs/handpass/kept/2026-12-07-x/s1.png'))
/* the readers' cases (Astra and Opus, 7 Dec 26): a picture taken out again is still in the history; a re-drawn old one is
   new content; a merge counts only what matches none of its parents */
scenario('a walk picture forced in, then taken out with rm --cached (its bytes are still in the history)', true, c => { walkPic(c, 'raptor-port/docs/img/handpass/2026-12-07-x/s1.png'); c.git('rm', '-q', '--cached', '--', 'raptor-port/docs/img/handpass/2026-12-07-x/s1.png'); c.git('commit', '-q', '-m', 'taken out') }, { mustSay: SAID })
const OLD_PIC = 'raptor-port/docs/img/handpass/2026-10-01-old/s1.png'
scenario('an old walk picture re-drawn after the change', true, c => { walkPic(c, OLD_PIC, { rule: false }); c.write('.gitignore', PIC_RULE); c.commit('the rule'); c.write(OLD_PIC, 'drawn again'); c.git('add', '-A'); c.git('commit', '-q', '-m', 're-drawn') }, { mustSay: SAID })
const olderBranch = c => { c.git('switch', '-q', '-c', 'older'); walkPic(c, 'raptor-port/docs/img/handpass/2026-12-01-older/s1.png', { rule: false }); c.git('switch', '-q', 'main'); c.write('.gitignore', PIC_RULE); c.commit('the rule') }
scenario("an older branch's walk pictures brought in by a merge", false, c => { olderBranch(c); c.git('merge', '-q', '--no-edit', 'older') })
scenario("the same merge, staged and not yet committed", false, c => { olderBranch(c); c.git('merge', '-q', '--no-commit', '--no-ff', 'older') })
/* the second round (Fable's read, the two re-reads): a committer time decides a branch that never brought main in; the
   base's own bytes are not new; the marker line cannot be tidied away */
const at = (when, fn) => { process.env.GIT_COMMITTER_DATE = when; try { fn() } finally { delete process.env.GIT_COMMITTER_DATE } }
const tipOf = c => c.git('rev-parse', 'HEAD').trim()
const ciShape = (c, pictureWhen) => {
  c.git('switch', '-q', '-c', 'older')
  c.git('switch', '-q', 'main'); at('2026-12-07T10:00:00', () => { c.write('.gitignore', PIC_RULE); c.commit('the rule') }); c.mainTip = tipOf(c)
  c.git('switch', '-q', 'older'); at(pictureWhen, () => walkPic(c, 'raptor-port/docs/img/handpass/2026-12-09-older/s1.png', { rule: false }))
  c.git('switch', '-q', 'main'); at('2026-12-10T10:00:00', () => c.git('merge', '-q', '--no-ff', '--no-edit', 'older'))
}
scenario('a branch that never brought main in walks after the rule (GitHub\'s merge run)', true, c => ciShape(c, '2026-12-09T10:00:00'), { mustSay: SAID, base: c => c.mainTip })
scenario('the same branch, its walk made before the rule', false, c => ciShape(c, '2026-12-06T10:00:00'), { base: c => c.mainTip })
const oldOnMain = c => { walkPic(c, OLD_PIC, { rule: false }); c.write('.gitignore', PIC_RULE); c.commit('the rule'); c.mainTip = tipOf(c) }
scenario('an old walk picture moved to another folder (no new bytes)', false, c => { oldOnMain(c); const to = 'raptor-port/docs/img/handpass/2026-10-01-moved/s1.png'; c.git('rm', '-q', '--', OLD_PIC); c.write(to, 'not really a picture'); c.git('add', '-f', '--', to); c.git('commit', '-q', '-m', 'moved') }, { base: c => c.mainTip })
scenario('the walk-pictures line tidied out of .gitignore', true, c => { oldOnMain(c); c.write('.gitignore', '# walk pictures\n'); c.commit('tidy') }, { mustSay: 'left .gitignore', base: c => c.mainTip })
/* the third round (Astra): a git read that fails stops the check; bytes the base's history holds are not new */
const NOT_FINISH = 'the walk-picture check could not finish'
scenario("the rule's history unreadable (a branch that never brought main in)", true, c => ciShape(c, '2026-12-09T10:00:00'), { mustSay: NOT_FINISH, base: c => c.mainTip, env: { DOCSGUARD_FAIL_GIT: 'log --first-parent' } })
scenario('the staged .gitignore unreadable', true, c => walkPic(c, 'raptor-port/docs/img/handpass/2026-12-07-x/s1.png', { commit: false }), { mustSay: NOT_FINISH, env: { DOCSGUARD_FAIL_GIT: 'ls-files --stage' } })
const deletedOnMain = c => { oldOnMain(c); c.git('rm', '-q', '--', OLD_PIC); c.git('commit', '-q', '-m', 'deleted'); c.mainTip = tipOf(c) }
scenario('an old walk picture deleted on main, then put back unchanged', false, c => { deletedOnMain(c); c.write(OLD_PIC, 'not really a picture'); c.git('add', '-f', '--', OLD_PIC); c.git('commit', '-q', '-m', 'put back') }, { base: c => c.mainTip })
scenario('the same picture put back changed', true, c => { deletedOnMain(c); c.write(OLD_PIC, 'drawn again'); c.git('add', '-f', '--', OLD_PIC); c.git('commit', '-q', '-m', 'put back') }, { mustSay: SAID, base: c => c.mainTip })
/* the third round (Opus): the turn-end check, run before a push on a branch that never brought main in, reads the rule's
   time from main too; a .gitignore left in a merge conflict is named, not "run again" */
const ciLocal = c => {
  c.git('switch', '-q', '-c', 'older'); c.git('switch', '-q', 'main')
  at('2026-12-07T10:00:00', () => { c.write('.gitignore', PIC_RULE); c.commit('the rule') })
  c.git('switch', '-q', 'older'); at('2026-12-09T10:00:00', () => walkPic(c, 'raptor-port/docs/img/handpass/2026-12-09-older/s1.png', { rule: false }))
}
scenario("the same branch checked before its push (no base given: its fork point has no rule)", true, ciLocal, { mustSay: SAID, base: '' })
scenario('a .gitignore left in a merge conflict', true, c => {
  c.git('switch', '-q', '-c', 'older'); c.write('.gitignore', 'dist-older/\n'); c.commit('older ignores')
  c.git('switch', '-q', 'main'); c.write('.gitignore', PIC_RULE); c.commit('the rule')
  c.git('switch', '-q', 'older'); runCase('git', ['merge', '--no-edit', 'main'], { cwd: c.dir })
}, { mustSay: 'merge conflict' })
scenario('a new picture forced in while making a merge', true, c => { olderBranch(c); c.git('merge', '-q', '--no-commit', '--no-ff', 'older'); c.write('raptor-port/docs/img/handpass/2026-12-07-x/m.png', 'new'); c.git('add', '-f', '--', 'raptor-port/docs/img/handpass/2026-12-07-x/m.png'); c.git('commit', '-q', '--no-edit') }, { mustSay: SAID })

/* EVERY APP FILE ON THE FILE MAP (chat 334, 10 Dec 26 — 27 files under raptor-port/src were found named nowhere in
   docs/file-map.md; reworked by chat 335 after Astra's and a fresh Opus's reads). A code file that is not a test has a
   row: only the table rows under "## File map" count, each path read from its own table's folder (the folder its
   "### `raptor-port/src/<folder>/`" heading names; `../` leaves it; a `src/…` path is read from raptor-port/), a bare
   name only in its own folder (or the folder its row's first cell names), a pattern only with a folder and a * in its
   last part only. A file listed under "## Rows owed" waits for its row — a list that may only shrink. The fixture's map
   (makeRepo) has an empty "## Rows owed" and one table, `raptor-port/src/`, ending the file, so a row added at the end
   is read from raptor-port/src/. */
const MAPF = 'raptor-port/docs/file-map.md'
const mapRowFor = name => c => c.edit(MAPF, t => t + '| `' + name + '` | what it does |\n')
const mapTable = (folder, ...rows) => c => c.edit(MAPF, t => t + '\n### `' + folder + '` — a table\n| file | what it does |\n|---|---|\n' + rows.map(r => '| ' + r + ' | what it does |\n').join(''))
const owe = (...paths) => c => c.edit(MAPF, t => t.replace('## Rows owed\n', '## Rows owed\n' + paths.map(p => '- `' + p + '`\n').join('')))
scenario('file map: a new code file named nowhere in it', true, c => c.write('raptor-port/src/ui/newthing.ts', 'export const n = 1\n'), { mustSay: 'raptor-port/src/ui/newthing.ts' })
scenario('file map: …a committed .tsx, .css and .d.ts, each named', true, c => { for (const f of ['ui/Panel.tsx', 'ui/panel.css', 'types.d.ts']) c.write('raptor-port/src/' + f, '\n'); c.commit('three files') }, { mustSay: '3 code file(s)', base: 'HEAD' })
scenario('file map: a new code file with its row', false, c => { c.write('raptor-port/src/ui/newthing.ts', 'export const n = 1\n'); mapRowFor('ui/newthing.ts')(c) })
scenario('file map: …in its own folder\'s table', false, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); mapTable('raptor-port/src/ui/', '`newthing.ts`')(c) })
scenario('file map: …or named inside its folder\'s row', false, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); c.edit(MAPF, t => t + '| `ui/` | the screens: `newthing.ts` and the rest |\n') })
scenario('file map: …or reached by ../ from another folder\'s table', false, c => { c.write('raptor-port/src/command/newthing.ts', '\n'); mapTable('raptor-port/src/engine/', '`../command/newthing.ts`')(c) })
scenario('file map: a bare name in a table of another folder does not count', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); mapRowFor('newthing.ts')(c) }, { mustSay: 'raptor-port/src/ui/newthing.ts' })
scenario('file map: …nor a path read from the wrong folder', true, c => { c.write('raptor-port/src/storage/newthing.ts', '\n'); mapTable('raptor-port/src/state/', '`storage/newthing.ts`')(c) }, { mustSay: 'raptor-port/src/storage/newthing.ts' })
scenario('file map: a file of the same name in another folder does not count (Astra and Opus A1)', true, c => { c.write('raptor-port/src/engine/world.ts', '\n'); c.write('raptor-port/src/test-support/world.ts', '\n'); mapRowFor('test-support/world.ts')(c) }, { mustSay: 'raptor-port/src/engine/world.ts' })
scenario('file map: a name in a dated note above the tables does not count (A1)', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); c.edit(MAPF, t => t.replace('# The file map\n', '# The file map\n\n10 Dec 26: added `ui/newthing.ts` and `raptor-port/src/ui/newthing.ts`.\n')) }, { mustSay: 'raptor-port/src/ui/newthing.ts' })
scenario('file map: a name in prose under a table does not count', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); c.edit(MAPF, t => t + '\nAlso `ui/newthing.ts`, written beside the table.\n') }, { mustSay: 'raptor-port/src/ui/newthing.ts' })
scenario('file map: a test file needs no row', false, c => { c.write('raptor-port/src/ui/newthing.test.ts', "it('x', () => {})\n"); c.write('raptor-port/src/ui/Panel.spec.tsx', '\n') })
scenario('file map: …nor a test helper named .test. inside (A5)', false, c => { c.write('raptor-port/src/ui/newthing.test.helpers.ts', '\n'); c.write('raptor-port/src/ui/x.spec.kit.tsx', '\n') })
scenario('file map: a pattern with a folder covers its files', false, c => { c.write('raptor-port/src/ui/scheduler/30-new.css', '\n'); mapRowFor('ui/scheduler/*.css')(c) })
scenario('file map: …but not a file in another folder', true, c => { c.write('raptor-port/src/ui/other/30-new.css', '\n'); mapRowFor('ui/scheduler/*.css')(c) }, { mustSay: 'raptor-port/src/ui/other/30-new.css' })
scenario('file map: …nor one in a deeper folder of the same name (A2)', true, c => { c.write('raptor-port/src/ui/scheduler/30-new.css', '\n'); mapRowFor('scheduler/*.css')(c) }, { mustSay: 'raptor-port/src/ui/scheduler/30-new.css' })
scenario('file map: a ../ pattern covers its folder (Astra A3)', false, c => { c.write('raptor-port/src/command/newthing.ts', '\n'); mapTable('raptor-port/src/engine/', '`../command/*.ts`')(c) })
scenario('file map: a pattern in a dated note covers nothing (A2)', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); c.edit(MAPF, t => t.replace('# The file map\n', '# The file map\n\n10 Dec 26: React Doctor ran over `ui/*.ts`.\n')) }, { mustSay: 'raptor-port/src/ui/newthing.ts' })
scenario('file map: a pattern with no folder covers nothing, not even a file in the table\'s own folder (Astra\'s re-read 4)', true, c => { c.write('raptor-port/src/newthing.ts', '\n'); mapRowFor('*.ts')(c) }, { mustSay: 'raptor-port/src/newthing.ts' })
scenario('file map: a * in a folder part is no pattern, even one ../ would fold away (Astra\'s re-read 3)', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); mapRowFor('ui/*/../*.ts')(c) }, { mustSay: 'raptor-port/src/ui/newthing.ts' })
scenario('file map: a row\'s folder written from src/ names its files (Astra\'s re-read 1)', false, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); c.edit(MAPF, t => t + '| `src/ui/` | the screens: `newthing.ts` |\n') })
scenario('file map: …or written from raptor-port/', false, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); c.edit(MAPF, t => t + '| `raptor-port/src/ui/` | the screens: `newthing.ts` |\n') })
scenario('file map: a name with a space in it is read whole (Astra\'s re-read 2)', false, c => { c.write('raptor-port/src/ui/new thing.ts', '\n'); mapRowFor('ui/new thing.ts')(c) })
scenario('file map: …and without its row fails', true, c => c.write('raptor-port/src/ui/new thing.ts', '\n'), { mustSay: 'raptor-port/src/ui/new thing.ts' })
scenario('file map: the "## Rows owed" heading may not leave once the base has it', true, c => c.edit(MAPF, t => t.replace('## Rows owed\n', '')), { mustSay: 'lost its "## Rows owed" heading' })
scenario('file map: a name inside a longer name does not count', true, c => { c.write('raptor-port/src/command/fake.ts', '\n'); mapRowFor('command/_fake.ts')(c) }, { mustSay: 'raptor-port/src/command/fake.ts' })
scenario('file map: …nor a name that runs on into a longer one', true, c => { c.write('raptor-port/src/ui/lift.ts', '\n'); mapRowFor('ui/lift.tsx')(c) }, { mustSay: 'raptor-port/src/ui/lift.ts' })
scenario('file map: …nor one with a second ending (Astra A1: newthing.ts.ts)', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); mapRowFor('ui/newthing.ts.ts')(c) }, { mustSay: 'raptor-port/src/ui/newthing.ts' })
scenario('file map: a name outside plain letters is still read (A4), untracked', true, c => c.write('raptor-port/src/ui/café.ts', '\n'), { mustSay: 'raptor-port/src/ui/café.ts' })
scenario('file map: …and committed', true, c => { c.write('raptor-port/src/ui/café.ts', '\n'); c.commit('a name with an accent') }, { mustSay: 'raptor-port/src/ui/café.ts' })
scenario('file map: …and with its row, passes', false, c => { c.write('raptor-port/src/ui/café.ts', '\n'); mapRowFor('ui/café.ts')(c) })
scenario('file map: a file gone from the disk needs no row, the other still checked (A6)', false, c => { c.write('raptor-port/src/ui/two.ts', '\n'); mapRowFor('ui/two.ts')(c); c.commit('a second file'); rmSync(join(c.dir, 'raptor-port/src/app.ts')); c.edit(MAPF, t => t.replace('| `app.ts` | the app |\n', '')) })
scenario('file map: …while a file still there without its row fails', true, c => { c.write('raptor-port/src/ui/two.ts', '\n'); c.commit('a second file'); rmSync(join(c.dir, 'raptor-port/src/app.ts')); c.edit(MAPF, t => t.replace('| `app.ts` | the app |\n', '')) }, { mustSay: 'raptor-port/src/ui/two.ts' })
scenario('file map: the map itself gone', true, c => c.git('rm', '-q', MAPF), { mustSay: 'raptor-port/docs/file-map.md is gone' })
scenario('file map: the map without its "## File map" heading', true, c => c.edit(MAPF, t => t.replace('## File map\n', '')), { mustSay: 'has no "## File map" heading' })
scenario('file map: a file owed its row, owed at the base, passes', false, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); owe('raptor-port/src/ui/newthing.ts')(c); c.commit('owed') }, { base: 'HEAD' })
scenario('file map: a file newly added to the rows owed fails — the list only shrinks', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); owe('raptor-port/src/ui/newthing.ts')(c) }, { mustSay: 'only shrinks' })
scenario('file map: …unless the base had no list at all', false, c => { c.edit(MAPF, t => t.replace('## Rows owed\n', '')); c.commit('no list'); c.write('raptor-port/src/ui/newthing.ts', '\n'); c.edit(MAPF, t => t.replace('## File map\n', '## Rows owed\n- `raptor-port/src/ui/newthing.ts`\n\n## File map\n')) }, { base: 'HEAD' })
scenario('file map: a file owed that now has its row must leave the list', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); owe('raptor-port/src/ui/newthing.ts')(c); c.commit('owed'); mapRowFor('ui/newthing.ts')(c) }, { mustSay: 'has its row now', base: 'HEAD' })
scenario('file map: a file owed that is gone must leave the list', true, c => { c.write('raptor-port/src/ui/newthing.ts', '\n'); owe('raptor-port/src/ui/newthing.ts')(c); c.commit('owed'); c.git('rm', '-q', 'raptor-port/src/ui/newthing.ts') }, { mustSay: 'is gone', base: 'HEAD' })

/* THE GUIDE OPENED WHEN NEEDED, AND HOW FULL IT AND THE PAGE MAY GET (his D4500, D4502, 23 and 24 Dec 26): the general page under its real
   name beside the guide, as in the project — the gate and the recorder, end to end. The readings themselves are tested in
   docsize-sections.test.mjs. */
const HWW = '.claude/rules/decisions/how-we-work.md', HWW_FULL = '.claude/decisions-full/how-we-work.md', WHEN = 'raptor-port/docs/how-we-work-when-needed.md'
const guideRow = (d, w, mark = '') => fullRow(d, w, 'this file').replace('**Rule', mark + '**Rule')
/* the figures of the page and the guide's sections, the test's own */
const ROOM = 'raptor-port/docs/how-we-work-room.md'
const roomRow = (c, page, { held = [], other = 2000, tidied = '22 Sep 26 — the first figures' } = {}) => c.write(ROOM, ['# Room', '', '| What | Bytes |', '|---|---|', `| The page | ${page} |`, ...held.map(([k, n]) => `| Held: ${k} | ${n} |`), `| Any other section | ${other} |`, '', `**Last tidied:** ${tidied}`, ''].join('\n'))
const withWhen = c => {
  c.write(HWW, ['<!-- shape: page -->', '', '# How we work', '', '- Rule seventy holds in every chat, whatever the job [D70].', '', '## Open its section first', '', '- An unattended run, or any he leaves → §Overnight runs. He selects its jobs [D71].', '', '## Long runs', '', 'More: §Overnight runs.', ''].join('\n'))
  c.write(HWW_FULL, FULL0.replace('general', 'how we work').replace(/^\| D[12] .*\n/gm, '').trimEnd() + '\n' + guideRow('D72', 'ab') + '\n' + guideRow('D71', 'aa', '**— NARROWED 22 Sep 26 BY D72: less.** ') + '\n' + guideRow('D70', 'z') + '\n')
  c.write(WHEN, ['# The rulings read when needed', '', 'Moved whole from the page.', '', '## Overnight runs', '', '- He selects the jobs of the night, fewer of them since [D71, D72].', '- The selection of the night, as first ruled [D71].', ''].join('\n'))
  c.edit('DECISIONS.md', t => t.replace('| Archive |', mapRow('How we work', HWW, 'D72, D71, D70') + '\n| Archive |'))
  c.edit(HWW, t => t.replace('its jobs [D71]', 'its jobs, fewer since [D71, D72]'))
  roomRow(c, 5000); c.commit('the general page and its guide')
}
/* a new ruling recorded, its row in place and the map level */
const rule73 = (c, mark71 = '', says = 'ac') => { c.edit(HWW_FULL, t => topOf(t, guideRow('D73', says)).replace('BY D72: less.** ', 'BY D72: less.** ' + mark71)); setMap(c, HWW, 'D73, D72, D71, D70') }
const inGuide = (c, line) => c.edit(WHEN, t => t + line + '\n'), RULE73 = '- A run he leaves ends with one report in the morning [D73].'
const guided = (name, expectFail, mutate, mustSay, more = {}) => scenario(name, expectFail, c => { withWhen(c); mutate(c) }, { base: 'HEAD', mustSay, ...more })
guided('the general page beside its guide, its figures unchanged, the guide owing one old change mark: let be (D4500, D4502)', false, () => {})
guided('a new general ruling stated only in a section of the guide the page points to: no page line owed (D4500)', false, c => { rule73(c); inGuide(c, RULE73) })
guided('…stated only in a section no line of the page points to', true, c => { rule73(c); inGuide(c, '\n## Lost runs\n\n' + RULE73) }, 'which no chat is told to open')
guided('…stated only in the guide\'s head', true, c => { rule73(c); c.edit(WHEN, t => t.replace('Moved whole from the page.', RULE73.slice(2))) }, 'D73 is a live ruling of ' + HWW)
guided('a second line of the guide leaving off the same change is new, and fails', true, c => inGuide(c, '- And the night is selected again here, as first ruled [D71].'), `${WHEN} line 9 states D71 but does not cite D72`)
guided('a guide line left behind by a new ruling that changes it fails', true, c => { rule73(c, '**— NARROWED 23 Sep 26 BY D73: less.** '); inGuide(c, RULE73) }, `${WHEN} line 7 states D71 but does not cite D73`)
const TIDIED = { tidied: '24 Sep 26 — two repeats joined; compared by a fresh Opus' }
guided('the page\'s figure raised, nothing said to be tidied (D4502)', true, c => { roomRow(c, 5100) }, 'raises what the page may fill from 5,000 to 5,100, but its "Last tidied" line is the one it had')
guided('…raised in a change that says what was tidied: allowed, and said loudly', false, c => { roomRow(c, 5100, TIDIED) }, '*** RAISED — raptor-port/docs/how-we-work-room.md: what the page may fill from 5,000 to 5,100')
guided('…raised in one commit with app code (the fresh read\'s 5)', true, c => { roomRow(c, 5100, TIDIED); c.edit('raptor-port/src/app.ts', x => x + 'export const b = 2\n'); c.commit('sneak') }, 'touches raptor-port/src', { base: c => c.git('rev-parse', 'HEAD~1').trim() })
guided('a section too full for its figure (D4502)', true, c => { roomRow(c, 5000, { other: 100 }) }, '§Overnight runs of raptor-port/docs/how-we-work-when-needed.md is ')
guided('the page filled into the room held for another job (D4502)', true, c => { roomRow(c, 5000, { held: [['job one', 4900]] }) }, 'less 4,900 held for job one')
guided('the figures\' file gone', true, c => { c.git('rm', '-q', ROOM) }, 'how-we-work-room.md could not be read')
/* nothing to measure from: one branch, no main, no base given (the fresh read's 5) */
const noMain = c => c.git('branch', '-m', 'alone')
guided('…with no base given and no main here, it says the figures were not compared', false, noMain, 'was not compared with', { base: '' })
guided('…and fails where GitHub runs it', true, noMain, 'was not compared with', { base: '', env: { DOCSGUARD_STRICT: '1' } })
guided('the line saying when to open a section gone from the list, its bare name left on the page (the fresh read\'s 1)', true, c => { c.edit(HWW, t => t.replace(/^- An unattended run.*\n/m, '- He selects the jobs of a night, fewer since [D71, D72].\n')) }, '§Overnight runs of raptor-port/docs/how-we-work-when-needed.md has no line on how-we-work.md pointing to it')
guided('a rule taken off the page, only named in a line the guide already had: said, not failed (the fresh read\'s 2)', false, c => { inGuide(c, '- The kit is unpacked at night, as any job is [D70, D72].'); c.commit('a passing mention'); c.edit(HWW, t => t.replace(/^- Rule seventy.*\n/m, '')) }, '1 ruling left how-we-work.md')
guided('a new ruling moved to the guide, its row still naming the page as its home: told to change the home', true, c => { c.edit(HWW_FULL, t => topOf(t, fullRow('D73', 'ac', '`' + HWW + '`'))); setMap(c, HWW, 'D73, D72, D71, D70'); inGuide(c, RULE73); c.edit(HWW, t => t + '\n') }, `it is in ${WHEN} — name that file as its home instead`)
guided('the page\'s figure lowered: always free', false, c => { roomRow(c, 4000) })
guided('the general page too full: make the room first, never ask him (D4502)', true, c => { roomRow(c, 200) }, 'over the 200 it may fill now: make room first, before this change goes live')
guided('…on a code change too: a full page is never put off', true, c => { roomRow(c, 200); c.edit('raptor-port/src/app.ts', x => x + 'export const b = 2\n') }, 'over the 200 it may fill now')
/* main moves its limit while a branch is open, and is then brought in: measured from the fork point, still being merged */
const mainMoves = (c, to, resolve = () => {}) => {
  c.git('switch', '-q', '-c', 'feature'); c.edit('docs/home.md', t => t + 'a line of the branch\n'); c.commit('the branch')
  c.git('switch', '-q', 'main'); roomRow(c, to, TIDIED); c.commit('main moves the figure')
  c.git('switch', '-q', 'feature'); c.git('merge', '-q', '--no-ff', '--no-commit', 'main'); resolve(c)
}
const atFork = { base: c => c.git('merge-base', 'HEAD', 'main').trim() }
guided('main\'s own raise while main is brought in: not this branch\'s (D4502)', false, c => mainMoves(c, 5100), undefined, atFork)
guided('…a raise past main\'s in that merge, nothing more tidied', true, c => mainMoves(c, 5100, () => roomRow(c, 5200, TIDIED)), 'raises what the page may fill from 5,100 to 5,200', atFork)
guided('…main having lowered it, the branch\'s old higher figure kept in that merge', true, c => mainMoves(c, 4000, () => roomRow(c, 5000, TIDIED)), 'raises what the page may fill from 4,000 to 5,000', atFork)
/* two jobs each take their own held row out, one on main beside app code: the join, with both rows rightly gone, holds a
   figure that is neither side's. It once failed as "a ceiling moved with code", and no later commit cleared it (the last
   fresh read, 24 Dec 26). What a join raises is judged beside main's figures instead. */
const bothTook = (c, tidied) => {
  const one = ['job one', 300], two = ['job two', 200], took = d => ({ tidied: `24 Sep 26 — ${d}'s lines brought in` })
  roomRow(c, 5000, { held: [one, two] }); c.commit('room held for two jobs')
  c.git('switch', '-q', '-c', 'feature'); roomRow(c, 5000, { held: [two], ...took('job one') }); c.commit('job one takes its room')
  c.git('switch', '-q', 'main'); roomRow(c, 5000, { held: [one], ...took('job two') }); c.edit('raptor-port/src/app.ts', x => x + 'export const b = 2\n'); c.commit('job two is live')
  c.git('switch', '-q', 'feature'); try { c.git('merge', '-q', '--no-ff', '--no-commit', 'main') } catch { /* the figures clash, settled next */ }
  roomRow(c, 5000, tidied ? took('job one') : { tidied: "24 Sep 26 — job two's lines brought in" }); c.commit('main joined')
}
guided('two jobs\' held rows both gone in a join that brings app code: right, and let be (D4502)', false, c => bothTook(c, true), undefined, atFork)
guided('…the same join with main\'s "Last tidied" line left as it was', true, c => bothTook(c, false), 'raises what the page may fill from 4,700 to 5,000', atFork)
mover('the recorder takes a general ruling stated only in the guide, its section pointed to; the guide\'s old debt is not printed (D4500)', true, { prep: c => { withWhen(c); rule73(c); inGuide(c, RULE73) }, args: ['--rulings'], check: (c, r) => /STATE ON THE PAGES/.test(r.stdout) ? 'an edit was still owed' : '' })
mover('…and one stated nowhere is owed, the guide named beside the page', false, { prep: c => { withWhen(c); rule73(c) }, args: ['--rulings'], check: (c, r) => !/D73 \("Rule ac\."\): no line of .*how-we-work\.md states it.* state it in the section of raptor-port\/docs\/how-we-work-when-needed\.md opened then/.test(r.stdout) ? 'the edit owed did not name the guide' : /states D71/.test(r.stdout) ? 'the guide\'s old debt was printed' : '' })
mover('…a new debt of the guide is printed as the gate reads it', false, { prep: c => { withWhen(c); inGuide(c, '- And the night is selected again here, as first ruled [D71].') }, args: ['--rulings'], check: (c, r) => /how-we-work-when-needed\.md line 9 \(## Overnight runs\) states D71: cite D72/.test(r.stdout) ? '' : 'the edit owed was not printed' })

/* THE STOP HOOK (A8) — needs bash; skipped, and said so, where there is none. */
const HOOK = join(HERE, '..', '..', '.claude', 'hooks', 'backlog-guard.sh')
const bash = spawnSync('bash', ['--version'], { encoding: 'utf8' }).status === 0
function hook(name, expect, { prep, input }) {
  if (!take()) return
  if (!bash) { result(`SKIP  hook: ${name} — no bash here`); return }
  const ctx = makeRepo()
  try {
    if (prep) prep(ctx)
    const r = runCase('bash', [HOOK], { input, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: ctx.dir } })
    const ok = r.status === expect
    if (!ok) failed++
    result(`${ok ? 'PASS' : 'MISS'}  hook: ${name} — expected exit ${expect}, got ${r.status}`)
    if (!ok) console.log((r.stdout + r.stderr).split('\n').map(l => '      ' + l).join('\n'))
  } finally { rmSync(ctx.dir, { recursive: true, force: true }) }
}
const loseBravo = c => c.edit('OUTSTANDING.md', t => cut(t, 'BRAVO')[0])
hook('clean', 0, { input: '{}' })
hook('a lost record hands the turn back', 2, { prep: loseBravo, input: '{"stop_hook_active":false}' })
hook('already holding the turn, with odd JSON spacing, lets go', 0, { prep: loseBravo, input: '{\n  "stop_hook_active" :\n  true\n}' })
hook('over a line ceiling never blocks a turn', 0, { prep: c => c.edit('DECISIONS.md', t => t + 'x\n'.repeat(200)), input: '{}' })
const fullGuide = c => { withWhen(c); roomRow(c, 200) }
hook('the general page too full hands the turn back (D4502)', 2, { prep: fullGuide, input: '{}' })
hook('…and lets go when it already held the turn', 0, { prep: fullGuide, input: '{"stop_hook_active":true}' })
hook('no gate script in the project', 0, { prep: c => rmSync(join(c.dir, 'raptor-port/scripts/docsize.mjs')), input: '{}' })
hook('a misfiled document hands the turn back (D140)', 2, { prep: c => c.write('PLAN.md', '# a plan left at the root\n'), input: '{}' })

if (worker) {
  process.exitCode = failed ? 1 : 0
  process.send({ total, ran, failed })
} else {
  console.log(closing(failed))
  process.exit(failed ? 1 : 0)
}
