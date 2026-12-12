#!/usr/bin/env node
/* THE WALK TRIAL'S CHECKS — .github/workflows/walk-trial.yml ([CHECKS-ON-GITHUB] stage 3, his D3500; walks stay on his
   PC, D1797, D3970). Fix round 2 of the code read of 12 Dec 26 moved them here from the workflow, so they are tested
   (walk-trial.test.mjs, in deploy.yml's build job):

     node scripts/ci/walk-trial.mjs inputs              (from raptor-port/; reads FORM_SCRIPT, FORM_ARGS, FORM_PORT,
                                                          FORM_PICTURES, writes W_SCRIPT, W_ARGS, W_PORT, W_PICTURES to
                                                          $GITHUB_ENV)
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
  if (!SCRIPT_RE.test(v.script)) why.push(`the script must be a walk script directly under scripts/handpass/, named ….mjs — not "${v.script}"`)
  else if (!disk.isFile(v.script)) why.push(`no such walk script: ${v.script}`)
  if (v.args !== '' && !v.args.split(' ').every((w) => ARG_RE.test(w))) why.push(`the arguments must be plain words, one space apart (letters, digits, . _ , = : + -) — not "${v.args}"`)
  const port = Number(v.port)
  if (!/^\d{4,5}$/.test(v.port) || port < 1024 || port > 65535) why.push(`the port must be a number from 1024 to 65535 — not "${v.port}"`)
  if (!PICTURES_RE.test(v.pictures)) why.push(`the pictures folder must be a named folder under docs/img/handpass/ — not "${v.pictures}"`)
  else if (disk.exists(v.pictures)) why.push(`the pictures folder ${v.pictures} is already there: it would hold old pictures, not this walk's — name a fresh one`)
  return { values: v, why }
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
    for (const [k, val] of Object.entries(values)) console.log(`${k}: ${val || '(empty)'}`)
    if (why.length) { for (const w of why) console.log(`REFUSED: ${w}`); return 1 }
    if (e.GITHUB_ENV) for (const [k, val] of Object.entries(values)) appendFileSync(e.GITHUB_ENV, `W_${k.toUpperCase()}=${val}\n`)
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
  console.log('usage: walk-trial.mjs inputs | port-free <port> | served <port> <pid>')
  return 2
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2)).then((c) => { process.exitCode = c })
