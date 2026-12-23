// c344-b-lib v1 (walker B, 11 Dec 26) — helpers over c299-a-lib for the D3360 / D3363 door walk (W9-W16). Never edits the library.
export const A = await import('../c299/c299-a-lib.mjs')
const { sleep, say, press, shot, shown } = A

/* "+ New squadron" 151 by Saber's own controls: gives the top bar's Undo a step of its own */
export async function make151(s, tag) {
  await A.adminCat(s, 'Squadrons'); await press(s, '#sqNew', null, 400); await A.typeIn(s, '#sqNewNum', '151')
  const first = await s.page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].find(o => o.value)?.value || null)
  if (first) await s.page.locator('#sqNewAdmin').filter({ visible: true }).first().selectOption(first)
  await press(s, '#sqNewSave', tag ? `${tag}-151-made` : null, 900)
  return A.undoTitle(s)
}
/* Saber gives Hunter Plan of 149 and Kestrel Plan of 142 (the world of the bell's lines); ends signed out */
export async function gifts(s) {
  const g1 = await A.setAccess(s, 'Hunter', 149, 'plan'); const g2 = await A.setAccess(s, 'Kestrel', 142, 'plan')
  await A.signOut(s); return { g1, g2 }
}
/* what Display shows now: 149's row (open, box, swatch), the preview's 149 box, Save lit, the card, the 142 box too */
export async function look(s) {
  const a = await A.snap(s)
  const r = n => a.rows.find(x => x.num === String(n)) || null
  const pv = n => (a.pv && (a.pv.boxes.find(b => b.t === String(n)) ? { bg: a.pv.boxes.find(b => b.t === String(n)).bg } : (a.pv.show.find(b => b.t === String(n)) ? { bg: a.pv.show.find(b => b.t === String(n)).color } : null))) || null
  return { onDisplay: a.rows.length > 0, anyOpen: a.rows.filter(x => x.open).map(x => x.num), open: a.st.open, saveLit: a.st.save ? a.st.save.lit : null,
    r149: r(149) && { open: r(149).open, box: r(149).box, sw: r(149).swatch }, pv149: pv(149) && pv(149).bg, r142: r(142) && { box: r(142).box, sw: r(142).swatch },
    card: await shown(s, '[data-testid="discard-card"]'), picked: await A.pickedNum(s), hue: a.st.hue && a.st.hue.v, light: a.st.light && a.st.light.v }
}
export const base = async s => { const l = await look(s); return { box: l.r149 && l.r149.box, sw: l.r149 && l.r149.sw, pv: l.pv149 } }
/* 149 opened and its Colour set (and Brightness if given) — NOT saved */
export async function slide(s, name, { hue = 200, light = null } = {}) {
  if (!(await look(s)).onDisplay) await A.display(s)
  const l0 = await look(s)
  if (!l0.open) await A.dspOpen(s, 149, name ? name + '-open' : null)
  await A.dspSet(s, 'hue', hue)
  if (light != null) await A.dspSet(s, 'light', light)
  await sleep(150)
  const l = await look(s)
  if (name) await shot(s, name + '-slid')
  return l
}
/* the slide is gone: no row open, 149's box, swatch and the preview's 149 on the colour last saved (b), Save not lit, no card, no note since mark */
export async function judgeDropped(s, b, mark) {
  const l = await look(s); const notes = await A.notesSince(s, mark)
  const why = []
  if (!l.onDisplay) why.push('not on Display')
  if (l.anyOpen.length) why.push('row open: ' + l.anyOpen)
  if (l.r149 && (l.r149.box !== b.box || l.r149.sw !== b.sw)) why.push(`row 149 ${l.r149.box} / ${l.r149.sw} vs saved ${b.box} / ${b.sw}`)
  if (l.pv149 !== b.pv) why.push(`preview 149 ${l.pv149} vs ${b.pv}`)
  if (l.saveLit) why.push('Save lit')
  if (l.card) why.push('discard card')
  if (notes.length) why.push('notes: ' + JSON.stringify(notes))
  return { ok: !why.length, why, l, notes }
}
/* the slide still stands: 149 open, its Colour where it was slid */
export async function judgeStays(s, hue, mark) {
  const l = await look(s); const notes = await A.notesSince(s, mark)
  return { ok: l.open === '149' && l.hue === hue && l.saveLit === true, l, notes }
}

/* the doors, each a real press */
export async function doorPick(s, num = 149, name = null) {
  const ok = await A.pick(s, num); if (name) await shot(s, name); return ok
}
export async function doorView(s, name = null) {
  if (s.phone) {
    if (!(await shown(s, '#drawerNav'))) { await press(s, '#burger', null, 600) }
    const sel = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#drawer button')].find(b => b.getBoundingClientRect().width > 1 && /member view|admin view/i.test(b.textContent)); if (!b) return null; b.setAttribute('data-c344sw', '1'); return '#drawer button[data-c344sw="1"]' })
    if (!sel) { say('  doorView: no switch line'); return null }
    return press(s, sel, name, 900)
  }
  return press(s, '#roleBadge', name, 900)
}
export async function doorUndo(s, name = null) { return A.undo(s, name) }
export async function doorRedo(s, name = null) { return A.redo(s, name) }
/* a bell line pressed by words; leaves the bell as it is (the list may close itself) */
export async function doorLine(s, re, name = null) {
  if (!(await A.bellOpenNow(s))) await A.bellOpen(s)
  return A.lineTap(s, re, name)
}
/* wait until no passing note shows (a note still up from a set-up step is re-recorded by the recorder at the next press) */
export async function quiet(s, max = 9000) { const t0 = Date.now(); while (Date.now() - t0 < max) { if (!(await A.note(s))) break; await sleep(300) } await sleep(300) }
export const whereNow = s => A.where(s)
export { sleep, say, press, shot, shown }
