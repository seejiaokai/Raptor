// p-probe2 - walker P: Hunter's bell on the phone in world H (which lines, which squadron switch)
import { say, FACT, close, closeAll, shot } from './p-lib.mjs'
import { openAs, bellLines, openBell } from './p-wlib.mjs'
say('p-probe2 v1')
const w = await openAs('H', 'ad2')
try {
  FACT('open0', await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())
  const { lineId } = await import('./p-wlib.mjs')
  FACT('lineId', await lineId(w, /^Osprey149.*now SANS/))
  FACT('open1', await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())
  await openBell(w); FACT('lines', (await bellLines(w)).map(l => l.t)); await shot(w, 'probe2-bell')
  FACT('show', await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed'))))
  FACT('list', await w.page.evaluate(() => document.querySelector('[data-testid="bell-list"]')?.innerText.replace(/\s+/g, ' ').slice(0, 600)))
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
