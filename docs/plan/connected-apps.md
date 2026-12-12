# Plan: Connected apps

The proposals from the research file
[`../research/features/connected-apps.md`](../research/features/connected-apps.md)
(batch 7, reference commit `96ff84455`). Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195. The section "New proposals from the update to
`26a102f16` (v0.1.195)" names the changes. The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 10 and 16, D12, and a gap for the Email app (P268).
- **State:** all open.
- **The main finding:** the engine never gets the Composio endpoint or the
  key. It starts a stdio bridge that holds only a loopback token for one
  turn. The bridge sends each frame to a relay route of the server, and the
  relay checks every call against the grants of the bot before it calls
  Composio (`server/composio.ts:247-248`, `server/index.ts:14144-14314`).

## Proposals

- **P256 (decision, amends D12). Where the key lives.** Option a: the engine
  gets a stdio bridge with a loopback token for one turn. The project key
  stays in our server. A relay route of our server runs every check, then
  calls Composio. Option b: D12 as written: a proxy that the engine starts
  holds the endpoint and the key. Goes with P231.
  - Why: option a follows the reference. The key never reaches a process
    that the engine starts, and the proxy only trims the tool list: "call-time
    enforcement stays the authority".
  - Source: `server/composio.ts:247-248`; `server/index.ts:14144-14314`;
    `server/connector-advertisement.ts:1-2`.
- **P257 (decision, step 16, extends P112). One function decides a connector
  call.** A pure function in `bot-core` reads the switch, the tool grants, the
  app level, the account limit, the sandbox and the send rule. It returns
  Allow, Ask or Deny with a typed refusal (App, Write, Account, NotGranted,
  Unrecognized). The relay calls it when the call arrives and again just
  before dispatch.
  - **Problem in the reference:** The relay route checks a call by hand when
    it arrives and again before dispatch, so a fix to one list can miss the
    other (`server/index.ts:14166-14231`, `:14268-14275`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.128,
    v0.1.178).
  - Why: better than the reference, which repeats the checks by hand in
    three files and the route.
  - Source: `server/connector-verdict.ts:140-197`;
    `packages/phone-protocol/src/connector-scopes.ts:94-110`;
    `server/outbound-hold.ts:31-37`; `server/index.ts:14175-14300`.
- **P258 (decision, step 16). One grant type for each app.** In place of
  `composio`, `connectorTools` and `connectorScopes`: Off, or On {level: Read
  or Write, tools: All or Names, accounts: All or Ids}. An absent record
  means the legacy "all".
  - **Problem in the reference:** Three grant fields must agree. An app that
    `connectorScopes` turns on but `connectorTools` leaves out gets no tool,
    so `grantScopedApps` repairs the bot at each load and each patch
    (`packages/phone-protocol/src/connector-scopes.ts:125-134`;
    `server/store.ts:318`, `:1485`). An account limit for an app that is off
    is dropped with no message
    (`packages/phone-protocol/src/connector-scopes.ts:73-74`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.178).
  - Why: better than the reference. No `grantScopedApps` migration, and the
    compiler refuses an account limit for an app that is off.
  - Source: `packages/phone-protocol/src/connector-scopes.ts:73-74`,
    `:125-134`; `server/store.ts:318`, `:1486`;
    `src/lib/connector-grants.ts:51-94`.
- **P259 (plan, step 16, new facts for P243). Grant changes that widen.**
  (a) A wider `connectorTools` and `composio: true` also count as
  "loosened". (b) A widening is saved before it acts. (c) The app switch
  keeps the account limits. (d) A first connection does not switch on an
  app for a bot whose app limit leaves it out.
  - **Problem in the reference:** A switch of one app writes the app list
    again with no account limits, so the bot loses each account limit
    (`src/lib/bot-app-access.ts:34-42`). A wider tool list or a switch to on
    is not counted as "loosened" (`server/routes/bot-patch.ts:627-654`). A
    first connection turns on the app for a bot whose app list left it out
    (`src/components/AppGrantPrompt.tsx:125-132`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.178, v0.1.181).
  - Why: better than the reference. Its switch rebuilds `connectorScopes` as
    `{apps}` and drops every account limit of the bot.
  - Source: `server/routes/bot-patch.ts:621-657`;
    `server/store.ts:1485-1486`, `:1497-1500`;
    `src/lib/bot-app-access.ts:34-42`;
    `src/components/AppGrantPrompt.tsx:125-132`;
    `src/components/PluginsPanel.grants.test.ts:213-225`.
- **P260 (plan, step 10 or 16, new facts for P112 and P140). The send rule
  holds on every path.** "Ask every time" also holds for a send that reaches
  the engine permission path.
  - **Problem in the reference:** At Full access the permission check
    approves an Email app send before the outbound guard. Only
    `server/outbound-hold.ts` reads the send rule, so "Ask every time" does
    not stop that send (`server/auto-approve.ts:112-114`;
    `server/drivers/claude.ts:1053`; `server/outbound-hold.ts:54`, `:111`;
    at `54a74441f`: `server/auto-approve.ts:117`,
    `server/drivers/claude.ts:988`, `server/outbound-hold.ts:110`)
    (changed: the connector gate of a bot page reads the send rule too,
    since v0.1.184, but the Email app path does not. See "The catch-up
    after batch 26" at the end of this file).
    The release problem: "The approval model changed" (v0.1.111, v0.1.144,
    v0.1.176).
  - Why: better than the reference. At Full access `autoVerdict` approves an
    Email app send before the outbound guard, and only `outbound-hold.ts`
    reads `bot.outbound`.
  - Source: `server/auto-approve.ts:112-114`; `server/outbound-hold.ts:54`,
    `:111`; `server/drivers/claude.ts:1053`.
  - New facts from v0.1.190 (`d265ee46c`): the Email send can now carry up
    to 10 of the bot's own files. No card and no decision row names them
    (`54a74441f:server/email/host.ts:187`;
    `54a74441f:server/index.ts:12949`). The new `EMAIL_SAVE_DRAFT` asks
    as the send does on Claude (`54a74441f:server/drivers/claude.ts:988`).
    It is not an outbound tool, so below Full access a saved "Always
    allow" approves it, and the send still asks
    (`54a74441f:packages/phone-protocol/src/outbound.ts:125-126`;
    `54a74441f:server/auto-approve.ts:119`, `:121`). This follows the UI
    text "Reading and drafting don't count as sending". P260 stays
    needed. P1055 adds the names of the files.
- **P261 (plan, step 16). The account-link plan is a pure function.** It has
  typed refusals and a cap of 10 accounts for each app. A retry with no label
  removes the earlier pending accounts. Reconnect deletes the old account
  only after the new one is `ACTIVE`.
  - **Problem in the reference:** A retry with no label adds one more
    account and keeps the earlier pending ones
    (`shared/connector-account-link.ts:30-36`). Reconnect deletes the old
    account before it asks for a new sign-in, so a failed start loses the
    account (`src/components/PluginsPanel.tsx:352-355`). The release
    problem: "The same work done or delivered two times, or lost" (v0.1.74,
    v0.1.150).
  - Why: follows the reference for the plan. Better for the cleanup and the
    order of Reconnect.
  - Source: `shared/connector-account-link.ts:20-37`;
    `server/composio-session.ts:41`; `server/composio.test.ts:1297-1325`;
    `src/components/PluginsPanel.tsx:349-352`;
    `src/components/AppTile.tsx:89-99`.
- **P262 (plan, step 16). The connector card is a stored row.** No second
  card for the same (thread, resumeKey, slug, alias). An aliased card
  completes only on that alias. The resume text is built from stored data.
  Only an admin connects an app. The pending sign-in link is kept with the
  card on the server, never in the transcript.
  - **Problem in the reference:** The pending sign-in link is only in the
    state of the card component. After a reload the person must start a new
    sign-in, which can leave one more pending account
    (`src/components/ConnectorCard.tsx:35`, `:112`). The release problem:
    "State lost at a restart or a crash" (v0.1.107) and "The same work done
    or delivered two times, or lost" (v0.1.74).
  - Why: follows the reference, and better for the link, which the reference
    keeps in component state only.
  - Source: `server/host/connector-cards.ts:27-88`;
    `server/index.ts:14773-14832`, `:1897-1898`, `:11344-11354`;
    `src/components/ConnectorCard.tsx:28`.
- **P263 (plan, step 16). Limits at the start of a turn.** Wait at most 5 s
  for the connected slugs. The bridge answers `initialize` itself (1 s),
  lists tools within 3 s with one retry, and lists the four meta tools in an
  outage. The relay serves the last good list of each backend. The view
  cache never gates a call.
  - Why: follows the reference.
  - Source: `server/composio.ts:235`, `:473-477`, `:555-606`;
    `server/connector-proxy.ts:38-42`, `:275-329`;
    `server/connector-discovery-fallback.ts:1-10`;
    `server/connector-tools-list.ts:1-97`;
    `server/composio-inventory-cache.ts:1-2`.
  - New facts from v0.1.192 (`fed50f025`, `71e14fadd`): the last good list
    has a limit. It holds at most 128 backends and drops the oldest. It
    holds at most 16 pages of one backend. Past 16 pages, the first pages
    stay and a later page is not kept, because each walk starts at the
    first page (`b73c43d5e:server/connector-tools-list.ts:37-44`, `:94-95`,
    test `b73c43d5e:server/connector-tools-list.test.ts:234-259`). Follow
    the reference. With one project key (D12) we probably have one
    backend, so the limit of 128 backends can have little use for us. This
    is an inference about our port, not a fact of the reference.
- **P264 (plan, step 16, extends P234). Split the Composio part.** Pull
  requests of 200 lines or fewer: the wire types and the grant type
  (`bot-protocol`); the decision function (`bot-core`); the Session client
  and the key; the inventory and the slugs; the relay; the bridge; the card;
  the Access page; the Apps page. Add to "Done when": "A bot calls one
  granted tool of a connected app. A tool that is not granted is refused and
  logged."
  - Why: follows the module split of the reference.
  - Source: `server/composio*.ts`; `server/connector-*.ts`;
    `server/index.ts:14157-14216`.
- **P265 (plan, step 16). The account hint names only allowed accounts.** It
  names the accounts that the bot may use, by id.
  - **Problem in the reference:** After an account refusal, the hint lists
    each account of the app in the installation and says "an alias or an id"
    (`server/index.ts:14313`; `server/connector-account-hint.ts:53-64`). A
    bot with an account limit is refused an alias and each other account, so
    it retries a call that the check refuses again
    (`packages/phone-protocol/src/connector-scopes.ts:107`). The release
    problem: none; this is a judgment call.
  - Why: better than the reference. It lists every account of the
    installation and says "alias or id", but a limited bot is refused an
    alias.
  - Source: `server/index.ts:14313`; `server/connector-account-hint.ts:53-95`;
    `packages/phone-protocol/src/connector-scopes.ts:106-107`;
    `server/connector-verdict.ts:166`.
- **P266 (plan, step 16, small). Keep large numbers in tool arguments.** Use
  `serde_json` with `arbitrary_precision` (MIT or Apache-2.0) in place of a
  refusal.
  - **Problem in the reference:** The bridge refuses a tool call with a
    number that JavaScript cannot keep exactly, for example an id above
    2^53. The model must send the call again with the number as a string
    (`server/connector-proxy.ts:404-423`). The release problem: none; this
    is a judgment call.
  - Why: better than the reference, which refuses the call.
  - Source: `server/connector-proxy.ts:397-425`.
- **P267 (plan, step 16, `bot-desktop`, small). No third-party logo
  look-up.** The Apps page does not ask a favicon service for a logo.
  - **Problem in the reference:** The sidebar gets app logos from a Google
    favicon address, so the names of the apps that a person uses go to a
    third party (`src/components/SidebarConnectApps.tsx:53`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.113).
  - Why: better than the reference.
  - Source: `src/components/SidebarConnectApps.tsx:53`.
- **P268 (gap). The Email app.** IMAP and SMTP with a password, slug
  `email`. It uses the same grant records as the connected apps. Since
  v0.1.190 it also saves drafts over IMAP and attaches the bot's own files
  (P1054 to P1058).
  - Why: no step has it.
  - Source: `server/email/host.ts:1-3`, `:52-70` (`:55-73` at
    `54a74441f`); `server/email/service.ts:208-249`;
    `54a74441f:server/email/client.ts:414-500`;
    `54a74441f:server/email/tools.ts:16-20`, `:37-40`;
    `54a74441f:server/bot-attachment.ts:168-187`.

## New facts for proposals that exist

- **P232 (`custom-mcp-servers.md`, step 16).** The failed-read rule also
  covers `composio-auth-configs.json` and any token file: the reference reads
  a bad file as empty and writes over it. For the key store, follow the
  reference: "unavailable" is never "empty", writes are refused, and a reset
  renames the file aside (`server/composio-project.ts:232-241`, `:276-285`;
  `server/cloud-connected-apps.ts:75-80`;
  `electron/secure-credentials.mjs:1-61`; `electron/main.mjs:378-389`).
- **P240 (`custom-mcp-servers.md`, step 16).** A room turn does not start
  when the apps setup throws ("connected apps are unavailable — …"). Better:
  the turn runs without the bridge and says so one time
  (`server/index.ts:9661-9674`).
  - **Problem in the reference:** When the apps setup throws, the room turn
    does not start. A fault in the connected apps stops the whole turn
    (`server/index.ts:9654-9667`). The release problem: "One slow or stuck
    part blocks all the others" (v0.1.153, v0.1.178).
- **P44 (`chat-driver-tool-calls.md`, step 10).** Held "Send on your
  behalf?" requests are in a map in memory, so a waiting card cannot settle
  after a restart. Store them as rows (`server/outbound-requests.ts:22`;
  `server/outbound-hold.ts:13`).

## Corrections for our documents

- `docs/comparison.md:137`: "one project key, one Tool Router Session" is
  true only in self-hosted mode. The managed mode holds a broker token and
  no key (`server/composio-broker-access.ts:13-58`).
- `docs/comparison.md:138`: the proxy does not check the grant on each call.
  It only trims the tool list. The check is in the relay route
  (`server/index.ts:14175-14250`).
- `docs/research/reference-features.md:90`: a read or read-and-write level
  for each app is built and enforced
  (`packages/phone-protocol/src/connector-scopes.ts:1-4`, `:99-110`). The
  five verb classes are only UI chips that select tools
  (`src/lib/connector-grants.ts:3-22`).

## Proposals from the update to v0.1.187

The update read the reference from `96ff84455` to `238f2c67e` (the version
commit of v0.1.187, which has no tag and no release). The research file has
the section "Changes up to `238f2c67e` (v0.1.187)". The main session gives
the P-numbers.

- **P889 (decision, the new step of P644 for bot pages, and step 16,
  extends P257). A call outside a turn uses the one connector decision.**
  Follow the reference for the behaviour: a bot page calls only the tools
  that it declared, the core chooses the installation and the account, a
  call that a turn would ask about is refused with its reason (no card), the
  core reads the bot again just before the call, and a change is sent one
  time only. Better: the decision is the pure function of P257 with one more
  input, "outside a turn", where Ask becomes a typed refusal. The click is a
  fact that the window gives to the core with the call, and the core keeps
  it with the decision row.
  - **Problem in the reference:** the checks of one connector call are now
    written three times: in the relay when the call arrives, in its
    `beforeSend`, and in the new gate (`server/index.ts:14163-14238`,
    `:14265-14288`; `server/connector-gate.ts:211-222`, `:264-265`). The
    copies already differ: on the path of a person's MCP server, the gate
    does not read the send rule (`server/connector-gate.ts:312`), so a page
    posts through such a server when the bot's rule is "ask" (P891 of
    `hosted-app-connections.md`). The release problem: "A secret or an
    access right in the wrong place" (v0.1.128, v0.1.178, v0.1.181).
  - Why: better than the reference. One function cannot drift between the
    turn path and the page path.
  - Depends on P644 (`chat-apps-and-tables.md`): with its option b (bot
    pages and MCP applications stay out), P889 waits, and P257 needs no
    "outside a turn" input yet.
  - Source: `server/connector-gate.ts:1-7`, `:197-291`, `:324-359`;
    `server/host/connector-gate-host.ts:18-48`;
    `server/routes/chat-apps.ts:145-160`;
    `packages/phone-protocol/src/app.ts:44-54`; commit `3529752e9`
    (v0.1.184).
- **P887, also in `custom-mcp-servers.md` (decision, step 16). The person's own MCP servers come before the
  Composio bridge in the tool list of a turn, for every engine.** Follow the
  reference order of the ACP family: our own servers, then the person's
  servers, then the bridge last as the fallback. When the tool budget is
  short, the rest goes to the person's servers first. A person's server
  with the name of the bridge is skipped only when the bridge is mounted.
  - **Problem in the reference:** the model chose `composio_*` tools for a
    call that the person's own server covers, because the engine lists
    tools in mount order (issue #4119, commit `eb4538713`, v0.1.187). The
    fix is only in `turnStdioMcpServers`
    (`server/drivers/turn-mcp.ts:33-58`). The Claude driver still mounts
    the bridge before the person's servers (`server/drivers/claude.ts:960`,
    `:1005-1009`). So the order depends on the driver. The release problem:
    "The size of the tool list of one turn" (v0.1.101, v0.1.182, v0.1.184).
  - Why: one order in one function, chosen by capability flags, never by a
    driver name (`AGENTS.md`).
  - Goes with P443 (the tool selection of each bot, `tool-selection.md`).
  - Source: `server/drivers/turn-mcp.ts:33-58`;
    `server/drivers/turn-mcp.test.ts:141-168`;
    `server/drivers/claude.ts:960`, `:1005-1009`.
- **P890 (decision, the new step of P644 and step 16). The core decides
  what is a read. An annotation of the outside service does not lower the
  bar.** Option a: follow the reference. A tool that the Composio listing
  marks `readOnlyHint` (and not `destructiveHint`) runs from a page at any
  approval level and with no click. Option b: a tool counts as a read only
  when our own rule (the read verbs and the known read slugs, as
  `isReadOnlyTool` does) and the annotation both say so. Any other tool
  needs Full access and a click.
  - **Problem in the reference:** the outside service decides which tools
    run with no click and below Full access
    (`server/connector-gate.ts:257`, `server/composio.ts:623-626`). The host
    reads the annotation from the shared installation for each call
    (`server/host/connector-gate-host.ts:21`). A wrong mark on a write lets
    a page run it with no click. The release problem: "A secret or an
    access right in the wrong place" (v0.1.113, v0.1.178). This is in part
    a judgment call: no release note names a wrong annotation.
  - Why: our core owns the grants. The same choice applies to the person's
    MCP servers (`server/connector-gate.ts:311`) and to the app view
    (P365, `hosted-app-connections.md`).
  - Source: `server/connector-gate.ts:257-262`, `:311-315`;
    `server/composio.ts:518-520`, `:623-626`;
    `packages/phone-protocol/src/outbound.ts:47-59`, `:93-97`.

## Proposals after v0.1.187 (P948 and P949)

The update read the reference from `238f2c67e` (the tag v0.1.187) to
`fa1a92378` (2026-11-30). The research file has the section "Changes up to
`fa1a92378` (after v0.1.187)". The main session gives the P-numbers.

- **P948 (step 16, with P257). A room member turn gets the "Connected
  apps" part of the system prompt.** Follow the reference: when the bridge
  is mounted for a room member turn, its system prompt has the
  instructions of the connected apps and the scope sentence of the bot,
  as a direct turn has. The part reads the bot record that the turn reads
  again after the mount (`server/index.ts:10012`, `:9664`; commit
  `49b9ec2b5`, after v0.1.187). Test it as the reference does: a room bot
  with one app at "read" gets "This bot may use only these connected
  apps: gmail (read only)" (`server/connected-app-tools.e2e.test.ts:221-223`).
  Follows the reference.
- **P949 (step 16, with P948). One function builds the prompt parts of a
  turn for each placement.** The direct turn, the room member turn and the
  prompt preview take the same parts from one function. The placement
  (direct, room, preview) is an input, and a part that does not apply to a
  placement says so in that function.
  - **Problem in the reference:** the reference has three copies of the
    list of parts. The room copy did not have "Connected apps" until
    `49b9ec2b5`, so a room member had the bridge tools with no
    instructions and no scope sentence. The three copies read different
    records and conditions: `liveBot ?? bot` in a direct turn
    (`server/index.ts:8239`), `readyBot` in a room turn (`:10012`), and in
    the preview the engine capability and the settings, not the mounted
    bridge (`:2929`). The relay checks each call against the grants
    (research section 3.9), so the missing part gave no wider access. This
    is a judgment call: no release problem of section 5 of
    `changelog.md` names it.
  - Source: `server/index.ts:2929`, `:8239`, `:10004-10030`;
    `server/system-prompt.ts:265`;
    `packages/phone-protocol/src/connector-scopes.ts:138`.

## Proposals from the update to v0.1.190 (P1054 to P1058)

The update read the reference from `fa1a92378` to `54a74441f` (the tag of
the release v0.1.190). The research file has the section "Changes up to
`54a74441f` (v0.1.190)". Each line number here is at `54a74441f`. The
Email app has no step, so each proposal goes with the gap P268. The main
session gives the P-numbers.

No older proposal is now wrong or not needed. P260 and P268 get new facts
(see their text above).

- **P1054 (gap P268). The Email app saves drafts and attaches the bot's own
  files.** Follow the reference:
  1. A second write tool saves a draft over IMAP and sends nothing. It
     needs no outgoing server, and `to` is optional. The draft keeps its
     Bcc and has the flags `\Draft` and `\Seen`.
  2. A replace of a draft saves the new draft first. Then it deletes the
     old one only when the old one has the `\Draft` flag. A failed delete
     is reported as "old draft kept", not as an error, so the bot does not
     save the draft again.
  3. The send and the draft attach files by path, by the source rule of
     `attach_file`: at most 10 files and 25 MiB together. One path that
     cannot be read stops the call before anything is sent or saved.
  4. The draft is not an outbound tool. The read-only mode refuses it.
  5. The token estimate of the tool group counts the draft tool, and a
     test keeps the estimate near the size of the tool list.
  - Why: follows the reference. Item 2 answers "The same work done or
    delivered two times, or lost".
  - Source: `server/email/client.ts:416-417`, `:421-435`, `:470-500`;
    `server/email/host.ts:102-117`, `:140-141`, `:171`, `:191-192`;
    `server/email/tools.ts:19-20`, `:37-40`, `:50`;
    `server/index.ts:10930-10936`, `:12949`;
    `server/bot-attachment.ts:168-187`;
    `packages/phone-protocol/src/outbound.ts:126`;
    `packages/phone-protocol/src/tool-groups.ts:13`;
    `server/drivers/agents-tool-groups.test.ts:71-85`; commits `d265ee46c`
    and `b32b52cb5` (v0.1.190).
- **P1055 (gap P268, with P260). The files of an Email send or draft are
  named, and a draft shows in the chat.** The decision row and the
  approval card name each attached file. A saved draft adds one activity
  row to the chat, as a send does.
  - **Problem in the reference:** a bot at Full access can mail up to 10
    files of its working folder, and nothing names them. The decision row
    has only the tool and the rule (`server/email/host.ts:187`). The
    activity row of a send names the address and the number of
    recipients, and a draft adds no row (`:212-217`, test
    `server/email/drafts-attachments.test.ts:146-150`). The Composio
    relay lists the files of a call on its card
    (`server/index.ts:14221-14222`), but the Email route has no card
    (`:12949`). So the person cannot see later which files left the
    computer. The release problem: "A secret or an access right in the
    wrong place", which v0.1.190 repeats with a new outward path for files
    (also v0.1.113, v0.1.182). No release note names a file sent by mail,
    so this is in part a judgment call.
  - Why: better than the reference. One record of each file that leaves
    the computer, on every outward path.
  - Source: `server/email/host.ts:187`, `:212-217`;
    `server/index.ts:12949`, `:14221-14225`;
    `server/email/drafts-attachments.test.ts:146-150`.
- **P1056 (gap P268). A draft is not saved after the turn stops.** The core
  checks that the turn is live right before each outside write: the SMTP
  send and the IMAP append of a draft.
  - **Problem in the reference:** the person stops the bot, and a draft
    still comes into the Drafts folder. `saveDraft` never checks the turn
    (`server/email/client.ts:477-500`), but `sendMessage` checks it just
    before SMTP (`:439`, `:449`). The host checks only before and after
    the call (`server/email/host.ts:184`, `:210`), so the bot also gets no
    answer for the draft that it saved. This is a judgment call: no
    release problem of section 5 of `changelog.md` names it.
  - Why: better than the reference. One rule for every outside write, in
    `bot-core`.
  - Source: `server/email/client.ts:438-450`, `:477-500`;
    `server/email/host.ts:184`, `:210`.
- **P1057 (gap P268). The attachment limits are checked before the read.**
  The core reads the size of each file first and refuses the call when
  the total is over the limit. The limit also counts the size of the
  encoded message.
  - **Problem in the reference:** the host reads each whole file, then
    adds it to the total (`server/email/host.ts:107-113`;
    `server/bot-attachment.ts:183`). A file can be up to 100 MiB
    (`packages/phone-protocol/src/upload-limits.ts:4`;
    `server/message-file.ts:400`). So one call can hold just under 25 MiB
    plus one file of up to 100 MiB before it is refused. The 25 MiB limit
    counts raw bytes (`server/email/client.ts:417`, `:424-426`), and no
    code in `server/email/client.ts` reads the size limit of the SMTP
    server. A send that is too large for the server fails only at SMTP.
    This is a judgment call: no release problem of section 5 of
    `changelog.md` names it.
  - Why: better than the reference. Less memory, and a clear refusal
    before the remote call.
  - Source: `server/email/host.ts:102-117`; `server/email/client.ts:416-426`;
    `server/bot-attachment.ts:179-187`; `server/message-file.ts:400`.
- **P1058 (gap P268). A draft goes only into a drafts folder.** Option a:
  follow the reference. The folder that the bot names wins, else the
  folder that the server marks `\Drafts`, else a folder named `Drafts`.
  Option b: only the folder that the server marks `\Drafts`, or a folder
  that the person chose in the settings. A replace works only in that
  folder.
  - **Problem in the reference:** the bot can name any folder, also
    `INBOX`, as the Drafts folder, and `replace_uid` deletes a message
    there when it has the `\Draft` flag (`server/email/client.ts:470-473`,
    `:487-496`). The README and a test title say that the named folder is
    the last choice (`server/email/README.md:5`;
    `server/email/drafts-attachments.test.ts:35`), but the code makes it
    the first. This is a judgment call: no release problem of section 5
    of `changelog.md` names it.
  - Why: option b is better than the reference. One clear rule, and the
    texts cannot disagree with it.
  - Source: `server/email/client.ts:469-473`, `:484-497`;
    `server/email/tools.ts:39`; `server/email/README.md:5`;
    `server/email/drafts-attachments.test.ts:34-41`.

## New proposals from the update to `b73c43d5e` (v0.1.192)

The update read the reference from `54a74441f` (the tag v0.1.190) to
`b73c43d5e` (the tag of the release v0.1.192). The research file has the
section "Changes up to `b73c43d5e` (v0.1.192)". The main session gives the
P-numbers.

No older proposal is now wrong or not needed. P263 gets new facts (see its
text above). The Problem line of P265 cited `server/index.ts:14303`. The
account hint is at `:14313` at `96ff84455`, and this update corrects it.

- **P1243 (plan, step 16, extends P261). The account plan uses the user of
  the Session that makes the link.** Follow the local server of the
  reference: it takes the user id from the Session, lists the accounts of
  that user, plans, and links with the same Session
  (`server/composio.ts:857-876` at `b73c43d5e`). After an auth-config
  error it links once more with a fresh Session and does not list or plan
  again (`:880-885`). A new Session keeps the same Composio user (research
  section 3.2), so the user still agrees. Better: the Session value
  carries its user id, and the list, the plan and the link take that one
  value. A read of the stored record gives a new value and never changes
  a value that another step holds.
  - **Problem in the reference:** the broker reads the acting user from an
    installation record that the Session read changes in place
    (`b73c43d5e:cloudflare/composio-broker/src/index.ts:404-406`,
    `:417-419`). So the order of two reads decides whose accounts the plan
    checks. `09cc1bf48` ran the two reads at the same time
    (`09cc1bf48:cloudflare/composio-broker/src/index.ts:712-715`). During
    an adopt, the plan then checked the labels and the cap of 10 against
    the former user of the installation. It could delete that user's
    accounts that are not active and have the same label, with
    `revoke_on_delete=true` (`b73c43d5e:cloudflare/composio-broker/src/index.ts:724-727`).
    `b3c00671d` put the order back on the same day
    (`b73c43d5e:cloudflare/composio-broker/src/index.ts:712-714`). No tag
    has the fault, but CI deploys the broker after each push to `main`
    (`cloudflare/composio-broker/README.md:18-23`). The release problem:
    "A secret or an access right in the wrong place" (v0.1.131, "Bind MCP
    sessions to the current acting user"), and "A feature added, then
    removed or reversed". No release note names this fault, so it is in
    part a judgment call.
  - Why: the broker is out of our scope (D12). But our Session client
    (P261, step 16) has the same three steps: list, plan and link. One
    value cannot get out of step.
  - Source: `server/composio.ts:857-876`;
    `cloudflare/composio-broker/src/index.ts:354-362`, `:397-427`,
    `:703-727`; `cloudflare/composio-broker/src/common.ts:14-16`;
    `cloudflare/composio-broker/src/sharing.ts:62-89`; all at
    `b73c43d5e`. Commits `09cc1bf48` and `b3c00671d` (v0.1.192).

**Lines that moved.** Each citation of this file is at the commit of its
section. At `b73c43d5e`:

- `server/index.ts` at `96ff84455`: the relay `:14144-14314` is
  `:14108-14278` (36 lower, so `:14175-14300` is `:14139-14264` and
  `:14313` is `:14277`). The card routes `:14773-14832` are
  `:14662-14721`. `:1897-1898` is `:1898-1899`, `:11344-11354` is
  `:11312-11322`, and `:9661-9674` is `:9633-9646`. P240 cites the same
  catch as `:9654-9667` at `238f2c67e`.
- `server/index.ts` at `238f2c67e` (P889): `:14163-14238` is
  `:14139-14214`, and `:14265-14288` is `:14241-14264`.
- `server/index.ts` at `fa1a92378` (P948, P949): `:2929` is `:2927`,
  `:8239` is `:8229`, `:9664` is `:9654`, `:10004-10030` is
  `:9994-10020` and `:10012` is `:10002`.
- `server/index.ts` at `54a74441f` (P1054 to P1056): `:10930-10936` is
  `:10926-10932`, `:12949` is `:12945`, and `:14221-14225` is
  `:14217-14221`.
- `server/connector-tools-list.ts:1-97` is `:1-105`.
- `cloudflare/composio-broker/src/index.ts`: `:715-721` is `:716-722`.


## New proposals from the update to `eb9059671` (v0.1.193)

The update read the reference from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (the tag of the release v0.1.193). The research file has the
section "Changes up to `eb9059671` (v0.1.193)". The new proposals are
P1294 to P1297. Each line
number below is at `eb9059671`.

- **P1294 (plan, step 16, extends P232). The choice of the Composio user and
  the exclusions are store rows.** The chosen user, the user before it,
  and the accounts that the person stopped using on this computer are rows
  of our store, keyed by the fingerprint of the project key. A failed read
  is a typed "unavailable" error. No save can start from it.
  - **Problem in the reference:** `read()` of `composio-users.json` gives
    `{}` for any error, also for a file that it cannot parse
    (`server/composio-user-choice.ts:36-45`). The next write writes the
    whole file from that value (`:47-52`). One bad read loses the
    exclusions and the earlier user of every project. The excluded
    accounts then come back into the Session (derived). The release
    problem: "A file written over after a failed read" (v0.1.103,
    v0.1.107, v0.1.151, v0.1.190), repeated in v0.1.193 (`1df9e98ef`).
  - Why: better than the reference. Section 7 of `changelog.md` already
    says that a save takes a value that only a successful load can make.
  - Source: `server/composio-user-choice.ts:23-52`, `:75-119`.
- **P1295 (decision, step 16, amends P256). A key save never changes the
  Composio user by itself.** When the project has accounts of a user that
  our app did not make, the save keeps our own user and shows a card. The
  card names the user and its apps. The person adopts the user, or not.
  - **Problem in the reference:** a key save adopts the only user of the
    project, or the one user of the app, with no question
    (`server/composio-users.ts:98-107`, `:136-154`;
    `server/routes/config.ts:453`). After the adopt, a bot with apps on and
    no `connectorTools` gets every app of that user, because an absent
    `connectorTools` "would mean every tool once connected apps are turned
    on" (`server/inherited-apps.ts:30`, derived, not run). This is a
    judgment call. It is near "A secret or an access right in the wrong
    place", but no release note names it.
  - Why: better than the reference. The person sees which apps the bots
    get before they get them. A shared server still runs no discovery, as
    in the reference (`server/routes/config.ts:452-453`).
  - Source: `server/composio-users.ts:56-107`, `:136-154`, `:194-209`;
    `server/routes/composio-users.ts:1-57`.
- **P1296 (plan, step 16). Each write to the person's Composio project is
  named to the person.** The changes to the person's auth configs (the
  pick, Tool Router on) come after the person confirms, and the answer
  lists the apps that worked and the apps that failed.
  - **Problem in the reference:** `alignAuthConfigs` saves the
    auth-config pick and turns Tool Router on in the person's project
    (`server/composio-users.ts:111-132`). In a key save it runs before
    `prepareProjectSession`, and `userForSavedKey` drops the list of failed
    apps (`:152`). When the Session then fails, the route answers 400, but
    the writes stay (`server/routes/config.ts:453-457`, derived). Only
    `switchUser` returns the failed apps (`:203`, `:208`). This is a
    judgment call: no release problem of section 5 names it.
  - Why: better than the reference. Our app changes nothing outside this
    computer that the person does not see.
  - Source: `server/composio-users.ts:111-154`, `:194-209`;
    `server/routes/config.ts:447-458`.
- **P1297 (plan, step 16, extends P261). An account that our app did not
  make is never deleted by our app.** Follow the reference. For such a
  user, "Remove" leaves the account out of this computer's Session and
  inventory and deletes nothing in Composio. A bot cannot remove it
  (`enable_connection_removal: false`) (changed in v0.1.201: the flag is
  false for each user, and an old Session is still reused. See the section "The update to `3597bf62b6` (v0.1.200 and v0.1.201)").
  A failed Session undoes the
  exclusion. A plan that would replace a dead account of that user keeps
  it and gives the new account another label. Our typed form: the account
  plan of P261 gets a field "owner: ours or the person's", and the plan
  never returns a delete for the person's accounts.
  - Why: follows the reference. The person made those accounts in
    Composio's own tools, and other programs can use them.
  - Source: `server/composio.ts:776-850`, `:894-907`;
    `server/composio-session.ts:142`, `:147`;
    `server/composio-user-choice.ts:10-21`, `:102-114`.

**New facts for proposals that exist.**

- **P256.** Since v0.1.193 a personal key (`uak_`) is refused with a typed
  code `composio_personal_key` and a text that names the project key and
  Composio Connect (`server/composio-users.ts:20-27`;
  `server/routes/config.ts:450-451`). Our key check can give the same
  typed refusal.
- **P232 (`custom-mcp-servers.md`).** The failed-read rule also covers
  `composio-users.json` (P1294).
- **P1243.** The order list, plan, link did not change
  (`server/composio.ts:896-917`). For a foreign user the plan no longer
  deletes (`:905-907`, P1297). A sign-in for a foreign user first takes the
  app out of the exclusions (`:894-895`).
- **P1053 (`hosted-app-connections.md`).** v0.1.193 adds a third path to
  the person's own Composio apps: the project key with a user that the
  person made. The plan file of hosted app connections has the fact.

**Lines that moved.** Each citation of this file is at the commit of its
section. At `eb9059671`:

- `server/composio.ts` at `96ff84455`: `:247-248` is `:259-260`, `:235` is
  `:247`, `:473-477` is `:486-490`, `:518-520` is `:533-535`, `:555-606`
  is `:570-621`, `:623-626` is `:641-644`.
- `server/composio.ts` at `b73c43d5e` (P1243): `:857-876` is `:896-917`,
  and `:880-885` is `:921-926`.
- `server/composio-session.ts:41` (P261) is `:42`.
- `server/index.ts` at `b73c43d5e` (the column "At `b73c43d5e`" of the
  section before): the relay `:14108-14278` is `:14107-14277`, the card
  routes `:14662-14721` are `:14661-14720`, `:1898-1899` is `:1899-1900`,
  `:11312-11322` is `:11311-11321`, `:9633-9646` is `:9630-9643`, `:2927`
  is `:2928`, `:8229` does not move, `:9654` is `:9651`, `:9994-10020` is
  `:9991-10017`, `:10002` is `:9999`, `:10926-10932` is `:10925-10931`,
  `:12945` is `:12944`, and `:14217-14221` is `:14216-14220`.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the reference from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195). The research file has the section
"Changes up to `26a102f16` (v0.1.195)". The new proposals are P1495 to
P1500. The main session gives the P-numbers. Each line number below is at
`26a102f16`. The Team Cloud is out of scope (D10, D12), so P1495, P1496 and
P1499 are for the day a shared server comes, and for our own store rules
now.

- **P1495 (plan, step 6 and step 8, extends P232 and P1294). A start step
  runs only after a load that worked.** A migration or a "once at start"
  write of a stored file or row runs only on a value that a successful load
  made. A failed load is a typed "unavailable" error, and the start step
  waits. The "done" mark of a migration is written in the same transaction
  as its change.
  - **Problem in the reference:** the scopes file of a Team Cloud gives
    empty data for any read or parse error
    (`server/team-connections.ts:54-62`). At each start on a team,
    `keepExistingServers` then sees no `team` key and saves the whole file
    at once (`:65-76`, called at
    `server/host/team-connections-host.ts:116-117`). So each `person` app
    and server becomes the team's, and one person's account reaches every
    turn. The servers that exist get a `team` mark, so `claimNew` never
    makes them `person` again (`server/team-connections.ts:94`, derived,
    not run). The release problems: "A file written over after a failed
    read" (v0.1.103, v0.1.107, v0.1.151, v0.1.190, v0.1.193), repeated in
    v0.1.195 (`5f6c54751`), and "A secret or an access right in the wrong
    place".
  - Why: better than the reference. Section 7 of `changelog.md` already
    says that a save takes a value that only a successful load can make.
    This proposal adds the start steps to that rule.
  - Source: `server/team-connections.ts:42-119`;
    `server/host/team-connections-host.ts:108-121`.
- **P1496 (choice, a later step for a shared server). A new connection is
  the person's own.** Follow the reference. On a server that several
  people share, an app or MCP server that nobody connected for everyone
  becomes each person's own at its first connection. An admin's choice of
  "everyone" is a stored fact, and nothing changes it unasked. When the
  server cannot read which apps everyone has, Connect gives a typed
  "unavailable" refusal and does not guess.
  - Why: follows the reference. The commit text says: "the first admin to
    connect an app (Outlook, say) gave every bot and every person their
    account" (`5f6c54751`).
  - Source: `server/host/team-connections-host.ts:289-298`, `:406-415`,
    `:517-525`; `server/routes/settings-own-apps.ts:25-31`;
    `server/mcp-oauth.ts:314`, `:329`.
- **P1497 (plan, with the gap P268, extends P260). A move of mail asks as a
  send asks.** When the Email app comes, a tool that moves messages
  follows the reference for its checks: 1 to 50 uids, exactly one of a
  listed folder or a SPECIAL-USE role, and a refusal of a server with
  neither MOVE nor UIDPLUS. Better: the decision function of P257 gives a
  move the class of an outward action. So it asks at each level, also at
  Full access, unless the bot's own send rule says "allow". A saved
  "Always allow" for one tool does not approve it.
  - **Problem in the reference:** `isOutboundTool` is false for
    `mcp__email__EMAIL_MOVE_MESSAGES`, because no word of the name is a
    send verb (`packages/phone-protocol/src/outbound.ts:116-128`). So
    `autoVerdict` approves a move at Full access with no ask, and a saved
    "Always allow" approves it below Full access
    (`server/auto-approve.ts:117`, `:121`). The tool text says: "Moving to
    the trash is how mail is deleted" (`server/email/tools.ts:41`). The
    release note of v0.1.194 says: "after asking you, as they do before
    sending". The release problem: "The approval model changed" (section 6
    of `changelog.md`; v0.1.111, v0.1.144, v0.1.176), repeated in v0.1.194
    (`cb9919184`).
  - Why: better than the reference. Bots start with Full access (v0.1.109),
    so in the reference a move to the trash asks nobody by default.
  - Source: `server/email/client.ts:384-420`; `server/email/tools.ts:41-44`,
    `:68-71`; `server/email/host.ts:140-146`; `server/drivers/claude.ts:777`.
- **P1498 (plan, with the gap P268). A move never ends with a plain
  EXPUNGE.** Follow the reference. Our IMAP client uses UID MOVE, else
  UIDPLUS COPY and UID EXPUNGE, and refuses a server with neither. It
  moves only the uids that the mailbox has, and it answers the moved uids
  and the uids that it did not find. The conversation gets one activity
  row for each move that moved a message.
  - Why: follows the reference. The comment says that the fallback of
    ImapFlow 2.10 "would end with a plain EXPUNGE that removes every
    message flagged \Deleted in the mailbox, not only the ones moved"
    (`server/email/client.ts:391-393`).
  - Source: `server/email/client.ts:384-420`; `server/email/host.ts:140-146`,
    `:220-226`.
- **P1499 (plan, a later step for a shared server). Disconnect removes only
  what the person chose.** The route that names one account removes that
  account of the person's own app. It does not remove the whole app.
  - **Problem in the reference:** on a Team Cloud, the route
    `DELETE /api/connectors/{slug}/accounts/{id}` calls the same `remove`
    as the route for the whole app, and `remove` takes no account
    (`server/index.ts:14656`; `server/routes/settings-own-apps.ts:51-60`).
    So a person who removes one account of a `person` app loses each
    account of that app (derived, not run). This is a judgment call: no
    release problem of section 5 names it. It is near "The same work done
    or delivered two times, or lost".
  - Why: better than the reference. The person loses only the account
    that the person named.
  - Source: `server/index.ts:14656`, `:14658`;
    `server/routes/settings-own-apps.ts:51-60`.
- **P1500 (plan, step 16, extends P257). A role limit is a typed refusal
  with its own code.** When a team comes, a refusal by a role tier has its
  own code, the name of the rule and the person to ask. It is not the code
  of the admin's managed policy.
  - **Problem in the reference:** the tier refusal of an app answers
    `code: "managed_policy"` (`server/routes/team-connections.ts:52-53`),
    and the tier refusal of a model throws with the same code
    (`server/index.ts:7493-7494`). With a model list, a turn with no model
    is refused (`server/team-tiers.ts:48`). This is a judgment call: no
    release problem of section 5 names it.
  - Why: better than the reference. `AGENTS.md` asks for typed refusals,
    and the window can name the real rule.
  - Source: `server/team-tiers.ts:1-49`;
    `server/host/team-connections-host.ts:176-187`, `:279-283`, `:369-378`,
    `:419-422`; `server/cloud-team-policy.ts:50-60`, `:198`, `:309-310`.

**New facts for proposals that exist.**

- **P260 and P889.** Since v0.1.194 the Email move tool asks on Claude as
  the send does (`server/drivers/claude.ts:777`). It is not an outbound
  tool, so it has the weaker rule of the draft (P1497).
- **P268.** The Email app has a fourth write tool since v0.1.194:
  `EMAIL_MOVE_MESSAGES` (`packages/phone-protocol/src/email.ts:12`). The
  tool-group size of `email` is 2200 tokens
  (`packages/phone-protocol/src/tool-groups.ts:13`).
- **P1294.** The failed-read rule also covers
  `team-connection-scopes.json` (P1495).

**Lines that moved.** At `26a102f16`:

- `server/drivers/claude.ts:988` (P260, P889 and P1054, at `54a74441f`) is
  `:777`.
- `server/auto-approve.ts:117`, `:119` and `:121` (at `54a74441f`) do not
  move.
- `server/routes/config.ts:453` (P1295, at `eb9059671`) is `:456`.
  `:452-453` is `:455-456`, `:453-457` is `:456-460`, and `:447-458` is
  `:450-461`.
- `server/index.ts` at `eb9059671`: the relay `:14107-14277` is
  `:14106-14276`, the card routes `:14661-14720` are `:14660-14719`,
  `:1899-1900` is `:1900-1901`, `:11311-11321` is `:11306-11316`,
  `:9630-9643` is `:9623-9636`, `:2928` is `:2926`, `:8229` is `:8222`,
  `:9651` is `:9644`, `:9991-10017` is `:9984-10010`, `:9999` is `:9992`,
  `:10925-10931` is `:10918-10924`, `:12944` is `:12943`, and
  `:14216-14220` is `:14215-14219`.
- `server/composio.ts`, `server/composio-session.ts`,
  `server/composio-users.ts`, `server/composio-user-choice.ts` and
  `server/inherited-apps.ts` do not change in this range.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits `4dd22cbbb6` and `29501fc6a8` of the
range `2bd09a761d..68e42e6e61` (v0.1.198, published on 2026-12-06). The
research file has the facts in its section "Changes up to `68e42e6e61`
(v0.1.198)". Each line of the reference here is at `68e42e6e61` (the tag
v0.1.198). The proposals have the prefix ZD of worktree
`update-link-apps-198`. The main session gives the P-numbers.

- **P1646 (with P256 and P1053, step 16). Choose if a
  personal Composio key is a second kind of key.**
  - Kind: a choice. Option b follows the reference.
  - The reference accepts a personal key (`uak_`) since v0.1.198, where
    v0.1.193 refused it (`server/routes/config.ts:452-479`;
    `server/composio-users.ts:82-110`). The key opens the person's own
    Composio For You apps. Every call sends the organization and the
    project of the key (`server/composio-project.ts:42-71`). The server
    holds the key back on a shared server and while a guest is signed in
    (`server/index.ts:12002`; `server/composio-session.ts:59-96`), and
    never moves it to My Cloud (`server/cloud-connections.ts:229`, `:274`).
  - Option a: D12 stays. Only a project key (`ak_`) is accepted. A `uak_`
    key gets a typed refusal that names the project key.
  - Option b: a second key kind. The type of the key says which headers
    a call sends. The hold is one rule of the core (see
    P1638).
  - Source: `server/composio-users.ts:82-130`;
    `server/composio-project.ts:24-71`; `server/composio-session.ts:59-96`.

- **P1637 (security, with P256, step 16). A key that a
  browser sign-in gives stays in the server.** When the sign-in is
  approved, the server saves the key in its secret store. The page gets
  only the state "linked" and the last four characters.
  - Kind: better than the reference.
  - **Problem in the reference:** on the desktop a loopback GET passes
    with no desktop owner header (`server/request-auth.ts:693-718`,
    `:794`). The list of GETs that "Hand out a stored secret to a
    loopback reader" does not name `/api/connectors/composio-sign-in`
    (`:701-702`), and that GET gives the personal key to its caller one
    time (`server/composio-sign-in.ts:72-75`;
    `server/routes/composio-users.ts:7`, `:64`). So a local program can
    poll the route while the person signs in and take the key first, and
    the page then gets nothing (derived, not run). On the desktop the
    page is the path of a key into the encrypted store
    (`server/routes/config.ts:647-663`), so a key on the page is partly
    by design there. The release problem: "A secret or an
    access right in the wrong place" (v0.1.92, v0.1.101, v0.1.193).
  - What: the poll writes the key to the store in the same step as the
    state "linked". No route answer carries a key. A test asks the route
    as a local program and gets no key.
  - Source: `server/composio-sign-in.ts:51-76`;
    `server/routes/composio-users.ts:59-69`;
    `server/request-auth.ts:693-718`.

- **P1638 (security, step 16). One function gives the
  personal key to every caller, or a typed "held" refusal.**
  - Kind: better than the reference.
  - **Problem in the reference:** the hold is checked in some places and
    not in others. `projectApiKey` gives `null` while the key is held
    (`server/composio-session.ts:88-96`), and the sign-in route checks
    the hold (`server/routes/composio-users.ts:61`). The organizations
    route checks only `shared()` (`:72`), and its functions call
    Composio with the key directly (`server/composio-users.ts:113-130`).
    So with a guest signed in, an admin can still list and choose an
    organization with the key (derived, not run). The release problem:
    "A secret or an access right in the wrong place" (v0.1.193: an added
    MCP server "no longer inherits the workspace's provider keys or
    connected-apps token").
  - What: a function `personal_key(&self) -> Result<PersonalKey,
    KeyHeld>` in the Composio module. Every Composio call takes a
    `PersonalKey` or a project key value, so no call can skip the hold.
  - Source: `server/composio-session.ts:59-96`;
    `server/routes/composio-users.ts:59-87`;
    `server/composio-users.ts:112-130`.

- **P1647 (with P1297, step 16). Choose what Remove does
  under a personal key.**
  - Kind: a choice. Option b follows the reference.
  - The reference deletes the account in the person's For You store when
    the key is personal (`server/composio-user-choice.ts:18-22`;
    `server/composio.ts:795-798`, `:847-849`). The person's other
    Composio programs use that store. Under a project key, Remove on a
    user that the app did not make only hides the account (v0.1.193). A
    bot cannot remove in either case (`server/composio-session.ts:184`)
    (changed in v0.1.201: for each user, also an app's own user, but only
    in a new Session. See the section "The update to `3597bf62b6` (v0.1.200 and v0.1.201)").
  - Option a: P1297 for each key kind. Remove only hides an account that
    our app did not make.
  - Option b: follow the reference, and the card says "This also removes
    it from your Composio account". A judgment call: no release problem
    names it.
  - Source: `server/composio-user-choice.ts:14-22`;
    `server/composio.ts:780-850`.

- **P1639 (security, step 6, with the redaction of
  `changelog.md` section 7 and P297 of [`app-settings.md`](app-settings.md)).
  The redaction knows the shapes of the Composio keys.** P297 is about
  field names. This proposal is about the text shapes of two keys.
  - Kind: better than the reference.
  - **Problem in the reference:** the redaction lists have no shape for
    `ak_` or `uak_` (`shared/redact.ts:16-39`;
    `shared/publish-scrub.ts:41-58`). A personal key opens every
    organization of the person (`server/composio-users.ts:62-75`). A key
    that a person pastes in a chat stays in clear text (derived, not
    run). The release problem: "A secret or an access right in the wrong
    place" (v0.1.154: streamed text is masked only "once the message is
    saved"; v0.1.182: in a published template "anything that looks like
    a key or token stops the publish").
  - What: the one redaction function of our store masks `ak_` and `uak_`
    keys and the value of each saved key. A test covers both shapes.
  - Source: `shared/redact.ts:16-39`; `shared/publish-scrub.ts:41-58`.

### Notes from v0.1.198 for proposals that exist

- **P256.** The refusal of a personal key is gone. The key save now
  gives typed codes: `composio_key_kind` for a key that is neither `ak_`
  nor `uak_`, and `composio_personal_key_shared` on a shared server
  (`server/routes/config.ts:456-463`). A key with a control character
  gets a 400 that does not echo it (`server/composio-project.ts:24-29`).
  P1646 decides if a personal key comes in.
- **P1295.** The reference adopts less. A key save adopts only the one
  user that holds apps, from a whole listing, and keeps a user that the
  person chose (`server/composio-users.ts:223-234`;
  `server/composio-user-choice.ts:32-33`). A refresh of the Apps page
  never adopts (`server/composio-users.ts:388-396`). The preference for
  a `<product>_` user is gone. A key save can still adopt with no
  question, so P1295 stays open.
- **P1297.** It still follows the reference for a project key. Under a
  personal key the reference now deletes in Composio
  (P1647).
- **P1294.** `composio-users.json` has a new field `chosen`
  (`server/composio-user-choice.ts:32-33`). Its read still gives `{}`
  for a file that it cannot parse. The rule of P1294 covers the new
  field too.
- **P1495.** `sharedProject` now also counts a second admin or an admin
  for a whole domain as shared (`server/composio-users.ts:367-371`). The
  switch checks it again just before the save (`:421`).

**Lines that moved.** At `68e42e6e61`:

- `server/routes/config.ts:456` (P1295, at `26a102f16`) is `:469-470`
  (the call of `userForSavedKey` and `prepareProjectSession`).
- `server/composio-users.ts` is rewritten (285 to 431 lines). The cites
  of P1295 and P1296 at `eb9059671` map to: `userForSavedKey` `:272-290`,
  `alignAuthConfigs` `:247-268`, `switchUser` `:400-431`, discovery
  `:167-207`.
- `server/composio-session.ts:142`, `:147` (at `eb9059671`) are `:179`,
  `:184`.
- `server/composio-user-choice.ts:36-45` and `:47-52` (P1294, at
  `eb9059671`) are `:44-53` and `:55-60`.

## The catch-up of batch 23 at `68e42e6e61` (v0.1.198)

Batch 23 checked the notes that batches 20, 21 and 22 left for this
feature. The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61` (the tag v0.1.198). The main session gives the P-numbers.

- **P1662 (plan, step 16, extends P257 and P1500). Each caller of an app
  goes through the one connector check.** The function of P257 is the
  only way to call a connected app: the relay, the gate of a bot page and
  a card that a person presses (for example Send on a Gmail draft). It
  runs every rule, the role rule of P1500 when a team comes included, and
  it writes the decision row. A caller cannot pick a part of the rules.
  - Kind: better than the reference. The Team Cloud is out of scope (D10,
    D12), so the role rule is for the day a shared server comes. The one
    function is for step 16 now.
  - **Problem in the reference:** the Send of the Gmail draft card
    (v0.1.194) calls the apps outside the relay, with its own copy of the
    checks: the switch, the managed rules, the scopes and the tool grants
    (`server/host/email-draft-host.ts:40-47`). The copy has no role tier
    check, which the relay runs (`server/index.ts:14198`), because the card
    gets only `rules: managedPolicy` (`server/index.ts:11885`). So on a
    Team Cloud a member can send through an app that the member's tier
    does not allow (derived, not run). The copy also writes no decision
    row. The release problem: "A secret or an access right in the wrong
    place" (v0.1.128 "data_sql read-only gate bypasses closed", v0.1.178),
    here in v0.1.194 and v0.1.195 (the tiers came in `5e49a49dc1`).
  - What: one function in `bot-core` takes the caller kind (turn, page,
    card press), the bot, the calls and the person. Each caller gets a
    typed allow or refusal from it. A test calls each caller kind with a
    call that one rule refuses, and checks the refusal and the decision
    row.
  - Source: `server/host/email-draft-host.ts:26-58`;
    `server/index.ts:11885`, `:14198-14223`, `:14239-14262`.

### Notes from batch 23 for proposals that exist

- **P257.** Two more checks are in the relay. A limited link turn may only
  read the apps (`server/index.ts:14202`;
  `server/bot-link/far-side.ts:86-89`, since v0.1.181). The Gmail draft
  card is a third caller with its own copy of the checks (P1662). The
  checks just before dispatch run again for the switch, the rules, the
  scopes, the grants and the send rule, but not for the tier and the link
  limit (`server/index.ts:14239-14262`).
- **P1500.** The tier check is missing on the path of the Gmail draft
  card (P1662).
- **P260.** The outbound hold of the relay holds a send of an app on
  every engine, also on an engine that raises no approval request, because
  the check is in the server (`server/index.ts:14216-14223`).
- **P256.** The broker of the reference also serves a hosted MCP link,
  and both share one sign-up limit and one sign-up switch
  (`cloudflare/composio-broker/src/index.ts:439-444`;
  `cloudflare/composio-broker/src/grok-link.ts:59-62`). We run no broker
  (D12), so this changes no option of P256.

**Lines that moved.** At `68e42e6e61`:

- The relay (`server/index.ts:14144-14314` at `96ff84455`,
  `:14106-14276` at `26a102f16`) starts at `:14105`. The checks of P257
  when the call arrives are `:14198-14223`. The checks just before
  dispatch (`:14268-14275` at `96ff84455`) are `:14239-14262`.
- `server/routes/bot-patch.ts:621-657` and `:627-654` (P259, at
  `96ff84455`) are in `:689-726`.
- `server/index.ts` at `26a102f16` (found by the text of each line):
  `:14656` and `:14658` (P1499) are `:14655` and `:14657`. `:7493-7494`
  (P1500) is `:7492-7493`. The map of the section "New proposals from the
  update to `26a102f16`": `:14106-14276` is `:14105-14275`,
  `:14660-14719` is `:14659-14718`, `:1900-1901` is `:1898-1899`,
  `:11306-11316` is `:11305-11315`, `:9623-9636` is `:9622-9635`, `:2926`
  stays, `:8222` is `:8221`, `:9644` is `:9643`, `:9984-10010` is
  `:9983-10009`, `:9992` is `:9991`, `:10918-10924` is `:10917-10923`,
  `:12943` is `:12942`, and `:14215-14219` is `:14214-14218`.
- `server/connected-reads.ts`, `server/composio-inventory-cache.ts`,
  `server/read-and-draft.ts` and `server/records-block.ts` do not change in
  `2bd09a761d..68e42e6e61`.
- The other files that the section "New proposals from the update to
  `26a102f16`" cites do not change in `26a102f16..68e42e6e61`:
  `server/team-connections.ts`, `server/host/team-connections-host.ts`,
  `server/routes/settings-own-apps.ts`, `server/routes/team-connections.ts`,
  `server/mcp-oauth.ts`, `server/email/`, `server/auto-approve.ts`,
  `server/team-tiers.ts`, `server/cloud-team-policy.ts`, and
  `packages/phone-protocol/src/outbound.ts`, `email.ts` and
  `tool-groups.ts`. `server/drivers/claude.ts:777` does not move.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The update read three owned commits of batch 24: `f3d952b8d1` (the
sign-up limit of the broker), `7b94f66a10` (its connect-card part) and
`f5983d4a0b` (the list of published sites, not a connected app). The
research file has the facts in its section "Changes up to `741b0e8684`
(after v0.1.198)". Each line of the reference here is at `741b0e8684`
(2026-12-07, `main`). No release has these commits yet. The proposals have
the prefix WX of batch 24. The main session gives the P-numbers.

- **P1707 (plan, step 15 with the routines, and step 16). A routine
  question that waits for an app keeps a stored link to that app and
  account.** When a routine run asks the person to connect an app, the
  core stores the app, the account (or "any account") and the question in
  one row. A connection settles only the questions whose link it
  completes: the same app and, when the link names one, the same account.
  The link can also name a custom MCP server, so one rule covers the
  connected apps and the person's own servers. A question with no link is
  never settled by a connection.
  - Kind: better than the reference.
  - **Problem in the reference:** the server finds the app of a question
    from its words. Each routine question of the last week that names one
    of 24 curated apps as a whole word loses its "Needs you" mark when that
    app reads as connected, also a question about another subject
    (`server/host/connect-card-settle.ts:47-48`, `:55-61`, `:68-76`;
    `server/composio.ts:937-1000`). The check is for each app, not for
    each account: an app is connected when any of its accounts is active
    (`server/composio.ts:767`; `server/index.ts:11436`). So a question
    about an expired second account settles while the first account is
    active. A question about any other app, a custom MCP server or a
    hosted app is never settled by a connection. Each read of
    `GET /api/connectors?services=…` runs the settle again, with one more
    status read (`server/index.ts:14646`;
    `connect-card-settle.ts:98-104`). All derived from the code, not run.
    The release problem: "A turn or a wait that does not end" (a question
    stayed under "Needs you" after its apps connected. The commit fixes
    that in part), and "The same work done or delivered two times, or
    lost" (a question about another subject can lose its mark). The commit
    is after v0.1.198, so no release note names it yet.
  - What: the stored card of P262 and the routine question share one
    "waits for" link type in `bot-core`. A connection event of the core
    settles the rows whose link it completes, in the same transaction as
    the event (`AGENTS.md`). A test: a question about a Slack channel stays
    open when Slack connects, and a question about the "work" account of
    Gmail stays open when only the "home" account is active.
  - Source: `server/host/connect-card-settle.ts:26-106`;
    `server/index.ts:11436`, `:14646`, `:14705`;
    `server/message-db.ts:28`, `:559-567`; `shared/today.ts:66`;
    `server/host/connect-card-settle.test.ts:79-145`.

### Notes from batch 24 for proposals that exist

- **P262.** A connected card already settles each older open card of the
  same app and account in the last week, and resumes the turns that waited
  on them (`server/host/connect-card-settle.ts:26-45`). MCP sign-in cards
  are skipped (`:36`). The Apps page read of the statuses does the same
  (`server/index.ts:14646`). Follow the reference for this. P1707 adds the
  routine questions.
- **P256.** The broker of the reference now counts new installations and
  new hosted links by the address of the caller only, not by the address
  and the user agent (`cloudflare/composio-broker/src/index.ts:439-445`;
  `cloudflare/composio-broker/src/grok-link.ts:59-64`; commit
  `f3d952b8d1`). The relay of the reference counts an IPv6 client by its
  /64 (`relay/src/limits.ts:20-26`), and the broker does not, so a caller
  can still change its address inside one /64 (derived, not run). We run
  no broker (D12), so this changes no option of P256. A limit of ours by
  address, if one comes, can take the /64 rule of the relay (changed in
  v0.1.199: the broker now counts an IPv6 caller by its /64. See the note
  on P256 in the section "The update to `551b3a887f` (v0.1.199 and
  after)").
- **P1639.** The Composio key is not one of the values that the Vault
  masks in a bot's text (`server/vault-store.ts:592-602`), and the
  redaction lists have the shape `bak_` only (`shared/redact.ts:38`).
  P1639 stays needed.
- **P1637.** The sign-in GET is still not on the list of GETs that need
  the desktop owner header (`server/request-auth.ts:702-727`, checked at
  `:803`). P1637 stays needed.

**Lines that moved.** At `741b0e8684`:

- `server/request-auth.ts:693-718` and `:794` (P1637, at `68e42e6e61`)
  are `:702-727` and `:803`. `:701-702` is `:711`.
- `cloudflare/composio-broker/src/index.ts:439-444` and
  `cloudflare/composio-broker/src/grok-link.ts:59-62` (P256, at
  `68e42e6e61`) are `:439-445` and `:59-64`.
- `server/index.ts` at `68e42e6e61`: a line from 452 to 8077 is 1
  smaller (2 smaller from 5298 to 5309), so `:7492-7493` (P1500) is
  `:7491-7492`. A line from 8078 does not move: the relay, `:11885`
  (P1662) and `:12002` (P1646) stay.
- `server/composio.ts` and `server/composio-*.ts` do not move.

## The update to `551b3a887f` (v0.1.199 and after)

Batch 25 read three commits for this feature: the broker part of
`016ad5873d` (v0.1.199), `68d1b50d7e` (after v0.1.199) and `96bbe8b7ef`
(v0.1.199). The research file has the section "Changes up to
`551b3a887f` (v0.1.199 and after)". This update has no new proposal. Each
line here is at `551b3a887f`.

### Notes from batch 25 for proposals that exist

- **P256.** The broker of the reference now counts an IPv6 caller of its
  sign-up limit by the /64 of the address, and an IPv4-mapped address as
  the IPv4 address. One helper makes the key for new installations and
  for new hosted links
  (`cloudflare/composio-broker/src/common.ts:76-92`;
  `cloudflare/composio-broker/src/index.ts:442-444`;
  `cloudflare/composio-broker/src/grok-link.ts:60-62`). So the IPv6 gap
  of the note from batch 24 is closed for the addresses that Cloudflare
  sends (derived, not run). We run no broker (D12), so this changes no
  option of P256. The reference now has two copies of the /64 rule, and
  they are not the same: the relay removes a zone suffix and reads an
  IPv4 tail in any IPv6 form (`relay/src/limits.ts:20-35`), and the
  broker does neither (`common.ts:82-92`). If we add a limit by address,
  one function in one crate makes the key. It removes a zone suffix,
  reads an IPv4-mapped address as IPv4, and cuts IPv6 to its /64. A test
  gives it each form.
- **P1637.** `016ad5873d` adds `GET /api/mcp/servers` to the list of GETs
  that need the desktop owner header, because that GET gives the keys in
  the URL or the arguments of an MCP server
  (`server/request-auth.ts:711-714`). The sign-in GET
  `/api/connectors/composio-sign-in` is still not on the list
  (`:702-731`, checked at `:805`). P1637 stays needed. The new line shows
  that the reference closes a GET that gives a secret one route at a
  time.
- **P262 and P1707.** The connector routes moved to
  `server/routes/connectors.ts` (`2501e7f04d`), with no change of
  behaviour. The status read that settles cards and routine questions is
  at `:70-71`. The card route resumes the turn and calls `card(slug,
  alias)` at `:161-162`. `server/host/connect-card-settle.ts` and its
  test do not change. P262 and P1707 stay as they are.
- **App events.** `68d1b50d7e` fixes the idle sweep of shared app
  triggers in the broker
  (`cloudflare/composio-broker/src/app-events.ts:577-603`). We do not
  plan app events (D12). [`automations.md`](automations.md) owns them.

**Lines that moved.** From `741b0e8684` to `551b3a887f`:

- `cloudflare/composio-broker/src/index.ts:439-445` and
  `cloudflare/composio-broker/src/grok-link.ts:59-64` (P256) are
  `:440-452` (the limit at `:442-444`) and `:60-62`.
- `server/request-auth.ts:702-727` and `:803` (P1637) are `:702-731` and
  `:805`.
- `server/index.ts:14646` and `:14705` (P262, P1707) are
  `server/routes/connectors.ts:70-71` and `:161-162`.
- `server/index.ts:11436` (P1707) is `:11435`. `:11885` (P1662) is
  `:11884`, and `:12002` (P1646) is `:12001`.
- `server/index.ts:14198` and `:14202` are `:14250` and `:14254`.
- `server/composio.ts` and `server/composio-*.ts` do not change.

## The update to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read four commits for this feature: `3d05444ccd` and
`1b9ba67698` (v0.1.201), `d60a95ba58` and `8a0971f7ff` (v0.1.200). The
research file has the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)". The new proposals are P1835, P1836 and P1837. The main session
gives the P-numbers. Each line here is at `3597bf62b6`.

### New proposals

- **P1835 (plan, step 16, with P257 and P1297). Our proxy allows a short
  list of connection actions of a bot, and refuses each other one.** The
  list: a connect (`add`, `connect` or `initiate`), which shows a card, a
  search of the catalog (`find`), and the wait for a connection. Each
  other action of a connection tool, such as a removal, is a typed
  refusal in the one decision function of P257. We do not depend on a
  flag of the vendor's Session for this.
  - **Problem in the reference:** until v0.1.201 a Session of a user that
    the app made let a bot remove a connection
    (`551b3a887f:server/composio-session.ts:184`;
    `551b3a887f:cloudflare/composio-broker/src/index.ts:194`). The bridge
    turns only `add`, `connect` and `initiate` into a card, answers
    `find` and the wait itself, and sends each other action to the relay
    (`server/connector-proxy.ts:196-197`, `:356-391`). The relay reads `*_MANAGE_CONNECTIONS` as a passthrough
    with no app call (`server/connector-verdict.ts:101-104`). The fix of
    v0.1.201 sets the flag only in a new Session. The server and the
    broker still reuse an old Session, because their reuse checks do not
    read the flag (`server/composio-session.ts:169-172`, `:255-263`,
    `:344-351`; `cloudflare/composio-broker/src/index.ts:293-296`,
    `:401-430`) (derived, not run). The release problems: "A secret or an
    access right in the wrong place" and "The approval model changed".
  - Why: better than the reference. The rule holds in our code for each
    Session, old or new.
  - Source: `server/composio-session.ts:183-184`;
    `cloudflare/composio-broker/src/index.ts:194-195`;
    `server/connector-proxy.ts:178-210`, `:356-391`;
    `server/connector-verdict.ts:101-104`.
- **P1836 (plan, step 16 and step 6, extends P232 and P1495). A stored
  token names its service as one typed value, and a token of another
  address is kept, not written over.** The service of a token is a type
  with a list of the addresses that belong to it. A stored file with a
  token of an unknown address is a typed "held for another service"
  state. A new registration writes a new file and keeps the old one. It
  never writes over it.
  - **Problem in the reference:** v0.1.194 changed the address of the
    managed broker (`electron/managed-composio.mjs:4`). From v0.1.194 to
    v0.1.200, a Cloud home read a token of the old address as "none",
    registered again and wrote over its installation file
    (`server/cloud-connected-apps.ts:83`, `:163-172`). A Team Cloud gave
    an empty list of people, so its next write kept only one member
    (`551b3a887f:server/team-connections.ts:222-227`) (derived, not run).
    v0.1.201 adds a list of earlier addresses
    (`electron/managed-composio.mjs:6`, `:9-15`). The installations that
    were written over are not found again. The release problems: "A file
    written over after a failed read" and "State lost at a restart".
  - Why: better than the reference. An address change of a service
    cannot lose a token, and the rule of `changelog.md` section 7 (a save
    takes a value that only a good load can make) covers the case.
  - Source: `electron/managed-composio.mjs:4-15`;
    `server/cloud-connected-apps.ts:67-85`, `:160-172`;
    `server/team-connections.ts:214-226`.
- **P1837 (plan, step 16, a later step for the window). An @ tag of an app
  is checked and stored.** Follow the reference for the result: a person
  can tag up to 5 apps in one message, and the bot uses those apps first
  for that message. Better: the core checks each tag against the bot's
  grants and the connected apps, and gives a typed refusal for an app
  that the bot cannot use. The note names only the tools that the grant
  of the bot allows. The tags are a field of the stored message, and the
  note is built from that field.
  - **Problem in the reference:** the server checks only the shape of a
    slug (`shared/app-mentions.ts:5-10`). The note tells a bot to "call
    gmail.create_draft … and gmail.update_draft directly" also when its
    grant is read only, and it leaves out the draft note of the system
    prompt (`server/system-prompt.ts:261`, `:284-296`). The relay still
    refuses a call that the grant does not allow, so this is a wasted
    call, not a new access (derived, not run). The message row has no
    field for the tags (`packages/phone-protocol/src/wire.ts:441-608`).
    Only the text of the turn and the prompt text of a queued item hold
    the note (`server/index.ts:7042`, `:7684`;
    `server/steer-queue.ts:136`, `:144`). So a turn that starts again
    from the stored line loses the note ("The same work done or
    delivered two times, or lost", derived, not run). A judgment call:
    no release problem of section 5 names it. P1892 of
    [`mentions.md`](mentions.md) asks for the same rule.
  - Why: follows the reference for what the person sees. Better for the
    note, which only names what the bot can do, and for a turn that runs
    again after a restart.
  - Source: `shared/app-mentions.ts:1-10`;
    `server/routes/bot-messages.ts:256-257`, `:439`;
    `server/system-prompt.ts:259-303`; `server/index.ts:7042`, `:7051`.

### Notes for proposals that exist

- **P1297 and P1647.** A new Session now has `enable_connection_removal:
  false` for each user (`server/composio-session.ts:184`;
  `cloudflare/composio-broker/src/index.ts:195`). So "a bot cannot
  remove" is true for each new Session, not only for a foreign user. An
  old Session is still reused (P1835). The options of P1647 do not change.
- **P232 and P1495.** `1b9ba67698` closes one path where a valid file
  was read as "none" and then written over: a token of the old broker
  address. A file with invalid JSON, or of the wrong shape with version
  1, still reads as "none" (`server/cloud-connected-apps.ts:75-81`).
  `people-connections/apps.json` still reads as empty on any error
  (`server/team-connections.ts:214-216`). P1836 adds the address case.
- **P256.** Option a keeps the key in our server, so no broker address
  is ours to change. If we ever run a broker (not planned, D12), P1836 is
  the rule for its address.
- **P257.** The @ tag changes no check of the relay. A JSON-encoded list
  argument is now fitted item by item, as a real list is
  (`server/connector-arguments.ts:81-86`). The `changed` note names only
  "from text to a list" (`:84-85`). Our fit of arguments gives each
  change in its note.
- **P1637.** `/api/connectors/composio-sign-in` is still not in the list
  of GETs that need the desktop owner header
  (`server/request-auth.ts:766-795`). P1637 stays needed.

**Lines that moved.** From `551b3a887f` to `3597bf62b6`:

- `server/index.ts:14250` and `:14254` are `:14216` and `:14220`. The
  relay route `:14158` is `:14124`, and the outbound hold `:14270` is
  `:14236`. `:11435` (P1707) is `:11415`. `:11884` (P1662) is `:11864`,
  and `:12001` (P1646) is `:11982`.
- `server/request-auth.ts:702-731` and `:805` (P1637) are `:766-795` and
  `:875`.
- `server/connector-proxy.ts` (`0db1c787b2`): line 107 is 2 higher, and
  line 108 is gone. A line from 109 to 142 is 1 higher. Lines 143 to 146
  become `:144-151`. A line from 147 is 5 higher. (Correction of the
  catch-up after batch 26: before, this item said that a line from 111 to
  149 is 1 higher and a line from 150 is 5 higher. The research file has
  the same correction.)
- `server/composio.ts`, `server/composio-users.ts`,
  `server/routes/connectors.ts` and
  `server/host/connect-card-settle.ts` do not change.

### The catch-up after batch 26 at `3597bf62b6`

The security worktree of batch 26 ran before the store and team
worktrees. The catch-up checked their notes for this feature. The
research file has the facts in point 11 of its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". This catch-up has no new
proposal. Each line here is at `3597bf62b6`.

- **P1837.** The message row has no field for the @ tags. Only the
  text of the turn and the prompt text of a queued item hold the note
  (`packages/phone-protocol/src/wire.ts:441-608`;
  `server/index.ts:7042`, `:7684`; `server/steer-queue.ts:136`, `:144`).
  P1892 of [`mentions.md`](mentions.md) asks for the same stored and
  checked tag. The author can merge the two.
- **P260.** The connector gate of a bot page also reads the send rule
  (`server/connector-gate.ts:202-203`). It refuses a send from a page
  when the rule is "ask". The Email app path reads the send rule in no
  file, so P260 stays needed.
- **P263.** The bridge decodes its stdin with `TextDecoder` since
  v0.1.200 (`server/stdio-lines.ts:8`, `:23-25`;
  `server/connector-proxy.ts:443`). A frame still ends only at `"\n"`.
  Follow the reference: our bridge reads its input as bytes and splits on
  `"\n"` only.
