// p-d - walker P, U4: U22-U25, an open row and the search (phone WebKit 402, touch). ONLY=U22,...
import { say, close, closeAll, sleep, tap, signIn, signOut, users, pick, openRow, rowSel, foldSel, foldUnit, lineBtn, PID, shot, dump, barSq, offered, openBurger, closeBurger } from './p-lib.mjs'
import { open, tree, typeFind, clearX, shotU, pressU, pidByName, archRowSel, ck, rec, pickDate, noteNow, shownCount } from './p-more.mjs'
say('p-d v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const short = t => t.replace(/([PF])\[([^\]]*)\]/g, (m, k, x) => { const a = x.split(','); return a.length > 6 ? `${k}[${a.length} rows]` : m })
const NOMATCH = 'TOP | NOMATCH'
const pressed = (w, num) => w.page.evaluate(num => [...document.querySelectorAll(`.acc-edit [aria-label="Access to ${num}"] button[data-line]`)].find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.line ?? null, String(num))
const subOf = (w, pid, unit) => w.page.evaluate(([pid, unit]) => { const r = document.querySelector(`[data-testid="acc-folds"] [data-unit="${unit}"] .acc-row[data-person="${pid}"], [data-testid="acc-groups"] .acc-row[data-person="${pid}"]`); return r?.querySelector('.acc-sub')?.textContent.replace(/\s+/g, ' ').trim() ?? null }, [pid, unit])
const editors = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].map(e => ({ id: e.dataset.editing || e.dataset.restoring || e.dataset.approving, shown: e.getBoundingClientRect().width > 1, unsaved: e.dataset.unsaved || null })))
const notes = async w => ({ toast: await noteNow(w), grey: await w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-note, #page-admin .adm-note')].filter(e => e.getBoundingClientRect().width > 1 && !/Nobody|Makes his Quals|Filled from|Goes:/.test(e.textContent)).map(e => e.textContent.trim().slice(0, 80))) })

/* ---------------- U22 */
if (run('U22')) {
  for (const who of ['ad2', 'ad9']) {
    const w = await open('wait', who, who === 'ad2' ? 149 : null)
    try {
      const u142 = await foldUnit(w, 142)
      const hold = async () => { if (!(await w.page.locator(`${foldSel(u142)}[aria-expanded="true"]`).count())) await tap(w, foldSel(u142), 500); await tap(w, rowSel(PID.us, u142), 600); await tap(w, lineBtn(149, 'none'), 400) }
      await hold(); const r1 = await openRow(w); const p1 = await shotU(w, `U22-${who}-1-ranger-none`, { top: false })
      await typeFind(w, 'zzqq'); const t2 = await tree(w); const n2 = await notes(w); const p2 = await shotU(w, `U22-${who}-2-zzqq`)
      await clearX(w); const t3 = await tree(w); const r3 = await openRow(w); const pr3 = await pressed(w, 149); const p3 = await shotU(w, `U22-${who}-3-cleared`, { top: false })
      await tap(w, '#accEdCancel', 500); const s3 = await subOf(w, PID.us, u142)
      ck(`U22 (${who}) 1-3: Ranger's unsaved None survives "zzqq" (one line, no note, nothing saved); clear → ▾142 open, row with None; Cancel → View kept`,
        r1?.unsaved && t2 === NOMATCH && !n2.toast && !n2.grey.length && /FOLD:▾ 142 · 61 people \| F\[[^\]]*\]/.test(t3) && r3?.pid === PID.us && pr3 === 'none' && /also views 149/.test(s3 || ''),
        { unsaved: r1?.unsaved, t2, n2, t3: short(t3).slice(-120), reopened: r3?.pid, picked: pr3, afterCancel: s3 }, [p1, p2, p3])
      await hold(); await typeFind(w, 'Osprey'); const t4 = await tree(w); const n4 = await notes(w); await clearX(w); const r4 = await openRow(w); const pr4 = await pressed(w, 149)
      ck(`U22 (${who}) 4: "Osprey" hides 142, People with Osprey, no note; clear → as step 3`, /HEAD:People · 10 \| COLS \| P\[Osprey\]$/.test(t4) && !/FOLD/.test(t4) && !n4.toast && r4?.pid === PID.us && pr4 === 'none', { t4, n4, back: r4?.pid, pr4 })
      if (who === 'ad2') {
        await typeFind(w, 'zzqq'); await clearX(w); await tap(w, '#accEdSave', 900); const n5 = await noteNow(w)
        await tap(w, rowSel(PID.us, u142), 600); const pr5 = await pressed(w, 149); await tap(w, '#accEdCancel', 400)
        await signOut(w); await signIn(w, 'us'); await openBurger(w); if (await w.page.locator('#drawerSqnBtn:visible').count()) await tap(w, '#drawerSqnBtn', 500); const off = await offered(w); await closeBurger(w)
        ck('U22 (ad2) 5: after clearing, Save → "Saved"; reopen None; Ranger no longer reaches 149', n5 === 'Saved' && pr5 === 'none' && !off.some(x => x.startsWith('149')), { n5, pr5, rangerOffered: off })
        await signOut(w); await signIn(w, 'ad9'); await users(w)
        await typeFind(w, 'Ranger'); const ux = await foldUnit(w, 142); await tap(w, rowSel(PID.us, ux), 600); await tap(w, lineBtn(149, 'view'), 300); await tap(w, '#accEdSave', 900); const nb = await noteNow(w); await clearX(w)
        say('  U22 clean-up: Kestrel gave Ranger View back:', nb)
        /* 6: the Add form filled and a Give access open, then a held short row, through a search */
        await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walkhold'); await w.page.locator('#accAddIni').fill('WH')
        await tap(w, '[data-approve]', 600); await w.page.locator('#apvIni').fill('NZ').catch(() => {})
        const u = await foldUnit(w, 142); if (!(await w.page.locator(`${foldSel(u)}[aria-expanded="true"]`).count())) await tap(w, foldSel(u), 500)
        await tap(w, rowSel(PID.us, u), 600); await tap(w, lineBtn(149, 'none'), 300)
        const ed6 = await editors(w)
        await typeFind(w, 'zzqq'); const t6 = await tree(w); const p6 = await shotU(w, 'U22-6-all-held-zzqq'); await clearX(w)
        const v6 = { cs: await w.page.inputValue('#accAddCs'), apv: await w.page.inputValue('#apvIni').catch(() => null), row: (await openRow(w))?.pid, pick: await pressed(w, 149), editors: await editors(w) }
        ck('U22.6 Add form and Give access typing survive with the held row', v6.cs === 'Walkhold' && v6.apv === 'NZ', { before: ed6, t6, after: v6 }, [p6])
        rec('U22.6 which editors stand after the clear (one opened row a page; Give access is its own)', v6)
      }
    } finally { done(w); await close(w) }
  }
}

/* ---------------- U23 */
if (run('U23')) {
  const w = await open('world')
  try {
    const hideOsp = async () => { await tap(w, rowSel(PID.us9), 600); await w.page.locator('#accEdName').fill('walk9@mail'); await sleep(200) }
    await hideOsp(); await typeFind(w, 'Ranger'); const t1 = await tree(w); const n1 = await notes(w); const p1 = await shotU(w, 'U23-1-osprey-held-ranger')
    await clearX(w); const v2 = await w.page.inputValue('#accEdName').catch(() => null); const r2 = await openRow(w); const p2 = await shotU(w, 'U23-2-cleared', { top: false })
    await tap(w, '#accEdCancel', 400); await tap(w, rowSel(PID.us9), 600); const v2b = await w.page.inputValue('#accEdName'); await tap(w, '#accEdCancel', 400)
    ck('U23.1-2 Osprey\'s typed sign-in held through "Ranger" (People, its heads and editor gone; no note); clear → back with walk9@mail; Cancel/reopen → us9',
      t1 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && !n1.toast && !n1.grey.length && r2?.pid === PID.us9 && v2 === 'walk9@mail' && v2b === 'us9', { t1, n1, v2, v2b }, [p1, p2])
    await hideOsp(); await typeFind(w, 'Ranger'); const u142 = await foldUnit(w, 142)
    const p3 = await pressU(w, rowSel(PID.us, u142), 'U23-3a-ranger-opens'); const r3 = await openRow(w)
    await clearX(w); const ed3 = await editors(w); const n3 = await notes(w); const t3 = await tree(w); const p3b = await shotU(w, 'U23-3b-cleared')
    rec('U23.3 Ranger opened while Osprey\'s edit is hidden; then clear (exact)', { opened: r3?.pid, short: r3?.short, editorsAfterClear: ed3, notes: n3, t3: short(t3) }, [...p3, p3b])
    ck('U23.3 Ranger opens; clear → Osprey\'s row closed, unchanged, no note', r3?.pid === PID.us && !ed3.some(e => e.id === PID.us9) && !n3.toast, { opened: r3?.pid, ed3 })
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 400)
    await tap(w, rowSel(PID.ad2), 600); const rh = await openRow(w); await tap(w, lineBtn(149, 'view'), 300)
    await typeFind(w, 'Ranger'); const t4 = await tree(w); await clearX(w); const pr4 = await pressed(w, 149); const r4 = await openRow(w)
    await tap(w, foldSel(u142), 500)
    const p4 = await pressU(w, rowSel(PID.ad2, u142), 'U23-4-hunter-copy-pressed'); const r4b = await openRow(w); const ed4 = await editors(w); const pr4b = await pressed(w, 149)
    ck('U23.4 Hunter\'s short row on People, View unsaved; "Ranger" hides it; clear → draft back; his copy under ▾142 opens afresh, People\'s closes, nothing saved',
      rh?.short && t4 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && r4?.pid === PID.ad2 && !r4.inFold && pr4 === 'view' && r4b?.inFold && ed4.filter(e => e.shown).length === 1 && pr4b !== 'view' && !(await noteNow(w)),
      { t4, draftBack: pr4, copy: { inFold: r4b?.inFold, picked: pr4b }, ed4 }, p4)
    await tap(w, '#accEdCancel', 400)
    rec('U23.5 Escape with the row hidden (desktop step)', 'NOT WALKED on P: the scenario names it for D (a keyboard step)')
    const p6 = []
    await tap(w, rowSel(PID.us9), 600); p6.push(...await pressU(w, rowSel(PID.us9), 'U23-6a-close-by-row-press')); const c1 = !(await openRow(w))
    await tap(w, rowSel(PID.us9), 600); p6.push(...await pressU(w, '#accEdCancel', 'U23-6b-close-by-cancel')); const c2 = !(await openRow(w))
    await tap(w, rowSel(PID.us9), 600); await w.page.keyboard.press('Escape'); await sleep(500); const c3 = !(await openRow(w))
    ck('U23.6 with the row in view: closes by a row press, by Cancel, by Escape', c1 && c2 && c3, { rowPress: c1, cancel: c2, escape: c3 }, p6)
  } finally { done(w); await close(w) }
}

/* ---------------- U24 */
if (run('U24')) {
  const w = await open('arch')
  try {
    const mer = await pidByName(w, 'Merlin') || 'mer9'
    await tap(w, '#accArchToggle', 400); await tap(w, archRowSel('mer9'), 600)
    await w.page.locator('#accArCs').fill('Walkmerlin'); await sleep(200)
    const d0 = await pickDate(w, '#accArPostIn', 3)
    const val = async () => ({ cs: await w.page.inputValue('#accArCs').catch(() => null), date: await w.page.evaluate(() => document.querySelector('#accArPostIn')?.dataset.value ?? null) })
    const v0 = await val()
    await typeFind(w, 'Osprey'); const t1a = await tree(w); await typeFind(w, 'zzqq'); const t1b = await tree(w); const n1 = await notes(w)
    ck('U24.1 "Osprey", then "zzqq": Archived hides; no note', !/ARCH/.test(t1a) && t1b === NOMATCH && !n1.toast, { t1a, t1b, n1 })
    await clearX(w); const v2 = await val(); const t2 = await tree(w); const p2 = await shotU(w, 'U24-2-cleared', { top: false })
    ck('U24.2 clear: Archived and Merlin\'s editor back with "Walkmerlin" and the date', JSON.stringify(v2) === JSON.stringify(v0) && /ARCH:▾ Archived · 1 \| COLS \| A\[Merlin\] \| EDIT:mer9/.test(t2), { v0, v2, t2: short(t2).slice(-120) }, [p2])
    await tap(w, '#accArchToggle', 400); await tap(w, '#accArchToggle', 400); const v3 = await val()
    ck('U24.3 fold Archived over the open editor and reopen: the typing stays', JSON.stringify(v3) === JSON.stringify(v0), v3)
    await typeFind(w, 'Merlin'); const p4 = await pressU(w, '#accArchToggle', 'U24-4-fold-during-merlin'); const t4 = await tree(w); await tap(w, '#accArchToggle', 400); const v4 = await val()
    ck('U24.4 "Merlin"; fold → ▸ Archived · 1, no "Nobody matches."; reopen → both fields kept', t4 === 'TOP | ARCH:▸ Archived · 1' && JSON.stringify(v4) === JSON.stringify(v0), { t4, v4 }, p4)
    await typeFind(w, 'Walkmerlin'); const t5 = await tree(w); const p5 = await shotU(w, 'U24-5-search-unsaved-name'); await clearX(w); const v5 = await val()
    rec('U24.5 searching the unsaved new name "Walkmerlin" (expected "Nobody matches.")', { t5, afterClear: v5 }, [p5])
    ck('U24.5 clear → the typing stays', JSON.stringify(v5) === JSON.stringify(v0), v5)
    await tap(w, '#accArSave', 900); const n6 = await noteNow(w)
    await typeFind(w, 'Merlin'); const t6 = await tree(w)
    if (!(await w.page.locator('#accArCs:visible').count())) { if (await w.page.locator('#accArchToggle[aria-expanded="false"]').count()) await tap(w, '#accArchToggle', 400); await tap(w, archRowSel('mer9'), 600) }
    await w.page.locator('#accArCs').fill('Walkhawk'); await tap(w, '#accArSave', 900); const n6b = await noteNow(w); const t6b = await tree(w); const p6 = await shotU(w, 'U24-6-walkhawk-under-merlin')
    await clearX(w); const t6c = await tree(w); const v6 = await val()
    ck('U24.6 "Save name" → "Renamed Walkmerlin"; "Merlin" still finds him; rename to Walkhawk under "Merlin" → Archived goes, no note', n6 === 'Renamed Walkmerlin' && /A\[Walkmerlin\]/.test(t6) && /Renamed Walkhawk/.test(n6b) && !/ARCH/.test(t6b), { n6, t6, n6b, t6b, t6c: short(t6c).slice(-100) }, [p6])
    rec('U24.6 after clearing: Walkhawk and the chosen date', v6)
    if (await w.page.locator('#accArCancel:visible').count()) await tap(w, '#accArCancel', 400)
    if (await w.page.locator('#accArchToggle[aria-expanded="false"]').count()) await tap(w, '#accArchToggle', 400)
    await tap(w, archRowSel('mer9'), 600); const v7 = await val()
    ck('U24.7 Cancel and reopen: the saved name stays; the unsaved date dropped', v7.cs === 'Walkhawk' && v7.date !== v0.date, { v7, chosenBefore: v0.date })
    await w.page.locator('#accArCs').fill('Merlin'); await tap(w, '#accArSave', 900); const n8 = await noteNow(w)
    ck('U24.8 clean up: renamed back to Merlin', /Renamed Merlin/.test(n8), n8)
  } finally { done(w); await close(w) }
}

/* ---------------- U25 */
if (run('U25')) {
  for (const who of ['ad2', 'ad9']) {
    const w = await open('world', who, who === 'ad2' ? 149 : null)
    try {
      const u142 = await foldUnit(w, 142)
      const setup = async (pick = 'none') => { if (!(await w.page.locator(`${foldSel(u142)}[aria-expanded="true"]`).count())) await tap(w, foldSel(u142), 500); await tap(w, rowSel(PID.us, u142), 600); if (pick) await tap(w, lineBtn(149, pick), 300) }
      await setup()
      await typeFind(w, 'Saber'); const t1 = await tree(w)
      const p2 = await pressU(w, foldSel(u142), `U25-${who}-2-fold-over-row`); const t2 = await tree(w); const n2 = await notes(w); const ed2 = await editors(w)
      await clearX(w); const t3 = await tree(w)
      await tap(w, foldSel(u142), 500); await tap(w, rowSel(PID.us, u142), 600); const pr4 = await pressed(w, 149); await tap(w, '#accEdCancel', 400)
      ck(`U25 (${who}) 1-4: "Saber" ▾142 on Saber alone; pressing ▾142 folds, no note, cancels Ranger's choice; clear → ▸142 stays folded; reopen → View`,
        t1 === 'TOP | FOLD:▾ 142 · 61 people | F[Saber]' && t2 === 'TOP | FOLD:▸ 142 · 61 people' && !n2.toast && !ed2.length && /FOLD:▸ 142 · 61 people/.test(t3) && pr4 === 'view',
        { t1, t2, n2, ed2, t3: short(t3).slice(-70), pr4 }, p2)
      await setup(); const p5 = await pressU(w, foldSel(u142), `U25-${who}-5-fold-in-view`); const ed5 = await editors(w); await tap(w, foldSel(u142), 500); await tap(w, rowSel(PID.us, u142), 600); const pr5 = await pressed(w, 149); await tap(w, '#accEdCancel', 400)
      await setup(null); await tap(w, foldSel(u142), 500); const ed6 = await editors(w)
      await typeFind(w, 'Osprey'); const t7 = await tree(w); await clearX(w)
      ck(`U25 (${who}) 5-7: the same cancel with the row in view; unchanged row closes too; "Osprey" leaves no 142 heading`, !ed5.length && pr5 === 'view' && !ed6.length && !/FOLD/.test(t7), { ed5, pr5, ed6, t7 }, p5)
    } finally { done(w); await close(w) }
  }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-d-results.json')
await closeAll()
