// e-s16 v1 - walker E, his PC: J02 steps 3, 5, 8 (in part) and J62 (a refusal, then another try). world.
// J02: Squadrons - a squadron opened, its place control read; Saber's "+ New squadron" opened and Escape pressed (RECORD
// what Escape does); Data - each period choice picked and the date control it draws read, the clear button pressed ONCE
// on a full period (the arm words), the period changed (disarmed?); never the second press. J62: "+ Add a person" with a
// callsign already on the roster (Ace) -> the words; corrected -> one man added, the heading and the jump agree.
import { open, signIn, users, adminCat, jumps, jstr, map, compact, shot, say, J, closeAll, done, toTop, sleep, pressAt, boxOf, bringAndPress, noteNow, row, dump } from './e-lib.mjs'
say('e-s16 v1')
const s = await open('world'); const P = s.page
await signIn(s, 'ad'); await users(s)
const markBtn = (re, m, scope = '#page-admin') => P.evaluate(({ re, m, scope }) => { const b = [...document.querySelectorAll(scope + ' button')].find(b => b.getBoundingClientRect().width > 1 && new RegExp(re, 'i').test(b.textContent.replace(/\s+/g, ' ').trim())); if (!b) return false; document.querySelectorAll(`[data-ewk="${m}"]`).forEach(e => e.removeAttribute('data-ewk')); b.setAttribute('data-ewk', m); return true }, { re, m, scope })
const pane = () => P.evaluate(() => { const p = document.querySelector('#page-admin .adm-pane') || document.getElementById('page-admin'); return p.innerText.replace(/\s+/g, ' ').trim().slice(0, 500) })
const noteOf = async () => { for (let i = 0; i < 8; i++) { const n = await noteNow(s); if (n) return n; await sleep(150) } return '' }
const out = {}
// J02 3: Squadrons, a squadron opened
await adminCat(s, 'Squadrons'); await sleep(300)
out.sq0 = await pane()
if (await markBtn('^142\\b', 'sq')) { await pressAt(s, '[data-ewk="sq"]', 600); out.sqOpen = await pane(); await shot(s, 'J02-3-squadron-142-open'); await P.keyboard.press('Escape'); await sleep(300) }
// J02 5: + New squadron, Escape
if (await markBtn('New squadron', 'ns')) { await pressAt(s, '[data-ewk="ns"]', 600); out.nsOpen = await pane(); await shot(s, 'J02-5-new-squadron-open'); await P.keyboard.press('Escape'); await sleep(400); out.nsAfterEscape = await pane(); await shot(s, 'J02-5-after-escape') }
// J02 8: Data periods
await adminCat(s, 'Data'); await sleep(300)
const modes = []
for (const idx of [1, 2, 0]) {
  await P.locator('#admWipeMode').selectOption({ index: idx }); await sleep(300)
  modes.push({ idx, pane: (await pane()).slice(0, 260) })
}
await shot(s, 'J02-8-data-period')
if (await markBtn('^Clear old clutter', 'clr')) {
  await bringAndPress(s, '[data-ewk="clr"]', 500)
  const armed = await P.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1 && /again|clear/i.test(b.textContent)).map(b => b.textContent.replace(/\s+/g, ' ').trim()))
  out.clearArmed = { buttons: armed, note: await noteOf() }; await shot(s, 'J02-8-clear-armed')
  await P.locator('#admWipeMode').selectOption({ index: 1 }); await sleep(300)
  out.afterChange = await P.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1 && /again|clear/i.test(b.textContent)).map(b => b.textContent.replace(/\s+/g, ' ').trim()))
}
out.modes = modes
// J62: Add with a duplicate callsign
await adminCat(s, 'Users'); await toTop(s)
const before = { jumps: jstr(await jumps(s)) }
await pressAt(s, '#accAddOpen', 600); await pressAt(s, '#accAddCs', 100); await P.keyboard.type('Ace', { delay: 30 })
await P.locator('#accAddSeat').selectOption({ index: 1 }); await sleep(200); if ((await P.evaluate(() => document.getElementById('accAddCat')?.options.length || 0)) > 1) await P.locator('#accAddCat').selectOption({ index: 1 })
if (await markBtn('^Add person', 'add', '#accAddBlock')) { await pressAt(s, '[data-ewk="add"]', 0) }
const dup = { note: await noteOf(), inline: await P.evaluate(() => [...document.querySelectorAll('#accAddBlock *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /already|taken|exists|used/i.test(e.textContent)).map(e => e.textContent.trim())), jumps: jstr(await jumps(s)) }
await shot(s, 'J62-1-duplicate')
await pressAt(s, '#accAddCs', 100); await P.keyboard.press('Control+A'); await P.keyboard.type('Walkfix', { delay: 30 })
if (await markBtn('^Add person', 'add', '#accAddBlock')) { await pressAt(s, '[data-ewk="add"]', 0) }
const fixed = { note: await noteOf(), jumps: jstr(await jumps(s)), head: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) }
await shot(s, 'J62-2-corrected')
out.j62 = { before, dup, fixed }
say('S16', J(out))
row('J02 3, 5, 8 (part)', 'RECORD', { squadronOpen: out.sqOpen, newSquadronOpen: out.nsOpen, afterEscape: out.nsAfterEscape, dataModes: modes, clearArmed: out.clearArmed, afterPeriodChange: out.afterChange }, ['J02-3-squadron-142-open.png', 'J02-5-new-squadron-open.png', 'J02-5-after-escape.png', 'J02-8-data-period.png', 'J02-8-clear-armed.png'])
row('J02 6, 7 (Kestrel on Squadrons; the template windows)', 'NOT WALKED', 'time (90-minute cap)')
row('J62 a refusal, then another try (part)', 'RECORD', out.j62, ['J62-1-duplicate.png', 'J62-2-corrected.png'])
say('errs', s.errs); dump('s16.json'); await done(s); await closeAll()
