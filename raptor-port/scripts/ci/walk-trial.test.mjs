/* The walk trial's own tests ([CHECKS-ON-GITHUB] stage 3, fix round 2 — Astra 5 and 20, and the fresh Opus read's
   tidiness note, of the code read of 12 Dec 26): the hand-start form takes only a walk script, a fresh pictures folder
   under docs/img/handpass/ and a port, and the app it walks must be this run's own build, served by its own server.
   Run: node --test scripts/ci/walk-trial.test.mjs (no browser, no server but its own — seconds). */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { checkInputs, waitServed, checkScripts, jobTimes, shown, readJobsFile } from './walk-trial.mjs'
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const GOOD = { script: 'scripts/handpass/tf-walk-c-g4.mjs', args: 'D', port: '4196', pictures: 'docs/img/handpass/2026-12-03-traffic-frozen/C/g4-D' }
const disk = (files = [GOOD.script], dirs = []) => ({ isFile: (p) => files.includes(p), exists: (p) => files.includes(p) || dirs.includes(p) })
const why = (t, d = disk()) => checkInputs(t, d).why.join(' | ')

// Only assignments before the script starts in its own step reach the shared walk driver.
function beforeWalk(step, command) {
  const workflow = readFileSync(new URL('../../../.github/workflows/walk-trial.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
  const body = workflow.split('      - name: ' + step + '\n')[1]?.split('\n      - ')[0] || ''
  assert.ok(body.includes(command), step)
  return body.slice(0, body.indexOf(command))
}

test('only the two walk commands load the desktop guard', () => {
  const workflow = readFileSync(new URL('../../../.github/workflows/walk-trial.yml', import.meta.url), 'utf8')
  assert.deepEqual(workflow.split(/\r?\n/).filter(line => line.includes('NODE_OPTIONS')).map(line => line.trim()), [
    'NODE_OPTIONS="--import file://$PWD/scripts/ci/desktop-only.mjs" node "$W_SCRIPT" $W_ARGS',
    '$env:NODE_OPTIONS = "--import $guard"; & node $env:W_SCRIPT @walkArgs',
  ])
  const setup = beforeWalk('Serve and walk', '& node $env:W_SCRIPT')
  assert.ok(setup.includes("$guard = ([uri](Join-Path (Get-Location) 'scripts/ci/desktop-only.mjs')).AbsoluteUri"))
})

test('a child in another folder inherits the walk guard', () => {
  const setup = beforeWalk('Walk', 'node "$W_SCRIPT"')
  const options = /NODE_OPTIONS="([^"]+)"/.exec(setup)[1]
  // Expand the job's $PWD as the URL path, including the drive on Windows.
  const cwd = new URL('../../', import.meta.url).pathname.slice(0, -1)
  const env = { ...process.env, NODE_OPTIONS: options.replace('$PWD', cwd) }
  const script = "const r = require('node:child_process').spawnSync(process.execPath, ['-e', '1'], { cwd: require('node:os').tmpdir() }); process.stderr.write(r.stderr); process.exitCode = r.status"
  const r = spawnSync(process.execPath, ['-e', script], { env, encoding: 'utf8', timeout: 20_000 })
  assert.equal(r.status, 0, r.stderr)
})

test('Linux passes the pictures folder and port to the walk', () => {
  const setup = beforeWalk('Walk', 'node "$W_SCRIPT"')
  assert.match(setup, /^ +export HP_SHOTS="\$PWD\/\$W_PICTURES" HP_URL="http:\/\/localhost:\$W_PORT"$/m)
})

test('Windows passes the pictures folder and port to the walk', () => {
  const setup = beforeWalk('Serve and walk', '& node $env:W_SCRIPT')
  assert.match(setup, /^ +\$env:HP_SHOTS = Join-Path \(Get-Location\) \$env:W_PICTURES$/m)
  assert.match(setup, /^ +\$env:HP_URL = "http:\/\/localhost:\$env:W_PORT"$/m)
})

test('the trial\'s own defaults pass', () => {
  const r = checkInputs(GOOD, disk())
  assert.deepEqual(r.why, [])
  assert.deepEqual(r.values, GOOD)
})

test('a script that is not a walk script under scripts/handpass/ is refused (Astra 5: a program option as the script)', () => {
  for (const script of ['--eval=process.exit(0)', '-e', 'scripts/ci/probes-gate.mjs', 'scripts/handpass/../ci/x.mjs',
    'scripts/handpass/sub/x.mjs', 'scripts/handpass/x.cjs', '/etc/passwd', 'scripts/handpass/ x.mjs', '']) {
    assert.match(why({ ...GOOD, script }, disk([script])), /script/, script)
  }
})

test('a walk script that is not there is refused', () => {
  assert.match(why({ ...GOOD, script: 'scripts/handpass/nope.mjs' }), /no such walk script/)
})

test('the pictures folder must be under docs/img/handpass/ and named (Astra 5; Opus: an empty one uploaded the whole project)', () => {
  for (const pictures of ['', '.', 'docs', 'docs/img/handpass', 'docs/img/handpass/', 'src', 'node_modules',
    'docs/img/handpass/../../..', 'docs/img/handpass//x', '/tmp/x', 'docs/img/handpass/x/']) {
    assert.match(why({ ...GOOD, pictures }), /pictures/, JSON.stringify(pictures))
  }
})

test('the pictures folder must be fresh: one already there is old evidence, not this walk\'s (Astra 5)', () => {
  assert.match(why(GOOD, disk([GOOD.script], [GOOD.pictures])), /already there/)
})

test('the port is a number between 1024 and 65535', () => {
  for (const port of ['', 'abc', '80', '99999', '4196; echo', '4196 ']) assert.match(why({ ...GOOD, port }), /port/, port)
})

test('the arguments are plain words: no line break, no wildcard, no shell mark', () => {
  for (const args of ['D\nE', 'D *', 'D $(x)', 'D;x', 'D|x', 'D  M']) assert.match(why({ ...GOOD, args }), /arg/, JSON.stringify(args))
  assert.deepEqual(checkInputs({ ...GOOD, args: '' }, disk()).why, [])
  assert.deepEqual(checkInputs({ ...GOOD, args: 'M x=1,2' }, disk()).why, [])
})

test('a line break in any input is refused', () => {
  for (const k of Object.keys(GOOD)) assert.match(why({ ...GOOD, [k]: GOOD[k] + '\r\n' }), /line break/, k)
})

/* a stand-in server answering with the given page; closed after the test */
const serve = (body) => new Promise((res) => {
  const s = createServer((_, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(body) })
  s.listen(0, '127.0.0.1', () => res(s))
})

test('served: the page answering is this build\'s own index.html, and its server is alive', async (t) => {
  const s = await serve('<html>this build</html>'); t.after(() => s.close())
  const host = await waitServed(s.address().port, { expected: '<html>this build</html>', alive: () => true, tries: 4, gapMs: 20 })
  assert.ok(['localhost', '127.0.0.1'].includes(host), String(host))
})

test('another build answering on the port is not this run\'s (Astra 20: an older preview already serving)', async (t) => {
  const s = await serve('<html>an older build</html>'); t.after(() => s.close())
  const host = await waitServed(s.address().port, { expected: '<html>this build</html>', alive: () => true, tries: 4, gapMs: 20 })
  assert.equal(host, null)
})

test('this build answering but its own server gone is refused (the server that failed to start, another taking the port)', async (t) => {
  const s = await serve('<html>this build</html>'); t.after(() => s.close())
  const host = await waitServed(s.address().port, { expected: '<html>this build</html>', alive: () => false, tries: 4, gapMs: 20 })
  assert.equal(host, null)
})

/* the second trial ([WALK-TRIAL-2], his D3973): a list of walk scripts, one machine each */
const SIX = [1, 2, 3, 4, 5, 6].map((n) => `scripts/handpass/tf-walk-c-g${n}.mjs`)

test('the list: empty means the one script; six walk scripts pass, in their order', () => {
  assert.deepEqual(checkScripts('', GOOD.script, disk()), { scripts: [GOOD.script], why: [] })
  assert.deepEqual(checkScripts('  ' + SIX.join(' ') + ' ', '', disk(SIX)), { scripts: SIX, why: [] })
})

test('the list holds each name to the one-script rule: under scripts/handpass/, a .mjs, there on disk', () => {
  for (const bad of ['--eval=x', 'scripts/ci/probes-gate.mjs', 'scripts/handpass/../ci/x.mjs', 'scripts/handpass/x.cjs']) {
    assert.match(checkScripts(`${SIX[0]} ${bad}`, '', disk([...SIX, bad])).why.join(' | '), /walk script/, bad)
  }
  assert.match(checkScripts(`${SIX[0]} scripts/handpass/nope.mjs`, '', disk(SIX)).why.join(' | '), /no such walk script/)
})

test('the list refuses a repeat, and a line break anywhere — at either end, or alone (Astra 5 of 13 Dec 26)', () => {
  assert.match(checkScripts(`${SIX[0]} ${SIX[0]}`, '', disk(SIX)).why.join(), /twice/)
  for (const list of [`${SIX[0]}\n${SIX[1]}`, `\n${SIX[0]}`, `${SIX[0]}\n`, '\n', '\r\n']) {
    assert.match(checkScripts(list, GOOD.script, disk(SIX)).why.join(), /line break/, JSON.stringify(list))
  }
  assert.match(checkScripts('', 'scripts/handpass/x.mjs\n', disk(['scripts/handpass/x.mjs'])).why.join(), /line break/)
})

test('eight machines at most: eight walk scripts pass, nine are refused (Astra 6: counted here, not from the limit)', () => {
  const nine = Array.from({ length: 9 }, (_, i) => `scripts/handpass/w${i}.mjs`)
  assert.deepEqual(checkScripts(nine.slice(0, 8).join(' '), '', disk(nine)).why, [])
  assert.match(checkScripts(nine.join(' '), '', disk(nine)).why.join(), /at most 8/)
})

test('a value is shown on one line, never as typed: a line break cannot start a GitHub command in the log (Astra 2)', () => {
  const typed = 'scripts/handpass/x.mjs\n::warning::injected'
  assert.ok(!/[\r\n]/.test(shown(typed)), shown(typed))
  assert.ok(!/(^|[\r\n])::/.test(shown(typed)))
  assert.equal(shown('D'), '"D"')
})

test('times: a run with a job not yet ended has no whole time — it is not finished (Astra 3)', () => {
  const { whole, finished } = jobTimes([
    { name: 'plan', created_at: '2026-12-13T10:00:00Z', started_at: '2026-12-13T10:00:01Z', completed_at: '2026-12-13T10:00:20Z', steps: [] },
    { name: 'walk', created_at: '2026-12-13T10:00:21Z', started_at: '2026-12-13T10:00:25Z', completed_at: null, steps: [] },
  ])
  assert.equal(finished, false)
  assert.equal(whole, null)
  assert.throws(() => jobTimes([]), /no jobs/)
})

test('times: the saved record is read whether written as UTF-8, UTF-8 with a mark, or UTF-16 (Windows PowerShell 5.1) (Astra 4)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'walk-trial-'))
  const body = JSON.stringify({ jobs: [{ name: 'a' }] })
  const files = {
    plain: Buffer.from(body, 'utf8'),
    bom8: Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(body, 'utf8')]),
    bom16: Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(body, 'utf16le')]),
  }
  for (const [k, bytes] of Object.entries(files)) {
    const f = join(dir, k + '.json'); writeFileSync(f, bytes)
    assert.deepEqual(readJobsFile(f), [{ name: 'a' }], k)
  }
})

test('times: each machine\'s wait and run, each step, and the whole run, from GitHub\'s own record', () => {
  const a = { name: 'a', labels: ['windows-latest'], conclusion: 'success', created_at: '2026-12-13T10:00:00Z', started_at: '2026-12-13T10:00:20Z', completed_at: '2026-12-13T10:05:20Z',
    steps: [{ name: 'Walk', started_at: '2026-12-13T10:03:00Z', completed_at: '2026-12-13T10:04:30Z' }] }
  const b = { name: 'b', labels: ['windows-latest'], conclusion: 'success', created_at: '2026-12-13T10:00:01Z', started_at: '2026-12-13T10:01:01Z', completed_at: '2026-12-13T10:07:01Z', steps: [] }
  const c = { name: 'c', labels: [], conclusion: null, created_at: '2026-12-13T10:00:02Z', started_at: null, completed_at: null, steps: [] }
  const { rows } = jobTimes([a, b, c])
  assert.deepEqual(rows.map((r) => [r.name, r.waited, r.ran]), [['a', 20, 300], ['b', 60, 360], ['c', null, null]])
  assert.deepEqual(rows[0].steps, [{ name: 'Walk', took: 90 }])
  assert.deepEqual(jobTimes([a, b]).whole, 421)
  assert.equal(jobTimes([a, b]).finished, true)
})
