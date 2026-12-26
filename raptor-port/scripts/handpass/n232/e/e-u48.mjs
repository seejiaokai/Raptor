// e-u48 - U48 (the page hidden and shown again, by every road), U49 (open work when he leaves the page or the squadron -
// RECORD), and U24 step 6's road as the build has it (the page's Undo greyed for a posting, D350: the Leave War's own Undo),
// desktop, walker E of U5. Worlds: world, u24. Step 5 of U48 moves the TEST BROWSER's clock (Playwright) to 00:00:01 of
// T+1, a stand-in for a day passing. node scripts/handpass/n232/e/e-u48.mjs [u48,u49,u24b]
import { world, signIn, signOut, users, pick, go, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, noteNow, lineBtn, PID, ORIGIN } from './e-lib.mjs'
import { st, layout, layoutText, groups, G, setG, foldG, rowIn, pidByName, crop, panelPic, vis, postOut, sgDay, openPosting, undoPosting } from './e-more.mjs'
say('e-u48 v1')
const ONLY = (process.argv[2] || 'u48,u49,u24b').split(',')
const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/e/'
const head = w => w.page.evaluate(() => document.querySelector('#page-admin .od-head h4')?.textContent.trim() ?? null)
const top = w => w.page.evaluate(() => scrollTo(0, 0))
const firstFrame = async (w, name) => { await w.page.screenshot({ path: IMG + name + '.png' }); return name + '.png' }
const fast = w => w.page.evaluate(() => ({ head: document.querySelector('#page-admin .od-head h4')?.textContent.trim() ?? null, out: document.querySelector('#accOutHead')?.textContent.trim() ?? null, inc: document.querySelector('#accInHead')?.textContent.trim() ?? null, page: window.CURPAGE }))
const folds = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-group], #page-admin [data-fold], #accArchToggle')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim().replace(/\s+/g, ' ')).join(' | '))
/* the Leave War's own Undo (its top bar's, the page's Undo while the Leave War shows) */
async function lwUndo(w) { await go(w, 'leavewar'); await sleep(1200); const b = w.page.locator('#undoBtn').first(); const t = { disabled: await b.isDisabled(), title: await b.getAttribute('title') }; if (!t.disabled) { await b.click(); await sleep(1200) } return { ...t, note: await noteNow(w) } }
async function hideShow(w) {
  const other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await sleep(400)
  const hidden = await w.page.evaluate(() => document.visibilityState)
  await w.page.bringToFront(); await sleep(50)
  const shown = await w.page.evaluate(() => document.visibilityState)
  await other.close()
  return { hidden, shown }
}

if (ONLY.includes('u48')) {
  const w = await world({ phone: false, state: st('world'), clock: true })
  const p = w.page
  try {
    await signIn(w, 'ad9'); await users(w); await top(w)
    // 1 Leave War, post Raven (20 Dec 26, not the scenario's 4 Jan 27: the Leave War's grid holds 2026 only, so a 2027 posting has no greyed day whose sheet could take it back in step 2), back by the Admin tab
    const r1 = await postOut(w, 'Raven', 'overseas', '2026-12-20')
    await p.click('#topnav a[data-page="admin"]')
    const f1 = await fast(w); const pic1 = await firstFrame(w, 'U48-1-first-frame')
    await sleep(800); if (!(await vis(w, '#accTop').count())) await users(w)
    const s1 = await fast(w)
    row('U48-1', /People · 9/.test(f1.head || '') && /Outgoing · 1/.test(f1.out || '') ? 'PASS' : (/People · 9/.test(s1.head || '') && /Outgoing · 1/.test(s1.out || '') ? 'RECORD' : 'FAIL'), { sheet: r1.line, firstFrame: f1, settled: s1 }, [pic1])
    // 2 take it back on the Leave War (its own Undo), back by the browser's Back
    const u2 = await lwUndo(w)
    const op = await openPosting(w, 'Raven', '2026-12-20'); const un = op.ok ? await undoPosting(w) : null
    await p.goBack(); await sleep(300); const url = p.url(); const f2 = await fast(w).catch(() => ({})); const pic2 = await firstFrame(w, 'U48-2-after-back')
    let s2 = null
    if (!url.startsWith(ORIGIN)) { await p.goForward().catch(() => {}); await sleep(1500); if (await p.locator('#luser:visible').count()) await signIn(w, 'ad9'); await users(w); s2 = await fast(w) }
    else { await sleep(800); s2 = await fast(w) }
    const p2b = await panelPic(w, 'U48-2-users-after')
    row('U48-2', s2 && !s2.out && /People · 10/.test(s2.head || '') ? (url.startsWith(ORIGIN) ? 'PASS' : 'RECORD') : 'FAIL', { pageUndoOnLeaveWar: u2, postingSheet: op, undoPosting: un, backWentTo: url, firstFrameAfterBack: f2, usersAfter: s2 }, [pic2, p2b])
    if (!(await vis(w, '#accTop').count())) await users(w)
    // 3 another Admin section and back; another top page and back
    await foldG(w, G.oth); const fo0 = await folds(w); const t0 = layoutText(await layout(w))
    await tap(w, '.adm-back', 500).catch(() => {}); await tap(w, p.locator('#page-admin button.adm-cat').filter({ hasText: /^\s*Squadron/ }).first(), 700)
    await users(w); const t3a = layoutText(await layout(w)); const fo3a = await folds(w)
    await go(w, 'quals'); await sleep(800); await users(w); const t3b = layoutText(await layout(w)); const fo3b = await folds(w)
    const pic3 = await panelPic(w, 'U48-3-back-from-quals')
    row('U48-3', t3a === t0 && t3b === t0 ? 'PASS' : 'RECORD', { foldsBefore: fo0, afterAdminSection: fo3a, afterQuals: fo3b, same: [t3a === t0, t3b === t0] }, [pic3])
    // 4 the browser in the background (another tab in front), back
    const vs = await hideShow(w); await sleep(500)
    const t4 = layoutText(await layout(w)); const fo4 = await folds(w)
    row('U48-4', t4 === t3b ? 'PASS' : 'FAIL', { visibility: vs, folds: fo4, same: t4 === t3b, note: 'another tab brought to the front and back (the app has no idle timer of its own found in the build; the real idle of a phone goes to his look)' }, [await panelPic(w, 'U48-4-after-background')])
    await foldG(w, G.oth)
    // 5 a posting due T+1, Users hidden, midnight by the page's clock, return
    const T1 = sgDay(1)
    await postOut(w, 'Harrier', null, T1)
    await users(w); const pre = await fast(w)
    await go(w, 'quals'); await sleep(500)
    const other = await w.ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await sleep(300)
    await w.ctx.clock.setSystemTime(new Date(T1 + 'T00:00:01+08:00'))
    await p.bringToFront(); await sleep(300); await other.close()
    const day = await p.evaluate(() => new Date().toString())
    await p.click('#topnav a[data-page="admin"]')
    const f5 = await fast(w); const pic5 = await firstFrame(w, 'U48-5-first-frame-new-day')
    await sleep(800); if (!(await vis(w, '#accTop').count())) await users(w)
    const s5 = await fast(w); const L5 = await layout(w)
    const har = L5.find(x => x.k === 'row' && x.words.startsWith('Harrier'))
    row('U48-5', !f5.out && /People · 10/.test(f5.head || '') ? 'PASS' : 'FAIL', { pageClock: day, beforeMidnight: pre, firstFrame: f5, settled: s5, harrier: har?.words }, [pic5, await panelPic(w, 'U48-5-settled')])
    // 6 sign out, in as Osprey
    await signOut(w); await signIn(w, 'us9')
    const left = await p.evaluate(() => ({ users: !!document.querySelector('#accTop'), others: !!document.querySelector('#accOthers'), page: window.CURPAGE, adminTab: !!document.querySelector('#topnav a[data-page="admin"]') }))
    await p.screenshot({ path: IMG + 'U48-6-osprey.png' })
    row('U48-6', !left.users && !left.others ? 'PASS' : 'FAIL', left, ['U48-6-osprey.png'])
    row('U48-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
  } catch (e) { row('U48', 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 400)); await p.screenshot({ path: IMG + 'U48-stopped.png' }).catch(() => {}) } finally { await close(w) }
}

if (ONLY.includes('u49')) {
  const w = await world({ phone: false, state: st('world') })
  const p = w.page
  try {
    await signIn(w, 'ad'); await pick(w, 149); await users(w); await top(w)
    // 1 Hunter in the block, View; pick 142
    await tap(w, rowIn(PID.ad2, 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await pick(w, 142); const n1 = await noteNow(w); await users(w); const o1 = await openRow(w)
    const p1 = await panelPic(w, 'U49-1-on-142')
    await pick(w, 149); await users(w); const o1b = await openRow(w); const g1b = await groups(w)
    const p1b = await panelPic(w, 'U49-1-back-149')
    row('U49-1', 'RECORD', { noteAtPick: n1, on142OpenRow: o1 ? o1.pid : null, back149OpenRow: o1b ? { pid: o1b.pid, lines: o1b.lines } : null, hunterRow: g1b.oth?.rows.find(r => r.pid === PID.ad2) }, [p1, p1b])
    if (o1b) await tap(w, '#accEdCancel', 400)
    // 2 the same, then a bell line
    await tap(w, rowIn(PID.ad2, 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await tap(w, '#bellBtn, .bell, [aria-label*="otif"]', 800).catch(() => {})
    const lines = await p.evaluate(() => [...document.querySelectorAll('[data-notice], .ntc, .notice, .bell-row, .bell-item, li')].filter(e => e.getBoundingClientRect().width > 1 && /149|142|150/.test(e.textContent)).map(e => e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 8))
    await p.screenshot({ path: IMG + 'U49-2-bell.png' })
    const other = p.locator('[data-notice], .ntc, .bell-row, .bell-item').filter({ visible: true }).filter({ hasText: /142|150/ }).first()
    let after2 = null
    if (await other.count()) { const words = (await other.innerText()).replace(/\s+/g, ' '); await other.click().catch(() => {}); await sleep(1200); after2 = { tapped: words, page: await p.evaluate(() => window.CURPAGE), note: await noteNow(w), bar: await p.evaluate(() => document.querySelector('.topbar .mark')?.textContent.trim()), open: (await openRow(w))?.pid ?? null }; await p.screenshot({ path: IMG + 'U49-2-after-tap.png' }) }
    row('U49-2', 'RECORD', { bellLines: lines, after: after2 ?? 'no bell line of another squadron to tap' }, ['U49-2-bell.png'].concat(after2 ? ['U49-2-after-tap.png'] : []))
    await p.keyboard.press('Escape').catch(() => {})
    // 3 the row followed into the block by "hun", then pick 142
    await pick(w, 149); await users(w); await top(w)
    if (await vis(w, '#accEdCancel').count()) await tap(w, '#accEdCancel', 400)
    const u142 = await p.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /142/.test(b.textContent)); return b?.dataset.fold })
    await tap(w, `#page-admin [data-fold="${u142}"]`, 600); await tap(w, rowIn(PID.ad2, u142), 700); await tap(w, lineBtn(149, 'view'), 400)
    await p.fill('#accFind', 'hun'); await sleep(500); const g3 = await groups(w)
    await pick(w, 142); const n3 = await noteNow(w); await users(w); const o3 = await openRow(w); const f3 = await p.inputValue('#accFind')
    await pick(w, 149); await users(w); const o3b = await openRow(w); const f3b = await p.inputValue('#accFind')
    const p3 = await panelPic(w, 'U49-3-back-149')
    row('U49-3', 'RECORD', { inBlockBeforeLeaving: g3.oth?.rows.find(r => r.pid === PID.ad2)?.open, noteAtPick: n3, on142: { open: o3?.pid ?? null, find: f3 }, back149: { open: o3b ? { pid: o3b.pid, lines: o3b.lines } : null, find: f3b } }, [p3])
    if (o3b) await tap(w, '#accEdCancel', 400)
    await p.fill('#accFind', ''); await sleep(300)
    // 4 Raven under Outgoing with a change; Quals and back
    await postOut(w, 'Raven', 'overseas', '2027-01-04')
    await users(w); await tap(w, rowIn('rav9', 'out'), 700); await p.fill('#accGiveName', 'wkr@mail')
    await go(w, 'quals'); await sleep(800); const n4 = await noteNow(w); await users(w)
    const o4 = await openRow(w)
    const p4 = await panelPic(w, 'U49-4-back-from-quals')
    row('U49-4', 'RECORD', { noteLeaving: n4, rowOnReturn: o4 ? { pid: o4.pid, inputs: o4.inputs } : null }, [p4])
    row('U49-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
  } catch (e) { row('U49', 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 400)); await p.screenshot({ path: IMG + 'U49-stopped.png' }).catch(() => {}) } finally { await close(w) }
}

if (ONLY.includes('u24b')) {
  const w = await world({ phone: false, state: st('u24') })
  const p = w.page
  try {
    await signIn(w, 'ad9'); await users(w)
    const gannet = await pidByName(w, 'Gannet')
    await postOut(w, 'Gannet', null, '2026-12-20')
    await users(w); await tap(w, rowIn(gannet, 'out'), 700)
    const undoOnUsers = { disabled: await p.locator('#undoBtn').isDisabled(), title: await p.locator('#undoBtn').getAttribute('title') }
    const pa = await panelPic(w, 'U24-6-gannet-open-out')
    const u0 = await lwUndo(w); const op = await openPosting(w, "Gannet", "2026-12-20"); const u = { pageUndo: u0, sheet: op, undo: op.ok ? await undoPosting(w) : null }
    await users(w); await top(w)
    const g = await groups(w); const o = await openRow(w); const h = await head(w)
    const pb = await panelPic(w, 'U24-6-after-lw-undo')
    let redo = null
    await go(w, 'leavewar'); await sleep(1000)
    const rb = p.locator('#redoBtn').first(); redo = { disabled: await rb.isDisabled() }
    if (!redo.disabled) { await rb.click(); await sleep(1200) }
    await users(w); const g2 = await groups(w); const o2 = await openRow(w)
    const pc = await panelPic(w, 'U24-6-after-lw-redo')
    row('U24-6', 'RECORD', { pageUndoOnUsers: undoOnUsers, leaveWarUndo: u, after: { head: h, out: g.out?.rows.map(r => r.name) ?? null, open: o?.pid ?? null }, redo, afterRedo: { out: g2.out?.rows.map(r => r.name), open: o2?.pid ?? null } }, [pa, pb, pc])
  } catch (e) { row('U24-6', 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 400)) } finally { await close(w) }
}
dump('res-u48.json'); await closeAll()
