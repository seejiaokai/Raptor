/* Walker A — exploration only: where the Logic page draws "Overlap flight brief", then the pictures of both places. */
import { open, go, pic, freshOut } from './r3w-a-lib.mjs'
console.log('r3w-a-explore3 v1')
freshOut()
const { browser, page } = await open()
await go(page, 'logic')
const o = await page.evaluate(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const out = []; let n
  while ((n = w.nextNode())) if (/Overlap flight brief/.test(n.textContent)) { const e = n.parentElement, r = e.getBoundingClientRect(); e.setAttribute('data-r3wa', 'ov' + out.length); out.push({ tag: e.tagName, cls: e.className, txt: n.textContent.slice(0, 80), r: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], par: e.parentElement.className }) }
  return out
})
console.log(JSON.stringify(o, null, 1))
for (let i = 0; i < o.length; i++) {
  const e = page.locator(`[data-r3wa="ov${i}"]`)
  await e.evaluate(x => x.scrollIntoView({ block: 'center' })); await page.waitForTimeout(300)
  await pic(page, `logic-overlap-${i + 1}-screen`)
}
await browser.close()
