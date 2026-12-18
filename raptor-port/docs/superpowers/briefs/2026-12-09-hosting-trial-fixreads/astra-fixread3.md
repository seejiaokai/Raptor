GPT-6 Astra — I read an exported copy of commit 8cb57dbda.

1. High — A stalled write after the drawer has opened can still lose a document silently on a phone.

Steps: Open the app with a working document drawer. Then delay a document write—for example, behind another tab’s unfinished IndexedDB transaction. Attach the file, save the input, and reload within ten seconds on a browser departure path that does not fire beforeunload.

What goes wrong: The input can survive while its document does not. No warning has appeared, and leaving destroys the pending warning timer.

Cause: In raptor-port/src/state/docs.ts, docAdd warns immediately only when durableOpening is true (line 215). An already-open drawer’s pending write waits ten seconds (line 202). In raptor-port/src/storage/boot.ts, guardUnload checks document writes only in beforeunload; pagehide and visibilitychange merely flush the separate text store.

I reproduced the missing-warning branch using the actual source in an isolated harness: after attachment and both departure handlers, there were zero warnings, one outstanding document write and one pending timer.

Fix: Extend the immediate-warning protection to unconfirmed writes on platforms where the unload prompt cannot protect them, including writes to an already-open drawer. Reuse the existing warning and once-per-upload suppression; do not rely on showing a note during pagehide, when the person is already leaving.

Failing test: Boot an opened drawer whose put never settles; attach a file; take the phone departure path before ten seconds. Require the warning to have been delivered before departure. The current code delivers none. Add a browser check with a blocked transaction and reload to verify the resulting missing file.

Checked and found sound:

Nine isolated checks against the document source passed: failed opening, intentional memory-only operation, completed-write timer cleanup, timeout/rejection warning deduplication, slow-opening warning and later settlement, superseded writes, superseded loads, quiet seed additions, and multiple attachments.

Boot numbers prevent stale results from changing the current drawer or filling its cache. A new boot clears old warning timers; old write settlements do not decrement the new boot’s count. Successful writes clear their timers.

The Inputs and Leave War upload controls share DocField and docAdd. Document references use docFields/rowDocIds; removing references does not delete the cached files needed by undo. No additional failure was identified there.

Executing the early refusal script and the later counter confirmed matching keys and correct folding: one early refusal plus one later refusal produced a single count of two. The separator bytes match. The early script is ASCII, its filename is content-derived, and missing charset markup is rejected. Normal-build activation remains excluded by the mode checks.

What I could not check:

The exported copy has no installed dependencies or comparison commit. I could not run Vitest, reproduce a real phone reload, inspect the Power Apps player, or independently verify byte-identical normal builds. No files were changed.

The unload test directly invokes a fake beforeunload handler; it does not prove that a phone fires that event or displays a prompt. The timeout test checks immediately and after sixty seconds, so it does not pin the exact ten-second boundary. The refusal tests cover selected address kinds, not a strict upper bound on distinct arbitrary scheme names.

Rulings: None.