#!/usr/bin/env node
/* THE SEND COMMAND — a finished desktop walk script to GitHub's Windows machines when his PC is busy ([PC-PLACES]
   step 1, his D3993, 13 Dec 26). Run from raptor-port/, in the chat's own checkout, with every change committed:

     node scripts/ci/walk-send.mjs --chat 376 --scripts "scripts/handpass/a.mjs scripts/handpass/b.mjs" \
          --pictures docs/img/handpass/<the folder the scripts write to> --out D:/raptor-work/376/walks/<name> [--args D] [--port 4196]
          [--anyway] [--dry-run]

   What it does, in order, each step refusing rather than guessing:
   1. THE ROUTE. It reads the PC's checks lock (gatelock.mjs): free, or a holder expected to finish within 2½ minutes,
      and it refuses — walk on the PC (exit 5). Held past that, or with no way to tell (no record of that kind of run,
      or overdue), it goes on. A dead or stale lock is a free PC. --anyway skips this one check (the owner's word, or a
      walk the PC cannot take at all).
   2. THE CHECKS. No unsaved change to a tracked file — GitHub walks what was pushed, so it would walk older code than the
      chat thinks; this commit's own walk job must be the one with Windows and the time zone (a branch that has not
      brought main in sends the old job, and a Linux machine's letters); at most two sends at once across every chat — the
      account's machines also run every pull request's checks, which gate merges.
   3. THE SEND. The current commit is pushed to a fresh spare branch of its own, walk/<chat>-<UTC time>, never the job's
      own branch: a push there restarts its pull request's checks (D151), and two sends on one branch would queue behind
      each other (the job's queue is per branch). The walk job starts there on Windows, at this PC's offset from UTC
      ("UTC+08:00" — never the zone's name, a place, on a public run page: his D58) — GitHub's machines keep UTC, and a
      walk reading "today" would read another date (the trial's 17:03 UTC was about 01:00 the next day on his PC).
   4. THE WAIT. If no walk machine has started within 2 minutes, the run is cancelled and the walk goes back to the PC
      (exit 4): a GitHub busy with every chat's checks may be slower than waiting. Then it waits for the run to end.
   5. THE PICTURES. Every machine's pictures and log are downloaded to --out, with the run's record of times, and the
      spare branch is deleted whatever happened.
   Exit: 0 the walk ran green; 1 it ran and failed, or a step failed; 3 two sends already out; 4 back to the PC; 5 the PC
   is free or soon free — walk there; 2 a wrong command. */
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync, statSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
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
/* walk/<chat>-<UTC yyyymmdd-hhmmss>: the chat's name made safe for a branch. Pure. */
export function sendBranch(chat, now = new Date()) {
  const c = String(chat ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'chat'
  const p = n => String(n).padStart(2, '0')
  return `walk/${c}-${now.getUTCFullYear()}${p(now.getUTCMonth() + 1)}${p(now.getUTCDate())}-${p(now.getUTCHours())}${p(now.getUTCMinutes())}${p(now.getUTCSeconds())}`
}
/* sends still out: the walk job's runs on a spare branch, not finished. Pure. */
export function activeSends(runs) {
  return (runs || []).filter(r => String(r.headBranch || '').startsWith('walk/') && r.status !== 'completed').length
}
/* the send's own refusals. Pure. */
export function checkSend({ dirty, workflowText, active }) {
  const why = []
  if (String(dirty || '').trim()) why.push('unsaved changes to tracked files: commit them first — GitHub walks only what is pushed, so it would walk older code than this')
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
/* The form, checked on the PC as GitHub will check it, so a wrong value is refused before a push. One difference:
   GitHub's copy of the project leaves docs/img/ out, so there the pictures folder is never "already there"; on the PC
   a walk script's own fixed folder usually is (its last walk's pictures) — so the PC never refuses for that (the first
   real sends, 13 Dec 26: the right folder would have been refused, and a wrong one let through came back empty).
   The pictures folder must be the one the scripts themselves write to. Pure but for disk. */
export function sendForm({ scripts, args, port, pictures }, disk) {
  const list = checkScripts(scripts, '', disk)
  const form = checkInputs({ script: list.scripts[0] || '', args, port, pictures }, { isFile: disk.isFile, exists: () => false })
  // a bad script is said once, by the list's own check
  const why = [...list.why, ...form.why.filter(w => !(list.why.length && /walk script/.test(w)))]
  return { scripts: list.scripts, why }
}
/* has any walk machine started? (the plan job is not a walk) Pure. */
export function walkPickedUp(jobs) {
  return (jobs || []).some(j => /^walk/.test(String(j.name || '')) && !!j.started_at)
}

const sleep = ms => new Promise(r => setTimeout(r, ms))
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', windowsHide: true, ...opts })
const must = (cmd, args, what) => {
  const r = run(cmd, args)
  if (r.status !== 0) throw new Error(`${what} failed: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' / ')}`)
  return r.stdout
}
const gh = (args, what) => must('gh', args, what)

async function main(argv) {
  const opt = n => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null }
  const has = n => argv.includes(n)
  const chat = opt('--chat'), scripts = opt('--scripts'), pictures = opt('--pictures'), out = opt('--out')
  const args = opt('--args') ?? 'D', port = opt('--port') ?? '4196'
  if (!chat || !scripts || !pictures || !out) {
    console.log('usage: walk-send.mjs --chat <n> --scripts "<a.mjs b.mjs>" --pictures docs/img/handpass/<the folder the scripts write to> --out <folder> [--args D] [--port 4196] [--anyway] [--dry-run]')
    return 2
  }
  // the form's own rules, checked here first, so a wrong value is refused on the PC, not after a push
  const disk = { isFile: p => { try { return statSync(join(ROOT, p)).isFile() } catch { return false } } }
  const list = sendForm({ scripts, args, port, pictures }, disk)
  if (list.why.length) { for (const w of list.why) console.log(`REFUSED: ${w}`); return 2 }

  // 1. the route
  if (!has('--anyway')) {
    const st = run(process.execPath, [join(ROOT, 'scripts', 'gatelock.mjs'), 'status', '--json'])
    let s = null
    try { s = JSON.parse(st.stdout) } catch { s = { held: true, breakable: null, leftMs: null } }   // cannot read it: unknown
    const route = routeFor(s)
    if (route === 'pc-free') { console.log('The PC is free: walk it there (all groups at once). Nothing sent.'); return 5 }
    if (route === 'pc-soon') { console.log(`The PC should be free in about ${Math.ceil(s.leftMs / 60000)} min (${s.owner}): wait and walk it there. Nothing sent.`); return 5 }
    console.log(`The PC is busy (${s.owner}; ${s.leftMs == null || s.leftMs < 0 ? 'finish time unknown' : `about ${Math.round(s.leftMs / 60000)} min left`}): sending to GitHub's Windows machines.`)
  }

  // 2. the checks
  const dirty = must('git', ['status', '--porcelain', '--untracked-files=no'], 'reading git status')
  const workflowText = must('git', ['show', 'HEAD:.github/workflows/walk-trial.yml'], 'reading the walk job')
  const runs = JSON.parse(gh(['run', 'list', '--workflow', 'walk-trial.yml', '--limit', '30', '--json', 'headBranch,status'], 'listing the walk runs'))
  const zone = zoneOf(new Date().getTimezoneOffset())
  const why = [...checkSend({ dirty, workflowText, active: activeSends(runs) }), ...checkZone(zone)]
  if (why.length) { for (const w of why) console.log(`REFUSED: ${w}`); return activeSends(runs) >= MAX_SENDS && why.length === 1 ? 3 : 1 }

  const branch = sendBranch(chat)
  const commit = must('git', ['rev-parse', 'HEAD'], 'reading the commit').trim()
  console.log(`commit ${commit.slice(0, 9)} → ${branch}; ${list.scripts.length} machine(s); time zone ${shown(zone || 'UTC')}`)
  if (has('--dry-run')) { console.log('dry run: nothing pushed or started.'); return 0 }

  // 3. the send — and, from here, the spare branch is always deleted
  const t0 = Date.now()
  must('git', ['push', 'origin', `${commit}:refs/heads/${branch}`], 'pushing the spare branch')
  let code = 1, id = null
  try {
    gh(['workflow', 'run', 'walk-trial.yml', '--ref', branch, '-f', `scripts=${list.scripts.join(' ')}`, '-f', 'machine=windows',
      '-f', `args=${args}`, '-f', `port=${port}`, '-f', `pictures=${pictures}`, '-f', `zone=${zone}`], 'starting the walk job')
    for (let i = 0; i < 24 && !id; i++) {
      await sleep(5000)
      const r = JSON.parse(gh(['run', 'list', '--workflow', 'walk-trial.yml', '--branch', branch, '--limit', '1', '--json', 'databaseId'], 'finding the run'))
      if (r[0]) id = r[0].databaseId
    }
    if (!id) throw new Error('the run did not appear within 2 minutes')
    console.log(`run ${id} started`)
    // 4. the wait: a walk machine must start within PICKUP_MS, then the whole run must end
    let picked = false, done = null
    for (;;) {
      await sleep(10_000)
      const jobs = JSON.parse(gh(['api', `repos/{owner}/{repo}/actions/runs/${id}/jobs`], 'reading the run')).jobs
      if (!picked && walkPickedUp(jobs)) { picked = true; console.log(`a walk machine started after ${Math.round((Date.now() - t0) / 1000)} s`) }
      if (!picked && Date.now() - t0 > PICKUP_MS) {
        run('gh', ['run', 'cancel', String(id)])
        console.log('No walk machine started within 2 minutes: the run is cancelled — walk it on the PC.')
        code = 4
        return code
      }
      const r = JSON.parse(gh(['run', 'view', String(id), '--json', 'status,conclusion'], 'reading the run'))
      if (r.status === 'completed') { done = r.conclusion; break }
      if (Date.now() - t0 > WHOLE_MS) { run('gh', ['run', 'cancel', String(id)]); throw new Error('the run took over 40 minutes and was cancelled') }
    }
    // 5. the pictures and the times — the run's record first, so a failed run says which step failed (the first real
    // send, 13 Dec 26, said only "no valid artifacts": the build had failed before any walk)
    mkdirSync(out, { recursive: true })
    const jobsText = gh(['api', `repos/{owner}/{repo}/actions/runs/${id}/jobs`], 'reading the run')
    writeFileSync(join(out, 'jobs.json'), jobsText)
    const jobs = JSON.parse(jobsText).jobs
    for (const j of jobs) for (const st of j.steps || []) if (st.conclusion === 'failure') console.log(`FAILED: ${j.name} — the step "${st.name}"`)
    const dl = run('gh', ['run', 'download', String(id), '-D', resolve(out)])
    if (dl.status !== 0) console.log(`no pictures came back (${(dl.stderr || '').trim().split('\n').pop()})`)
    const { rows, whole } = jobTimes(jobs)
    for (const r of rows) console.log(`${r.name}: ${r.conclusion}, waited ${r.waited} s for a machine, ran ${r.ran} s`)
    console.log(`the run took ${whole} s; from this command's push, ${Math.round((Date.now() - t0) / 1000)} s; pictures in ${resolve(out)}`)
    code = done === 'success' ? 0 : 1
    if (code) console.log(`the walk ran and ended ${shown(done)}: read its logs in ${resolve(out)}`)
    return code
  } finally {
    const d = run('git', ['push', 'origin', '--delete', `refs/heads/${branch}`])
    console.log(d.status === 0 ? `spare branch ${branch} deleted` : `could not delete ${branch}: delete it by hand (git push origin --delete ${branch})`)
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).then(c => { process.exitCode = c }, e => { console.log(`walk-send: ${e && e.message || e}`); process.exitCode = 1 })
}
