Question A9

AI chats share your PC. The checks lock gives one chat exclusive use for full browser tests. On your PC, Ctrl-C freed it early. Another chat started while Playwright and about 20 browsers ran on for up to roughly 30 seconds.

Now the window shows it’s waiting for Playwright’s test port to go quiet. Playwright normally gives up trying to stop after about 33 seconds, well within 60.

Very rarely (unseen in your PC check), if Playwright’s still stuck after 60 seconds or Windows refuses to stop the check’s command within 2 seconds of Ctrl-C, the launcher says it’s stopped waiting and frees the PC. Another chat’s check or walk can overlap. Both slow down. Tests may time out. App data stays untouched. Interrupted runs never pass.

**A (recommended).** Accept the ninth very rare problem. Build nothing more.  
**B.** Make the lock remember ports so every chat waits until they’re quiet even after the launcher exits. This needs separate high-risk work, reviews and a PC check.