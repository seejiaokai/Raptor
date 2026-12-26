// sc-probe2 v1 (chat A278's helper, 5 Dec 26) - the second short run of the routes: the phone's page read, a 142 man's
// short row on 149's page and its "Edit on 142 →", a changed row at a pick, the phone's member-view switch.
import { mk, done, closeAll, signIn, users, pick, hit, vis, sleep, say, J, state, stStr, tick, find, blur, rowTap, openRow, lineBtn, badge, curPage, want, W, map, compact, noteNow, openBurger, closeBurger } from './sc-lib.mjs'
say('sc-probe2 v1')
for (const phone of [false, true]) {
  const D = phone ? 'P' : 'D'
  const s = await mk({ phone, state: W('lines') })
  try {
    await signIn(s, 'saber'); await users(s)
    if (phone) say('P accTop:', J(await s.page.evaluate(() => { const e = document.querySelector('#accTop'); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { w: r.width, h: r.height, rects: e.getClientRects().length, vis: c.visibility, op: c.opacity, disp: c.display, parent: e.parentElement?.className } })))
    say(D, '142 map:', compact(await map(s)))
    /* a 142 man's short row on 149's page */
    await pick(s, 149); await users(s)
    await find(s, 'Hunt'); await blur(s)
    const m = await map(s); say(D, '149 Hunt:', compact(m))
    const pid = await rowTap(s, 'Hunter', 'any')
    say(D, 'Hunter row', pid, J(await openRow(s)))
    if (await vis(s, '#accEdEditOn').count()) {
      const words = await vis(s, '#accEdEditOn').first().textContent()
      await tick(s, 'seat:Pilots')
      say(D, 'before Edit on (Pilots ticked, Hunt typed):', stStr(await state(s)))
      await hit(s, '#accEdEditOn', 1500); say(D, 'after', words, stStr(await state(s)))
    } else say(D, 'no Edit on')
    /* a changed row at a pick: Ranger found by search, his 149 line changed, not saved */
    await pick(s, 142); await users(s)
    await find(s, 'Rang'); await blur(s)
    await rowTap(s, 'Ranger', 'p')
    const b = vis(s, lineBtn(149, 'none')).first()
    if (await b.count()) await hit(s, b, 300)
    say(D, 'Ranger changed:', J((await openRow(s))?.unsaved), J((await openRow(s))?.lines))
    await pick(s, 149)
    say(D, 'after pick with Ranger changed:', stStr(await state(s)), 'note', await noteNow(s))
    if (phone) { await openBurger(s); say('P drawerRole:', await vis(s, '#drawerRole').count(), await vis(s, '#drawerRole').first().textContent().catch(() => null)); await closeBurger(s) }
  } finally { await done(s) }
}
await closeAll()
