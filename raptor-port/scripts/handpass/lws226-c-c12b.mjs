// lws226-c-c12b.mjs — walker C, C12(b): Cutter, holding LL 09:00–13:00 on Wed 2 Dec, deleted from Admin → Users; Undo; Redo.
//   PORT=4226 ATTEMPT=c12b-run2 node scripts/handpass/lws226-c-c12b.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c12b-run2'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, C, T, sleep, note, shot } = X
console.log('version: lws226-c-c12b 1, port', L.PORT, 'out', L.OUT)
const D = '2026-12-02'
const S = await L.world('desktop', 'C12b')
const P = S.P
await X.prove(S)
await L.signIn(S)
const f = await B.file(S, { type: 'LL', person: C, iso: D, span: 'custom', start: '09:00', end: '13:00' })
const hold = () => P.evaluate(() => window.INPUTS.filter(r => JSON.stringify(r).includes('"psy"') && r.date === 'Dec 2').map(r => `${r.type} s=${r.s} e=${r.e} people=${JSON.stringify(r.people?.map(p => p.p) ?? r.person)}`))
const look = async tag => { await L.toWar(S); await B.grid(S); const c = await B.readCell(P, C, D); const dp = await B.dayPanel(S, D, `${tag}-day`, [C]); const r = { cell: c ? `${c.shape} "${c.text}"` : 'no row', away: dp.away, availw: dp.figs?.availw, recs: await hold() }; note(S, `${tag}: ${JSON.stringify(r)}`); return r }
const r0 = await look('c12b-0-filed')
const btns = () => P.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width && /delete|archive|remove|confirm|yes/i.test(b.textContent + ' ' + (b.getAttribute('aria-label') || ''))).map(b => (b.dataset.testid || b.id || '') + '=' + b.textContent.trim().slice(0, 40)))
await P.evaluate(() => window.go('admin')); await sleep(1000)
await P.locator('input[placeholder*="callsign" i]:visible').first().fill('Cutter'); await sleep(500)
await P.locator('text=Cutter >> visible=true').first().click(); await sleep(900)
const s1 = await btns(); await shot(S, 'c12b-1-cutter-open')
note(S, `Cutter opened: buttons ${JSON.stringify(s1)}; text ${await P.evaluate(() => [...document.querySelectorAll('[role=dialog], .sheet, .drawer, .pane')].filter(e => e.getBoundingClientRect().width).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300)).join(' || '))}`)
const steps = []
for (let i = 0; i < 4; i++) {
  const b = (await btns()).find(x => /delete/i.test(x)) || (i === 0 ? (await btns()).find(x => /archive/i.test(x)) : null) || (await btns()).find(x => /confirm|yes/i.test(x))
  if (!b) break
  const label = b.split('=')[1]
  await P.locator('button:visible', { hasText: label }).last().click(); await sleep(900)
  steps.push(label); await shot(S, `c12b-2-step${i}`)
  if (!(await P.evaluate(() => JSON.stringify(window.INPUTS).includes('"psy"') || true))) break
  const gone = await P.evaluate(() => !document.body.innerText.includes('Cutter'))
  if (gone) break
}
note(S, `pressed: ${JSON.stringify(steps)}; page errors so far ${JSON.stringify(S.errs)}`)
const r1 = await look('c12b-3-after-delete')
const allRecs = () => P.evaluate(() => window.INPUTS.filter(r => JSON.stringify(r).includes('"psy"')).length)
note(S, `Cutter's inputs left after the delete: ${await allRecs()}; Undo greyed? ${!(await P.locator('#undoBtn').isEnabled())} title "${await P.locator('#undoBtn').getAttribute('title')}"`)
const u = await X.undo(S); note(S, `after Undo: notes ${JSON.stringify(await X.toasts(P))}; Cutter's inputs ${await allRecs()}; Redo title "${await P.locator('#redoBtn').getAttribute('title')}"`); await shot(S, 'c12b-4-just-after-undo'); const r2 = await look('c12b-4-after-undo')
const rd = await X.redo(S); note(S, `after Redo: notes ${JSON.stringify(await X.toasts(P))}; Cutter's inputs ${await allRecs()}`); await shot(S, 'c12b-5-just-after-redo'); const r3 = await look('c12b-5-after-redo')
L.check(S, 'C12b', steps.length > 0 && u.on && rd.on && /540/.test(JSON.stringify(r2.recs)) && S.errs.length === 0, `deleted by ${JSON.stringify(steps)}: ${JSON.stringify(r1)}; Undo (${u.title}): ${JSON.stringify(r2)}; Redo (${rd.title}): ${JSON.stringify(r3)}; before ${JSON.stringify(r0)}`)
L.check(S, 'C12b-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
