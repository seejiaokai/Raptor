// g1-j v1: F1 / A21 Hunter publishes 149's Monday (sign four, Publish day), then a change and Publish AL; View holder Ghost and member read; 142 untouched
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, W, row, barSq, badge, waitNote, curPage } from './g1-lib.mjs'
import { saveWorld, topPages, toastAll } from './g1-util.mjs'
say('g1-j v1')
const s = await mk({ state: W('g1') })
const obs = (id, what) => row(id, 'OBS', what, [])
const day0 = () => s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); const so = d.querySelector('.signoff'); const sel = k => { const e = d.querySelector(`select[data-sign="${k}"]`); return e ? [e.value, [...e.options].map(o => o.textContent.trim()).join('/')] : null }
  return { state: so?.querySelector('.so-state')?.textContent.trim(), cur: sel('cur'), sked: sel('sked'), plan: sel('plan'), appr: sel('appr'), pubBtn: [...d.querySelectorAll('.dbeak')].map(b => b.textContent.trim() + (b.disabled ? '(DIS)' : '') + '|' + b.title), head: d.querySelector('.dhead, .day-head, h3')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) } })
const sign = async (k, v) => { await s.page.selectOption(`#eWeek .day [data-sign="${k}"][data-signday="0"]`, v); await sleep(500) }
try {
  await signIn(s, 'hunter'); await pick(s, 149); await go(s, 'editsched'); await sleep(1500)
  obs('F1.before', J(await day0())); await shot(s, 'j-before')
  await sign('cur', 'con9'); await sign('sked', 'kes9'); await sign('plan', 'stiff'); await sign('appr', 'kes9')
  obs('F1.signed', J(await day0())); await shot(s, 'j-signed')
  const pb = vis(s, '#eWeek .day [data-beak="0"]').first(); const dis = await pb.isDisabled(); obs('F1.publish-enabled', J({ dis }))
  if (!dis) { await hit(s, pb, 1500); obs('F1.published', J({ note: await waitNote(s, 2500), day: await day0(), toast: await toastAll(s), conf: await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300)).join('||')) })); await shot(s, 'j-published') }
  // confirm dialog?
  const cf = vis(s, 'button').filter({ hasText: /^(Publish|Confirm|Yes)/ }).first(); obs('F1.confirm-btn', J({ n: await cf.count(), t: await cf.count() ? await cf.textContent() : null }))
  await sleep(800); obs('F1.after', J(await day0())); await shot(s, 'j-after')
  // a change on the published day: scheduler note
  const box = vis(s, '#eWeek .day [data-txt="pn:0"]').first(); await box.scrollIntoViewIfNeeded(); await box.click(); await s.page.keyboard.type('g1 AL1 note', { delay: 20 }); await s.page.mouse.click(5, 300); await sleep(1000)
  obs('A21.after-change', J(await day0())); await shot(s, 'j-after-change')
  obs('A21.al-panel', J(await s.page.evaluate(() => document.querySelector('#alPanel')?.innerText.replace(/\s+/g, ' ').slice(0, 400))))
  // Publish AL1 with incomplete signatures
  obs('A21.al-btn-incomplete', J((await day0()).pubBtn))
  await sign('cur', 'con9'); await sign('sked', 'kes9'); await sign('plan', 'stiff'); await sign('appr', 'kes9'); obs('A21.resigned', J(await day0()))
  const ab = vis(s, '#eWeek .day [data-beak="0"]').first(); if (await ab.count() && !(await ab.isDisabled())) { await hit(s, ab, 1500); obs('A21.al-published', J({ note: await waitNote(s, 2500), day: await day0(), panel: await s.page.evaluate(() => document.querySelector('#alPanel')?.innerText.replace(/\s+/g, ' ').slice(0, 400)) })); await shot(s, 'j-al-published') }
  // 142's Monday untouched
  await pick(s, 142); await go(s, 'editsched'); await sleep(1200); obs('F1.142-day0', J(await day0())); obs('F1.142-notes', J(await s.page.evaluate(() => [...document.querySelectorAll('#eWeek [data-txt="pn:0"]')].map(e => e.textContent))))
  await as(s, 'gh1', 'x'); await pick(s, 149); await go(s, 'viewsched'); await sleep(1200); await shot(s, 'j-viewer-149')
  obs('F1.viewer-signed', J(await s.page.evaluate(() => document.querySelector('#vWeek')?.innerText.replace(/\s+/g, ' ').match(/Signed[^]{0,200}/)?.[0] ?? document.querySelector('#vWeek')?.innerText.replace(/\s+/g, ' ').slice(0, 300))))
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'j-error').catch(() => {}) } finally { await done(s); await closeAll() }
