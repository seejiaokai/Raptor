// p-s14 - walker P (phone 402, WebKit, touch), D3004-D3007 walk: S14 (the gap on the phone - S13's states a-j measured
// here, the keyboard, 390 and 430 wide, the two changes in one press) and Astra's A11-A13 (the foot and back, Give access
// opened and shut, the Add form's fields). Every gap is read from the elements' boxes. ONLY=S14,A11,A12,A13
import { say, FACT, close, closeAll, sleep, shot, dump, tap, users, pick } from './p-lib.mjs'
import { ck, rec } from './p-more.mjs'
import { openAs, six, lineId, tapLine, tickSet, tickOnly, gap, shotTop, typeFind, pressV, showOf, headOf, toEnd } from './p-wlib.mjs'
say('p-s14 v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const near = (v, want, tol = 1) => v != null && Math.abs(v - want) <= tol
/* 18 to the box, about 23 to the words on a phone (D3006) */
/* (the words measured on their ink - the top of the drawn letters; the text's line box top is printed beside it as `words`) */
const at18 = g => !!g?.nomatch && g.first === 'accNoMatch' && near(g.nomatch.box, 18) && near(g.nomatch.ink, 23, 1.5)
const ctrlKey = g => (g?.ctrl || []).map(c => `${c.id}@${Math.round(c.x)},${Math.round(c.y)} ${Math.round(c.w)}x${Math.round(c.h)}`).join(' ; ')
let REF = null

if (run('S14')) {
  /* a */
  let w = await openAs('A', 'ad9')
  let ga, gh, gf, gg1, gg2
  try {
    await typeFind(w, 'zzqq'); ga = await gap(w); REF = ctrlKey(ga)
    const pa = await shotTop(w, 'S14-a-zzqq-no-request')
    ck('S14.1(a) "zzqq", no request, form shut: "Nobody matches." first under the top row, 18 px to its box and about 23 to its words', at18(ga), ga, [pa])
    /* h - a, then "+ Add a person" opened and Cancelled */
    const ph1 = await pressV(w, '#accAddOpen', 'S14-h-1-add-opened', 600)
    const gho = await gap(w)
    const ph2 = await pressV(w, '#accAddCancel', 'S14-h-2-add-cancelled', 600)
    gh = await gap(w); const ph = await shotTop(w, 'S14-h-3-after-cancel')
    ck('S14.1(h) (a), then the Add form opened and Cancelled: the line back at 18 / about 23, not 12', at18(gh) && ctrlKey(gh) === REF, { open: gho, after: gh }, [...ph1, ...ph2, ph])
    /* d - the Add form open, "zzqq" */
    await tap(w, '#accAddOpen', 600)
    const gd = await gap(w); const pd = await shotTop(w, 'S14-d-add-open-zzqq', 640)
    rec('S14.1(d) the Add form open with "zzqq": the form first under the top row, "Nobody matches." under the form\'s rule (its margin and its place recorded - the new 18 must not reach it)', { first: gd.first, add: gd.add, nomatch: gd.nomatch }, [pd])
    ck('S14.1(d) the new gap does not reach the line under the form: the form stands first, and the line\'s top margin is not the top row\'s 18', gd.first === 'accAddBlock' && gd.nomatch && gd.nomatch.mt !== '18px', { first: gd.first, mt: gd.nomatch?.mt, add: gd.add })
    await tap(w, '#accAddCancel', 600)
    /* e - no search, a tick that empties People (Personnel on 149) */
    await typeFind(w, '')
    await tickOnly(w, ['seat:Personnel'])
    const Le = await six(w, { panel: false }); const ge = await gap(w); const pe = await shotTop(w, 'S14-e-personnel-no-search', 420)
    ck('S14.1(e) Personnel ticked, no search: People\'s heading, its Showing line, column heads and People\'s own "Nobody matches." - the inner line keeps its own spacing (not the top row\'s 18)', /HEAD:People/.test(Le.tree) && !!showOf(Le.tree) && /COLS \| NOMATCH\(in People\)/.test(Le.tree) && ge.nomatch?.inPeople && ge.nomatch.mt !== '18px', { tree: Le.tree, nomatch: ge.nomatch, first: ge.first }, [pe])
    /* f - that tick on, "zzqq" */
    await typeFind(w, 'zzqq')
    const Lf = await six(w, { panel: false }); gf = await gap(w); const pf = await shotTop(w, 'S14-f-personnel-zzqq')
    ck('S14.1(f) Personnel ticked and "zzqq": the page\'s own line at 18 / about 23, "Filter · 1" lit', at18(gf) && /^Filter · 1 \(lit\)/.test(Lf.filter) && Lf.tree === 'TOP | NOMATCH', { filter: Lf.filter, tree: Lf.tree, gap: gf }, [pf])
    /* g - (f) with the Filter panel opened and left open, then shut */
    const pg1 = await pressV(w, '#accFilter', 'S14-g-1-panel-opened', 600)
    gg1 = await gap(w); const pg1b = await shotTop(w, 'S14-g-2-panel-open-top', 560)
    const pg2 = await pressV(w, '#accFilter', 'S14-g-3-panel-shut', 600)
    gg2 = await gap(w)
    const panelBox = gg1 ? await w.page.evaluate(() => null) : null
    ck('S14.1(g) (f), the Filter panel opened: the line does not jump - 18 / about 23 with the panel open (or the panel stands over it), and after it is shut', at18(gg2) && (at18(gg1) || gg1.first !== 'accNoMatch'), { open: gg1, shut: gg2 }, [...pg1, pg1b, ...pg2])
    rec('S14.1(g) what stands under the top row while the panel is open', { first: gg1.first, nomatch: gg1.nomatch, sy: gg1.sy })
    /* j(149's own done); 14.5 - from state (f), tap line O */
    await tickOnly(w, ['seat:Personnel']); await typeFind(w, 'zzqq')
    const O = await lineId(w, /^Osprey.*now SANS/)
    const p5 = await tapLine(w, O.id, 'S14-5-line-from-f', 1200)
    const L5 = await six(w)
    ck('S14.5 from (f) on the phone, tap line O: "Nobody matches." gone, the whole page back, ticks and search gone, Osprey ringed and in view', L5.find === '' && L5.ticks.length === 0 && /^Filter \(unlit\)/.test(L5.filter) && !/NOMATCH/.test(L5.tree) && /HEAD:People · \d+ \| COLS/.test(L5.tree) && L5.ring.length === 1 && L5.ring[0].pid === 'osp9' && L5.ring[0].whole, L5, p5)
    /* 2 - the keyboard: tap the box, type by keys */
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    const vv0 = await w.page.evaluate(() => ({ h: visualViewport.height, top: visualViewport.offsetTop }))
    const pk = await pressV(w, '#accFind', 'S14-2-a-search-tapped', 400)
    await w.page.keyboard.type('zzqq', { delay: 60 }); await sleep(500)
    const gk = await gap(w); const vv1 = await w.page.evaluate(() => ({ h: visualViewport.height, top: visualViewport.offsetTop, active: document.activeElement?.id }))
    const pk2 = await shotTop(w, 'S14-2-b-typed-by-keys')
    ck('S14.2 the search tapped and "zzqq" typed by keys: the line at the same gap, in sight', at18(gk), { gap: gk, vv0, vv1 }, [...pk, pk2])
    rec('S14.2 the phone\'s own keyboard: this WebKit has none (the visible height did not change) - the line above his iPhone\'s keyboard, and its letters, are a look for him on his phone', { vv0, vv1 })
  } finally { done(w); await close(w) }

  /* b, c, i - one request waiting (Nova) */
  w = await openAs('AW', 'ad9')
  try {
    const gb = await gap(w); const pb = await shotTop(w, 'S14-b-request-no-search', 420)
    ck('S14.1(b) no search, Nova\'s request waiting: "Waiting for access" first under the top row at 18 to its box - the same place as (a)\'s line, its left edge the same', gb.first === 'accWaitHead' && near(gb.wait.box, 18) && ga && near(gb.wait.y, ga.nomatch.y) && near(gb.wait.left, ga.nomatch.left) && ctrlKey(gb) === REF, { b: gb.wait, a: ga?.nomatch, ctrlSame: ctrlKey(gb) === REF }, [pb])
    await typeFind(w, 'zzqq')
    const Lc = await six(w, { panel: false }); const gc = await gap(w); const pc = await shotTop(w, 'S14-c-request-zzqq', 520)
    const rule = await w.page.evaluate(() => { const h = [...document.querySelectorAll('#page-admin hr.adm-sep')].find(e => e.offsetParent); const n = document.querySelector('#accNoMatch'); if (!h || !n) return null; return { ruleBottom: +h.getBoundingClientRect().bottom.toFixed(1), nmTop: +n.getBoundingClientRect().top.toFixed(1), fromRule: +(n.getBoundingClientRect().top - h.getBoundingClientRect().bottom).toFixed(1) } })
    ck('S14.1(c) the request waiting and "zzqq": Waiting at 18, the request in full, its rule, then "Nobody matches." under the rule - the new 18 does not reach that line', gc.first === 'accWaitHead' && near(gc.wait.box, 18) && /^TOP \| WAIT \| R\[nova@mail\]/.test(Lc.tree) && /RULE \| NOMATCH$/.test(Lc.tree) && gc.nomatch.mt !== '18px', { tree: Lc.tree, wait: gc.wait, nomatch: gc.nomatch, rule }, [pc])
    /* i - (c), then the request Refused while "zzqq" is still typed */
    const refuse = w.page.locator('#admWaiting .acc-row.req button').filter({ hasText: /^Refuse$/ }).first()
    const pi1 = await pressV(w, refuse, 'S14-i-1-refuse', 600)
    const ask = await w.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /Refuse|Yes|Confirm/.test(b.textContent)).map(b => (b.id || '') + ':' + b.textContent.trim()))
    let pi2 = []
    if (await w.page.locator('#dlgOk:visible').count()) pi2 = await pressV(w, '#dlgOk', 'S14-i-2-confirm', 700)
    const Li = await six(w, { panel: false }); const gi = await gap(w); const pi = await shotTop(w, 'S14-i-3-after-refuse')
    ck('S14.1(i) Refuse pressed while "zzqq" is typed: the line moves up to stand first, at 18 / about 23', at18(gi) && Li.find === 'zzqq', { ask, tree: Li.tree, gap: gi, toast: Li.toast }, [...pi1, ...pi2, pi])
  } finally { done(w); await close(w) }

  /* j - Saber on 142, Mako on 150 */
  for (const [who, sq] of [['ad', 142], ['mako', 150]]) {
    w = await openAs('A', who, sq)
    try {
      await typeFind(w, 'zzqq'); const gj = await gap(w); const pj = await shotTop(w, `S14-j-${who}-${sq}-zzqq`)
      ck(`S14.1(j) ${who === 'ad' ? 'Saber (master admin)' : 'Mako'} on ${sq}, "zzqq": the line at 18 / about 23`, at18(gj), gj, [pj])
    } finally { done(w); await close(w) }
  }

  /* 3 - 390 and 430 wide */
  for (const width of [390, 430]) {
    w = await openAs('A', 'ad9', null, { width, height: 844 })
    try {
      await typeFind(w, 'zzqq'); const g3 = await gap(w); const p3 = await shotTop(w, `S14-3-${width}-zzqq`)
      ck(`S14.3 ${width} wide, "zzqq": the gap under the top row's last control stays 18 to the box`, !!g3.nomatch && g3.first === 'accNoMatch' && near(g3.nomatch.box, 18), { width, ...g3 }, [p3])
    } finally { done(w); await close(w) }
  }
  rec('S14.4 the drawing check at both sizes and the built line beside s2-07', 'NOT WALKED by this walker: the brief puts it after the walk\'s last fix (the host\'s run of the drawing check); the measures above are the walk\'s own')
}

if (run('A11')) {
  const w = await openAs('A', 'ad', 142)
  try {
    await typeFind(w, 'zzqq'); const g1 = await gap(w)
    await typeFind(w, '')
    const s0 = await w.page.evaluate(() => scrollY)
    const s1 = { ...(await toEnd(w)), y: await w.page.evaluate(() => Math.round(scrollY)) }
    const pf = await shot(w, 'A11-1-at-the-foot')
    const sb = await toEnd(w, true); const s2 = await w.page.evaluate(() => Math.round(scrollY))
    await typeFind(w, 'zzqq'); await sleep(400)
    const g2 = await gap(w); const vis = await w.page.evaluate(() => { const n = document.querySelector('#accNoMatch'); if (!n) return null; const r = n.getBoundingClientRect(); const e = document.elementFromPoint(r.left + 10, r.top + r.height / 2); return { top: Math.round(r.top), hit: e === n || n.contains(e), sy: Math.round(scrollY), docH: document.documentElement.scrollHeight, ih: innerHeight } })
    const p2 = await shot(w, 'A11-2-back-and-zzqq')
    ck('A11 Saber on 142 (61 people): "zzqq" at 18; then the list flicked to its foot and back, "zzqq" again: the line at the same gap, in sight under the bar, no blank scrolled area', at18(g1) && at18(g2) && s1.y > 1000 && s2 === 0 && vis && vis.hit && vis.docH <= vis.ih + 1, { g1: g1.nomatch, scroll: { s0, foot: s1, back: s2, backHow: sb.how }, g2: g2.nomatch, vis }, [pf, p2])
  } finally { done(w); await close(w) }
}

if (run('A12')) {
  const w = await openAs('AW', 'ad9')
  try {
    await typeFind(w, 'zzqq'); const g0 = await gap(w)
    const pg = await pressV(w, w.page.locator('#admWaiting .acc-row.req button').filter({ hasText: /^Give access$/ }).first(), 'A12-1-give-access-opened', 600)
    const g1 = await gap(w)
    const shut = w.page.locator('#admWaiting button').filter({ hasText: /^Cancel$/ }).first()
    const pc = (await shut.count()) ? await pressV(w, shut, 'A12-2-give-access-shut', 600) : []
    const g2 = await gap(w)
    ck('A12 Give access opened and shut with "zzqq" typed: Waiting stays at 18, and the line under Waiting is back exactly where it stood (it takes no new gap)', near(g0.wait.box, 18) && near(g2.wait.box, 18) && near(g2.nomatch.y, g0.nomatch.y, 0.5) && g2.nomatch.mt === g0.nomatch.mt, { before: g0.nomatch, open: g1.nomatch, after: g2.nomatch, shutPressed: pc.length > 0 }, [...pg, ...pc])
  } finally { done(w); await close(w) }
}

if (run('A13')) {
  const w = await openAs('A', 'ad9')
  try {
    await tap(w, '#accAddOpen', 600)
    await w.page.locator('#accAddCs').fill('Walkadd'); await w.page.locator('#accAddIni').fill('WA'); await w.page.locator('#accAddName').fill('walkadd@mail'); await sleep(400)
    const before = await w.page.evaluate(() => ({ cs: document.querySelector('#accAddCs').value, ini: document.querySelector('#accAddIni').value, name: document.querySelector('#accAddName').value }))
    const pairs = await w.page.evaluate(() => [...document.querySelectorAll('#accAddBlock .adm-2col')].filter(e => e.getBoundingClientRect().height > 1).map(c => [...c.querySelectorAll('input, select, button.datebox')].filter(e => e.getBoundingClientRect().width > 1).map(e => { const r = e.getBoundingClientRect(); return { id: e.id, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } })))
    const pa = await shotTop(w, 'A13-1-add-form', 700)
    const g0 = await gap(w)
    await typeFind(w, 'zzqq'); const g1 = await gap(w); const after = await w.page.evaluate(() => ({ cs: document.querySelector('#accAddCs')?.value, ini: document.querySelector('#accAddIni')?.value, name: document.querySelector('#accAddName')?.value }))
    const pb = await shotTop(w, 'A13-2-add-form-zzqq', 700)
    const rowsOk = pairs.every(p => p.length < 2 || p.every(e => Math.abs(e.h - p[0].h) <= 1))
    ck('A13 the Add form open: "zzqq" leaves it open with every value, its place unmoved; paired fields one height', JSON.stringify(before) === JSON.stringify(after) && near(g0.add.y, g1.add.y, 0.5) && rowsOk, { before, after, add0: g0.add, add1: g1.add, pairs }, [pa, pb])
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-s14-results.json')
await closeAll()
