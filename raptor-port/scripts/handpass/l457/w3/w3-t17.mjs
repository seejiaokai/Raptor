// w3-t17 v1: A40 - the whole bell panel text (not just lines) for Merlin and Saber with a request waiting on 149
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, curPage, load, barSq } from './w3-h.mjs'
say('w3-t17 v1')
const s = await mk({ state: load() })
const panel = async () => J(await s.page.evaluate(() => { const b = document.querySelector('[data-testid="bell-list"]'); const p = b ? (b.closest('[role=dialog], .pop, .bellpanel') || b.parentElement) : null; return p ? p.innerText.replace(/\s+/g, ' ').slice(0, 700) : null }))
try {
  for (const [who, sq] of [['merlin', null], ['ad', '149']]) {
    await signIn(s, who, who === 'merlin' ? 'x' : undefined); if (sq) await pick(s, sq)
    await sleep(800)
    say(who, 'bell badge:', J(await s.page.evaluate(() => { const b = document.getElementById('notifyBell'); return b ? b.innerHTML.slice(0, 250) : null })))
    if (!(await s.page.locator('[data-testid="bell-list"]').count())) await s.page.locator('#notifyBell').click()
    await sleep(900); say(who, 'panel:', await panel()); await shot(s, 't17-' + who)
    await s.page.keyboard.press('Escape'); await sleep(300)
    await signOut(s)
  }
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't17-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
