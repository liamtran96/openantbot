# The shape of a team

Research for step 14 of [`../../plan/README.md`](../../plan/README.md). The
port goes to `bot-core` (who may change whom, the set-up request, the Chief
of each scope) and `bot-engine` (the Chief tools). This file covers these
rows of [`../reference-features.md`](../reference-features.md):

- the supervisor role, a limit on delegations at the same time, and a
  reviewer stage (`2026-08-31-07-delegation-task-board.md`)
- team set-up by the Chief with one review card, and a bot that proposes
  the deletion of a bot (`team-setup.md`)
- the authority of a Chief over more departments (`team-access.md`)
- full access for the Chief (`full-access.md`)
- a bot says where another bot lives (`own-home.md`)
- pages in a room are view-only (`room-pages.md`)
- which computer a room uses (`group-local-vm.md`).

The reference project was read at commit `96ff84455` (HEAD of the local
clone, so the files were read directly). Five subagents read one group of
files each. The lead checked the key claims against the code (section 2.3).
The changes from `96ff84455` to `238f2c67e` (2026-11-29, the version commit
of v0.1.187, and later the same day its tag, changed after v0.1.187) were read for the update to v0.1.187. They
are in "Changes up to `238f2c67e` (v0.1.187)", and the older sections are
corrected where a fact changed. The changes from `238f2c67e` to `fa1a92378`
(2026-11-30, upstream main) are in "Changes up to `fa1a92378` (after
v0.1.187)". A fact that they changed has the mark "(changed after
v0.1.187)". The changes from `fa1a92378` to `54a74441f` (2026-12-01, the
tag v0.1.190) are in "Changes up to `54a74441f` (v0.1.190)". A fact that
they changed has the mark "(changed in v0.1.190)". The changes from
`54a74441f` to `b73c43d5e` (2026-12-02, the merge of the release branch
v0.1.192) are in "Changes up to `b73c43d5e` (v0.1.192)". A fact that they
changed has the mark "(changed in v0.1.192)".

Batch 23 (2026-12-07) read no new range. It applied the notes of batches
20, 21 and 22 for this file, each checked at `68e42e6e61`. Its facts are in
"Changes up to `68e42e6e61` (v0.1.198), batch 23". A line that it corrected
in an older section has the mark "(corrected in batch 23)".

Updated on 2026-12-12 to commit `3597bf62b6` (the release v0.1.201,
2026-12-10). The section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" finds no change of a team rule in the range
`551b3a887f..3597bf62b6`. One commit of another group (`fc917b752e`)
changes when the level of a Chief comes down from work that an outside
event started. A line that this update corrected in an older section has
a pointer to that section.

Updated on 2026-12-09 to commit `551b3a887f` (upstream main, 2026-12-08,
after v0.1.199). The section "Changes up to `551b3a887f` (v0.1.199 and
after)" finds no change of a team rule in the range
`741b0e8684..551b3a887f`, and maps the lines that moved.

Updated on 2026-12-08 to commit `741b0e8684` (upstream main, 2026-12-07,
after v0.1.198). The section "Changes up to `741b0e8684` (after
v0.1.198)" reads only the commit `900da38195` of the range
`68e42e6e61..741b0e8684`, with lines at `741b0e8684`.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. The section
"Changes up to `68e42e6e61` (v0.1.198)" reads only the commits of the range
`2bd09a761d..68e42e6e61` that worktree `update-link-apps-198` owns, with
lines at `68e42e6e61`.

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. The section
"Changes up to `2bd09a761d` (v0.1.197)" reads only the commits of the range
`26a102f16..2bd09a761d` that worktree `update-link-server-197` owns, with
lines at `2bd09a761d`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The changes
from `eb9059671` to `26a102f16` are in "Changes up to `26a102f16`
(v0.1.195)". Each line in that section is at `26a102f16`. A fact that
they changed has the mark "(changed in v0.1.194)" or "(changed in
v0.1.195)".

## 1. In short

The special terms, one time each:

- **Chief of Staff (the Chief):** a bot with the flag `chiefOfStaff`. It
  leads the rooms of its department, gets incident reports and answers for
  the person (`server/chief-level.ts:13-16`).
- **Chief level (Chief powers):** the right to create, change and delete
  bots and rooms, to retry a teammate's thread, and to pass its approval
  level down. The Chief has it. The person's default helper bot has it too,
  on a Team Cloud only when its person is an Owner or an Admin
  (`server/chief-level.ts:17-25`).
- **Department:** a name in the `section` field of a bot or a room. The
  list of names and their shared text is in `section-contexts.json`
  (`server/section-context.ts:12-26`, `:13-29` at `238f2c67e`). General is
  the empty name `""`. The code also calls a department a "section" and a
  "team". The order of the list is the order of the departments in the
  sidebar of each client (changed in v0.1.186). The file now also holds the
  people of each department, the coordination between departments and the
  defaults for new bots (`server/section-context.ts:34-48` at `eb9059671`)
  (changed in v0.1.193).
- **Managed departments:** `managedSections`, the other departments that a
  Chief is in charge of. Only the person sets them ("Also in charge of").
  At most 100 names of at most 60 characters (`server/store.ts:347-351`).
- **Reach:** the right of one bot to talk to another bot. Any bot reaches
  any visible bot with the same audience (`server/peer-roster.ts:142-144`
  at `b73c43d5e` and `eb9059671`; `:132-136` at `238f2c67e`). On a Team
  Cloud the audience is `audienceOf`: for a bot not open to everyone, its
  own people plus the people of its department
  (`server/department-access.ts:108-116`, `server/peer-roster.ts:134-138`
  at `eb9059671`). Off a Team Cloud it is the stored sharing (changed in
  v0.1.193).
- **Authority:** the right of a Chief to supervise a bot: see its
  incidents, retry its threads, change its setup, close its threads. It
  follows departments, managed departments and ownership. Reach never
  widens it (`server/peer-roster.ts:25-26, 70-81`). A change of the setup of
  a bot (its profile, its default model, its skills) no longer needs reach
  for a real Chief: a third check, `canManageSetup`, also allows a bot that
  is shared with different people when it is in a department of the Chief
  (`server/peer-roster.ts:82-89` at `238f2c67e`) (changed in v0.1.187).
- **Scope of a Chief:** the key that allows one Chief only. It is
  `owner:<email>` for a bot that a person owns, else
  `section:<department>` (`shared/bot-owner.ts:23-26`).
- **Owner (reports to):** on a Team Cloud, the person that a bot answers
  to: the person of a default bot, else `reportsTo`, else `createdBy`
  (`shared/bot-owner.ts:15-20`).
- **Team set-up request:** one plan from a bot with the Chief level. It
  creates up to 8 bots and changes up to 40 bots
  (`server/team-setup-requests.ts:24-25`).
- **Deletion proposal:** a request of a bot with the Chief level to delete
  one bot (`propose_bot_deletion`).
- **Receipt:** `lastTeamSetupReceipt {requestId, result}` on the Chief. It
  makes sure that a request applies one time only (`server/store.ts:169`).
- **Revision:** a SHA-256 hash of the values before the change, only of the
  fields that the change touches (`server/team-setup-requests.ts:66-87`).
- **Review card:** the card "Apply setup for N bots?" or "Delete @X?". The
  reference shows it only in a Cloud turn that the owner did not drive. On
  a local server, the change applies at once and a settled line with Undo
  shows in its place (`server/direct-apply.ts:1-5`). At `fa1a92378` the
  card also shows for a change to a bot that some people who see the Chief
  cannot see (`setupChangeCovered`, `server/peer-roster.ts:91-97`)
  (changed after v0.1.187).
- **Full access:** the most open approval level. It is the default of each
  new bot and thread. The store keeps no field for it
  (`server/full-access-default.e2e.test.ts:60-64`).
- **Delegated level:** the level of a Chief that goes down with the work
  that the Chief hands out, and only raises the level of the recipient
  (`server/host/delegated-level.ts:27-72`).
- **Place:** one server or computer where the bots of a person live. **Own
  home:** a server of one person that becomes the home of that person's
  bots (`server/own-home.ts`).
- **Places elsewhere:** the names of the bots in the person's other places.
  A bot uses them to say "X lives on Y" (`server/places-elsewhere.ts`).
- **Room:** a conversation of more than one bot and the person. The code
  calls it a group or a channel (`GroupRecord`, `server/store.ts:70`).
- **View-only page:** a page, widget or app that a bot shows in a room. It
  cannot send a message, set the model context or call its server
  (`shared/app-frame/document.ts:52-54`, `:55-57` at `238f2c67e`). It also
  cannot read its bot's data, keep state or call connected apps, which a
  page outside a room can do when it declares them (changed in v0.1.182
  and v0.1.184).
- **Point:** the one action that a person can do on a room page: point at a
  part of it. The pick goes only to the bot that made the page.
- **Works on:** the setting of a bot that says which computer its turns
  use: a Local VM, this computer, a cloud computer, a VPS, a browser, or
  none.
- **Lease:** the claim of one thread on one Local VM, 30 minutes, renewed
  while the turn works (`server/local-vm-lease.ts`, `server/index.ts:5547`).
- **Chief absent line:** the line in a department's room when no bot with
  the Chief level is a member (`server/host/chief-rooms.ts:23-29`).
- **Supervisor and reviewer stage:** parts of a plan of 2026-08-31. They
  were never built (section 3.12).

What the reference does, in short:

1. **Reach is wide, authority is narrow.** Since v0.1.128 a department does
   not limit who talks to whom. It still limits who may change whom. A
   Chief changes only the bots of its department, its managed departments,
   or, on a Team Cloud, its person's bots (`server/peer-roster.ts:25-81`).
   For a change of setup, a real Chief may also change a bot that it does
   not reach, when the bot is in its departments (`server/peer-roster.ts:82-89`
   at `238f2c67e`) (changed in v0.1.187).
2. **One Chief for each scope.** Crowning a Chief takes the crown from the
   other Chief of the scope and removes its grants. The rooms that the old
   Chief led follow the new Chief (`server/store.ts:1640-1658`
   `server/host/chief-rooms.ts:34-58`).
3. **A new department goes to the Chief in charge of every department.**
   A microtask after the write adds it to that Chief's managed departments
   (`server/department-grants.ts:27-57`).
4. **The Chief changes the team with three tools:** `propose_team_setup`,
   `create_bot` and `propose_bot_deletion`. All three go to one service,
   which checks the request again at apply time and writes all changes and
   the receipt in one save of `bots.json` (`server/store.ts:1328-1390`).
5. **On a local server a change applies at once, at every level.** The
   person gets one settled line with Undo. A deletion has no Undo. The
   review card waits only in a Cloud turn that the owner did not drive
   (`server/direct-apply.ts:1-5`, `server/index.ts:3036-3039`). At
   `fa1a92378` it also waits, at every level, for a change to a bot that
   some people who see the Chief cannot see (`server/index.ts:9059`,
   `server/team-setup-requests.ts:307-312`) (changed after v0.1.187).
6. **A new bot starts at Full access** and gets a copy of the Chief's
   connected-app grants, also when the Chief is at Ask
   (`server/store.ts:1343-1354`).
7. **The level of a Chief flows down each hop** and stays on the teammate's
   thread after the work. In a room it stays on the turn only
   (`server/host/delegated-level.ts:55-80`).
8. **A room has no computer of its own.** Each member that speaks uses its
   own "Works on" setting, with the same lease as a direct turn
   (`server/index.ts:9801-9809, 9892`).
9. **Pages in a room are view-only,** checked in the page script, the host
   bridge and the server. Point goes only to the page's bot.
10. **The supervisor, the limit of 3 delegations and the reviewer stage
    were never built.** The file that the plan extended,
    `server/delegations.ts`, was deleted in `6f38b547e` (v0.1.108). The
    runtime now allows depth 4 for every bot
    (`server/runtime-coordinator.ts:180`, `:191` at `238f2c67e`).

### What this file adds to earlier research

- [`bot-coordination.md`](bot-coordination.md) 3.18 and 3.19 have the
  Chief flag, the Chief level, the roster, `canReach` and the 32-hop walk.
  This file adds:
  - `hasAuthority` and `canManage` in full, and the owned Chief of a Team
    Cloud;
  - managed departments, and how a new department reaches a Chief;
  - the rules for rename, delete and move of a department, and the
    `reportsTo` routes;
  - the exact rule of the Chief absent line, and its gap;
  - the git history of "not walls" and of the removed `peers` list.
- [`approval-cards.md`](approval-cards.md) has the family of self-changes
  and the Undo table, with "Team setup Undo in more detail". This file adds
  the full set-up and deletion flows, their limits, the revision of only
  the changed fields, the receipt and the deletion lifecycle. It answers
  the open question of `approval-cards.md` about the receipt: yes, one save
  holds all bot changes, the grants and the receipt
  (`server/store.ts:1373-1380`).
- [`approval-levels.md`](approval-levels.md) 3.16 has the walk to the Chief
  and the engine cap. This file adds a check at `96ff84455`. The delegated
  level stays on the thread. Full removes the 8-card limit. It also adds
  Full access in the Chief's question prompt, the inherited apps, and the
  loopback-owner risk.
- [`assignment-runtime.md`](assignment-runtime.md) has the deletion of
  `server/delegations.ts` and the runtime limits. This file adds the commit
  `6f38b547e` and the import of the old ledger. The old `too_many` was a
  limit of 6 for each thread. The supervisor plan was never built.
- [`threads.md`](threads.md): nothing is repeated. This file adds only the
  `held` event of a computer wait.
- All new: own home, places elsewhere, view-only room pages, Point, the
  computer of a room member turn, the lease and the seat pool.

## Changes up to `238f2c67e` (v0.1.187)

This file was read at `96ff84455` and was not updated for v0.1.186. So the
readers read the changes from `96ff84455` to `238f2c67e`: the 14 commits of
the 12 rows of the table, the other commits below, and the cumulative diff
of each cited file. `96ff84455` is in the
release v0.1.181 (`git describe --contains` gives `v0.1.181~2`). So most
rows are in a release already. "Tag" gives the first tag that contains the
commit (`git tag --contains <commit>`), or "after v0.1.186" when no tag
contains it. v0.1.183 and v0.1.185 have no tag. Each line number in this
section is at `238f2c67e`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A Chief may change the setup of a bot that is shared with different people, when the bot is in a department that the Chief is in charge of. Reach between the two bots stays closed. A third check, `canManageSetup`, now gates profile proposals, default-model proposals, teammate skills and the set-up catalog. It is true when `canManage` is true. Else it needs the real flag `chiefOfStaff`, a target that is not the Chief, not hidden and not a person's default bot, no owned Chief on either side, and `hasTeamAuthority`. `canManage` still gates retry, close and the reset of a cloud computer | `4a6da7d49` | after v0.1.186 | `server/peer-roster.ts:82-89`; `server/index.ts:9063-9070`; `server/routes/internal-chief-team.ts:50`; tests `server/peer-roster.test.ts:144`, `server/chief-shared-department-bot.e2e.test.ts:80` | 1, 2.3, 3.1, 6, 7, 8 (point 1) |
| A Chief switches skills of its teammates in one call: `skill_manage` with action `teammates` and up to 40 changes. All apply or none. In a room the person always gets a card | `718d02334` | after v0.1.186 | `server/host/teammate-skills-host.ts:20`, `:89-117`, `:145-176`, `:214-238`; `server/index.ts:11151`, `:13406`; `server/drivers/agents-catalog.ts:120-121`, `:748`, `:773`, `:906` | 3.1, 4, and the text below |
| On a Cloud, the follow-up of a wait that a person's own turn set is not an outside event any more. Its conversation is not marked as outside work, and it can hand down a delegated level. Off a Cloud nothing changes. (At `3597bf62b6` no conversation gets a mark, and on a desktop, a self-hosted server or a Cloud that only its owner used, an outside event's work also hands down a level. See "Changes up to `3597bf62b6`", item 2.) | `41d5e8626` | after v0.1.186 | `server/host/outside-lineage.ts:23-24`, `:73-78`, `:118`; `server/wait-host.ts:60-71`; `server/index.ts:10984` | 2.3, 3.6, 3.11 |
| A bot page that declares `uses` can read its bot's data, keep state and call declared connector tools. A page in a room gets none of these. The document, the bridge and the server refuse them in a room | `fe523aca3`, `3529752e9` | v0.1.182, v0.1.184 | `shared/app-frame/document.ts:57`, `:76`, `:81-87`; `shared/app-frame/bridge.ts:185-190`, `:362-366`; `server/routes/chat-apps.ts:124-127`; `shared/app-frame/helper.ts:323-347` | 1, 3.15, 4, 8 (point 15) |
| A new room is ready at once, with no setup form. The Chief absent line shows only in Advanced mode | `d60905781` | v0.1.182 | `src/components/GroupView.tsx:465`; `src/lib/room-panel.ts:54-60`; `src/components/room-feed/RoomFeedView.tsx:161`; `shared/new-room.ts:8-12`, `:21-32` | 3.5, 5 |
| The server keeps one department order for all clients: `PUT /api/sidebar-sections/order` | `13a7a61be` | v0.1.186 | `server/routes/sidebar-sections.ts:45-59`; `server/section-context.ts:27-28`, `:113-124` | 1, 3.13, 4 |
| The department menu has a new order and the item "Settings for all bots…". Move up and Move down show only on the phone layout | `f02e1e39d`, `8fad75e65` | v0.1.182, v0.1.186 | `src/components/SidebarTeamMenu.tsx:60-90`; `src/locales/en.json:2279`; `docs/approval-levels.md:121` | 5 |
| With "This computer and My Cloud together" on, the bots of the other place first land in a department named after their place. The person can drag them into any department. Only the desktop keeps where they are, for each account | `7227e1367` | v0.1.186 | `electron/places-together.mjs:436-440`, `:571-575`; `src/components/SidebarTeamMenu.tsx:66-68` | 3.13, 5 |
| The desktop keeps the last list of the bots of each own place. A place that it cannot read now is told as it was, with the time of that read. A place that is no longer listed is told for 7 days as `away`. `list_bots` and the roster of the system prompt name at most 12 bots of the other places | `a63ca89f1`, `20f37a581` | v0.1.182, v0.1.184 | `electron/two-places.mjs:20-22`, `:148-183`; `server/places-elsewhere.ts:21-28`, `:50`, `:139-171`; `server/index.ts:8155`, `:13011` | 3.14, 4, 5, 6 |
| With the link of the two places on, each roster lists the bots of both places. A `coordinate_bots` name that a bot here and a bot of the other place both have is refused, with the ids of both | `83d18e3af` | v0.1.182 | `server/bot-link/both-places.ts:21-31`; `server/peer-roster.ts:297`, `:326-344`; `server/chief-of-staff.ts:53`, `:81-84` | 3.14 |
| A name in a roster loses bidi controls and zero-width characters | `a63ca89f1` | v0.1.182 | `server/peer-roster.ts:289-292` | 8 (point 18) |
| A Local VM that does not start, or a desktop that is not ready in 90 seconds, now gives a problem text. A room turn uses the same function | `ed020447b` | after v0.1.186 | `server/index.ts:9909`, `:11491-11528`; `server/local-vm-availability.ts:11-25` | 3.16 |

The readers checked these commits and found no change to this feature:

- `a023cb81d` and `2488c9b9f`: the words of a refused bot setting on a shared
  server.
- `b01e838f0` and `ba5a437fd`: the new tool `chat_folders`. It adds lines to
  `server/drivers/agents-catalog.ts`, so the cited lines there moved.
- `c92fe0490`: the licence and seats of a server install. It adds a branch
  to `server/request-auth.ts`, so the cited lines there moved.
- `16eabc3ac`, `e910fe3eb` and `35f3b0755`: the "already waiting on you"
  refusal of the runtime. See [`assignment-runtime.md`](assignment-runtime.md).
- `49bf2560c` (the limits of a hand-off brief), `378cc5d8f` (`rework`
  covers follow-up work), `ef128bc16` (images in a room hand-off),
  `1eeba78a5` (a fold continues in a fresh engine), `70b62c8c4` (project
  skills on a Local VM), `2cf09aa76` (PDF preview), `d781994b3`,
  `c0e06e60e` and `197d6e589` (the VPS computer and the bot box),
  `6b7ca34a3` (`answer: "never"` on a plain send).

**Who may change a shared bot** (`4a6da7d49`). Before, a Chief changed a bot
only when `canManage` was true, and that needs reach. A bot that is shared
with different people has another audience, so the Chief did not reach it.
Three paths did not agree:

1. `propose_team_setup` and `propose_bot_deletion` checked only the
   department and `hidden` (`server/team-setup-requests.ts:202-203`,
   `:229-230`). They could change such a bot.
2. A profile proposal or a model proposal used `canManage`, so it was
   refused.
3. The set-up catalog did not list the bot.

Now all three use the department rule. The refusal for a shared bot outside
the Chief's departments is "that bot is not in a department this Chief
manages" (`server/index.ts:9068`), because `departmentRefusal` gives null
when reach is closed (`server/peer-roster.ts:92-95`). The Chief's roster in
its prompt still lists only reachable bots (`server/chief-of-staff.ts:49-51`),
so the Chief does not see a shared bot there.

**Teammate skills** (`718d02334`). The flow:

1. The Chief calls `skill_manage` with `action: "teammates"` and a list of
   `{bot_id, skill_name, on}` (`server/drivers/agents-catalog.ts:748`,
   `:769-784`). A bot without the Chief level does not see the action
   (`:906`).
2. `stage` refuses a bot without the Chief level with 403
   (`server/host/teammate-skills-host.ts:146`).
3. `checked` refuses the call with 400 for an empty list, more than 40
   changes, a bad entry or a duplicate (`:92-104`). It collects a problem
   for each unknown bot, for the Chief itself, for a refusal of
   `chiefPeerTargetRule("skills")` and for a skill that cannot switch. One
   problem refuses all with 422 "Nothing was changed. ..." (`:105-115`).
4. In a room the person always gets a card. Elsewhere the change applies at
   once when `appliesDirectly` says so (`:149-150`,
   `server/index.ts:13406`). At `fa1a92378` a target that is not covered
   also gives the card (`server/host/teammate-skills-host.ts:151-152`)
   (changed after v0.1.187). At `b73c43d5e` the server setting
   `teammateSkills` comes first: `off` refuses each change, and `ask`
   always gives the card (`teammate-skills-host.ts:152-159` at
   `b73c43d5e`) (changed in v0.1.192).
5. A record `teammate-skills/<requestId>.json` keeps the content hash of
   each skill. The folder has mode 0700 and the file mode 0600 (`:48`,
   `:55-58`).
6. "Apply" on the card checks each target and each hash again (`:192-202`).
   `turnAll` turns each skill. When one step fails, it turns back the
   earlier steps (`:74-87`).
7. Undo turns all back only while each skill is as it was applied. Else it
   gives "Changed since, so it can't be undone here." (`:214-238`).

**Edge case:** when a turn back also fails, the error lists the skills that
"are still changed" (`server/host/teammate-skills-host.ts:79-82`). So a
failed batch can leave a part of it applied, and no record stays for Undo
(`:158-160`).

**Moved lines.** Sections 1 to 9 give the lines of `96ff84455`. Where a
fact changed, or the file was read again completely, the section also gives
the line at `238f2c67e`. For the other cites, this table gives the line at
`238f2c67e`. A diff of each file gave the map, and
the text of each cited line is the same at both commits, except where the
table says "changed". In those five ranges of `server/index.ts`, the change
is:

- `9053-9059`: `canManage` became `canManageSetup` (the first row of the
  table above).
- `1963-1974`: the resumable cards of a hand-off are found from
  `createdAt`, not from `startedAt`.
- `1993-1998`: `answerCardNode` no longer answers true for a queued node.
- `8883-9047`: a deletion also stops the VPS desktop tunnel of the bot.
- `8285`: the line of the named teammates also skips the places that the
  link reaches (`botLink.reaches`).

| File | Line at `96ff84455` → line at `238f2c67e` |
|---|---|
| `server/index.ts` | 750 → 753, 1246 → 1249, 1605 → 1608, 1786 → 1789, 1963-1974 → 1966-1977 (changed), 1993-1998 → 1996-2000 (changed), 3015-3020 → 3019-3024, 3036-3039 → 3040-3043, 3478 → 3482, 4072 → 4088, 5547 → 5563, 5547-5552 → 5563-5568, 8285 → 8287 (changed), 8883-9047 → 8892-9057 (changed), 8886 → 8895, 8958-8961 → 8967-8970, 8968-8973 → 8977-8982, 8976-8977 → 8985-8986, 8980-9001 → 8989-9010, 9003-9004 → 9012-9013, 9018-9019 → 9027-9028, 9053-9059 → 9063-9070 (changed), 9065-9069 → 3852-3857, 9131-9134 → 9129-9132, 9326-9331 → 9324-9329, 9390-9408 → 9388-9406, 9445 → 9443, 9467-9475 → 9465-9473, 9492-9519 → 9490-9517, 9545-9559 → 9543-9557, 9681-9776 → 9674-9769, 9777-9799 → 9770-9792, 9801-9809 → 9794-9802, 9801 → 9794, 9801-9929 → 9794-9922, 9838 → 9831, 9892 → 9885, 9894-9905 → 9887-9898, 9925-9929 → 9918-9922, 10238 → 10233, 10241 → 10236, 10441-10458 → 10437-10454, 11019-11036 → 11012-11029, 11025 → 11018, 11032 → 11025, 11033 → 11026, 11956 → 11943, 12585 → 12572, 12738 → 12725, 12755-12775 → 12742-12762, 13285-13289 → 13273-13277, 13293-13295 → 13281-13283, 13293-13309 → 13281-13297, 13299-13303 → 13287-13291, 13715-13721 → 13703-13709, 13915-13973 → 13903-13961, 13922 → 13910, 13974-13996 → 13962-13984, 13996-13998 → 13984-13986, 14272-14296 → 14260-14284 |
| `server/store.ts` | 1328-1390 → 1326-1388, 1328-1462 → 1326-1460, 1331 → 1329, 1333 → 1331, 1343-1354 → 1341-1352, 1347 → 1345, 1373-1380 → 1371-1378, 1380 → 1378, 1418-1462 → 1416-1460, 1640-1658 → 1638-1656, 1646-1656 → 1644-1654, 1650-1654 → 1648-1652 |
| `server/routes/bot-patch.ts` | 201-211 → 204-214, 497-499 → 515-517, 584-601 → 602-619, 600-601 → 618-619, 619-620 → 637-638, 633-635 → 651-653, 636-639 → 654-657, 640-656 → 658-674, 670-674 → 688-692, 742 → 768, 761-764 → 788-791 |
| `server/drivers/agents-catalog.ts` | 350-373 → 356-379, 384-414 → 390-420, 415-421 → 421-427 |
| `server/drivers/agents-call.ts` | 503-509 → 504-510, 512 → 513, 539-543 → 540-544 |
| `server/routes/bot-messages.ts` | 188-190 → 205-207, 243 → 267, 725-728 → 752-755 |
| `server/runtime-coordinator.ts` | 180 → 191, 198-205 → 209-216 |
| `server/request-auth.ts` | 104-111 → 111-118, 111 → 118, 577-583 → 592-598, 745-749 → 765-769 |
| `server/store.test.ts` | 2845-2918 → 2877-2950, 2858-2862 → 2890-2894, 2865-2868 → 2897-2900 |
| `server/index.test.ts` | 4489-4534 → 4482-4527, 4489-4554 → 4482-4547, 4515-4534 → 4508-4527 |
| `server/group-local-vm.e2e.test.ts` | 321 → 388, 890-902 → 957-969, 926-943 → 993-1010, 942 → 1009, 960-979 → 1027-1046, 1016 → 1083, 1143 → 1210, 1154-1187 → 1221-1254 |
| `scripts/testing/room-pages-ui.e2e.test.ts` | 184-187 → 194-197, 188-199 → 198-209 |
| `src/components/ApprovalCard.tsx` | 214-343 → 215-350, 215 → 216, 534-597 → 541-604 |

## Changes up to `fa1a92378` (after v0.1.187)

Each line number in this section is at `fa1a92378` (2026-11-30, upstream
main). This file was read before at `238f2c67e` (the tag v0.1.187). The
next version, v0.1.188, has no tag and no release. So the Tag column says
"after v0.1.187" for each row.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A Chief's change of setup to another bot applies with no card only when each person who can see the Chief can also see the target bot. The new check is `setupChangeCovered`. Else the person gets the usual card, also at Full access. The profile and the default-model proposals use it through `setupAppliesDirectly` | `e8925985e` | after v0.1.187 | `server/peer-roster.ts:91-97`; `server/bot-visibility.ts:130-137`; `server/index.ts:9059`, `:9072`, `:9078`; tests `server/peer-roster.test.ts:174-202`, `server/chief-shared-department-bot.e2e.test.ts:59-93` | 1 (point 5), 3.6, 3.9 |
| A team set-up applies with no card only when each `update` target and the deletion target is covered. A `create` is not checked. The apply at once checks the same rule again, so a target whose audience became smaller gives 409 | `e8925985e` | after v0.1.187 | `server/team-setup-requests.ts:181`, `:298-312`; tests `server/team-setup-requests.test.ts:455-472` | 3.6, 3.8, 3.9 |
| The skills of teammates go on a card when one target is not covered, as in a room | `e8925985e` | after v0.1.187 | `server/host/teammate-skills-host.ts:151-152`; tests `server/host/teammate-skills-host.test.ts:192-207` | the text "Teammate skills" of the v0.1.187 section |
| The set-up catalog (`list_team_setup`) lists a bot that is not covered as `{ id, section, chiefOfStaff, restricted: true }`, with no name, title or model. Its `scope` text says why | `e8925985e` | after v0.1.187 | `server/routes/internal-chief-team.ts:51-53`, `:56`; tests `server/routes/internal-chief-team.test.ts:125-152`, `server/chief-shared-department-bot.e2e.test.ts:76-80` | 3.6, 4 |
| The Team Cloud document states the rule | `e8925985e` | after v0.1.187 | `docs/team-cloud.md:740-743` | 3.9 |
| A department is now an address in a room: `@<department>` reaches each visible member of it. The unnamed department has the tag "General" in each language. A department has no tag when its name is the name of a visible member, or when it has only hidden bots | `158da34ee` | after v0.1.187 | `shared/department-mention.ts:8`, `:12-25`, `:27-45`; `server/store.ts:227`; tests `shared/department-mention.test.ts:13-43`, `server/comms.test.ts:79-91` | 3.6 |
| The @ list of a room shows a row for each department only when the room has two or more departments | `158da34ee` | after v0.1.187 | `src/lib/mentions.ts:35-40`; `src/components/Composer.tsx:360` | the UI of departments |
| A department with the name "all" or "everyone", or a longer name that starts with one of them, takes that tag from `@everyone` in a room | `24fe68460` | after v0.1.187 | `shared/everyone-mention.ts:9-14`; `server/store.ts:224` | 3.6 |

The reader of the mentions found the last three rows (see
[`mentions.md`](mentions.md), section "Changes up to `fa1a92378`"). The
rename of a department checks the length, the control characters and a
free name. It checks no reserved word (`server/store.ts:658-663`). P943 of
[`../../plan/mentions.md`](../../plan/mentions.md) proposes to reserve
"all" and "everyone" as department names too.

The commits `8b5e98b60`, `49e2e90b2` and `75743e657` change no fact of this
file. They are the Team Board and its goldens (see
[`team-board.md`](team-board.md)). `44dcad9ed` and `a6d353f66` change only
the chips of the composer (see [`mentions.md`](mentions.md)).

**Who must see the target bot.** The commit message says: "a person using
the Chief cannot get a bot they cannot see changed unseen". The rule
(`server/peer-roster.ts:91-97`):

1. A missing bot on either side gives false, so the card shows.
2. The Chief itself is always covered.
3. Else `audienceWithin(chief.visibility, target.visibility)` decides
   (`server/bot-visibility.ts:130-137`):
   - It is true when everyone sees the target, or when only admins see
     the Chief.
   - It is false when everyone sees the Chief, or when only admins see
     the target.
   - Else each person of the Chief's list must be in the target's list,
     directly or through a domain entry such as `@example.test`.

The rule compares the audience of the Chief with the audience of the
target. It does not read the person who drives the turn. Where it applies:

| Path | Where the rule is | Without cover |
|---|---|---|
| Profile proposal | `setupAppliesDirectly` (`server/index.ts:9059`, `:9072`) | card |
| Default-model proposal | the same (`:9078`) | card |
| Team set-up, `update` and deletion | `grant` (`server/team-setup-requests.ts:307-312`) | card |
| Teammate skills | `stage` (`server/host/teammate-skills-host.ts:151-152`) | card |
| Team set-up, `create` | not checked (`team-setup-requests.ts:309`) | applies |
| `list_team_setup` | `server/routes/internal-chief-team.ts:51-53` | `restricted: true`, no name |

Edge cases and gaps:

- **Who answers the card.** The answer check does not read the target
  bot. On a Team Cloud, `cardAnswerRefusal` asks
  `botAccess.cardRefusal`, and `setupCardRefusal` checks only the edit
  level on the bot of the card line, which is the Chief
  (`server/index.ts:1050-1064`; `server/host/bot-access-gate.ts:95-99`,
  `:129-134`). Then the person who started the conversation, the person
  who sent the request, or an admin may answer. The resolve paths of the
  profile, model, team set-up and teammate skills services have no
  visibility check (`server/profile-requests.ts:435`,
  `server/model-requests.ts:271`, `server/team-setup-requests.ts:499`,
  `server/host/teammate-skills-host.ts:181-214`). So a person who cannot
  see the target can approve its change on the card.
- **The card names the target.** `list_team_setup` hides the name, title
  and model of a bot that is not covered. But the profile card says
  "Update @{name}'s profile?" and "Whose profile: @{name}", and shows the
  values before the change (`server/profile-requests.ts:192-197`). The
  teammate skills card lists the bot names (`teammate-skills-host.ts:114`,
  `:125`). Who can see the card in the Chief's conversation was not read.
- **A stale comment.** The comment of `server/direct-apply.ts:1-4` still
  says that the one exception to "applies at once" is a Cloud home turn
  that its owner did not drive. (At `3597bf62b6` the comment is `:1-7`
  and names one more exception, a skill from an MCP server, but still not
  this rule. See "Changes up to `3597bf62b6`", item 3.)
- **The Chief can still target the bot.** A restricted entry keeps its
  `id` and `section`, so the Chief can still propose a change by id. The
  tool description of `list_team_setup` does not name `restricted`
  (`server/drivers/agents-catalog.ts:381-383`). Only the `scope` text of
  the answer explains it.
- `appliesDirectly` does not change: a Cloud guest's turn or a
  conversation that is not the bot's own gives the card, else "full-access"
  or "level" (`server/index.ts:3041-3043`).

**Lines that moved.** `server/index.ts` moves by −12 after line 3510, by
−11 after line 7034 and by −10 after line 15022 (for example
`:9063-9070` → `:9052-9059`, `:11151` → `:11140`, `:13406` → `:13395`,
`:10984` → `:10973`, `:9909` → `:9898`, `:8155` → `:8144`, `:13011` →
`:13000`). `server/peer-roster.ts` moves by +8 after line 90
(`:92-95` → `:100-103`, `:126` → `:134`, `:289-292` → `:297-300`, `:297` →
`:305`, `:326-344` → `:334-352`). `server/team-setup-requests.ts` moves by
+4 after line 310 (`:310-373` → `:314-377`, `:402-405` → `:406-409`,
`:495-518` → `:499-522`). `server/host/teammate-skills-host.ts` moves by +1
after line 13 and by +2 after line 150 (`:20` → `:21`, `:74-87` →
`:75-88`, `:89-117` → `:90-118`, `:145-176` → `:146-178`, `:192-202` →
`:194-204`, `:214-238` → `:216-240`). `server/routes/internal-chief-team.ts:50`
keeps its number, and the map of each bot is at `:51-53`.

## Changes up to `54a74441f` (v0.1.190)

Each line number in this section is at `54a74441f` (2026-12-01, the tag
v0.1.190), unless it names another commit. This file was read before at
`fa1a92378`. The version commits of 0.1.188 (`a81454074`) and 0.1.189
(`65a5e2070`) have no tag and no release. So the Tag column says
"v0.1.190" for each row. `announcements/releases.json` has no entry after
0.1.187, so no release note names these changes.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| One bot can run room turns in several room threads at the same time. The member lock keeps a set of room threads for each bot. The room activity is kept for each room thread. A room turn waits only when the bot works in the same room thread, works in a one-to-one chat or a task, or holds its thread limit of other room threads | `8c0b3a33d`, `97b8a29b3` | v0.1.190 | `server/room-member-lock.ts:2`, `:7`, `:18-22`, `:24-41`; `server/room-activities.ts:1-43`; `server/store.ts:271`, `:1591-1598`, `:1620-1633`; `server/index.ts:4150-4153`, `:4170`, `:9525-9536`, `:9738`; `server/bot-thread-limits.ts:21-25`; tests `server/room-member-lock.test.ts`, `server/room-parallel-threads.e2e.test.ts:12` | 3.16 (step 2), 4, 8 |
| A one-to-one turn still waits while the bot has a room turn in any thread: "the bot is already working in a channel — wait for it to finish" | `8c0b3a33d` | v0.1.190 | `server/index.ts:7485-7486` | 3.16 |
| A Stop of the bot, a change of its model or level, a member's own bot and the emergency downgrade of approvals now stop each room turn of the bot, not only one. Each path cancels the operations of each room thread, interrupts all turns together, then closes the open approvals of each thread | `8c0b3a33d`, `ab78593e2` | v0.1.190 | `server/routes/bot-lifecycle.ts:48-57`; `server/host/member-own-bot.ts:28-38`; `server/routes/bot-patch.ts:708-715`; `server/index.ts:8599`, `:8612-8619` | 3.16 |
| An ask card, an approval card or a "Send on your behalf?" card in a room turn sets "waiting on you" only for its own room thread. The answer sets "working" again only when that thread waited | `8c0b3a33d` | v0.1.190 | `server/index.ts:6561`, `:6580`; `server/outbound-hold.ts:78`, `:87` | 3.16 |
| The "target is busy" check of a team set-up with a source thread counts a room turn of the target in each other thread | `8c0b3a33d` | v0.1.190 | `server/index.ts:9085-9090` | 3.8 |
| A bot can keep its own Local VM desktop on through the idle timer: `localVm.keepDesktopRunning` on the bot. The idle stop reads it. The desktop still counts toward `localVm.maxInstances`, and a deletion of the bot clears the setting | `bf5351f81`, `58fc2e23e` | v0.1.190 | `server/local-vm-settings.ts:44-46`; `server/routes/bot-patch.ts:480-490`; `server/index.ts:6173`, `:6178`; `packages/phone-protocol/src/wire.ts:356`; `docs/self-hosting.md:1389-1391`; test `server/routes/bot-patch.test.ts:347-359` | 3.16 (limits) |
| A change of a bot's default model by a team set-up or by a default-model proposal also clears `newThreadModel`, the model that new threads of the bot start on | `26032f807` | v0.1.190 | `server/store.ts:1351`, `:1401` | 3.6 |

**Room threads at once, step by step.** The check is `roomTurnBlocked`
(`server/index.ts:4151-4153`). The comment says: "One bot's turns in
different room threads run at once, within the same per-bot thread limit
as its own chats" (`:4150`).

1. The bot is busy for room thread T when a room activity runs in T, or a
   room activity runs with no thread (`""`), or a one-to-one or task thread
   of the bot is busy (`server/store.ts:1629-1632`,
   `server/room-activities.ts:36-38`).
2. Else the bot is blocked when the number of its other room threads
   reaches `maxConcurrentBotThreads`. The count joins the threads of the
   member lock and the threads with a busy room activity
   (`server/index.ts:4152`). The limit is 1 on Starter
   (`server/bot-thread-limits.ts:22`), else the saved number or the default
   by memory (`:21-25`).
3. A blocked member waits with "{bot} is finishing another conversation."
   (`server/index.ts:4170`). The claim stays synchronous
   (`claimGroupMemberBot`, `:4156-4160`). Now it protects the count of the
   limit, not one thread for each bot.
4. The last guard, after the awaits, uses the same check and keeps its
   text "{bot} is busy in another conversation — skipped this round"
   (`:9525-9536`). Its comment now names "a room thread that filled its
   thread limit" (`:9525`).
5. The bot-level `busy` and `activity` are still there. They are true when
   any room thread or any task is busy (`server/store.ts:1620-1626`). So
   the bot card still shows one "busy".

**Edge cases and gaps.**

- **The limit is not the same in both ways.** A room turn counts only the
  other room threads against the limit, but each busy one-to-one thread
  blocks each room turn (`server/index.ts:4152`, `server/store.ts:1631`).
  A one-to-one turn waits for each room turn (`server/index.ts:7485-7486`).
- **A thread id that a caller leaves out.** `setActivity` has the default
  `threadId = ""` (`server/store.ts:1591`). An activity with no thread
  blocks each room thread of the bot (`server/room-activities.ts:36-38`).
- **A Local VM bot in two room threads.** In the modes `shared` and
  `per-bot`, each room thread of one bot gets the same Local VM target
  (`server/index.ts:6150-6153`). The room claim of the lease does not wait.
  It throws "this Local VM is already being used by another turn" when
  another thread holds a live lease (`server/index.ts:9879-9880`,
  `server/local-vm-lease.ts:28-30`). `roomTurnBlocked` does not read the
  lease. So the second room turn of a VM bot fails where it waited before.
  This is from the code. No test of the reference runs it. In the mode
  `pool`, each thread gets its own seat (`server/index.ts:6152`).
- **A lease and the bot-level busy.** A lease is dead when its bot is not
  busy (`server/local-vm-lease.ts:18`, `server/index.ts:5554`). The
  bot-level busy is now true while any room thread runs. So a lease that
  one room thread holds stays alive while another room thread of the bot
  works.
- **The board.** `botFree` still reads the bot-level `busy` and each room
  turn of the bot (`server/index.ts:11353`). So the board waits for a bot
  that a room can now use in a second thread (see
  [`team-board.md`](team-board.md)).
- **`keepDesktopRunning`.** The setting works only where a bot has its own
  target: the idle timer reads it through `target.botId`
  (`server/index.ts:6173`, `:6178`), and the docs name only the mode
  `per-bot` (`docs/self-hosting.md:1389`). The bot patch checks only the
  shape of the value (`server/routes/bot-patch.ts:480-490`). It has no
  admin check of its own. Who may send the patch is not verified.

The reader of the room turns found the first five rows (`.research`
report "room-parallel-and-live"). The commits `af71d3169` (timers that run
only while there is work) and `9801af3dc`, `5e5b016bb` (UI) change no fact
of this file. They move lines and change file sizes only.

**Lines that moved and new file sizes.**

- `server/index.ts`, from `fa1a92378`: `:9059` → `:9054`, `:9072` →
  `:9067`, `:9078` → `:9073`, `:1050-1064` → `:1051-1065`, `:3041-3043`
  → `:3043-3045`, `:13221` → `:13212`, `:13250` → `:13241`, `:13269` →
  `:13260`, `:13395` → `:13386`.
- `server/store.ts`, from `fa1a92378`: `:658-663` → `:659-664`. `:224` and
  `:227` keep their numbers.
- `server/room-member-lock.ts` has 60 lines (58 at `96ff84455`). The new
  file `server/room-activities.ts` has 43 lines.
- `server/bot-moves.ts` has 341 lines and `server/bot-moves.test.ts` 482
  (314 and 444 at `96ff84455`). `server/chat-apps.ts` has 672 lines. The
  range 200-250 of section 2 does not move.
- `server/local-vm-settings.ts` has 77 lines (66 at `96ff84455`).
- `apps/docs/content/docs/features/chat-and-teams.mdx` has 143 lines (137
  at `96ff84455`). A new section of six lines starts at line 13. So
  `chat-and-teams.mdx:55` and `:75-80` are now `:61` and `:81-86`.
- `src/components/room-feed/RoomFeedView.tsx:161` is now `:162`.

## Changes up to `b73c43d5e` (v0.1.192)

Each line number in this section is at `b73c43d5e` (2026-12-02, the merge
of the release branch v0.1.192), unless it names another commit. This file
was read before at `54a74441f`. `git tag --contains` gives v0.1.192 for
each commit of this section. No v0.1.191 tag exists.
`announcements/releases.json` has no entry after 0.1.187, so no release
note names these changes. One reader read the commits `801c1ff7f` (only
its teammate skills part) and `e9ab2c9a7`, and the diff of
`server/index.ts` of the other commits of the range.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A server setting `teammateSkills` decides how a Chief changes the skills of its teammates: `apply` (the default, as before), `ask` (always the card, at each approval level, Full access too) or `off` (refused, and the action is not in the tool) | `801c1ff7f` | v0.1.192 | `server/config-switches.ts:8-17`, `:37-43`; `server/config-switches-live.ts:6`, `:9`; `server/host/teammate-skills-host.ts:34-35`, `:152-159`; `server/index.ts:1802-1803`, `:11126` | "Teammate skills" of the v0.1.187 section, 3.9 |
| `GET /api/config` gives `teammateSkills` at the top level, not in `features` | `e9ab2c9a7` | v0.1.192 | `server/index.ts:11564` | none (the window reads it) |

**The setting, step by step.**

1. The setting is the key `teammateSkills` of `config.json`. Its values
   are `apply`, `ask` and `off`. The default is `apply`
   (`server/config-switches.ts:8-10`).
2. The server reads the file each time that it needs the value, so a
   change works from the next call, with no restart. A cache keeps the
   value until the stamp of the file changes. A file saved in the last two
   seconds is read on each call (`server/config-switches-live.ts:6`, `:9`;
   `server/config.ts:724-734`).
3. `stage` checks the Chief level first. A bot without it gets the old 403
   (`server/host/teammate-skills-host.ts:151`).
4. With `off`, `stage` refuses with 403 and the text "Changing other bots'
   skills is turned off on this server. Nothing was changed; the person
   can change a bot's skills in that bot's settings." It does not check
   the changes, and it writes no record and no card
   (`teammate-skills-host.ts:152-153`; `server/config-switches.ts:17`;
   test `server/host/teammate-skills-host.test.ts:304-311`).
5. With `ask`, the change always goes on the card. The comment says:
   "With the server set to "ask", always the card too, at every approval
   level." (`teammate-skills-host.ts:156-159`). The test shows the card
   at `full-access` and at `self` (`teammate-skills-host.test.ts:292-302`).
6. With `apply`, or with no `mode` function, the old rules stay: the card
   in a room or for a target that is not covered, else `appliesDirectly`
   (`teammate-skills-host.ts:152`, `:159`).
7. The tool list follows the setting at the start of each turn. With
   `off`, a Chief's `skill_manage` has no `teammates` action and no
   `changes` field (`server/index.ts:1802-1803`;
   `server/agents-turn.ts:55`). [`agent-tools.md`](agent-tools.md) has the
   tool list part.
8. Who may change the setting:
   - The person, with `PUT /api/config`. The route takes only the three
     values, and `null` removes the key (`server/config-switches.ts:22-25`;
     `server/config.ts:870`; `server/routes/config.ts:677-678`).
   - The person, with a hand edit of `config.json`.
   - A bot, with the tool `app_settings` and the id `bots.teammateSkills`
     (`server/app-settings/registry-config.ts:104-111`). The entry is a
     `section`, so its tier is `safe`, not `owner-only`
     (`server/app-settings/registry.ts:47-48`, `:65-67`). A safe write
     applies at once with Undo, in the owner's own conversation only
     (`server/app-settings/host.ts:158-189`). On a Team Cloud or a hosted
     workspace no turn counts as the owner's own, so a bot cannot write
     it there (`:67-68`, `:164-165`). The commit message says
     "owner only". That means the owner's own conversation, not the tier.

**Edge cases and gaps.**

- **The guarded bot can lift the guard.** Read from the code. The Chief
  has `app_settings` in its tool list also when the setting is `off`
  (`server/drivers/agents-catalog-goldens/profiles.json:2099-2163`). In
  the owner's own conversation, the Chief can set `bots.teammateSkills` to
  `apply`. This is possible only on this computer or on a self-hosted
  server, in a turn that the owner started: on a Team Cloud or a hosted
  workspace the tool refuses each write (`server/app-settings/host.ts:67-68`,
  `:164-165`). That write applies at once (`server/app-settings/host.ts:164-186`),
  and the next `skill_manage` call reads the new value. No `describe`
  refusal guards this entry (`registry-config.ts:104-111`). The test
  `server/app-settings/host.test.ts` sets the value from a bot turn. No
  test runs the two calls one after the other.
- **A bad value is the least strict mode.** The stored value is read
  "leniently" (`server/config-switches.ts:4-5`). A value that is not one
  of the three, such as `asks` or `true`, gives `apply` with one log line
  (`:37-43`). A `config.json` that is not valid JSON is ignored, and the
  defaults are used (`server/config.ts:662-678`). So the setting is then
  `apply`, the least strict value.
- **A card from before the change.** `resolve` and `undo` do not read the
  setting (`teammate-skills-host.ts:188-221`, `:224-247`). So a card made
  before a change to `off` can still be approved, and an applied change
  can still be undone. This is the person's own action. No test covers it.
- **The setting covers one path only.** It gates only the action
  `teammates` (`server/index.ts:13382`). The path for all bots
  (`skill_manage` with `all_bots`, or an update or a delete of a skill on
  all bots) runs next on the same line, and does not read the setting
  (`server/host/skills-for-all-bots-host.ts:185-194`). So with `off`, a
  bot can still put a new skill, on, onto each bot of the person, where
  `appliesDirectly` allows it (`:194`).
  [`skills.md`](skills.md) has this path.
- **A turn that started before the change.** The tool list keeps the
  value from the start of the turn. `stage` reads the value at the call.
  So a turn that started at `apply` and calls after a change to `off`
  gets the refusal (`server/index.ts:1803`, `:11126`).

**Lines that moved.** The citations of `server/host/teammate-skills-host.ts`
in this file are at `238f2c67e` or at `fa1a92378`. The file is the same
at `fa1a92378` and `54a74441f`. Each line was found by its text at
`b73c43d5e`.

| What | At `238f2c67e` | At `fa1a92378` | At `b73c43d5e` |
|---|---|---|---|
| `TEAMMATE_SKILL_CHANGES_MAX` | `:20` | `:21` | `:23` |
| The record schema | `:37-41` | `:38-42` | `:42-46` |
| The record path, the write (0700, 0600), the drop | `:48-59` | `:49-60` | `:53-64` |
| `turnAll`, "still changed" | `:74-87`, `:79-82` | `:75-88`, `:80-83` | `:79-92`, `:84-87` |
| `checked` | `:89-117` | `:90-118` | `:94-122` |
| `appendCard` | `:119-142` | `:120-143` | `:124-147` |
| The bot names on the card | | `:114`, `:125` | `:118`, `:129` |
| `stage` | `:145-176` | `:146-178` | `:150-185` |
| The Chief check in `stage` | `:146` | `:147` | `:151` |
| The room rule, the cover rule | `:149-150` | `:151-152` | `:156-159` |
| The record is dropped after a failure | `:157-160` | `:159-162` | `:166-169` |
| `resolve` | `:179-212` | `:181-214` | `:188-221` |
| `undo` | `:214-238` | `:216-240` | `:224-247` |

- `server/index.ts`: at `54a74441f`, lines 1402 to 1407 became two lines
  (`0e546223d`). Each line after 1407 at `54a74441f` is 4 lower at
  `b73c43d5e`. Lines up to 1401 do not move. The citations at
  `54a74441f` in this file move: `:4150-4153` → `:4146-4149`, `:4156-4160`
  → `:4152-4156`, `:4170` → `:4166`, `:5554` → `:5550`, `:6150-6153` →
  `:6146-6149`, `:6173` → `:6169`, `:6178` → `:6174`, `:6561` → `:6557`,
  `:6580` → `:6576`, `:7485-7486` → `:7481-7482`, `:8599` → `:8595`,
  `:8612-8619` → `:8608-8615`, `:9054` → `:9050`, `:9067` → `:9063`,
  `:9073` → `:9069`, `:9085-9090` → `:9081-9086`, `:9525-9536` →
  `:9521-9532`, `:9738` → `:9734`, `:9879-9880` → `:9875-9876`, `:11353`
  → `:11349`, `:13212` → `:13208`, `:13241` → `:13237`, `:13260` →
  `:13256`, `:13386` → `:13382`, `:3043-3045` → `:3039-3041`. `:1051-1065`
  does not move.
  The citations at older commits were not found again.
- `server/drivers/agents-catalog.ts` (914 → 917): lines up to 900 do not
  move, so `:120-121`, `:381-383`, `:748`, `:769-784` and `:773` stay. The
  strip of a non-Chief `skill_manage` (`:904-907` at `54a74441f`, with the
  enum filter at `:906`) is now the function `withoutTeammates` at
  `:901-907` (the enum filter at `:905`). A non-Chief gets it at `:911`,
  and a Chief gets it at `:909` when the setting is `off`.
- `server/request-auth.ts`: +1 after line 523 (`66687f49f`). So
  `:592-598` and `:765-769` at `238f2c67e` are `:597-603` and `:770-774`.
  `:111` and `:118` do not move.
- `server/routes/team-owners.ts`: +3 near line 104 (`fed50f025`). So
  `:121-153` is `:124-156`. The file has 158 lines.
- `server/peer-roster.ts`, `server/team-setup-requests.ts`,
  `server/store.ts`, `server/direct-apply.ts` and
  `server/host/outside-lineage.ts` did not change in the range.

## Changes up to `eb9059671` (v0.1.193)

Each line number in this section is at `eb9059671` (the tag v0.1.193),
unless it names another commit. This file was read before at
`b73c43d5e`. One reader read the commits `a2a929da57` and `81bd2fee98` in
full, and the server part of `6a6b2e588c`, `de085d4a4c`, `6f31ee137f`,
`1ac2220a4c` and `d374e7956f`. `git tag --contains` gives v0.1.193 for
each commit. `server/index.ts` (15152 lines) was read in ranges only.
The mention and room-thread parts of these commits belong to
[`mentions.md`](mentions.md) and [`threads.md`](threads.md); this section
gives only what changes departments, reach and authority.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A department has a people list. Each entry is `{id, name, email?, role?, lead?}`, at most 200 for each department. `section-contexts.json` now also holds `members`, `coordination` and `defaults` | `a2a929da57`, `81bd2fee98` | v0.1.193 | `packages/phone-protocol/src/departments.ts:4-52`, `:64`; `server/section-context.ts:34-48`, `:63-72` | 1, 3.13, 4 |
| On a Team Cloud the people list is live access. A person on the list gets "chat" on each bot of the department, a Lead gets "edit". Only an address with "@" that is an org member counts. A hidden bot and a person's default bot are never covered. Nothing is written on a bot: the one-time sync of `a2a929da57` is gone in the same release | `81bd2fee98` | v0.1.193 | `server/department-access.ts:28-30`, `:44-60`, `:62`, `:65-69`; `server/index.ts:954` | 1, 3.1, 3.11 |
| `audienceOf` is the audience that each check compares: a bot open to everyone stays open. Any other bot gets its own people and the department's people. An "admins" bot becomes the department's people only | `81bd2fee98` | v0.1.193 | `server/department-access.ts:108-116` | 1, 3.1 |
| Reach compares `audienceOf`, not the stored sharing. `setupChangeCovered`, `reachRefusal`, the inherited apps and the skills library use it too | `81bd2fee98` | v0.1.193 | `server/peer-roster.ts:93-97`, `:134-138`, `:142-144`, `:152`; `server/inherited-apps.ts:25`; `server/host/skills-library.ts:137-149` | 1, 3.1, 3.11 |
| Who manages a department: the owner on loopback (not the service), an admin, or a team member who is a Lead of that department. General has no Lead. Anyone else gets 404, as for a missing department | `81bd2fee98` | v0.1.193 | `server/department-access.ts:121-130`; `server/routes/sidebar-sections.ts:105-116`, `:109` | 3.13 |
| A Lead moves into the department only the bots that the Lead can edit (403 for another bot) | `81bd2fee98` | v0.1.193 | `server/routes/sidebar-sections.ts:174-199`, `:183-185`; `server/index.ts:12003` | 3.13 |
| A Lead reads and writes the department brief, which goes into the system prompt of each bot of the department | `81bd2fee98` | v0.1.193 | `server/routes/team-context.ts:14-16`, `:83`; `server/request-auth.ts:516`; `server/section-context.ts:389-401` | 3.13 |
| Inter-department coordination: `{enabled, mode: "all" or "chiefs", links?}`, off by default. With no links, each two named departments are linked. General is never linked. Mode "chiefs" needs only one side to be a Chief. Only an admin sets it (`PUT /api/sidebar-sections/coordination` is not client-allowed) | `a2a929da57` | v0.1.193 | `packages/phone-protocol/src/departments.ts:54-57`, `:159-170`, `:181-193`; `server/routes/sidebar-sections.ts:133-141`; `server/request-auth.ts:512-516`, `:564-571` | 3.1 |
| Coordination lets two bots with different audiences hand off work and share a room. In personal reach it makes `listed` true with no check of the person behind the turn | `a2a929da57` | v0.1.193 | `server/host/personal-reach.ts:41-42`, `:56`, `:74`, `:80`, `:100`; `server/index.ts:1184-1196`, `:3688` | 3.1 |
| Default groups: one room for each department (`defaultKind` "department") and one team room "Everyone" (`defaultKind` "team"), and rooms across departments (`crossDepartment`). Any signed-in member may ask for them | `a2a929da57` | v0.1.193 | `server/default-groups.ts:59-107`, `:110-180`, `:194-235`; `server/routes/groups.ts:62-110`; `server/request-auth.ts:440` | 3.4, 4 |
| A department directory goes into the system prompt of each turn: the people of the bot's department with their roles, and the other departments with their people and the bots that the bot reaches | `a2a929da57` | v0.1.193 | `server/section-context.ts:404-463`; `server/index.ts:8134` | 3.14 |
| Department defaults for a new bot: model, approval mode ("ask" or "auto"), MCP servers (at most 50) and soul (at most 12,000). A Lead sets them. Only `POST /api/bots` by an admin uses them | `6a6b2e588c` | v0.1.193 | `server/section-context.ts:63-72`, `:341-365`; `server/routes/sidebar-sections.ts:117-132`; `server/request-auth.ts:515`; `server/department-defaults.ts:7-23`; `server/routes/bots-create.ts:139-144`, `:150-151` | 3.7 |
| A bot shows `departmentPlusPeople` when people outside its department are also added to it | `1ac2220a4c` | v0.1.193 | `server/department-access.ts:95-105`; `server/bot-visibility.ts:259-262`, `:471` | 3.11 |

**Reach on a Team Cloud, step by step.**

1. The server reads the people of each department from
   `section-contexts.json` at each check. A cache keeps them until the
   stamp of the file (inode, time and size) changes
   (`server/section-context.ts:278-292`).
2. Only on a Team Cloud does `configureDepartmentAccess` give a source.
   Elsewhere the source is null, and `audienceOf` is the stored sharing
   (`server/department-access.ts:28-30`; `server/index.ts:954`).
3. For a bot that is not open to everyone, `audienceOf` adds the people of
   its department to its own people (`server/department-access.ts:108-116`).
4. `peerAllowed` compares `audienceOf(from)` and `audienceOf(target)`
   (`server/peer-roster.ts:134-138`). So a Lead who adds one person to the
   Sales list changes the audience of each Sales bot that is not open to
   everyone. A Sales bot that had the same audience as a Support bot can
   then no longer reach it, and the reverse.
5. The comment over `canReach` still says "Departments are folders, not
   walls: any bot reaches any other visible bot ... Only the bots'
   audiences narrow it" (`server/peer-roster.ts:140-141`). That is still
   true in words, but the audience now has the department in it.
6. Coordination, when on, opens what step 4 closes for two linked
   departments (`packages/phone-protocol/src/departments.ts:181-193`).

**Department defaults, step by step.**

1. A Lead, an admin or the owner sends `PUT /api/sidebar-sections/defaults`
   (`server/routes/sidebar-sections.ts:117-132`). The values are checked:
   approval mode only "ask" or "auto", at most 50 MCP servers, a soul of at
   most 12,000 characters (`server/section-context.ts:63-72`).
2. `POST /api/bots` with a `section` merges them over the workspace
   defaults. A field of the request body still wins
   (`server/department-defaults.ts:7-23`; `server/routes/bots-create.ts:150-151`).
3. A team member without the admin scope may not send `section` at
   creation (403): `section` is not in the editor fields
   (`server/request-auth.ts:610-616`, `:630-634`; `server/routes/bots-create.ts:139-142`).
   Also the member's request gets `useDefaults: false`, which drops the
   whole template (`server/routes/bots-create.ts:144`;
   `server/new-bot-defaults.ts:144`). So the defaults that a Lead sets
   apply only to a bot that an admin or the owner makes in that department.
4. The Chief's `create_bot` and the team set-up do not read them. Only
   `server/index.ts:11941` wires `departmentDefaults`.

**Gaps (read from the code, not run).**

- **A room across departments shows a bot that the viewer cannot see.** A
  `crossDepartment` room is visible when the viewer sees some member bot,
  not each one (`server/bot-visibility.ts:288`). A cross room with mixed
  audiences gets no floor (`server/default-groups.ts:228-231`), and no
  floor shows to each viewer (`server/bot-visibility.ts:64-81`). A room
  thread is visible when its room is, unless the thread has its own
  audience (`server/bot-visibility.ts:306-313`, `:321-326`). So a person
  can read in that room the words of a bot that is not shared with them.
- **A Lead makes Leads.** The people list is the only input, and the
  `lead` flag is part of it. No rule stops a Lead from making another
  person a Lead (`server/routes/sidebar-sections.ts:18-31`, `:105-116`).
- **A Lead writes text that goes into each prompt.** The brief, the
  names and roles of the people list and the soul default are typed by a
  Lead and go into system prompts as typed
  (`server/section-context.ts:389-401`, `:412-417`, `:459-463`).
- **A default room is two writes.** The room is made, then its floor is
  set in a second write (`server/default-groups.ts:90-103`). A crash
  between the two leaves a department room with no floor.
- **The cross mark stays.** `crossDepartment` is set when a room is made
  (`server/index.ts:3550`; `server/default-groups.ts:223`) and nothing
  clears it when coordination goes off later.
- **The team room is made before the access check.** For the team room
  "Everyone", `POST /api/groups/default` runs `ensureDefaultGroup` first
  (`server/routes/groups.ts:82`) and answers 403 after it, when the caller
  cannot see the result (`:84-85`). So a member who cannot see each bot
  still makes or syncs the room.
- **A bad file removes all department access.** A read of a bad
  `section-contexts.json` gives an empty file, so no person gets access
  from a department until the file is fixed
  (`server/section-context.ts:97-151`, `:147-150`). This fails closed.

**Corrections of older lines.** Each corrected line has the mark
"(changed in v0.1.193)".

- Section 1, "Department" and "Reach", and 3.1 point 1: the audience that
  reach compares is now `audienceOf` on a Team Cloud.
- 3.13 point 2: a Lead can now move a bot that the Lead can edit into the
  department.
- 3.11: the inherited apps compare `audienceOf` (`server/inherited-apps.ts:25`).
- Section 9: "Who may call `PUT /api/sidebar-sections/order`" is closed.
  The path is not in `CLIENT_ALLOW`, so `requiredScope` gives "admin"
  (`server/request-auth.ts:512-516`, `:564-571`), and a session without
  that scope gets 403 (`:735-737`).
- 2.1: `server/section-context.ts` has 463 lines (was 170),
  `server/routes/sidebar-sections.ts` 234 (was 100) and
  `server/peer-roster.ts` 500 (was 443). The lines of `canReach` are
  `server/peer-roster.ts:142-144` at `b73c43d5e` and at `eb9059671`:
  the range moved no line of that function. The older citation
  `:124-128` is not at `b73c43d5e`.

**Relation to `changelog.md`.** This range reverses in part the row
"Features that lived for days or weeks" of section 6: departments
(v0.1.125) became "Departments are folders now, not walls" (v0.1.128). On
a Team Cloud a department's people list now narrows or widens reach. It
also adds to "A secret or an access right in the wrong place" of section
5 (the cross room, the Lead powers), and `1ac2220a4c` closes two holes of
that kind in the same release: the words of a confined thread no longer
reach an inbox by a tag (`server/host/team-messages.ts:250`), and the
owner of a room thread that the caller cannot see is no longer set
(`server/routes/channels.ts:281`).

## Changes up to `26a102f16` (v0.1.195)

Each line number in this section is at `26a102f16` (the tag v0.1.195),
unless it names another commit. This file was read before at
`eb9059671`. One reader read the commits `c781add36b`, `7f492baf24`,
`351b0d1471` and `97d335bfb6` in full (all backend files and tests). It
read only the range change of the other cited files. `git tag --contains`
gives v0.1.194 for the first three commits and v0.1.195 for `97d335bfb6`.
`server/index.ts` (15000 lines and more) was read in ranges only. The work
handed across the department bridge is in
[`bot-coordination.md`](bot-coordination.md) "Changes up to `26a102f16`".
This section gives only what changes departments, reach and authority.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A department rule decides how bots of two departments reach each other on their own: `"open"` (all bots), `"chiefs"` (only through the Chiefs) or `"closed"` (not at all). It is the field `reach` of the coordination record. An absent field is `"open"` | `c781add36b` | v0.1.194 | `packages/phone-protocol/src/departments.ts` (`DepartmentReach`, `DEPARTMENT_REACHES`); `server/section-context.ts:63`; `server/routes/sidebar-sections.ts:34-35` | 1, 3.1, 4 |
| The rule is one pure function `departmentWall(from, target, reach, bots)`. It gives `"closed"`, `"through-own-chief"`, `"through-their-chief"`, `"no-chief"` or null | `c781add36b` | v0.1.194 | `shared/department-reach.ts:73`, `:78-90` | 3.1 |
| These pairs are never walled: a bot outside any department, two bots of one department, the person's own default bot, a Chief that a person owns with that person's bots, and a Chief in charge of the other department | `c781add36b` | v0.1.194 | `shared/department-reach.ts:78-85` | 3.1 |
| A Chief is "in charge of" a department when nobody owns it and the department is its own or is in `managedSections`. A hidden Chief does not count. A department with no Chief "speaks for itself": each of its bots may reach a Chief | `c781add36b` | v0.1.194 | `shared/department-reach.ts:14-19`, `:21-28`, `:31-34` | 3.1 |
| `canReach` adds the department rule after the audience check. The roster, the name lookup and the refusals all follow | `c781add36b` | v0.1.194 | `server/peer-roster.ts:154-156`, `:162-172`, `:197`, `:278` | 1, 3.1 |
| The rule lives in a module variable that the server sets at start. While it is not set, `canReach` allows (`?? true`) | `c781add36b` | v0.1.194 | `server/peer-roster.ts:141-148`, `:155`; `server/department-wall.ts:101-111`; `server/index.ts:3686` | 3.1 |
| The comment "Departments are folders, not walls" over `canReach` is gone. The doc line now says: "the bots' audiences, then the team's department rule, decide reach; reaching a bot grants no authority over it" | `c781add36b` | v0.1.194 | `server/peer-roster.ts:153` | 1 |
| A Team Cloud with no rule gets one at start, and the server saves it: `"open"` when the team already has departments, `"chiefs"` when it has none. Off a Team Cloud nothing is saved | `c781add36b` | v0.1.194 | `server/department-wall.ts:95-98`, `:101-111` | 3.13 |
| `PUT /api/sidebar-sections/coordination` takes `reach`. A body without it keeps the stored rule. The route stays admin only: it is not in `CLIENT_ALLOW` | `c781add36b` | v0.1.194 | `server/routes/sidebar-sections.ts:135-142`, `:138`; `server/request-auth.ts:535-539` | 3.13 |
| The system prompt of a bot in a department gets one line about the rule, at the end of the department directory | `c781add36b` | v0.1.194 | `server/department-wall.ts:82-89`; `server/section-context.ts:415`, `:469`; `server/index.ts:8127` | 3.14 |
| The overview of a bot says who it works with while a rule limits it | `c781add36b` | v0.1.194 | `server/department-wall.ts:75-80`; `server/bot-overview.ts`; `server/index.ts:3010` | 3.1 |
| A Team Cloud reads the team's coordination rules from the signed rules of its admin portal: a floor (`reach` "chiefs" or "closed"), one-way department blocks, and for each bot `only`, `never` and `also` lists | `7f492baf24` | v0.1.194 | `server/cloud-team-policy.ts:40`, `:72`; `shared/department-reach.ts:38-46` | 3.1, 4 |
| The team runs the stricter of the app's rule and the floor | `7f492baf24` | v0.1.194 | `shared/department-reach.ts:50-51`; `server/department-wall.ts:20-22` | 3.1 |
| Blocks, `only` and `never` hold everywhere: in one department, in a room, for a Chief and for the person's own default bot. `also` lets a bot past the department rule only, and never past the bridge between two audiences | `7f492baf24` | v0.1.194 | `shared/department-reach.ts:57-66`, `:68-69`; `server/department-wall.ts:24-25`, `:47-51`; `server/host/room-access.ts:35-36` (corrected in batch 23: it said `:37-38`) | 3.1 |
| Kept rules never lapse, because they only restrict. `also` widens, so it holds only while the admin portal confirmed the rules in the last 15 minutes | `7f492baf24` | v0.1.194 | `server/team-coordination-rules.ts:20-27`; `server/cloud-team-policy.ts:4-6`, `:34`, `:193`, `:197` | 3.1 |
| Each check-in names what this version reads (`supports`). The roster of departments and bots goes only when the portal asks for it (`wants: ["roster"]`): names, department and a Chief mark, no hidden bot, no default bot of a person, nobody's address | `7f492baf24` | v0.1.194 | `server/cloud-team-policy.ts:60`, `:129-136`, `:189`, `:256`; `server/department-wall.ts:116-124`; `server/team-coordination-rules.ts:5-10` | 4 |
| The meta of the departments carries `ruleFloor`. A person who sees only some departments still sees the rule and the floor | `7f492baf24` | v0.1.194 | `server/section-context.ts:390-391`; `packages/phone-protocol/src/departments.ts` (`filterDepartmentMeta`) | 4 |
| The roster also names the AI models that the bots can run on: engine (driver kind), model id and label, at most 200. Only on a Team Cloud. The list is read in the background, so the first check-in can have none | `97d335bfb6` | v0.1.195 | `server/team-coordination-rules.ts:5-10`, `:29-35`; `server/cloud-team-policy.ts:61`, `:135`; `server/index.ts:15019` | 4 |
| The default room "Everyone" seats only bots that everyone sees. A room "Everyone" that an older version narrowed gets the name "... (earlier)", and a new one takes its place. The new room clears `crossDepartment` | `f14e7def1e` (not owned here, range change only) | v0.1.194 | `server/default-groups.ts:111-121`, `:122-126`, `:130`, `:140`, `:157` | 3.4 |
| A department default holds at most 100 MCP servers (was 50) | `b13a408317` (range change only) | v0.1.195 | `server/mcp-registry.ts:117`; `server/routes/sidebar-sections.ts`, `server/section-context.ts` (`defaultsBodySchema`, `departmentBotDefaultsSchema`) | 3.7 |
| In `propose_team_setup`, the `mcpServers` list of an update holds at most `MAX_MCP_SERVERS_TOTAL` (100) names. It was 20. The limit of 20 servers for each bot is gone | `b13a408317` (range change only) | v0.1.195 | `server/drivers/agents-catalog.ts:417`; `server/mcp-registry.ts:117` | 3.7 |

**A hand-off to another department, step by step (rule "chiefs").**

1. The bot calls `coordinate_bots`. The route `coordinateHere` resolves
   each name or id with `resolveTeammate` (`server/index.ts:13459`).
2. `resolveTeammate` finds the target among the bots that the sender cannot
   reach (`server/peer-roster.ts:278`). It returns the error of
   `reachRefusal` (`:162-172`).
3. `reachRefusal` asks the department rule first (`:164`). The text comes
   from `refusal` (`server/department-wall.ts:55-73`): "Finder is in
   Research, and departments on this team reach each other through their
   Chiefs, so nothing was sent. Hand it to Atlas instead, who is in charge
   of Engineering, and say what you need from Research."
4. The route answers 403 with that text (`server/index.ts:13460`). The bot
   gets it as the tool error.
5. A second check runs when the work is placed, starts and reports:
   `reachProblem` (`server/host/room-access.ts:34-42`). The team's own
   rules come first (`:35-36`). The department rule is skipped only when
   the sender is a member of the room of the hand-off (`:37-38`).
   (Corrected in batch 23. These lines said `:34-43`, `:37-38` and
   `:39-40`. The file has no diff from `26a102f16` to `68e42e6e61`.)
6. The window shows a row "Couldn't reach ..." with
   `handoffRefused.reason` "department" or "rules"
   (`server/host/handoff-sent.ts:49-55`).

**Where each name of a refusal comes from.** The target name, the two
department names and the Chief name come from the stored bot records,
through `peerName` (`server/department-wall.ts:18`, `:34-37`, `:39-42`,
`:60`). The text of the team's rules uses the bots' own departments, not a
text of the portal (`:26-33`). The refusal goes back into the turn of the
sender, not into a delegated turn. So this range adds no path from model
output to the opening text of a delegated turn. But the refusal tells the
bot to hand the work to the Chief "and say what you need". That next call
is an ordinary `coordinate_bots` call, and its `message` (model output)
opens the Chief's turn, as before this range
([`bot-coordination.md`](bot-coordination.md) 3.9, 3.13).

**The refusal type.** Inside the server the reason is typed: `DepartmentWall`
(`shared/department-reach.ts:73`) and `"never" | "only" | "blocked"`
(`:57`). The bot gets a plain string with HTTP 403. The window gets
`reason`, which `refusalReason` computes again when the row is written
(`server/peer-roster.ts:187-190`; `server/host/refused-handoffs.ts:50`).

**Gaps (read from the code, not run).**

- **The rule fails open while it is not set.** `canReach` ends with
  `departmentWall?.allows(from, target) ?? true`
  (`server/peer-roster.ts:155`). The server sets the rule at
  `server/index.ts:3686`. Code that runs before that line, or a test that
  does not set it, sees no wall.
- **Two fields say "chiefs".** `coordination.mode` "all" or "chiefs" is
  the bridge between two audiences (v0.1.193). `coordination.reach` is
  the new rule. Both are in one record and one route
  (`server/routes/sidebar-sections.ts:34-38`).
- **A room opens the rule, also a room that a Chief made.** The comment
  says "a room people put them both in" (`server/host/room-access.ts:32`),
  but the code checks only that the sender is a member (`:37-38`). A
  Chief can make a room with each bot that it reaches
  (`server/index.ts:13990-13991`). Under "chiefs" a Chief reaches another
  department's Chief. So a Chief can put its specialist and that Chief in
  one room, and the specialist then hands work to that Chief directly.
- **The reason in the row can differ from the refusal.** It is computed
  again later (see above). A rule change between the two gives a wrong
  reason.
- **A rule change tells nobody.** The hook `coordinationChanged` still has
  no value in `server/index.ts` (no match at `26a102f16`). A hand-off
  that runs can then fail at its report (step 5 above).

**Relation to `changelog.md`.** Section 6, row "Departments", gets one
more step: walls (v0.1.125), folders (v0.1.128), people (v0.1.193), and
now walls again through the Chiefs (v0.1.194). A new Team Cloud starts
with "chiefs". This is the fourth change of direction for departments.

### Lines that moved

The section "Changes up to `eb9059671`" gives lines at `eb9059671`. These
are the same text at `26a102f16`. A line with "changed" has new text.

| What | At `eb9059671` | At `26a102f16` |
|---|---|---|
| The file shape of `section-contexts.json` | `server/section-context.ts:34-48` | `:38-52` |
| Department defaults schema | `server/section-context.ts:63-72` | `:68-77` |
| A bad file reads as no departments | `server/section-context.ts:97-151`, `:147-150` | `:102-156`, `:152-155` |
| The cache of the people | `server/section-context.ts:278-292` | `:283-297` |
| Defaults read and write | `server/section-context.ts:341-365` | `:346-370` |
| The brief in the prompt | `server/section-context.ts:389-401` | `:396-408` |
| The department directory | `server/section-context.ts:404-463` (`:412-417`, `:459-463`) | `:411-472` (`:420-425`, `:467-472`); the rule line at `:469` (changed) |
| `audienceOf` | `server/department-access.ts:108-116` | `:116-124` |
| Who manages a department | `server/department-access.ts:121-130` | `:129-138` |
| `departmentPlusPeople` | `server/department-access.ts:95-105` | `:103-113` |
| `canReach` | `server/peer-roster.ts:142-144` | `:154-156` (changed: the department rule) |
| The comment "folders, not walls" | `server/peer-roster.ts:140-141` | gone (changed); see `:153` |
| `reachRefusal` | `server/peer-roster.ts:152` | `:166` (changed: the rule is asked first at `:164`) |
| The personal reach of the bridge | `server/host/personal-reach.ts:41-42`, `:56`, `:74`, `:80`, `:100` | `:46-47`, `:66`, `:86`, `:92` (changed), `:119` |
| The list of the people routes | `server/request-auth.ts:512-516` (`:515`) | `:535-539` (`:538`) |
| `requiredScope` | `server/request-auth.ts:564-571` | `:587-594` |
| The editor fields | `server/request-auth.ts:610-616`, `:630-634` | `:633-639`, `:653-657` |
| `POST /api/groups/default` in `CLIENT_ALLOW` | `server/request-auth.ts:440` | `:462` |
| The people routes | `server/routes/sidebar-sections.ts:105-116` (`:109`), `:117-132`, `:133-141`, `:174-199` (`:183-185`) | `:107-118` (`:111`), `:119-134`, `:135-143` (changed: `reach`), `:176-201` (`:185-187`) |
| The people list schema | `server/routes/sidebar-sections.ts:18-31` | `:19-32` |
| Default groups | `server/default-groups.ts:110-180`, `:194-235`, `:223`, `:228-231` | `:111-181` (changed: "Everyone"), `:195-236`, `:224`, `:229-232` |
| Room visibility | `server/bot-visibility.ts:306-313`, `:321-326`, `:471` | `:307-314`, `:322-327`, `:472` |
| Skills library audience | `server/host/skills-library.ts:137-149` | `:140-152` |
| Tag line of a confined thread | `server/host/team-messages.ts:250` | `:274` |
| Owner of a room thread | `server/routes/channels.ts:281` | `:292` |
| Default groups routes | `server/routes/groups.ts:62-110`, `:82` | `:64-112`, `:84` |
| `useDefaults: false` | `server/new-bot-defaults.ts:144` | `:145` |
| `server/index.ts` | `:954`, `:1184-1196`, `:3550`, `:3688`, `:8134`, `:11941`, `:12003` | `:955`, `:1185-1197`, `:3548`, `:3686` (changed), `:8127` (changed), `:11939`, `:12001` |

**Lines that moved in the engine and settings files.** The reader of
the engine files mapped each line of these files that this file cites,
from `eb9059671` to `26a102f16`. It used `git diff` and checked each
line that did not change by its text. Use the new line only where the
citation was at `eb9059671`. A citation at an older commit stays
correct for that commit.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/section-context.ts` | `:12-26` | `:14-30` |
| `server/section-context.ts` | `:13-29` | `:15-33` |
| `server/section-context.ts` | `:34-48` | `:38-52` |
| `server/section-context.ts` | `:27-28` | `:31-32` |
| `server/section-context.ts` | `:113-124` | `:118-129` |
| `server/section-context.ts` | `:63-72` | `:68-77` |
| `server/section-context.ts` | `:389-401` | `:396-408` |
| `server/section-context.ts` | `:404-463` | `:411-472` |
| `server/section-context.ts` | `:341-365` | `:346-370` |
| `server/section-context.ts` | `:278-292` | `:283-297` |
| `server/section-context.ts` | `:412-417` | `:420-425` |
| `server/section-context.ts` | `:459-463` | `:467-472` |
| `server/section-context.ts` | `:97-151` | `:102-156` |
| `server/section-context.ts` | `:147-150` | `:152-155` |
| `server/section-context.ts` | `:121-122` | `:126-127` |
| `server/section-context.ts` | `:80-83` | `:85-88` |
| `server/direct-apply.ts` | `:1-5` | `:1-6` |
| `server/direct-apply.ts` | `:17-20` | `:18-21` |
| `server/drivers/agents-catalog.ts` | `:120-121` | `:123-124` |
| `server/drivers/agents-catalog.ts` | `:773` | `:783` |
| `server/drivers/agents-catalog.ts` | `:906` | `:913` |
| `server/drivers/agents-catalog.ts` | `:381-383` | `:384-386` |
| `server/drivers/agents-catalog.ts` | `:350-373` | `:353-376` |
| `server/drivers/agents-catalog.ts` | `:415-421` | `:418-424` |
| `server/routes/sidebar-sections.ts` | `:45-59` | `:47-61` |
| `server/routes/sidebar-sections.ts` | `:105-116` | `:107-118` |
| `server/routes/sidebar-sections.ts` | `:109` | `:111` |
| `server/routes/sidebar-sections.ts` | `:174-199` | `:176-201` |
| `server/routes/sidebar-sections.ts` | `:183-185` | `:185-187` |
| `server/routes/sidebar-sections.ts` | `:133-141` | `:135-143` |
| `server/routes/sidebar-sections.ts` | `:117-132` | `:119-134` |
| `server/routes/sidebar-sections.ts` | `:18-31` | `:19-32` |
| `server/routes/sidebar-sections.ts` | `:54-97` | `:56-99` |
| `server/routes/sidebar-sections.ts` | `:42` | `:44` |
| `server/routes/sidebar-sections.ts` | `:63` | `:65` |
| `server/routes/sidebar-sections.ts` | `:51-55` | `:53-57` |
| `server/new-bot-defaults.ts` | `:144` | `:145` |
| `server/drivers/agents-call.ts` | `:503-509` | `:469-475` (corrected in batch 23) |
| `server/drivers/agents-call.ts` | `:539-543` | `:504-508` |
| `server/drivers/agents-call.ts` | `:512` | `:478` (corrected in batch 23) |

The text of these cited lines changed in this range: `server/direct-apply.ts:1-4`, `server/drivers/agents-catalog.ts:748`, `server/drivers/agents-catalog.ts:384-414`, `server/drivers/agents-call.ts:177-189`. Batch 23 checked them at `68e42e6e61` (section "Changes up to `68e42e6e61` (v0.1.198), batch 23").

These citations name more than one range, and the map did not move
them: `server/section-context.ts:12-26, 76-79`.

**Facts from other worktrees of batch 20.** Each line in this list is at
`26a102f16`.

- **"Everyone" with no bot is a room for people.** The room "Everyone"
  with no bot that everyone sees stays visible, as a room for people
  alone. Each other room with no bot that the viewer knows stays hidden
  (`server/bot-visibility.ts:289-290`; `f14e7def1e`, v0.1.194).


## Changes up to `2bd09a761d` (v0.1.197)

Each line number in this section is at `2bd09a761d` (the tag v0.1.197).
This update read only the commits of the range `26a102f16..2bd09a761d`
that this worktree owns (first tag v0.1.196). No commit of them changes a
team rule, a Chief tool or a department rule.

1. **Stand-ins of a linked place.** The private field `home` of a stand-in
   bot now has the kind `"computer" | "cloud" | "server"`
   (`server/store.ts:157`). It is still not sent on the wire. The
   wrapper is `server/host/bot-link-host.ts:73-82` (it was `:69-78` at
   `26a102f16`, because 4 lines were added at `:24-27`).
2. **Where a bot lives.** A bot reads the bots of a linked server as "on
   this computer" (`server/host/linked-roster.ts:106-107`). A far Chief is
   the person's Chief only while this place dials no place, and only from
   a computer (`:92`, `:98-103`). The details are in
   [`bot-coordination.md`](bot-coordination.md), "Changes up to
   `2bd09a761d`".
3. **The list of own places** (`195b34604c`) is a desktop list behind the
   flag `features.allPlaces`. It changes no team rule. See
   [`app-settings.md`](app-settings.md).
4. **Lines that moved.** `server/bot-link/both-places.ts` does not change.
   `server/index.ts`: lines 717 to 916 and lines from 7669 move by +1, for
   the citations at `26a102f16` only. `server/routes/bot-patch.ts`: lines 7
   to 245 move by +1, lines from 246 by +24 (a commit of another
   worktree). `server/host/outside-lineage.ts`: lines 8 to 148 move by +1,
   lines from 149 by +7.

## Changes up to `68e42e6e61` (v0.1.198)

Each line number in this section is at `68e42e6e61` (the tag v0.1.198).
This update read only the commits of the range `2bd09a761d..68e42e6e61`
that this worktree owns (first tag v0.1.198). No commit of them changes a
team rule, a Chief tool or a department rule. Three facts touch this file.

1. **A room member of another place takes no turn for a far member's
   words.** When a member from place A names a member that lives in place
   B, the member of B takes no turn. The room shows a line under that
   member: "A bot from another place asked for this, and what one place
   asks is not passed on to another. Ask this bot yourself."
   (`server/host/bot-link-rooms.ts`, `memberTurn(…, from)` in the diff of
   `2bd1249da9`; `server/bot-link/owner-lineage.ts:79-85`). A turn here
   that a far member's words started runs confined as the work of that
   place does (`server/bot-link/far-side.ts:196-201`). The key of the
   place comes from the stand-in's private `home.place`
   (`server/host/bot-link-host.ts:85`; `server/index.ts:3845`,
   `farSide: speaker.home?.place ?? ""`). The rows are in
   [`remote-bots.md`](remote-bots.md), "Changes up to `68e42e6e61`".
2. **A place's name in a line of the app.** The lines that a confined turn
   reads now name the far place. The name is cut to letters, digits,
   spaces and `._'-`, at most 60 characters, before a bot reads it
   (`server/bot-link/far-side.ts:50-51`). This is a second form of item 18
   of section 8 ("Names from another place are data"): the reference
   cleans the name, but it still builds the sentence with the name in it
   (`:56-63`).
3. **Speaker labels** (`b560c267e2`). On a server of one's own the chat now
   names the lines of each person once someone other than the owner has
   signed in. The owner reacts as `"user"` on each device
   (`server/workspace-people.ts:14-16`, `:31-35`). This changes no team
   rule. The details are in [`headless-server.md`](headless-server.md).
4. **Lines that moved.** The stand-in wrapper `server/host/bot-link-host.ts:73-82`
   (at `2bd09a761d`) is now `:77-86`. `server/host/linked-roster.ts` and
   `server/bot-link/both-places.ts` do not change. `server/index.ts`:
   lines 862 to about 2650 move by -2, and lines from about 7494 move by
   -1 or -2, for the citations at `2bd09a761d` only.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. Batch 23 read no new range. It applied the
notes that the readers of batches 20, 21 and 22 left for this file, and it
checked each one against the code at `68e42e6e61`. Some notes were
already in this file. The facts below are the rest.

1. **A Chief reaches the bots of its own department across two audiences**
   (`f14e7def1e`, v0.1.194). While department coordination is on, a Chief
   and a bot of its own department may reach each other, also when the
   two bots are shared with different people. Two other bots of one
   department that are shared with different people stay apart
   (`packages/phone-protocol/src/departments.ts:190-207`, the clause at
   `:201`). This is the bridge of v0.1.193, so it passes the personal
   reach with no person check: `crossDepartment` is
   `canCoordinateAcrossDepartments(...) && allowsByDepartment(...)`
   (`server/index.ts:3686`), and `listed` is
   `(reaches(...) && personBehind(...)) || crossDepartment(...)`
   (`server/host/personal-reach.ts:65-66`). The details of the hand-off
   are in [`bot-coordination.md`](bot-coordination.md), "Changes up to
   `26a102f16`", item 6. Plan P1275 has the new fact.
2. **Two named refusals.** `departmentWallRefusal` gives the text of the
   department rule (`server/peer-roster.ts:176-178`). `teamRuleRefusal`
   gives the text of the team's own rules (`:181-183`). Both give null for
   the bot itself and for a hidden bot. `refusalReason` uses the two
   (`:187-190`). The room check calls them in this order: the team's rules
   first (`server/host/room-access.ts:35-36`), then the department rule,
   which a member of the room skips (`:37-38`).
3. **A refused hand-off shows a row.** `refusedRow` builds the row
   "Couldn't reach ..." with `handoffRefused` (`server/host/handoff-sent.ts:49-56`).
   `settled` writes one row for each named bot that the sender cannot
   reach, after a `coordinate_bots` call that failed
   (`server/host/refused-handoffs.ts:56-61`; `server/index.ts:2767`,
   `:13651`). The row is not written when the personal reach lists the
   pair (`server/index.ts:2767`, `showRefused`).
4. **A one-way hand-off says if it is queued** (`8c372723c1`, v0.1.194).
   `coordinateResultMessage` gives "Sent one way", "Sent one way, and some
   work is queued" or "Queued one way" from the delivery outcomes
   (`server/host/teammate-prompts.ts:33-41`). The details are in
   [`bot-coordination.md`](bot-coordination.md), "Changes up to
   `26a102f16`".
5. **Who opens a department's own group** (`f14e7def1e`, v0.1.194). Only
   the owner, an admin or a person on the people list of that department
   (`server/department-access.ts:85-91`). Somebody who only sees a bot of
   the department gets 404 "No such department"
   (`server/routes/groups.ts:73-74`).
6. **The default room "Everyone" with no bot.** It stays visible as a
   room for people alone (`server/bot-visibility.ts:289-290`). The section
   "Changes up to `26a102f16`" has the rest of the change to "Everyone".
7. **The access gate reads one routine or one run** (`464a8dcacc`,
   v0.1.198). The gate of a member request gets the routine with
   `heldRoutineOf` and the run with `runOf`, not a scan of all routines
   and runs (`server/host/bot-access-gate.ts:127-128`). It uses them only
   for the target bots (`:72-73`, `:83`). There is no change of behaviour.
   One import line moves the file by one line after `:12`.
   `setupCardRefusal` is now `:97-101` and `cardRefusal` is `:131-136`
   (`:95-99` and `:129-134` at `fa1a92378`, in the section "Changes up to
   `fa1a92378`").
8. **A team move-in finds one routine** (`464a8dcacc`, v0.1.198).
   `server/team-move-in.ts` has 281 lines (280 when section 2 read it). A
   routine that another bot holds, and a routine to turn on, are found
   with `routineWhereOf` (`:159`, `:253`). There is no change of behaviour.
9. **The start marks of outside work are saved in one write**
   (`5ccd26e9ad`, v0.1.196). `settle` marks each thread that outside work
   ran in, at each start. It now writes all marks in one batched save of
   the bots (`server/host/outside-lineage.ts:149-153`). A failed save keeps
   the marks in memory, and the next save of the bots writes them
   (`server/save-batch.ts:41-52`, the catch at `:47-50`). Before, a failed save threw out of the
   start. (Removed in v0.1.201: at `3597bf62b6` the outside marks, `mark`,
   `carry` and `settle` are gone. See "Changes up to `3597bf62b6`", item
   2.)
10. **The cites that nobody checked at `26a102f16`.**
    - The comment of `server/direct-apply.ts` is now `:1-6`. It still names
      one exception to "applies at once", a Cloud home turn that its owner
      did not drive (`:3`). It now adds "all but the bot's own learned-skill
      writes" (`:4-5`). So the gap "A stale comment" of the section
      "Changes up to `fa1a92378`" still holds.
    - The action list of `skill_manage` is
      `server/drivers/agents-catalog.ts:754`. It now has `patch` and
      `rename` beside `teammates`. A bot with no Chief level does not see
      `teammates` (`:912-913`).
    - `propose_team_setup` is `server/drivers/agents-catalog.ts:393-423`.
      The limit of its `mcpServers` list is `:417`.
    - The text "Applied the requested team setup ... No additional
      confirmation is needed" is built in
      `server/drivers/agents-proposal-result.ts:19`, and the proxy calls it
      at `server/drivers/agents-call.ts:475` (`c9de4d9379`, v0.1.194).
11. **Lines that moved in the engine files.** Two rows of the map in the
    section "Changes up to `26a102f16`" were one line off, and batch 23
    corrected them there. `server/drivers/agents-call.ts` lost one line at
    `:82` after `26a102f16`, so each line below it moves by -1.

| What | At `26a102f16` | At `68e42e6e61` |
|---|---|---|
| The call of `propose_team_setup` with `{fromBotId, fromThreadId, plan}` | `agents-call.ts:469-475` | `:468-474` |
| "One review card is visible" | `agents-call.ts:478` | `:477` |
| "Created @X in ... Assign work with coordinate_bots." | `agents-call.ts:504-509` | `:503-508` |
| The filter that hides `teammates` | `agents-catalog.ts:912` | `:912` (no change) |

`server/drivers/agents-catalog.ts`, `server/section-context.ts`,
`server/routes/sidebar-sections.ts`, `server/new-bot-defaults.ts`,
`server/direct-apply.ts`, `server/peer-roster.ts`,
`server/department-access.ts`, `server/default-groups.ts` and
`server/host/room-access.ts` have no diff from `26a102f16` to
`68e42e6e61`. So their lines in the section "Changes up to `26a102f16`"
hold at `68e42e6e61`.

## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684` (upstream main,
2026-12-07), unless it names another commit. Batch 24 read one commit of
the range `68e42e6e61..741b0e8684` for this file: `900da38195`
(2026-12-06, "fix(team-setup): name where a plan is wrong and what that
level takes"). It changes only the text of a refusal of a bad plan. It
changes no team rule, no Chief tool and no department rule. The lines of
`server/index.ts` and `server/tool-schema-profile.ts` in this section
moved at `551b3a887f`: see "Changes up to `551b3a887f`", items 5 and 6.

1. **A refusal of a bad plan names where the mistake is.** `prepare`
   parses the plan with `planSchema.safeParse` and throws a
   `TeamSetupError` with `planProblem(...)` (status 400) when the parse
   fails (`server/team-setup-requests.ts:243-245`). `planProblem` takes
   only the first Zod issue (`:58`). It always puts the path first, for
   example `operations.0.fields: ` (`:60`). Then it adds the Zod message.
   Then, for some issue codes, it adds "It takes <keys>." (`:61-63`):
   - `unrecognized_keys` (a key that the object does not take): the keys
     of that object.
   - `invalid_union` (a wrong `action`) and `invalid_type` (a missing
     object or value): the keys of that object, or else the keys of the
     object that holds it.
   - other codes, for example a department name over 60 characters: the
     path and the message only.
2. **Which keys each level takes.** `takenKeys(path)` names the keys of
   four levels (`:46-53`):

   | Level | Text after "It takes" |
   |---|---|
   | the plan (empty path) | `reason, newTeams, operations` (from `planSchema.shape`) |
   | one operation (`operations.N`) | `action, key (create) or botId (update), fields` |
   | `fields` | `chiefOfStaff, name, title, description, soul, soulAppend, cwd, section, modelSelection, mcpServers` (from `fieldsSchema.shape`) |
   | `modelSelection` | `instanceId, model, effort, variant` |

   For any deeper path it gives no list. Before this commit, only
   `unrecognized_keys` got the path and the list. A wrong `action` gave
   only "Invalid discriminator value", and a missing `fields` gave only
   "expected object, received undefined", with no path (commit message of
   `900da38195`).
3. **Why: the Chief may see a short schema.** The commit message says
   that a Chief on Antigravity sees the operations of
   `propose_team_setup` "collapsed to a bare object" (the Gemini schema
   budget). The code shows when that can happen. The tool lists of that
   engine share a byte budget, 55,000 bytes for the Antigravity CLI
   (`server/tool-list-budget.ts:19`), because the CLI drops the largest
   tools past about 58,700 bytes (`:1-11`). When the lists of a session
   pass their share, the server shortens the schemas. Its third step
   collapses deep fields into typed placeholders
   (`server/tool-schema-profile.ts:392-399`, the step at `:428`). The
   server still checks each call against the full schema
   (`server/tool-list-budget.ts:9`). The collapse is not the normal state:
   the golden list of that engine shows `propose_team_setup` with all its
   nested keys, `fields` and `modelSelection` too
   (`server/drivers/agents-catalog-goldens/antigravity-cli.tools-list.json:695-770`).
   So only when the lists are shortened, for example with more servers of
   the person, is the refusal text the only place where the Chief learns
   the shape. The full schema of `propose_team_setup` is still
   `server/drivers/agents-catalog.ts:393-423` (no line change in the
   range).
4. **How the text reaches the Chief.** The proxy sends the plan to
   `POST /api/internal/team-setup-requests`
   (`server/drivers/agents-call.ts:468-474`). The route calls `submit`
   (`server/index.ts:13245-13258`), and `submit` calls `prepare`
   (`server/team-setup-requests.ts:305`). `propose` calls `prepare` too
   (`:302`). `completedProposalResult` puts an `error` string into "The
   request for the requested team setup did not complete successfully.
   <error> ... Address the reported blocker rather than repeating the
   request" (`server/drivers/agents-proposal-result.ts:11`, `:16-17`).
5. **Tests.** `server/team-setup-requests.test.ts:246-257` checks five
   cases: a wrong key `kind` in place of `action`, a missing `fields`, a
   missing `modelSelection.model`, a missing `reason`, and a `section` of
   61 characters (a path, no list). The older case at `:243-244` stays:
   `Unrecognized key: "teams". It takes reason, newTeams, operations.`
6. **The model check of a plan already refuses a bad effort.** The plan
   checks each `modelSelection` with `validateModel`
   (`server/team-setup-requests.ts:169`), which is `validateModelProposal`
   (`server/index.ts:3832-3842`, `:9062`). It calls
   `checkedModelSelection(selection, undefined, true)` (`:3833`). That
   function refuses an effort that `offeredEffortLevels` does not list:
   `effort "<x>" is not offered by this bot's engine`
   (`server/index.ts:2599-2602`). So a Chief's plan was already safe from
   the partial apply that `8ca8c84cb8` fixed in `team apply` (see
   [`team-export.md`](team-export.md), "Changes up to `741b0e8684`").
7. **The problem types of `changelog.md` section 5.** The change adds no
   state, so nothing is done two times, lost, or lost at a restart. It
   removes no earlier feature: it extends the `unrecognized_keys` text.
   A loop of wrong calls is now shorter, because the Chief learns the
   shape from the refusal. But one refusal names only the first problem
   (`:58`), so a plan with three mistakes takes three calls.
8. **Lines that moved.** `server/team-setup-requests.ts` has 530 lines
   (519 in section 2.1). From `68e42e6e61` to `741b0e8684` the file grows
   by 7 lines, all in `:46-64`. So a cite at `68e42e6e61` after `:45`
   moves by +7. `server/team-setup-requests.test.ts` has 823 lines, +12
   after `:245`. Commits of other groups in the range move lines of other
   files that this file cites. None changes a team rule:
   - `server/section-context.ts`: `departmentKeys` is new at `:172-178`
     (`2d13d4193d`, a skill for a department). A cite after `:171` moves
     by +8.
   - `server/routes/bot-patch.ts`: +1 after `:47`, +21 after `:653`.
   - `server/request-auth.ts`: +5 after `:337`, +1 after `:413`, +3 at
     `:577`.
   - `server/bot-moves.ts`: `back(botId, team)` now refuses a bot whose
     move went to another place than the one that ended (`:327-333`).
     It is +1 after `:327`.
   - `server/drivers/agents-catalog.ts` and `server/store.ts`: no change
     of line count.
   Each of these cites in older sections names its own commit, so this
   section does not change them.

### Notes from other groups and worktrees (checked at `741b0e8684`)

- A routine for several bots (`botIds`) passes the access checks for its
  added bots. The checks read only `botId`
  (`server/host/visibility-host.ts:114-120`,
  `server/host/team-routines.ts:71-78`, `server/index.ts:14331`). The
  route accepts `botIds` at `server/routine-input.ts:118`. The security
  worktree owns this finding (`security-model.md`). (At `551b3a887f` the
  check is in `server/routes/routines.ts:66-72`, and the gap holds: see
  "Changes up to `551b3a887f`", item 4.)

## Changes up to `551b3a887f` (v0.1.199 and after)

Each line number in this section is at `551b3a887f` (upstream main,
2026-12-08), unless it names another commit. The range
`741b0e8684..551b3a887f` has 37 backend commits, and the tag v0.1.199
(`e096d48b4c`) is inside it. Batch 25 read the range for this file,
backend only. No commit of the range is owned by this file.

1. **No change of a team rule, a Chief tool or a department rule.** This
   command gives no commit:

   ```
   git log --oneline --no-merges --full-history 741b0e8684..551b3a887f -- \
     server/peer-roster.ts server/team-setup-requests.ts server/store.ts \
     server/direct-apply.ts server/chief-level.ts server/chief-of-staff.ts \
     server/department-grants.ts server/host/chief-rooms.ts \
     server/host/delegated-level.ts server/host/teammate-skills-host.ts \
     server/routes/internal-chief-team.ts server/section-context.ts \
     server/routes/sidebar-sections.ts server/department-access.ts \
     server/department-wall.ts shared/department-reach.ts \
     packages/phone-protocol/src/departments.ts \
     packages/phone-protocol/src/team-setup.ts server/default-groups.ts \
     server/host/room-access.ts server/host/personal-reach.ts \
     server/host/bot-access-gate.ts server/inherited-apps.ts \
     server/routes/bots-create.ts server/department-defaults.ts \
     server/new-bot-defaults.ts server/host/outside-lineage.ts \
     server/host/outside-fence.ts server/drivers/agents-catalog.ts \
     server/drivers/agents-call.ts server/drivers/agents-proposal-result.ts \
     server/routes/team-owners.ts server/bot-owners.ts \
     server/routes/bot-patch.ts server/cloud-team-policy.ts \
     server/team-coordination-rules.ts server/bot-visibility.ts
   ```

   So the facts and the lines of the older sections for these files hold
   at `551b3a887f`. No feature of this file is added, removed or reversed
   in the range.
2. **The fence of a read-and-draft run is stricter** (`379ab3015c`,
   v0.1.199). The automations research owns the commit. The fence still
   lets the run reach only six routes of the server, and no route of a
   team set-up, a new bot or a deletion is in that list
   (`server/read-and-draft.ts:35-42`; the check `refusesRoute` is
   `:190-193`). The commit adds two checks of app calls: a checked run
   must name the connected account that its checks read
   (`wrongAccountCall`, `:61-68`, used at `:116`), and a tool name is
   matched in upper case (`mayRead`, `:70-73`). So the facts of 3.6
   ("Unattended turns") and of point 9 of section 8 hold. The run is
   still the only unattended turn that a local server fences.
3. **The bot link** (`d4b921748a`, `34057b388f`, `a33378df64`, all
   behind flags). The remote-bots research owns them. They change the
   pairing of a server of the person's own with My Cloud. They change no
   cited line of this file except one move:
   - `server/bot-link/owner-lineage.ts:79-85` (the room line "A bot from
     another place asked for this ...", item 1 of the section "Changes up
     to `68e42e6e61` (v0.1.198)") is now `:87-93`. The text is the same.
     `d4b921748a` adds `heldToOwner` before it (`:50-56`): the rules of
     what one place sends to another now hold also on a server that the
     person's app linked to My Cloud, whatever that server's own flag
     says. A record that cannot be read counts as such a link. The server
     wires it at `server/index.ts:1401`.
   - `server/host/bot-link-host.ts:77-86` (the stand-in record) and `:85`
     (`home.place`), and `server/bot-link/link.ts:419-421` (a hello keeps
     the name and drops the kind) hold the same text at the same lines.
     `server/bot-link/both-places.ts`, `server/bot-link/far-side.ts`,
     `server/host/linked-roster.ts`, `server/places-elsewhere.ts`,
     `server/routes/places-elsewhere.ts` and `server/own-home.ts` have no
     diff in the range.
   - `server/index.ts:3845` (`farSide: speaker.home?.place ?? ""`, at
     `68e42e6e61`) is now `:3843`.
4. **The routine access checks moved** (`2501e7f04d`). The note of batch
   24 (the section "Changes up to `741b0e8684`", "Notes from other groups
   and worktrees") cites `server/index.ts:14331`. That code is now
   `routineBodyRefusal` in `server/routes/routines.ts:66-72`. It still
   reads only `botId` and `groupId`: `hiddenRoutineTarget`
   (`server/host/visibility-host.ts:114-120`), `teamRoutines.bodyRefusal`
   (`server/host/team-routines.ts:71-78`) and `standInAmong` with
   `[botId]` (`server/routes/routines.ts:69`). The route accepts the
   added bots at `server/routine-input.ts:121` (was `:118`, because
   `379ab3015c` adds three lines at `:114-116`). So the gap of that note
   holds. The security worktree owns it.
5. **Lines that moved in `server/index.ts`** (each checked by its text).
   The diff removes one line net at `:475-476`, so lines from `:477` to
   `:12342` move by -1. It adds 54 lines at `:12342`. `2501e7f04d`
   removes the routes of routines, connectors and a bot's soul and
   history from `:14324` on.
   - The section "Changes up to `741b0e8684`": `:2599-2602` (the effort
     refusal) → `:2598-2601`; `:3832-3842` (`validateModelProposal`) →
     `:3831-3841`, `:3833` → `:3832`; `:9062` → `:9061`; `:13245-13258`
     (`POST /api/internal/team-setup-requests`) → `:13298-13311`.
   - The department rule and the bridge: `:3686` (at `26a102f16` and
     `68e42e6e61`) is now `:3684`. That line starts the department wall
     (`startDepartmentWall`) and holds `crossDepartment: (from, target)
     => canCoordinateAcrossDepartments(...) &&
     departmentWallHost.allowsByDepartment(...)`.
   - At `26a102f16`: `coordinateHere` `:13459-13460` → `:13511-13512`;
     the room tool of a Chief `:13990-13991` → `:14042-14043`; the
     department defaults wiring `:11939` → `:11937`; the default groups
     wiring `:12001` → `:11999`; `createTeamOwners` with `audienceOf`
     `:955` → `:951`; the roster of other places `:8127` → `:8125`.
   - At `68e42e6e61`: `createRefusedHandoffs` `:2767` → `:2765`; the
     `coordinate_bots` send `:13651` → `:13704`.
   - At `238f2c67e`: the profile route
     `POST /api/internal/profile-requests` `:13211-13239` →
     `:13237-13265`.
6. **Lines that moved in other files.**
   - `server/tool-schema-profile.ts`: `db1507639c` adds
     `dropNonStringEnums` (9 lines at `:344-352`, one call at `:362`). So
     `fitToolListForBudget` `:392-399` → `:402-409`, and the collapse step
     `:428` → `:438` (item 3 of the section "Changes up to `741b0e8684`").
     `server/tool-list-budget.ts` has no diff.
   - `server/app-settings/registry-config.ts`: the entry
     `bots.teammateSkills` (`:104-111` at `b73c43d5e`) is `:117-124`. It
     is still a `section` entry, so its tier is still `safe`
     (`server/app-settings/registry.ts` has no diff). So the gap "The
     guarded bot can lift the guard" of the section "Changes up to
     `b73c43d5e`" holds.
   - `server/request-auth.ts`: two lines come in at `:711-714`. No cited
     line of this file at `741b0e8684` moves.

### Notes from other groups and worktrees (checked at `551b3a887f`)

- The batch 24 note on `botIds` and the routine checks: the route moved,
  and the gap holds (item 4). From the security worktree, batches 24 and
  25.
- The collapse step of a nested tool schema is `server/tool-schema-profile.ts:438`
  (item 6). From the engines worktree, batch 25.
- The bridge wiring of `server/index.ts` is `:3684` (item 5). From the
  security worktree, batch 24 (it gave `:3685` at `741b0e8684`).

Files read for this section: the hunks of `server/index.ts`,
`server/request-auth.ts`, `server/read-and-draft.ts`,
`server/routine-input.ts`, `server/tool-schema-profile.ts`,
`server/host/bot-link-host.ts`, `server/bot-link/owner-lineage.ts` and
`server/bot-link/link.ts` from `741b0e8684` to `551b3a887f`;
`server/routes/routines.ts:60-80`, `server/read-and-draft.ts:35-73` and
`:186-193`, and the moved lines by their text.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line number in this section is at `3597bf62b6` (the release v0.1.201,
2026-12-10), unless it names another commit. The range
`551b3a887f..3597bf62b6` has 133 commits, and the release v0.1.200
(`a475ee0999`) is inside it. Batch 26 read the range for this file,
backend only. No commit of the range is owned by this file. The commits
below are owned by other groups. They change lines or facts that this file
cites.

1. **No change of a team rule, a Chief tool or a department rule.** `git log
   551b3a887f..3597bf62b6` on the team files below and on the cited files
   of the list gives eight commits. None of them changes
   `server/peer-roster.ts`, `server/team-setup-requests.ts`,
   `server/section-context.ts`, `server/routes/sidebar-sections.ts`, the
   `department-*` files, the `chief-*` files,
   `server/host/teammate-skills-host.ts`,
   `server/routes/internal-chief-team.ts`, `server/host/room-access.ts` or
   `server/host/personal-reach.ts`. The eight commits change these cited
   files:
   - `server/host/outside-lineage.ts` (`fc917b752e`, v0.1.201): item 2.
   - `server/direct-apply.ts` (`abb4627265`): item 3.
   - `server/drivers/agents-catalog.ts` (`8f23bf6eab`, `33b48293fd`,
     both v0.1.200): new fields of a schedule script (`:116-118`) and a
     new action `batch` of `skill_manage` (the enum at `:758`, its list `skills` at `:759-786`). The skills
     research owns `batch`. A batch "Cannot combine with all_bots or
     teammates" (`:763`). `withoutTeammates` still removes only the action
     `teammates` and the field `changes` (`:942-947`). Item 4 has the new
     lines.
   - `server/host/bot-access-gate.ts` (`33b48293fd`): `setupCardRefusal`
     also counts the new card field `skillBatch` as a change of the bot
     (`:93`, `:99`). Its lines `:97-101` hold. It still reads only the
     edit level on the bot of the card line. So the gap "Who answers the
     card" of "Changes up to `fa1a92378`" holds.
   - `server/store.ts` (`fc7eb31a5b`, `3e5879251c`): the load of
     `bots.json` uses `rosterOrEmpty` (`:291-294`), and the event
     `thread.deleted` can name its bot (`:132`, `:849`, `:862`). No team
     fact changes. A line from `:6` to `:289` at `551b3a887f` moves by
     +1, and a line after `:297` moves by -6.
   - `server/routes/bot-patch.ts` (`372ee8c9fb`): a phone paired to the
     owner's computer may now set `hidden`, `approvalMode`,
     `acknowledgeLocalAuto`, `fallback` and `mcpServers` of a bot
     (`:135-136`; `server/request-auth.ts:681-687`). It still may not set
     `section`, `chiefOfStaff` or `managedSections`.
   - `server/cloud-team-policy.ts` (`15d2d6af85`): only the list of
     remote access paths (`:125`). No coordination rule changes.
   - `server/bot-visibility.ts` (`3e5879251c`): a new frame case for
     `thread.deleted` (`:630-635`). No cited line moves.

   So the facts of departments, reach, authority, team set-up and
   teammate skills in the older sections hold at `3597bf62b6`.
2. **The work of an outside event and the level of a Chief**
   (`fc917b752e`, v0.1.201, "Webhooks: no confinement on a solo Cloud or
   desktop; on a Team Cloud only the turn a webhook starts"). The
   automations and security research own the commit. This file records
   only what changes for the level of a Chief and for the fence of a team
   change.
   1. **No mark on a conversation.** The new header says: "The
      conversation keeps no mark: a person's own line there runs at their
      own level, whatever the event left in it."
      (`server/host/outside-lineage.ts:1-6`). `mark`, `carry`, `settle`,
      `personLineConfined` and `outsideDrivenThread` are gone (the return
      list is `:157-160`). So the batched save of the start marks
      (`5ccd26e9ad`, v0.1.196, item 9 of "Changes up to `68e42e6e61`
      (v0.1.198), batch 23") is gone too. The feature lived from v0.1.196
      to v0.1.200.
   2. **The origin travels with the work.** A `WorkOrigin` of kind
      `outside` can now carry `event: true` (`OUTSIDE_EVENT`,
      `server/peer-provenance.ts:17-23`). `requestWorkOrigin` gives
      `OUTSIDE_EVENT` for the run of an outside event, and for work that
      was handed on or continued from it (`:49`). The runtime keeps the
      source `webhook` of such an origin (`server/runtime-coordinator.ts:68-79`).
      `eventTurn` is true while the turn's own run or its request came
      from an outside event (`server/host/outside-lineage.ts:71-75`).
   3. **Where an outside event confines.** Only on a Team Cloud
      (`eventsConfined`, `:78`). There, `cloudGuestDriven` is true for a
      turn that started confined, for a run of a routine that outside
      work wrote, and for the run of an outside event (`:86-92`). Work
      that the event's turn hands on stays confined, after that turn ends
      too (`cloudGuestDrivenHandoff`, `:102-103`). On a personal Cloud
      that only its owner used, only a routine that a Bot API key's
      conversation wrote is confined (`:93`). Off a Cloud nothing is
      confined (`:87`).
   4. **Who hands no level.** `handsNoLevel` is now
      `cloudGuestDriven(threadId) || (deps.home && !deps.solo() &&
      eventTurn(threadId))` (`:136`). At `551b3a887f` it was
      `outsideDrivenThread(threadId) || cloudGuestDriven(threadId)`, and
      `outsideDrivenThread` read the marks on every host. The delegated
      level calls it for the sender and for the Chief above
      (`server/host/delegated-level.ts:51`, a file with no diff), and the
      own threads call it in `mayRaise` (`server/index.ts:3853`). So:

      | Host | An outside event's turn of a Chief hands its level down |
      |---|---|
      | Team Cloud | no |
      | personal Cloud that a guest used | no |
      | personal Cloud that only its owner used | yes (new) |
      | desktop or self-hosted server | yes (new) |

   5. **The tests show the reversal.** At `551b3a887f` the desktop case
      was "brings no level down from a webhook's Chief: the teammate keeps
      its own", and it expected `false` for Full access on the teammate's
      turn (`server/outside-lineage.e2e.test.ts:695`, `:709` at
      `551b3a887f`). At `3597bf62b6` the same case is "hands a webhook's
      Chief's level down as the owner's own work would". A Chief at Full
      access gets a webhook, hands work to a teammate at Ask with
      `coordinate_bots`, and the teammate's turn runs at Full access
      (`server/outside-lineage.e2e.test.ts:740-758`, the check at `:754`).
      The unit test does the same for a desktop and for a Cloud that only
      its owner used (`server/host/outside-lineage.test.ts:110-124`). On a
      Team Cloud the event's turn still hands no level (`:61-69`).
   6. **What this means for a team.** The delegated level is written on
      the teammate's thread, and the thread keeps it after the work
      (`server/host/delegated-level.ts:63-69`; section 3.11). So on a
      desktop a webhook text that reaches a Chief at Full access can raise
      a teammate's thread from Ask to Full access, and the thread stays
      there. The fence of a team change does not change: it still runs
      only where `cloudGuestDriven` is true (`server/index.ts:12707`), and
      that is false off a Cloud. On a Team Cloud a person's later line in
      a webhook's conversation now runs at the person's own level
      (`server/host/outside-lineage.test.ts:35-47`). So that person can
      change the team there with no card, where `appliesDirectly` allows
      it.
   7. **The follow-up of a wait.** `outsideEvent` is the same rule at
      `:26-27` (`:23-24` at `238f2c67e`). Only the comment of `waitSetBy`
      changes: "in a turn no outside event drove", not "in a conversation
      no outside work has reached" (`server/wait-host.ts:54-59`). The
      lines `:60-71` hold.
3. **A second exception to "applies at once"** (`abb4627265`,
   v0.1.200). A skill that a bot imports from an MCP server always waits
   for the person's card, at each level, Full access too
   (`skillImportApplies`, `server/direct-apply.ts:30-35`; the call at
   `server/index.ts:13391`). The comment at the top is now `:1-7`, and it
   names this exception (`:5-6`). It still does not name the cover rule of
   a team change (`setupChangeCovered`). So the gap "A stale comment" of
   "Changes up to `fa1a92378`" holds. The skills research owns the
   commit.
4. **Lines that moved** (each checked by its text).
   - `server/index.ts`, from `551b3a887f`: the effort refusal
     `:2598-2601` → `:2606-2609`; `validateModelProposal` `:3831-3841` →
     `:3842-3852` (`:3832` → `:3843`); `validateModel` in the set-up
     wiring `:9061` → `:9054`; `POST /api/internal/team-setup-requests`
     `:13298-13311` → `:13255-13268`; the department wall and the bridge
     `:3684` → `:3695`; `coordinateHere` `:13511-13512` → `:13478-13479`;
     the room tool of a Chief `:14042-14043` → `:14008-14009`; the
     department defaults wiring `:11937` → `:11918`; the default groups
     wiring `:11999` → `:11980` (the same text, with one more route
     after it); `createTeamOwners` `:951` → `:955`; the roster of other
     places `:8125` → `:8114`; `createRefusedHandoffs` `:2765` → `:2774`;
     the `coordinate_bots` send `:13704` → `:13670`; the profile route
     `:13237-13265` → `:13194-13222`; the link limits `:1401` → `:1405`;
     `farSide` `:3843` → `:3854`. The gate of the action `teammates` is
     `:13388` (`:13382` at `b73c43d5e`).
   - `server/drivers/agents-catalog.ts`, from `68e42e6e61` and
     `551b3a887f`: `propose_team_setup` `:393-423` → `:396-426`, with the
     limit of `mcpServers` at `:420` (`:417`); the action list of
     `skill_manage` `:754` → `:758`; `withoutTeammates` `:901-907` (at
     `b73c43d5e`) → `:942-947`, with the enum filter at `:945`; a Chief
     with the setting `off` gets it at `:949`, and a non-Chief at `:951`.
   - `server/host/handoff-sent.ts`: `refusedRow` `:49-56` → `:50-57`
     (`6fb542700d` adds one line at `:40`).
   - `server/bot-link/link.ts`: the hello that keeps the name `:419-421` →
     `:421-423`.
   - `server/routine-input.ts`: the route accepts the added bots of a
     routine at `:132` (`:121` at `551b3a887f`). The routine checks
     `server/routes/routines.ts:66-72` have no diff. So the gap of
     `botIds` (item 4 of "Changes up to `551b3a887f`") holds. The
     security worktree owns it.
   - These files have no diff in the range, so their lines hold:
     `server/read-and-draft.ts`, `server/tool-schema-profile.ts`,
     `server/tool-list-budget.ts`, `server/app-settings/registry-config.ts`,
     `server/bot-link/owner-lineage.ts`, `server/bot-link/both-places.ts`,
     `server/bot-link/far-side.ts`, `server/host/linked-roster.ts`,
     `server/places-elsewhere.ts`, `server/own-home.ts`,
     `server/host/delegated-level.ts`, `server/host/outside-fence.ts`.
     `server/host/bot-link-host.ts` changes only `:175`, so `:77-86`
     holds.
5. **The problems of `changelog.md` section 5.** Item 2 is "A feature
   added, then removed or reversed": the start marks of v0.1.196 are gone,
   and the desktop test of the level changed its expected value. It also
   touches "A secret or an access right in the wrong place": off a Team
   Cloud, the text of a webhook can now raise a teammate's level for good.
   Item 2.6 is read from the code and the test names. No test of the
   reference was run. No fact of the range adds work done two times, a
   wait that does not end, or state lost at a restart for a team rule.

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- Batch 26, security (`automations-part2.md:130-149`, `mcp.md:48`): the
  outside marks are gone in `fc917b752e`. Applied as
  item 2, with the level facts that this file needs.
- Batch 26, security (`lead.md`): `server/index.ts` lines
  13906-14384 at `551b3a887f` move by -34. Applied: the room tool of a
  Chief `:14042-14043` → `:14008-14009` agrees.
- No note of batch 25 or batch 26 names this file.

Files read for this section: the diffs of the cited files from
`551b3a887f` to `3597bf62b6`; `server/host/outside-lineage.ts` (161 lines,
whole) and `server/host/outside-lineage.test.ts` (the test names, and
`:1-70`, `:105-125`, `:175-195`);
the test names of `server/outside-lineage.e2e.test.ts` and its desktop
cases (`:723-758`); `server/host/delegated-level.ts:40-72`;
`server/peer-provenance.ts:14-52`; `server/wait-host.ts:54-71`;
`server/host/outside-fence.ts` (79 lines, whole).

## 2. Files read completely

All paths are in the reference project. The reports of the subagents are
in `.research/` of the worktree (not in git).

### 2.1 Read completely

The Chief and departments:

| File | Lines |
|---|---|
| `server/chief-level.ts` | 37 |
| `server/chief-of-staff.ts` | 107 |
| `server/chief-of-staff.test.ts` | 188 |
| `server/department-grants.ts` | 58 |
| `server/host/chief-rooms.ts` | 63 |
| `server/host/chief-rooms.test.ts` | 97 |
| `server/host/delegated-level.ts` | 93 |
| `server/host/delegated-level.test.ts` | 121 (one reader read 39-121) |
| `server/host/teammate-prompts.ts` | 96 |
| `server/host/teammate-prompts.test.ts` | 88 |
| `server/routes/internal-chief-team.ts` | 57 |
| `server/routes/internal-chief-team.test.ts` | 116 |
| `server/peer-roster.ts` | 443 (500 at `b73c43d5e` and `eb9059671`) |
| `server/peer-roster-owners.test.ts` | 65 |
| `server/agents-turn.ts` | 101 |
| `server/chief-level-delegation.e2e.test.ts` | 66 |
| `server/chief-level-every-hop.e2e.test.ts` | 115 |
| `server/chief-rooms.e2e.test.ts` | 123 |
| `server/team-roster-prompt.test.ts` | 62 |
| `shared/bot-owner.ts` | 56 |
| `packages/phone-protocol/src/default-bot.ts` | 48 |
| `server/section-context.ts` | 170 (463 at `eb9059671`, changed in v0.1.193) |
| `server/section-context.test.ts` | 86 |
| `server/bot-owners.ts` | 70 |
| `server/bot-owners.test.ts` | 49 |
| `server/routes/team-owners.ts` | 155 |
| `server/routes/team-owners.test.ts` | 139 |
| `src/components/RoomChiefAbsent.tsx` | 28 |
| `src/components/bot-settings/ManagedTeamsSettings.tsx` | 40 |
| `docs/verification/team-access.md` | 47 |
| `docs/verification/teams.md` | 160 |
| `apps/docs/content/docs/features/chat-and-teams.mdx` | 137 |

Team set-up and deletion:

| File | Lines |
|---|---|
| `server/team-setup-requests.ts` | 519 |
| `server/team-setup-requests.test.ts` | 784 |
| `server/team-setup.e2e.test.ts` | 140 |
| `server/bot-deletion-write-failure.e2e.test.ts` | 98 |
| `docs/verification/team-setup.md` | 123 |
| `server/host/outside-fence.ts` | 79 |
| `server/bot-link/far-side.ts` | 160 |
| `packages/phone-protocol/src/team-setup.ts` | 72 |
| `shared/team-setup.test.ts` | 44 |
| `server/direct-apply.ts` | 32 |
| `server/direct-apply.test.ts` | 30 |
| `server/host/internal-body-ids.ts` | 13 |
| `server/host/resumable-cards.ts` | 52 |
| `src/components/ApprovalCard.tsx` | 598 |

Full access and the home of a bot:

| File | Lines |
|---|---|
| `server/full-access-default.e2e.test.ts` | 112 |
| `server/full-access-workflows.e2e.test.ts` | 308 |
| `docs/verification/full-access.md` | 71 |
| `server/outbound-hold.ts` | 119 |
| `server/outbound-requests.ts` | 90 |
| `packages/phone-protocol/src/outbound.ts` | 179 |
| `server/connector-verdict.ts` | 203 |
| `server/auto-approve.ts` | 165 |
| `server/inherited-apps.ts` | 31 |
| `server/inherited-apps.test.ts` | 34 |
| `src/components/bot-settings/PermissionsSection.tsx` | 200 |
| `server/own-home.ts` | 51 |
| `server/own-home.test.ts` | 94 |
| `server/own-home.e2e.test.ts` | 166 |
| `server/person-key.ts` | 62 |
| `server/person-key.test.ts` | 134 |
| `docs/verification/own-home.md` | 103 |
| `docs/verification/team-bot-access.md` | 142 |
| `server/places-elsewhere.ts` | 127 |
| `server/routes/places-elsewhere.ts` | 22 |
| `server/places-elsewhere.test.ts` | 124 |
| `server/places-elsewhere.e2e.test.ts` | 103 |
| `server/host/bot-link-host.ts` | 185 |
| `electron/two-places.mjs` | 146 |

Rooms:

| File | Lines |
|---|---|
| `docs/verification/room-pages.md` | 53 |
| `server/room-pages-point.e2e.test.ts` | 123 |
| `scripts/testing/room-pages-ui.e2e.test.ts` | 225 |
| `server/routes/chat-apps.ts` | 125 |
| `server/routes/chat-apps.test.ts` | 284 |
| `shared/app-frame/document.ts` | 102 |
| `docs/verification/group-local-vm.md` | 113 |
| `server/group-local-vm.e2e.test.ts` | 1,378 |
| `server/local-vm-lease.ts` | 68 |
| `server/local-vm-lease.test.ts` | 108 |
| `server/local-vm-seat-pool.ts` | 116 |
| `server/local-vm-seat-pool.test.ts` | 179 |
| `server/auto-vm-claims.ts` | 135 |
| `server/auto-vm-claims.test.ts` | 235 |
| `server/local-vm-settings.ts` | 66 |
| `server/local-vm-stop-reason.ts` | 24 |
| `server/room-member-lock.ts` | 58 |

The plan, its history and the team UI:

| File | Lines |
|---|---|
| `docs/superpowers/plans/2026-08-31-07-delegation-task-board.md` | 200 |
| `server/runtime/handoff-limits.ts` | 14 |
| `src/components/SidebarTeamMenu.tsx` | 78 |
| `src/components/SidebarTeamMenu.test.ts` | 70 |
| `src/components/MoveToTeam.tsx` | 124 |
| `src/components/MoveToTeam.test.ts` | 199 |
| `src/components/ShareDepartmentDialog.tsx` | 63 |
| `src/components/Sidebar.departments.test.ts` | 515 |
| `src/state/team-side.ts` | 150 |
| `server/routes/sidebar-sections.ts` | 100 (234 at `eb9059671`, changed in v0.1.193) |
| `server/routes/sidebar-sections.test.ts` | 30 |
| `server/routes/bot-moves.ts` | 57 |
| `server/routes/bot-order.ts` | 41 |
| `server/bot-moves.ts` | 314 |
| `server/bot-moves.test.ts` | 444 |
| `server/team-move-in.ts` | 280 |
| `server/team-move-in.test.ts` | 221 |
| `electron/team-move.mjs` | 269 |
| `electron/team-move-main.mjs` | 281 |
| `electron/team-move.node-test.mjs` | 187 |
| `electron/team-move-bring.node-test.mjs` | 164 |

### 2.2 Read in ranges

| File | Lines | Ranges |
|---|---|---|
| `server/index.ts` | 15,258 | 692, 745-752, 853, 880-925, 1238-1295, 1605-1606, 1778-1792, 1890-2006, 2741-2747, 2808-2982, 2990-3075, 3478, 3711, 4016-4075, 5540-5560, 6140-6210, 8137-8165, 8262, 8285, 8860-9145, 9270-9340, 9380-9412, 9460-10010, 10225-10260, 10425-10460, 10975-11058, 11930-11997, 12585, 12685-12780, 13240-13312, 13540-13548, 13700-14040, 14232-14300 |
| `server/store.ts` | 2,256 | 108-200, 335-440, 640-860, 1255-1470, 1538-1680, 1870-1900, 2085-2160 |
| `server/routes/bot-patch.ts` | 783 | 120-135, 196-258, 490-505, 580-783 |
| `server/request-auth.ts` | 761 | 1-135, 543-600, 610-761 |
| `server/drivers/agents-call.ts` | 996 | 1-30, 177-198, 480-560 |
| `server/drivers/agents-catalog.ts` | 886 | 117-121, 348-430, 805-886 |
| `server/routes/bot-messages.ts` | 875 | 95-110, 188-196, 225-250, 590-735 |
| `server/host/outside-lineage.ts` | 161 | 1-100 |
| `server/peer-roster.test.ts` | 566 | 1-52, 76-180 |
| `server/runtime/types.ts` | - | 80-90, 340-382 |
| `server/runtime-coordinator.ts` | - | 176-208 |
| `server/runtime/import-legacy.ts` | - | 160-170, and grep |
| `server/surface.ts` | - | 1-110 |
| `server/chat-apps.ts` | - | 200-250 |
| `shared/app-frame/bridge.ts`, `helper.ts` | - | 265-338, 285-313 |
| `src/components/PendingApproval.tsx` | 373 | 60-130, 260-373 |
| `packages/phone-protocol/src/wire.ts` | 1,000 | 110-114, 340-366 |
| `docs/team-cloud.md` | 1,136 | 405-420, 686-760 |
| `docs/approval-levels.md` | 462 | 1-90, 135-155, 210-250 |
| `docs/runtime-contract.md` | - | 120-144 |
| `6f38b547e^:server/delegations.ts` | 1,105 | 1-62, 376-445, 670-700 |
| `src/locales/en.json` | 12,062 | the keys named in sections 3 and 5 |

Some lines of `server/index.ts` are longer than 400 characters. The rooms
reader saw the start of these lines only: 120, 3844, 4036, 5541-5543,
5555-5559, 9677, 9955, 9958, 11929, 11980 and 11997. The facts here come
only from the part that was visible.

Git history (read-only): `git show` of `78c79a440`, `5819d22d6`,
`6f38b547e` and `838e320c1`, `git log -S` for "not walls",
`peers?: string[]`, `canAccessTeam`, `git tag --contains 838e320c1`.

**Read again at `b73c43d5e`** (the update to v0.1.192). The tables above
stay at their commits.

| File | Lines at `b73c43d5e` | How |
|---|---|---|
| `server/host/teammate-skills-host.ts` | 250 | whole |
| `server/config-switches.ts`, `server/config-switches-live.ts` | 54, 10 | whole |
| `server/host/teammate-skills-host.test.ts` | 312 | diff, lines 283-312 |
| `server/teammate-skills.e2e.test.ts` | 98 | diff, lines 78-95 |
| `server/app-settings/registry-config.ts` | 233 | lines 1-40, 95-125 |
| `server/app-settings/registry.ts` | | lines 1-80, 330-356 (search) |
| `server/app-settings/host.ts` | | lines 1-5, 156-200 (search for the rest) |
| `server/host/skills-for-all-bots-host.ts` | | lines 1-20, 185-200 (search) |
| `server/config.ts` | 1,192 | diff, lines 655-734 |
| `server/routes/config.ts` | | diff, lines 670-680 |
| `server/index.ts` | 15,153 | diff of the range, lines 1395-1410, 1574-1610, 1795-1807, 11555-11566, 13370-13392 |
| `server/request-auth.ts`, `server/routes/team-owners.ts` | 786, 158 | diff, and the cited lines found by search |

### 2.3 Claims that the lead checked against the code

| Claim | Checked at | Result |
|---|---|---|
| Reach is "same audience, not hidden, not self". Authority follows departments, managed departments and owners. `canManage = canReach && hasAuthority` | `server/peer-roster.ts:22-82, 119-128` (`:22-81`, `:127-136` at `238f2c67e`) | correct. At `238f2c67e` a change of setup uses `canManageSetup` (`:82-89`) (changed in v0.1.187) |
| The Chief level: the Chief, or a default bot whose person is Owner or Admin. An unknown role fails closed | `server/chief-level.ts:5-25` | correct |
| The Chief absent line compares `chiefScope(bot)` with `section:<room section>`, so an owned Chief never matches | `server/host/chief-rooms.ts:23-29`, `shared/bot-owner.ts:23-26` | correct |
| A refused re-target of a room is logged and not tried again | `server/host/chief-rooms.ts:41-44` | correct |
| `setChiefOfStaff` changes the objects in memory, then saves | `server/store.ts:1640-1658` | correct |
| A new department reaches a Chief in a microtask, with a queue in memory | `server/department-grants.ts:19-57` | correct |
| Set-up applies at once unless the turn is a Cloud guest's or the conversation is not the bot's own | `server/direct-apply.ts:17-20`, `server/index.ts:3036-3039` | correct. At `fa1a92378` also not for a target that is not covered (`server/peer-roster.ts:91-97`) (changed after v0.1.187) |
| The receipt is one slot on the Chief, and `apply` returns it again for the same request | `server/store.ts:169, 1331`, `server/team-setup-requests.ts:389-390, 509-511` | correct |
| A new bot gets the workspace default level, the Chief's sharing and the Chief's apps | `server/store.ts:1343-1354` | correct |
| `create_bot` adds to the turn counter only after `await submit` | `server/index.ts:13922, 13996-13998` | correct, so two calls at the same time can both pass the check |
| The outside fence runs only when `cloudGuestDriven` is true, which is false off a Cloud | `server/index.ts:12738`, `server/host/outside-lineage.ts:76-77` (`:12725`, `:81-82` at `238f2c67e`) | correct, but a read-and-draft routine run is fenced on every host by a second fence (`server/read-and-draft.ts:34-41, 162-164`). See 3.6 |
| The delegated level is written on the teammate's thread. A room turn keeps it on the turn only | `server/host/delegated-level.ts:55-80` | correct |
| A loopback request with no session is the owner on a self-hosted server. A shared server gives it service scopes only | `server/request-auth.ts:104-111, 745-749` (`:111-118`, `:765-769` at `238f2c67e`) | correct |
| The runtime allows depth 4. No supervisor field exists | `server/runtime/types.ts:374-378`, `server/runtime-coordinator.ts:180` (`:191` at `238f2c67e`), grep for `maxConcurrentDelegations`, `reviewerBotId` | correct |
| A lease is dead when it expired or when its bot is not busy | `server/local-vm-lease.ts:17-20` | correct |
| `ROOM_CAN` turns off messages, model context and server calls | `shared/app-frame/document.ts:52-54` (`:55-57` at `238f2c67e`) | correct |

**Read for the update to `2bd09a761d`.** No file was read completely.
Read in part: the diff of `9165ea9c54` for `server/store.ts` and
`server/host/bot-link-host.ts`, and `server/host/linked-roster.ts:85-112`.

## 3. How it works

### 3.1 Reach and authority

1. **Reach.** `canReach(from, target)` is true when the target is not the
   sender, is not hidden and has the same audience
   (`server/peer-roster.ts:124-128`, `:132-136` at `238f2c67e`, `sameAudience` in
   `server/bot-visibility.ts:121-128`). At `eb9059671` the lines are
   `server/peer-roster.ts:142-144`, and the audience compared is
   `audienceOf`, which on a Team Cloud has the department's people in it
   (`:134-138`; `server/department-access.ts:108-116`). Coordination
   between two linked departments opens what this closes (see "Changes up
   to `eb9059671`") (changed in v0.1.193).
2. **A name resolves only among reachable bots,** in this order: the exact
   id, the start of an id of 8 characters or more, the exact name after
   folding, then the loose name (`server/peer-roster.ts:161, 205-237`;
   `:169`, `:213-245` at `238f2c67e`).
3. **Errors of a name:** an id start that matches more than one bot is
   "ambiguous" (`:221`, `:229` at `238f2c67e`). Two reachable bots with the
   same name are refused (`:226-228`, `:234-236` at `238f2c67e`). A bot with
   another audience gives "X is shared with different people ... ask Y, who
   looks after it" (`:134-143`, `:142-151` at `238f2c67e`). Else "No bot
   with id or name ...", with up to 12 choices (`:242`, `:250` at
   `238f2c67e`).
4. **Authority.** `hasAuthority(from, target)`
   (`server/peer-roster.ts:70-76`):
   - A Chief that a person owns has authority over the bots of that owner
     only, in any department.
   - A bot that is owned by a Chief's person answers only to that Chief.
   - Else `hasTeamAuthority(from, target.section)`: the same department,
     or a Chief that has the department in its managed departments. A
     malformed saved value is no grant (`:29-37`).
5. **`canManage` = reach and authority** (`:79-81`). These use it:
   retry-thread (`server/index.ts:13715-13721`, `:13703-13709` at
   `238f2c67e`), closing a thread (`chiefTidies`,
   `server/chief-of-staff.ts:8-16`), the questions that a Chief may answer
   (`server/host/teammate-prompts.ts:84`), and the reset of a cloud
   computer (`server/index.ts:9445`, `:9443` at `238f2c67e`). Profile and
   model proposals used `canManage` at `96ff84455` (`:9053-9059`). At
   `238f2c67e` they use `canManageSetup`, and so do teammate skills and the
   set-up catalog (`server/index.ts:9063-9070`, `:11151`;
   `server/routes/internal-chief-team.ts:50`) (changed in v0.1.187).
   `canManageSetup` is `canManage`, or, for a bot with the real flag
   `chiefOfStaff`, a target in its departments that is not itself, not
   hidden, not a default bot and not an owned Chief, whatever its audience
   (`server/peer-roster.ts:82-89` at `238f2c67e`). `propose_team_setup` and
   `propose_bot_deletion` never checked reach
   (`server/team-setup-requests.ts:202-203`, `:229-230`).
6. **Refusal text:** "@X is in the D department, which C is not in charge
   of. Only the person can add a department, in C's bot settings,
   Permissions, "Also in charge of"." (`server/peer-roster.ts:59-63`).
7. **Edge cases:**
   - A person's own default bot is never named to another bot
     (`:190-193`, `:198-201` at `238f2c67e`).
   - By the rule of step 4, an ordinary bot (not a Chief) has authority in
     its own department. Whether a route lets it use that was not checked
     (section 9).

### 3.2 The person puts a Chief in charge of more departments

1. The person ticks departments under "Also in charge of" and presses
   **Save departments**. The page sends `PATCH /api/bots/<id>` with
   `managedSections` and `acknowledgePeerScope: true`
   (`src/components/bot-settings/ManagedTeamsSettings.tsx:13-37`).
2. **Checks** (`server/routes/bot-patch.ts:584-601`): at most 100 names of
   at most 60 characters, no duplicates. A new name must be a department
   that exists. Only a Chief gets departments. A new name needs
   `acknowledgePeerScope`.
3. **A new grant is a "loosening"** (`:633-635`). Through the local API,
   from outside the packaged desktop, the route refuses it while any bot is
   busy. The code says why: a shell can forge an Origin header (`:636-639`).
   The code also names the gap that is left: "outside the packaged desktop,
   loopback is the owner, so these loosenings are one curl from the bot
   they constrain" (`:619-620`).
4. **Grants go away** when `chiefOfStaff: false` is sent (`:600-601`), and
   when `setChiefOfStaff` takes the crown (`server/store.ts:1650-1654`).
5. Each change of `chiefOfStaff` records `managedSections` in the audit
   (`server/index.ts:1246`).

### 3.3 A new department goes to the Chief in charge of every department

1. **Trigger:** a store write that adds a new department name
   (`server/store.ts:658-662`). The names read at start do not count.
2. `grantNewDepartments` finds the Chiefs that were in charge of every
   department before the write. It counts the grants that still wait in
   its queue (`server/department-grants.ts:27-31`).
3. It waits one microtask. Then it drops the departments that are gone
   again (a failed import), checks each Chief again, and patches
   `managedSections` (`:35-51`).
4. **Limits:** nothing happens when no name is new, or when the list would
   pass 100 names (`:49`).
5. **Errors:** a failed patch logs a warning only (`:53-55`).
6. **Edge cases:** a Chief that a person owns never gets a grant this way
   (`server/peer-roster.ts:46`). The queue is in memory. A crash before the
   microtask loses the grant (from the code, not tested).

### 3.4 Crown a Chief, and the rooms follow

1. **Trigger:** `PATCH` with `chiefOfStaff: true`, or a Chief that moves to
   another department (`server/routes/bot-patch.ts:670-674, 761-764`).
2. `store.setChiefOfStaff(id)` walks all bots of the scope. The new Chief
   is made visible. Each other Chief of the scope loses the crown and its
   managed departments. Then one save (`server/store.ts:1640-1658`).
3. `chiefRooms.moved(changed)` looks at each room that is not a direct
   chat (`server/host/chief-rooms.ts:34-58`):
   - When a former Chief leads the room, the new Chief becomes a member and
     the lead, and the room gets the notice "{chief} is the Chief of Staff
     now, so it leads this room in place of {former}." (`en.json:353`).
   - When the room refuses the change now (for example, it is busy), it
     stays as it was. A warning goes to the log, and nothing tries again
     (`:41-44`).
4. Each room is published again, so the Chief absent line is computed
   again (`server/index.ts:4072`).
5. **Errors and repair:**
   - The route refuses to hide a Chief (`server/routes/bot-patch.ts:497-499`).
   - At load, only the first Chief of each scope keeps the crown
     (`server/store.ts:407-420`).
   - `setChiefOfStaff` changes the objects in memory before it saves. A
     failed save leaves memory and disk different (from the code).
   - The route calls `patchBot`, then `setChiefOfStaff`: two saves
     (`server/routes/bot-patch.ts:742, 761-764`). A crash between them
     leaves two Chiefs until the next load.
6. **Edge cases:**
   - A department can lose its Chief and get none. Its rooms keep the old
     lead (`server/host/chief-rooms.test.ts:65-73`).
   - A Chief that moves to another department takes the crown there. The
     Chief of that department loses it, and nothing tells the person.

### 3.5 The Chief absent line in a room

1. Each time a room is published, the server computes
   `chiefAbsent: chiefAbsentFrom(room, bots) ?? null`
   (`server/index.ts:4072`).
2. `chiefAbsentFrom` (`server/host/chief-rooms.ts:23-29`):
   - A direct chat gives nothing.
   - The Chief is the visible bot with `chiefOfStaff` whose scope is
     `section:<room section>`.
   - The line shows when no visible member has the Chief level.
3. The window shows the line only when the client is not remote, the view
   is not "bare" and the room is in Advanced mode
   (`src/components/GroupView.tsx:465` at `238f2c67e`; `simpleRoomHeader` in
   `src/lib/room-panel.ts:54-60`). The room feed shows it on the same terms
   (`src/components/room-feed/RoomFeedView.tsx:161`). At `96ff84455` the
   line showed also in Simple mode, when the room setup was not pending
   (`src/components/GroupView.tsx:822`). A new room has no setup step now
   (`d60905781`) (changed in v0.1.182).
4. "Add {name}" sends `PATCH /api/groups/<id>` with the Chief added to
   `memberIds` (`src/components/RoomChiefAbsent.tsx:12-17`).
5. **Edge case (gap):** a room has no owner, so its scope is always
   `section:...`. A Chief that a person owns has the scope `owner:...`. So
   no room shows the line for an owned Chief on a Team Cloud. No test
   covers this.

### 3.6 Team set-up: the Chief proposes, the server applies

1. **Trigger:** the Chief's engine calls `propose_team_setup` with
   `{reason, newTeams, operations}`
   (`server/drivers/agents-catalog.ts:384-414` at an older commit,
   `:393-423` at `68e42e6e61`).
2. The tool proxy sends `POST /api/internal/team-setup-requests` with
   `{fromBotId, fromThreadId, plan}` (`server/drivers/agents-call.ts:503-509`).
3. **The turn token** must match the bot and the thread, else 403. A turn
   that ended gives 401 (`server/index.ts:12755-12775`).
4. The body must parse strictly, else 400 "Invalid team setup request". The
   thread must belong to the Chief, else 403 (`:13285-13289`).
5. `submit` asks `appliesDirectly` (section 3.9). On a local server the
   answer is "full-access" or "level". At `fa1a92378` `submit` and
   `submitDeletion` ask `grant` first: each `update` target and the
   deletion target must be covered by `setupChangeCovered`, else the card
   shows (`server/team-setup-requests.ts:298-312`) (changed after
   v0.1.187).
6. **`prepare`** (`server/team-setup-requests.ts`):
   1. It parses the plan with its limits (`:37-44, 237-238`). At
      `741b0e8684` the parse is `:243-245`, and a refusal names the path
      of the mistake and the keys that the level takes (changed after
      v0.1.198, see "Changes up to `741b0e8684`").
   2. The bot must have the Chief level and must not be hidden (`:133-137`).
   3. It merges the operations for one bot. It joins the `soulAppend`
      texts in order (`:240-248`).
   4. It accepts at most 8 creates (`:250`).
   5. It accepts `soulAppend` only for a bot that exists, and checks the
      joined text for credentials (`:254-266`).
   6. It redacts and checks each field (`:146-176`).
   7. It makes the ids of each new bot and its thread (`:268-269`).
   8. It sets `expectedRevision` of each changed bot: a hash of only the
      fields that the change touches (`:66-87, 271`).
   9. It sets the revision of the Chief (`:274-277`) and calls
      `validate` (`:279`).
7. **`applyImmediately`** makes the card text. Below Full it checks that
   the thread has fewer than 8 open proposal cards
   (`server/index.ts:11019-11036`). It keeps the values before the change
   for Undo (`:429-446`).
8. **`apply`** returns the stored result when the Chief's receipt has this
   request id (`:389-390`). Else it checks that the turn is still live
   (`canCommit`), then validates again (`:392-395`).
9. `store.applyTeamSetup` writes all bot changes, the new managed
   departments and the receipt in one save of `bots.json`
   (`server/store.ts:1328-1390`). Then one profile history row for each
   changed bot (`server/team-setup-requests.ts:375-386`).
10. It adds a settled card with `autoApplied: true` and `undo`. The title
    is "Team setup applied" (`:414-421`). The decision log gets
    "auto-approved" (`server/index.ts:13293-13295`). The answer is 201.
11. The proxy tells the model "Applied the requested team setup. ... No
    additional confirmation is needed." (`server/drivers/agents-call.ts:177-189`).
    At `68e42e6e61` the proxy builds this text in
    `server/drivers/agents-proposal-result.ts:19` and calls it at
    `server/drivers/agents-call.ts:475` (since `c9de4d9379`, v0.1.194)
    (corrected in batch 23).

**Errors:**

- `prepare` throws before it makes a card, so no message is added: a bad
  plan (at `741b0e8684` its text names the path and the keys that the
  level takes, see "Changes up to `741b0e8684`"), a department that the Chief is not in charge of, a busy target, an
  unknown model, a duplicate name
  (`server/team-setup-requests.test.ts:113-122, 227-231, 564-575`).
- At apply time a `TeamSetupError` gives "cancelled". Another error gives
  "failed" (`:401-407`). A failed write changes nothing
  (`server/store.test.ts:2858-2862`).
- When the result message cannot be added, the result stays "applied"
  with an error text (`:422-425`).

**Limits:**

| Limit | Value | Where |
|---|---|---|
| Bots in one plan | 40 | `server/team-setup-requests.ts:24, 43` |
| New bots in one plan | 8 | `:25, 250` |
| New departments in one plan | 8 | `:39` |
| Department name | 1 to 60, one line | `:19, 31`, `server/store.ts:1333` |
| Departments of one Chief | 100 | `:185`, `server/store.ts:347-348` |
| Reason | 1 to 500 | `:38, 287` |
| Bots in the workspace | 100 | `server/index.ts:1786` |
| `create_bot` in one turn | 4 | `server/index.ts:1605` |
| Open proposal cards in one thread, below Full | 8 (429) | `server/index.ts:11033` |

**Edge cases:**

- A change to a field that the plan does not touch does not cancel the
  plan. A change to a field that the card shows cancels it
  (`server/team-setup-requests.test.ts:265-300`).
- To replace the Chief, the plan must also take the crown from the old
  Chief (`:225`). Only a real Chief can change who the Chief is. The
  default helper bot cannot (`:209`).
- An engine change is refused when the new engine does not support the
  target's level (`server/index.ts:9065-9069`).
- A Chief at Full may change itself while its own requesting thread is
  busy. Only that thread is exempt (`:205-206`).
- **Unattended turns.** The outside fence says that set-up and deletion
  "wait on a person's card" (`server/host/outside-fence.ts:5, 54-56`). It
  runs only when `cloudGuestDriven` is true (`server/index.ts:12738`,
  `:12725` at `238f2c67e`), which is false off a Cloud
  (`server/host/outside-lineage.ts:76-77`, `:81-82` at `238f2c67e`). On a
  Cloud, the follow-up of a wait that a person's own turn set is not an
  outside event, so it is not fenced as one
  (`server/host/outside-lineage.ts:23-24` at `238f2c67e`) (changed in
  v0.1.187). On a
  local server a read-and-draft routine run is still fenced
  (`server/read-and-draft.ts:34-41`; `:35-42` at `551b3a887f`, where the
  fence is stricter: see "Changes up to `551b3a887f`", item 2). Another unattended Chief turn, for
  example a routine with normal access, is not fenced from these routes.
  This was found in the code, and no test covers it. (At `3597bf62b6` the
  fence is `server/index.ts:12707`. On a Team Cloud it now holds only the
  run of an outside event, a run of a routine that outside work wrote, and
  a turn that started confined, not a person's later line in that
  conversation. On a desktop, a self-hosted server and a Cloud that only
  its owner used, a webhook turn of a Chief now also hands its level down.
  See "Changes up to `3597bf62b6`", item 2.)

### 3.7 `create_bot`

1. The tool takes `{name, role, instructions or copy_from_bot_id,
   modelSelection?, cwd?}` (`server/drivers/agents-catalog.ts:350-373`).
2. **Checks** (`server/index.ts:13915-13973`): the thread is the Chief's
   own. The bot has the Chief level. At most 4 bots in one turn (429). At
   most 100 bots (409). A name of at most 80, a role of at most 120, each
   on one line, instructions of at most 4,000. The model and the folder.
   All of these again after the awaits. No bot with the same name in the
   Chief's department (409).
3. It makes a plan with one create and the reason "Add @<name> (<role>) to
   the team.", and calls the same `submit` (`:13974-13996`).
4. **Race:** the turn counter goes up only after `await submit`
   (`:13996-13998`). Two calls at the same time in one turn can both pass
   the check of 4.
5. The proxy says "Created @X in <section> [id: ...]. ... Assign work with
   coordinate_bots." (`server/drivers/agents-call.ts:539-543`).
6. `propose_team_setup` allows 8 creates in each call and many calls in a
   turn. So the limit of 4 for each turn holds for `create_bot` only.

### 3.8 A bot proposes the deletion of a bot

1. **Trigger:** `propose_bot_deletion` with `{bot_id, reason}`, the reason
   at most 500. The tool text tells the Chief never to delete itself and
   never to put a deletion in a set-up plan
   (`server/drivers/agents-catalog.ts:415-421`).
2. `POST /api/internal/bot-deletion-requests`. A bad body gives 400. The
   thread must be the Chief's own (`server/index.ts:13299-13303`).
3. `prepareDeletion` checks the Chief level, that the target exists (else
   404) and the reason. It sets a revision of the whole profile of the
   target (`server/team-setup-requests.ts:284-290`).
4. `validate` checks that the target is visible and is not the Chief, is in
   the Chief's departments, is not the default bot, has the same revision
   and is not busy (`:229-232`).
5. `apply` calls `deleteBotWithLifecycle` (`server/index.ts:8883-9047`):
   - many 409 guards: a routine run, a room turn, a change of computer
     settings, a held shared VM, a cloud computer that is still being made
   - a cloud computer list that is not available gives 503, and the bot
     stays (`:8968-8973`)
   - a check again before the first deletion at a provider (`:8976-8977`)
   - it deletes the bot's cloud, VPS and Local VM computers (`:8980-9001`)
   - it revokes the tokens of the bot's threads and stops them
     (`:9003-9004`)
   - a check again before the last change (`:9018-9019`)
   - `store.deleteBot` saves the removal and the Chief's receipt in one
     save, then deletes the files (`server/store.ts:1418-1462`).
6. The line says "Deleted @X". There is no Undo
   (`src/components/ApprovalCard.tsx:215`).

**Errors:**

- A revision change or a Stop during a slow clean-up gives "cancelled".
  The bot stays, but a computer that was already deleted does not come
  back (`server/index.test.ts:4489-4534`).
- A failure after the save gives "applied" with "The changes were saved,
  but cleanup needs attention: ..." (`server/team-setup-requests.ts:402-405`).
- A bot whose `home` is on another server cannot be deleted
  (`server/index.ts:8886`).

### 3.9 Where the review card still shows, and Undo

1. **The rule.** `appliesDirectly` gives null (the owner confirms) only for
   a Cloud turn that a guest drove, or a conversation that is not the
   bot's own (`server/index.ts:3036-3039`, `server/direct-apply.ts:17-20`).
   At `fa1a92378` a change of setup to a bot that is not covered by
   `setupChangeCovered` also gives the card, at Full access too
   (`server/peer-roster.ts:91-97`; `server/index.ts:9059`;
   `server/team-setup-requests.ts:181`, `:307-312`;
   `server/host/teammate-skills-host.ts:151-152`) (changed after v0.1.187).
2. **The card** (`server/team-setup-requests.ts:310-373`): the title "Apply
   setup for N bot(s)?" or "Delete @X?", the options "Apply setup" or
   "Delete bot", and "Cancel". The detail has the values before and after,
   a line diff of SOUL.md, what an engine change gains and loses, and
   "After this decision the Chief continues once with the result."
3. The proxy tells the model: "One review card is visible ... End this
   turn; the decision and structured result resume you automatically
   once." (`server/drivers/agents-call.ts:512`).
4. The runtime node parks: "Waiting on the person: team setup decision:
   <title>" (`server/index.ts:1963-1974`).
5. **The answer** goes through `POST /api/threads/<id>/respond`. The
   set-up comes from the stored message, never from the request body
   (`server/routes/bot-messages.ts:725-728`). "Allow" needs the desktop, an
   admin session, or a local browser when no bot is busy (`:188-190`).
   "Deny" is always accepted.
6. **`resolve`** (`server/team-setup-requests.ts:495-518`): a closed card
   returns its result as a duplicate. An in-process set gives 409 "This
   setup is already being applied". The receipt is used again when it
   matches. Allow calls `apply`, which checks all again.
7. **Stop** closes an open card with `answered: "unavailable"`, and
   `resolve` never applies it (`server/host/resumable-cards.ts:12-15`).
8. **Undo** (`server/team-setup-requests.ts:459-493`) works only for a
   change that applied on its own. It refuses with "Changed since, so it
   can't be undone here." when a touched bot changed, when a new bot has
   more than one thread or a line from a person, or when a bot is busy.
   Then it deletes the new bots, puts back the fields and the Chief's
   managed departments, and marks the card `undone`. `undo` has no lock,
   but `resolve` has one.

### 3.10 Restart

1. A pending card is a stored message, so it stays
   (`server/team-setup-requests.ts:370`).
2. The receipt is in `bots.json`, so a request does not apply two times
   after a restart (`server/store.test.ts:2865-2868`).
3. The `resolving` set is in memory. The receipt covers its loss.
4. At the first tick, `reconcileParkedRoots` answers each parked node whose
   card got a result while the server was down (`server/index.ts:9390-9408`).
5. The `canCommit` lease is never stored, so the person can still apply an
   old card after the turn ended (`server/team-setup-requests.ts:125-126`).
6. **The one slot.** Each Chief has one receipt slot. With several open
   cards, a card whose patch failed after it applied is checked again and
   can show "cancelled" although it applied. This needs a failed card
   patch, so it is rare.

### 3.11 Full access, and the Chief's level

1. **Default.** When no level is given, the store writes no `approvalMode`
   (`server/store.ts:1347`). Each turn computes its level. These turns are
   always Ask: a guest's turn, a bot-API thread, a confined thread, an
   engine that does not support the level (`server/index.ts:3015-3020`). A
   hosted company workspace has Ask as its default (`:750`).
2. **The person sets Full.** "Apply Full access to all threads" sends
   `PATCH {approvalMode: "full", applyToAllThreads: true}`. There is no
   confirmation (`src/components/bot-settings/PermissionsSection.tsx:42-57`).
3. **What Full changes in a set-up.** A change applies at every level. Full
   changes only the source label in the decision log, and removes the
   limit of 8 open proposal cards (`server/index.ts:11025, 11032`).
4. **The delegated level** (`server/host/delegated-level.ts:27-80`
   `server/auto-approve.ts:40-61`):
   1. On a hand-off, walk up `parentId`, at most 32 hops, to the nearest
      bot with the Chief level.
   2. Pass nothing when there is no Chief, the target is the sender or the
      Chief, or the work came from outside. On a Cloud, the follow-up of a
      wait that a person's own turn set does not count as outside work
      (`server/host/outside-lineage.ts:23-24`, `:118` at `238f2c67e`)
      (changed in v0.1.187). (Changed in v0.1.201: at `3597bf62b6` the
      work of an outside event passes no level only on a Cloud that
      another person used (a Team Cloud, or a personal Cloud with a
      guest). On a desktop, a self-hosted server and a Cloud that only its
      owner used, a webhook turn of a Chief hands its level down. See "Changes up to
      `3597bf62b6`", item 2.)
   3. Raise only. Cap by the engine of the recipient. The cap is a list of
      driver names (`server/auto-approve.ts:58`).
   4. **A thread:** write `{approvalMode, autoApprove: false,
      alwaysAllow: []}` on the teammate's thread, and add the line "Full
      access — handed on by Ada, from Clive, a Chief of Staff on Full
      access" (`:64-71`). The thread keeps the level after the work
      (`server/full-access-workflows.e2e.test.ts:250-251`).
   5. **A room turn:** the level is for that turn only. A guest's room
      turn is Ask (`:74-79`).
5. **Questions.** At Full the Chief's prompt adds that it may answer a
   teammate's question "if you know the answer for certain"
   (`server/host/teammate-prompts.ts:92`). Only from a turn with a person
   behind it (`:73-93`).
6. **Apps of a new bot.** A bot that a Chief creates gets a copy of the
   Chief's app grants, only for the same owner and audience
   (`server/inherited-apps.ts:18-31`). At `eb9059671` the audience
   compared is `audienceOf`, so on a Team Cloud a department's people
   count (`server/inherited-apps.ts:25`) (changed in v0.1.193). A Chief with no `connectorTools`
   record may use every tool (`server/connector-verdict.ts:147-148`), and
   the new bot gets that too (`server/inherited-apps.test.ts:17`).
7. **Sends at Full.** A send through an app needs no card when the bot is
   at Full and has no rule of its own. There is no daily cap
   (`server/outbound-hold.ts:33-37`). At dispatch the server checks the bot
   again (`server/index.ts:14272-14296`).

### 3.12 The supervisor plan, and what happened to it

1. **The plan** (`docs/superpowers/plans/2026-08-31-07-delegation-task-board.md`):
   - a work item with owner, state, deadline and artifacts (`:56-83`)
   - a supervisor flag that allows one more hop, depth 2 and never 3
     (`:114-117`)
   - `maxConcurrentDelegations`, default 3, with the refusal `too_many`
     (`:114, 118`)
   - a reviewer stage: an item with `reviewerBotId` goes to `blocked`,
     then to the reviewer, and a self-review is refused (`:151-153`)
   - a reviewer chain counts against the supervisor's limit (`:153`).
2. **None of it was built.** `git grep` at `96ff84455` finds
   `maxConcurrentDelegations`, `reviewerBotId` and the work item only in
   the plan. In the code "supervisor" names only process supervisors
   (`server/oom-score.ts:8`).
3. **The file that the plan extended is gone.** `server/delegations.ts`
   (1,105 lines) was deleted in `6f38b547e`, merged in `838e320c1`
   (pull request 2702, 2026-10-12, first tag v0.1.108). The reason is in
   `docs/runtime-contract.md:141`: one tool surface, the ledger imported
   one time.
4. **The import.** At start, `importLegacyDelegations` reads
   `delegations.json` and `delegation-receipts.json`, writes assignment
   rows with an "enqueued" event, and renames both files to `*.migrated`
   (`server/runtime/import-legacy.ts:161-283`
   `server/runtime-coordinator.ts:198-205`). A second run changes nothing.
5. **The old limits.** The old `too_many` was a limit of 6 hand-offs queued
   by one thread (`6f38b547e^:server/delegations.ts:382, 401`), not a limit
   for each bot.
6. **The new limits.** Depth 4 for every bot
   (`server/runtime/types.ts:375`, `server/runtime-coordinator.ts:180`),
   24 requests for each root (`server/runtime/types.ts:376`). No board in
   `src/components/TeamMapPage.tsx`. This is about the plan of
   2026-08-31. The Team Board is a separate feature, off by default:
   [`team-board.md`](team-board.md).

### 3.13 Departments: create, move, rename, delete

1. **Create.** A write with a new `section` adds the name
   (`server/store.ts:658-666`). `POST /api/sidebar-sections {name, botIds}`
   makes a department with bots.
2. **Move a bot.** A drag in the sidebar, or "Move to department", sends
   `PATCH /api/bots/<id> {section}`:
   - The name is trimmed. Empty means General. More than 60 characters
     gives 400 (`server/routes/bot-patch.ts:201-211`, `:204-214` at
     `238f2c67e`).
   - On a Team Cloud only an Admin may change it
     (`server/request-auth.ts:577-583`, `:592-598` at `238f2c67e`). At
     `eb9059671` a Lead of the department may also move into it a bot
     that the Lead can edit, with `PUT /api/sidebar-sections/bots`
     (`server/routes/sidebar-sections.ts:174-199`) (changed in v0.1.193).
   - A change of department is a "loosening". Through the local API with
     no session, while a bot is busy, it gives 409 (`bot-patch.ts:640-656`,
     `:658-674` at `238f2c67e`).
   - A Chief that moves takes the crown of the new scope (3.4).
   - `PUT /api/sidebar-sections` and `POST` refuse a move that gives a
     department two Chiefs (409) (`server/routes/sidebar-sections.ts:54-97`,
     `:75-118` at `238f2c67e`). `setBotsSection` has no busy check.
3. **Rename** (`server/store.ts:668-729`): 1 to 60 characters, no control
   characters, no merge of two departments. Refused while a member, a
   managing Chief or a room is busy. It writes the bots, rooms and grants
   again with the new name. On an error it writes them back by hand
   (`:687-698`). The grants of an empty department are removed first.
4. **Delete** (`server/store.ts:731-760`): refused while there is work, or
   when General would get two Chiefs. Refused while a team computer is
   assigned (`server/routes/sidebar-sections.ts:42`, `:63` at
   `238f2c67e`). The bots and rooms go to General. The grants are removed.
5. **Who a bot reports to** (Team Cloud):
   `PUT /api/bots/<id>/reports-to` for an Admin or the current owner, and
   `PUT /api/team/reports-to` for an Admin, up to 200 bots
   (`server/routes/team-owners.ts:121-153`). `setReportsTo` refuses a
   second Chief for one person, then saves each bot alone
   (`server/bot-owners.ts:10-21`). When a member leaves, their bots have no
   owner, and a Chief that would be a second Chief loses the crown
   (`:43-70`).
6. **Order** (changed in v0.1.186). The server keeps one order of the
   departments, and each client shows it. `PUT /api/sidebar-sections/order
   {sections, first?}` names only the departments that move. They take the
   places that they hold together, in the new order, and the other
   departments keep their places (`server/section-context.ts:113-124` at
   `238f2c67e`). A hidden or unknown name gives 400 "unknown department:
   X", so the list cannot probe the workspace
   (`server/routes/sidebar-sections.ts:51-55` at `238f2c67e`). With
   `first: true` a device offers the order that it showed before. The server
   takes it only while nobody has set an order (`ordered`,
   `server/section-context.ts:121-122` at `238f2c67e`). A change that moves
   nothing writes nothing.
7. **Place department** (changed in v0.1.186). With "This computer and My
   Cloud together" on, the bots of the other place land first in a
   department named after their place ("My Cloud" or "This computer"). The
   person can drag them into any department. Only the desktop keeps where
   they are, for each account, in `places-together.json`. Neither server
   hears of it (`electron/places-together.mjs:436-440`, `:571-575` at
   `238f2c67e`, read in ranges, and commit `7227e1367`). The menu of this
   department has no Share (`src/components/SidebarTeamMenu.tsx:66-68` at
   `238f2c67e`).

### 3.14 The home of a bot, and where another bot lives

1. **Own home.** The server sends `own: true` only to its one owner
   (`server/index.ts:12585`, `:12572` at `238f2c67e`;
   `server/own-home.ts:27-31`). "Make <server> my
   home" moves the bots. A shared server refuses: "... has other people on
   it, so your bots stay here." (`server/own-home.e2e.test.ts:53`). After
   the move, `moved-from.json` exists, and a turn on this computer gives
   409 "This bot lives on <server> now." (`:118-119`). This computer then
   lends itself to the server, with Pause, and never lends its terminal
   (`:144-165`).
2. **Places elsewhere.**
   1. The desktop reads each place at most one time in 10 minutes. It tells
      each place the names of the bots in the other places: at most 20
      places and 500 bots for each place (`electron/two-places.mjs:16, 74-112`;
      `:14-16`, `:148-183` at `238f2c67e`). At `238f2c67e` the desktop keeps
      the last good read of each own place, for each signed-in account. A
      place that it cannot read now is told as it was, with `seen` (the time
      of that read). A place that is no longer listed is told for 7 days
      with `away: true`. Each place is told again each hour. Nobody is told
      until this computer first answers (`electron/two-places.mjs:20-22`,
      `:107-116`, `:161-163`, `:208-209` at `238f2c67e`) (changed in
      v0.1.182).
   2. `PUT /api/places/elsewhere` is for the owner only. Another caller
      gets 403. The body is at most 256 KiB, with a strict schema
      (`server/routes/places-elsewhere.ts:14-19`).
   3. The file `places-elsewhere.json` is written atomically, mode 0600
      (`server/places-elsewhere.ts:16, 99`; `:17`, `:132` at `238f2c67e`).
   4. When `coordinate_bots` names a bot that is not here, the bot gets 403
      with "X lives on Y, not here. ... Make Y my home", or a hint when the
      desktop never sent names (`:106-111`; `:139-147` at `238f2c67e`). At
      `238f2c67e` the text adds "the person's app last saw it there N hours
      ago" when that read is older than 6 hours, and a place that the app
      could not read lately gets the hint that the bot may live there
      (`:50`, `:55-60`, `:145-146`). A place with `away` is named, but
      nothing is offered there (`:92`) (changed in v0.1.182).
   5. A bot here with the same name wins (`:69-70`; `:101-102` at
      `238f2c67e`). An archived bot here gives "No bot"
      (`server/places-elsewhere.test.ts:68`). At `238f2c67e` a request by
      name that reached a bot here adds "another bot named X is on Y"
      (`alsoNamed`, `server/places-elsewhere.ts:149-152`;
      `server/index.ts:13486`) (changed in v0.1.182).
   6. At `238f2c67e`, `list_bots` and the roster of the system prompt name
      the bots of the other places, at most 12 in all. The roster of the
      system prompt never names the bots of a team
      (`server/places-elsewhere.ts:18`, `:157-171`; `server/index.ts:8155`,
      `:13011`) (changed in v0.1.182).
   7. With "This computer and My Cloud together" on, the two places are
      linked. Each roster lists the bots of both places, at most 60 names
      (`ROSTER_ALL_MAX`, `server/peer-roster.ts:326-344` at `238f2c67e`).
      A `coordinate_bots` name that a bot here and a bot of the other place
      both have is refused with 403: "A bot here and a bot of the person's
      other place are both named "X", so nothing was sent: ... Send it
      again with the id of the one the person meant". It lists at most 6 of
      each, and a paused bot of the other place is no choice
      (`server/bot-link/both-places.ts:9`, `:21-31`). An id is never
      refused (`:23-24`). So with the link on, a bot here no longer wins
      (`83d18e3af`) (changed in v0.1.182).
3. **Stand-ins.** A linked place shows stand-in bots with a private `home`
   field, not sent on the wire (`server/store.ts:157, 174`
   `server/host/bot-link-host.ts:69-78`, `:71-80` at `238f2c67e`).
4. **Lent computers follow handed-on work** only while the turn acts for
   the same person (`server/person-key.ts:58-62`).
5. **Risk.** On a self-hosted server, a loopback request with no session
   is the owner (`server/request-auth.ts:111`, `:118` at `238f2c67e`). So
   the shell of a bot can write the names that go into the prompts of other
   bots (`server/index.ts:11956, 8285`; `:11943`, `:8287` at `238f2c67e`),
   and can raise a bot to Full access (`docs/approval-levels.md:82-87`). At
   `238f2c67e` these names also go into the roster of each system prompt
   (`server/index.ts:8155`). A shared server gives such a request only the
   service scopes (`server/request-auth.ts:745-749`, `:765-769` at
   `238f2c67e`).

### 3.15 Pages in a room are view-only, and Point

1. A room member turn shows a page with `show_html`, `show_widget` or an
   app. The row has `kind: "app"` and `from.botId`
   (`server/room-pages-point.e2e.test.ts:50-51`).
2. The client gets `GET /api/threads/<thread>/messages/<id>/app`. 404 when
   the person cannot see the thread or the row has no app, 400 for a bad
   `rev` (`server/routes/chat-apps.ts:53-61`, `:75-83` at `238f2c67e`). The
   answer is `private, no-store` (`:84-85`, `:106-107` at `238f2c67e`).
3. In a room the document gets `ROOM_CAN` and `room: true`
   (`server/chat-apps.ts:228-236`, `shared/app-frame/document.ts:52-54, 100`;
   `:235-244`, `:57`, `:76-77`, `:114` at `238f2c67e`).
4. **Three layers refuse**, with the text "In a room, pages, apps and
   widgets are view-only: they cannot send messages or tell a bot what
   anyone sees." (`packages/phone-protocol/src/app.ts:185`, `:222` at
   `238f2c67e`):
   - the page script: `send` and `setContext` post nothing
     (`shared/app-frame/helper.ts:293-306`, `:305-318` at `238f2c67e`)
   - the bridge: server calls, `ui/message` and `ui/update-model-context`
     (`shared/app-frame/bridge.ts:273-274, 320, 334`; `:343-344`, `:411`,
     `:425` at `238f2c67e`)
   - the server: 409 for rpc and context (`server/routes/chat-apps.ts:99`,
     `:124-127` at `238f2c67e`) and for a widget message
     (`server/routes/bot-messages.ts:243`, `:267` at `238f2c67e`).
   - At `238f2c67e` a bot page outside a room can declare `uses` in
     `show_html`: `data` (read its bot's data), `state` (a small store of
     the page) and connector tools. The document then gets `can.data`,
     `can.state` or `can.connectors` (`shared/app-frame/document.ts:76`,
     `:81-87`). A room page gets none of these, and each layer refuses
     them: the document keeps `ROOM_CAN` (`:76`), the bridge answers "In a
     room, a page cannot read its bot's data or keep state." or "In a room,
     a page cannot call connected apps." (`shared/app-frame/bridge.ts:185-190`,
     `:366`), and the server gives 409 with the same text
     (`server/routes/chat-apps.ts:124-127`). The page script has
     `data`, `state` and `connectors` objects of the page API in a room too,
     but the bridge refuses each call (`shared/app-frame/helper.ts:323-347`)
     (changed in v0.1.182 and v0.1.184).
5. **Point.** `POST /api/groups/<id>/messages` with `pointed: [...]`. Only
   the bot that made the page gets a turn. The lead does not
   (`server/room-pages-point.e2e.test.ts:55-66`).
6. **Errors and edge cases of Point:** an unknown page gives 404. A goal
   with a pick gives 400. A page's bot on hold gives 409. The same `sendId`
   gets the first receipt again. A queued pick whose bot goes on hold is
   reported, not lost (`:76-103`).
7. **Limits:** 120 context updates in 60 seconds for each row
   (`server/routes/chat-apps.ts:49, 107`; `:70`, `:138` at `238f2c67e`). A
   page download is sent as opaque bytes with the `sandbox` policy
   (`:62-77`, `:84-99` at `238f2c67e`).

### 3.16 Which computer a room uses

Each line of `server/index.ts` in this section is at `96ff84455`. At
`238f2c67e` the cited lines from 9467 to 9559 are 2 lower, the cited
lines from 9681 to 9929 are 7 lower, 10238 and 10241 are 5 lower, and
10441 to 10458 are 4 lower. No cited range has a changed line, so the steps
did not change, except step 6.

1. `runGroupMemberTurn` always releases the member lock
   (`server/index.ts:9467-9475`).
2. **Before the claim:** refuse during a backup, restore or move. Skip a
   held member. Find the level one time (`:9492-9519`). One turn for each
   bot across chats and rooms: a busy bot gets "{bot} is busy in another
   conversation — skipped this round" (`:9545-9559`). At `54a74441f` one
   bot can run room turns in several room threads, up to its thread limit.
   The same room thread, a busy one-to-one chat or a full limit still
   blocks it (`roomTurnBlocked`, `server/index.ts:4151-4153`, `:9525-9536`
   at `54a74441f`). A second room turn of a bot on a shared or per-bot
   Local VM now fails at the lease (step 6) (changed in v0.1.190).
3. **Check again** after the awaits: the bot, the room, the membership, the
   settings, the provider, the cloud computer, busy (`:9681-9776`).
4. **Claim:** set `busyBotId` and the speaker, start the turn with the
   level, start the stall watch (`:9777-9799`).
5. **Choose the place:** "Works on applies exactly as in a 1:1, so a room is
   no loophole" (`:9801`). A room passes no pin, so there is no fallback to
   the host (`:9838`, `server/surface.ts:53-90`).
6. **Local VM:** "The speaker's desktop, never the coordinator's"
   (`:9892`). The engine must have `capabilities.computerMcp`. The target
   is `shared`, `bot:<sha256>` or `pool:<n>`. The lease claim is
   synchronous. A failed claim gives "this Local VM is already being used
   by another turn" (`:9894-9905`). The control is bound to the bot, the
   thread, the generation and the target (`:9925-9929`). At `238f2c67e`
   the room turn readies the VM with `readyLocalVmForTurn` (`:9909` at
   `238f2c67e`). When the VM does not start, the turn fails with "The
   container runtime could not start the Local VM. Check the runtime and
   try again". When the desktop is not ready in 90 seconds, the problem is
   "Timed out waiting for the Local VM desktop." (`server/index.ts:11519`,
   `server/local-vm-availability.ts:11-25` at `238f2c67e`) (changed in
   v0.1.187).
7. **After the turn:** revoke the capability before the next member
   (`:10238`). Keep the lease only on `timed_out` or `stalled` (`:10241`).
   Release it in `finally` (`:10441-10458`).
8. **The lease:** a claim fails only when another thread holds a live
   lease. A lease is dead when it expired or its bot is not busy
   (`server/local-vm-lease.ts:17-32`).
9. **The seat pool** records a seat at once, so two threads get two seats
   (`server/local-vm-seat-pool.ts:64-71`).

**Limits:**

| Limit | Value | Where |
|---|---|---|
| Lease | 30 minutes | `server/index.ts:5547` |
| Seat affinity | 30 minutes | `server/local-vm-seat-pool.ts:6` |
| `maxInstances` | 1 to 8, default 2 | `server/local-vm-settings.ts:14-36` |
| `idleTimeoutMinutes` | 5 to 1,440, default 480 | same. At `54a74441f` a bot with `localVm.keepDesktopRunning` is not stopped at idle (`server/local-vm-settings.ts:44-46`, `server/index.ts:6173`) (changed in v0.1.190) |
| Lazy claim attempts | 3 | `server/auto-vm-claims.ts:44` |
| Stall | 20 minutes with no activity | `server/group-local-vm.e2e.test.ts:942` |

**Edge cases:** a member that takes the shared desktop makes the old gate
give 401 and the new one 200. Another bot's id with this token gives 403
(`server/group-local-vm.e2e.test.ts:960-979`). Stop during readiness
dispatches nothing and releases the lease (`:890-902`). A restart runs the
room turn again one time (`:926-943`). A waiting turn does not get the
private title or the name of the holder (`:1154-1187`).

## 4. The data

**Bot fields** (`packages/phone-protocol/src/wire.ts:346-361`
`server/store.ts:154-175`), all in `bots.json`:

| Field | Meaning |
|---|---|
| `section?: string` | the department. Empty is General |
| `chiefOfStaff?: boolean` | the Chief of its scope |
| `managedSections?: string[]` | the other departments of a Chief. At most 100 of 60 characters. The load repairs bad values (`server/store.ts:347-350`) |
| `createdBy?`, `reportsTo?` | lower-case emails, Team Cloud only |
| `defaultBot?: {person?}` | the person's default helper bot |
| `approvalMode?`, `autoApprove`, `alwaysAllow` | no `approvalMode` means Full |
| `approvalGrant?` | `{requestId, mode, phase, ...}`. An uncommitted grant falls back to Ask at load (`server/store.ts:356-374`) |
| `lastTeamSetupReceipt?` | `{requestId, result}`, one slot, never sent to clients (`server/store.ts:169, 174`) |
| `home?` | `{place, placeName, botId, kind?, gone?}`, on stand-ins only, private |
| `movedTo?` | `{team, state: moving or moved, at}` (`wire.ts:110-114`) |

**Thread fields:** `approvalMode`, `autoApprove`, `alwaysAllow`. The
delegated level is written here (`server/host/delegated-level.ts:64`).

**Team set-up types** (`packages/phone-protocol/src/team-setup.ts:3-56`):
`TeamSetupRequest`, `TeamSetupOperation` (create, update), `TeamSetupFields`,
`TeamSetupResult` with the states "applied", "denied", "cancelled",
"failed" and "pending", and `TeamSetupUndo`. The request is stored as
`card.teamSetupRequest` on a chat message of kind "options"
(`server/team-setup-requests.ts:370`).

**Revision:** the SHA-256 hex of the JSON of the values before
(`server/team-setup-requests.ts:66-87`).

**Decision rows:** tool `set_up_team`, `create_bot` or `delete_bot`.
Decision `auto-approved`, `card-shown`, `user-approved`, `user-denied` or
`user-undone` (`server/index.ts:13293-13309, 9131-9134, 9326-9331`).

**Files:**

| File | Format |
|---|---|
| `section-contexts.json` | `{version: 1, sections, contexts: {name: {text, updatedAt}}, memoryKeys}`, mode 0600, atomic, text at most 24,000 bytes (`server/section-context.ts:12-26, 76-79`). At `238f2c67e` it also has `ordered?: true`, and the order of `sections` is the order of the departments for each client (`:13-29`, `:80-83`) (changed in v0.1.186). At `eb9059671` it also has `members` (the people of each department), `coordination` and `defaults` (`server/section-context.ts:34-48`, `:63-72`) (changed in v0.1.193) |
| `places-elsewhere.json` | `{v: 1, self, places: [{name, kind, bots}], at}`, mode 0600 (`server/places-elsewhere.ts:17-25`). At `238f2c67e` each place also has `seen?` and `away?: true`, at most 20 places and 500 bots of 1 to 80 characters (`:17-29`) (changed in v0.1.182) |
| `teammate-skills/<requestId>.json` | `{chiefId, changes: [{botId, name, action, contentSha256}]}`, folder 0700, file 0600, until Undo or a denial (`server/host/teammate-skills-host.ts:37-41`, `:48`, `:55-59` at `238f2c67e`) (changed in v0.1.187) |
| `moved-from.json` | `{computer, at, told}` (`server/own-home.test.ts:47`) |
| `local-vm-stops/<sha256>.json` | `{stoppedAt}`, folder 0700, file 0600 (`server/local-vm-stop-reason.ts:7-15`) |
| `delegations.json` | old, imported one time, renamed `*.migrated` |

**Room fields:** `section`, `memberIds`, `dm`, `defaultResponder` (member,
auto or mentions), `busyBotId` (cleared at load,
`server/store.ts:430-432`). On the wire, `chiefAbsent: {botId, name} | null`.

**App document:** `{v: 1, messageId, rev, srcdoc, csp, network, can, room?}`,
computed, not stored (`shared/app-frame/document.ts:58-101`). At
`238f2c67e`, `can` of a bot page outside a room can have `data`, `state` and
`connectors`, from the `uses` that the page declared and that the page
document stores (`shared/app-frame/document.ts:62-87`,
`server/chat-apps.ts:92-95`) (changed in v0.1.182). A pick is
`{appId, rev, tag, role, text, selector, html}` on the user message.

**In memory only:**

- the queue of new department grants (`server/department-grants.ts:21`)
- the `resolving` set of set-up requests (`server/team-setup-requests.ts:506-507`)
- the turn counters `createdBots` and `createdRooms`
- the open send holds (`server/outbound-requests.ts:22`)
- the VM leases, the seat affinity, the lazy claims and the member lock
  (`server/index.ts:3478, 5547-5552`).

## 5. The UI

**Settings, Permissions** (`src/components/bot-settings/PermissionsSection.tsx`):

- The Chief card with a crown and a switch: "Chief of Staff", "One for
  {section}", "This is the primary contact for {section}. It can create and
  coordinate specialists in this department, then combine their work into
  one answer." It is hidden on a team (`:63-111`, `en.json:3572-3580`;
  `en.json:3691-3699` at `238f2c67e`).
- "Also in charge of", a checkbox for each department and **Save
  departments** (`ManagedTeamsSettings.tsx:13-37`, `en.json:7416-7421`;
  `en.json:7581-7586` at `238f2c67e`).
- "Approval level" with "Apply Full access to all threads" (`:113-137`).
- "Sending on your behalf": "Ask every time" or "Send without asking"
  (`:165-200`).

**Team set-up in the chat** (`src/components/ApprovalCard.tsx`):

- The settled line: a check icon and "{name} set up the team: added @A;
  updated @B", or "{name} deleted @X", with **Undo** (not for a deletion)
  and **Details** (`:214-343`, `en.json:1140-1157`; `:215-350`,
  `en.json:1166-1183` at `238f2c67e`).
- Undo errors: "Changed since, so it can't be undone here." or "Couldn't
  undo: {error}".
- The review card (Cloud owner only): the title, the detail, "Waiting for
  your confirmation below", and the buttons "Cancel" (first focus) and
  "Apply setup" or "Delete bot" (`:534-597`, `:541-604` at `238f2c67e`
  `src/components/PendingApproval.tsx:121-125, 337-363`).
- The title and detail are English text from the server. Only the buttons
  and states are translated (`ApprovalCard.i18n.test.ts:229-252`).

**Rooms:**

- The Chief absent line: "{name}, your Chief of Staff, isn't in this room,
  so work handed out here runs at each bot's own approval level." and
  "Add {name}" (`en.json:5318-5319`, `RoomChiefAbsent.tsx:20-23`;
  `en.json:5446-5447` at `238f2c67e`). Only an Advanced room shows it (3.5)
  (changed in v0.1.182).
- The notice after a new Chief (`en.json:353`, `:369` at `238f2c67e`).
- A room page row has **Full screen** and **Point**, no **Share**
  (`scripts/testing/room-pages-ui.e2e.test.ts:184-187`). An app button
  shows "Error -32000: ..." with the view-only text (`:188-199`).
- Rows for a computer wait: "Waiting for its turn on this computer",
  "Computer free", "Parked — it continues automatically when the computer
  is free" (`server/group-local-vm.e2e.test.ts:321, 1016, 1143`).

**A teammate's thread:** "Full access — handed on by X, from Y, a Chief of
Staff on Full access" (`server/host/delegated-level.ts:70`).

**Places:** "Make <server> my home", a frozen screen that names the server,
and the line "X lives on Y, so that mention didn't reach it: bots work
together only within one place." (`server/places-elsewhere.ts:124`, `:185`
at `238f2c67e`).

**The sidebar** (`src/components/SidebarTeamMenu.tsx:56-78`): the
department menu has "Add bots", "Mark all as read", "Pause department"
(owner or Admin only), "Set for all bots in this department…", "Rename
department", "Share", "Delete department". At `238f2c67e` the order is "Add
bots", "Rename department", "Settings for all bots…", "Pause department",
"Mark all as read", "Share", "Move up", "Move down", a separator and
"Delete department" (`src/components/SidebarTeamMenu.tsx:60-90`,
`en.json:2279`). "Move up" and "Move down" show only on the phone layout
(`:71-73`). A place department (3.13, point 7) has no "Share" (`:66-68`).
The bots of a department keep their place in the list while they work or
wait (`src/components/Sidebar.departments.test.ts`) (changed in v0.1.182
and v0.1.186). The bot menu has "Move to
department" with "New department…" and "Remove from department". The
delete text: "Its bots and group chats stay, with their conversations,
outside any department. The department and its shared instructions are
deleted. This cannot be undone." A Chief's delete offers "Archive instead"
(`Sidebar.departments.test.ts:419-500`, `:419-509` at `238f2c67e`).

**Not in the UI:** a board (of the plan of 2026-08-31; the Team Board of
[`team-board.md`](team-board.md) is separate), a list of delegated work, a
reviewer. "Who
reports to whom" and "Set owner for all bots" are in
`chat-and-teams.mdx:75-80` but not in `src/`.

"Move to {team}" (`src/components/MoveToTeam.tsx`) moves a bot into a Team
Cloud. Team Cloud is out of scope. The flow is in the report of the
`board-and-ui` group.

## 6. The tests

| File | What it checks |
|---|---|
| `server/chief-of-staff.test.ts` | the rules of `chiefTidies`, the roster cut at 40, the full Chief prompt, the owned Chief, `@everyone` only to a Chief |
| `server/team-roster-prompt.test.ts` | the rules do not change when a bot joins. The roster is not in the process key. A warm process gets a note |
| `server/peer-roster.test.ts` (ranges), `server/peer-roster-owners.test.ts` | reach across departments. Authority only through grants. Malformed grants. Refusal texts. An owned Chief. At `238f2c67e` also: a Chief changes the setup of a shared bot in its departments, and the bots of the person's other places in the roster (`server/peer-roster.test.ts:144`, names only read) |
| `server/host/chief-rooms.test.ts` | rooms follow the new Chief. A busy room is skipped. The absent line cases |
| `server/host/delegated-level.test.ts` | each hop. A thread that a hand-off opened is never lowered. Outside work brings no level. Rooms. A cycle stops at 32 hops |
| `server/chief-level-delegation.e2e.test.ts` | a Chief at Auto raises a teammate's thread. A Chief at Ask raises nothing |
| `server/chief-level-every-hop.e2e.test.ts` | two hops, in threads and in a room. An ordinary bot passes nothing |
| `server/chief-rooms.e2e.test.ts` | only a Chief gets the Chief tools. A Chief makes and changes a room. A call after the turn is refused |
| `server/routes/internal-chief-team.test.ts` | the catalog is only for an active Chief, also after a wait |
| `server/section-context.test.ts` | the department file, its limit, mode 0600, rename, delete |
| `server/bot-owners.test.ts`, `server/routes/team-owners.test.ts` | a member who leaves. Owner changes give audit rows |
| `server/team-setup-requests.test.ts` | checks, merge, revisions, deny, duplicates, Stop, the receipt, apply at once, the lease, the busy exemption, Undo, the default bot, the bot limit |
| `server/team-setup.e2e.test.ts` | a set-up at Ask applies with no card. A request for another bot gives 403. Undo after a change gives "changed-since". A deletion. `create_bot` in a chat and a room |
| `server/bot-deletion-write-failure.e2e.test.ts` | a failed write keeps all. A retry succeeds |
| `server/store.test.ts:2845-2918` | one save, the receipt after a replay and a reload, a Chief replacement |
| `server/index.test.ts:4489-4554` | a change during a slow clean-up cancels the deletion |
| `server/full-access-default.e2e.test.ts` | Full with no stored field on three engines. Ask on all threads stays after a restart |
| `server/full-access-workflows.e2e.test.ts` | one Full turn applies five kinds of change. New bots get the Chief's apps. A late token gets 401. A change out of scope is refused. The Chief's Full stays on Ada's thread. A restart runs the teammate one time |
| `server/inherited-apps.test.ts`, `server/direct-apply.test.ts`, `server/host/teammate-prompts.test.ts`, `server/outbound-hold.test.ts` | copy only for the same owner. Apply at every level. "for certain" only at Full. 40 sends a day with no card |
| `server/own-home.test.ts`, `server/own-home.e2e.test.ts` | owner rules. The move survives a kill. No routine runs two times. Lending |
| `server/places-elsewhere.test.ts`, `server/places-elsewhere.e2e.test.ts` | the texts. Owner only. Names only. Kept across a restart. A shared server is never told. At `238f2c67e` also: a place that the app could not read lately, `away`, `list_bots` and the system-prompt roster, cleaned names (names only read) |
| `server/person-key.test.ts` | lending to handed-on work only for the same person |
| `server/room-pages-point.e2e.test.ts` | a pick goes only to the page's bot. 404, 400, 409. The same `sendId`. A queued pick on hold is reported |
| `server/routes/chat-apps.test.ts` | no cache. Opaque download. 120 updates a minute. A room app is view-only to each viewer of the room. Rpc and context in a room give 409 |
| `scripts/testing/room-pages-ui.e2e.test.ts` | a real window. Point and no Share. A click on send posts nothing. Skipped when the browser binary is missing |
| `server/group-local-vm.e2e.test.ts` | 41 cases: a speaker claims its own VM. The gate after settle, expiry, a hand-off. 403 for another bot. Stop and stall. A rerun after a restart. Pool limits. Lazy claims |
| `server/local-vm-lease.test.ts`, `server/local-vm-seat-pool.test.ts`, `server/auto-vm-claims.test.ts` | renew, expire, no revival. Two seats at once. A claim fires one time and fails closed after 3 attempts |
| `src/components/SidebarTeamMenu.test.ts`, `src/components/Sidebar.departments.test.ts` | mark as read. Drag and keys. Only Admins drag. Rename and delete. "Archive instead" |

No test exists for `server/department-grants.ts`, for two `create_bot`
calls at the same time, for a Chief turn with no person on a local server
that calls `propose_team_setup`, or for the Chief absent line with an owned
Chief.

## 7. Ours compared

Our crates have little of this now: `bot-protocol` has `BotId`, `ThreadId`,
`TurnId`, `MessageId`, `Message` and `Event`
(`crates/bot-protocol/src/lib.rs:7-9`). `bot-core` has an echo function
(`crates/bot-core/src/lib.rs:3`). So each row says where the part goes.

| Part | Reference | Ours |
|---|---|---|
| Department, Chief, managed departments, owner | `server/store.ts:154-175, 640-760, 1640-1658`, `shared/bot-owner.ts` | `bot-protocol`: a `DepartmentId` and the bot fields. `bot-core`: a team module with the store rows. Not built |
| Reach and authority | `server/peer-roster.ts:22-136` (`:22-144` at `238f2c67e`, with `canManageSetup` at `:82-89`) | `bot-core`: two pure functions with typed refusals, and the rule for a change of setup (changed in v0.1.187). Not built |
| The Chief level | `server/chief-level.ts:17-25` | `bot-core`: a role of the bot. Not built |
| New department to the Chief | `server/department-grants.ts` | `bot-core`: in the same transaction as the new department (section 8, point 5) |
| Team set-up request and deletion | `server/team-setup-requests.ts`, `server/store.ts:1328-1462` | `bot-core`: one request type, applied in one transaction with its receipt. `bot-engine`: the three Chief tools. Not built |
| When a change applies at once | `server/direct-apply.ts`, `server/index.ts:3036-3039` | `bot-core`: one pure function (P112 of [`approval-levels.md`](../../plan/approval-levels.md)) |
| Delegated level | `server/host/delegated-level.ts` | `bot-core`: a field of the assignment (P222 of [`bot-coordination.md`](../../plan/bot-coordination.md)) |
| Chief absent line, room re-target | `server/host/chief-rooms.ts`, `src/components/RoomChiefAbsent.tsx` | `bot-core` for the rule, `bot-desktop` for the line. Rooms have no step (P219) |
| View-only room pages | `shared/app-frame/document.ts:52-54`, seven checks | `bot-protocol`: one `AppCan` from the thread kind. No step |
| Computer of a room | `server/index.ts:9801-9929`, `server/local-vm-lease.ts` | `bot-core` runtime rows, through `TurnRunner`. No step |
| Own home, places elsewhere | `server/own-home.ts`, `server/places-elsewhere.ts` | not planned (`../reference-features.md`, row "Make this server my home") |
| Supervisor, concurrency limit, reviewer | the plan only | nothing. The runtime limits of step 13 (P164) |
| Sidebar and settings UI | `SidebarTeamMenu.tsx`, `PermissionsSection.tsx`, `ManagedTeamsSettings.tsx` | `bot-desktop`. Not built |

## 8. Where we can be better

The update to v0.1.195 adds the proposals P1442 to P1445 in
[`../../plan/team-structure.md`](../../plan/team-structure.md): the
department rule as an argument that cannot be missing (P1442), one field for
the reach between departments (P1443), a room that does not open the rule
(P1444), and the team's rules from a portal (P1445, later, follows the
reference).


1. **Keep reach and authority as two checks.** This follows the reference
   (`server/peer-roster.ts:25-26`). Reason: it is the end state after two
   reversals, and it keeps "may talk" and "may change" apart. At
   `238f2c67e` the reference has a third check for a change of setup,
   `canManageSetup`, which needs authority but not reach
   (`server/peer-roster.ts:82-89`) (changed in v0.1.187). So "may change"
   no longer needs "may talk" for a real Chief.
2. **A department has an id, and its name is a field.** The reference
   finds a department by its name. So a rename writes all bots, rooms and
   grants again, is refused while busy, and needs a hand-written rollback
   (`server/store.ts:668-729`). Reason: with an id, a rename changes one
   row and never waits for work, and an old grant cannot come back.
3. **One Chief for each scope is a store constraint.** The reference checks
   it in five places with two answers: refuse (409) or take the crown
   (`server/routes/sidebar-sections.ts:54-97`
   `server/routes/bot-patch.ts:761-764`, `server/store.ts:407-421`. The
   first two are `:75-118` and `:788-791` at `238f2c67e`).
   Reason: a unique index makes two Chiefs impossible. One function
   decides "refuse or take the crown".
4. **A Chief change is one transaction.** The reference saves the bot, then
   the crown, and changes memory before the save
   (`server/routes/bot-patch.ts:742, 761-764`
   `server/store.ts:1646-1656`). Reason: the AGENTS.md rule "the row and
   its event in one transaction". A crash cannot leave two Chiefs.
5. **The new department and its grant are one transaction.** The reference
   uses a microtask and a queue in memory
   (`server/department-grants.ts:19-57`). Reason: a crash cannot lose the
   grant, and the code is shorter.
6. **A receipt for each request.** The reference keeps one receipt slot on
   each Chief (`server/store.ts:169`). Reason: with many open cards, a
   card that applied can show "cancelled".
7. **A typed snapshot for the revision.** Keep the idea of a revision of
   only the touched fields (`server/team-setup-requests.ts:66-87`), but
   hash a typed value. Reason: a new field or a new field order cannot
   change the hash without notice.
8. **A new bot never gets more than the Chief that made it.** A Chief at
   Ask makes bots at Full with its own apps, and a Chief with "every tool"
   makes bots with "every tool" (`server/store.ts:1343-1354`
   `server/inherited-apps.test.ts:17`). Reason: the default must be narrow.
   A team change is an access right.
9. **The same fence on every host.** The reference fences set-up and
   deletion only in a Cloud guest turn and in a read-and-draft run
   (`server/index.ts:12738`, `server/read-and-draft.ts:34-41`). Reason: an
   unattended turn reads text that nobody here wrote. It must not change
   the team on any host. (At `3597bf62b6` the reference goes the other
   way on a desktop, a self-hosted server and a Cloud that only its owner
   used: an outside event's turn of a Chief hands its level down. See "Changes up to `3597bf62b6`", item 2, and P1903 of the plan.)
10. **Check and count a turn limit in one step, and use one limit for all
    creates.** `create_bot` counts after an await, and `propose_team_setup`
    has no limit for each turn (`server/index.ts:13996-13998`). Reason: two
    calls at the same time pass the check.
11. **Undo and apply use one guard.** `undo` has no lock, `resolve` has one
    (`server/team-setup-requests.ts:459-493, 506-507`). Reason: two Undo
    requests at the same time.
12. **A deletion in two steps.** Record "deleting" with the list of outside
    computers before it deletes them (`server/index.test.ts:4515-4534`).
    Reason: a cancel after a partial clean-up is visible, and a retry can
    finish it.
13. **The Chief's retry limit is in the runtime.** The reference has only
    the prompt line "Never retry the same thread more than twice"
    (`server/chief-of-staff.ts:93`, `:101` at `238f2c67e`). Reason: the
    runtime owns work state,
    and a prompt does not enforce a limit.
14. **A typed scope for the Chief.** The scope is a string, and that string
    compare is why the Chief absent line misses an owned Chief
    (`shared/bot-owner.ts:23-26`, `server/host/chief-rooms.ts:25-26`).
    Reason: an enum makes the compiler check the comparison.
15. **One view-only type for room pages.** The reference checks for a room
    in seven places (`helper.ts:294, 303`, `bridge.ts:274, 320, 334`
    `routes/chat-apps.ts:99`, `routes/bot-messages.ts:243`). Reason: a room
    document with `message: true` cannot exist. At `238f2c67e` these are
    `helper.ts:306, 315`, `bridge.ts:344, 411, 425`,
    `routes/chat-apps.ts:124-127` and `routes/bot-messages.ts:267`. The page
    `uses` (data, state, connector tools) add two more room checks: the
    document (`shared/app-frame/document.ts:76`) and the bridge
    (`shared/app-frame/bridge.ts:366`) (changed in v0.1.182).
16. **A lease lives with the thread's open turn, and claims are runtime
    rows.** The reference ties a lease to bot busy and keeps claims in
    memory (`server/local-vm-lease.ts:18`, `server/index.ts:5547-5552`).
    Reason: our plan has no busy flag on the bot (P182), and one recovery
    path clears all claims at start.
17. **A loopback request is not the owner.** The reference trusts each
    local process as the owner on a self-hosted server
    (`server/request-auth.ts:111`). Reason: the shell of a bot must not
    raise its own level or write text that goes into other bots' prompts.
18. **Names from another place are data.** Put the names in a typed list,
    and build the sentence from a fixed template
    (`server/places-elsewhere.ts:116-119`). Reason: the AGENTS.md rule that
    text that opens a delegated turn is built from stored data. At
    `238f2c67e` the sentence is built in `livesElsewhere`
    (`server/places-elsewhere.ts:89-96`), and the names also go into the
    roster of each system prompt (`:157-171`). `peerName` removed brackets
    before, and now also removes bidi controls and zero-width characters
    (`server/peer-roster.ts:289-292`) (changed in v0.1.182).
19. **The engine cap is a capability.** The reference checks driver names
    (`server/auto-approve.ts:58`). Reason: the AGENTS.md rule.
20. **Do not build the supervisor plan now.** The reference wrote it and
    never built it. The runtime of step 13 already has the owner, the
    state, the parent and the depth of each assignment
    (`server/runtime/types.ts:80-90`). Reason: a read-only board can come
    later from the assignment rows, with no new store.

**Problems of [`../changelog.md`](../changelog.md) section 5 that the
reference has here:**

| Problem | Here | Evidence |
|---|---|---|
| "Busy" and races between bots | yes | the `create_bot` counter after an await (`server/index.ts:13996-13998`). `undo` has no lock. A lease lives on bot busy (`server/local-vm-lease.ts:18`). Many guards exist: busy refusals for rename and delete (`server/store.ts:677-679, 734-736`), checks again after each await (`server/index.ts:9681-9776`). At `54a74441f` the busy state of a room turn is kept for each room thread, but the member lock, the room activities, the bot-level `busy` and `groupTurnsForBot` must agree, and the board reads only the bot-level `busy` (`server/room-member-lock.ts:7`, `server/room-activities.ts:7`, `server/store.ts:1625`, `server/index.ts:4422-4431`, `:11353`) (changed in v0.1.190) |
| The same work two times or lost | handled, one edge | the receipt (`server/store.ts:1331`). The one slot for each Chief (3.10). A new department grant in memory (`server/department-grants.ts:21`). A cancelled deletion after a computer was deleted |
| State lost at a restart | partly | pending cards and receipts are stored. Send holds, leases, claims, the member lock and the grant queue are in memory only |
| A secret or an access right in the wrong place | yes | the delegated level stays on the thread (`server/host/delegated-level.ts:64`). New bots at Full with the Chief's apps (`server/store.ts:1343-1354`). Loopback is the owner (`server/request-auth.ts:111`). An unattended Chief turn on a local server is not fenced from set-up (3.6, from the code, not run) |
| The approval model changed | yes | the review card came in v0.1.103 and went in v0.1.115. Now a change applies at every level (`server/direct-apply.ts:1-5`). A Chief's level now reaches each hop, not only the first (`server/chief-level-every-hop.e2e.test.ts:8-9`) |
| A feature added, then removed or reversed | yes | departments limited reach from `c0af8050a` (2026-09-13) to `78c79a440` (v0.1.128). The `peers` list came in `87814c65f` and went in `5819d22d6` (v0.1.152), with the peer approval cards. `server/delegations.ts` went in v0.1.108. The supervisor plan was never built. In v0.1.193 a department's people list is part of the audience on a Team Cloud, so departments narrow reach again there (`server/department-access.ts:108-116`, `server/peer-roster.ts:134-138`) (changed in v0.1.193). In v0.1.201 (`fc917b752e`) the outside marks of v0.1.196 are gone, and a desktop's test "brings no level down from a webhook's Chief" became "hands a webhook's Chief's level down" (see "Changes up to `3597bf62b6`", item 2) |

**Corrections for the research files:**

- [`../changelog.md`](../changelog.md) section 6 says "departments
  (v0.1.125) -> "Departments are folders now, not walls" (v0.1.128)". It
  reads as if departments were removed. Only their limit on reach was
  removed, and that limit is older than v0.1.125. Departments still limit
  authority, set-up and deletion.
- `../changelog.md` and `../changelog-check.md` have no row for v0.1.152:
  the `peers` list, the peer approval cards and the escalation flag were
  removed (`5819d22d6`).
- [`../reference-features.md`](../reference-features.md) rows 96 to 98
  (supervisor, limit, reviewer) have the state "not stated". The code shows
  "not built".
- The docs of the reference are out of date in these places:
  - `docs/verification/team-setup.md:24-37, 48-49, 101-109` (the cards,
    and "New specialists use Ask");
  - `docs/verification/full-access.md:38-39` ("retains four pending
    reviews");
  - `chat-and-teams.mdx:55, 75-80`.

## 9. Not verified

- Batch 26 (`3597bf62b6`): `fc917b752e` was read in the hunks of
  `server/host/outside-lineage.ts` (whole file after the change),
  `server/peer-provenance.ts`, `server/wait-host.ts` and
  `server/runtime-coordinator.ts`, and in the test names and the desktop
  cases of `server/outside-lineage.e2e.test.ts`. Its `server/index.ts`
  part was not read line by line. No test was run. Whether the level of a
  Chief comes down from its webhook turn on a self-hosted server with
  people other than the owner was not traced: `handsNoLevel` gives false
  off a Cloud for each server (`server/host/outside-lineage.ts:136`), and
  `mayRaise` adds no check of the person off a Cloud
  (`server/index.ts:3853`).
- Batch 25 (`551b3a887f`): the commits of the bot link (`d4b921748a`,
  `34057b388f`, `a33378df64`) and `379ab3015c` were read only in the
  hunks of the files that this file cites. `heldToOwner` was read, but
  not run. The cites at commits older than `26a102f16` in
  `server/index.ts` were not mapped to `551b3a887f`, except the ones in
  item 5 of that section.
- Batch 24 (`741b0e8684`): that the route turns a `TeamSetupError` of
  `prepare` into an `error` string that the proxy shows to the Chief. The
  catch of the route in `server/index.ts` was not found. The text of
  `planProblem` is checked by `server/team-setup-requests.test.ts:246-257`
  only, and no test was run. Which other engines than Antigravity get a
  collapsed `propose_team_setup` schema was not checked.
- Batch 23 (`68e42e6e61`): that a Chief's routine or event turn hands work
  to a bot of its own department that other people see, with no person
  check, comes from reading `server/host/personal-reach.ts:65-66` and
  `packages/phone-protocol/src/departments.ts:201`. No test was run, and
  the tests of the reference were not searched for this pair.
- The update of 2026-12-05 (`26a102f16`):
  - No test of the reference was run. The facts come from the code and
    the test sources.
  - Whether code runs `canReach` before `server/index.ts:3686` sets the
    department rule. The rule then allows each pair
    (`server/peer-roster.ts:155`).
  - Whether a person, not a Chief, is the only maker of most rooms in
    practice. The Chief's room tool lets a room join a specialist and
    another department's Chief (`server/index.ts:13990-13991`;
    `server/host/room-access.ts:37-38`). No test covers it.
  - What the admin portal does with the roster and the model list. The
    portal is in another repository.
  - The window (`src/`): the Coordination dialog and the Team map were
    not read.

- The race of the `create_bot` counter, the save failure of
  `setChiefOfStaff` and the lost grant of `department-grants.ts` come from
  reading the code. No test shows them.
- Whether an ordinary bot can use `canManage` in its own department
  through a route. `hasTeamAuthority` gives it authority
  (`server/peer-roster.ts:33`). The routes that call it were not all read.
- Whether a Chief turn with no person on a local server (a routine with
  normal access, a webhook) has the Chief tools listed and reaches
  `propose_team_setup`. The fence code says that nothing stops it. No run
  was done.
- What happens when a card is approved after a restart and its parked node
  is gone (`server/index.ts:1993-1998`).
- Two Undo requests at the same time for one card.
- What an open "Send on your behalf?" card shows after a restart.
- Where the internal route turns the status of a `TeamSetupError` into the
  HTTP status.
- Whether other code adds a new department of a set-up to the department
  list. `applyTeamSetup` saves only `bots.json` (`server/store.ts:1380`).
- The VPS case of a deletion: the code deletes the bot when the VPS does
  not answer (`server/index.ts:8958-8961`), and the verification doc says
  that it keeps the bot.
- The rule that a computer's sleep is not silence (v0.1.142, v0.1.178) was
  not found in the ranges read.
- Not read: `retryThread` and `chiefForBot` (`server/incidents.ts`),
  `personal-reach.ts`, `linked-roster.ts`, `TeamDialog.tsx`,
  `Sidebar.tsx`, `TeamMapPage.tsx` (grep only), `readyLocalVmForTurn`,
  `mountHostComputer`, the Point frame script, `server/bot-link/link.ts`,
  `electron/own-home-main.mjs`, `server/move-freeze.ts`,
  `server/routes/bot-messages-apps.test.ts`, `server/page-files.test.ts`,
  and the test names only of `server/connector-verdict.test.ts`.
- The body of pull request 2702. Only its merge message and
  `docs/runtime-contract.md` give the reason.
- Whether the release note of v0.1.152 names the removal of the `peers`
  list.
- From the update to v0.1.187:
  - Who may call `PUT /api/sidebar-sections/order`. The commit message of
    `13a7a61be` says an admin. No check for the path was found in
    `server/request-auth.ts` or in the route. Closed at `eb9059671`: the
    path is not in `CLIENT_ALLOW`, so `requiredScope` gives "admin"
    (`server/request-auth.ts:512-516`, `:564-571`), and a session without
    that scope gets 403 (`:735-737`) (changed in v0.1.193).
  - `server/bot-link/link.ts` was read as a diff only, and
    `electron/places-together.mjs` in ranges only.
  - The tests `server/teammate-skills.e2e.test.ts`,
    `server/host/teammate-skills-host.test.ts` and
    `server/chief-shared-department-bot.e2e.test.ts` were read as diffs or
    names only.
  - Whether a Chief at Ask gets the teammate-skills card or the change at
    once off a Cloud. `stage` follows `appliesDirectly`, which was not
    read again at `238f2c67e`. Checked after v0.1.187: `appliesDirectly`
    is the same at `fa1a92378` (`server/index.ts:3041-3043`). Off a Cloud
    it gives "level" at Ask, so the change applies at once when each
    target is covered (changed after v0.1.187).
- After v0.1.187 (`fa1a92378`):
  - Who can see a card in the conversation of a Chief on a Team Cloud,
    so who can read the name of a restricted bot on it.
  - The visibility that a bot gets from a `create` of a team set-up. The
    set-up fields have no `visibility` (`shared/team-setup.ts`).
  - `server/index.ts`, `server/peer-roster.ts` and
    `server/team-setup-requests.ts` were read in the changed ranges only.
  - The tests of the reference were not run.
- In v0.1.190 (`54a74441f`):
  - A second room turn of a bot on a shared or per-bot Local VM fails at
    the lease. This is from the code (`server/index.ts:9879-9880`). No
    test of the reference runs two room threads of one VM bot.
  - Who may set `localVm.keepDesktopRunning` on a bot. The route checks
    only the shape of the value (`server/routes/bot-patch.ts:480-490`).
  - `server/index.ts` and `server/store.ts` were read in the changed
    ranges only. The test `server/room-parallel-threads.e2e.test.ts` was
    read by its name and its first lines, and not run.
- From the update to v0.1.192 (`b73c43d5e`):
  - A Chief that sets `bots.teammateSkills` back to `apply` and then
    applies changes to teammates. This is read from the code. No test of
    the reference runs the two calls in one turn, and nobody ran it.
  - The approval of a card that was made before a change to `off`. Read
    from the code, not tested.
  - The release note of v0.1.192 was not read. `announcements/releases.json`
    at `b73c43d5e` stops at 0.1.187.
  - The window part of the setting (one row in Advanced mode, under "You
    and your bots → Limits", from the commit message) was not read.
  - The citations of `server/index.ts` at commits older than `54a74441f`
    were not found again.
- v0.1.197: no new item. The UI of the list of own places was not read.
- v0.1.198: the room line under a member of a third place was read from
  the diff of `server/host/bot-link-rooms.ts` and from the test names of
  `server/bot-link/link-crossing.test.ts:184-217`. The whole file
  `bot-link-rooms.ts` was not read.
