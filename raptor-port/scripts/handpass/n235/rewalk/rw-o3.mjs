// rw-o3 v1 - U6 re-walk, step 3, Opus 3: on his iPhone (WebKit 402x874 x3, touch; walker P's library), a bell line tapped
// that lands on Admin -> Users (a held jump and a ring), then Admin's first screen, then Users again within 6 seconds:
// the landing must not be taken again (the place decides: "People" lit at the page's top, no ring, the page not moved).
// The bell line is one the world already holds for Saber (master admin) on jump142 — the first that lands on Users on a
// group other than People (Outgoing, Incoming or "From other squadrons"), read from the bell itself. Two roads to Admin's
// first screen: (a) the menu's Admin entry, no scroll; (b) the page brought to its top by the browser's own scroll, then
// "< Users". P_DIST/P_BUNDLE/P_OUT/P_LOG set by the runner; RW_TAG names the build.
import { open, signIn, go, users, lit, map, compact, shot, say, J, closeAll, done, settle, sleep, tapAt, bringAndTap, rowSel, noteNow, toTop, row, dump, vis, curPage, mark, openBurger, boxOf } from '../p/p-lib.mjs'
say('rw-o3 v2')
const TAG = process.env.RW_TAG || 'O3'
const Y = P => P.evaluate(() => Math.round(scrollY))
const ringOf = P => P.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-ring')].find(e => e.getBoundingClientRect().height > 1); return r ? { name: r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(r.getBoundingClientRect().top) } : null })
/* v2: jump142's bell is empty for Saber ("Nothing new") — the line is made by presses, walker P's p-s7 "block" recipe:
   world `world`, Saber (master admin) opens Kestrel's row in 149's fold and gives him Plan of 142, Save; then Hunter
   (142's admin) signs in and his bell holds "Given Plan of 142", which lands on Kestrel under "From other squadrons" */
const dtapOf = P => async (sel, ms = 600) => { const l = P.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.tap({ timeout: 8000 }); await sleep(ms) }
for (const road of ['menu', 'back']) {
  const s = await open('world'); const P = s.page; const dtap = dtapOf(P)
  try {
    await signIn(s, 'ad'); await go(s, 'admin'); await users(s)
    const f = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); b?.setAttribute('data-pwf', '149'); return b?.getAttribute('aria-expanded') })
    if (f !== 'true') await dtap('[data-pwf="149"]', 600)
    await bringAndTap(s, await rowSel(s, 'Kestrel', '[data-testid="acc-folds"]'), null, 700)
    await bringAndTap(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="plan"]', null, 400)
    const sv = await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'); await bringAndTap(s, sv, null, 900)
    const staged = await noteNow(s); say('staged', staged)
    await tapAt(s, '#burger', null, 700); if (await boxOf(s, '#drawerLogout')) await tapAt(s, '#drawerLogout', null, 900); else await dtap('#drawerLogout'); await P.waitForSelector('#luser:visible', { timeout: 15000 })
    await signIn(s, 'ad2')
    await tapAt(s, '.bellbtn, #notifyBell', `${TAG}-${road}-1-bell`, 700)
    const lines = await P.evaluate(() => [...document.querySelectorAll('.bl-line')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 90)))
    say('bell lines', J(lines))
    let landed = null, picked = null
    for (const re of ['Cinch', 'Basher', 'Kestrel']) {
      const sel = await mark(s, '.bl-line', re, 'o3')
      if (!sel) continue
      picked = await P.evaluate(() => document.querySelector('[data-pw="o3"]').textContent.replace(/\s+/g, ' ').trim().slice(0, 90))
      const t0 = Date.now()
      await tapAt(s, sel, `${TAG}-${road}-2-land`, 900); await settle(s); await sleep(300)
      landed = { t0, page: await curPage(s), lit: (await lit(s)).join('+'), ring: await ringOf(P), y: await Y(P) }
      break
    }
    if (!landed || landed.page !== 'admin' || landed.lit === 'people') { row(`${TAG} ${road}`, 'NOT REACHED', { lines, picked, landed, why: 'no bell line landing on Users away from People' }); await done(s); continue }
    // Admin's first screen
    if (road === 'menu') { await openBurger(s); await tapAt(s, '#drawerNav a[data-page="admin"]', `${TAG}-${road}-3-menu-admin`, 700) }
    else { await toTop(s); await tapAt(s, '.adm-back', `${TAG}-${road}-3-back`, 500) }
    const first = { jumps: await P.evaluate(() => document.querySelectorAll('.od-jumps > button.od-jump').length), entries: await P.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).length), ms: Date.now() - landed.t0 }
    // Users again, at once
    const sel = await P.evaluate(() => { const c = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => b.getBoundingClientRect().width > 1 && /^\s*Users/.test(b.textContent)); if (!c) return null; c.setAttribute('data-pwalk', 'U'); return '#page-admin button.adm-cat[data-pwalk="U"]' })
    const tAgain = Date.now() - landed.t0
    await tapAt(s, sel, `${TAG}-${road}-4-users-again`, 400)
    await settle(s); await sleep(400)
    const again = { ms: tAgain, lit: (await lit(s)).join('+'), ring: await ringOf(P), y: await Y(P), map: compact(await map(s)).slice(0, 160) }
    await sleep(600)
    const later = { lit: (await lit(s)).join('+'), y: await Y(P) }
    await shot(s, `${TAG}-${road}-5-settled`)
    const ok = tAgain < 6000 && again.lit === 'people' && again.y === 0 && later.lit === 'people'
    row(`${TAG} ${road}`, ok ? 'PASS' : 'FAIL', { picked, landed, first, again, later }, [`${TAG}-${road}-2-land-tap.png`, `${TAG}-${road}-2-land.png`, `${TAG}-${road}-4-users-again-tap.png`, `${TAG}-${road}-4-users-again.png`, `${TAG}-${road}-5-settled.png`])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(`${TAG} ${road}`, 'NOT REACHED', String(e).slice(0, 200)); await shot(s, `${TAG}-${road}-error`).catch(() => {}) }
  say('errs', J(s.errs)); row(`${TAG} ${road} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
  await done(s)
}
dump(`rw-${TAG}.json`); await closeAll()
