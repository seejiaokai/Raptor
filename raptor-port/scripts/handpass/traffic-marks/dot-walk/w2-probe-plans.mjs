/* walker 2 — probe of the plans menu's route (Edit Schedule and View-only), before X17 is written on it */
import * as W from './w2-lib.mjs'
W.log('w2-probe-plans v1')
const { b, p } = await W.fresh('D')
const menu = async (root, di) => { await W.press(p, `${root} [data-planmenu="${di}"]`); await W.wait(p, 300)
  const items = await p.evaluate(() => [...document.querySelectorAll('.wavemenu button, .wavemenu .wm-note, .wavemenu .wm-head')].filter(e => e.getBoundingClientRect().width > 0).map(e => `${e.tagName}${Object.keys(e.dataset).map(k => '[' + k + '=' + e.dataset[k] + ']').join('')} "${e.textContent.trim().slice(0, 50)}"`))
  return items }
W.log('ES draft day 2 menu', JSON.stringify(await menu('#eWeek', 2)))
await W.pic(p, 'X00-D-plans-menu-draft')
const r = await W.press(p, '[data-plandup="1"]'); W.log('plandup', r); await W.wait(p, 600)
await W.pic(p, 'X00-D-plans-after-dup')
W.log('note', await W.note(p))
W.log('after dup menu', JSON.stringify(await menu('#eWeek', 2)))
await p.keyboard.press('Escape'); await W.wait(p, 300)
await W.weekDay(p, 2, 'viewsched')
W.log('VO day 2 menu', JSON.stringify(await menu('#vWeek', 2)))
await W.pic(p, 'X00-D-plans-menu-view')
W.log('errs', JSON.stringify(p.errs)); await b.close()
