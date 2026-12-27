// e-j32d v1 - walker E: a lead from J32 (d) - Admin opened on the phone's first screen at 820 wide, the window then drawn
// to 1024: the desktop draws Users, but no jump was lit and the root had no stopping pad. Reproduced on jump142 (Hunter)
// and, beside it, the same page reached at 1024 by the Users entry (the control). For each: the lit jump, the pad and the
// band; "People" pressed from the foot (its heading against bar + band + 8); one space typed into the stuck search
// mid-list (the page must not move); Tab from the search onto Filter and "+ Add a person".
import { open, signIn, users, adminCat, go, jumps, jstr, lit, line, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, sleep, pressAt, boxOf, row, dump } from './e-lib.mjs'
say('e-j32d v1')
const out = []
for (const road of ['first-screen-then-1024', 'entry-at-1024']) {
  const s = await open('jump142', { w: road === 'entry-at-1024' ? 1024 : 820, h: 730 }); const P = s.page
  await signIn(s, 'ad2')
  if (road === 'first-screen-then-1024') {
    await go(s, 'admin'); await sleep(500)
    const at820 = await P.evaluate(() => ({ iw: innerWidth, cats: [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).length, row: [...document.querySelectorAll('.od-jumps > button.od-jump')].filter(b => b.getBoundingClientRect().width > 1).length }))
    const cdp = await s.ctx.newCDPSession(P); const { windowId } = await cdp.send('Browser.getWindowForTarget')
    await cdp.send('Browser.setWindowBounds', { windowId, bounds: { width: 1024, height: 730 } }); await sleep(800); await settle(s)
    out.push({ road, at820 })
  } else { await users(s); out.push({ road }) }
  const r = out.at(-1)
  r.state = await P.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { iw: innerWidth, usersShown: (document.getElementById('accPeopleHead')?.getBoundingClientRect().height || 0) > 0, spt: cs.scrollPaddingTop, band: cs.getPropertyValue('--pin-band').trim() || '(none)' } })
  r.jumps = jstr(await jumps(s))
  await shot(s, `J32d-${road}-0`)
  await toFoot(s); await pressAt(s, '#page-admin .adm-jumps [data-jump="people"]', 0); await settle(s); await sleep(200)
  const L = await line(s); const bar = await P.evaluate(() => Math.round(document.querySelector('.topbar, header').getBoundingClientRect().bottom * 10) / 10)
  const tr = await P.evaluate(() => { const t = document.getElementById('accTop').getBoundingClientRect(); return Math.round(t.bottom * 10) / 10 })
  r.people = { head: L.heads.people?.top, line: L.line, barFoot: bar, topRowFoot: tr, lit: (await lit(s)).join('+') }
  await shot(s, `J32d-${road}-1-people`)
  await sleep(1500); await toTop(s); await toY(s, 1500)
  const y0 = await P.evaluate(() => Math.round(scrollY)); await pressAt(s, '#accFind', 250); await P.keyboard.type(' '); await sleep(500); await settle(s)
  const y1 = await P.evaluate(() => Math.round(scrollY))
  const tabs = []; for (let i = 0; i < 2; i++) { await P.keyboard.press('Tab'); await sleep(250); await settle(s); tabs.push(await P.evaluate(() => (document.activeElement?.id || '') + '@' + Math.round(scrollY))) }
  r.search = { y0, afterSpace: y1, tabs }
  await shot(s, `J32d-${road}-2-search-space`)
  say('J32d', J(r))
  await done(s)
}
const bad = out.filter(r => r.search.afterSpace !== r.search.y0 || r.search.tabs.some(t => !t.endsWith('@' + r.search.y0)) || Math.abs((r.people.head ?? 0) - (r.people.topRowFoot + 8)) > 2)
row('J32 (d) Admin first screen at 820, then 1024', bad.length ? 'FAIL' : 'PASS', out, out.flatMap(r => [`J32d-${r.road}-0.png`, `J32d-${r.road}-1-people.png`, `J32d-${r.road}-2-search-space.png`]))
dump('j32d.json'); await closeAll()
