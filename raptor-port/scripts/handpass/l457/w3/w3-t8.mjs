// w3-t8 v1: A40 - Hunter's chart question: Stay, Discard, Save, and the member-view switch; where each chart ended
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, curPage, save, load, barSq, badge, offered, openPicker, pickRow } from './w3-h.mjs'
say('w3-t8 v1')
const s = await mk({ state: load() })
const num = async () => J(await s.page.evaluate(() => { const g = document.querySelector('g[data-id="ACG-04"]'); return g ? g.textContent.replace(/\s+/g, ' ').trim() : null }))
const sv = async () => J(await s.page.evaluate(() => { const b = document.getElementById('saveChanges'); return b && b.getBoundingClientRect().width > 1 ? b.textContent : null }))
const dlg = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('#dlgModal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 200))))
async function edit(v) {
  await hit(s, '#sylMenuBtn', 600); await s.page.getByText('Edit chart layout').click(); await sleep(800)
  await s.page.locator('g[data-id="ACG-04"]').first().dblclick({ force: true }); await sleep(700)
  await s.page.fill('#edNum', v); await hit(s, '#edSave', 800)
}
async function toTracker(sq) { await go(s, 'tracker'); await sleep(1200); if (sq && await barSq(s) !== sq) { await openPicker(s); await hit(s, pickRow(s, sq), 1500); await sleep(500) } }
try {
  await signIn(s, 'ad2'); await go(s, 'tracker'); await sleep(1800)
  say('142 ACG-04 start:', await num())
  await edit('7'); say('142 edited:', await num(), 'save btn', await sv())
  // STAY
  await openPicker(s); await hit(s, pickRow(s, '149'), 900); say('Q:', await dlg()); await shot(s, 't8-01-question')
  await hit(s, '#dlgCancel', 900)
  say('after Stay: bar', await barSq(s), 'ACG-04', await num(), 'save btn', await sv()); await shot(s, 't8-02-after-stay')
  // DISCARD
  await openPicker(s); await hit(s, pickRow(s, '149'), 900); await hit(s, '#dlgAlt', 1800)
  say('after Discard: bar', await barSq(s), 'page', await curPage(s), '149 ACG-04', await num(), 'save btn', await sv()); await shot(s, 't8-03-after-discard-149')
  await openPicker(s); await hit(s, pickRow(s, '142'), 1500); await go(s, 'tracker'); await sleep(1200)
  say('back 142 ACG-04 (expect original):', await num()); await shot(s, 't8-04-142-after-discard')
  // SAVE
  await edit('8'); say('142 edited again:', await num())
  await openPicker(s); await hit(s, pickRow(s, '149'), 900); await hit(s, '#dlgOk', 2200)
  say('after Save: bar', await barSq(s), 'page', await curPage(s), '149 ACG-04', await num()); await shot(s, 't8-05-after-save-149')
  await openPicker(s); await hit(s, pickRow(s, '142'), 1500); await go(s, 'tracker'); await sleep(1200)
  say('back 142 ACG-04 (expect 8):', await num(), 'save btn', await sv()); await shot(s, 't8-06-142-after-save')
  // MEMBER VIEW switch with unsaved edits
  await edit('5'); say('142 edited (for member view):', await num())
  await hit(s, '#roleBadge', 900); say('Q member view:', await dlg()); await shot(s, 't8-07-memberview-q')
  await hit(s, '#dlgCancel', 800)
  say('after Stay: badge', await badge(s), 'ACG-04', await num())
  await hit(s, '#roleBadge', 900); await hit(s, '#dlgAlt', 1500)
  say('after Discard: badge', await badge(s), 'ACG-04', await num())
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 't8-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
