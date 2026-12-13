/* THE SEND COMMAND's rules ([PC-PLACES] step 1, his D3993, 13 Dec 26): a finished desktop walk script goes to GitHub's
   Windows machines only when his PC will not be free within about 2½ minutes or the wait cannot be known; from a fresh
   spare branch of its own, never with unsaved work, at most two at once, in his time zone. Run: node --test. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs, { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { tmpdir } from 'node:os'
import { createPC } from '../pc-places.mjs'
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

test('a send is refused with unsaved work, an older walk job, or two sends already out', async t => {
  const ok = { workflowText, active: 0 }
  assert.deepEqual(checkSend(ok), [])
  const f = fixture(t, { dirty: ' M src/a.ts' })
  assert.equal(await f.send(), 1)
  assert.match(f.lines.join(' '), /unsaved/)
  assert.deepEqual(f.pushes(), [])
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
  const disk = { isFile: p => p.startsWith('scripts/handpass/'), exists: () => true, read: () => "'D'" }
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

test('untracked scripts and source refuse a send', async t => {
  for (const untracked of ['scripts/handpass/helper.mjs', 'src/extra.ts']) {
    const f = fixture(t, { untracked })
    assert.equal(await f.send(), 1)
    assert.match(f.lines.join(' '), /untracked|not committed/)
    assert.deepEqual(f.pushes(), [])
  }
})

test('phone arguments stay on the PC', () => {
  const why = args => sendForm({ scripts: script, args, port: '4196', pictures }, {
    isFile: () => true, read: () => "'D' 'desk' 'Desktop' 'DESK'",
  }).why
  for (const args of ['P', 'phone', 'WebKit', 'D p', 'PHONE extra', 'both', 'iphone', 'M', 'd', '', 'extra', 'D P',
    'D phone', 'D WEBKIT', 'D Both', 'D iPhone', 'D iOS', 'D mobile', 'D m', 'D Tablet']) {
    assert.match(why(args).join(), /phone|desktop/i, 'expected refusal for ' + JSON.stringify(args))
  }
  for (const args of ['D', 'desk', 'Desktop', 'extra DESK']) assert.deepEqual(why(args), [])
})

// The build only restores the driver. Resolve each missing fixture from the commit.
const walkDisk = {
  isFile: p => {
    if (existsSync(p)) return true
    try { execFileSync('git',['cat-file','-e','HEAD:raptor-port/'+p]); return true } catch { return false }
  },
  read: p => existsSync(p) ? readFileSync(p, 'utf8')
    : execFileSync('git', ['show', 'HEAD:raptor-port/' + p], { encoding: 'utf8' }),
}
const sizes = (scripts, args, disk = walkDisk) => sendForm({ scripts, args, port: '4196', pictures }, disk).why

test('phone size keys are refused as whole arguments', () => {
  for (const key of ['short', 'side', 'small', 'p844', 'P320', 'p568', 'm431', 'M7']) {
    assert.match(sizes('scripts/handpass/cal-D-p406.mjs', 'desk ' + key).join(), /phone walks/, key)
  }
  assert.deepEqual(sizes('scripts/handpass/cal-D-p406.mjs', 'desk shorter aside smallest p844a am431'), [])
})

test('traffic accepts D and refuses desk', () => {
  const traffic = 'scripts/handpass/tf-walk-c-g4.mjs'
  assert.deepEqual(sizes(traffic, 'D'), [])
  assert.match(sizes(traffic, 'desk').join(), /desk/)
})

test('an environment size keeps the walk local', () => {
  assert.match(sizes('scripts/handpass/alw-c-plain.mjs', 'D').join(), /environment/)
})

test('a two-size default keeps the walk local', () => {
  assert.match(sizes('scripts/handpass/ask-at-inputs-b.mjs', 'D').join(), /default/)
})

test('each walk checks its own direct imports', () => {
  const second = 'scripts/handpass/second.mjs'
  const files = {
    [script]: "'D'",
    [second]: "import { size } from './helper.mjs'",
    'scripts/handpass/helper.mjs': "import './deeper.mjs'\nexport const size = 'desk'",
  }
  const disk = { isFile: p => p in files, read: p => { assert.ok(p in files, p); return files[p] } }
  assert.deepEqual(sizes(second, 'desk', disk), [])
  assert.match(sizes(script + ' ' + second, 'D', disk).join(), /second\.mjs/)
})

test('phone defaults in a helper keep the walk local', () => {
  for (const value of ['process.env.SIZE', 'process.env.WALK_SIZE', "'phone,desktop'", "arg || 'both'", 'arg || "phone"', "arg || 'P'"]) {
    const disk = { isFile: () => true, read: p => p === script ? "import './helper.mjs'\nconst size = 'D'" : value }
    assert.match(sizes(script, 'D', disk).join(), /environment|default/, value)
  }
})

const fromText = (source, args = 'desk') => sizes(script, args, { isFile: () => true, read: () => source })

test('dl-band accepts desk over its phone default', () => {
  assert.deepEqual(sizes('scripts/handpass/dl-band.mjs', 'desk'), [])
})

test('only a word in the right position overrides a phone default', () => {
  const source = "const size = process.argv[3] || 'phone'; const key = 'desk'"
  assert.match(fromText(source).join(), /default/)
  assert.deepEqual(fromText(source, 'group desk'), [])
  assert.match(fromText("const key = 'desk'; const width = size || 'P'").join(), /default/)
})

test('an unsupplied size keeps the helper phone default', () => {
  const source = "const size = process.argv[3] || 'short'; const key = 'desk'"
  assert.match(fromText(source).join(), /default/)
  assert.deepEqual(fromText(source, 'group desk'), [])
})

test('a quoted size pair inside a longer label is still a label', () => {
  assert.deepEqual(fromText('const key = "desk"; check("label: \'phone,desktop\' layout")'), [])
})

test('comments cannot supply or veto a desktop word', () => {
  assert.deepEqual(fromText("// process.env.SIZE\nconst url = 'http://localhost'; /* 'phone,desktop' */ const size = 'desk'"), [])
  assert.match(fromText("const url = 'http://localhost'; // 'desk'").join(), /cannot confirm/)
  assert.match(fromText("const url = 'http://localhost'; const size = process.env.SIZE || 'desk'").join(), /environment/)
})

test('labels and picture names are not size defaults', () => {
  for (const text of ["'phone, desktop layout'", "'try desktop,phone'", "process.env.TAGN || 'P'", "picture || 'phone'", "folder || 'both'"]) {
    assert.deepEqual(fromText("const key = 'desk'; " + text), [], text)
  }
  for (const text of ["'phone, desktop'", '"desktop,phone"']) {
    assert.match(fromText("const key = 'desk'; " + text).join(), /default/)
  }
})

for (const name of ['ows-B-sP', 'bsw-walk']) {
  test(name + ' still needs a confirmed desktop word', () => {
    for (const word of ['D', 'desk', 'desktop']) {
      const path = 'scripts/handpass/' + name + '.mjs'
      assert.deepEqual(sizes(path, word), [path + ': cannot confirm the desktop argument ' + word])
    }
  })
}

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
  const record = mkdtempSync(join(tmpdir(), 'send-record-'))
  t.after(() => rmSync(record, { recursive: true, force: true }))
  const pc = options.pc ?? createPC({ lock: join(record, 'lock'), root: record, branch: 'test' })
  const dir = mkdtempSync(join(tmpdir(), 'send-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const out = options.missing ? join(dir, 'new') : dir
  const calls = [], lines = [], sleeps = [], locks = [...(options.locks || [])]
  let clock = 0, branch, stopping = false, failures = options.failures || 0
  let pendingStops = options.pendingStops || 0
  const ok = data => ({ status: 0, stdout: typeof data === 'string' ? data : JSON.stringify(data) })
  const fail = { status: 1, stderr: 'refused' }
  const run = (cmd, args) => {
    const action = cmd === 'gh' ? args[0] === 'api' ? 'jobs' : args[1] : args[0]
    calls.push([cmd, ...args])
    if (action === 'status') clock += options.checkMs ?? 0
    if (cmd === 'gh' && action === 'run') options.onDispatch?.()
    if (cmd === process.execPath) return ok(locks.shift() ?? { held: false })
    if (cmd === 'git') {
      if (action === 'worktree') return ok(options.worktrees ?? '')
      if (action === 'rev-parse') return ok(commit)
      if (action === 'status') return ok(options.dirty || '')
      if (action === 'ls-files') return ok(options.untracked || '')
      if (action === 'cat-file') return options.absent ? fail : ok('')
      if (action === 'show') return ok(options.workflowText ?? workflowText)
      if (action === 'push') return ok(options.exists ? '=\tfrom:to\t[up to date]\n' : '*\tfrom:to\t[new branch]\n')
    }
    if (cmd === 'gh') {
      if (action === 'run') {
        branch = args[args.indexOf('--ref') + 1]
        return options.dispatchError ? fail : ok('')
      }
      if (action === 'list' && !args.includes('--branch')) {
        if (options.listError) throw new Error('cannot list walks')
        return ok((options.runs || []).slice(0, Number(args[args.indexOf('--limit') + 1])))
      }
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
        if (stopping && pendingStops-- > 0) return ok({ status: 'in_progress' })
        if (stopping && !options.stillRunning) return ok({ status: 'completed', conclusion: 'cancelled' })
        return ok(options.queued || options.late ? { status: 'queued' } : { ...job, conclusion: options.conclusion ?? job.conclusion })
      }
      if (action === 'download') {
        for (const [name, text] of Object.entries(options.timing ?? {})) {
          const folder = join(args.at(-1), 'walk-trial-windows-0', name)
          fs.mkdirSync(folder, { recursive: true })
          writeFileSync(join(folder, 'walk-lateness.jsonl'), text)
        }
        for (const [i, marker] of (options.markers ?? []).entries()) {
          const folder = join(args.at(-1), options.folders?.[i] ?? 'walk-trial-windows-' + (i + 1))
          fs.mkdirSync(folder, { recursive: true })
          writeFileSync(join(folder, 'PHONE-REFUSED.txt'), marker)
        }
        return options.noPictures ? fail : ok('')
      }
      if (action === 'cancel') {
        stopping = !options.refused
        return options.refused ? fail : ok('')
      }
    }
    throw new Error('unexpected command ' + cmd + ' ' + args.join(' '))
  }
  const scripts = options.scripts ?? [script]
  // A scripted queue for the routing cases. Tests passing a PC exercise
  // the actual atomic reservation, including the limit and redemption.
  if (!options.pc && options.locks) {
    let first
    const next = places => {
      const current = JSON.parse(run(process.execPath, ['--for-walk',String(places)]).stdout)
      first ??= current
      const route = nextRoute(first,current,clock)
      return { id:'fixture',places,answer:route==='pc-free'?'GRANTED':route==='pc-soon'?'WAIT':'GO-GITHUB' }
    }
    pc.request = async job => next(job.places)
    pc.retry = async () => next(scripts.length)
  }
  const send = (destination = out) => main(['--chat', '381', '--scripts', scripts.join(' '), '--pictures', pictures, '--out', destination,
    ...(options.args ? ['--args', options.args] : []),
    ...(options.locks ? [] : ['--anyway']), ...(options.dryRun ? ['--dry-run'] : [])], {
    pc, isFile: path => scripts.includes(path), read: () => "'D'",
    run, now: () => Date.parse(job.created_at) + clock, sleep: async ms => { sleeps.push(ms); clock += ms }, log: line => lines.push(line),
  })
  return { send, out, calls, lines, sleeps, time: () => clock, pushes: () => calls.filter(c => c[1] === 'push'),
    cancels: () => calls.filter(c => c[2] === 'cancel').map(c => c[3]) }
}

for (const [name, options, code] of [
  ['PC free', { locks: [held, { held: false }] }, 5],
  ['dry run', { dryRun: true }, 0],
]) {
  test(name + ' restores the output folder', async t => {
    for (const missing of [false, true]) {
      const f = fixture(t, { ...options, missing })
      assert.equal(await f.send(), code)
      assert.deepEqual(f.pushes(), [])
      if (missing) assert.equal(existsSync(f.out), false)
      else assert.deepEqual(readdirSync(f.out), [])
    }
  })
}

test('retry after refusal can reuse the folder', async t => {
  const f = fixture(t, { dirty: ' M src/a.ts' })
  assert.equal(await f.send(), 1)
  assert.match(f.lines.join('\n'), /unsaved/)
  assert.equal(await fixture(t).send(f.out), 0)
})

test('GitHub refusals release the claim', async t => {
  const busy = Array(MAX_SENDS).fill({ headBranch: 'walk/x', status: 'queued' })
  for (const [options, code] of [[{ workflowText: '' }, 1], [{ runs: busy }, 3], [{ exists: true }, 1]]) {
    const f = fixture(t, { ...options, missing: true })
    assert.equal(await f.send(), code)
    assert.ok(!f.calls.some(c => c[1] === 'workflow'))
    assert.equal(existsSync(f.out), false)
  }
})

test('an error before dispatch preserves new files', async t => {
  const f = fixture(t, { missing: true, locks: [held, { held: true }], listError: true })
  const pending = f.send()
  await Promise.resolve() // initial asynchronous booking, before the wait
  writeFileSync(join(f.out, 'other.txt'), 'keep')
  await assert.rejects(pending, /cannot list walks/)
  assert.deepEqual(readdirSync(f.out), ['other.txt'])
})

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

// Change the folder after the real emptiness check, before the real exclusive write.
async function raceClaim(t, f, change) {
  const list = fs.readdirSync
  const mock = t.mock.method(fs, 'readdirSync', (dir, ...args) => {
    const files = list(dir, ...args)
    if (dir === f.out) change(dir)
    return files
  })
  syncBuiltinESMExports()
  try { return await f.send() } finally { mock.mock.restore(); syncBuiltinESMExports() }
}

test('a vanished output folder gets a plain refusal', async t => {
  const f = fixture(t, { missing: true })
  assert.equal(await raceClaim(t, f, dir => rmdirSync(dir)), 1)
  assert.match(f.lines.join('\n'), /REFUSED: .*folder/)
  assert.deepEqual(f.pushes(), [])
})

test('a competing claim wins the exclusive write', async t => {
  const f = fixture(t, { missing: true })
  const marker = join(f.out, '.walk-send-claim')
  assert.equal(await raceClaim(t, f, () => writeFileSync(marker, 'other')), 1)
  assert.match(f.lines.join('\n'), /another send has claimed/)
  assert.equal(readFileSync(marker, 'utf8'), 'other')
  assert.deepEqual(f.pushes(), [])
})

test('a missing marker preserves the local exit', async t => {
  const f = fixture(t, { locks: [held, { held: false }], missing: true })
  const pending = f.send()
  await Promise.resolve()
  unlinkSync(join(f.out, '.walk-send-claim'))
  assert.equal(await pending, 5)
  assert.equal(existsSync(f.out), false)
})

test('a second send cannot claim the same folder before download', async t => {
  const first = fixture(t, { missing: true }), second = fixture(t)
  assert.deepEqual(await Promise.all([first.send(), second.send(first.out)]), [0, 1])
  assert.deepEqual(second.pushes(), [])
})

test('dry run checks the form before a free PC', async t => {
  const f = fixture(t, { args: 'D phone', locks: [{ held: false }], dryRun: true })
  assert.equal(await f.send(), 2)
  assert.match(f.lines.join(), /phone walks/)
  assert.deepEqual(f.calls, [])
})

test('dry run checks local work before reporting the route', async t => {
  const dirty = fixture(t, { dirty: ' M src/a.ts', locks: [{ held: false }], dryRun: true })
  assert.equal(await dirty.send(), 1)
  assert.match(dirty.lines.join(), /unsaved/)
  assert.ok(dirty.calls.every(c => c[0] === 'git'))
  const clean = fixture(t, { locks: [{ held: false }], dryRun: true, missing: true })
  assert.equal(await clean.send(), 5)
  assert.match(clean.lines.join(), /PC is free/)
  assert.equal(clean.calls.at(-1)[0], process.execPath)
  assert.deepEqual(clean.pushes(), [])
  assert.equal(existsSync(clean.out), false)
})

test('dry run reports a short wait without waiting', async t => {
  const f = fixture(t, { locks: [held], dryRun: true })
  assert.equal(await f.send(), 0)
  assert.match(f.lines.join(), /would wait/i)
  assert.ok(f.calls.some(c => c[1] === 'show'))
  assert.deepEqual(f.sleeps, [])
  assert.deepEqual(f.pushes(), [])
})

test('dry run checks the send limit during a short wait', async t => {
  const runs = ['walk/a', 'walk/b'].map(headBranch => ({ headBranch, status: 'in_progress' }))
  const f = fixture(t, { locks: [{ ...held, leftMs: 60_000 }], dryRun: true, runs })
  assert.equal(await f.send(), 3)
  assert.match(f.lines.join(), /would wait.*already on GitHub/i)
  assert.deepEqual(f.sleeps, [])
  assert.deepEqual(f.pushes(), [])
})

test('a free PC keeps unsaved work local', async t => {
  for (const first of [{ held: false }, { ...held, breakable: 'gone' }]) {
    const f = fixture(t, { dirty: ' M src/a.ts', locks: [first], missing: true })
    assert.equal(await f.send(), 5)
    assert.deepEqual(f.calls.map(c => c[0]), [process.execPath])
    assert.deepEqual(f.sleeps, [])
    assert.equal(existsSync(f.out), false)
  }
})

test('unsaved work is refused before waiting for the PC', async t => {
  const f = fixture(t, { dirty: ' M src/a.ts', locks: [held, { held: false }] })
  const code = await f.send()
  assert.equal(f.time(), 0)
  assert.equal(code, 1)
  assert.match(f.lines.join('\n'), /unsaved/)
  assert.deepEqual(f.sleeps, [])
  assert.equal(f.calls[0][0], process.execPath)
  assert.equal(f.calls.filter(c => c[0] === process.execPath).length, 1)
  assert.ok(!f.calls.some(c => c[0] === 'gh'))
})

test('HP_STATE keeps a saved world on the PC', async t => {
  const f = fixture(t)
  const old = process.env.HP_STATE
  process.env.HP_STATE = join(f.out, 'saved.json')
  try {
    assert.equal(await f.send(), 1)
    assert.match(f.lines.join('\n'), /HP_STATE/)
    assert.ok(!f.calls.some(c => c[0] === 'gh'))
    assert.deepEqual(f.pushes(), [])
  } finally {
    if (old === undefined) delete process.env.HP_STATE
    else process.env.HP_STATE = old
  }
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

test('a queue read names every browser and simultaneous sends take only two places', async t => {
  const f = fixture(t, { locks: [{ held: false }], scripts: [script, script] })
  assert.equal(await f.send(), 5)
  assert.deepEqual(f.calls[0].slice(-2), ['--for-walk','2'])
  const root = mkdtempSync(join(tmpdir(), 'sends-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const pc = createPC({ root, lock: join(root, 'lock'), branch: 'test' })
  const runs = [1,2,3].map(() => fixture(t, { pc }))
  assert.deepEqual(await Promise.all(runs.map(x => x.send())), [0,0,3])
  assert.deepEqual(runs[2].pushes(), [])
  assert.deepEqual(pc.snapshot().sends, [])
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

test('the send command has no fixed GitHub address', () => {
  const source = readFileSync(new URL('./walk-send.mjs', import.meta.url), 'utf8')
  assert.equal(source.includes('github.com/'), false)
})

function checkRunWarning(f) {
  const branch = f.calls.find(c => c[1] === 'workflow')[5]
  const warning = f.lines.find(line => /may still be going/.test(line)) || ''
  assert.match(warning, /may still be going/)
  assert.ok(warning.includes(`gh run list --workflow walk-trial.yml --branch ${branch}`), warning)
  return warning
}

test('failed discovery warns where to find the spare branch', async t => {
  const f = fixture(t, { fault: 'list', failures: Infinity })
  await assert.rejects(f.send(), /read failed/)
  checkRunWarning(f)
  assert.equal(f.calls.filter(c => c.includes('--branch')).length, 6)
  assert.deepEqual(f.sleeps.slice(-3), [5000, 5000, 5000])
  assert.deepEqual(f.cancels(), [])
  assert.doesNotMatch(f.lines.join('\n'), /walk it on the PC/)
})

test('a lost reply cancels a run visible ten seconds later', async t => {
  const f = fixture(t, { dispatchError: true, appears: 10_000 })
  await assert.rejects(f.send(), /starting the walk job failed/)
  assert.deepEqual(f.cancels(), ['42'])
  assert.equal(f.time(), 10_000)
  assert.equal(f.calls.filter(c => c[1] === 'workflow').length, 1)
})

test('a dispatch error cancels only the matching run', async t => {
  const f = fixture(t, { dispatchError: true, wrong: [
    { databaseId: 40, headBranch: 'walk/other', headSha: commit }, { databaseId: 41, headSha: 'other' },
  ] })
  await assert.rejects(f.send(), /starting the walk job failed/)
  assert.deepEqual(readdirSync(f.out), ['.walk-send-claim'])
  assert.deepEqual(f.cancels(), ['42'])
  assert.match(f.lines.join('\n'), /cancelled/)
  assert.doesNotMatch(f.lines.join('\n'), /walk it on the PC/)
  assert.equal(f.calls.filter(c => c[1] === 'workflow').length, 1)
})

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
  assert.ok(checkRunWarning(f).includes(url))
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

test('a stop confirmed after ten pending reads returns to the PC', async t => {
  const f = fixture(t, { queued: true, pendingStops: 10 })
  assert.equal(await f.send(), 4)
  assert.deepEqual(f.cancels(), ['42'])
  assert.equal(f.time(), PICKUP_MS + 30_000)
})

test('an accepted stop still needs confirmation before walking locally', async t => {
  const f = fixture(t, { queued: true, stillRunning: true })
  assert.equal(await f.send(), 1)
  assert.equal(f.time(), PICKUP_MS + 87_000)
  assert.deepEqual(f.cancels(), ['42'])
  assert.match(f.lines.join('\n'), /may still be/)
  assert.ok(f.lines.join('\n').includes(url))
})

test('a confirmed late stop returns to the PC', async t => {
  const f = fixture(t, { appears: PICKUP_MS + 5000, queued: true })
  const code = await f.send()
  assert.deepEqual(f.cancels(), ['42'])
  assert.equal(code, 4)
  assert.match(f.lines.join('\n'), /walk it on the PC/)
})

test('an undiscovered run cannot be confirmed stopped', async t => {
  const f = fixture(t, { appears: Infinity })
  assert.equal(await f.send(), 1)
  assert.equal(f.time(), PICKUP_MS + 15_000)
  assert.match(f.lines.join('\n'), /may still be/)
  assert.deepEqual(f.cancels(), [])
})

const retryOnPC = 'a phone part was refused on GitHub — walk this whole script on the PC (D3993); its GitHub pictures may be partial'
const pair = ['scripts/handpass/a.mjs', 'scripts/handpass/b.mjs']
const childMarker = 'script: walks/child.mjs\nwebkit.launch\n'
for (const [name, folders, expected] of [
  ['only the second script is named for Windows job 1', ['walk-trial-windows-1'], pair[1]],
  ['Windows and Linux refusals name each script once in send order',
    ['walk-trial-windows-0/sub', 'walk-trial-linux-1', 'walk-trial-windows-0'], pair.join(', ')],
  ['an unreadable job index uses the marker script', ['walk-trial-windows-unknown'], 'walks/child.mjs'],
]) {
  test(name, async t => {
    const f = fixture(t, { scripts: pair, folders, markers: folders.map(() => childMarker) })
    assert.equal(await f.send(), 4)
    assert.deepEqual(f.lines.filter(line => line.startsWith('a phone part was refused')),
      [retryOnPC.replace('this whole script', expected + ' whole')])
  })
}

for (const [name, conclusion, markers] of [
  ['phone refusal with own exit 1', 'failure', ["webkit.launch\nwalk's own exit: 1\n"]],
  ['phone refusal without an exit line', 'failure', ['webkit.launch\n']],
  ['phone refusal after a successful run', 'success', ['webkit.launch\n']],
  ['two phone refusals with own exit 0', 'failure', ["webkit.launch\nwalk's own exit: 0\n", "hasTouch: true\nwalk's own exit: 0\n"]],
]) {
  test(name + ' sends the whole script back once', async t => {
    const f = fixture(t, { markers, conclusion })
    assert.equal(await f.send(), 4)
    assert.deepEqual(f.cancels(), [])
    assert.doesNotMatch(f.lines.join('\n'), /desktop part failed/)
    assert.deepEqual(f.lines.filter(line => line.includes('a phone part was refused')), [retryOnPC])
    for (const [i, marker] of markers.entries()) {
      const path = join(f.out, 'walk-trial-windows-' + (i + 1), 'PHONE-REFUSED.txt')
      assert.ok(f.lines.slice(0, f.lines.indexOf(retryOnPC)).includes(path + '\n' + marker))
    }
  })
}

test('a failed walk without a phone refusal stays a failure', async t => {
  const f = fixture(t, { conclusion: 'failure' })
  assert.equal(await f.send(), 1)
  assert.ok(f.lines.includes('the walk ran and ended "failure": read its logs in ' + f.out))
  assert.doesNotMatch(f.lines.join('\n'), /a phone part was refused/)
})

test('download reports late pictures once per affected folder, preserving success, failure and phone refusal', async t => {
  const timing = { a: '{"late":true}\n{"late":false}\n{"late":true}\n', b: '{"late":false}\n',
    c: 'partial\n{"late": true}\n' }
  for (const [options, code] of [[{}, 0], [{ conclusion: 'failure' }, 1], [{ markers: ['phone'] }, 4]]) {
    const f = fixture(t, { ...options, timing })
    assert.equal(await f.send(), code)
    const base = join(f.out, 'walk-trial-windows-0')
    assert.deepEqual(f.lines.filter(l => l.startsWith('walk lateness:')).sort(), [
      'walk lateness: 1 late picture in ' + join(base, 'c'),
      'walk lateness: 2 late pictures in ' + join(base, 'a'),
    ])
  }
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

test('A M2 F L6 local answer holds places for redemption',async t=>{
  const root=mkdtempSync(join(tmpdir(),'walk-pool-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const pc=createPC({root,lock:join(root,'lock'),branch:'test',sample:async()=>0,busy:async()=>false})
  await pc.request({type:'walk',places:6})
  const f=fixture(t,{pc,locks:[{held:false}],scripts:Array(6).fill(script)})
  assert.equal(await f.send(),5)
  assert.equal(pc.snapshot().free,0,'local places promised twice')
  assert.equal((await pc.request({type:'walk',places:6,github:true})).answer,'GO-GITHUB')
  const pool=pc.snapshot().held.find(h=>h.pool)
  assert.ok(pool.github && f.lines.join().includes(pool.id))
  const driver=await pc.request({type:'walk',booking:pool.id})
  assert.equal(driver.answer,'GRANTED')
  assert.equal(driver.requested,pool.requested)
  assert.equal(driver.github,true)
  assert.equal(pc.snapshot().free,0)
})
test('F L6 long list can run in local waves',async t=>{
  const root=mkdtempSync(join(tmpdir(),'walk-waves-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const pc=createPC({root,lock:join(root,'lock'),branch:'test',sample:async()=>0,busy:async()=>false})
  const f=fixture(t,{pc,locks:[{held:false}],scripts:Array(13).fill(script)})
  assert.equal(await f.send(),5)
  assert.equal(pc.snapshot().free,0,'no first wave')
})

test('A M3 sender bounds a hung command',async () => {
  assert.match(readFileSync(new URL('./walk-send.mjs',import.meta.url),'utf8').split('const runCommand =')[1].split('\n')[0],/timeout: [1-9]/)
  const { runCommand } = await import('./walk-send.mjs')
  const r = runCommand(process.execPath,['-e','setInterval(()=>{},500)'], {timeout:100})
  assert.equal(r.error?.code,'ETIMEDOUT')
})

test('R2 M5 cutoff during local checks closes WAIT before dispatch',async t=>{
  const root=mkdtempSync(join(tmpdir(),'walk-cutoff-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const pc=createPC({root,lock:join(root,'lock'),branch:'test'})
  const events=[]
  pc.request=async()=>({answer:'WAIT',id:'local'})
  pc.close=id=>events.push('close '+id)
  const f=fixture(t,{pc,locks:[],checkMs:CUTOFF_MS+1,onDispatch:()=>events.push('dispatch')})
  assert.equal(await f.send(),0)
  assert.deepEqual(events,['close local','dispatch'])
  assert.deepEqual(f.cancels(),[])
  assert.equal(f.pushes().length,2)
  assert.equal(pc.snapshot().sends.length,0)
  assert.ok(existsSync(join(f.out,'jobs.json')))
})

test('R3 a busy PC sends once despite a legacy sender in another checkout',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'other checkout-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const path=join(dir,'raptor-port','scripts','ci')
  fs.mkdirSync(path,{recursive:true})
  writeFileSync(join(path,'walk-send.mjs'),'// counts remote runs alone')
  const f=fixture(t,{locks:[{...held,leftMs:null}],worktrees:'worktree '+dir+'\0HEAD 123\0\0'})
  assert.equal(await f.send(),0,f.lines.join('\n'))
  assert.deepEqual(f.pushes().map(args=>args.includes('--delete')), [false,true])
  assert.equal(f.calls.filter(c=>c[1]==='workflow' && c[2]==='run').length,1)
  assert.ok(!f.calls.some(c=>c[1]==='worktree'))
})
