// e-probe-bell v1 (walker E) - read-only: what Hunter's and Saber's bells hold in both.json, the role badge, the pick.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, close, closeAll, TMP, shot, offered, barSq } from './e-lib.mjs'
say('e-probe-bell v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'both.json'), 'utf8')) })
const p = w.page
try {
  for (const u of ['ad2', 'ad']) {
    await signIn(w, u)
    FACT(u + '.bar', await barSq(w))
    FACT(u + '.badge', await p.evaluate(() => { const b = document.querySelector('#roleBadge'); return b ? b.tagName + ':' + b.textContent.trim() + ':' + b.title : null }))
    await tap(w, '#notifyBell', 800)
    FACT(u + '.bell', await p.evaluate(() => {
      const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
      const menu = [...document.querySelectorAll('[role="menu"], .bell-list, .belllist, .np, .notif')].filter(shown)
      return menu.map(m => ({ cls: m.className, id: m.id, items: [...m.querySelectorAll('button, a, [role="menuitem"], li')].filter(shown).slice(0, 30).map(i => (i.tagName + '.' + i.className + '#' + i.id + ' ' + i.textContent.replace(/\s+/g, ' ').trim()).slice(0, 200)) }))
    }))
    await shot(w, 'probe-bell-' + u)
    await p.keyboard.press('Escape'); await sleep(300)
    if (await p.locator('#sqnMenuBtn:visible').count()) { await tap(w, '#sqnMenuBtn', 500); FACT(u + '.offered', await offered(w)); await p.keyboard.press('Escape'); await sleep(300) }
    await signOut(w)
  }
} finally { await close(w); await closeAll() }
