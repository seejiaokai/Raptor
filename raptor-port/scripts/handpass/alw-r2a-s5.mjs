/* [AL-LOOK] answers' walk, walker A — S5 (F6 + A10..A13): no mark, no words. From the busy Wednesday:
   (1) a draft Thursday with a puck swapped (its OG corner), then Thursday published as the Original;
   (2) "+ Alt Plan" on Wednesday and back to the first plan; (3) the next-week peek; (4) the board's OIL Earn on and off;
   (5) every other day of the week; (6) the crew list, the Legend, Logic and Help pages.
   ALW_SIZE=D node scripts/handpass/alw-r2a-s5.mjs */
import { L, counts, aria, saidLines } from './alw-r2a-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D', SCR = process.env.ALW_SCR
const { b, p } = await L.world(SIZE, `${SCR}/r2a-busy.json`)
await L.signIn(p); await L.go(p, 'editsched')
const sr = sel => p.evaluate(sel => [...document.querySelectorAll(sel + ' .alsr')].map(e => e.textContent), sel)
const corners = sel => p.evaluate(sel => [...document.querySelectorAll(sel + ' .seat, ' + sel + ' .algone')].filter(e => e.getBoundingClientRect().width > 0).map(e => getComputedStyle(e, '::after').content).filter(c => c && c !== 'none' && c !== 'normal'), sel)
/* (1) Thursday draft */
const TH = 3, thd = L.daySel(TH)
await L.weekDay(p, TH)
const was = await p.evaluate(d => { const e = document.querySelector(d + ' .seat[data-slot="3.0.0.0.p"] [data-person]'); return e && e.dataset.person }, thd)
L.log('Thu off', await L.takeOff(p, '3.0.0.0.p'), 'on', await L.putAny(p, `${thd} .seat[data-slot="3.0.0.0.p"]`, [was]))
const thC = await corners(thd), thS = await sr(thd)
L.log('Thursday draft: corners', JSON.stringify(thC), 'words', JSON.stringify(thS))
await L.pic(p, `S5-${SIZE}-thu-draft-OG`, `${thd} .seat[data-slot="3.0.0.0.p"]`, 50)
L.check('S5-draft-' + SIZE, thS.length === 0 ? true : false, 'a draft day with a changed puck (its OG corner) gives no amendment words', { corners: thC, words: thS })
const pubT = await L.publishDay(p, TH)
const thS2 = await sr(thd)
L.check('S5-orig-' + SIZE, pubT.st.orig && thS2.length === 0, 'first publication (Original) gives no amendment words', { st: pubT.st, words: thS2 })
/* (2) Alt Plan on Wednesday */
const WD = 2, wd = L.daySel(WD)
await L.weekDay(p, WD)
const before = await counts(p, wd)
await p.locator(`#eWeek [data-planmenu="${WD}"]`).filter({ visible: true }).first().click(); await L.wait(p, 400)
await p.locator('[data-plandup]').filter({ visible: true }).first().click(); await L.wait(p, 900)
const alt = await counts(p, wd)
const altMenu = async () => { await p.locator(`#eWeek [data-planmenu="${WD}"]`).filter({ visible: true }).first().click(); await L.wait(p, 400); return p.evaluate(() => [...document.querySelectorAll('[data-plansel],[data-plangolive]')].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.dataset.plansel ? 'sel:' + e.dataset.plansel : 'live') + '=' + e.textContent.trim().slice(0, 40))) }
const m = await altMenu(); L.log('plans after + Alt Plan:', JSON.stringify(m))
await L.pic(p, `S5-${SIZE}-wed-plans-menu`, '.wavemenu, .popmenu', 20)
const other = p.locator('[data-plansel]').filter({ visible: true }).first()
let back = null
if (await other.count()) { await other.click(); await L.wait(p, 900); back = await counts(p, wd) } else await p.keyboard.press('Escape')
L.check('S5-plan-' + SIZE, alt.drawn === alt.said && (!back || back.drawn === back.said), 'with a saved plan on the day, every drawn mark has its words and none without (live copy and the other plan)', { before: [before.drawn, before.said], afterAltPlan: [alt.drawn, alt.said], afterSwitch: back && [back.drawn, back.said], menu: m })
/* (3) the next-week peek */
const pk = await p.evaluate(() => { const e = [...document.querySelectorAll('.peek-nextwk, [class*="peek"]')].filter(x => x.getBoundingClientRect().width > 0); return { shown: e.length, words: e.reduce((n, x) => n + x.querySelectorAll('.alsr').length, 0) } })
L.check('S5-peek-' + SIZE, pk.words === 0, 'the next-week peek carries no amendment words', pk)
/* (5) every other day of the week */
const days = await p.evaluate(() => [...document.querySelectorAll('#eWeek section.day[data-day]')].map(d => [d.dataset.day, d.querySelectorAll('.alsr').length]))
L.check('S5-otherdays-' + SIZE, days.filter(([d, n]) => d !== '2' && n > 0).length === 0, 'no day but Wednesday carries words', days)
/* (6) crew list, Legend; Logic, Help */
const crew = await p.evaluate(() => ({ roster: document.querySelectorAll('#eRoster .alsr').length, legend: [...document.querySelectorAll('.legend, [class*="legend"]')].reduce((n, x) => n + x.querySelectorAll('.alsr').length, 0) }))
const pages = {}
for (const pg of ['logic', 'help']) { try { await L.go(p, pg); pages[pg] = await p.evaluate(() => [...document.querySelectorAll('.alsr')].filter(e => e.closest('section.day') == null).length) } catch (e) { pages[pg] = 'ERR ' + e.message.slice(0, 60) } }
L.check('S5-panels-' + SIZE, crew.roster === 0 && crew.legend === 0 && Object.values(pages).every(v => v === 0), 'the crew list, the Legend, Logic and Help carry no amendment words', { crew, pages })
/* (4) the board's OIL Earn */
await L.go(p, 'editsched'); await L.weekDay(p, WD); await L.openBoard(p, WD)
const b0 = await counts(p, '#schedBoard')
const oil = p.locator(`#schedBoard [data-oilmode="${WD}"]`).filter({ visible: true }).first()
L.log('OIL button', await oil.count())
if (await oil.count()) {
  await oil.click(); await L.wait(p, 900)
  const b1 = await counts(p, '#schedBoard')
  await L.pic(p, `S5-${SIZE}-board-oil-on`, null)
  const odd = b1.saidInfo.filter(s => s.shownAncestor && !s.ariaHiddenAncestor)
  const o2 = p.locator(`#schedBoard [data-oilmode="${WD}"]`).filter({ visible: true }).first(); await o2.click(); await L.wait(p, 900)
  const b2 = await counts(p, '#schedBoard')
  L.check('S5-oil-' + SIZE, b1.drawn === b1.saidLive && b2.drawn === b0.drawn && b2.said === b0.said, 'OIL Earn: words only where a mark is drawn; all back when switched off', { normal: [b0.drawn, b0.said], oilOn: [b1.drawn, b1.said, b1.saidLive], oilOnDrawn: b1.drawnInfo.map(d => d.cls + ':' + d.st + ':' + d.words), oilOnWords: odd.map(s => s.t + ' @' + s.owner), off: [b2.drawn, b2.said] })
} else L.check('S5-oil-' + SIZE, 'NOT WALKED', 'no OIL Earn button on a working day (not a weekend)', '')
L.log('errors', JSON.stringify(p.errs))
await b.close()
