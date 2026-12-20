<!-- A fresh Fable's opinion on his question of 20 Dec 26: the last admin posted out (chat 486), as handed back -->

**1. What was decided**
- 27 Sep (D306): a posting that would leave no admin able to sign in waits until another admin can, then finishes by itself. It is said before Post out is confirmed and on his account row.
- 19 Dec, his "C1 A" (D4247): from his posting date every screen that plans or counts people treats him as gone. Only his sign-in and his place on Quals stay.
- Nothing has ever been decided about what he may do while he waits.

**2. What the app does today** (all read in the code; nothing pressed in the running app)
- He can still sign in after the date. Checked.
- He is still a full admin, so he can do everything, including making another admin. Checked.
- The moment another admin of his own squadron can sign in, his posting runs and he is signed out. Checked.
- A master admin can make that admin for him. Checked.
- A master admin or a Plan holder from another squadron does not end the wait; only an admin of his own squadron does. Checked.
- Post out is only warned, never refused: "Kestrel is 149's last admin. The posting waits until 149 has another admin." The same line sits on his row in Admin → Users. Checked.
- Nobody gets a bell about the wait, only a passing message once per session. Checked.
- Edit Schedule's crew list and the signing boxes still offer him; the D4247 change is not built. Checked.

**3. What makes most sense**
- **Keep his sign-in (today):** nothing to build, but a man who has left holds full admin rights with no end, and can publish from overseas.
- **Refuse to save the posting:** simple, but it cannot cover the other admin being removed later, so the waiting case still happens.
- **Let him in only to appoint:** safe, but it is a new kind of limited sign-in that every screen and guard must respect, so many places for a fault.
- **Lock him out on the date: my recommendation, whenever a master admin other than him can sign in.** The posting runs in full and he is nowhere in the app, as he expected. A master admin gets a bell and makes the new admin. The wait stays only when he is the last admin in the whole app, and there he keeps full rights, because nobody else could run it.
- **Cost:** the squadron has no admin of its own, so no scheduler, until a master admin acts. It needs a new bell line, drawn first, and it is high-risk permissions work.
- **Rulings changed:** D306 and D4247's "sign-in stays", and it makes a posting an exception to "a squadron never loses its last own admin" (D2184's question 10, D2247).

**4. The signing boxes**
- No. While a posting waits, SKED CK, PLANNED BY, APPROVED BY and CUR CK should stop offering him from his posting date, a master admin included. A signature he already gave stays.
- D4247 is newer and should win. D2245's "a master admin always" was the agent's reading and would be narrowed to a master admin who is still here that day. That needs his yes.

**Not checked**
- Nothing was run or pressed in the app.
- How sign-in behaves after the database step.
- Whether a squadron left with no admin of its own, but with work on it, behaves well on every screen.
- The full row of D2184.
- Whether chat 486's crew-list build has changed any of this since.

Files read: `.claude/decisions-full/people-accounts.md`, `raptor-port/docs/superpowers/briefs/2026-12-19-undo-refresh-postings-answers.md`, and under `raptor-port/src`: `leavewar/sync.ts`, `state/accounts.ts`, `state/lastadmin.ts`, `state/units-model.ts`, `state/sign-more.ts`, `engine/publish.ts`, `engine/roster.ts`, `leavewar/ui/BidPicker.tsx`, `ui/UsersPanel.tsx`. `state/perms.ts` was only searched, not read through.
