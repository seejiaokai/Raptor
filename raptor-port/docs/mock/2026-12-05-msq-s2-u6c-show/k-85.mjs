// k-85 v2 (v2: c85-a-d carries the today picture's place label too) - card 85 (where another squadron's leaving men are going, shown to an admin with no right there - the walk's
// S1 and the security read's SEC-1). World `cards`, the day as it is (the test browser's clock = now).
//   Set-up by presses: Hunter (142's admin, ad2) posts two 142 men out on the Leave War's one-day sheet - Ranger with
//   SANS on 20 Jan 27, Piston with Delete on 1 Feb 27 (Post out, then the card's own Delete). Cinch (142) already leaves
//   on 4 Jan with Overseas Sqn in the demo data.
//   Read as Mako (150's only admin, no right of any kind in 142): his Users, "142" at the foot opened, its Outgoing part
//   brought under the search row - picture c85-today-d (as built, the tags ringed). Then choice A drawn OVER the running
//   page by script (each tag's words cut at " · ", nothing written into the app): c85-a-d.
// node docs/mock/2026-12-05-msq-s2-u6c-show/k-85.mjs   (from raptor-port/)
import { open, done, closeAll, signIn, signOut, users, press, vis, sleep, say, fact, ring, unmark, shot, boxOf, postOut, pickDate, noteNow, go, foldUnit, rest, sgToday } from './k-lib.mjs'
const TODAY = sgToday()
const TT = id => `[data-testid="${id}"]`
const facts = { today: TODAY }
const s = await open('cards')
try {
  await signIn(s, 'ad2')
  facts.ranger = await postOut(s, 'Ranger', 'sans', '2027-01-20', TODAY)
  /* Piston with Delete: the sheet's Post out raises "Delete Piston?", whose own Delete is pressed */
  {
    const P = s.page
    await go(s, 'leavewar'); await sleep(1200)
    const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, 'Piston')
    await press(s, TT(`cell-${pid}-${TODAY}`), 800)
    await press(s, TT('bid-more'), 500); await press(s, TT('bid-postout'), 700)
    await press(s, TT('po-delete'), 400)
    await pickDate(s, TT('po-date'), '2027-02-01')
    await press(s, TT('po-confirm'), 700)
    facts.zenithAsk = await P.evaluate(() => [...document.querySelectorAll('[data-testid="po-delete-ask"]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()))
    if (await vis(s, TT('po-delete-go')).count()) await press(s, TT('po-delete-go'), 900)
    facts.zenithNote = await noteNow(s)
    say('  zenith', JSON.stringify(facts))
  }
  await signOut(s)
  await signIn(s, 'mako')
  await users(s); await sleep(800)
  const u = await foldUnit(s, 142)
  await press(s, `#page-admin [data-fold="${u}"]`, 900)
  /* the fold's Outgoing part brought up under the pinned search row, by the page's own scroll */
  const part = `#page-admin [data-fold="${u}"] ~ * [data-testid="acc-fold-outgoing"], #page-admin [data-testid="acc-fold-outgoing"]`
  await s.page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].filter(n => n.getBoundingClientRect().height > 1).pop(); window.scrollBy(0, e.getBoundingClientRect().top - 150) }, part)
  await rest(s); await sleep(400)
  const read = () => s.page.evaluate(sel => {
    const e = [...document.querySelectorAll(sel)].filter(n => n.getBoundingClientRect().height > 1).pop(); const r = e.getBoundingClientRect()
    const tags = [...e.querySelectorAll('[data-testid^="po-tag-"], .od-po')].filter(x => x.getBoundingClientRect().width > 1)
    return { box: { x: r.left, y: r.top, w: r.width, h: r.height }, head: e.firstElementChild?.textContent.replace(/\s+/g, ' ').trim(),
      rows: [...e.querySelectorAll('.acc-row[data-person]')].map(x => x.textContent.replace(/\s+/g, ' ').trim()),
      tags: tags.map(x => { const q = x.getBoundingClientRect(); return { t: x.textContent.replace(/\s+/g, ' ').trim(), x: q.left, y: q.top, w: q.width, h: q.height } }),
      badge: document.querySelector('#roleBadge, .role-badge')?.textContent.replace(/\s+/g, ' ').trim() ?? null, sqn: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim() ?? null }
  }, part)
  const r0 = await read(); facts.asBuilt = r0; say('  as built', JSON.stringify(r0))
  const clip = { x: r0.box.x - 8, y: 0, w: Math.max(r0.box.w + 16, 1515 - r0.box.x), h: r0.box.y + r0.box.h + 6 }
  const tb = r0.tags.reduce((a, t) => ({ x: Math.min(a.x, t.x), y: Math.min(a.y, t.y), r: Math.max(a.r, t.x + t.w), b: Math.max(a.b, t.y + t.h) }), { x: 1e9, y: 1e9, r: 0, b: 0 })
  await ring(s, { x: tb.x, y: tb.y, w: tb.r - tb.x, h: tb.b - tb.y }, 'Where each man is going - shown to Mako, who has no right in 142', 'right')
  await ring(s, { x: r0.box.x, y: r0.box.y, w: 260, h: 26 }, "Inside 142's list, at the foot of 150's Users", 'right')
  await shot(s, 'c85-today-d', clip, 4)
  await unmark(s)
  /* choice A drawn: each tag's words cut at " · " - the date only */
  facts.drawnA = await s.page.evaluate(sel => {
    const e = [...document.querySelectorAll(sel)].filter(n => n.getBoundingClientRect().height > 1).pop()
    return [...e.querySelectorAll('[data-testid^="po-tag-"], .od-po')].filter(x => x.getBoundingClientRect().width > 1).map(x => { x.textContent = x.textContent.split(' · ')[0]; return x.textContent })
  }, part)
  const r1 = await read(); facts.drawn = r1.tags.map(t => t.t)
  const tb1 = r1.tags.reduce((a, t) => ({ x: Math.min(a.x, t.x), y: Math.min(a.y, t.y), r: Math.max(a.r, t.x + t.w), b: Math.max(a.b, t.y + t.h) }), { x: 1e9, y: 1e9, r: 0, b: 0 })
  await ring(s, { x: tb1.x, y: tb1.y, w: tb1.r - tb1.x, h: tb1.b - tb1.y }, 'A (drawn): the date only', 'right')
  /* v2 (the host's read, 5 Dec): the same place label as the today picture */
  await ring(s, { x: r1.box.x, y: r1.box.y, w: 260, h: 26 }, "Inside 142's list, at the foot of 150's Users", 'right')
  await shot(s, 'c85-a-d', clip, 4)
  facts.errs = s.errs
} finally { fact('c85', facts); await done(s); await closeAll() }
say(JSON.stringify(facts, null, 1))
