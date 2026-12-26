// g2-med v1 (chat 441 G2): F11 - a View holder opens a 149 man's medical input on 149's View-only Sched.
// World g2m: Kestrel filed ATT C for Osprey on Mon 13 Jul, remark "G2 medical remark for Osprey", with a document.
import { mk, done, closeAll, signIn, signOut, go, pick, hit, vis, sleep, say, J, shot, W, press, row, curPage, badge } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff } from './g2-common.mjs'
say('g2-med v1')
const PHONE = process.env.PHONE === '1'; const T = PHONE ? 'p' : 'd'; const P0 = 'g2-med-' + T
for (const who of ['vandal', 'ace']) {
  const s = await mk({ state: W('g2m'), phone: PHONE }); const id = `${who} ${T}`
  try {
    await signIn(s, who); await pick(s, 149); await sleep(900)
    const before = await fp(s)
    const mon = await s.page.evaluate(() => { const d = [...document.querySelectorAll('#vWeek .day')].find(e => /Monday/.test(e.textContent) && e.getBoundingClientRect().width > 1); const un = d ? d.innerText.replace(/\s+/g, ' ') : ''; return un.slice(un.indexOf('UNAVAILABLE'), un.indexOf('UNAVAILABLE') + 160) })
    say(id, 'Monday unavailable block:', J(mon))
    await shot(s, `${P0}-${who}-mon`)
    const cand = s.page.locator('#vWeek .day').filter({ hasText: /Monday/ }).locator('text=Osprey').filter({ visible: true })
    say(id, 'Osprey texts on Monday', await cand.count())
    // the medical puck is in the UNAVAILABLE block: the last Osprey text of that day
    const un = s.page.locator('#vWeek .day').filter({ hasText: /Monday/ }).locator('.unav, [class*=unav], [class*=Unav]').filter({ visible: true })
    say(id, 'unavailable boxes', await un.count())
    const target = (await un.count()) ? un.first().locator('text=Osprey').first() : cand.last()
    await press(s, target, `${P0}-${who}-medopen`, 900)
    const dlg = await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, .sheet, .popover, .pop, .dlg')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 500)))
    say(id, 'opened', J(dlg))
    const btns = await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog] button, .modal button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || '') + '|' + e.textContent.trim()))
    say(id, 'buttons in it', J(btns))
    await s.page.keyboard.press('Escape'); await sleep(400)
    say(id, 'pages', J(await pagesOf(s)), 'Medical tab / Inputs reachable? no page of that name in the list:', !(await pagesOf(s)).includes('inputs'))
    say(id, 'saved keys changed', J(fpDiff(before, await fp(s))), 'errs', J(s.errs))
  } catch (e) { say('ERROR', id, e.message.slice(0, 300)); await shot(s, `${P0}-${who}-error`).catch(() => {}) }
  await done(s)
}
await closeAll()
