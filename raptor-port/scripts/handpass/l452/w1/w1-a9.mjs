// w1-a9 v1: A22 Kestrel signs and publishes AL1 on Mon 13 Jul; Osprey reads issued AL1 and ORIG
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W } from './w1-lib.mjs'
import { saveWorld } from './w1-util.mjs'
say('w1-a9 v1')
const s = await mk({ state: W('w1') })
const sign = async (k, v) => { await s.page.selectOption(`#eWeek .day [data-sign="${k}"][data-signday="0"]`, v); await sleep(500) }
const mon = () => s.page.evaluate(() => { const d = document.querySelector('#vWeek .day'); return d ? d.innerText.replace(/\s+/g, ' ').slice(0, 700) : null })
try {
  await signIn(s, 'kestrel'); await go(s, 'editsched'); await sleep(1500)
  await sign('cur', 'con9'); await sign('sked', 'kes9'); await sign('plan', 'kes9'); await sign('appr', 'kes9')
  await shot(s, 'a9-signed')
  const pb = vis(s, '#eWeek .day .dbeak').filter({ hasText: /Publish/ }).first(); say('pub text', await pb.textContent(), 'dis', await pb.isDisabled())
  await hit(s, pb, 1500); say('note', await waitNote(s, 2500)); await shot(s, 'a9-published')
  say('alpanel', J(await s.page.evaluate(() => document.querySelector('#alPanel')?.innerText.replace(/\s+/g, ' ').slice(0, 400))))
  await go(s, 'viewsched'); await sleep(1200); await shot(s, 'a9-k-view'); say('k-view', await mon())
  say('verbtns', J(await s.page.evaluate(() => [...document.querySelectorAll('#vWeek .day:first-child button, #vWeek .day:first-child [role=tab], #vWeek .day:first-child .vtab')].map(b => b.textContent.trim().slice(0, 20)))))
  await signOut(s)
  await signIn(s, 'osprey'); await go(s, 'viewsched'); await sleep(1200); await shot(s, 'a9-o-view'); say('o-view', await mon())
  say('o-bell', J(await s.page.evaluate(() => document.querySelector('#notifyBell')?.className)))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a9-error').catch(() => {}) } finally { await done(s); await closeAll() }
