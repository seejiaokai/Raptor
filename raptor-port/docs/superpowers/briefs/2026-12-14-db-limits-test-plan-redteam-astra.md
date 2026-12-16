# Astra’s red-team report — Database limits test, plan v1

**Verdict — revise before building.** The proposed test is worthwhile. I found 14 issues, including three that could compromise account isolation or privacy, and several that could produce misleading answers about whether Raptor’s features will work.

I reviewed the plan, all 39 tries, the named rulings, the platform research, the hosting trial and its publishing checks. I also checked the installed Microsoft library and Microsoft’s current documentation. I did not access either Microsoft account, run the trial or read the other reviewer’s work.

## Critical — resolve before any connection or publication

### 1. The publishing checks do not protect every destination

**§4 — D3364, D3366.** The existing checks establish the publishing account and environment. They do not establish the identity of the destination app, the database address used to generate its connections, or the connections used by an automated flow.

A copied configuration could therefore point at the existing hosting-trial app while carrying the correct test environment. Checking its displayed name would not protect that app. The second publishing tool can also retain several sign-ins and select a default environment. [Microsoft’s publishing commands](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/reference/cli) and [account management](https://learn.microsoft.com/en-us/power-platform/developer/cli/reference/auth) confirm these are separate settings.

**Fix:** Establish a private list of approved destinations. Bind the first publication to a new app, record its Microsoft-issued identity, and require that identity on every subsequent publication and share. Explicitly exclude the hosting-trial app. Verify the database address, solution, connection owners and actual destination independently. Apply the checks to setup, connection creation, sharing, role changes and removal as well as publication. Stop on any missing or unfamiliar answer.

### 2. Looking at the account name on screen is insufficient

**§§4–5 — D3364, D4027.** A sign-in prompt, reopened browser or switched account could put the agent in the wrong session. The harness currently checks its table names at startup and relies on the agent noticing a different name on screen. The installed library supplies an environment identity, but its documented answer does not include the environment’s display name.

**Fix:** Before enabling any test, automatically confirm the expected account, tenant, environment and practice app. Confirm the database’s own answer about the connected user and organisation too. Repeat after every interruption or sign-in change. Refuse a missing or inconsistent answer. For a two-person test, prove that the two sessions belong to different ordinary accounts before starting.

[Microsoft’s account information](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/retrieve-context) and [database identity check](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/whoamiresponse) provide separate evidence for this.

### 3. The existing privacy filter will miss private information

**§§1, 3, 4, 7.** I checked what the existing filter actually replaces. It knows five private values and the test administrator’s domain. It does not know the third user’s identity, either ordinary user’s name or mailbox, database user identities, connection identities, or all the addresses returned in errors.

E1 deliberately collects some of those values. Its whole replies could therefore survive the proposed filtering. The compiled practice app also needs checking because Microsoft serves its compiled files from a publicly accessible address. [Microsoft’s hosting warning](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/system-limits-configuration).

**Fix:** Keep raw replies, screenshots and account details private. Generate the public report from permitted fields only, using account letters, outcomes, timings and invented examples. Check every proposed public file and compiled file independently using deliberately planted test values. Do not copy generated connections or unreviewed source into the public project. Remove the actual test environment’s display name and account-specific figures from the plan before publication too.

## High — changes needed for a meaningful test

### 4. The plan exceeds the authorised table count

**§3 — D3402, D1749.** The approved exception allows two or three practice tables. The plan creates four by adding a results table.

Recording every call through the database also changes the workload being measured. A user denied permission to write results could appear to have failed the original test.

**Fix:** Keep the three practice tables. Record timings and outcomes privately outside the database, with the browser driver collecting them as each step finishes. Keep any records needed to test recovery within the three authorised tables.

### 5. Deleting the solution will leave the test behind

**§§3, 7.** The plan says deleting the unmanaged solution removes its contents. Microsoft explicitly says its tables, data and other components remain. An automated flow could continue running after the test is declared finished. [Microsoft’s deletion rules](https://learn.microsoft.com/en-us/power-apps/maker/data-platform/create-solution).

**Fix:** Record every practice component created. Stop the flows, remove practice access and connections, then remove the practice components in dependency order. Verify the original hosting app and its settings remain intact. Preserve the written evidence privately under D3373 while removing the signed-in browser profiles and disposable builds.

### 6. The third account may be licensed but unable to run the test

**§§2–5 — D4027.** Microsoft requires users to be added manually to a Trial environment. The plan provides licences but omits that step, sharing the practice app with both ordinary users and recording their effective database permissions.

Permissions also accumulate across roles. Adding a restrictive role while leaving a broader one assigned would invalidate P2 and W1. [Trial access requirements](https://learn.microsoft.com/en-us/power-platform/admin/control-user-access) and [how roles combine](https://learn.microsoft.com/en-us/power-platform/admin/assign-security-roles).

**Fix:** Add both ordinary users explicitly, share only the practice app, and verify their effective access before each permissions test. Remove conflicting grants before switching roles. Include a known permitted action and a known refused action after each change. Run every race between the two ordinary accounts.

### 7. The test environment has not yet been shown to match the workplace

**§§1, 3 — D1749, D3387.** The recorded December check establishes the Trial environment and licences. It does not establish that every required restriction is in force. The combined list still describes a managed Sandbox. The workplace’s exact basic role also remains unknown.

Microsoft documents that some connectors cannot be blocked through ordinary data policies. [Connector restrictions](https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification).

**Fix:** Before G1, record the actual environment type, management settings, browser restrictions, connector policy, role grants and auditing. Confirm the permitted four connectors work together and document any unavoidable differences. Label the broad practice role as an approximation. A result dependent on an unconfirmed workplace permission must remain conditional.

### 8. C1 and C3 require mechanisms the proposed build omits

**§§3, 6, 9.** The plan provides one automated Teams flow. C1 also proposes a flow that checks a save, and C3 proposes a flow that saves several records together. Neither exists in the build list.

The installed library’s ordinary update checks that a record exists, but does not require the version originally read. Microsoft’s all-or-nothing group also cannot use an earlier operation’s output within that group. A successful multi-record create cannot establish that an existing day and its new signatures can be updated together.

**Fix:** List and build each required practice flow separately, with its owner, permissions and connection checks. Test new records separately from changes to existing records. Deliberately refuse one part of each group and check every affected record from another session. Treat unsupported or preview-only routes as conditional experiments.

[Microsoft’s flow requirements](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/add-flows), [grouped-save restrictions](https://learn.microsoft.com/en-us/power-automate/dataverse/change-set) and [version checks](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/perform-conditional-operations-using-web-api).

### 9. A final database read can miss a lost edit

**§§5–6 — C1, C2, C4, K1, U2.** Starting two scripts together does not guarantee that their saves overlap. Both users could believe they succeeded, with only the later change surviving. The final database read alone cannot distinguish that from an orderly sequence.

**Fix:** Pause both ordinary users after their last read, release their saves together, and record what each believed happened. Reverse the order and repeat. For C4, distinguish a request never sent from a committed save whose reply was lost. Have the other user make a newer edit before Retry. For K1, test whether both can actually edit during any double claim. Retain the separate verdicts for prevention, detection and repair.

### 10. The first-sign-in evidence will be lost during setup

**§§2, 6 — D3455, D4034.** The setup signs the third user in before testing. Round 2 subsequently asks whether that person appears in the database’s user list before ever opening the environment. That evidence cannot be recreated with the same account.

**Fix:** Capture the user-list result before adding the third user to the environment, again after adding them but before sign-in, and again immediately after first sign-in. Move that observation forward from round 2.

Have the owner confirm separately that the primary mailbox address and sign-in name genuinely differ. An additional alias alone is insufficient. Compare the player’s response and the database’s own user record privately. Microsoft documents the sign-in name and an optional database user identity, without promising an email field. [Microsoft’s account information](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/retrieve-context).

### 11. The Teams test assumes permissions, licences and delivery capacity

**§§2–3, 6 — M1.** The recorded licence assignment does not establish Teams access for both intended recipients or permission to run the automated flow. An administrator-owned flow could also succeed with privileges unavailable to the intended owner.

The proposed burst of 150 messages needs a separate judgement. Microsoft lists a limit of 25 operations per five minutes per connection for Flow bot operations. [Teams connector limits](https://learn.microsoft.com/en-us/connectors/teams/) and [flow licensing](https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/when-flows-are-turned-off).

**Fix:** Check Teams access, the Workflows app, both connections and the flow owner’s entitlement on day one. Restrict recipients to the approved test accounts. Send only completed practice notices. Measure single-message delivery and burst delivery separately, including delays, missing messages, duplicates and actual iPhone receipt. Identify any administrator substitution in the result.

## Timing and instructions

### 12. The loading work could consume most of the available calendar

**§6 — V1.** The larger design requires 211,500 practice records. At one create per record, that is over five daily Power Apps Premium allowances. The proposed additional results write brings it to 423,000 operations, over ten such allowances, before verification or cleanup.

The allowance is not necessarily a hard daily stop. Microsoft separately applies short-term service limits. [Request allowances](https://learn.microsoft.com/en-us/power-platform/admin/api-request-limits-allocations).

The 13 listed estimates do add to **57 hours**, or **61 hours including setup**. From 15–30 December that averages about 3 hours 49 minutes every day, before independent reads, fixes and waiting for account setup.

**Fix:** Measure a small loading run immediately after G1, establish the available request and storage budget, then begin the large load early in separately identifiable groups. Capture the storage baseline before loading. Keep the timed tests clear of background loading. Reforecast from the measured rate.

**My assessment:** finishing before 31 December is possible, but the current plan does not establish that it will fit.

### 13. Expiry must leave unfinished tests open

**§§1, 7 — D3402, D4033, D1745.** The plan proposes cutting round 2 to whatever fits. The rulings permit dropping a test made unnecessary by round 1. Expiry alone does not establish that.

A standard Trial can receive one 30-day extension in its final seven days. A subscription-based Trial follows its subscription. The Microsoft 365 subscription may also expire independently. [Microsoft’s trial rules](https://learn.microsoft.com/en-us/power-platform/admin/trial-environments).

**Fix:** Confirm the exact expiry dates and extension eligibility now. Preserve the setup recipe and evidence before expiry. Give any unfinished try a separate **not tested** status and keep the job open. Apply round 1’s findings to affected designs immediately after its report. Resume outstanding tests after obtaining sufficient trial time.

### 14. Q1 assigns the riskiest work to the wrong builder

**§§2, 8 — D3402, D3941.** D3402’s named Opus builder was the agent’s earlier reading. The later Model B ruling assigns ordinary and medium work to Astra and retains Fable for high-risk work. The proposed account checks, publishing controls, permissions and automated connections are high-risk.

**Fix:** My recommendation for Q1 is:

- **Fable** builds the account protections, publication controls, permissions and automated connections.
- **Astra** builds the ordinary measurement page and test scripts, with the required rules attached.
- **Opus** runs the job, checks the evidence and writes the reports.
- Retain the independent readers, the separate security review and the additional fresh Astra read of medium-risk Astra work under D4003.

Q2 remains necessary. The existing permission to publish the hosting trial does not authorise driving signed-in accounts for this separate test. Its wording should explicitly cover the practice app, approved test administration, automated messages to test recipients and cleanup.

## Closing assessment

I would proceed with a revised plan once the account protections, three-table limit, permissions setup and missing test mechanisms are settled. The first practical milestone should demonstrate two independently signed-in ordinary users, one verified save, one verified refusal and one deliberately rejected wrong destination.

**Checks:** Independent document and code review, Microsoft documentation and workload arithmetic.  
**Walk:** Not performed. This was a pre-build plan review.  
**Changes:** None.  
**Rulings:** None this session.