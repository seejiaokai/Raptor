// WB8 — the member-view switch (Saber) with 149 shown: Inputs, Quals, Balances -> 142 and clear; Logic and the week's search stay on 149 and keep (RECORD); and with his own 142 shown, nothing clears.
const L = await import('./fb-lib.mjs')
const P = await import('./fb-pages.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb8', 'fb-wb8 v1')
const offered = s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.page))
async function toggle(s, name) {
  if (s.phone) { await A.press(s, '#burger', null, 600); await A.press(s, '#drawerRole', name, 1200); if (await L.shown(s, '#drawerNav')) { await s.page.keyboard.press('Escape'); await sleep(300) } }
  else await A.press(s, '#roleBadge', name, 1200)
}
const state = async s => ({ page: await A.curPage(s), bar: await L.barNum(s), badge: await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent.replace(/\s+/g, ' ').trim() ?? null), pages: await offered(s) })
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  for (const shown of ['149', '142']) {
    const s = await mk(size, 'base')
    await A.signIn(s, 'ad')
    if (shown === '149') await L.pickVia(s, 149)
    for (const pg of ['inputs', 'quals', 'logic', 'balances', 'editsched', 'viewsched']) {
      const t = `${tag}-${shown}-${pg}`
      if (!(await A.menuOrder(s).then(o => o.includes(shown)).catch(() => true))) {}
      /* set the page's filter, remembering what was in place */
      if (pg === 'quals') { await A.go(s, 'quals'); await sleep(600); await A.typeIn(s, '#qFilter', 'Kestrel'); await sleep(400) }
      else await P.setFilter(s, pg, 'Kestrel')
      const setVal = pg === 'quals' ? await L.val(s, '#qFilter') : pg === 'balances' ? (await L.bal(s)).box : pg === 'logic' ? await L.val(s, '#lgSearch') : pg === 'inputs' ? await L.val(s, '#inFSearch') : await L.val(s, pg === 'editsched' ? '#searchE' : '#searchV')
      const filtersBtn = pg === 'inputs' ? await L.txt(s, '#inFiltersBtn') : null
      const p1 = await shot(s, `${t}-1-set`)
      const before = await state(s)
      await toggle(s, `${t}-2-switch`)
      const after = await state(s)
      const p3 = await shot(s, `${t}-3-after-switch`)
      /* read the same page where the member view still offers it; weeks' boxes are read where the person now stands */
      let read = null
      if (after.pages.includes(pg === 'balances' ? 'leavewar' : pg) || ['editsched', 'viewsched'].includes(pg) && after.pages.includes('viewsched')) {
        const target = pg === 'editsched' ? 'viewsched' : pg
        if (pg === 'balances') { read = await L.toBal(s) }
        else if (pg === 'quals') { await A.go(s, 'quals'); await sleep(600); read = { filter: await L.val(s, '#qFilter') } }
        else if (pg === 'viewsched' && after.page === 'viewsched') read = { v: await L.val(s, '#searchV'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length) }
        else if (pg === 'editsched') { await A.go(s, 'viewsched'); await sleep(900); read = { v: await L.val(s, '#searchV'), hl: await s.page.evaluate(() => document.querySelectorAll('.puck.hl').length), note: 'edit page not in member view; View-only box read' } }
        else read = await P.readFilter(s, pg)
      }
      row(`${t} WB8: filter set ("${setVal}"${filtersBtn ? ', Filters btn ' + filtersBtn : ''}), switch to member view`, 'RECORD', { before, after, readInMemberView: read }, [p1, p3])
      /* back to the admin view */
      await toggle(s, `${t}-4-back-admin`)
      const back = await state(s)
      row(`${t} WB8: back to the admin view`, 'RECORD', { back })
      if (back.badge && /View only/.test(back.badge)) await toggle(s, null)
    }
    await A.signOut(s)
  }
}
await A.finish()
