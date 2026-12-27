// n232 d-s1 v1 (chat 232, walker D, 2 Dec 26) - U01, U03, U04, U05 on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s1.mjs   [ONLY=U03,...]  (from raptor-port/)
import { sc, P, PE, PB, M, OR, rowInfo, folds, say, sleep, J, row, hit, vis, users, pick, signIn, signOut, as, barSq, badge, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, shot } from './d-sc.mjs'
say('n232 d-s1 v1')
const T142 = 'TOP[|Filter|add] / WAITING / NOWAIT / RULE / HEAD:People · 61 / COLS'
const want149 = 'G:▾ From other squadrons · 3 / x(Hunter[142],Saber[142]) / VO:▸ View only · 1 person / RULE / FOLD:▸ 142 · 61 people / FOLD:▸ 150 · 1 person'
const want150 = 'G:▾ From other squadrons · 3 / x(Saber[142]) / VO:▸ View only · 2 people / RULE / FOLD:▸ 142 · 61 people / FOLD:▸ 149 · 10 people'
const want142 = 'G:▾ From other squadrons / OTHERNONE:Nobody from another squadron plans or views 142. / RULE / FOLD:▸ 149 · 10 people / FOLD:▸ 150 · 1 person'
const tail = c => c.slice(c.indexOf('G:▾ From') >= 0 ? c.indexOf('G:▾ From') : 0)

// ---------------- U01: the world and its starting counts (the step-3 block was read by d-world's baseWorld; its pictures U01-1, U01-2)
await sc('U01', 'world', 'ad', 142, async s => {
  s.n = 2
  const res = {}
  for (const n of [142, 149, 150]) {
    await pick(s, n); await users(s)
    const { c } = await M(s, 'saber ' + n)
    res[n] = c
    await P(s, `saber-on-${n}`)
  }
  const ok142 = res[142].startsWith(T142) && res[142].endsWith(want142) && !/Archived|Outgoing|Incoming|View only/.test(res[142])
  const ok149 = res[149].includes('HEAD:People · 10 / COLS / p(Condor,Falcon,Gannet,Harrier,Heron,Kestrel,Merlin,Osprey,Raven,Shrike) / ' + want149)
  const ok150 = res[150].includes('HEAD:People · 1 / COLS / p(Mako) / ' + want150)
  row('U01 headings 142/149/150 (Saber)', ok142 && ok149 && ok150 ? 'PASS' : 'FAIL', res, [`U01-3-saber-on-142.png`, `U01-4-saber-on-149.png`, `U01-5-saber-on-150.png`])
  const who = {}
  for (const u of ['ad', 'ad2', 'us', 'ad9', 'us9', 'mako']) {
    await as(s, u)
    who[u] = { bar: await barSq(s), badge: await badge(s), name: await s.page.evaluate(() => [...document.querySelectorAll('#whoName, .who-name, #userName, .topbar .who, #roleBadge')].map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' | ')) }
    await PV(s, `signed-in-${u}`)
  }
  row('U01 the six sign-ins (home squadron, who)', 'RECORD', who, ['U01-6..11-signed-in-*.png'])
})
async function PV(s, what) { return shot(s, `${s.id}-${++s.n}-${what}`) }

// ---------------- U03: the three pages read before touching anything
await sc('U03', 'world', 'ad', 142, async s => {
  let { c } = await M(s, '142 saber')
  const torch = await rowAt(s, 'Torch', 'p')
  const ti = torch ? await rowInfo(s, torch.sel) : null
  await P(s, '142-saber')
  row('U03.1 142 as Saber', c.startsWith(T142) && c.endsWith(want142) && !/Outgoing|Incoming|View only|Archived/.test(c) ? 'PASS' : 'FAIL', c, ['U03-1-142-saber.png'])
  row('U03.1 Torch on 142 People: his tag (RECORD)', 'RECORD', ti, [])
  if (torch) { await s.page.locator(torch.sel).scrollIntoViewIfNeeded(); await PE(s, 'torch-row', torch.sel) }
  // 2. fold the empty block
  const b0 = await rowInfo(s, '#accOtherHead')
  await gTap(s, 'other')
  ;({ c } = await M(s, '142 block folded'))
  const pic2 = await PB(s, 'block-folded', '#accOtherHead', '[data-testid="acc-folds"]')
  row('U03.2 142 block folded: "▸ From other squadrons", no count, grey line hidden', /G:▸ From other squadrons \/ RULE/.test(c) && !/OTHERNONE/.test(c) ? 'PASS' : 'FAIL', c, [pic2])
  await gTap(s, 'other')
  ;({ c } = await M(s, '142 block unfolded'))
  // 3. Pilots tick: the empty block keeps its grey line
  await tick(s, 'seat', 'Pilots')
  ;({ c } = await M(s, '142 pilots'))
  const pic3 = await PB(s, 'pilots-block', '#accOtherHead', '[data-testid="acc-folds"]')
  row('U03.3 142 Pilots ticked: empty block keeps grey line, no "Nobody matches."', /G:▾ From other squadrons \/ OTHERNONE/.test(c) && !/GNOMATCH/.test(c) ? 'PASS' : 'FAIL', c, [pic3])
  await clearTicks(s)
  // Hunter on 142
  await as(s, 'ad2'); if ((await barSq(s)) !== '142') await pick(s, 142); await users(s)
  ;({ c } = await M(s, '142 hunter'))
  await P(s, '142-hunter')
  row('U03.1 142 as Hunter', c.startsWith(T142) && c.endsWith(want142) ? 'PASS' : 'FAIL', c, [`U03-${s.n}-142-hunter.png`])
  // 4. 149 Kestrel; 150 Mako
  await as(s, 'ad9'); await users(s)
  ;({ c } = await M(s, '149 kestrel'))
  await P(s, '149-kestrel')
  row('U03.4 149 as Kestrel', c.includes('HEAD:People · 10 / COLS / p(Condor,Falcon,Gannet,Harrier,Heron,Kestrel,Merlin,Osprey,Raven,Shrike) / ' + want149) ? 'PASS' : 'FAIL', c, [`U03-${s.n}-149-kestrel.png`])
  // 5 on 149: open and fold every fold once
  const f149 = []
  for (const g of ['other', 'view']) { await gTap(s, g); f149.push(g + ':' + (await gOpen(s, g))); await gTap(s, g); f149.push(g + ':' + (await gOpen(s, g))) }
  for (const n of [142, 150]) { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('' + n) }).first(); await hit(s, b, 400); f149.push(n + ':' + await b.getAttribute('aria-expanded')); await hit(s, b, 400); f149.push(n + ':' + await b.getAttribute('aria-expanded')) }
  ;({ c } = await M(s, '149 after folds'))
  row('U03.5 149: every fold opens and folds; nobody of the block on People', f149.join(',') === 'other:false,other:true,view:true,view:false,142:true,142:false,150:true,150:false' && !/p\([^)]*(Hunter|Saber|Ranger)/.test(c) ? 'PASS' : 'FAIL', { f149, c }, [])
  await as(s, 'mako'); await users(s)
  ;({ c } = await M(s, '150 mako'))
  await P(s, '150-mako')
  row('U03.4 150 as Mako', c.includes('HEAD:People · 1 / COLS / p(Mako) / ' + want150) ? 'PASS' : 'FAIL', c, [`U03-${s.n}-150-mako.png`])
  await gTap(s, 'view')
  ;({ c } = await M(s, '150 view only open'))
  const h = await rowAt(s, 'Hunter', 'v'), r = await rowAt(s, 'Ranger', 'v')
  const hi = h && await rowInfo(s, h.sel), ri = r && await rowInfo(s, r.sel)
  const pic4 = await PB(s, 'view-only-open', '#accOtherHead', '#accViewOnly')
  row('U03.4 150 View only opened: Hunter then Ranger, grey 142, their lines', hi && ri && /v\(Hunter\[142\],Ranger\[142\]\)/.test(c) && hi.sub === 'Pilot · CAT IP · admin · also views 150' && /also views 150$/.test(ri.sub) ? 'PASS' : 'FAIL', { hi, ri, c }, [pic4])
  await gTap(s, 'view')
  const f150 = []
  for (const g of ['other', 'view']) { await gTap(s, g); f150.push(g + ':' + (await gOpen(s, g))); await gTap(s, g); f150.push(g + ':' + (await gOpen(s, g))) }
  for (const n of [142, 149]) { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('' + n) }).first(); await hit(s, b, 400); f150.push(n + ':' + await b.getAttribute('aria-expanded')); await hit(s, b, 400); f150.push(n + ':' + await b.getAttribute('aria-expanded')) }
  row('U03.5 150: every fold opens and folds', f150.join(',') === 'other:false,other:true,view:true,view:false,142:true,142:false,149:true,149:false' ? 'PASS' : 'FAIL', f150, [])
  // 6. Mako presses his own row
  const me = await rowAt(s, 'Mako', 'p'); const mi = await rowInfo(s, me.sel)
  await s.page.locator(me.sel + ' .acc-tap').click({ force: true, timeout: 3000 }).catch(e => say('  own row press refused by the browser:', String(e).slice(0, 80)))
  await sleep(500)
  const o = await openRow(s)
  await PE(s, 'mako-own-row', me.sel)
  row('U03.6 Mako presses his own row: nothing opens', !o ? 'PASS' : 'FAIL', { mi, opened: o }, [`U03-${s.n}-mako-own-row.png`])
  // Saber on 150 (the table names him a viewer of 150)
  await as(s, 'ad'); await pick(s, 150); await users(s)
  ;({ c } = await M(s, '150 saber'))
  await P(s, '150-saber')
  row('U03.4 150 as Saber', c.includes('HEAD:People · 1 / COLS / p(Mako) / ' + want150) ? 'PASS' : 'FAIL', c, [`U03-${s.n}-150-saber.png`])
})

// ---------------- U04: the block, page x viewer
async function block(s, label) {
  const { c } = await M(s, label)
  await gSet(s, 'view', true)
  const m = await map(s)
  const rows = m.toks.filter(k => /^[xv]:/.test(k))
  const infos = []
  for (const k of rows) { const [w, rest] = [k[0], k.slice(2)]; const cs = rest.replace(/\[.*|\{.*|<.*|\(.*/g, ''); const r = await rowAt(s, cs, w); infos.push({ w, ...(await rowInfo(s, r.sel)) }) }
  const pic = await PB(s, label.replace(/\s+/g, '-'), '#accOtherHead', '#accOthers')
  await gSet(s, 'view', false)
  return { c, rows, infos, pic }
}
const clean = i => !/@|mail|no sign-in/i.test(i.text) && !i.tag && !i.badge && i.chip === '142'
await sc('U04', 'world', 'ad9', 149, async s => {
  let b = await block(s, 'kestrel-149')
  row('U04 149/Kestrel: Hunter, Saber; View only Ranger "1 person"; "· 3"; no own row', b.rows.join(',') === 'x:Hunter[142],x:Saber[142],v:Ranger[142]' && /G:▾ From other squadrons · 3/.test(b.c) && /View only · 1 person/.test(b.c) && b.infos.every(clean) ? 'PASS' : 'FAIL', b.infos, [b.pic])
  await as(s, 'ad2'); await pick(s, 149); await users(s)
  b = await block(s, 'hunter-149')
  const hu = b.infos.find(i => i.name === 'Hunter')
  row('U04 149/Hunter: Hunter "you", cannot open; Saber; Ranger; "· 3"', b.rows.join(',') === 'x:Hunter[142],x:Saber[142],v:Ranger[142]' && hu?.disabled && /you/.test(hu.nameAll + hu.text) && b.infos.every(clean) ? 'PASS' : 'FAIL', b.infos, [b.pic])
  // his copy under "▸ 142"
  const f = vis(s, '#page-admin [data-fold]').filter({ hasText: /142/ }).first(); await hit(s, f, 500)
  const hc = await rowAt(s, 'Hunter', 142); const hci = hc && await rowInfo(s, hc.sel)
  if (hc) await PE(s, 'hunter-copy-under-142', hc.sel)
  row('U04 149/Hunter: his copy under "▾ 142" wears "you", cannot open', hci?.disabled && /you/.test(hci.nameAll + hci.text) ? 'PASS' : 'FAIL', hci, [`U04-${s.n}-hunter-copy-under-142.png`])
  await hit(s, f, 400)
  await as(s, 'ad'); await pick(s, 149); await users(s)
  b = await block(s, 'saber-149')
  const sa = b.infos.find(i => i.name === 'Saber')
  row('U04 149/Saber: Hunter, Saber "you" cannot open; Ranger; "· 3"', b.rows.join(',') === 'x:Hunter[142],x:Saber[142],v:Ranger[142]' && sa?.disabled && /you/.test(sa.nameAll + sa.text) && b.infos.every(clean) ? 'PASS' : 'FAIL', b.infos, [b.pic])
  await pick(s, 150); await users(s)
  b = await block(s, 'saber-150')
  const sa2 = b.infos.find(i => i.name === 'Saber')
  row('U04 150/Saber: Saber "you"; View only Hunter, Ranger', b.rows.join(',') === 'x:Saber[142],v:Hunter[142],v:Ranger[142]' && sa2?.disabled && /you/.test(sa2.nameAll + sa2.text) && b.infos.every(clean) ? 'PASS' : 'FAIL', b.infos, [b.pic])
  await pick(s, 142); await users(s)
  let { c } = await M(s, '142 saber')
  const p1 = await PB(s, 'saber-142', '#accOtherHead', '#accOthers')
  row('U04 142/Saber: the grey line, no count', /G:▾ From other squadrons \/ OTHERNONE/.test(c) ? 'PASS' : 'FAIL', c, [p1])
  await as(s, 'ad2'); await users(s)
  ;({ c } = await M(s, '142 hunter'))
  const p2 = await PB(s, 'hunter-142', '#accOtherHead', '#accOthers')
  row('U04 142/Hunter: the grey line, no count', /G:▾ From other squadrons \/ OTHERNONE/.test(c) ? 'PASS' : 'FAIL', c, [p2])
  await as(s, 'mako'); await users(s)
  b = await block(s, 'mako-150')
  row('U04 150/Mako: Saber; View only Hunter, Ranger "2 people"; "· 3"; no own', b.rows.join(',') === 'x:Saber[142],v:Hunter[142],v:Ranger[142]' && /View only · 2 people/.test(b.c) && b.infos.every(clean) ? 'PASS' : 'FAIL', b.infos, [b.pic])
})

// ---------------- U05: what an opened block row holds, per viewer
await sc('U05', 'world', 'ad9', 149, async s => {
  await tapRow(s, 'Hunter', 'x')
  let o = await OR(s, 'kestrel hunter')
  const h = await rowAt(s, 'Hunter', 'x'); const hi = await rowInfo(s, h.sel)
  let pic = await PE(s, 'kestrel-opens-hunter', h.sel)
  const btnTxt = (o?.btns || []).join(' ')
  row('U05.1 Kestrel opens Hunter: 149 None/View/Plan, Plan lit, the grey line, Save, Cancel; no Edit on 142; grey 142 kept; no sign-in box, Role, Suspend, Enable, Archive, Delete',
    o && o.lines.length === 1 && o.lines[0].sq === '149' && o.lines[0].on === 'plan' && /Full access to 149, every page: its schedule and publishing, its settings, its people and their sign-ins\./.test(o.text) && /Save/.test(btnTxt) && /Cancel/.test(btnTxt) && !/Edit on/.test(o.text) && hi.chip === '142' && !o.inputs.length && !/Role|Suspend|Enable|Archive|Delete/.test(btnTxt) ? 'PASS' : 'FAIL', { o, chip: hi.chip }, [pic])
  await hit(s, '#accEdCancel', 400)
  await tapRow(s, 'Saber', 'x')
  o = await OR(s, 'kestrel saber')
  const sb = await rowAt(s, 'Saber', 'x')
  pic = await PE(s, 'kestrel-opens-saber', sb.sel)
  const saveB = vis(s, '#accEdSave')
  const saveOn = await saveB.count() ? !(await saveB.first().isDisabled()) : false
  let note = ''
  if (saveOn) { await hit(s, '#accEdSave', 200); note = await waitNote(s, 2000) }
  await sleep(400)
  const after = await openRow(s)
  const pic2 = await PE(s, 'kestrel-saber-after-save', sb.sel)
  row('U05.2 Kestrel opens Saber: "149" "Full access", nothing to pick', o && /149/.test(o.text) && /Full access/.test(o.text) && !(o.lines[0]?.on) ? 'PASS' : 'FAIL', o, [pic])
  row('U05.2 SHOW HIM: Save offered with nothing to save on Saber\'s row — pressed', 'SHOW HIM', { saveOffered: saveOn, note, rowAfter: after ? 'still open' : 'closed' }, [pic, pic2])
  if (after) await hit(s, '#accEdCancel', 300)
  await gSet(s, 'view', true)
  await tapRow(s, 'Ranger', 'v')
  o = await OR(s, 'kestrel ranger')
  const rg = await rowAt(s, 'Ranger', 'v')
  pic = await PE(s, 'kestrel-opens-ranger', rg.sel)
  const plan = o?.lines?.[0]
  const planOff = await s.page.locator(lineBtn(149, 'plan')).first().isDisabled().catch(() => null)
  row('U05.3 Kestrel opens Ranger: View lit; Plan greyed "Plan is for admins only."', plan?.on === 'view' && planOff && /Plan is for admins only\./.test(o.text) ? 'PASS' : 'FAIL', { o, planOff }, [pic])
  await hit(s, '#accEdCancel', 300)
  // 4. Hunter (149 picked)
  await as(s, 'ad2'); await pick(s, 149); await users(s)
  await gSet(s, 'view', true)
  await tapRow(s, 'Ranger', 'v')
  o = await OR(s, 'hunter ranger')
  pic = await PE(s, 'hunter-opens-ranger', (await rowAt(s, 'Ranger', 'v')).sel)
  row('U05.4 Hunter opens Ranger: the same line, and "Edit on 142 →"', o?.lines?.[0]?.on === 'view' && /Plan is for admins only\./.test(o.text) && /Edit on 142 →/.test(o.text) ? 'PASS' : 'FAIL', o, [pic])
  await hit(s, '#accEdCancel', 300)
  await tapRow(s, 'Saber', 'x')
  o = await OR(s, 'hunter saber')
  pic = await PE(s, 'hunter-opens-saber', (await rowAt(s, 'Saber', 'x')).sel)
  row('U05.4 Hunter opens Saber: "Edit on 142 →"', /Edit on 142 →/.test(o?.text || '') ? 'PASS' : 'FAIL', o, [pic])
  await hit(s, '#accEdCancel', 300)
  // 5. Saber (149 picked) opens Hunter
  await as(s, 'ad'); await pick(s, 149); await users(s)
  await tapRow(s, 'Hunter', 'x')
  o = await OR(s, 'saber hunter')
  pic = await PE(s, 'saber-opens-hunter', (await rowAt(s, 'Hunter', 'x')).sel)
  row('U05.5 Saber opens Hunter in the block: the access line and "Edit on 142 →"', o?.lines?.[0]?.sq === '149' && o.lines[0].on === 'plan' && /Edit on 142 →/.test(o.text) ? 'PASS' : 'FAIL', o, [pic])
})
await closeAll()
