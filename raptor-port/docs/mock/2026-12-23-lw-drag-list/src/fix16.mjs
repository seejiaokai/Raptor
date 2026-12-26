/* 16 Dec of Ghost, put right: in the last page's world the morning CCL had taken the afternoon LL's typed remark too (today's rule: typed words go on
   every entry of the days dragged). Both are deleted and placed again; the LL alone gets "House move", in the one-day window. Saves world "w4". */
import { start, stop, finishWalk, world, S, T, STATES, OUT, GHOST } from './lib.mjs'
await start(); let bad = 0
try {
  const w = await world({ from: 'world-old' }), { p } = w, auto = async on => { if ((await w.L(T('sel-approve-tick')).getAttribute('aria-checked') === 'true') !== on) await w.press(T('sel-approve-tick')) }
  await w.drag(GHOST, 16, 16); await w.press(T('sel-delete')); await w.nap(700); await w.press(T('sel-delete')); await w.nap(700); await w.close()
  const cell = () => p.locator(w.cell(GHOST, 16)).first().evaluate(e => [...e.querySelectorAll('.c')].map(c => c.className + ' ' + c.textContent).join(' + ') || 'empty')
  console.log('cleared:', await cell())
  await w.drag(GHOST, 16, 16); await auto(true); await w.press(T('sel-portion-am')); await w.press(T('sel-CCL')); await w.nap(700); await w.close()
  await w.drag(GHOST, 16, 16); await auto(false); await w.press(T('sel-portion-pm')); await w.press(T('sel-LL')); await w.nap(700); await w.close()
  console.log('placed:', await cell())
  await w.reach(GHOST, 16); await p.locator(w.cell(GHOST, 16)).first().click(); await w.nap(900); await p.screenshot({ path: OUT + 'raw/tap16.png' })
  const boxes = p.locator('.bidsheet textarea:visible'); console.log('remark boxes:', await boxes.count(), '|', (await p.locator('.bidsheet:visible').first().innerText()).replace(/\n/g, ' | ').slice(0, 400))
  console.log(await p.evaluate(() => [...document.querySelectorAll('.bidsheet [data-testid]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.dataset.testid).join(' ')))
  await boxes.nth(1).fill('House move'); await w.press(T('daylist-close')); await w.nap(700)
  await w.drag(GHOST, 14, 18); console.log('grey lines now:', await p.locator(T('sel-remark-line')).allInnerTexts()); if (await w.L(T('sel-approve-tick')).getAttribute('aria-checked') !== 'true') await w.press(T('sel-approve-tick')); await w.close()
  await w.nap(1200); await w.ctx.storageState({ path: STATES + 'w4.json', indexedDB: true })
} catch (e) { bad = 1; console.log(String(e.stack).slice(0, 900)) }
await stop(); await finishWalk(bad)
