import { K, say, sleep, pressAt, vis, state, topbar, openList, newInput, pressText } from './wd-lib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await openList(s)
await newInput(s, 'W24 oil input')
await page.selectOption('#inpEditPerson', { label: 'Hunter' })
await page.selectOption('#inpEditType', { label: 'Training' })
await sleep(400)
// month nav: the › inside the dates calendar (second ›)
for (let i = 0; i < 5; i++) {
  await page.evaluate(() => { const bs = [...document.querySelectorAll('.inpedwin button')].filter(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === '›'); bs.forEach(b => b.removeAttribute('data-wdm')); const b = bs[bs.length - 1]; b.setAttribute('data-wdm', '1') })
  await pressAt(s, '[data-wdm="1"]', 300)
}
await K.shot(s, 'w24a-1-dec')
await pressText(s, '^25$', 400)
await K.shot(s, 'w24a-2-picked')
await pressAt(s, '#inpEditSave', 1200)
await K.shot(s, 'w24a-3-after-save')
say('state', JSON.stringify(await state(s)))
say('dialogs', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.airpop-box, .upconf-box, .modal, [class*=oil]')].filter(e => e.getBoundingClientRect().width > 1).map(e => String(e.className).slice(0, 40) + ' | ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)).slice(0, 6))))
await K.done(s); await K.closeAll()
