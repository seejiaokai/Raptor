// c299-a-reset v1 (walker A) — C17 C18 (Reset) and C15 (the preview with little on his bell). Hunter, Saber, Kestrel; desktop
import * as A from './c299-a-lib.mjs'
const { row, check, shot, sleep } = A
A.lot('a3-reset', 'v1')
const p = await A.profile(); const s = await A.win(p)
const { page } = s
const GOLD = 'rgb(212, 175, 55)'
await A.signIn(s, 'ad')
// C15 (a): Saber's own bell has no lines at all (fresh)
await A.newSquadron(s, 150, 'Kestrel · 149')
await A.display(s)
const sa0 = await A.snap(s)
await shot(s, '01-c15a-saber-nothing-new')
await A.dspOpen(s, 149)
await A.keys(s, 'hue', 'ArrowRight', 60, '02-c15a-saber-slid')
const sa1 = await A.snap(s)
row('C15a-no-lines', 'RECORD', { before: sa0.pv.words, after: sa1.pv.words, showBefore: sa0.pv.show.map(x => `${x.t}${x.on ? '+' : '-'} ${x.color}`), showAfter: sa1.pv.show.map(x => `${x.t}${x.on ? '+' : '-'} ${x.color}`), note: 'the slide shows only on the Show buttons; no line to wear it' })
await A.dspOpen(s, 149)
// give Hunter 149 and 150; several changes of 150 so the newest five are all 150's (C15 d)
await A.setAccess(s, 'Hunter', 149, 'plan'); await A.setAccess(s, 'Hunter', 150, 'plan')
for (let i = 0; i < 6; i++) await A.setAccess(s, 'Hunter', 150, i % 2 ? 'plan' : 'view')
await A.setAccess(s, 'Hunter', 150, 'plan')
// C15 (c): Kestrel given Plan of 142: his only line is about his own account
const kn = await A.setAccess(s, 'Kestrel', 142, 'plan')
row('C15-setup', 'RECORD', { kestrel: kn })
await A.signOut(s)
// ---- Kestrel (c)
await A.signIn(s, 'ad9')
await A.bellOpen(s); const kb = await A.bellRead(s); await A.showSet(s, { '142': true, '149': true }); await A.bellClose(s)
await A.display(s)
const k0 = await A.snap(s)
await shot(s, '03-c15c-kestrel-display')
await A.dspOpen(s, 149); await A.keys(s, 'hue', 'ArrowRight', 60, '04-c15c-kestrel-slid')
const k1 = await A.snap(s)
row('C15c-only-his-own-account-line', 'RECORD', { lines: kb && kb.lines.map(l => l.words), show: k0.pv.show.map(x => `${x.t}${x.on ? '+' : '-'}`), words: k0.pv.words, boxes: k0.pv.boxes, slid: k1.pv.show.map(x => `${x.t} ${x.color}`), rows: k1.rows.map(r => r.num) })
await A.dspOpen(s, 149)
await A.signOut(s)
// ---- Hunter: C15 (d), then C17, C18
await A.signIn(s, 'ad2')
await A.bellOpen(s); await A.showSet(s, { '142': true, '149': true, '150': true }); const hb = await A.bellRead(s); await A.bellClose(s)
await A.display(s)
await A.dspOpen(s, 149); await A.keys(s, 'hue', 'ArrowRight', 60, '05-c15d-hunter-slid-149')
const h1 = await A.snap(s)
const pvLines = await page.evaluate(() => [...document.querySelectorAll('[data-testid="display-preview"] .bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 70)))
row('C15d-newest-five-all-another-squadron', 'RECORD', { bellLinesTotal: hb.lines.length, bellLines: hb.lines.map(l => l.words.slice(0, 60)), previewLines: pvLines, showButtons: h1.pv.show.map(x => `${x.t} ${x.color}`), note: 'does the preview show the slid 149 anywhere but its Show button? (the newest-five reading is the owner\'s)' })
await shot(s, '06-c15d-preview')
await A.dspOpen(s, 149)
/* C18 (1) never changed: Reset greyed */
await A.dspOpen(s, 149, '10-c18-1-open149')
const c1 = await A.snap(s)
row('C18-1-never-changed', 'RECORD', { reset: c1.st.reset, save: c1.st.save, note: 'the reading\'s case — Reset greyed while the row shows its starting colour — shown to him' })
await shot(s, '11-c18-1-reset-greyed')
/* (2) slide, no save */
await A.keys(s, 'hue', 'ArrowRight', 30, '12-c18-2-slid')
const c2 = await A.snap(s)
const bx2 = await A.boxes(s)
row('C18-2-slid-before-reset', 'RECORD', { reset: c2.st.reset, save: c2.st.save, sw: c2.rows.find(r => r.num === '149').swatch })
await A.dspReset(s, '13-c18-2-reset')
const c2b = await A.snap(s); const bx2b = await A.boxes(s)
const real2 = ((await A.realBell(s)).show || []).find(x => x.startsWith('149'))
check('C18-2 Reset drops the slide, starting colour kept at once, row open on it', c2b.rows.find(r => r.num === '149').swatch === GOLD && c2b.st.open === '149' && /212, 175, 55/.test(real2), { sw: c2b.rows.find(r => r.num === '149').swatch, st: c2b.st, real: real2, resetBoxBefore: bx2.reset, resetBoxAfter: bx2b.reset, saveBoxBefore: bx2.save, saveBoxAfter: bx2b.save })
row('C18-4-state-after-reset', 'RECORD', { reset: c2b.st.reset, save: c2b.st.save, focus: c2b.st.focus })
/* (3) green saved, then a slide on top; Reset */
await A.dspSet(s, 'hue', 130); await A.dspSave(s, '14-c18-3-green-saved')
const green = (await A.snap(s)).rows.find(r => r.num === '149').swatch
await A.keys(s, 'hue', 'ArrowRight', 40, '15-c18-3-slid-on-top')
const c3 = await A.snap(s)
await A.dspReset(s, '16-c18-3-reset')
const c3b = await A.snap(s)
check('C18-3 Reset goes to the starting colour, not the saved green', c3b.rows.find(r => r.num === '149').swatch === GOLD && green !== GOLD, { green, slidOnTop: c3.rows.find(r => r.num === '149').swatch, after: c3b.rows.find(r => r.num === '149').swatch })
/* C17: save green, reopen, Reset once */
await A.dspOpen(s, 149) // close
await A.dspOpen(s, 149)
await A.dspSet(s, 'hue', 130); await A.dspSave(s, '20-c17-saved-green')
const savedGreen = (await A.snap(s)).rows.find(r => r.num === '149').swatch
const rb = await A.realBell(s)
row('C17-saved-green', 'RECORD', { swatch: savedGreen, real: (rb.show || []).find(x => x.startsWith('149')) })
await A.dspOpen(s, 149); await A.dspOpen(s, 149, '21-c17-reopened')
const re = await A.snap(s)
const h142Before = re.rows.find(r => r.num === '142').swatch
const u0 = { undo: await A.undoTitle(s), redo: await A.redoTitle(s) }
await A.dspReset(s, '22-c17-reset')
const rr = await A.snap(s)
const realNow = ((await A.realBell(s, '23-c17-bell-after-reset')).show || []).find(x => x.startsWith('149'))
check('C17 Reset once: 149 gold at the press, kept; row open; preview and real bell gold; 142 untouched', rr.rows.find(r => r.num === '149').swatch === GOLD && rr.st.open === '149' && rr.rows.find(r => r.num === '142').swatch === h142Before && /212, 175, 55/.test(realNow) && (rr.pv.show.find(x => x.t === '149') || {}).color === GOLD, { sw: rr.rows.find(r => r.num === '149').swatch, st: rr.st, realNow, preview149: (rr.pv.show.find(x => x.t === '149') || {}).color })
const u1 = { undo: await A.undoTitle(s), redo: await A.redoTitle(s) }
check('C17 Reset is never an Undo step (the top bar\'s Undo not lit by it)', JSON.stringify(u0) === JSON.stringify(u1), { u0, u1 })
// from another page
await A.go(s, 'viewsched'); await sleep(500)
const rbOther = ((await A.realBell(s, '24-c17-bell-from-other-page')).show || []).find(x => x.startsWith('149'))
row('C17-bell-from-view-only-sched', 'RECORD', { real: rbOther })
// leave and return, reload, logout and sign in
await A.go(s, 'admin'); await A.display(s)
const back1 = (await A.snap(s)).rows.find(r => r.num === '149').swatch
await page.reload(); await sleep(1500); if (await A.shown(s, '#luser')) await A.signIn(s, 'ad2')
await A.go(s, 'admin'); await A.display(s)
const back2 = (await A.snap(s)).rows.find(r => r.num === '149').swatch
await A.signOut(s); await A.signIn(s, 'ad2'); await A.go(s, 'admin'); await A.display(s)
const back3 = (await A.snap(s)).rows.find(r => r.num === '149').swatch
check('C17 gold after leave and return, reload, Logout and sign in', [back1, back2, back3].every(x => x === GOLD), { back1, back2, back3 })
await shot(s, '25-c17-after-signin')
await A.finish()
