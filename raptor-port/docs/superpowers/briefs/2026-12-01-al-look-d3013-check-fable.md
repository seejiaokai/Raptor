# [AL-LOOK] D3013's late request, emptied places, Traffic — a fresh Fable's check (D2964), 1 Dec 26, chat 229

Of commits 8e3a03aee (D3013, `publish.ts inpAlAttr`), 8a3db4bc5 (D3010/D3011/D3015/D3020), 142f40838 (D3014). Read only.
Its verdict and findings (the full reply in the chat 229 transcript):

**FABLE-D3013-CHECK — PASS:** no case where a request shows a wrong amendment's colour. 11 files, 240 tests run, all pass.

- **`inpAlAttr`, traced case by case, correct:** filed after AL1 and carried by AL2 (newest); AL3 out (AL2 older); Unpublish
  of AL2 (back to waiting, dotted — untested); a look back at AL1 (no row, no mark) and at AL2 (newest); the issued face;
  View-only Sched's working draft; edited again after AL2 (the waiting mark wins; typed back, AL2 returns); deleted after
  going out (the issued face and looks keep the frozen row and its mark); a shared request (one row, the last AL naming it);
  a draft day, a saved plan, the Original (nothing). The known gap (a cascade-replaced record, a man split out) can only
  miss a mark, never paint a wrong colour.
- **Cost:** per row a length check, the memoised face version and one map lookup; the walk of the records once per day and
  face per read pass, keyed with the face's version; a pristine week exits early (parity holds). Engine style: one
  function, this behaviour only.
- **Finding 1 — Traffic shows in the board's OIL view (D3019):** Monday published, wave 1's Traffic changed, OIL Earn on:
  the working board in OIL mode draws the word "Traffic", marked, where it drew no Traffic before. Cause:
  `ui/board.ts boardHTMLBody` — `mvRO` is true in OIL mode, so the new `.airw` branch fires. Fix: when `mvRO`, draw the span
  only if `m && !oilm`. Test first in `al-gaps.test.tsx`: OIL mode on → no `.airw` and no marked Traffic; off → the marked
  button back.
- **Gaps (missing marks, not wrong ones):** a record replaced by an identical one (`frozenInputMatch` `same`) — the working
  face loses the AL mark while the issued face keeps it, nothing pending; a man moved between two inputs (not traced); a
  hidden medical row carries no mark, as before; an older request pill on the board shows nothing (the builder's reading);
  a desk emptied in two amendments — the "+ add" box wears the first place's mark (reading); a typed-name sim row — the week
  draws a small place for an emptied seat, the board does not; D3020's background-line mark unmeasured in a browser; tests
  missing for Unpublish of the carrying AL, a look back before the carrying AL, and a request edited and published again.
