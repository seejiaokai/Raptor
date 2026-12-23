// rw-util v2 -U6 re-walk (fix rounds 2 and 3): helpers shared by the re-walk's scripts, run in the page.
//   LEAK  - a grid of points from the screen's top down to the pinned part's foot (the phone's pinned rows, or the
//           desktop's stuck top row), and on a desktop down the left column's whole height: every point must land on
//           the top bar, the pinned part (its fill counts) or the column — never on anything of the list (D1518, D1519).
//   COL   - the left column's box and whether a point inside it lands on it.
export const LEAK = () => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const name = e => !e ? '-' : e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList?.length ? '.' + [...e.classList].slice(0, 2).join('.') : '')
  const bar = document.querySelector('#shell > .topbar, .topbar')
  const top = document.getElementById('accTop')
  const wrap = document.querySelector('#accTop .od-topwrap')
  const pin = shown(wrap) ? wrap : top
  if (!pin) return { none: true }
  const pr = pin.getBoundingClientRect()
  const col = [...document.querySelectorAll('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside')].find(shown)
  const ok = e => !!e && ((bar && bar.contains(e)) || pin.contains(e) || (top && top.contains(e)) || (col && col.contains(e)) || e.closest?.('.topbar, #accTop, .od-topwrap, .adm-nav, .adm-rail'))
  /* v2: a point on the page's own background beside the pinned part (the gutter) is not a leak; a point on anything of the
     list (a row, a heading, a group, a note of the list) is — the other hits are listed apart, named, for the picture */
  const LISTSEL = '.acc-row, .od-head, h4.od-ghead, [data-fold], #accOutList, #accInList, #accOtherList, #accViewList, #accArchList, .od-gnomatch, #accShowing, #accWaitHead, #admNoWaiting, #accAddBlock, #accNoMatch, .acc-list, ul, li'
  const isList = e => !!e?.closest?.(LISTSEL)
  const bad = [], other = []
  let n = 0, otherN = 0
  const xs = [], W = innerWidth
  for (let x = 4; x < W - 2; x += Math.max(8, Math.round(W / 60))) xs.push(x)
  for (const x of xs) for (let y = 1; y < pr.bottom - 0.6; y += 3) {
    const e = document.elementFromPoint(x, y); n++
    if (!ok(e)) { const L = isList(e); const arr = L ? bad : other; if (arr.length < 12) arr.push([x, Math.round(y), name(e), (e?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30)]); if (!L) otherN++ }
  }
  let cn = 0
  const cbad = []
  if (col) {
    const cr = col.getBoundingClientRect()
    for (let x = cr.left + 3; x < cr.right - 2; x += 12) for (let y = Math.max(cr.top, bar ? bar.getBoundingClientRect().bottom : 0) + 1; y < Math.min(innerHeight, cr.bottom) - 1; y += 9) {
      const e = document.elementFromPoint(x, y); cn++
      if (!e || !(col.contains(e) || (bar && bar.contains(e)))) { if (cbad.length < 12) cbad.push([Math.round(x), Math.round(y), name(e), (e?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30)]) }
    }
  }
  return { y: Math.round(scrollY), pinBottom: Math.round(pr.bottom * 10) / 10, points: n, leaks: bad, otherN, other: other.slice(0, 4), colPoints: cn, colLeaks: cbad, stuck: (top?.hasAttribute('data-stuck') || wrap?.hasAttribute('data-stuck')) ?? null }
}
