// Chat 460's PC check helper (disposable; outside every checkout). Starts commands in a
// copy with one case's disposable lock, record and heavy history, logs every line with a
// time stamp, and reads status, processes and listeners. Plain file, no encoded loaders.
import { spawn, execFileSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, existsSync, writeFileSync, openSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

export const R = 'D:/raptor-work/460/pc/run'
export const S = R + '/s'
export const COPY = { A: 'D:/raptor-work/460/pc/A/raptor-port', B: 'D:/raptor-work/460/pc/B/raptor-port', C: 'D:/raptor-work/460/pc/C/raptor-port' }
const CLEAR = ['CI', 'RAPTOR_GATE_HOLDER', 'RAPTOR_LIGHT_TICKET', 'RAPTOR_WALK_GROUP', 'RAPTOR_WALK_PREVIEW',
  'WALK_PORT', 'WALK_BROWSERS', 'WALK_LATE_MS', 'HP_URL', 'HP_STATE', 'NODE_OPTIONS', 'APP_URL',
  'E2E_PORT', 'SMOKE_PORT', 'SMOKE_PART', 'GATELOCK_BEAT_MS', 'GATELOCK_MAX_BEAT_MS',
  'SN_ONLY', 'SN_CSS', 'SN_JS', 'PORT', 'CLAUDE_CODE_SESSION_ID', 'RAPTOR_TEST_CPU']

export const caseRoot = c => `${R}/${c}`
export function env(copy, c, tag, extra = {}) {
  const e = { ...process.env }
  for (const n of CLEAR) delete e[n]
  const root = caseRoot(c)
  mkdirSync(`${root}/logs`, { recursive: true }); mkdirSync(`${root}/pictures/${tag}`, { recursive: true })
  Object.assign(e, {
    RAPTOR_GATE_LOCK: `${root}/checks-lock`, RAPTOR_PC_RECORD: `${root}/record`,
    RAPTOR_GATE_HISTORY: `${root}/heavy-history.jsonl`, CLAUDE_CODE_HOST_SESSION_ID: `trial-${copy}`,
    HP_SHOTS: `${root}/pictures/${tag}`, HP_OUT: `${root}/pictures/${tag}/result.json`,
    TRIAL_TAG: tag, TRIAL_CASE: root
  })
  for (const [k, v] of Object.entries(extra)) { if (v === null) delete e[k]; else e[k] = String(v) }
  return e
}

const t0 = Date.now()
export const stamp = () => new Date().toISOString()
export const since = () => ((Date.now() - t0) / 1000).toFixed(1).padStart(6)
export function note(c, line) {
  const l = `${stamp()} [+${since()}s] ${line}`
  mkdirSync(`${caseRoot(c)}/logs`, { recursive: true })
  appendFileSync(`${caseRoot(c)}/logs/_steps.txt`, l + '\n'); console.log(l)
}

// Start one command; resolves {code, out, pid} when it ends. out holds every line.
export function run(copy, c, tag, cmd, args, { extra = {}, cwd, quiet = false } = {}) {
  const e = env(copy, c, tag, extra)
  const log = `${caseRoot(c)}/logs/${tag}.txt`
  const p = spawn(cmd, args, { cwd: cwd || COPY[copy], env: e, shell: false, windowsHide: true })
  const out = []
  const onData = which => d => {
    for (const line of String(d).split(/\r?\n/)) {
      if (!line) continue
      const l = `${stamp()} ${which} ${line}`
      out.push(line); appendFileSync(log, l + '\n')
      if (!quiet) console.log(`  [${tag}] ${line}`)
    }
  }
  p.stdout.on('data', onData('out')); p.stderr.on('data', onData('err'))
  appendFileSync(log, `${stamp()} START pid=${p.pid} ${cmd} ${args.join(' ')}\n`)
  const done = new Promise(res => p.on('close', (code, sig) => {
    appendFileSync(log, `${stamp()} EXIT ${code} ${sig || ''}\n`)
    if (!quiet) console.log(`  [${tag}] EXIT ${code}${sig ? ' ' + sig : ''}`)
    res({ code, sig, out, pid: p.pid })
  }))
  done.pid = p.pid; done.proc = p; done.out = out
  return done
}
export const node = (copy, c, tag, args, o) => run(copy, c, tag, process.execPath, args, o)
export const walk = (copy, c, tag, wargs, extra = {}, o = {}) =>
  node(copy, c, tag, ['--import', './scripts/pc-browser.mjs', `${S}/walk.mjs`, ...wargs], { ...o, extra: { WALK_PORT: 'auto', ...extra } })
export const heavy = (copy, c, tag, name, secs, result = 0, more = [], o = {}) =>
  node(copy, c, tag, ['scripts/gatelock.mjs', 'exec', name, '--', process.execPath, `${S}/tick.mjs`, tag, String(secs), String(result), ...more], o)
export const light = (copy, c, tag, secs, o = {}) => node(copy, c, tag, [`${S}/light.mjs`, tag, String(secs)], o)
export const npm = (copy, c, tag, args, o = {}) => run(copy, c, tag, 'cmd.exe', ['/d', '/s', '/c', 'npm.cmd ' + args], o)

export async function status(copy, c, tag = 'status', json = false) {
  const r = await node(copy, c, tag, ['scripts/gatelock.mjs', 'status', ...(json ? ['--json'] : [])], { quiet: true })
  note(c, `STATUS(${copy}) ${r.out.join(' | ')}`)
  return r.out.join('\n')
}

// Every process of this check (command lines naming the check's folders), and browsers.
export function census(c, label) {
  let rows = []
  try {
    const ps = `Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'raptor-work.460.pc' -or ($_.Name -match 'chrome|headless_shell|WebKit|Playwright' -and $_.CommandLine -match 'playwright') } | Select-Object ProcessId,ParentProcessId,Name,@{n='Created';e={$_.CreationDate.ToString('o')}},CommandLine | ConvertTo-Json -Compress`
    const raw = execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { encoding: 'utf8', maxBuffer: 1 << 26 })
    rows = raw.trim() ? [].concat(JSON.parse(raw)) : []
  } catch (e) { rows = [{ error: e.message }] }
  mkdirSync(`${caseRoot(c)}/logs`, { recursive: true })
  const mine = rows.filter(r => r.ProcessId !== process.pid && !/census|trial\.mjs|step-/.test(r.CommandLine || ''))
  appendFileSync(`${caseRoot(c)}/logs/_census.txt`, `${stamp()} ${label}\n` + mine.map(r => `  ${r.ProcessId}<${r.ParentProcessId} ${r.Name} ${(r.CommandLine || '').slice(0, 200)}`).join('\n') + '\n')
  note(c, `CENSUS ${label}: ${mine.length} (${[...new Set(mine.map(r => r.Name))].join(',')})`)
  return mine
}
export function listeners(c, label) {
  let out = ''
  try {
    out = execFileSync('powershell.exe', ['-NoProfile', '-Command',
      "Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -ge 4300 -and $_.LocalPort -le 4649 } | ForEach-Object { \"$($_.LocalPort):$($_.OwningProcess)\" }"], { encoding: 'utf8' }).trim().replace(/\r?\n/g, ' ')
  } catch (e) { out = 'error ' + e.message }
  note(c, `LISTEN ${label}: ${out || 'none'}`)
  return out
}
export const read = f => existsSync(f) ? readFileSync(f, 'utf8') : null
export const lines = f => (read(f) || '').split(/\r?\n/).filter(Boolean)
export { wait }
// Last tick written by any tick file whose name starts with prefix (ms epoch), or 0.
export function lastTick(c, prefix = '') {
  const dir = `${caseRoot(c)}/ticks`
  if (!existsSync(dir)) return 0
  let last = 0
  for (const f of execFileSync('cmd.exe', ['/d', '/c', 'dir', '/b', dir.replaceAll('/', '\\')], { encoding: 'utf8' }).split(/\r?\n/).filter(n => n.startsWith(prefix)))
    for (const l of lines(`${dir}/${f}`)) last = Math.max(last, Number(l) || 0)
  return last
}
// Poll a function every ms until it returns truthy or the time is up.
export async function until(fn, ms = 60000, every = 250) {
  const end = Date.now() + ms
  while (Date.now() < end) { const v = await fn(); if (v) return v; await wait(every) }
  return null
}
export function kill(pid) { try { execFileSync('taskkill.exe', ['/PID', String(pid), '/F'], { stdio: 'ignore' }); return true } catch { return false } }
// Start a command in its own classic console window (conhost). Returns {conhost, log}; the
// command's pid is read from the log's CHILD line.
export async function inConsole(copy, c, tag, cmd, args, { extra = {}, cwd } = {}) {
  const root = caseRoot(c)
  const envfile = `${root}/logs/${tag}.env.json`
  writeFileSync(envfile, JSON.stringify(env(copy, c, tag, extra)))
  const log = `${root}/logs/${tag}.txt`
  // Opened through PowerShell's Start-Process: a console started straight from this hidden
  // process was slow or did not start at all (measured in P0).
  const list = ['powershell.exe', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', `${S}/runner.ps1`, process.execPath, `${S}/inconsole.mjs`, envfile, log, cwd || COPY[copy], cmd, ...args]
    .map(a => '"' + String(a).replaceAll('"', '\\"') + '"').join(' ')
  const pid = execFileSync('powershell.exe', ['-NoProfile', '-Command',
    `(Start-Process conhost.exe -ArgumentList '${list.replaceAll("'", "''")}' -PassThru).Id`], { encoding: 'utf8' }).trim()
  const h = { pid: Number(pid) }
  const child = await until(() => { const m = (read(log) || '').match(/CHILD (\d+)/); return m && Number(m[1]) }, 30000, 100)
  const wrapper = Number(((read(log) || '').match(/wrapper=(\d+)/) || [])[1]) || null
  note(c, `CONSOLE ${tag}: conhost ${h.pid}, wrapper ${wrapper}, command ${child}`)
  return { conhost: h.pid, wrapper, child, log }
}
export function ps1(file, ...args) {
  try { return execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', `${S}/${file}`, ...args.map(String)], { encoding: 'utf8' }).trim() }
  catch (e) { return 'FAILED ' + (e.stdout || '') + (e.stderr || e.message) }
}
export const exitOf = log => { const m = (read(log) || '').match(/EXIT (\S+)/); return m ? m[1] : null }
// A command that must outlive the step script: detached, output to its log, never awaited.
export function bg(copy, c, tag, cmd, args, { extra = {}, cwd } = {}) {
  const log = `${caseRoot(c)}/logs/${tag}.txt`
  const e = env(copy, c, tag, extra)
  appendFileSync(log, `${stamp()} START(bg) ${cmd} ${args.join(' ')}\n`)
  const fd = openSync(log, 'a')
  const p = spawn(cmd, args, { cwd: cwd || COPY[copy], env: e, detached: true, stdio: ['ignore', fd, fd], windowsHide: true })
  p.unref()
  note(c, `BG ${tag} pid ${p.pid}`)
  return p.pid
}
export function save(c, name, text) { writeFileSync(`${caseRoot(c)}/${name}`, text) }
