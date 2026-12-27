// w3-t3 v1: A40 world - Saber gives Hunter Plan of 149; Hunter on the Tracker: chart edit, then picks 149 with unsaved work
import { copyFileSync } from 'node:fs'
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, STATE, setLines, bell, bellOpen, bellClose, barSq, badge, offered } from './w3-h.mjs'
say('w3-t3 v1')
copyFileSync(STATE, STATE.replace('w3-state', 'a30-final-state'))
const s = await mk({ state: load() })
try {
  await signIn(s, 'ad'); await users(s); await sleep(800)
  await setLines(s, 'Hunter', { 149: 'plan' })
  await shot(s, 't3-01-hunter-plan-given')
  await as(s, 'ad2')
  say('Hunter picker:', J(await (async () => { await go(s, 'tracker'); return null })()), 'bar', await barSq(s), 'badge', await badge(s))
  await sleep(1500); await shot(s, 't3-02-hunter-tracker')
  say('header buttons:', J(await s.page.evaluate(() => [...document.querySelectorAll('.topbar button, #page-tracker button, header button')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().top < 140).map(e => e.id + '|' + (e.title || e.textContent).trim().slice(0, 30)))))
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't3-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
