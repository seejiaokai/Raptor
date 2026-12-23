// w1-a5 v1: A22 Kestrel reads the late input on published Mon 13 Jul: pending, sign-offs, bell; Osprey/other member read the issued day
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, bellLines } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-a5 v1')
const s = await mk({ state: W('w1') })
const day0 = () => s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); const so = d.querySelector('.signoff'); const sel = k => { const e = d.querySelector(`select[data-sign="${k}"]`); return e ? e.value : null }; return { state: so?.querySelector('.so-state')?.textContent.trim(), head: d.innerText.replace(/\s+/g, ' ').slice(0, 90), signs: ['cur', 'sked', 'plan', 'appr'].map(sel), btns: [...d.querySelectorAll('.dbeak')].map(b => b.textContent.trim() + (b.disabled ? '(DIS)' : '') + '|' + (b.title || '')), unav: [...d.querySelectorAll('*')].filter(e => /UNAVAILABLE/i.test(e.textContent) && e.children.length < 3).slice(0, 2).map(e => e.parentElement.innerText.replace(/\s+/g, ' ').slice(0, 200)) } })
try {
  await signIn(s, 'kestrel'); say('bell', J(await bellLines(s))); await shot(s, 'a5-k-bell')
  await s.page.keyboard.press('Escape')
  await go(s, 'editsched'); await sleep(1500); say('k-edit-day0', J(await day0())); await shot(s, 'a5-k-edit')
  say('alpanel', J(await s.page.evaluate(() => document.querySelector('#alPanel')?.innerText.replace(/\s+/g, ' ').slice(0, 400))))
  await go(s, 'viewsched'); await sleep(1200); await shot(s, 'a5-k-view')
  say('k-view', await s.page.evaluate(() => document.querySelector('#vWeek')?.innerText.replace(/\s+/g, ' ').slice(0, 900)))
  await go(s, 'inputs'); await sleep(1000)
  await signOut(s)
  await signIn(s, 'osprey'); say('o-bell', J(await bellLines(s))); await s.page.keyboard.press('Escape')
  await go(s, 'viewsched'); await sleep(1200); await shot(s, 'a5-o-view')
  say('o-view', await s.page.evaluate(() => document.querySelector('#vWeek')?.innerText.replace(/\s+/g, ' ').slice(0, 900)))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a5-error').catch(() => {}) } finally { await done(s); await closeAll() }
