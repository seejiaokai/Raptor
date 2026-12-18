// lws226-b-probe5.mjs — walker B: the Inputs form's controls for a Training (how it is put under Unavailable) — look only
import path from 'node:path'
process.env.OUT ||= path.resolve('docs/img/handpass/2026-12-01-lw-small-226/b/probe5')
const B = await import('./lws226-b-lib.mjs')
const { L, sleep } = B
console.log('version: lws226-b-probe5 1')
const S = await L.world('desktop', 'probe5')
const P = S.P
await L.signIn(S, 'ad', 'a', { leavewar: false })
await P.evaluate(() => window.go('inputs')); await sleep(800)
await P.locator('#inListBtn').click(); await sleep(200)
await P.locator('#inNew').click(); await P.waitForSelector('#inpEditSave')
await P.selectOption('#inpEditType', 'Training'); await sleep(400)
L.note(S, 'Training form: ' + JSON.stringify(await P.evaluate(() => [...document.querySelectorAll('[data-testid="win-inputedit"] select, [data-testid="win-inputedit"] input, [data-testid="win-inputedit"] button')].filter(e => e.getBoundingClientRect().width > 1 && !/inpEdCal-day/.test(e.dataset.testid || '')).map(e => `${e.tagName}#${e.id}[${e.dataset.testid || e.dataset.span || ''}] "${(e.tagName === 'SELECT' ? '' : e.textContent || e.value || '').trim().slice(0, 40)}"`))))
await L.shot(S, 'training-form')
await L.done(S)
