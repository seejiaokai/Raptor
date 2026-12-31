// THE STRICTNESS PROOF (the bug-check order's "break test", docs/bug-check-order.md §8.4): break ONE rule at a time,
// run the tests that should catch it, put the line back. A break that leaves its tests green is a rule with no test,
// by proof — write the test, then run that break again.
//
//   cd raptor-port && node scripts/handpass/breaks.mjs scripts/handpass/breaks/<list>.json [n,n,…] [--json <file>] [--machine <k>]
//
// A list is an array of { n, name, file, find, put, tests }: `find` must occur EXACTLY ONCE in `file` (else the break
// is SKIPPED and said so — a list goes stale as the code moves), `put` replaces it, `tests` are the vitest files run.
// A file stored with Windows line endings (src/leavewar/state/store.ts) needs "\r\n" in a `find` that spans lines.
// The optional numbers run only those. Each list kept beside this file is the proof of one change.
// `--json <file>` also writes every result, with its machine and seconds, for GitHub's break job
// (.github/workflows/breaks.yml, [CHECKS-ON-GITHUB] stage 1, his D3500); `--machine <k>` names the machine in it.
//
// FIRST, THE GUARD TESTS UNBROKEN (12 Dec 26, the plan's Revision 1, A-H3 / O-M2): every test file the chosen breaks
// name is run once with nothing broken. If any fails there, a failure under a break proves nothing — so every break
// is ERROR ("the guard tests fail unbroken") and none is run.
// A CATCH IS READ FROM VITEST'S OWN REPORT, never from its printed tally (scripts/ci/breaks-plan.mjs verdictOf, the
// same judge on his PC and on GitHub): CAUGHT only when the run finished, every named file ran and loaded, and at
// least one test failed. A run cut by the time limit, a file that did not load, or no report is ERROR.
//
// IT REWRITES SOURCE FILES WHILE IT RUNS — touch nothing under src, build nothing and run no browser test meanwhile;
// when it prints DONE every file is back as it was (`git status` must show nothing it touched).
// What it cannot break: a rule only a real browser can see (jsdom lays nothing out) — prove those by running the
// browser test once on the broken build.
import { readFileSync, writeFileSync, rmSync, existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, isAbsolute, join, relative, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { askHere } from '../pc-places.mjs'
import { stopIfNotRun, waitLimit } from '../pc-door.mjs'
import { checkList, parseOnly, verdictOf, passedNames, hitsOf, checkJsonOut, UNBROKEN_MINUTES } from '../ci/breaks-plan.mjs'

// A WRITE THAT FAILS IS TRIED AGAIN. On Windows a file another program has just touched (a virus scanner, an editor's
// watcher) can refuse an open for a moment — "UNKNOWN: unknown error, open". On 8 Oct 26 that struck the write that
// puts a broken line BACK: the run died and left the break in the source. So every write here waits and retries, and
// the put-back never gives up quietly — if it cannot be written the run stops with the file's name, to be restored by hand.
function put(file, text) {
  let last
  for (let i = 0; i < 12; i++) {
    try { writeFileSync(file, text); return } catch (e) { last = e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250) }
  }
  throw new Error(`could not write ${file} after 12 tries — CHECK IT IS NOT LEFT BROKEN (git diff): ${last}`)
}

// the arguments: the list, then the numbers (optional), then --json <file> and --machine <k> anywhere after the list
const args = process.argv.slice(2)
const flag = name => {
  const i = args.indexOf(name)
  if (i < 0) return null
  const v = args[i + 1]
  if (!v || v.startsWith('--')) { console.error(`${name} needs a value`); process.exit(2) }
  args.splice(i, 2)
  return v
}
const jsonOut = flag('--json')
const machine = Number(flag('--machine') || 1)
const [listPath, numbersArg] = args
if (!listPath) { console.error('usage: node scripts/handpass/breaks.mjs <list.json> [n,n,…] [--json <file>] [--machine <k>]'); process.exit(2) }
if (jsonOut && !String(numbersArg ?? '').trim()) { console.error('REFUSED: --json needs the numbers to run (an empty list would prove nothing)'); process.exit(2) }

let list, numbers
try {
  list = checkList(JSON.parse(readFileSync(listPath, 'utf8')))
  numbers = parseOnly(numbersArg, list)
  if (jsonOut) checkJsonOut(jsonOut, list, listPath)
} catch (e) { console.error(`REFUSED: ${e.message}`); process.exit(2) }
const chosen = list.filter(m => numbers.includes(m.n))

// Several test files at once need the whole PC, and GitHub's break job runs such a list ([PC-DOOR], D4430). Asked here,
// before anything is broken: refused later, inside vitest, it read as "the guard tests fail unbroken".
if (process.env.CI === undefined && new Set(chosen.flatMap(m => m.tests)).size > 1) {
  // GitHub reads the list from the branch: one kept elsewhere has to be put in it first.
  const from = relative(process.cwd(), resolve(listPath)), outside = isAbsolute(from) || from.startsWith('..')
  const { asked } = askHere('break tests', { list: outside ? 'scripts/handpass/breaks/' + basename(listPath) : from.replaceAll('\\', '/'), copyTo: outside, only: numbersArg })
  if (!asked.run) { console.error(asked.text); process.exit(asked.code) }
}

/* ROOM FOR A LONG FAILURE (17 Oct 26, [OIL-CONFIRM-DAYGRID]): a test that renders the whole app prints the page with
   its failure — 3.2 MB for one broken line — and past the default 1 MB the run was killed and read as "did not
   finish" (exit null), a break caught at once looking like no proof at all. The report goes to a folder outside the
   project, so the run leaves nothing behind in it.
   EVERY RUN ITS OWN REPORT FILE, and vitest started directly by node, never through a shell (the code read, Astra 18
   and 19, 12 Dec 26): through a shell a run cut by its time limit could leave vitest running, and its report land on
   the NEXT break's run, crediting it with an earlier failure; a test file named with a space was split in two. */
const tmp = mkdtempSync(join(tmpdir(), 'breaks-'))
const VITEST = join(process.cwd(), 'node_modules', 'vitest', 'vitest.mjs')
let runs = 0
function vitest(files, limitMs) {
  const report = join(tmp, `report-${++runs}.json`)
  const t0 = Date.now()
  // It may wait for its place on his PC first: that is not the tests' own time, and its give-up must be heard.
  const r = spawnSync(process.execPath, [VITEST, 'run', ...files, '--reporter=dot', '--reporter=json', `--outputFile.json=${report}`],
    // marked: a break list's test file is never sent away as a slow one (pc-record.mjs, D4851)
    { encoding: 'utf8', env: { ...process.env, PC_BREAK_RUN: '1' }, timeout: limitMs + (process.env.CI === undefined ? waitLimit() : 0), maxBuffer: 256 * 1024 * 1024, killSignal: 'SIGKILL' })
  let parsed = null
  if (existsSync(report)) { try { parsed = JSON.parse(readFileSync(report, 'utf8')) } catch { parsed = null } }
  const timedOut = r.error?.code === 'ETIMEDOUT' || (r.status === null && !!r.signal)
  return {
    ended: r,
    run: { status: r.status, timedOut, error: r.error ? (r.error.code || r.error.message) : null, report: parsed },
    text: (r.stdout || '') + (r.stderr || ''),
    seconds: Math.round((Date.now() - t0) / 100) / 10,
  }
}

const t0 = Date.now()
const out = []
// the guard tests unbroken: every file the chosen breaks name (those that can be broken — a stale `find` is SKIPPED anyway)
const guardFiles = [...new Set(chosen.filter(m => hitsOf(m) === 1).flatMap(m => m.tests))]
let unbroken = { ok: true, seconds: 0, files: guardFiles.length }
// the tests that passed with nothing broken: only one of these failing under a break is a catch (Astra 13)
let passedUnbroken = new Set()
if (guardFiles.length) {
  console.log(`The guard tests unbroken first (${guardFiles.length} files)…`)
  const g = vitest(guardFiles, UNBROKEN_MINUTES * 60000)
  stopIfNotRun(g.ended)
  const v = verdictOf(g.run, guardFiles)
  passedUnbroken = passedNames(g.run.report)
  unbroken = { ok: v.verdict === 'NOT CAUGHT', seconds: g.seconds, files: guardFiles.length, detail: v.verdict === 'NOT CAUGHT' ? '' : `${v.verdict} — ${v.detail}${v.names.length ? `: ${v.names.join('; ')}` : ''}` }
  console.log(unbroken.ok ? `   all pass unbroken (${g.seconds} s)` : `   THEY FAIL UNBROKEN — ${unbroken.detail}`)
  if (!unbroken.ok) console.log(g.text.split('\n').slice(-25).join('\n'))
}

for (const m of chosen) {
  const hits = hitsOf(m)
  if (hits !== 1) {
    const detail = hits < 0 ? `the file to break is gone: ${m.file}` : `the line to break was found ${hits} times`
    out.push({ n: m.n, name: m.name, verdict: 'SKIPPED', detail, names: [], seconds: 0, machine })
    console.log(`${m.n}. SKIPPED (${hits < 0 ? 'file gone' : `${hits} hits`}) — ${m.name}`)
    continue
  }
  const before = readFileSync(m.file, 'utf8')
  if (!unbroken.ok) {
    out.push({ n: m.n, name: m.name, verdict: 'ERROR', detail: 'the guard tests fail unbroken, so a failure here would prove nothing', names: [], seconds: 0, machine })
    console.log(`${m.n}. ERROR — not run: the guard tests fail unbroken — ${m.name}`)
    continue
  }
  // the broken line is written INSIDE the put-back's protection: a write that fails part-way still restores the file
  // before the run stops (Astra 11)
  let g
  try {
    put(m.file, before.replace(m.find, () => m.put))
    g = vitest(m.tests, 240000)
  } finally {
    put(m.file, before)
  }
  stopIfNotRun(g.ended)
  const v = verdictOf(g.run, m.tests, passedUnbroken)
  out.push({ n: m.n, name: m.name, verdict: v.verdict, detail: v.detail, names: v.names, seconds: g.seconds, machine })
  console.log(`${m.n}. ${v.verdict} — ${v.detail} — ${m.name}`)
  for (const s of v.names) console.log(`      ${String(s).slice(0, 200)}`)
  if (v.verdict !== 'CAUGHT') console.log(g.text.split('\n').slice(-25).join('\n'))
}
rmSync(tmp, { recursive: true, force: true })

const seconds = Math.round((Date.now() - t0) / 1000)
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ machine, list: listPath, numbers, unbroken, results: out, seconds }, null, 1))
const bad = out.filter(o => o.verdict !== 'CAUGHT')
console.log(`\nDONE: ${out.length - bad.length} of ${out.length} caught in ${seconds} s` + (bad.length ? ` — NOT caught: ${bad.map(b => `${b.n} (${b.verdict})`).join(', ')}` : '') + (unbroken.ok ? '' : ' — THE GUARD TESTS FAIL UNBROKEN'))
// a run with any break not caught, or guard tests failing unbroken, ends red — on his PC as on GitHub (Astra 14)
process.exitCode = bad.length || !unbroken.ok ? 1 : 0
