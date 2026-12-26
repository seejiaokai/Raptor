// w1-b1 v2: A26 set-up: Saber on 142's Users: list; give a 142 man without sign-in a member sign-in
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, go, hit, waitNote, W, users, rowTap, pick, map, compact, barSq } from './w1-lib.mjs'
import { saveWorld, openRowCtl, press1, cancelRow, ctl } from './w1-util.mjs'
say('w1-b1 v2')
const s = await mk({ state: W('w1') })
try {
  await signIn(s, 'saber'); await users(s); await sleep(500)
  say('bar', await barSq(s)); say('map', compact(await map(s)))
  await pick(s, 142); await sleep(500); say('bar', await barSq(s)); say('map142', compact(await map(s)))
  await shot(s, 'b1-users142')
  const g = await openRowCtl(s, 'Ranger'); say('ranger row', J(g))
  say('roleopts', J(await s.page.evaluate(() => { const r = document.querySelector('#accEdRole, #accGiveRole'); return r ? [r.tagName, r.className, [...(r.options || [])].map(o => o.value)] : null })))
  await cancelRow(s)
  await signOut(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'b1-error').catch(() => {}) } finally { await done(s); await closeAll() }
