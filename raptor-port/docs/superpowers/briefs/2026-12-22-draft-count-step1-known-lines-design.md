# [DRAFT-COUNT-HANDOVER] step 1: how a wave's line is known again (a fresh Fable, high, 22 Dec 26; word for word)

**The design to build for this one piece; it replaces §7's "How" and "As built" of `2026-12-22-draft-count-step1-matching-design-chosen.md`.** Brief: `2026-12-22-draft-count-step1-known-lines-brief.md`. **The host's check before the build (chat 519):** the prototype beside a count
the host wrote from D4313 before seeing this page, every choice of copies tried: 1,074,277 different pairs of lists (three seeds, two of them full of copies), 0 differ in number or in new order. **Changed after it (D4314, 22 Dec 26):** an altitude is never a clock: feet (`500 FT`) and both numbers of a range (`FL 100-150`, `500-1000 FT`, `A100-250`) leave §2's "left as clocks on purpose"; `BLOCK 150-200` stays there, since a height is typed with FT, FL or A (`A200`, against the number). **As built, one departure from §3:** `pairLines` gives a word of its own only to a known line that reads differently; one that reads the same keeps its typed word, so that the lineup still settles which of its equal copies stood by likeness, as the traffic marks do (D3336). The number and the new order are the same either way. Its prototype files are kept beside this page's build in `D:/raptor-work/519/fable/`.

DESIGN — [DRAFT-COUNT-HANDOVER] step 1: how a wave's line is known again (fresh Fable, 22 Dec 26)

Everything I wrote is in `D:/raptor-work/519/fable/`. Nothing in the project was touched. I did not open the readers' reports.

## 1. The cause

The design page (§7) wrote the ruling's "exactly one line per day" onto the wording test, where D4313 asks it only of the formation test. So the build never had to say what happens with copies of a wording; it bolted on `placesOf` afterwards, which pairs first with first and mends it. The number therefore had no definition for copies apart from the code. Separately, the clock reader takes any 3–4 digit number for a time, so `123.450` and `FL 240` were stripped as clocks and different lines read as one wording.

## 2. The rule (to replace §7's "How")

**How many lines are known again is fixed by the words alone, before any place is looked at.**
1. **Stood.** Lines that read exactly the same on both days: of each reading, as many as the day with fewer copies of it has.
2. **Retimed.** Of the rest, lines whose words are the same once every clock time is taken out: of each wording, as many as the day with fewer such lines left has. Copies count; there is no "exactly one" here. An empty line has no wording; a line that is only a clock has (the empty wording).
3. **By formation, in-times only.** Of what is still left, two lines naming the same formations, where exactly one such line is left on each day. A wording names a formation only where all its lines that day name the same one.

**Which copy is which, and the new order.**
4. Where a reading or a wording has copies, take them so that no known line (1–3) crosses another, if any way of taking them does that. Among those ways, take the one that leaves the fewest lines over. A line that reads the same may only be joined to a line that reads the same.
5. **New order, 1 for the list:** only where no way of taking the copies keeps every known line in order. "It would read fewer lines" is never a reason. When the order is new, the number is the same whichever copies are taken (proved by the brute count, below).
6. Each line known by 2 or 3 is one changed line. What is left pairs as rule B says: between the same two known lines (anywhere, if the order is new), each pair one changed line, the rest removed or added.

**By hand:** number = lines retimed + lines known by formation + 1 if new order + lines left over (pairs counted once).

**What a clock time is.** What `reporting.ts`'s one reader takes for one (h:mm, or three or four digits, hour under 24, minute under 60, with its H or L), except where what stands against the number says it is something else:
- a decimal point joining it to another digit, either side (`123.450`, `121.5`);
- `FL` standing before it as a word (`FL 240`, as `FL240` already is none).

**Left as clocks on purpose:** `BLOCK 150-200`, `500 FT`, `HDG 240`, `SQUAWK 1234`, a callsign's own number (`VIPER 101`), a frequency typed without its point (`243 MHz`), the second number of `FL 100-150`. Cost: two lines differing only in such a number are called the same line. In place that is 1 either way. It differs only when the line also moved or stands among copies: "new order + 1 changed" where the ruling's letter gives "removed + added" (one fewer). I left them out because each needs a word list nobody sees, and a changed height on a moved line reading as "the same line, changed" is arguably the better answer.

## 3. The shape in code

**`reporting.ts`** — `intimeTime`, `intimeFold` and `parseReportingLines` are not touched by a letter. The private `eachClock` keeps its one pattern; its `say` is also handed what stands before and after the number and may answer `null` ("no clock, leave as typed"). `intimeFold` never answers null. Proposed text: `D:/raptor-work/519/fable/clock.ts`.
```ts
(all,lead,ch,cm,d4,suf,at,whole)=>{ …h, mi as today…
  if(!(h<24&&mi<60))return all;
  const said=say(h,mi,suf,whole.slice(0,at+lead.length),whole.slice(at+all.length));
  return said==null?all:lead+said; }
const noClock=(before,after)=>/\d\.$/.test(before)||/^\.\d/.test(after)||/(^|[^A-Za-z0-9])FL\s*$/i.test(before)
clocklessWords = eachClock(s,(_h,_mi,_suf,before,after)=>noClock(before,after)?null:'') …split/join as today
```

**`listmatch.ts`** — proposed text: `D:/raptor-work/519/fable/proto.ts`.
- `match`: stays, unchanged. It is still the only judge of "new order", the gaps and what is left.
- `placesOf`: goes.
- `sameLines(a, b, worded, formed?)`: rewritten. It answers in places, `[i, j][]`, for every known line, those that stood included. Signature: `worded: [Naming, Naming]` (copies allowed), optional `formed: [Naming, Naming]` (exactly one left).
  - Counts per reading and per wording give the two totals (`stoodAll`, `knownAll`) and the formation links (wording left over on A → wording left over on B).
  - One table over the two lists, scored as the lineup's own but with two ranks: a line that stood outweighs every line known again, which outweighs every line left over (a pair 1, a lone line 1):
    ```ts
    const rel = (i, j) => a[i] === b[j] ? 2 : ka[i] !== null && kb[j] !== null && (ka[i] === kb[j] || link.get(ka[i]) === kb[j]) ? 1 : 0
    const ONE = n + m + 1, STOOD = ONE * ONE
    S[i][j] = Math.max(rel ? (rel === 2 ? STOOD : ONE) + S[i+1][j+1] : -Infinity, -1 + S[i+1][j+1], -1 + S[i][j+1], -1 + S[i+1][j])
    ```
  - If the walk finds all `knownAll` lines with all `stoodAll` reading the same, those are the places (in order, fewest left over). Otherwise no way keeps the order, and the places are taken first with first in three passes (same reading, same wording, formation link). That is safe only because the number is then the same for every choice.
- `pairLines(a, b, same: [number, number][] = [])`: takes the places. Each known pair gets one word of its own (`'same ' + k`), every other line `'line ' + word`, then `match` as today. `lines` starts with `same.filter(([i, j]) => a[i].word !== b[j].word)`. The gap pairing below is unchanged. Notes call it with no `same`, as today.

Why not "hand the lineup words and let it do it": the lineup knows one kind of sameness (`===`), and the rule has two ranks (reads the same, above same wording). `lcsPairs` may not change, because the traffic marks read it. So one small table chooses the copies, and the app's lineup still decides everything else from the words it is handed.

**`units.ts`** — `formationsNamed` stays. `waveLines` changes two lines:
```ts
const same = sameLines(from, to, [worded, worded], addr.startsWith('it:') ? [formationsNamed(was, is, from), formationsNamed(is, was, to)] : undefined)
const { reordered, lines } = pairLines(a, b, same)
```

## 4. Cases (all run both ways, and against the brute count)

| Earlier → later | Number | Lines |
|---|---|---|
| `VL 06:00, RU 07:00, ST 08:00` → `ST 08:00, VL 06:10, RU 06:50` (his) | 3 | new order; VL retimed; RU retimed |
| same → `ST 08:00, BM 06:10, HK 06:50` (his) | 4 | VL, RU removed; BM, HK added |
| `VL 0600, RU 0700, ST 0800` → `ST 0800, VL 0600, RU 0650` | 2 | new order; RU retimed |
| `TANKER 0900, TANKER 1000, HELO 1100` → `HELO 1100, TANKER 0910, TANKER 1010` | **3** (was 4) | new order; 0900→0910; 1000→1010. In-times the same |
| `HELO 123.450 MHz 0900, JET 124.500 MHz 1000, ST` → `ST, HELO 125.400 MHz 0900, JET 125.550 MHz 1000` | **4** (was 3) | two removed, two added. `FL 240`/`FL 250` the same; `FL240` stays 4 |
| same lines only retimed and moved (`123.450` and `FL 240` kept) | 3 | new order; two retimed |
| `HELO, TOWER 121.500 MHz` → `TOWER 123.450 MHz, TANKER` | **2** (was 3) | two changed in place |
| `VL 06:00, RU 07:00, VL 08:00` → `RU 07:00, VL 08:10` | 2 | VL 08:00→08:10; VL 06:00 removed; no order |
| `VL 06:00, VL 07:00` → `VL 06:10, VL 07:10` | 2 | both retimed |
| `VL 06:00, VL 07:00` → `VL 07:00, VL 06:00` | 1 | new order |
| `VL 06:00, RU 07:00, VL 06:00` → first or last copy to `06:10` | 1 | that copy retimed |
| `VL 06:00, VL 06:00` → `VL 06:10, VL 06:00` or `VL 06:00, VL 06:10` | 1 | one retimed |
| `VL 06:00, RU 07:00, VL 06:00` → `RU 07:00, VL 06:00, VL 06:10` | 2 | new order; one retimed |
| `VL 06:00, VL 07:00, RU 08:00` → `RU 08:00, VL 06:10, VL 07:10` | **3** (was 4) | new order; both retimed |
| `VL 06:00 WX, VL 07:00 STEP, RU 08:00` → `RU 08:00, VL 06:10 BRIEF, VL 07:10 WALK` | 4 | two left for VL each day, so nothing known |
| `06:00, VL 07:00` → `VL 07:00, 0610H` | 2 | new order; the clock-only line retimed |
| `06:00, VL 07:00` → `VL 07:00, ''` | 2 | removed, added; no order |
| `VL 06:00, RU 07:00` → `RU 07:30, BM 08:00` | 3 | RU retimed; VL removed; BM added |
| `T 0900, T 1000, T 1100` → `T 0900, T 1010` | 2 | 1000→1010; 1100 removed |
| `T 0900, T 1000` → `T 0900, T 1010, T 1200` | 2 | retimed; one came |
| `T 0900, T 1000, HELO` → `HELO, T 0910` | 3 | new order; one retimed; one removed |
| `T 0900, HELO` → `T 0910, HELO, T 1000` | 2 | retimed in place; one came; no drag |
| `T 0900, T 0900, HELO` → `T 0900, HELO, T 0910` | 2 | new order; the twin retimed |
| `W 0900, x, y, S` → `W 0910, S, p, q, W 1000` | 6 | no order, though a new order would read 5 |
| `W 0900, x, W 1000` → `W 1100, y` | 3 | first W retimed, x→y, last W removed (the copy leaving fewest) |
| `HELO 0810, TANKER 0900` → `JET 1000, HELO 0800` | 3 | as built |
| `HELO 1000, TANKER 1100, TANKER 1100` → `TANKER 1130, TANKER 1100` (T5) | 2 | as built |

## 5. What I ran, and what I did not

Scripts: `D:/raptor-work/519/fable/run.ts` (bundled to `run.mjs`), `brute.ts` (the count written apart, every choice of copies, sharing no code with the prototype), `proto.ts`, `clock.ts`.

**Ran:**
- 38 cases in a table: number and new order, both ways, prototype and brute. All pass.
- Random lists of up to six lines from a `Math.imul` source, prototype against brute, both ways, about 45 seconds each side by side. No failure in any:
  - in-times: 143,872 different pairs (22,649 with a new order, 42,681 with a line known again, 36,927 with more copies on one day, 34,637 where the choice of copies was open, 15,368 known by formation);
  - in-times with a formation renamed or its row typed again: 146,170 and 147,218 different pairs (two seeds);
  - traffic: 295,582 different pairs.
- In every one: never 0 beside a stored change; every line stood or is named exactly once; no line that reads the same is named.
- The brute count's own check held throughout: where every choice of copies crosses, every choice gives the same number.
- Traffic lines beside the marks' lineup (`lcsPairs` plus the stretch arithmetic): 747,998 different lists, 102,076 with a new order set aside. Coloured lines always the same; never fewer removed lines than dots; equal where no line was known again; more in 22,365.
- 100 lines: worst 8.8 ms a count (few copies), about 2 ms with many copies or all one wording.
- `intimeFold` old against proposed: the same on 261,151 different strings. 21 `clocklessWords` examples, the left-out ones included.
- Two deliberate breaks (the two ranks made equal; the walk taking any known pair): both caught by the random comparison within 5 seconds. **Neither was caught by the 38-case table**, so the builder's test needs the random comparison, not only the table.

**Did not run:**
- The project's own tests, or the app.
- The real `units.ts`, `formationsNamed` and `parseReportingLines`: the prototype used a stand-in that names formations the same way.
- `trStep` itself.
- Lists longer than six against the brute count.
- A wording whose lines name different formations (only possible when a callsign holds a number the reader takes for a clock, such as `VIPER 101`). The rule says "that wording names none"; the prototype has it, untested.
- Whether "reads the same first" can ever give a larger number than ignoring it. I found none by hand; it is his reading either way.

## 6. Questions for him

None that change a number. Two things to tell him, in the host's words:
- A line moved and given a new frequency or flight level reads as one removed and one added (the ruling ignores clock times only). In place it is 1 either way.
- `VL 06:00, RU 07:00, VL 08:00` → `VL 08:00, RU 07:00` reads "new order, VL 06:00 removed", not "VL 06:00 retimed to 08:00, VL 08:00 removed". Both are 2; it follows from "lines that read exactly the same are matched first".

## 7. Tests whose expected value changes

- **A number** — `units-match.test.ts`, the D4313 table, "two lines with the same words, both moved and retimed: nothing says which is which": 4, no order (two removed, two added) → **3**, new order, `VL 06:00 > VL 06:10`, `VL 07:00 > VL 07:10`. Its name must change too.
- **`listmatch.test.ts`, "the same line, though it reads differently … only where one such line is left on each day":** `sameLines` now answers in places, and two rows change meaning: `(['a1','a2'], ['a3'])` and `(['a3'], ['a1','a2'])`, `[]` → one pair each. "Exactly one" stays only for the second (formation) test.
- **`listmatch.test.ts`, "a line known again stands…":** `pairLines` is handed places, not words. The expected lines stay the same in all five.
- **`units-count.test.ts`:** its own counter (`knownAgain`, with "exactly one" on the wording test, and `inOrder`) copies the page's mistake and must be rewritten to try every choice of copies, as `brute.ts` does. Its pinned tallies then move and must be re-pinned by the builder from a run: "those days meet the rule often" (`words 490, formation 377, …`) and the marks test's `{ lists: 8115, orders: 733, moreGone: 212 }` (orders will rise; lists stays).
- **New tests to add:** the brief's three reproduced cases (TANKER 3; the frequencies and `FL 240` 4; TOWER 2), the copies rows of §4, and the `clocklessWords` examples.
- Not expected to change: T2, L5, T5, his two Q6 rows, every other row of the D4313 table, `trafficmarks.test.ts`.
