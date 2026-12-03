// k-87 v2 (v2: c87-b-d, choice B drawn; the page now uses c87-tick-d and c87-b-d only) - card 87, numbered 86 on the page since the host's read (coming back to Users from another Admin page: what is kept - the walk's F63 and F67, settlement S4).
// World `cards`, the day as it is. Hunter (142's admin, ad2), his PC.
//   1. Users -> Filter -> "Pilots" ticked; Admin -> Squadrons; under Users the jump "Incoming" pressed: Users opens at
//      Incoming with the tick kept ("Filter · 1"), Incoming's one man (Basher, a WSO) hidden - "Nobody matches.":
//      c87-tick-d (as built).
//   2. The tick cleared ("Clear all"); "cinc" typed in Users' search; Admin -> Squadrons; then the "Users" entry itself
//      (not a jump) pressed: Users opens with "cinc" still typed, the list cut to Cinch, three jumps grey:
//      c87-entry-d (as built).
//   Same walker F's script did (f-s2.mjs, F63 / F67), retaken here at twice the size on the build of e5d20732a.
// node docs/mock/2026-12-05-msq-s2-u6c-show/k-87.mjs   (from raptor-port/)
import { open, done, closeAll, signIn, users, adminCat, press, pressHere, vis, sleep, say, fact, ring, unmark, shot, boxOf, rest, lit } from './k-lib.mjs'
const facts = {}
const s = await open('cards')
const filterBtn = async (label) => {
  await press(s, '#accFilter', 450)
  const b = s.page.locator('#accFilterPanel button').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') }).first()
  await press(s, b, 500)
  await s.page.keyboard.press('Escape'); await sleep(400)
}
const colAndList = () => s.page.evaluate(() => { const a = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); const l = document.querySelector('#page-admin [data-testid="acc-groups"]')?.closest('.adm-card, .adm-pane, section'); const ra = a.getBoundingClientRect(), rl = (l || a).getBoundingClientRect(); return { x: ra.left, y: 0, w: rl.right - ra.left + 10, h: innerHeight } })
try {
  await signIn(s, 'ad2'); await users(s); await sleep(600)
  await filterBtn('Pilots')
  facts.filter = await s.page.evaluate(() => document.querySelector('#accFilter')?.textContent.replace(/\s+/g, ' ').trim())
  await adminCat(s, 'Squadrons'); await sleep(500)
  await pressHere(s, '#page-admin .adm-jumps button.adm-jump[data-jump="incoming"]', 900); await rest(s); await sleep(700)
  facts.tick = { filter: await s.page.evaluate(() => document.querySelector('#accFilter')?.textContent.replace(/\s+/g, ' ').trim()), lit: await lit(s), find: await s.page.evaluate(() => document.querySelector('#accFind')?.value) }
  const c = await colAndList()
  const fb = await boxOf(s, '#accFilter'); if (fb) await ring(s, fb, 'The tick is kept: "Filter · 1"', 'below')
  const ih = await s.page.evaluate(() => { const h = document.getElementById('accInHead'); const g = h?.parentElement; const r = (g || h).getBoundingClientRect(); return { x: r.left, y: r.top, w: Math.min(r.width, 420), h: Math.min(r.height, 80) } })
  if (ih) await ring(s, ih, 'Incoming pressed: its one man hidden by the tick', 'below')
  await shot(s, 'c87-tick-d', c, 4); await unmark(s)
  /* v2 (the host's read, 5 Dec): choice B drawn - the state B would leave, made real by clearing the tick by hand
     ("Clear all") and bringing Incoming back into view by the page's scroll; labelled "drawn" */
  await press(s, '#accFilter', 450)
  const ca = s.page.locator('#accFilterPanel button').filter({ visible: true }).filter({ hasText: /Clear all/ }).first()
  if (await ca.count()) await press(s, ca, 500)
  await s.page.keyboard.press('Escape'); await sleep(300)
  await s.page.evaluate(() => { const h = document.getElementById('accInHead'); window.scrollBy(0, h.getBoundingClientRect().top - 330) }); await rest(s); await sleep(500)
  facts.b = { filter: await s.page.evaluate(() => document.querySelector('#accFilter')?.textContent.replace(/\s+/g, ' ').trim()), incoming: await s.page.evaluate(() => { const g = document.getElementById('accInHead')?.parentElement; return g ? g.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) : null }) }
  const fb2 = await boxOf(s, '#accFilter'); if (fb2) await ring(s, fb2, '"Filter": no number', 'below')
  const ig = await s.page.evaluate(() => { const h = document.getElementById('accInHead'); const g = h?.parentElement; const r = (g || h).getBoundingClientRect(); return { x: r.left, y: r.top, w: Math.min(r.width, 760), h: Math.min(r.height, 140) } })
  if (ig) await ring(s, ig, 'B (drawn): Incoming shows its one man, the tick gone', 'below')
  await shot(s, 'c87-b-d', c, 4); await unmark(s)
  /* type a search, go away, come back by the "Users" entry (the tick already cleared above) */
  await press(s, '#accFind', 200); await s.page.keyboard.type('cinc', { delay: 40 }); await sleep(600)
  await adminCat(s, 'Squadrons'); await sleep(500)
  await adminCat(s, 'Users'); await sleep(800)
  facts.entry = { find: await s.page.evaluate(() => document.querySelector('#accFind')?.value), lit: await lit(s) }
  const c2 = await colAndList()
  const sb = await boxOf(s, '#accFind'); if (sb) await ring(s, sb, 'Back by the "Users" entry: "cinc" still typed', 'below')
  await shot(s, 'c87-entry-d', { ...c2, h: Math.min(c2.h, 560) }, 4)
  facts.errs = s.errs
} finally { fact('c87', facts); await done(s); await closeAll() }
say(JSON.stringify(facts, null, 1))
