// c299-c-a v1 (Walker C) — C42 (who never sees Display), C43 (View is not the bell), C44 (the member view). --size d|p
import { L, mk, IS_P, SIZE, topbar, adminList, adminText, saberSetup, rowsBrief } from './c299-c-setup.mjs'
L.lot('a-' + SIZE, 'v1')
const { s } = await mk()
const tag = IS_P ? 'P' : 'D'
const drawerOn = () => s.page.evaluate(() => { const a = document.getElementById('drawerRole'); if (!a) return false; const r = a.getBoundingClientRect(); return r.width > 1 && r.left >= 0 && r.right <= innerWidth })
const closeDrawer = async () => { if (IS_P && await drawerOn()) { await s.page.keyboard.press('Escape'); await L.sleep(500) } }
const toggle = async name => { if (IS_P) { await closeDrawer(); await L.press(s, '#burger', null, 600); await L.press(s, '#drawerRole', name, 900); await L.sleep(500); await closeDrawer() } else await L.press(s, '#roleBadge', name, 900) }
const hasAdmin = tb => [...tb.names, ...tb.drawerNames].includes('Admin')

/* ---- C42 */
for (const u of ['us', 'us9', 'ad9']) {
  await L.as(s, u)
  const tb = await topbar(s)
  await L.shot(s, `c42-${u}-home`)
  if (IS_P) { await L.press(s, '#burger', `c42-${u}-menu`, 600); L.row(`C42 ${tag} ${u} menu`, 'RECORD', { drawer: await topbar(s) }); await s.page.keyboard.press('Escape'); await L.sleep(300) }
  await L.go(s, 'admin')
  const cur = await L.curPage(s)
  let cats = [], txt = null
  if (cur === 'admin') { cats = await adminList(s); txt = await adminText(s); await L.shot(s, `c42-${u}-admin`) }
  const hasDisplay = cats.some(c => /^Display/.test(c))
  if (u === 'ad9') L.row(`C42 ${tag} ${u}`, cur === 'admin' && !hasDisplay && /Data/.test(cats[cats.length - 1] || '') ? 'PASS' : 'FAIL', { names: tb.names, drawer: tb.drawerNames, badge: tb.badge, cur, cats }, [])
  else L.row(`C42 ${tag} ${u}`, !hasDisplay ? 'PASS' : 'FAIL', { names: tb.names, drawer: tb.drawerNames, badge: tb.badge, adminLink: tb.adminLink, cur, cats, adminText: txt }, [])
}

/* ---- set-ups for C43/C44 */
await saberSetup(s, { n150: true, hunter149: true, hunter150: 'view' })
await L.shot(s, 'setup-done')

/* ---- C43: Hunter, View of 150 */
await L.as(s, 'ad2')
await L.display(s)
await L.shot(s, 'c43-hunter-display')
const r1 = await rowsBrief(s)
L.row(`C43 ${tag} Hunter Display rows`, r1.length === 2 && r1[0].startsWith('142') && r1[1].startsWith('149') ? 'PASS' : 'FAIL', { rows: r1, menu: await L.menuOrder(s) })
const sel0 = await L.dspRows(s)
const pk = await L.pick(s, 150)
await L.shot(s, 'c43-picked-150')
const w150 = await L.where(s); const tb150 = await topbar(s)
L.say('  after pick 150', w150, tb150)
await L.go(s, 'admin')
const cur150 = await L.curPage(s); const list150 = cur150 === 'admin' ? await adminList(s) : []
await L.shot(s, 'c43-150-admin-try')
L.row(`C43 ${tag} on 150 (View): admin route`, cur150 === 'admin' && list150.some(c => /^Display/.test(c)) ? 'FAIL' : 'RECORD', { pickedOk: pk, where: w150, names: tb150.names, drawer: tb150.drawerNames, curAfterTry: cur150, adminCats: list150, adminText: cur150 === 'admin' ? await adminText(s) : null })
await L.pick(s, 142)
await L.display(s)
await L.shot(s, 'c43-back-home-display')
const r2 = await L.dspRows(s)
L.row(`C43 ${tag} back home: colours as they were`, JSON.stringify(r2.map(r => [r.num, r.box, r.swatch])) === JSON.stringify(sel0.map(r => [r.num, r.box, r.swatch])) ? 'PASS' : 'FAIL', { before: sel0.map(r => [r.num, r.box]), after: r2.map(r => [r.num, r.box]) })

/* ---- C44: the member view */
for (const u of ['ad', 'ad2']) {
  await L.as(s, u)
  await L.display(s)
  await L.dspOpen(s, 149)
  await L.dspSet(s, 'hue', 120)
  await L.dspSave(s, `c44-${u}-saved`)
  const saved = (await L.dspRows(s)).find(r => r.num === '149')
  await L.bellOpen(s); const bAdmin = await L.bellRead(s); await L.bellClose(s)
  const badge0 = (await topbar(s)).badge
  await toggle(`c44-${u}-badge`)
  const tbm = await topbar(s); const wm = await L.where(s)
  await L.shot(s, `c44-${u}-memberview`)
  const adminShown = hasAdmin(tbm)
  await L.go(s, 'admin'); const curm = await L.curPage(s)
  await L.shot(s, `c44-${u}-memberview-admin-try`)
  await L.bellOpen(s, `c44-${u}-memberbell`); const bMem = await L.bellRead(s); await L.bellClose(s)
  L.row(`C44 ${tag} ${u} member view: Display not reachable`, curm !== 'admin' && !adminShown ? 'PASS' : 'FAIL', { badgeBefore: badge0, badgeAfter: tbm.badge, names: tbm.names, drawer: tbm.drawerNames, adminLink: adminShown, curAfterGoAdmin: curm, where: wm })
  L.row(`C44 ${tag} ${u} his colours on his bell in member view`, 'RECORD', { savedRow: saved && [saved.box, saved.boxText], showAdmin: bAdmin && bAdmin.show.map(x => [x.t, x.on, x.color]), showMember: bMem && bMem.show.map(x => [x.t, x.on, x.color]), memberLines: bMem && bMem.lines.slice(0, 3).map(l => [l.words.slice(0, 40), l.num && l.num.color]), memberBellNull: bMem === null })
  /* back to the admin view */
  await toggle(null)
  /* slide open, switch to the member view and back (card 125 open) */
  await L.go(s, 'admin'); await L.display(s); await L.dspOpen(s, 149); await L.dspSet(s, 'light', (await L.dspState(s)).light.min + 3, `c44-${u}-slid`)
  const st0 = await L.dspState(s); const rowsSlid = await L.dspRows(s)
  await toggle(`c44-${u}-badge-slid`)
  const wmid = await L.where(s); await L.shot(s, `c44-${u}-slid-membermid`)
  await toggle(`c44-${u}-badge-back`)
  const wback = await L.where(s)
  await L.go(s, 'admin'); await L.display(s)
  const rowsBack = await L.dspRows(s); const stBack = await L.dspState(s)
  await L.shot(s, `c44-${u}-slid-back-display`)
  L.row(`C44 ${tag} ${u} slide open, member view and back (card 125 open)`, 'RECORD', { slidState: st0, slidRow149: rowsSlid.find(r => r.num === '149').box, whereMid: wmid, whereBack: wback, afterReturnState: stBack, row149After: rowsBack.find(r => r.num === '149').box, savedWas: saved.box })
}
await L.finish()
