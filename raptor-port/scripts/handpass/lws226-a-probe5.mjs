// lws226-a-probe5.mjs — walker A: the phone's menu (☰) and where its sign-out sits (look only)
import * as L from './lws226-a-lib.mjs'
const S = await L.world('phone', 'probe5')
console.log('version: lws226-a-probe5, port', L.PORT)
await L.signIn(S)
const P = S.P
await P.locator('button[aria-label="Menu"]').first().tap(); await L.sleep(700)
await L.shot(S, 'menu-open')
L.note(S, 'visible after menu: ' + JSON.stringify(await P.evaluate(() => [...document.querySelectorAll('button, a')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }).map(e => (e.id || e.dataset.testid || '') + ':' + e.textContent.trim().slice(0, 24)).filter(t => /log|sign|out/i.test(t)))))
await L.done(S)
