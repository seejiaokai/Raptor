// fa-wa3 v1: WA3 — "Default window" open at a pick, with 0 / 1 / 2 boxes changed.
const W = await import('./fa-world.mjs'); const L = await import('./fa-lib2.mjs'); const { A, say, sleep, check, row } = L
const look = s => s.page.evaluate(() => ({ weeks: document.getElementById('inLookWeeks')?.value ?? null, sun: document.getElementById('inLookSun')?.value ?? null, sunChecked: document.getElementById('inLookSun')?.checked ?? null, open: !!document.getElementById('inLookWeeks') && document.getElementById('inLookWeeks').getBoundingClientRect().width > 1 }))
async function openEditor(s) {
  await A.go(s, 'inputs'); await A.press(s, '#inListBtn', null, 500)
  if (!(await A.shown(s, '#inRangePop'))) await A.press(s, '#inRangeBtn', null, 400)
  if (!(await A.shown(s, '#inLookWeeks'))) await A.press(s, '#inRangeEdit', null, 500)
}
for (const tag of ['d', 'p']) {
  const s = await L.start(tag, 'wa3', 'fa-wa3 v1')
  const w = await W.makeWorld(s)
  for (const n of [0, 1, 2]) {
    await openEditor(s)
    if (n >= 1) { const el = s.page.locator('#inLookWeeks'); await el.click(); await el.press('Control+a'); await el.pressSequentially('5'); await el.press('Tab'); await sleep(300) }
    if (n >= 2) { await A.press(s, '#inLookSun', null, 300) }
    const ed0 = await look(s)
    await A.shot(s, `${tag}-wa3-n${n}-editor-open`)
    say(tag, `n${n} editor before pick`, ed0)
    /* the pick: bar / menu — the editor may be shielding it; try */
    const picked = await L.pickVia(s, 149, `${tag}-wa3-n${n}-pick`)
    await sleep(500)
    const card = await L.cardNow(s)
    const st = await L.inState(s)
    await A.shot(s, `${tag}-wa3-n${n}-after-pick`)
    row(`${tag} WA3 n=${n} boxes changed: the card "Discard what you typed?" asks (RECORD)`, 'RECORD', { picked, card, bar: st.bar, editor: await look(s) }, [`${tag}-wa3-n${n}-after-pick`])
    if (card) {
      if (n >= 1) {
        await L.pressText(s, /Keep editing/i, `${tag}-wa3-n1-keep`, 700)
        await A.shot(s, tag+'-wa3-n'+n+'-keep-state'); const k = await L.inState(s), kl = await look(s)
        check(`${tag} WA3 n=${n} Keep editing: still 142, draft kept`, k.bar === '142' && kl.open && kl.weeks === '5', { k: k.bar, kl })
        await L.pickVia(s, 149, `${tag}-wa3-n1-pick2`); await sleep(500)
        say(tag, 'card again', await L.cardNow(s))
      }
      await L.pressText(s, /^\s*Discard/i, `${tag}-wa3-n${n}-discard`, 1000)
      const d = await L.inState(s), dl = await look(s)
      await A.shot(s, `${tag}-wa3-n${n}-after-discard`)
      check(`${tag} WA3 n=${n} Discard: 149 shown, editor shut, 149's window unchanged`, d.bar === '149' && !dl.open && d.range === w.r149, { d: W.brief(d), dl, expect: w.r149 })
      await L.pickVia(s, 142); await sleep(500)
      const b = await L.inState(s)
      check(`${tag} WA3 n=${n} back on 142: its old window kept (not the discarded one)`, b.bar === '142' && b.range === w.r142, { range: b.range, expect: w.r142 })
    } else {
      const d = await L.inState(s)
      say(tag, `n=${n} no card; state`, W.brief(d), 'editor', await look(s))
      check(`${tag} WA3 n=${n} no card: 149 shown, editor shut`, d.bar === '149' && !(await look(s)).open, { d: W.brief(d) })
      await L.pickVia(s, 142); await sleep(500)
    }
  }
}
await A.finish()
