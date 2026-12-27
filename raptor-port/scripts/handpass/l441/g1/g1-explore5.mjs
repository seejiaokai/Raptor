// g1-explore5 v1: Hunter on 149's Edit Schedule day 1: sign-off boxes' markup, open CUR CK
import { mk, done, closeAll, signIn, vis, sleep, say, J, shot, go, pick, hit, W } from './g1-lib.mjs'
say('g1-explore5 v1')
const s = await mk({ state: W('g1') })
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'editsched'); await sleep(1500)
  const html = await s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); const so = d.querySelector('[class*=sign]'); return d.className + ' || ' + (so ? so.outerHTML.slice(0, 2500) : 'none') })
  say('html', html)
  say('pub', await s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); return [...d.querySelectorAll('button')].slice(0, 12).map(b => b.outerHTML.slice(0, 200)) }).then(J))
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
