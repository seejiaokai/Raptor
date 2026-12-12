/* The walk trial's own tests ([CHECKS-ON-GITHUB] stage 3, fix round 2 — Astra 5 and 20, and the fresh Opus read's
   tidiness note, of the code read of 12 Dec 26): the hand-start form takes only a walk script, a fresh pictures folder
   under docs/img/handpass/ and a port, and the app it walks must be this run's own build, served by its own server.
   Run: node --test scripts/ci/walk-trial.test.mjs (no browser, no server but its own — seconds). */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { checkInputs, waitServed, checkScripts, jobTimes, MAX_SCRIPTS } from './walk-trial.mjs'

const GOOD = { script: 'scripts/handpass/tf-walk-c-g4.mjs', args: 'D', port: '4196', pictures: 'docs/img/handpass/2026-12-03-traffic-frozen/C/g4-D' }
const disk = (files = [GOOD.script], dirs = []) => ({ isFile: (p) => files.includes(p), exists: (p) => files.includes(p) || dirs.includes(p) })
const why = (t, d = disk()) => checkInputs(t, d).why.join(' | ')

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

test('the list refuses a repeat, a line break, and more machines than the trial needs', () => {
  assert.match(checkScripts(`${SIX[0]} ${SIX[0]}`, '', disk(SIX)).why.join(), /twice/)
  assert.match(checkScripts(`${SIX[0]}\n${SIX[1]}`, '', disk(SIX)).why.join(), /line break/)
  const many = Array.from({ length: MAX_SCRIPTS + 1 }, (_, i) => `scripts/handpass/w${i}.mjs`)
  assert.match(checkScripts(many.join(' '), '', disk(many)).why.join(), /at most/)
})

test('times: each machine\'s wait and run, each step, and the whole run, from GitHub\'s own record', () => {
  const { rows, whole } = jobTimes([
    { name: 'a', labels: ['windows-latest'], conclusion: 'success', created_at: '2026-12-13T10:00:00Z', started_at: '2026-12-13T10:00:20Z', completed_at: '2026-12-13T10:05:20Z',
      steps: [{ name: 'Walk', started_at: '2026-12-13T10:03:00Z', completed_at: '2026-12-13T10:04:30Z' }] },
    { name: 'b', labels: ['windows-latest'], conclusion: 'success', created_at: '2026-12-13T10:00:01Z', started_at: '2026-12-13T10:01:01Z', completed_at: '2026-12-13T10:07:01Z', steps: [] },
    { name: 'c', labels: [], conclusion: null, created_at: '2026-12-13T10:00:02Z', started_at: null, completed_at: null, steps: [] },
  ])
  assert.deepEqual(rows.map((r) => [r.name, r.waited, r.ran]), [['a', 20, 300], ['b', 60, 360], ['c', null, null]])
  assert.deepEqual(rows[0].steps, [{ name: 'Walk', took: 90 }])
  assert.equal(whole, 421)
})
