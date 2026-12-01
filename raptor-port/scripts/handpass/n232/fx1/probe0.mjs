import { world, signIn, users, sleep, say, closeAll, close } from './e-lib.mjs'
import { st, groups } from './e-more.mjs'
for (const clock of [false, true]) {
  const w = await world({ phone: false, state: st('world'), clock })
  const keys = await w.page.evaluate(() => Object.keys(localStorage).length)
  await signIn(w, 'ad9'); await users(w); await sleep(800)
  const folds = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => b.textContent))
  say('clock', clock, 'keys', keys, 'folds', JSON.stringify(folds), 'oth', JSON.stringify((await groups(w)).oth?.words))
  await close(w)
}
await closeAll()
