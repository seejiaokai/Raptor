/* walker C: after a publish and a waiting change, what doors to the frozen faces does the screen offer? */
import { openWorld, go, picDir, readAir, readWorld, press } from './tf-walk-c-lib.mjs'
import { airBtn, setTraffic, closeAir, signAndPublish } from './tf-walk-c-fix.mjs'
console.log('tf-walk-c-probe2 v1')
const size = process.argv[2] || 'D'
const dir = picDir('probe2-' + size)
const w = await openWorld(size, 'a'); const { page } = w
await go(page, 'editsched')
await press(page, await airBtn(page, 0, 0), size)
await setTraffic(page, size, ['ORIG ONE', 'ORIG ONE B'])
await closeAir(page, size, 'done')
console.log('pub', JSON.stringify(await signAndPublish(page, 0)))
await press(page, await airBtn(page, 0, 0), size)
const a = await readAir(page)
await press(page, page.locator('#airAdd'), size)
const inp = page.locator('#airBody [data-airi="2"]'); await inp.click({ force: true }); await inp.fill(''); await inp.type('DRAFT ONE'); await page.locator('#airTitle').click({ force: true })
await closeAir(page, size, 'done')
console.log('world', JSON.stringify((await readWorld(page)).traffic[0]), (await readWorld(page)).pend)
// the plans selector menu
await press(page, page.locator('#eWeek [data-planmenu="0"]').first(), size)
await page.screenshot({ path: `${dir}/planmenu.png` })
const menu = await page.evaluate(() => [...document.querySelectorAll('.planmenu button, .plmenu button, [role=menu] button, .dmenu button, [data-plansel], [data-planlook], [data-plangolive]')].filter(b => b.getBoundingClientRect().width > 0).map(b => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) + ' {' + Object.entries(b.dataset).map(([k, v]) => k + '=' + v).join(',') + '}'))
console.log('menu', menu)
await page.keyboard.press('Escape')
await go(page, 'viewsched')
const vhead = await page.evaluate(() => { const s = document.querySelectorAll('#vWeek section.day')[0]; return { head: s.innerText.split('\n').slice(0, 8).join(' | '), sel: [...s.querySelectorAll('select, button')].filter(b => b.getBoundingClientRect().width > 0).map(b => b.tagName + ':' + b.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) + '{' + Object.entries(b.dataset).map(([k, v]) => k + '=' + v).join(',') + '}').slice(0, 14) } })
console.log('view head', JSON.stringify(vhead))
await page.screenshot({ path: `${dir}/view.png` })
await press(page, page.locator('#vWeek [data-air="0|0"]').first(), size)
console.log('view air', JSON.stringify(await readAir(page)))
await page.screenshot({ path: `${dir}/view-air.png` })
console.log('errors', w.errors)
await w.browser.close()
