import { K, say, sleep, pressAt, vis, state, topbar, openList, newInput, pressText } from './wd-lib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await openList(s)
await newInput(s, 'W24 oil input')
say('types', JSON.stringify(await page.evaluate(() => [...document.querySelector('#inpEditType').options].map(o => o.value + ':' + o.text))))
say('persons', JSON.stringify(await page.evaluate(() => [...document.querySelector('#inpEditPerson').options].map(o => o.text).slice(0, 8))))
await K.shot(s, 'w24x-1')
await K.done(s); await K.closeAll()
