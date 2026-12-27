// w3-t7 v1: A40 - Hunter: an event edit that leaves "Save changes" standing, then pick 149 -> Stay / Discard / Save
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, offered, openPicker, pickRow } from './w3-h.mjs'
say('w3-t7 v1')
const s = await mk({ state: load() })
const dlg = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('.modal, #pop, [role=dialog], [class*=dlg]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.className + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 420))))
const btns = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('.modal button, [role=dialog] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 30))))
try {
  await signIn(s, 'ad2'); await go(s, 'tracker'); await sleep(1800)
  await hit(s, '#sylMenuBtn', 600); await s.page.getByText('Edit chart layout').click(); await sleep(900)
  await s.page.locator('g[data-id="ACG-04"]').first().dblclick({ force: true }); await sleep(900)
  await shot(s, 't7-01-dblclick')
  say('dialog:', await dlg()); say('buttons:', await btns())
  say('inputs:', J(await s.page.evaluate(() => [...document.querySelectorAll('.modal input, .modal textarea, .modal select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.value.slice(0, 20)))))
  await s.page.fill('#edNum', '9'); await hit(s, '#edSave', 900)
  say('save btn:', J(await s.page.evaluate(() => { const b = document.getElementById('saveChanges'); return b ? [b.getBoundingClientRect().width, b.textContent] : null })))
  await shot(s, 't7-02-after-edit-save')
  await openPicker(s); await sleep(300)
  await hit(s, pickRow(s, '149'), 200); await shot(s, 't7-03-pick149-200ms')
  say('asks:', J(await s.page.evaluate(() => document.body.innerText.match(/Save them[^\n]*|Discard them|Stay/g))))
  await sleep(1200); await shot(s, 't7-04-settled')
  say('bar', await barSq(s), 'dialog', await dlg(), 'buttons', await btns())
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't7-error').catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
