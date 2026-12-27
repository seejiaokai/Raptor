// m-probe2 v1 (chat 488, 20 Dec 26) - the rest of the route: the OIL list, the Board, the phone. One world, then five readers
// side by side, each in its own copy of it. READS only: no line here is a verdict on the app.
import * as L from './m-more.mjs'
import { addPerson, tickOn } from './m-world.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep } = L
say('m-probe2 v1')
const t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000) + 's'
const lane = async (name, opener, fn) => {
  const s = await opener()
  try { await fn(s) } catch (e) { say('ERROR', name, e.message.split('\n')[0]); await shot(s, name + '-error').catch(() => {}) }
  say(name, 'errs', J(s.errs), secs()); await L.done(s)
}
let LARK = null
const CELL = L.cell, SAT = L.ISO.sat, names = c => c && { head: c.head, lark: c.all.includes(LARK), n: c.all.length }
const lists = async (s, at) => say('  OIL list', at, J(await L.oil(s)))
const has = b => J(Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v && { n: v.length, lark: v.includes('Lark'), saber: v.includes('Saber'), hunter: v.includes('Hunter') }])))

await lane('world', () => L.open(), async s => {
  await L.signIn(s, 'saber')
  await L.adminCat(s, 'Squadrons'); await L.hit(s, '#sqNew', 500)
  await s.page.fill('#sqNewNum', '150'); await s.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' }); await L.hit(s, '#sqNewSave', 700)
  await L.users(s); await sleep(400); await L.setLines(s, 'Hunter', { 149: 'plan', 150: 'view' })
  LARK = await addPerson(s, { cs: 'Lark', ini: 'LK', seat: 'Pilot', iso: L.ISO.fri })
  say('ticks', J([await tickOn(s, 'Saber', 'sched'), await tickOn(s, 'Hunter', 'sched')]))
  await L.saveWorld(s, 'probe2')
})
const W = L.world('probe2'), desk = () => L.open({ state: W }), phone = () => L.open({ state: W, phone: true })

await Promise.all([
  lane('crew', desk, async s => {
    await L.signIn(s, 'saber'); await L.go(s, 'editsched'); await sleep(700)
    for (const d of ['thu', 'fri']) { say('crew', d, 'reached', await L.crewDay(s, d), J(names(await L.crew(s)))); await shot(s, 'crew-' + d) }
  }),
  lane('board', desk, async s => {
    await L.signIn(s, 'saber')
    for (const d of ['thu', 'fri']) {
      say('board', d, 'open', await L.board(s, L.DI[d]), J(names(await L.crew(s, 'board'))))
      say('board boxes', d, has(await L.boxes(s, L.DI[d], 'board')))
      await shot(s, 'board-' + d); await L.boardDone(s)
    }
  }),
  lane('oil', desk, async s => {
    await L.signIn(s, 'hunter'); await L.war(s, '149')
    say('picked', J(await L.pickDays(s, CELL('kes9', SAT), CELL('osp9', SAT)))); await shot(s, 'oil-sheet')
    await L.fileFor(s, 'OD'); await lists(s, 'opened'); await shot(s, 'oil-list')
    await L.oilPress(s, 'yesall'); await lists(s, 'yes to all'); await L.oilPress(s, 'save'); await lists(s, 'saved'); await shot(s, 'oil-saved')
    await L.hit(s, '#undoBtn', 1000); await shot(s, 'oil-undone'); await L.hit(s, '#redoBtn', 1000); await shot(s, 'oil-redone')
    await L.holiday(s, '2026-07-21', 'Probe Day'); await lists(s, 'holiday'); await shot(s, 'oil-holiday')
  }),
  lane('phone', phone, async s => {
    await L.signIn(s, 'saber'); await L.go(s, 'editsched'); await sleep(700)
    say('phone drawer open', await L.drawer(s, true))
    for (const d of ['thu', 'fri']) { say('phone crew', d, 'reached', await L.crewDay(s, d), J(names(await L.crew(s)))); await shot(s, 'phone-crew-' + d) }
    say('phone drawer shut', !(await L.drawer(s, false)))
    say('phone boxes fri', has(await L.boxes(s, L.DI.fri)))
    const a = await L.avail(s, L.DI.fri); say('phone avail fri', a?.head, J(a?.groups), a?.names.length, 'lark', a?.names.includes(LARK))
    say('phone board', await L.board(s, L.DI.thu)); say('phone board drawer', await L.drawer(s, true), J(names(await L.crew(s, 'board')))); await shot(s, 'phone-board')
    await L.drawer(s, false); await L.boardDone(s); say('phone bell', J(await L.bellNow(s)), J(await L.bellLines(s)))
  }),
  lane('finger', () => L.openFinger({ state: W }), async s => {
    await L.signIn(s, 'hunter'); await L.war(s, '149')
    say('finger picked', J(await L.pickDays(s, CELL('kes9', SAT), CELL('osp9', SAT)))); await shot(s, 'finger-sheet')
    await L.fileFor(s, 'OD'); await lists(s, 'finger, opened'); await shot(s, 'finger-list')
    await L.oilPress(s, 'yesall'); await L.oilPress(s, 'save'); await lists(s, 'finger, saved'); await shot(s, 'finger-saved')
  }),
])
await L.closeAll(); await L.closeFinger(); say('done', secs())
await finishWalk(0)
