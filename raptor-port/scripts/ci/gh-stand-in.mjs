/* A STAND-IN FOR `gh`, FOR TESTS ALONE (28 Dec 26). Loaded before a script of ours (node --import, by its test: pages-publish.test.mjs), it
 * takes every call of the `gh` command that script or a script it starts makes, writes the question down in the file GH_STAND_IN names,
 * and refuses it, so no test asks GitHub or waits on it, whatever is installed or signed in on the machine. Every other command (git) runs
 * as it is. A call the scripts do not make today is refused here too, never let through.
 * GH_STAND_IN_SAYS, where a test sets it, names a file of answers, [[a part of the question, the answer], …]: a question that holds the part gets
 * the answer as gh would print it, and is written down all the same; any other is refused.
 * A pause of whole seconds, which the scripts take before they ask again, is written down and not waited out: with nobody asked there is
 * nothing to wait for. Without GH_STAND_IN it stops the script at once, so it can never be in use by mistake. */
import childProcess from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'

const log = process.env.GH_STAND_IN
if (!log) throw new Error('gh-stand-in.mjs is for a test: GH_STAND_IN names no file to write to')
const note = words => appendFileSync(log, words + '\n')
const refused = args => { note('asked: ' + (args ?? []).join(' ')); return Object.assign(new Error('a stand-in for gh: nobody is asked'), { code: 1, status: 1, stdout: '', stderr: '' }) }
const says = process.env.GH_STAND_IN_SAYS ? JSON.parse(readFileSync(process.env.GH_STAND_IN_SAYS, 'utf8')) : []
const answer = args => says.find(([part]) => (args ?? []).join(' ').includes(part))
const isGh = file => /^(?:.*[\\/])?gh(?:\.exe)?$/i.test(String(file))

for (const name of ['execFile', 'execFileSync', 'spawn', 'spawnSync']) {
  const real = childProcess[name]
  childProcess[name] = Object.assign(function (file, args, ...rest) {
    if (!isGh(file)) return real.call(this, file, args, ...rest)
    const e = refused(args), done = rest.at(-1), said = answer(args)
    if (said && name === 'execFile' && typeof done === 'function') return void setImmediate(done, null, JSON.stringify(said[1]), '')
    if (name === 'execFile' && typeof done === 'function') return void setImmediate(done, e, '', '')
    throw e
  }, real)
}
syncBuiltinESMExports()

const wait = globalThis.setTimeout
globalThis.setTimeout = Object.assign((f, ms, ...rest) => { if (ms >= 1000) { note('paused: ' + ms); ms = 0 } return wait(f, ms, ...rest) }, wait)
