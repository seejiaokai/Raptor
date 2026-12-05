// e-s6 v1 - walker E, his PC: his answered leads read as each viewer - J64 (each viewer's own page and jumps), J65 (the
// list's counts are only ever the page he may open), J63 (a squadron picked while scrolled), J56 (counts as of today),
// J55 ("People · 0"), J66 (the fold's tag and count), J53 (the Plan line's words). Worlds: cards (and world for J53).
// Reads the page as drawn (the users-page map, the jumps, the headings); presses at the parts' own middles.
import { open, signIn, signOut, users, go, adminCat, pick, jumps, jstr, lit, line, map, compact, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, sleep, pressAt, boxOf, bringAndPress, rowSel, openRowInfo, row, dump, curPage } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J64,J65,J63,J56,J55,J66,J53').split(',')
say('e-s6 v2 (J53: Hunter on 150, Saber under 142 for Hunter)', ONLY)
const heads = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .od-head .adm-sub, #page-admin [data-fold], #page-admin h4.od-ghead, #accViewToggle')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()))
const listUnder = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump + ':' + b.textContent.replace(/\s+/g, ' ').trim()))
const navHas = s => s.page.evaluate(() => !!([...document.querySelectorAll('#topnav a[data-page="admin"]')].find(a => a.getBoundingClientRect().width > 1)))
const barSq = s => s.page.evaluate(() => (document.querySelector('#sqnMenuBtn')?.textContent || '').replace(/\s+/g, ' ').trim())
const offered = async s => { await pressAt(s, '#sqnMenuBtn', 400); const r = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await s.page.keyboard.press('Escape'); await sleep(300); return r }
const foldOpen = async (s, n) => { const st = await s.page.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-ewf', n); return b.getAttribute('aria-expanded') }, String(n)); if (st === 'false') await bringAndPress(s, `[data-ewf="${n}"]`, 500); return st }
const foldRows = (s, n) => s.page.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); const u = b?.dataset.fold; return [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].filter(r => r.getBoundingClientRect().height > 1).map(r => { const nm = r.querySelector('.acc-name'); const tag = [...r.querySelectorAll('.od-po')].filter(e => e.getBoundingClientRect().width > 1).map(e => { const q = e.getBoundingClientRect(), nr = nm.getBoundingClientRect(); return e.textContent.trim() + ' [gap ' + Math.round(q.left - (nm.childNodes[0] ? (() => { const rg = document.createRange(); rg.selectNodeContents(nm.childNodes[0]); return rg.getBoundingClientRect().right })() : nr.right)) + 'px ' + getComputedStyle(e).color + ']' }).join(''); return (nm?.childNodes[0]?.textContent.trim() || '') + (tag ? ' <' + tag + '>' : '') }) }, String(n))

if (ONLY.includes('J64') || ONLY.includes('J65')) {
  const s = await open('cards'); const P = s.page
  const out = []
  for (const [who, picks] of [['ad9', [149, 150, 142]], ['mako', [150, 149, 142]], ['ad', [142, 149, 150]], ['ad2', [142, 149, 150]], ['us', []], ['us9', []]]) {
    await signIn(s, who)
    const offers = (await boxOf(s, '#sqnMenuBtn')) ? await offered(s) : []
    const per = { who, offers, views: [] }
    for (const n of (picks.length ? picks : [null])) {
      if (n) await pick(s, n)
      const v = { pick: n, bar: await barSq(s), admin: await navHas(s) }
      if (v.admin) {
        await go(s, 'admin'); await sleep(300)
        // J65: from Squadrons (Users hidden) the list under "Users"; then Users' own headings
        await adminCat(s, 'Squadrons'); v.listOnSquadrons = await listUnder(s)
        await adminCat(s, 'Squadron config'); v.configHead = await P.evaluate(() => [...document.querySelectorAll('#page-admin h2, #page-admin h3, #page-admin .adm-pane-head')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 60)).slice(0, 3)); v.listOnConfig = await listUnder(s)
        if (who === 'ad2' && n === 150) await shot(s, 'J65-hunter-150-config')
        await adminCat(s, 'Users'); await sleep(300)
        v.listOnUsers = await listUnder(s); v.heads = await heads(s); v.lit = (await lit(s)).join('+')
        await shot(s, `J64-${who}-${n}`)
      }
      per.views.push(v); say('VIEW', who, n, J(v))
    }
    out.push(per); await signOut(s)
  }
  say('J64', J(out))
  // J64 judge: jumps People and "From other squadrons" always; Outgoing / Incoming only where the heading is drawn; order
  const issues = []
  for (const p of out) for (const v of p.views) if (v.admin && v.listOnUsers) {
    const ks = v.listOnUsers.map(x => x.split(':')[0]); const hs = v.heads.join(' | ')
    if (ks[0] !== 'people' || ks.at(-1) !== 'others') issues.push([p.who, v.pick, 'order', ks])
    if (ks.includes('outgoing') !== /^▾ Outgoing|Outgoing ·/.test(hs) && ks.includes('outgoing') !== hs.includes('Outgoing')) issues.push([p.who, v.pick, 'outgoing', hs])
    if (J(v.listOnSquadrons) !== J(v.listOnUsers)) issues.push([p.who, v.pick, 'list differs on Squadrons vs Users', v.listOnSquadrons, v.listOnUsers])
  }
  row('J64 each viewer', issues.length ? 'FAIL' : 'PASS', { issues, out: out.map(p => ({ who: p.who, offers: p.offers, views: p.views.map(v => ({ pick: v.pick, bar: v.bar, admin: v.admin, list: v.listOnUsers, heads: v.heads })) })) }, out.flatMap(p => p.views.filter(v => v.admin).map(v => `J64-${p.who}-${v.pick}.png`)))
  const k150 = out.find(p => p.who === 'ad9')?.views.find(v => v.pick === 150), h150 = out.find(p => p.who === 'ad2')?.views.find(v => v.pick === 150)
  row('J64 Kestrel on 150 (RECORD)', 'RECORD', k150, k150?.admin ? ['J64-ad9-150.png'] : [])
  row('J65 Hunter with 150 picked (RECORD, SHOW HIM)', 'SHOW HIM', h150, ['J65-hunter-150-config.png'])
  row('J65 list = the page he gets', issues.some(i => /differs/.test(i[2])) ? 'FAIL' : 'PASS', out.map(p => ({ who: p.who, views: p.views.map(v => ({ pick: v.pick, squadrons: v.listOnSquadrons, config: v.listOnConfig, users: v.listOnUsers })) })))
  say('errs', s.errs); await done(s)
}

if (ONLY.includes('J63')) {
  const s = await open('cards'); const P = s.page
  await signIn(s, 'ad2'); await users(s); await toFoot(s)
  const a = { lit: (await lit(s)).join('+'), list: await listUnder(s) }
  await pick(s, 149); await sleep(500)
  const b = { page: await curPage(s), bar: await barSq(s), list: await listUnder(s), heads: await heads(s), lit: (await lit(s)).join('+'), y: await P.evaluate(() => Math.round(scrollY)) }
  await shot(s, 'J63-1-hunter-149')
  await pick(s, 150); await sleep(500)
  const c = { page: await curPage(s), bar: await barSq(s), list: await listUnder(s), heads: await heads(s), title: await P.evaluate(() => [...document.querySelectorAll('#page-admin h2, #page-admin .adm-pane-head, #page-admin h3')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)).slice(0, 3)), admin: await navHas(s) }
  await shot(s, 'J63-2-hunter-150')
  await signOut(s); await signIn(s, 'ad'); await users(s); await pick(s, 150); await sleep(500)
  const d = { list: await listUnder(s), heads: await heads(s), lit: (await lit(s)).join('+') }
  await shot(s, 'J63-3-saber-150')
  say('J63', J({ a, b, c, d }))
  row('J63 a squadron picked while scrolled', b.list.length && !b.list.some(x => /outgoing/.test(x)) && /People 9/.test(b.list.join()) && /Outgoing 1/.test(d.list.join()) ? 'RECORD' : 'FAIL', { at142foot: a, hunter149: b, hunter150: c, saber150: d }, ['J63-1-hunter-149.png', 'J63-2-hunter-150.png', 'J63-3-saber-150.png'])
  say('errs', s.errs); await done(s)
}

if (ONLY.includes('J56') || ONLY.includes('J55') || ONLY.includes('J66')) {
  const s = await open('cards'); const P = s.page
  await signIn(s, 'ad'); await go(s, 'admin'); await adminCat(s, 'Squadrons'); await sleep(300)
  const sq = await P.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => e.children.length === 0 && /^\d{3} · \d+ (people|person)$/.test(e.textContent.replace(/\s+/g, ' ').trim())).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  await shot(s, 'J56-1-squadrons')
  await adminCat(s, 'Users'); await toFoot(s)
  const h142 = await heads(s)
  await foldOpen(s, 149); const f149 = await foldRows(s, 149); await shot(s, 'J56-2-142-fold-149')
  await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('heron', { delay: 40 }); await sleep(500)
  const heronHeads = await heads(s); const heronMap = compact(await map(s)); await shot(s, 'J56-3-heron-typed')
  await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(400)
  await pressAt(s, '#accFilter', 400)
  await P.evaluate(() => { const b = [...document.querySelectorAll('.od-fpanel button')].find(b => /^Pilots$/.test(b.textContent.trim())); b?.setAttribute('data-ewp', '1') }); await pressAt(s, '[data-ewp="1"]', 400)
  await P.keyboard.press('Escape'); await sleep(300); const pilotHeads = await heads(s)
  await pressAt(s, '#accFilter', 400); await P.evaluate(() => { const b = [...document.querySelectorAll('.od-fpanel button')].find(b => /^Clear all$/.test(b.textContent.trim())); b?.setAttribute('data-ewc', '1') }); await pressAt(s, '[data-ewc="1"]', 300); await P.keyboard.press('Escape'); await sleep(300)
  const out56 = { squadrons: sq, h142, fold149: f149, heronHeads, heronMap, pilotHeads }
  // J55 and J66: Mako on 150
  await signOut(s); await signIn(s, 'mako'); await users(s)
  const m = compact(await map(s)), mh = await heads(s), mj = await listUnder(s)
  const gaps = await P.evaluate(() => { const ph = document.getElementById('accPeopleHead'), oh = document.getElementById('accOutHead'); const heads = ph.parentElement.querySelectorAll('.od-cols, .acc-cols'); const lastHead = [...document.querySelectorAll('#page-admin .od-cols, #page-admin .acc-colhead, #page-admin [class*="cols"]')].filter(e => e.getBoundingClientRect().height > 1 && e.getBoundingClientRect().top < oh.getBoundingClientRect().top).pop(); return { peopleHead: Math.round(ph.getBoundingClientRect().top), colsFoot: lastHead ? Math.round(lastHead.getBoundingClientRect().bottom) : null, colsCls: lastHead?.className, outHead: Math.round(oh.getBoundingClientRect().top), nobody: [...document.querySelectorAll('#accNoMatch')].filter(e => e.getBoundingClientRect().height > 1).length } })
  await shot(s, 'J55-1-mako-150')
  await pressAt(s, '#page-admin .adm-jumps [data-jump="people"]', 0); await settle(s); const L = await line(s); await shot(s, 'J55-2-people0-pressed')
  await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('zzqq', { delay: 30 }); await sleep(500); const z = compact(await map(s)); await shot(s, 'J55-3-zzqq')
  await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(400)
  await toFoot(s); await foldOpen(s, 149); const mf149 = await foldRows(s, 149); await shot(s, 'J66-1-mako-149-fold')
  await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('heron', { delay: 30 }); await sleep(500); const mh2 = compact(await map(s)); await shot(s, 'J66-2-mako-heron')
  await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(400)
  await signOut(s); await signIn(s, 'ad9'); await users(s); const k = { heads: await heads(s), list: await listUnder(s) }; await shot(s, 'J56-4-kestrel-149')
  say('J56', J(out56)); say('J55', J({ m, mh, mj, gaps, peopleStop: { head: L.heads.people?.top, line: L.line }, z })); say('J66', J({ mf149, mh2, k }))
  row('J56 counts as of today', 'RECORD', { ...out56, kestrel149: k }, ['J56-1-squadrons.png', 'J56-2-142-fold-149.png', 'J56-3-heron-typed.png', 'J56-4-kestrel-149.png'])
  row('J56 the tag gap (SHOW HIM)', 'SHOW HIM', { fold149: f149 }, ['J56-2-142-fold-149.png'])
  row('J55 People · 0 (Mako, 150)', 'RECORD', { map: m, heads: mh, jumps: mj, gaps, peopleStop: { head: L.heads.people?.top, line: L.line }, zzqq: z }, ['J55-1-mako-150.png', 'J55-2-people0-pressed.png', 'J55-3-zzqq.png'])
  row('J66 Mako told the day Heron joins 149 (SHOW HIM)', 'SHOW HIM', { fold149: mf149, heron: mh2 }, ['J66-1-mako-149-fold.png', 'J66-2-mako-heron.png'])
  say('errs', s.errs); await done(s)
}

if (ONLY.includes('J53')) {
  const s = await open('world'); const P = s.page
  const planWords = () => P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; return [...ed.querySelectorAll('*')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /access|admins|Plan/.test(e.textContent)).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter((t, i, a) => a.indexOf(t) === i) })
  const out = []
  await signIn(s, 'ad'); await users(s)
  for (const [pg, fold, cs] of [[142, 149, 'Kestrel'], [149, 142, 'Hunter'], [150, 142, 'Hunter']]) {
    if (pg !== 142) await pick(s, pg); await adminCat(s, 'Users'); await toTop(s)
    await foldOpen(s, fold)
    const sel = await P.evaluate(({ fold, cs }) => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + fold + '\\b').test(b.textContent.trim())); const u = b?.dataset.fold; const r = [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); if (!r) return null; r.setAttribute('data-ewr', cs); return `.acc-row[data-ewr="${cs}"] .acc-tap` }, { fold, cs })
    if (!sel) { out.push({ pg, cs, none: true }); continue }
    await bringAndPress(s, sel, 600)
    const pl = await P.evaluate(pg => { const b = document.querySelector(`#page-admin .acc-edit [aria-label="Access to ${pg}"] button[data-line="plan"]`); if (!b) return false; return true }, pg)
    if (pl) await bringAndPress(s, `#page-admin .acc-edit [aria-label="Access to ${pg}"] button[data-line="plan"]`, 400)
    const w = await planWords(); await shot(s, `J53-saber-${pg}-${cs}`)
    out.push({ pg, cs, planOffered: pl, words: w })
    await P.keyboard.press('Escape'); await sleep(300)
  }
  await signOut(s); await signIn(s, 'ad2'); await pick(s, 149); await users(s); await toTop(s); await foldOpen(s, 142)
  const sel = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*142\b/.test(b.textContent.trim())); const u = b?.dataset.fold; const r = [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Saber'); if (!r) return null; r.setAttribute('data-ewr', 'R'); return '.acc-row[data-ewr="R"] .acc-tap' })
  let hunter = null
  if (sel) { await bringAndPress(s, sel, 600); const pl = !!(await boxOf(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="plan"]')); if (pl) await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="plan"]', 400); hunter = { planOffered: pl, words: await planWords(), row: await openRowInfo(s) }; await shot(s, 'J53-hunter-149-Saber') }
  say('J53', J({ out, hunter }))
  const want = n => `Full access to ${n}, every page, except making its admins, changing their sign-ins or who has Plan.`
  const ok = out.filter(o => !o.none).every(o => (o.words || []).includes(want(o.pg)))
  row('J53 the Plan line (Saber, 142/149/150)', ok ? 'PASS' : 'FAIL', out, out.map(o => `J53-saber-${o.pg}-${o.cs}.png`))
  row('J53 Hunter on 149 (RECORD)', 'RECORD', hunter, ['J53-hunter-149-Saber.png'])
  say('errs', s.errs); await done(s)
}
dump('s6.json'); await closeAll()
