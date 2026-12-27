// Drawing 5a again (26 Dec 26): the Delete question in the amber look he approved (D4416, place 6: D:/raptor-work/530/ask-buttons), with the
// Tracker line under it. The row is the running app's, opened by real presses; the armed look and the words are laid in.
import { mk, signIn, go, hit, vis, sleep, log, done, shot, world } from './lib.mjs'
const s = await mk('p', world('trk1'), '2026-08-12T09:00:00+08:00'), P = s.page
try {
  await signIn(s, 'ad2', 'a2'); await go(s, 'admin'); const u = P.locator('#page-admin').getByText('Users', { exact: true }).filter({ visible: true }).first(); if (await u.count()) await hit(s, u, 700)
  await vis(s, 'input[placeholder="Find a callsign or sign-in"]').fill('Recon'); await P.evaluate(() => document.activeElement?.blur()); await sleep(500)
  await hit(s, '[data-person="prism"] .acc-tap', 800)
  await P.addStyleTag({ content: '.mk-line{box-sizing:border-box;margin:4px 0 12px;color:#F2C879;font-size:11.5px;line-height:1.45}.mk-line b{font-weight:700;color:#F2C879}.mk-line small{display:block;font-size:inherit;color:var(--ink-2)}.mk-line svg{display:block;width:100%;height:8px;overflow:visible;margin:0 0 4px}#mkDel{margin-top:6px}' })
  const r = await P.evaluate(() => {
    const b = document.getElementById('accEdDel'), acts = b.closest('.acc-acts'), box = b.getBoundingClientRect()
    for (const e of acts.querySelectorAll('button')) if (e !== b) e.style.opacity = '.75'
    Object.assign(b.style, { boxSizing: 'border-box', width: box.width + 'px', minWidth: box.width + 'px', height: box.height + 'px', paddingLeft: '0', paddingRight: '0', textAlign: 'center', whiteSpace: 'nowrap', opacity: '1' })
    for (const [k, v] of [['background', '#E5A83B'], ['border-color', '#E5A83B'], ['color', '#1d1405']]) b.style.setProperty(k, v, 'important')
    b.textContent = 'Delete?'
    const line = document.createElement('div'); line.className = 'mk-line'; acts.after(line)
    const l = line.getBoundingClientRect(), c = box.left + box.width / 2 - l.left
    line.innerHTML = `<svg><path d="M0 7.5H${c - 7}L${c} .5L${c + 7} 7.5H${l.width}" fill="none" stroke="#8a6a2e" stroke-width="1.2"/></svg><b>Delete Recon?</b> This can’t be undone. Tap Delete again.<small>Goes: his account, his Quals row, every day still to come. Days he flew keep his puck.</small><small id="mkDel">On the Tracker he leaves 26ABSG (1 event to do). To keep him on it, archive him instead.</small>`
    acts.scrollIntoView({ block: 'center' })
    const a = acts.getBoundingClientRect(), n = document.getElementById('mkDel'), q = n.getBoundingClientRect(), d = document.createElement('div')
    d.style.cssText = `position:fixed;z-index:2147483000;pointer-events:none;box-sizing:border-box;border:2px dashed #b98cff;border-radius:8px;left:${q.left - 5}px;top:${q.top - 4}px;width:${q.width + 10}px;height:${q.height + 8}px`; document.body.appendChild(d)
    return { x: 0, y: a.top - 12, w: 402, h: q.bottom - a.top + 26, moved: Math.abs(b.getBoundingClientRect().width - box.width), wide: document.documentElement.scrollWidth }
  })
  log(JSON.stringify(r)); await shot(s, '5a-amber', r)
} catch (e) { log('ERR', String(e).slice(0, 600)); await shot(s, 'err-5').catch(() => {}) }
await done()
