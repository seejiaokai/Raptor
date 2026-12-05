// a288-r-world v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) — makes the re-walk's world through the app's own doors,
// on the desktop, the page clock at 13 Jul 2026 07:30 +08:00 RUNNING (a right counts from the day given — the brief's trap):
//   Saber (142's master admin): + New squadron 150; Hunter Plan of 149 and View of 150; Hunter's Scheduler tick on 142's Quals.
//   Kestrel (149's admin): a Training for Osprey (a 149 man) on Fri 17 Jul, then Fri 17 Jul made a public holiday through
//   the Inputs gear — the OIL list opens by itself and is left by "Later", so the input's OIL question stays unanswered.
// Each step asserted to have landed before the next relies on it (walk-scripts.md §3). The world is saved for the lots.
//   cd raptor-port && node scripts/handpass/a288/a288-r-world.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r
import { writeFileSync } from 'node:fs'
import * as L from './a288-r-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('world', 'a288-r-world v1')
const WORLD = 'C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/r/world.json'
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
const clk = await s.page.evaluate(() => new Date().toString())
say('  page clock', clk)

/* 150, its first admin from the form's list: Saber if offered, else Kestrel */
await L.adminCat(s, 'Squadrons')
await L.press(s, '#sqNew', null, 400)
const opts = await s.page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].map(o => o.textContent.trim()))
say('  first-admin options', J(opts))
await L.press(s, '#sqNewCancel', null, 400)
const first = opts.find(o => /^Saber/.test(o)) || opts.find(o => /^Kestrel/.test(o))
const n150 = await L.newSquadron(s, 150, first, { name: 'w-new-150' })
const menu = await L.menuOrder(s)
check('world: 150 made by "+ New squadron", in the Schedules menu', menu.includes('150'), { first, n150, menu }, ['w-new-150.png'])

/* Hunter's access lines, each Saved on his row */
for (const [cs, num, v] of [['Hunter', '149', 'plan'], ['Hunter', '150', 'view']]) { const n = await L.setAccess(s, cs, num, v); say('  access', cs, num, v, J(n)) }
await L.users(s); await L.openRow(s, 'Hunter')
const hr = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"] [aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ': ' + [...g.querySelectorAll('button')].filter(b => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')).map(b => b.dataset.line).join(',')))
await L.shot(s, 'w-hunter-row'); await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
check('world: Hunter Plan of 149, View of 150 (read back on his row)', /149: plan/.test(hr.join('|')) && /150: view/.test(hr.join('|')), { hr }, ['w-hunter-row.png'])

/* Hunter's Scheduler tick on 142's Quals */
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
check('world: Hunter\'s Scheduler tick on (142\'s Quals)', !!tick?.on, { hid, tick }, ['w-quals-hunter-sched.png'])

/* Kestrel: a Training for Osprey on Fri 17 Jul (a weekday — not asked), then Fri 17 Jul a public holiday */
await L.as(s, 'ad9')
say('  Kestrel in view', await L.inView(s))
const persons = await s.page.evaluate(() => null)
const fi = await L.fileInput(s, '2026-07-17', 'osp9', 'Training', 'w-osprey-training')
const asked = await L.shown(s, '[data-testid="oilconf"]')
say('  filed', J(fi), 'asked', asked)
const fri = await s.page.evaluate(() => [...document.querySelectorAll('[data-icday="2026-07-17"]')].map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)))
check('world: Osprey\'s Training filed on Fri 17 Jul by Kestrel (a weekday: no OIL question)', Array.isArray(fi) && !asked, { notes: fi, asked, dayCell: fri }, ['w-osprey-training.png'])

await L.go(s, 'inputs')
await L.press(s, '#inGear', 'w-gear', 600)
await L.press(s, '[data-testid="iset-days"]', 'w-days', 700)
if (await L.shown(s, '[data-testid="days-tab-holidays"]')) await L.press(s, '[data-testid="days-tab-holidays"]', null, 500)
await L.press(s, '[data-testid="hol-add"]', 'w-hol-add', 600)
if (await L.shown(s, '[data-testid="hol-kind-ph"]')) await L.press(s, '[data-testid="hol-kind-ph"]', null, 300)
await L.typeIn(s, '[data-testid="hol-name"]', 'Walk Day')
for (let i = 0; i < 14 && !(await L.shown(s, '[data-testid="holcal-day-2026-07-17"]')); i++) { if (!(await L.press(s, '[data-testid="holcal-prev"]', null, 300))) break }
for (let i = 0; i < 30 && !(await L.shown(s, '[data-testid="holcal-day-2026-07-17"]')); i++) { if (!(await L.press(s, '[data-testid="holcal-next"]', null, 300))) break }
await L.press(s, '[data-testid="holcal-day-2026-07-17"]', 'w-hol-day', 400)
await L.press(s, '[data-testid="hol-save"]', 'w-hol-save', 1200)
const list = await s.page.evaluate(() => { const w = document.querySelector('[data-testid="win-oilday"]'); if (!w || w.getBoundingClientRect().width < 1) return null; return { text: w.textContent.replace(/\s+/g, ' ').trim().slice(0, 300), held: !!w.querySelector('[data-testid="odl-held"]'), count: w.querySelector('[data-testid="odl-count"]')?.textContent, foot: w.querySelector('[data-testid="odl-left"]')?.textContent } })
await L.shot(s, 'w-oil-list-opened')
const hsaved = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="hol-saved"], [data-testid="hol-waiting"], [data-testid="hol-err"], [data-testid="hol-added-note"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
check('world: Fri 17 Jul saved as a public holiday; the OIL list opens by itself holding Osprey\'s Training (no held box)', !!list && !list.held && /1 to answer/.test(list.count || ''), { list, hsaved }, ['w-hol-save.png', 'w-oil-list-opened.png'])
if (list) await L.press(s, '[data-testid="win-oilday"] [data-testid="odl-later"]', 'w-oil-later', 600)
for (const x of ['[data-testid="win-inputsset-x"]', '[data-testid="win-days"] .win-x', '.floatwin .win-x']) { while (await L.shown(s, x)) { if (!(await L.press(s, x, null, 400))) break } }
await L.shot(s, 'w-after-later')

/* the question still open: Edit Schedule's Friday, the input's day window */
await L.go(s, 'editsched'); await sleep(900)
const friHead = await s.page.evaluate(() => [...document.querySelectorAll('#eWeek .day')].map(d => (d.querySelector('.dh, .dname, h3')?.textContent || '').replace(/\s+/g, ' ').trim()).slice(0, 7))
await L.shot(s, 'w-editsched-week')
row('world: Edit Schedule week heads on 149 (Kestrel)', 'RECORD', { friHead, inView: await L.inView(s) }, ['w-editsched-week.png'])
await L.go(s, 'viewsched'); await sleep(600)
const st = await p.ctx.storageState()
writeFileSync(WORLD, JSON.stringify(st))
row('world saved', 'RECORD', { file: WORLD, keys: st.origins.map(o => [o.origin, o.localStorage.length]) })
await L.finish()
