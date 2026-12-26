// g2-view2 v1 (chat 441 G2): what a View holder's day-info window, bell and Insights show for 149 (open readings S3, S11)
// and the version selector. Desktop or phone (PHONE=1).
import { mk, done, closeAll, signIn, signOut, go, pick, hit, vis, sleep, say, J, shot, W, curPage, press, bellLines, bellOpen, bellClose } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff, toast } from './g2-common.mjs'
say('g2-view2 v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'; const P0 = 'g2-view2-' + T
for (const who of ['vandal', 'ace']) {
  const s = await mk({ state: W('g2'), phone: PHONE }); const id = `${who} ${T}`
  try {
    await signIn(s, who)
    say(id, 'bell on 142', J(await bellLines(s)))
    await pick(s, 149); await sleep(800)
    const before = await fp(s)
    say(id, 'bell on 149', J(await bellLines(s))); await bellOpen(s); await shot(s, `${P0}-${who}-bell149`); await bellClose(s)
    // the day's "i"
    const infos = s.page.locator('#vWeek .day button, #vWeek .day [role=button]').filter({ hasText: /^i$/ })
    say(id, 'i buttons', await infos.count())
    if (await infos.count()) { await press(s, infos.first(), `${P0}-${who}-dayinfo`); say(id, 'dayinfo text', J(await s.page.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog], .modal, .sheet, .popover, #dayInfo')].filter(e => e.getBoundingClientRect().width > 1); return d.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 400)) }))); await s.page.keyboard.press('Escape'); await sleep(300) }
    // the date/version selector
    const cal = s.page.locator('button').filter({ has: s.page.locator('svg') }).first()
    // Insights
    const ins = vis(s, 'button:has-text("Insights"), a:has-text("Insights")').first()
    if (await ins.count()) { await press(s, ins, `${P0}-${who}-insights`); say(id, 'insights text', J(await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 600)))); await s.page.keyboard.press('Escape'); await sleep(400) }
    say(id, 'saved keys changed', J(fpDiff(before, await fp(s))))
    say(id, 'errs', J(s.errs))
  } catch (e) { say('ERROR', id, e.message.split('\n')[0]); await shot(s, `${P0}-${who}-error`).catch(() => {}) }
  await done(s)
}
await closeAll()
