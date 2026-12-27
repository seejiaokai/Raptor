// p-h - walker P (chat 232, U5): U52's Role ticks on 149 with "▾ 142" open, one tick at a time (Clear all between),
// each tick's state read back. node scripts/handpass/n232/p/p-h.mjs (from raptor-port/)
import { fresh, sqFold, shot, tap, sleep, say, FACT, close, filterOpen, filterClose, ticks, clearAll, showing } from './p-walk.mjs'
import { closeAll } from './p-lib.mjs'
say('p-h v1')
const OPEN = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) !== 'true') await tap(w, sel, 600) }
const w = await fresh('world', 'ad9')
try {
  await OPEN(w, await sqFold(w, 142))
  for (const key of ['role:member', 'role:admin', 'role:master', 'role:plans']) {
    await clearAll(w)
    await filterOpen(w); await tap(w, `[data-ftick="${key}"]`, 600); const on = (await ticks(w)).filter(t => t.endsWith('*')); await filterClose(w)
    const r = await w.page.evaluate(() => ({
      f142: [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.textContent.trim()),
      block: [...document.querySelectorAll('#accOthers .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim()),
      people: [...document.querySelectorAll('#accList .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim()),
      filter: document.querySelector('#accFilter')?.textContent.replace(/\s+/g, ' ').trim(),
      fold142: [...document.querySelectorAll('[data-testid="acc-folds"] [data-fold]')].map(b => b.textContent.trim())[0],
    }))
    FACT('U52.tick.' + key, { on, showing: await showing(w), ...r })
    const f = await sqFold(w, 142); await w.page.locator(f).scrollIntoViewIfNeeded(); await sleep(300)
    await shot(w, 'U52-tick-' + key.replace(':', '-'))
  }
  await clearAll(w)
  say('  errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
