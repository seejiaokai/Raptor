// g1-l v1: Hunter on 149's Leave War: settings, Events and holidays; try to add a public holiday on published Mon 13 Jul
import { mk, done, closeAll, signIn, signOut, vis, sleep, say, J, shot, pick, go, hit, W, row, waitNote } from './g1-lib.mjs'
say('g1-l v1')
const s = await mk({ state: W('g1') })
const obs = (id, what) => row(id, 'OBS', what, [])
const ids = () => s.page.evaluate(() => [...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid).slice(0, 120))
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'leavewar'); await sleep(2000); await shot(s, 'l-lw')
  obs('lw.ids', J(await ids()))
  const g = vis(s, 'button[title^="Settings"]').first(); obs('lw.gear', J({ n: await g.count() }))
  if (await g.count()) { await hit(s, g, 900); await shot(s, 'l-settings'); obs('lw.settings', J({ txt: await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, [data-testid*=settings]')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 700)).join(' || ')), ids: await ids() })) }
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'l-error').catch(() => {}) } finally { await done(s); await closeAll() }
