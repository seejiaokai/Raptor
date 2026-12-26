// g2-med2 v2: how a 149 medical input opens for a View holder (F11): press its name, remark, time on the schedule row
import { mk, done, closeAll, signIn, go, pick, hit, vis, sleep, say, J, shot, W } from './g2-lib.mjs'
import { fp, fpDiff } from './g2-common.mjs'
say('g2-med2 v2')
const s = await mk({ state: W('g2m') }); const P = s.page
const WHOM = process.env.WHOM || 'ace'
await signIn(s, WHOM); if (WHOM !== 'kestrel') await pick(s, 149); else { await go(s, 'viewsched') }; await sleep(900)
const before = await fp(s)
for (const sel of ['.pl-row[data-inprow] .nm .ntx', '.pl-row[data-inprow] .rmk .ntx', '.pl-row[data-inprow] .t']) {
  const l = P.locator(sel).filter({ visible: true }).first()
  await l.click(); await sleep(900)
  const d = await P.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, [class*=pop], [class*=sheet], [class*=win]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.className + ':' + e.innerText.replace(/\s+/g, ' ').slice(0, 400)))
  say('click', sel, J(d)); await shot(s, 'med2-' + WHOM + '-' + sel.replace(/\W+/g, '').slice(-8)); await P.keyboard.press('Escape'); await sleep(300)
}
say('saved keys changed', J(fpDiff(before, await fp(s))), 'errs', J(s.errs))
await done(s); await closeAll()
