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

   EVERY RUN ENDS WITH ONE LOUD LINE — `DONE — …`, `STOPPED — …` (refused; nothing was sent) or `FAILED — …`
   (something was sent, or may have been, and a check after it did not hold). Read that line, never the exit code
   alone: silence is not success. (The first version, started through a linked folder, did nothing, printed nothing and
   exited 0 — its "am I the script being run" line compared a path with links resolved against one without.)

   ONE SEND (init, push, share), every step read fresh each time and nothing remembered from an earlier step:
     1. the private file (raptor-port/.env.powerapps.local, ignored by git) — every name present once, no made-up
        value, the sign-in name on a test tenant's own domain; the send's own words are built from THIS read;
     2. git: nothing uncommitted anywhere in the project — "commit first: only committed work is published". So what
        goes out is a commit a reader could have read, and whatever git lists after the send is the tool's;
     3. power.config.json — the test environment, the Power Apps build's folder, the header shown (checkConfig); init
        has none yet: the environment is passed from the private file and the file it writes is checked straight after;
     4. for a push, the build just made: every file of dist-powerapps/ searched for each private value raw;
     5. Microsoft's public sign-in discovery for the sign-in name's domain — the tenant it names must be the private
        file's, so the file cannot vouch for itself (checkDiscovery);
     6. the account, asked twice: `pa auth status --json` (checkAuth) and `pa auth status` in words, the one answer
        Microsoft documents (checkAuthWords) — his test admin, alone;
     7. THE SEND — nothing sits between step 6 and it;
     8. the account again, both answers, whether the send worked, failed or was stopped: `pa app init` signs in by
        itself when it judges nobody is, and a sign-in or a switch during a long push would otherwise go unseen;
     9. git again, on every path out: any line it lists now is a file the tool wrote that git would commit — FAILED,
        naming them. After init, the IGNORED files new under raptor-port/ are listed too, names only (the plan's
        `git status --short --ignored`): where the tool put things on disk.

   The tool runs with every inherited setting of its own removed, and the test environment and the build's folder set
   by its own documented names (childEnv). The build runs with the private names and every VITE_ name removed from its
   settings, so it reads the private file, not his shell (buildEnv). Which `pa` runs is found once (`where pa`), refused
   if it lies inside the project, and run by its full path. Everything printed — the tool's own lines and error words
   too — has each private value replaced by a word for it (mask); the published address goes to him in the chat only.

   A send has a time limit, and on it the tool ITSELF is stopped, its whole family of processes — the first version
   stopped only the shell that started it, and the tool went on to finish the send after the script had said "failed".

   The agent never sees or types a password; no service key is used. Microsoft's tool (`pa`, npm
   @microsoft/power-apps-cli, Node 22 or newer) is installed by him at an exact version. Its path and version are
   printed on every run, to be recorded; the version is NOT yet compared with anything — his install is still to come,
   and the version to hold it to is pinned after it. Exit 0 = `DONE`; 1 = `STOPPED` or `FAILED`, the reason said. */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  BUILD_DIR, GUID, buildEnv, checkAuth, checkAuthWords, checkConfig, checkDiscovery, childEnv, discoveryUrl, isInside,
  mask, newlyListed, parsePrivate, pickTool, privateValuesIn, signinDomain,
} from './pa-publish-lib.mjs'

const HERE = resolve(fileURLToPath(import.meta.url), '../..') // raptor-port/
const COMMANDS = ['check', 'init', 'push', 'share']
const MINUTE = 60 * 1000

/** Ends a process and everything it started. On Windows the process Node starts is the shell, and ending the shell
 *  alone leaves the tool under it running (shown by the read of 8 Dec 26) — taskkill /T takes the tree. Elsewhere the
 *  child leads its own process group (spawned detached), and the group is signalled. */
export function killTree(pid) {
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore' })
    else process.kill(-pid, 'SIGKILL')
  } catch {
    // already gone
  }
}

/** Runs one command line and resolves — never rejects — with { status, stdout, stderr, timedOut }. Through a shell,
 *  because Windows installs `pa` as pa.cmd, which Node starts no other way; every part of the line is a fixed word,
 *  a value checked to be an id (GUID), or the tool's own path, quoted and checked for the characters a shell acts on,
 *  so nothing typed by anyone reaches the shell. Standard input is closed: a prompt fails at once rather than waiting
 *  for an answer nobody is there to give. On the time limit the whole tree is ended (killTree) and `timedOut` is set. */
export function runCommand(cmd, args, opts = {}) {
  return new Promise(done => {
    const child = spawn([cmd, ...args].join(' '), {
      cwd: opts.cwd || HERE,
      env: opts.env || process.env,
      shell: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
      windowsHide: true,
    })
    let stdout = ''
    let stderr = ''
    let timedOut = false
    let settled = false
    const finish = status => {
      if (settled) return
      settled = true
      clearTimeout(limit)
      done({ status, stdout, stderr, timedOut })
    }
    child.stdout.setEncoding('utf8').on('data', d => { stdout += d })
    child.stderr.setEncoding('utf8').on('data', d => { stderr += d })
    const limit = setTimeout(() => {
      timedOut = true
      killTree(child.pid)
      // a grandchild that outlived the kill could hold the pipes open for ever; the answer does not wait for it
      setTimeout(() => finish(1), 5000).unref()
    }, opts.timeout || 10 * MINUTE)
    child.on('error', e => {
      stderr += String(e.message)
      finish(1)
    })
    child.on('close', code => finish(code ?? 1))
  })
}

function realDeps() {
  return {
    root: HERE,
    env: process.env,
    platform: process.platform,
    log: s => console.log(s),
    exists: p => existsSync(p),
    readFile: p => readFileSync(p, 'utf8'),
    // every file under a folder, as paths from it
    listFiles: dir => readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter(e => e.isFile()).map(e => relative(dir, join(e.parentPath ?? e.path, e.name))),
    realpath: p => realpathSync(p),
    run: runCommand,
    // Microsoft's public sign-in discovery: no sign-in, no cookie, only the test tenant's own domain in the address.
    // Twenty seconds, then no answer — and no answer stops the send.
    async discover(domain) {
      const res = await fetch(discoveryUrl(domain), { redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(20 * 1000) })
      return res.ok ? await res.text() : null
    },
  }
}

export async function main(argv, deps = realDeps()) {
  const cmd = argv[0]
  // every set of private values read this run: all of them are masked in everything printed
  const seen = []
  const masked = s => seen.reduce((t, v) => mask(t, v), String(s))
  const say = s => deps.log(masked(s))
  // the three closing lines. STOPPED is said only before a send; once one has started the word is FAILED.
  const stop = why => {
    say(`STOPPED — nothing sent. ${why}`)
    return 1
  }
  const fail = why => {
    say(`FAILED — ${why}`)
    return 1
  }
  const done = what => {
    say(`DONE — ${what}`)
    return 0
  }
  if (!COMMANDS.includes(cmd)) return stop(`say which step: ${COMMANDS.join(', ')}`)

  const privatePath = resolve(deps.root, '.env.powerapps.local')
  const configPath = resolve(deps.root, 'power.config.json')
  const buildPath = resolve(deps.root, BUILD_DIR)
  const repoRoot = resolve(deps.root, '..')
  let sending = false

  const readPrivate = () => {
    if (!deps.exists(privatePath)) return { error: 'the private file .env.powerapps.local is not there — copy .env.powerapps.example to it and fill in his test tenant\'s values' }
    const p = parsePrivate(deps.readFile(privatePath))
    if (p.error) return p
    seen.push(p.values)
    // belt and braces: these two reach a command line, so each is re-checked to be an id on the read that uses it
    for (const n of ['PA_ENVIRONMENT_ID', 'PA_MEMBER_OBJECT_ID']) if (!GUID.test(p.values[n])) return { error: `${n} is not an id` }
    return p
  }

  try {
    const first = readPrivate()
    if (first.error) return stop(first.error)

    // WHICH `pa` RUNS: found once, by the shell's own search from this folder (the current folder and the project's
    // own tools included, exactly as a bare `pa` would be found), refused if any answer lies inside the project — a
    // stand-in there would be asked "who is signed in" and handed the send — and run by its full path from then on.
    const win = (deps.platform || process.platform) === 'win32'
    const where = await deps.run(win ? 'where' : 'command', win ? ['pa'] : ['-v', 'pa'], { cwd: deps.root, env: childEnv(deps.env, first.values), timeout: MINUTE })
    const found = where.status === 0 && !where.timedOut ? where.stdout.split(/\r?\n/).map(l => l.trim()).filter(Boolean) : []
    const real = p => {
      try {
        return deps.realpath ? deps.realpath(p) : p
      } catch {
        return p
      }
    }
    if (found.some(p => isInside(p, repoRoot) || isInside(real(p), real(repoRoot)))) {
      return stop('a program named pa sits inside the project folder and would run in place of Microsoft\'s tool — nothing run; it is to be looked at and removed')
    }
    const tool = pickTool(found.join('\n'), deps.platform || process.platform)
    if (tool.error) return stop(tool.error)
    const pa = (args, values, timeout) => deps.run(`"${tool.path}"`, args, { cwd: deps.root, env: childEnv(deps.env, values), timeout })

    const ver = await pa(['--version'], first.values, MINUTE)
    if (ver.status !== 0 || ver.timedOut) return stop('Microsoft\'s publishing tool (pa) does not start — he installs it first (the plan\'s §0.5)')
    say(`publishing tool: ${tool.path} — version ${ver.stdout.trim().split(/\r?\n/)[0].slice(0, 80)} (to be recorded)`)

    // ---- the checks. Each returns null when it holds, or the reason it does not.
    const gitLines = async args => {
      // no inherited GIT_* setting (GIT_DIR, GIT_WORK_TREE, GIT_INDEX_FILE…): it could point git at another repository,
      // and the clean-tree and after-send checks would then read that one (the fix read, 8 Dec 26)
      const gitEnv = Object.fromEntries(Object.entries(deps.env).filter(([k]) => !/^GIT_/i.test(k)))
      const r = await deps.run('git', args, { cwd: repoRoot, env: gitEnv, timeout: 5 * MINUTE })
      return r.status === 0 && !r.timedOut ? r.stdout.split(/\r?\n/).filter(Boolean) : null
    }
    const uncommitted = () => gitLines(['status', '--porcelain', '--untracked-files=all'])
    // the ignored files under raptor-port/ (a whole ignored folder is one line)
    const ignored = async () => {
      const l = await gitLines(['status', '--porcelain', '--ignored', '--', 'raptor-port'])
      return l && l.filter(x => x.startsWith('!!'))
    }
    const listed = l => `${l.slice(0, 20).join('\n  ')}${l.length > 20 ? `\n  … and ${l.length - 20} more` : ''}`
    const cleanTree = async () => {
      const l = await uncommitted()
      if (l === null) return 'git status could not be read, so what is published and what the tool writes could not be checked'
      return l.length ? `commit first: only committed work is published, and git lists work that is not —\n  ${listed(l)}` : null
    }
    const configOk = values => {
      if (!deps.exists(configPath)) return 'power.config.json is not there — run the init step first'
      const c = checkConfig(deps.readFile(configPath), values)
      return c.ok ? null : c.why
    }
    // the fresh build, searched whole: the app is served from a public address
    const buildOk = values => {
      let files
      try {
        files = deps.listFiles(buildPath)
      } catch {
        files = []
      }
      if (!files.some(f => /(^|[\\/])index\.html$/i.test(f))) return `the fresh Power Apps build is not in ${BUILD_DIR}/`
      for (const f of files) {
        const names = privateValuesIn(deps.readFile(resolve(buildPath, f)), values)
        if (names.length) return `the fresh build holds a private value as it is written in the private file (${names.join(', ')}, in ${BUILD_DIR}/${f}) — the build is to be looked at before anything is published`
      }
      return null
    }
    const discoveryOk = async values => {
      let answer = null
      try {
        answer = await deps.discover(signinDomain(values))
      } catch {
        // no answer: checkDiscovery refuses it
      }
      const d = checkDiscovery(answer, values)
      return d.ok ? null : d.why
    }
    // both answers, the JSON then the words; each asked with the tool's cleaned settings
    const accountOk = async values => {
      const j = await pa(['auth', 'status', '--json'], values, 2 * MINUTE)
      if (j.status !== 0 || j.timedOut) return 'the publishing tool could not say who is signed in'
      const a = checkAuth(j.stdout, values)
      if (!a.ok) return a.why
      const w = await pa(['auth', 'status'], values, 2 * MINUTE)
      if (w.status !== 0 || w.timedOut) return 'the publishing tool could not say, in words, who is signed in'
      const b = checkAuthWords(w.stdout, values)
      return b.ok ? null : b.why
    }

    // ---- one send, in the order the head of this file gives. `argsOf` builds the tool's words from the fresh read.
    const send = async (what, argsOf, { config = false, built = false, listIgnored = false, minutes = 10 } = {}) => {
      const p = readPrivate()
      if (p.error) return { stopped: p.error }
      const v = p.values
      const before = await cleanTree() || (config ? configOk(v) : null) || (built ? buildOk(v) : null)
      if (before) return { stopped: before }
      const ignoredBefore = listIgnored ? await ignored() : []
      if (ignoredBefore === null) return { stopped: 'git could not list the ignored files, so what the tool writes could not be checked' }
      const why = await discoveryOk(v) || await accountOk(v)
      if (why) return { stopped: why }
      // nothing between the account check and the send
      sending = true
      say(`sending: ${what}`)
      const r = await pa(argsOf(v), v, minutes * MINUTE)
      if (r.stdout.trim()) say(r.stdout.trim())
      const wrong = []
      if (r.timedOut) wrong.push(`${what}: the tool was stopped after ${minutes} minutes — it may have sent part; check before running again`)
      else if (r.status !== 0) wrong.push(`${what} failed (the tool's own words: ${masked((r.stderr || r.stdout).trim()).slice(0, 600)})`)
      const sent = wrong.length ? 'the send did not finish, and' : 'sent, but'
      const account = await accountOk(v)
      if (account) wrong.push(`${sent} the signed-in account changed during the send — tell him; check the tool with \`pa auth status\` (${account})`)
      const wrote = await uncommitted()
      if (wrote === null) wrong.push('git status could not be read after the send — check it by hand before any commit')
      else if (wrote.length) wrong.push(`the tool wrote files git would commit — do not commit them; tell him:\n  ${listed(wrote)}`)
      if (listIgnored) {
        const after = await ignored()
        if (after === null) wrong.push('git could not list the ignored files after the send — look at what the tool wrote by hand')
        else {
          const fresh = newlyListed(ignoredBefore.join('\n'), after.join('\n')).map(l => l.slice(3))
          say(fresh.length ? `ignored files the tool wrote (names only; git will not commit them):\n  ${listed(fresh)}` : 'the tool wrote no new ignored file under raptor-port/')
        }
      }
      return wrong.length ? { failed: wrong.join('\n  ALSO: ') } : { ok: true }
    }
    const finish = (r, doneWords) => (r.stopped ? stop(r.stopped) : r.failed ? fail(r.failed) : done(doneWords))

    if (cmd === 'check') {
      const v = first.values
      const why = await cleanTree() || configOk(v) || await discoveryOk(v) || await accountOk(v)
      if (why) return stop(why)
      return done('every check held and nothing was sent: his test admin alone is signed in, and power.config.json points at his test environment and the Power Apps build')
    }

    if (cmd === 'init') {
      if (deps.exists(configPath)) return stop('power.config.json is already there — the app is set up; publish with the push step')
      const r = await send('the set-up of the app on his test environment (pa app init)', v => [
        'app', 'init', '--display-name', 'Raptor', '--environment-id', v.PA_ENVIRONMENT_ID, '--build-path', `./${BUILD_DIR}`,
      ], { listIgnored: true })
      if (!r.ok) return finish(r)
      // the file it wrote must point where it was told: checked straight after, before any push can use it
      const after = configOk(seen[seen.length - 1])
      if (after) return fail(`the set-up ran, but ${after}. Nothing more is sent; power.config.json is to be looked at and deleted`)
      return done('set up: power.config.json points at his test environment and the Power Apps build. Next: the push step')
    }

    if (cmd === 'push') {
      // the two cheap refusals first, so a tree with work in hand or a wrong config costs no build
      const pre = await cleanTree() || configOk(first.values)
      if (pre) return stop(pre)
      // a fresh build every time, so an old one is never what goes out — built from the private file, not his shell
      say('building the Power Apps build afresh')
      const b = await deps.run('npm', ['run', 'build:powerapps'], { cwd: deps.root, env: buildEnv(deps.env), timeout: 15 * MINUTE })
      if (b.status !== 0 || b.timedOut) return stop(`the Power Apps build failed (${masked((b.stderr || b.stdout).trim()).slice(-600)})`)
      const r = await send('the new version (pa app push)', () => ['app', 'push', '--non-interactive'], { config: true, built: true })
      return finish(r, 'published. The address the tool printed above (his ids masked; on a phone, the /play/e/…/a/… form) is to be given to him in the chat only — never written into a record, a commit or a document')
    }

    // share: the member test account, play access only
    const r = await send('play access for the member test account (pa app share)', v => [
      'app', 'share', '--principal', v.PA_MEMBER_OBJECT_ID, '--access', 'play',
    ], { config: true })
    return finish(r, 'shared: the member test account may open the app')
  } catch (e) {
    // nothing above is meant to throw; if something does, the run still ends loudly, and says whether a send had begun
    const words = masked(e && e.message ? e.message : e).slice(0, 300)
    return sending
      ? fail(`the script itself broke after a send had started (${words}) — it may have been sent; check before running again`)
      : stop(`the script itself broke before any send (${words})`)
  }
}

// Run only when this file is the script being run, not when a test imports it. Both paths with links resolved: Node
// gives import.meta.url resolved and process.argv[1] as typed, so through a linked folder (a junction to a chat's
// copy) a plain comparison is false, and the script would do nothing and exit 0.
const isMain = () => {
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1] || '')
  } catch {
    return false
  }
}
if (isMain()) {
  main(process.argv.slice(2)).then(
    code => {
      process.exitCode = code
    },
    e => {
      console.log(`FAILED — the script itself broke (${String(e && e.message ? e.message : e).slice(0, 300)})`)
      process.exitCode = 1
    },
  )
}
