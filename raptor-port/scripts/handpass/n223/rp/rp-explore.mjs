// rp-explore - the re-walk's first look (not evidence): the Filter's CAT chips on 149's, 142's and 150's pages, and the
// "+ Add a person" form's CAT choices; which CATs each page's men hold.
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, close, closeAll, TMP, pick } from './rp-lib.mjs'
say('rp-explore v1')
const WORLD = resolve(TMP, 'world.json')
const w = await world({ state: WORLD })
const cats = async () => {
  await tap(w, '#accFilter', 500)
  const r = await w.page.evaluate(() => [...document.querySelectorAll('[data-ftick^="cat:"]')].map(b => b.dataset.ftick.slice(4)))
  await tap(w, '#accFilter', 400)
  return r
}
try {
  await signIn(w, 'ad9'); await users(w)
  FACT('149.cats', await cats())
  await tap(w, '#accAddOpen', 600)
  FACT('addCat', await w.page.evaluate(() => [...document.querySelector('#accAddCat').options].map(o => o.value + ':' + o.textContent)))
  FACT('addSeat', await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].map(o => o.value + ':' + o.textContent)))
  FACT('addRole', await w.page.evaluate(() => [...(document.querySelector('#accAddRole')?.options || [])].map(o => o.value + ':' + o.textContent)))
  FACT('addIds', await w.page.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button')].map(e => e.id + ':' + e.tagName + ':' + (e.textContent || '').trim().slice(0, 30))))
  await tap(w, '#accAddCancel', 500)
  await signOut(w)
  await signIn(w, 'ad'); await users(w)
  FACT('142.cats', await cats())
  await pick(w, 150); await users(w)
  FACT('150.cats', await cats())
  await signOut(w)
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
