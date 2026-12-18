// lws226-b-b7k.mjs — walker B, B7's kind change back from OML to LL: what the input's window offers once it is a medical,
// pictured; then the change made through whatever control it offers (an OML filed fresh, then changed to LL, as well)
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-b7k.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'b7k-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, sleep, note, shot } = B
console.log('version: lws226-b-b7k 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('desktop', 'B7k')
const P = S.P
await L.proveBundle(S)
await L.signIn(S)
const ctrls = () => P.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); if (!w) return null; return { title: w.innerText.replace(/\s+/g, ' ').slice(0, 300), ctrls: [...w.querySelectorAll('select, input, button')].filter(e => e.getBoundingClientRect().width > 1 && !/inpEdCal-day/.test(e.dataset.testid || '')).map(e => `${e.tagName}#${e.id}[${e.dataset.testid || e.dataset.span || ''}]${e.disabled ? '(disabled)' : ''} "${(e.tagName === 'SELECT' ? e.value : e.textContent || e.value || '').trim().slice(0, 30)}"`) } })
const r = await B.kase(S, { id: 'b7k2-OML-1000-1400', pid: 'dj', iso: '2026-12-14', type: 'OML', start: '10:00', end: '14:00' })
note(S, B.fmt(r))
const o = await B.openInput(S, r.iid)
note(S, `the OML's window: ${JSON.stringify(o)}; ${JSON.stringify(await ctrls())}`)
await shot(S, 'b7k2-OML-window')
const typeSel = P.locator('#inpEditType')
const opts = await P.evaluate(() => [...document.querySelectorAll('#inpEditType option')].map(o => o.value))
note(S, `type select visible ${await typeSel.isVisible().catch(() => false)}, enabled ${await typeSel.isEnabled().catch(() => false)}; its kinds: ${JSON.stringify(opts)}`)
if (opts.includes('LL')) {
  const l0 = await B.readLve(P, 'dj')
  await typeSel.selectOption('LL'); await sleep(300); await shot(S, 'b7k2-to-LL-form')
  await P.locator('#inpEditSave').click(); await sleep(900)
  const nd = P.locator('[data-testid="docconf-nodoc"]'); if (await nd.isVisible().catch(() => false)) await nd.click()
  await L.toWar(S)
  const c = await B.readCell(P, 'dj', '2026-12-14'); await B.shotCell(S, 'dj', '2026-12-14', 'b7k2-as-LL')
  const l1 = await B.readLve(P, 'dj')
  L.check(S, 'b7k2-OML-to-LL', c?.shape === 'TOP' && +(parseFloat(l1?.fb) - parseFloat(l0?.fb)).toFixed(2) === -0.5, `OML 10:00–14:00 changed to LL: cell ${c?.shape} "${c?.text}"; LVE ${l0?.fb} → ${l1?.fb}`)
} else {
  await P.keyboard.press('Escape'); await sleep(300)
  L.check(S, 'b7k2-OML-to-LL', false, 'NOT WALKED: the OML\'s window offers no kind to change (see its picture)')
}
L.check(S, 'B7k-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
