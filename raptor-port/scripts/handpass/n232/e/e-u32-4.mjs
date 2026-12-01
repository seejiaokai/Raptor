// e-u32-4 - what the posting sheet shows once Kestrel (149's last admin) presses Post out with Delete and then the card's
// Delete: pictures of the card and of the sheet after it, and his row on Admin -> Users after. Walker E, U5.
// node scripts/handpass/n232/e/e-u32-4.mjs
import { world, signIn, users, go, tap, sleep, say, row, dump, close, closeAll, noteNow } from './e-lib.mjs'
import { st, panelPic, vis, TT, pickDate, TODAY } from './e-more.mjs'
say('e-u32-4 v1')
const IMG = 'docs/img/handpass/2026-12-02-msq-s2-u5/e/'
const w = await world({ phone: false, state: st('world') })
const p = w.page
try {
  await signIn(w, 'ad9'); await go(w, 'leavewar'); await sleep(1500)
  await tap(w, TT(`cell-kes9-${TODAY}`), 800); await tap(w, TT('bid-more'), 500); await tap(w, TT('bid-postout'), 700)
  if ((await vis(w, TT('po-overseas')).first().getAttribute('aria-pressed')) === 'true') await tap(w, TT('po-overseas'), 400)
  await tap(w, TT('po-delete'), 400); await pickDate(w, TT('po-date'), '2026-12-20')
  await tap(w, TT('po-confirm'), 900)
  const card = (await p.locator('[role="dialog"], .askcard, .ask-card').filter({ visible: true }).last().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await p.screenshot({ path: IMG + 'U32-4b-card.png' })
  if (await vis(w, TT('po-delete-go')).count()) await tap(w, TT('po-delete-go'), 1200)
  const after = { note: await noteNow(w), err: (await p.locator('[data-testid="po-err"], [data-testid="po-blocked"], .po-warn').filter({ visible: true }).allInnerTexts().catch(() => [])), sheetOpen: !!(await vis(w, TT('po-confirm')).count()) }
  await p.screenshot({ path: IMG + 'U32-4b-after-delete-press.png' })
  if (await vis(w, '[data-testid="bid-cancel"]').count()) { await p.keyboard.press('Escape'); await sleep(400) }
  await users(w)
  const k = await p.evaluate(() => { const r = document.querySelector('#page-admin .acc-row[data-person="kes9"]'); return { where: r ? (r.closest('#accOutList') ? 'outgoing' : 'people') : 'gone', text: r?.textContent.replace(/\s+/g, ' ').trim() } })
  const pic = await panelPic(w, 'U32-4b-users')
  row('U32-4b', 'RECORD', { card, after, kestrel: k }, ['U32-4b-card.png', 'U32-4b-after-delete-press.png', pic])
} finally { dump('res-u32-4.json'); await close(w); await closeAll() }
