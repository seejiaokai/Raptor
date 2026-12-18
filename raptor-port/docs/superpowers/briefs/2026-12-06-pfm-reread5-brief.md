# [PAGES-FOLLOWS-MAIN] — the fix's narrow re-read (pull request 910), chat 295, 6 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report. Read only; change no file. Write your whole report to the file the host names, its first line naming
your model and the commit you read.

## What was asked

`grep -h '^| D3356 \|^| D3367 ' .claude/decisions-full/*.md` — each GitHub link keeps its own saved data; **opening a
preview clears every OTHER preview's saved test data — never the main link's, never its own; a preview switched back to
starts again from the demo data; nothing asks GitHub anything.** iPhone (Safari, WebKit) and a Windows PC (Chromium).

## What this read is — the fix only

`the-fix.diff` at the root of this copy: one commit fixing what a first read found in the clean-up
(`raptor-port/src/storage/dataspace.ts`, `docstore.ts`, `dataspace.test.ts`):

1. Found: a tab of a preview left open when another preview cleared it kept saving into the cleared space, mixing with
   a fresh start's demo data; a "cleared" mark written after the keys could fail on a full store. **Fix:** each preview
   holds a token `space-live:pr-<n>`, noted by every tab of it at start; the clean-up removes it first, then the keys and
   the drawer; a tab whose token is gone drops every localStorage write (sessionStorage is the tab's own and unguarded);
   a start that finds no token throws away whatever the space holds, deletes its drawer by its known name, and writes a
   new token, read back so tabs starting at once share it.
2. Found: a preview's documents drawer (IndexedDB), held open by an old tab, blocked the clean-up's delete, and a new
   tab's open waited behind it — the app hung on its loading claw (start-up awaits the drawer, `src/boot.ts`). **Fix:** the
   drawer closes on `versionchange` and never reopens in that page (a later save is dropped quietly); an open is given
   up after 10 seconds, so start-up goes on without the drawer (`state/docs.ts` docBoot's existing fallback).

## The questions

1. Does each fix close its fault in every order of events (two tabs of one preview; cleared while open; a fresh tab and
   the old tab both open; a reload within the 4 seconds before the clean-up; the store full), in Chromium and WebKit
   (Safari's localStorage across tabs, its `versionchange`, no `indexedDB.databases()`)?
2. Can the token now make a preview lose its OWN data while it is in use, or the main link anything — a token read
   wrongly, two tabs racing at start, a store that throws on read?
3. The 10-second limit: can it fire on a slow but healthy start (a phone, the first open that creates the drawer) and
   leave documents unsaved for that session — and is that worse than before?
4. Is any new test hollow — would it pass with its fix taken out?

## The rules of a finding

- A finding needs a concrete failure, its cause (file and line) and its exact fix (D489), written as a failing test the
  host can run (NOT RUN where you could not run it); the host reproduces every finding before it counts.
- **Not a finding:** a problem only in data already stored (D56 — all demo data); a preview gone back to having lost its
  test data, or an old tab's later edits not being kept (D3367's accepted cost); a re-run by hand of an OLD workflow run
  ([PFM-RERUN-OLD], filed); the public address; Vercel; crafted files pushed to `gh-pages` by hand; a race between two
  tabs' writes measured in milliseconds on one device, unless you show it leaves a store that will not load.
- End with a short tidiness note on the changed lines — filed, not fixed.
