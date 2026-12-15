/* THE LOCK'S EXPECTED FINISH ([PC-PLACES] step 1, his D3993, 13 Dec 26). A chat finding the PC lock held had only the
   holder's name and start time, so "will it be free within about 2½ minutes?" — the line his D3993 draws between
   waiting and sending a finished walk to GitHub — was a guess. Now each hold may name its kind, a successful run records
   how long that kind took, and the expected finish is the median of the same kind's last five holds: a measurement,
   never the holder's guess (the three blind reads of 13 Dec 26). No kind, no history, or past its time: unknown. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, appendFileSync, utimesSync } from 'node:fs'
import { createServer } from 'node:net'
import { pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { breakReason, expectedLeftMs, historyFile, holderGone, kindOf, noteChild, readHistory, release, releaseIfMine, STALE_MS, status, tryTake, typicalMs } from '../../scripts/gatelock.mjs'

const GL = resolve(__dirname, '../../scripts/gatelock.mjs')
const dirs: string[] = []
const fresh = () => {
  const d = mkdtempSync(join(tmpdir(), 'gl-expect-'))
  dirs.push(d)
  const lock = join(d, 'lock')
  vi.stubEnv('RAPTOR_GATE_LOCK', lock)
  vi.stubEnv('RAPTOR_PC_RECORD', lock + '.record')
  vi.stubEnv('NODE_OPTIONS', '--import=' + pathToFileURL(resolve('scripts/pc-test-cpu.mjs')).href)
  vi.stubEnv('RAPTOR_GATE_HISTORY', lock + '.history.jsonl')
  vi.stubEnv('CLAUDE_CODE_HOST_SESSION_ID', 'test-owner')
  return lock
}
// The merge lock: the only lock still taken by hand (ownership plan piece 7, his D4032). Release rules apply
// to it and to older branches' hand locks alike, so the release tests below use it.
const freshMerge = () => {
  const lock = join(dirname(fresh()), '.raptor-merge-lock')
  vi.stubEnv('RAPTOR_GATE_LOCK', lock)
  return lock
}
afterEach(() => {
  vi.unstubAllEnvs()
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true })
})
const h = (kind: string, ms: number) => ({ kind, ms, ended: '2026-12-13T00:00:00.000Z' })
const cli = (lock: string, args: string[], extra = {}, cwd = process.cwd()) => spawnSync(process.execPath, [GL, ...args], {
  cwd,
  env: { ...process.env, ...extra, RAPTOR_GATE_LOCK: lock, RAPTOR_GATE_HISTORY: historyFile(lock) },
  encoding: 'utf8', timeout: 20_000,
})

// A disposable checkout with a symbolic HEAD, even when the test runner itself is detached.
function checkout(lock: string, branch: string) {
  const cwd = lock + '-checkout'
  for (const dir of ['objects', 'refs']) mkdirSync(join(cwd, '.git', dir), { recursive: true })
  writeFileSync(join(cwd, '.git', 'HEAD'), 'ref: refs/heads/' + branch + '\n')
  return cwd
}

describe('manual release', () => {
  // Ownership plan piece 6 (D4030): a hold caught between "starting" and its command's number is never judged gone by
  // process checks — only the two-hour age rule, or a forced release after missed beats, clears it.
  it('P6 F4 a hold caught starting its command is never judged gone by process checks', () => {
    const lock = fresh()
    expect(tryTake('b — x', lock, 999999999, 'k')).toBe(true)
    const file = join(lock, 'owner.txt')
    appendFileSync(file, 'child-pid: starting\n')
    const s = status(lock)!
    expect.soft(holderGone(s)).toBe(false)
    expect.soft(breakReason(s)).toBeNull()
    const r = cli(lock, ['release'])
    expect.soft(r.status, r.stdout).toBe(1)
    expect.soft(status(lock)?.owner).toBe(s.owner)
    const old = new Date(Date.now() - STALE_MS - 60_000)
    utimesSync(lock, old, old)
    expect.soft(breakReason(status(lock))).toBe('stale')
    appendFileSync(file, 'child-pid: 999999998\n')
    expect(holderGone(status(lock))).toBe(true)
  })

  it('the last gate keeps the lock after its holder dies', () => {
    const lock = fresh()
    expect(tryTake('b — x', lock, 999999999, 'k')).toBe(true)
    const file = join(lock, 'owner.txt')
    appendFileSync(file, 'child-pid: 999999998\nchild-pid: ' + process.pid + '\n')
    const s = status(lock)!
    expect.soft(holderGone(s)).toBe(false)
    expect.soft(breakReason(s)).toBeNull()
    const r = cli(lock, ['release', '--failed'])
    expect(r.status, r.stdout).toBe(1)
    expect(status(lock)?.owner).toBe(s.owner)
    appendFileSync(file, 'child-pid: 999999997\n')
    expect(holderGone(status(lock))).toBe(true)
  })

  it('an old run cannot add a child to a retaken lock', () => {
    const lock = fresh()
    expect(tryTake('a — x', lock, process.pid)).toBe(true)
    // A surely-dead number: a small one like 123 can be a live system process on Linux,
    // and the live-child refusal then keeps the lock (GitHub's run, 14 Dec 26).
    noteChild({ pid: 999999998 }, lock, process.pid)
    expect(status(lock)?.owner).toContain('child-pid: 999999998')
    expect(releaseIfMine(lock)).toBe(true)
    expect(tryTake('b — y', lock, 999999999)).toBe(true)
    const owner = status(lock)!.owner
    noteChild({ pid: 456 }, lock, process.pid)
    expect(status(lock)?.owner).toBe(owner)
  })

  for (const [owner, caller] of [['unknown', 's2'], ['s1', 'unknown']]) {
    it('branch decides for ' + owner + ' owner and ' + caller + ' caller', () => {
      const lock = fresh(), env = { CLAUDE_CODE_HOST_SESSION_ID: caller }
      vi.stubEnv('CLAUDE_CODE_HOST_SESSION_ID', owner)
      expect(tryTake('claude/other — x', lock, null, 'k')).toBe(true)
      const r = cli(lock, ['release'], env, checkout(lock, 'claude/here'))
      expect(r.status, r.stdout).toBe(1)
      expect(r.stdout).toContain('--force')
      expect(existsSync(lock)).toBe(true)
      expect(cli(lock, ['release'], env, checkout(lock, 'claude/other')).status).toBe(0)
      expect(existsSync(lock)).toBe(false)
      expect(readHistory(historyFile(lock)).map(x => x.kind)).toEqual(['k'])
    })
  }

  const sessionless = { CLAUDE_CODE_HOST_SESSION_ID: '', CLAUDE_CODE_SESSION_ID: '' }
  for (const [who, reason] of [
    ['chat 383 — walk', "; its owner line does not start with '<branch> — ', so this checkout cannot tell it is yours — use --force only if it is"],
    ['claude/other — x', ' on another branch. Use --force only if its work has ended.'],
  ]) {
    it('a sessionless release explains the branch check for ' + who, () => {
      const lock = freshMerge(), cwd = checkout(lock, 'claude/here')
      expect(cli(lock, ['take', who], {}, cwd).status).toBe(0)
      const owner = status(lock)!.owner
      expect(owner).toContain('session: test-owner')
      const r = cli(lock, ['release'], sessionless, cwd)
      expect(r.status).toBe(1)
      expect(status(lock)?.owner).toBe(owner)
      expect(r.stdout).toContain('held by ' + who + reason)
    })
  }

  for (const who of ['chat 383 — traffic walk', 'claude/x - hyphen walk']) {
    it('a sessionless release explains the owner line for ' + who, () => {
      const lock = freshMerge(), cwd = checkout(lock, 'claude/x')
      expect(cli(lock, ['take', who], sessionless, cwd).status).toBe(0)
      expect(status(lock)?.owner).toContain('session: unknown')
      const r = cli(lock, ['release'], sessionless, cwd)
      expect(r.status).toBe(1)
      expect(existsSync(lock)).toBe(true)
      expect(r.stdout).toContain(`held by ${who}; its owner line does not start with '<branch> — ', so this checkout cannot tell it is yours — use --force only if it is`)
    })
  }

  it('forced release across branches records nothing', () => {
    const lock = fresh()
    vi.stubEnv('CLAUDE_CODE_HOST_SESSION_ID', 'unknown')
    expect(tryTake('claude/other — x', lock, null, 'k')).toBe(true)
    expect(cli(lock, ['release', '--force'], {}, checkout(lock, 'claude/here')).status).toBe(0)
    expect(existsSync(lock)).toBe(false)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('only the same known session releases its merge lock on a shared branch', () => {
    const lock = freshMerge(), cwd = checkout(lock, 'claude/here')
    expect(cli(lock, ['take', 'claude/here — merge 967'], {}, cwd).status).toBe(0)
    expect(cli(lock, ['release'], { CLAUDE_CODE_HOST_SESSION_ID: 's2' }, cwd).status).toBe(1)
    expect(existsSync(lock)).toBe(true)
    expect(cli(lock, ['release'], {}, cwd).status).toBe(0)
    expect(existsSync(lock)).toBe(false)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('force clears a reused holder number only after missed beats', () => {
    const lock = fresh()
    expect(tryTake('b — x', lock, process.pid, 'k')).toBe(true)
    expect(cli(lock, ['release', '--force']).status).toBe(1)
    const old = new Date(Date.now() - 600_000)
    utimesSync(lock, old, old)
    expect(cli(lock, ['release']).status).toBe(1)
    expect(cli(lock, ['release', '--force']).status).toBe(0)
    expect(existsSync(lock)).toBe(false)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('force finds no lock if the holder releases during the live check', () => {
    const lock = fresh()
    expect(tryTake('claude/here — walk', lock, process.pid)).toBe(true)
    // The probe happens after reading the owner and before checking the last beat.
    const probe = vi.spyOn(process, 'kill').mockImplementationOnce(() => {
      releaseIfMine(lock)
      return true
    })
    try {
      expect(release(lock, false, null, { force: true })).toBe(false)
      expect(probe).toHaveBeenCalledWith(process.pid, 0)
      expect(existsSync(lock)).toBe(false)
    } finally { probe.mockRestore() }
  })

  it('force cannot clear a live last gate after missed beats', () => {
    const lock = fresh()
    expect(tryTake('b — x', lock, 999999999, 'k')).toBe(true)
    appendFileSync(join(lock, 'owner.txt'), 'child-pid: 999999998\nchild-pid: ' + process.pid + '\n')
    const old = new Date(Date.now() - 600_000)
    utimesSync(lock, old, old)
    expect(cli(lock, ['release', '--force']).status).toBe(1)
    expect(existsSync(lock)).toBe(true)
  })
})

describe('the lock’s expected finish', () => {
  it('two failed commands leave the next estimate unknown', () => {
    const lock = fresh()
    for (let i = 0; i < 2; i++) {
      expect(cli(lock, ['exec', 'a — x', '--kind', 'k', '--', 'node -e "process.exit(1)"']).status).toBe(1)
      expect(existsSync(lock)).toBe(false)
    }
    expect(tryTake('b — x', lock, null, 'k')).toBe(true)
    expect(expectedLeftMs(status(lock), readHistory(historyFile(lock)))).toBeNull()
  })

  it('a busy port releases without a measurement', async () => {
    const lock = fresh(), server = createServer()
    await new Promise<void>(ready => server.listen(0, '127.0.0.1', ready))
    try {
      const address = server.address()
      if (!address || typeof address === 'string') throw new Error('no test port')
      const r = cli(lock, ['exec', 'a — x', '--', 'node -e 0 test:e2e'], { E2E_PORT: String(address.port) })
      expect(r.stdout).toMatch(/already answering/)
      expect(r.status).toBe(1)
      expect(existsSync(lock)).toBe(false)
      expect(readHistory(historyFile(lock))).toEqual([])
    } finally { server.close() }
  })

  it('commands differing past character 120 have separate kinds', () => {
    const lock = fresh()
    const commands = ['a', 'b'].map(end => 'node -e 0 ' + 'x'.repeat(120) + end)
    for (const cmd of commands) expect(cli(lock, ['exec', 'a — x', '--', cmd]).status).toBe(0)
    expect(readHistory(historyFile(lock)).map(x => x.kind)).toEqual(commands)
  })

  it('release --failed frees a manual hold without recording it', () => {
    const lock = fresh()
    expect(tryTake('a — x', lock, null, 'k')).toBe(true)
    expect(cli(lock, ['release', '--failed']).status).toBe(0)
    expect(existsSync(lock)).toBe(false)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  for (const live of ['holder', 'child']) {
    it('manual release protects a live ' + live, () => {
      const lock = fresh()
      vi.stubEnv('CLAUDE_CODE_HOST_SESSION_ID', 'one')
      expect(tryTake('b — x', lock, live === 'holder' ? process.pid : 999999999, 'k')).toBe(true)
      if (live === 'child') appendFileSync(join(lock, 'owner.txt'), 'child-pid: ' + process.pid + '\n')
      const owner = status(lock)!.owner
      expect(holderGone({ owner })).toBe(false)
      for (const flags of [[], ['--force']]) {
        const r = cli(lock, ['release', ...flags], { CLAUDE_CODE_HOST_SESSION_ID: 'two' })
        expect(r.status, r.stdout).toBe(1)
        expect(r.stdout).toContain('b — x')
        expect(status(lock)?.owner).toBe(owner)
        expect(readHistory(historyFile(lock))).toEqual([])
      }
    })
  }

  it('a live child alone prevents forced release', () => {
    const lock = fresh()
    mkdirSync(lock)
    writeFileSync(join(lock, 'owner.txt'), 'b — x\nsession: one\nchild-pid: ' + process.pid + '\n')
    const r = cli(lock, ['release', '--force'], { CLAUDE_CODE_HOST_SESSION_ID: 'two' })
    expect(r.status, r.stdout).toBe(1)
    expect(r.stdout).toContain('b — x')
    expect(existsSync(lock)).toBe(true)
  })

  it('a manual release of a stopped run records nothing', () => {
    const lock = fresh()
    vi.stubEnv('CLAUDE_CODE_HOST_SESSION_ID', 'one')
    expect(tryTake('a — x', lock, 999999999, 'k')).toBe(true)
    expect(cli(lock, ['release'], { CLAUDE_CODE_HOST_SESSION_ID: 'two' }).status).toBe(0)
    expect(existsSync(lock)).toBe(false)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('release succeeds when there is no lock', () => {
    const lock = fresh()
    const r = cli(lock, ['release'])
    expect(r.status, r.stdout).toBe(0)
    expect(r.stdout.trim()).toBe('gatelock: no lock to release')
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('release leaves a newly made ownerless folder alone', () => {
    const lock = fresh()
    mkdirSync(lock)
    const r = cli(lock, ['release'])
    expect(existsSync(lock)).toBe(true)
    expect(r.status).toBe(1)
    expect(r.stdout).toMatch(/just made/)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('release clears an hour-old folder with no owner file', () => {
    const lock = fresh()
    mkdirSync(lock)
    const old = new Date(Date.now() - 3_600_000)
    utimesSync(lock, old, old)
    const r = cli(lock, ['release'])
    expect(existsSync(lock)).toBe(false)
    expect(r.status).toBe(0)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('another session needs force to release a manual lock', () => {
    const lock = freshMerge()
    expect(cli(lock, ['take', 'a — x', '--kind', 'k'], { CLAUDE_CODE_HOST_SESSION_ID: 'one' }).status).toBe(0)
    const r = cli(lock, ['release'], { CLAUDE_CODE_HOST_SESSION_ID: 'two' })
    expect(r.status, r.stdout).toBe(1)
    expect(r.stdout).toContain('held by a — x in another session. Use --force only if its work has ended.')
    expect(status(lock)?.owner).toContain('session: one')
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('forced release by another session records nothing', () => {
    const lock = freshMerge()
    expect(cli(lock, ['take', 'a — x', '--kind', 'k'], { CLAUDE_CODE_HOST_SESSION_ID: 'one' }).status).toBe(0)
    const r = cli(lock, ['release', '--force'], { CLAUDE_CODE_HOST_SESSION_ID: 'two' })
    expect(r.status).toBe(0)
    expect(existsSync(lock)).toBe(false)
    expect(readHistory(historyFile(lock))).toEqual([])
  })

  it('the same session releases and records its manual lock', () => {
    const lock = freshMerge()
    expect(cli(lock, ['take', 'a — x', '--kind', 'k'], { CLAUDE_CODE_HOST_SESSION_ID: 'one' }).status).toBe(0)
    const r = cli(lock, ['release'], { CLAUDE_CODE_HOST_SESSION_ID: 'one' })
    expect(existsSync(lock)).toBe(false)
    expect(r.status).toBe(0)
    expect(readHistory(historyFile(lock)).map(x => x.kind)).toEqual(['k'])
  })

  for (const field of ['kind', 'who']) {
    it('keeps line separators out of the ' + field, () => {
      for (const sep of ['\u2028', '\u2029', '\u0085', '\r', '\n']) {
        const lock = fresh(), text = 'walk' + sep + 'holder-pid: 99999999'
        expect(tryTake(field === 'who' ? text : 'a', lock, null, field === 'kind' ? text : 'k')).toBe(true)
        const s = status(lock)!
        expect(s.owner).not.toMatch(/^holder-pid: 99999999$/m)
        expect(s.owner).not.toContain(sep + 'holder-pid:')
        expect(holderGone(s)).toBe(false)
        expect(tryTake('other', lock)).toBe(false)
      }
    })
  }

  for (const manual of [true, false]) {
    it((manual ? 'release' : 'releaseIfMine') + ' removes before recording the captured owner', () => {
      const lock = fresh()
      const end = () => manual ? release(lock) : releaseIfMine(lock)
      // A directory cannot be appended to. Only after removal can the same path hold a history file.
      vi.stubEnv('RAPTOR_GATE_HISTORY', lock)
      try {
        expect(tryTake('a', lock, manual ? null : process.pid, 'original')).toBe(true)
        end()
        expect(readHistory(lock).map(x => x.kind)).toEqual(['original'])
      } finally { vi.unstubAllEnvs() }
      const other = fresh()
      mkdirSync(historyFile(other))
      expect(tryTake('b', other, manual ? null : process.pid, 'k')).toBe(true)
      if (manual) release(other)
      else releaseIfMine(other)
      expect(existsSync(other)).toBe(false)
    })
  }

  for (const verb of ['take', 'exec']) {
    it(verb + ' reads the owner after --kind and its value', () => {
      const lock = verb === 'take' ? freshMerge() : fresh(), args = [verb, '--kind', 'k', 'b — x']
      if (verb === 'exec') args.push('--', 'node -e "console.log(require(\'fs\').readFileSync(process.env.RAPTOR_GATE_LOCK+\'/owner.txt\',\'utf8\'))"')
      const r = cli(lock, args)
      expect(r.status, r.stderr).toBe(0)
      const owner = verb === 'exec' ? r.stdout : readFileSync(join(lock, 'owner.txt'), 'utf8')
      expect(owner.split(/\r?\n/)[0]).toBe('b — x')
      expect(owner).toMatch(/^kind: k$/m)
    })
  }

  it('a hold names its kind in the owner file; without one it has none', () => {
    const a = fresh()
    expect(tryTake('claude/a — the traffic walk', a, null, 'walk: traffic six')).toBe(true)
    expect(kindOf(status(a))).toBe('walk: traffic six')
    const b = fresh()
    expect(tryTake('claude/b — unit', b)).toBe(true)
    expect(kindOf(status(b))).toBeNull()
  })

  it('the typical length is the median of the same kind’s last five holds, nothing else', () => {
    const hist = [h('walk', 999_000), h('walk', 100_000), h('walk', 300_000), h('gates', 5_000), h('walk', 200_000), h('walk', 400_000), h('walk', 500_000)]
    expect(typicalMs('walk', hist), 'the oldest of six is left out').toBe(300_000)
    expect(typicalMs('walk', hist.slice(1, 3))).toBe(200_000)
    expect(typicalMs('gates', hist)).toBe(5_000)
    expect(typicalMs('smoke', hist), 'no history: unknown').toBeNull()
    expect(typicalMs(null, hist), 'no kind: unknown').toBeNull()
  })

  it('the expected time left is its start plus the typical length; unknown with no kind or no history', () => {
    const lock = fresh()
    tryTake('claude/a — walk', lock, null, 'walk')
    const s = status(lock)!
    const started = Date.parse(/^started: (.+)$/m.exec(s.owner)![1])
    expect(expectedLeftMs(s, [h('walk', 600_000)], started + 60_000)).toBe(540_000)
    expect(expectedLeftMs(s, [h('walk', 600_000)], started + 700_000), 'past its time: negative, overdue').toBe(-100_000)
    expect(expectedLeftMs(s, [], started)).toBeNull()
    const other = fresh()
    tryTake('claude/b — unit', other)
    expect(expectedLeftMs(status(other)!, [h('walk', 600_000)])).toBeNull()
  })

  it('a release records how long the kind took beside the lock; a hold with no kind records nothing', () => {
    const lock = fresh()
    tryTake('claude/a — walk', lock, null, 'walk')
    release(lock)
    expect(existsSync(lock)).toBe(false)
    const rec = readHistory(historyFile(lock))
    expect(rec).toHaveLength(1)
    expect(rec[0].kind).toBe('walk')
    expect(rec[0].ms).toBeGreaterThanOrEqual(0)
    expect(rec[0].ms).toBeLessThan(60_000)
    const bare = fresh()
    tryTake('claude/b — unit', bare)
    release(bare)
    expect(existsSync(historyFile(bare))).toBe(false)
  })

  it('a damaged history line is skipped, never fatal', () => {
    const lock = fresh()
    writeFileSync(historyFile(lock), '{"kind":"walk","ms":1000}\nnot json\n{"kind":"walk","ms":3000}\n')
    expect(readHistory(historyFile(lock)).map((x: { ms: number }) => x.ms)).toEqual([1000, 3000])
    expect(readHistory(join(lock, 'nowhere.jsonl'))).toEqual([])
  })

  it('status says when the holder is expected to finish, or that it cannot tell', () => {
    const lock = fresh()
    const env = { ...process.env, RAPTOR_GATE_LOCK: lock }
    const run = (...a: string[]) => spawnSync(process.execPath, [GL, ...a], { env, encoding: 'utf8' })
    expect(run('status').stdout.trim()).toMatch(/^free\r?\nplaces: 0 held, 12 free, 2 held back · light: 0\/4/)
    tryTake('claude/a — walk', lock, null, 'walk')
    expect(run('status').stdout).toMatch(/finish time unknown/)
    writeFileSync(historyFile(lock), JSON.stringify(h('walk', 10 * 60_000)) + '\n')
    expect(run('status').stdout).toMatch(/expected to finish in about (9|10) min/)
    const j = JSON.parse(run('status', '--json').stdout)
    expect(j.held).toBe(true)
    expect(j.started).toBe(Date.parse(/^started: (.+)$/m.exec(status(lock)!.owner)![1]))
    expect(j.kind).toBe('walk')
    expect(j.leftMs).toBeGreaterThan(8 * 60_000)
    expect(j.breakable).toBeNull()
  })

  it('take and exec accept --kind; exec names its command as the kind when none is given', () => {
    const lock = fresh()
    const env = { ...process.env, RAPTOR_GATE_LOCK: lock }
    const r = spawnSync(process.execPath, [GL, 'exec', 'claude/a — echo', '--', 'node -e "process.exit(0)"'], { env, encoding: 'utf8' })
    expect(r.status).toBe(0)
    const rec = readHistory(historyFile(lock))
    expect(rec).toHaveLength(1)
    expect(rec[0].kind).toBe('node -e "process.exit(0)"')
    const r2 = spawnSync(process.execPath, [GL, 'exec', 'claude/a — echo', '--kind', 'a quick one', '--', 'node -e "process.exit(0)"'], { env, encoding: 'utf8' })
    expect(r2.status).toBe(0)
    expect(readHistory(historyFile(lock)).map((x: { kind: string }) => x.kind)).toEqual(['node -e "process.exit(0)"', 'a quick one'])
    expect(readFileSync(historyFile(lock), 'utf8').split('\n').filter(Boolean)).toHaveLength(2)
  })
})
