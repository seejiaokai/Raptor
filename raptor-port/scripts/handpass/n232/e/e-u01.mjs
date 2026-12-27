// e-u01 - U01 (the world and its starting counts) and U02 (who reaches each squadron's Users page), desktop, walker E.
// World: world (e-world). node scripts/handpass/n232/e/e-u01.mjs
import { world, signIn, signOut, users, pick, go, tap, sleep, say, FACT, row, dump, close, closeAll, offered, barSq, navPages, curPage } from './e-lib.mjs'
import { st, layout, layoutText, logLayout, groups, G, foldG, panelPic, crop } from './e-more.mjs'
say('e-u01 v1')
const w = await world({ phone: false, state: st('world') })
const p = w.page
const top = () => p.evaluate(() => scrollTo(0, 0))
const heads = L => L.filter(x => x.k !== 'row' && x.k !== 'top' && x.k !== 'cols').map(x => x.k === 'rule' ? '----' : x.words)
try {
  // U01: the three pages, Saber
  await signIn(w, 'ad')
  const exp = {
    142: ['Waiting for access', 'Nobody is waiting for access.', '----', 'People · 61', '▾ From other squadrons', 'Nobody from another squadron plans or views 142.', '----', '▸ 149 · 10 people', '▸ 150 · 1 person'],
    149: ['Waiting for access', 'Nobody is waiting for access.', '----', 'People · 10', '▾ From other squadrons · 3', '▸ View only · 1 person', '----', '▸ 142 · 61 people', '▸ 150 · 1 person'],
    150: ['Waiting for access', 'Nobody is waiting for access.', '----', 'People · 1', '▾ From other squadrons · 3', '▸ View only · 2 people', '----', '▸ 142 · 61 people', '▸ 149 · 10 people'],
  }
  const named = { 142: [], 149: ['Hunter142', 'Saber142'], 150: ['Saber142'] }
  for (const n of [142, 149, 150]) {
    await pick(w, n); await users(w); await top()
    const L = await logLayout(w, 'U01 ' + n)
    const h = heads(L); const g = await groups(w)
    await foldG(w, G.vo).catch(() => {})
    const g2 = await groups(w)
    const pic = await panelPic(w, `U01-3-${n}-saber`)
    if (g2.vo?.open) await foldG(w, G.vo)
    const ok = JSON.stringify(h) === JSON.stringify(exp[n]) && JSON.stringify((g.oth?.rows || []).map(r => r.name)) === JSON.stringify(named[n])
    row(`U01-${n}`, ok ? 'PASS' : 'FAIL', { heads: h, named: g.oth?.rows.map(r => r.name), viewOnly: g2.vo?.rows.map(r => r.name + ' / ' + r.sub) }, [pic])
  }
  // U01: sign in as each of six; who and home
  const six = [['ad', 'Saber', '142'], ['ad2', 'Hunter', '142'], ['us', 'Ranger', '142'], ['ad9', 'Kestrel', '149'], ['us9', 'Osprey', '149'], ['mako', 'Mako', '150']]
  const who = []
  for (const [u, cs, home] of six) {
    await signOut(w); await signIn(w, u)
    const me = await p.evaluate(() => { const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim(); const b = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.top < 70 && r.left > 1000 && !e.children.length }).map(t).find(s => /·\s*(admin|member|master)/i.test(s)); return b || '' })
    const sq = await barSq(w)
    who.push({ u, cs, me, bar: sq, ok: (me || '').toLowerCase().includes(cs.toLowerCase()) && (sq || '').startsWith(home) })
    await p.screenshot({ path: `docs/img/handpass/2026-12-02-msq-s2-u5/e/U01-4-signin-${cs}.png`, clip: { x: 0, y: 0, width: 1536, height: 70 } })
  }
  row('U01-six', who.every(x => x.ok) ? 'PASS' : 'FAIL', who, six.map(s => `U01-4-signin-${s[1]}.png`))

  // U02: who reaches each squadron's Users page
  const expU = { ad: { 142: 'Users', 149: 'Users', 150: 'Users' }, ad2: { 142: 'Users', 149: 'Users', 150: 'none' }, us: { 142: 'none', 149: 'none', 150: 'none' },
    ad9: { 142: 'not offered', 149: 'Users', 150: 'not offered' }, us9: { 142: 'not offered', 149: 'none', 150: 'not offered' }, mako: { 142: 'not offered', 149: 'not offered', 150: 'Users' } }
  const res = []
  for (const [u, cs] of six) {
    await signOut(w); await signIn(w, u)
    if (await p.locator('#sqnMenuBtn:visible').count()) await tap(w, '#sqnMenuBtn', 500)
    const off = await offered(w)
    await p.keyboard.press('Escape'); await sleep(300)
    if (await p.locator('.sqm-row:visible').count()) { await tap(w, '#sqnMenuBtn', 400) }
    for (const n of ['142', '149', '150']) {
      const bar0 = (await barSq(w)) || ''
      const isOff = off.some(o => o.startsWith(n)) || (!off.length && bar0.startsWith(n))
      let got = off.length ? 'not offered' : 'not offered (no squadron menu)', cats = null, nav = null
      if (isOff) {
        if (off.length) await pick(w, n)
        nav = await navPages(w)
        if (nav.some(x => x.startsWith('admin:'))) {
          await go(w, 'admin'); if (await p.locator('.adm-back:visible').count()) await tap(w, '.adm-back', 500)
          cats = await p.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().split(' ')[0]))
          got = cats.some(c => /^Users/.test(c)) ? 'Users' : 'none'
          await p.screenshot({ path: `docs/img/handpass/2026-12-02-msq-s2-u5/e/U02-${cs}-${n}-admin.png` })
        } else { got = 'none'; await p.screenshot({ path: `docs/img/handpass/2026-12-02-msq-s2-u5/e/U02-${cs}-${n}-noadmin.png` }) }
      }
      res.push({ cs, n, got, want: expU[u][n], cats, nav: nav?.join(' '), ok: got.startsWith(expU[u][n]) })
    }
    res.push({ cs, offered: off })
  }
  FACT('u02', res)
  row('U02', res.filter(r => r.n).every(r => r.ok) ? 'PASS' : 'FAIL', res.filter(r => r.n).map(r => `${r.cs}@${r.n}: ${r.got}${r.ok ? '' : ' (want ' + r.want + ')'}${r.cats ? ' [' + r.cats.join(',') + ']' : ''}`), ['U02-*.png'])
  // after an admin's page with search, folds, an open row: sign out, in as Osprey
  await signOut(w); await signIn(w, 'ad9'); await users(w)
  await p.fill('#accFind', 'hun'); await sleep(500)
  await tap(w, `#accOtherList .acc-row[data-person="prowler"] .acc-tap`, 600)
  await signOut(w); await signIn(w, 'us9')
  const left = await p.evaluate(() => ({ find: !!document.querySelector('#accFind'), others: !!document.querySelector('#accOthers'), edit: !!document.querySelector('.acc-edit'), page: window.CURPAGE }))
  await p.screenshot({ path: 'docs/img/handpass/2026-12-02-msq-s2-u5/e/U02-osprey-after-kestrel.png' })
  row('U02-after', !left.others && !left.edit && !left.find ? 'PASS' : 'FAIL', left, ['U02-osprey-after-kestrel.png'])
  row('U01U02-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
} finally { dump('res-u01.json'); await close(w); await closeAll() }
