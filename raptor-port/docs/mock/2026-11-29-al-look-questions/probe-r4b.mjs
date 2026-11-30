/* [AL-LOOK] round 4 (chat 223): reads the markup of the controls the round-4 staging presses — a ground row's own
   controls, a jet's stores and area, the hover style on a typing box. Reads only. Run from raptor-port/ as probe-r4.mjs. */
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const d = await K.world('d')
const p = d.p
await K.signIn(p)
await K.go(p, 'editsched')
const out = await p.evaluate(() => {
  const day = document.querySelector('#eWeek section.day[data-day="2"]')
  const g = day.querySelector('[data-txt="gr:2.1.prog"]')
  const grow = g && (g.closest('.pl-row') || g.parentElement)
  const rmk = day.querySelector('[data-txt="fr:2.0.0.0"]')
  const jet = rmk && (rmk.closest('.acrow,tr') || rmk.parentElement)
  const tr = day.querySelector('[data-air="2|0"]')
  return {
    groundRow: grow ? grow.outerHTML.replace(/\s+/g, ' ').slice(0, 1500) : null,
    jet: jet ? jet.outerHTML.replace(/\s+/g, ' ').slice(0, 2500) : null,
    sim: (day.querySelector('[data-fill="s:2.oft.0.+"]') || {}).outerHTML?.replace(/\s+/g, ' ').slice(0, 1200),
    simSeat: (day.querySelector('[data-slot="s:2.oft.1.w"]')?.closest('.pl-row') || {}).outerHTML?.replace(/\s+/g, ' ').slice(0, 1500),
    trBtn: tr ? tr.outerHTML : null,
  }
})
console.log(JSON.stringify(out, null, 1))
/* the hover line: which rule draws it */
const hov = await p.evaluate(() => {
  const hits = []
  for (const s of document.styleSheets) { let rs; try { rs = s.cssRules } catch { continue }
    for (const r of rs) { const t = r.cssText || ''; if (/:hover/.test(t) && /data-txt|\.txt|\.ed\b|editable/.test(t)) hits.push(t.slice(0, 300)) } }
  return hits.slice(0, 20)
})
console.log(JSON.stringify(hov, null, 1))
await d.b.close()
