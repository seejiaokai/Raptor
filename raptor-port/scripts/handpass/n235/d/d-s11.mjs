// d-s11 v1 - walker D, his PC, `world`: the branches cut earlier. J12/J58 (Saber): a real change (Kestrel given View of
// 142), then Osprey's short row picked View, every jump pressed, Undo in the top bar (it must take back Kestrel's View, not
// a jump), then Save Osprey (no false refusal). J43 (Saber, Hunter's lines made first): a landing through a tick that hides
// the man; with his own row open and changed; with another man's row open and changed. J07 after a landing: a press on an
// empty part and a search press keep the landing's hold; one wheel notch ends it.
import { open, signIn, signOut, users, adminCat, go, pick, jumps, jstr, lit, line, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, sleep, pressAt, wheel, frames, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, noteNow, vis, curPage } from './d-lib.mjs'
say('d-s11 v1')
const TT = id => `[data-testid="${id}"]`
const TODAY = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const s = await open('world'); const P = s.page
const tapD = async (sel, ms = 500) => { const l = vis(s, sel).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 8000 }); await sleep(ms) }
const noteOf = async () => { for (let i = 0; i < 10; i++) { const n = await noteNow(s); if (n) return n; await sleep(120) } return '' }
const usersPage = async () => { if (await curPage(s) !== 'admin') await go(s, 'admin'); await adminCat(s, 'Users'); await settle(s) }
const foldRow = async (n, cs) => { const u = await P.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-dwf', n); return { u: b.dataset.fold, open: b.getAttribute('aria-expanded') } }, String(n)); if (u.open === 'false') await bringAndPress(s, `[data-dwf="${n}"]`, 500); return P.evaluate(({ u, cs }) => { const r = [...document.querySelectorAll(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); if (!r) return null; document.querySelectorAll('[data-dwr]').forEach(e => e.removeAttribute('data-dwr')); r.setAttribute('data-dwr', '1'); return '.acc-row[data-dwr="1"] .acc-tap' }, { u: u.u, cs }) }
async function postOut(cs, outcome, iso) {
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await tapD(TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await tapD(TT('month-DEC'), 1200)
  await tapD(cell, 800); await tapD(TT('bid-more'), 500); await tapD(TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) { const chip = vis(s, TT('po-' + o)).first(); if (!(await chip.count())) continue; const on = (await chip.getAttribute('aria-pressed')) === 'true'; if (on !== (o === outcome)) { await chip.click(); await sleep(400) } }
  await tapD(TT('po-confirm'), 900); if (await vis(s, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
}
const bellLines = () => P.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] button.bl-line')].filter(e => e.getBoundingClientRect().height > 1).map((e, i) => { e.setAttribute('data-dwbell', String(i)); return i + ': ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 90) }))
async function land(re, tag) {
  let lines = await bellLines(); if (!lines.length) { await pressAt(s, '#notifyBell', 600); lines = await bellLines() }
  const i = lines.findIndex(l => re.test(l)); if (i < 0) return { tag, none: true, lines }
  await pressAt(s, `[data-dwbell="${i}"]`, 0); await sleep(400); await settle(s); await sleep(300)
  const r = await P.evaluate(() => { const ring = document.querySelector('#page-admin .acc-row.acc-ring'); const rr = ring?.getBoundingClientRect(); const t = document.getElementById('accTop')?.getBoundingClientRect(); return { ring: ring?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null, ringTop: rr ? Math.round(rr.top) : null, bandFoot: t ? Math.round(t.bottom + 12) : null, find: document.getElementById('accFind')?.value, filter: document.getElementById('accFilter')?.textContent.replace(/\s+/g, ' ').trim() } })
  const res = { tag, line: lines[i], y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+'), open: (await openRowInfo(s)) && { name: (await openRowInfo(s)).name, vals: (await openRowInfo(s)).vals, pressed: (await openRowInfo(s)).pressed }, note: await noteNow(s), ...r }
  await shot(s, `J43-${tag}`); say('LAND', J(res)); return res
}
const out = {}
// Hunter makes two lines for Saber: Ace to SANS today, Blade to SANS today
await signIn(s, 'ad2'); await postOut('Ace', 'sans', TODAY); await postOut('Blade', 'sans', TODAY); await signOut(s)
await signIn(s, 'ad'); await usersPage()
// J12 / J58: a real change first - Kestrel given View of 142 (149's fold)
const ks = await foldRow(149, 'Kestrel'); await bringAndPress(s, ks, 600); await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]', 300); await bringAndPress(s, '#accEdSave', 0); out.kestrel = await noteOf(); await sleep(600)
out.undoTitle0 = await P.evaluate(() => document.getElementById('undoBtn').title)
const os = await foldRow(149, 'Osprey'); await bringAndPress(s, os, 600); await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]', 300)
for (const k of ['people', 'others']) { await pressAt(s, JS(k), 0); await settle(s); await sleep(1500) }
out.undoTitle1 = await P.evaluate(() => document.getElementById('undoBtn').title)
await pressAt(s, '#undoBtn', 700); out.undoNote = await noteOf(); out.afterUndoOpen = (await openRowInfo(s))?.pressed
await shot(s, 'J12-undo-after-jumps')
await bringAndPress(s, '#accEdSave', 0); out.ospreySave = await noteOf(); await sleep(600)
row('J12 Undo', /Kestrel/.test(out.undoNote) ? 'PASS' : 'FAIL', { kestrelSave: out.kestrel, undoTitleBefore: out.undoTitle0, undoTitleAfterJumps: out.undoTitle1, undoNote: out.undoNote, openRowAfterUndo: out.afterUndoOpen }, ['J12-undo-after-jumps.png'])
row('J58 unrelated Undo', /^Saved/.test(out.ospreySave) ? 'PASS' : 'FAIL', { ospreySave: out.ospreySave }, ['J12-undo-after-jumps.png'])
// J43: a tick that hides the man (WSOs ticked, Ace a pilot)
await toTop(s); await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*WSOs\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'wso'); const c = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*A\s*$/.test(b.textContent)); if (c) c.setAttribute('data-dw', 'cata') }); await pressAt(s, '[data-dw="wso"]', 300); await pressAt(s, '[data-dw="cata"]', 300); await P.keyboard.press('Escape'); await sleep(200)
out.tickBefore = await P.evaluate(() => document.getElementById('accFilter').textContent.replace(/\s+/g, ' ').trim())
out.tick = await land(/Ace/, 'tick-hides-him')
// J43: his own row open and changed (Ace: Give sign-in box typed), then his line
await pressAt(s, '#notifyBell', 300).catch(() => {}); await P.keyboard.press('Escape'); await sleep(200)
await usersPage(); await toTop(s)
await bringAndPress(s, await rowSel(s, 'Ace'), 600)
const gv = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => /^Give sign-in$/.test(b.textContent.trim())); if (b) b.setAttribute('data-dwg', '1'); return !!b }); if (gv) await bringAndPress(s, '[data-dwg="1"]', 500)
const gi = await P.evaluate(() => { const i = document.getElementById('accGiveName'); if (i) i.setAttribute('data-dwgi', '1'); return !!i }); if (gi) { await bringAndPress(s, '[data-dwgi="1"]', 100); await P.keyboard.type('acewk@mail') }
out.ownBefore = (await openRowInfo(s))?.vals
await toFoot(s)
out.own = await land(/Ace/, 'own-row-open')
// J43: another man's row open and changed (Outlaw), then Blade's line
await P.keyboard.press('Escape'); await sleep(200); if (await openRowInfo(s)) { await P.keyboard.press('Escape'); await sleep(200) }
await bringAndPress(s, await rowSel(s, 'Outlaw'), 600); await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]', 300)
out.otherBefore = (await openRowInfo(s))?.pressed
out.other = await land(/Blade/, 'other-row-open')
await sleep(300); out.outlawAfter = await P.evaluate(() => !!document.querySelector('.acc-row[data-person] .acc-edit') && document.querySelector('.acc-edit')?.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim())
row('J43', 'RECORD', out, ['J43-tick-hides-him.png', 'J43-own-row-open.png', 'J43-other-row-open.png'])
// J07 after a landing: People held by the landing (Blade)
await P.keyboard.press('Escape'); await sleep(200); if (await openRowInfo(s)) { await P.keyboard.press('Escape'); await sleep(200) }
const j7 = {}
await toFoot(s); const l1 = await land(/Blade/, 'j07-landing'); j7.landing = { lit: l1.lit, y: l1.y }
await P.mouse.click(1400, 600); await sleep(300); j7.a = { lit: (await lit(s)).join('+'), y: await P.evaluate(() => Math.round(scrollY)) }
const yb = await P.evaluate(() => Math.round(scrollY)); await pressAt(s, '#accFind', 300); j7.c = { lit: (await lit(s)).join('+'), y0: yb, y: await P.evaluate(() => Math.round(scrollY)) }
await P.mouse.click(1400, 600); await wheel(s, -100); await settle(s); j7.i = { lit: (await lit(s)).join('+'), y: await P.evaluate(() => Math.round(scrollY)) }
await shot(s, 'J07-after-landing-wheel')
row('J07 after a landing', j7.a.lit === j7.landing.lit && j7.c.lit === j7.landing.lit && j7.c.y === j7.c.y0 ? 'PASS' : 'RECORD', j7, ['J43-j07-landing.png', 'J07-after-landing-wheel.png'])
say('errs', s.errs)
dump('s11.json')
await done(s); await closeAll()
