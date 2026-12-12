# Plan: Mentions

The proposals from the research file
[`../research/features/mentions.md`](../research/features/mentions.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 2 and 14, the gap of rooms, and later (the team map).
- **State:** all open. P937 to P945 come from the update to `fa1a92378`
  (after v0.1.187) and wait for their P-numbers.
- **Update of 2026-12-05:** updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. The update covers only the range
  `eb9059671..26a102f16`, backend only. The new proposals are P1451 and
  P1452, at the end of this file.
- **Update of 2026-12-06:** updated to commit `68e42e6e61`, the tag
  v0.1.198, for the owned commits of `2bd09a761d..68e42e6e61` only,
  backend only. The new proposal is P1643, at the end of this
  file.
- **Update of 2026-12-07 (batch 23):** at commit `68e42e6e61`, the tag
  v0.1.198, for the other commits of `26a102f16..68e42e6e61` that change
  a cited file, backend only. The new proposal is P1663, at the
  end of this file.
- **Update of 2026-12-08 (batch 24):** at commit `741b0e8684` (upstream
  `main` of 2026-12-07, after v0.1.198), backend only. No new proposal.
  New facts for P326 and P330, and the lines that moved, are at the end
  of this file.
- **Update of 2026-12-09 (batch 25):** at commit `551b3a887f` (upstream
  `main` of 2026-12-08, after the tag v0.1.199), backend only. No new
  proposal. A note for P334 and the lines that moved are at the end of
  this file.
- **Update of 2026-12-12 (batch 26):** at commit `3597bf62b6` (the tag
  v0.1.201; v0.1.200 is `a475ee0999`), backend only. One new proposal,
  P1892. New facts for P1282, P326, P329, P330, P1137, P1663 and P336, and
  the lines that moved, are at the end of this file.
- **The main finding:** the reference keeps a message as plain text. It does
  not store which bot a tag meant, and it reads the text again each time: on
  the server to choose who answers, and in the window to draw the chips. In
  a room, `@everyone` comes first, then the tagged bots, then the default
  responder. A bot can tag another bot in its reply, for at most 3 hops
  (`server/store.ts:217-248`; `server/index.ts:9409`).

## Proposals

- **P326 (decision, with P218, before step 2.5). A message keeps its
  resolved tags.** For example `mentions: Vec<{bot: BotId, start, end}>`.
  Chips, routing and history then use one stored answer. It extends D17 and
  D18, and adds new facts to P218.
  - Why: the reference reads the text again with today's bots. The chip of a
    second bot with the same name has the colour of the first, a renamed bot
    shows as plain text, and a line taken from the queue has lost its picks.
    With stored tags, a rename does not change history.
  - Source: `server/routes/channels.ts:619-630`;
    `server/index.ts:10626-10665`; `src/lib/mentions.ts:60-70`;
    `docs/verification/mentions.md:190-191`.
- **P327 (plan, step 14). A send carries its picks.** Follows the reference:
  `mentions: Vec<BotId>`, at most 20, each `^[\w-]{1,128}$`, repeats
  removed. One bad entry refuses the whole list. A pick never adds a bot that
  the line does not tag.
  - Why: a pick tells two bots with the same name apart.
  - Source: `shared/room-mentions.ts:4`, `:16-17`, `:42-47`;
    `server/routes/channels.ts:396-397`.
- **P328 (plan, step 14). The one-to-one prompt part about tags.** Follows
  the reference: "The user named these existing teammates: name (id)" is
  built from stored records. Person tags are removed first. Only bots that
  the bot can reach are listed.
  - Why: our rule in `AGENTS.md`: the text of a turn comes from stored data.
  - Source: `server/index.ts:8136-8148`, `:8285`;
    `server/contracts.ts:179-180`.
  - **Note (v0.1.190):** the part is now at `server/index.ts:8270` (at
    `54a74441f`). For a turn of depth 0 outside a room it ends with one
    more fixed sentence about a tagged teammate's answer
    (`server/tagged-answer.ts:25`). It is still built from stored records.
    See P1137.
- **P329 (decision). A pick that the sender cannot reach is refused.** It
  gets a typed refusal, at one place.
  - **Problem in the reference:** The access gate does not read the
    `mentions` of a send, and the parse checks only their shape. So a member
    can pick a bot that the member cannot reach, and the gate does not
    refuse it (`server/host/bot-access-gate.ts:78-86`;
    `shared/room-mentions.ts:42-47`). The release problem: "A secret or an
    access right in the wrong place" (v0.1.125, v0.1.141).
  - Why: better than the reference. Its access gate does not read
    `mentions`, and the parse checks only the shape ("a secret or an access
    right in the wrong place").
  - Source: `server/host/bot-access-gate.ts:65-87`;
    `shared/room-mentions.ts:42-47`.
- **P330 (new facts for P34 and P218). Picks in the idempotency check and in
  the queue.** The picks are part of the idempotency check. Each queued row
  keeps its own picks. A merge joins only lines of the same sender, and keeps
  the sender of each line.
  - Why: the fingerprint is the text, the reply target and the mode, so a
    resend with other picks returns the first receipt with no error. A merged
    turn joins the picks of all lines and takes the sender of the first line
    ("the same work done two times, or lost"; "who sent a message",
    `changelog.md` section 7).
  - Source: `server/send-idempotency.ts:68-70`;
    `server/channel-queue.ts:214-219`; `server/index.ts:10853-10861`.
- **P331 (decision). One grammar for Rust and TypeScript.** Option a: the
  window calls the `bot-core` parse through a Tauri command. Option b: one
  file of test cases that the Rust tests and the TypeScript tests both run.
  - Why: without it, the chip and the route can disagree. The reference has
    one file for all its parts, but we have two languages.
  - Source: `packages/phone-protocol/src/mention-boundary.ts:1-16`.
- **P332 (plan, step 14, or the step that adds bot names). Reserved names.**
  Refuse `everyone`, `all` and `you` as bot names at create and rename.
  - Why: a bot named "everyone" can never be reached in a room, and "you"
    loses each tie. Less special code in the parse.
  - Source: `server/store.ts:224-234`, `:1279`; `server/bot-profile.ts:42-47`;
    `shared/person-mention.ts:18-24`.
- **P333 (gap, the step of rooms). The brief of a hop comes from stored
  ids.** The message id of the reply and the name from the bot record, never
  the reply text.
  - Why: our rule in `AGENTS.md`. The reference brief is
    `Mentioned by <name> (hop N): <the newest bot text>`, which is model
    output, stored on the assignment.
  - Source: `server/index.ts:9454-9459`, `:9790`;
    `server/runtime-coordinator.ts:380`.
- **P334 (gap, the step of rooms, new facts for P229). Who answers a room
  line.** Follows the reference: who answers, the 3-hop limit, the repeat
  rule, `@everyone` before tags, a person's line with a shared name refused
  before the queue, holds by tag.
  - Why: the research found these rules sound and says to keep them as
    they are (its section 8).
  - Source: `server/store.ts:217-248`; `server/index.ts:9409`,
    `:10356-10412`; `server/routes/channels.ts:473-477`;
    `server/room-holds.ts:103-113`.
- **P335 (gap, the step of rooms). Never skip a tagged bot with no way
  back.** Queue the turn of a bot that is busy at the last check. Write one
  line when the hop limit stops a chain. The "still stopping" case is
  already in P229.
  - Why: in the reference a busy bot is skipped, and a tag in a hop-3 reply
    starts nothing with no line that says so ("busy and races between bots":
    none answers).
  - Source: `server/index.ts:9544-9559`, `:10760-10769`;
    `server/room-roots.e2e.test.ts:569-586`.
  - **Note (v0.1.190):** the last check is now `roomTurnBlocked`
    (`server/index.ts:9524-9530` at `54a74441f`). It also skips a bot whose
    other room threads fill its thread limit. The skip with no way back
    stays, so the proposal stands. See P1138.
- **P336 (gap, the step of rooms). The holds: a credit and one
  transaction.** When we port the holds, add the MIT credit "Hermes Agent's
  desktop group chat" to our `NOTICE`. Write a held skip in one transaction.
  - Why: the credit is only in the source file, not in the reference
    `NOTICE`. `noteHeldSkip` changes the room and appends the line in two
    calls, against our rule in `AGENTS.md`.
  - Source: `server/room-holds.ts:1-4`; `server/index.ts:4219`, `:4224`.
- **P337 (decision, with P331). One rule for code and for case.** A tag in
  code never routes. Rust `str::to_lowercase` everywhere.
  - Why: the bot parse reads tags in code, the person parse and the picker
    do not. `@everyone` uses `toLocaleLowerCase` and the rest `toLowerCase`.
    `str::to_lowercase` does not depend on a locale.
  - Source: `server/store.ts:229`; `shared/room-mentions.ts:30`;
    `shared/person-mention.ts:68-87`; `shared/skill-command.ts:70-82`.
- **P338 (gap, the step of the picker in `bot-desktop`). The @ list.** Warn
  before a send that the server will refuse. The @ list follows the routing
  rule: no hidden members, no view-only bots. Wire the text box as a
  combobox for screen readers.
  - Why: the window already knows that a shared name will be refused, but
    uses it only for images. The room list shows hidden members, who never
    answer, and the one-to-one list shows view-only bots.
  - Source: `src/lib/group-routing.ts:56-57`, `:77`;
    `src/components/Composer.tsx:297-303`, `:350`, `:353`;
    `src/components/MentionMenu.tsx:41-55`.
- **P339 (plan). A row for this file in "Open proposals" of
  [`README.md`](README.md).**
  - Why: each feature file has a row there.
  - Source: none.
- **P340 (later, with the team map). The map sends bot ids.** The map sends
  bot ids, not names, and one shared id for the whole send.
  - Why: the map finds a target by name only, so the second of two bots with
    the same name is never reached, and it makes one send for each bot.
  - Source: `src/lib/map-composer.ts:44-47`;
    `src/components/MapComposer.tsx:87`.

## New proposals after v0.1.187 (P937 to P945)

The update read the reference from `238f2c67e` (the tag v0.1.187) to
`fa1a92378` (2026-11-30). The research file has the facts in its section
"Changes up to `fa1a92378` (after v0.1.187)". Each line of the reference
here is at `fa1a92378`. The main session gives the P-numbers. "The step of
rooms" is the gap "Mentions in rooms have no step yet" of
[`README.md`](README.md) ("Gaps that have no step").

- **P937 (plan, step 14, with P334 and P701). A room line can tag a
  department.** Follow the reference: `@<department>` reaches each visible
  member of that department, once each, in member order. The unnamed
  department is a department too. A department whose name is the name of
  a visible member has no tag, and a department of only hidden bots has no
  tag. The longest known name wins, so "@Design Lead" is the bot. The
  order of who answers: `@everyone` first, then the named bots (no
  ambiguous name), then the members of each tagged department, with no
  repeats. A department tag counts as a tag, so the lead and the decision
  model do not answer. A department tag stores no pick.
  - Why: this follows the reference (commit `158da34ee`, after v0.1.187).
    The server and the window use one file for it.
  - Source: `shared/department-mention.ts:8`, `:12-25`, `:27-45`;
    `server/store.ts:224-228`; `server/index.ts:10686`;
    `src/lib/mention-picks.ts:12-13`; tests
    `shared/department-mention.test.ts:13-43`, `server/comms.test.ts:79-91`.
- **P938 (plan, step 14, and later for the team map). `@all` is a second
  form of `@everyone`.** Follow the reference: the room rule, the chips
  and the team map read `@all` as `@everyone`. A bot or department whose
  name is "all" or "everyone", or a longer name that starts with it ("All
  Hands"), takes the tag. On the team map `@all` goes to the Chief alone,
  as `@everyone` does. The @ list has no `all` row.
  - Why: this follows the reference (commit `24fe68460`, after v0.1.187).
  - Source: `shared/everyone-mention.ts:4`, `:11-15`, `:17-22`;
    `server/store.ts:224`; `src/lib/mentions.ts:80`;
    `src/lib/map-composer.ts:38`, `:62-76`;
    `src/components/Composer.tsx:360`.
- **P939 (plan, no step yet, see "Gaps that have no step" of `README.md`: the step of the @ picker in `bot-desktop`, new facts for
  P338). Department rows in the @ list and department chips.** Follow the
  reference: in a room, a row for each department after `everyone` and
  before the members, with the kind "Department" and "{count} bots in this
  department". A department name in a line is drawn as a chip with no
  colour. Not in a one-to-one chat.
  - Why: this follows the reference (commit `158da34ee`).
  - Source: `src/lib/mentions.ts:35-40`; `src/components/Composer.tsx:360`,
    `:830`; `src/components/RoomTextMessage.tsx:113`;
    `src/components/MentionMenu.tsx:47`, `:77`;
    `src/locales/en.json:3206-3208`.
- **P940 (decision, step 14 and the step of the @ picker, with P937 and P939). One rule for the list, the chip and
  the route of a department.** Option a: follow the reference. Option b:
  offer and draw a department tag in each room where the server routes it,
  also when the room has one department.
  - **Problem in the reference:** the @ list and the chips show a
    department only when the room has two or more departments
    (`src/lib/mentions.ts:39`). The route has no such limit
    (`shared/department-mention.ts:29-31`). So in a room where no bot has
    a department, "@General" gets no chip, but each member answers. This
    is inferred from the code. A test shows the route of "@General" in a
    room of three departments (`server/comms.test.ts:89`). A judgment
    call: no release problem of section 5 of `changelog.md` names it. The comment of the reference
    gives its reason: "@everyone already reaches it"
    (`src/lib/mentions.ts:35-36`).
  - Source: `src/lib/mentions.ts:35-40`;
    `shared/department-mention.ts:29-45`; `server/store.ts:227`.
- **P941 (gap, no step yet, see "Gaps that have no step" of `README.md`: the step of rooms, with P334). Holds read the same tags as
  the route.** The holds get the bots of the line from the one rule of
  P937 and P938: the members of a tagged department, and `@everyone` or
  `@all` only when no bot or department takes it.
  - **Problem in the reference:** the holds read only bot names
    (`server/index.ts:4255`) and keep their own `@everyone` and `@all`
    check, which gives way to no name (`server/room-holds.ts:71-83`). So:
    - "stop @Research" holds nobody. Then the route gives the line to each
      member of Research (`server/store.ts:227`), and each one starts a
      turn with the text "stop @Research". No room check drops a line that
      is only a stop (`server/routes/channels.ts:508`;
      `server/index.ts:10666-10671`). The typed stop of
      `server/host/person-stop.ts:69-71` runs only on the send to one bot
      (`server/index.ts:7094`, `:7149`), so it does not catch it. This is
      inferred from the code. No test covers it.
    - "stop @All Hands" holds every member (`server/room-holds.ts:116-119`),
      but the route reads the bot "All Hands"
      (`server/comms.test.ts:103-104`).
    - "@Research" does not release a held member of Research. The round
      skips it with the held note (`server/index.ts:10668-10671`).

    A judgment call: no release problem of section 5 names it. The three
    commits `24fe68460`, `a6d353f66` and `44dcad9ed` fix the same kind of
    fault: two readers of one tag that disagree.
  - Source: `server/index.ts:4249-4259`; `server/room-holds.ts:71-83`,
    `:116-119`; `server/store.ts:224-228`.
- **P942 (gap, no step yet, see "Gaps that have no step" of `README.md`: the step of rooms, with P331). The route gives way to person
  names as the chip does.** On a shared workspace, the room route removes
  person tags first, as the one-to-one turn does, or the `@all` check gets
  the person names too.
  - **Problem in the reference:** the chip gives `@All Hands` to a
    teammate or to the viewer named "All Hands" (`src/lib/mentions.ts:80`;
    tests `src/lib/mentions.test.ts:124-134`). The server check gets only
    the names of members and departments (`server/store.ts:224`), and the
    room path does not remove person tags (only the one-to-one path calls
    `withoutPersonTags`, `server/index.ts:8137`). So "@All Hands please"
    shows a person chip, and every bot of the room answers. This is
    inferred from the code. No test covers the server side. A judgment
    call: no release problem of section 5 names it. Two commits after
    v0.1.187 fixed only the chip side (`a6d353f66`, `44dcad9ed`).
  - Source: `shared/everyone-mention.ts:11-15`; `server/store.ts:224`;
    `src/lib/group-routing.ts:66`; `src/lib/mentions.ts:80`.
- **P943 (step 14, new facts for P332). Reserved names also for departments.** P332
  refuses `everyone`, `all` and `you` as bot names. Add the same refusal
  for a department name at create and rename.
  - **Problem in the reference:** a bot or a department named "all" or
    "everyone" now takes that tag (`shared/everyone-mention.ts:14`; test
    `shared/everyone-mention.test.ts:18-23`). In that room `@everyone`
    and `@all` then reach only that bot or department, and nothing tells
    the person. A department rename checks the length (at most 60), the
    control characters and that the name is free, but no reserved word
    (`server/store.ts:658-663`). The other ways to make a department were
    not read. A judgment call: no release problem of section 5 names it.
  - Why: the reason of P332 changed. Before, a bot named "everyone" was
    never reached. Now it takes the tag from the room.
  - Source: `shared/everyone-mention.ts:9-15`; `server/store.ts:658-663`.
- **P944 (choice, step 14, with P738). The tag of the unnamed department in
  each language.** Option a: follow the reference, the tag is always
  `@General`. Option b: the tag is the name that the window shows, and
  `@General` also works.
  - **Problem in the reference:** the tag is the English word "General"
    (`shared/department-mention.ts:8`). The German window calls that
    department "Allgemein" (`src/locales/de.json:3306`). So "@Allgemein"
    reaches nobody. A judgment call: no release problem of section 5 names
    it.
  - Source: `shared/department-mention.ts:8`; `src/locales/de.json:3306`.
- **P945 (gap, no step yet, see "Gaps that have no step" of `README.md`: the step of rooms, new facts for P331, P334, P335 and
  P337).** Facts for proposals that exist:
  - P331 and P337: the reference moved the `@everyone` check of the
    server, the window copy and the chips into one shared file with
    `toLowerCase` (`shared/everyone-mention.ts:1`, `:7`). Only the holds
    keep their own copy with `toLocaleLowerCase` (`server/room-holds.ts:78`).
    This supports option b of P331: one set of test cases. The new test
    files are `shared/department-mention.test.ts` and
    `shared/everyone-mention.test.ts`.
  - P334 and P335: a bot reply with `@all` or a department tag now wakes
    members (`server/index.ts:10370`). A member that spoke earlier in the
    round wakes again only for its own name (`:10368-10373`). The 3-hop
    limit still bounds it.
  - P334: in a goal, the first bot that the line tags is the lead
    (`server/index.ts:10673`). With `@all` or a department tag, that is
    the first member.
    - **Note (v0.1.190):** the line is `server/index.ts:10666` at
      `54a74441f`. A bot named by its name comes first, also when a
      department tag comes first in the line (`server/store.ts:226-227`).
      With `@all` or `@everyone`, the room's lead and the Chief of Staff
      are skipped. P1139 in [`goals.md`](goals.md) raises it.

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.

- **P1137 (plan, step 14, with P328 and P326). A tagged teammate's answer
  shows under its own name.** Follow the reference of v0.1.190: in a
  person's one-to-one chat, when the bot asks a teammate that the person
  tagged with `consult`, and the work is done, the chat gets the redacted
  answer as a row in the teammate's name, with the id of the person's
  request and the files that came back. Each other hand-off keeps the
  teammate row. The prompt part of tags gets one fixed sentence: do not
  repeat the answer. Regenerate skips the teammate's row.
  - Better than the reference: the tags of the request come from the
    stored request, and one length limit applies to both rows.
  - **Problem in the reference:** the host finds the tagged bots again from
    the text of the request when the result comes
    (`taggedTeammates(parent.text, …)`, `server/index.ts:3917`), with the
    names and the reach of that moment. A rename or a change of reach
    between the send and the result changes the row. The window draws the
    chips from the text in the same way (P326). The release problem: none.
    This is a judgment call. It is the same fault as P326: two readers of
    one tag at two times.
  - **Problem in the reference:** the tagged answer has no length limit
    (`server/tagged-answer.ts:19`), but the teammate row cuts the answer
    to 2,000 characters (`server/index.ts:3926`). A long answer fills the
    chat in one case and not in the other. The release problem: none.
    This is a judgment call.
  - Ours: the request row keeps the resolved tags (P326). The result reads
    them from that row. One limit for the answer text of both rows.
  - Source: `server/tagged-answer.ts:11-25`; `server/index.ts:3915-3932`,
    `:8270`; `src/lib/turn-tail.ts:30-45`;
    `server/direct-coordination.e2e.test.ts:163-180`.
- **P1138 (gap, no step yet, see "Gaps that have no step" of `README.md`:
  the step of rooms, new facts for P334 and P335). A busy member in a
  room.** Follow the reference of v0.1.190: a room turn waits for its bot
  only when the bot is busy in the same room thread, busy in a one-to-one
  thread, or at its thread limit with its other room threads. The claim
  stays one synchronous step. The texts of the wait and of the skip did not
  change. P1135 of [`threads.md`](threads.md) has the limit that counts every
  running thread.
  - Source: `server/index.ts:4150-4160`, `:9524-9530`;
    `server/room-member-lock.ts:18-22`.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read `b73c43d5e..eb9059671`, backend only (`MEMORY.md`,
2026-12-02). The research file has the facts in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`. Most of these changes
run only on a Team Cloud, where several people share one server. So each
proposal of that kind waits for P351 of
[`chat-and-teams-site.md`](chat-and-teams-site.md) ("Is team mode in
scope?"), which proposes one person only. With one person, these
proposals become a recorded gap.

- **P1281 (decision, before the step of rooms and step 14, with P326,
  P331, P941 and P942). One parse of a line gives all its addressees.** A
  pure function in `bot-core` reads a line once and gives a typed result:
  the bots, the departments, the people, `@everyone`, and the ambiguous
  names. The route of a room, the "named teammates" part, the check for a
  people-only line, the inbox lines and the holds all read that one result.
  - **Problem in the reference:** five readers of one tag use five sets of
    names, and they disagree:
    - the route of a room reads the room's members and their departments
      (`server/store.ts:217-239`; `shared/department-mention.ts:55-71`);
    - the people-only check reads every bot of the place that is not hidden
      (`server/team-mentions.ts:11-23`, `:42`, `:97`);
    - the inbox of a person's line reads the bots and the departments of
      the people lists (`server/host/team-messages.ts:255-258`, `:272`;
      `shared/department-mention.ts:29-51`);
    - the inbox of a bot's reply reads the bots only, so a department name
      does not compete there and a department tag tells nobody
      (`server/host/team-messages.ts:305`);
    - the holds read the bot names only (P941).

    So "@Ben Operations" was the teammate Ben, not the department, in a
    person's line until `d374e7956f`, and Ben got the excerpt also from a
    conversation that Ben cannot see (`server/host/team-messages.ts:262-266`;
    test `server/host/team-messages-department.test.ts:59`). That code was
    in v0.1.190 and v0.1.192 (the room department tag came in `158da34ee`).
    It is still so for a bot's reply (`:305`). Three commits fixed the new
    people-only path within one day (`6f31ee137f`, `1ac2220a4c`,
    `d374e7956f`). The release problem: "A secret or an access right in the
    wrong place" (v0.1.190, v0.1.192 by the code; no release text was
    read). One fault inside the range is "A turn or a wait that does not
    end": a people-only line stopped a tracked request from settling until
    `1ac2220a4c` (`server/index.ts:4549`).
  - Ours: one function and one set of test cases. P331 option b (one JSON
    file of cases for Rust and TypeScript) covers the window side.
  - Source: `server/team-mentions.ts:11-107`;
    `shared/person-only-mention.ts:6-24`;
    `shared/department-mention.ts:29-71`;
    `server/host/team-messages.ts:247-315`.
- **P1282 (gap: team mode, P351, and the step of rooms; with P1281).
  A line that tags only people wakes no bot.** Follow the reference of
  v0.1.193 on a Team Cloud: in a room, and in a shared bot chat that is not
  the person's own and not private, a person's line that tags people (or a
  department that has people), and no bot and not `@everyone`, is stored
  and starts no turn. A queued group starts no turn only when each line is
  people-only. A tracked request never takes such a line as its source.
  - Better than the reference: the room line and the chat line get the
    same stored mark, and the room gets one line that says no bot was
    asked.
  - **Problem in the reference:** the chat path stores the line with
    `peopleOnly: true` (`server/routes/bot-messages.ts:352`), but the room
    path stores it with no mark (`server/index.ts:10625-10636`) and returns
    with no line (`:10673`). The request fence reads only the mark
    (`:4549`). The check also comes after the held-member step, so a held
    lead keeps the line and can get it when it is released (`:10656`,
    `:4223-4241`). This is inferred from the code. No test covers it. The
    release problem: none. This is a judgment call.
  - Source: `server/index.ts:10671-10673`, `:11900`;
    `server/routes/bot-messages.ts:345-357`;
    `server/team-mentions.ts:26-107`; tests
    `server/team-mentions.test.ts:15-113`,
    `server/routes/bot-messages.test.ts:939`,
    `server/cloud-team-inbox.e2e.test.ts:243-257`.
- **P1283 (gap: team mode, P351; choice). A tag of a person who cannot
  see the conversation.** Option a: follow the reference. A person's tag
  of a teammate reaches the teammate's inbox with the excerpt, also from a
  conversation that the teammate cannot see, with the title "Message from
  {writer}". A department tag and a bot's tag reach only the people who can
  see it. Option b: each tag reaches only a person who can see the
  conversation. For any other person, the writer gets one line that says
  the person cannot see it.
  - **Problem in the reference:** three paths use two rules
    (`server/host/team-messages.ts:262-266` with no check;
    `:277` and `:307` with `sees`). When a tag is misread, the words of a
    conversation reach a person who cannot see it. `d374e7956f` fixed one
    such misread. The release problem: "A secret or an access right in the
    wrong place" (the misread was in v0.1.190 and v0.1.192 by the code).
    Option b is a judgment call: the reference says that the words reach
    the person "wherever they wrote them" (`:246`).
  - Source: `server/host/team-messages.ts:246-287`, `:290-315`.
- **P1284 (gap: team mode, P351). `@<department>` reaches the
  department's people.** Follow the reference of v0.1.193: one inbox line
  for each person of the department's list who has not left and who can
  see the conversation, with the title "{writer} mentioned @{department}
  in {place}" and the text cut to 280 characters. A person gets one line
  for one line, also when the line tags the person and the department. The
  writer gets no line. A confined conversation reaches no inbox.
  - Source: `server/host/team-messages.ts:250`, `:254`, `:269-285`;
    `server/index.ts:2762`; tests
    `server/host/team-messages-department.test.ts:15-69`.

### New facts for existing proposals (v0.1.193)

- **P942:** the problem stays in v0.1.193. The new people-only check also
  reads `@all` before person names (`server/team-mentions.ts:37-41`). So
  with a teammate named "All Hands", "@All Hands please" in a room still
  wakes every bot.
- **P328:** the part is now at `server/index.ts:8266`. With the
  coordination between departments on, the bots that it can list include
  the bots of a linked department (`server/host/personal-reach.ts:55-56`;
  `server/index.ts:8122`, `:8129`). Since `81bd2fee98` the reach compares
  audiences that include the department's people
  (`server/peer-roster.ts:138`, `:202`). It is still built from stored
  records.
- **P330:** the fingerprint is now `server/send-idempotency.ts:80-82`. It
  still has no picks.
- **P940 and P944:** the people lists refuse the unnamed department
  (`server/routes/sidebar-sections.ts:107`). So "@General" reaches the bots
  of the room and no person, while "@Sales" can reach both.

### Corrections to our documents

- The research file of this feature had its last update at `54a74441f`.
  The commits `54a74441f..b73c43d5e` (v0.1.192) are not read for it. The
  catch-up batch reads them.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read `eb9059671..26a102f16`, backend only. The research file
has the facts in its section "Changes up to `26a102f16` (v0.1.195)". Each
line of the reference here is at `26a102f16`. Both changes run only on a
Team Cloud, so both proposals wait for P351 of
[`chat-and-teams-site.md`](chat-and-teams-site.md) ("Is team mode in
scope?"). With one person, they become a recorded gap. The agent numbered
the proposals P1451 and P1452. The main session gives the P-numbers.

- **P1451 (plan, the step of rooms, with P1281). Whom a line reached is
  stored with the line, in the same transaction.**
  - Kind: better than the reference. What the person sees follows the
    reference of v0.1.194: under a line that tags people or a department, a
    note names the people it reached, the bots it woke, and the tagged
    people or departments who cannot see the thread.
  - **Problem in the reference:** the server keeps whom a line reached in
    a map in memory, at most 200 lines, until the room picks its responders
    (`server/host/team-messages.ts:267-268`, `:323-325`). Only then does
    `noteReach` write the note on the line (`:367-372`;
    `server/index.ts:10666`, `:10685`, `:10711`, `:10744`). The store
    calls its listeners in the same tick as the write
    (`server/store.ts:760-765`), so three of the four calls write the note
    in the tick of the line. The fourth waits for the decision model of
    the room (`server/index.ts:10735-10744`). A restart during that wait
    loses the note. In a queued group of lines, only the last line gets
    `noteReach`. Each earlier line of the group gets no note, and its entry
    stays until newer lines push it out (`server/index.ts:10590-10603`,
    `:10605`). The
    release problem:
    "State lost at a restart or a crash" (v0.1.24, v0.1.165, v0.1.180).
  - What: the one parse of P1281 gives the people and the departments of a
    line. The store writes the line, the people it reached and the unseen
    names in one transaction. The room adds the woken bots in the
    transaction that starts the round.
  - Source: `server/host/team-messages.ts:259-372`;
    `packages/phone-protocol/src/wire.ts:588`.

- **P1452 (plan, the step of the person's inbox, P353). An answer from the
  inbox posts in the room thread once.**
  - Kind: better than the reference. What the person sees follows the
    reference of v0.1.194: a person's typed answer to a mention line is
    also their own line in the room thread, when they may post there. An
    answer that a bot or an assistant passed on never posts.
  - **Problem in the reference:** the server writes the room line first,
    then delivers the answer to the asker's inbox. If that delivery fails,
    the route gives 409, the room line stays, and the inbox line is not
    marked answered (`server/host/person-inbox.ts:393-404`). The person's
    own thread then shows "not passed" (`server/host/team-messages.ts:428`),
    while the room already has the answer. A resend with the same send id
    is safe (`:422-423`), but an answer that the person writes again posts
    a second line in the room. The release problem: "The
    same work done or delivered two times, or lost" (v0.1.182 "a steered
    message is no longer sent twice", v0.1.190, v0.1.193).
  - What:
    1. Check that the asker has an inbox before any write.
    2. Write the room line, the inbox delivery and the answered mark in one
       transaction, with a send id from the client (decision D17).
    3. Keep the rule of the reference: only the person's typed words post
       (`server/host/person-inbox.ts:369`, `:393`;
       `server/host/team-messages.ts:427`).
  - Source: `server/host/person-inbox.ts:226-232`, `:369-422`;
    `server/host/team-messages.ts:114-119`, `:420-430`.

### New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P1281 (one parse gives all addressees).** One more reader of a tag: the
  board decides with `tagsTeammate` whether a person's line in a working
  thread goes to the holder bot (`server/team-mentions.ts:12-14`;
  `server/board/wiring.ts:56-59`). It uses the bot names that are not
  hidden, the same set as the people-only check
  (`server/index.ts:11343`). The inbox of a person's line now also counts
  a tagged department whose listed people cannot see the thread
  (`server/host/team-messages.ts:308-320`). The cites of P1281 moved:
  `server/team-mentions.ts:11-107` → `:16-112`;
  `server/host/team-messages.ts:247-315` → `:271-400`.
- **P351 (is team mode in scope).** The room "Everyone" of a Team Cloud now
  seats only bots that everyone sees, and an older narrowed "Everyone" is
  kept as "<name> (earlier)", never widened
  (`server/default-groups.ts:111-143`). A department's own room opens only
  for its listed people, the owner and the admins
  (`server/department-access.ts:87-91`). Both are access fixes of v0.1.194
  ("Everyone means everyone", "Other departments' groups no longer appear
  in your sidebar").

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of `2bd09a761d..68e42e6e61` (the tag
v0.1.198, 2026-12-06), backend only. The research file has the facts in
its section "Changes up to `68e42e6e61` (v0.1.198)". Each line of the
reference here is at `68e42e6e61`. The proposals have the prefix ZD of
worktree `update-link-apps-198`. The main session gives the P-numbers.

- **P1643 (gap, the step of rooms, with P326, P334 and P1281).
  A room thread stores the bot that the person named alone.**
  - Kind: better than the reference. What the person sees follows the
    reference of v0.1.198: in a room thread whose responder is Auto, a
    line with no tag and no quote goes to the bot that the person last
    named alone. A line that names another bot moves the thread. A line
    that names two or more bots, or `@everyone`, gives the thread back to
    Auto. The main thread of a room does not change.
  - **Problem in the reference:** at each line with no tag, the server
    reads the thread again from its newest line back, with the members
    that are routable at that moment and with no picks
    (`server/index.ts:10577`; `server/room-routing-members.ts:34-41`).
    1. A line that named only a bot that is now held, hidden or
       unreachable counts as no name, and the walk goes on to an older
       line. So after "@B …", "@A …" and "stop @A", the next line with no
       tag goes to B. The unit test passes a `named` that sees every
       member, so it does not show this path
       (`server/room-routing-members.test.ts:28`, `:39`). This is inferred
       from the code.
    2. A line where the person picked one of two bots with the same name
       also counts as no name, because the stored line has no pick
       (`server/index.ts:10617-10628`).
    3. In a room thread with no tagged line, each line with no tag reads
       the whole thread in one synchronous step.

    The release problems: "Busy" and races between bots (v0.1.81 "not
    whole-bot busy", v0.1.180 "never waits behind the bot's other
    threads"; v0.1.198 fixes a teammate that took a room thread over), and
    "One slow or stuck part blocks all the others" (v0.1.196 "Bots with
    thousands of conversations no longer freeze the server at each turn.",
    v0.1.197).
  - What:
    1. The room thread has a field `addressed_bot: Option<BotId>`.
    2. The store sets it in the transaction that writes the person's line,
       from the resolved tags of P326: one bot gives that bot, two or more
       bots or `@everyone` give `None`, no bot gives no change.
    3. The round reads the field. When that bot is held or cannot answer,
       the line goes to Auto, never to an older bot.
  - Done when: a test sends "@B", "@A", "stop @A" and a line with no tag,
    and the last line goes to Auto. A test with a picked twin keeps the
    picked bot.
  - Source: `server/room-routing-members.ts:27-42`;
    `server/index.ts:10576-10578`, `:10645`, `:10666`;
    `server/room-routing-members.test.ts:26-40`.

### Notes from v0.1.198 for proposals that exist

- **P334 (who answers a room line).** The rule has a new step for an Auto
  room thread: the bot that the person last named alone is the lead, and
  the decision model does not run (`server/index.ts:10577-10578`,
  `:10645`). P334 follows the reference, so it takes this step.
  P1643 proposes where we keep the bot.
- **P326 (a message keeps its resolved tags).** One more reader reads the
  text of old lines again: the walk of `lastAddressedBot`, with no picks
  (`server/index.ts:10577`). With stored tags, it reads one field.
- **P1281 (one parse gives all addressees).** The walk is a sixth reader
  of a tag. It reads only the routable members, where the route of the
  new line reads all members (`server/index.ts:10577`, `:10645`).
- **P336 (the holds in one transaction).** During a restart hold, the
  intake applies the holds of a line ("stop @A" holds A, "@A" releases A)
  and then `startGroupTurn` refuses the line with 409, so the line is not
  stored (`server/routes/channels.ts:553`, `:572`;
  `server/index.ts:10557`). The hold change and the line in one
  transaction, after every refusal check, close this gap. This is
  inferred from the order of the code. No test covers it.

## New proposals from batch 23 (catch-up to `68e42e6e61`)

The update read the commits of `26a102f16..68e42e6e61` that change a
cited file and that no earlier update read, backend only. The research
file has the facts in its section "Changes up to `68e42e6e61`
(v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`. The main session gives the P-numbers.

- **P1663 (plan, the step of rooms, with P1281 and P1451). One
  follow rule for every answer in a room, from a local or a far member.**
  - Kind: better than the reference. What the person sees follows the
    reference of v0.1.198: when the answer of a member of another place
    names bots of the room, those bots take their turns, up to the hop
    limit. A linked member of a third place takes no turn for it, and the
    room says why.
  - **Problem in the reference:** the far answer has its own follower
    (`server/host/bot-link-rooms.ts:371-388`). Its `spoken` set holds
    only the speaker (`:377`), so it does not apply the repeat rule of
    the local hops (`server/index.ts:10347-10352`). The local hop writes
    a line for each tag of a bot outside the room
    (`server/index.ts:10333-10346`). The follower writes none. So one tag
    gives different turns and lines when a far member writes it. This is inferred from
    the code. No test was read. The release problem: none. This is a
    judgment call.
  - What:
    1. One function takes the answer, its speaker, the hop and the room.
       It returns the next turns and the lines for the names that it
       cannot use.
    2. The local hop and the far answer both call it. The only
       difference is the place check of the far side (the rule of
       `LINK_NOT_PASSED_ON`, `server/bot-link/owner-lineage.ts:23`).
  - Done when: a test runs one answer from a local member and the same
    answer from a far member, and both start the same turns and write
    the same lines.
  - Source: `server/host/bot-link-rooms.ts:202-208`, `:293-302`,
    `:371-388`; `server/index.ts:3845`, `:9477`, `:10333-10352`.

### Notes from batch 23 for proposals that exist

- **P1137 (a tagged teammate's answer shows under its own name).** In
  v0.1.198 the teammate row masks only the secrets of the teammate and
  the bots that share its browser (`server/index.ts:3922`,
  `shared/redact.ts:150-159`). The tagged answer row still masks every
  held value (`server/tagged-answer.ts:19`).
  - **Problem in the reference:** the release note says "Vault masks a
    login only in the text of the bots allowed to use it" (v0.1.198).
    The tagged answer row does not follow it. The host writes only one
    of the two rows for an answer (`server/index.ts:3911-3914`). So the
    same answer text is masked in two ways, by the way it came back. The release problem: none.
    This is a judgment call.
  - Ours: one redaction rule for the answer text of both rows, with the
    one length limit that P1137 already asks for.
  - The lines of P1137 at `68e42e6e61`: the teammate row is
    `server/index.ts:3905-3925`, and the cut to 2,000 characters is
    `:3922`. `taggedTeammates` is `:3912`. `server/tagged-answer.ts`
    did not change.

### Lines at `68e42e6e61` (batch 23)

The section "New proposals from the update to `26a102f16` (v0.1.195)"
cites `server/index.ts` at `26a102f16`. At `68e42e6e61` each of these
lines is one line up. The cites stay correct for `26a102f16`.

| Cite at `26a102f16` | At `68e42e6e61` | Used by |
|---|---|---|
| `server/index.ts:10666`, `:10685`, `:10711`, `:10744` (`noteReach`) | `:10665`, `:10684`, `:10710`, `:10743` | P1451 |
| `server/index.ts:10735-10744` | `:10734-10743` | P1451 |
| `server/index.ts:10590-10603`, `:10605` | `:10589-10602`, `:10604` | P1451 |
| `server/index.ts:11343` (the names that are not hidden) | `:11342` | P1281 note |
| `server/store.ts:760-765` (`emit`) | `:760-767` (the same code) | P1451 |

These files of that section did not change: `server/host/team-messages.ts`,
`server/host/person-inbox.ts`, `server/team-mentions.ts`,
`server/board/wiring.ts`, `server/default-groups.ts` and
`server/department-access.ts`. `packages/phone-protocol/src/wire.ts`
changed only near line 303, so `:588` holds.

## Notes from batch 24 (at `741b0e8684`, after v0.1.198)

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`.

- **P326 (a message keeps its resolved tags) and P330 (picks in the
  queue).** `3f823c0fb7` gives the one-to-one queue item a field
  `pointedRefs`, kept in the durable follow-up row, and the drain writes
  it on each transcript row as `pointed` (`server/steer-queue.ts:41-42`,
  `:153`, `:248`; `server/message-db.ts:221`). The picks still do not go
  on the row. The drain joins the picks of the group and gives them to
  the turn only (`server/steer-queue.ts:258`, `:269`). So the reference
  now keeps the chips of a page or a file comment with each queued line,
  but not the bot that a tag meant. This supports P326: the row can keep
  its resolved tags in the same way.
- **The lines of P1137 and P1663** moved one line up:
  `server/index.ts:3905-3925` → `:3904-3924`, `:3911-3914` →
  `:3910-3913`, `:3912` → `:3911`, `:3922` → `:3921`, `:3845` → `:3844`.
  The cites of P1663 at `server/index.ts:9477` and `:10333-10352` did not
  move. P336: `noteHeldSkip` is `server/index.ts:4220`.
- **P1282:** the people-only check of a shared chat is
  `server/routes/bot-messages.ts:371-383` (it was `:345-357` at
  `68e42e6e61`). Its rules did not change.

## Notes from batch 25 (at `551b3a887f`, v0.1.199 and after)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`.

- **P334 (who answers a room line).** The time limit of the decision
  model of an Auto room is no longer fixed at 1,500 ms (`d7ece5d3b3`,
  v0.1.199). It is `decider.timeouts.roomRoutingMs` of `config.json`,
  from 50 to 30,000 ms, else 5,000 ms on Workers AI, else 1,500 ms
  (`server/decider/index.ts:26-28`, `:97-102`;
  `shared/decider-timeouts.ts:1-2`). The round waits for the answer at
  `server/index.ts:10733`. P334 follows the reference, so the limit is a
  setting of the decision model, not of the mention rules. The engines
  worktree raised the proposal about this setting for
  [`decision-model.md`](decision-model.md) (VE-appr1 in its report). No
  new proposal here.
- **The lines of P1137, P1663 and P336** moved one line up:
  `server/index.ts:3904-3924` → `:3903-3923`, `:3910-3913` →
  `:3909-3912`, `:3911` → `:3910`, `:3921` → `:3920`, `:3844` →
  `:3843`, `:9477` → `:9476`, `:10333-10352` → `:10332-10351`,
  `:4220` → `:4219` (`noteHeldSkip`). P1663: the room text of
  `LINK_NOT_PASSED_ON` moved from `server/bot-link/owner-lineage.ts:83`
  to `:91`. The constant is still `:23`.
- **P1282:** the people-only check of a shared chat is still
  `server/routes/bot-messages.ts:371-383`. The file did not change.

## New proposals from the update to `3597bf62b6`

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The main session gives the P-numbers.

- **P1892 (plan, step 14, with P326 and P329). A tag of a connected app is
  a checked, stored part of the line.**
  - Kind: better than the reference. What the person sees follows the
    reference of v0.1.200: in a bot's own chat, the person can tag a
    connected app with @, at most 5 for each line. For that line the bot
    gets a fixed note: use the tools of the tagged app first.
  - **Problem in the reference:** the server checks only the shape of a
    slug (`shared/app-mentions.ts:5-10`). It does not check that the bot
    may use the app, and builds the note for any slug
    (`server/system-prompt.ts:284-296`). Only the window filters the
    list. So a send from another client can tell the bot to use an app
    that it does not have. Each call of an app tool is still checked, so
    no access changes (security worktree, batch 26). Also, the slugs are
    not stored on the row or on the queue item: a queued line keeps the
    tag only inside its prompt text (`server/index.ts:7042`, `:7135`;
    `server/steer-queue.ts:136`). This is the same fault as P326: the
    tag is text, and the chip is drawn from the text again. The release
    problem: none. This is a judgment call.
  - What:
    1. The send type of `bot-protocol` has `apps: Vec<AppSlug>`, at most
       5, no repeats.
    2. `bot-core` refuses, with a typed refusal, a slug that the bot may
       not use or that is not connected. One check, at the place of the
       check of P329.
    3. The store keeps the slugs on the person's row and on the queue
       item, in the transaction that writes the row.
    4. The note of the turn is built from the stored slugs and a fixed
       table, never from the person's words.
  - Done when: a test sends a slug that the bot may not use and gets the
    typed refusal; a test queues a tagged line, restarts, and the drained
    turn has the note.
  - Source: `shared/app-mentions.ts:1-10`;
    `server/routes/bot-messages.ts:256-257`, `:439`;
    `server/system-prompt.ts:282-296`; `server/index.ts:7042`, `:7081`,
    `:7684`.

## Notes from batch 26 (at `3597bf62b6`, v0.1.200 and v0.1.201)

- **P1282 (a line that tags only people wakes no bot).** The check of a
  shared chat is now `server/routes/bot-messages.ts:382-394`. It has one
  more exception: a line that attaches a page from the browser always
  starts a turn (`!pageAttached`, `:382`; `72ec5f7865`, v0.1.201). The
  other rules did not change. No test covers that case.
- **P326 and P330 (stored tags, picks in the queue).** The queue item
  still has no picks on the row. The drain writes `pointed` only when the
  list is not empty, joins the picks of the group and gives them to the
  turn (`server/steer-queue.ts:253`, `:263`, `:274`). A pointed line now
  goes first in the queue as the person's own line (`personsOwn` reads
  `!app?.fromApp`, `server/index.ts:7135`; `e6447a8aed`). The new app tag
  is also kept only as text (P1892).
- **P329 (a pick that the sender cannot reach is refused).** The access
  gate still does not read `mentions`, and it does not read the new
  `apps` (`server/host/bot-access-gate.ts:65-87`). `33b48293fd` added only
  the skill batch card to it.
- **P1137, P1663 and P336: the lines moved.** `server/index.ts:3903-3923`
  → `:3914-3934`, `:3909-3912` → `:3920-3923`, `:3910` → `:3921`,
  `:3920` → `:3931`, `:3843` → `:3854`, `:9476` → `:9472`,
  `:10332-10351` → `:10328-10347`, `:4219` → `:4230` (`noteHeldSkip`).
  `server/bot-link/owner-lineage.ts` did not change.
- **P334 (who answers a room line).** No rule changed. The decision model
  waits at `server/index.ts:10729`, and `server/decider/` did not change.
  A room hand-off now waits for a busy member only when `roomTurnBlocked`
  says so (`server/index.ts:3868`; `116c494a4b`), the same gate as a room
  turn (P1138).
