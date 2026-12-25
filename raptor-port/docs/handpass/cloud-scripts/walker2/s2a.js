// STEP 2 set-up: on Tuesday Saber cancels one jet of two, a duty, a sim, a ground item, a programme item, and one filed from an input
const ctx = await world(S.desk); const s = await tab(ctx, 'saber'), h = await tab(ctx, 'hunter'); await mark(h); await signIn(s)
await board(s, 1)
for (const k in CXS) { const [sel, , , why] = CXS[k]; await cxOn(s, sel, why); say(k, await toast(s)) }
await pic(s, 's2-board-cancelled'); await press(s, '#sbDone'); await settleSave(s); await save(ctx, 's2')
for (const k in CXS) await (async () => { await board(s, 1); await cxOff(s, CXS[k][0]); say('restored', k, await toast(s)) })()
await press(s, '#sbDone'); await settleSave(s); await save(ctx, 's2r')
const a = await hist(s, 'All changes', 1, 's2-restored-all'); say(a.lines); await ctx.close()
