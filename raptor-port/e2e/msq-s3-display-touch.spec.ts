/* Admin → Display's two sliders under a finger — his D3401, card 135 (7 Dec 26, "All as recommended"; Look only:
   [MSQ-S3-BELL]): "on a touch screen each slider takes a touch across a 44-tall area, its look unchanged" — the
   sliders' touch area grows from the 14-tall strip to 44 tall (Apple's size for a finger), nothing on screen
   changing, a finger landing just above or below the strip catching it.
   Why a browser test: jsdom draws nothing, so neither where a finger lands nor what the strip looks like can be held
   in Vitest. The first walk of BL2 (chat 299, the sheet docs/handpass/2026-12-05-msq-s3-bl2.md §12, C10) measured the
   fault: the strip's tap height 14px, a drag starting 16px above it missed.
   What only his iPhone shows (lesson 21): Safari's own slider under a real thumb — a tap on the track, a drag that
   starts beside the handle. This holds the area in Chromium's touch; his look holds the rest.
   The look is measured by what is drawn (lesson 22): the strip's painted rows read from a picture of the screen, never
   from the element's box, which is exactly what the fix makes taller than the strip. The numbers held are the ones the
   build drew before the fix (8 Dec 26, chat 317): the strip 14 tall, 6 under its label's box, 25 above what follows
   (the drawing e3g's gap, 5 Dec 26), the handle centred on the strip. */
import { expect, test, type Page } from '@playwright/test'

async function signIn(page: Page, u: string, p: string) {
  await page.goto('/')
  await page.fill('#luser', u)
  await page.fill('#lpass', p)
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(400)
}

/* Admin → Display, the first squadron's row opened (Saber's bell can show more than one squadron, so Display is his) */
async function openDisplay(page: Page) {
  const top = page.locator('#topnav a[data-page="admin"]')
  if (await top.isVisible()) await top.click()
  else {
    await page.click('#burger')
    await page.locator('#drawerNav a[data-page="admin"]').click()
  }
  await page.waitForFunction(() => (window as unknown as { CURPAGE?: string }).CURPAGE === 'admin')
  await page.locator('#page-admin button.adm-cat', { hasText: /^\s*Display/ }).locator('visible=true').first().click()
  await page.locator('[data-testid^="display-row-"] .dsp-rowbtn').first().click()
  await expect(page.getByTestId('display-hue')).toBeVisible()
  await expect(page.getByTestId('display-light')).toBeVisible()
}

/* The painted rows down one column of the screen, at CSS-pixel size, decoded in the page (no image library here). */
async function column(page: Page, x: number, y0: number, h: number) {
  const png = await page.screenshot({ clip: { x: Math.round(x), y: Math.round(y0), width: 1, height: Math.round(h) }, scale: 'css' })
  return page.evaluate(async b64 => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.width; c.height = img.height
    const g = c.getContext('2d')!
    g.drawImage(img, 0, 0)
    const d = g.getImageData(0, 0, 1, img.height).data
    return Array.from({ length: img.height }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]])
  }, png.toString('base64'))
}

/* Where the strip is drawn: down a column at 90% of its width, 40 above and below the element's middle, with the handle
   hidden for the moment of the picture (only the handle — the strip is what is measured), the run of rows unlike the
   card that crosses the middle. The card's own colour is read beside the slider, in its 9px margin, level with the
   middle — never above it, where (once the slider is 44 tall) the strip of the slider above can stand. */
async function paintedStrip(page: Page, testid: string) {
  const el = page.getByTestId(testid)
  await el.scrollIntoViewIfNeeded()
  const b = (await el.boundingBox())!
  const midY = b.y + b.height / 2
  await page.addStyleTag({ content: '#page-admin .dsp-range::-webkit-slider-thumb{opacity:0!important;box-shadow:none!important}' })
  await page.waitForTimeout(100)
  const y0 = midY - 40
  const px = await column(page, b.x + b.width * 0.9, y0, 80)
  const bg = (await column(page, b.x + b.width + 4, midY, 1))[0]
  await page.evaluate(() => { const s = [...document.querySelectorAll('style')].pop(); s?.remove() })
  const unlike = (p: number[]) => Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) > 40
  const mid = 40
  let top = mid, bot = mid
  while (top > 0 && unlike(px[top - 1])) top--
  while (bot < px.length - 1 && unlike(px[bot + 1])) bot++
  return { top: y0 + top, bottom: y0 + bot + 1, height: bot + 1 - top, painted: unlike(px[mid]), box: b }
}

/* The handle's painted rows down the column through its centre, 40 above and below the element's middle — its white
   ring is what stands out on every colour. */
async function paintedHandle(page: Page, testid: string) {
  const el = page.getByTestId(testid)
  const b = (await el.boundingBox())!
  const f = await el.evaluate(e => { const i = e as HTMLInputElement; return (Number(i.value) - Number(i.min)) / ((Number(i.max) - Number(i.min)) || 1) })
  const x = b.x + 10 + f * (b.width - 20)
  const y0 = b.y + b.height / 2 - 40
  const px = await column(page, x, y0, 80)
  const white = (p: number[]) => p[0] > 225 && p[1] > 225 && p[2] > 225
  const rows = px.map((p, i) => white(p) ? i : -1).filter(i => i >= 0)
  return { top: y0 + rows[0], bottom: y0 + rows[rows.length - 1] + 1 }
}

/* A finger over CDP (Chromium's touch): down, moved in steps, resting before it lifts (docs/walk-scripts.md §4) */
async function finger(page: Page, from: [number, number], to: [number, number], steps = 10) {
  const c = await page.context().newCDPSession(page)
  const send = (type: string, p: [number, number] | null) =>
    c.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: p ? [{ x: p[0], y: p[1], id: 1 }] : [] })
  await send('touchStart', from)
  for (let i = 1; i <= steps; i++) {
    await send('touchMove', [from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps])
    await page.waitForTimeout(25)
  }
  await page.waitForTimeout(120)
  await send('touchEnd', null)
  await page.waitForTimeout(150)
  await c.detach()
}

const valueOf = (page: Page, testid: string) => page.getByTestId(testid).evaluate(e => Number((e as HTMLInputElement).value))

/* The look before the fix, held after it: for each slider, whether the strip is drawn across the element's middle,
   its painted height, its gap under its label's box and above what follows, the handle's painted height and how far
   its middle sits from the strip's. Measured on the build before the fix (8 Dec 26), phone and desktop alike. */
const LOOK = { painted: true, strip: 14, fromLabel: 9, toNext: 25, handleOff: 0, handle: 20 }
async function expectLookUnchanged(page: Page) {
  for (const [id, next] of [['display-hue', '.dsp-edit .mfield:nth-child(2) label'], ['display-light', '.dsp-edit .acc-acts']] as const) {
    const s = await paintedStrip(page, id)
    const label = (await page.getByTestId(id).locator('xpath=preceding-sibling::label').boundingBox())!
    const after = (await page.locator(next).boundingBox())!
    const h = await paintedHandle(page, id)
    expect({
      painted: s.painted,
      strip: s.height,
      fromLabel: Math.round(s.top - (label.y + label.height)),
      toNext: Math.round(after.y - s.bottom),
      handleOff: Math.round((h.top + h.bottom) / 2 - (s.top + s.bottom) / 2),
      handle: Math.round(h.bottom - h.top),
    }, `${id}: drawn as before the fix`).toEqual(LOOK)
  }
}

test.describe('D3401 (card 135): a touch screen — each slider takes a finger across a 44-tall area', () => {
  test.use({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })

  /* Inside: 18 and 21 from the strip's middle (the area's edge is 22). Outside: 40 — well past the edge, so the area
     has not grown beyond 44 to take the label above or the next slider's. Not asserted: the few pixels just past the
     edge — Chromium's touch counts a finger a little outside a control as on it (before the fix a drag 18 below the
     14-tall strip moved it, 16 above did not: the first walk, C10), and Safari's edge there only his iPhone shows. */
  test('D3401: a finger landing 18 or 21 above or below the strip catches the slider; 40 away does not', async ({ page }) => {
    await signIn(page, 'ad', 'a')
    await openDisplay(page)
    for (const id of ['display-hue', 'display-light']) {
      for (const dy of [-18, 18, -21, 21, -40, 40]) {
        const s = await paintedStrip(page, id)
        const cy = (s.top + s.bottom) / 2
        const b = s.box
        /* start at the handle's own x, so a finger that is caught moves it from where it stands */
        const f = await page.getByTestId(id).evaluate(e => { const i = e as HTMLInputElement; return (Number(i.value) - Number(i.min)) / ((Number(i.max) - Number(i.min)) || 1) })
        const x0 = b.x + 10 + f * (b.width - 20)
        const x1 = f < 0.5 ? b.x + b.width * 0.85 : b.x + b.width * 0.15
        const v0 = await valueOf(page, id)
        await finger(page, [x0, cy + dy], [x1, cy + dy])
        const v1 = await valueOf(page, id)
        if (Math.abs(dy) <= 21) expect(v1, `${id}: a finger ${dy} from the strip's middle moves it`).not.toBe(v0)
        else expect(v1, `${id}: a finger ${dy} from the strip's middle, well outside the 44, leaves it`).toBe(v0)
      }
    }
  })

  test('D3401: the strip, its gaps and its handle look as they did — nothing on screen changes', async ({ page }) => {
    await signIn(page, 'ad', 'a')
    await openDisplay(page)
    await expectLookUnchanged(page)
  })
})

test.describe('D3401 (card 135): a desktop with a mouse — unchanged', () => {
  test.use({ viewport: { width: 1536, height: 864 } })

  test('D3401: the look is the same, and a click 18 above the strip does nothing, as before', async ({ page }) => {
    await signIn(page, 'ad', 'a')
    await openDisplay(page)
    await expectLookUnchanged(page)
    const s = await paintedStrip(page, 'display-hue')
    const v0 = await valueOf(page, 'display-hue')
    await page.mouse.click(s.box.x + s.box.width * 0.85, (s.top + s.bottom) / 2 - 18)
    await page.waitForTimeout(150)
    expect(await valueOf(page, 'display-hue'), 'a click beside the strip leaves the Colour').toBe(v0)
    await page.mouse.click(s.box.x + s.box.width * 0.85, (s.top + s.bottom) / 2)
    await page.waitForTimeout(150)
    expect(await valueOf(page, 'display-hue'), 'a click on the strip still moves it').not.toBe(v0)
  })
})
