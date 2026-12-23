// w3-t16 v1: A40 - redo: the waiting-request line on Merlin's, Hunter's and Saber's bells (bell opened once, read twice)
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, bellOpen, bellClose, map, compact } from './w3-h.mjs'
say('w3-t16 v1')
const s = await mk({ state: load() })
const chips = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? ' on' : ' off'))))
const lines = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(l => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 130))))
async function look(tag) { await sleep(800); await bellOpen(s); await sleep(700); say(tag, 'open', await s.page.locator('[data-testid="bell-list"]').count(), 'chips', await chips(), 'lines', await lines()); await shot(s, 't16-' + tag) }
try {
  for (const who of ['merlin', 'ad2', 'ad']) {
    await signIn(s, who, who === 'merlin' ? 'x' : undefined)
    if (who === 'ad2' || who === 'ad') { await pick(s, '149') }
    await look(who + '-149')
    await bellClose(s)
    await users(s); await sleep(800); say(who, 'Users 149:', compact(await map(s)))
    await signOut(s)
  }
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't16-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
