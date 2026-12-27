// p-h - walker P, U4: second tries — U33.5 (a no-sign-in 142 man, found by name first) and U34 by the one route that
// put a line about a man on Kestrel's bell (the Plan lines). ONLY=U33.5,U34
import { say, close, closeAll, sleep, tap, signIn, signOut, users, pick, openRow, rowSel, foldSel, foldUnit, lineBtn, PID, dump, barSq, curPage, inSight } from './p-lib.mjs'
import { open, tree, typeFind, clearX, shotU, pressU, pidByName, ck, rec, noteNow, shownCount, setTicks, clearAllTicks, filterWords } from './p-more.mjs'
say('p-h v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const short = t => t.replace(/([PFA])\[([^\]]*)\]/g, (m, k, x) => { const a = x.split(','); return a.length > 6 ? `${k}[${a.length} rows]` : m })
const ring = w => w.page.evaluate(() => [...document.querySelectorAll('.acc-ring')].map(e => ({ pid: e.dataset.person, at: e.closest('#accArchList') ? 'archived' : e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people' })))
const land = async w => ({ bar: await barSq(w), page: await curPage(w), find: await w.page.inputValue('#accFind').catch(() => null), filter: await filterWords(w), tree: short(await tree(w)), ring: await ring(w), sight: await inSight(w, '.acc-ring .acc-name'), row: (await openRow(w))?.pid ?? null })
const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bell-line-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => ({ id: e.dataset.testid, t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) })))
async function openBell(w) { if (!(await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())) await tap(w, '.bellbtn', 700) }

if (run('U33.5')) {
  const w = await open('world', 'ad', 142)
  try {
    const cs = await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].find(r => /^no sign-in/.test(r.querySelector('.acc-sub')?.textContent.trim() || ''))?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim())
    await pick(w, 149); await users(w); await typeFind(w, cs || 'zzqq'); const pid = await pidByName(w, cs); const u = await foldUnit(w, 142)
    await tap(w, rowSel(pid, u), 600); const r0 = await openRow(w); const ns = await w.page.evaluate(() => document.querySelector('#accEdNoSignIn')?.textContent.trim())
    const p = await pressU(w, '#accEdEditOn', 'U33-5-no-sign-in-landing', 1300); const L = { ...await land(w), give: await shownCount(w, '#accGive') }
    ck(`U33.5 a foreign man with no sign-in (${cs}): the landing opens his whole row, where "Give sign-in" stands`, L.row === pid && L.give && L.sight.onScreen, { cs, short: r0?.short, sentence: ns, L }, p)
    rec('U31.7-like: the no-sign-in short row\'s sentence (seen on the way)', ns)
  } finally { done(w); await close(w) }
}

if (run('U34')) {
  const w = await open('arch', 'ad9')
  try {
    await openBell(w); const lines = await bellLines(w); await tap(w, '.bellbtn', 500)
    const lh = lines.find(l => /^Hunter/.test(l.t) && /Plan of 149/.test(l.t))
    rec('U34 the route: neither Saber giving Osprey View of 142 nor Saber archiving Merlin put a line on Kestrel\'s bell (first run, U34-0-bell.png); the one line about a man here is Hunter\'s "Given Plan of 149"', lines.map(l => l.t))
    if (lh) {
      await typeFind(w, 'zzqq'); await openBell(w)
      const p1 = await pressU(w, `[data-testid="${lh.id}"]`, 'U34-alt-1-hunter-line-from-zzqq', 1400); const L1 = await land(w)
      ck('U34 (alt route) "zzqq", tap the line about Hunter: search cleared, whole page back, Hunter ringed and on screen before any scroll', L1.find === '' && /HEAD:People · 9/.test(L1.tree) && L1.ring.length === 1 && L1.sight.onScreen && L1.sight.hitSelf, L1, p1)
      await tap(w, '#accArchToggle', 400); await typeFind(w, 'zzqq'); await openBell(w)
      const p2 = await pressU(w, `[data-testid="${lh.id}"]`, 'U34-alt-2-again-archived-open', 1400); const L2 = await land(w)
      rec('U34 (alt) step 1/3: Archived opened by hand before; after a fresh landing from another no-match search, is it shut?', { arch: (L2.tree.match(/ARCH:[^|]+/) || [''])[0], ring: L2.ring, find: L2.find }, p2)
      await setTicks(w, ['seat:Pilots']); await typeFind(w, 'zzqq'); await openBell(w); const p4 = await pressU(w, `[data-testid="${lh.id}"]`, 'U34-alt-4a-pilots', 1400); const L4 = await land(w)
      ck('U34.4 (alt) a tick that keeps him (Pilots): the tick stays, he is ringed in sight', /Filter · 1/.test(L4.filter) && L4.ring.length && L4.sight.onScreen, L4, p4)
      await clearAllTicks(w); await setTicks(w, ['seat:WSOs']); await typeFind(w, 'zzqq'); await openBell(w); const p4b = await pressU(w, `[data-testid="${lh.id}"]`, 'U34-alt-4b-wsos-hides', 1400); const L4b = await land(w)
      rec('U34.4 (alt) a tick that hides him (WSOs, Hunter a pilot): does the tick stay; is his row in sight?', L4b, p4b)
      await clearAllTicks(w); await clearX(w).catch(() => {})
      await tap(w, rowSel(PID.us9), 600); await w.page.locator('#accEdName').fill('walk9@mail'); await openBell(w)
      const p6 = await pressU(w, `[data-testid="${lh.id}"]`, 'U34-alt-6-other-editor', 1400); const L6 = { ...await land(w), typed: await w.page.inputValue('#accEdName').catch(() => null) }
      rec('U34.6 (alt) Osprey\'s editor open and typed, tap the line about Hunter: which editor stays or closes', L6, p6)
    }
    rec('U34.2-3 the line about an archived man', 'NOT WALKED: no line about an archived 149 man could be made on Kestrel\'s bell through the app in this run (Saber\'s archive of Merlin put none there); A\'s Leave War Overseas route not tried')
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-h-results.json')
await closeAll()
