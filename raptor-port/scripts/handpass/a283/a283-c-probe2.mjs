// a283-c-probe2 v1 (walker C, chat A283, 5 Dec 26) — reads the New input form a member sees (its person box), read only.
//   cd raptor-port && node scripts/handpass/a283/a283-c-probe2.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c
import * as L from './a283-c-lib.mjs'
const { row } = L
L.lot('probe2', 'a283-c-probe2 v1')
const p = await L.profile(); const s = await L.win(p)
await L.signIn(s, 'us')
await L.go(s, 'inputs')
await L.press(s, '[data-icday="2026-12-09"]', null, 600); await L.press(s, '#icPopAdd', 'form', 700)
const f = await s.page.evaluate(() => ({ title: [...document.querySelectorAll('.floatwin.inpedwin')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').slice(0, 200))[0], person: [...document.querySelectorAll('#inpEditPerson option')].map(o => [o.value, o.textContent.trim()]).slice(0, 10), personShown: !!document.querySelector('#inpEditPerson') && document.querySelector('#inpEditPerson').getBoundingClientRect().width > 0, types: [...document.querySelectorAll('#inpEditType option')].map(o => o.value) }))
row('member form', 'RECORD', f, ['form.png'])
await L.finish()
