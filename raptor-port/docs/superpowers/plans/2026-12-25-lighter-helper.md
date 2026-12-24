# The lighter helper: what a Claude helper carries at its start ([LIGHT-HELPER], chat 587, 25 Dec 26)

## His words

- 25 Dec 26, to chat 587, after its report recommended a lighter kind of helper, to be set up after the reset of 28 Dec,
  and asked "Should a lighter kind of helper be set up after Monday's reset?": *"fable what do u think of what we can
  leave out. anyway im going to reset my usage soon u can continue work"*.
- The agent's readings: a fresh Fable gives its own view of what can be left out; the work goes on now, not after
  Monday; it still goes live only on his "merge live".

## Measured (25 Dec 26; scripts and output in `D:/raptor-work/587/helper-start/`)

| Type, same small read-only task | First step, tokens | Rule files loaded |
|---|---|---|
| general-purpose, the usual one | 95,860 | all |
| a narrow type: Read, Write, Edit, Bash, Glob, Grep | 44,284 | all, the same |
| Explore | 52,481 | none, so ruled out |

- Of the 95,860: rules and memory index 35,106, skills list 9,181 (both the app's meter); names of tools not loaded
  about 23,000 and tool descriptions about 20,000 (both worked out from the differences between the three).
- 777 of 837 helpers of the last 3 days used only the shell, read, write, edit, search, stop, monitor and message tools.
- Estimated saving 12.5% to 14% of helpers' input cost, about 7% to 8% of helpers and chats together.
