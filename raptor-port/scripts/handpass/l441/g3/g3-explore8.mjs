// g3-explore8 v1 - Quals in Edit as a member
import { mk, done, closeAll, say, shot, signIn, go, sleep, curPage, J, vis, hit } from './g3-lib.mjs'
say('g3-explore8 v1')
const s = await mk({})
await signIn(s, 'us')
await go(s, 'quals'); await sleep(1000)
await hit(s, '#qEdit', 900)
await shot(s, 'x8-quals-edit')
say('edit btn now', await s.page.evaluate(() => document.querySelector('#qEdit')?.textContent))
const html = await s.page.evaluate(() => {
  const rows = [...document.querySelectorAll('#page-quals tr')]
  const pick = n => rows.find(r => (r.cells[0]?.textContent || '').trim().startsWith(n))
  return ['Ranger', 'Ace'].map(n => { const r = pick(n); return n + ': ' + (r ? r.outerHTML.replace(/\s+/g, ' ').slice(0, 2600) : 'NO ROW') }).join('\n\n')
})
say(html)
await done(s); await closeAll()
