// c344-host-probe v2 (chat 344's night helper, 11 Dec 26) — the host's own short walk of the routes the walkers start from
// (walk-scripts.md §1, §2): Admin → Display, 149 slid, then the pick at the top and the top bar's Undo of "+ New squadron";
// desktop and phone. Over the BL2 walk's library, never edited: ../c299/c299-a-lib.mjs.
//   node scripts/handpass/c344/c344-host-probe.mjs --dist <frozen build> --out D:/raptor-work/344/bell/walk/host
const A = await import('../c299/c299-a-lib.mjs')
const { row, check, sleep } = A
A.lot('host-probe', 'c344-host-probe v2')

for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const p = await A.profile({ size }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  /* (its first admin: the list's first real choice, as the unit test does — the library's helper takes a label) */
  await A.adminCat(s, 'Squadrons'); await A.press(s, '#sqNew', null, 400); await A.typeIn(s, '#sqNewNum', '151')
  const first = await s.page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].find(o => o.value)?.value || null)
  if (first) await s.page.locator('#sqNewAdmin').filter({ visible: true }).first().selectOption(first)
  await A.press(s, '#sqNewSave', `${tag}-151-made`, 900)
  row(`${tag} setup — "+ New squadron" 151`, 'RECORD', { undo: await A.undoTitle(s) })
  await A.display(s)
  await A.dspOpen(s, 149, `${tag}-149-open`)
  await A.dspSet(s, 'hue', 200, `${tag}-149-slid`)
  const st = await A.dspState(s)
  check(`${tag} premise — 149 open, Save lit`, st.open === '149' && st.save && st.save.lit, st)
  await A.undo(s, `${tag}-undo`)
  /* (v2: v1 expected the Undo to keep Display, as the jsdom test does — in the real app "Undid: adding a squadron" lands on
     Admin → Squadrons; recorded, then back to Display) */
  row(`${tag} where the Undo of "+ New squadron" lands`, 'RECORD', { display: !!(await A.dspRows(s)).length, focus: (await A.dspState(s)).focus })
  await A.display(s)
  const after = await A.dspState(s); const rows = await A.dspRows(s)
  check(`${tag} back on Display after the Undo: 149 closed (D3363)`, !after.open && rows.some(r => r.num === '149'), { after, rows: rows.map(r => `${r.num}${r.open ? '*' : ''} ${r.box}`) })
  await A.dspOpen(s, 149, `${tag}-149-open2`)
  await A.dspSet(s, 'hue', 120, `${tag}-149-slid2`)
  const ok = await A.pick(s, 149)
  const after2 = await A.dspState(s)
  check(`${tag} the pick of 149 goes through and drops the slide (D3360)`, ok && (await A.pickedNum(s)) === '149' && !after2.open, { picked: await A.pickedNum(s), after2 })
  await A.shot(s, `${tag}-after-pick`)
  await sleep(200)
}
await A.finish()
