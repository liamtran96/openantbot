# Agent tools: the catalog, the proxy, the tool bridge and large results

Feature rows of [`../reference-features.md`](../reference-features.md),
group 3: `agents-tool-bridge.md`, `verification/tool-results.md`, "A tool
directory when a bot has more than 128 MCP tools", and the tools `list_bots`
and `check_delegation`. Step 12 of [`../../plan/README.md`](../../plan/README.md).
Crate: `bot-engine` (an MCP server with our own tools).

Read on 2026-11-25 at commit `eee23ebbe` of the reference project (the merge
of the release branch v0.1.179). All paths are in the reference project
unless a line says "ours". The `enterprise/` directory was not opened. Nine
subagents read nine groups of files. The main session checked 14 key claims
against the code (section 9 lists what is not checked).

Updated on 2026-11-29 to commit `238f2c67e` (2026-11-29, the version commit
of v0.1.187). The same day, `238f2c67e` became the tag of the release
v0.1.187 (changed after v0.1.187). This file had no update to v0.1.186, so the
section "Changes up to `238f2c67e` (v0.1.187)" lists the changes of this
feature from `eee23ebbe` to `238f2c67e`. This file is correct for those
changes at `238f2c67e`. The other parts were read at `eee23ebbe`, and their
line numbers are from that commit, unless a line gives `238f2c67e`. A
corrected older fact has the mark "(changed in v0.1.187)", after the
commits that changed it. The mark means that this update found the change. The "Tag" column of the new
section gives the release of each commit. One subagent read the diffs of
the range and the changed files, and checked the key lines against the code.

The changes from `238f2c67e` to `fa1a92378` (2026-11-30, upstream main) are
in "Changes up to `fa1a92378` (after v0.1.187)". A fact that they changed
has the mark "(changed after v0.1.187)".

The changes from `fa1a92378` to `54a74441f` (2026-12-01, the tag of the
release v0.1.190) are in "Changes up to `54a74441f` (v0.1.190)". The parts
that this range changed are correct at `54a74441f`: the tool list and its
bytes, the session byte budget, the tool bridge for a local model, the URL
form, and the new section 3.14 (pages that only the owner can open). A fact
that the range changed has the mark "(changed in v0.1.190)", with the old
value "at `fa1a92378`". v0.1.188 and v0.1.189 have no tag, so each commit of
the range is in v0.1.190.

The changes from `54a74441f` to `b73c43d5e` (2026-12-02, the merge of the
release branch v0.1.192) are in "Changes up to `b73c43d5e` (v0.1.192)":
the flag `OMB_TEAMMATE_SKILLS` and its golden profile. A fact that the
range changed has the mark "(changed in v0.1.192)".

The changes from `b73c43d5e` to `eb9059671` (2026-12-03, the tag of the
release v0.1.193) are in "Changes up to `eb9059671` (v0.1.193)": the tool
`show_draft` and its bytes, ten protected tools, the option `keep`, and
two new rules of the chat driver for a tool limit and a read-only timeout.
A fact that the range changed has the mark "(changed in v0.1.193)".

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. Only what
the range `eb9059671..26a102f16` changes was updated, in "Changes up to
`26a102f16` (v0.1.195)": the tool menu and the tool search, the use of each
tool, the forget action of `propose_team_memory`, the Gemini fit and the
goldens. A fact that the range changed has the mark "(changed in
v0.1.195)".

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. Only what
the range `26a102f16..2bd09a761d` changes was updated, in "Changes up to
`2bd09a761d` (v0.1.197)": the share fit of the native Antigravity CLI and
the return of the ACP engine of `grok.ts`.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. Only what
the range `2bd09a761d..68e42e6e61` changes was updated, in "Changes up to
`68e42e6e61` (v0.1.198)": the description of `run_workflow`, the tool
text of a job and a second use counter.

Batch 23 (2026-12-06) checked the notes of batches 20 to 22 for this file
against `68e42e6e61`, in "Changes up to `68e42e6e61` (v0.1.198), batch
23".

Updated on 2026-12-07 to commit `741b0e8684` (upstream main, after
v0.1.198). Only what the range `68e42e6e61..741b0e8684` changes was
updated, in "Changes up to `741b0e8684` (after v0.1.198)": the tool search
of the native Antigravity CLI, the browser script tool, the tools of the
xAI chat API, `app_settings` about and doctor, and a log line of the
Gemini fit.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main, after the tag
v0.1.199). Only what the range `741b0e8684..551b3a887f` changes was
updated, in "Changes up to `551b3a887f` (v0.1.199 and after)": the pinned
order of the tool menu, the Pi share, the in-process agents server of the
chat driver, the lazy tool list, parallel read-only calls and the
Gemini-safe enums.

Updated on 2026-12-11 to commit `3597bf62b6`, the tag v0.1.201. The range
also holds v0.1.200. Only what the range `551b3a887f..3597bf62b6` changes
was updated, in "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)": the
catalog bytes, the Claude question tool, the frame count of the chat MCP
client and seven browser commits.

In quoted text from the reference, `<product>` replaces the product name of
the reference. The reference calls the default helper bot of a person by a
product name. This file calls it "the helper bot".

## What this file adds to earlier research

- [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) has the tool loop
  of the chat driver. This file does not repeat it. It adds how the chat
  driver is an MCP client of the server's own tools
  (`server/drivers/chat-mcp-tools.ts:555`), and the name prefix `agents_`.
- [`turn-limits.md`](turn-limits.md) section 3.7 has the layout of the
  128-tool limit in the chat driver, and the ACP retry after a refusal. This
  file does not repeat them. It adds:
  1. what the three changelog items about the tool list really were
     (section 3.13).
  2. the size of the server's own list for each role, from the golden files.
  3. the tool bridge (`find_tool` and `use_tool`), and why it stays off.
  4. how the server's own list keeps its share of a limit.
- [`acp-core.md`](acp-core.md) has how an ACP engine gets its MCP servers in
  `session/new`. This file adds what the server puts in that list: the
  `agents` server, its environment, its bearer and the URL form.
- This file corrects one line of ours: `docs/comparison.md:108` says "a
  token for the turn". Since v0.1.96 the token is stable for each bot,
  thread and set of grants. Only the record behind it is for one turn
  (section 3.2).

## 1. In short

The server of the reference project has about 83 tools of its own (commits `07e6de9c6`, `c7cee3fc0`, `b01e838f0`) (changed in v0.1.187): list the
other bots, give work to a bot, post in a room, save a memory, set a
trigger, and more. Each engine (Claude Code, Codex, an ACP agent, Pi, or the
chat API driver) gets these tools as one MCP server with the name `agents`.

- **MCP** (Model Context Protocol): a protocol in JSON-RPC 2.0. A client
  asks a server for its tools (`tools/list`) and calls one (`tools/call`).
- **The agents proxy**: a small Node process
  (`server/drivers/agents-proxy.ts`, 33 lines) that the engine starts. It
  speaks MCP on stdin and stdout. It holds no state. For each tool call it
  sends one HTTP request to the main server on the loopback address.
  (Changed after v0.1.198: the chat driver and Pi can run the same server
  in their own process. See item 4 of "Changes up to `551b3a887f`
  (v0.1.199 and after)".)
- **The harness**: the reference's name for its main server process.
- **The catalog**: the static list of all tool definitions
  (`server/drivers/agents-catalog.ts`).
- **The profile**: the set of flags that chooses which tools of the catalog
  one conversation sees (`server/drivers/agents-catalog-profile.ts`).
- **The role**: two of those flags: Chief of Staff (the bot that leads a
  department) or not, and the helper bot or not.
- **The bearer** (`OMB_COMMS_TOKEN`): a random token in the environment of
  the proxy. The harness maps it to a record in memory, the **internal
  capability**, with the bot, the thread, the turn and what the turn may do.
  The proxy's own bot id and thread id are only claims. The bearer is the
  proof.
- **The tool bridge**: an option that lists a short set of tools plus two
  tools, `find_tool` (search the hidden tools) and `use_tool` (call a hidden
  tool by name). It is off by default.
- **The tool directory**: a different option, for the person's own MCP
  servers. A large server is listed as three tools: `search_tools`,
  `describe_tool` and `call_tool`.
- **The golden test**: a test that starts the real proxy for 33 profiles (commit `07e6de9c6`) (changed in v0.1.187) and
  compares the bytes of `tools/list` with files in git.

The main facts:

1. The list is the same, byte for byte, on each turn of one conversation and
   for each bot of the same role. The reason is the prompt cache of the
   model provider: the tools come first in a request, so a change of one
   byte makes the provider read the whole conversation again at the full
   price (`server/agents-turn.ts:1-4`).
2. The list is not a permission. The harness checks each call against the
   record of the bearer. A call that the turn may not make gets a refusal
   with a reason (`server/index.ts:1800`, `:12759-12769`).
3. A large result (more than 24,000 characters) goes to the model as the
   first 16,000 characters and a notice. The full text stays in memory for
   one hour. The bot reads the rest with the tool `tool_result_read`
   (`server/drivers/agents-result.ts:16-31`).
4. The limit of 128 tools comes from the OpenAI-compatible chat API
   (`shared/tool-budget.ts:1-2`). It applies to the chat driver before each
   request, and to an ACP engine only after a provider refused a turn.
5. `list_bots` lists the bots that this bot can reach, one line for each
   bot. `check_delegation` does not exist now. It was removed in v0.1.108,
   and `assignment_status` replaced it.

## Changes up to `238f2c67e` (v0.1.187)

This file had no update to v0.1.186, so this section starts at `eee23ebbe`.
It lists the changes of this feature from `eee23ebbe` to `238f2c67e`. Each
line number in this section is at `238f2c67e`. "Tag" is the first release
tag that contains the commit (`git tag --contains`). "after v0.1.186" means
that the commit is in v0.1.187: its tag came later the same day (changed
after v0.1.187).

**The tool list at `238f2c67e`.** Five tools are new and no tool was
removed. The catalog has 83 tools: 76 in the goldens, plus
`create_options_card`, `reset_cloud_computer` and the 5 meeting tools, which
no golden profile lists. The fullest golden profile has 70 tools and 76,824
bytes. The smallest (not a Chief, in a room) has 41 tools and 48,890 bytes.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| New tool `chat_folders { action: list \| create \| move, name?, emoji?, thread_id?, folder? }`. A bot lists its own sidebar folders with their threads, makes a folder, or moves one of its own threads into a folder or out of it. A name that exists gives back that folder. The route refuses a teammate's thread, a hidden thread, an unknown folder (404) and two folders with the same name (409). It is refused in a room | `b01e838f0`; golden `ba5a437fd` | after v0.1.186 | `server/drivers/agents-chat-folders-tool.ts:1-68` (definition `:53-68`); `server/drivers/agents-catalog.ts:262`, `:846`; `server/drivers/agents-tool-groups.ts:31`; `server/drivers/agents-call.ts:415`; `server/activity.ts:91`; `server/routes/internal-threads.ts:134-177` | 1, 3.3, 3.3.3, 3.7 |
| New tool `set_main_thread { thread_id?, clear? }`. A bot sets or clears its own main thread, under the rule of the person's "Set as main thread". A wrong type is refused. The description now tells the bot to ask "Make this thread your main chat?" first. It is refused in a room | `c7cee3fc0`, `48f27f8f9`, `befe659b7`, `8e4286fec` | v0.1.182 | `server/drivers/agents-main-thread-tool.ts:1-38` (description `:27-29`); `agents-catalog.ts:261`, `:846` | 3.3, 3.7 |
| Three new tools `board_add`, `board_list`, `board_update`: a room's work items, each on its own thread, which free bots of the room take. They are listed only when `OMB_TEAM_BOARD` is `"1"`. Since `c01144826` the board has no switch: the flag is on for each Team Cloud. `board_list` is read-only. A room turn on a Team Cloud gets one more prompt line about the board | `07e6de9c6`; `c01144826` | v0.1.181; v0.1.186 | `server/drivers/agents-board-tools.ts:1-75`; `agents-catalog.ts:885`; `server/drivers/agents-catalog-profile.ts:27-28`, `:62`; `server/agents-turn.ts:21`, `:48`; `server/index.ts:1804`; `server/agent-tool-policy.ts:19`; `server/drivers/agents-mcp-env.ts:9`; `server/system-prompt.ts:315` | 3.3, 3.6, 4, 3.12 |
| `skill_manage` gets `all_bots` (put a skill on all of the person's bots). A Chief gets the action `teammates` with `changes` (1 to 40 of `{ bot_id, skill_name, on }`, all or none). For a bot that is not a Chief, the list removes the action, the field and its sentence. So one schema now differs by role | `b69cab10e`, `5e1507f0e`, `8b2194805`; `718d02334` | v0.1.181; after v0.1.186 | `agents-catalog.ts:119-121`, `:740-788`, `:904-907`; `agents-call.ts:906`, `:947` | 3.3, 3.3.3 |
| `coordinate_bots` states its limits in the words: "up to 12000 characters" for `message`, 200 for `reason`, 1000 for `done_when`. So the advertised schema leaves those bounds out under the rule of 3.3.1. A test checks each word against the full schema. `rework` now covers a follow-up task too | `49bf2560c`; `378cc5d8f`, `893932678` | after v0.1.186 | `agents-catalog.ts:115-117`, `:186-193`; `server/drivers/agents-schema.test.ts`; `server/peer-roster.ts:401` | 3.3.1 |
| Other tool texts: `list_models` says how to connect an engine; `message_person` says "never a bot"; `close_thread` takes no `thread_id` for this thread, and in a room it closes when the reply ends; `show_html` gets `uses` (data, state, then any connector entry); `publish_page` and `publish_app` words; `what_changed` measures its request in UTF-8 bytes | `16740ff11`; `f1b3664bb`; `ddf029569`; `fe523aca3`, `3529752e9`; `8083472e1`; `de03a7f64` | v0.1.181; v0.1.182; v0.1.182; v0.1.182, v0.1.184; v0.1.182; after v0.1.186 | `agents-catalog.ts:251-259`, `:303`; `server/drivers/agents-person-tools.ts:19`; `server/drivers/agents-app-tools.ts:18`; `agents-call.ts:435`; `server/drivers/agents-what-changed-tool.ts:16` | 3.3.3, 3.7 |
| `list_bots` ends with a line that names the person's bots in their other places, which cannot be reached from here, also when no bot is reachable. While the bot link is on, the prompt roster lists up to 60 bots of both places | `a63ca89f1`; `83d18e3af`, `8dcad4941`, `81a078385` | v0.1.182; v0.1.182, v0.1.181, v0.1.181 | `agents-call.ts:360-362`; `server/index.ts:13011`; `peer-roster.ts:248`, `:291`, `:297`, `:326-327`, `:384` | 3.6 |
| A Chief may change the profile, the default model and the skills of a bot in its departments that is shared with other people. Reach does not change, so `list_bots` does not show that bot. `list_team_setup` shows it | `4a6da7d49` | after v0.1.186 | `peer-roster.ts:85-90`; `server/index.ts:9063-9068`, `:9085`, `:9091`, `:11151`; `server/routes/internal-chief-team.ts:50` | 3.5, 3.6 |
| In a room, the first answer to a person's message and each bot that it @mentions may list or write skills, one time each. This is in the record of the turn, not in the tool list | `ca790a6ae`, `0a758e63a`, `70fb6fa6d`, `1129e6e3e`, `b0399509e` | v0.1.186 | `server/agents-turn.ts:28`, `:98-135` | 4 |
| A list budget for the Gemini profile (Gemini CLI and Antigravity engines): 56,000 bytes. The agents server fits `tools/list` under it before the tool limit cut. It keeps each name, each tool description and each required field, and an array keeps a type-only `items` | `68991787a`, `bd23c1d82`, `aaaaf18c8`; `08fc34c51`, `b66e84ee3` | v0.1.182; v0.1.186 | `server/tool-schema-profile.ts:30`, `:55`, `:240-264`, `:364-414` (`:389-439` at `54a74441f`, changed in v0.1.190); `server/drivers/agents-mcp.ts:29`, `:52`; `agents-mcp-env.ts:11` | 3.3, 4 |
| A session budget of 55,000 bytes for the native Antigravity CLI. Each server gets a share in `OMB_TOOL_SCHEMA_PROFILE` as `listShare:<bytes>`, by env or the header `x-omb-tool-share`. The agents server fits the listed tools into its share, least loss first. Six tools shrink last. (Ten since `fae1b3d895`, changed in v0.1.193.) No tool is removed. Since `b2e662007` the relayed servers (connected apps, the person's servers) share the same budget, and since `3fa9bc914` the Local VM and VPS computer bridges too (changed in v0.1.190) | `09a4d73cb`, `ee5744f12`; `b2e662007` | v0.1.182; v0.1.184 | `server/tool-list-budget.ts:1-9`, `:17`, `:20-30`, `:43-49`, `:170-188`, `:208-235` (`:189-207`, `:227-254` at `54a74441f`, changed in v0.1.190); `agents-mcp.ts:21-23`; `server/routes/own-mcp-http-path.ts:5`; `server/drivers/session-tool-budget.ts:1-8`, `:19`, `:22`; `server/drivers/own-mcp-http.ts:83-88` | 3.3, 3.9, 3.12 |
| The native Antigravity CLI gets the server's own MCP servers (agents included) by URL, with no process to start | `7beafaa1f` | v0.1.181 | `server/drivers/antigravity.ts:216-218` (`:219-221` at `54a74441f`, changed in v0.1.190); `own-mcp-http.ts:61-88` | 3.4.1 |
| In the turns that `turn-mcp.ts` builds (the ACP family and Muse Code), the person's own MCP servers mount before `composio` and `own_apps`. The Claude, chat and Pi drivers keep `composio` first (`claude.ts:960`, `chat-mcp-tools.ts:584-585`, `pi-mcp-servers.ts:16`). A custom server with one of those names is skipped only when the built-in of that name is mounted | `eb4538713`; `97da560c9` | after v0.1.186 | `server/drivers/turn-mcp.ts:40-58` | 3.9 |
| For a model that reads text only, each MCP server of an ACP turn gets `OMB_MCP_TEXT_ONLY=1`, the gate puts a note in place of an image, and the URL form is not used | `e60bfef8a`, `2ee617c61` | v0.1.186 | `turn-mcp.ts:118-131`; `server/mcp-gate.ts` | 3.4 |
| The proxy splits stdin only on a newline. Before, `node:readline` also split at U+2028 and U+2029, so a call with such a character was lost until a timeout | `d0d95ebe9` | v0.1.182 | `server/drivers/agents-proxy.ts:14`, `:19-31`; `server/stdio-lines.ts:7` | 3.5, 3.11 |
| On Pi, the agents server gets the agents start time (20 s or more), not 8 s | `696a3bfb6`, `87fdf2c5d` | after v0.1.186 | `server/drivers/pi-mcp-servers.ts:8`, `:49`; `server/drivers/chat-mcp-tools.ts:83`, `:98-100` | 3.4 |
| The gate refuses more routes to a turn of work from the person's other place while commands are off: setup changes, later work, memory writes | `6bf967b03` | v0.1.181 | `server/index.ts:12725`; `server/bot-link/far-side.ts:44-52`, `:70-72` | 3.5 |
| The bot box broker trims the values of a grant's headers, and answers 502 `unusable_credential` for a value Node cannot send. A guard wraps the handlers of the broker and of the harness gate | `88a285945` | v0.1.184 | `server/bot-box/broker.ts`; `server/bot-box/broker-headers.ts` | 2 |

The readers checked these commits and found no change to a fact of this
file. Each one has a line in the report of this update:

- after `e1cc6a290`: `ef128bc16` (native images in room hand-offs),
  `16eabc3ac`, `e910fe3eb`, `35f3b0755` (the crossed-request refusal of
  `coordinate_bots`, part of bot-coordination), `41d5e8626` (the follow-up
  of a wait), `e9b81c01e` (the Bash timeout note), `0888baa43`,
  `9f9a8cf95`, `891d7e383` (start-up failures of the chat driver's MCP
  client), `a8198ecfc`, `7af1a66f3`, `d98b9edc9`, `d781994b3` (bot box and
  network gates).
- from `eee23ebbe` to `e1cc6a290`: `e2b5e5f9e`, `b5a333128` (bot box),
  `5638d70a4` (an import in `agents-bridge-switch.ts`), `2b5394ce2`,
  `e375e704e`, `c887e11ab` (chat driver MCP start), `b0b8cdf0f` (box env),
  `46f016125`, `5b53e9786`, `980229b87`, `5bbb92792`, `3074da592`,
  `1e7a6f749` (`contracts.ts`), `34a6d3105`, `e428b1023`, `c95c60ec0`,
  `322fa883c` (`system-prompt.ts`), `eea5751fc`, `cc9130bad`,
  `f1787072e`, `0c352d702`, `5f3f5d141` (long lines of `server/index.ts`),
  and the commits that change only tests or goldens: `05b5d3cf0`,
  `d80359c78`, `05d5978b4`, `f5cd7ee42`, `9d7297ac1`, `6940da1a6`,
  `ed0cfd442`, `83536594f`, `67a32f672`, `752d3f035`.

**Why the two fits came** (`68991787a`, `09a4d73cb`). The Gemini CLI and the
native Antigravity CLI show the model each MCP tool at the start. Past one
byte budget for all tools of a session, they leave out the largest tools
first, with no error. The comment names the upstream issue
`google-antigravity/antigravity-cli#1530` (`server/tool-list-budget.ts:1-9`).
The commit of `09a4d73cb` says: "A default Chief of Staff with agents,
browser and data sent 86,285 bytes and lost 11 tools", and `coordinate_bots`
was one of them. The reference has two fits:

1. The Gemini profile (`tool-schema-profile.ts:30`). The engine name
   chooses it (`:55`). The agents server fits the whole list under 56,000
   bytes. The steps (`:389-396`; `:414-421` at `54a74441f`, changed in
   v0.1.190; `:419-426` at `eb9059671`, changed in v0.1.193):
   1. remove the descriptions deep in each schema.
   2. cut descriptions to 300 characters.
   3. collapse deep fields into typed placeholders.
   4. cut descriptions to 120 characters.
   5. keep only the top-level fields, with 120 characters of text.
   6. keep only the top-level fields, with no text.
2. The session share (`tool-list-budget.ts:17`). The `initialize` answer of
   the agent chooses it: `agentInfo.name` is "Antigravity ACP Server"
   (`server/drivers/antigravity-acp.ts:789-797`; `:778`, `:782-784` at
   `eb9059671`, changed in v0.1.193). The 5-second preload
   window of that CLI is in a comment at `:785-788` (`:773-776` at
   `eb9059671`). The
   session shares 55,000 bytes among its servers, and each server fits its
   own list into its share (`:208-235`; `:227-254` at `54a74441f`, changed
   in v0.1.190):
   1. compact the schema (`server/advertised-schema.ts`). (commit `dcb1fdc11`)
      (changed in v0.1.190) Then give each array with no `items` a
      type-only `items` (`tool-list-budget.ts:98-111`, `:155-161` at
      `54a74441f`).
   2. remove the annotation keywords.
   3. cut the parameter descriptions.
   4. cut the tool descriptions to 120 characters, then to 40.
   5. keep only the top-level fields, except for six protected tools:
      `coordinate_bots`, `start_thread`, `show_html`, `trigger`,
      `memory_update`, `attach_file` (`:43`). (commit `fae1b3d895`)
      (changed in v0.1.193) At `eb9059671` the list has ten tools. It
      adds `request_credential`, `COMPOSIO_SEARCH_TOOLS`,
      `COMPOSIO_MULTI_EXECUTE_TOOL` and `COMPOSIO_MANAGE_CONNECTIONS`
      (`:44-47`).

   A list that still does not fit makes one log line. A cache keeps 32
   fitted lists (`:237-238`; `:256-257` at `54a74441f`). The call is always checked against the full
   schema.

Both fits change `tools/list` only, and calls still use the full schema.
The Gemini fit depends on the list alone, so the bytes of one role stay the
same from turn to turn. The session share is different. It is computed at
each `session/new` and `session/resume` from the lists that the relays of
the session recorded, or from a reserve of at least 8,000 bytes for a relay
with no record (`server/drivers/session-tool-budget.ts:66-89`;
`server/drivers/own-mcp-session-budget.ts:35-48`). So on the native
Antigravity CLI the share of the agents server, and the bytes of its list,
can change between two sessions of one conversation. This occurs when the
first session has no record and the next one has, or when the person's
connected apps change. (commit `3fa9bc914`) (changed in v0.1.190) Since
v0.1.190 a Local VM or VPS computer is such a relay too
(`server/drivers/session-tool-budget.ts:24` at `54a74441f`). So the
first session of a bot with such a computer gives it a reserve, and the
next session sizes it by its record. That is an exception to the rule of
section 3.3.

**Two texts that send a Chief to the wrong list** (`4a6da7d49`). Since
this commit, a Chief may change the profile, the default model and the
skills of a shared bot in its departments that `canReach` refuses
(`peer-roster.ts:85-90`). The rule is `chiefPeerTargetRule`
(`server/index.ts:9063-9068`), used for the profile (`:9085`), the model
(`:9091`) and the teammates' skills (`:11151`). That bot is not in
`list_bots`, because `list_bots` lists only bots that the sender can reach.
But two texts still tell the model to take the id "from list_bots":
`CHIEF_PROFILE_TARGET` (`agents-catalog.ts:119`) in the description of
`propose_profile` (`:665`), and `changes[].bot_id` of `skill_manage`
(`:778`). Only `list_team_setup` shows such a bot
(`server/routes/internal-chief-team.ts:50`). At `fa1a92378` it shows only
the id, the department and `restricted: true` when some people who see the
Chief cannot see the bot (`server/routes/internal-chief-team.ts:51-53`)
(changed after v0.1.187). The text of
`reset_cloud_computer` also says "from list_bots" (`:231`, `:237`), and
there it is correct: its route still uses `canManage`
(`server/index.ts:9443`). Also, the comment on
`CatalogProfile.board` still says "A Team Cloud with its board on"
(`agents-catalog-profile.ts:27`), but the board has had no switch since
`c01144826` (`server/index.ts:1804`).

## Changes up to `fa1a92378` (after v0.1.187)

Each line number in this section is at `fa1a92378` (2026-11-30, upstream
main). This file was read before at `238f2c67e` (the tag v0.1.187). The
next version, v0.1.188, has no tag and no release. So the Tag column says
"after v0.1.187" for each row. v0.1.188 and v0.1.189 never got a tag. The
first tag that contains `8b5e98b60` and `e8925985e` is v0.1.190
(`git tag --contains`) (changed in v0.1.190). Its note names both: "Board: a
bot can withdraw its own question" and "A Chief of Staff's setup change to a
bot that fewer people can see waits on a card for you."

**The tool list at `fa1a92378`.** No tool is new and no tool is removed. The
catalog still has 83 tools, and the goldens still have 33 profiles. The
fullest golden profile is still `skills+shared+voice+x+team+images+hosting`,
with 70 tools and 76,824 bytes. Only the two profiles with the board change
(`server/drivers/agents-catalog-goldens/profiles.json:1908-1909`,
`:1983-1984`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| `board_update` takes a sixth move, `resume`: the bot that holds an item withdraws its own question and keeps the item. `release` from a question is also open to the holder now. The description adds "resume a question you no longer need". The route answers "Your question is withdrawn and the item is yours again. Carry on and settle it." | `8b5e98b60` | after v0.1.187 | `server/drivers/agents-board-tools.ts:61`, `:67`; `server/routes/board-tools.ts:223`, `:231`; `server/board/state.ts:126-127` | 3.3 (the board row of the v0.1.187 table) |
| The two board profiles grow by 48 bytes each: 74,945 → 74,993 and 59,430 → 59,478. The change is 39 bytes of description and 9 bytes for `,"resume"` in the enum. The two goldens commits only apply this change again after two merges of main | `8b5e98b60`; `49e2e90b2`, `75743e657` | after v0.1.187 | `server/drivers/agents-catalog-goldens/profiles.json:1908-1909`, `:1983-1984` | 3.12 |
| `list_team_setup` lists a bot that some people who see the Chief cannot see as `{ id, section, chiefOfStaff, restricted: true }`, with no name, title or model. The `scope` text of the answer says that a change to such a bot "always waits for the person's approval". The tool description does not change | `e8925985e` | after v0.1.187 | `server/routes/internal-chief-team.ts:51-53`, `:56`; `server/drivers/agents-call.ts:498-499`; `server/drivers/agents-catalog.ts:381-383` | 3.5, and the text "Two texts that send a Chief to the wrong list" |
| For such a bot, `propose_profile`, the default-model proposal, `skill_manage` with `teammates`, `propose_team_setup` (an `update`) and `propose_bot_deletion` give a pending card, also at Full access. Before, they applied at once when `appliesDirectly` allowed it | `e8925985e` | after v0.1.187 | `server/peer-roster.ts:91-97`; `server/index.ts:9059`, `:9072`, `:9078`; `server/team-setup-requests.ts:298-312`; `server/host/teammate-skills-host.ts:151-152` | 3.5 |

No other commit of this group changes this file. The details of the board
move are in [`team-board.md`](team-board.md), and the rule of the Chief is
in [`team-structure.md`](team-structure.md).

**What the model reads.** The words of the tools do not say which bot is
restricted or why. The model learns it only from the answer of
`list_team_setup`: the entry has `restricted: true`, and the `scope` text
explains it. A restricted entry has no `modelSelection`, so a Chief that
proposes a new default model for it does not see the old one. The texts of
`CHIEF_PROFILE_TARGET` and `skill_manage` still tell the model to take the
id "from list_bots", which does not list such a bot (see "Two texts that
send a Chief to the wrong list").

**Lines that moved.** `server/peer-roster.ts` moves by +8 after line 90
(`:248` → `:256`, `:291` → `:299`, `:297` → `:305`, `:326-327` →
`:334-335`, `:384` → `:392`, `:401` → `:409`). `server/index.ts` moves by
−11 between lines 7035 and 15022 (`:9063-9068` → `:9052-9057`, `:9085` →
`:9074`, `:9091` → `:9080`, `:9443` → `:9432`, `:11151` → `:11140`,
`:12725` → `:12714`, `:13011` → `:13000`). `:1804` does not move (at
`54a74441f` it is `:1806`, changed in v0.1.190).
`server/routes/internal-chief-team.ts:50` keeps its number.

## Changes up to `54a74441f` (v0.1.190)

This section covers the range `fa1a92378..54a74441f`. `54a74441f` is the
tag of the release v0.1.190 (2026-12-01). v0.1.188 and v0.1.189 have no
tag, so each commit of the range is in v0.1.190. Three readers read the
diffs of their commits and the changed files: the catalog and the session
budget, the schema fits, and the published pages. The main facts were then
checked at `54a74441f`. This section describes the net change
(`git diff fa1a92378 54a74441f`). A change and its revert are not recorded.
Each line number in this section is at `54a74441f`.

**The tool list at `54a74441f`.** No tool is new and no tool is removed. The
names of each of the 33 golden profiles are the same as at `fa1a92378`
(`profiles.json` and `bridged.profiles.json`, compared by script). Only
`publish_page` changed. Each profile that lists it grows by 42 bytes. That
is 32 of the 33 profiles, all except `default+tools-off`.

| Profile | Tools | Bytes at `fa1a92378` | Bytes at `54a74441f` | At `eb9059671` (changed in v0.1.193) |
|---|---|---|---|---|
| `default` (a Chief) | 57 | 63,257 | 63,299 | 58 tools, 63,964 |
| `non-chief+room` (smallest) | 41 | 48,890 | 48,932 | 42 tools, 49,597 |
| `skills+shared+voice+x+team+images+hosting` (fullest) | 70 | 76,824 | 76,866 | 71 tools, 77,531 |
| `skills+shared+voice+x+team+board` | | 74,993 | 75,035 | 70 tools, 75,700 |
| `default+room+board` | | 59,478 | 59,520 | 52 tools, 60,185 |
| `default+tools-off` (no `publish_page`) | 53 | 58,670 | 58,670 | 54 tools, 59,335 |
| bridged, fullest | 20 | 20,491 | 20,533 | 20 tools, 20,545 |
| bridged, `default+tools-off` (smallest) | 16 | 16,515 | 16,515 | 16 tools, 16,527 |

The changes:

1. **`publish_page` gets the field `visibility`.** The new field is
   `{ type: "string", enum: ["public", "owner"] }`, with no description
   (`server/drivers/agents-pages-tools.ts:29`). It is not required
   (`:31`). `"owner"` keeps the page on this server, and only the person can
   open it (section 3.14). The tool description still says "Publish a page
   you made to a public link anyone with it can open". Only two phrases are
   shorter: "static files and data" and "updates it" (`:19-20`). No other
   text tells the bot when to choose `"owner"`. The bot learns it only from
   the result of a publish (`server/pages/publisher.ts:196-197`).
   - Commits: `135d80979` (the feature, and a longer text), `bf04fad26`,
     `d939e1dde`, `3ac08d25b` (three changes of one sentence, in three
     days), `91a845e9d` (the goldens made again). The commit `3ac08d25b` is
     "the owner-only choice in fewer words, inside the catalog budget".
   - Goldens: `server/drivers/agents-catalog-goldens/full.tools-list.json`
     has the field at `:741-747`. The entry gets 7 lines, so each line
     after `:739` moves by +7 (for example `app_settings` starts at
     `:2574`). `list_bots` (`:226-238`) does not move.
   - The catalog baseline does not change net: `BUDGET_BASELINE` of
     `default` is 62,124 at both commits
     (`server/drivers/agents-catalog-wire.test.ts:97`). The bytes are now
     63,299, 1.9% over it, in the band of 2%. The bridged baseline of
     `default` goes from 18,076 to 18,602
     (`server/drivers/agents-bridge-wire.test.ts:92`). The bridged bytes are
     18,333, so that baseline now has room for growth of other tools.
     (commit `80b69d9d11`) (changed in v0.1.193) At `eb9059671` the
     `BUDGET_BASELINE` of `default` is 63,964, the same as its bytes
     (`agents-catalog-wire.test.ts:99`). The bridged baseline is still
     18,602, over the bridged bytes of 18,345.
   - Release note: "**Published pages can be "Only you":** they stay on
     your server and open only for you." The note does not name the tool
     text.
   - Changelog section 5: repeats "The size of the tool list of one turn".
     The guidance that tells the bot when to choose `"owner"` was cut to
     fit the byte budget.
2. **The Local VM and VPS computer bridges get a share of the session
   budget.** The relay pattern now also matches `container-mcp` and
   `vps-container-mcp` (`server/drivers/session-tool-budget.ts:24`). Before,
   such a bridge was "other": the shares set aside 8,000 bytes for it, but
   its list went to the CLI with no fit. Now it is a relay. On a first
   session it gets a reserve of at least 8,000 bytes (`:79-84`). It records
   its list, and the next session sizes its share from that record
   (`:76-77`). Its share goes in its env (`:103-104`). The bridges already
   read `OMB_TOOL_LIST_SHARE` through `runMcpBridge`
   (`server/mcp-bridge.ts:363`).
   - Commit: `3fa9bc914`.
   - Release note: "Antigravity ... fits the tool budget with a Local VM or
     VPS."
   - Changelog section 5: repeats "The size of the tool list of one turn".
     The fix of v0.1.184 (`b2e662007`, the relayed servers) did not cover
     the computer bridges.
3. **Each array gets `items` on the session share path.** A new
   `withArrayItems` (`server/tool-list-budget.ts:98-111`) gives each array
   with no `items` a type-only `items` from `itemsOf`.
   `withCompactSchemas` now runs it after `compactAdvertisedSchema`
   (`:155-161`). Before, only the collapse of a field that was over the
   budget added `items` (`collapsedField`, `:117-129`). A tool that fit its
   share went out with a bare `{"type":"array"}`, which Gemini refuses. The
   added bytes now count in each share and in the floor (`:218-220`). This
   applies to the agents server (`server/drivers/agents-mcp.ts:23`) and to
   each relay.
   - Commit: `dcb1fdc11` (issue #8103 of the reference).
   - Release note (not proved for this commit): "**Gemini and Antigravity**
     keep MCP tools with unusual schemas".
   - Changelog section 5: repeats "The size of the tool list of one turn"
     and "Sign-in to an engine, and engine CLIs that change". v0.1.186 fixed
     the same rule for a collapsed array (`08fc34c51`, `b66e84ee3`).
4. **The Gemini profile cleans each schema of a person's server.** Two
   commits change `server/tool-schema-profile.ts` (414 → 439 lines). For the
   `gemini` profile only, `geminiSafeSchema` (`:348-353`) removes nine
   annotation keys and each `x-*` key, and puts each local `$ref` in place,
   all or none. Then `withArrayItems` (`:277`) gives each array an `items`.
   These steps do not run on the server's own list: that list goes through
   `fitToolListForBudget` (`:389`), as before. The own catalog has no
   `$ref` (section 3.3.1). The detail is in
   [`custom-mcp-servers.md`](custom-mcp-servers.md).
   - Commits: `6d28d7a72`, `8ad9b18ed`.
   - Release note: "**Gemini and Antigravity** keep MCP tools with unusual
     schemas".
   - Changelog section 5: repeats "The size of the tool list of one turn".
5. **A bot on a server marked local gets the tool bridge.**
   `runsLocalModel` now uses `servesLocalModel({ url, local })`
   (`server/agents-bridge-switch.ts:40-47`). That is
   `config.local === true || onThisNetwork(url)`
   (`server/drivers/openai-compat.ts:125-127`). So an OpenAI-compatible
   server behind a tunnel, with `local: true`, gets `find_tool` and
   `use_tool` when the switch is not set. The gate still uses
   `driverKind === "openai-compat"` (`:46`).
   - Commit: `b14f59343`. Not in the release note.
   - Changelog section 5: "The size of the tool list of one turn" (the
     bridge is the answer of the reference for a local model).
6. **Antigravity starts a new process when the MCP servers change.**
   `restartOnMcpChange: true` (`server/drivers/antigravity.ts:202-204`).
   The comment: "session/resume in a live process keeps the MCP
   registrations it opened first, so a rotated app bearer is still sent
   (HTTP 401) alongside the new one until the process is replaced."
   - Commit: `be32e53f6`.
   - Release note: "Antigravity reconnects when a conversation's tools
     change".
   - Changelog section 5: repeats "Sign-in to an engine, and engine CLIs
     that change".
7. **The keep-alive of the URL form uses one shared timer.** A streamed
   `tools/call` subscribes to `subscribeHeartbeat`
   (`server/routes/own-mcp-http.ts:116-118`; `server/sse-fanout.ts:59`),
   not its own `setInterval`. It skips a response that is destroyed, and it
   unsubscribes at the end (`:119`, `:126-127`). The interval is still
   15 s (`:21`).
   - Commit: `af71d3169`.
   - Release note: "stream keep-alives share one timer."
   - Changelog section 5: "Memory and the number of processes", in a wide
     sense. No problem of this feature is fixed.
8. **A new area: pages that only the owner can open.** `server/pages/`
   gets `owner-files.ts`, `owner-links.ts` and a second store file, and
   `server/routes/published-pages.ts` gets the routes of such a page.
   Section 3.14 has the whole flow.
   - Commits: `135d80979` (the feature), `8128be149` (no reusable secret in
     an address bar), `e180c0399` (the query string kept through the
     redirects), `12f369f2a` (a stopped turn changes nothing, and the cards
     of a switch are kept), `19967f1d1` (the old page is kept when the new
     one cannot be installed), `6e2969fd6` and `cd34fd582` (how the desktop
     app opens the link).
   - Release note: "**Published pages can be "Only you":** they stay on
     your server and open only for you."
   - Changelog section 5: `19967f1d1` repeats "A file written over after a
     failed read" in its write form (the old folder was deleted before the
     new one was in place). `12f369f2a` fixes a case of "The same work done
     or delivered two times, or lost" (the cards of a switched page) and of
     "A secret or an access right in the wrong place" (a stopped turn could
     still change a page).

**Net zero in the range.** These commits came and went in the range, so
they are not changes. The problems that they tried to fix are still in the
code at `54a74441f`. The plan uses them as evidence.

- The pull request #7853 of the reference (`a7adf58a4`, `63292208c`,
  `7073221ea`, `da551afba`, `abc3a6176`, `d863a4b5e`, and the train fix
  `defb4366d`) was merged and then reverted whole by `5e834000d`: "its own
  tool-budget and coordination tests fail in CI". It did three things:
  1. a list over its share left out its least important tools itself, and
     never `coordinate_bots`, `assignment_status`, `list_bots`,
     `list_room_targets`, `post_to_thread` or `tool_result_read`;
  2. a turn line "[Tools left out]" named the tools that a session does not
     list;
  3. `assignment_status` read a long result of a teammate to its end with
     `tool_result_read`.

  At `54a74441f` none of this is in the code. `PROTECTED_TOOLS` is still
  the six tools of section "Changes up to `238f2c67e`"
  (`server/tool-list-budget.ts:43`), without `list_bots`. (commit
  `fae1b3d895`) (changed in v0.1.193) At `eb9059671` the list has ten
  tools (`:44-47`), and `list_bots`, `assignment_status` and
  `tool_result_read` are still not in it. A list that
  cannot fit keeps each tool at its shortest
  (`fitToolListToShare`, `:227-239`). Then the CLI leaves out its largest
  tools with no error, and only a server log line says so
  (`server/drivers/session-tool-budget.ts:90-92`). `assignment_status`
  showed at most the first 2,000 characters of a result, marked "(first
  part)", and gave no way to read the rest
  (`server/drivers/agents-call.ts:81`, `:103`). Since v0.1.196 it shows
  the whole result (item 1 of the section of batch 23). The runtime keeps
  at most 12,000 characters of a result (`server/runtime/runtime.ts:55`
  at `68e42e6e61`).
- The port of #4940 (`42287c2cb`, `26fc11f96`) was dropped by
  `658ee0755`: "the tool-name change is bundled into app-host.html, which
  then needs a rebuild". It made a blank optional id mean "not given". At
  `54a74441f` a blank `""` still counts as given
  (`packages/phone-protocol/src/agents-tool-names.ts:8`). So `show_html`
  with `app_id: ""` becomes the old name `update_html` and is refused:
  "app_id: is required, the id show_html returned."
  (`packages/phone-protocol/src/app.ts:475-476`). `dropBlankArguments`
  drops a blank only for the keys in its list, and `app_id` is not one
  (`server/drivers/agents-blank-arguments.ts:10-16`).

**Owned commits that change no fact of this file:** `19f7c6d43` (the
server bundle is split into chunks; `scripts/bundle-server.mjs` is now 217
lines), `458856dc8`, `eb65d5d8c` (the Local VM text input),
`e7d05507d` (`/new` in the composer), and `0b5948099` (two rows of
`CONTRIBUTING.md`).

**Lines that moved.**

- `server/tool-list-budget.ts` (245 → 264 lines): lines up to 97 do not
  move, 98-140 move by +15, and from 142 on by +19. So `descriptionLevelFor`
  `:170-188` → `:189-207`, `fitToolListToShare` and `toolsForShareProfile`
  `:208-235` → `:227-254`, the cache `:237-238` → `:256-257`. `:1-9`,
  `:17`, `:20-30` and `:43-49` do not move.
- `server/tool-schema-profile.ts` (414 → 439): `fitToolListForBudget`
  `:364-414` → `:389-439`, its six steps `:389-396` → `:414-421`. `:30` and
  `:55` do not move.
- `server/routes/own-mcp-http.ts` (128 → 132): +1 after line 12. So
  `MAX_PENDING` `:18` → `:19`, `KEEPALIVE_MS` `:20` → `:21`, `streams`
  `:37-41` → `:38-42`, the `Bearer` check `:61-62` → `:62-63`, the route's
  `tools/list` with any token `:61-66` → `:62-67`.
- `server/drivers/antigravity.ts`: +3 after line 201. So `:216-218` →
  `:219-221`.
- `server/index.ts` (15,200 → 15,157) moves by a different number in each
  part. Checked by search: `:1804` → `:1806`, `:9052-9057` → `:9047-9052`,
  `:9074` → `:9069`, `:9080` → `:9075`, `:9432` → `:9426`, `:11140` →
  `:11130`, `:12714` → `:12705`, `:13000` → `:12991`.
- `server/drivers/chat-mcp-tools.ts` changed in the range (`d92aa550c`,
  the start time of an npx or uvx server, and `05f3a389a`). No reader of
  this update owns those commits. The cites of this file move by +3 to +6:
  `:83` → `:86`, `:98-100` → `:101-103`, `:117` → `:123`, `:584-585` →
  `:590-591`.
- `server/drivers/agents-call.ts` did not change. An older drift was found:
  section 3.5 cites `:217`, `:218`, `:219-220` and `:968`. At both
  `fa1a92378` and `54a74441f` they are `:216`, `:217`, `:218-219` and
  `:972`.

## Changes up to `b73c43d5e` (v0.1.192)

This section covers the range `54a74441f..b73c43d5e`. `b73c43d5e`
(2026-12-02) is the merge of the release branch v0.1.192. Each commit
below is first in v0.1.192 (`git tag --contains`). No tag v0.1.191 exists.
`announcements/releases.json` at `b73c43d5e` stops at 0.1.187, so no
release note names these changes. One reader read the teammate skills
part of `801c1ff7f` whole, and the diff of `server/index.ts` of the range.
Each line here is at `b73c43d5e`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A new flag `OMB_TEAMMATE_SKILLS`. It is `"0"` when the server setting `teammateSkills` is `off`, else `"1"`. With `"0"`, a Chief's `skill_manage` loses the action `teammates`, the field `changes` and their sentence. The other Chief tools stay | `801c1ff7f` | v0.1.192 | `server/agents-turn.ts:20-23`, `:55`; `server/drivers/agents-catalog-profile.ts:23-24`, `:62`; `server/drivers/agents-catalog.ts:901-911`; `server/index.ts:1802-1803` | 3.3, 4 |
| The URL form and the bot box carry the new flag | `801c1ff7f` | v0.1.192 | `server/drivers/agents-mcp-env.ts:9`; `server/bot-box/env.ts:29` | 3.4.1 |
| A new golden profile `skills+teammates-off`: 65,722 bytes and 59 tools in `profiles.json`, 18,360 bytes and 18 tools in `bridged.profiles.json`. No other profile changed | `801c1ff7f` | v0.1.192 | `server/drivers/agents-catalog-goldens/profiles.json:2099-2163`; `bridged.profiles.json:806-829`; `server/drivers/agents-catalog-wire.test.ts:76-77`, `:132`, `:236`, `:393-405`; `server/drivers/agents-bridge-wire.test.ts:78`, `:126` | 3.12 |

1. **How the flag is made.**
   1. `agentsIntegration` puts the setting into the facts of the host at
      the start of each turn: `teammateSkills: liveTeammateSkillsMode()`
      (`server/index.ts:1802-1803`).
   2. `agentsServerEnv` writes `OMB_TEAMMATE_SKILLS: flag(host.teammateSkills
      !== "off")` (`server/agents-turn.ts:55`). So `apply` and `ask` both
      give `"1"`. `ask` does not change the tool list.
   3. `catalogProfileFromEnv` reads `env.OMB_TEAMMATE_SKILLS !== "0"`
      (`server/drivers/agents-catalog-profile.ts:62`). An absent flag
      means on, as for workflows, memory and the local VM.
   4. The catalog now has one function, `withoutTeammates`, for the
      `skill_manage` of a bot that may not change teammates. It removes
      the field `changes`, the enum value `teammates` and the sentence
      `CHIEF_SKILLS_TARGET` (`server/drivers/agents-catalog.ts:901-907`).
      A Chief with the flag `"0"` gets it (`:908-909`). A bot that is not
      a Chief gets it as before (`:911`).
2. **What the bytes show.** The profile `skills` has 66,110 bytes and 59
   tools. `skills+teammates-off` has 65,722 bytes and the same 59 tools,
   388 bytes less (`profiles.json:2099-2100`). Its `skill_manage` is the
   same JSON as the one of `skills+non-chief`, and each other tool is the
   same as for a Chief (`server/drivers/agents-catalog-wire.test.ts:393-405`).
   In the bridged list the two profiles have the same 18,360 bytes,
   because `skill_manage` is not in the short list
   (`bridged.profiles.json:806-807`). There the change shows only through
   `find_tool`.
3. **The cache of the prompt.** The comment of `server/agents-turn.ts:1-4`
   says that a tool that changes between two turns of one conversation
   "would re-bill the whole conversation at the uncached price". The
   comment of `AgentsConversation` says: "A settings change may change
   them" (`:10`). So a change to
   or from `off` changes the schema of the Chief's `skill_manage`, and
   each Chief conversation pays the uncached price one time at its next
   turn. Read from the code. Nobody measured it.
4. **A turn and the setting.** The flag is fixed for the turn. The route
   reads the setting again at each call (`server/index.ts:11126`). So the
   list can show `teammates` while the route refuses it, and the reverse.
   The comment of `agentsIntegration` covers this: "Only advertises the
   tools; the routes behind them refuse regardless." (`:1801`). The host
   rules are in [`team-structure.md`](team-structure.md).
5. **A Skill Burger replay mints a turn bearer.** Commit `9c1c3062a`,
   which another reader owns. The record of a turn bearer has a new
   optional field `replay?: true`. The comment says: "minted by the server
   for a Skill Burger replay of this turn's computer: the gate count and
   journals leave it out" (`server/index.ts:1588`). Only the field was
   read for this file.
6. **Problems of `changelog.md` section 5.** "The size of the tool list of
   one turn": the flag makes the list smaller by 388 bytes. Item 3 is a
   cost of the switch. No release text yet (v0.1.192).

**Lines that moved.** Each line was found by its text at `b73c43d5e`.

- `server/agents-turn.ts` (135 → 138): +1 after line 7, +1 at line 20
  (the comment of `host`), +1 after line 52. So, from `54a74441f` (the
  same at `238f2c67e`): `:21` → `:23`, `:24-32` → `:26-34`, `:28` →
  `:30`, `:36-60` → `:38-63`, `:48` → `:50`. `:1-4` does not move.
- `server/drivers/agents-catalog-profile.ts` (72 → 75): +2 after line 22,
  +1 after line 59. So `:23` → `:25`, `:27` → `:29`, `:27-28` → `:29-30`,
  `:62` → `:65`. At `b73c43d5e` the interface is `:7-48` and
  `catalogProfileFromEnv` is `:51-75`. The body cites `:7-44` and `:46-69`
  at `eee23ebbe`.
- `server/drivers/agents-catalog.ts` (914 → 917): lines up to 900 do not
  move, so `:885` stays. `ROLE_TOOLS` `:901` → `:908`. The strip of a
  non-Chief `skill_manage`, `:904-907` at `238f2c67e` and `54a74441f`, is
  now `withoutTeammates` at `:901-907`. `:913-914` → `:916-917`.
- `server/drivers/agents-mcp-env.ts` (13 lines): line 9 changed in place.
  No line moved.
- `server/request-auth.ts` (785 → 786): +1 after line 523 (`66687f49f`).
  So `:552-559` → `:553-560`. `:76-78` and `:320` do not move.
- `server/drivers/agents-catalog-wire.test.ts` (508 → 526): `:97` →
  `:99`. `server/drivers/agents-bridge-wire.test.ts` (408 → 410): `:92` →
  `:93`.
- `profiles.json` (2,099 → 2,164) and `bridged.profiles.json` (806 → 830):
  only the new profile is added at the end. No line moved.
- `server/index.ts` (15,157 → 15,153): lines 1402 to 1407 at `54a74441f`
  became two lines (`0e546223d`). Each line after 1407 is 4 lower. The
  citations at `54a74441f` in this file move: `:1806` → `:1802`,
  `:9047-9052` → `:9043-9048`, `:9069` → `:9065`, `:9075` → `:9071`,
  `:9426` → `:9422`, `:11130` → `:11126`, `:11922` → `:11918`, `:12705` →
  `:12701`, `:12752` → `:12748`, `:12991` → `:12987`. The citations at
  older commits were not found again.

## Changes up to `eb9059671` (v0.1.193)

This section covers the range `b73c43d5e..eb9059671`. `eb9059671`
(2026-12-03) is the tag commit of v0.1.193. `git tag --contains` gives
v0.1.193 for each commit below. `announcements/releases.json` at
`eb9059671` stops at 0.1.187, so no release note names these changes. One
reader read the two commits of this feature whole (`80b69d9d11`, the draft
block, and `fae1b3d895`, "Train Y2"), and the diffs of
`server/drivers/antigravity-acp.ts` and `server/drivers/antigravity.ts`.
Each line here is at `eb9059671`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A new agents tool `show_draft`. It takes `{ text, title? }`, with `text` required and `additionalProperties: false`. The schema gives no length limit. It is in `CORE_TOOLS`, so each profile lists it, rooms too | `80b69d9d11` | v0.1.193 | `server/drivers/agents-widget-tools.ts:18-31`; `server/drivers/agents-chat-card-tools.ts:6`; `server/drivers/agents-catalog.ts:338`; `server/drivers/agents-tool-groups.ts:31` | 3.3, 3.5 |
| The proxy sends `show_draft` to the card route `/api/internal/options-card` | `80b69d9d11` | v0.1.193 | `server/drivers/agents-call-cards.ts:11`, `:47-54`, `:73`; `server/index.ts:12812-12829`; `server/chat-widgets.ts:146` | 3.5 |
| Each of the 34 golden profiles gets 1 tool and 665 bytes. Each bridged profile gets 12 bytes. `BUDGET_BASELINE` moves by hand for most profiles | `80b69d9d11` | v0.1.193 | `server/drivers/agents-catalog-goldens/profiles.json`; `bridged.profiles.json`; `server/drivers/agents-catalog-wire.test.ts:98-133` | 3.3.3, 3.12 |
| `PROTECTED_TOOLS` has 10 names, not 6. The new names are `request_credential` and the three connected-apps entry tools `COMPOSIO_SEARCH_TOOLS`, `COMPOSIO_MULTI_EXECUTE_TOOL`, `COMPOSIO_MANAGE_CONNECTIONS` | `fae1b3d895` | v0.1.193 | `server/tool-list-budget.ts:41-47` | 3.3, 3.9 |
| `fitToolSchema` gets the option `keep`. A kept tool that fits in no form stays at its top-level fields, not dropped. The per-tool fit of an MCP server gives `keep` to each name in `PROTECTED_TOOLS` | `fae1b3d895` | v0.1.193 | `server/tool-schema-profile.ts:355-357`, `:383-387`; `server/mcp-tool-schema.ts:116-118`, `:129` | 3.3 |
| On the chat driver, a required server (agents or a Local VM) that the tool limit leaves with no tools stops the turn with an error | `fae1b3d895` | v0.1.193 | `server/drivers/chat-mcp-tools.ts:720-723` | 3.9 |
| On the chat driver, a timeout of a tool that its server marks read-only keeps that server for the turn | `fae1b3d895` | v0.1.193 | `server/drivers/chat-mcp-tools.ts:76`, `:277`, `:321`, `:676`, `:926-929` | 3.5 |
| The native Antigravity CLI: the cited lines move. The client name is now `ACP_CLIENT_INFO`, and a CLI that is too old is refused | `f17564b6d2`, `ac1c8436d6` | v0.1.193 | `server/drivers/antigravity-acp.ts:773-784`; `server/drivers/antigravity.ts:199`, `:214-216` | 3.3, 3.4.1 |

1. **`show_draft`, the tool.**
   1. The description says: "Show text you wrote for the person to reuse
      (a post, a message, a bio, copy) as a block in this chat they can
      edit in place, save, copy or move into their message box. ... Their
      saved edits replace `text`; read the conversation for their version.
      Never put secrets in it. In rooms it is view-only."
      (`server/drivers/agents-widget-tools.ts:21`).
   2. The proxy refuses an empty `text` itself. Then it posts
      `{ tool: "show_draft", text, title? }` to the card route
      (`server/drivers/agents-call-cards.ts:47-50`). The answer is "Shown
      as draft <id>. The person can edit, save, copy or use it; their saved
      version is the one in the conversation." A masked secret adds one
      more sentence (`:52-53`).
   3. The server limits `text` to 100,000 characters and `title` to 200
      (`DRAFT_BLOCK_LIMITS`, `packages/phone-protocol/src/draft-block.ts:18`).
      The schema and the description do not give these limits. The model
      learns them only from a refusal (`server/draft-block.ts:18-23`).
   4. The block, its save route and its rules are in
      [`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md),
      section "Changes up to `eb9059671` (v0.1.193)".
2. **What the bytes show.** The golden files at `b73c43d5e` and
   `eb9059671` were compared by script. Each of the 34 profiles gets
   `show_draft` and 665 bytes. Each bridged profile keeps its tool count
   and gets 12 bytes (the `find_tool` text names one more tool).

   | Profile | Tools and bytes at `b73c43d5e` | At `eb9059671` | `BUDGET_BASELINE` at `eb9059671` |
   |---|---|---|---|
   | `default` (a Chief) | 57, 63,299 | 58, 63,964 | 63,964 (62,124 at `b73c43d5e`) |
   | `non-chief+room` (smallest) | 41, 48,932 | 42, 49,597 | 49,597 |
   | `default+room` | 48, 57,480 | 49, 58,145 | 58,145 |
   | `default+room+board` | 51, 59,520 | 52, 60,185 | 59,189 (+1.68 %) |
   | `skills+shared+voice+x+team+images+hosting` (fullest) | 70, 76,866 | 71, 77,531 | 76,809 (+0.94 %) |
   | `default+tools-off` | 53, 58,670 | 54, 59,335 | |
   | bridged `default` | 18, 18,333 | 18, 18,345 | 18,602 (not changed) |

   The commit moves the baseline of most profiles to the new bytes. Some
   profiles keep an old baseline because they are still in the band of
   2 %. A new core tool costs each role and each room its full bytes,
   because no group switch can turn off a core tool.
3. **Ten protected tools.** The comment says: "`request_credential` is
   how a bot reads a Vault secret and how any engine asks for a missing
   key, and the connected-apps entry tools are the only way to search and
   run an app action" (`server/tool-list-budget.ts:41-43`). The commit
   message names PR #7579 and PR #7717 ("entry tools never dropped").
   `list_bots`, `assignment_status` and `tool_result_read` are still not
   protected. `fitToolListToShare` is not changed: a list that cannot fit
   makes each protected tool smaller still (`:238-239`). Then the CLI
   leaves out its largest tools with no error.
4. **`keep` in the per-tool fit.** `fitToolList` of
   `server/mcp-tool-schema.ts` fits each tool of an MCP server to a
   provider's limit for one tool. Before this commit, a tool that did not
   fit in any form was dropped. Now a tool whose bare name is in
   `PROTECTED_TOOLS` is kept at its top-level fields when the profile has
   a list budget (`maxListBytes`), or when its top-level form fits
   (`server/tool-schema-profile.ts:383-387`). The comment says: "A profile
   with a hard per-tool limit refuses the whole request over it, so a kept
   tool still has to fit; a soft list budget can carry it" (`:384-385`).
   The log line then says "it is kept whatever its size"
   (`server/mcp-tool-schema.ts:129`).
   - The match is by the bare tool name. It is not by the server. The
     chat driver runs `fitToolList` on each server that it mounts, the
     person's own servers too (`server/drivers/chat-mcp-tools.ts:663`), and
     `server/mcp-gate.ts:415` runs it in each gated server. So a tool of
     the person's own server with the name `trigger` or `attach_file` is
     kept too. Read from the code. No test was read for this case.
   - The other files of this change (`mcp-tool-schema.ts`,
     `mcp-gate.ts`) belong to the MCP research files.
5. **A required server with no tools.** In `layout`, after the tool limit
   gives each server its share, a server with `required` that gets 0
   tools now throws "The model's N-tool limit leaves no tools for the
   agents server" (or "Local VM"), when the turn has no tool scope
   (`server/drivers/chat-mcp-tools.ts:720-723`). The other servers still
   get 0 with only a log line (`:724-726`). Before, the turn started with
   no agents tools. This adds to section 3.9, step 3.
6. **A read-only timeout keeps the server.** The chat driver now keeps
   `readOnly` on each listed tool. The value comes from the MCP annotation
   `readOnlyHint` of the server (`server/drivers/chat-mcp-tools.ts:76`,
   `:676`). When a call of such a tool times out, the server is not
   required, and the turn is not stopped, the server stays for the turn.
   The result says "the call's outcome was not confirmed: check the state
   it would have changed before trying again" (`:926-929`). The commit
   message names PR #5533 and PR #5155.
   - Before this change, each failure that was not a refusal closed the
     server. The comment of that rule is still in the same function: "Any
     other failure ends that server for this turn, so a call whose outcome
     is uncertain can't run twice on it" (`:934-935`). The new branch
     comes before it and trusts a hint of the server.
   - The reference has a rule for its own agents tools: "Names, prefixes
     or third-party annotations alone must never grant read access"
     (`server/agent-tool-policy.ts:1-2`). That rule is about access, not
     about a retry. But it shows that the reference does not trust a
     third-party annotation in another place.
7. **Provider context without citation markers.** `withoutCitationMarkers`
   (`src/lib/citations.ts:144`) now removes the citation markers from the
   text that goes to a provider (`server/delta-context.ts:3`, `:30`;
   `server/turn-context.ts:1`, `:61`, `:65`, `:79-80`; `server/replies.ts:3`,
   `:11`). This is for the context research files. It does not change a
   tool.
8. **The native Antigravity CLI.** `f17564b6d2` sends `ACP_CLIENT_INFO` as
   the client name, removes `antigravityClientInfo`, and sets
   `AGY_CLI_DISABLE_AUTO_UPDATE` to `"true"`. `ac1c8436d6` adds
   `refuseAntigravityTooOld`. The check of "Antigravity ACP Server" and
   the session budget do not change. Only their lines move (below).
9. **Problems of `changelog.md` section 5.**
   - "The size of the tool list of one turn": `show_draft` adds 665 bytes
     to each profile, and the baseline moved by hand again (repeats). The
     protected entry tools are a partial fix for the native Antigravity
     CLI (PR #7579).
   - "The same work done or delivered two times": `show_draft` has no
     idempotency key (repeats; see chat-widgets-and-proposals.md). The
     read-only timeout lets a model call a tool again on the same server
     after an unknown outcome. It trusts the server's hint for that.
   - "A turn or a wait that does not end", or "one slow part blocks the
     others": a read-only timeout no longer removes all tools of that
     server for the rest of the turn (fixes, in part).
   - A part of `fae1b3d895` gives the Antigravity plan usage a "stale" row.
     `3d08bc5a9c`, on a parallel branch, deletes those files. At
     `eb9059671` the net change is zero ("A feature added, then removed").
     That part is for the usage research files.

**Corrections of older lines.** Each corrected line in the sections
below has the mark "(changed in v0.1.193)".

- "Changes up to `238f2c67e`", the second fit of the native CLI: six
  protected tools are now ten, and the lines of `antigravity-acp.ts` and
  `tool-list-budget.ts` move.
- The table of "Changes up to `238f2c67e`", the row of the session
  budget: "Six tools shrink last" is now ten.
- The text after "Changes up to `fa1a92378`" that says
  `PROTECTED_TOOLS` is "still the six tools": true at `54a74441f`, not at
  `eb9059671`.
- The tables of tool counts and bytes in "Changes up to `54a74441f`" and
  in 3.3.3 get a column at `eb9059671`.
- The baseline notes in "Changes up to `54a74441f`" and in section 9.
- Section 3.4.1, the native Antigravity CLI: the lines of
  `antigravity.ts`.
- Section 3.9, step 3: the new error of a required server.

**Lines that moved.** Each line was found by its text at `eb9059671`.

- `server/tool-list-budget.ts` (264 → 268): +4 after line 42. So
  `PROTECTED_TOOLS` `:43` → `:44-47`, `withArrayItems` `:98` → `:102`,
  `collapsedField` `:117` → `:121`, `withCompactSchemas` `:155` → `:159`,
  `descriptionLevelFor` `:189` → `:193`, `fitToolListToShare` `:227-239`
  → `:231-243`, `toolsForShareProfile` `:242` → `:246`, the cache `FITTED`
  `:257` → `:261`. `:1-9`, `:17` and `:20-30` do not move.
- `server/tool-schema-profile.ts` (439 → 444): +1 after line 354, +4
  after line 381. The six steps of the Gemini fit are at `:419-426`
  (`:414-421` at `54a74441f`). `:30`, `:55` do not move.
- `server/drivers/chat-mcp-tools.ts` (991 → 1000): +1 after line 75, +1
  after line 318, +3 after line 718, +4 after line 920.
  `AGENTS_STARTUP_MS` `:86` → `:87`, the line about `ask_user` `:123` →
  `:124`, the push of `composio` and `own_apps` `:590-591` → `:592-593`.
  The older citations `:83`, `:98-100`, `:117`, `:519-537`, `:555`,
  `:584-585`, `:604`, `:681` were made at older commits. This update did
  not find them again.
- `server/drivers/antigravity-acp.ts`: the comment on the 5-second window
  `:785-788` → `:773-776`, the check of "Antigravity ACP Server" `:790` →
  `:778`, `antigravityCliToolBudget` → `:782-784`. So `:789-797` →
  `:773-784`.
- `server/drivers/antigravity.ts`: `restartOnMcpChange` `:204` → `:199`.
  `ownMcpOverHttp`, `takesUnadvertisedHttpMcp` and `sessionToolBudget`
  `:219-221` → `:214-216`.
- `server/drivers/claude.ts`: `:960` does not move.
- `server/index.ts` (15,153 → 15,152): `:1588` → `:1589`, `:1802-1803`
  → `:1803-1804`, `:9043-9048` → `:9041-9046`, `:9065` → `:9063`,
  `:9071` → `:9069`, `:9422` → `:9419`, `:11126` → `:11125`, `:11918` →
  `:11917`, `:12701` → `:12700`, `:12748` → `:12747`, `:12987` →
  `:12986`.

## Changes up to `26a102f16` (v0.1.195)

This section covers the range `eb9059671..26a102f16`. `eb9059671` is the
tag v0.1.193, and `26a102f16` is the tag v0.1.195 (2026-12-05). v0.1.194 is
between them. This update read the owned commits `dfd5e0fe70`,
`ff7d63f23e`, `9e01df713d`, `d8b0e70322`, `b4ea309a70`, `4a7f44ee7c`,
`3e59e2965b` and `b13a408317` whole (backend files), and the diff of each
cited file that the range changes. Each line here is at `26a102f16`.

Release notes:

- v0.1.194: "Bots can forget a wrong team memory, with Undo (or your OK on
  a Cloud)."
- v0.1.194: "OpenAI-compatible chat models show the tool-limit notice only
  when the model reaches for a tool the limit left out."
- v0.1.195: "Tool search on every engine except Antigravity and other ACP
  engines, so a bot with many tools reaches all of them instead of having
  some cut off."

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| One tool menu for the chat driver, Pi and Codex on a plan: the core first, then the servers the bot used, then the smallest; the rest behind one tool search | `dfd5e0fe70` | v0.1.195 | `server/mcp-tool-menu.ts:1-71`; `server/drivers/chat-mcp-tools.ts:103`, `:631`, `:642-654`; `server/drivers/pi-mcp-extension.ts:32`, `:772-773`, `:807-846`; `server/drivers/pi-mcp-servers.ts:17`, `:23-24`; `server/drivers/codex-tool-search.ts:19-37` | 3.4, 3.9 |
| The use of each server and tool by each bot is kept in `<data>/tool-usage.json` | `dfd5e0fe70` | v0.1.195 | `server/tool-usage.ts:18-30`, `:83-141`; `server/index.ts:6392`; `server/drivers/codex.ts:978` | 3.9, 4 |
| The tool-limit notice waits until the model calls a tool that the turn did not list | `6315200f50` | v0.1.194 | `server/drivers/openai-chat.ts:566`, `:632`, `:844-847`; `server/drivers/chat-mcp-notices.ts:7-31` | 3.9 |
| `propose_team_memory` takes `action: "forget"` | `d8b0e70322`, `b4ea309a70` | v0.1.194 | `server/drivers/agents-catalog.ts:717-733`; `server/drivers/agents-team-memory-tool.ts:1-47`; `server/team-memory-requests.ts:99-138`; `server/team-memory.ts:309-335`; `server/index.ts:13159-13175` | 3.3, 3.5 |
| Text cut to keep the fullest Gemini list under 56,000 bytes | `ff7d63f23e`, `9e01df713d` | v0.1.194 | `server/drivers/agents-catalog.ts:719`, `:756`, `:776` | 3.3, 3.12 |
| Two last steps of the Gemini fit: short words for media tools, then no top-level `additionalProperties: true` | `a4f3367465` | v0.1.194 | `server/tool-schema-profile.ts:392-470`, `:439-461`; `server/drivers/agents-media-short-descriptions.ts:1-20` | 3.3 |
| `skill_manage` joins `PROTECTED_TOOLS` (11 names), the hot tools of the bridge and the Claude deferred list | `c9de4d9379` | v0.1.194 | `server/tool-list-budget.ts:44-47`; `server/drivers/agents-bridge.ts:52`; `server/drivers/agents-claude-defer.ts:9-12` | 3.3, 3.8 |
| `generate_video` and `generate_speech` join `CORE_TOOLS` | `a4f3367465` | v0.1.194 | `server/drivers/agents-tool-groups.ts:36` | 3.3 |
| The `mcpServers` field of the bot update of the agents tool takes up to 100 names | `b13a408317` | v0.1.195 | `server/drivers/agents-catalog.ts:417` | 3.3 |
| The goldens: 36 profiles, `request_credential` lists `minimaxApiKey` | `4a7f44ee7c`, `3e59e2965b`, `050fa0d84b` | v0.1.194, v0.1.195 | `server/drivers/agents-catalog-goldens/profiles.json`, `bridged.profiles.json`; `server/drivers/agents-catalog-wire.test.ts:102-103` | 3.12 |

1. **The tool menu** (`dfd5e0fe70`).
   - `planToolMenu` lists every tool when the count fits the limit and the
     tools outside the core fit the context share
     (`server/mcp-tool-menu.ts:45-50`).
   - The context share is a tenth of the context window, at 4 characters
     for each token, and at most 100,000 characters (`:9-10`, `:36-39`).
     An unknown window counts as 128,000 tokens (`:11`). The comment says
     that Claude Code starts its own tool search at the same tenth (`:8`).
   - Else the menu keeps 3 places for `search_tools`, `describe_tool` and
     `call_tool` (`:7`, `:52`). The core servers come first, by their rank.
     A core server that does not fit is listed in part (`:55-58`).
   - Then the other servers come by recent use, then by size, smallest
     first. Each is listed whole or not at all (`:59-69`). (Changed after
     v0.1.198: on the chat driver, the pinned servers are now first. See
     item 1 of "Changes
     up to `551b3a887f` (v0.1.199 and after)".) Each tool that
     is not listed goes behind the search: "Nothing is ever left out"
     (`:1-3`).
2. **The tool search on each engine.**

   | Engine | Search | Budget | What is cut or searched first |
   |---|---|---|---|
   | Chat driver | our search (`mcp_search_tools` and so on) | 128 tools less `ask_user` and the stand-in, and a tenth of the context (`server/drivers/chat-mcp-tools.ts:642-644`) | Core: agents (rank 0), a required Local VM (1), `computer`, `browser`, `composio`, `own_apps` (2) (`:103`, `:631`). Built-ins past the limit are now searched, not cut (`:650-654`). A required server with 0 tools still stops the turn (`:648-649`) |
   | Pi | our search, under the server name `mcp` | 128 less 8 own tools of Pi = 120, and a tenth of the context (`server/drivers/pi-mcp-servers.ts:17`, `:23-24`) | Core: agents (0), `computer` (1), `browser`, `composio`, `own_apps` (2). A person's server is never core (`server/drivers/pi-mcp-extension.ts:32`, `:772-773`) |
   | Codex on a ChatGPT plan or a direct endpoint | our search in the remote proxy, or in a gate for a command server | no count; a tenth of the context, measured from the lists that the servers recorded last time (`server/drivers/codex-tool-search.ts:27-31`) | Core: agents, `computer`, `browser`, `composio`, `own_apps` are never searched (`:19`). A server left out of the menu searches from the start (`always`); a server with no record searches only when it alone is too big (`:1-4`, `:32-36`) |
   | Codex with its hosted tool search | the hosted `tool_search` of Codex | no change | no change |
   | Claude Code | its own ToolSearch; the deferred agents tools | no change | `skill_manage` is now deferred too (`server/drivers/agents-claude-defer.ts:9-12`) |
   | ACP engines (and the SDK coding engine, which gets the ACP form) | none | a limit learned from a refusal, less 32 own tools (`server/drivers/acp/core.ts:888`; `server/tool-count-limit.ts:118-120`) | each server is cut to its share, by prefix (`server/drivers/turn-mcp.ts:68`, `:71-90`) |
   | Native Antigravity CLI | none at `26a102f16`. After v0.1.198, a relay of the person's own server can go to a search (see "Changes up to `741b0e8684` (after v0.1.198)") | a session budget of 55,000 bytes (`server/tool-list-budget.ts:17`) | the share steps, with 11 protected tools |
   | Muse Code | none | no count is given (`server/drivers/muse-code.ts:545`) | nothing |

   - The search of one server (more than 40 tools or 100,000 characters)
     does not change (`server/mcp-directory.ts:19`, `:21`, `:46-54`).
   - The gate pages a long `tools/list` up to 100 pages to build its
     catalog (`server/mcp-gate.ts:302`, `:432`). "Once searched, always
     searched" holds for the gate too (`:303-305`, `:467`).
3. **The use of each tool** (`server/tool-usage.ts`, 150 lines, new).
   - The file is `<data>/tool-usage.json`, mode 0600 (`:30`, `:71`). It
     holds, for at most 1,000 bots, at most 100 servers and 200 tools
     each, a count and the time of the last call (`:11-20`).
   - A call counts half after a week, and 0 after 30 days (`:23-26`,
     `:115-119`). The save waits 2 s after a change (`:21`, `:94`).
   - A conversation keeps the order that its first turn read, so its tool
     list does not change in the middle (`:129-141`). That order is in
     memory only, for 500 conversations (`:27`, `:33`).
   - The host counts each finished tool step (`server/index.ts:6392`).
     Codex counts each MCP call, also a call through `call_tool`
     (`server/drivers/codex.ts:978`).
4. **The notices** (`6315200f50`, `dfd5e0fe70`). The notices of the chat
   driver moved to `server/drivers/chat-mcp-notices.ts` (66 lines). The
   person sees the menu lines only when the model calls a tool that the
   turn did not list, one time each turn (`server/drivers/openai-chat.ts:566`,
   `:844-847`). The words are now "... up front this turn; the rest are
   reached through the tool search." and "To keep the tool list short, the
   tools of ... are reached through the tool search this turn."
   (`server/drivers/chat-mcp-notices.ts:10`, `:25`).
5. **The budgets and the fit.**
   - The `gemini` profile (Gemini CLI and Antigravity): 2,000 bytes for one
     tool and 56,000 bytes for the list (`server/tool-schema-profile.ts:32`).
   - The six steps of the list fit are at `:425-432`. Two steps are new
     after them (`a4f3367465`):
     1. A media tool (`generate_video`, `generate_image`, `edit_image`,
        `generate_speech`) gets its short words, one tool at a time
        (`:439-448`). The short form is keyed by the full text, so a tool
        of another server with the same name is never shortened
        (`server/drivers/agents-media-short-descriptions.ts:14-20`).
     2. A top-level `additionalProperties: true` is left out, one tool at
        a time (`server/tool-schema-profile.ts:450-461`).
   - The text cuts of `ff7d63f23e` and `9e01df713d`: the message says that
     the fullest list of a Team Cloud fitted to Gemini came to 56,064
     bytes, over 56,000. The commits shorten the words of `skill_manage`
     and `propose_team_memory` (`server/drivers/agents-catalog.ts:719`,
     `:756`, `:776`). The budget does not change.
   - `PROTECTED_TOOLS` has 11 names, with `skill_manage`
     (`server/tool-list-budget.ts:44-47`).
6. **Team memory: forget** (`d8b0e70322`, `b4ea309a70`).
   - The tool: `propose_team_memory` gets `action` with the values `save`
     and `forget`, with no words of its own (`server/drivers/agents-catalog.ts:724`).
     The schema still requires `kind`, `name` and `detail` (`:731`). The
     message of `b4ea309a70` says that this costs 65 bytes in each
     profile, not 188.
   - The arguments: `forget`, `remove` and `delete` all mean forget
     (`server/drivers/agents-team-memory-tool.ts:7`, `:9-13`). A forget
     needs the key, or the kind and the name (`:24-28`). The call path
     accepts a key alone, but the schema asks for all three (derived).
   - What it can forget: the first accepted entry of the bot's own team
     with that key, else with that kind and name (`server/team-memory.ts:309-317`).
     The search does not read the source bot of the entry (`:23-31`) or
     its `pinned` mark (`:35`). So a bot can forget an entry that another
     bot saved, or a pinned entry (derived, not run). No match gives 404
     (`server/team-memory-requests.ts:100-104`).
   - The reason: `detail`, with secrets masked, on one line, at most 300
     characters (`:32`, `:114`).
   - Who approves: the same rule as a save. The forget applies at once at
     each approval level, with an Undo card. The owner confirms on a card
     (Forget or Keep) only in a Cloud turn that the owner did not drive,
     or with no connector thread (`server/index.ts:3038-3040`;
     `server/team-memory-requests.ts:105-131`). A restricted conversation
     gets 403, as for a save (`server/index.ts:13173`).
   - The answer to a card removes the entry only when it did not change
     since the card; else the card is "unavailable"
     (`server/team-memory-requests.ts:44-62`).
   - Undo brings the entry back, unless it changed or another accepted
     entry took its key or name (`server/team-memory.ts:320-335`).
   - `memory_update` forget, when nothing matches, now points to
     `propose_team_memory action=forget` (`server/drivers/agents-call.ts:131`).
     The team memory block of the prompt names it too
     (`server/team-memory.ts:368`).
7. **The goldens.** 36 profiles (new: `default+video` and
   `skills+shared+voice+x+team+images+hosting+video`).

   | Profile | At `eb9059671` | At `26a102f16` |
   |---|---|---|
   | `default` | 58 tools, 63,964 | 58 tools, 64,085 |
   | `non-chief+room` (smallest) | 42, 49,597 | 42, 49,732 |
   | `skills+shared+voice+x+team+images+hosting` | 71, 77,531 | 72, 79,208 |
   | `skills+shared+voice+x+team+images+hosting+video` (fullest) | - | 73, 81,133 |
   | bridged `default` | 18, 18,345 | 18, 18,440 |
   | bridged fullest (`+video`) | - | 21, 23,585 |

   The `BUDGET_BASELINE` of `default` is 64,029
   (`server/drivers/agents-catalog-wire.test.ts:103`).
8. **The engines of v0.1.194.** The ACP engine of
   `server/drivers/acp/grok.ts` and the Cursor ACP engine are deleted
   (`08555d2757`). The SDK coding engine gets the agents server and the
   other servers in the ACP form (`server/drivers/grok-build/agent-host.ts:76-84`).
   It raises no approval requests (`server/drivers/grok-build/driver.ts:62-63`).
9. **Problems of `changelog.md` section 5.**
   - "The size of the tool list of one turn": the chat driver, Pi and
     Codex on a plan no longer cut a tool (fixes). ACP engines still cut by
     prefix (repeats). The text was cut by hand again to fit 56,000 bytes
     (repeats).
   - "State lost at a restart or a crash": the order of a conversation is
     in memory only, so after a restart its tool list can change (new,
     derived).

**Corrections of older lines.** Each corrected line below has the mark
"(changed in v0.1.195)".

- Section 3.9 item 5: the built-in servers now go behind the search past
  the limit.
- Section 3.9, the table of three ways: the MCP directory now also covers
  built-ins on the chat driver and Pi.

**Lines that moved.** Each line was found by its text at `26a102f16`, or
mapped by the diff hunks.

- `server/drivers/chat-mcp-tools.ts` (1,000 → 931): `:76` → `:82`,
  `:277` → `:289`, `:321` → `:333`, `:663` → `:591`, `:676` → `:604`,
  `:926-929` → `:858-861`, `:934-935` → `:866-867`. `:720-723` is
  rewritten; the error of a required server is `:648-649`.
- `server/tool-schema-profile.ts` (444 → 470): `:355-357` → `:357-359`,
  `:383-387` → `:385-389`, `:419-426` → `:425-432`, the function
  `:394-444` → `:399-470`.
- `server/mcp-gate.ts` (446 → 502): `:415` → `:471`.
- `server/drivers/agents-catalog.ts`: `:338` → `:341`.
- `server/drivers/agents-catalog-wire.test.ts`: `:98-133` → `:102-139`.
- `server/drivers/antigravity-acp.ts`: `:773-784` → `:772-783` (the check
  of "Antigravity ACP Server" is `:777`).
- `server/drivers/antigravity.ts`: `:199` → `:204`, `:214-216` →
  `:219-221`.
- `server/index.ts`: `:12812-12829` → `:12811-12828`.
- `server/drivers/agents-call.ts` lost about 160 lines in the range. The
  cites of this file at `eb9059671` and older were not mapped.

## Changes up to `2bd09a761d` (v0.1.197)

This section covers the commits of the range `26a102f16..2bd09a761d`
(batch 21) that change this feature. The range holds the tags v0.1.196 and
v0.1.197. Each line number in this section is at `2bd09a761d`. One reader
read the commit, and the lead checked the key claims against the code.

1. **The share fit omits tools itself, never a protected one**
   (commit `d127b14d0d`, v0.1.196). This is about the session budget of the
   native Antigravity CLI. The commit message gives the problem: past the
   budget, each list shrank to its shortest, but the protected tools stayed
   whole. So they became the largest tools of the session, and the CLI cut
   them first: "A Chief of Staff on Antigravity with a few apps connected
   lost coordinate_bots and could not hand work to anyone."

   How `fitToolListToShare` works now (`server/tool-list-budget.ts:239-257`):
   1. It takes each tool to its shortest description level.
   2. When the list still does not fit its share, it makes the protected
      tools smaller still (`:247`).
   3. It sorts the other tools by size, largest first (`:249`).
   4. It leaves them out one at a time until the list fits (`:250-255`).
      It never omits a tool of `PROTECTED_TOOLS`. Protected tools stay
      even when they alone are over the share (`:236-238`).

   The result `FittedToolList` has a new field `left`: the names of the
   tools that it omitted (`:233-234`).
   - **When.** `TOOL_KEEP_HEADROOM = 2_000` (`:20-24`). The budget (55,000
     bytes, `:19`) is where shortening starts. No list omits a tool
     until the session is 2,000 bytes over the budget. The comment gives
     the reason: the lowest drop point measured is 58,700 bytes on the CLI
     1.5.16, which is 3,700 above the budget. "Sessions that only just pass
     the budget keep every tool, as the CLI does."
   - **Which servers yield.** `sessionToolShares` takes two new
     arguments, `yields` and `keep` (`server/drivers/own-mcp-session-budget.ts:41`).
     `keep` is budget + 2,000 by default. When no cut fits and some lists
     yield, the lists that do not yield keep their size at their shortest,
     and the yielding lists split what is left, by size (`:47-54`). The
     relayed servers yield: connected apps, the person's own servers, and
     the Local VM and VPS bridges. One of the reference's own servers
     behind a tool-selection gate does not yield
     (`server/drivers/session-tool-budget.ts:77-78`, `:90-92`). The
     comment says that connected apps keep their search and run tools, so
     their actions stay reachable. (Changed after v0.1.198: before the
     relays yield, a relay of the person's own server can go to a tool
     search. See "Changes up to `741b0e8684` (after v0.1.198)", item 2.)
   - **The reserve.** A relay with no recorded list gets a part of budget
     + 2,000, not of the budget (`session-tool-budget.ts:83`). A server that
     the reference does not relay is still not fitted. It gets 8,000 bytes
     in reserve (`:22`, `:97`). A larger list there can still make the CLI
     cut tools.
   - **What the person sees.** `unfitNote` makes a log line that names the
     tools omitted, and "still N bytes over with only protected tools
     left" when the protected tools alone do not fit
     (`server/tool-list-budget.ts:260-264`). Both share paths use it: the
     own server (`:275`) and the relay (`server/tool-list-share.ts:58`).
     The line goes only to the server log. The turn, the model and the
     person get no notice. The "[Tools left out]" turn line of the fix
     that v0.1.190 reverted does not return.
   - **The order is by size.** `PROTECTED_TOOLS` does not change: 11 names
     (`server/tool-list-budget.ts:51-54`). `list_bots`,
     `assignment_status` and `tool_result_read` are not in it, so the cut
     can take them when they are among the largest.
   - **The gate.** The budget is active only when the `initialize` answer
     has `agentInfo.name === "Antigravity ACP Server"`
     (`server/drivers/antigravity-acp.ts:777`, `:782-784`). This commit
     does not change the gate.
   - **Tests.** A session that cannot fit at its shortest keeps each tool
     of the own servers and each protected tool, the relays lose tools,
     and the CLI drops none (`server/drivers/session-tool-budget.test.ts`).
     (Changed after v0.1.198: the test now moves the searchable relays to
     a search first.)
     A test with a tool selection checks that `coordinate_bots` stays and
     the connected apps yield.

   This is the release problem "The size of the tool list of one turn"
   (changelog section 5: v0.1.182, v0.1.184, v0.1.195). It fixes the case
   of `coordinate_bots`, but the loss is still silent.
2. **The ACP engine of `grok.ts` returns** (commit `9364a21d41`,
   v0.1.196). Item 8 of the section of v0.1.195 says that it is deleted.
   It is back, with no change. Its tool cut is its curated native profile
   (`server/drivers/acp/grok.ts:348-372`), the same code as at
   `eb9059671`. No tool-list code of this file changes for it.

Statements of this file that the range makes wrong (the line is the line
of this file):

| Line | Old text | At `2bd09a761d` |
|---|---|---|
| 171 | No tool is removed | Past budget + 2,000 bytes, a list omits its largest unprotected tools (item 1) |
| 244 | A list that still does not fit makes one log line | It then omits its largest tools other than the protected ones until it fits, and the log line names them (item 1) |
| 515, 734 | A list that cannot fit keeps each tool at its shortest, and the CLI omits its largest tools with no error | The fit omits the largest unprotected tools itself, the relayed servers first, so the CLI omits none of the sized servers (item 1) |
| 916 | Native Antigravity CLI: the share steps, with 11 protected tools | Then the largest unprotected tools are omitted, the relayed servers first (item 1) |
| 1010 | The ACP engine of `grok.ts` is deleted | It is back (item 2) |
| 2799 | On the native Antigravity CLI a list over its share still loses its largest tools with no error | The fit chooses: it keeps the protected tools and omits the largest others, with a server log line only (`server/tool-list-budget.ts:239-264`) |

Cited lines of the section of v0.1.195 that move by `2bd09a761d`:

| Cite at `26a102f16` | Line at `2bd09a761d` |
|---|---|
| `server/tool-list-budget.ts:17` (the budget); `:44-47` (`PROTECTED_TOOLS`) | `:19`; `:51-54` |
| `server/index.ts:13159-13175`; `:13173` | `:13160-13176`; `:13174` |
| `server/drivers/acp/core.ts:888` | `:889` |
| `server/drivers/agents-call.ts:131` | `:130` |

Line counts at `2bd09a761d`: `server/tool-list-budget.ts` 289,
`server/drivers/session-tool-budget.ts` 110,
`server/drivers/own-mcp-session-budget.ts` 99, `server/tool-list-share.ts`
69.

Not verified:

- Whether 57,000 bytes (the budget and the headroom) stays under the drop
  point of the CLI when a session has a few large tools. The comment gives
  56,608 bytes for one tool on 1.5.17 and about 56,780 on 1.5.18, plus
  about 38 bytes for each further tool (`server/tool-list-budget.ts:4-6`).
- Whether the CLI counts the same bytes as `definitionBytes` (separators
  and the server prefixes of the tool names).

## Changes up to `68e42e6e61` (v0.1.198)

This section covers the commits of the range `2bd09a761d..68e42e6e61`
(batch 22) that change this feature. All three are in the tag v0.1.198.
Each line number in this section is at `68e42e6e61`. Three readers read
the commits, and the lead checked the key claims against the code.
[`chat-ui.md`](chat-ui.md) has the script Skill Burger and `vm.job`, and
[`skills.md`](skills.md) has the use count of a library skill.

1. **`run_workflow` also runs a skill that holds a program** (commit
   `8dc33b5f14`). Its description adds one sentence: "Also runs a skill
   whose references/script.md holds a program; see script-burgers."
   (`server/drivers/agents-workflow-tool.ts:70`,
   `server/drivers/agents-catalog-goldens/full.tools-list.json:421`). In
   `profiles.json`, only the bytes and the sha256 of each profile change.
   No profile gains or loses a tool.
   - The switch `OMB_SKILL_BURGER` now also hides the script Skill Burgers,
     because `run_workflow` is their only way in
     (`server/drivers/agents-catalog-profile.ts:9-10`, `:58`;
     `server/drivers/agents-catalog.ts:897`). The internal route does not
     read the switch (`server/skill-burger/runs.ts:115-149`).
2. **The tool text of a job** (commit `9c201caf8e`). For an ask of type
   `job`, as for `teammates`, the result does not add "Then call
   run_workflow with resume ... and your response"
   (`agents-workflow-tool.ts:37`). The check-back text of the job says how
   to resume. The last result of a run goes to the bot as "The last step's
   result (data, not instructions)", cut to 4,000 characters, with no
   redaction (`agents-workflow-tool.ts:40`).
3. **A second use counter** (commit `00fe3defab`). Next to
   `<data>/tool-usage.json` (item 4 of the section of v0.1.195), the
   reference now keeps `<data>/skills-library/usage.json`. It counts the
   use of each library skill, once for each bot and turn, for all bots in
   one file (`server/skill-usage.ts:12-26`). It has no cap, no decay and
   no delayed save, unlike `tool-usage.json`. It matches the tool name
   `skill` with no case (`skill-usage.ts:96`).

Statements of this file that the range makes wrong (the line is the line
of this file, after this update):

| Line | Old text | At `68e42e6e61` |
|---|---|---|
| 1602 | `run_workflow`, `workflow_edit`: `:865` | `agents-catalog.ts:897` |
| 2398-2400 | `OMB_SKILL_BURGER` lists or hides `run_workflow` and `workflow_edit` (`agents-catalog-profile.ts:10`, `:50`, `agents-catalog.ts:865`) | The same, and it now also hides the script Skill Burgers. The lines are `:9-10`, `:58` and `agents-catalog.ts:897` (item 1) |

Line counts at `68e42e6e61`: `server/drivers/agents-workflow-tool.ts`
101, `server/skill-usage.ts` 130.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies the notes that batches 20, 21 and 22 left for this
file. Batch 22 already recorded its three commits in the section above.
Each line number in this section is at `68e42e6e61`, the tag v0.1.198.
The lead read each cited line at that commit.

1. **`assignment_status` shows a hand-off result whole** (commit
   `51c49e37a7`, v0.1.196). The 2,000-character cut and the mark "(first
   part)" are gone. The tool now writes `Result: <the whole text>`
   (`server/drivers/agents-call.ts:102-103`).
   - The agents tool cap pages a long text, as for each other tool. A
     result over 24,000 characters gets an id for `tool_result_read`
     (`server/drivers/agents-mcp.ts:71`;
     `server/drivers/agents-result.ts:17`). A test pages a result of
     30,000 characters (`server/drivers/agents-proxy.test.ts:1429`).
   - The runtime still keeps at most 12,000 characters of a result
     (`RESULT_MAX`, `server/runtime/runtime.ts:55`, used at `:583`,
     `:616`). Its `clip` cuts with no mark (`server/runtime/tree.ts:67`).
     So a result longer than 12,000 characters is still cut before the
     tool reads it, and the bot is not told.
   - Sections: 3.7, 8. The plan has P1036.
2. **The profile filters of the media tools** (commit `a4f3367465`,
   v0.1.194, from batch 20). The table of `catalogTools` in section 3.3
   had no rows for them. `catalogTools` starts at
   `server/drivers/agents-catalog.ts:889`.
   - `generate_video` is listed only when `profile.videoGeneration` is
     true (`server/drivers/agents-video-tools.ts:6`). The image filter is on the same
     line (`:895`).
   - `generate_speech` is listed only when `profile.speech` is true
     (`server/drivers/agents-speech-tools.ts:5`).
     `send_voice_note` still needs `profile.voiceNotes` (`:905`).
   - The workflow filter is at `:897` (the section of batch 22).
   - The catalog adds the video and speech definitions to the full list
     (`:534`). `mcpServers` of the bot setup tool has `maxItems:
     MAX_MCP_SERVERS_TOTAL`, which is 100 (`:417`;
     `server/mcp-registry.ts:117`).
   - The token estimate of the Email tool group is 2,200
     (`packages/phone-protocol/src/tool-groups.ts:12-14`; commit
     `9b36bf4e67`, v0.1.194, for the email move tool).
3. **`list_threads` and `chat_folders` read the visibility rule once for
   each call** (from batch 21). The route has the optional dependency
   `shownIn` (`server/routes/internal-threads.ts:39`). `list_threads`
   (`:55`) and the folder list (`:146`) call it once, and then test each
   thread with the result. The host builds it at `server/index.ts:12989`.
   The folder route is now `internal-threads.ts:139-182`.
4. **The text of `fill_login` is masked for the bot** (from batch 22).
   - A failed fill gives "Could not fill the login: ..." with the reason
     masked for that bot (`server/host/fill-login-turn.ts:114`).
   - The outcome text of a fill is masked with the login's bot
     (`server/login-fill.ts:584`).
   - A value held for one bot is masked in the text of each bot that
     shares its browser too (`shared/redact.ts:142-158`).
5. **The roster names a bot on a linked computer** (from batch 21).
   - A linked bot reads "on this computer" with the name of that computer
     when it has one, or "on My Cloud" for the Cloud
     (`server/host/linked-roster.ts:106-107`).
   - A far Chief becomes the person's Chief only on the Cloud side. The
     Cloud must have no Chief of its own, or only its seeded default. The
     far Chief must come from a row of kind `computer` (`:92`, `:98-103`).
   - The Chief and peer prompts contain the roster
     (`server/index.ts:2896-2898`, `:8123`).
6. **This computer on the SDK coding engine needs Full access** (commit
   `b1eed9b1cb`, v0.1.196, from batch 21). The capability
   `localComputerMcp` can be `"full-access"` (`server/contracts.ts:302-304`).
   The host mounts the `computer` server only when
   `localComputerAllowed` says yes (`server/local-routing.ts:16-19`;
   `server/index.ts:7792`). The SDK coding engine sets the ACP flag
   `localComputerFullAccessOnly` (`server/drivers/grok-build/driver.ts:171`;
   `server/drivers/acp/capabilities.ts:17`). The reason: the engine raises
   no approval requests. The gate is a capability, not a driver name.

Statements of this file that this section makes wrong (the line is the
line of this file, after this update):

| Line | Old text | At `68e42e6e61` |
|---|---|---|
| 166 | `server/routes/internal-threads.ts:134-177` | `:139-182` (item 3) |
| 527-533 | `assignment_status` shows at most the first 2,000 characters | Corrected in place: it shows the whole result (item 1) |
| 1682-1709 | `catalogTools(profile)` at `agents-catalog.ts:857-886`, with no rows for video and speech | `:889`, with the filters at `:895`, `:897`, `:905`. Two rows added in place (item 2) |
| 2949 | `assignment_status` shows only the first 2,000 characters | Corrected in place (item 1) |

Line counts at `68e42e6e61`: `server/drivers/agents-call.ts` 860,
`server/routes/internal-threads.ts` 225, `server/local-routing.ts` 33,
`server/host/linked-roster.ts` 205,
`packages/phone-protocol/src/tool-groups.ts` 33.

## Changes up to `741b0e8684` (after v0.1.198)

This section covers the commits of the range `68e42e6e61..741b0e8684`
(batch 24) that change this feature. The range has no release tag. Each
line number in this section is at `741b0e8684`. One reader read each diff
and the changed files, and checked the key lines against the code.

1. **The Gemini list fit names the trimmed schemas** (commit
   `066cf68d62`). `fitToolListForBudget` already wrote a log line when it
   made a list smaller. The line now ends with "; trimmed schemas: <names>"
   when the fit changed the input schema of some tools
   (`server/tool-schema-profile.ts:463-467`; the function starts at
   `:399`). This is a log line only. The model and the person get no
   notice.
2. **The native Antigravity CLI serves the person's servers through a tool
   search** (commit `eff5af5beb`). Before this commit, a session over the
   budget made the relays lose tools (item 1 of "Changes up to
   `2bd09a761d` (v0.1.197)"). Now the plan first moves relays to a search.
   - **When.** The session is over budget + `TOOL_KEEP_HEADROOM` (55,000 +
     2,000 bytes) at its shortest, and no cut fits
     (`server/drivers/session-tool-budget.ts:108`, `:112`).
   - **Which relays.** A relay can go to a search when all of these are
     true (`canSearch`, `:156-160`):
     - its name is not in `CORE_SERVERS`: `agents`, `computer`, `browser`,
       `composio`, `own_apps` (`:29`). So connected apps never go to a
       search. `codex-tool-search.ts` now imports this set from here;
     - its name matches `^[a-z][a-z0-9_-]{0,31}$` (`:38`);
     - it has no `--config-env` argument, and it is not one of the
       reference's own servers behind a gate;
     - it is a gate with `OMB_GATE_UPSTREAM`, or the remote proxy
       `mcp-remote-proxy` (`:36-37`).
   - **The order.** The plan sorts the searchable relays by size, largest
     first. It moves one relay at a time and measures again, until the
     session is no longer over (`:113-121`). A relay that is in a search
     does not yield bytes to the others (`yields`, `:104-107`).
   - **What the engine sees.** A searched relay lists only the three
     directory tools `search_tools`, `describe_tool` and `call_tool`
     (`searchList`, `:146-148`). They fit into the relay's share.
   - **The record.** The relay still records its whole list, not the three
     tools, so the next session can size it (`searchedRelay`, `:162-171`).
     A gate gets `OMB_GATE_SEARCH=always` and `OMB_GATE_RECORD`. A remote
     proxy gets `OMB_REMOTE_MCP_DIRECTORY` with `always`, `record`, its
     name and the earlier `toolScope` (`:169`, `:173-181`).
   - **The first session.** A relay with no record gets a reserve number
     (`:94-99`). When it goes to a search, `searchList` names no tools. The
     test runs the plan two times: the first session records the lists,
     and the second session decides.
   - **The log.** One line names the servers that moved: "... so X is
     served through a tool search" (`:122`). The line that says tools are
     left out comes only when the session is still over (`:124-126`).
   - **What does not change.** A relay that cannot search still loses its
     largest tools first. A server that the reference does not relay still
     gets 8,000 bytes in reserve and no fit (`:26`, `:127`).
3. **Bots on the xAI chat API get the computer and browser tools**
   (commit `6f0b98ce58`). The chat-API driver of xAI now sets
   `computerUse: true`, and `imageInput` is true only for model names that
   start with `grok-4` (`server/drivers/grok.ts:49-50`).
   - With `computerUse`, the capabilities `computerMcp`,
     `localComputerMcp` and `browserMcp` are true unless tools are off
     (`server/drivers/openai-chat.ts:936-937`).
   - `mountChatTools` then mounts the `computer` and `browser` servers
     (`server/drivers/chat-mcp-tools.ts:515-516`). The file tools come
     through the computer bridge (`withHostFileTools`, `:929-931`).
   - A model with no image input gets a note that it reads text only
     (`server/drivers/openai-chat.ts:452`).
   - The gate is a capability flag on the driver, not the driver name.
4. **The browser server has a script tool** (commit `a4962d2749`). The new
   tool `agent_browser_script` runs a short script that makes several
   browser actions in one call (`server/browser/script-tool.ts`, 657
   lines).
   - The browser router adds it to the `tools/list` of both browser
     engines (`server/browser/engines.ts:343`) and runs it at
     `:307-311`. `withScriptTool` puts it after the open and snapshot
     tools, so a cut by count keeps it (`script-tool.ts:290-305`).
   - Each step is an ordinary call through the router, one at a time.
     The tool text says "Nothing is retried" (`script-tool.ts:245`). A
     person who takes over the browser stops the script
     (`PERSON_TOOK_OVER`, `:40`, `:496`, `:503`). `page.eval(js)` is one of
     the steps (`:148`, `:200`, `:249`).
   - Limits: 45,000 ms by default, 50,000 ms at most, with 5,000 ms of
     grace (`:19-23`). The answer is at most 12,000 bytes (`:25`). The
     page view at the end is 5,000 bytes, or 2,000 bytes when the script
     returned a value (`:36-37`).
   - The answer has the parts "Returned:", "Log:", "Steps:" and "Page
     now:" (`:610`, `:628`, `:632-634`, `:643`).
   - **Bytes.** `BROWSER_CATALOG` now includes the script tool
     (`server/drivers/own-mcp-session-budget.ts:23-24`). So the browser
     share of the Antigravity session needs about 330 bytes more. A
     session-budget test now lets a relay lose up to one tool.
   - The tool is in `SCREEN_TOUCHING_TOOLS`
     (`shared/tool-surface.ts:9`, `:19`). The prompts of both browser
     engines tell the bot to use it for "3 or more browser actions"
     (`SCRIPT_RULE`, `script-tool.ts:236`; `server/browser/prompt.ts:8`;
     `server/browser-engine.ts:740`).
   - A tool scope does not see the steps inside a script. See
     [`tool-selection.md`](tool-selection.md), the section of this range.
5. **`app_settings` explains the product and checks it** (commit
   `2c91b4e170`). The tool gets the actions `about` and `doctor`
   (`server/app-settings/host.ts:228-229`, `:253-255`, `:280-285`;
   the enum is in `server/drivers/agents-app-settings-tool.ts`). The
   description now starts "Use for how ... works".
   - **Bytes.** Each golden profile grows by 91 bytes. The default profile
     goes from 64,027 to 64,118 bytes, the profile without the Chief and
     with a room from 49,674 to 49,765, and the fullest from 81,075 to
     81,166. The test has 36 profiles.
   - **The cue cap.** `TOOL_CUES_MAX_BYTES` goes from 512 to 640
     (`server/drivers/agents-tool-cues.ts:1`).
   - Two other commits of the range change the goldens:
     `442707e6ad` (the tool cues block, default 64,150 to 63,853) and
     `7d66156ff2` (to 64,027). Their other changes were not read for this
     file. (Read later in batch 24: see the subsection "Goldens commits
     `442707e6ad` and `7d66156ff2`" below.)
   - What `about` and `doctor` do is a fact of
     [`app-settings.md`](app-settings.md).

Statements of this file that this section makes wrong (the line is the
line of this file, after this update):

| Line | Old text | At `741b0e8684` |
|---|---|---|
| 934 | Native Antigravity CLI: no search | Corrected in place: the person's relays can go to a search (item 2) |
| 1107-1115 | The relayed servers yield when no cut fits | Note added in place: a searchable relay goes to a search first (item 2) |
| 1137-1141 | The relays lose tools and the CLI drops none | Note added in place (item 2) |

Line counts at `741b0e8684`: `server/drivers/session-tool-budget.ts` 181,
`server/browser/script-tool.ts` 657, `server/tool-schema-profile.ts` 474.

### Goldens commits `442707e6ad` and `7d66156ff2`

A second reader of batch 24 read the two commits (`git show`, not
`enterprise/`), then the golden files and the two wire tests at
`741b0e8684`. Each line number is at `741b0e8684`.

1. **What the commits change.** Both commits change tool descriptions
   only. No tool is added or removed, and each profile keeps its tool
   count.
   - `442707e6ad` (2026-12-06) starts five descriptions with a "Use for
     ..." sentence: `coordinate_bots`, `start_thread`, `attach_file`,
     `show_widget` and `show_html`. It also removes "plain data in a
     markdown table" from `show_html` and `show_widget`. The widget prompt
     now asks for a chart or a pick card in place of a table
     (`server/system-prompt.test.ts`, in the diff).
   - `7d66156ff2` (2026-12-07) changes only the first sentence of
     `show_html`: "Use for a diagram, or a small tool, game or tracker to
     make: it runs here, not as a zip unless a file is asked for."
   - The rest of each commit is an eval set (`evals/tool-cues/`) and test
     texts.
2. **The cue block.** `toolCues` takes the first sentence of each listed
   tool that matches `^Use for ([^.\n]{1,160})\.`. It makes one line
   "<tool>: <use>." for each, in the order of the list, under the heading
   "Call unasked when a request fits (ToolSearch loads by name):". It
   stops before the block passes `TOOL_CUES_MAX_BYTES`
   (`server/drivers/agents-tool-cues.ts:1-16`).
   - The cap was 512 bytes in `442707e6ad`. It is 640 bytes at
     `741b0e8684` (`2c91b4e170`, item 5).
   - At `741b0e8684` six tools have a cue: the five above and
     `app_settings` (from `2c91b4e170`). The test asks for all six in
     under 600 bytes, and for no `show_html` line when pages are off
     (`server/drivers/agents-tool-cues.test.ts:30-38`). A script over
     `full.tools-list.json` gives 525 bytes for the fullest profile.
   - The block is the prompt part `tool-cues`, "When to use tools". The
     two prompt builders add it after "Recall" when the turn has the
     agents server: `beginTurn` (`server/index.ts:8235`) and
     `runClaimedGroupMemberTurn` (`:9999`).
   - The reason in the commit message: on Claude most agents tools are
     deferred, so the bot sees only their names before it chooses. The
     cue lines put the use of each tool in the prompt.
3. **Bytes.** From `profiles.json` and `bridged.profiles.json` at each
   commit, by script:

   | Profile | `442707e6ad^` | `442707e6ad` | `7d66156ff2` | `741b0e8684` |
   |---|---|---|---|---|
   | `default` | 64,150 | 63,853 | 64,027 | 64,118 |
   | `non-chief+room` | 49,797 | 49,500 | 49,674 | 49,765 |
   | fullest (`...+hosting+video`) | 81,198 | 80,901 | 81,075 | 81,166 |
   | `default+tools-off` | 59,521 | 59,205 | 59,205 | 59,296 |
   | bridged `default` | 18,440 | 18,420 | 18,420 | 18,420 |

   - `442707e6ad` takes 297 bytes from each profile, and 316 from
     `default+tools-off`. `7d66156ff2` adds 174 bytes. The last 91 bytes
     come from `2c91b4e170` (item 5).
   - `7d66156ff2` does not change `default+tools-off`. That profile turns
     pages off, and `show_html` is a page tool
     (`server/drivers/agents-catalog-wire.test.ts:334-341`), so its list
     has no `show_html`.
   - The bridged lists change only in `442707e6ad`: 20 bytes less in
     each profile. Only `coordinate_bots` and `attach_file` of the changed
     tools are in the bridged list. The other three are behind
     `find_tool`.
4. **`BUDGET_BASELINE`.** `442707e6ad` lowers the baseline of 6
   profiles by hand: `voice`, `shared+voice`, `voice+non-chief`,
   `shared+voice+non-chief`, `default+images` and `default+video`, by
   1,227 to 1,416 bytes each. The other baselines stay
   (`server/drivers/agents-catalog-wire.test.ts:102-139`). The baselines
   of the bridged test did not change
   (`server/drivers/agents-bridge-wire.test.ts`, its `BUDGET_BASELINE`).
   - At `741b0e8684` each of the 36 profiles of both tests is within 2%
     of its baseline (script over the goldens and the two tables).
   - The fullest profile is at +1.96% (81,166 bytes, baseline 79,609,
     upper limit 81,201). `default+room+board` is at +1.91%. So about 35
     more bytes in the fullest profile make the test fail. Read from the
     numbers, not run.
5. **The Antigravity golden.** The two commits do not change
   `antigravity-cli.tools-list.json`. It changes in `a4962d2749` (item 4)
   and `2c91b4e170`.

Statements of this file that the goldens read makes wrong (the line is
the line before this update). Each has a note in place:

| Line | It says | At `741b0e8684` |
|---|---|---|
| 2592-2593 | The test starts the proxy for 31 (33) profiles | 36 profiles |
| 2598-2604 | Test lines `:167`, `:89-121`, `:469`, `:81` | `:185`, `:102-139`, `:537`, `:94` |
| 2606-2611 | Test lines `:247-254`, `:234-243`, `:297-305` | `:267-274`, `:249-265`, `:343-351` |
| 2615-2616 | Update lines `:1-3`, `:182-188` | `:1-3` holds, the write is `:200-206` |

### Facts from the other readers of batch 24

The lead added these facts from the reports of the other readers of
this batch, and checked each cited line at `741b0e8684`.

1. **A bad 2xx reply of the loopback harness is now an error**
   (`cc7ee66a61`, found by the turn-lifecycle reader). A reply with a 2xx
   status and a body that is not a JSON object now throws "Harness
   returned an invalid JSON object (HTTP <status>)."
   (`server/drivers/agents-client.ts:44-48`). The agents MCP server gives
   that text back as an `isError` tool result
   (`server/drivers/agents-mcp.ts:67-75`). Before, the client returned
   `ok` with an empty body, so an attach could say "Attached the file (0
   bytes)" (`server/drivers/agents-call.ts:204-209`). P1718 in
   [`../../plan/engine-turn-lifecycle.md`](../../plan/engine-turn-lifecycle.md)
   covers the repeat call that this error can cause.
2. **The Auto place paths check the tool scope first** (`93a473ee5d`,
   found by the approvals reader): `computerToolsRefusal(toolScope,
   "works-on", bot.name)` at `server/index.ts:8019`, `:8070` and `:8078`.
   The engine list now sends the raw `localComputerMcp` value: `true`,
   `"full-access"` or `false` (`server/harness/registry.ts:736-739`).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers the commits of the range `741b0e8684..551b3a887f`
(batch 25) that change this feature. The tag v0.1.199 (`e096d48b4c`) is
in the range. Each line number in this section is at `551b3a887f`. One
reader read the backend diff of each commit and the changed functions,
their callers and their tests.

1. **The tool menu keeps the order of the last turn** (commit
   `37e62952ef`, v0.1.199).
   - `planToolMenu` takes two new options: `maxChars` and `pinned`
     (`server/mcp-tool-menu.ts:25-29`).
   - `maxChars` makes the context share smaller. The share is the lower
     of `menuChars(contextWindow)` and `maxChars` (`:52-55`).
   - `pinned` names the servers that the conversation listed before. The
     servers outside the core now sort first by `pinned`, then by recent
     use, then by size, smallest first (`:67-72`). Before, the sort was by
     recent use, then by size (item 1 of the v0.1.195 section, now
     changed).
   - The comment of the option says that the pins keep the prompt cache
     valid (`:27-28`). But a pinned server that no longer fits is still
     not listed (`:75`). So the pin sets only the order, not the list.
   - The menu runs only when the tools do not all fit (`:58`). Then the
     pins have no effect.
2. **Where the chat driver keeps the pins** (commit `37e62952ef`).
   - The chat driver keeps the servers of the last turn in a map in
     memory (`server/drivers/openai-chat.ts:181`). It writes the map after
     each turn (`:876`).
   - The key of the map is `turn.botId ?? turn.threadId` (`:472`). So two
     conversations of one bot share one entry. The last turn of either
     conversation sets the pins of both.
   - A restart of the server clears the map. P1493 in
     [`../../plan/agent-tools.md`](../../plan/agent-tools.md) has the same
     problem for the order of a conversation.
   - On a model that is not local, the mount works in the background.
     With pins, it waits for the pinned servers (`waitFor`) and gives no
     grace. With no pins, it waits for no server and gives every server a
     grace of 3 s (`:566-568`;
     `FIRST_TURN_START_GRACE_MS`, `server/drivers/chat-mcp-tools.ts:94`).
   - The grace ends when all servers settle, when 3 s pass, or when the
     turn aborts (`settledWithin`, `:114-118`; the call at `:814`). So the
     grace cannot make a wait that does not end.
   - The comment of the grace says "a conversation's first turn"
     (`:93`). In the code, the grace applies when the bot has no pins in
     memory. That is the first turn after a restart, or the first turn of
     a bot.
3. **Pi lists fewer tools outside the core** (commit `37e62952ef`).
   `PI_LISTED_CHARS_MAX` is 24,000 characters, about 6,000 tokens
   (`server/drivers/pi-mcp-servers.ts:18-19`). `piToolMenu` passes it as
   `maxChars` (`:29`). The comment says that idle servers stay behind
   `mcp_search_tools` (`:18`). Pi passes no pins.
4. **The chat driver runs the agents server in its own process** (commit
   `37e62952ef`). `tryCreateDirectMcpClient` gives an in-process client
   for the agents proxy and for a harness MCP proxy
   (`server/drivers/chat-direct-mcp.ts:176-198`). It does so only when the
   mount command is the Node binary of the server and the arguments name
   one of these proxies (`:180-184`). Else it gives null, and the driver
   starts the process as before. The mount tries it for each built-in
   server (`server/drivers/chat-mcp-tools.ts:771`). Pi gets a similar
   client in its extension process (`server/drivers/pi-direct-mcp.ts:171-197`).
   The Pi reader owns those details. The section "Terms" is now wrong for
   these two engines.
5. **A lazy tool list for two built-in servers** (commit `37e62952ef`).
   - Only `composio` and `own_apps` use it
     (`LAZY_BUILT_INS`, `server/drivers/chat-mcp-tools.ts:111`). It
     applies on the chat driver only, and only when no in-process client
     exists (`:772`).
   - The first mount keeps the tool list in a cache of the process
     (`:795-798`). The cache holds at most 64 lists for 10 minutes each
     (`server/drivers/mcp-lazy-catalog.ts:10-11`).
   - A later mount lists the kept tools and starts no process. The real
     server starts at the first tool call (`:69-71`, `:104-121`).
   - A failed start or a failed call removes the entry (`:113`,
     `:135-136`). The next turn then reads the list again.
   - The key is a SHA-256 hash of the server name, command, arguments and
     environment. Entries whose name matches token, secret, password,
     key, authorization, session, nonce or cookie are not in the key
     (`:14`, `:22-27`).
   - The `composio` mount sets `OMB_BOT_ID` and `OMB_THREAD_ID`
     (`server/composio.ts:265-266`). These names do not match the
     pattern. So the key is per bot and per conversation. The variable
     `OMB_CONNECTOR_UPSTREAM_HEADERS` holds the bearer (`:261`). Its name
     does not match the pattern either, so the hash includes the bearer.
     The hash is in memory only.
   - The `own_apps` mount comes from the same function, with a bearer
     minted for the person (`connectorsFor`,
     `server/host/team-connections-host.ts:330-332`). The bearer depends
     on the grants of the session, not on the turn
     (`server/index.ts:1671`). So the key differs for each member, but
     only because the hash includes the bearer (inference). No
     filtered name carries the identity of the member.
6. **Read-only calls can run in parallel on the chat driver** (commit
   `37e62952ef`).
   - `isReadOnly` is true for `search_tools` and `describe_tool`. It is
     also true for a tool whose server sets `readOnlyHint`, and for
     `call_tool` of such a tool
     (`server/drivers/chat-mcp-tools.ts:869-878`).
   - The batch runs such calls with `Promise.all`
     (`server/drivers/chat-parallel-tools.ts:70-126`). A call that needs a
     card stays in the sequence: `shown.ask` without Full access, a call
     that `isFloored` marks, a repeat refusal or `ask_user` (`:76-77`,
     `:90-91`).
   - So the approval model does not change. But the person's own server
     decides `readOnlyHint`, and so it decides which calls run at the
     same time.
7. **Gemini-safe enums** (commit `db1507639c`, v0.1.199).
   - The Gemini fit now removes an `enum` that holds a value that is
     not a string, at every depth (`dropNonStringEnums`,
     `server/tool-schema-profile.ts:347-351`; the call at `:362`). The
     field keeps its type. The handler still checks the value. The
     comment says that Gemini refuses such a function declaration.
   - `compactAdvertisedSchema` does the same for every model
     (`server/advertised-schema.ts:72-73`). It has no Gemini check. It
     runs only on a list with a share profile
     (`server/tool-list-budget.ts:166-171`, `:240`;
     `server/drivers/own-mcp-session-budget.ts:47`, `:86`).
   - Both comments credit `pingdotgg/t3code@167c6ee632` under the MIT
     License (`server/advertised-schema.ts:14-16`;
     `server/tool-schema-profile.ts:344-346`).
8. **Line moves in `server/tool-schema-profile.ts`** (commit `db1507639c`
   adds 10 lines at `:344` and `:362`). Checked at `551b3a887f`:
   `fitToolListForBudget` is at `:409` (was `:399`). The six fit steps
   are at `:435-442` (was `:425-432`). The collapse step is at `:438`.
   The media short words are at `:449-458` (was `:439-448`). The
   `additionalProperties` step is at `:460-471` (was `:450-461`). The log
   line is at `:473-477` (was `:463-467`).
9. **Line moves in `server/index.ts`** (checked at `551b3a887f`; the file
   now has 14,915 lines). The part "tool-cues" is at `:8234` and `:9998`
   (was `:8235` and `:9999`). The Auto place checks of item 2 of "Facts
   from the other readers of batch 24" are at `:8018`, `:8069` and
   `:8077` (was `:8019`, `:8070` and `:8078`). (At `3597bf62b6`: `:8223`, `:9994`,
   `:8007`, `:8058` and `:8066`. See item 11 of "Changes up to
   `3597bf62b6` (v0.1.200 and v0.1.201)".)
10. **The goldens do not change in the range.** No commit of the range
    changes `server/drivers/agents-catalog-goldens/`,
    `agents-catalog.ts`, `agents-tool-cues.ts` or `agents-mcp.ts`
    (`git log`).

### Old notes applied in batch 25

1. **The refusal of `propose_team_setup` names the keys** (`900da38195`,
   batch 24, not applied before). The commit message says that a Chief on
   Antigravity sees `operations` collapsed to a bare object by the Gemini
   fit. A wrong call then got a refusal with no path.
   - Now each refusal names the path. A wrong or missing key also lists
     the keys that the level takes (`planProblem`,
     `server/team-setup-requests.ts:57-64`; `takenKeys`, `:47-53`).
   - The collapse step of the fit is at `server/tool-schema-profile.ts:438`.
   - This is the second fix of this kind. The first is the media short
     words of item 1 of "Goldens commits".
2. **The access "Only you" of a published app** is at
   `server/host/published-apps.ts:137`, not `:135`. The line is the same
   at `741b0e8684` and `551b3a887f`. Section 5 is corrected.

### The problems in the code of this range

- A turn or a wait that does not end: not found. The grace has a limit of
  3 s (item 2). The saved list of the Claude driver holds a call for at
  most 90 s ([`tool-selection.md`](tool-selection.md), the same section).
- The same work done two times or lost: the parallel calls are read-only
  only (item 6). Not found otherwise.
- Sign-in to an engine, and engine CLIs that change: the Gemini enum rule
  depends on the Gemini engines (item 7).
- The size of the tool list of one turn: items 1, 3 and 7.
- Usage and cost numbers: the pins aim at the prompt cache (item 1). Not
  measured.
- The person's own engine config reaches the bots: not found.
- One slow part blocks the others: items 2 and 5.
- The approval model changed: not found (item 6).

### Not verified in batch 25

- Whether a cached `composio` list goes stale when the person connects an
  app within the 10 minutes. The code removes an entry only on a failure.
- The net change of `server/drivers/pi-mcp-extension.ts` for the browser.
  It belongs to the Pi reader.
- Whether the Gemini engines also refuse a `const` that is not a string.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read the range `551b3a887f..3597bf62b6` (2026-12-08 to
2026-12-10). The range holds the tags v0.1.200 (`a475ee0999`) and v0.1.201
(`3597bf62b6`). It has no copied commits. All lines are at `3597bf62b6`.

In short: the agents catalog grows by 570 bytes for the default profile
and by 1,648 bytes with skills. A Claude turn drops the native question
tool `AskUserQuestion` when our `ask_user` can do its work. Six browser
fixes end waits on a closed tab, release keys and close connections. A
bot's close of its whole browser in the cloud sandbox now quits its
Chrome. A bot can now give a page a file of up to 8 GiB.

1. **The agents catalog grows** (`33b48293fd`, `8f23bf6eab`,
   `76bee28698`). Item 10 of "Changes up to `551b3a887f`" is still right
   for its range. In this range three commits change the goldens. The
   bytes of the profiles in
   `server/drivers/agents-catalog-goldens/profiles.json`:

   | Commit | What it adds | `default` | `skills` |
   |---|---|---|---|
   | `551b3a887f` (start) | | 64,118 | 67,667 |
   | `33b48293fd` | the action `batch` of `skills`, with a list `skills` of 2 to 20 items (`server/drivers/agents-catalog.ts:753`, `:758-787`) | 64,118 | 68,745 |
   | `8f23bf6eab` | the fields `script`, `script_args` and `clear_script` of a schedule (`:116-118`), the action `script` of `trigger_info` (`:619`) | 64,606 | 69,233 |
   | `76bee28698` | a longer text of `show_html` (its source is `server/drivers/agents-app-tools.ts`) | 64,688 | 69,315 |

   - `8f23bf6eab` also adds one sentence about the schedule script to
     `TRIGGER_PROMPT` (`server/system-prompt.ts`). The routines reader owns
     the script.
   - The profile `default+tools-off` grows from 59,296 to 59,784 bytes.
2. **A Claude turn drops `AskUserQuestion`** (`55e166825a`). `ask_user`
   now takes up to 4 questions on one card
   (`server/drivers/claude-asks.ts:139-176`). When the scope allows
   `ask_user` and no settings file can deny it, the driver adds
   `AskUserQuestion` to the list `disallowedTools`
   (`server/drivers/claude-unusable-tools.ts:86-91`;
   `server/drivers/claude.ts:715`, `:862`). The comment says this saves
   most of 4.6 KB on each model call (`claude-unusable-tools.ts:15-17`).
   The flow and its problems are in item 2 of
   [`tool-selection.md`](tool-selection.md), section "Changes up to
   `3597bf62b6` (v0.1.200 and v0.1.201)".
3. **The chat MCP client counts a long frame in parts** (`181d94661c`).
   A chunk with no line end now adds only its own bytes to a counter
   (`bufferBytes`, `server/drivers/chat-mcp-tools.ts:191`, `:282-288`).
   Before, each chunk measured the whole buffer again. The comment says
   that was quadratic: "seconds of this thread for one big screenshot".
   The limit and its error do not change (`:315-316`).
4. **Keys are released after a failed key action** (`79f016561f`).
   `press` and `type` now go through `#stroke`
   (`server/browser/cdp/keyboard.ts:450-456`, `:459-482`, `:491`).
   1. `#stroke` presses each modifier, then the key, and records each key
      that it tried (`:463-469`).
   2. When Chrome refuses a key, it keeps the error (`:470-473`).
   3. It releases each recorded key in reverse order. A failed release
      does not stop the others and does not replace the first error
      (`:474-479`).
   4. It throws the first error at the end (`:480`).
   Before, a refused key kept the modifiers pressed for the next action.
5. **A load wait ends when the tab closes** (`8a4472fa5e`).
   - `waitFor` and `nextDocument` reject at once on a detached session,
     with the code `closed` (`server/browser/cdp/wait.ts:54-55`, `:82-83`).
   - While they wait, they listen to `onDetach` and reject with "The tab
     closed while waiting for …" (`:70-73`, `:97-100`). `clear()` removes the
     listener, the hook and the timer (`:59-63`).
   - Callers: `server/browser/cdp/page.ts:237`, `:246`, `:253`;
     `server/browser/cdp/navigations.ts:66` (it ignores the error).
   Before, the wait went on until its timeout.
6. **A child session ends after its parent is gone** (`198110ce2b`). The
   connection now runs `#detach` for each `Target.detachedFromTarget`
   event, also when the session that sends it is already gone
   (`server/browser/cdp/connection.ts:126-133`). `#detach` marks the
   session detached and rejects its calls that wait (`:142-153`). The test
   checks that no timer is left (`connection.test.ts`, the test "settles
   a child detach delivered after its parent session is gone").
7. **A failed connect to a browser closes its connection**
   (`6c8d373a76`). `ConnectedBackend.open` closes the transport and throws
   the error again when the setup fails (`server/browser/backends.ts:266-288`).
   This covers My Chrome and a browser by its DevTools address. Test:
   `server/browser/connected-backend-startup.test.ts`.
8. **The built-in browser follows the language of the computer**
   (`4fb8c7a143`). `browserLanguage` takes, in order: `OMB_BROWSER_LANG`,
   the app language, the POSIX locale, then the new `OMB_HOST_LOCALE`
   (`server/browser/chrome/wrapper.ts:242-254`). `canonicalLanguage`
   checks the tag (`:229-240`). The desktop app sets `OMB_HOST_LOCALE`
   from the system locale (UI part, `electron/main.mjs`, not read).
9. **A bot can give a page a file of up to 8 GiB** (`6e38f5f4a0`).
   - `STAGED_UPLOAD_MAX_BYTES` is 8 GiB, for each file and for each batch
     (`server/browser-upload.ts:13-14`, `:68`, `:99`). Before, the limits
     were 100 MB for a file and 100 MiB for a batch.
   - The copy goes disk to disk in 1 MiB parts (`copyUpload`, `:107-125`).
     A copy is kept for one day (`:18`, `:139-146`).
   - Only a file that needs a new name is copied and checked. A file that
     keeps its name goes to Chrome by its path, with no size check (`:64`).
   - Three limits now apply. A staged copy: 8 GiB. A file to the cloud
     sandbox: 50 MiB (`server/cloud-browser/companion.ts:17`, `:190`). A
     file that a person picks: 100 MiB
     (`packages/phone-protocol/src/upload-limits.ts:8`).
   - The flow of the upload tool: `server/index.ts:12886-12891` checks the
     paths with `uploadableFiles`, then `uploadPaths` stages them
     (`server/host/browser.ts:941-946`).
10. **The cloud browser sandbox: a bot's close quits its Chrome, and an
    empty sandbox is deleted** (`3307ebe2a7`).
    1. After each browser call, the host calls `closedByBot`
       (`server/host/browser.ts:316-317`). The router now passes the call
       to `afterCall` (`server/browser/engines.ts:264`, `:349`).
    2. `closedByBot` acts only on `agent_browser_close` with no tab and
       with no error (`server/cloud-browser/index.ts:520-524`).
    3. It starts `close` and answers after the close or after 5 s
       (`CLOSE_ANSWER_MS`, `:26`, `:525-530`). The close continues.
    4. `close` keeps one promise for each session in `closings`. A second
       close gets the same promise (`:460-468`).
    5. The next `open` of the session waits for that promise (`:411-413`).
       The host also waits for it through `settled` before it picks the
       place of a browser (`:556-558`; `server/host/browser.ts:384`).
    6. After a close that the bot asked for, the sandbox stays awake for
       its idle window. Its awake time ends with that window (`letSleep`,
       `:155-165`; `endSpell`, `:166-171`).
    7. `erase` now checks the sandbox each time a deleted bot had a
       profile in it (`:229-246`). `removeIfEmpty` deletes a sandbox that
       is broken or holds no profile, when no browser is open
       (`:278-291`).
    8. At the server start, `checkLeftover` deletes a sandbox that no live
       bot has a profile in (`:293-306`; `server/host/browser.ts:448`). It
       runs only when `rails.json` was read from disk
       (`server/cloud-browser/rails.ts:84`, `:105`, `:132`).
    Before, the close of the bot dropped only the CDP connection. The
    commit says that Chrome then ran until the idle close.
11. **Line moves.**
    - `server/index.ts` (14,888 lines): the part "tool-cues" is at `:8223`
      and `:9994` (was `:8234` and `:9998`). The Auto place checks are at
      `:8007`, `:8058` and `:8066` (was `:8018`, `:8069` and `:8077`).
    - `server/drivers/chat-mcp-tools.ts`: the direct client of item 3 of
      "Changes up to `551b3a887f`" is at `:781` (was `:771`). `isReadOnly`
      is at `:879-888` (was `:869-878`). `:94` and `:111` did not move.
12. **A Claude turn lists the bundled skills by name only**
    (`03a0dc19fc`, v0.1.200). This changes the skill listing of the Skill
    tool. It does not change the tool list.
    - A turn that runs isolated adds `skillOverrides` to its own settings
      (`server/drivers/claude.ts:837`).
    - The map has 13 skills that ship with Claude Code 2.1.337. Twelve are
      "name-only". "workflow-authoring" is "off"
      (`CLAUDE_BUNDLED_SKILL_LISTING`,
      `server/drivers/claude-bundled-skills.ts:9-23`).
    - The comment says that the listing of a "name-only" skill has no
      description, and the Skill tool still loads the skill by name
      (`:1-3`). The comment and the commit text give about 1,900 tokens
      for each model request. Batch 26 did not measure this.
    - A bot settings file cannot set a listed skill back. `botSettingsFor`
      takes only `hooks`, `enabledPlugins`, `extraKnownMarketplaces`,
      `permissions` and `env` from that file
      (`server/drivers/claude-bot-settings.ts:72-85`). Also,
      `withBotSettings` merges the server settings last, so the server
      value wins (`:88-97`, called at `claude.ts:850-851`).
    - Test: `server/drivers/claude-turns-2.test.ts:526`.
    - The other two changes of this commit are in item 2 of
      [`context.md`](context.md), section "Changes up to `3597bf62b6`
      (v0.1.200 and v0.1.201)".
13. **A supersede of `memory_update` now also finds an archived entry,
    but the tool text does not say so** (`40a8fdb3ae`, v0.1.200).
    - When the old text is not in `MEMORY.md`, a supersede looks for it
      in `memory/archive.md` (`server/workspace.ts:431-433`,
      `archivedEntryNamed` at `:479`). The new value goes in first, and
      the old entry in the archive is struck after the save (`:438-442`,
      `strikeArchived` at `:500`).
    - The refusal text when no entry matches says this: "supersede also
      looks in memory/archive.md; replace and remove change MEMORY.md
      only" (`:340`).
    - The text of the tool does not say it. It says that a supersede
      strikes the old fact and adds the new one, and that old entries move
      to `memory/archive.md` (`server/drivers/agents-catalog.ts:539-541`).
      The commit does not change `agents-catalog.ts`. Its message says
      "The tool description says supersede reaches the archive only", but
      the tool text at `3597bf62b6` does not name the archive for a
      supersede.
    - So a bot that reads only the tool text can think that a supersede
      cannot reach a fact in the archive. Derived, not run. The search
      text tells the bot when an archived entry still reads as current
      (`server/drivers/memory-search-text.ts:70-73`).

### Old notes checked in batch 26

- The memory supersede in the archive: added as item 13. The tool text
  at `server/drivers/agents-catalog.ts:539-541` does not name it.
- The tool-cues lines: corrected in item 11.
- `37e62952ef`: applied in batch 25 (items 1 to 6 of "Changes up to
  `551b3a887f`").
- `BASH_MAX_TIMEOUT_MS` (`system-prompt.ts`): this file does not cite it.
- `memberBotCreateViolation` (`server/request-auth.ts:726`): this file
  does not cite it. The bot settings reader owns it.

### The problems in the code of this range

These are the problems of section 5 of [`../changelog.md`](../changelog.md).

- A turn or a wait that does not end: items 5 and 6 fix two waits. Item
  10 adds one. The next open of a closed session waits for the whole
  close, with no limit of its own (`server/cloud-browser/index.ts:411-413`,
  `:556-558`). The close runs `companion.stop()`, which brings each
  waiting download home one at a time
  (`server/cloud-browser/companion.ts:198-200`). Each copy has a limit of
  10 minutes (`server/cloud-browser/remote.ts:177-181`). The limit of 12 s
  (`OPEN_DEADLINE_MS`, `index.ts:23`) covers only `decide` (`:446`). So
  the next browser call of the bot can wait for minutes. Derived. See
  P1815 in [`../../plan/agent-tools.md`](../../plan/agent-tools.md).
- The same work done two times or lost: item 10 stops a second close of
  the same session. Not found otherwise.
- Sign-in to an engine, and engine CLIs that change: item 10 depends on a
  behaviour of agent-browser 0.45 (`index.ts:518-519`).
- The size of the tool list of one turn: items 1 and 2. Item 12
  makes the skill listing of a Claude turn smaller.
- Usage and cost numbers: item 10 counts the idle window after a close
  as awake time.
- The person's own engine config reaches the bots: item 2.
- One slow part blocks the others: item 3 removes one. Item 10 adds the
  wait above.
- The approval model changed: not found.

### Not verified in batch 26

- Whether a copy of 8 GiB ends before the engine stops the tool call. The
  comment of `OPEN_DEADLINE_MS` speaks of 60 s for a tool call
  (`server/cloud-browser/index.ts:21-22`).
- The free disk before a staged copy. `namedUploadPaths` does not check
  it. A full disk stops the copy and removes the new folders
  (`server/browser-upload.ts:82-84`).
- The size of `AskUserQuestion`.
- The UI part of `4fb8c7a143` (`electron/main.mjs`).
- Item 13: how a model reads the tool text of `memory_update`. Batch 26
  did not run a turn.

## 2. Files read completely

Line counts are at `eee23ebbe`. "Ranges" means that only those lines were
read.

**Catalog, profile and role (group 1)**

| File | Lines |
|---|---|
| `server/drivers/agents-catalog.ts` | 886 |
| `server/drivers/agents-catalog-profile.ts` | 69 |
| `server/drivers/agents-tool-groups.ts` and test | 53, 87 |
| `packages/phone-protocol/src/tool-groups.ts`, `shared/tool-groups.ts` | 33, 1 |
| `server/drivers/agents-schema.ts` and test | 116, 168 |
| `server/drivers/agents-claude-defer.ts` and test | 47, 99 |
| `server/drivers/agents-tool-limit.ts` | 4 |
| `packages/phone-protocol/src/agents-tool-names.ts`, `shared/agents-tool-names.ts` | 99, 1 |
| `server/drivers/agents-catalog-wire.test.ts` | 472 |
| `server/drivers/agents-aliases.test.ts` | 190 |
| `server/drivers/agents-catalog-local-vm.test.ts` | 32 |
| `server/tool-schema-profile.ts` and test | 294, 177 |
| `server/agent-tool-policy.ts` and test | 34, 49 |
| `server/chief-level.ts` | 37 |
| `server/agents-turn.ts` and test | 101, 140 |

**Golden files and the small tool files (group 2)**

| File | Lines |
|---|---|
| `server/drivers/agents-catalog-goldens/full.tools-list.json` | 2,549 |
| `server/drivers/agents-catalog-goldens/bridged.tools-list.json` | 609 |
| `server/drivers/agents-catalog-goldens/profiles.json` | 1,909 |
| `server/drivers/agents-catalog-goldens/bridged.profiles.json` | 758 |
| 25 files `server/drivers/agents-*-tool(s).ts` (from `agents-app-settings-tool.ts`, 27, to `agents-workflow-tool.ts`, 101) | 6 to 101 each |
| `agents-<product>-tools.test.ts`, `agents-usage-tool.test.ts`, `agents-wait-tools.test.ts`, `agents-options-card.test.ts` | 27, 58, 138, 86 |

**The connection (group 3)**

| File | Lines |
|---|---|
| `server/drivers/agents-mcp.ts` | 75 |
| `server/drivers/agents-proxy.ts` | 33 |
| `server/drivers/agents-client.ts` | 57 |
| `server/drivers/agents-mcp-env.ts` and test | 10, 13 |
| `server/drivers/agents-timing.ts` | 19 |
| `server/drivers/agents-bridge.ts` | 228 |
| `server/drivers/agents-bridge.test.ts`, `agents-bridge-wire.test.ts`, `agents-bridge-chat.test.ts` | 532, 404, 162 |
| `server/routes/own-mcp-http.ts`, `own-mcp-http-path.ts` | 127, 3 |
| `server/drivers/own-mcp-http.ts` and test | 81, 140 |
| `server/drivers/turn-mcp.ts` and test | 129, 125 |
| `server/proxy-paths.ts` | 31 |
| `scripts/mcp-server.ts`, `server/mcp-server.test.ts`, `docs/mcp-server.md` | 1,411, 766, 157 |
| `server/routes/internal-mcp.ts` | 529 |
| `server/mcp-server-app.ts` and test | 52, 60 |
| `scripts/bundle-server.mjs` | 180 |

**Proxy tests (group 4)**

| File | Lines |
|---|---|
| `server/drivers/agents-proxy.test.ts` | 2,856 (seven consecutive ranges) |
| `server/agents-bridge.e2e.test.ts` | 385 |
| `server/agents-bridge-gates.test.ts` | 235 |

**Call dispatch and identity (group 5)**

| File | Lines |
|---|---|
| `server/drivers/agents-call.ts` and test | 996, 780 |
| `server/drivers/agents-call-cards.ts` and test | 89, 235 |
| `server/drivers/agents-call-triggers.ts` and test | 505, 158 |
| `server/drivers/agents-result.ts` and test | 31, 44 |
| `server/drivers/agents-blank-arguments.ts` | 66 |
| `server/trigger-tools.ts` and test | 245, 145 |
| `server/host/internal-body-ids.ts` | 13 |
| `server/host/turn-call-signals.ts` | 28 |
| `server/turn-dispatch-guard.ts` | 178 |

**The 128 limit, the bridge switch and the directory (group 6)**

| File | Lines |
|---|---|
| `server/agents-bridge-switch.ts` and test | 382, 884 |
| `server/agents-bridge-names.ts` and test | 18, 97 |
| `server/tool-count-limit.ts` and test | 138, 88 |
| `server/mcp-trim.ts` and test | 232, 170 |
| `server/mcp-gate.ts` and test | 428, 549 |
| `server/mcp-gate-config.ts` and test | 246, 207 |
| `server/mcp-directory.ts` and test | 565, 443 |
| `server/drivers/chat-mcp-tools.ts` | 953 |
| `server/tool-budgets.ts`, `shared/tool-budget.ts` | 21, 19 |
| `docs/agents-tool-bridge.md`, `docs/tool-selection.md`, `docs/feature-flags.md` | 225, 133, 123 |
| `docs/superpowers/specs/2026-11-01-mcp-in-chat-design.md` | 387 |
| `scripts/verify-local-tool-selection.ts`, `scripts/verify-tool-scope.ts` | 157, 121 |
| `server/drivers/acp/tool-scope.test.ts` | 168 |
| `evals/tool-choice/` (score, its test, cases, context, runner) | 40, 42, 18, 27, 86 |
| `server/drivers/pi-mcp-servers.ts` | 49 |

**Large results (group 7)**

| File | Lines |
|---|---|
| `server/tool-results.ts`, test, end-to-end test | 71, 78, 112 |
| `server/host/tool-results-sweep.ts` and test | 218, 167 |
| `server/host/late-tool-results.ts` and test | 91, 76 |
| `server/tool-result-spill.ts` | 12 |
| `docs/verification/tool-results.md` | 59 |
| `src/components/bot-settings/ToolBudgetLine.tsx` and DOM test | 33, 83 |

**`list_bots`, wiring and the bot box (group 8)**

| File | Lines |
|---|---|
| `server/peer-roster.ts` and test | 437, 566 |
| `server/contracts.ts` | 680 |
| `server/activity.ts` and test | 361, 267 |
| `server/system-prompt.ts` | 341 |
| `src/lib/ready-bots.ts` | 426 |
| `server/host/personal-reach.ts` | 104 |
| `server/drivers/claude-tool-search.ts`, `codex-mcp-mount.ts` | 138, 77 |
| `server/bot-box/broker.ts`, `broker-mcp.ts`, `broker-mcp-refusal.ts`, `broker-env.ts`, `broker-probe.ts`, `harness-gate.ts`, and the five tests | 231, 85, 31, 88, 49, 87. Tests: 165, 143, 157, 60, 66 |

**Documents and history (group 9)**

| File | Lines |
|---|---|
| `docs/agents-tool-bridge.md`, `docs/runtime-contract.md` | 225, 144 |
| `docs/verification/README.md`, `engines.md`, `claude-tool-lifecycle.md`, `openai-tools.md`, `tool-results.md` | 385, 197, 144, 212, 59 |
| `docs/superpowers/specs/2026-11-12-app-settings-tool-design.md` | 253 |

**Ranges** (not complete):

- `server/index.ts` (15,258 lines): 1540-1899, 2899, 5380-5435,
  8100-8159, 9600-9612, 12380-12392, 12540-12566, 12670-12860,
  12900-13174, 13624.
- `server/drivers/claude.ts`: 400-430, 960-1159. `codex.ts`: 400-574,
  970-1000. `acp/core.ts`: 180-198, 280-283, 880-969, 1120-1199,
  1352-1356. `pi-mcp-extension.ts`: 1-299, 470-761. `openai-chat.ts`:
  585-700. `mcp-remote-proxy.ts`: 86-383. `antigravity.ts`: 1-40,
  150-340.
- `CONTRIBUTING.md`: 1-112, 228-427. `docs/self-hosting.md`: 590-602,
  926-934, 1060-1124, 1690-1829.
- `server/host/conversation-folder-cleanup.ts`, `orphan-sweep.ts`,
  `server/routes/mcp-servers.ts`, `src/components/McpServersPanel.tsx`:
  the lines that use the result folders and the tool budget.
- Git: the messages, the file lists and some diffs of `d83f5b3b3`,
  `e086adf6b`, `9413b5147`, `ddab4356b`, `41c89c416`, `e4dd55c19`,
  `00018c7ee`, `76b0a368b`, `a96950e01`, `4776d25b0`, `81ad92cf3`,
  `b945b7b98`, `ffd126e54`, `f6af8a06e`, `28fb7ce7f`, `3f15b33c4`. The
  release notes of v0.1.76, v0.1.101, v0.1.111, v0.1.120, v0.1.141 and
  v0.1.180.

**Ours:** `README.md`, `docs/plan/README.md`, `docs/decisions.md`,
`docs/comparison.md`, the three research files named above, and all 302
lines of Rust in `crates/`.

**Read again at `238f2c67e`** (the update to v0.1.187). The line counts
above stay at `eee23ebbe`. These files changed, with their line counts at
`238f2c67e` (at `eee23ebbe` in brackets). "Diff" means that the reader read
the diffs of the range on the file, not the whole file.

| File | Lines | How |
|---|---|---|
| `server/drivers/agents-mcp.ts` | 81 (75) | whole |
| `server/drivers/agents-mcp-env.ts` | 13 (10) | whole |
| `server/drivers/agents-proxy.ts` | 31 (33) | whole |
| `server/agents-turn.ts` | 135 (101) | whole |
| `server/tool-list-budget.ts` | 245 (new) | whole |
| `server/tool-schema-profile.ts` | 414 (294) | whole |
| `server/drivers/own-mcp-http.ts` | 88 (81) | whole |
| `server/routes/own-mcp-http.ts` | 128 (127) | whole |
| `server/drivers/agents-catalog.ts` | 914 (886) | lines 1-560 and 820-914 whole, 560-820 by search, all diffs |
| `server/drivers/agents-chat-folders-tool.ts` | 68 (new) | whole, in its commit |
| `server/drivers/agents-main-thread-tool.ts` | 38 (new) | whole, in its commits |
| `server/drivers/agents-board-tools.ts` | 75 (new) | whole, in its commits |
| `server/advertised-schema.ts` | 90 (new) | whole, in its commit |
| `server/drivers/session-tool-budget.ts` | 106 (new) | lines 1-40 |
| `server/routes/internal-threads.ts` | 218 (144) | lines 134-177, diff |
| `server/drivers/agents-call.ts` | 1,000 (996) | diff |
| `server/drivers/agents-catalog-profile.ts` | 72 (69) | diff |
| `server/agent-tool-policy.ts` | 35 (34) | diff |
| `server/peer-roster.ts` | 492 (437) | diff |
| `server/drivers/chat-mcp-tools.ts` | 981 (953) | diff |
| `server/drivers/turn-mcp.ts` | 142 (129) | diff, lines 30-58 and 118-131 |
| `server/mcp-gate.ts` | 441 (428) | diff |
| `server/drivers/pi-mcp-servers.ts` | 52 (49) | diff |
| `server/bot-box/broker.ts` | 246 (231) | diff |
| `server/system-prompt.ts` | 352 (341) | diff |
| `server/contracts.ts` | 702 (680) | diff |
| `server/activity.ts` | 363 (361) | diff |
| `scripts/mcp-server.ts` | 1,403 (1,411) | diff |
| `server/drivers/agents-call-cards.ts` | 91 (89) | diff |
| `server/drivers/agents-catalog-wire.test.ts` | 508 (472) | diff |
| `server/drivers/agents-proxy.test.ts` | 2,865 (2,856) | diff |
| goldens: `full.tools-list.json`, `profiles.json`, `bridged.profiles.json`, `bridged.tools-list.json`, `antigravity-cli.tools-list.json` | 2,636 (2,549), 2,099 (1,909), 806 (758), 609 (609), 2,793 (new) | names, bytes and counts by script |
| `server/index.ts` | 15,210 (15,258) | ranges 1588-1804, 7603, 8138, 8234, 9063-9091, 10014, 12725-12765, 12820-12828, 12969, 12994-13012 |
| `server/bot-link/far-side.ts` | | lines 40-95 |
| `server/drivers/antigravity-acp.ts` | | lines 780-800 |

**Read again at `54a74441f`** (the update to v0.1.190). The tables above
stay at their commits. Line counts at `54a74441f`, with the count at
`fa1a92378` in brackets.

| File | Lines | How |
|---|---|---|
| `server/drivers/agents-pages-tools.ts` | 43 | whole |
| `server/pages/store.ts`, `publisher.ts`, `owner-links.ts`, `owner-files.ts`, `service.ts` | 137, 357, 233, 78, 75 | whole |
| `server/pages/access.ts`, `client.ts`, `bundle.ts`, `live.ts`, `owner-files.test.ts`, `owner-links.test.ts` | | whole, by the reader of the pages |
| `server/routes/published-pages.ts` | 142 | whole |
| `src/lib/app-links.ts` and test | | whole, by the reader of the pages |
| `server/tool-list-budget.ts` | 264 (245) | whole |
| `server/drivers/session-tool-budget.ts` | 106 (106) | whole |
| `server/drivers/own-mcp-session-budget.ts`, `server/tool-list-share.ts` | 88, 68 | whole, by the reader of the budget |
| `server/drivers/agents-blank-arguments.ts` | | whole, by the reader of the budget |
| `server/tool-schema-profile.ts` | 439 (414) | whole, by the reader of the schemas |
| `server/routes/own-mcp-http.ts` | 132 (128) | diff, lines 12-21, 36-68, 112-131 |
| `server/agents-bridge-switch.ts` | 382 (382) | diff, lines 40-47 |
| `server/drivers/antigravity.ts` | 508 (505) | diff, lines 200-225 |
| `server/drivers/agents-call.ts` | 1,000 (1,000) | lines 78-105, 214-221, 972 |
| `server/request-auth.ts` | | lines 76-78, 550-560 |
| goldens: `profiles.json`, `bridged.profiles.json`, `full.tools-list.json` | | names and bytes of each profile by script; the entry of `publish_page` |
| `server/index.ts` | 15,157 (15,200) | single lines found by search (section "Changes up to `54a74441f`") |
| all diffs of the owned commits (not `enterprise/`) | | whole |

**Read again at `b73c43d5e`** (the update to v0.1.192). Line counts at
`b73c43d5e`, with the count at `54a74441f` in brackets.

| File | Lines | How |
|---|---|---|
| `server/agents-turn.ts` | 138 (135) | lines 1-70, 96-138, and the diff |
| `server/drivers/agents-catalog-profile.ts` | 75 (72) | lines 15-30, 55-75, and the diff |
| `server/drivers/agents-catalog.ts` | 917 (914) | lines 880-917, and the diff |
| `server/drivers/agents-mcp-env.ts` | 13 (13) | lines 5-13 |
| `server/bot-box/env.ts` | 95 (95) | diff |
| goldens: `profiles.json`, `bridged.profiles.json` | 2,164 (2,099), 830 (806) | names, bytes and counts of each profile by script, and the diff |
| `server/drivers/agents-catalog-wire.test.ts`, `agents-bridge-wire.test.ts` | 526 (508), 410 (408) | diff |
| `server/request-auth.ts` | 786 (785) | diff, and the cited lines found by search |
| `server/index.ts` | 15,153 (15,157) | diff of the range, lines 1574-1610, 1795-1807 |
| the diff of `801c1ff7f` (its teammate skills part) and of `e9ab2c9a7` | | whole |

### Group `gap-goldens` (batch 24)

Read at `741b0e8684` for the subsection "Goldens commits `442707e6ad` and
`7d66156ff2`".

| File | Lines | How |
|---|---|---|
| `server/drivers/agents-catalog-wire.test.ts` | 540 | whole |
| `server/drivers/agents-bridge-wire.test.ts` | 416 | whole |
| `server/drivers/agents-tool-cues.ts` and test | 16, 39 | whole |
| goldens: `profiles.json`, `bridged.profiles.json` | 2,358, 898 | each entry (name, bytes, sha256, tool names) by script, at `442707e6ad^`, `442707e6ad`, `7d66156ff2^`, `7d66156ff2` and `741b0e8684`; the diffs of the two commits |
| goldens: `full.tools-list.json`, `bridged.tools-list.json` | 2,799, 731 | each tool by script (names, the "Use for" sentences, the compact bytes); the diffs of the two commits |
| goldens: `antigravity-cli.tools-list.json` | 2,852 | its three server lists by script (58, 23 and 5 tools), and the commits that change it in the range |
| `server/index.ts` | 15,150 | lines 8235 and 9999, and the enclosing function names, found by search |
| the diffs of `442707e6ad` and `7d66156ff2` (not `enterprise/`) | | whole for `server/`; the file list only for `evals/` |

### Batch 25

Read at `551b3a887f` for "Changes up to `551b3a887f` (v0.1.199 and
after)".

| File | Lines | How |
|---|---|---|
| `server/drivers/mcp-lazy-catalog.ts` and test | 151, 67 | whole |
| `server/mcp-tool-menu.ts` and test | 81, 63 | whole |
| `server/drivers/chat-parallel-tools.ts` | 126 | lines 60-126 |
| `server/advertised-schema.ts` | 95 | the diff, lines 1-16, 66-95 |
| `server/tool-schema-profile.ts` | 484 | the diff, lines 72-94, 340-477 |
| `server/drivers/chat-mcp-tools.ts` | 977 | the diff, lines 90-118, 765-815, 866-879, 944-950 |
| `server/drivers/openai-chat.ts` | | the diff lines on the pins, lines 175-185, 470-474, 564-568, 876 |
| `server/drivers/chat-direct-mcp.ts` | | lines 176-196 |
| `server/composio.ts` | | lines 240-270 |
| `server/index.ts` | 14,915 | partial: lines 2905-2928, 8216, 8234, 9970-9998, 11425-11427, and the lines found by search |
| the backend diffs of `37e62952ef` (its tool list part) and `db1507639c` (its schema part) | | whole for the files above |

### Batch 26

Read at `3597bf62b6` for "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)".

| File | Lines | How |
|---|---|---|
| `server/drivers/claude-asks.ts` | 176 | whole |
| `server/drivers/claude-unusable-tools.ts` and test | 96, 70 | whole |
| `server/drivers/claude.ts` | 1,793 | partial: lines 714-757, 862, 882, 1013, 1781-1793, and the diff of `55e166825a` |
| `server/browser-upload.ts` | 146 | whole |
| `server/browser/cdp/connection.ts` | 255 | lines 1-220 |
| `server/browser/cdp/wait.ts` | 202 | lines 54-110 and the diff |
| `server/browser/cdp/keyboard.ts` | 508 | lines 410-495 |
| `server/browser/backends.ts` | 289 | lines 240-289 |
| `server/browser/chrome/wrapper.ts` | | the diff of `4fb8c7a143`, lines 229-254 |
| `server/cloud-browser/index.ts` | 610 | partial: lines 20-30, 150-310, 405-560, and the diff of `3307ebe2a7` |
| `server/cloud-browser/companion.ts` | 293 | lines 140-275 |
| `server/cloud-browser/remote.ts` | 309 | lines 170-215, 290-309 |
| `server/cloud-browser/rails.ts` | 287 | the diff of `3307ebe2a7` |
| `server/host/browser.ts` | | lines 310-320, 345-360, 380-386, 445-450, 925-946 |
| `server/browser/engines.ts` | | lines 261-264, 346-349 |
| `server/drivers/chat-mcp-tools.ts` | | the diff of `181d94661c`; lines 94, 111, 781, 879-888 |
| `server/drivers/agents-catalog.ts` | | the diffs of `33b48293fd` and `8f23bf6eab` |
| `server/drivers/agents-catalog-goldens/profiles.json` | | the bytes at five commits |
| the tests of the browser commits | | the diffs |
| `server/index.ts` | 14,888 | partial: lines 8007, 8058, 8066, 8223, 9994, 12875-12905 |
| `server/workspace.ts` | | lines 336-342, 425-445, 479, 500 (note of batch 26) |
| `server/drivers/agents-catalog.ts` | | lines 530-550 (`memory_update`), 899-911 |
| `server/drivers/memory-search-text.ts` | | lines 68-75 |

## 3. How it works

### 3.1 Two MCP servers with the same tool name

The reference has two MCP servers. They share no code. Do not mix them up.

| | The `agents` server (for engines) | `scripts/mcp-server.ts` (for outside apps) |
|---|---|---|
| Who starts it | An engine of a bot, on each turn | Claude Desktop, Cursor or another MCP app of the person |
| Code | `agentsMcp(env)`, `server/drivers/agents-mcp.ts:21-75`, JSON-RPC by hand | 1,411 lines, JSON-RPC by hand |
| Server name, version | `<product>-agents`, `0.1.0` (`agents-mcp.ts:34-39`) | `<product>-mcp`, `1.1.0` (`mcp-server.ts:1279-1282`) |
| Protocol version | the client's version, else `2024-11-05` | one of four, else `2025-11-25` (`:1270-1273`) |
| Tools | 41 to 70 for each conversation (section 3.3) (commits `07e6de9c6`, `c7cee3fc0`, `b01e838f0`) (changed in v0.1.187) | a fixed list of 20 (`:153-471`) |
| Who it acts as | one bot, in one thread, in one turn | the person, on any bot |
| Calls go to | `/api/internal/*` with the turn's bearer | the public API with a paired session token |

Both have a tool with the name `list_bots`. They are different tools
(`server/mcp-server.test.ts:80-110`). The rest of this file is about the
`agents` server only. The outside server is part 33 of
[`../README.md`](../README.md).

`server/routes/internal-mcp.ts` is not the transport of the engines. It is
`/api/internal/mcp-servers`, the server side of the tool `mcp_server`, which
manages the person's own MCP servers (`internal-mcp.ts:23`). That is part 20.

### 3.2 Turn start: the bearer and the record

1. A turn of a thread starts. `beginInternalCapabilityGeneration(threadId)`
   revokes the previous generation of the thread and makes a new random
   generation id (`server/index.ts:1642-1647`). So one turn of a thread is
   active at a time.
2. The host decides if the engine gets the tools:
   `instance.adapter.capabilities.agentsMcp === true`
   (`index.ts:7603`, `:2899`, room turns `:9607`). This is a capability
   flag of the driver (`server/contracts.ts:257-258`).
3. `agentsIntegration(...)` builds the server: `{ command: node, args:
   [<agents-proxy>], env }` (`index.ts:1789-1806`). The env comes from
   `agentsServerEnv(conversation, turn, bearer, harnessUrl)`
   (`server/agents-turn.ts:36-60`).
4. The bearer function calls `mintInternalCapability({ botId, threadId,
   kind: "agents", createdBots: 0, openedThreads: 0, ...turn })`
   (`index.ts:1667-1683`).
   - It throws "cannot mint an integration capability for an inactive
     turn" when the generation is not active.
   - The token is `sessionBearer`: stable for one bot, thread, kind and set
     of grants (`index.ts:1649-1665`). `engine-prestart.ts:21-29` keeps the
     token while the grants JSON is the same, else it makes
     `randomBytes(24)` in hex.
   - The grants leave out the generation, the depth, the hand-off and the
     skill authoring flag. They include the approval mode
     (`index.ts:1658-1661`).
   - With `perTurn`, the token is new each turn. The computer integration
     uses this: "an engine whose own process bridges into a machine that
     can stop between turns needs a fresh start, which a new bearer forces"
     (`index.ts:1671`).
5. The record behind the token is for one turn. It has the bot, the thread,
   the generation, the depth, the kind, the grants, counters for the turn
   (bots made, threads opened, room posts, files attached), an orphan time
   of 30 days and the start time (`index.ts:1574-1609`). It is in memory
   only: `Map<token, InternalCapability>` (`:1609`).
6. Why the token is stable and the record is not: "The bearer is part of
   the engine's launch contract, so it stays stable per bot, thread and
   grants; the record behind it is per turn and honoured only during one.
   Security invariant: a turn's depth, the hand-off it runs for and whether
   it may author skills are read from that record on every call, never from
   the engine" (`index.ts:1649-1651`). Before v0.1.96 the token was new on
   each turn. The token is part of the MCP config, and the drivers compare
   that config to reuse a process. So "every turn relaunched Claude with
   --resume and ran ACP's session/load" (commit `e086adf6b`).

The limits of one turn, kept in the record (`index.ts:1603-1606`,
`:1785-1786`):

| Limit | Value |
|---|---|
| Files attached | 10 |
| Room posts | 3 |
| Bots made | 4, with at most 4,000 characters of instructions each |
| Depth of hand-offs | 1 (`MAX_COMMS_DEPTH`) |
| Bots in a workspace | 100 |

### 3.3 `tools/list`: the catalog, the profile and the role

1. The harness puts the facts of the conversation in the env of the proxy
   (`agents-turn.ts:36-60`):
   - `OMB_HARNESS_URL`, `OMB_BOT_ID`, `OMB_THREAD_ID`, `OMB_COMMS_TOKEN`.
   - flags as `"1"` or `"0"`: skill authoring, workflows, memory, shared
     computers, cloud home, team people, room, voice notes, X research,
     research, image generation, meetings, app hosting, computer
     selection, local VM.
   - `roleToolEnv(bot)`: `OMB_CHIEF_OF_STAFF` and the helper bot flag
     (`server/chief-level.ts:34-37`).
   - `OMB_TOOLS_OFF`: the groups of tools that the person turned off.
2. Some flags come from rules, not from one setting
   (`agents-turn.ts:36-60`):
   - research = the host has X and research, and the bot did not turn X
     research off.
   - meetings = the host has meetings and the turn is not in a room.
   - computer selection = not in a room, the bot's computer is not off, no
     team computer, and a person drives the turn.
3. The proxy reads the env one time when it starts:
   `catalogProfileFromEnv(env)` (`agents-catalog-profile.ts:46-69`).
   "Everything is off unless the harness says \"1\"". Three flags are on
   unless `"0"`: workflows, memory and the local VM. At `b73c43d5e` a
   fourth, `OMB_TEAMMATE_SKILLS`, is on unless `"0"`
   (`agents-catalog-profile.ts:62` at `b73c43d5e`) (changed in v0.1.192).
4. `agentsToolList(env)` (`agents-mcp.ts:14-19`):
   1. `available = availableTools(profile)`.
   2. with the bridge on (`OMB_AGENTS_TOOL_BRIDGE === "1"`), the listed
      tools are the bridge's short list (section 3.8).
   3. else, with `OMB_AGENTS_DEFER_TOOLS === "1"` (Claude with tool
      search), the tools get a defer mark (step 7).
   4. else the listed tools are all available tools.
   5. (commit `09a4d73cb`) (changed in v0.1.187) the listed tools then go through
      `toolsForShareProfile` (`server/drivers/agents-mcp.ts:21-23` at
      `238f2c67e`). Only a native Antigravity CLI session gives the server
      a share of a byte budget, and only then does the list change. See
      "Changes up to `238f2c67e`".
   6. (commit `68991787a`) (changed in v0.1.187) at `tools/list`, under the Gemini schema profile,
      `fitToolListForBudget` fits the list under 56,000 bytes before the
      cut of step 8 (`agents-mcp.ts:52` at `238f2c67e`).
5. `availableTools(profile)` (`agents-catalog.ts:834-848`):
   1. `catalogTools(profile)` filters the catalog (step 6).
   2. `withoutToolsOff` removes the groups that the person turned off.
   3. on a cloud home, it removes `vm_exec` and narrows the choices of
      `select_computer` to auto, cloud and browser. With no container
      runtime, it removes `vm_exec` and the "vm" choice. The reason: "A
      model shown a tool it cannot use spends turns finding out"
      (`:840-841`).
   4. `advertisedSchema` on each tool (section 3.3.1).
6. `catalogTools(profile)` (`agents-catalog.ts:857-886`). This table has
   each condition that adds or removes a tool:

| Tool or tools | Listed only when | Line |
|---|---|---|
| `create_options_card` | the bot is the Watcher bot (one fixed id) | `:859` |
| `memory_update`, `memory_log` | memory is not off | `:860` |
| `select_computer` | computer selection is on | `:861` |
| `wait_until`, `list_waits`, `cancel_wait`, `check_back`, `burst`, `rename_thread`, and (commits `c7cee3fc0`, `b01e838f0`) (changed in v0.1.187) `set_main_thread` and `chat_folders` | not a room | `:822-823`, `:862`; at `238f2c67e` `:846`, `:885` |
| (commits `07e6de9c6`, `c01144826`) (changed in v0.1.187) `board_add`, `board_list`, `board_update` | `OMB_TEAM_BOARD` is `"1"`, which since `c01144826` means a Team Cloud | `agents-catalog.ts:885`, `server/index.ts:1804` at `238f2c67e` |
| `generate_image`, `edit_image` | image generation is on | `:863` |
| `publish_app`, `check_app_hosting` | app hosting is on | `:863` |
| 5 meeting tools and `reset_cloud_computer` | meetings is on | `:864` |
| `run_workflow`, `workflow_edit` | workflows are not off | `:865` |
| `skills_list`, `skill_manage` | skill authoring is on | `:866-868` |
| `list_shared_computers`, `shared_computer` | shared computers are on | `:869-871` |
| `ask_for_computer` | shared computers, a cloud home, and not a team | `:872` |
| `send_voice_note` | voice notes are on | `:873-875` |
| (commit `a4f3367465`) (changed in v0.1.194) `generate_video` | video generation is on (`profile.videoGeneration`) | `agents-catalog.ts:895` at `68e42e6e61` |
| (commit `a4f3367465`) (changed in v0.1.194) `generate_speech` | speech is on (`profile.speech`) | `agents-catalog.ts:905` at `68e42e6e61` |
| `x_search` | X research is on | `:876-877` |
| `research_search`, `research_endpoint`, `research_call` | X research and research are on | `:876-877` |
| 7 Chief tools: `create_bot`, `list_team_setup`, `list_team_library`, `propose_team_setup`, `propose_bot_deletion`, `manage_room`, `retry_thread` | the bot is a Chief | `:814-816`, `:878-880` |
| the fields `for_bot_id` and `browserProfile` of `propose_profile`, `propose_model`, `reset_cloud_computer` | the bot is a Chief (else the fields and their sentence are removed) | `:817-818`, `:880-884` |
| (commit `718d02334`) (changed in v0.1.187) the action `teammates`, the field `changes` and their sentence in `skill_manage` | the bot is a Chief (else they are removed) | `agents-catalog.ts:904-907` at `238f2c67e` |
| (commit `801c1ff7f`) (changed in v0.1.192) the same action, field and sentence for a Chief | `OMB_TEAMMATE_SKILLS` is not `"0"` (the server setting `teammateSkills` is not `off`) | `agents-catalog.ts:901-911` at `b73c43d5e` |
| `list_unread_notifications`, `mark_notifications_read` | the bot is the helper bot (added last) | `:885` |
| `vm_exec` | not a cloud home, and a local VM can run | `:836-846` |
| any tool of a group in `OMB_TOOLS_OFF` | the group is not off | `agents-tool-groups.ts:40-48` |

   All other tools are always listed, for example `list_bots`,
   `coordinate_bots`, `assignment_status`, `message_person`, the trigger
   tools and `mcp_server`.

7. Claude with tool search (`server/drivers/agents-claude-defer.ts`):
   - The Claude driver mounts the server with `alwaysLoad: true` and sets
     `OMB_AGENTS_DEFER_TOOLS=1` only when tool search is on
     (`claude-tool-search.ts:134-138`).
   - Each tool outside a small set gets
     `_meta: { "anthropic/alwaysLoad": false }` (`:29-34`). Claude Code then
     keeps it behind its own tool search. This needs Claude Code 2.1.285 or
     later, checked on 2.1.321 (`:1-4`).
   - The set that stays loaded: `tool_result_read`, `list_bots`,
     `message_person`, `create_options_card`, and for a Chief also
     `coordinate_bots` (`:13-21`).
   - Why `list_bots` stays: "a deferred list_bots loses to Claude Code's
     own ListAgents when the bot inherits this machine's setup" (`:9-10`).
8. The proxy cuts the list to the turn's tool limit, if a limit is set:
   `capToolListResult` with `toolLimitFromEnv` (`agents-mcp.ts:23`, `:46`).
   It keeps the first N tools (section 3.9).
9. The list does not change in a turn. Neither server sends
   `notifications/tools/list_changed` (`agents-mcp.ts:34-39`). A change to
   the person's MCP servers reaches the bot "on your next turn"
   (`internal-mcp.ts:31-37`).

#### 3.3.1 Two schemas for each tool

- The catalog has the full schema of each tool. Each call is checked
  against it: `outOfBounds(name, fullInputSchema(name), args)`
  (`agents-call.ts:219`, `agents-schema.ts:103-111`).
- `tools/list` sends a shorter schema (`advertisedSchema`,
  `agents-schema.ts:54-56`). It leaves out only these keywords, which the
  check enforces: `minLength`, `maxLength`, `minimum`, `maximum`,
  `minItems`, `maxItems`, `uniqueItems`, `pattern` (`:8`). A bound is left
  out when the description states the number, or when it is generous
  (at least 200 characters, at least 32 items), or when it is a minimum of
  1 (`:25-34`).
- The check does not test types, enums or required fields. Each tool checks
  its own, because "several accept a stringified object, a camelCase alias
  or a case variant on purpose" (`agents-schema.ts:99-102`).
- The refusal text: "`<tool>` was not run: `<problem>`; ... and N more. Fix
  these and call it again." It shows at most 4 problems (`:13`, `:110`).
- The schemas have no `oneOf`, `anyOf`, `allOf`, `const`, `format` or
  `$ref`. "several agent CLIs flatten or drop JSON-Schema composition when
  converting MCP tools, and a model that never saw the branches guesses
  shapes" (`agents-catalog.ts:31-32`). "$ref/$defs do not survive provider
  conversions" (`:64`). A test refuses these keywords
  (`agents-catalog-wire.test.ts`).
- A free object keeps `additionalProperties: true`, because "Moonshot reads
  a bare `{\"type\":\"object\"}` as endless recursion"
  (`agents-schema.ts:6-7`).

#### 3.3.2 Merged tools and old names

- Some tools do several things. Each call has a member name, for example
  `trigger` with `action: "create"` is the member `create_trigger`
  (`packages/phone-protocol/src/agents-tool-names.ts:20-32`).
- Old names still work as calls, but are not listed: `list_triggers`,
  `list_trigger_events`, `create_trigger`, `manage_trigger`,
  `create_room`, `session_read`, `update_widget`, `update_html`,
  `x_user_posts`, `x_post`, `x_profile` (`:45-67`). The reason: "an engine
  session that saw it, a saved skill or memory, or an external runtime may
  use one" (`:34-35`).
- An old name works only where its target tool is listed: "never a way to
  a tool this turn was not given" (`agents-mcp.ts:53`).
- Security rule: "an engine may remember \"always allow\" by a tool's
  name, so a tool never does anything more destructive than each of its
  members did alone: deleting a trigger is a tool of its own"
  (`agents-tool-names.ts:3-5`).

#### 3.3.3 The size of the list

From the golden files (group 2):

| Profile | Tools | Bytes of `tools/list` | At `238f2c67e` (changed in v0.1.187) | At `54a74441f` (changed in v0.1.190) | At `eb9059671` (changed in v0.1.193) |
|---|---|---|---|---|---|
| default (a Chief) | 55 | 61,780 | 57 tools, 63,257 B | 57 tools, 63,299 B | 58 tools, 63,964 B |
| not a Chief | 48 | | 50 tools, 54,709 B | 50 tools, 54,751 B | 51 tools, 55,416 B |
| default in a room | 48 | | 48 tools, 57,438 B | 48 tools, 57,480 B | 49 tools, 58,145 B |
| not a Chief, in a room (smallest) | 41 | 48,580 | 41 tools, 48,890 B | 41 tools, 48,932 B | 42 tools, 49,597 B |
| fullest in the goldens | 68 | 74,796 | 70 tools, 76,824 B | 70 tools, 76,866 B | 71 tools, 77,531 B |
| all tools of the catalog | 78 | not pinned | 83 tools, not pinned | 83 tools, not pinned | not counted |

At `238f2c67e` the goldens have 33 profiles (two new ones with the board
tools) and a third golden for the native Antigravity CLI. A room keeps 48
tools because `set_main_thread` and `chat_folders` are refused in a room
(`07e6de9c6`, `c7cee3fc0`, `b01e838f0`; see "Changes up to `238f2c67e`").

- The page `docs/agents-tool-bridge.md:3-4` says "27 to 39 tools, 43 to 57
  KB". That was true at v0.1.111. It is stale now.
- No golden profile turns meetings on, so the 5 meeting tools and
  `reset_cloud_computer` are not pinned by bytes.

### 3.4 How each engine gets the tools

| Engine | How the server is attached | Name the model sees |
|---|---|---|
| Claude Code | `--mcp-config` file, mode 0600, removed at the end of the turn, with `--strict-mcp-config` (`claude.ts:1007`, `:1102-1107`) | `mcp__agents__<tool>` |
| Codex | `-c mcp_servers.agents.*` overrides. The env is passed by name only (`env_vars`), so the token is not in the process list (`codex-mcp-mount.ts:26-33`). `tool_timeout_sec=960` (`codex.ts:488`). Approval mode `approve` (`codex.ts:487`) | `<tool>` (no prefix) |
| ACP engines | in `mcpServers` of `session/new`, `session/load` or `session/resume` (`acp/core.ts:897-899`, `:1137-1140`, `:1182`). Copilot gets a launcher file `--additional-mcp-config` | `agents__<tool>` |
| Pi | a 0600 file in `OMB_MCP_CONFIG`, read by an extension (`pi.ts:398-426`, `pi-mcp-servers.ts:26`). (commits `696a3bfb6`, `87fdf2c5d`) (changed in v0.1.187) The server named `agents` gets `startupMs: agentsStartupMs()`, 20 s or more, not the 8 s of the other servers (`pi-mcp-servers.ts:49` at `238f2c67e`) | `agents_<tool>` |
| Chat API driver | the harness is the MCP client and starts the proxy itself (`chat-mcp-tools.ts:555-556`) | `agents_<tool>` |

The prefixes are in `agents-bridge.ts:68-70`.

Points of each engine:

- **Claude.** Without `--strict-mcp-config`, "every turn gets this
  machine's MCP servers, connectors, skills, hooks and CLAUDE.md (one
  desktop: 407 tools, ~10k tokens)" (`claude.ts:1007`). `list_bots` is
  allowed before the turn, "or the CLI's own ListAgents look-alike shadows
  it" (`claude.ts:1034`).
- **Codex.** "Codex hands MCP children its shell environment, so mounted
  variables ... leave that shell" (`codex.ts:525`). The mounted names go in
  an exclude list of the shell, and shell snapshots are turned off
  (`codex.ts:526-535`). So the bearer does not reach the shell commands of
  the bot.
- **Codex timeout.** "Codex CLI otherwise ends an MCP tool call after the
  server's tool_timeout_sec, 60 by default in its config docs"
  (`agents-tool-limit.ts:1-3`). The value 960 s is "a lent computer's
  command of up to 900 seconds, plus the time its result takes to come
  back".
- **Warm processes.** Each driver keys its process or session on the list
  of servers, with the env and the bearer (`claude.ts:1142-1158`,
  `codex.ts:546-548`, `acp/core.ts:951-960`). That is why the bearer must
  be stable (section 3.2).

#### 3.4.1 The URL form (opt-in)

With `OMB_OWN_MCP_HTTP=1`, an engine reaches the server by HTTP, not by a
child process. The reason: "every engine process otherwise starts one Node
helper per server, about 7 threads each, all counted against a container's
pids limit" (`server/drivers/own-mcp-http.ts:1-8`).

1. `ownMcpOverHttp(server)` changes a stdio server to a URL only when the
   harness address is `http://127.0.0.1:<port>` and the args name the real
   proxy (`turn-mcp.ts:91-108`).
2. The URL is `<harness>/api/internal/mcp-http/agents`. The headers are
   `authorization: Bearer <token>` and `x-omb-agents-env`: base64url JSON
   of the profile settings (`turn-mcp.ts:96-101`). Only the names in
   `AGENTS_MCP_ENV` can travel (`agents-mcp-env.ts:5-10`). The token and
   the harness address are not in that list.
3. The route (`server/routes/own-mcp-http.ts`):
   - It is matched before the gate of `/api/internal/` (`index.ts:12566`).
   - It needs a `Bearer` header, else 401. It does not check the token
     itself (`:61-62`; `:62-63` at `54a74441f`). It builds a new `agentsMcp(env)` for each request.
   - Only POST (else 405). No event stream to open and no session id.
   - At most 16 requests in flight for one server and one token
     (`MAX_PENDING`, `:18`; `:19` at `54a74441f`). The 17th fails at once: "Too many pending
     <kind> requests."
   - A `tools/call` with `Accept: text/event-stream` gets an event stream
     with a keep-alive line every 15 s (`:20`, `:37-41`). (commit `af71d3169`)
     (changed in v0.1.190) At `54a74441f` the keep-alive of all streams
     with the same interval comes from one shared timer
     (`subscribeHeartbeat`), and the lines are `:21`, `:38-42` and
     `:116-119`.
4. A `tools/list` needs no harness call, so it works with any token in the
   header. A `tools/call` goes to the harness gate, where the token is
   checked (section 3.5).
5. (commit `7beafaa1f`) (changed in v0.1.187) The native Antigravity CLI gets the URL form with no
   setting: its `initialize` names no MCP transport, but it takes `http`
   servers (`server/drivers/antigravity.ts:216-218`,
   `own-mcp-http.ts:61-88` at `238f2c67e`; `antigravity.ts:219-221` at
   `54a74441f`; `:214-216` at `eb9059671`, changed in v0.1.193). (commit
   `be32e53f6`) (changed in v0.1.190) A change of
   its MCP servers now starts a new process (`restartOnMcpChange`,
   `antigravity.ts:202-204`; `:199` at `eb9059671`).
   The setting is off by default for Claude, Codex and most ACP engines. It
   is always off in the bot box, "where their HTTP clients have not been
   checked" (`own-mcp-http.ts:17-20`).
6. A tool selection on the bot keeps stdio, because the selection needs a
   gate process (`turn-mcp.ts:54-60`).

### 3.5 `tools/call`: from the engine to a route

**In the proxy** (`agents-mcp.ts:47-70`, `agents-call.ts:216-969`):

1. The engine sends `tools/call { name, arguments }`.
2. With the bridge on, `find_tool` and `use_tool` are handled first
   (section 3.8).
3. The proxy resolves an old name and checks that the tool is in
   `available` (the profile, not only the listed tools). Else:
   - a direct call gets the JSON-RPC error `-32602` "Unknown tool: NAME".
   - a call through `use_tool` gets a tool result with `isError` and the
     same words. The reason: "the chat runtime ends a turn on a protocol
     error" (`agents-mcp.ts:56`).
4. `callTool(name, args, context)`:
   1. resolve the old name again (`:217`).
   2. drop blank arguments (`dropBlankArguments`, `:218`). "Strict
      tool-calling engines send each optional field, as \"\" or null, when
      they mean to leave it out" (`agents-call.test.ts:116`).
   3. check the bounds of the full schema (`:219-220`). A refusal goes
      back before any HTTP call.
   4. find the handler: an `if` chain over the name. The last line is
      "Unknown tool: NAME" (`:968`).
5. The handler sends one HTTP request to the harness on loopback:
   `OMB_HARNESS_URL + /api/internal/<route>`, with
   `authorization: Bearer <OMB_COMMS_TOKEN>` (`agents-client.ts:42`).
   - It uses `node:http`, not `fetch`. "Node's fetch (undici 7.29 in
     Electron 43) fails a call after 300 s without response headers,
     whatever its signal allows" (`agents-client.ts:17-18`). So the call
     has no timeout of its own.
   - A status that is not 2xx throws `body.error ?? "HTTP <status>"`. There
     is no retry (`agents-client.ts:33-37`).
6. Before it answers, the proxy sends a timing receipt to
   `/api/internal/tool-timing` and waits for it up to 2 s
   (`agents-timing.ts:8`, `agents-mcp.ts:63`). "so the receipt is in the
   turn before the engine can end it ... A lost receipt costs only the
   timing, never the call" (`agents-timing.ts:1-3`).
7. The answer is `{ content: [{ type: "text", text }], isError? }`. A
   result of `shared_computer` with content parts goes back as it is
   (`passthrough`). A text result goes through the large-result step
   (section 3.10). A thrown error becomes a text result with `isError`.
   The proxy never sends `structuredContent`.
8. Calls of one turn are not in a queue. The proxy handles each line of
   stdin in its own promise (`agents-proxy.ts:29`; `:19-31` at
   `238f2c67e`, where `readStdioLines` splits only on a newline (commit `d0d95ebe9`) (changed in v0.1.187)), so answers can come
   back in another order.

**In the harness** (the gate of `/api/internal/`, `index.ts:12725-12785`):

1. Find the record of the token: a constant-time compare of the whole
   header with each live record (`authorizedInternalCapability`,
   `:1747-1759`). Else the late-results holder of an ended turn (section
   3.11). Else 401 `{ error: "unauthorized" }`. The bot must still exist.
2. An external runtime (a bot that runs outside the server, with a
   standing token) may call three routes only: `GET /api/internal/agents`,
   `GET /api/internal/assignment-status`, `POST
   /api/internal/coordinate-bots` (`:1617-1620`). Else 403.
3. (commit `6bf967b03`) (changed in v0.1.187) A turn of work from the person's other place while
   commands are off is refused the routes that change setup or start
   later work (`server/index.ts:12725`,
   `server/bot-link/far-side.ts:44-52`, `:70-72` at `238f2c67e`).
   Other refusals for some kinds of turn: read-and-draft turns, Bot API
   threads, guests (`:12737-12738`).
4. The kind of the record must match the route family. All agents tools are
   kind `agents`. Else 403 "this internal capability cannot access that
   service" (`:12739-12757`).
5. The query fields `self`, `fromBotId` and `botId` must equal the bot of
   the record. `fromThreadId` must equal its thread. Else 403 "the internal
   capability belongs to a different bot" or "... a different
   conversation" (`:12759-12769`). "The opaque bearer is the authority:
   refuse disagreeing sender ids, so a Full bot cannot reuse its token to
   impersonate a peer."
6. When the route reads a body, `readInternalBody` checks again that the
   turn is active. "Authorization at header time is not a lease: if the
   owning turn settled meanwhile, die before any side effect" (`:12772`).
   An ended turn gets 401 with this text: "This bot turn has already ended
   (it finished or was stopped), so this call was refused. Anything the call
   started before the turn ended may still have run."
   (`turn-dispatch-guard.ts:1-2`). Then `internalBodyRefusal` checks the
   body fields `fromBotId`, `botId`, `fromThreadId` and `threadId` in the
   same way (`host/internal-body-ids.ts:1-13`).
7. The route gets an abort signal tied to the turn
   (`turnCallSignals.signal`, `:12785`). "a revoked grant must reach a call
   already in flight, not only the next one"
   (`host/turn-call-signals.ts:3-4`).
8. The route takes the bot and the thread from the record, never from the
   call. Some routes check again before they commit
   (`canCommit: () => internalCapabilityIsActive(...)`, `:13120`,
   `:13144`, `:13166`).

**Identity in short.** The proxy knows `OMB_BOT_ID` and `OMB_THREAD_ID`. It
sends them as `fromBotId` and `fromThreadId` in many requests. These are
claims. The harness compares them with the record and refuses a claim that
does not agree. The proxy knows no turn id: "Which turn made it is the
harness's to know: a warm proxy serves many" (`agents-proxy.test.ts:1288`).

Arguments that the model sends with the names `fromBotId` or `fromThreadId`
are dropped by most handlers (`agents-proxy.test.ts:1467-1478`). Two
handlers put the model's arguments after their own ids:
`agents-image-tools.ts:10` and `agents-meeting-tools.ts:17`. A model value
can then win in the body. The image route and the meeting route take the
bot and the thread from their route context, not from the body
(`server/routes/image-tools.ts:136-190`, `server/meetings/routes.ts:65`),
so the claim has no effect there.

**Acting for another bot.** Only where a route allows it and checks the
authority: `for_bot_id` on the trigger tools goes to `triggerTarget`, which
needs the authority of the sender over that bot, "not just reach"
(`trigger-tools.ts:234-245`). A bot that is not a Chief still sees
`for_bot_id` on `trigger_info`, `trigger` and `delete_trigger`
(`agents-catalog-wire.test.ts:347-349`). Only the route refuses.

**Approvals.** `callTool` asks for no approval. The harness decides, and
the answer comes back as the state of a card (`completedProposalResult`,
`agents-call.ts:176-198`):

- applied: "No additional confirmation is needed."
- pending, or no state: "End this turn and wait ..."
- failed, cancelled or denied: an error, "Do not claim it was applied."

"Full Access is decided by the harness, never inferred from a model claim
or a local flag" (`agents-call.ts:176`).

**Answers that are not errors.** An engine ends a turn on a failed call.
So some refusals come back without `isError`:

- `instructionOnly`: a refusal that only says that nothing is left to do
  (`agents-result.ts:6-10`).
- `assignment_status` for an assignment that this turn sent: "An id this
  turn sent is an instruction to finish the turn, not a failed call that
  ends it" (`agents-call.ts:347-348`, since v0.1.179, commit `28fb7ce7f`).
- a trigger id that is not this bot's (`agents-call-triggers.ts:425-426`).

### 3.6 `list_bots`

`list_bots` is the first tool of our step 12, so this section has all of
it.

**The definition** (`agents-catalog.ts:201-206`,
`full.tools-list.json:226-238`):

```json
{
  "name": "list_bots",
  "description": "List every other bot (agent) you can contact, in every department, with its department, model and current status. Call this to discover exact teammate IDs before assigning work or asking advice with coordinate_bots.",
  "inputSchema": { "type": "object", "properties": {} },
  "annotations": { "readOnlyHint": true, "destructiveHint": false, "idempotentHint": true, "openWorldHint": false }
}
```

- The schema has no `additionalProperties: false` and no `required`, unlike
  most tools.
- The annotations come from an exact list of reviewed read-only tools
  (`server/agent-tool-policy.ts:3-26`): "Names, prefixes or third-party
  annotations alone must never grant read access" (`:1-2`). The list has 16
  names at `238f2c67e` (commit `07e6de9c6`) (changed in v0.1.187). It had 15 names, for example `list_bots`, `assignment_status`, `tool_result_read`.
- It is in each profile, in the short list of the bridge, and always
  loaded on Claude.

**The flow:**

1. The engine calls `list_bots` with `{}`.
2. The proxy calls `GET /api/internal/agents?self=<OMB_BOT_ID>` with the
   bearer (`agents-call.ts:358-359`).
3. The gate checks the token, the kind `agents`, and that `self` is the bot
   of the record (section 3.5).
4. The route (`index.ts:13006-13024`) calls
   `personalReach.peers(store.bots, sender, threadId)`, which uses
   `reachablePeers` (`peer-roster.ts:147-154`):
   1. keep a bot that the sender can reach (`canReach`: not itself, not
      hidden, the same audience), or the extra rule of the personal helper
      bot (`host/personal-reach.ts:61-63`). A personal helper bot never
      sees the helper bots of other people (`:38-41`).
   2. sort: the sender's own department first, then the others by the
      lower-case department name.
5. For each bot, the route makes a row:
   `{ id, name, section, model, busy, status, statusText, title?, description? }`.
   - `section` is `""` for no department.
   - `model` is `bot.modelSelection.model`.
   - `status` comes from `peerStatus(activity, busy)`, and `statusText`
     from `peerStatusWords` (`peer-roster.ts:89-112`): "available",
     "working right now", "waiting on the user", "not responding",
     "unavailable — needs setup".
6. The route adds two more kinds of rows, with no audience filter
   (`index.ts:13023`):
   - bots of a linked server: `link-<peer>-<botId>`, status `linked` or
     `offline` (`bot-link/link.ts:769-772`).
   - remote teammates: `remote-<id>`, status `remote`, status text "on
     another server (<host>)" (`host/remote-teammate-handoff.ts:266-268`).
7. The proxy makes text (`agents-call.ts:360-372`):

```text
Bots you can reach (every department; you can contact any of them):
- <name>[ — <title>][ (<description, first 120 characters>)] [id: <id>, model: <model>[, department: <section or General>][, <statusText unless available>]]
...

Use coordinate_bots for concrete work or, with consult: true, for advice, then end your turn. Busy teammates queue and results resume you automatically.
```

   With no rows: "No other bots you can reach yet."
   (commit `a63ca89f1`) (changed in v0.1.187) Both texts end with a line that names the person's
   bots in their other places, which cannot be reached from here, when the
   route returns `elsewhere` (`agents-call.ts:360-362`,
   `server/index.ts:13011` at `238f2c67e`).
8. The chat shows the call as Team / "List bots"
   (`server/activity.ts:102`, `:224-231`).

**Edge cases:**

- The description is cut at 120 characters with no mark
  (`agents-call.ts:363`).
- A row with no `statusText` shows "busy" when `busy` is true.
- No field "paused" filters the list. Only `hidden` and the audience do
  (group 8 searched the store and the wire types).
- A large list goes through the large-result step. The end-to-end test
  makes 70 bots to test this (`server/tool-results.e2e.test.ts`).
- Other refusals name `list_bots`: "No bot with id or name \"<x>\" — call
  list_bots and copy the exact id from the result."
  (`peer-roster.ts:235`).
- "One reachability rule: a bot is never told about a peer that
  coordinate_bots would refuse" (`index.ts:8136`).

(commit `83d18e3af`) (changed in v0.1.187) While the bot link is on, the roster lists up to
60 bots of both places, with names only past 20
(`peer-roster.ts:326-327` at `238f2c67e`).
The system prompt also has a roster of at most 12 peers
(`PEER_ROSTER_MAX`, `peer-roster.ts:335`). `list_bots` has no such cap.

### 3.7 `check_delegation`: history

1. Before v0.1.108, `check_delegation { task_id }` and
   `wait_delegation { task_id, timeout_seconds }` read one hand-off through
   `GET /api/internal/delegations/<id>`.
2. The job runtime came. For one release, five old names were aliases with
   a line "Deprecated alias of assignment_status(id); works for this
   release." in their description and result.
3. Commit `41c89c416` (2026-10-13, in v0.1.108) removed `delegate_bot`,
   `ask_bot`, `send_to_bot`, `check_delegation` and `wait_delegation`:
   "coordinate_bots and assignment_status are the one surface. ... Every
   catalog profile is 3,175 B lighter (default 55057 → 51882 B, 38 → 33
   tools)." Commit `8cfd295c6` removed the host route.
4. Now: `assignment_status { id?, wait_ms? }`, `wait_ms` at most 240,000
   (`agents-catalog.ts:193-200`), calls `GET
   /api/internal/assignment-status` (`agents-call.ts:330-357`). The long
   wait is "Only for a standing external runtime ... Omit inside a turn"
   (`agents-catalog.ts:198`).
5. Seven tests check that the old names do not come back, for example
   `agents-catalog-wire.test.ts:234`, `comms.test.ts:1114`,
   `peer-roster.test.ts:298`. `check_delegation` is not an old name that
   still works (it is not in the alias table).

The other tools are part of other features. One line each:

| Tools | Feature | File |
|---|---|---|
| `coordinate_bots`, `assignment_status`, `list_room_targets`, `list_rooms`, `post_to_room`, `manage_room`, `retry_thread`, `create_bot`, team setup tools | bot-coordination | `agents-catalog.ts`, `agents-call.ts` |
| `memory_update`, `memory_log`, `session_search`, `propose_team_memory` | memory | `agents-catalog.ts`, `agents-call.ts` |
| `trigger_info`, `trigger`, `delete_trigger`, `wait_until`, `list_waits`, `cancel_wait`, `check_back`, `run_workflow`, `workflow_edit` | automations | `agents-call-triggers.ts`, `agents-wait-tools.ts`, `agents-check-back-tool.ts`, `agents-workflow-tool.ts` |
| `start_thread`, `list_threads`, `close_thread`, `rename_thread`, `post_to_thread`, `burst` | threads | `agents-catalog.ts`, `agents-list-threads-tool.ts`, `agents-thread-post-tool.ts`, `agents-thread-title-tool.ts`, `agents-burst-tool.ts` |
| `create_options_card`, `show_widget`, `show_html` | cards (part 48) | `agents-call-cards.ts`, `agents-widget-tools.ts`, `agents-app-tools.ts` |
| `request_credential`, `request_sign_in`, `fill_login` | security (part 11) | `agents-call.ts:601-658` |
| `mcp_server`, `app_settings` | part 20, part 61 | `routes/internal-mcp.ts`, `agents-app-settings-tool.ts` |
| `tool_result_read` | this feature | section 3.10 |
| the others (images, meetings, pages, hosting, research, voice, computers, usage, `what_changed`, `decide`, `extract`, `report_bug`, `message_person`) | parts 30 to 59. (changed in v0.1.190) `publish_page` and its pages that only the owner can open: section 3.14 | their `agents-*-tool(s).ts` file; `server/pages/` |

### 3.8 The tool bridge: `find_tool` and `use_tool`

**When a turn gets the bridge** (`server/agents-bridge-switch.ts:290-312`):

1. The switch is global: `~/.<product>/config.json`
   `{ "features": { "agentsToolBridge": true } }`, or
   `OMB_AGENTS_TOOL_BRIDGE` as exactly `"1"` or `"0"`. Default: off
   (`:1-4`, `:28-38`).
2. A bot on a local model (an Ollama-style model id, or an
   OpenAI-compatible URL on this network) gets the bridge with the switch
   unset, since v0.1.139: "Our own tool list costs about 15,000 tokens on
   every turn, which a local model has to read out of a small window at
   laptop speed" (commit `4776d25b0`). (commit `b14f59343`) (changed in
   v0.1.190) A bot on an OpenAI-compatible server marked `local: true` (for
   example one behind a tunnel) gets it too
   (`server/agents-bridge-switch.ts:40-47`,
   `server/drivers/openai-compat.ts:125-127` at `54a74441f`).
3. No bridge when Claude Code defers the tools by its own tool search
   (`:276-285`): that costs "fewer bytes than the bridge's own two tools
   and its prompt sentence".
4. No bridge when the bot has any tool selection, or one that cannot be
   read (`:301-304`). A selection judges a call by its name, and a bridged
   call has the name `use_tool`. This was a real hole: "before the mount
   unbridged the proxy, use_tool({ name: \"vm_exec\" }) passed this gate
   and ran." (`agents-bridge-gates.test.ts:173-174`).
5. By engine (`engineBridgeRefusal`, `:261-274`):
   - Claude: only when its settings files have no rule that can match a
     tool by name (`claudeRefusal`). "Claude Code matches a deny or ask
     rule's whole tool name as a glob, so such a rule can reach a tool by
     pattern when it is called directly and miss the same call made as
     `use_tool`" (`docs/agents-tool-bridge.md:124-127`).
   - the chat API drivers: yes.
   - Codex: no, "Codex reads its own layered configuration and hooks, which
     this version does not examine".
   - Pi: no, "Pi loads the person's own extensions, which can block a tool
     by its name".
   - all ACP engines: no, "this engine keeps its own tool permissions". An
     "Allow for this session" for `use_tool` "would cover every hidden
     tool", and the retired coding CLI had its own tools with these names
     (`agents-tool-bridge.md:91`).
6. If the decision throws, the turn runs with no bridge and one log line
   names only the kind of error (`:287-289`).
7. `applyAgentsBridge` writes `"1"` or `"0"` into the env of the agents
   server, before the prompt is built (`index.ts:8233`, `:10020`). The
   value is always written: "an engine may hand its MCP children this
   server's environment, where OMB_AGENTS_TOOL_BRIDGE=1 is the operator
   switch" (`:24-25`). The prompt gets one sentence about the bridge
   (`system-prompt.ts:68-69`).

**The short list** (`server/drivers/agents-bridge.ts:148-182`):

1. 16 "hot" tools, in catalog order (`BRIDGE_HOT_TOOL_NAMES`, `:35-52`):
   `create_options_card`, `tool_result_read`, `list_room_targets`,
   `coordinate_bots`, `list_bots`, `list_rooms`, `select_computer`,
   `attach_file`, `post_to_room`, `post_to_thread`, `request_credential`,
   `request_sign_in`, `fill_login`, `message_person`, `send_voice_note`,
   `memory_update`, if the profile has them.
2. Each outbound tool (a tool that sends to the outside), "derived from the
   classifier, so a new outbound tool cannot be hidden by omission"
   (`:72-76`). The reason: the restart policy "reads a turn's tool names to
   know it already posted" (`agents-proxy.test.ts:2796`).
3. `find_tool`. Its description names the hidden tools, up to 1,200
   characters, then "... and N more." (`:60`).
4. `use_tool`.

**`find_tool { query }`:**

1. Trim the query. Empty or more than 1,000 characters: an error with the
   usage text `find_tool needs { "query": "what you want to do, in a few
   words" }, ...` (`:132`).
2. Resolve an old name. A name that is in the list: "`<name>` is in your
   tool list: call it directly." (`:189`).
3. Else rank the hidden tools of this profile only with BM25F (name weight
   2, text 1, schema 0.5, `K1` 1.2, `B` 0.75, plus an area term, a bonus of
   1,000 for an exact name and a lift for a "list" intent.
   `mcp-directory.ts:179-254`). "Security: only ever a tool of this turn's
   profile, whatever the ranker returns" (`agents-bridge.ts:194`).
4. Answer JSON text `{ matches: [{ name, description, inputSchema }], next }`
   with at most 3 matches and 20,000 characters. The first match is always
   whole. 20,000 is "Under the proxy's 24,000-character result cut, so no
   schema is cut in half" (`:55-57`).
5. No match: the list of names, not an error. It matches words, not
   meaning (`agents-tool-bridge.md:211-213`).

**`use_tool { name, arguments }`:**

1. Check the shape only: a name that is a string and not blank, arguments
   that are an object. Else an error with the usage text (`:133`).
2. An outbound tool: "`<name>` is in your tool list: call it directly, not
   through use_tool. Nothing was run." (`:215-217`).
3. Else the call goes back to the proxy as `{ name, arguments ?? {} }`, and
   takes the same path as a direct call: "Security: past the bridge a
   use_tool call is a direct call: same unknown-tool check, callTool and
   result bounds." (`agents-mcp.ts:49`).

**After the turn.** The activity rows, the digest and the restart evidence
show the real tool name, not `use_tool`, for threads that the switch marked
(`agents-bridge-names.ts:16-18`). At most 5,000 threads are marked
(`agents-bridge-switch.ts:337-361`).

**Why it stays off.** The bridge cuts the bytes of the list by 65.6% to
72.9% (from 48,580-74,796 B to 16,444-20,240 B, goldens; at `238f2c67e`
48,890-76,824 B to 16,515-20,491 B (commits `07e6de9c6`, `c7cee3fc0`, `b01e838f0`) (changed in v0.1.187); at `54a74441f` 48,932-76,866 B to 16,515-20,533 B (commits `135d80979`, `91a845e9d`) (changed in v0.1.190)), and the count
from 41-68 to 16-20 tools. But a live eval of 6 cases gave 6 of 6 correct
for both, $0.56 for the full list and $0.58 for the bridge
(`agents-tool-bridge.md:25-39`). "A hidden tool costs one more model call,
and `find_tool` brings up to three full schemas into the conversation. ...
the small-window case above is the reason to use it, not cost. ... Run the
eval again before changing this." (`:35-39`).

### 3.9 The limit of 128 tools

The chat driver part is in [`turn-limits.md`](turn-limits.md) section 3.7.
This section adds the parts of the server's own tools.

1. **The number.** `CHAT_TOOL_LIMIT = 128` (`shared/tool-budget.ts:2`):
   "OpenAI-compatible endpoints refuse more than 128." The provider error:
   "Invalid value for 'tools': maximum number of items is 128."
   (`tool-count-limit.ts:1-3`).
2. **What counts.** Each tool in one request: the engine's own tools, the
   agents tools, the person's MCP servers and the directory tools. On the
   chat driver, `ask_user` takes one place (`chat-mcp-tools.ts:117`).
3. **The agents server comes first.** Then the built-ins. In the turns
   that `turn-mcp.ts` builds (the ACP family and Muse Code), the person's
   own servers come next, and `composio` and `own_apps` last
   (`turn-mcp.ts:30-58` at `238f2c67e`; commits `eb4538713`, `97da560c9`)
   (changed in v0.1.187). The Claude driver (`claude.ts:960`), the chat
   driver (`chat-mcp-tools.ts:584-585`, the person's servers at `:604`) and
   Pi (`pi-mcp-servers.ts:16`) still put `composio` and `own_apps` before
   the person's own servers at `238f2c67e`. `withToolShares` (`turn-mcp.ts:69-81`)
   and `layout` (`chat-mcp-tools.ts:681`) give the agents server its whole
   list first. The other servers share what is left. "The agents server
   keeps its whole list first; configured servers fit in what the built-ins
   leave." If the budget is smaller than the agents list, the agents server
   is cut too, and the other servers get 0 (`turn-mcp.test.ts:114-117`).
   (commit `fae1b3d895`) (changed in v0.1.193) On the chat driver at
   `eb9059671`, a required server (agents or a Local VM) that gets 0
   tools stops the turn with the error "The model's N-tool limit leaves
   no tools for the agents server", when the turn has no tool scope
   (`chat-mcp-tools.ts:720-723`).
4. **How a server is cut.** `capToolList` keeps the first N tools of the
   server's own order and drops the cursor (`tool-count-limit.ts:21-33`).
   The agents proxy does this in `agents-mcp.ts:46`. "a server still
   answers a call to a tool it left out" (`tool-count-limit.ts:1-3`). With
   the bridge on and a tiny limit, `find_tool` and `use_tool` are last in
   the list, so they are cut first.
5. **The directory of the chat driver.** When the person's servers do not
   fit, the smallest are listed whole and the rest go behind
   `mcp_search_tools`, `mcp_describe_tool` and `mcp_call_tool`. The
   built-in servers never go behind the directory (`chat-mcp-tools.ts:519-537`,
   `:670-728`). The turn shows a notice. (changed in v0.1.195) At `26a102f16` the
   built-ins past the limit also go behind the search, and the core
   servers come first (`server/drivers/chat-mcp-tools.ts:631`, `:642-654`).
   The notice waits until the model calls a tool that the turn did not
   list (`server/drivers/openai-chat.ts:844-847`).
6. **The directory of one server.** A person's server with more than 40
   tools or more than 100,000 characters of definitions is listed as
   `search_tools`, `describe_tool` and `call_tool` (`mcp-directory.ts:18-54`).
   "Once searched, always searched" for that connection
   (`mcp-remote-proxy.ts:161-162`). This is part 20, not this feature.
7. **ACP engines.** No limit until a provider refuses a turn. Then the
   driver learns the number from the error text and runs the turn again one
   time with each server cut to its share. The default count of the
   engine's own tools is 32, and 24 for OpenCode Go (`acp/core.ts:897-899`,
   `:1352-1356`, `acp/opencode-go.ts:708-709`).
8. **Learned limits** are in memory, at most 500, lost at a restart
   (`tool-count-limit.ts:82-96`).

Three different ways to make a list smaller. Do not mix them up:

| Way | For | When | Lists |
|---|---|---|---|
| The tool bridge | the agents server only | the switch, or a local model | the short list plus `find_tool` and `use_tool` |
| The MCP directory | the person's servers (changed in v0.1.195: also built-ins on the chat driver and Pi) | more than 40 tools or 100,000 characters, or no room under 128 (or a tenth of the context) | `search_tools`, `describe_tool`, `call_tool` |
| Cut by prefix | each server under a limit | a limit is known | the first N tools |

### 3.10 Large results of the server's own tools

The server's own tools have one path for all engines. The other four paths
are for other tools (see the table at the end).

**A large result** (`agents-mcp.ts:65`, `agents-result.ts:16-31`):

1. The handler returns text. `tool_result_read` and `passthrough` results
   skip this step.
2. If the text has 24,000 UTF-16 units or fewer, it goes back as it is,
   with no I/O (`agents-result.ts:17`).
3. Else:
   1. redact secrets in the whole text (`redactSecretsInText`).
   2. take the first 16,000 units as the preview
      (`TOOL_RESULT_PREVIEW_CHARS`, `tool-results.ts:5`). The prefix never
      ends on half of a surrogate pair (`:13-17`).
   3. take at most 131,072 units to keep (`TOOL_RESULT_MAX_CHARS`, `:6`).
   4. save: `POST /api/internal/tool-result { text, truncated }` with a
      timeout of 3 s (`agents-call.ts:139-143`). An external runtime does
      not save: "External runtime results are not cached" (`:140`).
4. The harness checks the token and the turn, then saves the text in
   memory (`ToolResults.save`, `tool-results.ts:35-57`):
   1. it redacts again: "Redact before taking the prefix, including a
      secret crossing its edge." (`:37`).
   2. the owner is the bot and the thread of the record, not the turn.
   3. it expires in 1 hour, with no renewal on read.
   4. it evicts the oldest: at most 16 entries and 2 MiB for one owner,
      then at most 128 entries and 16 MiB in total.
5. The id is `r-<uuid>`. The proxy checks it with `/^r-[0-9a-f-]{36}$/`.
6. The model gets this text (`agents-result.ts:25-27`):

```text
<first 16,000 characters>

[Large tool result: showing the first <N> characters. The remaining redacted result is temporarily saved. If a missing detail is needed, call tool_result_read with id "<id>" and offset <N>. Saved results expire after one hour, on app restart, or under cache pressure. Do not repeat an action just to retrieve its output.]
```

   If the kept text is cut, the second sentence is "Only a bounded portion
   was retained; the remaining tail was omitted."
7. If the save fails (a timeout, an error, a bad id, an external runtime),
   the notice says: "The remaining output could not be saved. The original
   operation was not retried. Do not repeat an action just to retrieve its
   output." The call keeps its success or error state: "The operation
   already happened. Saving overflow must never retry it or turn a
   successful operation into a failed MCP call." (`agents-result.ts:14-15`).

**Read the rest** (`tool_result_read { id, offset }`,
`agents-call.ts:276-286`, `index.ts:12841-12849`):

1. The proxy checks the id and that the offset is a safe whole number of 0
   or more. Else: "Use the saved result id and a non-negative integer
   offset from its notice."
2. `GET /api/internal/tool-result?id=..&offset=..`, timeout 3 s.
3. The harness returns a page of at most 16,000 units. An offset on the low
   half of a surrogate pair steps back one. An unknown id, another bot or
   thread, or an offset past the end gives 404 "Saved result unavailable in
   this bot's conversation, expired, or offset out of range. Do not repeat
   an action to retrieve its output."
4. The proxy adds `[Read more with tool_result_read id "<id>" and offset
   <next>.]`, or `[End of retained result.]`.

A later turn of the same bot in the same thread can read a result. Another
bot in the same room thread cannot (`tool-results.test.ts:27-35`).

**Other paths, for other tools** (not part of this feature):

| Path | For | Limit | Where the full text goes |
|---|---|---|---|
| Claude Code hook | each tool of a Claude turn | 512 Ki characters | `<data>/tool-results/<thread>/<sha256>.txt`, 0600. Nothing reads it back |
| MCP gate | the person's servers behind a gate | 8,000 characters | `<data>/tool-results/<thread>/<ms>-<pid>-<n>-<tool>.json`. The model gets no path unless `OMB_GATE_SPILL_HINT=1`. "Never point at the spilled whole: reading it back costs more than not trimming." (`mcp-trim.ts:100`) |
| Chat driver | each MCP result | 50 KiB | `<working folder>/mcp-results/result-*.txt`, newest 20. The model gets the path |
| Pi | each MCP result | 50 KiB or 2,000 lines | none |

The files in `tool-results/` are deleted by the gate at its start (older
than a day), by a sweep on Cloud homes only with `OMB_TOOL_RESULTS_SWEEP`,
and when a conversation is deleted (`host/tool-results-sweep.ts`).

### 3.11 Turn end, late results and a restart

1. **Turn end.** The generation is revoked. Its records are deleted, the
   calls in flight get an abort, and the hooks tokens go to the late-results
   holder (`index.ts:1695-1704`). The bearer string stays for the thread:
   "Revokes earlier turns' records but keeps the thread's bearers, so its
   engine stays warm." (`:1706`).
2. **A late call.** A call with the old token gets 401 "unauthorized". A
   call that was let in before the end, with a body read after it, gets 401
   with the turn-ended text (section 3.5).
3. **Late tool results.** Only for Claude Code hooks, not for the agents
   tools. For 60 s after the end, a `PostToolUse` hook of that turn can
   still save the full output of each of its tool calls, once each
   (`host/late-tool-results.ts:4`, `:24-25`).
4. **A deleted thread** retires its bearers (`index.ts:1716-1720`).
5. **Backstop.** A record that nothing revoked ends after 30 days: "Only an
   orphan backstop: normal terminal paths revoke a capability
   synchronously." (`index.ts:1607-1608`).
6. **A restart.** All records are in memory, so all tokens are gone. A
   proxy that lives on gets 401. The proxy does not retry, so the call is a
   tool error. If the harness is down, the connection error is a tool error
   (`agents-client.ts:33-37`). The saved large results, the learned limits
   and the tool budgets are lost too.
7. **The proxy ends** when stdin closes, at once (`agents-proxy.ts:33`;
   `:31` at `238f2c67e`, the close callback of `readStdioLines`).
   Calls in flight are lost. The test keeps stdin open "until the answer is
   read: on Windows a pipe write in flight dies with the proxy"
   (`agents-catalog-wire.test.ts:144`).

### 3.12 The golden test of the catalog

1. `agents-catalog-wire.test.ts` starts the real proxy (`node` with the
   source file) for 31 profiles (33 at `238f2c67e` (commit `07e6de9c6`) (changed in v0.1.187); 36 at `741b0e8684`, see the subsection "Goldens commits `442707e6ad` and `7d66156ff2`"). It sends `{"jsonrpc":"2.0","id":1,"method":"tools/list"}`
   on stdin. The env has `OMB_HARNESS_URL=http://127.0.0.1:9` and no
   `OMB_*` value from the developer's shell.
2. It compares:
   - the `result` of the fullest profile with `full.tools-list.json`,
     after `JSON.parse`, "so a CRLF checkout cannot fail them" (`:167`; `:185` at `741b0e8684`).
   - for each profile, the names, the bytes and the sha256 with
     `profiles.json`.
   - the size of each profile with `BUDGET_BASELINE`, within 2% in both
     directions (`:89-121`; `:102-139` at `741b0e8684`). A shrink of more than 2% also fails, "so the
     saving cannot creep back" (`:469`; `:537` at `741b0e8684`).
   - the helper bot adds at most 2% (`MAUSBOT_ADDS`, `:81`; `:94` at `741b0e8684`).
3. It also checks:
   - two bots of the same role get the same bytes: "Providers cache a
     prompt from its start, tools first: one bot's id in a schema makes
     every other bot rewrite the whole list." (`:247-254`; `:267-274` at `741b0e8684`).
   - no `$ref`, `$defs`, `definitions`, `oneOf`, `anyOf` or `allOf`.
   - the old delegation names are absent (`:234-243`; `:249-265` at `741b0e8684`).
   - the old flags of each kind of turn change nothing (`:297-305`; `:343-351` at `741b0e8684`).
   - the bundle serves the same bytes as the source, and `availableTools`
     in the process equals the bytes on the wire, "so another front end
     mounts the same tools".
4. To update: run the test with `UPDATE_AGENTS_CATALOG_GOLDENS=1`, read the
   diff in git, and move `BUDGET_BASELINE` by hand (`:1-3`, `:182-188`; the write is `:200-206` at `741b0e8684`,
   `CONTRIBUTING.md:279-283`).
5. `agents-bridge-wire.test.ts` does the same for the bridged list with
   `bridged.tools-list.json` and `bridged.profiles.json`.
6. `agents-claude-defer.test.ts` holds the bytes that Claude sees before
   the first tool search: for a default Chief 3,896 B whole and 1,331 B
   (1,386 B at `238f2c67e` (commits `07e6de9c6`, `c7cee3fc0`, `b01e838f0`) (changed in v0.1.187)) of
   deferred names, within 2%, and the whole part under 8,000 B (`:24-29`).

### 3.13 History, and the problems of the changelog

What each item of [`../changelog.md`](../changelog.md) section 5 was, from
the commits:

| Release | Changelog text | What it was | Commit |
|---|---|---|---|
| v0.1.76 | "scope broker socket by bot id, not threadId alone" | The socket of the Claude permission broker had a name from the thread id only. A child turn of a hand-off can have the same thread id as its parent. "on Windows, named pipes are exclusive and the collision surfaces as an outright bind failure, breaking the delegated tool-call channel itself". The name now hashes the bot and the thread (`claude.ts:414-420`) | `d83f5b3b3` |
| v0.1.96 | (bearer per thread) | A new bearer each turn changed the MCP config, so Claude and ACP started again each turn | `e086adf6b` |
| v0.1.101 | "API-engine bots failed past 128 tools" | A person's MCP server with 425 tools (1.2 MB). The chat driver was refused at 128, Pi took all 425, and Codex loaded them all. The fix is the MCP directory for a large server. Not the agents tools | `9413b5147` |
| v0.1.101 | the tool connection of an engine (reversal) | Codex and each ACP engine had used their own MCP client for URL servers. A strict server refused a field that the engine added ("Unrecognized field 'schemaValidation'"). Now all engines except Claude Code reach URL servers through the server's own stdio proxy | `ddab4356b` |
| v0.1.108 | (five old tools removed) | Section 3.7 | `41c89c416` |
| v0.1.111 | "cuts the tool list ... by 65-74%" | The tool bridge. A cut in bytes of the agents list, not in count. Off by default | merge `e4dd55c19` |
| v0.1.120 | "41 of its 49 tools were being skipped" | The GitHub MCP server put a keyword `x-mcp-header` in its schemas. The strict schema check of the chat driver refused it, and the driver skipped the whole server. Not the agents tools | `76b0a368b` |
| v0.1.141 | one tool list for each role, "$0.228 → $0.065" | The schema of `start_thread` named the bot's own id. "tools come first in a request, so no two bots shared a cached prefix and each new bot wrote its whole first request again." The id left the schema | `81ad92cf3` |

Other changes of the list: compact schemas and 12 merged tools (`a96950e01`,
v0.1.132), the bridge for local models (`4776d25b0`, v0.1.139), more
deferred tools on Claude (`b945b7b98`), the real limit of each provider
(`f6af8a06e`, v0.1.145).

**v0.1.179 and v0.1.180.** v0.1.179 has no tag and no release page.
`eee23ebbe` is the merge of its release branch. v0.1.180 is 3 commits later
(thread tabs, Ctrl+Tab, the version), and none of the 3 touches this
feature. The items of the v0.1.180 note that touch this feature are all in
`eee23ebbe`:

1. The workflow switch: `OMB_SKILL_BURGER` lists or hides `run_workflow`
   and `workflow_edit` (`agents-catalog-profile.ts:10`, `:50`,
   `agents-catalog.ts:865`). The goldens changed with it.
2. Length limits stated in the words of deferred tools.
3. "a refused tool call names what was wrong": the chat driver says
   `Tool arguments do not match the advertised input schema: <tool>:
   <problems>.` (commit `3f15b33c4`).
4. `assignment_status` for a hand-off of the same turn is not an error
   (commit `28fb7ce7f`, section 3.5).

### 3.14 `publish_page` and the pages that only the owner can open

(commits `135d80979`, `8128be149`, `e180c0399`, `12f369f2a`, `19967f1d1`,
`6e2969fd6`, `cd34fd582`) (changed in v0.1.190). This section is new at
`54a74441f`. Each line number in it is at `54a74441f`. The release note says:
"**Published pages can be "Only you":** they stay on your server and open
only for you."

This section describes only the part of `server/pages/` that the tool
`publish_page` reaches, and the new "owner" pages. The public pages go to a
pages service of the reference (a "Worker" at `https://<id>.<product>.page/`)
through `server/pages/client.ts`. That service is in another repository, and
this file does not describe it. The row "Published apps" of
[`../reference-features.md`](../reference-features.md) is still open.

Terms:

- **A public page**: a page on the pages service. Anyone with its link can
  open it. This is the default.
- **An owner page** ("Only you" in the UI): a page that this server keeps
  in its data folder. Only the person can open it, on a device signed in
  to this server. The pages service is never called for it, and it does not
  count toward the page limit of the plan.
- **The stable link**: the address of an owner page,
  `<origin>/api/published-pages/<id>/` (`server/pages/publisher.ts:154`).
- **A one-time code**: a random value in the query `omb_page_code` that
  lets one browser in to one owner page (`server/pages/owner-links.ts:26`).
- **A token folder**: `/api/owner-page-files/<token>/`, the folder from which
  the page's own files load (`owner-links.ts:22`).

**The data.**

- The record `PublishedPageRecord` (`server/pages/store.ts:8-26`): `pageId`,
  `url`, `title`, `botId`, `source` (the file or folder, or
  `app:<thread>/<message>` for a chat page,
  `server/routes/published-pages.ts:90`), `cards` (at most 50), `createdAt`,
  `updatedAt`, `visibility?: "owner"` (absent means public), `live?`,
  `signature?` and `uncertain?`. At most 5,000 records in a file
  (`store.ts:28`).
- Two files in the data folder (`store.ts:102-105`): `published-pages.json`
  (public) and `owner-pages.json` (owner pages). Each is
  `{ version: 1, pages: [...] }`, written atomically with mode 0600
  (`:51-54`). The reason for two files: "a rollback leaves an owner-only
  page untouched and cannot republish it to the public Worker"
  (`:95-97`). A release before v0.1.190 never opens `owner-pages.json`.
- A file that cannot be read or parsed reads as empty (`:40-48`). The next
  save then writes over it (`:51-54`).
- The files of an owner page: `<data>/owner-pages/<pageId>/`
  (`server/pages/service.ts:40`), folders 0700 and files 0600
  (`server/pages/owner-files.ts:12`).
- The grants (codes, cookies and token folders) are in memory only
  (`owner-links.ts:75-76`). A restart of the server ends each browser's
  access. The person opens the page again from the app.

**Publish an owner page** (the tool, or the Share of a chat page):

1. The bot calls `publish_page { path, title, page_id?, live?, visibility? }`.
   The proxy sends the arguments to `POST /api/internal/pages/publish`
   (`server/drivers/agents-pages-tools.ts:6`, `:9-12`).
2. The handler runs inside the block of `/api/internal/`, after the bearer
   check (`server/index.ts:12752`). The bot and the thread come from the
   record of the token, not from the body
   (`server/routes/published-pages.ts:4-5`).
3. The route checks the body with zod: `path` up to 4,096 characters,
   `title` up to 1,000, `page_id` up to 63, `live`, `visibility`
   (`:44-47`). A bad body gets "publish_page takes path, title and
   optionally page_id (text), live (true or false) and visibility (public or
   owner)." (`:64`). A path in the bot's Local VM means the same file on
   this computer (`:51`). The turn must still be active (`:59`).
4. `publish` (`publisher.ts:110-125`): the title is required, redacted and
   cut to 200 characters (`:33-35`). A `page_id` must match `PAGE_ID`
   (`:112`). The bundle is one `.html` file, or a folder with an
   `index.html`, at most 5 MB and 200 files
   (`packages/phone-protocol/src/published-page.ts:41-42`), at most 9
   folders deep (`server/pages/bundle.ts:163`).
5. One publish at a time for each bot and source, and for each page
   (`publisher.ts:84-96`, `:136-142`).
6. `publishNow` (`:144-203`). The visibility is the input, else that of the
   record, else `"public"` (`:150`). A new owner page gets an id of 16
   random bytes in hex (`:51`). Then:
   1. If the turn has ended, nothing changes: 503 "The request was stopped
      before the page changed. Ask again when you want it published."
      (`:61-64`, `:164-165`).
   2. Save the files (`:167`). A failure gives 500 "The page couldn't be
      saved on this server. Check that its data folder has room, then ask
      again." (`:169`).
   3. If the page was public, or the input names a `page_id` that this
      server has no record of, take the public copy down first
      (`:174-187`). A refusal (other than "gone") removes the new files and
      answers "The page could not be made owner-only: <message>" (`:182-184`).
   4. Post the card `{ state: "live", visibility: "owner", url }` (`:188-189`).
   5. Write the record to `owner-pages.json`. A switch from public keeps the
      cards of the old record (`:190-192`; `store.ts:72-76`). Re-draw the
      other cards when the link moved (`:193`).
   6. Answer: "Published “<title>” for you only: <url>", then "Only you can
      open it, on a device signed in to this server; anyone else who asks
      finds nothing. It is not on the public web and doesn't use this
      account's page limit." (`:196-197`).
7. The origin of the link is `publicUrl()`, else
   `http://127.0.0.1:<PORT>` (`server/index.ts:11922`). It is fixed in the
   record when the page is published.
8. A live owner page is published again by the same 15-second timer, at
   most one time a minute, with no call to the pages service
   (`service.ts:15`, `:54`; `publisher.ts:54`).

**Switch the visibility.**

- Public to owner: the same page id. The public copy goes first, else the
  request is refused and the page stays as it was (`publisher.ts:171-187`).
- Owner to public: a new public id, because "An owner-only page's id means
  nothing to the pages Worker" (`:214-216`). The local files and the owner
  record go only after the public upload worked (`:246-251`).

**Save the files of an owner page** (`owner-files.ts:21-52`):

1. Write each file to a new staging folder `<pageId>.<12 hex>.tmp`
   (`:22-32`).
2. Refuse a set with no `index.html` (`:33`).
3. If an earlier save stopped between its two renames, the page is under
   `<pageId>.old`: move it back first (`:35`).
4. Rename the old folder to `.old`, rename the staging folder to the page,
   and on a failure rename `.old` back (`:38-45`). Then remove `.old`
   (`:46`).
5. Any error removes the staging folder (`:48-50`).

Before `19967f1d1` the old folder was deleted before the rename, so a failed
rename lost the live page. Step 3 runs only at the next save of the same
page. Until then the stable link answers 404, but `owner-pages.json` still
lists the page. No check runs at start-up.

**Open an owner page** (`owner-links.ts:1-11`, `:158-231`):

1. The desktop app asks for a one-time link with
   `POST /api/published-pages/<id>/open` (`src/lib/app-links.ts:62-72`).
   It does this only for a link whose path is exactly the stable link, with
   no query and no hash (`:56-60`). It uses the answer only when the answer
   has the same origin and path. Any error opens the plain link (`:68-71`).
   Each other link opens at once (`:45-51`).
2. The route answers only `ownerOrAdmin(auth)`: a loopback caller that is
   not a service, or a session with the scope `admin`
   (`server/routes/published-pages.ts:116-122`;
   `server/request-auth.ts:76-78`). Any other caller gets 404 "Not found.",
   as for a page that does not exist (`:117-118`).
3. A browser opens the stable link with the code. The server spends the
   code at first sight, also when it is not valid (`owner-links.ts:209`). A
   valid code (at most 2 minutes old, `:30`) gives a 303 to the same path
   without the code, and the cookie `omb_owner_page`: `HttpOnly`,
   `SameSite=Lax`, `Path=/api/published-pages/<id>/`, one day, and `Secure`
   over HTTPS (`:211-222`). Other query values stay (`:216-219`).
4. A browser with a live cookie gets the page (`:224-229`). Each other
   request goes on to the sign-in gate, which asks for the scope `admin`
   (`server/request-auth.ts:552-559`).
5. An HTML file goes out with `<!DOCTYPE html><base href="<token folder>">`
   before it (`owner-links.ts:136-139`). The headers are a content security
   policy with `sandbox` (an opaque origin, `:36-43`), `nosniff`,
   `no-referrer` and `private, no-store` (`:129-134`).
6. The token folder answers GET and HEAD only (405 "Read only.", `:163-166`).
   A token must be live (`:79-80`, `:167-171`). A token URL opened as a
   page goes back to the stable link (303, `:173-175`). Only the origin
   `null` (the sandbox) may read a file across origins (`:188-199`).
7. Limits: at most 200 codes and 2,000 cookies and 2,000 token folders.
   Cookies and folders end after one day with no use. The oldest go first
   (`:29-32`, `:81-93`).

**Unpublish an owner page** (`publisher.ts:264-273`): stop if the turn has
ended, remove the folder, and mark each card "unpublished": "Unpublished
“<title>”. Its link no longer opens." The pages service is not called.

**Who may change a page.** `publish` and `unpublish` with a `page_id` read
the record by id only (`store.get`, `publisher.ts:117`, `:149`, `:352`).
No line checks that the record belongs to the calling bot, and a new record
keeps the old `botId` (`:190`, `:243`). This was so for public pages before
the range. The range adds two effects:

1. With `visibility: "owner"` and the `page_id` of another bot's public
   page, a bot takes that public page down and makes it an owner page with
   its own files (`:174-192`).
2. With an unknown `page_id`, the server takes it to be a public page of
   another device and takes its public copy down (`:172-177`).

The card's Unpublish (`server/routes/published-pages.ts:109-113`) and the
Share of a chat page (`:125-140`) have no check of their own. They rely on
the gate: no rule of `CLIENT_ALLOW` names them, so only the scope `admin`
reaches them (`server/request-auth.ts:320`, `:552-559`).

## 4. The data

**Env of the agents server** (`agents-turn.ts:36-60`,
`agents-proxy.ts:2-9`):

| Name | Meaning |
|---|---|
| `OMB_HARNESS_URL` | the harness on loopback, default `http://127.0.0.1:8799` |
| `OMB_BOT_ID`, `OMB_THREAD_ID` | claims, for the list and for request fields |
| `OMB_COMMS_TOKEN` | the bearer: "shared secret for the localhost-only internal endpoints" |
| `OMB_EXTERNAL_RUNTIME` | `"1"`: a standing process, large results are cut, not saved |
| `OMB_CHIEF_OF_STAFF`, helper bot flag | the role |
| 15 feature flags, 16 with `OMB_TEAM_BOARD` (commit `07e6de9c6`) (changed in v0.1.187) | section 3.3 |
| `OMB_TOOL_SCHEMA_PROFILE` (commits `68991787a`, `09a4d73cb`) (changed in v0.1.187) | `gemini`, `moonshot`, or `listShare:<bytes>`: how `tools/list` is fitted. It travels over the URL form too (`agents-mcp-env.ts:11` at `238f2c67e`) |
| `OMB_TEAMMATE_SKILLS` (commit `801c1ff7f`) (changed in v0.1.192) | `"0"` when the server setting `teammateSkills` is `off`, else `"1"`. It travels over the URL form and into the bot box (`agents-turn.ts:55`, `agents-mcp-env.ts:9`, `server/bot-box/env.ts:29` at `b73c43d5e`) |
| `OMB_TOOLS_OFF` | comma list of `meetings`, `data`, `pages`, `images`, `email`. Unknown names are ignored "so an older proxy never fails a turn" (`tool-groups.ts:29-33`) |
| `OMB_AGENTS_TOOL_BRIDGE` | `"1"` or `"0"`, always written |
| `OMB_AGENTS_DEFER_TOOLS` | `"1"` on Claude with tool search |
| `OMB_TOOL_LIMIT` | the share of a limit, 1 to 5 digits |

**`CatalogProfile`** (`agents-catalog-profile.ts:7-44`): `skillAuthoring`,
`skillBurger?`, `sharedComputers`, `voiceNotes`, `xResearch?`, `research?`,
`cloudHome`, `memoryEnabled?`, `chief`, `botId`, `team?`, the helper bot
flag, `computerSelection?`, `localVm?`, `room?`, `imageGeneration?`,
`meetings?`, `appHosting?`, `toolsOff?`, and `board?` (commit `07e6de9c6`) (changed in v0.1.187). "Presentation only: the server
still authenticates and scopes every call" (`:5-6`). The `botId` is "Only
for Watcher's own tool. Never written into a schema: a list that names its
bot can't share a prompt cache with other bots." (`:23`).

**A tool definition:** `{ name, description, inputSchema, annotations? }`.
`annotations` only for the 15 read-only tools. On Claude with defer:
`_meta: { "anthropic/alwaysLoad": false }`.

**`InternalCapability`** (`index.ts:1574-1602`): `botId`, `threadId`,
`generation`, `depth`, `kind` (`agents`, `connectors`, `computer`,
`browser`, `hooks`, `phone`, `data`, `email`, `device`, `lent`),
`skillAuthoring`, counters, `orphanExpiresAt`, `roomHandoffId?`,
`turnStartedAt?`, `delegatedThisTurn?`, `externalRuntime?`,
`connectorsFor?`, and more. In memory: the map by token (`:1609`), the
active generation of each thread (`:1610`), the stable bearers of each
thread (`:1652`), the provider turn id to the generation (`:1612`).

**`AgentsTurn`** (`agents-turn.ts:24-32`): `{ generation, depth,
skillAuthoring, roomHandoffId?, deliversSavedFiles? }`. "What one turn may
do. Its bearer carries this to the harness, which checks it on every
call."

**`ToolCallContext`** (`agents-call.ts:37-45`): `{ botId, threadId,
externalRuntime, sharedComputers, client }`. No turn id. Made one time for
each proxy process.

**`ToolCallResult`** (`agents-call.ts:47-51`): `{ text, isError?,
passthrough? }`.

**Saved result** (`tool-results.ts:19-23`): `{ botId, threadId, text,
bytes, expiresAt, truncated }` in a `Map` by id. `save` returns `{ id,
length, truncated, expiresAt }`. `read` returns `{ id, text, offset,
nextOffset, length, truncated, expiresAt }`.

**`ToolBudget`** (`shared/tool-budget.ts:5-12`): `{ limit: number | null,
listed, servers: [{ name, tools, direct }] }`. The last chat turn of a bot,
in memory, at most 1,000 bots (`server/tool-budgets.ts`).

**Routes of the proxy** (all with the bearer): `GET /api/internal/agents`,
`GET /api/internal/assignment-status`, `POST /api/internal/coordinate-bots`,
`POST|GET /api/internal/tool-result`, `POST /api/internal/tool-timing`, and
about 45 more, one for each tool (`agents-call.ts`, dispatch table of
group 5).

**Golden files** (`server/drivers/agents-catalog-goldens/`):
`full.tools-list.json` (`{ tools: [...] }`, pretty-printed),
`profiles.json` and `bridged.profiles.json`
(`{ "<profile>": { bytes, sha256, tools: [names] } }`),
`bridged.tools-list.json`.

**Files on disk:** none for the agents tools. The Claude config file and
the Pi config file are 0600 temporary files, removed at the end of the turn.

(commit `135d80979`) (changed in v0.1.190) **Published pages.** `publish_page`
has the field `visibility: "public" | "owner"`. An owner page has a record
in `<data>/owner-pages.json` and its files in `<data>/owner-pages/<id>/`.
A public page has its record in `<data>/published-pages.json`. Section 3.14
has the fields, the modes and the limits.

## 5. The UI

The feature has little UI of its own.

1. **Activity rows.** A call shows with a group and a label, for example
   `mcp__agents__list_bots` as Team / "List bots" (`activity.ts:102`,
   `:224-231`). A test checks that each tool of the golden catalog has a
   label key whose English text equals the label (`activity.test.ts:64-82`).
   On a bridged turn the row shows the real tool, not `use_tool`.
2. **Tool budget line** in the Access section of the bot settings
   (`ToolBudgetLine.tsx`, `AccessSection.tsx:191`), for a chat API bot:
   - "Its last turn listed {listed} of the {limit} tools its AI takes at
     once."
   - "Found through tool search instead: {names}", when a server went
     behind the directory.
   - nothing when the limit is null or before the first turn. It fetches
     `GET /api/bots/<id>/tool-budget` when the bot is not busy.
3. **MCP server test** (`McpServersPanel.tsx:91-97`): a warning when one
   server has 64 tools or more ("crowds") or 128 or more ("exceeds").
4. **Turn notices** of the chat driver, for example "To fit the model's
   128-tool limit, the tools of "a" are reached through the tool search
   this turn." (`chat-mcp-tools.ts:332-356`).
5. **Cards.** A tool that asks for an approval makes a card in the chat.
   The tool tells the model to end the turn and wait (section 3.5).

6. (commit `135d80979`) (changed in v0.1.190) **The card of a published
   page.** An owner page shows a lock icon and the chip "Only you"
   (`src/components/PublishedPageCard.tsx`; `chat.page.ownerOnly`,
   `src/locales/en.json:8351`). Its text is "“<title>” is published for
   you: <url>. Only you can open it." (`server/pages/publisher.ts:43`). The
   preview of a chat page has a switch of the visibility before Share
   (`src/components/app/PageTools.tsx`, `toggleVisibility`). The page
   "Published apps" shows the access "Only you"
   (`server/host/published-apps.ts:137`, corrected in batch 25, see "Old
   notes applied in batch 25";
   `publishedApps.access.owner`, `en.json:7479`).

## 6. The tests

| Test | What it guarantees |
|---|---|
| `agents-catalog-wire.test.ts` | the bytes of 31 profiles (33 at `238f2c67e`), the size budget within 2%, one list for each role, flat schemas, no old names, the bundle equals the source |
| `agents-bridge-wire.test.ts` | the same for the bridged list. The short list has 6 or more tools and less than half the count. The bytes are less than half. The bridge is on for exactly `"1"`. No schema compiler in the bundle |
| `agents-bridge.test.ts` | the 16 hot tools, outbound tools never hidden, 12 to 17 hot tools a turn, the role changes only the hidden set, a non-Chief is not told that Chief tools exist, 400 tools give names of 1,200 characters or fewer, ranking cases, `use_tool` passes arguments unchanged |
| `agents-bridge-gates.test.ts` | each mount with a tool selection starts the agents server with no bridge. The gate judges `use_tool` by the name inside it |
| `agents-bridge-switch.test.ts` | off by default, env over config, which engines can have it, Claude settings refusals (with a slow-pattern case that "took about a minute of the server's one thread"), the decision never throws |
| `agents-proxy.test.ts` (2,856 lines) | each tool's request path and body, local refusals before any HTTP, harness refusals passed on as errors, old names, large results, model ids in arguments dropped, the bridge |
| `agents-bridge.e2e.test.ts` | a bridged turn end to end in the real harness. A forged Chief flag still gets the server's refusal. A non-Chief `for_bot_id` is refused |
| `agents-schema.test.ts` | the short schema leaves out only enforced keywords. Each bound of each listed tool (more than 80 cases) is refused before any request |
| `agents-claude-defer.test.ts` | the defer marks, the loaded set, the bytes up front within 2% |
| `agents-aliases.test.ts` | an old name equals the direct call, does not reach further, and fails where its target is not listed |
| `agents-tool-groups.test.ts` | each tool is in one group exactly. Turning a group off removes exactly its tools |
| `agents-turn.test.ts` | the same bytes of `tools/list` on each kind of turn, with different bearers |
| `agents-result.test.ts`, `tool-results.test.ts` | the 24,000 threshold, redaction before the preview, paging over emoji, owner by bot and thread, expiry, eviction, a failed save is not retried |
| `tool-results.e2e.test.ts` | 70 bots make `list_bots` large. Paging gives back each name. No token: 401. Another thread: refused. After a stop, the old token: 401 |
| `agent-tool-policy.test.ts` | the exact read-only list. Prefixed or odd-case names are not read-only |
| `peer-roster.test.ts` | the reach rule, the order by department, name lookups and their refusals, roster caps of 12 |
| `comms.test.ts` | the internal routes are closed without a token. A hand-off turn has `list_bots` and none of the five old names |
| `tool-count-limit.test.ts`, `turn-mcp.test.ts` | the four provider error shapes, the shares (agents whole first), a budget of 5 gives agents 5 and the others 0 |
| `own-mcp-http.test.ts` | the URL form: off unless `"1"`, always off in the bot box, the token never in argv |
| (changed in v0.1.190) `server/pages/published-pages.test.ts` | an owner page is kept on this server with no call to the pages service, also with no account of the product (`:295`); a switch takes the public copy down and keeps the cards (`:331`); owner to public gets a new link (`:352`); an unknown explicit id is taken down or the request refused (`:372`); a turn that ended changes nothing (`:395`); a live owner page is published again with no call to the service (`:415`) |
| (changed in v0.1.190) `server/pages/owner-files.test.ts` | a new version goes in whole, and the old one comes back when the swap fails (`:28`); an incomplete version keeps the old one (`:43`) |
| (changed in v0.1.190) `server/pages/owner-links.test.ts` | the page is sandboxed and not cached; a token URL opened as a page goes back to the stable link; a code is spent one time for a cookie and keeps the other query values; a code ends after two minutes; a cookie ends with its session and when the page is no longer an owner page (`:63-172`) |
| (changed in v0.1.190) `server/tool-list-budget.test.ts` | an array with no `items` gets one on the share path, and an `items` that exists stays (`:156-172`) |
| (changed in v0.1.190) `server/drivers/session-tool-budget.test.ts` | the Local VM and VPS bridges are relays, and a name that only looks like one is not (`:154-167`) |

Gaps:

- No golden profile turns meetings on (section 3.3.3).
- The bound test has no profile with images, hosting or meetings, so those
  tools' bounds are not tested (`agents-schema.test.ts:13-16`).
- The cut by `OMB_TOOL_LIMIT` inside the gate has no test in
  `mcp-gate.test.ts`.
- The tests of the proxy use a stub harness that accepts any body with the
  right token. The real checks of identity are in the end-to-end tests and
  `comms.test.ts`.

## 7. Ours compared

| Point | Reference | Ours |
|---|---|---|
| Where | `server/drivers/agents-*.ts` (catalog, proxy, call, bridge, result), `server/agents-turn.ts`, the gate in `server/index.ts:12725-12785` | `bot-engine`, step 12. No module yet. Suggested: `bot-engine/src/tools/` with `catalog.rs`, `profile.rs`, `call.rs`, `result.rs`, and the MCP server in `bot-engine/src/mcp/` |
| Decision | none | D8: "The server exposes its own tools to engines as an MCP server" (`docs/decisions.md:165-166`) |
| Transport | a stdio proxy that calls the harness by loopback HTTP | D10 and D14: no HTTP server. The core runs in the desktop process (`docs/plan/README.md:359-360`). So the loopback route needs another transport |
| Identity of a call | a bearer that maps to a record in memory | nothing yet. D10: "A request is never trusted because of its network address alone" (`docs/decisions.md:236-237`) |
| Engines that are MCP clients | Claude, Codex, ACP, Pi, and the chat driver (the harness is the client) | only ACP (step 9). The chat driver has no MCP client: P33 (`docs/plan/chat-driver-tool-calls.md:26-39`) |
| The 128 limit | a constant, a learned limit, shares | P48 (a driver capability, step 12), P130 (the ACP retry, step 9) |
| Bridge | off by default | none |
| Large results | in memory, 1 hour, `tool_result_read` | none |
| Golden test | 31 profiles, bytes and sha256 | none |
| Our ids | | `BotId`, `ThreadId`, `TurnId` as strings (`crates/bot-protocol/src/ids.rs:6-21`). No tool type exists |
| (changed in v0.1.190) Published pages | public pages on a pages service of the reference, and owner pages on this server (section 3.14) | none, and no step. D10: "We operate no service and hold no data", so only the owner form fits us (the plan, P1038) |

The step 12 of our plan says "An engine lists the bots through the tool".
Our first engine is the chat API driver. In the reference, that driver gets
the tools only because the harness is an MCP client for it
(`chat-mcp-tools.ts:555`). Our chat driver of step 5 is not an MCP client.
So step 12 can end only with the ACP driver of step 9, or after P33
option b.

**From the update to v0.1.195.** The reference now has one tool menu
function (`server/mcp-tool-menu.ts:45-70`), but three engines call it in
three ways, and ACP engines do not call it. Our runtime can own the menu
for each engine, with the driver capability that says what the engine
lists and what it searches.

## 8. Where we can be better

1. **One identity for a call, as a type.** The reference has the bot and
   the thread in two places. The claims are in the env of the proxy and in
   request fields. The truth is in the record. The gate compares them on
   each call (`index.ts:12759-12769`, `internal-body-ids.ts`). Some
   handlers put model arguments after their own ids
   (`agents-image-tools.ts:10`). Proposal: the tool handler gets a
   `CallContext` that only the runtime can make from a token. The handler
   has no other way to name a bot. Reason: a wrong state that the compiler
   refuses.
2. **A token type with a lookup by hash, not a scan.** The reference
   compares the header with each live record, one by one
   (`index.ts:1747-1759`). That is constant-time for each compare but
   linear in the number of turns. We keep a map from the SHA-256 of the
   token to the record, and compare the hash in constant time. Reason: less
   work for each call, the same safety.
3. **Check the token before `tools/list` on the URL form.** The HTTP route
   answers `tools/list` with any token (`own-mcp-http.ts:61-66`). The
   header `x-omb-agents-env` can then ask for the list of a Chief. Calls are
   still checked, so this shows names only. We check the token first and
   take the profile from the record, not from a header. Reason: a known gap
   of the reference that we do not copy.
4. **A capability flag for the bridge and the limit, not a driver name.**
   The reference decides the bridge by `driverKind` (`agents-bridge-switch.ts:261-274`),
   and the count of the engine's own tools by a number in each adapter
   (`acp/core.ts:899`). Our rule in `AGENTS.md` asks for capability flags.
   Reason: the rule of the project, and one place to change when an engine
   changes.
5. **A typed result enum, not text with flags.** The reference uses
   `{ text, isError? }` and some refusals without `isError` so that the
   engine does not end the turn (`agents-result.ts:6-10`). We have
   `ToolOutcome::{Done, Refused, Finish}` and one function that maps it to
   MCP. Reason: the meaning of each answer is in the type, not in a comment.
6. **No bridge in step 12.** The reference keeps it off because its eval
   showed no saving (`agents-tool-bridge.md:25-39`), and it needs many
   rules to be safe (section 3.8). We keep the list small by role and by
   tool groups. Reason: less code, and the same result in the reference's
   own eval.
7. **The golden test from the first tool.** The reference added byte
   budgets after the list grew to 57 KB. We add a test that pins the bytes
   of `tools/list` for each role, with a budget, in the pull request of the
   first tool. Reason: a known problem of the reference (the size of the
   list, 5 of 6 periods) that is cheap to stop early.
8. **Keep a large result in the process that runs the tool.** The
   reference keeps saved results in memory for 1 hour, and a restart loses
   them. The proxy needs a second HTTP call to save them. In our design the
   tool runs in the process of the runtime. So the handler can keep the
   large result directly, with the same limits: a preview of 16,000, 128 Ki
   kept, 1 hour, 16 entries and 2 MiB for each bot and thread. Reason: less
   code, and one less timeout.
9. **A timeout for each tool, not none.** The reference has no timeout on
   the call from the proxy to the harness (`agents-client.ts:17-18`), and
   gives Codex 960 s for each call. We give each tool a deadline in its
   definition, and a long tool (a computer command) says its own. Reason:
   a known problem of the reference ("a turn or a wait that does not end",
   6 of 6 periods).

**Problems of `changelog.md` section 5 that this feature has:**

| Problem | In the reference here | Our answer |
|---|---|---|
| The size of the tool list of one turn | 41 to 68 tools, 48 to 75 KB each turn (41 to 70 tools, 48 to 77 KB at `238f2c67e` (commits `07e6de9c6`, `c7cee3fc0`, `b01e838f0`) (changed in v0.1.187)). Two CLIs dropped the largest tools with no refusal, and two fits answer it (see "Changes up to `238f2c67e`"). Answers: one list for each role, compact schemas, merged tools, Claude defer, tool groups, the bridge (off), byte budgets | points 6 and 7, P48 |
| A secret or an access right in the wrong place | Fixed: the bearer is the authority, ids that disagree are refused, the token is out of argv and out of the Codex shell. Open: `tools/list` on the URL form with any token. `for_bot_id` shown to a non-Chief. List rows of linked and remote bots skip the audience filter (`index.ts:13023`). Some keys by thread id only remain: the Copilot config path `sha256(threadId)` (`copilot.ts:255`), the ACP session pool (`acp/core.ts:957`) | points 1, 2 and 3 |
| "Busy" and races between bots | The broker socket by thread id only (v0.1.76), now bot and thread. `contracts.ts:127-128`: "threadIds may coincide across bots" | key each process resource by bot and thread from the start |
| One slow or stuck part blocks the others | Calls are not in a queue. The URL form allows 16 in flight and fails the 17th at once. No timeout on a harness call. A 2 s wait for the timing receipt on each call. The settings reader of the bridge opens only regular files of 1 MB or less, "so a FIFO (which would hold the server's one thread)" never is (`agents-bridge-switch.ts:122-135`) | point 9 |
| A turn or a wait that does not end | `assignment_status` can wait 240 s in a call. Codex waits up to 960 s | point 9 |
| State lost at a restart | All tokens, saved results, learned limits and tool budgets are in memory | accept for tokens and saved results (they end with the turn). Keep learned limits in the store |
| A feature added, then removed | Five delegation tools for one release (v0.1.108). The bridge, kept but off. The flags of each kind of turn, now ignored | one tool surface for hand-offs from the first version (step 14) |
| (changed in v0.1.190) The size of the tool list of one turn, again | The guidance of `publish_page` for `"owner"` was cut to fit the catalog budget, so the field has no description and the tool text says "a public link" (`server/drivers/agents-pages-tools.ts:19-20`, `:29`). On the native Antigravity CLI a list over its share still loses its largest tools with no error, and the fix that kept the coordination tools was reverted in the range (`server/tool-list-budget.ts:43`, `:227-239`). The bridges of a Local VM or VPS were fitted only in v0.1.190 (`server/drivers/session-tool-budget.ts:24`) | the plan, P1029 to P1032 |
| (changed in v0.1.190) A file written over after a failed read | The store of published pages reads a file that it cannot parse as empty, and its next save writes over it (`server/pages/store.ts:40-54`). The files of an owner page: the old folder was deleted before the new one was in place, until `19967f1d1`. A save that stops between the two renames is put right only at the next save of that page (`server/pages/owner-files.ts:35`) | the plan, P1034 and P1035 |
| (changed in v0.1.190) A secret or an access right in the wrong place | A bot can publish over, switch or unpublish another bot's page by its `page_id` (`server/pages/publisher.ts:117`, `:149`, `:352`). Fixed in the range: a turn that ended can no longer change an owner page (`:61-64`) | the plan, P1033 |
| (changed in v0.1.190) The same work done or delivered two times, or lost | `assignment_status` showed only the first 2,000 characters of a result, with no way to read on (`server/drivers/agents-call.ts:81`, `:103`). Since v0.1.196 it shows the whole result, but the runtime still cuts a result at 12,000 characters with no mark (`server/runtime/runtime.ts:55`, `server/runtime/tree.ts:67` at `68e42e6e61`). Fixed in the range: the cards of a page whose visibility changes are kept (`server/pages/store.ts:72-76`) | the plan, P1036 |

**Note of batch 12 (2026-11-27, reference `42f86aefd`).** `list_bots`
adds the remote teammates for each caller with no filter
(`server/index.ts:13018`), unlike the linked bots, which
`linkedRoster.reaches` filters. See [`remote-bots.md`](remote-bots.md).

**From the update to v0.1.195.**

- ACP engines and the SDK coding engine still cut each server by prefix
  under a learned limit (`server/drivers/turn-mcp.ts:71-90`). One menu for
  each engine, with our search, avoids a tool that is lost with no word
  (P1492 of the plan).
- The order of a conversation is in memory (`server/tool-usage.ts:27`,
  `:131-141`). A restart can change the tool list of a running
  conversation and break the prompt cache (P1493).
- A bot can forget any accepted entry of its team, also a pinned entry or
  an entry of another bot, with only an Undo outside a Cloud guest turn
  (`server/team-memory.ts:309-317`; `server/index.ts:3038-3040`) (P1494).

## 9. Not verified

Added by the update to v0.1.190 (`54a74441f`):

- The tests of the reference were not run. The bytes of the goldens were
  compared by script between the two commits.
- Whether a real session of the native Antigravity CLI still loses
  `coordinate_bots`. The reverted test of `a7adf58a4` says so for a set
  with agents, browser, data, a large catalog of apps and two servers of
  the person. The numbers of the CLI (1.5.16 to 1.5.18) come from the
  comment at `server/tool-list-budget.ts:1-9`.
- That "Gemini and Antigravity keep MCP tools with unusual schemas" is
  `dcb1fdc11` (likely, not proved).
- The size of the list of a Local VM or VPS computer (about 112 KB) comes
  from the message of `3fa9bc914`.
- The pages service of the reference (the "Worker") and the side of the
  account that gives its token are in another repository. They were not
  read.
- Whether a chat page published as an owner page through `publishFiles`
  (`server/pages/publisher.ts:129-131`) has a limit of size or of files.
  The limit of 5 MB and 200 files is checked in `readPageBundle`, which
  that path does not call.
- Whether a link stored with `http://127.0.0.1:<PORT>` still opens after
  a change of the public address of the server (`server/index.ts:11922`;
  `server/pages/publisher.ts:154`). Not run.
- Whether the callers of the tool selection pass the raw arguments of the
  engine or the arguments after `dropBlankArguments`
  (`packages/phone-protocol/src/tool-scope.ts:84`).
- `server/drivers/chat-mcp-tools.ts` changed in the range (`d92aa550c`,
  `05f3a389a`). Its new lines were not read for this file, only the moves
  of the cited lines.

Added by the update to v0.1.187 (`238f2c67e`):

- Whether a `session/resume` happens on each turn of the native
  Antigravity CLI, which would make its agents share move between turns of
  one conversation (see "Changes up to `238f2c67e`").
- `server/drivers/session-tool-budget.ts` past line 40,
  `server/drivers/own-mcp-session-budget.ts` and `server/tool-list-share.ts`.
  How a relay records its list and how the next session sizes a share comes
  from the message of `b2e662007`.
- The internal routes of the board tools (`server/routes/board-tools.ts`) and
  of `set_main_thread`.
- The byte budget and the 5-second window of the native Antigravity CLI come
  from commit messages and comments, not from a run.
- No commit of the range changes `server/drivers/agents-bridge.ts` (git log),
  so the short list of the bridge is taken as unchanged.

- How the hidden ids of a linked or remote bot in `list_bots` are filtered
  on a Team Cloud. The route adds them with no caller argument
  (`index.ts:13023`). `botLink.link.agents()` and `remoteHandoff.agents()`
  were read only at their row shapes.
- The rules of `redactSecretsInText` (`shared/redact.ts`). The mark
  `«redacted N chars»` is known only from a test.
- `bearerForGrants` (how the stable token is made and stored) was read only
  at its call (`index.ts:1664`).
- Whether `/api/internal/options-card` checks the Watcher bot id again. The
  proxy checks it (`agents-call-cards.ts:48`).
- The tool-name prefix that each ACP engine shows to its model. The
  reference sets only the server name `agents`. The table of section 3.4
  takes `agents__` from `agents-bridge.ts:68-70`.
- `claude.ts:1160-1310` (where the config file is written) was read only
  at the lines that a search found.
- The internals of `GET /api/internal/assignment-status`.
- Whether Muse Code uses the same learned limit as ACP.
- The 3 v0.1.180 items with no commit found by keyword: "Clearer refusals
  when a connected app has several accounts", "Search keeps one-character
  words", "OpenRouter memory-upkeep model". None seems to touch this
  feature.
- That `eee23ebbe` is the content of v0.1.179 comes from the title of the
  merge "release/v0.1.179". There is no tag.
- (commits `07e6de9c6`, `c7cee3fc0`, `b01e838f0`) (changed in v0.1.187) At `238f2c67e` the baseline is 62,124 and the bytes are
  63,257 (1.8 % apart, `agents-catalog-wire.test.ts:97`). (commit
  `135d80979`) (changed in v0.1.190) At `54a74441f` the baseline is still
  62,124 and the bytes are 63,299 (1.9 % apart). The bridged baseline of
  `default` moved from 18,076 to 18,602
  (`agents-bridge-wire.test.ts:92`) for 42 bytes of growth. No line says
  why it moved by 526. (commit `80b69d9d11`) (changed in v0.1.193) At
  `eb9059671` the baseline of `default` is 63,964, the same as its bytes.
  The bridged baseline is still 18,602, and the bridged bytes are 18,345.
- `BUDGET_BASELINE` (61,509 for the default) differs from the bytes in
  `profiles.json` (61,780). It is in the 2% band, so nobody moved it. No
  comment says why.
- The full diffs of `9413b5147` and `ddab4356b`. Only their messages and
  file lists were read.
- The tests `turn-call-signals.test.ts`, `mcp-remote-proxy.test.ts` and
  `connector-proxy.test.ts` were found by a search, not read.
- After v0.1.187 (`fa1a92378`): the goldens were not made again. The 48
  bytes were computed from the text of the change (39 + 9) and agree with
  `profiles.json`. The tests of the reference were not run.
- From the update to v0.1.192 (`b73c43d5e`):
  - The cost of the uncached turn after a change of the setting
    `teammateSkills`. Read from the comment of `server/agents-turn.ts:1-4`,
    not measured.
  - The tests of the reference were not run. The golden bytes were read
    from the files.
  - The Skill Burger replay bearer (`server/index.ts:1588`) was read as
    one field only. Another reader owns `9c1c3062a`.
  - The citations of `server/index.ts` at commits older than `54a74441f`
    were not found again.
- From the update to v0.1.193 (`eb9059671`):
  - The tests of the reference were not run. The golden bytes were
    compared by script from the files.
  - Whether a gemini-profile provider takes a protected tool over the
    limit of 2,000 bytes for one tool. Only the comment of
    `server/tool-schema-profile.ts:384-385` says that this limit is soft.
  - Whether a tool of the person's own server with a protected name
    (for example `trigger`) is kept by `keep` in a real turn. Read from
    the code only (`server/mcp-tool-schema.ts:116-118`,
    `server/drivers/chat-mcp-tools.ts:663`).
  - How many servers set `readOnlyHint` on a tool that changes state. The
    read-only timeout trusts it (`server/drivers/chat-mcp-tools.ts:926-929`).
  - The chat-driver citations made at commits older than `b73c43d5e`
    (`:83`, `:117`, `:519-537`, `:555`, `:584-585`, `:604`, `:681`) were
    not found again.

From the update to `26a102f16` (v0.1.195):

- No test was run. These facts come from the code only: a forget of a
  pinned entry or of an entry of another bot, a key-only forget that a
  strict engine refuses by the schema, and a changed tool list after a
  restart.
- The cites of `server/drivers/agents-call.ts` at `eb9059671` and older
  were not mapped. The file lost about 160 lines in the range.
- How the SDK coding engine lists the agents tools inside its SDK, and
  whether the SDK has its own tool limit.
- The share of each commit in the growth of the goldens (`default`
  +121 bytes): only the 65 bytes of the forget action are named in a
  commit message.
