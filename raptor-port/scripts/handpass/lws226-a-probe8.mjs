// lws226-a-probe8.mjs — walker A: on the phone, as Ranger, how his own filed input opens again from the Inputs list (look only)
import * as L from './lws226-a-lib.mjs'
const S = await L.world('phone', 'probe8')
console.log('version: lws226-a-probe8, port', L.PORT)
await L.signIn(S, 'us', 'us', { leavewar: false })
const P = S.P
const made = await L.fileOnInputs(S, { type: 'LL', iso: '2026-12-03', span: 'custom', start: '09:00', end: '13:00' })
L.note(S, 'made ' + JSON.stringify(made))
const iid = made[0].iid
const els = await P.evaluate(i => [...document.querySelectorAll(`[data-iid="${i}"]`)].map(e => { const r = e.getBoundingClientRect(); return `${e.tagName}.${e.className} ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}` }), iid)
L.note(S, 'elements carrying the input: ' + JSON.stringify(els))
const box = await P.evaluate(i => { const e = [...document.querySelectorAll(`[data-iid="${i}"]`)].find(e => e.getBoundingClientRect().width > 0); const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.7, y: r.top + r.height * 0.75, hit: document.elementFromPoint(r.left + r.width * 0.7, r.top + r.height * 0.75)?.outerHTML.slice(0, 120) } }, iid)
L.note(S, 'tap at ' + JSON.stringify(box))
await P.touchscreen.tap(box.x, box.y); await L.sleep(90); await L.shot(S, 'tap-just-after'); await L.sleep(800)
L.note(S, 'after tap: ' + JSON.stringify(await P.evaluate(() => ({ win: !!document.querySelector('[data-testid="win-inputedit"]'), pop: !!document.querySelector('#inpEditPop'), del: (() => { const d = document.querySelector('#inpEditDel'); return d ? d.getBoundingClientRect().width : null })(), close: [...document.querySelectorAll('button[aria-label^="Close"]')].filter(b => b.getBoundingClientRect().width).map(b => b.getAttribute('aria-label')) }))))
await L.shot(S, 'tap-settled')
L.summary()
