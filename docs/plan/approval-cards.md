# Plan: Approval cards

The proposals from the research file
[`../research/features/approval-cards.md`](../research/features/approval-cards.md)
(batch 5, reference commit `ad27f0716`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 6, 7, 10, 11 to 15, 16.
- **State:** all open.
- **Updated on 2026-11-30 to reference commit `fa1a92378`** (after v0.1.187,
  tag commit `238f2c67e`). One commit changes how the server reads the name
  of an MCP tool (P972). The commits from `ad27f0716` to `238f2c67e` are not
  read yet. A line number at `fa1a92378` says so. The other line numbers
  are at `ad27f0716`.
- **Updated on 2026-12-02 to reference commit `54a74441f`** (the tag
  v0.1.190). The section "Update to `54a74441f` (v0.1.190)" has the new
  proposals. The lines of `server/index.ts` and `src/state/store.tsx` in
  this file are now at `54a74441f`. `fa1a92378` is now in the tag
  v0.1.190 too.
- **Updated on 2026-12-03 to reference commit `eb9059671`** (the tag
  v0.1.193). The section "New proposals from the update to `eb9059671`
  (v0.1.193)" has the new proposal P1306. The range `54a74441f..b73c43d5e`
  is not read yet.
- Updated on 2026-12-05 to commit `26a102f16`, the tag
  v0.1.195. Only what the range `eb9059671..26a102f16` changes was updated.
  The section "New proposals from the update to `26a102f16` (v0.1.195)" has
  P1505.
- **The main finding:** the engine owns the wait, not the server. The open
  request lives in the memory of the driver, and the first answer deletes it
  (`server/drivers/claude.ts:499-500`, `:571-577`). A restart does not close
  an engine permission card (`server/index.ts:9429-9433`). The outbound rule
  reads only the tool name, so a saved shell command that sends runs with no
  question (`server/auto-approve.ts:114-115`).

## Proposals

- **P139 (step 10, `bot-desktop`). "Sending" on a card.** When the person
  clicks a button on a card, the buttons are disabled until the answer is
  accepted or refused.
  - Why: the answer action of the reference does not change the card in the
    store, and the buttons have no busy state. A double click sends two
    answers, and only the server refuses the second.
  - Source: `src/state/store.tsx:1087-1088`,
    `src/components/PendingApproval.tsx:337-363`.
- **P140 (decision). "Sends" is a flag on each tool.** Each of our own tools
  states "sends: yes or no". A request that sends gets "Allow once" and
  "Deny" only, never "Always allow" or "Allow for this session".
  - Why: our tools come from our own MCP server (step 12), so each tool can
    state the flag. The release note of v0.1.176 says a saved approval is
    "never remembered for anything that sends, posts or moves money". The
    reference decides "sends" from the tool name only, and keeps the rule
    for MCP grants only.
  - Open risk: a flag on a tool cannot mark a shell command. `Bash` is never
    "sends", so a saved command that sends runs with no question at each
    level. Only the safety floor and the hold for a command line that cannot
    be read still apply. The author decides if saved commands stay at all.
  - Source: `packages/phone-protocol/src/outbound.ts:14-43`,
    `shared/outbound.test.ts:56-60`, `:77`, `server/drivers/claude.ts:1245`,
    `server/request-card.ts:29`, `src/components/PendingApproval.tsx:315`,
    `server/auto-approve.ts:114-115`, `server/index.ts:6490-6492`,
    `server/safety-floor-gate.ts:98-100`.
- **P141 (step 10 or 16). A grant is saved only after the answer is
  accepted.** "Always allow" and "Always allow this command" write the grant
  in the same transaction as the accepted answer.
  - Why: one order for both kinds, so no grant stays for a card that was then
    denied or closed. The window of the reference saves an MCP grant before
    it sends the answer. The server saves a command rule only after the
    engine answers `allowed-once`.
  - Source: `src/state/store.tsx:2413-2425`, `server/index.ts:4776-4785`,
    `server/routes/bot-settings.ts:225-236`.
- **P142 (steps 11 to 15). A change that a bot makes to itself writes one
  receipt with its Undo data.** The change, its receipt and its Undo data go
  in one transaction. Each kind of change keeps a revision, and Undo refuses
  when the revision is different.
  - Why: `AGENTS.md` says "Every state change in the runtime writes the row
    and its event in one transaction". In the reference, the receipt patch
    swallows errors, and then Undo is lost. Team setup Undo deletes bots one
    by one with no rollback. Model Undo compares only the current selection,
    so a value that changed away and back counts as "not changed".
  - Source: `server/direct-apply.ts:1-4`, `server/profile-requests.ts:371-385`,
    `server/routine-requests.ts:1089-1090`, `:1119-1123`,
    `server/team-setup-requests.ts:480-490`, `server/model-requests.ts:258-261`,
    `server/index.ts:9307-9312`.
- **P143 (steps 11 to 15). Undo data never holds a raw secret.** A receipt
  keeps a pointer to a copy in the bot folder, not the text of the file.
  - Why: a stored card must never hold a secret. A skill-delete receipt of
    the reference keeps the full `SKILL.md`, and the card scrub does not mask
    that field.
  - Source: `server/host/skill-switch-host.ts:60`, `:72`,
    `server/skill-request-card.ts:90-110`.
- **P144 (steps 6 and 12). One guard on each route of the secret card.**
  Each route of `request_credential` checks that the person can see the
  thread and may answer the card.
  - Why: the routes `save`, `saved` and `use` of the reference check this.
    The routes `provided`, `resume` and `dismiss` do not, and `resume` and
    `dismiss` are open to a member. D10 keeps a server possible, and the
    guard holds in both cases.
  - Source: `server/routes/secret-cards.ts:60-62`, `:76-78`, `:114-163`,
    `server/request-auth.ts:393`, `server/drivers/agents-catalog.ts:452-475`.

## New facts for proposals that exist

- **P44 (step 10).** Add to "done when": "After a restart, no card is open
  for a request that no engine waits for." The start sweep of the reference
  closes only peer cards, "your computer" cards and computer asks. A later
  click on an engine card gets "Couldn't deliver that answer". Stop writes
  `answered: "unavailable"`, but the wire has a `stopped` flag.
  - Source: `server/index.ts:9429-9433`, `:4803-4819`, `:4886`,
    `packages/phone-protocol/src/wire.ts:665-666`.
- **P45 (step 10).** A second answer gets "already answered", with the
  first answer and who gave it. An unknown id gets "no such request". The
  reference gives both the same HTTP 200 `{ok: true, outcome: "unavailable"}`.
  - Source: `server/respond-replay.e2e.test.ts:117-127`,
    `server/drivers/claude.ts:499-500`, `:571-577`.
- **P25 (steps 6 and 7).** The masking of the live event also covers the
  replay of missed events and the Inspector. The facts are in
  [`chat-ui.md`](chat-ui.md).
- **P128 (gap).** The Inspector route of the reference reads `command`,
  `commandLine` and `reads` from disk, which the live event hides. The
  proposal is in [`chat-ui.md`](chat-ui.md).
  - Source: `server/index.ts:6299`, `server/thread-events.ts:200-208`.
- **P121 (docs).** When step 10 adds the approval page, it describes the
  real rule for routines and shows a real approval card. The docs of the
  reference say that a routine for another bot asks unless the conversation
  has Full access. The code applies each routine change with no card, and a
  test checks this. The screenshot `approval-card.png` shows a question card.
  - Source: `apps/docs/content/docs/features/approvals-and-inspector.mdx:21`,
    `server/routine-requests.ts:1008-1010`, `:1022-1025`,
    `server/routine-requests.test.ts:1973-1988`.
- **P136.** The point "one fail-safe timeout, owned by the core" is merged
  into P136 of [`question-cards.md`](question-cards.md).
- **The changelog row of v0.1.126.** `../research/changelog.md:358` quotes
  "Question and approval cards no longer expire". A search of
  `announcements/releases.json` did not find this text, and commit
  `b82764109` keeps a 15-minute fail-safe for permission cards. A check of
  the row can correct it.

## Update to `fa1a92378` (after v0.1.187)

The research file has the facts in its section "Changes up to `fa1a92378`
(after v0.1.187)". Each line of the reference here is at `fa1a92378`. The
main session gives the P-numbers.

- **P972 (plan, step 10, `bot-protocol` and `bot-core`, the decision
  function). The engine request carries the MCP server and the tool as two
  fields, and each rule reads those fields.** The driver reads
  `mcp__<server>__<tool>` one time, into a typed tool reference. The
  question guard, the web search rule and the "Always allow" key then
  compare the tool field. No rule reads the raw name with its own pattern.
  - **Problem in the reference:** the decision reads the bare name with a
    pattern, and the "Always allow" key reads it with a second parser. Up
    to v0.1.187 the pattern removed nothing when the server name had `_`.
    So a Full turn allowed `mcp__my_agent__ask_user` with no card. Approve
    for me showed a card for a web search that the mode promises to allow
    (`64bdbcdf4`, after the tag, now in v0.1.190; `server/auto-approve.ts:70-74`,
    `:113`, `:117`, `:123`). At `fa1a92378` a server name with `__` still
    hides the tool: `mcp__a__b__ask_user` gives `b__ask_user`, and the
    question guard does not see it. The spoken label of a live approval
    keeps the old pattern (`packages/phone-protocol/src/live-approval.ts:63`).
    The release problem: "The approval model changed" (section 5 of
    `../research/changelog.md`, `:167`, `:186`).
  - Why: better than the reference. One parser gives one answer, so the
    question guard and the grants cannot disagree about which tool a
    request names. Whether an engine allows `__` in a server name is not
    verified. If no engine allows it, the open hole is only a risk, and the
    gain is one parser in place of three.
  - Source: `server/auto-approve.ts:65`, `:68`, `:70-74`, `:113-125`;
    `server/provider-tool-allow.ts:29-34`;
    `packages/phone-protocol/src/live-approval.ts:63`; tests
    `server/auto-approve.test.ts:223-235`.

**New facts for proposals that exist:**

- **P140 (decision).** No change. `packages/phone-protocol/src/outbound.ts`
  and `server/provider-tool-allow.ts` have no diff from `238f2c67e` to
  `fa1a92378`. The outbound check still comes before each saved grant
  (`server/auto-approve.ts:119`).

## Update to `54a74441f` (v0.1.190)

The research file has the facts in its section "Changes up to `54a74441f`
(v0.1.190)". Each line of the reference here is at `54a74441f`. The
commits from `fa1a92378` to `54a74441f` are first in the tag v0.1.190
(v0.1.188 and v0.1.189 have no tag). The commits from `ad27f0716` to
`238f2c67e` are not read yet: they belong to the catch-up batch. The main
session gives the P-numbers.

- **P1187 (step 10, `bot-core`). "Waiting on the person" is a state of
  the thread, not of the bot.** A card in one thread sets that thread to
  "waiting on you". It does not mark the bot as waiting or busy in another
  thread or another room thread. The answer sets that thread back to
  "working".
  - Follows the reference at `54a74441f`: a card in a room sets
    `waiting-on-you` for that room thread only, and only when that room
    thread is busy (`server/index.ts:6561`). `request.resolved` sets
    `working` again for that thread (`:6580`). The outbound hold also sets
    the state for that room thread only (`server/outbound-hold.ts:78`, `:87`).
  - The problem that the reference fixed in v0.1.190 (commits `8c0b3a33d`,
    `97b8a29b3`): in a room, a card or a held send set the state of the
    whole bot, so a card in one room thread made the bot wait in each
    other room thread. The release problem: "'Busy' and races between
    bots" (section 5 of `../research/changelog.md`; v0.1.81 "not
    whole-bot busy", v0.1.180).
  - Done when: a test opens a card in one of two room threads of one bot
    and shows that the other thread stays "working".
- **P1188 (step 10, `bot-engine`, the ACP adapter). The card text of an
  ACP permission request comes from the merged state of the call. The
  decision comes from the request alone.** The adapter keeps the fields
  of each `tool_call` and `tool_call_update` by `toolCallId`, with a
  limit on the number of calls. The summary of the card reads the merged
  fields. The tool name, the MCP name, the command for the allowlist and
  the sandbox flag come only from `session/request_permission`, because
  they drive the decision and the saved grants.
  - Follows the reference at `54a74441f`. The source is the commit text of
    `6e082e4cb` (the record is kept by `toolCallId`, for at most 256
    calls) and of `a52947e7b` (the tool of the card stays from the
    request; only the summary reads the merged record, never for a
    question). The code in
    `server/drivers/acp/core.ts` and `tool-call-details.ts` was not read.
  - The problem that the reference fixed in v0.1.190: Mistral Vibe 3.1.2
    sends only `toolCallId`, and Kimi Code 2.4.1 drops `kind` and
    `rawInput`, so the card showed "tool" with no command. The person
    could not see what the bot asked to do. The release problem: "Sign-in
    to an engine, and engine CLIs that change".
  - Done when: our fake ACP engine has a switch that sends the earlier
    updates and then a permission request with only `toolCallId`, as
    `FAKE_ACP_PERMISSION_PRIOR_UPDATES` does
    (`server/testing/fake-acp-cli.ts:46-47`, `:1900-1902`). The card then
    names the command.
- **P1195 (steps 11 to 15). A card applies only what it showed, or its
  receipt records each value that the apply chose.** Judgment call.
  - **Problem in the reference:** a routine card for the chat's own bot
    applies the computer of the chat when the card is applied, not a value
    of the card (`server/routine-requests.ts:1389-1401`, the check at
    `:1391`; commit `4184d865e`). Whether the card shows the computer is
    not verified. So the person can approve a routine without seeing on
    which computer it runs. No release problem of section 5 names this, so
    the author can keep the reference.
  - Ours: the card shows each value that the apply uses, or the receipt
    of the change records the value that the apply chose.

**New facts for proposals that exist:**

- **P972.** The commit `64bdbcdf4` is now in the tag v0.1.190. At
  `54a74441f` the three parsers still disagree: `bareToolName` stops at the
  first `__` (`server/auto-approve.ts:74`), the spoken label keeps the old
  pattern (`packages/phone-protocol/src/live-approval.ts:63`), and the
  "Always allow" key splits at each `__`
  (`server/provider-tool-allow.ts:29-34`). The case where Full answered a
  question that must reach a person is also a case of "A secret or an
  access right in the wrong place".
- **P25 (steps 6 and 7).** At `54a74441f` the replay buffer of the live
  stream still keeps the raw payload with no mask. `broadcast` is new code
  (`server/index.ts:4673-4691`, commit `087b3a950`), and each entry is
  `{seq, kind, json, clientJson, payload, person, frames}`
  (`:4682-4683`). The release problem stays: "A secret or an access right
  in the wrong place" (v0.1.154).
- **P44 (step 10).** No change at `54a74441f`. The start sweep still closes
  only peer cards, "your computer" cards and computer asks
  (`server/index.ts:9429-9433`).

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the facts in its section "Changes up to `eb9059671`
(v0.1.193)". Each line of the reference here is at `eb9059671`. The range
`54a74441f..b73c43d5e` is not read yet for this feature. The main session
gives the P-numbers. P1298 to P1305 are in
[`custom-mcp-servers.md`](custom-mcp-servers.md), and P1307 and P1308 are in
[`approval-levels.md`](approval-levels.md).

- **P1306 (step 10, `bot-engine` and `bot-core`, with P972, P1188 and
  P1197). The "Always allow" key of a request reads only the fields of the
  request.** When an engine sends a generic request (the ACP tool `other`)
  whose own fields name an MCP tool, the adapter reads that name into the
  typed tool reference of P972. The card can show "Always allow" for it. A
  name that only the merged text of earlier updates gives is card text. It
  gets no key, and no saved grant answers it.
  - **Problem in the reference:** since v0.1.193 the key of a generic ACP
    request comes from the summary `Run mcp_<server>_<tool>`
    (`server/provider-tool-allow.ts:36-68`; `server/index.ts:6441-6447`;
    commit `fae1b3d895`). For an ACP request, the summary comes from the
    merged record of the earlier updates of the call
    (`server/drivers/acp/core.ts:587`, "shown: card text only";
    `:598-599`). In v0.1.190 the reference kept that record for the card
    text only, and took the MCP name "from the request alone"
    (`a52947e7b`). So the new key reads text that the reference itself
    said must not decide (derived, not run). A saved grant then allows the
    request with no card (`server/auto-approve.ts:121`). The release
    problem: "The approval model changed" (section 5 of
    `../research/changelog.md`).
  - A second fact for this problem (derived, not run): the send check and
    the key read the flat name in two different ways. The send check ends
    the server name at the first `_`
    (`packages/phone-protocol/src/outbound.ts:73`). The key takes the whole
    name of a known server (`server/provider-tool-allow.ts:48-52`). For a
    server `web_search`, the summary `Run mcp_web_search_post_message` reads
    as the read verb `SEARCH` (`outbound.ts:47`, `:96`, `:124`). So the
    request gets a key, and `autoVerdict` lets a saved grant allow a send
    with no card (`server/auto-approve.ts:119`, `:121`). This proposal
    closes that case too, because the summary never makes a key. Our send
    check (P140) reads the same typed tool reference as the key.
  - Follows the reference: a generic request that names one MCP tool can be
    remembered. The flat name is accepted only when exactly one known
    server is its prefix (`server/provider-tool-allow.ts:48-50`). A send, a
    computer or a phone tool never gets a key (`:64-65`).

**New facts for proposals that exist:**

- **P972.** The reference now has a fourth reader of an MCP tool name:
  `providerRequestTool` reads the flat form `mcp_<server>_<tool>` and
  resolves it against the known servers (`server/provider-tool-allow.ts:36-53`).
  The three readers of the update to `54a74441f` do not change in the
  range (`server/auto-approve.ts` and
  `packages/phone-protocol/src/live-approval.ts` have no diff).
- **P1188.** The decision now reads the merged summary for a generic ACP
  request (P1306). The rest of P1188 stays.
- **P140.** No change. `packages/phone-protocol/src/outbound.ts` has no
  diff in the range. `providerResolvedToolAllowKey` gives no key for a send
  (`server/provider-tool-allow.ts:64`).

**Corrections of our documents.** The research file corrects its change 4
and section 3.7 (see its section "Changes up to `eb9059671`").

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)", changes 8 to 13. Each line of the reference here
is at `26a102f16`. P1503 and P1504 are in
[`approval-levels.md`](approval-levels.md).

- **P1505 (steps 11 to 15, `bot-core`, `change/`, with P142). A turn that
  the owner did not drive changes nothing that the owner's turns read.** In
  such a turn (a guest's turn, a webhook), each change that the bot asks for
  to itself waits for the owner on a card. This includes a write of its own
  skill. No kind of change is an exception.
  - **Problem in the reference:** since v0.1.194 such a turn writes the
    bot's own learned skill at once, with Undo
    (`ownSkillWriteApplies`, `server/direct-apply.ts:23-27`; the call at
    `server/index.ts:13383`, `:13382` at `68e42e6e61`; commit
    `c9de4d9379`). The header of the same
    file says that nothing in such a turn "may reach the owner's turns",
    and adds the exception (`direct-apply.ts:3-5`). A skill is in the prompt
    index of each conversation of the bot
    (`server/skill-request-card.ts:30`). So words from a guest or a webhook
    can reach each later turn of the owner. Whether a guest turn has the
    right `skillAuthoring` was not verified (`server/index.ts:13374`). The
    release problems: "A secret or an access right in the wrong place"
    (v0.1.113 "Web pages no longer get owner access") and "The approval
    model changed" (v0.1.99, v0.1.115, changes of a bot to itself) of
    section 5 of `../research/changelog.md`.
  - Options:
    - (a) Follow the reference: the bot's own skill writes apply.
    - (b) This proposal: they wait for the owner, as each other change.

## New facts at `26a102f16` for proposals that exist

- **P142.** The forget of team memory removes the entry first and appends
  its card, the only receipt and Undo, second
  (`server/team-memory-requests.ts:107`, `:120`). It puts the entry back
  only when the append throws, and a failed put-back is only logged
  (`:134-143`). A crash between the two loses the receipt (derived, not
  run). This is one more case for one transaction.
- **P1306.** It still holds. The lines moved:
  `server/drivers/acp/core.ts:587` is `:585`, `:598-599` is `:596-597`, and
  `server/index.ts:6441-6447` is `:6434-6440`.
- **P136 (one fail-safe timeout, owned by the core).** The 15-minute timer
  of Claude is now in `server/drivers/claude-asks.ts:46`, `:62`, and the
  ACP timer stays in the ACP core (`server/drivers/acp/core.ts:658`). The
  timer is still in each driver.
- **P140.** No change. "Allow for this session" of Claude still hands the
  rules of the CLI back to the CLI (`claude-asks.ts:121-125`).
- **The SDK coding engine** opens no card (research change 10). P1504 of
  [`approval-levels.md`](approval-levels.md) covers it.

**Corrections of our documents.** The research file corrects section 3.7,
change 4 and change 6 of the earlier sections, and item 24 of section 2.2
(see its section "Changes up to `26a102f16`").

## Update to `68e42e6e61` (v0.1.198)

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference below is at
`68e42e6e61`. This update has no new proposal here. P1620 is in
[`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md).

### New facts for the proposals that exist

- **P25** (the masking of the live event): the fields of a card in a bot
  message are now masked only with the held values of the author bot
  (`server/store.ts:1122`, `server/message-redaction.ts:10-11`). The
  "always allow" of a command is dropped only when that mask changes the
  command or the folder (`:52-55`). So a command with the password of a
  login that the author bot may not use keeps its "always allow" button.
  This is derived from the code.

### Lines that moved

- `server/message-redaction.ts`: `:7-146` is `:8-149`.
- `server/browser-secret-hold.ts` grows from 60 to 75 lines.

## Update of batch 23 (`68e42e6e61`)

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line below is at `68e42e6e61`.
This update has no new proposal here.

### New facts for the proposals that exist

- **P1505.** No change of the rule. The call is at `server/index.ts:13382`.
  A direct write answers 201 "applied" with no card (`:13406-13412`). A
  skill card answer still checks `reviewedSha256` (`:11194-11199`).
- **P1504** (in [`approval-levels.md`](approval-levels.md)). The SDK
  coding engine still opens no card. Since v0.1.196 it may control the
  local computer at Full access
  (`server/drivers/grok-build/driver.ts:170-171`;
  `server/local-routing.ts:16-19`).
- **The outside lineage** that decides which turns need the owner card now
  marks all threads in one save (`server/host/outside-lineage.ts:149-153`;
  commit `5ccd26e9ad`, v0.1.196). The rule does not change.

## Update to `741b0e8684` (after v0.1.198)

The research file has the changes in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`. This update has no new proposal here.

### New facts for the proposals that exist

- **P144.** The reference now does what P144 asks. The routes
  `provided`, `resume` and `dismiss` of a secret card check
  `threadVisible` (404) and `codedSecretAnswerRefusal` (403) before they
  read or write the card (`server/routes/secret-cards.ts:116-122`;
  commit `3da2f0278f`). Tests: `server/routes/secret-cards.test.ts:127-163`.
  P144 now follows the reference.
- **P115** (in [`approval-levels.md`](approval-levels.md)). The Claude
  adapter answers an ask whose signal is already aborted with no card
  (`server/drivers/claude-asks.ts:51`; commit `b31aa2c54f`). The ACP core
  and Codex were not checked for the same case.
- **The routine waits.** A routine run now keeps each open ask, and a
  timeout of any open approval stops the run (`server/routine-waits.ts:39-71`;
  `server/routines.ts:1276-1285`; commit `ee16de6edc`). Our routine plan
  must keep a set of open asks for each run, not one.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the change in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The main session gives the P-number for P1753.

### New facts for the proposals that exist

- **The routine waits** (the batch 24 fact above). The lines moved:
  `server/routines.ts:1276-1285` is now `:1272-1281` (commit
  `379ab3015c`). The rule does not change. A card timeout still stops the
  run (`server/routine-waits.ts:66`).
- **P136 (one fail-safe timeout, owned by the core).** The chat gate now
  gives the source of each answer: "user", "timeout" or "system"
  (`server/drivers/chat-tool-approval.ts:40-67`; commit `9ad7c8677e`).
  The 15-minute timer is still in the driver (`:61`).

### New proposals

- **P1753 (steps 10 and 15, `bot-core`, with P136). Each answer of a
  card carries a typed source, and the runtime reads it the same way for
  each engine.** The source is one of: the person said no, nobody
  answered in time, the turn closed the card. The runtime, not the
  driver, decides what each source does to a routine run.
  - **Problem in the reference:** the rule for a deny is in one driver.
    Since `9ad7c8677e` a person's no on a card of a chat engine completes
    a routine run, partly done, when the reply came first
    (`server/drivers/openai-chat.ts:849`, `:893-894`;
    `server/routines.ts:1292-1294`). Only the chat driver sets
    `refusedAfterReply`. For the other engines, the result depends on how
    the driver ends its turn after a deny. A turn with no error keeps the
    deny in `run.denials` and completes the run (`routines.ts:1290`).
    What Claude, Codex and the ACP engines do after a deny was not
    checked. So the result of one answer can depend on the engine
    (derived, not run). The release problem: "The approval model
    changed" (section 5 of `../research/changelog.md`).
  - Options:
    1. Follow the reference: the rule only for the chat engines.
    2. This proposal: one rule in the runtime for each engine. A no
       beside a sent reply completes the run, partly done. A timeout or a
       closed card fails it.
    3. One rule in the runtime, and a no always fails the run.
  - Importance: low until a check shows what the other drivers do after
    a deny.
  - Done when: a test with a fake driver sends a reply and then a card
    that the person denies, and the run is "partly done". The same test
    with a timeout gives a failed run.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The main session gives the P-numbers for P1793 and
P1795. P1794 is in [`approval-levels.md`](approval-levels.md).

### New facts for the proposals that exist

- **P1505.** The call is now `skillImportApplies` at
  `server/index.ts:13391` (commit `abb4627265`). A bot's own learned skill
  still applies in a turn that the owner did not drive
  (`server/direct-apply.ts:26-28`). A skill that a bot imports from an MCP
  server now waits on a card at each level, Full access included
  (`direct-apply.ts:30-34`). So the reference now has two exceptions in
  opposite directions. Also, fewer turns count as "not driven by the
  owner": on a Cloud of one owner a webhook's conversation is no longer
  confined, and on a Team Cloud only the webhook's own turn is
  (`server/host/outside-lineage.ts:91-92`, commit `fc917b752e`). The
  subtitle line `server/skill-request-card.ts:30` is now `:45`. P1505
  still holds.
- **The outside lineage** (the batch 23 fact above) is wrong at
  `3597bf62b6`. The mark, `settle` and `settleRuns` are gone
  (`outside-lineage.ts:1-6`). See P1794 in
  [`approval-levels.md`](approval-levels.md).
- **The routine waits** and **P1753.** The lines moved (commits
  `36f5e324bc`, `01b5742ee3`): `server/routines.ts:1272-1281` is now
  `:1269-1278`, `:1290` is `:1287`, and `:1292-1294` is `:1289-1291`.
  `packages/phone-protocol/src/runtime-events.ts:215-218` is now
  `:236-239` (commit `3ae5232968`). The rules do not change.
- **"A submitted routine always applies"** (the facts of P1505 and of the
  Undo proposals). A routine change that adds a script, or changes its
  code or its args, now waits on its card below Full
  (`server/routine-requests.ts:985-988`,
  `server/routine-request-script.ts:52-59`, commits `8f23bf6eab`,
  `01b5742ee3`). Our plan for routines must say whether a script, if we
  build one, waits for the person. The answer of such a card now reaches the routine
  service. Each other open routine card still expires with 410
  (`server/index.ts:9139-9147`, `awaitsScriptApproval` at
  `packages/phone-protocol/src/routine-request.ts:142-146`, commit
  `36f5e324bc`).
- **P1795.** The limit of 8 open skill cards now counts a batch card as
  one card, with up to 20 skills on it (`server/index.ts:10992-11008`).
  Full access skips the count (`:10999`), and an import from an MCP
  server opens a card at Full. So at Full such cards have no limit
  (derived, not run).
- **P118 (in [`approval-levels.md`](approval-levels.md)).** The question
  tool of Claude now takes up to four questions on one card
  (`server/drivers/claude-asks.ts:139`, `:151-156`, commit `55e166825a`).
  A turn in which `ask_user` is allowed leaves out Claude's own
  AskUserQuestion (`server/drivers/claude-unusable-tools.ts:86-91`). So
  one question card kind covers one or more questions.

### New proposals

- **P1793 (steps 10 and 15, `bot-core`, the question card, with
  P118). The answer of a card with several questions is keyed by the id
  of each question, and words that match no question go back whole.**
  - **Problem in the reference:** `ask_user` with two or more questions
    splits the answer with `questionAnswersByQuestion`
    (`server/drivers/claude-asks.ts:167-171`). That function reads only
    blocks "Q: …\nA: …" or a JSON form. A message with no block answers
    only a lone question (`packages/phone-protocol/src/ask-question.ts:398-403`).
    So a plain-text answer gives "(no answer)" on each line, and the words
    of the person do not reach the model. Two questions with the same text
    get no answer (`ask-question.ts:367-370`). The window sends the block
    form, and the worktree found no server path that sends plain text, so
    this is derived, not run. The commit is `55e166825a`, in v0.1.200.
    The release problem: "The same work done or
    delivered two times, or lost" (section 5 of
    `../research/changelog.md`). It is a judgment call how often it
    occurs.
  - Reason: an answer of the person is the one input that the turn waits
    for. A parse rule must not drop it in silence. Ids are typed data, and
    question text is not unique.
  - Options:
    1. Follow the reference: the answer is text with blocks, matched by
       question text.
    2. This proposal: the card answer is a typed list of
       `(question_id, answer)`. Text that matches no id goes back to the
       model whole, with a line that says so.
    3. Refuse a card with two questions of the same text, and keep the
       text form.
  - Files of the reference: `server/drivers/claude-asks.ts:141-174`,
    `packages/phone-protocol/src/ask-question.ts:239-256`, `:280-285`,
    `:360-404`, tests `server/drivers/claude-turns.test.ts:701-728`.
  - Done when: a test with a fake driver opens a card with two questions,
    sends a plain-text answer, and the model gets the whole text. A second
    test with two questions of the same text gets both answers by id.
- **P1795 (steps 10 and 15, `bot-core`, `change/`, with P1505). Every
  card of a change that a bot asks for closes by one rule, alone or in a
  batch.** Judgment call.
  - **Problem in the reference:** a single skill card stays open when
    `closeOpenApprovals` runs, but a skill batch card closes and its
    staged skills are rejected (`server/index.ts:4863`, `:4868`,
    `server/host/skill-batch-host.ts:183-206`, commit `33b48293fd`). Only
    one function keeps batch cards: `stopCompanyInstances`, which runs
    when a company connection changes. It keeps them for its direct
    threads and its room speakers (`index.ts:11665`, `:11686`,
    `:11709`). An engine
    reload, the emergency downgrade, a routine interrupt and a held room
    member reject the batch (`:4258`, `:8571`, `:8590`, `:8602`, `:8697`,
    `:11784`, `:11802`). The batch card came in v0.1.200. So the same skills, asked one at a time, survive
    an engine reload, and asked as a batch, they are lost. The release
    problems: "The same work done or delivered two times, or lost" and
    "State lost at a restart or a crash" (section 5 of
    `../research/changelog.md`).
  - Reason: the person sees one kind of card. What closes it must not
    depend on how the bot sent the request.
  - Options:
    1. Follow the reference: a batch card closes on more events than a
       single card.
    2. This proposal: one rule for each change card. It closes only on
       the person's Stop, on its own expiry or when its turn's work is
       gone. A batch keeps one decision for each item, saved in the same
       transaction as the card, as the reference does
       (`server/skill-batch.ts:268-274`).
    3. No batch card. Each change has its own card.
  - Files of the reference: `server/skill-batch.ts` (335 lines),
    `server/host/skill-batch-host.ts` (209 lines),
    `server/host/resumable-cards.ts:4-19`, `server/index.ts:4857-4870`.
  - Done when: a test with a fake driver and an in-memory store opens a
    batch card and a single card, reloads the engine, and both cards are
    still open with their stages kept.
