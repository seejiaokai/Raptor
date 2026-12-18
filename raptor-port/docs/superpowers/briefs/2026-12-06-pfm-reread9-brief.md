# [PAGES-FOLLOWS-MAIN] — the sixth short re-read (pull request 910), chat 296, 6 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report — this copy has had them taken out (the branch's `HANDOFF.md` block, this round's briefs, reports and
evidence sheet, each replaced by one line saying so). Read only; change no file. Write your whole report to the file the
host names, its first line naming your model, that you read an exported copy, and the commit (6fa8a4d70).

## What was asked

`grep -h '^| D3356 \|^| D3367 ' .claude/decisions-full/*.md` — each GitHub link keeps its own saved data; **opening a
preview clears every OTHER preview's saved test data — never the main link's, never its own; a preview switched back to
starts again from the demo data; nothing asks GitHub anything.** iPhone (Safari, WebKit) and a Windows PC (Chromium).

## What this read is — the last fix only (a guardrail)

`the-fix.diff` at the root of this copy: one commit in `raptor-port/src/storage/dataspace.ts`, `dataspace-boot.ts` and
the test. The design: each preview `pr-<n>` holds a token `space-live:pr-<n>` shared by its tabs, and each start, a
reload included, stamps `space-open:pr-<n>`; 4 s after a tab starts, its clean-up removes every other preview's token,
stamp, keys and documents drawer, except a preview whose latest opening is after this tab started; a tab whose token is
gone drops every later localStorage write; a start on a full store clears the previews opened before it at once.

This commit REMOVES a fallback — a tab with no token taking one late, on its first save — which bred a fault in each of
three reads. Now a tab that gets no token at its start (the main link alone fills the store) refuses every save with a
quota error, as the full store would (the app shows its "Not saved" band), never takes a token later, and its clean-up
is not started; a reload once there is room starts it normally.

## The questions

1. Does the guardrail leave any order of events, on Chromium or WebKit, in which a preview in use loses its own data,
   the main link loses anything, or a store will not load? Does a refused save reach the app as its existing
   failed-save path expects (`src/storage/browser.ts`, the band and its Retry)?
2. Can a tab with no token now break something else — sessionStorage, the documents drawer, a second tab of the same
   preview, the app's start-up reading the store?
3. Is any new or changed test hollow — would it pass with its fix taken out?

## The rules of a finding

- A finding needs a concrete failure, its cause (file and line) and its exact, step-by-step fix (D489), written as a
  failing test the host can run (NOT RUN where you could not run it); the host reproduces every finding before it counts.
- **Not a finding:** a problem only in data already stored (D56 — all demo data); a preview gone back to having lost its
  test data, or an old tab's later edits not being kept (D3367's accepted cost); a re-run by hand of an OLD workflow run
  ([PFM-RERUN-OLD], filed); the public address; Vercel; crafted files pushed to `gh-pages` by hand; a race between two
  tabs' writes measured in milliseconds on one device, unless you show it leaves a store that will not load; a clock
  set back between two openings on one device (named in the code as a known, rare cost).
- End with a short tidiness note on the changed lines — filed, not fixed.
