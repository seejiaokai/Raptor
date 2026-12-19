// w1-a1 v1: A22 set-up: Kestrel publishes 149's Mon 13 Jul (sign four, Publish day); save world w1
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, row } from './w1-lib.mjs'
import { saveWorld, toastAll } from './w1-util.mjs'
say('w1-a1 v1')
const s = await mk()
const day0 = () => s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); const so = d.querySelector('.signoff'); return { state: so?.querySelector('.so-state')?.textContent.trim(), head: d.innerText.replace(/\s+/g, ' ').slice(0, 60), btns: [...d.querySelectorAll('.dbeak')].map(b => b.textContent.trim() + (b.disabled ? '(DIS)' : '')) } })
const sign = async (k, v) => { await s.page.selectOption(`#eWeek .day [data-sign="${k}"][data-signday="0"]`, v); await sleep(500) }
try {
  await signIn(s, 'kestrel'); await go(s, 'editsched'); await sleep(1500)
  say('before', J(await day0())); await shot(s, 'a1-before')
  await sign('cur', 'con9'); await sign('sked', 'kes9'); await sign('plan', 'kes9'); await sign('appr', 'kes9')
  say('signed', J(await day0())); await shot(s, 'a1-signed')
  const pb = vis(s, '#eWeek .day [data-beak="0"]').first()
  say('pub dis', await pb.isDisabled())
  await hit(s, pb, 1500); say('note', await waitNote(s, 2500)); say('after', J(await day0())); await shot(s, 'a1-published')
  await go(s, 'viewsched'); await sleep(1200); await shot(s, 'a1-view-149')
  say('view', await s.page.evaluate(() => document.querySelector('#vWeek')?.innerText.replace(/\s+/g, ' ').slice(0, 400)))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'a1-error').catch(() => {}) } finally { await done(s); await closeAll() }
