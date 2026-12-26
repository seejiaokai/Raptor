import { mk, done, closeAll, signIn, vis, sleep, say, J, go, pick, W } from './g1-lib.mjs'
say('g1-explore8 v1')
const s = await mk({ state: W('g1') })
try {
  await signIn(s, 'hunter'); await go(s, 'editsched'); await sleep(1500)
  say('h', await s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); const i = d.innerHTML.toLowerCase().indexOf('no notes'); const j = d.innerHTML.toLowerCase().indexOf('scheduler notes'); return d.innerHTML.slice(j - 100, j + 1100).replace(/\s+/g, ' ') }))
} finally { await done(s); await closeAll() }
