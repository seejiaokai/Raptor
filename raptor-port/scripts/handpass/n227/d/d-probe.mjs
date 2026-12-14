// d-probe v1 (chat 227, walker D) - read-only first look on world.json: Kestrel's bell, the Filter's ticks, each 149 man's
// row words (seat, CAT, role), then the Leave War's route to Osprey's cell for today (pictured, nothing pressed past the
// sheet's opening). node scripts/handpass/n227/d/d-probe.mjs   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, users, go, hit, vis, sleep, say, J, map, compact, filterOpen, filterClose, bellLines, shot, TMP } from './d-lib.mjs'
say('d-probe v1 (n227)')
const s = await mk({ state: JSON.parse(readFileSync(resolve(TMP, process.env.W || 'world.json'), 'utf8')) })
try {
  await signIn(s, 'kestrel'); await users(s)
  say('page', compact(await map(s)))
  say('bell', J(await bellLines(s)))
  await filterOpen(s)
  say('ticks', J(await s.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick + '=' + b.textContent.trim()))))
  await filterClose(s)
  say('rows', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.dataset.person + ' | ' + r.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)))))
  await go(s, 'leavewar'); await sleep(1500)
  say('lw testids', J(await s.page.evaluate(() => [...new Set([...document.querySelectorAll('[data-testid]')].filter(e => e.getBoundingClientRect().width > 0).map(e => e.dataset.testid.replace(/-\d{4}-\d\d-\d\d$/, '-DATE')))].slice(0, 80))))
  await shot(s, 'probe-lw')
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
