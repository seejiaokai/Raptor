/* What the drag window does TODAY (this build), pressed for real; and saves two worlds: "w20r", his case after the 12 pending ones are
   really refused one by one, and "w20rr", after the 8 approved ones are refused too. */
import { start, stop, finishWalk, world, S, T, STATES, OUT } from './lib.mjs'
import { L20, SIX, CUT, DASH, HEX } from './data.mjs'
await start(); let bad = 0
const flat = s => s.replace(/\n/g, ' | ')
const read = (w, who, a, b) => w.p.evaluate(([who, a, b]) => {
  const o = []
  for (let d = a; d <= b; d++) {
    const cs = [...document.querySelectorAll(`[data-testid="cell-${who}-2026-12-${String(d).padStart(2, '0')}"] .c`)]
    o.push(d + ':' + (cs.map(c => c.textContent.trim() + (c.classList.contains('s-w') ? '?' : c.classList.contains('s-r') ? 'x' : '') + (c.classList.contains('top') ? '(AM)' : c.classList.contains('bot') ? '(PM)' : '')).join('+') || '-'))
  }
  return o.join(' ')
}, [who, a, b])
const note = w => w.L(T('sel-note')).innerText({ timeout: 1500 }).catch(() => '(window up, no note)')
const act = async (w, id, twice) => {
  const said = []; await w.press(T('sel-' + id)); await w.nap(700)
  if (await w.vis(S)) said.push(await note(w))
  if (twice && await w.vis(S)) { await w.press(T('sel-' + id)); await w.nap(700); if (await w.vis(S)) said.push(await note(w)) }
  return said.join(' // ') || 'window closed, nothing said'
}
const show = async w => { for (const m of SIX) console.log('   ', m, await read(w, m, 7, 18)) }
const on = async (label, f, o = {}) => { const w = await world({ from: 'w20', ...o }); console.log('## ' + label); await f(w); await w.ctx.close() }
try {
  await on('Refuse over all 20', async w => { await w.drag(CUT, 7, 18, HEX); console.log('title', flat(await w.L(S).locator('.bidsheet-hd').innerText())); console.log(await act(w, 'refuse')); await show(w) })
  await on('Approve over all 20', async w => { await w.drag(CUT, 7, 18, HEX); console.log(await act(w, 'approve')); await show(w) })
  await on('Delete, first tap', async w => { await w.drag(CUT, 7, 18, HEX); console.log(await act(w, 'delete')) })
  await on('Refuse 9-14, LL runs 7-11', async w => { await w.drag(DASH, 9, 14); console.log(await act(w, 'refuse')); console.log(await read(w, DASH, 7, 18)) })
  await on('Approve 17-18, pending LL is 16-17', async w => { await w.drag(DASH, 17, 18); console.log(await act(w, 'approve')); console.log(await read(w, DASH, 14, 18)) })
  await on('Delete 9-14, LL runs 7-11', async w => { await w.drag(DASH, 9, 14); console.log(await act(w, 'delete', true)); console.log(await read(w, DASH, 7, 18)) })
  await on('the 12 pending refused one by one', async w => {
    for (const l of L20.filter(l => l.st === 'w')) {
      if (l.half === 'PM') { await w.drag(l.who, l.from, l.to); await act(w, 'refuse'); await w.close(); continue }
      await w.drag(l.who, l.from, l.to); const s = await act(w, 'refuse'); if (await w.vis(S)) { console.log('  still up:', l.who, l.from, s); await w.close() }
    }
    await show(w); await w.nap(1200); await w.ctx.storageState({ path: STATES + 'w20r.json', indexedDB: true })
    await w.drag(CUT, 7, 18, HEX); await w.p.screenshot({ path: OUT + 'raw/refused-lines-desktop.png' })
    console.log('refused lines:', await w.p.locator(T('bid-placed-line')).count(), '| note:', await w.L(T('sel-refused-note')).innerText({ timeout: 1500 }).catch(() => 'none'), '| buttons:', flat(await w.L(T('sel-actions')).innerText()))
    console.log('Refuse again:', await act(w, 'refuse')); await w.close(); await show(w); await w.nap(1200); await w.ctx.storageState({ path: STATES + 'w20rr.json', indexedDB: true })
  })
  await on('Approve over 8 approved + 12 refused, phone', async w => { await w.drag(CUT, 7, 18, HEX); await w.p.screenshot({ path: OUT + 'raw/refused-lines-phone.png' }); console.log(await act(w, 'approve')); await show(w) }, { from: 'w20r', phone: true })
  await on('Move with refused ones', async w => { await w.drag(CUT, 7, 18, HEX); await w.press(T('sel-move')); await w.nap(600); await w.p.screenshot({ path: OUT + 'raw/move-banner.png' }); console.log(flat(await w.p.locator('.mv-banner').innerText({ timeout: 1500 }).catch(() => '-'))) }, { from: 'w20r' })
  await on('Delete with refused ones', async w => { await w.drag(CUT, 7, 18, HEX); console.log(await act(w, 'delete', true)); await show(w) }, { from: 'w20r' })
} catch (e) { bad = 1; console.log(String(e.stack).slice(0, 900)) }
await stop(); await finishWalk(bad)
