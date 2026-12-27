// w3-t11 v1: A40 - Ranger imports the practice export: Replace it, the students question, what the screen says; Hunter then reads 142 and 149
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, waitNote } from './w3-h.mjs'
say('w3-t11 v1')
const s = await mk({ state: load() })
const OUT = process.env.SC_OUT
await s.ctx.addInitScript(() => { try { delete window.showSaveFilePicker; delete window.showOpenFilePicker } catch (_) {} })
await s.page.reload(); await sleep(2500)
const modal = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('.modal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 600))))
const mbtn = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('.modal button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 30))))
const hrs = async () => { await s.page.locator('g[data-id="ACG-02"]').first().click({ force: true }); await sleep(700); const t = await s.page.evaluate(() => document.getElementById('pop')?.innerText.replace(/\s+/g, ' ').match(/Type:[^P]*/)?.[0]); await s.page.keyboard.press('Escape'); return t }
const flexOn = async () => { await hit(s, '#flexBtn', 600); const r = await s.page.evaluate(() => [...document.querySelectorAll('input[type=checkbox]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.checked)); await s.page.keyboard.press('Escape'); await sleep(300); return J(r) }
try {
  await signIn(s, 'us'); await go(s, 'tracker'); await sleep(1800)
  say('flex before:', await flexOn(), 'ACG-02:', await hrs())
  await hit(s, '#fileMenuBtn', 500)
  const [fc] = await Promise.all([s.page.waitForEvent('filechooser', { timeout: 10000 }), s.page.click('#importFileBtn')])
  await fc.setFiles(OUT + '/practice-export.json'); await sleep(1500)
  await hit(s, '#dlgOk', 1500)
  say('after Replace:', await modal(), await mbtn()); await shot(s, 't11-01-after-replace')
  for (let i = 0; i < 4; i++) {
    const m = await modal(); if (m === '[]') break
    const b = s.page.locator('#dlgOk'); if (!(await b.count())) break
    say('step', i, m); await hit(s, '#dlgOk', 1500); await shot(s, 't11-0' + (i + 2) + '-step')
  }
  say('final modal:', await modal(), 'note', await noteNow(s))
  say('flex after:', await flexOn(), 'ACG-02:', await hrs(), 'bar', await barSq(s))
  await save(s)
  await as(s, 'ad2'); await go(s, 'tracker'); await sleep(1500)
  say('Hunter on 142: ACG-02', await hrs(), 'bar', await barSq(s))
  await openP(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't11-error').catch(() => {}); await save(s).catch(() => {}) }
async function openP(s) { await s.page.locator('#sqnMenuBtn').click(); await sleep(400); await s.page.locator('.sqm-row').filter({ hasText: '149' }).first().click(); await sleep(1500); say('Hunter on 149 tracker: bar', await barSq(s), 'ACG-02', await hrs()); await shot(s, 't11-09-hunter-149') }
say('errs', J(s.errs))
await done(s); await closeAll()
