// c299-a-saber v1 (walker A, 6 Dec 26) — Saber, desktop 1536x864: C1 C2 C6 C12 C13 C16 (C9 keys is c299-a-keys.mjs)
import * as A from './c299-a-lib.mjs'
const { say, sleep, check, row, shot } = A
A.lot('a1-saber', 'v2')
const p = await A.profile()
const s = await A.win(p)
await A.signIn(s, 'ad')
const setL = async (v, name = null) => { const st = await A.dspState(s); await A.dspSet(s, 'light', Math.min(st.light.max, Math.max(st.light.min, v)), name) }
/* C1/C2 set-up: 150 by the Squadrons page's own "+ New squadron" */
const nn = await A.newSquadron(s, 150, 'Kestrel · 149', { name: '00-new150' })
row('setup-150', 'RECORD', { notes: nn, menu: await A.menuOrder(s) })
await A.display(s)
const first = await A.snap(s)
await A.shot(s, '01-display-closed')
row('C1-rows-closed', 'RECORD', A.brief(first))
/* C1: the words, the sections, no "Mark all read" in the preview, Brightness ends, Save beside an unmoved colour */
await A.dspOpen(s, 149, '02-c1-open149')
const words = await s.page.evaluate(() => {
  const pane = [...document.querySelectorAll('#page-admin *')].filter(e => /^Squadron colours/i.test((e.textContent || '').trim()) || /SQUADRON COLOURS/i.test(e.textContent || ''))
  const lab = [...document.querySelectorAll('#page-admin label, #page-admin h3, #page-admin h4, #page-admin .adm-sub, #page-admin button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean)
  const quiet = [...document.querySelectorAll('#page-admin p, #page-admin .adm-note, #page-admin .dsp-note, #page-admin small')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())
  const sections = [...document.querySelectorAll('#page-admin h3, #page-admin .adm-sub, #page-admin h4')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim())
  return { lab, quiet, sections, previewHasMarkAll: /Mark all read/i.test(document.querySelector('.dsp-preview')?.textContent || '') }
})
row('C1-words', 'RECORD', words)
const s1 = await A.snap(s)
row('C1-save-beside-unmoved', 'RECORD', { save: s1.st.save, reset: s1.st.reset, lightMin: s1.st.light.min, lightMax: s1.st.light.max, lightTrack: s1.th.lightTrack })
await A.dspSet(s, 'hue', 120, '03-c1-149-slid-green')
const s1b = await A.snap(s)
row('C1-slid-green', 'RECORD', A.brief(s1b))
/* the open row's boxes (for the drawing comparison) */
row('C1-boxes-open', 'RECORD', await A.boxes(s))
/* back to start: slide back so nothing is carried */
await A.dspSet(s, 'hue', 46)
/* C6 the handles tell the truth: hue steps, light ends */
await A.dspOpen(s, 149) // close
await A.dspOpen(s, 149) // reopen untouched (a slide is dropped by closing)
const bad = []
for (const h of [0, 60, 120, 180, 240, 300, 359, 46]) {
  await A.dspSet(s, 'hue', h)
  for (const mode of ['min', 'mid', 'max']) {
    const st = await A.dspState(s)
    const v = mode === 'min' ? st.light.min : mode === 'max' ? st.light.max : Math.round((st.light.min + st.light.max) / 2)
    await A.dspSet(s, 'light', v)
    const a = await A.snap(s)
    const sw = a.rows.find(r => r.num === '149').swatch
    const pvBox = a.pv.boxes.length ? a.pv.boxes : []
    const pvShow = a.pv.show.find(x => x.t === '149')
    const rowBox = a.rows.find(r => r.num === '149')
    const rgb = x => x.match(/\d+/g).slice(0, 3).join(',')
    const hex = a.th.hueThumb
    const same = rgb(sw) === rgb(rowBox.boxText) && (!pvShow || rgb(pvShow.color) === rgb(sw))
    row(`C6-h${h}-${mode}`, 'RECORD', { sw, boxText: rowBox.boxText, pvShow: pvShow && pvShow.color, hueThumb: a.th.hueThumb, lightThumb: a.th.lightThumb, light: a.st.light, same })
    if (!same) bad.push(`h${h}-${mode}`)
  }
}
await A.shot(s, '04-c6-last')
// hue far left vs far right
await A.dspSet(s, 'hue', 0); await setL(52); const l0 = (await A.snap(s)).rows.find(r => r.num === '149').swatch
await A.dspSet(s, 'hue', 359); const l1 = (await A.snap(s)).rows.find(r => r.num === '149').swatch
row('C6-ends-both-red', 'RECORD', { hue0: l0, hue359: l1 })
check('C6 swatch = row number letters = preview Show colour at every step', bad.length === 0, { disagreeing: bad })
A.dspOpen && await A.dspOpen(s, 149) // close (drops slide)
await sleep(300)
await shot(s, '05-c6-closed-after')
/* C2: the approved blue */
await A.dspOpen(s, 150, '06-c2-open150')
const b0 = await A.snap(s)
const r150 = b0.rows.find(r => r.num === '150')
await A.dspOpen(s, 150, '07-c2-closed')
await A.dspOpen(s, 150, '08-c2-reopened')
const b1 = await A.snap(s)
const undo0 = await A.undoTitle(s)
check('C2 150 starts on the approved blue (59,130,246), untouched by open/close', r150.swatch === 'rgb(59, 130, 246)' && b1.rows.find(r => r.num === '150').swatch === r150.swatch && b1.st.save.lit === false, { swatch: r150.swatch, saveLit: b1.st.save.lit, hue: b0.st.hue, light: b0.st.light, undo: undo0 })
await s.page.reload(); await A.sleep(1500)
if (await A.shown(s, '#luser')) await A.signIn(s, 'ad')
await A.display(s)
check('C2 after reload 150 is still the approved blue', (await A.snap(s)).rows.find(r => r.num === '150').swatch === 'rgb(59, 130, 246)', await A.dspRows(s))
await A.dspOpen(s, 150)
const k0 = await A.snap(s)
await A.keys(s, 'hue', 'ArrowRight', 1, '09-c2-key-right')
const k1 = await A.snap(s)
row('C2-one-step-right', 'RECORD', { before: k0.rows.find(r => r.num === '150').swatch, after: k1.rows.find(r => r.num === '150').swatch, hue: [k0.st.hue.v, k1.st.hue.v], light: [k0.st.light.v, k1.st.light.v], save: k1.st.save })
await A.keys(s, 'hue', 'ArrowLeft', 1, '10-c2-key-left')
const k2 = await A.snap(s)
row('C2-step-back', 'RECORD', { swatch: k2.rows.find(r => r.num === '150').swatch, restoresBlue: k2.rows.find(r => r.num === '150').swatch === 'rgb(59, 130, 246)', hue: k2.st.hue.v, light: k2.st.light.v, save: k2.st.save })
await A.keys(s, 'hue', 'ArrowRight', 3)
const k3 = await A.snap(s)
await A.dspSave(s, '11-c2-saved-changed')
const k4 = await A.snap(s)
row('C2-saved-changed', 'RECORD', { sw: k4.rows.find(r => r.num === '150').swatch, st: k4.st, show: await A.realBell(s, '12-c2-bell-after-save') })
await A.dspReset(s, '13-c2-reset')
const k5 = await A.snap(s)
const bellR = await A.realBell(s, '14-c2-bell-after-reset')
check('C2 Reset (D3359): 150 back on the approved blue at once, kept, row open', k5.rows.find(r => r.num === '150').swatch === 'rgb(59, 130, 246)' && k5.st.open === '150' && /150\+ rgb\(59, 130, 246\)/.test((bellR.show || []).join(' ')), { sw: k5.rows.find(r => r.num === '150').swatch, st: k5.st, bell: bellR.show })
await A.dspOpen(s, 150) // close
/* C13: no warning for a close colour; 149 = 142's colour; 150 near the unread dot's blue */
const note0 = async () => A.notesMark(s)
await A.dspOpen(s, 142); const h142 = await A.dspState(s); await A.dspOpen(s, 142)
await A.dspOpen(s, 149)
let m = await note0()
await A.dspSet(s, 'hue', h142.hue.v); await setL(h142.light.v, '15-c13-149-as-142')
await A.dspSave(s, '16-c13-saved-149-as-142')
const n1 = await A.notesSince(s, m)
const a13 = await A.snap(s)
check('C13 149 saved as 142\'s colour: goes through, no words', a13.rows.find(r => r.num === '149').swatch === a13.rows.find(r => r.num === '142').swatch && !(await A.saveBand(s)), { notes: n1, band: await A.saveBand(s), sw149: a13.rows.find(r => r.num === '149').swatch, sw142: a13.rows.find(r => r.num === '142').swatch })
await A.dspOpen(s, 149); await A.dspOpen(s, 150)
m = await note0()
await A.dspSet(s, 'hue', 192); await setL(60, '17-c13-150-near-dot')
await A.dspSave(s, '18-c13-saved-150-near-dot')
const n2 = await A.notesSince(s, m)
const a13b = await A.snap(s)
row('C13-150-near-unread-dot', 'RECORD', { notes: n2, sw: a13b.rows.find(r => r.num === '150').swatch, dot: A.ACCENT_DOT, band: await A.saveBand(s), words: a13b.pv.words })
for (const [lab, hue] of [['signed-green', 130], ['warning-red', 0], ['posting-amber', 38]]) {
  m = await note0()
  await A.dspSet(s, 'hue', hue); await A.dspSave(s, `19-c13-${lab}`)
  const n3 = await A.notesSince(s, m)
  row(`C13-150-${lab}`, 'RECORD', { notes: n3, sw: (await A.snap(s)).rows.find(r => r.num === '150').swatch, band: await A.saveBand(s) })
}
/* C12 brightness ends: red green blue cyan yellow violet; the number in the open card, a closed row, the preview, the real Show button */
await A.dspOpen(s, 150); await A.dspOpen(s, 149)
const bg = await A.rowBg(s, 149)
const alpha = (c, a, bgc) => { const f = A.rgbOf(c), b = A.rgbOf(bgc); return `rgb(${f.map((v, i) => Math.round(v * a + b[i] * (1 - a))).join(',')})` }
const C12 = []
for (const [nm, hue] of [['red', 0], ['green', 120], ['blue', 240], ['cyan', 180], ['yellow', 60], ['violet', 275]]) {
  for (const pos of ['min', 'mid', 'max']) {
    await A.dspSet(s, 'hue', hue)
    const st = await A.dspState(s)
    const v = pos === 'min' ? st.light.min : pos === 'max' ? st.light.max : Math.round((st.light.min + st.light.max) / 2)
    await A.dspSet(s, 'light', v)
    await A.dspSave(s)
    const a = await A.snap(s)
    const rw = a.rows.find(r => r.num === '149')
    const pvs = a.pv.show.find(x => x.t === '149')
    const fill = alpha(rw.boxText, 0.16, bg)
    const cOpen = A.contrast(rw.boxText, fill)
    const cWhite = A.contrast(rw.boxText, 'rgb(255,255,255)')
    const rb = await A.realBell(s)
    const real = (rb.show || []).find(x => /^149/.test(x))
    C12.push({ nm, pos, light: v, letters: rw.boxText, fill, contrastNumberOnItsBox: cOpen, contrastWithWhiteText: cWhite, preview: pvs && pvs.color, real })
    if (pos !== 'mid' && (nm === 'yellow' || nm === 'blue')) await shot(s, `20-c12-${nm}-${pos}`)
  }
}
row('C12-ends-every-hue', 'RECORD', { n: C12.length, min: Math.min(...C12.map(x => x.contrastNumberOnItsBox)), rows: C12 })
check('C12 number reads at both ends for every hue (contrast of letters on its own box >= 3)', C12.every(x => x.contrastNumberOnItsBox >= 3), { low: C12.filter(x => x.contrastNumberOnItsBox < 3).map(x => `${x.nm}-${x.pos} ${x.contrastNumberOnItsBox}`) })
/* reading (a): all three at the pale end */
await A.dspOpen(s, 149); // close
const pale = {}
for (const num of ['142', '149', '150']) {
  await A.dspOpen(s, num)
  await A.dspSet(s, 'light', (await A.dspState(s)).light.max)
  await A.dspSave(s)
  pale[num] = { sw: (await A.snap(s)).rows.find(r => r.num === num).swatch, light: (await A.dspState(s)).light }
  await A.dspOpen(s, num)
}
await shot(s, '21-c12-all-pale')
const dist = (a, b) => Math.round(Math.hypot(...A.rgbOf(a).map((v, i) => v - A.rgbOf(b)[i])))
row('C12-all-three-pale', 'RECORD', { pale, apart142_149: dist(pale['142'].sw, pale['149'].sw), apart149_150: dist(pale['149'].sw, pale['150'].sw), apart142_150: dist(pale['142'].sw, pale['150'].sw), vsWhite: Object.fromEntries(Object.entries(pale).map(([k, v]) => [k, A.contrast(v.sw, 'rgb(255,255,255)')])), note: 'the reading\'s case — shown to him' })
await A.dspOpen(s, 142); await setL(52); await A.dspSet(s, 'hue', 28) // slid back; unsaved
/* C16: save again and again: nothing moves */
await A.dspOpen(s, 142) // close, drop
await A.dspOpen(s, 149)
await A.dspSet(s, 'hue', 90)
const b16 = [await A.boxes(s)]
const hs = []
for (let i = 0; i < 5; i++) {
  await A.dspSet(s, 'hue', 100 + i * 20)
  const before = await A.boxes(s)
  await A.dspSave(s, `22-c16-save${i}`)
  const after = await A.boxes(s)
  hs.push({ i, saveBefore: before.save, saveAfter: after.save, resetBefore: before.reset, resetAfter: after.reset, rowBefore: before.row, rowAfter: after.row, handleBefore: before.hue, handleAfter: after.hue, scroll: [before.scrollY, after.scrollY], saveLitAfter: (await A.dspState(s)).save })
}
const moved = hs.filter(h => ['save', 'reset', 'row', 'hue'].some(k => JSON.stringify(h[k + 'Before']) !== JSON.stringify(h[k + 'After']) && !(k === 'save' && false)))
row('C16-boxes-each-save', 'RECORD', { hs })
const jumped = hs.filter(h => ['save', 'reset', 'row'].some(k => Math.abs((h[k + 'Before'] || {}).x - (h[k + 'After'] || {}).x) > 0.5 || Math.abs((h[k + 'Before'] || {}).y - (h[k + 'After'] || {}).y) > 0.5) || h.scroll[0] !== h.scroll[1])
check('C16 row, Save, Reset and scroll keep their place on every Save', jumped.length === 0, { jumped: jumped.map(h => h.i), firstRow: hs[0] })
await A.finish()
