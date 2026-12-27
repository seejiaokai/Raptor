// k-jumps v1 - cards 75 and 76 (the held jump), on the frozen build, every set-up a press.
//   75 - his PC: Saber (master admin, home 142) presses "Incoming" on 142's Users, then picks 149 at the top: "Incoming"
//        stays lit on 149's page (as built, Fable's F4). The recommended look - the pick lets the press go and the jump of
//        where he stands lights - is the app's OWN place rule, reached by a 1px scroll of the page and back (a scroll of the
//        page ends a hold, R7), so nothing is painted by hand.
//   76 - his iPhone (WebKit 402x874 x3, touch): Hunter (142's admin) at the page's foot presses "Incoming", then ticks
//        Pilots in the Filter; the list shortens and the page moves up by itself. As built "Incoming" stays lit (fix round
//        2's F-P2); the other - it lets go when the page moves - is reached the same way, a 1px scroll and back.
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-jumps.mjs [75,76]   (from raptor-port/, under the checks lock)
import { open, done, closeAll, signIn, users, pick, press, pressHere, sleep, say, fact, lit, rest, ring, unmark, shot, boxOf, vis, curPage, heads } from './k-lib.mjs'
const WHICH = (process.argv[2] || '75,76').split(',')
const nudge = async s => { await s.page.evaluate(() => { const y = scrollY; window.scrollTo(0, y > 2 ? y - 1 : y + 1) }); await sleep(250); await s.page.evaluate(() => window.scrollTo(0, scrollY)); await sleep(150)
  await s.page.evaluate(y => 0, 0); await sleep(600) }
const where = s => s.page.evaluate(() => ({ y: Math.round(scrollY), max: Math.round(document.documentElement.scrollHeight - innerHeight) }))

if (WHICH.includes('75')) {
  const s = await open('cards', { size: 'desk' })
  try {
    await signIn(s, 'ad'); await pick(s, 142); await users(s); await sleep(800)
    say('  142 heads', JSON.stringify(await heads(s)), 'lit', JSON.stringify(await lit(s)))
    await pressHere(s, '.adm-jump[data-jump="incoming"]', 300); await rest(s); await sleep(1800)
    const a = { lit: await lit(s), at: await where(s) }
    say('  142 after Incoming', JSON.stringify(a))
    await shot(s, '../../../.tmp/u6-cards2/k75-142-incoming')
    await pick(s, 149); await sleep(1500); await rest(s)
    const b = { page: await curPage(s), heads: await heads(s), lit: await lit(s), at: await where(s) }
    say('  149 after pick', JSON.stringify(b))
    await shot(s, '../../../.tmp/u6-cards2/k75-149-full')
    /* the cut (round 2, the words' review): the squadron's number at the top left and Admin's left column only, so the eye
       goes to the lit button - not the page beside it, where 149's Incoming group is in sight too */
    const col = await boxOf(s, '#page-admin .adm-jumps')
    const lt = await boxOf(s, '.adm-jump.on')
    const clip = { x: 0, y: 0, w: 600, h: 300 }
    if (lt) await ring(s, lt)
    await shot(s, 'c75-asnow-d', clip, 0)
    await unmark(s)
    /* the recommended look: the page's own place rule, by a scroll of 1px and back */
    const y0 = (await where(s)).y
    await s.page.mouse.move(900, 400); await s.page.mouse.wheel(0, y0 > 0 ? -40 : 40); await sleep(500); await s.page.mouse.wheel(0, y0 > 0 ? 40 : -40); await sleep(900); await rest(s)
    const c = { lit: await lit(s), at: await where(s) }
    say('  149 after a scroll there and back', JSON.stringify(c))
    const lt2 = await boxOf(s, '.adm-jump.on')
    if (lt2) await ring(s, lt2)
    await shot(s, 'c75-rec-d', clip, 0)
    await unmark(s)
    fact('c75', { world: 'cards', who: 'Saber', at142: a, after149pick: b, afterScroll: c, col, errs: s.errs })
  } finally { await done(s) }
}

if (WHICH.includes('76')) {
  const s = await open('jump142', { size: 'phone' })
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(800)
    await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await rest(s); await sleep(600)
    await pressHere(s, '.od-jump[data-jump="incoming"]', 300); await rest(s); await sleep(1800)
    const a = { lit: await lit(s), at: await where(s) }
    say('  foot, Incoming pressed', JSON.stringify(a))
    const jumps = await boxOf(s, '.od-jumps')
    const lt = await boxOf(s, '.od-jump.on')
    if (lt) await ring(s, lt)
    await shot(s, 'c75f-before-p', { x: 0, y: 0, w: 402, h: 560 }, 0)
    await unmark(s)
    /* the Filter: open it, tick Pilots, close it by its own button (a press that moves nothing) */
    await pressHere(s, '#accFilter', 700)
    say('  pilots tick found', await vis(s, '[data-ftick="seat:Pilots"]').count())
    await pressHere(s, '[data-ftick="seat:Pilots"]', 900); await rest(s); await sleep(800)
    const mid = { lit: await lit(s), at: await where(s) }
    say('  ticked', JSON.stringify(mid))
    await pressHere(s, '#accFilter', 900); await rest(s)
    const b = { lit: await lit(s), at: await where(s), filter: await s.page.evaluate(() => document.querySelector('#accFilter')?.textContent?.trim()) }
    say('  panel closed', JSON.stringify(b))
    const lt2 = await boxOf(s, '.od-jump.on')
    if (lt2) await ring(s, lt2)
    await shot(s, 'c75f-asbuilt-p', { x: 0, y: 0, w: 402, h: 560 }, 0)
    await unmark(s)
    /* the other: the page's own place rule, by a scroll of 1px and back */
    await s.page.evaluate(() => window.scrollTo(0, scrollY - 1)); await sleep(300); await s.page.evaluate(() => window.scrollTo(0, scrollY + 1)); await sleep(900); await rest(s)
    const c = { lit: await lit(s), at: await where(s) }
    say('  the other', JSON.stringify(c))
    const lt3 = await boxOf(s, '.od-jump.on')
    if (lt3) await ring(s, lt3)
    await shot(s, 'c75f-other-p', { x: 0, y: 0, w: 402, h: 560 }, 0)
    await unmark(s)
    fact('c75f', { world: 'jump142', who: 'Hunter', foot: a, ticked: mid, closed: b, other: c, jumps, errs: s.errs })
  } finally { await done(s) }
}
await closeAll()
