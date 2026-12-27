// e-01 v1 - walker E, E1 (F40, A15, S1) and the world for the rest: in `cards`, Kestrel posts Harrier out of 149 on
// 16 Jul 27 by the Leave War's one-day sheet, the chip left as it opens; 149's own page read; Hunter's 142 page with
// "▸ 149" opened; Saber on Admin → Squadrons; the world saved (read, never written) as .tmp/n244-e/worlds/harrier.json.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, adminCat, sleep, say, shot, postOut, sgToday, openFold, foldRead, ownRead, heads, lit, boxOf, ring, unmark, rest, TMP, vis, press } from './e-lib.mjs'
say('e-01 v1')
const TODAY = sgToday(); say('today', TODAY)
const facts = {}
const s = await open('cards')
try {
  await signIn(s, 'ad9')
  await users(s); facts.own149before = await ownRead(s); facts.heads149before = await heads(s)
  facts.post = await postOut(s, 'Harrier', null, '2027-07-16', TODAY, 'E1-1-harrier-sheet')
  await users(s); await sleep(800)
  facts.own149 = await ownRead(s); facts.heads149 = await heads(s); facts.lit149 = await lit(s)
  const og = await boxOf(s, '#accOutgoing')
  if (og) { await s.page.evaluate(() => document.getElementById('accOutgoing').scrollIntoView({ block: 'center' })); await rest(s); const b = await boxOf(s, '#accOutgoing'); const ib = await boxOf(s, '#accIncoming'); await shot(s, 'E1-2-own149-outgoing-incoming', { x: b.x, y: b.y - 6, w: b.w, h: (ib ? ib.y + ib.h : b.y + b.h) - b.y + 12 }) }
  await signOut(s)
  const st = await s.ctx.storageState(); writeFileSync(resolve(TMP, 'worlds/harrier.json'), JSON.stringify(st)); say('  world saved: harrier.json')
  await signIn(s, 'ad2'); await users(s); await sleep(800)
  facts.heads142 = await heads(s); facts.lit142 = await lit(s)
  const u = await openFold(s, 149)
  facts.fold149 = await foldRead(s, u); facts.lit142open = await lit(s)
  await s.page.evaluate(u => document.querySelector(`#page-admin [data-fold="${u}"]`).scrollIntoView({ block: 'start' }), u); await sleep(300)
  await s.page.evaluate(() => window.scrollBy(0, -140)); await rest(s)
  const fb = await s.page.evaluate(u => { const b = document.querySelector(`#page-admin [data-fold="${u}"]`).closest('.od-arch').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height } }, u)
  await shot(s, 'E1-3-fold149-hunter-142', { x: fb.x - 10, y: fb.y - 10, w: fb.w + 20, h: Math.min(fb.h + 20, 700) })
  await signOut(s)
  await signIn(s, 'ad'); await adminCat(s, 'Squadrons'); await sleep(800)
  facts.squadrons = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /^\d{3} · \d+ (people|person)$/.test(e.textContent.trim()) && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()))
  facts.squadronsText = (await s.page.locator('#page-admin').innerText()).split('\n').filter(x => /\b(142|149|150)\b/.test(x)).slice(0, 12)
  await shot(s, 'E1-4-squadrons-saber')
  facts.errs = s.errs
} finally { await done(s); await closeAll() }
writeFileSync(resolve(TMP, 'e-01.json'), JSON.stringify(facts, null, 1))
say(JSON.stringify(facts, null, 1))
