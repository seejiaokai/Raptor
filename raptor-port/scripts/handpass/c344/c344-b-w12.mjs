// c344-b-w12 v1 (walker B, 11 Dec 26) — W12: near misses, no door pressed. 149 slid (not saved), then (i) the squadron list opened and a tap outside,
// (ii) opened and Escape, (iii) the squadron already in view picked, (iv) the bell opened and closed with no line, (v) a Show button of the bell. RECORD whether the slide stays.
//   node scripts/handpass/c344/c344-b-w12.mjs --size=D|P --dist <build> --out <folder>
const { A, look, base, quiet, slide, judgeStays, sleep, say, shot, press } = await import('./c344-b-lib.mjs')
const { row } = A
const only = (process.argv.find(a => a.startsWith('--size=')) || '--size=D').slice(7)
A.lot('w12' + only, 'c344-b-w12 v1')
const size = only === 'P' ? A.PHONE : A.DESK; const t = only
const p = await A.profile({ size }); const s = await A.win(p)
await A.signIn(s, 'ad')
await A.display(s)
const HUE = 200
async function fresh(tag) {
  const l = await slide(s, `${t}w12-${tag}`, { hue: HUE })
  await quiet(s)
  return { l, m: await A.notesMark(s) }
}
async function after(tag, id, pre, extra = {}) {
  await sleep(500)
  const st = await judgeStays(s, HUE, pre.m)
  const w = await A.where(s)
  await shot(s, `${t}w12-${tag}-after`)
  row(`${t} W12 ${id}`, 'RECORD', { slideStays: st.ok, open: st.l.open, hue: st.l.hue, saveLit: st.l.saveLit, notes: st.notes, card: st.l.card, picked: st.l.picked, where: w, ...extra })
}
/* (i) the list open, a tap outside it */
{
  const pre = await fresh('i')
  await press(s, '#sqnMenuBtn', `${t}w12-i-list`, 500)
  const listOpen = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).length)
  const pt = size.touch ? [200, 840] : [1400, 700]
  const hit = await s.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 30) : null }, pt)
  if (size.touch) await s.page.touchscreen.tap(pt[0], pt[1]); else await s.page.mouse.click(pt[0], pt[1])
  await shot(s, `${t}w12-i-outside-0`)
  await after('i', '(i) squadron list opened, a tap outside it', pre, { listRowsBefore: listOpen, tapAt: pt, tapHit: hit, listRowsAfter: await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).length) })
}
/* (ii) the list open, Escape */
{
  const pre = await fresh('ii')
  await press(s, '#sqnMenuBtn', `${t}w12-ii-list`, 500)
  await s.page.keyboard.press('Escape')
  await shot(s, `${t}w12-ii-escape-0`)
  await after('ii', '(ii) squadron list opened, Escape', pre, { listRowsAfter: await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).length) })
}
/* (iii) the squadron already in view picked */
{
  const pre = await fresh('iii')
  const ok = await A.pick(s, 142)
  await shot(s, `${t}w12-iii-pick-0`)
  await after('iii', '(iii) the squadron already in view (142) picked', pre, { pickWorked: ok })
}
/* (iv) the bell opened and closed with no line */
{
  const pre = await fresh('iv')
  await A.bellOpen(s, `${t}w12-iv-bell`)
  await shot(s, `${t}w12-iv-bell-open`)
  await A.bellClose(s)
  await after('iv', '(iv) the bell opened and closed, no line pressed', pre)
}
/* (v) a Show button of the bell */
{
  const pre = await fresh('v')
  await A.bellOpen(s)
  const b0 = await A.bellRead(s)
  await A.showPress(s, 149, `${t}w12-v-show`)
  const b1 = await A.bellRead(s)
  await after('v', '(v) a Show button (149) pressed in the bell', pre, { show149Before: b0 && b0.show.find(x => x.t === '149'), show149After: b1 && b1.show.find(x => x.t === '149') })
  await A.bellClose(s)
}
await A.finish()
