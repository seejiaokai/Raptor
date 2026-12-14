// n232 d-s8 v1 (chat 232, walker D, 2 Dec 26) - U38 (keys), U51, U52 (the security sweep), U50 (the host's settlement 1:
// a second tab of the one browser context as a stand-in for a second admin's device) on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s8.mjs   [ONLY=U38,...]  (from raptor-port/)
import { sc, P, PE, PB, PV, M, OR, rowInfo, say, sleep, J, row, hit, vis, users, pick, as, signIn, signOut, barSq, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, filterOpen, filterClose, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, setLines, postOut, focusNow, URL_, shot } from './d-sc.mjs'
import { STAGES } from './d-world.mjs'
say('n232 d-s8 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
const openNow = async s => { const o = await openRow(s); if (!o) return null; const m = await map(s); const k = m.toks.find(t => t.includes('{open')); return { who: o.name, at: k ? k.split(':')[0] : '?', on: o.lines?.[0]?.on ?? null } }
const savedOf = async (s, cs, where) => { const p = await tapRow(s, cs, where); if (!p) return 'no row'; const o = await openRow(s); await hit(s, '#accEdCancel', 300); return o?.lines?.[0]?.on ?? (o ? 'none-lit?' : 'not opened') }
/* where the keys are: the focused element named by what it is on the page */
const keys = s => s.page.evaluate(() => {
  const a = document.activeElement; if (!a || a === document.body) return 'body'
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const row = a.closest('.acc-row[data-person]')
  if (row) { const nm = (row.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(); const where = row.closest('#accOutList') ? 'Outgoing' : row.closest('#accInList') ? 'Incoming' : row.closest('#accOtherList') ? 'block' : row.closest('#accViewList') ? 'View only' : row.closest('[data-testid="acc-folds"]') ? 'a squadron fold' : 'People'; return `row ${nm} (${where})${a.classList.contains('acc-tap') ? '' : ' / ' + (a.id || a.tagName) + ' ' + t(a).slice(0, 20)}` }
  if (a.dataset.group) return 'heading ' + t(a)
  if (a.dataset.fold) return 'fold ' + t(a)
  return (a.id || a.tagName) + ' ' + t(a).slice(0, 30)
})
const ringOf = s => s.page.evaluate(() => { const a = document.activeElement; if (!a) return null; const c = getComputedStyle(a); return { outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, shadow: c.boxShadow.slice(0, 60), fv: a.matches(':focus-visible') } })
const focusOn = (s, sel) => s.page.locator(sel).first().focus()

// ---------------- U38: the keys
await sc('U38', 'four', 'ad9', 149, async s => {
  await focusOn(s, '#accFind')
  const seq = []
  for (let i = 0; i < 40; i++) { await s.page.keyboard.press('Tab'); await sleep(80); const k = await keys(s); seq.push(k); if (/View only/.test(k) && /heading/.test(k)) break }
  const heads = seq.filter(k => k.startsWith('heading '))
  const rings = {}
  for (const [g, sel] of [['out', '#accOutHead .od-fold'], ['in', '#accInHead .od-fold'], ['other', '#accOtherHead .od-fold'], ['view', '#accViewToggle']]) { await focusOn(s, sel); await s.page.keyboard.press('Shift+Tab'); await s.page.keyboard.press('Tab'); rings[g] = await ringOf(s) }
  await focusOn(s, '#accOutHead .od-fold'); await s.page.keyboard.press('Shift+Tab'); await s.page.keyboard.press('Tab')
  const p1 = await PE(s, 'outgoing-heading-focused', '#accOutHead')
  row('U38.1 Tab from the search box down: Outgoing, Incoming, "From other squadrons", "View only" take the keys in page order, each with a visible ring', heads.length >= 4 && /Outgoing/.test(heads[0]) && /Incoming/.test(heads[1]) && /From other squadrons/.test(heads[2]) && /View only/.test(heads[3]) && Object.values(rings).every(r => r.fv && !/none/.test(r.outline + (r.shadow === 'none' ? ' none' : ''))) ? 'PASS' : 'FAIL', { headsInOrder: heads, rings, tabs: seq.length }, [p1])
  const es = {}
  for (const [g, sel] of [['out', '#accOutHead .od-fold'], ['in', '#accInHead .od-fold'], ['other', '#accOtherHead .od-fold'], ['view', '#accViewToggle']]) {
    await focusOn(s, sel); const a0 = await gOpen(s, g)
    await s.page.keyboard.press('Enter'); await sleep(300); const a1 = await gOpen(s, g)
    await focusOn(s, sel); await s.page.keyboard.press('Space'); await sleep(300); const a2 = await gOpen(s, g)
    es[g] = [a0, a1, a2]
  }
  row('U38.1 Enter and Space fold and unfold each; the accessibility tree reads expanded / collapsed', Object.values(es).every(([a, b, c]) => a !== b && b !== c && a === c) ? 'PASS' : 'FAIL', es)
  // 2. Hunter in the block by Enter, a pick, Escape
  await focusOn(s, (await rowAt(s, 'Hunter', 'x')).sel + ' .acc-tap'); await s.page.keyboard.press('Enter'); await sleep(500)
  const o2 = await openNow(s)
  await focusOn(s, lineBtn(149, 'view')); await s.page.keyboard.press('Space'); await sleep(300)
  const picked = await openNow(s)
  await s.page.keyboard.press('Escape'); await sleep(500)
  const k2 = await keys(s); const o2b = await openNow(s); const p2 = await PB(s, 'escape-hunter-keys', '#accOtherHead', '#accOthers')
  const sv2 = await savedOf(s, 'Hunter', 'x')
  row('U38.2 Hunter opened by Enter, View picked, Escape -> closed, nothing saved', o2?.who === 'Hunter' && picked?.on === 'view' && !o2b && sv2 === 'plan' ? 'PASS' : 'FAIL', { o2, picked, after: o2b, saved: sv2 }, [p2])
  row('U38.2 SHOW HIM: where the keys go after Escape (the build: his row where it still stands)', 'SHOW HIM', { keys: k2 }, [p2])
  // 3. the fallback
  await gSet(s, 'view', false); await gSet(s, 'other', false)
  await find(s, 'rang'); await focusOn(s, (await rowAt(s, 'Ranger', 'v')).sel + ' .acc-tap'); await s.page.keyboard.press('Enter'); await sleep(400)
  await clearFind(s); const mid = { open: await openNow(s), other: await gOpen(s, 'other'), view: await gOpen(s, 'view') }
  await focusOn(s, '#accEdCancel'); await s.page.keyboard.press('Escape'); await sleep(500)
  const k3 = await keys(s); const after3 = { open: await openNow(s), other: await gOpen(s, 'other'), view: await gOpen(s, 'view') }
  const p3 = await PB(s, 'fallback-keys-block-heading', '#accOtherHead', '#accOthers')
  row('U38.3 SHOW HIM: block and "View only" folded; `rang`; Ranger opened; cleared (his row holding the folds open); Escape -> the row closes, the folds fall back, the keys on the block\'s heading', 'SHOW HIM', { mid, after: after3, keys: k3, asBrief: !after3.open && after3.other === false && /heading From other squadrons/.test(k3) }, [p3])
  await gSet(s, 'other', true); await gSet(s, 'view', false)
  await find(s, 'rang'); await focusOn(s, (await rowAt(s, 'Ranger', 'v')).sel + ' .acc-tap'); await s.page.keyboard.press('Enter'); await sleep(400)
  await clearFind(s); await focusOn(s, '#accEdCancel'); await s.page.keyboard.press('Escape'); await sleep(500)
  const k3b = await keys(s); const p3b = await PB(s, 'fallback-keys-view-pill', '#accOtherHead', '#accOthers')
  row('U38.3 SHOW HIM: the same with the block open first -> the keys on the "View only" pill', 'SHOW HIM', { keys: k3b, view: await gOpen(s, 'view'), asBrief: /heading .*View only/.test(k3b) }, [p3b])
  // 4. Raven under Outgoing
  await focusOn(s, (await rowAt(s, 'Raven', 'o')).sel + ' .acc-tap'); await s.page.keyboard.press('Enter'); await sleep(400)
  await focusOn(s, '#accEdCancel'); await s.page.keyboard.press('Escape'); await sleep(400)
  const k4 = await keys(s)
  row('U38.4 Raven under Outgoing; Escape -> the keys on Raven\'s row', /^row Raven \(Outgoing\)$/.test(k4) && !(await openNow(s)) ? 'PASS' : 'FAIL', k4, [await PE(s, 'raven-row-keys', (await rowAt(s, 'Raven', 'o')).sel)])
  // 5. Filter open over an open row
  await tapRow(s, 'Raven', 'o'); await hit(s, '#accFilter', 400)
  const fo = await vis(s, '#accFilterPanel').count()
  await s.page.keyboard.press('Escape'); await sleep(400); const k5a = await keys(s); const r5a = { filter: await vis(s, '#accFilterPanel').count(), open: await openNow(s) }
  await s.page.keyboard.press('Escape'); await sleep(400); const k5b = await keys(s); const r5b = { open: await openNow(s) }
  row('U38.5 Filter open over an open row: the first Escape closes Filter (keys on Filter), the second the row', fo && !r5a.filter && r5a.open?.who === 'Raven' && /accFilter/.test(k5a) && !r5b.open ? 'PASS' : 'FAIL', { k5a, r5a, k5b, r5b })
  // 6. fold a heading by the keys over a changed row
  await tapRow(s, 'Raven', 'o'); const hasName = await vis(s, '#accGiveName').count(); if (hasName) await s.page.fill('#accGiveName', 'wkraven@mail')
  await focusOn(s, '#accOutHead .od-fold'); await s.page.keyboard.press('Enter'); await sleep(400)
  const n6 = await noteNow(s); const o6 = await openNow(s); await focusOn(s, '#accOutHead .od-fold'); await s.page.keyboard.press('Enter'); await sleep(400)
  await tapRow(s, 'Raven', 'o'); const back6 = await s.page.evaluate(() => document.querySelector('#accGiveName')?.value ?? null); await hit(s, '#accEdCancel', 300)
  row('U38.6 Outgoing folded by the keys over Raven\'s changed row -> closes as Cancel', !o6 && !n6 && !/wkraven/.test(back6 || '') ? 'PASS' : 'FAIL', { typed: hasName, n6, o6, back6 })
  // 7. after U14's travel
  await gSet(s, 'other', false); await fold(s, 142, true)
  await tapRow(s, 'Hunter', 142); await hit(s, s.page.locator(lineBtn(149, 'view')).first(), 300)
  await find(s, 'hun'); await focusOn(s, '#accEdCancel'); await s.page.keyboard.press('Escape'); await sleep(400)
  const k7a = await keys(s); const o7a = await openNow(s)
  await clearFind(s); await gSet(s, 'other', false)
  await tapRow(s, 'Hunter', 142); await hit(s, s.page.locator(lineBtn(149, 'view')).first(), 300)
  await find(s, 'hun'); await clearFind(s); await focusOn(s, '#accEdCancel'); await s.page.keyboard.press('Escape'); await sleep(400)
  const k7b = await keys(s); const o7b = await openNow(s)
  row('U38.7 RECORD where the keys go after U14\'s travel: Escape in the block during `hun`; and after clearing (back under 142)', 'RECORD', { inBlockDuringHun: { keys: k7a, open: o7a }, backUnder142: { keys: k7b, open: o7b } }, [await PV(s, 'keys-after-travel')])
})

// ---------------- U51: a sign-in never finds another squadron's man
const LEAK = /qview|ad2|@|mail|no sign-in/i
STAGES.u51 = ['world', async s => { await pick(s, 142); return [await (async () => { await users(s); await tapRow(s, 'Ranger', 'p'); await s.page.fill('#accEdName', 'qview7@mail'); await hit(s, '#accEdSave', 200); return waitNote(s, 2500) })()] }, 'ad']
async function u51pass(s, label) {
  const r = {}
  for (const q of ['zzqq', 'qview7', 'ad2', 'ad', 'us', 'outlaw', 'rang']) { await find(s, q); r[q] = (await M(s, label + ' ' + q)).c.replace(/^TOP\[[^\]]*\]/, 'TOP') }
  await find(s, '')
  return r
}
await sc('U51', 'u51', 'ad9', 149, async s => {
  await find(s, 'zzqq'); const z = (await M(s, 'zzqq')).c; const p1 = await PV(s, 'zzqq-whole-page')
  row('U51.1 Kestrel `zzqq` -> the top row and "Nobody matches." alone', z === 'TOP[zzqq|Filter|add] / NOMATCH' ? 'PASS' : 'FAIL', z, [p1])
  const base = await u51pass(s, 'plain')
  const p2 = []
  for (const q of ['qview7', 'ad2']) { await find(s, q); p2.push(await PV(s, q)) }
  await find(s, '')
  row('U51.2 `qview7`, `ad2` -> the same page as step 1: no block, no "View only", no count, no fold, no rule', base.qview7 === 'TOP / NOMATCH' && base.ad2 === 'TOP / NOMATCH' ? 'PASS' : 'FAIL', { qview7: base.qview7, ad2: base.ad2 }, p2)
  row('U51.3 `ad` -> Kestrel on People; "▾ 142" on Blade and Nomad only; no block. `us` -> Osprey alone', base.ad === 'TOP / HEAD:People · 10 / COLS / p(Kestrel) / RULE / FOLD:▾ 142 · 61 people / f142(Blade,Nomad)' && base.us === 'TOP / HEAD:People · 10 / COLS / p(Osprey)' ? 'PASS' : 'FAIL', { ad: base.ad, us: base.us })
  row('U51.4 `outlaw` -> "▾ 142" on Outlaw only; `rang` -> the block "· 3", "View only · 1 person"; the block\'s heading only for `rang`', base.outlaw === 'TOP / FOLD:▾ 142 · 61 people / f142(Outlaw)' && base.rang === 'TOP / G:▾ From other squadrons · 3 / VO:▾ View only · 1 person / v(Ranger[142])' && Object.entries(base).filter(([k]) => k !== 'rang').every(([, v]) => !/G:/.test(v)) ? 'PASS' : 'FAIL', { outlaw: base.outlaw, rang: base.rang })
  const variants = {}
  await tick(s, 'seat', 'Pilots'); variants.pilots = await u51pass(s, 'pilots'); await clearTicks(s)
  await gSet(s, 'other', false); await gSet(s, 'view', false); variants.folded = await u51pass(s, 'folded')
  await gSet(s, 'other', true); await gSet(s, 'view', true); variants.open = await u51pass(s, 'open')
  const leak5 = Object.entries(variants).flatMap(([v, r]) => [['qview7', r.qview7], ['ad2', r.ad2], ['zzqq', r.zzqq]].filter(([, c]) => c !== 'TOP / NOMATCH').map(x => v + ':' + x.join('=')))
  const heads5 = Object.entries(variants).flatMap(([v, r]) => Object.entries(r).filter(([q, c]) => q !== 'rang' && /G:/.test(c)).map(([q, c]) => v + ':' + q + '=' + c))
  row('U51.5 1–4 again with Pilots ticked, with the block and "View only" folded and open: nothing found by a sign-in; the block shows only for `rang`', !leak5.length && !heads5.length ? 'PASS' : 'FAIL', { leak5, heads5, variants })
  await as(s, 'mako'); await users(s)
  const m6 = {}; for (const q of ['hun', 'ad2', 'zzqq']) { await find(s, q); m6[q] = (await M(s, 'mako ' + q)).c }
  row('U51.6 Mako on 150: `hun`, `ad2`, `zzqq` -> only `hun` shows anything of Hunter', /Hunter/.test(m6.hun) && /NOMATCH$/.test(m6.ad2) && /NOMATCH$/.test(m6.zzqq) ? 'PASS' : 'FAIL', m6)
  await as(s, 'ad'); await users(s)
  await find(s, 'qview7'); const c7 = (await M(s, '142 qview7')).c; const p7 = await P(s, '142-qview7')
  await find(s, '')
  row('U51.7 Saber on 142: `qview7` -> Ranger on People', /HEAD:People · 61 \/ COLS \/ p\(Ranger\)/.test(c7) ? 'PASS' : 'FAIL', c7, [p7])
  // 8. Ranger suspended; Hunter posted out of 142 -> nothing changes on 149
  await tapRow(s, 'Ranger', 'p'); await hit(s, '#accEdOnOff', 600); if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 500); const ns = await waitNote(s, 2000); await sleep(400); if (await openRow(s)) await hit(s, '#accEdCancel', 300)
  const ph = await postOut(s, 'Hunter', 'overseas', '2027-01-04')
  await as(s, 'ad9'); await users(s)
  const after8 = await u51pass(s, 'after8')
  const same = Object.keys(base).filter(k => base[k] !== after8[k])
  row('U51.8 after Saber suspends Ranger and posts Hunter out of 142 -> nothing changes on 149', !same.length ? 'PASS' : 'FAIL', { suspended: ns, posted: ph.ok, differs: same.map(k => k + ': ' + base[k] + ' -> ' + after8[k]) })
})

// ---------------- U52: the sweep — everything 149's page says about Hunter, Saber and Ranger
async function sweep(s, label) {
  await users(s); await gSet(s, 'other', true); await gSet(s, 'view', true); await fold(s, 142, true)
  const out = []
  for (const [cs, w] of [['Hunter', 'x'], ['Saber', 'x'], ['Ranger', 'v'], ['Hunter', 142], ['Saber', 142], ['Ranger', 142]]) {
    const r = await rowAt(s, cs, w); if (!r) { out.push({ cs, w, missing: true }); continue }
    const i = await rowInfo(s, r.sel)
    const dots = await s.page.evaluate(sel => document.querySelector(sel)?.querySelectorAll('[id^="dot-"]').length ?? 0, r.sel)
    const clean = i.text === i.name + (i.chip || '') + i.sub && !LEAK.test(i.text) && !dots && !i.tag
    let opened = null
    if (w !== 142 || cs !== 'Saber') { await tapRow(s, cs, w); const o = await openRow(s); opened = o ? o.text.slice(0, 160) : null; if (o) await hit(s, '#accEdCancel', 300) }
    out.push({ cs, w, text: i.text, clean, dots, openedLeak: opened ? LEAK.test(opened) || /posting|posted|held|suspend/i.test(opened) : null })
  }
  const counts = (await M(s, label)).c.match(/From other squadrons · \d+|View only · \d+ \w+|142 · \d+ people/g)
  const pics = [await PB(s, label + '-block', '#accOtherHead', '#accOthers')]
  await fold(s, 142, false)
  const srch = {}; for (const q of ['hun', 'rang']) { await find(s, q); srch[q] = (await M(s, label + ' ' + q)).c; pics.push(await P(s, label + '-' + q)) } await find(s, '')
  return { out, counts, srch, pics }
}
await sc('U52', 'world', 'ad9', 149, async s => {
  const st = {}
  st.base = await sweep(s, 'base')
  await as(s, 'ad'); await users(s)
  await tapRow(s, 'Ranger', 'p'); await hit(s, '#accEdOnOff', 600); if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 500); await waitNote(s, 2000); await sleep(300); if (await openRow(s)) await hit(s, '#accEdCancel', 300)
  await as(s, 'ad9'); st.suspended = await sweep(s, 'ranger-suspended')
  await as(s, 'ad'); await users(s)
  await tapRow(s, 'Ranger', 'p')
  const canClear = await vis(s, '#accEdName').count()
  let give = null
  if (canClear) { await s.page.fill('#accEdName', ''); await hit(s, '#accEdSave', 300); const n1 = await waitNote(s, 2500); await sleep(400); const st1 = await openRow(s); if (st1) await hit(s, '#accEdCancel', 300); await tapRow(s, 'Ranger', 'p'); const offer = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim())); if (await vis(s, '#accEdName').count()) { await s.page.fill('#accEdName', 'us'); await hit(s, '#accEdSave', 300) } const n2 = await waitNote(s, 2500); give = { removedNote: n1, offerAfter: offer, givenNote: n2 } }
  row('U52 RECORD: Ranger\'s sign-in removed and given again on 142 (offered?)', 'RECORD', { canClear, give })
  if (await openRow(s)) await hit(s, '#accEdCancel', 300)
  await as(s, 'ad9'); st.signin = await sweep(s, 'ranger-signin-again')
  await as(s, 'ad'); const ph = await postOut(s, 'Hunter', 'overseas', '2027-01-04')
  await as(s, 'ad9'); st.posted = await sweep(s, 'hunter-posted')
  const bad = Object.entries(st).flatMap(([k, v]) => v.out.filter(o => o.missing ? false : (!o.clean || o.openedLeak)).map(o => k + ':' + o.cs + '@' + o.w + ' ' + o.text))
  const countsSame = st.base.counts.join() === st.suspended.counts.join() && st.base.counts.join() === st.signin.counts.join()
  row('U52 the sweep, each state (base, Ranger suspended, Ranger\'s sign-in removed and given again, Hunter posted out of 142): only callsign, grey 142, seat, CAT, role words, also plans/views; never a sign-in, dot, badge, "no sign-in", tag or held note',
    !bad.length ? 'PASS' : 'FAIL', { bad, rows: Object.fromEntries(Object.entries(st).map(([k, v]) => [k, v.out.map(o => o.cs + '@' + o.w + '=' + (o.text || 'missing'))])) }, Object.values(st).flatMap(v => v.pics))
  row('U52 counts do not change when Ranger is suspended or his sign-in changed', countsSame ? 'PASS' : 'FAIL', Object.fromEntries(Object.entries(st).map(([k, v]) => [k, v.counts])))
  row('U52 cut: the Quals state (Hunter\'s CAT changed) not walked — the scenario list\'s named cut for D', 'NOT WALKED (named cut)', 'The split allows D to cut U52\'s Quals state')
  // the Role ticks with "▾ 142" open
  await users(s); await fold(s, 142, true)
  const rt = {}
  for (const v of ['member', 'admin', 'master', 'plans']) { await tick(s, 'role', v); const m = await map(s); rt[v] = { f142: m.toks.filter(t => t.startsWith('f142:')).map(t => t.slice(5)).slice(0, 70), block: compact(m).match(/G:▾ From other squadrons[^]*?(RULE|$)/)?.[0] }; await P(s, 'role-tick-' + v); await clearTicks(s) }
  row('U52 SHOW HIM: Filter -> Role on 149 with "▾ 142" open: which 142 men each tick keeps (Member / Admin / Master admin / Plans 149)', 'SHOW HIM', Object.fromEntries(Object.entries(rt).map(([k, v]) => [k, { n142: v.f142.length, f142: v.f142.join(','), block: v.block }])), ['U52-*-role-tick-*.png'])
})

// ---------------- U50: a press after another admin's unseen change (the host's settlement 1: a second tab)
await sc('U50', 'world', 'ad9', 149, async s => {
  const t2 = await s.ctx.newPage()
  t2.on('pageerror', e => s.errs.push('T2 PAGEERROR ' + String(e).slice(0, 200)))
  t2.on('console', m => { if (m.type() === 'error') s.errs.push('T2 CONSOLE ' + m.text().slice(0, 200)) })
  t2.on('dialog', d => (d.type() === 'beforeunload' ? d.accept() : d.dismiss()).catch(() => {}))
  await t2.goto(URL_); await t2.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 30000 }); await sleep(1500)
  const S2 = { ctx: s.ctx, page: t2, errs: s.errs, who: null }
  const t2Start = await t2.evaluate(() => ({ login: !!document.querySelector('#luser') && document.querySelector('#luser').getBoundingClientRect().width > 1, badge: document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() || null }))
  if (!t2Start.login) { await signOut(S2) }
  await signIn(S2, 'ad')
  const t2Badge = await t2.evaluate(() => document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() || null)
  await s.page.bringToFront(); await sleep(800)
  const t1 = await s.page.evaluate(() => ({ login: !!document.querySelector('#luser') && document.querySelector('#luser').getBoundingClientRect().width > 1, badge: document.querySelector('#roleBadge')?.textContent.replace(/\s+/g, ' ').trim() || null, page: window.CURPAGE }))
  const p0 = await PV(s, 'tab1-after-tab2-signs-in-saber')
  row('U50 RECORD (settlement 1, a second tab as a stand-in for a second device): does tab 1 stay signed in as Kestrel once tab 2 signs in as Saber?', 'RECORD', { tab2AtStart: t2Start, tab2Now: t2Badge, tab1: t1 }, [p0])
  const stays = !t1.login && /Kestrel/.test(t1.badge || '')
  if (!stays) { row('U50 steps 1–7', 'NOT EXERCISED', 'tab 1 did not stay signed in as Kestrel — held by Pass B1\'s unit tests (R8a)'); return }
  // the same squadron in tab 2, Saber on 149
  await pick(S2, 149); await users(S2)
  /* a reload in this build lands a tab on the sign-in card (RECORDed below): each tab signs in again after its reload */
  const relog = async (X, who, sq) => { const p = X.page; await p.bringToFront(); await p.reload(); await sleep(1500); const login = await p.locator('#luser:visible').count(); if (login) { X.who = null; await signIn(X, who) } if (sq && (await barSq(X)) !== String(sq)) await pick(X, sq); await users(X); return !!login }
  const reloadLogin = { tab1: await (async () => { await s.page.reload(); await sleep(1500); return !!(await s.page.locator('#luser:visible').count()) })() }
  row('U50 RECORD: a reload of tab 1 (Kestrel) lands on the sign-in card?', 'RECORD', reloadLogin)
  if (reloadLogin.tab1) { s.who = null; await signIn(s, 'ad9') }
  const tab1Users = async () => { await relog(s, 'ad9', 149) }
  const tab2Set = async (cs, where, v) => { await relog(S2, 'ad', 149); if (where === 'v') await gSet(S2, 'view', true); if (typeof where === 'number') await fold(S2, where, true); const r = await setLines(S2, cs, where, { 149: v }); await s.page.bringToFront(); await sleep(300); return r }
  const t2Read = async () => { await relog(S2, 'ad', 149); await gSet(S2, 'view', true); const c = (await M(S2, 'tab2 read')).c; await s.page.bringToFront(); return c }
  const NOTE = /row changed while it was open, so nothing was saved\. Open it again\./
  const attempt = async (label, open, unseen, press, expectStand) => {
    await tab1Users()
    await open()
    const before = await openNow(s)
    const ch = await unseen()
    await s.page.bringToFront()
    await press()
    const n = await waitNote(s, 2500); await sleep(400)
    const after = await openNow(s)
    const pic = await PV(s, label)
    const c2 = await t2Read()
    return { before, unseen: ch.note, note: n, refused: NOTE.test(n) && !after, tab2: c2.slice(c2.indexOf('G:'), c2.indexOf('G:') + 160), pic }
  }
  const pressSave = async () => { await hit(s, '#accEdSave', 150) }
  // 1. the block, Saber sets Hunter None unseen
  let r = await attempt('s1-block-save', async () => { await tapRow(s, 'Hunter', 'x'); await hit(s, s.page.locator(lineBtn(149, 'view')).first(), 300) }, () => tab2Set('Hunter', 'x', 'none'), pressSave)
  const again1 = await (async () => { await fold(s, 142, true); await tapRow(s, 'Hunter', 142); const o = await openNow(s); await hit(s, '#accEdCancel', 300); return o })()
  row('U50.1 SHOW HIM: tab 1 Hunter in the block, View; tab 2 Saber sets Hunter None; tab 1 Save -> refused, the row closes, the note, nothing written', 'SHOW HIM', { ...r, asBrief: r.refused && /x\(Saber/.test(r.tab2) && !/Hunter/.test(r.tab2), reopened: again1 }, [r.pic])
  await tab2Set('Hunter', 142, 'plan')
  // 2. from Hunter's copy under 142
  r = await attempt('s2-copy142-save', async () => { await fold(s, 142, true); await tapRow(s, 'Hunter', 142); await hit(s, s.page.locator(lineBtn(149, 'view')).first(), 300) }, () => tab2Set('Hunter', 'x', 'none'), pressSave)
  row('U50.2 the same from Hunter\'s copy under "▾ 142"', r.refused ? 'PASS' : 'FAIL', r, [r.pic])
  await tab2Set('Hunter', 142, 'plan')
  // 3. Plan lowered to View unseen; Kestrel's pick None; from the block, then from 142
  r = await attempt('s3a-block', async () => { await tapRow(s, 'Hunter', 'x'); await hit(s, s.page.locator(lineBtn(149, 'none')).first(), 300) }, () => tab2Set('Hunter', 'x', 'view'), pressSave)
  const r3b = await attempt('s3b-copy142', async () => { await fold(s, 142, true); await tapRow(s, 'Hunter', 142); await hit(s, s.page.locator(lineBtn(149, 'none')).first(), 300) }, async () => { await tab2Set('Hunter', 'v', 'plan'); return tab2Set('Hunter', 'x', 'view') }, pressSave)
  row('U50.3 Plan lowered to View unseen; Kestrel\'s pick None; Save from the block, then from "▾ 142" -> each refused with the note', r.refused && r3b.refused ? 'PASS' : 'FAIL', { block: r, copy142: r3b }, [r.pic, r3b.pic])
  await tab2Set('Hunter', 'v', 'plan')
  // 4. Mako holds nothing; row under 150 with Plan; Saber gives Mako View unseen
  r = await attempt('s4-mako', async () => { await fold(s, 150, true); await tapRow(s, 'Mako', 150); await hit(s, s.page.locator(lineBtn(149, 'plan')).first(), 300) }, () => tab2Set('Mako', 150, 'view'), pressSave)
  row('U50.4 Mako holds nothing; Plan picked under "▾ 150"; Saber gives Mako View unseen; Save -> refused, Mako\'s View stands', r.refused && /v\([^)]*Mako/.test(r.tab2) ? 'PASS' : 'FAIL', r, [r.pic])
  await tab2Set('Mako', 'v', 'none')
  // 5. Ranger View -> None unseen, from "View only" and from 142
  r = await attempt('s5a-view-only', async () => { await gSet(s, 'view', true); await tapRow(s, 'Ranger', 'v'); await hit(s, s.page.locator(lineBtn(149, 'none')).first(), 300) }, () => tab2Set('Ranger', 'v', 'none'), pressSave)
  await tab2Set('Ranger', 142, 'view')
  const r5b = await attempt('s5b-copy142', async () => { await fold(s, 142, true); await tapRow(s, 'Ranger', 142); await hit(s, s.page.locator(lineBtn(149, 'none')).first(), 300) }, () => tab2Set('Ranger', 'v', 'none'), pressSave)
  row('U50.5 Ranger View -> None unseen, from "View only" and from "▾ 142" -> each refused', r.refused && r5b.refused ? 'PASS' : 'FAIL', { viewOnly: r, copy142: r5b }, [r.pic, r5b.pic])
  await tab2Set('Ranger', 142, 'view')
  // 6. a line pressed instead of Save after the unseen change
  r = await attempt('s6-line-press', async () => { await tapRow(s, 'Hunter', 'x') }, () => tab2Set('Hunter', 'x', 'view'), async () => { await hit(s, s.page.locator(lineBtn(149, 'none')).first(), 150) })
  row('U50.6 SHOW HIM: a line pressed (None) instead of Save after the unseen change -> refused the same way', 'SHOW HIM', { ...r, asBrief: r.refused }, [r.pic])
  // 7. after a refusal, the row pressed again
  const seen = await (async () => { await gSet(s, 'view', true); const at = (await rowAt(s, 'Hunter', 'v')) ? 'v' : 'x'; await tapRow(s, 'Hunter', at); const o = await openNow(s); return { at, o } })()
  row('U50.7 after the refusal, the row pressed again -> opens afresh on what he holds now (View)', seen.o?.on === 'view' ? 'PASS' : 'FAIL', seen, [await PV(s, 's7-reopened')])
  await t2.close()
})
await closeAll()
