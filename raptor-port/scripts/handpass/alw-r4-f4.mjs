import * as R from './alw-r4-lib.mjs'
const { L, A } = R
console.log('alw-r4-f4 v1')
L.SIZES.D.opts.deviceScaleFactor = 3
const { b, p } = await L.world('D')
await A.stage(p, 0)
await A.erase(p, R.DAY + '[data-txt="fr:0.0.0.0"]'); await A.away(p)
R.out('ES remark emptied', await R.readDeco(p, R.DAY + '[data-txt="fr:0.0.0.0"]'))
await L.openBoard(p, 0); await L.wait(p, 500)
const rowDump = () => p.evaluate(() => {
  const btn = [...document.querySelectorAll('#schedBoard [data-lcx="0.0.0.0"]')].find(e => e.getBoundingClientRect().width > 0)
  const row = btn.closest('.sb-lrow, .sb-row, .lrow') || btn.parentElement.parentElement
  const out = [{ rowcls: String(row.className), rowbox: [row.getBoundingClientRect().x, row.getBoundingClientRect().y, row.getBoundingClientRect().width, row.getBoundingClientRect().height].map(Math.round) }]
  for (const e of row.querySelectorAll('*')) {
    const r = e.getBoundingClientRect(); if (r.width <= 0) continue
    const s = getComputedStyle(e), a = getComputedStyle(e, '::after')
    const editable = e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' || e.isContentEditable
    if (s.textDecorationLine !== 'none' || e.hasAttribute('data-aln') || e.hasAttribute('data-alc') || e.hasAttribute('data-alo') || (editable && !(e.value || e.textContent).trim()) || (a.content && a.content !== 'none' && a.content !== 'normal'))
      out.push({ tag: e.tagName, cls: String(e.className).slice(0, 30), key: e.getAttribute('data-txt') || e.getAttribute('data-bfld') || '', t: (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim().slice(0, 20), ph: e.getAttribute('placeholder'), aln: e.getAttribute('data-aln'), alc: e.getAttribute('data-alc'), alo: e.getAttribute('data-alo'), line: s.textDecorationLine, st: s.textDecorationStyle, thick: s.textDecorationThickness, dcol: s.textDecorationColor, color: s.color, after: a.content === 'none' ? '' : a.content + ' ' + a.width + 'x' + a.height + ' ' + a.backgroundColor, box: [r.x, r.y, r.width, r.height].map(Math.round) })
  }
  return out
})
const taRead = () => p.evaluate(() => { const e = [...document.querySelectorAll('#schedBoard textarea.alhemp')].find(x => x.getBoundingClientRect().width > 0); const s = getComputedStyle(e), a = getComputedStyle(e, '::after'), pl = getComputedStyle(e, '::placeholder'); return { bgi: s.backgroundImage.slice(0, 200), bgs: s.backgroundSize, bgp: s.backgroundPosition, shadow: s.boxShadow, line: s.textDecorationLine, color: s.color, plLine: pl.textDecorationLine, plColor: pl.color, after: a.content } })
R.out('board row BEFORE cancel', await rowDump())
R.out('TA before cancel', await taRead())
R.out('pic', await R.zoom(p, 'f4-before-board-ta', '#schedBoard textarea.alhemp', 10))
const btn = p.locator('#schedBoard [data-lcx="0.0.0.0"]').first()
await btn.scrollIntoViewIfNeeded(); await btn.click(); await L.wait(p, 700)
await L.pic(p, 'f4-dialog')
await p.keyboard.type('WRONG DAY'); await L.wait(p, 150)
await p.getByRole('button', { name: /^Cancel line$/ }).filter({ visible: true }).first().click(); await L.wait(p, 800)
R.out('toast', await L.note(p))
await L.wait(p, 500)
R.out('board row AFTER cancel (waiting)', await rowDump())
R.out('TA waiting', await taRead())
R.out('pic', await R.zoom(p, 'f4-waiting-board-ta', '#schedBoard textarea.alhemp', 10))
const rowSel = await p.evaluate(() => { const btn = [...document.querySelectorAll('#schedBoard [data-lcx="0.0.0.0"]')].find(e => e.getBoundingClientRect().width > 0); const row = btn.closest('.sb-lrow, .sb-row, .lrow') || btn.parentElement.parentElement; row.setAttribute('data-r4row', '1'); return '#schedBoard [data-r4row="1"]' })
R.out('pic', await R.zoom(p, 'f4-waiting-board', rowSel, 8))
await L.closeBoard(p); await A.away(p)
R.out('ES after cancel', await R.readDeco(p, R.DAY + '[data-txt="fr:0.0.0.0"]'))
R.out('pic', await R.zoom(p, 'f4-waiting-es', R.DAY + '[data-txt="fr:0.0.0.0"]', 30, 300))
R.out('errors', p.errs)
await b.close()
