/* X11 (F-D11 = A-D18 = A-D19): the focus ring beside the dots, Tab stops, a tap on a dot, hover (RECORD: is a
   "Changed at ALn" reachable anywhere?).
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x11.mjs */
import { L, fresh, make, pubAL, COMMON, dotsPx, dotZoom, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X11-${SZ}`
const { b, p } = await fresh(SZ)
const xs = async (di, gi, idxs) => { await L.openAir(p, '#eWeek', di, gi); for (const i of idxs) await L.pressX(p, i); await L.closeAir(p) }
/* D4 Setup A's world: Monday WAVE 2, AL1 ✕ TANKER, waiting ✕ HELO → FIGHTER · ○2 · ●1 · TRAINER; and a changed line (TRAINER edited) */
await make(p, 0, 1, COMMON)
await xs(0, 1, [2]); await pubAL(p, 0); await xs(0, 1, [1])
await L.weekDay(p, 0); await L.openAir(p, '#eWeek', 0, 1)
/* the line ABOVE the gap edited (the first run edited TRAINER, below the gap, which moved the dots below it — X11's finding,
   walked on its own in w1-x11b) */
await L.typeLine(p, 0, '2 X FIGHTER / EAST LOW / 5000-9000 / 0915H')
const k0 = await seqKey(p); L.log(`${N} world :: ${k0}`)
const tapAt = async (x, y) => { if (SZ === 'P') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await L.wait(p, 300) }
const state = async () => JSON.stringify({ tr: await L.traffic(p, 0, 1), keys: await p.evaluate(() => { const a = document.activeElement; return a.dataset && a.dataset.airi != null ? 'box ' + a.dataset.airi : a.tagName + '#' + a.id }) })
/* 1. focus each neighbour: the dots' centre pixels while the box above, then the box below, has the keys */
const foc = {}
for (const [i, t] of [[0, 'above'], [1, 'below']]) {
  const bb = await p.locator(`#airBody [data-airi="${i}"]`).boundingBox()
  await tapAt(bb.x + bb.width - 14, bb.y + bb.height / 2)
  const ring = await p.evaluate(i => { const e = document.querySelector(`#airBody [data-airi="${i}"]`); const cs = getComputedStyle(e); return `outline ${cs.outlineStyle} ${cs.outlineWidth} offset ${cs.outlineOffset} ${cs.outlineColor}; border ${cs.borderTopColor}; shadow ${cs.boxShadow.slice(0, 60)}` }, i)
  const ds = await dotsPx(p); foc[t] = ds.map(d => `${d.kind}${d.seq} centre ${d.centre} rgb(${d.px})`).join(' / ')
  await dotZoom(p, `${N}-1-focus-${t}-zoom`, 8)
  L.log(`${N} focus ${t} :: ring ${ring} :: dots ${foc[t]}`)
}
L.check(`X11 ${SZ} focus`, Object.values(foc).every(s => (s.match(/centre dot colour/g) || []).length === 2) ? 'RECORD' : false, 'both dots whole beside a focused neighbour (no source says which is in front: RECORD the look)', JSON.stringify(foc))
await L.leaveBox(p)
/* 2. Tab from the box above the gap to the box below: the stops */
{
  const bb = await p.locator('#airBody [data-airi="0"]').boundingBox(); await tapAt(bb.x + 20, bb.y + bb.height / 2)
  const stops = []
  for (let k = 0; k < 3; k++) { await p.keyboard.press('Tab'); await L.wait(p, 120); stops.push(await p.evaluate(() => { const a = document.activeElement; return a.dataset.airi != null ? 'box' + a.dataset.airi : a.dataset.airdel != null ? 'x' + a.dataset.airdel : a.tagName + '#' + a.id + '.' + a.className }) ) }
  const back = []
  for (let k = 0; k < 2; k++) { await p.keyboard.press('Shift+Tab'); await L.wait(p, 120); back.push(await p.evaluate(() => { const a = document.activeElement; return a.dataset.airi != null ? 'box' + a.dataset.airi : a.dataset.airdel != null ? 'x' + a.dataset.airdel : a.tagName + '#' + a.id }) ) }
  L.check(`X11 ${SZ} tab`, stops[0] === 'x0' && stops[1] === 'box1' && back[0] === 'box1' && back[1] === 'x0', 'Tab: box → ✕ → next box, no extra stop for the dots; Shift+Tab back from the next ✕', `Tab ${stops.join(' → ')} ; Shift+Tab ${back.join(' → ')}`)
  await L.leaveBox(p)
}
/* 3. a tap (P) / click (D) on each dot and on the gap beside it: nothing changes, nothing takes the keys */
{
  const ds = await dotsPx(p); const before = await state(); const hits = []
  for (const d of ds) {
    const cx = d.rect.x + d.rect.w / 2, cy = d.rect.y + d.rect.h / 2
    const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || e.className || e.tagName) : 'none' }, [cx, cy])
    await tapAt(cx, cy); hits.push(`${d.kind}${d.seq} under:${under} → ${await state() === before ? 'nothing changed' : 'CHANGED ' + await state()}`)
  }
  const last = ds[ds.length - 1]; const gx = last.rect.r + 40, gy = last.rect.y + last.rect.h / 2
  const under = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || e.className || e.tagName) : 'none' }, [gx, gy])
  await tapAt(gx, gy); hits.push(`gap +40px under:${under} → ${await state() === before ? 'nothing changed' : 'CHANGED ' + await state()}`)
  await L.airPic(p, `${N}-3-after-taps-on-dots`)
  L.check(`X11 ${SZ} tap dot`, hits.every(h => /nothing changed/.test(h)), 'a press on a dot or the gap beside it does nothing and focuses nothing', hits.join(' | '))
}
/* 4. hover (D): what words can be reached over each dot, the gap, a marked line */
{
  const ds = await dotsPx(p); const out = []
  for (const d of ds) {
    const cx = d.rect.x + d.rect.w / 2, cy = d.rect.y + d.rect.h / 2
    if (SZ === 'D') { await p.mouse.move(cx, cy); await L.wait(p, 2000) }
    out.push(`${d.kind}${d.seq}: dot's own title "${d.title}" — under the pointer: ` + await p.evaluate(([x, y]) => { let e = document.elementFromPoint(x, y); const t = []; while (e && e.id !== 'airpop') { if (e.title) t.push(e.title); e = e.parentElement } return t.length ? 'titles ' + t.join(' / ') : 'no title' }, [cx, cy]))
  }
  const box = await p.locator('#airBody [data-airi="0"]').boundingBox()
  if (SZ === 'D') { await p.mouse.move(box.x + 30, box.y + box.height / 2); await L.wait(p, 1500) }
  out.push('the changed FIGHTER line: ' + await p.evaluate(() => { const e = document.querySelector('#airBody [data-airi="0"]'); return `title "${e.title}"` }))
  const words = await p.evaluate(() => { const t = document.getElementById('airpop').innerText; return /AL\d|amend|removed|waiting/i.test(t) ? t.replace(/\s+/g, ' ').slice(0, 200) : '(the window carries no words saying what a dot or its colour means)' })
  await L.airPic(p, `${N}-4-hover`)
  L.check(`X11 ${SZ} hover`, 'RECORD', 'no "Changed at ALn" / "Edited — goes out as ALn" reachable on a dot; anywhere in the window saying what a dot means?', `${out.join(' | ')} | ${words}`)
}
await L.closeAir(p)
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
