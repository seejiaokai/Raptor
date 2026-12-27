// w1-x1 v1: explore Kestrel's Edit Schedule on 149 and Osprey's Inputs
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, pick, waitNote, curPage, topShot } from './w1-lib.mjs'
import { topPages } from './w1-util.mjs'
say('w1-x1 v1')
const s = await mk()
try {
  await signIn(s, 'kestrel'); say('pages', J(await topPages(s)))
  await go(s, 'editsched'); await sleep(1500); await shot(s, 'x1-edit')
  say('day0', await s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 500) : 'none' }))
  say('selects', J(await s.page.evaluate(() => [...document.querySelectorAll('#eWeek .day select[data-sign]')].slice(0, 4).map(e => e.dataset.sign + ':' + [...e.options].map(o => o.value + '=' + o.textContent.trim()).join(',')))))
  await signOut(s); await signIn(s, 'osprey'); say('pages', J(await topPages(s)))
  await go(s, 'inputs'); await sleep(1200); await shot(s, 'x1-inputs')
  say('inputs', await s.page.evaluate(() => document.querySelector('#page-inputs')?.innerText.replace(/\s+/g, ' ').slice(0, 800)))
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'x1-error').catch(() => {}) } finally { await done(s); await closeAll() }
