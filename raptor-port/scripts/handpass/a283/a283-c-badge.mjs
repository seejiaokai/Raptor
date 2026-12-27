// a283-c-badge v1 (walker C, chat A283, 5 Dec 26) — Group 4 of the combined list: W29–W32, the name badge and the ☰
// menu on each squadron (his D2628 C7, D2655 D10; the plan §19.7 V27; the step-0 read's F12). Scenarios F-S34–F-S38 and
// A-S32–A-S36. World: walker C's (a283-c-world.mjs — 150 made, Hunter Plan 149 / View 150, Ranger View 149 / 150,
// Kestrel View 142 and Plan 150 as 150's first admin, Hunter's Scheduler tick), laid into each fresh profile.
//   cd raptor-port && node scripts/handpass/a283/a283-c-badge.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c [--only W29,W30,W31,W32]
import { readFileSync } from 'node:fs'
import * as L from './a283-c-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('badge', 'a283-c-badge v1')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/215878684019/scratchpad/walk-c/world.json', 'utf8'))
const BAR = '.topbar, header'

/* what one person sees on the squadron in view: the bar's badge (desktop) and, where the ☰ is drawn, its Account block */
async function look(s, tag) {
  const out = { inView: await L.inView(s), badge: await L.badgeRead(s), barPages: s.phone ? null : await L.barPages(s) }
  out.pic = s.phone ? null : await L.shot(s, tag + '-bar', BAR)
  if (await L.shown(s, '#burger')) {
    await L.menuOpen(s, tag + '-menu')
    out.acct = await L.acctRead(s)
    out.menuPic = await L.shot(s, tag + '-menu-acct', '#drawer .drawer-panel')
    await L.menuClose(s)
  }
  return out
}
const roleOf = t => t?.badge?.shown ? t.badge.words : (t?.acct?.line || '').replace(/^Signed in as\s*/, '')
const agree = t => !t.badge?.shown || !t.acct || t.badge.words === (t.acct.line || '').replace(/^Signed in as\s*/, '')

/* ============================== W29 — every squadron, bar and ☰ agree (F-S35, A-S33, A-S34) */
if (L.want('W29')) {
  const EXP = {
    ad2: { '142': 'Hunter · Admin', '149': 'Hunter · Admin', '150': 'Hunter · View only' },
    us: { '142': 'Ranger · Member', '149': 'Ranger · View only', '150': 'Ranger · View only' },
    ad: { '142': 'Saber · Admin', '149': 'Saber · Admin', '150': 'Saber · Admin' },
    ad9: { '142': 'Kestrel · View only', '149': 'Kestrel · Admin', '150': 'Kestrel · Admin' },
  }
  const runs = [['ad2', L.DESK], ['ad2', L.PHONE], ['us', L.PHONE], ['us', L.DESK], ['ad', L.DESK], ['ad9', L.DESK]]
  for (const [u, size] of runs) {
    const p = await L.profile({ size, state: WORLD }); const s = await L.win(p)
    await L.signIn(s, u)
    const tag = `W29-${u}-${size.touch ? 'p' : 'd'}`
    const order = u === 'ad9' ? ['149', '142', '150'] : ['142', '149', '150']
    const seen = {}
    for (const n of order) {
      const picked = await L.pickAny(s, n)
      const t = await look(s, `${tag}-${n}`)
      seen[n] = { picked, inView: t.inView, role: roleOf(t), badgeTag: t.badge?.tag, focusable: t.badge?.focusable, switch: t.acct ? t.acct.switchBtn : undefined, acct: t.acct?.line, agree: agree(t), pages: t.barPages || t.acct?.pages }
      const ok = t.inView === n && roleOf(t) === EXP[u][n] && agree(t) && (!/View only/.test(EXP[u][n]) || (t.badge?.shown ? t.badge.tag === 'SPAN' : true) && (!t.acct || !t.acct.switchBtn))
      check(`W29 ${u} (${size.touch ? 'phone' : 'desktop'}) on ${n}: reads "${EXP[u][n]}"; the bar and the ☰ line agree; where it reads View only no switch`, ok, seen[n], [t.pic, t.menuPic].filter(Boolean))
    }
    /* A-S33: close and reopen the menu after a pick, back to the first squadron — no leftover role */
    if (size.touch) {
      await L.pickAny(s, order[0]); const t1 = await look(s, `${tag}-back-${order[0]}`)
      check(`W29 ${u} (phone) back on ${order[0]}: the ☰ line follows the pick back (no word left from the squadron just left)`, roleOf(t1) === EXP[u][order[0]], { role: roleOf(t1), acct: t1.acct }, [t1.menuPic])
    }
    /* A-S34: a member's home after a reload */
    if (u === 'us') {
      await L.pickAny(s, '142'); await L.gotoApp(s); if (await L.shown(s, '#luser')) await L.signIn(s, 'us')
      const t2 = await look(s, `${tag}-reload`)
      check(`W29 Ranger (${size.touch ? 'phone' : 'desktop'}) after a reload: home 142 reads "Ranger · Member", no switch`, roleOf(t2) === 'Ranger · Member' && (!t2.acct || !t2.acct.switchBtn), { inView: t2.inView, role: roleOf(t2), acct: t2.acct }, [t2.pic, t2.menuPic].filter(Boolean))
    }
    await p.ctx.close()
  }
}

/* ============================== W30 — plain words, not a button: click, double-click, Tab, hover (F-S36, A-S32, A-S34) */
if (L.want('W30')) {
  const p = await L.profile({ state: WORLD }); const s = await L.win(p)
  await L.signIn(s, 'ad2')
  await L.pick(s, '150')
  const b0 = await L.badgeRead(s), w0 = await L.where(s), pg0 = await L.barPages(s)
  /* a click, then a double-click on its own box */
  await L.press(s, '#roleBadge', 'W30-150-badge-click', 700)
  const b1 = await L.badgeRead(s), w1 = await L.where(s)
  const bx = b1.box; await s.page.mouse.dblclick(bx.x + bx.w / 2, bx.y + bx.h / 2); await sleep(700)
  const pd = await L.shot(s, 'W30-150-badge-dblclick', BAR)
  const b2 = await L.badgeRead(s), w2 = await L.where(s), pg2 = await L.barPages(s)
  check('W30 Hunter on 150: a click and a double-click on "Hunter · View only" change nothing — the words, the page, the pages offered, no window', b0.words === 'Hunter · View only' && b1.words === b0.words && b2.words === b0.words && J(w1) === J(w0) && J(w2) === J(w0) && J(pg2) === J(pg0), { b0: b0.words, b1: b1.words, b2: b2.words, w0, w2, pg0, pg2 }, ['W30-150-badge-click-0.png', 'W30-150-badge-click.png', pd])
  /* hover: no pointer hand; the hover words (its title) recorded */
  await s.page.mouse.move(bx.x + bx.w / 2, bx.y + bx.h / 2); await sleep(900)
  const hv = await s.page.evaluate(() => { const b = document.getElementById('roleBadge'); const c = getComputedStyle(b); return { cursor: c.cursor, bg: c.backgroundColor, border: c.borderTopColor, color: c.color, title: b.title } })
  const ph = await L.shot(s, 'W30-150-badge-hover', BAR)
  check('W30 Hunter on 150: hovering shows no pointer hand and the badge does not light as a button would (no edge, no fill)', hv.cursor !== 'pointer' && /rgba\(0, 0, 0, 0\)|transparent/.test(hv.bg), hv, [ph])
  row('W30 RECORD: the badge\'s hover words on 150 (its title, a browser tooltip)', 'RECORD', { title: hv.title }, [ph])
  /* the Tab key walks the top bar from its first control: never stands on the badge */
  await s.page.mouse.move(2, 600); await s.page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0) })
  await sleep(200)
  const stops = []
  for (let i = 0; i < 40; i++) { await s.page.keyboard.press('Tab'); await sleep(60); const a = await s.page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); return { id: e.id || null, tag: e.tagName, words: (e.textContent || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 30), top: Math.round(r.top) } }); stops.push(a); if (a && a.top > 70) break }
  const pt = await L.shot(s, 'W30-150-tab-walk', BAR)
  const onBadge = stops.some(x => x && x.id === 'roleBadge'), barStops = stops.filter(x => x && x.top < 70)
  check('W30 Hunter on 150: the Tab key walks the top bar\'s controls and never stops on the badge', !onBadge && barStops.length >= 4, { onBadge, stops: stops.map(x => x && `${x.id || x.tag}:${x.words}`) }, [pt])
  await s.page.evaluate(() => document.activeElement?.blur())
  /* 149 (Plan) and 142 (home): the badge is a button and switches, and switches back */
  for (const n of ['149', '142']) {
    await L.pick(s, n)
    const a = await L.badgeRead(s)
    await L.press(s, '#roleBadge', `W30-${n}-badge-click`, 800)
    const m = await L.badgeRead(s), mp = await L.barPages(s)
    await L.press(s, '#roleBadge', `W30-${n}-badge-click-back`, 800)
    const z = await L.badgeRead(s), zp = await L.barPages(s)
    check(`W30 Hunter on ${n}: "Hunter · Admin" is a button; a press switches it (member view), a second press brings the admin view back with Edit Schedule`, a.tag === 'BUTTON' && a.words === 'Hunter · Admin' && m.words !== a.words && z.words === 'Hunter · Admin' && zp.includes('editsched'), { a: a.words, member: m.words, memberPages: mp, back: z.words, backPages: zp }, [`W30-${n}-badge-click.png`, `W30-${n}-badge-click-back.png`])
  }
  /* the disproof: a click on 150 earlier must not have left 142 in another view */
  await L.pick(s, '150'); await L.press(s, '#roleBadge', null, 500); await L.pick(s, '142')
  const h = await L.badgeRead(s), hp = await L.barPages(s); const pz = await L.shot(s, 'W30-142-after-150-press', BAR)
  check('W30 after pressing the badge on 150 then picking 142: "Hunter · Admin" with Edit Schedule (no page vanished)', h.words === 'Hunter · Admin' && hp.includes('editsched'), { h: h.words, hp }, [pz])
  /* A-S34: a member's View-only badge pressed */
  await L.as(s, 'us'); await L.pick(s, '149'); const r0 = await L.badgeRead(s), rw0 = await L.where(s)
  await L.press(s, '#roleBadge', 'W30-ranger-149-badge-click', 700); const r1 = await L.badgeRead(s), rw1 = await L.where(s)
  check('W30 Ranger on 149: "Ranger · View only" is plain words; a press changes nothing', r0.words === 'Ranger · View only' && r0.tag === 'SPAN' && r1.words === r0.words && J(rw1) === J(rw0), { r0: r0.words, tag: r0.tag, r1: r1.words }, ['W30-ranger-149-badge-click.png'])
  await p.ctx.close()
}

/* ============================== W31 — RECORD "Back to the admin view" away from home (F-S34, A-S35) */
if (L.want('W31')) {
  for (const size of [L.DESK, L.PHONE]) {
    const tg = size.touch ? 'p' : 'd'
    const p = await L.profile({ size, state: WORLD }); const s = await L.win(p)
    await L.signIn(s, 'ad2')
    /* F-S34: member view on 142 first */
    if (size.touch) { await L.menuOpen(s); await L.press(s, '#drawerRole', `W31${tg}-142-switch-member`, 800) } else await L.press(s, '#roleBadge', `W31${tg}-142-switch-member`, 800)
    const t142 = await look(s, `W31${tg}-142-member`)
    await L.pickAny(s, '150'); const t150 = await look(s, `W31${tg}-150-after-member`)
    check(`W31 (${tg}) F-S34: on 150 after the member view on 142 — "Hunter · View only", no switch line`, roleOf(t150) === 'Hunter · View only' && (!t150.acct || !t150.acct.switchBtn) && (!t150.badge?.shown || t150.badge.tag === 'SPAN'), { t142: { role: roleOf(t142), acct: t142.acct }, t150: { role: roleOf(t150), acct: t150.acct, pages: t150.barPages || t150.acct?.pages } }, [t150.pic, t150.menuPic].filter(Boolean))
    row(`W31 (${tg}) RECORD (F12): is "Back to the admin view" offered on 150? The ☰ buttons and the badge`, 'RECORD', { badge: t150.badge?.shown ? [t150.badge.words, t150.badge.tag, t150.badge.title] : null, menuButtons: t150.acct?.buttons, switchBtn: t150.acct?.switchBtn ?? null }, [t150.pic, t150.menuPic].filter(Boolean))
    await L.pickAny(s, '142'); const tb = await look(s, `W31${tg}-142-back`)
    const offered = size.touch ? tb.acct?.switchBtn : tb.badge?.title
    if (size.touch) { await L.menuOpen(s); await L.press(s, '#drawerRole', `W31${tg}-142-back-to-admin`, 800) } else await L.press(s, '#roleBadge', `W31${tg}-142-back-to-admin`, 800)
    const ta = await look(s, `W31${tg}-142-admin-again`)
    const hasEdit = (ta.barPages || ta.acct?.pages || []).includes('editsched')
    check(`W31 (${tg}) F-S34: back on 142 he is where he left — the member view — "Back to the admin view" offered, and it works (Admin, Edit Schedule back)`, /Member/.test(roleOf(tb)) && offered === 'Back to the admin view' && roleOf(ta) === 'Hunter · Admin' && hasEdit, { back: roleOf(tb), offered, after: roleOf(ta), pages: ta.barPages || ta.acct?.pages }, [tb.pic, tb.menuPic, ta.pic, ta.menuPic].filter(Boolean))
    /* A-S35: on 149 (Plan) switch to the member view, then 150, then home */
    await L.pickAny(s, '149')
    if (size.touch) { await L.menuOpen(s); await L.press(s, '#drawerRole', `W31${tg}-149-switch-member`, 800) } else await L.press(s, '#roleBadge', `W31${tg}-149-switch-member`, 800)
    const u149 = await look(s, `W31${tg}-149-member`)
    row(`W31 (${tg}) RECORD (A-S35 / the brief's reading): Hunter on 149 (Plan) in the member view — the words, and the switch kept`, 'RECORD', { role: roleOf(u149), badgeTag: u149.badge?.tag, badgeTitle: u149.badge?.title, acct: u149.acct, pages: u149.barPages || u149.acct?.pages }, [u149.pic, u149.menuPic].filter(Boolean))
    await L.pickAny(s, '150'); const u150 = await look(s, `W31${tg}-150-from-149-member`)
    const pages150 = u150.barPages || u150.acct?.pages || []
    check(`W31 (${tg}) A-S35: 150 stays View only — its View-only Sched and Help alone, no switch`, roleOf(u150) === 'Hunter · View only' && pages150.length > 0 && pages150.every(x => ['viewsched', 'help'].includes(x)) && (!u150.acct || !u150.acct.switchBtn), { role: roleOf(u150), pages150, acct: u150.acct }, [u150.pic, u150.menuPic].filter(Boolean))
    row(`W31 (${tg}) RECORD (A-S35): what 150 says about "Back to the admin view" while away from home`, 'RECORD', { badge: u150.badge?.shown ? [u150.badge.words, u150.badge.tag, u150.badge.title] : null, menuButtons: u150.acct?.buttons }, [u150.pic, u150.menuPic].filter(Boolean))
    await L.pickAny(s, '142'); const h1 = await look(s, `W31${tg}-142-home-from-150`)
    let restored = h1
    if (!/Admin/.test(roleOf(h1))) { if (size.touch) { await L.menuOpen(s); await L.press(s, '#drawerRole', `W31${tg}-142-restore`, 800) } else await L.press(s, '#roleBadge', `W31${tg}-142-restore`, 800); restored = await look(s, `W31${tg}-142-restored`) }
    check(`W31 (${tg}) A-S35: home again, the admin view comes back through the offered control`, roleOf(restored) === 'Hunter · Admin' && (restored.barPages || restored.acct?.pages || []).includes('editsched'), { home: roleOf(h1), restored: roleOf(restored), homeAcct: h1.acct }, [h1.pic, h1.menuPic, restored.pic, restored.menuPic].filter(Boolean))
    await p.ctx.close()
  }
}

/* ============================== W32 — the right changes while he looks; reload and a new sign-in on 150 (F-S37, A-S36, F-S38) */
if (L.want('W32')) {
  const p = await L.profile({ state: WORLD }); const h = await L.win(p)
  await L.signIn(h, 'ad2'); await L.pick(h, '149')
  const a0 = await look(h, 'W32-hunter-149-plan')
  check('W32 F-S37: Hunter on 149 (Plan) reads "Hunter · Admin" first', roleOf(a0) === 'Hunter · Admin', { role: roleOf(a0) }, [a0.pic])
  /* Kestrel (149's own admin) changes Hunter's access to View — in a second window of the same profile */
  const k = await L.win(p); await L.signIn(k, 'ad9')
  const kn = await L.setAccess(k, 'Hunter', '149', 'view', 'W32-kestrel-sets-view')
  say('  Kestrel set Hunter 149 → view', J(kn))
  /* Hunter's window reloads (a tab reads the store only when it opens — walk-scripts.md §3) */
  await L.gotoApp(h); if (await L.shown(h, '#luser')) await L.signIn(h, 'ad2')
  if (await L.inView(h) !== '149') await L.pick(h, '149')
  const a1 = await look(h, 'W32-hunter-149-after-view')
  check('W32 F-S37 / A-S36: after his access to 149 became View — on 149 "Hunter · View only", plain words, no switch', roleOf(a1) === 'Hunter · View only' && a1.badge?.tag === 'SPAN', { kn, inView: a1.inView, role: roleOf(a1), tag: a1.badge?.tag, pages: a1.barPages }, [a1.pic, 'W32-kestrel-sets-view.png'])
  /* a fresh sign-in, as A-S36 says */
  await L.as(h, 'ad2'); await L.pick(h, '149'); const a2 = await look(h, 'W32-hunter-149-fresh-signin')
  check('W32 A-S36: signed in afresh, 149 still "Hunter · View only", no switch', roleOf(a2) === 'Hunter · View only' && a2.badge?.tag === 'SPAN', { role: roleOf(a2) }, [a2.pic])
  /* Saber gives Plan back (the master admin's door) */
  await L.as(k, 'ad'); await L.pick(k, '142'); const sn = await L.setAccess(k, 'Hunter', '149', 'plan', 'W32-saber-gives-plan')
  await L.gotoApp(h); if (await L.shown(h, '#luser')) await L.signIn(h, 'ad2'); if (await L.inView(h) !== '149') await L.pick(h, '149')
  const a3 = await look(h, 'W32-hunter-149-plan-again')
  await L.press(h, '#roleBadge', 'W32-hunter-149-switch-works', 800); const sw = await L.badgeRead(h); await L.press(h, '#roleBadge', null, 800)
  check('W32 F-S37: given back — "Hunter · Admin" and the switch returns (a press switches)', roleOf(a3) === 'Hunter · Admin' && a3.badge?.tag === 'BUTTON' && sw.words !== 'Hunter · Admin', { sn, role: roleOf(a3), switched: sw.words }, [a3.pic, 'W32-hunter-149-switch-works.png'])
  await p.ctx.close()
  /* F-S38: phone, on 150: reload; Logout from 150; sign in again */
  const q = await L.profile({ size: L.PHONE, state: WORLD }); const t = await L.win(q)
  await L.signIn(t, 'ad2'); await L.pickAny(t, '150'); const b0 = await look(t, 'W32p-150')
  await L.gotoApp(t); if (await L.shown(t, '#luser')) await L.signIn(t, 'ad2')
  const b1 = await look(t, 'W32p-150-after-reload')
  check('W32 F-S38 (phone): after a reload on 150, the ☰ line and the squadron number agree (still "Hunter · View only" if it stays on 150)', b1.inView === '150' ? roleOf(b1) === 'Hunter · View only' : roleOf(b1) === 'Hunter · Admin', { before: [b0.inView, roleOf(b0)], after: [b1.inView, roleOf(b1)], acct: b1.acct }, [b0.menuPic, b1.menuPic])
  if (b1.inView !== '150') await L.pickAny(t, '150')
  await L.signOut(t); await L.signIn(t, 'ad2')
  const b2 = await look(t, 'W32p-signin-again')
  const exp = b2.inView === '150' ? 'Hunter · View only' : 'Hunter · Admin'
  check('W32 F-S38 (phone): Logout from 150 and sign in again — whatever squadron opens, the ☰ line matches it', roleOf(b2) === exp, { inView: b2.inView, role: roleOf(b2), acct: b2.acct }, [b2.menuPic])
  row('W32 F-S38 RECORD: which squadron opens after signing in again from 150', 'RECORD', { inView: b2.inView }, [b2.menuPic])
}

await L.finish()
