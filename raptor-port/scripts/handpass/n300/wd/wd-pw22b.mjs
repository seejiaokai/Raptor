import { K, say, sleep, tapAt, vis, state, stored, tapText, signOut, openList, newInput, fileInput } from './wd-plib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await openList(s)
say('filed', JSON.stringify(await fileInput(s, 'PW22b leave 142')), 'stored', await stored(s, 'PW22b leave 142'))
// (a) Undo on 149 with no window open
await K.pick(s, 149); await sleep(1200)
await K.shot(s, 'pw22b-1-149')
await tapAt(s, '#undoBtn', 'pw22b-2-undo149', 1500)
say('after undo on 149 (no window)', JSON.stringify(await state(s)), 'stored 142', await stored(s, 'PW22b leave 142'))
await tapAt(s, '#redoBtn', 'pw22b-3-redo149', 1500)
say('after redo', JSON.stringify(await state(s)), 'stored 142', await stored(s, 'PW22b leave 142'))
// (b) 150
await K.pick(s, 150); await sleep(1500)
say('on 150', JSON.stringify(await state(s)))
await K.shot(s, 'pw22b-4-on150')
say('topbar 150', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.top < 110 }).map(b => (b.id ? '#' + b.id : '') + '|' + (b.title || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 12)))))
say('undo visible on 150?', await page.evaluate(() => { const b = document.querySelector('#undoBtn'); return !!b && b.getBoundingClientRect().width > 1 }))
say('burger entries', JSON.stringify(await (async () => { await K.openBurger(s); const r = await page.evaluate(() => [...document.querySelectorAll('#drawerNav a, #drawerNav button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 25))); await K.shot(s, 'pw22b-5-burger150'); return r })()))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
