# His steps for the third test account — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

**Done by him on 24 Dec 26 (chat 580).** What step 11 was there to find: renaming the User principal name in Entra moved the email with it. Two different names are no longer needed (D4534), so steps 1, 10 and 11 may be left out another time. His private file still refuses the same address twice: there the mailbox line takes the first name, which is still an address of that mailbox. If the two must ever differ at Microsoft: the Exchange admin centre, Recipients, Mailboxes, the person, "Manage email address types", make the first name the primary (not tried).

By a fresh Opus from Microsoft's own pages. **He may do all fourteen steps now: his yes of 24 Dec 26 (D4522).** Not confirmed on Microsoft's pages, so step 11 checks it: that a rename in Entra leaves the mailbox address alone. Also not confirmed: the "Mail" tab's words, how long the mailbox takes, the "Email" label, Authenticator's iPhone buttons.

## Part A: his steps, the third test account

**About 20 minutes at your PC, plus a wait for the mailbox (often under an hour, but Microsoft allows a day). You need: your test admin sign-in, your iPhone with Microsoft Authenticator, and your password manager.**

1. **In your password manager, save three things first:** a new long password, a mailbox name and a different sign-in name. Both names must be new and end like your other test accounts. Made-up example: `zz-made-up-mail@example.onmicrosoft.com` and `zz-made-up-login@example.onmicrosoft.com`.
2. Close every private window, then open one. Go to `admin.cloud.microsoft` and sign in as the **test admin**. The admin centre opens. *Your work account shows? Close all private windows and start again.*
3. Choose **Users**, **Active users**, **Add a user** (in the simplified view, **Add user**). "Set up the basics" opens.
4. Type a display name. As username, type the **mailbox** name, with the same ending as your other accounts. Untick **Automatically create a password** and paste yours. Untick **Require this user to change their password**. Press **Next**. The licences show.
5. Pick the same location as your other accounts. Tick only **Power Apps Premium** and **Microsoft 365 Business Basic**. Press **Next**. *One is missing or none is free? Stop. Buy nothing.*
6. On "Optional settings", leave **Roles** alone: no admin role. Press **Next**. A summary shows.
7. Check the name and the two licences, then press **Finish adding**. A finished page shows. Press **Close**.
8. In **Active users**, open the new person and look at **Mail** (or a tab like it). Go on only when it no longer says the mailbox is being prepared. *Renaming earlier could give the mailbox the wrong name.*
9. In the same window go to `entra.microsoft.com`. Choose **Entra ID**, **Users**, then the new person. Their overview shows.
10. Press **Edit properties**. In **User principal name**, change only the part before the @ to your **sign-in** name. Leave the email box alone. Press **Save**. *Don't rename in the Microsoft 365 admin centre: that can change the mailbox address too.*
11. Reload the page. The User principal name should be new and the email still the old one. *Both changed? Change nothing more and tell the agent.*
12. Close **every** private window, so the admin is signed out. Open a new one and go to `mysignins.microsoft.com/security-info`. Sign in with the **new sign-in name**. *Not recognised? Wait ten minutes and try again.*
13. "Keep your account secure" (or a page like it) shows. Press **Next** until a square code shows. On the iPhone, in Authenticator: **+**, **Work or school account**, scan it. Approve the test and finish what the page asks. *No such page? Press **Add sign-in method**, then **Microsoft Authenticator**.*
14. "Security info" now lists Authenticator. If asked "Stay signed in?", choose **No**. Sign out and close every private window. **Stop here.**

**Then the member account, about 5 minutes:** do steps 12 to 14 once more, signed in as the **member**. *Authenticator already listed there? Then nothing is needed.*

**Tell the agent only "done", or what the screen says.** Never send a password, code, name, address or id.

**For your private file later**, all on the person's page in `entra.microsoft.com`:
- **Object ID:** on the overview.
- **Sign-in name:** "User principal name".
- **Mailbox address:** "Email", under **Properties**, contact info.

**Not yet:**
- Don't add this account to the test environment or to any group.
- Don't open Power Apps, the environment or any app as this account or as the member.
- Don't give it an admin role.
