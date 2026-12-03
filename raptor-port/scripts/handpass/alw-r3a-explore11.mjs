/* [AL-LOOK] r3 walker A — explore: the new-input form for a shared Meeting. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-explore11 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
await L.go(p, 'inputs')
const dc = p.locator('[data-icday="2026-07-13"]').first(); await dc.scrollIntoViewIfNeeded(); await dc.focus(); await p.keyboard.press('Enter'); await L.wait(p, 700)
await p.click('#icPopAdd'); await L.wait(p, 800)
console.log('type options', JSON.stringify(await p.locator('#inpEditType').evaluate(s => [...s.options].map(o => o.value + '=' + o.textContent))))
await p.selectOption('#inpEditType', 'Meeting').catch(e => console.log('sel err', e.message.split('\n')[0]))
await L.wait(p, 400)
const dump = () => p.evaluate(() => [...document.querySelectorAll('#inpEditPop button, #inpEditPop input, #inpEditPop select, #inpEditPop textarea, #inpEditPop [data-testid]')].filter(e => e.getBoundingClientRect().width > 0).map(e => [e.tagName, e.id, e.type || '', (e.value || e.textContent || '').trim().slice(0, 22), e.getAttribute('data-testid') || e.getAttribute('data-pp') || e.getAttribute('placeholder') || '']))
console.log(JSON.stringify(await dump()))
await L.pic(p, 'x11-form')
const sw = p.locator('[data-testid="pp-several"]').first(); console.log('several switch', await sw.count())
if (await sw.count()) { await sw.click(); await L.wait(p, 400); console.log(JSON.stringify(await dump())) ; await L.pic(p, 'x11-several') }
await b.close()
