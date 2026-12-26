// w1-b2 v1: A26 set-up: Saber gives Ace (142) a member sign-in ace1; Hunter turns on "Members may file duties for others"
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, users, rowTap, pick, map, compact, barSq } from './w1-lib.mjs'
import { saveWorld, openRowCtl, press1, cancelRow, ctl, toastAll } from './w1-util.mjs'
say('w1-b2 v1')
const s = await mk({ state: W('w1') })
try {
  await signIn(s, 'saber'); await users(s); await sleep(500)
  const g = await openRowCtl(s, 'Ace'); say('ace row', J(g))
  await s.page.fill('#accGiveName', 'ace1'); await s.page.selectOption('#accGiveRole', 'main')
  say('give', J(await press1(s, 'accGive'))); await cancelRow(s)
  await signOut(s)
  await signIn(s, 'hunter'); await go(s, 'inputs'); await sleep(1200)
  say('btns', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-inputs button, #page-inputs [title]')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + '|' + b.textContent.trim().slice(0, 20) + '|' + (b.getAttribute('aria-label') || b.title || '')).slice(0, 30))))
  await shot(s, 'b2-hunter-inputs')
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b2-error').catch(() => {}) } finally { await done(s); await closeAll() }
