# [PAGES-FOLLOWS-MAIN] — the fourth short re-read (pull request 910), chat 296, 6 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report — this copy has had them taken out (the branch's `HANDOFF.md` block, this round's briefs, reports and
evidence sheet, each replaced by one line saying so). Read only; change no file. Write your whole report to the file the
host names, its first line naming your model, that you read an exported copy, and the commit (f7b5839e2).

## What was asked

`grep -h '^| D3356 \|^| D3367 ' .claude/decisions-full/*.md` — each GitHub link keeps its own saved data; **opening a
preview clears every OTHER preview's saved test data — never the main link's, never its own; a preview switched back to
starts again from the demo data; nothing asks GitHub anything.** iPhone (Safari, WebKit) and a Windows PC (Chromium).

## What this read is — the last fix only

`the-fix.diff` at the root of this copy: one commit (`raptor-port/src/storage/dataspace.ts`, `dataspace-boot.ts`,
`dataspace.test.ts`, `src/state/docs.ts`, `src/boot.ts`, `src/ui/docviewer.test.tsx`). The design: each preview
`pr-<n>` holds a token `space-live:pr-<n>`, shared by its tabs; the clean-up (4 s after a tab starts) removes the other
previews' tokens first, then their keys and documents drawers (IndexedDB); a tab whose token is gone drops every later
localStorage write. The read before found that the clean-up ordered previews by when each space was first MADE. This
commit says:

1. Every start, a reload included, stamps `space-open:pr-<n>` with its time. The clean-up never clears a preview whose
   latest opening (the later of its stamp and its token's time) is after this tab started; it re-checks that its own
   token is still there after the browser's database list comes back.
2. A start that finds no token and cannot write one (a full store) clears, at once, the previews opened before it, then
   writes its token — so two tabs of one preview never both start without one. A token taken late, on a first save,
   leaves the tab's place in the order as it started.
3. A documents drawer slow to open fills the cache once it opens and then calls the app's `notify` (wired in `boot.ts`),
   so a document window already open redraws; a drawer replaced meanwhile fills and tells nothing.

## The questions

1. Does fix 1 close the fault in every order — two previews opened about 2 s apart either way round; a reload of the
   older one inside the 4 s; a phone that held a background tab's timer for minutes; a stamp a full store refused — in
   Chromium and WebKit (Safari shares localStorage across tabs; no `indexedDB.databases()` on older WebKit)? Can a
   preview now be left never cleared, or two previews each spare the other for good?
2. Fix 2: can clearing at start on a full store clear something it must not — the main link's keys, a preview opened
   after this tab, this preview's own — or leave a store that will not load?
3. Fix 3: can the late `notify` fire at a bad moment (during start-up, before the store is ready, twice), or be missed?
4. Is any new or changed test hollow — would it pass with its fix taken out?

## The rules of a finding

- A finding needs a concrete failure, its cause (file and line) and its exact, step-by-step fix (D489), written as a
  failing test the host can run (NOT RUN where you could not run it); the host reproduces every finding before it counts.
- **Not a finding:** a problem only in data already stored (D56 — all demo data); a preview gone back to having lost its
  test data, or an old tab's later edits not being kept (D3367's accepted cost); a re-run by hand of an OLD workflow run
  ([PFM-RERUN-OLD], filed); the public address; Vercel; crafted files pushed to `gh-pages` by hand; a race between two
  tabs' writes measured in milliseconds on one device, unless you show it leaves a store that will not load; a clock
  set back between two openings on one device (named in the code as a known, rare cost).
- End with a short tidiness note on the changed lines — filed, not fixed.
