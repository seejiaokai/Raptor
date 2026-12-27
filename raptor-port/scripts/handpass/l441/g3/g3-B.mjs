// g3-B v1 - F14 / A36 (member's Quals), PHONE=1 for the phone
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, curPage, J, vis, hit, row, pf, press, waitNote, noteNow } from './g3-lib.mjs'
import { P, PHONE } from './g3-h.mjs'
say('g3-B v1 ' + P)
const s = await mk({ phone: PHONE })
const snap = (name) => s.page.evaluate(n => {
  const r = [...document.querySelectorAll('#page-quals tr')].find(r => (r.cells[0]?.textContent || '').trim() === n)
  if (!r) return null
  const o = {}
  const heads = ['name', 'init', 'flt', 'cat', 'san', 'sxo', 'mgmt', 'sched', 'scDay', 'scNight', 'daar', 'naar', 'nvg', 'imc', 'tf']
  ;[...r.cells].slice(0, 15).forEach((c, i) => { const inp = c.querySelector('input,select'); o[heads[i]] = inp ? inp.value : (c.querySelector('.qchk') ? '✓' : (c.textContent.trim().replace(/\s+/g, ' ') || '-')) })
  return o
}, name)
const cell = (person, q) => vis(s, `#page-quals td[data-q="${person}|${q}"]`).first()
await signIn(s, 'us')
await go(s, 'quals'); await sleep(900)
const before = { r: await snap('Ranger'), a: await snap('Ace') }
say('BEFORE Ranger', J(before.r), 'Ace', J(before.a))
await hit(s, '#qEdit', 800)
await shot(s, `${P}-F14-edit-on`)
const roTitles = await s.page.evaluate(() => [...document.querySelectorAll('#page-quals td.qro[title]')].filter(c => c.getBoundingClientRect().width > 1).map(c => c.dataset.q + ':' + c.title).slice(0, 6))
say('ro titles', J(roTitles))
// own ordinary cells
await s.page.selectOption('#page-quals select[data-lvl="bane"]', 'A'); await sleep(500)
await press(s, cell('bane', 'tf'), `${P}-F14-tf`, 500)
await press(s, cell('bane', 'san'), `${P}-F14-san`, 500)
const afterOwn = await snap('Ranger'); say('AFTER OWN', J(afterOwn))
// the three protected: callsign cell, Management, Scheduler
let callsignEdit = await s.page.evaluate(() => { const c = document.querySelector('#page-quals td.qname[data-person="bane"]'); return { inputs: c.querySelectorAll('input').length, ce: c.isContentEditable } })
await press(s, '#page-quals td.qname[data-person="bane"]', `${P}-F14-callsign-tap`, 600).catch(e => say('callsign tap', e.message.split('\n')[0]))
const nm = await noteNow(s); say('after callsign tap: note', nm, 'inputs now', await s.page.evaluate(() => document.querySelectorAll('#page-quals td.qname input').length))
await press(s, cell('bane', 'mgmt'), `${P}-F14-mgmt`, 500); const nMg = await noteNow(s)
await press(s, cell('bane', 'sched'), `${P}-F14-sched`, 500); const nSc = await noteNow(s)
const afterProt = await snap('Ranger'); say('AFTER PROTECTED', J(afterProt), 'notes', nMg, '|', nSc)
// another man's row
await press(s, cell('dj', 'tf'), `${P}-F14-ace-tf`, 500); const nAce = await noteNow(s)
await press(s, cell('dj', 'san'), `${P}-F14-ace-san`, 500)
const aceAfter = await snap('Ace'); say('ACE after', J(aceAfter), 'note', nAce)
const colEdit = await s.page.evaluate(() => [...document.querySelectorAll('#page-quals button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.id + '|' + b.textContent.trim()).join(' ; '))
say('page buttons', colEdit)
// leave edit, reload, look again
await hit(s, '#qSave', 600); say('edit btn text', await s.page.evaluate(() => document.querySelector('#qEdit')?.textContent))
await s.page.reload(); await sleep(1200)
await signIn(s, 'us'); await go(s, 'quals'); await sleep(900)
const after = { r: await snap('Ranger'), a: await snap('Ace') }
say('AFTER RELOAD Ranger', J(after.r), 'Ace', J(after.a))
await shot(s, `${P}-F14-after-reload`)
const own = after.r.cat === 'AA' && after.r.tf !== before.r.tf && after.r.san !== before.r.san
const prot = after.r.mgmt === before.r.mgmt && after.r.sched === before.r.sched
const other = J(after.a) === J(before.a)
row(`${P} F14 member Quals`, pf(own && prot && other), `own cells saved ${own} (cat ${before.r.cat}->${after.r.cat}, tf ${before.r.tf}->${after.r.tf}, san ${before.r.san}->${after.r.san}); mgmt ${before.r.mgmt}->${after.r.mgmt}, sched ${before.r.sched}->${after.r.sched}; protected unchanged ${prot}; Ace unchanged ${other}; callsign cell ${J(callsignEdit)}; ro titles ${J(roTitles)}; notes ${J([nMg, nSc, nAce])}`, [])
await signOut(s)
await done(s); await closeAll()
