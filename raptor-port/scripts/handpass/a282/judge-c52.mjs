// The walk judge's probe for C52 / C47 (chat A282, 5 Dec 26): the bell's Show row with 2, 3, 5 and 8 squadrons, at a
// size (`--size d` 1536 Chromium, `z` Chromium started at 1.25, `p` WebKit 402). For each count: every button switched on
// the way a hand reaches it (the row slid first so the button is in sight, then pressed at its middle); then measured —
// the row's overflow, each button's box against the row's visible edge, any number cut inside its own button, whether a
// mouse wheel over the row slides it (desktop), and the keyboard's Tab bringing a hidden button into sight. Pictures
// cropped to the list. Saber, real storage, fresh profile; squadrons made through "+ New squadron".
//   cd raptor-port && node scripts/handpass/a282/judge-c52.mjs --out <folder> --dist <build> --size d|z|p
import * as L from './a282-lib.mjs'
const { row, sleep } = L
const argv = process.argv.slice(2); const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d }
const size = arg('size', 'd')
L.lot('judge-C52' + size + (arg('unread', '0') === '1' ? '-unread' : ''),'a282 judge-c52 v1')
const p = await L.profile(size === 'p' ? { size: L.PHONE } : size === 'z' ? { dz: 1.25 } : {})
const s = await L.win(p)
/* (v2, `--unread 1`: one unread line on Saber's bell first — Hunter files a Duty naming him — so "Mark all read" stands
   in the foot beside the Show row, as it does whenever anything is unread) */
if (arg('unread', '0') === '1') {
  await L.signIn(s, 'ad2'); await L.go(s, 'inputs')
  await L.press(s, '[data-icday="2026-12-09"]', null, 600); await L.press(s, '#icPopAdd', null, 700)
  const sab = await s.page.evaluate(() => ([...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim() === 'Saber') || {}).value)
  await L.selectIn(s, '#inpEditPerson', sab); await L.selectIn(s, '#inpEditType', 'Duty'); await L.press(s, '#inpEditSave', null, 900)
  if (await L.shown(s, '.floatwin.inpedwin .win-x')) await L.press(s, '.floatwin.inpedwin .win-x', null, 400)
  await L.signOut(s)
}
await L.signIn(s, 'ad', 'a')
const LIST = '[data-testid="bell-list"]'
const measure = () => s.page.evaluate(() => {
  const R = document.querySelector('[data-testid="bell-show"]'); if (!R) return null
  const rr = R.getBoundingClientRect(); const cs = getComputedStyle(R)
  const r1 = v => Math.round(v * 10) / 10
  const btns = [...R.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), c: getComputedStyle(b).color, on: b.getAttribute('aria-pressed') === 'true', left: r1(r.left - rr.left), right: r1(r.right - rr.left), w: r1(r.width), h: r1(r.height), top: r1(r.top - rr.top), textCut: b.scrollWidth > b.clientWidth + 0.5, inSight: r.left >= rr.left - 0.5 && r.right <= rr.right + 0.5, part: r.left < rr.right && r.right > rr.right + 0.5 } })
  const L = document.querySelector('[data-testid="bell-list"]').getBoundingClientRect()
  return { row: { left: r1(rr.left), right: r1(rr.right), cw: R.clientWidth, sw: R.scrollWidth, sl: R.scrollLeft, ox: cs.overflowX, h: r1(rr.height), mask: cs.maskImage || cs.webkitMaskImage || 'none' }, list: { left: r1(L.left), right: r1(L.right), w: r1(L.width) }, vw: innerWidth, btns }
})
async function allOn() {
  for (let i = 0; i < 12; i++) {
    const m = await measure(); const off = m?.btns.find(b => !b.on); if (!off) return true
    await s.page.evaluate(t => { const b = [...document.querySelectorAll('[data-testid="bell-show"] button')].find(b => b.textContent.trim() === t); b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); document.querySelectorAll('[data-a282show]').forEach(e => e.removeAttribute('data-a282show')); b.setAttribute('data-a282show', '1') }, off.t)
    await sleep(250)
    await L.press(s, '[data-testid="bell-show"] button[data-a282show="1"]', null, 400)
    if (!(await L.bellOpenNow(s))) return 'closed'
  }
  return false
}
const made = ['142', '149']
const plan = { 3: ['150'], 4: ['145'], 5: ['146'], 8: ['147', '148', '151'] }
for (const n of [2, 3, 4, 5, 8]) {
  for (const num of plan[n] || []) { await L.newSquadron(s, num, 'Hunter · 142'); made.push(num) }
  await L.go(s, 'viewsched'); await sleep(300)
  await L.bellOpen(s)
  const on = await allOn()
  await s.page.evaluate(() => { const R = document.querySelector('[data-testid="bell-show"]'); if (R) R.scrollLeft = 0 }); await sleep(200)
  const m0 = await measure(); const pic0 = await L.shot(s, `C52j-${size}-${n}-start`, LIST)
  let wheel = null
  if (size !== 'p' && m0 && m0.row.sw > m0.row.cw) {
    const b = await L.boxOf(s, '[data-testid="bell-show"]'); await s.page.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await s.page.mouse.wheel(0, 300); await sleep(400)
    const after = await measure(); wheel = { before: m0.row.sl, after: after.row.sl, stillOpen: await L.bellOpenNow(s) }
    await s.page.evaluate(() => { const R = document.querySelector('[data-testid="bell-show"]'); if (R) R.scrollLeft = 0 }); await sleep(200)
  }
  let tabEnd = null
  if (size !== 'p' && m0 && m0.row.sw > m0.row.cw) {
    await s.page.evaluate(() => { const bs = [...document.querySelectorAll('[data-testid="bell-show"] button')]; bs[bs.length - 2].focus() }); await s.page.keyboard.press('Tab'); await sleep(300)
    const f = await s.page.evaluate(() => (document.activeElement?.textContent || '').trim()); const mt = await measure(); tabEnd = { focused: f, last: mt.btns[mt.btns.length - 1] }
    await s.page.evaluate(() => { const R = document.querySelector('[data-testid="bell-show"]'); R.scrollLeft = R.scrollWidth }); await sleep(250)
  }
  const pic1 = await L.shot(s, `C52j-${size}-${n}-slid-to-end`, LIST)
  row(`C52j ${size} ${n} squadrons: all on by hand (${on}); the row`, 'RECORD', { row: m0?.row, list: m0?.list, vw: m0?.vw, btns: m0?.btns.map(b => `${b.t}${b.on ? '' : '(off)'} ${b.c} ${b.left}-${b.right} h${b.h} top${b.top}${b.textCut ? ' TEXT-CUT' : ''}${b.part ? ' PART' : ''}${b.inSight ? '' : ' hidden'}`), wheel, tabEnd }, [pic0, pic1])
  await L.bellClose(s)
}
await L.finish()
