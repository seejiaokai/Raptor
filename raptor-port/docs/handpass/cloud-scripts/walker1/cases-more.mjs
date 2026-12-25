
// 4. marking, seen at once (no reload), one day of two, and what a member sees
const live = async (p, L, d) => { // the places as they stand on the open page, nothing reloaded
  const { D, vis, press, sleep, go, openWin, winTab, winRead, closeAll } = L
  const r = { edit: {}, clock: 0 }
  r.edit = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#eWeek .day')].map(x => [x.dataset.day, ([...x.querySelectorAll('.day-head .dpend')].map(e => e.textContent).join(' ').match(/(\d+) (?:new|pending)/) || [0, 0])[1] * 1])))
  r.og = await p.evaluate(() => [...document.querySelectorAll('#eWeek [data-og]')].filter(e => e.getClientRects().length).length)
  r.clock = await p.evaluate(() => { const b = document.querySelector('#histBtn .chgnum'); return b && b.getClientRects().length ? +b.textContent : 0 })
  await go(p, 'viewsched'); r.view = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#vWeek .day')].map(x => [x.dataset.day, ([...x.querySelectorAll('.day-head .dpend')].map(e => e.textContent).join(' ').match(/(\d+) (?:new|pending)/) || [0, 0])[1] * 1]))); await go(p, 'editsched')
  return r
}
cases.markLive = async (ctx, L) => {
  const { tab, as, six, setF, put, done, signIn, go, openWin, winDay, winTab, winRead, press, closeAll, check, pic, D, vis, sleep, board } = L
  const h = await tab(ctx, 'hunter'), s = await tab(ctx, 'saber')
  await as(h, 2); await setF(h, 'ap:2.0.str', '07:50'); await setF(h, 'ap:2.0.end', '08:10'); await done(h)
  await as(h, 3); await setF(h, 'ap:3.0.str', '08:05'); await put(h, 'a:3.0.+', 'slash'); await done(h)
  await six(s, '4 two days: Wednesday and Thursday each 1', 2, 1, { other: { 3: 1 }, entries: 2 })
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
  check(`${id} [ranger] ${n}`, hn === n && +t === n && (tabN === '-' ? n === 0 : tabN === n && (groups > 0) === (n > 0)), `heading "${w}" ⓘ ${t} New to you ${tabN}, ${groups} groups · picture ${key}`)
}
cases.member = async (ctx, L) => {
  const { tab, as, addItem, setF, done, signIn } = L
  const h = await tab(ctx, 'hunter'), r = await tab(ctx, 'ranger')
  await as(h, 2); await addItem(h, 2, { name: 'PLANNING', str: '09:00', end: '10:00', rmks: 'Room 3' }); await done(h); await member(r, L, '5 a member: PLANNING added', 2, 1)
  await as(h, 3); await setF(h, 'ap:3.0.str', '08:05'); await setF(h, 'ap:3.0.str', '08:00'); const now = await L.fld(h, 'ap:3.0.str').inputValue(); L.say('   Thursday\'s first start reads ' + now); await done(h)
  await L.lw(h, 'lw-tab-balances'); const b = L.vis(h, '[data-testid="bal-LVE-shaft"]'); await b.fill('16'); await b.press('Enter'); await L.sleep(400); await member(r, L, '5 a member: Anvil\'s balance changed', 0, 0)
}
