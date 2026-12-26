// g1-explore4 v1: Hunter on 149's Edit Schedule: what is on the page, sign-off boxes
import { mk, done, closeAll, signIn, vis, sleep, say, J, shot, go, pick, hit, barSq, badge, W } from './g1-lib.mjs'
say('g1-explore4 v1')
const s = await mk({ state: W('g1') })
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'editsched'); await sleep(1500)
  await shot(s, 'x4-edit149')
  say('page', await s.page.evaluate(() => window.CURPAGE), 'badge', await badge(s))
  say('ids', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-editsched [id], #page-editsched [data-testid]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id || e.dataset.testid).slice(0, 150))))
  say('signtxt', (await s.page.evaluate(() => document.querySelector('#page-editsched').innerText)).replace(/\s+/g, ' ').slice(0, 1800))
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
