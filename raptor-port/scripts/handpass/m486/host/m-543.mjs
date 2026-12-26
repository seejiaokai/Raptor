// m-543 v1 (chat 543, 23 Dec 26) - the host's look at the Post out windows once SANS is no longer offered (D2163, D3164:
// Overseas Sqn lights in its place), and the pictures of the small questions put to him. Presses only. On a reserved port:
//   LANES=sans,drag,title,swap,picks SIZES=d,p WALK_PORT=<port> WALK_BROWSERS=1 node --import ./scripts/pc-browser.mjs scripts/handpass/m486/host/m-543.mjs
import * as L from './m-more.mjs'
import { finishWalk } from '../../walk-late.mjs'
const { say, J, shot, sleep, hit, vis, go } = L
const MON = Date.parse('2026-07-13T09:00:00+08:00')
const WANT = (process.env.LANES || 'sans,drag,title,swap,picks').split(','), SIZES = (process.env.SIZES || 'd,p').split(',')
let bad = 0
const tid = t => `[data-testid="${t}"]`
const WINDOW = '.floatwin.inpedwin'
const is = (name, got, want) => { const ok = J(got) === J(want); if (!ok) bad++; say(ok ? 'PASS' : 'FAIL', name, '| got', J(got), ok ? '' : '| want ' + J(want)) }
const lane = async (name, phone, clock, fn) => {
  const s = await L.open({ phone, clock }); s.phone = phone
  try { await fn(s) } catch (e) { bad++; say('ERROR', name, e.message.split('\n')[0]); await shot(s, name + '-error').catch(() => {}) }
  say(name, 'errs', J(s.errs)); if (s.errs.length) bad++; await L.done(s)
}
const text = (s, sel) => s.page.evaluate(q => { const e = [...document.querySelectorAll(q)].find(x => x.getBoundingClientRect().width > 1); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null }, sel)
const lit = (s, stem) => s.page.evaluate(q => [...document.querySelectorAll(`[data-testid^="${q}-"][aria-pressed]`)].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()), stem)
const person = async (s, label) => {
  const v = await s.page.evaluate(l => [...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim().startsWith(l))?.value, label)
  await s.page.selectOption('#inpEditPerson', v); await sleep(250)
}
async function calendar(s) { await go(s, 'inputs'); await sleep(500); if (!(await vis(s, '[data-icday]').count())) await hit(s, '#inCalBtn', 700) }
async function shutAll(s) {
  for (let i = 0; i < 6; i++) {
    const n = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin .win-x')].findIndex(e => { const r = e.getBoundingClientRect(); return r.width > 1 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }))
    if (n < 0) return
    await hit(s, s.page.locator('.floatwin .win-x').nth(n), 500)
  }
}
async function file(s, { who, type, day, remark }) {
  await calendar(s)
  const d = vis(s, `[data-icday="${day}"]`).first(); await d.scrollIntoViewIfNeeded(); await d.click({ position: { x: 10, y: 10 } }); await sleep(700); await hit(s, '#icPopAdd', 800)
  await person(s, who); await s.page.selectOption('#inpEditType', type); await sleep(250); if (remark) await s.page.fill('#inpEditRmk', remark)
  await hit(s, '#inpEditSave', 1000)
}
async function openRow(s, who, type) {
  await shutAll(s); await go(s, 'inputs'); await sleep(400); if (await vis(s, '#inListBtn').count()) await hit(s, '#inListBtn', 700)
  const r = s.page.locator('#inBody tr[data-iid], #inList [data-iid]').filter({ hasText: who }).filter({ hasText: type }).filter({ visible: true }).first()
  await r.scrollIntoViewIfNeeded(); const iid = await r.getAttribute('data-iid')
  await hit(s, r.locator(tid('in-open') + ', ' + tid('inl-open')).first(), 800); return iid
}
/* on a phone the window is pulled down by its title so the bar's Undo can be reached, as he does it */
async function undo(s) {
  if (s.phone) {
    const b = await vis(s, WINDOW + ' .win-ttl').first().boundingBox()
    if (b && b.y < 300) { const x = b.x + 40, y = b.y + b.height / 2; await s.page.mouse.move(x, y); await s.page.mouse.down(); for (let i = 1; i <= 10; i++) await s.page.mouse.move(x, y + i * 30); await s.page.mouse.up(); await sleep(400) }
  }
  for (const u of ['#undoBtn', '#dkUndo', '[data-act="undo"]']) if (await vis(s, u).count()) { await hit(s, u, 50); return }
}
const top = s => s.page.evaluate(q => { const w = document.querySelector(q); for (const e of [w, ...w.querySelectorAll('*')]) if (e.scrollTop) e.scrollTop = 0 }, WINDOW)
async function pickBox(s, box, iso) {
  await hit(s, tid(box), 500)
  const d = s.page.locator(`[data-testid$="-day-${iso}"]`).filter({ visible: true }).first(); await hit(s, d, 600)
}

for (const z of SIZES) {
  const phone = z === 'p'
  /* Anvil, posted out as SANS from Tue 14 Jul (run already, it is Wed 15): on 10 Jul he is not SANS yet, on 16 Jul he is */
  if (WANT.includes('sans')) await lane('sans-' + z, phone, L.WED, async s => {
    await L.signIn(s, 'saber'); await L.war(s)
    const id = process.env.MAN || 'shaft'
    say('sheet', await L.postSheet(s, id, '2026-07-14')); await hit(s, tid('po-sans'), 300); await hit(s, tid('po-confirm'), 1200)
    say('sheet', await L.postSheet(s, id, '2026-07-10')); say('offered', J(await lit(s, 'po')))
    await hit(s, tid('po-sans'), 300); await shot(s, z + '-sans-1-picked'); say('line', await text(s, tid('po-line')))
    await pickBox(s, 'po-date', '2026-07-16'); await shot(s, z + '-sans-2-gone')
    is(z + ' SANS gone, Overseas Sqn lit', await lit(s, 'po'), ['✓ Overseas Sqn', 'Delete'])
    say('line', await text(s, tid('po-line')))
    await pickBox(s, 'po-date', '2026-07-09')
    is(z + ' an earlier day: SANS lit again', await lit(s, 'po'), ['Overseas Sqn', 'Delete', '✓ SANS'])
    await pickBox(s, 'po-date', '2026-07-16'); await hit(s, tid('po-confirm'), 1200); await shot(s, z + '-sans-3-saved')
    is(z + ' the window closed on Post out', await text(s, tid('post-err')), null)
  })
  if (WANT.includes('drag') && !phone) await lane('drag-' + z, phone, MON, async s => {
    await L.signIn(s, 'saber'); await file(s, { who: 'Hex', type: 'Duty', day: L.ISO.fri, remark: 'gate watch' })
    const iid = await openRow(s, 'Hex', 'gate watch'); await shutAll(s); await calendar(s)
    const bar = vis(s, `[data-iid="${iid}"], [data-icid="${iid}"], [data-inp="${iid}"]`).first()
    await hit(s, bar, 900); const tue = vis(s, tid('inpEdCal-day-' + L.ISO.tue)).first(); await tue.scrollIntoViewIfNeeded(); await hit(s, tue, 500); await shot(s, z + '-drag-1-picked')
    const c = await bar.boundingBox(), t = await vis(s, `[data-icday="${L.ISO.wed}"]`).first().boundingBox()
    await s.page.mouse.move(c.x + 12, c.y + c.height / 2); await s.page.mouse.down()
    for (let i = 1; i <= 12; i++) await s.page.mouse.move(c.x + 12 + (t.x + t.width / 2 - c.x - 12) * i / 12, c.y + c.height / 2 + (t.y + t.height - 14 - c.y - c.height / 2) * i / 12)
    await sleep(200); await s.page.mouse.up(); await sleep(900); await shot(s, z + '-drag-2-dropped'); await top(s); await sleep(300); await shot(s, z + '-drag-3-box')
    say('window', (await text(s, WINDOW) || '').slice(0, 300))
  })
  if (WANT.includes('title')) await lane('title-' + z, phone, MON, async s => {
    await L.signIn(s, 'saber'); await file(s, { who: 'Hex', type: 'Meeting', day: L.ISO.wed }); await openRow(s, 'Hex', 'eeting')
    const d = vis(s, tid('inpEdCal-day-2026-07-22')); await d.scrollIntoViewIfNeeded(); await hit(s, d, 500); await shot(s, z + '-title')
    say('title', await text(s, WINDOW + ' .win-ttl'))
  })
  if (WANT.includes('swap')) await lane('swap-' + z, phone, MON, async s => {
    await L.signIn(s, 'saber'); await file(s, { who: 'Hex', type: 'Meeting', day: L.ISO.wed })
    await openRow(s, 'Hex', 'eeting'); await person(s, 'Cinder'); await hit(s, '#inpEditSave', 1000)
    await openRow(s, 'Cinder', 'eeting'); await s.page.fill('#inpEditRmk', 'bring keys'); await shot(s, z + '-swap-1-typed')
    await undo(s); say('note', await L.waitNote(s)); await sleep(250); await shot(s, z + '-swap-2-undone')
  })
  if (WANT.includes('picks')) await lane('picks-' + z, phone, MON, async s => {
    await L.signIn(s, 'saber'); await file(s, { who: 'Hex', type: 'Meeting', day: L.ISO.wed })
    await openRow(s, 'Hex', 'eeting'); await hit(s, tid('inpEdCal-day-' + L.ISO.thu), 400); await hit(s, '#inpEditSave', 1000)
    await openRow(s, 'Hex', 'eeting'); await hit(s, tid('inpEdCal-day-2026-07-22'), 400); await shot(s, z + '-picks-1-picked')
    await undo(s); say('note', await L.waitNote(s)); await sleep(250); await shot(s, z + '-picks-2-undone')
  })
}
await L.closeAll(); await finishWalk(bad ? 1 : 0)
