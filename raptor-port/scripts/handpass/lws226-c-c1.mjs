// lws226-c-c1.mjs — walker C, C1: what a tap opens on a day held by a set-hours leave (the ruled window), Saber desktop and
// Ranger (member) phone. (a) LL 09:00–13:00; (b) LL 08:00–10:00, a PM half LL placed beside it; (c) Pick a range over (a)'s day;
// a whole-day Inputs LL beside each as the reference.
//   PORT=4226 ATTEMPT=c1-run1 node scripts/handpass/lws226-c-c1.mjs [desktop] [phone]
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'c1-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, T, sleep, note, shot } = X
const ONLY = process.argv.slice(2)
console.log('version: lws226-c-c1 1, port', L.PORT, 'out', L.OUT)

export const readWin = P => P.evaluate(() => {
  const w = document.querySelector('[data-testid="bid-picker"]')
  const dl = document.querySelector('[data-testid="daylist"]')
  if (!w) return { open: false, daylist: dl ? dl.innerText.replace(/\s+/g, ' ').slice(0, 500) : null }
  const vis = e => e && e.getBoundingClientRect().width > 0
  const por = Object.fromEntries(['full', 'am', 'pm'].map(k => { const b = w.querySelector(`[data-testid="portion-${k}"]`); return [k, b ? (b.getAttribute('aria-pressed') ?? b.className.toString().slice(0, 40)) + (b.disabled ? '(off)' : '') : 'none'] }))
  const held = [...w.querySelectorAll('[data-testid="bid-heldday"], [data-testid="bid-dayline"]')].filter(vis).map(e => { const bx = e.querySelector('.lb, .box, span, b') ; const r = (bx || e).getBoundingClientRect(); return { tid: e.dataset.testid, words: [...e.querySelectorAll('*')].filter(k => !k.children.length && vis(k) && k.textContent.trim()).map(k => k.textContent.trim()).join(' · '), box: bx ? { w: Math.round(r.width), h: Math.round(r.height), cls: bx.className.toString().slice(0, 50) } : null } })
  const leaveBtns = [...w.querySelectorAll('[data-testid^="bid-"]')].filter(e => vis(e) && /^bid-[A-Z]{2,4}$/.test(e.dataset.testid)).map(e => e.dataset.testid.slice(4))
  return { open: true, por, held, leaveBtns, grid: vis(w.querySelector('[data-testid="bid-leave-grid"]')), text: w.innerText.replace(/\s+/g, ' ').slice(0, 700) }
})
const press = async (S, loc, label) => { await loc.scrollIntoViewIfNeeded().catch(() => {}); if (S.phone) { await loc.tap(); await shot(S, `${label}-just-after`) } else await loc.click(); await sleep(700) }
async function cellBox(P, pid, iso) { return P.evaluate(([p, d]) => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); const r = c.getBoundingClientRect(); const box = [...c.querySelectorAll('*')].filter(e => e.getBoundingClientRect().height > 3 && getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)')[0]; const b = box?.getBoundingClientRect(); return { cell: { w: Math.round(r.width), h: Math.round(r.height) }, box: b ? { w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top - r.top) } : null } }, [pid, iso]) }
/* a picture taking in the window and the tapped cell together */
async function shotPair(S, pid, iso, label) {
  const P = S.P
  const a = await P.locator(T(`cell-${pid}-${iso}`)).boundingBox(), b = await P.locator(T('bid-picker')).boundingBox().catch(() => null)
  if (!a || !b) return shot(S, label)
  const vp = await P.evaluate(() => ({ w: innerWidth, h: innerHeight }))
  const x = Math.max(0, Math.min(a.x, b.x) - 80), y = Math.max(0, Math.min(a.y, b.y) - 30)
  const r = Math.min(vp.w, Math.max(a.x + a.width, b.x + b.width) + 20), btm = Math.min(vp.h, Math.max(a.y + a.height, b.y + b.height) + 10)
  return shot(S, label, { clip: { x, y, width: r - x, height: btm - y } })
}

async function caseA(S, iso, tag) {
  const P = S.P
  await B.toCell(S, R, iso)
  const cb = await cellBox(P, R, iso)
  await press(S, P.locator(T(`cell-${R}-${iso}`)), `${tag}-tap`)
  const w = await readWin(P)
  const pic = await shotPair(S, R, iso, `${tag}-window-and-cell`)
  note(S, `${tag} (${iso}, 09:00–13:00): cell ${JSON.stringify(cb)}; window ${JSON.stringify(w)}; pic ${pic}`)
  L.check(S, `C1a-${tag}-window`, w.open && w.leaveBtns.length === 0, `the bid window opened (${w.open}), leave buttons drawn: ${JSON.stringify(w.leaveBtns)}; held lines ${JSON.stringify(w.held?.map(h => h.words))}`)
  L.check(S, `C1a-${tag}-duration-AM`, w.por?.am === 'true', `Duration lit: ${JSON.stringify(w.por)} (expected AM lit, was Whole day)`)
  /* the afternoon: is it offered? press PM and look for leave buttons, then LL if drawn */
  let pm = null
  if (w.open) {
    await press(S, P.locator(`${T('bid-picker')} ${T('portion-pm')}`), `${tag}-PM`)
    const w2 = await readWin(P)
    const p2 = await shot(S, `${tag}-after-PM`)
    let w3 = null, p3 = null
    if (w2.leaveBtns.includes('LL')) { await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), `${tag}-PM-LL`); w3 = await readWin(P); p3 = await shot(S, `${tag}-after-PM-LL`) }
    pm = { w2, w3, pics: [p2, p3].filter(Boolean) }
    note(S, `${tag} PM pressed: ${JSON.stringify(pm)}`)
    const after = await B.readCell(P, R, iso)
    L.check(S, `C1a-${tag}-no-free-PM`, !w2.leaveBtns.length || (w3 && after.boxes.length === 1), `after PM: leave buttons ${JSON.stringify(w2.leaveBtns)}; words "${w2.text.slice(0, 200)}"; LL pressed → ${w3 ? w3.text.slice(0, 200) : 'not pressed'}; cell after ${after?.shape} "${after?.text}"`)
    if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
  }
  return { w, pm }
}
async function caseB(S, iso, tag) {
  const P = S.P
  await B.grid(S)
  const lv0 = await B.readLve(P, R), m0 = await B.manning(S, iso)
  await B.toCell(S, R, iso)
  await press(S, P.locator(T(`cell-${R}-${iso}`)), `${tag}-tap`)
  const w = await readWin(P)
  const pic = await shotPair(S, R, iso, `${tag}-window-and-cell`)
  note(S, `${tag} (${iso}, 08:00–10:00): window ${JSON.stringify(w)}; pic ${pic}`)
  L.check(S, `C1b-${tag}-window`, w.open, `the bid window on the free afternoon: Duration ${JSON.stringify(w.por)}; held ${JSON.stringify(w.held?.map(h => h.words))}; buttons ${JSON.stringify(w.leaveBtns)}`)
  L.check(S, `C1b-${tag}-held-AM`, w.held?.some(h => /AM/.test(h.words)), `held line reads: ${JSON.stringify(w.held?.map(h => h.words))}`)
  if (!w.open) return
  if (!w.por || w.por.pm !== 'true') await press(S, P.locator(`${T('bid-picker')} ${T('portion-pm')}`), `${tag}-PM`)
  const w2 = await readWin(P)
  await shot(S, `${tag}-PM-chosen`)
  if (w2.leaveBtns.includes('LL')) await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), `${tag}-LL`)
  const w3 = await readWin(P)
  if (w3.open && /below|zero|again/i.test(w3.text)) { await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), `${tag}-LL-again`) }
  await shot(S, `${tag}-after-LL`)
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
  await B.grid(S)
  const c = await B.readCell(P, R, iso), lv1 = await B.readLve(P, R), m1 = await B.manning(S, iso)
  const pc = await B.shotCell(S, R, iso, `${tag}-cell-two-halves`)
  const dp = await B.dayPanel(S, iso, `${tag}-day`, [R])
  note(S, `${tag} after PM LL: PM window ${JSON.stringify(w2)}; after-press ${JSON.stringify(w3)}; cell ${c?.shape} ${JSON.stringify(c?.boxes?.map(b => b.t + '@' + b.top + '/' + b.h + ' ' + b.bg + (b.textIn ? '' : ' TEXT-OUT')))}; LVE ${lv0?.fb} → ${lv1?.fb}; manning ${JSON.stringify(m0)} → ${JSON.stringify(m1)}; day ${JSON.stringify(dp.away)} ${JSON.stringify(dp.figs)}; pics ${pc} ${dp.pic}`)
  L.check(S, `C1b-${tag}-two-halves`, c?.shape === 'TOP+BOTTOM' || c?.shape === 'BOTTOM+TOP', `cell ${c?.shape} "${c?.text}"`)
  return { lv0, lv1, m0, m1, dp }
}
async function caseC(S, from, tag) {
  const P = S.P
  await B.toCell(S, R, from)
  await press(S, P.locator(T(`cell-${R}-${from}`)), `${tag}-tap`)
  const w = await readWin(P)
  await press(S, P.locator(`${T('bid-picker')} ${T('span-range')}`), `${tag}-pick-a-range`)
  const st = await P.evaluate(() => { const w = document.querySelector('[data-testid="bid-picker"]'); return w ? { text: w.innerText.replace(/\s+/g, ' ').slice(0, 900), ids: [...new Set([...w.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.dataset.testid))].join(' ') } : null })
  await shot(S, `${tag}-range-open`)
  note(S, `${tag} Pick a range from ${from}: ${JSON.stringify(st)}`)
  return { w, st }
}

if (!ONLY.length || ONLY.includes('desktop')) {
  const S = await L.world('desktop', 'C1d')
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  note(S, `Ranger Official bal typed 20 → ${await B.setOfficial(S, R, 20)}`)
  const fa = await B.file(S, { type: 'LL', person: R, iso: '2026-12-09', span: 'custom', start: '09:00', end: '13:00' })
  const fb = await B.file(S, { type: 'LL', person: R, iso: '2026-12-10', span: 'custom', start: '08:00', end: '10:00' })
  const fw = await B.file(S, { type: 'LL', person: R, iso: '2026-12-11', span: 'all' })
  note(S, `filed: ${JSON.stringify([fa.made, fb.made, fw.made])}`)
  L.check(S, 'C1-fixture', fa.made.length === 1 && fb.made.length === 1 && fw.made.length === 1, 'three leaves filed')
  await L.toWar(S)
  note(S, 'bidding: ' + await X.openBidding(S))
  await caseA(S, '2026-12-09', 'd-a')
  /* the whole-day reference beside it */
  await B.toCell(S, R, '2026-12-11'); await press(S, P.locator(T(`cell-${R}-2026-12-11`)), 'd-ref')
  note(S, `d-ref (11 Dec, whole-day Inputs LL): ${JSON.stringify(await readWin(P))}`); await shotPair(S, R, '2026-12-11', 'd-ref-window-and-cell'); await P.keyboard.press('Escape'); await sleep(300)
  await caseB(S, '2026-12-10', 'd-b')
  const c = await caseC(S, '2026-12-08', 'd-c')
  /* choose 8 → 11 Dec in the range if a calendar of dates is drawn */
  const ends = await P.evaluate(() => [...document.querySelectorAll('[data-testid="bid-picker"] [data-iso]')].map(e => e.dataset.iso).slice(0, 40))
  note(S, `range dates drawn: ${JSON.stringify(ends)}`)
  if (ends.includes('2026-12-11')) {
    await P.locator(`${T('bid-picker')} [data-iso="2026-12-11"]`).first().click(); await sleep(700)
    const st = await P.evaluate(() => document.querySelector('[data-testid="bid-picker"]')?.innerText.replace(/\s+/g, ' ').slice(0, 900))
    await shot(S, 'd-c-range-8-11')
    note(S, `range 8–11 Dec: ${st}`)
    L.check(S, 'C1c-skipped', /9 Dec/.test(st || '') && /LL/.test(st || ''), `the range's words: "${st}"`)
  } else L.check(S, 'C1c-skipped', false, 'NOT WALKED by this script: the range end could not be chosen — see the picture')
  L.check(S, 'C1d-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
if (!ONLY.length || ONLY.includes('phone')) {
  const S = await L.world('phone', 'C1p')
  const P = S.P
  await X.prove(S)
  await L.signIn(S)
  const fa = await B.file(S, { type: 'LL', person: R, iso: '2026-12-16', span: 'custom', start: '09:00', end: '13:00' })
  const fb = await B.file(S, { type: 'LL', person: R, iso: '2026-12-17', span: 'custom', start: '08:00', end: '10:00' })
  const fw = await B.file(S, { type: 'LL', person: R, iso: '2026-12-18', span: 'all' })
  L.check(S, 'C1p-fixture', fa.made.length === 1 && fb.made.length === 1 && fw.made.length === 1, 'three leaves filed')
  await L.toWar(S)
  note(S, 'bidding: ' + await X.openBidding(S))
  await L.switchUser(S, 'us', 'us')
  note(S, `member view: Approvals tab drawn ${await P.locator(T('lw-tab-approvals')).isVisible().catch(() => false)}`)
  await caseA(S, '2026-12-16', 'p-a')
  await B.toCell(S, R, '2026-12-18'); await press(S, P.locator(T(`cell-${R}-2026-12-18`)), 'p-ref')
  note(S, `p-ref (18 Dec, whole-day Inputs LL): ${JSON.stringify(await readWin(P))}`); await shot(S, 'p-ref-window'); await P.keyboard.press('Escape'); await sleep(300)
  await caseB(S, '2026-12-17', 'p-b')
  L.check(S, 'C1p-err', S.errs.filter(e => !/storage may be full|IndexedDB|Blob/i.test(e)).length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
L.summary()
