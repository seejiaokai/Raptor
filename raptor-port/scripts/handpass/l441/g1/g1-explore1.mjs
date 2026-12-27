// g1-explore1 v1: Saber -> Admin cards, Squadrons card, Users row of Hunter (open) - dump ids
import { mk, done, closeAll, signIn, signOut, vis, sleep, say, J, shot, users, adminCat, go, rowTap, openRow, map, compact, hit } from './g1-lib.mjs'
say('g1-explore1 v1')
const s = await mk()
try {
  await signIn(s, 'saber')
  await go(s, 'admin'); await sleep(600)
  say('cats', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].map(b => b.textContent.replace(/\s+/g, ' ').trim()))))
  await adminCat(s, 'Squadrons'); await sleep(600)
  await shot(s, 'x-squadrons')
  say('sq page', (await s.page.evaluate(() => document.querySelector('#page-admin').innerText)).slice(0, 1500))
  say('btns', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.offsetParent).map(b => (b.id || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))))
  await users(s); await sleep(500)
  say('users', compact(await map(s)))
  await rowTap(s, 'Hunter'); await sleep(600)
  say('open', J(await openRow(s)))
  await shot(s, 'x-hunter-open')
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
