/* THE SEND COMMAND's rules ([PC-PLACES] step 1, his D3993, 13 Dec 26): a finished desktop walk script goes to GitHub's
   Windows machines only when his PC will not be free within about 2½ minutes or the wait cannot be known; from a fresh
   spare branch of its own, never with unsaved work, at most two at once, in his time zone. Run: node --test. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { routeFor, CUTOFF_MS, sendBranch, activeSends, checkSend, checkZone, zoneOf, MAX_SENDS, walkPickedUp, sendForm } from './walk-send.mjs'

test('the route: a free PC or one free within 2½ minutes keeps the walk; a longer or unknown wait sends it', () => {
  assert.equal(CUTOFF_MS, 150_000)
  assert.equal(routeFor({ held: false }), 'pc-free')
  assert.equal(routeFor({ held: true, breakable: 'stale', leftMs: null }), 'pc-free', 'a dead lock is a free PC')
  assert.equal(routeFor({ held: true, breakable: 'gone', leftMs: 900_000 }), 'pc-free')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: 60_000 }), 'pc-soon')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: 150_000 }), 'pc-soon')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: 150_001 }), 'github')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: null }), 'github', 'unknown goes to GitHub')
  assert.equal(routeFor({ held: true, breakable: null, leftMs: -30_000 }), 'github', 'overdue counts as unknown')
})

test('each send has a fresh spare branch of its own under walk/', () => {
  const now = new Date(Date.UTC(2026, 11, 13, 6, 5, 9))
  assert.equal(sendBranch('376', now), 'walk/376-20261213-060509')
  assert.equal(sendBranch('Chat 376 / x', now), 'walk/chat-376-x-20261213-060509')
  assert.equal(sendBranch('', now), 'walk/chat-20261213-060509')
})

test('walks already on GitHub are counted from spare branches only, not finished ones', () => {
  const runs = [
    { headBranch: 'walk/376-1', status: 'in_progress' },
    { headBranch: 'walk/377-1', status: 'queued' },
    { headBranch: 'walk/378-1', status: 'completed' },
    { headBranch: 'claude/x', status: 'in_progress' },
  ]
  assert.equal(activeSends(runs), 2)
  assert.equal(activeSends([]), 0)
})

test('a send is refused with unsaved work, an older walk job, or two sends already out', () => {
  const ok = { dirty: '', workflowText: 'jobs:\n  walk-windows:\n    zone: x\n', active: 0 }
  assert.deepEqual(checkSend(ok), [])
  assert.match(checkSend({ ...ok, dirty: ' M src/a.ts' }).join(' '), /unsaved/)
  assert.match(checkSend({ ...ok, workflowText: 'jobs:\n  walk:\n' }).join(' '), /older walk job/)
  assert.match(checkSend({ ...ok, workflowText: 'jobs:\n  walk-windows:\n' }).join(' '), /older walk job/)
  assert.equal(MAX_SENDS, 2)
  assert.match(checkSend({ ...ok, active: 2 }).join(' '), /already/)
  assert.deepEqual(checkSend({ ...ok, active: 1 }), [])
})

test('the time zone is an offset from UTC or nothing — never a place name, which would show on a public run page', () => {
  assert.deepEqual(checkZone(''), [])
  assert.deepEqual(checkZone('UTC+08:00'), [])
  assert.deepEqual(checkZone('UTC-05:30'), [])
  assert.deepEqual(checkZone('UTC+00:00'), [])
  assert.notDeepEqual(checkZone('Singapore Standard Time'), [], 'a place name is refused')
  assert.notDeepEqual(checkZone('UTC+8'), [])
  assert.notDeepEqual(checkZone('UTC+15:00'), [])
  assert.notDeepEqual(checkZone('UTC+08:00\nx'), [])
  assert.notDeepEqual(checkZone('$(evil)'), [])
})

test("the PC's offset is written as UTC±hh:mm from the clock's own offset", () => {
  assert.equal(zoneOf(-480), 'UTC+08:00')
  assert.equal(zoneOf(300), 'UTC-05:00')
  assert.equal(zoneOf(-330), 'UTC+05:30')
  assert.equal(zoneOf(0), 'UTC+00:00')
})

test("the form is checked on the PC as GitHub will check it — a pictures folder already on the PC is no refusal (GitHub's copy leaves docs/img out)", () => {
  const disk = { isFile: p => p.startsWith('scripts/handpass/'), exists: () => true }
  const ok = { scripts: 'scripts/handpass/tf-walk-c-g4.mjs', args: 'D', port: '4196', pictures: 'docs/img/handpass/2026-12-03-traffic-frozen/C/g4-D' }
  assert.deepEqual(sendForm(ok, disk).why, [])
  assert.deepEqual(sendForm(ok, disk).scripts, ['scripts/handpass/tf-walk-c-g4.mjs'])
  assert.match(sendForm({ ...ok, scripts: 'x.mjs' }, disk).why.join(' '), /walk script/)
  assert.match(sendForm({ ...ok, pictures: 'elsewhere' }, disk).why.join(' '), /pictures folder/)
  assert.match(sendForm({ ...ok, port: '80' }, disk).why.join(' '), /port/)
  assert.equal(sendForm({ ...ok, scripts: 'x.mjs' }, disk).why.length, 1, 'a bad script is said once')
})

test('a send counts as picked up once any walk machine has started', () => {
  assert.equal(walkPickedUp([{ name: 'plan', started_at: '2026-12-13T00:00:00Z' }]), false)
  assert.equal(walkPickedUp([{ name: 'walk (windows) scripts/handpass/a.mjs', started_at: null }]), false)
  assert.equal(walkPickedUp([{ name: 'walk (windows) scripts/handpass/a.mjs', started_at: '2026-12-13T00:00:00Z' }]), true)
  assert.equal(walkPickedUp([]), false)
})
