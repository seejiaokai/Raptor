import { say, sleep, pressAt, press, K, state, bellOpen, bellInfo } from './wc-lib.mjs'
say('wc-explore14b v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.go(s, 'quals'); await sleep(1200)
await pressAt(s, '#qEdit', 700)
const cell = await page.evaluate(() => {
  const row = [...document.querySelectorAll('#page-quals tr')].find(r => r.getBoundingClientRect().width > 1 && (r.querySelector('td,th')?.textContent || '').trim().startsWith('Ranger'))
  if (!row) return null; const r = row.getBoundingClientRect()
  return { y: r.top + r.height / 2, cells: [...row.children].map(c => Math.round(c.getBoundingClientRect().left) + ':' + c.textContent.trim().slice(0, 6)).slice(0, 8) }
})
say('ranger row', JSON.stringify(cell))
await K.shot(s, 'x14-edit-mode')
await s.page.mouse.click(545, 790); await sleep(700)
await K.shot(s, 'x14-after-tick')
say('buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-quals button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + ':' + b.textContent.trim().slice(0, 14)).slice(0, 12))))
await pressAt(s, '#qSave', 1200)
say('state', JSON.stringify(await state(s)))
await K.signOut(s); await K.signIn(s, 'us')
say('ranger', JSON.stringify(await state(s)), JSON.stringify(await bellInfo(s)))
await bellOpen(s); say('bell', JSON.stringify(await bellInfo(s))); await K.shot(s, 'x14-ranger-bell')
await K.done(s); await K.closeAll(); process.exit(0)
