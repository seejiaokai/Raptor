// Security eleventh fix read (D1411), of commit 26b47e45a3 (exported as
// "copy of 26b47e45a3"). The test asserts the SAFE behaviour and fails on that
// commit. Written in the exported copy only. Everything runs against the
// made-up stand-ins: nothing reaches any address but 127.0.0.1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Refusal } from './limits-lib.mjs'
import { gateRecord } from './limits-live-standin.mjs'
import { simulate } from './limits-standin.mjs'
import { rehearsal } from './limits-rehearsal.mjs'

const harness = new URL('file:///D:/raptor-work/398-db-limits/harness-src/', import.meta.url)
const manual = () => ({ by: 'Opus', date: '2026-12-15', who: 'owner', captureUnreadable: { by: 'Opus', date: '2026-12-15' },
  steps: ['Select the test entry and remove it.'] })

// LOW (fix 3 of 6a.14). round() in limits-tries.mjs: a good C3 whose flow
// then cannot be switched off reaches runFlow's `completed` callback, so the
// round sets completedTry and prints its first line as
// outcome('DONE','OK','A',count) - although the round stopped after C3, the
// later tries never ran, removeMade never ran and the flow is still on.
// 6a.13 printed FAILED for the same event ("a switch-off failure after a
// good try fails the run"). The owner's first line now reads DONE OK.
test('SF11-1 a flow left on after a good C3 is never printed as DONE OK', async () => {
  const { makePage } = await import(new URL('page.mjs', harness).href)
  const { scripts } = await import(new URL('tries.mjs', harness).href)
  const source = Object.fromEntries(['index.html', 'driver.mjs', 'tries.mjs', 'live.mjs', 'data.mjs', 'page.mjs', 'timing.mjs']
    .map(name => [name, readFileSync(new URL(name, harness), 'utf8')]))
  const lines = []
  let ran = false, refused = false
  const join = rehearsal('setup', gateRecord('A', 'the documented interface'), manual())
  const bind = join.bind
  join.bind = async (w, ...args) => {
    await bind(w, ...args)
    w.log = line => lines.push(line)
    const flow = w.flow
    w.flow = async id => {
      const f = await flow(id), off = f.service.switchOff
      f.service.switchOff = async (...a) => {
        if (!ran || id !== 'C3') return off(...a)
        refused = true
        throw Object.assign(new Refusal('HIS_CLICK'), { letter: 'C' })
      }
      return f
    }
    const c3 = w.scripts.C3
    w.scripts = { ...w.scripts, async C3(...a) { const r = await c3(...a); ran = true; return r } }
  }
  await assert.rejects(simulate({ source, scripts, makePage, join }), error => {
    assert.equal(error.cause?.code, 'HIS_CLICK')
    return true
  })
  // Controls: C3 itself completed, the switch-off was refused, and the
  // cleanup line says so with C's letter.
  assert.ok(ran && refused, 'control: C3 completed and its switch-off failed')
  assert.match(lines.at(-1), /^FAILED HIS_CLICK C \d+ results\/ Flow switch-off still required\./, 'control: the cleanup line')
  assert.doesNotMatch(lines.at(-2), /^DONE/, 'the round stopped with a flow still on, yet its first line reads ' + lines.at(-2))
})
