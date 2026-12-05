// q-u41 - U41 on the phone: rows measured in every group. Set-up: four-out, then Osprey posted out SANS 11 Jan 27 (the
// Leave War's posting sheet); "View only" and "▾ 142" open. Signed in: Kestrel on 149. node scripts/handpass/n232/q/q-u41.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, sleep, say, FACT, lay, laySay, layShort, close, closeAll, TMP, OUT, shot, folder, row, dump, postOut, foldUnit, foldSel, GH } from './q-lib.mjs'
say('q-u41 v1')
folder('U41')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'fourout.json'), 'utf8')) })
const p = w.page
try {
  await signIn(w, 'ad9')
  const po = await postOut(w, 'Osprey', 'sans', '2027-01-11')
  await users(w)
  await tap(w, GH.VO, 500)
  const u = await foldUnit(w, 142); await tap(w, foldSel(u), 700)
  await p.evaluate(() => scrollTo(0, 0)); await sleep(300)
  const m = await p.evaluate(() => {
    const vis = e => e && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().width > 1
    const R = e => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left * 10) / 10, r: Math.round(r.right * 10) / 10, t: Math.round(r.top + scrollY), b: Math.round(r.bottom + scrollY), h: Math.round(r.height * 10) / 10, cx: Math.round((r.left + r.width / 2) * 10) / 10, cy: Math.round((r.top + r.height / 2 + scrollY) * 10) / 10 } }
    const heads = [...document.querySelectorAll('#page-admin .acc-cols span, #page-admin [class*="cols"] > *')].filter(vis).map(e => ({ t: e.textContent.trim(), ...R(e) }))
    const grp = e => e.closest('#accOutList') ? 'OUT' : e.closest('#accInList') ? 'IN' : e.closest('#accOtherList') ? 'OTH' : e.closest('#accViewList') ? 'VO' : e.closest('[data-testid="acc-groups"]') ? 'PEO' : e.closest('[data-unit]') ? 'F142' : '?'
    const rows = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].filter(vis).map(e => {
      const nm = e.querySelector('.acc-name'), sub = e.querySelector('.acc-sub'), tag = e.querySelector('.od-po'), you = e.querySelector('.acc-tag.you'), sq = e.querySelector('.acc-sqn')
      const dots = [...e.querySelectorAll('.od-c')].filter(vis).map(d => R(d.querySelector('i') || d))
      const rw = e.querySelector('.od-rw')
      const tapB = e.querySelector('.acc-tap')
      const cs = nm ? (() => { const rg = document.createRange(); rg.selectNodeContents(nm.childNodes[0]); const r = rg.getBoundingClientRect(); return { l: Math.round(r.left * 10) / 10, cy: Math.round(r.top + r.height / 2 + scrollY) } })() : null
      const subL = sub ? (() => { const rg = document.createRange(); rg.selectNodeContents(sub.firstChild || sub); const r = rg.getClientRects()[0]; return r ? Math.round(r.left * 10) / 10 : null })() : null
      const ruleB = parseFloat(getComputedStyle(e).borderBottomWidth) || 0
      return { g: grp(e), name: (nm?.childNodes[0]?.textContent || '').trim(), row: R(e), tapH: tapB ? Math.round(tapB.getBoundingClientRect().height * 10) / 10 : null, cs, subL, sq: sq ? R(sq) : null, tag: tag ? { ...R(tag), t: tag.textContent.trim() } : null, you: you ? R(you) : null, dots, role: rw ? R(rw) : null, rule: ruleB + 'px ' + getComputedStyle(e).borderBottomColor }
    })
    const pills = [...document.querySelectorAll('#accViewToggle, #page-admin [data-fold], #accArchToggle')].filter(vis).map(e => ({ t: e.textContent.trim(), ...R(e) }))
    return { heads, rows, pills, wide: document.documentElement.scrollWidth, vw: innerWidth }
  })
  FACT('u41.measure', m)
  const pick = g => m.rows.filter(r => r.g === g)
  const by = (g, n) => m.rows.find(r => r.g === g && r.name === n)
  const kinds = { people: by('PEO', 'Condor'), peopleSignin: by('PEO', 'Kestrel'), outNoSignin: by('OUT', 'Raven'), outSignin: by('OUT', 'Osprey'), incoming: by('IN', 'Heron'), blockNamed: by('OTH', 'Hunter'), viewOnly: by('VO', 'Ranger'), fold142: pick('F142')[0] }
  const lefts = Object.fromEntries(Object.entries(kinds).map(([k, r]) => [k, r ? { cs: r.cs?.l, sub: r.subL, h: r.row.h, tapH: r.tapH } : null]))
  const sinHead = m.heads.find(h => /Sign-in/i.test(h.t)), rosHead = m.heads.find(h => /Roster/i.test(h.t))
  const dotCols = m.rows.filter(r => r.dots.length === 2).map(r => ({ n: r.g + ':' + r.name, d1: r.dots[0].cx, d2: r.dots[1].cx }))
  const tagOwnLine = m.rows.filter(r => r.tag).map(r => ({ n: r.g + ':' + r.name, tagTop: r.tag.t, subTop: r.cs?.cy, tagR: r.tag.r, firstDotL: r.dots[0]?.l, overDots: r.dots.length ? r.tag.r > r.dots[0].l - 2 && r.tag.b > r.dots[0].t : false }))
  const youOver = m.rows.filter(r => r.you).map(r => ({ n: r.g + ':' + r.name, youR: r.you.r, dotL: r.dots[0]?.l, over: r.dots.length ? r.you.r > r.dots[0].l - 2 && Math.abs(r.you.cy - r.dots[0].cy) < 10 : false }))
  const sqnLine = m.rows.filter(r => r.sq).map(r => ({ n: r.g + ':' + r.name, sqCy: r.sq.cy, csCy: r.cs?.cy }))
  const pillHs = m.pills.map(x => x.t + ':' + x.h)
  const csL = new Set(Object.values(lefts).filter(Boolean).map(x => x.cs))
  const pics = []
  for (const [k, sel] of [['people-out-in', '#accOutgoing'], ['block-viewonly', '#accOthers'], ['f142', `[data-unit="${u}"]`]]) {
    await p.locator(sel).first().evaluate(e => e.scrollIntoView({ block: 'center' })); await sleep(200)
    pics.push(await shot(w, `U41-${k}`, null, true))
  }
  const sameH = { outNoSigninVsPeople: [kinds.outNoSignin?.row.h, kinds.people?.row.h], outSigninVsPeopleSignin: [kinds.outSignin?.row.h, kinds.peopleSignin?.row.h], incomingVsPeople: [kinds.incoming?.row.h, kinds.people?.row.h] }
  const ok = csL.size === 1 && dotCols.every(d => Math.abs(d.d1 - dotCols[0].d1) < 1 && Math.abs(d.d2 - dotCols[0].d2) < 1) && !tagOwnLine.some(t => t.overDots) && !youOver.some(y => y.over) && m.wide <= m.vw && sqnLine.every(s => Math.abs(s.sqCy - s.csCy) < 4)
  row('U41 rows measured in every group (phone)', ok ? 'PASS' : 'CHECK', { posting: po.line, lefts, csLeftEdges: [...csL], colHeads: { signin: sinHead?.cx, roster: rosHead?.cx }, dotCols, sameH, tagOwnLine, youOver, sqnLine, pillHs, rules: [...new Set(m.rows.map(r => r.rule))], wide: m.wide, vw: m.vw }, pics)
  say('ERRS', JSON.stringify(w.errs))
  dump('q-u41.json')
} finally { await close(w); await closeAll() }
