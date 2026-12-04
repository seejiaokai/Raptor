/* [AL-LOOK] r3 walker A — C5: erase, refill, erase again; Undo and Redo through the app's own buttons. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-c5 v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched'); await L.weekDay(p, 0)
const BX = k => `#eWeek section.day[data-day="0"] [data-txt="${k}"]`
const AREA = `#eWeek section.day[data-day="0"] .areacell[data-area="0.0.0"]`
const LEM = [248, 243, 55], ORG = [255, 149, 72]
/* pre-publish: a two-line remark, a note */
{
  const el = p.locator(BX('fr:0.1.0.0')).first(); await el.scrollIntoViewIfNeeded(); await el.click(); await p.keyboard.press('Control+A')
  await p.keyboard.type('LINE ONE'); await p.keyboard.press('Shift+Enter'); await p.keyboard.type('LINE TWO')
  L.log('two-line html', JSON.stringify(await el.evaluate(e => e.innerHTML)), 'text', JSON.stringify(await el.evaluate(e => e.innerText)))
  await A.away(p)
}
await L.typeKey(p, 'pn:0', 'NOTE ONE')
L.log('publish', JSON.stringify(await L.publishDay(p, 0))); await A.away(p)
const st = async tag => { const s = await L.dayState(p, 0); return tag + ' pend=' + s.pend }
const view = async (tag, sel, rgb, name) => {
  const r = await A.read(p, sel); const x = await A.px(p, sel, rgb, { pad: 4, name })
  const ps = await p.locator(sel).first().evaluate(e => { const a = getComputedStyle(e, '::after'); return [a.content, a.width, a.height] }).catch(() => null)
  L.log(tag, JSON.stringify({ text: r.text, line: r.line, style: r.style, thick: r.thick, aln: r.aln, alc: r.alc, alo: r.alo, box: r.box && r.box.slice(2) }), 'after:', JSON.stringify(ps), 'rows:', A.trim(x), x.file, await st(''))
  return r
}
const undo = async () => { await p.locator('#undoBtn').filter({ visible: true }).first().click(); await L.wait(p, 900) }
const redo = async () => { await p.locator('#redoBtn').filter({ visible: true }).first().click(); await L.wait(p, 900) }
const nb = async () => JSON.stringify({ a: (await A.read(p, BX('fr:0.0.0.1'))).box, b: (await A.read(p, BX('fr:0.0.1.0'))).box, c: (await A.read(p, BX('ff:0.0.0.msn'))).box })
L.log('neighbours before', await nb())
L.log('=== A: Backspace')
const K = 'fr:0.0.0.0'
await view('issued', BX(K), LEM, 'c5-a0-issued')
await A.erase(p, BX(K), 'Backspace'); await A.away(p)
await view('A1 erased waiting', BX(K), LEM, 'c5-a1-erased')
L.log('neighbours after erase', await nb())
await undo(); await A.away(p); await view('A2 after Undo', BX(K), LEM, 'c5-a2-undo')
await redo(); await A.away(p); await view('A3 after Redo', BX(K), LEM, 'c5-a3-redo')
/* refill */
{ const el = p.locator(BX(K)).first(); await el.scrollIntoViewIfNeeded(); await el.click(); await L.wait(p, 150); await p.keyboard.type('NEW WORDS'); }
await A.away(p)
await view('A4 refilled', BX(K), LEM, 'c5-a4-refill')
L.log('neighbours after refill', await nb())
await undo(); await A.away(p); await view('A5 Undo of refill', BX(K), LEM, 'c5-a5-undo-refill')
await redo(); await A.away(p); await view('A6 Redo of refill', BX(K), LEM, 'c5-a6-redo-refill')
await A.erase(p, BX(K), 'Delete'); await A.away(p)
await view('A7 erased again (Delete)', BX(K), LEM, 'c5-a7-erased-again')
/* back to the issued words by Undo x3? use the box: retype the issued words, nothing pending expected */
{ const el = p.locator(BX(K)).first(); await el.click(); await p.keyboard.type('1B: BFM-6'); await A.away(p); await view('A8 issued words typed back', BX(K), LEM, 'c5-a8-backtoissued') }
/* Delete on another remark */
L.log('=== B: Delete on fr:0.0.1.0')
await A.erase(p, BX('fr:0.0.1.0'), 'Delete'); await A.away(p)
await view('B1 erased', BX('fr:0.0.1.0'), LEM, 'c5-b1-erased')
/* two-line */
L.log('=== C: two-line remark')
await view('C0 two-line before', BX('fr:0.1.0.0'), LEM, 'c5-c0-before')
await A.erase(p, BX('fr:0.1.0.0'), 'Backspace'); await A.away(p)
await view('C1 two-line erased', BX('fr:0.1.0.0'), LEM, 'c5-c1-erased')
L.log('innerHTML after', JSON.stringify(await p.locator(BX('fr:0.1.0.0')).first().evaluate(e => e.innerHTML)))
/* area */
L.log('=== D: area')
await A.erase(p, AREA, 'Delete'); await A.away(p)
await view('D1 area erased', AREA, LEM, 'c5-d1-area')
await undo(); await A.away(p); await view('D2 area Undo', AREA, LEM, 'c5-d2-area-undo')
await redo(); await A.away(p); await view('D3 area Redo', AREA, LEM, 'c5-d3-area-redo')
{ const el = p.locator(AREA).first(); await el.click(); await L.wait(p, 150); await p.keyboard.type('EAST'); await A.away(p) }
await view('D4 area refilled', AREA, LEM, 'c5-d4-area-refill')
await A.erase(p, AREA, 'Backspace'); await A.away(p); await view('D5 area erased again', AREA, LEM, 'c5-d5-area-again')
/* note */
L.log('=== E: note pn:0')
await A.erase(p, BX('pn:0'), 'Backspace'); await A.away(p)
await view('E1 note erased', BX('pn:0'), LEM, 'c5-e1-note')
await undo(); await A.away(p); await view('E2 note Undo', BX('pn:0'), LEM, 'c5-e2-note-undo')
await redo(); await A.away(p); await view('E3 note Redo', BX('pn:0'), LEM, 'c5-e3-note-redo')
{ const el = p.locator(BX('pn:0')).first(); await el.click(); await L.wait(p, 150); await p.keyboard.type('NOTE TWO'); await A.away(p) }
await view('E4 note refilled', BX('pn:0'), LEM, 'c5-e4-note-refill')
await A.erase(p, BX('pn:0'), 'Backspace'); await A.away(p); await view('E5 note erased again', BX('pn:0'), LEM, 'c5-e5-note-again')
L.log('errors', p.errs)
await b.close()
