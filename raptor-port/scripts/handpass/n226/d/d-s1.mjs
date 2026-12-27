// d-s1 v1 (chat 226, walker D) - PU-D, U01, U02, U03 on the base world (world.json, made by d-world's presses).
// node scripts/handpass/n226/d/d-s1.mjs [ONLY=pu,u01,u02,u03]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, adminCat, go, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, count, find, clearFind,
  filterOpen, filterClose, tick, ticks, rowTap, foldTap, archTap, openRow, lineBtn, noteNow, waitNote, pShot, shot, shotEl, boxOf, focusNow, pickDate,
  barSq, badge, curPage, row, want, TMP } from './d-lib.mjs'
say('d-s1 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
const adminCards = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)))
async function offers(s) {
  if (!(await vis(s, '#sqnMenuBtn').count())) return ['(no picker; bar ' + (await barSq(s)) + ')']
  await hit(s, '#sqnMenuBtn', 400)
  const r = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  await s.page.keyboard.press('Escape'); await sleep(300)
  if (await vis(s, '.sqm-row').count()) { await s.page.mouse.click(5, 600); await sleep(300) }
  return r
}

/* ---------------- PU-D ---------------- */
if (want('pu')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    let m = await map(s); const m0 = C(m)
    const p1 = await pShot(s, 'PU-1-page')
    const ok1 = J(seq(m)) === J(['TOP[|Filter|add]', 'WAITING', 'NOWAIT', 'RULE', 'HEAD:People · 10', 'COLS', 'p', 'RULE', 'FOLD:▸ 142 · 61 people', 'FOLD:▸ 150 · 1 person']) && rowsIn(m, 'p').length === 11
    const az = rowsIn(m, 'p'); const sorted = [...az].sort((a, b) => a.localeCompare(b))
    row('PU-D.1 order top to bottom', ok1 && J(az) === J(sorted) ? 'PASS' : 'FAIL', m0 + ' | A-Z ' + (J(az) === J(sorted)), p1)
    /* 2: press People's heading, and where an arrow would stand */
    const hb = await boxOf(s, '.od-head .adm-sub')
    await s.page.mouse.click(hb.x + 30, hb.y - (await s.page.evaluate(() => scrollY)) + hb.h / 2); await sleep(400)
    await s.page.mouse.click(hb.x - 10, hb.y - (await s.page.evaluate(() => scrollY)) + hb.h / 2); await sleep(400)
    const m2 = C(await map(s))
    const tag = await s.page.evaluate(() => { const h = document.querySelector('.od-head .adm-sub'); return { tag: h.tagName, role: h.getAttribute('role'), btn: !!h.closest('button'), tab: h.tabIndex, text: h.textContent } })
    row('PU-D.2 People heading is plain', m2 === m0 && !tag.btn ? 'PASS' : 'FAIL', 'after 2 presses same page ' + (m2 === m0) + ' heading ' + J(tag), await pShot(s, 'PU-2-after-heading-press', { maxH: 400 }))
    /* 3: open/close 142 then 150 */
    await foldTap(s, 142); const a = await map(s); const pa = await pShot(s, 'PU-3a-142-open', { maxH: 600, keepScroll: true })
    await foldTap(s, 142); const b = await map(s)
    await foldTap(s, 150); const c = await map(s); const pc = await pShot(s, 'PU-3b-150-open', { maxH: 900 })
    await foldTap(s, 150); const d = await map(s)
    row('PU-D.3 folds open and close', has(a, /^FOLD:▾ 142 · 61 people/) && rowsIn(a, 'f').length === 61 && C(b) === m0 && has(c, /^FOLD:▾ 150 · 1 person/) && J(rowsIn(c, 'f')) === J(['Mako']) && C(d) === m0 ? 'PASS' : 'FAIL',
      `142 open: ${rowsIn(a, 'f').length} rows; closed same ${C(b) === m0}; 150 open ${J(rowsIn(c, 'f'))}; closed same ${C(d) === m0}`, [pa, pc])
    /* 4: Filter open/close three ways */
    const fs = []
    await hit(s, '#accFilter', 300); fs.push(await vis(s, '#accFilterPanel').count()); const pf = await shotEl(s, 'PU-4a-filter-open', '#accTop', 200)
    await hit(s, '#accFilter', 300); fs.push(await vis(s, '#accFilterPanel').count())
    await hit(s, '#accFilter', 300); fs.push(await vis(s, '#accFilterPanel').count())
    await s.page.mouse.click(300, 600); await sleep(300); fs.push(await vis(s, '#accFilterPanel').count())
    await hit(s, '#accFilter', 300); fs.push(await vis(s, '#accFilterPanel').count())
    await s.page.keyboard.press('Escape'); await sleep(300); fs.push(await vis(s, '#accFilterPanel').count())
    const foc = await focusNow(s)
    row('PU-D.4 Filter closes by button, outside, Escape; focus back', J(fs) === J([1, 0, 1, 0, 1, 0]) && /accFilter/.test(foc) ? 'PASS' : 'FAIL', `panel open seq ${J(fs)}; focus after Escape ${foc}`, pf)
    /* 5: Pilots */
    await filterOpen(s); await hit(s, '#accFilterPanel [data-ftick="seat:Pilots"]', 300)
    const panelStill = await vis(s, '#accFilterPanel').count()
    await filterClose(s)
    m = await map(s); const p5 = await pShot(s, 'PU-5a-pilots', { maxH: 500 })
    const fBtn = await s.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b.textContent.trim() + (b.classList.contains('on') ? '*lit' : '') })
    const show = m.toks.find(k => k.startsWith('SHOWING:'))
    const showAfterHead = m.toks.indexOf(show) === m.toks.findIndex(k => k.startsWith('HEAD:')) + 1
    await hit(s, '#accShowingClear', 400)
    const m5b = await map(s)
    row('PU-D.5 Pilots tick, Showing line, its Clear', panelStill && /Filter · 1\*lit/.test(fBtn) && show === 'SHOWING:Showing 6 of 11 · Clear' && showAfterHead && C(m5b) === m0 && !(await ticks(s)).length ? 'PASS' : 'FAIL',
      `panel stayed ${panelStill}; button ${fBtn}; ${show} under heading ${showAfterHead}; after Clear same page ${C(m5b) === m0}, ticks ${J(await ticks(s))}`, [p5, await pShot(s, 'PU-5b-cleared', { maxH: 300 })])
    /* 6, 7 */
    await find(s, 'Osprey'); m = await map(s)
    const p6 = await pShot(s, 'PU-6-osprey')
    row('PU-D.6 Osprey alone', J(seq(m)) === J(['TOP[Osprey|Filter|add]', 'HEAD:People · 10', 'COLS', 'p']) && J(rowsIn(m, 'p')) === J(['Osprey']) ? 'PASS' : 'FAIL', C(m), p6)
    await clearFind(s); m = await map(s)
    row('PU-D.7 cleared by deleting the letters', C(m) === m0 ? 'PASS' : 'FAIL', C(m), await pShot(s, 'PU-7-cleared', { maxH: 500 }))
    /* 8: Osprey's row, Cancel; Kestrel's own row */
    await rowTap(s, 'Osprey'); const r8 = await openRow(s); const p8 = await pShot(s, 'PU-8a-osprey-open', { maxH: 700 })
    await hit(s, '#accEdCancel', 400); const closed = !(await openRow(s))
    const own = await s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Kestrel'); const b = r.querySelector('.acc-tap'); return { disabled: b.disabled, title: b.title, text: r.textContent.replace(/\s+/g, ' ').trim().slice(0, 120), you: r.querySelector('.acc-tag.you')?.textContent ?? null } })
    const kb = vis(s, '#page-admin [data-testid="acc-groups"] .acc-row[data-person]').filter({ hasText: /^Kestrel/ }).first()
    await kb.hover(); await sleep(300); await kb.click({ force: true }).catch(() => {}); await sleep(400)
    const afterOwn = await openRow(s)
    const p8b = await shotEl(s, 'PU-8b-own-row', kb, 6)
    row('PU-D.8 a row opens and cancels; own row "you", not openable, hover words', r8?.name === 'Osprey' && closed && own.disabled && own.you === 'you' && own.title === 'Your own account — another admin can change it' && !afterOwn ? 'PASS' : 'FAIL',
      `opened ${r8?.name} short=${r8?.short}; closed ${closed}; own ${J(own)}; press opened ${J(afterOwn)}`, [p8, p8b])
    /* 9 */
    await hit(s, '#accAddOpen', 500); const op = await vis(s, '#accAddOpen').count(); const form = await vis(s, '#accAddBlock').count()
    const p9 = await pShot(s, 'PU-9a-add-open', { maxH: 700 })
    await hit(s, '#accAddCancel', 400)
    row('PU-D.9 Add opens, opener leaves, Cancel brings it back', !op && form && await vis(s, '#accAddOpen').count() && !(await vis(s, '#accAddBlock').count()) ? 'PASS' : 'FAIL', `opener while open ${op}; form ${form}; after Cancel opener ${await vis(s, '#accAddOpen').count()}`, p9)
    /* 10 archive Merlin */
    await rowTap(s, 'Merlin'); await hit(s, '#accEdArchive', 600); if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 600)
    const note10 = await waitNote(s)
    m = await map(s); const p10 = await pShot(s, 'PU-10a-archived', { maxH: 700 })
    const sq = seq(m)
    const okArch = J(sq) === J(['TOP[|Filter|add]', 'WAITING', 'NOWAIT', 'RULE', 'HEAD:People · 9', 'COLS', 'p', 'ARCH:▸ Archived · 1', 'RULE', 'FOLD:▸ 142 · 61 people', 'FOLD:▸ 150 · 1 person'])
    await archTap(s); const mo = await map(s); const p10b = await pShot(s, 'PU-10b-archived-open', { maxH: 800 })
    await rowTap(s, 'Merlin', 'a'); const ar = await openRow(s); const p10c = await pShot(s, 'PU-10c-archived-row', { maxH: 900 })
    await rowTap(s, 'Merlin', 'a'); const ar2 = await openRow(s)
    await archTap(s); const mf = await map(s)
    row('PU-D.10 archive, Archived line placed, opened, row, folded', okArch && J(rowsIn(mo, 'a')) === J(['Merlin']) && ar?.name === 'Merlin' && !ar2 && has(mf, /^ARCH:▸ Archived · 1/) ? 'PASS' : 'FAIL',
      `note "${note10}"; ${C(m)}; open: ${C(mo)}; row ${J(ar?.btns)}; closed ${!ar2}; folded ${has(mf, /^ARCH:▸/)}`, [p10, p10b, p10c])
    /* 11 restore */
    await archTap(s); await rowTap(s, 'Merlin', 'a')
    const dt = await pickDate(s, '#accArPostIn')
    await hit(s, '#accArRestore', 300); const n11 = await waitNote(s); await sleep(600)
    m = await map(s)
    row('PU-D.11 restore', !has(m, /^ARCH/) && has(m, /^HEAD:People · 10$/) && rowsIn(m, 'p').includes('Merlin') ? 'PASS' : 'FAIL', `date ${J(dt)}; note "${n11}"; ${C(m)}`, await pShot(s, 'PU-11-restored', { maxH: 600 }))
    /* throughout: no sideways scroll; the top bar opaque over the list while scrolling */
    await s.page.mouse.move(700, 500); await s.page.mouse.wheel(0, 600); await sleep(400)
    /* the bar's own painted background: the first ancestor of the element at the bar's point (over the list's column) with a fill */
    const bar = await s.page.evaluate(() => { const l = document.querySelector('#accTop').getBoundingClientRect(); let at = document.elementFromPoint(l.left + 40, 20); const hit = at ? (at.id || at.className || at.tagName).toString().slice(0, 40) : null; let bg = null; for (let e = at; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(c)) { bg = c + ' on ' + (e.id || e.className || e.tagName).toString().slice(0, 30); break } } return { hit, inList: !!(at && at.closest('#page-admin')), bg, sy: Math.round(scrollY), wide: document.documentElement.scrollWidth > innerWidth + 1 } })
    const pbar = await shot(s, 'PU-12-scrolled-topbar', { x: 0, y: 0, w: 1536, h: 260 })
    row('PU-D.throughout no sideways scroll; top bar opaque while scrolled', !bar.wide && bar.sy > 0 && !bar.inList && bar.bg && !/rgba\(\d+, \d+, \d+, 0\.\d+\)/.test(bar.bg) ? 'PASS' : 'FAIL', J(bar), pbar)
    row('PU-D errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U01 ---------------- */
if (want('u01')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'saber'); const res = {}; const pics = []
    for (const n of [142, 149, 150]) {
      await pick(s, n); await users(s); const m = await map(s); res[n] = C(m)
      pics.push(await pShot(s, `U01-1-saber-${n}`, { maxH: 420 }))
    }
    const ok = /HEAD:People · 61 \/ COLS \/ p\[61 rows/.test(res[142]) && /HEAD:People · 10 \/ COLS \/ p\[Condor.*Shrike\]/.test(res[149]) && /HEAD:People · 1 \/ COLS \/ p\[Mako\]/.test(res[150])
      && Object.values(res).every(r => /^TOP\[\|Filter\|add\] \/ WAITING \/ NOWAIT \/ RULE \/ HEAD/.test(r) && !/ARCH/.test(r) && /RULE \/ FOLD:▸.*FOLD:▸/.test(r))
    row('U01 counts, Waiting, folds, no Archived', ok ? 'PASS' : 'FAIL', J(res), pics)
    const who = {}
    for (const u of ['saber', 'hunter', 'ranger', 'kestrel', 'osprey', 'mako']) { await as(s, u); who[u] = { bar: await barSq(s), badge: await badge(s) } }
    const homes = { saber: '142', hunter: '142', ranger: '142', kestrel: '149', osprey: '149', mako: '150' }
    row('U01 the six sign in to their homes', Object.entries(homes).every(([u, h]) => who[u].bar === h) ? 'PASS' : 'FAIL', J(who), await shot(s, 'U01-2-mako-signed-in', { x: 0, y: 0, w: 1536, h: 120 }))
    row('U01 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U02 ---------------- */
if (want('u02')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'saber'); await pick(s, 142); await users(s)
    let m = await map(s); const m0 = C(m)
    row('U02.1 Saber on 142: order, folds 149 then 150; C2 RECORD', /RULE \/ FOLD:▸ 149 · 10 people \/ FOLD:▸ 150 · 1 person$/.test(m0) && /^TOP\[\|Filter\|add\] \/ WAITING \/ NOWAIT \/ RULE \/ HEAD:People · 61/.test(m0) ? 'PASS' : 'FAIL',
      m0 + ' | C2: folds open by themselves? ' + (has(m, /FOLD:▾/) ? 'YES' : 'no, every fold closed'), await pShot(s, 'U02-1-saber-142', { maxH: 300, from: 'bar' }))
    await find(s, 'Osprey'); m = await map(s)
    row('U02.2 Osprey on 142', J(seq(m)) === J(['TOP[Osprey|Filter|add]', 'FOLD:▾ 149 · 10 people', 'f']) && J(rowsIn(m, 'f')) === J(['Osprey']) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U02-2-osprey'))
    await clearFind(s); m = await map(s)
    row('U02.3 cleared', C(m) === m0 ? 'PASS' : 'FAIL', C(m))
    await pick(s, 150); await users(s); m = await map(s)
    row('U02.4 Saber on 150', /HEAD:People · 1 \/ COLS \/ p\[Mako\] \/ RULE \/ FOLD:▸ 142 · 61 people \/ FOLD:▸ 149 · 10 people$/.test(C(m)) ? 'PASS' : 'FAIL', C(m), await pShot(s, 'U02-4-saber-150'))
    await as(s, 'mako'); await users(s); m = await map(s)
    const mk_ = await s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')][0]; const b = r?.querySelector('.acc-tap'); return { text: r?.textContent.replace(/\s+/g, ' ').trim().slice(0, 80), disabled: b?.disabled, you: r?.querySelector('.acc-tag.you')?.textContent ?? null } })
    row('U02.5 Mako on 150: own row "you", not openable; folds order RECORD', /HEAD:People · 1 \/ COLS \/ p\[Mako\]/.test(C(m)) && mk_.disabled && mk_.you === 'you' ? 'PASS' : 'FAIL', C(m) + ' | own ' + J(mk_), await pShot(s, 'U02-5-mako-150'))
    await find(s, 'Mako'); const ma = await map(s)
    await find(s, 'zzqq'); const mz = await map(s); const pz = await pShot(s, 'U02-6-mako-zzqq')
    await clearFind(s)
    row('U02.6 Mako: "Mako" People only; "zzqq" Nobody matches alone', J(seq(ma)) === J(['TOP[Mako|Filter|add]', 'HEAD:People · 1', 'COLS', 'p']) && J(seq(mz)) === J(['TOP[zzqq|Filter|add]', 'NOMATCH']) ? 'PASS' : 'FAIL', C(ma) + ' || ' + C(mz), [await pShot(s, 'U02-6a-mako-mako').catch(() => null), pz])
    row('U02 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U03 ---------------- */
if (want('u03')) {
  const s = await mk({ state: W('world.json') })
  try {
    const grid = {}; const pics = []
    for (const u of ['saber', 'hunter', 'ranger', 'kestrel', 'osprey', 'mako']) {
      await as(s, u); const off = await offers(s); grid[u] = { offers: off }
      for (const n of [142, 149, 150]) {
        const can = off.some(o => o.startsWith(String(n))) || (off[0] || '').includes('bar ' + n)
        if (!can) { grid[u][n] = 'no access (not offered)'; continue }
        if (await vis(s, '#sqnMenuBtn').count()) await pick(s, n)
        if (!(await vis(s, '#topnav a[data-page="admin"]').count())) {
          const nav = await s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.textContent.trim()))
          grid[u][n] = 'no Users: no Admin in the top bar; nav ' + J(nav) + ' | usersList ' + (await vis(s, '#accTop').count())
          pics.push(await shot(s, `U03-0-${u}-${n}-topbar`, { x: 0, y: 0, w: 1536, h: 80 }))
          continue
        }
        await go(s, 'admin'); await sleep(400)
        if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 400)
        const cards = await adminCards(s)
        const hasUsers = cards.some(c => /^Users/.test(c))
        let extra = ''
        if (hasUsers) { await adminCat(s, 'Users'); const m = await map(s); extra = m.none ? 'no list' : 'list: ' + C(m).slice(0, 120) }
        else { const t = await s.page.evaluate(() => document.querySelector('#page-admin')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) ?? null); extra = 'Admin shows: ' + t + ' | usersList ' + (await vis(s, '#accTop').count()) }
        grid[u][n] = (hasUsers ? 'Users' : 'no Users') + ' cards=' + J(cards) + ' ' + extra
        if (!hasUsers) pics.push(await shot(s, `U03-0-${u}-${n}-admin`, { x: 0, y: 0, w: 1536, h: 500 }))
      }
    }
    const exp = { saber: ['Users', 'Users', 'Users'], hunter: ['Users', 'Users', 'no Users'], ranger: ['no Users', 'no Users', 'no Users'], kestrel: ['no access', 'Users', 'no access'], osprey: ['no access', 'no Users', 'no access'], mako: ['no access', 'no access', 'Users'] }
    const bad = []
    for (const [u, e] of Object.entries(exp)) [142, 149, 150].forEach((n, i) => { if (!String(grid[u][n]).startsWith(e[i])) bad.push(`${u}@${n}: want ${e[i]} got ${String(grid[u][n]).slice(0, 60)}`) })
    for (const [u, g] of Object.entries(grid)) say(`  grid ${u}: ${J(g)}`)
    row('U03 matrix who reaches Users', bad.length ? 'FAIL' : 'PASS', bad.length ? J(bad) : J(Object.fromEntries(Object.entries(grid).map(([u, g]) => [u, [142, 149, 150].map(n => String(g[n]).split(' ')[0] + (String(g[n]).startsWith('no Users') ? '' : ''))]))), pics)
    for (const [u, g] of Object.entries(grid)) for (const n of [142, 149, 150]) if (String(g[n]).startsWith('no Users')) row(`U03 RECORD ${u} on ${n} Admin shows`, 'RECORD', g[n])
    /* Hunter on 149 */
    await as(s, 'hunter'); await pick(s, 149); await users(s)
    let m = await map(s); const h149 = C(m)
    await find(s, 'Ranger'); const mr = await map(s)
    await find(s, 'zzqq'); const mz = await map(s)
    await clearFind(s)
    const own = await s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Hunter'); const b = r?.querySelector('.acc-tap'); return { text: r?.textContent.replace(/\s+/g, ' ').trim().slice(0, 90), disabled: b?.disabled, you: r?.querySelector('.acc-tag.you')?.textContent ?? null } })
    row('U03 Hunter on 149: Kestrel\'s page, Ranger under 142, zzqq alone, own row "you"', /RULE \/ FOLD:▸ 142 · 61 people \/ FOLD:▸ 150 · 1 person$/.test(h149) && J(seq(mr)) === J(['TOP[Ranger|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && J(rowsIn(mr, 'f')) === J(['Ranger']) && J(seq(mz)) === J(['TOP[zzqq|Filter|add]', 'NOMATCH']) && own.disabled && own.you === 'you' ? 'PASS' : 'FAIL',
      `${h149} || ${C(mr)} || ${C(mz)} || own ${J(own)}`, [await pShot(s, 'U03-1-hunter-149', { maxH: 500 })])
    /* home man vs foreign man on 149, as Hunter */
    await find(s, 'Osprey'); await rowTap(s, 'Osprey', 'p'); const ho = await openRow(s); await hit(s, '#accEdCancel', 300)
    await find(s, 'Ranger'); await rowTap(s, 'Ranger', 142); const fo = await openRow(s); const pfo = await pShot(s, 'U03-2-hunter-149-ranger-short', { maxH: 500 }); await hit(s, '#accEdCancel', 300).catch(() => {})
    await clearFind(s)
    row('U03 Hunter on 149: home man whole row, foreign man short row', ho && !ho.short && fo && fo.short ? 'PASS' : 'FAIL', `Osprey short=${ho?.short} btns ${J(ho?.btns)}; Ranger short=${fo?.short} lines ${J(fo?.lines)} btns ${J(fo?.btns)}`, pfo)
    /* Hunter on 142 */
    await pick(s, 142); await users(s); m = await map(s)
    await find(s, 'Osprey'); const m2 = await map(s)
    await rowTap(s, 'Osprey', 149); const o2 = await openRow(s); await hit(s, '#accEdCancel', 300).catch(() => {})
    await find(s, 'Ranger'); await rowTap(s, 'Ranger', 'p'); const r2 = await openRow(s); await hit(s, '#accEdCancel', 300).catch(() => {})
    await clearFind(s)
    row('U03 Hunter on 142: folds 149, 150; Osprey under 149 short; Ranger whole', /FOLD:▸ 149 · 10 people \/ FOLD:▸ 150 · 1 person$/.test(C(m)) && J(seq(m2)) === J(['TOP[Osprey|Filter|add]', 'FOLD:▾ 149 · 10 people', 'f']) && o2?.short && r2 && !r2.short ? 'PASS' : 'FAIL',
      `${C(m).slice(-60)} || ${C(m2)} || Osprey short ${o2?.short}; Ranger short ${r2?.short}`, await pShot(s, 'U03-3-hunter-142'))
    /* Saber: home man whole, foreign short on 149 */
    await as(s, 'saber'); await pick(s, 149); await users(s)
    await find(s, 'Saber'); await rowTap(s, 'Saber', 142); const sb = await openRow(s); const psb = await pShot(s, 'U03-4-saber-149-own-short', { maxH: 500 }); await hit(s, '#accEdCancel', 300).catch(() => {})
    await find(s, 'Osprey'); await rowTap(s, 'Osprey', 'p'); const so = await openRow(s); await hit(s, '#accEdCancel', 300).catch(() => {})
    await clearFind(s)
    row('U03 Saber on 149: Saber himself under 142 (short row or "you"), Osprey whole', so && !so.short ? 'PASS' : 'FAIL', `Saber under 142: ${J(sb)}; Osprey short=${so?.short}`, psb)
    /* Kestrel gives Mako Plan of 149 */
    await as(s, 'kestrel'); await users(s)
    await foldTap(s, 150); await rowTap(s, 'Mako', 150); const mko = await openRow(s)
    await hit(s, lineBtn(149, 'plan'), 300); const pmk = await pShot(s, 'U03-5-kestrel-mako-plan', { maxH: 900 })
    await hit(s, '#accEdSave', 300); const nmk = await waitNote(s); await sleep(600)
    await as(s, 'mako'); const offM = await offers(s)
    let maOn = 'not offered'
    if (offM.some(o => o.startsWith('149'))) { await pick(s, 149); await go(s, 'admin'); if (await vis(s, '.adm-back').count()) await hit(s, '.adm-back', 400); const cards = await adminCards(s); maOn = J(cards); if (cards.some(c => /^Users/.test(c))) { await adminCat(s, 'Users'); maOn += ' ' + C(await map(s)) } }
    const pm = await pShot(s, 'U03-6-mako-149', { maxH: 600 })
    row('U03 Mako with Plan of 149: Users is his; 150 fold before 142; 142 closed', /Users/.test(maOn) && /FOLD:▸ 150 · 1 person \/ FOLD:▸ 142 · 61 people$/.test(maOn) && !offM.some(o => o.startsWith('142')) ? 'PASS' : 'FAIL',
      `Kestrel opened Mako short=${mko?.short} lines ${J(mko?.lines)}; note "${nmk}"; Mako offered ${J(offM)}; on 149: ${maOn}`, [pmk, pm])
    await as(s, 'kestrel'); await users(s)
    /* Mako now on People (Plan holder) */
    const onP = rowsIn(await map(s), 'p').includes('Mako')
    if (onP) await rowTap(s, 'Mako', 'p'); else { await foldTap(s, 150); await rowTap(s, 'Mako', 150) }
    await hit(s, lineBtn(149, 'none'), 300); await hit(s, '#accEdSave', 300); const nn = await waitNote(s); await sleep(600)
    await as(s, 'mako'); const offM2 = await offers(s)
    row('U03 Kestrel sets Mako to None: Mako no longer reaches 149', !offM2.some(o => o.startsWith('149')) ? 'PASS' : 'FAIL', `Mako was on People ${onP}; note "${nn}"; offered after ${J(offM2)}`)
    row('U03 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
