# [PAGES-FOLLOWS-MAIN] — the fifth short re-read (pull request 910), chat 296, 6 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report — this copy has had them taken out (the branch's `HANDOFF.md` block, this round's briefs, reports and
evidence sheet, each replaced by one line saying so). Read only; change no file. Write your whole report to the file the
host names, its first line naming your model, that you read an exported copy, and the commit (040bd9be5).

## What was asked

`grep -h '^| D3356 \|^| D3367 ' .claude/decisions-full/*.md` — each GitHub link keeps its own saved data; **opening a
preview clears every OTHER preview's saved test data — never the main link's, never its own; a preview switched back to
starts again from the demo data; nothing asks GitHub anything.** iPhone (Safari, WebKit) and a Windows PC (Chromium).

## What this read is — the last fix only (small)

`the-fix.diff` at the root of this copy: one commit in `raptor-port/src/storage/dataspace.ts` and its test. The design:
each preview `pr-<n>` holds a token `space-live:pr-<n>` shared by its tabs, and each start, a reload included, stamps
`space-open:pr-<n>`; 4 s after a tab starts its clean-up removes every other preview's token, stamp, keys and documents
drawer, except a preview whose latest opening (the later of its stamp and its token's time) is after this tab started;
a tab whose token is gone drops every later localStorage write. The read before found two faults, both on a nearly full
store. This commit says:

1. A token taken late, on a tab's first save, carries the time that tab STARTED, not the save's — so two previews never
   spare each other.
2. A start that cannot write its token OR its opening stamp (a full store) clears, at once, the previews opened before
   it, then writes it again — so a reload on a full store is never ordered by its token's old time.

## The questions

1. Does each fix close its fault in every order of events, on Chromium and WebKit?
2. Can either now clear something it must not — the main link's keys, a preview opened after this tab, this preview's
   own — or make a tab of the preview in use stop saving?
3. Is the new test, or the changed one, hollow — would it pass with its fix taken out?

## The rules of a finding

- A finding needs a concrete failure, its cause (file and line) and its exact, step-by-step fix (D489), written as a
  failing test the host can run (NOT RUN where you could not run it); the host reproduces every finding before it counts.
- **Not a finding:** a problem only in data already stored (D56 — all demo data); a preview gone back to having lost its
  test data, or an old tab's later edits not being kept (D3367's accepted cost); a re-run by hand of an OLD workflow run
  ([PFM-RERUN-OLD], filed); the public address; Vercel; crafted files pushed to `gh-pages` by hand; a race between two
  tabs' writes measured in milliseconds on one device, unless you show it leaves a store that will not load; a clock
  set back between two openings on one device (named in the code as a known, rare cost).
- End with a short tidiness note on the changed lines — filed, not fixed.
