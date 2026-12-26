// u4-draw-lib - U4's drawing helpers on top of u4-lib (30 Nov 26). setVal sets a box through its own input event (the
// phone never zooms: no focus, no typing); outline lists what Admin → Users shows, top to bottom; the transforms only
// hide app nodes (display:none, never remove) or clone the app's own nodes, each clone marked data-u4-drawn.
import { sleep } from './u4-lib.mjs'

export async function setVal(w, sel, v) {
  const ok = await w.page.evaluate(([sel, v]) => {
    const e = [...document.querySelectorAll(sel)].find(n => n.getBoundingClientRect().width > 1) || document.querySelector(sel)
    if (!e) return false
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }))
    return true
  }, [sel, v])
  if (!ok) throw new Error('setVal: no ' + sel)
  await sleep(600)
}

const OUTLINE_SEL = ['#accTop', '#accFilter', '#accAddOpen', '.od-addform, #accAddForm, [data-testid="acc-add"]', 'h4.adm-sub', 'p.adm-note', '#admWaiting .acc-row',
  'hr.adm-sep', '.od-cols', '#accShowing', '#accNoMatch', '[data-testid="acc-groups"] .acc-row[data-person]', '[data-fold]',
  '#accArchToggle', '#accArchList .acc-row[data-person]', '[data-testid="acc-folds"] .acc-row[data-person]', '.od-nomatch, .acc-nomatch'].join(', ')
export const outline = w => w.page.evaluate(sel => {
  const root = document.querySelector('#admUsers')
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70)
  return [...root.querySelectorAll(sel)].filter(shown).map(e => {
    const r = e.getBoundingClientRect()
    const tag = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '')
    return `${Math.round(r.top)} ${tag} ${e.matches('.acc-row') ? (e.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() : t(e)}`
  })
}, OUTLINE_SEL)

/* the transforms */
export const hide = (w, sels) => w.page.evaluate(sels => {
  let n = 0
  for (const s of sels) for (const e of document.querySelectorAll(s)) { e.dataset.u4Hidden = '1'; e.style.setProperty('display', 'none', 'important'); n++ }
  return n
}, sels)
/* clone the app's node `src` (first visible match, inside the page) and insert it `where` ('after'|'before') `anchor` */
export const cloneAt = (w, src, anchor, where = 'after', opts = {}) => w.page.evaluate(([src, anchor, where, opts]) => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 0 }
  const s = [...document.querySelectorAll(src)].find(shown) || document.querySelector(src)
  const a = [...document.querySelectorAll(anchor)].find(shown)
  if (!s || !a) return { ok: false, src: !!s, anchor: !!a }
  const c = s.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'))
  c.dataset.u4Drawn = '1'; c.style.removeProperty('display')
  if (opts.text) c.textContent = opts.text
  if (where === 'after') a.after(c); else if (where === 'before') a.before(c); else a.append(c)
  const cs = getComputedStyle(c), os = getComputedStyle(s)
  return { ok: true, text: c.textContent.trim(), font: [cs.fontSize, os.fontSize, cs.fontWeight === os.fontWeight, cs.color === os.color],
    left: [Math.round(c.getBoundingClientRect().left), Math.round(s.getBoundingClientRect().left)] }
}, [src, anchor, where, opts])
/* the mark: an outline on the element (takes no room), optional "New" tag as a child of a drawn part */
export const mark = (w, sel, opts = {}) => w.page.evaluate(([sel, opts]) => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const els = [...document.querySelectorAll(sel)].filter(shown)
  const out = []
  for (const e of els) {
    const b = e.getBoundingClientRect()
    /* the mark of the earlier S2 question pages: a teal dashed ring, 2px #0D9488, 4px clear (n191/draw-s1-lib) */
    e.style.setProperty('outline', '2px dashed #0D9488', 'important'); e.style.setProperty('outline-offset', '4px', 'important')
    if (opts.tag) {
      if (getComputedStyle(e).position === 'static') e.style.setProperty('position', 'relative')
      const t = document.createElement('span'); t.dataset.u4Tag = '1'; t.textContent = opts.tag
      t.style.cssText = 'position:absolute;top:-12px;right:6px;background:#0D9488;color:#fff;font:700 10px/14px system-ui,sans-serif;padding:0 6px;border-radius:7px;pointer-events:none;z-index:5'
      e.append(t)
    }
    const a = e.getBoundingClientRect()
    out.push({ moved: Math.abs(a.top - b.top) + Math.abs(a.height - b.height) + Math.abs(a.width - b.width) })
  }
  return out
}, [sel, opts])
export const clearDrawn = w => w.page.evaluate(() => {
  document.querySelectorAll('[data-u4-drawn],[data-u4-tag]').forEach(e => e.remove())
  document.querySelectorAll('[data-u4-hidden]').forEach(e => { e.style.removeProperty('display'); delete e.dataset.u4Hidden })
  document.querySelectorAll('[style*="outline"]').forEach(e => { e.style.removeProperty('outline'); e.style.removeProperty('outline-offset') })
})
