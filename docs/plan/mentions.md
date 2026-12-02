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
