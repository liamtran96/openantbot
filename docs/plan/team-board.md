# Plan: Team Board

The proposals from the research file
[`../research/features/team-board.md`](../research/features/team-board.md)
(batch 9, reference commit `140172d88`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 12, 13 and the rooms step of P286, which does not exist yet. P814 also changes step 7, and P816 step 6.
- **State:** all open. P806 to P817 come from the update to `238f2c67e`
  (v0.1.187) and wait for their P-numbers.
- **Update of 2026-12-05:** updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. The update covers only the range
  `eb9059671..26a102f16`. The new proposal is P1450, at the end of this
  file.
- **Batch 23 (2026-12-07):** the notes of batches 20, 21 and 22 were
  applied. The section "Corrections at `68e42e6e61` (batch 23)" is at the
  end. No new proposal.
- **Batch 24 (2026-12-08):** checked against `741b0e8684` (upstream
  `main` after the tag v0.1.198). The board files have no diff from
  `68e42e6e61`. The section "Facts at `741b0e8684` (batch 24)"
  is at the end. No new proposal. One new case for P484 c.
- **Batch 25 (2026-12-09):** checked against `551b3a887f` (upstream
  `main` after the tag v0.1.199). The board files have no diff from
  `741b0e8684`. The section "Facts at `551b3a887f` (batch 25)" is at the
  end. No new proposal.
- **The main finding:** the board is a second record of work beside the
  runtime. `board.json` holds the claim, and the runtime holds the turn. The
  lease is the turn: a thread that is idle 20 s after the take counts as a
  lost turn, and the third lost turn fails the item. A file that cannot be
  read becomes an empty board, and the next change writes it over the old
  file. The board came in v0.1.181 with no release note, so each "Problem in
  the reference" line names the releases of its theme in section 5 of
  `changelog.md` (`server/board/store.ts:37-49`; `server/board/host.ts:66-69`;
  `server/board/dispatcher.ts:79-83`, `:105-112`).

## Proposals

- **P484 (choice, gap, waits for the rooms step of P286). Do we build a
  board, and how?** If we build it, its items are rows of the runtime of
  step 13, not a second store.
  - **Problem in the reference:** `take` writes the claim before the turn
    starts (`server/board/dispatcher.ts:147-148`). A crash between the two
    writes leaves the item `working` with no turn. Two minutes later the
    board gives it back and counts a try, and another bot can do the work
    again (`dispatcher.ts:105-112`). The release problem: "The same work
    done two times, or lost" (v0.1.74, v0.1.83, v0.1.108), and section 6,
    "Work between bots".
  - Options:
    - a. No board now. P220 ("no task board") stays.
    - b. A board that only shows the assignment rows (P285).
    - c. A full board made of runtime rows, after the rooms step.
- **P485 (plan, with P484 c). A board store that does not open gives a
  typed error, never an empty board.**
  - **Problem in the reference:** a `board.json` that cannot be read, or
    that is newer, reads as empty, and the next change erases each item of
    each room (`server/board/store.ts:37-49`; `server/board/host.ts:66-69`).
    The test `host.test.ts:178-185` expects this. The release problem: "A
    file written over after a failed read" (v0.1.103, v0.1.107, v0.1.151).
- **P486 (plan, with P484 c). The claim ends on `turn.completed` with its
  outcome, in one transaction. A turn that did not start is a typed refusal
  and counts no try.**
  - **Problem in the reference:** a thread that is idle 20 s after the take
    counts as a lost turn (`dispatcher.ts:105-112`). A start with no bot to
    answer returns with no error and uses a try
    (`server/index.ts:10695-10712`). Talk of a person in the thread keeps
    the lease with no limit (`server/board/wiring.ts:83`). The release
    problems: "Busy and races between bots" (v0.1.21, v0.1.81, v0.1.149),
    and "State lost at a restart".
- **P487 (plan, with P484 c). One admission function makes each claim, also
  on the path of a reply of a person.**
  - **Problem in the reference:** a reply of a person resumes an item with
    no check for a free bot (`server/routes/channels.ts:509-527`;
    `dispatcher.ts:209-212`), so the bot holds two active items
    (`dispatcher.test.ts:238-249`). The release problem: "Busy and races
    between bots" (v0.1.21, v0.1.81).
- **P488 (plan, step 13, with P484 c). At start, the runtime decides each
  claim from the stored rows with the restart rule of step 13.** No wait of
  two minutes and no guess.
  - **Problem in the reference:** after a restart nothing starts for 2
    minutes, then idle threads count as lost, and a crash in a take uses a
    try (`dispatcher.ts:52`, `:159`). The release problem: "State lost at a
    restart" (v0.1.24, v0.1.165, v0.1.180).
- **P489 (plan, with P484 c, see P224). Each wait of the board has a
  deadline and a state that a person can see.**
  - **Problem in the reference:** these items wait with no end, and no UI
    shows them: an item for a bot that left the room
    (`dispatcher.ts:136-137`, `:178`), an item whose need failed
    (`server/board/state.ts:184-186`), and a question to a person with no
    answer (`state.ts:126`). The release problem: "A turn or a wait that
    does not end" (v0.1.123, v0.1.151, v0.1.153). At `238f2c67e` a status
    shows for each work thread, but the first two waits show "Up next", the
    same as an item that a bot can take now (`src/lib/room-work.ts:27-29`).
    They still have no end (changed in v0.1.187). P812 adds to this.
- **P490 (plan, with P484 c, D17). `board_add` and the create of a person
  take an id that the caller makes. The thread and the item are written in
  one transaction.**
  - **Problem in the reference:** a retry after a lost answer makes a second
    set of threads (`server/routes/board-tools.ts:54-64`;
    `server/routes/board.ts:92-95`). A failed save leaves a thread with no
    item (`host.ts:162-169`). The release problem: "The same work done two
    times, or lost" (v0.1.83, v0.1.108, v0.1.150).
- **P491 (plan, with P484 c). Save a move before anything is sent, check the
  claim of the calling turn, and keep a late result.**
  - **Problem in the reference:** `ask` sends the question before it saves
    the move, so a retry asks the person two times
    (`board-tools.ts:202-203`). The holder check uses only the bot id
    (`state.ts:111`). A change of labels has no check
    (`board-tools.ts:224`). A DELETE of a person during a turn discards the
    result of the bot (`board.ts:104-107`). The release problem: "The same
    work done two times, or lost" (v0.1.83, v0.1.108).
- **P492 (plan, with P484 c). A usage cap holds only its own bot. Only the
  shared spend limit holds all rooms.**
  - **Problem in the reference:** the cap of one bot stops the dispatch in
    each room (`dispatcher.ts:85-92`, `:141`). The release problem: "One
    slow or stuck part blocks the others" (v0.1.114, v0.1.136, v0.1.153,
    v0.1.177).
- **P493 (plan, step 12, see P48 and P444). The board tools are in a tool
  group that a person can turn off, at the end of the catalog, with a
  golden test.**
  - **Problem in the reference:** they are core tools
    (`server/drivers/agents-tool-groups.ts:35`), they add 2,055 bytes to
    each turn (`server/drivers/agents-catalog-goldens/profiles.json:1880`,
    `:1954`), and they are in the middle of the catalog, so the switch
    changes the cached part of each tool after them
    (`server/drivers/agents-catalog.ts:655`). The release problem: "The
    size of the tool list" (v0.1.101, v0.1.111, v0.1.120, v0.1.141). At
    `238f2c67e` they add 1,992 bytes, on each turn of a Team Cloud
    (`profiles.json:1908-1909`, `:1983-1984`). The switch is gone, so the
    board no longer changes the list in a conversation, and the reason of
    the cache does not apply. The reason of the size stays, and a person on
    a Team Cloud cannot remove the tools at all (changed in v0.1.187).
- **P494 (plan, with P484 c). Read only open items, through an index, and
  give `board_list` in pages.** A judgment call: it answers the row "The
  runtime scans all ended work" of section 7 of `changelog.md`, not a
  problem of section 5.
  - The reference: each pass reads all items again for each pair of an item
    and a bot (`host.ts:86-93`; `dispatcher.ts:121`, `:140`). Settled items
    stay. `board_list` can hide an old open item behind newer settled items
    (`board-tools.ts:179-185`).
- **P495 (plan, with P484 c). The opening text comes from stored fields and
  goes only to the holder. An `@` name in model text does not choose who
  answers.** A judgment call: no release problem. It follows our rule that
  the text that opens a delegated turn comes from stored data.
  - The reference: a bot that writes "@everyone" in a `board_add` brief or a
    `later` note starts each bot of the room (`wiring.ts:67-76`, `:154-159`;
    `server/store.ts:225-234`).
- **P496 (plan, with P484 c). The tool descriptions give the limit of 3
  tries and of 20 `later` moves.** A judgment call: no release problem. The
  reference does not tell the model
  (`server/drivers/agents-board-tools.ts:18-74`).
- **P497 (note, step 13, with P484 c). Board scenarios in the invariant
  tests of the runtime:** three tries, the 21st `later`, a restart while an
  item is `working`, a crash between the take and the start, and two active
  items for one bot. It follows the test style of the reference and adds
  the cases that `dispatcher.test.ts` and the two end-to-end tests do not
  have.
- **P498 (note, follows the reference). The board switch is one setting,
  read by the code that builds the board.** It is not a capability flag of
  a driver (D22), and we have no Team Cloud (D10). Source:
  `server/config.ts:229`; `server/index.ts:1802`, `:11371`. At `238f2c67e`
  this no longer follows the reference: `c01144826` (in v0.1.186) removed
  the switch, and the board is on for each Team Cloud
  (`server/board/wiring.ts:49`, `server/index.ts:1804`) (changed in
  v0.1.187). P806 asks the choice again.

## Other notes

- Three sentences of done research files are true for the plan of
  2026-08-31, but not for the Team Board, which came later:
  `../research/features/team-structure.md:764-765` and `:1037`, and
  `../research/features/bot-coordination.md:1159-1160`. They get a scope
  note in the batch 9 pull request.
- Not verified: whether the limits of unattended turns (4 hours, 400
  requests, 5 denials) apply to a board turn. The path of a room member
  (`server/index.ts:9460-10300`) has no `markUnattended` call. P486 and
  P489 depend on it.

## Proposals of the update to v0.1.187

The update to `238f2c67e` (v0.1.187) gives these proposals. The research
file has the facts in its section "Changes up to `238f2c67e` (v0.1.187)".
Each line of the reference here is at `238f2c67e`. The main session gives
the P-numbers. Each proposal names the step that it changes. "The gap of
the board" means that the Team Board has no step, and that it waits for the
rooms step of P286 ([`README.md`](README.md), "Gaps that have no step").

- **P806 (choice, the gap of the board, changes P498). Is the board on
  with the rooms, or behind one setting that is off by default?**
  - **Problem in the reference:** on a Team Cloud, the server starts bot
    turns that cost money, and no person chose to turn the board on
    (`server/board/wiring.ts:49`; `server/index.ts:1804`, `:11374`; the
    take and the start, `server/board/dispatcher.ts:147-148`). The guards
    are a prompt line and one route check. The release problem: "A feature
    added, then removed or reversed" (section 6 of `changelog.md`). The
    switch came in v0.1.181 and went in v0.1.186. No release names the cost
    of a board turn that nobody asked for, so this part is a judgment call.
  - Options:
    - a. Follow the reference: the board is on wherever rooms are on.
    - b. One setting, off by default, that the person turns on. Its text
      says that bots then start turns that cost money.
- **P807 (plan, step 13, with P484 c and P491). A turn that works on an item
  cannot add items: a typed refusal of the runtime, from the stored
  claim.**
  - **Problem in the reference:** the route checks only that the calling
    thread is not an item (`server/routes/board-tools.ts:108-109`). The
    same bot, in a turn of another thread, can still add items while it
    holds one. The comment of the check says why it exists: "a bot handed
    one cannot turn it into more billed turns". A judgment call: no release
    names this.
  - We check the claim of the calling turn in the runtime, and refuse with
    a type such as `ItemCannotSplit`. P497 gets the scenario.
- **P808 (plan, step 13, with P807). Only a turn that a person started can
  add items.**
  - **Problem in the reference:** the rule "split only when a person asks"
    is only a prompt line (`server/system-prompt.ts:315-316`). No code
    checks it. The server knows if a person started a turn
    (`server/index.ts:10738`) and uses it for skill shares
    (`server/agents-turn.ts:117-121`), but not for `board_add`. A judgment
    call: no release names this. It follows our rule that the runtime
    returns typed refusals.
  - The runtime stores the trigger of the root turn. `board_add` from a
    turn whose root has no person gets a typed refusal.
- **P809 (plan, step 12, with P220 and P448). One way to give out work in a
  room, and each tool that a prompt names is in the tool list of the
  turn.**
  - **Problem in the reference:** a room turn of a Team Cloud gets the
    split line for `board_add` and an older text for `coordinate_bots` or
    for `burst` (`server/index.ts:9950-9952`). No text says which one to
    use. Rooms refuse `burst` (`server/drivers/agents-catalog.ts:846`). The
    split line names `show_html` when the person can have turned off the
    Pages group (`server/drivers/agents-tool-groups.ts:15`). The release
    problem: "A feature added, then removed or reversed", the row "Work
    between bots" of section 6 of `changelog.md`.
  - If we build a board (P484 c), `board_add` writes the same assignment
    rows as `coordinate_bots`, and one text says when to use each. A test
    checks that each tool name in the prompt is in the list of the turn.
- **P810 (plan, step 12, with P493). The rule to split goes with the tool,
  in its description.**
  - **Problem in the reference:** each bot of a Team Cloud gets the board
    tools (`server/index.ts:1804`), but only a room turn gets the rule
    (`server/index.ts:9952`). So a one-to-one chat has `board_add` with no
    rule (test `server/cloud-team-board-dispatch.e2e.test.ts:91-94`). A
    judgment call: no release names this.
- **P811 (plan, follows the reference, the gap of the board, `bot-desktop`). One
  status for each work thread, from one pure function over the stored
  row.** "Up next", "{bot} working", "Needs you", "Done" and "Stopped",
  with no status for a cancelled item. Show it on the row of the thread and
  in the heading of the open thread. Test the function with a table. Do not
  show the word "board" to people, and put the strings in the English
  catalog (P738). Source: `src/lib/room-work.ts:24-47`,
  `src/components/room-feed/RoomFeedRow.tsx:155-157`,
  `src/components/room-feed/ThreadPanelHeading.tsx:76-84`,
  `src/lib/room-work.test.ts:13-37`, `docs/team-board.md:10`. With one
  person (D10), we need no "Needs {name}" and no viewer key now.
- **P812 (plan, with P489 and P811). Each kind of wait has its own status.**
  - **Problem in the reference:** `waiting` and `ready` both show "Up
    next" (`src/lib/room-work.ts:27-29`). An item whose need failed, or
    whose `forBotId` bot left the room, shows "Up next" for ever, and the
    person does not see that it is stuck. The release problem: "A turn or a
    wait that does not end" (v0.1.123, v0.1.151, v0.1.153).
  - We show "Waits on {title}" for a need that is not done, and a status
    such as "Stuck" with the reason for a need that failed or a bot that
    left.
- **P813 (plan, the gap of the board). The view of all work comes from the stored
  rows, not from a page that the model draws.**
  - **Problem in the reference:** the split line tells the bot to draw the
    view of the work with `show_html` from `board_list`
    (`server/system-prompt.ts:316`). The page costs a turn, and it can be
    wrong or old. A judgment call: no release names this.
- **P814 (plan, step 7 for the pattern, the gap of the board for the use). One
  source of work statuses for each room, from the event bus.** One
  subscription that the list and the open thread share, with a snapshot
  and then the events in order.
  - **Problem in the reference:** the feed and the thread panel each load
    the list and each follow the frames
    (`src/components/room-feed/RoomFeedView.tsx:89`,
    `src/components/ForkPanel.tsx:56`). A load error is dropped with no
    sign (`src/components/room-feed/use-room-work.ts:27`). A load answer
    replaces the whole map (`:26`), so an answer older than a frame can
    hide that frame. A judgment call: no release names this.
- **P815 (note, the gap of the board, with P701). "Waits on you" comes from one
  function, the same in each list.**
  - **Problem in the reference:** the room feed hides the mark when the
    question is for another person
    (`src/components/room-feed/RoomFeedView.tsx:47-48`), but the sidebar
    list of room threads still shows it
    (`src/components/SidebarGroupThreadList.tsx:26`,
    `server/board/wiring.ts:89-95`). A judgment call: no release names
    this. With one person (D10), each question is for the user, so this
    waits for team mode (P351).
- **P816 (plan, step 6, refines P22). A list of retired setting keys that
  the loader drops, with a test.**
  - **Problem in the reference:** none. The reference drops an old
    `features.teamBoard` when it loads, with a test
    (`server/config.ts:199`, `server/config.test.ts:60-63`). Our P22 keeps
    each unknown key and writes it back, so a key that we retire stays in
    the file for ever. A later version that uses the name again then reads
    the old value. A judgment call: no release names this.
  - We keep P22 for the keys of a newer version, and add a list of retired
    keys that the loader drops.
- **P817 (plan, follows the reference, step 12, with P493). A test of the
  list budget for the fullest tool list.** The fullest list that we ship,
  with each optional group on, fits the smallest list budget of the
  engines that we support, and keeps each name. Source:
  `server/drivers/agents-catalog-wire.test.ts:299-306`. The reference cut
  the descriptions of the board tools to pass it
  (`server/drivers/agents-board-tools.ts:20`, `:49`, `:61`). The release
  problem that it guards: "The size of the tool list of one turn"
  (v0.1.101, v0.1.111, v0.1.120, v0.1.141).

Other facts for the open proposals:

- P484: option a still stands. The reference now gives a room turn two
  ways to give out work (P809). Option b can cite the shape of the
  reference: one status on each work thread and no board view
  (`src/lib/room-work.ts:24-47`, `docs/team-board.md:13`).
- P496 is still true. The new descriptions name no limit
  (`server/drivers/agents-board-tools.ts:17-75`).
- The lines that P486, P487, P490, P491, P494 and P495 cite are at
  `140172d88`. The research file gives the lines at `238f2c67e` in its
  part "Lines that moved". The code of those lines does not change.

## New proposals after v0.1.187 (P953 and P954)

The update read the reference from `238f2c67e` (the tag v0.1.187) to
`fa1a92378` (2026-11-30). The research file has the section "Changes up to
`fa1a92378` (after v0.1.187)". Each line of the reference here is at
`fa1a92378`. The main session gives the P-numbers. "The gap of the board"
means that the Team Board has no step ([`README.md`](README.md), "Gaps that
have no step").

- **P953 (plan, the gap of the board, no step yet, see "Gaps that have no step" of `README.md`, follows the reference, with P484 c).
  The bot that holds an item can withdraw its own question.** Follow the
  reference (`8b5e98b60`, after v0.1.187): from "waits on a person", the
  holder may `resume` (back to work, it keeps the item) or `release` (back
  to ready). Each is a typed move of the runtime, checked against the
  stored claim. Another bot gets a typed refusal. The brief and the wake
  line name the moves from the same list as the tool schema.
  - Why: follows the reference. A bot that finds the answer itself no
    longer leaves the item waiting on a person with no end
    (`server/board/state.ts:126-127`, `:170-177`;
    `server/routes/board-tools.ts:223`, `:231`;
    `server/drivers/agents-board-tools.ts:61`, `:67`; test
    `server/board/state.test.ts:97-109`).
  - Gap to raise: in the reference the brief and the wake line still name
    only five moves (`src/locales/en.json:455`, `:457`), and the answer to
    `ask` says "end your turn now" (`server/routes/board-tools.ts:206`). So
    the model learns of `resume` only from the tool description. A
    judgment call: no release names this.
- **P954 (plan, the gap of the board, no step yet, see "Gaps that have no step" of `README.md`, with P953 and P489). A withdrawn
  question is closed where it was asked.** When the holder withdraws a
  question, the inbox entry of the asked person closes, with a line that
  says that the bot no longer needs the answer. An answer that comes later
  reaches the bot as a note of the item.
  - **Problem in the reference:** the ask puts the question in the inbox of
    the person (`server/host/team-messages.ts:224`). The board code does not
    change the inbox. An inbox entry of this kind closes only when the
    person answers it, marks it done, or writes in the thread
    (`server/host/person-inbox.ts:241-252`). So after a withdrawal the
    person still sees the question. An answer from the inbox lands in the
    thread as a relay line, starts no turn, and moves the item only while
    the item waits on a person (`server/board/wiring.ts:103-108`). So a
    late answer reaches no bot. A judgment call: no release names this.
    The nearest problem is "The same work done two times, or lost"
    (section 5 of `changelog.md`).

## New facts after v0.1.187 for proposals that exist

- **P491.** The holder check by bot id now also allows `resume` and
  `release` from a question (`server/board/state.ts:111`, `:126-127`).
  A holder can name `item` and withdraw from a turn of another thread.
  Then the item works with no turn in its thread, and after the lease of
  20 s `reconcile` releases it or fails it after the last try
  (`server/board/dispatcher.ts:14`, `:79-82`, `:104-111`). But the tool
  told the bot "Carry on and settle it." (`server/routes/board-tools.ts:231`).
  This is one more case for the check of the calling turn of P491.
- **P489.** A question to a person still has no deadline. The withdrawal
  of the holder is the only new way out of it (`server/board/state.ts:126-127`).
- **P493 and P817.** The board part of a tool list is now 2,040 bytes, not
  1,992: the description of `board_update` grows by 39 bytes and its enum
  by 9 (`server/drivers/agents-catalog-goldens/profiles.json:1908-1909`,
  `:1983-1984`). Whether the budget test of the fullest Team Cloud list
  still passes was not run.
- **P496.** The description of `board_update` still names no limit
  (`server/drivers/agents-board-tools.ts:61`).
- **Cites that moved.** `server/routes/board-tools.ts` moves by +1 after
  line 222 and by +2 after line 228. For example the labels call of P491
  (`:224` at `140172d88`, `:226` at `238f2c67e`) is `:227`.

## New proposals from v0.1.190 (P1163 and P1164)

The update read the reference from `fa1a92378` to `54a74441f` (2026-12-01,
the tag v0.1.190). No file of the board changed. The research file has the
section "Changes up to `54a74441f` (v0.1.190)". Each line of the reference
here is at `54a74441f`. The labels P1163 and P1164 are temporary. The main
session gives the P-numbers.

- **P1163 (plan, the gap of the board, no step yet, with P1135 of
  `threads.md`). An active item counts as one running thread of its bot.**
  The board and the rooms read one table of running work. A bot is free
  for an item when it holds no active item and its running threads are
  under its thread limit. A `working` item counts as one of those threads,
  so a room cannot take the last place of a bot that works on an item.
  - **Problem in the reference:** the rooms and the board use two rules
    for one bot. A room turn waits only for the same room thread, a busy
    one-to-one chat or a full thread limit
    (`roomTurnBlocked`, `server/index.ts:4151-4153`). The board needs a bot
    with no busy thread and no room turn in any room (`botFree`,
    `server/index.ts:11353`), and an item does not count against the room
    limit. So a bot that holds a `working` item can start room turns in
    other threads at the same time, and an item waits for a bot that a
    room can still use. The release problem: "Busy" and races between bots
    ("not whole-bot busy", v0.1.81; the main conversation "never waits
    behind the bot's other threads", v0.1.180).
  - Ours: one function `free_for(bot, kind)` in `bot-core` over the
    running-turn table of P184. The board and the room scheduler call it.
  - Source: `server/index.ts:4151-4153`, `:4422-4433`, `:11353`;
    `server/store.ts:1625`; `server/board/dispatcher.ts:67-68`.
- **P1164 (plan, the gap of the board, with point 14 of section 8 of the
  research file). The golden test of the tool list keeps the size of each
  tool.** The golden file records the bytes of each tool, and the budget
  test sums them. A longer description changes one number, and the diff
  names the tool that grew.
  - **Problem in the reference:** the budget test keeps one measured
    total for each profile, with a band of 2%
    (`server/drivers/agents-bridge-wire.test.ts:84-125`). One longer
    description (`publish_page`, 42 bytes) changed each profile of both
    goldens and about 30 numbers of the test
    (`server/drivers/agents-catalog-goldens/profiles.json:1195-1196`,
    `:1908-1909`; `bf04fad26`). The goldens show only totals and a hash, so
    a reviewer cannot see which tool grew. The release problem: "The size
    of the tool list of one turn" (v0.1.101, v0.1.120, v0.1.182,
    v0.1.184).
  - Ours: a test in `bot-engine` writes `tool name → bytes` for each
    profile. The board part (2,040 bytes at `54a74441f`) is then the sum
    of the three board tools, not a difference of two totals.
  - Source: `server/drivers/agents-bridge-wire.test.ts:84-125`;
    `server/drivers/agents-catalog-goldens/profiles.json:1195-1196`,
    `:1601-1602`, `:1908-1909`, `:1983-1984`.

## New facts from v0.1.190 for proposals that exist

- **The golden sizes.** Each profile is 42 bytes larger at `54a74441f`
  (`publish_page`). A proposal that cites 74,993 or 59,478 bytes now reads
  75,035 and 59,520. The board part is still 2,040 bytes. (Changed in
  v0.1.194: 2,089 bytes from `f14e7def1e` on. See the section "Facts at
  `741b0e8684` (batch 24)".)
- **The switch.** Settings → Features has five rows at `54a74441f`, and
  still no Board row (`src/components/settings/pages/FeaturesPage.tsx:54-58`).
  A proposal about the removed `features.teamBoard` switch does not change.
- **Cites that moved.** `server/index.ts:11363` (`botFree`) → `:11353`.
  `activeGroupTurnForBot` is at `:4433`, on `groupTurnsForBot`
  (`:4422-4431`).

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the owned commits of `b73c43d5e..eb9059671` (2026-12-03,
the tag v0.1.193). No file of the board changed. The research file has the
section "Changes up to `eb9059671` (v0.1.193)". Each line of the reference
here is at `eb9059671`.

No new proposal. The changes come from the access rules of departments
and rooms. Their proposals are P1287 to P1289 of
[`bot-coordination.md`](bot-coordination.md).

## New facts from v0.1.193 for proposals that exist

- **P484 (do we build a board).** The write check of the board reads the
  level of the person for each member bot (`server/routes/board.ts:55-60`).
  Since v0.1.193 that level also counts the department: "chat" for each
  person on its people list, "edit" for a Lead
  (`server/bot-visibility.ts:249`, `server/department-access.ts:64-69`).
  The people of a department also see its department group and its items
  (`server/bot-visibility.ts:291`). If we build a board (option c), its
  check calls the same access function as the rooms.
- **P809 (one way to give out work in a room).** The new department
  directory of each turn says "use coordinate_bots", also in a turn with
  no agents tools (`server/section-context.ts:451`, `server/index.ts:8134`).
  So one more prompt names a tool that the turn can lack.
- **P1163 (an active item counts as one running thread).** No change of
  the rule. Cites that moved: `server/index.ts:4151-4153` → `:4148-4150`,
  `:4422-4433` → `:4419-4430`, `:11353` (`botFree`) → `:11348`, and
  `server/store.ts:1625` → `:1620`.
- **A room of linked departments.** The dispatcher gives an item to any
  free member of the room (`server/board/dispatcher.ts:136-138`). In a room
  that the inter-department policy allows, an item of one department can
  run on a bot of the other. The floor of the room still limits who reads
  the thread (`server/host/visibility-host.ts:145-151`). P1288 of
  `bot-coordination.md` decides if such rooms stay after the policy is
  off.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the board part of `f14e7def1e` (2026-12-04, first in the
tag v0.1.194) in full. The research file has the section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`. 

- **P1450 (plan, with P484 c and P489). The `for` of an item is one typed
  choice, and `board_add` refuses a choice that no bot of the room can
  take.**
  - Kind: better than the reference. What a bot sees follows the reference
    of v0.1.194: `for` can name a bot of the room, a department or a
    person who can see the room. A person's piece has no bot taker and
    goes to that person's inbox.
  - **Problem in the reference:** `board_add` checks a department name
    against the departments of the team, not against the bots of the room
    (`server/routes/board-tools.ts:122-123`). The dispatcher then finds no
    taker (`server/board/dispatcher.ts:139-140`). The item stays `ready`
    with no message, and the due timer runs the pass again each 15 s for
    ever (`dispatcher.ts:20`, `:183`; `server/due-timer.ts:89`). The same
    is true when the last bot of that department leaves the room. The
    release problem: "A turn or a wait that does not end", for example "no
    longer leaves the request in your Inbox and waits forever" (v0.1.182)
    and "closes after three, instead of waiting forever" (v0.1.153).
  - What:
    1. One enum in `bot-protocol`: `For::Bot(BotId)`, `For::Department(DepartmentId)`,
       `For::Person(PersonId)`. The reference keeps three optional fields,
       and its create keeps the first one that is set
       (`server/board/host.ts:169-170`). Only `board_add` sets them, and it
       sets one (`server/routes/board-tools.ts:116-127`), so this is a
       matter of the type. A department is an id, not a name that is
       compared with no case difference (`dispatcher.ts:139-140`).
    2. `board_add` refuses a department that has no bot in the room at the
       time of the call, with a typed refusal that names the bots of the
       room.
    3. When the last possible taker of an item leaves the room, the item
       goes to the state that waits on a person, with a reason (P489).
  - Option b: follow the reference, and only add the wait of P489.
  - Source: `packages/phone-protocol/src/board.ts:50-54`;
    `server/routes/board-tools.ts:116-127`, `:180`;
    `server/board/dispatcher.ts:134-141`.

## New facts from v0.1.194 for proposals that exist

- **P489 (each wait of the board has a deadline).** One more wait with no
  end: a `ready` item for a department with no bot in the room
  (`server/routes/board-tools.ts:122-123`;
  `server/board/dispatcher.ts:139-140`, `:183`). A piece for a person has
  no bot taker and leaves the due timer (`dispatcher.ts:183`). It ends when
  a person closes its room thread (`server/board/wiring.ts:201-204`), and
  it has no other limit.
- **P495 (the opening text comes from stored fields).** The new `for` is
  model text, but the server resolves it to a stored bot, department or
  person before it keeps it (`server/routes/board-tools.ts:116-127`). The
  brief of the turn still holds the model's `brief`, so P495 stays as it
  is. The line to a person's inbox holds the model's title
  (`server/board/wiring.ts:185-188`). It is a notice to a person, not the
  text of a bot's turn.
- **P1163 (an active item counts as one running thread).** Cites that
  moved: `server/index.ts:4148-4150` → `:4146-4148`, `:4419-4430` →
  `:4417-4428`, `:11348` (`botFree`) → `:11343`.
- **A line to a teammate in a working thread.** A person's line in a
  thread whose item a bot holds no longer goes to that bot when it tags a
  teammate and not the bot (`server/board/wiring.ts:56-59`, `:132`).

## Corrections at `68e42e6e61` (batch 23)

Batch 23 applied the notes of batches 20, 21 and 22 for this file. Each
line below is at `68e42e6e61` (the tag v0.1.198), checked by its text. The
board files have no diff from `26a102f16` to `68e42e6e61`. No proposal
changes, and there is no new proposal.

- **P809.** Rooms refuse `burst` at `server/drivers/agents-catalog.ts:855`
  (`:846` at `238f2c67e`).
- **P817.** The test of the fullest Team Cloud list under the list budget
  of Gemini is `server/drivers/agents-catalog-wire.test.ts:309-316`
  (`:299-306` at `238f2c67e`).
- **P1164.** The byte count of each profile is the table
  `BUDGET_BASELINE` (`server/drivers/agents-bridge-wire.test.ts:91-132`),
  and the test with the band of 2% is `:407-415`. At `54a74441f` the
  plan cited the table as `:84-125`, and the test was `:399`. The problem holds: the test keeps one total
  for each profile.

## Facts at `741b0e8684` (batch 24)

Batch 24 read `68e42e6e61..741b0e8684`. Each line below is at
`741b0e8684`. The board files have no diff in this range.

- **P493 and P817.** The board part of a tool list is 2,089 bytes, the
  same as at `68e42e6e61` (2,040 at `eb9059671`, 2,089 from `f14e7def1e`,
  v0.1.194): the board profiles have 77,088 and 60,388
  bytes, and the same profiles with no board have 74,999 and 58,299
  (`server/drivers/agents-catalog-goldens/profiles.json:2098`, `:2175`,
  `:1226`, `:1641`). Commit `442707e6ad` makes 35 of the 36 profiles 32
  bytes shorter (`default+tools-off`: 225 bytes). The board tools did not
  change.
- **P817.** `server/drivers/agents-catalog-wire.test.ts:309-316` holds.
- **Cites that moved.** The board entries of the client list are
  `server/request-auth.ts:573-577` (`:567-571` at `68e42e6e61`).
- **P484 c and decision D17: a new case.** `board_add` has no key that
  spans calls. The `key` of each entry is local to one call
  (`server/routes/board-tools.ts:140-145`). The route opens each thread
  and saves each item before it answers 201 (`:171-188`). Since commit
  `cc7ee66a61`, a reply with a 2xx status and a body that is not a JSON
  object is an error result for the bot
  (`server/drivers/agents-client.ts:44-49`,
  `server/drivers/agents-board-tools.ts:11-12`). Then the bot can call
  `board_add` again and make the same items two times. Only the thread
  check stops a repeat, and only from a thread that is already an item
  (`server/routes/board-tools.ts:131`). A connection error after the save
  had the same effect before this commit. If P484 c makes the items rows
  of the runtime, D17 already covers this case: the call that adds items
  carries an identifier that the turn makes, and a second write with it is
  a no-op. So this is not a new proposal. No test or release note of the
  reference shows a repeated `board_add`.

## Facts at `551b3a887f` (batch 25)

Batch 25 read `741b0e8684..551b3a887f`. Each line below is at
`551b3a887f`. The board files, the catalog and the goldens have no diff in
this range.

- **P493 and P817.** The board part of a tool list is still 2,089 bytes:
  `server/drivers/agents-catalog-goldens/profiles.json` has no commit in
  the range.
- **P484 c and D17.** Commit `37e62952ef` runs the agents tools of a
  Chat Completions engine in the server process
  (`server/drivers/chat-direct-mcp.ts:1-4`). Its commit message says that
  a Stop now cancels such a call at the fetch of the harness. A cancel
  can come after the board route saved its items. Then the bot does not
  know that the items exist, and a later `board_add` can make them two
  times. The commit message says that this is as before, when a Stop
  killed the proxy process. So this is the case of batch 24, and not a
  new cause. D17
  covers it if P484 c makes the items rows of the runtime. The code path
  of a cut `board_add` was not run.
- **P494.** `board_list` is a reviewed read-only tool
  (`server/agent-tool-policy.ts:19`). On a Chat Completions engine, two
  or more read-only calls of one round now run at the same time
  (`server/drivers/chat-parallel-tools.ts:69-92`). The cost of each
  `board_list` (a read of all items) does not change.
- **P1163.** Cites that moved: `server/index.ts:4416` (`groupTurnsForBot`)
  is `:4415`, `:4427` (`activeGroupTurnForBot`) is `:4426`, and the board
  wiring `:11342` is `:11341`.
- **Cites that moved.** The refusal of a local request with no session
  outside `SERVICE_ALLOW` is `server/request-auth.ts:820-823` (`:818-821`
  at `741b0e8684`). The board entries stay at `:573-577`.
