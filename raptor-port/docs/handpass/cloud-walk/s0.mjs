// a trial of the route: sign in, HOLD, BACK, read both weeks, the history, a reload, the saved rows
import * as L from './lib.mjs'
await L.run('s0', async () => {
  const w = await L.start(), p = w.page
  L.say('browser ' + w.b.version() + '; the app\'s date ' + await p.evaluate(() => new Date().toString()))
  L.say(await L.week(p)); await L.pic(w, 'edit')
  L.say(JSON.stringify(await L.lines(p)))
  await L.toDate(w, '2026-07-20'); L.say(JSON.stringify(await L.lines(p))); await L.pic(w, 'mon20')
  await L.put(w, L.itl(0, 0, 0), 'VL IN TIME 0530'); L.say('held ' + await L.held(p)); await L.pic(w, 'held')
  const y = await L.back(w); L.say('y ' + y + ' ' + await L.shownDay(p) + ' held:' + await L.held(p)); await L.pic(w, 'after')
  L.say(JSON.stringify(await L.both(w, 'r')))
  L.say((await L.history(w, 'hist')).slice(0, 900))
  await L.reload(w); L.say(JSON.stringify(await L.both(w, 'rl')))
  const s = await L.store(p)
  for (const k in s) if (/0530|05:30|intimes/.test(s[k])) L.say(k + ' ' + s[k].length + ' ' + (s[k].match(/"intimes":\[[^\]]*\]/g) || []).slice(0, 6).join(' '))
  L.say(Object.keys(s).join(', ').slice(0, 1500)); L.say('errs ' + JSON.stringify(w.errs))
  await w.b.close()
})
