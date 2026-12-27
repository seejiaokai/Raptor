<!-- [DRAFT-COUNT-HANDOVER] step 2: how a person's own part of an input is known, redesigned (a fresh Fable, high), 24 Dec 26, word for word. -->

DESIGN (read only, nothing run or written; every number below is by reading, not by test)

1. THE CAUSE
Whether a record is a person's own part is a fact of where it came from (a copy of an issued record, for one of its people, who has left it). The code asks it AFTER frozenInputMatch has paired by id, kind and first person, and only under conditions of that pairing (same kind, the shared record going on), so every case where pairing took one end first, or the kind moved, falls outside, and partsOfGone can only guess its way back case by case.

2. THE SHAPE: set parts aside first, then run the same pairing again on what is left
New pure file engine/ownparts.ts; ON only; frozenInputMatch untouched and called twice.
a. m1 = frozenInputMatch(snap.inp, dt), as today (stored, signed, OFF: unchanged).
b. Candidates, from m1 alone: every record in a diff's cut, every now with nowId, every now whose was is null. Keep those not rejected, with exactly one person p (3b's manOf / idsOf test).
c. Origin W in snap.inp: on the day; holds p; p has left it (m1's by-id diff for W has a now without p; or W's id is gone from the day, i.e. its diff has nowId or now null; a W with no diff, or in same, still holds him: not an origin); moment: R.at set and equal to W.at. R with no at: a part only if m1 already has it in W's cut (3b as today, no new guess). Several W: same kind first, then lowest id.
d. Never emptied: where W is gone and every issued person of W would be parted, one copy is W carried on, not a part: the one whose inpWhenKey, inpWhatKey and placeOf equal W's; else its first-named person's; else lowest id.
e. reduced = copy of snap.inp with each origin less its parted people, plus each part under its own id (the day-view record m1 gave). m2 = frozenInputMatch(reduced, dt): step 1 drops each part as unchanged, so nothing can pair with it, and steps 2 to 5 pair the rest as if he had never been in W.
f. Re-read m2 into InputChange[]: a diff whose id is an origin gets was = the whole issued W and cut = its parts; an origin with no m2 diff gets a carrier {id, was: W, now: its live twin or m2 same-partner, cut}. val entries from one builder shared with inputAxes (extract it, output unchanged); fil = filingDelta less m2.same and part ids. New inputAxesByPart in publish.ts, used by dayPendingItemsByUnit only. With no part on the day skip all this: byte for byte today's ON.
g. OIL fold: partOrigin map. An id in moved.iids, or via, that is a part counts as covered. The line it rides: the item whose own record has that id, else inputIdOf, tried over via then moved.iids, before the old fallback.
h. His line: named from it.was (the input as issued), own compared with W by the comparer an edit uses: hours always, kind, words, last day, placeOf (case 5's words).
Deleted: partsOfGone and its call; zz-fixpenditems not taken. units.ts and pendItemsOf stay.
Builder checks first: that step 1 really drops the part (keys equal); any reader of an ON item's entry that looks it up in dayDelta; the row-waiting marks (publish.ts about 505 to 519) read the same part ids when ON.

3. NOT A PART
Leave filed by hand that day: own moment, filed. Two inputs of one save: both issued ids, never candidates; both new, no issued origin. Part's person swapped: new man not in W, filed, plus the old man taken out (2). Part given a second person, rejected, or moved off the day: he only left. He is back in the shared input too: the copy is filed. A one-person record's tail under a new id: W carried on.

4. NUMBERS
Case 1: 1. Deleted and re-filed for the others: 1; a day shorter: 2; first person parted, he files another: 3 in any order. ATT C to ATT B: 2. Shared record carried on for the others, saying the same: 1. Part made OL: 1; shared made OL then part: 2. Part put on the programme: 1.
More: two of three parted, leave deleted: 3. Two-person leave, one parted, the rest carried on under a new id saying the same: 1. Part, then put back into the shared input: 1, "filed". Part, and another leave of his own deleted: 2 (today's step 4 would marry them). Part, and someone put into the shared input: 2, never "replaced".

5. pendcount.ts
Keep its own words, import nothing. Drop its same-kind test (it shares the code's blind spot). Pair a lost record by its first person LESS the parted, and treat one saying the same as no change. Add the never-emptied rule. Missing days: origin deleted or moved off; re-filed by hand, both list orders; kind changed either side; part's place changed or rejected; first person parted; everyone parted; put back; carried on under a new id; no at; two issued inputs of one moment; person swapped; an earning day. Assert every made-up day counts the same with the list shuffled.

6. HELD WRONG OR UNSURE
D736 is marked replaced by D4165: cite D4165. Neither row mentions a part: "one act, his line" is an agent's reading and should be recorded and told as one. So is 1 for a part whose hours and kind both differ: D4165 counts a kept item's times and words apart (2); 1 holds only if his part is a whole item new to the day. I judge 1 and 2 right on that reading. at is not unique to a record (Leave War pieces, one save), hence c and d. OFF has case 1's miss too; frozen, left.
