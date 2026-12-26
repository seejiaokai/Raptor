// u5-build - the in-page drawing of U5's three new groups (Outgoing, Incoming, "From other squadrons" with its "View only"
// fold), made of the app's own nodes (chat 230, 1 Dec 26). Every row is a CLONE of the man's own row on the page (his
// People row, his row in his squadron's fold, or his opened row as the app drew it), the drawn face reached only by
// removing parts of the clone (the dots, the role badge, the sign-in name, "no sign-in"); the grey squadron number a
// clone of the page's own; the list a shallow clone of People's list; "View only" a clone of a squadron fold's pill;
// "Nobody matches." a clone of People's own line (its id removed). THE ONE PLACE STYLE IS WRITTEN: the heading block,
// built exactly as the approved drawings built it (n191 draw-s2-lib build(): a clone of People's h4.adm-sub holding a
// plain fold button, the mark 12px wide with 6px after it; the group 24px below what is above it; the heading 2px above
// its list, 0 when folded; min-height 28) - those numbers are the design of record's, copied so the gaps match it.
// Every drawn node wears data-u5-drawn; every app node hidden wears data-u5-hidden (display:none, never removed).
export function build(spec) {
  const q = s => document.querySelector(s)
  const shown = e => !!e && e.getBoundingClientRect().height > 0
  const users = q('#admUsers')
  const hideEl = e => { if (!e) return; e.dataset.u5Hidden = '1'; e.style.setProperty('display', 'none', 'important') }
  const peopleRow = pid => q(`#admUsers [data-testid="acc-groups"] .acc-row[data-person="${pid}"]`)
  const foldRow = pid => q(`#admUsers [data-testid="acc-folds"] .acc-row[data-person="${pid}"]`)
  const chipSrc = q('#admUsers .acc-sqn')
  const tidy = (c, pid) => {
    c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'))
    c.querySelectorAll('[data-testid]').forEach(x => x.removeAttribute('data-testid'))
    c.dataset.person = 'u5-' + pid; c.removeAttribute('data-acct'); c.style.removeProperty('display'); delete c.dataset.u5Hidden
    c.classList.remove('acc-ring')
    return c
  }
  const strip = c => { c.querySelectorAll('.od-c').forEach(x => x.remove()); c.querySelectorAll('.od-rc').forEach(x => { x.textContent = '' }) }
  /* the group's face (s2-23): callsign, seat · CAT, the amber tag, "you" - his People row with the rest taken off */
  const drawnFace = (pid) => {
    const c = tidy(peopleRow(pid).cloneNode(true), pid); strip(c); c.querySelectorAll('.ub').forEach(x => x.remove())
    /* his People row may be open (question 56's other answer): the group's row is his closed face */
    c.querySelectorAll('.acc-edit').forEach(x => x.remove()); c.className = 'acc-row od-row'
    const sub = c.querySelector('.acc-sub')
    const keep = [...sub.querySelectorAll('.od-po, .acc-tag')]
    sub.querySelectorAll('b, .od-rw').forEach(x => x.remove()); keep.forEach(k => k.remove())
    sub.textContent = sub.textContent.replace(/^\s*no sign-in\s*·\s*/, '').replace(/^\s*·\s*/, '').trim()
    keep.forEach(k => sub.appendChild(k))
    return c
  }
  /* his People row's whole face, repeated (question 58's other answer) */
  const fullFace = pid => { const c = tidy(peopleRow(pid).cloneNode(true), pid); c.querySelectorAll('.acc-edit').forEach(x => x.remove()); c.className = 'acc-row od-row'; return c }
  /* a block row: his short row (People's for a Plan holder, his squadron fold's otherwise), the grey number added */
  const blockRow = (pid, chip) => {
    const src = peopleRow(pid) && peopleRow(pid).querySelector('.acc-sqn') ? peopleRow(pid) : (foldRow(pid) || window.__u5stash?.[pid])
    const c = tidy(src.cloneNode(true), pid); strip(c)
    const nm = c.querySelector('.acc-name')
    if (!nm.querySelector('.acc-sqn')) { const ch = chipSrc.cloneNode(true); ch.removeAttribute('data-testid'); ch.textContent = chip; nm.appendChild(ch) }
    return c
  }
  /* question 56's redraw: the app's own amber tag, Heron's as the app drew it (its markup read from another context's
     page), set after his short row's words - the only words added, and they are today's tag's */
  const withTag = (c, x) => {
    if (!x.tagHtml) return c
    const t = document.createElement('template'); t.innerHTML = x.tagHtml.trim()
    const tag = t.content.firstElementChild; tag.removeAttribute('data-testid'); tag.dataset.u5Drawn = '1'
    /* a short row's second line joins its pieces with no gap (postout.css: .od-ssub column-gap:0) and the app has no
       rule yet for a tag on it, so the tag would sit hard against "CAT B": the clone's line takes People's line class
       back (its gap the one People's tags stand at, as j6 / s2-23 draw an incoming tag) - a class taken off, no style */
    const sub = c.querySelector('.acc-sub'); sub.classList.remove('od-ssub'); sub.appendChild(tag)
    return c
  }
  const rowOf = x => withTag(rowOf0(x), x)
  const rowOf0 = x => {
    if (x.open) {
      const c = tidy(window.__u5open.cloneNode(true), x.pid)
      /* opened in the block, he wears the block's grey number as his closed row there does (N4) */
      const nm = c.querySelector('.acc-name')
      if (x.chip && !nm.querySelector('.acc-sqn')) { const ch = chipSrc.cloneNode(true); ch.removeAttribute('data-testid'); ch.textContent = x.chip; nm.appendChild(ch) }
      return c
    }
    if (x.chip) return blockRow(x.pid, x.chip)
    return x.face === 'full' ? fullFace(x.pid) : drawnFace(x.pid)
  }
  const listOf = rows => { const l = q('#accList').cloneNode(false); l.removeAttribute('id'); l.removeAttribute('data-unit'); for (const x of rows) l.appendChild(rowOf(x)); return l }
  const pill = (label, open, rows) => {
    const src = q('#admUsers [data-testid="acc-folds"] > .od-arch')
    const f = src.cloneNode(false); f.style.removeProperty('display'); delete f.dataset.u5Hidden
    const b = src.querySelector(':scope > button').cloneNode(false); b.removeAttribute('data-fold'); b.removeAttribute('id')
    b.textContent = (open ? '▾ ' : '▸ ') + label; b.setAttribute('aria-expanded', String(open)); f.appendChild(b)
    if (open && rows?.length) f.appendChild(listOf(rows))
    return f
  }
  /* the groups, in R1's order, under People (after the Archived fold when it stands) */
  let at = (shown(q('#accArchived')) && q('#accArchived')) || q('#admUsers > [data-testid="acc-groups"]')
  const h4src = q('#admUsers .od-head h4.adm-sub')
  const out = {}
  for (const g of spec.groups || []) {
    const d = document.createElement('div'); d.id = 'u5g-' + g.id; d.dataset.u5Drawn = '1'; d.style.marginTop = '24px'
    const h = h4src.cloneNode(false); h.removeAttribute('id'); h.style.margin = g.open ? '0 0 2px' : '0'
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-expanded', String(g.open))
    Object.assign(b.style, { display: 'flex', alignItems: 'center', width: '100%', minHeight: '28px', padding: '0', margin: '0', background: 'none', border: '0', cursor: 'pointer', font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', color: 'inherit', textAlign: 'left' })
    const mk = document.createElement('span'); mk.textContent = g.open ? '▾' : '▸'
    Object.assign(mk.style, { fontSize: '12px', letterSpacing: '0', width: '12px', marginRight: '6px', flex: '0 0 auto', lineHeight: '1' })
    b.append(mk, g.label); h.appendChild(b); d.appendChild(h)
    if (g.open) {
      if (g.empty) { const p = q('#admUsers p.adm-note').cloneNode(false); p.removeAttribute('id'); p.textContent = g.empty; p.style.margin = '6px 0 0'; d.appendChild(p) }
      if (g.noMatch) { const p = window.__u5nomatch.cloneNode(true); p.removeAttribute('id'); p.dataset.u5Drawn = '1'; d.appendChild(p) }
      if (g.rows?.length) d.appendChild(listOf(g.rows))
      if (g.view) { const f = pill(g.view.label, g.view.open, g.view.rows); if (g.rows?.length) f.style.marginTop = ''; else f.style.marginTop = '8px'; d.appendChild(f) }
    }
    at.insertAdjacentElement('afterend', d); at = d
    out[g.id] = d.getBoundingClientRect().height
  }
  for (const pid of spec.leavePeople || []) hideEl(peopleRow(pid))
  for (const s of spec.hide || []) for (const e of document.querySelectorAll(s)) hideEl(e)
  /* R7's first-line gap (D3004, D3006): a heading standing first under the top row stands 18px below its foot */
  if (spec.firstGap) { const d = q('#u5g-' + spec.firstGap); d.style.marginTop = '18px' }
  /* R3: the Showing line's "of" counts the page's own men once Plan holders leave People - a clone with its words */
  if (spec.showing) {
    const s0 = q('#accShowing'); const c = s0.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); c.dataset.u5Drawn = '1'
    const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n
    while ((n = tw.nextNode())) n.textContent = n.textContent.replace(spec.showing[0], spec.showing[1])
    s0.insertAdjacentElement('afterend', c); hideEl(s0)
  }
  /* D3081 (one place): People's own heading counts the men left in it - a clone with its number changed, the app's
     heading hidden; the clone wears data-u5-people so a frame can start at it */
  if (spec.peopleCount) {
    const h0 = q('#admUsers .od-head h4.adm-sub'); const c = h0.cloneNode(true); c.removeAttribute('id'); c.dataset.u5Drawn = '1'; c.dataset.u5People = '1'
    const [from, to] = spec.peopleCount; let hit = false
    const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n
    while ((n = tw.nextNode())) if (!hit && n.textContent.includes(from)) { n.textContent = n.textContent.replace(from, to); hit = true }
    out.peopleHead = hit ? c.textContent.trim() : 'NOT FOUND in ' + h0.textContent.trim()
    h0.insertAdjacentElement('afterend', c); hideEl(h0)
  }
  document.activeElement?.blur?.()
  return out
}

/* a fold's rows are drawn only while it is open: the session opens a fold by a press, keeps clones of the rows it
   needs here, and closes it again by a press */
export function stash(pids) {
  window.__u5stash = window.__u5stash || {}
  const got = []
  for (const pid of pids) { const r = document.querySelector(`#admUsers [data-testid="acc-folds"] .acc-row[data-person="${pid}"]`); if (r) { window.__u5stash[pid] = r.cloneNode(true); got.push(pid) } }
  return got
}
/* the row open now, as the app drew it, kept for a group to show (its People or fold copy then closed by a press) */
export function keepOpen() {
  const r = [...document.querySelectorAll('#admUsers .acc-row')].find(r => r.querySelector('.acc-edit') && r.getBoundingClientRect().height > 0)
  if (!r) return null
  window.__u5open = r.cloneNode(true)
  return r.dataset.person
}
/* People's own "Nobody matches." (#accNoMatch), kept to be cloned under a heading (its id never repeated) */
export function keepNoMatch() { const e = document.querySelector('#accNoMatch'); if (!e) return null; window.__u5nomatch = e.cloneNode(true); return e.textContent.trim() }

/* the page top to bottom: what a person sees in Admin → Users, each line its top (page px), kind and words */
export function listing() {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); if (r.height <= 0 || r.width <= 0) return false; for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).display === 'none') return false; return true }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const root = document.querySelector('#admUsers')
  const out = []
  const sel = '#accFind, #accFilter, #accAddOpen, h4, p, hr, .od-cols, .acc-row, .od-arch > button, #accShowing'
  for (const e of root.querySelectorAll(sel)) {
    if (!shown(e)) continue
    if (e.closest('.acc-row') && !e.matches('.acc-row')) continue
    const y = Math.round(e.getBoundingClientRect().top + scrollY)
    const drawn = e.closest('[data-u5-drawn]') ? ' [drawn]' : ''
    let s
    if (e.id === 'accFind') s = `search box: "${e.value}"`
    else if (e.matches('.acc-row')) {
      const nm = e.querySelector('.acc-name'), sub = e.querySelector('.acc-sub')
      const tags = [...e.querySelectorAll('.od-po, .acc-tag, .ub')].map(t).join(' | ')
      const dots = e.querySelectorAll('.od-c').length
      const ed = e.querySelector('.acc-edit')
      const picked = ed ? [...ed.querySelectorAll('[aria-label^="Access to "]')].map(g => g.getAttribute('aria-label').replace('Access to ', '') + ':' + ([...g.querySelectorAll('button[aria-pressed="true"]')].map(b => t(b)).join('/') || '-')).join(' ') : ''
      s = `row: ${t(nm)} — ${t(sub)}${tags ? '  [tags: ' + tags + ']' : ''}${dots ? '  [dots ' + dots + ']' : ''}${ed ? '  [OPEN' + (picked ? ' ' + picked : '') + ' — ' + [...ed.querySelectorAll('button')].filter(shown).map(t).join(' · ') + ']' : ''}`
    } else if (e.matches('hr')) s = 'rule'
    else if (e.matches('.od-cols')) s = 'column heads: ' + t(e)
    else s = e.tagName.toLowerCase() + ': ' + t(e)
    out.push(`${y}${drawn} ${s}`)
  }
  return out
}
