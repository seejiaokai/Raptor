# What do you think? Is it intuitive, and should we fix it?

## My view

**1. Fix it now. Choose A.** What happens today is unintuitive. You changed Camp into two separate events. Deleting one should never remove the other or cost someone a day of leave.

You'll probably encounter this rarely, but you might never notice the mistake. Undo only helps if you spot it. I'd accept reopening the event for now. Closing it every time you leave the page would be annoying. Having it update itself later is better.

**2. Fix it now. Choose A.** Nobody thinks about how many boxes they've changed. They think about whether they've changed something worth keeping.

One extra tap is mildly annoying, but predictable. It matches how the Input window works and what you've chosen for entering leave. Leave Edit presets alone.

**The three already built**

- **A — Yes.** Keeping both events and telling you where the new one goes before Save makes sense.
- **B — Mostly.** Keeping existing holidays unchanged is right. Two identical-looking holidays on separate lines might puzzle me initially.
- **C — Reasonable for now.** I'd expect the window to update, but closing it is safer than leaving the wrong event open.

## For the builder

**Independent opinion, read-only.** I encountered earlier recommendations recorded in the historical decisions, particularly D4970, D4971 and D4990. I set them aside when judging these questions. I found no recommendation for the two current choices in the material I read.

Source references below are relative to `raptor-port/src/`. Decision references are relative to `.claude/decisions-full/`.

### Q1 — A, with an important safeguard

**Why the failure matters.** The two pages edit the same holiday record by design. The event window remembers the original span. When deleting a repeated event, it submits that span with an empty name. The writer can recognise both same-named days as belonging to the original event despite their different kinds. The stricter kind comparison applies to merging.

- `inputs.md:162` — D638.
- `leavewar/ui/EventSheet.tsx:173–192,502–506`.
- `leavewar/state/store.ts:5142–5162,5199–5200,5217–5232`.

The balance consequence is credible and visible in the supplied pictures. A public holiday exempts the illustrated leave from charging. Removing it changes that calculation. `leavewar/engine/eventdefs.ts:184–188`, `leavewar/engine/charge.ts:212–228`.

**Frequency and severity.** I expect the precise sequence to be uncommon. It requires leaving the window open, changing the holiday elsewhere, returning and acting on the outdated window. The damage is considerably worse than the inconvenience of reopening it. I have no usage figures.

**Why A needs care.** D4990 already compares the events of the period before and after Undo or Redo, asks before the step, and closes after success. Ordinary holiday writes take a different route.

- `leavewar/state/store.ts:1749–1754,2018–2036,5398–5414,5447–5474`.
- `leavewar/ui/EventSheet.tsx:158–165,420–425`.
- `ui/guard.ts:752–765`.

Extending the closing signal alone would risk silently throwing away the draft. Three requirements matter here.

1. **Ask before changing the holiday.** Keep editing must leave the holiday unchanged and preserve the event draft. The question must identify the event clearly, since the person is looking at Inputs. The existing return-to-editing behaviour handles hidden Admin sections and floating windows. Returning to a different page needs particular attention. `ui/DiscardCard.tsx:123–146,181–188`.
2. **Close only following an actual change affecting that period.** A refused save, an unchanged save and an import preview should leave it alone. A holiday moved between periods can affect both. One import can change several periods. `leavewar/state/store.ts:5361–5396,5447–5466`, `ui/HolidaysPanel.tsx:171–181,436–478`.
3. **Cover every way of acting on the outdated event.** Save, Delete and Move all deserve protection. The Holidays form already checks the identity and kind of the holiday before removing it, including every day of a repeated holiday. That is useful precedent. `leavewar/engine/holidays.ts:83–114`, `leavewar/ui/EventSheet.tsx:489–506,818–831`.

**Why I reject closing on every departure.** It would interrupt an unrelated visit to another page, even where nothing changed. Keeping windows across pages is established behaviour under D3442. `people-accounts.md:55`, `ui/Shell.tsx:743–746`, `ui/guard.ts:288,711–718`.

**Later work.** A is temporary and broad. Even changing a different holiday in the same period could close the window. I accept that cost for now. D4360 and D4451 eventually replace that closure with updating the affected parts while preserving unrelated work. The existing design also anticipates refusing Save, Delete and Move when the event cannot be identified reliably.

`design.md:14`, `inputs.md:37`, `leave-war.md:11`, `raptor-port/docs/superpowers/plans/2026-12-22-undo-boxes-design.md:27–40,84–92`.

### Q2 — A, as a lasting rule

**The count is genuinely unreliable.** The current comparison treats a name matching a preset as empty for counting purposes. Matching ignores capitals. Consequently, `PH` changed to `ph` contributes nothing, while `XY` contributes one. The shared limit remains two.

`leavewar/engine/eventdefs.ts:83–85`, `leavewar/ui/EventSheet.tsx:131–132,395–421`, `ui/guard.ts:288,553–554`.

**Important qualification — lowering the limit alone is insufficient.** Changing only `PH` to `ph` can still count as zero. The new rule should recognise an actual unsaved difference, including changed capitalisation that Save would preserve. Opening and closing untouched, or restoring the original values, should remain quiet. Automatically suggested letters and kinds should not trigger a question by themselves.

`leavewar/ui/EventSheet.tsx:355–381,405–418,450–464`, `leavewar/state/store.ts:5166–5169,5229`, `people-accounts.md:61` — D3613.

**Consistency.** This changes the older two-box rule for events. It matches the existing Input window and the agreed future leave-entry windows. It remains an exception alongside holiday forms and Edit presets, which retain two. I think that is justified.

- `people-accounts.md:58,61,69` — D3413, D3613, D3349.
- `leave-war.md:11,38,48` — D4990, D4622, D4480.
- `ui/guard.ts:189,204,221,288`.

Keep the event draft and the preset addition separate, particularly when both are open. Going back from Edit presets keeps the event draft and should continue to ask only about the preset addition where applicable. `leavewar/ui/EventSheet.tsx:382–393,418–432`, `leavewar/ui/sheetcount.ts:14–29`, `ui/msq-guard-discard-lw.test.tsx:528–554`.

**Frequency and cost.** I expect single changes to be more common than Q1's sequence. Losing a short name or code is usually recoverable by retyping. The greater problem is learning that the same cross sometimes protects work and sometimes loses it. The extra confirmation is worthwhile. The later window-update work should retain this rule whenever closing would actually discard work.

The existing test explicitly expects one change to disappear quietly after Undo. That expectation would need his new decision before changing. `ui/eventwindow-undo.test.tsx:150–165`.

Given the failed attempts, I would follow D4856's simpler-choice process and avoid another attempt to perfect the two-box count. `how-we-work.md:16`.

### The three built behaviours

| Behaviour | Judgment and evidence |
|---|---|
| A. Saving over an event | Intuitive. The advance warning and the actual save use the same placement decision. `leavewar/ui/EventSheet.tsx:468,798–803`, `leavewar/state/store.ts:5180–5200,5235–5247`, `leave-war.md:14–15`. |
| B. Renaming a preset | Sensible protection. The separate identical-looking lines are a discoverability compromise, but joining them would undermine their independence. `leavewar/engine/presetkeep.ts:17–37`, `leavewar/engine/eventlist.ts:34–44`, `leavewar/state/store.ts:5621–5627`, `leave-war.md:12–13`. |
| C. Closing on Undo or Redo | Acceptable interim behaviour. The comparison excludes unrelated changes, and the supplied picture shows confirmation of what was undone. `leavewar/state/store.ts:2018–2036`, `leavewar/ui/EventSheet.tsx:158–165`, `ui/eventwindow-undo.test.tsx:97–137`, `leave-war.md:11`. |

**Would I fix neither?** No. Q1 can change saved events and leave balances. Q2 loses unsaved work through a rule people cannot reliably predict. If only one can be addressed before release, prioritise Q1.

**Checked:** All nine requested decision rows, the additional relevant decisions, the 17 supplied pictures, the relevant implementation, existing test expectations and the available future design. Independent single-reader opinion.

**Not checked:** No running app, tests, helper reviews or physical devices, as instructed. Frequency and likely annoyance are judgments. The export omitted the handoff, backlog, Codex guide and design-practices guide, so I could not cross-check those documents. No files changed.

**Rulings:** None this session. These are recommendations for his decision.

OPINION GIVEN