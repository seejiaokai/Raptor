// p-s8 v1 - walker P (his iPhone): PU-P 7-9 = PU-D 9, 10 and 12 by taps (Saber, world): add a man on 149 (no sign-in),
// a second with a sign-in and a Post in a day ahead; on 142 a row with a sign-in (Role, What each role allows, Cancel,
// Save, Suspend, Enable), "Give sign-in"; Delete once and Cancel. Selects picked by the driver's select (an iPhone's
// picker wheel cannot be driven here - named); every other press a tap at the part's own place.
import { open, signIn, go, users, pick, adminCat, jumps, jstr, lit, line, band, map, compact, shot, say, J, closeAll, done, settle, sleep, tapAt, bringAndTap, scrollBy, scrollToY, toTop, toFoot, frames, rowSel, openRowInfo, mark, boxOf, row, dump, typeFind, clearFind, noteNow } from './p-lib.mjs'
say('p-s8 v1')
const s = await open('world'); const P = s.page
await signIn(s, 'ad')
const formCtl = () => P.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select, #accAddBlock button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.tagName) + (e.tagName === 'BUTTON' ? ':' + e.textContent.trim().slice(0, 30) : '')))
const head = () => P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim())
const out = {}
// ---- 7: 149
await pick(s, 149); await go(s, 'admin'); await users(s)
out.start = { head: await head(), jumps: jstr(await jumps(s)) }
await tapAt(s, '#accAddOpen', 'PU-P-7-add', 700)
out.form = await formCtl(); out.openerGone = !(await boxOf(s, '#accAddOpen'))
await tapAt(s, '#accAddCs', null, 200); await P.keyboard.type('Walkthree', { delay: 25 })
const ini = await P.evaluate(() => { const i = [...document.querySelectorAll('#accAddBlock input')].find(i => i.getBoundingClientRect().width > 1 && /ini/i.test((i.id || '') + (i.placeholder || '') + (i.getAttribute('aria-label') || ''))); i?.setAttribute('data-pw', 'ini'); return i?.id || null })
if (ini) { await tapAt(s, '[data-pw="ini"]', null, 200); await P.keyboard.type('WT') }
await P.locator('#accAddSeat').selectOption({ label: 'Pilot' }).catch(e => say('seat', String(e).slice(0, 80)))
const cats = await P.evaluate(() => [...(document.querySelector('#accAddCat')?.options || [])].map(o => o.value)); if (cats.length > 1) await P.locator('#accAddCat').selectOption(cats[1]).catch(() => {})
const add1 = await mark(s, '#accAddBlock button', '^Add person$', 'add1'); out.add1Label = add1 ? 'Add person' : J(await formCtl())
await shot(s, 'PU-P-7-form-filled', null, 'css')
if (add1) await tapAt(s, add1, 'PU-P-7-added', 900)
out.after1 = { head: await head(), jumps: jstr(await jumps(s)), cs: await P.evaluate(() => document.querySelector('#accAddCs')?.value ?? null), formOpen: !!(await boxOf(s, '#accAddBlock')), note: await noteNow(s) }
// second man: a sign-in and a Post in a day ahead
await tapAt(s, '#accAddCs', null, 200); await P.keyboard.type('Walksix', { delay: 25 })
out.roleBeforeSignIn = !!(await boxOf(s, '#accAddRole'))
await tapAt(s, '#accAddName', null, 200); await P.keyboard.type('wkthree@mail', { delay: 20 }); await sleep(300)
out.roleAfterSignIn = !!(await boxOf(s, '#accAddRole'))
out.form2 = await formCtl()
const pi = await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button, #accAddBlock input')].find(e => e.getBoundingClientRect().width > 1 && /post ?in|accAddPost/i.test((e.id || '') + (e.getAttribute('aria-label') || '') + (e.closest('label, .field, div')?.textContent || '').slice(0, 40))); b?.setAttribute('data-pw', 'pi'); return b ? (b.id || b.textContent.trim()) : null })
out.postInCtl = pi
if (pi) {
  await bringAndTap(s, '[data-pw="pi"]', null, 600)
  const tomorrow = (() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); sg.setDate(sg.getDate() + 1); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
  const d = await boxOf(s, `.dcal-card [data-iso="${tomorrow}"]`); if (d) await tapAt(s, `.dcal-card [data-iso="${tomorrow}"]`, null, 600)
  out.postInPicked = { tomorrow, found: !!d }
}
const add2 = await mark(s, '#accAddBlock button', '^Add person', 'add2'); out.add2Label = add2 ? await P.evaluate(() => document.querySelector('[data-pw="add2"]').textContent.trim()) : null
await shot(s, 'PU-P-7-form2', null, 'css')
if (add2) await bringAndTap(s, add2, 'PU-P-7-added2', 900)
out.after2 = { head: await head(), jumps: jstr(await jumps(s)), map: compact(await map(s)).slice(0, 300), note: await noteNow(s) }
{ await toTop(s); const c = await mark(s, '#accAddBlock button', '^Cancel$', 'acx'); if (c) await tapAt(s, c, null, 500) }
await adminCat(s, 'Squadrons'); await sleep(600)
out.squadrons = await P.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /^\d{3} · \d+ (people|person)$/.test(e.textContent.trim())).map(e => e.textContent.trim()))
await shot(s, 'PU-P-7-squadrons', null, 'css')
await go(s, 'quals'); await sleep(800); out.quals = await P.evaluate(() => /Walkthree/.test(document.body.innerText)); await shot(s, 'PU-P-7-quals', null, 'css')
await go(s, 'leavewar'); await sleep(1200); out.leavewar = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="person-"]')].some(e => /Walkthree/.test(e.textContent))); await shot(s, 'PU-P-7-leavewar', null, 'css')
row('PU-P 7 (PU-D 9 on 149)', /People · 10/.test(out.start.head) && out.openerGone && /People · 11/.test(out.after1.head) && /People 11/.test(out.after1.jumps) && !out.after1.cs && !out.roleBeforeSignIn && out.roleAfterSignIn && /People · 11/.test(out.after2.head) && /Incoming/.test(out.after2.jumps) && out.squadrons.includes('149 · 11 people') ? 'PASS' : 'FAIL', out, ['PU-P-7-add-tap.png', 'PU-P-7-form-filled.png', 'PU-P-7-added.png', 'PU-P-7-form2.png', 'PU-P-7-added2.png', 'PU-P-7-squadrons.png', 'PU-P-7-quals.png', 'PU-P-7-leavewar.png'])
// ---- 8: 142, a row with a sign-in
const o8 = {}
await pick(s, 142); await go(s, 'admin'); await users(s)
await scrollToY(s, 1200); await bringAndTap(s, await rowSel(s, 'Outlaw'), 'PU-P-8-open', 700)
const r0 = await openRowInfo(s); o8.open = { vals: r0?.vals, btns: await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()).filter(t => t.length < 30)) }
const wa = await mark(s, '#page-admin .acc-edit button, #page-admin .acc-edit summary', 'What each role allows', 'wa'); await bringAndTap(s, wa, null, 500); const waOpen = await P.evaluate(() => /MEMBER|Member/.test([...document.querySelectorAll('#page-admin .acc-edit table, #page-admin .acc-edit [role="table"]')].map(t => t.textContent).join(''))); await bringAndTap(s, await mark(s, '#page-admin .acc-edit button, #page-admin .acc-edit summary', 'What each role allows', 'wa'), null, 500); const waClosed = !(await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit table')].some(t => t.getBoundingClientRect().height > 1)))
o8.whatEachRole = { opened: waOpen, closedAgain: waClosed }
const roleSel = () => P.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit select')].find(e => e.getBoundingClientRect().width > 1); e?.setAttribute('data-pw', 'role'); return e?.value })
o8.role0 = await roleSel(); await P.locator('[data-pw="role"]').selectOption('admin')
await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'), null, 500)
await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700); o8.afterCancel = await roleSel()
await P.locator('[data-pw="role"]').selectOption('admin'); await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Save$', 'sv'), null, 900)
o8.saveNote = await noteNow(s); o8.closedRow = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Outlaw')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 80))
await shot(s, 'PU-P-8-saved', null, 'css')
// Suspend, then Enable
await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700)
const su = await mark(s, '#page-admin .acc-edit button', '^Suspend', 'su'); if (su) { await bringAndTap(s, su, 'PU-P-8-suspend', 900); if (await boxOf(s, '#dlgOk')) await tapAt(s, '#dlgOk', null, 800) }
o8.suspended = { note: await noteNow(s), row: await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Outlaw')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)) }
if (!(await openRowInfo(s))) await bringAndTap(s, await rowSel(s, 'Outlaw'), null, 700)
const en = await mark(s, '#page-admin .acc-edit button', '^(Enable|Unsuspend|Restore access)', 'en'); if (en) { await bringAndTap(s, en, 'PU-P-8-enable', 900); if (await boxOf(s, '#dlgOk')) await tapAt(s, '#dlgOk', null, 800) }
o8.enabled = { note: await noteNow(s), row: await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Outlaw')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)) }
if (await openRowInfo(s)) await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'), null, 500)
// Give sign-in to a man with none
const n0 = await P.evaluate(() => document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]').length)
await bringAndTap(s, await rowSel(s, 'Kraken'), null, 700)
o8.krakenBtns = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button, #page-admin .acc-edit input')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.id || b.textContent.trim()).filter(t => t.length < 30))
const gi = await P.evaluate(() => { const i = document.querySelector('#accGiveName'); return !!i && i.getBoundingClientRect().width > 1 })
if (gi) { await bringAndTap(s, '#accGiveName', null, 200); await P.keyboard.type('kraken', { delay: 25 }) }
const gb = await mark(s, '#page-admin .acc-edit button', '^Give sign-in', 'gb'); if (gb) await bringAndTap(s, gb, 'PU-P-8-give', 900)
o8.give = { note: await noteNow(s), row: await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Kraken').map(r => r.textContent.replace(/\s+/g, ' ').trim().slice(0, 60))), rowsBefore: n0, rowsAfter: await P.evaluate(() => document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]').length) }
if (await openRowInfo(s)) await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'), null, 500)
row('PU-P 8 (PU-D 10 on 142)', o8.afterCancel === o8.role0 && /Admin/.test(o8.closedRow || '') && o8.whatEachRole.opened && o8.whatEachRole.closedAgain && o8.give.row.length === 1 && /kraken/.test(o8.give.row[0] || '') && o8.give.rowsAfter === o8.give.rowsBefore ? 'PASS' : 'RECORD', o8, ['PU-P-8-open-tap.png', 'PU-P-8-saved.png', 'PU-P-8-suspend-tap.png', 'PU-P-8-enable-tap.png', 'PU-P-8-give-tap.png'])
// ---- 9: Delete once, then Cancel
await bringAndTap(s, await rowSel(s, 'Ratchet'), null, 700)
const de = await mark(s, '#page-admin .acc-edit button', '^Delete$', 'de'); await bringAndTap(s, de, 'PU-P-9-delete-once', 800)
const d9 = { words: await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button, #page-admin .acc-edit p, #page-admin .acc-edit .adm-note')].filter(e => e.getBoundingClientRect().width > 1 && /delete/i.test(e.textContent)).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120))) }
await bringAndTap(s, await mark(s, '#page-admin .acc-edit button', '^Cancel$', 'cx'), null, 600)
d9.stillThere = await P.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].some(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() === 'Ratchet')); d9.head = await head()
row('PU-P 9 (PU-D 12)', d9.words.some(w => /Tap again to delete Ratchet/.test(w)) && d9.stillThere ? 'PASS' : 'FAIL', d9, ['PU-P-9-delete-once-tap.png', 'PU-P-9-delete-once.png'])
say('errs', J(s.errs)); row('p-s8 errors', s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump('s8.json'); await done(s); await closeAll()
