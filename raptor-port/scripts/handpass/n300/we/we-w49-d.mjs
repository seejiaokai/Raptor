import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas, openInputWindow } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await openInputWindow(s, 'W49 we undo')
// pick date 14 in the window's calendar, then Add
await page.evaluate(() => { const w = document.querySelector('.inpedwin'); const d = [...w.querySelectorAll('button.dcal-d')].find(e => e.textContent.trim() === '14'); if (d) d.setAttribute('data-we', 'd14') })
await pressAt(s, '[data-we="d14"]', 500)
await K.shot(s, 'we-w49d-1-dated')
await page.evaluate(() => { const b = [...document.querySelectorAll('.inpedwin button')].find(b => b.textContent.trim() === 'Add' && b.getBoundingClientRect().width > 1); if (b) b.setAttribute('data-we', 'add2') })
await pressAt(s, '[data-we="add2"]', 1200)
await pressText(s, 'No document', 0, 1200)
say('after Add', J(await state(s)), 'list has', await pageHas(s, 'W49 we undo'))
await K.shot(s, 'we-w49d-2-added')
// open Insights, then Undo
const insOpen = () => page.evaluate(() => [...document.querySelectorAll('.floatwin,.modal,[role=dialog],#insightPanel,[id*=nsight]')].filter(b => b.getBoundingClientRect().width > 50 && b.getBoundingClientRect().height > 50).map(b => (b.id || b.className.toString().slice(0, 30))))
await pressAt(s, '#insightBtn', 1200)
say('insights open?', J(await insOpen()))
await K.shot(s, 'we-w49d-3-insights')
// is Undo reachable with insights? press it
await pressAt(s, '#undoBtn', 1500)
say('after undo', J(await state(s)), 'insights', J(await insOpen()), 'list has', await pageHas(s, 'W49 we undo'))
await K.shot(s, 'we-w49d-4-after-undo')
// second press: Undo now reachable
await pressAt(s, '#undoBtn', 1500)
say('after 2nd Undo press', J(await state(s)), 'list has', await pageHas(s, 'W49 we undo'), 'undo', await page.evaluate(() => document.getElementById('undoBtn')?.title + ' | disabled=' + document.getElementById('undoBtn')?.disabled))
await K.shot(s, 'we-w49d-5-after-undo2')
// redo the add, open insights again, Undo by keyboard
await pressAt(s, '#redoBtn', 1200)
say('after Redo', 'list has', await pageHas(s, 'W49 we undo'))
await pressAt(s, '#insightBtn', 1200)
say('insights open again', J(await insOpen()))
await page.keyboard.press('Control+z'); await sleep(1500)
say('after Ctrl+Z with insights open', J(await insOpen()), 'list has', await pageHas(s, 'W49 we undo'), 'undo', await page.evaluate(() => document.getElementById('undoBtn')?.title + ' | disabled=' + document.getElementById('undoBtn')?.disabled))
await K.shot(s, 'we-w49d-6-ctrlz')
say('undo toast/title', await page.evaluate(() => document.getElementById('undoBtn')?.title + ' | disabled=' + document.getElementById('undoBtn')?.disabled))
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
