// q-explore - read-only look at the phone's top bar, menu and bell for Hunter (walker Q). Changes nothing.
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, close, closeAll, TMP, shot, openBurger, navPages } from './q-lib.mjs'
const w = await world({ state: resolve(TMP, process.argv[3] || 'wait.json') })
try {
  await signIn(w, process.argv[2] || 'ad2'); await users(w)
  FACT('bar', await w.page.evaluate(() => [...document.querySelectorAll('.topbar button, .topbar a, .topbar [role=button]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.className) + '|' + (e.getAttribute('aria-label') || e.title || e.textContent.trim()).slice(0, 50) + (e.disabled ? '|off' : ''))))
  FACT('pages', await navPages(w))
  await openBurger(w)
  FACT('drawer', await w.page.evaluate(() => [...document.querySelectorAll('#drawerNav button, #drawerNav a, .drawer button, .drawer a, .drawer label, .drawer input')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.className) + '|' + (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 50))))
  await shot(w, 'x-explore-drawer')
  await w.page.touchscreen.tap(395, 700); await sleep(600)
  const bell = w.page.locator('.topbar [aria-label*="otif" i], #bellBtn, .bell').filter({ visible: true }).first()
  if (await bell.count()) { await bell.tap(); await sleep(800); await shot(w, 'x-explore-bell')
    FACT('bell', await w.page.evaluate(() => [...document.querySelectorAll('[class*=bell] li, [class*=bell] button, [class*=notif] li, [class*=notif] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.className).toString().slice(0, 30) + '|' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)))) }
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
