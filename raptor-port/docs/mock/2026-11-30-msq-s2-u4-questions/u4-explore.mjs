// u4-explore - read the base world as Kestrel (149's admin): every callsign on 142/149/150, the Filter's ticks,
// the top row's markup. Reads only; presses only open folds and the Filter menu. node docs/mock/2026-11-30-msq-s2-u4-questions/u4-explore.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, pick, tap, sleep, say, FACT, usersRead, close, closeAll, TMP, foldUnit, foldSel } from './u4-lib.mjs'
const state = JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8'))
const w = await world({ phone: false, state })
try {
  await signIn(w, 'ad9'); await pick(w, 149); await users(w)
  let r = await usersRead(w)
  FACT('p149', { head: r.head, showing: r.showing, people: r.people.map(p => p.name + '/' + p.sub), folds: r.folds.map(f => f.words), arch: r.arch })
  for (const n of [142, 150]) {
    const u = await foldUnit(w, n); await tap(w, foldSel(u), 700)
  }
  r = await usersRead(w)
  const all = [...r.people.map(p => p.name), ...r.folds.flatMap(f => f.rows.map(x => x.name + ' | ' + x.sub))]
  FACT('allRows', all)
  FACT('viperAnywhere', all.filter(s => /viper/i.test(s)))
  FACT('jesterBandit', all.filter(s => /jester|bandit/i.test(s)))
  writeFileSync(resolve(TMP, 'top.html'), await w.page.evaluate(() => document.querySelector('#page-admin')?.outerHTML.slice(0, 20000)))
  // the Filter
  const fb = w.page.locator('#page-admin button').filter({ hasText: /^\s*Filter/ }).filter({ visible: true }).first()
  FACT('filterBtn', await fb.count() ? await fb.evaluate(b => ({ id: b.id, text: b.textContent.trim(), cls: b.className })) : null)
  if (await fb.count()) {
    await tap(w, fb, 600)
    FACT('filterMenu', await w.page.evaluate(() => [...document.querySelectorAll('#page-admin label, [role=menu] label, .od-filter label')].filter(e => e.getBoundingClientRect().width > 1).map(l => (l.querySelector('input')?.id || '') + ':' + l.textContent.replace(/\s+/g, ' ').trim())))
  }
  say('errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
