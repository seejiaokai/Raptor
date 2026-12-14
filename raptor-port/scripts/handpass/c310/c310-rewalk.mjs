// c310-rewalk v1 (chat 310, 8 Dec 26) — the RE-WALK of BL2's three fixes (the sheet docs/handpass/2026-12-05-msq-s3-bl2.md
// §14: W1 → V45, W2 → V46, R1 → V47), each as an assertion of the RIGHT behaviour on the fixed build (walk-scripts.md §6).
// Over the first walk's library, never edited: ../c299/c299-a-lib.mjs. One part a run, each its own fresh world:
//   node scripts/handpass/c310/c310-rewalk.mjs --part=v45 --dist <frozen build> --out <folder on D>
//   --part=v45   Hunter (Plan of 149), desktop: Colour dragged through violet and back — Brightness comes back (C3)
//   --part=v46   Saber, desktop, keys only: after Save and after Reset the keys are on the row's Colour slider (C9, C18)
//   --part=v47   Kestrel (149's admin, given Plan of 142), desktop: a bell line refused under "Not saved" — its "Blocked:"
//                note stands by the REAL bell's line, on Display (the preview drawn) and with Display hidden
//   --part=v47p  the same on the phone (WebKit 402x874 at 3, touch)
// The world of v47 is made in an ordinary tab first (the first walk could not: its only tab refused every save), then a
// second tab of the same browser profile is opened with ?savefail (D1666) — the recipe the first walk's C39 lacked.
const part = (process.argv.find(a => a.startsWith('--part=')) || '--part=v45').slice(7)
const A = await import('../c299/c299-a-lib.mjs')
const { row, check, shot, sleep, say } = A
const GOLD = 'rgb(212, 175, 55)'
A.lot('rewalk-' + part, 'c310-rewalk v5')

const info = page => page.evaluate(() => {
  const a = document.activeElement; if (!a) return null
  const cs = getComputedStyle(a); const r = a.getBoundingClientRect()
  return { tag: a.tagName, tid: a.getAttribute('data-testid'), cls: String(a.className).slice(0, 40), text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, shadow: cs.boxShadow.slice(0, 90), y: Math.round(r.top), inView: r.top >= 0 && r.bottom <= innerHeight }
})

if (part === 'v45') {
  const p = await A.profile(); const s = await A.win(p)
  await A.signIn(s, 'ad')
  const g = await A.setAccess(s, 'Hunter', 149, 'plan')
  row('setup — Saber gives Hunter Plan of 149', 'RECORD', { said: g })
  await A.signOut(s); await A.signIn(s, 'ad2')
  await A.display(s)
  const sw = async () => (await A.snap(s)).rows.find(r => r.num === '149').swatch
  /* (a) the untouched row: through violet and back by the mouse, as walker A did */
  await A.dspOpen(s, 149, 'a-open149')
  const st0 = await A.dspState(s); const sw0 = await sw()
  row('V45a — the row as opened', 'RECORD', { hue: st0.hue, light: st0.light, swatch: sw0, save: st0.save, reset: st0.reset })
  await A.dragMouse(s, 'hue', 0.7, 'a-drag-to-violet')
  const dv = await A.dspState(s); const swV = await sw()
  await A.dragMouse(s, 'hue', st0.hue.v / 359, 'a-drag-back')
  let db = await A.dspState(s)
  /* a drag lands on a pixel, not on a number: the last steps home by the arrow keys, as a person would */
  const off = st0.hue.v - db.hue.v
  if (off) await A.keys(s, 'hue', off > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(off))
  db = await A.dspState(s); const swB = await sw()
  await shot(s, 'a-back-on-its-colour')
  check('V45a Colour through violet and back: Brightness is where it began', db.light.v === st0.light.v && db.hue.v === st0.hue.v, { began: { hue: st0.hue.v, light: st0.light.v }, atViolet: { hue: dv.hue.v, light: dv.light.v, swatch: swV }, back: { hue: db.hue.v, light: db.light.v }, keysHome: off })
  /* (v2: v1 asserted "its exact gold again and Save greyed" — the script's own mistake, not the fix's claim: the first
     walk recorded, as his reading (d), that a slide there and back lands one step off the starting gold in blue and
     leaves Save lit; that stands unchanged and goes to him at the look. The fix's claim is the Brightness.) */
  const near = (a, b) => { const x = A.rgbOf(a), y = A.rgbOf(b); return x.length === 3 && x.every((v, i) => Math.abs(v - y[i]) <= 1) }
  check('V45a the squadron is its gold again to within one step a channel (the fault ended a paler gold, 231 205 142)', near(swB, GOLD), { swatch: swB, start: GOLD })
  row('V45a reading (d), unchanged from the first walk: there and back is one step off the start, Save lit', 'RECORD', { swatch: swB, start: sw0, save: db.save, reset: db.reset })
  /* (b) a Brightness he chose, then the same trip: the chosen Brightness comes back with the Colour */
  const mid = Math.round((st0.light.min + st0.light.max) / 2) === st0.light.v ? st0.light.v + 3 : Math.round((st0.light.min + st0.light.max) / 2)
  await A.keys(s, 'light', mid > st0.light.v ? 'ArrowRight' : 'ArrowLeft', Math.abs(mid - st0.light.v), 'b-brightness-chosen')
  const c0 = await A.dspState(s); const swC = await sw()
  await A.dragMouse(s, 'hue', 0.72, 'b-drag-to-violet')
  const cv = await A.dspState(s)
  await A.dragMouse(s, 'hue', c0.hue.v / 359, 'b-drag-back')
  let cb = await A.dspState(s)
  const off2 = c0.hue.v - cb.hue.v
  if (off2) await A.keys(s, 'hue', off2 > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(off2))
  cb = await A.dspState(s); const swD = await sw()
  await shot(s, 'b-back-on-its-colour')
  check('V45b a chosen Brightness comes back with the Colour', cb.light.v === c0.light.v && cb.hue.v === c0.hue.v && swD === swC, { chosen: { hue: c0.hue.v, light: c0.light.v, swatch: swC }, atViolet: { hue: cv.hue.v, light: cv.light.v, range: [cv.light.min, cv.light.max] }, back: { hue: cb.hue.v, light: cb.light.v, swatch: swD }, keysHome: off2 })
  /* leave nothing behind: the row closed drops the slide */
  await A.dspOpen(s, 149)
}

if (part === 'v45p') {
  /* the phone, by taps on the track as walker A's phone lot did (WebKit's test browser cannot drag by touch) */
  const p = await A.profile({ size: A.PHONE }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  const g = await A.setAccess(s, 'Hunter', 149, 'plan')
  row('setup — Saber gives Hunter Plan of 149 (phone)', 'RECORD', { said: g })
  await A.signOut(s); await A.signIn(s, 'ad2')
  await A.display(s)
  await A.dspOpen(s, 149, 'p-open149')
  const st0 = await A.dspState(s)
  const tapAt = async (frac, name) => {
    const b = await A.boxOf(s, '[data-testid="display-hue"]'); const pad = 8
    await s.page.touchscreen.tap(b.x + pad + frac * (b.w - 2 * pad), b.y + b.h / 2); await sleep(300)
    if (name) await shot(s, name)
    return A.dspState(s)
  }
  const tv = await tapAt(0.7, 'p-tap-violet')
  const tb = await tapAt(st0.hue.v / 359, 'p-tap-back')
  check('V45 phone: Colour tapped to violet and back near gold — Brightness is where it began', tv.hue.v > 200 && tb.light.v === st0.light.v && Math.abs(tb.hue.v - st0.hue.v) <= 6, { began: { hue: st0.hue.v, light: st0.light.v }, atViolet: { hue: tv.hue.v, light: tv.light.v }, back: { hue: tb.hue.v, light: tb.light.v, range: [tb.light.min, tb.light.max] } })
  await A.dspOpen(s, 149)
}

if (part === 'v46') {
  const p = await A.profile(); const s = await A.win(p)
  const { page } = s
  await A.signIn(s, 'ad')
  const tab = async () => { await page.keyboard.press('Tab'); await sleep(120); return info(page) }
  async function tabUntil(pred, max = 60) { for (let i = 0; i < max; i++) { const f = await tab(); if (f && pred(f)) return { f, n: i + 1 } } return null }
  await A.go(s, 'admin')
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0) })
  await page.mouse.click(5, 400); await sleep(200)
  const d = await tabUntil(f => /^Display/.test(f.text) && /adm-cat/.test(f.cls), 80)
  if (!d) { row('V46 the keys reach Display', 'NOT WALKED', { reason: 'Tab never reached the Display entry' }); await A.finish(); process.exit(0) }
  await page.keyboard.press('Enter'); await sleep(700)
  const r149 = await tabUntil(f => f.cls.includes('dsp-rowbtn') && f.text.startsWith('149'), 40)
  await page.keyboard.press('Enter'); await sleep(400)
  const hs = await tabUntil(f => f.tid === 'display-hue', 5)
  row('V46 the keys reach row 149 and its Colour slider', hs ? 'RECORD' : 'FAIL', { toDisplay: d.n, toRow: r149 && r149.n, toColour: hs && hs.n })
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
  await sleep(200)
  const sv = await tabUntil(f => f.tid === 'display-save', 5)
  await shot(s, 'keys-on-save')
  await page.keyboard.press('Enter'); await sleep(700)
  const afterSave = await A.dspState(s); const fS = await info(page)
  await shot(s, 'after-save-by-enter')
  check('V46 after Save (Enter) the keys are on the open row\'s Colour slider, the row still open', !!sv && fS && fS.tid === 'display-hue' && afterSave.open === '149' && afterSave.save.lit === false, { focus: fS, open: afterSave.open, save: afterSave.save, reset: afterSave.reset })
  check('V46 the slider the keys landed on wears a ring a person can see', fS && (!/^none/.test(fS.outline) || /59, 198, 232/.test(fS.shadow + fS.outline)), fS && { outline: fS.outline, shadow: fS.shadow, inView: fS.inView })
  const nextStop = await tab()
  check('V46 one Tab on from there is Brightness — not the top of the page', nextStop && nextStop.tid === 'display-light', nextStop)
  const rs = await tabUntil(f => f.tid === 'display-reset', 6)
  await shot(s, 'keys-on-reset')
  if (!rs) row('V46 the keys reach Reset', 'FAIL', { st: await A.dspState(s) })
  else {
    await page.keyboard.press('Enter'); await sleep(700)
    const afterReset = await A.dspState(s); const fR = await info(page)
    const swatch = (await A.snap(s)).rows.find(r => r.num === '149').swatch
    await shot(s, 'after-reset-by-enter')
    check('V46 after Reset (Enter) the keys are on the Colour slider, the row open, 149 its starting gold', fR && fR.tid === 'display-hue' && afterReset.open === '149' && swatch === GOLD, { focus: fR, open: afterReset.open, swatch, reset: afterReset.reset })
    const again = await tab()
    check('V46 one Tab on from there is Brightness', again && again.tid === 'display-light', again)
  }
}

if (part === 'v47' || part === 'v47p') {
  const size = part === 'v47p' ? A.PHONE : A.DESK
  const p = await A.profile({ size }); const s = await A.win(p)
  /* the world, by Saber's own controls, in an ORDINARY tab: Hunter given Plan of 149 (a line for 142's and 149's
     admins), then Kestrel given Plan of 142 (so 142's lines reach his bell and a press on one would pick 142) */
  await A.signIn(s, 'ad')
  const g1 = await A.setAccess(s, 'Hunter', 149, 'plan')
  const g2 = await A.setAccess(s, 'Kestrel', 142, 'plan')
  row('setup — Saber gives Hunter Plan of 149, then Kestrel Plan of 142', 'RECORD', { g1, g2 })
  await A.signOut(s); await A.signIn(s, 'ad9')
  await A.bellOpen(s, 'world-kestrel-bell'); await A.showSet(s, { '142': true, '149': true }); const b0 = await A.bellRead(s)
  row('setup — Kestrel\'s bell in the ordinary tab', 'RECORD', { show: b0 && b0.show.map(x => `${x.t}${x.on ? '+' : '-'}`), lines: b0 && b0.lines.map(l => `${l.id} :: ${l.words}`) })
  /* the premise (skill note 1240): the line DOES take him somewhere when no save has failed */
  const cand = b0 && (b0.lines.find(l => /Hunter/.test(l.words)) || b0.lines[0])
  if (!cand) { row('V47 a bell line that opens something', 'NOT WALKED', { reason: 'Kestrel\'s bell holds no line' }); await A.finish(); process.exit(0) }
  /* (v3: v2 pressed the line with 149 picked — a 149 line then enters nothing, so nothing is refused, "Not saved" or
     not (state/belltap.ts enterForLine: the door is asked only where the line would ENTER another squadron). The
     script's world, not the app: Kestrel picks 142 first, so the press on Hunter's 149 line would enter 149.) */
  await A.bellClose(s); await A.pick(s, 142)
  await A.bellOpen(s)
  const w0 = await A.where(s)
  await A.lineTap(s, new RegExp(cand.words.split(' / ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 'premise-line-pressed')
  const w1 = await A.where(s)
  check('V47 premise — with no failed save, 142 picked, the line takes Kestrel into 149', w0.picked === '142' && w1.picked === '149', { line: cand.words, before: w0, after: w1 })
  await A.signOut(s)

  /* the second tab of the same profile, every save refused */
  const t = await A.win(p, '?savefail')
  await A.signIn(t, 'ad9')
  await A.pick(t, 142)
  row('V47 the second tab: Kestrel, 142 picked, every save refused', 'RECORD', await A.where(t))
  await A.display(t)
  const rows = await A.dspRows(t)
  const own = rows.find(r => r.num === '149') ? 149 : +rows[0].num
  await A.dspOpen(t, own); await A.dspSet(t, 'hue', 200); await A.dspSave(t, 'savefail-save-refused')
  const band = await A.band(t)
  check('V47 the failed Save raises the "Not saved" band', !!band && /Not saved/.test(band), { band, rows: rows.map(r => r.num) })
  const measure = (id) => t.page.evaluate(id => {
    const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return b.width < 1 ? null : { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) } }
    const named = [...document.querySelectorAll(`[data-testid="${id}"]`)]
    const line = named[0], list = document.querySelector('[data-testid="bell-list"]'), pv = document.querySelector('[data-testid="display-preview"]')
    const note = document.getElementById('toastEl')
    const nb = note && note.getBoundingClientRect()
    const top = nb && nb.width > 1 ? document.elementFromPoint(nb.left + nb.width / 2, nb.top + nb.height / 2) : null
    return { named: named.length, lineInBell: !!(line && line.closest('[data-testid="bell-list"]')), lineInPreview: !!(line && line.closest('.bl-preview, [data-testid="display-preview"]')),
      line: r(line), list: r(list), preview: r(pv), previewDrawn: !!(pv && pv.getBoundingClientRect().width > 1), previewLines: pv ? pv.querySelectorAll('.bl-line').length : 0,
      note: r(note), noteWords: note ? note.textContent.replace(/\s+/g, ' ').trim() : null, noteOnTop: !!(top && note && (top === note || note.contains(top))), vw: innerWidth, vh: innerHeight }
  }, id)
  const judge = (m) => {
    if (!m.note || !m.line || !m.list) return false
    /* (v5: on an upright phone this note stands at the FOOT by rule — ui/toast.ts noteAtFoot, his D2627 A14, the
       drawing p3-p; v4 asked the desktop's place of the phone, the script's mistake) */
    if (size.touch) return /^Blocked:/.test(m.noteWords || '') && m.note.b >= m.vh - 60 && m.note.b <= m.vh && m.note.l >= 0 && m.note.r <= m.vw && m.named === 1 && m.lineInBell && !m.lineInPreview
    const underLine = m.note.t >= m.line.b - 6 && m.note.t <= m.line.b + 40          // hanging from the pressed line
    const underList = m.note.t >= m.list.b - 6 && m.note.t <= m.list.b + 40          // or, where it does not fit, under the list
    const byLine = Math.abs(m.note.l - m.line.l) <= 48 || (m.note.l >= m.list.l - 8 && m.note.r <= m.list.r + 8) || m.vw < 500
    return /^Blocked:/.test(m.noteWords || '') && (underLine || underList) && byLine && m.named === 1 && m.lineInBell && !m.lineInPreview
  }
  const re = new RegExp(cand.words.split(' / ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  /* (a) on Display, its preview drawn with the bell's lines */
  await A.bellOpen(t)
  const wa0 = await A.where(t)
  await A.lineTap(t, re, 'a-line-pressed-on-display')
  const ma = await measure(cand.id); const wa1 = await A.where(t)
  await shot(t, 'a-note-by-the-line', '[data-testid="bell-list"]')
  if (size.touch) await shot(t, 'a-note-at-the-foot', '#toastEl')
  check('V47a on Display: the press is refused — he stays on Display, 142 still picked, the bell still open', wa1.page === wa0.page && wa1.picked === wa0.picked && wa1.adminPanel === wa0.adminPanel, { before: wa0, after: wa1 })
  check('V47a on Display: "Blocked:" stands by the real bell\'s line, the preview drawn beside it', judge(ma) && ma.previewDrawn, ma)
  await sleep(4500); await A.bellClose(t)
  /* (b) Display hidden: Admin → Users in front, the same press */
  await A.users(t)
  await A.bellOpen(t)
  const wb0 = await A.where(t)
  await A.lineTap(t, re, 'b-line-pressed-display-hidden')
  const mb = await measure(cand.id); const wb1 = await A.where(t)
  await shot(t, 'b-note-by-the-line', '[data-testid="bell-list"]')
  check('V47b Display hidden: the press is refused — nothing moves', wb1.page === wb0.page && wb1.picked === wb0.picked && wb1.adminPanel === wb0.adminPanel, { before: wb0, after: wb1 })
  if (size.touch) await shot(t, 'b-note-at-the-foot', '#toastEl')
  check(size.touch ? 'V47b Display hidden, phone: "Blocked:" at the foot (the phone\'s place), one line of that name, in the real bell' : 'V47b Display hidden: "Blocked:" stands by the real bell\'s line, not at the page\'s foot', judge(mb) && (size.touch || mb.note.b < mb.vh - 8), mb)
  await sleep(600); await A.bellClose(t)
}

await A.finish()
const bad = A.results.filter(r => r.verdict === 'FAIL').length
process.exit(bad ? 1 : 0)
