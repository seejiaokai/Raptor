// lws226-a-probe6.mjs — walker A: the bid window's leave buttons, as drawn (look only; the window is closed by Escape, nothing filed)
import * as L from './lws226-a-lib.mjs'
const S = await L.world('desktop', 'probe6')
console.log('version: lws226-a-probe6, port', L.PORT)
await L.signIn(S)
const P = S.P
await P.evaluate(() => document.querySelector('[data-testid="cell-bane-2026-12-09"]')?.scrollIntoView({ block: 'center', inline: 'center' })); await L.sleep(400)
await P.locator('[data-testid="cell-bane-2026-12-09"]').click(); await L.sleep(800)
L.note(S, 'leave grid: ' + JSON.stringify(await P.evaluate(() => [...document.querySelectorAll('[data-testid="bid-leave-grid"] > *')].slice(0, 4).map(e => e.outerHTML.slice(0, 260)))))
await P.keyboard.press('Escape')
L.summary()
