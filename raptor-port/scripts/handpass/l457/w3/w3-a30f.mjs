// w3-a30f v1: A30 phase F - a future Delete posting, its date brought to today, the first question cancelled; Osprey's Undo post out
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, lw, openPost, closeSheet, rowsText, bell, map, compact, bellOpen, bellClose } from './w3-h.mjs'
say('w3-a30f v1')
const s = await mk({ state: load() })
const sh = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="postout"], [data-testid^="po-"], [data-testid*="del"]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.testid + '|' + b.textContent.trim().slice(0, 130))))
const gan = async () => J((await rowsText(s, '#page-admin .acc-row[data-person]')).filter(t => /^Gannet/.test(t)))
try {
  await signIn(s, 'ad'); await pick(s, '149'); await lw(s)
  say('open:', await openPost(s, 'gan9', '2026-12-24'))
  await hit(s, '[data-testid="po-delete"]', 600)
  await shot(s, 'a30-50-gannet-delete-chosen')
  say('sheet (Delete chosen):', await sh())
  await hit(s, '[data-testid="po-confirm"]', 900)
  say('after 1st Post out press:', await sh(), 'note', await noteNow(s))
  await shot(s, 'a30-51-gannet-delete-q1')
  // if a question stands, press the Delete of it
  const q = s.page.locator('[data-testid*="del"]:visible').filter({ hasText: /^Delete/ })
  say('question buttons', await q.count())
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 'a30f-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
