/* Round 3's sentences — walker B, W17 (F30, A28, A29): the Logic page's line under "An input closes its hours", read on
   screen and tried on the working copy (Tue 14 Jul 2026, Edit Schedule's week): a Meeting filed for Hex 09:00–12:00 —
   Hex flies VL BFM 08:40–10:05 that day — makes him busy at once (the day's warning list); after Saber rejects it,
   cancels it (CX) or marks it Info only, he is free; an upchit and a SANS availability filing never make anyone busy.
   RECORD for him: a man on ATT B, an input of several people. Each case in its own fresh browser world. */
import { open, signIn, as, go, pic, freshOut, closeAll, check, record, nw, summary, sleep, waitToast } from './r3w-b-lib.mjs'
import * as F from './r3w-b-fix.mjs'
console.log('r3w-b-logic v1')
freshOut()
const TUE = '2026-07-14'
const EXPECT = 'On the working copy, an input makes the man it is for busy for the hours it covers, from the moment it is filed. It stops once a scheduler rejects it, cancels it (CX) or marks it Info only. SANS availability and upchits never make anyone busy.'
const allErr = []
let W
const page = () => W.page
async function world() { if (W) { allErr.push(...W.errors); await W.browser.close() } W = await open() }

/* Tuesday's warning lines, as drawn (Edit Schedule, its list opened) */
async function warns(tag) {
  const p = page()
  await closeAll(p); await go(p, 'editsched')
  await p.evaluate(() => { const d = document.querySelector('#eWeek .day[data-day="1"]'); const t = d && d.querySelector('[data-daywarn="1"]'); if (t && !d.querySelector('[data-dwbox="1"]')?.classList.contains('open')) t.click() })
  await sleep(400)
  const lines = await p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="1"] .witem[data-wix]')].filter(e => e.offsetWidth > 0).map(e => e.innerText.replace(/\s+/g, ' ').replace(/ ✕$/, '').trim()))
  const box = p.locator('#eWeek .day[data-day="1"] [data-dwbox="1"]')
  const shot = (await box.count()) ? await pic(p, tag, box, 12) : await pic(p, tag)
  return { lines, shot }
}
const hexMeeting = l => l.some(x => /Hex/.test(x) && /MEETING 09:00/.test(x))
/* file through the Inputs calendar's + Input on 14 Jul; who = one id or several */
async function fileTue({ type, who, start = '09:00', end = '12:00', allday = false }) {
  const p = page()
  await F.toInputsCal(p); await F.allPeople(p)
  const before = await F.iids(p)
  await F.toMonth(p, TUE)
  await p.locator(`#inpCal [data-icday="${TUE}"]`).click({ position: { x: 8, y: 8 } }); await sleep(400)
  await p.locator('#icPopAdd').click(); await p.waitForSelector('[data-testid="win-inputedit"]', { state: 'visible' }); await sleep(300)
  await p.selectOption('#inpEditType', type); await sleep(300)
  const ids = Array.isArray(who) ? who : [who]
  if (await p.locator('#inpEditPerson').isVisible().catch(() => false)) await p.selectOption('#inpEditPerson', ids[0])
  if (ids.length > 1) { await p.locator('[data-testid="pp-several"]').click(); await sleep(250); for (const id of ids.slice(1)) { await p.locator(`[data-pp="${id}"]`).first().click(); await sleep(150) } }
  if (!allday && await p.locator('#inpEditStart').isVisible().catch(() => false)) { await p.fill('#inpEditStart', start); await p.fill('#inpEditEnd', end) }
  const shot = await pic(p, `file-${type.replace(/\s/g, '')}`, p.locator('[data-testid="win-inputedit"]'), 10)
  await p.locator('#inpEditSave').click(); await sleep(700)
  const nod = p.locator('button', { hasText: /^No document$/ }); if (await nod.first().isVisible().catch(() => false)) { await nod.first().click(); await sleep(600) }
  const oil = p.locator('[data-testid="oilconf"]'); if (await oil.isVisible().catch(() => false)) { await p.locator('[data-testid="oil-no"]').click(); await p.locator('[data-testid="oilconf-save"]').click(); await sleep(400) }
  const after = await F.iids(p); const made = after.filter(x => !before.includes(x))
  const still = await p.locator('[data-testid="win-inputedit"]').isVisible().catch(() => false)
  const why = still ? await p.evaluate(() => (document.querySelector('[data-testid="win-inputedit"]')?.innerText || '').replace(/\s+/g, ' ').slice(0, 300)) : ''
  await closeAll(p)
  if (made.length !== 1) throw new Error(`${type} for ${ids}: ${made.length} records made; window open ${still}: ${why}`)
  return { iid: made[0], shot }
}
const recOf = iid => page().evaluate(i => { const r = (window.INPUTS || []).find(x => String(x.iid) === i); return r ? JSON.parse(JSON.stringify(r)) : null }, iid)

/* ---------- the Logic page's line ---------- */
await world()
try {
  await signIn(page(), 'ad'); await go(page(), 'logic')
  const row = page().locator('.lgchk[data-chk="inputcloses"]')
  await row.scrollIntoViewIfNeeded()
  const got = await page().evaluate(() => { const r = document.querySelector('.lgchk[data-chk="inputcloses"]'); if (!r) return null; const nm = [...r.querySelectorAll('.lgnm')].map(e => [...e.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains('lgsr'))).map(n => n.textContent).join('').trim()).join(''); const w = r.querySelector('.lgwhy'); return { nm, why: w ? w.textContent.replace(/\s+/g, ' ').trim() : '', shown: !!w && w.offsetWidth > 0 } })
  check('W17 the Logic page\'s line', got && got.why === EXPECT && got.shown && got.nm === 'An input closes its hours', `name "${got && got.nm}"; line "${got && got.why}"`, [await pic(page(), 'W17-logic-line', row, 30)])
} catch (e) { nw('W17 the Logic page', String(e.message).slice(0, 200)) }

/* ---------- busy from the moment it is filed, then each way it stops ---------- */
async function meetingWorld(tag) {
  await world()
  await signIn(page(), 'ad')
  const w0 = await warns(`${tag}-0-before`)
  await as(page(), 'us')
  const f = await fileTue({ type: 'Meeting', who: F.MAN })
  await as(page(), 'ad')
  const w1 = await warns(`${tag}-1-filed`)
  return { iid: f.iid, w0, w1, fshot: f.shot }
}
try {
  const m = await meetingWorld('W17-busy')
  const r = await recOf(m.iid)
  check('W17 busy from the moment it is filed', !hexMeeting(m.w0.lines) && hexMeeting(m.w1.lines),
    `Ranger filed a Meeting for Hex 09:00–12:00 on Tue 14 Jul (stored: acc "${r.acc}", nobody pressed Accept). Hex's lines before: ${JSON.stringify(m.w0.lines.filter(x => /Hex/.test(x)))}; after: ${JSON.stringify(m.w1.lines.filter(x => /Hex/.test(x)))}`, [m.fshot, m.w0.shot, m.w1.shot])
  /* Reject — the scheduler's Reject on the input's row (data-acc="x"), wherever Edit Schedule draws it */
  const p = page()
  /* Reject stands on the input in Tuesday's Personal Inputs group, folded by default ("To take an input off, press Reject
     on it in Personal Inputs below") — its heading opens it */
  const fold = p.locator('#eWeek [data-pitog="1"]').first()
  await fold.scrollIntoViewIfNeeded(); const pf = await pic(p, 'W17-personal-inputs-folded', fold, 40)
  await fold.click(); await sleep(500)
  const rej = p.locator(`#eWeek .day[data-day="1"] button[data-acc="x"][data-acck="${m.iid}"]`)
  const btn = rej.first()
  record('W17 Reject: its place', `Tuesday's Personal Inputs heading opened; Reject buttons for this input there: ${await rej.count()}`, [pf])
  await btn.scrollIntoViewIfNeeded().catch(() => {})
  const pb = await pic(p, 'W17-reject-button', btn, 80).catch(() => '')
  await btn.click({ timeout: 5000 }); await sleep(600)
  const said = await waitToast(p, 800)
  const w2 = await warns('W17-busy-2-rejected')
  const r2 = await recOf(m.iid)
  check('W17 after Reject he is free', !hexMeeting(w2.lines), `Reject pressed ("${await btn.getAttribute('title').catch(() => '')}"); toast "${said}"; stored acc "${r2.acc}"; Hex's lines: ${JSON.stringify(w2.lines.filter(x => /Hex/.test(x)))}`, [pb, w2.shot])
} catch (e) { nw('W17 busy / Reject', String(e.message).slice(0, 300), [await pic(page(), 'W17-reject-broke').catch(() => '')]) }

async function boardMark(tag, which) {
  const m = await meetingWorld(tag)
  const p = page()
  const ri = await p.evaluate(i => (window.DAYS[1].ground || []).findIndex(g => g.src === i), m.iid)
  await p.evaluate(() => window.openScheduler(1)); await p.waitForSelector('#schedBoard', { timeout: 8000 }); await sleep(900)
  const b = p.locator(`#schedBoard [data-gr${which}="1.${ri}"]`).first()
  await b.scrollIntoViewIfNeeded(); const pb = await pic(p, `${tag}-board-button`, b, 120)
  const title = await b.getAttribute('title')
  await b.click(); await sleep(500)
  let said = ''
  if (which === 'cx') {
    await p.waitForSelector('#cxPop', { state: 'visible', timeout: 4000 })
    await p.fill('#cxReason', 'walk B'); const pc = await pic(p, `${tag}-cx-question`, p.locator('#cxPop'), 20)
    await p.locator('#cxSave').click(); await sleep(500); said = await waitToast(p, 800)
    record(`W17 the CX question`, 'reason typed "walk B", "Cancel line" pressed', [pc])
  } else said = await waitToast(p, 800)
  const after = await pic(p, `${tag}-board-after`)
  await p.locator('#sbDone').click(); await sleep(700)
  const w2 = await warns(`${tag}-2-marked`)
  const r2 = await recOf(m.iid)
  check(`W17 after ${which === 'cx' ? 'CX' : 'Info only'} he is free`, hexMeeting(m.w1.lines) && !hexMeeting(w2.lines),
    `on the Scheduler Board, Tuesday, the Meeting's row: "${title}" pressed; toast "${said}"; stored cx ${r2.cx} info ${r2.info ?? r2.stand}; Hex's lines filed: ${JSON.stringify(m.w1.lines.filter(x => /Hex/.test(x)))}; after: ${JSON.stringify(w2.lines.filter(x => /Hex/.test(x)))}`, [m.w1.shot, pb, after, w2.shot])
}
try { await boardMark('W17-cx', 'cx') } catch (e) { nw('W17 CX', String(e.message).slice(0, 300), [await pic(page(), 'W17-cx-broke').catch(() => '')]) }
try { await boardMark('W17-info', 'info') } catch (e) { nw('W17 Info only', String(e.message).slice(0, 300), [await pic(page(), 'W17-info-broke').catch(() => '')]) }

/* ---------- an upchit never makes anyone busy: Saber files one for Outlaw (who flies VL BFM 08:40–10:05 that day) ---------- */
try {
  await world(); await signIn(page(), 'ad')
  const w0 = await warns('W17-upchit-0-before')
  /* an upchit needs a medical-down entry first ("There is no medical-down entry to upchit — file the medical input first") */
  const d = await fileTue({ type: 'ATT B', who: F.OUT, allday: true })
  const wd = await warns('W17-upchit-1-downchit')
  const p = page()
  await F.toInputsCal(p); await F.allPeople(p); const before = await F.iids(p)
  await F.toMonth(p, TUE); await p.locator(`#inpCal [data-icday="${TUE}"]`).click({ position: { x: 8, y: 8 } }); await sleep(400)
  await p.locator('#icPopAdd').click(); await p.waitForSelector('[data-testid="win-inputedit"]', { state: 'visible' }); await sleep(300)
  await p.selectOption('#inpEditType', 'Upchit'); await sleep(300)
  if (await p.locator('#inpEditPerson').isVisible().catch(() => false)) await p.selectOption('#inpEditPerson', F.OUT)
  const fs = await pic(p, 'file-Upchit', p.locator('[data-testid="win-inputedit"]'), 10)
  await p.locator('#inpEditSave').click(); await sleep(700)
  const nod = p.locator('button', { hasText: /^No document$/ }); if (await nod.first().isVisible().catch(() => false)) { await nod.first().click(); await sleep(600) }
  let us = ''
  if (await p.locator('[data-testid="upconf"]').isVisible().catch(() => false)) { us = await pic(p, 'W17-upchit-summary', p.locator('[data-testid="upconf"]'), 10); await p.locator('[data-testid="upconf-save"]').click(); await sleep(600) }
  const made = (await F.iids(p)).filter(x => !before.includes(x)); await closeAll(p)
  const r = made.length ? await recOf(made[0]) : null
  const w1 = await warns('W17-upchit-2-filed')
  const o0 = w0.lines.filter(x => /Outlaw/.test(x)), od = wd.lines.filter(x => /Outlaw/.test(x)), o1 = w1.lines.filter(x => /Outlaw/.test(x))
  if (!r) nw('W17 upchit', 'the upchit did not land', [fs, us].filter(Boolean))
  else check('W17 an upchit never makes him busy', !o1.some(x => /upchit/i.test(x) || (/^Conflict/.test(x) && !o0.includes(x))),
    `ATT B then an Upchit filed for Outlaw on 14 Jul (stored ${r.type} ${r.date}); Outlaw's lines before ${JSON.stringify(o0)}; with the ATT B ${JSON.stringify(od)}; after the upchit ${JSON.stringify(o1)}`, [d.shot, fs, us, w0.shot, wd.shot, w1.shot].filter(Boolean))
} catch (e) { nw('W17 upchit', String(e.message).slice(0, 300), [await pic(page(), 'W17-upchit-broke').catch(() => '')]) }

/* ---------- SANS availability never makes anyone busy: Marlin (a SANS man planned on RU ACM 14:40–16:05, none filed) ---------- */
try {
  await world(); await signIn(page(), 'ad')
  const w0 = await warns('W17-sans-0-before')
  const p = page()
  await F.toInputsCal(p); await p.locator('#inSansMode').click(); await p.waitForSelector('#sansCal', { state: 'visible' }); await sleep(500)
  const before = await F.iids(p)
  for (let i = 0; i < 12; i++) { const t = (await p.locator('#sc-month').innerText()).toLowerCase(); if (/july\s+2026/.test(t)) break; await p.locator('[data-testid="sc-prev"]').click(); await sleep(450) }
  await p.locator(`#sansCal [data-icday="${TUE}"]`).first().click({ position: { x: 8, y: 8 } }); await sleep(500)
  const daySh = await pic(p, 'W17-sans-day')
  const add = p.locator('[data-testid="sd-add"]').first()
  await add.click(); await p.waitForSelector('[data-testid="win-inputedit"]', { state: 'visible', timeout: 4000 }); await sleep(300)
  if (await p.locator('#inpEditPerson').isVisible().catch(() => false)) await p.selectOption('#inpEditPerson', 'cards')
  if (await p.locator('#inpEditStart').isVisible().catch(() => false)) { await p.fill('#inpEditStart', '13:00'); await p.fill('#inpEditEnd', '17:00') }
  const ws = await pic(p, 'W17-sans-window', p.locator('[data-testid="win-inputedit"]'), 10)
  const winTxt = await p.evaluate(() => (document.querySelector('[data-testid="win-inputedit"]')?.innerText || '').replace(/\s+/g, ' ').slice(0, 200))
  await p.locator('#inpEditSave').click(); await sleep(700)
  const oil = p.locator('[data-testid="oilconf"]'); if (await oil.isVisible().catch(() => false)) { await p.locator('[data-testid="oil-no"]').click(); await p.locator('[data-testid="oilconf-save"]').click(); await sleep(400) }
  const made = (await F.iids(p)).filter(x => !before.includes(x))
  const r = made.length ? await recOf(made[0]) : null
  await closeAll(p)
  const w1 = await warns('W17-sans-1-filed')
  const m0 = w0.lines.filter(x => /Marlin/.test(x)), m1 = w1.lines.filter(x => /Marlin/.test(x))
  if (!r) nw('W17 SANS availability', `nothing filed; the window read "${winTxt}"`, [daySh, ws])
  else check('W17 SANS availability never makes him busy', !m1.some(x => /^(Conflict|Overlap)/.test(x) && !m0.includes(x)),
    `SANS availability filed for Marlin 13:00–17:00 (stored ${r.type} ${r.people ? r.people.map(x => x.p) : r.person} ${r.s / 60}-${r.e / 60}); Marlin's lines before ${JSON.stringify(m0)} after ${JSON.stringify(m1)}`, [daySh, ws, w0.shot, w1.shot])
} catch (e) { nw('W17 SANS availability', String(e.message).slice(0, 300), [await pic(page(), 'W17-sans-broke').catch(() => '')]) }

/* ---------- RECORD for him: ATT B; an input of several people ---------- */
try {
  await world(); await signIn(page(), 'ad')
  const f = await fileTue({ type: 'ATT B', who: F.MAN, allday: true })
  const r = await recOf(f.iid)
  const w1 = await warns('W17-attb-filed')
  record('W17 a man on ATT B (Hex, who flies VL BFM 08:40 that day)', `filed ATT B for Hex (stored ${r.type}, all day ${r.allday}); Hex's lines: ${JSON.stringify(w1.lines.filter(x => /Hex/.test(x)))}`, [f.shot, w1.shot])
} catch (e) { nw('W17 ATT B (RECORD)', String(e.message).slice(0, 300), [await pic(page(), 'W17-attb-broke').catch(() => '')]) }
try {
  await world(); await signIn(page(), 'us')
  const f = await fileTue({ type: 'Meeting', who: [F.MAN, F.OUT] })
  await as(page(), 'ad')
  const w1 = await warns('W17-several-filed')
  record('W17 an input of several people (a Meeting for Hex and Outlaw 09:00–12:00, filed by Ranger)', `lines naming either: ${JSON.stringify(w1.lines.filter(x => /Hex|Outlaw/.test(x)))}`, [f.shot, w1.shot])
} catch (e) { nw('W17 several (RECORD)', String(e.message).slice(0, 300), [await pic(page(), 'W17-several-broke').catch(() => '')]) }
nw('W17 a Meeting across a standby shift (RECORD)', 'not walked by B: walker A walks a Meeting input inside an SC shift (W4, "Overlaps standby"); B found no standby man on Tuesday\'s working copy without building one')

allErr.push(...W.errors); await W.browser.close()
summary(allErr)
