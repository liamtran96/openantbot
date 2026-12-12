# Plan: Team structure

The proposals from the research file
[`../research/features/team-structure.md`](../research/features/team-structure.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 14, decisions, and a gap for rooms (P286).
- **State:** all open.
- **Update of 2026-12-05:** Updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. The new proposals are P1442 to P1445. Their lines are at
  `26a102f16`. 
- **Batch 23 (2026-12-07):** the notes of batches 20, 21 and 22 were
  applied. The sections "Corrections at `68e42e6e61` (batch 23)" and "New
  facts at `68e42e6e61` for proposals that exist (batch 23)" are at the
  end. No new proposal.
- **Batch 24 (2026-12-08):** updated to `741b0e8684` (after v0.1.198).
  One new proposal, P1728, in the section "New proposals from the update
  to `741b0e8684`" at the end.
- **Batch 25 (2026-12-09):** checked at `551b3a887f` (after v0.1.199).
  No team rule changes and no new proposal. The sources that moved are in
  the section "Changes up to `551b3a887f`" at the end.
- **Batch 26 (2026-12-12):** checked at `3597bf62b6` (the release
  v0.1.201). No team rule changes. One commit of another group
  (`fc917b752e`) lets the work of an outside event hand a Chief's level
  down on a desktop, a self-hosted server and a Cloud that only its owner
  used. One new proposal, P1903, and the sources that moved are in the
  section "Changes up to `3597bf62b6`" at the end.
- **The main finding:** reach is wide and authority is narrow. Any bot
  reaches any visible bot with the same audience, but a Chief changes only
  the bots of its department, of its managed departments or of its person
  (`server/peer-roster.ts:70-81`, `:124-128`). On a local server a team
  change applies at once, at every level, and a new bot starts at Full
  access with the connected apps of the Chief (`server/store.ts:1343-1354`).

## Proposals

- **P272 (decision, step 14). A new bot never gets more than its Chief.** It
  never gets a higher level or more apps than the Chief that made it, and it
  never copies "every tool".
  - **Problem in the reference:** On a local server with no saved default, a
    Chief at Ask makes new bots at Full access with copies of its own apps.
    A Chief with no app record ("every tool") makes bots with every tool too
    (`server/store.ts:1339-1353`;
    `packages/phone-protocol/src/approval-mode.ts:76`, `:102`;
    `server/inherited-apps.test.ts:17`). The release problem: "The approval
    model changed" (v0.1.94, v0.1.109, v0.1.115).
  - Why: better than the reference. A Chief at Ask makes bots at Full with
    its own apps. A team change is an access right, so the default is narrow.
  - Source: `server/store.ts:1343-1354`; `server/inherited-apps.ts:18-31`;
    `server/inherited-apps.test.ts:17`; `server/connector-verdict.ts:147-148`.
- **P273 (plan, step 14). The same fence on every host.** A turn with no
  person behind it cannot set up, create or delete bots.
  - **Problem in the reference:** Off a Cloud the outside fence never runs.
    So on a local server, a webhook turn or a routine run that is not
    read-and-draft can set up, create or delete bots. The change can apply
    at once with no card (`server/host/outside-lineage.ts:76-77`;
    `server/index.ts:12727-12728`, `:3037-3038`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.20, v0.1.141).
  - Why: better than the reference, which fences only a Cloud guest turn and
    a read-and-draft run. An unattended turn reads text that nobody here
    wrote.
  - Source: `server/host/outside-fence.ts:5`, `:54-56`;
    `server/index.ts:12738`; `server/host/outside-lineage.ts:76-77`;
    `server/read-and-draft.ts:34-41`.
- **P274 (decision, with P243). A local request with no session is not the
  owner.** The desktop app and the CLI get a token for each launch. An engine
  never gets it.
  - **Problem in the reference:** Outside the packaged desktop, a local
    request with no session is the owner. So the shell of a bot can raise
    any bot to Full access with one request. The "every bot idle" guard does
    not cover the level (`server/request-auth.ts:112`;
    `server/routes/bot-patch.ts:548-549`, `:625-626`, `:627-656`). The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.113, v0.1.130).
  - Why: better than the reference, which trusts each local process as the
    owner. The shell of a bot must not raise its own level.
  - Source: `server/request-auth.ts:111`, `:745-749`;
    `server/routes/bot-patch.ts:619-620`; `server/index.ts:8285`, `:11956`.
- **P275 (plan, step 14, extends P219). The pull requests of the team.** The
  reach and authority checks, the Chief level, and the three Chief tools:
  `propose_team_setup`, `create_bot` and `propose_bot_deletion`.
  - Why: follows the reference.
  - Source: `server/peer-roster.ts:22-81`; `server/chief-level.ts:17-25`;
    `server/drivers/agents-catalog.ts:350-421`.
- **P276 (decision). Reach and authority stay two checks.** Each is a pure
  function in `bot-core` with typed refusals.
  - Why: follows the reference. It is the end state after two reversals,
    and it keeps "may talk" and "may change" apart.
  - Source: `server/peer-roster.ts:25-26`, `:70-81`, `:124-128`.
- **P277 (plan, step 14). A team set-up is one typed request.** The server
  checks it again at apply time, with a revision of a typed snapshot of only
  the changed fields. It keeps a receipt for each request, not one slot for
  each Chief.
  - **Problem in the reference:** Each Chief keeps one receipt slot, so a
    newer request writes over the older receipt. If a card update fails
    after an apply, a second check can show "cancelled" for a set-up that
    applied (`server/store.ts:169`, `:1373`;
    `server/team-setup-requests.ts:389-390`, `:401-406`). The release
    problem: none; this is a judgment call.
  - Why: follows the reference, and better for the receipt: with many open
    cards, a card that applied can show "cancelled".
  - Source: `server/team-setup-requests.ts:66-87`, `:389-395`;
    `server/store.ts:169`, `:1328-1390`.
- **P278 (decision). A department has an id, and its name is a field.**
  Managed departments are ids. A new department and its grant to the Chief
  are one transaction.
  - **Problem in the reference:** A rename writes all bots and rooms again,
    and a failure needs a hand-written rollback that can also fail
    (`server/store.ts:682-698`). The grant of a new department waits in a
    queue in memory, and a failed save is only logged, so the Chief can lose
    the grant (`server/department-grants.ts:21`, `:35-55`). The release
    problem: "State lost at a restart or a crash" (v0.1.24, v0.1.165).
  - Why: better than the reference. A rename there writes all bots, rooms
    and grants again and needs a hand-written rollback. The grant waits in a
    queue in memory.
  - Source: `server/store.ts:668-729`; `server/department-grants.ts:19-57`.
- **P279 (plan, step 14). One Chief for each scope is a store constraint.**
  The crown change, the grant removal and the room re-target are one
  transaction.
  - **Problem in the reference:** A Chief that moves to another department
    is saved there before the Chief of that department loses its crown, and
    the save has no Chief check. A crash between the two saves can leave two
    Chiefs in one scope on disk, and the next load keeps whichever comes
    first (`server/routes/bot-patch.ts:676-680`, `:756`, `:776-779`;
    `server/store.ts:1463-1500`, `:1644-1656`, `:407-421`). The release
    problem: "State lost at a restart or a crash" (v0.1.74, v0.1.165).
  - Why: better than the reference. It checks in five places with two
    answers, and saves the bot before the crown, so a crash can leave two
    Chiefs.
  - Source: `server/store.ts:407-421`, `:1640-1658`;
    `server/routes/bot-patch.ts:742`, `:761-764`;
    `server/routes/sidebar-sections.ts:54-97`.
- **P280 (plan, step 14). The scope of a Chief is a typed enum.** This also
  corrects the Chief absent line.
  - **Problem in the reference:** The room asks for the scope
    `section:<name>`, but a Chief that a person owns has the scope
    `owner:<email>`. The strings never match, so the "Chief absent" line
    never shows for that Chief (`shared/bot-owner.ts:23-26`;
    `server/host/chief-rooms.ts:25-26`). The release problem: none; this is
    a judgment call.
  - Why: better than the reference. Its string compare means the line never
    shows for a Chief that a person owns.
  - Source: `shared/bot-owner.ts:23-26`; `server/host/chief-rooms.ts:23-29`.
- **P281 (plan, step 14). Check and count the create limit in one step.**
  One limit for each turn covers all creates.
  - **Problem in the reference:** `create_bot` checks the count before an
    await and adds to it only after, so two calls at the same time can both
    pass (`server/index.ts:13951-13953`, `:13986-13988`).
    `propose_team_setup` allows 8 new bots in each request but has no limit
    for each turn (`server/team-setup-requests.ts:25`, `:250`). The release
    problem: "Busy" and races between bots (v0.1.21, v0.1.135).
  - Why: better than the reference. `create_bot` counts after an await, so
    two calls pass, and `propose_team_setup` has no limit for each turn.
  - Source: `server/index.ts:13922`, `:13996-13998`;
    `server/team-setup-requests.ts:25`, `:250`.
- **P282 (plan, step 14). Apply, resolve and Undo use one guard.** One guard
  for each request.
  - **Problem in the reference:** Undo has no lock, and it awaits each bot
    deletion before it marks the card undone. Two Undo taps at the same time
    can both pass the checks and both run the restore
    (`server/team-setup-requests.ts:464`, `:479-491`). `resolve` has a lock
    (`:506-507`). The release problem: "The same work done or delivered two
    times, or lost" (v0.1.135, v0.1.150) and "Busy" and races between bots
    (v0.1.21).
  - Why: better than the reference: `resolve` has a lock, `undo` has none.
  - Source: `server/team-setup-requests.ts:459-493`, `:506-507`.
- **P283 (plan, step 14). A deletion has two steps.** Record "deleting" with
  the list of outside computers, then delete them.
  - **Problem in the reference:** The delete removes the bot's VPS computers
    and its Local VM with no record, then checks the request again. If that
    check cancels, the bot stays without its computers, and the result says
    only "cancelled" (`server/index.ts:8981-8993`, `:9010-9012`). The
    release problem: none; this is a judgment call.
  - Why: better than the reference. A cancel after a partial clean-up is
    visible, and a retry can finish it.
  - Source: `server/index.ts:8980-9019`; `server/index.test.ts:4489-4534`.
- **P284 (plan, step 14). The runtime enforces the Chief's retry limit.**
  - **Problem in the reference:** Only the prompt says "Never retry the same
    thread more than twice". The retry route counts nothing, so a Chief can
    retry a failing thread again and again (`server/chief-of-staff.ts:101`;
    `server/host/chief-notices.ts:110-120`). The release problem: none; this
    is a judgment call.
  - Why: better than the reference, where only the prompt says "Never retry
    the same thread more than twice". The runtime owns work state.
  - Source: `server/chief-of-staff.ts:93`.
- **P285 (decision). Do not build the supervisor plan now.** No supervisor,
  no limit on delegations and no reviewer stage. A read-only board can come
  later from the assignment rows.
  - Why: follows the reference, which never built them. The runtime of step
    13 already has the owner, the state, the parent and the depth.
  - Source: `docs/superpowers/plans/2026-08-31-07-delegation-task-board.md:114-153`;
    `server/runtime/types.ts:80-90`, `:375`; `server/runtime-coordinator.ts:180`.
- **P286 (gap). The gaps of rooms.** One view-only type for room pages; a
  computer lease that lives with the open turn of the thread; claims as
  runtime rows; a retry of a failed Chief re-target.
  - **Problem in the reference:** The computer claims are only in memory, so
    a restart loses them (`server/index.ts:5552`). A lease stays while the
    bot is busy in any thread, not while its own thread has a turn
    (`server/local-vm-lease.ts:17-18`; `server/index.ts:5546`). A failed
    move of a room to the new Chief is only logged, so the room keeps the
    old lead (`server/host/chief-rooms.ts:41-44`). The release problem:
    "State lost at a restart or a crash" (v0.1.24, v0.1.165) and "Busy" and
    races between bots (v0.1.81).
  - Why: better than the reference. It checks for a room in seven places,
    ties a lease to bot busy and keeps claims in memory.
  - Source: `shared/app-frame/document.ts:52-54`;
    `server/local-vm-lease.ts:17-20`; `server/index.ts:5547-5552`;
    `server/host/chief-rooms.ts:41-44`.
- **P287 (not planned). Own home.** If "a bot says where another bot lives"
  comes later, the names go into prompts as typed data.
  - **Problem in the reference:** Outside the packaged desktop, any local
    request may write the names of the person's other places
    (`server/index.ts:11946`; `server/routes/places-elsewhere.ts:14-19`). So
    the shell of a bot can put its own text, up to 12 names of 80
    characters, into the system prompt of each bot here
    (`server/places-elsewhere.ts:18-19`, `:157-170`;
    `server/index.ts:8145`). The release problem: "A secret or an access
    right in the wrong place" (v0.1.113, v0.1.130).
  - Why: better than the reference. Text that opens a turn is built from
    stored data, from a fixed template.
  - Source: `server/places-elsewhere.ts:116-119`; `server/index.ts:8285`.
- **P288 (correction). Correct the research files.** `changelog.md`
  section 6: only the limit of departments on reach was removed
  (`78c79a440`), and it is older than v0.1.125 (`c0af8050a`). Departments
  still limit authority. `changelog.md` and `changelog-check.md` get a row
  for v0.1.152 (`5819d22d6`: the `peers` list, the peer cards and the
  escalation flag were removed). `reference-features.md` rows 96 to 98: "not
  built". Rows 96 to 98, 183, 195, 200 to 202, 349 and 350: "done".
  - Why: the code at `96ff84455` shows these.
  - Source: `server/peer-roster.ts:25-26`; `5819d22d6`; `78c79a440`.

## New facts for proposals that exist

- **P222 (`bot-coordination.md`).** The delegated level is still written on
  the teammate's thread and stays after the work. At Full access the Chief's
  prompt lets it answer a teammate's question "if you know the answer for
  certain" (`server/host/delegated-level.ts:55-71`;
  `server/full-access-workflows.e2e.test.ts:250-251`;
  `server/host/teammate-prompts.ts:92`).
- **P113 (`approval-levels.md`).** The engine cap of the delegated level
  still checks driver names (`server/auto-approve.ts:58`).
- **P120 (`approval-levels.md`).** A new bot starts at Full and gets the
  Chief's connected apps, also when the Chief is at Ask (P272;
  `server/store.ts:1343-1354`).
- **P142 (`approval-cards.md`).** All bot changes of a set-up, the grants and
  the receipt are in one save. The one receipt slot for each Chief is the gap
  left (`server/store.ts:169`, `:1373-1380`).
- **P164 (`assignment-runtime.md`).** Depth 4 for every bot replaced "depth
  1, plus one hop for a supervisor". The old `too_many` was 6 queued
  hand-offs for each thread (`server/runtime-coordinator.ts:180`;
  `6f38b547e^:server/delegations.ts:382`, `:401`).
- **P165 (`assignment-runtime.md`).** Team set-up uses `TeamSetupError` with
  an HTTP status, and its outcomes are strings
  (`server/team-setup-requests.ts:59-63`, `:401-407`).
- **P182 (`threads.md`).** A Local VM lease stays alive while its bot is
  busy, not while its thread has a turn (`server/local-vm-lease.ts:18`).
- **P219 (`bot-coordination.md`).** Add the team pull requests of P275.

## New proposals from v0.1.187 (P822 to P825)

The research file was read again at `238f2c67e` (2026-11-29, the version
commit of v0.1.187, which has no tag). The changes are in "Changes up to
`238f2c67e` (v0.1.187)" of
[`../research/features/team-structure.md`](../research/features/team-structure.md).

- **P822 (decision, step 14, changes P276). A change of setup needs
  authority, not reach.** The reference now has three checks, not two
  (`4a6da7d49`, after v0.1.186). `canReach` says who may talk to whom.
  `canManage` (reach and authority) still gates a retry, the close of a
  thread and the reset of a cloud computer. A new check, `canManageSetup`,
  gates the profile proposals, the default-model proposals, teammate skills
  and the set-up catalog (`server/peer-roster.ts:82-89`;
  `server/index.ts:9063-9070`, `:11151`;
  `server/routes/internal-chief-team.ts:50`). It is `canManage`, or, for a
  bot with the real flag `chiefOfStaff`, a target in its departments that
  is not itself, not hidden, not a default bot and not an owned Chief,
  whatever its audience.
  - Options:
    - (a) Follow the reference: three pure functions in `bot-core`, each
      with typed refusals. `propose_team_setup`, `propose_bot_deletion`,
      the profile and model proposals and the skills of a teammate use the
      third one.
    - (b) Keep P276 as it is: every change needs reach and authority. Then
      `propose_team_setup` must check reach too, because it never did
      (`server/team-setup-requests.ts:202-203`, `:229-230`).
    - (c) Follow (a), and also require that the audience of the target
      includes the person behind the Chief's turn. The reach rule exists so
      that the words of a bot do not reach people who cannot see it
      (`server/peer-roster.ts:126`). A profile change can put new standing
      instructions (`soul`) from the Chief's turn into a bot of another
      audience. The route and the profile service check only
      `canManageSetup`, not that person (`server/index.ts:13211-13239`,
      `:9085`; `server/profile-requests.ts:279-284`). At Full access the
      change applies at once (`server/index.ts:3041-3043`). In other modes a
      card asks the person in the Chief's conversation. No release problem
      names this risk. The bot-coordination plan found it (its pointer points
      here).
  - Why (a): it removes the disagreement that the reference fixed. Before
    `4a6da7d49`, a set-up plan could change a shared bot in the Chief's
    department, a profile proposal for the same bot was refused, and the
    catalog did not list it. It also keeps "may talk" and "may change"
    apart, which is the reason of P276. The change came after v0.1.186 and
    is in no release yet, so no release problem names it.
  - Gap to raise with (a): the roster of the Chief's prompt still lists
    only bots that it reaches (`server/chief-of-staff.ts:49-51`). So the
    Chief can change a bot that its roster does not name, and it learns of
    the bot only from `list_team_setup`.
  - Source: `server/peer-roster.ts:82-89`; `server/index.ts:9063-9070`;
    `server/routes/internal-chief-team.ts:50`;
    `server/team-setup-requests.ts:202-203`, `:229-230`;
    `server/chief-of-staff.ts:49-51`.
- **P823 (plan, step 14 and the skills step of P428, extends P275). A Chief
  switches the skills of its teammates in one request.** Follow the
  reference (`718d02334`, after v0.1.186): `skill_manage` with action
  `teammates`, at most 40 changes of `{bot_id, skill_name, on}`, all or
  none. Each target passes the setup rule of P822. In a room the person
  always gets a card. Approval checks each skill again by its content hash,
  and Undo works only while each skill is as it was applied
  (`server/host/teammate-skills-host.ts:20`, `:89-117`, `:145-176`,
  `:192-211`, `:214-238`; `server/drivers/agents-catalog.ts:120-121`,
  `:769-784`, `:906`). Our version: one request row with its changes and
  the hashes, applied in one transaction of the skill rows.
  - **Problem in the reference:** the changes apply one at a time. When a
    step fails, the earlier steps are turned back one at a time, and a
    turn back can fail too. Then the error says that some skills "are still
    changed". On the path that applies at once, the record for Undo is then
    deleted, so the person has no Undo for them
    (`server/host/teammate-skills-host.ts:74-87`, `:157-160`). The
    record is a file beside the card, written before the change
    (`:155`). The release problem: none; this is a judgment call.
  - Why: better than the reference. One transaction cannot leave a part
    of a batch applied, and the request row is its own Undo record.
  - Source: `server/host/teammate-skills-host.ts:20`, `:74-87`, `:145-176`,
    `:214-238`; `server/index.ts:11151`, `:13406`;
    `server/drivers/agents-catalog.ts:769-784`.
- **P824 (decision, step 14, with P273). The follow-up of a wait that a person set
  is attended.** On a Cloud the reference now records whose turn set a
  wait, from its own records only: "owner" when only the owner spoke in
  the conversation, "person" for another person's own request, nothing for
  a guest's turn, a routine run or outside work. The follow-up of a wait
  with that record is not an outside event, so it is not confined and can
  hand down a delegated level (`41d5e8626`, after v0.1.186, and
  `server/wait-host.ts:60-71`; `server/host/outside-lineage.ts:23-24`,
  `:118`). Off a Cloud the reference never fences these turns.
  - Options:
    - (a) Follow the reference: the wait row stores who set it, from the
      stored origin of the turn, never from model output. Its follow-up
      keeps that origin, so P273 lets it change the team like the turn that
      set it.
    - (b) Treat each wait follow-up as a turn with no person behind it, so
      P273 fences it from set-up, create and delete.
  - Why: P273 needs one answer for this case. With (b) a person who asks
    "when the build ends, add a tester bot" gets a refusal. With (a) the
    rule of `AGENTS.md` holds when the origin comes from stored data. The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.20, v0.1.141).
  - Source: `server/wait-host.ts:60-71`;
    `server/host/outside-lineage.ts:23-24`, `:81-82`, `:118`;
    `server/host/delegated-level.ts:46`.
- **P825 (plan, step 14, with P278 and P701). One order of the departments,
  kept by the core.** Follow the reference (`13a7a61be`, first tag
  v0.1.186): each client shows one order. A reorder names only the
  departments that move, and the others keep their places. A device may
  offer its earlier order one time, and the core takes it only while
  nobody has set an order. A hidden or unknown name gets the same refusal
  (`server/routes/sidebar-sections.ts:45-59`;
  `server/section-context.ts:27-28`, `:113-124`). Our version: with P278
  the department is a row with an id, and the order is a position field of
  that row, changed in one transaction.
  - Why: follows the reference. Before, each device kept its own order in
    `localStorage`, so the desktop and the phone showed different orders
    (commit message of `13a7a61be`).
  - Source: `server/routes/sidebar-sections.ts:45-59`;
    `server/section-context.ts:27-28`, `:113-124`.

## New facts from v0.1.187 for proposals that exist

- **P276.** See P822: at `238f2c67e` the reference has a third check for a
  change of setup (`server/peer-roster.ts:82-89`).
- **P280.** The Chief absent line shows only in an Advanced room now
  (`src/components/GroupView.tsx:465`; `src/lib/room-panel.ts:54-60`). The
  gap of the owned Chief is still there
  (`server/host/chief-rooms.ts:23-29`, unchanged).
- **P286.** A bot page outside a room can now declare `uses`: data, state
  and connector tools. A room page gets none of them, and the document,
  the bridge and the server each refuse them in a room
  (`shared/app-frame/document.ts:76`; `shared/app-frame/bridge.ts:185-190`,
  `:366`; `server/routes/chat-apps.ts:124-127`). So the reference checks
  for a room in more places than the seven of P286. A room turn that cannot
  start its Local VM now fails with a problem text
  (`server/index.ts:9909`, `:11519`).
- **P287.** The names of the other places now also go into the roster of
  each system prompt, at most 12 (`server/places-elsewhere.ts:157-171`;
  `server/index.ts:8155`). `peerName` removes bidi controls and zero-width
  characters (`server/peer-roster.ts:289-292`). With the link of the two
  places on, a name in both places is refused
  (`server/bot-link/both-places.ts:21-31`).
- **Cites that moved.** Some cites of P272 to P287 are at `96ff84455` and
  moved at `238f2c67e`: for example `server/runtime-coordinator.ts:180` is
  `:191`, `server/host/outside-lineage.ts:76-77` is `:81-82`,
  `server/request-auth.ts:111` is `:118`, and
  `server/routes/sidebar-sections.ts:54-97` is `:75-118`. The table "Moved
  lines" of the research file has the map.

## New proposals after v0.1.187 (P950 to P952)

The update read the reference from `238f2c67e` (the tag v0.1.187) to
`fa1a92378` (2026-11-30). The research file has the section "Changes up to
`fa1a92378` (after v0.1.187)". Each line of the reference here is at
`fa1a92378`. The main session gives the P-numbers. With one person, each
bot has the same audience, so these proposals matter only with team mode
(P351).

- **P950 (plan, step 14, follows the reference, with P822). A change of
  setup to a bot that fewer people see waits for the person.** Follow the
  reference (`e8925985e`, after v0.1.187). One pure function in `bot-core`,
  `setup_change_covered(chief, target)`: true for the Chief itself, false
  for a missing bot, else true only when each person who sees the Chief
  also sees the target. A profile proposal, a default-model proposal, an
  `update` or a deletion of a team set-up, and the skills of a teammate
  apply at once only when each target is covered. Else the person gets the
  card, at each level, Full access too. The apply at once checks the rule
  again, from the stored rows. The set-up catalog lists a target that is
  not covered by its id and department only, with a flag `restricted`.
  - Why: follows the reference. Without it, a person who drives the Chief
    can change a bot that the person cannot see, with no card (commit
    message of `e8925985e`). The change came after v0.1.187, so no release
    note names it.
  - Source: `server/peer-roster.ts:91-97`; `server/bot-visibility.ts:130-137`;
    `server/index.ts:9059`, `:9072`, `:9078`;
    `server/team-setup-requests.ts:181`, `:298-312`;
    `server/host/teammate-skills-host.ts:151-152`;
    `server/routes/internal-chief-team.ts:51-53`, `:56`; tests
    `server/peer-roster.test.ts:174-202`,
    `server/team-setup-requests.test.ts:455-472`.
- **P951 (plan, step 14, with P950 and P142). The card of a change to a
  bot that is not covered goes to a person who sees that bot.** The answer
  "Apply" is accepted only from a person who can see each target bot. For
  any other person, the card shows the target by its department only, as
  `list_team_setup` does, and the card says who can approve it.
  - **Problem in the reference:** the card does not check the target. On a
    Team Cloud the answer check reads only the edit level on the bot of the
    card line, which is the Chief (`server/host/bot-access-gate.ts:95-99`,
    `:129-134`; `server/index.ts:1050-1064`). Each card line comes from the
    Chief, or from no bot in the Chief's own conversation
    (`server/index.ts:13221`, `:13250`, `:13269`;
    `server/host/teammate-skills-host.ts:135`). The resolve paths have no
    visibility check (`server/profile-requests.ts:435`,
    `server/model-requests.ts:271`, `server/team-setup-requests.ts:499`,
    `server/host/teammate-skills-host.ts:181-214`). So the person who
    started the Chief's conversation can approve a change to a bot that
    this person cannot see. The profile card also names the target and
    shows its old values ("Update @{name}'s profile?",
    `server/profile-requests.ts:192-197`), while `list_team_setup` hides
    them (`server/routes/internal-chief-team.ts:51-53`). The release
    problem: "A secret or an access right in the wrong place" (section 5
    of `changelog.md`: v0.1.19, v0.1.92, v0.1.101, v0.1.113, v0.1.128,
    v0.1.154, v0.1.178, v0.1.181, v0.1.182). No release names this case:
    it came after v0.1.187. Who can see the card was not verified, so the
    part about the name is a judgment call.
  - Options:
    - (a) Follow the reference: the card goes to the person of the Chief's
      conversation, and that person approves.
    - (b) This proposal: only a person who sees each target approves.
- **P952 (plan, step 10, refines P112, with P950). Each exception to "a
  change applies at once" is one input of the one decision function.**
  The rule of P950 is an input of `decide` (P112), not a check at each
  call site.
  - **Problem in the reference:** the rule "applies at once" is in
    `appliesDirectly` (`server/index.ts:3041-3043`), and the new exception
    is added at three other places: `setupAppliesDirectly`
    (`server/index.ts:9059`), `grant` (`server/team-setup-requests.ts:307-312`)
    and `stage` (`server/host/teammate-skills-host.ts:151-152`). The
    comment that lists the exceptions still names only the Cloud guest
    turn (`server/direct-apply.ts:1-4`). No path that forgets the check was
    found: the other two users of plain `appliesDirectly` for skills change
    the caller's own skills or the bots of the person who drives the turn
    (`server/index.ts:13395`;
    `server/host/skills-for-all-bots-host.ts:1-6`, `:186-187`; `server/host/skill-switch-host.ts:127`). So this is
    a judgment call. The nearest problem is "The approval model changed"
    (sections 5 and 6 of `changelog.md`), the same as P112.

## New facts after v0.1.187 for proposals that exist

- **P822.** Option (c) is now in part what the reference does
  (`e8925985e`). The reference does not refuse: it shows the card. It does
  not compare the target with the person behind the turn. It compares the
  audience of the target with the audience of the Chief
  (`server/peer-roster.ts:91-97`). A covered target still changes at once
  at Full access. P950 follows this, and P951 keeps the part of option (c)
  that the reference does not do.
- **P823.** The skills of teammates go on a card when one target is not
  covered, also at Full access
  (`server/host/teammate-skills-host.ts:151-152`). The cites of P823 move:
  `:20` → `:21`, `:89-117` → `:90-118`, `:145-176` → `:146-178`,
  `:192-211` → `:194-213`, `:214-238` → `:216-240`, `:74-87` → `:75-88`,
  `:157-160` → `:159-162`.
- **P276.** The reference now has four checks for a change of setup: reach
  (`canReach`), `canManage`, `canManageSetup` (`server/peer-roster.ts:82-89`)
  and, for a change with no card, `setupChangeCovered` (`:91-97`).
- **P142 (`approval-cards.md`).** A team set-up that changes or deletes a
  bot that is not covered now shows its card at Full access too
  (`server/team-setup-requests.ts:301-312`).
- **Cites that moved.** P822 cites `server/index.ts:9063-9070`, which is
  `:9052-9059` at `fa1a92378`. `server/peer-roster.ts` moves by +8 after
  line 90 (for example `:126` → `:134`). `server/team-setup-requests.ts:202-203`
  and `:229-230` do not move.

## New proposals from v0.1.190 (P1158 to P1162)

The update read the reference from `fa1a92378` to `54a74441f` (2026-12-01,
the tag v0.1.190). The research file has the section "Changes up to
`54a74441f` (v0.1.190)". Each line of the reference here is at
`54a74441f`. The labels P1158 to P1162 are temporary. The main session gives
the P-numbers. The limit of room threads of one bot is P1135 of
[`threads.md`](threads.md). These proposals add only the parts of the
team: the Local VM, Stop and the set-up.

- **P1158 (plan, step 14, with P286 and P1135 of `threads.md`). A second
  room turn of a bot on one Local VM waits for the computer.** A room turn
  that needs a computer that another thread of the same bot holds waits in
  the room queue with a typed reason "the computer is in use". It does not
  start and then fail.
  - **Problem in the reference:** the room check `roomTurnBlocked` reads
    the room threads, the one-to-one threads and the thread limit, but not
    the Local VM lease (`server/index.ts:4151-4153`). In the modes `shared`
    and `per-bot`, each room thread of one bot gets the same computer
    (`server/index.ts:6150-6153`). So a second room turn of that bot
    starts, and its claim throws "this Local VM is already being used by
    another turn" (`server/index.ts:9879-9880`,
    `server/local-vm-lease.ts:28-30`). Before v0.1.190 the same turn waited
    for the bot. The person sees a failed turn in a room where nobody did
    a wrong thing. The release problem: "Busy" and races between bots
    (v0.1.21, v0.1.81, v0.1.180). This is from the code: no test of the
    reference runs two room threads of one VM bot.
  - Ours: the runtime reads the computer claim as one more resource of the
    turn (P286 makes the claim a runtime row). The room scheduler skips a
    turn whose computer is held, the same as a full thread limit.
  - Source: `server/index.ts:4151-4153`, `:6150-6153`, `:9876-9880`;
    `server/local-vm-lease.ts:15-31`.
- **P1159 (plan, step 14, follows the reference). Stop, a change of model
  or level, and the emergency downgrade stop each room turn of the bot.**
  Follow the reference of v0.1.190: each of these paths cancels the work
  of each room thread of the bot, interrupts all its turns together, then
  closes the open approvals of each thread. A card in a room turn
  ("Ask", approval, "Send on your behalf?") sets "waiting on you" only on
  its own room thread, and its answer sets "working" again only when that
  thread waited.
  - Why: follows the reference. With several room threads, a Stop that
    ends only one turn leaves the others running.
  - Source: `server/routes/bot-lifecycle.ts:48-57`;
    `server/host/member-own-bot.ts:28-38`;
    `server/routes/bot-patch.ts:708-715`; `server/index.ts:8599`,
    `:8612-8619`, `:6561`, `:6580`; `server/outbound-hold.ts:78`, `:87`.
- **P1160 (plan, step 14, better than the reference). The thread of a busy
  state is a required value.** The store function that sets the activity
  of a bot takes a thread id with no default. A state for the whole bot is
  a separate, named value.
  - **Problem in the reference:** `setActivity` has the default
    `threadId = ""` (`server/store.ts:1591`), and an activity with no
    thread blocks each room thread of the bot
    (`server/room-activities.ts:36-38`). A caller that forgets the thread
    makes the bot busy in every room. The commit of v0.1.190 had to change
    each caller (`server/outbound-hold.ts:78`, `:87`,
    `server/index.ts:6561`, `:6580`). The release problem: "Busy" and races
    between bots ("not whole-bot busy", v0.1.81) and section 6, row "Busy
    as a flag of the bot".
  - Ours: `ActivityScope::Thread(ThreadId)` or `ActivityScope::Bot`. The
    compiler refuses a call with no scope.
  - Source: `server/store.ts:1591-1598`, `:1620-1633`;
    `server/room-activities.ts:1-43`.
- **P1161 (plan, step 14, follows the reference). A bot can keep its own
  Local VM desktop on.** Follow the reference of v0.1.190: a bot setting
  `localVm.keepDesktopRunning`. The idle stop does not stop that bot's
  desktop. The desktop still counts toward `localVm.maxInstances`. A
  deletion of the bot clears the setting.
  - Why: follows the reference. A bot with long work on its desktop does
    not lose it after the idle time.
  - Open: the route checks only the shape of the value
    (`server/routes/bot-patch.ts:480-490`). Who may set it is not verified.
    Our step must give it the same level check as the other computer
    settings of a bot.
  - Source: `server/local-vm-settings.ts:44-46`; `server/index.ts:6173`,
    `:6178`; `docs/self-hosting.md:1389-1391`; test
    `server/routes/bot-patch.test.ts:347-359`.
- **P1162 (plan, step 14, follows the reference). A new default model
  clears the model of new threads.** Follow the reference of v0.1.190: a
  team set-up or a default-model proposal that changes the default model
  of a bot also clears `newThreadModel`. So the next new thread starts on
  the new default.
  - Why: follows the reference. Without it, the Chief changes the model,
    and each new thread still starts on the old one.
  - Source: `server/store.ts:1351`, `:1401`.

## New facts from v0.1.190 for proposals that exist

- **P286.** Note (v0.1.190): the lease gap is larger now. The bot-level
  busy is true while any room thread of the bot runs
  (`server/store.ts:1625`), so a lease that one room thread holds stays
  alive while another room thread works. And a second room turn of a VM
  bot fails at the lease (P1158).
- **P182 (`threads.md`).** Note (v0.1.190): "while its bot is busy" now
  means "while any room thread or task of the bot is busy"
  (`server/store.ts:1620-1626`).
- **Cites that moved.** `server/index.ts:9059` → `:9054`, `:9072` →
  `:9067`, `:9078` → `:9073`, `:3041-3043` → `:3043-3045`, `:13395` →
  `:13386`. `server/store.ts:658-663` → `:659-664`.

## New proposals from the update to `b73c43d5e` (v0.1.192)

The update read the reference from `54a74441f` to `b73c43d5e` (2026-12-02,
the merge of the release branch v0.1.192). The research file has the
section "Changes up to `b73c43d5e` (v0.1.192)". Each line of the reference
here is at `b73c43d5e`. No release note of v0.1.192 was read:
`announcements/releases.json` stops at 0.1.187.
 P1240 follows the
reference. P1238 and P1239 are better than the reference and come first.

- **P1238 (decision, step 14 with P822 and P823, and step 10). A setting
  that limits what a bot may do is the person's only.** No bot tool writes
  the setting of P1240, or any other setting that limits the authority of a
  bot. The settings tool of a bot can read it and can name the place where
  the person changes it. In our port the entry has the tier "person only",
  and the write path refuses it with a typed refusal.
  - **Problem in the reference:** the person sets `teammateSkills` to
    `ask` so that the Chief asks before it changes teammates' skills. The
    Chief can set it back to `apply` with its own tool `app_settings`. The
    entry `bots.teammateSkills` is a `section`, so its tier is `safe`
    (`server/app-settings/registry-config.ts:104-111`;
    `server/app-settings/registry.ts:47-48`). A safe write applies at
    once, with Undo, in the owner's own conversation
    (`server/app-settings/host.ts:158-189`). This is on this computer or a
    self-hosted server only: on a Team Cloud or a hosted workspace no turn
    is the owner's own, and the tool refuses the write (`:67-68`,
    `:164-165`). The Chief keeps `app_settings`
    when the setting is `off`
    (`server/drivers/agents-catalog-goldens/profiles.json:2161`). The next
    call of `skill_manage` reads the new value. Read from the code. The
    test `server/app-settings/host.test.ts` sets the value from a bot turn,
    but no test runs the two calls one after the other. The release
    problem: "The approval model changed" (section 6: "Changes of a bot to
    itself stop asking", v0.1.99, v0.1.115) and "A secret or an access
    right in the wrong place" ("Web pages no longer get owner access",
    v0.1.113). No release text yet (v0.1.192).
  - Why: better than the reference. A guard that the guarded bot can lift
    does not guard. The Undo card shows the change, but only after it
    applied.
  - Options:
    - (a) Person only, as above.
    - (b) A bot may make the setting stricter (`apply` to `ask`, `ask` to
      `off`), and only the person makes it less strict.
    - (c) Follow the reference: a safe entry that applies at once with
      Undo.
  - Source: `server/app-settings/registry-config.ts:26-34`, `:104-111`;
    `server/app-settings/registry.ts:47-67`;
    `server/app-settings/host.ts:1-3`, `:158-189`.
- **P1239 (plan, step 6 with P1180, `bot-core`). A guard value that cannot be
  read gives the strictest mode, not the default.** When the stored value
  of the setting of P1240 is not one of the three, or the settings file
  cannot be read, our port uses `ask` and shows one notice to the person.
  In Rust the value is an enum. The load gives a typed error, and the
  caller chooses `ask` for this one setting.
  - **Problem in the reference:** the stored value is read "leniently". A
    value such as `asks` or `true` gives `apply`, the least strict mode,
    with one log line (`server/config-switches.ts:4-5`, `:37-43`). A
    `config.json` that is not valid JSON is ignored, and each setting gets
    its default (`server/config.ts:662-678`). So a person who chose `off`
    gets `apply` after a typing error, and only the log says so. The
    release problem: none exactly. The nearest theme is "A file written
    over after a failed read" (v0.1.103, v0.1.151, v0.1.190): a file that
    the server cannot read changes what the server does. This is a
    judgment call.
  - Why: better than the reference for a guard. A setting that only
    widens what a bot may do keeps the default of the reference.
  - Source: `server/config-switches.ts:1-5`, `:8-10`, `:37-43`;
    `server/config-switches-live.ts:1-10`; `server/config.ts:662-678`,
    `:724-734`.
- **P1240 (plan, step 14 with P823, `bot-core`, `bot-engine`). A person
  setting for the changes of teammates' skills: `apply`, `ask` or `off`.**
  Follow the reference of v0.1.192 (`801c1ff7f`):
  - `apply` is the default and keeps the rules of P823.
  - `ask` puts each change on the card, at each approval level, Full
    access too.
  - `off` refuses each change with a typed refusal whose text the bot
    can pass on. The Chief's tool then has no action `teammates`.
  - The value is read at each call, so a change works from the next call
    with no restart. The tool list follows it at the start of each turn.
  - In our port the value is an enum in the settings of step 6. The tool
    list reads it as a capability of the turn (`AGENTS.md`). The card and
    the refusal come from the same check in `bot-core`.
  - Why: follows the reference. A server with many bots can keep each
    change of another bot's skills for the person.
  - Open, from the reference: a card that was shown before a change to
    `off` can still be approved, and an applied change can still be
    undone (`server/host/teammate-skills-host.ts:188-221`, `:224-247`).
    This is the person's own action. P1237 of [`skills.md`](skills.md)
    extends the setting to the path for all bots.
  - Source: `server/config-switches.ts:8-25`, `:37-43`;
    `server/config-switches-live.ts:6`, `:9`;
    `server/host/teammate-skills-host.ts:34-35`, `:150-159`;
    `server/agents-turn.ts:55`; `server/drivers/agents-catalog.ts:901-911`;
    `server/index.ts:1802-1803`, `:11126`, `:11564`;
    tests `server/host/teammate-skills-host.test.ts:283-312`,
    `server/teammate-skills.e2e.test.ts:79-94`.

## New facts at `b73c43d5e` for proposals that exist

- **P823.** The server setting of P1240 comes before the rules of P823:
  `off` refuses, and `ask` always gives the card
  (`server/host/teammate-skills-host.ts:152-159`). The cites of P823 move:
  `teammate-skills-host.ts:20` → `:23`, `:74-87` → `:79-92`, `:89-117` →
  `:94-122`, `:145-176` → `:150-185`, `:155` → `:164`, `:157-160` →
  `:166-169`, `:192-211` → `:201-220`, `:214-238` → `:223-247` (from
  `238f2c67e`). `server/index.ts:11151` and `:13406` (at `238f2c67e`) are
  `:11126` and `:13382`. `server/drivers/agents-catalog.ts:906` is now
  `:905`, inside the function `withoutTeammates` (`:901-907`), which a
  non-Chief gets at `:911` and a Chief with the setting `off` at `:909`.
  `:120-121` and `:769-784` do not move.
- **P822, P823 and the cover rule.** The cites at `fa1a92378` move:
  `server/host/teammate-skills-host.ts:151-152` → `:158-159`, `:181-214` →
  `:188-221`, `:135` → `:139`.
- **P1158 to P1161.** `server/index.ts` lines after 1407 at `54a74441f`
  are 4 lower at `b73c43d5e`: `:4151-4153` → `:4147-4149`, `:6150-6153`
  → `:6146-6149`, `:6173` → `:6169`, `:6178` → `:6174`, `:6561` →
  `:6557`, `:6580` → `:6576`, `:8599` → `:8595`, `:8612-8619` →
  `:8608-8615`, `:9876-9880` → `:9872-9876`. The cites of "New facts from
  v0.1.190" move too: `:9054` → `:9050`, `:9067` → `:9063`, `:9073` →
  `:9069`, `:13386` → `:13382`, `:3043-3045` → `:3039-3041`.
- **P274.** Its cites of `server/request-auth.ts` at
  `96ff84455` are at `b73c43d5e`: `:111` → `:118`, `:112` → `:119`,
  `:745-749` → `:770-774`.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the server part of the range `b73c43d5e..eb9059671` (the
tag v0.1.193) for departments. The research file has the section "Changes
up to `eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`. P1272 to P1276 are better than the reference and come
first. P1277 and P1278 follow the reference with changes.
[`sidebar-and-departments.md`](sidebar-and-departments.md) has P1279
and P1280.

- **P1272 (decision, step 14, changes P276). A department's people list
  is not ported while P351 keeps one person. When it comes, it changes
  reach only through one audience function, with a preview.** Our core has
  one function `audience_of(bot)` in `bot-core`, and reach, the cover rule
  of P822, inherited apps and the skills library all call it. A change of
  a people list is one typed command that writes the row and its event in
  one transaction (`AGENTS.md`). Before it applies, the person sees the
  pairs of bots that the change opens or closes.
  - **Problem in the reference:** on a Team Cloud, `audienceOf` adds the
    people of a department to each bot of it that is not open to everyone
    (`server/department-access.ts:108-116`). Reach compares `audienceOf`
    (`server/peer-roster.ts:134-138`, `:142-144`). So a Lead who adds one
    person to a list changes which bots reach each other, and nothing tells
    the Lead. The comment over `canReach` still says "Departments are
    folders, not walls" (`server/peer-roster.ts:140-141`). The release
    problem: "A feature added, then removed or reversed" (section 6:
    departments, v0.1.125, then "Departments are folders now, not walls",
    v0.1.128; now in part reversed in v0.1.193).
  - Why: better than the reference. A list of people is a sharing list.
    A change to reach that nobody sees is a change of the work of each
    bot.
  - Options:
    - (a) As above.
    - (b) Follow the reference: the people list widens the audience, and
      reach follows with no preview.
    - (c) The people list gives access to bots but is not part of the
      audience that reach compares. This keeps "folders, not walls", but
      a bot can then hand words to a bot that other people see.
  - Source: `server/department-access.ts:1-9`, `:28-30`, `:44-69`,
    `:108-116`; `server/peer-roster.ts:93-97`, `:134-152`;
    `server/inherited-apps.ts:25`; `server/host/skills-library.ts:137-149`.
- **P1273 (decision, step 14, with P286). A room shows only to a person
  who sees each bot in it.** A room across departments has a floor like
  each other room: the narrowest audience of its bots. No room has "no
  floor".
  - **Problem in the reference:** a room marked `crossDepartment` shows
    when the viewer sees some bot in it, not each one
    (`server/bot-visibility.ts:288`). A cross room whose bots have mixed
    audiences gets no floor (`server/default-groups.ts:228-231`), and no
    floor shows to each viewer (`server/bot-visibility.ts:64-81`). A room
    thread shows when its room does, unless the thread has its own audience
    (`server/bot-visibility.ts:306-313`). So a person can read the words
    of a bot that is not shared with them. Read from the code, not run.
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.19, v0.1.113).
  - Why: better than the reference. Our rule "a room is no wider than its
    bots" stays one rule, with no flag that changes it.
  - Source: `server/bot-visibility.ts:282-292`; `server/default-groups.ts:194-235`;
    `server/index.ts:1184-1196`, `:3550`.
- **P1274 (decision, step 14). Only the person names a Lead, and text
  that a Lead types goes into a prompt as marked reference data.** A Lead
  may change the people of the department, but not the `lead` mark. The
  brief, the names and roles and the soul default go into the prompt in a
  fenced block that says it is data from a person, with a size limit.
  - **Problem in the reference:** the `lead` mark is a field of the list
    that a Lead sends, so a Lead can make another person a Lead
    (`server/routes/sidebar-sections.ts:18-31`, `:105-116`). A Lead writes
    the brief, the people's names and roles and the soul default. The
    brief and the directory go into the system prompt of each turn as
    typed (`server/section-context.ts:389-401`, `:412-417`, `:459-463`;
    `server/index.ts:8134`). The release problem: "A secret or an access
    right in the wrong place" (v0.1.113: "Web pages no longer get owner
    access"). The fence of the prompt text is a judgment call.
  - Why: better than the reference. A right that its holder can give on
    is a right of the whole group.
  - Source: `server/department-access.ts:121-130`;
    `server/routes/team-context.ts:14-16`, `:83`;
    `server/section-context.ts:305-321`, `:389-463`.
- **P1275 (decision, step 14, with P822). Coordination between
  departments keeps the person check.** When two linked departments
  coordinate, a hand-off still needs a person behind the turn, as in the
  same department. Mode "chiefs" needs a Chief on both sides.
  - **Problem in the reference:** in personal reach, `crossDepartment`
    makes `listed` true without the check `personBehind`
    (`server/host/personal-reach.ts:56`), and it skips the other checks at
    `:74`, `:80` and `:100`. Mode "chiefs" needs only one side to be a
    Chief (`packages/phone-protocol/src/departments.ts:181-193`). So any bot
    can hand work to a Chief of another audience. The release problem:
    "A secret or an access right in the wrong place" (v0.1.19, v0.1.113).
    "Both sides" is a judgment call.
  - Why: better than the reference. Coordination opens a path between two
    audiences. It does not need to remove the person check.
  - Source: `server/host/personal-reach.ts:24`, `:41-42`, `:56`, `:74-100`;
    `packages/phone-protocol/src/departments.ts:54-57`, `:159-193`;
    `server/routes/sidebar-sections.ts:133-141`.
- **P1276 (plan, step 14, with P278). A default room is one transaction,
  and "across departments" is computed, not stored.** The room, its
  members, its floor and its kind are written in one transaction. Whether a
  room is across departments comes from its bots at each read.
  - **Problem in the reference:** a default room is made and then its
    floor is set in a second write (`server/default-groups.ts:90-103`). A
    crash between them leaves a room with no floor. `crossDepartment` is
    stored when the room is made (`server/index.ts:3550`;
    `server/default-groups.ts:223`), and nothing clears it when
    coordination goes off. The release problem: "State lost at a restart
    or a crash" (v0.1.24, v0.1.165).
  - Why: better than the reference. A flag that only one moment sets is
    wrong after the next change.
  - Source: `server/default-groups.ts:59-107`, `:194-235`;
    `server/store.ts:780-807`.
- **P1277 (plan, step 14, follows the reference with one change).
  Department defaults for a new bot, used by each create path.** Follow the
  reference of v0.1.193 (`6a6b2e588c`): a department can hold a default
  model, approval mode, MCP servers and soul. A field of the request still
  wins. Our change: the same function gives the defaults to a bot that the
  person makes, that the Chief's `create_bot` makes and that a team set-up
  makes. A default can never give more than P272 allows: an approval mode
  above the Chief's is cut to the Chief's.
  - **Problem in the reference:** only `POST /api/bots` reads the defaults
    (`server/routes/bots-create.ts:150-151`; wired only at
    `server/index.ts:11941`). A team member may not send `section` at
    creation, and gets `useDefaults: false` (`server/routes/bots-create.ts:139-144`;
    `server/request-auth.ts:610-616`; `server/new-bot-defaults.ts:144`).
    So the defaults that a Lead sets apply only to a bot that an admin
    makes. The release problem: none for the create paths, a judgment
    call.
  - **Problem in the reference (access):** a Lead is a team member with a
    client session, and `mayManage` lets the Lead write all four fields
    (`server/request-auth.ts:515`; `server/routes/sidebar-sections.ts:117-131`).
    So a Lead can choose the approval mode "auto", MCP servers and soul
    text that a later bot of an admin gets (`server/routes/bots-create.ts:150-151`).
    A field that the admin's request sends still wins
    (`server/department-defaults.ts:4-6`), so a Lead's default reaches the
    bot only when the request leaves that field out. The department schema
    allows "ask" and "auto" (`server/section-context.ts:69`). Which
    approval level "auto" gives a bot, and whether the window shows the
    admin the defaults first, is not verified.
    That is "A secret or an access right in the wrong place" of
    `changelog.md` section 5 (v0.1.19, v0.1.113). Our change: only the
    person sets the approval mode and the MCP servers of a department
    default. A Lead can set the model and the soul text, and the soul
    text gets the fence of P1274.
  - Why: follows the reference for the fields. Defaults that only one of
    three paths reads give two kinds of new bot in one department.
  - Source: `server/department-defaults.ts:7-23`;
    `server/section-context.ts:63-72`, `:341-365`;
    `server/routes/sidebar-sections.ts:117-132`.
- **P1278 (plan, step 14, follows the reference). A department directory
  in the prompt.** Follow the reference: the prompt of a bot names the
  people of its department and the other departments that it reaches, with
  their bots. In our port the text is built from stored rows, never from
  model output (`AGENTS.md`), and uses the fence of P1274.
  - Why: follows the reference. A bot that knows the other departments
    hands work to the right one.
  - Source: `server/section-context.ts:404-463`; `server/index.ts:8130-8134`.

## New facts at `eb9059671` for proposals that exist

- **P276.** Reach is still one check and authority another, but the
  audience that reach compares is now `audienceOf`
  (`server/peer-roster.ts:134-138`, `:142-144`). See P1272.
- **P822 and P950.** `setupChangeCovered` now compares `audienceOf`
  (`server/peer-roster.ts:93-97`). So on a Team Cloud a Lead's change to a
  people list can also turn a direct change of setup into a card.
- **P272.** A department default can give a new bot the approval mode
  "auto" and MCP servers (`server/section-context.ts:63-72`;
  `server/department-defaults.ts:13-16`), but only when an admin makes the
  bot. A Lead can write these defaults (`server/request-auth.ts:515`).
  `create_bot` does not read the defaults. See P1277.
- **P278.** A rename or a delete of a department now also changes
  `section-contexts.json`: the people, the defaults and the links move
  with the name (`server/section-context.ts:199-245`). That is one more
  file that a rename changes apart from the bots and rooms. The rename
  also renames the department's default room when it has the department's
  name (`server/store.ts:678`). With P278 the room points to the
  department id, and no rename is needed.
- **P825.** The order route needs the admin scope: it is not in
  `CLIENT_ALLOW` (`server/request-auth.ts:512-516`, `:564-571`). Its lines
  are `server/routes/sidebar-sections.ts:145-156` and
  `server/section-context.ts:190-197`.
- **P288.** The row of `changelog.md` section 6 about departments now
  needs one more step: on a Team Cloud a department's people list narrows
  and widens reach again (v0.1.193, `81bd2fee98`).

## Corrections at `eb9059671`

- **P276** cites `server/peer-roster.ts:124-128`. At `b73c43d5e` and at
  `eb9059671` that text is at `:142-144`, and the file has 500 lines.
- **P825** cites `server/routes/sidebar-sections.ts:45-59` and
  `server/section-context.ts:27-28`, `:113-124`. At `eb9059671` they are
  `server/routes/sidebar-sections.ts:145-156` and
  `server/section-context.ts:34-48` (the file shape) and `:190-197`.
- **P272** cites `server/inherited-apps.ts:18-31`. The audience check is
  at `:25` and now compares `audienceOf`.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the commits `c781add36b`, `7f492baf24` and `97d335bfb6`
(and `351b0d1471` for
[`bot-coordination.md`](bot-coordination.md)). The research file has the
section "Changes up to `26a102f16` (v0.1.195)". Each line of the reference
here is at `26a102f16`. P1442 to P1444 are better than the reference. P1445
follows the reference for a later step.

- **P1442 (plan, step 14, `bot-core`, follows the reference with one
  change). The department rule is an argument of the reach check, and it
  cannot be missing.** Follow the reference for the rule: three values,
  "open", "chiefs" and "closed", and one pure function of the two bots,
  the rule and the bots of the team (`shared/department-reach.ts:73`,
  `:78-89`). The same pairs are never walled (`:80-85`). Our change: the
  rule is a field of the value that `can_reach` takes. There is no global
  that a test or a start order can leave empty.
  - **Problem in the reference:** the rule is a module variable
    (`server/peer-roster.ts:147-148`) that the server sets at start
    (`server/department-wall.ts:101-111`; `server/index.ts:3686`). While it
    is not set, `canReach` allows each pair (`server/peer-roster.ts:155`,
    `?? true`). So a check that runs before the start line, or a path that
    another server process wires, has no wall. The tests must reset it by
    hand (`server/department-wall.test.ts`, `afterEach`). The release
    problem: none. This is a judgment call, near "A secret or an access
    right in the wrong place".
  - Why: a reach check with no rule fails open. A missing argument is a
    compile error.
- **P1443 (decision, step 14, with P1275). One field says how departments
  reach each other.** One enum `DepartmentReach` holds both choices: the
  rule between departments and the bridge between two audiences. The
  person sets it in one place. A change is one typed command that writes
  the row and its event in one transaction (`AGENTS.md`).
  - **Problem in the reference:** one record has two fields that both say
    "chiefs". `mode` "all" or "chiefs" is the bridge between two
    audiences (v0.1.193). `reach` "open", "chiefs" or "closed" is the new
    rule (v0.1.194) (`server/routes/sidebar-sections.ts:34-38`). A body
    without `reach` keeps the stored rule (`:138`). A Team Cloud with no
    rule gets one at start, by a guess from the departments that exist
    (`server/department-wall.ts:95-98`). The release problem: "A feature
    added, then removed or reversed" (section 6, "Departments": walls in
    v0.1.125, folders in v0.1.128, people in v0.1.193, walls through the
    Chiefs in v0.1.194).
  - Why: better than the reference. Two fields with one word give two
    meanings that the person must know apart.
  - Options:
    - (a) As above.
    - (b) Follow the reference: two fields.
- **P1444 (decision, the step of rooms, with P1288). A room does not open
  the department rule. A room joins only bots that the rule lets meet.**
  When a room is made or a member is added, each pair of members passes
  the rule, or the person confirms the room with a card. A hand-off in the
  room uses the same check as outside it.
  - **Problem in the reference:** the department rule is skipped when the
    sender is a member of the room of the hand-off
    (`server/host/room-access.ts:37-38`) (corrected in batch 23: it said
    `:39-40`). The comment says "a room people
    put them both in" (`:32`), but a Chief can make a room too, with each
    bot that it reaches (`server/index.ts:13990-13991`). Under "chiefs" a
    Chief reaches the Chief of another department. So a Chief can put its
    specialist and that Chief in one room, and the specialist then hands
    work across with no Chief between. The release problem: none. This is
    a judgment call. Read from the code, not run.
  - Why: one rule for reach, with no exception that a bot can make.
  - Options:
    - (a) As above.
    - (b) Follow the reference: a room that a person makes opens the
      rule; we refuse only rooms that a bot makes.
- **P1445 (choice, later step, follows the reference). Rules from outside
  only restrict, and a rule that widens needs a fresh confirmation.** Our
  product has no admin portal (P351 keeps one person). If a team policy
  comes later, follow the reference: blocks and `only` and `never` lists
  hold everywhere, rooms included (`shared/department-reach.ts:57-66`;
  `server/host/room-access.ts:35-36`) (corrected in batch 23: it said
  `:37-38`). The team runs the stricter rule
  (`shared/department-reach.ts:50-51`). An `also` exception lapses when
  the policy was not confirmed in the last 15 minutes
  (`server/team-coordination-rules.ts:20-27`;
  `server/cloud-team-policy.ts:34`, `:193`). A roster goes out only on
  request, with names and no addresses (`server/cloud-team-policy.ts:129-136`;
  `server/department-wall.ts:116-124`).
  - Why: follows the reference. It is the safe shape for a policy that
    comes from another server.

## New facts at `26a102f16` for proposals that exist

- **P1272.** The comment "Departments are folders, not walls" over
  `canReach` is gone. `canReach` now asks the department rule after the
  audience (`server/peer-roster.ts:153-156`). The "Problem in the
  reference" of P1272 quotes the old comment; at `26a102f16` the reversal
  goes one step further (P1443).
- **P1275.** `listed` still skips the person check for the bridge
  (`server/host/personal-reach.ts:66`), and the mode "chiefs" of the bridge
  still needs one Chief only. The bridge now also must pass the department
  rule (`server/index.ts:3686`, `allowsByDepartment`). Work across the
  bridge now carries nothing of the sender's people
  ([`bot-coordination.md`](bot-coordination.md) P1446).
- **P1276.** The room "Everyone" now clears `crossDepartment`
  (`server/default-groups.ts:157`). A room across departments still sets it
  when it is made (`:224`), and nothing clears it later.
- **P1277.** A department default now holds up to 100 MCP servers, the
  limit of a bot (`server/mcp-registry.ts:117`, commit `b13a408317`,
  v0.1.195).
- **P1278.** The directory now ends with one line about the department
  rule (`server/department-wall.ts:82-89`; `server/section-context.ts:469`).
  The line names the Chief from the stored bots (`:34-37`). It follows
  P1278: stored data, never model output.
- **P288.** The row of section 6 about departments gets one more step:
  walls through the Chiefs (v0.1.194, `c781add36b`).

## Corrections at `26a102f16`

Lines of the v0.1.193 proposals that moved: `server/section-context.ts:34-48`
→ `:38-52`, `:63-72` → `:68-77`, `:389-463` → `:396-472`;
`server/department-access.ts:108-116` → `:116-124`, `:121-130` → `:129-138`;
`server/peer-roster.ts:142-144` → `:154-156`; `server/host/personal-reach.ts:56`
→ `:66`, `:74-100` → `:86-119`; `server/routes/sidebar-sections.ts:105-116`
→ `:107-118`, `:117-132` → `:119-134`, `:133-141` → `:135-143`;
`server/request-auth.ts:512-516` → `:535-539`, `:610-616` → `:633-639`;
`packages/phone-protocol/src/departments.ts:54-57` → `:63-66`, `:181-193`
→ `:193-207`; `server/index.ts:3550` → `:3548`, `:8134` → `:8127`,
`:11941` → `:11939`. The full table is in the research file, "Lines that
moved".

## New proposals from the update to `68e42e6e61` (v0.1.198)

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference here is at
`68e42e6e61` (the tag v0.1.198). No commit of the range changes a team
rule, a Chief tool or a department rule, so this update has no new
proposal for this file. The proposals of the bot link
(P1636 and P1640) are in
[`remote-bots.md`](remote-bots.md).

### Notes from v0.1.198 for proposals that exist

- **P287 (own home: names go into prompts as typed data).** The bot link
  now puts the name of a far place into the lines that a confined turn
  reads, for example "Running commands on this server is off for work
  from <name>" (`server/bot-link/far-side.ts:54-65`). The reference cleans
  the name first: only letters, digits, spaces and `._'-`, at most 60
  characters (`:50-51`). The name is what the far place said in its hello
  (`server/bot-link/link.ts:419-421` keeps the name and drops the kind).
  This is the same pattern that P287 answers, in one more place: the
  sentence is still built with a name that another place chose. P287 can
  cover it too.
- **A room across places.** A member of a third place takes no turn for a
  far member's words, and the room says why
  (`server/bot-link/owner-lineage.ts:79-85`). No proposal of this file
  changes.

## Corrections at `68e42e6e61` (batch 23)

Batch 23 applied the notes of batches 20, 21 and 22 for this file. Each
line below is at `68e42e6e61` (the tag v0.1.198), checked by its text.

- **P273 and the follow-up of a wait.** `server/host/outside-lineage.ts:76-77`
  (at `96ff84455`) and `:81-82` (at `238f2c67e`) are now `:82-83`: the
  guest check `cloudGuestDriven` returns false off a Cloud.
  `outsideEvent` (`:23-24` at `238f2c67e`) is now `:24-25`, and
  `handsNoLevel` (`:118`) is now `:119`. The rule does not change.
- **P951.** `setupCardRefusal` (`server/host/bot-access-gate.ts:95-99` at
  `fa1a92378`) is now `:97-101`, and `cardRefusal` (`:129-134`) is now
  `:131-136`. The check still reads only the edit level on the bot of the
  card line. One import line came in `464a8dcacc` (v0.1.198), and an
  earlier one in `81bd2fee98` (v0.1.193).
- **P952 (the stale comment).** The comment of
  `server/direct-apply.ts:1-4` is now `:1-6`. It still names only the
  Cloud home turn that its owner did not drive (`:3`). It adds that the
  bot's own learned-skill writes apply in that turn too (`:4-5`). So the
  claim of the note holds.
- **P1444.** The department rule is skipped for a member of the room at
  `server/host/room-access.ts:37-38`, not `:39-40`. **P1445.** The team's
  own rules hold in a room at `:35-36`, not `:37-38`. The file has no
  diff from `26a102f16` to `68e42e6e61`, so the old lines were wrong at
  `26a102f16` too.

## New facts at `68e42e6e61` for proposals that exist (batch 23)

- **P1275 (coordination keeps the person check).** The problem is wider
  since `f14e7def1e` (v0.1.194). While coordination is on, a Chief and a
  bot of its own department that is shared with other people may reach
  each other (`packages/phone-protocol/src/departments.ts:201`). That pair
  then also skips the person check: `crossDepartment` is
  `canCoordinateAcrossDepartments(...) && allowsByDepartment(...)`
  (`server/index.ts:3686`), and `listed` is
  `(reaches(...) && personBehind(...)) || crossDepartment(...)`
  (`server/host/personal-reach.ts:65-66`). So a routine or an event in
  a Chief's turn can hand work to a bot of its department that other
  people see. This is read from the code, not run. P1275 covers this
  pair too. Its source lines move:
  `packages/phone-protocol/src/departments.ts:181-193` is `:193-207`, and
  `server/host/personal-reach.ts:56` is `:66`.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684` (upstream main, 2026-12-07). One commit of the range changes
this file: `900da38195` (a refusal of a bad plan names the path and the
keys of its level). It changes no team rule.

- **P1728 (plan, step 14, `bot-core`, follows the reference with one
  change). A refusal of a bad plan lists each problem with its path and
  the keys that its level takes.**
  - **Problem in the reference:** when the tool lists of a Chief's
    session pass their byte budget, the server can collapse the nested
    fields of `propose_team_setup` into typed placeholders
    (`server/tool-list-budget.ts:1-11`, `:19`;
    `server/tool-schema-profile.ts:428`). The commit message of
    `900da38195` names this case for a Chief on Antigravity. The golden
    list of that engine, with no extra servers, still shows the full
    shape (`server/drivers/agents-catalog-goldens/antigravity-cli.tools-list.json:695-770`).
    In the collapsed case, the refusal is the only place where the Chief
    learns the shape. Before `900da38195` a wrong
    `action` gave "Invalid discriminator value" with no path. At
    `741b0e8684` the refusal names only the first problem
    (`server/team-setup-requests.ts:58`), so a plan with three mistakes
    costs three calls of the Chief. The release problem: "The size of the
    tool list of one turn" (`changelog.md` section 5: v0.1.182, v0.1.184,
    v0.1.195). The extra calls are a judgment call: no release names them,
    so the author can keep the reference.
  - What: follow the reference. Each refusal of the plan parser has the
    path (`operations.0.fields`) and, for a wrong key, a wrong `action` or
    a missing object, the keys of that level, as `takenKeys` gives them
    (`server/team-setup-requests.ts:46-53`). The one change: the parser
    gives every problem, not only the first, in one typed refusal
    (`AGENTS.md`: "The runtime returns typed refusals").
  - Why: one call of the Chief can correct all mistakes. The keys of each
    level come from the plan type itself, so the list cannot drift from
    the type, as the reference does with `Object.keys(fieldsSchema.shape)`
    (`:49`).
  - Options: (a) follow the reference: the first problem only. (b) every
    problem, with a limit on the count, for example 10.
  - Source: `server/team-setup-requests.ts:46-64`, `:243-245`;
    `server/team-setup-requests.test.ts:243-257`.

### Notes from `741b0e8684` for proposals that exist

- No proposal of this file changes. The model check of a Chief's plan
  already refuses an effort that the engine does not offer
  (`server/index.ts:3832-3833`, `:2599-2602`), so the partial apply that
  `8ca8c84cb8` fixed in `team apply` does not reach a team set-up.

## Changes up to `551b3a887f` (v0.1.199 and after)

From the section of the same name in the research file. Each line of the
reference here is at `551b3a887f` (upstream main, 2026-12-08). No commit
of the range `741b0e8684..551b3a887f` changes a team rule, a Chief tool or
a department rule, so no proposal changes and no proposal is new. The
gap of `botIds` in the routine checks still holds, and the security
worktree owns it.

Sources of proposals that moved (each checked by its text):

- **P273 (the same fence on every host).** The fence of a read-and-draft
  run is `server/read-and-draft.ts:35-42` (the six routes) and `:190-193`
  (`refusesRoute`). It is stricter now: a checked run must name the
  account that its checks read (`:61-68`, `:116`), and tool names match
  in upper case (`:70-73`, `379ab3015c`). It is still the only unattended
  turn that a local server fences, so the problem of P273 holds.
- **P287 (names into prompts as typed data).** The room line of the bot
  link is `server/bot-link/owner-lineage.ts:87-93` (was `:79-85`).
  `server/bot-link/link.ts:419-421` does not move. `heldToOwner`
  (`server/bot-link/owner-lineage.ts:50-56`, `d4b921748a`) keeps the rules
  of what one place sends on also where the person's app linked a server
  to My Cloud. It changes no name in a prompt.
- **P822 option (c).** The profile route `server/index.ts:13211-13239` (at
  `238f2c67e`) is `:13237-13265`.
- **P1238 (a guard that the guarded bot can lift).** The entry
  `bots.teammateSkills` is `server/app-settings/registry-config.ts:117-124`
  (was `:104-111`). It is still a `section` entry with the tier `safe`, so
  the problem holds.
- **P1275 and P1442.** The bridge and the department rule are wired at
  `server/index.ts:3684` (was `:3686`): `startDepartmentWall` and
  `crossDepartment: ... canCoordinateAcrossDepartments(...) &&
  departmentWallHost.allowsByDepartment(...)`.
- **P1277.** The department defaults are wired at `server/index.ts:11937`
  (was `:11939` at `26a102f16`).
- **P1444.** The room tool of a Chief gathers each bot that it reaches at
  `server/index.ts:14042-14043` (was `:13990-13991`).
- **P1728.** The collapse step is `server/tool-schema-profile.ts:438` (was
  `:428`, `db1507639c`). `server/team-setup-requests.ts:46-64` and
  `server/tool-list-budget.ts` do not change.
- **The notes from `741b0e8684`.** The model check of a plan is
  `server/index.ts:3831-3832` and the effort refusal `:2598-2601`. The
  rule does not change.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

From the section of the same name in the research file. Each line of the
reference here is at `3597bf62b6` (the release v0.1.201, 2026-12-10). No
commit of the range `551b3a887f..3597bf62b6` changes a team rule, a Chief
tool or a department rule. One commit of another group, `fc917b752e`
(v0.1.201), changes when the level of a Chief comes down from work that an
outside event started. P1903 answers it.

### P1903 (decision, step 14, with P273 and P222 of `bot-coordination.md`). No level comes down from work that an outside event started, on any host

- **Problem in the reference:** since `fc917b752e` a webhook turn of a
  Chief hands the Chief's level down on a desktop, a self-hosted server
  and a Cloud that only its owner used. `handsNoLevel` is true for the
  turn of an outside event only on a Cloud that another person used
  (`server/host/outside-lineage.ts:136`). The delegated level asks it for
  the sender and for the Chief above (`server/host/delegated-level.ts:51`),
  and then writes the level on the teammate's thread, which keeps it after
  the work (`:63-69`). The desktop test changed from "brings no level down
  from a webhook's Chief: the teammate keeps its own"
  (`server/outside-lineage.e2e.test.ts:695`, `:709` at `551b3a887f`) to
  "hands a webhook's Chief's level down as the owner's own work would"
  (`server/outside-lineage.e2e.test.ts:740-758`, the check at `:754`). So
  the text of an outside app that reaches a Chief at Full access can raise
  a teammate's thread from Ask to Full access, and the thread stays there.
  The same commit removes the start marks of outside work that v0.1.196
  added (`5ccd26e9ad`). The release problems of `changelog.md` section 5:
  "A feature added, then removed or reversed" and "A secret or an access
  right in the wrong place" (v0.1.20, v0.1.141). Read from the code and
  the test. Nobody ran it.
- Proposal: the assignment row keeps the origin of its root as a typed
  value: a person, a routine of a person, or an outside event. The
  function that gives the delegated level (P222) takes that origin, and an
  outside-event origin gives no level on any host. A person's own later
  line in the same conversation starts a new root with the person's
  origin, so it keeps the person's level. That part follows the reference
  (`server/host/outside-lineage.ts:1-6`; test
  `server/host/outside-lineage.test.ts:35-47`).
- Why: better than the reference. A level is an access right. Our product
  is a desktop application (D10), so a raised level there reaches the
  person's own files and tools. One rule on every host is one test, and the
  origin comes from stored data, never from model output (`AGENTS.md`).
- Options:
  - (a) As above.
  - (b) Follow the reference: on a desktop the work of an outside event
    runs at the owner's level and hands that level down. Then P273 must
    fence the team changes of such a turn by itself.
- Crates: `bot-core` (the origin on the assignment row, the level
  function with tests that use a fake driver).
- Source: `server/host/outside-lineage.ts:71-78`, `:86-98`, `:136`;
  `server/peer-provenance.ts:17-23`, `:40-52`;
  `server/host/delegated-level.ts:49-69`; `server/index.ts:3853`; tests
  `server/host/outside-lineage.test.ts:61-69`, `:110-124`,
  `server/outside-lineage.e2e.test.ts:740-758`.

### Sources of proposals that moved or changed (each checked by its text)

- **P273 (the same fence on every host).** The fence is
  `server/index.ts:12707` (`:12750` at `551b3a887f`). `cloudGuestDriven`
  gives false off a Cloud at `server/host/outside-lineage.ts:87` (`:82-83`
  at `68e42e6e61`). On a Team Cloud it now holds the run of an outside
  event, a run of a routine that outside work wrote, and a turn that
  started confined, not a person's later line there (`:86-92`). The
  read-and-draft fence (`server/read-and-draft.ts`) has no diff. The
  problem of P273 holds, and P1903 adds the level.
- **P824 (the follow-up of a wait).** `outsideEvent` is
  `server/host/outside-lineage.ts:26-27` (`:24-25` at `68e42e6e61`), with
  the same rule. `handsNoLevel` is `:136` (`:119` at `68e42e6e61`), and
  its rule changed: see P1903. `server/wait-host.ts:60-71` holds, and only
  its comment changed (`:54-59`). The call of `handsNoLevel` in the
  delegated level is `server/host/delegated-level.ts:51`.
- **P952 (the stale comment).** The comment of `server/direct-apply.ts` is
  now `:1-7`. It names a second exception, a skill from an MCP server
  (`skillImportApplies`, `:30-35`, `abb4627265`), but still not the cover
  rule of P950. So the claim holds.
- **P951 (who answers the card).** `setupCardRefusal` is still
  `server/host/bot-access-gate.ts:97-101`. It also counts the new card
  field `skillBatch` (`:93`, `:99`, `33b48293fd`). It still reads only the
  edit level on the bot of the card line.
- **P823 and P1240.** The gate of the action `teammates` is
  `server/index.ts:13388`. `withoutTeammates` is
  `server/drivers/agents-catalog.ts:942-947`; a Chief with the setting
  `off` gets it at `:949`, and a non-Chief at `:951`. The new action
  `batch` of `skill_manage` cannot combine with `teammates` (`:763`).
  `server/host/teammate-skills-host.ts` has no diff.
- **P822 option (c).** The profile route is `server/index.ts:13194-13222`.
- **P1275 and P1442.** The department wall and the bridge are wired at
  `server/index.ts:3695`.
- **P1277.** The department defaults are wired at `server/index.ts:11918`.
- **P1444.** The room tool of a Chief gathers each bot that it reaches at
  `server/index.ts:14008-14009`.
- **P1728.** `propose_team_setup` is
  `server/drivers/agents-catalog.ts:396-426`.
  `server/team-setup-requests.ts`, `server/tool-schema-profile.ts` and
  `server/tool-list-budget.ts` have no diff.
- **P287.** `server/bot-link/link.ts:419-421` is `:421-423`.
  `server/bot-link/owner-lineage.ts` has no diff.
- **P1238.** `server/app-settings/registry-config.ts` has no diff, so the
  entry `bots.teammateSkills` is still `:117-124` with the tier `safe`.
- **The notes from `741b0e8684`.** The model check of a plan is
  `server/index.ts:3842-3843`, and the effort refusal is `:2606-2609`. The
  rule does not change.
