#!/usr/bin/env node
/* THE SEND COMMAND — a finished desktop walk script to GitHub's Windows machines when his PC is busy ([PC-PLACES]
   step 1, his D3993, 13 Dec 26). Run from raptor-port/, in the chat's own checkout, with every change committed:

     node scripts/ci/walk-send.mjs --chat 376 --scripts "scripts/handpass/a.mjs scripts/handpass/b.mjs" \
          --pictures docs/img/handpass/<the folder the scripts write to> --out D:/raptor-work/376/walks/<name> [--args D] [--port 4196] [--browsers 1–12]
          [--anyway] [--dry-run]

   What it does, in order, each step refusing rather than guessing:
   1. THE PC AND LOCAL CHECKS. Unless --anyway, enough free places and no live heavy lock means walk locally (exit 5)
      before checking for unsaved work. A dry run checks the form and local work first, then reports the route
      without waiting, checking GitHub too if the PC is busy. To send, include D (upper case), desk or desktop (either case), and no phone or both-size
      word. Each script or its direct local imports must quote that desktop word or define it as a size key,
      with no environment size or active phone or both-size default. The walk itself refuses phone settings.
      Omit --args for D. An empty value is refused.
      Claim a new or empty --out folder
      with an exclusive marker before waiting. Before a dispatch attempt, every exit (including --dry-run) gives
      the claim back and removes a folder this send created if still empty. From the attempt on, keep the claim
      even if the reply is lost: pictures may still arrive. Every listed script must be committed, with no
      untracked script or source, no tracked changes and no HP_STATE pointing to a saved world on the PC.
   2. THE WAIT FOR THE PC. Expected free within 2½ minutes: check again every 10 s. Free: walk locally (exit 5).
      Changed holder, overdue, unknown or past the cut-off: send. --anyway skips the PC checks (the owner's
      word, or a walk the PC cannot take at all).
   3. THE GITHUB CHECKS. This commit's own walk job must be the one with Windows and the time zone (a branch that has not
      brought main in sends the old job, and a Linux machine's letters); at most two sends at once across every chat — the
      account's machines also run every pull request's checks, which gate merges.
   4. THE SEND. The current commit is pushed to a fresh branch, walk/<chat>-<UTC time>-<random>, never the job's
      own branch: a push there restarts its pull request's checks (D151), and two sends on one branch would queue behind
      each other (the job's queue is per branch). The walk job starts there on Windows, at this PC's offset from UTC
      ("UTC+08:00" — never the zone's name, a place, on a public run page: his D58) — GitHub's machines keep UTC, and a
      walk reading "today" would read another date (the trial's 17:03 UTC was about 01:00 the next day on his PC).
   5. THE WAIT. If no Windows walk has started within 2 minutes of the push, cancel the run. If it has not
      appeared, look three more times over 15 s, even after a lost dispatch reply. Only a confirmed stop
      sends the walk back to the PC (exit 4). If it starts in time, wait for it to end. If it may still be going,
      print the command to list this branch's runs and the run's own link when known.
   6. THE PICTURES. Every machine's pictures and log are downloaded to --out, with the run's record of times, and the
      spare branch is deleted only if it still points at the sent commit. A phone refusal in any download sends
      the whole script back to the PC (exit 4), even if the script caught the refusal.
   Exit: 0 green with pictures (or a successful dry run); 1 a failed step or uncertain stop; 3 two sends already out;
   4 back to the PC; 5 the PC is free — walk there; 2 a wrong command. */
import { tryWriter } from '../pc-places.mjs'
import { LOCK } from '../gatelock.mjs'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, statSync, readdirSync, unlinkSync, rmdirSync, renameSync } from 'node:fs'
import { join, dirname, posix, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { toGitHub } from './tests-form.mjs'
import { checkScripts, checkInputs, jobTimes, shown, checkZone, ZONE_RE } from './walk-trial.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const CUTOFF_MS = 150_000            // his D3993's "about 2½ minutes" — the measured break-even was 1:43 to 2:38
export const PICKUP_MS = 120_000            // no walk machine started by then: back to the PC
export const MAX_SENDS = 2                  // sends out at once, across every chat, until GitHub's busy times are measured
const WHOLE_MS = 40 * 60_000                // a run past this is given up on (the job's own limit is 30 min a machine)

/* The route, from the lock's state ({ held, breakable, leftMs } as `gatelock.mjs status --json` gives it). Pure. */
export function routeFor(s) {
  if (!s || !s.held || s.breakable) return 'pc-free'
  if (s.leftMs != null && s.leftMs >= 0 && s.leftMs <= CUTOFF_MS) return 'pc-soon'
  return 'github'                            // past the cut-off, unknown, or overdue
}
// A new holder can mean a whole new wait, even when the same chat takes the lock twice.
export function nextRoute(first, current, elapsedMs) {
  const route = routeFor(current)
  if (route !== 'pc-soon') return route
  if (elapsedMs >= CUTOFF_MS || current.owner !== first.owner || current.started !== first.started) return 'github'
  return 'pc-soon'
}
/* Two sends from one chat in the same second must still have separate branches. */
export function sendBranch(chat, now = new Date()) {
  const c = String(chat ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'chat'
  const p = n => String(n).padStart(2, '0')
  return `walk/${c}-${now.getUTCFullYear()}${p(now.getUTCMonth() + 1)}${p(now.getUTCDate())}-${p(now.getUTCHours())}${p(now.getUTCMinutes())}${p(now.getUTCSeconds())}-${randomBytes(6).toString('hex')}`
}
/* sends still out: the walk job's runs on a spare branch, not finished. Pure. */
export function activeSends(runs) {
  return (runs || []).filter(r => String(r.headBranch || '').startsWith('walk/') && r.status !== 'completed').length
}
/* the send's own refusals. Pure. */
function checkLocal({ dirty, untracked, state }) {
  const why = []
  if (untracked?.trim()) why.push('untracked files under scripts/ or src/: commit them first so GitHub has every helper')
  if (String(dirty || '').trim()) why.push('unsaved changes to tracked files: commit them first — GitHub walks only what is pushed, so it would walk older code than this')
  if (state !== undefined) why.push('HP_STATE is set. GitHub has no copy of that saved world. Walk it on the PC.')
  return why
}
export function checkSend({ workflowText, active }) {
  const why = []
  const w = String(workflowText || '')
  if (!/^\s{2}walk-windows:/m.test(w) || !/^\s+zone:/m.test(w)) why.push("this commit has an older walk job (no Windows job, or no time zone): bring main in first, or GitHub draws in a Linux font or keeps UTC")
  if (active >= MAX_SENDS) why.push(`${active} walks are already on GitHub (at most ${MAX_SENDS} at once): wait for one, or walk on the PC`)
  return why
}
/* the time zone: an offset from UTC or nothing — kept with the walk job's other form rules (walk-trial.mjs) */
export { checkZone, ZONE_RE }
/* this PC's clock as UTC±hh:mm, from Date's own offset (minutes BEHIND UTC, so -480 is UTC+08:00). Pure. */
export function zoneOf(offsetMinutes) {
  const ahead = -offsetMinutes, sign = ahead < 0 ? '-' : '+', a = Math.abs(ahead)
  return `UTC${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`
}
// Keep quoted text intact, including URLs. Neither a commented import nor a sample
// command in a comment tells us how the walk chooses a size.
const stringsAndComments = /'(?:\\.|[^'\\\r\n])*'|"(?:\\.|[^"\\\r\n])*"|`(?:\\.|[^`\\])*`|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g
function withoutComments(source) {
  return source.replace(stringsAndComments, token => token.startsWith('/') ? ' ' : token)
}
// The size switch often lives in a shared helper. Read one level without executing the walk.
function walkText(script, disk) {
  const source = withoutComments(disk.read(script))
  const imports = /\b(?:from\s*|import\s*(?:\(\s*)?)(['"])(\.\.?\/[^'"\r\n]+)\1/g
  const parts = [source]
  for (const [, , path] of source.matchAll(imports)) {
    parts.push(withoutComments(disk.read(posix.join(posix.dirname(script), path))))
  }
  return parts.join('\n')
}
const phoneWord = /^(p\d*|phone|webkit|both|iphone|ios|mobile|m\d*|tablet|short|side|small)$/i
function phoneDefault(text, words) {
  const pair = /^(?:desktop\s*,\s*phone|phone\s*,\s*desktop)$/
  for (const match of text.matchAll(stringsAndComments)) {
    const value = match[0].slice(1, -1)
    if (pair.test(value)) return true
    // ask-at-inputs-b defaults the entire sizes= argument when its search finds nothing.
    if (value.startsWith('sizes=') && pair.test(value.slice(6)) && /\|\|\s*$/.test(text.slice(0, match.index))) return true
    if (!phoneWord.test(value)) continue
    const fallback = /\b(?:process\.argv\s*\[\s*(\d+)\s*\]|arg|argv|[\w$]*sizes?)\s*\|\|\s*$/i.exec(text.slice(0, match.index))
    if (fallback && (!fallback[1] || !words[Number(fallback[1]) - 2])) return true
  }
  return false
}
/* The form, checked on the PC as GitHub will check it, so a wrong value is refused before a push. One difference:
   GitHub's copy of the project leaves docs/img/ out, so there the pictures folder is never "already there"; on the PC
   a walk script's own fixed folder usually is (its last walk's pictures) — so the PC never refuses for that (the first
   real sends, 13 Dec 26: the right folder would have been refused, and a wrong one let through came back empty).
   The pictures folder must be the one the scripts themselves write to. Pure but for disk. */
export function sendForm({ scripts, args = 'D', port, pictures }, disk) {
  const list = checkScripts(scripts, '', disk)
  const form = checkInputs({ script: list.scripts[0] || '', args, port, pictures }, { isFile: disk.isFile, exists: () => false })
  // a bad script is said once, by the list's own check
  const why = [...list.why, ...form.why.filter(w => !(list.why.length && /walk script/.test(w)))]
  // The traffic walk treats lower-case d as a phone. Other walks default to a phone when given no size.
  const words = String(args).split(' ')
  const desktop = words.filter(word => word === 'D' || /^desk(top)?$/i.test(word))
  if (!desktop.length || words.some(word => phoneWord.test(word))) {
    why.push('phone walks stay on the PC — send desktop walks only (D, desk or desktop)')
  } else if (!list.why.length) {
    for (const script of list.scripts) {
      let text
      try { text = walkText(script, disk) } catch {
        why.push(script + ': cannot check the desktop size. Check the script and its local imports.')
        continue
      }
      if (/\bprocess\.env\.[\w$]*SIZE\b/.test(text)) {
        why.push(script + ': a size from the environment must stay on the PC')
      } else if (phoneDefault(text, words)) {
        why.push(script + ': a phone or both-size default must stay on the PC')
      } else {
        for (const word of desktop) {
          // dl-lib defines desk as a bare key in its table of widths and heights.
          const sizeKey = new RegExp('(?:^|[,{])\\s*' + word + '\\s*:\\s*\\{\\s*(?:w|width)\\s*:')
          if (!text.includes("'" + word + "'") && !text.includes('"' + word + '"') && !sizeKey.test(text)) {
            why.push(script + ': cannot confirm the desktop argument ' + word)
          }
        }
      }
    }
  }
  return { scripts: list.scripts, why }
}
/* Even a skipped Linux job can have a start time. */
export function walkPickedUp(jobs, deadline = null) {
  return (jobs || []).some(j => j.name?.startsWith('walk (windows)') && j.started_at &&
    ['in_progress', 'completed'].includes(j.status) && j.conclusion !== 'skipped' &&
    (deadline == null || Date.parse(j.started_at) <= deadline))
}

const pause = ms => new Promise(r => setTimeout(r, ms))
export const runCommand = (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 90000, ...opts })
const isFile = p => { try { return statSync(join(ROOT, p)).isFile() } catch { return false } }
const read = p => readFileSync(join(ROOT, p), 'utf8')
const defaults = { run: runCommand, sleep: pause, now: Date.now, log: console.log, isFile, read }
function readLock(run, places, previews) {
  const st = run(process.execPath, [join(ROOT, 'scripts', 'gatelock.mjs'), 'status', '--json', '--previews', String(previews), '--for-walk', String(places)])
  try { return JSON.parse(st.stdout) } catch { return { held: true, leftMs: null } }
}
function walkLocally(log) {
  log('The PC is free — start the counted scripts now (up to 12 browsers at once). Nothing sent.')
  return 5
}
export async function main(argv, deps = defaults) {
  const { log } = deps
  const opt = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null }
  const has = n => argv.includes(n)
  const chat = opt('--chat'), scripts = opt('--scripts'), pictures = opt('--pictures'), out = opt('--out')
  const args = opt('--args') ?? 'D', port = opt('--port') ?? '4196'
  if (!chat || !scripts || !pictures || !out) {
    log('usage: walk-send.mjs --chat <n> --scripts "<a.mjs b.mjs>" --pictures docs/img/handpass/<the folder the scripts write to> --out <folder> [--args D] [--port 4196] [--browsers 1–12] [--anyway] [--dry-run]')
    return 2
  }
  // Local work needs neither a clean checkout nor an output claim.
  const start = deps.now()
  const checkNow = !has('--anyway') && !has('--dry-run')
  const places = Number(opt('--browsers') ?? Math.min(12, scripts.trim().split(/\s+/).length))
  if (!Number.isInteger(places) || places < 1 || places > 12) { log('Expected 1–12 simultaneous browsers.'); return 2 }
  const previews = Math.min(places, scripts.trim().split(/\s+/).length)
  const first = checkNow ? readLock(deps.run, places, previews) : null
  if (checkNow && routeFor(first) === 'pc-free') return walkLocally(log)

  // the form's own rules, checked on the PC before a push
  const list = sendForm({ scripts, args, port, pictures }, deps)
  if (list.why.length) { for (const w of list.why) log(`REFUSED: ${w}`); return 2 }

  // 1. Two sends may both see an empty folder. Only one can create its marker.
  const marker = join(out, '.walk-send-claim')
  const created = mkdirSync(out, { recursive: true }) !== undefined
  let claimed = false, attempted = false, unlock
  // Separate from PC admission. The writer covers discovery, and a
  // branch marker survives a kill or lost reply before discovery.
  const dispatch = join(deps.dispatchRoot ?? process.env.RAPTOR_PC_RECORD ?? LOCK + '.record','dispatch')
  function beginDispatch() {
    if (has('--dry-run')) return true
    unlock = tryWriter(dispatch, 'sender')
    return !!unlock
  }
  function endDispatch() { unlock?.(); unlock = undefined }
  try {
    if (readdirSync(out).length) {
      log(`REFUSED: ${out} is not empty. Choose a fresh folder for this walk.`)
      return 1
    }
    try { writeFileSync(marker, '', { flag: 'wx' }) } catch (e) {
      if (e.code === 'ENOENT') log(`REFUSED: the output folder ${out} disappeared. Choose a fresh folder for this walk.`)
      else if (e.code === 'EEXIST') log(`REFUSED: another send has claimed ${out}. Choose a fresh folder for this walk.`)
      else throw e
      return 1
    }
    claimed = true
    return await sendClaimed({ chat, list, pictures, out, args, port, has, start, first, places, previews, dispatch, beginDispatch, endDispatch }, deps, () => { attempted = true })
  } finally {
    endDispatch()
    if (!attempted) {
      if (claimed) {
        try { unlinkSync(marker) } catch (e) { if (e.code !== 'ENOENT') throw e }
      }
      // Another sender or a new file can arrive between unlink and rmdir. Never remove contents.
      if (created) {
        try { rmdirSync(out) } catch (e) {
          if (!['ENOTEMPTY', 'EEXIST', 'ENOENT'].includes(e.code)) throw e
        }
      }
    }
  }
}

// A partial download can still contain useful timing lines. Like the local
// timer, this only reports evidence. A phone refusal still takes priority.
function reportLateness(folder, log) {
  let count = 0
  try {
    const text = readFileSync(join(folder, 'walk-lateness.jsonl'), 'utf8')
    for (const line of text.split('\n')) {
      if (!line.trim()) continue
      try { if (JSON.parse(line)?.late === true) count++ } catch {}
    }
  } catch { return }
  if (count) log(`walk lateness: ${count} late picture${count === 1 ? '' : 's'} in ${folder}`)
}

function reportDownload(out, scripts, log) {
  const names = new Set()
  let unnamed = false
  for (const file of readdirSync(out, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    if (file.name === 'walk-lateness.jsonl') reportLateness(file.parentPath, log)
    if (file.name !== 'PHONE-REFUSED.txt') continue
    const path = join(file.parentPath, file.name)
    const marker = readFileSync(path, 'utf8')
    log(path + '\n' + marker)
    // The matrix keeps --scripts order. Retry the whole submitted walk even if a child was refused.
    const folder = relative(out, file.parentPath).split(sep)[0]
    const job = /^walk-trial-(?:windows|linux)-(\d+)$/.exec(folder)
    const script = (job && scripts[Number(job[1])]) || /^script: (.+)$/m.exec(marker)?.[1].trim()
    if (script) names.add(script)
    else unnamed = true
  }
  if (!names.size && !unnamed) return false
  const ordered = [...names].sort((a, b) => scripts.indexOf(a) - scripts.indexOf(b))
  const walks = ordered.length ? [ordered.join(', ') + ' whole'] : []
  if (unnamed) walks.push('this whole script')
  log(`a phone part was refused on GitHub — walk ${walks.join(' and ')} on the PC (D3993); its GitHub pictures may be partial`)
  return true
}

async function sendClaimed({ chat, list, pictures, out, args, port, has, start, first, places, previews, dispatch, beginDispatch, endDispatch }, { run, sleep, now, log }, onDispatch) {
  const must = (cmd, args, what) => {
    const r = run(cmd, args)
    if (r.status !== 0) throw new Error(`${what} failed: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' / ')}`)
    return r.stdout
  }
  const gh = (args, what) => must('gh', args, what)
  // Check the very commit we push, including listed scripts that Git might ignore on disk.
  const commit = must('git', ['rev-parse', 'HEAD'], 'reading the commit').trim()
  for (const script of list.scripts) {
    if (run('git', ['cat-file', '-e', `${commit}:raptor-port/${script}`]).status !== 0) {
      log(`REFUSED: ${script} is not committed. Commit it before sending.`)
      return 1
    }
  }
  const untracked = must('git', ['ls-files', '--others', '--exclude-standard', '--', 'scripts/', 'src/'], 'checking for untracked files')
  const dirty = must('git', ['status', '--porcelain', '--untracked-files=no'], 'reading git status')
  const local = checkLocal({ dirty, untracked, state: process.env.HP_STATE })
  if (local.length) { for (const w of local) log(`REFUSED: ${w}`); return 1 }

  // 2. Wait only after the local checks pass.
  if (has('--dry-run') && !has('--anyway')) first = readLock(run, places, previews)
  if (first) {
    let route = routeFor(first)
    if (route === 'pc-soon' && has('--dry-run')) {
      log('Dry run: would wait for ' + first.owner + ' to finish on the PC, then check again. Nothing sent.')
    } else if (route === 'pc-soon') log(`Waiting for ${first.owner} to finish on the PC.`)
    while (route === 'pc-soon' && !has('--dry-run')) {
      await sleep(Math.min(10_000, Math.max(0, start + CUTOFF_MS - now())))
      route = nextRoute(first, readLock(run, places, previews), now() - start)
    }
    if (route === 'pc-free') return walkLocally(log)
    if (route === 'github') log(has('--dry-run') ? 'The PC is busy. Would send to GitHub’s Windows machines.' : 'The PC is busy. Sending to GitHub\'s Windows machines.')
  }

  // 3. the GitHub checks
  if (!beginDispatch()) {
    log('Another chat is starting a send. Retry when GitHub shows its run.')
    return 3
  }
  const runs = JSON.parse(gh(['run', 'list', '--workflow', 'walk-trial.yml', '--limit', '100', '--json', 'headBranch,status'], 'listing the walk runs'))
  if (!has('--dry-run')) {
    for (const name of readdirSync(dispatch).filter(n=>n.endsWith('.pending'))) {
      const file = join(dispatch,name)
      const prior = 'walk/' + name.slice(0,-8)
      // A live sender can finish between enumeration and this read.
      let sha
      try { sha = readFileSync(file,'utf8') }
      catch (e) { if (e.code === 'ENOENT') continue; throw e }
      const matches = JSON.parse(gh(['run','list','--workflow','walk-trial.yml','--branch',prior,
        '--json','headBranch,headSha,status'], 'checking '+prior))
      if (runs.some(r=>r.headBranch===prior && r.status!=='completed')) continue
      const found = matches.filter(r=>r.headBranch===prior && r.headSha===sha)
      if (found.length && found.every(r=>r.status==='completed')) {
        clearPending(file)
        continue
      }
      // A sender may die just before dispatch. Age alone proves nothing.
      // Require a second, repository-wide check on the exact branch and
      // commit after the whole run window, including queued runs.
      const stamp = statSync(file,{throwIfNoEntry:false})
      if (!stamp) continue
      if (!matches.length && now()-stamp.mtimeMs>=WHOLE_MS && /^[a-f0-9]{40}$/i.test(sha)) {
        const query = new URLSearchParams({branch:prior,head_sha:sha})
        const check = JSON.parse(gh(['api','repos/{owner}/{repo}/actions/runs?'+query], 'confirming absence of '+prior))
        if (check.total_count===0 && Array.isArray(check.workflow_runs) && !check.workflow_runs.length) {
          log('No GitHub run for '+prior+' at '+sha+'. Returning its sending place.')
          clearPending(file)
          continue
        }
      }
      log('Counting an unconfirmed send on '+prior+'. Check that branch before retrying.')
      runs.push({headBranch:prior,status:'pending'})
    }
  }
  const workflowText = must('git', ['show', `${commit}:.github/workflows/walk-trial.yml`], 'reading the walk job')
  const zone = zoneOf(new Date().getTimezoneOffset())
  const why = [...checkSend({ workflowText, active: activeSends(runs) }), ...checkZone(zone)]
  if (why.length) { for (const w of why) log(`REFUSED: ${w}`); return activeSends(runs) >= MAX_SENDS && why.length === 1 ? 3 : 1 }

  const branch = sendBranch(chat)
  log(`commit ${commit.slice(0, 9)} → ${branch}; ${list.scripts.length} machine(s); time zone ${shown(zone || 'UTC')}`)
  if (has('--dry-run')) { log('dry run: nothing pushed or started.'); return 0 }

  // Only reads are safe to retry. A second dispatch could start a second walk.
  async function poll(args, what, attempts = 3) {
    for (let attempt = 1; ; attempt++) {
      try { return JSON.parse(gh(args, what)) } catch (e) {
        if (attempt === attempts) throw e
        await sleep(1000)
      }
    }
  }

  // 4. A lease prevents overwriting another send. Git can still report "up to date" for the very same commit.
  const ref = `refs/heads/${branch}`
  const t0 = now(), deadline = t0 + PICKUP_MS
  const pushed = must('git', toGitHub(`--force-with-lease=${ref}:`, `${commit}:${ref}`), 'pushing the spare branch')
  if (!/^\*\t/m.test(pushed)) {
    log(`REFUSED: ${branch} was not created by this send.`)
    return 1
  }

  const listRuns = ['run', 'list', '--workflow', 'walk-trial.yml', '--branch', branch]
  function runWarning(url) {
    return `The remote run may still be going. ${url ? url + ' ' : ''}Check with gh ${listRuns.join(' ')}`
  }
  async function findRun(attempts) {
    const candidates = await poll([...listRuns, '--json', 'databaseId,headBranch,headSha,url'], 'finding the run', attempts)
    return candidates.find(r => r.headBranch === branch && r.headSha === commit)
  }
  const view = id => poll(['run', 'view', String(id), '--json', 'status,conclusion'], 'reading the run')
  const jobsOf = id => poll(['api', `repos/{owner}/{repo}/actions/runs/${id}/jobs`], 'reading the jobs')
  async function waitForWalk(id) {
    let picked = false
    for (;;) {
      if (!picked) {
        const { jobs } = await jobsOf(id)
        if (walkPickedUp(jobs, deadline)) {
          picked = true
          log(`a walk machine started after ${Math.round((now() - t0) / 1000)} s`)
        }
      }
      const result = await view(id)
      if (result.status === 'completed') return result
      if (!picked && now() >= deadline) return null
      if (now() - t0 >= WHOLE_MS) throw new Error('the run took over 40 minutes')
      await sleep(picked ? 10_000 : Math.min(10_000, Math.max(0, deadline - now())))
    }
  }

  // An accepted request can still be pending. Never start a local copy until the remote one has stopped.
  async function cancel({ databaseId, url }) {
    try {
      gh(['run', 'cancel', String(databaseId)], 'stopping the walk')
      for (let attempt = 0; attempt < 30; attempt++) {
        if (attempt) await sleep(3000)
        const result = await view(databaseId)
        if (result.status === 'completed') {
          log(`The remote run ended ${shown(result.conclusion)}. ${url}`)
          return result.conclusion === 'cancelled'
        }
      }
    } catch { /* a refused stop or a failed confirmation leaves the same uncertainty */ }
    log(`Could not confirm the stop. ${runWarning(url)}`)
    return false
  }

  let remote, finished, stopped = false, attempted = false
  const pending = join(dispatch,branch.slice(5)+'.pending')
  function clearPending(file) {
    try { unlinkSync(file) } catch (e) { if (e.code !== 'ENOENT') log('Could not clear '+file) }
  }
  try {
    writeFileSync(pending+'.tmp',commit,{flag:'wx'})
    renameSync(pending+'.tmp',pending)
    onDispatch()
    attempted = true
    gh(['workflow', 'run', 'walk-trial.yml', '--ref', branch, '-f', `scripts=${list.scripts.join(' ')}`, '-f', 'machine=windows',
      '-f', `args=${args}`, '-f', `port=${port}`, '-f', `pictures=${pictures}`, '-f', `zone=${zone}`], 'starting the walk job')
    // 5. Discovery and the first Windows job share one deadline, including the push and the plan job.
    do {
      await sleep(Math.min(5000, Math.max(0, deadline - now())))
      remote = await findRun()
    } while (!remote && now() < deadline)
    if (!remote) {
      log('No matching run appeared within 2 minutes.')
    } else {
      endDispatch()
      log(`run ${remote.databaseId} started — ${remote.url}`)
      finished = await waitForWalk(remote.databaseId)
    }
    if (finished) {
      clearPending(pending)
      const id = remote.databaseId
      // 6. Save and print the record first. Even a failed download must leave the times and the failed steps.
      const record = await jobsOf(id)
      writeFileSync(join(out, 'jobs.json'), JSON.stringify(record))
      for (const j of record.jobs) for (const st of j.steps || []) if (st.conclusion === 'failure') log(`FAILED: ${j.name} — the step "${st.name}"`)
      const { rows, whole } = jobTimes(record.jobs)
      for (const r of rows) log(`${r.name}: ${r.conclusion}, waited ${r.waited} s for a machine, ran ${r.ran} s`)
      log(`the run took ${whole} s; from this command's push, ${Math.round((now() - t0) / 1000)} s`)
      const dl = run('gh', ['run', 'download', String(id), '-D', resolve(out)])
      const refused = reportDownload(out, list.scripts, log)
      if (dl.status !== 0) {
        log(`no pictures came back (${(dl.stderr || '').trim().split('\n').pop()}). Check ${remote.url}`)
        return refused ? 4 : 1
      }
      log(`pictures in ${resolve(out)}`)
      if (refused) return 4
      if (finished.conclusion === 'success') return 0
      log(`the walk ran and ended ${shown(finished.conclusion)}: read its logs in ${resolve(out)}`)
      return 1
    }
  } catch (e) {
    // Only a definite refusal, never a timeout or a lost reply.
    if (/^starting the walk job failed: .*\bHTTP (?:400|401|403|404|405|422|429)\b/.test(e.message)) {
      attempted = false
      clearPending(pending)
    }
    throw e
  } finally {
    // GitHub may accept the dispatch before the run appears in its list, even if the reply was lost.
    if (attempted && !remote) {
      for (let attempt = 0; attempt < 3 && !remote; attempt++) {
        await sleep(5000)
        remote = await findRun(1).catch(() => null)
      }
      if (!remote) log(runWarning())
    }
    if (remote && !finished) stopped = await cancel(remote)
    if (stopped) clearPending(pending)
    const d = run('git', toGitHub(`--force-with-lease=${ref}:${commit}`, '--delete', ref))
    log(d.status === 0 ? `spare branch ${branch} deleted` : `could not delete ${branch}. Check who owns it before removing it.`)
  }
  if (!stopped) return 1
  log('No Windows walk started within 2 minutes — walk it on the PC.')
  return 4
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then(c => { process.exitCode = c }, e => { console.log(`walk-send: ${e && e.message || e}`); process.exitCode = 1 })
}
