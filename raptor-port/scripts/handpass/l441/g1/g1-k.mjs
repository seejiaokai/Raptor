// g1-k v1: A21 Publish AL1 by its own button; phone pass of 149's menus (Hunter, Ghost the View holder)
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, pick, go, hit, press, W, row, barSq, badge, waitNote, openBurger, closeBurger } from './g1-lib.mjs'
import { topPages } from './g1-util.mjs'
say('g1-k v1')
const obs = (id, what) => row(id, 'OBS', what, [])
{
  const s = await mk({ state: W('g1') })
  try {
    await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'editsched'); await sleep(1500)
    const d = await s.page.evaluate(() => { const e = document.querySelector('#eWeek .day'); return e.querySelector('.so-state')?.textContent.trim() + ' | ' + [...e.querySelectorAll('.dbeak')].map(b => b.textContent.trim() + (b.disabled ? '(DIS)' : '')).join(',') }); obs('A21.state-on-return', d)
    const sel = async (k, v) => { await s.page.selectOption(`#eWeek .day [data-sign="${k}"][data-signday="0"]`, v); await sleep(400) }
    const cur = await s.page.evaluate(() => document.querySelector('#eWeek .day select[data-sign="cur"]').value); obs('A21.cur-now', cur)
    const ab = vis(s, '#eWeek .day .dbeak').filter({ hasText: /^Publish AL1/ }).first()
    obs('A21.ALbtn', J({ n: await ab.count(), dis: await ab.count() ? await ab.isDisabled() : null }))
    if (await ab.count() && !(await ab.isDisabled())) { await hit(s, ab, 1500); obs('A21.AL1', J({ note: await waitNote(s, 2500), panel: await s.page.evaluate(() => document.querySelector('#alPanel')?.innerText.replace(/\s+/g, ' ').slice(0, 300)), head: await s.page.evaluate(() => document.querySelector('#eWeek .day').innerText.replace(/\s+/g, ' ').slice(0, 120)) })); await shot(s, 'k-al1') }
    await go(s, 'viewsched'); await sleep(1200)
    obs('A21.viewer', J(await s.page.evaluate(() => document.querySelector('#vWeek')?.innerText.replace(/\s+/g, ' ').slice(0, 260))))
    await signOut(s); say('errs', J(s.errs))
  } catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'k-error').catch(() => {}) } finally { await done(s) }
}
{
  const s = await mk({ state: W('g1'), phone: true })
  try {
    await signIn(s, 'hunter'); await pick(s, 149); await openBurger(s)
    obs('P.hunter-149-menu', J({ pages: await topPages(s), badge: await badge(s), bar: await barSq(s) })); await shot(s, 'k-p-hunter-149-menu'); await closeBurger(s)
    await as(s, 'gh1', 'x'); await pick(s, 149); await openBurger(s)
    obs('P.view-149-menu', J({ pages: await topPages(s), badge: await badge(s), bar: await barSq(s) })); await shot(s, 'k-p-view-149-menu'); await closeBurger(s)
    await pick(s, 142); await openBurger(s); obs('P.view-back-142', J({ pages: await topPages(s), bar: await barSq(s) })); await closeBurger(s)
    say('errs', J(s.errs))
  } catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'k-p-error').catch(() => {}) } finally { await done(s) }
}
await closeAll()
