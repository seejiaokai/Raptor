/* r3b C16 part b: the request window's Type legend (the "?" beside TYPE) opened from the Inputs page, closed each way */
import * as L from './alw-lib.mjs'
console.log('alw-r3b-c16b v1')
const { b, p } = await L.world('D')
await L.signIn(p, 'ad', 'a'); await L.go(p, 'inputs'); await L.wait(p, 800)
await p.getByText('Quill · LL', { exact: true }).filter({ visible: true }).first().click(); await L.wait(p, 800)
const q = p.locator('#inpEditPop').getByText('?', { exact: true }).first()
L.log('? count', await q.count(), await p.evaluate(() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === '?' && e.getBoundingClientRect().width > 0).map(e => e.tagName + '|' + e.className + '|' + e.id + '|' + (e.closest('[id]') || {}).id)))
const qq = p.locator('.helpq, [aria-label*=ype], button[title*=ype]').filter({ visible: true }).first()
L.log('type help candidates', await p.evaluate(() => [...document.querySelectorAll('button, span, i')].filter(e => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().width < 30 && /\?/.test(e.textContent)).map(e => e.tagName + '|' + e.className + '|' + e.id + '|' + (e.title || '') + '|' + (e.getAttribute('aria-label') || ''))))
await L.pic(p, 'c16b-window')
b.close
const cand = p.locator('button, span, i').filter({ hasText: /^\?$/ }).filter({ visible: true }).first()
if (await cand.count()) {
  await cand.click(); await L.wait(p, 700); await L.pic(p, 'c16b-legend-open')
  L.log('legend panel', await p.evaluate(() => [...document.querySelectorAll('[role=dialog], .airpop, [role=tooltip], .typeleg, .tip, .legend, .tlegend')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.id + '|' + e.className.toString().slice(0, 30) + '|' + e.innerText.slice(0, 120).replace(/\s+/g, ' '))))
  await p.keyboard.press('Escape'); await L.wait(p, 600)
  L.log('after Escape: window still open', await p.locator('#inpEditPop').filter({ visible: true }).count(), 'legend open', await p.evaluate(() => [...document.querySelectorAll('.tip, [role=tooltip], .typeleg')].filter(e => e.getBoundingClientRect().width > 0).length))
  await L.pic(p, 'c16b-after-escape-1')
  if (await p.locator('#inpEditPop').filter({ visible: true }).count()) { await p.keyboard.press('Escape'); await L.wait(p, 600); L.log('after 2nd Escape: window open', await p.locator('#inpEditPop').filter({ visible: true }).count()) }
}
await b.close()
