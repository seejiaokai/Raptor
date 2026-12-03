/* r3b C16 (desktop Chromium): History on/off; request window + its Type legend; Traffic window; each closed every way; marks/outline/ring told apart. */
import * as L from './alw-lib.mjs'
import * as B from './alw-r3b-lib.mjs'
import * as S from './alw-r3b-setup.mjs'
console.log('alw-r3b-c16 v1')
const DAY = S.DAY
const { b, p } = await L.world('D')
const st = await S.build(p)
const { id, k1, k2, k3 } = st
const reads = async t => L.log(t, JSON.stringify({ k1: await B.read(p, `#eWeek .txed[data-txt="${k1}"]`).then(r => [r.aln, r.alc, r.alo, r.line, r.style, r.thick]), k2: await B.read(p, `#eWeek .txed[data-txt="${k2}"]`).then(r => [r.aln, r.alc, r.alo, r.line, r.style, r.thick]), k3: await B.read(p, `#eWeek .txed[data-txt="${k3}"]`).then(r => [r.aln, r.alc, r.alo, r.line, r.style, r.thick]), req: (await B.copies(p, id)).map(c => [c.aln, c.alc, c.alo, c.line, c.style]), scrollY: await p.evaluate(() => window.scrollY), open: await p.locator('#inpEditPop, #airpop, #dayPop').filter({ visible: true }).count() }))
await L.go(p, 'editsched'); await L.weekDay(p, DAY)
await reads('baseline')
/* a missing-time outline: empty a duty's end on the day */
const ends = await p.evaluate(d => [...document.querySelectorAll(`#eWeek section.day[data-day="${d}"] [data-txt^="dr:${d}."]`)].filter(e => /end/.test(e.getAttribute('data-txt')) && e.getBoundingClientRect().width > 0).map(e => e.getAttribute('data-txt') + '|' + e.textContent.trim()), DAY)
L.log('duty end boxes', ends.slice(0, 6))
const endKey = ends.find(x => /\|\d/.test(x)).split('|')[0]
await B.erase(p, p.locator(`#eWeek [data-txt="${endKey}"]`).first(), 'Delete'); await B.away(p); await p.mouse.click(700, 5); await L.wait(p, 900)
L.log('emptied duty end', endKey, await p.locator(`#eWeek [data-txt="${endKey}"]`).first().evaluate(e => { const s = getComputedStyle(e); return { aln: e.getAttribute('data-aln'), line: s.textDecorationLine + ' ' + s.textDecorationStyle + ' ' + s.textDecorationThickness, outline: s.outlineStyle + ' ' + s.outlineColor + ' ' + s.outlineWidth, box: s.boxShadow.slice(0, 80), cls: e.className } }))
await L.pic(p, 'c16-missing-time-outline', `#eWeek [data-txt="${endKey}"]`, 80)
/* History */
const hist = p.locator('button[title*="History" i], button[aria-label*="History" i], #histBtn, [data-hist]').filter({ visible: true })
L.log('History buttons', await hist.evaluateAll(es => es.map(e => e.tagName + '|' + e.id + '|' + (e.title || '') + '|' + e.className.toString().slice(0, 30))))
await hist.first().click({ timeout: 8000 }).catch(e => L.log('history click failed')); await L.wait(p, 1000)
await reads('History on')
L.log('gold history marks drawn', await p.evaluate(() => document.querySelectorAll('#eWeek [data-hist], #eWeek .hdot, #eWeek .histdot, #eWeek [class*=hist]').length))
await L.pic(p, 'c16-history-on-k3', `#eWeek .txed[data-txt="${k3}"]`, 120)
await L.pic(p, 'c16-history-on-req', `#eWeek [data-inpedit="${id}"]`, 100)
await L.pic(p, 'c16-history-on-endbox', `#eWeek [data-txt="${endKey}"]`, 100)
await hist.first().click({ timeout: 8000 }).catch(e => L.log('history off click failed')); await L.wait(p, 900)
await reads('History off')
/* the request window: open and close three ways */
const open = async () => { await L.weekDay(p, DAY); await p.locator(`#eWeek [data-inpedit="${id}"]`).first().click(); await L.wait(p, 700) }
await open(); await L.pic(p, 'c16-req-window'); await reads('request window open (page behind)')
const q = p.locator('#inpEditPop .qmark, #inpEditPop [title*="legend" i], #inpEditPop button').filter({ hasText: /^\?$/ }).filter({ visible: true }).first()
L.log('legend "?" buttons in window', await q.count())
const leg = await p.evaluate(() => [...document.querySelectorAll('#inpEditPop *')].filter(e => e.children.length === 0 && /^\?$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 0).map(e => e.tagName + '|' + e.className + '|' + e.title))
L.log('legend candidates', leg)
if (leg.length) { await p.locator('#inpEditPop').getByText('?', { exact: true }).first().click({ timeout: 5000 }).catch(e => L.log('? click failed')); await L.wait(p, 600); await L.pic(p, 'c16-type-legend'); L.log('legend text', await p.evaluate(() => { const e = [...document.querySelectorAll('.airpop, [role=tooltip], .tip, .legend')].filter(x => x.getBoundingClientRect().width > 0).map(x => x.innerText.slice(0, 160)); return e.slice(0, 3) })) }
await p.locator('#inpEditClose').click(); await L.wait(p, 600); await reads('closed by the X')
await open(); await p.locator('#inpEditCancel').click(); await L.wait(p, 600); await reads('closed by Cancel')
await open(); await p.keyboard.press('Escape'); await L.wait(p, 600); await reads('closed by Escape')
L.log('focus after Escape', await p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '|' + (a.getAttribute('data-inpedit') ? 'request name' : a.id || a.className.toString().slice(0, 20)) : null }))
await L.pic(p, 'c16-after-escape', `#eWeek [data-inpedit="${id}"]`, 100)
/* Traffic window */
await L.weekDay(p, DAY)
await p.locator(`#eWeek [data-air="${DAY}|0"]`).filter({ visible: true }).first().click(); await L.wait(p, 700)
await L.pic(p, 'c16-traffic-window'); await reads('Traffic window open')
const doneBtn = p.getByRole('button', { name: /^Done$/ }).filter({ visible: true }).first()
L.log('traffic window buttons', await p.evaluate(() => [...document.querySelectorAll('#airpop button')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.id + '|' + e.textContent.trim().slice(0, 12))))
await doneBtn.click(); await L.wait(p, 600); await reads('Traffic closed by Done')
await p.locator(`#eWeek [data-air="${DAY}|0"]`).filter({ visible: true }).first().click(); await L.wait(p, 600)
const xb = p.locator('#airpop .x, #airpop button.x, #airpopClose').filter({ visible: true }).first(); L.log('traffic X count', await xb.count())
if (await xb.count()) await xb.click(); await L.wait(p, 600); await reads('Traffic closed by the X')
await p.locator(`#eWeek [data-air="${DAY}|0"]`).filter({ visible: true }).first().click(); await L.wait(p, 600)
await p.keyboard.press('Escape'); await L.wait(p, 600); await reads('Traffic closed by Escape')
L.log('errors', p.errs)
await b.close()
