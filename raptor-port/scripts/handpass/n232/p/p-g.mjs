// p-g - walker P (chat 232, U5): U35 step 5 again with nothing open on Hunter's page - Saber gives Mako Plan of 149,
// Hunter (142 picked) taps that line on his bell. node scripts/handpass/n232/p/p-g.mjs (from raptor-port/)
import { fresh, as, sqFold, rowInFold, L, shot, tap, sleep, say, FACT, lineBtn, close, bellLines, bellTap, noteNow, groups } from './p-walk.mjs'
import { closeAll } from './p-lib.mjs'
say('p-g v1')
const OPEN = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) !== 'true') await tap(w, sel, 600) }
const w = await fresh('world', 'ad', 149)
try {
  const f150 = await sqFold(w, 150); await OPEN(w, f150)
  const mk = await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].find(r => /^Mako/.test(r.textContent.trim()))?.dataset.person)
  await tap(w, await rowInFold(w, mk, 150), 700); await tap(w, lineBtn(149, 'plan'), 400); await tap(w, '#accEdSave', 1000)
  FACT('U35.5b.saved', await noteNow(w))
  await as(w, 'ad2', 142)
  FACT('U35.5b.bell', await bellLines(w)); await tap(w, '#notifyBell', 500)
  const t = await bellTap(w, /Mako/, 'U35-5b-hunter-taps-mako-nothing-open')
  FACT('U35.5b.line', t)
  FACT('U35.5b.landed', { page: await w.page.evaluate(() => window.CURPAGE), bar: await w.page.evaluate(() => document.querySelector('.topbar .mark')?.textContent.replace(/\s+/g, ' ').trim()), note: await noteNow(w), g: await groups(w), ring: await w.page.evaluate(() => { const r = [...document.querySelectorAll('#admUsers .acc-ring')].find(e => e.getBoundingClientRect().height > 1); if (!r) return null; const b = r.getBoundingClientRect(); return { pid: r.dataset.person, in: r.closest('[id^="acc"]')?.id, top: Math.round(b.top), bottom: Math.round(b.bottom), vh: innerHeight, words: r.textContent.replace(/\s+/g, ' ').trim() } }) })
  await L(w, 'U35.5b.L')
  say('  errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
