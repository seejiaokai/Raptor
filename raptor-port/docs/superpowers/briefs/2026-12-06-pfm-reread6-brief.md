# [PAGES-FOLLOWS-MAIN] — the third short re-read (pull request 910), chat 296, 6 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report — this copy has had them taken out (the branch's `HANDOFF.md` block, this round's briefs, reports and
evidence sheet, each replaced by one line saying so). Read only; change no file. Write your whole report to the file the
host names, its first line naming your model, that you read an exported copy, and the commit (0ac2bb83a).

## What was asked

`grep -h '^| D3356 \|^| D3367 ' .claude/decisions-full/*.md` — each GitHub link keeps its own saved data; **opening a
preview clears every OTHER preview's saved test data — never the main link's, never its own; a preview switched back to
starts again from the demo data; nothing asks GitHub anything.** iPhone (Safari, WebKit) and a Windows PC (Chromium).

## What this read is — the last fix only

`the-fix.diff` at the root of this copy: one commit (`raptor-port/src/storage/dataspace.ts`, `dataspace-boot.ts`,
`docstore.ts`, `dataspace.test.ts`, `src/state/docs.ts`). The design it fixes: each preview `pr-<n>` holds a token
`space-live:pr-<n>`, noted by every tab at start; the clean-up (4 s after a preview opens) removes the other previews'
tokens first, then their keys and their documents drawers (IndexedDB); a tab whose token is gone drops every later
localStorage write; the drawer closes on `versionchange`. The read before found four things, and this commit says:

1. Start-up's wait for the documents drawer was limited to 10 s, but the limit also gave up the drawer itself, so a
   slow but healthy drawer never saved documents that session. **Fix:** only start-up's wait is limited (`docBoot`); the
   drawer's own open goes on, and once it opens it loads and saves as normal.
2. The test of a closed drawer passed with its fix taken out. **Fix:** the test made real.
3. A tab whose start found a full store, so it could not write its token, was treated as cleared and saved nothing.
   **Fix:** such a tab writes its token on its first save.
4. A tab of a preview that was already cleared could, on reload, clear others; and a clean-up could clear a preview
   opened after it started. **Fix:** a tab already cleared clears nothing; the clean-up spares a preview whose token was written after
   this tab's own.

## The questions

1. Does each fix close its fault in every order of events — two tabs of one preview; cleared while open; a reload inside
   the 4 s; two previews opened about 2 s apart (the newer must keep its data); a full store — in Chromium and WebKit
   (Safari shares localStorage across tabs, fires `versionchange`, has no `indexedDB.databases()`)?
2. Can any fix now make a preview lose its OWN data while in use, clear the main link's, or leave a store that will not
   load — a token written late, a clock compared wrongly, a drawer that opens after start-up gave up on it?
3. Fix 1: once the drawer opens late, do documents added before it opened, and those already stored, both show and
   save — or is anything dropped or doubled?
4. Is any new or changed test hollow — would it pass with its fix taken out?

## The rules of a finding

- A finding needs a concrete failure, its cause (file and line) and its exact, step-by-step fix (D489), written as a
  failing test the host can run (NOT RUN where you could not run it); the host reproduces every finding before it counts.
- **Not a finding:** a problem only in data already stored (D56 — all demo data); a preview gone back to having lost its
  test data, or an old tab's later edits not being kept (D3367's accepted cost); a re-run by hand of an OLD workflow run
  ([PFM-RERUN-OLD], filed); the public address; Vercel; crafted files pushed to `gh-pages` by hand; a race between two
  tabs' writes measured in milliseconds on one device, unless you show it leaves a store that will not load.
- End with a short tidiness note on the changed lines — filed, not fixed.
