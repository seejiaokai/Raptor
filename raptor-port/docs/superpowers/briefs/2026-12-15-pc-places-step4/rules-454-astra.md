GPT-6 (Astra)

replace: Builds, one unit test file and installs count as light jobs and never queue behind a walk unless a heavy check is already waiting for it (D4186).

with: Builds, one unit test file and installs count as light jobs and never queue behind a walk unless a heavy check is already waiting for it, in which case new light jobs wait or are refused until that check finishes (D4186).

This preserves D4186's general rule, gives the waiting heavy check priority and states both outcomes for new light jobs.