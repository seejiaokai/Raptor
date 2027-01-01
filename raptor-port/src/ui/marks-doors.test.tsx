// @vitest-environment jsdom
/* EVERY COMMAND ENDS IN THE ONE WORKING-OUT OF A PUBLISHED DAY'S MARKS ([UNPUBLISH-MARKS]; D98, AM20): a person deleted or posted
   out, Save reason with nothing changed, a drag between days, a command that calls for no mark, a read-only week. */
import { expect, it } from 'vitest'
import { pastMidnight } from '../test-support/msq-world'
import { friday, FRONT, seat } from '../test-support/waiting-doors'
import { press } from '../test-support/waiting-kit'
import { file, FRI, go, inp, pend, pub, redo, settle, sheet, THU, txt, undo, ver } from '../test-support/ground-load-kit'
import { at, issue, steps, three as edit, useMarksWorld, wave, words, written } from '../test-support/marks-kit'
import { daySnapOf, SCHED } from '../engine/publish'
import { logEdit } from '../engine/editlog'
import { idsOf } from '../engine/inputs'
import { slotVal } from '../engine/slots'
import { clearPreservedBlob, preservedBlob, setPreservedBlob } from '../engine/weekstash'
import { CURWEEK } from '../engine/waves'
import { commandStream } from '../command'
import { postOut } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { schedBaselineClean, schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { setBoardDay, setPage } from '../state/view'
import { cxCommit } from './board'
import { dayHTML } from './html'
import { applyDrop, dragFrom, setDrag } from './drag'

useMarksWorld(true)

const all = () => JSON.stringify([sheet(THU), friday(), SCHED.pending, SCHED.changes, SCHED.added, SCHED.als, idsOf(inp())])
const chairs = (i: number) => [i + '.0.0.0.p', 'd:' + i + '.0.0', 's:' + i + '.amt.0.p', 'a:' + i + '.0.1', 'g:' + i + '.0']
for (const post of [false, true]) for (const away of [false, true]) it((post ? 'posting on its date' : 'Delete') + ', two published days, away ' + away, async () => {
  const thu = sheet(THU)
  for (const field of ['waves', 'dutywaves', 'sims', 'allhands', 'ground']) {
    thu[field] = JSON.parse(JSON.stringify(friday()[field]), (k, v) => k === 'rid' ? 'thu' + v : v)
  }
  await settle()
  for (const i of [THU, FRI]) {
    for (const k of chairs(i)) await seat(k, 'pike')
    if (i === FRI) await pub(i)
    for (const k of chairs(i)) await seat(k, 'rocky')
    if (i === FRI) await issue(1)
    else await pub(i)
    expect(chairs(i).map(slotVal)).toEqual(Array(5).fill('rocky'))
  }
  const frozen = JSON.stringify([SCHED.orig, SCHED.als])
  if (away) await go(7)
  setPage('admin')
  const start = commandStream().length
  if (post) { expect(postOut('rocky', '2026-07-16', 'delete')).toBe(true); await settle(); pastMidnight() }
  else expect(deletePerson('rocky')).toBeNull()
  await settle()
  expect(written(start)).toEqual([])
  const read = async () => {
    await go(FRI)
    for (const i of [THU, FRI]) {
      expect(chairs(i).map(slotVal)).toEqual(Array(5).fill(''))
      expect(pend(i)).toBeGreaterThan(0)
      expect.soft(chairs(i).map(at), 'day ' + i).toEqual(Array(5).fill(i === FRI ? -2 : -1))
    }
    expect(JSON.stringify([SCHED.orig, SCHED.als])).toBe(frozen)
  }
  await read(); await go(7); await read()
  const next = commandStream().length
  await txt('wl:4.0', 'LATE')
  expect([...new Set(written(next))]).toEqual([expect.stringMatching(/#4$/)])
  await undo(); await read()
  await redo(); await read()
}, 60000)

const boxes: [string, string, string][] = [
  ['lcx', '4.0.0.0', 'fr:4.0.0.0'], ['pcx', '4.1', 'ap:4.1.prog'], ['drcx', '4.0.0', 'dr:4.0.0.role'],
  ['srcx', '4.amt.0', 'sr:4.amt.0.label'], ['grcx', '4.0', 'gr:4.0.prog'],
]
for (const [button, id, k] of boxes) it('Save reason unchanged, then changed, ' + button, async () => {
  const save = async (why: string) => { press({ [button]: id }); cxCommit(true, why); await settle() }
  await pub(FRI); await save('WX'); expect(at(k)).toBe(-1); await issue(1)
  expect(at(k)).toBe(1)
  const start = commandStream().length, old = steps()
  await save('WX')
  expect.soft([at(k), pend(FRI), written(start), steps()]).toEqual([1, 0, [], old])
  await save('NEW'); expect([at(k), pend(FRI)]).toEqual([-2, 1])
  expect(steps()).toBe(old + 1)
  await undo(); expect.soft([at(k), pend(FRI)]).toEqual([1, 0])
  await redo(); expect([at(k), pend(FRI)]).toEqual([-2, 1])
})

it('which press is undone after Save reason with the same words and a week round trip', async () => {
  const save = async () => { press({ pcx: '4.0' }); cxCommit(true, 'WX'); await settle() }
  await pub(FRI)
  const original = ver(FRI)
  await save(); await issue(1)
  const al = ver(FRI), old = steps(), start = commandStream().length
  const state = () => [ver(FRI), pend(FRI), at('ap:4.0.prog')]
  await save()
  expect([steps(), commandStream().length, state()]).toEqual([old, start, [al, 0, 1]])
  await go(7); await go(FRI)
  expect(state()).toEqual([al, 0, 1])
  await undo(); expect(state()).toEqual([original, 1, -1])
  await redo(); expect(state()).toEqual([al, 0, 1])
})

for (const swapSeat of [false, true]) for (const refuse of [false, true]) it('cross-day drag, seat first ' + swapSeat + ', refused ' + refuse, async () => {
  // A second place on the desk is already his. In one direction this fails before the drop,
  // in the other it is the hand-back to the seat inside the swap that refuses it.
  const key = refuse ? 'd:4.0.0' : FRONT
  if (refuse) await seat(key + '.x0', 'pike')
  await file(swapSeat ? ['pike'] : ['pike', 'shaft'], THU)
  await pub(THU); await pub(FRI)
  await seat(key, refuse ? 'shaft' : 'pike'); await issue(1)
  await seat(key, 'rocky')
  setBoardDay(null)
  const h = document.createElement('div')
  h.innerHTML = dayHTML(THU, true) + dayHTML(FRI, true)
  const place = h.querySelector('[data-slot="' + key + '"]')!, person = h.querySelector('[data-slot^="g:3."] [data-person="pike"]')!
  expect(place && person).toBeTruthy()
  const before = all(), old = steps(), start = commandStream().length
  setDrag(dragFrom(swapSeat ? place : person))
  expect(applyDrop(swapSeat ? person : place, 0, 0)).toBe(!refuse)
  await settle()
  if (refuse) {
    expect([all(), steps(), written(start)]).toEqual([before, old, []])
    return
  }
  expect(steps()).toBe(old + 1)
  expect([...new Set(written(start))]).toEqual([expect.stringMatching(/#4$/)])
  const changed = () => {
    expect(idsOf(inp())).toEqual(swapSeat ? ['rocky'] : ['shaft'])
    expect([slotVal(key), pend(FRI)]).toEqual(['pike', 0])
    expect(pend(THU)).toBeGreaterThan(0)
    expect.soft(at(key)).toBe(1)
  }
  changed()
  await undo(); expect([slotVal(key), at(key), pend(THU)]).toEqual(['rocky', -2, 0])
  expect(idsOf(inp())).toEqual(swapSeat ? ['pike'] : ['pike', 'shaft'])
  await redo(); changed()
  await go(7); await go(FRI); changed()
})

it('a command with no mark call, followed by one with a mark alone and no edit', async () => {
  await pub(FRI)
  const old = steps(), start = commandStream().length
  schedWrite(SCHED_TYPES.text, () => { const old = wave().label; wave().label = 'EARLY'; logEdit('wl:4.0', old, wave().label) })
  await settle()
  expect.soft([at('wl:4.0'), steps()]).toEqual([-1, old + 1])
  expect([...new Set(written(start))]).toEqual([expect.stringMatching(/#4$/)])
  await undo(); expect([wave().label, at('wl:4.0')]).toEqual(['WAVE 1', 0])
  await redo(); expect.soft([wave().label, at('wl:4.0')]).toEqual(['EARLY', -1])
  const s = commandStream().length
  schedWrite(SCHED_TYPES.text, () => { SCHED.added['dn:4.0'] = 1 })
  await settle()
  expect.soft([SCHED.added['dn:4.0'], written(s), schedBaselineClean()]).toEqual([undefined, [], true])
})

it('a read-only week refuses Delete and stays byte for byte', async () => {
  await pub(FRI)
  const snap = () => JSON.stringify([friday(), SCHED, daySnapOf(FRI, ver(FRI))])
  const original = snap(), start = commandStream().length
  setPreservedBlob(CURWEEK, original)
  try {
    setPage('admin')
    expect(deletePerson('rocky')).toContain("can't be changed")
    await settle()
    expect([snap(), preservedBlob(CURWEEK), written(start)]).toEqual([original, original, []])
  } finally { clearPreservedBlob(CURWEEK) }
})
