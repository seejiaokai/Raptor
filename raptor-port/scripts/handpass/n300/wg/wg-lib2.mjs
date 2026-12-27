import * as W from './wg-lib.mjs'
export * from './wg-lib.mjs'
const { say, sleep, pressAt } = W
// an unsaved chart edit = a STRUCTURE edit (the bar then reads "Save changes ●"); a ball move saves itself and does not count
export async function makeChartEdit(s, name = 'WGT1') {
  const { page } = s
  const on = await page.evaluate(() => !![...document.querySelectorAll('#page-tracker button')].find(b => b.textContent.trim() === '+ Test' && b.getBoundingClientRect().width > 1))
  if (!on) { await pressAt(s, '#sylMenuBtn', 500); await pressAt(s, '#arrangeBtn', 1200) }
  await W.pressText(s, /^\+ Test$/, 'button', 900)
  await page.keyboard.type(name, { delay: 30 }); await W.pressText(s, /^OK$/, '#dlgModal button', 1200)
  return page.evaluate(() => (document.getElementById('saveChanges')?.textContent || '').trim())
}
export async function openNewInput(s, remark) {
  const { page } = s
  await W.go(s, 'inputs'); await sleep(800)
  const lst = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === 'List'); if (!b) return null; b.setAttribute('data-hp', 'list'); return true })
  if (lst) await pressAt(s, 'button[data-hp="list"]', 800)
  const add = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^\+\s*Input/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-hp', 'add'); return true })
  if (add) await pressAt(s, 'button[data-hp="add"]', 900)
  if (!(await W.vis(s, '#inpEditRmk').count())) { say('  no input window'); return false }
  await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type(remark, { delay: 20 })
  return true
}
export const rmkVal = s => s.page.evaluate(() => [...document.querySelectorAll('#inpEditRmk')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.value))
export const qBox = s => s.page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' }
  const bs = [...document.querySelectorAll('button')].filter(vis)
  const stay = bs.find(b => /^Stay$/i.test(b.textContent.trim()))
  if (!stay) return null
  const box = stay.closest('#dlgModal') || stay.parentElement.parentElement
  return { text: box.textContent.replace(/\s+/g, ' ').trim().slice(0, 200), buttons: bs.filter(b => box.contains(b)).map(b => b.textContent.trim()) }
})
