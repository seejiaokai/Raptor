// g1-explore6 v1: Saber, 149, Merlin row: press Give sign-in, dump
import { mk, done, closeAll, signIn, signOut, vis, sleep, say, J, shot, users, pick, hit, W } from './g1-lib.mjs'
import { openRowCtl, ctl, press1 } from './g1-util.mjs'
say('g1-explore6 v1')
const s = await mk({ state: W('g1') })
try {
  await signIn(s, 'saber'); await pick(s, 149); await users(s); await sleep(500)
  await openRowCtl(s, 'Merlin'); await hit(s, '#accGive', 600); await shot(s, 'x6-give')
  say('ctl', J(await ctl(s)))
  say('all', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit input, #page-admin .acc-edit select, #page-admin .acc-edit button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + '|' + (b.value || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)))))
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
