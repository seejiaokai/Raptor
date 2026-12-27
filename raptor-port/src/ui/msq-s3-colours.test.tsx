// @vitest-environment jsdom
/* THE BELL'S SQUADRON COLOURS — THE NUMBER AND ITS SHOW BUTTON, ONE COLOUR (step BL1 of the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.13, §21.3, as the step-0 read states it —
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md "BL1 exactly", F2, F3, F5; his D2638, D2639, D2652 N1 a,
   N2 b, D2731 Q3c; the approved drawings docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3d-d-both-crop.png,
   e3d-p-both-crop.png, e3d2-d-both-read-crop.png, and the drawing script's own recipe —
   scripts/handpass/n176/draw-r5b-both.mjs: the number and the box's edge the colour, the edge at .6, the fill at .16).
   V38 — while more than one squadron is switched on, each line's number wears its squadron's colour, the colour that
         squadron's ON Show button wears; the unread dot stays the app's blue; a read line keeps its number's colour; a
         man's home number wears his home's; one squadron shown — no colour anywhere. An OFF Show button keeps today's
         grey (F5: an off button's look was never shown to him — left out, named in the build report).
   V41 (the starts' half) — three squadrons, three colours, the drawing's: 142 orange #F28C28, 149 gold #D4AF37, the third
         made blue #3B82F6; a fourth made, a fourth colour; the same for everyone, in two sessions. A person's own saved
         colour is step BL2's: the one reader (state/sqncolour.ts colourOf) already takes colours handed in, so BL2's
         preview draws from it.
   The colour rides the element as one value, `--sqc: R,G,B`, with the class `sqc`; the stylesheet paints words, edge and
   fill from it — so these tests read the value and the class, and the stylesheet's recipe by its text (jsdom lays out
   and paints nothing; the bell against its drawing in a real browser is BL5's).
   Each seen failing on the code before the step. The world: three squadrons (test-support/msq-world.ts withThird). */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, cleanup, act, fireEvent } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { withThird, third, signInAs, signOut, PID, ACCT } from '../test-support/msq-world'
import { NOTICES, type Notice } from '../state/notices'
import { addUnit, unitsLoad } from '../state/units'
import { colourOf, startColour, boxContrast, cssRgb, START_COLOURS, CONTRAST_MIN } from '../state/sqncolour'
import { setBellList } from './pops'
import { BellList } from './topbits'

beforeEach(() => { NOTICES.length = 0 })
withThird()
afterEach(() => { cleanup(); setBellList(false) })

const ORANGE = '242,140,40', GOLD = '212,175,55', BLUE = '59,130,246'   // #F28C28, #D4AF37, #3B82F6

function openList() {
  setBellList(true)
  return render(<BellList />)
}
const $ = (sel: string) => document.querySelector<HTMLElement>(sel)
const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)]
const chip = (num: string) => $$('[data-testid="bell-show"] button').find(b => b.textContent === num)!
const press = (num: string) => act(() => { fireEvent.click(chip(num)) })
const lineEl = (n: Notice) => $(`[data-testid="bell-line-${n.id}"]`)!
/* the colour an element wears: its `--sqc` while it carries the class that paints from it, else none */
const worn = (el: Element | null | undefined) => (el && el.classList.contains('sqc') ? (el as HTMLElement).style.getPropertyValue('--sqc') : null)
const numberOf = (n: Notice) => lineEl(n).querySelector('.bl-col .bl-sqn')
const homeOf = (n: Notice) => { const x = lineEl(n).querySelector('.bl-name')!.nextElementSibling; return x && x.classList.contains('bl-sqn') ? x : null }
const anyColour = () => $$('.sqc, [style*="--sqc"]').length

let seq = 0
function line(to: string, u: string | undefined, part: any, extra: Partial<Notice> = {}): Notice {
  const n = { id: 's3c' + (++seq), to, by: null, at: Date.now() - 5000 + seq, iid: '', name: '', day: '2026-07-15', what: [part], ...(u ? { u } : {}), ...extra } as Notice
  NOTICES.push(n)
  return n
}
const posted = (to: string, u: string, who: string) => line(to, u, { k: 'po', who, o: 'overseas', acct: true })
function sabersBell() {
  return {
    l142: posted(PID.saber, 'u142', PID.ranger),
    l149: posted(PID.saber, 'u149', PID.osprey),
    l150: posted(PID.saber, third.u150, PID.mako),
    plan: line(PID.saber, 'u149', { k: 'sqplan', who: PID.hunter, c: 'given', num: '149' }, { by: PID.kestrel }),
    own: line(PID.saber, undefined, { k: 'acct', c: 'plan', num: '149' }, { by: PID.kestrel }),
  }
}

describe('V38 — each number wears its squadron\'s colour, the colour its Show button wears', () => {
  it('Saber, Show 142, 149 and 150 on: 142 orange, 149 gold, 150 blue — on the lines and on the buttons alike', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    press('149'); press('150')
    expect(worn(numberOf(b.l142)), '142\'s line').toBe(ORANGE)
    expect(worn(numberOf(b.l149)), '149\'s line').toBe(GOLD)
    expect(worn(numberOf(b.l150)), '150\'s line').toBe(BLUE)
    expect(worn(chip('142')), '142\'s button').toBe(ORANGE)
    expect(worn(chip('149')), '149\'s button').toBe(GOLD)
    expect(worn(chip('150')), '150\'s button').toBe(BLUE)
    /* the buttons stay the filter chip, switched on — only its colour is the squadron's */
    for (const n of ['142', '149', '150']) expect(chip(n).className.split(' ').sort()).toEqual(['fchip', 'on', 'sqc'])
  })
  it('a man\'s home number after his name wears his home\'s colour: "Hunter 142" in a 149 line — 149 gold, 142 orange', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    press('149'); press('150')
    expect(numberOf(b.plan)!.textContent).toBe('149')
    expect(worn(numberOf(b.plan))).toBe(GOLD)
    expect(homeOf(b.plan)!.textContent).toBe('142')
    expect(worn(homeOf(b.plan))).toBe(ORANGE)
  })
  it('the unread dot stays the app\'s blue: no colour of its own on any line; his own account\'s line wears no colour at all', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    press('149'); press('150')
    for (const d of $$('.bl-line .bl-dot')) { expect(d.getAttribute('style')).toBeNull(); expect(d.classList.contains('sqc')).toBe(false) }
    expect(lineEl(b.own).querySelectorAll('.sqc, [style*="--sqc"]').length).toBe(0)
  })
  it('a line once read keeps its number\'s colour (e3d2)', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    press('149'); press('150')
    act(() => { fireEvent.click($('[data-testid="bell-markall"]')!) })
    expect(lineEl(b.l149).classList.contains('unread'), 'read').toBe(false)
    expect(worn(numberOf(b.l142))).toBe(ORANGE)
    expect(worn(numberOf(b.l149))).toBe(GOLD)
    expect(worn(numberOf(b.l150))).toBe(BLUE)
    expect(worn(homeOf(b.plan))).toBe(ORANGE)
  })
  it('Hunter (Plan of 149, View of 150): two colours — 142 orange, 149 gold — and nothing of 150', () => {
    const l142 = posted(PID.hunter, 'u142', PID.ranger), l149 = posted(PID.hunter, 'u149', PID.osprey)
    posted(PID.hunter, third.u150, PID.mako)
    signInAs('hunter')
    openList()
    expect(worn(numberOf(l142))).toBe(ORANGE)
    expect(worn(numberOf(l149))).toBe(GOLD)
    expect(worn(chip('142'))).toBe(ORANGE)
    expect(worn(chip('149'))).toBe(GOLD)
    expect([...new Set($$('.sqc').map(e => worn(e)))].sort(), 'two colours on his whole bell').toEqual([GOLD, ORANGE].sort())
  })
  it('one squadron shown: no number and no colour anywhere — the one button switched on keeps the app\'s own look', () => {
    sabersBell()
    signInAs('saber')
    openList()
    expect(anyColour(), 'Saber as he starts: 142 alone').toBe(0)
    expect(chip('142').className).toBe('fchip on')
    expect(chip('142').getAttribute('style')).toBeNull()
    press('149')
    expect(anyColour(), 'a second switched on: colours').toBeGreaterThan(0)
    expect(worn(chip('142'))).toBe(ORANGE)
    press('142')
    expect(anyColour(), '149 alone: none again').toBe(0)
    expect(chip('149').className).toBe('fchip on')
  })
  it('a Show button switched OFF keeps today\'s grey while the others wear their colours (the step-0 read\'s F5 — an off button\'s look was never shown to him)', () => {
    sabersBell()
    signInAs('saber')
    openList()
    press('149')
    expect(worn(chip('142'))).toBe(ORANGE)
    expect(worn(chip('149'))).toBe(GOLD)
    expect(chip('150').className, '150 is off').toBe('fchip')
    expect(chip('150').getAttribute('style')).toBeNull()
  })
})

describe('V38 — the stylesheet\'s recipe is the drawing\'s: the colour itself, its edge at .6, its fill at .16', () => {
  const CSS = readFileSync('src/ui/scheduler/02-shell.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const rule = (sel: string) => [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(m => m[1]!.split(',').map(s => s.trim()).includes(sel))?.[2] ?? null
  it('the number\'s box and the Show button switched on paint from the one value', () => {
    const want = 'color:rgb(var(--sqc));border-color:rgba(var(--sqc),.6);background:rgba(var(--sqc),.16)'
    expect(rule('.bl-sqn.sqc')).toBe(want)
    expect(rule('.bl-sqns .fchip.on.sqc')).toBe(want)
  })
  it('pin (seen passing before the step): a Show button under the keys keeps the app\'s cyan ring, whatever colour it wears', () => {
    expect(rule('.bl-sqns .fchip:focus-visible')).toBe('outline:2px solid var(--accent);outline-offset:-2px')
  })
  it('pin (seen passing before the step): the number\'s box itself — its size, type and corners — is today\'s, the colour laid over it', () => {
    const box = rule('.bl-sqn')!
    for (const part of ['font-size:8.5px', 'font-weight:800', 'letter-spacing:.08em', 'line-height:1.35', 'padding:0 5px', 'border-radius:3px', 'border:1px solid rgba(255,255,255,.22)'])
      expect(box.includes(part), part).toBe(true)
  })
  it('nothing glows: the recipe adds no shadow (the no-glow rule, D887)', () => {
    for (const sel of ['.bl-sqn.sqc', '.bl-sqns .fchip.on.sqc']) {
      expect(rule(sel), `${sel} is in the stylesheet`).not.toBeNull()
      expect(/shadow/.test(rule(sel)!), sel).toBe(false)
    }
  })
})

describe('V41 (the starts) — until someone picks, each squadron starts on a colour of its own', () => {
  it('142 orange, 149 gold, the third made (150) blue — the drawing\'s own colours', () => {
    expect(START_COLOURS).toEqual(['#F28C28', '#D4AF37', '#3B82F6'])
    expect(colourOf(PID.saber, 'u142')).toBe('#F28C28')
    expect(colourOf(PID.saber, 'u149')).toBe('#D4AF37')
    expect(colourOf(PID.saber, third.u150)).toBe('#3B82F6')
    expect([cssRgb('#F28C28'), cssRgb('#D4AF37'), cssRgb('#3B82F6')]).toEqual([ORANGE, GOLD, BLUE])
  })
  it('a fourth squadron made arrives on a fourth colour, a fifth on a fifth — and nobody else\'s moves, whatever its number', () => {
    signInAs('saber')
    const was = ['u142', 'u149', third.u150].map(u => colourOf(PID.saber, u))
    const a = addUnit('145', 'p1', ACCT.hunter), b = addUnit('151', 'p1', ACCT.hunter)
    expect(a.ok && b.ok).toBe(true)
    const all = ['u142', 'u149', third.u150, String(a.id), String(b.id)].map(u => colourOf(PID.saber, u))
    expect(new Set(all).size, 'five squadrons, five colours').toBe(5)
    expect(all.slice(0, 3), '145, a lower number made later, moved nobody\'s colour').toEqual(was)
    expect(all[3]).toBe(startColour(4))
    expect(all[4]).toBe(startColour(5))
  })
  it('the same for everyone, and in a second session: Kestrel\'s 149 is the gold Hunter\'s is, before and after a reload', () => {
    signInAs('saber')
    const made = String(addUnit('151', 'p1', ACCT.hunter).id)
    const read = () => ['u142', 'u149', third.u150, made].map(u => [PID.saber, PID.hunter, PID.kestrel, PID.osprey].map(p => colourOf(p, u)))
    const first = read()
    for (const row of first) expect(new Set(row).size, 'one colour whoever looks').toBe(1)
    signOut()
    unitsLoad()
    signInAs('kestrel')
    expect(read(), 'a second session reads the same').toEqual(first)
  })
  it('the starts past the drawn three: sixty slots, sixty colours, each reading on its own box at 4.5 to 1 or better', () => {
    const cols = Array.from({ length: 60 }, (_, i) => startColour(i + 1))
    expect(new Set(cols).size, 'none repeats').toBe(60)
    for (const c of cols) expect(/^#[0-9A-F]{6}$/.test(c), c).toBe(true)
    expect(CONTRAST_MIN).toBe(4.5)
    for (const [i, c] of cols.entries()) if (i >= 3) expect(boxContrast(c), `slot ${i + 1} ${c}`).toBeGreaterThanOrEqual(CONTRAST_MIN)
    /* a slot always reads the same colour */
    expect(startColour(7)).toBe(startColour(7))
  })
})

describe('the one reader takes colours handed in (the step-0 read\'s F2 — BL2\'s preview draws from it)', () => {
  it('a colour handed in for a squadron wins; one that is not a colour is passed over; the others keep their starts', () => {
    expect(colourOf(PID.hunter, 'u149', { u149: '#22cc66' })).toBe('#22CC66')
    expect(colourOf(PID.hunter, 'u142', { u149: '#22cc66' })).toBe('#F28C28')
    expect(colourOf(PID.hunter, 'u149', { u149: 'green' })).toBe('#D4AF37')
    expect(colourOf(PID.hunter, 'u149', null)).toBe('#D4AF37')
  })
  it('a squadron that is not in the store has no colour; nobody signed in still reads the starts', () => {
    expect(colourOf(PID.hunter, 'unope')).toBeNull()
    expect(colourOf(null, 'u142')).toBe('#F28C28')
  })
})
