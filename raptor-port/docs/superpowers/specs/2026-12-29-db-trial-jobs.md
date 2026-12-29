# The trial's practice jobs, as readable text

29 Dec 26, chat 657, for [DB-STEP]: the trial account they were tried on ends about 7 Jan 27, and the jobs with it. Made by a script from the very files that were brought in at Microsoft; those files stand beside this page in `2026-12-29-db-trial-jobs/`, whole. They hold made-up data's names only: no address, account or id of his or of his work.

**How to read it:** a job is a list of steps, done from top to bottom. In bold, the step's own name; after it, Microsoft's name for the kind of step, with the product in brackets; then what is filled in, as Microsoft writes it. A step inside another is set in. Each runs once the one above it went well, unless it says otherwise.

**These are practice jobs.** They work on the three practice tables (`talon_day`, `talon_event`, `talon_item`), not on TALON's own. The real ones are written at the database step, by the IT guide (`2026-12-26-it-guide.md`, sections 3, 5 and 6) and what the try showed (`2026-12-26-database-findings.md`).

## Letting people in and out

One save on the practice page starts it: it makes true what the row says, a member, an admin or out, in the group and in the two roles, and writes what it did or where it stopped. **Not yet tried at Microsoft when this was written**; his try's result goes into the report.
The file: `2026-12-29-db-trial-jobs/access.json`.

**What starts it:** When somebody is added or changed: When a row is added, modified or deleted (Microsoft Dataverse). subscriptionRequest/message = `4`; subscriptionRequest/entityname = `talon_item`; subscriptionRequest/scope = `4`; subscriptionRequest/filteringattributes = `talon_contents`; subscriptionRequest/filterexpression = `talon_kind eq 'access person'`. One run at a time.

**Its steps:**

- **Start what it did**: Initialize variable. Did (string) = ``
- **Start which step**: Initialize variable. Step (string) = `reading the row`
- **Start why not**: Initialize variable. Why (string) = ``
- **Start how it went**: Initialize variable. How (string) = `done`
- **Do it**: Scope.
  - **Now Read the row again**: Set variable. Step: `reading the row`
  - **Read the row again**: Get a row by ID (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; $select = `talon_contents,talon_title,modifiedon`
  - **What the row says**: Compose. `@json(outputs('Read_the_row_again')?['body/talon_contents'])`
  - **Is it done already**: Condition. if `{"and": [{"equals": ["@startsWith(outputs('Read_the_row_again')?['body/talon_title'],concat('access done ',string(outputs('What_the_row_says')?['at']),' '))", true]}]}`
    - If yes:
      - **It is done**: Set variable. How: `already`
    - If no:
      - **Now Find the group kept**: Set variable. Step: `finding which group`
      - **Find the group kept**: Get a row by ID (Microsoft Dataverse). entityName = `talon_items`; recordId = `52617074-6f72-4079-d893-616363657373`; $select = `talon_contents`
      - **The group**: Compose. `@json(outputs('Find_the_group_kept')?['body/talon_contents'])?['group']`
      - **Now Find the account**: Set variable. Step: `finding the account by its work email`
      - **Find the account**: Get user (Microsoft Entra ID). id = `@outputs('What_the_row_says')?['email']`
      - **Now Find him in the database**: Set variable. Step: `finding the person in the database`
      - **Find him in the database**: List rows (Microsoft Dataverse). entityName = `systemusers`; $select = `systemuserid,_businessunitid_value`; $filter = `azureactivedirectoryobjectid eq @{outputs('Find_the_account')?['body/id']}`; $top = `1`
      - **Does the database know him**: Condition. if `{"and": [{"greater": ["@length(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))", 0]}]}`
        - If yes:
          - **Now Find the two roles**: Set variable. Step: `finding the two roles`
          - **Find the two roles**: List rows (Microsoft Dataverse). entityName = `roles`; $select = `roleid,name`; $filter = `(name eq 'Talon member' or name eq 'Talon admin') and _businessunitid_value eq @{first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['_businessunitid_value']}`
          - **Now Which does he have**: Set variable. Step: `looking which roles the person has`
          - **Which does he have**: List rows (Microsoft Dataverse). entityName = `roles`; fetchXml = `<fetch><entity name="role"><attribute name="roleid"/><attribute name="name"/><filter type="or"><condition attribute="name" operator="eq" value="Talon member"/><condition attribute="name" operator="eq" value="Talon admin"/></filter><link-entity name="systemuserroles" from="roleid" to="roleid" intersect="true"><filter><condition attribute="systemuserid" operator="eq" value="@{first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['systemuserid']}"/></filter></link-entity></entity></fetch>`
      - **Member role**: Filter array. `{"from": "@coalesce(outputs('Find_the_two_roles')?['body/value'],createArray())", "where": "@equals(item()?['name'],'Talon member')"}`
      - **Member role he has**: Filter array. `{"from": "@coalesce(outputs('Which_does_he_have')?['body/value'],createArray())", "where": "@equals(item()?['name'],'Talon member')"}`
      - **Admin role**: Filter array. `{"from": "@coalesce(outputs('Find_the_two_roles')?['body/value'],createArray())", "where": "@equals(item()?['name'],'Talon admin')"}`
      - **Admin role he has**: Filter array. `{"from": "@coalesce(outputs('Which_does_he_have')?['body/value'],createArray())", "where": "@equals(item()?['name'],'Talon admin')"}`
      - **Should he lose member**: Condition. if `{"and": [{"not": {"equals": ["@outputs('What_the_row_says')?['should']", "member"]}}, {"greater": ["@length(body('Member_role_he_has'))", 0]}]}`
        - If yes:
          - **Now Take away member**: Set variable. Step: `taking away the role Talon member`
          - **Take away member**: Unrelate rows (Microsoft Dataverse). entityName = `systemusers`; recordId = `@first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['systemuserid']`; associationEntityRelationship = `systemuserroles_association`; $id = `@{first(split(first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['@odata.id'],'systemusers('))}roles(@{first(body('Member_role_he_has'))?['roleid']})`
          - **Took away member**: Append to string variable. Did: `role Talon member taken away; `
      - **Should he lose admin**: Condition. if `{"and": [{"not": {"equals": ["@outputs('What_the_row_says')?['should']", "admin"]}}, {"greater": ["@length(body('Admin_role_he_has'))", 0]}]}`
        - If yes:
          - **Now Take away admin**: Set variable. Step: `taking away the role Talon admin`
          - **Take away admin**: Unrelate rows (Microsoft Dataverse). entityName = `systemusers`; recordId = `@first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['systemuserid']`; associationEntityRelationship = `systemuserroles_association`; $id = `@{first(split(first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['@odata.id'],'systemusers('))}roles(@{first(body('Admin_role_he_has'))?['roleid']})`
          - **Took away admin**: Append to string variable. Did: `role Talon admin taken away; `
      - **Now Is he in the group**: Set variable. Step: `looking whether the person is in the group`
      - **Is he in the group**: Check group membership (V2) (Microsoft Entra ID). id = `@outputs('Find_the_account')?['body/id']`; body/groupIds = `["@outputs('The_group')"]`
      - **Should he come in**: Condition. if `{"and": [{"not": {"equals": ["@outputs('What_the_row_says')?['should']", "none"]}}, {"equals": ["@length(coalesce(outputs('Is_he_in_the_group')?['body/value'],createArray()))", 0]}]}`
        - If yes:
          - **Now Put him in the group**: Set variable. Step: `putting the person in the group`
          - **Put him in the group**: Add user to group (Microsoft Entra ID). id = `@outputs('The_group')`; body/@odata.id = `@outputs('Find_the_account')?['body/id']`
          - **Put him in**: Append to string variable. Did: `put in the group; `
      - **Should he go out**: Condition. if `{"and": [{"equals": ["@outputs('What_the_row_says')?['should']", "none"]}, {"greater": ["@length(coalesce(outputs('Is_he_in_the_group')?['body/value'],createArray()))", 0]}]}`
        - If yes:
          - **Now Take him out of the group**: Set variable. Step: `taking the person out of the group`
          - **Take him out of the group**: Remove Member From Group (Microsoft Entra ID). groupId = `@outputs('The_group')`; memberId = `@outputs('Find_the_account')?['body/id']`
          - **Took him out**: Append to string variable. Did: `taken out of the group; `
      - **Should he get member**: Condition. if `{"and": [{"equals": ["@outputs('What_the_row_says')?['should']", "member"]}, {"greater": ["@length(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))", 0]}, {"equals": ["@length(body('Member_role_he_has'))", 0]}]}`
        - If yes:
          - **Is there a role member**: Condition. if `{"and": [{"greater": ["@length(body('Member_role'))", 0]}]}`
            - If yes:
              - **Now Give member**: Set variable. Step: `giving the role Talon member`
              - **Give member**: Relate rows (Microsoft Dataverse). entityName = `systemusers`; recordId = `@first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['systemuserid']`; associationEntityRelationship = `systemuserroles_association`; item/@odata.id = `@{first(split(first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['@odata.id'],'systemusers('))}roles(@{first(body('Member_role'))?['roleid']})`
              - **Gave member**: Append to string variable. Did: `role Talon member given; `
            - If no:
              - **No role member**: Set variable. Step: `giving the role Talon member`
              - **No role member why**: Set variable. Why: `there is no role of that name`
              - **No role member so**: Set variable. How: `failed`
      - **Should he get admin**: Condition. if `{"and": [{"equals": ["@outputs('What_the_row_says')?['should']", "admin"]}, {"greater": ["@length(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))", 0]}, {"equals": ["@length(body('Admin_role_he_has'))", 0]}]}`
        - If yes:
          - **Is there a role admin**: Condition. if `{"and": [{"greater": ["@length(body('Admin_role'))", 0]}]}`
            - If yes:
              - **Now Give admin**: Set variable. Step: `giving the role Talon admin`
              - **Give admin**: Relate rows (Microsoft Dataverse). entityName = `systemusers`; recordId = `@first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['systemuserid']`; associationEntityRelationship = `systemuserroles_association`; item/@odata.id = `@{first(split(first(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))?['@odata.id'],'systemusers('))}roles(@{first(body('Admin_role'))?['roleid']})`
              - **Gave admin**: Append to string variable. Did: `role Talon admin given; `
            - If no:
              - **No role admin**: Set variable. Step: `giving the role Talon admin`
              - **No role admin why**: Set variable. Why: `there is no role of that name`
              - **No role admin so**: Set variable. How: `failed`
      - **Is he new**: Condition. if `{"and": [{"not": {"equals": ["@outputs('What_the_row_says')?['should']", "none"]}}, {"equals": ["@length(coalesce(outputs('Find_him_in_the_database')?['body/value'],createArray()))", 0]}]}`
        - If yes:
          - **He is new**: Set variable. How: `half`
          - **He is new so**: Append to string variable. Did: `no role yet: the database does not know this person before the first visit; `
- **Was there anything to say**: Condition. if `{"and": [{"not": {"equals": ["@variables('How')", "already"]}}]}`
  - If yes:
    - **Write what it did**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `access @{variables('How')} @{coalesce(outputs('What_the_row_says')?['at'],0)} @{coalesce(if(equals(outputs('Read_the_row_again')?['body/talon_title'],'access waiting'),outputs('Read_the_row_again')?['body/modifiedon'],triggerOutputs()?['body/modifiedon']),'-')} @{utcNow()}: @{if(equals(variables('How'),'failed'),concat(variables('Step'),' | ',variables('Why'),' | ',variables('Did')),if(equals(variables('Did'),''),'nothing was needed',variables('Did')))}`
- **What Microsoft said**: Compose. Runs after "Do it" (Failed, TimedOut). `@string(coalesce(if(equals(variables('Step'),'finding which group'),outputs('Find_the_group_kept')?['body'],null),if(equals(variables('Step'),'finding the account by its work email'),outputs('Find_the_account')?['body'],null),if(equals(variables('Step'),'finding the person in the database'),outputs('Find_him_in_the_database')?['body'],null),if(equals(variables('Step'),'finding the two roles'),outputs('Find_the_two_roles')?['body'],null),if(equals(variables('Step'),'looking which roles the person has'),outputs('Which_does_he_have')?['body'],null),if(equals(variables('Step'),'taking away the role Talon member'),outputs('Take_away_member')?['body'],null),if(equals(variables('Step'),'taking away the role Talon admin'),outputs('Take_away_admin')?['body'],null),if(equals(variables('Step'),'looking whether the person is in the group'),outputs('Is_he_in_the_group')?['body'],null),if(equals(variables('Step'),'putting the person in the group'),outputs('Put_him_in_the_group')?['body'],null),if(equals(variables('Step'),'taking the person out of the group'),outputs('Take_him_out_of_the_group')?['body'],null),if(equals(variables('Step'),'giving the role Talon member'),outputs('Give_member')?['body'],null),if(equals(variables('Step'),'giving the role Talon admin'),outputs('Give_admin')?['body'],null),if(equals(variables('Step'),'reading the row'),outputs('Read_the_row_again')?['body'],null),''))`
- **What counts of it**: Compose. `@if(contains(outputs('What_Microsoft_said'),'is missing prv'),concat('is missing prv',first(split(last(split(outputs('What_Microsoft_said'),'is missing prv')),' ')),' privilege'),if(contains(outputs('What_Microsoft_said'),'"message":"'),first(split(last(split(outputs('What_Microsoft_said'),'"message":"')),'"')),outputs('What_Microsoft_said')))`
- **Without ids**: Filter array. `{"from": "@split(outputs('What_counts_of_it'),' ')", "where": "@and(less(length(item()),32),not(contains(item(),'@')),not(contains(item(),'http')))"}`
- **Write why it stopped**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `access failed @{coalesce(outputs('What_the_row_says')?['at'],0)} @{coalesce(if(equals(outputs('Read_the_row_again')?['body/talon_title'],'access waiting'),outputs('Read_the_row_again')?['body/modifiedon'],triggerOutputs()?['body/modifiedon']),'-')} @{utcNow()}: @{variables('Step')} | @{substring(join(body('Without_ids'),' '),0,min(100,length(join(body('Without_ids'),' '))))} | @{variables('Did')}`

## Postings on their date

Tried 26 Dec 26: with nobody signed in it posted out the person due and one overdue, and left tomorrow's alone.
The file: `2026-12-29-db-trial-jobs/postings.json`.

**What starts it:** Every 5 minutes: Recurrence. `{"frequency": "Minute", "interval": 5, "timeZone": "Singapore Standard Time"}`. One run at a time.

**Its steps:**

- **Start counting**: Initialize variable. Done (integer) = `0`
- **Date in Singapore**: Compose. `@convertFromUtc(utcNow(), 'Singapore Standard Time', 'yyyy-MM-dd')`
- **Find the postings due**: List rows (Microsoft Dataverse). entityName = `talon_days`; $select = `talon_dayid,talon_name,talon_title,talon_date,talon_contents`; $filter = `talon_date le @{outputs('Date_in_Singapore')} and startswith(talon_title,'posting waiting')`; $orderby = `talon_date asc`; $top = `100`
- **Each posting one at a time**: Apply to each. Concurrency 1. each of `@outputs('Find_the_postings_due')?['body/value']`
  - **What the posting says**: Compose. `@json(items('Each_posting_one_at_a_time')?['talon_contents'])`
  - **Empty his first seat**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@outputs('What_the_posting_says')?['seats']?[0]?['id']`; item/talon_name = `empty`; item/talon_title = `@outputs('What_the_posting_says')?['seats']?[0]?['words']`
  - **Empty his second seat**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@outputs('What_the_posting_says')?['seats']?[1]?['id']`; item/talon_name = `empty`; item/talon_title = `@outputs('What_the_posting_says')?['seats']?[1]?['words']`
  - **Empty his third seat**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@outputs('What_the_posting_says')?['seats']?[2]?['id']`; item/talon_name = `empty`; item/talon_title = `@outputs('What_the_posting_says')?['seats']?[2]?['words']`
  - **Set him posted out**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@outputs('What_the_posting_says')?['man']`; item/talon_title = `@{outputs('What_the_posting_says')?['name']}: posted out`; item/talon_contents = `the job`
  - **Turn his sign in off**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@outputs('What_the_posting_says')?['signIn']`; item/talon_title = `@{outputs('What_the_posting_says')?['name']}: sign-in off`
  - **Write his bell line**: Upsert a row (Microsoft Dataverse). entityName = `talon_events`; recordId = `@outputs('What_the_posting_says')?['bell']`; item/talon_name = `@items('Each_posting_one_at_a_time')?['talon_name']`; item/talon_title = `later bell: @{outputs('What_the_posting_says')?['name']} is posted out. His coming seats are empty.`; item/talon_kind = `later bell`; item/talon_contents = `the job`
  - **Mark the posting done**: Update a row (Microsoft Dataverse). entityName = `talon_days`; recordId = `@items('Each_posting_one_at_a_time')?['talon_dayid']`; item/talon_title = `posting done: @{outputs('What_the_posting_says')?['name']}`
  - **Count it**: Increment variable. Done: `1`
- **Write down this run**: Add a new row (Microsoft Dataverse). Runs after "Each posting one at a time" (Succeeded, Failed, Skipped, TimedOut). entityName = `talon_events`; item/talon_name = `@outputs('Date_in_Singapore')`; item/talon_title = `later run on @{outputs('Date_in_Singapore')}`; item/talon_kind = `later run`; item/talon_contents = `{"due":@{if(equals(actions('Find_the_postings_due')?['status'],'Succeeded'),length(coalesce(outputs('Find_the_postings_due')?['body/value'],json('[]'))),-1)},"did":@{variables('Done')}}`

## Teams messages, the first form

Tried 27 Dec 26, four ways: by Microsoft's robot or by an ordinary account, to one person or to a group chat. The group chat was dropped (D4603).
The file: `2026-12-29-db-trial-jobs/teams-first.json`.

**What starts it:** When a message is added: When a row is added, modified or deleted (Microsoft Dataverse). subscriptionRequest/message = `1`; subscriptionRequest/entityname = `talon_item`; subscriptionRequest/scope = `4`; subscriptionRequest/filterexpression = `talon_kind eq 'teams message'`

**Its steps:**

- **What to send**: Compose. `@json(triggerOutputs()?['body/talon_contents'])`
- **Send it its own way**: Switch. by `@outputs('What_to_send')?['way']`
  - When `one robot`:
    - **Whose name for the robot**: Get a row by ID (Microsoft Dataverse). entityName = `systemusers`; recordId = `@outputs('What_to_send')?['person']`; $select = `domainname`
    - **Robot to one person**: Post message in a chat or channel (Microsoft Teams). poster = `Flow bot`; location = `Chat with Flow bot`; body/recipient = `@{outputs('Whose_name_for_the_robot')?['body/domainname']};`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `one account`:
    - **Whose name for the account**: Get a row by ID (Microsoft Dataverse). entityName = `systemusers`; recordId = `@outputs('What_to_send')?['person']`; $select = `domainname`
    - **Create a chat**: Create a chat (Microsoft Teams). item/members = `@outputs('Whose_name_for_the_account')?['body/domainname']`
    - **Account to one person**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('Create_a_chat')?['body/id']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `group robot`:
    - **Robot to the group**: Post message in a chat or channel (Microsoft Teams). poster = `Flow bot`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `group account`:
    - **Account to the group**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
- **Write that it is sent**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `teams sent at @{utcNow()}`
- **Write why it is not**: Update a row (Microsoft Dataverse). Runs after "Send it its own way" (Failed, TimedOut). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `teams not sent`; item/talon_contents = `@string(setProperty(outputs('What_to_send'),'why',coalesce(outputs('Robot_to_one_person')?['body'],outputs('Account_to_one_person')?['body'],outputs('Robot_to_the_group')?['body'],outputs('Account_to_the_group')?['body'],outputs('Create_a_chat')?['body'],outputs('Whose_name_for_the_robot')?['body'],outputs('Whose_name_for_the_account')?['body'],'')))`

## Teams messages with each chat kept

Tried 27 Dec 26: the chat is opened once and its address kept.
The file: `2026-12-29-db-trial-jobs/teams-kept-chats.json`.

**What starts it:** When a message is added: When a row is added, modified or deleted (Microsoft Dataverse). subscriptionRequest/message = `1`; subscriptionRequest/entityname = `talon_item`; subscriptionRequest/scope = `4`; subscriptionRequest/filterexpression = `talon_kind eq 'teams message'`

**Its steps:**

- **What to send**: Compose. `@json(triggerOutputs()?['body/talon_contents'])`
- **Send it its own way**: Switch. by `@outputs('What_to_send')?['way']`
  - When `one robot`:
    - **Whose name for the robot**: Get a row by ID (Microsoft Dataverse). entityName = `systemusers`; recordId = `@outputs('What_to_send')?['person']`; $select = `domainname`
    - **Robot to one person**: Post message in a chat or channel (Microsoft Teams). poster = `Flow bot`; location = `Chat with Flow bot`; body/recipient = `@{outputs('Whose_name_for_the_robot')?['body/domainname']};`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `one account`:
    - **Whose name for the account**: Get a row by ID (Microsoft Dataverse). entityName = `systemusers`; recordId = `@outputs('What_to_send')?['person']`; $select = `domainname`
    - **Create a chat**: Create a chat (Microsoft Teams). item/members = `@outputs('Whose_name_for_the_account')?['body/domainname']`
    - **Account to one person**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('Create_a_chat')?['body/id']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `open account`:
    - **Who is it**: List rows (Microsoft Dataverse). entityName = `systemusers`; $select = `systemuserid,domainname`; $filter = `@outputs('What_to_send')?['find']`
    - **Open the chat**: Create a chat (Microsoft Teams). item/members = `@coalesce(first(outputs('Who_is_it')?['body/value'])?['domainname'],'nobody with this id')`
    - **Keep its id**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_contents = `@string(setProperty(setProperty(outputs('What_to_send'),'chat',outputs('Open_the_chat')?['body/id']),'person',first(outputs('Who_is_it')?['body/value'])?['systemuserid']))`
  - When `kept account`:
    - **Account to a kept chat**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `group robot`:
    - **Robot to the group**: Post message in a chat or channel (Microsoft Teams). poster = `Flow bot`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `group account`:
    - **Account to the group**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
- **Write that it is sent**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `teams sent at @{utcNow()}`
- **Write why it is not**: Update a row (Microsoft Dataverse). Runs after "Send it its own way" (Failed, TimedOut). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `teams not sent`; item/talon_contents = `@string(setProperty(outputs('What_to_send'),'why',coalesce(outputs('Robot_to_one_person')?['body'],outputs('Account_to_one_person')?['body'],outputs('Robot_to_the_group')?['body'],outputs('Account_to_the_group')?['body'],outputs('Account_to_a_kept_chat')?['body'],outputs('Create_a_chat')?['body'],outputs('Whose_name_for_the_robot')?['body'],outputs('Whose_name_for_the_account')?['body'],outputs('Keep_its_id')?['body'],outputs('Open_the_chat')?['body'],outputs('Who_is_it')?['body'],'')))`

## Teams messages at a steady pace

Tried 27 Dec 26: as the one before, and each message waits its turn, 1.2 seconds after the last. Nearest to what the real job is to be (D4603).
The file: `2026-12-29-db-trial-jobs/teams-steady.json`.

**What starts it:** When a message is added: When a row is added, modified or deleted (Microsoft Dataverse). subscriptionRequest/message = `1`; subscriptionRequest/entityname = `talon_item`; subscriptionRequest/scope = `4`; subscriptionRequest/filterexpression = `talon_kind eq 'teams message'`

**Its steps:**

- **What to send**: Compose. `@json(triggerOutputs()?['body/talon_contents'])`
- **Send it its own way**: Switch. by `@outputs('What_to_send')?['way']`
  - When `one robot`:
    - **Whose name for the robot**: Get a row by ID (Microsoft Dataverse). entityName = `systemusers`; recordId = `@outputs('What_to_send')?['person']`; $select = `domainname`
    - **Robot to one person**: Post message in a chat or channel (Microsoft Teams). poster = `Flow bot`; location = `Chat with Flow bot`; body/recipient = `@{outputs('Whose_name_for_the_robot')?['body/domainname']};`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `one account`:
    - **Whose name for the account**: Get a row by ID (Microsoft Dataverse). entityName = `systemusers`; recordId = `@outputs('What_to_send')?['person']`; $select = `domainname`
    - **Create a chat**: Create a chat (Microsoft Teams). item/members = `@outputs('Whose_name_for_the_account')?['body/domainname']`
    - **Account to one person**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('Create_a_chat')?['body/id']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `open account`:
    - **Who is it**: List rows (Microsoft Dataverse). entityName = `systemusers`; $select = `systemuserid,domainname`; $filter = `@outputs('What_to_send')?['find']`
    - **Open the chat**: Create a chat (Microsoft Teams). item/members = `@coalesce(first(outputs('Who_is_it')?['body/value'])?['domainname'],'nobody with this id')`
    - **Keep its id**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_contents = `@string(setProperty(setProperty(outputs('What_to_send'),'chat',outputs('Open_the_chat')?['body/id']),'person',first(outputs('Who_is_it')?['body/value'])?['systemuserid']))`
  - When `kept account`:
    - **Account to a kept chat**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `steady account`:
    - **Until its time**: Delay. `{"until": {"timestamp": "@outputs('What_to_send')?['notBefore']"}}`
    - **Account at its time**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `group robot`:
    - **Robot to the group**: Post message in a chat or channel (Microsoft Teams). poster = `Flow bot`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
  - When `group account`:
    - **Account to the group**: Post message in a chat or channel (Microsoft Teams). poster = `User`; location = `Group chat`; body/recipient = `@outputs('What_to_send')?['chat']`; body/messageBody = `@outputs('What_to_send')?['text']`
- **Write that it is sent**: Update a row (Microsoft Dataverse). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `teams sent at @{utcNow()}`
- **Write why it is not**: Update a row (Microsoft Dataverse). Runs after "Send it its own way" (Failed, TimedOut). entityName = `talon_items`; recordId = `@triggerOutputs()?['body/talon_itemid']`; item/talon_title = `teams not sent`; item/talon_contents = `@string(setProperty(outputs('What_to_send'),'why',coalesce(outputs('Robot_to_one_person')?['body'],outputs('Account_to_one_person')?['body'],outputs('Robot_to_the_group')?['body'],outputs('Account_to_the_group')?['body'],outputs('Account_to_a_kept_chat')?['body'],outputs('Account_at_its_time')?['body'],outputs('Create_a_chat')?['body'],outputs('Whose_name_for_the_robot')?['body'],outputs('Whose_name_for_the_account')?['body'],outputs('Keep_its_id')?['body'],outputs('Open_the_chat')?['body'],outputs('Who_is_it')?['body'],'')))`

## The two practice roles

The file: `2026-12-29-db-trial-jobs/roles.xml`. Rights on the three practice tables, for the whole organisation. **Not yet tried when this was written.**

- **Talon member**: `prvAppendTotalon_day`, `prvAppendTotalon_event`, `prvAppendtalon_day`, `prvAppendtalon_event`, `prvCreatetalon_day`, `prvCreatetalon_event`, `prvReadtalon_day`, `prvReadtalon_event`, `prvReadtalon_item`, `prvWritetalon_day`, `prvWritetalon_event`
- **Talon admin**: `prvAppendTotalon_day`, `prvAppendTotalon_event`, `prvAppendTotalon_item`, `prvAppendtalon_day`, `prvAppendtalon_event`, `prvAppendtalon_item`, `prvCreatetalon_day`, `prvCreatetalon_event`, `prvCreatetalon_item`, `prvReadtalon_day`, `prvReadtalon_event`, `prvReadtalon_item`, `prvWritetalon_day`, `prvWritetalon_event`, `prvWritetalon_item`
