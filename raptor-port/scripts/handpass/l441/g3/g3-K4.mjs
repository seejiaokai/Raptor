// g3-K4 v1 - F4 (a member signing in after an admin left the app on an admin page) (PHONE=1 for the phone)
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, curPage, J, vis, hit, row, pf, press, noteNow, openBurger, closeBurger } from './g3-lib.mjs'
import { P, PHONE } from './g3-h.mjs'
say('g3-K4 v1 ' + P)
const s = await mk({ phone: PHONE })
const pagesNow = async () => { if (PHONE) await openBurger(s); const r = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page], #drawerNav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page)); if (PHONE) await closeBurger(s); return r }
// an admin leaves the app standing on Edit Schedule (and then on Admin); a member signs in in the same tab
for (const left of ['editsched', 'admin']) {
  await signIn(s, 'ad2'); await go(s, left); await sleep(1000)
  say('admin on', await curPage(s))
  await signOut(s)
  await signIn(s, 'us'); await sleep(900)
  const cp = await curPage(s), pg = await pagesNow()
  const editVisible = await s.page.evaluate(() => !!([...document.querySelectorAll('#page-editsched, #page-admin')].find(e => e.getBoundingClientRect().height > 1)))
  say(`after member sign-in (admin left on ${left}): page ${cp}; offered ${J(pg)}; an admin page drawn ${editVisible}`)
  await shot(s, `${P}-F4-after-${left}`)
  row(`${P} F4 member after admin left on ${left}`, pf(!['editsched', 'admin'].includes(cp) && !editVisible && !pg.includes('editsched') && !pg.includes('admin')), `page ${cp}; offered ${J(pg)}; admin page drawn ${editVisible}`, [`${P}-F4-after-${left}.png`])
  // Back
  await s.page.goBack().catch(() => {}); await sleep(600)
  const url = await s.page.evaluate(() => location.href.slice(0, 40))
  say('  after Back: url', url)
  if (!url.startsWith('http')) { await s.page.goto(process.env.SC_ORIGIN); await sleep(1000); s.who = null }
  else await signOut(s)
}
await done(s); await closeAll()
