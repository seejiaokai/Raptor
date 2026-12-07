#!/usr/bin/env node
/* PUBLISH THE TRIAL APP TO HIS TEST ENVIRONMENT — the ONE way it is sent ([M365-HOSTING-TRIAL], the plan's T4; his
   D3366, 6 Dec 26: the agent publishes each new version itself, after he has signed in once on his PC in a private
   window, and before every publish its checking script confirms the signed-in account and the environment are his
   test ones, stopping without publishing if either is not; his work account and environment never a target — D3364,
   D3076).

     npm run publish:powerapps -- check   the checks only; nothing is sent
     npm run publish:powerapps -- init    once: `pa app init` against the test environment (writes power.config.json)
     npm run publish:powerapps -- push    builds the Power Apps build afresh, then `pa app push`
     npm run publish:powerapps -- share   once, after the first push: the member test account, play access

   Before EVERY send (init, push, share), read fresh each time, never remembered from an earlier step:
     1. the private file (raptor-port/.env.powerapps.local, ignored by git) — every name present, no made-up value;
     2. `pa auth status --json` — his test admin alone, in the test tenant (scripts/pa-publish-lib.mjs checkAuth);
     3. power.config.json — the test environment, the header shown (checkConfig); for init, the environment is passed
        from the private file and the file it writes is checked straight after.
   The tool runs with every setting that could pick another account or a service sign-in removed, and the test
   environment set by its own documented name (childEnv). After each send, `git status` must list nothing it did not
   list before: whatever the tool wrote, git would not offer it for a commit (the plan's T4; the project is public).

   The agent never sees or types a password; no service key is used. Microsoft's tool (`pa`, npm
   @microsoft/power-apps-cli, Node 22 or newer) is installed by him at an exact version; its version is printed on
   every run, to be recorded. Exit 0 = done (or, for check, every check held); 1 = refused or failed, the reason said. */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { GUID, checkAuth, checkConfig, childEnv, newlyListed, parsePrivate } from './pa-publish-lib.mjs'

const HERE = resolve(fileURLToPath(import.meta.url), '../..') // raptor-port/
const COMMANDS = ['check', 'init', 'push', 'share']

function realDeps() {
  return {
    root: HERE,
    env: process.env,
    log: s => console.log(s),
    exists: p => existsSync(p),
    readFile: p => readFileSync(p, 'utf8'),
    // Windows installs `pa` as pa.cmd, which Node starts only through a shell. Every part of the line is a fixed word or
    // a value already checked to be an id (GUID), so nothing typed by anyone reaches the shell.
    run(cmd, args, opts = {}) {
      const line = [cmd, ...args].join(' ')
      const r = spawnSync(line, {
        cwd: opts.cwd || HERE,
        env: opts.env || process.env,
        shell: true,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        timeout: opts.timeout || 10 * 60 * 1000,
      })
      return { status: r.status ?? 1, stdout: r.stdout || '', stderr: r.stderr || (r.error ? String(r.error.message) : '') }
    },
  }
}

export function main(argv, deps = realDeps()) {
  const cmd = argv[0]
  const say = deps.log
  const stop = why => {
    say(`STOPPED — nothing sent. ${why}`)
    return 1
  }
  if (!COMMANDS.includes(cmd)) return stop(`say which step: ${COMMANDS.join(', ')}`)

  const privatePath = resolve(deps.root, '.env.powerapps.local')
  const configPath = resolve(deps.root, 'power.config.json')
  const repoRoot = resolve(deps.root, '..')

  const readPrivate = () => {
    if (!deps.exists(privatePath)) return { error: 'the private file .env.powerapps.local is not there — copy .env.powerapps.example to it and fill in his test tenant\'s values' }
    return parsePrivate(deps.readFile(privatePath))
  }
  let p = readPrivate()
  if (p.error) return stop(p.error)
  // belt and braces: the values below reach a command line, so each is re-checked to be an id
  for (const n of ['PA_ENVIRONMENT_ID', 'PA_MEMBER_OBJECT_ID']) if (!GUID.test(p.values[n])) return stop(`${n} is not an id`)

  const env = () => childEnv(deps.env, p.values)
  const pa = (args, timeout) => deps.run('pa', args, { cwd: deps.root, env: env(), timeout })

  const ver = pa(['--version'], 60 * 1000)
  if (ver.status !== 0) return stop('Microsoft\'s publishing tool (pa) is not installed or does not start — he installs it first (the plan\'s §0.5)')
  say(`publishing tool version: ${ver.stdout.trim()}`)

  // the checks, read fresh: called immediately before every send
  const accountOk = () => {
    p = readPrivate()
    if (p.error) return p.error
    const s = pa(['auth', 'status', '--json'], 2 * 60 * 1000)
    if (s.status !== 0) return 'the publishing tool could not say who is signed in'
    const a = checkAuth(s.stdout, p.values)
    return a.ok ? null : a.why
  }
  const configOk = () => {
    if (!deps.exists(configPath)) return 'power.config.json is not there — run the init step first'
    const c = checkConfig(deps.readFile(configPath), p.values)
    return c.ok ? null : c.why
  }
  const gitList = () => {
    const r = deps.run('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repoRoot, timeout: 5 * 60 * 1000 })
    return r.status === 0 ? r.stdout : null
  }
  // one send: the checks immediately before it, then the git listing before and after
  const send = (what, args, checkConfigFirst) => {
    const why = accountOk() || (checkConfigFirst ? configOk() : null)
    if (why) return { stopped: why }
    const before = gitList()
    if (before === null) return { stopped: 'git status could not be read, so what the tool writes could not be checked' }
    say(`sending: ${what}`)
    const r = pa(args)
    if (r.stdout.trim()) say(r.stdout.trim())
    if (r.status !== 0) return { failed: `${what} failed (the tool's own words: ${(r.stderr || r.stdout).trim().slice(0, 600)})` }
    const after = gitList()
    const added = after === null ? null : newlyListed(before, after)
    if (added === null) return { failed: `${what} was sent, but git status could not be read after it — check it by hand before any commit` }
    if (added.length) return { failed: `${what} was sent, but the tool wrote files git would commit — do NOT commit them; tell him:\n  ${added.join('\n  ')}` }
    return { ok: true }
  }
  const finish = r => {
    if (r.stopped) return stop(r.stopped)
    if (r.failed) {
      say(`FAILED — ${r.failed}`)
      return 1
    }
    return 0
  }

  if (cmd === 'check') {
    const why = accountOk() || configOk()
    if (why) return stop(why)
    say('every check held: his test admin alone is signed in, and power.config.json points at his test environment')
    return 0
  }

  if (cmd === 'init') {
    if (deps.exists(configPath)) return stop('power.config.json is already there — the app is set up; publish with the push step')
    const r = send('the set-up of the app on his test environment (pa app init)', [
      'app', 'init', '--display-name', 'Raptor', '--environment-id', p.values.PA_ENVIRONMENT_ID, '--build-path', './dist-powerapps',
    ], false)
    if (r.stopped || r.failed) return finish(r)
    // the file it wrote must point where it was told: checked straight after, before any push can use it
    const after = configOk()
    if (after) {
      say(`FAILED — the set-up ran, but ${after}. Nothing more is sent; power.config.json is to be looked at and deleted`)
      return 1
    }
    say('set up: power.config.json points at his test environment. Next: the push step')
    return 0
  }

  if (cmd === 'push') {
    const pre = configOk()
    if (pre) return stop(pre)
    // a fresh build every time, so an old one is never what goes out
    say('building the Power Apps build afresh')
    const b = deps.run('npm', ['run', 'build:powerapps'], { cwd: deps.root, timeout: 15 * 60 * 1000 })
    if (b.status !== 0) return stop(`the Power Apps build failed (${(b.stderr || b.stdout).trim().slice(-600)})`)
    const r = send('the new version (pa app push)', ['app', 'push', '--non-interactive'], true)
    if (!r.stopped && !r.failed) say('published. The address it printed above (if any) is the one to open — on a phone, the /play/e/…/app/… form')
    return finish(r)
  }

  // share: the member test account, play access only
  const r = send('play access for the member test account (pa app share)', [
    'app', 'share', '--principal', p.values.PA_MEMBER_OBJECT_ID, '--access', 'play',
  ], true)
  if (!r.stopped && !r.failed) say('shared: the member test account may open the app')
  return finish(r)
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  process.exitCode = main(process.argv.slice(2))
}
