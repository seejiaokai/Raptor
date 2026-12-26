// The drawing check's self-test (D1494): each kind of difference M5a's walk found by eye, and each look that must NOT
// count as a difference, fed to the comparing as made-up measurements. Run after any change to the check:
//   cd raptor-port ; node scripts/drawcheck/selftest.mjs        (exits 1 on a miss)
// A check that stops catching one of these would pass every build in silence — this is what proves it still sees.
import { compare } from './compare.mjs'

console.log('[drawcheck selftest v2]')
const look = (o = {}) => ({ fill: 'rgba(0, 0, 0, 0)', image: '', edge: Array(4).fill('0px none rgb(0, 0, 0)'), corners: ['0px', '0px', '0px', '0px'], shadow: 'none',
  color: 'rgb(241, 244, 247)', align: 'start', justify: 'normal', font: '400 13px', spacing: 'normal', ...o })
const part = (box, o = {}) => ({ found: true, box: { x: 0, y: 0, w: 100, h: 20, ...box }, ink: o.ink === undefined ? { x: (box.x ?? 0) + 4, y: (box.y ?? 0) + 3, w: 40, h: 14 } : o.ink,
  text: o.text ?? 'Ranger', typed: !!o.typed, marked: !!o.marked, look: look(o.look) })
const cases = [
  // must differ — M5a's seven, by kind
  { name: 'A: the window 136px lower', want: ['place'], p: { check: ['place', 'width'] }, D: part({ x: 948, y: 64, w: 560 }), B: part({ x: 948, y: 200, w: 560 }) },
  { name: 'B: a flat row become a rounded card with a cyan left bar', want: ['edge', 'corners'], p: { check: ['edge', 'corners'] },
    D: part({}), B: part({}, { look: { edge: ['1px solid rgb(42, 49, 58)', '1px solid rgb(42, 49, 58)', '1px solid rgb(42, 49, 58)', '3px solid rgb(59, 198, 232)'], corners: ['12px', '12px', '12px', '12px'] } }) },
  { name: 'C: the switch 47px narrower, its fill gone', want: ['width', 'fill'], p: { check: ['size', 'fill'] },
    D: part({ w: 218, h: 36 }, { look: { fill: 'rgba(20, 24, 29, 0.5)' } }), B: part({ w: 171, h: 36 }) },
  { name: 'D: a name centred where it was set left', want: ['words-x'], p: { check: ['words-x'] },
    D: part({ x: 31, w: 74 }, { ink: { x: 36, y: 3, w: 30, h: 12 } }), B: part({ x: 31, w: 74 }, { ink: { x: 53, y: 3, w: 30, h: 12 }, look: { align: 'center' } }) },
  { name: 'E: an amber figure 2.6px below its row\'s line', want: ['words-y'], p: { check: ['words-y'], rel: 'fig' },
    D: part({}, { ink: { x: 0, y: 448, w: 14, h: 15 } }), B: part({}, { ink: { x: 0, y: 450.6, w: 14, h: 15 } }),
    Drel: part({}, { ink: { x: 0, y: 448, w: 8, h: 15 } }), Brel: part({}, { ink: { x: 0, y: 448, w: 8, h: 15 } }) },
  { name: 'F: a hyphen where the drawing has an en dash', want: ['text'], p: { check: ['text'] }, D: part({}, { text: 'JAN – DEC 26' }), B: part({}, { text: 'JAN - DEC 26' }) },
  { name: 'a read-only figure 10px further right in its row', want: ['words-place'], p: { check: ['words-place'], rel: 'row' },
    D: part({ x: 137, w: 54 }, { ink: { x: 165, y: 492, w: 16, h: 19 }, look: { align: 'right' } }), B: part({ x: 137, w: 54 }, { ink: { x: 175, y: 492, w: 16, h: 19 }, look: { align: 'right' } }),
    Drel: part({ x: 0, y: 477 }), Brel: part({ x: 0, y: 477 }) },
  // must NOT differ
  { name: 'G: the same window 2px off (within the tolerance)', want: [], p: { check: ['place', 'size'] }, D: part({ x: 830, y: 191, w: 470, h: 350 }), B: part({ x: 828, y: 191, w: 470, h: 350 }) },
  { name: 'two see-through fills of different colours', want: [], p: { check: ['fill'] }, D: part({}, { look: { fill: 'rgba(0, 0, 0, 0)' } }), B: part({}, { look: { fill: 'rgba(255, 255, 255, 0)' } }) },
  { name: 'a drawn "+36" set right by another rule, and a typed box set right — same place', want: [], p: { check: ['words-x'] },
    D: part({ x: 1127, w: 130 }, { ink: { x: 1225, y: 4, w: 24, h: 14 }, look: { align: 'start' } }), B: part({ x: 1127, w: 130 }, { typed: true, ink: { x: 1224.5, y: 4, w: 24, h: 14 }, look: { align: 'right' } }) },
  { name: 'an edge of no width in two colours', want: [], p: { check: ['edge'] }, D: part({}, { look: { edge: Array(4).fill('0px solid rgb(1, 2, 3)') } }), B: part({}) },
  { name: 'a whole row moved down the page, its parts judged inside it', want: [], p: { check: ['place'], rel: 'row' },
    D: part({ x: 20, y: 456 }), B: part({ x: 20, y: 462 }), Drel: part({ x: 0, y: 436 }), Brel: part({ x: 0, y: 442 }) },
  // the drawing's own marker ring (#ff2d95) is its pointer, not its design — on a part the drawing MARKED (skill note
  // 742, [DRAW-MARK-HELPER]; the measure's `marked`, or the spec part's `marked: true` for a drawing made before it)
  { name: 'M5b\'s heading: an inline pink ring on a part the drawing marked', want: [], p: { check: ['shadow', 'edge'] },
    D: part({}, { marked: true, look: { shadow: 'rgb(255, 45, 149) 0px 0px 0px 2px inset' } }), B: part({}) },
  { name: 'a pink marker edge drawn round a marked part, the build with none', want: [], p: { check: ['edge'] },
    D: part({}, { marked: true, look: { edge: Array(4).fill('2px solid rgb(255, 45, 149)') } }), B: part({}) },
  { name: 'an older drawing\'s inline ring, its part flagged `marked` in the spec', want: [], p: { check: ['shadow'], marked: true },
    D: part({}, { look: { shadow: 'rgb(255, 45, 149) 0px 0px 0px 2px inset' } }), B: part({}) },
  { name: 'a real dark shadow under the marker ring, the build with none — the shadow still counts', want: ['shadow'], p: { check: ['shadow'] },
    D: part({}, { marked: true, look: { shadow: 'rgb(255, 45, 149) 0px 0px 0px 2px inset, rgba(0, 0, 0, 0.4) 0px 4px 12px 0px' } }), B: part({}) },
  // the fix round (14 Nov 26): an ordinary pink in a drawing is design — a part nobody marked is checked as any other
  { name: 'an ordinary pink border and shadow on a part NOT marked, the build with neither — both count', want: ['shadow', 'edge'], p: { check: ['shadow', 'edge'] },
    D: part({}, { look: { shadow: 'rgb(255, 45, 149) 0px 0px 0px 2px', edge: Array(4).fill('2px solid rgb(250, 50, 150)') } }), B: part({}) },
  { name: 'a pink ring the BUILD wears is a difference (only the drawing\'s marker is excused)', want: ['shadow', 'edge'], p: { check: ['shadow', 'edge'] },
    D: part({}), B: part({}, { look: { shadow: 'rgb(255, 45, 149) 0px 0px 0px 2px', edge: ['2px solid rgb(255, 45, 149)', '0px none rgb(0, 0, 0)', '0px none rgb(0, 0, 0)', '0px none rgb(0, 0, 0)'] } }) },
  // 'ring' (17 Nov 26, the Leave War grid's hover ring, D2157): every shadow layer compared, not only whether there is one
  { name: 'the hover ring at the drag selection\'s strength (.95) where the tapped day\'s (.6) is drawn', want: ['ring'], p: { check: ['ring', 'shadow'] },
    D: part({}, { look: { shadow: 'rgba(59, 198, 232, 0.6) 0px 0px 0px 1px inset' } }), B: part({}, { look: { shadow: 'rgba(59, 198, 232, 0.95) 0px 0px 0px 1px inset' } }) },
  { name: 'the hover ring 2px wide where 1px is drawn', want: ['ring'], p: { check: ['ring'] },
    D: part({}, { look: { shadow: 'rgba(59, 198, 232, 0.6) 0px 0px 0px 1px inset' } }), B: part({}, { look: { shadow: 'rgba(59, 198, 232, 0.6) 0px 0px 0px 2px inset' } }) },
  { name: 'a ring drawn, none built', want: ['ring', 'shadow'], p: { check: ['ring', 'shadow'] },
    D: part({}, { look: { shadow: 'rgba(59, 198, 232, 0.6) 0px 0px 0px 1px inset' } }), B: part({}) },
  { name: 'the same ring, and a see-through layer beside none', want: [], p: { check: ['ring'] },
    D: part({}, { look: { shadow: 'rgba(59, 198, 232, 0.6) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0) 0px 0px 0px 3px' } }), B: part({}, { look: { shadow: 'rgba(59, 198, 232, 0.6) 0px 0px 0px 1px inset' } }) },
  // `relFoot` (S2's step U6, Pass C1): measured from the foot of a part that grew on purpose (a phone's top row gaining
  // the row of jumps, 80 → 116 high) — the gap under it judged, never the growth; the top-down measure still sees it
  { name: 'U6: a line 18 under a top row grown 36, measured from its foot — the same', want: [], p: { check: ['place'], rel: 'top', relFoot: true },
    D: part({ x: 37, y: 98 }), B: part({ x: 37, y: 134 }), Drel: part({ x: 37, y: 0, h: 80 }), Brel: part({ x: 37, y: 0, h: 116 }) },
  { name: 'U6: the same line 6px further from the foot', want: ['place'], p: { check: ['place'], rel: 'top', relFoot: true },
    D: part({ x: 37, y: 98 }), B: part({ x: 37, y: 140 }), Drel: part({ x: 37, y: 0, h: 80 }), Brel: part({ x: 37, y: 0, h: 116 }) },
  { name: 'U6: from the top (no relFoot) the grown row still moves the line', want: ['place'], p: { check: ['place'], rel: 'top' },
    D: part({ x: 37, y: 98 }), B: part({ x: 37, y: 134 }), Drel: part({ x: 37, y: 0, h: 80 }), Brel: part({ x: 37, y: 0, h: 116 }) },
  // words as drawn (16 Dec 26, chat 434 — step 5's quiet line): React draws `“{remarks}”` as three text nodes in one line
  // of words; the old join put a space at each node's edge ("“ Wedding ”") the screen never draws
  { name: 'a remark in its own text node between quote marks, both sides measured as drawn — the same', want: [], p: { check: ['text'] },
    D: { ...part({}, { text: 'Refused bid’s remarks: “Wedding” 1' }), drawn: 'Refused bid’s remarks: “Wedding” 1' },
    B: { ...part({}, { text: 'Refused bid’s remarks: “ Wedding ” 1' }), drawn: 'Refused bid’s remarks: “Wedding” 1' } },
  { name: 'the same, against a record made before the words-as-drawn measure — the same', want: [], p: { check: ['text'] },
    D: part({}, { text: 'Refused bid’s remarks: “Wedding” 1' }),
    B: { ...part({}, { text: 'Refused bid’s remarks: “ Wedding ” 1' }), drawn: 'Refused bid’s remarks: “Wedding” 1' } },
  { name: 'a space the build really lost between two words, measured as drawn — counts', want: ['text'], p: { check: ['text'] },
    D: { ...part({}, { text: 'Refused bid’s remarks: “Wedding” 1' }), drawn: 'Refused bid’s remarks: “Wedding” 1' },
    B: { ...part({}, { text: 'Refused bid’s remarks: “Wedding” 1' }), drawn: 'Refused bid’s remarks:“Wedding” 1' } },
  { name: 'a hyphen for the en dash against an old record, the build measured as drawn — counts', want: ['text'], p: { check: ['text'] },
    D: part({}, { text: 'JAN – DEC 26' }), B: { ...part({}, { text: 'JAN - DEC 26' }), drawn: 'JAN - DEC 26' } },
]
let bad = 0
for (const c of cases) {
  const p = { name: 'p', ...c.p }
  const got = [...new Set(compare(p, c.D, c.B, c.Drel, c.Brel, 2).map(d => d.check))]
  const want = c.want
  const ok = want.length === got.length && want.every(w => got.includes(w))
  if (!ok) bad++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.name} — wanted [${want.join(', ')}], got [${got.join(', ')}]`)
}
console.log(bad ? `${bad} FAILED` : `all ${cases.length} PASS`)
process.exit(bad ? 1 : 0)
