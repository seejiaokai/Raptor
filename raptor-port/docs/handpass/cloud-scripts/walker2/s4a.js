// STEP 4 set-up: the seven days in seven states, by the app's own controls
const c = await world(S.desk); const s = await tab(c, 'saber'), h = await tab(c, 'hunter')
const LONG = 'WET WEATHER ALTERNATE 2B'
const note = async (p, d, n, words) => { await board(p, d); const ks = (await order(p, '')).map(x => x[0]).filter(k => /^(ap|dr|sr|gr):.*\.rmks$|^fr:/.test(k)).slice(0, n); for (const k of ks) await typeB(p, k, words) ; await closeAll(p); await settleSave(p) }
await publishDay(s, 0); await press(s, '#sbDone')                                   // Mon: out, then twelve of Hunter's waiting
await publishDay(s, 3); await press(s, '#sbDone')                                   // Thu: out as an amendment, then changes waiting
await note(s, 3, 1, 'AL ONE'); await publishDay(s, 3); await press(s, '#sbDone')
await publishDay(s, 4); await press(s, '#schedBoard [data-unpub="4"]'); await sleep(400); const un = vis(s, '.airpop:not([hidden]) .abtn.danger, .airpop:not([hidden]) .abtn.primary'); if (await un.count()) await press(s, un); say('Fri', await toast(s)); await closeAll(s) // Fri: taken back
await publishDay(s, 5); await closeAll(s)                                            // Sat: out, clean
await board(s, 2); await press(s, '#schedBoard [data-planmenu="2"]'); await press(s, '[data-plandup]'); await sleep(300); await press(s, '#schedBoard [data-planmenu="2"]'); await press(s, '[data-planmanage]'); await sleep(300)
for (const b of await s.locator('#draftsModal .tpl-tab').all()) if ((await b.textContent()).includes('●')) await b.click()
await vis(s, '#draftsModal .tpl-name').fill(LONG); await press(s, '#draftsModal .modal-foot .primary'); await sleep(300); await closeAll(s) // Wed: a plan of the longest name, Saber's own change
await note(s, 2, 1, 'MINE'); await settleSave(s)
await signIn(h); await mark(h, { reload: false }); await mark(s)
await save(c, 's4own')
await signIn(h); await note(h, 0, 12, 'BY HUNTER'); await note(h, 1, 1, 'BY HUNTER'); await note(h, 2, 11, 'BY HUNTER'); await note(h, 3, 11, 'BY HUNTER'); await settleSave(h)
await signIn(s); await go(s, 'editsched'); say((await heads(s, '#eWeek .day[data-day]', '.day-head')).map(headLine)); await save(c, 's4'); await c.close()
