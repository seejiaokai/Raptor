import * as K from '../kr-d-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, pressAt, vis } = K
const J = x => JSON.stringify(x)
const s = await K.open('base')
const { page } = s
await K.signIn(s, 'us9')
say('unit', J((await observe(page)).unit))
await K.go(s, 'inputs'); await sleep(800)
await pressAt(s, await tagBtn(page, '^List$', 'list'), 800)
await pressAt(s, '#inNew', 900)
await K.shot(s, 'prep-window')
say('types', J(await page.evaluate(() => [...document.querySelectorAll('#inpEditType option')].map(o => o.value + '|' + o.textContent)), ))
await pressAt(s, await tagBtn(page, '^14$', 'd14'), 400)
await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('wb 149 line', { delay: 20 })
await K.shot(s, 'prep-filled')
await pressAt(s, await tagBtn(page, '^Add$', 'add'), 1800)
if (await vis(s, 'button:has-text("No document")').count()) await pressAt(s, await tagBtn(page, '^No document$', 'nodoc'), 1800)
await K.shot(s, 'prep-added')
say('rows', J(await page.evaluate(() => document.body.innerText.includes('wb 149 line'))))
await K.signOut(s)
say('world keys', await K.saveWorld(s, 'wb149'))
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
