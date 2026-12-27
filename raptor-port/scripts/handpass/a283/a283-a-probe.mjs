// a283-a-probe v1 (chat A283, Walker A, 5 Dec 26) — read the world before writing the walk: today's date in the page,
// the week shown, the people and their homes, the squadrons, the sign-off boxes of 149 and 142 for Saber, and every
// door Admin → Users gives on Hunter's open row (is there any squadron-move control?).
// Run from raptor-port/: node scripts/handpass/a283/a283-a-probe.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/a
import * as L from './a283-lib.mjs'
L.lot('probe', 'a283-a-probe v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
const w = await s.page.evaluate(() => ({
  now: new Date().toString(),
  keys: Object.keys(window).filter(k => /^[A-Z][A-Z_]+$/.test(k)).slice(0, 80),
}))
L.say('WORLD', w)
const ppl = await s.page.evaluate(() => { const P = window.PEOPLE || {}; return Object.entries(P).map(([k, v]) => `${k}:${v.cs}`).join(' ') })
L.say('PEOPLE', ppl)
await L.go(s, 'editsched')
const days = await s.page.evaluate(() => [...document.querySelectorAll('#vWeek .day')].map(d => (d.querySelector('.dh, .day-head, h2, h3')?.textContent || d.textContent).replace(/\s+/g, ' ').slice(0, 40)))
L.say('DAYS', days)
const boxes142 = await s.page.evaluate(() => [...document.querySelectorAll('select[data-sign]')].filter(e => e.dataset.signday === '0').map(e => ({ k: e.dataset.sign, opts: [...e.options].map(o => o.textContent) })))
L.say('BOXES 142 Mon', boxes142)
await L.pick(s, 149)
await L.go(s, 'editsched')
for (const d of ['0', '1', '2', '3', '4', '5', '6']) {
  const b = await s.page.evaluate(d => [...document.querySelectorAll('select[data-sign]')].filter(e => e.dataset.signday === d).map(e => e.dataset.sign + '=' + [...e.options].slice(1).map(o => o.textContent).join('|')), d)
  L.say('BOXES 149 day', d, b)
}
await L.shot(s, 'saber-149-edit')
await L.pick(s, 142)
await L.users(s)
await L.shot(s, 'users-142')
const sel = await L.openRow(s, 'Hunter')
await L.shot(s, 'hunter-row')
const ctrls = await s.page.evaluate(() => { const r = document.querySelector('.acc-edit'); if (!r) return null; return [...r.querySelectorAll('button, select, input, label')].filter(e => e.getBoundingClientRect().width > 1).map(e => `${e.tagName}#${e.id}:${(e.textContent || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 40)}`) })
L.say('HUNTER ROW CONTROLS', ctrls)
await L.finish()
