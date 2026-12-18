/* [AL-LOOK] walker C — G2 + A41: what a screen reader is given for the key and the marks (the accessibility tree, read by
   Playwright's ariaSnapshot — a real reader is for his look). Friday AL10 + AL11 waiting; a desk emptied through the
   app's right-click (waiting); the issued / working faces; a look back at AL2; a draft day; an Original day.
   ALW_SIZE=D ALW_STATE=... node scripts/handpass/alw-c-a11y.mjs */
import { L } from './alw-c-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D'
const DI = 4
L.log('alw-c-a11y v1', SIZE)
const { b, p } = await L.world(SIZE, process.env.ALW_STATE)
await L.signIn(p)
const st0 = await L.dayState(p, DI)
if (st0.als.length !== 10) { L.check('G2', 'NOT WALKED', 'the saved world did not reopen', st0); await b.close(); process.exit(0) }
const snap = async (sel) => { const l = p.locator(sel).filter({ visible: true }).first(); return (await l.count()) ? await l.ariaSnapshot().catch(e => 'ERR ' + e.message) : '(none shown)' }
const attrs = (sel) => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); if (!e) return null; const pick = x => ({ tag: x.tagName.toLowerCase(), cls: String(x.className).slice(0, 40), title: x.getAttribute('title'), aria: x.getAttribute('aria-label'), hidden: x.getAttribute('aria-hidden'), role: x.getAttribute('role'), text: (x.textContent || '').trim().slice(0, 40) }); return { el: pick(e), parentTitle: e.closest('[title]') ? e.closest('[title]').getAttribute('title') : null, srOnly: [...e.querySelectorAll('.sr-only,.vh,[class*="sr"]')].map(s => s.textContent.trim()) } }, sel)
await L.weekDay(p, DI)
const ed = L.daySel(DI)
/* an emptied desk, made by the app's own right-click on the man's puck */
const off = await L.takeOff(p, 'd:4.0.0')
L.log('take off d:4.0.0 →', off)
const k1 = await snap(`${ed} .alkey`)
L.log('EDIT key aria:\n' + k1)
const tc = await p.evaluate(s => { const k = document.querySelector(s); return k ? JSON.stringify(k.textContent) : null }, `${ed} .alkey`)
L.log('EDIT key textContent:', tc)
L.check(`G2-edit-key-${SIZE}`, /Changed in/i.test(k1) && /AL1\b/.test(k1) && /AL11 waiting/i.test(k1) && !/inAL1|AL1AL2|AL10AL11/i.test(k1.replace(/\s+/g, '')), 'the key is given as separate words, "waiting" with AL11, once', { aria: k1, textContent: tc })
for (const [what, sel] of [['newest time AL10', `${ed} [data-txt="ap:4.0.end"]`], ['older time AL8', `${ed} [data-txt="gr:4.1.end"]`], ['waiting time AL11', `${ed} [data-txt="ap:4.1.end"]`], ['newest puck AL10', `${ed} .seat[data-slot="a:4.0.2"]`], ['older puck AL8', `${ed} .seat[data-slot="a:4.2.1"]`], ['waiting puck AL11', `${ed} .seat[data-slot="a:4.1.2"]`], ['emptied desk (waiting)', `${ed} .algone`]]) {
  const a = await snap(sel); const t = await attrs(sel)
  L.log(`EDIT ${what}: aria=${JSON.stringify(a)} attrs=${JSON.stringify(t)}`)
  L.check(`G2-edit-${what.replace(/\s+/g, '_')}-${SIZE}`, 'READING', `${what}: what a reader is given`, { aria: a, title: t && (t.el.title || t.parentTitle), ariaLabel: t && t.el.aria })
}
await L.pic(p, `G2-${SIZE}-edit-emptied-desk`, `${ed} .algone`, 40)
/* View-only: issued, then working, then a look back at AL2 */
await L.weekDay(p, DI, 'viewsched')
const vd = L.daySel(DI, 'v'); const vsel = `#vWeek select[data-vwork="${DI}"]`
await p.selectOption(vsel, 'issued'); await L.wait(p, 500)
const v1 = await snap(`${vd} .alkey`); L.log('VIEW issued key aria:\n' + v1)
L.check(`A41-view-issued-${SIZE}`, /AL10/.test(v1) && !/waiting/i.test(v1), 'issued face: AL1..AL10, no "waiting" spoken', v1)
const vk = await p.evaluate(s => [...document.querySelectorAll(s + ' .alkey')].map(k => ({ shown: k.getBoundingClientRect().width > 0, hidden: k.closest('[aria-hidden="true"]') ? true : false, t: k.textContent.trim() })), vd)
L.log('VIEW issued all .alkey in the day (shown or not):', JSON.stringify(vk))
await p.selectOption(vsel, 'working'); await L.wait(p, 500)
const v2 = await snap(`${vd} .alkey`); L.log('VIEW working key aria:\n' + v2)
L.check(`A41-view-working-${SIZE}`, /AL11 waiting/i.test(v2), 'working draft: "AL11 waiting" given', v2)
await p.selectOption(vsel, 'issued'); await L.wait(p, 300)
/* the whole day head as one tree, to see if the live key is read twice inside a look */
await L.go(p, 'editsched'); await L.weekDay(p, DI)
await p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 400)
await p.locator('.wavemenu [data-planpv="2026-07-17#2"]').first().click(); await L.wait(p, 800)
const lk = await p.evaluate(s => [...document.querySelectorAll(s + ' .alkey')].map(k => ({ shown: k.getBoundingClientRect().width > 0, t: k.textContent.trim() })), ed)
const l1 = await snap(`${ed} .alkey`)
const dayTree = await snap(ed)
const keyLines = dayTree.split('\n').filter(x => /Changed in/i.test(x))
L.log('LOOK AL2 key aria:\n' + l1); L.log('LOOK AL2 .alkey nodes:', JSON.stringify(lk)); L.log('LOOK AL2 "Changed in" lines in the whole day tree:', JSON.stringify(keyLines))
L.check(`A41-look-AL2-${SIZE}`, /AL2/.test(l1) && !/AL3|waiting/i.test(l1) && keyLines.length === 1, 'a look at AL2: the key heard once, AL1 AL2 only', { aria: l1, keyLines })
await L.pic(p, `A41-${SIZE}-look-AL2-key`, `${ed} .alkey`, 60)
const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await back.count()) { await back.click(); await L.wait(p, 600) }
const liveTree = await snap(ed)
L.log('LIVE day: "Changed in" lines in the whole tree:', JSON.stringify(liveTree.split('\n').filter(x => /Changed in/i.test(x))))
/* a draft day (Thursday) and the board */
await L.weekDay(p, 3)
const d3 = await snap(`${L.daySel(3)} .alkey`)
L.check(`A41-draft-${SIZE}`, d3 === '(none shown)', 'a draft day: no key heard', d3)
await L.weekDay(p, DI)
if (await L.openBoard(p, DI)) {
  const bk = await snap('#schedBoard .alkey'); L.log('BOARD key aria:\n' + bk)
  L.check(`G2-board-key-${SIZE}`, /Changed in/i.test(bk) && /AL11 waiting/i.test(bk), 'board key given as words', bk)
  const bt = await snap('#schedBoard .signoff'); L.log('BOARD sign-off strip tree:\n' + bt)
  await L.closeBoard(p)
}
L.log('errors:', p.errs)
L.saveResults(process.env.ALW_RES)
await b.close()
