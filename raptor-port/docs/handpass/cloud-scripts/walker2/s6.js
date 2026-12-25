// STEP 6: the breaker — reloads between presses, two tabs, a sign-out in the middle, very long names, the press after a switch
const part = G.only6 || 'reload,tabs,signout,long,switch'
const e0 = errs.length
const tue = async p => { await openAll(p, 1); const l = await linesOf(p); return l }
const txt = ls => ls.map(l => `${l.head} | ${l.txt}`)
if (part.includes('reload')) {
  const c = await world(S.desk, { state: 's1' }), s = await tab(c, 'saber')
  await board(s, 1); await cxOn(s, CXS.line[0], 'WX'); await settleSave(s); await signIn(s); const a = await tue(s); await closeAll(s)
  ok('6 reload: a cancel is kept after a reload', a.some(l => /CX DUE WX/.test(l.txt)), txt(a)); ok('6 reload: it stands under VL', a.some(l => /VL/.test(l.head) && /CX DUE WX/.test(l.txt)), txt(a))
  await board(s, 1); await press(s, `#schedBoard [data-sortsec="w.1.0"]`); await settleSave(s); const o1 = await rowsOf(s, 'ff:1.0'); await signIn(s); await board(s, 1); const o2 = await rowsOf(s, 'ff:1.0'); await closeAll(s); const b = await tue(s)
  ok('6 reload: a wave sorted with a cancelled jet in it is kept, order and line', o1 === o2 && b.some(l => /Auto sorted/.test(l.txt + l.head)), { o1, o2, lines: txt(b) }, await pic(s, 's6-reload'))
  const i = b.findIndex(l => /CX DUE WX/.test(l.txt)); if (i >= 0) { const r = await landOf(s, i, 's6-reload-land'); ok('6 reload: after the sort and the reload its press lands on the cancelled VL', r.lit.some(x => /VL/.test(x.row) && /CX DUE WX/.test(x.row) && x.seen), r, r.pic) }
  await board(s, 1); const at = await s.evaluate(() => { const b = [...document.querySelectorAll('#sbBoard [data-lcx]')].find(e => e.classList.contains('on')); return b && b.dataset.lcx }); say('   the cancelled jet now sits at', at); if (at) { await cxOff(s, `data-lcx="${at}"`); await settleSave(s) } await signIn(s); const d = await tue(s); await closeAll(s); ok('6 reload: restored, kept, under VL', d.some(l => /restored/i.test(l.txt) && /VL/.test(l.head)), txt(d)); await c.close()
}
if (part.includes('tabs')) {
  const c = await world(S.desk, { state: 's1' }), a = await tab(c, 'saber'), b = await tab(c, 'hunter')
  await board(b, 1); await board(a, 1); await press(a, `#schedBoard [data-sortsec="p.1"]`); await cxOn(a, CXS.duty[0], 'MX'); await settleSave(a)
  await typeB(b, 'gr:1.0.rmks', 'FROM TAB TWO'); await settleSave(b); say('   tab two note', await toast(b)); await signIn(a); await signIn(b)
  const l = await tue(a); await closeAll(a); const n = await nums(b, 1, { reload: false }); await board(a, 1); say('   after both saved: programme', await rowsOf(a, 'ap:1'), 'duty cancelled', await a.locator('#sbBoard [data-drcx].on').count(), 'remark', (await order(a, 'gr:1.0.rmks'))[0])
  say('   two tabs are two devices (the last save wins, known): the list', txt(l)); await pic(a, 's6-tabs'); ok("6 two tabs: Hunter's numbers agree", agree(n), n); await c.close()
}
if (part.includes('signout')) {
  const c = await world(S.desk, { state: 's1' }), s = await tab(c, 'saber'); await board(s, 1); await press(s, `#schedBoard [data-sortsec="g.1"]`); await press(s, '#schedBoard [data-grcx="1.0"]'); await vis(s, '#cxReason').fill('HALF TYPED'); await pic(s, 's6-signout-open'); await press(s, '#cxClose'); await press(s, '#sbDone'); await openWin(s); await press(s, '#logout'); await s.waitForSelector('#luser'); await sleep(300)
  const left = await s.evaluate(() => { const w = document.querySelector('.chgwin'); return !!(w && !w.hidden && w.getClientRects().length) }); ok('6 sign-out: the changes window goes with the person', !left, left, await pic(s, 's6-signout'))
  await s.fill('#luser', 'us'); await s.fill('#lpass', 'us'); await press(s, '#loginForm button[type=submit]'); await s.waitForSelector('#vWeek .day', { state: 'attached' }); await sleep(500); const m = await s.evaluate(() => ({ hist: !!document.querySelector('#histBtn')?.getClientRects().length, undo: !!document.querySelector('#undoBtn')?.getClientRects().length, head: document.querySelector('#vWeek .day[data-day="1"] .day-head').innerText.replace(/\s+/g, ' ') })); say('   Ranger then sees', m); ok('6 sign-out: a member gets no scheduler control', !m.hist && !m.undo, m, await pic(s, 's6-member'))
  const h = await tab(c, 'hunter'); const n = await nums(h, 1); ok('6 sign-out: the sort was saved, 1 new for Hunter, nothing of the half-typed cancel', one(n) && !/HALF/.test(JSON.stringify(n)), n); await c.close()
}
if (part.includes('long')) for (const [size, br] of [['desk', S.desk], ['phone', S.phone]]) {
  if (!br) continue
  const c0 = await world(S.desk), s0 = await tab(c0, 'saber'); const NAME = 'QUARTERLY MAINTENANCE AND SUPPORT EQUIPMENT COORDINATION CONFERENCE WITH EXTERNAL AGENCIES', WHY = 'THUNDERSTORMS OVER THE WHOLE OF THE EASTERN TRAINING AREA UNTIL AFTER MIDDAY'
  await board(s0, 1); await typeB(s0, 'ap:1.0.prog', NAME); await typeB(s0, 'gr:1.0.prog', NAME.replace(/ /g, '')); await typeB(s0, 'ff:1.0.0.cs', 'WHIRLWIND'); await cxOn(s0, 'data-pcx="1.0"', WHY); await cxOn(s0, 'data-grcx="1.0"', WHY); await cxOn(s0, 'data-lcx="1.0.0.0"', WHY); await settleSave(s0); await save(c0, 's6long'); await c0.close()
  const c = await world(br, { size, state: 's6long' }), p = await tab(c, 'hunter'); await openAll(p, 1); const ls = await linesOf(p); const g = await p.evaluate(() => { const w = document.querySelector('.chgwin'), r = w.getBoundingClientRect(); return { win: [r.left, r.right, innerWidth].map(Math.round), over: [...w.querySelectorAll('.cw-body, .cw-body *')].filter(e => { const q = e.getBoundingClientRect(); return q.width && (q.right > r.right + 1 || (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).overflowX !== 'visible' && getComputedStyle(e).textOverflow !== 'ellipsis')) }).map(e => e.className + ' ' + e.textContent.slice(0, 30)).slice(0, 5) } })
  ok(`6 long names ${size}: nothing runs out of the window`, !g.over.length, { ...g, lines: txt(ls) }, await pic(p, `s6-long-${size}`)); const i = ls.findIndex(l => /THUNDER/.test(l.txt) && /QUARTERLY MAIN/.test(l.head)); ok(`6 long names ${size}: the cancelled item stands under its long name`, i >= 0, i >= 0 ? txt([ls[i]]) : 'under "The day"'); if (i >= 0) { const r = await landOf(p, i, `s6-long-${size}-land`); ok(`6 long names ${size}: its press lands`, r.lit.some(x => x.seen), r, r.pic) } await c.close()
}
if (part.includes('switch')) {
  const c = await world(S.desk, { state: 's2' }), s = await tab(c, 'saber')
  const tryPress = async (name, re = /CX DUE WX/) => { const ls = await linesOf(s), i = ls.findIndex(l => re.test(l.txt)); if (i < 0) { say(`   ${name}: the window now lists`, txt(ls).slice(0, 4)); await pic(s, 's6-' + name); return } const r = await landOf(s, i, 's6-' + name); ok(`6 switch, ${name}: the press goes to the cancelled VL`, r.lit.some(x => /VL/.test(x.row) && x.seen), { can: ls[i].press, r, day: await s.evaluate(() => document.querySelector('#schedBoard [data-sbtab].on')?.textContent || document.querySelector('.page.on, .page.active')?.id) }, r.pic) }
  await board(s, 1); await press(s, '#sbHist'); await sleep(200); await winTab(s, 'All changes'); await press(s, '#schedBoard [data-sbtab="3"]'); await sleep(500); await winDay(s, 1); await tryPress('board-on-Thursday')
  await closeAll(s); await tue(s); await press(s, s.locator('#page-editsched button', { hasText: 'Jul 20' }).first()); await sleep(700); await tryPress('week-changed')
  await closeAll(s); await press(s, s.locator('#page-editsched button', { hasText: 'Jul 13' }).first()); await sleep(600)
  await board(s, 1); await press(s, '#schedBoard [data-planmenu="1"]'); await press(s, '[data-plandup]'); await sleep(400); say('   plan now', await s.evaluate(() => document.querySelector('#sbSignBar .planselbtn').textContent.trim())); await cxOff(s, 'data-lcx="1.0.0.0"'); await cxOn(s, 'data-lcx="1.0.1.0"', 'PLAN B'); await settleSave(s); await press(s, '#sbDone'); await tue(s); await pic(s, 's6-plan-list'); say('   the list on the second plan', txt(await linesOf(s))); await tryPress('second-plan', /PLAN B/)
  await closeAll(s); await tue(s); await press(s, '#topnav [data-page="viewsched"]'); await sleep(600); if (await vis(s, '.chgwin .cw-body .cw-l').count()) await tryPress('page-changed'); else say('   page changed: the window closed'); await pic(s, 's6-page-changed'); await signIn(s); const l = await tue(s); say('   kept after a reload', txt(l)); await c.close()
}
ok('6: no error in the console', errs.length === e0, errs.slice(e0, e0 + 5))
