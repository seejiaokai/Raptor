GPT-6 Astra — I read an exported copy of commit adcde352e.

1. High — Reloading within the ten-second wait can still lose an attachment without any warning.

Steps: let the drawer’s opening remain unresolved after startup continues. Attach a file, save its input, then reload within ten seconds of attaching it.

What goes wrong: the input can survive while its attachment disappears. No document warning has appeared.

Cause: raptor-port/src/state/docs.ts, docAdd, returns the cached file immediately and delays its warning for ten seconds. Pending document writes are separate from the save state checked by guardUnload in src/storage/boot.ts. Reloading destroys the pending timer.

Fix: track unconfirmed document writes and include them in departure protection. For uploads made while the drawer is already known to be slow, raise the existing warning immediately; relying only on departure protection would leave phone page termination uncovered.

Failing test: leave opening and put unresolved, upload, advance 9,999 milliseconds, then recreate the document module with an empty durable store. Assert that a warning preceded the loss or departure was prevented. My in-memory reproduction produced no warning and no document after the simulated reload.

2. Medium — A slow opening’s late result can affect a newer boot using the same drawer object.

Steps: boot drawer A; its load reports a slow opening with an unresolved late promise. Boot A again and let that load succeed. Reject the first boot’s late promise, then upload.

What goes wrong: the obsolete failure disables the current drawer. The new upload is never written and raises a warning despite the successful second boot. An obsolete success can likewise insert files and call the old redraw callback.

Cause: src/state/docs.ts, docBoot, checks bootCount around the initial await, but its late.then handlers check only durable === store. Reusing the same object passes that check.

Fix: require the captured boot number to equal bootCount in both late handlers, including before changing the cache or calling onLate.

Failing test: use one drawer whose first load reports a deferred late failure and whose second load succeeds. After rejecting the first result, upload and expect one put and zero warnings. My reproduction returned zero puts and one warning. Add the equivalent obsolete-success test.

3. Medium — Old write timers survive a new boot and invoke its warning callback.

Steps: upload through a drawer whose put remains unresolved. Start a second boot with a healthy drawer and a different warning callback. Advance ten seconds.

What goes wrong: the new session receives a warning about the previous boot’s upload. An old rejected write can do the same. Booting intentionally memory-only does not cancel the old timer either.

Cause: src/state/docs.ts, docAdd, keeps the timer only inside its promise handlers. Its fail closure reads the mutable global onDurableError, with no boot-number check.

Fix: associate pending warnings with their originating boot, cancel their timers when boot changes, and prevent obsolete rejection handlers from notifying the new boot.

Failing test: after the second boot, expect no old timer and no calls to its callback when the old deadline or rejection arrives. My reproduction found one remaining timer and one call to the new callback.

Checked and found sound:

Direct execution of the source confirmed immediate failed-opening warnings, intentional memory-only silence, one warning across timeout followed by rejection, successful-write timer cleanup, and the multi-file ID round trip.

The cache and drawer remain append-only, preserving files for undo. The Inputs upload control is also reused by Leave War, so those uploads reach the same document-saving path.

Executing the early refusal script alongside refusalKind confirmed matching classifications, removal of addresses for the exercised kinds, correct count transfer, and no double counting after transfer. Plugin installation is restricted to Power Apps mode; the current page places its charset before other scripts.

Tests claim more than they prove: the slow-success test uploads only after opening and uses an immediately resolved mock write. It does not prove queued uploads survive reload. Boot tests replace the drawer with another object or null; they miss same-object reuse and pending-write timers. The early-script test checks several classifications, not a hard bound on distinct keys; arbitrary non-HTTP scheme names remain distinct. The build checker proves equality against a previous build only when supplied its optional baseline.

What I could not check:

This export has no installed dependencies or comparison commit d61183d61. I could not run Vitest, build comparisons, real IndexedDB reloads, browser document doors, undo interactions, or the Power Apps player. Reproductions used the actual source in memory with controlled promises and timers; the reload reproduction used a fresh module instance. No files were changed.

Rulings: none this session.