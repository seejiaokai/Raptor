// STEP 3 set-up: Tuesday published, then 18 remarks and names changed, so 18 wait to go out
const ctx = await world(S.desk); const s = await tab(ctx, 'saber'); await publishDay(s, 1)
const keys = (await order(s, '')).map(x => x[0]).filter(k => /^(ap|dr|sr|gr):1.*\.rmks$|^fr:1/.test(k)); say('boxes', keys.length)
for (const k of keys.slice(0, 18)) await typeB(s, k, 'ROOM ' + (keys.indexOf(k) + 1) + ' BRING CARD')
await press(s, '#sbDone'); await settleSave(s); await save(ctx, 's3')
await openWin(s); await winDay(s, 1); await winTab(s, 'To go out'); await pic(s, 's3-togoout-1229'); const t = (await winRead(s)).tabs; say(t)
G.togo = await s.evaluate(() => { const b = document.querySelector('.chgwin'); const o = []; const w = (e, n) => { if (n > 7) return; const c = getComputedStyle(e); o.push(' '.repeat(n) + e.tagName + '.' + e.className + ' h' + Math.round(e.getBoundingClientRect().height) + ' sh' + e.scrollHeight + ' ov' + c.overflowY + ' ' + (e.children.length ? '' : e.textContent.slice(0, 30))); [...e.children].slice(0, 4).forEach(x => w(x, n + 1)) }; w(b, 0); return o.join('\n') }); say(G.togo); await ctx.close()
