/* A SQUADRON'S COLOUR ON THE BELL — THE ONE READER (the bell section's step BL1, the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.13 as its step-0 read states it —
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md F2, F3; his D2638: "each line's squadron number … wears
   its squadron's colour, the same colour as that squadron's Show button"; D2639, D2652 N2 b: "until he picks, each
   squadron starts on a colour of its own, no two alike"; D2731 Q3c: "each squadron's starting colour is the same on
   every screen until someone picks his own").

   `colourOf(pid, unit, over)` is the ONE place that answers "what colour does this squadron wear on this person's
   bell": a colour handed in for it (`over` — the Display page's preview draws his bell from the sliders before Save,
   step BL2), else his own saved colour (step BL2 — none is saved yet, and nothing here reads one), else the squadron's
   STARTING colour. The bell's numbers and its Show buttons both ask it (ui/topbits.tsx), so the two can never differ.

   THE STARTING COLOUR is read from the squadron's own starting SLOT — a small whole number kept on the squadron's row,
   written when the squadron is made (state/units.ts addUnit: the lowest slot no squadron holds; state/units-model.ts
   slotsIn for a row stored before slots were kept). Never worked out from its number: a colour worked from "149"
   cannot promise two squadrons differ, and one ranked by number would shift 149's and 150's colours the day 145 is made
   (F3). Slots 1 to 3 are the drawing's own colours (docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3d-*, the drawing
   script scripts/handpass/n176/draw-r5b-both.mjs COL): the demo's 142 orange, 149 gold, and the third squadron made
   blue. A slot past them takes a hue stepped round the colour wheel by the golden angle from green — so neighbouring
   slots land far apart — skipping any hue within 15 degrees of the three drawn ones, at a fixed strength, and as light
   as it takes for the number to read on its own tinted box (CONTRAST_MIN, below). Stepped hues alone do NOT make the
   colours differ — near hues round to one colour — so a slot takes the first of its candidates no lower slot has
   (stepped(), below: fix round 1 of chat A282, Astra's finding 2). He has not seen the fourth and later starts: they
   are shown to him in this step's look, never asked (the step-0 read, F3).

   Pure but for the one read of the squadron's slot and of a person's saved colours (below); nothing is written here —
   the one writer of a person's colours is state/displaycolours.ts.

   A PERSON'S OWN COLOURS (step BL2 — his D2639: "each admin can pick their own colours … on a new page called display";
   D2652 N2 a, as recommended: saved with his own sign-in, so Hunter makes 149 green and Kestrel still sees 149 gold):

     `settings/sqncol:<pid>` = { <unit id>: "#RRGGBB", … }

   ONLY THE SQUADRONS HE HAS SAVED: one he never touched keeps its starting colour, so a squadron's start moved later by a
   master admin (D3331, not built) still reaches him. Read here, by the one reader; written by his own Save on Admin →
   Display alone (state/displaycolours.ts — the command `display.colours`, his own row only, never an Undo step:
   state/perms.ts sqnColRowViolation, undo/timeline.ts NOT_STEPS; docs/data-model.md §11 SquadronColours). A value that
   does not read as a colour is passed over, as if never saved. */
import { store } from '../engine/hooks'
import { unitSlot } from './units'

export const SQNCOL_PFX = 'sqncol:'

/* slots 1, 2, 3 — the drawn colours, as the drawing script holds them */
export const START_COLOURS: readonly string[] = ['#F28C28', '#D4AF37', '#3B82F6']

/* ---- the stepped hues past the drawn three ---- */
/* (it said "the step that never lands twice on one hue": not so — 137.508 comes round to the same hue every 30,000
   steps, and long before that two hues a fraction of a degree apart round to ONE colour. What keeps two slots from one
   colour is stepped(), below — Astra's finding 2, fix round 1 of chat A282) */
const GOLDEN = 137.508            // degrees: the golden angle — each step lands far from the last few
const HUE0 = 150                  // the fourth squadron's start: a green, far from orange, gold and blue
const NEAR = 15                   // degrees either side of a drawn colour's hue that a stepped one keeps out of
const SAT = 0.75
/* THE NUMBER MUST READ ON ITS OWN BOX (docs/design-practices.md §4, "text must be readable on what it sits on — check
   the pair"; lesson 51's 4.5 to 1): the box is the colour at .16 over the bell's panel, lifted one step where the line is
   hovered (--panel-2, #1A1F26) — the harder of the two. A stepped colour is lightened until it meets this there. The
   three DRAWN colours are his, and are not adjusted (the build report gives their measured figures). */
export const CONTRAST_MIN = 4.5
const HOVER_BG: readonly [number, number, number] = [0x1A, 0x1F, 0x26]
export const TINT = 0.16          // the box's fill: the colour at this strength (the drawing's recipe; the edge is .6)

export type Rgb = readonly [number, number, number]
const HEX = /^#[0-9a-fA-F]{6}$/
export const isHexColour = (s: unknown): s is string => typeof s === 'string' && HEX.test(s)
export const rgbOf = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb
const hexOf = (c: Rgb): string => '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase()
const hueOf = ([r, g, b]: Rgb): number => {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  if (!d) return 0
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (h * 60 + 360) % 360
}
function hsl(h: number, s: number, l: number): Rgb {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255].map(Math.round) as unknown as Rgb
}
const lin = (v: number): number => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const lum = ([r, g, b]: Rgb): number => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
/** the contrast of two colours, 1 to 21 (the usual measure) */
export function contrast(a: Rgb, b: Rgb): number { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/** the number in `hex` against its own tinted box on a hovered bell line — what CONTRAST_MIN is asked of */
export function boxContrast(hex: string): number {
  const fg = rgbOf(hex)
  const box = fg.map((c, i) => Math.round(c * TINT + HOVER_BG[i]! * (1 - TINT))) as unknown as Rgb
  return contrast(fg, box)
}
const gap = (a: number, b: number): number => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) }
const DRAWN_HUES = START_COLOURS.map(c => hueOf(rgbOf(c)))
/* the hue of the n-th stepped colour (n from 0): the n-th golden-angle step from HUE0 that keeps clear of the drawn
   hues — worked out once each, in order */
const HUES: number[] = []
let hueStep = 0
function steppedHue(n: number): number {
  while (HUES.length <= n) {
    const h = (HUE0 + hueStep++ * GOLDEN) % 360
    if (DRAWN_HUES.every(d => gap(d, h) >= NEAR)) HUES.push(h)
  }
  return HUES[n]!
}
/* NO TWO SLOTS, ONE COLOUR (chat A282's fix round 1 — Astra's finding 2; his D2652 N2 b "no two alike"). The hues never
   repeat, but a colour is a hue rounded to red, green and blue, and near hues round to one: as first built, slots 15
   and 312 were both #BF7EED, and the 9,996 stepped slots made only 688 different colours. So a slot's colour is THE
   FIRST OF ITS CANDIDATES NO LOWER SLOT HAS:
   - its own hue at the lightness it always had — the least at which the number reads on its box; a slot that clashes
     with no lower one therefore keeps the colour it had, the first eight (the ones he is shown) among them;
   - then that hue lighter, a step at a time (lighter only reads better);
   - then the next hue steps, each the same way — at most PROBES of them (over the whole allowed range, 1 to 9,999, two
     is the most ever needed: state/msq-s3-startcolours-unique.test.ts holds the range).
   ALWAYS WORKED OUT IN SLOT ORDER, the lower slots first (STEPPED fills from its start), so a slot's colour never
   depends on which slot was asked first, who is signed in, or which squadrons are in the store. Past PROBES — beyond
   anything the allowed range reaches — a slot falls back to its own hue's first colour rather than search for ever. */
const PROBES = 64
const GIVEN = new Set<string>(START_COLOURS)
const STEPPED: string[] = []          // STEPPED[n] — the colour of slot n + 4
/* the first colour of a hue that reads on its box and that `skip` does not hold; null where it has none left */
function shadeOf(h: number, skip?: ReadonlySet<string>): string | null {
  for (let l = 0.56; l <= 0.9; l += 0.01) {
    const hex = hexOf(hsl(h, SAT, l))
    if (boxContrast(hex) >= CONTRAST_MIN && !skip?.has(hex)) return hex
  }
  return null
}
function stepped(n: number): string {
  while (STEPPED.length <= n) {
    const at = STEPPED.length
    let hex: string | null = null
    for (let j = 0; hex == null && j < PROBES; j++) hex = shadeOf(steppedHue(at + j), GIVEN)
    hex ??= shadeOf(steppedHue(at)) ?? hexOf(hsl(steppedHue(at), SAT, 0.9))
    STEPPED.push(hex)
    GIVEN.add(hex)
  }
  return STEPPED[n]!
}
/** THE STARTING COLOUR OF A SLOT (1, 2, 3 … — above). A slot that is not one reads as the first. */
export function startColour(slot: number): string {
  const s = Number.isInteger(slot) && slot >= 1 ? slot : 1
  if (s <= START_COLOURS.length) return START_COLOURS[s - 1]!
  return stepped(s - START_COLOURS.length - 1)
}

/** a person's own saved colours, squadron id → "#RRGGBB" (above); a row or a value that does not read is none */
export function savedColours(pid: string | null | undefined): Readonly<Record<string, string>> {
  if (!pid) return {}
  const v: any = store.get(SQNCOL_PFX + pid, null)
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
  const out: Record<string, string> = {}
  for (const [k, x] of Object.entries(v)) if (k && isHexColour(x)) out[k] = x.toUpperCase()
  return out
}
/** THE COLOUR A SQUADRON WEARS ON A PERSON'S BELL (the one reader, above). `over` — colours handed in, squadron id →
 *  "#RRGGBB", winning over everything (the Display page's preview, drawn from the sliders before Save); one that is not
 *  a colour is passed over. Then `pid`'s own saved colour (step BL2 — his alone, D2652 N2 a), then the squadron's
 *  starting colour. Null for a squadron that is not in the store (its slot cannot be read): the caller draws the plain
 *  grey mark — a saved colour for a squadron since undone away is never drawn. */
export function colourOf(pid: string | null | undefined, unit: string, over?: Readonly<Record<string, string>> | null): string | null {
  const slot = unitSlot(unit)
  if (slot == null) return null
  const o = over && Object.prototype.hasOwnProperty.call(over, unit) ? over[unit] : undefined
  if (isHexColour(o)) return o.toUpperCase()
  const mine = savedColours(pid)[unit]
  if (mine) return mine
  return startColour(slot)
}

/* ---- THE DISPLAY PAGE'S TWO SLIDERS (step BL2 — his D2639: "the RGB scroll thing? with brightness"; the approved drawing
   docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g-*-display-crop.png) ----
   A colour is read as hue, strength and lightness. "Colour" moves the hue round the wheel (0 to 359); "Brightness" the
   lightness, in whole percent. The strength is the colour's own, kept as he slides — a squadron opened on gold slides
   through golds' strength, so a slide never greys a colour out.
   THE BRIGHTNESS SLIDER STOPS JUST SHORT OF A COLOUR TOO DARK OR TOO PALE TO READ (D2652 N2 d, as recommended — the
   round-6 page: "the brightness slider stops just before that point, so nothing has to be refused or warned about after
   he chooses"; D2649: no warning when a colour is close to another). Its two ends are worked out for the hue in hand:
   - the dark end — the darkest whole step at which the number still reads on its own box, CONTRAST_MIN against the
     hovered line (boxContrast, above): every step from there up reads, so no place on the slider is unreadable;
   - the pale end — LIGHT_MAX, a pale tint, never white (ruled D3400, his card 128 A: on the bell's dark panel a pale number
     never fails to READ — it stops reading as its colour, every squadron turning the same near-white, so the slider ends
     where a colour is still told apart from the white of the line's words.) */
export const LIGHT_MAX = 88
export interface HslColour { h: number; s: number; l: number }   // h 0–359 and l 0–100 whole, s 0–1
/** a colour as hue, strength and lightness, the hue and lightness whole */
export function hslOfHex(hex: string): HslColour {
  const [r, g, b] = rgbOf(hex).map(x => x / 255) as unknown as [number, number, number]
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  return { h: Math.round(hueOf(rgbOf(hex))) % 360, s: Math.min(1, s), l: Math.round(l * 100) }
}
/** the colour at a hue, strength and lightness (as hslOfHex gives them) */
export const hexOfHsl = (c: HslColour): string => hexOf(hsl(((c.h % 360) + 360) % 360, Math.max(0, Math.min(1, c.s)), Math.max(0, Math.min(100, c.l)) / 100))
/** the brightness slider's two ends for a hue and strength (above), whole percent: every step between reads */
export function lightRange(h: number, s: number): readonly [number, number] {
  let lo = LIGHT_MAX
  while (lo > 0 && boxContrast(hexOfHsl({ h, s, l: lo - 1 })) >= CONTRAST_MIN) lo--
  return [lo, LIGHT_MAX]
}
/** a colour as the stylesheet takes it — "242,140,40", handed to the number's box and the Show button as `--sqc`, where
 *  the one recipe paints words, edge (.6) and fill (.16) from it (ui/scheduler/02-shell.css .sqc) */
export const cssRgb = (hex: string): string => rgbOf(hex).join(',')
