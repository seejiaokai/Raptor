// p-s6 v1 - walker P (n244, his iPhone: WebKit 402x874 x3, touch). The run's remaining phone parts:
// F39's phone look (Admin -> Users, Cinch under Outgoing opened: no posting control, nothing offering "none");
// A8 with a sign-in (Widget, 142's ground crewman, given a sign-in on his Users row by a finger and the keys, then his
// one-day Post out: two chips, Overseas lit, the line naming the account);
// F5's "leave the Leave War and come back" (Forge's existing sheet, Delete armed, Users opened by the menu, back to the
// Leave War: no card left armed; reopened, the saved Overseas lit).
import { open, signIn, say, J, closeAll, done, sleep, tapAt, boxOf, row, dump, shot, TT, lwOpen, pidOf, cellTap, chips, litChips, chipStr, sheetNow, users, rowSel, bringAndTap, openRowInfo, scrollBy, noteNow, go } from './p-lib.mjs'
say('p-s6 v1')
const s = await open('cards'); const P = s.page
await signIn(s, 'ad2'); await users(s)
const into = async sel => { const b = await boxOf(s, sel); if (b && (b.y < 160 || b.y + b.h > 860)) await scrollBy(s, b.y - 420); return boxOf(s, sel) }
// F39
let sel = await rowSel(s, 'Cinch', '#page-admin'); await bringAndTap(s, sel, 'P6-20-F39-cinch-row', 900)
const o = await openRowInfo(s)
const posting = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const t = [...ed.querySelectorAll('*')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).filter(Boolean); return { words: t.join(' | ').slice(0, 600), chips: ed.querySelectorAll('[data-testid^="po-"], .pchip').length, buttons: [...ed.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()) } })
const ob = await boxOf(s, '.acc-row .acc-edit'); if (ob) await scrollBy(s, ob.y - 200)
await shot(s, 'P6-21-F39-cinch-row-open')
row('F39 phone: Cinch (Outgoing) opened on Admin -> Users - no posting control there, nothing offering "none"; no leftover "nothing else" words', posting && posting.chips === 0 && !/nothing else|none/i.test(posting.words.replace(/None \| View \| Plan/g, '')) ? 'chk-PASS' : 'chk-FAIL', { opened: o?.name, ...posting }, ['P6-20-F39-cinch-row-tap.png', 'P6-21-F39-cinch-row-open.png'])
if (await boxOf(s, '#accEdCancel')) { await into('#accEdCancel'); await tapAt(s, '#accEdCancel', null, 700) }
// A8 with a sign-in: Widget given one
sel = await rowSel(s, 'Widget', '#accList'); await bringAndTap(s, sel, 'P6-22-widget-row', 900)
const nb = await into('#accGiveName')
let gave = null
if (nb) {
  await tapAt(s, '#accGiveName', null, 400); await P.keyboard.type('wkwidget@mail', { delay: 30 }); await sleep(300)
  const give = (await boxOf(s, '#accGive')) ? '#accGive' : (await boxOf(s, '#accEdSave')) ? '#accEdSave' : null
  if (give) { await into(give); await tapAt(s, give, 'P6-23-widget-give', 900) }
  gave = { button: give, note: await noteNow(s) }
}
await shot(s, 'P6-24-widget-after-give')
await lwOpen(s)
const W = await pidOf(s, 'Widget')
await cellTap(s, W, '2026-12-10'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), 'P6-25-widget-signin-postout', 800)
const c = await chips(s, 'po'); const n = await sheetNow(s)
row('A8 phone: ground crewman WITH a sign-in (Widget, given one on his row) - one-day Post out: two chips, Overseas lit, the line names the account', c.length === 2 && litChips(c) === 'overseas' && /account|suspend/i.test(n.words['po-line'] || '') ? 'chk-PASS' : 'chk-FAIL', { gave, chips: chipStr(c), line: n.words['po-line'] }, ['P6-23-widget-give-tap.png', 'P6-24-widget-after-give.png', 'P6-25-widget-signin-postout.png'])
await tapAt(s, TT('po-delete'), null, 500); await tapAt(s, TT('po-confirm'), 'P6-26-widget-signin-delete-card', 700); const nd = await sheetNow(s)
row('A8 phone: Widget (sign-in) Delete card words', 'RECORD', { card: nd.ask?.text }, ['P6-26-widget-signin-delete-card.png'])
await tapAt(s, TT('po-delete-cancel'), null, 500); await tapAt(s, TT('bid-cancel'), null, 600)
// F5: leave the Leave War with Delete armed on an existing sheet, come back
const forge = await pidOf(s, 'Forge')
await cellTap(s, forge, '2026-12-09'); await tapAt(s, TT('bid-more'), null, 500); await tapAt(s, TT('bid-postout'), null, 800)
await tapAt(s, TT('po-date'), null, 700); await tapAt(s, await boxOf(s, '.dcal-card [data-iso="2026-12-20"]'), null, 700); await tapAt(s, TT('po-confirm'), null, 900)
await cellTap(s, forge, '2026-12-28'); await tapAt(s, TT('postout-delete'), 'P6-27-F5-armed', 700); const f0 = await sheetNow(s)
await go(s, 'admin'); await sleep(800); await shot(s, 'P6-28-F5-on-admin')
await go(s, 'leavewar'); await sleep(1200); const f1 = await sheetNow(s); await shot(s, 'P6-29-F5-back-on-leavewar')
if (f1.sheet) await tapAt(s, TT('postout-cancel'), null, 600)
await cellTap(s, forge, '2026-12-28', 'P6-30-F5-reopened'); const f2c = await chips(s, 'postout'); const f2 = await sheetNow(s)
row('F5 phone: Forge\'s existing sheet with Delete armed, the Leave War left by the menu and come back -> no card left armed; reopened the saved Overseas, nobody deleted', f0.ask && !f1.ask && litChips(f2c) === 'overseas' && f2.date === '2026-12-20' ? 'chk-PASS' : 'chk-FAIL', { armed: !!f0.ask, back: { sheet: f1.sheet, card: !!f1.ask }, reopened: { lit: litChips(f2c), date: f2.date } }, ['P6-27-F5-armed-tap.png', 'P6-28-F5-on-admin.png', 'P6-29-F5-back-on-leavewar.png', 'P6-30-F5-reopened.png'])
await tapAt(s, TT('postout-cancel'), null, 600)
say('errs', J(s.errs)); row('p-s6 errors', s.errs.length ? 'chk-FAIL' : 'chk-PASS', s.errs)
await done(s); dump('p-s6.json'); await closeAll()
