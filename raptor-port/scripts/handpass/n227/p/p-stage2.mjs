// p-stage2 - walker P: world H for S11 (Hunter's bell carries 149's admin lines): p-world's base + Saber gives Kestrel Plan
// of 142 (line K, on Hunter's bell) + Saber posts Osprey out from 149's Leave War today, SANS (line O). Presses only.
// (In A.json Hunter's Plan of 149 was ended and given again AFTER the postings, and his bell no longer carried line O.)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, rowSel, lineBtn, close, closeAll, TMP, noteNow, go } from './p-lib.mjs'
import { W } from './p-more.mjs'
say('p-stage2 v1')
const TT = id => `[data-testid="${id}"]`
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' })
const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bell-line-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)))
async function openBell(w) { if (!(await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())) await tap(w, '.bellbtn', 700) }
const w = await world({ phone: false, state: W('world') })
try {
  await signIn(w, 'ad'); await pick(w, 149); await users(w)
  await tap(w, rowSel('kes9'), 700); await tap(w, lineBtn(142, 'plan'), 300); await tap(w, '#accEdSave', 1000); FACT('kes.plan142', await noteNow(w))
  await go(w, 'leavewar'); await sleep(1500)
  if (await w.page.locator(TT('lw-tab-grid')).filter({ visible: true }).count()) await tap(w, TT('lw-tab-grid'), 800)
  await tap(w, TT(`cell-osp9-${today}`), 700)
  if (await w.page.locator(TT('bid-more')).filter({ visible: true }).count()) await tap(w, TT('bid-more'), 400)
  await tap(w, TT('bid-postout'), 600); await tap(w, TT('po-sans'), 400)
  FACT('po.line', await w.page.locator(TT('po-line')).first().innerText().catch(() => ''))
  await tap(w, TT('po-confirm'), 1500)
  await signOut(w)
  for (const u of ['ad2', 'ad9']) { await signIn(w, u); await openBell(w); FACT(u + '.bell', await bellLines(w)); await tap(w, '.bellbtn', 400); await signOut(w) }
  writeFileSync(resolve(TMP, 'H.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved H.json errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
