/* THE STUDENTS CARD AND THE GREY WORDS, MEASURED ([TRK-NO-TYPED-STUDENT] — his D4901, D4610, D4611, D487; the drawings
   docs/mock/2026-12-31-trk-roster-only/ way A and docs/mock/2026-12-26-five-drawings/ 3b and 3c). What only a browser can say:
   two to a row on a phone, every puck one width, one to a row where two would cut a name the puck shows whole at its usual
   width, the card no taller than drawn, the ✕ its old size, and the closed crew box's words whole on a bar no taller.
   TRK_SHOTS=<folder> also saves the pictures put beside the drawings. The callsigns are set here, so a machine with wider
   letters than his measures the same rows. */
import { existsSync } from 'node:fs'
import { expect, test, webkit, type Page } from '@playwright/test'
import { go, login } from './app'

const SHOTS = process.env.TRK_SHOTS || ''
const NAMES = ['Recon', 'Tally', 'Zulu', 'Ace', 'Anvil', 'Blade', 'Bolt', 'Cinch', 'Cobra', 'Comet', 'Dash', 'Echo']
const told = (page: Page, cs: (string | null)[], gone: number[] = []) => page.evaluate(([cs, gone]) => {
  const w = window as any, ids = w.__stu as string[]
  ;(cs as (string | null)[]).forEach((c, i) => { if (c) w.PEOPLE[ids[i]!].cs = c })
  ids.forEach((id, i) => { w.PEOPLE[id].archived = (gone as number[]).includes(i) })
  w.disarmSlot()   /* lets nothing go here; it tells every page, the Tracker among them */
}, [cs, gone] as const)

/* a new course with n students picked through + Add, their callsigns then set */
async function card(page: Page, n: number) {
  await login(page); await go(page, 'tracker')
  await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })
  await page.click('#courseMenuBtn'); await page.click('#addCourse'); await page.fill('#dlgInput', '27ABSG'); await page.click('#dlgOk')
  await expect(page.locator('#courseSel option:checked')).toHaveText('27ABSG')
  const info = page.locator('#viewtabs button[data-view="info"]')
  if (await info.isVisible()) await info.click()
  const ids: string[] = []
  for (let i = 0; i < n; i++) {
    await page.click('#addStu'); const row = page.locator('#dlgList .dlg-item').nth(i); ids.push((await row.getAttribute('data-key'))!)
    await row.click(); await expect(page.locator('.c-students .chip')).toHaveCount(i + 1)
  }
  await page.evaluate(x => { (window as any).__stu = x }, ids)
  await told(page, NAMES.slice(0, n))
  await expect(page.locator('.c-students .chip .nm').first()).toHaveText('Recon')
}
const look = (page: Page) => page.evaluate(() => {
  const c = document.querySelector('.c-students')!, box = c.querySelector('.chips')!, r = (e: Element) => e.getBoundingClientRect()
  const chips = [...c.querySelectorAll('.chip')]
  return {
    h: r(c).height, one: box.classList.contains('one'), spill: c.scrollWidth - c.clientWidth,
    rows: chips.map(x => Math.round(r(x).top)).filter((t, i, l) => l.indexOf(t) === i).length,
    wide: [...c.querySelectorAll('.puck')].map(p => r(p).width), tall: [...c.querySelectorAll('.puck')].map(p => r(p).height),
    cut: [...c.querySelectorAll('.puck .nm')].filter(x => x.scrollWidth > x.clientWidth).map(x => x.textContent),
    cross: r(c.querySelector('.x svg')!).width,
    out: chips.filter(x => [...x.children].some(k => r(k).right > r(x).right + 0.5)).length,
  }
})
const same = (l: number[]) => Math.max(...l) - Math.min(...l)
const shot = async (page: Page, name: string, sel = '.c-students') => { if (SHOTS) await page.locator(sel).first().screenshot({ path: `${SHOTS}/${name}.png` }) }
/* the closed crew box: its drawn words whole inside it, clear of the arrow, and the bar as tall as before */
const crew = (page: Page) => page.evaluate(() => {
  const s = document.querySelector('#activeSel')!, w = document.querySelector('.crewnow'), a = s.getBoundingClientRect()
  const t = document.createRange(); if (w) t.selectNodeContents(w)
  const b = w ? t.getBoundingClientRect() : a
  return { bar: document.querySelector('#page-tracker header')!.getBoundingClientRect().height, h: a.height, w: a.width, left: b.left - a.left, right: a.right - b.right, mid: (b.top + b.bottom - a.top - a.bottom) / 2, clear: getComputedStyle(s).webkitTextFillColor, arrow: getComputedStyle(s).color }
})

for (const width of [402, 360]) {
  test.describe(`phone ${width}`, () => {
    test.use({ viewport: { width, height: 874 }, hasTouch: true, isMobile: true })

    test('two to a row, one width, the card as tall as drawn, with 6 and with 12 (D4901)', async ({ page }) => {
      await card(page, 12)
      const twelve = await look(page); await shot(page, `card-${width}-12`)
      expect(twelve).toMatchObject({ one: false, rows: 6, cut: [], spill: 0, out: 0 })
      expect(same(twelve.wide)).toBeLessThan(0.6); expect(twelve.cross).toBeCloseTo(8.8, 1)
      /* the drawing's own figures, on a phone 402 wide: 234 with twelve, 172 with six. They were taken in his phone's engine
         (WebKit), where the built card is 234.3 and 172.0 (docs/mock/2026-12-31-trk-roster-only/built.mjs); this browser draws
         each row 0.6 taller, so it is held to a row's part, never a row */
      if (width === 402) expect(Math.abs(twelve.h - 234), `twelve: ${twelve.h}`).toBeLessThanOrEqual(5)
      for (let i = 12; i > 6; i--) {
        await page.locator('.c-students .chip .x').last().click(); await page.click('#dlgOk'); await expect(page.locator('.c-students .chip')).toHaveCount(i - 1)
      }
      const six = await look(page); await shot(page, `card-${width}-6`)
      expect(six).toMatchObject({ one: false, rows: 3, cut: [], spill: 0, out: 0 }); expect(same(six.wide)).toBeLessThan(0.6)
      if (width === 402) expect(Math.abs(six.h - 172), `six: ${six.h}`).toBeLessThanOrEqual(5)
      /* a press on a puck does nothing: nobody is lit, here or on the schedule (D4901) */
      await page.locator('.c-students .puck').first().click()
      expect(await page.evaluate(() => [(window as any).SELID || null, document.querySelectorAll('.puck.sel').length])).toEqual([null, 0])
    })

    test('one to a row only while two would cut a name the usual puck shows whole (D4901)', async ({ page }) => {
      await card(page, 3); const seen: string[] = []
      for (let k = 4; k <= 16; k++) {
        await told(page, ['n'.repeat(k)]); await expect(page.locator('.c-students .nm').first()).toHaveText('n'.repeat(k))
        const l = await look(page); seen.push(l.one ? 'one' : l.cut.length ? 'cut' : 'two')
        if (l.one) { expect(l.cut, `${k} letters, one to a row`).toEqual([]); expect(l.rows).toBe(3); expect(same(l.wide)).toBeLessThan(0.6); expect(l.wide[0]! / l.tall[0]!).toBeCloseTo(74 / 15, 1) }
      }
      /* two, then one, then two again for a name the app's own puck cuts everywhere; never cut before it has gone to one */
      /* with three students a phone 402 wide has room for the usual puck twice over, so it never needs one to a row */
      expect(seen.join(' ')).toMatch(width === 402 ? /^(two )+(one )*cut( cut)*$/ : /^(two )+(one )+cut( cut)*$/)
    })

    test('an archived man takes the row, his puck as wide as the rest, his word whole; the crew box says it short (D4610)', async ({ page }) => {
      await card(page, 5); const was = await crew(page)
      await page.selectOption('#activeSel', { index: 1 }); await told(page, [null, 'Recon'], [1])
      await expect(page.locator('.c-students .gonew')).toHaveText('archived')
      const l = await look(page); await shot(page, `gone-${width}`)
      expect(l).toMatchObject({ one: false, rows: 4, cut: [], spill: 0, out: 0 }); expect(same(l.wide), 'one width still').toBeLessThan(0.6)
      for (const cs of ['Recon', 'Talisman', 'Fourteenletter']) {
        await told(page, [null, cs], [1]); await expect(page.locator('.crewnow')).toHaveText(`${cs.toUpperCase()} · arch`)
        const c = await crew(page); await shot(page, `bar-${width}-${cs}`, '#page-tracker header')
        expect(c.left, cs).toBeGreaterThan(4); expect(c.right, `${cs}: clear of the arrow`).toBeGreaterThan(14); expect(Math.abs(c.mid), cs).toBeLessThan(1.5)
        expect(c.clear).toBe('rgba(0, 0, 0, 0)'); expect(c.arrow, 'the arrow keeps its colour').toBe(was.arrow); expect(c.h).toBe(was.h); 
        /* 360 wide in Chrome holds two rows only while the box is 93 wide or less: a longer callsign takes the third row there
           today, and "RECON · arch" does too (put to him, 31 Dec 26). 402 keeps its two, but for the longest callsign there can
           be (14 letters), which takes a third where the letters are wide: GitHub's machines, not this PC's. */
        if (width === 402 && cs.length < 14) expect(c.bar, `${cs}: the bar takes no more room`).toBe(was.bar); else expect(c.bar).toBeLessThanOrEqual(was.bar + 33)
      }
    })
  })
}

test.describe('desktop', () => {
  test.use({ viewport: { width: 1536, height: 864 } })
  test('two to a row, the app\'s puck at its own size, the words whole (D4901, D4610)', async ({ page }) => {
    await card(page, 6); const was = await crew(page), l = await look(page); await shot(page, 'card-d')
    expect(l).toMatchObject({ rows: 3, cut: [], spill: 0, out: 0 }); for (const w of l.wide) expect(w).toBeCloseTo(74, 0)
    await page.selectOption('#activeSel', { index: 1 }); await told(page, [null, 'Fourteenletter'], [1])
    await expect(page.locator('.crewnow')).toHaveText('FOURTEENLETTER · arch')
    const c = await crew(page); await shot(page, 'gone-d'); await shot(page, 'bar-d', '#page-tracker header')
    expect(c.left).toBeGreaterThan(4); expect(c.right).toBeGreaterThan(14); expect(c.bar).toBe(was.bar)
    expect((await look(page)).out).toBe(0)
  })
})

/* HIS PHONE'S OWN ENGINE (the walk's find, 1 Jan 27). The Info half is drawn at 80%, and Safari draws no letter smaller than 9
   where Chrome shrinks it with the puck: a name of ten letters, whole on the schedule, was cut on the card, two to a row and one.
   What "whole at the usual width" means is asked of a puck of the same man outside the Info half, where the schedule draws it. */
test('Safari: a name the schedule shows whole is whole on the card, at every count and length (D4901)', async ({ baseURL }) => {
  test.skip(!existsSync(webkit.executablePath()), 'this machine has no WebKit'); test.setTimeout(240_000)
  const safari = await webkit.launch(), bad: string[] = [], modes: Record<string, string> = {}
  try {
    for (const width of [402, 360]) {
      const ctx = await safari.newContext({ baseURL, viewport: { width, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }), page = await ctx.newPage()
      await card(page, 12)
      for (const n of [12, 10, 9, 3]) {
        while (await page.locator('.c-students .chip').count() > n) {
          const c = await page.locator('.c-students .chip').count()
          await page.locator('.c-students .chip .x').last().click(); await page.click('#dlgOk'); await expect(page.locator('.c-students .chip')).toHaveCount(c - 1)
        }
        let row = ''
        for (const cs of ['Recon', 'Wildcard', 'Sidewinder', ...Array.from({ length: 11 }, (_, k) => 'n'.repeat(k + 4)), 'Recon']) {
          await told(page, [cs]); await expect(page.locator('.c-students .nm').first()).toHaveText(cs)
          const usual = await page.evaluate(() => {
            const p = document.querySelector('.c-students .puck')!.cloneNode(true) as HTMLElement; document.body.appendChild(p)
            const x = p.querySelector('.nm')!, whole = x.scrollWidth <= x.clientWidth; p.remove(); return whole
          })
          const l = await look(page); row += l.one ? '1' : '2'
          if (usual && l.cut.length) bad.push(`${width} wide, ${n} students, ${cs}: cut ${l.one ? 'one' : 'two'} to a row`)
          if (!usual && l.one && row[0] === '2') bad.push(`${width} wide, ${n} students, ${cs}: one to a row for a name cut everywhere`)
          if (l.spill > 0 || l.out || same(l.wide) > 0.6) bad.push(`${width} wide, ${n} students, ${cs}: spill ${l.spill}, out ${l.out}, widths ${same(l.wide)}`)
          if (cs === 'Sidewinder') {
            await shot(page, `safari-${width}-${n}-sidewinder`); await told(page, [cs], [0]); await expect(page.locator('.c-students .gonew')).toHaveText('archived')
            const g = await look(page); await shot(page, `safari-${width}-${n}-sidewinder-archived`)
            if (g.cut.length || g.spill > 0 || g.out || same(g.wide) > 0.6) bad.push(`${width} wide, ${n} students, Sidewinder archived: cut ${g.cut}, spill ${g.spill}, out ${g.out}, widths ${same(g.wide)}`)
            await told(page, [cs])
          }
        }
        modes[`${width}/${n}`] = row
      }
      await ctx.close()
    }
  } finally { await safari.close() }
  console.log('two or one to a row, by name:', JSON.stringify(modes))
  expect(bad).toEqual([])
  /* short names stand two to a row on his phone, and the list goes back to two when the long name goes */
  for (const k of ['402/12', '402/10', '402/9', '402/3']) { expect(modes[k]![0], k).toBe('2'); expect(modes[k]!.at(-1), k).toBe('2') }
})
