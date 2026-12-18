/* [AL-LOOK] walker C — Friday at AL10 with AL11 waiting (staged by alw-c-stage.mjs through the controls): D1+A14 (pink,
   the two-figure number), D2+A15 (the long key), G3+A32 (the number beside ALL / ALL AVAIL counts), G5+A42 (labels keep
   their words), on Edit Schedule, View-only Sched (issued and working draft), the board, and a look back at AL3.
   ALW_SIZE=D|P ALW_STATE=<fri-al10-w11.json> ALW_URL=... ALW_OUT=... ALW_TAG=c node scripts/handpass/alw-c-fri.mjs */
import { L, pucks, judgePuck, keyGeo, visText } from './alw-c-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D'
const DI = 4
const PAL = { 1: 'rgb(248, 243, 55)', 2: 'rgb(255, 149, 72)', 3: 'rgb(79, 235, 200)', 4: 'rgb(217, 179, 255)', 5: 'rgb(61, 232, 107)', 6: 'rgb(25, 175, 254)', 7: 'rgb(255, 127, 196)' }
const pal = n => PAL[Math.min(+n, 7)]
L.log('alw-c-fri v1', SIZE, L.URL_)
const { b, p } = await L.world(SIZE, process.env.ALW_STATE)
await L.signIn(p)
const st0 = await L.dayState(p, DI)
L.check(`F0-${SIZE}`, st0.als.length === 10 && st0.pend > 0, 'the saved world reopened: Friday at AL10 with something waiting', st0)

/* judge every mark inside a root against the rulings: newest solid, older colour only / dot, waiting dotted / hollow */
async function judgeMarks(id, root, newest, face) {
  const mk = (await L.marks(p, root)).filter(m => !['key', 'keyentry'].includes(m.kind) && !/verchip|al-tag|dip-al/.test(m.kind))
  const bad = [], seen = { new: 0, old: 0, wait: 0 }
  for (const m of mk) {
    const s = m.st.match(/^(new|old|wait)(\d+)$/); if (!s) continue
    const [, kind, n] = s; seen[kind]++
    const want = pal(n)
    if (m.kind === 'puck' || m.kind === 'gone') {
      const a = m.after
      if (kind === 'wait') { if (!a || a.c !== `"${n}"` || !/dotted/.test(a.bd) || a.col !== want) bad.push([m.key, m.st, 'waiting puck mark', a]) }
      else if (kind === 'new' && +n === newest) { if (!a || a.c !== `"${n}"` || a.bg !== want) bad.push([m.key, m.st, 'newest puck mark', a]) }
      else { if (!a || /\d/.test(a.c) || a.bg !== want || parseFloat(a.w) > 6) bad.push([m.key, m.st, 'older puck dot', a]) }
    } else {
      const line = m.deco.split(' ')
      const wantLine = kind === 'wait' ? 'underline dotted' : (kind === 'new' && +n === newest) ? 'underline solid' : 'none'
      const has = line[0] === 'none' ? 'none' : m.deco
      if (m.color !== want || has !== wantLine) bad.push([m.key, m.st, `words want ${want} ${wantLine}`, m.color + ' ' + m.deco + ' "' + m.text + '"'])
      if (m.outline) bad.push([m.key, m.st, 'an outline round the words', m.outline])
    }
    if (face === 'issued' && kind === 'wait') bad.push([m.key, m.st, 'a waiting mark on the issued face', m.text])
  }
  L.check(id, bad.length === 0 && mk.length > 0, `every mark drawn as ruled (${face}, newest AL${newest})`, { counts: seen, total: mk.length, bad })
  return { mk, seen, bad }
}
async function judgeKey(id, root, wantEntries) {
  const k = await keyGeo(p, root)
  if (!k) { L.check(id, wantEntries === null, 'key line', 'no key line drawn'); return null }
  const names = k.ents.map(e => e.t.toUpperCase())
  const okNames = wantEntries ? JSON.stringify(names) === JSON.stringify(wantEntries) : false
  const split = k.ents.filter(e => e.lines > 1).map(e => e.t)
  const outside = k.ents.filter(e => !e.inside).map(e => e.t)
  const clash = (k.prev && k.box[1] < k.prev.bottom - 0.5 ? 'over the line above ' : '') + (k.next && k.box[1] + k.box[3] > k.next.top + 0.5 ? 'over the line below' : '')
  const colours = k.ents.map(e => { const n = (e.t.match(/AL(\d+)/) || [])[1]; return n && e.color !== pal(n) ? e.t + ' ' + e.color : null }).filter(Boolean)
  L.check(id, okNames && !split.length && !outside.length && !clash && !colours.length && k.pageSideways === 'none',
    'the key: every name, none cut or split, in its colour, clear of its neighbours, no sideways page',
    { names: names.join(' '), want: wantEntries && wantEntries.join(' '), split, outside, clash, colours, sideways: k.pageSideways, box: k.box, prev: k.prev, next: k.next, host: k.host, deco: k.ents.map(e => e.t + ':' + e.deco).join(' '), n: k.n })
  return k
}
async function judgePucks(id, root) {
  const ps = (await pucks(p, root)).filter(x => !x.gone)
  const res = ps.map(x => ({ slot: x.slot, who: x.who, st: x.st, title: x.title, ...judgePuck(x), after: x.after && { c: x.after.c, w: x.after.w, h: x.after.h, fs: x.after.fs }, puck: x.box, name: x.name, outline: x.outline }))
  const bad = res.filter(r => !r.ok)
  L.check(id, ps.length > 0 && bad.length === 0, 'every puck mark inside the puck\'s corner, over no name letters, not clipped', { n: ps.length, bad, two: res.filter(r => /"1\d"/.test((r.after || {}).c || '')) })
  return res
}
const ALL11 = ['AL1', 'AL2', 'AL3', 'AL4', 'AL5', 'AL6', 'AL7', 'AL8', 'AL9', 'AL10', 'AL11 WAITING']
const ALL10 = ALL11.slice(0, 10)

/* 1 — Edit Schedule */
await L.weekDay(p, DI)
const ed = L.daySel(DI)
await judgeMarks(`D1-edit-${SIZE}`, ed, 10, 'working')
const ek = await judgeKey(`D2-edit-${SIZE}`, ed, ALL11)
L.log('edit key', JSON.stringify(ek))
await L.pic(p, `D2-${SIZE}-edit-key`, `${ed} .alkey`, SIZE === 'P' ? 20 : 60)
const ep = await judgePucks(`D1-pucks-edit-${SIZE}`, ed)
L.log('edit pucks', JSON.stringify(ep))
for (const s of ['a:4.0.2', 'a:4.1.2', 'a:4.2.1']) await L.pic(p, `D1-${SIZE}-edit-puck-${s.replace(/[:.]/g, '_')}`, `${ed} .seat[data-slot="${s}"]`, 18)
await L.pic(p, `D1-${SIZE}-edit-programme`, `${ed} [data-txt="ap:4.0.str"]`, SIZE === 'P' ? 60 : 120)
/* labels: the day tag and the Signed line's tag, the publish button */
const labels = await p.evaluate(root => [...document.querySelectorAll(root + ' .verchip, ' + root + ' [data-alpub], ' + root + ' .al-tag, ' + root + ' .dip-al')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const c = getComputedStyle(e); return { cls: String(e.className).split(' ')[0] || e.tagName, alpub: e.hasAttribute('data-alpub'), t: e.innerText.trim(), color: c.color, bg: c.backgroundColor, deco: c.textDecorationLine + ' ' + c.textDecorationStyle, disabled: !!e.disabled } }), ed)
L.log('labels', JSON.stringify(labels))
const pubBtn = labels.find(l => l.alpub)
const chips = labels.filter(l => /verchip/.test(l.cls))
L.check(`G5-labels-${SIZE}`, chips.length > 0 && chips.every(c => /AL10/.test(c.t) && c.deco.startsWith('none')) && (!pubBtn || (/Publish AL11/.test(pubBtn.t) && !Object.values(PAL).includes(pubBtn.bg))),
  'the day tag and Signed tag keep "AL10", not underlined; "Publish AL11" keeps its words, no amendment colour', { chips, pubBtn })
const tags = labels.filter(l => /verchip/.test(l.cls)).map(c => c.color + ' on ' + c.bg)
L.log('tag colours', tags)
await L.pic(p, `G5-${SIZE}-edit-dayhead`, `${ed} .alkey`, SIZE === 'P' ? 120 : 160)
/* the hover words on a puck (desktop: what the title says) */
const ttl = ep.find(x => x.slot === 'a:4.2.1')
L.check(`D1-hover-${SIZE}`, !!ttl && /AL8/.test(ttl.title || ''), 'the AL8 puck\'s hover words say AL8', ttl && ttl.title)

/* 2 — View-only Sched: issued, then working draft */
await L.weekDay(p, DI, 'viewsched')
const vd = L.daySel(DI, 'v')
const vsel = `#vWeek select[data-vwork="${DI}"]`
const hasPick = await p.locator(vsel).count()
L.log('view picker', hasPick, hasPick ? await p.locator(vsel).inputValue() : '')
if (hasPick) { await p.selectOption(vsel, 'issued'); await L.wait(p, 600) }
await judgeMarks(`D1-view-issued-${SIZE}`, vd, 10, 'issued')
await judgeKey(`D2-view-issued-${SIZE}`, vd, ALL10)
await judgePucks(`D1-pucks-view-issued-${SIZE}`, vd)
await L.pic(p, `D2-${SIZE}-view-issued-key`, `${vd} .alkey`, SIZE === 'P' ? 20 : 60)
await L.pic(p, `D1-${SIZE}-view-issued-programme`, `${vd} .seat[data-slot="a:4.0.2"]`, SIZE === 'P' ? 60 : 120)
if (hasPick) {
  await p.selectOption(vsel, 'working'); await L.wait(p, 600)
  await judgeMarks(`D1-view-working-${SIZE}`, vd, 10, 'working')
  await judgeKey(`D2-view-working-${SIZE}`, vd, ALL11)
  await judgePucks(`D1-pucks-view-working-${SIZE}`, vd)
  await L.pic(p, `D2-${SIZE}-view-working-key`, `${vd} .alkey`, SIZE === 'P' ? 20 : 60)
  await p.selectOption(vsel, 'issued'); await L.wait(p, 400)
}

/* 3 — the board */
await L.go(p, 'editsched'); await L.weekDay(p, DI)
const up = await L.openBoard(p, DI)
L.log('board up', up)
if (up) {
  await judgeMarks(`D1-board-${SIZE}`, '#schedBoard', 10, 'working')
  const bk = await judgeKey(`D2-board-${SIZE}`, '#schedBoard', ALL11)
  L.log('board key', JSON.stringify(bk))
  await judgePucks(`D1-pucks-board-${SIZE}`, '#schedBoard')
  await L.pic(p, `D2-${SIZE}-board-whole`)
  await L.pic(p, `D2-${SIZE}-board-key`, '#schedBoard .alkey', 30)
  /* the board fits: nothing below its foot pushed off (its own scroller) */
  const fit = await p.evaluate(() => { const B = document.querySelector('#schedBoard'); const r = B.getBoundingClientRect(); return { board: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], vh: innerHeight, vw: innerWidth, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 } })
  L.check(`D2-board-fit-${SIZE}`, fit.board[1] + fit.board[3] <= fit.vh + 1 && !fit.sideways, 'the board still fits its screen with the long key', fit)
  await L.closeBoard(p)
}

/* 4 — a look back at AL3 from the week's plans menu */
await L.weekDay(p, DI)
const pm = p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first()
if (await pm.count()) {
  await pm.click(); await L.wait(p, 500)
  const items = await visText(p, '.wavemenu [data-planpv]')
  L.log('plans menu', items)
  await L.pic(p, `A15-${SIZE}-plansmenu`, '.wavemenu', 10)
  const al3 = p.locator('.wavemenu [data-planpv="2026-07-17#3"]').first()
  if (await al3.count()) {
    await al3.click(); await L.wait(p, 800)
    await judgeKey(`A15-look-AL3-${SIZE}`, ed, ['AL1', 'AL2', 'AL3'])
    await judgeMarks(`A15-look-AL3-marks-${SIZE}`, ed, 3, 'issued')
    await L.pic(p, `A15-${SIZE}-look-AL3-key`, `${ed} .alkey`, SIZE === 'P' ? 20 : 80)
    const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first()
    if (await back.count()) { await back.click(); await L.wait(p, 700) }
    await judgeKey(`A15-back-live-${SIZE}`, ed, ALL11)
  } else L.check(`A15-look-AL3-${SIZE}`, 'NOT WALKED', 'the AL3 row in the plans menu', items)
} else L.check(`A15-look-AL3-${SIZE}`, 'NOT WALKED', 'the plans menu button not shown', '')

L.log('errors:', p.errs)
L.saveResults(process.env.ALW_RES || 'c-fri.json')
await b.close()
