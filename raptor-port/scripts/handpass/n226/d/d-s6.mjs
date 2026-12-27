// d-s6 v1 (chat 226, walker D) - U22..U25: an open row and the search (a short row's unsaved access, a whole row hidden,
// an archived row's typing, folding a heading over an open row). Worlds: world.json, wait.json, arch.json.
// node scripts/handpass/n226/d/d-s6.mjs [ONLY=u22,u23,u24,u25]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  rowTap, foldTap, archTap, openRow, lineBtn, pShot, shotEl, noteNow, waitNote, pickDate, focusNow, barSq, row, want, TMP } from './d-lib.mjs'
import { selLabel, vals, ADDIDS } from './d-ops.mjs'
say('d-s6 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
const is = (m, arr) => J(seq(m)) === J(arr)
const subOf = (s, cs, where) => s.page.evaluate(({ cs, where }) => { const sc = where === 'p' ? '[data-testid="acc-groups"]' : '[data-testid="acc-folds"]'; const r = [...document.querySelectorAll(`#page-admin ${sc} .acc-row[data-person]`)].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); return r?.querySelector('.acc-sub')?.textContent.replace(/\s+/g, ' ').trim() ?? null }, { cs, where })
const lineOn = async (s, n) => (await openRow(s))?.lines.find(l => l.sq === String(n))?.on ?? null
/* any note: the toast, or a grey note line anywhere on the page outside the forms */
const anyNote = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); const c = t ? getComputedStyle(t) : null; const toast = t && c.opacity !== '0' && c.display !== 'none' && c.visibility !== 'hidden' ? t.textContent.trim() : ''; return toast })
async function offers(s) { if (!(await vis(s, '#sqnMenuBtn').count())) return ['(no picker; bar ' + (await barSq(s)) + ')']; await hit(s, '#sqnMenuBtn', 400); const r = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await s.page.keyboard.press('Escape'); await sleep(300); return r }

/* ---------------- U22 ---------------- */
if (want('u22')) {
  for (const who of ['hunter', 'kestrel']) {
    const s = await mk({ state: W('world.json') })
    try {
      await signIn(s, who); if (who === 'hunter') await pick(s, 149); await users(s)
      const setup = async () => { await foldTap(s, 142); await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'none'), 300) }
      await setup(); const o1 = await openRow(s); const p1 = await pShot(s, `U22-${who}-1-ranger-none`, { maxH: 700 }).catch(() => null)
      await find(s, 'zzqq'); await sleep(400); const n2 = await anyNote(s); const m2 = await map(s); const p2 = await pShot(s, `U22-${who}-2-zzqq`, { from: 'bar' })
      await clearFind(s); const m3 = await map(s); const o3 = await openRow(s)
      await hit(s, '#accEdCancel', 300); const sub3 = await subOf(s, 'Ranger', 142)
      row(`U22.1-3 (${who}) Ranger's unsaved None survives "zzqq" and the clear; Cancel keeps View`, o1?.short && is(m2, ['TOP[zzqq|Filter|add]', 'NOMATCH']) && !n2 && has(m3, /^FOLD:▾ 142/) && o3?.name === 'Ranger' && (await Promise.resolve(o3.lines.find(l => l.sq === '149')?.on)) === 'none' && /also views 149/.test(sub3 || '') ? 'PASS' : 'FAIL',
        `open ${J(o1?.lines)}; zzqq ${C(m2)} note "${n2}"; cleared 142 ${m3.toks.find(k => k.startsWith('FOLD:') && k.includes('142'))} row ${o3?.name} ${J(o3?.lines)}; after Cancel "${sub3}"`, [p1, p2])
      await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'none'), 300)
      await find(s, 'Osprey'); await sleep(300); const n4 = await anyNote(s); const m4 = await map(s); await clearFind(s); const o4 = await openRow(s); await hit(s, '#accEdCancel', 300)
      row(`U22.4 (${who}) the same under "Osprey"`, is(m4, ['TOP[Osprey|Filter|add]', 'HEAD:People · 10', 'COLS', 'p']) && !n4 && o4?.name === 'Ranger' && o4.lines.find(l => l.sq === '149')?.on === 'none' ? 'PASS' : 'FAIL', `${C(m4)} note "${n4}"; cleared row ${o4?.name} ${J(o4?.lines)}`, await pShot(s, `U22-${who}-4-osprey`))
      if (who === 'kestrel') {
        await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'none'), 300); await find(s, 'zzqq'); await clearFind(s)
        await hit(s, '#accEdSave', 200); const n5 = await waitNote(s); await sleep(500)
        await rowTap(s, 'Ranger', 142).catch(() => null); const o5 = await openRow(s); await hit(s, '#accEdCancel', 300).catch(() => {})
        await as(s, 'ranger'); const off = await offers(s)
        await as(s, 'kestrel'); await users(s); await foldTap(s, 142); await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'view'), 300); await hit(s, '#accEdSave', 200); const nb = await waitNote(s); await sleep(400)
        row('U22.5 (kestrel) Save after the clear: Saved; None; Ranger loses 149; View given back', /Saved/.test(n5) && o5?.lines.find(l => l.sq === '149')?.on === 'none' && !off.some(o => o.startsWith('149')) && /Saved/.test(nb) ? 'PASS' : 'FAIL', `note "${n5}"; reopened ${J(o5?.lines)}; Ranger offered ${J(off)}; give back "${nb}"`)
      }
      row(`U22 ${who} errors`, s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
    } finally { await done(s) }
  }
  /* 6: with the Add form filled and a Give access open */
  const s = await mk({ state: W('wait.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    await hit(s, '#accAddOpen', 300); await vis(s, '#accAddCs').first().fill('Walkadd'); await vis(s, '#accAddIni').first().fill('WA')
    await hit(s, '#admWaiting [data-approve]:first-of-type', 400); await vis(s, '#apvIni').first().fill('NQ')
    await foldTap(s, 142); await rowTap(s, 'Ranger', 142)
    const st = async () => ({ add: await vals(s, ['accAddCs', 'accAddIni']), give: await vals(s, ['apvCs', 'apvIni']), row: await openRow(s) })
    const a = await st()
    await find(s, 'zzqq'); const m = await map(s); await clearFind(s); const b = await st()
    row('U22.6 Add form, Give access and the short row, all at once', a.row?.name === 'Ranger' && J(a.add) === J(b.add) && J(a.give) === J(b.give) && b.row?.name === 'Ranger' && b.add.accAddCs === 'Walkadd' && b.give.apvIni === 'NQ' ? 'PASS' : 'FAIL', `before ${J({ add: a.add, give: a.give, row: a.row?.name })}; zzqq ${C(m)}; after ${J({ add: b.add, give: b.give, row: b.row?.name })}`, await pShot(s, 'U22-6-all-open-zzqq', { maxH: 1200 }))
    row('U22.6 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U23 ---------------- */
if (want('u23')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    await rowTap(s, 'Osprey'); await vis(s, '#accEdName').first().fill('walk9@mail'); await sleep(200)
    await find(s, 'Ranger'); await sleep(300); const n1 = await anyNote(s); const m1 = await map(s)
    await clearFind(s); const v2 = await s.page.inputValue('#accEdName').catch(() => null); const o2 = await openRow(s)
    await hit(s, '#accEdCancel', 300); await rowTap(s, 'Osprey'); const v2b = await s.page.inputValue('#accEdName').catch(() => null); await hit(s, '#accEdCancel', 300)
    row('U23.1-2 Osprey\'s unsaved sign-in hidden by "Ranger", back on clearing; Cancel drops it', is(m1, ['TOP[Ranger|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && !n1 && v2 === 'walk9@mail' && o2?.name === 'Osprey' && v2b === 'us9' ? 'PASS' : 'FAIL', `${C(m1)} note "${n1}"; cleared ${o2?.name} "${v2}"; reopened "${v2b}"`, await pShot(s, 'U23-1-ranger-osprey-hidden'))
    await rowTap(s, 'Osprey'); await vis(s, '#accEdName').first().fill('walk9@mail'); await sleep(200)
    await find(s, 'Ranger'); await rowTap(s, 'Ranger', 142); const o3 = await openRow(s); await sleep(300); const n3a = await anyNote(s)
    await clearFind(s); await sleep(300); const o3b = await openRow(s); const m3 = await map(s); const n3 = await anyNote(s)
    const osp = await s.page.evaluate(() => { const r = [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Osprey'); return { open: !!r?.querySelector('.acc-edit'), sub: r?.querySelector('.acc-sub')?.textContent.replace(/\s+/g, ' ').trim() } })
    row('U23.3 RECORD Ranger\'s row opened while Osprey\'s was hidden; on clearing', o3?.name === 'Ranger' && !osp.open && /us9/.test(osp.sub) ? 'RECORD' : 'FAIL', `opened ${o3?.name} short=${o3?.short} note "${n3a}"; after clear open row ${o3b?.name}; Osprey ${J(osp)}; note "${n3}"`, await pShot(s, 'U23-3-after-clear', { maxH: 900 }))
    if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 300)
    await rowTap(s, 'Hunter', 'p'); const h0 = await openRow(s); await hit(s, lineBtn(149, 'view'), 300)
    await find(s, 'Ranger'); const m4 = await map(s); await clearFind(s); const h1 = await openRow(s)
    await foldTap(s, 142); await rowTap(s, 'Hunter', 142); const h2 = await openRow(s)
    const ed = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.closest('[data-testid]')?.dataset.testid))
    await hit(s, '#accEdCancel', 300); await rowTap(s, 'Hunter', 'p'); const h3 = await openRow(s); await hit(s, '#accEdCancel', 300)
    row('U23.4 Hunter\'s short-row draft on People hidden and back; his copy under 142 opens afresh, nothing saved', h0?.short && !has(m4, /^p:/) && h1?.lines.find(l => l.sq === '149')?.on === 'view' && J(ed) === J(['acc-folds']) && h2?.lines.find(l => l.sq === '149')?.on === 'plan' && h3?.lines.find(l => l.sq === '149')?.on === 'plan' ? 'PASS' : 'FAIL',
      `opened ${J(h0?.lines)}; Ranger ${C(m4)}; cleared ${J(h1?.lines)}; copy under 142 ${J(h2?.lines)} editors ${J(ed)}; reopened People ${J(h3?.lines)}`)
    await rowTap(s, 'Osprey'); await vis(s, '#accEdName').first().fill('walk9@mail'); await find(s, 'Ranger')
    await s.page.keyboard.press('Escape'); await sleep(400); const f5 = await focusNow(s); const m5 = await map(s); await clearFind(s); const o5 = await openRow(s); const v5 = o5 ? await s.page.inputValue('#accEdName') : null
    row('U23.5 RECORD Escape while Osprey\'s row is hidden by "Ranger"', /accFind/.test(f5 || '') || f5 ? 'RECORD' : 'FAIL', `focus after Escape: ${f5}; page ${C(m5)}; after clearing the row open: ${o5?.name ?? 'none'} "${v5}"`, await pShot(s, 'U23-5-escape-hidden', { from: 'bar' }))
    if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 300)
    const ways = {}
    await rowTap(s, 'Osprey'); await rowTap(s, 'Osprey'); ways.rowPress = !(await openRow(s))
    await rowTap(s, 'Osprey'); await hit(s, '#accEdCancel', 300); ways.cancel = !(await openRow(s)); ways.cancelFocus = await focusNow(s)
    await rowTap(s, 'Osprey'); await vis(s, '#accEdName').first().click(); await s.page.keyboard.press('Escape'); await sleep(300); ways.escape = !(await openRow(s)); ways.escFocus = await focusNow(s)
    row('U23.6 a row in view closes by a row press, Cancel, Escape', ways.rowPress && ways.cancel && ways.escape ? 'PASS' : 'FAIL', J(ways))
    row('U23 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U24 ---------------- */
if (want('u24')) {
  const s = await mk({ state: W('arch.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    const rd = async () => ({ cs: await s.page.inputValue('#accArCs').catch(() => null), date: await s.page.evaluate(() => document.querySelector('#accArPostIn')?.textContent.replace(/\s+/g, ' ').trim() ?? null) })
    await archTap(s); await rowTap(s, 'Merlin', 'a'); await vis(s, '#accArCs').first().fill('Walkmerlin'); const dt = await pickDate(s, '#accArPostIn', '2026-12-08')
    const r0 = await rd()
    await find(s, 'Osprey'); const m1a = await map(s); await find(s, 'zzqq'); const m1b = await map(s); const n1 = await anyNote(s)
    await clearFind(s); const m2 = await map(s); const r2 = await rd()
    row('U24.1-2 the archived row\'s typing through "Osprey" and "zzqq"', !has(m1a, /^ARCH/) && is(m1b, ['TOP[zzqq|Filter|add]', 'NOMATCH']) && !n1 && has(m2, /^ARCH:▾/) && J(r2) === J(r0) ? 'PASS' : 'FAIL', `typed ${J(r0)}; Osprey ${C(m1a)}; zzqq ${C(m1b)}; cleared ${J(r2)}`, await pShot(s, 'U24-2-cleared', { maxH: 1100 }))
    await archTap(s); await archTap(s); const r3 = await rd()
    row('U24.3 folding Archived over the editor keeps the typing', J(r3) === J(r0) ? 'PASS' : 'FAIL', J(r3))
    await find(s, 'Merlin'); await archTap(s); const m4 = await map(s); await archTap(s); const r4 = await rd()
    row('U24.4 "Merlin", fold during search: no Nobody matches; reopened keeps both', is(m4, ['TOP[Merlin|Filter|add]', 'ARCH:▸ Archived · 1']) && J(r4) === J(r0) ? 'PASS' : 'FAIL', `${C(m4)}; ${J(r4)}`, await pShot(s, 'U24-4-folded'))
    await find(s, 'Walkmerlin'); const m5 = await map(s); const p5 = await pShot(s, 'U24-5-search-unsaved-name', { from: 'bar' }); await clearFind(s); const r5 = await rd()
    row('U24.5 RECORD searching the unsaved name', 'RECORD', `"Walkmerlin": ${C(m5)}; cleared typing ${J(r5)}`, p5)
    await hit(s, '#accArSave', 200); const n6 = await waitNote(s); await sleep(500)
    await find(s, 'Merlin'); const m6 = await map(s)
    await vis(s, '#accArCs').first().fill('Walkhawk'); await hit(s, '#accArSave', 200); const n6b = await waitNote(s); await sleep(600); const m6b = await map(s); const n6c = await anyNote(s)
    await clearFind(s); const r6 = await rd(); const m6c = await map(s)
    row('U24.6 Save name; "Merlin" still finds Walkmerlin; renamed Walkhawk under "Merlin" Archived goes; RECORD date', /Renamed Walkmerlin/.test(n6) && J(rowsIn(m6, 'a')) === J(['Walkmerlin']) && /Renamed Walkhawk/.test(n6b) && is(m6b, ['TOP[Merlin|Filter|add]', 'NOMATCH']) ? 'PASS' : 'FAIL',
      `"${n6}"; Merlin ${C(m6)}; "${n6b}"; under Merlin ${C(m6b)} (note after ${n6c ? '"' + n6c + '"' : 'none'}); cleared row ${J(r6)} page ${C(m6c).slice(-120)}`, await pShot(s, 'U24-6-walkhawk', { maxH: 1100 }))
    if (await vis(s, '#accArCancel').count()) await hit(s, '#accArCancel', 300)
    await rowTap(s, 'Walkhawk', 'a'); const r7 = await rd()
    row('U24.7 Cancel and reopen: saved name stays; unsaved date dropped', r7.cs === 'Walkhawk' && r7.date !== r0.date ? 'PASS' : 'FAIL', J(r7))
    await vis(s, '#accArCs').first().fill('Merlin'); await hit(s, '#accArSave', 200); const n8 = await waitNote(s); await sleep(400)
    row('U24.8 clean up: renamed back to Merlin', /Renamed Merlin/.test(n8) ? 'PASS' : 'FAIL', n8)
    row('U24 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U25 ---------------- */
if (want('u25')) {
  for (const who of ['hunter', 'kestrel']) {
    const s = await mk({ state: W('world.json') })
    try {
      await signIn(s, who); if (who === 'hunter') await pick(s, 149); await users(s)
      await foldTap(s, 142); await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'none'), 300)
      await find(s, 'Saber'); const m1 = await map(s); const p1 = await pShot(s, `U25-${who}-1-saber`)
      await foldTap(s, 142); await sleep(300); const n2 = await anyNote(s); const m2 = await map(s)
      await clearFind(s); const m3 = await map(s)
      await foldTap(s, 142); await rowTap(s, 'Ranger', 142); const o4 = await openRow(s)
      row(`U25.1-4 (${who}) folding 142 over the held row cancels it`, is(m1, ['TOP[Saber|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f']) && J(rowsIn(m1, 'f')) === J(['Saber']) && has(m2, /^FOLD:▸ 142/) && !n2 && has(m3, /^FOLD:▸ 142/) && o4?.lines.find(l => l.sq === '149')?.on === 'view' ? 'PASS' : 'FAIL',
        `Saber ${C(m1)}; folded ${C(m2)} note "${n2}"; cleared 142 ${m3.toks.find(k => k.startsWith('FOLD:') && k.includes('142'))}; reopened ${J(o4?.lines)}`, p1)
      await hit(s, lineBtn(149, 'none'), 300); await foldTap(s, 142); await foldTap(s, 142); const o5 = await openRow(s); await rowTap(s, 'Ranger', 142); const o5b = await openRow(s)
      await foldTap(s, 142); await foldTap(s, 142); const o6 = await openRow(s)
      row(`U25.5-6 (${who}) the same with the row in view, and with nothing changed`, !o5 && o5b?.lines.find(l => l.sq === '149')?.on === 'view' && !o6 ? 'PASS' : 'FAIL', `after fold ${J(o5)}; reopened ${J(o5b?.lines)}; unchanged then folded: ${J(o6)}`)
      await rowTap(s, 'Ranger', 142); await hit(s, lineBtn(149, 'none'), 300); await find(s, 'Osprey'); const m7 = await map(s); await clearFind(s); await hit(s, '#accEdCancel', 300).catch(() => {})
      row(`U25.7 (${who}) "Osprey": 142 gone, no heading to press`, !has(m7, /^FOLD/) ? 'PASS' : 'FAIL', C(m7))
      row(`U25 ${who} errors`, s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
    } finally { await done(s) }
  }
}
await closeAll()
