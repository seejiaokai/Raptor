// w1-f1 v1: A22 Osprey reads the Original version of Mon 13 Jul after AL1 (the old version stays intact)
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, W } from './w1-lib.mjs'
say('w1-f1 v1')
const s = await mk({ state: W('w1') })
try {
  await signIn(s, 'osprey'); await go(s, 'viewsched'); await sleep(1500)
  const sel = vis(s, '#vWeek .day select').first()
  say('options', J(await sel.evaluate(e => [...e.options].map(o => o.value + '=' + o.textContent.trim()))))
  const opts = await sel.evaluate(e => [...e.options].map(o => o.value))
  const orig = opts.find(v => /orig|0/i.test(v)) ?? opts[opts.length - 1]
  await sel.selectOption(orig); await sleep(900); await shot(s, 'f1-orig')
  say('orig day', await s.page.evaluate(() => document.querySelector('#vWeek .day')?.innerText.replace(/\s+/g, ' ').slice(0, 700)))
  await signOut(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'f1-error').catch(() => {}) } finally { await done(s); await closeAll() }
