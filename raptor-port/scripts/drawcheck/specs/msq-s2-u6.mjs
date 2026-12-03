// THE DRAWING CHECK FOR S2's STEP U6 — the jumps on Admin → Users (his D2651, D2652 way A, D2730; his answers A D3102, B
// D3103, C D3104; D3126 the fourth look), its brief's decision 8: the approved drawings of the jumps (s2-02, j6-*, s2-11-*,
// s2-03-*) cannot be replayed — their world and build are gone (msq-s2-u4.mjs's header) — so this spec records the U6
// questions kit's own drawing (docs/mock/2026-12-02-msq-s2-u6-questions/u6-draw.mjs, `drawJumps`) REPLAYED on the build it
// was drawn on (index-BgsJKOC5.js, 452a94158 — the jumps not yet built, so the kit draws them into the page), and the
// build is measured against it. That drawing was compared by eye with the approved ones in Pass B (s2-02: the kit's list
// 12px taller — built to s2-02, the approved; the build report §4) and Pass C1 (j6-p-149, s2-11-*, card 70); the stuck
// look follows Pass 0 §8 answer 1 (the coordinator's: the phone's part stuck 6px up under the bar — j6-p-mid's 93 — where
// the kit's sticks at the bar, 97), so those differences are expected and named, never kept here without his ruling.
//   states (each on the kit's world jump142, Hunter on his 142 — laid in before the app's first script, lib.mjs layWorld):
//     top-d  the desktop at the page's top: the list under "Users", People lit (kit q0-top-d)
//     top-p  his iPhone at the page's top: the row of jumps under the search (kit q0-top-p)
//     mid-d  the desktop 45% down: the top row stuck under the bar — card A (kit q1-rec-d)
//     mid-p  his iPhone 45% down: the search and the row of jumps stuck (kit q1-ctx-p)
// Record (the kit's build served at the kit's address; its pictures to a scratch folder; the approved = the kit's own):
//   DRAWCHECK_SPEC=scripts/drawcheck/specs/msq-s2-u6.mjs DRAWCHECK_DIST=<452a94158's dist> DRAWCHECK_ORIGIN=http://localhost:4756 \
//   DRAWCHECK_APPROVED=docs/mock/2026-12-02-msq-s2-u6-questions P_OUT=<scratch> \
//     node --import ./scripts/drawcheck/record.mjs docs/mock/2026-12-02-msq-s2-u6-questions/u6-draw.mjs d,p
// Check: node scripts/drawcheck/check.mjs scripts/drawcheck/specs/msq-s2-u6.mjs --dist dist --out <folder>
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = fileURLToPath(new URL('../../../', import.meta.url))
const WORLD = join(ROOT, '.tmp/u6-draw/jump142.json')
const SHOT = 'docs/mock/2026-12-02-msq-s2-u6-questions/u6-draw.mjs'

/* reaching the kit's screen on the build: the world laid in, Hunter signed in, Admin → Users, the page where the kit put it
   (its top, or 45% of the way down) — no fixed waits: each step waits on what it needs */
const reach = at => async (page, { origin, phone }) => {
  const state = JSON.parse(readFileSync(WORLD, 'utf8').replace(/http:\/\/localhost:\d+/g, origin))
  const items = state.origins.find(o => o.origin === origin)?.localStorage
  if (!items) return 'no world for ' + origin
  await page.addInitScript(items => {
    if (sessionStorage.getItem('laid-world')) return
    localStorage.clear(); for (const { name, value } of items) localStorage.setItem(name, value)
    sessionStorage.setItem('laid-world', '1')
  }, items)
  await page.goto(origin + '/'); await page.waitForSelector('#luser')
  await page.fill('#luser', 'ad2'); await page.fill('#lpass', 'a2')
  const signedIn = () => page.waitForFunction(() => typeof window.go === 'function' && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin'), null, { timeout: 15000 }).then(() => true, () => false)
  await page.click('#loginForm button[type=submit]')
  if (!(await signedIn())) { await page.click('#loginForm button[type=submit]'); if (!(await signedIn())) return 'not signed in' }
  await page.evaluate(() => window.go('admin'))
  await page.waitForFunction(() => window.CURPAGE === 'admin')
  const users = page.locator('#page-admin button.adm-cat:has-text("Users")')
  if (phone) await users.tap(); else await users.click()
  await page.waitForFunction(() => (document.getElementById('accOtherHead')?.getBoundingClientRect().height || 0) > 0)
  await page.evaluate(at => { const max = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, at === 'mid' ? Math.round(max * 0.45) : 0) }, at)
  /* at rest: the scroll unchanged over ten frames; and stuck where the kit's rows were (mid) */
  await page.waitForFunction(() => new Promise(r => { let n = 0, last = -1; const f = () => { n = scrollY === last ? n + 1 : 0; last = scrollY; if (n >= 10) r(true); else requestAnimationFrame(f) }; f() }))
  if (at === 'mid') await page.waitForFunction(() => document.getElementById('accTop').hasAttribute('data-stuck'))
  await page.evaluate(() => document.activeElement?.blur?.())
}

const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build, check, ...more })
const LOOK = ['fill', 'edge', 'corners']
const WORDS = ['colour', 'letters']
const KEYS = ['people', 'outgoing', 'incoming', 'others']
/* the desktop's list: the Users entry (the kit widened the entry's own button; the build draws a card round it and the
   list — decision 3: a measure of the entry's look goes to the card) and its four lines */
const deskList = [
  P('users-card', 'the Users entry with its list', '#page-admin .adm-cat.on', '#page-admin .adm-catcard.on', ['place', 'size', ...LOOK]),
  ...KEYS.map(k => P(`jump-${k}`, `the "${k}" line of the list`, `#u6Jumps [data-jump="${k}"]`, `.adm-jumps [data-jump="${k}"]`, ['place', 'size', 'fill', 'corners', 'text', ...WORDS], { rel: 'users-card' })),
]
const deskTop = [
  P('search', 'the search box', '#accTop .od-find', '#accTop .od-find', ['place', 'size']),
  P('filter', 'the Filter button', '#accFilter', '#accFilter', ['place', 'size'], { rel: 'search' }),
  P('add-btn', 'the "+ Add a person" button', '#accAddOpen', '#accAddOpen', ['place', 'size'], { rel: 'search' }),
]
/* the phone: the search row, the row of jumps and each jump (the app's chip), "+ Add a person" under them */
const phoneRow = [
  P('find-row', 'the search and Filter row', '#page-admin .od-findrow', '#page-admin .od-findrow', ['place', 'size']),
  P('jumps', 'the row of jumps', '#u6Jumps', '#accTop .od-jumps', ['place', 'size'], { rel: 'find-row' }),
  ...KEYS.map(k => P(`jump-${k}`, `the "${k}" jump`, `#u6Jumps [data-jump="${k}"]`, `#accTop .od-jumps > [data-jump="${k}"]`, ['place', 'size', ...LOOK, 'text', ...WORDS], { rel: 'jumps' })),
]
const phoneAdd = [P('add-btn', 'the "+ Add a person" button', '#accAddOpen', '#accAddOpen', ['place', 'size', 'text'], { rel: 'jumps' })]

export default {
  name: 'S2 U6 — the jumps on Admin → Users (his D2652 way A, D3102–D3104, D3126)',
  slug: 'msq-s2-u6',
  origin: 'http://localhost:4312',
  records: fileURLToPath(new URL('../../../docs/mock/2026-12-03-msq-s2-u6-passC2/drawcheck/', import.meta.url)),
  states: [
    { id: 'top-d', title: 'The page\'s top, the list under "Users", People lit — desktop', drawing: { script: SHOT, shot: 'q0-top-d' }, reach: reach('top'), parts: [...deskList, ...deskTop] },
    { id: 'top-p', title: 'The page\'s top, the row of jumps under the search — iPhone (WebKit)', phone: true, engine: 'webkit', drawing: { script: SHOT, shot: 'q0-top-p' }, reach: reach('top'), parts: [...phoneRow, ...phoneAdd] },
    { id: 'mid-d', title: '45% down, the top row stuck under the bar (card A) — desktop', drawing: { script: SHOT, shot: 'q1-rec-d' }, reach: reach('mid'), parts: [...deskTop, ...deskList] },
    { id: 'mid-p', title: '45% down, the search and the row of jumps stuck — iPhone (WebKit)', phone: true, engine: 'webkit', drawing: { script: SHOT, shot: 'q1-ctx-p' }, reach: reach('mid'), parts: phoneRow },
  ],
  // nothing kept: every difference goes to the coordinator, then to him (D1426)
  accepted: [],
}
