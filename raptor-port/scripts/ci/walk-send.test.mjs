/* THE SEND COMMAND's rules ([PC-PLACES] step 1, his D3993, 13 Dec 26): a finished desktop walk script goes to GitHub's
   Windows machines only when his PC will not be free within about 2½ minutes or the wait cannot be known; from a fresh
   spare branch of its own, never with unsaved work, at most two at once, in his time zone. Run: node --test. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { routeFor, nextRoute, CUTOFF_MS, PICKUP_MS, sendBranch, activeSends, checkSend, checkZone, zoneOf, MAX_SENDS, walkPickedUp, sendForm, main } from './walk-send.mjs'

test('the route: a free PC or one free within 2½ minutes keeps the walk; a longer or unknown wait sends it', () => {
  assert.equal(CUTOFF_MS, 150_000)
  assert.equal(routeFor({ held: false }), 'pc-free')
  assert.equal(routeFor({ held: true, breakable: 'stale', leftMs: null }), 'pc-free', 'a dead lock is a free PC')
  assert.equal(routeFor({ held: true, breakable: 'gone', leftMs: 900_000 }), 'pc-free')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: 60_000 }), 'pc-soon')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: 150_000 }), 'pc-soon')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: 150_001 }), 'github')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: null }), 'github', 'unknown goes to GitHub')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: -30_000 }), 'github', 'overdue counts as unknown')
})

test('each send has a fresh spare branch of its own under walk/', () => {
  const now = new Date(Date.UTC(2026, 11, 13, 6, 5, 9))
  const a = sendBranch('376', now), b = sendBranch('376', now)
  assert.notEqual(a, b)
  for (const name of [a, b]) assert.match(name, /^walk\/376-20261213-060509-[a-f0-9]{12}$/)
  assert.match(sendBranch('Chat 376 / x', now), /^walk\/chat-376-x-20261213-060509-[a-f0-9]{12}$/)
  assert.match(sendBranch('', now), /^walk\/chat-20261213-060509-[a-f0-9]{12}$/)
})

test('walks already on GitHub are counted from spare branches only, not finished ones', () => {
  const runs = [
    { headBranch: 'walk/376-1', status: 'in_progress' },
    { headBranch: 'walk/377-1', status: 'queued' },
    { headBranch: 'walk/378-1', status: 'completed' },
    { headBranch: 'claude/x', status: 'in_progress' },
  ]
  assert.equal(activeSends(runs), 2)
  assert.equal(activeSends([]), 0)
})

test('a send is refused with unsaved work, an older walk job, or two sends already out', () => {
  const ok = { dirty: '', workflowText: 'jobs:\n  walk-windows:\n    zone: x\n', active: 0 }
  assert.deepEqual(checkSend(ok), [])
  assert.match(checkSend({ ...ok, dirty: ' M src/a.ts' }).join(' '), /unsaved/)
  assert.match(checkSend({ ...ok, workflowText: 'jobs:\n  walk:\n' }).join(' '), /older walk job/)
  assert.match(checkSend({ ...ok, workflowText: 'jobs:\n  walk-windows:\n' }).join(' '), /older walk job/)
  assert.equal(MAX_SENDS, 2)
  assert.match(checkSend({ ...ok, active: 2 }).join(' '), /already/)
  assert.deepEqual(checkSend({ ...ok, active: 1 }), [])
})

test('the time zone is an offset from UTC or nothing — never a place name, which would show on a public run page', () => {
  assert.deepEqual(checkZone(''), [])
  assert.deepEqual(checkZone('UTC+08:00'), [])
  assert.deepEqual(checkZone('UTC-05:30'), [])
  assert.deepEqual(checkZone('UTC+00:00'), [])
  assert.notDeepEqual(checkZone('Singapore Standard Time'), [], 'a place name is refused')
  assert.notDeepEqual(checkZone('UTC+8'), [])
  assert.notDeepEqual(checkZone('UTC+15:00'), [])
  assert.notDeepEqual(checkZone('UTC+08:00\nx'), [])
  assert.notDeepEqual(checkZone('$(evil)'), [])
})

test("the PC's offset is written as UTC±hh:mm from the clock's own offset", () => {
  assert.equal(zoneOf(-480), 'UTC+08:00')
  assert.equal(zoneOf(300), 'UTC-05:00')
  assert.equal(zoneOf(-330), 'UTC+05:30')
  assert.equal(zoneOf(0), 'UTC+00:00')
})

test("the form is checked on the PC as GitHub will check it — a pictures folder already on the PC is no refusal (GitHub's copy leaves docs/img out)", () => {
  const disk = { isFile: p => p.startsWith('scripts/handpass/'), exists: () => true }
  const ok = { scripts: 'scripts/handpass/tf-walk-c-g4.mjs', args: 'D', port: '4196', pictures: 'docs/img/handpass/2026-12-03-traffic-frozen/C/g4-D' }
  assert.deepEqual(sendForm(ok, disk).why, [])
  assert.deepEqual(sendForm(ok, disk).scripts, ['scripts/handpass/tf-walk-c-g4.mjs'])
  assert.match(sendForm({ ...ok, scripts: 'x.mjs' }, disk).why.join(' '), /walk script/)
  assert.match(sendForm({ ...ok, pictures: 'elsewhere' }, disk).why.join(' '), /pictures folder/)
  assert.match(sendForm({ ...ok, port: '80' }, disk).why.join(' '), /port/)
  assert.equal(sendForm({ ...ok, scripts: 'x.mjs' }, disk).why.length, 1, 'a bad script is said once')
})

test('a send counts as picked up once a Windows walk has started', () => {
  assert.equal(walkPickedUp([{ name: 'plan', started_at: '2026-12-13T00:00:00Z' }]), false)
  const windows = { name: 'walk (windows) scripts/handpass/a.mjs', status: 'in_progress', started_at: '2026-12-13T00:00:00Z' }
  assert.equal(walkPickedUp([{ ...windows, started_at: null }]), false)
  assert.equal(walkPickedUp([windows]), true)
  assert.equal(walkPickedUp([{ ...windows, status: 'completed', conclusion: 'success' }]), true)
  const skipped = { ...windows, status: 'completed', conclusion: 'skipped' }
  assert.equal(walkPickedUp([{ ...skipped, name: 'walk (linux) x' }, { ...windows, status: 'queued', started_at: null }]), false)
  assert.equal(walkPickedUp([skipped, { ...windows, status: 'queued' }]), false)
  assert.equal(walkPickedUp([{ ...windows, name: 'walk (linux) x' }]), false)
  assert.equal(walkPickedUp([]), false)
})

const workflowText = 'jobs:\n  walk-windows:\n    zone: x\n'
// The pull request's build leaves scripts/handpass/ out of its checkout.
const script = 'scripts/handpass/send-fixture.mjs'
const pictures = 'docs/img/handpass/example'
const commit = 'a'.repeat(40)
const url = 'https://github.com/example/project/actions/runs/42'
const job = { name: 'walk (windows) ' + script, status: 'completed', conclusion: 'success',
  created_at: '2026-12-13T00:00:00Z', started_at: '2026-12-13T00:00:05Z', completed_at: '2026-12-13T00:00:25Z' }
const held = { held: true, owner: 'a', started: 1, leftMs: 30_000 }

test('untracked scripts and source refuse a send', () => {
  for (const untracked of ['scripts/handpass/helper.mjs', 'src/extra.ts']) {
    assert.match(checkSend({ workflowText, untracked }).join(' '), /untracked|not committed/)
  }
})

test('phone arguments stay on the PC', () => {
  const why = args => sendForm({ scripts: script, args, port: '4196', pictures }, { isFile: () => true }).why
  for (const args of ['P', 'phone', 'WebKit', 'D p', 'PHONE extra']) assert.match(why(args).join(), /phone|desktop/i)
  for (const args of ['D', '', 'extra']) assert.deepEqual(why(args), [])
})

test('a short wait ends when free, overdue, replaced or out of time', () => {
  assert.equal(nextRoute(held, held, CUTOFF_MS + 1), 'github')
  assert.equal(nextRoute(held, { ...held, owner: 'b' }, 1000), 'github')
  assert.equal(nextRoute(held, { ...held, started: 2 }, 1000), 'github')
  assert.equal(nextRoute(held, { ...held, leftMs: -1 }, 1000), 'github')
  assert.equal(nextRoute(held, { held: false }, 1000), 'pc-free')
  assert.equal(nextRoute(held, { ...held, breakable: 'gone' }, 1000), 'pc-free')
  assert.equal(nextRoute(held, held, 1000), 'pc-soon')
})

// Exercise the command through its normal argument and exit paths, without touching GitHub or the PC lock.
function fixture(t, options = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'send-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const out = options.missing ? join(dir, 'new') : dir
  const calls = [], lines = [], locks = [...(options.locks || [])]
  let clock = 0, branch, stopping = false, failures = options.failures || 0
  const ok = data => ({ status: 0, stdout: typeof data === 'string' ? data : JSON.stringify(data) })
  const fail = { status: 1, stderr: 'refused' }
  const run = (cmd, args) => {
    const action = cmd === 'gh' ? args[0] === 'api' ? 'jobs' : args[1] : args[0]
    calls.push([cmd, ...args])
    if (cmd === process.execPath) return ok(locks.shift() ?? { held: false })
    if (cmd === 'git') {
      if (action === 'rev-parse') return ok(commit)
      if (action === 'status') return ok('')
      if (action === 'ls-files') return ok(options.untracked || '')
      if (action === 'cat-file') return options.absent ? fail : ok('')
      if (action === 'show') return ok(workflowText)
      if (action === 'push') return ok(options.exists ? '=\tfrom:to\t[up to date]\n' : '*\tfrom:to\t[new branch]\n')
    }
    if (cmd === 'gh') {
      if (action === 'run') {
        branch = args[args.indexOf('--ref') + 1]
        return ok('')
      }
      if (action === 'list' && !args.includes('--branch')) return ok((options.runs || []).slice(0, Number(args[args.indexOf('--limit') + 1])))
      if (action === options.fault && failures-- > 0) throw new Error('read failed')
      if (action === 'list') {
        const match = { databaseId: 42, headBranch: branch, headSha: commit, url }
        return ok(clock < (options.appears || 0) ? [] : [...(options.wrong || []).map(run => ({ headBranch: branch, ...run })), match])
      }
      if (action === 'jobs') {
        const pending = { ...job, started_at: null, status: 'queued', conclusion: null }
        if (options.late) return ok({ jobs: [{ ...pending, status: 'in_progress', started_at: '2026-12-13T00:02:01Z' }] })
        return ok({ jobs: [options.queued ? pending : job] })
      }
      if (action === 'view') {
        if (stopping && !options.stillRunning) return ok({ status: 'completed', conclusion: 'cancelled' })
        return ok(options.queued || options.late ? { status: 'queued' } : job)
      }
      if (action === 'download') return options.noPictures ? fail : ok('')
      if (action === 'cancel') {
        stopping = !options.refused
        return options.refused ? fail : ok('')
      }
    }
    throw new Error('unexpected command ' + cmd + ' ' + args.join(' '))
  }
  const send = () => main(['--chat', '381', '--scripts', script, '--pictures', pictures, '--out', out,
    ...(options.locks ? [] : ['--anyway'])], {
    isFile: path => path === script,
    run, now: () => Date.parse(job.created_at) + clock, sleep: async ms => { clock += ms }, log: line => lines.push(line),
  })
  return { send, out, calls, lines, time: () => clock, pushes: () => calls.filter(c => c[1] === 'push'),
    cancels: () => calls.filter(c => c[2] === 'cancel').map(c => c[3]) }
}

test('a listed script absent from the commit stops before push', async t => {
  const f = fixture(t, { absent: true })
  assert.equal(await f.send(), 1)
  assert.deepEqual(f.pushes(), [])
  assert.ok(f.calls.some(c => c[1] === 'cat-file' && c[2] === '-e' && c[3] === commit + ':raptor-port/' + script))
})

test('an untracked helper stops before push, ignoring excluded files', async t => {
  const f = fixture(t, { untracked: 'scripts/handpass/helper.mjs\n' })
  assert.equal(await f.send(), 1)
  assert.deepEqual(f.pushes(), [])
  assert.ok(f.calls.some(c => c[1] === 'ls-files' && c.includes('--exclude-standard') && c.includes('scripts/') && c.includes('src/')))
})

test('old pictures stay untouched and stop the push', async t => {
  const f = fixture(t)
  const old = join(f.out, 'old.png')
  writeFileSync(old, 'old')
  assert.notEqual(await f.send(), 0)
  assert.deepEqual(f.pushes(), [])
  assert.equal(readFileSync(old, 'utf8'), 'old')
  assert.deepEqual(readdirSync(f.out), ['old.png'])
  for (const missing of [true, false]) assert.equal(await fixture(t, { missing }).send(), 0)
})

test('waits for a free PC and sends if another holder takes it', async t => {
  const free = fixture(t, { locks: [held, { held: false }] })
  assert.equal(await free.send(), 5)
  assert.equal(free.time(), 10_000)
  assert.deepEqual(free.pushes(), [])
  const taken = fixture(t, { locks: [held, { ...held, started: 2 }] })
  assert.equal(await taken.send(), 0)
})

test('counts active sends behind 30 finished ones', async t => {
  const runs = [...Array(30).fill({ status: 'completed' }), ...Array(2).fill({ headBranch: 'walk/x', status: 'queued' })]
  const f = fixture(t, { runs })
  assert.equal(await f.send(), 3)
  assert.deepEqual(f.pushes(), [])
})

test('creation and deletion require the expected branch state', async t => {
  const f = fixture(t)
  assert.equal(await f.send(), 0)
  const branch = f.calls.find(c => c[1] === 'workflow')[5]
  const ref = 'refs/heads/' + branch
  assert.deepEqual(f.pushes(), [
    ['git', 'push', '--porcelain', '--force-with-lease=' + ref + ':', 'origin', commit + ':' + ref],
    ['git', 'push', '--force-with-lease=' + ref + ':' + commit, 'origin', '--delete', ref],
  ])
})

test('an up-to-date spare branch is neither used nor deleted', async t => {
  const f = fixture(t, { exists: true })
  assert.equal(await f.send(), 1)
  assert.equal(f.pushes().length, 1)
  assert.ok(!f.calls.some(c => c[1] === 'workflow'))
})

test('lookup ignores a different commit on the same branch', async t => {
  const f = fixture(t, { wrong: [{ databaseId: 43, headSha: 'other' }] })
  assert.equal(await f.send(), 0)
  assert.equal(f.calls.find(c => c[2] === 'download')[3], '42')
  assert.ok(f.calls.some(c => c.includes('--branch') && c.at(-1).includes('headSha')))
})

for (const fault of ['jobs', 'list', 'view']) {
  test('retries a failed ' + fault + ' read', async t => {
    const f = fixture(t, { fault, failures: 1 })
    assert.equal(await f.send(), 0)
    assert.deepEqual(f.cancels(), [])
  })
}

test('three failed jobs reads cancel the unfinished run', async t => {
  const f = fixture(t, { fault: 'jobs', failures: Infinity })
  await assert.rejects(f.send(), /read failed/)
  assert.deepEqual(f.cancels(), ['42'])
  assert.equal(f.calls.filter(c => c[1] === 'api').length, 3)
  assert.match(f.lines.join('\n'), /cancelled/)
})

test('refused cancellation never sends a second walk to the PC', async t => {
  const f = fixture(t, { queued: true, refused: true })
  assert.equal(await f.send(), 1)
  assert.deepEqual(f.cancels(), ['42'])
  assert.doesNotMatch(f.lines.join('\n'), /cancelled|walk it on the PC/)
  assert.match(f.lines.join('\n'), /may still be/)
  assert.ok(f.lines.join('\n').includes(url))
})

test('one pickup deadline includes late discovery', async t => {
  const f = fixture(t, { queued: true, appears: PICKUP_MS })
  assert.equal(await f.send(), 4)
  assert.deepEqual(f.cancels(), ['42'])
  assert.equal(f.time(), PICKUP_MS)
})

test('a walk first started past the deadline is stopped', async t => {
  const f = fixture(t, { appears: PICKUP_MS, late: true })
  assert.equal(await f.send(), 4)
  assert.deepEqual(f.cancels(), ['42'])
})

test('an accepted stop still needs confirmation before walking locally', async t => {
  const f = fixture(t, { queued: true, stillRunning: true })
  assert.equal(await f.send(), 1)
  assert.deepEqual(f.cancels(), ['42'])
  assert.match(f.lines.join('\n'), /may still be/)
  assert.ok(f.lines.join('\n').includes(url))
})

test('an undiscovered run cannot be confirmed stopped', async t => {
  const f = fixture(t, { appears: Infinity })
  assert.equal(await f.send(), 1)
  assert.equal(f.time(), PICKUP_MS)
  assert.match(f.lines.join('\n'), /may still be/)
  assert.deepEqual(f.cancels(), [])
})

test('a failed download keeps the times and fails a green send', async t => {
  const f = fixture(t, { noPictures: true })
  assert.equal(await f.send(), 1)
  assert.deepEqual(JSON.parse(readFileSync(join(f.out, 'jobs.json'), 'utf8')).jobs, [job])
  assert.match(f.lines.join('\n'), /ran 20 s/)
  assert.match(f.lines.join('\n'), /the run took 25 s/)
  assert.doesNotMatch(f.lines.join('\n'), /pictures in/)
  assert.deepEqual(f.cancels(), [])
})
