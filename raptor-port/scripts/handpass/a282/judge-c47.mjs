// The walk judge's probe for C47 (chat A282, 5 Dec 26): does the bell's list open on a press as squadrons are made, one
// by one, up to eight and a twelve-character one? After each new squadron: the bell pressed, open or not, what the press
// landed on, page errors; a picture each. Desktop by default; `--phone 1` for WebKit 402.
//   cd raptor-port && node scripts/handpass/a282/judge-c47.mjs --out <folder> [--dist …] [--phone 1] [--twelve 0|1]
import * as L from './a282-lib.mjs'
const { say, row, J, sleep } = L
const argv = process.argv.slice(2); const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d }
const phone = arg('phone', '0') === '1', twelve = arg('twelve', '1') === '1'
L.lot('judge-C47' + (phone ? 'p' : 'd') + (twelve ? '' : '-no12'), 'a282 judge-c47 v1')
const p = await L.profile({ size: phone ? L.PHONE : L.DESK }); const s = await L.win(p)
await L.signIn(s, 'ad', 'a')
async function probe(label) {
  await L.go(s, 'viewsched'); await sleep(400)
  const sel = await L.bellSel(s)
  const hit = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#notifyBell, #sbBell')].find(b => b.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { id: b.id, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), hit: h ? (h.id || h.className || h.tagName) : null, lit: b.classList.contains('on') } })
  const ok = await L.bellOpen(s, `C47j-${label}`)
  const b = ok ? await L.bellRead(s) : null
  const dom = await s.page.evaluate(() => { const l = document.querySelector('[data-testid="bell-list"]'); if (!l) return 'no list in the page'; const r = l.getBoundingClientRect(); const cs = getComputedStyle(l); return { h: r.height, w: r.width, top: r.top, vis: cs.visibility, disp: cs.display } })
  row(`C47j after ${label}: the bell's list opens on a press`, ok ? 'PASS' : 'FAIL', { sel, hit, dom, show: b?.show?.map(x => `${x.t}:${x.on ? 'on' : 'off'}:${x.color}`), showRow: b?.showRow, lines: b?.lines?.length, errs: s.errs.slice(-3) })
  if (ok) { await L.showSet(s, Object.fromEntries((b.show || []).map(x => [x.t, true]))); const b2 = await L.bellRead(s); await L.shot(s, `C47j-${label}-all-on`); row(`C47j after ${label}: all on`, 'RECORD', { show: b2?.show?.map(x => `${x.t}:${x.color}:w${x.w}`), showRow: b2?.showRow }); await L.bellClose(s) }
}
await probe('start-142-149')
const nums = ['150', '145', '146', '147', '148', '151']
for (const n of nums) { await L.newSquadron(s, n, 'Hunter · 142'); await probe('made-' + n) }
if (twelve) { const msg = await L.newSquadron(s, 'ABCDEFGH1234', 'Hunter · 142', { name: 'C47j-twelve' }); const formOpen = await L.shown(s, '#sqNewCancel'); if (formOpen) await L.press(s, '#sqNewCancel', null, 400); row('C47j the twelve-character number at + New squadron', 'RECORD', { msg, formOpen }); await probe('made-twelve') }
await L.finish()
