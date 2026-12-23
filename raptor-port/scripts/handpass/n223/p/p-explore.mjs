// p-explore - the phone's first look: Kestrel on 149's Admin -> Users; the controls, the folds, the ☰ menu.
import { resolve } from 'node:path'
import { world, signIn, users, pick, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, shot, offered, openBurger, navPages, barSq } from './p-lib.mjs'
say('p-explore v1')
const WORLD = resolve(TMP, 'world.json')
const w = await world({ state: WORLD })
try {
  await signIn(w, 'ad9')
  FACT('bar', await barSq(w))
  FACT('nav', await navPages(w))
  await users(w)
  FACT('read', await usersRead(w))
  FACT('top', await w.page.evaluate(() => [...document.querySelectorAll('header, .topbar, #burger, #sqnMenuBtn')].map(e => (e.id || e.className) + ':' + e.getBoundingClientRect().height)))
  await w.page.screenshot({ path: resolve(TMP, 'x-top.png') })
  await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(600)
  await w.page.screenshot({ path: resolve(TMP, 'x-foot.png') })
  await openBurger(w); await sleep(400)
  FACT('offered', await offered(w))
  await w.page.screenshot({ path: resolve(TMP, 'x-burger.png') })
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
