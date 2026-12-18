I read an exported copy of commit 7414dc251.

1. High — another upload refusal hides the document-save warning.

Steps: Let the document drawer fail to open. In one selection, choose a valid photo followed by a photo over 8 MB.

What goes wrong: The valid photo appears attached but exists only in memory. Its save warning is immediately replaced by the oversized-file warning, before the browser can paint it. The person sees only that the second file was refused; the first disappears after reload.

Cause: state/docs.ts, docAdd, now calls the warning synchronously. InputWindow.tsx, DocField, subsequently calls another toast for the refused file. ui/toast.ts reuses one message box and replaces its contents.

Fix: Preserve both existing warnings from one selection, using the existing message-batching mechanism or equivalent. No new wording is needed.

Failing test: Render DocField with the real toast, reject the drawer opening, and select the valid file followed by the oversized file. Assert that the resulting visible message retains the document-save warning. I reproduced its disappearance using the actual upload handler and toast code with an in-memory DOM substitute. Both Inputs and Leave War use this control.

2. Medium — early refusal records retain full addresses when the main app cannot start.

Steps: Allow head-refusals.js to execute, but prevent the main entry module or one of its required imports from loading. Trigger a content-rule refusal.

What goes wrong: The raw blocked address remains in window.talonRefusalsEarly for the page’s lifetime. Every further refusal adds another entry without a limit. The diagnostic therefore retains addresses precisely when a startup failure prevents its cleanup.

Cause: powerapps/vite-plugin.ts, EARLY_REFUSALS, stores raw addresses. Only powerapps/refusals.ts, installRefusalCount, clears them, and that function runs from main.tsx after the entry module’s imports succeed.

Fix: Reduce each event to its rule and address kind immediately in the early script, and accumulate counts there. Folding must not be required to remove private addresses.

Failing test: Execute the emitted early script without starting the main module, dispatch repeated refusals containing document addresses, and assert that no raw addresses are retained and repeated events do not grow an event list. An in-memory execution retained all 1,000 supplied addresses.

3. Medium — an older opening failure disables a replacement drawer.

Steps: Start docBoot with drawer A while its initial load remains pending. Complete a second docBoot with healthy drawer B. Then reject A’s initial load and attach a file.

What goes wrong: B is discarded. The attachment receives a warning but is never written, despite the replacement drawer working.

Cause: state/docs.ts, docBoot, checks whether the drawer is still current in the late-promise handlers, but not in the initial failure handler. That handler unconditionally clears durable and sets durableFailed.

Fix: Give each boot a generation identifier and ignore results belonging to an earlier boot before changing the drawer, failure flag or cache.

Failing test: Run that overlapping sequence and assert that B receives the upload without a warning. My reproduction produced zero writes and one warning. This concerns overlapping boot calls; I found no normal interface action currently starting that overlap.

Checked and found sound:

- With the actual drawer implementation and a simulated IndexedDB opening, an upload made during slow opening was written without warning when opening succeeded, and warned once when opening failed.
- Ordinary rejected writes and synchronous write failures reach the warning callback.
- Sequential boots reset the failure flag. An explicitly memory-only boot remains silent.
- Multiple-document references remain intact; removing an attachment does not delete its cached file, so undo can recover it.
- Successful late opening does not itself produce a false alarm.
- The existing wording does not establish a misleading instruction: storage being full is presented as a possibility, and reload loss is explicit. I found no concrete wrong action it directs the person to take.
- After a successful fold, the tally contains rule/address-kind counts and the early list is cleared. The plugin is selected only for Power Apps builds.

Tests and limits:

The new drawer tests check callbacks, not whether the warning remains visible. Their successful-late-opening test uploads after opening and records a mocked put; it does not prove reload survival. The early-script test checks source text, while the folding test supplies an array directly; neither exercises startup failure. The build check compares against a historical baseline only when one is supplied.

Dependencies are absent in this export. I did not run Vitest, browser checks or builds, or independently verify byte-identical build output. Checks used source inspection and in-memory executions; no files were changed.

Rulings: None.