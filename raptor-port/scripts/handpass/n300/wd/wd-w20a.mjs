import { K, say, sleep, pressAt, vis, state, topbar, openList, newInput, pressText, fileInput, listRows, allDates } from './wd-lib.mjs'
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await openList(s)
await fileInput(s, 'W20 own input')
await K.signOut(s)
await K.signIn(s, 'ad')
await openList(s)
await allDates(s)
await pressAt(s, '#inFSearch', 200); await page.keyboard.type('W20 own', { delay: 20 }); await sleep(700)
await K.shot(s, 'w20a-1-saber-list')
say('rows', JSON.stringify(await listRows(s)))
// open the row
const ok = await page.evaluate(() => { const r = [...document.querySelectorAll('tr')].find(e => e.getBoundingClientRect().width > 1 && /W20 own input/.test(e.textContent)); if (!r) return false; r.setAttribute('data-wdrow', '1'); return true })
say('row found', ok)
if (ok) {
  await pressAt(s, '[data-wdrow="1"]', 900)
  await K.shot(s, 'w20a-2-saber-row')
  say('state', JSON.stringify(await state(s)))
  const f = await page.evaluate(() => [...document.querySelectorAll('input,select,button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().left > 1000).map(b => b.tagName + '#' + b.id + ' ' + (b.textContent || b.value || '').replace(/\s+/g, ' ').trim().slice(0, 25)).slice(0, 30))
  say(JSON.stringify(f))
}
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
