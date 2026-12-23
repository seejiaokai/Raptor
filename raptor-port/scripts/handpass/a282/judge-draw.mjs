// The walk judge's drawing look (chat A282, 5 Dec 26): the built bell brought to the drawn state of e3d / e3d2 (Saber,
// 142, 149 and 150 switched on; "Hunter 142 · Given Plan of 149 · Kestrel"; a 142 Duty "You were added · Hunter") and
// pictured at 2x, unread, then one line read, then two on; each laid BESIDE its approved drawing at one height. The eight
// starting colours in one picture last (desktop only). `--size d` (Chromium 1536, 2x) or `p` (WebKit 402, 3x).
//   cd raptor-port && node scripts/handpass/a282/judge-draw.mjs --out <folder> --dist <build> --size d|p
import * as L from './a282-lib.mjs'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
const { say, row, J, sleep } = L
const argv = process.argv.slice(2); const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d }
const size = arg('size', 'd'), OUTDIR = resolve(arg('out', '.'))
L.lot('judge-draw' + size, 'a282 judge-draw v1')
const DRAWN = resolve('docs/mock/2026-11-25-msq-pick-guard-q3/drawn')
const p = await L.profile({ size: size === 'p' ? L.PHONE : { ...L.DESK, scale: 2 } }); const s = await L.win(p)
const LIST = '[data-testid="bell-list"]'
await L.signIn(s, 'ad', 'a')
await L.newSquadron(s, 150, 'Kestrel · 149')
await L.as(s, 'ad9'); const g = await L.setAccess(s, 'Hunter', '149', 'plan')
await L.as(s, 'ad2'); await L.go(s, 'inputs')
await L.press(s, '[data-icday="2026-12-09"]', null, 600); await L.press(s, '#icPopAdd', null, 700)
const sab = await s.page.evaluate(() => ([...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim() === 'Saber') || {}).value)
if (sab) { await L.selectIn(s, '#inpEditPerson', sab); await L.selectIn(s, '#inpEditType', 'Duty'); await L.press(s, '#inpEditSave', null, 900) }
if (await L.shown(s, '.floatwin.inpedwin .win-x')) await L.press(s, '.floatwin.inpedwin .win-x', null, 400)
await L.as(s, 'ad', 'a'); await L.go(s, 'viewsched')
await L.bellOpen(s); await L.showSet(s, { '142': true, '149': true, '150': true }); await sleep(300)
const b1 = await L.bellRead(s); const pUnread = await L.shot(s, `draw-${size}-three-on-unread`, LIST)
row(`draw ${size}: Saber, three on, unread`, 'RECORD', { g, sab: !!sab, lines: b1?.lines?.map(l => `${l.num?.t || '-'}|${l.words}|${l.after?.t || ''}|${l.unread ? 'U' : 'r'}`), show: b1?.show?.map(x => `${x.t}:${x.color}`) })
/* one line read: the Duty line tapped (it opens the input), the bell opened again */
await L.lineTap(s, /Duty/); await sleep(600); if (await L.shown(s, '.floatwin.inpedwin .win-x')) await L.press(s, '.floatwin.inpedwin .win-x', null, 400)
await L.go(s, 'viewsched'); await L.bellOpen(s); await sleep(300)
const b2 = await L.bellRead(s); const pRead = await L.shot(s, `draw-${size}-three-on-one-read`, LIST)
row(`draw ${size}: one line read`, 'RECORD', { lines: b2?.lines?.map(l => `${l.num?.t || '-'}|${l.words}|${l.unread ? 'U' : 'r'}`) })
await L.showSet(s, { '150': false }); await sleep(300); const pTwo = await L.shot(s, `draw-${size}-two-on`, LIST)
await L.bellClose(s)
/* side by side, one height, labels */
async function beside(drawn, built, name) {
  const pg = await p.ctx.newPage(); await pg.setViewportSize({ width: 1700, height: 900 })
  /* (v2: a file address is refused inside the served page — each picture embedded as data) */
  const url = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
  await pg.setContent(`<body style="margin:0;background:#222;color:#ddd;font:14px sans-serif;display:flex;gap:16px;padding:8px"><div><div>APPROVED: ${drawn}</div><img src="${url(DRAWN + '/' + drawn)}" style="height:760px"></div><div><div>BUILD 7897f97c8: ${built}</div><img src="${url(OUTDIR + '/' + built)}" style="height:760px"></div></body>`)
  await sleep(500); const w = await pg.evaluate(() => document.body.scrollWidth)
  await pg.setViewportSize({ width: Math.min(1700, w + 16), height: 800 })
  await pg.screenshot({ path: OUTDIR + '/' + name }); await pg.close()
}
const sub = `judge-draw${size}`
if (size === 'p') { await beside('e3d-p-both-crop.png', `${sub}/${pUnread}`, `${sub}/beside-e3d-p.png`) }
else {
  await beside('e3d-d-both-crop.png', `${sub}/${pUnread}`, `${sub}/beside-e3d-d.png`)
  await beside('e3d2-d-both-read-crop.png', `${sub}/${pRead}`, `${sub}/beside-e3d2-d.png`)
  await beside('e3h-d-bell-crop.png', `${sub}/${pTwo}`, `${sub}/beside-e3h-d.png`)
}
await L.finish()
