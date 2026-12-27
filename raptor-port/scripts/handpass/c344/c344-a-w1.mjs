// c344-a-w1 v1 (walker A, chat 344) — W1 the pick (D3360): desktop picks 149 from 142; phone picks 150 from the menu.
const A = await import('./c344-a-h.mjs')
const { row, check, sleep } = A
A.lot('w1', 'c344-a-w1 v1')

for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'P' : 'D'
  const target = size.touch ? '150' : '149'
  const p = await A.profile({ size }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  if (size.touch) {
    /* the phone needs 150 to exist: "+ New squadron" 150 with its first admin */
    await A.adminCat(s, 'Squadrons'); await A.press(s, '#sqNew', null, 400); await A.typeIn(s, '#sqNewNum', '150')
    const first = await s.page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].find(o => o.value)?.value || null)
    if (first) await s.page.locator('#sqNewAdmin').filter({ visible: true }).first().selectOption(first)
    await A.press(s, '#sqNewSave', `${tag}-150-made`, 900)
  }
  say(`${tag} in view`, await A.inView(s))
  await A.onDisplay(s)
  const base = await A.read149(s)
  row(`${tag} start: 149 as seeded`, 'RECORD', base)
  for (const saved of [false, true]) {
    const lab = `${tag}-${saved ? 'green' : 'gold'}`
    if (saved) { // 149 saved green first
      await A.onDisplay(s)
      await A.dspOpen(s, 149, `${lab}-open-a`); await A.dspSet(s, 'hue', 120, `${lab}-slid-green`)
      await A.dspSave(s, `${lab}-saved`); await sleep(300)
    }
    await A.onDisplay(s)
    const rows0 = await A.dspRows(s); if (rows0.find(r => r.num === '149')?.open) await A.dspOpen(s, 149)
    const before = await A.read149(s)
    await A.dspOpen(s, 149, `${lab}-open`)
    await A.dspSet(s, 'hue', 200, `${lab}-slid`)
    const slid = await A.read149(s)
    check(`${lab} premise — 149 open, Save lit, preview moved`, slid.open && slid.saveLit && slid.sw !== before.sw, { before, slid })
    const m = await A.notesMark(s)
    const ok = await A.pickAny(s, target, `${lab}-pick`)
    await sleep(600)
    const notes = await A.notesSince(s, m)
    await A.shot(s, `${lab}-after-pick`)
    const w = await A.where(s)
    const card = await A.discardCard(s)
    const after = await A.read149(s)
    check(`${lab} ${tag}: pick of ${target} goes through (${target} in view, Display still shown)`, ok && w.picked === target && w.adminPanel && /Display/.test(w.adminPanel), { ok, where: w, notes, card })
    check(`${lab} ${tag}: slide dropped — 149 closed, as saved, Save not lit, no note, no card`, !after.open && !after.openNum && !after.saveLit && A.same(after, before) && !card && notes.length === 0, { before, after, notes, card })
    /* 150 / the target was not given the slide */
    if (size.touch) { const r150 = (await A.dspRows(s)).find(r => r.num === '150'); row(`${lab} ${tag}: 150 row after`, 'RECORD', r150) }
    await A.pickAny(s, '142')
  }
}
await A.finish()
function say(...a) { A.say(...a) }
