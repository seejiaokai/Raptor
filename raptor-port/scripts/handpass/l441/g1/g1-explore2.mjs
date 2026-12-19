// g1-explore2 v1: Saber -> + New squadron form dump
import { mk, done, closeAll, signIn, vis, sleep, say, J, shot, adminCat, go, hit } from './g1-lib.mjs'
say('g1-explore2 v1')
const s = await mk()
try {
  await signIn(s, 'saber')
  await adminCat(s, 'Squadrons'); await sleep(500)
  await hit(s, '#sqNew', 800)
  await shot(s, 'x2-new')
  say('form', (await s.page.evaluate(() => document.querySelector('#page-admin').innerText)).slice(-1200))
  say('ctl', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-admin input, #page-admin select, #page-admin button, #page-admin textarea')].filter(b => b.offsetParent).map(b => b.tagName + '#' + (b.id || '') + '|' + (b.getAttribute('data-testid')||'') + '|' + (b.value ?? '').toString().slice(0,20) + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))))
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
