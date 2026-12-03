// k-88 v2 (v2: c88-a-d from the window's left edge so the squadron button shows, the label moved; c88-b-d no longer on the page) - card 88, numbered 87 on the page since the host's read (where a squadron picked on Admin -> Users opens: at its top, the builder's call shown to him - the
// walk's S5). World `cards`, the day as it is. Saber (master admin, ad) on 142's Users, the page turned to its very foot
// by the mouse wheel ("From other squadrons" lit), then 149 picked from the top bar's "142 ▾": at rest - c88-a-d (as
// built: 149 at its top, "People" lit). Then choice B drawn by turning 149's page to its foot by the wheel (a real
// screen, standing in for "opens where you were"): c88-b-d. Both cut to Admin's column and the list.
// node docs/mock/2026-12-05-msq-s2-u6c-show/k-88.mjs   (from raptor-port/)
import { open, done, closeAll, signIn, users, sleep, say, fact, ring, unmark, shot, rest, lit, pick } from './k-lib.mjs'
const facts = {}
const s = await open('cards')
const toFoot = async () => { for (let i = 0; i < 80; i++) { const [y, m] = await s.page.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight]); if (y >= m - 1) break; await s.page.mouse.move(900, 450); await s.page.mouse.wheel(0, 600); await sleep(60) } await rest(s); await sleep(500) }
const where = () => s.page.evaluate(() => ({ y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight), sqn: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim() }))
const colBox = () => s.page.evaluate(() => { const a = document.querySelector('#page-admin .adm-nav, #page-admin .adm-rail, #page-admin aside'); const l = document.querySelector('#page-admin [data-testid="acc-groups"]')?.closest('.adm-card, .adm-pane, section'); const ra = a.getBoundingClientRect(), rl = (l || a).getBoundingClientRect(); return { x: ra.left, y: 0, w: rl.right - ra.left, h: innerHeight } })
try {
  await signIn(s, 'ad'); await users(s); await sleep(600)
  await toFoot(); facts.before = { ...(await where()), lit: await lit(s) }
  await pick(s, 149); await rest(s); await sleep(800)
  facts.a = { ...(await where()), lit: await lit(s) }
  const c = await colBox()
  const jb = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .adm-jump.on')].find(e => e.getBoundingClientRect().width > 1); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  /* v2 (the host's read, 5 Dec): the squadron button at the top left (reading 149) in the picture - the cut starts at
     the window's left edge; "People" ringed with no label over it, the words in a note under Admin's column */
  const sq = await s.page.evaluate(() => { const b = document.querySelector('#sqnMenuBtn'); const r = b.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, t: b.textContent.replace(/\s+/g, ' ').trim() } })
  facts.a.button = sq.t
  await ring(s, { x: sq.x, y: sq.y, w: sq.w, h: sq.h }, '149 picked here', 'below')
  if (jb) await ring(s, jb, null)
  const dataCard = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin button.adm-cat')].filter(b => b.getBoundingClientRect().width > 1).pop(); const r = e.getBoundingClientRect(); return { x: r.left, y: r.bottom } })
  await s.page.evaluate(([x, y]) => { const t = document.createElement('div'); t.className = 'k-mark'; t.textContent = 'As built: 149 opens at its top, People lit'; Object.assign(t.style, { position: 'fixed', left: x + 'px', top: (y + 18) + 'px', zIndex: 2147483647, pointerEvents: 'none', background: '#14B8A6', color: '#04211d', font: '600 12px/1.25 Arial, sans-serif', padding: '3px 7px', borderRadius: '5px', whiteSpace: 'nowrap' }); document.body.appendChild(t) }, [dataCard.x, dataCard.y])
  await shot(s, 'c88-a-d', { x: 0, y: 0, w: c.x + c.w, h: Math.min(c.h, dataCard.y + 60) }, 4); await unmark(s)
  await toFoot(); facts.b = { ...(await where()), lit: await lit(s) }
  const jb2 = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .adm-jump.on')].find(e => e.getBoundingClientRect().width > 1); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  if (jb2) await ring(s, jb2, 'B (drawn): 149 would open at its foot, where you were on 142', 'below')
  await shot(s, 'c88-b-d', c, 4)
  facts.errs = s.errs
} finally { fact('c88', facts); await done(s); await closeAll() }
say(JSON.stringify(facts, null, 1))
