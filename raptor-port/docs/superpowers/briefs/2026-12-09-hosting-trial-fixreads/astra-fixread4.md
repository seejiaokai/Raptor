GPT-6 Astra — exported copy of commit c324a20d4.

1. High — Sign-out can reload before the document warning is raised.

Steps: Upload a document whose save remains pending. Sign out while other saves have finished. Let the document save fail or reach three seconds.

What goes wrong: Sign-out requests its owed reload before raising the warning. The unsaved document can disappear with a warning that is immediately swept away by navigation, rather than one the person can read.

Cause: Failure first removes the write from the count. Reaching zero immediately calls the sign-out listener, which reloads. Only afterwards does failure raise the warning.

Fix: Raise and retain the warning before releasing the write’s count, and show that warning after the automatic reload. Merely reversing the two calls still gives the person no guaranteed reading time.

Failing test: Record warning and reload calls while sign-out waits for a document, testing both timeout and rejection. Require the warning before reload. Both cases failed: reload came first. A further browser test should require the warning to remain available after reload.

2. Low — The test claiming to prove that a late completion cannot subtract twice never completes the earlier write.

Steps: Let the first upload time out, start a second upload, then call the completion function saved by the test.

What goes wrong: Starting the second upload replaces that function. The test completes the second write; the first remains pending throughout. Its claimed protection is therefore untested.

Cause: Both uploads share one variable for their completion function.

Fix: Keep separate completion functions. After the first upload times out and the second starts, complete the first and require the count to remain one; then complete the second and require zero. Repeat with a late rejection.

Failing test: In an in-memory copy, I removed the protection against subtracting twice. The existing test’s sequence still passed. The corrected sequence failed, returning zero where one was required. The actual production protection passed the corrected sequence.

Checked and found sound:

The document count releases on success, rejection, timeout and immediate warning. A late completion does not subtract another write, including across a replacement boot. Immediate warnings leave no document timer or count behind. Document-only completion wakes the owed reload once; an outstanding text-save failure still holds it. The wait is three seconds. An overtaken boot’s later rejection is observed without an extra protective catch in the test. Retry checks the document count before reloading.

What I could not check:

I ran read-only, in-memory checks against the supplied source, including the actual sign-out body with session and Tracker substitutes. I did not run the supplied test suite because this copy has no installed dependencies, or verify warning visibility in a browser or on an iPhone. No files changed.

Rulings: none this session.