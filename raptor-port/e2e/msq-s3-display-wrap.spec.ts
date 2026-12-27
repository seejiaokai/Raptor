/* Admin → Display's preview with many squadrons — his D3443, card 155 (8 Dec 26, "As recommended"; Look only:
   [MSQ-S3-BELL]): "on Admin → Display the preview's Show buttons wrap onto a second line when they do not fit its
   width, the second line starting under the first button, so every squadron's colour shows at once; the real bell's
   Show row stays one row that slides" (D2321).
   Why a browser test: jsdom lays nothing out, so neither where a button wraps nor whether it is cut at the preview's
   edge can be held in Vitest. The fault, drawn on the real app (chat 322, `scripts/handpass/c322/c322-r5-draw.mjs`):
   with eight squadrons the preview — a look only (`inert`), never slid — cut its row after 151 on a desktop and after
   150 on a phone, so a colour slid for 152 or 153 never showed there.
   Eight squadrons are made the way an admin makes them, on Admin → Squadrons; Saber is a master admin, so his bell and
   his Display list every one of them (state/bellsqn.ts). */
import { expect, test, type Page } from '@playwright/test'

const SIZES = [
  { name: 'desktop', width: 1536, height: 864 },
  { name: 'phone', width: 402, height: 874 },
]

async function signIn(page: Page) {
  await page.goto('/?fresh=1')
  await page.fill('#luser', 'ad')
  await page.fill('#lpass', 'a')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
}

async function toAdmin(page: Page) {
  const top = page.locator('#topnav a[data-page="admin"]')
  if (await top.isVisible()) await top.click()
  else {
    await page.click('#burger')
    await page.locator('#drawerNav a[data-page="admin"]').click()
  }
  await page.waitForFunction(() => (window as unknown as { CURPAGE?: string }).CURPAGE === 'admin')
}

async function category(page: Page, name: string) {
  const back = page.locator('#page-admin .adm-back').locator('visible=true')
  if (await back.count()) await back.first().click()
  await page.locator('#page-admin button.adm-cat', { hasText: new RegExp('^\\s*' + name) }).locator('visible=true').first().click()
}

/* "+ New squadron", its first admin Hunter (142's) — Saber, a master admin, is not offered and sees them all anyway */
async function newSquadron(page: Page, num: string) {
  await category(page, 'Squadrons')
  await page.click('#sqNew')
  await page.fill('#sqNewNum', num)
  const opts = await page.locator('#sqNewAdmin option').allTextContents()
  await page.locator('#sqNewAdmin').selectOption({ label: opts.find(o => /Hunter/.test(o))! })
  await page.click('#sqNewSave')
  await expect(page.locator('#sqNew')).toBeVisible()
}

/* each Show button's box, and the box it must stay inside */
const boxes = (page: Page, row: string, edge: string) => page.evaluate(([r, e]) => {
  const rowEl = document.querySelector(r) as HTMLElement
  const bs = [...rowEl.querySelectorAll('.fchip')].map(b => { const x = b.getBoundingClientRect(); return { l: x.left, r: x.right, t: x.top, b: x.bottom } })
  const ed = (rowEl.closest(e) as HTMLElement).getBoundingClientRect()
  return { bs, edgeL: ed.left, edgeR: ed.right, slides: rowEl.scrollWidth > rowEl.clientWidth + 1 }
}, [row, edge])

for (const size of SIZES) {
  test(`D3443: the Display preview's Show buttons wrap under the first, every one in sight; the bell still slides (${size.name})`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width: size.width, height: size.height })
    await signIn(page)
    await toAdmin(page)
    for (const n of ['143', '145', '150', '151', '152', '153']) await newSquadron(page, n)

    await category(page, 'Display')
    const pre = '[data-testid="display-preview"] .bl-sqns'
    await expect(page.locator(pre)).toBeVisible()
    const p = await boxes(page, pre, '.bell-list')
    expect(p.bs.length).toBe(8)
    // every button whole inside the preview's list, none cut at its edge
    for (const b of p.bs) {
      expect(b.l).toBeGreaterThanOrEqual(p.edgeL)
      expect(b.r).toBeLessThanOrEqual(p.edgeR)
    }
    // more than one line, and each later line starts under the first button
    const tops = [...new Set(p.bs.map(b => Math.round(b.t)))]
    expect(tops.length).toBeGreaterThan(1)
    for (const t of tops.slice(1)) {
      const first = p.bs.find(b => Math.round(b.t) === t)!
      expect(Math.abs(first.l - p.bs[0].l)).toBeLessThanOrEqual(1)
    }
    // the lines do not overlap: a gap between one line's foot and the next line's top
    const line2 = p.bs.find(b => Math.round(b.t) === tops[1])!
    expect(line2.t).toBeGreaterThanOrEqual(p.bs[0].b)

    // the real bell: its Show row stays ONE row that slides (D2321), untouched by the preview's wrap
    await page.locator('.bellbtn:visible').first().click()
    const real = '[data-testid="bell-show"]'
    await expect(page.locator(real)).toBeVisible()
    const r = await boxes(page, real, '.bell-list')
    expect(r.bs.length).toBe(8)
    expect(new Set(r.bs.map(b => Math.round(b.t))).size).toBe(1)
    expect(r.slides).toBe(true)
  })
}
