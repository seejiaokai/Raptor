// h-fill-brief - fills the walk brief's blanks (3 Dec 26, chat 235, U6's FULL check). Each swap must find its text once.
// node scripts/handpass/n235/host/h-fill-brief.mjs   (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
const p = 'docs/superpowers/briefs/2026-12-03-msq-s2-u6-walk-brief.md'
let s = readFileSync(p, 'utf8')
const swap = (a, b) => { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('not once: ' + a.slice(0, 70)); s = s.replace(a, () => b) }
swap("(chat 235's night, 3 Dec 26; a template — the host fills each <…> before it leaves)", "(chat 235's night, 3 Dec 26; its blanks filled by the host's helper, 3 Dec 26)")
swap('Run: <the split\'s scenarios for D>.', 'Run (35): PU-D first → J04 J05 J06 J07 J08 J10 J11 J12 J13 J14 J16 J17 → J19 J20 J21\n  J22 J23 → J27 J29 J30 → J34 J35 J36 J39 → J40 J42 J43 J45 → J54 J57 J58 → if time: J18 J09 J41.')
swap('Run: <E\'s>.', 'Run (34): J02 → J05 J06 J08 J16 (their E parts) → J28 J29 J32 → J34 J35\n  J37 J38 J40 J41 → J46 J47 J48 → J24 J25 → J53 J55 J56 → J59 J60 J61 → J63 J64 J65 J66 → J01 J09 → if time: J26 J33 J62.')
swap('Run: <P\'s>.', 'Run (31): PU-P first → J04 J05 J06 J07 J08 J10 J11 J12 J13 J15 J17 → J19 J20 J22 J23 →\n  J31 J52 → J34 J35 J36 J37 J39 → J42 J44 J45 → J54 J57 (a) → if time: J18 J29 J40.')
swap('Run: <Q\'s>.', 'Run (27): J03 → J49 J50 J51 → J34 J35 J37 J38 J39 J44 → J11 J17 J54 (their PC200 /\n  SE200 parts) → J24 J25 → J46 J47 J48 → J53 J55 J56 → J63 J64 J66 → if time: J01 J45 J26 (and J51\'s hundred).')
swap('If your run will not finish in about <n> hours,', 'Your time cap is **90 minutes of walking**. If your run will not finish in it,')
swap('<filled by the host from the combined list\'s clashes — each numbered, each with the EXPECTED it settles and its source>',
`1. **No fifth entry in the column** (F29 against A24): nothing is added to the page; the scenario brief names a "Display"
   entry as not built. J27 measures the column as built.
2. **A mouse press on a jump, then Space** (F38 against A15): EXPECTED — the page moves down, no group folds (the build
   brief's "For the readers", R10); record what each Space did; a fold is a FAIL (J16).
3. **The hold across the 821px crossing and a phone turn** (A21 against F34): dropped — the roll-call's row from the build
   report; record the lit jump after (J32, J52).
4. **150 past 4 Jan** (F55 against A41): record what the page and counts show; never assume the page empty; "heads kept
   over nothing" is SHOW HIM only if it is (J25, J55). Mako's sheet said "On 4 Jan: archived, account suspended."
5. **The "Not saved" band** (F41 against A23): the \`?savefail\` address switch, his D1666 test switch — a stand-in, named
   (J38).
6. **Search strings:** \`cinc\`, never \`cin\` (Cinder); \`heron\`, never \`her\` (Basher) — the combined list's table.
7. **Kestrel holds Plan of 150 in these worlds** (the kits' presses; the scenario brief says it ended): 150's block reads
   "· 4"; record what Kestrel gets on 150 (J64). **\`world\`'s 142** shows "▾ From other squadrons" with no count and its
   jump "0" — the build brief's R1, expected.
8. **Open, never settled by a walker:** D3101's "changed while open" — any change between, or a difference at Save (J57
   (d), J60); D2730's several pieces at one press (J61); Hunter's 150 pick (J63, J65); entries moving when a jump leaves
   (J24); the grey list with a search left typed (J21). RECORD and SHOW HIM.`)
swap('<the host hands each walker its own copy of each saved world,\n  made once by presses on the walk\'s build>',
'your own copies, made once by presses on the walk\'s\n  frozen build and checked there (3 Dec 26): `raptor-port/.tmp/n235-<letter>/worlds/world.json`, `jump142.json`,\n  `cards.json` (the masters `D:/wt/u6-worlds-c0e4c9cf6/`, never written to). They were saved for the origin\n  `http://localhost:4790`; `layWorld` re-points them to yours. Also `world` (the base: 142 "People · 61", no Outgoing or\n  Incoming). The headings each page must show are the combined list\'s table')
swap('`<D:/wt/u6-dist-<commit>>` (the frozen build of `<commit>`, bundle `<index-….js>`', '`D:/wt/u6-dist-c0e4c9cf6` (the frozen build of `c0e4c9cf6` — its app code is `ae6650662`\'s; bundle\n  `index-CxDVcAOk.js`')
swap('Your report file (above) and a short final reply naming it.', 'Your report file (above), and the same report whole as your final reply (first line: your model).')
writeFileSync(p, s)
console.log('filled', s.length)
