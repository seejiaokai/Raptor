// k-89 v1 - card 89 (a question card - "Delete Cobra?" - stays up when the sheet beside it is tapped; should that tap
// close it? the backlog's [ASKCARD-TAP-OUTSIDE], walker D's D-card). World `cards`, the day as it is. His PC.
//   Hunter (142's admin, ad2) on the Leave War: Cobra's day today -> ⋯ -> Post out, Delete picked, the date 20 Jan 27,
//   Post out pressed: "Delete Cobra?" hangs from the button. A click on a blank part of the sheet, off the card (walker
//   D's spot: the sheet's lower right) - the card stays: c89-today-d (as built). Then the card's own Cancel pressed - the
//   card gone, Delete still picked, nothing deleted - standing in for what choice A's tap would leave: c89-a-d.
//   Both cut to the sheet. Nothing written into the app.
// node docs/mock/2026-12-05-msq-s2-u6c-show/k-89.mjs   (from raptor-port/)
import { open, done, closeAll, signIn, go, press, vis, sleep, say, fact, ring, unmark, shot, boxOf, pickDate, noteNow, sgToday } from './k-lib.mjs'
const TODAY = sgToday()
const TT = id => `[data-testid="${id}"]`
const facts = { today: TODAY }
const s = await open('cards')
const state = () => s.page.evaluate(() => ({
  lit: [...document.querySelectorAll('[data-testid^="po-"][aria-pressed="true"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid),
  card: [...document.querySelectorAll('[data-testid="po-delete-ask"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()),
  sheet: !!document.querySelector('[data-testid="bid-picker"]'), line: document.querySelector('[data-testid="po-line"]')?.textContent.replace(/\s+/g, ' ').trim() ?? null }))
try {
  await signIn(s, 'ad2')
  await go(s, 'leavewar'); await sleep(1200)
  if (await vis(s, TT('lw-tab-grid')).count()) await press(s, TT('lw-tab-grid'), 800)
  const pid = await s.page.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, 'Cobra')
  await press(s, TT(`cell-${pid}-${TODAY}`), 800)
  await press(s, TT('bid-more'), 500); await press(s, TT('bid-postout'), 700)
  await press(s, TT('po-delete'), 400)
  await pickDate(s, TT('po-date'), '2027-01-20')
  await press(s, TT('po-confirm'), 700)
  facts.armed = await state()
  const sb = await boxOf(s, TT('bid-picker'))
  const x = sb.x + sb.w - 60, y = sb.y + sb.h - 30
  facts.spot = { x, y, under: await s.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.dataset?.testid || '') + '<' + e.tagName + '.' + String(e.className).slice(0, 40) + '>' : null }, [x, y]) }
  await s.page.mouse.click(x, y); await sleep(700)
  facts.afterTap = await state()
  const clip = { x: sb.x, y: sb.y, w: sb.w, h: sb.h }
  await ring(s, { x: x - 9, y: y - 9, w: 18, h: 18 }, 'Clicked here, off the card', 'above')
  const cb = await boxOf(s, TT('po-delete-ask'))
  if (cb) await ring(s, cb, 'As built: the card stays up', 'right')
  await shot(s, 'c89-today-d', { x: clip.x, y: clip.y - 30, w: clip.w + 230, h: clip.h + 30 }, 8)
  await unmark(s)
  /* the card's own Cancel */
  const cancel = s.page.locator(`${TT('po-delete-ask')} button`).filter({ hasText: /^\s*Cancel\s*$/ }).first()
  await press(s, cancel, 700)
  facts.afterCancel = { ...(await state()), note: await noteNow(s) }
  await ring(s, { x: x - 9, y: y - 9, w: 18, h: 18 }, 'A (drawn): a click here would close the card', 'above')
  const lb = await boxOf(s, TT('po-delete'))
  if (lb) await ring(s, lb, 'Delete stays picked; nobody deleted', 'below')
  await shot(s, 'c89-a-d', { x: clip.x, y: clip.y - 30, w: clip.w + 230, h: clip.h + 30 }, 8)
  facts.errs = s.errs
} finally { fact('c89', facts); await done(s); await closeAll() }
say(JSON.stringify(facts, null, 1))
