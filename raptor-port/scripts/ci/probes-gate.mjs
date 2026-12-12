#!/usr/bin/env node
/* THE PROBES GATE — the six adapted browser probes and the speed check, run against the built app, on GitHub's machines
   and on his PC alike ([CHECKS-ON-GITHUB] stage 2, his D3500: "tests and checks move from his PC to GitHub's machines as
   far as possible"). Until 12 Dec 26 both were PC-only and needed a preview started by hand.

     node scripts/ci/probes-gate.mjs --port 4173 [--runs 3]      (from raptor-port/, after `npm run build`)

   It serves dist/ itself (vite's own program run by node — no shell, so stopping it stops the server, on Windows too),
   refuses a port that already answers (another chat's server would be tested in place of this build), waits for the
   server on every loopback address (the Tracker smoke's lesson of 12 Nov 26: in Playwright's image `localhost` names
   both 127.0.0.1 and ::1), then runs `probes/adapted/run-all.cjs` --runs times and `probes/perf-port.cjs` once, with
   PORT_URL set, and stops the server whatever happens. Both outputs are printed whole.

   RED unless every probes run ends "all 6 adapted probes passed" AND the speed check ends "4 passed · 0 failed" — each
   with exit 0 — and the server is still up after them. The tallies are read, not only the exit codes: the speed check
   exited 0 whatever failed until 12 Dec 26 (A-H1, O-H1 of the plan's blind reads). --runs > 1 is the flakiness measure
   (O-L7): these checks gate `main`, so a flaky one would hold up every merge. */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = join(HERE, '..', '..')
const PROBES_DONE = /^all 6 adapted probes passed\s*$/m
const PERF_DONE = /^4 passed · 0 failed\s*$/m

/* The verdict, from what ran: { probes: [{out, code}…], perf: {out, code} | null, serverDied?: string }. Pure. */
export function verdict({ probes = [], perf = null, serverDied = '' }) {
  const why = []
  if (!probes.length) why.push('the adapted probes never ran')
  probes.forEach((r, i) => {
    const n = `adapted probes, run ${i + 1} of ${probes.length}`
    if (r.code !== 0) why.push(`${n}: exit ${r.code}`)
    else if (!PROBES_DONE.test(r.out)) why.push(`${n}: did not end "all 6 adapted probes passed"`)
  })
  if (!perf) why.push('the speed check never ran')
  else if (perf.code !== 0) why.push(`the speed check: exit ${perf.code}`)
  else if (!PERF_DONE.test(perf.out)) why.push('the speed check did not end "4 passed · 0 failed"')
  if (serverDied) why.push(`the preview server stopped part-way (${serverDied})`)
  return { ok: why.length === 0, why }
}

/* Does anything answer on this port, on any loopback address? */
export async function portAnswers(port) {
  for (const host of ['127.0.0.1', '[::1]', 'localhost']) {
    try {
      const ctl = new AbortController()
      const t = setTimeout(() => ctl.abort(), 1500)
      await fetch(`http://${host}:${port}/`, { signal: ctl.signal }).finally(() => clearTimeout(t))
      return true
    } catch (_) { /* nothing there */ }
  }
  return false
}

const waitFor = async (port, alive) => {
  for (let i = 0; i < 120 && alive(); i++) {
    for (const host of ['localhost', '127.0.0.1', '[::1]']) {
      try { if ((await fetch(`http://${host}:${port}/`)).ok) return true } catch (_) { /* not yet */ }
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  return false
}

/* One child, its output printed as it comes and kept for the verdict. */
const runNode = (file, env) => new Promise((res) => {
  const p = spawn(process.execPath, [file], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] })
  let out = ''
  p.stdout.on('data', (d) => { out += d; process.stdout.write(d) })
  p.stderr.on('data', (d) => { process.stderr.write(d) })
  p.on('error', (e) => res({ out, code: `could not start (${e.code || e.message})` }))
  p.on('close', (code, sig) => res({ out, code: code ?? sig }))
})

async function main(argv) {
  const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d }
  const port = Number(opt('--port', '4173'))
  const runs = Math.max(1, Number(opt('--runs', '1')))
  if (!Number.isInteger(port) || port < 1024 || port > 65535) { console.log(`probes gate: a bad port (${opt('--port')})`); return 1 }
  if (!existsSync(join(ROOT, 'dist', 'index.html'))) { console.log('probes gate: no dist/ — run `npm run build` first'); return 1 }
  if (await portAnswers(port)) { console.log(`probes gate: something already answers on port ${port} — it would be tested in place of this build; stop it by its port, or pick another`); return 1 }

  const vite = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js')
  const server = spawn(process.execPath, [vite, 'preview', '--port', String(port), '--strictPort'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'] })
  let serverErr = '', died = ''
  server.stderr.on('data', (d) => { serverErr = (serverErr + d).slice(-4000) })
  server.on('exit', (c, s) => { died = `it exited ${c ?? s}` })
  const stop = () => {
    if (died) return
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
    try { server.kill() } catch (_) { /* gone */ }
  }
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { stop(); process.exit(1) })

  const t0 = Date.now()
  const secs = () => `${Math.round((Date.now() - t0) / 1000)} s`
  const ran = { probes: [], perf: null, serverDied: '' }
  try {
    if (!await waitFor(port, () => !died)) {
      console.log(`probes gate: the preview server never came up on port ${port}${died ? ` (${died})` : ''}`)
      if (serverErr.trim()) console.log(serverErr)
      return 1
    }
    const env = { ...process.env, PORT_URL: `http://localhost:${port}/` }
    for (let i = 1; i <= runs; i++) {
      console.log(`\n##### adapted probes, run ${i} of ${runs} (${secs()}) #####`)
      ran.probes.push(await runNode(join('probes', 'adapted', 'run-all.cjs'), env))
      if (died) break
    }
    if (!died) {
      console.log(`\n##### the speed check (${secs()}) #####`)
      ran.perf = await runNode(join('probes', 'perf-port.cjs'), env)
    }
    ran.serverDied = died
  } finally { stop() }

  const v = verdict(ran)
  console.log(`\nprobes gate: ${v.ok ? 'passed' : 'FAILED'} in ${secs()}`)
  for (const w of v.why) console.log(`  - ${w}`)
  if (!v.ok && process.env.GITHUB_ACTIONS) console.log(`::error title=Adapted probes and speed check::${v.why.join('; ')}`)
  return v.ok ? 0 : 1
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2)).then((c) => process.exit(c))
