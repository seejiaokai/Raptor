// The checks of Walker 1. Hunter acts, Saber looks; each case starts from the clean demo week, in a browser of its own.
export const cases = {}
const PL = { name: 'PLANNING', str: '09:00', end: '10:00', rmks: 'Room 3' }

// 1a. an item Hunter added, Saber editing it before she marks it
cases.item = async (ctx, L) => {
  const { tab, as, addItem, six, setF, put, cx, uncx, btn, sayYes, done, mark, doorsOk } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); const k = await addItem(h, 2, PL); await done(h)
  await six(s, '1 item: Hunter added PLANNING with its four fields', 2, 1, { entries: 5, lines: ['PLANNING', 'Room 3'] })
  await as(s, 2); await setF(s, `ap:${k}.end`, '10:30'); await done(s); await six(s, '1 item: Saber, unmarked, changed its end', 2, 1, { lines: ['PLANNING'] })
  await as(s, 2); await put(s, `a:${k}.+`, 'slash'); await done(s); await six(s, '1 item: Saber put Blade on it', 2, 1, { lines: ['PLANNING'] })
  await as(s, 2); await cx(s, `[data-pcx="${k}"]`); await done(s); await six(s, '1 item: Saber cancelled it', 2, 1, { lines: ['PLANNING'] })
  await as(s, 2); await uncx(s, `[data-pcx="${k}"]`); await done(s); await six(s, '1 item: Saber restored it', 2, 1, { lines: ['PLANNING'] })
  await doorsOk(s, '1 item:')
  await as(h, 2); await btn(h, `[data-pdel="${k}"]`, '✕ on PLANNING'); await sayYes(h); await done(h)
  await six(s, '1 item: Hunter then deleted it (a reading; all places alike)', 2, 'same')
  await mark(s); await six(s, '1 item: marked', 2, 0)
}
// 1b. marked first
cases.itemMarked = async (ctx, L) => {
  const { tab, as, addItem, six, setF, put, cx, uncx, done, mark } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); const k = await addItem(h, 2, PL); await done(h); await mark(s); await six(s, '1 item marked: nothing', 2, 0)
  await as(s, 2); await setF(s, `ap:${k}.end`, '10:30'); await done(s); await six(s, '1 item marked: her own end', 2, 0)
  await as(s, 2); await put(s, `a:${k}.+`, 'slash'); await cx(s, `[data-pcx="${k}"]`); await done(s); await six(s, '1 item marked: her own man and cancel', 2, 0)
  await as(s, 2); await uncx(s, `[data-pcx="${k}"]`); await done(s); await six(s, '1 item marked: her own restore', 2, 0)
  await as(h, 2); await setF(h, `ap:${k}.end`, '11:00'); await done(h); await six(s, '1 item marked: Hunter changes its end', 2, 1, { entries: 1, lines: ['11:00'] })
}
// 1c. a new flying line
cases.line = async (ctx, L) => {
  const { tab, as, keys, btn, six, setF, put, cx, uncx, sayYes, done, mark } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); const was = await keys(h, 'ff:2.'); await btn(h, '[data-gline="2.0"]', '+ Line'); const f = (await keys(h, 'ff:2.')).filter(x => !was.includes(x))[0].slice(3).split('.').slice(0, 3).join('.')
  await setF(h, `ff:${f}.cs`, 'ZULU'); await setF(h, `ff:${f}.msn`, 'BFM'); await setF(h, `ff:${f}.to`, '10:40'); await setF(h, `ff:${f}.ld`, '12:05'); await done(h)
  await six(s, '1 line: Hunter added a line with its four fields', 2, 1)
  await as(s, 2); await setF(s, `ff:${f}.ld`, '12:15'); await done(s); await six(s, '1 line: Saber, unmarked, changed its landing', 2, 1)
  await as(s, 2); await put(s, `${f}.0.p`, 'slash'); await done(s); await six(s, '1 line: Saber put Blade on it', 2, 1)
  await as(s, 2); await cx(s, `[data-lcx="${f}.0"]`); await done(s); await six(s, '1 line: Saber cancelled it', 2, 1)
  await as(s, 2); await uncx(s, `[data-lcx="${f}.0"]`); await done(s); await six(s, '1 line: Saber restored it', 2, 1)
  await as(h, 2); await btn(h, `[data-ldel="${f}.0"]`, '✕ on the line'); await sayYes(h); await done(h); await six(s, '1 line: Hunter then deleted it (a reading; all places alike)', 2, 'same')
  await mark(s); await six(s, '1 line: marked', 2, 0)
}
cases.lineMarked = async (ctx, L) => {
  const { tab, as, keys, btn, six, setF, put, cx, uncx, done, mark } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); const was = await keys(h, 'ff:2.'); await btn(h, '[data-gline="2.0"]', '+ Line'); const f = (await keys(h, 'ff:2.')).filter(x => !was.includes(x))[0].slice(3).split('.').slice(0, 3).join('.')
  await setF(h, `ff:${f}.cs`, 'ZULU'); await done(h); await mark(s)
  await as(s, 2); await setF(s, `ff:${f}.ld`, '12:15'); await put(s, `${f}.0.p`, 'slash'); await cx(s, `[data-lcx="${f}.0"]`); await done(s); await six(s, '1 line marked: her own time, man and cancel', 2, 0)
  await as(s, 2); await uncx(s, `[data-lcx="${f}.0"]`); await done(s); await six(s, '1 line marked: her own restore', 2, 0)
  await as(h, 2); await setF(h, `ff:${f}.ld`, '12:30'); await done(h); await six(s, '1 line marked: Hunter changes its landing', 2, 1, { entries: 1 })
}
// 1d. a whole new wave
cases.wave = async (ctx, L) => {
  const { tab, as, keys, btn, flyWave, six, setF, put, cx, uncx, sayYes, done, mark } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); const was = await keys(h, 'ff:2.'); await flyWave(h, 2); const f = (await keys(h, 'ff:2.')).filter(x => !was.includes(x))[0].slice(3).split('.').slice(0, 3).join('.'), w = f.split('.').slice(0, 2).join('.')
  await setF(h, `ff:${f}.cs`, 'ZULU'); await setF(h, `ff:${f}.to`, '16:00'); await setF(h, `ff:${f}.ld`, '17:20'); await done(h)
  await six(s, '1 wave: Hunter added a whole wave with its times', 2, 1)
  await as(s, 2); await setF(s, `ff:${f}.ld`, '17:30'); await done(s); await six(s, '1 wave: Saber, unmarked, changed its landing', 2, 1)
  await as(s, 2); await put(s, `${f}.0.p`, 'slash'); await done(s); await six(s, '1 wave: Saber put Blade on it', 2, 1)
  await as(s, 2); await cx(s, `[data-lcx="${f}.0"]`); await done(s); await six(s, '1 wave: Saber cancelled its line', 2, 1)
  await as(s, 2); await uncx(s, `[data-lcx="${f}.0"]`); await done(s); await six(s, '1 wave: Saber restored its line', 2, 1)
  await as(h, 2); await btn(h, `[data-gdel="${w}"]`, '✕ Wave'); await sayYes(h); await done(h); await six(s, '1 wave: Hunter then deleted it (a reading; all places alike)', 2, 'same')
  await mark(s); await six(s, '1 wave: marked', 2, 0)
}
// 2a. a time put back by hand, and by Undo
cases.back = async (ctx, L) => {
  const { tab, as, six, setF, bUndo, done, mark, doorsOk } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); await setF(h, 'ap:2.0.str', '07:40'); await done(h); await mark(s) // the start as she knows it, typed in the app
  await as(h, 2); await setF(h, 'ap:2.0.str', '07:50'); await done(h); await six(s, '2 back: the control, Hunter changed SODB\'s start', 2, 1, { entries: 1 })
  await as(h, 2); await setF(h, 'ap:2.0.str', '07:40'); await done(h); await six(s, '2 back: put back by hand, unseen', 2, 0, { allHas: ['07:40 → 07:50', '07:50 → 07:40'] })
  await doorsOk(s, '2 back:')
  await as(h, 3); await setF(h, 'ap:3.0.str', '08:05'); await bUndo(h); await done(h); await six(s, '2 back: another day, put back by Undo, unseen', 3, 0, { allHas: ['08:05', 'Undo'] })
}
// the same with the time typed back as four digits; and on the demo's own stored time (which the demo keeps as "0745")
cases.backForms = async (ctx, L) => {
  const { tab, as, six, setF, done, mark } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); await setF(h, 'ap:2.0.str', '07:40'); await done(h); await mark(s)
  await as(h, 2); await setF(h, 'ap:2.0.str', '07:50'); await setF(h, 'ap:2.0.str', '0740'); await done(h); await six(s, '2 back: put back typing 0740', 2, 0)
  await as(h, 3); await setF(h, 'ap:3.0.str', '08:05'); await setF(h, 'ap:3.0.str', '07:45'); await done(h); await six(s, '2 back: the demo\'s own 07:45 changed and typed back', 3, 'same')
}
// 2b. Saber changes the time Hunter changed; and one item with five entries
cases.over = async (ctx, L) => {
  const { tab, as, six, setF, put, done, mark } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); await setF(h, 'ap:2.0.str', '07:50'); await done(h)
  await as(s, 2); await setF(s, 'ap:2.0.str', '07:40'); await done(s); await six(s, '2 over: Saber changed the very time Hunter changed', 2, 0, { allHas: ['0745 → 07:50', '07:50 → 07:40'] })
  await as(h, 3); await setF(h, 'ap:3.0.prog', 'MORNING BRIEF'); await setF(h, 'ap:3.0.str', '08:05'); await setF(h, 'ap:3.0.end', '08:35'); await setF(h, 'ap:3.0.rmks', 'Hall'); await put(h, 'a:3.0.+', 'slash'); await done(h)
  await six(s, '2 five: an item already there, five of its boxes changed (each box is its own; all places alike)', 3, 'same', { entries: 5 })
  await mark(s); await six(s, '2 five: marked', 3, 0)
}
// 2c. a published day with changes waiting
cases.pub = async (ctx, L) => {
  const { tab, as, six, setF, addItem, publish, done, mark, doorsOk } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await publish(h, 4); await six(s, '2 pub: just published by Hunter', 4, 0)
  await as(h, 4); await setF(h, 'ap:4.0.str', '08:05'); await setF(h, 'ap:4.0.end', '08:40'); await addItem(h, 4, PL); await done(h)
  const g = await six(s, '2 pub: SODB start and end, and PLANNING added, waiting', 4, 3, { pend: 3, entries: 7 })
  await doorsOk(s, '2 pub:')
  await as(s, 4); await setF(s, 'ap:4.0.rmks', 'Hall'); await done(s); await six(s, '2 pub: and her own remark on SODB', 4, 3, { pend: 4 })
  await mark(s); await six(s, '2 pub: marked, still waiting', 4, 0, { pend: 4 })
}
// 3a. what adds nothing, each alone and undone. Recorded on the day made (Monday)
const alone = (name, act, words, d = 0) => async (ctx, L) => {
  const h = await L.tab(ctx, 'hunter'), s = await L.tab(ctx, 'saber')
  await act(h, L); await L.pic(h, name.replace(/\W+/g, '-') + '-done'); await L.six(s, `3 ${name}`, d, 0, { allHas: words, affectsLacks: words })
  await L.doorsOk(s, `3 ${name}:`)
  if (await L.pageUndo(h)) await L.six(s, `3 ${name}, his Undo`, d, 0, { allHas: words }); else L.check(`3 ${name}, his Undo`, null, 'Undo is grey here: not walked')
}
cases.balance = alone('a leave balance', async (h, L) => { await L.lw(h, 'lw-tab-balances'); const b = L.vis(h, '[data-testid="bal-LVE-shaft"]'); await b.scrollIntoViewIfNeeded(); await b.fill('16'); await b.press('Enter'); await L.sleep(400); L.say('   hunter types Anvil\'s LVE 16 → "' + await L.toast(h) + '" reads ' + await b.inputValue()) }, ['Anvil'])
cases.grade = alone('a grade', async (h, L) => { await L.lw(h, 'lw-tab-balances'); await L.press(h, '[data-testid="bal-grade-shaft"]'); await L.sleep(300); await L.press(h, '[data-testid="bal-grade-opt-jp"]'); await L.sleep(400); L.say('   hunter gives Anvil another grade → "' + await L.toast(h) + '" reads ' + await L.vis(h, '[data-testid="bal-grade-shaft"]').innerText()) }, ['Anvil'])
cases.lock = alone('the balances\' lock', async (h, L) => { await L.lw(h, 'lw-tab-balances'); await L.press(h, '[data-testid="bal-lock"]'); await L.sleep(400); L.say('   hunter presses Lock for members → "' + await L.toast(h) + '" reads ' + await L.vis(h, '[data-testid="bal-lock"]').innerText()) }, ['ock'])
cases.oil = alone('OIL given by hand', async (h, L) => { await L.lw(h, 'oil-tracker'); await L.press(h, '[data-testid="oil-name-slash"]'); await L.sleep(400); await L.vis(h, '[data-testid="oil-reason"]').fill('Weekend work'); await L.press(h, '[data-testid="oil-credit-save"]'); await L.sleep(500); L.say('   hunter gives Blade 1 OIL → "' + await L.toast(h) + '"'); await L.pic(h, 'oil-given'); await L.press(h, '[data-testid="oil-close"]') }, ['Blade'])
cases.nvg = alone('an NVG tick', async (h, L) => { await L.qualTick(h, 'dj', 'NVG') }, ['NVG'])
cases.newplan = async (ctx, L) => {
  const h = await L.tab(ctx, 'hunter'), s = await L.tab(ctx, 'saber')
  await L.plan(h, 2); await L.done(h); await L.six(s, '3 a plan just made', 2, 0, { allHas: ['lan'] }); await L.doorsOk(s, '3 a plan just made:')
  if (await L.pageUndo(h)) await L.six(s, '3 a plan just made, his Undo', 2, 0); else L.check('3 a plan just made, his Undo', null, 'Undo is grey here: not walked')
}
// 3b. a bid refused; a bid approved
cases.bids = async (ctx, L) => {
  const { tab, six, press, sleep, say, toast, cellPress, signIn, go, vis, mark, pageUndo, pic, check } = L
  const h = await tab(ctx, 'hunter'); await L.lw(h); await press(h, '[data-testid="open-chip"]'); await sleep(300); await press(h, '[data-testid="od-month-2026-07"]'); await sleep(300); say('   July: ' + await vis(h, '[data-testid="od-month-2026-07"]').getAttribute('data-state')); await h.keyboard.press('Escape')
  const r = await tab(ctx, 'ranger'); for (const d of [15, 17]) { await cellPress(r, 'bane', '2026-07-' + d); await press(r, '[data-testid="bid-LL"]'); await sleep(500); say(`   ranger bids LL on ${d} Jul → "${await toast(r)}"`); await r.keyboard.press('Escape') }
  const s = await tab(ctx, 'saber'); await mark(s); await six(s, '3 bids: both bids known', 2, 0)
  const line = w => h.locator('[data-testid^="appr-line-"]').filter({ hasText: 'Ranger' }).filter({ hasText: w }).first()
  const act = async (w, b) => { await signIn(h); await go(h, 'leavewar'); await sleep(500); await press(h, '[data-testid="lw-tab-approvals"]'); await sleep(600); const l = line(w); await l.scrollIntoViewIfNeeded(); await press(h, l.locator(`[data-testid="${b}"]`)); await sleep(500); say(`   hunter presses ${b} on Ranger's ${w} → "${await toast(h)}" · ${(await line(w).innerText()).replace(/\s+/g, ' ').slice(0, 90)}`); await pic(h, 'bids-' + b) }
  await act('17 Jul', 'appr-refuse'); await six(s, '3 a leave bid refused', 4, 0, { allHas: ['anger'] })
  if (await pageUndo(h)) await six(s, '3 a leave bid refused, his Undo', 4, 0)
  await mark(s); await act('15 Jul', 'appr-approve'); await six(s, '3 a leave approved', 2, 1)
  await mark(s); await six(s, '3 a leave approved: marked', 2, 0)
}
// 3c. what still counts
cases.cat = async (ctx, L) => {
  const { tab, signIn, go, press, sleep, say, toast, vis, six, mark } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await go(h, 'quals'); await press(h, '#qEdit'); await vis(h, '[data-lvl="dj"]').selectOption('B'); await press(h, '#qSave'); await sleep(300); say('   hunter changes Ace\'s CAT to B → "' + await toast(h) + '"')
  await six(s, '3 a CAT changed', 0, 1); await L.doorsOk(s, '3 a CAT changed:'); await mark(s); await six(s, '3 a CAT changed: marked', 0, 0)
}
cases.planswitch = async (ctx, L) => {
  const h = await L.tab(ctx, 'hunter'), s = await L.tab(ctx, 'saber')
  await L.plan(h, 2); await L.setF(h, 'ap:2.0.str', '07:55'); await L.done(h); await L.mark(s); await L.six(s, '3 plan: Plan B, SODB at 07:55 in it, known to her', 2, 0)
  await L.plan(h, 2, 'Plan A'); await L.done(h); await L.six(s, '3 a plan switched: Hunter goes back to Plan A', 2, 1); await L.doorsOk(s, '3 a plan switched:')
  await L.mark(s); await L.six(s, '3 a plan switched: marked', 2, 0)
}

// 4. marking, seen at once (no reload), one day of two, and what a member sees
const live = async (p, L, d) => { // the places as they stand on the open page, nothing reloaded
  const { D, vis, press, sleep, go, openWin, winTab, winRead, closeAll } = L
  const r = { edit: {}, clock: 0 }
  r.edit = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#eWeek .day')].map(x => [x.dataset.day, ([...x.querySelectorAll('.day-head .dpend')].map(e => e.textContent).join(' ').match(/(\d+)\s(?:new|pending)/) || [0, 0])[1] * 1])))
  r.og = await p.evaluate(() => [...document.querySelectorAll('#eWeek [data-og]')].filter(e => e.getClientRects().length).length)
  r.clock = await p.evaluate(() => { const b = document.querySelector('#histBtn .chgnum'); return b && b.getClientRects().length ? +b.textContent : 0 })
  await go(p, 'viewsched'); r.view = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#vWeek .day')].map(x => [x.dataset.day, ([...x.querySelectorAll('.day-head .dpend')].map(e => e.textContent).join(' ').match(/(\d+)\s(?:new|pending)/) || [0, 0])[1] * 1]))); await go(p, 'editsched')
  return r
}
cases.markLive = async (ctx, L) => {
  const { tab, as, six, addItem, done, signIn, go, openWin, winDay, winTab, winRead, press, closeAll, check, pic, D, vis, sleep, board } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); await addItem(h, 2, { name: 'PLANNING', str: '09:00' }); await done(h)
  await as(h, 3); await addItem(h, 3, { name: 'REHEARSAL', str: '10:00' }); await done(h)
  await six(s, '4 two days: Wednesday and Thursday each 1', 2, 1, { other: { 3: 1 }, entries: 3 })
  await signIn(s); await go(s, 'editsched'); await openWin(s); await winDay(s, 2); await winTab(s, 'New to you'); const foot = await vis(s, '.chgwin .cw-seen').innerText(); await press(s, '.chgwin .cw-seen'); await pic(s, 'mark-wed-live')
  let w = await winRead(s); await closeAll(s); let r = await live(s, L)
  check('4 Mark on Wednesday alone, at once, no reload', r.edit[2] === 0 && r.edit[3] === 1 && r.view[2] === 0 && r.view[3] === 1 && r.clock === 1 && !w.lines.length && w.days.join() === 'Thu', `button "${foot}" · edit ${JSON.stringify(r.edit)} view ${JSON.stringify(r.view)} clock ${r.clock} the window then: ${w.tabs[0]}, ${w.lines.length} groups, dots ${w.days}`)
  await six(s, '4 after a reload, Thursday alone', 3, 1)
  await signIn(s); await board(s, 3); await press(s, '#schedBoard .dpend'); await winTab(s, 'New to you'); await press(s, '.chgwin .cw-seen'); await pic(s, 'mark-thu-board'); await press(s, '.chgwin:not([hidden]) .win-x')
  const b = await vis(s, '#schedBoard .dpend').innerText().catch(() => ''); const og = await s.locator('#sbBoard [data-og]').filter({ visible: true }).count(); await done(s); r = await live(s, L)
  check('4 Mark on the Board, at once, no reload', !/\d/.test(b) && !og && r.edit[3] === 0 && r.view[3] === 0 && r.clock === 0 && r.og === 0, `board heading "${b.trim()}" NEW marks ${og} · edit ${JSON.stringify(r.edit)} view ${JSON.stringify(r.view)} clock ${r.clock}, NEW marks on the week ${r.og}`)
  await six(s, '4 after a reload, nothing', 3, 0)
}
const member = async (p, L, id, d, n) => {
  const { signIn, go, vis, press, sleep, winRead, winTab, winDay, closeAll, check, D, pic } = L
  await signIn(p); await go(p, 'viewsched'); const h = vis(p, `#vWeek .day[data-day="${d}"] .day-head .dpend`), w = await h.count() ? (await h.innerText()).replace(/\s+/g, ' ').trim() : ''
  const i = vis(p, `#vWeek button.dinfobtn[data-dayinfo="${d}"]`); await i.scrollIntoViewIfNeeded(); await press(p, i); await sleep(400); const t = (/(\d+) new/.exec(await p.locator('#dayPop').innerText()) || [0, 0])[1]; await p.keyboard.press('Escape'); await sleep(250)
  let tabN = '-', groups = '-'; const key = id.replace(/\W+/g, '-') + '-ranger'
  if (await h.count()) { await press(p, h); await winTab(p, 'New to you'); await winDay(p, d); const r = await winRead(p); tabN = +/(\d+)\s*$/.exec(r.tabs[0])[1]; groups = r.lines.length; await pic(p, key); await closeAll(p) } else await pic(p, key)
  const hn = +((/(\d+) (new|pending)/.exec(w) || [0, 0])[1])
  check(`${id} [ranger] ${n}`, hn === n && (tabN === '-' ? n === 0 : tabN === n && (groups > 0) === (n > 0)), `heading "${w}" ⓘ ${t} New to you ${tabN}, ${groups} groups · picture ${key}`)
}
cases.member = async (ctx, L) => {
  const { tab, as, addItem, setF, done, signIn } = L
  const h = await tab(ctx, 'hunter'), r = await tab(ctx, 'ranger')
  await as(h, 2); await addItem(h, 2, { name: 'PLANNING', str: '09:00', end: '10:00', rmks: 'Room 3' }); await done(h); await member(r, L, '5 a member: PLANNING added', 2, 1)
  await as(h, 3); await setF(h, "ap:3.0.str", "08:00"); await done(h); await L.mark(r); await as(h, 3); await setF(h, "ap:3.0.str", "08:05"); await setF(h, "ap:3.0.str", "08:00"); await done(h); await member(r, L, "5 a member: Thursday's first start changed and put back", 3, 0)
  await L.lw(h, 'lw-tab-balances'); const b = L.vis(h, '[data-testid="bal-LVE-shaft"]'); await b.fill('16'); await b.press('Enter'); await L.sleep(400); await member(r, L, '5 a member: Anvil\'s balance changed', 0, 0)
}
