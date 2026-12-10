Fix read of an exported copy of commit 1e2df0eef

I worked only in the copy and changed no file. The two unit test files pass, 105 of 105. My probes are in C:\Users\User\AppData\Local\Temp\claude\s\167302061828\scratchpad\probe.mjs and probe2.mjs.

**Fixes confirmed closed**
- **C1:** a skipped copy of a title no longer vouches for the running one.
- **Astra 1:** every running copy must carry the number and the words.
- **C2:** a comment at the end of the previous test's last line does not count as "just above". Stacked comments stop at the first one that ends a line of code. A comment on the test's own line still counts. Windows line endings (CRLF) are fine.
- **Astra 2:** `\x20`, `\u0044` and `\u{44}` are decoded. Words inside a plain `${…}` do not count.
- **Astra 3:** numbered, `2)`, heading, quote, bullet and bold marks all fail loud. A near-miss the pattern misses (a `•` or a `[link]`) is silently not a mark, so the ruling stays owed on its page. That is the safe direction.
- **The recorder** prints the same text the gate does for a bad mark.
- **The moved decoder:** I decoded all 236 titles in the real register (11 have escapes) and compared each with what JavaScript itself gives. All match, so the runner guard still reads real titles correctly. A backslash before a line break only matters for titles that span lines, and a register row cannot quote one. The real register has no marks and no mark errors.

**Findings**

1. **A correct register can now be refused (low).** `MARK_TRY` (held-by-tests.mjs line 698) treats any line that starts with "held under" as a try at a mark. The register's prose already says "it is also held under line 533 as…" (register line 100), and the files are hard-wrapped. If that prose wraps so a line starts "held under line 533…", the gate fails with "a mark not in its one shape" (reproduced). A future heading such as `## Held under D3380 — how it works` fails the same way.
   - Fix: require the number after the words, e.g. `/^(?:[\s>*_`+#-]|\d+[.)])*held\s+under\s*:?\s*d\s*\d/i`.

2. **Words in code can count as held (low, contrived).** `withoutHoles` (line 713) counts braces without skipping strings. In `` it(`D512 ${f('}', 'ask him before changing')}`, …) `` the `}` inside the string ends the hole early. The rest of the expression is then read as title text, so `carries` returns `[]` (held), though the title's real value is whatever `f` returns (reproduced).
   - Fix: inside a hole, skip `'…'`, `"…"` and `` `…` `` (with their backslashes) before counting braces, or reuse the lexer's own `${…}` end.

3. **D3430 in shipping.md says more than the row (lines 17–18 and 108).**
   - Line 17 says "never merged alone". The row keeps "a notes change he asks to go live at once still does", and that carve-out is missing.
   - Line 108 says "till 15 Dec only with its job's merge". That drops the notes-only chat that merges once at its close, and "merges by itself … only with its job's merge" contradicts itself.
   - Fix: add "; one he asks to go live at once still does" on line 18. On line 108 write "— till 15 Dec 26 with its job's next merge, or once at a notes-only chat's close (D3430)".

4. **D3431 in shipping.md line 30 lost words (minor).** The row reads "no chat stops, refuses or flags a start for the count"; the line drops "refuses" and "a start". Also, "more is fine" has no reference point; the row says "more than three or four".
   - Fix: "more than three or four is fine; no chat stops, refuses or flags a start for the count".

5. **D3399 in how-we-work-when-needed.md §The rules diet (line 26) dropped two things.**
   - The list's test: lines "that need not load in every chat", grouped by kind with a plain reason each.
   - The kinds that always stay: who may do what, what is saved or published, OIL, what the warnings and crew rest decide, every "do not bring this back" line and every "this is not a fault" line.

   The line before keeps D3394's staying list, but that list lacks the warnings and crew rest, "do not bring this back" and "not a fault" kinds. A later round drafted from this page would not know to leave them out. Today's Fable list happened to apply them.
   - Fix: add "— a short list of lines that need not load in every chat, grouped by kind with a plain reason each; always staying: who may do what, what is saved or published, OIL, what the warnings and crew rest decide, every 'do not bring this back' and 'this is not a fault' line".

**Checked, nothing found**
- D3397 on the same page (line 26) matches its row.
- DECISIONS.md step 3 and the held-ruling paragraph match D3380, D3393 and D3397.

**Not a finding**
- `\u{110000}` makes the decoder throw (both callers), which crashes the check rather than failing it with a message. It still fails closed, and the source would not run as JavaScript anyway.
- I did not run docsize-selftest.mjs; it is not among the test files the brief let me run.

I did not open the report-like files in the briefs folder (2026-12-08-partb-read-astra.md, 2026-12-08-partb-read-opus.md), so this read stays blind.