# Approval cards: the life of a card, Undo, "always allow", the secret card, masking and the inspector

This file is for the feature row "Docs site `features/approvals-and-inspector.mdx`
and `security/`: approval cards, a change that a bot makes to itself applies
with Undo, the record of an approval result, old cards that close, a narrow
"always allow", the `request_credential` secure card, value masking, the
inspector" of [`../reference-features.md`](../reference-features.md). It is
for step 10 of [`../../plan/README.md`](../../plan/README.md).

- **Reference commit:** five commits.
  - Updated on 2026-12-11 to commit `3597bf62b6`, the tag v0.1.201
    (v0.1.200 and v0.1.201), in batch 26. The section "Changes up to
    `3597bf62b6` (v0.1.200 and v0.1.201)" lists the changes, and each line
    number in it is at `3597bf62b6`. The sections "Changes up to
    `741b0e8684`" and "Changes up to `551b3a887f`" keep their own commits.
  - Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. The
    section "Changes up to `68e42e6e61` (v0.1.198)" lists the changes, and
    each line number in it is at `68e42e6e61`. Only the two commits that
    worktree `update-vault-198` owns were read (`6a5d8a1370` and
    `ac9d63cf90`). The range `26a102f16..2bd09a761d` (v0.1.196 and
    v0.1.197) is not read for this file. The cited files that change only
    in that range (for example the drivers and `server/request-auth.ts`)
    are not mapped again.
  - Updated on 2026-12-06 again, in batch 23. The section "Changes up to
    `68e42e6e61` (v0.1.198), batch 23" applies the notes of batches 20,
    21 and 22. Each line number in it is at `68e42e6e61`.
  - Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
    section "Changes up to `26a102f16` (v0.1.195)" lists the changes, and
    each line number in it is at `26a102f16`. Only what the range
    `eb9059671..26a102f16` changes was updated.
  - Updated on 2026-12-03 to commit `eb9059671` (the tag v0.1.193). The
    section "Changes up to `eb9059671` (v0.1.193)" lists the changes, and
    each line number in it is at `eb9059671`. The range
    `54a74441f..b73c43d5e` is not read yet for this file.
  - Updated on 2026-12-02 to commit `54a74441f` (2026-12-01, the tag
    v0.1.190). The section "Changes up to `54a74441f` (v0.1.190)" lists
    the changes, and each line number in it is at `54a74441f`. One reader
    for each commit group read the diffs completely, and `server/index.ts`
    in ranges.
  - `fa1a92378` (2026-11-30, after v0.1.187, with no tag and no release
    when it was read; it is now in the tag v0.1.190):
    the section "Changes up to `fa1a92378` (after v0.1.187)". A line
    number at `fa1a92378` says so. The commits from `ad27f0716` to the tag
    `238f2c67e` are not read yet.
  - `ad27f0716`: all the other parts. Each other line number is at that
    commit. The earlier files of step 10 used `ed8cb7278`, so some of their
    line numbers are different.
- **Method:** eight subagents read eight groups of files. Each subagent read
  its files completely, or in recorded ranges, and listed them (section 2).
  The main session checked 24 key claims against the code (section 2.2).
- **The product name:** the reference project puts its own name at the start
  of some texts that the model reads. This file writes that name as `<app>`
  in such quotes.

### What this file adds to earlier research

The earlier files do not repeat here. This file refers to them.

- [`approval-levels.md`](approval-levels.md) has the five levels, the
  decision "ask or allow" (`autoVerdict`), the answer route (its section
  3.7), the card fields (its 4.3), the decision log (its 3.13), the command
  allowlist in short (its 3.14) and the receipt with Undo in one paragraph
  (its 5.2).
- [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) has the approvals
  inside the tool loop of the chat API driver.
- [`security-model.md`](security-model.md) and
  [`write-only-secrets.md`](write-only-secrets.md) have the Vault, the secret
  card in short and where a key is stored.
- [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
  has the redaction functions and the fact that a streamed `content.delta`
  goes to each window with no mask (its section 3, steps 4 and 5).

This file adds:

- the full life of an engine permission card: how it opens, the 15-minute
  fail-safe, what closes it, a second answer, and parking of a turn on a card.
- the expiry rule at this commit: questions do not expire, and permission
  cards keep a 15-minute fail-safe (section 8.2, problem 4).
- the change line with Undo for all seven kinds of change, with the data
  that Undo needs and each refusal.
- a contradiction: the docs say a routine for another bot asks, and the code
  applies it with no card.
- the three kinds of "remember this" on a card, and what "never remembered
  for anything that sends" really covers.
- the `request_credential` tool and its card from start to end, with each
  route and each refusal.
- new masking gaps: the replay buffer of the live stream, the live path of
  the inspector, the 50 ms merge window of the event log, and a raw
  `SKILL.md` kept in a card.
- the inspector panel, its data, its limits and its route.
- the parts out of our plan, with their files only.

## 1. In short

A bot acts through an **engine** (the CLI or API that runs the model). When
the engine wants to do an action that the approval level does not allow, it
sends a **permission request**. The server of the reference project shows
the request as an **approval card**: a message of kind `options` in the
conversation. The person answers on the card, and the server sends the
answer back to the engine.

Special terms, each explained one time:

- **Approval card:** a stored message with a `card` object. It has a
  `requestId`, a `tool`, the options and its state. The state is a set of
  optional flags: `answered`, `dismissed`, `expired`, `stopped`, `undone`.
- **Composer panel:** the box above the message field. A waiting card has
  its buttons only there. The card in the transcript has no buttons.
- **Change line (receipt):** a change that a bot makes to itself (profile,
  model, skills, team setup, team memory, routines and triggers) applies at
  once, at every level. It leaves a card with `autoApplied: true`. The
  window shows it as one line with **Details** and **Undo**.
- **Undo:** a route that puts the old values back. It refuses with
  "Changed since, so it can't be undone here." when the thing changed after
  the change.
- **Owner card:** the one case where a self-change still waits on a card: a
  turn on a personal Cloud that its owner did not drive (a guest, or a
  webhook). This case is out of our plan.
- **Always allow:** a saved grant for one exact MCP tool of one engine
  instance and one server setup. It never matches a tool that sends.
- **Saved command:** a saved grant for one exact shell command in one
  folder with one engine instance.
- **Allow for this session:** nothing is saved by the server. The engine
  gets its own suggested rules and stops asking until its session ends.
- **Secret card (`request_credential`):** a card where the person types a key
  or a secret. The value never goes into the conversation. The bot gets
  "configured", a one-use reference, or a path to a private file.
- **Held value:** a secret that the server knows by its exact value. The
  server masks it as `••••••`. A window cannot do this, because only the
  server holds the values. Since v0.1.198 the server masks it only in the
  text of the bots that may use it (section "Changes up to `68e42e6e61`").
- **Inspector:** a side panel with three tabs: the run log, the runtime
  events and the raw engine messages of one thread.
- **Vault:** the encrypted store of the reference project for secrets that
  a person saved. A config file holds only a pointer `vault:<id>`.
- **Chief of Staff (Chief):** a bot that may coordinate and set up the other
  bots of a department.
- **Superseded:** a card that a newer card for the same thing replaced. Its
  buttons no longer work.
- **Replay buffer:** the server keeps recent live frames in memory, and
  sends them again to a window that reconnects.
- **HPKE:** a public-key encryption scheme. A phone uses it to seal a secret
  to the key of the server.
- **Parked turn:** a turn that ended with a server card still open. The
  runtime keeps its node in the state `needs_input` until the card is
  answered.

The main findings:

1. **The engine owns the wait, not the server.** The open request lives in
   the memory of the driver. The first answer deletes it. A second answer
   gets `unavailable` (`server/drivers/claude.ts:499-500`, `:571-577`). The
   route then answers HTTP 200 with `outcome: "unavailable"`, the same as
   for an id that never existed (`server/respond-replay.e2e.test.ts:117-127`).
2. **Permission cards still expire after 15 minutes**, in the Claude, Codex
   and ACP drivers (`claude.ts:448`, `:511`, `server/drivers/acp/core.ts:673-676`).
   The release text, as `../changelog.md:358` quotes it, says "Question and
   approval cards no longer expire". That is wider than the change. The
   commit says "Tool permission cards keep their fifteen-minute fail-safe"
   (commit `b82764109`), and the code agrees with the commit.
3. **A restart does not close an engine permission card.** The start sweep
   closes peer cards, "your computer" cards and computer asks only
   (`server/index.ts:9461-9465`). A later click gets "Couldn't deliver that
   answer…".
4. **"Never remembered for anything that sends" covers MCP grants only.** A
   shell command is never "outbound", so a saved `curl -X POST …` runs with
   no question (`server/auto-approve.ts:114-115`). The card also offers
   "Allow for this session" for a send (`claude.ts:1245`,
   `server/request-card.ts:29`, `src/components/PendingApproval.tsx:315`).
5. **The docs disagree with the code about routines.** The docs say a
   routine for another bot asks unless the conversation has Full access
   (`apps/docs/content/docs/features/approvals-and-inspector.mdx:21`). The
   code applies each routine change with no card
   (`server/routine-requests.ts:1008-1010`, `:1022-1025`). A test asserts it
   (`server/routine-requests.test.ts:1973-1988`).
6. **Streamed text leaves the server with no mask,** and the in-memory replay
   buffer keeps it (`server/harness/public-reply.ts:1-3`,
   `server/index.ts:6308-6310`). The window masks shapes only. The inspector
   shows the raw live events until it reloads from disk.

## Changes up to `fa1a92378` (after v0.1.187)

This file was read before at `ad27f0716` (2026-11-24), which is older than
the tag `238f2c67e`. The 1,085 commits from `ad27f0716` to `238f2c67e` are
not read yet. One of them, `65780d818`, changes `server/auto-approve.ts`
(the outbound check also reads a `Run mcp_…` summary, see
[`safety-floor.md`](safety-floor.md)). So each citation of
`auto-approve.ts` outside this section is at `ad27f0716`, and its line can
be different now.

From `238f2c67e` to `fa1a92378`, one commit changes this feature. Each line
number in this section is at `fa1a92378`. No tag and no release has it yet.
(Note of 2026-12-02: this commit is now in the tag v0.1.190.)

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The server reads the bare name of an MCP tool past a server name that has `_`. `bareToolName` removes `mcp__<server>__` with a non-greedy pattern, `/^mcp__.+?__/`. Before, the pattern `/^mcp__[^_]+__/` removed nothing when the server name had `_`. Two rules of `autoVerdict` read the bare name: the question guard, which comes before Full, and the web search of Approve for me. So, before, a Full turn answered `mcp__my_agent__ask_user` with no card, and Approve for me showed a card for `mcp__brave_search__web_search`. Now `autoVerdict` gives the first no automatic answer at any level (source `no-grant`). It allows the second in the mode `auto` (source `web-search`) | `64bdbcdf4` (2026-11-28) | after v0.1.187 | `server/auto-approve.ts:65`, `:68`, `:70-74`, `:113`, `:117`, `:123`; tests `server/auto-approve.test.ts:223-235` | 3.1 |

Details:

1. The commit text says: "Real MCP server names do: this repo's own
   fixtures use mcp__claude_ai_Gmail__send_message."
2. The order of `autoVerdict` did not change. The question guard is first
   (`auto-approve.ts:113-115`), then Full (`:117`). The web search rule
   applies only in the mode `auto` (`:123-125`).
3. The question tool of the server itself is on the MCP server `ogb`, with
   the name `ask_user` (`server/permission-proxy.ts:13`, and
   [`question-cards.md`](question-cards.md), section 3.2). Its server name
   has no `_`, so the old pattern already read it. The change matters for a
   question tool or a web search tool of another MCP server.
4. A server name that holds `__` still hides the tool. The pattern stops at
   the first `__`, so `mcp__a__b__ask_user` gives the bare name
   `b__ask_user`, and the question guard does not see it. Node ran both
   patterns on such names. Whether an engine allows `__` in a server name
   is not verified.
5. The phone protocol keeps the old pattern for the spoken label of a live
   approval (`packages/phone-protocol/src/live-approval.ts:63`). The commit
   text says that this is left "for its own change", because it "only
   degrades a spoken label".
6. The "Always allow" key of section 3.7 does not use `bareToolName`. It
   splits the name at each `__` and takes the first part as the server
   (`server/provider-tool-allow.ts:29-34`). So it read a server name with
   `_` correctly before this commit too. The two readings agree: the
   server name ends at the first `__`.

These files that this research cites have no diff from `238f2c67e` to
`fa1a92378`: `server/request-card.ts`,
`server/always-allow.ts`, `server/provider-tool-allow.ts`,
`server/command-allowlist.ts`, `server/direct-apply.ts`,
`server/routes/undo.ts`, `server/host/secret-cards.ts`,
`server/routes/secret-cards.ts`, `server/drivers/claude.ts`,
`server/drivers/acp/core.ts`, `packages/phone-protocol/src/wire.ts`,
`packages/phone-protocol/src/outbound.ts`,
`packages/phone-protocol/src/live-approval.ts`,
`src/components/PendingApproval.tsx` and `src/components/ApprovalCard.tsx`.
`server/index.ts` and the other cited files were not checked.

## Changes up to `54a74441f` (v0.1.190)

This section covers the commits from `fa1a92378` to `54a74441f`
(2026-12-01, the tag v0.1.190). `fa1a92378` and the commits after it are
first in the tag v0.1.190, because v0.1.188 and v0.1.189 have no tag. Each
line number in this section is at `54a74441f`, unless the text names
another commit.

This file was read at `ad27f0716`, which is older than `238f2c67e`. The
commits from `ad27f0716` to `238f2c67e` are not read yet. They belong to
the catch-up batch. The commits from `238f2c67e` to `fa1a92378` are in the
section "Changes up to `fa1a92378` (after v0.1.187)", but that update did
not check the `server/index.ts` hunks of its range.

The changes:

1. **The emergency downgrade stops each room thread of the bot.**
   `stopBotForEmergencyApprovalDowngrade` (`server/index.ts:8599-8633`)
   now calls `groupTurnsForBot` (`:8619`). For each room turn of the bot,
   it revokes the internal capabilities of the thread, cancels the turn,
   interrupts it, and runs `closeOpenApprovals` on that thread
   (`:8620-8629`). Before, `activeGroupTurnForBot` gave the first room turn
   only. `groupTurnsForBot` is new: "Every room thread this bot has a turn
   in." (`:4421-4431`). `activeGroupTurnForBot(botId, threadId?)` now
   gives the turn in that thread, else the first one (`:4432-4433`).
   Commit `8c0b3a33d` made this change. The same commit lets one bot run
   turns in more than one room thread at the same time
   (`roomTurnBlocked`, `:4150-4153`). Without the change, a downgrade would
   leave the other room threads running.
   - Changelog section 5: "'Busy' and races between bots". The downgrade
     now covers each room turn of one bot. No release note names this.
   - It changes section 3.4, the row "Ask on all threads".
2. **"Waiting on you" is set for each room thread.** When a card opens in
   a room, the bot becomes `waiting-on-you` for that room thread only, and
   only when that room thread is busy
   (`store.roomActivities.of(asker.id, event.threadId).busy`,
   `server/index.ts:6561`). `request.resolved` sets `working` again for
   that thread (`:6580`). In a room, the outbound hold "Send on your
   behalf?" also sets the state for that room thread only, when the room
   turn of the bot is in that thread (`server/outbound-hold.ts:78`, `:87`). Before, the room
   branch read and set the state of the whole bot. Commits `8c0b3a33d` and
   `97b8a29b3` made this change.
   - Changelog section 5: it fixes a case of "'Busy' and races between
     bots" (v0.1.81, "not whole-bot busy"). A card in one room thread made
     the bot busy in each other room thread.
   - It changes section 3.1 (step 5.6) and section 3.4 (the outbound
     hold).
3. **The replay buffer of the live stream keeps the raw payload.**
   `broadcast` is new code (`server/index.ts:4673-4691`, commit
   `087b3a950`, the event socket). The buffer is a `ReplayBuffer`
   (`:4657`). Each entry is `{seq, kind, json, clientJson, payload,
   person, frames}` (`:4682-4683`). The fields `frame` and `clientFrame`
   are now `json` and `clientJson`. The entry still keeps the payload with
   no mask. So the row "The replay buffer of the live stream" of section
   3.9 and point 10 of section 8.1 stay true. Only their line numbers
   move.
   - Changelog section 5: "A secret or an access right in the wrong
     place" (v0.1.154, streamed text masked only "once the message is
     saved"). The problem stays.
4. **The summary of an ACP permission card reads the earlier updates of
   the call.** From the commit texts of `6e082e4cb` and `a52947e7b`:
   `session/request_permission` holds only the fields that changed.
   Mistral Vibe 3.1.2 sends only `toolCallId`, and Kimi Code 2.4.1 drops
   `kind` and `rawInput`, so the card showed "tool" with no command. Each
   turn now keeps the earlier `tool_call` and `tool_call_update` fields of
   each call by `toolCallId`, for at most 256 calls. The net result: only
   the summary of the card reads the merged record. The tool of the card
   (`event.tool`, which drives `autoVerdict`, saved MCP grants and the
   decision log) comes from the request. A question keeps its own text,
   and a new `tool_call` with a reused id starts again. "The MCP name,
   command grant, sandbox flag and session key still come from the request
   alone". Since v0.1.193 the MCP name of a generic request with the tool
   `other` comes from the summary (change 6 of the section "Changes up to
   `eb9059671`"). The fake ACP engine tests
   this. `FAKE_ACP_PERMISSION_PRIOR_UPDATES` holds updates that it sends
   once, before its first permission request
   (`server/testing/fake-acp-cli.ts:46-47`, `:587`, `:1900-1902`). The code
   of the driver was not read (section "Not verified" below).
   - Changelog section 5: it fixes a case of "Sign-in to an engine, and
     engine CLIs that change" (two engine CLIs sent thin requests).
   - It changes section 3.1.
5. **A routine that a card makes for the chat's own bot gets the computer
   of the chat.** When the card is applied, the new routine gets the
   computer that the person chose for the chat (`chatComputer`), not an
   automatic choice. A routine for another bot keeps its own setting
   (`server/routine-requests.ts:120`, `:1389-1401`; the check
   `botId === payload.botId` at `:1391`). Commit `4184d865e`. The value
   comes from the chat when the card is applied, not from the card.
   Whether the card shows the computer is not verified.
   - Changelog section 5: none. It is a feature. Undo does not change:
     create still checks only that the routine exists (section 3.6).

These parts do not change in the range: the approval types of
`packages/phone-protocol/src/wire.ts` (each cited line has the same
number), the approval parts of `src/state/store.tsx`, `answerRequest`
(`server/index.ts:4746-4821`), `closeOpenApprovals` (`:4875-4889`), the
restart sweep (`:9426-9434`), the 9 minutes of the outbound hold
(`server/outbound-hold.ts:13`) and `server/auto-approve.ts`. The commits
`88bd43fbc` and `8f0a3e130` change `server/mcp-registry.ts` (OAuth scopes
and the return address of an MCP sign-in) and touch no tool name and no
approval. The commits `5e834000d`, `da551afba`, `63292208c` and
`982dc636c` make no net change to `server/testing/fake-acp-cli.ts`: the
first one reverts the others there.

The sizes of some files that section 2 lists are different at
`54a74441f`: `server/sse-fanout.ts` has 120 lines (69 at `ad27f0716`),
`apps/docs/content/docs/security/analytics.mdx` has 217 (210),
`src/lib/analytics.ts` has 233 (210), `electron/launch-analytics.mjs` has
113 (94) and `server/message-db.ts` has 991 (1,000).

**Lines that moved.** Each line number of this file outside this section
stays at its commit. This list gives the line at `54a74441f` for the
cited lines that moved. The `server/index.ts` lines of this file are at
`ad27f0716`, so most of each move comes from commits before `fa1a92378`.
Each move comes from the diff from `ad27f0716` to `54a74441f`, or, for a
line whose text changed, from its text. The research line is the line of this file.

1. Line 138: `server/index.ts:9461-9465` -> `:9429-9433`.
2. Line 153: `server/index.ts:6308-6310` -> `:6298-6300`.
3. Line 492: the range read of `server/message-db.ts` 545-572 (at `ad27f0716` and at `fa1a92378`) is `:536-563` (`openCardRows` `:544`, `threadsWithCardsSince` `:553`, `successfulCallsMentioning` `:563`), with the same text.
4. Line 663: `server/index.ts:6308-6310` -> `:6298-6300`.
5. Line 672: `server/index.ts:9461-9465` -> `:9429-9433`.
6. Line 674: `server/index.ts:4795-4811` -> `:4803-4819`.
7. Line 693: `server/index.ts:9335-9345` -> `:9303-9313`.
8. Line 737: `server/index.ts:5009` -> `:5017`.
9. Line 738: `server/index.ts:6433-6582` -> `:6424-6573`.
10. Line 741: `server/index.ts:6449-6460` -> `:6440-6451`.
11. Line 744: `server/index.ts:6503-6531` -> `:6494-6522`.
12. Line 745: `server/index.ts:6535-6551` -> `:6526-6542`.
13. Line 747: `server/index.ts:6539-6544` -> `:6530-6535`.
14. Line 749: `server/index.ts:6552` -> `:6543`.
15. Line 750: `server/index.ts:6553` -> `:6544`.
16. Line 751: `server/index.ts:6554-6565` -> `:6545-6556`.
17. Line 753: `server/index.ts:6566-6580` -> `:6557-6571`.
18. Line 758: `server/index.ts:6309` -> `:6299`.
19. Line 783: `server/index.ts:1047-1061` -> `:1051-1065`.
20. Line 788: `server/index.ts:4728-4734` -> `:4738-4744`.
21. Line 789: `server/index.ts:1112-1128` -> `:1116-1132`.
22. Line 793: `server/index.ts:4737-4813` -> `:4747-4821`.
23. Line 794: `server/index.ts:4747-4753` -> `:4757-4763`.
24. Line 797: `server/index.ts:4761` -> `:4771`.
25. Line 800: `server/index.ts:4766-4775` -> `:4776-4785`.
26. Line 802: `server/index.ts:4782-4794` -> `:4790-4802`.
27. Line 806: `server/index.ts:4795-4811` -> `:4803-4819`.
28. Line 809: `server/index.ts:6583-6611` -> `:6574-6591`.
29. Line 814: `server/index.ts:1121-1125` -> `:1125-1129`.
30. Line 827: `server/index.ts:4783` -> `:4791`; `:4802-4806` -> `:4810-4814`.
31. Line 828: `server/index.ts:1123` -> `:1127`.
32. Line 835: `server/index.ts:4837-4838` -> `:4845-4846`; `:4858-4859` -> `:4866-4867`.
33. Line 843: `server/index.ts:9227-9229` -> `:9195-9197`; `:9262-9264` -> `:9230-9232`; `:11193-11201` -> `:11152-11160`.
34. Line 852: `server/index.ts:6603-6604` -> `settleRequestCard`, called at `:6588`.
35. Line 854: `server/index.ts:4867-4881` -> `:4875-4889`; `:2013-2025` -> `:2017-2029`.
36. Line 855: `server/index.ts:2242-2244` -> `:2246-2248`.
37. Line 856: `server/index.ts:3281-3286` -> `:3287-3292`; `:8616-8650` -> `:8599-8632`.
38. Line 857: `server/index.ts:11761` -> `:11714`; `:11784` -> `:11737`; `:11860` -> `:11813`; `:11878` -> `:11831`.
39. Line 858: `server/index.ts:9461-9465` -> `:9429-9433`.
40. Line 872: `server/index.ts:5022` -> `:5030`.
41. Line 881: `server/index.ts:1957-1975` -> `:1962-1980`.
42. Line 888: `server/index.ts:1993-1998` -> `:1998-2002`.
43. Line 890: `server/index.ts:1912-1954` -> `:1917-1959`.
44. Line 894: `server/index.ts:9403-9404` -> `:9371-9372`; `:9419-9421` -> `:9387-9389`.
45. Line 904: `server/index.ts:3037-3039` -> `:3043-3045`.
46. Line 910: `server/index.ts:13236-13249` -> `:13191-13204`.
47. Line 926: `server/index.ts:13259-13264` -> `:13214-13219`.
48. Line 929: `server/index.ts:9296-9346` -> `:9264-9314`.
49. Line 935: `server/index.ts:9300-9302` -> `:9268-9270`.
50. Line 936: `server/index.ts:9321-9327` -> `:9289-9295`.
51. Line 945: `server/index.ts:9339-9345` -> `:9307-9313`.
52. Line 1007: `server/index.ts:4728-4733` -> `:4738-4743`.
53. Line 1014: `server/index.ts:6449-6460` -> `:6440-6451`.
54. Line 1041: `server/index.ts:4766-4775` -> `:4776-4785`.
55. Line 1064: `server/index.ts:6499-6501` -> `:6490-6492`.
56. Line 1072: `server/index.ts:3369` -> `:3375`.
57. Line 1073: `server/index.ts:6465` -> `:6456`.
58. Line 1092: `server/index.ts:14114` -> `:14069`.
59. Line 1142: `server/index.ts:2008-2018` -> `:2012-2022`.
60. Line 1175: `server/index.ts:6309` -> `:6299`.
61. Line 1176: `server/index.ts:4652-4676` -> `:4656-4691`.
62. Line 1234: `server/index.ts:3037-3039` -> `:3043-3045`.
63. Line 1238: `apps/docs/content/docs/security/analytics.mdx:7-179` -> `:7-184` (the last row, `two_places_card`, is at `:184`). Commit `3ed8c1b0c` (before the range, also in v0.1.190) changed this file, and the range removes one line. No line of `analytics.mdx`, `src/lib/analytics.ts` or `electron/launch-analytics.mjs` has "approv", so "No approval-card event" stays true.
64. Line 1247: `server/index.ts:11040-11047` -> `:10999-11006`.
65. Line 1379: `server/index.ts:4723-4726` -> `:4733-4736`.
66. Line 1550: `server/index.ts:4737-4813` -> `:4747-4821`; `:6433-6611` -> `:6424-6591`.
67. Line 1551: `server/index.ts:4867-4881` -> `:4875-4889`; `:9461-9465` -> `:9429-9433`.
68. Line 1552: `server/index.ts:1957-2006` -> `:1962-2010`.
69. Line 1575: `server/index.ts:9461-9465` -> `:9429-9433`.
70. Line 1577: `server/index.ts:4878` -> `:4886`.
71. Line 1604: `server/index.ts:4766-4775` -> `:4776-4785`.
72. Line 1610: `server/index.ts:9340` -> `:9308`.
73. Line 1626: `server/index.ts:4652-4676` -> `:4656-4691`; `:6309` -> `:6299`.
74. Line 1642: `server/index.ts:6309` -> `:6299`.
75. Line 1655: `server/index.ts:4652-4676` -> `:4656-4691`.
76. Line 1659: `server/index.ts:9461-9465` -> `:9429-9433`.
77. Line 1660: `server/index.ts:4723-4726` -> `:4733-4736`.
78. Line 1673: `server/index.ts:14237-14275` -> `:14192-14230`.
79. Line 1689: `server/index.ts:3039` -> `:3045`; `:10993` -> `:10952`.

**Not verified.**

- `server/drivers/acp/core.ts` (net 20 lines in the range),
  `server/drivers/acp/turn-state.ts` and the new
  `server/drivers/acp/tool-call-details.ts`: how the ACP card merges the
  earlier updates (change 4). Sections 3.3 and 3.4 cite `core.ts`. No
  reader read these files.
- These cited files change in the range, and no reader read them:
  `server/drivers/claude.ts` (net 22 lines), `server/drivers/codex.ts`
  (46), `server/store.ts` (80), `src/locales/en.json` (182),
  `server/routes/bot-patch.ts` (41), `server/contracts.ts` (9) and
  `server/routes/bot-messages.ts` (4). Their cited lines can be different
  at `54a74441f`.
- Whether the bot PATCH route still uses `activeGroupTurnForBot` (the
  first room turn) for an approval action. The route gets both functions
  (`server/index.ts:11961`), and the bot delete route gets
  `groupTurnsForBot` (`:11967`). The route files were not read.
- The cited lines of `server/routine-requests.ts` (`:891-892` to
  `:1176`, at `ad27f0716`). The range moves no line before `:1389`. Their
  move from `ad27f0716` to `fa1a92378` was not checked.
- The `already_settled` lines (`server/index.ts:9227-9229`, `:9262-9264`
  at `ad27f0716`). The text repeats, so the lines at `54a74441f`
  (`:9195-9197`, `:9230-9232`) come from a nearby line only.
- `server/index.ts:6603-6604` at `ad27f0716` (the settle of a card at
  `request.resolved`). Before `fa1a92378`, this code moved into
  `settleRequestCard`, which `server/index.ts:6588` calls. Its file was
  not read.
- Two changes in the handler of `request.opened` were found while the
  lines were checked: a repeated ask keeps its live card and makes no
  second card (`server/index.ts:6425`), and work from a linked far side
  gets its own capped level (`linkHeld`, `:6432`). They come from commits
  before `fa1a92378`, which are not read (the catch-up batch).
- `packages/phone-protocol/src/live-approval.ts:63` and
  `server/provider-tool-allow.ts:29-34`: viewed outside the lists of the
  reader. A `git diff --stat` shows no change to them in the range.
- Whether the routine card shows the computer of the chat (change 5).
- These cited files also change in the range, and no reader read them:
  `server/request-auth.ts` (3 lines), `server/runtime/types.ts` (12),
  `server/system-prompt.ts` (10), `server/user-errors.ts` (11),
  `server/index.test.ts` (148), `src/App.tsx` (15),
  `src/components/ChatView.tsx` (30), `src/components/Composer.tsx` (56),
  `src/lib/analytics-allowlist.ts` (2), `announcements/releases.json` (5)
  and `DESIGN.md` (4).
- No test was run.

## Changes up to `eb9059671` (v0.1.193)

The range is `b73c43d5e..eb9059671`. `b73c43d5e` is the tag v0.1.192, and
`eb9059671` is the tag v0.1.193. Each commit below is in the tag v0.1.193.
Each line number in this section is at `eb9059671`. One reader read the
approval hunks of the range and checked each line below at `eb9059671`.
The numbers go on from the list of v0.1.190.

This file was at `54a74441f` before this update. No update read
`54a74441f..b73c43d5e` for this file, and the commits from `ad27f0716` to
`238f2c67e` are also not read yet. Both gaps belong to a catch-up batch.

The changes:

6. **"Always allow" for an MCP tool that a generic ACP request names only
   in its summary** (`fae1b3d895`, train Y2).
   - Some ACP engines send a permission request with the tool `other` and
     the summary `Run mcp_<server>_<tool>`. `effectiveToolName` reads the
     flat name from the summary (`packages/phone-protocol/src/outbound.ts:102`,
     `:105-113`; not changed in the range).
   - `providerRequestTool` (`server/provider-tool-allow.ts:36-53`) first
     reads `mcp__<server>__<tool>`. Else it reads the flat name of the
     summary. It accepts the flat name only when exactly one name of the
     turn's servers or of the built-in bridges (`:7`) is a prefix of it
     (`:48-50`).
   - `providerResolvedToolAllowKey` (`:57-68`) gives the same
     `provider-tool:` key as for the full name. It gives null for a send
     (`isOutboundTool(name, summary)`), a tool that drives a computer or a
     phone, and a server with no config (`:64-65`).
   - The handler uses both (`server/index.ts:6441-6447`). The key goes to
     `savedToolGrant` and so to `autoVerdict` as `toolAllowed`
     (`:6452`). The order of `autoVerdict` does not change
     (`server/auto-approve.ts:113-121`; no diff in the range).
   - Before, such a card had no key. So the card did not offer "Always
     allow", and a saved grant never matched it (from the commit text).
   - Derived, not run: for an ACP request, the summary comes from the
     merged record of the earlier updates of the call
     (`server/drivers/acp/core.ts:587`, the comment "shown: card text
     only"; `:598-599`). So the grant key of a generic request now reads
     text that change 4 kept for the card only. Change 4 says that "the
     MCP name ... still come[s] from the request alone". That is now true
     only for a request that names `mcp__<server>__<tool>` in its tool.
   - Derived, not run: the send check and the key read the flat name in
     two different ways. The send check takes the server name only up to
     the first `_` (`packages/phone-protocol/src/outbound.ts:73`).
     `providerRequestTool` takes the whole name of a known server that
     contains `_` (`server/provider-tool-allow.ts:48-52`). An example is a
     server `web_search` with a tool `post_message`, which the summary
     names as `mcp_web_search_post_message`:
     - The send check reads the server `web` and the action
       `SEARCH_POST_MESSAGE`. `SEARCH` is a read verb
       (`packages/phone-protocol/src/outbound.ts:47`), so the tool reads as
       read-only and not as a send (`:93-96`, `:124`).
     - The full name `mcp__web_search__post_message` reads as a send,
       because `POST` is a send verb (`:20`).
     - So `providerResolvedToolAllowKey` gives a key (`:64` of
       `server/provider-tool-allow.ts`), and `autoVerdict` does not stop it
       at the send guard (`server/auto-approve.ts:119`). A saved grant then
       allows the send with no card (`:121`). `heldAtSafetyFloor`
       (`server/safety-floor-gate.ts:98-100`) reads only a command line, so
       it does not stop this request.
     - The case needs a server name with `_` whose second word is a read
       verb (`GET`, `LIST`, `SEARCH`, `READ` and others). The same parse
       already decided the send guard for a generic request before this
       range. The new part is that a saved grant can now answer it. Whether
       the window offers "Always allow" on such a card is not read (`src/`).
   - Changelog section 5: "The approval model changed". A saved grant now
     covers more requests.
   - It changes section 3.7 ("Always allow, step by step", item 1).
7. **A question card that the person can decline** (`fae1b3d895`, "Fixes
   #5367"). An MCP server can ask for a form (MCP elicitation). Claude Code
   and Codex now show a flat form as a question card. The event
   `request.opened` has `declinable?: boolean`
   (`packages/phone-protocol/src/runtime-events.ts`). The card data has
   `declinable?: true`, and a question has `optional?: boolean`
   (`packages/phone-protocol/src/ask-question.ts`).
   `server/request-card.ts:24` copies `declinable` to the card. The rules
   of the form and the path of the answer are in
   [`approval-levels.md`](approval-levels.md), change 8.
   - Changelog section 5: none directly. Before, each form was declined, so
     a server tool that needed a form failed.

These parts do not change in the range: `server/auto-approve.ts`,
`packages/phone-protocol/src/outbound.ts`, `server/host/question-routing.ts`
and the approval card types of `packages/phone-protocol/src/wire.ts`. In
`wire.ts` the lines from about 538 to 802 keep their numbers. The lines
from 115 to 535 move back by 2, and the lines after 815 move back by 2
(from the hunk heads of the diff).

**Corrections of older lines.** This update changed these lines:

- Change 4: the MCP name of a generic ACP request now comes from the
  summary (change 6).
- Section 3.7, "Always allow, step by step", item 1: the lines are
  `server/index.ts:6441-6447`, and the key can come from the summary
  (change 6).

## Changes up to `26a102f16` (v0.1.195)

The range is `eb9059671..26a102f16`. `eb9059671` is the tag v0.1.193, and
`26a102f16` is the tag v0.1.195. The tag v0.1.194 is between them. Each line
number in this section is at `26a102f16`. One reader read the owned commit
`a0d9d20242` completely, and the approval parts of `963b643762`,
`08555d2757`, `b9f47c2692`, `c9de4d9379` and the three team memory commits
`d8b0e70322`, `0a7198ef65` and `33a5ec71cc`. It read
`server/drivers/claude.ts` and `server/index.ts` in ranges. The numbers go
on from the list of v0.1.193.

Only what this range changes was updated. The gaps of the section before
stay: `54a74441f..b73c43d5e` and `ad27f0716..238f2c67e` are not read for
this file.

The changes:

8. **A Claude card now comes from `canUseTool` of the Claude Agent SDK**
   (`963b643762`, v0.1.195). The proxy `server/permission-proxy.ts` and its
   socket broker are deleted. [`approval-levels.md`](approval-levels.md),
   change 10, has the whole path. For the cards:
   - The SDK calls `claudeCanUseTool` for each tool call that the CLI does
     not allow by itself. Each call opens one card
     (`server/drivers/claude-asks.ts:116-128`). The card id is the tool call
     id of Claude when it is valid and free (`:49-52`).
   - "Allow for this session" still hands the rules that the CLI suggested
     back to the CLI. The server keeps no grant of its own
     (`claude-asks.ts:121-125`; `server/contracts.ts:332`). The server sets
     `always` only when the card had `allowSession`
     (`server/index.ts:4764`). The driver sets `allowSession` on each
     permission card except for a tool of the host computer
     (`server/drivers/claude.ts:982`).
   - The fail-safe of 15 minutes is now in `claude-asks.ts`: the timer is at
     `:46` and `:62`. The model reads "<app>: nobody answered this
     permission request in time. Skip this action and finish what you can
     without it." (`:28-29`). A question has no timer (`:62`).
   - The drain at the end of a turn is `pause` and `close` (`:69-71`,
     `:84-91`). A late ask gets an answer at once, with no card (`:51`).
     At `741b0e8684` an ask whose signal is already aborted does too
     (section "Changes up to `741b0e8684` (after v0.1.198)", item 1).
   - The question tool `ask_user` is still on the server `ogb`, now an SDK
     MCP server in the same process (`claude-asks.ts:25-26`, `:140-161`).
     (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 1.) It is at `:146-176` and takes up to four questions.
   - Other fields of a Claude card: the Bash command, `reads`,
     `requiresExplicitApproval` for a Bash call with
     `dangerouslyDisableSandbox`, and `nativeReview`
     (`claude.ts:979-981`). The scope `local-computer` for a host computer
     tool (`:983-986`).
   - Changelog section 5: "Sign-in to an engine, and engine CLIs that
     change". The card path of Claude changed its transport again.
9. **Which engines still show approval cards** (from changes 8 and 10, and
   `approval-levels.md` change 11). At `26a102f16`:
   - Claude, through `canUseTool`, at each level below Full. At Full the CLI
     runs `bypassPermissions` and asks nothing, but the question tool stays
     (`claude.ts:676-680`, `:814-815`).
   - Codex, through its approval requests (no change in the range).
   - Each ACP engine that sends `session/request_permission`, through the
     ACP core (no change to the request path; `acp/core.ts` lines from 342
     move back by 2).
   - Pi, through its extension, and the chat API drivers, through
     `approvalModeNow` (no change in the range).
   - Cards of the server on each engine: the outbound hold of a send of a
     connected app (`server/index.ts:14217-14222`), the secret card, and the
     cards of changes that wait for the owner.
10. **The SDK coding engine shows no approval card** (`b9f47c2692`,
    v0.1.194). The SDK raises no approval requests
    (`server/drivers/grok-build/driver.ts:62-63`, `:203`; `:170-171` at
    `68e42e6e61`, batch 23). The level only
    sets its reviewer and its sandbox (`approval-levels.md`, change 11). So
    no card of the engine opens, no "Always allow" applies, and the safety
    floor reads no request (derived, not run). Two ACP engines that showed
    cards are removed (`08555d2757`).
    - Changelog section 5: "The approval model changed".
11. **A Cloud turn that its owner did not drive can now write the bot's own
    learned skill** (`c9de4d9379`, v0.1.194).
    - Before: such a turn (a guest's turn, or one that a webhook started)
      ran at Ask, and each change that the bot asked for waited for the
      owner on a card (`server/direct-apply.ts:1-5`, `appliesNow`, `:18-21`).
    - Now `ownSkillWriteApplies` gives `level` for a create, an update or a
      patch of the bot's own learned skill, also when `appliesNow` gives
      null. Only an import keeps the rule of the conversation
      (`direct-apply.ts:23-27`; the call at `server/index.ts:13383`). The
      write applies with its Undo note.
      (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 3.) The call is now `skillImportApplies` at `index.ts:13391`.
    - The header still says that nothing in such a turn "may reach the
      owner's turns", and now adds "all but the bot's own learned-skill
      writes" (`direct-apply.ts:3-5`). A skill is in the prompt index of
      each conversation of the bot (the subtitle "Adds one line to the prompt
      index", `server/skill-request-card.ts:30`).
    - Whether a guest turn has the right `skillAuthoring` was not verified.
      The route refuses a turn without it (`server/index.ts:13374`).
    - Changelog section 5: "The approval model changed" (changes of a bot to
      itself, v0.1.99 and v0.1.115) and "A secret or an access right in the
      wrong place" (v0.1.113).
12. **A bot can forget an entry of team memory, with a new card kind**
    (`d8b0e70322`, `0a7198ef65`, `33a5ec71cc`, v0.1.194).
    - The card data `teamMemoryRequest` has a new field `forget?: true`
      (`packages/phone-protocol/src/wire.ts:642`).
    - `forget` (`server/team-memory-requests.ts:99-147`): with a direct
      level, it removes the entry first (`:107`). Then it appends the card,
      which is the only receipt and the only Undo (`:120`). If the append
      throws, it puts the entry back. A failed put-back is only logged, with
      the id of the entry (`:134-143`). Then it writes the decision row
      (`:144-145`).
    - Without a direct level, the card waits. Allow removes the entry that
      the card showed, unless it changed since. Else the card closes as
      `unavailable` (`answerForget`, `:44-61`).
    - Undo of a forget calls `undoRemove` (`:177`).
    - Derived, not run: a crash between the removal (`:107`) and the card
      (`:120`) leaves the entry removed with no receipt and no Undo. The
      put-back runs only when the append throws.
    - Changelog section 5: "State lost at a restart or a crash". This is the
      problem of P142.
13. **The copy of the rename card is in one place** (`a0d9d20242`, owned).
    - `skillCardCopy` now takes `from` and makes the title "Rename skill
      <from> to <name>?" and the subtitle "Assignments, sharing and its files
      move with it." (`server/skill-request-card.ts:11-33`, `:25-30`).
    - `appendSkillRequestCard` calls it for each action
      (`server/index.ts:11077`). The behaviour does not change.
    - `scrubbedSkillRequest` is now at `server/skill-request-card.ts:100-120`.
      It still keeps `previous` as it is (`:111-119`). So item 24 of section
      2.2 still holds.

These parts do not change in the range: `server/auto-approve.ts`,
`server/request-card.ts`, `server/provider-tool-allow.ts`,
`server/outbound-hold.ts` and `packages/phone-protocol/src/outbound.ts`.
In `wire.ts` a new constant at line 41 moves each line after 39 by 2. The
other hunks change lines in place.

**Corrections of older lines.**

- Section 3.7, the table of the three kinds of "remember this", the row
  "Allow for this session": the source is now `claude-asks.ts:121-125`.
  `server/permission-proxy.ts` is deleted.
- Change 4 of the section of v0.1.190: the name `ask_user` is now at
  `claude-asks.ts:26`.
- The fail-safe rows of sections 3.3 and 3.12 for Claude: the timer is now
  `claude-asks.ts:46`, `:62`, and the drain is `:69-71`.
- Change 6 of the section of v0.1.193: `server/drivers/acp/core.ts:587` is
  `:585`, and `server/index.ts:6441-6447` is `:6434-6440`.
- Item 24 of section 2.2: `scrubbedSkillRequest` is at
  `server/skill-request-card.ts:100-120` (change 13).
- Section 3.6 and `direct-apply.ts:1-4`: the rule now has the exception of
  change 11.
- Section 3.8, `request_credential` in `server/drivers/agents-call.ts`
  (found by their text at `26a102f16`): `:601-608` is `:567-574`,
  `:618-620` is `:584-586`, and `:624-625` is `:590-592`.

**The Email move gets no card of its own** (`cb9919184f`, from the reader
of [`connected-apps.md`](connected-apps.md)). The new tool
`EMAIL_MOVE_MESSAGES` is not a read, so the engine asks about it as it asks
about any tool of a person's own server (`server/email/tools.ts:54`). The outbound rule does not count it as a send, because
`MOVE` is not in `SEND_VERBS`
(`packages/phone-protocol/src/outbound.ts:14`, `:116-128`). So:

- At Full access, `autoVerdict` approves it with no ask
  (`server/auto-approve.ts:117`).
- Below Full, a saved "Always allow" for the tool approves it (`:121`).
- The outbound guard does not apply. So a card for it shows no
  "sends something on your behalf" note (`server/auto-approve.ts:143`,
  `:158`).

The release note of v0.1.195 says that a bot moves mail "after asking you,
as they do before sending". The code asks only as it asks about other
tools. `connected-apps.md` proposal P1497 raises this.

## Changes up to `68e42e6e61` (v0.1.198)

This section reads two commits of the range from `2bd09a761d` (the tag
v0.1.197) to `68e42e6e61` (2026-12-06, the tag v0.1.198). Each line number
in this section is at `68e42e6e61`. The lead checked the key lines again
in the code.

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| The fields of a card in a bot message are masked only with the held values of the author bot | `6a5d8a1370` | `server/store.ts:1122`, `:1144`; `server/message-redaction.ts:8-11` | 1 (glossary), the table "Where masking runs" |
| A secret card value is masked only in the text of the bot of the card | `6a5d8a1370` | `server/secret-vault.ts:109`, `:149`, `:272-284` | the secret card |
| The hold of page scripts after a fill in an embedded frame covers the whole tab | `ac9d63cf90` | `server/browser-secret-hold.ts:9-10`, `:37-65`; `server/login-fill.ts:800-812` | the table of the security parts |

1. **The mask of a stored card** (`6a5d8a1370`). The store gives
   `redactBotAuthored` the bot of the message: `from.botId`, else the bot
   of the thread (`server/store.ts:1122`, `:1144`). A room thread has no
   owner bot, so a room message with no `from` masks every value. Each
   card field is cleaned with that bot id
   (`server/message-redaction.ts:10-11`). So a value of a login that the
   author bot may not use stays as written in the summary, the held text
   and the answer of a card (`:48-51`).
2. **"Always allow" for a command** (`6a5d8a1370`). The store drops
   `commandAllowlist` when the clean changes the command or the folder
   (`server/message-redaction.ts:52-55`). The clean now uses the scope of
   the author bot. So a command that has a value of a login that this bot
   may not use keeps its "always allow" button (derived from the code).
   Before, the button was
   dropped. The rule stays: a card never offers to remember a command
   that has a value that this bot may use.
3. **The secret card** (`6a5d8a1370`). The value that a person types on a
   card is held for the mask only for the bot that asked
   (`server/secret-vault.ts:109`, `:149`). `write-only-secrets.md` has the
   details.
4. **The hold after a fill** (`ac9d63cf90`). The 60 s hold of page scripts
   stays for a fill in the top document. A fill in an embedded frame holds
   the whole tab, and the clear runs after 60 s. When the clear fails, it
   is tried again each 1 s, 30 times at most. Then the hold goes by the URL
   of the fill only (`server/browser-secret-hold.ts:16-18`, `:37-65`).
   `vault-bitwarden.md` has the details.
5. **Claims of this file that change.**
   - The table "Where masking runs", row "A bot message when it is
     stored": `server/store.ts:1136` and `server/message-redaction.ts:7-146`
     are now `server/store.ts:1122` and `server/message-redaction.ts:8-149`,
     with the held values of the author bot only.
   - The table of the security parts, row "Saved logins":
     `server/login-fill.ts` has 969 lines (was 758), and
     `server/browser-secret-hold.ts` has 75 (was 60). The hold of a frame
     fill covers the whole tab (item 4).
6. **Lines that moved** from `26a102f16` to `68e42e6e61`, for the cited
   files that the two commits change:
   - `server/message-redaction.ts`: from line 8, +1. From 9, +3.
   - `shared/redact.ts`: from 141, +11. From 142, +12.
   - `server/secret-vault.ts`: from 12, +2. From 271, +4. From 273, +5.
   - `server/vault-store.ts`: from 14, +1. From 590, +3. From 600, +8.
     From 604, +9. From 676, +23.
   - `server/browser-secret-hold.ts`: from 9, +2. From 14, +5. From 38,
     +14. From 46, +15.
   - `server/index.ts`: from 717, +1. From 868, -1. From 921 to 2671, -2.
     From 7489, -1. From 7502, -2. From 7669, -1.
   - The lines of `server/store.ts`, `server/harness/public-reply.ts`,
     `server/host/secret-cards.ts` and `server/redact.ts` do not move.
     `server/login-fill.ts` grows by 211 lines.
7. **Not verified.** Where the command of an accepted "always allow" comes
   from. The server saves `remembered.candidate` from `pendingCommandRules`
   (`server/index.ts:4757`, `:4772`) into `command-allowlist.json` with
   mode 0600 (`server/index.ts:732`, `server/command-allowlist.ts:144-148`).
   If the button of item 2 can save a command that has the password of a
   login that the bot may not use, that password goes into this file as
   written. The gate on `pendingCommandRules` was not read.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies the notes of batches 20, 21 and 22 for this file.
It does not repeat the vault section above. Each line number in it is at
`68e42e6e61`.

1. **The SDK coding engine still shows no approval card, and controls
   the local computer at Full access only** (commit `b1eed9b1cb`,
   v0.1.196). The driver no longer turns local control off after
   `create` (`server/drivers/grok-build/driver.ts:200-204`). It sets
   `localComputerFullAccessOnly: true` with the same security comment
   (`driver.ts:170-171`, `:194-195` at `741b0e8684`). The host gives the
   computer tools to such an engine only at Full
   (`server/local-routing.ts:16-19`, `:17-20` at `741b0e8684`; section
   "Changes up to `741b0e8684` (after v0.1.198)", item 5). See
   `approval-levels.md`, batch 23, item 2.
2. **The outside lineage marks all threads with one save** (commit
   `5ccd26e9ad`, v0.1.196). `server/host/outside-lineage.ts` has 173
   lines now (161 at `ad27f0716`). At each start, `settle` wraps the marks
   in one `batchSaves` write of the bots (`outside-lineage.ts:149-153`).
   A save that fails keeps the marks in memory, so they still hold. The
   next save of the bots writes them. `settleRuns` marks each thread of
   an outside event and each thread that an outside-driven thread handed
   work to (`:155-166`). So the rule of item 11 of the update to
   `26a102f16` does not change. Only the write count changes.
   (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 5.) The mark, `settle` and `settleRuns` are gone.
3. **The skill card checks what the person saw.** An answer to a skill
   card must send `reviewedSha256`. If it is not the hash of the skill on
   the card, the server answers 409 "reviewedSha256 must match the skill
   shown on the approval card" (`server/index.ts:11194-11199`). If the
   preview or the references changed after the review, it answers 422
   (`:11201-11203`). An own learned-skill write that applies directly
   opens no card, so it has no such check (`:13382`, `:13406-13412`).
   The direct write answers 201 with `state: "applied"`.
4. **A routine card never lends the person's computer.** A routine that
   a chat card makes has no `useLentComputer`
   (`server/routines.ts:578`). A card that changes a routine keeps the
   saved value. The comment says "Security: a chat card never changes it"
   (`routines.ts:619`). The flag is off unless the person saved it on
   (`routines.ts:62`). This is so since commit `280a64720d` (v0.1.194).
5. `server/routine-requests.ts` changes in commit `464a8dcacc`
   (v0.1.198). The reads now use the helpers `routineOf`, `heldRoutineOf`
   and `routineWhereOf`. No line moves, and the cards do not change.
6. **The level of a Claude turn picks the `permissionMode` of the SDK**
   (a note of another group, checked at `68e42e6e61`). Item 9 of the
   update to `26a102f16` names only Full.
   - Full gives `bypassPermissions`, Auto gives `auto`, Edits gives
     `acceptEdits`, and each other level gives `default`. A turn with no
     level uses the `permissionMode` of the config
     (`server/drivers/claude.ts:676-680`).
   - `claudeCanUseTool` makes one card for each tool call that the CLI
     does not allow by itself (`server/drivers/claude-asks.ts:116-117`).
     The lines of item 8 of that update do not move.

**Corrections of older lines.**

- Item 10 of the update to `26a102f16`: `driver.ts:62-63` is the comment
  of the policy, at `:62-66`. `driver.ts:203` is gone. The security
  comment is at `driver.ts:170-171`.
- Section 7, the row of `drivers/grok-build/driver.ts`: `:203-204` is
  now `:170-171`.
- Item 11 and section 8.1 item 14: the call `server/index.ts:13383` is now
  `:13382`. `direct-apply.ts:1-5`, `:18-21` and `:23-27` do not move.
- Section 3.11, the row "Owner approval on a Cloud":
  `outside-lineage.ts:66-128` is at `ad27f0716` and is not mapped again.
  `server/index.ts:3037-3039` has `ownerMustConfirm` at `:3039`.

## Changes up to `741b0e8684` (after v0.1.198)

This section lists the changes of the range `68e42e6e61..741b0e8684` for
this file. The range has no tag. Each line number in this section is at
`741b0e8684`. The worktree read two commits completely: `b31aa2c54f`, and
the server part of `93a473ee5d`. A `git log --no-merges --full-history` of
the range over the cited paths gave the other commits.

1. **An ask that the SDK cancelled before it arrives opens no card**
   (commit `b31aa2c54f`, #8916).
   - Before: `ask` checked only `closed` and `isActive`. An ask with a
     signal that was already aborted opened a card. The abort listener was
     added after the abort, so it never ran
     (`server/drivers/claude-asks.ts:64`). A permission card then waited
     for the 15-minute timer. A question card has no timer (`:62`), so it
     stayed open until the drain at the end of the turn.
   - Now: `ask` also checks `signal?.aborted` (`claude-asks.ts:51`). It
     answers at once, with source `system` and no card. A permission gets
     a deny that says that the turn ended. A question gets the answer to
     wrap up (`systemEndedReply`, `:31-35`).
   - `answerNativeQuestions` allows a native question with an empty
     `answers` object when the system answered it (`:101-114`). So the
     model gets no answer that a person did not give.
   - Two new tests: `server/drivers/claude-asks.test.ts:61` (a permission)
     and `:83` (a native question).
   - The callers do not change: the driver makes the asks at
     `server/drivers/claude.ts:960-1003`, gives `canUseTool` at `:1014`
     (`claudeCanUseTool`, `claude-asks.ts:117-127`) and drains with
     `pause()` at `claude.ts:1107` and `:1568`.
   - Changelog section 5: "A turn or a wait that does not end".
   - Only the Claude adapter changed. The ACP core and Codex were not read
     for this (section 9).
2. **The secret routes `provided`, `resume` and `dismiss` check the thread
   and the person** (commit `3da2f0278f`, #8954).
   - The shared branch of the three routes now calls
     `deps.threadVisible(auth, threadId)`. A thread that the session
     cannot see gets 404, the same answer as a card that does not exist.
     Then `codedSecretAnswerRefusal` gives 403 to a person who may not
     answer (`server/routes/secret-cards.ts:116-122`). Both checks run
     before the route reads or writes the card.
   - The order now is: thread and card (404), the person (403), a phone
     save in flight (409, `:123-127`), then the checks of each route:
     `provided` (`:128-141`), `resume` (`:142-157`) and `dismiss`
     (`:158-164`).
   - New tests cover the three routes for a member who is not the person
     of the conversation, and for a conversation that the session cannot
     see (`server/routes/secret-cards.test.ts:127-163`).
   - So each route of a secret card has the same guards now. P144 of the
     plan follows the reference now. Changelog section 5: "A secret or an
     access right in the wrong place".
3. **A routine run keeps all its open asks** (commit `ee16de6edc`,
   #8918).
   - `openAsk` keeps the first open ask in `run.asked` and each later ask
     in `run.asked.pending` (`server/routine-waits.ts:39-49`). A second
     event with the same `requestId` adds nothing (`:48`).
   - `settleAsk` removes only the ask that got an answer. While another
     ask is open, the run stays in its wait, and the next ask becomes the
     current one (`routine-waits.ts:58-71`; `server/routines.ts:1276-1285`).
   - Before: the run kept one ask only. The first answer sent the clock
     back to work while a second card was still open. A timeout of the
     second card did not stop the run.
   - Test: `server/routine-concurrent-asks.test.ts` (157 lines, new).
   - Changelog section 5: "A turn or a wait that does not end". Section
     3.4 of this file says that a routine run that waits fails with
     "Stopped: nobody answered the approval to use …". This is now true
     for each open card of the run, not only the first. (Corrected at
     `551b3a887f`: the lines are now `routines.ts:1272-1281`. See
     "Changes up to `551b3a887f`".)
4. **The skill card has no scan warnings in its subtitle** (commit
   `3541e318b8`, #8511). `skillCardCopy` still takes `warnings`. The
   subtitle now has only the gist, the line about the prompt index and
   the note on reference files (`server/skill-request-card.ts:11-32`). The
   commit gives the warnings to the window in the language of the person.
   The window files were not read. `scrubbedSkillRequest` stays at
   `:100`.
5. **Line moves of the SDK coding engine and the local place.** Commit
   `c432fe4df9` adds the setting `plan_required` and does not change an
   approval. The policy is now at
   `server/drivers/grok-build/driver.ts:72-76`. The security comment and
   `localComputerFullAccessOnly: true` are now at `:194-195`. Commit
   `93a473ee5d` moves `localComputerAllowed` to
   `server/local-routing.ts:17-20` and adds a rule for a sticky place. See
   [`approval-levels.md`](approval-levels.md), the section with the same
   name.
6. **Commits that only move lines of cited files.** No card changes.
   - `server/drivers/claude.ts` (`3cb7826dba`): `:676-680` and `:814` do
     not move.
   - `server/routines.ts` (`f412c1eb48`): `:62`, `:578` and `:619` do not
     move.
   - `server/team-setup-requests.ts` (`900da38195`),
     `server/bot-messages.ts` (`482be8c488`, `81a5674fea`, `3f823c0fb7`),
     `server/request-auth.ts` (`258bb4dfda`), `server/sse-fanout.ts`
     (`9432e777e5`) and `packages/phone-protocol/src/wire.ts`
     (`2d13d4193d`). Their older line numbers in this file were not mapped
     again.

**Corrections of older lines.**

- Section 2.2, item 21; section 3.8, the table and the sentence after
  it; section 6, "No test checks"; section 8.1, item 9; section 9, the
  item on a member of a Team Cloud: these are wrong at `741b0e8684`. The
  three routes check the thread and the person now (item 2).
- The update to `26a102f16`, change 8: "A late ask gets an answer at once,
  with no card (`:51`)" is now also true for an ask whose signal was
  already aborted (item 1).
- The batch 23 section, item 1: `driver.ts:170-171` is now `:194-195`,
  and `server/local-routing.ts:16-19` is now `:17-20`. The update to
  `26a102f16`, item 10: the policy `driver.ts:62-66` is now `:72-76`.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section lists the changes of the range `741b0e8684..551b3a887f` for
this file. The tag v0.1.199 (`e096d48b4c`) is in the range. Each line
number in this section is at `551b3a887f`. One commit changes what a
card answer does: `9ad7c8677e` (#8465). This section uses only its part
for the chat engines (`server/drivers/chat-tool-approval.ts`) and the
routine run that reads it.

1. **A person's "no" on a card of a chat engine can complete a routine
   run, partly done** (commit `9ad7c8677e`).
   - The gate of the chat engines gets `askWithSource`. It gives the
     answer and its source (`server/drivers/chat-tool-approval.ts:40-67`).
     The type `Source` ("user", "timeout", "system") and the callback
     `resolved(ask, allowed, source)` were there before. Only
     `askWithSource` is new. `ask` now calls it and keeps only the yes or
     no (`:76`).
   - The sources:
     - "system": the gate is closed or the signal is already aborted
       (`:42`), a kept "Allow for this session" covers the ask (`:43`),
       the signal aborts while the card waits (`:60`), or the gate closes
       (`:120-122`).
     - "timeout": nobody answered in 15 minutes (`:61`).
     - "user": an answer through `answer` (`:100-111`). A deny gives
       `rejected` (`:103-106`).
   - The chat driver asks only below Full and only when the tool asks
     (`server/drivers/openai-chat.ts:838-842`). A refused call is a "gate
     refusal" when the safety floor blocked it or the source is "user"
     (`:849`). A card that timed out, or that the turn closed, is not a
     gate refusal.
   - The turn error carries `refusedAfterReply` only when each failed call
     was a gate refusal and the reply was sent with the failing call
     (`openai-chat.ts:793`, `:893-894`). A later reply clears it (`:782`).
     The wire field replaces `blockedAfterReply`, which counted only the
     safety floor
     (`packages/phone-protocol/src/runtime-events.ts:215-218`;
     `server/routine-recovery.ts:41-44`, `:143-144`).
   - A routine run completes, partly done, only when four things are true
     (`server/routines.ts:1292-1294`):
     - the turn stopped with `tool_error`.
     - `partial` and `refusedAfterReply` are set.
     - the run has output.
     The failed step stays in the error line of the run. Any other failed
     turn still fails the run.
   - Test: `server/drivers/openai-chat-safety-floor.test.ts`.
   - Scope: only the chat driver sets `refusedAfterReply`. For each
     engine, a card timeout still stops the run with "Stopped: nobody
     answered the approval …" (`server/routine-waits.ts:66`;
     `server/routines.ts:1274-1278`). What a deny does on Claude, Codex or
     an ACP engine was not checked. A turn that completes with no error
     keeps each deny in `run.denials` and completes the run
     (`routines.ts:1290`). So a deny there can complete the run when the
     engine goes on after it (derived, not run).
   - Changelog section 5, "The approval model changed": the person's no
     on a card now counts as a safety-floor block for the result of a
     routine run. Before this commit such a run failed.

2. **Commits that only move lines of cited files.** No card changes.
   - `server/routines.ts` (`379ab3015c`, `9ad7c8677e`): the routine wait
     lines `:1276-1285` (item 3 of "Changes up to `741b0e8684`") are now
     `:1272-1281`.
   - `server/drivers/openai-chat.ts` (`37e62952ef`, `9ad7c8677e`) and
     `packages/phone-protocol/src/runtime-events.ts` (`bfefcb28e6`,
     `9ad7c8677e`). This file had no older line of them to map.

**Corrections of older lines.**

- Section 3.4, the line "Stopped: nobody answered the approval to use
  …": still true for a card timeout. A person's no on a card of a chat
  engine can now complete the run, partly done (item 1).
- "Changes up to `741b0e8684`", item 3: `server/routines.ts:1276-1285` is
  now `:1272-1281` (item 2).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section lists the changes of the range `551b3a887f..3597bf62b6` for
this file. The tags v0.1.200 (`a475ee0999`) and v0.1.201 (`3597bf62b6`)
are in the range. Each line number in this section is at `3597bf62b6`.
The worktree read commit `55e166825a` completely, with its tests. It read
the server parts of `33b48293fd`, `abb4627265`, `fc917b752e`,
`8f23bf6eab`, `01b5742ee3`, `7d819b013f` and `36f5e324bc` for the card
facts. Nobody read `src/`, `electron/` or the locales.

In short: the question tool `ask_user` of Claude takes up to four
questions on one card. Several learned-skill writes can wait on one batch
card, with a decision for each skill. A skill that a bot imports from an
MCP server waits on a card at each level, Full access included. A routine
change that adds a script, or changes its code or its args, waits on its
card below Full. The outside lineage no longer marks a conversation for
good.

1. **`ask_user` takes up to four questions on one card** (commit
   `55e166825a`, #9071, v0.1.200).
   - Before: `ask_user` had one required `question`, and optional
     `choices` and `multiSelect`. It made at most one question, and only
     for `multiSelect` (`multiSelectQuestion`,
     `server/drivers/claude-asks.ts:130-133`, no change).
   - Now `question` is optional. A new field `questions` takes 1 to 4 rows
     in the shape of Claude Code's AskUserQuestion: `question`, `header`,
     `options` (a string or `{label, description}`) and `multiSelect`
     (`claude-asks.ts:151-156`). `MAX_ASK_USER_QUESTIONS` is 4 (`:139`).
     The zod `.max(4)` refuses a fifth row before the handler runs. How
     the SDK tells the model about that refusal was not checked.
   - The flow of one call:
     1. With no open asks (no turn), the tool gives an error and tells the
        model to ask in its reply (`:159-160`). No change.
     2. `askUserQuestions` gives the parsed rows of `questions`, else the
        one multi-select question, else null (`:141-144`). It cuts the
        rows to 4. The shared parser keeps at most 6 questions and 12
        options (`packages/phone-protocol/src/ask-question.ts:13-14`,
        `:122-132`), so the limit of 4 is the limit of the tool only.
     3. The card text is `question`, else the text of the first row. With
        neither, the tool gives the error "ask_user needs question, or
        questions with question text in each." and opens no card
        (`claude-asks.ts:162-163`).
     4. One card opens with `question`, `choices` and the parsed rows
        (`:165`). The driver reads the rows of `ask_user` as a question set
        (`askQuestions`, `server/drivers/claude.ts:274-276`) and puts them
        on the card event (`:970`, `:987-988`). The subtitle is the first
        question and "(+N more questions)"
        (`ask-question.ts:145-149`).
     5. The answer: only an answer with the source "user" is split by
        question (`claude-asks.ts:167`). With one row, the tool gives the
        answer of that row (`:169-170`). With two or more rows, it gives
        one line for each row, "<question>: <answer>", and "(no answer)"
        for a row with no answer (`:171`). An answer of the system ("the
        turn is ending") goes back as it is (`:166`).
     6. A deny gives `isError` (`:173`). No change.
   - The question card still has no timer, and the end of a turn still
     drains it (`:62`, `:69-71`). The lines `:1-128` of `claude-asks.ts`
     do not change.
   - Tests (moved by `181d94661c` into a new file):
     `server/drivers/claude-turns.test.ts:701` (two questions, the answer
     "Which day?: Friday\nWhich rooms?: A, B") and `:717` (the shape of
     AskUserQuestion, headers and descriptions kept).
   - A risk (derived, not run): with two or more rows,
     `questionAnswersByQuestion` reads only blocks "Q: …\nA: …" or the JSON
     form. A message with no block answers only a lone question
     (`ask-question.ts:398-403`). So a plain-text answer to a card with
     two or more rows gives "(no answer)" on each line, and the words of
     the person do not reach the model. Two rows with the same text get no
     answer either (`:367-370`). The window sends the block form
     (`formatQuestionAnswers`, `:239-256`), as the tests do. The worktree
     found no server path that sends plain text to such a card. See
     P1793 in the plan file.
   - The tool list changes too. A bot turn in which `ask_user` is allowed
     leaves out Claude's own AskUserQuestion, unless a deny rule could
     cover `ask_user` (`server/drivers/claude-unusable-tools.ts:86-91`,
     the call at `server/drivers/claude.ts:715`). For the cards this
     means: in such a turn, a question card of Claude comes from
     `ask_user`. The path of AskUserQuestion (`claude-asks.ts:99-114`) does
     not change. The tools reader owns the facts of the tool list.
   - Changelog section 5: "The size of the tool list of one turn" (the
     commit message gives 4.6 KB less on each model call). "The person's
     own engine config reaches the bots": to decide, the server now reads
     the deny lists of the person's own Claude settings, the project
     settings of each folder above the launch folder and the managed
     policy (`claude-unusable-tools.ts:53-84`). It reads them only. It
     passes nothing of them to the bot.

2. **Several learned-skill writes wait on one batch card** (commit
   `33b48293fd`, #8590, v0.1.200).
   - `skill_manage` gets the action `batch`: 2 to 20 skills, each a
     create, an update or an import (`server/skill-batch.ts:61-63`,
     `:69`). A batch cannot go with `all_bots` or teammates (`:57-58`). An
     update of a shared library skill must go alone (`:74`). An update
     whose skill changed since the batch read it is refused with 409
     (`:86-90`). A skill from an MCP server cannot be in a batch
     (`server/skill-request-card.ts:120`).
   - The flow:
     1. The route stages each skill. A failure releases the stages
        already written (`skill-batch.ts:77-108`).
     2. With no direct apply, one card shows all the skills. Its options
        are "Apply" and "Deny", its tool is `stage_skill` and it has the
        new field `skillBatch` (`server/host/skill-batch-host.ts:112-128`,
        the type, `packages/phone-protocol/src/skill-request.ts:74-95`,
        the wire field, `packages/phone-protocol/src/wire.ts:679`).
     3. With a direct apply, each skill applies in turn. When the thread
        stops applying directly, that skill and each skill after it go on
        one card (`skill-batch.ts:124-134`, `:153-184`). So a batch can be
        part applied and part on a card.
     4. The answer carries `skillDecisions` (allow or deny for each staged
        id) and `reviewedSha256ByStage`
        (`server/routes/bot-messages.ts:754-755`, `:810-811`). Each
        approved skill must match its reviewed hash
        (`skill-batch.ts:224-235`). A plain answer ("answer") is refused
        (`skill-batch-host.ts:144`).
     5. Each decision is saved on the card before the first write
        (`skill-batch.ts:268-274`). After a restart, the authorized items
        continue and the person is not asked again (`:239-250`,
        `skill-batch-host.ts:51-69`).
     6. The parked turn gets one summary: "Skill batch <id>: N applied, N
        rejected, N failed, N pending." and one line for each skill
        (`skill-batch.ts:192-207`).
   - The batch card is a "review" card for the window and the phone
     (`packages/phone-protocol/src/live-approval.ts:21`). It is not a
     persistent question card (`ask-question.ts:55`, `:62`). Only someone
     who may edit the bot can answer it
     (`server/host/bot-access-gate.ts:93`, `:99`). Its text is redacted as
     the single skill card is (`server/message-redaction.ts:103`,
     `skill-request-card.ts:168-173`).
   - What closes it:
     - A Stop closes it and releases its pending stages, so the same names
       are free again (`server/index.ts:2026`,
       `skill-batch-host.ts:183-206`).
     - `closeOpenApprovals` closes it and releases its stages too, unless
       the caller sets `keepSkillBatches` (`index.ts:4857`, `:4863`,
       `:4868`). Only one function sets it: `stopCompanyInstances`, which
       runs when a company connection changes (`index.ts:11665`). It keeps
       the batch cards of its direct threads (`:11686`, and `:2249`
       through `:11678`) and of its room speakers (`:11709`). (Corrected:
       an earlier text of this item said "the end of a room speaker".
       `:11709` is the room loop of the same function.) The emergency
       downgrade, an engine reload, a routine interrupt and a held room
       member close it (`:8571`, `:8590`, `:8602`, `:8697`, `:11784`,
       `:11802`, `:4258`). These callers also close it: `index.ts:2258`,
       `server/routes/bot-patch.ts:762` (a bot leaves "This computer"),
       `server/routes/bot-lifecycle.ts:55`,
       `server/routes/bot-messages.ts:961`, `server/routes/channels.ts:787`
       and `server/host/member-own-bot.ts:38`. A single skill card stays
       open in all of these (`:4863`).
   - The limit of open skill cards now counts batch cards. A bot can have
     at most 8 open skill cards in one conversation. A batch card counts
     as one card, and it can hold up to 20 skills
     (`skillProposalPersistence`, `index.ts:10992-11008`, the count at
     `:11002`, the limit at `:11006`, commit `33b48293fd`). Over the limit,
     the bot gets 429 "confirm or cancel an existing learned-skill card
     first".
     - At Full access the route skips the count (`fullAccessForSource`,
       `:10999`). Before this range no skill card opened at Full, because
       a Full level made each skill write apply at once (derived from
       `direct-apply.ts:19-28`). Now an
       import from an MCP server opens a card at Full too (item 3), and the
       route asks for the count with `!direct` (`:13403`). So at Full the
       limit of 8 does not hold for these cards (derived, not run).
   - A parked turn now also waits on a single skill card of a create or an
     update, for this bot only (`server/host/resumable-cards.ts:8-10`).
     When the person answers it, the turn gets "Skill "<name>" was approved
     and applied. Continue the original request without repeating this
     write…" (`skill-batch-host.ts:70-77`). A Stop closes such a card
     (`closedByStop`, `resumable-cards.ts:16-19`).
   - Changelog section 5: "The same work done or delivered two times, or
     lost" (the decisions are saved before the writes) and "State lost at
     a restart or a crash" (a restart continues the batch). "The approval
     model changed": one card can now hold up to 20 decisions.

3. **A skill from an MCP server waits on a card at each level** (commit
   `abb4627265`, #8422, v0.1.201).
   - `skill_manage import` takes the source `mcp:<server>:<skill uri>`
     from a remote MCP server of the bot that declares the Skills
     extension (commit message, and `skill-request-card.ts:118-120`).
   - The new function `skillImportApplies` gives null for such an import,
     so the card always waits, at Full access too
     (`server/direct-apply.ts:30-34`). Each other skill write keeps
     `ownSkillWriteApplies` (`:26-28`). The header says so
     (`direct-apply.ts:5-6`).
   - The route calls `skillImportApplies` at `server/index.ts:13391`. The
     call of `ownSkillWriteApplies` is no longer in `index.ts`.
   - Changelog section 5: "The approval model changed" (a new exception
     to "a change applies at once at every level"). "A secret or an access
     right in the wrong place": the reason in the code is that "the server
     wrote it, and nothing else vouches for it" (`direct-apply.ts:30-31`).

4. **A routine that brings a script waits on its card below Full**
   (commits `8f23bf6eab`, `01b5742ee3` and `7d819b013f`, v0.1.201).
   - A routine can now carry a script that runs on each tick with no AI
     (commit message of `8f23bf6eab`). The trigger tool takes `script`,
     `script_args` and `clear_script`.
   - A submitted change still applies at once, except one case: the
     change adds a script, or changes its code or its args, and the
     conversation is not at Full access
     (`server/routine-requests.ts:985-988`). Then the card waits for
     "Confirm" or "Cancel" (`:977`).
   - The answer of such a card now reaches the routine service again
     (commit `36f5e324bc`). Before, at `551b3a887f`,
     `resolveAndSendRoutine` set each open routine card to `expired` and
     answered 410. Now it gives a card that `awaitsScriptApproval` accepts
     to `routineRequests.resolve` (`server/index.ts:9139-9147`, the branch
     at `:9143`):
     1. `awaitsScriptApproval` is true for a create that has a script, or
        an update that changes the script
        (`packages/phone-protocol/src/routine-request.ts:142-146`).
     2. Each other routine card that nobody answered still expires. The
        route answers 410 "This routine request is from before triggers
        applied on their own. Ask the bot again and it will set it up
        directly." (`index.ts:9144-9145`).
     3. The route checks the person with `cardAnswerRefusal` only. It does
        not use `ownerReview`, which only the team setup and MCP cards use
        (`server/routes/bot-messages.ts:712-714`, `:724-726`).
   - `scriptNeedsApproval` compares a hash of the code and the args
     (`scriptApproval`, `server/routine-request-script.ts:29-33`,
     `:52-59`). `01b5742ee3` added the args: "args can name the command,
     the address or the tool it runs" (`:29-30`). A removal of a script
     applies at once (`:52-53`).
   - The card shows what the script uses and its whole code
     (`routine-request-script.ts:81-96`). Confirming applies the code that
     the card shows (`:1-3`).
   - A change that sends the saved script again with the same code and
     args drops the script, so the pending cards of the routine stay as
     they are. A change with nothing else is refused: "Nothing changed: …"
     (`withoutSavedScript`, `routine-request-script.ts:41-50`, commit
     `7d819b013f`).
   - A script cannot open a card. The run of a script has its own thread
     that nobody reads (`server/routine-script-thread.ts:1-10`). The
     outbound hold refuses a send from that thread with
     `SCRIPT_CANNOT_ASK` (`server/outbound-hold.ts:56-57`, commit
     `36f5e324bc`). The refusal runs only for a send that needs a card
     (`!sendsWithoutAsking(...)`, `:55`). A send that the rule of the bot
     allows with no card is not refused.
   - Changelog section 5: "The approval model changed". The automations
     reader owns the facts of the script runs.

5. **The outside lineage no longer marks a conversation** (commit
   `fc917b752e`, #9223, v0.1.201).
   - Before: `mark` set `outside` on the record of a thread for good, and
     `settle` and `settleRuns` marked the threads at each start, in one
     save. The removed comment said: "a person's line in such a
     conversation runs confined too: its engine reads those words as
     context, whoever typed last."
   - Now `mark`, `carry`, `settle`, `settleRuns`, `outsideDrivenThread`
     and `personLineConfined` are gone. The new header:
     "The conversation keeps no mark: a person's own line there runs at
     their own level, whatever the event left in it"
     (`server/host/outside-lineage.ts:1-6`).
   - For the owner card this means: on a Team Cloud only the turn that an
     outside event starts, and the work that it hands on, is confined
     (`:91`, `:100-103`). On a Cloud that only its owner has used, only
     a routine that a Bot API key wrote is confined (`:92`). So fewer
     turns run at Ask, and fewer changes wait for the owner
     (`appliesDirectly`, `server/index.ts:3047-3049`).
   - The level facts are in
     [`approval-levels.md`](approval-levels.md), the section with the same
     name, item 2.
   - Changelog section 5: "The approval model changed", and "A secret or
     an access right in the wrong place" (the words of a webhook stay in
     the conversation, and the next turn of a person runs at the person's
     level).

6. **Commits that only move lines of cited files.** No card rule changes.
   - `server/routines.ts` (`36f5e324bc`, `01b5742ee3`): the routine wait
     lines `:1272-1281` are now `:1269-1278`. `:1274-1278` is
     `:1271-1275`. `:1290` is `:1287`. `:1292-1294` is `:1289-1291`.
   - `packages/phone-protocol/src/runtime-events.ts` (`3ae5232968`):
     `:215-218` is now `:236-239`.
   - `server/drivers/openai-chat.ts`, `server/drivers/chat-tool-approval.ts`,
     `server/routine-recovery.ts` and `server/routine-waits.ts` have no
     commit in the range.
   - `server/drivers/claude.ts` (`3ae5232968`, `c699f80144`,
     `03a0dc19fc`, `55e166825a`): `:676-680`, `:814-815`, `:960-1003`,
     `:979-986` and `:1014` do not move. `pause` at `:1107` is now
     `:1113`, and at `:1568` it is now `:1567`. `respondToRequest`
     `:1726-1733` is now `:1725-1733`.
   - `server/skill-request-card.ts` (`33b48293fd`, `abb4627265`): the
     subtitle "Adds one line to the prompt index" (`:29` at `551b3a887f`,
     `:30` at `26a102f16`) is now `:45`. `skillCardCopy` starts at `:27`.
     `scrubbedSkillRequest` is at `:147`.
   - `server/index.ts`: the owner check `appliesDirectly` (`:3037` at
     `551b3a887f`) is now `:3048`.
   - `server/command-allowlist.ts` (`3e5879251c`): the refusal of "remember
     this command" moves from `index.ts` into `rememberCommandRefusal`
     (`command-allowlist.ts:155-159`), called at `index.ts:4726`. The text
     does not change.

**Corrections of older lines.** Each correction points to an item above.

- Section "Changes up to `26a102f16`", item 11, and section 8.1, item 14:
  the call of `ownSkillWriteApplies` at `server/index.ts:13383`
  (`:13382` at `68e42e6e61`, `:13435` at `551b3a887f`) is now the call
  of `skillImportApplies` at `:13391`. An import from an MCP server waits
  at each level (item 3). The subtitle line `skill-request-card.ts:30`
  is now `:45` (item 6).
- Section "Changes up to `68e42e6e61` (v0.1.198), batch 23", item 2: wrong
  at `3597bf62b6`. `settle`, `settleRuns` and `batchSaves` are gone, with
  the mark (item 5).
- Section 3.11, the row "Owner approval on a Cloud":
  `outside-lineage.ts:66-128` and `index.ts:3037-3039` are older lines.
  The rule changed (item 5). `appliesDirectly` is at `index.ts:3047-3049`.
- Section 3.4, the row "Stop": `closeOpenApprovals` still skips a single
  skill card, but it closes a skill batch card and releases its stages,
  unless `keepSkillBatches` is set (item 2).
- Section 3.5, item 1: the resumable cards now also include a single
  skill card of a create or an update, and a skill batch card (item 2).
- Section 3.6, "Routines, webhooks and app triggers never wait on a
  card", and section 2.2, check 20: wrong at `3597bf62b6` for a routine
  change that adds a script or changes its code or args below Full
  (item 4).
- Section "Changes up to `26a102f16`", item 8, the cite of `ask_user`
  (`claude-asks.ts:25-26`, `:140-161`): the server is now at `:146-176`,
  and the tool takes up to four questions (item 1).
- Section "Changes up to `551b3a887f`", items 1 and 2: the lines of
  `server/routines.ts` and of `runtime-events.ts` moved (item 6).
- Section 3.12, the row "Open proposal cards in one thread": skill cards
  have their own limit at `index.ts:10992-11008`. It counts a batch card
  as one card (item 2).
- Item 2 of this section: the callers that keep a batch card are both in
  `stopCompanyInstances` (`index.ts:11665`). The text "the end of a room
  speaker" was wrong.

## 2. Files read completely

### 2.1 The files, by group

The reference project is at `ad27f0716`. No file under `enterprise/` was
opened. A "range" entry gives the lines read.

**A. The card on the server** (open, answer, second answer, park, close)

| File | Lines |
|---|---|
| `packages/phone-protocol/src/live-approval.ts` | 145 |
| `server/request-card.ts` | 34 |
| `server/host/resumable-cards.ts` | 52 |
| `server/host/live-approval.ts`, `.test.ts` | 17, 26 |
| `server/guarded-requests.ts`, `.test.ts` | 63, 63 |
| `server/outbound-requests.ts`, `.test.ts` | 90, 70 |
| `server/host/access-requests.ts`, `.test.ts` | 123, 102 |
| `server/host/handoff-requests.ts`, `.test.ts` | 151, 173 |
| `server/host/mcp-requests.ts`, `.test.ts` | 180, 172 |
| `server/parked-cards.e2e.test.ts` | 127 |
| `server/respond-replay.e2e.test.ts` | 129 |
| `server/runtime/questions.ts` | 33 |
| `server/runtime/types.ts` | 402 |
| `server/decision-log.ts` | 275 |
| `server/host/leftover-peer-cards.ts` | 18 |
| `docs/plans/2026-08-18-001-fix-permission-broker-ask-id-collision-plan.md` | 124 |

Ranges: `packages/phone-protocol/src/wire.ts` (1000 lines) 405-440, 520-545,
575-592, 630-715, 740-760, 815-830. `server/index.ts` (15271 lines)
1040-1135, 1895-2060, 2225-2260, 3250-3300, 3312-3358, 4230-4245,
4640-4960, 5000-5030, 6425-6625, 8600-8650, 8730-8752, 9132-9270,
9396-9425, 9455-9475, 11175-11345, 11745-11885.
`server/routes/bot-messages.ts` (874) 1-31, 100-259, 590-874.
`server/drivers/claude.ts` 338-352, 441-593, 1225-1290, 1344-1354,
1960-2000. `server/drivers/codex.ts` 100-108, 664-674, 825-850.
`server/drivers/acp/core.ts` 318-326, 502-511, 600-690.
`packages/phone-protocol/src/runtime-events.ts` 120-190.
`packages/phone-protocol/src/ask-question.ts` 50-75.
`server/message-db.ts` 545-572. `server/waiting-on-person.ts` 46-86.
`server/host/trust-answers.ts` 20-50.

**B. The narrow "always allow"**

| File | Lines |
|---|---|
| `server/always-allow.ts`, `.test.ts` | 90, 114 |
| `src/state/always-allow-save.test.ts` | 99 |
| `server/mcp-grant-spec.ts`, `.test.ts` | 100, 205 |
| `packages/phone-protocol/src/outbound.ts` | 179 |
| `server/command-allowlist.ts`, `.test.ts`, `.e2e.test.ts` | 151, 151, 160 |
| `src/components/PendingApproval.tsx` | 373 |
| `src/components/PendingApproval.command-allowlist.test.ts` | 183 |
| `src/components/CommandAllowlistDialog.tsx`, `.test.ts`, `.escape.test.ts` | 197, 64, 96 |
| `packages/phone-protocol/src/command-allowlist.ts` | 18 |
| `server/provider-tool-allow.ts`, `.test.ts` | 50, 70 |
| `server/auto-approve.ts` | 165 |

Ranges: `src/state/store.tsx` (3277) 85-105, 230-245, 300-400, 680-700,
2200-2235, 2405-2490. `server/routes/bot-settings.ts` (254) 185-254.
`server/routes/bot-patch.ts` (783) 496-504, 605-660, 725-736.
`server/store.ts` (2256) 108-118, 1395-1408, 1700-1745, 2100-2160.
`server/request-auth.ts` (753) 395-420, 525-540.
`server/permission-proxy.ts` (263) 200-245. `shared/outbound.test.ts` 1-85.
`server/index.test.ts` 7860-7880, 9290-9372.

**C1. Self-changes: profile, model, the Undo route**

| File | Lines |
|---|---|
| `server/direct-apply.ts` | 32 |
| `server/routes/undo.ts` | 23 |
| `server/profile-requests.ts`, `.test.ts` | 535, 583 |
| `server/profile-requests-browser-profile.test.ts` | 193 |
| `server/model-requests.ts`, `.test.ts` | 347, 276 |
| `server/profile-revision.ts` | 26 |
| `server/activity.ts` | 361 |
| `server/profile-versions.ts` | 174 |
| `packages/phone-protocol/src/profile-request.ts`, `model-request.ts` | 40, 22 |
| `server/profile-card-lifecycle.e2e.test.ts` | 94 |

Ranges: `server/index.ts` 1040-1075, 3015-3045, 9085-9350, 10993-11050,
12180-12200, 13236-13330. `server/no-omb-cards.e2e.test.ts` 1-114.
`server/cloud-personal.e2e.test.ts` 615-660. `server/index.test.ts`
12005-12080.

**C2. Self-changes: team setup, team memory, skills, routines, triggers**

| File | Lines |
|---|---|
| `server/team-setup-requests.ts`, `.test.ts` | 519, 784 |
| `server/team-memory-requests.ts` | 103 |
| `server/team-memory.ts` | 354 |
| `server/host/skill-switch-host.ts` | 242 |
| `server/skill-switch.ts` | 99 |
| `server/routine-requests.ts` | 1468 (all, in three ranges) |
| `server/webhook-requests.ts`, `.test.ts` | 277, 166 |
| `server/app-trigger-requests.ts` | 240 |
| `server/cloud-routine-level.ts` | 82 |
| `server/routine-unattended-approval.e2e.test.ts` | 79 |
| `docs/verification/skill-approval-lifecycle.md` | 52 |

Ranges: `server/routine-requests.test.ts` (2105) 1-116, 200-305, 1701-1790,
1940-2105, and the name of each test.

**D. The UI of the cards and of the change line**

| File | Lines |
|---|---|
| `src/components/ApprovalCard.tsx` | 598 |
| `src/components/ApprovalCard.test.ts` | 911 |
| `src/components/ApprovalCard.i18n.test.ts` | 284 |
| `src/components/ApprovalCard.cloud-guest.dom.test.ts` | 50 |
| `src/components/ApprovalCard.team-memory.test.ts` | 33 |
| `src/components/ApprovalCard.wait-details.test.ts` | 54 |
| `src/components/thread-approval.tsx` | 60 |
| `src/components/OptionsCardRow.tsx` | 51 |
| `src/lib/approval-summary.ts`, `.test.ts` | 98, 122 |
| `src/lib/approval-request-contract.test.ts` | 155 |
| `src/lib/card-answer.ts`, `.test.ts` | 25, 32 |
| `src/lib/sidebar-attention.ts`, `.test.ts` | 53, 26 |
| `src/components/bot-panel/SoulChanges.tsx` | 39 |
| `src/testing/thread-approvals.tsx` | 31 |
| `src/state/card-answer-recovery.test.ts` | 155 |
| `scripts/testing/approval-ui-smoke.cjs` | 79 |
| `docs/screenshots/approval-card.png` | image |

Ranges: `src/state/store.tsx` 60-140, 676-700, 760-780, 825-860,
1060-1110, 1273-1300, 2094-2140, 2170-2225, 2415-2520.
`src/components/ChatView.tsx` 655-680, 880-910, 1055-1070.
`src/components/Composer.tsx` 150-175, 428-445, 700-760, 900-915.
`DESIGN.md` (421) 50-66, 200-208.

**E. The secret card and masking**

| File | Lines |
|---|---|
| `server/host/secret-cards.ts`, `.test.ts` | 692, 595 |
| `server/routes/secret-cards.ts`, `.test.ts` | 179, 125 |
| `src/components/SecretRequestCard.tsx`, `.test.ts` | 311, 427 |
| `server/secret-requests.e2e.test.ts` | 214 |
| `server/credential-request.test.ts` | 115 |
| `scripts/testing/secret-card-descriptions.test.ts` | 115 |
| `server/message-redaction.ts` | 146 |
| `shared/redact.ts` | 168 |
| `server/redact.ts` | 48 |
| `server/server-text-redaction.test.ts` | 30 |
| `src/state/live-reply.ts` | 370 |
| `server/harness/public-reply.ts` | 17 |
| `server/sse-fanout.ts` | 69 |
| `server/secret-vault.ts` | 294 |
| `server/vault/value-limits.ts` | 8 |
| `packages/phone-protocol/src/phone-secret-envelope.ts` | 19 |

Ranges: `server/harness/live-steps.ts` 1-80. `server/harness/bus.ts`
95-200. `server/index.ts` 1990-2025, 4640-4720, 6278-6340, 14095-14114.
`server/drivers/agents-catalog.ts` 445-500. `server/drivers/agents-call.ts`
595-625, 960-1000. `packages/phone-protocol/src/wire.ts` 715-785.
`packages/phone-protocol/src/credential-request.ts` 150-200, 273-324.
`server/vault-store.ts` 591-657. `server/phone-activity.ts` 205-260.

**F. The inspector**

| File | Lines |
|---|---|
| `shared/inspector.ts` | 21 |
| `src/lib/inspector.ts`, `.test.ts` | 197, 130 |
| `src/lib/inspector-window.ts`, `.test.ts` | 72, 115 |
| `src/components/InspectorPanel.tsx` | 270 |
| `server/thread-events.ts`, `.test.ts` | 274, 251 |
| `server/host/thread-log-sweep.ts`, `.test.ts` | 457, 312 |
| `src/components/ChatMoreMenu.tsx`, `.test.ts` | 289, 252 |
| `src/hooks/use-remembered-side-panel.ts`, `.dom.test.ts` | 62, 164 |
| `src/components/lazy-screens.tsx` | 161 |
| `src/components/live-panels.test.ts` | 345 |
| `src/components/RunLog.tsx` | 63 |
| `src/lib/taskTimeline.ts` | 66 |
| `server/drivers/native.ts` | 118 |
| `server/harness/bus.ts` | 317 |
| `server/thread-log-rotation.ts` | 77 |

Ranges: `src/App.tsx` (553) 110-128, 180-192, 310-325, 455-490.
`server/routes/status.ts` (253) 1-160. `src/state/store.tsx` 522-530,
925-956, 1425-1500, 1820-1826.

**G. The documents and the parts out of our plan**

| File | Lines |
|---|---|
| `apps/docs/content/docs/features/approvals-and-inspector.mdx` | 29 |
| `apps/docs/content/docs/security/index.mdx` | 29 |
| `apps/docs/content/docs/security/permissions-and-secrets.mdx` | 311 |
| `apps/docs/content/docs/security/analytics.mdx` | 210 |
| `docs/approval-levels.md` | 461 |
| `server/auto-approve.ts` | 165 |

Ranges: `.oss-scanner/threat_model.md` (344) 70-275.
`server/host/outside-lineage.ts` (161) 1-15, 60-140. The first lines of
each out-of-scope file in section 3.11.

### 2.2 Checks of the main session

The main session read these lines itself and found that each claim agrees
with the code.

1. `HEAD` is `ad27f0716`.
2. A `content.delta` goes out unchanged. Only `item.completed` text is
   masked (`server/harness/public-reply.ts:1-3`, `:13-16`).
3. The live broadcast removes `command`, `commandLine` and `reads` from
   `request.opened`, with the comment "the bus's persistence redactor does
   not scrub the live event" (`server/index.ts:6308-6310`).
4. The Claude broker has a 15-minute timer for each ask that is not a
   question (`server/drivers/claude.ts:448`, `:511`).
5. `finish` deletes the pending entry first and returns when it is gone
   (`claude.ts:499-500`). `answer` returns false for an unknown id or the
   wrong kind (`:571-577`).
6. The ACP timer of 15 minutes is set with no test of `isQuestion`
   (`server/drivers/acp/core.ts:673-676`). `isQuestion` is in scope in the
   same block (`:601-668`).
7. The start sweep closes three kinds of card only (`server/index.ts:9461-9465`).
8. On `unavailable`, `answerRequest` closes an unanswered card and adds the
   line "Couldn't deliver that answer…" (`server/index.ts:4795-4811`).
9. `providerToolAllowKey` returns null for an outbound tool and for device
   tools (`server/provider-tool-allow.ts:33-43`).
10. `autoVerdict` checks the outbound guard before saved grants
    (`server/auto-approve.ts:107-123`).
11. The window saves the MCP grant before it answers the card
    (`src/state/store.tsx:2436-2448`).
12. `allowSession` is set for each permission except computer tools, and
    the card keeps it when the request is not a sandbox widening and not a
    guest turn (`claude.ts:1245`, `server/request-card.ts:29`).
13. The composer offers "Allow for this session" when there is no
    `allowKey` and `allowSession` is set (`src/components/PendingApproval.tsx:315-317`).
14. The `/always-allow` route needs an open card with the same key and the
    right to answer it (`server/routes/bot-settings.ts:225-236`).
15. `direct-apply.ts` has the owner-card rule, `UNDO_STALE` and
    "Every trigger change applies since Triggers v2" (`server/direct-apply.ts:1-32`).
16. Profile Undo refuses when `profileRevision` differs (`server/profile-requests.ts:394-404`).
17. Model Undo compares only the current selection (`server/model-requests.ts:258-261`).
18. The Undo route writes one `user-undone` row and answers
    `alreadyUndone` on a second Undo (`server/index.ts:9335-9345`).
19. Team setup Undo treats a created bot with more than one task or a
    person line as changed (`server/team-setup-requests.ts:469-475`). A
    deletion has no `before` (`:412`).
20. A submitted routine always applies (`server/routine-requests.ts:1008-1010`,
    `:1022-1025`), and the test of another bot's routine at Ask
    (`server/routine-requests.test.ts:1973-1988`). The docs line is
    `approvals-and-inspector.mdx:21`. (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 4. A change that adds a script waits below Full.)
21. The `provided`, `resume` and `dismiss` routes of a secret card do not
    call `threadVisible` or the answer refusal (`server/routes/secret-cards.ts:114-163`).
    The `saved` and `use` routes do (`:60-62`). `resume` and `dismiss` are
    in the client allow list (`server/request-auth.ts:393`). At
    `741b0e8684` all three routes check both (section "Changes up to
    `741b0e8684` (after v0.1.198)", item 2).
22. The inspector route computes `shown` and does not use it
    (`server/routes/status.ts:52`, `:119-134`).
23. The window masks streamed text by shape only, because the held-value
    scrub does nothing in a client (`src/state/live-reply.ts:181-186`,
    `shared/redact.ts:125-127`).
24. `scrubbedSkillRequest` masks `preview`, `references`, `gist`, `source`
    and `warnings`, and keeps `previous` as it is (`server/skill-request-card.ts:90-110`).
    `previous.preview` is the full `SKILL.md` text (`server/host/skill-switch-host.ts:60`, `:72`,
    from group C2). So a skill-delete receipt keeps the raw file in the
    stored card.

## 3. How it works

### 3.1 An engine asks: from the request to the card

The Claude driver is the example. The ACP and Codex drivers do the same
steps with their own wire.

1. The permission proxy writes `{t:"ask", id, kind, tool, input}` to the
   socket of the broker (`server/drivers/claude.ts:472-498`).
   - A closed broker answers at once with "the turn ended" (`:475-481`).
   - An ask between turns also gets an answer at once (`:482-488`).
   - An id that is already open is denied with "<app>: duplicate ask id —
     skipping this request." (`:489-497`). This is the fix of
     `docs/plans/2026-08-18-001-fix-permission-broker-ask-id-collision-plan.md:17`.
2. The broker starts a timer of 15 minutes for each ask that is not a
   question (`:448`, `:511`), keeps the ask in its `pending` map, and calls
   `onAsk` (`:513-514`).
3. `onAsk` emits `request.opened` with `requestId = ask.id`, the shell
   command, the files read, `requiresExplicitApproval` (a sandbox widening),
   `nativeReview`, `allowSession` and `approvalScope` (`claude.ts:1225-1252`).
4. The bus listener pauses the stall watchdog while the person is asked
   (`server/index.ts:5009`).
5. The central handler (`server/index.ts:6433-6582`) decides. The decision
   itself is in [`approval-levels.md`](approval-levels.md) 3.4 and 3.5. Here
   are only the steps for the card:
   1. It builds the command candidate and the MCP grant key (`:6449-6460`).
   2. If the verdict allows, it sends the allow. It writes a chip and an
      `auto-approved` decision row only after the engine takes the answer
      (`:6503-6531`). No card is made.
   3. Else it appends the card (`:6535-6551`). The title is "Local computer
      approval", "Approval needed" or "Your bot has a question"
      (`:6539-6544`).
   4. It keeps `requestId → message id` in the memory map
      `askMessageByRequest` (`:6552`), and the command candidate in
      `pendingCommandRules` (`:6553`).
   5. It writes a `card-shown` decision row (`:6554-6565`).
   6. It sets the activity of the task to `waiting-on-you`, writes the
      "waiting" chip and sends a notification (`:6566-6580`). In a room,
      at `54a74441f`, the bot becomes `waiting-on-you` for that room
      thread only, and only when that room thread is busy
      (`index.ts:6561`; changed in v0.1.190).
6. The broadcast copy of `request.opened` has no `command`, `commandLine`
   and `reads` (`:6309`). The event log on disk keeps them (section 3.10).
7. The card fields come from `runtimeRequestCardFields`
   (`server/request-card.ts:10-33`):
   - `options`: the choices of the engine, else `["Allow","Deny"]` for a
     permission and `[]` for a question (`:19`).
   - `allowSession` only for a permission that the engine offered for the
     session, that is not a sandbox widening, and not in a guest turn
     (`:28-29`).

### 3.2 The person answers

1. The window shows the buttons only in the composer panel (section 5.1). A
   button dispatches `decideRequest` (`src/components/PendingApproval.tsx:276-287`).
2. The reducer does not change the card (`src/state/store.tsx:1085-1086`).
   The side effect (`:2422-2458`):
   1. It waits for unsaved settings of the bot (`:2117-2136`).
   2. For "Always allow" on an MCP tool, it saves the grant first
      (section 3.5).
   3. It sends `POST /api/threads/:id/respond` with
      `{requestId, behavior, message?, always?, rememberCommand?, reviewedSha256?}`.
      A deny sends `message: "Denied by the user."` (`PendingApproval.tsx:282`).
   4. An error goes to the error banner of the chat (`store.tsx:2453-2457`).
      The card stays open, so the person can try again.
3. The route (`server/routes/bot-messages.ts:674-800`):
   1. A bad `behavior` gives 400 "behavior must be allow, deny, or answer".
   2. `cardAnswerRefusal` gives 403 (`server/index.ts:1047-1061`). A local
      service may only deny. On a shared workspace, only the person who
      started the conversation, the person who sent the request, or an
      admin may answer.
   3. `rememberCommand` needs an owner or admin and an open command
      candidate (`index.ts:4728-4734`).
   4. Inside `answeringCardAs` (`index.ts:1112-1128`), it tries the cards
      that the server owns first: access, trust, skill, routine, team setup,
      MCP, profile, model, quota and computer asks. Then it calls
      `answerRequest`.
4. `answerRequest` (`index.ts:4737-4813`):
   1. It reads the card before it sends the answer (`:4747-4753`).
   2. It calls `respondToRequest(threadId, requestId, {behavior, message, always})`
      on the engine of the running turn. `always` passes only when the card
      offered `allowSession` (`:4761`). A throw becomes `unavailable`.
   3. On `allowed-once` with `rememberCommand`, it saves the command rule.
      A failure adds the line "Command allowed once, but its allowlist rule
      could not be saved. Try again from the permissions menu." (`:4766-4775`).
   4. It writes `user-approved` or `user-denied` only when the outcome is not
      `unavailable` (`:4782-4794`).
   5. On `unavailable`, it closes an unanswered card with
      `answered: "unavailable", dismissed: true` and adds "Couldn't deliver
      that answer — the request is no longer open, so the action was not
      run" (`:4795-4811`).
5. The driver resolves the ask. `finish(…, "user")` emits `request.resolved`
   with `source: "user"` (`claude.ts:499-510`).
6. The handler of `request.resolved` (`index.ts:6583-6611`) closes the card:
   `answered: behavior`, `dismissed: source !== "user"`, and `expired: true`
   on a timeout. It deletes the map entry.
7. After the work, `answeringCardAs` writes `answeredBy` one time, only for
   a card that is answered or dismissed and not `unavailable`
   (`index.ts:1121-1125`). `answeredBy` is
   `{kind: "session", name, person?} | {kind: "loopback"} | {kind: "worker"} | {kind: "bot", name}`
   with `via?: "call" | "reaction"` (`packages/phone-protocol/src/wire.ts:420-433`).
8. The window gets a `message.patch` frame and replaces the message
   (`store.tsx:1273-1300`). The composer panel then drops the card.

### 3.3 The same card answered two times

1. **In the driver:** the first `finish` deletes the pending entry. A second
   `answer` returns false, so the outcome is `unavailable`
   (`claude.ts:499-500`, `:571-577`, `codex.ts:825`, `acp/core.ts:627`).
2. **In the server:** `answerRequest` writes no second decision row and no
   "Couldn't deliver" line when the card is already answered
   (`index.ts:4783`, `:4802-4806`). `answeredBy` is written one time
   (`:1123`).
3. **The reply:** HTTP 200 `{ok: true, outcome: "unavailable"}`
   (`respond-replay.e2e.test.ts:117-121`). An id that was never issued gets
   the same reply, plus the "Couldn't deliver" line (`:123-127`). A client
   cannot tell the two cases apart.
4. **Other paths** have typed answers:
   - a live voice call: 409 "The request is no longer open."
     (`index.ts:4837-4838`, `:4858-4859`).
   - an MCP card: 409 while it applies, then `alreadySettled: true`
     (`server/host/mcp-requests.ts:99-117`).
   - an access request: 409 "This has already been answered."
     (`server/host/access-requests.ts:98`).
   - an outbound hold: `already_settled` with the first answer
     (`server/outbound-requests.ts:50`).
   - profile, model and skill cards: `alreadySettled: true`
     (`index.ts:9227-9229`, `:9262-9264`, `:11193-11201`).
5. **In the window:** the buttons have no busy state and are never disabled
   while the answer is sent (`PendingApproval.tsx:337-363`). A double click
   sends two POST requests. The server refuses the second one.

### 3.4 What closes an old card

| Event | What closes | Line |
|---|---|---|
| No answer in 15 minutes | The driver denies with source `timeout`. The card gets `expired: true, dismissed: true`. The model reads "<app>: nobody answered this permission request in time. Skip this action and finish what you can without it." | `claude.ts:344-345`, `:511`; `codex.ts:838`; `acp/core.ts:673-676`; `index.ts:6603-6604` |
| The turn ends | The driver drains each open ask with source `system`. A persistent question stays open | `claude.ts:564-569`, `:1350`; `codex.ts:671`; `acp/core.ts:508`; `ask-question.ts:63-65` |
| Stop | `closeOpenApprovals` sets each open card (not a routine, skill, inbox or persistent question card) to `answered: "unavailable", dismissed: true`. `stopCards` sets secret, connector and sign-in cards to `stopped` (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 2.) A skill batch card is closed and its stages released, unless `keepSkillBatches` is set | `index.ts:4867-4881`, `:2013-2025`; `server/host/resumable-cards.ts:12-15` |
| A new turn | The generation check keeps the cards of the new turn open | `index.ts:2242-2244` |
| "Ask on all threads" (emergency downgrade) | Interrupts all threads and closes their approvals. At `54a74441f` this is also each room thread in which the bot has a turn (`index.ts:8619-8629`; changed in v0.1.190). Other level changes close nothing | `index.ts:3281-3286`, `:8616-8650` |
| Engine reload, change of a company connection | `closeOpenApprovals` for each affected thread | `index.ts:11761`, `:11784`, `:11860`, `:11878` |
| Restart | Closes peer cards, "your computer" cards and computer asks only. **An engine permission card stays open on disk** | `index.ts:9461-9465`; `server/host/leftover-peer-cards.ts:6-17` |
| A newer card about the same thing | An MCP card and a sign-in card supersede the older one | `mcp-requests.ts:65-75`; `handoff-requests.ts:117-122` |

Other time limits on cards: the outbound hold "Send on your behalf?" lasts
9 minutes (`server/outbound-hold.ts:13`). In a room, at `54a74441f`, the
hold sets `waiting-on-you` and then `working` for that room thread only
(`server/outbound-hold.ts:78`, `:87`; changed in v0.1.190). A sign-in hand-off lasts 30
minutes, and a restart starts its timer again
(`server/host/handoff-requests.ts:76`, `:104`, `:129-139`). A parked
runtime wait has no limit by default (`server/runtime/types.ts:384-385`).

After a timeout, the final text of the turn gets "[<app>: nobody answered
the approval for "…" in time, so it did not run. Do not report it as done;
it needs the person's approval.]" (`server/waiting-on-person.ts:78-85`,
used at `index.ts:5022`). A routine run that waits fails with "Stopped:
nobody answered the approval to use …" (`server/routine-unattended-approval.e2e.test.ts:71-73`).

### 3.5 A turn parked on a card

Only cards that the server owns can park a turn. An engine permission card
cannot, because it lives only while the engine process waits.

1. At the end of a turn, `hostTurnResult` collects the open "resumable"
   cards of the turn (`index.ts:1957-1975`). Resumable cards are team setup
   and MCP cards, connector cards, secret cards and sign-in cards that are
   not resumed, superseded or stopped (`server/host/resumable-cards.ts:19-46`).
   (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 2.) Skill cards of a create or an update and skill batch cards are resumable too.
2. If such cards are open, the turn returns
   `cards: {question: "Waiting on the person: …", ids}`. The runtime node
   goes to `needs_input` (`server/runtime/types.ts:54`, `:148-150`).
3. An answer calls `answerCardNode(threadId, messageId, text)`. It finds the
   node that holds that card and answers it (`index.ts:1993-1998`).
4. If no node takes the answer, the card keeps its result. The next check
   or the next start gives it to the node (`index.ts:1912-1954`).
5. At start, `reconcileParkedRoots` answers nodes whose card was answered
   while the server was off. It releases nodes whose card cannot answer,
   with "The card it waited on was replaced or closed"
   (`index.ts:9403-9404`, `:9419-9421`; `server/parked-cards.e2e.test.ts:99-127`).

### 3.6 A change that a bot makes to itself, and Undo

**The rule.** "A change a bot asks for (its own or a teammate's skills,
profile, model, team setup or team memory) applies at once at every level,
with an Undo notice where undoing means something" (`server/direct-apply.ts:1-4`).
`appliesNow` gives `"full-access"` or `"level"` for the decision log, or
null when the owner must confirm (`:17-20`). The server wires it as
`ownerMustConfirm: cloudGuestDriven(threadId) || !connectorThread(botId, threadId)`
(`server/index.ts:3037-3039`).

**Apply** (profile as the example, `server/profile-requests.ts:264-385`):

1. The internal route checks the body with zod (400 "invalid profile
   proposal"), the sender (403 "unknown sender") and that the thread is the
   sender's (403) (`index.ts:13236-13249`).
2. `prepare` checks and redacts the reason (at most 500 characters) and each
   field (`profile-requests.ts:110-175`). The instructions file (soul) can
   be 24000 bytes.
3. It keeps `before` for each changed field. When redaction changes a
   `before` text, `exactBefore` is false, and the change gets no Undo
   (`:286-303`, `:380`).
4. It pins `expectedRevision`, a sha256 of the profile plus
   `lastProfileRequestId` (`server/profile-revision.ts:19-26`).
5. It appends the card with `options: []` and `dismissed: true`, then
   resolves it as "allow" (`:345-363`). The profile and its receipt id are
   written in one patch (`:503-504`). A history row is written to
   `<bot folder>/history.ndjson` (`server/profile-versions.ts:84-101`).
6. `recordAutoApplied` sets `autoApplied: true` and
   `undo: {appliedRevision}` (`:371-385`). It swallows each error.
7. The route writes an `auto-approved` decision row with source `level` or
   `full-access` and answers 201 (`index.ts:13259-13264`).

**Undo** (`POST /api/threads/:id/undo {requestId}`, `server/routes/undo.ts:13-20`,
`server/index.ts:9296-9346`):

1. The person must be allowed to answer that card with "allow"
   (`cardAnswerRefusal`, 403).
2. The card is found by `requestId` (404 "this change is no longer in the
   conversation"). The proposing bot comes from the message, "never from the
   card payload" (`:9300-9302`).
3. The service of the card kind does the Undo (`:9321-9327`). Each service:
   1. answers `already_undone` for a card with `undone`.
   2. refuses a card that is not `autoApplied` with
      "Only a change that applied on its own can be undone here." (409).
   3. refuses a card of another conversation (403).
   4. refuses with `UNDO_STALE` (409, `code: "changed-since"`) when the
      thing changed after the change.
   5. puts the old values back and sets `undone: true` on the card.
4. The route writes one `user-undone` decision row and answers
   `{ok: true, undone: true, alreadyUndone?: true}` (`:9339-9345`). A second
   Undo writes no row.

**How each kind decides "changed since":**

| Kind | Data kept on the card for Undo | "Changed since" means | Line |
|---|---|---|---|
| Profile | `before`, `undo.appliedRevision` | the revision of the whole profile differs, or the bot is gone | `profile-requests.ts:401-404` |
| Default model | `before`, `selection` | the current selection is not `selection`. No revision | `model-requests.ts:258-261` |
| Team setup | `undo: {created, before, revisions}` | a bot is gone, its revision differs, or a created bot has more than one task or a person line | `team-setup-requests.ts:469-475` |
| Team memory | `teamMemoryRequest.revision` | the fact is not accepted, its revision differs, or a replaced fact has a new accepted fact | `team-memory.ts:292-304` |
| Skill switch | `previous` (delete only) | the skill is missing, fixed, or not in the state that the change left | `skill-switch-host.ts:217-239` |
| Routine | `undo: {appliedUpdatedAt, before?}` | `updatedAt` differs (update, pause, resume). Create checks only that the routine exists | `routine-requests.ts:1093-1176` |
| Webhook, app trigger | `undo: {appliedUpdatedAt, before?}` | the same as routines | `webhook-requests.ts:234-277`; `app-trigger-requests.ts:196-240` |

**Cases with no Undo:**

- A bot deletion: `before` is undefined, so `undo` is never set
  (`team-setup-requests.ts:412-414`; test `.test.ts:712-719`).
- A routine or test run (`run_now`): "A routine run can't be undone."
  (`routine-requests.ts:1118`).
- A profile change whose old text held something like a credential
  (`profile-requests.ts:380`; test `.test.ts:574-582`).
- A routine with attachments, or with a name or prompt that redaction would
  change (`routine-requests.ts:891-892`).
- A change whose receipt patch failed: `recordAutoApplied` swallows the
  error, and Undo then says "Only a change that applied on its own…"
  (`profile-requests.ts:371-385`, `routine-requests.ts:1089-1090`).

**Team setup Undo in more detail** (`team-setup-requests.ts:458-493`):

1. Any touched bot that is busy gives "Wait for the bots this setup changed
   to finish their work, then undo." (`:476`).
2. It checks `deletionRefusal` for each created bot first, so that nothing
   is deleted while one bot is blocked (`:477-478`).
3. It deletes the created bots one by one, and checks "changed" again inside
   each delete (`:480`).
4. It restores the `before` fields as actor "user", via "revert", and the
   Chief's `managedSections` (`:481-487`).
5. An error returns the redacted message, at most 500 characters. The card
   is then not `undone` (`:488-490`).

**Routines, webhooks and app triggers never wait on a card.** `submit`
always applies, and the grant only names why (`routine-requests.ts:1008-1010`).
(Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 4.) A routine change that adds a script, or changes its code or args, waits on its card below Full.
Webhook and app-trigger services have no grant parameter
(`webhook-requests.ts:1-2`, `app-trigger-requests.ts:1-2`). A deleted
routine comes back with a **new** id (`routine-requests.ts:1144-1158`). A
deleted webhook or app trigger comes back with its old id, URL and secret
(`webhook-requests.ts:267-268`; test `.test.ts:123-128`).

**The owner card** (out of our plan): a Cloud turn that the owner did not
drive is a special case. In it, team setup, team memory, skill, profile and
model changes show a card with "Confirm" and "Cancel" (or the words of the kind).
The change waits for the owner
(`server/direct-apply.ts:1-4`, `profile-requests.ts:351`,
`model-requests.ts:218`, test `server/cloud-personal.e2e.test.ts:615-652`).

### 3.7 The three kinds of "remember this"

| Kind | What is saved | Where | Who may save | Matched by | Line |
|---|---|---|---|---|---|
| Always allow (MCP tool) | `provider-tool:<engine instance>:<server>:<tool>:<16 hex of sha256 of the server config>` | `alwaysAllow` of the bot and a copy on each thread, at most 200 | anyone who may answer the card | the thread list or the bot list | `server/provider-tool-allow.ts:33-50`; `server/always-allow.ts:1-9` |
| Saved command | `{command, cwd, providerInstanceId}` for one bot | `command-allowlist.json`, mode 0600, at most 200 rules for each bot | owner or admin | the exact strings | `server/command-allowlist.ts:9-61`, `:145-148`; `index.ts:4728-4733` |
| Allow for this session | nothing on the server | the engine's own rules | anyone who may answer | the engine | `server/permission-proxy.ts:215-234` |

**Always allow, step by step:**

1. The server makes the key only for a permission with a `requestId`, not a
   sandbox widening, not on the local computer, and not in a guest turn
   (`index.ts:6449-6460`; `:6441-6447` at `eb9059671`). Since v0.1.193 a
   request with the tool `other` gets the key of the MCP tool that its
   summary names (change 6 of the section "Changes up to `eb9059671`"). The key is null for an outbound tool, for the
   `computer`, `phone` and `<app>_phone` servers and for
   `agents:shared_computer` (`provider-tool-allow.ts:8-10`, `:38-40`).
2. The composer shows "Always allow" only when the card has an `allowKey`
   and is not a durable card (`PendingApproval.tsx:310-312`).
3. The window first sends `POST /api/bots/:id/always-allow {threadId, allowKey}`
   (or a PATCH of the bot when the bot does not own the thread), then the
   answer (`store.tsx:2436-2448`). A failed save leaves the card waiting
   (`src/state/always-allow-save.test.ts:90-98`).
4. The route (`server/routes/bot-settings.ts:218-251`) needs two things. The
   thread must have an open card with the same key, else 409 "that grant is
   not on a pending approval for this bot". The person must have the right to
   answer it, else 403. A list over 200
   gives 400 "This bot already always-allows {max} tools. Remove one under
   Access in its settings, then try again." (`server/user-errors.ts:211`).
5. The key holds a Vault reference `vault:<id>`, never a value, and leaves
   out the restart count. So a key rotation keeps the grant, and a change of
   the command, the arguments, the URL or a header ends it
   (`server/mcp-grant-spec.ts:1-23`).

**Saved command, step by step:**

1. The server makes a candidate only for a request with `event.command`
   (the Claude driver sets it for `Bash` only, `claude.ts:1241-1243`).
2. The composer shows "Always allow" with the label "Always allow this
   command" only for an owner or admin (`PendingApproval.tsx:272`, `:313-314`).
3. The server saves the rule only after the engine answered `allowed-once`
   (`index.ts:4766-4775`).
4. A command with a credential in it is refused
   (`command-allowlist.ts:30-32`). The command is never rewritten. `git*`
   does not match `git status`, and `cmd && git push` does not match `cmd`
   (`server/command-allowlist.test.ts:43-55`).
5. A corrupt file disables all rules, and each write gives 503 "Saved
   command rules could not be read. Repair the rule store before changing
   them." (`command-allowlist.ts:69-98`).

**What "never remembered for anything that sends, posts or moves money"
covers** (v0.1.176):

- It covers MCP grants. The key is null for an outbound tool, and
  `autoVerdict` checks `isOutboundTool` before each saved grant
  (`server/auto-approve.ts:114-116`).
- "Outbound" is a decision by tool name only. Send verbs are SEND, REPLY,
  POST, PUBLISH, SHARE, REFUND, CHARGE, PAY, TRANSFER, BUY and others, plus
  CREATE with MESSAGE, EMAIL, INVOICE, PAYMENT and others
  (`packages/phone-protocol/src/outbound.ts:14-43`). `GOOGLECALENDAR_CREATE_EVENT`
  and `GITHUB_CREATE_AN_ISSUE` are not outbound (`shared/outbound.test.ts:56-60`).
- It does not cover shell commands. `Bash` is never outbound
  (`shared/outbound.test.ts:77`). So a saved command that posts runs with no
  question at each level. Only the safety floor never-list and the hold for
  a command line that cannot be read still apply (`server/index.ts:6499-6501`,
  `server/safety-floor-gate.ts:98-100`).
- It does not cover "Allow for this session". The Claude driver offers it
  for each permission except computer tools (`claude.ts:1245`), and the
  composer shows it for a card with no `allowKey` (`PendingApproval.tsx:315`).
  What the engine then saves is not verified (section 9).

**Saved grants and a change of level.** A change of the level of a thread
clears only the list of the thread (`index.ts:3369`). Matching also reads
the list of the bot (`index.ts:6465`). So an MCP grant stays in force after
a change to Ask. Saved commands do not depend on the level. A person removes
them in the dialog or in Settings (section 5.5).

### 3.8 The secret card (`request_credential`)

The tool has three modes (`server/drivers/agents-catalog.ts:452-475`):

- `credential_id`: one of 19 keys that the reference project keeps itself,
  or `email` (`packages/phone-protocol/src/credential-request.ts:155-183`).
- no `credential_id`: a custom secret with `label` (at most 80 characters),
  `reason` (at most 240) and `delivery` (`ref` or `file`).
- `email`: a card for a mailbox or for its outgoing server.

**The bot asks:**

1. The MCP proxy chooses the mode (`server/drivers/agents-call.ts:601-608`).
   An unknown id gives "request_credential needs a supported credential_id."
2. The internal route takes the sender and the thread from the internal
   capability, not from the body (`server/index.ts:14114`).
3. A named key (`server/host/secret-cards.ts:531-576`):
   - a key that is already set gives 200 `alreadyConfigured`. The bot reads
     "… is already configured. Continue the task." (`agents-call.ts:618-620`).
   - else it appends a card of kind `secret`, marks each older open card for
     the same key as `superseded`, and moves a parked turn to the new card
     with `followCard` (`:545-574`).
4. A custom secret (`secret-cards.ts:631-683`):
   - unless `replace` is set, it looks for a saved secret with that name in
     the Vault or a linked password manager. A hit is handed over at once,
     with no card (`:645-655`).
   - else it appends a card and supersedes an older card with the same label.
5. An email card supersedes an older card with the same label, but it does
   **not** call `followCard` (`secret-cards.ts:622-625`).
6. The bot reads a fixed text, for example "A secure … request is now in
   this conversation … End this turn; <app> will resume the task after the
   user saves or declines. Never ask them to paste the key into chat."
   (`agents-call.ts:624-625`).

**The person answers** (routes in `server/routes/secret-cards.ts`):

| Route | Guards | Effect |
|---|---|---|
| `POST …/save` | JSON (415), body limit, `threadVisible` and card exists (404), answer refusal (403) | Saves a custom value in the Vault and hands it over, or connects email (`:68-83`) |
| `GET …/saved`, `POST …/use` | the same guards, admin scope | Lists names only, and hands a chosen saved secret over (`:53-67`) |
| `POST …/provide` | companion header (403), device header (401), envelope schema (400) | A phone sends an HPKE-sealed value (`:85-113`) |
| `POST …/provided` | phone in flight (409), dismissed (409), key not set (409) | Resumes after the window saved a named key itself (`:127-139`) |
| `POST …/resume` | superseded (409), not ready (409) | Tries the resume again (`:140-155`) |
| `POST …/dismiss` | superseded (409) | The bot hears that the person declined (`:156-162`) |

The routes `provided`, `resume` and `dismiss` do not check `threadVisible`
or the answer refusal (`:114-163`). `resume` and `dismiss` are open to a
member (`server/request-auth.ts:393`). At `741b0e8684` this is wrong: the
three routes check both, at `:116-122` (section "Changes up to
`741b0e8684` (after v0.1.198)", item 2).

**What the bot gets back after the answer** (`secret-cards.ts:96-107`,
`:182-189`):

- a named key: "the user securely provided X … You do not receive the
  secret".
- `ref`: "The person saved X as secret-ref:…. … It works once, only for you
  in this conversation, for an hour, and you never see the value." Only the
  tools of the reference project take the reference, and they turn it into a
  `vault:<id>` pointer (`server/secret-vault.ts:162-223`).
- `file`: "The person saved X to the file <path>. Read it only inside a
  command … never print, echo, log or copy it anywhere else. It is deleted
  after 24 hours." The file is mode 0600 in a 0700 folder
  `.<app>-secrets` (`secret-vault.ts:111-149`).
- declined: "the user declined to provide X …".

**What closes a secret card:** saved (`provided`, then `resumed`), declined,
superseded, or stopped by Stop (`index.ts:2008-2018`). A card has no time
limit. The reference lasts 1 hour and one use, the file 24 hours, and a
sweep runs each 10 minutes (`secret-vault.ts:20-21`, `secret-cards.ts:94`).

**Two answers:** a second save gives 409 `alreadySaved`
(`secret-requests.e2e.test.ts:169`). A phone submission has an operation id,
and a different second submission gives 409 (`secret-cards.ts:439-478`).
The phone path and `use` check the card again after their `await`
(`:311-312`, `:490-502`). The email paths do not (`:343-351`, `:359-361`).

### 3.9 Value masking

There are two layers (`shared/redact.ts:16-163`):

1. **Shapes:** PEM blocks, key prefixes, JWT, Bearer, Basic auth,
   `key=value`, `--token` flags and URL user info. The mask is
   `«redacted N chars»`. Text under 8 characters is not checked by shape.
2. **Held values:** the exact values that the server holds. A secret card
   value and each Vault value are registered (`secret-cards.ts:175`,
   `secret-vault.ts:270-286`). The server keeps six forms of each value
   (raw, JSON, HTML, URI, form) of at least 4 characters, for 24 hours, at
   most 200 values (`server/vault-store.ts:591-608`, `secret-vault.ts:25`).
   The mask is `••••••`. In a window this layer does nothing
   (`shared/redact.ts:125-127`).

Where masking runs:

| Path | Masked? | Line |
|---|---|---|
| A bot message when it is stored | yes, both layers, with card fields | `server/store.ts:1136`; `server/message-redaction.ts:7-146` |
| `patchMessage` | no | `server/store.ts:1236-1248` |
| The event log and the native log on disk | yes, for each merged chunk | `server/harness/bus.ts:116-125`, `:170`; `server/drivers/native.ts:70-72` |
| A finished reply on the live stream | yes | `public-reply.ts:14` |
| A streamed `content.delta` on the live stream | no | `public-reply.ts:3`, `:15`; `index.ts:6309` |
| The replay buffer of the live stream | no, it keeps the raw frame | `index.ts:4652-4676` |
| The streamed text in the window | shapes only, and the last word waits for a space | `src/state/live-reply.ts:181-186` |
| The live lines of a tool output | shapes, at most 160 characters a line | `server/harness/live-steps.ts:44-57` |
| The inspector's live rows | no (raw bus events) | section 3.10 |
| `skillRequest.previous` on a stored card | no | `server/skill-request-card.ts:90-110` |

The release text of v0.1.154 says "Streamed text is shown as the bot
produces it. Saved secrets are masked once the message is saved, as before."
(`announcements/releases.json:933`).

### 3.10 The inspector

1. The ⋯ menu of a chat has "Inspector". It toggles `inspectorOpen`
   (`src/components/ChatMoreMenu.tsx:172-180`). The item is not there for a
   remote client (`:165`). Other side panels close it, and it closes them
   (`src/state/store.tsx:1444-1455`).
2. It is a side panel (`<aside aria-label="Inspector">`), not a separate
   window. Below the `md` width it covers the chat. From `md` up its width
   is `min(460px,45vw)` (`src/components/InspectorPanel.tsx:168`). The
   window remembers it in `localStorage["omb-side-panel-open"]`
   (`src/hooks/use-remembered-side-panel.ts:5-25`).
3. It loads `GET /api/threads/:id/events?limit=400`
   (`InspectorPanel.tsx:39-58`). The route (`server/routes/status.ts:119-134`):
   1. answers 404 "no such thread" for an unknown thread.
   2. answers 400 "limit must be a positive whole number".
   3. writes the held native lines to disk (`flushNativeLog`), but not the
      queue of the bus.
   4. reads the end of `events/<id>.ndjson` and `native/<id>.ndjson`: at most
      2000 lines (300 by default), at most 8 MiB, from the end in 64 KiB
      blocks, with synchronous reads (`server/thread-events.ts:8-11`, `:83-118`, `:246-274`).
   5. skips a line that is not valid JSON or not a valid event, and still
      counts it in `total` (`:68-81`, `:140-234`).
4. The route needs the admin scope, by default deny
   (`server/request-auth.ts:310-311`, `:524-531`). It does not apply the
   filter for private chats (`status.ts:52`).
5. Live frames from the app-wide stream are added in batches each 16 ms or
   400 events (`InspectorPanel.tsx:83-87`). The window keeps the newest 400
   entries of each kind (`src/lib/inspector-window.ts:4`, `:12-20`). A
   reload from disk replaces a live entry when its id is on disk
   (`:57-72`).
6. It reloads on mount, on missed frames, 400 ms after `turn.completed` or
   `runtime.error`, and with "Reload from disk" (`InspectorPanel.tsx:93-120`, `:218-220`).
7. Rows: consecutive `content.delta` events fold into one row with "×N"
   (`src/lib/inspector.ts:157-170`). An approval shows as
   "permission: Bash — …" or "question (agent-composed): …" and
   "resolved allow · user" (`:97-103`).
8. Retention: each log is cut to its newest half at 256 MiB by default
   (`server/thread-log-rotation.ts:6`, `:34`). A sweep on a Cloud trims idle
   logs when an environment variable turns it on
   (`server/host/thread-log-sweep.ts:28-68`).
9. The "Run log" tab is built from the stored messages, masked again, and
   shows the last 200 entries. It shows no approval card
   (`src/lib/taskTimeline.ts:27-66`, `src/components/RunLog.tsx:19`).

### 3.11 Parts out of our plan (what each is, and its files)

| Part | What it is | Files |
|---|---|---|
| Owner approval on a Cloud | A turn on a personal Cloud that its owner did not drive runs at Ask, and its self-changes wait for the owner (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 5.) | `server/direct-apply.ts:1-4`; `server/index.ts:3037-3039`; `server/host/outside-lineage.ts:66-128`; `server/cloud-routine-level.ts:1-82`; `server/cloud-owner.ts:1-4`; `server/routes/secret-cards.ts:15`, `:31` |
| Website sign-in policy | When a bot may sign in to a site, and the "Sign in needed" card | `permissions-and-secrets.mdx:76-137`; `server/system-prompt.ts:133-134`; `src/components/SignInRequestCard.tsx` (263); `server/host/sign-in-settle.ts` (136); `server/routes/browser-sites.ts` (52) |
| Remote browser control | Renderer permission lists of the desktop app and the VNC viewer | `electron/app-permissions.mjs` (212); `electron/desktop-viewer-permissions.mjs` (27); their `.node-test.mjs` files; `server/browser/control.ts` (not opened) |
| Saved logins | A sealed store of website logins, the fill tool, and a 60 s hold of page scripts after a fill | `server/vault-store.ts:1-4` (667); `server/login-fill.ts:81` (758); `server/browser-secret-hold.ts` (60); cookie import in `server/browser/cookies/requests.ts:1-3` (37) |
| Analytics | Optional events with counts, booleans and words from fixed lists. No approval-card event | `apps/docs/content/docs/security/analytics.mdx:7-179`; `src/lib/analytics.ts` (210); `src/lib/analytics-allowlist.ts` (94); `electron/launch-analytics.mjs` (94) |

### 3.12 Limits

| Limit | Value | Line |
|---|---|---|
| Permission ask fail-safe | 15 minutes | `claude.ts:448`; `codex.ts:838`; `acp/core.ts:675` |
| Outbound hold | 9 minutes | `server/outbound-hold.ts:13` |
| Sign-in hand-off | 30 minutes | `handoff-requests.ts:76` |
| Open proposal cards in one thread | 8 (auto changes skip it). (Corrected at `3597bf62b6`: see "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 2.) Skill cards have their own limit of 8, a batch card counts as one, and Full access skips the count | `index.ts:11040-11047` |
| Reason of a change | 500 characters | `profile-requests.ts:18` |
| Always-allow keys of a bot | 200 | `always-allow.ts:9` |
| Saved commands of a bot | 200, command 16384 bytes, folder 4096 bytes, file 8 MiB | `command-allowlist.ts:9-13` |
| Secret label, reason | 80, 240 characters | `credential-request.ts:158-159` |
| Secret value | 65536 bytes (4096 with an old data format) | `server/vault/value-limits.ts:4-5` |
| Reference, file | 1 hour and one use, 24 hours | `secret-vault.ts:20-21` |
| Held values | 200, each at least 4 characters | `secret-vault.ts:25`; `vault-store.ts:591` |
| Decision log | 180 days by default, 3650 at most | `decision-log.ts:81-101` |
| Inspector | 400 entries of each kind in the window. 2000 lines and 8 MiB from the server | `inspector-window.ts:4`; `thread-events.ts:8-11` |
| Event log rotation | 256 MiB, cut to the newest half | `thread-log-rotation.ts:6` |

## 4. The data

### 4.1 The card (`OptionCardData`)

`packages/phone-protocol/src/wire.ts:635-705`. The window copy is
`src/state/store.tsx:79-112`. A card is the `card` of a stored message of
kind `options` (`wire.ts:460`).

| Field | Meaning | Line |
|---|---|---|
| `title`, `subtitle`, `options` | The text and the choices. `summaryCode` and `summaryParams` give translated words | `:641-646` |
| `requestType` | `permission` or `question` | `:647-648` |
| `requestId`, `tool` | The request | `:656-659` |
| `answered`, `answeredText` | `allow`, `deny`, `answer`, `unavailable`, or the answer text | `:649-652` |
| `answeredBy` | Who answered, and `via: call \| reaction` | `:654-655`, `:420-433` |
| `dismissed` | Closed by the system, not by the person | `:653` |
| `expired` | "Terminal: no answer came in time, or this proposal went stale … clients must not offer its options." | `:662-664` |
| `stopped` | Closed by Stop (secret, connector and sign-in cards) | `:665-666` |
| `held`, `heldCode` | Why the server did not answer it | `:660-661`, `:667-668` |
| `allowKey`, `allowSession`, `commandAllowlist` | Which "remember" button can show | `:669-674` |
| `approvalScope` | `local-computer` | `:675-676` |
| `autoApplied`, `undone` | A change line, and its Undo | `:677-682` |
| `routineRequest`, `webhookRequest`, `appTriggerRequest`, `profileRequest`, `modelRequest`, `teamSetupRequest`, `mcpRequest`, `skillRequest`, `questionRequest`, `quotaSwitch`, `outboundRequest`, `teamMemoryRequest`, `lendingLift`, `yourComputer` | The kind of card, with its own payload | `:636-640`, `:684-704` |

The state of a card is in six flags. One card can have more than one flag
set. For example, a timed-out card has `answered`, `dismissed` and
`expired`.

### 4.2 The events and the answer

- `request.opened` (`packages/phone-protocol/src/runtime-events.ts:129-171`)
  and `request.resolved` (`:172-180`). [`approval-levels.md`](approval-levels.md)
  4.2 has their fields. At this commit `source` of `request.resolved` has six
  values: `user`, `auto`, `timeout`, `system`, `unavailable`, `peer`.
- The answer body:
  `{requestId, behavior: "allow"|"deny"|"answer", message?, always?, rememberCommand?, reviewedSha256?}`
  (`server/routes/bot-messages.ts:676-687`).
- The engine outcome: `allowed-once | rejected | answered | unavailable`
  (`server/contracts.ts:122`).
- The reply: `{ok: true, outcome}`. Server cards add `alreadySettled` and
  `result`.

### 4.3 The payloads that Undo needs

```text
ProfileRequestCardData  (packages/phone-protocol/src/profile-request.ts:20-40)
  version: 1, requestId, botId, threadId, targetBotId, targetName,
  createdAt, reason, changes, before, expectedRevision, appliedAt?,
  undo?: { appliedRevision }

ModelRequestCardData    (packages/phone-protocol/src/model-request.ts:8-22)
  version, requestId, botId, threadId, targetBotId, targetName,
  createdAt, reason, selection, before, appliedAt?     (no revision)

TeamSetupUndo           (packages/phone-protocol/src/team-setup.ts:50-56)
  created: botId[], before: [{botId, fields, managedSections?}],
  revisions: { botId: sha256 }

teamMemoryRequest       (packages/phone-protocol/src/wire.ts:640)
  section, entryId, kind, revision?

RoutineRequestUndo      (server/routine-requests.ts:1077-1084)
  name, schedule?, appliedUpdatedAt?, before?: snapshot, ownersBefore?

skillRequest.previous   (packages/phone-protocol/src/skill-request.ts:53)
  preview (the full SKILL.md), source, references?, enabled?
```

### 4.4 The secret card (`SecretRequestCardData`)

`packages/phone-protocol/src/wire.ts:715-751`. It is the `secret` of a
message of kind `secret`. It never holds a value.

| Field | Meaning |
|---|---|
| `target` | A key id, or `customSecret` |
| `label`, `description`, `descriptionParts?`, `placeholder`, `helpUrl`, `reason?` | The text |
| `delivery?` | `ref`, `file` or `email` |
| `address?`, `emailReading?`, `emailOutgoing?` | Email cards |
| `requestKey` | A random UUID for each card. The phone envelope must name it |
| `savedAt?`, `phoneOperationId?` | When and how it was saved |
| `provided?`, `dismissed?`, `superseded?`, `resumed?`, `error?`, `stopped?` | The state, again in flags |

### 4.5 Saved command rule

```json
{ "version": 1,
  "rules": [ { "id": "<uuid>", "botId": "b1", "command": "pnpm test",
               "cwd": "/abs/folder", "providerInstanceId": "claude-1" } ] }
```

`<data>/command-allowlist.json`, mode 0600, written atomically, not in
backups (`server/command-allowlist.ts:145-148`,
`server/workspace-backup-policy.ts:39`).

### 4.6 The decision row

`server/decision-log.ts:53-74`: `at, threadId, requestId?, botId?, botName?,
tool?, summary?, summaryCode?, summaryParams?, decision, source, rule?,
unattended?, actor?, via?, origin?`. `decision` adds `user-undone` to the
kinds in [`approval-levels.md`](approval-levels.md) 3.13 (`:21`). `source`
adds `level`, `self`, `profile` and `model` (`:25-45`). The Activity page
shows `user-undone` as "denied" (`server/activity.ts:258-259`).

### 4.7 The inspector page

```json
{ "entries": [ { "kind": "runtime", "at": "…", "data": { "type": "request.opened", "…": "…" } },
               { "kind": "native",  "at": "…", "data": { "at": "…", "dir": "out", "source": "…", "msg": {} } } ],
  "total": { "runtime": 1687, "native": 920 } }
```

`shared/inspector.ts:4-20`. `total` is the count before the cap, "so the UI
can say 'showing 200 of 1,687'".

### 4.8 What is stored, and where

| Data | Where | After a restart |
|---|---|---|
| The card | the message in the thread database | yes |
| `askMessageByRequest`, `pendingCommandRules`, the open asks of a driver | memory (`index.ts:4723-4726`, `claude.ts:449-452`) | no |
| `unansweredApprovals` | memory (`server/waiting-on-person.ts:46-86`) | no |
| Always-allow keys | `bots.json` and each task | yes |
| Saved commands | `command-allowlist.json` | yes |
| The decision log | `decisions/YYYY-MM.ndjson`, 0600 | yes |
| The profile history | `<bot folder>/history.ndjson`, 0600 | yes |
| A secret reference | memory only (`secret-vault.ts:18-19`) | no |
| A secret file | `<home>/.<app>-secrets/<thread>/<card>`, 0600 | yes, for 24 hours |
| The held values for masking | memory | no |
| The event log, the native log | `events/<thread>.ndjson`, `native/<thread>.ndjson`, 0600 | yes |

## 5. The UI

### 5.1 One request, two places

A waiting permission request shows in two places (`src/components/ApprovalCard.test.ts:774-807`):

- **In the transcript**, the card has no buttons. A plain tool request is a
  one-line row. While it waits, the row is visible only to a screen reader
  and ends with "Waiting for your answer below" (`ApprovalCard.tsx:381-386`,
  `:528`). A durable proposal (routine, skill, profile, model, MCP, team
  setup) keeps a bordered box with "Waiting for your confirmation below"
  (`:534-597`).
- **In the composer panel**, above the message field, the buttons show. The
  panel shows the first waiting card and "{index} of {count}" when there are
  more (`src/components/Composer.tsx:159-161`, `:724-737`,
  `PendingApproval.tsx:201-205`). While it is open, the message field is
  disabled (`Composer.tsx:163`, `:906-909`).

### 5.2 The buttons of the composer panel

`PendingApproval.tsx:294-364`, with the English text of `src/locales/en.json`.

| Card | Buttons, from left to right |
|---|---|
| A plain tool | "Cancel turn" (behind a chevron) · "Always allow" (tooltip "Stop asking {name} about {key}") · "Deny" · "Allow once" |
| A command, for an owner or admin | "Always allow" with the name "Always allow this command" and the tooltip "Remember this exact command for this bot and provider in {cwd}, including other threads using that folder" |
| A session grant | "Allow for this session" with the tooltip "The provider stops asking about this action until the session ends" |
| A routine, profile or titled card | "Cancel" · "Confirm" or the action of the card ("Apply setup", "Delete bot", "Turn on") |
| A skill | "Enable" or "Update", disabled when the skill has no reviewed hash |

The panel has a chevron for "Details" / "Hide details"
(`PendingApproval.tsx:206-218`). Only a titled card puts the focus on
"Deny" or "Cancel" (`:342`). No keyboard shortcut answers a card.

Held notes under the card (`server/auto-approve.ts:137-144`):

- "This sends something on your behalf, so it asks you first."
- "The provider requires your approval for this action."
- "This loosens the AI's own safety limits, so only Full access can approve
  it automatically."
- "Full access couldn't deliver this approval."
- "Approve for me couldn't answer this one."

### 5.3 The states of a card

| State | What the person sees | Line |
|---|---|---|
| Waiting | the panel with buttons, and a hidden row in the transcript | `ApprovalCard.tsx:381-386` |
| Sending | no change. The buttons stay active | `PendingApproval.tsx:337-363`; `store.tsx:1085` |
| Answered | an icon, the header and "· Allowed", "· Denied" or "· Cancelled", plus "· by voice" or "· by reaction" | `ApprovalCard.tsx:395-418`, `:93-109` |
| Failed to send | a red banner of the whole chat (`role="alert"`). The card stays open | `store.tsx:2453-2456`; `ChatErrorBanner.tsx:24-45` |
| Timed out | a clock and "No answer in time. It did not run" | `ApprovalCard.tsx:95`, `:399-400` |
| A proposal that went stale | "Expired. Ask for a fresh proposal." | `:95` |

A screen reader hears "{name} needs your approval" one time for each new
request (`src/lib/transcript-announcer.ts:41-42`).

### 5.4 The change line

`AppliedChangeLine` (`ApprovalCard.tsx:228-343`) shows a card with
`autoApplied`, `answered: "allow"` and no `held`:

```text
✓ Clive set up the team: added @Mira     Undo   Details
✓ Clive set up the team: added @Mira · Undone          Details
```

- The sentence comes from the kind: "{name} updated its profile: {title}",
  "{name} changed its default model: {title}", "{name} set up the team:
  {title}", "{name} deleted {target}", "{name} saved to department memory:
  {title}", "{name} added a skill: {title}" and the routine lines
  (`en.json:1123-1141`, `:5778-5783`). A routine line never shows a raw cron
  text (`ApprovalCard.tsx:148-160`).
- `canUndo` comes from the payload of each kind (`:162-226`). Team memory
  shows Undo only to an owner or admin (`:248-249`).
- Undo shows "Undoing…" and is disabled while it runs. The errors are
  "Changed since, so it can't be undone here." and "Couldn't undo: {error}"
  (`:271-283`).
- The line changes only when the server patch comes. The window keeps no
  local "undone" state (`:274-283`).
- "Details" shows the stored `subtitle` in a `<pre>` (`:332-340`).

### 5.5 Other places

- **Settings, Access:** "Always allowed", "Tools this bot no longer asks
  about.", "Nothing standing yet.", with a "Remove" button for each raw key
  (`en.json:7380-7384`; `src/components/bot-panel/SettingsPage.tsx:168-195`).
- **The command allowlist dialog** (`src/components/CommandAllowlistDialog.tsx`):
  "Each rule allows one exact command for this bot, provider and working
  folder, including other threads using that folder. Rules stay saved until
  removed." and "Enter the complete command. Prefixes and wildcards do not
  create broader permissions." (`en.json:1240-1257`). It traps Tab, closes
  on Escape and gives the focus back to its opener (`:42-60`, `:113-127`).
- **The secret card** (`src/components/SecretRequestCard.tsx`): a password
  field, "Save securely", "Not now", the hint for each delivery (for example
  "Saved to a private file your bot's commands can read for 24 hours, then
  deleted. It is never added to chat."), and the settled states "{label}
  saved securely", "Bot resumed without seeing the key", "Superseded by a
  newer request", "Stopped" (`:190-310`; `en.json:8316-8320`, `:9264-9280`).
- **The sidebar:** a thread that waits shows "Waiting" and sorts first. A
  closed section shows "{count} waiting for you" (`src/lib/sidebar-attention.ts:31-52`).
- **The inspector:** header "Inspector" with a close button, tabs "Run log",
  "events" and "raw", the counter "last {shown} of {total}", "Reload from
  disk", "couldn't load: {error}", and the empty texts "No runtime events for
  this thread yet." (`InspectorPanel.tsx:168-234`).
- **`DESIGN.md:57-59`:** "No new asks. No new permission asks, approval
  cards, confirm dialogs … A bot gets on with the work; a change that needs
  undoing gets **Undo**."

The screenshot `docs/screenshots/approval-card.png`, which the docs page
uses, shows a question card, not an approval card.

## 6. The tests

| Test | What it guarantees |
|---|---|
| `server/respond-replay.e2e.test.ts:109-127` | A second answer gets 200 `unavailable` and writes one decision row. An unknown id adds one "Couldn't deliver" line |
| `server/parked-cards.e2e.test.ts:72-127` | Parked work follows a newer secret card. After a restart, work on a replaced card is cancelled |
| `server/host/mcp-requests.test.ts:51-171` | Owner review, supersede, Stop closes, restart, 409 while busy |
| `server/host/access-requests.test.ts:62-75` | One admin settles each copy, a second answer gets 409 |
| `server/outbound-requests.test.ts:9-55` | One claim, then `already_settled`. A timeout is a deny |
| `server/command-allowlist.test.ts:39-150`, `.e2e.test.ts:14-160` | Exact match only, no wildcard, a corrupt file fails closed, the rule is saved only after `allowed-once` |
| `server/provider-tool-allow.test.ts:13-69` | No key for a send, a device tool or a changed config. The bot grant matches a new thread |
| `server/mcp-grant-spec.test.ts:28-204` | A key holds a Vault reference, not a value. Old keys move only for the same server |
| `src/state/always-allow-save.test.ts:78-98` | The grant is saved before the answer. A failed save leaves the card waiting |
| `src/components/PendingApproval.command-allowlist.test.ts:83-154` | Owner gating and labels. No "Always allow" on a send, but only with `allowSession` forced off (`:149`) |
| `server/profile-requests.test.ts:508-583` | A self-change applies at Ask. Undo restores only the changed fields, works one time, and refuses after a change |
| `server/model-requests.test.ts:229-275` | Undo one time, then refused after a change |
| `server/team-setup-requests.test.ts:658-720` | Undo deletes unused created bots. A used bot refuses. A deletion has no Undo |
| `server/routine-requests.test.ts:1943-2104` | Each routine change applies with no card, also for another bot. Each Undo kind |
| `server/webhook-requests.test.ts:106-158` | Undo of a delete keeps the URL and the secret |
| `server/host/secret-cards.test.ts:116-401` | The value is never in the card or the resume text. One save only |
| `server/secret-requests.e2e.test.ts:154-213` | The tool schema. A canary value is not in any file, HTTP answer, tool result or server log. It does not check the live stream |
| `src/components/SecretRequestCard.test.ts:292-303` | Analytics never hold the key |
| `src/components/ApprovalCard.test.ts:651-871` | The change line, " · Undone", one card for one request |
| `src/lib/inspector-window.test.ts:96-104`, `live-panels.test.ts:206-302` | The window keeps the last 400 of 10000 with a correct total, and the fetch URL |
| `server/thread-events.test.ts:22-250` | Tail read, corrupt lines skipped and counted, a path in the thread id refused |

No test checks:

- that a restart closes an engine permission card.
- that the live stream or the replay buffer masks a secret.
- the ACP timeout on a question.
- the routes `resume` and `dismiss` of a secret card for a member of
  another thread. At `741b0e8684`, `server/routes/secret-cards.test.ts:127-163`
  checks this (section "Changes up to `741b0e8684` (after v0.1.198)",
  item 2).

## 7. Ours compared

Our crates today: `bot-protocol` has `ids.rs`, `event.rs` and `message.rs`.
`bot-engine` and `bot-core` have only `lib.rs`. The window has
`features/backdrop`, `bots`, `chat`, `settings` and `sidebar`. No crate has
cards yet. Step 10 names `bot-protocol`, `bot-engine` and `bot-desktop`. P110
of [`../../plan/approval-levels.md`](../../plan/approval-levels.md) already
proposes to add `bot-core`.

| Reference | What it does | Ours (crate, module) | Step |
|---|---|---|---|
| `wire.ts:635-705`, `request-card.ts` | The card and its fields | `bot-protocol`, `card.rs`: one `CardState` enum (P42) | 10 |
| `runtime-events.ts:129-180` | `request.opened`, `request.resolved` | `bot-protocol`, `event.rs` | 10 |
| `claude.ts:441-593`, `acp/core.ts:600-690` | The open ask, the fail-safe, the drain at turn end | `bot-engine`, the ACP driver. The timeout is a value that the core gives, not a constant in each driver | 9, 10 |
| `index.ts:4737-4813`, `:6433-6611` | Answer, record, close | `bot-core`, `approval/` with the runtime and the store | 10 |
| `index.ts:4867-4881`, `:9461-9465` | Close at Stop, sweep at start | `bot-core`, `approval/` (P44) | 10 |
| `index.ts:1957-2006`, `resumable-cards.ts` | Park a turn on a card | `bot-core`, the runtime | 13 |
| `decision-log.ts` | The record of each answer | `bot-core`, a table of the store (P46) | 8, 10 |
| `provider-tool-allow.ts`, `always-allow.ts`, `mcp-grant-spec.ts` | Always allow for an MCP tool | `bot-core`, `approval/grants.rs` | 16 |
| `command-allowlist.ts` | Saved commands | `bot-core`, a table of the store | 10 |
| `outbound.ts` | What "sends" | `bot-core` or `bot-engine`: a flag that each tool states, not a guess from its name | 12, 16 |
| `direct-apply.ts`, `profile-requests.ts`, `model-requests.ts`, `team-setup-requests.ts`, `team-memory-requests.ts`, `skill-switch-host.ts`, `routine-requests.ts` | A self-change with Undo | `bot-core`, a module `change/` with one receipt type. It needs profiles (step 4), tasks (11), our tools (12), memory and routines (15) | 11 to 15 |
| `routes/undo.ts` | Undo | a Tauri command into `bot-core` | 11 to 15 |
| `secret-cards.ts`, `secret-vault.ts`, `agents-catalog.ts:452-475` | `request_credential` | `bot-core` (the Vault of step 6) and `bot-engine` (our tool server of step 12) | 6, 12 |
| `shared/redact.ts`, `message-redaction.ts`, `public-reply.ts` | Masking | `bot-core`, one redaction function at the store, the log and the event to the window (`../changelog.md` section 7, row "A secret in the wrong place"; `docs/comparison.md:68`) | 6, 7 |
| `ApprovalCard.tsx`, `PendingApproval.tsx`, `OptionsCardRow.tsx` | The card and the panel | `bot-desktop/ui/src/features/approval/` | 10 |
| `SecretRequestCard.tsx` | The secret card | `bot-desktop/ui/src/features/approval/` or `features/secrets/` | 12 |
| `InspectorPanel.tsx`, `inspector.ts`, `inspector-window.ts`, `thread-events.ts` | The inspector | `bot-desktop/ui/src/features/inspector/` and a Tauri command that reads the event log of step 8 | 8 or later |

At `26a102f16` (v0.1.195):

| Reference | What it does | Ours (crate, module) | Step |
|---|---|---|---|
| `drivers/claude-asks.ts:116-128` | Each tool call of Claude that the CLI does not allow opens a card | `bot-engine`, a Claude adapter later. It maps the call to our request type | 9, 10 |
| `drivers/grok-build/driver.ts:62-66`, `:170-171` (`:203-204` before v0.1.196) | An engine that opens no card | `bot-engine`: a driver capability that says if it raises requests (P1504 of `approval-levels.md`) | 9, 10 |
| `team-memory-requests.ts:99-147` | Forget a team memory entry, with a card as receipt and Undo | `bot-core`, `change/`: the removal and its receipt in one transaction (P142) | 15 |
| `direct-apply.ts:23-27` | A skill write of the bot itself in a turn that the owner did not drive | `bot-core`, `change/`: P1505 | 11 to 15 |

## 8. Where we can be better

### 8.1 Proposals

Each point names the reference line and a reason. The points that earlier
files already propose are named with their number and are not repeated.

1. **One state for a card, and a sweep at start.** P42 (one `CardState`
   enum) and P44 (open requests in the store, closed at start) already
   cover this. New facts for them: the start sweep of the reference closes
   three kinds of card only (`server/index.ts:9461-9465`), and Stop writes
   `answered: "unavailable"` where the wire has a `stopped` flag
   (`index.ts:4878`, `wire.ts:665-666`). **Reason:** a card that no engine
   waits for must not look open.
2. **A second answer gets its own typed answer.** P45 covers typed refusals.
   New fact: the reference gives the same HTTP 200 `unavailable` to a
   second answer and to an id that never existed
   (`respond-replay.e2e.test.ts:117-127`). **Reason:** the window can then say
   "already answered by X" and not show a generic error.
3. **The window shows "sending" and disables the buttons.** The reference
   has no busy state, so Allow then Deny sends two answers
   (`PendingApproval.tsx:337-363`, `store.tsx:1085`). **Reason:** one click,
   one answer. The store still refuses a second answer.
4. **The fail-safe time is one value of the core.** Three drivers each have
   their own 15-minute constant, and the ACP driver sets it also for a
   question (`acp/core.ts:673-676`). **Reason:** one rule in one place, and
   a question must not get a timeout that the release note says it does not
   have.
5. **"Sends" is a flag on the tool, and it also stops the session grant.**
   The reference guesses from the tool name (`outbound.ts:14-43`), never
   marks a shell command (`shared/outbound.test.ts:77`), and offers "Allow
   for this session" for a send (`claude.ts:1245`, `PendingApproval.tsx:315`).
   **Reason:** our own tools come from our own MCP server (step 12), so each
   of them can state "sends: yes or no". A request that sends gets "Allow
   once" and "Deny" only. A flag on a tool cannot mark a shell command, so
   a saved command that sends stays an open risk. The author decides if
   saved commands stay at all.
6. **A grant is saved after the answer is accepted, in one transaction.**
   The reference saves an MCP grant before the answer (`store.tsx:2436-2448`)
   and a command rule after (`index.ts:4766-4775`). **Reason:** one order for
   both, and no standing grant for a card that was then denied or closed.
7. **Each change of a bot writes one receipt row with its Undo data in the
   same transaction as the change.** The reference applies the change, then
   patches the card, then writes the decision row, and swallows errors
   between (`profile-requests.ts:371-385`, `routine-requests.ts:1089-1090`,
   `index.ts:9340`). Team setup Undo deletes bots one by one with no
   rollback (`team-setup-requests.ts:480-490`). **Reason:** our rule in
   `AGENTS.md`, "Every state change in the runtime writes the row and its
   event in one transaction". A failed patch then cannot remove the Undo.
8. **Each kind of change has a revision.** Model Undo and routine-create
   Undo check only equality or existence (`model-requests.ts:258-261`,
   `routine-requests.ts:1119-1123`). **Reason:** a value that changed away and
   back must count as "changed since", as it does for profiles.
9. **The secret routes check the thread and the person the same way.**
   `provided`, `resume` and `dismiss` skip `threadVisible` and the answer
   refusal (`routes/secret-cards.ts:114-163`). **Reason:** one guard for each
   card route. Our desktop runs on the person's own computer (D10). D10 also keeps a
   server possible, and a typed guard on each route holds in both cases.
   At `741b0e8684` the reference does this (section "Changes up to
   `741b0e8684` (after v0.1.198)", item 2).
10. **The event to the window goes through the same redaction as the
    store.** The reference masks the stored message and the log, but not
    the live delta, the replay buffer or the inspector's live rows
    (`public-reply.ts:1-3`, `index.ts:4652-4676`, `:6309`). **Reason:** our
    core runs in the process of the window (D10). So the core holds the
    secret values, and it can mask the delta before the event leaves it. Section 7 of
    [`../changelog.md`](../changelog.md) already wants "One redaction
    function" at "the store, the log and the window". New facts:
    the replay buffer, the inspector, and the 50 ms merge window that can
    split a secret between two masked chunks (`bus.ts:116-125`).
11. **Undo data never holds a raw secret.** A skill-delete receipt keeps the
    full `SKILL.md` in `skillRequest.previous`, and the card scrub does not
    reach it (`server/skill-request-card.ts:90-110`,
    `server/host/skill-switch-host.ts:60`, `:72`). **Reason:** our receipt
    keeps a pointer to a copy in the bot folder, not the text, so a card
    never holds a secret.
12. **The inspector reads through the same filter as the chat.** The
    reference route computes `shown` and does not use it
    (`routes/status.ts:52`). It serves `command` and `reads` from disk while
    the live event hides them (`index.ts:6309`, `thread-events.ts:200-208`).
    **Reason:** one rule for what the window may see.
13. **The docs page agrees with the code** (D19, P121). The docs say a
    routine for another bot asks (`approvals-and-inspector.mdx:21`). The code
    applies it (`routine-requests.ts:1008-1025`). The docs screenshot shows a
    question card. **Reason:** our feature page is the contract that a
    person reads.

From the update to `26a102f16` (v0.1.195):

14. **A turn that the owner did not drive changes nothing that the owner's
    turns read.** The reference now lets such a turn write the bot's own
    learned skill at once (`direct-apply.ts:23-27`, `index.ts:13383`). A
    skill reaches each conversation of the bot. **Reason:** the reference
    states the rule "nothing in it may reach the owner's turns"
    (`direct-apply.ts:3-4`) and then breaks it. See P1505 of the plan.
15. **A removal and its receipt are one transaction.** The forget of team
    memory removes the entry first and appends its card second
    (`team-memory-requests.ts:107`, `:120`). A crash between them loses the
    receipt and the Undo. **Reason:** our rule in `AGENTS.md`, and P142.

### 8.2 The problems of `changelog.md` section 5 in this feature

| Problem | In this feature | Line |
|---|---|---|
| (1) The approval model changed about 10 times | Yes. A card has 14 payload kinds and six state flags. The rule "self-changes apply with Undo" has one exception (the Cloud owner) and one kind that has its own rule (routines). The docs still describe the older routine rule | `wire.ts:635-705`; `direct-apply.ts:1-32`; `approvals-and-inspector.mdx:21` |
| (2) A secret in the wrong place: streamed text masked only "once the message is saved" (v0.1.154) | Yes. Confirmed in code, and wider than the note: the replay buffer, the inspector's live rows, the window with no held values, and the merge window of the log. Also a raw `SKILL.md` in a stored card | `public-reply.ts:1-3`; `index.ts:4652-4676`; `shared/redact.ts:125-127`; `bus.ts:116-125`; `skill-request-card.ts:90-110` |
| (3) A saved approval "never remembered for anything that sends" (v0.1.176) | Partly true. True for MCP grants. Not true for saved shell commands. The session grant is offered for a send | `provider-tool-allow.ts:38-40`; `auto-approve.ts:114-115`; `claude.ts:1245` |
| (4) Cards "no longer expire" (v0.1.126) | Only questions and peer cards no longer expire. The release text, as the changelog row quotes it, says "Question and approval cards no longer expire.", which is wider than the change. The commit and the code keep a 15-minute fail-safe for permission cards. The ACP driver also sets the timer for a question | `../changelog.md:358`; commit `b82764109`; `claude.ts:511`; `acp/core.ts:673-676` |
| (5) The same work done two times: one approval answered twice | Safe on the server, because the driver deletes the open ask on the first answer. The reply does not say "already answered". The window sends two answers on a double click | `claude.ts:499-500`; `respond-replay.e2e.test.ts:117-127`; `PendingApproval.tsx:337-363` |
| A turn or a wait that does not end | A permission card left open by a restart stays open, and a parked wait has no limit by default | `index.ts:9461-9465`; `runtime/types.ts:384-385` |
| State lost at a restart | The open asks, the command candidates and the secret references are in memory only | `index.ts:4723-4726`; `secret-vault.ts:18-19` |

## 9. Not verified

- What the Claude CLI saves from `permission_suggestions` when a person
  chooses "Allow for this session" on a send. Also whether a later send then
  runs with no question.
- Whether an ACP question reaches the 15-minute timer in practice. The code
  sets the timer with no test of `isQuestion` (`acp/core.ts:673-676`).
- The exact text of the release note of v0.1.126 in `announcements/releases.json`.
  A search for "no longer expire" found no line. The changelog row quotes it.
- Whether a send inside an always-allowed Composio multi-execute call is
  always caught by the outbound hold of the relay
  (`server/index.ts:14237-14275`). No test covers it.
- How `store.applyTeamSetup` writes `lastTeamSetupReceipt`, and whether it is
  one transaction (`server/store.ts` was not read for this).
- What "used" means for a bot that a setup created: only its tasks and its
  person lines are checked (`team-setup-requests.ts:472`). A bot that ran only
  routines may count as unused.
- Who sets `secret.error` on a secret card, and whether a turn parked on a
  superseded email card can still resume.
- Whether the phone app opens its own event stream and shows `content.delta`.
- The size and the life of the replay buffer of the live stream.
- Whether a member of a Team Cloud can call the `resume` or `dismiss` route
  for a card in a thread that the member cannot see. The guard is missing in
  the route, but the member's access to the bot was not traced. At
  `741b0e8684` the route has the guard, so the answer is 404 (section
  "Changes up to `741b0e8684` (after v0.1.198)", item 2).
- Where the per-device grant for remote browser control lives
  (`server/browser/control.ts` was not opened).
- The meaning of `!connectorThread` in the owner-card rule
  (`server/index.ts:3039`, `:10993`). Group C1 found that the internal routes
  return 403 before it can be reached.

From the update to `eb9059671` (v0.1.193):

- The commits from `54a74441f` to `b73c43d5e` were not read for this file.
- Change 6: that the summary of a generic ACP request comes from the merged
  record of the call. This is derived from `server/drivers/acp/core.ts:587`,
  `:598-599`. That file changes in the range, and this update did not read
  its other hunks.
- Change 6: the UI that offers "Always allow" for such a card. The window
  files were not read (backend only).

From the update to `26a102f16` (v0.1.195):

- Change 8: `server/drivers/claude-sdk.ts` (250 lines, new) was not read.
  Whether the SDK calls `canUseTool` for `AskUserQuestion` at
  `bypassPermissions`.
- Change 10: what the reviewer of the SDK allows. The release note is the
  only source for "its own reviewer checks its actions".
- Change 11: whether a guest turn on a Cloud has the right
  `skillAuthoring`. If it does not, change 11 applies only to a turn that a
  webhook started.
- Change 12: the code of `teamMemory.remove` and `undoRemove`
  (`server/team-memory.ts`) was not read.
- Older citations of this file are at `ad27f0716`, `fa1a92378`,
  `54a74441f` or `eb9059671`. The range changes these cited files:
  `server/drivers/claude.ts`, `server/drivers/codex.ts`,
  `server/drivers/acp/core.ts`, `server/index.ts`, `server/store.ts`,
  `server/contracts.ts`, `server/direct-apply.ts`,
  `server/skill-request-card.ts`, `server/team-memory-requests.ts`,
  `server/activity.ts`, `server/user-errors.ts`, `server/system-prompt.ts`,
  `server/request-auth.ts`, `server/message-db.ts` and
  `server/testing/fake-acp-cli.ts`. Their line numbers before
  `eb9059671` were not mapped to `26a102f16`. `server/permission-proxy.ts`
  is deleted.
