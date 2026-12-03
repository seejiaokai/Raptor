// e-03 v1 - walker E, the fixture for E2/E3/E4 (F42, F43, A17, F44): on `harrier` (Harrier leaving 16 Jul 27, Heron
// joining 14 Dec), Kestrel posts more of 149 out by the Leave War's one-day sheet: Falcon 20 Dec 26 (posted first),
// Condor 20 Dec 26, Merlin 4 Jan 27 (over the year's end), Shrike 16 Jul 27 (shares Harrier's day) - each as the sheet
// opens (Overseas Sqn); Gannet 1 Mar 27 with SANS; Raven 1 Feb 27 with Delete (its card read and pictured first).
// Saved (read) as worlds/mix.json.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, sleep, say, shot, postOut, sgToday, ownRead, lit, TMP, vis, press, pidOf, lwGrid, pickDate, noteNow } from './e-lib.mjs'
say('e-03 v2') // v2: v1 stopped at the Delete card - the sheet's Post out raises it; its own button is po-delete-go
const TODAY = sgToday()
const facts = { posts: [] }
const s = await open('harrier')
try {
  await signIn(s, 'ad9')
  for (const [cs, iso] of [['Falcon', '2026-12-20'], ['Condor', '2026-12-20'], ['Merlin', '2027-01-04'], ['Shrike', '2027-07-16']]) facts.posts.push(await postOut(s, cs, null, iso, TODAY))
  facts.posts.push(await postOut(s, 'Gannet', 'sans', '2027-03-01', TODAY, 'E4-0-gannet-sans-sheet'))
  /* Raven with Delete: the chip pressed, its card read and pictured, then the sheet's own Post out */
  {
    const P = s.page
    await lwGrid(s)
    const pid = await pidOf(s, 'Raven')
    await press(s, `[data-testid="cell-${pid}-${TODAY}"]`, 800)
    await press(s, '[data-testid="bid-more"]', 500); await press(s, '[data-testid="bid-postout"]', 700)
    await pickDate(s, '[data-testid="po-date"]', '2027-02-01')
    await press(s, '[data-testid="po-delete"]', 600)
    facts.raven = { afterDelete: await P.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && b.closest('[role="dialog"], .bid-sheet, .po-card, .lw-sheet, .sheet, .modal, .po-ask') ).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim()).slice(0, 30)),
      chips: await P.evaluate(() => [...document.querySelectorAll('[data-testid^="po-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + ':' + (e.getAttribute('aria-pressed') ?? '') + ':' + e.textContent.trim().slice(0, 40))),
      text: (await P.locator('body').innerText()).split('\n').filter(x => /Delete|delete/.test(x)).slice(0, 10) }
    await shot(s, 'E4-0-raven-delete-armed')
    say('  raven', JSON.stringify(facts.raven))
    /* the card's own confirming button, if one is drawn; else the sheet's Post out */
    const yes = vis(s, '[data-testid="po-delete-yes"], [data-testid="po-del-yes"], [data-testid="po-delete-confirm"]')
    if (await yes.count()) await press(s, yes.first(), 900)
    else await press(s, '[data-testid="po-confirm"]', 900)
    await shot(s, 'E4-0-raven-after-press')
    if (await vis(s, '[data-testid="po-delete-go"]').count()) { await press(s, '[data-testid="po-delete-go"]', 900); await shot(s, 'E4-0-raven-after-go') }
    facts.raven.after = { note: await noteNow(s), buttons: await P.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /Delete|Post out|Cancel|Keep/.test(b.textContent)).map(b => (b.dataset.testid || '') + '|' + b.textContent.trim()).slice(0, 12)) }
    say('  raven after', JSON.stringify(facts.raven.after))
    if (await vis(s, '[data-testid="bid-cancel"]').count()) { await P.keyboard.press('Escape'); await sleep(400) }
  }
  await users(s); await sleep(800)
  facts.own149 = await ownRead(s); facts.lit = await lit(s)
  await signOut(s)
  writeFileSync(resolve(TMP, 'worlds/mix.json'), JSON.stringify(await s.ctx.storageState())); say('  world saved: mix.json')
  facts.errs = s.errs
} finally { await done(s); await closeAll() }
writeFileSync(resolve(TMP, 'e-03.json'), JSON.stringify(facts, null, 1))
say(JSON.stringify(facts.own149, null, 1), facts.errs)
