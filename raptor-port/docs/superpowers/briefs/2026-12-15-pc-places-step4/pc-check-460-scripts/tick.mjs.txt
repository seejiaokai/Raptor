// tick.mjs <name> <seconds> [result] [--tree N] [--stubborn]
// A heavy-run stand-in: START/END to events.log, Date.now() every 50 ms to ticks/<name>-<pid>.txt.
import { appendFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
const args = process.argv.slice(2)
const ti = args.indexOf('--tree')
const tree = ti >= 0 ? Number(args[ti + 1]) : 0
const stubborn = args.includes('--stubborn')
const pos = args.filter((a, i) => !a.startsWith('--') && !(ti >= 0 && i === ti + 1))
const [name, seconds = '20', result = '0'] = pos
const root = process.env.TRIAL_CASE || process.cwd()
mkdirSync(join(root, 'ticks'), { recursive: true })
const tf = join(root, 'ticks', `${name}-${process.pid}.txt`)
function mark(e) {
  const l = `${new Date().toISOString()} ${name} ${e} pid=${process.pid} parent=${process.ppid}`
  appendFileSync(join(root, 'events.log'), l + '\n'); console.log(l)
}
if (stubborn) { process.on('SIGINT', () => mark('SIGINT ignored')); process.on('SIGBREAK', () => mark('SIGBREAK ignored')) }
mark('START')
setInterval(() => appendFileSync(tf, Date.now() + '\n'), 50)
for (let i = 0; i < tree; i++) {
  const c = spawn(process.execPath, [process.argv[1], `${name}-child${i}`, seconds, '0', ...(stubborn ? ['--stubborn'] : [])], { stdio: 'inherit', env: process.env })
  mark('CHILD ' + c.pid)
}
setTimeout(() => { mark('END'); process.exit(Number(result)) }, Number(seconds) * 1000)
