// w3-t10 v1: A40 - Ranger: edit details, press the flex toggle, Export as a download (pickers removed = the route other browsers take), Import it back
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, waitNote } from './w3-h.mjs'
import { mkdirSync } from 'node:fs'
say('w3-t10 v1')
const s = await mk({ state: load() })
const OUT = process.env.SC_OUT
const modal = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('.modal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 600))))
const dls = []
s.page.on('download', d => dls.push(d))
async function openNode(id, crew) {
  if (crew) await s.page.locator('select#activeSel').selectOption({ label: crew }); await sleep(600)
  await s.page.locator(`g[data-id="${id}"]`).first().click({ force: true }); await sleep(800)
}
const flexState = () => s.page.evaluate(() => { const t = [...document.querySelectorAll('input[type=checkbox], [role=switch]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + ':' + (e.checked ?? e.getAttribute('aria-checked'))); return t })
try {
  await signIn(s, 'us'); await go(s, 'tracker'); await sleep(1800)
  await openNode('ACG-02')
  await hit(s, '#popEditInfo', 800)
  await s.page.fill('#ifHrs', '5.0 Hrs'); await hit(s, '#ifSave', 1000)
  say('after details Save: note', await noteNow(s), 'modal', await modal())
  await openNode('ACG-02'); say('ACG-02 pop now:', await s.page.evaluate(() => document.getElementById('pop')?.innerText.replace(/\s+/g, ' ').slice(0, 300)))
  await shot(s, 't10-01-details-saved'); await s.page.keyboard.press('Escape'); await sleep(300)
  // flex toggle
  await hit(s, '#flexBtn', 700)
  say('flex checkboxes before:', J(await flexState()))
  const tog = s.page.locator('text=Track flex').first()
  await tog.click({ force: true }); await sleep(900)
  say('flex after press:', J(await flexState()), 'note', await noteNow(s)); await shot(s, 't10-02-flex-pressed')
  await s.page.keyboard.press('Escape'); await sleep(400)
  // routes: remove the native pickers, reload
  await s.ctx.addInitScript(() => { try { delete window.showSaveFilePicker; delete window.showOpenFilePicker } catch (_) {} })
  await s.page.reload(); await sleep(2500); await signIn(s, 'us'); await go(s, 'tracker'); await sleep(1800)
  say('picker fns now:', await s.page.evaluate(() => [typeof window.showSaveFilePicker, typeof window.showOpenFilePicker]))
  await hit(s, '#fileMenuBtn', 500); await hit(s, '#exportBtn', 700)
  await s.page.locator('#copyStudents').check(); await sleep(300)
  say('export warn:', await s.page.evaluate(() => document.getElementById('copyWarn')?.innerText)); await shot(s, 't10-03-export-students-ticked')
  await hit(s, '#copyOk', 300)
  for (let i = 0; i < 30 && !dls.length; i++) await sleep(1000)
  say('downloads:', J(dls.map(d => d.suggestedFilename())))
  let file = null
  if (dls.length) { file = OUT + '/practice-export.json'; await dls[0].saveAs(file) }
  await sleep(1200); await shot(s, 't10-04-after-export'); say('after export modal:', await modal(), 'note', await noteNow(s))
  const ok = s.page.locator('#uiOk, .modal button:has-text("OK")').first(); if (await ok.count()) await ok.click().catch(() => {}); await sleep(400)
  say('flex before import:', J(await flexState()))
  if (file) {
    await hit(s, '#fileMenuBtn', 500)
    const [fc] = await Promise.all([s.page.waitForEvent('filechooser', { timeout: 10000 }), s.page.click('#importFileBtn')])
    await fc.setFiles(file); await sleep(1500)
    await shot(s, 't10-05-import-dialog')
    say('import dialog:', await modal())
    say('import buttons:', J(await s.page.evaluate(() => [...document.querySelectorAll('.modal button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 30)))))
  }
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't10-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
