// q-u02 - U02 on the phone: who reaches each squadron's Users page; signing out of an admin with work open, in as a
// member. Set-up: the base world. node scripts/handpass/n232/q/q-u02.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, go, tap, sleep, say, FACT, lay, layShort, close, closeAll, TMP, shot, folder, row, dump, pick, offered, openBurger, closeBurger, navPages, adminCats, curPage, typeFind, rowIn, press, barSq } from './q-lib.mjs'
say('q-u02 v1')
folder('U02')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
async function sqnOffer() {
  await openBurger(w)
  if (await p.locator('#drawerSqnBtn:visible').count() && !(await p.locator('#drawerSqnList:visible').count())) await tap(w, '#drawerSqnBtn', 500)
  const o = await offered(w)
  const pic = await shot(w, `U02-${w.user}-menu`)
  await closeBurger(w)
  return { o, pic }
}
try {
  for (const u of ['ad', 'ad2', 'us', 'ad9', 'us9', 'mako']) {
    await signIn(w, u)
    const m = await sqnOffer()
    const res = { offered: m.o }; const pics = [m.pic]
    for (const n of [142, 149, 150]) {
      const isOff = m.o.some(x => x.startsWith(String(n)))
      if (!isOff && m.o.length) { res[n] = 'not offered'; continue }
      if (!m.o.length && n !== { ad9: 149, us9: 149, mako: 150 }[u]) { res[n] = 'no squadron menu (one squadron only)'; continue }
      if (m.o.length) { const ok = await pick(w, n); if (!ok) { res[n] = 'pick failed'; continue } }
      const pages = await navPages(w)
      const hasAdmin = pages.some(x => x.startsWith('admin'))
      let cats = null, usersShown = null
      if (hasAdmin) {
        cats = await adminCats(w)
        if (cats.some(c => /^Users/.test(c))) {
          await users(w); const L = await lay(w)
          usersShown = layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) }).slice(0, 200)
        }
      }
      pics.push(await shot(w, `U02-${u}-${n}`))
      res[n] = { bar: await barSq(w), admin: hasAdmin, cats, users: usersShown }
      await p.evaluate(() => scrollTo(0, 0))
    }
    row('U02 ' + u, 'CHECK', res, pics)
    await signOut(w)
  }
  // an admin with work open signs out, a member signs in
  await signIn(w, 'ad9'); await users(w)
  await tap(w, rowIn('prowler', 'OTH'), 700)
  await tap(w, '#page-admin .acc-edit button[data-line="view"]', 400)
  await typeFind(w, 'hun')
  const before = layShort(await lay(w))
  const a = await shot(w, 'U02-kestrel-work-open')
  await signOut(w)
  await signIn(w, 'us9')
  const cp = await curPage(w)
  const pages = await navPages(w)
  const leftover = await p.evaluate(() => {
    const vis = e => e && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1
    return { top: vis(document.getElementById('accTop')), groups: [...document.querySelectorAll('.od-ghead, #accViewToggle, .acc-edit, [data-fold]')].filter(vis).length, find: document.getElementById('accFind')?.value ?? null }
  })
  let adminPage = null
  if (pages.some(x => x.startsWith('admin'))) { await go(w, 'admin'); adminPage = (await p.locator('#page-admin').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300) }
  const b = await shot(w, 'U02-osprey-after')
  row('U02 sign out of admin with work open, in as member', 'CHECK', { before, curPage: cp, pages, leftover, adminPage }, [a, b])
  await signOut(w)
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u02.json')
} finally { await close(w); await closeAll() }
