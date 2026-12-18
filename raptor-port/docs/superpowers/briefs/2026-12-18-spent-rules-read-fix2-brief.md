# A fresh, blind read of fix round 2 (chat 469, continuing chat 465)

**Your model and effort:** a fresh Opus 5.5 helper, thinking high (a read of a working-guide change - D4227). You did
not write these lines. **Read-only: change no file.** Return your findings in your final message. No Node with an
encoded or inline loader.

Worktree: `D:/raptor-work/chats/Raptor/objective-hopper-cf647f`, branch `claude/nice-cray-32d5b4`. Read the commit
named in your prompt against the one before it (`git -C <worktree> show <commit>`), and the changed lines in their
files.

**Do not open** these files beside this brief: `2026-12-18-spent-rules-astra-fix2-brief.md`,
`2026-12-18-spent-rules-astra-fix2.md`, anything under `D:/raptor-work/469/`, or any report of another reader; in
that commit's diff, skip the round record's new "## Fix round 2" section (the host's account). You may open the
round's record above that section (`2026-12-18-spent-rules-round-answers.md`), D4230's, D4232's and D3603's full rows
(`grep -h '^| D4232 |' .claude/decisions-full/how-we-work.md`, and so on) and the read that found the three points:
`2026-12-18-spent-rules-read-fix1-opus.md`.

## What to check - the narrow brief for a working-guide change (D70, D1761)

1. **Is each of the three points fixed?**
   - Point 1 (medium): the general page's §Records pointer for the 18 Dec removal round must now say that, this
     round only, each of its rule steps waits for his "merge live" - so no chat reads the shipping rules' "Merge each
     rules-diet step ... as a separate notes job" as letting the clean-up's rule steps merge by themselves.
   - Point 2 (low): the shipping rules and the shipping steps must say plainly that such a diet step does not wait
     for the chat's close.
   - Point 3 (low): in the when-needed guide's §The rules diet, the second D4232 line must say a fresh Fable sits in
     the fresh Opus reader's seat, and that lines open chats are editing are skipped until their branches merge.
2. **Did the fix change any other meaning,** drop a safeguard, contradict a ruling or a guide, or add bulk? Compare
   each changed line with the line it replaced, word by word.
3. **Sizes:** the when-needed line at most 600 characters; the general page's size limit in
   `raptor-port/scripts/docsize.mjs` (two places) raised only by what the pointer needs, with its reason written.

A claim is a finding only with a concrete failure (who misreads what, and what goes wrong), its cause and its exact
fix (D489). Rank findings medium or low. Say plainly if there are none.
