# Plan: Tool calls for the chat API drivers

The proposals from the research file
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 2, 10, 12.
- **State:** open. No proposal is decided.
- **Reference checked at:** `e1cc6a290` (after release v0.1.186) for the
  changes that the research file lists in "Changes up to `e1cc6a290`
  (v0.1.186)". A line "Update (v0.1.186)" in a proposal says what the
  reference does now. P969 is at `fa1a92378` (after v0.1.187). Updated on
  2026-12-01 to `54a74441f` (the tag v0.1.190) for the changes of the
  section "Changes up to `54a74441f` (v0.1.190)". A line "Update
  (v0.1.190)" or "New facts (v0.1.190)" is at `54a74441f`. Updated on
  2026-12-02 to `b73c43d5e` (the tag v0.1.192). Updated to `eb9059671`
  (the tag v0.1.193). Updated on 2026-12-05 to `26a102f16` (the tag
  v0.1.195): see the last two sections. P777 is marked "Overtaken by
  v0.1.195". Updated on 2026-12-07 to `741b0e8684` (upstream `main`,
  after v0.1.198): the last section has new facts for P33 and P1017, and
  P1723. Updated on 2026-12-08 to `551b3a887f` (upstream `main`, the tag
  v0.1.199 and after): the last section has new facts for P33, P7, P1335,
  P1422, P1654 and P50, and P1754 and P1755. Updated on 2026-12-11 to
  `3597bf62b6` (the tag v0.1.201): the last section has new facts for
  P1754 and P7, and P1799.

## Proposals

- **P7 (step 2). A reason on a failed turn (defer).** No change now. When tools come,
  add the reason of a failure: `tool_failed`, `tool_denied`, `limit_reached`,
  `incomplete`. Then the window shows a neutral row for "the person said no"
  and a red row for a failure.
  - Why: the reference needs three fields (`ok`, `stopReason`, `denials`) to
    say "the person said no".
  - Source: `chat-driver-tool-calls.md` 8.2.
  - Changes: a note in the open risks of D20.
  - Update (v0.1.186): the reason is stronger now. The reference added a
    fourth flag, `blockedAfterReply` on `runtime.error`, for "the reply is
    done, and only a block of the safety floor failed"
    (`server/drivers/openai-chat.ts:761`, `:904`,
    `packages/phone-protocol/src/runtime-events.ts:205-207`). Routines read
    `stopReason`, `partial` and `blockedAfterReply` together to decide
    "partly done" (`server/routines.ts:1293`). A new source of a deny that
    is not the person's "no" also came: in link-limited work the server
    denies at once, with no card (`server/index.ts:6444-6446`, `:6537`).
    The model and the turn see it as a person's deny. A reason such as
    `tool_blocked_after_reply` and a deny with its source cover both.

## Gaps that have no step

- **P33. Tools for a bot on the chat API. This is the largest gap.** D8
  gives tools to an engine as an MCP server. That works only for an engine
  that is an MCP client (ACP). Our first engine is the chat API (D14). With
  the plan as it is, a bot on the chat driver cannot use a tool at any step.
  - Option a: the runtime runs the tool loop for a chat driver, and calls
    our tools in the same process.
  - Option b: the chat driver is an MCP client, as in the reference.
  - Option c: a bot on the chat API has no tools.
  - Source: `chat-driver-tool-calls.md` 7. The reference driver runs the
    loop and starts each MCP server (`chat.ts`).
  - Changes: D8, step 12, and probably a new step before 12. With a or b,
    record these too: a typed tool result enum, and limits in a `TurnLimits`
    struct with defaults. The limit on arguments is for each call
    (`chat-driver-tool-calls.md` 8.1, 8.8, 8.13).
  - Update (v0.1.186): three changes of the reference touch the tool loop.
    The gap itself did not change.
    - A request that the service cut before any delta is now sent again
      after earlier tool rounds. The tool results are in the request, so
      no tool runs again (`server/drivers/openai-chat.ts:713-715`, test
      `server/drivers/openai-chat-stream-retry.test.ts:80-135`). With
      option a or b, the retry of a model request does not depend on the
      tools that ran before it. See P16 and P773 of
      [`chat-streaming.md`](chat-streaming.md).
    - A reply cut at the output limit is continued, also in a turn with
      tools (P772 of [`chat-streaming.md`](chat-streaming.md)). A local
      model with tools is not continued, because the cut reply can be half
      a tool call written as text
      (`server/drivers/openai-chat-protocol.ts:26-29`).
    - The refusal of bad arguments now names the tool and at most 8
      problems (`server/drivers/chat-mcp-tools.ts:521-522`,
      `server/mcp-schema-validator.ts:140-149`). With the typed tool
      result, this is a case such as `InvalidArguments { tool, problems }`,
      and the text for the model comes from one place (P50).
  - New facts (v0.1.190): the gap did not change. Four changes of the
    reference touch the tool loop.
    - The reference now sends the tool calls and tool results of each
      earlier turn again on the next turn. It does this only for the same
      model, for a turn that ended `ok`, and while the app runs
      (`server/drivers/openai-chat-replay.ts:65-67`, `:83-84`,
      `server/drivers/openai-chat.ts:849-850`). So options a and b must
      say what our next turn sends: the reply texts only, or the earlier
      rounds as sent. P1022 of [`chat-streaming.md`](chat-streaming.md)
      follows the reference. P994 of [`harness-upgrades.md`](harness-upgrades.md)
      keeps the rounds in our store.
    - The typed tool result enum gets one content mapping for every
      adapter (P999). The Pi extension and the chat driver of the
      reference now map one tool result in two different ways
      (`server/mcp-tool-content.ts:18-46`,
      `server/drivers/chat-mcp-tools.ts:904-918`).
    - A smaller resend drops an earlier tool call together with its
      results (`server/drivers/chat-size-limit.ts:128-132`). P1017 makes
      this a property of a type.
    - A local model waits for every MCP server before its first request
      (`server/drivers/openai-chat.ts:554-557`). See P1022.
    - The lines `openai-chat.ts:713-715` above are now `:658-660`.

## Notes for later steps

No decision now. "Accept" for a row means: keep it as a choice of its
step when that step is split into pull requests.

| # | Step | Note | Source |
|---|---|---|---|
| P42 | 10 | A card state enum (`Open`, `Allowed`, `Denied`, `Expired`, `Closed { reason }`). A stopped card says "Stopped" | `chat-driver-tool-calls.md` 8.14 |
| P43 | 10 | "Always for this session" is its own answer, and the grant is in our store | `chat-driver-tool-calls.md` 8.4 |
| P44 | 10 | Waiting requests in the store. Start-up closes each open request | `chat-driver-tool-calls.md` 8.5 |
| P45 | 10 | Three typed refusals for an answer: no such request, already answered, turn ended | `chat-driver-tool-calls.md` 8.6 |
| P46 | 10 | One audit row for each tool call that runs, with the reason for the allow | `chat-driver-tool-calls.md` 8.7 |
| P47 | 10 | The tool row shows while the card waits (`waiting_for_approval`) | `chat-driver-tool-calls.md` 8.3 |
| P49 | 12 | The safety floor is designed for Windows too | `chat-driver-tool-calls.md` 8.9 |
| P50 | 12 | Text for the model comes from one place, with no product name | `chat-driver-tool-calls.md` 8.17 |

Update (v0.1.186) for these notes:

- **P42:** the problem stays. A stopped card still shows "Denied"
  (`src/components/ApprovalCard.tsx:98`, no change). In link-limited
  work a request is now denied with no card at all
  (`server/index.ts:6537`).
- **P43:** the reference now gives no session grant in link-limited work
  either (`server/drivers/openai-chat.ts:551`). No other change.
- **P44, P45:** the problems stay. The answer of a request has a second
  way in now: a line that the person types in the bot's own chat answers
  the one waiting question card that takes words
  (`server/host/ask-cards.ts:342-382`). The reference decides this from a
  memory map and a rule of 1,500 ms for a race (`ask-cards.ts:31`,
  `:359-363`). With requests in our store, "is a question of this thread
  open, and does it take text" is one query.
- **P46, P47:** no change in the reference (`src/state/turn-status.ts`
  and `src/components/ToolActivity.tsx` did not change).
- **P49:** the problem stays. The gate is still off on Windows
  (`server/safety-floor-gate.ts:14-39`). The parser of the floor now reads
  more forms: a Unicode dash before PowerShell `-Recurse`, and a
  substitution inside `${…}`, an array or a heredoc (`591e782d0`,
  `dfe3b0fee`, `c3967e541`). Use these forms as test cases.
- **P50:** the problem stays and grew. The texts between rounds moved to
  `server/drivers/openai-chat-prompts.ts:3-11`. Two more texts for the
  model are in other files: the note to continue a cut reply, with the
  product name (`server/drivers/openai-chat-protocol.ts:22`), and the
  refusal of bad arguments (`server/drivers/chat-mcp-tools.ts:521-522`).

## Proposals from the update to v0.1.186

The main session gives these their P-numbers.

- **P777 (step 12). The tool budget takes each reserved place out once.**
  **Overtaken by v0.1.195.** The reference now does what this proposal
  asks. One pure function, `planToolMenu`, makes the whole layout
  (`server/mcp-tool-menu.ts:45-71` at `26a102f16`), and the driver takes
  the reserved places out one time before it calls the function
  (`server/drivers/chat-mcp-tools.ts:644`). The test of the exact fit
  still exists (`server/drivers/chat-host-computer.test.ts:149-157`). So
  the proposal is no longer better than the reference. P1422 below ports
  the function with its test table, and the exact-fit case goes into that
  table.
  One function computes the room for configured servers. It takes the
  reserved places (the question tool, a stand-in tool) as a list. A test
  has a server whose tools fit the room exactly, and checks that the
  server is listed whole.
  - Kind: better than the reference.
  - **Problem in the reference:** The stand-in tool of the host computer was
    taken out of the budget two times. So a configured server that fitted
    exactly went behind the directory tools, and the model saw only the
    search tools for it (`server/drivers/chat-mcp-tools.ts:676`,
    `:690-691` at `3aec210`). `2b5394ce2` repaired it in v0.1.186
    (`chat-mcp-tools.ts:705`, `:719-720` at `238f2c67e`). Theme of `changelog.md`
    section 5: "The size of the tool list of one turn".
  - Why: the edge "a server fits exactly" is the case that the reference
    got wrong, and one function with one test covers it.
  - Source: `chat-driver-tool-calls.md` 3.3. Test
    `server/drivers/chat-host-computer.test.ts:149-157`.
  - Changes: P33, step 12.

## Proposals from the update to `fa1a92378` (after v0.1.187)

The main session gives these their P-numbers. The source is the section
"Changes up to `fa1a92378` (after v0.1.187)" of
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).
These commits of the reference are after v0.1.187 and are in no release
yet.

- **P969 (step 12, through gap P33). The announcement detector is one pure
  function with the test table of the reference.** When a chat driver
  gets the tool loop (P33), port `announcesAction`: an English part and a
  Chinese part, with their rules as the reference has them at
  `fa1a92378`. A capability flag of the driver turns the nudge on, as
  `nudgeAnnouncedAction` does in the reference. The number of nudges is
  the limit that `turn-limits.md` already notes for P33 (3 nudges). Port
  the test file of the reference as a table of fixtures: each case is a
  reply and the answer `true` or `false`.
  - Kind: follow the reference.
  - Why: the detector decides if a turn that called no tool is a final
    reply or a promise to act. A missed promise ends the turn as a
    success with nothing done. A false promise sends one more request,
    and a second one fails the turn (`server/drivers/openai-chat.ts:764-775`).
    The reference repaired the detector three times in a short time:
    `36070c08d` (a curly apostrophe, v0.1.186), `ad13c289b` and
    `541eab5b3` (Chinese replies on two lines, quotes, the last sentence,
    a finished "confirm"). Each repair added test cases
    (`server/drivers/openai-chat-announcement.test.ts:20-67`). With the
    same table, our port gets these repairs at the start.
  - Note: a detector by patterns of words in each language is the design
    of the reference. Another design, for example a check that the turn
    called a tool after it said "I will", would be a judgment call. No
    theme of `changelog.md` section 5 names this problem.
  - Source: `server/drivers/chat-announcement.ts:1-46`,
    `server/drivers/openai-chat.ts:127`, `:764-775`. The flag is on for
    the generic service and three providers (`server/drivers/openai-compat.ts:403`,
    `cerebras.ts:90`, `greenference.ts:111`, `modelgo.ts:105`).
  - Changes: P33, step 12.
  - New facts (v0.1.190): the detector did not change. The nudge is now
    at `server/drivers/openai-chat.ts:711-722`.

## New proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line in this
section is at `54a74441f`. The source is the section "Changes up to
`54a74441f` (v0.1.190)" of
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).

- **P999 (plan, step 12, with P33). One MCP content mapping for every
  adapter.** One pure function maps the content of an MCP tool result.
  Every adapter calls it: the chat tool loop and each engine that gets our
  tools. The function returns a typed enum with one case for each block
  kind: `Text`, `Image`, `Audio`, `ResourceLink`, `TextResource`,
  `BlobResource` and `Unknown { kind }`. No block is dropped. Each case has
  one rule for the text that the model gets. A test sends one result with
  each kind through each adapter and checks that the model text is the
  same.
  - **Problem in the reference:** the shared module says that every
    adapter uses it: "A new engine adapter imports this instead of copying
    a per-driver switch" (`server/mcp-tool-content.ts:1-3`). At
    `54a74441f` only the Pi extension imports it
    (`server/drivers/pi-mcp-extension.ts:12`). The chat driver keeps its
    own switch (`server/drivers/chat-mcp-tools.ts:904-918`). So one tool
    result gives the bot different facts on different engines:
    - An embedded text resource is text for a Pi bot
      (`mcp-tool-content.ts:33-42`). For a chat bot it is "unsupported",
      and the step is `ok: false` (`chat-mcp-tools.ts:911`, `:917`). The
      chat turn reports a failure for a tool that did its work.
    - `structuredContent` always reaches a chat model
      (`chat-mcp-tools.ts:913`). It reaches a Pi model only when the
      result has no text and no image
      (`pi-mcp-extension.ts:304-308`).

    Section 5 of `changelog.md`: "The same work done or delivered two
    times, or lost" (v0.1.150, v0.1.182). `e5843ea27` (v0.1.190) fixed the
    lost blocks for one adapter only.
  - Sub-point, the error path: on a tool error, the model gets the error
    text and the `structuredContent` too. In the reference, the Pi
    extension throws on `isError` with the joined text only, so a
    structured error body never reaches the model
    (`pi-mcp-extension.ts:762-769`). The chat driver keeps it
    (`chat-mcp-tools.ts:913`). Judgment call: no section 5 row names a
    lost error body. The nearest is "The same work done or delivered two
    times, or lost": the bot loses the reason of the failure, and it can
    try the same call again.
  - Changes: P33 (the typed tool result enum), step 12.
- **P1017 (plan, step 12, with P33). A `ToolRound { call, results }` type
  in the request model.** The messages of a request hold whole rounds: an
  assistant tool call together with its tool results. A resend that must
  make the request smaller can drop only a whole round. No code can drop a
  call and keep its results, or the reverse.
  - **Problem in the reference:** a smaller resend could send a tool
    result without its call. OpenAI and Groq refuse such a request, so the
    turn failed. `05f3a389a` (v0.1.190) added a rule in the resend code:
    "A tool result goes with the call it answers"
    (`server/drivers/chat-size-limit.ts:128-132`, `:139-140`). Each new
    step that changes the request must learn the same rule. Judgment call:
    no section 5 row names this problem. The type makes the rule a
    property of the data, not of one function.
  - Changes: P33, step 12, and the resend of P16 of
    [`chat-streaming.md`](chat-streaming.md).
- **P1021 (plan, step 10, with P33). Mask every display text of a question
  card.** Follows the reference: before a question card opens, the one
  redaction function of the window boundary masks the question, the
  header, each option label and each option description. The card keeps
  its structure. The answer of the person goes to the model as typed
  (`server/drivers/openai-chat-protocol.ts:218-230`,
  `server/drivers/openai-chat.ts:767-768`, `:773`). The reference added
  this in `80d569e28` (v0.1.190). Before, the API key could reach a
  question card if the model wrote it there. A test puts a key in an
  option label and checks that the key does not reach the event (test of
  the reference: `server/drivers/openai-compat.test.ts:1556-1610`).
  - Changes: P33, step 10.
- **P1025 (plan, step 12, with P33). Our MCP client advertises MCP Apps.**
  Follows the reference: the `initialize` request of our MCP client
  advertises the MCP Apps extension. When the server answers with a
  JSON-RPC error, the client sends `initialize` one more time without the
  extension. A timeout or an abort does not cause a second try, so the
  start budget is not used two times. The client does not offer a tool to
  the model when the `_meta.ui.visibility` of the tool does not include
  "model". The chat driver of the reference does this
  (`server/drivers/chat-mcp-tools.ts:334-342`, `:354`). `e5843ea27`
  (v0.1.190) added it to the Pi extension
  (`server/drivers/pi-mcp-extension.ts:245-264`, `:727-729`,
  `server/mcp-app-observer.ts:70-72`).
  - Changes: P33, step 12, and the MCP client of
    [`custom-mcp-servers.md`](custom-mcp-servers.md).

## New facts from the update to `b73c43d5e` (v0.1.192)

Each line in this section is at `b73c43d5e` (the tag v0.1.192). This update
has no new proposal for this file.

- **The limit of tool calls in a turn is a setting.** Commit `801c1ff7f`
  replaces the constant 200 with the config field `maxTurnToolCalls`:
  default 200, an integer from 10 to 1000, read one time at the start of
  each turn (`server/config-switches.ts:12-14`,
  `server/drivers/openai-chat.ts:533`). The check stays before the batch,
  and the stop text names the limit that was used (`:738`). The plan of
  the chat tool loop (P33) and the typed stop reason (P129) are in
  [`turn-limits.md`](turn-limits.md), which has the details.
- **Lines that moved.** `server/drivers/openai-chat.ts` lost one line at
  `54a74441f:144`, so each later line moves up by one:
  - `server/drivers/openai-chat.ts:554-557` (the wait of a local model for
    every MCP server, above) is now `:553-556`.
  - `server/drivers/openai-chat.ts:767-768`, `:773` (the question card,
    "New proposals from the update to `54a74441f`") are now `:766-767`,
    `:772`.

## New proposals from the update to `eb9059671` (v0.1.193)

The main session gives these proposals their P-numbers. Each line in this
section is at `eb9059671` (the tag v0.1.193). The source is the section
"Changes up to `eb9059671` (v0.1.193)" of
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).

- **P1335 (step 12, through gap P33, with P61 and P550). Each MCP server
  child of the chat driver starts from an allow-list of environment
  keys.** When our chat driver starts an MCP server, the child gets only
  the keys on a short allow-list (for example `PATH`, `HOME`, `LANG`, the
  temp folder) and then the environment of the server's own entry. The
  child never gets a key of the workspace, of a provider or of the
  control plane, because it never gets a key that the list does not name.
  A test starts a fake server with a secret in the parent environment and
  checks that the child does not see it.
  - Kind: better than the reference.
  - **Problem in the reference:** the chat driver copies the whole
    environment of the host and then takes out the keys of known lists
    (`server/drivers/chat-mcp-tools.ts:148-153`,
    `server/credential-env.ts:58-68`). Before v0.1.193, it took out only
    the control-plane keys, so the workspace keys and the provider keys
    of the host reached each MCP server that a bot of the chat driver
    started (`52e796a49`). A key that is in neither list still reaches
    the child. The release problem: "A secret or an access right in the
    wrong place" (v0.1.19, v0.1.92, v0.1.101, v0.1.181), fixed again in
    v0.1.193 for this path.
  - Why: a deny-list fails open each time a new secret is added. An MCP
    server is code that the person did not write. P61 gives the engine
    process an allow-list, and P550 gives each environment one. The MCP
    child of the chat driver is one more process that needs the same
    rule.
  - Source: `server/drivers/chat-mcp-tools.ts:148-153`, `:178`;
    `server/credential-env.ts:5-45`, `:47-68`, `:85-`.
  - Changes: P33 (the MCP client of the chat driver), P61, P550, step 12.

## New facts from the update to `eb9059671` (v0.1.193)

Each line in this section is at `eb9059671`.

- **P969.** The reference repaired the detector a fourth time
  (`52e796a49`). The wait check `CHINESE_WAIT` now reads the reply with
  each quoted text replaced by `…`, so a quoted "waiting for your
  confirmation" no longer hides an announcement after it
  (`server/drivers/chat-announcement.ts:3-4`, `:37`). Two test cases are
  new (`server/drivers/openai-chat-announcement.test.ts:32`, `:48`). The
  detector has 47 lines now, and its test file has 103. The Source line of
  P969 (`chat-announcement.ts:1-46`) is now `:1-47`. Our port takes the
  test table at `eb9059671`.
- **The text-only models (3.8, item 4 of the research).** For an
  OpenRouter model whose listing has no `image` input, the driver drops
  the images of a tool result and adds a note to its text
  (`server/drivers/openai-chat.ts:793-796`). P776 of
  [`chat-streaming.md`](chat-streaming.md) has the details.
- **The app-only filter** (above, "New proposals from the update to
  `54a74441f`"). `server/drivers/chat-mcp-tools.ts:334-342`, `:354` at
  `54a74441f` are now `:336-344`, `:356`.

## New proposals from the update to `26a102f16` (v0.1.195)

The main session gives these proposals their P-numbers. Each line in this
section is at `26a102f16` (the tag v0.1.195). The source is the section
"Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).

- **P1422 (step 12, through gap P33). One pure tool menu with a test
  table.** Our chat driver decides its tool list with one pure function.
  The function gets each server with the size of each tool, the count
  room after the reserved places, the context window of the model and the
  servers that the bot used. It returns how many tools of each server are
  listed. Every tool that is not listed goes behind the tool search, so no
  tool is lost. A table test covers these cases: all tools fit, the share
  of the window alone turns the search on, a core server is listed in
  part, the servers that the bot used come first, and a server fits the
  room exactly (the case of P777).
  - Kind: follows the reference.
  - The reference: core servers first, as far as the count allows. Then
    the servers that the bot used, most used first, then the smallest,
    each one whole or not at all, while they fit the count and 10 % of the
    window (`server/mcp-tool-menu.ts:9-11`, `:36-39`, `:45-71`). The order
    of the servers is kept for each conversation, because a list that
    changes makes the model read the whole prompt again
    (`server/tool-usage.ts:129-139`).
  - Why: before v0.1.195 the tools of a built-in server past its share
    were not offered at all, and the layout was spread over the mount
    code. One function with a table test is easy to check and to review.
    Inferred: a Rust function over plain numbers needs no MCP server in
    its tests.
  - Judgment call: the share of 10 % and the 4 characters for each token
    are the numbers of the reference. The reference takes the 10 % from
    the point where Claude Code starts its own tool search
    (`server/mcp-tool-menu.ts:8`). We can keep them or measure our own.
  - Source: `server/mcp-tool-menu.ts:1-71`, test
    `server/mcp-tool-menu.test.ts:8-52`, caller
    `server/drivers/chat-mcp-tools.ts:631-661`.
  - Changes: P33 (the MCP client of the chat driver), P777, P1006 of
    [`turn-limits.md`](turn-limits.md), step 12.

## New facts from the update to `26a102f16` (v0.1.195)

Each line in this section is at `26a102f16`, unless the line says
otherwise.

- **P33.** The chat tool loop of the reference changed in four places:
  - The tool menu (`dfd5e0fe70`, v0.1.195): see P1422.
  - The servers of one turn (`b13a408317`, v0.1.195): at most 100
    configured servers, and the built-in servers do not count
    (`server/drivers/chat-mcp-tools.ts:556`, `server/mcp-registry.ts:117`).
    Before, 32 servers in all. Configured servers start 8 at a time, the
    servers that the turn waits for first (`chat-mcp-tools.ts:88`,
    `:742-744`, `:773-775`).
  - The tool-limit notices (`6315200f50`, v0.1.194): the lines go out
    only when the model calls a tool that is not in the list, one time in
    a turn (`server/drivers/openai-chat.ts:566`, `:844-847`).
  - A local model reply cut by a full context (`cef239717f`, v0.1.194):
    one recovery between two tool rounds, then the turn fails
    (`openai-chat.ts:534`, `:708-716`, `:771`). A reply with `length`
    runs no tool call (`openai-chat.ts:313`, `:403`).
    [`chat-streaming.md`](chat-streaming.md) (P1421) has the details.
- **P1017.** The lines of the size trim that drops a tool call with its
  results (`server/drivers/chat-size-limit.ts:128-132` at `54a74441f`)
  are now `:130-134`, and `:139-140` are now `:143-144`. A new option
  `newestLast` shortens the tool output that the model has not read yet
  last. Only the trim of a local prompt uses it
  (`chat-size-limit.ts:106-115`, `:136-148`,
  `server/drivers/chat-context-room.ts:86`).
- **P1335.** The lines moved: `server/drivers/chat-mcp-tools.ts:148-153`,
  `:178` are now `:160-165`, `:190`. `server/credential-env.ts:47-68`,
  `:85-` are now `:48-68`, `:92-`. The deny-list did not change into an
  allow-list. One more provider key joined it: `OMB_MINIMAX_API_KEY`
  (`server/credential-env.ts:8`, `03369a9ec0`, v0.1.194), and a new
  function `stripCredentialEnv` takes the keys out
  (`credential-env.ts:72-75`). The problem of P1335 stays: a key in
  neither list still reaches the child.
- **P50.** The problem stays. The new note that a local model gets after
  a cut reply has the product name in it
  (`server/drivers/chat-context-room.ts:48`).
- **P1025.** The lines of the app-only filter moved again:
  `server/drivers/chat-mcp-tools.ts:336-344`, `:356` (at `eb9059671`) are
  now `:348-356`, `:368`.
- **P1021.** The lines of the question card moved:
  `server/drivers/openai-chat.ts:766-767`, `:772` (at `b73c43d5e`) are
  now `:798-799`, `:804`.
- **P969.** No change in the range.
- **Lines that moved in "New facts from the update to `b73c43d5e`".**
  `server/drivers/openai-chat.ts:533` is now `:539`, `:738` is now `:769`,
  and `:553-556` are now `:560-563`.
- **The text-only models.** `server/drivers/openai-chat.ts:793-796` (at
  `eb9059671`) are now `:825-828`.

### New proposals of batch 23

Each line in this section is at `68e42e6e61` (the tag v0.1.198). The
source is the section "Changes up to `68e42e6e61` (v0.1.198), batch 23"
of
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).

- **P1654 (step 12 with P1422, and gap P33). One tool menu of `bot-engine`
  for every engine, and a capability flag that says how an engine shows
  its tool list.** P1422 makes one pure menu for the chat driver. This
  proposal uses the same menu for each driver. A driver that cannot show
  a search gets the rest of the list behind our own directory tools. No
  driver leaves out a tool with only a log line.
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:**
    - The reference has three rules for one problem. The chat driver,
      Codex and Pi use `planToolMenu`
      (`server/drivers/chat-mcp-tools.ts:642`,
      `server/drivers/codex-tool-search.ts:31`,
      `server/drivers/pi-mcp-extension.ts:772`). The Claude driver marks
      tools as deferred (`server/drivers/agents-claude-defer.ts:1-7`).
      The Antigravity CLI gets a list fitted to a byte share
      (`server/tool-list-budget.ts:239-258`).
    - Since `d127b14d0d` (v0.1.196) the Antigravity list leaves out its
      largest tools that are not protected (`tool-list-budget.ts:243-256`).
      The model does not see these tools. Only a server log line names
      them (`:261-264`, `:275`). A call by name is still checked against
      the full list of the agents server
      (`server/drivers/agents-mcp.ts:22`). The title of `dfd5e0fe70`
      (v0.1.195) says "tool search on every engine, so no tool is ever
      cut off".
    - The commit names one case: "a Chief never loses coordinate_bots".
      The protected tools are a fixed list of names (`:51-54`).
    - The release problem: section 5 of `changelog.md`, "The size of the
      tool list of one turn" (v0.1.101, v0.1.111, v0.1.120, v0.1.141,
      v0.1.182, v0.1.184), fixed again in v0.1.195 and in v0.1.196.
  - What:
    1. The driver states a capability flag, for example
       `tool_list: Count { max } | Bytes { budget } | Deferred | None`.
    2. The menu of P1422 takes this limit. It returns the tools to list
       and the tools that go behind the directory tools.
    3. Each tool that the menu does not list stays reachable through the
       directory tools.
  - Why: `AGENTS.md`: "Engine behaviour is gated by capability flags on
    the driver, never by a driver's name." One menu with a table test
    covers every engine. Inferred: a fixed list of protected names must
    change with each new tool, and a menu with a search needs no such
    list.
  - Judgment call: a driver that shows every tool eagerly can need a
    smaller list than its stated budget. The reference measured the drop
    point of the Antigravity CLI for each version
    (`server/tool-list-budget.ts:1-11`). Our flag can carry a measured
    budget.
  - Source: `server/tool-list-budget.ts:19`, `:24`, `:51-54`, `:233-264`,
    `server/mcp-tool-menu.ts:45`, and the callers above.
  - Changes: P1422, P33, step 12.
  - Related: P1659 in docs/plan/turn-limits.md, P1492 and P846 in
    docs/plan/agent-tools.md, P763 in docs/plan/custom-mcp-servers.md,
    P597 in docs/plan/engine-turn-lifecycle.md. P1659 leaves out tools by
    a priority, but P1654 keeps each unlisted tool behind the directory
    tools. So merge P1659 into P1654 as its `Bytes` value. P1654 is close to
    P1492 (one menu for each engine), so the author can decide them as
    one.

## New facts and proposals from the update to `741b0e8684` (after v0.1.198)

Each line in this section is at `741b0e8684` (upstream `main`,
2026-12-07). The commit `c35180ff2f` is in no tag yet. The source is the
section "Changes up to `741b0e8684` (after v0.1.198)" of
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).
The main session gives the P-numbers.

### New facts for proposals that exist

- **P33.** One more part of the tool loop of the reference: the provider
  reasoning blocks of a reply go back with the assistant message of the
  next round (`server/drivers/openai-chat.ts:171-178`). Since
  `c35180ff2f` the stream reader first joins the fragments of a streamed
  text or summary block (`server/drivers/openai-chat-protocol.ts:94-116`,
  `openai-chat.ts:355`). Options a and b of P33 must keep these blocks for
  each round. P1723 follows the reference for the join.
- **P1017.** A `ToolRound` must carry the reasoning blocks of its
  assistant message too. The fixture of the reference refuses the next
  round when the blocks differ from the blocks of the reply
  (`server/drivers/openai-chat-tools.test.ts:964-966`).

### New proposals

- **P1723 (plan, step 12, through gap P33). Join streamed reasoning
  fragments into whole blocks. Never join to an encrypted block or to a
  block that already has a signature.**
  - Kind: follows the reference.
  - The reference (`server/drivers/openai-chat-protocol.ts:94-116`):
    1. Only the stream reader joins. A reply that comes as one JSON body
       keeps its blocks (`openai-chat.ts:307-308`).
    2. A `reasoning.text` or `reasoning.summary` fragment joins the last
       block when the type is the same, the last block has no
       signature, and `index`, `id` and `format` do not differ
       (`:103-106`).
    3. A field that the new fragment leaves out keeps the value of the
       block (`:108-110`). A late delta with only a signature joins the
       open block and closes it.
    4. An encrypted block never joins.
  - In our port the block is a type, for example
    `ReasoningBlock { kind, identity, text, signature, opaque }`, and the
    join is one pure function. Port the test table of the reference as
    cases (`server/drivers/openai-chat-protocol.test.ts:210-265`,
    `server/drivers/openai-chat-tools.test.ts:929-977`).
  - Why: the reference added this after v0.1.198. Before, the next round
    sent each fragment as its own block. In the test, a strict provider
    refuses that request after the tool ran.
  - Sub-option, a judgment call: count the size limit on the joined
    blocks, not on the raw fragments. **Problem in the reference:** the
    limit of 4,000,000 characters counts the JSON of each delta before
    the join, with the type, format and index that each delta repeats
    (`openai-chat-protocol.ts:17-19`, `:99-100`). So a long trace can fail
    the turn with "provider reasoning details exceeded the size limit"
    while the joined blocks are much smaller. Inferred from the code. No
    test and no release note shows it. No theme of `changelog.md`
    section 5 names it, so the author can keep the reference.
  - Changes: P33, P1017, step 12.

## New facts and proposals from the update to `551b3a887f` (v0.1.199 and after)

Each line in this section is at `551b3a887f` (upstream `main`,
2026-12-08). The commits `9ad7c8677e` and `37e62952ef` are in the tag
v0.1.199. The source is the section "Changes up to `551b3a887f` (v0.1.199
and after)" of
[`../research/features/chat-driver-tool-calls.md`](../research/features/chat-driver-tool-calls.md).
The labels P1754 and P1755 are labels of batch 25. The main session
gives the P-numbers.

### New facts for proposals that exist

- **P33.** Two more parts of the tool loop of the reference. Read-only
  calls in a row that need no card now run at the same time
  (`server/drivers/chat-parallel-tools.ts:70-126`). The agents server and
  five harness proxies run in the server process
  (`server/drivers/chat-direct-mcp.ts:176-198`). With option a, our tools
  run in our process already. P1754 and P1755 give the rules for
  both parts.
- **P7.** The reference renamed `blockedAfterReply` to
  `refusedAfterReply` and made it wider
  (`packages/phone-protocol/src/runtime-events.ts:215-218`). A person's
  "no" on a card now counts as a refusal, next to a block of the floor
  (`server/drivers/openai-chat.ts:849`). Only a reply in the message of
  the refused call counts, not a preamble (`openai-chat.ts:710`, `:782`).
  The approval gate returns the source of each answer
  (`server/drivers/chat-tool-approval.ts:41-67`). So the reason of P7
  needs the source of a deny: `user`, `timeout`, `system` or the floor. A
  time limit is not a refusal in the reference. **Problem in the
  reference:** a deny that the server sends with no card also gets the
  source `user` (`chat-tool-approval.ts:103-104`). In link-limited work
  the server denies in this way (`server/index.ts:6512`). So a server
  deny completes a routine run as partly done, as a person's "no" does.
  Inferred, no test. Our deny keeps the real source: `Person`,
  `ServerRule`, `Timeout`, `TurnClosed` or `Floor`.
- **P1335.** The agents server and the harness proxies are not child
  processes now. Their handlers get the filtered environment as an object
  (`chat-mcp-tools.ts:771`), but they run in the server process. So the
  allow-list of P1335 is no boundary for them. Inferred from the code.
  For our port, P1335 applies to the servers that the person configures.
- **P1422, P1654.** The menu of the reference has a new input: `pinned`,
  the servers that the bot listed last turn, in their order
  (`server/mcp-tool-menu.ts:27-29`, `:67-72`). They come before the rank
  of use. Add `pinned` to the input of the pure menu, and a test case: a
  change of rank does not move a pinned server.
- **P50.** The stop text has a second form. When the bot replied before
  the failed call, it says "The reply was already delivered"
  (`server/drivers/tool-failure.ts:28`). It is one more text for the
  model and the person in another file.

### New proposals

- **P1754 (plan, step 12, through gap P33). Read-only calls of one
  batch run at the same time, and each call that started gets its own
  typed outcome.** Our chat driver runs two or more read-only calls in a
  row at the same time, when they need no card. Each call that gets
  `ToolStarted` also gets one `ToolCompleted`, with
  `Outcome::{Done, Failed, Interrupted}`, also after a Stop. The driver
  reads the level and the floor right before each call starts.
  - Kind: better than the reference.
  - **Problem in the reference:**
    1. After a Stop or a fatal error, the first record of a parallel
       group throws. The other calls ran, but they get no
       `item.completed` and no tool message
       (`server/drivers/openai-chat.ts:796-798`,
       `chat-parallel-tools.ts:101`, `:122-124`). Inferred, no test.
    2. The level and the floor of a parallel call are read before the
       batch runs (`chat-parallel-tools.ts:89-91`). Before v0.1.199 the
       driver read them right before each call. Inferred, no test.
    3. The tests cover only the partition and the order of the results
       (`server/drivers/chat-parallel-tools.test.ts:14`, `:22`).
  - In our port the parallel group is a `JoinSet` of tasks. The driver
    records all outcomes, and only then acts on a stop. The rule "every
    started call completes" is one test with a fake driver: a Stop in a
    group of three calls gives three `ToolCompleted` events.
  - A call is read-only only from our own tool table, or from a server
    flag that the person accepts. A third-party `readOnlyHint` alone does
    not decide. This is a judgment call. In the reference, a configured
    server decides it at level `full` (`chat-mcp-tools.ts:624`).
  - Section 5 of `changelog.md`: "The same work done or delivered two
    times, or lost" and "The approval model changed".
  - Changes: P33, P1017 (a `ToolRound` has one outcome for each call),
    step 12.
- **P1755 (plan, step 12, through gap P33). Each tool that runs in our
  process takes the cancel signal of the turn.** The trait of an
  in-process tool has a required `CancellationToken` argument. A test
  starts a slow in-process tool and sends a Stop. It checks that the tool
  stops its work, not only that the driver stops its wait.
  - Kind: better than the reference.
  - **Problem in the reference:** the in-process agents handler takes no
    signal (`server/drivers/agents-mcp.ts:26`). `tools/call` runs
    `callTool` to its end (`agents-mcp.ts:68`). Its loopback requests get
    no signal of the turn (`server/drivers/agents-call.ts:140`, `:245`
    have only a 3 s limit). So a Stop, a close or a time limit ends the
    wait of the driver (`chat-direct-mcp.ts:66-70`), but the agents work
    continues. The commit message says that a Stop cancels in-process
    calls. Its test covers the browser proxy only
    (`server/drivers/chat-direct-mcp.test.ts:169`). What the old child
    process did is not verified.
  - In Rust the compiler makes each tool take the token, because the
    trait has it as an argument. No tool can leave it out.
  - Section 5 of `changelog.md`: "A turn or a wait that does not end".
  - Changes: P33, step 12, the driver contract.

## New facts and proposals from the update to `3597bf62b6`

Batch 26 read `551b3a887f..3597bf62b6` (v0.1.200 and v0.1.201). The
research file has the facts in "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)". Each line number here is at `3597bf62b6`. The proposal P1799
is from batch 26.

### New facts for older proposals

- **P1754.** The cite `chat-mcp-tools.ts:624` (the `readOnly` flag of a
  configured server) is now `:634`. `openai-chat.ts:796-798` does not
  move. No change to P1754.
- **P7.** The cite `runtime-events.ts:215-218` is now `:236-238`. The
  rule of `refusedAfterReply` does not change (`openai-chat.ts:793`,
  `:893-894`).
- The two Claude sub-agent commits do not change the tool loop of the
  chat driver. Their proposals are in [`chat-streaming.md`](chat-streaming.md).

### New proposals

- **P1799 (plan, step 12, through gap P33). The reader of an MCP
  server counts the bytes of a frame as they arrive.** Our stdio reader
  of an MCP server reads lines with a maximum length. It stops at the
  limit without a scan of the whole buffer again. A test sends one frame
  of many megabytes in small pieces and checks the time and the error.
  - Kind: follows the reference (since v0.1.201).
  - **Problem in the reference:** before `181d94661c`, the client
    measured the whole buffer again after each piece of output. The
    comment says that this was "quadratic (seconds of this thread for
    one big screenshot)" (`server/drivers/chat-mcp-tools.ts:282-283`).
    The server has one thread, so the wait stopped all other work. The
    fix counts only the bytes of a piece with no line end (`:282-288`).
  - Section 5 of `changelog.md`: "One slow or stuck part blocks all the
    others" (v0.1.114, v0.1.136, v0.1.153). No release note names this
    fix.
  - Options:
    1. `tokio_util::codec::LinesCodec::new_with_max_length`. It keeps
       the position of its last scan, so each byte is read once.
       Recommended.
    2. Our own reader with a byte count, as the reference now does.
  - Files: ours the MCP client of `bot-engine`. Reference
    `chat-mcp-tools.ts:191`, `:279-317`.
  - Changes: P33, step 12.
