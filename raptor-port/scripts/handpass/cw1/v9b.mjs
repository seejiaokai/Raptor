import * as I from './lib.mjs'
/* desktop: the first name pressed for a new wave's front seat was not put in. Which press is lost? */
await I.run('v9b', ['desk'], async (w, k) => {
  const p = w.page, S = '#schedBoard', st = () => p.evaluate(() => ({ arm: window.ARM && window.ARM.key, p: window.DAYS[0].waves[2].formations[0].aircraft[0].p, sel: [...document.querySelectorAll('.puck.sel,.rpuck.sel')].length, active: document.activeElement.dataset?.bfld || document.activeElement.tagName }))
  const fill = async (sel, t) => { await I.press(w, sel); await I.key(w, 'Control+A'); await p.keyboard.type(t); await I.key(w, 'Enter'); await I.sleep(250) }
  await I.show(w, 'board', 0); await I.press(w, `${S} [data-wvadd="0"]`); await I.press(w, '.wavemenu [data-wmkind=""]', { noscroll: true }); await I.press(w, `${S} [data-gline="0.2"]`)
  if (!process.env.NOTYPE) for (const [l, cs, to, ld] of [[0, 'XA', '1030', '1200'], [1, 'YB', '1130', '1300']]) for (const [f, v] of [['cs', cs], ['to', to], ['ld', ld]]) await fill(`${S} [data-bfld="ff:0.2.${l}.${f}"]`, v)
  I.rec(I.TAG + 'before', await st())
  await p.evaluate(() => { window.__l = []; for (const t of ['pointerdown', 'mousedown', 'mouseup', 'click', 'blur', 'change', 'scroll']) addEventListener(t, e => __l.push(t + ':' + (e.target.dataset?.slot || e.target.dataset?.person || e.target.className || e.target.nodeName)), true) })
  I.rec('hit', await I.press(w, `${S} [data-slot="0.2.0.0.p"]`)); I.rec(I.TAG + 'seat pressed', await st()); await I.shot(w, 'v9-desk-first-name-1')
  const n = p.locator('#sbRoster .rpuck[data-person]:visible', { hasText: 'Havoc' }); I.rec('Havocs', await n.count())
  I.rec('hit', await I.press(w, n.first())); I.rec(I.TAG + 'Havoc pressed', await st()); I.rec('events', await p.evaluate(() => __l)); await I.shot(w, 'v9-desk-first-name-2')
  I.rec('toast', await p.evaluate(() => [...document.querySelectorAll('[class*=toast],[role=status]')].map(e => e.innerText).filter(Boolean)))
  await I.press(w, `${S} [data-slot="0.2.0.0.p"]`); await I.press(w, n.first()); I.rec(I.TAG + 'a second go', await st())
})
