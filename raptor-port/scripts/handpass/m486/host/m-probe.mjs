// m-probe v1 (chat 487) - the host's route probe: every step a walker's script starts from, driven once on the frozen build.
import * as L from './m-lib.mjs'
import { addPerson, tickOn } from './m-world.mjs'
const { say, J, shot, sleep } = L
say('m-probe v1')
const lane = async (name, state, fn) => {
  const s = await L.open({ state })
  try { await fn(s) } catch (e) { say('ERROR', name, e.message.split('\n')[0]); await shot(s, name + '-error').catch(() => {}) }
  say(name, 'errs', J(s.errs)); await L.done(s)
}

await lane('world', undefined, async s => {
  await L.signIn(s, 'saber'); say('today in the app', await s.page.evaluate(() => new Date().toString()))
  await L.adminCat(s, 'Squadrons'); await L.hit(s, '#sqNew', 500)
  await s.page.fill('#sqNewNum', '150'); await s.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' }); await L.hit(s, '#sqNewSave', 700)
  await L.users(s); await sleep(400)
  await L.setLines(s, 'Hunter', { 149: 'plan', 150: 'view' })
  for (const p of [{ cs: 'Lark', ini: 'LK', seat: 'Pilot', iso: L.ISO.fri }, { cs: 'Finch', ini: 'FN', seat: 'WSO', iso: '2026-07-20' }]) await addPerson(s, p)
  await shot(s, 'world-users')
  await tickOn(s, 'Saber', 'sched'); await tickOn(s, 'Hunter', 'sched'); await shot(s, 'world-quals')
  await L.war(s); await L.postSheet(s, 'stiff', L.ISO.fri).catch(e => say('sheet', e.message.split('\n')[0])); await shot(s, 'war-sheet')
  say('sheet controls', J(await L.controls(s, '^(po-|postout|pi-|bid-)')))
  await L.saveWorld(s, 'probe')
})
const W = L.world('probe')
/* two readers in their own worlds, side by side */
await Promise.all([
  lane('crew', W, async s => {
    await L.signIn(s, 'saber'); await L.go(s, 'editsched'); await sleep(700)
    for (const d of ['thu', 'fri']) { await L.crewDay(s, d); const c = await L.crew(s); say('crew', d, c?.head, J(c?.sections.map(x => x.head))); await shot(s, 'crew-' + d) }
    for (const d of ['thu', 'fri', 'sat']) say('boxes', d, J(await L.boxes(s, L.DI[d])))
    for (const d of ['thu', 'fri']) { const a = await L.avail(s, L.DI[d]); say('avail', d, a?.head, J(a?.groups), a?.names.length) }
    say('bell', J(await L.bellNow(s)))
  }),
  lane('plan149', W, async s => {
    await L.signIn(s, 'hunter'); await L.war(s, '149'); await shot(s, 'war149')
    say('cells', J((await L.controls(s, '^cell-')).filter(x => /2026-07-18/.test(x)).slice(0, 12)))
  }),
])
await L.closeAll()
