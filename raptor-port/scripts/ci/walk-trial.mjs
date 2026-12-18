#!/usr/bin/env node
/* THE WALK TRIAL'S CHECKS — .github/workflows/walk-trial.yml ([CHECKS-ON-GITHUB] stage 3, his D3500). When his PC is busy,
   walk-send.mjs may send a finished desktop walk script to GitHub's Windows machines (his D3993). The rest stay on
   his PC (D1797). Fix round 2 of the code read of 12 Dec 26 moved the checks here from the workflow, so they are tested
   (walk-trial.test.mjs, in deploy.yml's build job):

     node scripts/ci/walk-trial.mjs inputs              (from raptor-port/; reads FORM_SCRIPT, FORM_ARGS, FORM_PORT,
                                                          FORM_PICTURES, writes W_SCRIPT, W_ARGS, W_PORT, W_PICTURES to
                                                          $GITHUB_ENV)
     node scripts/ci/walk-trial.mjs matrix              (the second trial: FORM_SCRIPTS, a list, or FORM_SCRIPT alone,
                                                          checked; writes scripts=<JSON list> to $GITHUB_OUTPUT)
     node scripts/ci/walk-trial.mjs times <jobs.json>   (GitHub's record of a run's jobs, saved by gh api: each machine's
                                                          wait, run and step times — read on his PC, never in the run)
     node scripts/ci/walk-trial.mjs port-free <port>    (red if anything already answers there, on any loopback address)
     node scripts/ci/walk-trial.mjs served <port> <pid> (waits up to 60 s for THIS build — dist/index.html as built —
                                                          served while process <pid>, the run's own server, is alive)

   Why each: a hand-start form is typed by a person, so it is held to what the trial means (Astra 5). The script is a walk
   script under scripts/handpass/ — never a word node would read as its own option (`--eval=…` ran no walk and ended
   green). The pictures folder is under docs/img/handpass/, named, and not there yet: the checkout leaves that whole
   folder out (D1091), so anything already in it is not this walk's evidence, and an empty name uploaded the whole
   project. And the app walked must be this run's own build (Astra 20): `vite preview --strictPort` exits when the port
   is busy, and the old wait took whatever answered — an older preview would have been walked in its place. */
import { existsSync, statSync, readFileSync, appendFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { portAnswers } from './probes-gate.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const NAME = '[A-Za-z0-9][A-Za-z0-9._-]*'
export const SCRIPT_RE = new RegExp(`^scripts/handpass/${NAME}\\.mjs$`)
export const PICTURES_RE = new RegExp(`^docs/img/handpass/${NAME}(/${NAME})*$`)
const ARG_RE = /^[A-Za-z0-9._,=:+-]+$/

/* The form's four values checked against the trial's meaning. `disk` answers isFile / exists for a path from
   raptor-port/ (injected, so the tests need no walk scripts on disk). Returns { values, why }: refused when why is not
   empty. Pure but for disk. */
export function checkInputs(t, disk) {
  const why = []
  const v = {}
  for (const k of ['script', 'args', 'port', 'pictures']) {
    v[k] = String(t[k] ?? '')
    if (/[\r\n]/.test(v[k])) why.push(`the input ${k} holds a line break`)
  }
  if (why.length) return { values: v, why }
  if (!SCRIPT_RE.test(v.script)) why.push(`the script must be a walk script directly under scripts/handpass/, named ….mjs — not ${shown(v.script)}`)
  else if (!disk.isFile(v.script)) why.push(`no such walk script: ${v.script}`)
  if (v.args !== '' && !v.args.split(' ').every((w) => ARG_RE.test(w))) why.push(`the arguments must be plain words, one space apart (letters, digits, . _ , = : + -) — not ${shown(v.args)}`)
  const port = Number(v.port)
  if (!/^\d{4,5}$/.test(v.port) || port < 1024 || port > 65535) why.push(`the port must be a number from 1024 to 65535 — not ${shown(v.port)}`)
  if (!PICTURES_RE.test(v.pictures)) why.push(`the pictures folder must be a named folder under docs/img/handpass/ — not ${shown(v.pictures)}`)
  else if (disk.exists(v.pictures)) why.push(`the pictures folder ${v.pictures} is already there: it would hold old pictures, not this walk's — name a fresh one`)
  return { values: v, why }
}

/* THE SECOND TRIAL ([WALK-TRIAL-2], his D3973): several walk scripts at once, one machine each. The form's `scripts` is
   a space-separated list; empty means the one `script`. Each is held to checkInputs' own rule (a walk script directly
   under scripts/handpass/, there on disk), no repeats, at most MAX_SCRIPTS — a form typed by a person never starts more
   machines than the trial needs. Returns { scripts, why }: refused when why is not empty. Pure but for disk. */
export const MAX_SCRIPTS = 8
export function checkScripts(list, single, disk) {
  const typed = String(list ?? '')
  const one = String(single ?? '')
  const why = []
  // the line break is looked for in the value as typed, before any trimming: a list of only a line break must be
  // refused, never read as empty and quietly walk the one script (Astra 5 of 13 Dec 26)
  if (/[\r\n]/.test(typed)) return { scripts: [], why: ['the input scripts holds a line break'] }
  const raw = typed.trim()
  if (raw === '' && /[\r\n]/.test(one)) return { scripts: [], why: ['the input script holds a line break'] }
  const scripts = raw === '' ? [one] : raw.split(/ +/)
  if (scripts.length > MAX_SCRIPTS) why.push(`at most ${MAX_SCRIPTS} walk scripts at once — not ${scripts.length}`)
  if (new Set(scripts).size !== scripts.length) why.push('a walk script is named twice')
  for (const s of scripts) {
    if (!SCRIPT_RE.test(s)) why.push(`the script must be a walk script directly under scripts/handpass/, named ….mjs — not ${shown(s)}`)
    else if (!disk.isFile(s)) why.push(`no such walk script: ${s}`)
  }
  return { scripts, why }
}

/* THE TIME ZONE ([PC-PLACES] step 1, his D3993): GitHub's machines keep UTC, so a walk reading "today" on a Windows
   machine would read another date than his PC (the second trial: 17:03 UTC was about 01:00 the next day there). The
   send command passes his PC's clock as an OFFSET from UTC — "UTC+08:00" — never its zone's name: the run page is
   public, and a zone's name is a place, which beside the squadron's aircraft would help name the unit (his D58; his
   commit times already show the offset). The Windows job picks a zone at that offset now and sets it before serving.
   An offset or nothing (UTC kept). Pure. */
export const ZONE_RE = /^UTC[+-](0\d|1[0-4]):(00|15|30|45)$/
export function checkZone(z) {
  const v = String(z ?? '')
  if (v === '') return []
  return ZONE_RE.test(v) ? [] : [`the time zone must be an offset from UTC, as UTC+08:00 — not ${shown(v)}`]
}

/* A typed value as it is printed to the run's log: quoted, on one line. GitHub reads a log line that starts with "::"
   as a command to it, so a value typed with a line break in it must never reach the log as typed (Astra 2 of 13 Dec 26). */
export const shown = (v) => JSON.stringify(String(v ?? ''))

/* What GitHub's own record of a run says about each machine (`gh api repos/<owner>/<repo>/actions/runs/<id>/jobs`, saved
   to a file): how long each job waited for a free machine (created → started), how long it ran, and each step's time —
   and for the run, the first job's creation to the last job's end. Seconds, whole. Pure. */
const secs = (a, b) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 1000) : null)
export function jobTimes(jobs) {
  if (!Array.isArray(jobs) || jobs.length === 0) throw new Error('no jobs in the saved record — is it the run\'s jobs list?')
  const rows = jobs.map((j) => ({
    name: j.name,
    runner: j.runner_name || '',
    labels: (j.labels || []).join(','),
    conclusion: j.conclusion,
    waited: secs(j.created_at, j.started_at),
    ran: secs(j.started_at, j.completed_at),
    steps: (j.steps || []).map((s) => ({ name: s.name, took: secs(s.started_at, s.completed_at) })),
  }))
  // a run with any job not yet ended has no whole time: it is not finished (Astra 3 of 13 Dec 26)
  const finished = jobs.every((j) => j.completed_at)
  const created = jobs.map((j) => j.created_at).filter(Boolean).sort()[0]
  const ended = jobs.map((j) => j.completed_at).filter(Boolean).sort().slice(-1)[0]
  return { rows, finished, whole: finished ? secs(created, ended) : null }
}

/* The saved record read as it was written: `gh api … > jobs.json` from Git Bash writes UTF-8; Windows PowerShell 5.1's
   `>` writes UTF-16 with a mark; some tools put a UTF-8 mark first (Astra 4 of 13 Dec 26). Returns its jobs list. */
export function readJobsFile(path) {
  const b = readFileSync(path)
  let text
  if (b[0] === 0xff && b[1] === 0xfe) text = b.subarray(2).toString('utf16le')
  else if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) text = b.subarray(3).toString('utf8')
  else text = b.toString('utf8')
  return JSON.parse(text).jobs
}

/* Wait until a loopback address serves exactly `expected` (this build's index.html) while alive() — the run's own
   server — holds. The host that did, or null. */
export async function waitServed(port, { expected, alive, tries = 120, gapMs = 500, fetchImpl = fetch }) {
  for (let i = 0; i < tries; i++) {
    if (!alive()) return null
    for (const host of ['localhost', '127.0.0.1', '[::1]']) {
      try {
        const r = await fetchImpl(`http://${host}:${port}/`)
        if (r.ok && (await r.text()) === expected) return alive() ? host.replace(/[[\]]/g, '') : null
      } catch (_) { /* not yet */ }
    }
    await new Promise((r) => setTimeout(r, gapMs))
  }
  return null
}

const pidAlive = (pid) => { try { process.kill(pid, 0); return true } catch (e) { return e.code === 'EPERM' } }

async function main([cmd, ...args]) {
  if (cmd === 'inputs') {
    const e = process.env
    const disk = {
      isFile: (p) => { try { return statSync(join(ROOT, p)).isFile() } catch { return false } },
      exists: (p) => existsSync(join(ROOT, p)),
    }
    const { values, why } = checkInputs({ script: e.FORM_SCRIPT, args: e.FORM_ARGS, port: e.FORM_PORT, pictures: e.FORM_PICTURES }, disk)
    for (const [k, val] of Object.entries(values)) console.log(`${k}: ${shown(val)}`)
    if (why.length) { for (const w of why) console.log(`REFUSED: ${w}`); return 1 }
    // the time zone, only where the job passes one (the Windows job); refused like any other wrong value
    const zone = String(e.FORM_ZONE ?? '')
    const zoneWhy = checkZone(zone)
    if (e.FORM_ZONE !== undefined) console.log(`zone: ${shown(zone)}`)
    if (zoneWhy.length) { for (const w of zoneWhy) console.log(`REFUSED: ${w}`); return 1 }
    if (e.GITHUB_ENV) for (const [k, val] of Object.entries(values)) appendFileSync(e.GITHUB_ENV, `W_${k.toUpperCase()}=${val}\n`)
    if (e.GITHUB_ENV && zone) appendFileSync(e.GITHUB_ENV, `W_ZONE=${zone}\n`)
    return 0
  }
  if (cmd === 'matrix') {
    const e = process.env
    const disk = { isFile: (p) => { try { return statSync(join(ROOT, p)).isFile() } catch { return false } } }
    const { scripts, why } = checkScripts(e.FORM_SCRIPTS, e.FORM_SCRIPT, disk)
    console.log(`walk scripts: ${scripts.map(shown).join(' ') || '(none)'}`)
    if (why.length) { for (const w of why) console.log(`REFUSED: ${w}`); return 1 }
    if (e.GITHUB_OUTPUT) appendFileSync(e.GITHUB_OUTPUT, `scripts=${JSON.stringify(scripts)}\n`)
    return 0
  }
  if (cmd === 'times') {
    const { rows, whole, finished } = jobTimes(readJobsFile(args[0]))
    for (const r of rows) {
      console.log(`${r.name} [${r.labels}] ${r.conclusion}: waited ${r.waited} s for a machine, ran ${r.ran} s`)
      for (const s of r.steps) console.log(`    ${s.took ?? '-'} s  ${s.name}`)
    }
    if (!finished) { console.log('the run is not finished: a job has not ended — no whole time yet'); return 1 }
    console.log(`the run, first job made to last job ended: ${whole} s`)
    return 0
  }
  if (cmd === 'port-free') {
    if (await portAnswers(args[0])) { console.log(`REFUSED: something already answers on port ${args[0]} — it would be walked in place of this build`); return 1 }
    console.log(`port ${args[0]} is free`)
    return 0
  }
  if (cmd === 'served') {
    const [port, pid] = args
    const expected = readFileSync(join(ROOT, 'dist', 'index.html'), 'utf8')
    const host = await waitServed(port, { expected, alive: () => pidAlive(Number(pid)) })
    if (!host) { console.log(`REFUSED: this build was not served on port ${port} by its own server (process ${pid}) within 60 s`); return 1 }
    console.log(`this build served at http://${host.includes(':') ? `[${host}]` : host}:${port}/ by process ${pid}`)
    return 0
  }
  console.log('usage: walk-trial.mjs inputs | matrix | times <jobs.json> | port-free <port> | served <port> <pid>')
  return 2
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2)).then((c) => { process.exitCode = c })
