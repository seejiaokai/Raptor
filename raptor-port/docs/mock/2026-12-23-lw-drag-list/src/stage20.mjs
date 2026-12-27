/* His case: 20 leaves, 6 people, mixed kinds and states, 7 to 18 Dec. Placed through the app's own drag window, each read back off the grid. Saves world "w20". */
import { start, stop, finishWalk, world, S, T, STATES, OUT } from './lib.mjs'
import { L20 } from './data.mjs'
await start(); let bad = 0
try {
  const w = await world({ fresh: true }), { p } = w
  for (const l of L20) {
    await w.drag(l.who, l.from, l.to)
    const sw = w.L(T('sel-approve-tick')); if ((await sw.getAttribute('aria-checked') === 'true') !== (l.st === 'a')) await w.press(T('sel-approve-tick'))
    if (l.half) await w.press(T('sel-portion-' + l.half.toLowerCase()))
    if (l.rmk) await w.L(T('sel-remarks')).fill(l.rmk)
    await w.press(T('sel-' + l.t)); await w.nap(400)
    if (await w.vis(S)) { await w.nap(700); console.log('  asked:', (await w.L(T('sel-note')).innerText().catch(() => '')).slice(0, 120)); await w.press(T('sel-' + l.t)); await w.nap(400) }
    if (await w.vis(S)) { bad = 1; console.log('  STILL UP', l); await w.close() }
    for (let d = l.from; d <= l.to; d++) console.log(l.who, d, await p.locator(w.cell(l.who, d)).first().evaluate(e => [...e.querySelectorAll('.c')].map(c => c.className + ' "' + c.textContent.trim() + '"').join(' + ')))
  }
  await w.drag('riddler', 24, 24); if (await w.L(T('sel-approve-tick')).getAttribute('aria-checked') !== 'true') await w.press(T('sel-approve-tick')); await w.close()
  await w.nap(1500); await w.ctx.storageState({ path: STATES + 'w20.json', indexedDB: true })
  await p.screenshot({ path: OUT + 'raw/staged20.png' }); console.log('errors', w.errors)
} catch (e) { bad = 1; console.log(String(e.stack).slice(0, 900)) }
await stop(); await finishWalk(bad)
