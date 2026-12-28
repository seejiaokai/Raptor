# Questions for the IT side, 28 Dec 26: one account for TALON, and adding new people

Filed as [IT-QUESTIONS]. His "ok we need to ask them this" (28 Dec 26, chat 612), after what he wants: "add the new user to have Microsoft permission to access the app automatically when the app admin adds a new member via the app only". He sends it; the answers are recorded in `OUTSTANDING.md` [IT-QUESTIONS]. It takes the place of questions 3, 4, 5 and 9 of `2026-11-10-it-questions-v4.md` (no record that those were sent); its question 3 there, two levels of rights, is ended by D4643. The ruling: D4644; tried for adding on 28 Dec 26.

## The message as it now stands (28 Dec 26, chat 634): it replaces the older one below

Cut to what IT has not answered, at his word ("some of them are answered already right? Could you make it simpler to understand and concise"). Left out as answered in Nov 26 ([IT-QUESTIONS]): who builds the tables and sets the roles, one group for access with the roles inside the app, who should own the jobs, that such an account has a person's licences. Question 4 (28 Dec, his ask) follows D4643; the change history, read and add only, is told with the role's details. To raise when the account and the group are made: the same connector rule for TALON's environment, a phone code on that account, a licence for each who signs in to it, the kind of group (plain security group, no automatic rule), and the unit changing the group by hand if 3b is refused. No record that the older one was sent.

```
Hi, five questions about TALON, our squadron app. Nothing needs to be built yet.

Our aim: when someone posts in, I add them in TALON and they get access automatically, so we don't have to ask IT each time.

1. My access
When TALON goes live, what role will I have there: Admin, or "Maker without full data access"? (Screenshots attached: I have Admin only in my own developer environment.)
If it's Maker, can I still open TALON's data directly to fix a wrong record?

2. An account for TALON
You advised a role-based account to run our automated jobs. Can TALON have its own, with the display name "TALON"? What role would it have: Admin, or "Maker without full data access"? Who can sign in to it: only IT, or me too?

3. What that account may do
Can it do these two things?
a) Send Teams notifications to our members. They would come from "TALON", and Microsoft allows a normal account 300 messages every 5 minutes, against 25 for its own bot.
b) Own the Microsoft group that gives people access to TALON, and add and remove people with an automatic Power Automate flow:
- I add a person in TALON, which saves it in Dataverse.
- That new record starts the flow by itself.
- The flow uses the "Microsoft Entra ID" connector to add the person to the group. When I remove someone in TALON, it takes them out.
On my own trial account, a flow I started by hand added and removed a person without admin rights, because the account owned the group. Is this flow and connector allowed in TALON's environment, or is there another way you prefer?

4. What people in that group get
What role does someone get when they are added to the group, and what is the highest you would allow?
We would like everyone in it to have the same full access to TALON's data (read, add, edit, delete), and to nothing else. TALON itself then controls who can do what. Can you set this once for the whole group?
The downside: a member could open the tables outside TALON and edit them there. Can you block that? If not, will your audit log show who changed what?

5. Licence
When someone posts in, do they get a Power Apps Premium licence automatically, or must we ask for it?

Thank you!
```

## The older message

```
QUESTIONS FOR THE IT SIDE: ONE ACCOUNT FOR TALON, AND ADDING NEW PEOPLE
28 December 2026

TALON is our squadron's app for the flying programme, leave and training. It will run in Power Apps, with its data in Dataverse. It is not there yet: nothing needs to be built now. We are asking early because approvals take time. The first two questions matter most, because our design depends on them.


WHAT WE WANT TO DO

When someone joins, a TALON admin adds that person's work email in TALON. That should be the only step. A small Power Automate job then puts the person in the one Microsoft security group that opens TALON. When someone leaves, the admin archives them in TALON, and the job takes them out of the group.

Without this, someone would have to change the group by hand each time, you or us.


QUESTIONS

1. May TALON have one Microsoft account of its own?
   It would belong to the app, not to a person, with the display name "TALON". It would own TALON's Power Automate jobs, send its Teams messages, and own the group in question 2.
   In November you advised that a role-based account, not one person, should own our jobs. Can this be that account, for TALON alone, and may it also send the Teams messages and own the group? If a role-based account cannot send Teams messages, what should we use for that?
   Why we ask: we want nothing to stop when somebody is posted out, and no message or change to show under one person's name.

2. May that account be the owner of the one security group that opens TALON, so that a job can add and remove its members?
   Owner of that one group only. We are not asking for any admin role. It would need to be a plain security group made in Microsoft 365: not mail-enabled, not one that can hold admin roles, and not filled by an automatic rule.
   We are thinking of the "Microsoft Entra ID" connector in Power Automate, with its actions "Add user to group" and "Remove Member From Group". Microsoft's page for it asks for wide administrator permissions (Group.ReadWrite.All, User.ReadWrite.All and Directory.ReadWrite.All). Microsoft also says that the owner of a group may change its members. We tried it on a test account on 28 December: an account with no admin role added a person through a job, and took the person out again. It owned only the group, and could make jobs in the environment (Environment Maker, Basic User). No approval was asked for on our test organisation; yours may differ.
   - We understand that your usual connector rule allows it. Will TALON's own environment get that rule? Would you have to approve the connector first?
   - If it is not possible, is there another way you would accept?
   - If there is none, may our unit manage the group by hand?
   Why we ask: people post in and out often. We do not want to send you a request each time, or forget to remove someone who has left.

3. Does that account come with a premium licence (Power Apps Premium or Power Automate Premium)?
   You told us a role-based account holds the same licences as a person. We would like to be sure that includes premium.
   Why we ask: its jobs read and write TALON's Dataverse tables, which we understand needs a premium licence. As we understand Microsoft's rules, if several people use one account, each needs a licence, or the job needs a Process licence. Would that apply here?

4. Does a person who is newly posted in already have a Power Apps Premium licence?
   We understand that everyone in the squadron has one now. If a new person does not get one automatically, could it come with the TALON group? As we understand it, Microsoft lets you give a licence to a whole group, so that people get it when they join and lose it when they leave.
   Why we ask: without the licence a new person cannot use TALON, even when they are in the group.

5. How do your sign-in checks, such as a phone code, work for an account that only runs jobs?
   Why we ask: Microsoft warns that the connector in question 2 will not work as expected where such checks are in force.


WHAT YOU HAVE ALREADY TOLD US (please correct us if this has changed)

- Power Automate jobs are allowed, and a job runs with the rights of the person who created it.
- A role-based account, not one person, should own the jobs. It is requested through our unit's IT contact, and holds the same licences as a person.
- One security group gives people access to the app.
- Who may do what is decided inside the app.


WHAT WE PLAN

- Everyone in the group gets the same role on TALON's own tables and nothing else. (A few master admins would also need direct access to the database; we will ask you for that separately.) TALON itself decides who may do what.
- Making someone an admin in TALON changes nothing at Microsoft.
```
