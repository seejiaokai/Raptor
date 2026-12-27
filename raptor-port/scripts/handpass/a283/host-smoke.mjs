// host-smoke v1 (chat A283, 5 Dec 26) — the host's own short walk on a283-lib before the walkers start
// (walk-scripts.md §1): prove sign-in, the picker, Help, the badge and Edit Schedule's sign-off boxes on the BL3+BL4 build.
// Run from raptor-port/: node scripts/handpass/a283/host-smoke.mjs --out <folder>
import * as L from './a283-lib.mjs'
L.lot('host-smoke', 'v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
await L.shot(s, '01-saber-home')
const people = await s.page.evaluate(() => Object.entries(window.PEOPLE || {}).slice(0, 0).length)
await L.go(s, 'help')
await L.shot(s, '02-saber-help')
const help = await s.page.evaluate(() => [...document.querySelectorAll('#page-help h3, #page-help h4, #page-help .help-lead')].map(e => e.textContent.trim()))
L.row('help-headings', 'RECORD', { help })
await L.pick(s, 149)
const badge = await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim())
L.row('badge-149', 'RECORD', { badge })
await L.go(s, 'editsched')
await L.shot(s, '03-saber-149-edit')
const boxes = await s.page.evaluate(() => [...document.querySelectorAll('select[data-sign]')].slice(0, 4).map(e => ({ k: e.dataset.sign, d: e.dataset.signday, opts: [...e.options].map(o => o.textContent) })))
L.row('boxes-149', 'RECORD', { boxes })
await L.signOut(s)
for (const u of ['ad9', 'us', 'us9', 'ad2']) {
  await L.signIn(s, u)
  const who = await s.page.evaluate(() => ({ badge: document.getElementById('roleBadge')?.textContent.trim(), sqn: document.getElementById('sqnMenuBtn')?.textContent.trim() }))
  L.row('signin-' + u, 'RECORD', who)
  await L.signOut(s)
}
await L.finish()
