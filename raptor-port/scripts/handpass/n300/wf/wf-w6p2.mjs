import * as P from '../kr-p-lib.mjs'
const { say, sleep, tapAt, vis } = P
const s = await P.open('base'); const { page } = s
await P.signIn(s, 'ad2')
const T = id => `[data-testid="${id}"]`
const st = () => page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim() || document.querySelector('#drawerSqnBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, focus: document.activeElement ? document.activeElement.tagName + '#' + document.activeElement.id : null, drawer: !!document.querySelector('#drawerNav') && document.querySelector('#drawerNav').getBoundingClientRect().width > 1, note: (document.getElementById('toastEl')?.textContent || '').trim(), rem: [...document.querySelectorAll('[data-testid="bid-remarks"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.value) }))
const obs = async n => say(n, JSON.stringify(await st()))
async function toWar(month) { await P.go(s, 'leavewar'); await sleep(2500); if (month && await P.boxOf(s, T('month-' + month))) await tapAt(s, T('month-' + month), null, 1000) }
// the grid's sideways swipe stand-in: the browser's own scroll brings the day into the middle (named in the report)
const hs = id => page.evaluate(id => { const e = [...document.querySelectorAll(`[data-testid="${id}"]`)].find(n => n.getBoundingClientRect().height > 1); if (e) e.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }) }, id).then(() => sleep(400))
await toWar('JAN')
say('btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1 && !/^(req|fly|avail|cell|person|war-day|od-)/.test(e.dataset.testid)).map(e => e.dataset.testid).slice(0, 40))))
async function runKind(tag, cell, month) {
  say('=== ' + tag)
  await toWar(month)
  await hs(cell)
  const r = await P.bringAndTap(s, T(cell), `w6-p-${tag}-1-cell`, 900)
  if (!r) { say('cell not drawn', cell); return }
  if (!(await P.boxOf(s, T('bid-remarks')))) { say('no remarks box'); await obs(tag + ' no sheet'); return }
  await tapAt(s, T('bid-remarks'), null, 500); await page.keyboard.type('W6p ' + tag, { delay: 20 })
  await obs(tag + ' typed'); await P.shot(s, `w6-p-${tag}-2-typed`)
  const burger = await P.boxOf(s, '#burger'); const top = burger ? await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 25) : null }, [burger.x + burger.w / 2, burger.y + burger.h / 2]) : null
  say('burger box', JSON.stringify(burger), 'topmost at its middle', top)
  for (let i = 0; i < 3; i++) {
    await P.pick(s, 149); await sleep(1500)
    await obs(tag + ' press' + (i + 1)); await P.shot(s, `w6-p-${tag}-3-after-press${i + 1}`)
    if ((await st()).unit.startsWith('149')) break
  }
  await toWar(month)
  await obs(tag + ' 149 war')
  const pid = await page.evaluate(() => { const e = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.getBoundingClientRect().height > 1); return e ? e.dataset.testid.replace('person-', '') : null })
  if (pid) { await hs(`cell-${pid}-2026-${month === 'JAN' ? '01-19' : '11-10'}`); await P.bringAndTap(s, T(`cell-${pid}-2026-${month === 'JAN' ? '01-19' : '11-10'}`), null, 900); await obs(tag + ' 149 window'); await P.shot(s, `w6-p-${tag}-4-149window`); await page.keyboard.press('Escape') }
  await P.pick(s, 142); await sleep(1500)
  await toWar(month)
  await hs(cell); await P.bringAndTap(s, T(cell), null, 900); await obs(tag + ' reopened 142'); await P.shot(s, `w6-p-${tag}-5-reopened142`)
}
await runKind('approved', 'cell-bane-2026-01-19', 'JAN')
say('errs', JSON.stringify(s.errs))
await P.done(s); await P.closeAll()
