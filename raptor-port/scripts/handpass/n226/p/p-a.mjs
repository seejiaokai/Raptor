// p-a - walker P, U4: PU-P, U01-U06 (phone WebKit 402, touch). node scripts/handpass/n226/p/p-a.mjs [ONLY=PU,U01,...]
import { say, FACT, close, closeAll, sleep, tap, signIn, signOut, users, pick, barSq, navPages, adminCat, offered, openRow, rowSel, lineBtn, foldSel, foldUnit, PID, shot, dump, go, curPage } from './p-lib.mjs'
import { open, tree, typeFind, clearX, clearDel, zoom, shotU, pressU, boxes, TOPROW, filterWords, setTicks, tick, filterClose, filterOpen, clearAllTicks, pidByName, archRowSel, ck, rec, pickDate, active, noteNow, W } from './p-more.mjs'
import { world } from './p-lib.mjs'
say('p-a v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const BASE149 = 'TOP | WAIT | nowait | RULE | HEAD:People · 10 | COLS | P[Condor,Falcon,Gannet,Harrier,Heron,Hunter,Kestrel,Merlin,Osprey,Raven,Shrike] | RULE | FOLD:▸ 142 · 61 people | FOLD:▸ 150 · 1 person'

/* ---------------- PU-P */
if (run('PU')) {
  const w = await open('world')
  try {
    const t1 = await tree(w); const p1 = await shotU(w, 'PU-1-page-top')
    await w.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(500)
    const p1b = await shot(w, 'PU-1-page-foot', { x: 0, y: 380, w: 386, h: 480 })
    ck('PU.1 order', t1 === BASE149, t1, [p1, p1b])
    ck('PU.1 no sideways', (await zoom(w)).sw <= 402, await zoom(w))
    /* 2. press the heading, including its left edge where an arrow would stand */
    const hb = (await boxes(w, ['.od-head h4.adm-sub']))['.od-head h4.adm-sub']
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    const hv = await w.page.locator('.od-head h4.adm-sub').boundingBox()
    await w.page.touchscreen.tap(hv.x + 4, hv.y + hv.height / 2); await sleep(40); const a2 = await shotU(w, 'PU-2-heading-left-tap', { top: false })
    await sleep(500); await w.page.touchscreen.tap(hv.x + hv.width / 2, hv.y + hv.height / 2); await sleep(600)
    const t2 = await tree(w); const p2 = await shotU(w, 'PU-2-heading-pressed')
    ck('PU.2 heading folds nothing', t2 === BASE149, { t2, heading: hb }, [a2, p2])
    /* 3. folds */
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    const f = []
    f.push(...await pressU(w, foldSel(u142), 'PU-3a-142-open')); const t3a = await tree(w)
    f.push(...await pressU(w, foldSel(u142), 'PU-3b-142-close')); const t3b = await tree(w)
    f.push(...await pressU(w, foldSel(u150), 'PU-3c-150-open')); const t3c = await tree(w)
    f.push(...await pressU(w, foldSel(u150), 'PU-3d-150-close')); const t3d = await tree(w)
    ck('PU.3 folds open and close', /FOLD:▾ 142 · 61 people \| F\[/.test(t3a) && t3b === BASE149 && /FOLD:▾ 150 · 1 person \| F\[Mako\]/.test(t3c) && t3d === BASE149, { t3a: t3a.slice(-160), t3c: t3c.slice(-80) }, f)
    /* 4. Filter: button, outside, Escape */
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    const p4 = []
    p4.push(...await pressU(w, '#accFilter', 'PU-4a-filter-open')); const o1 = await w.page.locator('#accFilterPanel:visible').count()
    p4.push(...await pressU(w, '#accFilter', 'PU-4b-filter-close-button')); const c1 = await w.page.locator('#accFilterPanel:visible').count()
    await tap(w, '#accFilter', 500)
    const hd = await w.page.locator('.od-head h4.adm-sub').boundingBox()
    await w.page.touchscreen.tap(30, hd.y + 6); await sleep(40); p4.push(await shot(w, 'PU-4c-filter-outside-tap', { x: 0, y: 0, w: 386, h: 700 })); await sleep(500)
    const c2 = await w.page.locator('#accFilterPanel:visible').count(); const t4c = await tree(w)
    await tap(w, '#accFilter', 500); await w.page.keyboard.press('Escape'); await sleep(500)
    const c3 = await w.page.locator('#accFilterPanel:visible').count(); const foc = await active(w)
    p4.push(await shotU(w, 'PU-4d-filter-escape'))
    ck('PU.4 Filter closes each way; focus back on Filter', o1 === 1 && !c1 && !c2 && !c3 && foc === 'accFilter' && t4c === BASE149, { o1, c1, c2, c3, focusAfterEsc: foc, outsidePressChangedPage: t4c !== BASE149 }, p4)
    /* 5. Pilots */
    await tick(w, 'seat:Pilots'); const panelStays = await w.page.locator('#accFilterPanel:visible').count()
    await filterClose(w)
    const fw = await filterWords(w), t5 = await tree(w); const p5 = await shotU(w, 'PU-5a-pilots')
    const showing = /SHOW:Showing 6 of 11 · Clear/.test(t5) && t5.indexOf('HEAD:People · 10') < t5.indexOf('SHOW:')
    await tap(w, '#accShowing button', 500)
    const t5b = await tree(w), fw2 = await filterWords(w); const p5b = await shotU(w, 'PU-5b-showing-clear')
    ck('PU.5 Pilots: Filter · 1 lit, Showing 6 of 11 under People · 10; its Clear takes both away', panelStays && /Filter · 1 \(lit\)/.test(fw) && showing && t5b === BASE149 && /unlit/.test(fw2), { panelStays, fw, t5: t5.slice(0, 120), fw2, t5b: t5b === BASE149 }, [p5, p5b])
    /* 6. Osprey */
    await typeFind(w, 'Osprey'); const t6 = await tree(w); const p6 = await shotU(w, 'PU-6-osprey')
    ck('PU.6 Osprey alone', t6 === 'TOP | HEAD:People · 10 | COLS | P[Osprey]', t6, [p6])
    /* 7. the box's ✕ */
    const x = await clearX(w, 'PU-7-clear-x'); const t7 = await tree(w); const p7 = await shotU(w, 'PU-7-cleared')
    ck('PU.7 ✕ brings the page back whole', x.cleared && t7 === BASE149, { x, t7: t7 === BASE149 ? 'BASE' : t7 }, [...x.pics, p7])
    /* 8. Osprey's row, Cancel; Kestrel's own row */
    const p8 = []
    p8.push(...await pressU(w, rowSel(PID.us9), 'PU-8a-osprey-open')); const r8 = await openRow(w)
    p8.push(...await pressU(w, '#accEdCancel', 'PU-8b-osprey-cancel')); const r8b = await openRow(w)
    const own = await w.page.evaluate(id => { const r = document.querySelector(`[data-testid="acc-groups"] .acc-row[data-person="${id}"]`); const b = r?.querySelector('.acc-tap'); return { you: !!r?.querySelector('.acc-tag.you'), disabled: !!b?.disabled, title: b?.getAttribute('title') } }, PID.ad9)
    const kb = await w.page.locator(rowSel(PID.ad9)).boundingBox(); await w.page.touchscreen.tap(kb.x + 60, kb.y + kb.height / 2); await sleep(40)
    p8.push(await shot(w, 'PU-8c-own-row-tap', { x: 0, y: Math.max(0, kb.y - 120), w: 386, h: 300 })); await sleep(500)
    const r8c = await openRow(w)
    ck('PU.8 row opens and Cancel closes; own row "you", opens nothing', r8?.pid === PID.us9 && !r8.short && !r8b && own.you && own.disabled && !r8c, { opened: r8?.pid, cancel: !r8b, own, ownTapOpened: r8c?.pid ?? null }, p8)
    /* 9. Add */
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    const p9 = []
    p9.push(...await pressU(w, '#accAddOpen', 'PU-9a-add-open')); const b9 = await boxes(w, ['#accAddBlock', '#accAddOpen'])
    p9.push(...await pressU(w, '#accAddCancel', 'PU-9b-add-cancel')); const b9b = await boxes(w, ['#accAddBlock', '#accAddOpen'])
    ck('PU.9 Add opens (opener leaves the top row), Cancel brings it back', b9['#accAddBlock'] && !b9['#accAddOpen'] && !b9b['#accAddBlock'] && b9b['#accAddOpen'], { b9, b9b }, p9)
    /* 10. archive Merlin */
    const mer = await pidByName(w, 'Merlin')
    await tap(w, rowSel(mer), 600); await tap(w, '#accEdArchive', 900)
    if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
    const n10 = await noteNow(w); const t10 = await tree(w); const p10 = await shotU(w, 'PU-10a-archived')
    await w.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
    const p10b = await shot(w, 'PU-10a-archived-foot', { x: 0, y: 300, w: 386, h: 560 })
    const ok10 = /HEAD:People · 9 \| COLS \| P\[[^\]]+\] \| ARCH:▸ Archived · 1 \| RULE \| FOLD:▸ 142/.test(t10)
    const p10c = []
    p10c.push(...await pressU(w, '#accArchToggle', 'PU-10b-arch-open')); const t10b = await tree(w)
    p10c.push(...await pressU(w, archRowSel(mer), 'PU-10c-merlin-open')); const r10 = await openRow(w)
    p10c.push(...await pressU(w, '#accArCancel', 'PU-10d-merlin-close')); const r10b = await openRow(w)
    p10c.push(...await pressU(w, '#accArchToggle', 'PU-10e-arch-fold')); const t10c = await tree(w)
    ck('PU.10 Archive: People · 9, ▸ Archived · 1 between the list and the rule; opens, row opens/closes, folds', ok10 && /ARCH:▾ Archived · 1 \| COLS \| A\[Merlin\]/.test(t10b) && !!r10 && !r10b && /ARCH:▸ Archived · 1/.test(t10c), { note: n10, t10: t10.slice(30), t10b: t10b.slice(-120), restoreRow: r10?.btns, t10c: t10c.slice(-90) }, [p10, p10b, ...p10c])
    /* 11. restore with a chosen date */
    await tap(w, '#accArchToggle', 500); await tap(w, archRowSel(mer), 600)
    const d = await pickDate(w, '#accArPostIn', 3, 'PU-11a-calendar')
    const p11 = await shotU(w, 'PU-11b-date-picked', { top: false })
    await tap(w, '#accArRestore', 1000)
    const n11 = await noteNow(w); const t11 = await tree(w); const p11b = await shotU(w, 'PU-11c-restored')
    ck('PU.11 Restore with a picked date: Archived gone, People · 10', !/ARCH:/.test(t11) && /HEAD:People · 10/.test(t11), { date: d, note: n11, t11 }, [...d.pics, p11, p11b])
    ck('PU throughout: no sideways, no zoom', (await zoom(w)).sw <= 402 && (await zoom(w)).scale === 1, await zoom(w))
  } finally { done(w); await close(w) }
}

/* ---------------- U01 */
if (run('U01')) {
  const w = await open('world', 'ad')
  try {
    const out = {}; const pics = []
    for (const n of [142, 149, 150]) {
      await pick(w, n); await users(w)
      out[n] = await tree(w); pics.push(await shotU(w, `U01-1-saber-${n}`))
    }
    const p = s => s.replace(/P\[[^\]]*\]/, m => `P[${m.split(',').length} rows]`)
    ck('U01 Saber: 142 People · 61, 149 People · 10 (11 rows), 150 People · 1 (Mako); Waiting + nobody; no Archived',
      /^TOP \| WAIT \| nowait \| RULE \| HEAD:People · 61 \| COLS \| P\[.*\] \| RULE \| FOLD:▸ 149 · 10 people \| FOLD:▸ 150 · 1 person$/.test(out[142]) && out[149] === BASE149 && out[150] === 'TOP | WAIT | nowait | RULE | HEAD:People · 1 | COLS | P[Mako] | RULE | FOLD:▸ 142 · 61 people | FOLD:▸ 149 · 10 people',
      { 142: p(out[142]), 149: p(out[149]), 150: out[150] }, pics)
    await signOut(w)
    const who = {}
    for (const u of ['ad', 'ad2', 'us', 'ad9', 'us9', 'mako']) {
      await signIn(w, u)
      who[u] = { bar: await barSq(w), name: await w.page.evaluate(() => { const shown = e => e && e.getBoundingClientRect().width > 1; const c = [...document.querySelectorAll('#burger, .who, .acct-name, #userBadge, .topbar .name, .topbar .who')].find(shown); return c ? c.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : null }) }
      await w.page.evaluate(() => { const b = document.querySelector('#burger'); return b ? null : null })
      if (u === 'mako') pics.push(await shot(w, 'U01-2-mako-signed-in', { x: 0, y: 0, w: 386, h: 120 }))
      await signOut(w)
    }
    ck('U01 each of the six signs in to his home', who.ad.bar?.startsWith('142') && who.ad2.bar?.startsWith('142') && who.us.bar?.startsWith('142') && who.ad9.bar?.startsWith('149') && who.us9.bar?.startsWith('149') && who.mako.bar?.startsWith('150'), who, pics.slice(-1))
  } finally { done(w); await close(w) }
}

/* ---------------- U02 */
if (run('U02')) {
  const w = await open('world', 'ad')
  try {
    await pick(w, 142); await users(w)
    const t1 = await tree(w); const p1 = await shotU(w, 'U02-1-saber-142')
    const foldsOpen = /FOLD:▾/.test(t1)
    rec('U02.1 C2: does a fold open by itself on Saber\'s own 142 page?', { anyFoldOpen: foldsOpen, folds: t1.replace(/.*RULE \| FOLD/, 'FOLD') }, [p1])
    ck('U02.1 order: folds 149 then 150', /FOLD:▸ 149 · 10 people \| FOLD:▸ 150 · 1 person$/.test(t1), t1.replace(/P\[[^\]]*\]/, 'P[..]'))
    await typeFind(w, 'Osprey'); const t2 = await tree(w); const p2 = await shotU(w, 'U02-2-osprey')
    ck('U02.2 "Osprey" on 142: only ▾ 149 on Osprey, under the top row', t2 === 'TOP | FOLD:▾ 149 · 10 people | F[Osprey]', t2, [p2])
    await clearX(w); const t3 = await tree(w)
    ck('U02.3 clear: everything back', t3 === t1, t3 === t1 ? 'same as step 1' : t3)
    await pick(w, 150); await users(w); const t4 = await tree(w); const p4 = await shotU(w, 'U02-4-saber-150')
    ck('U02.4 Saber on 150: People · 1 (Mako); folds 142 then 149', t4 === 'TOP | WAIT | nowait | RULE | HEAD:People · 1 | COLS | P[Mako] | RULE | FOLD:▸ 142 · 61 people | FOLD:▸ 149 · 10 people', t4, [p4])
    await signOut(w); await signIn(w, 'mako'); await users(w)
    const t5 = await tree(w); const p5 = await shotU(w, 'U02-5-mako-150')
    const own = await w.page.evaluate(() => { const r = document.querySelector('[data-testid="acc-groups"] .acc-row[data-person]'); return { you: !!r?.querySelector('.acc-tag.you'), disabled: !!r?.querySelector('.acc-tap')?.disabled } })
    ck('U02.5 Mako on 150: People · 1, own row "you" and not openable; folds 142 then 149 (RECORD order)', /HEAD:People · 1 \| COLS \| P\[Mako\]/.test(t5) && own.you && own.disabled, { t5, own }, [p5])
    await typeFind(w, 'Mako'); const t6a = await tree(w); const p6a = await shotU(w, 'U02-6a-mako-search')
    await typeFind(w, 'zzqq'); const t6b = await tree(w); const p6b = await shotU(w, 'U02-6b-zzqq')
    await clearX(w); const t6c = await tree(w)
    ck('U02.6 Mako: "Mako" People only; "zzqq" Nobody matches. alone; clear', t6a === 'TOP | HEAD:People · 1 | COLS | P[Mako]' && t6b === 'TOP | NOMATCH' && t6c === t5, { t6a, t6b, cleared: t6c === t5 }, [p6a, p6b])
  } finally { done(w); await close(w) }
}

/* ---------------- U03 */
if (run('U03')) {
  const w = await world({ state: W('world') })
  const table = {}
  const pics = []
  const look = async (u, n) => {
    const offeredNow = await offered(w)
    let ok = true
    if (n) ok = await pick(w, n)
    const pages = await navPages(w)
    const hasAdmin = pages.some(p => p.startsWith('admin:'))
    let cats = null, usersShown = false
    if (hasAdmin) {
      await go(w, 'admin')
      if (await w.page.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 500)
      cats = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 24)))
      usersShown = cats.some(c => /^Users/.test(c))
    }
    const foldsOrEdit = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold], #page-admin #accFind, #page-admin .acc-row[data-person]')].filter(e => e.getBoundingClientRect().width > 1).length)
    return { picked: ok, bar: await barSq(w), pages: pages.map(p => p.split(':')[0]), cats, usersShown, foldsOrEdit }
  }
  try {
    for (const u of ['ad', 'ad2', 'us', 'ad9', 'us9', 'mako']) {
      await signIn(w, u)
      const offeredSq = (await offered(w)); if (w.phone) { const { closeBurger } = await import('./p-lib.mjs'); await closeBurger(w) }
      table[u] = {}
      for (const n of [142, 149, 150]) {
        const can = await (async () => { const { openBurger, closeBurger } = await import('./p-lib.mjs'); await openBurger(w); if (await w.page.locator('#drawerSqnBtn:visible').count() && !(await w.page.locator('#drawerSqnList:visible').count())) await tap(w, '#drawerSqnBtn', 500); const o = await offered(w); await closeBurger(w); if (!o.length) o.push((await barSq(w)) || ''); return o.some(x => x.startsWith(String(n))) })()
        if (!can) { table[u][n] = 'no access (not offered)'; continue }
        const r = await look(u, n)
        table[u][n] = r.usersShown ? 'Users' : (r.pages.includes('admin') ? 'Admin without Users: ' + JSON.stringify(r.cats) : 'no Admin; pages ' + r.pages.join('/'))
        if (!r.usersShown && r.foldsOrEdit) table[u][n] += ' (!! Users parts drawn: ' + r.foldsOrEdit + ')'
      }
      await signOut(w)
    }
    const want = { ad: ['Users', 'Users', 'Users'], ad2: ['Users', 'Users', '!Users'], us: ['!Users', '!Users', '!Users'], ad9: ['none', 'Users', 'none'], us9: ['none', '!Users', 'none'], mako: ['none', 'none', 'Users'] }
    const bad = []
    for (const [u, ws] of Object.entries(want)) ws.forEach((x, i) => { const n = [142, 149, 150][i]; const got = table[u][n]; const okk = x === 'Users' ? got === 'Users' : x === 'none' ? /^no access/.test(got) : got !== 'Users' && !/!!/.test(got); if (!okk) bad.push(`${u}@${n}: ${got}`) })
    ck('U03 who reaches each squadron\'s Users page (the table)', !bad.length, { bad, table })
    rec('U03 pages without Users: what Admin shows', table)
    /* Hunter on 149 */
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    const h0 = await tree(w); pics.push(await shotU(w, 'U03-1-hunter-149'))
    await typeFind(w, 'Ranger'); const h1 = await tree(w); pics.push(await shotU(w, 'U03-2-hunter-149-ranger'))
    await typeFind(w, 'zzqq'); const h2 = await tree(w); pics.push(await shotU(w, 'U03-3-hunter-149-zzqq'))
    await clearX(w)
    const ownH = await w.page.evaluate(id => { const r = document.querySelector(`[data-testid="acc-groups"] .acc-row[data-person="${id}"]`); return { you: !!r?.querySelector('.acc-tag.you'), disabled: !!r?.querySelector('.acc-tap')?.disabled } }, PID.ad2)
    ck('U03 Hunter on 149: Kestrel\'s page; "Ranger" ▾142 on Ranger; zzqq alone; own row "you" not openable', h0 === BASE149 && h1 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && h2 === 'TOP | NOMATCH' && ownH.you && ownH.disabled, { h0: h0 === BASE149 ? 'BASE149' : h0, h1, h2, ownH }, pics.slice(-3))
    /* whole row vs short row on 149 for a home and a foreign man */
    await typeFind(w, 'Osprey'); await tap(w, rowSel(PID.us9), 600); const ro = await openRow(w); pics.push(await shotU(w, 'U03-4-hunter-osprey-whole', { top: false })); await tap(w, '#accEdCancel', 400)
    await typeFind(w, 'Ranger'); const u142 = await foldUnit(w, 142); await tap(w, rowSel(PID.us, u142), 600); const rr = await openRow(w); pics.push(await shotU(w, 'U03-5-hunter-ranger-short', { top: false })); await tap(w, '#accEdCancel', 400); await clearX(w)
    ck('U03 Hunter on 149: home man whole row, foreign man short row', ro && !ro.short && rr && rr.short, { osprey: { short: ro?.short, btns: ro?.btns }, ranger: { short: rr?.short, btns: rr?.btns } })
    /* Hunter on 142 */
    await pick(w, 142); await users(w); const h3 = await tree(w)
    await typeFind(w, 'Osprey'); const h4 = await tree(w); pics.push(await shotU(w, 'U03-6-hunter-142-osprey')); await clearX(w)
    ck('U03 Hunter on 142: folds 149 and 150; "Osprey" ▾149 on Osprey', /FOLD:▸ 149 · 10 people \| FOLD:▸ 150 · 1 person$/.test(h3) && h4 === 'TOP | FOLD:▾ 149 · 10 people | F[Osprey]', { folds: h3.replace(/.*RULE \| FOLD/, 'FOLD'), h4 })
    await signOut(w)
    /* Saber: home + foreign rows on 150 */
    await signIn(w, 'ad'); await pick(w, 150); await users(w)
    await typeFind(w, 'Mako'); await tap(w, rowSel(await pidByName(w, 'Mako')), 600); const sm = await openRow(w); await tap(w, '#accEdCancel', 400)
    await typeFind(w, 'Osprey'); const u149 = await foldUnit(w, 149); await tap(w, rowSel(PID.us9, u149), 600); const so = await openRow(w); pics.push(await shotU(w, 'U03-7-saber-150-osprey-short', { top: false })); await tap(w, '#accEdCancel', 400); await clearX(w)
    ck('U03 Saber on 150: home man whole, foreign man short', sm && !sm.short && so && so.short, { mako: sm?.short, osprey: so?.short })
    await signOut(w)
    /* Kestrel gives Mako Plan of 149 through ▾150 */
    await signIn(w, 'ad9'); await users(w)
    const u150 = await foldUnit(w, 150); await tap(w, foldSel(u150), 500)
    const makoPid = await pidByName(w, 'Mako')
    await tap(w, rowSel(makoPid, u150), 600); const mk = await openRow(w)
    await tap(w, lineBtn(149, 'plan'), 400); await tap(w, '#accEdSave', 900); const nPlan = await noteNow(w)
    pics.push(await shotU(w, 'U03-8-kestrel-gives-mako-plan'))
    await signOut(w); await signIn(w, 'mako')
    const { openBurger, closeBurger } = await import('./p-lib.mjs')
    await openBurger(w); if (await w.page.locator('#drawerSqnBtn:visible').count()) await tap(w, '#drawerSqnBtn', 500); const mOff = await offered(w); await closeBurger(w)
    await pick(w, 149); await users(w); const m149 = await tree(w); pics.push(await shotU(w, 'U03-9-mako-149'))
    ck('U03 Mako with Plan of 149: Users is his; ▸150 before ▸142; 142 not offered', /FOLD:▸ 150 · 1 person \| FOLD:▸ 142 · 61 people$/.test(m149) && mOff.some(x => x.startsWith('149')) && !mOff.some(x => x.startsWith('142')), { line: mk?.lines, note: nPlan, offered: mOff, m149: m149.replace(/P\[[^\]]*\]/, 'P[..]') })
    await signOut(w); await signIn(w, 'ad9'); await users(w)
    let where = (await tree(w)); const onPeople = /P\[[^\]]*Mako/.test(where)
    if (onPeople) await tap(w, rowSel(makoPid), 600); else { await tap(w, foldSel(u150), 500); await tap(w, rowSel(makoPid, u150), 600) }
    await tap(w, lineBtn(149, 'none'), 400); await tap(w, '#accEdSave', 900); const nNone = await noteNow(w)
    await signOut(w); await signIn(w, 'mako')
    await openBurger(w); if (await w.page.locator('#drawerSqnBtn:visible').count()) await tap(w, '#drawerSqnBtn', 500); const mOff2 = await offered(w); await closeBurger(w)
    ck('U03 Kestrel sets Mako to None: 149 no longer reached', !mOff2.some(x => x.startsWith('149')), { MakoWasOnPeople: onPeople, note: nNone, offered: mOff2 }, pics.slice(-2))
    await signOut(w)
  } finally { done(w); await close(w) }
}

/* ---------------- U04 */
if (run('U04')) {
  const w = await open('arch')
  try {
    const t1 = await tree(w); const p1 = await shotU(w, 'U04-1-149-archived', { hi: true })
    await w.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
    w.hi = true; const p1b = await shot(w, 'U04-1-149-foot', { x: 0, y: 330, w: 386, h: 530 }); w.hi = false
    ck('U04.1 order: Waiting, rule, People · 9, list, ▸ Archived · 1, one rule, folds; no rule between People and Archived; no two rules touching; none first or last',
      /^TOP \| WAIT \| nowait \| RULE \| HEAD:People · 9 \| COLS \| P\[[^\]]+\] \| ARCH:▸ Archived · 1 \| RULE \| FOLD:▸ 142 · 61 people \| FOLD:▸ 150 · 1 person$/.test(t1) && !/RULE \| RULE/.test(t1), t1, [p1, p1b])
    const hv = await w.page.locator('.od-head h4.adm-sub').boundingBox(); await w.page.touchscreen.tap(hv.x + 4, hv.y + hv.height / 2); await sleep(600)
    const role = await w.page.evaluate(() => { const h = document.querySelector('.od-head h4.adm-sub'); return { tag: h.tagName, role: h.getAttribute('role'), tabindex: h.getAttribute('tabindex'), font: getComputedStyle(h).fontSize, ls: getComputedStyle(h).letterSpacing, tt: getComputedStyle(h).textTransform, same: getComputedStyle(h).fontSize === getComputedStyle(document.querySelector('#accWaitHead')).fontSize } })
    ck('U04.2 "People · 9" folds nothing; a plain heading in the small-heading look', (await tree(w)) === t1 && role.tag === 'H4' && !role.role && role.same, role)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    const words = []
    for (const s of [foldSel(u142), foldSel(u142), foldSel(u150), foldSel(u150), '#accArchToggle', '#accArchToggle']) { await tap(w, s, 500); words.push((await tree(w)).match(/(ARCH|FOLD):[^|]+/g).join(' / ')) }
    ck('U04.3 counts stay whole open and closed', words.every(x => /142 · 61 people/.test(x) && /150 · 1 person/.test(x) && /Archived · 1/.test(x)), words)
    await tap(w, '#accArchToggle', 500); await tap(w, foldSel(u142), 500)
    const cols = await w.page.evaluate(() => ({ archCols: !!document.querySelector('#accArchList .od-cols'), archDots: document.querySelectorAll('#accArchList .acc-row .od-c').length, foldCols: document.querySelectorAll('[data-testid="acc-folds"] .od-cols').length, foldDots: document.querySelectorAll('[data-testid="acc-folds"] .acc-row .od-c').length }))
    const p4 = await shotU(w, 'U04-4-archived-open', { top: false })
    ck('U04.4 Archived rows have Sign-in/Roster columns; foreign short rows neither', cols.archCols && cols.archDots > 0 && !cols.foldCols && !cols.foldDots, cols, [p4])
    await tap(w, '#accArchToggle', 500); await tap(w, foldSel(u142), 500)
    /* rule above the folds: measure the gaps */
    const gaps = await w.page.evaluate(() => {
      const hrs = [...document.querySelectorAll('hr.adm-sep')].filter(e => e.offsetParent)
      const last = hrs[hrs.length - 1], arch = document.querySelector('#accArchived'), fold = document.querySelector('[data-fold]')
      const r = e => e.getBoundingClientRect()
      return { archBottomToRule: Math.round(r(last).top - r(arch).bottom), ruleToFold: Math.round(r(fold).top - r(last).bottom), ruleH: Math.round(r(last).height), ruleMargin: getComputedStyle(last).margin, firstRuleAfterWaiting: Math.round(r(hrs[0]).top - r(document.querySelector('#admNoWaiting')).bottom), ruleBelowWaitToPeople: Math.round(r(document.querySelector('.od-head')).top - r(hrs[0]).bottom) }
    })
    rec('U04.6 the gap under the new rule above the folds (untuned)', gaps)
    const outText = await w.page.evaluate(() => document.querySelector('#page-admin').innerText)
    ck('U04.7 no Outgoing, Incoming, "From other squadrons", jumps', !/Outgoing|Incoming|From other squadrons/i.test(outText), 'none of the words on the page')
    await signOut(w); await signIn(w, 'ad'); await pick(w, 142); await users(w)
    const s142 = await tree(w); w.hi = true; const p5 = await shotU(w, 'U04-5-saber-142', { hi: true }); w.hi = false
    await w.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(400); w.hi = true; const p5b = await shot(w, 'U04-5-saber-142-foot', { x: 0, y: 500, w: 386, h: 360 }); w.hi = false
    await pick(w, 150); await users(w); const s150 = await tree(w)
    ck('U04.5 Saber: on 142 folds 149, 150; on 150 folds 142, 149', /FOLD:▸ 149 · 9 people \| FOLD:▸ 150 · 1 person$/.test(s142) && /FOLD:▸ 142 · 61 people \| FOLD:▸ 149 · 9 people$/.test(s150), { s142: s142.replace(/P\[[^\]]*\]/, 'P[..]'), s150 }, [p5, p5b])
  } finally { done(w); await close(w) }
}

/* ---------------- U05 */
if (run('U05')) {
  const w = await open('wait')
  try {
    const m = () => w.page.evaluate(() => { const r = s => document.querySelector(s)?.getBoundingClientRect(); const top = r('#accTop'), wh = r('#accWaitHead'), add = r('#accAddBlock'); const hrs = [...document.querySelectorAll('hr.adm-sep')].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().top + scrollY)); return { topBottom: Math.round(top.bottom + scrollY), waitHeadTop: wh ? Math.round(wh.top + scrollY) : null, gap: wh ? Math.round(wh.top - top.bottom) : null, addTop: add ? Math.round(add.top + scrollY) : null, addGap: add ? Math.round(add.top - top.bottom) : null, addH: add ? Math.round(add.height) : null, hrs, waitMargin: getComputedStyle(document.querySelector('#accWaitHead')).marginTop } })
    const m1 = await m(); w.hi = true; const p1 = await shotU(w, 'U05-1-waiting-gap', { hi: true }); w.hi = false
    rec('U05.1 Waiting heading under the top row (compare s2-10-p-waiting)', m1, [p1])
    await tap(w, '#accAddOpen', 700); const m2 = await m(); w.hi = true; const p2 = await shotU(w, 'U05-2-add-open', { hi: true }); w.hi = false
    const addHead = await w.page.evaluate(() => { const a = document.querySelector('#accAddBlock h4'), b = document.querySelector('#accWaitHead'), t = document.querySelector('#accTop'); return { addHeadGap: Math.round(a.getBoundingClientRect().top - t.getBoundingClientRect().bottom), addHeadMargin: getComputedStyle(a).marginTop, waitHeadMargin: getComputedStyle(b).marginTop } })
    rec('U05.2 Add form place (compare s1-add2-a-p) and 3. Waiting under the form', { ...m2, ...addHead, waitBelowFormRule: m2.waitHeadTop - (m2.hrs[0] ?? 0) }, [p2])
    await tap(w, '#accAddCancel', 600); const m4 = await m()
    ck('U05.4 Cancel: Waiting heading back exactly at step 1\'s place', m4.waitHeadTop === m1.waitHeadTop && m4.gap === m1.gap, { before: m1.waitHeadTop, after: m4.waitHeadTop })
    ck('U05.3 nothing jumps more than the form\'s own height', Math.abs((m2.waitHeadTop - m1.waitHeadTop) - (m2.addH + (m2.hrs[0] - (m2.addTop + m2.addH)) + 0)) < 60, { waitMoved: m2.waitHeadTop - m1.waitHeadTop, formH: m2.addH })
  } finally { done(w); await close(w) }
}

/* ---------------- U06 */
if (run('U06')) {
  const w = await open('waitarch')
  try {
    const states = {}
    const b = async k => { states[k] = await boxes(w, TOPROW); states[k].z = (await zoom(w)) }
    await b('none')
    for (const s of ['Osprey', 'Merlin', 'Ranger', 'zzqq']) { await typeFind(w, s); await b(s) }
    await typeFind(w, 'Ranger'); await setTicks(w, ['seat:Pilots']); await b('pilots+Ranger')
    const pr = await shotU(w, 'U06-1-pilots-ranger')
    await clearAllTicks(w); await clearX(w); await b('cleared')
    const k0 = JSON.stringify([states.none['#accFind'], states.none['#accFilter'], states.none['#accAddOpen']])
    const diff = Object.entries(states).filter(([k, v]) => JSON.stringify([v['#accFind'], v['#accFilter'], v['#accAddOpen']]) !== k0).map(([k, v]) => k + ':' + JSON.stringify([v['#accFind'], v['#accFilter'], v['#accAddOpen']]))
    ck('U06 top row identical in every search state', !diff.length, { base: k0, diff }, [pr])
    ck('U06 never sideways, never zoomed while typing', Object.values(states).every(s => s.z.sw <= 402 && s.z.scale === 1), Object.fromEntries(Object.entries(states).map(([k, v]) => [k, v.z])))
    const f0 = (await boxes(w, ['#accFilter']))['#accFilter']; await setTicks(w, ['seat:Pilots']); const f1 = (await boxes(w, ['#accFilter']))['#accFilter']; const fw = await filterWords(w); await clearAllTicks(w)
    const pf = await shotU(w, 'U06-2-filter-ticked-box')
    rec('U06 Filter box ticked vs unticked', { unticked: f0, ticked: f1, words: fw })
    await tap(w, '#accAddOpen', 700); const a = await boxes(w, TOPROW); const pa = await shotU(w, 'U06-3-add-open'); await tap(w, '#accAddCancel', 600); const a2 = await boxes(w, TOPROW)
    ck('U06 Add open on P: search and Filter stay above the form, unchanged; opener back after', JSON.stringify(a['#accFind']) === JSON.stringify(states.none['#accFind']) && JSON.stringify(a['#accFilter']) === JSON.stringify(states.none['#accFilter']) && !a['#accAddOpen'] && JSON.stringify(a2) === JSON.stringify(boxesOnly(states.none)), { open: a, after: a2 }, [pa])
  } finally { done(w); await close(w) }
}
function boxesOnly(s) { const o = { ...s }; delete o.z; return o }

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-a-results.json')
await closeAll()
