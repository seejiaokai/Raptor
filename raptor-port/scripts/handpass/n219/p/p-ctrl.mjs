// p-ctrl v1 - re-walker P (chat 219): the control beside F-R4c. With no midnight at all, Saber adds Bandit on 142 with
// a Post in day he PICKED (Fri 17 Jul) on Wed 15 Jul 23:40: which day do the saved squadron record and the Leave War
// posting carry? (F-R4c, pressed in the gap, saved the squadron record from 16 Jul and the posting from 17 Jul.)
import * as L from './p-lib.mjs'
const { say, J, scen, tap, noteNow } = L
say('p-ctrl v1')
const W = await L.world()
await scen('C-R4c', { state: W }, async s => {
  await L.adminCat(s, 'Users'); await L.openAdd(s); await L.fullForm(s, 'Bandit')
  await L.pickDay(s, '2026-07-17')
  await tap(s, '#accAdd', 'add', 500)
  const n = await noteNow(s)
  const sv = await s.page.evaluate(() => Object.keys(localStorage).filter(k => /settings\/home:|@profile:/.test(k) && (localStorage.getItem(k) || '').includes('Bandit') || (k.startsWith('raptor:settings/home:') && (() => { const v = JSON.parse(localStorage.getItem(k)); const pk = Object.keys(localStorage).find(x => x === 'raptor:people/' + v.pid); return pk && JSON.parse(localStorage.getItem(pk)).cs === 'Bandit' })())).map(k => k + ' = ' + localStorage.getItem(k).slice(0, 200)))
  return { ok: null, saw: `added at ${await L.clockNow(s)}: ${J(n.text)}; saved ${J(sv)}` }
})
await L.closeAll()
