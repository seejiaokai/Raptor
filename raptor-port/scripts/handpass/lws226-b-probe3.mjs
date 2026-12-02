// lws226-b-probe3.mjs — walker B: why the Inputs page's List button was not found after the day panel (look only)
import path from 'node:path'
process.env.OUT ||= path.resolve('docs/img/handpass/2026-12-01-lw-small-226/b/probe3')
const B = await import('./lws226-b-lib.mjs')
const { L, sleep } = B
console.log('version: lws226-b-probe3 1')
const S = await L.world('desktop', 'probe3')
const P = S.P
await L.signIn(S)
const d = await B.dayPanel(S, '2026-12-01', 'dp')
L.note(S, 'dp ' + JSON.stringify(d))
L.note(S, 'win still: ' + await P.locator('[data-testid="win-lwday"]').count())
await P.evaluate(() => window.go('inputs')); await sleep(900)
L.note(S, 'after go: ' + JSON.stringify(await P.evaluate(() => ({ list: !!document.querySelector('#inListBtn'), vis: document.querySelector('#inListBtn')?.getBoundingClientRect().width, view: [...document.querySelectorAll('section, .view')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.id).filter(Boolean).slice(0, 8) }))))
await L.shot(S, 'after-go')
L.note(S, 'errs ' + JSON.stringify(S.errs))
await L.done(S)
