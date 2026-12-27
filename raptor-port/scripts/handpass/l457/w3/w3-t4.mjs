// w3-t4 v1: A40 - Hunter: Edit the syllabus (chart layout), then pick 149 with unsaved chart work
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, offered, openPicker } from './w3-h.mjs'
say('w3-t4 v1')
const s = await mk({ state: load() })
const modals = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('.modal, #pop, [role=dialog]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 300))))
try {
  await signIn(s, 'ad2'); await go(s, 'tracker'); await sleep(1800)
  await hit(s, '#sylMenuBtn', 700); await shot(s, 't4-01-syl-menu')
  say('menu items:', J(await s.page.evaluate(() => [...document.querySelectorAll('[role=menuitem], .menu button, .dropdown button, button')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().top > 80 && e.getBoundingClientRect().top < 500 && e.getBoundingClientRect().left < 700).map(e => e.id + '|' + e.textContent.trim().slice(0, 40)).slice(0, 20))))
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't4-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
