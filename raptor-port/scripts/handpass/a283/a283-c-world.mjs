// a283-c-world v1 (walker C, chat A283, 5 Dec 26) — makes walker C's world through the app's own doors, on the desktop,
// as Saber (142's master admin), and saves the browser's storage for the other lots to lay:
//   + New squadron 150 (its first admin from the form's own list); Hunter (142's admin) Plan of 149 and View of 150;
//   Ranger (142's member) View of 149 and 150; Hunter's Scheduler tick on 142's Quals; Kestrel (149's admin) View of 142.
// Each step asserted to have landed before the next relies on it (walk-scripts.md §3).
//   cd raptor-port && node scripts/handpass/a283/a283-c-world.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c
import { writeFileSync } from 'node:fs'
import * as L from './a283-c-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('world', 'a283-c-world v1')
const WORLD = 'C:/Users/User/AppData/Local/Temp/claude/s/215878684019/scratchpad/walk-c/world.json'
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')

/* 150, its first admin from the form's list: Saber if offered (so 149's and 142's own admins keep only their own), else Kestrel */
await L.adminCat(s, 'Squadrons')
await L.press(s, '#sqNew', null, 400)
const opts = await s.page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].map(o => o.textContent.trim()))
say('  first-admin options', J(opts))
await L.press(s, '#sqNewCancel', null, 400)
const first = opts.find(o => /^Saber/.test(o)) || opts.find(o => /^Kestrel/.test(o))
const n150 = await L.newSquadron(s, 150, first, { name: 'w-new-150' })
const menu = await L.menuOrder(s)
check('world: 150 made by "+ New squadron", in the Schedules menu', menu.includes('150'), { first, n150, menu }, ['w-new-150.png'])

/* access lines, each Saved on its row */
const steps = [['Hunter', '149', 'plan'], ['Hunter', '150', 'view'], ['Ranger', '149', 'view'], ['Ranger', '150', 'view']]
for (const [cs, num, v] of steps) { const n = await L.setAccess(s, cs, num, v); say('  access', cs, num, v, J(n)) }
await L.users(s); await L.openRow(s, 'Hunter'); const hr = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"] [aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ': ' + [...g.querySelectorAll('button')].filter(b => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')).map(b => b.dataset.line).join(','))); await L.shot(s, 'w-hunter-row'); await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
await L.users(s); await L.openRow(s, 'Ranger'); const rr = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"] [aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ': ' + [...g.querySelectorAll('button')].filter(b => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')).map(b => b.dataset.line).join(','))); await L.shot(s, 'w-ranger-row'); await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
check('world: Hunter Plan of 149, View of 150; Ranger View of 149 and 150 (read back on their rows)', /149: plan/.test(hr.join('|')) && /150: view/.test(hr.join('|')) && /149: view/.test(rr.join('|')) && /150: view/.test(rr.join('|')), { hr, rr }, ['w-hunter-row.png', 'w-ranger-row.png'])

/* Hunter's Scheduler tick on 142's Quals (Edit, then his Scheduler cell) */
await L.go(s, 'quals'); await sleep(800)
const hid = await s.page.evaluate(() => { const tr = [...document.querySelectorAll('#qtbl tbody tr')].find(t => /^\s*Hunter\b/.test(t.querySelector('td')?.textContent || '')); const td = tr?.querySelector('td[data-q$="|sched"]'); return td ? { q: td.dataset.q, on: td.classList.contains('apt-on') } : null })
say('  Hunter sched cell', J(hid))
let tick = hid
if (hid && !hid.on) {
  if (await L.shown(s, '#qEdit')) await L.press(s, '#qEdit', null, 500)
  await L.press(s, `#qtbl td[data-q="${hid.q}"]`, 'w-quals-hunter-sched', 500)
  tick = await s.page.evaluate(q => { const td = document.querySelector(`#qtbl td[data-q="${q}"]`); return { q, on: td.classList.contains('apt-on') } }, hid.q)
  if (await L.shown(s, '#qEdit')) await L.press(s, '#qEdit', null, 500)
}
check('world: Hunter\'s Scheduler tick on (Quals)', !!tick?.on, { hid, tick }, ['w-quals-hunter-sched.png'])

/* Kestrel View of 142: his row is on 149's Users */
await L.pick(s, 149)
const kn = await L.setAccess(s, 'Kestrel', '142', 'view')
await L.users(s); await L.openRow(s, 'Kestrel'); const kr = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"] [aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ': ' + [...g.querySelectorAll('button')].filter(b => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')).map(b => b.dataset.line).join(','))); await L.shot(s, 'w-kestrel-row'); await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
check('world: Kestrel View of 142', /142: view/.test(kr.join('|')), { kn, kr }, ['w-kestrel-row.png'])
await L.pick(s, 142)
await L.go(s, 'viewsched')
await sleep(800)
const st = await p.ctx.storageState()
writeFileSync(WORLD, JSON.stringify(st))
row('world saved', 'RECORD', { file: WORLD, keys: st.origins.map(o => [o.origin, o.localStorage.length]) })
await L.finish()
