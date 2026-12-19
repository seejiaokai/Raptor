// Runs inside its own console window: inconsole.mjs <envfile> <log> <cwd> <cmd> [args...]
// Starts the command attached to this console (so a key press reaches it), writes its output to
// the log and its exit code at the end. Ignores Ctrl-C itself, as a shell does while a program runs.
import { spawn } from 'node:child_process'
import { readFileSync, appendFileSync, openSync } from 'node:fs'
const [envfile, log, cwd, cmd, ...args] = process.argv.slice(2)
process.on('SIGINT', () => appendFileSync(log, `${new Date().toISOString()} WRAPPER saw Ctrl-C\n`))
process.on('SIGBREAK', () => appendFileSync(log, `${new Date().toISOString()} WRAPPER saw Ctrl-Break\n`))
const env = JSON.parse(readFileSync(envfile, 'utf8'))
appendFileSync(log, `${new Date().toISOString()} START wrapper=${process.pid} ${cmd} ${args.join(' ')}\n`)
const fd = openSync(log, 'a')
const p = spawn(cmd, args, { cwd, env, stdio: ['inherit', fd, fd] })
appendFileSync(log, `${new Date().toISOString()} CHILD ${p.pid}\n`)
p.on('close', (code, sig) => { appendFileSync(log, `${new Date().toISOString()} EXIT ${code} ${sig || ''}\n`); setTimeout(() => process.exit(0), 300) })
