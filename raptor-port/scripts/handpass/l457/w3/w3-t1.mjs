// w3-t1 v1: A40 - Ranger (142 member) on the Tracker: layout, flex gear, File menu, Export (listen 30 s for a download)
import { mk, done, closeAll, signIn, signOut, go, vis, sleep, say, J, shot, hit, noteNow, curPage, save } from './w3-h.mjs'
say('w3-t1 v1')
const s = await mk({})
const dls = []
s.ctx.on('page', p => p.on('download', d => dls.push(d.suggestedFilename())))
s.page.on('download', d => dls.push('PAGE:' + d.suggestedFilename()))
let pickerSeen = false
s.page.on('filechooser', () => { pickerSeen = 'filechooser' })
await s.page.addInitScript(() => { const w = window; const o = w.showSaveFilePicker; w.__savePicker = 0; if (o) w.showSaveFilePicker = function (...a) { w.__savePicker++; return new Promise(() => {}) } })
try {
  await signIn(s, 'us'); await go(s, 'tracker'); await sleep(2000)
  await shot(s, 't1-01-ranger-tracker')
  say('header ids:', J(await s.page.evaluate(() => [...document.querySelectorAll('#page-tracker [id], .topbar [id]')].filter(e => e.getBoundingClientRect().width > 1 && /btn|Btn|menu|Menu/.test(e.id)).map(e => e.id + '|' + e.textContent.trim().slice(0, 20)).slice(0, 50))))
  say('has showSaveFilePicker (before stub):', await s.page.evaluate(() => typeof window.showSaveFilePicker))
  await hit(s, '#fileMenuBtn', 600); await shot(s, 't1-02-file-menu')
  say('file menu items:', J(await s.page.evaluate(() => [...document.querySelectorAll('[role=menuitem], #fileMenu button, .menu button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 30)))))
  await hit(s, '#exportBtn', 800); await shot(s, 't1-03-export-dialog')
  say('export dialog:', J(await s.page.evaluate(() => document.getElementById('copyModal')?.innerText.replace(/\s+/g, ' ').slice(0, 500))))
  await hit(s, '#copyOk', 500)
  for (let i = 0; i < 30; i++) { await sleep(1000); if (dls.length) break }
  say('downloads after 30 s:', J(dls), 'picker calls', await s.page.evaluate(() => window.__savePicker))
  await shot(s, 't1-04-after-export-press')
  say('page text modals:', J(await s.page.evaluate(() => [...document.querySelectorAll('.modal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 200)))))
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't1-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
