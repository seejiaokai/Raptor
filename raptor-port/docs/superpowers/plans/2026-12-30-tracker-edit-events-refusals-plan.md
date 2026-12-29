# [TRK-EVENTS-LIST-UNCHECKED]: Edit events refuses what Import refuses, before anything changes

30 Dec 26, written by Opus (chat 668). A fault that harms people now (a blank app), so it is fixed on its own (D490). High risk: saved data. Tier: WALK, two walkers. Nothing new on screen: each refusal uses words the app already says (D1625), in the window's own red line.

## 1. The fault
`saveSylText` (`raptor-port/src/tracker/app/core.js`) checks an event's code and type only. One `"prereqs":["ST-01"]` typed as `"prereqs":"ST-01"` is taken, the window closes, and drawing the chart fails: with a student showing at once, else after ✓ Save changes and a reload, on every page, until the stored chart is mended by hand. The same door takes two events with one code (they share one mark), a prerequisite that is not text (the backup it makes cannot be imported), a circle, and a number the browser cannot keep exactly (the event gets another code, its marks go).

## 2. What is built
All in `saveSylText`, before `pushUndo()`; it already works on a parsed copy, so a refusal changes nothing: the chart, the store, ✓ Save changes, both Undo lists and the window with its text stay. In this order, the first that holds is told:

| The list has | Refused with (words the app has today) |
|---|---|
| something that is no event (`null`, a word, a list) | "Event 0 needs id and type" (today `null` shows the browser's own error) |
| no code, a code that is not text, no type | the same, as today |
| a code, or a prerequisite, typed as a number that cannot be kept exactly: not a whole number, or past `Number.isSafeInteger` | the same. A whole number the browser keeps is made text, as today |
| `prereqs` there and not a list, or an entry in it that is not text | the same |
| one code twice, also `"101"` and `101` | "An event with that name already exists." (+ Add's words) |
| an event in its own prerequisites | "An event cannot be its own prerequisite." (the event window's words) |
| a circle | "Those links would create a loop." (the same window's) |
| a code deleted and not saved | as today |

`prereqs` left out or `null` is none, as today and as Import has it. The circle is found by Import's own `FMT.firstCycle`, never a second finder.

**Clearer words wait for him:** the page put to him on 30 Dec 26 for [TRK-LINE-LOSES-LINK] shows "ACG-07: type its prerequisites as a list, like ["ACG-06"]." for a list typed wrongly. Until he has seen it, today's words stand; that job puts it in.

**Left as today, on purpose:** a prerequisite naming an event that is not on the chart (Import takes it too; charts may hold one); a whole number written another way (`1.0`, `1e2`), whose spelling is gone once read and nobody types; the event named after one of the six record names or with ▸ ([TRK-EVENT-NAMES]).

## 3. The code
```js
const need = i => new Error('Event ' + i + ' needs id and type');
/* a bare number is made text, as Import requires (D124), but only one the browser has kept exactly */
const code = x => typeof x === 'number' && Number.isSafeInteger(x) ? String(x) : x;
const seen = new Set();
arr.forEach((e, i) => {
  if (!e || typeof e !== 'object' || Array.isArray(e)) throw need(i);
  e.id = code(e.id);
  if (!e.id || typeof e.id !== 'string' || !e.type) throw need(i);
  if (e.prereqs == null) e.prereqs = [];
  if (!Array.isArray(e.prereqs)) throw need(i);
  e.prereqs = e.prereqs.map(code);
  if (e.prereqs.some(p => typeof p !== 'string')) throw need(i);
  if (seen.has(e.id)) throw new Error('An event with that name already exists.');
  seen.add(e.id);
  if (e.prereqs.includes(e.id)) throw new Error('An event cannot be its own prerequisite.');
  e.phase = e.phase || 'Unphased'; e.seq = (e.seq != null) ? e.seq : i;
});
if (FMT.firstCycle(arr)) throw new Error('Those links would create a loop.');
```

## 4. Tests
**To add,** `raptor-port/src/tracker/trk-events-list.test.tsx`, from the kept ones (`raptor-port/docs/superpowers/briefs/2026-12-29-trk-events-list-tests/`), each first seen failing on today's code:
1. Each row of §2's table: what is said, the window still open with its text, the chart, the store, ✓ Save changes and both Undo lists as they were.
2. The whole app: the brackets left off, Save, ✓ Save changes, the app opened again: it draws, with no student and with one (`o-own3`, `o-own4`).
3. Still taken: each shipped chart's own list saved untouched; numbers for codes and prerequisites; `prereqs` left out; a prerequisite naming no event; the list then exports and imports.
4. Any list Edit events takes, Import takes: random lists with a fixed seed, broken at random, through both doors.
5. **Every other field of an event typed as the wrong kind** (type, label, phase, seq, color, crew, num, _b, lane, row, name; each as a number, `true`, a word, a list, an object), the chart drawn, saved and opened again. Looked at before the build on today's code, chart 2026, two students (30 Dec 26, `D:/raptor-work/668/events/fields-probe.test.tsx`): only `prereqs` blanks the app, as a number, `true`, a word or an object. The rest draw all 210 events, so the table needs no row for them; the test keeps it so.

**To pass as written:** every test that uses `saveSylText` (`gone-kept`, `gone-random`, `retest`, `tracker`, `trk-rows`, `trk-write-seam`). None turns round.
**Break tests:** each row taken out: its case fails.

## 5. Order
Read by a fresh Astra and a fresh Opus, blind (an important plan, D4341). `plan-gate.mjs check`. Build; §4. Pull request. Scenarios by Astra and a fresh Opus; two Opus walkers; fixes; then the code read, two Astra and one Opus (D4692). `raptor-port/docs/ui-contracts.md` and `raptor-port/docs/file-map.md` in the same change. No merge without his "merge live".

Files it changes: raptor-port/src/tracker/app/core.js, raptor-port/src/tracker/trk-events-list.test.tsx, raptor-port/docs/ui-contracts.md, raptor-port/docs/file-map.md
