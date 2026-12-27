// wb helper: reads what is drawn after a door (read only)
export const tagBtn = (page, re, tag) => page.evaluate(([re, tag]) => { const b = [...document.querySelectorAll('button,a,[role=button],.sqm-row')].find(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && new RegExp(re).test(b.textContent.replace(/\s+/g, ' ').trim()) }); if (!b) return null; b.setAttribute('data-wb', tag); return `[data-wb="${tag}"]` }, [re, tag])
export const observe = (page) => page.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' }
  const r2 = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }
  const notes = [...document.querySelectorAll('*')].filter(e => e.children.length <= 3 && vis(e) && /Blocked:/.test(e.textContent) && e.textContent.length < 200 && ![...e.children].some(c => /Blocked:/.test(c.textContent) && c.children.length <= 3 && vis(c) && c.textContent.length < 200)).map(e => ({ t: e.textContent.replace(/\s+/g, ' ').trim(), box: r2(e), id: e.id, cls: String(e.className).slice(0, 40) }))
  const band = [...document.querySelectorAll('*')].filter(e => e.children.length <= 4 && vis(e) && /Not saved/.test(e.textContent) && e.textContent.length < 120 && ![...e.children].some(c => /Not saved/.test(c.textContent) && vis(c))).map(e => ({ t: e.textContent.replace(/\s+/g, ' ').trim(), box: r2(e) }))
  const retry = [...document.querySelectorAll('button')].filter(b => vis(b) && /^Retry$/.test(b.textContent.trim())).map(b => ({ box: r2(b), top: document.elementFromPoint(b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2, b.getBoundingClientRect().top + b.getBoundingClientRect().height / 2) === b }))
  const ae = document.activeElement
  const d = document.getElementById('drawerNav')
  return {
    unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim() || null,
    page: window.CURPAGE, notes, band, retry,
    modals: ['#tplModal', '#inputModal', '#insightModal'].filter(sel => { const e = document.querySelector(sel); return e && vis(e) }),
    drawerOpen: !!(d && vis(d)),
    focus: ae ? ae.tagName + '#' + ae.id + '.' + String(ae.className).slice(0, 30) + (ae.value !== undefined ? ' v=' + ae.value : '') : null,
    toast: (document.getElementById('toastEl')?.textContent || '').replace(/\s+/g, ' ').trim(),
    badge: document.getElementById('roleBadge')?.textContent.trim() || null,
  }
})
