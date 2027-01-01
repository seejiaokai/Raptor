/* THE STUDENTS CARD AND THE GREY NAMES, MEASURED ([TRK-NO-TYPED-STUDENT] — his D4901, D4960, D487; the drawings
   docs/mock/2026-12-31-trk-roster-only/ way A and docs/mock/2027-01-01-trk-grey-name/). What only a browser can say:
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
/* the greys, as the browser paints them: each puck's fade, his number and ✕ beside it, and who on the ball is grey */
const greys = (page: Page) => page.evaluate(() => {
  const probe = document.createElement('i'); probe.style.color = 'var(--muted)'; document.querySelector('.c-students')!.appendChild(probe)
  const muted = getComputedStyle(probe).color; probe.remove(); const on = (e: Element | null) => (e ? +getComputedStyle(e).opacity : 1)
  return {
    pucks: [...document.querySelectorAll('.c-students .chip')].map(c => on(c.querySelector('.puck'))),
    rest: [...document.querySelectorAll('.c-students .chip')].flatMap(c => [on(c), on(c.querySelector('.chipwho')), on(c.querySelector('b')), on(c.querySelector('.x'))]).filter(o => o !== 1).length,
    ball: [...document.querySelectorAll('.keyball text')].filter(t => getComputedStyle(t).fill === muted).map(t => t.textContent),
    said: document.querySelector('.c-students')!.textContent!.match(/archived|deleted/g),
  }
})
const same = (l: number[]) => Math.max(...l) - Math.min(...l)
const shot = async (page: Page, name: string, sel = '.c-students') => { if (SHOTS) await page.locator(sel).first().screenshot({ path: `${SHOTS}/${name}.png` }) }
/* the closed crew box: its drawn words whole inside it, clear of the arrow, and the bar as tall as before */
const crew = (page: Page) => page.evaluate(() => {
  const s = document.querySelector('#activeSel')!, w = document.querySelector('.crewnow'), a = s.getBoundingClientRect()
  const t = document.createRange(); if (w) t.selectNodeContents(w)
  /* what is seen of his name: its letters, as far as what holds them lets them show */
  const l = w ? t.getBoundingClientRect() : a, edge = w && getComputedStyle(w).overflowX !== 'visible' ? w.getBoundingClientRect().right : Infinity
  const b = { left: l.left, right: Math.min(l.right, edge), top: l.top, bottom: l.bottom }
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

    test('an archived man: his puck faded, his name grey on the ball, no word, his place in the two to a row; the crew box his name alone, grey (D4960)', async ({ page }) => {
      await card(page, 6); const was = await crew(page), full = await look(page); expect((await greys(page)).pucks).toEqual([1, 1, 1, 1, 1, 1])
      await page.selectOption('#activeSel', { index: 1 }); const usual = (await crew(page)).bar; await told(page, [null, 'Recon'], [1, 4])
      await expect(page.locator('.c-students .chip.gone')).toHaveCount(2)
      const l = await look(page); await shot(page, `gone-${width}`)
      expect(l, 'nothing moves').toMatchObject({ one: false, rows: 3, cut: [], spill: 0, out: 0 }); expect(l.h).toBeCloseTo(full.h, 0); expect(same(l.wide)).toBeLessThan(0.6)
      expect(await greys(page), 'the picked one keeps his blue on the ball').toEqual({ pucks: [1, 0.55, 1, 1, 0.55, 1], rest: 0, ball: ['ANVIL'], said: null })
      for (const cs of ['Recon', 'Talisman', 'Fourteenletter']) {
        await told(page, [null, cs], [1]); await expect(page.locator('.crewnow')).toHaveText(cs.toUpperCase())
        const c = await crew(page); await shot(page, `bar-${width}-${cs}`, '#page-tracker header')
        expect(c.left, cs).toBeGreaterThan(4); expect(c.right, `${cs}: clear of the arrow`).toBeGreaterThan(14); expect(Math.abs(c.mid), cs).toBeLessThan(1.5)
        expect(c.clear).toBe('rgba(0, 0, 0, 0)'); expect(c.arrow, 'the arrow keeps its colour').toBe(was.arrow); expect(c.h).toBe(was.h)
        /* the bar is as tall as the same callsign makes it for a man still here: a long one may bring one more row, for both */
        if (cs === 'Recon') expect(c.bar, 'the bar takes no more room').toBe(usual); else expect(c.bar).toBeLessThanOrEqual(was.bar + 33)
      }
      await told(page, [null, 'Recon'], []); await expect(page.locator('.crewnow')).toHaveCount(0); expect((await greys(page)).pucks).toEqual([1, 1, 1, 1, 1, 1])
    })
  })
}

test.describe('desktop', () => {
  test.use({ viewport: { width: 1536, height: 864 } })
  test('two to a row, the app\'s puck at its own size; an archived man faded and grey, the heading with him (D4901, D4960)', async ({ page }) => {
    await card(page, 6); const was = await crew(page), l = await look(page); await shot(page, 'card-d')
    expect(l).toMatchObject({ rows: 3, cut: [], spill: 0, out: 0 }); for (const w of l.wide) expect(w).toBeCloseTo(74, 0)
    await page.selectOption('#activeSel', { index: 1 }); await told(page, [null, 'Fourteenletter'], [1])
    await expect(page.locator('.crewnow')).toHaveText('FOURTEENLETTER')
    const c = await crew(page); await shot(page, 'gone-d'); await shot(page, 'bar-d', '#page-tracker header')
    expect(c.left).toBeGreaterThan(4); expect(c.right).toBeGreaterThan(14); expect(c.bar).toBe(was.bar)
    expect((await look(page)).out).toBe(0)
    expect(await greys(page)).toEqual({ pucks: [1, 0.55, 1, 1, 1, 1], rest: 0, ball: [], said: null })
    const who = page.locator('.card h3 .who').first(), colour = () => who.evaluate(e => [getComputedStyle(e).color, getComputedStyle(e.querySelector('.gonenm') || e).color])
    const grey = await colour(); expect(grey[0], 'the heading is one grey, its dash with it').toBe(grey[1]); await shot(page, 'head-gone-d', '.card:has(h3 .who)')
    await page.selectOption('#activeSel', { index: 0 }); expect((await colour())[0], 'another man\'s keeps its colour').not.toBe(grey[0])
    expect((await greys(page)).ball).toEqual(['FOURTEENLETTER'])
  })
})

/* WHO HAS LEFT, IN EVERY WINDOW THAT NAMES A STUDENT (his "A" to Question 5, 1 Jan 27; the drawing docs/mock/2027-01-01-trk-grey-name-2/):
   Copy to… and the marking window wrote every name in the grey a gone man's wears, so two RECONs read alike there. */
for (const [size, viewport] of [['a phone', { width: 402, height: 874 }], ['a desktop', { width: 1536, height: 864 }]] as const)
  test(`two students of one callsign, on ${size}: in every window the man who left is grey and the one still here is not (D4960)`, async ({ page }) => {
    await page.setViewportSize(viewport); await card(page, 4); await told(page, ['Ace', 'Recon', 'Recon', 'Cobra'], [1])
    const view = async (v: string) => { const b = page.locator(`#viewtabs button[data-view="${v}"]`); if (await b.isVisible()) await b.click() }
    /* the colour each of his callsigns is painted in, and the two inks as this page has them */
    const inks = (sel: string) => page.evaluate(sel => {
      const e = [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length), ink = (v: string) => { const i = document.createElement('i'); i.style.color = `var(${v})`; e[0]!.appendChild(i); const c = getComputedStyle(i).color; i.remove(); return c }
      const said = { [ink('--ink')]: 'white', [ink('--muted')]: 'grey' }, out: string[] = []
      for (const x of e) { const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode.textContent!.trim(); if (/^(ACE|RECON|COBRA|Select all|ST-01)/.test(t)) { const c = getComputedStyle(w.currentNode.parentElement!).color; out.push(`${t.replace(/\s*·$/, '')} ${said[c] || c}`) } } }
      return out
    }, sel)
    await view('info'); await page.selectOption('#activeSel', { index: 0 }); await page.click('#setLullBtn')
    const days = await page.locator('#lullCal .day:not(.out)').evaluateAll(l => l.slice(14, 16).map(x => (x as HTMLElement).dataset.iso)); for (const d of days) await page.click(`#lullCal .day[data-iso="${d}"]`)
    await page.locator('button:has-text("Copy to…")').filter({ visible: true }).first().click(); await expect(page.locator('#lullCopy label.lullpick')).toHaveCount(4)
    expect(await inks('#lullCopy label.lullpick'), 'Copy to…').toEqual(['Select all grey', 'RECON grey', 'RECON white', 'COBRA white']); await shot(page, `copy-to-${viewport.width}`, '#lullCopy')
    await told(page, [], []); expect(await inks('#lullCopy label.lullpick'), 'Copy to…, the first Recon restored').toEqual(['Select all grey', 'RECON white', 'RECON white', 'COBRA white'])
    await told(page, [], [1]); await page.click('#lullCopyClose')
    for (const [index, his] of [[1, 'RECON grey'], [2, 'RECON white']] as const) {
      await view('info'); await page.selectOption('#activeSel', { index })
      await page.click('#setLullBtn'); expect(await inks('#lullCal .lullhd b'), 'the lull window').toEqual([his]); await page.click('#lullClose')
      await view('flow'); await page.locator('#flowSvg .ball').first().click(); await expect(page.locator('#pop')).toBeVisible()
      expect(await inks('#popTitle'), 'the marking window').toEqual(['ST-01 grey', his]); await shot(page, `pop-${index}-${viewport.width}`, '#pop'); await page.keyboard.press('Escape')
    }
  })

/* THE CREW BOX IN HIS PHONE'S ENGINE (the re-walk's find, 1 Jan 27): Safari made a gone man's closed box as wide as the longest
   line of its list, "RECON · archived", so on a phone 360 to 390 wide the bar took a third row for him alone. */
test('Safari: the closed crew box of a gone man shows his name whole where a man still here has his whole, as wide as his, and the bar no taller (D4960)', async ({ baseURL }) => {
  test.skip(!existsSync(webkit.executablePath()), 'this machine has no WebKit'); test.setTimeout(120_000)
  const safari = await webkit.launch(), bad: string[] = []
  try {
    const ctx = await safari.newContext({ baseURL, viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true }), page = await ctx.newPage(); await card(page, 3)
    for (const width of [360, 375, 390, 402]) for (const cs of ['Ace', 'Recon', 'Sidewinder', 'Fourteenletter']) {
      await page.setViewportSize({ width, height: 874 }); await page.selectOption('#activeSel', { index: 0 }); await told(page, [cs]); const here = await crew(page)
      await told(page, [cs], [0]); await expect(page.locator('.crewnow')).toHaveText(cs.toUpperCase()); const c = await crew(page), at = `${width} wide, ${cs}`
      if (width === 360) await shot(page, `safari-bar-${cs}`, '#page-tracker header')
      if (c.left < 4 || c.right < 14 || Math.abs(c.mid) > 1.5) bad.push(`${at}: his name ${c.left} from the left, ${c.right} from the right, ${c.mid} off the middle`)
      if (Math.abs(c.w - here.w) > 0.6) bad.push(`${at}: the box ${here.w} wide for a man still here, ${c.w} for him`)
      if (c.bar > here.bar || c.h !== here.h) bad.push(`${at}: the bar ${here.bar} to ${c.bar}, the box ${here.h} to ${c.h} tall`)
    }
  } finally { await safari.close() }
  expect(bad).toEqual([])
})

/* THE BAR STANDS STILL (the last re-walk's find, 1 Jan 27): with one man gone the box was as wide as "RECON · archived" for the
   others and as his bare name for him, so picking him threw every control beside it to the left. It is as wide as the longest
   callsign on the list, whoever is picked, as it is with nobody gone. */
for (const engine of ['Chrome', 'Safari'] as const) test(`${engine}: the crew box is one width whoever is picked, gone or not, and nothing beside it moves (D4960, D1171)`, async ({ browser, baseURL }) => {
  test.skip(engine === 'Safari' && !existsSync(webkit.executablePath()), 'this machine has no WebKit'); test.setTimeout(150_000)
  const b = engine === 'Safari' ? await webkit.launch() : browser, bad: string[] = []
  const bar = (page: Page) => page.evaluate(() => { const r = (q: string) => document.querySelector(q)!.getBoundingClientRect(); return [r('#activeSel').width, r('#activeSel').height, r('#courseSel').left, r('#courseSel').top, r('#sylSel').left, r('#page-tracker header').height, r('#page-tracker .controls .lbltx').top].map(x => Math.round(x * 10) / 10).join(' ') })
  try {
    for (const width of [1536, 700, 402, 360]) {
      const ctx = await b.newContext({ baseURL, viewport: { width, height: 864 }, hasTouch: width < 600 }), page = await ctx.newPage(); await card(page, 3)
      for (const names of [['Recon', 'Ace', 'Zulu'], ['Ace', 'Sidewinder', 'Zulu'], ['Sidewinder', 'Ace', 'Zulu'], ['Fourteenletter', 'Ace', 'Zulu'], ['Windstormalpha', 'Ace', 'Zulu'], ['W'.repeat(14), 'M'.repeat(14), 'Zulu']]) {
        await told(page, names); await page.selectOption('#activeSel', { index: 1 }); const before = await bar(page)
        for (const gone of [[0], [0, 1], [0, 1, 2]]) {
          await told(page, names, gone); await expect(page.locator('.c-students .chip.gone')).toHaveCount(gone.length)
          for (const index of [0, 1, 2]) {
            await page.selectOption('#activeSel', { index }); await expect(page.locator('.crewnow')).toHaveCount(gone.includes(index) ? 1 : 0); const now = await bar(page)
            if (now !== before) bad.push(`${width} wide, ${names.join(' ')}, ${gone.length} gone, no. ${index + 1} picked: ${before} is now ${now}`)
            /* a name too wide for the box is cut inside it, as the box cuts that of a man still here; never under its arrow or beside it */
            const c = await crew(page); if (gone.includes(index) && (c.right < 14 || c.left < 4)) bad.push(`${width} wide, ${names[index]}: his name ${c.right} from the right edge`)
            /* the unseen twin lies over the box: a press must reach the box itself */
            if (!await page.evaluate(() => { const s = document.querySelector('#activeSel')!, r = s.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === s })) bad.push(`${width} wide, ${names[index]}: a press does not reach the box`)
          }
        }
        if (SHOTS) { await told(page, names, [0]); await page.selectOption('#activeSel', { index: 0 }); await shot(page, `crew-${engine}-${width}-${names[0]}`, '#page-tracker header'); await page.selectOption('#activeSel', { index: 1 }); await shot(page, `crew-${engine}-${width}-${names[0]}-other`, '#page-tracker header') }
      }
      await ctx.close()
    }
  } finally { if (engine === 'Safari') await b.close() }
  expect(bad).toEqual([])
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
            await shot(page, `safari-${width}-${n}-sidewinder`); await told(page, [cs], [0]); await expect(page.locator('.c-students .chip.gone')).toHaveCount(1)
            const g = await look(page); if (g.one !== l.one) bad.push(`${width} wide, ${n} students, Sidewinder archived: the rows changed`); await shot(page, `safari-${width}-${n}-sidewinder-archived`)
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
