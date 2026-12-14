// The walk judge's probe for C27 / C34 (chat A282, 5 Dec 26): a road on screen to a 149 line about a 142 man. An input's
// squadron is its FIRST named man's home (engine/inputs.ts inputUnitOf), so Saber, 149 picked, files one input on the
// Inputs page for Osprey (149) first, then switches on "Several people" and adds Hunter and Ranger (142). Then: Hunter's
// bell with 142 and 149 on, with 149 off, with both off; Ranger's bell (no Show row). Pictures of each list.
//   cd raptor-port && node scripts/handpass/a282/judge-c27.mjs --out <folder> --dist <build>
import * as L from './a282-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('judge-C27', 'a282 judge-c27 v1')
const LIST = '[data-testid="bell-list"]'
const p = await L.profile(); const s = await L.win(p)
await L.signIn(s, 'ad9')
/* (v2: 149's form offers a 142 man only once he holds a right in 149 — Kestrel gives Hunter Plan of 149 first) */
const gp = await L.setAccess(s, 'Hunter', '149', 'plan'); say('  Hunter Plan of 149', J(gp))
await L.as(s, 'ad', 'a')
/* (v3: 149's own form offers 149's roster only; L3's log says 142's form offered 61 people — 149's among them? — so the
   input is made on 142's page: Osprey picked first, then "Several people", then Hunter and Ranger) */
if (process.argv.includes('--on149')) await L.pick(s, 149); await L.go(s, 'inputs')
const ISO = '2026-12-10'
await L.press(s, `[data-icday="${ISO}"]`, null, 600); await L.press(s, '#icPopAdd', null, 700)
const opts = await s.page.evaluate(() => [...document.querySelectorAll('#inpEditPerson option')].map(o => [o.value, o.textContent.trim()]))
const osp = (opts.find(o => o[1] === 'Osprey') || [])[0]
say('  options', J(opts.slice(0, 40)))
if (osp) await L.selectIn(s, '#inpEditPerson', osp)
await L.selectIn(s, '#inpEditType', 'Meeting')
await L.press(s, '[data-testid="pp-several"]', 'C27j-several-on', 500)
const offered = await s.page.evaluate(() => [...document.querySelectorAll('[data-pp]')].map(b => [b.dataset.pp, b.getAttribute('aria-label'), b.closest('[data-ppgroup]')?.getAttribute('aria-label')]))
say('  pucks', J(offered))
for (const id of ['prowler', 'bane']) if (offered.some(o => o[0] === id)) await L.press(s, `[data-pp="${id}"]`, null, 300)
/* (v2: if the pucks do not offer him, the "Several people" switch off and on again after Hunter is picked in the select
   does not apply — the order would put him first; record what the form offers) */
const count = await s.page.evaluate(() => document.querySelector('[data-testid="pp-count"]')?.textContent || null)
await L.shot(s, 'C27j-form-before-add')
const m = await L.notesMark(s); await L.press(s, '#inpEditSave', 'C27j-add', 900); const notes = await L.notesSince(s, m)
if (await L.shown(s, '.floatwin.inpedwin .win-x')) await L.press(s, '.floatwin.inpedwin .win-x', null, 400)
row('C27j the door: Saber, 149 picked, one Meeting for Osprey first, then Hunter and Ranger by "Several people"', 'RECORD', { osp, count, notes, hunterOffered: offered.find(o => o[0] === 'prowler'), rangerOffered: offered.find(o => o[0] === 'bane') }, ['C27j-form-before-add.png'])
await L.pick(s, 142)

const mine = (b, re) => (b?.lines || []).filter(l => re.test(l.words)).map(l => ({ words: l.words, num: l.num && `${l.num.t}:${l.num.color}`, after: l.after && `${l.after.t}:${l.after.color}:${l.after.bg}`, nameLeft: l.name?.left, col: l.col }))
/* Hunter */
await L.as(s, 'ad2'); await L.go(s, 'viewsched')
await L.bellOpen(s); let b = await L.bellRead(s)
await L.showSet(s, { '142': true, '149': true }); b = await L.bellRead(s); await L.shot(s, 'C27j-hunter-both-on', LIST)
row('C27j Hunter, 142 and 149 on: the 149 Meeting line about him', 'RECORD', { show: b?.show?.map(x => `${x.t}:${x.on}`), lines: mine(b, /Meeting|added|Osprey/i) })
await L.showSet(s, { '142': true, '149': false }); b = await L.bellRead(s); await L.shot(s, 'C27j-hunter-149-off', LIST)
const h1 = mine(b, /Meeting|added/i)
check('C27j/C34 Hunter, 149 switched off: the 149 line about him stays and wears the grey "149" after his name, no column, no colour (D2202; fix (i))', h1.length > 0 && h1.every(l => /^149:/.test(l.after || '') && !l.num), { show: b?.show?.map(x => `${x.t}:${x.on}`), lines: h1 })
await L.showSet(s, { '142': false, '149': false }); b = await L.bellRead(s); await L.shot(s, 'C27j-hunter-both-off', LIST)
row('C27j Hunter, both off: the line', 'RECORD', { lines: mine(b, /Meeting|added/i), all: b?.lines?.length })
await L.showSet(s, { '142': true, '149': true }); await L.bellClose(s)
/* Ranger */
await L.as(s, 'us'); await L.go(s, 'viewsched')
await L.bellOpen(s); b = await L.bellRead(s); await L.shot(s, 'C27j-ranger', LIST)
const r1 = mine(b, /Meeting|added/i)
check('C27j Ranger (member, no Show row): the 149 line about him wears the grey "149" after his name, never coloured, dot blue (D2202, as today)', !b?.show?.length && r1.length > 0 && r1.every(l => /^149:/.test(l.after || '') && !l.num), { show: b?.show, lines: r1 })
await L.finish()
