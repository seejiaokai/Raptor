// The drawing check's part list for Admin → Display, "Squadron colours" — the bell section's step BL2 (his D2639, D2640,
// D2649, D2652 N2 a–e, D2731 Q1–Q3, D3359 Reset; chat 298, 5 Dec 26). The approved drawings:
//   docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g-d-display-crop.png        desktop, 149 opened, gold
//   docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g-p-display-crop.png        his iPhone (WebKit), the same
//   docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g2-d-display-moved-crop.png desktop, 149's colour slid to green #2FB36D
// drawn by scripts/handpass/n176/draw-r5b-display.mjs (both sizes at a device scale of 2, as n175/lib.mjs mk). Its world
// (round 1's Saber bell, .tmp/n176-draw/state-e3s.json) and its 4700 build are gone, so the drawing cannot be replayed as
// drawn: the records are the drawing's own recipe REDRAWN on the build under check (../msq-s3-display-redraw.mjs, its
// header names its two adaptations), and that script compares the redraw's colour column with the approved picture
// pixel for pixel, so the record is known to draw what was approved there (or how it does not).
//
// THE WORLD, both sides: the demo's, signed in as Saber (ad / a, master admin, home 142), with 150 made by Admin →
// Squadrons → "+ New squadron" (Home base; first admin Kestrel · 149 where the form asks) — n176/world.mjs step 1's
// presses — so the page holds 142, 149 and 150 as the drawing's did. NOT the drawing's world, and so NOT COMPARED:
// the preview's lines (the drawing's five bell lines against today's demo bell), and the rail's Users entry, which today
// carries its People / From other squadrons list (S2's step U6, built after the drawing) — the Display entry is
// therefore measured from the Data entry above it, never from the page's top.
// The build's slider handles are drawn by the browser (no box of their own): each is measured by a see-through stand-in
// laid exactly where the browser puts a 20px handle on a 14px track — the track's left + 10 + (value − min) /
// (max − min) × (width − 20) — coloured by the track's own --thumb (the colour the stylesheet paints the handle).
//
// Record (from raptor-port/, a built dist; the redraw's pictures to a scratch folder):
//   P_OUT=<scratch> DRAWCHECK_SPEC=scripts/drawcheck/specs/msq-s3-display.mjs DRAWCHECK_DIST=dist \
//     DRAWCHECK_ORIGIN=http://localhost:4298 DRAWCHECK_APPROVED=docs/mock/2026-11-25-msq-pick-guard-q3/drawn \
//     DRAWCHECK_DRAWN_ON='redrawn on <branch> at <commit>' \
//     node --import ./scripts/drawcheck/record.mjs scripts/drawcheck/msq-s3-display-redraw.mjs
// Check a build:  node scripts/drawcheck/check.mjs scripts/drawcheck/specs/msq-s3-display.mjs --dist dist --out <folder>
import { fileURLToPath } from 'node:url'

export const APPROVED = fileURLToPath(new URL('../../../docs/mock/2026-11-25-msq-pick-guard-q3/drawn', import.meta.url))
const QUIET = '*{scroll-behavior:auto !important} *,*::before,*::after{transition:none !important;animation:none !important}'
const wait = ms => new Promise(r => setTimeout(r, ms))
const press = async (page, phone, l, ms = 600) => { l = typeof l === 'string' ? page.locator(l).filter({ visible: true }).first() : l; await l.scrollIntoViewIfNeeded().catch(() => {}); if (phone) await l.tap({ timeout: 8000 }); else await l.click({ timeout: 8000 }); await wait(ms) }
async function toAdmin(page, phone) {
  if (await page.evaluate(() => window.CURPAGE) === 'admin') return
  if (phone) { await press(page, phone, '#burger', 700); await press(page, phone, '#drawerNav a[data-page="admin"]', 1000) }
  else await press(page, phone, '#topnav a[data-page="admin"]', 1000)
  await page.waitForFunction(() => window.CURPAGE === 'admin', null, { timeout: 8000 })
}
async function adminCat(page, phone, label) {
  await toAdmin(page, phone)
  if (await page.locator('.adm-back').filter({ visible: true }).count()) await press(page, phone, '.adm-back', 500)
  await press(page, phone, page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: new RegExp('^\\s*' + label) }).first(), 900)
}

/* THE WORLD (above): signed in as Saber, 150 made by the "+ New squadron" form. Returns a sentence when it cannot. */
export async function displayWorld(page, { origin, phone }) {
  await page.goto(origin + '/')
  await page.waitForSelector('#luser', { timeout: 20000 })
  await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  if (!(await page.waitForFunction(() => window.CURPAGE != null && !!document.querySelector('#vWeek .day, #page-viewsched, #page-admin'), null, { timeout: 20000 }).then(() => true, () => false))) return 'not signed in as Saber'
  await page.addStyleTag({ content: QUIET }).catch(() => {})
  await adminCat(page, phone, 'Squadrons')
  await press(page, phone, '#sqNew', 600)
  await page.fill('#sqNewNum', '150')
  await page.selectOption('#sqNewPlace', 'p1')
  await press(page, phone, '#sqNewSave', 900)
  if (await page.locator('#sqNewSave').filter({ visible: true }).count()) {
    await page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' }).catch(() => {})
    await press(page, phone, '#sqNewSave', 900)
  }
  if (await page.locator('#sqNewSave').filter({ visible: true }).count()) return '"+ New squadron" did not make 150: ' + (await page.evaluate(() => document.querySelector('#sqNewNote, .od-err')?.textContent?.trim() || 'the form stayed open'))
}

/* the build's way to the drawing's screen: the world, Admin → Display, 149 opened by a press of its row; `slide` moves
   149's sliders to the drawn green (hue 148, lightness 44 — #2FB36D's; the build keeps 149's own saturation, so the
   colour slid is the build's nearest, named in the report) */
const reach = (slide = null) => async (page, { origin, phone }) => {
  const why = await displayWorld(page, { origin, phone }); if (why) return why
  await adminCat(page, phone, 'Display')
  if (!(await page.locator('[data-testid="display-page"]').filter({ visible: true }).count())) return 'Admin → Display did not open'
  for (const n of ['142', '149', '150']) if (!(await page.locator(`[data-testid="display-row-${n}"]`).count())) return `Display has no row for ${n}`
  await press(page, phone, '[data-testid="display-row-149"] .dsp-rowbtn', 500)
  if (!(await page.locator('[data-testid="display-hue"]').count())) return '149 did not open'
  if (slide) {
    await page.locator('[data-testid="display-hue"]').fill(String(slide.h)); await wait(200)
    await page.locator('[data-testid="display-light"]').fill(String(slide.l)); await wait(300)
  }
  await page.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur?.() })
  /* the handles' stand-ins (above) */
  await page.evaluate(() => {
    for (const id of ['display-hue', 'display-light']) {
      const i = document.querySelector(`[data-testid="${id}"]`), r = i.getBoundingClientRect()
      const min = +i.min, max = +i.max, v = +i.value, cx = r.left + 10 + (max > min ? (v - min) / (max - min) : 0) * (r.width - 20), cy = r.top + r.height / 2
      const d = document.createElement('div'); d.dataset.dcThumb = id
      Object.assign(d.style, { position: 'absolute', left: (cx - 10 + scrollX) + 'px', top: (cy - 10 + scrollY) + 'px', width: '20px', height: '20px', borderRadius: '50%', background: getComputedStyle(i).getPropertyValue('--thumb').trim(), opacity: '1', pointerEvents: 'none', zIndex: '-1' })
      document.body.appendChild(d)
      /* the strip's stand-in (his D3401, card 135 — chat 317): on a touch screen the slider is 44 tall and draws its
         14-tall strip through its track, in its middle, the element itself see-through; so the strip is measured where
         it is drawn — 14 tall, centred, the element's width, its corners and the --track shading the stylesheet paints —
         never by the element's box (on a mouse-only screen the two are the same box) */
      const t = document.createElement('div'); t.dataset.dcTrack = id
      Object.assign(t.style, { position: 'absolute', left: (r.left + scrollX) + 'px', top: (cy - 7 + scrollY) + 'px', width: r.width + 'px', height: '14px', borderRadius: '7px', background: getComputedStyle(i).getPropertyValue('--track').trim(), pointerEvents: 'none', zIndex: '-1' })
      document.body.appendChild(t)
    }
  })
  await wait(200)
}

const P = (name, label, draw, build, check, more = {}) => ({ name, label, draw, build, check, ...more })
const WORDS = ['colour', 'letters', 'text']
const BOX = ['place', 'size', 'fill', 'edge', 'corners']
const row = n => `[data-testid="display-row-${n}"]`
const drow = n => `[data-r5b-row="${n}"]`
/* the pane and what is inside it — both sizes */
const pane = [
  P('pane', 'the Display pane', '#page-admin .adm-pane', '#page-admin .adm-pane', ['place', 'width', 'fill', 'edge', 'corners']),
  P('pane-head', 'the pane\'s title "DISPLAY"', '#page-admin .adm-pane-head h3', '#page-admin .adm-pane-head h3', ['place', 'words-place', ...WORDS], { rel: 'pane' }),
  P('grid', 'the page\'s columns (colours, then the preview)', '#r5bGrid', '#page-admin .dsp-grid', ['place', 'width'], { rel: 'pane' }),
  P('colours-head', 'the heading "SQUADRON COLOURS"', '#r5bGrid > div:first-child > h4.adm-sub', '#page-admin .dsp-colours > h4.adm-sub', ['place', 'words-place', ...WORDS], { rel: 'grid' }),
  P('lead', 'the quiet line "How each squadron looks…"', '#r5bGrid > div:first-child > p.adm-note', '#page-admin .dsp-lead', ['place', 'width', 'words-place', ...WORDS], { rel: 'grid' }),
  ...['142', '149', '150'].flatMap(n => [
    P(`row-${n}`, `${n}'s row${n === '149' ? ' (opened: the raised card)' : ''}`, drow(n), row(n), n === '149' ? ['place', 'size', 'fill', 'edge', 'corners'] : ['place', 'size', 'edge'], { rel: 'grid' }),
    P(`box-${n}`, `${n}'s number box`, `${drow(n)} .bl-sqn`, `${row(n)} .bl-sqn`, ['place', 'size', 'fill', 'edge', 'corners', 'colour', 'letters', 'text'], { rel: `row-${n}` }),
    P(`swatch-${n}`, `${n}'s round swatch`, `${drow(n)} > div:first-child > span:nth-child(2)`, `${row(n)} .dsp-swatch`, ['place', 'size', 'fill', 'corners'], { rel: `row-${n}` }),
  ]),
  P('colour-label', 'the label "COLOUR"', `${drow(149)} .mfield label`, `${row(149)} .mfield label`, ['place', 'words-place', ...WORDS], { rel: 'row-149' }),
  /* a track's picture is its shading (`fill` compares it word for word): the rainbow, or the colour's dark-to-pale run */
  P('hue', 'the Colour slider\'s track (the build\'s: its stand-in, above — D3401)', '#r5bHue', '[data-dc-track="display-hue"]', ['place', 'size', 'fill', 'corners'], { rel: 'row-149' }),
  P('hue-handle', 'the Colour slider\'s handle (the build\'s: its stand-in, above)', '#r5bHue > div', '[data-dc-thumb="display-hue"]', ['place', 'size', 'fill'], { rel: 'row-149' }),
  P('bright-label', 'the label "BRIGHTNESS"', { sel: `${drow(149)} .mfield label`, nth: 1 }, { sel: `${row(149)} .mfield label`, nth: 1 }, ['place', 'words-place', ...WORDS], { rel: 'row-149' }),
  P('bright', 'the Brightness slider\'s track (the build\'s: its stand-in, above — D3401)', '#r5bBright', '[data-dc-track="display-light"]', ['place', 'size', 'fill', 'corners'], { rel: 'row-149' }),
  P('bright-handle', 'the Brightness slider\'s handle (the build\'s: its stand-in, above)', '#r5bBright > div', '[data-dc-thumb="display-light"]', ['place', 'size', 'fill'], { rel: 'row-149' }),
  P('save', 'Save', `${drow(149)} .acc-acts .abtn.primary`, '[data-testid="display-save"]', [...BOX, 'words-place', ...WORDS], { rel: 'row-149' }),
  P('reset', 'Reset', `${drow(149)} .acc-acts .abtn:not(.primary)`, '[data-testid="display-reset"]', [...BOX, 'words-place', ...WORDS], { rel: 'row-149' }),
  P('preview-head', 'the heading "PREVIEW"', '#r5bPreview > h4.adm-sub', '#page-admin .dsp-preview > h4.adm-sub', ['place', 'words-place', ...WORDS], { rel: 'grid' }),
  /* the preview's box: its place and width only — its lines are the bell's of each world (above), so its height and words
     are not compared */
  P('preview', 'the preview (its box: place and width only)', '#r5bBell', '#page-admin .dsp-preview .bell-list', ['place', 'width', 'fill', 'edge', 'corners'], { rel: 'grid' }),
]
/* the desktop's rail entry (the phone drills past the rail) */
const rail = [
  P('rail-data', 'the rail\'s Data entry (only the place the Display entry is measured from)', { sel: '#page-admin .adm-rail .adm-cat', nth: 3 }, { sel: '#page-admin .adm-rail .adm-cat', nth: 3 }, ['size']),
  P('rail-display', 'the rail\'s Display entry, selected', '#r5bCat', '#page-admin .adm-rail .adm-cat.on', ['place', 'size', 'fill', 'edge', 'corners'], { rel: 'rail-data' }),
  P('rail-display-name', 'its name "Display"', '#r5bCat .adm-cat-l', '#page-admin .adm-rail .adm-cat.on .adm-cat-l', ['place', ...WORDS], { rel: 'rail-display' }),
  P('rail-display-sub', 'its line "Squadron colours"', '#r5bCat .adm-cat-s', '#page-admin .adm-rail .adm-cat.on .adm-cat-s', ['place', ...WORDS], { rel: 'rail-display' }),
]

const SHOT = 'scripts/drawcheck/msq-s3-display-redraw.mjs'
export default {
  name: 'BL2 — Admin → Display, "Squadron colours" (his D2639, D2652 N2, D2731, D3359)',
  slug: 'msq-s3-display',
  origin: 'http://localhost:4298',
  records: fileURLToPath(new URL('../../../docs/mock/2026-11-25-msq-pick-guard-q3/drawcheck/', import.meta.url)),
  states: [
    { id: 'e3g-d', title: '149 opened, gold — desktop', drawing: { script: SHOT, shot: 'e3g-d-display-crop' }, reach: reach(), parts: [...rail, ...pane] },
    { id: 'e3g-p', title: '149 opened, gold — iPhone (WebKit)', phone: true, engine: 'webkit', drawing: { script: SHOT, shot: 'e3g-p-display-crop' }, reach: reach(), parts: pane },
    { id: 'e3g2-d', title: '149\'s colour slid to green, not saved — desktop', drawing: { script: SHOT, shot: 'e3g2-d-display-moved-crop' }, reach: reach({ h: 148, l: 44 }), parts: [...rail, ...pane] },
  ],
  // every other difference goes to the host, then to him (D1426). Kept, his D3401 card 136 (7 Dec 26, "All as
  // recommended" — "the drawing check's eight differences his to keep, its part list to take them as built"): the
  // Brightness strip draws only the shades that can be picked, its handle where the colour's own brightness falls, and
  // the Colour handle kept inside its strip's ends (7.5px right of the drawing). Each handle's place keeps only the value
  // he saw; taken in here by chat 317, 8 Dec 26.
  accepted: [
    ...['e3g-d', 'e3g-p', 'e3g2-d'].map(state => ({ state, part: 'bright', check: 'fill', why: 'D3401 card 136 — Brightness draws only the shades that can be picked' })),
    { state: 'e3g-d', part: 'bright-handle', check: 'place', build: '51.7', why: 'D3401 card 136 — the handle where the colour\'s own brightness falls' },
    { state: 'e3g-p', part: 'bright-handle', check: 'place', build: '75.7', why: 'D3401 card 136 — the handle where the colour\'s own brightness falls' },
    { state: 'e3g2-d', part: 'bright-handle', check: 'place', build: '29.9', why: 'D3401 card 136 — the handle where the colour\'s own brightness falls' },
    { state: 'e3g-d', part: 'hue-handle', check: 'place', build: '43.2', why: 'D3401 card 136 — the Colour handle kept inside its strip\'s ends' },
    { state: 'e3g-p', part: 'hue-handle', check: 'place', build: '60.2', why: 'D3401 card 136 — the Colour handle kept inside its strip\'s ends' },
  ],
}
