// A driver that keeps its browsers open and runs the step files dropped in cmd/, one after another.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const APP = 'D:/raptor-work/chats/Raptor/hungry-blackwell-1f3d7f/raptor-port'
const { chromium, webkit } = createRequire(APP + '/package.json')('@playwright/test')
const { launchWalk, finishWalk } = await import(pathToFileURL(APP + '/scripts/handpass/walk-late.mjs').href)
const OUT = 'D:/raptor-work/595/walks/2026-12-25-fixes-2', CMD = OUT + '/' + (process.env.F2_CMD || 'cmd')
mkdirSync(CMD, { recursive: true })
const BASE = 'http://localhost:' + process.env.WALK_PORT
const S = { chromium, webkit, G: {} }
S.desk = await launchWalk(BASE, chromium, { headless: true })
if (process.env.D125) S.d125 = await launchWalk(BASE, chromium, { headless: true, args: ['--force-device-scale-factor=1.25', '--window-size=1229,800'] })
else if (!process.env.NOPHONE) S.phone = await launchWalk(BASE, webkit, { headless: true })
S.versions = `Chromium ${S.desk.version()}${S.phone ? ', WebKit ' + S.phone.version() : ''}`
writeFileSync(CMD + '/ready', S.versions)
const started = Date.now()
const AF = Object.getPrototypeOf(async function () {}).constructor
let n = 0
while (Date.now() - started < 42 * 60e3) {
  const todo = readdirSync(CMD).filter(f => f.endsWith('.js') && !existsSync(CMD + '/' + f.replace('.js', '.out'))).sort()
  if (existsSync(CMD + '/quit')) break
  if (!todo.length) { await new Promise(r => setTimeout(r, 200)); continue }
  const f = todo[0]; let L; try { L = await import(pathToFileURL(OUT + '/f2-lib.mjs').href + '?n=' + (++n)) } catch (e) { writeFileSync(CMD + '/' + f.replace('.js', '.out'), 'LIB ' + e.stack); continue }
  let tail = ''
  try {
    const body = readFileSync(CMD + '/' + f, 'utf8')
    const r = await new AF('S', 'L', 'G', `const {${Object.keys(L).join(',')}} = L;\n` + body)(S, L, S.G)
    if (r !== undefined) tail = '\n=> ' + (typeof r === 'string' ? r : JSON.stringify(r, null, 1))
  } catch (e) { tail = '\nSTOPPED ' + String(e.stack).split('\n').slice(0, 14).join('\n') }
  writeFileSync(CMD + '/' + f.replace('.js', '.out'), L.lines.join('\n') + tail + (L.errs.length ? '\nERRORS ' + L.errs.join('\n') : '') + `\n[${Math.round((Date.now() - started) / 60e3)} min in]`)
}
writeFileSync(CMD + '/ended', String(new Date()))
await finishWalk(0)
