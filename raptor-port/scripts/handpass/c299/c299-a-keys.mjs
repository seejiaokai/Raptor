// c299-a-keys v1 (walker A) — C9 keys only, end to end. Saber, desktop 1536x864; Chromium (default) or --eng webkit
import * as A from './c299-a-lib.mjs'
const { row, check, shot, sleep } = A
const eng = process.argv.includes('--webkit') ? 'webkit' : 'chromium'
A.lot('a9-keys-' + eng, 'v1')
const p = await A.profile({ size: eng === 'webkit' ? { ...A.DESK, eng: 'webkit' } : A.DESK })
const s = await A.win(p)
await A.signIn(s, 'ad')
const { page } = s
const info = () => page.evaluate(() => {
  const a = document.activeElement; if (!a) return null
  const cs = getComputedStyle(a); const r = a.getBoundingClientRect()
  return { tag: a.tagName, tid: a.getAttribute('data-testid'), cls: String(a.className).slice(0, 40), text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, shadow: cs.boxShadow.slice(0, 80), y: Math.round(r.top), inView: r.top >= 0 && r.bottom <= innerHeight }
})
const tab = async (n = 1) => { for (let i = 0; i < n; i++) await page.keyboard.press('Tab'); await sleep(120); return info() }
const stops = []
async function tabUntil(pred, max = 60, label = '') {
  for (let i = 0; i < max; i++) { const f = await tab(); stops.push(f); if (f && pred(f)) return { f, n: i + 1 } }
  return null
}
await A.go(s, 'admin')
await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0) })
// start the Tab walk from the top of the page content
await page.mouse.click(5, 400); await sleep(200)
await shot(s, '01-admin-start')
const d = await tabUntil(f => /^Display/.test(f.text) && /adm-cat/.test(f.cls), 80)
row('C9-tab-to-Display', d ? 'RECORD' : 'NOT WALKED', { stops: d && d.n, at: d && d.f })
if (!d) { await A.finish(); process.exit(0) }
await shot(s, '02-tab-on-display')
await page.keyboard.press('Enter'); await sleep(700)
await shot(s, '03-enter-display')
row('C9-enter-opens-display', 'RECORD', { open: await A.shown(s, '[data-testid="display-row-149"]'), focus: await info() })
const r149 = await tabUntil(f => f.cls.includes('dsp-rowbtn') && f.text.startsWith('149'), 40)
row('C9-tab-to-row149', r149 ? 'RECORD' : 'FAIL', { stops: r149 && r149.n, at: r149 && r149.f })
await shot(s, '04-tab-on-row149')
await page.keyboard.press('Enter'); await sleep(400)
let st = await A.dspState(s)
check('C9 Enter on row 149 opens it', st.open === '149', st)
await shot(s, '05-enter-open')
await page.keyboard.press('Space'); await sleep(400)
const afterSpace = await A.dspState(s)
row('C9-space-on-row', 'RECORD', { open: afterSpace.open, focus: afterSpace.focus })
await page.keyboard.press('Space'); await sleep(400)
st = await A.dspState(s)
check('C9 Space toggles the row (closed then open again)', afterSpace.open === null && st.open === '149', { afterSpace: afterSpace.open, now: st.open })
// Tab to the Colour slider
const hs = await tabUntil(f => f.tid === 'display-hue', 5)
check('C9 Tab from the row reaches Colour and the stop wears a ring', !!hs && !/none/.test(hs.f.outline + 'x') || (hs && /rgb\(59, 198, 232\)|59, 198, 232/.test(hs.f.outline + hs.f.shadow)), hs && hs.f)
await shot(s, '06-tab-on-colour')
const slide = async (which, label) => {
  const out = {}
  const seq = [['ArrowRight', 3], ['ArrowLeft', 1], ['Home', 1], ['End', 1], ['PageUp', 1], ['PageDown', 1]]
  for (const [k, n] of seq) {
    const before = await A.dspState(s); const y0 = await page.evaluate(() => scrollY)
    for (let i = 0; i < n; i++) await page.keyboard.press(k)
    await sleep(200)
    const a = await A.snap(s); const y1 = await page.evaluate(() => scrollY)
    const sw = a.rows.find(r => r.num === '149').swatch
    out[k] = { v: [before[which].v, a.st[which].v], min: a.st[which].min, max: a.st[which].max, sw, pv: (a.pv.show.find(x => x.t === '149') || {}).color, pageMoved: y0 !== y1, save: a.st.save.lit }
    await shot(s, `07-${label}-${k}`)
  }
  return out
}
const h1 = await slide('hue', 'colour')
row('C9-colour-keys', 'RECORD', h1)
check('C9 arrows move the slider and never the page; row and preview follow', Object.values(h1).every(x => !x.pageMoved && x.sw === x.pv), { moved: Object.entries(h1).filter(([k, x]) => x.pageMoved || x.sw !== x.pv).map(([k]) => k) })
await page.keyboard.press('Enter'); await sleep(200)
check('C9 Enter on a slider does nothing', (await A.dspState(s)).hue.v === h1.PageDown.v[1] && (await A.dspState(s)).open === '149', { st: await A.dspState(s) })
const ls = await tabUntil(f => f.tid === 'display-light', 5)
row('C9-tab-to-brightness', 'RECORD', ls && ls.f)
const l1 = await slide('light', 'bright')
row('C9-brightness-keys', 'RECORD', l1)
// held at both ends
await page.keyboard.press('End'); for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight'); const atMax = await A.dspState(s)
await page.keyboard.press('Home'); for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowLeft'); const atMin = await A.dspState(s)
check('C9 Brightness held at both ends stays in its range', atMax.light.v === atMax.light.max && atMin.light.v === atMin.light.min, { atMax: atMax.light, atMin: atMin.light })
const sv = await tabUntil(f => f.tid === 'display-save', 5)
row('C9-tab-to-save', sv ? 'RECORD' : 'FAIL', sv && sv.f)
await shot(s, '08-tab-on-save')
await page.keyboard.press('Enter'); await sleep(700)
const afterSave = await A.dspState(s); const fAfterSave = await info()
row('C9-after-save', 'RECORD', { st: afterSave, focus: fAfterSave, note: 'where the keys are after Save (the button they were on greys)' })
await shot(s, '09-after-save-enter')
await page.keyboard.press('Escape'); await sleep(400)
const afterEsc = await A.dspState(s)
row('C9-escape-after-save', 'RECORD', { openBefore: afterSave.open, open: afterEsc.open, focus: afterEsc.focus, info: await info() })
await shot(s, '10-escape-after-save')
// reopen, find Reset (lit after Save since colour differs from start)
let go2 = await tabUntil(f => f.cls.includes('dsp-rowbtn') && f.text.startsWith('149'), 50)
row('C9-tab-back-to-row149', 'RECORD', { n: go2 && go2.n, at: go2 && go2.f })
if (go2 && (await A.dspState(s)).open !== '149') { await page.keyboard.press('Enter'); await sleep(400) }
const rs = await tabUntil(f => f.tid === 'display-reset', 8)
row('C9-tab-to-reset', rs ? 'RECORD' : 'NOT WALKED', rs && { n: rs.n, f: rs.f, st: await A.dspState(s) })
if (rs) {
  await shot(s, '11-tab-on-reset')
  await page.keyboard.press('Enter'); await sleep(700)
  const ar = await A.dspState(s)
  row('C9-after-reset', 'RECORD', { st: ar, focus: await info(), swatch: (await A.snap(s)).rows.find(r => r.num === '149').swatch })
  await shot(s, '12-after-reset')
  check('C9 Reset from the keys puts 149 on its starting gold', (await A.snap(s)).rows.find(r => r.num === '149').swatch === 'rgb(212, 175, 55)', { sw: (await A.snap(s)).rows.find(r => r.num === '149').swatch })
  await page.keyboard.press('Escape'); await sleep(300)
  row('C9-escape-after-reset', 'RECORD', { st: await A.dspState(s), info: await info() })
  const t2 = await tab(); row('C9-tab-after-reset-escape', 'RECORD', t2)
}
// Escape closes the row and puts the keys on row 149 (a fresh slide first)
await A.dspOpen(s, 149).catch(() => {})
{
  const cur = await A.dspState(s)
  if (cur.open !== '149') await A.dspOpen(s, 149)
}
await page.locator('[data-testid="display-hue"]').focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Escape'); await sleep(400)
const e2 = await A.dspState(s)
check('C9 Escape closes the row and puts the keys on row 149', e2.open === null && /dsp-rowbtn/.test(e2.focus || ''), { st: e2, info: await info() })
await shot(s, '13-escape-closes')
// the page scrolled: a short window
await page.setViewportSize({ width: 1536, height: 440 }); await sleep(500)
await A.dspOpen(s, 149)
await page.evaluate(() => window.scrollTo(0, 120)); await sleep(200)
const y0 = await page.evaluate(() => scrollY)
await page.locator('[data-testid="display-hue"]').focus(); const yf = await page.evaluate(() => scrollY)
for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight'); await sleep(200)
const y1 = await page.evaluate(() => scrollY)
row('C9-scrolled-page', 'RECORD', { scrollBefore: y0, afterFocus: yf, afterArrows: y1, info: await info(), st: await A.dspState(s), topbarOverFocus: await page.evaluate(() => { const a = document.activeElement.getBoundingClientRect(); const e = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2); return e === document.activeElement ? 'nothing over it' : (e && (e.id || e.className)) }) })
await shot(s, '14-scrolled')
row('C9-all-stops', 'RECORD', { stops: stops.map(f => f && `${f.tag}:${f.tid || f.cls}:${f.text}`).slice(0, 80) })
await A.finish()
