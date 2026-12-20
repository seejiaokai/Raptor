Model: Opus 5.5 (claude-opus-5-5). Effort: high, set by the host. Commit read: 7f06d98c77, compared with the text just before it. I did not open the read-opus, read-astra or astra-fix files.

**(1) Is each finding fixed?**
- **F1 — fixed, with one weakness (see finding 2).** D3603's full row now says each such diet step "remains its chat's own job and merges separately without waiting for the chat to close (D4230)". The shipping rules and the shipping steps now say "Merge each rules-diet step … as a separate notes job once green and its blind reads find no meaning changed". D4230's bold sentence adds "(each D3603 step its own job)".
- **F2 — fixed.** The new words are "Never run an outside guide's or a self-running tool's own updater". That matches the source line in the when-needed guide (line 127): "Guides and the tools that run by themselves … an update never runs the tool's own updater [D623, D625]".
- **F3 — fixed.** The gates guide again carries "(corrected 17 Sep 26; the old wording said "merges immediately", the same stale exemption that got a fix merged without him on 9 Sep)".
- **F4 — fixed.** The line now says "It deletes nothing by itself." That is what he was told. The unstated reason is gone.
- **F5 — fixed.** The when-needed guide now says "A parallel chat trims the handoff under ordinary notes rules", which matches D4232's row.
- **Priority list — fixed.** [OVERNIGHT-RETRY-TRIAL] and [AGENT-BROWSER-TRIAL] are gone from the backlog's priority list. Neither name appears anywhere in the backlog, the general page or the when-needed guide.

**(2) Other meaning changes, and the D4232 question.** The shipping rules' first bullet still says all four things you asked about:
- A notes-only chat merges once at its close: "Merge notes alone only once at a notes-only chat's close".
- Notes he asks to go live at once still do: "or at once if he asks".
- The file list is checked: "Check the file list".
- He is told what a diet step changed: "Tell him what it rewrote or shortened".

The shipping steps say the same, and also keep "and any limit raised".

**(3) D4230's bold first sentence** is 348 characters without the ** marks, so it is within 350. Counted in bytes it is exactly 350, because of the one long dash. Either way it passes.

**Findings, most serious first**

1. **Medium. The new shipping sentence can be read as letting the clean-up merge itself, against D4232.**
   - Files: `.claude/rules/shipping.md` (first bullet of §"Push" and "merge live") and `raptor-port/docs/shipping-steps.md`, same place.
   - Exact words: "Merge each rules-diet step that only rewrites or shortens his rulings as a separate notes job once green and its blind reads find no meaning changed."
   - What is wrong: D4232 sets aside D3603 for this one round, so each rule step of the clean-up waits for his "merge live". The clean-up's step 2 (the area pages) is exactly "a rules-diet step that … shortens his rulings". Of everything that loads in every chat, the only text that bears on this is the pointer on the general page's §Records: "For the one removal round he approved on 18 Dec 26, open `raptor-port/docs/how-we-work-when-needed.md` §The rules diet [D3441, D4232]". The pointer says nothing about overriding the merge rule. The old words ("counts as notes") had the same gap, but the new order "Merge each …" makes the misreading easier. The risk is that the clean-up chat merges step 2 without his word. That is the same kind of stale exemption as the 9 Sep story.
   - Fix: keep the one-off out of the shipping rules, as the host chose, but put it in the pointer that already loads. For example: "For the one removal round he approved on 18 Dec 26, open … §The rules diet; this round only, each of its rule steps waits for his "merge live" [D3441, D4232]."

2. **Low. "Without waiting for the chat's close" from F1 is only implied in the shipping rules and the shipping steps.**
   - Same two files and words as finding 1.
   - What is wrong: the sentence comes straight after "Merge notes alone only once at a notes-only chat's close". A chat doing only diet steps is a notes-only chat, and "a separate notes job" can be read as falling under that close-of-chat rule. D3603's full row says it plainly; the short forms do not.
   - Fix: "Merge each rules-diet step that only rewrites or shortens his rulings as a separate notes job, without waiting for the chat's close, once green and its blind reads find no meaning changed."

3. **Low. Two clauses in the D4232 summary are less clear than before.**
   - File: `raptor-port/docs/how-we-work-when-needed.md` §The rules diet, the D4232 summary line.
   - (a) Exact words: "Fresh Fable for Opus and fresh Astra (the agent's reading) read blind for meaning." The old words were "Fresh Fable replaces the Opus reader". "For Opus" could be read as "a Fable reading on Opus's behalf" rather than "in the Opus seat". Fix: "A fresh Fable in the fresh Opus seat and a fresh Astra (the agent's reading) read blind for meaning."
   - (b) Exact words: "Skip lines they edit till merge." The old words were "until their branches merge", and D4232's row says "until they merge". The new words no longer say whose merge ends the wait. Fix: "Skip lines they edit till their branches merge."

No other findings.
